import type {
  Allowances,
  Employee,
  OvertimeCategory,
  PayrollEntry,
  PayrollRecord,
  PayrollSummary,
  PayslipInput,
} from '../services/types';
import { round2 } from './format';
import { getRules, type FormulaKey } from './payrollRules';

// Every figure below comes from the editable rules (Master Data > Tax Compliance).
export const OT_CATEGORY_LABEL: Record<OvertimeCategory, string> = {
  NORMAL: 'Normal day OT',
  REST_DAY: 'Rest day OT',
  SUNDAY: 'Sunday OT',
  PUBLIC_HOLIDAY: 'Public holiday',
};

const applyFormula = (key: FormulaKey, basicPay: number): number => {
  const f = getRules().formulas[key];
  return round2(((basicPay * f.months) / (f.weeks * f.divisor)) * f.multiplier);
};

export const getHourlyOtRate = (basicPay: number) => applyFormula('normalOt', basicPay);

export const getRestDayPay = (basicPay: number, fullDay: boolean) => applyFormula(fullDay ? 'fullRestDay' : 'halfRestDay', basicPay);

export const getPublicHolidayPay = (basicPay: number) => applyFormula('publicHoliday', basicPay);

export const getOffDayPay = (basicPay: number) => applyFormula('offDay', basicPay);

/** Fixed MBMF amount for the band the month's total wages fall into. */
export const getMbmfDeduction = (wages: number): number => {
  if (wages <= 0) return 0;
  return getRules().mbmfBands.find((b) => b.upTo === null || wages <= b.upTo)?.amount ?? 0;
};

export const sumAllowances = (allowances: Allowances): number =>
  allowances.transport + allowances.emt + allowances.driving + allowances.data + allowances.misc;

/** Pay for a single OT entry in the given category. */
export const calculateOvertimePay = (
  basicPay: number,
  category: OvertimeCategory,
  hours: number,
): number => {
  if (hours <= 0) return 0;
  switch (category) {
    case 'NORMAL':
      return round2(hours * getHourlyOtRate(basicPay));
    case 'REST_DAY':
    case 'SUNDAY':
      return getRestDayPay(basicPay, hours > getRules().halfDayMaxHours);
    case 'PUBLIC_HOLIDAY':
      return getPublicHolidayPay(basicPay);
  }
};

/** Number of days in the month excluding Sundays (the NETWORKDAYS.INTL "0000001" rule). */
export const countPayableDays = (month: string): number => {
  const [y, m] = month.split('-').map(Number);
  const total = new Date(y, m, 0).getDate();
  let days = 0;
  for (let d = 1; d <= total; d += 1) {
    if (new Date(y, m - 1, d).getDay() !== 0) days += 1;
  }
  return days;
};

/** Pay lost for each day of unpaid leave in the month (not rounded). */
export const getLeaveDayDeduction = (employee: Employee, month: string): number =>
  (employee.basicPay + sumAllowances(employee.allowances)) / countPayableDays(month);

export const getPeriod = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  const last = new Date(y, m, 0).getDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  const next = new Date(y, m, getRules().paymentDay);
  return {
    periodStart: `${y}-${pad(m)}-01`,
    periodEnd: `${y}-${pad(m)}-${pad(last)}`,
    paymentDate: `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}`,
  };
};

export const calculatePayroll = (
  employee: Employee,
  entries: PayrollEntry[],
  month: string,
  payslip?: Pick<PayslipInput, 'paymentDate' | 'additionalPayments'>,
): PayrollRecord => {
  const mine = entries.filter(
    (entry) => entry.employeeId === employee.id && entry.date.startsWith(month),
  );

  let normalOtHours = 0;
  let normalOtPay = 0;
  let restDayHours = 0;
  let restDayPay = 0;
  let sundayHours = 0;
  let sundayPay = 0;
  let phHours = 0;
  let phDays = 0;
  let phPay = 0;
  let unpaidLeaveDays = 0;
  const unpaidLeaveDates: string[] = [];

  for (const entry of mine) {
    if (entry.type === 'UNPAID_LEAVE') {
      unpaidLeaveDays += entry.days;
      unpaidLeaveDates.push(entry.date);
      continue;
    }
    const pay = calculateOvertimePay(employee.basicPay, entry.category, entry.hours);
    if (entry.category === 'NORMAL') {
      normalOtHours += entry.hours;
      normalOtPay += pay;
    } else if (entry.category === 'REST_DAY') {
      restDayHours += entry.hours;
      restDayPay += pay;
    } else if (entry.category === 'SUNDAY') {
      sundayHours += entry.hours;
      sundayPay += pay;
    } else {
      phHours += entry.hours;
      phDays += 1;
      phPay += pay;
    }
  }

  const totalAllowances = sumAllowances(employee.allowances);
  const lossOfPay = round2(getLeaveDayDeduction(employee, month) * unpaidLeaveDays);
  const totalOtPay = round2(normalOtPay + restDayPay + sundayPay + phPay);
  const additionalPayments = payslip?.additionalPayments ?? [];
  const totalAdditional = round2(additionalPayments.reduce((s, p) => s + p.amount, 0));
  const grossPay = round2(employee.basicPay + totalAllowances + totalOtPay + totalAdditional - lossOfPay);

  // CPF and MBMF are both worked out from gross pay
  const cpfBase = Math.max(grossPay, 0);
  const employeeCpf = employee.cpfApplicable ? round2((cpfBase * getRules().employeeCpfPercent) / 100) : 0;
  const employerCpf = employee.cpfApplicable ? round2((cpfBase * getRules().employerCpfPercent) / 100) : 0;
  const mbmf = employee.mbmfApplicable ? getMbmfDeduction(grossPay) : 0;
  const totalDeductions = round2(employeeCpf + mbmf);

  return {
    employeeId: employee.id,
    staffId: employee.staffId,
    staffName: employee.name,
    designation: employee.designation,
    month,
    ...getPeriod(month),
    ...(payslip && { paymentDate: payslip.paymentDate }),
    basicPay: employee.basicPay,
    allowances: employee.allowances,
    totalAllowances,
    normalOtHours,
    normalOtRate: getHourlyOtRate(employee.basicPay),
    normalOtPay: round2(normalOtPay),
    restDayHours,
    restDayPay: round2(restDayPay),
    sundayHours,
    sundayPay: round2(sundayPay),
    phHours,
    phDays,
    phPay: round2(phPay),
    totalOtPay,
    totalOtHours: normalOtHours + restDayHours + sundayHours + phHours,
    unpaidLeaveDays,
    unpaidLeaveDates: unpaidLeaveDates.sort(),
    lossOfPay,
    additionalPayments,
    totalAdditional,
    grossPay,
    employeeCpf,
    employerCpf,
    mbmf,
    totalDeductions,
    netPay: round2(grossPay - totalDeductions),
  };
};

export const summarisePayroll = (month: string, records: PayrollRecord[]): PayrollSummary => ({
  month,
  headcount: records.length,
  grossPay: round2(records.reduce((s, r) => s + r.grossPay, 0)),
  netPay: round2(records.reduce((s, r) => s + r.netPay, 0)),
  totalOtPay: round2(records.reduce((s, r) => s + r.totalOtPay, 0)),
  totalOtHours: records.reduce((s, r) => s + r.totalOtHours, 0),
  employeeCpf: round2(records.reduce((s, r) => s + r.employeeCpf, 0)),
  employerCpf: round2(records.reduce((s, r) => s + r.employerCpf, 0)),
  lossOfPay: round2(records.reduce((s, r) => s + r.lossOfPay, 0)),
});
