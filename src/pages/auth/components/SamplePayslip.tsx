import { formatCurrency } from '../../../utils/format';

// Illustrative figures only: not taken from any employee record.
const lines = [
  { label: 'Basic pay', value: 2000 },
  { label: 'Allowances', value: 300 },
  { label: 'Overtime, 10 hrs', value: 157.3 },
  { label: 'Employee CPF', value: -491.46 },
  { label: 'MBMF', value: -6.5 },
];
const net = lines.reduce((sum, line) => sum + line.value, 0);

export function SamplePayslip() {
  return (
    <figure className="mt-8 rounded-xl border border-slate-200 bg-white">
      <figcaption className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <span className="text-sm font-semibold text-slate-900">Payslip</span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">Sample</span>
      </figcaption>
      <dl className="divide-y divide-slate-100 px-6">
        {lines.map((line) => (
          <div key={line.label} className="flex items-center justify-between py-3 text-sm">
            <dt className="text-slate-500">{line.label}</dt>
            <dd className={`tabular font-medium ${line.value < 0 ? 'text-[#c8102e]' : 'text-slate-900'}`}>
              {line.value < 0 ? '− ' : ''}
              {formatCurrency(Math.abs(line.value))}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center justify-between rounded-b-xl border-t border-slate-200 bg-rose-50/60 px-6 py-4">
        <span className="text-sm font-semibold text-slate-900">Net pay</span>
        <span className="tabular text-2xl font-semibold tracking-tight text-[#c8102e]">{formatCurrency(net)}</span>
      </div>
    </figure>
  );
}
