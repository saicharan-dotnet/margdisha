// Records one voice file per segment of a lively Short script, so each scene starts exactly when its words do.
// Usage: GOOGLE_TTS_API_KEY=... node scripts/shorts/lively/voice.mjs <script.json> <outdir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [file, out] = process.argv.slice(2);
const VOICE = process.env.VOICE || 'en-IN-Chirp3-HD-Kore';
const job = JSON.parse(readFileSync(file, 'utf8'));
mkdirSync(out, { recursive: true });
for (const [i, s] of job.segments.entries()) {
  const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${process.env.GOOGLE_TTS_API_KEY}`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ input: { text: s.text }, voice: { languageCode: 'en-IN', name: VOICE }, audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000 } }) });
  const j = await res.json();
  if (!j.audioContent) throw new Error(`segment ${i}: ${res.status} ${JSON.stringify(j.error?.message ?? '')}`);
  writeFileSync(`${out}/seg-${i}.wav`, Buffer.from(j.audioContent, 'base64'));
  console.log(`seg-${i}.wav  ${s.text}`);
}
