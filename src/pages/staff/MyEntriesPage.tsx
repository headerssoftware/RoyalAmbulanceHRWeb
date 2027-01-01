import { useMemo, useState } from 'react';
import { Select } from '@mantine/core';
import { DataTable, DateField, TableToolbar, type AppColumnDef } from '../../components/common';
import { useAuth, useEntries, usePayrollDateRange } from '../../hooks';
import type { EntryType, PayrollEntry } from '../../services';
import { describeEntry, entryQuantity } from '../../utils/entries';
import type { ExportColumn } from '../../utils/export';
import { formatDate, formatLogTime } from '../../utils/format';

const exportColumns: ExportColumn<PayrollEntry>[] = [
  { header: 'Log Time', value: (e) => formatLogTime(e.createdAt) },
  { header: 'Date', value: (e) => formatDate(e.date) },
  { header: 'Type', value: describeEntry },
  { header: 'Hours / Days', value: entryQuantity },
  { header: 'Remarks', value: (e) => e.remarks ?? '' },
];

const columns: AppColumnDef<PayrollEntry>[] = [
  { id: 'log', header: 'Log Time', accessorFn: (e) => e.createdAt, cell: ({ row }) => formatLogTime(row.original.createdAt) },
  { id: 'date', header: 'Date', accessorFn: (e) => e.date, cell: ({ row }) => formatDate(row.original.date) },
  { id: 'type', header: 'Type', accessorFn: describeEntry },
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
];

/** Read-only list of the signed-in staff member's own overtime and unpaid leave. */
export default function MyEntriesPage() {
  const employeeId = useAuth((s) => s.user?.employeeId) ?? -1;
  const range = usePayrollDateRange();
  const [type, setType] = useState<EntryType | 'ALL'>('ALL');
  const [date, setDate] = useState('');
  const [search, setSearch] = useState('');
  const { data = [], isLoading } = useEntries({ employeeId, type, date: date || undefined });

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const sorted = [...data].sort((a, b) => b.date.localeCompare(a.date));
    if (!q) return sorted;
    return sorted.filter((e) => [describeEntry(e), formatDate(e.date), e.remarks].join(' ').toLowerCase().includes(q));
  }, [data, search]);

  return (
    <div className="surface overflow-hidden">
      <TableToolbar
        title="My Entries"
        search={search}
        onSearch={setSearch}
        exportColumns={exportColumns}
        exportRows={rows}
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
      />
      <DataTable
        id="my-entries"
        data={rows}
        columns={columns}
        loading={isLoading}
        getRowId={(e) => e.id}
        emptyTitle="No entries found"
        emptyIcon="clock"
        renderMobileCard={(e) => (
          <div className="flex items-start justify-between gap-3 text-sm">
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">{describeEntry(e)}</p>
              <p className="text-xs text-slate-500">{[formatDate(e.date), e.remarks].filter(Boolean).join(' · ')}</p>
            </div>
            <span className="tabular shrink-0 font-semibold text-slate-900">{entryQuantity(e)}</span>
          </div>
        )}
      />
    </div>
  );
}
