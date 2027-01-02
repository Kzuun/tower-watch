/* Tower Watch – achievements og utstyr til heltene. Bare data og regning: ingen DOM, kan testes i Node.
   Achievements gir poeng, ikke medaljer. Utstyr er bare utseende og gjør ingen sterkere. */
(function (root, make) {
  const api = make(typeof module === 'object' && module.exports ? require('./engine.js') : root.TrollvaktEngine);
  if (typeof module === 'object' && module.exports) module.exports = api; else root.TowerFeats = api;
})(typeof self !== 'undefined' ? self : this, function (E) {
  const ids = E.MAPS.map(m => m.id), size = o => Object.keys(o || {}).length, builds = p => Object.keys(E.HEROES).map(id => id === 'kriger' ? p.hero : (p.heroes || {})[id]);
  const cleared = (p, n) => p.done.includes(ids[n - 1]) || E.openTo(p) >= n ? 1 : 0, round2 = p => ids.filter(id => p.done.includes(id + '#2')).length;
  const stars = p => ids.reduce((a, id) => a + ((p.stars || {})[id] || 0), 0), best = p => Math.max(1, ...builds(p).map(E.heroLevel)), nodes = p => Object.values(p.tech || {}).reduce((a, b) => a + b, 0);
  const every = E.treeSize, ch = p => Object.values(p.ch || {}).reduce((a, l) => a + l.length, 0);
  // [id, gruppe, poeng, mål, hvor langt spilleren er kommet (p: framgangen, n: tellerne), engelsk navn og tekst, norsk navn og tekst]
  const LIST = [
    ['watch', 'road', 5, 1, p => cleared(p, 1), 'First Watch', 'Clear level 1.', 'Første vakt', 'Klar brett 1.'],
    ['serious', 'road', 10, 1, p => cleared(p, 5), 'Getting Serious', 'Clear level 5.', 'Nå blir det alvor', 'Klar brett 5.'],
    ['line', 'road', 10, 1, p => cleared(p, 10), 'Holding the Line', 'Clear level 10.', 'Linjen holder', 'Klar brett 10.'],
    ['half', 'road', 25, 1, p => cleared(p, 25), 'Halfway There', 'Clear level 25.', 'Halvveis', 'Klar brett 25.'],
    ['noway', 'road', 40, 1, p => cleared(p, 40), 'No Way Back', 'Clear level 40.', 'Ingen vei tilbake', 'Klar brett 40.'],
    ['master', 'road', 75, 1, p => cleared(p, 50), 'Tower Master', 'Clear level 50.', 'Tårnmester', 'Klar brett 50.'],
    ['again', 'road', 25, 1, p => round2(p), 'Once More', 'Clear the first level in round two.', 'En gang til', 'Klar det første brettet i runde to.'],
    ['long', 'road', 150, 50, p => round2(p), 'The Long Watch', 'Clear every level in round two.', 'Den lange vakten', 'Klar alle brettene i runde to.'],
    ['travel', 'road', 15, 4, (p, n) => size(n.theme), 'Well Travelled', 'Win in all four worlds.', 'Vidt bereist', 'Vinn i alle fire verdener.'],
    ['wind', 'road', 10, 1, (p, n) => n.wind, 'Second Wind', 'Win a level you have lost before.', 'Ny giv', 'Vinn et brett du har tapt før.'],
    ['perfect', 'star', 5, 1, p => Object.values(p.stars || {}).some(k => k >= 3) ? 1 : 0, 'Perfect Defence', 'Get three stars on a level.', 'Perfekt forsvar', 'Få tre stjerner på et brett.'],
    ['star25', 'star', 15, 25, stars, 'Star Collector', 'Collect 25 stars.', 'Stjernesamler', 'Samle 25 stjerner.'],
    ['star75', 'star', 40, 75, stars, 'Star Hunter', 'Collect 75 stars.', 'Stjernejeger', 'Samle 75 stjerner.'],
    ['star150', 'star', 100, 150, stars, 'Every Last Star', 'Collect all 150 stars on levels 1 to 50.', 'Hver eneste stjerne', 'Samle alle 150 stjernene på brett 1 til 50.'],
    ['chal1', 'star', 10, 1, ch, 'Challenger', 'Complete your first challenge.', 'Utfordreren', 'Klar din første utfordring.'],
    ['chal25', 'star', 40, 25, ch, 'Glutton for Punishment', 'Complete 25 challenges.', 'Får aldri nok', 'Klar 25 utfordringer.'],
    ['allin', 'star', 50, 1, (p, n) => n.allin, 'All In', 'Win with every challenge switched on at once.', 'Alt eller ingenting', 'Vinn med alle utfordringene på samtidig.'],
    ['clean', 'star', 40, 1, (p, n) => n.clean, 'Untouched', 'Win level 25 or later without losing a life.', 'Urørt', 'Vinn brett 25 eller senere uten å miste et liv.'],
    ['kill1', 'fight', 10, 1000, (p, n) => n.kill, 'Thinning the Herd', 'Defeat 1,000 enemies.', 'Tynner rekkene', 'Slå 1000 fiender.'],
    ['kill2', 'fight', 25, 10000, (p, n) => n.kill, 'Wave Breaker', 'Defeat 10,000 enemies.', 'Bølgebryter', 'Slå 10 000 fiender.'],
    ['kill3', 'fight', 60, 50000, (p, n) => n.kill, 'One-Tower Army', 'Defeat 50,000 enemies.', 'En hel hær', 'Slå 50 000 fiender.'],
    ['boss1', 'fight', 5, 1, (p, n) => n.boss, 'Giant Slayer', 'Defeat your first boss.', 'Kjempedreper', 'Slå din første sjef.'],
    ['boss50', 'fight', 40, 50, (p, n) => n.boss, 'Boss Hunter', 'Defeat 50 bosses.', 'Sjefsjeger', 'Slå 50 sjefer.'],
    ['risk1', 'fight', 10, 1, (p, n) => n.hard, 'Risk Taker', 'Pick a hard card.', 'Tar en sjanse', 'Velg et vanskelig kort.'],
    ['risk50', 'fight', 40, 50, (p, n) => n.hard, 'Living Dangerously', 'Pick 50 hard cards.', 'Lever farlig', 'Velg 50 vanskelige kort.'],
    ['less', 'fight', 30, 1, (p, n) => n.few, 'Less Is More', 'Win a level after building four towers or fewer.', 'Mindre er mer', 'Vinn et brett der du bygger høyst fire tårn.'],
    ['build', 'craft', 10, 100, (p, n) => n.built, 'Builder', 'Build 100 towers.', 'Byggherre', 'Bygg 100 tårn.'],
    ['top', 'craft', 15, 1, (p, n) => n.top, 'Top of the Line', 'Upgrade a tower to the highest level, 6.', 'På topp', 'Oppgrader et tårn til høyeste nivå, 6.'],
    ['house', 'craft', 20, 1, (p, n) => n.house, 'Full House', 'Build all eight kinds of tower on one level.', 'Fullt hus', 'Bygg alle åtte tårntypene på ett brett.'],
    ['step', 'craft', 5, 1, nodes, 'First Step', 'Get your first upgrade.', 'Første steg', 'Skaff deg din første oppgradering.'],
    ['grow', 'craft', 30, 50, nodes, 'Growing Strong', 'Get 50 upgrades in the tree.', 'Vokser seg sterk', 'Skaff 50 oppgraderinger i treet.'],
    ['tree', 'craft', 100, every, nodes, 'The Whole Tree', 'Fill the whole upgrade tree.', 'Hele treet', 'Fyll hele oppgraderingstreet.'],
    ['spec', 'craft', 40, 16, (p, n) => size(n.spec), 'Specialist', 'Try every specialisation.', 'Spesialist', 'Prøv alle spesialiseringene.'],
    ['mono', 'craft', 30, 1, (p, n) => n.mono, 'One-Trick Pony', 'Win a level using only one kind of tower.', 'Kan bare ett triks', 'Vinn et brett med bare én tårntype.'],
    ['hero2', 'hero', 5, 2, best, 'Hero in the Making', 'Reach hero level 2.', 'En helt blir til', 'Nå heltenivå 2.'],
    ['hero15', 'hero', 75, 15, best, 'Living Legend', 'Reach hero level 15.', 'Levende legende', 'Nå heltenivå 15.'],
    ['party', 'hero', 30, 5, p => Object.keys(E.HEROES).filter(id => E.heroOpen(p, id)).length, 'Full Party', 'Unlock all five heroes.', 'Hele gjengen', 'Åpne alle fem heltene.'],
    ['team', 'hero', 40, 5, (p, n) => size(n.hero), 'Team Effort', 'Win a level with each of the heroes.', 'Lagarbeid', 'Vinn et brett med hver av heltene.'],
    ['hands', 'hero', 20, 1, (p, n) => n.hboss, 'Hands On', 'Let your hero strike down a boss.', 'Tar saken selv', 'La helten gi en sjef nådestøtet.'],
    ['ground', 'hero', 20, 50, (p, n) => n.dig, 'Groundskeeper', 'Clear 50 trees and rocks.', 'Gartneren', 'Rydd 50 trær og steiner.'],
    ['surge', 'hero', 30, 500, (p, n) => n.pow, 'Power Surge', 'Use powers 500 times.', 'Full kraft', 'Bruk krefter 500 ganger.'],
    ['five', 'hero', 150, 5, p => builds(p).filter(b => E.heroLevel(b) >= 15).length, 'Five Legends', 'Reach hero level 15 with all five heroes.', 'Fem legender', 'Nå heltenivå 15 med alle fem heltene.']
  ].map(([id, g, pts, goal, at, en, ent, no, not]) => ({ id, g, pts, goal, at, en: [en, ent], no: [no, not] }));
  const GROUPS = ['road', 'star', 'fight', 'craft', 'hero'], POINTS = LIST.reduce((a, q) => a + q.pts, 0);
  const fix = p => { const a = p.ach || (p.ach = {}); a.got = a.got || {}; a.n = a.n || {}; return a; };
  const count = (p, q) => Math.min(q.goal, Math.floor(q.at(p, fix(p).n) || 0)), has = (p, id) => !!fix(p).got[id];
  // Merker av det som er nådd, og svarer med de nye
  const check = p => { const a = fix(p), out = LIST.filter(q => !a.got[q.id] && count(p, q) >= q.goal); for (const q of out) a.got[q.id] = 1; return out; };
  // XP-en for det som er nådd, men ikke betalt ut ennå
  const cash = p => { const a = fix(p); a.xp = a.xp || {}; let n = 0; for (const q of LIST) if (a.got[q.id] && !a.xp[q.id]) { a.xp[q.id] = 1; n += q.pts; } return n; };
  const points = p => LIST.reduce((a, q) => a + (has(p, q.id) ? q.pts : 0), 0);
  const add = (p, k, by = 1) => { const n = fix(p).n; n[k] = (n[k] || 0) + by; }, mark = (p, k, v) => { const n = fix(p).n; (n[k] = n[k] || {})[v] = 1; };
  const more = (p, k, v) => { const n = fix(p).n, q = n[k] = n[k] || {}; q[v] = (q[v] || 0) + 1; }; // hvor mange av hver, til leksikonet og troférommet
  // Teller det som skjer i en kamp. e er en hendelse fra motoren.
  function event(p, e, s) {
    if (s.mode === 'test' || s.mode === 'own' || s.mode && (e.e === 'win' || e.e === 'lose')) return; // trening og egne brett teller ikke, og seirene i de andre modusene telles for seg
    if (e.e === 'undo') add(p, 'built', -1);
    else if (e.e === 'kill') { add(p, 'kill'); more(p, 'foe', e.type); if (e.type === 'konge' && !e.mini && e.boss) more(p, 'king', e.boss); if (e.type === 'konge' && !e.mini) { add(p, 'boss'); } if (e.type === 'konge' && ['hero', 'hit', 'men', 'sun'].includes(e.by)) add(p, 'hboss'); }
    else if (e.e === 'build') { if (e.made) { add(p, 'built'); if (Object.keys(s.made || {}).length >= 8) add(p, 'house'); } if (e.lv >= 5) add(p, 'top'); if (e.spec) mark(p, 'spec', e.spec); }
    else if (e.e === 'card' && e.hard) add(p, 'hard'); else if (e.e === 'dug') add(p, 'dig'); else if (e.e === 'used') add(p, 'pow');
    else if (e.e === 'lose') mark(p, 'lost', E.keyOf(s.map, s.round));
    else if (e.e === 'win') {
      const n = fix(p).n, made = Object.values(s.made || {}).reduce((a, b) => a + b, 0), lv = ids.indexOf(s.map) + 1, key = E.keyOf(s.map, s.round);
      mark(p, 'theme', s.theme); mark(p, 'hero', s.cls); if ((n.lost || {})[key]) add(p, 'wind'); if (Object.keys(E.CHALLENGES).every(c => s.ch.includes(c))) add(p, 'allin');
      if (lv && made) { if (made <= 4) add(p, 'few'); if (Object.keys(s.made).length === 1) add(p, 'mono'); } // spill fra før tellingen fantes har ikke made
      if (lv >= 25 && !s.lost && !Object.keys(s.leaks || {}).length) add(p, 'clean');
    }
  }
  // ---------- Utstyr ----------
  // slot: col (farge), hat, back (på ryggen) og trail (spor når helten går). won: det som gir den, ellers pris i medaljer.
  // won er et bonusbrett (b_), en ekspedisjon (x_) eller antall klarte dagens utfordringer (day7). need: bygningen som må stå i landsbyen først.
  const COLOURS = { red: ['#c8362c', '#84201a'], sea: ['#1f8f9c', '#125a66'], leaf: ['#4f9a3a', '#2f6422'], sun: ['#e9a820', '#a06c0c'], plum: ['#8a45b8', '#56267a'], snow: ['#eef2f6', '#a9b6c4'], coal: ['#34323c', '#1b1a21'], rose: ['#e8659a', '#a5386a'], bronze: ['#b87333', '#7a4518'], sky: ['#6fb9ee', '#3a7fb5'], mint: ['#5fd6a8', '#2b8f6c'], dusk: ['#5a4fcf', '#342b86'] };
  const GEAR = [
    ['c_red', 'col', 30, 'Crimson', 'Karmosin'], ['c_leaf', 'col', 30, 'Leaf green', 'Løvgrønn'], ['c_sea', 'col', 40, 'Sea blue', 'Havblå'], ['c_plum', 'col', 50, 'Plum', 'Plomme'], ['c_rose', 'col', 60, 'Rose', 'Rose'], ['c_snow', 'col', 80, 'Snow white', 'Snøhvit'], ['c_coal', 'col', 100, 'Coal black', 'Kullsvart'], ['c_sun', 'col', 150, 'Sun gold', 'Solgull'],
    ['h_feather', 'hat', 40, 'Long feather', 'Lang fjær'], ['h_party', 'hat', 50, 'Party hat', 'Festhatt'], ['h_flower', 'hat', 70, 'Flower crown', 'Blomsterkrans'], ['h_top', 'hat', 100, 'Top hat', 'Flosshatt'], ['h_horn', 'hat', 140, 'Great horns', 'Store horn'], ['h_halo', 'hat', 260, 'Halo', 'Glorie'],
    ['h_straw', 'hat', 'b_long', 'Wanderer’s hat', 'Vandrerhatt'], ['h_ant', 'hat', 'b_ants', 'Antennae', 'Følehorn'], ['h_laurel', 'hat', 'b_solo', 'Laurel wreath', 'Laurbærkrans'], ['h_king', 'hat', 'b_boss', 'King’s crown', 'Kongekrone'],
    ['b_flag', 'back', 80, 'Pennant', 'Vimpel'], ['b_sword', 'back', 120, 'Great sword', 'Storsverd'], ['b_wing', 'back', 240, 'Wings', 'Vinger'], ['b_shell', 'back', 'b_isle', 'Turtle shell', 'Skilpaddeskall'], ['b_lamp', 'back', 'b_dark', 'Night lantern', 'Nattlykt'],
    ['t_leaf', 'trail', 60, 'Leaves', 'Løv'], ['t_bubble', 'trail', 80, 'Bubbles', 'Bobler'], ['t_snow', 'trail', 110, 'Snowflakes', 'Snøfnugg'], ['t_star', 'trail', 180, 'Stars', 'Stjerner'], ['t_coin', 'trail', 'b_gold', 'Gold dust', 'Gullstøv'], ['t_rune', 'trail', 'b_maze', 'Runes', 'Runer'],
    // Versjon 27: smia, dagens utfordring og ekspedisjonene
    ['c_bronze', 'col', 60, 'Bronze', 'Bronse', 'v_forge'], ['c_sky', 'col', 60, 'Sky blue', 'Himmelblå', 'v_forge'], ['h_goggle', 'hat', 120, 'Smith’s goggles', 'Smedbriller', 'v_forge'], ['b_hammer', 'back', 160, 'War hammer', 'Krigshammer', 'v_forge'], ['t_spark', 'trail', 200, 'Sparks', 'Gnister', 'v_forge'],
    ['c_mint', 'col', 'day1', 'Mint', 'Mynte'], ['h_jest', 'hat', 'day3', 'Jester’s cap', 'Narrelue'], ['c_dusk', 'col', 'day7', 'Dusk violet', 'Skumringsfiolett'], ['h_wiz', 'hat', 'day14', 'Star wizard’s hat', 'Stjernehatt'], ['t_moon', 'trail', 'day30', 'Moons', 'Måner'],
    ['h_pith', 'hat', 'x_coast', 'Explorer’s helmet', 'Tropehjelm'], ['b_pack', 'back', 'x_giants', 'Travel pack', 'Ryggsekk'], ['b_banner', 'back', 'x_night', 'Great banner', 'Storfane']
  ].map(([id, slot, price, en, no, need]) => ({ need, id, slot, price: typeof price === 'number' ? price : 0, won: typeof price === 'string' ? price : null, en, no }));
  const SLOTS = ['col', 'hat', 'back', 'trail'], owns = (p, id) => (p.own || []).includes(id), gift = map => GEAR.find(q => q.won === map);
  const take = (p, id) => { if (!owns(p, id)) p.own = [...(p.own || []), id]; };
  // ---------- Landsbyen ----------
  // Bygninger og pynt, kjøpt med medaljer. De står i p.own sammen med utstyret. Ingen av dem gjør noen sterkere, og ingenting tar tid å bygge.
  // work: bygninger man kan gå inn i. Alt spilleren hadde før, kan fortsatt nås uten dem. Stedene står i village.js
  const VILLAGE = [
    { id: 'v_fire', price: 30 }, { id: 'v_forge', price: 80, work: 1 }, { id: 'v_yard', price: 120, work: 1 }, { id: 'v_hall', price: 160, work: 1 }, { id: 'v_tower', price: 200, work: 1 },
    { id: 'v_flags', price: 60 }, { id: 'v_garden', price: 100 }, { id: 'v_folk', price: 150 }, { id: 'v_wall', price: 300 }, { id: 'v_statue', price: 500 }
  ];
  function unlock(p, id) { const q = GEAR.find(q => q.id === id) || E.BONUS.find(m => m.id === id) || VILLAGE.find(v => v.id === id); if (!q || !q.price || q.need && !owns(p, q.need) || owns(p, id) || p.gems < q.price || q.open && !reached(p, q)) return false; p.gems -= q.price; take(p, id); return true; }
  const reached = (p, m) => E.openTo(p) + 1 >= m.open;
  const lookOf = (p, hero) => { const l = (p.look || {})[hero] || {}, out = {}; for (const k of SLOTS) if (l[k] && owns(p, l[k])) out[k] = l[k]; return out; };
  function wear(p, hero, id) { const q = GEAR.find(q => q.id === id); if (!q || !owns(p, id)) return false; const l = { ...((p.look || {})[hero] || {}) }; if (l[q.slot] === id) delete l[q.slot]; else l[q.slot] = id; p.look = { ...p.look, [hero]: l }; return true; }
  return { VILLAGE, LIST, GROUPS, POINTS, fix, count, has, check, cash, points, event, GEAR, SLOTS, COLOURS, owns, gift, take, unlock, reached, lookOf, wear };
});
