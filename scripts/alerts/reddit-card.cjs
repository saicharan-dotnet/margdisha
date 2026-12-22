// Draws the image card for a Reddit post (1080x1350, 4:5 fits the mobile feed best).
// Input: JSON list of { out, card } where card comes from redditCard() in reddit.mjs.
// Usage: NODE_PATH=$(npm root -g) node scripts/alerts/reddit-card.cjs cards.json
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../../public/logo-192.png')).toString('base64');

function html(c) {
  const accent = c.fire ? '#FF1E1E' : '#FFD600';
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0}
  body{width:1080px;height:1350px;font-family:'Noto Sans','DejaVu Sans',Arial,sans-serif;color:#fff;overflow:hidden;
    background:radial-gradient(900px 700px at 85% 0%,${c.fire ? '#7a0d12' : '#1f5bff'} 0%,transparent 60%),radial-gradient(800px 800px at 0% 100%,#00b8d4 0%,transparent 55%),linear-gradient(160deg,#071a4a,#040b22);}
  .wrap{position:absolute;inset:56px;display:flex;flex-direction:column}
  .top{display:flex;align-items:center;justify-content:space-between}
  .brand{display:flex;align-items:center;gap:18px;font-size:40px;font-weight:800;letter-spacing:.5px}
  .brand img{width:76px;height:76px;border-radius:18px;background:#fff}
  .badge{background:#FF1E1E;color:#fff;font-weight:900;font-size:34px;padding:12px 26px;border-radius:14px;letter-spacing:1px;text-transform:uppercase}
  .kicker{margin-top:44px;display:inline-block;align-self:flex-start;background:${accent};color:#181A1B;font-weight:900;font-size:40px;padding:10px 24px;border-radius:12px;text-transform:uppercase}
  h1{margin-top:28px;font-size:84px;line-height:1.05;font-weight:900;color:#FFD600;text-shadow:0 4px 0 rgba(0,0,0,.35)}
  .sub{margin-top:18px;font-size:44px;font-weight:700;color:#e8f6ff}
  .rows{margin-top:40px;display:flex;flex-direction:column;gap:22px}
  .row{background:rgba(255,255,255,.08);border-left:8px solid #00E5FF;border-radius:16px;padding:22px 28px}
  .row b{display:block;font-size:30px;color:#00E5FF;text-transform:uppercase;letter-spacing:.5px}
  .row span{display:block;margin-top:8px;font-size:36px;line-height:1.25}
  .date{margin-top:auto;display:flex;align-items:center;justify-content:space-between;border:5px solid ${accent};border-radius:22px;padding:22px 34px;background:rgba(0,0,0,.25)}
  .date .l{font-size:40px;font-weight:800;text-transform:uppercase}
  .date .v{font-size:64px;font-weight:900;color:${accent}}
  .foot{margin-top:28px;font-size:28px;color:#cfe3ff}
  .foot .u{font-size:42px;font-weight:800;color:#fff;white-space:nowrap;margin-top:4px}
  </style></head><body><div class="wrap">
  <div class="top"><div class="brand"><img src="${logo}">MargDisha</div><div class="badge">${esc(c.topic)}</div></div>
  <div class="kicker">${esc(c.kicker)}</div>
  <h1>${esc(c.title)}</h1>
  <div class="sub">${esc(c.sub)}</div>
  <div class="rows">${c.rows.map((r) => `<div class="row"><b>${esc(r.h)}</b><span>${esc(r.t)}</span></div>`).join('')}</div>
  ${c.date ? `<div class="date"><div class="l">${esc(c.date.label)}</div><div class="v">${esc(c.date.value)}</div></div>` : '<div style="margin-top:auto"></div>'}
  <div class="foot">Full details, free:<div class="u">${esc(c.url)}</div><div style="margin-top:10px">Free · MargDisha is not the recruiter · Apply only on the official site</div></div>
  </div></body></html>`;
}

(async () => {
  const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  if (!list.length) return;
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const { out, card } of list) {
    try {
      await pg.setContent(html(card), { waitUntil: 'load' });
      // Shrink the title if it runs past 3 lines.
      await pg.evaluate(() => {
        const h = document.querySelector('h1'); let s = 84; while (h.scrollHeight > s * 1.05 * 3 + 4 && s > 52) { s -= 4; h.style.fontSize = s + 'px'; }
        // Fit everything above the 56px bottom margin: shrink the title, then the rows.
        const over = () => document.querySelector('.wrap').scrollHeight > document.querySelector('.wrap').clientHeight;
        while (over() && s > 60) { s -= 4; h.style.fontSize = s + 'px'; }
        let r = 36; const rows = [...document.querySelectorAll('.row span')];
        while (over() && r > 26) { r -= 2; rows.forEach((x) => { x.style.fontSize = r + 'px'; }); }
        const u = document.querySelector('.foot .u'); let f = 42; while (u.scrollWidth > u.clientWidth && f > 26) { f -= 2; u.style.fontSize = f + 'px'; }
      });
      await pg.screenshot({ path: out, type: 'png' }); console.log(out);
    } catch (e) { console.log(`card failed: ${out}: ${e.message}`); }
  }
  await b.close();
})();
