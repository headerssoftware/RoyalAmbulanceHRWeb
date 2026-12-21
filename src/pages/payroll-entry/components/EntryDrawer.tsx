import { Drawer, Tabs } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { Icon } from '../../../components/common';
import type { PayrollEntry } from '../../../services';
import { OvertimeEntryForm } from './OvertimeEntryForm';
import { UnpaidLeaveForm } from './UnpaidLeaveForm';

interface Props {
  opened: boolean;
  /** null = add a new entry */
  entry: PayrollEntry | null;
  onClose: () => void;
}

const title = (entry: PayrollEntry | null) => {
  if (!entry) return 'Add entry';
  return entry.type === 'OVERTIME' ? 'Edit overtime' : 'Edit unpaid leave';
};

export function EntryDrawer({ opened, entry, onClose }: Props) {
  const isMobile = useMediaQuery('(max-width: 48em)');

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size={isMobile ? '100%' : 720}
      padding="lg"
      title={<span className="font-semibold">{title(entry)}</span>}
    >
      {entry?.type === 'OVERTIME' && <OvertimeEntryForm key={entry.id} entry={entry} onDone={onClose} />}
      {entry?.type === 'UNPAID_LEAVE' && <UnpaidLeaveForm key={entry.id} entry={entry} onDone={onClose} />}
      {!entry && (
        <Tabs defaultValue="overtime">
          <Tabs.List mb="lg">
            <Tabs.Tab value="overtime" leftSection={<Icon name="clock" size={16} />}>Overtime</Tabs.Tab>
            <Tabs.Tab value="leave" leftSection={<Icon name="calendar" size={16} />}>Unpaid leave</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="overtime"><OvertimeEntryForm onDone={onClose} /></Tabs.Panel>
          <Tabs.Panel value="leave"><UnpaidLeaveForm onDone={onClose} /></Tabs.Panel>
        </Tabs>
      )}
    </Drawer>
  );
}
