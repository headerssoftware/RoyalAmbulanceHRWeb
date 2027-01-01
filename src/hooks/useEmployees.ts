import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authService, employeeService, type Employee, type EmployeeInput } from '../services';
import { toast } from './useToast';

export const employeeKeys = { all: ['employees'] as const };

const invalidatePayroll = (qc: ReturnType<typeof useQueryClient>) => {
  qc.invalidateQueries({ queryKey: employeeKeys.all });
  qc.invalidateQueries({ queryKey: ['payroll'] });
  qc.invalidateQueries({ queryKey: ['dashboard'] });
};

export const useEmployees = () =>
  useQuery({ queryKey: employeeKeys.all, queryFn: employeeService.list });

export const useSaveEmployee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: EmployeeInput }) =>
      id ? employeeService.update(id, input) : employeeService.create(input),
    onSuccess: (_, { id }) => {
      invalidatePayroll(qc);
      toast.success(id ? 'Employee updated' : 'Employee added', 'The employee list has been refreshed.');
    },
    onError: () => toast.error('Something went wrong', 'Could not save the employee. Please try again.'),
  });
};

export const useDeleteEmployee = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => employeeService.remove(id),
    onSuccess: () => {
      invalidatePayroll(qc);
      toast.success('Employee deleted', 'The employee record has been removed.');
    },
    onError: () => toast.error('Something went wrong', 'Could not delete the employee.'),
  });
};

export const useResetPassword = () =>
  useMutation({
    mutationFn: (employee: Employee) => authService.resetPassword(employee.staffId),
    onSuccess: (password, employee) => toast.success('Password reset', `New password for ${employee.name}: ${password}`),
    onError: () => toast.error('Something went wrong', 'Could not reset the password. Please try again.'),
  });
