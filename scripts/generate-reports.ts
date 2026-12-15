// Run by GitHub Actions. The repo is public, so never log names, emails, uids or report text.
import { readFileSync } from 'node:fs';
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, FieldValue, Timestamp } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { GoogleGenAI } from '@google/genai';
import { buildReportPrompt } from '../src/lib/reportPrompt';
import { computeProfileHash } from '../src/lib/utils';
import type { StudentProfile } from '../src/types';

const readJson = (path: string) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const env = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
};

const app = initializeApp({ credential: cert(JSON.parse(env('FIREBASE_SERVICE_ACCOUNT'))) });
const db = getFirestore(app, readJson('../firebase-applet-config.json').firestoreDatabaseId);
const ai = new GoogleGenAI({ apiKey: env('GEMINI_API_KEY') });
const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
const trends: Record<string, unknown> = readJson('../src/data/careerTrends.json');

async function sendReadyEmail(uid: string) {
  const { BREVO_API_KEY, BREVO_SENDER_EMAIL } = process.env;
  if (!BREVO_API_KEY || !BREVO_SENDER_EMAIL) return console.log('Email skipped: Brevo is not configured');
  const { email } = await getAuth(app).getUser(uid);
  if (!email) return;
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sender: { name: 'SERVE Margdarshak', email: BREVO_SENDER_EMAIL },
      to: [{ email }],
      subject: 'Your career assessment report is ready',
      htmlContent: '<p>Your report is ready.</p><p><a href="https://margdarshak.web.app/?report=1">View your report</a> (sign in with the same Google account).</p>',
    }),
  });
  if (!res.ok) console.log('Email failed with status', res.status);
}

const requests = await db.collection('reportRequests').where('status', 'in', ['pending', 'processing']).limit(10).get();
console.log('Requests waiting:', requests.size);

for (const request of requests.docs) {
  const uid = request.id;
  const last: Timestamp | undefined = request.get('lastGeneratedAt');
  if (last && Date.now() - last.toMillis() < 24 * 60 * 60 * 1000) {
    await request.ref.update({ status: 'limited' });
    continue;
  }
  try {
    await request.ref.update({ status: 'processing' });
    const profileRef = db.collection('profiles').doc(uid);
    const profile = (await profileRef.get()).data() as StudentProfile | undefined;
    if (!profile) throw new Error('NoProfile');

    profile.reportCareers = (profile.reportCareers || []).slice(0, 3);
    const notes = profile.reportCareers.filter(c => trends[c]).map(c => `${c}: ${JSON.stringify(trends[c])}`);
    const response = await ai.models.generateContent({
      model,
      contents: buildReportPrompt(profile, notes.join('\n')),
      config: { responseMimeType: 'application/json' },
    });
    const report = JSON.parse(response.text || '{}');
    if (!Array.isArray(report.slides) || report.slides.length === 0) throw new Error('BadResponse');

    await profileRef.update({
      lastGuidanceResult: report,
      lastReportAt: Date.now(),
      lastReportProfileHash: computeProfileHash(profile),
    });
    await request.ref.update({ status: 'done', lastGeneratedAt: FieldValue.serverTimestamp() });
  } catch (error: any) {
    console.log('Report failed:', error?.status || error?.name || 'Error');
    // Rate limit: leave it for the next run
    await request.ref.update({ status: error?.status === 429 ? 'pending' : 'failed' });
    if (error?.status === 429) break;
    continue;
  }
  await sendReadyEmail(uid).catch(() => console.log('Email failed'));
}
