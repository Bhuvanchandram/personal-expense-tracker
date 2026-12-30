export type SplitMethod = 'equal' | 'exact' | 'percentage' | 'custom';

export type AllocationInput = {
  participantId: string;
  amountMinor?: number;
  percentage?: number;
};

export type Allocation = {
  participantId: string;
  shareMinor: number;
};

export type ExpenseForLedger = {
  payerId: string;
  totalMinor: number;
  allocations: Allocation[];
};

export type Balance = {
  participantId: string;
  paidMinor: number;
  shareMinor: number;
  netMinor: number;
};

export type SettlementTransfer = {
  fromParticipantId: string;
  toParticipantId: string;
  amountMinor: number;
};

export type SettlementPayment = {
  fromParticipantId: string;
  toParticipantId: string;
  amountMinor: number;
};

function assertPositiveSafeInteger(value: number, label: string): void {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`${label} must be a positive safe integer in minor currency units.`);
  }
}

function assertValidAllocations(totalMinor: number, allocations: Allocation[]): void {
  assertPositiveSafeInteger(totalMinor, 'Expense total');
  if (allocations.length === 0) throw new Error('At least one participant is required.');
  const ids = new Set<string>();
  for (const allocation of allocations) {
    if (!allocation.participantId.trim()) throw new Error('Participant IDs cannot be empty.');
    if (ids.has(allocation.participantId)) throw new Error('A participant can only appear once per expense.');
    ids.add(allocation.participantId);
    if (!Number.isSafeInteger(allocation.shareMinor) || allocation.shareMinor < 0) {
      throw new Error('Participant shares must be non-negative integer minor units.');
    }
  }
  const allocated = allocations.reduce((sum, item) => sum + item.shareMinor, 0);
  if (allocated !== totalMinor) throw new Error('Participant shares must add up exactly to the expense total.');
}

/** Distributes every minor unit. Earlier participant IDs receive remainder units deterministically. */
export function allocateEqual(totalMinor: number, participantIds: string[]): Allocation[] {
  assertPositiveSafeInteger(totalMinor, 'Expense total');
  if (participantIds.length === 0) throw new Error('At least one participant is required.');
  if (new Set(participantIds).size !== participantIds.length || participantIds.some((id) => !id.trim())) {
    throw new Error('Participant IDs must be non-empty and unique.');
  }
  const base = Math.floor(totalMinor / participantIds.length);
  let remainder = totalMinor - base * participantIds.length;
  return participantIds.map((participantId) => {
    const shareMinor = base + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder -= 1;
    return { participantId, shareMinor };
  });
}

