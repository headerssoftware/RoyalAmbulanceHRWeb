import type { InputEvent, ReactNode } from 'react';
import { DateInput, DateTimePicker, MonthPickerInput, type CalendarLevel } from '@mantine/dates';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { Icon } from './Icon';

dayjs.extend(customParseFormat);

const DISPLAY = 'DD/MM/YYYY';

const parseTyped = (text: string) => {
  const parsed = dayjs(text.trim(), [DISPLAY, 'D/M/YYYY'], true);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : null;
};

/** Pads day and month and adds the slashes: "5" -> "05/", "05/3" -> "05/03/", "1/" -> "01/" */
const formatTyped = (text: string) => {
  let rest = text;
  let out = '';
  // A first digit above 3 (day) or 1 (month) can only be a single-digit value
  for (const maxFirstDigit of [3, 1]) {
    const digits = rest.match(/^\d{0,2}/)?.[0] ?? '';
    rest = rest.slice(digits.length);
    const complete = digits.length === 2 || Number(digits) > maxFirstDigit || /^\D/.test(rest);
    if (!digits || !complete) return out + digits;
    out += `${digits.padStart(2, '0')}/`;
    rest = rest.replace(/^\D+/, '');
  }
  return out + rest.replace(/\D/g, '').slice(0, 4);
};

/** Runs before the input's own change handler. Deleting and mid-text edits are left alone. */
const handleTyping = (event: InputEvent<HTMLInputElement>) => {
  const input = event.currentTarget;
  const deleting = event.nativeEvent.inputType?.startsWith('delete');
  if (!deleting && input.selectionStart === input.value.length) input.value = formatTyped(input.value);
};

interface DateFieldProps {
  /** ISO date (yyyy-mm-dd), or '' for no date */
  value?: string;
  onChange: (value: string) => void;
  label?: ReactNode;
  'aria-label'?: string;
  error?: ReactNode;
  min?: string;
  max?: string;
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
  /** Calendar view it opens on, e.g. 'decade' for a date of birth */
  defaultLevel?: CalendarLevel;
  /** Set to false inside another popover */
  withinPortal?: boolean;
}

/** Date input with a calendar. Click the calendar title to jump by month or year. */
export function DateField({ value, onChange, label, min, max, withinPortal = true, ...rest }: DateFieldProps) {
  return (
    <DateInput
      label={label}
      aria-label={typeof label === 'string' ? label : 'Date'}
      placeholder="DD/MM/YYYY"
      inputMode="numeric"
      onInput={handleTyping}
      value={value || null}
      onChange={(next) => onChange(next ?? '')}
      valueFormat={DISPLAY}
      dateParser={parseTyped}
      minDate={min}
      maxDate={max}
      // Only Sundays are marked: they are the rest day in payroll
      weekendDays={[0]}
      highlightToday
      leftSection={<Icon name="calendar" size={16} />}
      popoverProps={{ withinPortal, position: 'bottom-start', shadow: 'lg', radius: 'md' }}
      {...rest}
    />
  );
}

type DateTimeFieldProps = Pick<DateFieldProps, 'onChange' | 'label' | 'error' | 'className'> & {
  /** yyyy-mm-dd HH:mm */
  value?: string;
};

/** Date and time in one field: calendar with a time box below it. */
export function DateTimeField({ value, onChange, label, error, className }: DateTimeFieldProps) {
  return (
    <DateTimePicker
      className={className}
      label={label}
      aria-label="Date and time"
      placeholder="Select date and time"
      value={value || null}
      onChange={(next) => onChange(next ? next.slice(0, 16) : '')}
      error={error}
      valueFormat="DD MMM YYYY, hh:mm A"
      weekendDays={[0]}
      highlightToday
      leftSection={<Icon name="calendar" size={16} />}
      timePickerProps={{ format: '12h', withDropdown: true, minutesStep: 5, popoverProps: { withinPortal: false } }}
      popoverProps={{ position: 'bottom-start', shadow: 'lg', radius: 'md' }}
    />
  );
}

interface MonthFieldProps {
  /** yyyy-mm */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  className?: string;
}

/** Month and year only. */
export function MonthField({ value, onChange, min, max, className }: MonthFieldProps) {
  return (
    <MonthPickerInput
      className={className}
      aria-label="Month"
      value={`${value}-01`}
      onChange={(next) => next && onChange(next.slice(0, 7))}
      valueFormat="MMMM YYYY"
      minDate={min}
      maxDate={max}
      leftSection={<Icon name="calendar" size={16} />}
      popoverProps={{ position: 'bottom-end', shadow: 'lg', radius: 'md' }}
    />
  );
}
