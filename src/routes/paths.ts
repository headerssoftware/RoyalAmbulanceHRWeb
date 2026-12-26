import type { Role } from '../services';

export const paths = {
  login: '/login',
  dashboard: '/',
  entries: '/payroll-entry',
  reportStaffwise: '/payroll-report/staffwise',
  employees: '/master-data/employees',
  overtimeCalc: '/master-data/overtime-calculation',
  myEntries: '/my-entries',
  myPayslips: '/my-payslips',
} as const;

export const homeFor = (role: Role) => (role === 'admin' ? paths.dashboard : paths.myEntries);
