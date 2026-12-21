import { EmptyState, StatusBadge } from '../../../components/common';
import type { PayrollEntry } from '../../../services';
import { formatDate, formatDateTime } from '../../../utils/format';
import { OT_CATEGORY_LABEL } from '../../../utils/payroll';

export function RecentActivity({ entries }: { entries: PayrollEntry[] }) {
  if (entries.length === 0) return <EmptyState icon="clock" title="No recent entries" />;
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {entries.map((e) => (
        <li key={e.id} className="flex items-start gap-3 border-b border-slate-100 py-3 last:border-0 first:pt-0 last:pb-0">
          <span className={`mt-1.5 size-2 shrink-0 rounded-full ${e.type === 'OVERTIME' ? 'bg-[#c8102e]' : 'bg-amber-500'}`} />
          <div className="min-w-0 flex-1">
            <p className="m-0 truncate text-sm font-medium text-slate-900">{e.staffName}</p>
            <p className="m-0 text-xs text-slate-500">
              {e.type === 'OVERTIME' ? `${OT_CATEGORY_LABEL[e.category]} · ${e.hours} hrs` : `Unpaid leave · ${e.days} day`} · {formatDate(e.date)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <StatusBadge label={e.type === 'OVERTIME' ? 'OT' : 'Leave'} variant={e.type === 'OVERTIME' ? 'danger' : 'warning'} />
            <span className="text-[0.7rem] text-slate-400">{formatDateTime(e.createdAt)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
