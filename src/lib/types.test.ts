import { parseAmount, formatMoney } from './types';
describe('amount parsing', () => {
  it('parses decimal currency amounts into minor units', () =>
    expect(parseAmount('12.50')).toBe(1250));
  it('rejects zero, negative and malformed values', () => {
    expect(parseAmount('0')).toBeNull();
    expect(parseAmount('-1')).toBeNull();
    expect(parseAmount('1.999')).toBeNull();
  });
  it('formats minor units', () =>
    expect(formatMoney(1250, 'INR')).toContain('12.50'));
});
