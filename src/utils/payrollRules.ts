import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Monthly MBMF deduction for total wages up to and including `upTo` (null = no upper limit). */
export interface MbmfBand {
  upTo: number | null;
  amount: number;
}

/** Editable values behind every payroll formula. Percentages are whole numbers (20 = 20%). */
export interface PayrollRules {
  weeksPerYear: number;
  hoursPerWeek: number;
  daysPerWeek: number;
  normalOtMultiplier: number;
  /** Rest-day / Sunday work up to this many hours counts as half a day */
  halfDayMaxHours: number;
  fullDayMultiplier: number;
  publicHolidayMultiplier: number;
  employeeCpfPercent: number;
  employerCpfPercent: number;
  mbmfBands: MbmfBand[];
  /** Payment is made on this day of the following month */
  paymentDay: number;
}

/** Defaults derived from PAYSLIP OCT'26.xlsx and Staff Details 2026.xlsx. */
export const DEFAULT_PAYROLL_RULES: PayrollRules = {
  weeksPerYear: 52,
  hoursPerWeek: 44,
  daysPerWeek: 6,
  normalOtMultiplier: 1.5,
  halfDayMaxHours: 4,
  fullDayMultiplier: 2,
  publicHolidayMultiplier: 1,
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

/** 1 -> "1st", 3 -> "3rd", 11 -> "11th" */
export const ordinal = (n: number) => {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${suffix}`;
};
