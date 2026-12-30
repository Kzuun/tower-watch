// Serveren for lagret framgang i Tower Watch. Grensesnittet er beskrevet i lagring-api.md.
// Egen Worker `towerdefence-api` på ruten gamemfd.app/towerdefence/api/*, adskilt fra spillet i Workeren `towerdefence`.
// Bindinger: DB (D1), GUESS og MAKE (rate limit), GOOGLE_CLIENT_ID (tekst, tom til Google er satt opp).
const BASE = '/towerdefence/', API = BASE + 'api/';
const DAY = 864e5, YEAR = 365 * DAY, MAX = 64 * 1024;
const ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // uten I, L, O og U, så koden er lett å skrive av

class Fail extends Error { constructor(status, code, more) { super(code); this.status = status; this.body = { error: code, ...more }; } }
const json = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...headers } });
const enc = new TextEncoder();
const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const random = n => b64(crypto.getRandomValues(new Uint8Array(n)));
const hash = async s => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(s))));
const newCode = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => ABC[b & 31]).join(''); // 60 bit
const pretty = c => c.match(/.{4}/g).join('-');
const cleanCode = c => String(c || '').toUpperCase().replace(/[\s-]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
const codeHash = c => hash('code:' + c);

const cookies = req => Object.fromEntries((req.headers.get('Cookie') || '').split(/;\s*/).filter(Boolean).map(c => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; }));
const cookie = (name, value, path, age, site) => `${name}=${value}; Path=${path}; Max-Age=${age}; HttpOnly; Secure; SameSite=${site}`;
const keepIn = token => cookie('tw_session', token, BASE, YEAR / 1000, 'Lax');
const flow = (value, age) => cookie('tw_flow', value, API + 'google/', age, 'None'); // Google svarer med POST fra sitt eget nettsted

async function body(req) {
  if (!(req.headers.get('Content-Type') || '').startsWith('application/json')) throw new Fail(400, 'bad_request');
  if (+req.headers.get('Content-Length') > MAX + 1024) throw new Fail(413, 'too_big');
  const text = await req.text(); if (enc.encode(text).length > MAX + 1024) throw new Fail(413, 'too_big');
  let b; try { b = JSON.parse(text || '{}'); } catch { throw new Fail(400, 'bad_request'); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw new Fail(400, 'bad_request');
  return b;
}
function pack(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Fail(400, 'bad_request');
  const s = JSON.stringify(data); if (enc.encode(s).length > MAX) throw new Fail(413, 'too_big');
  return s;
}
const slow = async (limiter, req) => { if (!(await limiter.limit({ key: req.headers.get('CF-Connecting-IP') || 'x' })).success) throw new Fail(429, 'slow_down'); };

const view = p => p && { id: p.id, code: !!p.code_hash, google: !!p.google_sub, rev: p.rev };
const COLS = 'p.id, p.code_hash, p.google_sub, p.rev';
async function byToken(env, token) {
  if (!token) return null;
  const h = await hash(token);
  const p = await env.DB.prepare(`SELECT ${COLS}, s.expires FROM sessions s JOIN players p ON p.id = s.player_id WHERE s.token_hash = ? AND s.expires > ?`).bind(h, Date.now()).first();
  return p && { ...p, token, tokenHash: h };
}
const who = (req, env) => byToken(env, cookies(req).tw_session);
async function must(req, env) { const p = await who(req, env); if (!p) throw new Fail(401, 'signed_out'); return p; }
const openSession = async (env, id, token) => env.DB.prepare('INSERT INTO sessions (token_hash, player_id, expires) VALUES (?, ?, ?)').bind(await hash(token), id, Date.now() + YEAR);
const dropSession = async (env, token) => env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await hash(token || ''));

