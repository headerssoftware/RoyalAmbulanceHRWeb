import { useState } from 'react';
import { NativeSelect, NumberInput } from '@mantine/core';
import { StaffSelect } from '../../../../components/common';
import type { Employee, OvertimeCategory } from '../../../../services';
import { getRules } from '../../../../utils/payrollRules';
import { formatCurrency } from '../../../../utils/format';
import { calculateOvertimePay, getDailyRate, getHourlyOtRate, OT_CATEGORY_LABEL } from '../../../../utils/payroll';

const explain = (category: OvertimeCategory, hours: number) => {
  switch (category) {
    case 'NORMAL': return `${hours} hrs × hourly OT rate`;
    case 'PUBLIC_HOLIDAY': return `Day rate × ${getRules().publicHolidayMultiplier} per public holiday worked`;
    default: {
      const { halfDayMaxHours: max, fullDayMultiplier } = getRules();
      return hours <= max ? `Up to ${max} hrs → half-day rate` : `More than ${max} hrs → full-day rate (${fullDayMultiplier} × half)`;
    }
  }
};

export function OvertimeCalculator({ employees }: { employees: Employee[] }) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [basic, setBasic] = useState<number | string>(2000);
  const [category, setCategory] = useState<OvertimeCategory>('NORMAL');
  const [hours, setHours] = useState<number | string>(3);

  const basicPay = employee ? employee.basicPay : Number(basic) || 0;
  const h = Number(hours) || 0;
  const pay = calculateOvertimePay(basicPay, category, h);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4">
        <StaffSelect label="Use a staff member (optional)" employees={employees} value={employee?.id ?? null} onChange={setEmployee} clearable />
        <NumberInput label="Basic pay" prefix="$ " min={0} thousandSeparator="," value={employee ? employee.basicPay : basic} onChange={setBasic} disabled={!!employee} />
        <div className="grid grid-cols-2 gap-3">
          <NativeSelect label="Overtime type" value={category} onChange={(e) => setCategory(e.currentTarget.value as OvertimeCategory)} data={(Object.keys(OT_CATEGORY_LABEL) as OvertimeCategory[]).map((v) => ({ value: v, label: OT_CATEGORY_LABEL[v] }))} />
          <NumberInput label="Hours worked" min={0} max={24} step={0.5} value={hours} onChange={setHours} />
        </div>
      </div>

      <div className="flex flex-col justify-between gap-4 rounded-lg border border-rose-100 bg-rose-50/60 p-5">
        <div>
          <p className="m-0 text-xs font-semibold uppercase tracking-wider text-slate-500">Overtime pay</p>
          <p className="tabular m-0 mt-1 text-3xl font-semibold tracking-tight text-[#c8102e]">{formatCurrency(pay)}</p>
          <p className="m-0 mt-2 text-sm text-slate-500">{explain(category, h)}</p>
        </div>
        <dl className="m-0 grid grid-cols-2 gap-3 border-t border-rose-100 pt-4 text-sm">
          <div><dt className="text-xs text-slate-500">Hourly OT rate</dt><dd className="tabular m-0 font-semibold">{formatCurrency(getHourlyOtRate(basicPay))}</dd></div>
          <div><dt className="text-xs text-slate-500">Day rate</dt><dd className="tabular m-0 font-semibold">{formatCurrency(getDailyRate(basicPay))}</dd></div>
        </dl>
      </div>
    </div>
  );
}
