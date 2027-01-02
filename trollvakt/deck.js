/* Towerheim – tårnene: valget før runden, siden med alle tårnene og oppgraderingene til de nye, og barnemodus.
   Får det den trenger fra view.js, på samme måte som screens.js. Alle knappene her begynner med d-. */
(function (root) {
  root.TowerDeck = function (c) {
    const E = root.TrollvaktEngine, MO = root.TowerModes, $ = c.$, P = () => c.P, store = c.store, menu = c.menu;
    let back = null, map = '', list = [], look = null, tower = 'hagl', skill = 'd';
    const moodOf = id => { const m = E.mapOf(id); return m && m.mood || id; };
    const foesOn = id => { const m = E.MOOD[moodOf(id)]; return m ? [...new Set(m.list.flatMap(q => q.split(' ').map(p => p.split(':')[0])))] : []; };
    const fits = id => E.goodFor(moodOf(id)).filter(t => E.towerOpen(P(), t)).slice(0, 7);
    const own = () => E.towersOf(P()), slots = () => E.slotsOf(P()), deck = id => E.deckOf(P(), moodOf(id)), choose = () => own().length > slots();
    const draw = () => menu.querySelectorAll('s[data-f]').forEach(q => q.replaceWith(c.pic(q.dataset.f)));
    // ---------- raden på startskjermen ----------
    const row = (id, from = '') => `<button type="button" class="tv-deckrow" data-a="d-deck" data-m="${id}" data-from="${from}"><span>${c.T.towersHere}<b>${c.T.edit}</b></span><i>${deck(id).map(t => `<s data-f="${t}"></s>`).join('')}</i></button>`;
    // ---------- valget ----------
    function showDeck(id, go) { map = id; if (go) back = go; list = deck(id); look = null; page(); }
    function page(focus) {
      const T = c.T, N = c.N, n = slots(), good = fits(map), next = [15, 30].find(l => E.openTo(P()) + 1 < l), was = $('.tv-roll') ? $('.tv-roll').scrollTop : 0, t = look;
      c.open(`<div class="tv-top"><h2>${T.deckT}</h2><span class="num">${T.deckN(list.length, n)}</span></div>
        <div class="tv-roll"><p>${T.deckText(n)}</p><div class="tv-come"><b>${T.foesHere}</b><div>${foesOn(map).map(f => `<canvas width="88" height="88" data-foe="${f}" role="img" aria-label="${N.f[f][1]}"></canvas>`).join('')}</div></div>
        <div class="tv-pickers">${own().map(t => `<button type="button" data-a="d-pick" data-v="${t}" aria-pressed="${list.includes(t)}" class="${t === look ? 'look' : ''}"><s data-f="${t}"></s><span>${N.t[t]}</span><b>${E.TOWERS[t].cost}</b>${good.includes(t) ? `<i title="${T.fitsHere}">${c.ICON.star}</i>` : ''}</button>`).join('')}</div>
        <p class="tv-legend">${c.ICON.star}${T.fitsHere}${next ? ` · ${T.deckMore(next)}` : ''}</p></div>
        <div class="tv-sheet"><div class="tv-node" aria-live="polite">${t ? `<strong>${N.t[t]}</strong><p>${c.R[t].d}</p>` : `<p>${P().deck ? T.deckText(n) : T.autoDeck}</p>`}</div><div class="tv-row"><button type="button" data-a="d-suggest">${T.suggest}</button><button type="button" class="go" data-a="d-done" ${list.length ? '' : 'disabled'}>${T.done}</button></div></div>`);
      menu.firstChild.classList.add('tv-list', 'tv-deck'); $('.tv-roll').scrollTop = was; draw(); menu.querySelectorAll('[data-foe]').forEach(q => c.ink(q, d => c.face(d, q.dataset.foe)));
      const f = focus && $(`[data-v=${focus}]`); if (f) f.focus({ preventScroll: true });
    }
    // ---------- alle tårnene, og oppgraderingene til de nye ----------
    const can = id => { const k = E.EXTRA[id], cost = E.techCost(P().tech, id); return E.towerOpen(P(), k.of) && cost && cost <= P().gems && E.techOpen(P().tech, id); };
    const canAny = () => Object.keys(E.EXTRA).some(can);
    function showTowers(id) {
      if (!E.TOWERS[id]) { const [t, q] = (id || '').split('_'); if (E.TOWERS[t]) { tower = t; skill = q || 'd'; } } else { tower = id; skill = 'd'; }
      const T = c.T, N = c.N, all = Object.keys(E.TOWERS), mine = own(), was = $('.tv-pickers') ? $('.tv-roll').scrollTop : 0;
      c.open(`<div class="tv-top">${c.tabs('towers')}<span class="num tv-gems" title="${T.gems}">${c.ICON.medal}${P().gems}</span></div>
        <div class="tv-roll"><p>${T.towerN(mine.length, all.length)}</p><div class="tv-pickers">${all.map(t => { const on = mine.includes(t), up = on && E.MORE[t] && ['d', 'r', 's', 'a', 'b'].some(q => can(t + '_' + q)); return `<button type="button" data-a="d-tower" data-v="${t}" aria-pressed="${t === tower}" class="${on ? '' : 'shut'}${up ? ' can' : ''}" aria-label="${N.t[t]}${on ? '' : ', ' + (E.MORE[t] ? T.towerAt(E.MORE[t].open) : T.inTreeShut)}"><s data-f="${t}"></s><span>${N.t[t]}</span>${on ? '' : `<b>${c.ICON.lock}${E.MORE[t] ? E.MORE[t].open : ''}</b>`}</button>`; }).join('')}</div></div><div class="tv-sheet"></div>`);
      menu.firstChild.classList.add('tv-list', 'tv-deck'); $('.tv-roll').scrollTop = was; draw(); sheet(); if (!was) { const q = $(`[data-v=${tower}]`); if (q && q.offsetTop > 200) q.scrollIntoView({ block: 'center' }); }
    }
    function sheet(focus) {
      const T = c.T, N = c.N, t = tower, r = c.R[t], on = E.towerOpen(P(), t), extra = !!E.MORE[t], id = t + '_' + skill, n = P().tech[id] || 0;
      const head = `<strong>${N.t[t]}</strong><span>${E.TOWERS[t].cost} ${c.ICON.coin}</span><p>${r.d}</p>`, spec = `<p class="tv-rule">${T.spec}: <b>${r.a[0]}</b> (${r.a[1]}), <b>${r.b[0]}</b> (${r.b[1]}).</p>`;
      let foot;
      if (!on) foot = `<p class="tv-rule">${extra ? T.towerAt(E.MORE[t].open) : T.inTreeShut}.</p>`;
      else if (!extra) foot = `<p class="tv-rule">${T.inTree}</p>`; else foot = '';
      let ups = '', buy = '';
      if (on && extra) {
        const q = E.EXTRA[id], cost = E.techCost(P().tech, id), free = E.techOpen(P().tech, id), w = c.words(id), max = q.cost.length, name = k => c.words(t + '_' + k)[0];
        ups = `<div class="tv-five5" role="group" aria-label="${T.towerUp}">${['d', 'r', 's', 'a', 'b'].map(k => { const h = P().tech[t + '_' + k] || 0, m = E.EXTRA[t + '_' + k].cost.length; return `<button type="button" data-a="d-skill" data-v="${k}" aria-pressed="${k === skill}" aria-label="${name(k)}, ${T.rank(h, m)}" class="${can(t + '_' + k) ? 'can' : h >= m ? 'full' : E.techOpen(P().tech, t + '_' + k) ? '' : 'shut'}"><svg viewBox="0 0 24 24">${c.glyph(t + '_' + k)}</svg><b>${h}/${m}</b></button>`; }).join('')}</div>
          <p class="tv-up5"><b>${w[0]}</b> ${n && cost ? `${w[1](n)} → ${w[1](n + 1)}` : w[1](Math.max(1, n))}${free ? '' : ` <i>${T.needs(c.words(q.need[0])[0])}</i>`}</p>`;
        buy = `<button type="button" class="go" data-a="d-buy" ${cost && free && cost <= P().gems ? '' : 'disabled'}>${!cost ? T.owned : !free ? T.shut : `${T.buy}<small>${c.ICON.medal} ${cost}</small>`}</button>`;
      } else if (!extra) buy = `<button type="button" class="go" data-a="advice" data-n="${E.TECH[t] ? t : t + '_g'}">${T.toTree}</button>`;
      $('.tv-sheet').innerHTML = `<div class="tv-node" aria-live="polite">${head}${ups || spec}${foot}</div><div class="tv-row">${c.backBtn()}${buy}</div>`;
      const f = focus && $(focus); if (f && !f.disabled) f.focus({ preventScroll: true });
    }
    // ---------- barnemodus ----------
    const KIDS = ['kriger', 'skytter'], kid = () => !!store.kid && E.ON.kids !== false, kidHero = () => KIDS.includes(store.kidHero) ? store.kidHero : 'kriger';
    // Det barna får utdelt: fem enkle tårn som passer på brettet, og oppgraderinger og helt som følger hvor langt brettet ligger
    const EASY = ['bue', 'stein', 'frost', 'ild', 'snipe', 'lyn', 'hagl', 'bumer', 'brakke', 'luft'];
    const kidDeck = id => E.suggest(moodOf(id), EASY, 5);
    const kidSet = id => { const i = Math.max(0, E.MAPS.findIndex(m => m.id === id)); return { kid: 1, deck: kidDeck(id), slots: 5, tech: MO.kit(MO.kidPurse(i)), hero: MO.kidHero(i), cls: kidHero(), diff: 'kid' }; };
    function kidRow() {
      const T = c.T; return `<div class="tv-kid" role="group" aria-label="${T.kidHero}"><p>${T.kidHero}</p>${KIDS.map(h => `<button type="button" data-a="d-kidhero" data-v="${h}" aria-pressed="${h === kidHero()}"><canvas width="180" height="180" data-hero="${h}"></canvas><span>${c.hname(h, 1)}</span></button>`).join('')}</div>`;
    }
    const kidToggle = () => kid() ? `<button type="button" class="tv-kidoff" data-a="d-kidoff">${c.ICON.star}<span><b>${c.T.kidOn}</b>${c.T.kidText}</span><em>${c.T.kidOff}</em></button>` : `<button type="button" class="tv-kidoff" data-a="d-kid">${c.ICON.star}<span><b>${c.T.kid}</b>${c.T.kidText}</span></button>`;
    const kidArt = () => menu.querySelectorAll('[data-hero]').forEach(q => c.ink(q, d => c.face(d, 'hero', q.dataset.hero)));

    function act(a, b) {
      const v = b.dataset.v, T = c.T;
      if (a === 'd-deck') showDeck(b.dataset.m, c.backs[b.dataset.from] || (c.game && !c.demo && c.game.s.over && (() => c.start(c.game.s.map))) || c.showStart);
      else if (a === 'd-pick') { look = v; if (list.includes(v)) list = list.filter(t => t !== v); else if (list.length < slots()) list.push(v); else c.tell(T.deckFull(slots())); page(v); }
      else if (a === 'd-suggest') { list = E.suggest(moodOf(map), own(), slots()); look = null; page(); }
      else if (a === 'd-done') {
        if (!list.some(t => !['horn', 'utkikk', 'gruve', 'merke', 'vind'].includes(t))) { c.tell(T.deckMin); return; }
        const same = E.suggest(moodOf(map), own(), slots()); if (list.length === same.length && same.every(t => list.includes(t))) delete P().deck; else P().deck = Object.keys(E.TOWERS).filter(t => list.includes(t)); // det samme som forslaget: fortsett å velge selv på hvert brett
        c.keepProg(); (back || c.showStart)();
      }
      else if (a === 'd-towers') showTowers(tower);
      else if (a === 'd-tower') { tower = v; skill = 'd'; menu.querySelectorAll('.tv-pickers button').forEach(q => q.setAttribute('aria-pressed', q.dataset.v === v)); sheet(); }
      else if (a === 'd-skill') { skill = v; sheet(`[data-a=d-skill][data-v=${v}]`); }
      else if (a === 'd-buy') { const id = tower + '_' + skill, cost = E.techCost(P().tech, id); if (can(id)) { P().gems -= cost; P().tech[id] = (P().tech[id] || 0) + 1; c.feats(); c.keepProg(); c.snd('build', true); $('.tv-top .tv-gems').innerHTML = c.ICON.medal + P().gems; sheet('[data-a=d-buy]'); } }
      else if (a === 'd-kid') { store.kid = 1; c.keep(); c.snd('level', true); c.showStart(); }
      else if (a === 'd-kidoff') c.ask(T.kidOffT, T.kidOffText, T.kidOff, () => { store.kid = 0; c.keep(); c.showStart(); }, c.showStart);
      else if (a === 'd-kidhero') { store.kidHero = v; c.keep(); menu.querySelectorAll('[data-a=d-kidhero]').forEach(q => q.setAttribute('aria-pressed', q.dataset.v === v)); }
    }
    return { act, row, choose, deck, slots, own, showDeck, showTowers, canAny, kid, kidRow, kidToggle, kidArt, kidSet, kidHero, kidDeck };
  };
})(self);
