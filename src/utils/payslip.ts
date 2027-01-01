import type { PayrollRecord } from '../services/types';
import { formatCurrency, formatNumber } from './format';

export interface PayslipRow {
  kind: 'band' | 'line' | 'sub' | 'total' | 'net';
  label: string;
  /** Smaller text after the label */
  note?: string;
  amount?: string;
  hours?: string;
  /** Letter used in the totals, e.g. A+B */
  code?: string;
}

/** Rows of the company payslip, in order, for the on-screen preview. */
export const getPayslipRows = (r: PayrollRecord): PayslipRow[] => {
  const money = formatCurrency;
  const allowances = (
    [
      ['Transport Allowance', r.allowances.transport],
      ['EMT Allowance', r.allowances.emt],
      ['Driving Allowance', r.allowances.driving],
      ['Data Allowance', r.allowances.data],
      ['Misc. Allowances', r.allowances.misc],
    ] as const
  ).filter(([, amount]) => amount > 0);
  const hours = (n: number) => formatNumber(n);
  const leave = r.lossOfPay > 0;

  return [
    { kind: 'band', label: 'Earnings', amount: 'Amount' },
    { kind: 'line', label: 'Basic Pay', amount: money(r.basicPay), code: 'A' },
    { kind: 'line', label: 'Total Allowances', note: allowances.length ? '(breakdown shown below)' : undefined, amount: money(r.totalAllowances), code: 'B' },
    ...allowances.map(([label, amount], i): PayslipRow => ({ kind: 'sub', label, amount: money(amount), code: `B${i + 1}` })),

    { kind: 'band', label: 'Additions / Overtime', amount: 'Amount', hours: 'Hours' },
    { kind: 'line', label: 'Overtime', amount: money(r.normalOtPay), hours: hours(r.normalOtHours) },
    { kind: 'line', label: 'Rest Day OT', amount: money(r.restDayPay), hours: hours(r.restDayHours) },
    { kind: 'line', label: 'Sunday OT', amount: money(r.sundayPay), hours: hours(r.sundayHours) },
    { kind: 'line', label: 'Public Holiday', amount: money(r.phPay), hours: hours(r.phHours) },
    { kind: 'total', label: 'Total Overtime Hours / Pay', amount: money(r.totalOtPay), hours: hours(r.totalOtHours), code: 'C' },
    // Unpaid leave lowers gross pay, so CPF and MBMF are not charged on pay that was not earned
    ...(leave
      ? [{ kind: 'line', label: 'Unpaid Leave', note: `(${formatNumber(r.unpaidLeaveDays)} ${r.unpaidLeaveDays === 1 ? 'day' : 'days'})`, amount: `- ${money(r.lossOfPay)}`, code: 'F' } satisfies PayslipRow]
      : []),
    { kind: 'total', label: 'GROSS PAY', amount: money(r.grossPay), code: `A+B+C+E${leave ? '-F' : ''}` },

    { kind: 'band', label: 'Deductions', amount: 'Amount' },
    { kind: 'line', label: "Employee's CPF Deduction", amount: money(r.employeeCpf) },
    { kind: 'line', label: 'MBMF', amount: money(r.mbmf) },
    { kind: 'total', label: 'Total Deductions', amount: money(r.totalDeductions), code: 'D' },

    { kind: 'band', label: 'Other Additional Payments', amount: 'Amount' },
    ...r.additionalPayments.map((p): PayslipRow => ({ kind: 'line', label: p.name, amount: money(p.amount) })),
    { kind: 'total', label: 'Total Additional Payments', amount: money(r.totalAdditional), code: 'E' },

    { kind: 'net', label: 'NETT PAY', amount: money(r.netPay), code: `A+B+C+E${leave ? '-F' : ''}-D` },
    { kind: 'line', label: "Employer's CPF", note: '(paid by the company)', amount: money(r.employerCpf) },
  ];
};
