'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, ArrowRight, CheckCircle2, Circle, Trash2 } from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { Modal } from './Modal';
import { SelectField } from './SelectField';
import { REFERENCE_TODAY, formatShortDate, getDaysUntil, getMonthDay } from '@/lib/date-utils';
import type { CustomDeadline } from '@/lib/types';

interface TimelineEntry {
  id: string;
  source: 'application' | 'custom';
  title: string;
  subtitle: string;
  date: string;
  done: boolean;
  statusTag: string;
  category?: string;
}

export function DeadlinesClient() {
  const { data, addCustomDeadline, toggleCustomDeadline, deleteCustomDeadline } = useScholar();
  const [filter, setFilter] = useState<'pending' | 'all' | 'done'>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [date, setDate] = useState('2026-12-28');
  const [category, setCategory] = useState<CustomDeadline['category']>('Milestone');

  const entries = useMemo<TimelineEntry[]>(() => {
    const appItems: TimelineEntry[] = data.applications.map((a) => {
      const done = a.stage === 'Submitted' || a.stage === 'Interview';
      return {
        id: a.id,
        source: 'application',
        title: `${a.university} · ${a.program}`,
        subtitle: `${a.department} · ${a.professorName} · Milestone: ${a.milestone}`,
        date: a.deadline,
        done,
        statusTag: a.stage,
      };
    });

    const customItems: TimelineEntry[] = data.customDeadlines.map((d) => ({
      id: d.id,
      source: 'custom',
      title: d.title,
      subtitle: `${d.category} · ${d.subtitle}`,
      date: d.date,
      done: d.completed,
      statusTag: d.completed ? 'Completed' : d.category,
      category: d.category,
    }));

    return [...appItems, ...customItems].sort((a, b) => a.date.localeCompare(b.date));
  }, [data.applications, data.customDeadlines]);

  const filtered = useMemo(() => {
    if (filter === 'pending') return entries.filter((e) => !e.done);
    if (filter === 'done') return entries.filter((e) => e.done);
    return entries;
  }, [entries, filter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addCustomDeadline({
      title: title.trim(),
      subtitle: subtitle.trim() || 'Personal milestone',
      date,
      category,
    });
    setTitle('');
    setSubtitle('');
    setModalOpen(false);
  };

  return (
    <main className="flex-1 w-full max-w-[1000px] mx-auto px-5 sm:px-8 lg:px-10 py-8 flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80">
        <div>
          <p className="text-[12px] font-medium text-light-secondary dark:text-dark-secondary">
            Submission Calendar · Priority Queue
          </p>
          <h1 className="text-[26px] leading-[32px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface mt-1">
            Deadlines &amp; Milestones
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Every portal cutoff, fellowship date, score dispatch, and follow-up reminder sorted by urgency.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-[12px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
            Today: {formatShortDate(REFERENCE_TODAY)}
          </span>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 whitespace-nowrap transition-opacity"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Milestone</span>
          </button>
        </div>
      </header>

      {/* Filter Bar */}
      <section className="flex items-center justify-between gap-3 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant/70">
          {(
            [
              { key: 'all', label: `All (${entries.length})` },
              { key: 'pending', label: `Pending (${entries.filter((e) => !e.done).length})` },
              { key: 'done', label: `Completed (${entries.filter((e) => e.done).length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-md text-[12px] font-medium tabular-nums whitespace-nowrap transition-colors ${
                filter === tab.key
                  ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                  : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Hairline Vertical Timeline */}
      {filtered.length === 0 ? (
        <section className="py-12 px-6 rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          No deadlines in this view.
        </section>
      ) : (
        <section className="relative pl-7 flex flex-col gap-5">
          {/* Thin hairline vertical timeline rail */}
          <div
            className="absolute left-[5px] top-6 bottom-6 w-px bg-light-outline-variant/80 dark:bg-dark-outline-variant/80"
            aria-hidden="true"
          />

          {filtered.map((item) => {
            const { month, day } = getMonthDay(item.date);
            const daysLeft = getDaysUntil(item.date);

            let dotClass = 'bg-light-info dark:bg-dark-info';
            let tileClass =
              'bg-light-info-container dark:bg-dark-info-container text-light-on-info-container dark:text-dark-on-info-container';
            let countdownClass = 'text-light-info dark:text-dark-info';
            let countdownText = `${daysLeft} days left`;

            if (item.done) {
              dotClass = 'bg-light-success dark:bg-dark-success';
              tileClass =
                'bg-light-success-container dark:bg-dark-success-container text-light-on-success-container dark:text-dark-on-success-container';
              countdownClass = 'text-light-success dark:text-dark-success';
              countdownText = item.statusTag;
            } else if (daysLeft < 0) {
              dotClass = 'bg-light-error dark:bg-dark-error';
              tileClass =
                'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container';
              countdownClass = 'text-light-error dark:text-dark-error';
              countdownText = `${Math.abs(daysLeft)} days overdue`;
            } else if (daysLeft <= 7) {
              dotClass = 'bg-light-error dark:bg-dark-error';
              tileClass =
                'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container';
              countdownClass = 'text-light-error dark:text-dark-error';
              countdownText = daysLeft === 0 ? 'Due today' : `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`;
            } else if (daysLeft <= 25) {
              dotClass = 'bg-light-warning dark:bg-dark-warning';
              tileClass =
                'bg-light-warning-container dark:bg-dark-warning-container text-light-on-warning-container dark:text-dark-on-warning-container';
              countdownClass = 'text-light-warning dark:text-dark-warning';
            }

            return (
              <article
                key={`${item.source}-${item.id}`}
                className="relative rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <span
                  className={`absolute -left-[27px] top-8 w-2.5 h-2.5 rounded-full ring-4 ring-light-surface dark:ring-dark-surface ${dotClass}`}
                  aria-hidden="true"
                />
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-lg flex flex-col items-center justify-center shrink-0 ${tileClass}`}
                  >
                    <span className="text-[11px] font-medium leading-none">{month}</span>
                    <span className="text-[17px] font-semibold leading-tight tabular-nums">
                      {day}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h2
                      className={`text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate ${
                        item.done && item.source === 'custom' ? 'line-through opacity-75' : ''
                      }`}
                    >
                      {item.title}
                    </h2>
                    <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                  <span
                    className={`text-[12px] font-semibold tabular-nums whitespace-nowrap ${countdownClass}`}
                  >
                    {countdownText}
                  </span>

                  {item.source === 'application' ? (
                    <Link
                      href="/tracker"
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
                    >
                      <span>Open Tracker</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleCustomDeadline(item.id)}
                        aria-label={item.done ? 'Mark incomplete' : 'Mark complete'}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary whitespace-nowrap"
                      >
                        {item.done ? (
                          <CheckCircle2 className="w-4 h-4 text-light-success dark:text-dark-success" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                        <span>{item.done ? 'Done' : 'Mark done'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCustomDeadline(item.id)}
                        aria-label={`Delete ${item.title}`}
                        className="w-7 h-7 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Add Milestone Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Milestone"
        description="Add a personal deadline such as a test score dispatch, fellowship, or follow-up reminder."
      >
        <form onSubmit={handleAdd} className="flex flex-col gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Milestone Title (e.g. DAAD Fellowship Cutoff)"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder="Details or portal note"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Milestone date"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <SelectField
              fullWidth
              value={category}
              onChange={(e) => setCategory(e.target.value as CustomDeadline['category'])}
              aria-label="Category"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            >
              <option value="Milestone">Milestone</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Test Score">Test Score</option>
              <option value="Fellowship">Fellowship</option>
            </SelectField>
          </div>
          <footer className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90"
            >
              Save Milestone
            </button>
          </footer>
        </form>
      </Modal>
    </main>
  );
}
