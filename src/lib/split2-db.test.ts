import type { SQLiteDatabase } from 'expo-sqlite';
import { getEventLedger, recordEventSettlement } from './split2-db';

jest.mock('expo-crypto', () => ({ randomUUID: jest.fn(() => 'test-uuid') }));

type Person = { id: string; event_id: string; name: string; is_organiser: number; is_active: number };
const people: Person[] = [
  { id: 'payer', event_id: 'event-1', name: 'Alex', is_organiser: 1, is_active: 1 },
  { id: 'debtor', event_id: 'event-1', name: 'Sam', is_organiser: 0, is_active: 1 },
];
const expenseRows = [{
  payer_id: 'payer',
  amount_minor: 1000,
  allocations_json: JSON.stringify([{ participantId: 'debtor', shareMinor: 1000 }]),
}];

function createDb(options?: {
  settlements?: Array<{ from_participant_id: string; to_participant_id: string; amount_minor: number }>;
  eventStatus?: string;
}) {
  const inserted: Array<{ sql: string; params: unknown[] }> = [];
  const db = {
    getFirstAsync: jest.fn(async (sql: string) => {
      if (sql.includes('FROM split_events')) {
        return { id: 'event-1', title: 'Trip', currency: 'INR', status: options?.eventStatus ?? 'active' };
      }
      return null;
    }),
    getAllAsync: jest.fn(async (sql: string) => {
      if (sql.includes('split_event_participants')) return people;
      if (sql.includes('split_event_expenses')) return expenseRows;
      if (sql.includes('split_event_settlements')) return options?.settlements ?? [];
      return [];
    }),
    runAsync: jest.fn(async (sql: string, ...params: unknown[]) => {
      inserted.push({ sql, params });
      return { changes: 1, lastInsertRowId: 1 };
    }),
    withTransactionAsync: jest.fn(async (task: () => Promise<void>) => task()),
  };
  return { db: db as unknown as SQLiteDatabase, inserted };
}

describe('Split 2.0 database settlement service', () => {
  it('includes confirmed repayments in the event ledger query and reduces outstanding balances', async () => {
    const { db } = createDb({
      settlements: [{ from_participant_id: 'debtor', to_participant_id: 'payer', amount_minor: 400 }],
    });

    const ledger = await getEventLedger(db, 'event-1');

    expect(ledger.balances.map(({ participantId, netMinor }) => ({ participantId, netMinor }))).toEqual([
      { participantId: 'payer', netMinor: 600 },
      { participantId: 'debtor', netMinor: -600 },
    ]);
    expect(ledger.suggestedSettlements).toEqual([
      { fromParticipantId: 'debtor', toParticipantId: 'payer', amountMinor: 600 },
    ]);
    expect(db.getAllAsync).toHaveBeenCalledWith(
      expect.stringContaining("status='confirmed'"),
      'event-1',
    );
  });

  it('records a valid repayment and writes an audit entry in the same transaction', async () => {
    const { db, inserted } = createDb();

    await expect(recordEventSettlement(db, {
      eventId: 'event-1',
      fromParticipantId: 'debtor',
      toParticipantId: 'payer',
      amountMinor: 400,
      paidAt: '2026-12-30T10:00:00.000Z',
      paymentMethod: 'UPI',
      notes: 'First instalment',
    })).resolves.toBe('test-uuid');

    expect(db.withTransactionAsync).toHaveBeenCalledTimes(1);
    expect(inserted.some(({ sql }) => sql.includes('INSERT INTO split_event_settlements'))).toBe(true);
    expect(inserted.some(({ sql }) => sql.includes('INSERT INTO split_event_audit'))).toBe(true);
    expect(inserted.some(({ sql }) => sql.includes('UPDATE split_events SET updated_at'))).toBe(true);
  });

  it('rejects an overpayment without inserting a settlement or audit record', async () => {
    const { db, inserted } = createDb();

    await expect(recordEventSettlement(db, {
      eventId: 'event-1',
      fromParticipantId: 'debtor',
      toParticipantId: 'payer',
      amountMinor: 1001,
      paidAt: '2026-12-30T10:00:00.000Z',
    })).rejects.toThrow('Repayment exceeds the outstanding amount between these participants.');

    expect(inserted).toHaveLength(0);
  });

  it('rejects participants who do not belong to the event before writing', async () => {
    const { db, inserted } = createDb();

    await expect(recordEventSettlement(db, {
      eventId: 'event-1',
      fromParticipantId: 'outsider',
      toParticipantId: 'payer',
      amountMinor: 100,
      paidAt: '2026-12-30T10:00:00.000Z',
    })).rejects.toThrow('Both participants must belong to this event.');

    expect(inserted).toHaveLength(0);
  });

  it('does not accept repayments for archived events', async () => {
    const { db, inserted } = createDb({ eventStatus: 'archived' });

    await expect(recordEventSettlement(db, {
      eventId: 'event-1',
      fromParticipantId: 'debtor',
      toParticipantId: 'payer',
      amountMinor: 100,
      paidAt: '2026-12-30T10:00:00.000Z',
    })).rejects.toThrow('This event cannot accept repayments.');

    expect(db.withTransactionAsync).not.toHaveBeenCalled();
    expect(inserted).toHaveLength(0);
  });
});
