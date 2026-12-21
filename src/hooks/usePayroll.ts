import { useQuery } from '@tanstack/react-query';
import { payrollService } from '../services';

export const usePayrollMonths = () => payrollService.months();

export const usePayroll = (month: string) =>
  useQuery({ queryKey: ['payroll', month], queryFn: () => payrollService.getMonthly(month) });

export const useStaffHistory = (employeeId: number | null) =>
  useQuery({
    queryKey: ['payroll', 'history', employeeId],
    queryFn: () => payrollService.getStaffHistory(employeeId as number),
    enabled: employeeId !== null,
  });

export const useDashboard = (month: string) =>
  useQuery({ queryKey: ['dashboard', month], queryFn: () => payrollService.getDashboard(month) });
