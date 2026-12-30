/* Tower Watch – framgang på nett, for testutgaven på gamemfd.app.
   Snakker med serveren som er beskrevet i publisering/lagring-api.md. Finnes den ikke, er `on` false, og alt lagres bare på enheten.
   view.js viser skjermene og får objektet herfra som mount-valget account.
   merge(a, b, base) kommer fra motoren og slår sammen to sett med framgang uten at noe går tapt. */
(function (root) {
  function connect({ merge, base = 'api/', key = 'trollvakt-konto', gap = 10000, retry = 60000, fetch: get = (...a) => root.fetch(...a) }) {
    // id: spilleren framgangen på enheten hører til. rev og base: versjonen på serveren vi bygger på, og XP tjent i den.
    // sent: tidsstemplene på det siste vi prøvde å lagre, så et svar som ble borte på veien ikke teller dobbelt.
    let me = {}, game = null, busy = null, timer = 0, lastPut = 0;
    try { me = JSON.parse(root.localStorage.getItem(key)) || {}; } catch (e) { /* uten lagring */ }
    const keep = () => { try { root.localStorage.setItem(key, JSON.stringify(me)); } catch (e) { /* uten lagring */ } };
    const api = {
      on: false, google: false, player: null, offline: false, came: null, onChange: null,
      get code() { return me.code || null; }, get saved() { return !me.dirty; }, get known() { return !!me.id; }
    };
    const tell = () => { if (api.onChange) api.onChange(); };
    async function call(method, path, body, more) {
      let r, q = null; try { r = await get(base + path, { method, cache: 'no-store', ...(method === 'GET' ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) }), ...more }); } catch (e) { throw Object.assign(new Error('offline'), { code: 'offline' }); }
      try { q = await r.json(); } catch (e) { /* ikke JSON */ }
      if (r.ok && q) return q; const code = q && q.error || 'unavailable';
      if (code === 'signed_out') { api.player = null; tell(); }
      throw Object.assign(new Error(code), { code, body: q });
    }
    const ours = () => api.player && api.player.id === me.id; // framgangen på enheten hører til den som er innlogget
    const worth = p => p && p.earned || 0;
    // Tar imot det serveren har. Er framgangen på enheten en annen spillers, blir den ikke blandet inn.
    async function meet(player, code) {
      const r = await call('GET', 'progress'), mine = !me.id || me.id === player.id;
      if (!mine) { game.set(r.data); me = { id: player.id, rev: r.rev, base: worth(r.data) }; }
      else {
        const same = me.id === player.id; if (!same) me = { base: 0, dirty: true };
        if (r.rev !== (me.rev || 0) && r.data) take(r); else me.rev = r.rev;
        if (!r.rev) me.dirty = true;
        me.id = player.id;
      }
      if (code) me.code = code; api.player = player; api.offline = false; keep(); tell(); if (me.dirty) await push().catch(() => {});
    }
    // Legger det nye fra serveren sammen med det enheten har gjort siden sist
    function take(r) {
      const mine = game.get(), own = (me.sent || []).includes(r.data.at);
      if (!own) game.set(me.dirty ? merge(mine, r.data, me.base || 0) : r.data);
      me.rev = r.rev; me.base = worth(r.data); if (own) me.dirty = mine.at !== r.data.at;
    }
    function push(more) {
      if (busy) return busy; if (!ours()) return Promise.resolve(); clearTimeout(timer); timer = 0;
      const run = async () => {
        for (let n = 0; n < 4; n++) {
          const data = JSON.parse(JSON.stringify(game.get())); me.sent = [...(me.sent || []), data.at].slice(-6); keep(); lastPut = Date.now();
          try { const r = await call('PUT', 'progress', { rev: me.rev || 0, data }, more); me.rev = r.rev; me.base = worth(data); me.dirty = game.get().at !== data.at; api.offline = false; keep(); tell(); if (me.dirty) plan(gap); return; }
          catch (e) { if (e.code !== 'conflict') { if (e.code !== 'signed_out') { api.offline = true; plan(retry); } tell(); throw e; } if (e.body.data) take(e.body); else me.rev = e.body.rev; keep(); if (!me.dirty) { tell(); return; } }
        }
        plan(retry); throw Object.assign(new Error('conflict'), { code: 'conflict' });
      };
      return busy = run().finally(() => { busy = null; });
    }
    function plan(ms) { if (!timer && ours()) timer = setTimeout(() => { timer = 0; if (me.dirty) push().catch(() => {}); }, ms); }
    async function flush() { if (busy) await busy.catch(() => {}); if (me.dirty) await push(); }
    const forget = () => { clearTimeout(timer); timer = 0; me = {}; keep(); api.player = null; game.set(null); tell(); };

    return Object.assign(api, {
      // view.js gir oss get og set for framgangen. Løfte: ferdig når vi vet hvem som spiller.
      async start(g) {
        game = g; const q = root.location && new URLSearchParams(root.location.search).get('login');
        if (q) { api.came = q; const u = new URL(root.location.href); u.searchParams.delete('login'); root.history.replaceState(null, '', u); }
        root.document.addEventListener('visibilitychange', () => { if (!ours()) return; if (root.document.hidden) { if (me.dirty) push({ keepalive: true }).catch(() => {}); } else if (me.dirty) plan(0); });
        try { const r = await call('GET', 'me'); if (r.api !== 1) return; api.on = true; api.google = !!(r.logins && r.logins.google); if (r.player) { api.player = r.player; await meet(r.player); } }
        catch (e) { api.offline = true; if (me.id && !api.on) setTimeout(() => { if (!api.on) api.start2(); }, retry); }
        tell();
      },
      async start2() { try { const r = await call('GET', 'me'); if (r.api === 1) { api.on = true; api.google = !!(r.logins && r.logins.google); if (r.player) await meet(r.player); } } catch (e) { setTimeout(() => api.start2(), retry); } tell(); },
      changed() { if (!me.id) return; me.dirty = true; keep(); plan(Math.max(1500, gap - (Date.now() - lastPut))); },
      async guest() { const r = await call('POST', 'guest', {}); await fresh(r.player, r.code); return r.code; },
      async login(code) { const r = await call('POST', 'login', { code }); await fresh(r.player, code.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1').replace(/(.{4})(?=.)/g, '$1-')); },
      async newCode() { const r = await call('POST', 'code', {}); me.code = r.code; api.player = r.player; keep(); tell(); return r.code; },
      async googleStart() { if (api.player) await flush().catch(() => {}); root.location.href = base + 'google/start'; },
      async logout() { await flush(); await call('POST', 'logout', {}); forget(); },
      async remove() { if (busy) await busy.catch(() => {}); await call('DELETE', 'me', {}); forget(); }
    });
    // Rett etter innlogging. Svarer ikke serveren, husker vi koden og prøver å hente framgangen igjen senere.
    async function fresh(player, code) {
      if (me.id !== player.id) delete me.code; api.player = player;
      try { await meet(player, code); } catch (e) {
        if (!me.id || me.id === player.id) { me = { base: 0, ...me, id: player.id, code, dirty: true }; keep(); }
        const again = () => setTimeout(() => { if (api.player && api.player.id === player.id) meet(player, code).catch(again); }, retry); again(); if (player.rev) throw e;
      }
    }
  }
  root.TowerAccount = { connect };
  if (typeof module === 'object' && module.exports) module.exports = { connect };
})(typeof self !== 'undefined' ? self : this);
