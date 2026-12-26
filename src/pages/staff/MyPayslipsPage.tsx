import { useCallback, useMemo, useState } from 'react';
import { ActionIcon, Button, Tooltip } from '@mantine/core';
import { DataTable, DateField, Icon, type AppColumnDef } from '../../components/common';
import { toast, useAuth, useStaffHistory } from '../../hooks';
import type { PayrollRecord } from '../../services';
import { DEFAULT_PAYROLL_MONTH } from '../../utils/constants';
import { formatCurrency, formatDate, formatMonth } from '../../utils/format';
import { downloadPayslip } from '../payroll-report/components/downloadPayslip';
import { PayslipDrawer } from '../payroll-report/components/PayslipDrawer';

const money = (v: number) => (v ? formatCurrency(v) : '—');
const right = { align: 'right' };

/** The signed-in staff member's own payslips, for months whose payroll is complete. */
export default function MyPayslipsPage() {
  const employeeId = useAuth((s) => s.user?.employeeId) ?? null;
  const { data, isLoading } = useStaffHistory(employeeId);
  // The month in progress has no final payslip yet
  const rows = useMemo(() => (data ?? []).filter((r) => r.month <= DEFAULT_PAYROLL_MONTH), [data]);
  const [picked, setPicked] = useState<string | null>(null);
  const [selected, setSelected] = useState<PayrollRecord | null>(null);
  const [generating, setGenerating] = useState(false);
  // Any date selects the payslip of its month
  const date = picked ?? rows[0]?.periodEnd ?? '';
  const month = date.slice(0, 7);

  const generate = useCallback(async (record: PayrollRecord | undefined) => {
    if (!record) return;
    setGenerating(true);
    try {
      await downloadPayslip(record);
      toast.success('Payslip generated', `${formatMonth(record.month)} payslip downloaded.`);
    } catch {
      toast.error('Could not generate the payslip');
    } finally {
      setGenerating(false);
    }
  }, []);

  const columns = useMemo<AppColumnDef<PayrollRecord>[]>(
    () => [
      { id: 'month', header: 'Month', accessorFn: (r) => r.month, cell: ({ row }) => formatMonth(row.original.month) },
      { id: 'paid', header: 'Payment Date', accessorFn: (r) => r.paymentDate, cell: ({ row }) => formatDate(row.original.paymentDate) },
      { id: 'basic', header: 'Basic', accessorFn: (r) => r.basicPay, cell: ({ row }) => money(row.original.basicPay), meta: right },
      { id: 'allow', header: 'Allowances', accessorFn: (r) => r.totalAllowances, cell: ({ row }) => money(row.original.totalAllowances), meta: right },
      { id: 'ot', header: 'Overtime', accessorFn: (r) => r.totalOtPay, cell: ({ row }) => money(row.original.totalOtPay), meta: right },
      { id: 'lop', header: 'Unpaid Leave', accessorFn: (r) => r.lossOfPay, cell: ({ row }) => money(row.original.lossOfPay), meta: right },
      { id: 'ded', header: 'Deductions', accessorFn: (r) => r.totalDeductions, cell: ({ row }) => money(row.original.totalDeductions), meta: right },
      { id: 'net', header: 'Net Pay', accessorFn: (r) => r.netPay, cell: ({ row }) => <b>{formatCurrency(row.original.netPay)}</b>, meta: right },
      {
        id: 'actions',
        header: 'Payslip',
        enableSorting: false,
        meta: { align: 'center' },
        cell: ({ row }) => (
          <div className="flex justify-center gap-1" onClick={(e) => e.stopPropagation()}>
            <Tooltip label="View">
              <ActionIcon size="sm" variant="subtle" color="gray" aria-label={`View ${formatMonth(row.original.month)} payslip`} onClick={() => setSelected(row.original)}>
                <Icon name="eye" size={15} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Download PDF">
              <ActionIcon size="sm" variant="subtle" color="brand" aria-label={`Download ${formatMonth(row.original.month)} payslip`} onClick={() => generate(row.original)}>
                <Icon name="download" size={15} />
              </ActionIcon>
            </Tooltip>
          </div>
        ),
      },
    ],
    [generate],
  );

  return (
    <>
      <div className="surface overflow-hidden">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-3 py-2">
          <DateField
            className="min-w-0 flex-1 sm:max-w-44"
            value={date}
            onChange={setPicked}
            min={rows[rows.length - 1]?.periodStart}
            max={rows[0]?.periodEnd}
            disabled={rows.length === 0}
          />
          <Button
            loading={generating}
            disabled={!month}
            leftSection={<Icon name="download" size={15} />}
            onClick={() => generate(rows.find((r) => r.month === month))}
          >
            Generate Payslip
          </Button>
        </div>
        <DataTable
          data={rows}
          columns={columns}
          loading={isLoading}
          getRowId={(r) => r.month}
          onRowClick={setSelected}
          emptyTitle="No payslips yet"
          emptyDescription="Your payslip appears here once the month's payroll is completed."
          emptyIcon="report"
          renderMobileCard={(r) => (
            <button type="button" onClick={() => setSelected(r)} className="flex w-full items-center justify-between gap-3 text-left text-sm">
              <span>
                <b className="block text-slate-900">{formatMonth(r.month)}</b>
                <span className="text-xs text-slate-500">Paid {formatDate(r.paymentDate)}</span>
              </span>
              <b className="tabular text-slate-900">{formatCurrency(r.netPay)}</b>
            </button>
          )}
        />
      </div>
      <PayslipDrawer record={selected} onClose={() => setSelected(null)} />
    </>
  );
}
