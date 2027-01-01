/* Tower Watch – poengtavlen for Endeløs vakt på nett. Slik snakker den med serveren: se publisering/poengtavle.md.
   TowerBoard.connect(adresse) gir { top, send }, eller null uten adresse. Da viser spillet bare spillerens egne poeng. */
(function (root) {
  function connect(url, o = {}) {
    if (!url) return null;
    const get = o.fetch || ((...a) => fetch(...a));
    async function call(method, body) {
      const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
      try {
        const r = await get(url, { method, signal: stop.signal, credentials: 'omit', ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
        if (!r.ok) throw new Error('status ' + r.status);
        const q = await r.json(); if (!Array.isArray(q.top)) throw new Error('feil svar');
        // Tallene og navnene kommer fra andre spillere, så bare kjente felter med riktig slag slippes inn
        return { top: q.top.slice(0, 100).map(e => ({ n: String(e.n || '').slice(0, 16), p: Math.max(0, Math.floor(+e.p || 0)), w: Math.max(0, Math.floor(+e.w || 0)), h: String(e.h || ''), me: !!e.me })), place: +q.place || 0 };
      } finally { clearTimeout(t); }
    }
    return { top: () => call('GET'), send: run => call('POST', run) };
  }
  root.TowerBoard = { connect };
})(typeof self !== 'undefined' ? self : this);
