// After `vite build` and the SSR build, write a ready-made HTML file for each public page.
// Cloudflare Pages serves dist/exams.html at /exams, so URLs stay the same.
import { readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { render, guideRoutes, howtoRoutes, alertRoutes, calcRoutes, appFeed } from '../dist-ssr/prerender.js';

const PAGES = ['home', 'exams', 'jobs-govt', 'jobs-private', 'jobs-india', 'schools', 'explore', 'after-10th', 'guides', 'updates', 'about', 'privacy', 'terms'];
// Written guides (exam/jee-main, job/tg-police ...): one ready-made page each, also listed in the sitemap.
const GUIDES = [...howtoRoutes(), ...guideRoutes(), ...calcRoutes()];
// Open job alerts (alert/appsc-group2-2026 ...): a page each, listed in the sitemap until the last date.
const ALERTS = alertRoutes();
const ROUTES = [...PAGES, ...GUIDES.map((g) => g.route), ...ALERTS.map((a) => a.route)];
const template = readFileSync('dist/index.html', 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

for (const route of ROUTES) {
  const { html, title, description } = render(route);
  const url = 'https://margdisha.com' + (route === 'home' ? '/' : '/' + route);
  let page = template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(title)}`)
    .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(description)}`)
    .replace(/(<meta property="og:url" content=")[^"]*/, `$1${url}`)
    .replace(/(<link rel="canonical" href=")[^"]*/, `$1${url}`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
    // Updates is only copied notice titles: keep it out of Google (see App.tsx useMeta).
    .replace(/(<meta name="robots" content=")[^"]*/, `$1${route === 'updates' ? 'noindex,follow' : 'index,follow'}`);
  if (!page.includes(html.slice(0, 40))) throw new Error('root placeholder not found for ' + route);
  const file = route === 'home' ? 'dist/index.html' : `dist/${route}.html`;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page);
  console.log(`prerendered ${route}: ${Math.round(html.length / 1024)} KB`);
}
// Add the guide pages to the sitemap Google reads.
const urls = [...GUIDES.map((g) => `  <url><loc>https://margdisha.com/${g.route}</loc><lastmod>${g.updated}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`),
  ...ALERTS.map((a) => `  <url><loc>https://margdisha.com/${a.route}</loc><lastmod>${a.updated}</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>`)].join('\n');
const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
if (!sitemap.includes('</urlset>')) throw new Error('sitemap.xml has no </urlset>');
writeFileSync('dist/sitemap.xml', sitemap.replace('</urlset>', urls + '\n</urlset>'));
console.log(`sitemap: ${GUIDES.length} guide pages and ${ALERTS.length} job alert pages added`);
// Data for the mobile app (app/): guides, live job alerts and videos in one file.
mkdirSync('dist/app', { recursive: true });
const feed = appFeed();
writeFileSync('dist/app/feed.json', JSON.stringify(feed));
console.log(`app feed: ${feed.guides.length} guides, ${feed.alerts.length} alerts, ${feed.youtube.videos.length} videos`);
rmSync('dist-ssr', { recursive: true, force: true });
