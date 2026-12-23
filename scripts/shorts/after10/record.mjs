// Records the voices for the "After 10th in the AI era" Short (English and Telugu) with the lively Shorts voice
// (Gemini expressive female voice "Kore", falling back to Chirp3 Kore). Usage: node record.mjs <out dir>
// Writes <out>/en/seg-N.wav and <out>/te/seg-N.wav for after10.cjs.
import { readFileSync } from 'node:fs';
import { record } from '../lively/voice.mjs';

const data = JSON.parse(readFileSync(new URL('./short.json', import.meta.url), 'utf8'));
const out = process.argv[2] || 'after10-voice';
for (const lang of ['en', 'te']) {
  console.log(`${lang}:`);
  await record({ ...data[lang], emotion: true }, `${out}/${lang}`);
}
