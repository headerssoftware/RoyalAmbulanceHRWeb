import { useMemo, useState } from 'react';
import { ActionIcon, Button, Tooltip } from '@mantine/core';
import {
  DataTable,
  DateField,
  Icon,
  StaffCell,
  StatCard,
  TableToolbar,
  type AppColumnDef,
} from '../../components/common';
import { usePayroll, usePayrollDateRange, toast } from '../../hooks';
import type { PayrollRecord } from '../../services';
import type { ExportColumn } from '../../utils/export';
import { DEFAULT_PAYROLL_DATE } from '../../utils/constants';
import { formatCurrency, formatMonth, formatNumber } from '../../utils/format';
import { summarisePayroll } from '../../utils/payroll';
import { downloadMonthlyReport, downloadPayslip } from './components/downloadPayslip';
import { PayslipDrawer } from './components/PayslipDrawer';

const money = (v: number) => (v ? formatCurrency(v) : <span className="text-slate-300">—</span>);

const exportColumns: ExportColumn<PayrollRecord>[] = [
  { header: 'Staff Name', value: (r) => r.staffName },
  { header: 'Staff ID', value: (r) => r.staffId },
  { header: 'Basic', value: (r) => formatCurrency(r.basicPay) },
  { header: 'Allowances', value: (r) => formatCurrency(r.totalAllowances) },
  { header: 'Overtime', value: (r) => formatCurrency(r.totalOtPay) },
  { header: 'Additional', value: (r) => formatCurrency(r.totalAdditional) },
  { header: 'Unpaid Leave', value: (r) => formatCurrency(r.lossOfPay) },
  { header: 'Gross', value: (r) => formatCurrency(r.grossPay) },
  { header: 'Deductions', value: (r) => formatCurrency(r.totalDeductions) },
  { header: 'Net Pay', value: (r) => formatCurrency(r.netPay) },
];

