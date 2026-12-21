import { TextInput } from '@mantine/core';
import { StaffSelect } from '../../../components/common';
import type { Employee } from '../../../services';
import { formatCurrency } from '../../../utils/format';

interface Props {
  employees: Employee[];
  value: Employee | null;
  onChange: (employee: Employee | null) => void;
  error?: string;
}

/** Staff ID + Staff name (auto-filled) as specified in the Screens sheet. */
export function StaffPickerFields({ employees, value, onChange, error }: Props) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <StaffSelect
        label="Staff"
        withAsterisk
        employees={employees}
        value={value?.id ?? null}
        onChange={onChange}
        error={error}
        className="md:col-span-1"
      />
      <TextInput label="Staff ID" value={value?.staffId ?? ''} readOnly placeholder="Auto-filled" variant="filled" />
      <TextInput label="Staff name" value={value?.name ?? ''} readOnly placeholder="Auto-filled" variant="filled" />
      {value && (
        <p className="m-0 text-xs text-slate-500 md:col-span-3">
          {value.designation} · Basic pay {formatCurrency(value.basicPay)}
        </p>
      )}
    </div>
  );
}
