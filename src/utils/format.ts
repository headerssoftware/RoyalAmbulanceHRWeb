const currency = new Intl.NumberFormat('en-SG', {
  style: 'currency',
  currency: 'SGD',
  minimumFractionDigits: 2,
});

const number = new Intl.NumberFormat('en-SG', { maximumFractionDigits: 2 });

export const formatCurrency = (value: number | null | undefined): string =>
  currency.format(value ?? 0);

/** Compact currency for dense KPI tiles, e.g. $48.2K */
export const formatCompactCurrency = (value: number): string =>
  new Intl.NumberFormat('en-SG', {
    style: 'currency',
    currency: 'SGD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value);

export const formatNumber = (value: number | null | undefined): string => number.format(value ?? 0);

const parseISO = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
};

export const formatDate = (iso: string | null | undefined): string => {
  if (!iso) return '—';
  return parseISO(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (iso: string): string =>
  new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

/** "26 Dec 2026, 03:40 pm" */
export const formatLogTime = (iso: string): string =>
  new Date(iso).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

/** Completed years since the date of birth */
export const getAge = (dob: string | null): number | null => {
  if (!dob) return null;
  const birth = parseISO(dob);
  const today = new Date();
  const hadBirthday = today.getMonth() * 100 + today.getDate() >= birth.getMonth() * 100 + birth.getDate();
  return today.getFullYear() - birth.getFullYear() - (hadBirthday ? 0 : 1);
};

/** "2026-11" -> "November 2026" */
export const formatMonth = (month: string, style: 'long' | 'short' = 'long'): string => {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-GB', {
    month: style,
    year: 'numeric',
  });
};

export const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

/** Names in the source data are upper-case: "MOHD NIZAM" -> "Mohd Nizam" */
export const toTitleCase = (value: string): string =>
  value.toLowerCase().replace(/(^|[\s'.-])([a-z])/g, (_, sep: string, ch: string) => sep + ch.toUpperCase());

export const toISODate = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const toMonthKey = (date: Date): string => toISODate(date).slice(0, 7);

export const round2 = (value: number): number => Math.round((value + Number.EPSILON) * 100) / 100;
