import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { ActionIcon, Button, Select, Tooltip } from '@mantine/core';
import {
  ConfirmModal,
  DataTable,
  Icon,
  MonthSelect,
  StaffCell,
  StatusBadge,
  TableToolbar,
  type AppColumnDef,
} from '../../components/common';
import { useDeleteEntry, useEntries, usePayrollMonths } from '../../hooks';
import type { EntryType, PayrollEntry } from '../../services';
import type { ExportColumn } from '../../utils/export';
import { formatDate, formatMonth } from '../../utils/format';
import { OT_CATEGORY_LABEL } from '../../utils/payroll';
import { EntryDrawer } from './components/EntryDrawer';

const describe = (e: PayrollEntry) => (e.type === 'OVERTIME' ? OT_CATEGORY_LABEL[e.category] : 'Unpaid leave');
const quantity = (e: PayrollEntry) =>
  e.type === 'OVERTIME' ? `${e.hours} hrs` : `${e.days} ${e.days === 1 ? 'day' : 'days'}`;

const badge = (e: PayrollEntry) => (
  <StatusBadge
    dot
    label={describe(e)}
    variant={e.type === 'UNPAID_LEAVE' ? 'warning' : e.category === 'NORMAL' ? 'info' : e.category === 'PUBLIC_HOLIDAY' ? 'violet' : 'danger'}
  />
);

const exportColumns: ExportColumn<PayrollEntry>[] = [
  { header: 'Staff Name', value: (e) => e.staffName },
  { header: 'Staff ID', value: (e) => e.staffId },
  { header: 'Type', value: describe },
  { header: 'Date', value: (e) => formatDate(e.date) },
  { header: 'Hours / Days', value: quantity },
  { header: 'Remarks', value: (e) => e.remarks ?? '' },
];

export default function PayrollEntryPage() {
  const months = usePayrollMonths();
  const [params, setParams] = useSearchParams();
  const [type, setType] = useState<EntryType | 'ALL'>('ALL');
  const [month, setMonth] = useState('ALL');
  const [search, setSearch] = useState('');
  const [target, setTarget] = useState<PayrollEntry | null>(null);
  const del = useDeleteEntry();
  // The entry is kept while the drawer closes so its content doesn't flip mid-animation
  const [editing, setEditing] = useState<PayrollEntry | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const { data = [], isLoading } = useEntries({ type, month: month === 'ALL' ? undefined : month, search });

  // "?new=1" opens the form, so other pages can link straight to it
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
      { id: 'name', header: 'Staff Name', accessorFn: (e) => e.staffName },
      { id: 'staffId', header: 'Staff ID', accessorFn: (e) => e.staffId },
      { id: 'type', header: 'Type', accessorFn: describe, cell: ({ row }) => badge(row.original) },
      { id: 'date', header: 'Date', accessorFn: (e) => e.date, cell: ({ row }) => formatDate(row.original.date) },
      {
        id: 'qty',
        header: 'Hours / Days',
        accessorFn: (e) => (e.type === 'OVERTIME' ? e.hours : e.days),
        cell: ({ row }) => quantity(row.original),
      },
      {
        id: 'remarks',
        header: 'Remarks',
        enableSorting: false,
        accessorFn: (e) => e.remarks ?? '',
        cell: ({ row }) => <span className="block max-w-56 truncate">{row.original.remarks || '—'}</span>,
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        meta: { align: 'center' },
        cell: ({ row }) => (
          <div className="flex justify-center gap-1">
            <Tooltip label="Edit">
              <ActionIcon variant="subtle" color="gray" aria-label="Edit entry" onClick={() => openEdit(row.original)}>
                <Icon name="edit" size={17} />
              </ActionIcon>
            </Tooltip>
            <Tooltip label="Delete">
              <ActionIcon variant="subtle" color="red" aria-label="Delete entry" onClick={() => setTarget(row.original)}>
                <Icon name="trash" size={17} />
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
          ...(month === 'ALL' ? [] : [{ label: formatMonth(month), onClear: () => setMonth('ALL') }]),
          ...(type === 'ALL' ? [] : [{ label: type === 'OVERTIME' ? 'Overtime' : 'Unpaid leave', onClear: () => setType('ALL') }]),
        ]}
        onResetFilters={() => {
          setMonth('ALL');
          setType('ALL');
        }}
        filters={
          <>
            <MonthSelect label="Month" value={month} onChange={setMonth} months={months} allowAll withinPortal={false} />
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
                <span className="font-semibold text-slate-800">{quantity(e)}</span>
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
        message={target ? `${describe(target)} for ${target.staffName} on ${formatDate(target.date)} will be removed and payroll recalculated.` : ''}
        loading={del.isPending}
        onClose={() => setTarget(null)}
        onConfirm={() => target && del.mutate(target.id, { onSettled: () => setTarget(null) })}
      />
    </div>
  );
}
