import type { AdditionalPayment } from '../../../services';

export interface PaymentRow {
  key: string;
  name: string;
  amount: number | string;
}

export const newPaymentRow = (name = ''): PaymentRow => ({ key: Math.random().toString(36).slice(2), name, amount: '' });

export const toRows = (payments: AdditionalPayment[] = []): PaymentRow[] =>
  payments.length ? payments.map((p) => ({ ...newPaymentRow(p.name), amount: p.amount })) : [newPaymentRow()];

const isBlank = (row: PaymentRow) => !row.name.trim() && row.amount === '';

/** Blank rows are ignored; a row that was started needs both a name and an amount. */
export const paymentRowError = (row: PaymentRow): { name?: string; amount?: string } | null => {
  if (isBlank(row)) return null;
  const name = row.name.trim() ? undefined : 'Enter a remark name';
  const amount = Number(row.amount) > 0 ? undefined : 'Enter an amount';
  return name || amount ? { name, amount } : null;
};

export const toPayments = (rows: PaymentRow[]): AdditionalPayment[] =>
  rows.filter((r) => !isBlank(r) && !paymentRowError(r)).map((r) => ({ name: r.name.trim(), amount: Number(r.amount) }));
