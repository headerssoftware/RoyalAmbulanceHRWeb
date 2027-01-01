import { useMemo, useState } from 'react';
import { Button } from '@mantine/core';
import { DataTable, Icon, type AppColumnDef } from '../../../../components/common';
import { formatCurrency } from '../../../../utils/format';
import { usePayrollRules, type MbmfBand } from '../../../../utils/payrollRules';
import { MbmfDrawer } from './MbmfDrawer';

const whole = (n: number) => `$${n.toLocaleString('en-SG')}`;

const rangeLabel = (bands: MbmfBand[], i: number) => {
  const from = i === 0 ? null : bands[i - 1].upTo;
  const { upTo } = bands[i];
  if (from === null) return upTo === null ? 'All wages' : `${whole(upTo)} or less`;
  return upTo === null ? `Above ${whole(from)}` : `Above ${whole(from)} to ${whole(upTo)}`;
};

interface BandRow {
  range: string;
  amount: number;
}

const columns: AppColumnDef<BandRow>[] = [
  { id: 'range', header: 'Monthly total wages', enableSorting: false, accessorFn: (r) => r.range },
  { id: 'amount', header: 'Monthly deduction', enableSorting: false, accessorFn: (r) => r.amount, cell: ({ row }) => <b>{formatCurrency(row.original.amount)}</b>, meta: { align: 'right' } },
];

export function MbmfTable() {
  const bands = usePayrollRules((s) => s.rules.mbmfBands);
  const rows = useMemo(() => bands.map((band, i) => ({ range: rangeLabel(bands, i), amount: band.amount })), [bands]);
  const [editing, setEditing] = useState(false);

  return (
    <section className="surface max-w-2xl overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-3 py-2">
        <p className="text-sm text-slate-600">Monthly deduction by total wages (gross pay)</p>
        <Button variant="default" size="xs" leftSection={<Icon name="edit" size={14} />} onClick={() => setEditing(true)}>
          Edit MBMF
        </Button>
      </header>
      <DataTable id="mbmf" data={rows} columns={columns} getRowId={(r) => r.range} />
      <p className="border-t border-slate-200 px-3 py-2 text-xs text-slate-500">Applies to employees with “MBMF applicable” switched on in the Employee List.</p>
      <MbmfDrawer opened={editing} onClose={() => setEditing(false)} />
    </section>
  );
}
