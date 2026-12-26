import { useState } from 'react';
import { Button, Drawer, Skeleton } from '@mantine/core';
import { Icon, StaffCell } from '../../../components/common';
import { useStaffHistory } from '../../../hooks';
import type { PayrollRecord } from '../../../services';
import { formatCurrency, formatDate, formatMonth } from '../../../utils/format';
import { OT_CATEGORY_LABEL } from '../../../utils/payroll';
import { getRules } from '../../../utils/payrollRules';
import { downloadPayslip } from './downloadPayslip';

const Line = ({ label, value, sub, negative, strong }: { label: string; value: number; sub?: boolean; negative?: boolean; strong?: boolean }) => (
  <div className={`flex items-baseline justify-between gap-4 py-1.5 text-sm ${sub ? 'pl-4 text-slate-500' : 'text-slate-700'} ${strong ? 'font-semibold text-slate-900' : ''}`}>
    <span>{label}</span>
    <span className={`tabular ${negative ? 'text-rose-700' : ''}`}>{negative ? '− ' : ''}{formatCurrency(value)}</span>
  </div>
);

export function PayslipDrawer({ record, onClose, onSelectMonth }: { record: PayrollRecord | null; onClose: () => void; /** Omit to hide the previous months list */ onSelectMonth?: (r: PayrollRecord) => void }) {
  const history = useStaffHistory(record?.employeeId ?? null);
  const [busy, setBusy] = useState(false);
  const r = record;

  return (
    <Drawer opened={!!r} onClose={onClose} position="right" size="lg" title={<span className="font-semibold">Payslip</span>} padding="lg">
      {r && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <StaffCell name={r.staffName} staffId={r.staffId} sub={r.designation} />
            <Button
              loading={busy}
              leftSection={<Icon name="download" size={16} />}
              onClick={async () => {
                setBusy(true);
                await downloadPayslip(r);
                setBusy(false);
              }}
            >
              Download PDF
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-4 text-sm">
            <div><p className="m-0 text-xs text-slate-500">Period</p><p className="m-0 font-medium">{formatDate(r.periodStart)} – {formatDate(r.periodEnd)}</p></div>
            <div><p className="m-0 text-xs text-slate-500">Payment date</p><p className="m-0 font-medium">{formatDate(r.paymentDate)}</p></div>
          </div>

          <section>
            <h3 className="m-0 mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Earnings</h3>
            <Line label="Basic pay" value={r.basicPay} />
            <Line label="Total allowances" value={r.totalAllowances} />
            {([['Transport', r.allowances.transport], ['EMT', r.allowances.emt], ['Driving', r.allowances.driving], ['Data', r.allowances.data], ['Miscellaneous', r.allowances.misc]] as const)
              .filter(([, v]) => v > 0)
              .map(([k, v]) => <Line key={k} sub label={k} value={v} />)}
            <Line label={`Overtime · ${r.totalOtHours} hrs`} value={r.totalOtPay} />
            {r.normalOtPay > 0 && <Line sub label={`${OT_CATEGORY_LABEL.NORMAL} · ${r.normalOtHours} hrs × ${formatCurrency(r.normalOtRate)}`} value={r.normalOtPay} />}
            {r.restDayPay > 0 && <Line sub label={`${OT_CATEGORY_LABEL.REST_DAY} · ${r.restDayHours} hrs`} value={r.restDayPay} />}
            {r.sundayPay > 0 && <Line sub label={`${OT_CATEGORY_LABEL.SUNDAY} · ${r.sundayHours} hrs`} value={r.sundayPay} />}
            {r.phPay > 0 && <Line sub label={`${OT_CATEGORY_LABEL.PUBLIC_HOLIDAY} · ${r.phDays} day`} value={r.phPay} />}
            {r.lossOfPay > 0 && <Line negative label={`Unpaid leave · ${r.unpaidLeaveDays} day(s)`} value={r.lossOfPay} />}
            <div className="mt-1 border-t border-slate-200"><Line strong label="Gross pay" value={r.grossPay} /></div>
          </section>

          <section>
            <h3 className="m-0 mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Deductions</h3>
            <Line label={`Employee CPF (${getRules().employeeCpfPercent}%)`} value={r.employeeCpf} />
            <Line label="MBMF" value={r.mbmf} />
            <div className="mt-1 border-t border-slate-200"><Line strong label="Total deductions" value={r.totalDeductions} /></div>
          </section>

          <div className="flex items-center justify-between rounded-xl bg-slate-900 px-5 py-4 text-white">
            <span className="text-sm font-medium text-slate-300">Net pay</span>
            <span className="tabular text-2xl font-semibold">{formatCurrency(r.netPay)}</span>
          </div>
          <p className="m-0 text-xs text-slate-500">Employer CPF contribution ({getRules().employerCpfPercent}%): <b>{formatCurrency(r.employerCpf)}</b></p>

          {onSelectMonth && <section>
            <h3 className="m-0 mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Previous months</h3>
            {history.isLoading ? (
              <Skeleton height={120} />
            ) : (
              <ul className="m-0 flex list-none flex-col divide-y divide-slate-100 rounded-xl border border-slate-200 p-0">
                {(history.data ?? []).map((h) => (
                  <li key={h.month}>
                    <button
                      type="button"
                      onClick={() => onSelectMonth(h)}
                      className={`flex w-full items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-50 ${h.month === r.month ? 'bg-rose-50/60 font-semibold' : ''}`}
                    >
                      <span>{formatMonth(h.month)}</span>
                      <span className="tabular text-slate-700">{formatCurrency(h.netPay)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>}
        </div>
      )}
    </Drawer>
  );
}
