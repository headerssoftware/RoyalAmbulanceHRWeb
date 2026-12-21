import { EmptyState, StaffCell } from '../../../components/common';
import type { PayrollRecord } from '../../../services';
import { formatCurrency, formatNumber } from '../../../utils/format';

export function TopOvertime({ records }: { records: PayrollRecord[] }) {
  const rows = records.filter((r) => r.totalOtPay > 0);
  if (rows.length === 0) return <EmptyState icon="clock" title="No overtime this month" />;
  const max = Math.max(...rows.map((r) => r.totalOtPay));
  return (
    <ul className="m-0 flex list-none flex-col gap-4 p-0">
      {rows.map((r) => (
        <li key={r.employeeId} className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <StaffCell name={r.staffName} sub={`${formatNumber(r.totalOtHours)} hrs`} />
            <span className="tabular text-sm font-semibold text-slate-900">{formatCurrency(r.totalOtPay)}</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-gradient-to-r from-[#e63a4b] to-[#c8102e]" style={{ width: `${(r.totalOtPay / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
