import type { SQLiteDatabase } from 'expo-sqlite';
import * as Crypto from 'expo-crypto';

export async function migrate(db: SQLiteDatabase) {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      first_name TEXT NOT NULL DEFAULT '',
      last_name TEXT NOT NULL DEFAULT '',
      currency TEXT NOT NULL DEFAULT 'INR',
      theme TEXT NOT NULL DEFAULT 'system',
      app_lock INTEGER NOT NULL DEFAULT 0
    );
    INSERT OR IGNORE INTO settings(id) VALUES (1);

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL COLLATE NOCASE UNIQUE,
      icon TEXT NOT NULL DEFAULT 'pricetag',
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_methods (
      id TEXT PRIMARY KEY NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('upi','credit_card','debit_card','cash','other')),
      display_name TEXT NOT NULL,
      bank_name TEXT,
      nickname TEXT,
      icon TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY NOT NULL,
      amount_minor INTEGER NOT NULL CHECK(amount_minor > 0),
      currency TEXT NOT NULL,
      category_id TEXT NOT NULL,
      category_name_snapshot TEXT NOT NULL,
      category_icon_snapshot TEXT NOT NULL,
      payment_method_id TEXT,
      payment_name_snapshot TEXT,
      payment_type_snapshot TEXT,
      note TEXT NOT NULL DEFAULT '',
      occurred_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      edited_at TEXT,
      FOREIGN KEY(category_id) REFERENCES categories(id),
      FOREIGN KEY(payment_method_id) REFERENCES payment_methods(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS quick_add (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      amount_minor INTEGER NOT NULL CHECK(amount_minor > 0),
      currency TEXT NOT NULL,
      category_id TEXT NOT NULL,
      payment_method_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY(category_id) REFERENCES categories(id),
      FOREIGN KEY(payment_method_id) REFERENCES payment_methods(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_occurred ON transactions(occurred_at);
    CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);
    CREATE INDEX IF NOT EXISTS idx_transactions_payment ON transactions(payment_method_id);
  `);
  // Additive migration: keep existing profiles and expense records intact.
  const settingColumns = await db.getAllAsync<{ name: string }>(
    'PRAGMA table_info(settings)',
  );
  if (!settingColumns.some((column) => column.name === 'profile_icon')) {
    await db.execAsync(
      "ALTER TABLE settings ADD COLUMN profile_icon TEXT NOT NULL DEFAULT 'person-circle'",
    );
  }

  // Seed the common payment groups and familiar UPI apps. These are display labels only.
  const defaultPayments = [
    ['upi', 'Google Pay', 'google-pay'],
    ['upi', 'PhonePe', 'phonepe'],
    ['upi', 'Paytm', 'paytm'],
    ['upi', 'BHIM', 'bhim'],
    ['cash', 'Cash', 'cash'],
    ['debit_card', 'Debit Card', 'debit-card'],
    ['credit_card', 'Credit Card', 'credit-card'],
  ];
  const paymentNow = new Date().toISOString();
  for (const [type, name, icon] of defaultPayments) {
    const exists = await db.getFirstAsync<{ id: string }>(
      'SELECT id FROM payment_methods WHERE type=? AND display_name=? LIMIT 1',
      type,
      name,
    );
    if (!exists)
      await db.runAsync(
        'INSERT INTO payment_methods(id,type,display_name,icon,created_at,updated_at) VALUES(?,?,?,?,?,?)',
        Crypto.randomUUID(),
        type,
        name,
        icon,
        paymentNow,
        paymentNow,
      );
  }

  // V4 additive tables: existing transactions and settings are never dropped.
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS split_expenses (
      id TEXT PRIMARY KEY NOT NULL,
      transaction_id TEXT,
      title TEXT NOT NULL,
      total_minor INTEGER NOT NULL CHECK(total_minor > 0),
      currency TEXT NOT NULL,
      split_type TEXT NOT NULL CHECK(split_type IN ('equal','amount','percent')),
      created_at TEXT NOT NULL,
      FOREIGN KEY(transaction_id) REFERENCES transactions(id) ON DELETE SET NULL
    );
    CREATE TABLE IF NOT EXISTS split_participants (
      id TEXT PRIMARY KEY NOT NULL,
      split_id TEXT NOT NULL,
      name TEXT NOT NULL,
      share_minor INTEGER NOT NULL CHECK(share_minor >= 0),
      share_percent REAL NOT NULL DEFAULT 0,
      is_self INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY(split_id) REFERENCES split_expenses(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS idx_split_created ON split_expenses(created_at);
    CREATE INDEX IF NOT EXISTS idx_split_people ON split_participants(split_id);
  `);

  // V6 / Orvyn Split 2.0: additive event ledger. All V5 tables and rows remain intact.
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS split_events (id TEXT PRIMARY KEY NOT NULL,title TEXT NOT NULL CHECK(length(trim(title)) > 0),currency TEXT NOT NULL DEFAULT 'INR',status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','completed','settled','archived')),starts_on TEXT,ends_on TEXT,notes TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL,updated_at TEXT NOT NULL,completed_at TEXT,settled_at TEXT,archived_at TEXT);
    CREATE TABLE IF NOT EXISTS split_event_participants (id TEXT PRIMARY KEY NOT NULL,event_id TEXT NOT NULL,name TEXT NOT NULL CHECK(length(trim(name)) > 0),is_organiser INTEGER NOT NULL DEFAULT 0 CHECK(is_organiser IN (0,1)),is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0,1)),created_at TEXT NOT NULL,updated_at TEXT NOT NULL,FOREIGN KEY(event_id) REFERENCES split_events(id) ON DELETE CASCADE,UNIQUE(event_id,name));
    CREATE TABLE IF NOT EXISTS split_event_categories (id TEXT PRIMARY KEY NOT NULL,event_id TEXT NOT NULL,name TEXT NOT NULL CHECK(length(trim(name)) > 0),icon TEXT NOT NULL DEFAULT 'pricetag-outline',created_at TEXT NOT NULL,FOREIGN KEY(event_id) REFERENCES split_events(id) ON DELETE CASCADE,UNIQUE(event_id,name));
    CREATE TABLE IF NOT EXISTS split_event_expenses (id TEXT PRIMARY KEY NOT NULL,event_id TEXT NOT NULL,title TEXT NOT NULL CHECK(length(trim(title)) > 0),amount_minor INTEGER NOT NULL CHECK(amount_minor > 0),currency TEXT NOT NULL,payer_id TEXT NOT NULL,category_id TEXT,split_method TEXT NOT NULL CHECK(split_method IN ('equal','custom','exact','percentage')),occurred_at TEXT NOT NULL,notes TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL,updated_at TEXT NOT NULL,deleted_at TEXT,FOREIGN KEY(event_id) REFERENCES split_events(id) ON DELETE CASCADE,FOREIGN KEY(payer_id) REFERENCES split_event_participants(id) ON DELETE RESTRICT,FOREIGN KEY(category_id) REFERENCES split_event_categories(id) ON DELETE SET NULL);
    CREATE TABLE IF NOT EXISTS split_event_allocations (id TEXT PRIMARY KEY NOT NULL,expense_id TEXT NOT NULL,participant_id TEXT NOT NULL,share_minor INTEGER NOT NULL CHECK(share_minor >= 0),share_percent REAL NOT NULL DEFAULT 0 CHECK(share_percent >= 0),created_at TEXT NOT NULL,FOREIGN KEY(expense_id) REFERENCES split_event_expenses(id) ON DELETE CASCADE,FOREIGN KEY(participant_id) REFERENCES split_event_participants(id) ON DELETE RESTRICT,UNIQUE(expense_id,participant_id));
    CREATE TABLE IF NOT EXISTS split_event_settlements (id TEXT PRIMARY KEY NOT NULL,event_id TEXT NOT NULL,from_participant_id TEXT NOT NULL,to_participant_id TEXT NOT NULL,amount_minor INTEGER NOT NULL CHECK(amount_minor > 0),paid_at TEXT NOT NULL,payment_method TEXT NOT NULL DEFAULT '',notes TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('pending','confirmed','voided')),created_at TEXT NOT NULL,updated_at TEXT NOT NULL,FOREIGN KEY(event_id) REFERENCES split_events(id) ON DELETE CASCADE,FOREIGN KEY(from_participant_id) REFERENCES split_event_participants(id) ON DELETE RESTRICT,FOREIGN KEY(to_participant_id) REFERENCES split_event_participants(id) ON DELETE RESTRICT,CHECK(from_participant_id <> to_participant_id));
    CREATE TABLE IF NOT EXISTS split_event_receipts (id TEXT PRIMARY KEY NOT NULL,expense_id TEXT NOT NULL,local_uri TEXT NOT NULL,mime_type TEXT NOT NULL DEFAULT 'image/jpeg',file_name TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL,expires_at TEXT NOT NULL,FOREIGN KEY(expense_id) REFERENCES split_event_expenses(id) ON DELETE CASCADE);
    CREATE TABLE IF NOT EXISTS split_event_audit (id TEXT PRIMARY KEY NOT NULL,event_id TEXT NOT NULL,action TEXT NOT NULL,entity_type TEXT NOT NULL,entity_id TEXT NOT NULL,before_json TEXT,after_json TEXT,created_at TEXT NOT NULL,FOREIGN KEY(event_id) REFERENCES split_events(id) ON DELETE CASCADE);
    CREATE INDEX IF NOT EXISTS idx_split_events_status ON split_events(status,updated_at DESC);
    CREATE INDEX IF NOT EXISTS idx_split_event_people ON split_event_participants(event_id,is_active);
    CREATE INDEX IF NOT EXISTS idx_split_event_expenses ON split_event_expenses(event_id,occurred_at);
    CREATE INDEX IF NOT EXISTS idx_split_event_expense_allocations ON split_event_allocations(expense_id);
    CREATE INDEX IF NOT EXISTS idx_split_event_settlements ON split_event_settlements(event_id,paid_at);
    CREATE INDEX IF NOT EXISTS idx_split_event_audit ON split_event_audit(event_id,created_at);
    CREATE INDEX IF NOT EXISTS idx_split_event_receipt_expiry ON split_event_receipts(expires_at);
  `);

  const count = await db.getFirstAsync<{ n: number }>(
    'SELECT COUNT(*) AS n FROM categories',
  );
  if ((count?.n ?? 0) === 0) {
    const defaults = [
      ['Food', 'restaurant'],
      ['Groceries', 'cart'],
      ['Travel', 'bus'],
      ['Petrol', 'car'],
      ['Shopping', 'bag'],
      ['Rent', 'home'],
      ['Bills', 'receipt'],
      ['Health', 'heart'],
      ['Entertainment', 'film'],
      ['Education', 'book'],
      ['Others', 'ellipsis-horizontal'],
    ];
    const now = new Date().toISOString();
    for (const [name, icon] of defaults) {
      await db.runAsync(
        'INSERT INTO categories(id,name,icon,is_default,created_at,updated_at) VALUES(?,?,?,?,?,?)',
        Crypto.randomUUID(),
        name,
        icon,
        1,
        now,
        now,
      );
    }
  }
}
