import { describe, expect, it } from 'vitest';
import { ageGroupOf, ageOn } from './age';

const today = new Date(2026, 5, 15);

describe('ageOn', () => {
  it('counts a birthday only once it has arrived', () => {
    expect(ageOn('2000-06-15', today)).toBe(26);
    expect(ageOn('2000-06-16', today)).toBe(25);
  });

  it('returns null for missing, malformed and future dates', () => {
    expect(ageOn(null, today)).toBeNull();
    expect(ageOn('15/06/2000', today)).toBeNull();
    expect(ageOn('2030-01-01', today)).toBeNull();
  });
});

describe('ageGroupOf', () => {
  it('places ages on both sides of each boundary', () => {
    expect(ageGroupOf('2008-06-16', today)).toBe('0-17');
    expect(ageGroupOf('2008-06-15', today)).toBe('18-24');
    expect(ageGroupOf('1961-06-15', today)).toBe('65+');
    expect(ageGroupOf(null, today)).toBeNull();
  });
});
