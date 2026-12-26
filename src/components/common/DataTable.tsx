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

// Spreadsheet look: grid lines on every cell, dense rows, plain text
const headCell = 'whitespace-nowrap border-b border-r border-slate-300 bg-slate-100 px-2.5 py-1.5 font-semibold text-slate-700';
const bodyCell = 'tabular h-8 whitespace-nowrap border-b border-r border-slate-200 px-2.5 py-0 align-middle text-slate-800';

const alignClass = (meta: unknown) => {
  const align = (meta as { align?: 'right' | 'center' } | undefined)?.align;
  return align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';
};

export function DataTable<T extends RowData>({
  data,
  columns,
  loading,
  pageSize = 25,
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
        className={`thin-scroll max-h-[calc(100vh-13rem)] min-h-40 overflow-auto ${renderMobileCard ? 'hidden md:block' : ''}`}
      >
        <table className="w-full min-w-max border-separate border-spacing-0 text-sm">
          <thead className="sticky top-0 z-10">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                <th scope="col" className={`${headCell} w-12 text-center`}>
                  S.No
                </th>
                {group.headers.map((header) => {
                  const sorted = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
                      className={`${headCell} last:border-r-0 ${alignClass(header.column.columnDef.meta)}`}
                    >
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={`group inline-flex items-center gap-1 hover:text-slate-900 ${sorted ? 'text-slate-900' : ''} ${alignClass(header.column.columnDef.meta) === 'text-right' ? 'flex-row-reverse' : ''}`}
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
                className={`hover:bg-slate-50 ${
                  onRowClick ? 'cursor-pointer' : ''
                }`}
              >
                <td className={`${bodyCell} bg-slate-50 text-center text-slate-500`}>{pageIndex * size + i + 1}</td>
                {row.getAllCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={`${bodyCell} last:border-r-0 ${alignClass(cell.column.columnDef.meta)}`}
                  >
                    <table.FlexRender cell={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center gap-3 border-t border-slate-200 px-3 py-1.5 sm:flex-row sm:justify-between">
        <span className="text-sm text-slate-500">
          {from}-{to} of {total} items
        </span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Pagination.Root
            size="xs"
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
            data={['25', '50', '100'].map((n) => ({ value: n, label: `${n} / page` }))}
            allowDeselect={false}
          />
        </div>
      </div>
    </div>
  );
}
