import { db, delay, MOCK_MONTHS } from '../mocks';
import { calculatePayroll, getPeriod, summarisePayroll } from '../utils/payroll';
import type { DashboardData, Employee, PayrollRecord, PayslipInput } from './types';

// TODO(api): `GET /payroll?month=yyyy-mm` and `GET /dashboard?month=yyyy-mm`.

const hasJoinedBy = (e: Employee, month: string) => !e.dateJoined || e.dateJoined <= getPeriod(month).periodEnd;

const findPayslip = (employeeId: number, month: string) => db.payslips.find((p) => p.employeeId === employeeId && p.month === month);

const computeOne = (employee: Employee, month: string) =>
  calculatePayroll(employee, db.entries, month, findPayslip(employee.id, month));

const compute = (month: string): PayrollRecord[] => {
  return db.employees
    .filter((e) => e.status === 'ACTIVE' && hasJoinedBy(e, month))
    .map((employee) => computeOne(employee, month));
};

export const payrollService = {
  dateRange(): { min: string; max: string } {
    return { min: getPeriod(MOCK_MONTHS[0]).periodStart, max: getPeriod(MOCK_MONTHS[MOCK_MONTHS.length - 1]).periodEnd };
  },

  async getMonthly(month: string): Promise<PayrollRecord[]> {
    return delay(compute(month));
  },

  /** What HR entered the last time this payslip was generated, or null. */
  async getPayslip(employeeId: number, month: string): Promise<PayslipInput | null> {
    return delay(findPayslip(employeeId, month) ?? null, 200);
  },

  /** Stores the payslip so reports and the staff member's own payslips show the same figures. */
  async savePayslip(input: PayslipInput): Promise<void> {
    db.payslips = [...db.payslips.filter((p) => p.employeeId !== input.employeeId || p.month !== input.month), input];
    return delay(undefined);
  },

  async getStaffHistory(employeeId: number): Promise<PayrollRecord[]> {
    const employee = db.employees.find((e) => e.id === employeeId);
    if (!employee) return delay([]);
    return delay(
      MOCK_MONTHS.filter((month) => hasJoinedBy(employee, month)).map((month) => computeOne(employee, month)).reverse(),
    );
  },

  async getDashboard(month: string): Promise<DashboardData> {
    const records = compute(month);
    const idx = MOCK_MONTHS.indexOf(month);
    const previous = idx > 0 ? summarisePayroll(MOCK_MONTHS[idx - 1], compute(MOCK_MONTHS[idx - 1])) : null;
    const trendMonths = MOCK_MONTHS.slice(Math.max(0, idx - 5), idx + 1);

    return delay({
      month,
      summary: summarisePayroll(month, records),
      previous,
      trend: trendMonths.map((m) => summarisePayroll(m, compute(m))),
      topOvertime: [...records].sort((a, b) => b.totalOtPay - a.totalOtPay).slice(0, 5),
      recentEntries: db.entries.slice(0, 6),
      activeEmployees: db.employees.filter((e) => e.status === 'ACTIVE').length,
      inactiveEmployees: db.employees.filter((e) => e.status === 'INACTIVE').length,
    });
  },
};
