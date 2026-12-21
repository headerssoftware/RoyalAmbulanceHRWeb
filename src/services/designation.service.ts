import { db, delay } from '../mocks';

// TODO(api): `GET/POST /designations`.

export const designationService = {
  async list(): Promise<string[]> {
    return delay([...db.designations].sort(), 150);
  },

  async create(name: string): Promise<string> {
    const value = name.trim();
    if (db.designations.some((d) => d.toLowerCase() === value.toLowerCase())) {
      throw new Error('This designation already exists');
    }
    db.designations.push(value);
    return delay(value, 200);
  },
};
