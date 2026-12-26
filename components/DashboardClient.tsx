'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Landmark, UserPlus, Kanban, ArrowRight, Check } from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { Modal } from './Modal';
import { getDaysUntil, getMonthDay } from '@/lib/date-utils';
import type { ApplicationStage } from '@/lib/types';

const STAGE_ORDER: { key: ApplicationStage; label: string; barClass: string }[] = [
  {
    key: 'Interested',
    label: 'Interested',
    barClass: 'bg-light-outline-variant dark:bg-dark-outline-variant',
  },
  {
    key: 'Shortlisted',
    label: 'Shortlisted',
    barClass: 'bg-light-secondary dark:bg-dark-secondary',
  },
  {
    key: 'Preparing',
    label: 'Preparing',
    barClass: 'bg-light-warning dark:bg-dark-warning',
  },
  {
    key: 'Prof. Contacted',
    label: 'Contacted',
    barClass: 'bg-light-info dark:bg-dark-info',
  },
  {
    key: 'Ready',
    label: 'Ready',
    barClass: 'bg-light-tertiary dark:bg-dark-tertiary',
  },
  {
    key: 'Submitted',
    label: 'Submitted',
    barClass: 'bg-light-primary dark:bg-dark-primary',
  },
  {
    key: 'Interview',
    label: 'Interview',
    barClass: 'bg-light-success dark:bg-dark-success',
  },
];

