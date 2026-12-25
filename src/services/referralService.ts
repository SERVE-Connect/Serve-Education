import { collection, doc, getDoc, setDoc, query, where, getCountFromServer, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const REF_KEY = 'serveRefUid';

/** Remember ?ref=<inviterUid> from the landing URL until the visitor signs in. */
export function captureReferral(): void {
  try {
    const ref = new URLSearchParams(window.location.search).get('ref');
    if (ref && /^[A-Za-z0-9]{10,40}$/.test(ref) && !localStorage.getItem(REF_KEY)) {
      localStorage.setItem(REF_KEY, ref);
    }
  } catch { /* storage unavailable */ }
}

/** After sign-in, record who invited this learner (once, never for self). */
export async function claimReferral(uid: string): Promise<void> {
  try {
    const ref = localStorage.getItem(REF_KEY);
    if (!ref) return;
    localStorage.removeItem(REF_KEY);
    if (ref === uid) return;
    const d = doc(db, 'referrals', uid);
    if ((await getDoc(d)).exists()) return;
    await setDoc(d, { inviterUid: ref, createdAt: serverTimestamp() });
  } catch (err) {
    console.warn('Referral claim failed:', err);
  }
}

export const inviteLink = (uid: string): string => `${window.location.origin}/?ref=${uid}`;

/** How many learners signed up through this learner's link. */
export async function getJoinedCount(uid: string): Promise<number> {
  const snap = await getCountFromServer(query(collection(db, 'referrals'), where('inviterUid', '==', uid)));
  return snap.data().count;
}
