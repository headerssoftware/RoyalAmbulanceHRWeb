import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import { Loader } from '@mantine/core';
import { AppLayout } from '../layout';
import { paths } from './paths';

const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const DashboardPage = lazy(() => import('../pages/dashboard/DashboardPage'));
const PayrollEntryPage = lazy(() => import('../pages/payroll-entry/PayrollEntryPage'));
const PayrollReportPage = lazy(() => import('../pages/payroll-report/PayrollReportPage'));
const EmployeesPage = lazy(() => import('../pages/master-data/employees/EmployeesPage'));
const OvertimeCalculationPage = lazy(() => import('../pages/master-data/overtime-calculation/OvertimeCalculationPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

const router = createBrowserRouter([
  { path: paths.login, element: <LoginPage /> },
  {
    element: <AppLayout />,
    children: [
      { path: paths.dashboard, element: <DashboardPage /> },
      { path: paths.entries, element: <PayrollEntryPage /> },
      { path: '/payroll-report', element: <Navigate to={paths.reportStaffwise} replace /> },
      { path: paths.reportStaffwise, element: <PayrollReportPage /> },
      { path: '/master-data', element: <Navigate to={paths.employees} replace /> },
      { path: paths.employees, element: <EmployeesPage /> },
      { path: paths.overtimeCalc, element: <OvertimeCalculationPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export function AppRoutes() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center"><Loader color="brand" /></div>}>
      <RouterProvider router={router} />
    </Suspense>
  );
}
