import type { Employee, PayrollEntry } from '../services/types';
import { designationsMock, employeesMock } from './employees';
import { entriesMock } from './entries';

/**
 * In-memory "database" used by the mock services until the backend is ready.
 * Data resets on page reload.
 */
export const db: { employees: Employee[]; entries: PayrollEntry[]; designations: string[] } = {
  designations: [...designationsMock],
  employees: structuredClone(employeesMock),
  entries: structuredClone(entriesMock),
};

/** Simulates network latency so loading states are visible during development. */
export const delay = <T>(value: T, ms = 450): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));
