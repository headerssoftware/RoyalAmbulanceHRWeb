import { useMemo } from 'react';
import { DataTable, StaffCell, type AppColumnDef } from '../../../../components/common';
import type { Employee } from '../../../../services';
import { formatCurrency } from '../../../../utils/format';
import { getHourlyOtRate, getOffDayPay, getPublicHolidayPay, getRestDayPay } from '../../../../utils/payroll';
import { usePayrollRules } from '../../../../utils/payrollRules';

interface RateRow {
  employee: Employee;
  ot: number;
  off: number;
  ph: number;
  half: number;
  full: number;
}

export function RatesTable({ employees, loading }: { employees: Employee[]; loading?: boolean }) {
  const rules = usePayrollRules((s) => s.rules);
  const data = useMemo<RateRow[]>(
    () =>
      employees.map((employee) => ({
        employee,
        ot: getHourlyOtRate(employee.basicPay),
        off: getOffDayPay(employee.basicPay),
        ph: getPublicHolidayPay(employee.basicPay),
        half: getRestDayPay(employee.basicPay, false),
        full: getRestDayPay(employee.basicPay, true),
      })),
    // rules: rates must refresh when the formulas are edited
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [employees, rules],
  );
  const columns = useMemo<AppColumnDef<RateRow>[]>(
    () => [
      { id: 'name', header: 'Employee Name', accessorFn: (r) => r.employee.name },
      { id: 'staffId', header: 'Staff ID', accessorFn: (r) => r.employee.staffId },
      { id: 'basic', header: 'Basic pay', accessorFn: (r) => r.employee.basicPay, cell: ({ row }) => formatCurrency(row.original.employee.basicPay), meta: { align: 'right' } },
      { id: 'ot', header: 'OT / hour', accessorFn: (r) => r.ot, cell: ({ row }) => <b className="text-slate-900">{formatCurrency(row.original.ot)}</b>, meta: { align: 'right' } },
      { id: 'off', header: 'Off day', accessorFn: (r) => r.off, cell: ({ row }) => formatCurrency(row.original.off), meta: { align: 'right' } },
      { id: 'ph', header: 'PH (1 day)', accessorFn: (r) => r.ph, cell: ({ row }) => formatCurrency(row.original.ph), meta: { align: 'right' } },
      { id: 'half', header: 'Rest day (half)', accessorFn: (r) => r.half, cell: ({ row }) => formatCurrency(row.original.half), meta: { align: 'right' } },
      { id: 'full', header: 'Rest day (full)', accessorFn: (r) => r.full, cell: ({ row }) => formatCurrency(row.original.full), meta: { align: 'right' } },
    ],
    [],
  );
  return (
    <DataTable
      data={data}
      columns={columns}
      loading={loading}
      getRowId={(r) => String(r.employee.id)}
      renderMobileCard={(r) => (
        <div className="flex flex-col gap-3">
          <StaffCell name={r.employee.name} staffId={r.employee.staffId} />
          <div className="grid grid-cols-4 gap-2 text-xs text-slate-500">
            <span>OT / hr<br /><b className="tabular text-slate-900">{formatCurrency(r.ot)}</b></span>
            <span>Off day<br /><b className="tabular text-slate-900">{formatCurrency(r.off)}</b></span>
            <span>Half day<br /><b className="tabular text-slate-900">{formatCurrency(r.half)}</b></span>
            <span>Full day<br /><b className="tabular text-slate-900">{formatCurrency(r.full)}</b></span>
          </div>
        </div>
      )}
    />
  );
}
