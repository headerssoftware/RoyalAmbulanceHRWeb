import { useState } from 'react';
import { ActionIcon, Button, NativeSelect, Textarea, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { Icon } from '../../../components/common';
import { useCreateUnpaidLeave, useEmployees, useUpdateEntry } from '../../../hooks';
import type { Employee, UnpaidLeaveEntry } from '../../../services';
import { formatCurrency, toISODate } from '../../../utils/format';
import { countPayableDays, sumAllowances } from '../../../utils/payroll';
import { StaffPickerFields } from './StaffPickerFields';

interface Row {
  key: string;
  date: string;
  days: string;
}

const newRow = (): Row => ({ key: Math.random().toString(36).slice(2), date: toISODate(new Date()), days: '1' });

const isSunday = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).getDay() === 0;
};

interface Props {
  /** Pass to edit an existing entry */
  entry?: UnpaidLeaveEntry;
  onDone: () => void;
}

export function UnpaidLeaveForm({ entry, onDone }: Props) {
  const { data: employees = [] } = useEmployees();
  const create = useCreateUnpaidLeave();
  const update = useUpdateEntry();
  const [employeeId, setEmployeeId] = useState<number | null>(entry?.employeeId ?? null);
  const employee = employees.find((e) => e.id === employeeId) ?? null;
  const setEmployee = (next: Employee | null) => setEmployeeId(next?.id ?? null);
  const [staffError, setStaffError] = useState<string>();

  const form = useForm({
    initialValues: {
      rows: [entry ? { key: entry.id, date: entry.date, days: String(entry.days) } : newRow()],
      remarks: entry?.remarks ?? '',
    },
    validate: {
      rows: {
        date: (v) => (!v ? 'Required' : isSunday(v) ? 'Sunday is a rest day' : null),
      },
    },
  });

  const deductionFor = (row: Row) => {
    if (!employee || !row.date) return 0;
    const perDay = (employee.basicPay + sumAllowances(employee.allowances)) / countPayableDays(row.date.slice(0, 7));
    return perDay * Number(row.days);
  };
  const total = form.values.rows.reduce((s, r) => s + deductionFor(r), 0);

  const reset = () => {
    form.reset();
    form.setFieldValue('rows', [newRow()]);
    setEmployee(null);
  };

  const submit = form.onSubmit((values) => {
    if (!employee) {
      setStaffError('Select a staff member');
      return;
    }
    if (entry) {
      const [row] = values.rows;
      update.mutate(
        {
          id: entry.id,
          input: {
            type: 'UNPAID_LEAVE',
            employeeId: employee.id,
            date: row.date,
            days: Number(row.days),
            remarks: values.remarks || undefined,
          },
        },
        { onSuccess: onDone },
      );
      return;
    }
    create.mutate(
      {
        employeeId: employee.id,
        remarks: values.remarks || undefined,
        rows: values.rows.map((r) => ({ date: r.date, days: Number(r.days) })),
      },
      {
        onSuccess: () => {
          reset();
          onDone();
        },
      },
    );
  });

  return (
    <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
      <StaffPickerFields
        employees={employees}
        value={employee}
        error={staffError}
        onChange={(e) => {
          setEmployee(e);
          setStaffError(undefined);
        }}
      />

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="m-0 text-sm font-semibold text-slate-900">Unpaid leave dates</h3>
          {!entry && (
            <Button variant="light" size="compact-sm" leftSection={<Icon name="plus" size={14} />} onClick={() => form.insertListItem('rows', newRow())}>
              Add date
            </Button>
          )}
        </div>
        <div className="flex flex-col gap-3">
          {form.values.rows.map((row, i) => (
            <div
              key={row.key}
              className="grid grid-cols-2 items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 md:grid-cols-[1.4fr_1fr_1fr_auto]"
            >
              <TextInput label={i === 0 ? 'Date' : undefined} aria-label="Date" type="date" {...form.getInputProps(`rows.${i}.date`)} />
              <NativeSelect
                label={i === 0 ? 'Leave taken' : undefined}
                aria-label="Leave taken"
                data={[
                  { value: '1', label: 'Full day' },
                  { value: '0.5', label: 'Half day' },
                ]}
                {...form.getInputProps(`rows.${i}.days`)}
              />
              <div className="flex flex-col justify-end">
                {i === 0 && <span className="mb-1 hidden text-sm font-medium md:block">Deduction</span>}
                <span className="tabular flex h-9 items-center text-sm font-semibold text-rose-700">
                  {employee ? `− ${formatCurrency(deductionFor(row))}` : '—'}
                </span>
              </div>
              <div className={`flex items-end justify-end ${i === 0 ? 'md:pt-6' : ''}`}>
                <ActionIcon variant="subtle" color="red" size="lg" aria-label="Remove row" disabled={form.values.rows.length === 1} onClick={() => form.removeListItem('rows', i)}>
                  <Icon name="trash" size={17} />
                </ActionIcon>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Textarea label="Remarks" placeholder="Optional note for this entry" autosize minRows={2} {...form.getInputProps('remarks')} />

      <div className="flex flex-col-reverse items-stretch gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="m-0 text-sm text-slate-500">
          Estimated loss of pay: <b className="tabular text-base text-slate-900">{formatCurrency(total)}</b>
        </p>
        <div className="flex gap-2">
          <Button variant="default" onClick={onDone}>Cancel</Button>
          <Button type="submit" loading={create.isPending || update.isPending} leftSection={<Icon name="check" size={16} />}>{entry ? 'Save changes' : 'Save unpaid leave'}</Button>
        </div>
      </div>
    </form>
  );
}