const routes = {
  async 'GET me'(req, env) {
    const p = await who(req, env), head = {};
    if (p && p.expires < Date.now() + YEAR - 30 * DAY) { // fornyes høyst en gang i måneden
      await env.DB.prepare('UPDATE sessions SET expires = ? WHERE token_hash = ?').bind(Date.now() + YEAR, p.tokenHash).run();
      head['Set-Cookie'] = keepIn(p.token);
    }
    return json({ api: 1, logins: { guest: true, google: !!env.GOOGLE_CLIENT_ID }, player: view(p) }, 200, head);
  },
  async 'POST guest'(req, env) {
    const b = await body(req), data = b.data == null ? null : pack(b.data); await slow(env.MAKE, req);
    const id = random(9), code = newCode(), token = random(32), h = await codeHash(code), rev = data ? 1 : 0, now = Date.now();
    await env.DB.batch([
      env.DB.prepare('INSERT INTO players (id, code_hash, rev, data, saved, created) VALUES (?, ?, ?, ?, ?, ?)').bind(id, h, rev, data, data ? now : 0, now),
      await openSession(env, id, token), await dropSession(env, cookies(req).tw_session),
    ]);
    return json({ code: pretty(code), player: view({ id, code_hash: h, rev }) }, 201, { 'Set-Cookie': keepIn(token) });
  },
  async 'POST login'(req, env) {
    const c = cleanCode((await body(req)).code); await slow(env.GUESS, req);
    const p = c.length === 12 && await env.DB.prepare(`SELECT ${COLS} FROM players p WHERE p.code_hash = ?`).bind(await codeHash(c)).first();
    if (!p) throw new Fail(404, 'unknown_code');
    const token = random(32); await env.DB.batch([await openSession(env, p.id, token), await dropSession(env, cookies(req).tw_session)]);
    return json({ player: view(p) }, 200, { 'Set-Cookie': keepIn(token) });
  },
  async 'POST code'(req, env) {
    await body(req); const p = await must(req, env); await slow(env.MAKE, req);
    const code = newCode(), h = await codeHash(code);
    await env.DB.prepare('UPDATE players SET code_hash = ? WHERE id = ?').bind(h, p.id).run();
    return json({ code: pretty(code), player: view({ ...p, code_hash: h }) });
  },
  async 'GET progress'(req, env) {
    const p = await must(req, env), r = await env.DB.prepare('SELECT rev, saved, data FROM players WHERE id = ?').bind(p.id).first();
    return json({ rev: r.rev, saved: r.saved, data: r.data ? JSON.parse(r.data) : null });
  },
  async 'PUT progress'(req, env) {
    const b = await body(req), data = pack(b.data); if (!Number.isInteger(b.rev) || b.rev < 0) throw new Fail(400, 'bad_request');
    const p = await must(req, env);
    const ok = await env.DB.prepare('UPDATE players SET data = ?, saved = ?, rev = rev + 1 WHERE id = ? AND rev = ? RETURNING rev').bind(data, Date.now(), p.id, b.rev).first();
    if (ok) return json({ rev: ok.rev });
    const r = await env.DB.prepare('SELECT rev, saved, data FROM players WHERE id = ?').bind(p.id).first();
    if (!r) throw new Fail(401, 'signed_out');
    throw new Fail(409, 'conflict', { rev: r.rev, saved: r.saved, data: r.data ? JSON.parse(r.data) : null });
  },
  async 'POST logout'(req, env) {
    await body(req); await (await dropSession(env, cookies(req).tw_session)).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('tw_session', '', BASE, 0, 'Lax') });
  },
  async 'DELETE me'(req, env) {
    await body(req); const p = await must(req, env);
    await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE player_id = ?').bind(p.id), env.DB.prepare('DELETE FROM players WHERE id = ?').bind(p.id)]);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('tw_session', '', BASE, 0, 'Lax') });
  },
  // Google: OpenID Connect med id_token og form_post. Det trengs ingen hemmelig nøkkel, for svaret er signert av Google
  // og må ha en nonce som bare denne nettleseren kjenner. Innloggingen fra før følger med i samme kapsel, siden
  // en Lax-kapsel ikke sendes når Google poster tilbake.
  async 'GET google/start'(req, env) {
    if (!env.GOOGLE_CLIENT_ID) throw new Fail(404, 'not_found');
    const secret = random(32), old = cookies(req).tw_session || '';
    const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, response_type: 'id_token', response_mode: 'form_post', scope: 'openid', prompt: 'select_account',
      redirect_uri: new URL(API + 'google/callback', req.url).href, nonce: await hash('nonce:' + secret), state: await hash('state:' + secret) });
    return new Response(null, { status: 302, headers: { Location: 'https://accounts.google.com/o/oauth2/v2/auth?' + q, 'Cache-Control': 'no-store', 'Set-Cookie': flow(secret + '.' + old, 600) } });
  },
  async 'POST google/callback'(req, env) {
    const back = (how, token) => { const h = new Headers({ Location: BASE + '?login=' + how, 'Cache-Control': 'no-store' }); h.append('Set-Cookie', flow('', 0)); if (token) h.append('Set-Cookie', keepIn(token)); return new Response(null, { status: 303, headers: h }); };
    try {
      const [secret, old] = (cookies(req).tw_flow || '').split('.'), f = new URLSearchParams((await req.text()).slice(0, 16384));
      if (!env.GOOGLE_CLIENT_ID || !secret || f.get('state') !== await hash('state:' + secret)) return back('failed');
      if (f.get('error')) return back(f.get('error') === 'access_denied' ? 'cancelled' : 'failed');
      const sub = await googleSub(f.get('id_token') || '', env.GOOGLE_CLIENT_ID, await hash('nonce:' + secret));
      const now = await byToken(env, old), token = random(32), find = () => env.DB.prepare('SELECT id FROM players WHERE google_sub = ?').bind(sub).first();
      let p = await find(), how = 'google';
      if (p) { if (now && now.id !== p.id) how = 'switched'; }
      else if (now && !now.google_sub) { await env.DB.prepare('UPDATE players SET google_sub = ? WHERE id = ? AND google_sub IS NULL').bind(sub, now.id).run(); p = await find(); how = 'linked'; }
      else { await env.DB.prepare('INSERT INTO players (id, google_sub, created) VALUES (?, ?, ?) ON CONFLICT DO NOTHING').bind(random(9), sub, Date.now()).run(); p = await find(); if (now) how = 'switched'; }
      if (!p) return back('failed');
      await env.DB.batch([await openSession(env, p.id, token), await dropSession(env, old)]);
      return back(how, token);
    } catch (e) { console.error('google', e && e.message); return back('failed'); }
  },
};

