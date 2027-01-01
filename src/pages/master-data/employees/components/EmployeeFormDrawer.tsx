import { useEffect } from 'react';
import { Button, Drawer, NativeSelect, NumberInput, Select, Switch, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { DateField } from '../../../../components/common';
import { useSaveEmployee } from '../../../../hooks';
import type { Citizenship, Employee, EmployeeInput } from '../../../../services';
import { formatCurrency } from '../../../../utils/format';
import { getHourlyOtRate, getOffDayPay, getPublicHolidayPay, getRestDayPay } from '../../../../utils/payroll';
import { getRules } from '../../../../utils/payrollRules';
import { DesignationField } from './DesignationField';
import { CITIZENSHIP_LABEL } from './employeeLabels';

const citizenshipOptions = Object.entries(CITIZENSHIP_LABEL).map(([value, label]) => ({ value, label }));

type FormValues = {
  staffId: string;
  name: string;
  dob: string;
  designation: string;
  citizenship: Citizenship | null;
  dateJoined: string;
  basicPay: number | string;
  transport: number | string;
  emt: number | string;
  driving: number | string;
  data: number | string;
  misc: number | string;
  mbmfApplicable: boolean;
  cpfApplicable: boolean;
  status: 'ACTIVE' | 'INACTIVE';
};

const empty: FormValues = {
  staffId: '', name: '', dob: '', designation: '', citizenship: null, dateJoined: '', basicPay: '',
  transport: 0, emt: 0, driving: 0, data: 0, misc: 0, mbmfApplicable: false, cpfApplicable: true, status: 'ACTIVE',
};

const toValues = (e: Employee): FormValues => ({
  staffId: e.staffId, name: e.name, dob: e.dob ?? '', designation: e.designation, citizenship: e.citizenship, dateJoined: e.dateJoined ?? '',
  basicPay: e.basicPay, ...e.allowances, mbmfApplicable: e.mbmfApplicable, cpfApplicable: e.cpfApplicable, status: e.status,
});

interface Props {
  opened: boolean;
  employee: Employee | null;
  existing: Employee[];
  onClose: () => void;
}

export function EmployeeFormDrawer({ opened, employee, existing, onClose }: Props) {
  const save = useSaveEmployee();
  const form = useForm<FormValues>({
    initialValues: empty,
    validate: {
      staffId: (v) => {
        if (!v.trim()) return 'Staff ID is required';
        if (!/^[A-Za-z]\d{7}[A-Za-z]$/.test(v.trim())) return 'Format: S1234567A';
        return existing.some((e) => e.id !== employee?.id && e.staffId.toLowerCase() === v.trim().toLowerCase()) ? 'Staff ID already exists' : null;
      },
      name: (v) => (v.trim().length >= 2 ? null : 'Name is required'),
      designation: (v) => (v.trim() ? null : 'Designation is required'),
      citizenship: (v) => (v ? null : 'Citizenship is required'),
      basicPay: (v) => (Number(v) > 0 ? null : 'Enter a basic pay greater than 0'),
    },
  });

  useEffect(() => {
    if (opened) {
      form.setValues(employee ? toValues(employee) : empty);
      form.resetDirty();
      form.clearErrors();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, employee]);

  const basic = Number(form.values.basicPay) || 0;

  const submit = form.onSubmit((v) => {
    const input: EmployeeInput = {
      staffId: v.staffId.trim().toUpperCase(),
      name: v.name.trim(),
      dob: v.dob || null,
      designation: v.designation.trim(),
      citizenship: v.citizenship as Citizenship,
      dateJoined: v.dateJoined || null,
      basicPay: Number(v.basicPay),
      allowances: { transport: Number(v.transport) || 0, emt: Number(v.emt) || 0, driving: Number(v.driving) || 0, data: Number(v.data) || 0, misc: Number(v.misc) || 0 },
      mbmfApplicable: v.mbmfApplicable,
      cpfApplicable: v.cpfApplicable,
      status: v.status,
    };
    save.mutate({ id: employee?.id, input }, { onSuccess: onClose });
  });

  const money = (key: keyof FormValues, label: string) => (
    <NumberInput label={label} min={0} decimalScale={2} fixedDecimalScale prefix="$ " thousandSeparator="," {...form.getInputProps(key)} />
  );

  return (
    <Drawer opened={opened} onClose={onClose} position="right" size="lg" padding="lg" title={<span className="font-semibold">{employee ? 'Edit employee' : 'Add employee'}</span>}>
      <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <h3 className="col-span-full m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">Personal</h3>
          <TextInput label="Staff ID (NRIC / FIN)" withAsterisk placeholder="S1234567A" {...form.getInputProps('staffId')} />
          <TextInput label="Full name" withAsterisk {...form.getInputProps('name')} />
          <DateField label="Date of birth" clearable defaultLevel="decade" {...form.getInputProps('dob')} />
          <DateField label="Date joined" clearable {...form.getInputProps('dateJoined')} />
          <Select
            className="sm:col-span-2"
            label="Citizenship"
            withAsterisk
            placeholder="Select citizenship"
            allowDeselect={false}
            data={citizenshipOptions}
            {...form.getInputProps('citizenship')}
            onChange={(v) => {
              // CPF is only for residents and PRs
              form.setValues({ citizenship: v as Citizenship, cpfApplicable: v !== 'FOREIGNER' });
              form.clearFieldError('citizenship');
            }}
          />
          <DesignationField
            className="sm:col-span-2"
            value={form.values.designation}
            error={form.errors.designation as string | undefined}
            onChange={(v) => form.setFieldValue('designation', v)}
          />
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <h3 className="col-span-full m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">Pay &amp; allowances</h3>
          <div className="sm:col-span-2">{money('basicPay', 'Basic pay (monthly)')}</div>
          {money('transport', 'Transport allowance')}
          {money('emt', 'EMT allowance')}
          {money('driving', 'Driving allowance')}
          {money('data', 'Data allowance')}
          {money('misc', 'Misc. allowance')}
          <div className="col-span-full grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-5">
            {[
              ['OT rate / hr', getHourlyOtRate(basic)],
              ['Public holiday', getPublicHolidayPay(basic)],
              ['OFF Day', getOffDayPay(basic)],
              ['Half rest day', getRestDayPay(basic, false)],
              ['Full rest day', getRestDayPay(basic, true)],
            ].map(([k, v]) => (
              <div key={k as string}>
                <p className="m-0 text-xs text-slate-500">{k}</p>
                <p className="tabular m-0 font-semibold text-slate-900">{formatCurrency(v as number)}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h3 className="m-0 text-xs font-semibold uppercase tracking-wide text-slate-500">Status, CPF &amp; MBMF</h3>
          <NativeSelect label="Employment status" data={[{ value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }]} {...form.getInputProps('status')} />
          <Switch
            label="CPF applicable"
            description={`Employee ${getRules().employeeCpfPercent}% · Employer ${getRules().employerCpfPercent}% of gross pay`}
            disabled={form.values.citizenship === 'FOREIGNER'}
            {...form.getInputProps('cpfApplicable', { type: 'checkbox' })}
          />
          <Switch
            label="MBMF applicable"
            description="The monthly amount follows the MBMF wage bands"
            {...form.getInputProps('mbmfApplicable', { type: 'checkbox' })}
          />
        </section>

        <div className="sticky bottom-0 -mx-1 flex justify-end gap-2 border-t border-slate-100 bg-white px-1 pt-4">
          <Button variant="default" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>{employee ? 'Save changes' : 'Add employee'}</Button>
        </div>
      </form>
    </Drawer>
  );
}
