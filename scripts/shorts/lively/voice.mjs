// Records one voice file per segment of a lively Short script, so each scene starts exactly when its words do.
// The script names its language and voices (the first voice that works is used).
// Usage: GOOGLE_TTS_API_KEY=... node scripts/shorts/lively/voice.mjs <script.json> <outdir>
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [file, out] = process.argv.slice(2);
const job = JSON.parse(readFileSync(file, 'utf8'));
const voices = job.voices || ['en-IN-Chirp3-HD-Kore'];
mkdirSync(out, { recursive: true });
async function speak(text) {
  for (const name of voices) {
    const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${process.env.GOOGLE_TTS_API_KEY}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: { text }, voice: { languageCode: job.languageCode || 'en-IN', name }, audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000 } }) });
    const j = await res.json();
    if (j.audioContent) return [name, Buffer.from(j.audioContent, 'base64')];
    console.log(`  ${name}: ${res.status} ${JSON.stringify(j.error?.message ?? '').slice(0, 160)}`);
  }
  throw new Error('no voice worked');
}
for (const [i, s] of job.segments.entries()) {
  const [name, wav] = await speak(s.text);
  writeFileSync(`${out}/seg-${i}.wav`, wav);
  console.log(`seg-${i}.wav (${name})  ${s.text}`);
}
