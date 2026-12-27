import { addDoc, collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, Timestamp, where } from 'firebase/firestore';
import { auth, db, MEMBERS } from '../shared/firebase';
import { memberFromDoc, toDate, type Member } from '../shared/profile';
import { isRegion, type RegionCode } from '../shared/regions';
import type { Scan } from './stats';

/** region is null for main admins, who see every region. */
export type Admin = { region: RegionCode | null };

export async function loadAdmin(uid: string): Promise<Admin | null> {
  const data = (await getDoc(doc(db, 'admins', uid))).data();
  if (data?.role === 'main') return { region: null };
  if (data?.role === 'regional' && isRegion(data.region)) return { region: data.region };
  return null;
}

export async function findMember(id: string) {
  const snapshot = await getDoc(doc(db, MEMBERS, id));
  return snapshot.exists() ? memberFromDoc(id, snapshot.data()) : null;
}

export async function recordScan({ id, region }: Member): Promise<Scan> {
  const scan = { memberId: id, region };
  const ref = await addDoc(collection(db, 'scans'), { ...scan, scannedAt: serverTimestamp(), scannedBy: auth.currentUser!.uid });
  return { id: ref.id, ...scan, scannedAt: new Date() };
}

/** Everything this admin may see: all their members, and the last 12 months of scans. */
export async function loadRecords({ region }: Admin) {
  const inRegion = region ? [where('region', '==', region)] : [];
  const now = new Date();
  const since = Timestamp.fromDate(new Date(now.getFullYear(), now.getMonth() - 11, 1));
  const [members, scans] = await Promise.all([
    getDocs(query(collection(db, MEMBERS), ...inRegion)),
    getDocs(query(collection(db, 'scans'), ...inRegion, where('scannedAt', '>=', since), orderBy('scannedAt'))),
  ]);
  return {
    members: members.docs.map((item) => memberFromDoc(item.id, item.data())),
    scans: scans.docs.map((item): Scan => {
      const data = item.data();
      return { id: item.id, memberId: data.memberId, region: data.region, scannedAt: toDate(data.scannedAt)! };
    }),
  };
}
