'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  UserPlus,
  Paperclip,
  MessageSquare,
  Mail,
  Trash2,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { Modal } from './Modal';
import { QuickMailModal } from './QuickMailModal';
import { SelectField } from './SelectField';
import { getOutreachStatusClass } from '@/lib/status-styles';
import type { OutreachStatus, Professor } from '@/lib/types';

const MARKINGS: OutreachStatus[] = [
  'Positive Reply',
  'Sent · Awaiting',
  'Follow-up Needed',
  'Not Contacted',
];

export function ProfessorsClient() {
  const { data, addProfessor, updateProfessorFeedback, deleteProfessor } = useScholar();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [banner, setBanner] = useState('');

  // Modals
  const [addOpen, setAddOpen] = useState(() => searchParams.get('add') === '1');
  const [feedbackTarget, setFeedbackTarget] = useState<Professor | null>(null);
  const [fbStatus, setFbStatus] = useState<OutreachStatus>('Positive Reply');
  const [fbNote, setFbNote] = useState('');
  const [mailTarget, setMailTarget] = useState<Professor | null>(null);

  // Add professor state
  const [pName, setPName] = useState('');
  const [pTitle, setPTitle] = useState('Associate Professor');
  const [pUni, setPUni] = useState('');
  const [pDept, setPDept] = useState('Computer Science');
  const [pLab, setPLab] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pTags, setPTags] = useState('Distributed Systems, Machine Learning');
  const [pDeadline, setPDeadline] = useState('2027-01-15');
  const [pRecruiting, setPRecruiting] = useState(true);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.professors.filter((p) => {
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.university.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.lab.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.feedback.toLowerCase().includes(q);
      const matchesS = statusFilter === 'all' || p.status === statusFilter;
      return matchesQ && matchesS;
    });
  }, [data.professors, query, statusFilter]);

  const openFeedback = (prof: Professor) => {
    setFeedbackTarget(prof);
    setFbStatus(prof.status);
    setFbNote(prof.feedback);
  };

  const handleSaveFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackTarget) return;
    updateProfessorFeedback(feedbackTarget.id, fbStatus, fbNote.trim());
    setBanner(`Updated outreach feedback for ${feedbackTarget.name}.`);
    setFeedbackTarget(null);
  };

  const handleAddProfessor = (e: React.FormEvent) => {
    e.preventDefault();
    addProfessor({
      name: pName.trim(),
      title: pTitle.trim() || 'Professor',
      university: pUni.trim(),
      department: pDept.trim() || 'Computer Science',
      lab: pLab.trim() || 'Research Group',
      email: pEmail.trim(),
      tags: pTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      scholarUrl: 'https://scholar.google.com',
      profileUrl: 'https://scholar.google.com',
      status: 'Not Contacted',
      recruiting: pRecruiting,
      deadline: pDeadline,
      attachedFile: 'None',
      sentSummary: 'Not sent yet — added to outreach list',
      feedback: 'No feedback logged yet.',
    });
    setBanner(`Added ${pName.trim()} to Professors Directory.`);
    setPName('');
    setPUni('');
    setPLab('');
    setPEmail('');
    setAddOpen(false);
  };

  return (
    <main className="flex-1 w-full max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-8 flex flex-col gap-7">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80">
        <div className="flex flex-col gap-1">
          <p className="text-[12px] font-medium text-light-secondary dark:text-dark-secondary">
            Faculty Outreach · Research Alignment
          </p>
          <h1 className="text-[26px] leading-[32px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Professors Directory
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Organize target supervisors by research lab, track cold emails and advisor replies, and keep tailored CVs ready.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 whitespace-nowrap shrink-0 transition-opacity"
        >
          <UserPlus className="w-4 h-4 shrink-0" />
          <span>Add Professor</span>
        </button>
      </header>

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

      {/* Search & Markings Filter */}
      <section className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low w-full sm:w-72 focus-within:border-light-primary dark:focus-within:border-dark-primary transition-colors">
          <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search professors"
            placeholder="Name, interest, uni, feedback..."
            className="w-full bg-transparent text-[13px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:outline-none"
          />
        </div>

        <SelectField
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by outreach marking"
          className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
        >
          <option value="all">All Markings</option>
          {MARKINGS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </SelectField>
      </section>

      {filtered.length === 0 ? (
        <section className="py-14 px-6 rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-center flex flex-col items-center gap-3">
          <p className="text-[15px] font-semibold">No matching professors</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('all');
            }}
            className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:border-light-primary transition-colors"
          >
            Reset filters
          </button>
        </section>
      ) : (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {filtered.map((prof) => (
            <article
              key={prof.id}
              className="h-full rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3.5">
                <header className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                      <span className="text-[14px] font-semibold">{prof.initials}</span>
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                        {prof.name}
                      </h2>
                      <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {prof.title} · {prof.university} ({prof.department})
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[12px] font-semibold shrink-0 whitespace-nowrap ${getOutreachStatusClass(
                      prof.status
                    )}`}
                  >
                    {prof.status}
                  </span>
                </header>

                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {prof.tags.join(' · ')}
                  {prof.recruiting && (
                    <span className="text-light-success dark:text-dark-success"> · Recruiting</span>
                  )}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
                  {prof.scholarUrl && (
                    <a
                      href={prof.scholarUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-light-primary dark:text-dark-primary hover:underline"
                    >
                      Google Scholar
                    </a>
                  )}
                  {prof.profileUrl && (
                    <a
                      href={prof.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-light-primary dark:text-dark-primary hover:underline"
                    >
                      University Profile
                    </a>
                  )}
                  <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {prof.email}
                  </span>
                </div>

                {/* Soft surface container instead of thick left border */}
                <div className="rounded-lg bg-light-surface-container-low/70 dark:bg-dark-surface-container p-3.5 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Outreach &amp; Feedback
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant min-w-0">
                      <Paperclip className="w-3 h-3 shrink-0" />
                      <span className="truncate max-w-[160px]">{prof.attachedFile}</span>
                    </span>
                  </div>
                  <p className="text-[13px] text-light-on-surface dark:text-dark-on-surface">
                    <span className="font-semibold">Sent:</span> {prof.sentSummary}
                  </p>
                  <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                      Feedback:
                    </span>{' '}
                    {prof.feedback}
                  </p>
                </div>
              </div>

              <footer className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => deleteProfessor(prof.id)}
                    aria-label={`Remove ${prof.name}`}
                    className="w-8 h-8 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <Link
                    href={`/send-mail?prof=${encodeURIComponent(prof.id)}`}
                    className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:underline whitespace-nowrap"
                  >
                    Open composer
                  </Link>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openFeedback(prof)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container text-[12px] font-medium whitespace-nowrap transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Mark / Feedback</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMailTarget(prof)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 text-[12px] font-medium whitespace-nowrap transition-opacity"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Mail</span>
                  </button>
                </div>
              </footer>
            </article>
          ))}
        </section>
      )}

      {/* Feedback Modal */}
      <Modal
        open={Boolean(feedbackTarget)}
        onClose={() => setFeedbackTarget(null)}
        title={feedbackTarget ? `Feedback · ${feedbackTarget.name}` : 'Mark / Feedback'}
        description="Update outreach status and log advisor response notes."
      >
        <form onSubmit={handleSaveFeedback} className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Outreach Marking
            </label>
            <SelectField
              fullWidth
              value={fbStatus}
              onChange={(e) => setFbStatus(e.target.value as OutreachStatus)}
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            >
              {MARKINGS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </SelectField>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Feedback &amp; Next Action
            </label>
            <textarea
              rows={4}
              required
              value={fbNote}
              onChange={(e) => setFbNote(e.target.value)}
              placeholder="Advisor feedback or follow-up plan..."
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] leading-relaxed text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>
          <footer className="flex justify-end gap-2 pt-2 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <button
              type="button"
              onClick={() => setFeedbackTarget(null)}
              className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90"
            >
              Save
            </button>
          </footer>
        </form>
      </Modal>

      {/* Add Professor Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Professor"
        description="Save a faculty contact to track outreach, papers, and replies."
      >
        <form onSubmit={handleAddProfessor} className="flex flex-col gap-3">
          <input
            type="text"
            required
            value={pName}
            onChange={(e) => setPName(e.target.value)}
            placeholder="Professor Name (e.g. Prof. Anca Dragan)"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={pUni}
              onChange={(e) => setPUni(e.target.value)}
              placeholder="University"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="text"
              value={pTitle}
              onChange={(e) => setPTitle(e.target.value)}
              placeholder="Title"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={pDept}
              onChange={(e) => setPDept(e.target.value)}
              placeholder="Department"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="text"
              value={pLab}
              onChange={(e) => setPLab(e.target.value)}
              placeholder="Lab / Group"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>
          <input
            type="email"
            required
            value={pEmail}
            onChange={(e) => setPEmail(e.target.value)}
            placeholder="Email Address"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <input
            type="text"
            value={pTags}
            onChange={(e) => setPTags(e.target.value)}
            placeholder="Research interests (comma-separated)"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <input
              type="date"
              required
              value={pDeadline}
              onChange={(e) => setPDeadline(e.target.value)}
              aria-label="Program deadline"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
              <input
                type="checkbox"
                checked={pRecruiting}
                onChange={(e) => setPRecruiting(e.target.checked)}
                className="rounded border-light-outline-variant accent-light-primary"
              />
              <span>Actively recruiting</span>
            </label>
          </div>
          <footer className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90"
            >
              Save
            </button>
          </footer>
        </form>
      </Modal>

      {/* Quick Mail Modal */}
      <QuickMailModal
        open={Boolean(mailTarget)}
        onClose={() => setMailTarget(null)}
        recipientEmail={mailTarget?.email ?? ''}
        recipientName={mailTarget?.name ?? ''}
        professorId={mailTarget?.id}
        onSent={(msg) => setBanner(msg)}
      />
    </main>
  );
}
