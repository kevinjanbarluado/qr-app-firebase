import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment, type TokenOptions } from '@firebase/rules-unit-testing';
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, Timestamp, updateDoc, where,
} from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { REGIONS } from '../src/shared/regions';

let env: RulesTestEnvironment;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-qr-app',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

afterAll(() => env.cleanup());

const email = 'ada@example.com';
const signedIn = (uid: string, token: TokenOptions = { email, email_verified: true }) => env.authenticatedContext(uid, token).firestore();

const profile = (extra: object = {}) => ({
  first_name: 'Ada',
  middle_name: null,
  last_name: 'Reyes',
  email,
  phone_number: '0917 555 0100',
  address: 'Legazpi City',
  dob: '1990-12-10',
  photo: null,
  gender: null,
  region: 'bicol',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
  ...extra,
});

const scan = (scannedBy: string, extra: object = {}) => ({
  memberId: 'bicol-member', region: 'bicol', scannedAt: serverTimestamp(), scannedBy, ...extra,
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await Promise.all([
      setDoc(doc(db, 'admins/main'), { role: 'main' }),
      setDoc(doc(db, 'admins/bicol'), { role: 'regional', region: 'bicol' }),
      setDoc(doc(db, 'admins/broken'), { role: 'regional', region: null }),
      setDoc(doc(db, 'members/bicol-member'), profile()),
      setDoc(doc(db, 'members/caraga-member'), profile({ region: 'caraga' })),
      setDoc(doc(db, 'members/null-region'), profile({ region: null })),
      setDoc(doc(db, 'members/legacy'), { first_name: 'Old', createdAt: Timestamp.fromMillis(0) }),
      setDoc(doc(db, 'scans/caraga-scan'), scan('main', { region: 'caraga' })),
    ]);
  });
});

describe('members', () => {
  it('can create, read and update their own profile', async () => {
    const mine = doc(signedIn('ada'), 'members/ada');
    await assertSucceeds(getDoc(mine));
    await assertSucceeds(setDoc(mine, profile()));
    await assertSucceeds(updateDoc(mine, { address: 'Naga City', updatedAt: serverTimestamp() }));
  });

  it('can bring an older profile up to date', async () => {
    const { createdAt: _createdAt, ...changes } = profile();
    await assertSucceeds(updateDoc(doc(signedIn('legacy'), 'members/legacy'), changes));
  });

  it('can choose any region the app offers', async () => {
    const mine = doc(signedIn('ada'), 'members/ada');
    await assertSucceeds(setDoc(mine, profile()));
    for (const { code } of REGIONS) await assertSucceeds(updateDoc(mine, { region: code, updatedAt: serverTimestamp() }));
  });

  it('cannot read or change anyone else', async () => {
    const db = signedIn('ada');
    await assertFails(getDoc(doc(db, 'members/bicol-member')));
    await assertFails(getDocs(collection(db, 'members')));
    await assertFails(setDoc(doc(db, 'members/bicol-member'), profile()));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'members/bicol-member')));
  });

  it.each([
    ['another email', { email: 'someone@example.com' }],
    ['an unknown region', { region: 'atlantis' }],
    ['no region', { region: null }],
    ['an unknown gender', { gender: 'x' }],
    ['an unexpected field', { role: 'main' }],
    ['a photo from another site', { photo: 'https://evil.example/a.png' }],
    ['a malformed date of birth', { dob: '10/12/1990' }],
    ['a very long address', { address: 'x'.repeat(301) }],
    ['a backdated sign-up', { createdAt: Timestamp.fromMillis(0) }],
  ])('cannot save %s', async (_name, extra) => {
    await assertFails(setDoc(doc(signedIn('ada'), 'members/ada'), profile(extra)));
  });

  it('cannot save with an unverified email, or change the sign-up date', async () => {
    await assertFails(setDoc(doc(signedIn('ada', { email, email_verified: false }), 'members/ada'), profile()));
    await assertFails(updateDoc(doc(signedIn('bicol-member'), 'members/bicol-member'), { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  });
});

describe('admin list', () => {
  it('lets admins read only their own entry', async () => {
    await assertSucceeds(getDoc(doc(signedIn('bicol'), 'admins/bicol')));
    await assertFails(getDoc(doc(signedIn('bicol'), 'admins/main')));
  });

  it('cannot be changed from the app, even by a main admin', async () => {
    await assertFails(setDoc(doc(signedIn('ada'), 'admins/ada'), { role: 'main' }));
    await assertFails(updateDoc(doc(signedIn('bicol'), 'admins/bicol'), { role: 'main' }));
    await assertFails(setDoc(doc(signedIn('main'), 'admins/ada'), { role: 'main' }));
  });
});

describe('main admins', () => {
  it('see every member and scan, including members without a region', async () => {
    const db = signedIn('main');
    await assertSucceeds(getDocs(collection(db, 'members')));
    await assertSucceeds(getDocs(collection(db, 'scans')));
    await assertSucceeds(getDoc(doc(db, 'members/legacy')));
    await assertSucceeds(getDoc(doc(db, 'members/does-not-exist')));
  });

  it('cannot edit members', async () => {
    await assertFails(updateDoc(doc(signedIn('main'), 'members/bicol-member'), { address: 'x', updatedAt: serverTimestamp() }));
    await assertFails(deleteDoc(doc(signedIn('main'), 'members/bicol-member')));
  });
});

describe('regional admins', () => {
  it('see members and scans in their region', async () => {
    const db = signedIn('bicol');
    await assertSucceeds(getDoc(doc(db, 'members/bicol-member')));
    await assertSucceeds(getDocs(query(collection(db, 'members'), where('region', '==', 'bicol'))));
    await assertSucceeds(getDocs(query(collection(db, 'scans'), where('region', '==', 'bicol'))));
  });

  it('see nothing outside it', async () => {
    const db = signedIn('bicol');
    await assertFails(getDoc(doc(db, 'members/caraga-member')));
    await assertFails(getDoc(doc(db, 'members/null-region')));
    await assertFails(getDoc(doc(db, 'members/legacy')));
    await assertFails(getDocs(collection(db, 'members')));
    await assertFails(getDocs(query(collection(db, 'members'), where('region', '==', 'caraga'))));
    await assertFails(getDoc(doc(db, 'scans/caraga-scan')));
  });

  it('see nothing if their entry has no region', async () => {
    await assertFails(getDoc(doc(signedIn('broken'), 'members/null-region')));
  });
});

describe('scans', () => {
  it('are recorded by admins for regions they can see', async () => {
    await assertSucceeds(addDoc(collection(signedIn('main'), 'scans'), scan('main', { region: null })));
    await assertSucceeds(addDoc(collection(signedIn('bicol'), 'scans'), scan('bicol')));
    await assertFails(addDoc(collection(signedIn('bicol'), 'scans'), scan('bicol', { region: 'caraga' })));
    await assertFails(addDoc(collection(signedIn('ada'), 'scans'), scan('ada')));
  });

  it('cannot be forged, backdated, edited or deleted', async () => {
    const db = signedIn('main');
    await assertFails(addDoc(collection(db, 'scans'), scan('bicol')));
    await assertFails(addDoc(collection(db, 'scans'), scan('main', { scannedAt: Timestamp.fromMillis(0) })));
    await assertFails(addDoc(collection(db, 'scans'), scan('main', { note: 'x' })));
    await assertFails(updateDoc(doc(db, 'scans/caraga-scan'), { region: 'bicol' }));
    await assertFails(deleteDoc(doc(db, 'scans/caraga-scan')));
  });
});
