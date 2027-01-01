import type { ReactNode } from 'react';
import { TextInput } from '@mantine/core';
import type { PayrollRecord } from '../../../services';
import { formatCurrency, formatDate, formatMonth, formatNumber } from '../../../utils/format';
import { OT_CATEGORY_LABEL } from '../../../utils/payroll';
import { usePayrollRules } from '../../../utils/payrollRules';

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section>
    <h2 className="mb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">{title}</h2>
    <div className="divide-y divide-slate-100">{children}</div>
  </section>
);

const Line = ({ label, value, strong }: { label: string; value: number; strong?: boolean }) => (
  <div className={`flex items-baseline justify-between gap-4 py-1.5 text-sm ${strong ? 'font-semibold text-slate-900' : 'text-slate-700'}`}>
    <span>{label}</span>
    <span className={`tabular whitespace-nowrap ${value < 0 ? 'text-rose-700' : ''}`}>
      {value < 0 ? `− ${formatCurrency(-value)}` : formatCurrency(value)}
    </span>
  </div>
);

export function StepSummary({ record: r }: { record: PayrollRecord }) {
  const rules = usePayrollRules((s) => s.rules);
  const overtime = (
    [
      [`${OT_CATEGORY_LABEL.NORMAL} (${formatNumber(r.normalOtHours)} hrs)`, r.normalOtPay],
      [`${OT_CATEGORY_LABEL.REST_DAY} (${formatNumber(r.restDayHours)} hrs)`, r.restDayPay],
      [`${OT_CATEGORY_LABEL.SUNDAY} (${formatNumber(r.sundayHours)} hrs)`, r.sundayPay],
      [`${OT_CATEGORY_LABEL.PUBLIC_HOLIDAY} (${r.phDays} day)`, r.phPay],
    ] as const
  ).filter(([, pay]) => pay > 0);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1.3fr_1fr]">
      <div className="flex flex-col gap-5">
        <dl className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-3">
          {[
            ['Employee', r.staffName],
            ['Month', formatMonth(r.month)],
            ['Payment Date', formatDate(r.paymentDate)],
          ].map(([label, value]) => (
            <div key={label} className="first:col-span-2 sm:first:col-span-1">
              <dt className="text-xs text-slate-500">{label}</dt>
              <dd className="font-semibold text-slate-900">{value}</dd>
            </div>
          ))}
        </dl>

        <Section title="Pay, overtime & unpaid leave">
          <Line label="Basic pay" value={r.basicPay} />
          <Line label="Allowances" value={r.totalAllowances} />
          {overtime.map(([label, pay]) => <Line key={label} label={label} value={pay} />)}
          {r.lossOfPay > 0 && <Line label={`Unpaid leave (${r.unpaidLeaveDays} ${r.unpaidLeaveDays === 1 ? 'day' : 'days'})`} value={-r.lossOfPay} />}
        </Section>

        <Section title="Miscellaneous & Others">
          {r.additionalPayments.length === 0 && <p className="py-1.5 text-sm text-slate-500">None</p>}
          {r.additionalPayments.map((p, i) => <Line key={i} label={p.name} value={p.amount} />)}
        </Section>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-slate-200 p-5">
        <div className="border-b border-slate-200 pb-2"><Line strong label="Gross pay" value={r.grossPay} /></div>
        <TextInput
          label="CPF"
          description={r.employeeCpf > 0 ? `${rules.employeeCpfPercent}% of gross pay` : 'Not applicable to this employee'}
          readOnly
          variant="filled"
          value={formatCurrency(r.employeeCpf)}
        />
        <TextInput
          label="MBMF"
          description={r.mbmf > 0 ? 'From the MBMF band for this gross pay' : 'Not applicable to this employee'}
          readOnly
          variant="filled"
          value={formatCurrency(r.mbmf)}
        />
        <div className="flex items-center justify-between gap-4 rounded-lg bg-[#c8102e] px-5 py-4 text-white">
          <span className="text-sm font-medium">Net pay</span>
          <span className="tabular text-2xl font-semibold">{formatCurrency(r.netPay)}</span>
        </div>
        <p className="text-xs text-slate-500">
          Employer CPF ({rules.employerCpfPercent}%): <b className="tabular">{formatCurrency(r.employerCpf)}</b>, not deducted from pay
        </p>
      </div>
    </div>
  );
}
