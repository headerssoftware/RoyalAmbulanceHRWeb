import { useMemo } from 'react';
import { Tabs } from '@mantine/core';
import { Card, Icon } from '../../../components/common';
import { useEmployees } from '../../../hooks';
import { usePayrollRules } from '../../../utils/payrollRules';
import { CpfCard } from './components/CpfCard';
import { FormulaList } from './components/FormulaList';
import { MbmfTable } from './components/MbmfTable';
import { OvertimeCalculator } from './components/OvertimeCalculator';

export default function TaxCompliancePage() {
  const { data = [] } = useEmployees();
  usePayrollRules((s) => s.rules); // re-render the calculator when a formula is edited
  const active = useMemo(() => data.filter((e) => e.status === 'ACTIVE'), [data]);

  return (
    <Tabs defaultValue="mbmf">
      <Tabs.List mb="md">
        <Tabs.Tab value="mbmf" leftSection={<Icon name="shield" size={16} />}>MBMF</Tabs.Tab>
        <Tabs.Tab value="cpf" leftSection={<Icon name="wallet" size={16} />}>CPF</Tabs.Tab>
        <Tabs.Tab value="formulas" leftSection={<Icon name="calculator" size={16} />}>Formulas</Tabs.Tab>
      </Tabs.List>

      <Tabs.Panel value="mbmf">
        <MbmfTable />
      </Tabs.Panel>

      <Tabs.Panel value="cpf">
        <CpfCard />
      </Tabs.Panel>

      <Tabs.Panel value="formulas">
        <div className="grid items-start gap-4 xl:grid-cols-[1.4fr_1fr]">
          <FormulaList />
          <Card title="Calculator">
            <OvertimeCalculator employees={active} />
          </Card>
        </div>
      </Tabs.Panel>
    </Tabs>
  );
}
