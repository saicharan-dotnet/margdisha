// Shared by the GitHub Actions script (Node) and the Supabase Edge Function (Deno).
import type { NoticeSource } from './sources';
import { extractLinks, headingNotices, cenMenuNotices, isOfficialLink, noticesFromJson, pickNotices, type FoundNotice } from './extract';

export async function fetchPage(url: string, timeoutMs = 25_000, depth = 0, accept = 'text/html,application/xhtml+xml'): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal, redirect: 'follow', headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; MargDishaNoticeBot/1.0; +https://margdisha.com)',
      'Accept': accept, 'Accept-Language': 'en-IN,en;q=0.9' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    // Some sites answer with a tiny page that only redirects (<meta http-equiv="refresh" ... URL=...>).
    const refresh = html.length < 2000 && /<meta[^>]+http-equiv=["']?refresh[^>]+url=([^"'>\s]+)/i.exec(html);
    if (refresh && depth < 2) return fetchPage(new URL(refresh[1], res.url || url).toString(), timeoutMs, depth + 1);
    return html;
  } finally { clearTimeout(timer); }
}

const keyHeaders = (key: string): Record<string, string> =>
  key.startsWith('sb_') ? { apikey: key } : { apikey: key, Authorization: `Bearer ${key}` }; // legacy JWT keys need both

/** A notice title reduced to its words, for spotting the same notice under a new link. */
export const titleKey = (t: string) => t.toLowerCase().replace(/[^a-z0-9\u0900-\u097f\u0c00-\u0c7f]+/g, ' ').trim();

/** Drop notices whose title this source already listed (some sites, e.g. CISF, give the same notice a new link on
 *  every visit, which saved it again every 30 minutes on 9-10 Dec 2026), and repeated titles within one read. */
export function dropSeenTitles<T extends { title: string }>(found: T[], seen: Set<string>): T[] {
  const keys = new Set(seen);
  return found.filter((f) => { const k = titleKey(f.title); if (!k || keys.has(k)) return false; keys.add(k); return true; });
}

/** Titles this source saved in the last 60 days (any status), so a notice that comes back under a new link is not new. */
export async function recentTitles(supabaseUrl: string, key: string, sourceId: string): Promise<Set<string>> {
  const since = new Date(Date.now() - 60 * 864e5).toISOString();
  const res = await fetch(`${supabaseUrl}/rest/v1/official_notices?source_id=eq.${encodeURIComponent(sourceId)}&first_seen=gte.${since}&select=title&limit=2000`,
    { headers: keyHeaders(key) });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return new Set(((await res.json()) as { title: string }[]).map((r) => titleKey(r.title ?? '')));
}

