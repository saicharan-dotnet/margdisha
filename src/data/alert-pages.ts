// One Google-ready page per job alert (margdisha.com/alert/<id>): title, description and JobPosting data.
// Live alerts are prerendered and listed in the sitemap (scripts/prerender.mjs); expired ones stay reachable
// but say "closed" and are kept out of Google (noindex).
import { HOT_ALERTS, type HotAlert } from './hot-alerts.ts';

export const alertRoute = (a: Pick<HotAlert, 'id'>) => `alert/${a.id}`;
export const alertFor = (route: string) => (route.startsWith('alert/') ? HOT_ALERTS.find((a) => a.id === route.slice(6)) : undefined);
export const isLive = (a: HotAlert, now = new Date()) => new Date(a.expires + 'T23:59:59+05:30') >= now;

const nice = (iso: string) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** "APPSC Group-II 2026 · 720 posts" -> "APPSC Group-II 2026" */
export const alertName = (a: HotAlert) => a.company.split(' · ')[0];
const isStudy = (a: HotAlert) => /fellowship|scholarship/i.test(a.company);
/** Eligibility tests such as TET: an exam, not a job, so no JobPosting data. */
const isExam = (a: HotAlert) => /\b(TET|JEE|NEET|CUET|EAPCET|SSC|Inter)\b.*\b(20\d\d|exam|timetable)|\bTET\b|eligibility test|entrance/i.test(a.company) && !/\bposts?\b/i.test(a.company);

export function alertMeta(a: HotAlert): [string, string] {
  const name = alertName(a);
  if (a.update) return [`${name}: dates and what to do now | MargDisha`, `${a.company} (${a.location}): ${a.roles[0]?.points.slice(0, 2).join('; ')}. Official link and what to do next.`];
  const what = isStudy(a) ? 'who can apply, amount' : isExam(a) ? 'who can write it, fee, exam dates' : 'posts, eligibility, pay';
  return [`${name}: ${what} and last date | MargDisha`,
    `${a.company} (${a.location}): ${what}, dates and how to apply. Last date ${nice(a.expires)}. Apply only on the official website.`];
}

const REGIONS = ['Andhra Pradesh', 'Telangana', 'Karnataka', 'Tamil Nadu', 'Maharashtra', 'Delhi', 'Kerala', 'Odisha'];

const CITY_STATE: Record<string, string> = { Bengaluru: 'Karnataka', Hyderabad: 'Telangana', Chennai: 'Tamil Nadu', Mumbai: 'Maharashtra', Pune: 'Maharashtra', 'New Delhi': 'Delhi', Kolkata: 'West Bengal', Visakhapatnam: 'Andhra Pradesh', Vijayawada: 'Andhra Pradesh' };

const num = (s: string) => Number(s.replace(/,/g, ''));
/** Pay written in the alert's own lines ("pay ₹54,060 to ₹1,40,540", "Pay Level 5 (Rs 29,200 to 92,300)",
 *  "CTC up to ₹2 LPA"), as Google's baseSalary. Nothing is guessed: no pay line, no baseSalary. */
export function salaryOf(a: Pick<HotAlert, 'roles'>): object | null {
  const lines = a.roles.flatMap((r) => [r.title, ...r.points]);
  const re = /\b(?:pay|salary|ctc|stipend)\b[^₹\n]{0,24}?(?:₹|\bRs\.?)\s*([\d,]+(?:\.\d+)?)(?:\s*(?:to|-|–)\s*(?:₹|\bRs\.?)?\s*([\d,]+(?:\.\d+)?))?\s*(lpa|lakh)?/gi;
  const vals: number[] = []; let yearly = false, upTo = false;
  for (const l of lines) for (const m of l.matchAll(re)) {
    const k = m[3] ? 1e5 : 1; if (m[3]) yearly = true;
    if (/up to\s*(?:₹|rs)/i.test(m[0])) upTo = true;
    vals.push(num(m[1]) * k); if (m[2]) vals.push(num(m[2]) * k);
  }
  const ok = vals.filter((v) => v >= 1000);
  if (!ok.length) return null;
  const lo = Math.min(...ok), hi = Math.max(...ok);
  const value = upTo && ok.length === 1 ? { maxValue: hi } : lo === hi ? { value: lo } : { minValue: lo, maxValue: hi };
  return { '@type': 'MonetaryAmount', currency: 'INR', value: { '@type': 'QuantitativeValue', ...value, unitText: yearly ? 'YEAR' : 'MONTH' } };
}

/** schema.org JobPosting for Google's job listings. Not for exam-date updates or student fellowships. */
export function jobPosting(a: HotAlert): object | null {
  if (a.update || isStudy(a) || isExam(a)) return null;
  // Google wants a state (addressRegion). All-India posts name the recruiting office's state in `region`.
  const state = REGIONS.find((r) => a.location.includes(r));
  const region = a.region ?? state ?? CITY_STATE[a.location];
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
    // A single city (private jobs) is the place of work; state-wide government posts have no one office address,
    // so only the state is given there (Google lists the missing street, city and PIN as optional).
    jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', ...(region ? { addressRegion: region } : {}),
      ...(!state && !a.region && /^[A-Za-z .]+$/.test(a.location) && !/india/i.test(a.location) ? { addressLocality: a.location } : {}), addressCountry: 'IN' } },
    ...(salaryOf(a) ? { baseSalary: salaryOf(a) } : {}),
    directApply: false,
    url: `https://margdisha.com/${alertRoute(a)}`,
  };
}
