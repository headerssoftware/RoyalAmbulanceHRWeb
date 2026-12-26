import { useMemo, useState } from 'react';
import { Tabs } from '@mantine/core';
import { Card, Icon, TableToolbar } from '../../../components/common';
import { useEmployees } from '../../../hooks';
import type { Employee } from '../../../services';
import type { ExportColumn } from '../../../utils/export';
import { formatCurrency } from '../../../utils/format';
import { getHourlyOtRate, getOffDayPay, getPublicHolidayPay, getRestDayPay } from '../../../utils/payroll';
import { usePayrollRules } from '../../../utils/payrollRules';
import { MbmfTable } from './components/MbmfTable';
import { OvertimeCalculator } from './components/OvertimeCalculator';
import { RatesTable } from './components/RatesTable';
import { RulesList } from './components/RulesList';

const exportColumns: ExportColumn<Employee>[] = [
  { header: 'Employee Name', value: (e) => e.name },
  { header: 'Staff ID', value: (e) => e.staffId },
  { header: 'Basic Pay', value: (e) => formatCurrency(e.basicPay) },
  { header: 'OT / Hour', value: (e) => formatCurrency(getHourlyOtRate(e.basicPay)) },
  { header: 'Off Day', value: (e) => formatCurrency(getOffDayPay(e.basicPay)) },
  { header: 'PH (1 day)', value: (e) => formatCurrency(getPublicHolidayPay(e.basicPay)) },
  { header: 'Rest Day (half)', value: (e) => formatCurrency(getRestDayPay(e.basicPay, false)) },
  { header: 'Rest Day (full)', value: (e) => formatCurrency(getRestDayPay(e.basicPay, true)) },
];

export default function OvertimeCalculationPage() {
  const { data = [], isLoading } = useEmployees();
  usePayrollRules((s) => s.rules); // re-render when the formulas are edited
  const [search, setSearch] = useState('');
  const active = useMemo(() => data.filter((e) => e.status === 'ACTIVE'), [data]);
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? active.filter((e) => e.name.toLowerCase().includes(q) || e.staffId.toLowerCase().includes(q)) : active;
  }, [active, search]);

  return (
    <Tabs defaultValue="calculator">
      <Tabs.List mb="md">
        <Tabs.Tab value="calculator" leftSection={<Icon name="calculator" size={16} />}>Formulas &amp; calculator</Tabs.Tab>
        <Tabs.Tab value="mbmf" leftSection={<Icon name="shield" size={16} />}>MBMF</Tabs.Tab>
        <Tabs.Tab value="rates" leftSection={<Icon name="users" size={16} />}>Employee rates</Tabs.Tab>
      </Tabs.List>

      <Tabs.Panel value="calculator">
        <div className="grid items-start gap-4 xl:grid-cols-[1.25fr_1fr]">
          <RulesList />
          <Card title="Calculator">
            <OvertimeCalculator employees={active} />
          </Card>
        </div>
      </Tabs.Panel>

      <Tabs.Panel value="mbmf">
        <MbmfTable />
      </Tabs.Panel>

      <Tabs.Panel value="rates">
        <div className="surface overflow-hidden">
          <TableToolbar title="Employee Rates" search={search} onSearch={setSearch} exportColumns={exportColumns} exportRows={rows} />
          <RatesTable employees={rows} loading={isLoading} />
        </div>
      </Tabs.Panel>
    </Tabs>
  );
}
