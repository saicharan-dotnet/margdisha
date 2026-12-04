// Thumbnail photos for lively Shorts (Gemini image model via the Vertex key). No text in the pictures:
// the words are added by the thumbnail template. Usage: VERTEX_API_KEY=... node scripts/shorts/lively/photo.mjs <outdir>
import { writeFileSync, mkdirSync, existsSync, readFileSync } from 'node:fs';
const out = process.argv[2]; mkdirSync(out, { recursive: true });
const LOOK = 'Photorealistic, shot on an 85mm lens, sharp focus on the eyes, smooth deep royal-blue studio background with a soft cyan rim light on the hair and shoulders, high contrast, clean and uncluttered. The person is in the lower 60% of the frame, chest-up, slightly right of centre; the top 40% is empty dark blue space. No text, no letters, no logos, no watermark.';
const SHOTS = [
  ['girl-shock', `A young Indian woman, about 22, college student in a simple kurta, genuinely surprised: eyebrows raised high, eyes wide, mouth open in an "O", one hand on her cheek, looking straight into the camera. ${LOOK}`],
  ['boy-shock', `A young Indian man, about 23, in a plain light shirt, shocked and urgent: eyebrows up, eyes wide, mouth open, holding a smartphone towards the camera in one hand, looking straight into the camera. ${LOOK}`],
  ['girl-point', `A young Indian woman, about 22, college student, excited and urgent, big open smile, pointing up with her index finger towards the empty space above her, looking straight into the camera. ${LOOK}`],
  // Edits of the photos above: the same person, with a dramatic burst behind them and comic shock lines around the head.
  ...['girl-shock', 'boy-shock', 'girl-point'].map((n) => [`${n}-burst`, `Edit this image: keep the same person exactly (same face, expression, hair, clothes, pose, framing and position in the frame). Change ONLY the background into a vivid comic-style radial burst: bright electric-blue and cyan light rays exploding outward from directly behind the person's head, a soft white-yellow glow behind the head, small glowing sparkles. Add a few bold yellow comic "shock" lines (short strokes) radiating around the head. Keep the top 40% of the frame darker blue so white and yellow words stay readable there. No text, no letters, no logos.`, n]),
  // The same burst photos recoloured for the three colour styles.
  ...['girl-shock', 'boy-shock'].flatMap((n) => [
    [`${n}-electric`, `Edit this image: keep the person and pose exactly the same. Recolour ONLY the background: vivid electric blue (#007BFF) light rays bursting from behind the head on a deep blue base, and make the comic shock lines bright yellow (#FFD60A). Keep the top 40% of the frame darker so words stay readable. No text.`, `${n}-burst`],
    [`${n}-cyan`, `Edit this image: keep the person and pose exactly the same. Recolour ONLY the background: bright cyan / teal (#00B4D8) light rays bursting from behind the head on a deep teal base, with white glowing sparkles; make the comic shock lines white. Keep the top 40% of the frame darker teal so white words stay readable. No text.`, `${n}-burst`],
    [`${n}-navy`, `Edit this image: keep the person and pose exactly the same. Recolour ONLY the background: dark midnight navy (#0A192F) with subtle light rays behind the head and a warm coral-orange (#FF6B35) glow and rim light behind the head; make the comic shock lines coral orange (#FF6B35). Calm, premium, professional look. Keep the top 40% of the frame dark navy. No text.`, `${n}-burst`],
  ]),
];
for (const [name, prompt, ref] of SHOTS) {
  if (existsSync(`${out}/${name}.png`)) { console.log(`${name}: already made`); continue; }
  let ok = false;
  for (let i = 0; i < 4 && !ok; i++) {
    const r = await fetch(`https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash-image:generateContent?key=${process.env.VERTEX_API_KEY}`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [...(ref ? [{ inlineData: { mimeType: 'image/png', data: readFileSync(`${out}/${ref}.png`).toString('base64') } }] : []), { text: prompt }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '9:16' } } }) });
    const j = await r.json().catch(() => ({}));
    const img = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData?.data;
    if (img) { writeFileSync(`${out}/${name}.png`, Buffer.from(img, 'base64')); ok = true; console.log(`${name}: ok`); }
    else { console.log(`${name}: HTTP ${r.status} ${JSON.stringify(j.error?.message ?? j.candidates?.[0]?.finishReason ?? '').slice(0, 200)}`); await new Promise((d) => setTimeout(d, r.status === 429 ? 40000 : 3000)); }
  }
}
