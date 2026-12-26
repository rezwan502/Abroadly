'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  LayoutGrid,
  TableProperties,
  Plus,
  Mail,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import { useScholar } from './ScholarProvider';
import { Modal } from './Modal';
import { SelectField } from './SelectField';
import { formatShortDate } from '@/lib/date-utils';
import { getUniversityStatusClass } from '@/lib/status-styles';
import type { UniversityStatus } from '@/lib/types';

const STATUS_OPTIONS: UniversityStatus[] = [
  'Interested',
  'Shortlisted',
  'Preparing',
  'Contacted',
  'Applied',
  'Interview',
];

export function UniversitiesClient() {
  const { data, addUniversity, updateUniversity, deleteUniversity } = useScholar();
  const searchParams = useSearchParams();

  const [query, setQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [addOpen, setAddOpen] = useState(() => searchParams.get('add') === '1');

  // Add form state
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Switzerland');
  const [qsRank, setQsRank] = useState('');
  const [department, setDepartment] = useState('');
  const [programsText, setProgramsText] = useState('PhD Computer Science');
  const [professorName, setProfessorName] = useState('');
  const [professorLab, setProfessorLab] = useState('');
  const [professorEmail, setProfessorEmail] = useState('');
  const [deadline, setDeadline] = useState('2027-01-15');
  const [status, setStatus] = useState<UniversityStatus>('Shortlisted');

  const countries = useMemo(() => {
    const set = new Set(data.universities.map((u) => u.country));
    return Array.from(set).sort();
  }, [data.universities]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.universities.filter((u) => {
      const matchesQ =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.city.toLowerCase().includes(q) ||
        u.country.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.professorName.toLowerCase().includes(q) ||
        u.programs.some((p) => p.toLowerCase().includes(q));
      const matchesC = countryFilter === 'all' || u.country === countryFilter;
      const matchesS = statusFilter === 'all' || u.status === statusFilter;
      return matchesQ && matchesC && matchesS;
    });
  }, [data.universities, query, countryFilter, statusFilter]);

  const getMailHref = (email: string) => {
    const match = data.professors.find((p) => p.email.toLowerCase() === email.toLowerCase());
    return match ? `/send-mail?prof=${encodeURIComponent(match.id)}` : '/send-mail';
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const derivedCode =
      code.trim().toUpperCase().slice(0, 3) ||
      name
        .trim()
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 3) ||
      'UNI';
    const programs = programsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    addUniversity({
      name: name.trim(),
      code: derivedCode,
      city: city.trim(),
      country: country.trim(),
      qsRank: qsRank.trim() || undefined,
      department: department.trim() || 'Computer Science',
      programs: programs.length > 0 ? programs : ['PhD Computer Science'],
      professorName: professorName.trim() || 'Faculty Contact',
      professorLab: professorLab.trim() || 'Systems Lab',
      professorEmail: professorEmail.trim(),
      recruiting: false,
      deadline,
      status,
    });

    setName('');
    setCode('');
    setCity('');
    setQsRank('');
    setDepartment('');
    setProgramsText('PhD Computer Science');
    setProfessorName('');
    setProfessorLab('');
    setProfessorEmail('');
    setAddOpen(false);
  };

  return (
    <main className="flex-1 w-full max-w-[1140px] mx-auto px-5 sm:px-8 lg:px-10 py-8 flex flex-col gap-7">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80">
        <div className="flex flex-col gap-1">
          <p className="text-[12px] font-medium text-light-secondary dark:text-dark-secondary">
            Target Programs · Fall 2027 Intake
          </p>
          <h1 className="text-[26px] leading-[32px] font-semibold tracking-tight text-light-on-surface dark:text-dark-on-surface">
            Universities Directory
          </h1>
          <p className="text-[14px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Compare academic departments, degree tracks, prospective supervisors, lab focus, and portal deadlines.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 whitespace-nowrap shrink-0 transition-opacity"
        >
          <Plus className="w-4 h-4 shrink-0" />
          <span>Add University</span>
        </button>
      </header>

      {/* Search, Filters & View Toggle */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low w-full sm:w-64 focus-within:border-light-primary dark:focus-within:border-dark-primary transition-colors">
            <Search className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search universities"
              placeholder="Filter by name, city, dept..."
              className="w-full bg-transparent text-[13px] text-light-on-surface dark:text-dark-on-surface placeholder:text-light-on-surface-variant/70 dark:placeholder:text-dark-on-surface-variant/70 focus:outline-none"
            />
          </div>

          <SelectField
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            aria-label="Filter by country"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          >
            <option value="all">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </SelectField>

          <SelectField
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface pl-3 py-2 text-[13px] focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          >
            <option value="all">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </SelectField>
        </div>

        <div
          role="tablist"
          aria-label="View mode"
          className="inline-flex items-center gap-1 p-1 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'cards'}
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium whitespace-nowrap transition-colors ${
              viewMode === 'cards'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Cards</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'table'}
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium whitespace-nowrap transition-colors ${
              viewMode === 'table'
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-on-surface dark:text-dark-on-surface shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
            }`}
          >
            <TableProperties className="w-3.5 h-3.5" />
            <span>Table</span>
          </button>
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="py-14 px-6 rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-center flex flex-col items-center gap-3">
          <p className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            No matching universities
          </p>
          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-sm">
            Try clearing your filters or add a new institution to your shortlist.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCountryFilter('all');
              setStatusFilter('all');
            }}
            className="mt-1 px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:border-light-primary dark:hover:border-dark-primary transition-colors"
          >
            Reset filters
          </button>
        </section>
      ) : viewMode === 'cards' ? (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {filtered.map((uni) => (
            <article
              key={uni.id}
              className="h-full rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3.5">
                <header className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                      <span className="font-mono text-[12px] font-medium">{uni.code}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h2 className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                          {uni.name}
                        </h2>
                        {uni.website && (
                          <a
                            href={uni.website}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open ${uni.name} website`}
                            className="text-light-on-surface-variant hover:text-light-primary dark:text-dark-on-surface-variant dark:hover:text-dark-primary shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                        {uni.city}, {uni.country}
                        {uni.qsRank ? ` · ${uni.qsRank}` : ''}
                      </p>
                    </div>
                  </div>
                  <SelectField
                    aria-label={`${uni.name} status`}
                    value={uni.status}
                    onChange={(e) =>
                      updateUniversity(uni.id, { status: e.target.value as UniversityStatus })
                    }
                    className={`bg-transparent text-right text-[12px] font-semibold focus:outline-none cursor-pointer pl-1 pr-5 py-0.5 ${getUniversityStatusClass(
                      uni.status
                    )}`}
                    iconClassName={`right-0.5 w-3.5 h-3.5 ${getUniversityStatusClass(uni.status)}`}
                    wrapperClassName="shrink-0"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option
                        key={s}
                        value={s}
                        className="text-light-on-surface dark:text-dark-on-surface bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
                      >
                        {s}
                      </option>
                    ))}
                  </SelectField>
                </header>

                <p className="text-[13px] text-light-on-surface dark:text-dark-on-surface">
                  {uni.programs.join(' · ')}
                  <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {' '}
                    — {uni.department}
                  </span>
                </p>

                <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-0.5">
                  <span className="text-[13px] font-medium text-light-on-surface dark:text-dark-on-surface">
                    {uni.professorName} · {uni.professorLab}
                    {uni.recruiting && (
                      <span className="text-light-success dark:text-dark-success"> (Recruiting)</span>
                    )}
                  </span>
                  <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {uni.professorEmail}
                  </span>
                </div>
              </div>

              <footer className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2">
                <span className="text-[13px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Due {formatShortDate(uni.deadline)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => deleteUniversity(uni.id)}
                    aria-label={`Remove ${uni.name}`}
                    className="w-8 h-8 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/30 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <Link
                    href={getMailHref(uni.professorEmail)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-light-primary/10 dark:bg-dark-primary/15 text-light-primary dark:text-dark-primary hover:bg-light-primary hover:text-light-on-primary dark:hover:bg-dark-primary dark:hover:text-dark-on-primary transition-colors text-[12px] font-medium whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send Mail</span>
                  </Link>
                </div>
              </footer>
            </article>
          ))}
        </section>
      ) : (
        <section className="w-full overflow-x-auto rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low/60 dark:bg-dark-surface-container">
                <th className="px-4 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  University
                </th>
                <th className="px-4 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Location
                </th>
                <th className="px-4 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Target Professor
                </th>
                <th className="px-4 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Deadline
                </th>
                <th className="px-4 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Status
                </th>
                <th className="px-4 py-3 text-[12px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/60 dark:divide-dark-outline-variant/60">
              {filtered.map((uni) => (
                <tr
                  key={uni.id}
                  className="hover:bg-light-surface-container-low/50 dark:hover:bg-dark-surface-container/60 transition-colors"
                >
                  <td className="px-4 py-3 text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {uni.name}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    {uni.city}, {uni.country}
                  </td>
                  <td className="px-4 py-3 text-[13px] text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {uni.professorName}
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
                    {formatShortDate(uni.deadline)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[12px] font-semibold ${getUniversityStatusClass(uni.status)}`}>
                      {uni.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <Link
                      href={getMailHref(uni.professorEmail)}
                      className="text-[12px] font-medium text-light-primary dark:text-dark-primary hover:underline"
                    >
                      Send Mail
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Add University Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add University"
        description="Track a new target institution, department, and primary faculty contact."
        maxWidth="lg"
      >
        <form onSubmit={handleAdd} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_100px] gap-3">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="University Name (e.g. Imperial College London)"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={3}
              placeholder="Code"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[13px] uppercase text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="text"
              required
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Country"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="text"
              value={qsRank}
              onChange={(e) => setQsRank(e.target.value)}
              placeholder="Rank (e.g. QS #2)"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Department (e.g. Dept. of Computing)"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="text"
              value={programsText}
              onChange={(e) => setProgramsText(e.target.value)}
              placeholder="Programs (comma-separated)"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={professorName}
              onChange={(e) => setProfessorName(e.target.value)}
              placeholder="Primary Professor Name"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="text"
              value={professorLab}
              onChange={(e) => setProfessorLab(e.target.value)}
              placeholder="Lab / Research Group"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="email"
              required
              value={professorEmail}
              onChange={(e) => setProfessorEmail(e.target.value)}
              placeholder="Professor Email"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
            <input
              type="date"
              required
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              aria-label="Application deadline"
              className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-3 py-2 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
            />
          </div>
          <SelectField
            fullWidth
            value={status}
            onChange={(e) => setStatus(e.target.value as UniversityStatus)}
            aria-label="Initial status"
            className="rounded-lg border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface pl-3 py-2 text-[13px] text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:border-light-primary dark:focus:border-dark-primary"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </SelectField>

          <footer className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="px-4 py-2 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant text-[13px] font-medium hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-[13px] font-medium hover:opacity-90 transition-opacity"
            >
              Save University
            </button>
          </footer>
        </form>
      </Modal>
    </main>
  );
}
