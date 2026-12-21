import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
  defaultMbmf: number;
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
  defaultMbmf: 6.5,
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
  }),
);

export const getRules = () => usePayrollRules.getState().rules;

/** 1 -> "1st", 3 -> "3rd", 11 -> "11th" */
export const ordinal = (n: number) => {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th');
  return `${n}${suffix}`;
};