export function DashboardClient() {
  const { data } = useScholar();
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  const metrics = useMemo(() => {
    const countryCount = new Set(data.universities.map((u) => u.country)).size;
    const totalPrograms = data.universities.reduce((sum, u) => sum + u.programs.length, 0);
    const phdCount = data.universities.reduce(
      (sum, u) => sum + u.programs.filter((p) => /phd|dphil/i.test(p)).length,
      0
    );
    const mscCount = Math.max(0, totalPrograms - phdCount);
    const recruitingCount = data.professors.filter((p) => p.recruiting).length;
    const submittedCount = data.applications.filter((a) => a.stage === 'Submitted').length;
    const interviewCount = data.applications.filter((a) => a.stage === 'Interview').length;
    const lorSent = data.recommenders.reduce((sum, r) => sum + r.sentCount, 0);
    const lorTotal = data.recommenders.reduce((sum, r) => sum + r.totalCount, 0);
    const readyDocs = data.documents.filter(
      (d) => d.status === 'Final' || d.status === 'Verified'
    ).slice(0, 3);

    return {
      countryCount,
      totalPrograms,
      phdCount,
      mscCount,
      recruitingCount,
      submittedCount,
      interviewCount,
      lorSent,
      lorTotal,
      readyDocs,
    };
  }, [data]);

  const stageCounts = useMemo(() => {
    const counts: Record<ApplicationStage, number> = {
      Interested: 0,
      Shortlisted: 0,
      Preparing: 0,
      'Prof. Contacted': 0,
      Ready: 0,
      Submitted: 0,
      Interview: 0,
    };
    for (const app of data.applications) {
      counts[app.stage] = (counts[app.stage] ?? 0) + 1;
    }
    return counts;
  }, [data.applications]);

  const sortedDeadlines = useMemo(() => {
    return [...data.applications]
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 5);
  }, [data.applications]);

  const urgentApp = useMemo(() => {
    const active = data.applications
      .filter((a) => a.stage !== 'Submitted' && a.stage !== 'Interview')
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
    return active[0] ?? data.applications[0] ?? null;
  }, [data.applications]);

  const totalApps = Math.max(1, data.applications.length);

  return (
    <main className="flex-1 w-full max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-8 flex flex-col gap-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-light-secondary dark:text-dark-secondary">
            {data.cycleLabel}
          </p>
          <h1 className="text-[26px] leading-[32px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface mt-1">
            Higher Studies Overview
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Your roadmap across target universities, faculty outreach, application files, and submission cutoffs.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/tracker"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary whitespace-nowrap transition-colors"
          >
            Open Tracker
          </Link>
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 whitespace-nowrap transition-opacity"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Quick Add</span>
          </button>
        </div>
      </header>

      {/* Unboxed Typographic Metric Strip */}
      <section
        aria-label="Cycle overview metrics"
        className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-light-outline-variant/80 dark:divide-dark-outline-variant/80 py-4 border-y border-light-outline-variant/80 dark:border-dark-outline-variant/80"
      >
        <Link href="/universities" className="pr-4 pb-3 sm:pb-0 group">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant block">
            Universities
          </span>
          <span className="text-[28px] leading-[36px] font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors block">
            {data.universities.length}
          </span>
          <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant block">
            Across {metrics.countryCount} {metrics.countryCount === 1 ? 'country' : 'countries'}
          </span>
        </Link>

        <Link href="/universities" className="pl-4 sm:px-6 pb-3 sm:pb-0 group">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant block">
            Target Programs
          </span>
          <span className="text-[28px] leading-[36px] font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors block">
            {metrics.totalPrograms}
          </span>
          <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums block">
            {metrics.phdCount} PhD · {metrics.mscCount} MSc
          </span>
        </Link>

        <Link href="/professors" className="pr-4 sm:px-6 pt-3 sm:pt-0 group">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant block">
            Professors
          </span>
          <span className="text-[28px] leading-[36px] font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors block">
            {data.professors.length}
          </span>
          <span className="text-[13px] text-light-success dark:text-dark-success tabular-nums block">
            {metrics.recruitingCount} actively recruiting
          </span>
        </Link>

        <Link href="/tracker" className="pl-4 sm:pl-6 pt-3 sm:pt-0 group">
          <span className="text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant block">
            Submitted
          </span>
          <span className="text-[28px] leading-[36px] font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface group-hover:text-light-primary dark:group-hover:text-dark-primary transition-colors block">
            {metrics.submittedCount}
          </span>
          <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums block">
            {metrics.interviewCount} in interview
          </span>
        </Link>
      </section>

      {/* Asymmetric Two-Column Workspace (7/5) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Next Cutoff Spotlight */}
          {urgentApp && (() => {
            const { month, day } = getMonthDay(urgentApp.deadline);
            const daysLeft = getDaysUntil(urgentApp.deadline);
            const daysLabel =
              daysLeft < 0
                ? `${Math.abs(daysLeft)}d overdue`
                : daysLeft === 0
                  ? 'Due today'
                  : daysLeft === 1
                    ? '1 day left'
                    : `${daysLeft} days left`;
            return (
              <div className="rounded-xl border border-light-error/25 dark:border-dark-error/30 bg-light-error-container/40 dark:bg-dark-error-container/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-error/25 dark:border-dark-error/30 text-light-error dark:text-dark-error flex flex-col items-center justify-center shrink-0">
                    <span className="text-[11px] font-medium leading-none">{month}</span>
                    <span className="text-[16px] font-semibold leading-tight tabular-nums">
                      {day}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium text-light-error dark:text-dark-error tabular-nums">
                      Next Cutoff · {daysLabel}
                    </p>
                    <p className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface mt-0.5 truncate">
                      {urgentApp.university} · {urgentApp.program}
                    </p>
                    <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {urgentApp.professorName} · {urgentApp.milestone}
                    </p>
                  </div>
                </div>
                <Link
                  href="/tracker"
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-[12px] font-medium text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary shrink-0 whitespace-nowrap transition-colors"
                >
                  <span>Review</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            );
          })()}

          {/* Pipeline Momentum */}
          <article className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-6 flex flex-col gap-5">
            <header className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-[18px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
                  Pipeline Momentum
                </h2>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {data.applications.length} tracked applications across application stages
                </p>
              </div>
              <Link
                href="/tracker"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
              >
                <span>Manage</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </header>

            <div
              className="w-full h-2.5 rounded-full overflow-hidden flex bg-light-surface-container dark:bg-dark-surface-container"
              role="img"
              aria-label="Application pipeline distribution"
            >
              {STAGE_ORDER.map((stage) => {
                const count = stageCounts[stage.key];
                if (count === 0) return null;
                const pct = (count / totalApps) * 100;
                return (
                  <div
                    key={stage.key}
                    className={stage.barClass}
                    style={{ width: `${pct}%` }}
                    title={`${stage.label}: ${count}`}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
              {STAGE_ORDER.filter((s) => stageCounts[s.key] > 0 || s.key !== 'Interested').map(
                (stage) => {
                  const count = stageCounts[stage.key];
                  return (
                    <Link
                      key={stage.key}
                      href="/tracker"
                      className={`rounded-lg border px-3.5 py-2.5 flex flex-col gap-1.5 transition-colors hover:border-light-primary/40 dark:hover:border-dark-primary/40 ${
                        count > 0
                          ? 'border-light-outline-variant/65 dark:border-dark-outline-variant/65 bg-light-surface-container-low/65 dark:bg-dark-surface-container/60'
                          : 'border-light-outline-variant/40 dark:border-dark-outline-variant/40 bg-transparent opacity-65'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant min-w-0">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${stage.barClass}`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{stage.label}</span>
                      </span>
                      <span className="text-[20px] leading-none font-semibold tabular-nums text-light-on-surface dark:text-dark-on-surface">
                        {count}
                      </span>
                    </Link>
                  );
                }
              )}
            </div>

            <footer className="pt-4 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {metrics.readyDocs.map((doc) => (
                  <span key={doc.id} className="inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-light-success dark:text-dark-success shrink-0" />
                    <span>
                      {doc.title.split(' (')[0]} {doc.version}
                    </span>
                  </span>
                ))}
              </div>
              <Link
                href="/documents"
                className="inline-flex items-center gap-1 text-[13px] font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap tabular-nums"
              >
                <span>
                  {metrics.lorSent}/{metrics.lorTotal} LORs
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </footer>
          </article>
        </div>

        {/* Right Column (5 cols): Unboxed Upcoming Deadlines Feed */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          <header className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[18px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
                Upcoming Deadlines
              </h2>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Chronological cutoffs
              </p>
            </div>
            <Link
              href="/deadlines"
              className="inline-flex items-center gap-1 text-[13px] font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </header>

          {sortedDeadlines.length === 0 ? (
            <div className="py-8 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No deadlines tracked yet. Add an application in the Tracker to see cutoffs here.
            </div>
          ) : (
            <ul className="divide-y divide-light-outline-variant/70 dark:divide-dark-outline-variant/70 border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70">
              {sortedDeadlines.map((app) => {
                const { month, day } = getMonthDay(app.deadline);
                const daysLeft = getDaysUntil(app.deadline);
                const isDone = app.stage === 'Submitted' || app.stage === 'Interview';

                let statusLabel = `${daysLeft} days`;
                let statusColor = 'text-light-info dark:text-dark-info';
                if (isDone) {
                  statusLabel = app.stage;
                  statusColor = 'text-light-success dark:text-dark-success';
                } else if (daysLeft < 0) {
                  statusLabel = `${Math.abs(daysLeft)}d past`;
                  statusColor = 'text-light-error dark:text-dark-error';
                } else if (daysLeft <= 2) {
                  statusLabel = daysLeft === 0 ? 'Today' : `${daysLeft} day`;
                  statusColor = 'text-light-error dark:text-dark-error';
                } else if (daysLeft <= 7) {
                  statusLabel = `${daysLeft} days`;
                  statusColor = 'text-light-warning dark:text-dark-warning';
                }

                return (
                  <li key={app.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/80 dark:border-dark-outline-variant flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-medium leading-none text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {month}
                        </span>
                        <span className="text-[14px] font-semibold leading-tight tabular-nums text-light-on-surface dark:text-dark-on-surface">
                          {day}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {app.university} · {app.degreeType}
                        </p>
                        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                          {app.professorName}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[12px] font-medium tabular-nums shrink-0 whitespace-nowrap ${statusColor}`}
                    >
                      {statusLabel}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </section>

      {/* Quick Add Modal */}
      <Modal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        title="Quick add record"
        description="Jump straight to creating a new entry in your workspace."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link
            href="/universities?add=1"
            onClick={() => setQuickAddOpen(false)}
            className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface hover:border-light-primary dark:hover:border-dark-primary flex flex-col gap-1.5 transition-colors"
          >
            <Landmark className="w-5 h-5 text-light-primary dark:text-dark-primary" />
            <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Add University
            </span>
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Institution, city &amp; degree tracks
            </span>
          </Link>
          <Link
            href="/professors?add=1"
            onClick={() => setQuickAddOpen(false)}
            className="p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface hover:border-light-primary dark:hover:border-dark-primary flex flex-col gap-1.5 transition-colors"
          >
            <UserPlus className="w-5 h-5 text-light-primary dark:text-dark-primary" />
            <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Add Professor
            </span>
            <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Faculty contact &amp; lab profile
            </span>
          </Link>
          <Link
            href="/tracker?add=1"
            onClick={() => setQuickAddOpen(false)}
            className="sm:col-span-2 p-4 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface hover:border-light-primary dark:hover:border-dark-primary flex items-center justify-between gap-3 transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Kanban className="w-5 h-5 text-light-primary dark:text-dark-primary shrink-0" />
              <div className="min-w-0">
                <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface block">
                  Track Application
                </span>
                <span className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                  Add a program deadline &amp; pipeline stage
                </span>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
          </Link>
        </div>
      </Modal>
    </main>
  );
}
