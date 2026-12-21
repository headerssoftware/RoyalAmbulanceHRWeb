import axios from 'axios';

/**
 * Shared axios instance. Not used while services run on mock data,
 * but wired up so switching to the real backend is a one-line change per service.
 */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);
