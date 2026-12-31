import type { Expense } from './types';
const cell = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
export function expensesToCsv(rows: Expense[]) {
  const header = [
    'Transaction ID',
    'Amount minor units',
    'Currency',
    'Category',
    'Payment method',
    'Occurred at',
    'Notes',
    'Created at',
    'Updated at',
  ];
  return [
    header,
    ...rows.map((r) => [
      r.id,
      r.amount_minor,
      r.currency,
      r.category_name_snapshot,
      r.payment_name_snapshot,
      r.occurred_at,
      r.note,
      r.created_at,
      r.updated_at,
    ]),
  ]
    .map((row) => row.map(cell).join(','))
    .join('\r\n');
}
