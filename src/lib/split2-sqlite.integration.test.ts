import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type { SQLiteDatabase } from 'expo-sqlite';
import { migrate } from '../database/schema';
import {
  addEventExpense,
  createSplitEvent,
  getEventAudit,
  getEventLedger,
  listEventParticipants,
  recordEventSettlement,
} from './split2-db';

jest.mock('expo-crypto', () => ({
  randomUUID: jest.fn(() => `integration-${Date.now()}-${Math.random()}`),
}));

function createRealSqliteAdapter() {
  const native = new DatabaseSync(':memory:');
  native.exec('PRAGMA foreign_keys = ON;');

  const adapter = {
    execAsync: async (sql: string) => { native.exec(sql); },
    runAsync: async (sql: string, ...params: unknown[]) => {
      const result = native.prepare(sql).run(...params as SQLInputValue[]);
      return {
        changes: Number(result.changes),
        lastInsertRowId: Number(result.lastInsertRowid),
      };
    },
    getFirstAsync: async <T>(sql: string, ...params: unknown[]) =>
      native.prepare(sql).get(...params as SQLInputValue[]) as T | null,
    getAllAsync: async <T>(sql: string, ...params: unknown[]) =>
      native.prepare(sql).all(...params as SQLInputValue[]) as T[],
    withTransactionAsync: async (task: () => Promise<void>) => {
      native.exec('BEGIN');
      try {
        await task();
        native.exec('COMMIT');
      } catch (error) {
        native.exec('ROLLBACK');
        throw error;
      }
    },
    closeAsync: async () => { native.close(); },
  };

  return { db: adapter as unknown as SQLiteDatabase, close: () => native.close() };
}

describe('Split 2.0 real SQLite integration', () => {
  it('runs the real migration and creates event, participants, expense and allocation rows', async () => {
    const { db, close } = createRealSqliteAdapter();
    try {
      await migrate(db);
      const eventId = await createSplitEvent(db, {
        title: 'Integration trip',
        currency: 'INR',
        organiserName: 'Alex',
        participantNames: ['Sam'],
      });
      const participants = await listEventParticipants(db, eventId);
      expect(participants).toHaveLength(2);

      const [payer, debtor] = participants;
      await addEventExpense(db, eventId, {
        title: 'Hotel',
        amountMinor: 100000,
        currency: 'INR',
        payerId: payer.id,
        splitMethod: 'exact',
        occurredAt: '2026-12-30T09:00:00.000Z',
        allocations: [{ participantId: debtor.id, shareMinor: 100000 }],
      });

      const ledger = await getEventLedger(db, eventId);
      expect(ledger.balances.map(({ netMinor }) => netMinor)).toEqual([100000, -100000]);
      expect(await getEventAudit(db, eventId)).toHaveLength(2);
    } finally {
      close();
    }
  });

  it('persists a partial repayment and updates the real SQLite ledger and audit trail', async () => {
    const { db, close } = createRealSqliteAdapter();
    try {
      await migrate(db);
      const eventId = await createSplitEvent(db, {
        title: 'Repayment integration',
        currency: 'INR',
        organiserName: 'Alex',
        participantNames: ['Sam'],
      });
      const [payer, debtor] = await listEventParticipants(db, eventId);
      await addEventExpense(db, eventId, {
        title: 'Dinner',
        amountMinor: 50000,
        currency: 'INR',
        payerId: payer.id,
        splitMethod: 'exact',
        occurredAt: '2026-12-30T09:00:00.000Z',
        allocations: [{ participantId: debtor.id, shareMinor: 50000 }],
      });

      await recordEventSettlement(db, {
        eventId,
        fromParticipantId: debtor.id,
        toParticipantId: payer.id,
        amountMinor: 20000,
        paidAt: '2026-12-30T10:00:00.000Z',
        paymentMethod: 'UPI',
      });

      const ledger = await getEventLedger(db, eventId);
      expect(ledger.balances.map(({ netMinor }) => netMinor)).toEqual([30000, -30000]);
      expect(await getEventAudit(db, eventId)).toHaveLength(3);
    } finally {
      close();
    }
  });

  it('rolls back settlement and audit writes when the transaction callback fails', async () => {
    const { db, close } = createRealSqliteAdapter();
    try {
      await migrate(db);
      const eventId = await createSplitEvent(db, {
        title: 'Rollback integration',
        currency: 'INR',
        organiserName: 'Alex',
        participantNames: ['Sam'],
      });

      await expect(db.withTransactionAsync(async () => {
        await db.runAsync(
          'INSERT INTO split_event_audit(id,event_id,action,entity_type,entity_id,created_at) VALUES(?,?,?,?,?,?)',
          'rollback-audit',
          eventId,
          'test.rollback',
          'event',
          eventId,
          '2026-12-30T10:00:00.000Z',
        );
        throw new Error('force rollback');
      })).rejects.toThrow('force rollback');

      expect(await getEventAudit(db, eventId)).toHaveLength(1);
    } finally {
      close();
    }
  });
});
