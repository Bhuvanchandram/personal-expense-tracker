import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { Expense } from './types';

export async function listCategories(db: SQLiteDatabase) {
  return db.getAllAsync<{ id: string; name: string; icon: string }>(
    'SELECT id,name,icon FROM categories ORDER BY name',
  );
}
export async function listPayments(db: SQLiteDatabase) {
  return db.getAllAsync<any>(
    'SELECT id,type,display_name,bank_name,nickname,icon FROM payment_methods WHERE active=1 ORDER BY display_name',
  );
}
export async function listExpenses(db: SQLiteDatabase, search = '') {
  const q = `%${search.trim()}%`;
  return db.getAllAsync<Expense>(
    `SELECT * FROM transactions WHERE (?='' OR note LIKE ? OR category_name_snapshot LIKE ? OR payment_name_snapshot LIKE ? OR CAST(amount_minor AS TEXT) LIKE ?) ORDER BY occurred_at DESC`,
    search.trim(),
    q,
    q,
    q,
    q,
  );
}
export async function addExpense(
  db: SQLiteDatabase,
  input: {
    amount: number;
    currency: string;
    categoryId: string;
    paymentId?: string;
    note: string;
    occurredAt: string;
  },
) {
  const category = await db.getFirstAsync<{ name: string; icon: string }>(
    'SELECT name,icon FROM categories WHERE id=?',
    input.categoryId,
  );
  if (!category) throw new Error('Choose a valid category.');
  const payment = input.paymentId
    ? await db.getFirstAsync<{ display_name: string; type: string }>(
        'SELECT display_name,type FROM payment_methods WHERE id=? AND active=1',
        input.paymentId,
      )
    : null;
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO transactions(id,amount_minor,currency,category_id,category_name_snapshot,category_icon_snapshot,payment_method_id,payment_name_snapshot,payment_type_snapshot,note,occurred_at,created_at,updated_at)
   VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    Crypto.randomUUID(),
    input.amount,
    input.currency,
    input.categoryId,
    category.name,
    category.icon,
    input.paymentId ?? null,
    payment?.display_name ?? null,
    payment?.type ?? null,
    input.note,
    input.occurredAt,
    now,
    now,
  );
}
export async function updateExpense(
  db: SQLiteDatabase,
  id: string,
  input: {
    amount: number;
    currency: string;
    categoryId: string;
    paymentId?: string;
    note: string;
    occurredAt: string;
  },
) {
  const category = await db.getFirstAsync<{ name: string; icon: string }>(
    'SELECT name,icon FROM categories WHERE id=?',
    input.categoryId,
  );
  if (!category) throw new Error('Choose a valid category.');
  const payment = input.paymentId
    ? await db.getFirstAsync<{ display_name: string; type: string }>(
        'SELECT display_name,type FROM payment_methods WHERE id=?',
        input.paymentId,
      )
    : null;
  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE transactions SET amount_minor=?,currency=?,category_id=?,category_name_snapshot=?,category_icon_snapshot=?,payment_method_id=?,payment_name_snapshot=?,payment_type_snapshot=?,note=?,occurred_at=?,updated_at=?,edited_at=? WHERE id=?`,
    input.amount,
    input.currency,
    input.categoryId,
    category.name,
    category.icon,
    input.paymentId ?? null,
    payment?.display_name ?? null,
    payment?.type ?? null,
    input.note,
    input.occurredAt,
    now,
    now,
    id,
  );
}
export async function deleteExpense(db: SQLiteDatabase, id: string) {
  await db.runAsync('DELETE FROM transactions WHERE id=?', id);
}
export async function totals(db: SQLiteDatabase, start: string, end: string) {
  return db.getFirstAsync<{ total: number; count: number }>(
    'SELECT COALESCE(SUM(amount_minor),0) AS total,COUNT(*) AS count FROM transactions WHERE occurred_at>=? AND occurred_at<?',
    start,
    end,
  );
}
export async function addCategory(
  db: SQLiteDatabase,
  name: string,
  icon = 'pricetag',
) {
  const n = name.trim();
  if (!n) throw new Error('Category name is required.');
  const now = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO categories(id,name,icon,created_at,updated_at) VALUES(?,?,?,?,?)',
    Crypto.randomUUID(),
    n,
    icon,
    now,
    now,
  );
}
export async function renameCategory(
  db: SQLiteDatabase,
  id: string,
  name: string,
) {
  const n = name.trim();
  if (!n) throw new Error('Category name is required.');
  await db.runAsync(
    'UPDATE categories SET name=?,updated_at=? WHERE id=?',
    n,
    new Date().toISOString(),
    id,
  );
}
export async function deleteCategory(
  db: SQLiteDatabase,
  id: string,
  reassignTo: string,
) {
  if (id === reassignTo)
    throw new Error('Choose a different replacement category.');
  await db.withTransactionAsync(async () => {
    const target = await db.getFirstAsync<{ name: string; icon: string }>(
      'SELECT name,icon FROM categories WHERE id=?',
      reassignTo,
    );
    if (!target) throw new Error('Replacement category not found.');
    await db.runAsync(
      'UPDATE transactions SET category_id=?,category_name_snapshot=?,category_icon_snapshot=?,updated_at=? WHERE category_id=?',
      reassignTo,
      target.name,
      target.icon,
      new Date().toISOString(),
      id,
    );
    await db.runAsync(
      'UPDATE quick_add SET category_id=?,updated_at=? WHERE category_id=?',
      reassignTo,
      new Date().toISOString(),
      id,
    );
    await db.runAsync('DELETE FROM categories WHERE id=?', id);
  });
}
export async function addPayment(
  db: SQLiteDatabase,
  input: {
    type: string;
    name: string;
    bank?: string;
    nickname?: string;
    icon?: string;
  },
) {
  const now = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO payment_methods(id,type,display_name,bank_name,nickname,icon,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)',
    Crypto.randomUUID(),
    input.type,
    input.name.trim(),
    input.bank ?? null,
    input.nickname ?? null,
    input.icon ?? null,
    now,
    now,
  );
}
export async function removePayment(db: SQLiteDatabase, id: string) {
  await db.runAsync(
    'UPDATE payment_methods SET active=0,updated_at=? WHERE id=?',
    new Date().toISOString(),
    id,
  );
}
export async function getSettings(db: SQLiteDatabase) {
  return db.getFirstAsync<any>('SELECT * FROM settings WHERE id=1');
}
export async function updateSettings(
  db: SQLiteDatabase,
  patch: {
    first_name?: string;
    last_name?: string;
    currency?: string;
    theme?: string;
    app_lock?: number;
    profile_icon?: string;
  },
) {
  const current = await getSettings(db);
  const next = { ...current, ...patch };
  await db.runAsync(
    'UPDATE settings SET first_name=?,last_name=?,currency=?,theme=?,app_lock=?,profile_icon=? WHERE id=1',
    next.first_name,
    next.last_name,
    next.currency,
    next.theme,
    next.app_lock,
    next.profile_icon ?? 'person-circle',
  );
}
export async function listQuickAdd(db: SQLiteDatabase) {
  return db.getAllAsync<any>('SELECT * FROM quick_add ORDER BY name');
}
export async function saveQuickAdd(
  db: SQLiteDatabase,
  input: {
    name: string;
    amount: number;
    currency: string;
    categoryId: string;
    paymentId?: string;
  },
) {
  const now = new Date().toISOString();
  await db.runAsync(
    'INSERT INTO quick_add(id,name,amount_minor,currency,category_id,payment_method_id,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)',
    Crypto.randomUUID(),
    input.name,
    input.amount,
    input.currency,
    input.categoryId,
    input.paymentId ?? null,
    now,
    now,
  );
}
export async function deleteQuickAdd(db: SQLiteDatabase, id: string) {
  await db.runAsync('DELETE FROM quick_add WHERE id=?', id);
}
