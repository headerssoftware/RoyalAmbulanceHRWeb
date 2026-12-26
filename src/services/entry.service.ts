import { db, delay } from '../mocks';
import type {
  EntryFilters,
  EntryUpdateInput,
  OvertimeEntryInput,
  PayrollEntry,
  UnpaidLeaveEntryInput,
} from './types';

// TODO(api): replace the mock bodies with `api.get/post('/payroll-entries…')`.

const nextId = () => `E${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 99)}`;

const requireEmployee = (id: number) => {
  const employee = db.employees.find((e) => e.id === id);
  if (!employee) throw new Error('Employee not found');
  return employee;
};

export const entryService = {
  async list(filters: EntryFilters = {}): Promise<PayrollEntry[]> {
    const search = filters.search?.trim().toLowerCase();
    const result = db.entries.filter((entry) => {
      if (filters.type && filters.type !== 'ALL' && entry.type !== filters.type) return false;
      if (filters.employeeId !== undefined && entry.employeeId !== filters.employeeId) return false;
      if (filters.date && entry.date !== filters.date) return false;
      if (
        search &&
        !entry.staffName.toLowerCase().includes(search) &&
        !entry.staffId.toLowerCase().includes(search)
      )
        return false;
      return true;
    });
    return delay(result);
  },

  async createOvertime(input: OvertimeEntryInput): Promise<PayrollEntry[]> {
    const employee = requireEmployee(input.employeeId);
    const created: PayrollEntry[] = input.rows.map((row) => ({
      id: nextId(),
      type: 'OVERTIME',
      employeeId: employee.id,
      staffId: employee.staffId,
      staffName: employee.name,
      date: row.date,
      time: row.time,
      category: row.category,
      hours: row.hours,
      remarks: input.remarks,
      createdAt: new Date().toISOString(),
    }));
    db.entries = [...created, ...db.entries];
    return delay(created);
  },

  async createUnpaidLeave(input: UnpaidLeaveEntryInput): Promise<PayrollEntry[]> {
    const employee = requireEmployee(input.employeeId);
    const created: PayrollEntry[] = input.rows.map((row) => ({
      id: nextId(),
      type: 'UNPAID_LEAVE',
      employeeId: employee.id,
      staffId: employee.staffId,
      staffName: employee.name,
      date: row.date,
      days: row.days,
      remarks: input.remarks,
      createdAt: new Date().toISOString(),
    }));
    db.entries = [...created, ...db.entries];
    return delay(created);
  },

  async update(id: string, input: EntryUpdateInput): Promise<PayrollEntry> {
    const current = db.entries.find((e) => e.id === id);
    if (!current) throw new Error('Entry not found');
    const employee = requireEmployee(input.employeeId);
    const updated: PayrollEntry = {
      ...input,
      id,
      staffId: employee.staffId,
      staffName: employee.name,
      createdAt: current.createdAt,
    };
    db.entries = db.entries.map((e) => (e.id === id ? updated : e));
    return delay(updated);
  },

  async remove(id: string): Promise<void> {
    db.entries = db.entries.filter((e) => e.id !== id);
    return delay(undefined, 300);
  },
};
