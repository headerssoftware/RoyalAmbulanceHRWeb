import { Select, type SelectProps } from '@mantine/core';
import { useMemo } from 'react';
import type { Employee } from '../../services';

interface StaffSelectProps extends Omit<SelectProps, 'data' | 'value' | 'onChange'> {
  employees: Employee[];
  value: number | null;
  onChange: (employee: Employee | null) => void;
}

/** Searchable by staff ID or name. */
export function StaffSelect({ employees, value, onChange, ...rest }: StaffSelectProps) {
  const data = useMemo(
    () =>
      employees
        .filter((e) => e.status === 'ACTIVE' || e.id === value)
        .map((e) => ({ value: String(e.id), label: `${e.staffId} — ${e.name}` })),
    [employees, value],
  );

  return (
    <Select
      searchable
      nothingFoundMessage="No matching staff"
      placeholder="Search by staff ID or name"
      {...rest}
      data={data}
      value={value === null ? null : String(value)}
      onChange={(v) => onChange(v ? (employees.find((e) => e.id === Number(v)) ?? null) : null)}
    />
  );
}
