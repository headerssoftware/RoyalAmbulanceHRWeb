import { ActionIcon, Autocomplete, Button, NumberInput } from '@mantine/core';
import { Icon } from '../../../components/common';
import { formatCurrency } from '../../../utils/format';
import { newPaymentRow, paymentRowError, toPayments, type PaymentRow } from './paymentRows';

/** From the company's payslip template */
const SUGGESTIONS = ['Bonus', 'Ren Ci / Adhoc Incentive', 'Attendance Allowance', 'Allowance (Variable)'];

interface Props {
  rows: PaymentRow[];
  onChange: (rows: PaymentRow[]) => void;
  onAdd: (name: string) => void;
  showErrors: boolean;
}

export function StepAdditional({ rows, onChange, onAdd, showErrors }: Props) {
  const total = toPayments(rows).reduce((s, p) => s + p.amount, 0);
  const patch = (key: string, change: Partial<PaymentRow>) => onChange(rows.map((r) => (r.key === key ? { ...r, ...change } : r)));
  const remove = (key: string) => {
    const left = rows.filter((r) => r.key !== key);
    onChange(left.length ? left : [newPaymentRow()]);
  };

  return (
    <div className="max-w-2xl">
      <h2 className="text-sm font-semibold text-slate-900">Miscellaneous &amp; Others</h2>
      <p className="mt-0.5 text-sm text-slate-500">Extra payments for this month, added to gross pay. Continue without any if there are none.</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((name) => (
          <Button key={name} size="compact-sm" radius="xl" variant="default" leftSection={<Icon name="plus" size={13} />} onClick={() => onAdd(name)}>
            {name}
          </Button>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-2">
        <div className="grid grid-cols-[1fr_8rem_2.25rem] gap-2 text-xs font-semibold text-slate-500 sm:grid-cols-[1fr_11rem_2.25rem]">
          <span>Remark name</span>
          <span>Amount</span>
        </div>
        {rows.map((row, i) => {
          const error = showErrors ? paymentRowError(row) : null;
          return (
            <div key={row.key} className="grid grid-cols-[1fr_8rem_2.25rem] items-start gap-2 sm:grid-cols-[1fr_11rem_2.25rem]">
              <Autocomplete
                aria-label={`Remark name ${i + 1}`}
                placeholder="Type or choose"
                data={SUGGESTIONS}
                value={row.name}
                error={error?.name}
                onChange={(name) => patch(row.key, { name })}
              />
              <NumberInput
                aria-label={`Amount ${i + 1}`}
                placeholder="$ 0.00"
                prefix="$ "
                min={0}
                allowNegative={false}
                decimalScale={2}
                thousandSeparator=","
                hideControls
                value={row.amount}
                error={error?.amount}
                onChange={(amount) => patch(row.key, { amount })}
              />
              <ActionIcon variant="subtle" color="red" size={36} aria-label={`Remove row ${i + 1}`} onClick={() => remove(row.key)}>
                <Icon name="trash" size={16} />
              </ActionIcon>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <Button variant="light" size="compact-sm" leftSection={<Icon name="plus" size={14} />} onClick={() => onChange([...rows, newPaymentRow()])}>
          Add row
        </Button>
        <p className="text-sm text-slate-500">
          Total <b className="tabular ml-1 text-base text-slate-900">{formatCurrency(total)}</b>
        </p>
      </div>
    </div>
  );
}
