import { AGE_GROUPS, ageGroupOf, type AgeGroup } from '../shared/age';
import { GENDERS, type Gender, type Member } from '../shared/profile';
import { REGIONS, type RegionCode } from '../shared/regions';

export type Scan = { id: string; memberId: string; region: RegionCode | null; scannedAt: Date };

/** "all" keeps everyone; "unset" keeps members who have not given that detail. */
type Choice<T> = T | 'all' | 'unset';
export type Filters = { region: Choice<RegionCode>; age: Choice<AgeGroup>; gender: Choice<Gender> };
export const NO_FILTERS: Filters = { region: 'all', age: 'all', gender: 'all' };

const matches = <T>(choice: Choice<T>, value: T | null) => choice === 'all' || choice === (value ?? 'unset');

const isUnfiltered = (filters: Filters) => Object.values(filters).every((choice) => choice === 'all');

export const filterMembers = (members: Member[], filters: Filters, today: Date) =>
  members.filter(
    (member) =>
      matches(filters.region, member.region) &&
      matches(filters.age, ageGroupOf(member.dob, today)) &&
      matches(filters.gender, member.gender),
  );

export function filterScans(scans: Scan[], members: Member[], filters: Filters, today: Date) {
  if (isUnfiltered(filters)) return scans;
  const ids = new Set(filterMembers(members, filters, today).map(({ id }) => id));
  return scans.filter(({ memberId }) => ids.has(memberId));
}

export type Row = { label: string; count: number };

function countBy<T>(members: Member[], options: { value: T; label: string }[], valueOf: (member: Member) => T | null): Row[] {
  const count = (value: T | null) => members.filter((member) => valueOf(member) === value).length;
  return [...options.map(({ value, label }) => ({ label, count: count(value) })), { label: 'Not set', count: count(null) }];
}

export function countByRegion(members: Member[]): Row[] {
  const rows = countBy(members, REGIONS.map(({ code, name }) => ({ value: code, label: name })), ({ region }) => region);
  const notSet = rows.pop()!;
  return [...rows.sort((a, b) => b.count - a.count), notSet];
}

export const countByAge = (members: Member[], today: Date) =>
  countBy<AgeGroup>(members, AGE_GROUPS.map(({ code, label }) => ({ value: code, label })), ({ dob }) => ageGroupOf(dob, today));

export const countByGender = (members: Member[]) =>
  countBy<Gender>(members, GENDERS.map(({ code, label }) => ({ value: code, label })), ({ gender }) => gender);

export const PERIODS = [
  { code: '30d', label: '30 days' },
  { code: '12w', label: '12 weeks' },
  { code: '12m', label: '12 months' },
] as const;

export type Period = (typeof PERIODS)[number]['code'];
export type Bucket = Row & { start: Date };

const dayMonth = new Intl.DateTimeFormat('en-PH', { day: 'numeric', month: 'short' });
const monthYear = new Intl.DateTimeFormat('en-PH', { month: 'short', year: 'numeric' });

/** Counts dates per day, week (from Monday) or month, for a period that ends today. */
export function countOverTime(dates: Date[], period: Period, today: Date): Bucket[] {
  const [year, month, day] = [today.getFullYear(), today.getMonth(), today.getDate()];
  const monday = day - ((today.getDay() + 6) % 7);
  const startOf = {
    '30d': (ago: number) => new Date(year, month, day - ago),
    '12w': (ago: number) => new Date(year, month, monday - ago * 7),
    '12m': (ago: number) => new Date(year, month - ago, 1),
  }[period];
  const length = period === '30d' ? 30 : 12;

  return Array.from({ length }, (_, i) => {
    const start = startOf(length - 1 - i);
    const end = startOf(length - 2 - i);
    const label =
      period === '12m' ? monthYear.format(start) : period === '12w' ? `Week of ${dayMonth.format(start)}` : dayMonth.format(start);
    return { start, label, count: dates.filter((date) => date >= start && date < end).length };
  });
}

/** The first round number at or above the largest count. Always even, so the halfway line is a whole number. */
export function axisTop(max: number) {
  const power = 10 ** Math.floor(Math.log10(Math.max(max, 1)));
  return [2, 4, 6, 8, 10].map((step) => step * power).find((top) => top >= max)!;
}
