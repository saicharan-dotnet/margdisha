// Records the voices for the AP district court Shorts (English and Telugu) with the lively Shorts voice
// (Gemini expressive female voice "Kore", falling back to Chirp3 Kore). Usage: node record.mjs <out dir>
// Writes <out>/<id>/<lang>/seg-N.wav for districts.cjs.
import { readFileSync } from 'node:fs';
import { record } from '../lively/voice.mjs';

const data = JSON.parse(readFileSync(new URL('./shorts.json', import.meta.url), 'utf8'));
const out = process.argv[2] || 'aphc-voice';
const VOICE = {
  en: { languageCode: 'en-IN', voices: ['en-IN-Chirp3-HD-Kore', 'en-IN-Neural2-A'] },
  te: { languageCode: 'te-IN', voices: ['te-IN-Chirp3-HD-Kore', 'te-IN-Standard-A'] },
};
for (const s of data.shorts) for (const lang of ['en', 'te']) {
  console.log(`${s.id} ${lang}:`);
  await record({ ...VOICE[lang], segments: s[lang].segments, emotion: true }, `${out}/${s.id}/${lang}`);
}
