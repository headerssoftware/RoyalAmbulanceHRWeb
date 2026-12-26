import type { OvertimeCategory, PayrollEntry } from '../services/types';
import { employeesMock } from './employees';

/** Months that have dummy payroll data (oldest → newest). */
export const MOCK_MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];

// Small deterministic PRNG so the dummy data is stable between reloads.
const seeded = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

type NewEntry = PayrollEntry extends infer E ? (E extends PayrollEntry ? Omit<E, 'id' | 'time' | 'employeeId' | 'staffId' | 'staffName' | 'createdAt'> : never) : never;

const pad = (n: number) => String(n).padStart(2, '0');

const REMARKS = ['Hospital transfer overrun', 'Event standby', 'Covering absent colleague', 'Late patient discharge', 'Night shift handover'];

// Weekday overtime follows the day shift; rest days, Sundays and holidays start in the morning
const EVENING_STARTS = ['18:00', '18:30', '19:00', '20:00'];
const MORNING_STARTS = ['08:00', '08:30', '09:00'];
const startTime = (entry: NewEntry, seq: number) => {
  if (entry.type !== 'OVERTIME') return {};
  const starts = entry.category === 'NORMAL' ? EVENING_STARTS : MORNING_STARTS;
  return { time: starts[seq % starts.length] };
};

const buildEntries = (): PayrollEntry[] => {
  const rand = seeded(2026);
  const entries: PayrollEntry[] = [];
  let seq = 1;

  for (const month of MOCK_MONTHS) {
    const [y, m] = month.split('-').map(Number);
    const daysInMonth = new Date(y, m, 0).getDate();
    // December is still in progress
    const lastDay = month === '2026-12' ? 14 : daysInMonth;

    for (const emp of employeesMock) {
      if (emp.dateJoined && emp.dateJoined.slice(0, 7) > month) continue;
      // Only part of the workforce logs overtime / leave each month
      if (rand() < 0.35) continue;

      const pickDay = (sundayOnly = false) => {
        for (let i = 0; i < 20; i += 1) {
          const day = 1 + Math.floor(rand() * lastDay);
          const isSunday = new Date(y, m - 1, day).getDay() === 0;
          if (sundayOnly === isSunday) return day;
        }
        return 1;
      };

      const push = (entry: NewEntry) => {
        const day = Number(entry.date.slice(8, 10));
        entries.push({
          ...entry,
          ...startTime(entry, seq),
          id: `E${String(seq).padStart(5, '0')}`,
          employeeId: emp.id,
          staffId: emp.staffId,
          staffName: emp.name,
          createdAt: new Date(y, m - 1, Math.min(day + 1, lastDay), 9 + Math.floor(rand() * 8), Math.floor(rand() * 60)).toISOString(),
        } as PayrollEntry);
        seq += 1;
      };

      const normalCount = Math.floor(rand() * 5);
      for (let i = 0; i < normalCount; i += 1) {
        const day = pickDay();
        push({
          type: 'OVERTIME',
          category: 'NORMAL' as OvertimeCategory,
          date: `${month}-${pad(day)}`,
          hours: 1 + Math.floor(rand() * 4),
          remarks: REMARKS[Math.floor(rand() * REMARKS.length)],
        });
      }

      if (rand() < 0.4) {
        const day = pickDay(true);
        push({
          type: 'OVERTIME',
          category: 'SUNDAY',
          date: `${month}-${pad(day)}`,
          hours: rand() < 0.5 ? 4 : 8,
        });
      }

      if (rand() < 0.2) {
        const day = pickDay();
        push({
          type: 'OVERTIME',
          category: 'REST_DAY',
          date: `${month}-${pad(day)}`,
          hours: rand() < 0.5 ? 4 : 8,
        });
      }

      if (month === '2026-10' && rand() < 0.6) {
        push({ type: 'OVERTIME', category: 'PUBLIC_HOLIDAY', date: `${month}-20`, hours: 8, remarks: 'Deepavali' });
      }

      if (rand() < 0.25) {
        const day = pickDay();
        push({
          type: 'UNPAID_LEAVE',
          date: `${month}-${pad(day)}`,
          days: 1,
        });
      }
    }
  }

  return entries.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const entriesMock: PayrollEntry[] = buildEntries();