/** Largest-remainder allocation. Percentages must total exactly 100 within 1e-8. */
export function allocateByPercentage(totalMinor: number, entries: AllocationInput[]): Allocation[] {
  assertPositiveSafeInteger(totalMinor, 'Expense total');
  if (entries.length === 0) throw new Error('At least one participant is required.');
  const ids = entries.map((entry) => entry.participantId);
  if (new Set(ids).size !== ids.length || ids.some((id) => !id.trim())) {
    throw new Error('Participant IDs must be non-empty and unique.');
  }
  const percentages = entries.map((entry) => entry.percentage ?? 0);
  if (percentages.some((value) => !Number.isFinite(value) || value < 0)) {
    throw new Error('Percentages must be finite and non-negative.');
  }
  const totalPercent = percentages.reduce((sum, value) => sum + value, 0);
  if (Math.abs(totalPercent - 100) > 1e-8) throw new Error('Percentages must add up to 100.');
  const raw = percentages.map((percentage) => (totalMinor * percentage) / 100);
  const floors = raw.map(Math.floor);
  let remaining = totalMinor - floors.reduce((sum, value) => sum + value, 0);
  const order = raw.map((value, index) => ({ index, fraction: value - floors[index] }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (let index = 0; index < remaining; index += 1) floors[order[index].index] += 1;
  return entries.map((entry, index) => ({ participantId: entry.participantId, shareMinor: floors[index] }));
}

export function allocateExact(totalMinor: number, entries: AllocationInput[]): Allocation[] {
  const allocations = entries.map((entry) => ({ participantId: entry.participantId, shareMinor: entry.amountMinor ?? -1 }));
  assertValidAllocations(totalMinor, allocations);
  return allocations;
}

export function calculateBalances(
  participantIds: string[],
  expenses: ExpenseForLedger[],
  settlements: SettlementPayment[] = [],
): Balance[] {
  if (new Set(participantIds).size !== participantIds.length || participantIds.some((id) => !id.trim())) {
    throw new Error('Participant IDs must be non-empty and unique.');
  }
  const balances = new Map<string, { paidMinor: number; shareMinor: number }>();
  participantIds.forEach((id) => balances.set(id, { paidMinor: 0, shareMinor: 0 }));
  for (const expense of expenses) {
    assertValidAllocations(expense.totalMinor, expense.allocations);
    if (!balances.has(expense.payerId)) throw new Error('Expense payer must belong to the event.');
    balances.get(expense.payerId)!.paidMinor += expense.totalMinor;
    for (const allocation of expense.allocations) {
      const balance = balances.get(allocation.participantId);
      if (!balance) throw new Error('Expense allocation references an unknown participant.');
      balance.shareMinor += allocation.shareMinor;
    }
  }
  const net = new Map(participantIds.map((id) => {
    const balance = balances.get(id)!;
    return [id, balance.paidMinor - balance.shareMinor] as const;
  }));
  for (const settlement of settlements) {
    if (!Number.isSafeInteger(settlement.amountMinor) || settlement.amountMinor <= 0) {
      throw new Error('Settlement amounts must be positive safe integers in minor units.');
    }
    if (settlement.fromParticipantId === settlement.toParticipantId) throw new Error('A participant cannot repay themselves.');
    const fromBalance = net.get(settlement.fromParticipantId);
    const toBalance = net.get(settlement.toParticipantId);
    if (fromBalance === undefined || toBalance === undefined) throw new Error('Settlement participants must belong to the event.');
    if (fromBalance >= 0 || toBalance <= 0) throw new Error('Repayment must go from a participant who owes money to one who is owed money.');
    if (settlement.amountMinor > Math.min(-fromBalance, toBalance)) throw new Error('Repayment exceeds the outstanding amount between these participants.');
    net.set(settlement.fromParticipantId, fromBalance + settlement.amountMinor);
    net.set(settlement.toParticipantId, toBalance - settlement.amountMinor);
  }
  return participantIds.map((participantId) => {
    const balance = balances.get(participantId)!;
    return { participantId, ...balance, netMinor: net.get(participantId)! };
  });
}

/** Produces a deterministic, minimum-practical greedy settlement plan from net balances. */
export function simplifySettlements(balances: Balance[]): SettlementTransfer[] {
  const ids = new Set<string>();
  for (const balance of balances) {
    if (ids.has(balance.participantId)) throw new Error('Balances contain duplicate participants.');
    ids.add(balance.participantId);
    if (!Number.isSafeInteger(balance.netMinor)) throw new Error('Balances must use integer minor units.');
  }
  const netTotal = balances.reduce((sum, balance) => sum + balance.netMinor, 0);
  if (netTotal !== 0) throw new Error('Net balances must sum to zero before settlement.');
  const creditors = balances.filter((item) => item.netMinor > 0)
    .map((item) => ({ id: item.participantId, remaining: item.netMinor }))
    .sort((a, b) => b.remaining - a.remaining || a.id.localeCompare(b.id));
  const debtors = balances.filter((item) => item.netMinor < 0)
    .map((item) => ({ id: item.participantId, remaining: -item.netMinor }))
    .sort((a, b) => b.remaining - a.remaining || a.id.localeCompare(b.id));
  const transfers: SettlementTransfer[] = [];
  let debtorIndex = 0;
  let creditorIndex = 0;
  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amountMinor = Math.min(debtor.remaining, creditor.remaining);
    if (amountMinor > 0) transfers.push({ fromParticipantId: debtor.id, toParticipantId: creditor.id, amountMinor });
    debtor.remaining -= amountMinor;
    creditor.remaining -= amountMinor;
    if (debtor.remaining === 0) debtorIndex += 1;
    if (creditor.remaining === 0) creditorIndex += 1;
  }
  return transfers;
}
