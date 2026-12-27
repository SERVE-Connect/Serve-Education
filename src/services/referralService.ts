import { collection, doc, getDoc, setDoc, query, where, getCountFromServer, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const REF_KEY = 'serveRefUid';
const REF_SERIES_KEY = 'serveRefSeries';

/** Remember ?ref=<inviterUid>&series=<seriesId> from the landing URL until the visitor signs in. */
export function captureReferral(): void {
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    const series = params.get('series');
    if (ref && /^[A-Za-z0-9]{10,40}$/.test(ref) && !localStorage.getItem(REF_KEY)) {
      localStorage.setItem(REF_KEY, ref);
      if (series && /^[a-z0-9-]{3,80}$/i.test(series)) {
        localStorage.setItem(REF_SERIES_KEY, series);
      }
    }
  } catch { /* storage unavailable */ }
}

/** After sign-in, record who invited this learner (once per series, never for self). */
export async function claimReferral(uid: string): Promise<void> {
  try {
    const ref = localStorage.getItem(REF_KEY);
    if (!ref) return;
    const seriesId = localStorage.getItem(REF_SERIES_KEY) || '';
    localStorage.removeItem(REF_KEY);
    localStorage.removeItem(REF_SERIES_KEY);
    if (ref === uid) return;
    if (seriesId) {
      const scopedDoc = doc(db, 'referrals', `${uid}_${seriesId}`);
      if ((await getDoc(scopedDoc)).exists()) return;
      try {
        await setDoc(scopedDoc, { inviterUid: ref, invitedUid: uid, seriesId, createdAt: serverTimestamp() });
        return;
      } catch {
        // Fallback if updated firestore.rules aren't deployed yet
      }
    }
    const legacyDoc = doc(db, 'referrals', uid);
    if ((await getDoc(legacyDoc)).exists()) return;
    await setDoc(legacyDoc, { inviterUid: ref, createdAt: serverTimestamp() });
  } catch (err) {
    console.warn('Referral claim failed:', err);
  }
}

export const inviteLink = (uid: string, seriesId?: string): string =>
  `${window.location.origin}/?ref=${uid}${seriesId ? `&series=${encodeURIComponent(seriesId)}` : ''}`;

/** How many learners signed up through this learner's link for the given course/series. */
export async function getJoinedCount(uid: string, seriesId?: string): Promise<number> {
  const { getDocs } = await import('firebase/firestore');
  if (!seriesId) {
    const snap = await getCountFromServer(query(collection(db, 'referrals'), where('inviterUid', '==', uid)));
    return snap.data().count;
  }
  const snap = await getDocs(query(collection(db, 'referrals'), where('inviterUid', '==', uid)));
  let count = 0;
  snap.forEach(d => {
    const data = d.data() as { seriesId?: string };
    // Count matching series referrals, plus legacy untagged referrals on the flagship DS series
    if (data.seriesId === seriesId || (!data.seriesId && seriesId === 'series-ds-roadmap-2026')) {
      count++;
    }
  });
  return count;
}
