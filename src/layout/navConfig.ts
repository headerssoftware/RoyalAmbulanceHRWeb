import type { IconName } from '../components/common';
import type { Role } from '../services';
import { paths } from '../routes/paths';

export interface NavLeaf {
  label: string;
  to: string;
}

export interface NavItem {
  label: string;
  icon: IconName;
  /** Direct link (no children) */
  to?: string;
  children?: NavLeaf[];
}

const adminNav: NavItem[] = [
  { label: 'Dashboard', icon: 'dashboard', to: paths.dashboard },
  { label: 'Payroll Entry', icon: 'entry', to: paths.entries },
  { label: 'Payslip', icon: 'file', to: paths.payslip },
  { label: 'Payroll Report', icon: 'report', to: paths.reportStaffwise },
  {
    label: 'Master Data',
    icon: 'database',
    children: [
      { label: 'Employees', to: paths.employees },
      { label: 'Tax Compliance', to: paths.taxCompliance },
    ],
  },
];

const staffNav: NavItem[] = [
  { label: 'My Entries', icon: 'entry', to: paths.myEntries },
  { label: 'My Payslips', icon: 'report', to: paths.myPayslips },
];

export const navFor = (role: Role) => (role === 'admin' ? adminNav : staffNav);

/** Title shown in the top bar for the current route. */
export const getPageTitle = (pathname: string): string => {
  const all = [...adminNav, ...staffNav].flatMap((item) => item.children ?? [{ label: item.label, to: item.to as string }]);
  return all.find((item) => item.to === pathname)?.label ?? 'Page not found';
};
