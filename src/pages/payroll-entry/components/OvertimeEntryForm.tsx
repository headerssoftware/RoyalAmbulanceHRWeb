import { useState } from 'react';
import { ActionIcon, Button, NativeSelect, NumberInput, Textarea } from '@mantine/core';
import { useForm } from '@mantine/form';
import { DateTimeField, Icon } from '../../../components/common';
import { useCreateOvertime, useEmployees, useUpdateEntry } from '../../../hooks';
import type { Employee, OvertimeCategory, OvertimeEntry } from '../../../services';
import { toISODate, formatCurrency } from '../../../utils/format';
import { calculateOvertimePay, OT_CATEGORY_LABEL } from '../../../utils/payroll';
import { StaffPickerFields } from './StaffPickerFields';

interface Row {
  key: string;
  /** yyyy-mm-dd HH:mm */
  dateTime: string;
  category: OvertimeCategory;
  hours: number | string;
}

const DEFAULT_START = '18:00';

/** Splits the field value into what the service stores */
const splitDateTime = (dateTime: string) => ({ date: dateTime.slice(0, 10), time: dateTime.slice(11, 16) });

const newRow = (): Row => ({
  key: Math.random().toString(36).slice(2),
  dateTime: `${toISODate(new Date())} ${DEFAULT_START}`,
  category: 'NORMAL',
  hours: 1,
});

const categoryOptions = (Object.keys(OT_CATEGORY_LABEL) as OvertimeCategory[]).map((value) => ({
  value,
  label: OT_CATEGORY_LABEL[value],
}));

interface Props {
  /** Pass to edit an existing entry */
  entry?: OvertimeEntry;
  onDone: () => void;
}

export function OvertimeEntryForm({ entry, onDone }: Props) {
  const { data: employees = [] } = useEmployees();
  const create = useCreateOvertime();
  const update = useUpdateEntry();
  const [employeeId, setEmployeeId] = useState<number | null>(entry?.employeeId ?? null);
  const employee = employees.find((e) => e.id === employeeId) ?? null;
  const setEmployee = (next: Employee | null) => setEmployeeId(next?.id ?? null);
  const [staffError, setStaffError] = useState<string>();

  const form = useForm({
    initialValues: {
      rows: [entry ? { key: entry.id, dateTime: `${entry.date} ${entry.time}`, category: entry.category, hours: entry.hours } : newRow()],
      remarks: entry?.remarks ?? '',
    },
    validate: {
      rows: {
        dateTime: (v) => (v ? null : 'Required'),
        hours: (v) => (Number(v) > 0 && Number(v) <= 24 ? null : '0.5 – 24 hrs'),
      },
    },
  });

  const estimate = (row: Row) =>
    employee ? calculateOvertimePay(employee.basicPay, row.category, Number(row.hours) || 0) : 0;
  const total = form.values.rows.reduce((s, r) => s + estimate(r), 0);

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
            type: 'OVERTIME',
            employeeId: employee.id,
            ...splitDateTime(row.dateTime),
            category: row.category,
            hours: Number(row.hours),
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
        rows: values.rows.map((r) => ({ ...splitDateTime(r.dateTime), category: r.category, hours: Number(r.hours) })),
      },
      {
        onSuccess: () => {
          form.reset();
          form.setFieldValue('rows', [newRow()]);
          setEmployee(null);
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
          <h3 className="m-0 text-sm font-semibold text-slate-900">Overtime by date</h3>
          {!entry && (
            <Button
              variant="light"
              size="compact-sm"
              leftSection={<Icon name="plus" size={14} />}
              onClick={() => form.insertListItem('rows', newRow())}
            >
              Add date
            </Button>
          )}
        </div>

        <div className="flex flex-col gap-3">
          {form.values.rows.map((row, i) => (
            <div
              key={row.key}
              className="grid grid-cols-2 items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 md:grid-cols-[1.75fr_1.25fr_0.7fr_auto_auto]"
            >
              <DateTimeField className="col-span-2 md:col-span-1" label={i === 0 ? 'Date & Time' : undefined} {...form.getInputProps(`rows.${i}.dateTime`)} />
              <NativeSelect label={i === 0 ? 'Type' : undefined} aria-label="Type" data={categoryOptions} {...form.getInputProps(`rows.${i}.category`)} />
              <NumberInput
                label={i === 0 ? 'Hours' : undefined}
                aria-label="Hours"
                min={0.5}
                max={24}
                step={0.5}
                decimalScale={1}
                {...form.getInputProps(`rows.${i}.hours`)}
              />
              <div className="flex flex-col justify-end md:h-full">
                {i === 0 && <span className="hidden text-sm leading-[1.55] font-medium md:block">Est. pay</span>}
                <span className="tabular flex h-9 items-center text-sm font-semibold text-slate-800">
                  {employee ? formatCurrency(estimate(row)) : '—'}
                </span>
              </div>
              <div className={`flex items-end justify-end ${i === 0 ? 'md:pt-6' : ''}`}>
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="lg"
                  aria-label="Remove row"
                  disabled={form.values.rows.length === 1}
                  onClick={() => form.removeListItem('rows', i)}
                >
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
          Estimated overtime pay: <b className="tabular text-base text-slate-900">{formatCurrency(total)}</b>
        </p>
        <div className="flex gap-2">
          <Button variant="default" onClick={onDone}>
            Cancel
          </Button>
          <Button type="submit" loading={create.isPending || update.isPending} leftSection={<Icon name="check" size={16} />}>
            {entry ? 'Save changes' : 'Save overtime'}
          </Button>
        </div>
      </div>
    </form>
  );
}
