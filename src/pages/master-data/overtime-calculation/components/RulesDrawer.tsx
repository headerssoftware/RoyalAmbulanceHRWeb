import { useEffect } from 'react';
import { Button, Drawer, NumberInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '../../../../hooks';
import { DEFAULT_PAYROLL_RULES, usePayrollRules, type PayrollRules } from '../../../../utils/payrollRules';

type Key = Exclude<keyof PayrollRules, 'mbmfBands'>;
type FormValues = Record<Key, number | string>;

interface Field {
  key: Key;
  label: string;
  min: number;
  max: number;
}

const groups: { title: string; fields: Field[] }[] = [
  {
    title: 'Working time',
    fields: [
      { key: 'weeksPerYear', label: 'Weeks per year', min: 1, max: 53 },
      { key: 'hoursPerWeek', label: 'Hours per week', min: 1, max: 80 },
      { key: 'daysPerWeek', label: 'Working days per week', min: 1, max: 7 },
    ],
  },
  {
    title: 'Overtime',
    fields: [
      { key: 'normalOtMultiplier', label: 'Normal day OT multiplier', min: 0, max: 5 },
      { key: 'halfDayMaxHours', label: 'Half-day limit (hours)', min: 0, max: 12 },
      { key: 'fullDayMultiplier', label: 'Full rest day multiplier', min: 1, max: 5 },
      { key: 'publicHolidayMultiplier', label: 'Public holiday multiplier', min: 0, max: 5 },
    ],
  },
  {
    title: 'CPF and payment',
    fields: [
      { key: 'employeeCpfPercent', label: 'Employee CPF %', min: 0, max: 100 },
      { key: 'employerCpfPercent', label: 'Employer CPF %', min: 0, max: 100 },
      { key: 'paymentDay', label: 'Payment day of next month', min: 1, max: 28 },
    ],
  },
];

const allFields = groups.flatMap((g) => g.fields);
const toValues = (rules: PayrollRules) => Object.fromEntries(allFields.map((f) => [f.key, rules[f.key]])) as FormValues;

export function RulesDrawer({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const { rules, save } = usePayrollRules();
  const form = useForm<FormValues>({
    initialValues: toValues(rules),
    validate: Object.fromEntries(
      allFields.map((f) => [
        f.key,
        (v: number | string) => (v !== '' && Number(v) >= f.min && Number(v) <= f.max ? null : `Enter ${f.min} to ${f.max}`),
      ]),
    ),
  });

  useEffect(() => {
    if (opened) {
      form.setValues(toValues(rules));
      form.clearErrors();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened]);

  const submit = form.onSubmit((values) => {
    save({ ...rules, ...(Object.fromEntries(allFields.map((f) => [f.key, Number(values[f.key])])) as Record<Key, number>) });
    qc.invalidateQueries({ queryKey: ['payroll'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
    toast.success('Formulas updated', 'Payroll has been recalculated.');
    onClose();
  });

  return (
    <Drawer opened={opened} onClose={onClose} position="right" size="md" padding="lg" title={<span className="font-semibold">Edit formulas</span>}>
      <form onSubmit={submit} className="flex flex-col gap-6" noValidate>
        {groups.map((group) => (
          <section key={group.title} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <h3 className="col-span-full text-xs font-semibold uppercase tracking-wide text-slate-500">{group.title}</h3>
            {group.fields.map((f) => (
              <NumberInput key={f.key} label={f.label} min={f.min} max={f.max} decimalScale={2} hideControls {...form.getInputProps(f.key)} />
            ))}
          </section>
        ))}
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
          Saving recalculates payroll for every month, including months already paid.
        </p>
        <div className="flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4">
          <Button variant="subtle" color="gray" onClick={() => form.setValues(toValues(DEFAULT_PAYROLL_RULES))}>
            Restore defaults
          </Button>
          <div className="flex gap-2">
            <Button variant="default" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save changes</Button>
          </div>
        </div>
      </form>
    </Drawer>
  );
}
