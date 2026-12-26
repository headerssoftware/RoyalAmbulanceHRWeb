import { db, delay } from '../mocks';
import type { AuthUser } from './types';

// TODO(api): replace with the real login endpoint. The backend must check the password,
// decide the role and limit staff to their own records.

const ADMIN_USERNAME = 'admin';
const MIN_PASSWORD = 4;

export const authService = {
  /** The username decides the role: staff sign in with their staff ID. Resolves to null when the details are not accepted. */
  async login(username: string, password: string): Promise<AuthUser | null> {
    const name = username.trim();
    if (password.length < MIN_PASSWORD) return delay(null);
    if (name.toLowerCase() === ADMIN_USERNAME) {
      return delay({ role: 'admin', name: 'HR Admin', username: ADMIN_USERNAME, employeeId: null });
    }
    const employee = db.employees.find((e) => e.status === 'ACTIVE' && e.staffId.toLowerCase() === name.toLowerCase());
    return delay(employee ? { role: 'staff', name: employee.name, username: employee.staffId, employeeId: employee.id } : null);
  },
};
