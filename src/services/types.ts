/**
 * Domain types shared by services, hooks, mocks and pages.
 * When the backend API is ready these should mirror the API contract.
 */

export type EmployeeStatus = 'ACTIVE' | 'INACTIVE';

export interface Allowances {
  transport: number;
  emt: number;
  driving: number;
  data: number;
  misc: number;
}

export interface Employee {
  id: number;
  /** NRIC / FIN, e.g. S9447547C */
  staffId: string;
  name: string;
  dob: string | null;
  designation: string;
  dateJoined: string | null;
  basicPay: number;
  allowances: Allowances;
  /** Medical benevolent fund deduction */
  mbmf: number;
  /** Whether CPF contributions apply (Singapore citizens / PR) */
  cpfApplicable: boolean;
  status: EmployeeStatus;
}

export type EmployeeInput = Omit<Employee, 'id'>;

/* -------------------------------------------------------------------------- */
/* Payroll entries                                                            */
/* -------------------------------------------------------------------------- */

export type OvertimeCategory = 'NORMAL' | 'REST_DAY' | 'SUNDAY' | 'PUBLIC_HOLIDAY';

export type EntryType = 'OVERTIME' | 'UNPAID_LEAVE';

interface EntryBase {
  id: string;
  employeeId: number;
  staffId: string;
  staffName: string;
  /** ISO date (yyyy-mm-dd) the OT / leave applies to */
  date: string;
  remarks?: string;
  /** ISO timestamp the entry was recorded */
  createdAt: string;
}

export interface OvertimeEntry extends EntryBase {
  type: 'OVERTIME';
  category: OvertimeCategory;
  hours: number;
}

export interface UnpaidLeaveEntry extends EntryBase {
  type: 'UNPAID_LEAVE';
  /** 1 = full day, 0.5 = half day */
  days: number;
}

export type PayrollEntry = OvertimeEntry | UnpaidLeaveEntry;

export interface OvertimeEntryInput {
  employeeId: number;
  rows: { date: string; category: OvertimeCategory; hours: number }[];
  remarks?: string;
}

export interface UnpaidLeaveEntryInput {
  employeeId: number;
  rows: { date: string; days: number }[];
  remarks?: string;
}

export type EntryUpdateInput = { employeeId: number; date: string; remarks?: string } & (
  | { type: 'OVERTIME'; category: OvertimeCategory; hours: number }
  | { type: 'UNPAID_LEAVE'; days: number }
);

export interface EntryFilters {
  type?: EntryType | 'ALL';
  /** yyyy-mm */
  month?: string;
  search?: string;
}

/* -------------------------------------------------------------------------- */
/* Payroll                                                                    */
/* -------------------------------------------------------------------------- */

export interface PayrollRecord {
  employeeId: number;
  staffId: string;
  staffName: string;
  designation: string;
  /** yyyy-mm */
  month: string;
  periodStart: string;
  periodEnd: string;
  paymentDate: string;

  basicPay: number;
  allowances: Allowances;
  totalAllowances: number;

  normalOtHours: number;
  normalOtRate: number;
  normalOtPay: number;

  restDayHours: number;
  restDayPay: number;
  sundayHours: number;
  sundayPay: number;
  phHours: number;
  phDays: number;
  phPay: number;
  totalOtPay: number;
  totalOtHours: number;

  unpaidLeaveDays: number;
  unpaidLeaveDates: string[];
  lossOfPay: number;

  grossPay: number;
  employeeCpf: number;
  employerCpf: number;
  mbmf: number;
  totalDeductions: number;
  netPay: number;
}

export interface PayrollSummary {
  month: string;
  headcount: number;
  grossPay: number;
  netPay: number;
  totalOtPay: number;
  totalOtHours: number;
  employeeCpf: number;
  employerCpf: number;
  lossOfPay: number;
}

export interface DashboardData {
  month: string;
  summary: PayrollSummary;
  previous: PayrollSummary | null;
  trend: PayrollSummary[];
  byDesignation: { designation: string; headcount: number; gross: number }[];
  topOvertime: PayrollRecord[];
  recentEntries: PayrollEntry[];
  activeEmployees: number;
  inactiveEmployees: number;
}
