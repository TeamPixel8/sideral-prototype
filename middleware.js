/*
  Password gate for the Vercel preview site.

  Vercel runs this file before every request (it is called "Edge Middleware").
  - No valid cookie: every address shows the coming-soon page (dist/coming-soon.html). Nothing else is served.
  - The password box on that page posts to /unlock. The right password sets a cookie for 14 days.
  - /lock removes the cookie (use it to check what visitors see).

  The password is NOT in this file. LOCK is a one-way fingerprint of it, so it is safe in a public repository.
  To change the password: npm run password -- "the new password"   (then commit and push)
  To open the site to everyone again: delete this file (then commit and push).
  This file does nothing on a Shopify store or in the local preview.
*/
const LOCK = '6438198731a03bc98d7dbd538bc5ef7ace13480a2290bc3705e6cf57a85516ec';
const COOKIE = 'sideral_preview';
const DAYS = 14;

async function sha256(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

/* The cookie holds a key made from the password. It is valid when its own fingerprint equals LOCK. */
const keyFor = (password) => sha256('sideral-preview-key:' + password);
const opens = async (key) => /^[0-9a-f]{64}$/.test(key) && (await sha256('sideral-preview-lock:' + key)) === LOCK;

const redirect = (location, cookie) => new Response(null, {
  status: 303,
  headers: { Location: location, 'Cache-Control': 'no-store', ...(cookie ? { 'Set-Cookie': cookie } : {}) },
});

export default async function middleware(request) {
  const url = new URL(request.url);

  if (url.pathname === '/unlock' && request.method === 'POST') {
    const form = await request.formData().catch(() => null);
    const key = await keyFor(String((form && form.get('password')) || '').trim());
    if (await opens(key)) return redirect('/', COOKIE + '=' + key + '; Path=/; Max-Age=' + DAYS * 86400 + '; HttpOnly; Secure; SameSite=Lax');
    return redirect('/#wrong');
  }
  if (url.pathname === '/lock') return redirect('/', COOKIE + '=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax');

  const match = (request.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  if (match && (await opens(match[1]))) return new Response(null, { headers: { 'x-middleware-next': '1' } }); // let the request through

  /* Locked: show the coming-soon page, whatever was asked for */
  return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/coming-soon.html', url).href, 'Cache-Control': 'no-store' } });
}
