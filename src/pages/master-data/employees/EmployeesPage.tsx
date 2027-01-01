import { Tabs } from '@mantine/core';
import { Icon } from '../../../components/common';
import { useEmployees } from '../../../hooks';
import { EmployeeListTab } from './components/EmployeeListTab';
import { EmployeeOtTable } from './components/EmployeeOtTable';

export default function EmployeesPage() {
  const { data = [], isLoading } = useEmployees();

  return (
    <Tabs defaultValue="list" keepMounted={false}>
      <Tabs.List mb="md">
        <Tabs.Tab value="list" leftSection={<Icon name="users" size={16} />}>Employee List</Tabs.Tab>
        <Tabs.Tab value="ot" leftSection={<Icon name="clock" size={16} />}>Employee OT</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="list">
        <EmployeeListTab employees={data} loading={isLoading} />
      </Tabs.Panel>
      <Tabs.Panel value="ot">
        <EmployeeOtTable employees={data} loading={isLoading} />
      </Tabs.Panel>
    </Tabs>
  );
}
