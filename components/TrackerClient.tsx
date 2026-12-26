'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Plus, Mail, Trash2, CheckCircle2, X } from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { Modal } from './Modal';
import { QuickMailModal } from './QuickMailModal';
import { SelectField } from './SelectField';
import { formatShortDate } from '@/lib/date-utils';
import { getStageSelectClass } from '@/lib/status-styles';
import type { ApplicationRecord, ApplicationStage } from '@/lib/types';

const STAGES: ApplicationStage[] = [
  'Interested',
  'Shortlisted',
  'Preparing',
  'Prof. Contacted',
  'Ready',
  'Submitted',
  'Interview',
];

const NEXT_STEP_GROUPS: { group: string; steps: string[] }[] = [
  {
    group: 'Faculty Outreach',
    steps: [
      'Shortlist target labs & recent papers',
      'Draft initial outreach email & tailor CV',
      'Send first cold email to professor',
      'Follow up with professor (no reply)',
      'Reply to professor feedback & share proposal',
      'Schedule preliminary lab / Zoom call',
      'Prepare research slides for professor call',
    ],
  },
  {
    group: 'Documents & Tests',
    steps: [
      'Update Academic CV & publications list',
      'Write & refine Statement of Purpose (SOP)',
      'Draft & finalize research proposal',
      'Verify official transcripts & grading scale',
      'Send IELTS / TOEFL / GRE official scores',
      'Request recommendation letters (LORs)',
      'Follow up with recommenders for portal upload',
    ],
  },
  {
    group: 'Application Submission',
    steps: [
      'Complete online portal & faculty preferences',
      'Pay application fee / apply for fee waiver',
      'Submit application before deadline',
      'Confirm all documents & LORs received',
    ],
  },
  {
    group: 'Review & Interview',
    steps: [
      'Application complete · Under committee review',
      'Prepare for admissions / faculty interview',
      'Complete technical interview',
      'Send post-interview thank-you email',
      'Apply for scholarship / funding / TA-RA',
      'Await final admission decision',
    ],
  },
];

const ALL_NEXT_STEPS = new Set(NEXT_STEP_GROUPS.flatMap((g) => g.steps));

