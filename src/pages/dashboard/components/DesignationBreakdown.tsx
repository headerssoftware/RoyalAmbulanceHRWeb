import type { DashboardData } from '../../../services';
import { formatCurrency } from '../../../utils/format';

const colors = ['#c8102e', '#1e293b', '#2563eb', '#0d9488', '#d97706', '#7c3aed'];

export function DesignationBreakdown({ data }: { data: DashboardData['byDesignation'] }) {
  const totalHeads = data.reduce((s, d) => s + d.headcount, 0) || 1;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100" role="img" aria-label="Headcount by designation">
        {data.map((d, i) => (
          <span key={d.designation} style={{ width: `${(d.headcount / totalHeads) * 100}%`, background: colors[i % colors.length] }} />
        ))}
      </div>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {data.map((d, i) => (
          <li key={d.designation} className="flex items-center gap-3 text-sm">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: colors[i % colors.length] }} />
            <span className="min-w-0 flex-1 truncate text-slate-700">{d.designation}</span>
            <span className="tabular text-slate-500">{formatCurrency(d.gross)}</span>
            <span className="tabular w-8 text-right font-semibold text-slate-900">{d.headcount}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
