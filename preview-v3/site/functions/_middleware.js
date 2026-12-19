// Basic認証（全パス）。PREVIEW_USER / PREVIEW_PASS が未設定の場合は全アクセスを拒否（fail-closed）。
export async function onRequest(context) {
  const { request, env, next } = context;
  const u = env.PREVIEW_USER, p = env.PREVIEW_PASS;
  const deny = (status) => new Response(status === 503 ? 'Preview not configured' : 'Authentication required', {
    status,
    headers: { 'WWW-Authenticate': 'Basic realm="Pass Support preview", charset="UTF-8"', 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' },
  });
  if (!u || !p) return deny(503);
  const h = request.headers.get('Authorization') || '';
  if (!h.startsWith('Basic ')) return deny(401);
  let dec;
  try { const b = atob(h.slice(6)); dec = new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0))); } catch { return deny(401); }
  const i = dec.indexOf(':');
  const ok = i > -1 && await eq(dec.slice(0, i), u) && await eq(dec.slice(i + 1), p);
  return ok ? next() : deny(401);
}
async function eq(a, b) {
  const e = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', e.encode(a)), crypto.subtle.digest('SHA-256', e.encode(b))]);
  const A = new Uint8Array(x), B = new Uint8Array(y); let d = 0;
  for (let k = 0; k < A.length; k++) d |= A[k] ^ B[k];
  return d === 0;
}
