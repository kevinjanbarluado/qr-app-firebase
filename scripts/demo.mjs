// Runs both sites against local emulators, filled with made-up members. Started by `npm run demo`.
import { spawn } from 'node:child_process';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, Timestamp, writeBatch } from 'firebase/firestore';

const projectId = 'demo-qr-app';
const password = 'demo-password';

// The same numbers every run, so screenshots stay comparable.
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = (list) => list[Math.floor(random() * list.length)];
const weighted = (weights) => {
  let roll = random() * Object.values(weights).reduce((a, b) => a + b);
  return Object.keys(weights).find((key) => (roll -= weights[key]) < 0);
};

const REGIONS = {
  'metro-manila': 14, calabarzon: 13, 'central-luzon': 11, 'central-visayas': 9, 'western-visayas': 6, davao: 6, bicol: 6,
  ilocos: 5, 'northern-mindanao': 5, soccsksargen: 4, 'negros-island': 4, 'eastern-visayas': 4, 'cagayan-valley': 3,
  'zamboanga-peninsula': 3, bangsamoro: 3, mimaropa: 3, caraga: 2, cordillera: 2, '': 7,
};
const WOMEN = ['Maria', 'Althea', 'Jasmine', 'Corazon', 'Liza', 'Rosario', 'Bea', 'Tala', 'Imelda', 'Joy'];
const MEN = ['Jose', 'Andres', 'Miguel', 'Ramon', 'Paolo', 'Emilio', 'Datu', 'Carlo', 'Rafael', 'Benjie'];
const SURNAMES = ['Santos', 'Reyes', 'Cruz', 'Bautista', 'Ocampo', 'Garcia', 'Mendoza', 'Torres', 'Villanueva', 'Ramos', 'Aquino', 'Dizon'];

const now = Date.now();
const DAY = 86_400_000;
const daysAgo = (days) => Timestamp.fromMillis(now - days * DAY);

const members = Array.from({ length: 420 }, (_, i) => {
  const gender = weighted({ woman: 52, man: 40, other: 2, '': 6 });
  const first = pick(gender === 'man' ? MEN : WOMEN);
  const last = pick(SURNAMES);
  const age = 16 + Math.floor(random() ** 1.6 * 58);
  return {
    id: `demo-member-${i}`,
    joined: Math.floor(random() ** 1.5 * 360),
    data: {
      first_name: first,
      middle_name: null,
      last_name: last,
      email: `${first}.${last}.${i}@example.com`.toLowerCase(),
      phone_number: `0900 000 ${String(i).padStart(4, '0')}`,
      address: 'Sample address',
      dob: `${new Date().getFullYear() - age}-${String(1 + Math.floor(random() * 12)).padStart(2, '0')}-15`,
      photo: null,
      gender: gender || null,
      region: weighted(REGIONS) || null,
    },
  };
});

const env = await initializeTestEnvironment({ projectId });
await env.withSecurityRulesDisabled(async (context) => {
  const db = context.firestore();
  const docs = [
    ['admins/main-admin', { role: 'main' }],
    ['admins/davao-admin', { role: 'regional', region: 'davao' }],
    ...members.map(({ id, joined, data }) => [`members/${id}`, { ...data, createdAt: daysAgo(joined), updatedAt: daysAgo(joined) }]),
    ...Array.from({ length: 1400 }, (_, i) => {
      const { id, joined, data } = pick(members);
      return [`scans/demo-scan-${i}`, { memberId: id, region: data.region, scannedAt: daysAgo(random() * joined), scannedBy: 'main-admin' }];
    }),
  ];
  for (let i = 0; i < docs.length; i += 400) {
    const batch = writeBatch(db);
    for (const [path, data] of docs.slice(i, i + 400)) batch.set(doc(db, path), data);
    await batch.commit();
  }
});
await env.cleanup();

for (const [localId, email] of [['main-admin', 'main@example.com'], ['davao-admin', 'davao@example.com']]) {
  const response = await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts`, {
    method: 'POST',
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: JSON.stringify({ localId, email, password }),
  });
  if (!response.ok) throw new Error(await response.text());
}

console.log(`
  Member site  http://localhost:5173  (sign in with any made-up Google account)
  Admin site   http://localhost:5174  main@example.com or davao@example.com, password "${password}"
`);

const sites = ['member', 'admin'].map((SITE) =>
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--mode', 'demo', '--logLevel', 'warn'], { stdio: 'inherit', env: { ...process.env, SITE } }),
);
const stop = () => sites.forEach((site) => site.kill());
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, stop);
for (const site of sites) site.on('exit', stop);
