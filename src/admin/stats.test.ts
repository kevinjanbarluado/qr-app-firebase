import { describe, expect, it } from 'vitest';
import type { Member } from '../shared/profile';
import { axisTop, countByAge, countByGender, countByRegion, countOverTime, filterMembers, filterScans, NO_FILTERS, type Scan } from './stats';

const today = new Date(2026, 5, 17, 15); // a Wednesday

const member = (id: string, extra: Partial<Member> = {}): Member => ({
  id,
  firstName: 'Ada',
  middleName: '',
  lastName: 'Reyes',
  email: 'ada@example.com',
  phone: '1',
  address: 'x',
  dob: '1996-01-01',
  photo: null,
  gender: 'woman',
  region: 'bicol',
  createdAt: today,
  ...extra,
});

const members = [
  member('a'),
  member('b', { region: 'caraga', gender: 'man' }),
  member('c', { region: null, gender: null, dob: null }),
];

describe('filterMembers', () => {
  it('returns everyone when nothing is filtered', () => {
    expect(filterMembers(members, NO_FILTERS, today)).toHaveLength(3);
  });

  it('combines filters', () => {
    const ids = (filters: object) => filterMembers(members, { ...NO_FILTERS, ...filters }, today).map(({ id }) => id);
    expect(ids({ region: 'bicol', age: '25-34', gender: 'woman' })).toEqual(['a']);
    expect(ids({ region: 'bicol', gender: 'man' })).toEqual([]);
  });

  it('can pick out members with nothing set', () => {
    expect(filterMembers(members, { region: 'unset', age: 'unset', gender: 'unset' }, today).map(({ id }) => id)).toEqual(['c']);
  });
});

describe('filterScans', () => {
  const scan = (memberId: string): Scan => ({ id: memberId, memberId, region: null, scannedAt: today });

  it('keeps scans of the members that match', () => {
    expect(filterScans([scan('a'), scan('b')], members, { ...NO_FILTERS, gender: 'man' }, today)).toEqual([scan('b')]);
  });

  it('keeps scans of deleted members only when nothing is filtered', () => {
    expect(filterScans([scan('gone')], members, NO_FILTERS, today)).toHaveLength(1);
    expect(filterScans([scan('gone')], members, { ...NO_FILTERS, region: 'bicol' }, today)).toHaveLength(0);
  });
});

describe('counts', () => {
  it('ranks regions by size, keeps empty ones and puts "Not set" last', () => {
    const rows = countByRegion([...members, member('d', { region: 'caraga' })]);
    expect(rows).toHaveLength(19);
    expect(rows[0]).toEqual({ label: 'Caraga', count: 2 });
    expect(rows.at(-1)).toEqual({ label: 'Not set', count: 1 });
  });

  it('counts every member once by age and by gender', () => {
    const total = (rows: { count: number }[]) => rows.reduce((sum, { count }) => sum + count, 0);
    expect(total(countByAge(members, today))).toBe(3);
    expect(total(countByGender(members))).toBe(3);
  });
});

describe('countOverTime', () => {
  it('covers 30 days, 12 weeks or 12 months ending today', () => {
    expect(countOverTime([], '30d', today)).toHaveLength(30);
    expect(countOverTime([], '12w', today)).toHaveLength(12);
    expect(countOverTime([], '12m', today)).toHaveLength(12);
  });

  it('includes both edges and drops anything outside', () => {
    const dates = [today, new Date(2025, 6, 1, 0, 0), new Date(2025, 5, 30, 23, 59)];
    const counts = countOverTime(dates, '12m', today).map(({ count }) => count);
    expect(counts[0]).toBe(1);
    expect(counts.at(-1)).toBe(1);
    expect(counts.reduce((a, b) => a + b)).toBe(2);
  });

  it('starts weeks on Monday', () => {
    const weeks = countOverTime([new Date(2026, 5, 15), new Date(2026, 5, 14)], '12w', today);
    expect(weeks.at(-1)).toMatchObject({ start: new Date(2026, 5, 15), count: 1 });
    expect(weeks.at(-2)?.count).toBe(1);
  });

  it('handles month ends without skipping February', () => {
    const months = countOverTime([], '12m', new Date(2026, 2, 31)).map(({ start }) => start.getMonth());
    expect(months).toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1, 2]);
  });
});

it.each([[0, 2], [1, 2], [3, 4], [10, 20], [90, 100], [570, 600], [1401, 2000]])('axisTop(%i) is %i', (max, top) => {
  expect(axisTop(max)).toBe(top);
});
