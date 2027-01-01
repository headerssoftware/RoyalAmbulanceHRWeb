import type { Employee, PayrollEntry, PayslipInput } from '../services/types';
import { designationsMock, employeesMock } from './employees';
import { entriesMock } from './entries';

/**
 * In-memory "database" used by the mock services until the backend is ready.
 * Data resets on page reload.
 */
export const db: {
  employees: Employee[];
  entries: PayrollEntry[];
  designations: string[];
  payslips: PayslipInput[];
  /** Passwords changed this session, by username */
  passwords: Map<string, string>;
} = {
  designations: [...designationsMock],
  employees: structuredClone(employeesMock),
  entries: structuredClone(entriesMock),
  payslips: [],
  passwords: new Map(),
};

/** Simulates network latency so loading states are visible during development. */
export const delay = <T>(value: T, ms = 450): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));
