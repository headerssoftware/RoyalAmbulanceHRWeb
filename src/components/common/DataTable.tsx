import { useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Button, Group, Pagination, Select, Skeleton, Tooltip } from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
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

/** The user's own arrangement of a table, remembered in this browser. */
interface TableLayout {
  order?: string[];
  /** Column widths in px. Unset = columns share the available width. */
  widths?: Record<string, number>;
}

interface DataTableProps<T extends RowData> {
  /** Unique per table: the column layout is remembered under this name */
  id: string;
  data: T[];
  /** Every column needs an `id`. The `actions` column always stays last. */
  columns: AppColumnDef<T>[];
  loading?: boolean;
  pageSize?: number;
  initialSort?: { id: string; desc: boolean };
  getRowId?: (row: T) => string;
  onRowClick?: (row: T) => void;
  /** Rendered instead of the table below the `md` breakpoint. */
  renderMobileCard?: (row: T) => ReactNode;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: IconName;
  emptyAction?: ReactNode;
}

const ACTIONS = 'actions';
const SERIAL_WIDTH = 48;
const MIN_WIDTH = 48;

// Spreadsheet look: grid lines on every cell, dense rows, plain text
const cellText = 'overflow-hidden text-ellipsis whitespace-nowrap';
const headCell = `select-none border-b border-r border-slate-300 bg-slate-100 px-2.5 py-1.5 font-semibold text-slate-700 ${cellText}`;
const bodyCell = `tabular h-8 border-b border-r border-slate-200 px-2.5 py-0 align-middle text-slate-800 ${cellText}`;
// Actions stay in view while a wide table scrolls
const pinned = 'sticky right-0 border-l';

const alignClass = (meta: unknown) => {
  const align = (meta as { align?: 'right' | 'center' } | undefined)?.align;
  return align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : 'text-left';
};

const headCells = (table: HTMLTableElement) => [...table.querySelectorAll<HTMLElement>('th[data-col]')];

const readWidths = (table: HTMLTableElement) =>
  Object.fromEntries(headCells(table).map((th) => [th.dataset.col as string, Math.ceil(th.getBoundingClientRect().width)]));

const tableWidth = (widths: Record<string, number>) => Object.values(widths).reduce((s, w) => s + w, SERIAL_WIDTH);

/** Sizes the table directly, so dragging an edge doesn't re-render every row. */
const applyWidths = (table: HTMLTableElement, widths: Record<string, number>) => {
  Object.assign(table.style, { tableLayout: 'fixed', minWidth: '0', width: `${tableWidth(widths)}px` });
  table.querySelectorAll<HTMLElement>('col[data-col]').forEach((col) => {
    col.style.width = `${widths[col.dataset.col as string]}px`;
  });
};

/** Lets the browser lay every column out at its natural width, reads the result and puts the table back. */
const measureContent = (table: HTMLTableElement) => {
  const cols = [...table.querySelectorAll<HTMLElement>('col[data-col]')];
  const before = { style: table.style.cssText, cols: cols.map((c) => c.style.width) };
  Object.assign(table.style, { tableLayout: 'auto', minWidth: '0', width: 'max-content' });
  cols.forEach((c) => (c.style.width = ''));
  const widths = readWidths(table);
  table.style.cssText = before.style;
  cols.forEach((c, i) => (c.style.width = before.cols[i]));
  return widths;
};