export function TrackerClient() {
  const { data, addApplication, updateApplicationStage, updateApplication, deleteApplication } =
    useScholar();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState<'all' | ApplicationStage>('all');
  const [addOpen, setAddOpen] = useState(() => searchParams.get('add') === '1');
  const [mailTarget, setMailTarget] = useState<ApplicationRecord | null>(null);
  const [banner, setBanner] = useState('');

  // Add application form
  const [university, setUniversity] = useState('');
  const [program, setProgram] = useState('PhD Computer Science');
  const [degreeType, setDegreeType] = useState<'PhD' | 'DPhil' | 'MSc'>('PhD');
  const [professorName, setProfessorName] = useState('');
  const [professorEmail, setProfessorEmail] = useState('');
  const [deadline, setDeadline] = useState('2027-01-15');
  const [stage, setStage] = useState<ApplicationStage>('Preparing');
  const [nextStep, setNextStep] = useState('Draft initial outreach email & tailor CV');

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: data.applications.length };
    for (const s of STAGES) {
      map[s] = data.applications.filter((a) => a.stage === s).length;
    }
    return map;
  }, [data.applications]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.applications
      .filter((a) => {
        const matchesQ =
          !q ||
          a.university.toLowerCase().includes(q) ||
          a.program.toLowerCase().includes(q) ||
          a.professorName.toLowerCase().includes(q) ||
          a.nextStep.toLowerCase().includes(q) ||
          a.stage.toLowerCase().includes(q);
        const matchesS = stageFilter === 'all' || a.stage === stageFilter;
        return matchesQ && matchesS;
      })
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [data.applications, query, stageFilter]);

  const filterButtons: { key: 'all' | ApplicationStage; label: string }[] = [
    { key: 'all', label: `All (${counts.all})` },
    { key: 'Shortlisted', label: `Shortlisted (${counts.Shortlisted})` },
    { key: 'Preparing', label: `Preparing (${counts.Preparing})` },
    { key: 'Ready', label: `Ready (${counts.Ready})` },
    { key: 'Submitted', label: `Submitted (${counts.Submitted})` },
    { key: 'Interview', label: `Interview (${counts.Interview})` },
  ];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const matchedProf = data.professors.find(
      (p) => p.email.toLowerCase() === professorEmail.trim().toLowerCase()
    );
    addApplication({
      university: university.trim(),
      program: program.trim(),
      department: 'Computer Science',
      degreeType,
      professorName: professorName.trim(),
      professorLab: matchedProf?.lab ?? 'Research Group',
      professorEmail: professorEmail.trim(),
      professorId: matchedProf?.id,
      stage,
      deadline,
      nextStep: nextStep.trim() || 'Draft initial outreach email & tailor CV',
      milestone: 'Portal Application',
    });
    setBanner(`Added ${university.trim()} to Application Tracker.`);
    setUniversity('');
    setProfessorName('');
    setProfessorEmail('');
    setAddOpen(false);
  };

  return (
    <main className="flex-1 w-full max-w-[1220px] mx-auto px-5 sm:px-7 lg:px-8 py-8 flex flex-col gap-7">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80">
        <div className="flex flex-col gap-1">
          <p className="text-[12px] font-medium text-light-secondary dark:text-dark-secondary">
            Admissions Pipeline · Live Stages
          </p>
          <h1 className="text-[26px] leading-[32px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Application Tracker
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Move every program from shortlist to interview, update submission stages inline, and email target advisors.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 whitespace-nowrap shrink-0 transition-opacity"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Quick Add</span>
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

      {/* Search & Stage Filter Segmented Buttons */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low w-full sm:w-64 focus-within:border-light-primary dark:focus-within:border-dark-primary transition-colors">
          <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search applications"
            placeholder="Search university, prof, stage..."
            className="w-full bg-transparent text-[13px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant/70">
          {filterButtons.map((btn) => {
            const active = stageFilter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                onClick={() => setStageFilter(btn.key)}
                className={`px-3 py-1.5 rounded-md text-[12px] font-medium tabular-nums whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Unified Application Table */}
      <section className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low overflow-hidden">
        {filtered.length === 0 ? (
          <div className="py-14 px-6 text-center flex flex-col items-center gap-3">
            <p className="text-[15px] font-semibold">No applications match this filter</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setStageFilter('all');
              }}
              className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:border-light-primary transition-colors"
            >
              Show all applications
            </button>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full xl:table-fixed min-w-[980px] xl:min-w-0 text-left border-collapse">
              <thead>
                <tr className="border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-low/60 dark:bg-dark-surface-container">
                  <th className="w-[18%] pl-5 pr-2.5 py-3.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    University &amp; Program
                  </th>
                  <th className="w-[20%] px-2.5 py-3.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Target Professor &amp; Email
                  </th>
                  <th className="w-[15%] px-2.5 py-3.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Current Stage
                  </th>
                  <th className="w-[11%] px-2.5 py-3.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Deadline
                  </th>
                  <th className="w-[23%] px-2.5 py-3.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Next Step
                  </th>
                  <th className="w-[13%] pl-2 pr-4 py-3.5 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant/70">
                {filtered.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/60 transition-colors"
                  >
                    <td className="pl-5 pr-2.5 py-3.5 align-middle">
                      <span
                        className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface block truncate"
                        title={app.university}
                      >
                        {app.university}
                      </span>
                      <span
                        className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate"
                        title={app.program}
                      >
                        {app.program}
                      </span>
                    </td>
                    <td className="px-2.5 py-3.5 align-middle">
                      <span
                        className="text-[13px] text-light-on-surface dark:text-dark-on-surface block truncate"
                        title={`${app.professorName} · ${app.professorLab}`}
                      >
                        {app.professorName} · {app.professorLab}
                      </span>
                      <span
                        className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate"
                        title={app.professorEmail}
                      >
                        {app.professorEmail}
                      </span>
                    </td>
                    <td className="px-2.5 py-3.5 align-middle">
                      <SelectField
                        fullWidth
                        aria-label={`${app.university} stage`}
                        value={app.stage}
                        onChange={(e) =>
                          updateApplicationStage(app.id, e.target.value as ApplicationStage)
                        }
                        className={`rounded-lg border-0 pl-2.5 pr-7 py-1.5 text-[12px] font-medium focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary cursor-pointer truncate ${getStageSelectClass(
                          app.stage
                        )}`}
                        iconClassName="right-2"
                      >
                        {STAGES.map((s) => (
                          <option
                            key={s}
                            value={s}
                            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface"
                          >
                            {s}
                          </option>
                        ))}
                      </SelectField>
                    </td>
                    <td className="px-2.5 py-3.5 align-middle font-mono text-[12px] tabular-nums text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                      {formatShortDate(app.deadline)}
                    </td>
                    <td className="px-2.5 py-3.5 align-middle">
                      <SelectField
                        fullWidth
                        aria-label={`${app.university} next step`}
                        title={app.nextStep}
                        value={app.nextStep}
                        onChange={(e) =>
                          updateApplication(app.id, { nextStep: e.target.value })
                        }
                        className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low/55 dark:bg-dark-surface-container/60 text-light-on-surface dark:text-dark-on-surface pl-2.5 pr-7 py-1.5 text-[12px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary cursor-pointer truncate"
                        iconClassName="right-2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                      >
                        {!ALL_NEXT_STEPS.has(app.nextStep) && (
                          <option
                            value={app.nextStep}
                            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface"
                          >
                            {app.nextStep}
                          </option>
                        )}
                        {NEXT_STEP_GROUPS.map((group) => (
                          <optgroup
                            key={group.group}
                            label={group.group}
                            className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant font-semibold"
                          >
                            {group.steps.map((step) => (
                              <option
                                key={step}
                                value={step}
                                className="bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-normal"
                              >
                                {step}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </SelectField>
                    </td>
                    <td className="pl-2 pr-4 py-3.5 align-middle">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setMailTarget(app)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-light-primary/25 dark:border-dark-primary/30 bg-light-primary/5 dark:bg-dark-primary/10 text-light-primary dark:text-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary text-[12px] font-medium whitespace-nowrap transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          <span>Mail</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteApplication(app.id)}
                          aria-label={`Remove ${app.university}`}
                          className="w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30 shrink-0 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Quick Add Application Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Quick Add Application"
        description="Track a new program, faculty contact, and submission cutoff."
      >
        <form onSubmit={handleAdd} className="flex flex-col gap-3">
          <input
            type="text"
            required
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            placeholder="University (e.g. Imperial College London)"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_110px] gap-3">
            <input
              type="text"
              required
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              placeholder="Program"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <SelectField
              fullWidth
              value={degreeType}
              onChange={(e) => setDegreeType(e.target.value as 'PhD' | 'DPhil' | 'MSc')}
              aria-label="Degree type"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            >
              <option value="PhD">PhD</option>
              <option value="DPhil">DPhil</option>
              <option value="MSc">MSc</option>
            </SelectField>
          </div>
          <input
            type="text"
            required
            value={professorName}
            onChange={(e) => setProfessorName(e.target.value)}
            placeholder="Target Professor"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <input
            type="email"
            required
            value={professorEmail}
            onChange={(e) => setProfessorEmail(e.target.value)}
            placeholder="Professor Email"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              aria-label="Application deadline"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <SelectField
              fullWidth
              value={stage}
              onChange={(e) => setStage(e.target.value as ApplicationStage)}
              aria-label="Initial stage"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </SelectField>
          </div>
          <SelectField
            fullWidth
            value={nextStep}
            onChange={(e) => setNextStep(e.target.value)}
            aria-label="Next step"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary truncate"
          >
            {NEXT_STEP_GROUPS.map((group) => (
              <optgroup key={group.group} label={group.group}>
                {group.steps.map((step) => (
                  <option key={step} value={step}>
                    {step}
                  </option>
                ))}
              </optgroup>
            ))}
          </SelectField>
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
              Add
            </button>
          </footer>
        </form>
      </Modal>

      <QuickMailModal
        open={Boolean(mailTarget)}
        onClose={() => setMailTarget(null)}
        recipientEmail={mailTarget?.professorEmail ?? ''}
        recipientName={mailTarget?.professorName ?? ''}
        professorId={mailTarget?.professorId}
        onSent={(msg) => setBanner(msg)}
      />
    </main>
  );
}
