'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  FilePlus,
  Trash2,
  Plus,
  Minus,
  UserPlus,
  Upload,
  Download,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { Modal } from './Modal';
import { SelectField } from './SelectField';
import { getDocumentStatusClass } from '@/lib/status-styles';
import { formatFileSize } from '@/lib/file-store';
import type { DocumentCategory, DocumentItem, DocumentStatus } from '@/lib/types';

const DOC_STATUSES: DocumentStatus[] = ['Draft', 'Reviewing', 'Final', 'Verified'];
const DOC_CATEGORIES: DocumentCategory[] = [
  'CV / Resume',
  'Statement of Purpose',
  'Research Proposal',
  'Transcript',
  'Writing Sample',
  'Test Score',
  'Other',
];

const ACCEPTED_FILE_TYPES = '.pdf,.doc,.docx,.txt,.md,.rtf,.png,.jpg,.jpeg,.webp,.zip';
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB local IndexedDB guard

function inferCategoryFromName(name: string): DocumentCategory {
  const lower = name.toLowerCase();
  if (/cv|resume|curriculum/.test(lower)) return 'CV / Resume';
  if (/sop|statement|purpose|motivation/.test(lower)) return 'Statement of Purpose';
  if (/proposal|research/.test(lower)) return 'Research Proposal';
  if (/transcript|grade|marksheet|certificate/.test(lower)) return 'Transcript';
  if (/ielts|toefl|gre|score|duolingo/.test(lower)) return 'Test Score';
  if (/paper|thesis|sample|writing|preprint/.test(lower)) return 'Writing Sample';
  return 'Other';
}

