import { isRegion, type RegionCode } from './regions';

export const GENDERS = [
  { code: 'woman', label: 'Woman' },
  { code: 'man', label: 'Man' },
  { code: 'other', label: 'Another gender' },
] as const;

export type Gender = (typeof GENDERS)[number]['code'];

export type Profile = {
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  dob: string | null;
  photo: string | null;
  gender: Gender | null;
  region: RegionCode | null;
};

export type Member = Profile & { id: string; createdAt: Date | null };

const text = (...values: unknown[]) => values.find((value): value is string => typeof value === 'string') ?? '';

export const toDate = (value: unknown): Date | null => (value as { toDate?: () => Date } | null | undefined)?.toDate?.() ?? null;

/** Reads a stored profile. The oldest ones use camelCase names and have no region or gender. */
export function memberFromDoc(id: string, data: Record<string, unknown>): Member {
  return {
    id,
    firstName: text(data.first_name, data.firstName),
    middleName: text(data.middle_name, data.middleName),
    lastName: text(data.last_name, data.lastName),
    email: text(data.email),
    phone: text(data.phone_number, data.phoneNumber),
    address: text(data.address),
    dob: text(data.dob) || null,
    photo: text(data.photo) || null,
    gender: GENDERS.find(({ code }) => code === data.gender)?.code ?? null,
    region: isRegion(data.region) ? data.region : null,
    createdAt: toDate(data.createdAt),
  };
}

export const profileToDoc = (profile: Profile) => ({
  first_name: profile.firstName.trim(),
  middle_name: profile.middleName.trim() || null,
  last_name: profile.lastName.trim(),
  email: profile.email,
  phone_number: profile.phone.trim(),
  address: profile.address.trim(),
  dob: profile.dob,
  photo: profile.photo,
  gender: profile.gender,
  region: profile.region,
});

/** Region is left out on purpose: people who joined before it existed keep their card. */
export const isComplete = (member: Member | null) =>
  Boolean(member?.firstName && member.lastName && member.phone && member.address && member.dob);

export const fullName = ({ firstName, lastName }: Pick<Profile, 'firstName' | 'lastName'>) => `${firstName} ${lastName}`.trim() || 'Member';

export const trustedPhoto = (url: string | null) => (url && /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//.test(url) ? url : null);
