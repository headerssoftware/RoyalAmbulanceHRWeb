import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Monthly MBMF deduction for total wages up to and including `upTo` (null = no upper limit). */
export interface MbmfBand {
  upTo: number | null;
  amount: number;
}

export type FormulaKey = 'normalOt' | 'publicHoliday' | 'halfRestDay' | 'fullRestDay' | 'offDay';

/** (months x basic) / (weeks x divisor) x multiplier. Each formula keeps its own numbers. */
export interface PayFormula {
  months: number;
  weeks: number;
  /** Hours per week for hourly pay, days per week for daily pay */
  divisor: number;
  multiplier: number;
}

/** Editable values behind every payroll calculation. Percentages are whole numbers (20 = 20%). */
export interface PayrollRules {
  formulas: Record<FormulaKey, PayFormula>;
  /** Rest-day / Sunday work up to this many hours counts as half a day */
  halfDayMaxHours: number;
  employeeCpfPercent: number;
  employerCpfPercent: number;
  mbmfBands: MbmfBand[];
  /** Default payment date: this day of the following month */
  paymentDay: number;
}

/** Defaults derived from PAYSLIP OCT'26.xlsx and Staff Details 2026.xlsx. */
export const DEFAULT_PAYROLL_RULES: PayrollRules = {
  formulas: {
    normalOt: { months: 12, weeks: 52, divisor: 44, multiplier: 1.5 },
    publicHoliday: { months: 12, weeks: 52, divisor: 6, multiplier: 1 },
    halfRestDay: { months: 12, weeks: 52, divisor: 6, multiplier: 1 },
    fullRestDay: { months: 12, weeks: 52, divisor: 6, multiplier: 2 },
    offDay: { months: 12, weeks: 52, divisor: 6, multiplier: 1 },
  },
  halfDayMaxHours: 4,
  employeeCpfPercent: 20,
  employerCpfPercent: 17,
  mbmfBands: [
    { upTo: 1000, amount: 3 },
    { upTo: 2000, amount: 4.5 },
    { upTo: 3000, amount: 6.5 },
    { upTo: 4000, amount: 15 },
    { upTo: 6000, amount: 19.5 },
    { upTo: 8000, amount: 22 },
    { upTo: 10000, amount: 24 },
    { upTo: null, amount: 26 },
  ],
  paymentDay: 3,
};

interface RulesState {
  rules: PayrollRules;
  save: (rules: PayrollRules) => void;
}

// TODO(api): load and save these through the backend settings endpoint.
export const usePayrollRules = create<RulesState>()(
  persist((set) => ({ rules: DEFAULT_PAYROLL_RULES, save: (rules) => set({ rules }) }), {
    name: 'royal-hr-payroll-rules',
    // Saved rules may predate newer settings, so fill the gaps with defaults
    merge: (saved, current) => ({
      ...current,
      rules: { ...current.rules, ...(saved as Partial<RulesState> | undefined)?.rules },
    }),
  }),
);

export const getRules = () => usePayrollRules.getState().rules;
