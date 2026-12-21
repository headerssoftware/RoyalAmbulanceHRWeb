import type { ReactNode } from 'react';
import { Group, Pagination, Select, Skeleton } from '@mantine/core';
import {
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFns,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
} from '@tanstack/react-table';
import { EmptyState } from './EmptyState';
import { Icon, type IconName } from './Icon';

// Features / row models are module-level so table options stay referentially stable.
const tableFeaturesConfig = tableFeatures({
  rowSortingFeature,
  rowPaginationFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns,
  paginatedRowModel: createPaginatedRowModel(),
});

export type AppFeatures = typeof tableFeaturesConfig;
export type AppColumnDef<T extends RowData> = ColumnDef<AppFeatures, T>;

interface DataTableProps<T extends RowData> {
  data: T[];
  columns: AppColumnDef<T>[];
  loading?: boolean;
  pageSize?: number;
  getRowId?: (row: T) => string;
  onRowClick?: (row: T) => void;
  /** Rendered instead of the table below the `md` breakpoint. */
  renderMobileCard?: (row: T) => ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: IconName;
  emptyAction?: ReactNode;
}

const alignClass = (meta: unknown) => {
  const align = (meta as { align?: 'right' | 'center' } | undefined)?.align;
  return align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';
};

export function DataTable<T extends RowData>({
  data,
  columns,
  loading,
  pageSize = 15,
  getRowId,
  onRowClick,
  renderMobileCard,
  emptyTitle = 'No records found',
  emptyDescription,
  emptyIcon = 'search',
  emptyAction,
}: DataTableProps<T>) {
  const table = useTable({
    features: tableFeaturesConfig,
    columns,
    data,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    initialState: { pagination: { pageIndex: 0, pageSize } },
    autoResetPageIndex: true,
  });

  const rows = table.getRowModel().rows;
  const { pageIndex, pageSize: size } = table.state.pagination;
  const total = data.length;
  const from = total === 0 ? 0 : pageIndex * size + 1;
  const to = Math.min(total, (pageIndex + 1) * size);

  if (loading) {
    return (
      <div className="flex flex-col gap-3 p-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} height={36} radius="md" />
        ))}
      </div>
    );
  }

  if (total === 0) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} action={emptyAction} />;
  }

  return (
    <div>
      {renderMobileCard && (
        <ul className="flex flex-col divide-y divide-slate-100 md:hidden">
          {rows.map((row) => (
            <li key={row.id} className="p-3">
              {renderMobileCard(row.original)}
            </li>
          ))}
        </ul>
      )}

      <div
        className={`thin-scroll max-h-[calc(100vh-15rem)] min-h-40 overflow-auto ${renderMobileCard ? 'hidden md:block' : ''}`}
      >
        <table className="w-full min-w-max border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-white shadow-[0_1px_0_#eef0f4]">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                <th scope="col" className="w-20 px-6 py-2.5 text-left font-medium text-slate-500">
                  S.No
                </th>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
                      className={`whitespace-nowrap px-4 py-2.5 font-medium text-slate-500 last:pr-6 ${alignClass(header.column.columnDef.meta)}`}
                    >
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={`group inline-flex items-center gap-1 hover:text-slate-900 ${sorted ? 'text-slate-900' : ''}`}
                        >
                          <table.FlexRender header={header} />
                          <Icon
                            name={sorted === 'asc' ? 'chevronUp' : sorted === 'desc' ? 'chevronDown' : 'sort'}
                            size={13}
                            className={sorted ? '' : 'opacity-0 transition-opacity group-hover:opacity-50'}
                          />
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.id}
                onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                className={`border-b border-slate-100 transition-colors last:border-0 odd:bg-slate-50/60 hover:bg-rose-50/40 ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
              >
                <td className="tabular h-11 px-6 font-medium text-slate-700">{pageIndex * size + i + 1}</td>
                {row.getAllCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={`tabular px-4 py-1.5 align-middle font-medium text-slate-700 last:pr-6 ${alignClass(cell.column.columnDef.meta)}`}
                  >
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center gap-3 border-t border-slate-100 px-4 py-2.5 sm:flex-row sm:justify-between sm:px-6">
        <span className="text-sm text-slate-500">
          {from}-{to} of {total} items
        </span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Pagination.Root
            size="sm"
            total={Math.max(table.getPageCount(), 1)}
            value={pageIndex + 1}
            onChange={(p) => table.setPageIndex(p - 1)}
          >
            <Group gap={6}>
              <Pagination.Previous />
              <Pagination.Items />
              <Pagination.Next />
            </Group>
          </Pagination.Root>
          <Select
            size="xs"
            w={110}
            aria-label="Rows per page"
            value={String(size)}
            onChange={(v) => v && table.setPageSize(Number(v))}
            data={['15', '25', '50', '100'].map((n) => ({ value: n, label: `${n} / page` }))}
            allowDeselect={false}
          />
        </div>
      </div>
    </div>
  );
}