// Sjekker signatur, mottaker, utsteder, tid og nonce, og gir kontoens faste id
async function googleSub(jwt, aud, nonce) {
  const [h, p, s] = jwt.split('.'); if (!s) throw new Error('jwt');
  const read = x => JSON.parse(new TextDecoder().decode(unb64(x))), head = read(h), c = read(p), t = Date.now() / 1000;
  if (head.alg !== 'RS256') throw new Error('alg');
  const keys = (await (await fetch('https://www.googleapis.com/oauth2/v3/certs', { cf: { cacheTtl: 3600 } })).json()).keys;
  const jwk = keys.find(k => k.kid === head.kid); if (!jwk) throw new Error('kid');
  const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, unb64(s), enc.encode(h + '.' + p))) throw new Error('signature');
  if (c.aud !== aud || !['https://accounts.google.com', 'accounts.google.com'].includes(c.iss)) throw new Error('aud');
  if (!(c.exp > t - 60) || !(c.iat < t + 300)) throw new Error('time');
  if (!nonce || c.nonce !== nonce || !c.sub) throw new Error('nonce');
  return String(c.sub);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), name = req.method + ' ' + (url.pathname.startsWith(API) ? url.pathname.slice(API.length) : ''), run = Object.hasOwn(routes, name) && routes[name];
    try {
      if (!run) throw new Fail(404, 'not_found');
      if (req.method !== 'GET' && name !== 'POST google/callback' && req.headers.get('Origin') !== url.origin) throw new Fail(403, 'bad_origin');
      return await run(req, env);
    } catch (e) {
      if (e instanceof Fail) return json(e.body, e.status);
      console.error(name, e && e.message); return json({ error: 'unavailable' }, 503);
    }
  },
};
