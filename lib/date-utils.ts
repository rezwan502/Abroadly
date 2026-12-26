export const REFERENCE_TODAY = '2026-12-14';

const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysUntil(targetIso: string, fromIso = REFERENCE_TODAY): number {
  const a = parseIsoDate(fromIso);
  const b = parseIsoDate(targetIso);
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

export function formatShortDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split('-').map(Number);
  const mon = MONTHS_SHORT[(m || 1) - 1] ?? 'Jan';
  return `${mon} ${String(d).padStart(2, '0')}, ${y}`;
}

export function getMonthDay(iso: string): { month: string; day: string } {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return { month: 'TBD', day: '--' };
  const [, m, d] = iso.split('-').map(Number);
  return {
    month: MONTHS_SHORT[(m || 1) - 1] ?? 'Jan',
    day: String(d).padStart(2, '0'),
  };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function getInitials(name: string): string {
  const cleaned = name.replace(/^(Prof\.|Dr\.|Mr\.|Ms\.)\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
