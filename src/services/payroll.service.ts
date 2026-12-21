import { db, delay, MOCK_MONTHS } from '../mocks';
import { calculatePayroll, getPeriod, summarisePayroll } from '../utils/payroll';
import type { DashboardData, PayrollRecord } from './types';

// TODO(api): `GET /payroll?month=yyyy-mm` and `GET /dashboard?month=yyyy-mm`.

const compute = (month: string): PayrollRecord[] => {
  const { periodEnd } = getPeriod(month);
  return db.employees
    .filter((e) => e.status === 'ACTIVE' && (!e.dateJoined || e.dateJoined <= periodEnd))
    .map((employee) => calculatePayroll(employee, db.entries, month));
};

export const payrollService = {
  months(): string[] {
    return [...MOCK_MONTHS].reverse();
  },

  async getMonthly(month: string): Promise<PayrollRecord[]> {
    return delay(compute(month));
  },

  async getStaffHistory(employeeId: number): Promise<PayrollRecord[]> {
    const employee = db.employees.find((e) => e.id === employeeId);
    if (!employee) return delay([]);
    return delay(
      MOCK_MONTHS.map((month) => calculatePayroll(employee, db.entries, month)).reverse(),
    );
  },

  async getDashboard(month: string): Promise<DashboardData> {
    const records = compute(month);
    const idx = MOCK_MONTHS.indexOf(month);
    const previous = idx > 0 ? summarisePayroll(MOCK_MONTHS[idx - 1], compute(MOCK_MONTHS[idx - 1])) : null;
    const trendMonths = MOCK_MONTHS.slice(Math.max(0, idx - 5), idx + 1);

    const groups = new Map<string, { headcount: number; gross: number }>();
    for (const r of records) {
      const g = groups.get(r.designation) ?? { headcount: 0, gross: 0 };
      g.headcount += 1;
      g.gross += r.grossPay;
      groups.set(r.designation, g);
    }

    return delay({
      month,
      summary: summarisePayroll(month, records),
      previous,
      trend: trendMonths.map((m) => summarisePayroll(m, compute(m))),
      byDesignation: [...groups.entries()]
        .map(([designation, g]) => ({ designation, ...g }))
        .sort((a, b) => b.headcount - a.headcount),
      topOvertime: [...records].sort((a, b) => b.totalOtPay - a.totalOtPay).slice(0, 5),
      recentEntries: db.entries.slice(0, 6),
      activeEmployees: db.employees.filter((e) => e.status === 'ACTIVE').length,
      inactiveEmployees: db.employees.filter((e) => e.status === 'INACTIVE').length,
    });
  },
};
