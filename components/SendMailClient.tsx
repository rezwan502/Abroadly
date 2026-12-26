'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Save,
  Send,
  Paperclip,
  FileText,
  X,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { SelectField } from './SelectField';
import { buildMailTemplate, type TemplateKey } from '@/lib/mail-templates';
import { countWords, formatShortDate } from '@/lib/date-utils';
import { getOutreachStatusClass } from '@/lib/status-styles';
import type { MailDraft, Professor } from '@/lib/types';

interface AttachmentChip {
  name: string;
  size: string;
}

interface MailComposerProps {
  selectedProf: Professor;
  professors: Professor[];
  savedDraft?: MailDraft;
  onSelectProf: (id: string) => void;
  onBanner: (msg: string) => void;
}

function MailComposerForm({
  selectedProf,
  professors,
  savedDraft,
  onSelectProf,
  onBanner,
}: MailComposerProps) {
  const { data, saveDraft, sendMail } = useScholar();

  const initialPreset = useMemo(
    () => buildMailTemplate(selectedProf, 'cold', data.profileName),
    [selectedProf, data.profileName]
  );

  const [template, setTemplate] = useState<TemplateKey>(savedDraft?.template ?? 'cold');
  const [subject, setSubject] = useState(savedDraft?.subject ?? initialPreset.subject);
  const [body, setBody] = useState(savedDraft?.body ?? initialPreset.body);
  const [attachments, setAttachments] = useState<AttachmentChip[]>(
    savedDraft?.attachments ?? [{ name: 'CV_AbdurRahman_2027_v4.1.pdf', size: '240 KB' }]
  );
  const [setReminder, setSetReminder] = useState(savedDraft?.setReminder ?? true);

  const handleTemplateChange = (nextTemplate: TemplateKey) => {
    setTemplate(nextTemplate);
    const preset = buildMailTemplate(selectedProf, nextTemplate, data.profileName);
    setSubject(preset.subject);
    setBody(preset.body);
  };

  const attachFromVault = (name: string, size: string) => {
    setAttachments((prev) =>
      prev.some((a) => a.name === name) ? prev : [...prev, { name, size }]
    );
  };

  const handleLocalFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const kb = Math.max(1, Math.round(file.size / 1024));
      attachFromVault(file.name, `${kb} KB`);
      e.target.value = '';
    }
  };

  const handleSaveDraft = () => {
    saveDraft({
      professorId: selectedProf.id,
      template,
      subject,
      body,
      attachments,
      setReminder,
      savedAt: new Date().toISOString(),
    });
    onBanner(`Draft saved for ${selectedProf.name}.`);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    sendMail({
      professorId: selectedProf.id,
      subject: subject.trim(),
      body: body.trim(),
      attachments: attachments.map((a) => a.name),
      setReminder,
    });
    onBanner(
      setReminder
        ? `Mail logged to ${selectedProf.name}'s outreach history with a 7-day follow-up reminder.`
        : `Mail logged to ${selectedProf.name}'s outreach history.`
    );
  };

  const words = countWords(body);

  return (
    <div className="flex flex-col gap-7">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80">
        <div className="flex flex-col gap-1.5">
          <Link
            href="/professors"
            className="inline-flex items-center gap-1 text-[12px] font-medium text-light-primary dark:text-dark-primary hover:underline w-fit"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Professors</span>
          </Link>
          <h1 className="text-[26px] leading-[32px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Compose Outreach Mail
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Draft tailored faculty outreach messages, attach files from your vault or computer, and record every exchange in your history.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveDraft}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary whitespace-nowrap shrink-0 transition-colors"
        >
          <Save className="w-4 h-4 shrink-0" />
          <span>Save Draft</span>
        </button>
      </header>

      <section className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        {/* Left: Composer Form */}
        <form
          onSubmit={handleSend}
          className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-6 flex flex-col gap-5"
        >
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <label
                htmlFor="mail-recipient"
                className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                To (Recipient)
              </label>
              <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                From: {data.profileEmail}
              </span>
            </div>
            <SelectField
              fullWidth
              id="mail-recipient"
              value={selectedProf.id}
              onChange={(e) => onSelectProf(e.target.value)}
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface pl-3.5 py-2.5 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary truncate"
              iconClassName="right-3"
            >
              {professors.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.email} ({p.university} · {p.department})
                </option>
              ))}
            </SelectField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[210px_1fr] gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="mail-template"
                className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Template
              </label>
              <SelectField
                fullWidth
                id="mail-template"
                value={template}
                onChange={(e) => handleTemplateChange(e.target.value as TemplateKey)}
                className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
                iconClassName="right-2.5"
              >
                <option value="cold">Cold Outreach · PhD 2027</option>
                <option value="followup">Follow-up · Gentle Ping</option>
                <option value="reply">Proposal &amp; Transcript Reply</option>
              </SelectField>
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="mail-subject"
                className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Subject
              </label>
              <input
                id="mail-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-3.5 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="mail-body"
                className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Message
              </label>
              <span className="font-mono text-[12px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {words} {words === 1 ? 'word' : 'words'}
              </span>
            </div>
            <textarea
              id="mail-body"
              rows={11}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface px-4 py-3 text-[13px] leading-relaxed focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Attachments
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {attachments.map((file) => (
                <span
                  key={file.name}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant/80 text-[12px]"
                >
                  <FileText className="w-3.5 h-3.5 text-light-primary dark:text-dark-primary shrink-0" />
                  <span className="font-mono truncate max-w-[200px]">{file.name}</span>
                  <span className="font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    ({file.size})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setAttachments((prev) => prev.filter((a) => a.name !== file.name))
                    }
                    aria-label={`Remove ${file.name}`}
                    className="ml-0.5 text-light-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary cursor-pointer text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap transition-colors">
                <Paperclip className="w-3.5 h-3.5" />
                <span>Attach File</span>
                <input type="file" className="hidden" onChange={handleLocalFile} />
              </label>
            </div>
          </div>

          <footer className="pt-4 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                checked={setReminder}
                onChange={(e) => setSetReminder(e.target.checked)}
                className="rounded border-light-outline-variant accent-light-primary"
              />
              <span>Set follow-up reminder in 7 days</span>
            </label>

            <div className="flex items-center gap-2.5">
              <Link
                href="/professors"
                className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container whitespace-nowrap transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 whitespace-nowrap transition-opacity"
              >
                <Send className="w-4 h-4 shrink-0" />
                <span>Send &amp; Log Mail</span>
              </button>
            </div>
          </footer>
        </form>

        {/* Right: Recipient Context & Quick Vault */}
        <aside className="flex flex-col gap-5">
          <div className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-5 flex flex-col gap-3.5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0 text-[14px] font-semibold">
                {selectedProf.initials}
              </div>
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                  {selectedProf.name}
                </h2>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {selectedProf.university} · {selectedProf.lab}
                </p>
              </div>
            </div>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {selectedProf.tags.join(' · ')}
            </p>
            <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between text-[13px]">
              <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Application Cutoff
              </span>
              <span className="font-mono text-[12px] font-medium tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {formatShortDate(selectedProf.deadline)}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-5 flex flex-col gap-3">
            <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Outreach History
            </span>
            <div className="rounded-lg bg-light-surface-container-low/70 dark:bg-dark-surface-container p-3 flex flex-col gap-1">
              <span
                className={`text-[12px] font-semibold ${getOutreachStatusClass(
                  selectedProf.status
                )}`}
              >
                {selectedProf.status}
              </span>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selectedProf.feedback}
              </p>
            </div>
            {selectedProf.outreachHistory.length > 0 && (
              <ul className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60 pt-1">
                {selectedProf.outreachHistory.slice(0, 3).map((entry) => (
                  <li key={entry.id} className="py-2 flex flex-col gap-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface truncate">
                        {entry.subject}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                        {entry.date}
                      </span>
                    </div>
                    <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                      {entry.body}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Documents Vault
              </span>
              <Link
                href="/documents"
                className="text-[12px] font-medium text-light-primary dark:text-dark-primary hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {data.documents.map((doc) => {
                const alreadyAttached = attachments.some((a) => a.name === doc.filename);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    disabled={alreadyAttached}
                    onClick={() => attachFromVault(doc.filename, doc.sizeLabel)}
                    className="w-full px-3 py-2 rounded-lg border border-light-outline-variant/70 dark:border-dark-outline-variant/70 hover:border-light-primary dark:hover:border-dark-primary disabled:opacity-55 flex items-center justify-between gap-2 text-left transition-colors"
                  >
                    <span className="font-mono text-[12px] truncate">{doc.filename}</span>
                    <span className="inline-flex items-center gap-0.5 text-[12px] font-medium text-light-primary dark:text-dark-primary shrink-0 whitespace-nowrap">
                      {alreadyAttached ? (
                        'Added'
                      ) : (
                        <>
                          <Plus className="w-3 h-3" />
                          <span>Attach</span>
                        </>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}

export function SendMailClient() {
  const { data, hydrated } = useScholar();
  const searchParams = useSearchParams();
  const [selectedId, setSelectedId] = useState<string>(() => searchParams.get('prof') ?? '');
  const [banner, setBanner] = useState('');

  const selectedProf = useMemo(() => {
    if (selectedId) {
      const found = data.professors.find((p) => p.id === selectedId);
      if (found) return found;
    }
    return data.professors[0] ?? null;
  }, [data.professors, selectedId]);

  return (
    <main className="flex-1 w-full max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-8 flex flex-col gap-5">
      {banner && (
        <div className="rounded-xl border border-light-success/35 dark:border-dark-success/35 bg-light-success-container/70 dark:bg-dark-success-container/50 text-light-on-success-container dark:text-dark-on-success-container px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="text-[13px]">{banner}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner('')}
            aria-label="Dismiss notification"
            className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!selectedProf ? (
        <section className="py-14 px-6 rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-center">
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Add a professor in the directory before composing outreach mail.
          </p>
        </section>
      ) : (
        <MailComposerForm
          key={`${selectedProf.id}-${hydrated}`}
          selectedProf={selectedProf}
          professors={data.professors}
          savedDraft={data.drafts[selectedProf.id]}
          onSelectProf={setSelectedId}
          onBanner={setBanner}
        />
      )}
    </main>
  );
}
