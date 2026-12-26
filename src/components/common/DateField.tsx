import type { ReactNode } from 'react';
import { DateInput, DateTimePicker, type CalendarLevel } from '@mantine/dates';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { Icon } from './Icon';

dayjs.extend(customParseFormat);

const DISPLAY = 'DD MMM YYYY';
const TYPED = [DISPLAY, 'D MMM YYYY', 'DD/MM/YYYY', 'D/M/YYYY', 'DD-MM-YYYY', 'D-M-YYYY', 'YYYY-MM-DD'];

/** Accepts the common ways of typing a date, day first. */
const parseTyped = (text: string) => {
  const parsed = dayjs(text.trim(), TYPED, true);
  return parsed.isValid() ? parsed.format('YYYY-MM-DD') : null;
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
      placeholder="Select date"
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