export function DataTable<T extends RowData>({
  id: tableId,
  data,
  columns,
  loading,
  pageSize = 25,
  initialSort,
  getRowId,
  onRowClick,
  renderMobileCard,
  emptyTitle = 'No records found',
  emptyDescription,
  emptyIcon = 'search',
  emptyAction,
}: DataTableProps<T>) {
  const [layout, setLayout, resetLayout] = useLocalStorage<TableLayout>({
    key: `royal-hr-table-${tableId}`,
    defaultValue: {},
    getInitialValueInEffect: false,
  });
  const { order } = layout;

  const orderedColumns = useMemo(() => {
    const position = (c: AppColumnDef<T>, i: number) => {
      if (c.id === ACTIONS) return Infinity;
      const saved = order?.indexOf(c.id as string) ?? -1;
      return saved < 0 ? 1000 + i : saved;
    };
    return columns
      .map((column, i) => ({ column, at: position(column, i) }))
      .sort((a, b) => (a.at === b.at ? 0 : a.at - b.at))
      .map((c) => c.column);
  }, [columns, order]);

  // Ignore saved widths if the table has gained columns since
  const widths = layout.widths && columns.every((c) => layout.widths?.[c.id as string]) ? layout.widths : undefined;

  const tableRef = useRef<HTMLTableElement>(null);
  const resizing = useRef<{ id: string; x: number; from: Record<string, number>; to?: Record<string, number> } | null>(null);
  const dragging = useRef<{ id: string; x: number; active: boolean } | null>(null);
  const [drop, setDrop] = useState<{ id: string; after: boolean } | null>(null);

  const table = useTable({
    features: tableFeaturesConfig,
    columns: orderedColumns,
    data,
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
    initialState: { pagination: { pageIndex: 0, pageSize }, sorting: initialSort ? [initialSort] : [] },
    autoResetPageIndex: true,
  });

  /* ---- Resize: drag a header edge, or double-click it to fit the content ---- */

  const setWidths = (next: Record<string, number>) => setLayout((l) => ({ ...l, widths: next }));

  const startResize = (e: PointerEvent<HTMLElement>, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (e.button !== 0 || !tableRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    resizing.current = { id, x: e.clientX, from: readWidths(tableRef.current) };
  };
  const moveResize = (e: PointerEvent<HTMLElement>) => {
    const r = resizing.current;
    if (!r || !tableRef.current || (!r.to && Math.abs(e.clientX - r.x) < 2)) return;
    r.to = { ...r.from, [r.id]: Math.max(MIN_WIDTH, r.from[r.id] + e.clientX - r.x) };
    applyWidths(tableRef.current, r.to);
  };
  const endResize = () => {
    const to = resizing.current?.to;
    resizing.current = null;
    if (to) setWidths(to);
  };
  const fitColumn = (id: string) => {
    if (!tableRef.current) return;
    const next = { ...readWidths(tableRef.current), [id]: measureContent(tableRef.current)[id] };
    setWidths(next);
  };

  /* ---- Reorder: drag a header sideways ---- */

  const startDrag = (e: PointerEvent<HTMLElement>, id: string) => {
    dragging.current = e.button === 0 && id !== ACTIONS ? { id, x: e.clientX, active: false } : null;
  };
  const moveDrag = (e: PointerEvent<HTMLElement>) => {
    const d = dragging.current;
    if (!d || !tableRef.current || !(e.buttons & 1)) return;
    if (!d.active) {
      if (Math.abs(e.clientX - d.x) < 6) return; // still a click, which sorts
      d.active = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const over = headCells(tableRef.current).find((th) => {
      const box = th.getBoundingClientRect();
      return th.dataset.col !== ACTIONS && e.clientX >= box.left && e.clientX < box.right;
    });
    if (!over) return;
    const box = over.getBoundingClientRect();
    const next = { id: over.dataset.col as string, after: e.clientX > box.left + box.width / 2 };
    if (next.id !== drop?.id || next.after !== drop.after) setDrop(next);
  };
  const endDrag = () => {
    const d = dragging.current;
    if (d?.active && drop && drop.id !== d.id) {
      const ids = orderedColumns.map((c) => c.id as string).filter((id) => id !== d.id);
      ids.splice(ids.indexOf(drop.id) + (drop.after ? 1 : 0), 0, d.id);
      setLayout((l) => ({ ...l, order: ids }));
    }
    setDrop(null);
  };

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
        <table
          ref={tableRef}
          className="w-full border-separate border-spacing-0 text-sm"
          style={widths ? { tableLayout: 'fixed', minWidth: 0, width: tableWidth(widths) } : { minWidth: 'max-content' }}
        >
          <colgroup>
            <col style={{ width: SERIAL_WIDTH }} />
            {orderedColumns.map((c) => (
              <col key={c.id} data-col={c.id} style={{ width: widths?.[c.id as string] }} />
            ))}
          </colgroup>
          <thead className="sticky top-0 z-10">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                <th scope="col" className={`${headCell} text-center`}>
                  S.No
                </th>
                {group.headers.map((header) => {
                  const id = header.column.id;
                  const sorted = header.column.getIsSorted();
                  const align = alignClass(header.column.columnDef.meta);
                  const dropEdge = drop?.id !== id ? '' : drop.after ? 'shadow-[inset_-3px_0_0_#c8102e]' : 'shadow-[inset_3px_0_0_#c8102e]';
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      data-col={id}
                      aria-sort={sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : undefined}
                      onPointerDown={(e) => startDrag(e, id)}
                      onPointerMove={moveDrag}
                      onPointerUp={endDrag}
                      onPointerCancel={() => {
                        dragging.current = null;
                        setDrop(null);
                      }}
                      onClickCapture={(e) => {
                        // Letting go after a drag must not sort the column
                        if (dragging.current?.active) e.stopPropagation();
                        dragging.current = null;
                      }}
                      className={`${headCell} ${align} ${id === ACTIONS ? pinned : `relative ${drop ? 'cursor-grabbing' : ''}`} ${dropEdge}`}
                    >
                      {header.isPlaceholder ? null : header.column.getCanSort() ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={`group inline-flex max-w-full items-center gap-1 ${align} hover:text-slate-900 ${sorted ? 'text-slate-900' : ''} ${drop ? 'cursor-grabbing' : ''} ${align === 'text-right' ? 'flex-row-reverse' : ''}`}
                        >
                          <span className="truncate">
                            <table.FlexRender header={header} />
                          </span>
                          <Icon
                            name={sorted === 'asc' ? 'chevronUp' : sorted === 'desc' ? 'chevronDown' : 'sort'}
                            size={13}
                            className={`shrink-0 ${sorted ? '' : 'opacity-0 transition-opacity group-hover:opacity-50'}`}
                          />
                        </button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                      {id !== ACTIONS && (
                        <span
                          aria-hidden
                          title="Drag to resize, double-click to fit"
                          data-resize={id}
                          onPointerDown={(e) => startResize(e, id)}
                          onPointerMove={moveResize}
                          onPointerUp={endResize}
                          onPointerCancel={endResize}
                          onDoubleClick={() => fitColumn(id)}
                          className="absolute inset-y-0 right-0 w-1.5 cursor-col-resize touch-none hover:bg-[#c8102e]/60 active:bg-[#c8102e]"
                        />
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
                className={`bg-white hover:bg-slate-50 ${onRowClick ? 'cursor-pointer' : ''}`}
              >
                <td className={`${bodyCell} bg-slate-50 text-center text-slate-500`}>{pageIndex * size + i + 1}</td>
                {row.getAllCells().map((cell) => (
                  <td
                    key={cell.id}
                    className={`${bodyCell} ${alignClass(cell.column.columnDef.meta)} ${cell.column.id === ACTIONS ? `${pinned} bg-inherit` : ''}`}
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
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-500">
            {from}-{to} of {total} items
          </span>
          {(order || widths) && (
            <Tooltip label="Back to the original column order and widths">
              <Button size="compact-xs" variant="subtle" color="gray" className={renderMobileCard ? 'hidden! md:block!' : ''} onClick={resetLayout}>
                Reset columns
              </Button>
            </Tooltip>
          )}
        </div>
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
