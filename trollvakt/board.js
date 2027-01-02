/* Towerheim – poengtavlene på nett: én for hvert brett, én for Endeløs vakt og en total. Slik snakker den med serveren: se publisering/poengtavle.md.
   TowerBoard.connect(adresse) gir { top(brett), send(brett, innhold) }, eller null uten adresse. Da viser spillet bare spillerens egne poeng. */
(function (root) {
  function connect(url, o = {}) {
    if (!url) return null;
    const get = o.fetch || ((...a) => fetch(...a));
    async function call(method, m, body) {
      const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
      try {
        const r = await get(m ? url + '?m=' + encodeURIComponent(m) : url, { method, signal: stop.signal, credentials: 'omit', ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
        if (!r.ok) throw new Error('status ' + r.status);
        const q = await r.json(); if (!Array.isArray(q.top)) throw new Error('feil svar');
        // Tallene og navnene kommer fra andre spillere, så bare kjente felter med riktig slag slippes inn
        return { m: q.m, top: q.top.slice(0, 100).map(e => ({ n: String(e.n || '').slice(0, 16), p: Math.max(0, Math.floor(+e.p || 0)), w: Math.max(0, Math.floor(+e.w || 0)), h: String(e.h || ''), c: Math.max(0, Math.floor(+e.c || 0)), me: !!e.me })), place: +q.place || 0 };
      } finally { clearTimeout(t); }
    }
    return { top: m => call('GET', m), send: (m, body) => call('POST', m, body) };
  }
  root.TowerBoard = { connect };
})(typeof self !== 'undefined' ? self : this);
