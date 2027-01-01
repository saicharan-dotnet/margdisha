// Records the Telugu voice for the one-screen AP court jobs Short (Gemini female voice Kore, falling back to Chirp3 Kore).
// Usage: node record.mjs <out dir>  -> <out>/seg-0.wav
import { record } from '../lively/voice.mjs';
await record({
  languageCode: 'te-IN', voices: ['te-IN-Chirp3-HD-Kore', 'te-IN-Standard-A'], emotion: true,
  segments: [{ scene: 'hook', mood: 'Sound excited and clear, like telling a friend big news, at a quick pace.',
    text: 'AP జిల్లా కోర్టుల్లో 2,060 ఉద్యోగాలు! 7వ తరగతి నుంచి డిగ్రీ వరకు అర్హత. జనవరి 18 నుంచి అప్లై చేయొచ్చు. స్క్రీన్‌షాట్ తీసుకోండి, MargDisha ని సబ్‌స్క్రైబ్ చేయండి.' }],
}, process.argv[2] || 'voice');
