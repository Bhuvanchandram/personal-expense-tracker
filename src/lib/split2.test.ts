import {
  allocateByPercentage,
  allocateEqual,
  allocateExact,
  calculateBalances,
  simplifySettlements,
} from './split2';

describe('Split 2.0 allocation engine', () => {
  it('distributes remainder paise deterministically for equal splits', () => {
    expect(allocateEqual(100, ['a', 'b', 'c'])).toEqual([
      { participantId: 'a', shareMinor: 34 },
      { participantId: 'b', shareMinor: 33 },
      { participantId: 'c', shareMinor: 33 },
    ]);
  });

  it('allocates percentage shares using largest remainder and preserves total', () => {
    const result = allocateByPercentage(100, [
      { participantId: 'a', percentage: 33.33 },
      { participantId: 'b', percentage: 33.33 },
      { participantId: 'c', percentage: 33.34 },
    ]);
    expect(result.reduce((sum, item) => sum + item.shareMinor, 0)).toBe(100);
    expect(result).toEqual([
      { participantId: 'a', shareMinor: 33 },
      { participantId: 'b', shareMinor: 33 },
      { participantId: 'c', shareMinor: 34 },
    ]);
  });

  it('accepts exact allocations only when they sum to the bill', () => {
    expect(
      allocateExact(1000, [
        { participantId: 'a', amountMinor: 250 },
        { participantId: 'b', amountMinor: 750 },
      ]),
    ).toEqual([
      { participantId: 'a', shareMinor: 250 },
      { participantId: 'b', shareMinor: 750 },
    ]);
    expect(() =>
      allocateExact(1000, [
        { participantId: 'a', amountMinor: 200 },
        { participantId: 'b', amountMinor: 700 },
      ]),
    ).toThrow('Participant shares must add up exactly to the expense total.');
  });

  it('rejects percentages that do not total 100', () => {
    expect(() =>
      allocateByPercentage(100, [
        { participantId: 'a', percentage: 50 },
        { participantId: 'b', percentage: 40 },
      ]),
    ).toThrow('Percentages must add up to 100.');
  });

  it('allows the payer to be excluded from the participants sharing an expense', () => {
    const balances = calculateBalances(
      ['payer', 'guest'],
      [
        {
          payerId: 'payer',
          totalMinor: 1000,
          allocations: [{ participantId: 'guest', shareMinor: 1000 }],
        },
      ],
    );
    expect(balances).toEqual([
      {
        participantId: 'payer',
        paidMinor: 1000,
        shareMinor: 0,
        netMinor: 1000,
      },
      {
        participantId: 'guest',
        paidMinor: 0,
        shareMinor: 1000,
        netMinor: -1000,
      },
    ]);
  });

  it('creates a simplified settlement plan that preserves each net balance', () => {
    const balances = [
      { participantId: 'a', paidMinor: 500, shareMinor: 0, netMinor: 500 },
      { participantId: 'b', paidMinor: 0, shareMinor: 300, netMinor: -300 },
      { participantId: 'c', paidMinor: 0, shareMinor: 200, netMinor: -200 },
    ];
    const plan = simplifySettlements(balances);
    expect(plan).toEqual([
      { fromParticipantId: 'b', toParticipantId: 'a', amountMinor: 300 },
      { fromParticipantId: 'c', toParticipantId: 'a', amountMinor: 200 },
    ]);
  });

  it('rejects unbalanced settlement input', () => {
    expect(() =>
      simplifySettlements([
        { participantId: 'a', paidMinor: 100, shareMinor: 0, netMinor: 100 },
        { participantId: 'b', paidMinor: 0, shareMinor: 0, netMinor: -50 },
      ]),
    ).toThrow('Net balances must sum to zero before settlement.');
  });
});
