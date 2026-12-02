// Supabase through margdisha.com (Cloudflare Pages Function).
// Some Indian ISPs block *.supabase.co (seen on ACT Fibernet, Dec 2026: the name resolves to an ISP block page),
// so visitors there saw the site but no listings and could not log in. The website and the app call
// https://margdisha.com/sb/... instead, and this passes each request on to the real Supabase project unchanged.
// It adds no keys: the browser still sends only the public (publishable) key, and Row Level Security decides access.
const UPSTREAM = 'https://rimsuaeqnxntgfmbicyb.supabase.co';
// Only the Supabase APIs the site and app use; anything else is refused.
const ALLOWED = /^\/(rest|auth)\/v1(\/|$)/;

export async function onRequest({ request }) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/sb/, '') || '/';
  if (!ALLOWED.test(path)) return new Response('Not found', { status: 404 });

  const headers = new Headers(request.headers);
  for (const h of ['host', 'cookie', 'cf-connecting-ip', 'x-forwarded-for', 'x-real-ip']) headers.delete(h);
  const res = await fetch(UPSTREAM + path + url.search, {
    method: request.method,
    headers,
    body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
    redirect: 'manual',
  });
  const out = new Headers(res.headers);
  out.set('Cache-Control', 'no-store');
  // Auth redirects that point back at Supabase are rewritten to this proxy, so they work on blocking ISPs too.
  const loc = out.get('location');
  if (loc && loc.startsWith(UPSTREAM)) out.set('location', url.origin + '/sb' + loc.slice(UPSTREAM.length));
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
}
