import { useMemo } from 'react';
import { DataTable, DateField, EmptyState, MonthField, StaffSelect, type AppColumnDef } from '../../../components/common';
import { usePayrollDateRange } from '../../../hooks';
import type { Employee, PayrollEntry } from '../../../services';
import { describeEntry, entryQuantity } from '../../../utils/entries';
import { formatCurrency, formatDate, formatMonth } from '../../../utils/format';
import { calculateOvertimePay, getLeaveDayDeduction } from '../../../utils/payroll';

interface Props {
  employees: Employee[];
  employee: Employee | null;
  month: string;
  paymentDate: string;
  entries: PayrollEntry[];
  loading: boolean;
  error?: string;
  onEmployee: (employee: Employee | null) => void;
  onMonth: (month: string) => void;
  onPaymentDate: (date: string) => void;
}

/** What an entry adds to (or takes off) the month's pay */
const entryAmount = (employee: Employee, e: PayrollEntry) =>
  e.type === 'OVERTIME'
    ? calculateOvertimePay(employee.basicPay, e.category, e.hours)
    : -getLeaveDayDeduction(employee, e.date.slice(0, 7)) * e.days;

const Amount = ({ value }: { value: number }) =>
  value < 0 ? <span className="text-rose-700">− {formatCurrency(-value)}</span> : <>{formatCurrency(value)}</>;

export function StepPeriod({ employees, employee, month, paymentDate, entries, loading, error, onEmployee, onMonth, onPaymentDate }: Props) {
  const range = usePayrollDateRange();

  const columns = useMemo<AppColumnDef<PayrollEntry>[]>(
    () => [
      { id: 'date', header: 'Date', accessorFn: (e) => e.date, cell: ({ row }) => formatDate(row.original.date) },
      { id: 'type', header: 'Type', accessorFn: describeEntry },
      { id: 'qty', header: 'Hours / Days', accessorFn: (e) => (e.type === 'OVERTIME' ? e.hours : e.days), cell: ({ row }) => entryQuantity(row.original) },
      {
        id: 'amount',
        header: 'Amount',
        accessorFn: (e) => (employee ? entryAmount(employee, e) : 0),
        cell: ({ row }) => employee && <Amount value={entryAmount(employee, row.original)} />,
        meta: { align: 'right' },
      },
      { id: 'remarks', header: 'Remarks', enableSorting: false, accessorFn: (e) => e.remarks ?? '', cell: ({ row }) => row.original.remarks || '—' },
    ],
    [employee],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-[1.6fr_1fr_1fr]">
        <StaffSelect label="Employee" withAsterisk employees={employees} value={employee?.id ?? null} onChange={onEmployee} error={error} />
        <MonthField label="Month" value={month} onChange={onMonth} {...range} />
        <DateField label="Payment Date" value={paymentDate} onChange={onPaymentDate} error={paymentDate ? undefined : 'Required'} />
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-900">Overtime &amp; unpaid leave{employee ? ` in ${formatMonth(month)}` : ''}</h2>
        <div className="overflow-hidden rounded-lg border border-slate-200">
          {employee ? (
            <DataTable
              id="payslip-entries"
              data={entries}
              columns={columns}
              loading={loading}
              getRowId={(e) => e.id}
              emptyTitle="No overtime or unpaid leave this month"
              emptyIcon="clock"
              renderMobileCard={(e) => (
                <div className="flex items-start justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{describeEntry(e)}</p>
                    <p className="text-xs text-slate-500">{[formatDate(e.date), entryQuantity(e), e.remarks].filter(Boolean).join(' · ')}</p>
                  </div>
                  <span className="tabular shrink-0 font-semibold text-slate-900"><Amount value={entryAmount(employee, e)} /></span>
                </div>
              )}
            />
          ) : (
            <EmptyState icon="users" title="Select an employee" description="Their overtime and unpaid leave for the month will be listed here." />
          )}
        </div>
      </section>
    </div>
  );
}
