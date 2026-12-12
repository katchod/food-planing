// Vercel Function: GET /api/og-image?url=<recipe page>
// Returns { image: string | null } — the page's og:image / twitter:image.
// Runs on the server because browsers can't read other sites' HTML (CORS).

const MAX_BYTES = 600_000;
const TIMEOUT_MS = 6_000;

function isPublicHttpUrl(raw: string): URL | null {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.toLowerCase();
  // Only real domain names: no localhost, no bare IPs (keeps this from probing private networks).
  if (!host.includes('.') || host.endsWith('.local') || host.endsWith('.internal')) return null;
  if (/^[\d.]+$/.test(host) || host.includes(':') || host.startsWith('[')) return null;
  return u;
}

function findMeta(html: string, keys: string[]): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = /(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.toLowerCase();
    if (!key || !keys.includes(key)) continue;
    const content = /content\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
    if (content) return content.replace(/&amp;/g, '&').trim();
  }
  return null;
}

async function readHead(res: Response): Promise<string> {
  const reader = res.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let html = '';
  let size = 0;
  while (size < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    html += decoder.decode(value, { stream: true });
    if (/<\/head>/i.test(html)) break;
  }
  reader.cancel().catch(() => {});
  return html;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=86400' },
  });

export async function GET(request: Request): Promise<Response> {
  const target = isPublicHttpUrl(new URL(request.url).searchParams.get('url') ?? '');
  if (!target) return json({ image: null, error: 'bad url' }, 400);

  try {
    const res = await fetch(target, {
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { 'user-agent': 'Mozilla/5.0 (compatible; SloikowyPlan/1.0)', accept: 'text/html' },
    });
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('html')) return json({ image: null });
    const html = await readHead(res);
    const found = findMeta(html, ['og:image:secure_url', 'og:image', 'og:image:url', 'twitter:image', 'twitter:image:src']);
    if (!found) return json({ image: null });
    const image = new URL(found, res.url || target).toString();
    return json({ image: image.startsWith('https://') || image.startsWith('http://') ? image : null });
  } catch {
    return json({ image: null });
  }
}