/** Insert notices, skipping links already saved. Returns how many were new. */
export async function saveNotices(supabaseUrl: string, key: string, rows: object[]): Promise<number> {
  const res = await fetch(`${supabaseUrl}/rest/v1/official_notices?on_conflict=url&select=id`, {
    method: 'POST', body: JSON.stringify(rows),
    headers: { ...keyHeaders(key), 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates,return=representation' } });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return ((await res.json()) as unknown[]).length;
}

/** Hide notices saved earlier from a source that now only accepts some link addresses (linkMust). */
export async function hideOffTopic(supabaseUrl: string, key: string, src: Pick<NoticeSource, 'id' | 'linkMust'>): Promise<void> {
  if (!key || !src.linkMust?.length) return;
  const not = src.linkMust.map((m) => `url.not.ilike.*${encodeURIComponent(m)}*`).join(',');
  await fetch(`${supabaseUrl}/rest/v1/official_notices?source_id=eq.${encodeURIComponent(src.id)}&status=eq.new&and=(${not})`, {
    method: 'PATCH', body: JSON.stringify({ status: 'ignored' }), headers: { ...keyHeaders(key), 'Content-Type': 'application/json' } });
}

/** First run of a new source: mark everything it lists today as already known, so only later notices show as new. */
export async function markKnown(supabaseUrl: string, key: string, id: string): Promise<void> {
  if (!key) return;
  await fetch(`${supabaseUrl}/rest/v1/official_notices?source_id=eq.${encodeURIComponent(id)}&status=eq.new`, {
    method: 'PATCH', body: JSON.stringify({ status: 'ignored' }), headers: { ...keyHeaders(key), 'Content-Type': 'application/json' } });
}

/** True only for a key that may write notices (the secret key). The anon/publishable key is refused by the database. */
export async function canWrite(supabaseUrl: string, key: string): Promise<boolean> {
  if (!key) return false;
  const res = await fetch(`${supabaseUrl}/rest/v1/official_notices?id=eq.-1`, {
    method: 'PATCH', body: JSON.stringify({ status: 'new' }), headers: { ...keyHeaders(key), 'Content-Type': 'application/json' } });
  return res.ok;
}

export interface CollectResult { id: string; ok: boolean; found: number; fresh: number; error?: string; sample?: FoundNotice[];
  /** Diagnostics only: page size, start of the page, and every link before filtering. */
  debug?: { bytes: number; head: string; links: FoundNotice[]; apis?: string[] } }

export function errorText(e: unknown): string {
  const c = (e as { cause?: { code?: string; message?: string } } | null)?.cause;
  const cause = c ? ` (${c.code ?? ''} ${c.message ?? ''})` : '';
  return (e instanceof Error ? (e.name === 'AbortError' ? 'timed out' : e.message) : String(e)) + cause;
}

/** Read one source and save what it lists. With no key, nothing is saved (dry run). */
export async function collectSource(src: NoticeSource, supabaseUrl: string, key: string, debug = false): Promise<CollectResult> {
  try {
    let html: string, all: FoundNotice[], found: FoundNotice[];
    if (src.json) {
      html = await fetchPage(src.json.url, 25_000, 0, 'application/json, text/plain, */*');
      all = noticesFromJson(JSON.parse(html), src.json);
      found = all.filter((l) => isOfficialLink(l.url, src.url));
    } else {
      html = await fetchPage(src.url);
      all = extractLinks(html, src.url);
      found = pickNotices(all.filter((l) => isOfficialLink(l.url, src.url)), src);
      // Sites whose links change on every visit: each notice heading becomes a stable link to the page.
      if (src.headingItems) found = pickNotices(headingNotices(html, src.url, src.headingItems), src);
      if (src.cenMenu) found = cenMenuNotices(all, src.cenMenu.minYear, src.cenMenu.names);
      if (src.scriptLinks) found = await scriptNotices(html, src.url, src.scriptLinks);
    }
    if (src.titleDrop) {
      const drop = new RegExp(src.titleDrop, 'gi');
      found = found.map((f) => ({ ...f, title: f.title.replace(drop, '').trim() })).filter((f) => f.title.length >= 8);
    }
    if (debug && src.probe) {
      const probes: string[] = [];
      for (const u of src.probe) {
        // "address||pattern" prints every distinct match of the pattern in that file instead of its start.
        const [pu, pat] = u.split('||');
        try {
          const body = await fetchPage(pu, 20_000, 0, 'application/json, text/plain, */*');
          probes.push(pat ? `${pu} => ${[...new Set([...body.matchAll(new RegExp(pat, 'gi'))].map((m) => m[0]))].slice(0, 60).join('  |  ')}` : `${pu} => ${body.replace(/\s+/g, ' ').slice(0, 1500)}`);
        } catch (e) { probes.push(`${pu} => ERROR ${errorText(e)}`); }
      }
      return { id: src.id, ok: true, found: found.length, fresh: 0, sample: found, debug: { bytes: html.length, head: '', links: [], apis: [...probes, ...(await findApis(html, src.url))] } };
    }
    if (debug) return { id: src.id, ok: true, found: found.length, fresh: 0, sample: found,
      debug: { bytes: html.length, head: src.debugAround ? html.replace(/\s+/g, ' ').slice(Math.max(0, html.replace(/\s+/g, ' ').indexOf(src.debugAround) - 3000), html.replace(/\s+/g, ' ').indexOf(src.debugAround) + 3000) : html.replace(/\s+/g, ' ').slice(0, html.length < 10_000 ? 6000 : 600), links: all.slice(0, 150),
        apis: await findApis(html, src.url) } };
    // Same title already saved under another link: not new (links that change on every visit).
    const toSave = key && found.length ? dropSeenTitles(found, await recentTitles(supabaseUrl, key, src.id).catch(() => new Set<string>())) : [];
    const fresh = toSave.length
      ? await saveNotices(supabaseUrl, key, toSave.map((f) => ({ url: f.url, title: f.title, source_id: src.id, source_name: src.name, sector: src.sector ?? null, area: areaFor(src, f.title) })))
      : 0;
    return { id: src.id, ok: true, found: found.length, fresh, sample: found.slice(0, 5) };
  } catch (e) {
    return { id: src.id, ok: false, found: 0, fresh: 0, error: errorText(e) };
  }
}

/** Script-built pages that keep their notice links inside the page's own script files: every matching link,
 *  titled from its file name ("Supplementary+Notification+2026.pdf" -> "Supplementary Notification 2026"). */
async function scriptNotices(html: string, base: string, pattern: string): Promise<FoundNotice[]> {
  const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => new URL(m[1], base).toString())
    .filter((u) => new URL(u).hostname === new URL(base).hostname).slice(0, 6);
  const seen = new Set<string>(); const out: FoundNotice[] = [];
  for (const u of scripts) {
    const js = await fetchPage(u, 25_000, 0, '*/*').catch(() => '');
    for (const m of js.matchAll(new RegExp(pattern, 'gi'))) {
      let url: string; try { url = new URL(m[0].replace(/ /g, '%20'), base).toString(); } catch { continue; }
      if (seen.has(url)) continue; seen.add(url);
      let name = url.split('/').pop() ?? ''; try { name = decodeURIComponent(name.replace(/\+/g, ' ')); } catch { /* keep as is */ }
      const title = name.replace(/\.pdf$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
      if (title.length >= 8) out.push({ url, title });
    }
  }
  return out.slice(0, 40);
}

/** Diagnostics for script-built pages: look inside the page's scripts for data addresses. */
async function findApis(html: string, base: string): Promise<string[]> {
  const scripts = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)].map((m) => new URL(m[1], base).toString())
    .filter((u) => new URL(u).hostname === new URL(base).hostname).slice(0, 4);
  const out = new Set<string>();
  for (const u of scripts) {
    try {
      const js = await fetchPage(u, 20_000);
      for (const m of js.matchAll(/["'`]((?:https?:\/\/[^"'`\s]*)?\/[A-Za-z0-9_\-./]*(?:api|notice|notification|advert|latest|news|whatsnew|recruit)[A-Za-z0-9_\-./?=&]*)["'`]/gi)) {
        if (m[1].length < 160 && !/\.pdf$/i.test(m[1])) out.add(m[1]);
        if (out.size > 60) break;
      }
      // Where the script builds its request addresses (base URL + path).
      for (const m of js.matchAll(/(?:baseURL|apiUrl|API_URL|apiBase|BASE_URL|baseUrl|environment)[^;]{0,160}/g)) { out.add('ctx: ' + m[0].slice(0, 170)); if (out.size > 100) break; }
      for (const m of js.matchAll(/.{0,90}(?:getNotifications|whatsNew|latestNews|notice-board|noticeboard|getLatest).{0,90}/gi)) { out.add('ctx: ' + m[0]); if (out.size > 120) break; }
      for (const m of js.matchAll(/[A-Za-z_$][A-Za-z0-9_$]{0,3}=["'`](?:https?:\/\/[^"'`\s]{4,80}|\/api[^"'`\s]{0,60})["'`]/g)) { out.add('const: ' + m[0]); if (out.size > 220) break; }
      for (const m of js.matchAll(/.{0,40}(?:fetch\(|axios\.get\(|\.get\(`|\.get\(")[^)]{0,140}/g)) { out.add('call: ' + m[0]); if (out.size > 200) break; }
      for (const m of js.matchAll(/.{0,60}["'`]\/(?:api\/)?[a-z\-]*(?:notice|notification|admission|recruit|latest|news|announcement|circular|tender|vacanc)[a-z\-\/]*["'`].{0,60}/gi)) { out.add('ctx: ' + m[0]); if (out.size > 160) break; }
    } catch { /* skip */ }
  }
  return [...out];
}

/** School sites also post staff recruitment; file those under jobs. */
export function areaFor(src: Pick<NoticeSource, 'area'>, title: string): NoticeSource['area'] {
  return src.area === 'school' && /recruit|\bposts? of\b|vacanc|teacher|\b(pgt|tgt|prt)\b/i.test(title) ? 'job' : src.area;
}