export default function PayrollReportPage() {
  const range = usePayrollDateRange();
  // Payroll is monthly: any date shows the payroll of its month
  const [date, setDate] = useState(DEFAULT_PAYROLL_DATE);
  const month = date.slice(0, 7);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PayrollRecord | null>(null);
  const [generating, setGenerating] = useState(false);
  const { data = [], isLoading } = usePayroll(month);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? data.filter((r) => r.staffName.toLowerCase().includes(q) || r.staffId.toLowerCase().includes(q)) : data;
  }, [data, search]);
  const sum = useMemo(() => summarisePayroll(month, data), [month, data]);

  const generate = async () => {
    setGenerating(true);
    try {
      await downloadMonthlyReport(month, data);
      toast.success('Report generated', `Payroll report for ${formatMonth(month)} downloaded.`);
    } catch {
      toast.error('Could not generate the report');
    } finally {
      setGenerating(false);
    }
  };

  const columns = useMemo<AppColumnDef<PayrollRecord>[]>(
    () => [
      { id: 'name', header: 'Staff Name', accessorFn: (r) => r.staffName },
      { id: 'staffId', header: 'Staff ID', accessorFn: (r) => r.staffId },
      { id: 'basic', header: 'Basic', accessorFn: (r) => r.basicPay, cell: ({ row }) => money(row.original.basicPay), meta: { align: 'right' } },
      { id: 'allow', header: 'Allowances', accessorFn: (r) => r.totalAllowances, cell: ({ row }) => money(row.original.totalAllowances), meta: { align: 'right' } },
      { id: 'ot', header: 'Overtime', accessorFn: (r) => r.totalOtPay, cell: ({ row }) => money(row.original.totalOtPay), meta: { align: 'right' } },
      { id: 'additional', header: 'Additional', accessorFn: (r) => r.totalAdditional, cell: ({ row }) => money(row.original.totalAdditional), meta: { align: 'right' } },
      {
        id: 'lop',
        header: 'Unpaid leave',
        accessorFn: (r) => r.lossOfPay,
        cell: ({ row }) => (row.original.lossOfPay ? <span className="text-rose-700">− {formatCurrency(row.original.lossOfPay)}</span> : <span className="text-slate-300">—</span>),
        meta: { align: 'right' },
      },
      { id: 'gross', header: 'Gross', accessorFn: (r) => r.grossPay, cell: ({ row }) => formatCurrency(row.original.grossPay), meta: { align: 'right' } },
      { id: 'ded', header: 'Deductions', accessorFn: (r) => r.totalDeductions, cell: ({ row }) => money(row.original.totalDeductions), meta: { align: 'right' } },
      {
        id: 'net',
        header: 'Net pay',
        accessorFn: (r) => r.netPay,
        cell: ({ row }) => <b className="text-slate-900">{formatCurrency(row.original.netPay)}</b>,
        meta: { align: 'right' },
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        meta: { align: 'center' },
        cell: ({ row }) => (
          <div className="flex justify-center gap-1" onClick={(e) => e.stopPropagation()}>
            <Tooltip label="View payslip">
              <ActionIcon size="sm" variant="subtle" color="gray" aria-label="View payslip" onClick={() => setSelected(row.original)}>
                <Icon name="eye" size={16} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Download PDF">
              <ActionIcon size="sm" variant="subtle" color="brand" aria-label="Download payslip PDF" onClick={() => downloadPayslip(row.original)}>
                <Icon name="download" size={16} />
              </ActionIcon>
            </Tooltip>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Staff paid" icon="users" tone="blue" loading={isLoading} value={sum.headcount} hint={`${formatMonth(month)}`} />
        <StatCard label="Gross pay" icon="wallet" tone="brand" loading={isLoading} value={formatCurrency(sum.grossPay)} />
        <StatCard label="Deductions" icon="shield" tone="amber" loading={isLoading} value={formatCurrency(sum.grossPay - sum.netPay)} hint={`CPF ${formatCurrency(sum.employeeCpf)}`} />
        <StatCard label="Net pay" icon="check" tone="green" loading={isLoading} value={formatCurrency(sum.netPay)} hint={`${formatNumber(sum.totalOtHours)} OT hrs`} />
      </div>

      <div className="surface overflow-hidden">
        <TableToolbar title="Payroll Report"
          search={search}
          onSearch={setSearch}
          exportColumns={exportColumns}
          exportRows={rows}
          onPdf={generate}
          chips={[{ label: formatMonth(month) }]}
          onResetFilters={() => setDate(DEFAULT_PAYROLL_DATE)}
          filters={<DateField label="Date" value={date} onChange={setDate} {...range} withinPortal={false} />}
          action={
            <Button onClick={generate} loading={generating} disabled={isLoading || data.length === 0} leftSection={<Icon name="download" size={16} />}>
              Monthly Report
            </Button>
          }
        />
        <DataTable
          id="payroll-report"
          data={rows}
          columns={columns}
          loading={isLoading}
          getRowId={(r) => String(r.employeeId)}
          onRowClick={setSelected}
          emptyTitle="No payroll records"
          emptyDescription="No staff match this month or search."
          renderMobileCard={(r) => (
            <button type="button" onClick={() => setSelected(r)} className="flex w-full flex-col gap-3 text-left">
              <div className="flex items-start justify-between gap-3">
                <StaffCell name={r.staffName} staffId={r.staffId} />
                <b className="tabular text-sm text-slate-900">{formatCurrency(r.netPay)}</b>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs text-slate-500">
                <span>Gross<br /><b className="tabular text-slate-800">{formatCurrency(r.grossPay)}</b></span>
                <span>OT<br /><b className="tabular text-slate-800">{formatCurrency(r.totalOtPay)}</b></span>
                <span>Deduct.<br /><b className="tabular text-slate-800">{formatCurrency(r.totalDeductions)}</b></span>
              </div>
            </button>
          )}
        />
      </div>

      <PayslipDrawer record={selected} onClose={() => setSelected(null)} onSelectMonth={setSelected} />
    </>
  );
}
