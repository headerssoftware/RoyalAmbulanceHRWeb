import { db, delay } from '../mocks';
import type { Employee, EmployeeInput } from './types';

// TODO(api): replace the mock bodies with `api.get/post/put/delete('/employees…')`.

export const employeeService = {
  async list(): Promise<Employee[]> {
    return delay([...db.employees]);
  },

  async create(input: EmployeeInput): Promise<Employee> {
    const id = Math.max(0, ...db.employees.map((e) => e.id)) + 1;
    const employee: Employee = { ...input, id };
    db.employees.push(employee);
    return delay(employee);
  },

  async update(id: number, input: EmployeeInput): Promise<Employee> {
    const index = db.employees.findIndex((e) => e.id === id);
    if (index < 0) throw new Error('Employee not found');
    db.employees[index] = { ...input, id };
    return delay(db.employees[index]);
  },

  async remove(id: number): Promise<void> {
    db.employees = db.employees.filter((e) => e.id !== id);
    return delay(undefined, 300);
  },
};
