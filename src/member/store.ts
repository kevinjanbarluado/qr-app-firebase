import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db, MEMBERS } from '../shared/firebase';
import { memberFromDoc, profileToDoc, type Profile } from '../shared/profile';

export async function loadProfile(uid: string) {
  const snapshot = await getDoc(doc(db, MEMBERS, uid));
  return snapshot.exists() ? memberFromDoc(uid, snapshot.data()) : null;
}

export async function saveProfile(uid: string, profile: Profile, isNew: boolean) {
  const ref = doc(db, MEMBERS, uid);
  const data = { ...profileToDoc(profile), updatedAt: serverTimestamp() };
  await (isNew ? setDoc(ref, { ...data, createdAt: serverTimestamp() }) : updateDoc(ref, data));
}

/** Earlier versions kept QR images with the member's name and email in this browser. */
export function clearOldCodes() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('qrapp:')) localStorage.removeItem(key);
  }
}
