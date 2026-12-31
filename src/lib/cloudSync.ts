import * as SecureStore from 'expo-secure-store';
import type { SQLiteDatabase } from 'expo-sqlite';

export type CloudConfig = { url: string; anonKey: string };
const CONFIG_KEY = 'expense_tracker_supabase_config_v1';
const LAST_SYNC_KEY = 'expense_tracker_supabase_last_sync_v1';
const TABLES = [
  'settings',
  'categories',
  'payment_methods',
  'transactions',
  'quick_add',
  'split_expenses',
  'split_participants',
] as const;
export async function saveCloudConfig(config: CloudConfig) {
  await SecureStore.setItemAsync(
    CONFIG_KEY,
    JSON.stringify({
      url: config.url.replace(/\/$/, ''),
      anonKey: config.anonKey,
    }),
  );
}
export async function loadCloudConfig(): Promise<CloudConfig | null> {
  const raw = await SecureStore.getItemAsync(CONFIG_KEY);
  return raw ? (JSON.parse(raw) as CloudConfig) : null;
}
export async function lastCloudSync() {
  return SecureStore.getItemAsync(LAST_SYNC_KEY);
}
export async function createSupabaseAccount(
  config: CloudConfig,
  email: string,
  password: string,
) {
  const response = await fetch(
    `${config.url.replace(/\/$/, '')}/auth/v1/signup`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: config.anonKey },
      body: JSON.stringify({ email, password }),
    },
  );
  const data = await response.json();
  if (!response.ok || !data.user)
    throw new Error(
      data.msg ||
        data.message ||
        'Could not create the Supabase account. Check whether this email is already registered.',
    );
  return data;
}
async function signIn(config: CloudConfig, email: string, password: string) {
  const response = await fetch(
    `${config.url.replace(/\/$/, '')}/auth/v1/token?grant_type=password`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: config.anonKey },
      body: JSON.stringify({ email, password }),
    },
  );
  const data = await response.json();
  if (!response.ok || !data.access_token || !data.user?.id)
    throw new Error(
      data.msg ||
        data.message ||
        'Could not sign in to your Supabase project. Check your details.',
    );
  return { token: data.access_token, userId: data.user.id };
}
async function snapshot(db: SQLiteDatabase) {
  const result: Record<string, any[]> = {};
  for (const table of TABLES)
    result[table] = await db.getAllAsync<any>(`SELECT * FROM ${table}`);
  return { format: 1, exportedAt: new Date().toISOString(), tables: result };
}
export async function backupToSupabase(
  db: SQLiteDatabase,
  config: CloudConfig,
  email: string,
  password: string,
) {
  const { token, userId } = await signIn(config, email, password);
  const payload = await snapshot(db);
  const response = await fetch(
    `${config.url.replace(/\/$/, '')}/rest/v1/expense_tracker_backups?on_conflict=user_id`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: config.anonKey,
        Authorization: `Bearer ${token}`,
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({
        user_id: userId,
        payload,
        updated_at: new Date().toISOString(),
      }),
    },
  );
  if (!response.ok)
    throw new Error(
      `Cloud backup failed (${response.status}). Check that the supplied SQL setup has been run.`,
    );
  const stamp = new Date().toISOString();
  await SecureStore.setItemAsync(LAST_SYNC_KEY, stamp);
  return stamp;
}
export async function restoreFromSupabase(
  db: SQLiteDatabase,
  config: CloudConfig,
  email: string,
  password: string,
) {
  const { token, userId } = await signIn(config, email, password);
  const response = await fetch(
    `${config.url.replace(/\/$/, '')}/rest/v1/expense_tracker_backups?select=payload&user_id=eq.${encodeURIComponent(userId)}&limit=1`,
    { headers: { apikey: config.anonKey, Authorization: `Bearer ${token}` } },
  );
  if (!response.ok)
    throw new Error(`Could not read your cloud backup (${response.status}).`);
  const rows = await response.json();
  const payload = rows?.[0]?.payload;
  if (!payload?.tables || payload.format !== 1)
    throw new Error('No compatible backup was found in this Supabase project.');
  const t = payload.tables;
  await db.withTransactionAsync(async () => {
    for (const table of [...TABLES].reverse())
      await db.runAsync(`DELETE FROM ${table}`);
    for (const row of t.settings ?? [])
      await db.runAsync(
        'INSERT OR REPLACE INTO settings(id,first_name,last_name,currency,theme,app_lock,profile_icon) VALUES(?,?,?,?,?,?,?)',
        row.id,
        row.first_name,
        row.last_name,
        row.currency,
        row.theme,
        row.app_lock,
        row.profile_icon ?? 'person-circle',
      );
    for (const row of t.categories ?? [])
      await db.runAsync(
        'INSERT INTO categories(id,name,icon,is_default,created_at,updated_at) VALUES(?,?,?,?,?,?)',
        row.id,
        row.name,
        row.icon,
        row.is_default,
        row.created_at,
        row.updated_at,
      );
    for (const row of t.payment_methods ?? [])
      await db.runAsync(
        'INSERT INTO payment_methods(id,type,display_name,bank_name,nickname,icon,active,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?)',
        row.id,
        row.type,
        row.display_name,
        row.bank_name,
        row.nickname,
        row.icon,
        row.active,
        row.created_at,
        row.updated_at,
      );
    for (const row of t.transactions ?? [])
      await db.runAsync(
        'INSERT INTO transactions(id,amount_minor,currency,category_id,category_name_snapshot,category_icon_snapshot,payment_method_id,payment_name_snapshot,payment_type_snapshot,note,occurred_at,created_at,updated_at,edited_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
        row.id,
        row.amount_minor,
        row.currency,
        row.category_id,
        row.category_name_snapshot,
        row.category_icon_snapshot,
        row.payment_method_id,
        row.payment_name_snapshot,
        row.payment_type_snapshot,
        row.note,
        row.occurred_at,
        row.created_at,
        row.updated_at,
        row.edited_at,
      );
    for (const row of t.quick_add ?? [])
      await db.runAsync(
        'INSERT INTO quick_add(id,name,amount_minor,currency,category_id,payment_method_id,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?)',
        row.id,
        row.name,
        row.amount_minor,
        row.currency,
        row.category_id,
        row.payment_method_id,
        row.created_at,
        row.updated_at,
      );
    for (const row of t.split_expenses ?? [])
      await db.runAsync(
        'INSERT INTO split_expenses(id,transaction_id,title,total_minor,currency,split_type,created_at) VALUES(?,?,?,?,?,?,?)',
        row.id,
        row.transaction_id,
        row.title,
        row.total_minor,
        row.currency,
        row.split_type,
        row.created_at,
      );
    for (const row of t.split_participants ?? [])
      await db.runAsync(
        'INSERT INTO split_participants(id,split_id,name,share_minor,share_percent,is_self) VALUES(?,?,?,?,?,?)',
        row.id,
        row.split_id,
        row.name,
        row.share_minor,
        row.share_percent,
        row.is_self,
      );
  });
  const stamp = new Date().toISOString();
  await SecureStore.setItemAsync(LAST_SYNC_KEY, stamp);
  return stamp;
}
