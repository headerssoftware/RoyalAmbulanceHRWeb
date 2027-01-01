import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ActionIcon, Button, Select, Tooltip } from '@mantine/core';
import {
  ConfirmModal,
  DataTable,
  DateField,
  Icon,
  StaffCell,
  StatusBadge,
  TableToolbar,
  type AppColumnDef,
} from '../../components/common';
import { useDeleteEntry, useEntries, usePayrollDateRange } from '../../hooks';
import type { EntryType, PayrollEntry } from '../../services';
import { describeEntry, entryQuantity } from '../../utils/entries';
import type { ExportColumn } from '../../utils/export';
import { formatDate, formatLogTime } from '../../utils/format';
import { EntryDrawer } from './components/EntryDrawer';

const badge = (e: PayrollEntry) => (
  <StatusBadge
    dot
    label={describeEntry(e)}
    variant={e.type === 'UNPAID_LEAVE' ? 'warning' : e.category === 'NORMAL' ? 'info' : e.category === 'PUBLIC_HOLIDAY' ? 'violet' : 'danger'}
  />
);

const exportColumns: ExportColumn<PayrollEntry>[] = [
  { header: 'Log Time', value: (e) => formatLogTime(e.createdAt) },
  { header: 'Staff Name', value: (e) => e.staffName },
  { header: 'Staff ID', value: (e) => e.staffId },
  { header: 'Type', value: describeEntry },
  { header: 'Date', value: (e) => formatDate(e.date) },
  { header: 'Hours / Days', value: entryQuantity },
  { header: 'Remarks', value: (e) => e.remarks ?? '' },
];

export default function PayrollEntryPage() {
  const range = usePayrollDateRange();
  const [params, setParams] = useSearchParams();
  const [type, setType] = useState<EntryType | 'ALL'>('ALL');
  const [date, setDate] = useState('');
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState<PayrollEntry | null>(null);
  const del = useDeleteEntry();
  // The entry is kept while the drawer closes so its content doesn't flip mid-animation
  const [editing, setEditing] = useState<PayrollEntry | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const { data = [], isLoading } = useEntries({ type, date: date || undefined, search });

  // "?new=1" opens the form, so it can be linked to directly
  const adding = params.get('new') === '1';
  const setAdding = (open: boolean) => setParams(open ? { new: '1' } : {}, { replace: true });

  const openAdd = () => {
    setEditing(null);
    setAdding(true);
  };
  const openEdit = (entry: PayrollEntry) => {
    setEditing(entry);
    setEditOpen(true);
  };
  const closeDrawer = () => {
    setEditOpen(false);
    if (adding) setAdding(false);
  };

  const columns = useMemo<AppColumnDef<PayrollEntry>[]>(
    () => [
      { id: 'log', header: 'Log Time', accessorFn: (e) => e.createdAt, cell: ({ row }) => formatLogTime(row.original.createdAt) },
      { id: 'name', header: 'Staff Name', accessorFn: (e) => e.staffName },
      { id: 'staffId', header: 'Staff ID', accessorFn: (e) => e.staffId },
      { id: 'type', header: 'Type', accessorFn: describeEntry },
      { id: 'date', header: 'Date', accessorFn: (e) => e.date, cell: ({ row }) => formatDate(row.original.date) },
      {
        id: 'qty',
        header: 'Hours / Days',
        accessorFn: (e) => (e.type === 'OVERTIME' ? e.hours : e.days),
        cell: ({ row }) => entryQuantity(row.original),
      },
      {
        id: 'remarks',
        header: 'Remarks',
        enableSorting: false,
        accessorFn: (e) => e.remarks ?? '',
        cell: ({ row }) => row.original.remarks || '—',
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        meta: { align: 'center' },
        cell: ({ row }) => (
          <div className="flex justify-center gap-1">
            <Tooltip label="Edit">
              <ActionIcon size="sm" variant="subtle" color="gray" aria-label="Edit entry" onClick={() => openEdit(row.original)}>
                <Icon name="edit" size={15} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Delete">
              <ActionIcon size="sm" variant="subtle" color="red" aria-label="Delete entry" onClick={() => setTarget(row.original)}>
                <Icon name="trash" size={15} />
              </ActionIcon>
            </Tooltip>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <div className="surface overflow-hidden">
      <TableToolbar title="Payroll Entry"
        search={search}
        onSearch={setSearch}
        exportColumns={exportColumns}
        exportRows={data}
        chips={[
          ...(date ? [{ label: formatDate(date), onClear: () => setDate('') }] : []),
          ...(type === 'ALL' ? [] : [{ label: type === 'OVERTIME' ? 'Overtime' : 'Unpaid leave', onClear: () => setType('ALL') }]),
        ]}
        onResetFilters={() => {
          setDate('');
          setType('ALL');
        }}
        filters={
          <>
            <DateField label="Date" value={date} onChange={setDate} {...range} clearable withinPortal={false} />
            <Select
              label="Type"
              allowDeselect={false}
              comboboxProps={{ withinPortal: false }}
              value={type}
              onChange={(v) => setType(v as EntryType | 'ALL')}
              data={[
                { value: 'ALL', label: 'All types' },
                { value: 'OVERTIME', label: 'Overtime' },
                { value: 'UNPAID_LEAVE', label: 'Unpaid leave' },
              ]}
            />
          </>
        }
        action={
          <Button leftSection={<Icon name="plus" size={16} />} onClick={openAdd}>
            Add Entry
          </Button>
        }
      />
      <DataTable
        id="entries"
        data={data}
        columns={columns}
        loading={isLoading}
        getRowId={(e) => e.id}
        emptyTitle="No entries found"
        emptyIcon="clock"
        renderMobileCard={(e) => (
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-2">
              <StaffCell name={e.staffName} staffId={e.staffId} />
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                {badge(e)}
                <span>{formatDate(e.date)}</span>
                <span className="font-semibold text-slate-800">{entryQuantity(e)}</span>
              </div>
            </div>
            <div className="flex shrink-0 gap-1">
              <ActionIcon variant="subtle" color="gray" aria-label="Edit entry" onClick={() => openEdit(e)}>
                <Icon name="edit" size={16} />
              </ActionIcon>
              <ActionIcon variant="subtle" color="red" aria-label="Delete entry" onClick={() => setTarget(e)}>
                <Icon name="trash" size={16} />
              </ActionIcon>
            </div>
          </div>
        )}
      />
      <EntryDrawer opened={adding || editOpen} entry={adding ? null : editing} onClose={closeDrawer} />
      <ConfirmModal
        opened={!!target}
        title="Delete this entry?"
        message={target ? `${describeEntry(target)} for ${target.staffName} on ${formatDate(target.date)} will be removed and payroll recalculated.` : ''}
        loading={del.isPending}
        onClose={() => setTarget(null)}
        onConfirm={() => target && del.mutate(target.id, { onSettled: () => setTarget(null) })}
      />
    </div>
  );
}
