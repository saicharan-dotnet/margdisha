// Records one voice file per segment of a lively Short script, so each scene starts exactly when its words do.
// The script names its language and voices (the first voice that works is used).
// With "emotion": true, each segment is spoken by Google's Gemini voice, which follows a mood
// (surprise for the hook, worry for the last date...). The mood comes from the segment's "mood" or its scene.
// If no Gemini voice works, the plain voice is used, so a Short is never left without sound.
// Usage: GOOGLE_TTS_API_KEY=... VERTEX_API_KEY=... node scripts/shorts/lively/voice.mjs <script.json> <outdir>
// Also used as a module: record(job, outDir) (scripts/shorts/lively/build.mjs).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
let job, voices, lang;

const SPEAKER = 'You are a young Indian woman presenting a fast YouTube Short about government jobs. ';
const MOODS = {
  ask: 'Sound genuinely surprised and a little shocked, like you just heard big news and cannot believe it. Lift your voice on the question.',
  hook: 'Sound amazed and excited, with energy, stressing the number.',
  who: 'Sound clear, bright and friendly, like telling a friend good news.',
  check: 'Sound helpful and encouraging, at a quick but clear pace.',
  docs: 'Sound helpful and careful, like a friend telling you what to keep ready.',
  date: 'Sound urgent and a little worried, like warning a friend not to miss the deadline.',
  cta: 'Sound warm and upbeat, smiling as you speak.',
};
const mood = (s) => SPEAKER + (s.mood || job.moods?.[s.scene] || MOODS[s.scene] || MOODS.who) + (lang.startsWith('te') ? ' Speak natural spoken Telugu.' : ' Use a natural Indian English accent.');

// a WAV header around raw 16-bit mono PCM (the Gemini model on Vertex returns bare PCM)
function wav(pcm, rate = 24000) {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(rate, 24);
  h.writeUInt32LE(rate * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
const short = (j) => JSON.stringify(j.error?.message ?? j).slice(0, 180);
const dead = new Set();  // engines that failed once are not tried again

async function cloudGemini(model, s) {
  const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${process.env.GOOGLE_TTS_API_KEY}`, {
    method: 'POST', signal: AbortSignal.timeout(120000), headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ input: { prompt: mood(s), text: s.text }, voice: { languageCode: lang, name: job.geminiVoice || 'Kore', modelName: model },
      audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000 } }) });
  const j = await res.json().catch(() => ({}));
  if (j.audioContent) return Buffer.from(j.audioContent, 'base64');
  throw new Error(`${res.status} ${short(j)}`);
}
async function vertexGemini(model, s) {
  const res = await fetch(`https://aiplatform.googleapis.com/v1/publishers/google/models/${model}:generateContent?key=${process.env.VERTEX_API_KEY}`, {
    method: 'POST', signal: AbortSignal.timeout(120000), headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: `${mood(s)}\nSay exactly this, nothing more:\n${s.text}` }] }],
      generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: job.geminiVoice || 'Kore' } } } } }) });
  const j = await res.json().catch(() => ({}));
  const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (part) return wav(Buffer.from(part.inlineData.data, 'base64'), Number(/rate=(\d+)/.exec(part.inlineData.mimeType)?.[1]) || 24000);
  throw new Error(`${res.status} ${short(j)}`);
}
const EMOTION = [
  ['cloud gemini-2.5-pro-tts', (s) => cloudGemini('gemini-2.5-pro-tts', s)],
  ['cloud gemini-2.5-flash-tts', (s) => cloudGemini('gemini-2.5-flash-tts', s)],
  ['vertex gemini-2.5-pro-preview-tts', (s) => vertexGemini('gemini-2.5-pro-preview-tts', s)],
  ['vertex gemini-2.5-flash-preview-tts', (s) => vertexGemini('gemini-2.5-flash-preview-tts', s)],
];

async function plain(s) {
  for (const name of voices) for (let k = 0; k < 3; k++) {
    const res = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${process.env.GOOGLE_TTS_API_KEY}`, {
      method: 'POST', signal: AbortSignal.timeout(120000), headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ input: { text: s.text }, voice: { languageCode: lang, name }, audioConfig: { audioEncoding: 'LINEAR16', sampleRateHertz: 24000 } }) })
      .catch((e) => ({ status: 0, json: async () => ({ error: { message: e.message } }) }));
    const j = await res.json().catch(() => ({}));
    if (j.audioContent) return [name, Buffer.from(j.audioContent, 'base64')];
    console.log(`  ${name}: ${res.status} ${short(j)}`);
    if (res.status !== 0 && res.status !== 429 && res.status < 500) break;
    await new Promise((r) => setTimeout(r, 5000));
  }
  throw new Error('no voice worked');
}
async function speak(s) {
  if (job.emotion || process.env.EMOTION) for (const [name, fn] of EMOTION) {
    if (dead.has(name)) continue;
    // a busy model (429, too many requests a minute) is waited for, so all scenes keep the same voice
    for (let k = 0; k < 5; k++) {
      try { return [name, await fn(s)]; } catch (e) {
        console.log(`  ${name}: ${e.message}`);
        if ((e.message.startsWith('429') || !/^\d{3} /.test(e.message)) && k < 4) { await new Promise((r) => setTimeout(r, 20000 * (k + 1))); continue; }
        dead.add(name); break;
      }
    }
  }
  return plain(s);
}
export async function record(j, out) {
  job = j; voices = job.voices || ['en-IN-Chirp3-HD-Kore']; lang = job.languageCode || 'en-IN';
  mkdirSync(out, { recursive: true });
  const used = [];
  for (const [i, s] of job.segments.entries()) {
    const [name, audio] = await speak(s);
    writeFileSync(`${out}/seg-${i}.wav`, audio); used.push(name);
    console.log(`  seg-${i}.wav (${name})  ${s.text}`);
  }
  return used;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, out] = process.argv.slice(2);
  await record(JSON.parse(readFileSync(file, 'utf8')), out);
}
