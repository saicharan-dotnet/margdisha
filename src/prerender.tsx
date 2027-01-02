/**
 * Build-time prerender: renders a route to static HTML so search engines and the AdSense
 * reviewer see the full page content before any JavaScript runs. The browser then renders the
 * live app over it (main.tsx), so this only affects the first paint and crawlers.
 */
import { renderToString } from 'react-dom/server';
import { App, metaFor } from './App';
import { INDEXED_GUIDES } from './data/guides';
import { HOWTOS, howtoRoute } from './data/howto';
import { HOT_ALERTS } from './data/hot-alerts';
import { alertRoute, isLive } from './data/alert-pages';
import { APP_VIDEOS, YOUTUBE } from './data/app-videos';
import { EXAM_TOOLS } from './data/exam-tools';
import { SCHOOL_CALENDAR } from './data/school-calendar';
import stateSources from './notices/state-sources.json';

/** Guide pages that have a written guide: prerendered and listed in the sitemap. */
export const guideRoutes = () => INDEXED_GUIDES.map((g) => ({ route: g.route, updated: g.article!.updated }));

/** How-to guides (guide/<slug>): prerendered and in the sitemap. */
export const howtoRoutes = () => HOWTOS.map((h) => ({ route: howtoRoute(h), updated: h.updated }));

/** Open job alerts: one page each (alert/<id>), prerendered and in the sitemap while the alert is open. */
export const alertRoutes = (now = new Date()) => HOT_ALERTS.filter((a) => isLive(a, now)).map((a) => ({ route: alertRoute(a), updated: a.posted }));

/** Marks calculator pages (tg-police-constable-marks-calculator): prerendered and in the sitemap. */
export const calcRoutes = () => EXAM_TOOLS.flatMap((t) => (t.calc ? [{ route: t.calc.route, updated: t.calc.updated }] : []));

export function render(route: string): { html: string; title: string; description: string } {
  const path = route === 'home' ? '/' : '/' + route;
  (globalThis as unknown as { window: unknown }).window = {
    location: { pathname: path, search: '', hash: '', protocol: 'https:', origin: 'https://margdisha.com', href: 'https://margdisha.com' + path },
  };
  const html = renderToString(<App />);
  const [title, description] = metaFor(route);
  return { html, title, description };
}

/**
 * Data for the MargDisha mobile app (app/ folder), written to dist/app/feed.json on every build.
 * The app reads this file, so a guide or job alert added to the website appears in the app too.
 * Expired job alerts are left out, as on the website.
 */
export function appFeed(today = new Date().toISOString().slice(0, 10)) {
  const states = stateSources as Record<string, string[]>;
  return {
    version: 1,
    generated: new Date().toISOString(),
    youtube: { ...YOUTUBE, videos: APP_VIDEOS },
    // Notice sources run by each state, so the app can label and filter TG and AP notices.
    stateSources: { tg: states['Telangana'] ?? [], ap: states['Andhra Pradesh'] ?? [] },
    alerts: HOT_ALERTS.filter((a) => a.expires >= today),
    // When school admission forms usually open (planning guide, as on the website's Schools page).
    schools: SCHOOL_CALENDAR.map(({ id, school, sector, joins, who, formsFrom, formsTo, selection, url, state, irregular, steps }) =>
      ({ id, school, sector, joins, who, formsFrom, formsTo, selection, url, state, irregular, steps })),
    guides: INDEXED_GUIDES.map((g) => ({ route: g.route, kind: g.kind, name: g.name, ...g.article! }))
      .sort((a, b) => b.updated.localeCompare(a.updated)),
  };
}
