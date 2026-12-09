// One Google-ready page per job alert (margdisha.com/alert/<id>): title, description and JobPosting data.
// Live alerts are prerendered and listed in the sitemap (scripts/prerender.mjs); expired ones stay reachable
// but say "closed" and are kept out of Google (noindex).
import { HOT_ALERTS, type HotAlert } from './hot-alerts';

export const alertRoute = (a: Pick<HotAlert, 'id'>) => `alert/${a.id}`;
export const alertFor = (route: string) => (route.startsWith('alert/') ? HOT_ALERTS.find((a) => a.id === route.slice(6)) : undefined);
export const isLive = (a: HotAlert, now = new Date()) => new Date(a.expires + 'T23:59:59+05:30') >= now;

const nice = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** "APPSC Group-II 2026 · 720 posts" -> "APPSC Group-II 2026" */
export const alertName = (a: HotAlert) => a.company.split(' · ')[0];
const isStudy = (a: HotAlert) => /fellowship|scholarship/i.test(a.company);

export function alertMeta(a: HotAlert): [string, string] {
  const name = alertName(a);
  if (a.update) return [`${name}: dates and what to do now | MargDisha`, `${a.company} (${a.location}): ${a.roles[0]?.points.slice(0, 2).join('; ')}. Official link and what to do next.`];
  const what = isStudy(a) ? 'who can apply, amount' : 'posts, eligibility, pay';
  return [`${name}: ${what} and last date | MargDisha`,
    `${a.company} (${a.location}): ${what}, dates and how to apply. Last date ${nice(a.expires)}. Apply only on the official website.`];
}

const REGIONS = ['Andhra Pradesh', 'Telangana', 'Karnataka', 'Tamil Nadu', 'Maharashtra', 'Delhi', 'Kerala', 'Odisha'];

/** schema.org JobPosting for Google's job listings. Not for exam-date updates or student fellowships. */
export function jobPosting(a: HotAlert): object | null {
  if (a.update || isStudy(a)) return null;
  const region = REGIONS.find((r) => a.location.includes(r));
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const description = a.roles.map((r) => `<p><b>${esc(r.title)}</b></p><ul>${r.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>`).join('')
    + `<p>${a.official ? 'Apply only on the official website. MargDisha is a free guide and is not the recruiter.' : 'Shared by the employer. MargDisha is not the recruiter.'}</p>`;
  return {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: alertName(a),
    description,
    datePosted: a.posted,
    validThrough: `${a.expires}T23:59:59+05:30`,
    employmentType: 'FULL_TIME',
    hiringOrganization: { '@type': 'Organization', name: a.topic ?? /^([A-Z]{3,})\b/.exec(a.company)?.[1] ?? alertName(a), ...(a.applyUrl ? { sameAs: a.applyUrl.url } : {}) },
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', ...(region ? { addressRegion: region } : {}), addressCountry: 'IN' } },
    directApply: false,
    url: `https://margdisha.com/${alertRoute(a)}`,
  };
}