function deriveTitleFromFilename(name: string): string {
  const withoutExt = name.replace(/\.[^/.]+$/, '');
  return withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

export function DocumentsClient() {
  const {
    data,
    isApiMode,
    addDocument,
    updateDocument,
    updateDocumentStatus,
    downloadDocumentFile,
    deleteDocument,
    adjustRecommenderCount,
    addRecommender,
  } = useScholar();

  const maxFileBytes = isApiMode ? 15 * 1024 * 1024 : MAX_FILE_SIZE_BYTES;
  const maxFileLabel = isApiMode ? '15 MB' : '25 MB';

  const [docModalOpen, setDocModalOpen] = useState(false);
  const [recModalOpen, setRecModalOpen] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [isDraggingPage, setIsDraggingPage] = useState(false);
  const [isDraggingModal, setIsDraggingModal] = useState(false);
  const [savingDoc, setSavingDoc] = useState(false);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  const modalFileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceFileInputRef = useRef<HTMLInputElement | null>(null);

  // New document state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [filename, setFilename] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('CV / Resume');
  const [description, setDescription] = useState('');
  const [version, setVersion] = useState('v1.0');
  const [targetScope, setTargetScope] = useState('All Universities');
  const [sizeLabel, setSizeLabel] = useState('');
  const [status, setStatus] = useState<DocumentStatus>('Draft');

  // New recommender state
  const [recName, setRecName] = useState('');
  const [recRole, setRecRole] = useState('');
  const [recEmail, setRecEmail] = useState('');
  const [recTotal, setRecTotal] = useState(5);
  const [recNote, setRecNote] = useState('');

  const lorTotals = useMemo(() => {
    const sent = data.recommenders.reduce((sum, r) => sum + r.sentCount, 0);
    const total = data.recommenders.reduce((sum, r) => sum + r.totalCount, 0);
    return { sent, total };
  }, [data.recommenders]);

  const uploadedCount = useMemo(
    () => data.documents.filter((d) => d.hasUploadedFile).length,
    [data.documents]
  );

  const resetDocForm = () => {
    setSelectedFile(null);
    setTitle('');
    setFilename('');
    setCategory('CV / Resume');
    setDescription('');
    setVersion('v1.0');
    setTargetScope('All Universities');
    setSizeLabel('');
    setStatus('Draft');
    if (modalFileInputRef.current) {
      modalFileInputRef.current.value = '';
    }
  };

  const applyPickedFile = (file: File) => {
    if (file.size > maxFileBytes) {
      setBanner({
        kind: 'error',
        text: `"${file.name}" is larger than ${maxFileLabel}. Please choose a smaller file.`,
      });
      return false;
    }
    setSelectedFile(file);
    setFilename(file.name);
    setSizeLabel(formatFileSize(file.size));
    if (!title.trim()) {
      setTitle(deriveTitleFromFilename(file.name));
    }
    setCategory(inferCategoryFromName(file.name));
    return true;
  };

  const openModalWithFile = (file?: File) => {
    resetDocForm();
    if (file) {
      if (!applyPickedFile(file)) return;
      setTitle(deriveTitleFromFilename(file.name));
      setCategory(inferCategoryFromName(file.name));
    }
    setDocModalOpen(true);
  };

  const handleAddDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSavingDoc(true);
    try {
      const safeName =
        selectedFile?.name ||
        filename.trim() ||
        `${title.trim().replace(/[^a-zA-Z0-9]+/g, '_')}_${version.trim() || 'v1.0'}.pdf`;

      await addDocument(
        {
          title: title.trim(),
          filename: safeName,
          category,
          description:
            description.trim() || 'Graduate admissions material stored in your local vault.',
          version: version.trim() || 'v1.0',
          targetScope: targetScope.trim() || 'All Universities',
          sizeLabel: selectedFile ? formatFileSize(selectedFile.size) : sizeLabel.trim() || 'Template',
          status,
        },
        selectedFile
      );

      setBanner({
        kind: 'success',
        text: selectedFile
          ? `Uploaded "${selectedFile.name}" (${formatFileSize(selectedFile.size)}) to your vault.`
          : `Added "${title.trim()}" to your document list.`,
      });
      resetDocForm();
      setDocModalOpen(false);
    } catch {
      setBanner({
        kind: 'error',
        text: 'Could not save the file in browser storage. Please try again.',
      });
    } finally {
      setSavingDoc(false);
    }
  };

  const handleDownload = async (doc: DocumentItem) => {
    try {
      const mode = await downloadDocumentFile(doc);
      if (mode === 'uploaded') {
        setBanner({ kind: 'success', text: `Downloaded "${doc.filename}".` });
      } else {
        setBanner({
          kind: 'success',
          text: `Downloaded starter template for "${doc.title}". Use Upload to attach your actual file.`,
        });
      }
    } catch {
      setBanner({ kind: 'error', text: `Failed to download "${doc.filename}".` });
    }
  };

  const triggerReplaceFile = (docId: string) => {
    setReplaceTargetId(docId);
    if (replaceFileInputRef.current) {
      replaceFileInputRef.current.value = '';
      replaceFileInputRef.current.click();
    }
  };

  const handleReplaceFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const targetId = replaceTargetId;
    setReplaceTargetId(null);
    if (!file || !targetId) return;

    if (file.size > maxFileBytes) {
      setBanner({
        kind: 'error',
        text: `"${file.name}" exceeds the ${maxFileLabel} upload limit.`,
      });
      return;
    }

    const doc = data.documents.find((d) => d.id === targetId);
    try {
      await updateDocument(targetId, {}, file);
      setBanner({
        kind: 'success',
        text: `Attached "${file.name}" (${formatFileSize(file.size)}) to "${doc?.title ?? 'document'}".`,
      });
    } catch {
      setBanner({ kind: 'error', text: 'Could not replace file in browser storage.' });
    }
  };

  const handleDeleteDoc = async (doc: DocumentItem) => {
    await deleteDocument(doc.id);
    setBanner({ kind: 'success', text: `Removed "${doc.title}" from your vault.` });
  };

  const handleAddRec = (e: React.FormEvent) => {
    e.preventDefault();
    addRecommender({
      name: recName.trim(),
      role: recRole.trim() || 'Faculty Reference',
      email: recEmail.trim(),
      sentCount: 0,
      totalCount: Math.max(1, Number(recTotal) || 5),
      note: recNote.trim() || 'Added to recommendation letter tracker.',
    });
    setRecName('');
    setRecRole('');
    setRecEmail('');
    setRecNote('');
    setRecModalOpen(false);
    setBanner({ kind: 'success', text: `Added recommender "${recName.trim()}".` });
  };

  return (
    <main className="flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-7 lg:px-8 py-8 flex flex-col gap-7">
      {/* Hidden input used for one-click per-row file attach/replace */}
      <input
        ref={replaceFileInputRef}
        type="file"
        accept={ACCEPTED_FILE_TYPES}
        className="hidden"
        onChange={handleReplaceFileChange}
      />

      <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80">
        <div>
          <p className="text-[12px] font-medium text-light-secondary dark:text-dark-secondary">
            {isApiMode
              ? 'Application Vault · Private Cloud Storage'
              : 'Application Vault · Local Browser Storage'}
          </p>
          <h1 className="text-[26px] leading-[32px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface mt-1">
            Documents &amp; Recommendation Letters
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Upload real files, download copies anytime, replace drafts with new versions, and monitor faculty letters.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModalWithFile()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 whitespace-nowrap shrink-0 transition-opacity"
        >
          <FilePlus className="w-4 h-4 shrink-0" />
          <span>Upload Document</span>
        </button>
      </header>

      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 flex items-center justify-between gap-3 ${
            banner.kind === 'error'
              ? 'border-light-error/35 dark:border-dark-error/35 bg-light-error-container/70 dark:bg-dark-error-container/50 text-light-on-error-container dark:text-dark-on-error-container'
              : 'border-light-success/35 dark:border-dark-success/35 bg-light-success-container/70 dark:bg-dark-success-container/50 text-light-on-success-container dark:text-dark-on-success-container'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {banner.kind === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span className="text-[13px]">{banner.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss notification"
            className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Core Application Materials + Upload Dropzone */}
        <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
          {/* Drag-and-drop quick upload zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingPage(true);
            }}
            onDragLeave={() => setIsDraggingPage(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingPage(false);
              const file = e.dataTransfer.files?.[0];
              if (file) openModalWithFile(file);
            }}
            className={`rounded-xl border border-dashed px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
              isDraggingPage
                ? 'border-light-primary dark:border-dark-primary bg-light-primary/8 dark:bg-dark-primary/10'
                : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/60'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                <Upload className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[13.5px] font-medium text-light-on-surface dark:text-dark-on-surface">
                  Drop a PDF, DOCX, transcript scan, or click to upload
                </p>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {isApiMode
                    ? `Encrypted private account storage (up to ${maxFileLabel} per file) · ${uploadedCount} of ${data.documents.length} uploaded`
                    : `Saved privately in this browser (up to ${maxFileLabel} per file) · ${uploadedCount} of ${data.documents.length} uploaded`}
                </p>
              </div>
            </div>
            <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-[12.5px] font-medium text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary cursor-pointer whitespace-nowrap shrink-0 transition-colors">
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>Choose File</span>
              <input
                type="file"
                accept={ACCEPTED_FILE_TYPES}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (file) openModalWithFile(file);
                }}
              />
            </label>
          </div>

          <div className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low overflow-hidden">
            <header className="px-5 py-4 border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[17px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
                  Core Application Materials
                </h2>
                <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  Use row actions to download, attach a newer file, or remove an entry.
                </p>
              </div>
              <span className="text-[12px] font-medium tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap shrink-0">
                {data.documents.length} {data.documents.length === 1 ? 'document' : 'documents'}
              </span>
            </header>

            {data.documents.length === 0 ? (
              <div className="py-12 px-6 text-center flex flex-col items-center gap-3">
                <p className="text-[14px] font-medium text-light-on-surface dark:text-dark-on-surface">
                  Your document vault is empty
                </p>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
                  Upload your CV, Statement of Purpose, research proposal, or transcripts so they are ready to download and attach when emailing faculty.
                </p>
                <button
                  type="button"
                  onClick={() => openModalWithFile()}
                  className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity"
                >
                  <FilePlus className="w-4 h-4" />
                  <span>Upload First Document</span>
                </button>
              </div>
            ) : (
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[660px] text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-low/60 dark:bg-dark-surface-container">
                      <th className="pl-5 pr-3 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Document &amp; File
                      </th>
                      <th className="px-3 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                        Version
                      </th>
                      <th className="px-3 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Target Scope
                      </th>
                      <th className="pl-3 pr-5 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right whitespace-nowrap">
                        Status &amp; Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
                    {data.documents.map((doc) => (
                      <tr
                        key={doc.id}
                        className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/60 transition-colors"
                      >
                        <td className="pl-5 pr-3 py-4 align-top">
                          <div className="flex items-start gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 mt-0.5 text-light-primary dark:text-dark-primary shrink-0" />
                            <div className="min-w-0">
                              <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface block truncate">
                                {doc.title}
                              </span>
                              {doc.description && (
                                <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block line-clamp-1 mt-0.5">
                                  {doc.description}
                                </span>
                              )}
                              <span className="font-mono text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant block mt-1 truncate">
                                {doc.filename} · {doc.sizeLabel} ·{' '}
                                <span
                                  className={
                                    doc.hasUploadedFile
                                      ? 'font-sans font-medium text-light-success dark:text-dark-success'
                                      : 'font-sans font-medium text-light-secondary dark:text-dark-secondary'
                                  }
                                >
                                  {doc.hasUploadedFile ? 'Uploaded' : 'Template'}
                                </span>
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-4 align-top font-mono text-[12px] tabular-nums text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                          {doc.version}
                        </td>
                        <td className="px-3 py-4 align-top text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          <span className="block">{doc.targetScope}</span>
                          {doc.category && (
                            <span className="text-[11.5px] opacity-80 block mt-0.5">
                              {doc.category}
                            </span>
                          )}
                        </td>
                        <td className="pl-3 pr-5 py-4 align-top">
                          <div className="flex flex-col items-end gap-2">
                            <SelectField
                              aria-label={`${doc.title} status`}
                              value={doc.status}
                              onChange={(e) =>
                                updateDocumentStatus(doc.id, e.target.value as DocumentStatus)
                              }
                              className={`bg-transparent text-right text-[12px] font-semibold focus:outline-none cursor-pointer pl-1 pr-5 py-0.5 ${getDocumentStatusClass(
                                doc.status
                              )}`}
                              iconClassName={`right-0.5 w-3.5 h-3.5 ${getDocumentStatusClass(
                                doc.status
                              )}`}
                            >
                              {DOC_STATUSES.map((s) => (
                                <option
                                  key={s}
                                  value={s}
                                  className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface"
                                >
                                  {s}
                                </option>
                              ))}
                            </SelectField>

                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleDownload(doc)}
                                title={
                                  doc.hasUploadedFile
                                    ? `Download ${doc.filename}`
                                    : 'Download starter outline (.txt)'
                                }
                                aria-label={`Download ${doc.title}`}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-primary/10 dark:hover:bg-dark-primary/15 transition-colors"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => triggerReplaceFile(doc.id)}
                                title={
                                  doc.hasUploadedFile
                                    ? `Replace ${doc.filename}`
                                    : 'Attach real file'
                                }
                                aria-label={
                                  doc.hasUploadedFile
                                    ? `Replace file for ${doc.title}`
                                    : `Attach file for ${doc.title}`
                                }
                                className="w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-primary/10 dark:hover:bg-dark-primary/15 transition-colors"
                              >
                                <Upload className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteDoc(doc)}
                                title={`Delete ${doc.title}`}
                                aria-label={`Remove ${doc.title}`}
                                className="w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Letters of Recommendation Tracker */}
        <aside className="lg:col-span-4 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[18px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
                Letters of Recommendation
              </h2>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {lorTotals.sent} / {lorTotals.total} portal submissions completed
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRecModalOpen(true)}
              aria-label="Add recommender"
              className="w-8 h-8 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary dark:hover:border-dark-primary hover:text-light-primary dark:hover:text-dark-primary shrink-0 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant/70 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
            {data.recommenders.map((rec) => {
              const pct = rec.totalCount > 0 ? Math.round((rec.sentCount / rec.totalCount) * 100) : 0;
              const isComplete = rec.sentCount >= rec.totalCount;
              const barColor = isComplete
                ? 'bg-light-success dark:bg-dark-success'
                : pct >= 75
                  ? 'bg-light-info dark:bg-dark-info'
                  : 'bg-light-warning dark:bg-dark-warning';
              const textColor = isComplete
                ? 'text-light-success dark:text-dark-success'
                : pct >= 75
                  ? 'text-light-info dark:text-dark-info'
                  : 'text-light-warning dark:text-dark-warning';

              return (
                <article key={rec.id} className="py-4 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {rec.name}
                    </span>
                    <span
                      className={`text-[12px] font-semibold tabular-nums whitespace-nowrap ${textColor}`}
                    >
                      {rec.sentCount} / {rec.totalCount} Sent
                    </span>
                  </div>
                  <span className="text-[12.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant leading-snug">
                    {rec.role}
                  </span>
                  <div className="w-full h-1.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {rec.note}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustRecommenderCount(rec.id, -1)}
                        disabled={rec.sentCount <= 0}
                        aria-label={`Decrease uploads for ${rec.name}`}
                        className="w-6 h-6 rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary disabled:opacity-40 transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => adjustRecommenderCount(rec.id, 1)}
                        disabled={rec.sentCount >= rec.totalCount}
                        aria-label={`Increase uploads for ${rec.name}`}
                        className="w-6 h-6 rounded border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:border-light-primary disabled:opacity-40 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </aside>
      </section>

      {/* Upload / Add Document Modal */}
      <Modal
        open={docModalOpen}
        onClose={() => {
          setDocModalOpen(false);
          resetDocForm();
        }}
        title="Upload Document"
        description="Attach a file from your device (stored locally in this browser) or log a new document entry."
      >
        <form onSubmit={handleAddDoc} className="flex flex-col gap-3">
          {/* File Dropzone inside modal */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDraggingModal(true);
            }}
            onDragLeave={() => setIsDraggingModal(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDraggingModal(false);
              const file = e.dataTransfer.files?.[0];
              if (file) applyPickedFile(file);
            }}
            className={`rounded-lg border border-dashed p-3.5 transition-colors ${
              isDraggingModal
                ? 'border-light-primary dark:border-dark-primary bg-light-primary/8 dark:bg-dark-primary/10'
                : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low/60 dark:bg-dark-surface-container/60'
            }`}
          >
            {selectedFile ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-light-primary dark:text-dark-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="font-mono text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {formatFileSize(selectedFile.size)} · Ready to save
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setSizeLabel('');
                    if (modalFileInputRef.current) modalFileInputRef.current.value = '';
                  }}
                  aria-label="Remove selected file"
                  className="w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container/30 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-1 py-2 cursor-pointer text-center">
                <Upload className="w-4 h-4 text-light-primary dark:text-dark-primary" />
                <span className="text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface">
                  Click to choose a file or drag &amp; drop here
                </span>
                <span className="text-[11.5px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  PDF, DOC, DOCX, TXT, PNG, JPG, ZIP (max {maxFileLabel})
                </span>
                <input
                  ref={modalFileInputRef}
                  type="file"
                  accept={ACCEPTED_FILE_TYPES}
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) applyPickedFile(file);
                  }}
                />
              </label>
            )}
          </div>

          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Document Title (e.g. Stanford Statement of Purpose)"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SelectField
              fullWidth
              value={category}
              onChange={(e) => setCategory(e.target.value as DocumentCategory)}
              aria-label="Document category"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            >
              {DOC_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </SelectField>
            <input
              type="text"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="Version (e.g. v2.0)"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>

          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (e.g. Tailored for systems labs & faculty review)"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={targetScope}
              onChange={(e) => setTargetScope(e.target.value)}
              placeholder="Target Scope (e.g. Stanford University)"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <SelectField
              fullWidth
              value={status}
              onChange={(e) => setStatus(e.target.value as DocumentStatus)}
              aria-label="Document status"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            >
              {DOC_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectField>
          </div>

          {!selectedFile && (
            <input
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="Custom filename if saving without file (optional)"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          )}

          <footer className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <button
              type="button"
              onClick={() => {
                setDocModalOpen(false);
                resetDocForm();
              }}
              className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingDoc}
              className="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 disabled:opacity-60"
            >
              {savingDoc ? 'Saving...' : selectedFile ? 'Upload & Save' : 'Save Document'}
            </button>
          </footer>
        </form>
      </Modal>

      {/* Add Recommender Modal */}
      <Modal
        open={recModalOpen}
        onClose={() => setRecModalOpen(false)}
        title="Add Recommender"
        description="Track portal reference uploads for a faculty advisor or research mentor."
      >
        <form onSubmit={handleAddRec} className="flex flex-col gap-3">
          <input
            type="text"
            required
            value={recName}
            onChange={(e) => setRecName(e.target.value)}
            placeholder="Recommender Name"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <input
            type="text"
            value={recRole}
            onChange={(e) => setRecRole(e.target.value)}
            placeholder="Role & Department (e.g. Thesis Supervisor · Dept. of CSE)"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px] gap-3">
            <input
              type="email"
              value={recEmail}
              onChange={(e) => setRecEmail(e.target.value)}
              placeholder="Email address"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="number"
              min={1}
              max={20}
              value={recTotal}
              onChange={(e) => setRecTotal(Number(e.target.value))}
              aria-label="Total letters requested"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] tabular-nums focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>
          <input
            type="text"
            value={recNote}
            onChange={(e) => setRecNote(e.target.value)}
            placeholder="Status note (e.g. Waiting for Oxford portal link)"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <footer className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <button
              type="button"
              onClick={() => setRecModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90"
            >
              Save Recommender
            </button>
          </footer>
        </form>
      </Modal>
    </main>
  );
}
