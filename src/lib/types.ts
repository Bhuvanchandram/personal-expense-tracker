export type Currency = 'INR' | 'USD' | 'CAD' | 'AUD' | 'EUR' | 'GBP';
export type PaymentType =
  'upi' | 'credit_card' | 'debit_card' | 'cash' | 'other';
export type Category = { id: string; name: string; icon: string };
export type PaymentMethod = {
  id: string;
  type: PaymentType;
  display_name: string;
  bank_name: string | null;
  nickname: string | null;
};
export type Expense = {
  id: string;
  amount_minor: number;
  currency: string;
  category_id: string;
  category_name_snapshot: string;
  category_icon_snapshot: string;
  payment_method_id: string | null;
  payment_name_snapshot: string | null;
  payment_type_snapshot: string | null;
  note: string;
  occurred_at: string;
  created_at: string;
  updated_at: string;
  edited_at: string | null;
};
export const CURRENCIES: Currency[] = [
  'INR',
  'USD',
  'CAD',
  'AUD',
  'EUR',
  'GBP',
];
export const PAYMENT_TYPES: { value: PaymentType; label: string }[] = [
  { value: 'upi', label: 'UPI' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'debit_card', label: 'Debit Card' },
  { value: 'cash', label: 'Cash' },
  { value: 'other', label: 'Others' },
];
export function formatMoney(minor: number, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(minor / 100);
}
export function parseAmount(value: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(value.trim())) return null;
  const [whole, fraction = ''] = value.trim().split('.');
  const minor = Number(whole) * 100 + Number((fraction + '00').slice(0, 2));
  return Number.isSafeInteger(minor) && minor > 0 ? minor : null;
}
