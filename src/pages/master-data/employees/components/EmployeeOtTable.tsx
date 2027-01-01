import { useMemo, useState } from 'react';
import { DataTable, StaffCell, TableToolbar, type AppColumnDef } from '../../../../components/common';
import type { Employee } from '../../../../services';
import type { ExportColumn } from '../../../../utils/export';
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

const exportColumns: ExportColumn<RateRow>[] = [
  { header: 'Employee Name', value: (r) => r.employee.name },
  { header: 'Staff ID', value: (r) => r.employee.staffId },
  { header: 'Basic Pay', value: (r) => formatCurrency(r.employee.basicPay) },
  { header: 'OT / Hour', value: (r) => formatCurrency(r.ot) },
  { header: 'Public Holiday', value: (r) => formatCurrency(r.ph) },
  { header: 'Half Rest Day', value: (r) => formatCurrency(r.half) },
  { header: 'Full Rest Day', value: (r) => formatCurrency(r.full) },
  { header: 'OFF Day', value: (r) => formatCurrency(r.off) },
];

/** Overtime rates of every active employee, worked out from the formulas. */
export function EmployeeOtTable({ employees, loading }: { employees: Employee[]; loading?: boolean }) {
  const [search, setSearch] = useState('');
  const rules = usePayrollRules((s) => s.rules);
  const data = useMemo<RateRow[]>(() => {
    const q = search.trim().toLowerCase();
    return employees
      .filter((e) => e.status === 'ACTIVE' && (!q || e.name.toLowerCase().includes(q) || e.staffId.toLowerCase().includes(q)))
      .map((employee) => ({
        employee,
        ot: getHourlyOtRate(employee.basicPay),
        off: getOffDayPay(employee.basicPay),
        ph: getPublicHolidayPay(employee.basicPay),
        half: getRestDayPay(employee.basicPay, false),
        full: getRestDayPay(employee.basicPay, true),
      }));
    // rules: rates must refresh when the formulas are edited
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employees, search, rules]);
  const columns = useMemo<AppColumnDef<RateRow>[]>(
    () => [
      { id: 'name', header: 'Employee Name', accessorFn: (r) => r.employee.name },
      { id: 'staffId', header: 'Staff ID', accessorFn: (r) => r.employee.staffId },
      { id: 'basic', header: 'Basic Pay', accessorFn: (r) => r.employee.basicPay, cell: ({ row }) => formatCurrency(row.original.employee.basicPay), meta: { align: 'right' } },
      { id: 'ot', header: 'OT / Hour', accessorFn: (r) => r.ot, cell: ({ row }) => <b className="text-slate-900">{formatCurrency(row.original.ot)}</b>, meta: { align: 'right' } },
      { id: 'ph', header: 'Public Holiday', accessorFn: (r) => r.ph, cell: ({ row }) => formatCurrency(row.original.ph), meta: { align: 'right' } },
      { id: 'half', header: 'Half Rest Day', accessorFn: (r) => r.half, cell: ({ row }) => formatCurrency(row.original.half), meta: { align: 'right' } },
      { id: 'full', header: 'Full Rest Day', accessorFn: (r) => r.full, cell: ({ row }) => formatCurrency(row.original.full), meta: { align: 'right' } },
      { id: 'off', header: 'OFF Day', accessorFn: (r) => r.off, cell: ({ row }) => formatCurrency(row.original.off), meta: { align: 'right' } },
    ],
    [],
  );
  return (
    <div className="surface overflow-hidden">
      <TableToolbar title="Employee OT" search={search} onSearch={setSearch} exportColumns={exportColumns} exportRows={data} />
      <DataTable
        id="employee-ot"
        initialSort={{ id: 'name', desc: false }}
        data={data}
        columns={columns}
        loading={loading}
        getRowId={(r) => String(r.employee.id)}
        renderMobileCard={(r) => (
          <div className="flex flex-col gap-3">
            <StaffCell name={r.employee.name} staffId={r.employee.staffId} />
            <div className="grid grid-cols-4 gap-2 text-xs text-slate-500">
              <span>OT / hr<br /><b className="tabular text-slate-900">{formatCurrency(r.ot)}</b></span>
              <span>OFF Day<br /><b className="tabular text-slate-900">{formatCurrency(r.off)}</b></span>
              <span>Half day<br /><b className="tabular text-slate-900">{formatCurrency(r.half)}</b></span>
              <span>Full day<br /><b className="tabular text-slate-900">{formatCurrency(r.full)}</b></span>
            </div>
          </div>
        )}
      />
    </div>
  );
}
