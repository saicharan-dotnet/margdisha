// Records the voices for the AP district court Shorts (English and Telugu) with the lively Shorts voice
// (Gemini expressive female voice "Kore", falling back to Chirp3 Kore). Usage: IDS=aphc-a,aphc-b node record.mjs <out dir>
// (IDS empty = all). Writes <out>/<id>/<lang>/seg-N.wav for districts.cjs.
import { createRequire } from 'node:module';
import { record } from '../lively/voice.mjs';

const { shorts } = createRequire(import.meta.url)('./all.cjs');
const out = process.argv[2] || 'aphc-voice';
const ids = (process.env.IDS || '').split(',').map((s) => s.trim()).filter(Boolean);
const VOICE = {
  en: { languageCode: 'en-IN', voices: ['en-IN-Chirp3-HD-Kore', 'en-IN-Neural2-A'] },
  te: { languageCode: 'te-IN', voices: ['te-IN-Chirp3-HD-Kore', 'te-IN-Standard-A'] },
};
for (const s of shorts.filter((x) => !ids.length || ids.includes(x.id))) for (const lang of ['en', 'te']) {
  console.log(`${s.id} ${lang}:`);
  await record({ ...VOICE[lang], segments: s[lang].segments, emotion: true }, `${out}/${s.id}/${lang}`);
}
