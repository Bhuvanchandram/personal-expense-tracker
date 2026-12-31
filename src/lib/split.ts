import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

export type SplitPerson = {
  name: string;
  shareMinor: number;
  percent: number;
  isSelf: boolean;
};
export async function saveSplit(
  db: SQLiteDatabase,
  input: {
    title: string;
    totalMinor: number;
    currency: string;
    splitType: 'equal' | 'amount' | 'percent';
    categoryId?: string;
    people: SplitPerson[];
  },
) {
  if (!input.title.trim()) throw new Error('Add a name for this split.');
  if (input.totalMinor <= 0 || input.people.length < 2)
    throw new Error('Add at least two people and a valid total.');
  const total = input.people.reduce(
    (sum, person) => sum + person.shareMinor,
    0,
  );
  if (total !== input.totalMinor)
    throw new Error('The shares must add up to the full bill.');
  const self = input.people.find((person) => person.isSelf);
  if (!self) throw new Error('Your share is missing.');
  const category =
    (input.categoryId
      ? await db.getFirstAsync<{ id: string; name: string; icon: string }>(
          'SELECT id,name,icon FROM categories WHERE id=?',
          input.categoryId,
        )
      : null) ??
    (await db.getFirstAsync<{ id: string; name: string; icon: string }>(
      "SELECT id,name,icon FROM categories WHERE name='Food' COLLATE NOCASE LIMIT 1",
    )) ??
    (await db.getFirstAsync<{ id: string; name: string; icon: string }>(
      'SELECT id,name,icon FROM categories ORDER BY name LIMIT 1',
    ));
  if (!category)
    throw new Error('Add an expense category before creating a split.');
  const now = new Date().toISOString();
  const splitId = Crypto.randomUUID();
  await db.withTransactionAsync(async () => {
    let transactionId: string | null = null;
    if (self.shareMinor > 0) {
      transactionId = Crypto.randomUUID();
      await db.runAsync(
        `INSERT INTO transactions(id,amount_minor,currency,category_id,category_name_snapshot,category_icon_snapshot,payment_method_id,payment_name_snapshot,payment_type_snapshot,note,occurred_at,created_at,updated_at)
        VALUES(?,?,?,?,?,?,NULL,NULL,NULL,?,?,?,?)`,
        transactionId,
        self.shareMinor,
        input.currency,
        category.id,
        category.name,
        category.icon,
        `Your share · ${input.title.trim()}`,
        now,
        now,
        now,
      );
    }
    await db.runAsync(
      'INSERT INTO split_expenses(id,transaction_id,title,total_minor,currency,split_type,created_at) VALUES(?,?,?,?,?,?,?)',
      splitId,
      transactionId,
      input.title.trim(),
      input.totalMinor,
      input.currency,
      input.splitType,
      now,
    );
    for (const person of input.people) {
      await db.runAsync(
        'INSERT INTO split_participants(id,split_id,name,share_minor,share_percent,is_self) VALUES(?,?,?,?,?,?)',
        Crypto.randomUUID(),
        splitId,
        person.name.trim(),
        person.shareMinor,
        person.percent,
        person.isSelf ? 1 : 0,
      );
    }
  });
  return splitId;
}
export async function listSplits(db: SQLiteDatabase) {
  return db.getAllAsync<any>(
    'SELECT s.*, (SELECT COUNT(*) FROM split_participants p WHERE p.split_id=s.id) AS people_count FROM split_expenses s ORDER BY s.created_at DESC',
  );
}
export async function getSplitPeople(db: SQLiteDatabase, splitId: string) {
  return db.getAllAsync<any>(
    'SELECT * FROM split_participants WHERE split_id=? ORDER BY is_self DESC,name COLLATE NOCASE',
    splitId,
  );
}
