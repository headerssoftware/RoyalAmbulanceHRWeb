import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { designationService } from '../services';
import { toast } from './useToast';

export const useDesignations = () =>
  useQuery({ queryKey: ['designations'], queryFn: designationService.list });

export const useAddDesignation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: designationService.create,
    onSuccess: (name) => {
      qc.invalidateQueries({ queryKey: ['designations'] });
      toast.success('Designation added', name);
    },
    onError: (error) => toast.error('Could not add designation', error.message),
  });
};
