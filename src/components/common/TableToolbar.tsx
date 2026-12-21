import type { ReactNode } from 'react';
import { ActionIcon, Button, Indicator, Menu, Popover, Tooltip } from '@mantine/core';
import { toast } from '../../hooks/useToast';
import { downloadCsv, printTable, type ExportColumn } from '../../utils/export';
import { downloadPdf } from '../../utils/pdf';
import { Icon, type IconName } from './Icon';
import { SearchInput } from './SearchInput';

export interface FilterChip {
  label: string;
  /** Omit for a filter that cannot be removed (e.g. the report month) */
  onClear?: () => void;
}

interface TableToolbarProps<T> {
  /** Names the exported files and print page */
  title: string;
  search: string;
  onSearch: (value: string) => void;
  /** Filter fields, shown in a popover behind the filter icon */
  filters?: ReactNode;
  /** Currently applied filters */
  chips?: FilterChip[];
  onResetFilters?: () => void;
  /** Primary button */
  action?: ReactNode;
  exportColumns: ExportColumn<T>[];
  exportRows: T[];
  /** Replaces the default PDF export for pages with their own report layout */
  onPdf?: () => void;
}

const MenuIcon = ({ name, className }: { name: IconName; className: string }) => (
  <span className={`grid size-8 place-items-center rounded-md ${className}`}>
    <Icon name={name} size={16} />
  </span>
);

export function TableToolbar<T>({
  title,
  search,
  onSearch,
  filters,
  chips = [],
  onResetFilters,
  action,
  exportColumns,
  exportRows,
  onPdf,
}: TableToolbarProps<T>) {
  const fileName = title.replace(/\W+/g, '_');
  const applied = chips.filter((c) => c.onClear).length;

  const exportPdf = async () => {
    try {
      const { TableDocument } = await import('./TableDocument');
      await downloadPdf(<TableDocument title={title} columns={exportColumns} rows={exportRows} />, `${fileName}.pdf`);
    } catch {
      toast.error('Could not create the PDF');
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 p-3 sm:px-5">
      <SearchInput className="w-full sm:w-72" value={search} onChange={onSearch} placeholder="Search" />

      {chips.map((chip) => (
        <span
          key={chip.label}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700"
        >
          {chip.label}
          {chip.onClear && (
            <button type="button" aria-label={`Remove filter ${chip.label}`} onClick={chip.onClear} className="text-slate-400 hover:text-slate-900">
              <Icon name="x" size={13} />
            </button>
          )}
        </span>
      ))}

      <div className="ml-auto flex items-center gap-2">
        {filters && (
          <Popover width={280} position="bottom-end" shadow="md" trapFocus>
            <Indicator label={applied} size={16} disabled={applied === 0} color="brand">
              <Popover.Target>
                <ActionIcon variant="default" size={38} aria-label="Filters">
                  <Icon name="filter" size={17} />
                </ActionIcon>
              </Popover.Target>
            </Indicator>
            <Popover.Dropdown>
              <div className="flex flex-col gap-3">
                {filters}
                {onResetFilters && (
                  <Button variant="subtle" color="gray" size="compact-sm" onClick={onResetFilters} className="self-end">
                    Reset
                  </Button>
                )}
              </div>
            </Popover.Dropdown>
          </Popover>
        )}

        <Menu position="bottom-end" width={200} shadow="md">
          <Tooltip label="Export">
            <span>
              <Menu.Target>
                <ActionIcon variant="default" size={38} aria-label="Export" disabled={exportRows.length === 0}>
                  <Icon name="share" size={17} />
                </ActionIcon>
              </Menu.Target>
            </span>
          </Tooltip>
          <Menu.Dropdown>
            <Menu.Item leftSection={<MenuIcon name="file" className="bg-red-50 text-red-600" />} onClick={onPdf ?? exportPdf}>
              PDF document
            </Menu.Item>
            <Menu.Item
              leftSection={<MenuIcon name="sheet" className="bg-emerald-50 text-emerald-600" />}
              onClick={() => downloadCsv(fileName, exportColumns, exportRows)}
            >
              CSV spreadsheet
            </Menu.Item>
            <Menu.Item
              leftSection={<MenuIcon name="printer" className="bg-blue-50 text-blue-600" />}
              onClick={() => printTable(title, exportColumns, exportRows)}
            >
              Print
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>

        {action}
      </div>
    </div>
  );
}
