// Cabin Crew: the full pictures are locked until 3 December 2026, 14:00 UTC.
// Cloudflare checks the clock on every request, so nothing has to run or be pushed at 14:00.
// Before that time every picture in /assets/cabin-crew/full/ answers "403 Not yet".
export const CC_OPEN = Date.UTC(2026, 11, 3, 14, 0, 0); // month 11 = December

export async function onRequest({ request, next }) {
  const now = Date.now(), open = now >= CC_OPEN;
  const url = new URL(request.url);
  if (url.pathname.endsWith('/status.json')) {
    return new Response(JSON.stringify({ open, opensAt: CC_OPEN, now }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  }
  if (!open) {
    return new Response('Not yet. Available 3.12.2026 at 14:00 UTC.', {
      status: 403, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  }
  const res = await next();
  const out = new Response(res.body, res);
  out.headers.set('cache-control', 'no-cache');
  return out;
}
