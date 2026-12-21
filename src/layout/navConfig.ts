import type { IconName } from '../components/common';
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

export const navItems: NavItem[] = [
  { label: 'Dashboard', icon: 'dashboard', to: paths.dashboard },
  { label: 'Payroll Entry', icon: 'entry', to: paths.entries },
  { label: 'Payroll Report', icon: 'report', to: paths.reportStaffwise },
  {
    label: 'Master Data',
    icon: 'database',
    children: [
      { label: 'Employees List', to: paths.employees },
      { label: 'Overtime Calculation', to: paths.overtimeCalc },
    ],
  },
];

/** Title shown in the top bar for the current route. */
export const getPageTitle = (pathname: string): string => {
  const all = navItems.flatMap((item) => item.children ?? [{ label: item.label, to: item.to as string }]);
  return all.find((item) => item.to === pathname)?.label ?? 'Page not found';
};
