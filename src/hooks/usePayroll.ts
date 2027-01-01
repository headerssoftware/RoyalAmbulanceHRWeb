import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { payrollService, type PayslipInput } from '../services';
import { usePayrollRules, type PayrollRules } from '../utils/payrollRules';

/** First and last dates that have payroll data. */
export const usePayrollDateRange = () => payrollService.dateRange();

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

/** Saved payslip details for one staff member and month (null if not generated yet). */
export const useSavedPayslip = (employeeId: number | null, month: string) =>
  useQuery({
    queryKey: ['payroll', 'payslip', employeeId, month],
    queryFn: () => payrollService.getPayslip(employeeId as number, month),
    enabled: employeeId !== null,
  });

const usePayrollRefresh = () => {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ['payroll'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };
};

export const useSavePayslip = () => {
  const refresh = usePayrollRefresh();
  return useMutation({ mutationFn: (input: PayslipInput) => payrollService.savePayslip(input), onSuccess: refresh });
};

/** Saves part of the payroll rules and recalculates everything that depends on them. */
export const useSavePayrollRules = () => {
  const refresh = usePayrollRefresh();
  return (change: Partial<PayrollRules>) => {
    const { rules, save } = usePayrollRules.getState();
    save({ ...rules, ...change });
    refresh();
  };
};
