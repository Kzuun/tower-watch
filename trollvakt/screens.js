/* Towerheim – skjermene utenom kampen: spillmoduser, Endeløs vakt, dagens utfordring, ekspedisjoner, egne brett, leksikonet, landsbyen,
   troférommet og treningsplassen. view.js lager dem med TowerScreens(c), der c er det de trenger av skjermen rundt.
   Alle knappene her har data-a som begynner med x-, og går til act(). */
(function (root) {
  const E = root.TrollvaktEngine, FE = root.TowerFeats, A = root.TowerArt, MO = root.TowerModes, VI = root.TowerVillage, U = A.U, ICON = {
    hut: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2L1.500 11.500h3V21h15v-9.500h3z"/><path fill="var(--pine2)" d="M9.500 21v-6.500h5V21z"/></svg>',
    flagged: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round" d="M4 3l13 13M20 3L7 16M3.500 14.500l6 6M20.500 14.500l-6 6M6.500 17.500L3 21M17.500 17.500L21 21"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 4c3.500-1.300 6.500-1 9 1 2.500-2 5.500-2.300 9-1v15.500c-3.500-1.200-6.500-1-9 1-2.500-2-5.500-2.200-9-1z"/><path stroke="var(--pine2)" stroke-width="1.800" d="M12 5.500V20"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" d="M9 5L4 10l5 5M4.500 10H14a5 5 0 0 1 0 10h-3"/></svg>'
  };
  const OPEN = { village: 3, modes: 4, endless: 5, daily: 8, trip: 10, own: 12 };
  function TowerScreens(c) {
    const { $, menu, open, btn, store } = c, lang = () => store.lang, at = () => E.openTo(c.P) + 1, reach = k => E.ON[{ endless: 'bonus', own: 'editor', trip: 'trips' }[k] || k] !== false && at() >= OPEN[k], built = id => FE.owns(c.P, id);
    const cap = q => q[0].toUpperCase() + q.slice(1), q2 = (a, t, cls = '', data = '', off) => `<button type="button" data-a="${a}" class="${cls}" ${data} ${off ? 'disabled' : ''}>${t}</button>`, sci = () => c.theme === 'scifi', medals = () => `<span class="num tv-gems" title="${c.T.gems}">${c.ICON.medal}${c.P.gems}</span>`;
    let from = null; // der Tilbake går fra en skjerm som kan åpnes fra flere steder
    // En side med overskrift, innhold som ruller, og knapper nederst
    function page(title, body, foot, right = '', cls = '') { if (!c.demo) c.showStart(); const was = menu.dataset.page === title && $('.tv-roll') ? $('.tv-roll').scrollTop : 0; open(`<div class="tv-top"><h2>${title}</h2>${right}</div><div class="tv-roll ${cls}" tabindex="0">${body}</div><div class="tv-row">${foot}</div>`); menu.firstChild.classList.add('tv-list'); menu.dataset.page = title; $('.tv-roll').scrollTop = was; }
    const vname = id => c.T.vil[id][0][sci() ? 1 : 0], village = () => c.T.vil.name[sci() ? 1 : 0], gear = won => FE.GEAR.find(q => q.won === won);
    // Små bilder av brettene. Et brett er navnet på et av spillets, eller en plan
    const shots = () => menu.querySelectorAll('canvas[data-shot]').forEach(q => { const v = q.dataset.shot, p = v.startsWith('{') ? JSON.parse(v) : null, g = p ? E.create(null, null, c.theme, null, { plan: p, mode: 'own' }) : E.create(v, null, c.theme); c.ink(q, d => { const k = q.width / (E.COLS * U); d.scale(k, k); A.land(d, g.map, g.onPath, E, 0, 0, c.theme, {}); if (g.rule === 'dark') { d.fillStyle = 'rgba(8,12,40,.55)'; d.fillRect(0, 0, 999, 999); } }); });
    const shot = v => `<canvas width="192" height="256" data-shot="${c.safe(typeof v === 'string' ? v : JSON.stringify(v))}"></canvas>`;
    const rules = l => `<ul class="tv-rules">${l.map(r => `<li><b>${c.T.rule[r][0]}.</b> ${c.T.rule[r][1]}</li>`).join('')}</ul>`, noPay = () => `<p class="tv-free">${c.T.noPay}</p>`;

    // ---------- spillmodusene ----------
    function showModes() {
      const T = c.T, card = (k, pic, name, text, small, act, ok = reach(k)) => `<div class="tv-odd${ok ? '' : ' shut'}">${shot(pic)}<div><strong>${name}</strong><p>${text}</p>${small && ok ? `<small>${small}</small>` : ''}</div>${ok ? q2(act, T.choose_, 'go') : `<button type="button" disabled>${c.ICON.lock}${T.openAt(OPEN[k])}</button>`}</div>`;
      const day = MO.dayKey(), d = MO.daily(day), top = (c.P.runs || [])[0], did = Object.keys(c.P.trips || {}).length, mine = MO.mapsOf(c.P), won = E.BONUS.filter(m => c.P.done.includes(m.id)).length, all = E.BONUS.filter(m => m.price).length, on = E.ON; from = null;
      page(T.modesT, `<p>${T.modesText}</p>${on.daily ? card('daily', d.plan, T.day.name, T.day.text, (c.P.days || {})[day] ? T.day.done : d.rules.map(r => T.rule[r][0]).join(' + '), 'x-daily') : ''}${on.bonus ? card('endless', 'b_endless', T.endlessName, T.endlessText, top ? T.endlessBest(top.p.toLocaleString(lang()), top.w) : '', 'x-endless') : ''}${on.trips ? card('trip', MO.leg('x_coast', 0).plan, T.trip.name, T.trip.text, did ? T.hall.of(did, MO.TRIPS.length) : '', 'x-trips') : ''}${on.bonus ? card('bonus', 'b_isle', T.bonus, T.bonusNew, won ? T.hall.of(won, all) : '', 'bonus', true) : ''}${on.editor ? card('own', mine[0] && MO.decode(mine[0].c) ? MO.toPlan(MO.decode(mine[0].c)) : 'fjorden', T.own.name, T.own.text, '', 'x-own') : ''}`, btn('home', T.back)); shots();
    }
    // Endeløs vakt forklares før start: hva den er, hva man har med, og hvordan man kommer lenger
    Object.assign(c.backs, { endless: () => showEndless(), trips: () => showTrips() });
    const drawDeck = () => c.menu.querySelectorAll('.tv-deckrow s').forEach(q => q.replaceWith(c.pic(q.dataset.f)));
    function showEndless() {
      const T = c.T, X = T.end, top = (c.P.runs || [])[0], id = c.who(), lv = Math.min(E.MAPS.length, at());
      page(T.endlessName, `<div class="tv-odd first">${shot('b_endless')}<div><p>${T.endlessText}</p>${top ? `<small>${T.endlessBest(top.p.toLocaleString(lang()), top.w)}</small>` : ''}</div><div class="tv-row">${q2('board', c.ICON.cup + T.boardT)}</div></div>${noPay()}${c.deckRow('b_endless', 'endless')}<h3>${X.how}</h3><ul class="tv-rules">${X.text.map(t => `<li>${t}</li>`).join('')}</ul><p class="tv-note">${X.yours(E.treeHas(c.P.tech), E.treeSize, c.hname(id), E.heroLevel(c.build(id)))}</p><p class="tv-note"><b>${X.tip}</b></p>`, `${back()}${q2('odd', X.go, 'go', 'data-m="b_endless"')}`); shots(); drawDeck();
    }
    const back = () => btn(from === 'tower' ? 'x-tower' : 'x-modes', c.T.back);

    // ---------- dagens utfordring ----------
    let dayAt = null;
    const dateText = (k, long) => MO.dateOf(k).toLocaleDateString(lang() === 'no' ? 'nb' : 'en', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric' });
    function showDaily(key) {
      const T = c.T, X = T.day, now = MO.dayKey(), P = c.P, tower = built('v_tower'); dayAt = key || now; if (!tower && dayAt !== now) dayAt = now;
      const d = MO.daily(dayAt), did = k => !!(P.days || {})[k], n = MO.daysDone(P), next = MO.DAYGIFTS.find(g => g > n), days = [MO.shift(now, 1), ...[0, 1, 2, 3, 4, 5, 6].map(i => MO.shift(now, -i))], name = c.N.maps[E.MAPS.findIndex(m => m.id === d.map)], soon = dayAt > now;
      page(X.name, `<div class="tv-odd first">${shot(d.plan)}<div><strong>${cap(dateText(dayAt, 1))}</strong><p>${name}, ${X.waves(d.plan.waves)}. ${X.hero(c.hname(d.cls, 1))}.</p>${did(dayAt) ? `<small>${c.ICON.check} ${X.done}</small>` : ''}</div></div><h3>${X.rules}</h3>${rules(d.rules)}<p class="tv-note">${X.same}</p>${noPay()}
        <p class="tv-note">${X.count(n)}. ${next ? X.next(next - n, gear('day' + next)[lang()]) : X.all}</p>
        ${tower ? `<h3>${X.missed}</h3><p>${X.missedText}</p><div class="tv-days">${days.map(k => `<button type="button" data-a="x-day" data-v="${k}" aria-pressed="${k === dayAt}">${k === now ? X.today : k > now ? X.tomorrow : dateText(k)}${did(k) ? c.ICON.check : ''}</button>`).join('')}</div>` : `<p>${X.needTower}</p>`}`,
        `${back()}${q2('x-dayplay', did(dayAt) ? X.again : dayAt === now ? X.play : T.bonusPlay, 'go', '', soon)}`); shots();
    }
    const playDay = key => { const d = MO.daily(key); c.play(null, () => c.launch(d), () => showDaily(key)); };

    // ---------- ekspedisjoner ----------
    const tname = id => c.T.trip.names[id][0];
    function showTrips() {
      const T = c.T, X = T.trip, now = store.trip;
      page(X.name, `<p>${X.text}</p>${noPay()}${c.deckRow('elva', 'trips')}${MO.TRIPS.map(t => { const ok = at() >= t.open, on = now && now.id === t.id, did = (c.P.trips || {})[t.id], g = gear(t.id); return `<div class="tv-odd${ok ? '' : ' shut'}">${shot(MO.leg(t.id, on ? now.leg : 0).plan)}<div><strong>${tname(t.id)}</strong><p>${X.names[t.id][1]}</p>${t.rules.map(r => `<p><b>${T.rule[r][0]}.</b> ${T.rule[r][1]}</p>`).join('')}<small>${on ? `${X.leg(now.leg + 1, t.legs.length)}, ${X.lives(now.lives)}` : did ? T.gotIt(g[lang()]) : X.gift(g[lang()])}</small></div><div class="tv-row">${!ok ? `<button type="button" disabled>${c.ICON.lock}${T.openAt(t.open)}</button>` : on ? q2('x-drop', X.drop, '', `data-v="${t.id}"`) + q2('x-leg', X.go(now.leg + 1), 'go') : q2('x-trip', X.start, 'go', `data-v="${t.id}"`)}</div></div>`; }).join('')}`, back()); shots(); drawDeck();
    }
    const goLeg = () => { const t = store.trip; const q = MO.leg(t.id, t.leg, t.leg ? t.lives : 0); if (!t.deck) t.deck = E.deckOf(c.P, q.map); c.launch({ ...q, deck: t.deck }); if (!t.leg) { t.lives = t.top = c.game.s.lives; c.keep(); } };
    const newTrip = id => { store.trip = { id, leg: 0, lives: 0 }; c.keep(); goLeg(); };
    const setOut = id => store.trip && store.trip.leg ? c.ask(c.T.trip.dropT, c.T.trip.dropText, c.T.trip.drop, () => newTrip(id), showTrips) : c.play(null, () => newTrip(id), showTrips);

    // ---------- egne brett ----------
    let ed = null, edSize = 1;
    function showOwn(say = '') {
      const T = c.T, X = T.own, list = MO.mapsOf(c.P).map(q => [q.c, MO.decode(q.c)]).filter(q => q[1]);
      page(X.name, `<p>${X.text}</p>${noPay()}<div class="tv-row">${q2('x-make', X.make, 'go', '', list.length >= MO.MAXMAPS)}${q2('x-paste', X.paste, '', '', list.length >= MO.MAXMAPS)}</div>${list.length >= MO.MAXMAPS ? `<p>${X.full}</p>` : ''}<p class="tv-say" role="status">${say}</p>${list.length ? list.map(([code, m], i) => `<div class="tv-odd">${shot(MO.toPlan(m))}<div><strong>${X.level(list.length - i)}</strong><p>${X.about(m.waves, m.like)}. ${T.ed.tags[m.tag]}.</p></div><div class="tv-four">${q2('x-run', X.play, 'go', `data-v="${code}"`)}${q2('x-edit', X.edit, '', `data-v="${code}"`)}${q2('x-copy', X.copy, '', `data-v="${code}"`)}${q2('x-del', X.del, '', `data-v="${code}"`)}</div></div>`).join('') : `<p>${X.none}</p>`}`, back()); shots();
    }
    function showPaste() {
      const X = c.T.own; page(X.codeT, `<form class="tv-nick"><label>${X.codeHint}<input name="code" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false" required></label><button class="go">${X.add}</button></form><p class="tv-say" role="status"></p>`, btn('x-own', c.T.back));
      const f = $('.tv-nick'); f.code.focus(); f.addEventListener('submit', e => { e.preventDefault(); const m = MO.decode(f.code.value); if (!m) { $('.tv-say').textContent = X.bad; return; } MO.putMap(c.P, MO.encode(m)); c.keepProg(); showOwn(); });
    }
    const runOwn = (code, back = showOwn) => { const m = MO.decode(code); if (m) c.play(null, () => c.launch(MO.own(m)), back); };
    const blank = () => ({ route: [], grid: Array.from({ length: E.ROWS }, () => Array(E.COLS).fill('.')), waves: 10, tag: 'mixed', like: 5, tool: 'road', old: null });
    const made = () => ({ route: ed.route, grid: ed.grid.map(r => r.join('')), waves: ed.waves, tag: ed.tag, like: ed.like });
    const clean = m => { const on = new Set(MO.cells(m.route).map(String)); return { ...m, grid: m.grid.map((r, y) => [...r].map((k, x) => on.has(x + ',' + y) ? '.' : k).join('')) }; };
    function showEditor(code) {
      const T = c.T, X = T.ed; if (code !== undefined) { const m = code && MO.decode(code); ed = m ? { ...m, grid: m.grid.map(r => [...r]), tool: 'road', old: code } : blank(); }
      if (!c.demo) c.showStart(); const pick = (k, list, name) => `<label>${name}<select data-e="${k}">${list.map(([v, t]) => `<option value="${v}" ${String(ed[k]) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
      open(`<div class="tv-top"><h2>${X.title}</h2><span class="tv-edtop">${q2('x-edback', ICON.back + X.back)}${q2('x-wipe', X.wipe)}</span></div><div class="tv-ed"><canvas></canvas></div><div class="tv-edbox"><p class="tv-say" role="status"></p><div class="tv-tools5" role="group">${Object.entries(X.tools).map(([k, t]) => `<button type="button" data-a="x-tool" data-v="${k}" aria-pressed="${ed.tool === k}">${t}</button>`).join('')}</div><div class="tv-picks">${pick('waves', MO.WAVES.map(n => [n, n]), X.wavesT)}${pick('tag', MO.TAGS.map(([k]) => [k, X.tags[k]]), X.tagT)}${pick('like', MO.LIKE.map(n => [n, n]), X.likeT)}</div><div class="tv-row">${btn('x-own', T.back)}${btn('x-save', X.save)}${btn('x-test', X.test, 'go')}</div></div>`);
      menu.firstChild.classList.add('tv-list', 'tv-edit'); menu.querySelectorAll('[data-e]').forEach(q => q.addEventListener('change', () => { ed[q.dataset.e] = q.dataset.e === 'tag' ? q.value : +q.value; }));
      const cv = $('.tv-ed canvas'); let down = false; const hit = e => { const r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * E.COLS), y = Math.floor((e.clientY - r.top) / r.height * E.ROWS); return x >= 0 && y >= 0 && x < E.COLS && y < E.ROWS ? [x, y] : null; };
      cv.addEventListener('pointerdown', e => { const p = hit(e); if (!p) return; down = true; cv.setPointerCapture(e.pointerId); tap(p); }); cv.addEventListener('pointermove', e => { if (down && ed.tool !== 'road') { const p = hit(e); if (p) tap(p); } }); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { down = false; });
      drawEd(); tell();
    }
    const tell = t => { const q = $('.tv-say'), X = c.T.ed; if (q) q.textContent = t || (ed.tool !== 'road' ? X.paint : ed.route.length ? X.next : X.start); };
    function tap([x, y]) {
      const X = c.T.ed, r = ed.route; if (ed.tool !== 'road') { const k = { tree: 'T', rock: 'S', water: 'W', clear: '.' }[ed.tool]; if (ed.grid[y][x] !== k) { ed.grid[y][x] = k; drawEd(); } return; }
      if (!r.length) { if (y) return tell(X.err.road + ' ' + X.start); ed.route = [[x, -1], [x, 0]]; }
      else { const [a, b] = r[r.length - 1], [p, q] = r[r.length - 2]; if (x === a && y === b) return; if (x !== a && y !== b) return tell(X.err.line); const same = (a === p) === (x === a); if (same && (Math.sign(x - a) !== Math.sign(a - p) || Math.sign(y - b) !== Math.sign(b - q))) return tell(X.err.line); if (!same && r.length > MO.MOST) return tell(X.err.long); if (same) r[r.length - 1] = [x, y]; else r.push([x, y]); }
      drawEd(); tell();
    }
    function drawEd() {
      const q = $('.tv-ed canvas'); if (!q) return; const b = q.parentNode, k = Math.min(b.clientWidth / E.COLS, b.clientHeight / E.ROWS), d = Math.min(2, root.devicePixelRatio || 1); edSize = k; q.style.width = k * E.COLS + 'px'; q.style.height = k * E.ROWS + 'px'; q.width = Math.round(k * E.COLS * d); q.height = Math.round(k * E.ROWS * d);
      const r = ed.route, road = r.length > 1, m = road ? clean(made()) : made(), on = new Set(road ? MO.cells(r).map(String) : []); // uten vei får tegningen en vei langt utenfor bildet
      c.ink(q, e => { const z = q.width / (E.COLS * U); e.scale(z, z); A.land(e, { grid: m.grid, paths: [road ? r : [[-9, -9], [-9, -8]]] }, on, E, 0, 0, c.theme, {}); e.strokeStyle = 'rgba(20,30,40,.22)'; e.lineWidth = 1; e.beginPath(); for (let i = 1; i < E.COLS; i++) { e.moveTo(i * U, 0); e.lineTo(i * U, E.ROWS * U); } for (let i = 1; i < E.ROWS; i++) { e.moveTo(0, i * U); e.lineTo(E.COLS * U, i * U); } e.stroke();
        if (ed.tool === 'road') { if (!road) { e.fillStyle = 'rgba(255,210,63,.45)'; e.fillRect(0, 0, E.COLS * U, U); } else { const [x, y] = r[r.length - 1]; e.strokeStyle = '#ffd23f'; e.lineWidth = 4; e.strokeRect(x * U + 3, y * U + 3, U - 6, U - 6); } } });
    }
    function keepMap() { const m = made(), bad = MO.check(m); if (bad) { tell(c.T.ed.err[bad]); return null; } const code = MO.encode(clean(m)); if (!ed.old && MO.mapsOf(c.P).length >= MO.MAXMAPS) { tell(c.T.own.full); return null; } MO.putMap(c.P, code, ed.old); ed.old = code; c.keepProg(); return code; }

    // ---------- leksikonet ----------
    function showCodex() {
      const T = c.T, X = T.dex, met = MO.metOf(c.P), n = ((c.P.ach || {}).n) || {}, all = [...MO.KINDS, ...MO.BOSSES.map(b => 'k_' + b)], row = k => { const b = k.startsWith('k_') && k.slice(2), name = b ? c.title(b) : c.N.f[k][0], num = b ? (n.king || {})[b] : (n.foe || {})[k], q = T.foe[b ? 'konge' : k];
        return met[k] ? `<div class="tv-dex"><canvas width="160" height="160" data-k="${k}"></canvas><div><strong>${cap(name)}</strong><p>${b ? T.bossDo[b] : q[0]}</p><p class="tv-works"><b>${X.works}:</b> ${q[1](c.N)}</p><div class="tv-good"><b>${X.best}</b>${c.WEAK[b ? 'konge' : k].filter((t, i) => i < 2 || E.towerOpen(c.P, t)).slice(0, 4).map(t => `<i title="${c.N.t[t]}"><s data-f="${t}"></s></i>`).join('')}</div>${num ? `<small>${X.beaten(num.toLocaleString(lang()))}</small>` : ''}</div></div>` : `<div class="tv-dex shut"><b>?</b><div><strong>${X.unknown}</strong></div></div>`; };
      page(X.name, `<p>${X.text}</p><h3>${X.foes}</h3>${MO.KINDS.map(row).join('')}<h3>${X.bosses}</h3>${MO.BOSSES.map(b => row('k_' + b)).join('')}`, btn('home', T.back), `<span class="num">${X.count(all.filter(k => met[k]).length, all.length)}</span>`); faces();
      menu.querySelectorAll('.tv-dex s').forEach(s => s.replaceWith(c.pic(s.dataset.f)));
    }
    const faces = () => menu.querySelectorAll('canvas[data-k]').forEach(q => { const k = q.dataset.k, b = k.startsWith('k_') && k.slice(2); c.ink(q, d => c.face(d, b ? 'konge' : k, undefined, undefined, b || undefined)); });

    // ---------- landsbyen ----------
    // Landsbyen er større enn skjermen, og kameraet følger helten. Et trykk på bakken eller en bygning får helten til å gå dit, og piltastene virker også.
    let spot = 'v_fire', clock = 0, drawn = 0, me = null, cam = null, far = false, mark = null, pop = null, hold = null; const keys = new Set(), KEY = { ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0], ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1] };
    const lens = (w, h) => far ? Math.min(w / VI.W, h / VI.H) : Math.min(3, Math.max(w / VI.W, h / VI.H, Math.min(w / 330, h / 380)));
    function showVillage(pick) {
      const T = c.T, P = c.P, list = FE.VILLAGE; if (pick) spot = pick; from = null; c.news('village'); if (!me) me = VI.walker(); keys.clear(); hold = null;
      if (!c.demo) c.showStart(); open(`<div class="tv-top"><h2>${village()}</h2>${medals()}</div><div class="tv-vil" tabindex="0" role="group" aria-label="${village()}"><canvas aria-hidden="true"></canvas><div class="tv-pins">${list.map(v => { const [x, y] = VI.PIN[v.id], own = built(v.id); return `<button type="button" data-a="x-spot" data-v="${v.id}" aria-pressed="${v.id === spot}" aria-label="${vname(v.id)}${own ? '' : ', ' + T.medals(v.price)}" class="${own ? 'own' : P.gems >= v.price ? 'ok' : ''}" style="left:calc(var(--z)*${x}px);top:calc(var(--z)*${y}px)"><span>${own ? vname(v.id) : `${c.ICON.medal}${v.price}`}</span></button>`; }).join('')}</div><button type="button" class="tv-zoom" data-a="x-far"></button></div><div class="tv-vsheet"></div>`);
      menu.firstChild.classList.add('tv-list', 'tv-village'); drawn = 0; if (!far) cam = null; const q = $('.tv-vil'); lensBtn();
      const aim = e => { const r = q.getBoundingClientRect(); me.go((e.clientX - r.left - r.width / 2) / cam.z + cam.x, (e.clientY - r.top - r.height / 2) / cam.z + cam.y); };
      q.addEventListener('pointerdown', e => { if (e.button || !cam || e.target.closest('button')) return; e.preventDefault(); q.focus({ preventScroll: true }); aim(e); const g = me.path[me.path.length - 1]; if (g) mark = [...g, 0]; if (far) { far = false; lensBtn(); return; } hold = { x: e.clientX, y: e.clientY, clientX: e.clientX, clientY: e.clientY, at: 0 }; try { q.setPointerCapture(e.pointerId); } catch (x) { /* pekeren er alt sluppet */ } });
      q.addEventListener('pointermove', e => { if (hold) { hold.clientX = e.clientX; hold.clientY = e.clientY; if (Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 12) hold.on = true; } });
      for (const k of ['pointerup', 'pointercancel']) q.addEventListener(k, () => { hold = null; });
      q.addEventListener('keydown', e => { if (KEY[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) { keys.add(e.key); e.preventDefault(); e.stopPropagation(); } }); q.addEventListener('keyup', e => keys.delete(e.key)); q.addEventListener('blur', () => keys.clear());
      q.addEventListener('scroll', () => { q.scrollLeft = q.scrollTop = 0; }); // en knapp utenfor bildet kan få fokus
      steer = aim; paint(); sheet();
    }
    let steer = null; // går mot fingeren mens den holdes nede
    const lensBtn = () => { const b = $('.tv-vil .tv-zoom'); if (!b) return; const t = far ? c.T.zoomIn : c.T.vil.map; b.setAttribute('aria-label', t); b.title = t; b.innerHTML = `<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15.500 15.500L22 22M7 10h6${far ? 'M10 7v6' : ''}"/></svg>`; $('.tv-vil').classList.toggle('far', far); };
    function sheet() {
      const T = c.T, X = T.vil, P = c.P, v = FE.VILLAGE.find(v => v.id === spot), own = built(spot), have = FE.VILLAGE.filter(v => built(v.id)).length;
      menu.querySelectorAll('[data-a=x-spot]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === spot));
      $('.tv-vsheet').innerHTML = `<div class="tv-node" aria-live="polite"><strong>${vname(spot)}</strong><span>${own ? X.built : X.place}</span><p>${X[spot][1]}</p><p class="tv-rule">${have === FE.VILLAGE.length ? X.all : have ? X.count(have, FE.VILLAGE.length) : X.text}${have === FE.VILLAGE.length ? '' : (have ? '. ' : ' ') + X.walk}${!own && P.gems < v.price ? ` ${T.bonusNo}.` : ''}</p></div><div class="tv-row">${btn('home', T.back)}${own ? v.work ? q2('x-enter', X.enter, 'go') : '' : q2('x-build', `${X.build}<small>${c.ICON.medal} ${v.price}</small>`, 'go', '', P.gems < v.price)}</div>`;
    }
    function paint(dt = 0) {
      const q = $('.tv-vil canvas'); if (!q) return; const b = q.parentNode, w = b.clientWidth, h = b.clientHeight, d = Math.min(2, root.devicePixelRatio || 1), P = c.P; if (!w || !h) return; const px = Math.round(w * d), py = Math.round(h * d); if (q.width !== px || q.height !== py) { q.width = px; q.height = py; }
      // Kameraet glir etter helten, men aldri utenfor landsbyen
      const z = lens(w, h), k = cam && !c.calm ? 1 - Math.exp(-dt * 6) : 1, lim = (v, half, max) => half * 2 >= max ? max / 2 : Math.max(half, Math.min(max - half, v)); if (!cam) cam = { x: me.x, y: me.y - 20, z }; cam.z += (z - cam.z) * k; if (Math.abs(cam.z - z) < .002) cam.z = z; cam.x += (me.x - cam.x) * k; cam.y += (me.y - 20 - cam.y) * k; cam.x = lim(cam.x, w / 2 / cam.z, VI.W); cam.y = lim(cam.y, h / 2 / cam.z, VI.H);
      const pins = $('.tv-pins'); pins.style.setProperty('--z', cam.z.toFixed(4)); pins.style.transform = `translate(${(w / 2 - cam.x * cam.z).toFixed(1)}px,${(h / 2 - cam.y * cam.z).toFixed(1)}px)`;
      const hero = id => { const r = c.rankOf(c.build(id), id); return { cls: id, gear: r.gear, L: r.L, way: r.way }; }, o = { theme: c.theme, own: new Set((P.own || []).filter(k => k.startsWith('v_'))), t: clock, calm: c.calm, dyes: c.DYES, hero: hero(c.who()), heroes: Object.keys(E.HEROES).filter(id => id !== c.who() && E.heroOpen(P, id)).map(hero), me, mark, pop, view: { x: cam.x, y: cam.y, z: cam.z * d, w: px, h: py } };
      c.ink(q, e => VI.draw(e, o));
    }
    // Kalles fra bildeløkka. Går helten, tegnes hvert bilde, ellers høyst 30 i sekundet
    function tick(dt) {
      if (!$('.tv-vil') || !me) return; if (!c.calm || me.walk) clock += dt; if (mark) mark[2] += dt; if (pop && (pop[1] += dt) > 1.4) pop = null;
      if (hold && hold.on && (hold.at -= dt) <= 0) { hold.at = .12; steer(hold); mark = null; }
      const was = me.walk; if (keys.size) { let x = 0, y = 0; for (const k of keys) { x += KEY[k][0]; y += KEY[k][1]; } me.push(x, y, dt); } else if (was && !me.path.length) me.walk = false;
      const there = me.step(dt); if (me.walk) { const p = me.prints, l = p[p.length - 1]; if (!l || Math.hypot(l[0] - me.x, l[1] - me.y) > 12) { p.push([me.x, me.y, clock, (l ? l[3] : 0) + 1]); if (p.length > 24) p.shift(); } }
      if (there || keys.size || was && !me.walk) { const n = me.near(); if (n && n !== spot && !me.goal) { spot = n; sheet(); } me.goal = null; }
      const moving = me.walk || was || cam && Math.hypot(me.x - cam.x, me.y - 20 - cam.y) > 1 && Math.abs(cam.z - lens($('.tv-vil').clientWidth, $('.tv-vil').clientHeight)) > .001; if (!moving && (c.calm || clock - drawn < .032)) return; paint(Math.max(dt, clock - drawn)); drawn = clock;
    }
    function resize() { if ($('.tv-vil')) paint(); if ($('.tv-ed')) drawEd(); }
    const enter = id => { if (id === 'v_forge') c.showGear(); else if (id === 'v_hall') showHall(); else if (id === 'v_tower') showTower(); else if (id === 'v_yard') showYard(); };
    function showTower() {
      const T = c.T, d = MO.daily(), card = (ok, pic, name, text, act, need) => `<div class="tv-odd${ok ? '' : ' shut'}">${shot(pic)}<div><strong>${name}</strong><p>${text}</p></div>${ok ? q2(act, T.choose_, 'go') : `<button type="button" disabled>${c.ICON.lock}${T.openAt(need)}</button>`}</div>`; from = 'tower';
      page(vname('v_tower'), `<p>${T.vil.v_tower[1]}</p>${card(reach('daily'), d.plan, T.day.name, T.day.text, 'x-daily', OPEN.daily)}${card(reach('endless'), 'b_endless', T.endlessName, T.endlessText, 'x-endless', OPEN.endless)}`, btn('x-village', T.back)); shots();
    }
    function showHall() {
      const T = c.T, X = T.hall, P = c.P, n = ((P.ach || {}).n) || {}, top = (P.runs || [])[0], num = v => (v || 0).toLocaleString(lang()), ids = E.MAPS.map(m => m.id), size = o => Object.keys(o || {}).length; FE.check(P);
      const rows = [['lv', X.of(ids.filter(id => P.done.includes(id)).length, ids.length)], ['stars', X.of(ids.reduce((a, id) => a + ((P.stars || {})[id] || 0), 0), ids.length * 3)], ['kills', num(n.kill)], ['end', top ? T.points(num(top.p)) : X.none], ['hard', num(size(P.hard))], ['days', num(size(P.days))], ['trips', X.of(size(P.trips), MO.TRIPS.length)], ['medals', num(P.earned)]], got = FE.LIST.filter(q => FE.has(P, q.id));
      page(vname('v_hall'), `<h3>${T.ach}</h3><p>${T.achN(got.length, FE.LIST.length)}. ${T.achP(FE.points(P), FE.POINTS)}.</p><div class="tv-cups">${FE.LIST.map(q => `<i class="${FE.has(P, q.id) ? 'on' : ''}" title="${q[lang()][0]}">${c.ICON.cup}</i>`).join('')}</div><div class="tv-row">${btn('feats', X.see)}${btn('board', T.boardT)}</div><h3>${X.records}</h3><dl class="tv-facts">${rows.map(([k, v]) => `<div><dt>${X.rows[k]}</dt><dd>${v}</dd></div>`).join('')}</dl><h3>${X.felled}</h3><div class="tv-heads">${MO.BOSSES.map(b => { const k = (n.king || {})[b]; return k ? `<div><canvas width="160" height="160" data-k="k_${b}"></canvas><span>${c.title(b)}</span><b>${X.times(num(k))}</b></div>` : `<div class="shut"><em>?</em><span>${X.none}</span></div>`; }).join('')}</div>`, btn('x-village', T.back)); faces();
    }

    // ---------- treningsplassen ----------
    let pupil = null, foe = 'smaa', many = 5, like = null;
    function showYard() {
      const T = c.T, X = T.yard; pupil = pupil || c.who();
      page(vname('v_yard'), `<p>${X.text}</p>${noPay()}<h3>${X.hero}</h3><div class="tv-five" role="group">${Object.keys(E.HEROES).map(id => `<button type="button" data-a="x-pupil" data-v="${id}" aria-pressed="${id === pupil}" aria-label="${c.hname(id, 1)}"><canvas width="120" height="120" data-h="${id}"></canvas></button>`).join('')}</div><p><b>${c.hname(pupil, 1)}.</b> ${c.lore(pupil).role}</p>`, `${btn('x-village', T.back)}${btn('x-train', X.open, 'go')}`);
      menu.querySelectorAll('canvas[data-h]').forEach(q => c.ink(q, d => c.face(d, 'hero', q.dataset.h)));
    }
    const train = () => { c.launch({ mode: 'test', plan: MO.YARD, cls: pupil, hero: c.build(pupil) }); c.toast(c.T.yard.hint, 5); };
    function showSend() {
      const T = c.T, X = T.yard, met = MO.metOf(c.P), all = [...MO.KINDS, ...MO.BOSSES.map(b => 'k_' + b)].filter(k => met[k]); if (!all.includes(foe)) foe = 'smaa'; if (!like) like = MO.LIKE.filter(n => n <= at()).pop(); const boss = foe.startsWith('k_');
      open(`<h2>${X.pick}</h2><div class="tv-who">${all.map(k => `<button type="button" data-a="x-foe" data-v="${k}" aria-pressed="${k === foe}" aria-label="${k.startsWith('k_') ? c.title(k.slice(2)) : c.N.f[k][0]}"><canvas width="120" height="120" data-k="${k}"></canvas></button>`).join('')}</div><p><strong>${cap(boss ? c.title(foe.slice(2)) : c.N.f[foe][0])}.</strong> ${boss ? T.bossDo[foe.slice(2)] : T.foe[foe][0]}</p>
        <p>${X.many}</p>${boss ? `<p>${X.king}</p>` : `<div class="tv-art tv-3" role="group">${[1, 5, 20].map(n => `<button type="button" data-a="x-many" data-v="${n}" aria-pressed="${n === many}">${n}</button>`).join('')}</div>`}<div class="tv-picks one"><label>${X.like}<select>${MO.LIKE.map(n => `<option ${n === like ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div><div class="tv-row">${btn('play', T.no)}${btn('x-send', X.send, 'go')}</div>`); faces();
      menu.querySelector('select').addEventListener('change', e => { like = +e.target.value; });
    }

    // ---------- når en runde i en av modusene er over ----------
    function finish(won) {
      const T = c.T, N = c.N, s = c.game.s, extra = [], info = s.info || {}, P = c.P; let text = '', title = won ? N.won : N.lost, foot = '', tip = '';
      if (s.mode === 'daily') { const X = T.day; if (won) { P.days = { ...P.days, [info.key]: 1 }; title = X.won; const n = MO.daysDone(P); for (const g of MO.DAYGIFTS) { const q = gear('day' + g); if (g <= n && !FE.owns(P, q.id)) { FE.take(P, q.id); extra.push(T.gearNew(q[lang()])); } } const next = MO.DAYGIFTS.find(g => g > n); text = `${X.count(n)}. ${next ? X.next(next - n, gear('day' + next)[lang()]) + '.' : X.all}${info.key === MO.dayKey() ? ' ' + X.wonMore : ''}`; } else text = X.lost; foot = won ? btn('x-daily', X.name, 'go') : btn('again', T.retry, 'go'); }
      else if (s.mode === 'trip') { const X = T.trip, t = MO.trip(info.id), last = info.leg + 1 >= t.legs.length, top = store.trip && store.trip.top || s.life0;
        if (won && !last) { const lives = Math.min(top, s.lives + MO.MEND); store.trip = { id: info.id, leg: info.leg + 1, lives, top }; title = X.won; text = `${X.leg(info.leg + 1, t.legs.length)}. ${X.lives(s.lives)}.${lives > s.lives ? ' ' + X.mend(lives - s.lives) : ''}`; foot = btn('x-leg', X.go(info.leg + 2), 'go'); }
        else { store.trip = null; if (won) { P.trips = { ...P.trips, [info.id]: 1 }; title = X.all; text = tname(info.id) + '.'; const q = gear(info.id); if (!FE.owns(P, q.id)) { FE.take(P, q.id); extra.push(T.gearNew(q[lang()])); } foot = btn('x-trips', X.name, 'go'); } else { text = `${X.leg(info.leg + 1, t.legs.length)}. ${X.over}`; foot = q2('x-trip', X.retry, 'go', `data-v="${info.id}"`); tip = c.advice(); } } }
      else { const X = T.own; text = won ? X.won : X.lost; foot = btn('again', T.retry, 'go'); tip = won ? '' : c.advice(); }
      extra.push(...c.feats()); store.game = null; c.keepProg(); c.snd(won ? 'win' : 'lose');
      open(`<div class="tv-fin"><div class="tv-say2"><h2>${title}</h2><p>${won ? '' : `${T.lostText(s.wave - 1, s.mode === 'trip' ? tname(info.id) : c.gameName(s))} `}${text}</p>${extra.map(q => `<p>${q}</p>`).join('')}${noPay()}${c.report(won)}${tip}</div><div class="tv-foot">${foot}<div class="tv-row">${s.mode === 'own' ? btn('x-own', T.own.name) : btn('x-modes', T.modesT)}${btn('menu', T.menu)}</div></div></div>`);
    }
    const again = () => { const s = c.game.s; if (s.mode === 'daily') c.launch(MO.daily(s.info.key)); else if (s.mode === 'trip') { if (store.trip && !s.over) goLeg(); else newTrip(s.info.id); } else if (s.mode === 'test') train(); else { const m = MO.decode(s.info.code); if (m) c.launch(MO.own(m)); } };
    const gameName = g => { const T = c.T; return g.mode === 'daily' ? T.day.name : g.mode === 'trip' ? `${tname(g.info.id)}, ${T.trip.leg(g.info.leg + 1, MO.trip(g.info.id).legs.length)}` : g.mode === 'test' ? vname('v_yard') : T.own.name; };

    function act(a, b) {
      const v = b && b.dataset.v, focus = q => { const e = menu.querySelector(q); if (e) e.focus({ preventScroll: true }); };
      if (a === 'x-modes') { c.news('modes'); showModes(); } else if (a === 'x-endless') showEndless(); else if (a === 'x-daily') showDaily(); else if (a === 'x-day') { showDaily(+v); focus(`[data-v="${v}"]`); } else if (a === 'x-dayplay') playDay(dayAt);
      else if (a === 'x-trips') showTrips(); else if (a === 'x-trip') setOut(v); else if (a === 'x-leg') c.play(null, goLeg, showTrips); else if (a === 'x-drop') setOut(v);
      else if (a === 'x-own') showOwn(); else if (a === 'x-make') showEditor(''); else if (a === 'x-paste') showPaste(); else if (a === 'x-run') runOwn(v); else if (a === 'x-edit') showEditor(v); else if (a === 'x-copy') copy(v, b); else if (a === 'x-del') c.ask(c.T.own.delT, c.T.own.delText, c.T.own.del, () => { MO.dropMap(c.P, v); c.keepProg(); showOwn(); }, showOwn);
      else if (a === 'x-tool') { ed.tool = v; menu.querySelectorAll('[data-a=x-tool]').forEach(q => q.setAttribute('aria-pressed', q.dataset.v === v)); drawEd(); tell(); } else if (a === 'x-edback') { if (ed.route.length > 2) ed.route.pop(); else ed.route = []; drawEd(); tell(); } else if (a === 'x-wipe') { ed = { ...blank(), old: ed.old, waves: ed.waves, tag: ed.tag, like: ed.like }; showEditor(); }
      else if (a === 'x-save') { if (keepMap()) tell(c.T.ed.saved); } else if (a === 'x-test') { const code = keepMap(); if (code) runOwn(code, () => showEditor()); }
      else if (a === 'x-codex') { c.news('codex'); showCodex(); } else if (a === 'x-village') showVillage(); else if (a === 'x-spot') { spot = v; me.to(v); if (far) { far = false; lensBtn(); } sheet(); } else if (a === 'x-far') { far = !far; lensBtn(); paint(); } else if (a === 'x-build') { if (FE.unlock(c.P, spot)) { c.keepProg(); c.snd('win', true); pop = [spot, 0]; showVillage(spot); focus('.tv-vsheet .go'); } } else if (a === 'x-enter') enter(spot);
      else if (a === 'x-tower') showTower(); else if (a === 'x-pupil') { pupil = v; showYard(); focus(`[data-v=${v}]`); } else if (a === 'x-train') train();
      else if (a === 'x-foe') { foe = v; const t = $('.tv-who').scrollTop; showSend(); $('.tv-who').scrollTop = t; focus(`[data-v=${v}]`); } else if (a === 'x-many') { many = +v; showSend(); } else if (a === 'x-send') { const boss = foe.startsWith('k_'); c.game.send(boss ? 'konge' : foe, boss ? 1 : many, boss ? foe.slice(2) : null, MO.yardPower(like)); c.close(); }
    }
    function copy(code, b) { const done = () => { b.textContent = c.T.own.copied; }, field = () => { const q = $('.tv-say'); q.innerHTML = '<output class="tv-code"></output>'; q.firstChild.textContent = code; q.scrollIntoView({ block: 'nearest' }); }; if (root.navigator.clipboard) root.navigator.clipboard.writeText(code).then(done, field); else field(); }
    // Det som er åpent på startskjermen. Ting åpnes litt etter litt, så en ny spiller ikke møter alt på én gang
    const quick = () => { const T = c.T, P = c.P, on = E.ON, started = P.earned > 0, dot = k => (store.news || {})[k] ? '' : 'can', one = (a, icon, t, k) => `<button type="button" data-a="${a}" class="${k ? dot(k) : ''}">${icon}<span>${t}</span></button>`; const l = [on.village && reach('village') && one('x-village', ICON.hut, T.short.village[sci() ? 1 : 0], 'village'), (on.bonus || on.daily) && reach('modes') && one('x-modes', ICON.flagged, T.short.modes, 'modes'), on.codex && started && one('x-codex', ICON.book, T.dex.name, 'codex'), on.feats && started && one('feats', c.ICON.cup, T.short.ach)].filter(Boolean); return l.length ? `<div class="tv-quick" style="--n:${l.length}">${l.join('')}</div>` : ''; };
    const opened = n => Object.keys(c.T.newOpen).filter(k => OPEN[k] === n && reach(k)).map(k => c.T.newOpen[k]); // det som åpnet seg da spilleren kom til brett n
    return { act, tick, resize, finish, again, gameName, quick, opened, showModes, showEndless, showVillage, showSend, vname, tname, ICON };
  }
  root.TowerScreens = TowerScreens;
})(self);
