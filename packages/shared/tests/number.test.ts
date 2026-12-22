import { describe, expect, it } from 'vitest';
import { clampPage, formatCompactNumber } from '../src';

describe('number utils', () => {
  it('clamps page into a valid range', () => {
    expect(clampPage(0, 100, 10)).toBe(1);
    expect(clampPage(20, 100, 10)).toBe(10);
    expect(clampPage(3, 0, 10)).toBe(1);
  });

  it('formats large numbers with compact notation', () => {
    expect(formatCompactNumber(12000)).toBe('1.2万');
  });
});
