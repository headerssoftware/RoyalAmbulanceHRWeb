import { create } from 'zustand';

export interface ToastItem {
  id: number;
  title: string;
  message?: string;
  tone: 'success' | 'error' | 'info';
}

interface ToastState {
  toasts: ToastItem[];
  push: (toast: Omit<ToastItem, 'id'>) => void;
  dismiss: (id: number) => void;
}

let counter = 0;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (toast) => {
    const id = (counter += 1);
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4500);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Imperative helper usable outside React components (e.g. mutation callbacks). */
export const toast = {
  success: (title: string, message?: string) =>
    useToastStore.getState().push({ title, message, tone: 'success' }),
  error: (title: string, message?: string) =>
    useToastStore.getState().push({ title, message, tone: 'error' }),
  info: (title: string, message?: string) =>
    useToastStore.getState().push({ title, message, tone: 'info' }),
};
