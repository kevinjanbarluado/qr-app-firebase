import { describe, expect, it } from 'vitest';
import { isComplete, memberFromDoc, profileToDoc, trustedPhoto } from './profile';

const stored = {
  first_name: 'Ada',
  middle_name: null,
  last_name: 'Reyes',
  email: 'ada@example.com',
  phone_number: '0917 555 0100',
  address: 'Cebu City',
  dob: '1990-12-10',
  photo: null,
  gender: 'woman',
  region: 'central-visayas',
};

describe('memberFromDoc', () => {
  it('reads a stored profile and its timestamps', () => {
    const created = new Date('2026-01-01T00:00:00Z');
    expect(memberFromDoc('uid-1', { ...stored, createdAt: { toDate: () => created } })).toEqual({
      id: 'uid-1',
      firstName: 'Ada',
      middleName: '',
      lastName: 'Reyes',
      email: 'ada@example.com',
      phone: '0917 555 0100',
      address: 'Cebu City',
      dob: '1990-12-10',
      photo: null,
      gender: 'woman',
      region: 'central-visayas',
      createdAt: created,
    });
  });

  it('reads older profiles that have no region, gender or dates', () => {
    const member = memberFromDoc('uid-1', { firstName: 'Ada', lastName: 'Reyes', phoneNumber: '1' });
    expect(member).toMatchObject({ firstName: 'Ada', lastName: 'Reyes', phone: '1', region: null, gender: null, createdAt: null });
  });

  it('ignores a region or gender it does not know', () => {
    expect(memberFromDoc('uid-1', { ...stored, region: 'atlantis', gender: 7 })).toMatchObject({ region: null, gender: null });
  });
});

describe('isComplete', () => {
  it('does not lock out members who joined before regions existed', () => {
    expect(isComplete(memberFromDoc('uid-1', { ...stored, region: undefined }))).toBe(true);
  });

  it('is false when a required detail is missing', () => {
    expect(isComplete(memberFromDoc('uid-1', { ...stored, dob: null }))).toBe(false);
    expect(isComplete(null)).toBe(false);
  });
});

it('profileToDoc trims text and stores empty optional fields as null', () => {
  const { id: _id, createdAt: _createdAt, ...profile } = memberFromDoc('uid-1', { ...stored, gender: null });
  expect(profileToDoc({ ...profile, firstName: ' Ada ', middleName: ' ' })).toEqual({ ...stored, gender: null });
});

it('trustedPhoto keeps only Google profile photos', () => {
  expect(trustedPhoto('https://lh3.googleusercontent.com/a/x=s96-c')).toBe('https://lh3.googleusercontent.com/a/x=s96-c');
  expect(trustedPhoto('https://evil.example/lh3.googleusercontent.com/')).toBeNull();
  expect(trustedPhoto(null)).toBeNull();
});
