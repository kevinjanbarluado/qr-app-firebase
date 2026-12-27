export const AGE_GROUPS = [
  { code: '0-17', label: 'Under 18', from: 0 },
  { code: '18-24', label: '18 to 24', from: 18 },
  { code: '25-34', label: '25 to 34', from: 25 },
  { code: '35-44', label: '35 to 44', from: 35 },
  { code: '45-54', label: '45 to 54', from: 45 },
  { code: '55-64', label: '55 to 64', from: 55 },
  { code: '65+', label: '65 and over', from: 65 },
] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number]['code'];

/** Age in whole years for a YYYY-MM-DD date of birth. */
export function ageOn(dob: string | null, today: Date): number | null {
  const match = dob?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const hadBirthday = today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day);
  const age = today.getFullYear() - year - (hadBirthday ? 0 : 1);
  return age < 0 ? null : age;
}

export function ageGroupOf(dob: string | null, today: Date): AgeGroup | null {
  const age = ageOn(dob, today);
  return age === null ? null : (AGE_GROUPS.findLast(({ from }) => age >= from)?.code ?? null);
}
