import type { Role } from '../services';

export const paths = {
  login: '/login',
  dashboard: '/',
  entries: '/payroll-entry',
  payslip: '/payslip',
  reportStaffwise: '/payroll-report/staffwise',
  employees: '/master-data/employees',
  taxCompliance: '/master-data/tax-compliance',
  myEntries: '/my-entries',
  myPayslips: '/my-payslips',
} as const;

export const homeFor = (role: Role) => (role === 'admin' ? paths.dashboard : paths.myEntries);
