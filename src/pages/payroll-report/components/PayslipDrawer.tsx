import { useState } from 'react';
import { Button, Drawer, Skeleton } from '@mantine/core';
import { Icon, StaffCell } from '../../../components/common';
import { useStaffHistory } from '../../../hooks';
import type { PayrollRecord } from '../../../services';
import { formatCurrency, formatMonth } from '../../../utils/format';
import { downloadPayslip } from './downloadPayslip';
import { PayslipPreview } from './PayslipPreview';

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

          <PayslipPreview record={r} />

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
