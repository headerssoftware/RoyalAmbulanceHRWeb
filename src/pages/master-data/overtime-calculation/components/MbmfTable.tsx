import { useState } from 'react';
import { Button } from '@mantine/core';
import { Icon } from '../../../../components/common';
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

const cell = 'border-b border-slate-200 px-3 py-1.5';

export function MbmfTable() {
  const bands = usePayrollRules((s) => s.rules.mbmfBands);
  const [editing, setEditing] = useState(false);

  return (
    <section className="surface max-w-2xl overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-3 py-2">
        <p className="text-sm text-slate-600">Monthly deduction by total wages (gross pay)</p>
        <Button variant="default" size="xs" leftSection={<Icon name="edit" size={14} />} onClick={() => setEditing(true)}>
          Edit MBMF
        </Button>
      </header>
      <table className="w-full border-separate border-spacing-0 text-sm">
        <thead className="bg-slate-100 text-slate-700">
          <tr>
            <th scope="col" className={`${cell} border-r text-left font-semibold`}>Monthly total wages</th>
            <th scope="col" className={`${cell} text-right font-semibold`}>Monthly deduction</th>
          </tr>
        </thead>
        <tbody>
          {bands.map((band, i) => (
            <tr key={band.upTo ?? 'top'} className="hover:bg-slate-50">
              <td className={`${cell} border-r text-slate-800`}>{rangeLabel(bands, i)}</td>
              <td className={`${cell} tabular text-right font-semibold text-slate-900`}>{formatCurrency(band.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-3 py-2 text-xs text-slate-500">Applies to employees with “MBMF applicable” switched on in Employees List.</p>
      <MbmfDrawer opened={editing} onClose={() => setEditing(false)} />
    </section>
  );
}
