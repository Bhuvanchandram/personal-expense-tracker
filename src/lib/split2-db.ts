import * as Crypto from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';
import {
  calculateBalances,
  simplifySettlements,
  type Allocation,
  type ExpenseForLedger,
} from './split2';

export type EventStatus = 'active' | 'completed' | 'settled' | 'archived';
export type EventParticipant = {
  id: string;
  event_id: string;
  name: string;
  is_organiser: number;
  is_active: number;
};
const uuid = () => Crypto.randomUUID();
const timestamp = () => new Date().toISOString();

async function writeAudit(
  db: SQLiteDatabase,
  eventId: string,
  action: string,
  entityType: string,
  entityId: string,
  before?: unknown,
  after?: unknown,
) {
  await db.runAsync(
    'INSERT INTO split_event_audit(id,event_id,action,entity_type,entity_id,before_json,after_json,created_at) VALUES(?,?,?,?,?,?,?,?)',
    uuid(),
    eventId,
    action,
    entityType,
    entityId,
    before === undefined ? null : JSON.stringify(before),
    after === undefined ? null : JSON.stringify(after),
    timestamp(),
  );
}
export async function createSplitEvent(
  db: SQLiteDatabase,
  input: {
    title: string;
    currency: string;
    organiserName: string;
    participantNames: string[];
    startsOn?: string;
    endsOn?: string;
    notes?: string;
  },
) {
  const title = input.title.trim(),
    names = [input.organiserName, ...input.participantNames].map((n) =>
      n.trim(),
    );
  if (!title) throw new Error('Enter an event name.');
  if (!input.currency.trim()) throw new Error('Choose an event currency.');
  if (names.length < 2) throw new Error('Add at least one other participant.');
  if (names.some((n) => !n))
    throw new Error('Participant names cannot be empty.');
  if (new Set(names.map((n) => n.toLocaleLowerCase())).size !== names.length)
    throw new Error('Participant names must be unique within an event.');
  if (input.startsOn && input.endsOn && input.endsOn < input.startsOn)
    throw new Error('The event end date cannot be before its start date.');
  const eventId = uuid(),
    now = timestamp();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "INSERT INTO split_events(id,title,currency,status,starts_on,ends_on,notes,created_at,updated_at) VALUES(?,?,?,'active',?,?,?,?,?)",
      eventId,
      title,
      input.currency,
      input.startsOn ?? null,
      input.endsOn ?? null,
      input.notes?.trim() ?? '',
      now,
      now,
    );
    for (let i = 0; i < names.length; i++)
      await db.runAsync(
        'INSERT INTO split_event_participants(id,event_id,name,is_organiser,is_active,created_at,updated_at) VALUES(?,?,?, ?,1,?,?)',
        uuid(),
        eventId,
        names[i],
        i === 0 ? 1 : 0,
        now,
        now,
      );
    await writeAudit(
      db,
      eventId,
      'event.created',
      'event',
      eventId,
      undefined,
      { title, currency: input.currency, participantNames: names },
    );
  });
  return eventId;
}
export async function listSplitEvents(
  db: SQLiteDatabase,
  status?: EventStatus,
) {
  return status
    ? db.getAllAsync(
        'SELECT * FROM split_events WHERE status=? ORDER BY updated_at DESC',
        status,
      )
    : db.getAllAsync('SELECT * FROM split_events ORDER BY updated_at DESC');
}
export async function getSplitEvent(db: SQLiteDatabase, eventId: string) {
  return db.getFirstAsync<{
    id: string;
    title: string;
    currency: string;
    status: EventStatus;
  }>('SELECT * FROM split_events WHERE id=?', eventId);
}
export async function listEventParticipants(
  db: SQLiteDatabase,
  eventId: string,
) {
  return db.getAllAsync<EventParticipant>(
    'SELECT * FROM split_event_participants WHERE event_id=? ORDER BY is_organiser DESC,name COLLATE NOCASE',
    eventId,
  );
}
export async function addEventParticipant(
  db: SQLiteDatabase,
  eventId: string,
  rawName: string,
) {
  const name = rawName.trim();
  if (!name) throw new Error('Enter a participant name.');
  const event = await getSplitEvent(db, eventId);
  if (!event || event.status === 'archived')
    throw new Error('This event cannot be changed.');
  const existing = await db.getFirstAsync(
    'SELECT id FROM split_event_participants WHERE event_id=? AND name=? COLLATE NOCASE',
    eventId,
    name,
  );
  if (existing) throw new Error('That participant is already in this event.');
  const participantId = uuid(),
    now = timestamp();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO split_event_participants(id,event_id,name,is_organiser,is_active,created_at,updated_at) VALUES(?,?,?,0,1,?,?)',
      participantId,
      eventId,
      name,
      now,
      now,
    );
    await db.runAsync(
      'UPDATE split_events SET updated_at=? WHERE id=?',
      now,
      eventId,
    );
    await writeAudit(
      db,
      eventId,
      'participant.created',
      'participant',
      participantId,
      undefined,
      { name },
    );
  });
  return participantId;
}
export type EventExpenseInput = {
  title: string;
  amountMinor: number;
  currency: string;
  payerId: string;
  categoryId?: string | null;
  splitMethod: 'equal' | 'custom' | 'exact' | 'percentage';
  occurredAt: string;
  notes?: string;
  allocations: Allocation[];
};
export async function addEventExpense(
  db: SQLiteDatabase,
  eventId: string,
  input: EventExpenseInput,
) {
  const title = input.title.trim();
  if (!title) throw new Error('Enter an expense description.');
  if (!Number.isSafeInteger(input.amountMinor) || input.amountMinor <= 0)
    throw new Error('Enter a valid expense amount.');
  if (!input.occurredAt) throw new Error('Expense date is required.');
  if (
    !input.allocations.length ||
    new Set(input.allocations.map((a) => a.participantId)).size !==
      input.allocations.length
  )
    throw new Error('Choose each participant only once.');
  if (
    input.allocations.some(
      (a) => !Number.isSafeInteger(a.shareMinor) || a.shareMinor < 0,
    ) ||
    input.allocations.reduce((s, a) => s + a.shareMinor, 0) !==
      input.amountMinor
  )
    throw new Error('Expense shares must add up exactly to the total.');
  const event = await getSplitEvent(db, eventId);
  if (!event || event.status !== 'active')
    throw new Error('Only active events can accept expenses.');
  if (event.currency !== input.currency)
    throw new Error('Expense currency must match the event currency.');
  const people = await listEventParticipants(db, eventId),
    active = new Set(people.filter((p) => p.is_active).map((p) => p.id));
  if (
    !active.has(input.payerId) ||
    input.allocations.some((a) => !active.has(a.participantId))
  )
    throw new Error(
      'Payer and expense participants must be active event members.',
    );
  const expenseId = uuid(),
    now = timestamp(),
    snapshot = { ...input, title, notes: input.notes?.trim() ?? '' };
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'INSERT INTO split_event_expenses(id,event_id,title,amount_minor,currency,payer_id,category_id,split_method,occurred_at,notes,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)',
      expenseId,
      eventId,
      title,
      input.amountMinor,
      input.currency,
      input.payerId,
      input.categoryId ?? null,
      input.splitMethod,
      input.occurredAt,
      snapshot.notes,
      now,
      now,
    );
    for (const a of input.allocations)
      await db.runAsync(
        'INSERT INTO split_event_allocations(id,expense_id,participant_id,share_minor,share_percent,created_at) VALUES(?,?,?,?,?,?)',
        uuid(),
        expenseId,
        a.participantId,
        a.shareMinor,
        (a.shareMinor / input.amountMinor) * 100,
        now,
      );
    await db.runAsync(
      'UPDATE split_events SET updated_at=? WHERE id=?',
      now,
      eventId,
    );
    await writeAudit(
      db,
      eventId,
      'expense.created',
      'expense',
      expenseId,
      undefined,
      snapshot,
    );
  });
  return expenseId;
}
export async function listEventExpenses(db: SQLiteDatabase, eventId: string) {
  return db.getAllAsync(
    'SELECT e.*,p.name AS payer_name,c.name AS category_name FROM split_event_expenses e JOIN split_event_participants p ON p.id=e.payer_id LEFT JOIN split_event_categories c ON c.id=e.category_id WHERE e.event_id=? AND e.deleted_at IS NULL ORDER BY e.occurred_at DESC,e.created_at DESC',
    eventId,
  );
}
export async function getEventLedger(db: SQLiteDatabase, eventId: string) {
  const people = await listEventParticipants(db, eventId);
  const rows = await db.getAllAsync<{
    payer_id: string;
    amount_minor: number;
    allocations_json: string;
  }>(
    `SELECT e.payer_id,e.amount_minor,(SELECT json_group_array(json_object('participantId',a.participant_id,'shareMinor',a.share_minor)) FROM split_event_allocations a WHERE a.expense_id=e.id) AS allocations_json FROM split_event_expenses e WHERE e.event_id=? AND e.deleted_at IS NULL`,
    eventId,
  );
  const expenses: ExpenseForLedger[] = rows.map((r) => ({
    payerId: r.payer_id,
    totalMinor: r.amount_minor,
    allocations: JSON.parse(r.allocations_json || '[]') as Allocation[],
  }));
  const balances = calculateBalances(
    people.map((p) => p.id),
    expenses,
  );
  return {
    balances: balances.map((b) => ({
      ...b,
      name: people.find((p) => p.id === b.participantId)?.name ?? 'Unknown',
    })),
    suggestedSettlements: simplifySettlements(balances),
  };
}
export async function recordEventSettlement(
  db: SQLiteDatabase,
  input: {
    eventId: string;
    fromParticipantId: string;
    toParticipantId: string;
    amountMinor: number;
    paidAt: string;
    paymentMethod?: string;
    notes?: string;
  },
) {
  if (!Number.isSafeInteger(input.amountMinor) || input.amountMinor <= 0)
    throw new Error('Enter a valid repayment amount.');
  if (input.fromParticipantId === input.toParticipantId)
    throw new Error('A participant cannot repay themselves.');
  if (!input.paidAt) throw new Error('Repayment date is required.');
  const event = await getSplitEvent(db, input.eventId);
  if (!event || event.status === 'archived')
    throw new Error('This event cannot accept repayments.');
  const people = await listEventParticipants(db, input.eventId),
    ids = new Set(people.map((p) => p.id));
  if (!ids.has(input.fromParticipantId) || !ids.has(input.toParticipantId))
    throw new Error('Both participants must belong to this event.');
  const settlementId = uuid(),
    now = timestamp();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "INSERT INTO split_event_settlements(id,event_id,from_participant_id,to_participant_id,amount_minor,paid_at,payment_method,notes,status,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?, 'confirmed',?,?)",
      settlementId,
      input.eventId,
      input.fromParticipantId,
      input.toParticipantId,
      input.amountMinor,
      input.paidAt,
      input.paymentMethod?.trim() ?? '',
      input.notes?.trim() ?? '',
      now,
      now,
    );
    await writeAudit(
      db,
      input.eventId,
      'settlement.recorded',
      'settlement',
      settlementId,
      undefined,
      input,
    );
    await db.runAsync(
      'UPDATE split_events SET updated_at=? WHERE id=?',
      now,
      input.eventId,
    );
  });
  return settlementId;
}
export async function setSplitEventStatus(
  db: SQLiteDatabase,
  eventId: string,
  next: EventStatus,
) {
  const event = await getSplitEvent(db, eventId);
  if (!event) throw new Error('Event not found.');
  if (event.status === 'archived' && next !== 'active')
    throw new Error(
      'Archived events must be reopened before another status change.',
    );
  if (event.status === 'settled' && next === 'completed')
    throw new Error('Reopen the event before changing its settlement status.');
  const now = timestamp();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      "UPDATE split_events SET status=?,updated_at=?,completed_at=CASE WHEN ?='completed' THEN ? ELSE completed_at END,settled_at=CASE WHEN ?='settled' THEN ? ELSE settled_at END,archived_at=CASE WHEN ?='archived' THEN ? ELSE archived_at END WHERE id=?",
      next,
      now,
      next,
      now,
      next,
      now,
      next,
      now,
      eventId,
    );
    await writeAudit(
      db,
      eventId,
      'event.' + next,
      'event',
      eventId,
      { status: event.status },
      { status: next },
    );
  });
}
export async function getEventAudit(db: SQLiteDatabase, eventId: string) {
  return db.getAllAsync(
    'SELECT * FROM split_event_audit WHERE event_id=? ORDER BY created_at DESC',
    eventId,
  );
}
