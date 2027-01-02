/* Towerheim – dagens utfordring, ekspedisjoner og egne brett. Bare data og regning: ingen DOM, kan testes i Node.
   Ingen av dem gir medaljer eller XP, for motoren regner alt med en mode som fritt (free i engine.js). */
(function (root, make) {
  const api = make(typeof module === 'object' && module.exports ? require('./engine.js') : root.TrollvaktEngine);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.TowerModes = api;
})(typeof self !== 'undefined' ? self : this, function (E) {
  // ---------- Hvor harde brettene er ----------
  // Styrken i den siste bølgen på brett 1, 5, 10 osv. (logaritme), jevnet ut. Brukes når et annet brett skal være «som brett n»
  const CURVE = [[1, 1.4], [3, 2.9], [5, 4.2], [10, 5.5], [15, 6.3], [20, 7], [25, 7.3], [30, 7.8], [35, 8.3], [40, 8.9], [45, 9.5], [50, 10.1]];
  const power = n => { let i = CURVE.findIndex(q => q[0] >= n); if (i < 1) i = 1; const [a, x] = CURVE[i - 1], [b, y] = CURVE[i]; return Math.exp(x + (y - x) * (n - a) / (b - a)); };
  const climb = w => Math.pow(1.135, w - 1) * (w > 20 ? Math.pow(1.06, w - 20) : 1);
  // Færre bølger gir mindre gull å bygge for, så korte brett møter litt svakere fiender
  const hpLike = (n, waves) => power(n) / climb(waves) * Math.min(1, 0.35 + 0.65 * waves / 20);

  // ---------- Dagens utfordring ----------
  // Datoen bestemmer alt: brettet, helten og to regler. Alle får de samme oppgraderingene (KIT), så den er lik for en ny og en gammel spiller.
  const dayKey = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  const dateOf = k => new Date(Math.floor(k / 10000), Math.floor(k / 100) % 100 - 1, k % 100), shift = (k, n) => { const d = dateOf(k); d.setDate(d.getDate() + n); return dayKey(d); };
  const dice = seed => { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // Oppgraderinger for en bestemt sum, kjøpt billigst først. Brukes til dagens utfordring og i barnemodus
  const even = tech => { for (const t in E.MORE) for (const q of ['d', 'r']) { const n = Math.min(E.EXTRA[t + '_' + q].cost.length, tech['bue_' + q] || 0); if (n) tech[t + '_' + q] = n; } return tech; }; // de nye tårnene får det samme som bueskytteren
  const kit = sum => { const tech = {}; let left = sum; for (const id of ['ild', 'snipe', 'lyn', 'horn']) for (const need of chain(id)) if (!tech[need] && left >= E.TECH[need].cost[0]) { tech[need] = 1; left -= E.TECH[need].cost[0]; }
    for (;;) { const id = Object.keys(E.TECH).filter(id => E.techCost(tech, id) && E.techOpen(tech, id)).sort((a, b) => E.techCost(tech, a) - E.techCost(tech, b))[0], c = id && E.techCost(tech, id); if (!id || c > left) return even(tech); left -= c; tech[id] = (tech[id] || 0) + 1; } };
  const KIT = { ...kit(3200), lv5: 1 };
  // Barnemodus: oppgraderingene og helten vokser av seg selv etter hvor langt ut brettet (i, fra 0) ligger
  const kidPurse = i => Math.round(40 * (i + 1) + 15 * i * i), kidHero = i => { const n = Math.min(70, Math.round(i * 2.6)), q = k => Math.min(20, Math.floor(n * k)); return { dmg: q(0.35), hp: q(0.35), rate: q(0.2), move: q(0.1), t: ['w', 'w', 'w', 'w', 'w', 'w', 'w'].slice(0, Math.floor((q(0.35) * 2 + q(0.2) + q(0.1)) / 10)) }; };
  function chain(id) { const out = [], go = k => { for (const q of E.TECH[k].need || []) go(E.needOf(q)[0]); if (!out.includes(k)) out.push(k); }; go(id); return out; }
  const KITHERO = { dmg: 6, hp: 5, rate: 5, move: 4, t: ['w', 'w'] };
  const DAILY = { dalen: 41, enga: 50, fjellet: 41, skogen: 32, elva: 32, kysten: 28, krysset: 47, kanalen: 30, fjorden: 28, spiralen: 39, tvilling: 16, ruinene: 18, myra: 32, passet: 30, sjoene: 23, porten: 23, bekken: 39, lunden: 34, broen: 47, taarnet: 36, sletta: 34, kleiva: 26, tunet: 36, gaffelen: 16 };
  const RULES = ['swift', 'swarm', 'giants', 'rich', 'poor', 'glass', 'sun', 'far', 'few', 'low', 'dark'], CLASH = [['swarm', 'giants'], ['rich', 'poor'], ['few', 'low'], ['glass', 'dark']], RULEHP = { low: 0.85, dark: 0.95 };
  const setup = (base, hp, rules, waves, more) => ({ plan: { id: base.id, mood: base.id, waves, hp: hp * rules.reduce((a, r) => a * (RULEHP[r] || 1), 1), paths: base.paths, air: base.air, grid: base.grid, ...(rules.includes('dark') ? { rule: 'dark' } : {}) }, mods: rules.filter(r => E.MODS[r]), ch: rules.filter(r => E.CHALLENGES[r]), ...more });
  function daily(key = dayKey()) {
    const roll = dice(key), pick = l => l[Math.floor(roll() * l.length)], id = pick(Object.keys(DAILY)), a = pick(RULES), b = pick(RULES.filter(r => r !== a && !CLASH.some(c => c.includes(a) && c.includes(r)))), cls = pick(Object.keys(E.HEROES));
    // Åtte tårn, de samme for alle: fire av de første, så noen av de nye, med minst ett mot hver slags fiende
    const mix = (l, n) => { const q = [...l], out = []; while (out.length < n) out.push(q.splice(Math.floor(roll() * q.length), 1)[0]); return out; }, deck = [...new Set(['bue', ...mix(['stein', 'frost', 'gift', 'lyn', 'snipe', 'ild', 'horn'], 3), ...mix(Object.keys(E.MORE).filter(t => t !== 'gruve'), 4)])];
    for (const f of ['berg', 'varg', 'smaa']) if (!deck.some(t => E.GOOD[f].includes(t))) deck[deck.length - 1] = E.GOOD[f][Math.floor(roll() * 2)];
    return { key, map: id, rules: [a, b], deck: Object.keys(E.TOWERS).filter(t => deck.includes(t)), cls, tech: KIT, hero: KITHERO, seed: key, ...setup(E.mapOf(id), DAILY[id], [a, b], 12, { mode: 'daily', info: { key } }) };
  }
  const DAYGIFTS = [1, 3, 7, 14, 30], daysDone = p => Object.keys(p.days || {}).length; // så mange klarte utfordringer gir hvert sitt utstyr, se GEAR i feats.js

  // ---------- Ekspedisjoner ----------
  // Flere brett på rad med de samme reglene. Spilleren har med sine egne oppgraderinger, og livene følger med fra brett til brett
  const TRIPS = [
    { id: 'x_coast', open: 10, waves: 8, rules: ['swift'], legs: [['elva', 23], ['kysten', 21], ['krysset', 21], ['kanalen', 21]] },
    { id: 'x_giants', open: 25, waves: 10, rules: ['giants', 'sun'], legs: [['passet', 48], ['bekken', 53], ['lunden', 52], ['broen', 86], ['tunet', 65]] },
    { id: 'x_night', open: 40, waves: 10, rules: ['dark', 'far'], legs: [['kleiva', 491], ['sikksakk', 924], ['dammen', 778], ['vinden', 486], ['festningen', 1522]] }
  ], MEND = 3; // liv man får igjen mellom brettene
  const trip = id => TRIPS.find(t => t.id === id);
  const leg = (id, n, lives) => { const t = trip(id), [map, hp] = t.legs[n]; return { map, rules: t.rules, ...setup(E.mapOf(map), hp, t.rules, t.waves, { mode: 'trip', info: { id, leg: n } }), lives }; };

  // ---------- Egne brett ----------
  // Et brett er { route: [[x, y], ...] (hjørnene, fra toppen), grid, waves, tag, like }. Koden er de samme tallene pakket i bokstaver, med en sjekksum.
  // Koder kommer fra fremmede, så decode lager brettet på nytt fra tallene og check avviser alt som ikke er et ekte brett. Det følger aldri tekst med en kode.
  const W = E.COLS, H = E.ROWS, WAVES = [10, 15, 20], TAGS = [['mixed', 'krysset'], ['swarm', 'enga'], ['fast', 'bekken'], ['air', 'kysten'], ['heavy', 'passet'], ['heal', 'lunden'], ['split', 'tvilling'], ['shield', 'porten'], ['ghost', 'ruinene'], ['dig', 'knuten'], ['all', 'tronen']];
  const LIKE = [1, 3, 5, 8, 12, 16, 20, 25, 30, 35, 40, 45, 50], STEP = [[0, 1], [1, 0], [0, -1], [-1, 0]], ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', MOST = 30;
  // Rutene veien går over, i rekkefølge, uten den utenfor brettet
  const cells = route => { const out = []; for (let i = 1; i < route.length; i++) { const [ax, ay] = route[i - 1], [bx, by] = route[i], n = Math.abs(bx - ax) + Math.abs(by - ay); for (let k = 1; k <= n; k++) out.push([ax + Math.sign(bx - ax) * k, ay + Math.sign(by - ay) * k]); } return out; };
  // Svarer med navnet på feilen, eller null når brettet kan spilles
  function check(m) {
    const r = m && m.route; if (!Array.isArray(r) || r.length < 2 || r.length > MOST + 1) return 'road';
    if (!r.every((p, i) => Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 0 && p[0] < W && p[1] >= (i ? 0 : -1) && p[1] < H) || r[0][1] !== -1) return 'road';
    for (let i = 1; i < r.length; i++) { const dx = r[i][0] - r[i - 1][0], dy = r[i][1] - r[i - 1][1]; if (!dx === !dy) return 'road'; if (i === 1 && dy <= 0) return 'road'; if (i > 1 && !dx === (r[i - 1][0] === r[i - 2][0])) return 'road'; }
    const c = cells(r), by = {}; for (const [x, y] of c) by[x + ',' + y] = (by[x + ',' + y] || 0) + 1; if (Object.values(by).some(n => n > 2)) return 'cross'; if (c.length < 12) return 'short'; if (c.length > 110) return 'road';
    if (!Array.isArray(m.grid) || m.grid.length !== H || !m.grid.every(q => typeof q === 'string' && q.length === W && /^[.TSW]+$/.test(q))) return 'grid';
    if (m.grid.reduce((a, q, y) => a + [...q].filter((k, x) => k === '.' && !by[x + ',' + y]).length, 0) < 5) return 'room';
    if (!WAVES.includes(m.waves) || !TAGS.some(t => t[0] === m.tag) || !LIKE.includes(m.like)) return 'grid';
    return null;
  }
  const sum = bits => { let a = 2166136261; for (const b of bits) a = Math.imul(a ^ b + 7, 16777619) >>> 0; return (a ^ a >>> 12) & 4095; };
  function encode(m) {
    if (check(m)) return null; const bits = [], put = (v, n) => { for (let i = n - 1; i >= 0; i--) bits.push(v >> i & 1); }, on = new Set(cells(m.route).map(String));
    put(1, 4); put(WAVES.indexOf(m.waves), 2); put(TAGS.findIndex(t => t[0] === m.tag), 4); put(LIKE.indexOf(m.like), 4); put(m.route[0][0], 4); put(m.route.length - 2, 5);
    for (let i = 1; i < m.route.length; i++) { const dx = m.route[i][0] - m.route[i - 1][0], dy = m.route[i][1] - m.route[i - 1][1]; put(STEP.findIndex(s => s[0] === Math.sign(dx) && s[1] === Math.sign(dy)), 2); put(Math.abs(dx + dy) - 1, 4); }
    m.grid.forEach((q, y) => [...q].forEach((k, x) => put(on.has(x + ',' + y) ? 0 : '.TSW'.indexOf(k), 2))); put(sum(bits), 12); while (bits.length % 6) bits.push(0);
    let s = 'TW'; for (let i = 0; i < bits.length; i += 6) s += ABC[parseInt(bits.slice(i, i + 6).join(''), 2)]; return s;
  }
  function decode(text) {
    if (typeof text !== 'string' || text.length > 400) return null; const s = text.trim().replace(/\s+/g, ''); if (!/^TW[\w-]{40,90}$/.test(s)) return null;
    const bits = [...s.slice(2)].flatMap(k => { const v = ABC.indexOf(k); return [5, 4, 3, 2, 1, 0].map(i => v >> i & 1); }); let at = 0; const get = n => { let v = 0; while (n--) { if (at >= bits.length) v = NaN; v = v * 2 + bits[at++]; } return v; };
    if (get(4) !== 1) return null; const m = { waves: WAVES[get(2)], tag: (TAGS[get(4)] || [])[0], like: LIKE[get(4)] }, x0 = get(4), n = get(5) + 1; m.route = [[x0, -1]];
    for (let i = 0; i < n; i++) { const [dx, dy] = STEP[get(2)] || [0, 0], l = get(4) + 1, [x, y] = m.route[i]; m.route.push([x + dx * l, y + dy * l]); }
    m.grid = Array.from({ length: H }, () => Array.from({ length: W }, () => '.TSW'[get(2)]).join('')); const end = at; if (get(12) !== sum(bits.slice(0, end)) || bits.length - at > 5 || bits.slice(at).some(b => b) || check(m)) return null;
    return m;
  }
  // Brettet slik motoren vil ha det. Flygerne tar snarveier mellom punkter langs veien
  function toPlan(m) {
    const c = cells(m.route), at = k => c[Math.min(c.length - 1, Math.floor(c.length * k))], on = new Set(c.map(String)), end = m.route[m.route.length - 1];
    const air = [m.route[0], at(.3), at(.62), end].filter((p, i, l) => !i || p[0] !== l[i - 1][0] || p[1] !== l[i - 1][1]);
    return { id: 'own', mood: TAGS.find(t => t[0] === m.tag)[1], waves: m.waves, hp: hpLike(m.like, m.waves), paths: [m.route], air: [air], grid: m.grid.map((q, y) => [...q].map((k, x) => on.has(x + ',' + y) ? '.' : k).join('')) };
  }
  const own = m => ({ mode: 'own', plan: toPlan(m), info: { code: encode(m) } });
  const mapsOf = p => (p.maps || []).filter(q => !q.x), MAXMAPS = 20;
  const putMap = (p, c, old) => { const now = Date.now(); p.maps = [{ c, at: now }, ...(p.maps || []).filter(q => q.c !== c && q.c !== old), ...(old && old !== c ? [{ c: old, at: now, x: 1 }] : [])].slice(0, 60); }, dropMap = (p, c) => { p.maps = [{ c, at: Date.now(), x: 1 }, ...(p.maps || []).filter(q => q.c !== c)].slice(0, 60); };

  // ---------- Treningsplassen ----------
  // Et fast brett der spilleren bygger fritt og selv velger hvilke fiender som kommer
  const YARD = { id: 'yard', mood: 'dalen', waves: 999, hp: 1, paths: [[[1, -1], [1, 3], [7, 3], [7, 7], [1, 7], [1, 10], [7, 10], [7, 11]]], air: [[[1, -1], [7, 4], [2, 8], [7, 11]]], grid: ['T.......T', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', 'T.......T'] };
  const yardPower = n => power(n) * 0.55;

  // ---------- Leksikonet ----------
  // Fiendene og sjefene spilleren har møtt ('smaa', 'k_rush'). Fra før leksikonet fantes, regnes de ut fra brettene som er åpnet
  const KINDS = ['smaa', 'varg', 'ravn', 'berg', 'lege', 'dele', 'unge', 'skjold', 'skygge', 'grave'], BOSSES = [...Object.keys(E.KINGS), 'all'];
  function metOf(p) {
    const out = { ...p.met }, top = E.openTo(p); E.MAPS.forEach((m, i) => { if (i >= top && !p.done.includes(m.id)) return; for (const q of E.MOOD[m.id].list) for (const k of q.split(' ')) { const t = k.split(':')[0]; out[t] = 1; if (t === 'dele') out.unge = 1; } out.smaa = 1; for (let n = 10; n < m.waves; n += 10) out['k_' + E.kingOf(m.id, n, m.waves)] = 1; out['k_' + E.kingOf(m.id, m.waves, m.waves)] = 1; }); return out;
  }
  return { kit, kidPurse, kidHero, power, hpLike, dayKey, dateOf, shift, daily, DAILY, KIT, KITHERO, RULES, DAYGIFTS, daysDone, TRIPS, MEND, trip, leg, WAVES, TAGS, LIKE, MOST, cells, check, encode, decode, toPlan, own, mapsOf, MAXMAPS, putMap, dropMap, YARD, yardPower, KINDS, BOSSES, metOf };
});
