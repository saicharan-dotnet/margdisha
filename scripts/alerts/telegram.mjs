// Posts one alert to the MargDisha Telegram channel through the owner's bot (Telegram allows bots in your own channel).
// Runs only when the TELEGRAM_BOT_TOKEN secret exists; the bot must be an admin of the channel.
// Usage: node scripts/alerts/telegram.mjs <card.png> <text.txt>   (chat: TELEGRAM_CHAT, default @margdisha)
import { readFileSync } from 'node:fs';

const token = process.env.TELEGRAM_BOT_TOKEN;
const chat = process.env.TELEGRAM_CHAT || '@margdisha';
const [card, textFile] = process.argv.slice(2);
if (!token) { console.log('No TELEGRAM_BOT_TOKEN, not posting.'); process.exit(0); }

async function call(method, body) {
  const r = await fetch(`${process.env.TELEGRAM_API || 'https://api.telegram.org'}/bot${token}/${method}`, { method: 'POST', body });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) throw new Error(`${method}: ${j.description ?? r.status}`);
  return j;
}

const text = readFileSync(textFile, 'utf8').trim();
const photo = () => { const f = new FormData(); f.set('chat_id', chat); f.set('photo', new Blob([readFileSync(card)], { type: 'image/png' }), 'card.png'); return f; };
// Captions stop at 1,024 characters: short texts go under the picture, longer ones as a second message.
if (text.length <= 1024) {
  const f = photo(); f.set('caption', text); await call('sendPhoto', f);
} else {
  await call('sendPhoto', photo());
  const f = new FormData(); f.set('chat_id', chat); f.set('text', text); f.set('link_preview_options', JSON.stringify({ is_disabled: true }));
  await call('sendMessage', f);
}
console.log(`Posted ${card} to ${chat}`);
