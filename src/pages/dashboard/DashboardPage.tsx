import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@mantine/core';
import { Card, DateField, Icon, StatCard } from '../../components/common';
import { useDashboard, usePayrollDateRange } from '../../hooks';
import { paths } from '../../routes/paths';
import { DEFAULT_PAYROLL_DATE } from '../../utils/constants';
import { formatCurrency, formatNumber } from '../../utils/format';
import { PayrollTrendChart } from './components/PayrollTrendChart';
import { RecentActivity } from './components/RecentActivity';
import { TopOvertime } from './components/TopOvertime';

const pct = (cur: number, prev?: number) => (prev ? ((cur - prev) / prev) * 100 : null);

export default function DashboardPage() {
  // Payroll is monthly: any date shows the figures of its month
  const [date, setDate] = useState(DEFAULT_PAYROLL_DATE);
  const range = usePayrollDateRange();
  const { data, isLoading } = useDashboard(date.slice(0, 7));
  const s = data?.summary;
  const p = data?.previous ?? undefined;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
        <DateField value={date} onChange={setDate} {...range} className="w-full sm:w-44" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Gross payroll" icon="wallet" tone="brand" loading={isLoading} value={formatCurrency(s?.grossPay)} delta={s ? pct(s.grossPay, p?.grossPay) : null} hint="vs last month" />
        <StatCard label="Net payroll" icon="check" tone="green" loading={isLoading} value={formatCurrency(s?.netPay)} delta={s ? pct(s.netPay, p?.netPay) : null} hint="vs last month" />
        <StatCard label="Overtime pay" icon="clock" tone="amber" loading={isLoading} value={formatCurrency(s?.totalOtPay)} delta={s ? pct(s.totalOtPay, p?.totalOtPay) : null} upIsGood={false} hint={`${formatNumber(s?.totalOtHours)} hrs logged`} />
        <StatCard label="Employer CPF" icon="shield" tone="blue" loading={isLoading} value={formatCurrency(s?.employerCpf)} hint={`${formatCurrency(s?.employeeCpf)} employee share`} />
      </div>

      <Card className="mt-4" title="Payroll trend">
        {isLoading || !data ? <div className="h-64 animate-pulse rounded-xl bg-slate-100" /> : <PayrollTrendChart data={data.trend} />}
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Top overtime earners">
          {isLoading || !data ? <div className="h-56 animate-pulse rounded-xl bg-slate-100" /> : <TopOvertime records={data.topOvertime} />}
        </Card>
        <Card
          title="Recent entries"
          actions={<Button component={Link} to={paths.entries} variant="subtle" size="compact-sm" rightSection={<Icon name="chevronRight" size={14} />}>View all</Button>}
        >
          {isLoading || !data ? <div className="h-56 animate-pulse rounded-xl bg-slate-100" /> : <RecentActivity entries={data.recentEntries} />}
        </Card>
      </div>
    </>
  );
}
