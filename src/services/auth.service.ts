import { db, delay } from '../mocks';
import type { AuthUser } from './types';

// TODO(api): replace with the real login and password endpoints. The backend must check and store
// passwords, decide the role and limit staff to their own records.

const ADMIN_USERNAME = 'admin';
export const MIN_PASSWORD = 4;
/** Stands in for the password the backend sets on a reset */
const RESET_PASSWORD = '1234';

const accountKey = (username: string) => username.trim().toLowerCase();

/** Until a password has been changed or reset, the demo accepts any password of the minimum length. */
const isPasswordValid = (username: string, password: string) => {
  const saved = db.passwords.get(accountKey(username));
  return saved === undefined ? password.length >= MIN_PASSWORD : saved === password;
};

export const authService = {
  /** The username decides the role: staff sign in with their staff ID. Resolves to null when the details are not accepted. */
  async login(username: string, password: string): Promise<AuthUser | null> {
    if (!isPasswordValid(username, password)) return delay(null);
    if (accountKey(username) === ADMIN_USERNAME) {
      return delay({ role: 'admin', name: 'HR Admin', username: ADMIN_USERNAME, employeeId: null });
    }
    const employee = db.employees.find((e) => e.status === 'ACTIVE' && accountKey(e.staffId) === accountKey(username));
    return delay(employee ? { role: 'staff', name: employee.name, username: employee.staffId, employeeId: employee.id } : null);
  },

  /** Resolves to false when the current password is wrong. */
  async changePassword(username: string, current: string, next: string): Promise<boolean> {
    if (!isPasswordValid(username, current)) return delay(false);
    db.passwords.set(accountKey(username), next);
    return delay(true);
  },

  /** The backend picks the new password and returns it, so HR can pass it on. */
  async resetPassword(staffId: string): Promise<string> {
    db.passwords.set(accountKey(staffId), RESET_PASSWORD);
    return delay(RESET_PASSWORD);
  },
};
