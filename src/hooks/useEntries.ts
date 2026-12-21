import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  entryService,
  type EntryFilters,
  type EntryUpdateInput,
  type OvertimeEntryInput,
  type UnpaidLeaveEntryInput,
} from '../services';
import { toast } from './useToast';

export const useEntries = (filters: EntryFilters) =>
  useQuery({ queryKey: ['entries', filters], queryFn: () => entryService.list(filters) });

const useRefreshAfter = () => {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: ['entries'] });
    qc.invalidateQueries({ queryKey: ['payroll'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
  };
};

export const useCreateOvertime = () => {
  const refresh = useRefreshAfter();
  return useMutation({
    mutationFn: (input: OvertimeEntryInput) => entryService.createOvertime(input),
    onSuccess: (created) => {
      refresh();
      toast.success('Overtime saved', `${created.length} overtime ${created.length === 1 ? 'entry' : 'entries'} recorded.`);
    },
    onError: () => toast.error('Could not save', 'Please check the details and try again.'),
  });
};

export const useCreateUnpaidLeave = () => {
  const refresh = useRefreshAfter();
  return useMutation({
    mutationFn: (input: UnpaidLeaveEntryInput) => entryService.createUnpaidLeave(input),
    onSuccess: (created) => {
      refresh();
      toast.success('Unpaid leave saved', `${created.length} leave ${created.length === 1 ? 'entry' : 'entries'} recorded.`);
    },
    onError: () => toast.error('Could not save', 'Please check the details and try again.'),
  });
};

export const useUpdateEntry = () => {
  const refresh = useRefreshAfter();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: EntryUpdateInput }) => entryService.update(id, input),
    onSuccess: () => {
      refresh();
      toast.success('Entry updated', 'Payroll has been recalculated.');
    },
    onError: () => toast.error('Could not save', 'Please check the details and try again.'),
  });
};

export const useDeleteEntry = () => {
  const refresh = useRefreshAfter();
  return useMutation({
    mutationFn: (id: string) => entryService.remove(id),
    onSuccess: () => {
      refresh();
      toast.success('Entry deleted', 'The payroll entry has been removed.');
    },
  });
};
