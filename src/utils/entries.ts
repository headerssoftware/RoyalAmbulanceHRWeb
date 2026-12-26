import type { PayrollEntry } from '../services/types';
import { formatDate, formatTime } from './format';
import { OT_CATEGORY_LABEL } from './payroll';

export const describeEntry = (e: PayrollEntry) => (e.type === 'OVERTIME' ? OT_CATEGORY_LABEL[e.category] : 'Unpaid leave');

export const entryQuantity = (e: PayrollEntry) =>
  e.type === 'OVERTIME' ? `${e.hours} ${e.hours === 1 ? 'hr' : 'hrs'}` : `${e.days} ${e.days === 1 ? 'day' : 'days'}`;

/** Unpaid leave covers the whole day, so only overtime has a time. */
export const entryDateTime = (e: PayrollEntry) =>
  e.type === 'OVERTIME' ? `${formatDate(e.date)}, ${formatTime(e.time)}` : formatDate(e.date);

export const entrySortKey = (e: PayrollEntry) => (e.type === 'OVERTIME' ? `${e.date} ${e.time}` : e.date);
