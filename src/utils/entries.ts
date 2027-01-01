import type { PayrollEntry } from '../services/types';
import { OT_CATEGORY_LABEL } from './payroll';

export const describeEntry = (e: PayrollEntry) => (e.type === 'OVERTIME' ? OT_CATEGORY_LABEL[e.category] : 'Unpaid leave');

export const entryQuantity = (e: PayrollEntry) =>
  e.type === 'OVERTIME' ? `${e.hours} ${e.hours === 1 ? 'hr' : 'hrs'}` : `${e.days} ${e.days === 1 ? 'day' : 'days'}`;
