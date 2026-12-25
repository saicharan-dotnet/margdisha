// Records the voice for the RRB NTPC UG exam dates Short (English only, user asked 25 Dec 2026) with the lively Shorts
// voice (Gemini expressive female voice "Kore", falling back to Chirp3 Kore). Usage: node record.mjs <out dir>
import { readFileSync } from 'node:fs';
import { record } from '../lively/voice.mjs';

const data = JSON.parse(readFileSync(new URL('./short.json', import.meta.url), 'utf8'));
await record({ ...data.en, emotion: true }, `${process.argv[2] || 'rrb-voice'}/en`);
