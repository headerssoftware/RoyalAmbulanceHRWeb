import { Select } from '@mantine/core';
import { formatMonth } from '../../utils/format';
import { Icon } from './Icon';

interface MonthSelectProps {
  value: string;
  onChange: (value: string) => void;
  months: string[];
  label?: string;
  /** Adds an "All months" option with the value 'ALL'. */
  allowAll?: boolean;
  /** Set to false when used inside a popover */
  withinPortal?: boolean;
  className?: string;
}

export function MonthSelect({ value, onChange, months, label, allowAll, className, withinPortal = true }: MonthSelectProps) {
  return (
    <Select
      className={className}
      label={label}
      aria-label={label ?? 'Month'}
      value={value}
      onChange={(v) => v && onChange(v)}
      data={[
        ...(allowAll ? [{ value: 'ALL', label: 'All months' }] : []),
        ...months.map((m) => ({ value: m, label: formatMonth(m) })),
      ]}
      allowDeselect={false}
      leftSection={<Icon name="calendar" size={16} />}
      comboboxProps={{ withinPortal }}
    />
  );
}
