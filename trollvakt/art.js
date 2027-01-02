/* Towerheim – tegninger. Alt tegnes med kode på canvas, uten bildefiler. 1 rute = 40 enheter. */
(function (root) {
  const U = 40, TAU = Math.PI * 2;
  const rnd = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const fill = (c, col, draw) => { c.fillStyle = col; c.beginPath(); draw(c); c.fill(); };
  const ell = (c, col, x, y, a, b, r = 0) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, TAU); c.fill(); };
  const poly = (c, col, p) => { c.fillStyle = col; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); };
  const line = (c, col, w, p) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };

  // ---------- bevegelse, felles for begge tegnestilene ----------
  const ease = {
    // Rekylen etter et skudd: raskt opp, mykt tilbake. 0 er ro, 1 er helt ute
    kick(since, len) { if (!(since > 0) || since >= len) return 0; const a = Math.min(.055, len * .2); if (since < a) return Math.sin(since / a * Math.PI / 2); const q = 1 - (since - a) / (len - a); return q * q * (3 - 2 * q); },
    // Dirring som dør ut
    wobble: since => since > 0 && since < .8 ? Math.exp(-since * 7) * Math.sin(since * 26) : 0,
    // Fra 0 til 1 med et lite oversving. k er sekunder
    pop: k => !(k < .8) ? 1 : k <= 0 ? 0 : 1 - Math.exp(-k * 8) * Math.cos(k * 15),
    // Et slag: tar sats bakover, hogger fram og går tilbake. p går fra 0 til 1
    lunge: p => p < .42 ? -.4 * Math.sin(p / .42 * Math.PI / 2) : p < .54 ? -.4 + 1.4 * (p - .42) / .12 : .5 + .5 * Math.cos((p - .54) / .46 * Math.PI),
    // Satsen like før helten slår. cool er sekunder til neste slag
    wind: cool => cool > 0 && cool < .16 ? -.4 * Math.sin((1 - cool / .16) * Math.PI / 2) : 0,
    // Hvor stor en fiende er på vei ut av porten, eller når den nettopp har dukket opp
    grow: (f, time) => f.plain || f.y > 1 ? time - f.born < .4 ? Math.max(.1, ease.pop((time - f.born) * 1.6)) : 1 : f.d < 1.6 ? Math.min(1, .5 + Math.max(0, f.y + .5)) : 1,
    fight: (f, time) => f.stop && !f.under ? ease.lunge((time * 1.5 + f.id * .37) % 1) : 0
  };
  function spruce(c, x, y, k = 1, seed = 0) {
    c.save(); c.translate(x, y); c.scale(k, k);
    ell(c, 'rgba(12,40,34,.35)', 6, 13, 15, 5);
    c.fillStyle = '#5b3d28'; c.fillRect(-2.5, 6, 5, 8);
    const g = seed % 2 ? ['#1f5b45', '#2f7a55'] : ['#1a5046', '#2a6e58'];
    for (const [w, a, b] of [[15, 9, -9], [12, -1, -18], [8.5, -11, -27]]) {
      poly(c, g[0], [[-w, a], [0, b], [w, a], [w * .4, a + 3], [-w * .4, a + 3]]);
      poly(c, g[1], [[-w, a], [0, b], [w * .12, a + 1], [-w * .4, a + 3]]);
    }
    c.restore();
  }
  function boulder(c, x, y, k = 1, q = ['#6f7f80', '#a9b6b0', '#6fa04f']) {
    c.save(); c.translate(x, y); c.scale(k, k);
    ell(c, 'rgba(12,40,34,.35)', 4, 9, 17, 6);
    poly(c, q[0], [[-15, 8], [-13, -5], [-4, -13], [8, -10], [15, 0], [13, 9], [0, 12]]);
    poly(c, q[1], [[-15, 8], [-13, -5], [-4, -13], [8, -10], [1, -3], [-3, 11]]);
    fill(c, q[2], c => { c.moveTo(-13, -5); c.lineTo(-4, -13); c.lineTo(8, -10); c.quadraticCurveTo(-2, -6, -8, -3); });
    c.restore();
  }
  function farm(c, x, y) {
    c.save(); c.translate(x, y); c.scale(1.12, 1.12);
    ell(c, 'rgba(12,40,34,.4)', 6, 17, 27, 7);
    c.fillStyle = '#79817c'; c.fillRect(-20, 13, 40, 5);
    c.fillStyle = '#c23a22'; c.fillRect(-19, -5, 38, 19);
    c.fillStyle = '#9d2a18'; c.fillRect(6, -5, 13, 19);
    poly(c, '#9d2a18', [[6, -5], [12.5, -17], [19, -5]]);
    poly(c, '#5f8f45', [[-23, -3], [-14, -20], [12.5, -20], [5, -3]]);
    poly(c, '#7fb055', [[-23, -3], [-14, -20], [-8, -20], [-16, -3]]);
    line(c, '#f7f1df', 2, [[5, -3], [12.5, -19], [20.5, -3]]);
    c.fillStyle = '#f7f1df'; c.fillRect(-15, 1, 8, 7); c.fillRect(-3.5, 1, 6, 13); c.fillRect(9.5, 1, 6, 7);
    c.fillStyle = '#ffd76a'; c.fillRect(-14, 2, 6, 5); c.fillRect(10.5, 2, 4, 5);
    c.fillStyle = '#3c2a22'; c.fillRect(-2.5, 2, 4, 12);
    c.fillStyle = '#8a8f88'; c.fillRect(-9, -26, 5, 8);
    c.restore();
  }
  function cave(c, x, y) {
    poly(c, '#5d6d70', [[x - 30, y - 24], [x - 27, y + 3], [x - 15, y + 10], [x + 15, y + 10], [x + 27, y + 2], [x + 30, y - 24]]);
    poly(c, '#8c9b98', [[x - 30, y - 24], [x - 27, y + 3], [x - 15, y + 10], [x - 12, y - 8], [x, y - 16], [x + 12, y - 24]]);
    fill(c, '#1d2b2e', c => { c.moveTo(x - 14, y + 10); c.lineTo(x - 13, y - 4); c.quadraticCurveTo(x, y - 20, x + 13, y - 4); c.lineTo(x + 14, y + 10); });
  }

  // ---------- landskap per tema ----------
  function autumn(c, x, y, k = 1, seed = 0) {
    c.save(); c.translate(x, y); c.scale(k, k); ell(c, 'rgba(50,20,10,.35)', 5, 13, 14, 5);
    line(c, '#4a2c1e', 4, [[0, 13], [0, -4]]); line(c, '#4a2c1e', 2.4, [[0, 2], [7, -7]]);
    const g = seed % 2 ? ['#a63d1c', '#cf5a25'] : ['#b5651d', '#dd8a2c'];
    ell(c, g[0], 1, -11, 14, 12); ell(c, g[0], 8, -5, 8, 7); ell(c, g[1], -3, -14, 10, 8.5); ell(c, g[1], 6, -8, 4, 3.5); c.restore();
  }
  function snowtree(c, x, y, k = 1, seed = 0) {
    spruce(c, x, y, k, seed); c.save(); c.translate(x, y); c.scale(k, k);
    for (const [w, a, b] of [[15, 9, -9], [12, -1, -18], [8.5, -11, -27]]) poly(c, '#f7fbfc', [[-w * .62, a - (a - b) * .38], [0, b], [w * .5, a - (a - b) * .5], [w * .1, a - (a - b) * .36], [-w * .2, a - (a - b) * .22]]);
    c.restore();
  }
  function crystal(c, x, y, k = 1, seed = 0) {
    c.save(); c.translate(x, y); c.scale(k, k); ell(c, 'rgba(20,8,36,.45)', 4, 12, 15, 5);
    const g = seed % 2 ? ['#1c8f9c', '#4fd6d2', '#b8fff2'] : ['#8a3fa8', '#c86fdc', '#f3c4ff'];
    for (const [a, h, w] of [[-8, 17, 5], [8, 21, 5], [0, 33, 7]]) { poly(c, g[0], [[a - w, 11], [a - w, 11 - h * .7], [a, 11 - h], [a + w, 11 - h * .7], [a + w, 11], [a, 14]]); poly(c, g[1], [[a - w, 11], [a - w, 11 - h * .7], [a, 11 - h], [a, 14]]); line(c, g[2], 1, [[a - w, 11 - h * .7], [a, 11 - h]]); }
    c.restore();
  }
  function keep(c, x, y, a, b, roof, flag) { // steinborg
    c.save(); c.translate(x, y); ell(c, 'rgba(20,20,30,.4)', 6, 18, 29, 7);
    const wall = (l, tp, w, h) => { c.fillStyle = a; c.fillRect(l, tp, w, h); c.fillStyle = b; c.fillRect(l + w * .6, tp, w * .4, h); for (let i = 0; i < 3; i++) { c.fillStyle = i < 2 ? a : b; c.fillRect(l + i * (w - w / 4.5) / 2, tp - 4, w / 4.5, 5); } };
    wall(-12, -12, 24, 30); wall(-26, -6, 12, 24); wall(14, -6, 12, 24);
    poly(c, roof[0], [[-28, -8], [-20, -25], [-12, -8]]); poly(c, roof[1], [[-20, -25], [-12, -8], [-18, -8]]); poly(c, roof[0], [[12, -8], [20, -25], [28, -8]]); poly(c, roof[1], [[20, -25], [28, -8], [22, -8]]);
    fill(c, '#3a2718', c => { c.moveTo(-6, 18); c.lineTo(-6, 6); c.quadraticCurveTo(0, -2, 6, 6); c.lineTo(6, 18); }); line(c, '#7d5632', 1, [[-2, 3], [-2, 18]]); line(c, '#7d5632', 1, [[2, 3], [2, 18]]);
    c.fillStyle = '#ffd76a'; c.fillRect(-22, 1, 3, 6); c.fillRect(18, 1, 3, 6); c.fillRect(-8, -8, 3, 5); c.fillRect(4, -8, 3, 5);
    line(c, '#5b4a3a', 1.6, [[0, -14], [0, -34]]); poly(c, flag, [[0, -34], [15, -30], [0, -25]]); c.restore();
  }
  function dome(c, x, y) {
    c.save(); c.translate(x, y); ell(c, 'rgba(20,8,36,.5)', 5, 17, 29, 7); ell(c, '#7f88a8', 0, 14, 27, 7.5); ell(c, '#c9cfe2', 0, 11.5, 26, 7);
    fill(c, '#e9edf8', c => { c.moveTo(-20, 11); c.bezierCurveTo(-20, -21, 20, -21, 20, 11); c.quadraticCurveTo(0, 17, -20, 11); });
    fill(c, '#aeb6d2', c => { c.moveTo(6, 14); c.bezierCurveTo(18, 2, 12, -10, 6, -12); c.bezierCurveTo(18, -8, 20, 0, 20, 11); });
    fill(c, '#1fb8c4', c => { c.moveTo(-15, 2); c.quadraticCurveTo(0, 7, 14, 2); c.lineTo(12, -4); c.quadraticCurveTo(0, 0, -13, -4); }); line(c, '#b8fff2', 1.4, [[-12, -2], [-4, 0]]);
    c.fillStyle = '#2b2350'; c.fillRect(-5, 7, 10, 8); line(c, '#aeb6d2', 2, [[0, -13], [0, -27]]); ell(c, '#ff5d8f', 0, -28, 3, 3); c.restore();
  }
  function portal(c, x, y) { ell(c, '#43305f', x, y - 2, 27, 17); ell(c, '#8f99ba', x, y - 4, 22, 15); ell(c, '#2b1650', x, y - 3, 17, 11.5); ell(c, '#a13bd6', x, y - 2, 13, 8); ell(c, '#f0a8ff', x, y - 1, 7, 4); }
  function warcamp(c, x, y) {
    ell(c, 'rgba(50,20,10,.4)', x + 2, y + 9, 32, 7); poly(c, '#5a3420', [[x - 32, y + 9], [x - 8, y - 26], [x + 8, y - 26], [x + 32, y + 9]]); poly(c, '#8c5230', [[x - 32, y + 9], [x - 8, y - 26], [x - 2, y - 26], [x - 12, y + 9]]);
    poly(c, '#1e120d', [[x - 13, y + 10], [x, y - 17], [x + 13, y + 10]]); for (const a of [-20, 20]) { line(c, '#efe3c8', 3, [[x + a, y + 9], [x + a * 1.3, y - 6], [x + a * 1.1, y - 15]]); }
  }
  function camp(c, x, y) {
    ell(c, 'rgba(30,40,60,.35)', x + 2, y + 9, 30, 6); for (const [a, q] of [[-20, '#a3283a'], [20, '#a3283a']]) { poly(c, q, [[x + a - 13, y + 9], [x + a, y - 20], [x + a + 13, y + 9]]); poly(c, '#7a1826', [[x + a, y - 20], [x + a + 13, y + 9], [x + a + 3, y + 9]]); poly(c, '#f2dfb3', [[x + a - 5, y + 9], [x + a, y - 5], [x + a + 3, y + 9]]); line(c, '#5b3d28', 1.5, [[x + a, y - 18], [x + a, y - 27]]); poly(c, '#e4b53c', [[x + a, y - 27], [x + a + 8, y - 24], [x + a, y - 21]]); }
  }
  const LAND = {
    troll:    { g: ['#79ad52', '#84b85a', '#6fa24d'], tile: ['rgba(255,255,220,.10)', 'rgba(20,60,30,.05)'], shore: '#d9cb94', water: '#2b8c96', path: ['#5c7f3d', '#a87f4b', '#d3ad70'], peb: ['#c19a5e', '#e3c48c'], bits: ['#f6f0dc', '#e58aa0'], tree: spruce, gate: cave, home: farm, rock: ['#6f7f80', '#a9b6b0', '#6fa04f'] },
    orc:      { g: ['#c69a4a', '#d0a655', '#bb8d40'], tile: ['rgba(255,244,200,.14)', 'rgba(90,40,10,.06)'], shore: '#8d5f33', water: '#3a6f80', path: ['#8f6630', '#5d3b2a', '#80543a'], peb: ['#6b442f', '#9a6b4b'], bits: ['#a8401f', '#7e8a3a'], tree: autumn, gate: warcamp, home: (c, x, y) => keep(c, x, y, '#dcd9cc', '#a8a79f', ['#2f62a8', '#1f4580'], '#2f62a8'), rock: ['#7a5a48', '#b08c6e', '#d0a655'] },
    scifi:    { g: ['#5b3a78', '#66438a', '#50316b'], tile: ['rgba(255,220,255,.09)', 'rgba(20,0,50,.10)'], shore: '#8450a0', water: '#8fd636', path: ['#3b2358', '#6f78a0', '#a6aecb'], peb: ['#959dbd', '#bcc3db'], bits: ['#ff8ac2', '#4fd6d2'], tree: crystal, gate: portal, home: dome, rock: ['#3d2752', '#7d5a9c', '#a37cc4'] },
    medieval: { g: ['#dfe9ee', '#ecf3f6', '#cfdde6'], tile: ['rgba(255,255,255,.55)', 'rgba(80,120,150,.09)'], shore: '#f8fcfd', water: '#8cc3dc', path: ['#b3c5d0', '#836a57', '#a88d74'], peb: ['#947a64', '#c4ab92'], bits: ['#b9cbd6', '#b8323a'], tree: snowtree, gate: camp, home: (c, x, y) => keep(c, x, y, '#b9bcc4', '#878b98', ['#a3283a', '#7a1826'], '#e4b53c'), rock: ['#69737f', '#a3adb8', '#f7fbfc'] }
  };

  // Hele landskapet, tegnet én gang til et eget lag. pad = skog rundt brettet i ruter.
  function land(c, map, onPath, E, padX, padY, theme = 'troll', o = {}) { // o: { torches, live } live: trærne på brettet tegnes for seg, så de kan svaie
    const Q = LAND[theme];
    const W = E.COLS, H = E.ROWS, L = -padX * U, T = -padY * U, w = (W + 2 * padX) * U, h = (H + 2 * padY) * U;
    c.fillStyle = Q.g[0]; c.fillRect(L, T, w, h);
    for (let i = 0; i < 46; i++) ell(c, Q.g[1 + i % 2], L + rnd(i) * w, T + rnd(i + 90) * h, 20 + rnd(i + 7) * 46, 12 + rnd(i + 3) * 20);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (map.grid[y][x] === '.' && !onPath.has(x + ',' + y)) {
        c.fillStyle = Q.tile[(x + y + 1) % 2]; c.beginPath(); c.roundRect(x * U + 1.5, y * U + 1.5, U - 3, U - 3, 6); c.fill();
      }
    const water = (grow, col) => {
      c.fillStyle = col;
      map.grid.forEach((r, y) => [...r].forEach((q, x) => {
        if (q !== 'W') return;
        const e = (dx, dy) => (map.grid[y + dy] || '')[x + dx] === 'W' || (x + dx < 0 || x + dx >= W || y + dy >= H);
        c.beginPath(); c.ellipse((x + .5) * U, (y + .5) * U, U * .56 + grow, U * .54 + grow, 0, 0, TAU); c.fill();
        if (e(1, 0)) c.fillRect((x + .5) * U, y * U - grow, (x + 1 >= W ? padX * U + U : U), U + 2 * grow);
        if (e(-1, 0) && x === 0) c.fillRect(-padX * U, y * U - grow, padX * U + U / 2, U + 2 * grow);
        if (e(0, 1)) c.fillRect(x * U - grow, (y + .5) * U, U + 2 * grow, (y + 1 >= H ? padY * U + U : U));
      }));
    };
    water(5, Q.shore); water(1, Q.water);
    c.save(); c.translate(U / 2, U / 2); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [col, wd, dy] of [[Q.path[0], 35, 2.5], [Q.path[1], 31, 0], [Q.path[2], 26, -1]]) {
      c.strokeStyle = col; c.lineWidth = wd;
      for (const p of map.paths) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x * U, y * U + dy) : c.moveTo(x * U, Math.max(y, -.3) * U + dy)); c.stroke(); }
    }
    let n = 0;
    for (const k of onPath) { const [x, y] = k.split(',').map(Number); for (let i = 0; i < 4; i++) { n++; ell(c, Q.peb[i % 2], x * U + (rnd(n) - .5) * 26, y * U + (rnd(n + 300) - .5) * 22, 1.5 + rnd(n + 9) * 2.5, 1.2 + rnd(n + 5) * 1.3); } }
    // skog utenfor brettet
    for (let y = -Math.ceil(padY); y < H + padY; y++) for (let x = -Math.ceil(padX); x < W + padX; x++) {
      if (x >= 0 && x < W && y >= 0 && y < H) continue;
      const row = map.grid[Math.max(0, Math.min(H - 1, y))], near = row[x < 0 ? 0 : x >= W ? W - 1 : x];
      if (near === 'W' && y >= 0) continue;
      if (map.paths.some(p => (p[0][0] === x && y < 0))) continue;
      const q = x * 7 + y * 13; Q.tree(c, x * U + (rnd(q) - .5) * 14, y * U + (rnd(q + 2) - .5) * 10, .95 + rnd(q + 4) * .4, q & 1);
    }
    for (const p of map.paths) Q.gate(c, p[0][0] * U, -U * .42);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const q = map.grid[y][x], s = x * 5 + y * 11;
      if (q === 'T') { if (!o.live) Q.tree(c, x * U, y * U + 4, 1 + rnd(s) * .2, s & 1); }
      else if (q === 'S') boulder(c, x * U, y * U, .95, Q.rock);
      else if (q === '.' && !onPath.has(x + ',' + y) && rnd(s + 40) > .6) {
        const a = x * U + (rnd(s) - .5) * 24, b = y * U + (rnd(s + 1) - .5) * 24;
        for (let i = 0; i < 3; i++) ell(c, Q.bits[rnd(s + 8) > .5 ? 0 : 1], a + i * 4 - 4, b + (i % 2) * 3, 1.5, 1.5);
      }
    }
    const e = map.paths[0][map.paths[0].length - 1]; Q.home(c, e[0] * U, e[1] * U - 3);
    for (const [x, y] of o.torches || []) post(c, x * U, y * U, theme);
    c.restore();
  }
  // ---------- stemning: hvert brett har sitt eget vær og lys ----------
  const SKY = { dalen: 'day', enga: 'morning', fjellet: 'day', skogen: 'fog', elva: 'rain', kysten: 'morning', krysset: 'dusk', kanalen: 'rain', fjorden: 'morning', spiralen: 'dusk', tvilling: 'night', ruinene: 'fog', myra: 'storm', passet: 'night', sjoene: 'dusk', porten: 'night',
    bekken: 'morning', lunden: 'fog', broen: 'rain', taarnet: 'day', sletta: 'day', kleiva: 'dusk', tunet: 'night', gaffelen: 'morning', oeya: 'rain', sikksakk: 'day', knuten: 'fog', doble: 'dusk', trappa: 'storm', hesteskoen: 'morning', dammen: 'rain', vinden: 'storm', kloa: 'dusk', lyngen: 'morning', skaret: 'night', myrlandet: 'fog', festningen: 'day', tverrelva: 'storm', kvisten: 'morning', dypet: 'night', ormen: 'day', splitten: 'dusk', bua: 'rain', dobbeltknuten: 'fog', stupet: 'storm', tregreina: 'morning', labyrinten: 'night', toppen: 'storm', avgrunnen: 'fog', tronen: 'storm' };
  const LIT = { night: 1, dusk: 1, storm: 1 };
  const post = (c, x, y, th) => { ell(c, 'rgba(12,24,34,.35)', x + 2, y + 5, 6, 2.500); line(c, th === 'scifi' ? '#59628a' : '#4e3019', 3, [[x, y + 5], [x, y - 8]]); poly(c, th === 'scifi' ? '#98a1c0' : '#5b6570', [[x - 4, y - 12], [x + 4, y - 12], [x + 2, y - 7], [x - 2, y - 7]]); };
  // Fakler langs veien, på kanten mellom to ruter så de aldri står i veien for et tårn
  function torches(map, onPath, E) {
    const out = [], done = new Set(); for (const p of map.paths) { let n = 1; for (let i = 0; i + 1 < p.length; i++) { const [a, b] = p[i], [d, e] = p[i + 1], l = Math.abs(d - a) + Math.abs(e - b), dx = Math.sign(d - a), dy = Math.sign(e - b); for (let k = 0; k < l; k++, n++) { const x = a + dx * k, y = b + dy * k; if (n % 3 || y < 0 || done.has(x + ',' + y)) continue; done.add(x + ',' + y);
      for (const s of n % 2 ? [1, -1] : [-1, 1]) { const u = x + dy * s, w = y + dx * s; if (u < 0 || w < 0 || u >= E.COLS || w >= E.ROWS || onPath.has(u + ',' + w) || map.grid[w][u] === 'W') continue; out.push([x + dy * s * .5, y + dx * s * .5]); break; } } } } return out;
  }
  // Lyset over hele brettet. Tegnes til et lite lerret når noe endres, og legges så over bildet.
  // lights: [x, y, radius] i ruter. soft: 3D-stilen har alt sitt eget lys, så den får mindre.
  const TONE = { morning: [[255, 190, 110, .2], [255, 235, 190, .06]], dusk: [[120, 40, 90, .3], [255, 120, 50, .2]], night: [[8, 14, 52, .62], [14, 22, 66, .55]], fog: [[206, 220, 226, .3], [206, 220, 226, .2]], rain: [[34, 58, 92, .32], [34, 58, 92, .24]], storm: [[18, 28, 58, .5], [26, 40, 74, .42]] };
  function shade(c, mood, w, h, k, ox, oy, lights, soft, theme) {
    const t = TONE[mood]; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); if (!t) return; const g = c.createLinearGradient(0, 0, w * .4, h), q = p => `rgba(${p[0]},${p[1]},${p[2]},${p[3] * (soft ? .62 : 1) * (theme === 'scifi' && mood === 'night' ? .8 : 1)})`;
    g.addColorStop(0, q(t[0])); g.addColorStop(1, q(t[1])); c.fillStyle = g; c.fillRect(0, 0, w, h); if (!LIT[mood]) return;
    const spot = (x, y, r, a, b) => { const X = ox + (x + .5) * k, Y = oy + (y + .5) * k, G = c.createRadialGradient(X, Y, 0, X, Y, r * k); G.addColorStop(0, a); G.addColorStop(.5, b); G.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = G; c.fillRect(X - r * k, Y - r * k, 2 * r * k, 2 * r * k); };
    c.globalCompositeOperation = 'destination-out'; for (const l of lights) spot(l[0], l[1], l[2], 'rgba(0,0,0,.85)', 'rgba(0,0,0,.42)');
    c.globalCompositeOperation = 'source-over'; const warm = theme === 'scifi' ? '90,244,255' : '255,160,60'; for (const l of lights) if (l[3]) spot(l[0], l[1], l[2] * .8, `rgba(${warm},.26)`, `rgba(${warm},.1)`);
  }
  let puffy = null;
  const cloud = () => { if (!puffy) { puffy = document.createElement('canvas'); puffy.width = puffy.height = 128; const c = puffy.getContext('2d'), g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } return puffy; };
  // Vær i bevegelse, i skjermpiksler (w x h)
  function weather(c, mood, th, t, w, h) {
    if (mood === 'fog') { for (let i = 0; i < 6; i++) { const s = 200 + rnd(i) * 160, x = (rnd(i + 5) * (w + s * 2) + t * (9 + i * 3)) % (w + s * 2) - s; c.globalAlpha = .3; c.drawImage(cloud(), x, rnd(i + 9) * h - s * .3, s * 1.6, s * .62); } c.globalAlpha = 1; return; }
    if (mood !== 'rain' && mood !== 'storm') return; const n = mood === 'storm' ? 80 : 55;
    if (th === 'medieval') { c.fillStyle = '#fff'; c.globalAlpha = .85; c.beginPath(); for (let i = 0; i < n; i++) { const v = 34 + rnd(i) * 40, x = (rnd(i + 40) * w + Math.sin(t + i) * 14 + t * (mood === 'storm' ? 46 : 12)) % w, y = (rnd(i + 80) * h + t * v) % h, r = 1.2 + rnd(i + 3) * 1.6; c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } c.fill(); c.globalAlpha = 1; }
    else {
      c.strokeStyle = th === 'scifi' ? 'rgba(200,255,120,.5)' : 'rgba(214,234,248,.5)'; c.lineWidth = 1.3; c.beginPath(); for (let i = 0; i < n; i++) { const v = 520 + rnd(i) * 220, y = (rnd(i + 80) * h + t * v) % (h + 40) - 20, x = ((rnd(i + 40) * (w + 90) - t * v * .18) % (w + 90) + w + 90) % (w + 90) - 20; c.moveTo(x, y); c.lineTo(x - 3, y + 17); } c.stroke();
      c.lineWidth = 1; c.beginPath(); for (let i = 0; i < 12; i++) { const q = (t * 1.6 + rnd(i)) % 1, k = Math.floor(t * 1.6 + rnd(i)), x = rnd(i * 7 + k * 3) * w, y = rnd(i * 5 + k * 11) * h; c.moveTo(x + q * 7, y); c.ellipse(x, y, q * 7, q * 3, 0, 0, TAU); } c.stroke();
    }
    if (mood === 'storm') { const q = t % 11; if (q < .3) { c.globalAlpha = .28 * (1 - q / .3); c.fillStyle = '#eaf4ff'; c.fillRect(0, 0, w, h); c.globalAlpha = 1; } } // ett rolig lyn hvert ellevte sekund
  }
  // Det som rører seg på brettet i tegneseriestilen: bølger. Trærne kommer fra treesOf, så de sorteres med tårnene.
  function ripples(c, map, th, t) {
    c.lineCap = 'round'; c.lineWidth = 1.8; c.strokeStyle = th === 'scifi' ? 'rgba(227,255,176,.75)' : 'rgba(240,252,255,.6)'; c.beginPath();
    map.grid.forEach((r, y) => [...r].forEach((q, x) => { if (q !== 'W') return; for (let i = 0; i < 2; i++) { const s = rnd(x * 7 + y * 13 + i), p = (t * .22 + s) % 1, a = Math.sin(p * Math.PI), X = x * U + (s - .5) * 14 + (p - .5) * 12, Y = y * U + (i - .5) * 17, l = 6 * a; if (l < 1) continue; c.moveTo(X - l, Y); c.quadraticCurveTo(X - l / 2, Y - 2.500 * a, X, Y); c.quadraticCurveTo(X + l / 2, Y + 2.500 * a, X + l, Y); } })); c.stroke();
  }
  const treesOf = map => { const out = []; map.grid.forEach((r, y) => [...r].forEach((q, x) => { if (q === 'T') out.push([x, y, x * 5 + y * 11]); })); return out; };
  function sway(c, [x, y, s], th, t) { c.save(); c.translate(x * U, y * U + 15); if (th !== 'scifi') c.transform(1, 0, Math.sin(t * 1.300 + s) * .045 + Math.sin(t * 3.100 + s * 2) * .012, 1, 0, 0); LAND[th].tree(c, 0, -11, 1 + rnd(s) * .2, s & 1); c.restore(); }
  // Røyk fra pipa (eller lys i toppen av kolonien), x og y er hjemmet
  const PIPE = { troll: [-14, -26], orc: [0, -36], medieval: [0, -36], scifi: [0, -26] };
  function smoke(c, x, y, th, t) { const [a, b] = PIPE[th]; if (th === 'scifi') { c.globalAlpha = .4 + .4 * Math.sin(t * 3); ell(c, '#ff5d8f', x * U + a, y * U + b, 6, 6); c.globalAlpha = 1; return; } for (let i = 0; i < 5; i++) { const q = (t * .22 + i * .2) % 1; c.globalAlpha = .55 * (1 - q) * Math.min(1, q * 6); ell(c, '#eef2f2', x * U + a + q * 16 + Math.sin(t + i * 2) * 3 * q, y * U + b - q * 34, 3 + q * 8, 3 + q * 7); } c.globalAlpha = 1; }
  function shadows(c, t, w, h) { c.globalAlpha = .09; c.fillStyle = '#0c2430'; c.beginPath(); for (let i = 0; i < 2; i++) { const s = w * (.32 + i * .1), x = (t * (9 + i * 4) + i * w * .7) % (w + s * 3) - s * 1.500, y = h * (.25 + i * .45); for (const [a, b, r] of [[0, 0, 1], [.7, .12, .75], [-.7, .1, .7]]) { c.moveTo(x + a * s + s * r, y + b * s); c.ellipse(x + a * s, y + b * s, s * r, s * r * .42, 0, 0, TAU); } } c.fill(); c.globalAlpha = 1; }

  function trollTower(c, type, { lv, aim, kick, left, time, x }) {
    c.save();
    if (type === 'bue') {
      c.scale(left, 1); gearBack(c);
      poly(c, '#2f6d8c', [[-8, 9], [-5, -5], [5, -5], [8, 9]]); poly(c, '#4a93b2', [[-8, 9], [-5, -5], [0, -5], [-1, 9]]);
      c.fillStyle = '#5b3d28'; c.fillRect(-7, 2, 14, 2.6);
      ell(c, '#f0c79c', 0, -9, 6, 6); fill(c, '#d9a03a', c => { c.moveTo(-5, -7); c.quadraticCurveTo(0, 3, 5.5, -7); c.quadraticCurveTo(0, -4, -5, -7); });
      ell(c, '#2a2522', 2.6, -9.5, .9, 1.1);
      fill(c, '#b9c4c2', c => { c.arc(0, -11, 6.5, Math.PI, 0); }); fill(c, '#dfe6e2', c => { c.arc(-1, -11, 5.5, Math.PI, -1.7); c.lineTo(-1, -11); });
      gearFront(c); crest(c, -17); c.save(); c.translate(4, -3); c.rotate(left > 0 ? aim : Math.PI - aim); if (S) { bow(c, kick); c.restore(); c.restore(); return; }
      c.strokeStyle = '#6b3f1f'; c.lineWidth = 2.6; c.beginPath(); c.arc(1, 0, 11, -1.15, 1.15); c.stroke();
      line(c, '#f7f1df', .9, [[5.5, -10], [1 - 4 * (1 - kick), 0], [5.5, 10]]);
      if (!kick) { line(c, '#f7f1df', 1.5, [[-3, 0], [14, 0]]); poly(c, '#dfe6e2', [[14, -2.4], [18, 0], [14, 2.4]]); }
      c.restore();
      if (lv > 0) poly(c, '#c23a22', [[-6, -5], [-11, 9], [-5, 7], [-3, -5]]);
    } else if (type === 'stein') {
      c.scale(left, 1);
      if (S) { for (const a of [-12, 11]) { ell(c, '#3d2514', a, 8, 6, 6); ell(c, S > 1 ? '#e4b53c' : '#a8733f', a, 8, 4, 4); ell(c, '#3d2514', a, 8, 1.6, 1.6); } line(c, '#6b4426', 4.4, [[-13, 3], [13, 3]]); c.translate(0, -2); c.scale(1 + S * .1, 1 + S * .1); }
      line(c, '#6b4426', 4, [[-11, 9], [-2, -6], [9, 9]]); line(c, '#966339', 2, [[-11, 8], [-2, -7]]);
      const a = -2.45 + (kick ? 1.5 * kick : 0);
      c.save(); c.translate(-1, -5); c.rotate(a);
      line(c, '#8a5a32', 3.6, [[-8, 0], [19, 0]]); ell(c, '#4e3018', 19, 0, 5, 4);
      if (!kick) { ell(c, '#6f7f80', 19, 2, 5.5, 5.5); ell(c, '#a9b6b0', 18, 3.4, 3.4, 3.2); if (S > 1) for (const [a, b] of [[24, 6], [19, 9], [14, 6]]) poly(c, '#dfe6e2', [[a - 2, b - 2], [a + (a - 19) * .7, b + (b - 2) * .5], [a + 2, b + 1]]); }
      c.fillStyle = '#55646a'; c.fillRect(-13, -4.5, 8, 9); c.restore();
      ell(c, '#2b2f30', -1, -5, 2.4, 2.4);
      if (lv > 0) line(c, '#b9c4c2', 2, [[-9, 4], [6, 4]]);
    } else if (type === 'frost') {
      const f = Math.sin(time * 2 + x) * 1.2;
      c.translate(0, -3 + f);
      if (S) for (const s of [-1, 1]) { poly(c, '#a9e2ef', [[s * 5, -4], [s * (15 + S * 3), -16 - S * 4], [s * 9, 4]]); poly(c, '#eafbff', [[s * 5, -4], [s * (15 + S * 3), -16 - S * 4], [s * 6, 0]]); if (S > 1) { poly(c, '#7cc7dc', [[s * 6, 1], [s * 20, -6], [s * 9, 9]]); } }
      fill(c, '#7cc7dc', c => { c.moveTo(-10, 11); c.quadraticCurveTo(-9, -8, 0, -18); c.quadraticCurveTo(9, -8, 10, 11); c.quadraticCurveTo(5, 7, 0, 11); c.quadraticCurveTo(-5, 7, -10, 11); });
      fill(c, '#d5f1f5', c => { c.moveTo(-10, 11); c.quadraticCurveTo(-9, -8, 0, -18); c.quadraticCurveTo(-3, -4, -4, 9); });
      ell(c, '#fdf6ea', 0, -5, 5, 5.5); ell(c, '#1f3f55', -1.8, -5, .9, 1.3); ell(c, '#1f3f55', 2, -5, .9, 1.3);
      for (const [a, b] of [[-15, -8], [14, -12], [13, 3]]) { const s = 2.6 + kick * 2; poly(c, '#f4fdff', [[a, b - s], [a + s * .6, b], [a, b + s], [a - s * .6, b]]); }
      if (S > 1) poly(c, '#ffd23f', [[-8, -13], [-10, -22], [-4, -18], [0, -27], [4, -18], [10, -22], [8, -13]]);
      if (lv > 0) poly(c, '#f4fdff', [[-6, -13], [-4, -21], [-1, -16], [1, -24], [3, -16], [6, -20], [6, -12]]);
    } else {
      if (S) for (const s of S > 1 ? [-1, 1] : [1]) { const w = Math.sin(time * 2.2 + s) * 1.5; poly(c, '#4c5a66', [[s * 11, 8 + w], [s * 9, -6 + w], [s * 14, -11 + w], [s * 18, -4 + w], [s * 17, 7 + w]]); line(c, '#ffdf4d', 1.5, [[s * 14, -7 + w], [s * 12, -2 + w], [s * 15.500, 0 + w], [s * 14, 4 + w]]); }
      if (S > 1) { c.translate(0, -3); c.scale(1.1, 1.12); }
      poly(c, '#4c5a66', [[-9, 9], [-8, -15], [-2, -22], [6, -18], [9, 9]]); poly(c, '#7d8c96', [[-9, 9], [-8, -15], [-2, -22], [-1, 9]]);
      const g = kick > 0 ? '#fffbe0' : '#ffdf4d';
      line(c, g, 1.9, [[0, -14], [0, 4]]); line(c, g, 1.9, [[0, -11], [5, -7], [0, -3]]); line(c, g, 1.9, [[0, -14], [-4, -10]]);
      if (kick) { c.globalAlpha = kick * .6; ell(c, '#fff3a0', 0, -20, 11, 11); c.globalAlpha = 1; }
      if (lv > 0) { ell(c, '#ffdf4d', 0, -23, 3.4, 3.4); ell(c, '#fffbe0', -1, -24, 1.4, 1.4); }
    }
    c.restore();
  }


  // ---------- utstyr som vokser med nivået ----------
  // S er trinnet til tårnet som tegnes nå: 0 for nivå 1 og 2, 1 for nivå 3 og 4, 2 for nivå 5 og 6
  let S = 0, TH = 'troll';
  const GEAR = { troll: ['#b8402a', '#7f2a1a', '#8d98a6', '#5f6a78'], orc: ['#2f62a8', '#1f4580', '#e4b53c', '#a87a1a'], medieval: ['#b83242', '#7d1a28', '#dfe6ec', '#8d98a6'], scifi: ['#1fb8c4', '#137a86', '#e9edf8', '#98a1c0'] };
  function gearBack(c) { if (!S) return; const g = GEAR[TH], w = S > 1 ? 15 : 12; poly(c, g[1], [[-5, -6], [5, -6], [w, 11], [w * .45, 9], [0, 12], [-w * .45, 9], [-w, 11]]); poly(c, g[0], [[-5, -6], [0, -6], [-w * .45, 9], [-w, 11]]); if (S > 1) line(c, '#e4b53c', 1.6, [[-w, 11], [-w * .45, 9], [0, 12], [w * .45, 9], [w, 11]]); }
  function gearFront(c) {
    if (!S) return; const g = GEAR[TH], gold = S > 1 ? '#ffd23f' : g[2];
    for (const s of [-1, 1]) { ell(c, g[3], s * 6.6, -3, 4.4, 3.8); ell(c, gold, s * 6.6, -4, 3.7, 2.8); if (S > 1) poly(c, TH === 'troll' ? '#efe3c8' : '#fff3c4', [[s * 5, -5.5], [s * 11, -11], [s * 9, -3.5]]); }
    if (S > 1) { ell(c, '#ffd23f', 0, 1, 2.6, 2.6); ell(c, g[0], 0, 1, 1.4, 1.4); }
  }
  // Pynt på hodet på høyeste trinn, y er toppen av hatten
  function crest(c, y) {
    if (S < 2) return;
    if (TH === 'troll') for (const s of [-1, 1]) fill(c, '#efe3c8', c => { c.moveTo(s * 5, y + 5); c.quadraticCurveTo(s * 13, y + 5, s * 12, y - 7); c.quadraticCurveTo(s * 8.500, y, s * 4, y + 1); });
    else { poly(c, '#ffd23f', [[-6, y + 4], [-7, y - 3], [-3, y], [0, y - 6], [3, y], [7, y - 3], [6, y + 4]]); ell(c, GEAR[TH][0], 0, y + 1, 1.6, 1.6); }
  }

  // ---------- byggeklosser for figurer ----------
  function hat(c, kind, a, b) {
    if (kind === 'hood') { fill(c, b, c => { c.arc(0, -9.5, 7.6, 2.2, 7); }); fill(c, a, c => { c.arc(-.8, -10, 7, 2.4, 5.4); c.lineTo(-2, -8); }); }
    else if (kind === 'wizard') { poly(c, b, [[-7, -12], [-3, -28], [8, -12]]); poly(c, a, [[-7, -12], [-3, -28], [1, -12]]); ell(c, b, 0, -12, 11, 2.8); ell(c, a, -1.5, -12.6, 8.5, 1.8); }
    else if (kind === 'wide') { ell(c, b, 0, -12.5, 11, 2.6); fill(c, a, c => { c.arc(0, -13, 6, Math.PI, 0); }); poly(c, '#f7f1df', [[-3, -17], [-13, -21], [-7, -14]]); }
    else if (kind === 'kettle') { ell(c, b, 0, -12, 9.5, 2.6); fill(c, a, c => { c.arc(0, -12.5, 6.4, Math.PI, 0); }); }
    else if (kind === 'cap') { fill(c, b, c => { c.arc(0, -11.5, 6.6, Math.PI, 0); }); ell(c, a, -2, -16, 6, 2.6, -.2); poly(c, '#f7f1df', [[-6, -16], [-14, -20], [-9, -13]]); }
  }
  let WEAR = {}; // det helten har på seg mens den tegnes
  function person(c, a, b, o = {}) {
    if (WEAR.dye) [a, b] = WEAR.dye; if (WEAR.hat && o.hat) o = { ...o, hat: null, bare: 1 };
    gearBack(c);
    poly(c, b, [[-9, 9], [-5, -5], [5, -5], [9, 9]]); poly(c, a, [[-9, 9], [-5, -5], [0, -5], [-1, 9]]); c.fillStyle = '#4a3020'; c.fillRect(-7, 2, 14, 2.2);
    ell(c, o.skin || '#f0c79c', 0, -9, 6, 6); if (o.beard) fill(c, o.beard, c => { c.moveTo(-5.5, -8); c.quadraticCurveTo(0, 8, 6, -8); c.quadraticCurveTo(0, -4, -5.5, -8); });
    ell(c, '#2a2522', 2.8, -9.4, .9, 1.1); if (o.hat) hat(c, o.hat, o.ha || a, o.hb || b); gearFront(c); crest(c, o.hat === 'wizard' ? -15 : -18);
  }
  const held = (c, v, draw) => { c.save(); c.translate(3, -2); c.rotate(v.left > 0 ? v.aim : Math.PI - v.aim); const L = ranked.L; if (L > 3) {
    const q = colours(ranked.way, ranked.theme), k = 1.16 + L * .025; c.scale(k, k); if (L > 6) { c.globalAlpha = .45 + .15 * Math.sin(ranked.t * 6); line(c, q[0], 9, [[6, 0], [23, 0]]); line(c, q[2], 5, [[7, 0], [23, 0]]); c.globalAlpha = 1; } } draw(); c.restore(); };
  function bow(c, k) { if (S) { c.scale(1 + S * .14, 1 + S * .14); for (const s of [-1, 1]) line(c, S > 1 ? '#ffd23f' : '#c9d1d8', 3.4, [[3, s * 11], [6.5, s * 9]]); } c.strokeStyle = S > 1 ? '#a8501f' : '#6b3f1f'; c.lineWidth = 2.6 + S * .5; c.beginPath(); c.arc(1, 0, 11, -1.15, 1.15); c.stroke(); line(c, '#f7f1df', .9, [[5.5, -10], [1 - 4 * (1 - k), 0], [5.5, 10]]); if (!k) { line(c, '#f7f1df', 1.5, [[-3, 0], [14, 0]]); poly(c, '#dfe6e2', [[14, -2.4], [18, 0], [14, 2.4]]); } }
  function staff(c, orb, glow, k) { if (S) { line(c, S > 1 ? '#ffd23f' : '#c9d1d8', 2.4, [[4, -20], [5, -12], [10, -9], [15, -12], [16, -20]]); if (S > 1) { c.globalAlpha = .35; ell(c, glow, 10, -18, 10, 10); c.globalAlpha = 1; } } const w = 1 + S * .18; line(c, '#6b4426', 2.6, [[10, 11], [10, -15]]); if (k) { c.globalAlpha = k * .55; ell(c, glow, 10, -18, 12, 12); c.globalAlpha = 1; } ell(c, orb, 10, -18, 5 * w, 5 * w); ell(c, glow, 8.8, -19.4, 2.3 * w, 2.3 * w); }
  function flame(c, x, y, s, t, q = ['#e5481d', '#ff9a1f', '#ffe58a']) { q.forEach((col, i) => { const k = s * (1 - i * .3), w = Math.sin(t * 9 + i * 2 + x) * 2 * k; fill(c, col, c => { c.moveTo(x - 7 * k, y); c.quadraticCurveTo(x - 8 * k, y - 9 * k, x + w, y - 21 * k); c.quadraticCurveTo(x + 8 * k, y - 9 * k, x + 7 * k, y); c.quadraticCurveTo(x, y + 4 * k, x - 7 * k, y); }); }); }
  function pot(c, soup, light, t) { if (S) for (const s of [-1, 1]) line(c, S > 1 ? '#ffd23f' : '#aab4bd', 2.4, [[s * 12, 0], [s * 15, -3], [s * 14, -7]]); ell(c, '#23262b', 0, 4, 12, 9); ell(c, '#454b54', -4, 3, 5, 6); ell(c, '#5b626d', 0, -3, 12, 4); ell(c, soup, 0, -3, 10, 3); for (let i = 0; i < 3; i++) { const q = (t * .8 + i * .37) % 1; ell(c, light, -5 + i * 5, -4 - q * 12, 2.4 * (1 - q) + .5, 2.4 * (1 - q) + .5); } }
  function turret(c, v, a, b, draw) { ell(c, b, 0, 4, 12, 7); ell(c, a, 0, 1.5, 11, 6.5); if (S > 1) { c.strokeStyle = '#ffd23f'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 1.5, 11, 6.5, 0, 0, TAU); c.stroke(); } c.save(); c.translate(0, -5); c.rotate(v.aim); if (v.left < 0) c.scale(1, -1); c.translate(-v.kick * 3, 0); const q = 1 + S * .1; c.scale(q, q); const x = S && MORE[TH + '_' + v.type]; if (x) x(c, v, false); draw(); if (x) x(c, v, true); c.restore(); }
  const bar = (c, a, b, x, y, w, h) => { c.fillStyle = b; c.beginPath(); c.roundRect(x, y - h / 2, w, h, 2); c.fill(); c.fillStyle = a; c.beginPath(); c.roundRect(x, y - h / 2, w, h * .5, 2); c.fill(); };
  function flag(c, x, top, col, dark, t, w = 17, h = 13) { line(c, '#6b4426', 2.4, [[x, 11], [x, top]]); const q = Math.sin(t * 4) * 2; fill(c, col, c => { c.moveTo(x, top); c.quadraticCurveTo(x + w / 2, top - 3 + q, x + w, top + q); c.lineTo(x + w - 4, top + h / 2 + q); c.lineTo(x + w, top + h + q); c.quadraticCurveTo(x + w / 2, top + h - 2 + q, x, top + h); }); line(c, dark, 2, [[x + 4, top + h / 2], [x + 10, top + h / 2 + q * .5]]); }
  function waves(c, x, y, k, col) { if (!k) return; c.strokeStyle = col; c.lineWidth = 2; for (const q of [6, 11]) { c.globalAlpha = k; c.beginPath(); c.arc(x, y, q, -.8, .8); c.stroke(); } c.globalAlpha = 1; }

  // Ekstra på tårn uten figur, tegnet i tårnets egen retning. over: false før våpenet, true etter
  const MORE = {
    orc_stein: (c, v, over) => { if (over) { bar(c, '#ffd23f', '#a87a1a', -4, 0, 4, 15); if (S > 1) { bar(c, '#ffd23f', '#a87a1a', 7, 0, 3.500, 15); poly(c, '#ffd23f', [[14, -8], [22, -11], [19, -5]]); poly(c, '#ffd23f', [[14, 8], [22, 11], [19, 5]]); } } else if (S > 1) for (const y of [-9, 9]) bar(c, '#5b6470', '#363d47', -6, y, 19, 6); },
    medieval_snipe: (c, v, over) => { if (!over && S > 1) { line(c, '#4a525d', 3, [[-3, -17], [5, -9], [6, 0], [5, 9], [-3, 17]]); line(c, '#f7f1df', 1, [[-3, -17], [-11, 0], [-3, 17]]); } if (over) { bar(c, S > 1 ? '#ffd23f' : '#c9d1d8', '#6a737d', -12, 0, 5, 10); bar(c, S > 1 ? '#ffd23f' : '#c9d1d8', '#6a737d', 8, 0, 4, 9); } },
    scifi_bue: (c, v, over) => { if (!over) { for (const y of S > 1 ? [-9, 9] : [0]) bar(c, '#c9cfe2', '#7f88a8', 0, y, S > 1 ? 17 : 23, 4); } else if (S > 1) { poly(c, '#1fb8c4', [[-6, -6], [-15, -12], [-10, -2]]); poly(c, '#1fb8c4', [[-6, 6], [-15, 12], [-10, 2]]); ell(c, '#ffd23f', 2, 0, 2, 2); } },
    scifi_stein: (c, v, over) => { if (!over) { if (S > 1) for (const y of [-11, 11]) { bar(c, '#c9cfe2', '#7f88a8', -6, y, 16, 7); ell(c, '#ff8a4a', 10, y, 2, 3); } } else { bar(c, S > 1 ? '#ffd23f' : '#e9edf8', '#98a1c0', -8, 0, 4, 20); } },
    scifi_frost: (c, v, over) => { if (!over) for (const y of S > 1 ? [-9, 9] : [-8]) { bar(c, '#9fe6f7', '#2f7fb8', -7, y, 15, 7); ell(c, '#eafcff', 5, y, 2, 2.400); } else if (S > 1) bar(c, '#ffd23f', '#a87a1a', 6, 0, 3, 13); },
    scifi_ild: (c, v, over) => { const g = v.spec === 'b' ? '#5af4ff' : '#ff5d8f'; if (!over) { for (const y of S > 1 ? [-10, 10] : [-9]) { bar(c, '#98a1c0', '#434a70', -8, y, 19 + S * 2, 5); ell(c, g, 12 + S * 2, y, 1.800, 2.200); } if (S > 1) for (const y of [-1, 1]) poly(c, '#59628a', [[-9, y * 6], [-20, y * 13], [-15, y * 4]]); } else { line(c, g, 1.600, [[2, -1.500 - S], [13, -1.500 - S]]); if (S > 1) bar(c, '#ffd23f', '#a87a1a', 6, 0, 3, 11); } },
    scifi_snipe: (c, v, over) => { if (!over) { bar(c, '#e9edf8', '#98a1c0', 18, 0, 8 + S * 6, 3); if (S > 1) for (const y of [-8, 8]) poly(c, '#ff5d8f', [[-10, y * .5], [-18, y * 1.5], [2, y * .8]]); } else { ell(c, '#59628a', -3, -7, 5, 2.600); ell(c, '#ff5d8f', 2, -7, 1.6, 2); if (S > 1) bar(c, '#ffd23f', '#a87a1a', 14, 0, 3, 13); } }
  };
  // Ekstra på de andre som ikke er figurer, bak (over = false) og foran
  const PLUS = {
    troll_ild: (c, v, over) => { if (!over) for (const s of [-1, 1]) flame(c, s * 9, 5, .5 + S * .16, v.time + s); else { for (let i = 0; i < 5; i++) ell(c, i % 2 ? '#8b9994' : '#66757a', -12 + i * 6, 9 + (i % 4 ? 2.500 : 0), 4, 3.200); if (S > 1) for (const s of [-1, 1]) { line(c, '#5f6a78', 2.600, [[s * 14, 11], [s * 13, -6]]); flame(c, s * 13, -6, .42, v.time * 1.1 + s); } } },
    orc_ild: (c, v, over) => { if (!over && S > 1) for (const [x, y] of [[-16, -6], [-10, -16], [16, 2]]) flame(c, x, y + Math.sin(v.time * 2 + x) * 2, .42, v.time + x); },
    medieval_stein: (c, v, over) => { c.scale(1, 1); if (!over) { for (const a of [-13, 13]) { ell(c, '#3d2514', a, 8, 5.500, 5.500); ell(c, S > 1 ? '#e4b53c' : '#8d98a6', a, 8, 3.500, 3.500); } if (S > 1) flag(c, -13, -24, '#b83242', '#ffd23f', v.time, 11, 8); } else line(c, S > 1 ? '#ffd23f' : '#c9d1d8', 2, [[-8, 2], [7, 2]]); },
    medieval_ild: (c, v, over) => { if (!over) { for (const s of [-1, 1]) line(c, '#5c3a1e', 3, [[s * 15, 11], [s * 12, -18]]); line(c, S > 1 ? '#e4b53c' : '#5c3a1e', 3, [[-13, -18], [13, -18]]); if (S > 1) for (const s of [-1, 1]) flame(c, s * 13, -18, .4, v.time * .5 + s); } },
    scifi_gift: (c, v, over) => { for (const s of S > 1 ? [-1, 1] : [1]) if (!over) { ell(c, '#5a8f1c', s * 12, 0, 5, 7); ell(c, '#c6f56b', s * 12 - 1, -1, 3.600, 5); ell(c, '#e9edf8', s * 12, -7, 4, 2); } if (over && S > 1) { c.fillStyle = '#ffd23f'; c.fillRect(-7, -15, 14, 2.400); } },
    scifi_lyn: (c, v, over) => { for (const s of S > 1 ? [-1, 1] : [1]) if (!over) { line(c, '#7f88a8', 3.400, [[s * 13, 9], [s * 13, -7]]); ell(c, '#98a1c0', s * 13, -9, 4, 4); ell(c, '#f4f6fd', s * 13 - 1, -10, 2, 1.800); if (Math.sin(v.time * 7 + s) > .3) line(c, '#bff6ff', 1.400, [[s * 12, -10], [s * 8, -15], [s * 7, -12], [s * 2, -18]]); } if (over && S > 1) { c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -18, 11, 4, 0, 0, TAU); c.stroke(); } },
    scifi_horn: (c, v, over) => { if (!over) for (const s of S > 1 ? [-1, 1] : [1]) { line(c, '#98a1c0', 2, [[s * 11, 10], [s * 11, -12]]); ell(c, '#ff5d8f', s * 11, -13 , 2 + Math.sin(v.time * 5 + s), 2.400); } else if (S > 1) ell(c, '#ffd23f', 0, -5, 3.400, 2.400); }
  };
  // Spesialiseringene har hver sin form. Tegnes likt i alle temaer, med temaets farger. back er bak figuren, resten foran.
  const TIP = { troll: ['#c23a22', '#dfe6e2'], orc: ['#2f62a8', '#e6edea'], medieval: ['#b83242', '#e3e8ee'], scifi: ['#1fb8c4', '#b8fff2'] };
  const zig = (a, b, t) => { const p = [a]; for (let i = 1; i < 4; i++) p.push([a[0] + (b[0] - a[0]) * i / 4 + Math.sin(t * 31 + i * 5) * 2.500, a[1] + (b[1] - a[1]) * i / 4 + Math.cos(t * 27 + i * 7) * 2.500]); p.push(b); return p; };
  const SPEC = {
    bue_a: (c, v, back) => { if (!back) return; const q = TIP[TH]; for (const [x, y] of [[-17, -14], [-10, -23], [10, -24], [17, -15]]) { line(c, TH === 'scifi' ? '#7f88a8' : '#8a5a32', 2, [[x * .3, 2], [x, y]]); poly(c, q[0], [[x - 3, y + 5], [x + Math.sign(x) * 2, y - 5], [x + 3, y + 5]]); } },
    bue_b: (c, v, back) => { if (!back) return; line(c, '#3f5a78', 4, [[-14, 11], [-14, -18]]); line(c, '#8fd4ff', 1.600, [[-14, 11], [-14, -18]]); poly(c, '#e8f8ff', [[-19, -16], [-14, -33], [-9, -16]]); poly(c, '#7fc4ee', [[-14, -16], [-14, -33], [-9, -16]]); },
    stein_a: (c, v, back) => { if (back) return; const q = TH === 'scifi' ? ['#c2501f', '#ffd08a'] : ['#3a424b', '#8a959f']; for (const [x, y, r] of [[-13, 7, 6], [-4, 11, 6.500], [-9, 1, 5]]) { ell(c, q[0], x, y, r, r); ell(c, q[1], x - 1.800, y - 2, r * .5, r * .45); } flame(c, -9, -3, .3, v.time); },
    stein_b: (c, v, back) => { if (back) { const k = (v.time * .7) % 1; c.strokeStyle = '#e7c8ff'; c.lineWidth = 2.200; c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(0, 9, 14 + k * 12, 6 + k * 6, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; return; } line(c, '#5c3a1e', 3, [[-14, 12], [-14, -6]]); c.fillStyle = '#5f5278'; c.beginPath(); c.roundRect(-22, -14, 16, 10, 2.500); c.fill(); c.fillStyle = '#b79ce0'; c.fillRect(-21, -13, 14, 3.400); },
    frost_a: (c, v, back) => { for (let i = 0; i < 5; i++) { const a = (back ? Math.PI : 0) + .3 + i * .63, x = Math.cos(a) * 17, y = 9 + Math.sin(a) * 7; if (TH === 'medieval') { ell(c, '#17151a', x, y, 5, 3.200); ell(c, '#5b5662', x - 1, y - 1, 1.800, 1); } else { poly(c, '#7cc7dc', [[x - 3, y], [x, y - 12], [x + 3, y]]); poly(c, '#eafbff', [[x - 3, y], [x, y - 12], [x, y]]); } } },
    frost_b: (c, v, back) => { if (!back) return; const q = TH === 'medieval' ? ['#17151a', '#5b5662'] : ['#4aa6cf', '#e4faff']; for (const [x, h, w] of [[-14, 30, 5], [14, 33, 5], [-19, 18, 4], [19, 19, 4]]) { poly(c, q[0], [[x - w, 10], [x * 1.150, 10 - h], [x + w, 10]]); poly(c, q[1], [[x - w, 10], [x * 1.150, 10 - h], [x, 10]]); } },
    gift_a: (c, v, back) => { for (let i = 0; i < 4; i++) { const a = v.time * .7 + i * 1.57; if (Math.sin(a) < 0 !== back) continue; c.globalAlpha = .5; const x = Math.cos(a) * 17, y = 3 + Math.sin(a) * 6; ell(c, '#8fd636', x, y, 7.500, 5.500); ell(c, '#d4f59a', x - 2, y - 2, 4, 3); c.globalAlpha = 1; } },
    gift_b: (c, v, back) => { if (back) return; fill(c, '#4f8a1c', c => { c.ellipse(-2, 11, 16, 5, 0, 0, TAU); }); ell(c, '#b6ee4a', -4, 10, 11, 3); for (const x of [-12, -3, 7]) line(c, '#8fd636', 3, [[x, 12], [x, 16 + Math.sin(v.time * 2 + x) * 1.500]]); ell(c, '#f3ead2', -12, 5, 4.600, 4.200); c.fillStyle = '#f3ead2'; c.fillRect(-14.500, 7, 5, 3.500); ell(c, '#2a2522', -13.600, 5, 1.200, 1.400); ell(c, '#2a2522', -10.400, 5, 1.200, 1.400); },
    lyn_a: (c, v, back) => { const p = [0, 1, 2].map(i => { const a = v.time * 1.300 + i * 2.094; return [Math.cos(a) * 18, -8 + Math.sin(a) * 7, Math.sin(a)]; }); if (back) { p.forEach((q, i) => line(c, '#fff3a0', 1.500, zig(q, p[(i + 1) % 3], Math.floor(v.time * 12)))); } for (const q of p) if (q[2] < 0 === back) { ell(c, '#d9971b', q[0], q[1], 4.200, 4.200); ell(c, '#fff3a0', q[0] - 1, q[1] - 1, 2.400, 2.400); } },
    lyn_b: (c, v, back) => { if (!back) return; c.save(); c.translate(0, -13); c.rotate(v.time * .5); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); poly(c, i % 2 ? '#ffb03a' : '#fff3a0', [[-3, -8], [0, -23 - (i % 2) * 4 - Math.sin(v.time * 6 + i) * 2], [3, -8]]); } c.restore(); c.globalAlpha = .4; ell(c, '#fff3a0', 0, -13, 15, 15); c.globalAlpha = 1; },
    snipe_a: (c, v, back) => { if (back) { flag(c, -14, -28, GEAR[TH][0], '#ffd23f', v.time, -12, 15); return; } ell(c, '#efe3c8', -11, 9, 5.500, 5); c.fillStyle = '#efe3c8'; c.fillRect(-14, 11, 6, 4); for (const s of [-1, 1]) { fill(c, '#d9c79c', c => { c.moveTo(-11 + s * 4, 7); c.quadraticCurveTo(-11 + s * 12, 6, -11 + s * 10, -4); c.quadraticCurveTo(-11 + s * 7, 2, -11 + s * 2, 4); }); ell(c, '#2a2522', -11 + s * 2, 9, 1.400, 1.500); } },
    snipe_b: (c, v, back) => { if (back) return; const q = TIP[TH]; for (let i = 0; i < 4; i++) { const x = -18 + i * 4; line(c, TH === 'scifi' ? '#ff5d8f' : '#8a5a32', 2, [[x, 8], [x, -7]]); poly(c, q[1], [[x - 2.200, -6], [x, -12], [x + 2.200, -6]]); } c.fillStyle = TH === 'scifi' ? '#59628a' : '#5c3a1e'; c.fillRect(-21, 3, 16, 9); c.fillStyle = TH === 'scifi' ? '#98a1c0' : '#a8733f'; c.fillRect(-21, 3, 16, 2.600); },
    ild_a: (c, v, back) => { if (TH === 'scifi') { for (let i = 0; i < 3; i++) { const a = (back ? Math.PI : 0) + .5 + i * 1.05, x = Math.cos(a) * 18, y = 10 + Math.sin(a) * 7; ell(c, '#434a70', x, y, 4, 2.600); line(c, '#98a1c0', 2.400, [[x, y], [x, y - 7]]); c.globalAlpha = .5; ell(c, '#ff5d8f', x, y - 8, 4, 4); c.globalAlpha = 1; ell(c, '#fff0b0', x, y - 8, 1.800, 1.800); } return; } for (let i = 0; i < 5; i++) { const a = (back ? Math.PI : 0) + .25 + i * .66; flame(c, Math.cos(a) * 18, 11 + Math.sin(a) * 7, .5, v.time + i * 1.700); } },
    ild_b: (c, v, back) => { if (TH === 'scifi') { if (!back) return; for (const s of [-1, 1]) { line(c, '#434a70', 4, [[s * 15, 11], [s * 15, -12]]); c.globalAlpha = .4; ell(c, '#5af4ff', s * 15, -15, 7, 7); c.globalAlpha = 1; ell(c, '#dffcff', s * 15, -15, 3.200, 3.200); line(c, '#5af4ff', 1.400, zig([s * 14, -14], [s * 3, -7], Math.floor(v.time * 12) + s)); } return; } if (back) { c.globalAlpha = .35; ell(c, '#9fe0ff', 0, -12, 17, 21); c.globalAlpha = 1; } flame(c, 0, back ? 2 : 4, back ? 1.700 : .8, v.time, back ? ['#3f8fe8', '#8fd4ff', '#ffffff'] : ['#8fd4ff', '#e4f7ff', '#ffffff']); },
    horn_a: (c, v, back) => { if (back) return; const k = Math.abs(Math.sin(v.time * 6)); for (const s of [-1, 1]) { c.fillStyle = GEAR[TH][1]; c.fillRect(s * 14 - 5, 2, 10, 10); ell(c, GEAR[TH][1], s * 14, 12, 5, 2.400); ell(c, '#f3ead2', s * 14, 2, 5.200, 2.600); line(c, '#ffd23f', 1.300, [[s * 14 - 5, 4], [s * 14 - 1, 11], [s * 14 + 3, 4], [s * 14 + 5, 8]]); line(c, '#6b4426', 1.800, [[s * 8, -5 - k * 4], [s * 13, 1 - k * 5]]); } },
    horn_b: (c, v, back) => { if (back) return; for (const [x, y] of [[-17, 11], [-12, 12], [-7, 13], [-14, 8], [-9, 9]]) { ell(c, '#a86a12', x, y + 1, 4, 2.400); ell(c, '#ffd23f', x, y, 4, 2.400); } c.fillStyle = '#6b4426'; c.fillRect(5, 4, 15, 9); c.fillStyle = '#9a6438'; c.fillRect(5, 4, 15, 3); ell(c, '#ffd23f', 12.500, 3, 6.500, 2.800); line(c, '#e4b53c', 1.600, [[12.500, 5], [12.500, 12]]); const k = (v.time * .8) % 1; c.globalAlpha = 1 - k; ell(c, '#fff3c4', 12 + Math.sin(v.time * 3) * 4, 0 - k * 10, 1.600, 1.600); c.globalAlpha = 1; }
  };
  const TOWER = {
    troll: {
      gift: (c, v) => { person(c, '#6d4a86', '#4c3063', { skin: '#a9bd6b', hat: 'wizard', ha: '#4a5a3a', hb: '#31402a' }); c.save(); c.translate(9, 5); c.scale(.62, .62); pot(c, '#8fd636', '#c9f27a', v.time); c.restore(); },
      snipe: (c, v) => { person(c, '#8a5a32', '#643c1e', { beard: '#b5512a', hat: 'hood', ha: '#8d8478', hb: '#645c52' }); if (v.kick < .4) held(c, v, () => { line(c, '#6b4426', 2.4, [[-13, 0], [16, 0]]); poly(c, '#e6edea', [[15, -4], [25, 0], [15, 4]]); }); },
      ild: (c, v) => { line(c, '#5b3d28', 5, [[-11, 8], [9, 3]]); line(c, '#7a5236', 5, [[11, 8], [-9, 3]]); flame(c, 0, 4, 1.15 + v.kick * .35, v.time); },
      horn: (c, v) => { person(c, '#b8472b', '#8b2f1a', { beard: '#e2c072', hat: 'cap', ha: '#2f6d8c', hb: '#23536b' }); c.strokeStyle = '#d9b36a'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(5, -6); c.bezierCurveTo(16, -3, 17, -14, 12, -24); c.stroke(); ell(c, '#f0d79a', 11.5, -25, 5, 3.2, -.4); waves(c, 13, -27, (Math.sin(v.time * 3) + 1) / 2, '#fbf3dc'); }
    },
    orc: {
      bue: (c, v) => { c.scale(v.left, 1); person(c, '#4d8a4a', '#2f6335', { hat: 'hood' }); held(c, v, () => bow(c, v.kick)); },
      stein: (c, v) => { turret(c, v, '#8a5a32', '#5c3a1e', () => { bar(c, '#5b6470', '#363d47', -9, 0, 25, 13); bar(c, '#7a8490', '#4a525d', 13, 0, 5, 16); if (v.kick > .3) flame(c, 22, 2, .5, v.time); }); for (const a of [-10, 10]) { ell(c, '#3d2514', a, 7, 5.5, 5.5); ell(c, '#a8733f', a, 7, 3.6, 3.6); ell(c, '#3d2514', a, 7, 1.2, 1.2); } },
      frost: (c, v) => { c.scale(v.left, 1); person(c, '#5fa8d0', '#3a7aa8', { beard: '#f7fbfc', hat: 'wizard' }); staff(c, '#8fdcf0', '#f4fdff', v.kick); },
      gift: (c, v) => { c.scale(v.left, 1); person(c, '#7d8a3a', '#565f22', { beard: '#8a6a44', hat: 'hood', ha: '#8d6a40', hb: '#64482a' }); for (const s of [-1, 1]) { line(c, '#efe3c8', 2, [[s * 3, -16], [s * 7, -23], [s * 5, -28]]); line(c, '#efe3c8', 1.6, [[s * 7, -23], [s * 11, -26]]); } staff(c, '#6fbf3a', '#d4f59a', v.kick); },
      lyn: (c, v) => { c.scale(v.left, 1); person(c, '#7a55b8', '#523589', { beard: '#c9c2d8', hat: 'wizard' }); staff(c, '#ffdf4d', '#fffbe0', v.kick); },
      snipe: (c, v) => { c.scale(v.left, 1); person(c, '#2f62a8', '#1f4580', { beard: '#5b3d28', hat: 'wide', ha: '#5b3d28', hb: '#3d2718' }); held(c, v, () => { bar(c, '#9a6438', '#6b4020', -8, 1.5, 13, 5); bar(c, '#9aa4ae', '#5b6470', 3, 0, 19, 3.4); if (v.kick > .5) ell(c, '#ffe58a', 25, 0, 6 * v.kick, 4 * v.kick); }); },
      ild: (c, v) => { flame(c, -11, 8, .55, v.time); flame(c, 12, 8, .55, v.time + 1); person(c, '#d5432a', '#97260f', { beard: '#e8b04a', hat: 'wizard' }); flame(c, 10, -8, .6 + v.kick * .5, v.time); },
      horn: (c, v) => { person(c, '#8d98a6', '#5f6a78', { hat: 'kettle', ha: '#c9d1d8', hb: '#8d98a6' }); flag(c, 9, -28, '#2f62a8', '#ffd23f', v.time); }
    },
    medieval: {
      bue: (c, v) => { c.scale(v.left, 1); person(c, '#b83242', '#841c2b', { hat: 'kettle', ha: '#c9d1d8', hb: '#8d98a6' }); held(c, v, () => { bar(c, '#9a6438', '#6b4020', -5, 0, 17, 4); line(c, '#5b6470', 2.6, [[8, -9], [12, 0], [8, 9]]); line(c, '#fff', .9, [[8, -9], [v.kick ? 9 : 1, 0], [8, 9]]); }); },
      stein: (c, v) => { c.scale(v.left, 1); poly(c, '#5c3a1e', [[-13, 9], [-3, -10], [1, -10], [13, 9], [8, 9], [-1, -5], [-8, 9]]); line(c, '#a8733f', 2, [[-12, 9], [-2, -10]]); c.save(); c.translate(-1, -10); c.rotate(-2.6 + 1.7 * v.kick); line(c, '#9a6438', 3.4, [[-9, 0], [22, 0]]); if (!v.kick) { ell(c, '#59636f', 22, 3, 5, 5); ell(c, '#a3adb8', 21, 4, 3, 3); } c.fillStyle = '#841c2b'; c.fillRect(-15, -6, 10, 12); c.restore(); ell(c, '#2b2f30', -1, -10, 2.4, 2.4); },
      frost: (c, v) => { c.scale(v.left, 1); c.fillStyle = '#5c3a1e'; c.beginPath(); c.roundRect(4, -3, 13, 14, 3); c.fill(); c.fillStyle = '#9a6438'; c.fillRect(5, -1, 5, 11); line(c, '#8d98a6', 1.6, [[4, 1], [17, 1]]); line(c, '#8d98a6', 1.6, [[4, 7], [17, 7]]); ell(c, '#17151a', 10.5, -3, 6.5, 2.6); person(c, '#8a7a5a', '#5f5238', { hat: 'hood' }); held(c, v, () => { line(c, '#6b4426', 2.2, [[-4, 0], [12, 0]]); ell(c, '#17151a', 13, 0, v.kick ? 2.5 : 5, v.kick ? 2 : 4); }); },
      gift: (c, v) => { c.scale(v.left, 1); person(c, '#3a3640', '#211f26', { skin: '#e8dcc0', hat: 'wide', ha: '#3a3640', hb: '#17151a' }); poly(c, '#e8dcc0', [[2, -12], [16, -6], [3, -5]]); ell(c, '#17151a', 3, -9.5, 2, 2); held(c, v, () => { ell(c, '#6fbf3a', 9, 6, 4, 4.5); ell(c, '#d4f59a', 8, 5, 1.6, 1.8); }); },
      lyn: (c, v) => { c.scale(v.left, 1); person(c, '#3f6f8c', '#284c63', { beard: '#e9e4d3', hat: 'cap', ha: '#8a3fa8', hb: '#5f2878' }); line(c, '#b8792f', 2.4, [[10, 10], [10, -10]]); line(c, '#e0a04a', 2, [[5, -7], [15, -7]]); if (v.kick) { c.globalAlpha = v.kick * .6; ell(c, '#fff3a0', 10, -16, 13, 13); c.globalAlpha = 1; } ell(c, '#e0a04a', 10, -16, 6, 6); ell(c, '#ffe98a', 9, -17, 3.5, 3.5); },
      snipe: (c, v) => turret(c, v, '#9a6438', '#5c3a1e', () => { bar(c, '#a8733f', '#6b4020', -13, 0, 29, 6); line(c, '#4a525d', 3.4, [[5, -15], [12, -7], [13, 0], [12, 7], [5, 15]]); line(c, '#f7f1df', 1, [[5, -15], [v.kick ? 9 : -7, 0], [5, 15]]); if (!v.kick) { line(c, '#f7f1df', 2.4, [[-7, 0], [21, 0]]); poly(c, '#c9d1d8', [[20, -4], [28, 0], [20, 4]]); } }),
      ild: (c, v) => { const t = v.time * .5; flame(c, -6, 10, .5, t); flame(c, 6, 10, .5, t + 1); c.save(); c.translate(0, -5); c.rotate(v.tip * .3 * v.left); pot(c, '#ff9a1f', '#ffe58a', t); c.restore(); },
      horn: (c, v) => { person(c, '#e4b53c', '#a87a1a', { hat: 'cap', ha: '#b83242', hb: '#841c2b' }); line(c, '#ffd76a', 2.6, [[4, -7], [21, -14]]); poly(c, '#ffd76a', [[19, -17], [26, -20], [27, -12], [20, -11]]); poly(c, '#b83242', [[9, -8], [18, -12], [18, 2], [14, -1], [9, 5]]); waves(c, 25, -17, (Math.sin(v.time * 3) + 1) / 2, '#e4b53c'); }
    },
    scifi: {
      bue: (c, v) => turret(c, v, '#e9edf8', '#98a1c0', () => { for (const y of [-4, 4]) bar(c, '#c9cfe2', '#7f88a8', 0, y, 19, 4.4); ell(c, '#e9edf8', 0, 0, 8, 8); ell(c, '#1fb8c4', 2, 0, 4.5, 4.5); ell(c, '#b8fff2', 1, -1.5, 1.8, 1.6); if (v.kick) ell(c, '#b8fff2', 22, 0, 5 * v.kick, 7 * v.kick); }),
      stein: (c, v) => turret(c, v, '#d8dcec', '#7f88a8', () => { bar(c, '#c9cfe2', '#7f88a8', -8, 0, 22, 17); bar(c, '#ff8a4a', '#c2501f', 3, 0, 4, 18); ell(c, '#2b1650', 14, 0, 3.5, 7.5); ell(c, '#ff8a4a', 14, 0, 2 + v.kick * 2, 4.5); }),
      frost: (c, v) => { ell(c, '#98a1c0', 0, 5, 12, 6); c.fillStyle = '#2f7fb8'; c.beginPath(); c.roundRect(-9, -14, 11, 20, 5); c.fill(); c.fillStyle = '#9fe6f7'; c.beginPath(); c.roundRect(-7.5, -11, 4, 14, 2); c.fill(); turret(c, v, '#e9edf8', '#98a1c0', () => { bar(c, '#e9edf8', '#98a1c0', -2, 0, 14, 8); bar(c, '#9fe6f7', '#2f7fb8', 11, 0, 6, 12); if (v.kick) ell(c, '#f4fdff', 20, 0, 6 * v.kick, 8 * v.kick); }); },
      gift: (c, v) => { ell(c, '#98a1c0', 0, 6, 13, 6.5); ell(c, '#5a8f1c', 0, -5, 10, 11); ell(c, '#a6e63c', -1, -4, 8.4, 8.6); ell(c, '#e3ffb0', -4, -8, 2.6, 3); for (let i = 0; i < 3; i++) { const q = (v.time * .6 + i * .33) % 1; ell(c, '#e3ffb0', -3 + i * 3, 2 - q * 11, 1.4, 1.4); } c.fillStyle = '#e9edf8'; c.fillRect(-6, -18, 12, 4); c.save(); c.translate(0, -5); c.rotate(v.aim); bar(c, '#e9edf8', '#7f88a8', 9, 0, 9, 6); c.restore(); },
      lyn: (c, v) => { poly(c, '#7f88a8', [[-7, 8], [-3, -14], [3, -14], [7, 8]]); for (let i = 0; i < 4; i++) { ell(c, '#c2501f', 0, 5 - i * 5, 9 - i * 1.4, 2.8); ell(c, '#ffa05a', -1, 4.2 - i * 5, 7.5 - i * 1.3, 1.6); } if (v.kick) { c.globalAlpha = v.kick * .6; ell(c, '#fff3a0', 0, -18, 14, 14); c.globalAlpha = 1; } ell(c, '#98a1c0', 0, -18, 7, 6.4); ell(c, '#f4f6fd', -2, -20, 3.4, 2.8); },
      snipe: (c, v) => turret(c, v, '#6f78a0', '#434a70', () => { bar(c, '#e9edf8', '#98a1c0', -11, 0, 14, 12); for (const y of [-3.4, 3.4]) bar(c, '#c9cfe2', '#7f88a8', 0, y, 25, 3); line(c, v.kick ? '#fff' : '#ff5d8f', 2, [[1, 0], [23, 0]]); }),
      ild: (c, v) => { const hot = v.spec === 'b' ? ['#1f4fc4', '#5af4ff', '#ffffff'] : ['#c2185b', '#ff5d8f', '#fff0b0'], p = .5 + .5 * Math.sin(v.time * 5), lv = v.lv || 0; turret(c, v, '#c9cfe2', '#434a70', () => {
        for (const s of [-1, 1]) for (let i = 0; i < 3 + (lv > 3); i++) { c.fillStyle = i % 2 ? '#7f88a8' : '#98a1c0'; c.fillRect(-12 + i * 4, s > 0 ? 4 : -4 - 5 - S, 2.600, 5 + S); } // kjøleribber
        bar(c, '#e9edf8', '#7f88a8', -12, 0, 17, 11); bar(c, '#98a1c0', '#434a70', 4, 0, 13 + S * 2, 6 + S); c.globalAlpha = .45 + .3 * p; ell(c, hot[1], -4, 0, 7 + p, 7 + p); c.globalAlpha = 1; ell(c, hot[0], -4, 0, 5, 5); ell(c, hot[1], -4, 0, 3.800, 3.800); ell(c, hot[2], -4.500, -.800, 1.800 + p * .6, 1.800 + p * .6);
        bar(c, '#59628a', '#2b2f4c', 15 + S * 2, 0, 4, 9 + S); c.globalAlpha = .5 + v.kick * .5; ell(c, hot[1], 20 + S * 2, 0, 3 + v.kick * 6, 3 + v.kick * 5); c.globalAlpha = 1; ell(c, hot[2], 20 + S * 2, 0, 1.800 + v.kick * 2, 1.800 + v.kick * 2); }); },
      horn: (c, v) => { poly(c, '#7f88a8', [[-7, 9], [-2, -6], [2, -6], [7, 9]]); c.save(); c.translate(0, -9); c.rotate(-.7 + Math.sin(v.time) * .15); ell(c, '#98a1c0', 0, 0, 5, 14); ell(c, '#e9edf8', 2, 0, 4, 12.5); line(c, '#7f88a8', 1.6, [[2, 0], [12, 0]]); ell(c, '#ff5d8f', 12, 0, 2.6, 2.6); waves(c, 13, 0, (Math.sin(v.time * 4) + 1) / 2, '#ff8ac2'); c.restore(); }
    }
  };
  const BASE = { troll: ['#66757a', '#a5b1ab', '#8b9994'], orc: ['#6e4a30', '#b98a5a', '#9a6f45'], scifi: ['#2b2350', '#7f88b0', '#5c6590'], medieval: ['#565d69', '#a3a9b6', '#858c9b'] };
  // Sokkelen vokser til en mur på nivå 3 og et lite tårn på nivå 5. Svarer hvor høyt figuren står.
  const WALL = { troll: ['#5c6a6e', '#8b9994', '#7d8c88'], orc: ['#5c3a1e', '#a8733f', '#8a5a32'], scifi: ['#363d62', '#8f99ba', '#6f78a0'], medieval: ['#6a717f', '#b4bac6', '#949baa'] };
  function plinth(c, th, s, t) {
    const b = BASE[th], w = WALL[th], h = s > 1 ? 12 : 7, R = s > 1 ? 17 : 16.500, top = 9 - h;
    ell(c, b[0], 0, 13.500, R + 2.500, 7.500); ell(c, w[0], 0, 11, R, 7); c.fillStyle = w[0]; c.fillRect(-R, top, 2 * R, h + 2); c.fillStyle = w[2]; c.fillRect(-R, top, R * 1.3, h + 2); ell(c, w[2], -R * .3, 11, R * .7, 6.500); c.fillStyle = w[1]; c.fillRect(-R, top, R * .55, h + 1);
    if (th === 'orc') for (let i = -3; i < 4; i++) line(c, w[0], 1.300, [[i * 4.700, top + 4], [i * 4.700, 15.500 - Math.abs(i) * 1.100]]);
    else if (th === 'scifi') { for (let i = -2; i < 3; i++) line(c, i % 2 ? '#ff8ac2' : '#5af4ff', 2, [[i * 6, top + 9], [i * 6, 13.500 - Math.abs(i)]]); }
    else for (let y = 0; y < (s > 1 ? 3 : 2); y++) for (let i = -2; i < 3; i++) { c.fillStyle = (i + y) % 2 ? w[1] : w[0]; c.globalAlpha = .55; c.fillRect(i * 6.500 + (y % 2) * 3 - 3, top + 7 + y * 3.400 - Math.abs(i) * .7, 5.200, 2.400); c.globalAlpha = 1; }
    ell(c, s > 1 ? '#e4b53c' : w[0], 0, top + 1.500, R + 1, 7.300); ell(c, b[1], 0, top, R, 6.800); ell(c, b[2], 1.500, top + .5, R - 3, 5);
    if (s > 1) for (const q of [-1, 1]) { const x = q * (R + 1.500); // hjørnene bak
      if (th === 'troll') { poly(c, '#4c5a66', [[x - 4, 12], [x - 3, -8], [x, -13], [x + 4, -7], [x + 4, 12]]); poly(c, '#7d8c96', [[x - 4, 12], [x - 3, -8], [x, -13], [x, 12]]); line(c, '#7ff0ff', 1.500, [[x, -6], [x, 6]]); line(c, '#7ff0ff', 1.500, [[x, -4], [x + 2.500, -1], [x, 1]]); }
      else if (th === 'orc') flag(c, x, -14, '#2f62a8', '#ffd23f', t + q, q * 9, 9);
      else if (th === 'medieval') { c.fillStyle = '#949baa'; c.fillRect(x - 4, -6, 8, 18); c.fillStyle = '#b4bac6'; c.fillRect(x - 4, -6, 3.500, 18); poly(c, '#7a1826', [[x - 5.500, -5], [x, -17], [x + 5.500, -5]]); poly(c, '#b83242', [[x - 5.500, -5], [x, -17], [x, -5]]); }
      else { line(c, '#98a1c0', 4, [[x, 12], [x, -8]]); ell(c, '#5af4ff', x, -10, 3 + Math.sin(t * 4 + q) * .6, 4); } }
    return h;
  }
  function parapet(c, th, s) { // det som står foran føttene
    if (th === 'scifi') { line(c, '#5af4ff', 1.500, [[-13, 13.500], [0, 16], [13, 13.500]]); return; } const w = WALL[th], n = th === 'medieval' ? 5 : 4;
    for (let i = 0; i < n; i++) { const a = .35 + i / (n - 1) * 2.440, x = Math.cos(a) * 16, y = 9 + Math.sin(a) * 6.500; if (th === 'orc') { poly(c, w[0], [[x - 2.500, y + 3], [x - 2.500, y - 3], [x, y - 7], [x + 2.500, y - 3], [x + 2.500, y + 3]]); poly(c, w[1], [[x - 2.500, y + 3], [x - 2.500, y - 3], [x, y - 7], [x, y + 3]]); } else if (th === 'troll') { ell(c, w[0], x, y, 4.200, 3.400); ell(c, w[1], x - 1, y - 1, 2.800, 2); } else { c.fillStyle = w[0]; c.fillRect(x - 3, y - 4, 6, 6); c.fillStyle = w[1]; c.fillRect(x - 3, y - 4, 6, 2.200); } }
  }
  let GROW = true; // av: tårnene ser ut som før på alle nivåer
  function tower(c, type, x, y, o = {}) { // o: theme, lv, spec, aim, since, time
    const v = { theme: 'troll', lv: 0, aim: -.5, since: 9, time: 0, x, type, ...o }, b = BASE[v.theme], lv = v.lv, s = GROW ? lv > 3 ? 2 : lv > 1 ? 1 : 0 : 0;
    v.kick = ease.kick(v.since, .34); if (v.tip == null) v.tip = v.kick; v.left = Math.cos(v.aim) < 0 ? -1 : 1;
    c.save(); c.translate(x, y);
    if (v.pop != null && v.pop !== 1) { c.translate(0, 13); c.scale(Math.max(.02, v.pop), Math.max(.02, v.pop + (v.pop - 1) * .6)); c.translate(0, -13); }
    if (lv > 5) { // det legendariske tårnet: stråler av gull bak det
      const g = c.createRadialGradient(0, -4, 4, 0, -4, 34); g.addColorStop(0, 'rgba(255,226,120,.75)'); g.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = g; c.fillRect(-36, -40, 72, 72);
      for (let i = 0; i < 8; i++) { const a = v.time * .5 + i * .785, q = a + .16; c.globalAlpha = .4; poly(c, '#ffe9a0', [[0, -4], [Math.cos(a) * 31, -4 + Math.sin(a) * 31], [Math.cos(q) * 31, -4 + Math.sin(q) * 31]]); } c.globalAlpha = 1;
    }
    ell(c, 'rgba(12,24,34,.38)', 4 + s * 2, 14, 18 + s * 3, 7 + s); let up = 0;
    if (s) up = plinth(c, v.theme, s, v.time);
    else { ell(c, b[0], 0, 11, 16, 7.5); ell(c, b[1], 0, 8.5, 15.5, 7); ell(c, b[2], 2, 9, 12.5, 5); }
    c.translate(0, -up); if (lv > 0) c.scale(1 + lv * .025, 1 + lv * .025);
    S = s; TH = v.theme; const sp = GROW && v.spec && SPEC[type + '_' + v.spec], plus = s && PLUS[TH + '_' + type];
    if (sp) sp(c, v, true); if (plus) { c.save(); plus(c, v, false); c.restore(); }
    const z = JUICE ? ease.wobble(v.since) * ({ stein: .1, snipe: .09, bue: .05 }[type] || .06) + Math.sin(v.time * 2.2 + x) * .01 : 0;
    c.save(); c.translate(0, 9); c.scale(1 + z, 1 - z); c.translate(0, -9); const f = TOWER[v.theme][type]; if (f) f(c, v); else trollTower(c, type, v); c.restore();
    if (plus) { c.save(); plus(c, v, true); c.restore(); } if (s) parapet(c, TH, s); if (sp) sp(c, v, false); S = 0;
    c.restore();
    if (lv > 5) { const b = y - 41 + Math.sin(v.time * 2.4) * 1.500; poly(c, '#a86a12', [[x - 9, b + 7], [x - 10, b - 4], [x - 4.500, b + 1], [x, b - 7], [x + 4.500, b + 1], [x + 10, b - 4], [x + 9, b + 7]]); poly(c, '#ffd23f', [[x - 7.500, b + 5.500], [x - 8.300, b - 1], [x - 4, b + 3], [x, b - 4], [x + 4, b + 3], [x + 8.300, b - 1], [x + 7.500, b + 5.500]]); }
    const col = v.spec === 'b' ? '#7fe3f5' : '#ffd23f';
    for (let i = 0; i < lv; i++) { const a = x - (lv - 1) * 3 + i * 6; ell(c, '#1d1512', a, y + 18.500, 2.800, 2.800); ell(c, col, a, y + 18.200, 1.900, 1.900); }
  }
  // Hver sjef har sitt eget utstyr og sin egen farge. Tegnes bak (back) og foran kroppen, i kroppens mål, med hodet ved HEADS
  const KCOL = { slow: '#ffd23f', rush: '#ff7a2a', call: '#e0b25a', stun: '#ffe14d', ward: '#6fb8ff', dig: '#c08a4a', heal: '#5fe08a', twin: '#d77bff', rage: '#ff3b2a' };
  const HEADS = { troll: [2, -13], orc: [1, -12], medieval: [-1, -22], scifi: [7, -13] }, MAT = { troll: ['#9a8f78', '#5f5644'], orc: ['#6a737d', '#33363f'], medieval: ['#c9d1d8', '#6f7985'], scifi: ['#c9cfe2', '#434a70'] };
  function regalia(c, f, time, theme, back) {
    const k = f.boss, [hx, hy] = HEADS[theme], [m, d] = MAT[theme], g = KCOL[k] || KCOL.slow, sci = theme === 'scifi', w = Math.sin(time * 3 + f.id); if (!k || k === 'slow') return;
    if (back) {
      if (k === 'rush') for (let i = 0; i < 4; i++) { const q = (time * 2.4 + i * .25) % 1; c.globalAlpha = .75 * (1 - q); if (sci) line(c, '#ff9a4a', 3.400, [[-9 - q * 6, -10 + i * 6], [-22 - q * 9, -10 + i * 6]]); else flame(c, -11 - i * 2.500 - q * 4, 8 - i * 6, .62, time + i); c.globalAlpha = 1; }
      if (k === 'call') { flag(c, -12, hy - 20, g, '#8c1f1c', time, -14, 15); flag(c, 12, hy - 15, g, '#8c1f1c', time + 1, 13, 13); }
      if (k === 'stun') for (const s of [-1, 1]) { line(c, d, 3.400, [[s * 7, 4], [s * 15, hy - 6]]); ell(c, '#fff3a0', s * 15, hy - 8, 4 + w * .5, 4 + w * .5); c.globalAlpha = .35; ell(c, g, s * 15, hy - 8, 8, 8); c.globalAlpha = 1; }
      if (k === 'heal') { c.globalAlpha = .28 + .08 * w; ell(c, g, 0, hy + 8, 23, 25); c.globalAlpha = 1; for (let i = 0; i < 5; i++) { const a = -2.6 + i * .53; if (sci) line(c, '#bfffd6', 2.400, [[0, hy + 6], [Math.cos(a) * 21, hy + 6 + Math.sin(a) * 21]]); else { ell(c, '#2f8a4a', Math.cos(a) * 17, hy + 6 + Math.sin(a) * 17, 6.500, 3.400, a); ell(c, '#8ff0ae', Math.cos(a) * 18, hy + 5 + Math.sin(a) * 18, 4, 1.600, a); } } }
      if (k === 'rage') for (const [x, y] of [[-12, -6], [-14, 1], [-9, -12], [11, -8]]) poly(c, '#7d1410', [[x - 3, y + 3], [x + Math.sign(x) * 7, y - 9], [x + 3, y + 2]]);
      if (k === 'twin') { c.save(); c.globalAlpha = .55; c.translate(-7 + w * 1.500, -3); ell(c, g, hx - 4, hy, 8.500, 8); ell(c, '#5b2380', hx - 1, hy - .5, 1.600, 2); ell(c, '#5b2380', hx + 3.500, hy - .5, 1.600, 2); ell(c, g, -3, 1, 10, 9); c.restore(); }
      if (k === 'dig') { line(c, sci ? '#98a1c0' : '#6b4426', 3.400, [[-13, 9], [10, hy - 8]]); poly(c, m, sci ? [[7, hy - 10], [14, hy - 20], [15, hy - 7]] : [[2, hy - 15], [12, hy - 13], [18, hy - 3], [10, hy - 8]]); }
      if (k === 'ward') for (const s of [-1, 1]) { poly(c, d, [[s * 9, -9], [s * 20, -12], [s * 20, 4], [s * 14, 12], [s * 9, 6]]); poly(c, g, [[s * 11, -7], [s * 18, -9], [s * 18, 3], [s * 14, 8], [s * 11, 4]]); }
      return;
    }
    if (k === 'rush') { for (const s of [-1, 1]) line(c, '#ffd08a', 2, [[hx + s * 2 - 2, hy + 2], [hx + s * 2 + 3, hy + 4]]); fill(c, g, c => { c.moveTo(hx - 3, hy - 7); c.quadraticCurveTo(hx - 9, hy - 22, hx - 20, hy - 13 + w * 2); c.quadraticCurveTo(hx - 12, hy - 12, hx - 7, hy - 3); c.closePath(); }); }
    if (k === 'call') { fill(c, '#f0dcae', c => { c.moveTo(hx + 5, hy + 5); c.quadraticCurveTo(hx + 17, hy + 8, hx + 19, hy - 7); c.lineTo(hx + 12, hy - 6); c.quadraticCurveTo(hx + 11, hy + 1, hx + 4, hy + 2); c.closePath(); }); line(c, g, 2, [[hx + 12, hy - 6], [hx + 19, hy - 7]]); }
    if (k === 'stun') { for (const s of [-1, 1]) if (Math.sin(time * 13 + s * 2) > -.2) line(c, '#fff3a0', 1.700, zig([s * 15, hy - 8], [hx, hy - 9], Math.floor(time * 14) + s)); }
    if (k === 'heal') { ell(c, '#eafff0', 0, 2, 5.600, 5.600); c.fillStyle = '#1f9d4f'; c.fillRect(-1.300, -2, 2.600, 8); c.fillRect(-4, .700, 8, 2.600); }
    if (k === 'rage') { for (const s of [-1, 1]) { const q = (time * 1.500 + (s > 0 ? .5 : 0)) % 1; c.globalAlpha = .7 * (1 - q); ell(c, '#ffd0c4', hx + s * (7 + q * 9), hy + 2 - q * 8, 2.500 + q * 4, 2 + q * 3); c.globalAlpha = 1; } line(c, g, 2.400, [[hx - 5, hy - 4], [hx - 1, hy - 1.500]]); line(c, g, 2.400, [[hx + 7, hy - 4], [hx + 3, hy - 1.500]]); for (const x of [-7, -2, 3]) line(c, d, 2.600, [[x, 4], [x + 3, 6]]); }
    if (k === 'dig') { fill(c, sci ? '#ffb02e' : '#d9a03a', c => { c.arc(hx, hy - 3, 9, Math.PI, 0); c.closePath(); }); line(c, '#8a5a1a', 2.400, [[hx - 11, hy - 3], [hx + 12, hy - 3]]); c.globalAlpha = .35; poly(c, '#fff6c9', [[hx + 6, hy - 7], [hx + 30, hy - 13], [hx + 30, hy + 4]]); c.globalAlpha = 1; ell(c, '#fff6c9', hx + 5, hy - 7, 3, 3); }
    if (k === 'twin') { ell(c, '#f3d4ff', 0, 1, 4.600, 4.600); line(c, '#8a35b8', 2.200, [[0, -4], [0, 6]]); }
  }
  const SKIN = { smaa: ['#7d9a4a', '#56732f', '#b0c46c'], berg: ['#7c8487', '#555f65', '#a8b0ae'], konge: ['#8a7a56', '#5e5038', '#b5a376'] };
  function trollFoe(c, f, time, stone) {
    const x = f.x * U, y = f.y * U, k = { smaa: .8, varg: .85, ravn: .9, berg: 1.12, konge: 1.75 }[f.type], king = f.boss && !stone;
    const t = (f.d || 0) * (f.type === 'varg' ? 7.5 : 9) + f.id, bob = Math.abs(Math.sin(t)) * 2;
    const flip = f.dx < -.1 ? -1 : 1, cold = !stone && f.slowT > time;
    c.save(); c.translate(x, y);
    if (f.type === 'ravn') {
      ell(c, 'rgba(12,40,34,.28)', 4, 15, 9, 4); c.translate(0, -10 + Math.sin(time * 3 + f.id) * 2); c.scale(k * flip, k);
      const w = stone ? 2 : Math.sin(time * 11 + f.id) * 9, col = cold ? '#41657e' : '#23272f';
      poly(c, '#12151b', [[2, -2], [12, -8 - w], [5, 3]]); ell(c, col, 0, 0, 10, 5, .1);
      poly(c, col, [[-8, -1], [-17, -3], [-15, 3], [-8, 3]]); ell(c, col, 9, -4, 4.8, 4.2); poly(c, '#d9a03a', [[13, -5], [19, -2.5], [12.5, -1.5]]);
      poly(c, '#3a4150', [[-4, -2], [-12, -13 - w], [5, -2]]); ell(c, '#ff6a3d', 10, -5, 1.2, 1.2);
    } else {
      ell(c, 'rgba(12,40,34,.35)', 3, 11 * k, 12 * k, 4.5 * k); c.scale(k * flip, k); c.translate(0, -bob); if (king) regalia(c, f, time, 'troll', true);
      if (f.type === 'varg') {
        const a = stone ? '#8f9794' : cold ? '#6d9ab0' : '#6a5f63', b = stone ? '#737c7a' : cold ? '#4c7890' : '#4a4148', r = Math.sin(t) * 5;
        for (const [q, s] of [[-8, r], [-5, -r], [6, -r], [9, r]]) line(c, b, 3, [[q, 4], [q + s * .7, 12 + bob]]);
        ell(c, a, 0, 1, 13, 6.5); fill(c, a, c => { c.moveTo(-11, -2); c.quadraticCurveTo(-20, -8, -21, 1); c.quadraticCurveTo(-16, 1, -11, 4); });
        ell(c, b, 2, 4, 9, 3); ell(c, a, 12, -4, 6.5, 5.5); poly(c, a, [[14, -6], [22, -2], [14, 1]]); poly(c, b, [[8, -7], [9, -15], [13, -8]]); poly(c, a, [[12, -8], [14, -14], [16, -7]]);
        ell(c, stone ? '#5d6664' : '#ffd23f', 14.5, -5, 1.4, 1.2); ell(c, '#1c1a1c', 21, -2, 1.5, 1.4);
      } else {
        let [a, b, l] = stone ? ['#949d99', '#737c7a', '#bac1bb'] : SKIN[f.type]; if (cold) { a = '#6fa3b0'; b = '#4c7d90'; l = '#a9d3d8'; }
        const s = Math.sin(t) * 3, king = f.type === 'konge', rock = f.type === 'berg';
        line(c, b, 2, [[-8, 5], [-15, 4], [-17, -2 + s * .5]]); ell(c, stone ? b : '#4a3324', -17, -3 + s * .5, 2.4, 3);
        ell(c, b, -4 + s, 11 + bob, 5, 3.2); ell(c, b, 5 - s, 11 + bob, 5, 3.2);
        fill(c, a, c => { c.moveTo(-10, 9); c.quadraticCurveTo(-14, -6, -5, -11); c.lineTo(6, -11); c.quadraticCurveTo(14, -5, 11, 9); c.quadraticCurveTo(0, 13, -10, 9); });
        fill(c, l, c => { c.moveTo(-10, 8); c.quadraticCurveTo(-13, -6, -5, -11); c.quadraticCurveTo(-8, -2, -6, 9); });
        if (rock) { poly(c, b, [[-13, -4], [-9, -12], [-3, -9], [-6, -3]]); poly(c, '#6fa04f', [[-12, -6], [-9, -12], [-3, -9]]); poly(c, b, [[4, -9], [10, -11], [13, -3], [8, -4]]); }
        else if (!stone) fill(c, king ? '#7d2436' : '#8a5a32', c => { c.moveTo(-10.5, 3); c.quadraticCurveTo(0, 7, 11.5, 3); c.lineTo(11, 9); c.quadraticCurveTo(0, 13, -10, 9); });
        line(c, b, 4, [[9, -2], [13 + s * .4, 5]]);
        poly(c, a, [[-6, -12], [-15, -17], [-7, -7]]); poly(c, b, [[7, -13], [14, -18], [10, -8]]);
        ell(c, a, 2, -11, 9, 7.6); ell(c, l, -2, -13, 4, 3.6);
        const h = stone ? b : king ? '#e9e4d3' : rock ? '#3f4a42' : '#3d2b22';
        if (!king) poly(c, h, [[-6, -15], [-7, -23], [-2, -19], [0, -26], [3, -19], [8, -23], [8, -15], [1, -18]]);
        ell(c, stone ? b : '#fff6cf', 1, -12.5, 2.2, 2.4); ell(c, stone ? b : '#fff6cf', 7.5, -12.5, 2, 2.3);
        if (!stone) { ell(c, '#231c18', 1.8, -12, 1, 1.2); ell(c, '#231c18', 8.2, -12, 1, 1.2); }
        if (king) { fill(c, h, c => { c.moveTo(-5, -9); c.quadraticCurveTo(-3, 5, 4, 6); c.quadraticCurveTo(12, 3, 11, -9); }); poly(c, stone ? l : '#ffd23f', [[-7, -16], [-8, -26], [-3, -21], [1, -28], [5, -21], [11, -25], [10, -16]]); ell(c, '#c23a22', 1, -20, 1.6, 1.8); }
        ell(c, l, 6.5, -8.5, 4.6, 3.6); ell(c, b, 8, -7.4, 2.5, 1.5);
        if (!king) line(c, '#2c2a1e', 1.2, [[0, -5], [4, -4], [8, -4.6]]);
        if (rock) poly(c, '#fff6cf', [[2, -4.5], [3.2, -7.5], [4.4, -4.5]]);
      }
      if (king) regalia(c, f, time, 'troll', false);
    }
    c.restore();
  }

  // ---------- fiender i de andre temaene ----------
  function wolf(c, a, b, r, eye) { for (const [q, s] of [[-8, r], [-5, -r], [6, -r], [9, r]]) line(c, b, 3, [[q, 4], [q + s * .7, 12]]); ell(c, a, 0, 1, 13, 6.5); fill(c, a, c => { c.moveTo(-11, -2); c.quadraticCurveTo(-20, -8, -21, 1); c.quadraticCurveTo(-16, 1, -11, 4); }); ell(c, a, 12, -4, 6.5, 5.5); poly(c, a, [[14, -6], [22, -2], [14, 1]]); poly(c, b, [[8, -7], [9, -15], [13, -8]]); ell(c, eye, 14.5, -5, 1.4, 1.2); }
  function horse(c, a, b, r, cloth, mane) { for (const [q, s] of [[-8, r], [-5, -r], [6, -r], [9, r]]) line(c, b, 3, [[q, 3], [q + s * .8, 13]]); line(c, mane, 3.4, [[-12, -2], [-17, 2], [-16, 9]]); ell(c, a, 0, 0, 13, 7); if (cloth) poly(c, cloth, [[-11, -4], [8, -4], [9, 8], [5, 6], [1, 9], [-4, 6], [-9, 8]]); poly(c, a, [[6, -2], [11, -15], [16, -15], [14, 2]]); poly(c, a, [[11, -17], [22, -10], [20, -6], [12, -9]]); line(c, mane, 3, [[7, -5], [11, -16]]); ell(c, '#17151a', 15.5, -12.5, 1, 1); }
  function goon(c, s, q) { // q: skin, light, dark, cloth, cloth2
    ell(c, q.boot || '#2c2320', -4 + s, 12, 4.6, 3); ell(c, q.boot || '#2c2320', 5 - s, 12, 4.6, 3);
    fill(c, q.cloth, c => { c.moveTo(-9, 10); c.quadraticCurveTo(-12, -6, -5, -8); c.lineTo(6, -8); c.quadraticCurveTo(12, -5, 10, 10); }); fill(c, q.cloth2, c => { c.moveTo(3, 10); c.quadraticCurveTo(7, -2, 5, -8); c.quadraticCurveTo(12, -5, 10, 10); });
    c.fillStyle = '#3a2718'; c.fillRect(-9.5, 3, 20, 2.6); ell(c, q.skin, 1, -12, 8, 7.4); ell(c, q.light, -1.5, -14, 4, 3.4);
  }
  const eyes = (c, col, x = 2, y = -13) => { ell(c, col, x, y, 1.8, 1.6); ell(c, col, x + 5, y, 1.7, 1.6); ell(c, '#17151a', x + .6, y, .9, 1); ell(c, '#17151a', x + 5.5, y, .8, 1); };
  const tusks = c => { line(c, '#2f4420', 1.2, [[0, -7], [8, -7]]); poly(c, '#fff6cf', [[1, -7], [2, -11], [3.4, -7]]); poly(c, '#fff6cf', [[5.6, -7], [7, -11], [8, -7]]); };
  const axe = (c, k, s) => { c.save(); c.translate(11, 1); c.rotate(.25 + s * .05); c.scale(k, k); line(c, '#6b4426', 2.6, [[0, 9], [0, -15]]); poly(c, '#7d8894', [[-1, -17], [10, -20], [12, -10], [8, -6], [-1, -9]]); poly(c, '#d3dade', [[7, -19], [10, -20], [12, -10], [8, -6], [10, -12]]); c.restore(); };
  const sword = (c, k, s) => { c.save(); c.translate(12, 2); c.rotate(.35 + s * .05); c.scale(k, k); poly(c, '#d3dade', [[-2, 0], [-2, -16], [0, -21], [2, -16], [2, 0]]); line(c, '#e4b53c', 2.4, [[-5, 0], [5, 0]]); line(c, '#3a2718', 2.4, [[0, 1], [0, 6]]); c.restore(); };
  const shield = (c, x, y, k, a, b, m) => { c.save(); c.translate(x, y); c.scale(k, k); const d = c => { c.moveTo(-7, -8); c.lineTo(7, -8); c.quadraticCurveTo(8, 5, 0, 11); c.quadraticCurveTo(-8, 5, -7, -8); }; fill(c, '#d3dade', d); c.scale(.8, .8); fill(c, a, d); fill(c, b, c => { c.moveTo(0, -8); c.lineTo(7, -8); c.quadraticCurveTo(8, 5, 0, 11); }); line(c, m, 2, [[0, -5], [0, 7]]); line(c, m, 2, [[-4, -1], [4, -1]]); c.restore(); };
  function helm(c, a, b, plume) { if (plume) fill(c, plume, c => { c.moveTo(1, -18); c.quadraticCurveTo(-6, -30, -15, -20); c.quadraticCurveTo(-8, -20, -3, -14); }); fill(c, b, c => { c.moveTo(-7, -5); c.lineTo(-7, -14); c.quadraticCurveTo(1, -26, 9, -14); c.lineTo(9, -7); c.lineTo(4, -3); }); fill(c, a, c => { c.moveTo(-7, -5); c.lineTo(-7, -14); c.quadraticCurveTo(-3, -21, 1, -20); c.lineTo(1, -4); }); line(c, '#17151a', 2, [[1, -12.5], [9, -12.5]]); line(c, '#17151a', 1, [[4, -9], [4, -5]]); }
  const orcSkin = { skin: '#6f9440', light: '#93b85a', dark: '#4b6a2a' };
  const FOE = {
    orc: {
      smaa: (c, v) => { goon(c, v.s, { ...orcSkin, cloth: '#7a4a2c', cloth2: '#553019' }); poly(c, orcSkin.dark, [[-5, -13], [-14, -18], [-6, -8]]); eyes(c, '#ffe58a'); tusks(c); line(c, '#1e1512', 3, [[-1, -19], [-5, -25]]); axe(c, .8, v.s); },
      varg: (c, v) => { wolf(c, '#4d4a55', '#33303a', v.r, '#ff6a3d'); c.save(); c.translate(-2, -9); c.scale(.62, .62); goon(c, 0, { ...orcSkin, cloth: '#8c2f1c', cloth2: '#651c0e' }); poly(c, orcSkin.dark, [[-5, -13], [-18, -17], [-6, -8]]); eyes(c, '#ffe58a'); tusks(c); c.restore(); line(c, '#6b4426', 2, [[2, -4], [20, -14]]); poly(c, '#d3dade', [[19, -17], [27, -18], [21, -11]]); },
      ravn: (c, v) => { const w = v.w, m = '#a8392a', d = '#6d1f18'; fill(c, d, c => { c.moveTo(1, -2); c.lineTo(10, -13 - w); c.lineTo(17, -5 - w * .4); c.quadraticCurveTo(11, -5, 7, 2); }); line(c, d, 3.4, [[-6, 1], [-15, 4], [-22, 0]]); poly(c, m, [[-21, -4], [-28, -1], [-21, 3]]); ell(c, m, 0, 0, 10, 5); line(c, m, 5, [[8, -1], [13, -7]]); poly(c, m, [[10, -11], [22, -7], [12, -3]]); ell(c, '#ffe58a', 14, -8, 1.3, 1.1); fill(c, '#cf5540', c => { c.moveTo(3, -2); c.lineTo(-5, -17 - w); c.lineTo(-19, -9 - w * .5); c.quadraticCurveTo(-12, -7, -12, -1); c.quadraticCurveTo(-7, -4, -4, 0); }); line(c, d, 1.4, [[2, -2], [-5, -17 - w], [-12, -2]]); },
      berg: (c, v) => { line(c, '#5c3a1e', 6, [[13, 5], [18, -16]]); ell(c, '#7a5236', 18, -18, 6, 8); for (const [a, b] of [[13, -20], [23, -21], [18, -27]]) ell(c, '#d3dade', a, b, 1.8, 1.8); goon(c, v.s, { skin: '#a08a5a', light: '#c2ad78', dark: '#7a673f', cloth: '#a08a5a', cloth2: '#7a673f' }); ell(c, '#c2ad78', 0, 1, 7, 6.5); poly(c, '#6a737d', [[-12, -3], [-10, -11], [-2, -10], [-3, -3]]); poly(c, '#98a2ab', [[-12, -3], [-10, -11], [-6, -10.5], [-7, -3]]); c.fillStyle = '#7a4a2c'; c.fillRect(-9, 5, 19, 6); ell(c, '#fff6cf', 4.5, -13, 3, 2.8); ell(c, '#17151a', 5.2, -13, 1.4, 1.5); line(c, '#4e3f22', 1.6, [[0, -7], [8, -7.4]]); poly(c, '#fff6cf', [[2, -7], [3, -10], [4, -7]]); },
      konge: (c, v) => { poly(c, '#8c1f1c', [[-6, -8], [-18, 12], [-2, 11], [4, -7]]); goon(c, v.s, { ...orcSkin, cloth: '#3a3d47', cloth2: '#24262e' }); for (const s of [[-9, -8], [9, -7]]) { ell(c, '#6a737d', s[0], s[1], 5.5, 4.5); poly(c, '#efe3c8', [[s[0] - 2, s[1] - 3], [s[0], s[1] - 11], [s[0] + 2, s[1] - 3]]); } eyes(c, '#ff8a3d'); tusks(c); fill(c, '#4a525d', c => { c.arc(1, -14, 8.6, Math.PI, 0); }); line(c, '#efe3c8', 3.6, [[-7, -17], [-14, -20], [-14, -28]]); line(c, '#efe3c8', 3.6, [[9, -17], [16, -20], [16, -28]]); axe(c, 1.15, v.s); }
    },
    medieval: {
      smaa: (c, v) => { line(c, '#6b4426', 2, [[12, 11], [12, -22]]); poly(c, '#d3dade', [[9.6, -21], [12, -30], [14.4, -21]]); goon(c, v.s, { skin: '#e8bb8e', light: '#f5d3ac', cloth: '#5a3f86', cloth2: '#3e2963' }); eyes(c, '#fff'); fill(c, '#8d98a6', c => { c.arc(1, -14, 8, Math.PI, 0); }); ell(c, '#c9d1d8', 1, -14, 11, 2.4); shield(c, -7, 2, .75, '#5a3f86', '#3e2963', '#e4b53c'); },
      varg: (c, v) => { horse(c, '#8a5a38', '#5c3820', v.r, null, '#35200f'); c.save(); c.translate(-2, -10); c.scale(.6, .6); goon(c, 0, { skin: '#e8bb8e', light: '#f5d3ac', cloth: '#5a3f86', cloth2: '#3e2963' }); eyes(c, '#fff'); hat(c, 'hood', '#7a6a4a', '#4f4430'); c.restore(); line(c, '#6b4426', 2, [[-4, -3], [24, -12]]); poly(c, '#d3dade', [[22, -14.5], [30, -14], [23.5, -9]]); },
      ravn: (c, v) => { const w = v.w; poly(c, '#5f4128', [[2, -2], [13, -9 - w], [6, 3]]); ell(c, '#8a6440', 0, 0, 10, 5, .1); ell(c, '#f0dfc0', 3, 1.5, 6, 3); poly(c, '#8a6440', [[-8, -1], [-18, -2], [-16, 4], [-8, 3]]); ell(c, '#f0dfc0', 9, -4, 4.6, 4.2); fill(c, '#8a6440', c => { c.arc(9, -5, 4.4, 2.8, 6); }); poly(c, '#e4b53c', [[13, -5], [17, -2], [12.5, -1.5]]); poly(c, '#a87c50', [[-4, -2], [-13, -14 - w], [6, -2]]); line(c, '#f0dfc0', 1.2, [[-10, -10 - w], [0, -3]]); ell(c, '#17151a', 10, -5, 1.1, 1.1); },
      berg: (c, v) => { goon(c, v.s, { skin: '#98a2ab', light: '#c9d1d8', cloth: '#98a2ab', cloth2: '#6a737d', boot: '#59636f' }); poly(c, '#5a3f86', [[-5, -5], [6, -5], [7, 10], [-6, 10]]); line(c, '#e4b53c', 1.8, [[.5, -3], [.5, 8]]); helm(c, '#c9d1d8', '#8d98a6', '#5a3f86'); sword(c, .85, v.s); shield(c, -9, 2, 1.05, '#5a3f86', '#3e2963', '#e4b53c'); },
      konge: (c, v) => { horse(c, '#2b2a33', '#17161c', v.r * .7, '#4b2472', '#0f0e13'); line(c, '#e4b53c', 1.4, [[-10, 5], [-4, 4], [1, 6.5], [8, 5]]); c.save(); c.translate(-2, -12); c.scale(.8, .8); poly(c, '#4b2472', [[-4, -7], [-19, 10], [-4, 10]]); goon(c, 0, { skin: '#3a3d47', light: '#59636f', cloth: '#3a3d47', cloth2: '#24262e' }); helm(c, '#59636f', '#33363f', null); poly(c, '#ffd23f', [[-7, -16], [-9, -26], [-3, -21], [1, -28], [5, -21], [11, -26], [9, -16]]); line(c, '#ff5a3d', 2, [[2, -12.5], [8, -12.5]]); sword(c, 1.15, 0); c.restore(); }
    },
    scifi: {
      smaa: (c, v) => { for (const a of [-7, 0, 7]) line(c, '#1f8a5a', 3, [[a, 6], [a + v.s * (a ? 1 : -1), 13]]); ell(c, '#1f8a5a', 0, 0, 11, 10); ell(c, '#3cc483', -1.5, -1.5, 9, 8); line(c, '#1f8a5a', 2, [[-4, -8], [-7, -17]]); line(c, '#1f8a5a', 2, [[4, -8], [7, -16]]); ell(c, '#ff8ac2', -7, -18, 2.4, 2.4); ell(c, '#ff8ac2', 7, -17, 2.4, 2.4); ell(c, '#fff', 3.5, -2.5, 5, 5); ell(c, '#2b1650', 5, -2.3, 2.5, 2.8); ell(c, '#fff', 4.4, -3.4, .9, .9); line(c, '#0f5236', 1.4, [[-1, 5], [6, 5]]); },
      varg: (c, v) => { for (const [a, q] of [[-8, 1], [-2, -1], [5, 1], [10, -1]]) line(c, '#8a2f1c', 2.4, [[a, 1], [a - 3 + v.r * q * .5, -6], [a - 5 + v.r * q, 12]]); ell(c, '#b8431f', -6, 1, 9, 6.5); ell(c, '#f07a35', -7, -1, 7, 4.4); ell(c, '#b8431f', 8, 1, 7, 5.4); ell(c, '#f07a35', 7.5, -.5, 5, 3.4); for (const [a, b] of [[9, -2], [12, 0], [11, -4]]) ell(c, '#c8ff5a', a, b, 1.4, 1.4); line(c, '#ffe0c0', 2, [[14, 3], [19, 5]]); line(c, '#ffe0c0', 2, [[13, 5], [17, 9]]); },
      ravn: (c, v) => { ell(c, '#9fe6f7', 0, -4, 8, 8); ell(c, '#3cc483', 0, -3, 4, 4.4); ell(c, '#17151a', 1.8, -4, 1.4, 1.8); ell(c, '#e0fbff', -3.5, -8, 2, 1.6); ell(c, '#59628a', 0, 3, 16, 6); ell(c, '#c9cfe2', 0, 1, 16, 5); for (let i = 0; i < 4; i++) ell(c, (v.time * 5 + i | 0) % 2 ? '#ff5d8f' : '#ffe58a', -10.5 + i * 7, 2.5, 1.7, 1.4); },
      berg: (c, v) => { for (const [a, q] of [[-6, v.s], [7, -v.s]]) { line(c, '#434a70', 4.4, [[a, 1], [a - 5 + q, 6], [a + q, 12]]); ell(c, '#2b2f4c', a + 1 + q, 13, 5.4, 2.6); } c.fillStyle = '#59628a'; c.beginPath(); c.roundRect(-13, -17, 26, 20, 5); c.fill(); c.fillStyle = '#98a1c0'; c.beginPath(); c.roundRect(-13, -17, 21, 13, 5); c.fill(); c.fillStyle = '#2b1650'; c.beginPath(); c.roundRect(0, -14, 13, 7, 3); c.fill(); ell(c, '#ff3d5e', 7 + v.s * .5, -10.5, 2.6, 2.4); bar(c, '#c9cfe2', '#59628a', 6, 0, 15, 5); line(c, '#ffb03a', 2.4, [[-10, -8], [-4, -8]]); line(c, '#ffb03a', 2.4, [[-10, -12], [-5, -12]]); },
      konge: (c, v) => { for (const a of [-13, -5, 6, 14]) line(c, '#5f1f6d', 4, [[a * .6, 2], [a * 1.25, -2], [a * 1.3 + v.s * (a > 0 ? 1 : -1), 13]]); ell(c, '#5f1f6d', -9, -4, 12, 10); ell(c, '#a13bb8', -10, -6, 9.5, 7); for (const [a, b] of [[-14, -7], [-8, -10], [-7, -3]]) ell(c, '#c8ff5a', a, b, 2.2, 2); ell(c, '#5f1f6d', 7, -9, 10, 9.4); ell(c, '#a13bb8', 6, -11, 8, 7); poly(c, '#ffd23f', [[-1, -16], [-3, -27], [3, -21], [7, -29], [10, -21], [16, -25], [13, -14]]); ell(c, '#fff', 10, -10, 4.4, 4.6); ell(c, '#ff3d5e', 11.4, -10, 2.4, 3); line(c, '#ffe0f4', 2.2, [[10, -2], [14, 2], [12, 5]]); line(c, '#ffe0f4', 2.2, [[5, -1], [6, 4], [9, 5]]); }
    }
  };
  // ---------- lege, dele, skjold, skygge og grave: samme idé i alle temaer, med egne klær ----------
  const SK = {
    troll: { skin: '#86a34a', light: '#a8bf68', dark: '#5e7632', eye: '#fff6cf' }, orc: { ...orcSkin, eye: '#ffe58a' },
    medieval: { skin: '#e8bb8e', light: '#f5d3ac', dark: '#b98a5c', eye: '#fff' }, scifi: { skin: '#3cc483', light: '#7fe8b2', dark: '#1f8a5a', eye: '#fff' }
  };
  const plus = (c, x, y, r, col) => { line(c, col, r * .8, [[x - r, y], [x + r, y]]); line(c, col, r * .8, [[x, y - r], [x, y + r]]); };
  const face = (c, q, th) => { eyes(c, q.eye); if (th === 'troll') ell(c, q.light, 7, -9.5, 4.2, 3.2); if (th === 'orc') tusks(c); if (th === 'troll' || th === 'orc') poly(c, q.dark, [[-5, -13], [-14, -18], [-6, -8]]); };
  const NEW = {
    lege(c, v, th) {
      const q = SK[th];
      if (th === 'scifi') { const b = Math.sin(v.time * 4) * 1.5; c.translate(0, -5 + b); ell(c, '#98a1c0', 0, 3, 13, 8); ell(c, '#e9edf8', -1, 0, 12, 8.5); ell(c, '#2b1650', 7, -1, 4.5, 4); ell(c, '#7dffb0', 8, -1.4, 2.2, 2); plus(c, -4, -.5, 3.4, '#2fbf74'); line(c, '#98a1c0', 2, [[-2, -8], [-2, -14]]); ell(c, '#7dffb0', -2, -15, 3, 3); return; }
      const [a, b] = { troll: ['#5d7f8c', '#41616d'], orc: ['#e2d3ae', '#b8a57c'], medieval: ['#f1ecdf', '#c9c0ac'] }[th];
      line(c, '#6b4426', 2.6, [[12, 12], [12, -18]]); ell(c, 'rgba(125,255,160,.4)', 12, -21, 8, 8); ell(c, '#7dff9f', 12, -21, 4.2, 4.2);
      goon(c, v.s, { ...q, cloth: a, cloth2: b }); plus(c, 0, -1, 3, '#2f9e52'); face(c, q, th);
      if (th === 'troll') { fill(c, '#c23a3a', c => { c.moveTo(-11, -14); c.quadraticCurveTo(0, -33, 13, -14); c.quadraticCurveTo(1, -10, -11, -14); }); for (const [x, y] of [[-4, -18], [3, -22], [7, -16]]) ell(c, '#fff6e0', x, y, 2, 1.6); }
      else if (th === 'orc') { for (const [x, col] of [[-6, '#c8502a'], [-1, '#e8b534'], [4, '#c8502a']]) line(c, col, 3, [[x * .6, -18], [x * 1.5, -28]]); }
      else { fill(c, a, c => { c.arc(0, -13, 9.4, 2.5, 6.6); c.lineTo(-2, -12); }); }
    },
    dele(c, v, th) {
      const q = SK[th];
      if (th === 'scifi') { const w = Math.sin(v.time * 5) * 1.2; ell(c, '#b52f7a', 0, 2, 15 + w, 12 - w); ell(c, '#ff7dbd', -2, 0, 12.5 + w, 9.8 - w); ell(c, '#ffb9dc', -5, -4, 4, 2.6); for (const x of [-4, 6]) { ell(c, '#fff', x, -1, 3.6, 3.8); ell(c, '#2b1650', x + 1, -.6, 1.8, 2.1); } line(c, '#b52f7a', 1.6, [[1, -10], [1, 11]]); return; }
      if (th === 'medieval') { for (const x of [-9, 9]) { ell(c, '#3a2718', x, 9, 6, 6); ell(c, '#8a5a32', x, 9, 4, 4); line(c, '#3a2718', 1.6, [[x - 4 * Math.cos(v.s), 9 - 4 * Math.sin(v.s)], [x + 4 * Math.cos(v.s), 9 + 4 * Math.sin(v.s)]]); } poly(c, '#7a4e2b', [[-16, -4], [16, -4], [14, 7], [-14, 7]]); poly(c, '#a8733f', [[-16, -4], [16, -4], [15.6, -1], [-15.6, -1]]); for (const x of [-7, 5]) { c.save(); c.translate(x, -4); c.scale(.62, .62); goon(c, 0, { ...q, cloth: '#5a3f86', cloth2: '#3e2963' }); eyes(c, '#fff'); fill(c, '#8d98a6', c => { c.arc(1, -14, 8, Math.PI, 0); }); c.restore(); } poly(c, '#7a4e2b', [[-15, 0], [15, 0], [14, 7], [-14, 7]]); return; }
      const a = th === 'orc' ? '#8c2f1c' : '#6d5a86', b = th === 'orc' ? '#651c0e' : '#4c3d63'; // to hoder på én kropp
      goon(c, v.s, { ...q, cloth: a, cloth2: b }); ell(c, q.dark, 0, -11, 9, 4); for (const [x, y] of [[-7, -1], [6, 1]]) { c.save(); c.translate(x, y); c.scale(.84, .84); ell(c, q.skin, 1, -13, 8, 7.4); ell(c, q.light, -1.5, -15, 4, 3.4); face(c, q, th); if (th === 'troll') poly(c, '#3d2b22', [[-5, -17], [-5, -25], [0, -21], [4, -26], [7, -17]]); c.restore(); }
    },
    skjold(c, v, th, f) {
      const q = SK[th], on = f.sh > 0, [a, b] = { troll: ['#7a5a3a', '#543a22'], orc: ['#3a3d47', '#24262e'], medieval: ['#8d98a6', '#6a737d'], scifi: ['#59628a', '#434a70'] }[th];
      if (th === 'scifi') { for (const [x, k] of [[-6, v.s], [6, -v.s]]) line(c, '#434a70', 4, [[x, 3], [x + k, 12]]); ell(c, b, 0, -2, 11, 10); ell(c, '#c9cfe2', -1, -4, 9, 7.6); ell(c, '#2b1650', 5, -4, 4, 3.6); ell(c, '#ffb03a', 6, -4.4, 1.9, 1.7); if (on) { c.globalAlpha *= .4; ell(c, '#5af4ff', 0, -1, 18, 17); c.globalAlpha /= .4; c.strokeStyle = '#d4fdff'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, -1, 17, 0, TAU); c.stroke(); } return; }
      goon(c, v.s, { ...q, cloth: a, cloth2: b }); face(c, q, th); fill(c, b, c => { c.arc(1, -14.5, 8.6, Math.PI, 0); }); line(c, a, 2, [[-7, -15], [9, -15]]);
      if (on) shield(c, 9, 0, 1.45, { troll: '#a8733f', orc: '#8c2f1c', medieval: '#2f62a8' }[th], { troll: '#7a4e2b', orc: '#651c0e', medieval: '#1f4580' }[th], '#e4b53c'); else poly(c, '#6b4426', [[7, -2], [13, -4], [12, 4], [8, 7]]);
    },
    skygge(c, v, th, f) {
      const [a, b, e] = { troll: ['#7f97a8', '#566d7e', '#e8fbff'], orc: ['#4d3a5c', '#33253f', '#c8ff5a'], medieval: ['#3b3745', '#24212c', '#ffd23f'], scifi: ['#2b6f8c', '#1a4a63', '#7ffcff'] }[th], w = Math.sin(v.time * 6 + f.id) * 2;
      c.globalAlpha *= f.shown === false ? .3 : .92;
      fill(c, b, c => { c.moveTo(-10, 12); c.quadraticCurveTo(-12, -20, 1, -23); c.quadraticCurveTo(13, -18, 11, 11); c.lineTo(7, 7 + w); c.lineTo(3, 12); c.lineTo(-1, 7 - w); c.lineTo(-5, 12); }); fill(c, a, c => { c.moveTo(-9, 9); c.quadraticCurveTo(-10, -18, 0, -21); c.quadraticCurveTo(-3, -8, -4, 9); }); ell(c, '#120f18', 3, -13, 6, 5.4); ell(c, e, 1.4, -13, 1.6, 1.9); ell(c, e, 6, -13, 1.5, 1.8); if (th === 'orc' || th === 'medieval') { line(c, '#d3dade', 2, [[9, -1], [17, -5]]); }
    },
    grave(c, v, th) {
      const q = SK[th];
      if (th === 'scifi') { for (let i = 3; i >= 0; i--) { ell(c, i % 2 ? '#c2501f' : '#ff8a4a', -4 - i * 5, 5 + Math.sin(v.time * 8 + i) * 2, 7 - i, 6.4 - i); } ell(c, '#ff8a4a', 3, 1, 8, 8); poly(c, '#c9cfe2', [[8, -6], [21, 1], [8, 8]]); line(c, '#59628a', 1.6, [[11, -4], [13, 5]]); line(c, '#59628a', 1.6, [[15, -2], [16, 3]]); ell(c, '#c8ff5a', 4, -3, 2, 2); return; }
      if (th === 'medieval' || th === 'orc') { line(c, '#6b4426', 2.4, [[11, 11], [16, -12]]); poly(c, '#aab4bd', [[12, -11], [20, -11], [19, -20], [16, -23], [13, -20]]); goon(c, v.s, { ...q, cloth: '#7d6a4a', cloth2: '#5b4b31' }); face(c, q, th); fill(c, '#a8733f', c => { c.arc(1, -14, 8.6, Math.PI, 0); }); ell(c, '#ffe58a', 6, -18, 2.6, 2.4); return; }
      for (const [x, k] of [[-7, v.r], [7, -v.r]]) line(c, '#e8b4a0', 3.4, [[x, 7], [x + k * .6, 12]]); ell(c, '#3b3340', 0, 1, 14, 9); ell(c, '#574c5e', -2, -1, 11, 6.5); ell(c, '#3b3340', 11, 0, 7, 6); ell(c, '#ff9db0', 18, 0, 2.8, 2.6); ell(c, '#fff', 12, -3, 1.4, 1.3); for (const y of [4, 8]) line(c, '#f1dcc8', 2.2, [[8, y], [15, y + 2]]); // moldvarp
    }
  };
  function mound(c, x, y, time, theme) { // jordhaugen over en som graver
    const [a, b] = { troll: ['#7a5a35', '#a07a4a'], orc: ['#7d4a26', '#b0733f'], medieval: ['#8b9aa6', '#eef4f7'], scifi: ['#5a3a86', '#8a63b8'] }[theme];
    ell(c, a, x, y + 9, 13, 6); ell(c, b, x - 1, y + 6, 10, 5); for (let i = 0; i < 4; i++) { const q = (time * 2.2 + i * .25) % 1; ell(c, b, x - 9 + i * 6, y + 4 - Math.sin(q * 3.14) * 10, 2.2, 2); }
  }

  // ---------- helten og soldatene ----------
  const HEROES = {
    troll: (c, v) => { person(c, '#b03a2e', '#7c241b', { hat: 'cap', ha: '#8d98a6', hb: '#5f6a78' }); line(c, '#e8b04a', 3, [[-5, -7], [-9, 3]]); held(c, v, () => { line(c, '#6b4426', 2.6, [[-4, 0], [15, 0]]); poly(c, '#dfe6e2', [[10, -1], [12, -9], [20, -6], [20, 6], [12, 9], [10, 1]]); }); shield(c, -9, 3, .72, '#2f6d8c', '#23536b', '#e4b53c'); },
    orc: (c, v) => { person(c, '#2f62a8', '#1f4580', { beard: '#8a5a32', hat: 'kettle', ha: '#e4b53c', hb: '#a87a1a' }); held(c, v, () => { poly(c, '#eaf0f2', [[2, -2], [20, -1.4], [24, 0], [20, 1.4], [2, 2]]); line(c, '#e4b53c', 2.4, [[2, -5], [2, 5]]); }); shield(c, -9, 3, .8, '#f1ecdf', '#c9c0ac', '#2f62a8'); },
    medieval: (c, v) => { person(c, '#c9d1d8', '#8d98a6', {}); helm(c, '#e3e8ee', '#a3adb8', '#b83242'); poly(c, '#b83242', [[-4, -4], [4, -4], [5, 8], [-5, 8]]); held(c, v, () => { poly(c, '#eaf0f2', [[2, -2.4], [23, -1.4], [27, 0], [23, 1.4], [2, 2.4]]); line(c, '#e4b53c', 2.6, [[2, -6], [2, 6]]); }); },
    scifi: (c, v) => { person(c, '#e9edf8', '#98a1c0', {}); ell(c, '#e9edf8', 0, -9.5, 7.6, 7.4); ell(c, '#1c3a5c', 2, -9.5, 5.4, 4.4); ell(c, '#5af4ff', 3, -11, 2.2, 1.3); line(c, '#ff8a4a', 2.6, [[-7, 0], [7, 0]]); held(c, v, () => { bar(c, '#59628a', '#2b2f4c', 0, 0, 16, 6); line(c, '#5af4ff', 3, [[14, 0], [20, 0]]); }); }
  };
  // De fire andre heltene. Hver er bygd av klassens ting og temaets farger: [klær, mørk, hud/skjegg, metall, lys]
  const PAL = {
    skytter: { troll: ['#3f7f42', '#28582c', '#d9a03a', '#6b4426', '#f4f7f3'], orc: ['#356b38', '#1f4a28', '#8a5a32', '#4a3020', '#eaf0f2'], medieval: ['#7a4e9c', '#51306d', '#5b3d28', '#8a5a32', '#ffe08a'], scifi: ['#39415f', '#252b45', '#5af4ff', '#59628a', '#ff5d8f'] },
    magiker: { troll: ['#7a3f8c', '#4f2560', '#e8e4d4', '#5b4124', '#a6e63c'], orc: ['#c25a1f', '#84380f', '#efe6d2', '#6b4020', '#ffb03a'], medieval: ['#2f4fb0', '#1c3178', '#f7f5ee', '#8a6a34', '#9fe6ff'], scifi: ['#5b2f9c', '#391a69', '#d9c2ff', '#8a63b8', '#ff7dfb'] },
    bygger: { troll: ['#8a5a32', '#5b3a1f', '#b5512a', '#8d98a6', '#ff9a3c'], orc: ['#a8733f', '#6f4822', '#d9742a', '#aab4bd', '#ffd23f'], medieval: ['#c9a04a', '#8a6a24', '#6b4a30', '#97a2ad', '#fff3c9'], scifi: ['#ffb02e', '#b8720f', '#e9edf8', '#59628a', '#5af4ff'] },
    aander: { troll: ['#5b6b4a', '#36422b', '#efe3c8', '#cbbf9e', '#c8f5a0'], orc: ['#3f6f8c', '#264a61', '#dff3ff', '#8a5a32', '#9fd8ff'], medieval: ['#2f2b3a', '#1a1722', '#e6e0ee', '#59555f', '#a6e63c'], scifi: ['#2b4a63', '#182c40', '#c9cfe2', '#434a70', '#5af4ff'] }
  };
  const CLASS = {
    skytter(c, v, th, q) {
      poly(c, '#6b4426', [[-10, -8], [-4, -10], [-2, 3], [-8, 5]]); for (const i of [0, 1, 2]) line(c, q[4], 1.5, [[-9 + i * 2.4, -9], [-11 + i * 2.4, -15]]);
      person(c, q[0], q[1], th === 'scifi' ? {} : { beard: th === 'medieval' ? undefined : q[2] });
      if (th === 'scifi') { ell(c, q[0], 0, -10, 7.6, 7.4); poly(c, q[2], [[-1, -12.5], [8, -12.5], [8, -9], [0, -8.500]]); ell(c, '#fff', 5.500, -11, 1.3, 1); }
      else { fill(c, q[1], c => { c.moveTo(-9, -3); c.quadraticCurveTo(-12, -20, 1, -20); c.quadraticCurveTo(9, -19, 9, -11); c.quadraticCurveTo(2, -16, -3, -10); c.closePath(); }); fill(c, q[0], c => { c.moveTo(-8, -6); c.quadraticCurveTo(-10, -18, 1, -18.500); c.quadraticCurveTo(7, -18, 8, -13); c.quadraticCurveTo(0, -17, -4, -10); c.closePath(); }); poly(c, th === 'medieval' ? '#ffd23f' : '#e5432a', [[-5, -17], [-14, -25], [-8, -15]]); }
      held(c, v, () => { if (th === 'scifi') { bar(c, '#59628a', '#2b2f4c', -4, 0, 26, 5); line(c, q[4], 2.4, [[20, 0], [27, 0]]); ell(c, q[2], 7, -5, 3, 2.4); } else { const p = v.kick > .1 ? 6 : 1; c.strokeStyle = q[3]; c.lineWidth = 3; c.beginPath(); c.arc(4, 0, 14, -1.25, 1.25); c.stroke(); line(c, '#fff', 1, [[8.400, -13.300], [p, 0], [8.400, 13.300]]); line(c, '#8a5a32', 1.800, [[p, 0], [22, 0]]); poly(c, '#eaf0f2', [[20, -3], [27, 0], [20, 3]]); } });
    },
    magiker(c, v, th, q) {
      poly(c, q[1], [[-7, -4], [7, -4], [11, 13], [-11, 13]]); poly(c, q[0], [[-6, -4], [3, -4], [5, 13], [-10, 13]]); person(c, q[0], q[1], th === 'scifi' ? {} : { beard: th === 'troll' ? undefined : q[2] });
      if (WEAR.hat) ell(c, q[1], -2, -13, 6, 4.500); else if (th === 'scifi') { ell(c, '#e9c8b0', 0, -10, 6.800, 7); fill(c, q[1], c => { c.arc(0, -11, 7.600, Math.PI * .95, Math.PI * 1.95); c.closePath(); }); ell(c, q[4], 5, -14, 2, 2); for (const x of [2, 5.500]) ell(c, q[4], x, -9.500, 1.200, 1.500); }
      else if (th === 'troll') { ell(c, q[2], -5, -6, 4, 8); ell(c, q[2], 6, -5, 2.600, 6); poly(c, q[1], [[-13, -13], [12, -13], [8, -16], [-9, -16]]); poly(c, q[0], [[-8, -15], [7, -15], [1, -24], [-8, -30], [-4, -22]]); line(c, q[4], 2, [[-8, -16], [7, -16]]); }
      else { poly(c, q[1], [[-11, -13], [11, -13], [7, -16.500], [-7, -16.500]]); poly(c, q[0], [[-7, -15], [7, -15], [th === 'orc' ? 1 : 2, -32]]); ell(c, q[4], th === 'orc' ? 1 : 2, -31, 2.200, 2.200); line(c, th === 'orc' ? '#ffd23f' : '#ffe08a', 2, [[-7, -16], [7, -16]]); }
      held(c, v, () => { line(c, q[3], 3, [[-8, 0], [17, 0]]); c.globalAlpha = .35; ell(c, q[4], 21, 0, 9 + v.kick * 5, 9 + v.kick * 5); c.globalAlpha = 1; ell(c, q[4], 21, 0, 5 + v.kick * 2, 5 + v.kick * 2); ell(c, '#fff', 20, -1.500, 1.900, 1.900); });
    },
    bygger(c, v, th, q) {
      if (th === 'scifi') { bar(c, '#59628a', '#2b2f4c', -15, -4, 8, 13); line(c, q[4], 2, [[-13, -1], [-13, 5]]); } else { ell(c, '#6b4426', -9, 1, 5.500, 8); ell(c, '#8a5a32', -9, -1, 4.500, 5.500); }
      person(c, q[0], q[1], { beard: th === 'scifi' ? undefined : q[2] }); poly(c, th === 'troll' ? '#4e3019' : th === 'scifi' ? '#39415f' : '#e9dcc0', [[-4, -2], [5, -2], [7, 9], [-5, 9]]); line(c, '#3a2618', 2, [[-7, 4], [8, 4]]);
      if (th === 'scifi') { fill(c, q[0], c => { c.arc(0, -11, 8.200, Math.PI, 0); c.closePath(); }); line(c, q[1], 2.400, [[-10, -11], [11, -11]]); ell(c, '#fff8c9', 7, -14, 2.800, 2.800); } else if (th === 'orc') { fill(c, '#e4b53c', c => { c.arc(0, -11, 8, Math.PI, 0); c.closePath(); }); for (const x of [2, 7]) { ell(c, '#3a2618', x, -11, 3.300, 3.300); ell(c, '#9fe6f7', x, -11, 2.200, 2.200); } } else if (th === 'medieval') { poly(c, '#b83242', [[-9, -12], [9, -12], [7, -18], [-4, -20], [-9, -17]]); } else line(c, '#e5432a', 3, [[-7.500, -13], [7.500, -14]]);
      held(c, v, () => { line(c, '#6b4426', 3, [[-5, 0], [16, 0]]); if (th === 'scifi') { poly(c, q[3], [[12, -5], [22, -8], [20, -2], [24, 0], [20, 2], [22, 8], [12, 5]]); ell(c, q[4], 15, 0, 2.400, 2.400); } else { poly(c, '#59636f', [[13, -9], [21, -9], [21, 9], [13, 9]]); poly(c, q[3], [[13, -9], [17, -9], [17, 9], [13, 9]]); } });
    },
    aander(c, v, th, q) {
      const t = ranked.t || 0; for (let i = 0; i < 3; i++) { const a = t * 1.600 + i * 2.094; c.globalAlpha = .55; ell(c, q[4], Math.cos(a) * 17, -4 + Math.sin(a) * 6, 3, 3); c.globalAlpha = 1; ell(c, '#fff', Math.cos(a) * 17, -4.500 + Math.sin(a) * 6, 1.300, 1.300); }
      poly(c, q[1], [[-7, -5], [7, -5], [10, 13], [5, 10], [1, 14], [-4, 10], [-10, 13]]); person(c, q[0], q[1], {}); poly(c, q[0], [[-6, -5], [3, -5], [4, 11], [-1, 9], [-8, 12]]);
      if (th === 'scifi') { ell(c, q[0], 0, -10, 7.500, 7.200); ell(c, q[4], 3, -10.500, 3.800, 3.800); ell(c, '#fff', 4, -11.500, 1.400, 1.400); line(c, q[3], 2, [[-4, -16], [-7, -25]]); ell(c, q[4], -7, -25, 2, 2); }
      else { fill(c, q[1], c => { c.moveTo(-9, -3); c.quadraticCurveTo(-12, -22, 2, -21); c.quadraticCurveTo(11, -19, 9, -6); c.closePath(); }); ell(c, '#141119', 3, -11, 5.600, 6); for (const x of [1.500, 6]) ell(c, q[4], x, -11, 1.400, 1.700); if (th === 'troll') { poly(c, q[2], [[-6, -16], [6, -18], [7, -22], [0, -26], [-7, -22]]); for (const x of [-2, 3]) ell(c, '#141119', x, -21, 1.500, 1.700); } if (th === 'orc') { poly(c, '#8d98a6', [[-7, -17], [-9, -27], [-2, -20]]); poly(c, '#8d98a6', [[4, -19], [8, -27], [9, -16]]); } }
      held(c, v, () => { line(c, th === 'scifi' ? q[3] : '#5b4124', 3, [[-9, 0], [16, 0]]); if (th === 'scifi') { ell(c, q[2], 19, 0, 4, 4); line(c, q[4], 2, [[20, -7], [25, 0], [20, 7]]); } else { ell(c, q[2], 20, 0, 5, 4.500); for (const y of [-1.800, 1.800]) ell(c, '#1c1a20', 21.500, y, 1.300, 1.300); c.globalAlpha = .4 + v.kick * .4; ell(c, q[4], 20, 0, 9, 9); c.globalAlpha = 1; } });
    }
  };
  // Åndemanerens hjelpere: skjeletter, åndeulver eller droner
  function helper(c, u, time, theme) {
    const x = u.x * U, y = u.y * U, s = Math.sin(time * 9 + u.id) * (u.walk ? 3 : 0), left = Math.cos(u.aim || 0) < 0 ? -1 : 1, hit = time - u.last < .1 ? ease.lunge((time * 2 + u.id * .37) % 1) * 5 : 0, out = Math.min(1, (u.end - time) / 1.5), q = PAL.aander[theme];
    c.save(); c.translate(x, y); c.globalAlpha = Math.max(.2, out); ell(c, 'rgba(12,30,30,.3)', 1, 9, 8, 3); if (u.rage > time) { c.globalAlpha *= .4; ell(c, q[4], 0, -2, 15, 15); c.globalAlpha = Math.max(.2, out); } { const k = .95 * Math.min(1.5, Math.max(.72, Math.sqrt(u.size || 1))); c.translate(0, 9); c.scale(left * k, k); c.translate(0, -9); }
    if (theme === 'scifi') { const f = Math.sin(time * 4 + u.id) * 2 - 6; c.translate(hit, f); for (const k of [-9, 9]) { line(c, '#434a70', 2, [[0, 0], [k, -4]]); c.globalAlpha *= .6; ell(c, '#d4fdff', k, -5, 6, 1.800); c.globalAlpha = out; } ell(c, '#59628a', 0, 0, 8, 6.500); ell(c, '#c9cfe2', -1, -1.500, 6.500, 4.600); ell(c, '#182c40', 4, 0, 3.200, 3.200); ell(c, '#5af4ff', 4.500, 0, 1.900, 1.900); line(c, '#434a70', 2, [[5, 4], [11, 5]]); }
    else if (theme === 'orc') { c.globalAlpha *= .85; for (const [a, k] of [[-7, s], [-3, -s], [5, s], [8, -s]]) line(c, '#6fb4e0', 2.600, [[a, 2], [a + k, 10]]); ell(c, '#6fb4e0', 0, -1, 11, 6); ell(c, '#c9ecff', -1, -3, 9, 4); ell(c, '#9fd8ff', 11 + hit, -5, 5.500, 5); poly(c, '#c9ecff', [[8, -8], [9, -15], [12, -9]]); poly(c, '#9fd8ff', [[14 + hit, -6], [20 + hit, -3], [14 + hit, -1]]); ell(c, '#fff', 12 + hit, -6, 1.400, 1.400); line(c, '#9fd8ff', 3.400, [[-10, -2], [-17, -8 + s]]); }
    else { const b = theme === 'troll' ? '#efe3c8' : '#dcd8e4', d = theme === 'troll' ? '#b3a482' : '#8f8a9c'; for (const [k, m] of [[-3, s], [3, -s]]) line(c, d, 2.400, [[k, 3], [k + m, 11]]); line(c, d, 2.400, [[0, -5], [0, 4]]); for (const k of [-3.500, -.500, 2.500]) line(c, b, 2, [[-4.500, k], [4.500, k]]); ell(c, b, 0, -11, 6, 5.600); poly(c, b, [[-3, -8], [4, -8], [3, -4], [-2, -4]]); for (const k of [0, 4]) ell(c, '#1c1a20', k, -11, 1.600, 1.900); ell(c, q[4], 0, -11, .700, .800); ell(c, q[4], 4, -11, .700, .800); line(c, d, 2.200, [[3, -2], [9 + hit, 0]]); if (theme === 'medieval') poly(c, '#aab4bd', [[8 + hit, -2], [20 + hit, -7], [10 + hit, 1]]); else line(c, '#6b4426', 3.600, [[9 + hit, 2], [15 + hit, -9]]); }
    c.restore();
  }
  // Byggmesterens lille tårn
  function gun(c, g, time, theme) {
    const q = PAL.bygger[theme], k = ease.kick(time - g.last, .22), left = g.end - time; c.save(); c.translate(g.x * U, g.y * U); if (left < 3 && Math.sin(time * 14) > .3) c.globalAlpha = .45;
    ell(c, 'rgba(12,30,30,.33)', 2, 9, 12, 5); for (const x of [-8, 8]) line(c, theme === 'scifi' ? '#434a70' : '#4e3019', 3, [[x * .3, 0], [x, 9]]); ell(c, theme === 'scifi' ? '#59628a' : '#7a4e2b', 0, 1, 8, 5.500); ell(c, q[3], 0, -2, 7, 5.500);
    c.translate(0, -4); c.rotate(g.aim); c.translate(-k * 4, 0); poly(c, theme === 'scifi' ? '#2b2f4c' : '#3a2618', [[-7, -4.500], [16, -3], [16, 3], [-7, 4.500]]); poly(c, q[0], [[-7, -4.500], [16, -3], [16, 0], [-7, 0]]); if (k > .3) { ell(c, '#ffd76a', 20, 0, 6 * k, 5 * k); ell(c, '#fff', 19, 0, 3 * k, 2.600 * k); } c.restore();
  }
  // Nettfella og den brennende bakken etter ildregnet
  function trap(c, q, time, theme) {
    const x = q.x * U, y = q.y * U, r = q.r * U, sci = theme === 'scifi', out = Math.min(1, (q.end - time) * 1.5); c.save(); c.globalAlpha = Math.max(0, out);
    if (q.k === 'fire') { c.globalAlpha = out * .5; ell(c, sci ? '#1c5a78' : '#4a1c0c', x, y, r, r * .8); c.globalAlpha = out * .45; ell(c, sci ? '#5af4ff' : '#ff7a1f', x, y, r * .82, r * .62); c.globalAlpha = out * .9; for (let i = 0; i < 7; i++) { const a = i * .9 + q.id, k = i ? .62 : 0; flame(c, x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * .75 + 5, .5 + .16 * Math.sin(time * 7 + i * 2), time + i, sci ? ['#1f9fc4', '#5af4ff', '#eaffff'] : undefined); } c.restore(); return; }
    c.translate(x, y); c.strokeStyle = sci ? '#5af4ff' : '#f3e6c0'; c.lineWidth = 2; c.globalAlpha = out * (sci ? .6 + .3 * Math.sin(time * 5) : .9); for (const k of [1, .66, .33]) { c.beginPath(); for (let i = 0; i <= 8; i++) { const a = i * .785, X = Math.cos(a) * r * k, Y = Math.sin(a) * r * k * .8; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); }
    for (let i = 0; i < 8; i++) { const a = i * .785; line(c, c.strokeStyle, 1.6, [[0, 0], [Math.cos(a) * r, Math.sin(a) * r * .8]]); ell(c, sci ? '#eaffff' : '#8d6a3a', Math.cos(a) * r, Math.sin(a) * r * .8, 3, 3); } c.restore();
  }
  // Veisperringen: spisse stokker, eller et kraftfelt i sci-fi
  function wall(c, u, time, theme) {
    const x = u.x * U, y = u.y * U, k = time - u.last < .1 ? Math.sin(time * 40) * 1.2 : 0, up = Math.abs(Math.sin(u.aim || 0)) > .7, sci = theme === 'scifi', out = Math.min(1, u.end - time); c.save(); c.translate(x + k, y); c.globalAlpha = Math.max(.25, out); ell(c, 'rgba(12,30,30,.35)', 2, 12, up ? 22 : 12, up ? 6 : 18);
    for (let i = -2; i <= 2; i++) { const X = up ? i * 9 : 0, Y = up ? 6 : i * 7 + 4; if (sci) { c.globalAlpha = out * .55; poly(c, '#5af4ff', [[X - 5, Y], [X - 5, Y - 24], [X + 5, Y - 24], [X + 5, Y]]); c.globalAlpha = out; line(c, '#eaffff', 1.6, [[X - 5, Y - 24], [X + 5, Y - 24]]); if (Math.abs(i) === 2) { line(c, '#434a70', 6, [[X, Y + 3], [X, Y - 27]]); ell(c, '#5af4ff', X, Y - 28, 3.6, 3.6); } }
      else { const a = theme === 'medieval' ? ['#59636f', '#aab4bd'] : ['#5b3a1e', '#9a6a3a']; poly(c, a[0], [[X - 5, Y + 5], [X - 5, Y - 19], [X, Y - 28], [X + 5, Y - 19], [X + 5, Y + 5]]); poly(c, a[1], [[X - 4, Y + 4], [X - 4, Y - 18], [X - .5, Y - 25], [X, Y + 4]]); } }
    if (!sci) line(c, '#3a2618', 3.500, up ? [[-23, -6], [23, -6]] : [[0, -22], [0, 14]]); c.restore(); life(c, u, u.max, x, y - 36);
  }
  // Steinen som ruller mot fienden
  function boulder(c, q, time, theme) {
    const x = q.x * U, y = q.y * U, sci = theme === 'scifi', a = time * 9; ell(c, 'rgba(12,30,30,.4)', x + 2, y + 13, 21, 7); ell(c, sci ? '#434a70' : '#59636a', x, y - 6, 20, 20); ell(c, sci ? '#c9cfe2' : '#98a4a6', x - 3, y - 9, 15, 15);
    for (let i = 0; i < 4; i++) { const b = a + i * 1.57, X = Math.cos(b) * 11, Y = Math.sin(b) * 11; ell(c, sci ? '#ff8a4a' : '#6d797c', x + X, y - 6 + Y, 3.600, 3.600); } for (let i = 0; i < 3; i++) { const t = (time * 2 + i * .33) % 1; c.globalAlpha = .5 * (1 - t); ell(c, '#e9d5a6', x - Math.cos(q.aim || 0) * (16 + t * 22), y + 10 - Math.sin(q.aim || 0) * (12 + t * 20) - t * 8, 4 + t * 6, 3 + t * 5); } c.globalAlpha = 1;
  }
  // Merkene kreftene setter på en fiende
  function signs(c, f, time, theme, high) {
    if (!(f.tagT > time || f.hexT > time || f.netT > time)) return; const x = f.x * U, y = f.y * U, top = y - (high || { berg: 34, konge: 52, ravn: 40 }[f.type] || 28);
    if (f.netT > time) { c.save(); c.globalAlpha = .85; c.strokeStyle = theme === 'scifi' ? '#5af4ff' : '#f3e6c0'; c.lineWidth = 1.5; const m = (y + top) / 2 + 3, h = (y - top) / 2 + 5; c.beginPath(); c.ellipse(x, m, 13, h, 0, 0, TAU); c.stroke(); for (const k of [-6, 0, 6]) { line(c, c.strokeStyle, 1.300, [[x + k - 5, m - h * .8], [x + k + 5, m + h * .8]]); line(c, c.strokeStyle, 1.300, [[x + k + 5, m - h * .8], [x + k - 5, m + h * .8]]); } c.restore(); }
    if (f.hexT > time) { c.save(); c.globalAlpha = .8; const z = Math.sin(time * 5 + f.id) * 1.5; ell(c, '#7a4fd0', x + 11, top + z, 5, 5); ell(c, '#e4d4ff', x + 11, top + z - .5, 3.400, 3.200); ell(c, '#2b1248', x + 9.800, top + z, 1, 1.200); ell(c, '#2b1248', x + 12.400, top + z, 1, 1.200); c.restore(); }
    if (f.tagT > time) { c.save(); c.translate(x, (y + top) / 2); c.rotate(time * 1.5); c.strokeStyle = '#ff3b2a'; c.lineWidth = 2.600; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.stroke(); for (let i = 0; i < 4; i++) { const a = i * 1.571; line(c, '#ff3b2a', 2.600, [[Math.cos(a) * 10, Math.sin(a) * 10], [Math.cos(a) * 20, Math.sin(a) * 20]]); } c.restore(); }
  }
  const TEAM = { troll: ['#4d8a4a', '#2f6335', '#8d98a6'], orc: ['#2f62a8', '#1f4580', '#c9d1d8'], medieval: ['#b83242', '#841c2b', '#c9d1d8'], scifi: ['#c9cfe2', '#7f88a8', '#ff8a4a'] };
  const turned = (aim, since) => ({ aim, left: Math.cos(aim) < 0 ? -1 : 1, kick: ease.kick(since, .38) });
  // Heltens utstyr. Hvert heltenivå legger til noe: 2 skulderplater, 3 kappe, 4 større våpen, 5 hjelmpryd, 6 gullbelte og medaljong,
  // 7 våpenet lyser, 8 vinger, 9 krone av lys, 10 kuler i bane, 11 flammer. Fargen følger veien.
  const WAY = { w: ['#e5432a', '#8f1f12', '#ffb45a'], g: ['#2f7fd6', '#1b4a8c', '#9fe0ff'], c: ['#e4a91f', '#96660c', '#fff0a8'] }, OWN = { troll: '#2f6d8c', orc: '#2f62a8', medieval: '#b83242', scifi: '#25b8c8' };
  const colours = (way, theme) => WAY[way] || [OWN[theme], '#24303f', '#e9f6ff'];
  // Hvert tema har sitt eget: troll pels, bein og runer. mennesker gull og ørnevinger. middelalder våpenfarger og hvite vinger. sci-fi kraftfelt og droner.
  // 12 rune på bakken, 13 doble vinger, 14 større glorie, 15 lyssøyle
  function wings(c, theme, q, f, k) {
    for (const s of [1, -1]) {
      if (theme === 'scifi') { for (let i = 0; i < 3; i++) { c.globalAlpha = .85; poly(c, i ? q[0] : q[2], [[s * 4, -3 + i * 3], [s * (21 - i * 4) * k, -16 * k + i * 7 - f], [s * (15 - i * 3) * k, -7 + i * 6 - f]]); } c.globalAlpha = 1; continue; }
      const w = { troll: ['#2b2a33', '#4a4856', q[0]], orc: ['#a87a1a', '#ffd23f', '#fff0a8'], medieval: ['#aebccb', '#ffffff', q[2]] }[theme];
      for (let i = 0; i < 4; i++) { const a = .95 - i * .38, l = (26 - i * 3.500) * k, X = s * Math.cos(a) * l, Y = -6 - Math.sin(a) * l * .8 - f; poly(c, w[0], [[s * 3, -5 + i * 1.500], [X, Y], [s * 5, 1 + i * 1.500]]); poly(c, w[1], [[s * 3, -5 + i * 1.500], [X, Y], [s * 4, -2 + i * 1.500]]); poly(c, w[2], [[X, Y], [X - s * 6, Y + 1], [X - s * 5, Y + 4]]); }
    }
  }
  function heroBack(c, L, way, theme, t, walk) {
    const q = colours(way, theme), sw = Math.sin(t * (walk ? 9 : 2.200)) * (walk ? 2.500 : 1), f = Math.sin(t * 3) * 2;
    if (L > 14) { c.globalAlpha = .16 + .05 * Math.sin(t * 2); poly(c, q[2], [[-17, 13], [-11, -62], [11, -62], [17, 13]]); c.globalAlpha = .2; poly(c, '#fff', [[-9, 13], [-5, -62], [5, -62], [9, 13]]); c.globalAlpha = 1; }
    if (L > 10) for (let i = 0; i < 5; i++) { const x = -14 + i * 7, k = (t * 1.2 + i * .37) % 1; if (theme === 'troll') { c.globalAlpha = .55; fill(c, i % 2 ? q[0] : '#6fe0b0', c => { c.moveTo(x - 4, 12); c.quadraticCurveTo(x - 7 + sw, -6, x + Math.sin(t * 2 + i) * 4, -24 - i % 2 * 7); c.quadraticCurveTo(x + 7, -6, x + 4, 12); }); } else if (theme === 'medieval') { c.globalAlpha = .6 * (1 - k); line(c, q[2], 2.400, [[x, 10 - k * 24], [x, 1 - k * 26]]); } else if (theme === 'scifi') { c.globalAlpha = .7; poly(c, i % 2 ? q[0] : q[2], [[x - 2.500, 9], [x + 2.500, 9], [x, 20 + Math.sin(t * 20 + i) * 4]]); } else { c.globalAlpha = .8; flame(c, x, 10, .62 + (i % 2) * .2, t + i, [q[1], q[0], q[2]]); } c.globalAlpha = 1; }
    if (L > 8) {
      const R = L > 13 ? 16 : 13; c.globalAlpha = .34 + .1 * Math.sin(t * 3); ell(c, q[2], 0, -10, R + 2, R + 2); c.globalAlpha = 1;
      if (theme === 'scifi') { c.strokeStyle = q[2]; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, -10, R + 1 + i % 2 * 4, t * (i % 2 ? -1 : 1) + i * 2.1, t * (i % 2 ? -1 : 1) + i * 2.1 + 1.3); c.stroke(); } }
      else if (theme === 'medieval') { c.strokeStyle = '#ffe9a0'; c.lineWidth = 2.200; c.beginPath(); c.arc(0, -10, R, 0, TAU); c.stroke(); c.lineWidth = 1; c.beginPath(); c.arc(0, -10, R + 4, 0, TAU); c.stroke(); }
      else for (let i = 0; i < 10; i++) { const a = i * .628 + t * .25, A = Math.cos(a), B = Math.sin(a); if (theme === 'orc') poly(c, i % 2 ? '#ffd23f' : q[2], [[A * R - B * 2.500, -10 + B * R + A * 2.500], [A * (R + 7 + i % 2 * 3), -10 + B * (R + 7 + i % 2 * 3)], [A * R + B * 2.500, -10 + B * R - A * 2.500]]); else line(c, i % 2 ? q[2] : '#efe3c8', 2.200, [[A * R, -10 + B * R], [A * (R + 5), -10 + B * (R + 5)], [A * (R + 5) - B * 3, -10 + B * (R + 5) + A * 3]]); }
    }
    if (L > 12) { c.save(); c.translate(0, 5); wings(c, theme, q, -f, .78); c.restore(); } if (L > 7) wings(c, theme, q, f, L > 12 ? 1.120 : .95);
    if (L > 2) {
      const w = L > 5 ? 14 : 11, hem = [[w - sw, 12], [2 - sw, 10], [-5 - sw, 13], [-w - sw, 11]];
      if (theme === 'scifi') { for (let i = 0; i < 4; i++) { c.globalAlpha = .75 - i * .12; poly(c, i % 2 ? q[2] : q[0], [[-5 - i * 2 - sw * i * .25, -5 + i * 4.400], [5 + i * 2 - sw * i * .25, -5 + i * 4.400], [5.500 + i * 2.400 - sw * i * .3, -1.500 + i * 4.400], [-5.500 - i * 2.400 - sw * i * .3, -1.500 + i * 4.400]]); } c.globalAlpha = 1; }
      else if (theme === 'troll') { poly(c, '#4a3a2c', [[-6, -6], [6, -6], [w - sw, 9], [w - 3 - sw, 13], [w - 6 - sw, 10], [1 - sw, 14], [-4 - sw, 10], [-8 - sw, 14], [-w - sw, 10]]); poly(c, '#7a6048', [[-6, -6], [1, -6], [-3 - sw, 12], [-w - sw, 10]]); line(c, q[0], 2.600, [[-7, 0], [-9 - sw, 9]]); for (let i = -2; i < 3; i++) ell(c, i % 2 ? '#d8cdb8' : '#b9aa90', i * 3.200, -5.500, 3.200, 2.600); }
      else { poly(c, q[1], [[-5, -6], [5, -6], ...hem]); poly(c, q[0], [[-5, -6], [1, -6], [-4 - sw, 12], [-w - sw, 11]]); if (theme === 'medieval') { poly(c, '#f4f6fa', [[1, -6], [5, -6], [w - sw, 12], [2 - sw, 10]]); ell(c, '#ffd23f', 6 - sw * .5, 4, 2, 2); } if (theme === 'orc' || L > 5) line(c, '#ffd23f', 1.700, [[-w - sw, 11], [-5 - sw, 13], [2 - sw, 10], [w - sw, 12]]); }
    }
    const g = WEAR.back; if (!g) return;
    if (g === 'b_flag') flag(c, -9, -27, q[0], q[2], t, -15, 11);
    if (g === 'b_sword') { c.save(); c.rotate(-.7); line(c, '#6b4426', 3.400, [[0, -24], [0, -17]]); line(c, '#ffd23f', 3, [[-5, -16], [5, -16]]); poly(c, '#dfe6ec', [[-3, -15], [3, -15], [3, 13], [0, 18], [-3, 13]]); poly(c, '#9fb0bd', [[0, -15], [3, -15], [3, 13], [0, 18]]); c.restore(); }
    if (g === 'b_wing') for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const a = .8 - i * .45; ell(c, i % 2 ? '#ffe3f1' : '#ffffff', s * (8 + Math.cos(a) * 9), -5 - Math.sin(a) * 9 - f * .6, 9, 3.400, -a * s); }
    if (g === 'b_shell') { ell(c, '#3f6a2f', -3, 2, 12, 12); ell(c, '#7fb04a', -4, 1, 9.500, 9.500); for (const [x, y] of [[-4, 1], [-9, -3], [1, -3], [-9, 6], [1, 6]]) { c.strokeStyle = '#3f6a2f'; c.lineWidth = 1.300; c.beginPath(); c.arc(x, y, 3.400, 0, TAU); c.stroke(); } }
    if (g === 'b_hammer') { c.save(); c.rotate(.6); line(c, '#6b4426', 3.200, [[0, 16], [0, -22]]); c.fillStyle = '#6d7782'; c.fillRect(-9, -29, 18, 10); c.fillStyle = '#aeb9c4'; c.fillRect(-9, -29, 18, 4); c.fillStyle = '#ffd23f'; c.fillRect(-1.800, -29, 3.600, 10); c.restore(); }
    if (g === 'b_pack') { c.fillStyle = '#6b4426'; c.beginPath(); c.roundRect(-16, -8, 14, 18, 4); c.fill(); c.fillStyle = '#9a6a3a'; c.beginPath(); c.roundRect(-16, -8, 14, 8, 3); c.fill(); ell(c, '#3f7fc4', -9, -11, 8, 3.400); ell(c, '#8fc0ee', -16, -11, 2, 3.400); ell(c, '#ffd23f', -9, 1, 1.700, 1.700); }
    if (g === 'b_banner') { line(c, '#4e3019', 2.800, [[-8, 11], [-8, -38]]); line(c, '#4e3019', 2.200, [[-20, -36], [-2, -36]]); const w = Math.sin(t * 3) * 1.500; poly(c, q[1], [[-20, -35], [-2, -35], [-3 + w, -13], [-11 + w, -18], [-19 + w, -13]]); poly(c, q[0], [[-20, -35], [-11, -35], [-11 + w, -18], [-19 + w, -13]]); ell(c, '#ffd23f', -11 + w * .5, -27, 3.400, 3.400); ell(c, q[2], -11 + w * .5, -27, 1.800, 1.800); }
    if (g === 'b_lamp') { line(c, '#5b4124', 2.600, [[-7, 8], [-12, -24], [-17, -24]]); c.globalAlpha = .3 + .08 * Math.sin(t * 5); ell(c, '#ffd76a', -17, -17, 13, 13); c.globalAlpha = 1; c.fillStyle = '#3a2618'; c.fillRect(-20.500, -23, 7, 2); c.fillRect(-20.500, -13, 7, 2); ell(c, '#ffe9a0', -17, -17, 3.400, 4); }
  }
  function heroFront(c, L, way, theme, t, cls) {
    const q = colours(way, theme), gold = L > 5 ? '#ffd23f' : '#dfe6ec', dim = L > 5 ? '#a87a1a' : '#8d98a6', hat = WEAR.hat;
    if (L > 1) for (const s of [1, -1]) {
      if (theme === 'troll') { ell(c, '#6b563f', s * 7, -3.200, 4.800, 3.800); ell(c, '#a58c6c', s * 7 - .8, -4, 3.600, 2.600); if (L > 3) poly(c, '#efe3c8', [[s * 6, -6], [s * (11 + L * .2), -10 - L * .3], [s * 10, -4]]); }
      else if (theme === 'scifi') { c.fillStyle = '#434a70'; c.beginPath(); c.roundRect(s * 7.500 - 4.200, -8, 8.400, 7, 2); c.fill(); c.fillStyle = gold; c.fillRect(s * 7.500 - 3.400, -7.400, 6.800, 2.400); ell(c, q[2], s * 7.500, -3, 1.600, 1.600); }
      else { ell(c, dim, s * 7, -3.500, 4.600, 3.900); ell(c, gold, s * 7 - .8, -4.300, 3.500, 2.700); if (theme === 'medieval') line(c, q[0], 1.700, [[s * 7 - 3, -2], [s * 7 + 3, -2]]); else if (L > 3) { ell(c, '#a87a1a', s * 8, -4, 1.300, 1.300); } if (L > 7) poly(c, gold, [[s * 8, -6], [s * 13, -11], [s * 10.500, -4]]); }
    }
    if (L > 5) { c.fillStyle = theme === 'troll' ? '#efe3c8' : '#ffd23f'; c.fillRect(-7, 2, 14, 2.400); ell(c, '#a87a1a', 0, -.5, 3.500, 3.500); ell(c, q[2], 0, -.8, 2.300, 2.300); }
    if (L > 4 && !CLASS[cls] && !hat) { if (theme === 'troll') for (const s of [1, -1]) poly(c, '#f3ead2', [[s * 5, -14], [s * (11 + L * .3), -17], [s * (12 + L * .35), -23 - L * .3], [s * 7.500, -17.500]]); else if (theme === 'scifi') { for (const s of [1, -1]) poly(c, q[0], [[s * 5, -13], [s * 11, -20], [s * 7.500, -11]]); line(c, q[2], 2, [[0, -16], [-5, -23]]); } else { fill(c, q[1], c => { c.moveTo(2, -15); c.quadraticCurveTo(-2, -28, -13, -21); c.quadraticCurveTo(-7, -19, -5, -13); c.closePath(); }); fill(c, q[0], c => { c.moveTo(1, -15); c.quadraticCurveTo(-3, -25, -11, -21); c.quadraticCurveTo(-5, -18, -3, -14); c.closePath(); }); } }
    if (L > 8 && !hat) {
      if (theme === 'scifi') { c.strokeStyle = q[2]; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -21, 9, 3, 0, 0, TAU); c.stroke(); for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; ell(c, '#fff', Math.cos(a) * 9, -21 + Math.sin(a) * 3, 1.500, 1.500); } }
      else if (theme === 'troll') { line(c, '#a58c6c', 2.600, [[-7, -15], [7, -15]]); for (const x of [-6, -2, 2, 6]) poly(c, '#efe3c8', [[x - 1.700, -15], [x * 1.200, -23 - (Math.abs(x) < 3 ? 3 : 0)], [x + 1.700, -15]]); ell(c, q[0], 0, -15, 1.800, 1.800); }
      else { poly(c, '#a87a1a', [[-6, -14], [6, -14], [6, -16], [-6, -16]]); poly(c, '#ffd23f', [[-6, -15], [-7.500, -21], [-3, -18], [0, -23], [3, -18], [7.500, -21], [6, -15]]); ell(c, q[0], 0, -17, 1.500, 1.500); }
    }
    if (L > 9) for (let i = 0, n = L > 13 ? 5 : 3; i < n; i++) {
      const a = t * 2.200 + i * TAU / n, x = Math.cos(a) * 21, y = 3 + Math.sin(a) * 6; c.globalAlpha = .4; ell(c, q[0], x, y, 5, 5); c.globalAlpha = 1;
      if (theme === 'troll') { poly(c, '#66757a', [[x - 3, y + 3], [x - 2, y - 4], [x + 2, y - 4], [x + 3, y + 3]]); line(c, q[2], 1.300, [[x, y - 3], [x, y + 2]]); } else if (theme === 'scifi') { c.fillStyle = '#c9cfe2'; c.fillRect(x - 3, y - 1.500, 6, 3); ell(c, q[2], x, y, 1.500, 1.500); } else if (theme === 'orc') { ell(c, '#a87a1a', x, y, 3.400, 3.400); ell(c, '#ffd23f', x - .5, y - .5, 2.200, 2.200); } else ell(c, q[2], x, y, 2.700, 2.700);
    }
    if (hat) headgear(c, hat, t, q);
  }
  // Hatter spilleren har låst opp. Hodet er en kule ved (0, -10)
  function headgear(c, k, t, q) {
    if (k === 'h_feather') { ell(c, '#6b4426', 0, -14.500, 7.500, 2.600); fill(c, '#f4f7f3', c => { c.moveTo(-4, -14); c.quadraticCurveTo(-10, -30, -23, -28); c.quadraticCurveTo(-13, -24, -7, -12); c.closePath(); }); line(c, '#e5432a', 1.500, [[-5, -14], [-12, -24], [-21, -28]]); }
    if (k === 'h_party') { poly(c, '#ff5d8f', [[-6.500, -14], [0, -31], [6.500, -14]]); line(c, '#ffe14d', 2, [[-4.500, -18], [3.500, -21]]); line(c, '#5af4ff', 2, [[-3, -23], [2.500, -25]]); ell(c, '#fff', 0, -31, 2.800, 2.800); }
    if (k === 'h_flower') { line(c, '#3f8a3a', 3, [[-7, -14], [0, -16], [7, -14]]); [[-7, '#ff7dbd'], [-3.500, '#ffe14d'], [0, '#ffffff'], [3.500, '#c9a8ff'], [7, '#ff8a5a']].forEach(([x, col]) => { const y = -14.500 - (7 - Math.abs(x)) * .25; for (let i = 0; i < 5; i++) ell(c, col, x + Math.cos(i * 1.257) * 1.700, y + Math.sin(i * 1.257) * 1.700, 1.300, 1.300); ell(c, '#d9931b', x, y, .900, .900); }); }
    if (k === 'h_top') { ell(c, '#15131a', 0, -14.500, 10, 2.800); c.fillStyle = '#26232d'; c.fillRect(-6, -28, 12, 13.500); c.fillStyle = '#3a3645'; c.fillRect(-6, -28, 4, 13.500); ell(c, '#3a3645', 0, -28, 6, 1.800); c.fillStyle = '#c23a4a'; c.fillRect(-6, -18.500, 12, 3); }
    if (k === 'h_horn') for (const s of [1, -1]) { fill(c, '#d9c79c', c => { c.moveTo(s * 4, -15); c.quadraticCurveTo(s * 17, -14, s * 15, -32); c.quadraticCurveTo(s * 10, -21, s * 3, -18); c.closePath(); }); line(c, '#8a744c', 1.200, [[s * 9, -18], [s * 11, -16]]); }
    if (k === 'h_halo') { const y = -24 + Math.sin(t * 2) * 1.2; c.globalAlpha = .35; c.strokeStyle = '#fff3a0'; c.lineWidth = 6; c.beginPath(); c.ellipse(0, y, 9, 3.200, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; c.strokeStyle = '#ffd23f'; c.lineWidth = 2.400; c.beginPath(); c.ellipse(0, y, 9, 3.200, 0, 0, TAU); c.stroke(); }
    if (k === 'h_straw') { ell(c, '#b98a3a', 0, -13.500, 14, 3.600); ell(c, '#e9c46a', -1, -14.200, 12.500, 2.800); fill(c, '#e9c46a', c => { c.moveTo(-6.500, -14); c.quadraticCurveTo(0, -27, 6.500, -14); c.closePath(); }); line(c, '#c23a4a', 2, [[-6, -15.500], [6, -15.500]]); }
    if (k === 'h_ant') for (const s of [1, -1]) { const w = Math.sin(t * 4 + s) * 1.500; line(c, '#3a2f2a', 1.800, [[s * 2.500, -15], [s * 5, -23], [s * 9 + w, -27]]); ell(c, '#ff5a3d', s * 9 + w, -28, 2.800, 2.800); ell(c, '#ffd0c4', s * 9 + w - .8, -28.800, 1, 1); }
    if (k === 'h_laurel') for (const s of [1, -1]) for (let i = 0; i < 5; i++) ell(c, i % 2 ? '#e9c93a' : '#b9951f', s * (8 - i * 1.300), -11.500 - i * 1.600, 3, 1.400, s * (-1 + i * .15)); 
    if (k === 'h_goggle') { line(c, '#3a2618', 3.200, [[-6.500, -12], [6.500, -12]]); for (const x of [-1, 4.500]) { ell(c, '#b87333', x, -11.500, 3.400, 3.400); ell(c, '#ffb45a', x, -11.500, 2.200, 2.200); ell(c, '#fff3c9', x - .7, -12.300, .8, .8); } }
    if (k === 'h_jest') { for (const [s, col, x, y] of [[-1, '#8a45b8', -13, -19], [1, '#4f9a3a', 13, -19], [0, '#e9a820', 1, -29]]) { fill(c, col, c => { c.moveTo(-5 + s * 3, -13); c.quadraticCurveTo(s * 8, -27 + Math.abs(s) * 2, x, y); c.quadraticCurveTo(s * 7, -17, 5 + s * 2, -13); c.closePath(); }); ell(c, '#ffd23f', x, y + Math.sin(t * 5 + s), 2.200, 2.200); } line(c, '#fbf3dc', 2.600, [[-7, -13], [7, -13]]); }
    if (k === 'h_wiz') { ell(c, '#241a5c', 0, -13.500, 12, 3.200); fill(c, '#3a2f9c', c => { c.moveTo(-7.500, -14); c.quadraticCurveTo(-2, -24, -7, -36); c.quadraticCurveTo(5, -28, 7.500, -14); c.closePath(); }); for (const [x, y, r] of [[-1.500, -19, 1.600], [2.800, -17, 1.100], [-2.500, -27, 1.300]]) { c.globalAlpha = .6 + .4 * Math.sin(t * 3 + x); ell(c, '#ffe14d', x, y, r, r); } c.globalAlpha = 1; line(c, '#ffd23f', 1.600, [[-7, -15], [7, -15]]); }
    if (k === 'h_pith') { ell(c, '#a98a52', 0, -13, 11.500, 3.400); fill(c, '#e2cd98', c => { c.moveTo(-8, -13.500); c.bezierCurveTo(-7, -27, 7, -27, 8, -13.500); c.closePath(); }); line(c, '#6b4426', 2, [[-7.500, -15.500], [7.500, -15.500]]); ell(c, '#c8b27a', 0, -23.800, 1.800, 1.200); }
    if (k === 'h_king') { poly(c, '#a87a1a', [[-8, -14], [8, -14], [8, -17], [-8, -17]]); poly(c, '#ffd23f', [[-8, -16], [-10, -27], [-4.500, -21], [0, -30], [4.500, -21], [10, -27], [8, -16]]); for (const [x, y, col] of [[-10, -27, '#ff4a5a'], [0, -30, '#5af4ff'], [10, -27, '#ff4a5a']]) ell(c, col, x, y, 1.900, 1.900); ell(c, '#f4f6fa', 0, -18.500, 2.400, 2.200); }
  }
  // Spor etter helten. k går fra 0 til 1 mens sporet blekner
  function track(c, kind, x, y, k, id, t) {
    const a = rnd(id) * TAU, w = 1 - k, X = x + Math.cos(a) * 5, Y = y + 8 + Math.sin(a) * 2; c.save(); c.globalAlpha = Math.min(1, w * 1.6); c.translate(X, Y);
    if (kind === 't_leaf') { c.translate(Math.sin(k * 5 + a) * 6, -k * 5); c.rotate(a + k * 4); ell(c, ['#e07a2a', '#c23a22', '#d9a82a', '#7fae3a'][id % 4], 0, 0, 5, 2.400); line(c, '#6b3f1f', .8, [[-4, 0], [4, 0]]); }
    else if (kind === 't_bubble') { c.translate(Math.sin(k * 6 + a) * 4, -k * 26); const r = 2 + rnd(id * 3) * 3.400; c.strokeStyle = '#bfefff'; c.lineWidth = 1.200; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); ell(c, '#fff', -r * .35, -r * .4, r * .25, r * .25); }
    else if (kind === 't_snow') { c.translate(0, -12 + k * 12); c.rotate(a + k * 2); for (let i = 0; i < 3; i++) { c.rotate(1.047); line(c, '#f4fdff', 1.400, [[-4, 0], [4, 0]]); } }
    else if (kind === 't_star') { c.translate(0, -k * 10); c.rotate(a + k * 3); const r = 5 * w + 1; c.fillStyle = id % 2 ? '#ffe14d' : '#fff8c9'; c.beginPath(); for (let i = 0; i < 10; i++) { const v = i * .628, d = i % 2 ? r * .45 : r; c.lineTo(Math.cos(v) * d, Math.sin(v) * d); } c.fill(); }
    else if (kind === 't_spark') { c.translate(Math.cos(a) * k * 9, -Math.sin(k * 3.1) * 13); line(c, id % 2 ? '#ffd23f' : '#ff7a2a', 2 * w + .5, [[0, 0], [Math.cos(a) * -4, 3]]); ell(c, '#fff3c9', 0, 0, 1.300, 1.300); }
    else if (kind === 't_moon') { c.translate(Math.sin(k * 4 + a) * 3, -k * 14); c.rotate(a + k); c.fillStyle = id % 2 ? '#fff3c9' : '#c9d6ff'; c.beginPath(); c.arc(0, 0, 4.600 * w + 1, .6, 5.700); c.quadraticCurveTo(-1.500, 0, Math.cos(.6) * (4.600 * w + 1), Math.sin(.6) * (4.600 * w + 1)); c.fill(); }
    else if (kind === 't_coin') { c.translate(0, -Math.sin(k * 3) * 9); ell(c, '#d9931b', 0, .8, 3, 3); ell(c, '#ffd23f', 0, 0, 3 * Math.abs(Math.cos(k * 8 + a)) + .6, 3); }
    else { c.globalAlpha *= .9; c.strokeStyle = '#9f7bff'; c.lineWidth = 1.700; c.beginPath(); const s = id % 3; if (s === 0) { c.moveTo(0, 5); c.lineTo(0, -5); c.lineTo(4, -1); c.moveTo(0, 0); c.lineTo(4, 4); } else if (s === 1) { c.moveTo(-3, 5); c.lineTo(3, -5); c.moveTo(-3, -5); c.lineTo(3, 5); } else { c.moveTo(-3, 5); c.lineTo(-3, -5); c.lineTo(3, 0); c.lineTo(-3, 2); } c.stroke(); }
    c.restore();
  }
  let ranked = { L: 1, way: '', t: 0 };
  function hero(c, h, time, theme, max, L = 1, way = '', cls = 'kriger', look = {}, dyes = {}) {
    const x = h.x * U, y = h.y * U, v = turned(h.aim, time - h.last), sway = h.walk ? Math.sin(time * 12) * .06 : Math.sin(time * 1.4) * .015, breath = h.walk ? 0 : Math.sin(time * 2.4) * .012, hop = h.walk ? Math.abs(Math.sin(time * 12)) * 3 : 0;
    c.strokeStyle = L > 1 ? colours(way, theme)[2] : '#ffd23f'; c.lineWidth = L > 5 ? 2.800 : 2; c.beginPath(); c.ellipse(x, y + 11, 15 + L * .3, 6 + L * .1, 0, 0, TAU); c.stroke(); const Z = 1.25 + L * .022; ranked = { L, way, theme, t: time }; WEAR = { ...look, dye: dyes[look.col] };
    if (L > 11) { const q = colours(way, theme), n = theme === 'scifi' ? 6 : theme === 'medieval' ? 4 : 8; c.save(); c.translate(x, y + 11); c.scale(1, .42); c.rotate(time * .5); c.globalAlpha = .7; c.strokeStyle = q[2]; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.stroke(); c.beginPath(); for (let i = 0; i <= n; i++) { const a = i * TAU / n * (theme === 'orc' ? 3 : 1); c.lineTo(Math.cos(a) * 25, Math.sin(a) * 25); } c.stroke(); for (let i = 0; i < n; i++) { const a = i * TAU / n; ell(c, '#fff', Math.cos(a) * 25, Math.sin(a) * 25, 2.200, 2.200); } c.restore(); }
    c.save(); c.translate(x + Math.cos(h.aim) * v.kick * 5, y - hop - 3); c.translate(0, 12); c.rotate(sway); c.scale(1 + breath, 1 - breath); c.translate(0, -12); if (!v.kick && !h.walk && time - h.last < 3) v.kick = ease.wind(h.cool); c.scale(Z * v.left, Z); v.aim = v.left > 0 ? h.aim - v.kick * .9 : h.aim + v.kick * .9; const w = { ...v, left: 1, aim: v.left > 0 ? v.aim : Math.PI - v.aim }; heroBack(c, L, way, theme, time, h.walk); if (CLASS[cls]) { const P = PAL[cls][theme]; CLASS[cls](c, w, theme, WEAR.dye ? [...WEAR.dye, ...P.slice(2)] : P); } else HEROES[theme](c, w); heroFront(c, L, way, theme, time, cls); c.restore(); ranked = { L: 1 }; WEAR = {}; life(c, h, max, x, y - 33 - L);
  }
  const life = (c, h, max, x, top) => { if (!max || h.hp >= max) return; c.fillStyle = '#1b1a27'; c.fillRect(x - 14, top - 1, 28, 5); c.fillStyle = '#6fdc6a'; c.fillRect(x - 13, top, 26 * Math.max(0, h.hp / max), 3); };
  function soldier(c, u, time, theme) {
    const v = turned(u.aim || 0, 9), k = time - u.last < .1 ? ease.lunge((time * 2 + u.id * .37) % 1) * 1.6 : 0, q = TEAM[theme]; c.save(); c.translate(u.x * U + Math.cos(u.aim || 0) * k * 2, u.y * U + Math.sin(u.aim || 0) * k * 2); ell(c, 'rgba(12,30,30,.33)', 2, 9, 9, 3.4); c.scale((u.big ? 1.05 : .82) * v.left, u.big ? 1.05 : .82);
    person(c, q[0], q[1], { hat: 'kettle', ha: q[2], hb: q[1] }); line(c, theme === 'scifi' ? '#59628a' : '#6b4426', 2.2, [[2 + k * 3, 3], [18 + k * 3, -3]]); poly(c, theme === 'scifi' ? '#5af4ff' : '#e6edea', [[17 + k * 3, -6], [25 + k * 3, -5], [18 + k * 3, 0]]); shield(c, -5, 3, .6, q[0], q[1], '#e4b53c'); c.restore(); life(c, u, 70, u.x * U, u.y * U - 24);
  }
  // Nedslaget som faller. q går fra 0 til 1
  function falling(c, b, q, theme) {
    const x = b.x * U, y = b.y * U, z = (1 - q) * 260, sci = theme === 'scifi'; if (theme === 'fire') { ell(c, `rgba(255,120,30,${.15 + q * .4})`, x, y + 4, 10 + q * 26, 5 + q * 13); for (let i = 0; i < 5; i++) { const X = x + (i - 2) * 13, Z = z + (i * 37 % 60); c.globalAlpha = .6; line(c, '#ff9a1f', 7, [[X + 16, y - Z - 40], [X, y - Z]]); c.globalAlpha = 1; ell(c, '#ff6a2a', X, y - Z, 7, 7); ell(c, '#ffe08a', X - 1, y - Z - 1, 4, 4); } return; } ell(c, `rgba(20,20,30,${.15 + q * .3})`, x, y + 4, 10 + q * 26, 5 + q * 13);
    if (sci) { c.globalAlpha = .25 + q * .7; line(c, '#5af4ff', 4 + q * 16, [[x, y - 400], [x, y]]); line(c, '#fff', 2 + q * 6, [[x, y - 400], [x, y]]); c.globalAlpha = 1; return; }
    const [a, l] = theme === 'orc' ? ['#ff6a2a', '#ffe08a'] : theme === 'medieval' ? ['#59636f', '#c9d1d8'] : ['#5d6d70', '#a9b6b0']; if (theme === 'orc') { c.globalAlpha = .5; line(c, '#ff9a1f', 16, [[x + 30, y - z - 60], [x, y - z]]); c.globalAlpha = 1; } ell(c, a, x, y - z - 6, 17, 17); ell(c, l, x - 5, y - z - 11, 8, 7);
  }
  let JUICE = true, buf = null, flashAt = -1, flashes = 0;
  // Fienden med blink og et lite rykk bakover når den nettopp ble truffet
  function foe(c, f, time, held, theme = 'troll', noMarks) {
    const J = JUICE && !held && f.jolt && !f.under ? Math.max(0, 1 - (time - f.jolt) / .16) : 0, live = JUICE && !held && !f.under && !f.plain; c.save();
    if (live) { // vugger når den går, tar sats og hogger når noen sperrer veien, og vokser ut av porten
      const x = f.x * U, y = f.y * U + 11, ph = (f.d || 0) * (f.type === 'varg' ? 7.5 : 9) + f.id, go = f.v > 0 && f.type !== 'ravn' && !(f.stunT > time) ? 1 : 0, L = ease.fight(f, time), g = ease.grow(f, time), sq = go * Math.cos(ph * 2) * .035 - L * .05, side = f.dx < -.1 ? -1 : 1;
      c.translate(x + (f.dx || 0) * L * 7, y + (f.dy || 0) * L * 7); c.rotate(go * Math.sin(ph) * .05 + L * .17 * side); c.scale(g * (1 + sq), g * (1 - sq)); c.translate(-x, -y);
    }
    if (J > 0) { c.save(); c.translate(-(f.dx || 0) * J * 4, -(f.dy || 0) * J * 4); body(c, f, time, held, theme); if (flashAt !== time) { flashAt = time; flashes = 0; } if (J > .3 && flashes++ < 12) white(c, f, time, theme, J); c.restore(); } else body(c, f, time, held, theme); c.restore();
    if (!noMarks) marks(c, f, time, held, theme);
  }
  function white(c, f, time, theme, a) {
    const R = f.type === 'konge' ? 75 : 42, k = f.type === 'konge' ? 1.500 : 2; if (!buf) { buf = document.createElement('canvas'); buf.width = buf.height = 226; } const b = buf.getContext('2d', { willReadFrequently: false });
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, 226, 226); b.setTransform(k, 0, 0, k, R * k, (R + 14) * k); body(b, { ...f, x: 0, y: 0, slowT: 0, rush: 0, bare: true }, time, false, theme);
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = '#fff'; b.fillRect(0, 0, 226, 226); c.globalAlpha = Math.min(.85, a); c.drawImage(buf, 0, 0, 2 * R * k, 2 * R * k, f.x * U - R, f.y * U - R - 14, 2 * R, 2 * R); c.globalAlpha = 1;
  }
  // En fiende som nettopp er slått. k er sekunder siden, svarer false når det er over
  const FALL = { konge: 3.4, berg: 1.1, ravn: .9, skygge: .9, dele: .35, unge: .5 };
  function corpse(c, f, k, theme, stone) {
    const T = FALL[f.type] || .8; if (k >= T || f.under) return false; const x = f.x * U, y = f.y * U, side = f.dx < -.1 ? 1 : -1, g = { ...f, x: 0, y: 0, hp: 1, max: 1, sh: 0, v: 0, jolt: 0, rush: 0, slowT: 0, psnT: 0, stunT: 0, bare: true }, big = f.type === 'konge', melt = big ? Math.max(0, Math.min(1, (k - 1.35) / 1.9)) : 0, out = big ? Math.pow(1 - melt, 1.3) : Math.min(1, (T - k) / .3);
    if (big && f.cut) return false; c.save(); c.translate(x, y); c.globalAlpha = out;
    if (stone && theme === 'troll') { for (let i = 0; i < (big ? 14 : 7); i++) { const a = rnd(i + f.id) * TAU, v = (big ? 34 : 17) * (.4 + rnd(i * 3)), q = Math.min(1, k / .5); poly(c, i % 2 ? '#949d99' : '#737c7a', [[0, -4], [4, 0], [2, 4], [-4, 3], [-4, -2]].map(p => [p[0] * (big ? 1.800 : 1) + Math.cos(a) * v * q, p[1] * (big ? 1.800 : 1) + Math.sin(a) * v * .4 * q - Math.sin(q * Math.PI) * 14 + 6])); } }
    else {
      if (f.type === 'ravn') { const q = Math.min(1, k / .6); c.translate(q * 8 * -side, q * q * 20); c.rotate(k * 9 * side); c.scale(1 - q * .25, 1 - q * .25); }
      else if (f.type === 'skygge') { c.translate(Math.sin(k * 9) * 4, -k * 34); c.scale(1 - k * .5, 1 + k * .6); c.globalAlpha = Math.max(0, 1 - k / T) * .8; }
      else if (f.type === 'dele') c.scale(1 + k * 1.500, 1 - k * 1.200);
      else { const wait = big ? .25 : 0, q = Math.max(0, k - wait), z = Math.min(1, q / (big ? .5 : f.type === 'berg' ? .55 : .3)); if (k < wait) c.translate(Math.sin(k * 46) * 3, 0); else { const hop = big ? 6 : f.type === 'berg' ? 3 : 13; c.translate(z * 7 * side, 11 - Math.sin(z * Math.PI) * hop); c.rotate(z * z * 1.500 * side); c.translate(0, -11); if (z === 1) c.scale(1, 1 - Math.max(0, .12 - (q - .3) * .3)); } }
      if (melt < 1) body(c, g, 0, false, theme);
    }
    c.restore();
    // Oppløsningen: gnister og flak løsner fra kroppen der den ligger, og stiger
    if (melt > 0) { const s = f.mini ? .66 : 1, col = [KCOL[f.boss] || '#ffd23f', '#fff3c4', '#8a7f9a']; c.save(); for (let i = 0; i < 46; i++) { const a = rnd(i + f.id) * .62, n = (melt - a) / .38; if (n <= 0 || n >= 1) continue; const px = (rnd(i * 3 + 1) - .35) * 74 * s * side * -1, py = 12 - rnd(i * 5 + 2) * 30 * s; c.globalAlpha = Math.min(1, (1 - n) * 1.6); const z = (2 + rnd(i * 7) * 3.400) * (1 - n * .6) * s; c.fillStyle = col[i % 3]; c.fillRect(x + px + Math.sin(n * 4 + i) * 7 - z / 2, y + py - n * n * 46 - z / 2, z, z); } c.restore(); }
    return true;
  }
  function body(c, f, time, held, theme) {
    const x = f.x * U, y = f.y * U, air = f.type === 'ravn', still = held || f.stunT > time;
    if (f.under) { if (f.type !== 'konge') return mound(c, x, y, time, theme); c.save(); c.translate(x, y); c.scale(1.9, 1.9); mound(c, 0, 0, time, theme); c.restore(); return; }
    if ((f.mini || f.tiny) && !f.fit) { const q = f.mini ? .66 : .62; c.save(); c.translate(x, y + 11); c.scale(q, q); c.translate(0, -11); body(c, { ...f, x: 0, y: 0, fit: 1 }, time, held, theme); c.restore(); return; }
    if (f.rush) { c.globalAlpha = .35 + Math.sin(time * 14) * .15; ell(c, '#ff3d2a', x, y - 6, 34, 34); c.globalAlpha = 1; }
    if (f.type === 'unge') { const g = { ...f, type: 'smaa', x: 0, y: 0 }; c.save(); c.translate(x, y + 5); c.scale(.66, .66); if (theme === 'scifi') { c.scale(.75, .75); NEW.dele(c, { s: 0, time }, theme); } else body(c, g, time, held, theme); c.restore(); }
    else if (theme === 'troll' && !NEW[f.type]) trollFoe(c, f, time, held);
    else {
      const k = { smaa: .85, varg: .88, ravn: .95, berg: 1.12, konge: 1.7, lege: .88, dele: 1.05, skjold: .95, skygge: .92, grave: .9 }[f.type], t = (f.d || 0) * (f.type === 'varg' ? 7.5 : 9) + f.id;
      const v = { s: Math.sin(t) * 3, r: Math.sin(t) * 5, w: still ? 2 : Math.sin(time * 11 + f.id) * 8, time: still ? 0 : time };
      ell(c, 'rgba(12,16,34,.33)', x + 3, y + (air ? 15 : 12 * k), (air ? 9 : 13) * k, 4.4 * k);
      c.save(); c.translate(x, y - (air ? 10 - Math.sin(time * 3 + f.id) * 2 : Math.abs(Math.sin(t)) * 1.5)); c.scale(f.dx < -.1 ? -k : k, k); if (NEW[f.type]) { if (held && theme === 'troll') c.filter = 'grayscale(1)'; NEW[f.type](c, v, theme, f); c.filter = 'none'; } else { if (f.boss) regalia(c, f, time, theme, true); FOE[theme][f.type](c, v); if (f.boss) regalia(c, f, time, theme, false); } c.restore();
      if (f.slowT > time) { c.globalAlpha = .75; ell(c, theme === 'medieval' ? '#17151a' : '#9fe6f7', x, y + 12 * k, 12 * k, 3.6 * k); c.globalAlpha = 1; }
    }
  }
  // Livbar, gift og lammelse over en fiende. top: hvor høyt over bakken (3D-stilen gir sin egen høyde)
  function marks(c, f, time, held, theme, high) {
    const x = f.x * U, y = f.y * U, top = y - (high || (f.type === 'konge' ? 56 : f.type === 'berg' ? 36 : 29));
    if (f.fireT > time && !f.under) { c.globalAlpha = Math.min(1, (f.fireT - time) * 5) * .9; for (const s of [-1, 1]) flame(c, x + s * 5, y + 7 - (s > 0 ? 4 : 0), .32, time * .6 + f.id + s); c.globalAlpha = 1; }
    if ((f.type === 'lege' || f.boss === 'heal') && !f.under) { // lett å finne i en stor bølge: grønn ring på bakken og et merke over hodet
      const R = f.boss ? 34 : 19, p = (time * .7 + f.id * .3) % 1, Y = top - (f.boss ? 20 : 15) + Math.sin(time * 3 + f.id) * 1.5, s = f.boss ? 1.35 : 1; c.strokeStyle = '#4dff8e'; c.lineWidth = 2.800; c.globalAlpha = .95; c.beginPath(); c.ellipse(x, y + 11, R, R * .46, 0, 0, TAU); c.stroke(); c.lineWidth = 2; c.globalAlpha = .7 * (1 - p); c.beginPath(); c.ellipse(x, y + 11, R * (1 + p * .5), R * .46 * (1 + p * .5), 0, 0, TAU); c.stroke(); c.globalAlpha = 1;
      ell(c, '#0d3a20', x, Y, 9 * s, 9 * s); ell(c, '#35d873', x, Y, 7.400 * s, 7.400 * s); c.fillStyle = '#fff'; c.fillRect(x - 1.600 * s, Y - 5 * s, 3.200 * s, 10 * s); c.fillRect(x - 5 * s, Y - 1.600 * s, 10 * s, 3.200 * s);
    }
    if (f.ward > 0 && !f.under) { const k = .35 + .65 * f.ward / f.wardMax; c.globalAlpha = .13 + .1 * k; ell(c, '#6fb8ff', x, y - 16, 33, 39); c.globalAlpha = .5 + .4 * k; c.strokeStyle = '#a9dcff'; c.lineWidth = 1 + 2 * k; c.beginPath(); c.ellipse(x, y - 16, 33, 39, 0, 0, TAU); c.stroke(); c.globalAlpha = .6; c.beginPath(); c.ellipse(x, y - 16, 33 * Math.abs(Math.cos(time)), 39, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    if (f.boss === 'rage' && f.hp < f.max * .7 && !f.under) { c.globalAlpha = (.12 + .2 * (1 - f.hp / f.max)) * (1 + .3 * Math.sin(time * 9)); ell(c, '#ff2a1a', x, y - 12, 32, 36); c.globalAlpha = 1; } if (f.fastT > time) for (const k of [-5, 1, 7]) line(c, '#ffb08a', 1.600, [[x - (f.dx || 0) * 13 + (f.dy ? k : 0), y - (f.dy || 0) * 13 + (f.dy ? 0 : k - 4)], [x - (f.dx || 0) * 22 + (f.dy ? k : 0), y - (f.dy || 0) * 22 + (f.dy ? 0 : k - 4)]]);
    if (f.psnT > time) for (let i = 0; i < 3; i++) { const q = (time * 1.3 + i * .33 + f.id * .1) % 1; ell(c, '#a6e63c', x - 7 + i * 7, y - 6 - q * 18, 2.6 * (1 - q) + .4, 2.6 * (1 - q) + .4); }
    if (f.stunT > time || held && theme !== 'troll') for (let i = 0; i < 3; i++) { const a = time * 5 + i * 2.1; ell(c, '#ffe58a', x + Math.cos(a) * 10, top + 2 + Math.sin(a) * 3, 2, 2); }
    if (f.plain) return; // bilde i menyene
    if (f.sh > 0) { const k = Math.min(1, f.sh / 8); c.fillStyle = '#1b1a27'; c.fillRect(x - 12, top - 6, 24, 4); c.fillStyle = '#7cc8ff'; c.fillRect(x - 11, top - 5, 22 * k, 2); }
    if (f.under) return;
    if (f.ward > 0) { c.fillStyle = '#1b1a27'; c.fillRect(x - 24, top - 7, 48, 5); c.fillStyle = '#7cc8ff'; c.fillRect(x - 23, top - 6, 46 * f.ward / f.wardMax, 3); }
    if (f.hp < f.max) { const w = f.mini ? 30 : f.type === 'konge' ? 46 : f.tiny ? 14 : 22; c.fillStyle = '#1b1a27'; c.fillRect(x - w / 2 - 1, top - 1, w + 2, 5); c.fillStyle = f.hp / f.max > .4 ? '#f4d13d' : '#ef5a35'; c.fillRect(x - w / 2, top, w * Math.max(0, f.hp / f.max), 3); }
  }

  function shot(c, p, time, theme = 'troll') {
    if (SHOTS[p.type]) return SHOTS[p.type](c, p, time, theme);
    const x = p.x * U, y = p.y * U, sci = theme === 'scifi', a0 = Math.atan2(p.ty - p.y, p.tx - p.x), k = Math.min(1, p.gone / p.full), high = p.type === 'bue' && !sci ? Math.min(11, p.full * 4) : 0, a = Math.atan2(Math.sin(a0) - Math.cos(k * Math.PI) * high * .06, Math.cos(a0)), lift = Math.sin(k * Math.PI) * high;
    const tail = (col, w, len, al, z = lift) => { const L = Math.min(len, p.gone * U); for (const [q, o] of [[1, .4], [.55, 1]]) { c.globalAlpha = al * o; line(c, col, w, [[x - Math.cos(a) * L * q, y - z - Math.sin(a) * L * q], [x, y - z]]); } c.globalAlpha = 1; };
    const beads = (cols, n, gap, size, al, h) => { for (let i = n; i > 0; i--) { const b = p.gone * U - i * gap; if (b < 0) continue; const z = h ? h(b / U / p.full) : 0; c.globalAlpha = al * (1 - i / (n + 1)); ell(c, cols[i % cols.length], x - Math.cos(a0) * i * gap, y - z - Math.sin(a0) * i * gap + Math.sin(time * 12 + i * 2) * 1.2, size * (1 - i / (n + 2)), size * (1 - i / (n + 2))); } c.globalAlpha = 1; };
    const spin = (r, draw) => { c.save(); c.translate(x, y - lift); c.rotate(r); draw(); c.restore(); };
    if (p.type === 'bue') { tail(sci ? '#5af4ff' : '#fffbe6', 2, 22, .45); spin(a, () => { if (sci) { line(c, '#1fb8c4', 5, [[-7, 0], [6, 0]]); line(c, '#e0fffb', 2, [[-6, 0], [6, 0]]); } else { line(c, '#6b3f1f', 2, [[-9, 0], [5, 0]]); poly(c, '#f4f7f3', [[5, -3], [11, 0], [5, 3]]); poly(c, '#c23a22', [[-11, -3], [-6, 0], [-11, 3]]); } }); }
    else if (p.type === 'snipe') { tail(sci ? '#ff5d8f' : '#fff6d8', 3, 46, .35); spin(a, () => { if (sci) { line(c, '#ff5d8f', 5, [[-26, 0], [8, 0]]); line(c, '#fff', 2, [[-26, 0], [8, 0]]); } else if (theme === 'orc') { c.globalAlpha = .4; line(c, '#fff', 2, [[-22, 0], [0, 0]]); c.globalAlpha = 1; ell(c, '#2b2f36', 2, 0, 3.4, 3); } else { line(c, '#6b4426', 2.6, [[-16, 0], [8, 0]]); poly(c, '#e6edea', [[7, -4], [17, 0], [7, 4]]); } }); }
    else if (p.type === 'stein') { const z = Math.sin(Math.min(1, p.gone / p.full) * Math.PI) * 34, q = { troll: ['#5d6d70', '#a9b6b0'], orc: ['#22262c', '#6a737d'], medieval: ['#59636f', '#a3adb8'], scifi: ['#c2501f', '#ffd08a'] }[theme]; ell(c, 'rgba(12,20,34,.3)', x, y + 8, 7 - z * .06, 3.4 - z * .03); beads(sci ? ['#ff9a4a', '#ffd08a'] : theme === 'orc' ? ['#6a6a6a', '#c9c2b4'] : ['#cbb892', '#e6d8b6'], 5, 7, 6, .5, k => Math.sin(Math.max(0, k) * Math.PI) * 34); c.save(); c.translate(x, y - z); c.rotate(time * 7); poly(c, q[0], [[-7, -3], [-3, -7], [4, -6], [7.500, 0], [5, 6], [-2, 7], [-7, 3]]); ell(c, q[1], -1.5, -1.5, 4.2, 4); c.restore(); }
    else if (p.type === 'gift') { beads(['#8fd636', '#b8ee5a'], 4, 7, 5, .7); const w = Math.sin(time * 18) * .8; ell(c, '#4f8a1c', x, y, 5.5 + w, 5.5 - w); ell(c, '#c9f27a', x - 1.2, y - 1.2, 3, 3); }
    else if (theme === 'medieval') { beads(['#17151a', '#2b272f'], 4, 6, 4.5, .9); const w = Math.sin(time * 18) * .7; ell(c, '#17151a', x, y, 5.5 + w, 5 - w); ell(c, '#59555f', x - 1.5, y - 1.5, 1.8, 1.5); }
    else { beads(['#dffaff', '#9fe6f7'], 5, 7, 3, .8); spin(time * 9, () => { for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); line(c, '#f4fdff', 2.2, [[-6, 0], [6, 0]]); } }); }
  }
  // Varm olje: klumpene i lufta. at gir plassen til klump nummer i, felles for begge tegnestilene: [x, y, høyde, andel]
  const OILS = ['#6e3206', '#e07c14', '#ffd58a'];
  const oilAt = (o, i, time, back = 0) => { const n = i * .07, k = Math.max(0, Math.min(1, ((time - o.t0) / (o.t - o.t0) - n) / (1 - n) - back)), [x, y] = o.pts[i]; return [o.x + (x - o.x) * k, o.y + (y - o.y) * k, .85 * (1 - k) + Math.sin(k * Math.PI) * .75, k]; };
  // Bålet i trolltemaet kaster ild. Fargene er mørk, glød, lys og kjerne, og hot er hvitgløden, med blå flammer som på selve tårnet
  const EMBERS = [['#c23a10', '#ff8a1f', '#ffe08a'], ['#e8641c', '#5fb0ff', '#ffffff'], ['#d81b60', '#ff5d8f', '#fff0b0'], ['#2f6df0', '#5af4ff', '#ffffff']];
  const heat = q => (q.k === 'laser' ? 2 : 0) + (q.hot ? 1 : 0); // laseren i sci-fi brenner rosa, eller blått med spesialisering b
  // Den brennende bakken: brede sprekker med lava, glør mellom dem, og flammer og gnister som slår opp. Felles for begge tegnestilene
  const LAVA = [['#b8300c', '#ff7a1a', '#ffd873'], ['#d8481a', '#ffb347', '#ffffff'], ['#a0134f', '#ff4f9a', '#ffe3c4'], ['#1f4fc4', '#4fd8ff', '#ffffff']], FLAMES = [[.04, .02, .74], [-.62, -.1, .4], [.62, .14, .44], [.34, -.56, .34], [-.38, .56, .44], [-.28, -.58, .3], [.32, .66, .36]], maze = new WeakMap();
  // Sprekkene i ett felt: [x1, y1, x2, y2, bredde først, bredde sist, start, slutt], der start og slutt er avstanden fra midten langs sprekken
  function cracks(q) {
    let l = maze.get(q); if (l) return l; l = []; const R = i => rnd(q.id % 977 + i * 1.7), F = [0, .22, .48, .74, 1], W = [1, .8, .56, .34, 0];
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + (R(i) - .5) * .6, L = .74 + R(i + 9) * .22, p = F.map((f, j) => { const v = a + (j ? (R(i * 5 + j + 20) - .5) * (.95 - f * .35) : 0); return [Math.cos(v) * L * f, Math.sin(v) * L * f]; });
      for (let j = 0; j < 4; j++) l.push([...p[j], ...p[j + 1], W[j], W[j + 1], F[j], F[j + 1]]);
      for (const k of [1 + i % 2, 3]) { const v = Math.atan2(p[k][1], p[k][0]) + (R(i * 3 + k + 50) > .5 ? .9 : -.9), d = (k === 3 ? .14 : .24) + R(i + k + 60) * .12; l.push([...p[k], p[k][0] + Math.cos(v) * d, p[k][1] + Math.sin(v) * d, W[k] * .6, 0, F[k], Math.min(1, F[k] + .35)]); }
    }
    maze.set(q, l); return l;
  }
  // Hvor langt feltet er kommet: reach er hvor langt ut sprekkene når, glow hvor sterkt de lyser, base hvor synlig den svidde bakken er, fire(i) størrelsen på flamme i
  function fieldAt(q, time) {
    const age = time - q.t0, left = q.end - time, on = (x, T) => Math.max(0, Math.min(1, x / T)), e = 1 - on(age, .22);
    return { age, reach: 1 - e * e, glow: on(left - .15, .7), wide: .7 + .3 * on(age, .3), base: on(age, .1) * on(left, .3), fire: i => { const k = age - .06 - i * .05; return k <= 0 ? 0 : ease.pop(Math.min(1, k * 2.4)) * on(left - .1 - i * .06, .45); } };
  }
  // Delene av sprekkene som har rukket å åpne seg
  const opened = (q, reach) => cracks(q).filter(l => reach > l[6]).map(([a, b, x, y, w, n, s, e]) => { const k = Math.min(1, (reach - s) / (e - s)); return [a, b, a + (x - a) * k, b + (y - b) * k, w, n]; });
  // Omrisset av sprekkene i lag i (mørk, glød, kjerne). Hver sprekk er en kile som smalner utover. Når feltet har åpnet seg helt, gjenbrukes omrisset
  const outline = new WeakMap();
  function veins(q, v, r, i) {
    const done = v.age > .4, had = done && outline.get(q); if (had && had.r === r && had[i]) return had[i];
    const K = r * .19 * v.wide * [1, .62, .28][i], c = new Path2D();
    for (const [a, b, X, Y, w, n] of opened(q, v.reach)) { if (i === 2 && w < .5) continue; const dx = X - a, dy = Y - b, L = Math.hypot(dx, dy) || 1, u = -dy / L, m = dx / L, A = K * w, B = Math.max(.25, K * n), P = (p, q, d) => [p * r + u * d, (q * r + m * d) * .74]; c.moveTo(...P(a, b, A)); c.lineTo(...P(X, Y, B)); c.lineTo(...P(X, Y, -B)); c.lineTo(...P(a, b, -A)); c.closePath(); if (B > .5) { c.moveTo(X * r + B, Y * r * .74); c.ellipse(X * r, Y * r * .74, B, B * .74, 0, 0, TAU, true); } }
    c.moveTo(K * 1.7, 0); c.ellipse(0, 0, K * 1.7, K * 1.25, 0, 0, TAU, true); if (done) { const o = had && had.r === r ? had : { r }; o[i] = c; outline.set(q, o); } return c;
  }
  // Feltene fra bremsetårnet: is, rim, kjølegass eller tjære etter temaet
  const CHILL = { troll: ['#5fa9c6', '#a9dcee', '#eafaff'], orc: ['#6fb4d8', '#bfe6f5', '#ffffff'], scifi: ['#1f86b8', '#5adcf5', '#d9fbff'], medieval: ['#0f0d11', '#2b272f', '#7d7784'] };
  function pool(c, q, time, theme, rich) {
    const age = time - q.t0, left = q.end - time; if (age < 0 || left <= 0) return; const k = ease.pop(Math.min(1, age * 3)), out = Math.min(1, left / .6), r = q.r * U * k, x = q.x * U, y = q.y * U + 4, [a, b, l] = CHILL[theme], id = q.id % 977, tar = theme === 'medieval';
    const blob = (m, col, al, dx = 0, dy = 0) => { c.globalAlpha = al * out; c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 16; i++) { const v = i * .3927, d = r * m * (.9 + rnd(id + (i % 16) * 3) * .2 + (tar ? Math.sin(time * 1.6 + i * 2) * .02 : 0)); c.lineTo(x + dx + Math.cos(v) * d, y + dy + Math.sin(v) * d * .74); } c.fill(); };
    c.save(); blob(1.06, a, tar ? .9 : .6); blob(.94, b, tar ? .95 : .62); blob(.62, l, tar ? .12 : .42, -r * .08, -r * .07);
    if (tar) { for (let i = 0; i < 5; i++) { const n = (time * .55 + rnd(id + i * 7)) % 1, v = i * 2.4 + id, d = r * (.2 + .55 * rnd(id + i)), w = Math.sin(n * Math.PI) * 4.2; c.globalAlpha = .9 * out; ell(c, '#3d3843', x + Math.cos(v) * d, y + Math.sin(v) * d * .7, w, w * .8); ell(c, l, x + Math.cos(v) * d - 1, y + Math.sin(v) * d * .7 - 1.2, w * .3, w * .25); } c.globalAlpha = .5 * out; ell(c, l, x - r * .35, y - r * .3, r * .22, r * .07, -.3); }
    else {
      c.globalAlpha = .85 * out; c.strokeStyle = l; c.lineWidth = 1.3; for (let i = 0; i < 6; i++) { const v = i * 1.047 + rnd(id + i) * .6, d = r * .84, mx = Math.cos(v) * d * .5 + Math.cos(v + 1.6) * 4, my = (Math.sin(v) * d * .5 + Math.sin(v + 1.6) * 4) * .74; c.beginPath(); c.moveTo(x, y); c.lineTo(x + mx, y + my); c.lineTo(x + Math.cos(v) * d, y + Math.sin(v) * d * .74); c.stroke(); }
      if (theme === 'scifi') { c.globalAlpha = (.35 + .25 * Math.sin(time * 4)) * out; c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 6; i++) { const v = i * 1.047; c.lineTo(x + Math.cos(v) * r * .72, y + Math.sin(v) * r * .72 * .74); } c.stroke(); }
      else for (let i = 0; i < (rich ? 7 : 4); i++) { const v = i * .9 + rnd(id + i), d = r * .88, X = x + Math.cos(v) * d, Y = y + Math.sin(v) * d * .74, h = (6 + rnd(id + i * 5) * 7) * k; c.globalAlpha = .95 * out; poly(c, a, [[X - 3, Y], [X + Math.cos(v) * 3, Y - h], [X + 3, Y]]); poly(c, '#fff', [[X - 3, Y], [X + Math.cos(v) * 3, Y - h], [X - .3, Y]]); }
      if (rich) for (let i = 0; i < 4; i++) { const n = (time * .45 + i * .25 + rnd(id)) % 1, v = i * 1.7 + id; c.globalAlpha = .3 * Math.sin(n * Math.PI) * out; ell(c, '#ffffff', x + Math.cos(v) * r * .5 + n * 5, y + Math.sin(v) * r * .34 - n * 15, 6 + n * 5, 3.400 + n * 2); }
    }
    c.restore();
  }
  function field(c, q, time, rich = true, theme = 'troll') {
    if (q.k === 'cold') return pool(c, q, time, theme, rich);
    const x = q.x * U, y = q.y * U + 3, v = fieldAt(q, time), r = q.r * U, h = EMBERS[heat(q)], lava = LAVA[heat(q)]; if (v.age < 0 || v.base <= 0) return; c.save();
    const g = .35 + .65 * v.reach; for (const [col, k, al] of [['#3a2a20', 1.04, .5], ['#1c1413', .88, .72]]) { c.globalAlpha = v.base * al; c.fillStyle = col; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i * .4488, d = r * g * k * (.9 + rnd(q.id % 977 + i * 3) * .2); c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * .74); } c.fill(); }
    c.globalAlpha = v.base * v.glow * .42; ell(c, lava[0], x, y, r * .8 * v.reach, r * .58 * v.reach); ell(c, lava[1], x, y, r * .42 * v.reach, r * .3 * v.reach);
    c.globalAlpha = v.base * v.glow; for (let i = 0; i < 9; i++) { const a = i * 2.4 + q.id, d = r * (.3 + .6 * rnd(q.id % 977 + i)) * v.reach; ell(c, lava[1 + i % 2], x + Math.cos(a) * d, y + Math.sin(a) * d * .74, 1.1, .8); }
    c.translate(x, y); lava.forEach((col, i) => { c.globalAlpha = i ? v.base * v.glow : v.base; c.fillStyle = col; c.fill(veins(q, v, r, i)); }); c.translate(-x, -y);
    c.globalAlpha = .95; for (const i of rich ? [5, 3, 1, 0, 2, 4, 6] : [1, 0, 2]) { const k = v.fire(i), [a, b, s] = FLAMES[i]; if (k > .03) flame(c, x + a * r, y + b * r * .74 + 3, s * k * (r / 20) * (1 + .1 * Math.sin(time * 4 + i * 2 + q.id)), time * .7 + i * 2 + q.id, h); }
    c.restore();
  }
  // Gnistene som spruter fra midten. Tegnes oppå i begge tegnestilene
  function fumes(c, q, time, rich) {
    if (q.k === 'cold') return; const v = fieldAt(q, time), x = q.x * U, y = q.y * U + 3, r = q.r * U; if (v.age < 0) return; c.save();
    const n = rich ? 11 : 4, round = Math.floor((v.age - .05) / .8), k = ((v.age - .05) / .8 - round) * 1.25; if (v.age > .05 && k < 1 && v.glow > .3) { c.strokeStyle = q.hot ? '#ffffff' : '#ffc04a'; c.lineCap = 'round'; c.lineWidth = 1.3 * (1 - k) + .5; c.globalAlpha = Math.min(1, (1 - k) * 2); c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU + round + q.id, d = r * (.35 + rnd(q.id % 977 + i + round * 9) * .75), at = k => [x + Math.cos(a) * d * k, y + Math.sin(a) * d * k * .5 - Math.sin(Math.min(1, k) * 2.6) * r * (.7 + rnd(i + round) * .5)]; c.moveTo(...at(k)); c.lineTo(...at(Math.max(0, k - .09))); } c.stroke(); }
    c.restore();
  }
  function lump(c, o, time) {
    const h = EMBERS[heat(o)]; o.pts.forEach((_, i) => {
      const [x, y, z, k] = oilAt(o, i, time); if (!k) return; const X = x * U, Y = (y - z) * U; ell(c, 'rgba(30,14,4,.3)', X, y * U + 3, 6 - z * 2, 3 - z);
      for (let j = 4; j > 0; j--) { const [a, b, e, q] = oilAt(o, i, time, j * .06); if (!q) continue; c.globalAlpha = .75 - j * .13; ell(c, h[j > 2 ? 0 : 1], a * U, (b - e) * U - j * .6, 6 - j, 6 - j); } c.globalAlpha = 1;
      ell(c, '#4a1d10', X, Y, 6.4, 5.8); ell(c, h[0], X, Y - .4, 5.6, 5); ell(c, h[1], X - .6, Y - 1.2, 3.8, 3.2); ell(c, h[2], X - 1.2, Y - 1.8, 1.7, 1.4);
    });
  }
  // Laserstrålen: lader, og brenner seg så bortover bakken til punktet der feltet tennes. high er høyden på munningen
  function beam(c, o, time, high = .62) {
    const k = Math.min(1, (time - o.t0) / (o.t - o.t0)), h = EMBERS[heat(o)], X = o.x * U, Y = (o.y - high) * U, on = Math.min(1, Math.max(0, (k - .18) / .2)); if (k < 0) return; c.save(); c.globalAlpha = Math.min(1, k * 4) * .8; ell(c, h[1], X, Y, 5 + 6 * k, 5 + 6 * k); c.globalAlpha = 1; ell(c, h[2], X, Y, 2 + 3 * k, 2 + 3 * k);
    if (on) for (const [x, y] of o.pts) { const a = Math.atan2(y - o.y, x - o.x) + 1.57, s = (1 - k) * .55 * U, tx = x * U + Math.cos(a) * s, ty = y * U + 3 + Math.sin(a) * s * .74, w = on * (1 + .15 * Math.sin(time * 90)); c.globalAlpha = .28; line(c, h[0], 15 * w, [[X, Y], [tx, ty]]); c.globalAlpha = .75; line(c, h[1], 7 * w, [[X, Y], [tx, ty]]); c.globalAlpha = 1; line(c, '#ffffff', 2.600 * w, [[X, Y], [tx, ty]]); c.globalAlpha = .5; ell(c, h[1], tx, ty, 15 * w, 10 * w); c.globalAlpha = 1; ell(c, h[2], tx, ty, 7 * w, 5 * w); for (let i = 0; i < 4; i++) { const v = time * 40 + i * 1.57, d = 9 + 7 * rnd(Math.floor(time * 40) + i); line(c, h[2], 1.500, [[tx, ty], [tx + Math.cos(v) * d, ty - Math.abs(Math.sin(v)) * d]]); } }
    c.restore();
  }
  // Bremsetårnets kast: en klump som løser seg opp der den lander
  function gob(c, o, time, theme) {
    const [a, b, l] = CHILL[theme]; o.pts.forEach((_, i) => { const [x, y, z, k] = oilAt(o, i, time); if (!k) return; ell(c, 'rgba(12,24,34,.28)', x * U, y * U + 3, 6 - z * 2, 3 - z); for (let j = 4; j > 0; j--) { const [A, B, e, q] = oilAt(o, i, time, j * .06); if (!q) continue; c.globalAlpha = .7 - j * .13; ell(c, j % 2 ? b : l, A * U, (B - e) * U - j * .5, 5.500 - j * .8, 5.500 - j * .8); } c.globalAlpha = 1; const X = x * U, Y = (y - z) * U; ell(c, a, X, Y, 6.800, 6.200); ell(c, b, X - .6, Y - .8, 5.200, 4.600); ell(c, l, X - 1.800, Y - 2.200, 2.200, 1.700); });
  }
  function oil(c, o, time, theme = 'troll') {
    if (o.k === 'cold') return gob(c, o, time, theme); if (o.k === 'laser') return beam(c, o, time);
    if (o.k === 'fire') return lump(c, o, time);
    o.pts.forEach((_, i) => {
      const [x, y, z, k] = oilAt(o, i, time); if (!k) return; const X = x * U, Y = (y - z) * U, s = 1 - i * .08; ell(c, 'rgba(30,14,4,.3)', X, y * U + 3, 6 - z * 2, 3 - z);
      for (let j = 3; j > 0; j--) { const [a, b, h, q] = oilAt(o, i, time, j * .07); if (q) ell(c, j === 2 ? OILS[1] : OILS[0], a * U, (b - h) * U + j * .8, (4.6 - j) * s, (4.6 - j) * s); }
      const [px, py, pz] = oilAt(o, i, time, .04), a = Math.atan2(Y - (py - pz) * U, X - px * U), w = Math.sin(time * 15 + i * 2) * .7; c.save(); c.translate(X, Y); c.rotate(a); ell(c, OILS[0], 0, 0, (8 + w) * s, (6.2 - w) * s); ell(c, OILS[1], .4, -.4, (6.6 + w) * s, (4.8 - w) * s); c.restore(); ell(c, OILS[2], X - 1.6, Y - 2, 2 * s, 1.5 * s);
    });
  }
  // Flekken på bakken etter et treff. q: { x, y, r, k: oil | gift | frost | tar | crack, id }. age er sekunder, svarer false når den er borte
  const SPLAT = { oil: ['#6e3206', '#e07c14', '#ffd58a', 1], gift: ['#4f8a1c', '#a6e63c', '#dcf7a0', .9], frost: ['#8fd0e6', '#d5f1f5', '#ffffff', .7], tar: ['#0f0d11', '#2b272f', '#6a6570', 1], crack: ['#5a4630', '#7a6244', '#7a6244', .8] };
  function splat(c, q, age) {
    const [a, b, l, T] = SPLAT[q.k]; if (age >= T) return false; const g = ease.pop(age * 1.8) * q.r, out = Math.min(1, (T - age) / (T * .5)), x = q.x * U, y = q.y * U + 4; c.save(); c.globalAlpha = out * (q.k === 'crack' ? .4 : .85);
    for (let i = 0; i < 6; i++) { const v = i * 1.047 + q.id, d = g * (.75 + rnd(q.id + i) * .5); ell(c, a, x + Math.cos(v) * d, y + Math.sin(v) * d * .5, g * .34, g * .2); } ell(c, a, x, y, g, g * .55); ell(c, b, x, y - .6, g * .78, g * .4); if (q.k !== 'crack') ell(c, l, x - g * .25, y - g * .14, g * .2, g * .09); c.restore(); return true;
  }
  // Strømmen mellom lyntårn som er lenket sammen. high: hvor høyt over bakken toppene er
  const SPARK = { troll: ['#e0a81a', '#fff3a0'], orc: ['#3f8fe8', '#d4ecff'], medieval: ['#d9c26a', '#ffffff'], scifi: ['#25d4e0', '#eaffff'] };
  function arcs(c, pairs, time, theme, high = .72) {
    const [a, b] = SPARK[theme], n = Math.floor(time * 11); c.save(); c.lineJoin = 'round';
    pairs.forEach(([p, q], j) => { const x = p.x * U, y = (p.y - high) * U, X = q.x * U, Y = (q.y - high) * U, L = Math.hypot(X - x, Y - y), s = Math.max(4, Math.round(L / 13)), pts = []; for (let i = 0; i <= s; i++) { const k = i / s, w = i && i < s ? 1 : 0, sag = Math.sin(k * Math.PI) * L * .06; pts.push([x + (X - x) * k + (rnd(n * 7 + i * 3 + j * 11) - .5) * 10 * w, y + (Y - y) * k + sag + (rnd(n * 5 + i * 13 + j * 7) - .5) * 10 * w]); }
      c.globalAlpha = .3; line(c, a, 7, pts); c.globalAlpha = .9; line(c, a, 2.800, pts); c.globalAlpha = 1; line(c, b, 1.200, pts); const k = (time * .9 + j * .37) % 1; ell(c, b, x + (X - x) * k, y + (Y - y) * k + Math.sin(k * Math.PI) * L * .06, 2.600, 2.600); });
    c.restore();
  }
  // Lerretene som er tegnet på forhånd, lages på nytt. Android kan tømme dem mens appen ligger i bakgrunnen
  const renew = () => { puffy = buf = null; };
  // Byggeklossene, til art-towers.js som tegner de seksten nyeste tårnene
  const kit = { U, TAU, rnd, fill, ell, poly, line, ease, person, held, bow, staff, flame, pot, turret, bar, flag, waves, shield, zig, TOWER, SPEC, GEAR, TIP, get S() { return S; }, get TH() { return TH; } }, SHOTS = {};
  root.TowerArt = { kit, SHOTS, ease, EMBERS, LAVA, FLAMES, fieldAt, opened, field, fumes, oil, oilAt, CHILL, pool, beam, heat, arcs, track, regalia, KCOL, OILS, splat, SPLAT, renew, SKY, LIT, torches, shade, weather, ripples, treesOf, sway, smoke, shadows, corpse, flame, FALL, colours, set juice(q) { JUICE = q; }, set grow(q) { GROW = q; }, get grow() { return GROW; }, U, LAND, land, tower, foe, marks, shot, life, hero, soldier, helper, gun, trap, wall, boulder, signs, PAL, falling, ell, line, poly };
})(self);
