import { useState } from 'react';
import { ActionIcon, Button, Drawer, NumberInput, TextInput } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { Icon } from '../../../../components/common';
import { toast } from '../../../../hooks';
import { DEFAULT_PAYROLL_RULES, usePayrollRules, type MbmfBand } from '../../../../utils/payrollRules';

interface Row {
  key: number;
  /** Unused on the last row, which has no upper limit */
  upTo: number | string;
  amount: number | string;
}

let nextKey = 0;
const toRows = (bands: MbmfBand[]): Row[] => bands.map((b) => ({ key: nextKey++, upTo: b.upTo ?? '', amount: b.amount }));

const limitError = (rows: Row[], i: number) => {
  if (i === rows.length - 1) return null;
  const value = Number(rows[i].upTo);
  if (rows[i].upTo === '' || value <= 0) return 'Enter an amount';
  return i > 0 && value <= Number(rows[i - 1].upTo) ? 'Must be above the previous row' : null;
};
const amountError = (row: Row) => (row.amount === '' ? 'Enter an amount' : null);

/** Mounted each time the drawer opens, so it always starts from the saved bands. */
function MbmfForm({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const { rules, save } = usePayrollRules();
  const [rows, setRows] = useState<Row[]>(() => toRows(rules.mbmfBands));
  const [showErrors, setShowErrors] = useState(false);

  const patch = (key: number, change: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...change } : r)));
  // New bands go just before the open-ended last one
  const add = () => setRows((rs) => [...rs.slice(0, -1), { key: nextKey++, upTo: '', amount: '' }, ...rs.slice(-1)]);

  const submit = () => {
    if (rows.some((r, i) => limitError(rows, i) || amountError(r))) {
      setShowErrors(true);
      return;
    }
    save({
      ...rules,
      mbmfBands: rows.map((r, i) => ({ upTo: i === rows.length - 1 ? null : Number(r.upTo), amount: Number(r.amount) })),
    });
    qc.invalidateQueries({ queryKey: ['payroll'] });
    qc.invalidateQueries({ queryKey: ['dashboard'] });
    toast.success('MBMF updated', 'Payroll has been recalculated.');
    onClose();
  };

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-[1fr_1fr_2rem] gap-2 text-xs font-semibold text-slate-500">
          <span>Wages up to</span>
          <span>Monthly deduction</span>
        </div>
        {rows.map((row, i) => {
          const last = i === rows.length - 1;
          return (
            <div key={row.key} className="grid grid-cols-[1fr_1fr_2rem] items-start gap-2">
              {last ? (
                <TextInput aria-label="Wages" value="Any higher amount" readOnly tabIndex={-1} variant="filled" />
              ) : (
                <NumberInput
                  aria-label={`Row ${i + 1} wages up to`}
                  prefix="$ "
                  thousandSeparator=","
                  min={0}
                  decimalScale={2}
                  hideControls
                  value={row.upTo}
                  error={showErrors && limitError(rows, i)}
                  onChange={(upTo) => patch(row.key, { upTo })}
                />
              )}
              <NumberInput
                aria-label={`Row ${i + 1} deduction`}
                prefix="$ "
                min={0}
                decimalScale={2}
                fixedDecimalScale
                hideControls
                value={row.amount}
                error={showErrors && amountError(row)}
                onChange={(amount) => patch(row.key, { amount })}
              />
              {!last && (
                <ActionIcon
                  variant="subtle"
                  color="red"
                  size="lg"
                  aria-label={`Remove row ${i + 1}`}
                  onClick={() => setRows((rs) => rs.filter((r) => r.key !== row.key))}
                >
                  <Icon name="trash" size={15} />
                </ActionIcon>
              )}
            </div>
          );
        })}
        <Button variant="light" size="compact-sm" className="self-start" leftSection={<Icon name="plus" size={14} />} onClick={add}>
          Add band
        </Button>
      </div>
      <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
        Saving recalculates payroll for every month, including months already paid.
      </p>
      <div className="flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4">
        <Button variant="subtle" color="gray" onClick={() => setRows(toRows(DEFAULT_PAYROLL_RULES.mbmfBands))}>
          Restore defaults
        </Button>
        <div className="flex gap-2">
          <Button variant="default" onClick={onClose}>Cancel</Button>
          <Button type="submit">Save changes</Button>
        </div>
      </div>
    </form>
  );
}

export function MbmfDrawer({ opened, onClose }: { opened: boolean; onClose: () => void }) {
  return (
    <Drawer opened={opened} onClose={onClose} position="right" size="md" padding="lg" title={<span className="font-semibold">Edit MBMF</span>}>
      <MbmfForm onClose={onClose} />
    </Drawer>
  );
}
