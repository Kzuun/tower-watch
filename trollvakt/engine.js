/* Towerheim – spillmotor. Ingen DOM, ingen avhengigheter. All tilstand er ren JSON (game.s),
   så den kan lagres, testes i Node og brukes i en hvilken som helst app.
   Posisjoner er i ruter: rute (3,4) har sentrum i x=3, y=4. */
(function (root, make) {
  const api = make();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TrollvaktEngine = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const COLS = 9, ROWS = 12, STEP = 1 / 60, SUN_NEED = 45, SUN_TIME = 4;

  // ---------- Deler som kan slås av hver for seg ----------
  // En app kan slå av deler med mount-valget features, for eksempel { hero: false, cards: false }.
  const ON = {
    waves: true,      // egne bølger for hvert brett (av: de samme bølgene overalt)
    foes: true,       // lege, dele, skjold, skygge og grave (av: byttes ut med vanlige fiender)
    bosses: true,     // sjefer som tilkaller, lammer tårn eller løper
    hero: true,       // helten som flyttes med et trykk
    match: true,      // rett tårn mot rett fiende betyr mer (GOOD)
    crowd: true,      // større og lengre bølger, der hver fiende gir mindre
    heroes: true,     // fem helter å velge mellom, med hver sin XP
    kits: true,       // hver helt har sine egne krefter (av: soldater, nedslag og stans for alle)
    glory: true,      // nivåer uten tak når helten er ferdig trent
    path: true,       // varige oppgraderinger av helten, med talenter
    dig: true,        // helten kan fjerne trær og steiner og få gull for det
    powers: true,     // soldater og nedslag
    plan: true,       // bygging mens spillet står på pause (brukes av view.js)
    stars: true,      // 1 til 3 stjerner per brett
    challenges: true, // frivillige utfordringer på fullførte brett
    cards: true,      // ett av tre kort hver femte bølge
    links: true,      // strømtårn som står nær hverandre, lenker seg sammen
    pools: true,      // bremsetårnet lager felt på bakken (av: treffer fiendene direkte)
    kings: true,      // ni slags sjefer (av: de fire første)
    bonus: true,      // bonusbrettene
    feats: true,      // achievements (brukes av view.js)
    levels: true,     // lett, normal og vanskelig (DIFF)
    daily: true,      // dagens utfordring (de fire neste brukes av screens.js, dataene ligger i modes.js)
    trips: true,      // ekspedisjoner
    editor: true,     // egne brett med kode
    codex: true,      // leksikonet
    village: true,    // heltelandsbyen
    kids: true,       // barnemodus (deck.js)
    info: true,       // fiendeinfo og forklaring etter tap (brukes av view.js)
    // Resten er bare utseende
    grow: true,       // tårn som ser annerledes ut på nivå 3, 5 og for hver spesialisering
    juice: true,      // blink og rykk ved treff, dødsanimasjoner, ekstra for sjefer
    moods: true,      // morgen, kveld, natt, tåke, regn og snø på brettene
    spread: true,     // fiendene går litt spredt på veien
    alive: true       // bølger, vind, røyk og skyer i tegneseriestilen
  };

  // ---------- Tall som er greie å justere ----------
  // Rollene er de samme i alle temaer. Navn og tekst ligger i text.js.
  const TOWERS = {
    bue:   { cost: 50,  range: 2.6, rate: 1.6,  dmg: 9,  air: true,  ground: true, speed: 11 },
    stein: { cost: 90,  range: 2.9, rate: 0.5,  dmg: 27, air: false, ground: true, speed: 5.5, splash: 0.95 },
    frost: { cost: 70,  range: 2.1, rate: 0.95, dmg: 5,  air: false, ground: true, speed: 8, splash: 0.75, slow: 0.5, slowT: 1.7 },
    gift:  { cost: 80,  range: 2.3, rate: 0.8,  dmg: 9,  air: true,  ground: true, speed: 7, dot: 4 },
    lyn:   { cost: 140, range: 2.4, rate: 0.8,  dmg: 21, air: true,  ground: true, chain: 3, pierce: true },
    snipe: { cost: 120, range: 4.4, rate: 0.4,  dmg: 48, air: true,  ground: true, speed: 20 },
    ild:   { cost: 110, range: 1.5, rate: 1.5,  dmg: 10, air: false, ground: true, pulse: true },
    horn:  { cost: 100, range: 1.6, rate: 0,    dmg: 0,  boost: 0.2 },
    // Tårnene fra 1.0. open i MORE sier hvilket brett som må være slått for å få dem
    hagl:   { cost: 85,  range: 1.85, rate: 0.9, dmg: 20, air: true,  ground: true, cone: 0.55 },                       // kjegle, mest skade på kort hold
    bumer:  { cost: 95,  range: 2.7, rate: 0.5,  dmg: 17, air: true,  ground: true, blades: 1 },                        // treffer alle på vei ut og tilbake
    bryt:   { cost: 110, range: 2.3, rate: 0.7,  dmg: 24, air: false, ground: true, speed: 10, crack: 0.6, strip: 3, big: 1.4 },  // bryter skjold og rustning
    luft:   { cost: 90,  range: 3.6, rate: 0.8,  dmg: 19, air: true,  ground: false, speed: 12, splash: 1 },            // bare flygende
    garn:   { cost: 95,  range: 2.4, rate: 0.32, dmg: 6,  air: true,  ground: true, speed: 7, net: 3, hold: 1.5 },      // holder noen få fast
    brakke: { cost: 105, range: 1.7, rate: 1,    dmg: 9,  ground: true, guards: 2, hp: 90, near: true },                // vakter som sperrer veien
    vind:   { cost: 110, range: 2.2, rate: 0.26, dmg: 4,  air: true,  ground: true, gust: 1.1, pierce: true },          // blåser en gruppe bakover
    utkikk: { cost: 85,  range: 1.8, rate: 0,    dmg: 0,  see: 0.14, near: true },                                      // lengre rekkevidde for naboene
    mine:   { cost: 90,  range: 1.9, rate: 0.3,  dmg: 20, air: false, ground: true, splash: 0.75, mines: 4 },            // legger feller på veien
    strale: { cost: 130, range: 2.7, rate: 5,    dmg: 3, air: true, ground: true, pierce: true, heat: 3, beams: 1 },  // mer skade jo lenger den treffer samme fiende
    gruve:  { cost: 120, range: 1.5, rate: 0,    dmg: 0,  income: 14, near: true },                                     // gull etter hver bølge
    merke:  { cost: 95,  range: 3,   rate: 0.5,  dmg: 0,  air: true,  ground: true, mark: 0.25, marks: 1, markT: 4 },   // fienden tar mer skade fra alle tårn
    artil:  { cost: 160, range: 6.5, rate: 0.2,  dmg: 62, air: false, ground: true, speed: 6.5, splash: 1.2, min: 2 },  // nesten hele brettet, men ikke på nært hold
    jeger:  { cost: 90,  range: 2.8, rate: 1.3,  dmg: 17, air: true,  ground: true, speed: 13, bounty: 0.35 },          // ekstra gull for dem den feller
    sjel:   { cost: 125, range: 2.4, rate: 0.9,  dmg: 19, air: true,  ground: true, speed: 9, pierce: true, soul: 0.02, souls: 150 }, // vokser for hver fiende som faller i nærheten
    kjempe: { cost: 450, range: 5,   rate: 0.1,  dmg: 380, air: true, ground: true, pierce: true, splash: 1.7, slam: 0.55 } // ett enormt slag, bare ett per runde
  };
  // open: brettet som må være slått. s, a og b er hva de tre særnodene i oppgraderingene gjør per poeng. aid: tårn som ikke gjør skade selv, så d styrker virkningen
  const MORE = {
    hagl:   { open: 3,  s: (q, n) => { q.range *= 1 + 0.07 * n; }, a: (q, n) => { q.cone += 0.12 * n; }, b: (q, n) => { q.shove += 0.12 * n; } },
    bumer:  { open: 5,  s: (q, n) => { q.range *= 1 + 0.06 * n; }, a: (q, n) => { q.dmg *= 1 + 0.1 * n; }, b: (q, n) => { q.range *= 1 + 0.08 * n; } },
    bryt:   { open: 8,  s: (q, n) => { q.strip += n; }, a: (q, n) => { q.splash *= 1 + 0.12 * n; }, b: (q, n) => { q.big += 0.2 * n; } },
    luft:   { open: 10, s: (q, n) => { q.range *= 1 + 0.06 * n; }, a: (q, n) => { q.splash *= 1 + 0.1 * n; }, b: (q, n) => { q.down += n; } },
    garn:   { open: 12, s: (q, n) => { q.hold += 0.2 * n; }, a: (q, n) => { q.net += n; }, b: (q, n) => { q.sting *= 1 + 0.2 * n; } },
    brakke: { open: 15, s: (q, n) => { q.hp *= 1 + 0.15 * n; }, a: (q, n) => { q.back -= n; }, b: (q, n) => { q.hp *= 1 + 0.15 * n; } },
    vind:   { open: 18, s: (q, n) => { q.range *= 1 + 0.06 * n; }, a: (q, n) => { q.gust += 0.15 * n; }, b: (q, n) => { q.lift += 0.25 * n; } },
    utkikk: { open: 20, aid: 1, s: (q, n) => { q.range += 0.15 * n; }, a: (q, n) => { q.range += 0.15 * n; }, b: (q, n) => { q.keen += n; } },
    mine:   { open: 23, s: (q, n) => { q.splash *= 1 + 0.08 * n; }, a: (q, n) => { q.mines += n; }, b: (q, n) => { q.dmg *= 1 + 0.12 * n; } },
    strale: { open: 26, s: (q, n) => { q.range *= 1 + 0.06 * n; }, a: (q, n) => { q.dmg *= 1 + 0.1 * n; }, b: (q, n) => { q.heat += 0.5 * n; } },
    gruve:  { open: 28, aid: 1, s: (q, n) => { q.income += 4 * n; }, a: (q, n) => { q.income *= 1 + 0.1 * n; }, b: (q, n) => { q.cheap += 0.03 * n; } },
    merke:  { open: 31, aid: 1, s: (q, n) => { q.markT += n; }, a: (q, n) => { q.marks += n; }, b: (q, n) => { q.mark += 0.05 * n; } },
    artil:  { open: 34, s: (q, n) => { q.splash *= 1 + 0.07 * n; }, a: (q, n) => { q.dmg *= 1 + 0.1 * n; }, b: (q, n) => { q.stun += 0.2 * n; } },
    jeger:  { open: 37, s: (q, n) => { q.range *= 1 + 0.07 * n; }, a: (q, n) => { q.bounty += 0.15 * n; }, b: (q, n) => { q.end += 0.04 * n; } },
    sjel:   { open: 41, s: (q, n) => { q.souls += 20 * n; }, a: (q, n) => { q.soul += 0.003 * n; }, b: (q, n) => { q.share += 0.08 * n; } },
    kjempe: { open: 45, s: (q, n) => { q.range *= 1 + 0.07 * n; }, a: (q, n) => { q.splash *= 1 + 0.1 * n; }, b: (q, n) => { q.rate *= 1 + 0.07 * n; } }
  };
  const FIRST = Object.keys(TOWERS).filter(t => !MORE[t]), IDLE = ['horn', 'utkikk', 'gruve', 'brakke', 'mine']; // IDLE: skyter ikke selv
  const SLOTS = [[30, 8], [15, 7], [1, 6]], WEIGHT = { konge: 0.12, berg: 0.45 }; // tårnplasser fra hvert brett, og hvor langt tunge fiender lar seg skyve
  // Nivå 4 krever at spilleren velger spesialisering a eller b, og valget varer ut spillet.
  const SPEC_LV = 3, ELEMENTS = ['frost', 'gift', 'lyn', 'ild'];
  const SPECS = {
    bue:   { a: s => { s.multi = 3; s.dmg *= 0.6; },         b: s => { s.pierce = true; s.dmg *= 1.35; } },
    stein: { a: s => { s.splash *= 1.45; },                  b: s => { s.stun = 0.6; } },
    frost: { a: s => { s.slow = 0.3; s.slowT = 2.4; },       b: s => { s.dmg *= 3.5; } },
    gift:  { a: s => { s.splash = 0.9; },                    b: s => { s.dmg *= 1.2; s.acid = true; } },
    lyn:   { a: s => { s.chain += 3; },                      b: s => { s.dmg *= 1.5; } },
    snipe: { a: s => { s.big = 1.8; },                       b: s => { s.rate *= 1.5; } },
    ild:   { a: s => { s.range += 0.6; },                    b: s => { s.dmg *= 1.45; } },
    horn:  { a: s => { s.haste = 0.2; },                     b: s => { s.income = 14; } },
    hagl:   { a: s => { s.cone = 1; },                       b: s => { s.shove = 0.35; } },
    bumer:  { a: s => { s.blades = 2; s.dmg *= 0.7; },       b: s => { s.range += 1; s.dmg *= 1.15; } },
    bryt:   { a: s => { s.splash = 0.8; },                   b: s => { s.big = 2.2; } },
    luft:   { a: s => { s.splash *= 1.45; },                 b: s => { s.down = 3; } },
    garn:   { a: s => { s.net += 3; },                       b: s => { s.sting = 1.2; } },
    brakke: { a: s => { s.guards = 3; s.back = 7; },         b: s => { s.guards = 1; s.hp *= 3; s.dmg *= 2.4; s.grip = 4; } },
    vind:   { a: s => { s.gust += 0.6; },                    b: s => { s.lift = 2; } },
    utkikk: { a: s => { s.range += 0.6; s.see += 0.06; },    b: s => { s.keen = 8; } },
    mine:   { a: s => { s.mines += 4; s.rate *= 1.35; },     b: s => { s.splash *= 1.4; s.dmg *= 1.3; } },
    strale: { a: s => { s.beams = 2; s.dmg *= 0.75; },       b: s => { s.heat = 5; } },
    gruve:  { a: s => { s.income *= 1.5; },                  b: s => { s.cheap = 0.12; } },
    merke:  { a: s => { s.marks = 3; },                      b: s => { s.mark += 0.25; } },
    artil:  { a: s => { s.shells = 3; s.dmg *= 0.45; s.splash *= 0.8; }, b: s => { s.stun = 0.9; } },
    jeger:  { a: s => { s.bounty += 0.45; },                 b: s => { s.end = 0.15; } },
    sjel:   { a: s => { s.soul *= 1.6; },                    b: s => { s.share = 0.25; } },
    kjempe: { a: s => { s.splash *= 1.35; },                 b: s => { s.rate *= 1.45; } }
  };
  const LEVELS = [ { dmg: 1, cost: 0 }, { dmg: 1.85, cost: 0.8 }, { dmg: 3.1, cost: 1.2 }, { dmg: 4.8, cost: 1.7 }, { dmg: 7.4, cost: 2.5 }, { dmg: 11.2, cost: 3.6 }, { dmg: 17.5, cost: 7 } ]; // det siste nivået er for det ene legendariske tårnet (crown)
  const FOES = {
    smaa:  { hp: 32,  speed: 1.0,  gold: 5,  armor: 0, hurt: 1, size: 0.30 },
    varg:  { hp: 24,  speed: 1.85, gold: 5,  armor: 0, hurt: 1, size: 0.30 },
    ravn:  { hp: 22.5, speed: 0.68, gold: 6,  armor: 0, hurt: 1, size: 0.28, air: true },
    berg:  { hp: 115, speed: 0.65, gold: 12, armor: 5, hurt: 2, size: 0.42 },
    konge: { hp: 1000, speed: 0.48, gold: 120, armor: 5, hurt: 10, size: 0.62 },
    lege:  { hp: 60,  speed: 0.8,  gold: 12, armor: 0, hurt: 1, size: 0.30 },              // helbreder andre i nærheten
    dele:  { hp: 90,  speed: 0.72, gold: 8,  armor: 0, hurt: 2, size: 0.40 },              // blir til to små
    unge:  { hp: 22,  speed: 1.3,  gold: 2,  armor: 0, hurt: 1, size: 0.22 },              // det «dele» blir til
    skjold:{ hp: 58,  speed: 0.85, gold: 11, armor: 2, hurt: 1, size: 0.34 },              // skjoldet stopper de første treffene
    skygge:{ hp: 42,  speed: 1.05, gold: 10, armor: 0, hurt: 1, size: 0.30 },              // synes bare på kort hold
    grave: { hp: 62,  speed: 0.95, gold: 10, armor: 2, hurt: 1, size: 0.32 }               // graver seg forbi tårn
  };
  // Tårnene som virker godt mot hver fiende gjør mer skade på den. De harde fiendene (TOUGH) tar mindre skade av de andre tårnene.
  // Rekkefølgen betyr noe: de åtte første tårnene står først, og view.js viser så mange det er plass til.
  const GOOD = { smaa: ['stein', 'ild', 'hagl', 'bumer', 'artil'], varg: ['frost', 'ild', 'garn', 'brakke', 'vind'], ravn: ['bue', 'snipe', 'luft'], berg: ['gift', 'lyn', 'bryt', 'strale', 'kjempe'], lege: ['bue', 'snipe', 'jeger', 'strale'], konge: ['snipe', 'gift', 'lyn', 'strale', 'kjempe'], dele: ['stein', 'ild', 'bumer', 'artil'], unge: ['stein', 'ild', 'hagl', 'bumer'], skjold: ['bue', 'gift', 'bryt', 'hagl'], skygge: ['frost', 'lyn', 'garn', 'jeger'], grave: ['frost', 'gift', 'mine', 'brakke'] };
  const TOUGH = ['berg', 'konge', 'skjold', 'dele', 'grave'], MATCH = { good: 1.5, bad: 0.6 };
  const matchOf = (tower, foe) => !ON.match || !TOWERS[tower] || !GOOD[foe] || tower === 'sjel' ? 1 : GOOD[foe].includes(tower) ? MATCH.good : TOUGH.includes(foe) ? MATCH.bad : 1;
  const HEAL_R = 1.5, SEE_R = 1.5, SHIELD_HITS = 6, DIG = { cycle: 5, under: 1.5, speed: 1.4 };
  // Heltens egen vei: hvert poeng gir litt av én egenskap. Hvert 5. poeng er et heltenivå, hvert 10. gir et talent (w, g eller c).
  // Det er 80 mulige poeng og bare plass til 70, så man må velge. De 50 første koster det samme som før versjon 25.
  const PATH = { stats: { dmg: 0.08, hp: 0.1, rate: 0.04, move: 0.04 }, each: 20, max: 70, level: 5, talent: 10 };
  const heroPts = b => b ? Object.keys(PATH.stats).reduce((a, k) => a + (b[k] || 0), 0) : 0, heroLevel = b => 1 + Math.floor(heroPts(b) / PATH.level);
  const pathCost = n => Math.round(7 * Math.pow(1.065, Math.min(n, 50)) * Math.pow(1.01, Math.max(0, n - 50)));
  // Når helten er ferdig trent, går XP-en til ære: nivåer uten tak. Spilleren velger egenskap for hvert nivå. Bonusen nærmer seg GLORY.most, men når den aldri, så sene brett ikke blir for lette.
  const GLORY = { most: { dmg: 0.4, hp: 0.5, rate: 0.2, move: 0.2 }, half: 20, cost: 200, step: 8 };
  const gloryN = b => ON.glory && b && b.glory ? Object.keys(GLORY.most).reduce((a, k) => a + (b.glory[k] || 0), 0) : 0, gloryOf = (b, k, more = 0) => { const n = (ON.glory && b && b.glory && b.glory[k] || 0) + more; return GLORY.most[k] * n / (n + GLORY.half); };
  const heroFull = b => heroPts(b) >= PATH.max;
  const heroCost = b => { const n = heroPts(b); return n < PATH.max ? pathCost(n) : ON.glory ? GLORY.cost + GLORY.step * gloryN(b) : 0; };
  const heroSpent = b => { let a = 0; for (let n = 0; n < heroPts(b); n++) a += pathCost(n); for (let n = 0; n < gloryN(b); n++) a += GLORY.cost + GLORY.step * n; return a; };
  const talentsOpen = b => ON.path ? Math.floor(heroPts(b) / PATH.talent) : 0;
  const heroWay = b => { const n = {}; let top = ''; for (const w of b && b.t || []) { n[w] = (n[w] || 0) + 1; if (!top || n[w] >= n[top]) top = w; } return top; }; // veien det er valgt flest talenter fra
  // Trær (T) og steiner (S) helten kan rydde: sekunder med arbeid mens bølgen går, og gullet det gir
  const DIGS = { T: { time: 6, gold: 12 }, S: { time: 10, gold: 25 } };
  // Heltene. open: brettet spilleren må ha nådd. far: slåss på avstand. hold: fiender den holder igjen. wait: ladetid for angrepet spilleren utløser selv.
  // Hver helt har egne talenter (tre veier, w g c, og fem trinn), se pk(helt, trinn, vei) i create.
  const HEROES = {
    kriger:  { open: 1,  speed: 2.4, range: 1.55, rate: 1.1,  dmg: 13,  hp: 110, hold: 1, wait: 40 },
    skytter: { open: 5,  speed: 2.6, range: 3.2,  rate: 1.05, dmg: 15,  hp: 65,  hold: 0, wait: 35, far: 1 },
    magiker: { open: 12, speed: 2.2, range: 2.7,  rate: 0.6,  dmg: 5.5,  hp: 70,  hold: 0, wait: 45, far: 1, splash: 0.95 },
    bygger:  { open: 20, speed: 2.3, range: 1.4,  rate: 0.9,  dmg: 13,  hp: 120, hold: 1, wait: 38, aura: 2.2 },
    aander:  { open: 30, speed: 2.2, range: 2.2,  rate: 0.8,  dmg: 22,  hp: 75,  hold: 0, wait: 40, far: 1, cap: 5 }
  };
  const heroOpen = (p, id) => ON.heroes ? roundOpen(p) || openTo(p) + 1 >= HEROES[id].open : id === 'kriger';
  // XP til helten: halvparten av det tårnene får. Hver helt har sin egen pott.
  const heroXp = g => Math.ceil(g / 2);
  const HERO = { speed: 2.4, range: 1.55, rate: 1.1, dmg: 13, grow: 1.22, hp: 110, top: 10, rest: 12 };
  // Kreftene. aim: hva spilleren trykker på (road, spot, foe, tower), uten aim virker den med en gang.
  const POWERS = {
    men:    { wait: 45, aim: 'road', time: 14, hp: 70 },              // soldater som sperrer veien
    hit:    { wait: 40, aim: 'spot', r: 1.2, fall: 0.55 },            // nedslag (bare når kits er av)
    leap:   { wait: 34, aim: 'spot', r: 1.3, fly: 0.4 },              // helten hopper og lammer der han lander
    net:    { wait: 34, aim: 'road', r: 0.8, time: 20, n: 14, hold: 4, more: 0.35, dmg: 0.2 }, // felle som holder fast de første
    mark:   { wait: 26, aim: 'foe', r: 1.6, time: 10, more: 0.5, n: 4 }, // opptil fire fiender tar mer skade, og merket hopper videre
    fire:   { wait: 40, aim: 'spot', r: 1.2, fall: 0.55, time: 5 },   // nedslag som brenner etterpå
    portal: { wait: 42, aim: 'spot', r: 1.2, back: 4 },               // sender en gruppe tilbake
    wall:   { wait: 42, aim: 'road', time: 20, hp: 900 },             // sperring som må slås ned
    over:   { wait: 32, aim: 'tower', r: 1, time: 8 },                // ett tårn skyter dobbelt så fort
    curse:  { wait: 34, aim: 'spot', r: 1.5, time: 8, more: 0.2 },    // de som faller, reiser seg som hjelpere
    soul:   { wait: 28, r: 1.2 }                                      // hjelperne eksploderer
  };
  // Heltenes krefter: sun er den som lades av falne fiender, men og hit er de to neste knappene.
  // sun: freeze (alle står), eye (tårnene når lenger), storm (lyn), roll (stein som ruller mot fienden), fear (alle snur)
  const KITS = {
    kriger:  { sun: 'freeze', men: 'men',   hit: 'leap' },
    skytter: { sun: 'eye',    men: 'net',   hit: 'mark' },
    magiker: { sun: 'storm',  men: 'fire',  hit: 'portal' },
    bygger:  { sun: 'roll',   men: 'wall',  hit: 'over' },
    aander:  { sun: 'fear',   men: 'curse', hit: 'soul' }
  }, OLDKIT = { sun: 'freeze', men: 'men', hit: 'hit' };
  // more: så mye mer skade alle fiender tar mens den første kraften virker
  const SUNS = { freeze: { more: 0.5 }, eye: { more: 0.2, range: 1.35, haste: 0.8 }, storm: { more: 0.2, every: 0.3 }, roll: { more: 0.2, speed: 5 }, fear: { more: 0.35, back: 0.6 } };
  // Utfordringer: hvor mye mer XP hver av dem gir. De kan kombineres.
  // Vanskelighetsgrad på de vanlige brettene. hp: fiendenes liv, pay: medaljer, stars: flest stjerner man kan få. Normal er slik brettene er balansert
  const DIFF = { kid: { hp: 0.42, pay: 1, stars: 2, xp: 1.5, lives: 10 }, easy: { hp: 0.65, pay: 0.8, stars: 2 }, normal: { hp: 1, pay: 1, stars: 3 }, hard: { hp: 1.35, pay: 1.4, stars: 3 } };
  // Regler som brukes i dagens utfordring og ekspedisjonene. hp retter opp, så reglene gir omtrent like harde kamper
  const MODS = { swift: { hp: 0.8, speed: 1.25 }, swarm: { hp: 0.72, count: 1.6 }, giants: { hp: 1.9, count: 0.5 }, rich: { hp: 1.3, gold: 600 }, poor: { hp: 0.85, pay: 0.7 }, glass: { hp: 0.65, lives: 5, dmg: 1.5 }, sun: { hp: 1.1, sun: 0.5 }, far: { hp: 1, range: 1.3, rate: 0.85 } };
  const CHALLENGES = { life: 0.5, few: 0.25, low: 0.3, hard: 0.35 };
  // Kort. Tårnkortene lages per tårn (t_bue osv.). r_ er de vanskelige kortene, som gir mer XP.
  const CARDS = ['rate', 'range', 'gold', 'cheap', 'life', 'slow', 'armor', 'boss', 'hero', 'power', 'income'], RISKS = ['r_hp', 'r_speed', 'r_gold'], RISK_XP = 0.3;
  // Brettenes eget preg. list går i ring: 'type:andel type:andel'. boss: slow, call (tilkaller), stun (lammer tårn), rush (løper), all.
  const MOOD = {
    dalen:    { tag: 'calm',   boss: 'slow', list: ['smaa', 'smaa', 'varg', 'smaa:2 varg:1', 'berg:1 smaa:1', 'ravn', 'smaa', 'varg:1 smaa:1', 'berg:1 ravn:1', 'smaa'] },
    enga:     { tag: 'swarm',  boss: 'slow', list: ['smaa', 'smaa', 'smaa:2 varg:1', 'smaa', 'ravn:1 smaa:2', 'smaa', 'berg:1 smaa:2', 'smaa'] },
    fjellet:  { tag: 'fast',   boss: 'rush', list: ['varg', 'smaa', 'varg', 'varg:2 ravn:1', 'berg', 'varg'] },
    skogen:   { tag: 'heal',   boss: 'call', list: ['smaa', 'varg', 'smaa:4 lege:1', 'berg', 'varg:3 lege:1', 'ravn', 'berg:3 lege:1'] },
    elva:     { tag: 'air',    boss: 'rush', list: ['smaa', 'ravn', 'varg:1 ravn:1', 'berg', 'ravn', 'smaa:2 ravn:1', 'ravn:4 lege:1'] },
    kysten:   { tag: 'split',  boss: 'call', list: ['smaa', 'dele', 'varg', 'dele:2 ravn:1', 'berg', 'dele:3 lege:1'] },
    krysset:  { tag: 'heavy',  boss: 'stun', list: ['berg', 'smaa', 'berg:3 lege:1', 'varg', 'berg', 'ravn', 'berg:2 dele:1'] },
    kanalen:  { tag: 'shield', boss: 'call', list: ['smaa', 'skjold', 'varg', 'skjold:2 berg:1', 'ravn', 'skjold:3 lege:1', 'dele'] },
    fjorden:  { tag: 'mixed',  boss: 'rush', list: ['smaa', 'varg', 'ravn', 'berg', 'dele', 'varg:3 lege:1', 'skjold'] },
    spiralen: { tag: 'ghost',  boss: 'stun', list: ['varg', 'skygge', 'berg', 'skygge:2 smaa:1', 'ravn', 'skygge:3 lege:1', 'skjold', 'dele'] },
    tvilling: { tag: 'swarm',  boss: 'call', list: ['smaa', 'dele', 'smaa:2 skygge:1', 'dele:3 lege:1', 'varg', 'smaa', 'ravn'] },
    ruinene:  { tag: 'dig',    boss: 'rush', list: ['smaa', 'grave', 'berg', 'grave:2 varg:1', 'ravn', 'grave:2 skjold:1', 'skygge'] },
    myra:     { tag: 'air',    boss: 'stun', list: ['ravn', 'skygge', 'ravn:2 varg:1', 'berg:3 lege:1', 'ravn', 'skygge:1 grave:1', 'dele'] },
    passet:   { tag: 'heavy',  boss: 'call', list: ['berg', 'skjold', 'berg:2 skjold:1', 'varg', 'berg:4 lege:1', 'dele', 'grave'] },
    sjoene:   { tag: 'fast',   boss: 'rush', list: ['varg', 'grave', 'varg:2 skygge:1', 'skjold', 'varg:4 lege:1', 'ravn', 'berg'] },
    porten:   { tag: 'all',    boss: 'all',  list: ['smaa:1 berg:1', 'varg:1 ravn:1', 'dele:3 lege:1', 'skjold:1 skygge:1', 'grave:1 berg:1', 'ravn:1 skygge:1', 'varg:1 grave:1', 'berg:4 lege:1'] },
    bekken: { tag: 'swarm', boss: 'slow', list: ['smaa', 'varg:1 smaa:2', 'dele', 'smaa', 'ravn', 'smaa:4 lege:1', 'berg'] },
    lunden: { tag: 'heal', boss: 'call', list: ['smaa:3 lege:1', 'varg', 'berg:3 lege:1', 'skjold', 'ravn', 'varg:4 lege:1', 'dele'] },
    broen: { tag: 'shield', boss: 'rush', list: ['skjold', 'varg', 'skjold:3 lege:1', 'ravn', 'skjold:1 berg:1', 'smaa', 'grave'] },
    taarnet: { tag: 'heavy', boss: 'slow', list: ['berg', 'smaa', 'berg:2 skjold:1', 'ravn', 'dele', 'berg:4 lege:1', 'skygge'] },
    sletta: { tag: 'fast', boss: 'rush', list: ['varg', 'smaa', 'varg:3 skygge:1', 'ravn', 'varg:1 grave:1', 'berg', 'varg:4 lege:1'] },
    kleiva: { tag: 'heavy', boss: 'stun', list: ['berg', 'dele', 'varg', 'berg:2 dele:1', 'ravn', 'skjold', 'berg:3 grave:1'] },
    tunet: { tag: 'ghost', boss: 'call', list: ['skygge', 'smaa', 'skygge:3 lege:1', 'berg', 'skygge:1 varg:1', 'ravn', 'dele'] },
    gaffelen: { tag: 'mixed', boss: 'rush', list: ['smaa', 'varg', 'berg', 'ravn', 'skjold', 'grave', 'dele:3 lege:1'] },
    oeya: { tag: 'air', boss: 'call', list: ['ravn', 'smaa', 'ravn:2 skygge:1', 'berg', 'ravn:4 lege:1', 'varg', 'skjold'] },
    sikksakk: { tag: 'swarm', boss: 'stun', list: ['smaa', 'dele', 'smaa:3 skjold:1', 'varg', 'smaa:4 lege:1', 'ravn', 'dele:1 smaa:2'] },
    knuten: { tag: 'dig', boss: 'call', list: ['grave', 'smaa', 'grave:2 berg:1', 'ravn', 'grave:3 lege:1', 'varg', 'skygge:1 grave:1'] },
    doble: { tag: 'split', boss: 'slow', list: ['dele', 'varg', 'dele:2 smaa:1', 'ravn', 'dele:3 lege:1', 'skjold', 'berg'] },
    trappa: { tag: 'fast', boss: 'rush', list: ['varg', 'ravn', 'varg:2 grave:1', 'smaa', 'skygge:1 varg:2', 'berg', 'varg:3 lege:1'] },
    hesteskoen: { tag: 'shield', boss: 'stun', list: ['skjold', 'smaa', 'skjold:2 grave:1', 'ravn', 'skjold:4 lege:1', 'varg', 'berg'] },
    dammen: { tag: 'air', boss: 'rush', list: ['ravn', 'varg', 'ravn:3 lege:1', 'dele', 'ravn:1 skygge:1', 'berg', 'skjold'] },
    vinden: { tag: 'ghost', boss: 'call', list: ['skygge', 'varg', 'skygge:2 grave:1', 'ravn', 'skygge:4 lege:1', 'berg', 'dele'] },
    kloa: { tag: 'heavy', boss: 'stun', list: ['berg', 'skjold', 'berg:3 dele:1', 'varg', 'ravn', 'berg:4 lege:1', 'grave'] },
    lyngen: { tag: 'heal', boss: 'slow', list: ['smaa:3 lege:1', 'berg:3 lege:1', 'varg', 'skjold:4 lege:1', 'ravn', 'dele:3 lege:1', 'skygge'] },
    skaret: { tag: 'fast', boss: 'rush', list: ['varg', 'skygge', 'varg:3 lege:1', 'berg', 'ravn', 'varg:1 grave:1', 'smaa'] },
    myrlandet: { tag: 'dig', boss: 'stun', list: ['grave', 'ravn', 'grave:3 lege:1', 'dele', 'grave:1 varg:1', 'skjold', 'berg'] },
    festningen: { tag: 'heavy', boss: 'all', list: ['berg', 'skjold:1 berg:1', 'varg', 'dele:1 berg:1', 'ravn', 'berg:4 lege:1', 'grave:1 berg:1'] },
    tverrelva: { tag: 'air', boss: 'call', list: ['ravn', 'dele', 'ravn:2 varg:1', 'skjold', 'ravn:4 lege:1', 'skygge', 'berg'] },
    kvisten: { tag: 'split', boss: 'stun', list: ['dele', 'smaa', 'dele:2 ravn:1', 'varg', 'dele:4 lege:1', 'berg', 'dele:1 skjold:1'] },
    dypet: { tag: 'ghost', boss: 'slow', list: ['skygge', 'berg', 'skygge:2 dele:1', 'ravn', 'skygge:3 lege:1', 'skjold', 'grave'] },
    ormen: { tag: 'swarm', boss: 'all', list: ['smaa', 'smaa:2 varg:1', 'dele', 'smaa:4 lege:1', 'ravn:1 smaa:1', 'berg:1 smaa:2', 'skjold'] },
    splitten: { tag: 'shield', boss: 'rush', list: ['skjold', 'varg', 'skjold:2 dele:1', 'ravn', 'skjold:3 lege:1', 'berg', 'skjold:1 skygge:1'] },
    bua: { tag: 'dig', boss: 'call', list: ['grave', 'varg', 'grave:1 skjold:1', 'ravn', 'grave:3 lege:1', 'berg:1 grave:1', 'dele'] },
    dobbeltknuten: { tag: 'mixed', boss: 'stun', list: ['smaa:1 berg:1', 'varg:1 ravn:1', 'skjold', 'grave', 'dele:3 lege:1', 'skygge', 'berg'] },
    stupet: { tag: 'fast', boss: 'all', list: ['varg', 'grave:1 varg:1', 'ravn', 'varg:2 skygge:1', 'berg', 'varg:4 lege:1', 'skjold'] },
    tregreina: { tag: 'heal', boss: 'call', list: ['varg:4 lege:1', 'skjold:4 lege:1', 'ravn', 'berg:4 lege:1', 'dele:4 lege:1', 'grave:4 lege:1', 'skygge'] },
    labyrinten: { tag: 'ghost', boss: 'all', list: ['skygge', 'skygge:1 grave:1', 'berg', 'ravn:1 skygge:1', 'dele', 'skygge:3 lege:1', 'skjold:1 skygge:1'] },
    toppen: { tag: 'heavy', boss: 'stun', list: ['berg', 'berg:1 skjold:1', 'ravn', 'berg:2 dele:1', 'grave', 'berg:4 lege:1', 'varg:1 berg:1'] },
    avgrunnen: { tag: 'mixed', boss: 'all', list: ['dele:1 varg:1', 'ravn:1 skygge:1', 'skjold:1 grave:1', 'berg:4 lege:1', 'varg:1 grave:1', 'smaa:1 dele:1', 'berg:1 ravn:1'] },
    tronen: { tag: 'all', boss: 'all', list: ['smaa:1 berg:1', 'varg:1 ravn:1', 'skjold:3 lege:1', 'dele:1 skygge:1', 'grave:1 berg:1', 'ravn:1 skygge:1', 'varg:1 skjold:1', 'berg:4 lege:1'] }
  };
  // Sjefene fra brett 9 og utover. Nye slag kommer ett om gangen (KINGS sier fra hvilket brett), og sjefen i siste bølge er brettets egen.
  // ward: skall som kommer tilbake, dig: graver seg ned, rage: raskere jo mer skadet, twin: blir to, heal: helbreder andre svakt
  const KINGS = { slow: 1, rush: 3, call: 4, stun: 7, ward: 9, dig: 12, rage: 14, twin: 17, heal: 18 };
  if (ON.kings) for (const [k, ids] of Object.entries({ ward: 'fjorden broen hesteskoen dypet splitten', dig: 'ruinene knuten myrlandet bua', rage: 'passet trappa kloa toppen', twin: 'bekken gaffelen doble kvisten', heal: 'lunden oeya lyngen tregreina' })) for (const id of ids.split(' ')) MOOD[id].boss = k;
  const WARD = { part: 0.07, back: 10 }, BURROW = { cycle: 9, under: 2.2 }, PULSE = { wait: 4, r: 1.8, part: 0.05 };
  // Hvilken sjef som kommer i bølge n. Sjefene midt i et brett varierer, og 'all' trekker blant alle som er kommet til da
  function kingOf(mapId, n, last, i = 0) {
    const m = MOOD[mapId], k = m && m.boss || 'slow', lv = MAPS.findIndex(q => q.id === mapId) + 1 || 50;
    if (!ON.kings) return k === 'all' ? ['call', 'stun', 'rush'][n % 3] : k;
    if (lv < 9 || n === last && k !== 'all') return k;
    const all = Object.keys(KINGS).filter(q => KINGS[q] <= lv && q !== 'slow' && q !== k); return all[(lv * 5 + Math.floor(n / 10) * 3 + n + i) % all.length];
  }
  // Hvor mye av bølgens budsjett én fiende bruker, og hva den byttes ut med når foes er av
  const WORTH = { smaa: 32, varg: 34, ravn: 38, berg: 165, lege: 90, dele: 150, skjold: 95, skygge: 62, grave: 90 };
  const PLAIN = { lege: 'smaa', dele: 'berg', skjold: 'berg', skygge: 'varg', grave: 'varg' };
  // Tårnene som passer best på et brett, best først. Regnes fra hvor mye av bølgene hver fiende utgjør.
  function goodFor(mapId) {
    const m = MOOD[mapId], sum = {}; if (!m) return [];
    const add = (foe, k) => { for (const t of GOOD[foe] || []) sum[t] = (sum[t] || 0) + k * (TOUGH.includes(foe) ? 1.5 : 1); };
    for (const w of m.list) { const q = w.split(' ').map(p => p.split(':')), all = q.reduce((a, p) => a + +(p[1] || 1), 0); for (const [t, k] of q) add(t, (k || 1) / all); }
    add('konge', m.list.length * 0.05); return Object.keys(sum).sort((a, b) => sum[b] - sum[a]);
  }
  // De felles bølgene, brukt når waves er av. Hver gruppe: [type, antall, sekunder mellom, sekunder før gruppen starter]
  const WAVES = [
    [['smaa', 8, 1.1, 0]],
    [['smaa', 12, 0.9, 0]],
    [['varg', 9, 0.8, 0]],
    [['smaa', 10, 0.8, 0], ['varg', 6, 0.6, 6]],
    [['berg', 4, 2.4, 0], ['smaa', 8, 0.8, 3]],
    [['ravn', 8, 1.2, 0]],
    [['smaa', 20, 0.5, 0], ['berg', 3, 2, 5]],
    [['varg', 18, 0.45, 0]],
    [['berg', 8, 1.7, 0], ['ravn', 6, 1, 6]],
    [['konge', 1, 1, 0], ['smaa', 14, 0.8, 3]],
    [['ravn', 14, 0.8, 0], ['varg', 10, 0.5, 5]],
    [['smaa', 34, 0.35, 0]],
    [['berg', 13, 1.2, 0]],
    [['varg', 28, 0.35, 0], ['ravn', 8, 0.8, 4]],
    [['berg', 10, 1.1, 0], ['smaa', 24, 0.4, 3]],
    [['ravn', 24, 0.55, 0]],
    [['berg', 18, 0.9, 0], ['varg', 16, 0.4, 8]],
    [['smaa', 50, 0.24, 0], ['ravn', 12, 0.7, 5]],
    [['berg', 26, 0.7, 0]],
    [['konge', 2, 7, 0], ['berg', 12, 1, 4], ['varg', 20, 0.4, 10]]
  ];
  // Brettene låses opp i denne rekkefølgen. waves: bølger for å vinne, hp: hvor seige fiendene er, hp2: det samme i runde to.
  // . = kan bygges på, T = tre, S = stein, W = vann. Stien legges oppå.
  const MAPS = [
    { id: 'dalen', waves: 10, hp: 1.3, hp2: 4900,
      paths: [[[1, -1], [1, 2], [7, 2], [7, 5], [1, 5], [1, 8], [7, 8], [7, 10], [4, 10], [4, 11]]],
      air: [[[1, -1], [6, 3.5], [2, 7], [4, 11]]],
      grid: ['T.....TTT', '.........', '.........', 'T.......T', '.........', '.........', '.....S...', 'T........', '.........', '....S....', 'TW.......', 'WWW..T..T'] },
    { id: 'enga', waves: 10, hp: 3.9, hp2: 6600,
      paths: [[[7, -1], [7, 3], [1, 3], [1, 7], [7, 7], [7, 11]]],
      air: [[[7, -1], [2, 4], [3, 7], [7, 11]]],
      grid: ['T..T.....', '.........', '.........', '.........', '.....S...', '.........', '.........', '.........', '.........', 'T...T....', '.........', 'TT.T.....'] },
    { id: 'fjellet', waves: 12, hp: 5.4, hp2: 4200,
      paths: [[[4, -1], [4, 1], [1, 1], [1, 9], [7, 9], [7, 3], [4, 3], [4, 6]]],
      air: [[[4, -1], [7.5, 2], [7.5, 8], [4, 10], [4, 6]]],
      grid: ['TS.....ST', '.........', '......S.T', '.........', '.........', 'S.......S', '.........', '.........', '.........', '.........', '..S......', 'TTS...TST'] },
    { id: 'skogen', waves: 12, hp: 8.2, hp2: 2600,
      paths: [[[4, -1], [4, 2], [1, 2], [1, 6], [4, 6], [4, 9], [7, 9], [7, 11]]],
      air: [[[4, -1], [2, 4], [5, 7], [7, 11]]],
      grid: ['TT...TTTT', 'T.......T', '.......TT', '...T.....', '.........', '......T..', '.......TT', 'T.......T', 'TT.......', 'T........', 'TT...T...', 'TTTT....T'] },
    { id: 'elva', waves: 15, hp: 16, hp2: 4800,
      paths: [[[1, -1], [1, 9], [4, 9], [4, 2], [7, 2], [7, 11]]],
      air: [[[1, -1], [2.5, 6], [5.5, 5], [7, 11]]],
      grid: ['T...T...T', '....T....', '.........', '.........', '.........', 'T........', '.....WW..', '.....WW..', '.....WW..', '.........', '..S......', 'TT..S...T'] },
    { id: 'kysten', waves: 15, hp: 14, hp2: 2200,
      paths: [[[1, -1], [1, 2], [5, 2], [5, 5], [2, 5], [2, 8], [5, 8], [5, 11]]],
      air: [[[1, -1], [5, 3], [2, 6], [5, 11]]],
      grid: ['T.....WWW', '......WWW', '.......WW', '.......WW', '......WWW', 'T.......W', '......WWW', '.......WW', '.......WW', 'T......WW', '......WWW', 'TT....WWW'] },
    { id: 'krysset', waves: 15, hp: 20, hp2: 2800,
      paths: [[[4, -1], [4, 8], [1, 8], [1, 4], [7, 4], [7, 10], [4, 10], [4, 11]]],
      air: [[[4, -1], [1, 5], [6.5, 7], [4, 11]]],
      grid: ['TT.....TT', 'T.......T', '.........', '.........', '.........', '..S......', '.........', '.....S...', '.........', '.........', 'W........', 'WW...S.TT'] },
    { id: 'kanalen', waves: 18, hp: 30, hp2: 1700,
      paths: [[[7, -1], [7, 2], [2, 2], [2, 5], [7, 5], [7, 8], [2, 8], [2, 11]]],
      air: [[[7, -1], [3, 3], [6, 7], [2, 11]]],
      grid: ['TWW......', '.WW......', '.........', '....WWW..', '....WW...', '.........', '...WW....', '..WWW....', '.........', '.....WWW.', '....WWWW.', 'T...WWWWT'] },
    { id: 'fjorden', waves: 20, hp: 21, hp2: 1400,
      paths: [[[1, -1], [1, 3], [4, 3], [4, 6], [1, 6], [1, 9], [7, 9], [7, 11]],
              [[7, -1], [7, 3], [4, 3], [4, 6], [1, 6], [1, 9], [7, 9], [7, 11]]],
      air: [[[1, -1], [2.5, 5], [7, 11]], [[7, -1], [6, 5], [7, 11]]],
      grid: ['T...T...T', '.........', '.........', '.........', '.........', '.......WW', '......WWW', '.....WWWW', '.......WW', '.........', '.........', 'WWT..T..T'] },
    { id: 'spiralen', waves: 20, hp: 30, hp2: 2700,
      paths: [[[0, -1], [0, 10], [8, 10], [8, 2], [3, 2], [3, 7], [5, 7]]],
      air: [[[0, -1], [2, 8], [7, 8], [6, 3], [5, 7]]],
      grid: ['.T.....TT', '.........', '.........', '.........', '.....S...', '.........', '.S.......', '.........', '.........', '......S..', '.........', 'TT.T.T.TT'] },
    { id: 'tvilling', waves: 20, hp: 12, hp2: 1600,
      paths: [[[1, -1], [1, 4], [3, 4], [3, 7], [1, 7], [1, 10], [4, 10], [4, 11]],
              [[7, -1], [7, 4], [5, 4], [5, 7], [7, 7], [7, 10], [4, 10], [4, 11]]],
      air: [[[1, -1], [2, 5], [4, 11]], [[7, -1], [6, 5], [4, 11]]],
      grid: ['T...S...T', '.........', '.........', '.........', 'S.......S', '.........', '.........', '.........', '.........', '.........', '.........', 'TT.....TT'] },
    { id: 'ruinene', waves: 20, hp: 24, hp2: 1100,
      paths: [[[1, -1], [1, 6], [4, 6], [4, 11]], [[7, -1], [7, 3], [4, 3], [4, 11]]],
      air: [[[1, -1], [2, 5], [4, 11]], [[7, -1], [6, 4], [4, 11]]],
      grid: ['T..S.S..T', '...S.S...', '.........', '.........', '.........', '......S..', '.........', '..S...S..', '.........', '.........', '.S.....S.', 'TS.....ST'] },
    { id: 'myra', waves: 25, hp: 11, hp2: 1140,
      paths: [[[4, -1], [4, 3], [7, 3], [7, 6], [1, 6], [1, 9], [4, 9], [4, 11]]],
      air: [[[4, -1], [6.5, 5], [2, 7], [4, 11]]],
      grid: ['TW.....WT', 'WW.....WW', 'W........', '.........', '.........', '.........', '.........', '......WW.', '......WWW', '.......WW', 'T........', 'TT....T.T'] },
    { id: 'passet', waves: 25, hp: 25, hp2: 1110,
      paths: [[[4, -1], [4, 4], [2, 4], [2, 7], [6, 7], [6, 11]]],
      air: [[[4, -1], [3, 5], [6, 11]]],
      grid: ['SST...TSS', 'SS.....SS', 'S.......S', 'S........', '.........', '......S..', 'S.......S', '.........', 'S........', 'S.......S', 'SS.....SS', 'SST....SS'] },
    { id: 'sjoene', waves: 25, hp: 21, hp2: 945,
      paths: [[[1, -1], [1, 8], [4, 8], [4, 11]], [[7, -1], [7, 8], [4, 8], [4, 11]]],
      air: [[[1, -1], [2, 6], [4, 11]], [[7, -1], [6, 6], [4, 11]]],
      grid: ['T...T...T', '.........', '...WWW...', '...WWW...', '....W....', '.........', '....W....', '.........', '.........', '.........', 'WW.....WW', 'WWW...WWW'] },
    { id: 'porten', waves: 25, hp: 12, hp2: 545,
      paths: [[[0, -1], [0, 4], [4, 4], [4, 7], [1, 7], [1, 9], [7, 9], [7, 11]],
              [[4, -1], [4, 7], [1, 7], [1, 9], [7, 9], [7, 11]],
              [[8, -1], [8, 4], [4, 4], [4, 7], [1, 7], [1, 9], [7, 9], [7, 11]]],
      air: [[[0, -1], [3, 6], [7, 11]], [[4, -1], [4, 6], [7, 11]], [[8, -1], [6, 6], [7, 11]]],
      grid: ['.........', '.........', '..S...S..', '.........', '.........', '.........', '.......S.', '.........', 'T........', '.........', '.........', 'TTS..T..T'] },
    { id: 'bekken', waves: 18, hp: 85, hp2: 5600,
      paths: [[[6, -1], [6, 2], [2, 2], [2, 5], [6, 5], [6, 8], [2, 8], [2, 10], [5, 10], [5, 11]]],
      air: [[[6, -1], [2, 4], [5, 8], [5, 11]]],
      grid: ['.T.....WW', '.......WW', '.......WW', '.........', '........W', '........W', '.......WW', 'S......WW', 'T.......T', '.........', '.......T.', '...T.....'] },
    { id: 'lunden', waves: 18, hp: 68, hp2: 2760,
      paths: [[[4, -1], [4, 2], [7, 2], [7, 5], [4, 5], [4, 8], [1, 8], [1, 11]]],
      air: [[[4, -1], [7, 3], [4, 7], [1, 11]]],
      grid: ['TTT....T.', 'T........', '.........', '.........', 'S........', 'S........', 'S........', '........T', '........T', '........S', '.........', '....T.T..'] },
    { id: 'broen', waves: 18, hp: 78, hp2: 3060,
      paths: [[[1, -1], [1, 9], [7, 9], [7, 6], [3, 6], [3, 3], [7, 3], [7, 1]]],
      air: [[[1, -1], [1.5, 9], [5, 6], [7, 1]]],
      grid: ['..WWWWT..', '..WWWWW..', '...WWWW..', '.........', 'T........', '.........', '........T', '........S', '.........', '.........', '.........', '....SS...'] },
    { id: 'taarnet', waves: 25, hp: 56, hp2: 2300,
      paths: [[[0, -1], [0, 10], [8, 10], [8, 0], [2, 0], [2, 8], [6, 8], [6, 3], [4, 3], [4, 6]]],
      air: [[[0, -1], [8, 10], [2, 2.5], [4, 6]]],
      grid: ['.S.......', '.........', '......S..', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', 'TSSTS.SS.'] },
    { id: 'sletta', waves: 20, hp: 117, hp2: 3100,
      paths: [[[4, -1], [4, 3], [6, 3], [6, 7], [3, 7], [3, 11]]],
      air: [[[4, -1], [5.5, 3], [5, 7], [3, 11]]],
      grid: ['.S.T....T', '.........', '.........', '.........', '.........', '.........', 'TSST....T', '........T', '.........', 'T........', '.T.......', '....T...S'] },
    { id: 'kleiva', waves: 20, hp: 100, hp2: 3280,
      paths: [[[0, -1], [0, 1], [8, 1], [8, 4], [0, 4], [0, 7], [8, 7], [8, 10], [4, 10], [4, 11]]],
      air: [[[0, -1], [8, 4], [2.5, 7], [4, 11]]],
      grid: ['.........', '.........', '.........', '.........', '.........', '.........', '........S', '.........', 'T........', 'TS.S.....', 'T.S......', 'S.S......'] },
    { id: 'tunet', waves: 20, hp: 120, hp2: 3570,
      paths: [[[4, -1], [4, 2], [1, 2], [1, 8], [7, 8], [7, 5], [4, 5]]],
      air: [[[4, -1], [1, 4], [5, 8], [4, 5]]],
      grid: ['ST.......', 'T........', '........S', '.........', '........T', '........T', '.........', '.........', 'T........', '........S', 'S........', 'TT..S.T..'] },
    { id: 'gaffelen', waves: 20, hp: 61, hp2: 1450,
      paths: [[[0, -1], [0, 8], [4, 8], [4, 11]],
              [[4, -1], [4, 11]],
              [[8, -1], [8, 8], [4, 8], [4, 11]]],
      air: [[[0, -1], [0, 4.5], [1.5, 8], [4, 11]], [[4, -1], [4, 3], [4, 7], [4, 11]], [[8, -1], [8, 4.5], [6.5, 8], [4, 11]]],
      grid: ['..T...S..', '.........', '......S..', '..S......', '......S..', '..S......', '.........', '.........', '.........', '.........', '.........', '..S....SS'] },
    { id: 'oeya', waves: 25, hp: 44, hp2: 1260,
      paths: [[[4, -1], [4, 1], [1, 1], [1, 8], [4, 8], [4, 11]],
              [[4, -1], [4, 1], [7, 1], [7, 8], [4, 8], [4, 11]]],
      air: [[[4, -1], [1, 2], [1, 8], [4, 11]], [[4, -1], [7, 2], [7, 8], [4, 11]]],
      grid: ['..T.....S', 'T........', '.........', '...WWW...', '...WWW...', '...WWW...', '...WWW...', '.........', '........T', 'T.......T', 'T.......T', '........T'] },
    { id: 'sikksakk', waves: 20, hp: 174, hp2: 4240,
      paths: [[[7, -1], [7, 1], [1, 1], [1, 3], [7, 3], [7, 5], [1, 5], [1, 7], [7, 7], [7, 9], [1, 9], [1, 11]]],
      air: [[[7, -1], [5, 3], [2.5, 7], [1, 11]]],
      grid: ['.........', '.........', '.........', '.........', '........T', '........T', '........T', 'S.......S', 'T........', 'T........', '....S....', '...TTTST.'] },
    { id: 'knuten', waves: 20, hp: 141, hp2: 2120,
      paths: [[[2, -1], [2, 7], [6, 7], [6, 3], [0, 3], [0, 9], [4, 9], [4, 11]]],
      air: [[[2, -1], [5, 7], [0, 3.5], [4, 11]]],
      grid: ['........S', '.........', '........T', '.........', '........S', '.........', '.........', '.........', '........S', '........S', '.........', 'S.T....SS'] },
    { id: 'doble', waves: 20, hp: 84, hp2: 1570,
      paths: [[[0, -1], [0, 3], [3, 3], [3, 6], [0, 6], [0, 9], [4, 9], [4, 11]],
              [[8, -1], [8, 3], [5, 3], [5, 6], [8, 6], [8, 9], [4, 9], [4, 11]]],
      air: [[[0, -1], [3, 3.5], [0, 7.5], [4, 11]], [[8, -1], [5, 3.5], [8, 7.5], [4, 11]]],
      grid: ['..TT.TS..', '...TTS...', '....S....', '.........', 'T........', '........T', '.........', '.........', '.........', '.........', '.........', 'TT......T'] },
    { id: 'trappa', waves: 20, hp: 388, hp2: 4750,
      paths: [[[0, -1], [0, 2], [2, 2], [2, 4], [4, 4], [4, 6], [6, 6], [6, 8], [8, 8], [8, 11]]],
      air: [[[0, -1], [2, 3.5], [6, 6], [8, 11]]],
      grid: ['..S.SS...', '.........', '.........', '.........', 'S........', '.........', 'S........', 'S........', '.........', '.........', '....S....', '..S.S....'] },
    { id: 'hesteskoen', waves: 25, hp: 97, hp2: 991,
      paths: [[[1, -1], [1, 9], [7, 9], [7, 1], [4, 1], [4, 6]]],
      air: [[[1, -1], [1.5, 9], [7, 4], [4, 6]]],
      grid: ['..TT.T...', '.........', '.........', '.........', '.........', '.........', 'T.......S', 'S........', '.........', '.........', 'WWWWWWW..', 'WWWWW.T.T'] },
    { id: 'dammen', waves: 20, hp: 302, hp2: 2690,
      paths: [[[4, -1], [4, 1], [7, 1], [7, 4], [1, 4], [1, 7], [7, 7], [7, 10], [4, 10], [4, 11]]],
      air: [[[4, -1], [5, 4], [4, 7], [4, 11]]],
      grid: ['TWT......', 'WWW......', 'WW.......', 'WW.......', 'W.......T', 'W.......S', 'W........', 'W........', '........T', '.........', '.........', '.......S.'] },
    { id: 'vinden', waves: 20, hp: 192, hp2: 2370,
      paths: [[[1, -1], [1, 4], [7, 4], [7, 8], [4, 8], [4, 11]],
              [[7, -1], [7, 1], [4, 1], [4, 8], [4, 11]]],
      air: [[[1, -1], [3, 4], [7, 7], [4, 11]], [[7, -1], [4, 1], [4, 6], [4, 11]]],
      grid: ['...TSS...', '.........', '........T', '........S', '.........', 'S........', '.T.......', 'T.T......', '........T', '.........', '........T', '.......TT'] },
    { id: 'kloa', waves: 20, hp: 125, hp2: 1300,
      paths: [[[0, -1], [0, 6], [2, 6], [2, 9], [4, 9], [4, 11]],
              [[4, -1], [4, 9], [4, 11]],
              [[8, -1], [8, 6], [6, 6], [6, 9], [4, 9], [4, 11]]],
      air: [[[0, -1], [0, 4.5], [2, 7.5], [4, 11]], [[4, -1], [4, 3], [4, 7], [4, 11]], [[8, -1], [8, 4.5], [6, 7.5], [4, 11]]],
      grid: ['.........', '.........', '.........', '.........', '.........', '.........', '.........', 'S........', 'S.......S', '........T', '........T', 'ST....TS.'] },
    { id: 'lyngen', waves: 20, hp: 255, hp2: 2550,
      paths: [[[8, -1], [8, 3], [5, 3], [5, 1], [2, 1], [2, 6], [7, 6], [7, 9], [3, 9], [3, 11]]],
      air: [[[8, -1], [4, 1], [5.5, 6], [3, 11]]],
      grid: ['ST.......', 'T........', '.........', '.........', 'T........', '.......S.', 'T........', 'T.......S', 'STT......', 'T........', '.........', '.....T...'] },
    { id: 'skaret', waves: 25, hp: 198, hp2: 1980,
      paths: [[[2, -1], [2, 5], [6, 5], [6, 11]]],
      air: [[[2, -1], [2, 4.5], [6, 5.5], [6, 11]]],
      grid: ['....S.SS.', '.........', '........T', 'T........', '.........', '.........', '........S', '.........', 'S........', '.........', 'T........', '...S.....'] },
    { id: 'myrlandet', waves: 20, hp: 421, hp2: 1930,
      paths: [[[4, -1], [4, 5], [7, 5], [7, 2], [1, 2], [1, 8], [6, 8], [6, 11]]],
      air: [[[4, -1], [7, 3.5], [1, 5], [6, 11]]],
      grid: ['WWW......', '.WW......', '.........', '.........', '.........', '.........', '........W', 'S......TW', '........W', 'T.......W', '........W', 'S.T.S....'] },
    { id: 'festningen', waves: 20, hp: 629, hp2: 4120,
      paths: [[[4, -1], [4, 1], [8, 1], [8, 10], [0, 10], [0, 3], [6, 3], [6, 8], [2, 8], [2, 5], [4, 5]]],
      air: [[[4, -1], [6.5, 10], [3, 3], [4, 5]]],
      grid: ['TSS....S.', '.S.......', 'S........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '...S.S..S'] },
    { id: 'tverrelva', waves: 20, hp: 440, hp2: 3380,
      paths: [[[0, -1], [0, 5], [8, 5], [8, 8], [2, 8], [2, 11]]],
      air: [[[0, -1], [2.5, 5], [8, 8], [2, 11]]],
      grid: ['..S......', '.....W...', '.....WW..', '.....W...', '.....W..T', '.........', '.........', 'TW.......', '.W.......', 'WW.......', 'WW......S', 'WW..SST..'] },
    { id: 'kvisten', waves: 20, hp: 362, hp2: 2050,
      paths: [[[2, -1], [2, 3], [4, 3], [4, 6], [1, 6], [1, 9], [4, 9], [4, 11]],
              [[6, -1], [6, 3], [4, 3], [4, 6], [7, 6], [7, 9], [4, 9], [4, 11]]],
      air: [[[2, -1], [4, 3.5], [1, 7], [4, 11]], [[6, -1], [4, 3.5], [7, 7], [4, 11]]],
      grid: ['....S...T', 'T........', 'S.......T', 'T........', 'S........', '........T', 'T........', 'T........', '.........', 'T.......T', '.........', 'S........'] },
    { id: 'dypet', waves: 25, hp: 434, hp2: 2230,
      paths: [[[8, -1], [8, 10], [1, 10], [1, 1], [6, 1], [6, 7], [3, 7], [3, 4]]],
      air: [[[8, -1], [4.5, 10], [3, 1], [3, 4]]],
      grid: ['.T.......', '.........', '.........', '.........', '.........', '.........', 'S........', '.........', 'S........', 'T........', 'S........', '.S..S..SS'] },
    { id: 'ormen', waves: 20, hp: 1660, hp2: 6750,
      paths: [[[0, -1], [0, 9], [2, 9], [2, 1], [4, 1], [4, 9], [6, 9], [6, 1], [8, 1], [8, 11]]],
      air: [[[0, -1], [2, 4], [6, 6.5], [8, 11]]],
      grid: ['.TT.S.T.T', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', '.........', 'TTTTTTTS.'] },
    { id: 'splitten', waves: 20, hp: 516, hp2: 1920,
      paths: [[[4, -1], [4, 3], [1, 3], [1, 6], [4, 6], [4, 11]],
              [[4, -1], [4, 3], [7, 3], [7, 8], [4, 8], [4, 11]]],
      air: [[[4, -1], [2, 3], [3, 6], [4, 11]], [[4, -1], [6, 3], [7, 8], [4, 11]]],
      grid: ['T.S......', '..T.....T', 'S........', '.........', '.........', '.........', '.........', '.........', '.........', 'S........', '.S.......', '......S.S'] },
    { id: 'bua', waves: 20, hp: 565, hp2: 1340,
      paths: [[[0, -1], [0, 2], [5, 2], [5, 5], [2, 5], [2, 8], [8, 8], [8, 11]]],
      air: [[[0, -1], [5, 2.5], [2, 8], [8, 11]]],
      grid: ['.....S.T.', '.........', '.........', '........T', '........W', 'T.....WWW', 'WW......W', 'WW....WWW', '.........', '.........', '.........', 'T..T.T...'] },
    { id: 'dobbeltknuten', waves: 20, hp: 801, hp2: 1820,
      paths: [[[1, -1], [1, 6], [7, 6], [7, 3], [3, 3], [3, 9], [8, 9], [8, 11]]],
      air: [[[1, -1], [5, 6], [3, 5], [8, 11]]],
      grid: ['........T', '........T', '........T', '.........', '.........', 'S........', 'T........', 'S.......T', '.........', '.........', 'T........', '..TTSTT..'] },
    { id: 'stupet', waves: 25, hp: 1160, hp2: 2450,
      paths: [[[6, -1], [6, 4], [1, 4], [1, 1], [3, 1], [3, 8], [7, 8], [7, 11]]],
      air: [[[6, -1], [1.5, 4], [3, 5], [7, 11]]],
      grid: ['....T...S', 'S.......S', '........T', '.........', '........T', '.........', '.........', '.........', 'T........', '.........', '.........', 'S....S...'] },
    { id: 'tregreina', waves: 20, hp: 420, hp2: 1190,
      paths: [[[1, -1], [1, 2], [4, 2], [4, 8], [1, 8], [1, 11]],
              [[7, -1], [7, 5], [4, 5], [4, 8], [1, 8], [1, 11]]],
      air: [[[1, -1], [4, 2], [4, 8], [1, 11]], [[7, -1], [7, 5], [4, 8], [1, 11]]],
      grid: ['...TT....', '.........', '.........', '.........', 'T........', 'T........', '........T', 'S........', 'T........', '......S.T', '.......TT', '......TT.'] },
    { id: 'labyrinten', waves: 20, hp: 1740, hp2: 2120,
      paths: [[[0, -1], [0, 3], [3, 3], [3, 0], [6, 0], [6, 5], [1, 5], [1, 8], [8, 8], [8, 10], [4, 10], [4, 11]]],
      air: [[[0, -1], [6, 0], [1.5, 8], [4, 11]]],
      grid: ['..S.....S', '........T', '........S', '........S', '.........', '.........', '.........', '.........', '.........', '.........', '.........', 'TSS.....S'] },
    { id: 'toppen', waves: 20, hp: 2240, hp2: 4470,
      paths: [[[4, -1], [4, 10], [8, 10], [8, 2], [1, 2], [1, 7]]],
      air: [[[4, -1], [4.5, 10], [8, 2], [1, 7]]],
      grid: ['TSS...SS.', '.........', '.........', '.........', '.........', '.........', '.........', '.........', 'T........', '.........', 'T........', '....S...S'] },
    { id: 'avgrunnen', waves: 20, hp: 1430, hp2: 2380,
      paths: [[[0, -1], [0, 9], [4, 9], [4, 3]],
              [[8, -1], [8, 9], [4, 9], [4, 3]]],
      air: [[[0, -1], [0, 5.5], [3, 9], [4, 3]], [[8, -1], [8, 5.5], [5, 9], [4, 3]]],
      grid: ['......T..', '.........', '.WW......', '.WW......', '.WWW.....', '...W.....', '..T......', '..T...S..', '.........', '.........', 'WWW......', 'WWTTT....'] },
    { id: 'tronen', waves: 30, hp: 216, hp2: 333,
      paths: [[[1, -1], [1, 3], [4, 3], [4, 6], [1, 6], [1, 9], [4, 9], [4, 11]],
              [[7, -1], [7, 3], [4, 3], [4, 6], [7, 6], [7, 9], [4, 9], [4, 11]],
              [[4, -1], [4, 6], [1, 6], [1, 9], [4, 9], [4, 11]]],
      air: [[[1, -1], [4, 3], [1, 7], [4, 11]], [[7, -1], [4, 3], [7, 7], [4, 11]], [[4, -1], [4, 5], [1, 8], [4, 11]]],
      grid: ['.....S...', 'T........', '.........', '.........', '.........', '.........', 'S.......S', '.........', '.........', '........S', '........S', '.ST....S.'] }
  ];
  // Bonusbrettene. De låses opp med medaljer når spilleren har nådd brettet i open, og teller ikke i rekken på 50.
  // rule: rush (mye gull og bygging overalt), ants (hundrevis av små), solo (bare helten), boss (bare sjefer), dark (tårn ser bare det som er opplyst)
  // endless: starter lett og slutter aldri. Alle møter de samme fiendene, og poengene kan sammenlignes
  const BONUS = [
    { id: 'b_endless', open: 5, price: 0, rule: 'endless', waves: 999, hp: 3, paths: [[[1, -1], [1, 2], [7, 2], [7, 5], [1, 5], [1, 8], [7, 8], [7, 11]]], air: [[[1, -1], [7, 3], [1, 7], [7, 11]]], grid: ['T..S...TT', '.........', '.........', '........T', 'T........', '.........', '........S', 'S........', '.........', '........T', 'TT.......', 'TTT.S...T'] },
    { id: 'b_gold', open: 5, price: 40, rule: 'rush', waves: 10, hp: 45, paths: [[[4, -1], [4, 2], [1, 2], [1, 6], [7, 6], [7, 9], [4, 9], [4, 11]]], air: [[[4, -1], [1, 4], [7, 8], [4, 11]]], grid: Array(12).fill('.........') },
    { id: 'b_long', open: 10, price: 60, waves: 12, hp: 20, paths: [[[0, -1], [0, 1], [8, 1], [8, 3], [0, 3], [0, 5], [8, 5], [8, 7], [0, 7], [0, 9], [8, 9], [8, 11]]], air: [[[0, -1], [7, 3], [1, 7], [8, 11]]], grid: ['.WWWWWWWW', '.........', 'WW.WWW.WW', '.........', 'WWWW.WWWW', '.........', 'W.WWWWW.W', '.........', 'WWW.W.WWW', '.........', 'TT.WWW.W.', 'TTTTWWTT.'] },
    { id: 'b_ants', open: 14, price: 80, rule: 'ants', waves: 12, hp: 40, paths: [[[1, -1], [1, 9], [7, 9], [7, 2], [4, 2], [4, 6]]], air: [[[1, -1], [2, 9], [7, 5], [4, 6]]], grid: ['...T.T..T', '.........', '.........', '.........', '.........', '........T', 'T........', '.........', '.........', '.........', '.........', 'TT.S.S.TT'] },
    { id: 'b_isle', open: 18, price: 100, waves: 12, hp: 22, paths: [[[4, -1], [4, 3], [7, 3], [7, 7], [1, 7], [1, 11]], [[4, -1], [4, 3], [1, 3], [1, 7], [1, 11]]], air: [[[4, -1], [6, 5], [1, 11]], [[4, -1], [1, 5], [1, 11]]], grid: ['WWW...WWW', 'WW.W.W.WW', 'W..W...WW', '.........', '..WWWW..W', 'W.WW..W.W', '..WW..W..', '.........', '..WW..WWW', 'W..WWWW..', '..WWWWW..', 'W.WWWWWWW'] },
    { id: 'b_solo', open: 22, price: 120, rule: 'solo', waves: 10, hp: 1.2, paths: [[[4, -1], [4, 2], [1, 2], [1, 5], [7, 5], [7, 8], [4, 8], [4, 11]]], air: [[[4, -1], [2, 4], [6, 7], [4, 11]]], grid: ['TT..S..TT', 'T.......T', '.........', '........S', '........T', '.........', 'T........', 'TT.......', 'T........', 'TT......T', 'TTT...TTT', 'TTT...TTT'] },
    { id: 'b_boss', open: 26, price: 150, rule: 'boss', waves: 10, hp: 14, paths: [[[7, -1], [7, 2], [1, 2], [1, 5], [7, 5], [7, 8], [1, 8], [1, 11]]], air: [[[7, -1], [1, 3], [7, 7], [1, 11]]], grid: ['S.......S', '.........', '.........', '.........', 'S........', '.........', '........S', '.........', 'S........', '.........', '........S', 'SS.S.S.SS'] },
    { id: 'b_maze', open: 32, price: 190, waves: 12, hp: 130, paths: [[[4, -1], [4, 1], [0, 1], [0, 3], [2, 3], [2, 5], [0, 5], [0, 9], [4, 9], [4, 3], [6, 3], [6, 7], [8, 7], [8, 9], [6, 9], [6, 11]], [[8, -1], [8, 1], [4, 1], [4, 3], [6, 3], [6, 7], [8, 7], [8, 9], [6, 9], [6, 11]]], air: [[[4, -1], [1, 5], [6, 11]], [[8, -1], [5, 5], [6, 11]]], grid: ['SS.S.S.S.', '.........', 'S.S...S.S', '.........', 'S..S.S.S.', '.........', '..S..S..S', '.........', '.S.S...S.', '.........', 'S.S..S..S', 'SSS.S.S.S'] },
    { id: 'b_dark', open: 38, price: 240, rule: 'dark', waves: 12, hp: 360, paths: [[[1, -1], [1, 3], [7, 3], [7, 6], [2, 6], [2, 9], [6, 9], [6, 11]]], air: [[[1, -1], [6, 4], [3, 8], [6, 11]]], grid: ['...T..TTT', '.......TT', '.........', '.........', 'T........', '.........', 'T........', '.........', 'T.......T', 'T........', '........T', 'TT.T...TT'] }
  ];
  Object.assign(MOOD, {
    b_endless: { tag: 'mixed', boss: 'all', list: ['smaa', 'varg', 'smaa:2 ravn:1', 'berg:1 smaa:2', 'skjold:1 varg:1', 'skygge:1 smaa:2', 'dele:1 varg:1', 'berg:2 lege:1', 'grave:1 ravn:1', 'smaa:1 varg:1', 'berg:1 skjold:1 lege:1'] },
    b_gold: { tag: 'mixed', boss: 'slow', list: ['smaa', 'varg', 'berg:1 smaa:1', 'ravn:1 varg:1', 'skjold:1 smaa:1', 'berg:1 varg:1'] },
    b_long: { tag: 'fast', boss: 'rush', list: ['varg', 'varg:1 smaa:1', 'berg', 'varg:2 ravn:1', 'skjold', 'varg:3 lege:1'] },
    b_ants: { tag: 'swarm', boss: 'slow', list: ['smaa', 'varg', 'smaa:2 varg:1', 'smaa:3 ravn:1'] },
    b_isle: { tag: 'air', boss: 'ward', list: ['smaa', 'ravn', 'berg', 'ravn:1 varg:1', 'skjold', 'dele:1 ravn:1'] },
    b_solo: { tag: 'mixed', boss: 'slow', list: ['smaa', 'varg', 'smaa', 'berg:1 smaa:2'] },
    b_boss: { tag: 'heavy', boss: 'all', list: ['konge'] },
    b_maze: { tag: 'dig', boss: 'dig', list: ['varg', 'grave', 'berg:1 smaa:1', 'grave:1 skjold:1', 'ravn', 'dele:1 varg:1'] },
    b_dark: { tag: 'ghost', boss: 'call', list: ['skygge', 'smaa:1 skygge:1', 'varg', 'berg:1 skygge:1', 'ravn', 'skygge:3 lege:1'] }
  });
  const mapOf = id => MAPS.find(m => m.id === id) || BONUS.find(m => m.id === id), isBonus = id => BONUS.some(m => m.id === id);
  // Runde to da spillet hadde 16 brett, for spill som ble lagret underveis
  const OLD2 = [25, 39, 46, 33, 35, 41, 70, 57, 78, 88, 51, 70, 120, 160, 155, 195];
  // Oppgraderingstreet: varige oppgraderinger som gjelder i alle forsøk og temaer.
  // Treet starter i 'camp' og vokser utover. at: [x, y] på trekartet, cost: XP per poeng.
  // need: noder som må ha minst ett poeng først. 'navn!' betyr at noden må være full.
  // Noder i samme gruppe har samme tema. Den første noden i gruppa (gate) åpner den.
  const LONG = [...Array(10)].map((_, i) => 250 + 60 * i); // til de lange nodene ytterst, som skal vare gjennom de siste brettene og runde to
  const TECH = {
    camp:   { g: 'core',    at: [0, 0],   cost: [1] },
    dmg:    { g: 'attack',  at: [0, -2],  cost: [5, 9, 15, 23, 33, 46], need: ['camp'], gate: true },
    rate:   { g: 'attack',  at: [-1, -3], cost: [10, 18, 30, 45], need: ['dmg'] },
    range:  { g: 'attack',  at: [1, -3],  cost: [10, 20, 34], need: ['dmg'] },
    heavy:  { g: 'attack',  at: [0, -4],  cost: [25, 40, 60], need: ['rate!', 'range!'] },
    crit:   { g: 'attack',  at: [-1, -4], cost: [30, 50, 75], need: ['rate'] },
    first:  { g: 'attack',  at: [1, -4],  cost: [30, 50, 75], need: ['range'] },
    finish: { g: 'attack',  at: [1, -5],  cost: [45, 70, 100], need: ['first!'] },
    lv5:    { g: 'master',  at: [0, -7],  cost: [60], need: ['heavy'], gate: true },
    lv6:    { g: 'master',  at: [-1, -8], cost: [130], need: ['lv5', 'heavy!'] },
    vet:    { g: 'master',  at: [1, -8],  cost: [120], need: ['lv5'] },
    mentor: { g: 'master',  at: [0, -8],  cost: [60, 90, 130], need: ['lv5'] },
    myth:   { g: 'master',  at: [-1, -9], cost: [130, 180, 240], need: ['lv6'] },
    legion: { g: 'master',  at: [1, -9],  cost: [90, 130, 180], need: ['vet'] },
    might:  { g: 'legend',  at: [0, -11], cost: LONG, need: ['myth', 'legion'], gate: true },
    valor:  { g: 'legend',  at: [-1, -12], cost: LONG, need: ['might'] },
    swift:  { g: 'legend',  at: [1, -12], cost: LONG, need: ['might'] },
    gold:   { g: 'economy', at: [-2, 0],  cost: [4, 8, 14, 21, 30], need: ['camp'], gate: true },
    tax:    { g: 'economy', at: [-3, -1], cost: [9, 15, 24, 34], need: ['gold'] },
    bounty: { g: 'economy', at: [-3, 1],  cost: [14, 24, 38, 54], need: ['gold!'] },
    sale:   { g: 'economy', at: [-4, 0],  cost: [32, 50, 75], need: ['tax!', 'bounty'] },
    bank:   { g: 'economy', at: [-5, -1], cost: [60, 100], need: ['sale'] },
    scrap:  { g: 'economy', at: [-5, 1],  cost: [40], need: ['sale'] },
    early:  { g: 'economy', at: [-4, -1], cost: [25, 45, 70], need: ['tax'] },
    prize:  { g: 'economy', at: [-4, 1],  cost: [40, 60, 90], need: ['bounty'] },
    luck:   { g: 'economy', at: [-5, 0],  cost: [60, 100, 150], need: ['sale'] },
    lives:  { g: 'defence', at: [0, 2],   cost: [4, 8, 13, 20, 28], need: ['camp'], gate: true },
    crack:  { g: 'defence', at: [-1, 3],  cost: [12, 22, 36, 54], need: ['lives'] },
    repair: { g: 'defence', at: [1, 3],   cost: [12, 24, 40], need: ['lives'] },
    stand:  { g: 'defence', at: [0, 4],   cost: [80], need: ['crack!', 'repair!'] },
    mud:    { g: 'defence', at: [-1, 4],  cost: [40, 65, 95], need: ['crack'] },
    shield: { g: 'defence', at: [1, 4],   cost: [70], need: ['repair'] },
    keep:   { g: 'defence', at: [0, 5],   cost: [90], need: ['stand'] },
    charge: { g: 'power',   at: [2, 0],   cost: [8, 15, 25, 38], need: ['camp'], gate: true },
    long:   { g: 'power',   at: [3, -1],  cost: [14, 24, 38, 55], need: ['charge'] },
    zeal:   { g: 'power',   at: [3, 1],   cost: [14, 26, 42], need: ['charge'] },
    ready:  { g: 'power',   at: [4, 0],   cost: [70], need: ['long!', 'zeal'] },
    pulse:  { g: 'power',   at: [4, -1],  cost: [45, 70, 100], need: ['long'] },
    mint:   { g: 'power',   at: [4, 1],   cost: [30, 50, 75], need: ['zeal'] },
    echo:   { g: 'power',   at: [5, 0],   cost: [60, 90, 130], need: ['ready'] },
    elem:   { g: 'element', at: [7, 0],   cost: [80], need: ['echo'], gate: true },
    cold:   { g: 'element', at: [8, -1],  cost: [60, 95, 140], need: ['elem'] },
    arc:    { g: 'element', at: [8, 0],   cost: [70, 110, 160], need: ['elem'] },
    tox:    { g: 'element', at: [8, 1],   cost: [60, 95, 140], need: ['elem'] },
    storm:  { g: 'element', at: [9, 0],   cost: [200], need: ['cold!', 'tox!'] },
    hunt:   { g: 'hunt',    at: [-7, 0],  cost: [80], need: ['luck'], gate: true },
    hsmaa:  { g: 'hunt',    at: [-8, -1], cost: [40, 65, 95], need: ['hunt'] },
    hvarg:  { g: 'hunt',    at: [-8, 0],  cost: [40, 65, 95], need: ['hunt'] },
    hravn:  { g: 'hunt',    at: [-8, 1],  cost: [40, 65, 95], need: ['hunt'] },
    hkonge: { g: 'hunt',    at: [-9, 0],  cost: [80, 120, 170], need: ['hvarg!'] },
    crew:   { g: 'tactics', at: [0, 7],   cost: [90], need: ['keep'], gate: true },
    team:   { g: 'tactics', at: [-1, 8],  cost: [60, 95, 140], need: ['crew'] },
    mixed:  { g: 'tactics', at: [0, 8],   cost: [60, 95, 140], need: ['crew'] },
    solo:   { g: 'tactics', at: [1, 8],   cost: [60, 95, 140], need: ['crew'] },
    march:  { g: 'tactics', at: [0, 9],   cost: [160, 230], need: ['mixed!'] }
  };
  // Hvert tårn har sin egen gruppe med ni noder: _d skade, _r fart, _s særtrekk, _k toppen,
  // _a og _b styrker hver sin spesialisering, _x gir billigere nivåer og _v gir høyere startnivå. Nye tårn låses opp av gruppas første node.
  // [gate-kostnad, x, y, retning, krav, antall poeng i spesialnoden, låst fra start]
  const GROUPS = {
    bue: [5, 3, -3, [1, 0], 'range', 3], snipe: [22, 4, -6, [0, -1], 'bue_d', 3, 1],
    ild: [12, -3, -3, [-1, 0], 'rate', 3, 1], stein: [6, -4, -6, [0, -1], 'ild_s', 3],
    gift: [6, -3, 3, [-1, 0], 'crack', 3], lyn: [32, -4, 6, [0, 1], 'gift_s', 2, 1],
    frost: [6, 3, 3, [1, 0], 'repair', 3], horn: [38, 4, 6, [0, 1], 'frost_s', 3, 1]
  };
  for (const [type, [gc, x, y, f, need, n, shut]] of Object.entries(GROUPS)) {
    const side = f[0] ? [0, f[1] || (y < 0 ? -1 : 1)] : [-1, 0], at = (a, b) => [x + f[0] * a + side[0] * b, y + f[1] * a + side[1] * b], gate = shut ? type : type + '_g', near = !!f[0];
    // I de innerste gruppene fører den ytterste sidenoden videre til neste gruppe
    const out = GROUPS[Object.keys(GROUPS).find(k => GROUPS[k][4].startsWith(type + '_'))], far = out ? out[4].slice(-1) : 'd';
    TECH[gate] = { g: type, at: [x, y], cost: [gc], need: [need], gate: true, tower: type };
    TECH[type + '_d'] = { g: type, at: at(1, far === 'd' ? 1 : -1), cost: [8, 13, 20, 30, 42], need: [gate], of: type };
    TECH[type + '_s'] = { g: type, at: at(1, far === 'd' ? -1 : 1), cost: [10, 20, 34].slice(0, n), need: [gate], of: type };
    TECH[type + '_r'] = { g: type, at: at(1, 0), cost: [12, 22, 36], need: [gate], of: type };
    TECH[type + '_k'] = { g: type, at: at(2, 0), cost: [near ? 65 : 80], need: near ? [type + '_r!'] : [type + '_d!', type + '_s!'], of: type };
    const sd = far === 'd' ? 1 : -1;
    TECH[type + '_b'] = { g: type, at: at(2, sd), cost: [25, 45, 70], need: [type + '_d!'], of: type };
    TECH[type + '_a'] = { g: type, at: at(2, -sd), cost: [25, 45, 70].slice(0, type === 'bue' ? 2 : 3), need: [type + '_s!'], of: type };
    TECH[type + '_x'] = { g: type, at: at(3, -sd), cost: [22, 38, 60], need: [type + '_a'], of: type };
    TECH[type + '_v'] = { g: type, at: at(3, 0), cost: [near ? 90 : 110], need: [type + '_k'], of: type };
    TECH[type + '_m'] = { g: type, at: at(3, sd), cost: [55, 80, 110, 145, 185], need: [type + '_b'], of: type }; // versjon 26
    TECH[type + '_u'] = { g: type, at: at(4, sd), cost: [320], need: [type + '_m!'], of: type };
  }
  // Versjon 25: seks grupper ytterst, mellom de gamle gruppene og Legends. Hver har en port og fem noder med tre poeng
  const OUTER = {
    volley: [[4, -11], [0, -1], 'snipe_k', 'vol', ['vsp', 'vbo', 'vrg', 'vend', 'vop']],
    brew:   [[11, 0], [1, 0], 'storm', 'alc', ['apo', 'afr', 'abu', 'aly', 'ajump']],
    trade:  [[-11, 0], [-1, 0], 'hkonge', 'tra', ['tdig', 'tinc', 'tlu', 'tup', 'tcard']],
    ward:   [[0, 11], [0, 1], 'march', 'wat', ['wboss', 'wrest', 'wpow', 'wslow', 'wback']],
    company:[[8, 4], [1, 0], 'frost_v', 'com', ['cdmg', 'chp', 'cmen', 'clv', 'cspd']],
    craft:  [[-8, -4], [-1, 0], 'ild_v', 'cra', ['cold1', 'cnew', 'chigh', 'cspec', 'ccrit']],
    // Versjon 26: fem rimeligere grupper i de tomme hjørnene, nær midten av treet
    scouts: [[8, -4], [1, 0], 'bue_v', 'sco', ['ssky', 'sgho', 'sfar', 'snew', 'sone'], 1],
    siege:  [[-4, -11], [0, -1], 'stein_k', 'sie', ['spl', 'sarm', 'sslow', 'scrowd', 'scat'], 1],
    rites:  [[-8, 4], [-1, 0], 'gift_v', 'rit', ['rpsn', 'rkil', 'rsun', 'rheal', 'rlife'], 1],
    tempest:[[-4, 11], [0, 1], 'lyn_k', 'tem', ['tch', 'tfast', 'tboss', 'tclean', 'tbolt'], 1],
    band:   [[4, 11], [0, 1], 'horn_k', 'ban', ['bnew', 'bpay', 'bnear', 'btop', 'bhero'], 1]
  };
  for (const [g, [[x, y], [fx, fy], need, gate, ids, mid]] of Object.entries(OUTER)) {
    const at = (a, b) => [x + fx * a + (fx ? 0 : b), y + fy * a + (fx ? b : 0)], spot = [at(1, -1), at(1, 0), at(1, 1), at(2, -1), at(2, 1)], one = ['tcard', 'vop', 'ajump', 'wback', 'sone', 'scat', 'rlife', 'tbolt', 'bhero'];
    TECH[gate] = { g, at: [x, y], cost: mid ? [80, 105, 130] : [120, 150, 180], need: [need], gate: true };
    ids.forEach((id, i) => { TECH[id] = { g, at: spot[i], cost: one.includes(id) ? [mid ? 250 : 300] : mid ? i < 3 ? [90, 120, 150] : [120, 155, 190] : i < 3 ? [130, 165, 200] : [160, 205, 250], need: [i < 3 ? gate : i === 3 ? ids[0] : ids[2]] }; });
  }
  // Den legendariske noden åpner seg når resten av treet er fullt
  TECH.crown = { g: 'crown', at: [0, -14], cost: [1000], need: [], all: true };
  const treeSize = Object.keys(TECH).reduce((a, id) => a + (TECH[id].all ? 0 : TECH[id].cost.length), 0), treeHas = tech => Object.keys(TECH).reduce((a, id) => a + (TECH[id].all ? 0 : Math.min(TECH[id].cost.length, tech[id] || 0)), 0);
  // Oppgraderingene til de nye tårnene: fem for hvert, utenfor selve treet, så den legendariske noden fortsatt bare krever treet.
  // d gir skade (eller sterkere virkning), r fart (billigere for gullgruven, lenger for utkikken), s særtrekket, a og b hver sin spesialisering
  const EXTRA = {};
  Object.keys(MORE).forEach((type, i) => { const k = 1 + 0.07 * i, c = l => l.map(n => Math.round(n * k)); for (const [q, cost] of Object.entries({ d: [10, 18, 28, 42, 60], r: [16, 30, 48], s: [16, 30, 48], a: [30, 55, 85], b: [30, 55, 85] })) EXTRA[type + '_' + q] = { g: type, of: type, cost: c(cost), need: q === 'a' ? [type + '_s'] : q === 'b' ? [type + '_d'] : [] }; });
  const nodeOf = id => TECH[id] || EXTRA[id];
  // Tårnene spilleren har, hvor mange som kan være med i en runde, og om et nytt tårn er åpnet
  const towerOpen = (p, type) => MORE[type] ? roundOpen(p) || openTo(p) >= MORE[type].open : !TECH[type] || (p.tech[type] || 0) > 0;
  const towersOf = p => Object.keys(TOWERS).filter(t => towerOpen(p, t)), slotsOf = p => SLOTS.find(q => openTo(p) + 1 >= q[0])[1];
  // Forslag til hvilke tårn som skal med: dekk fiendene på brettet, først det som mangler mest. Alltid minst ett billig tårn
  function suggest(mapId, own, n) {
    if (own.length <= n) return own.slice(); const rankT = goodFor(mapId), m = MOOD[mapId], foes = [...new Set([...(m ? m.list.join(' ').match(/[a-zæøå]+/g) : ['smaa', 'varg', 'berg', 'ravn']), 'konge'])], out = own.includes('bue') ? ['bue'] : [];
    const left = () => own.filter(t => !out.includes(t)), hits = (t, f) => (GOOD[f] || []).includes(t), at = t => { const i = rankT.indexOf(t); return i < 0 ? 99 : i; };
    while (out.length < n) {
      const cover = f => out.filter(t => hits(t, f)).length, aid = out.filter(t => AID.includes(t)).length, worth = t => foes.reduce((a, f) => a + (hits(t, f) ? 1 / (1 + 2 * cover(f)) : 0), 0) + (AID.includes(t) && !aid && out.length >= 4 ? 1.1 : 0) + (t === 'sjel' ? 0.5 : 0) - at(t) * 0.01 - (TOWERS[t].cost > 140 ? 0.4 : 0);
      out.push(left().sort((a, b) => worth(b) - worth(a))[0]);
    }
    return own.filter(t => out.includes(t));
  }
  const AID = ['horn', 'utkikk', 'merke', 'gruve', 'vind'];
  // Det som er valgt, eller forslaget når spilleren ikke har valgt selv. Mangler det noen, fylles plassene
  function deckOf(p, mapId) { const own = towersOf(p), n = slotsOf(p), d = (p.deck || []).filter(t => own.includes(t)).slice(0, n); if (!d.length) return suggest(mapId, own, n); for (const t of suggest(mapId, own, own.length > n ? n : own.length)) if (d.length < Math.min(n, own.length) && !d.includes(t)) d.push(t); for (const t of own) if (d.length < Math.min(n, own.length) && !d.includes(t)) d.push(t); return own.filter(t => d.includes(t)); }
  const needOf = q => [q.replace('!', ''), q.endsWith('!')];
  const techCost = (tech, id) => nodeOf(id).cost[tech[id] || 0] || null;
  const techMet = (tech, q) => { const [id, full] = needOf(q); return (tech[id] || 0) >= (full ? nodeOf(id).cost.length : 1); };
  const techOpen = (tech, id) => nodeOf(id).all ? treeHas(tech) >= treeSize : (nodeOf(id).need || []).every(q => techMet(tech, q));
  const techSpent = tech => [...Object.keys(TECH), ...Object.keys(EXTRA)].reduce((a, id) => a + nodeOf(id).cost.slice(0, tech[id] || 0).reduce((x, y) => x + y, 0), 0);
  // Det første treet (20 noder) byttes ut: alt som var brukt der, gis tilbake som XP.
  const OLD = { gold: [6, 10, 15, 22, 30], tax: [10, 16, 24, 34], bounty: [18, 28, 40, 55], sale: [35, 55, 80], bank: [70, 110], dmg: [6, 10, 16, 24, 34, 46], rate: [14, 22, 34, 48], range: [20, 34, 50], lv5: [50], lv6: [120], ild: [12], snipe: [20], lyn: [30], horn: [45], vet: [130], lives: [5, 9, 14, 20, 28], charge: [12, 20, 30, 42], long: [18, 28, 42, 60], crack: [35, 55, 80, 110], stand: [90] };
  function upgradeProgress(p) {
    if (p.tree === 2) return p;
    const back = Object.keys(OLD).reduce((a, id) => a + OLD[id].slice(0, (p.tech || {})[id] || 0).reduce((x, y) => x + y, 0), 0);
    return { ...p, gems: (p.gems || 0) + back, tech: {}, tree: 2 };
  }
  // Rekkefølgen fra da spillet hadde åtte brett. Finner det lengste brettet spilleren alt hadde åpnet,
  // og regner et brett som fullført når rekorden holder til det nye antallet bølger.
  const FIRST8 = ['dalen', 'fjellet', 'elva', 'krysset', 'fjorden', 'tvilling', 'myra', 'porten'];
  function moreMaps(p) {
    if (p.reach) return p;
    let n = 0; while (n < 7 && p.done.includes(FIRST8[n])) n++;
    const done = MAPS.filter(m => p.done.includes(m.id) || ((p.best || {})[m.id] || 0) >= m.waves).map(m => m.id);
    return { ...p, done, reach: FIRST8[n] };
  }
  // Slår sammen framgangen fra to enheter. Den som har tjent mest beholder treet og helten, og får XP-en den andre har tjent
  // siden base (XP tjent sist de var like). Det den andre kjøpte, kommer altså tilbake som XP. Brett, stjerner og rekorder legges sammen.
  // Heltene slås sammen én og én: den enheten som har tjent mest med helten, gir både oppgraderingene og XP-en
  function bothHeroes(top, low) {
    const heroes = {}, hxp = {}, hgot = {}, hstars = {}; let any = false;
    for (const id in HEROES) {
      const got = p => (p.hgot || {})[id] || 0, own = p => id === 'kriger' ? p.hero : (p.heroes || {})[id], q = got(low) > got(top) ? low : top;
      if (got(q)) { any = true; hgot[id] = got(q); hxp[id] = (q.hxp || {})[id] || 0; } if (id !== 'kriger' && (own(q) || own(top) || own(low))) { any = true; heroes[id] = own(q) || own(top) || own(low); }
      const x = (top.hstars || {})[id], y = (low.hstars || {})[id]; if (x || y) { any = true; hstars[id] = { ...x }; for (const k in y) hstars[id][k] = Math.max(hstars[id][k] || 0, y[k]); }
    }
    const q = ((low.hgot || {}).kriger || 0) > ((top.hgot || {}).kriger || 0) ? low : top; return any ? { heroes, hxp, hgot, hstars, ...(q.hero ? { hero: q.hero } : {}) } : {};
  }
  // De ti beste forsøkene i endeløs modus. id er frøet til kampen, så det samme forsøket aldri står to ganger
  const bestRuns = list => { const by = {}; for (const r of list) if (r && r.p > 0 && !(by[r.id] && by[r.id].p >= r.p)) by[r.id] = r; return Object.values(by).sort((a, b) => b.p - a.p).slice(0, 10); };
  // Uten slutt på vanlige brett: de tre beste forsøkene for hvert brett ligger i p.ends, med samme navn på brettet som i done. Endeløs vakt ligger i p.runs
  const runsOf = (p, m) => (m === 'b_endless' ? p.runs : (p.ends || {})[m]) || [];
  const putRun = (p, m, r) => { const l = bestRuns([...runsOf(p, m), r]); if (m === 'b_endless') p.runs = l; else p.ends = { ...p.ends, [m]: l.slice(0, 3) }; };
  // Det beste forsøket på hvert brett. Summen av bølgene er det spilleren har på totaltavlen
  const bestEnds = p => [...(runsOf(p, 'b_endless').length ? ['b_endless'] : []), ...Object.keys(p.ends || {})].map(m => ({ m, ...runsOf(p, m)[0] })).filter(r => r.w > 0);
  // Egne brett: koden er navnet, og den nyeste raden vinner, også når den sier at brettet er slettet (x)
  const bothMaps = (a = [], b = []) => { const by = {}; for (const q of [...a, ...b]) if (q && q.c && !(by[q.c] && by[q.c].at >= q.at)) by[q.c] = q; return Object.values(by).sort((a, b) => b.at - a.at).slice(0, 60); };
  // Fra versjon 25: utstyr og bonusbrett som er låst opp (own), achievements (ach) og det heltene har på seg (look)
  function extras(top, low) {
    const out = {}, both = (a = {}, b = {}) => { const q = { ...a }; for (const k in b) q[k] = typeof b[k] === 'object' && b[k] ? both(q[k] || {}, b[k]) : typeof b[k] === 'number' ? Math.max(q[k] || 0, b[k]) : q[k] || b[k]; return q; };
    if (top.own || low.own) out.own = [...new Set([...(top.own || []), ...(low.own || [])])];
    if (top.ach || low.ach) out.ach = both(top.ach, low.ach);
    if (top.runs || low.runs) out.runs = bestRuns([...(top.runs || []), ...(low.runs || [])]);
    if (top.ends || low.ends) { out.ends = {}; for (const m in { ...top.ends, ...low.ends }) out.ends[m] = bestRuns([...runsOf(top, m), ...runsOf(low, m)]).slice(0, 3); }
    for (const k of ['met', 'days', 'trips', 'hard', 'kids']) if (top[k] || low[k]) out[k] = both(top[k], low[k]);
    if (top.maps || low.maps) out.maps = bothMaps(top.maps, low.maps);
    if (top.look || low.look) out.look = { ...low.look, ...top.look };
    return out;
  }
  function mergeProgress(a, b, base = 0) {
    const fix = p => moreMaps(upgradeProgress({ gems: 0, tech: {}, ...p, earned: p.earned || 0, done: p.done || [], best: p.best || {} }));
    a = fix(a); b = fix(b); const [top, low] = a.earned > b.earned || a.earned === b.earned && (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a], gain = Math.max(0, low.earned - base);
    const most = (x = {}, y = {}) => { const q = { ...x }; for (const k in y) q[k] = Math.max(q[k] || 0, y[k]); return q; }, ch = { ...low.ch, ...top.ch };
    for (const k in ch) ch[k] = [...new Set([...((top.ch || {})[k] || []), ...((low.ch || {})[k] || [])])];
    const spot = p => MAPS.findIndex(m => m.id === p.reach);
    return { ...low, ...top, gems: top.gems + gain, earned: top.earned + gain, done: [...new Set([...top.done, ...low.done])], best: most(top.best, low.best), stars: most(top.stars, low.stars), ch, seen: { ...low.seen, ...top.seen }, reach: spot(low) > spot(top) ? low.reach : top.reach, hero: heroSpent(low.hero) > heroSpent(top.hero) ? low.hero : top.hero || low.hero, ...bothHeroes(top, low), ...extras(top, low), at: Date.now() };
  }
  // Et brett er åpent når brettet foran, eller et senere brett, er fullført eller var åpnet før.
  const openTo = p => Math.min(MAPS.length - 1, Math.max(0, MAPS.findIndex(m => m.id === p.reach), ...p.done.map(id => MAPS.findIndex(m => m.id === id) + 1)));
  // XP for én slått bølge. Sene bølger og sene brett gir mer.
  // far sier hvor langt ute i spillet et brett er, og styrer XP-en. Brett 1 til 7 stiger med ett om gangen, så litt roligere fra brett 8 og enda roligere etter brett 16, så treet rekker til alle 50 og runde to.
  // Runde to er de samme brettene med seigere fiender (hp2 i MAPS), og fortsetter der brett 50 slapp.
  const far = (mapId, round) => { const i = Math.max(0, MAPS.findIndex(m => m.id === mapId)), top = MAPS.length - 1, one = i => i < 7 ? i : i < 16 ? 6 + (i - 6) * 0.85 : 13.65 + (i - 15) * 0.42; return round === 2 ? one(top) + i * 0.18 : one(i); };
  const gemsFor = (mapId, n, round) => Math.round(Math.ceil(n / 4) * (1 + 0.15 * far(mapId, round)));
  // Ekstra XP: stjerne to og tre på et brett, og første gang en utfordring klares
  const starXp = (mapId, round) => Math.round(5 + 2 * far(mapId, round)), challengeXp = (mapId, c, round) => Math.round((15 + 3 * far(mapId, round)) * (0.6 + 2 * CHALLENGES[c]));
  const firstWin = (mapId, round) => Math.round(15 + 3 * far(mapId, round));
  // I framgangen heter et brett i runde to «dalen#2», i done, best, stars og ch
  const keyOf = (mapId, round) => round === 2 ? mapId + '#2' : mapId;
  const roundOpen = p => p.done.includes(MAPS[MAPS.length - 1].id);
  const openTo2 = p => roundOpen(p) ? Math.min(MAPS.length - 1, Math.max(0, ...MAPS.map((m, i) => p.done.includes(keyOf(m.id, 2)) ? i + 1 : 0))) : -1;

  function measure(pts) {
    const seg = []; let len = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay);
      seg.push({ ax, ay, dx: (bx - ax) / l, dy: (by - ay) / l, l, at: len }); len += l;
    }
    return { seg, len };
  }
  function at(route, d) {
    let s = route.seg[0];
    for (const q of route.seg) if (d >= q.at) s = q;
    const k = Math.min(d - s.at, s.l);
    return { x: s.ax + s.dx * k, y: s.ay + s.dy * k, dx: s.dx, dy: s.dy };
  }
  // Hvor langt til siden fiendene går, i ruter. Hver fiende holder sin egen linje.
  const WIDE = { konge: 0, berg: 0.07, dele: 0.1, unge: 0.2, ravn: 0.26 };
  function pathCells(map) {
    const set = new Set();
    for (const p of map.paths) for (const s of measure(p).seg)
      for (let k = 0; k <= s.l; k++) set.add((s.ax + s.dx * k) + ',' + (s.ay + s.dy * k));
    return set;
  }
  function moodWave(mood, n, last, kings) {
    const boss = n === last || n % 10 === 0, ease = [1, 1, 1.05, 0.8, 1.15][n % 5], budget = (220 + 40 * n + 8.5 * n * n) * ease * (boss ? 0.35 : 1), out = [];
    const mix = mood.list[(n - 1) % mood.list.length].split(' ').map(q => { const [t, k] = q.split(':'); return [ON.foes ? t : PLAIN[t] || t, +(k || 1)]; }).flatMap(([t, k]) => t === 'dele' ? [[t, k * 0.72], ['smaa', k * 0.28]] : [[t, k]]), all = mix.reduce((a, q) => a + q[1], 0);
    if (boss) out.push(['konge', n === last ? kings : 1, 7, 0]);
    mix.forEach(([t, k], i) => { const c = Math.max(1, Math.min(46, Math.round(budget * k / all / WORTH[t]))), span = 6 + n * 0.32; out.push([t, c, Math.max(0.24, Math.min(2.2, span / c)), (boss ? 3 : 0) + i * 2.5]); });
    return out;
  }
  // Større bølger: size ganger så mange fiender, og litt lenger mellom hver. Hver fiende tåler hp ganger så mye. Siste tall er andelen av gull, kampglød og soloppgang hver fiende gir, så summen er den samme.
  const CROWD = { size: 1.8, gap: 1.5, top: 60, hp: 0.7 };
  const crowdGroups = (n, last, id) => { const g = plainGroups(n, last, id); return ON.crowd ? g.map(([t, c, gap, wait]) => { if (t === 'konge') return [t, c, gap, wait]; const k = Math.max(c, Math.min(CROWD.top, Math.round(c * CROWD.size))); return [t, k, gap * CROWD.gap, wait * CROWD.size, c / k]; }).map(([t, c, gap, wait, part]) => id === 'b_ants' && t !== 'konge' ? [t, Math.round(c * 2.6), gap / 2.6, wait, part / 2.6] : [t, c, gap, wait, part]) : g; };
  // Høyst én helbreder per seks andre fiender, spredt utover hele bølgen så de ikke holder hverandre i live. Resten byttes mot flere av de andre i bølgen, og gullet i bølgen er det samme.
  const HEALERS = { per: 6, most: 80, part: 0.7 };
  function waveGroups(n, last, id) {
    const g = crowdGroups(n, last, id), h = g.find(q => q[0] === 'lege'), rest = g.filter(q => q[0] !== 'lege' && q[0] !== 'konge'); if (!h || !rest.length) return g;
    const gold = l => l.reduce((a, [t, c, , , part = 1]) => a + FOES[t].gold * c * part, 0), all = rest.reduce((a, q) => a + q[1] * WORTH[q[0]], 0);
    const swap = top => rest.map(([t, c, gap, wait, part = 1]) => { const k = Math.max(c, Math.min(HEALERS.most, Math.round(c * (1 + (h[1] - top) * WORTH.lege * HEALERS.part / all)))); return [t, k, gap * c / k, wait, part]; });
    let top = h[1]; while (top > 1 && swap(top).reduce((a, q) => a + q[1], 0) < top * HEALERS.per) top--;
    const more = swap(top), end = Math.max(h[3] + h[1] * h[2], ...more.map(q => q[3] + q[1] * q[2])), few = ['lege', top, (end - h[3]) / top, h[3], h[4]], f = (gold([...rest, h]) - gold([few])) / gold(more);
    return g.map(q => q === h ? few : q[0] === 'konge' ? q : (([t, c, gap, wait, part]) => [t, c, gap, wait, part * f])(more[rest.indexOf(q)]));
  }
  function plainGroups(n, last, id) {
    const b = BONUS.find(m => m.id === id); if (b && b.rule === 'boss') return [['konge', n === last ? 3 : 1 + (n > 3) + (n > 7), 6, 0]];
    if (ON.waves && MOOD[id]) return moodWave(MOOD[id], n, last, 1);
    if (n <= WAVES.length) return n === last && !WAVES[n - 1].some(g => g[0] === 'konge') ? [...WAVES[n - 1], ['konge', 1, 1, 6]] : WAVES[n - 1];
    const k = n - WAVES.length, g = [['berg', 14 + k * 2, 0.7, 0], ['smaa', 24 + k * 3, 0.25, 4]];
    g.push(k % 2 ? ['ravn', 14 + k * 2, 0.5, 6] : ['varg', 20 + k * 2, 0.3, 6]);
    if (k % 5 === 0) g.push(['konge', 1 + k / 5, 5, 2]);
    return g;
  }

  // tech: { id: trinn } fra oppgraderingstreet. Uten tech er alt åpent (og spill lagret før treet fantes virker som før).
  // opts: { ch: [utfordringer], seed: tall for kortene }
  // Bålet kaster klumper med ild som lager brennende felter på veien. wait: tid mellom kastene (i vanlige slag), r: feltets størrelse mot rekkevidden, dmg: skaden mot et vanlig slag
  const EMBER = { fly: 0.6, wait: 2.4, time: 3.4, r: 0.36, dmg: 1.1 };
  // Laseren (sci-fi) tenner bakken på samme måte, nesten med en gang. Bremsetårnet lager felt som bremser: wait er tiden mellom hvert, more hvor lenge feltet ligger utover bremsetiden
  const LASER = { fly: 0.34 }, POOL = { fly: 0.5, wait: 2.2, more: 2.3, r: 1.05 };
  const LINK = { more: 0.15, top: 4 }, STACK = [1, 0.5, 0.3]; // strøm som lenkes sammen, og hva det første, andre og tredje støttetårnet teller
  // steep gjør at veksten øker etter bølge 20, så alle forsøk tar slutt
  const ENDLESS = { grow: 1.21, steep: 1.004, wave: 10 }; // hvor mye seigere hver bølge er, og poeng per bølge (ganger bølgens nummer)
  const OIL = { fly: 0.6, most: 2 }; // hvor lenge en klump er i lufta, og hvor mange det er i hvert kast
  // mode er tom på vanlige brett og bonusbrett. 'daily', 'trip', 'own' og 'test' får brettet sitt i opts.plan: { id, mood, waves, hp, rule, paths, air, grid }.
  // mood er navnet på brettet bølgene er lånt fra. Planen følger med i lagringen.
  function create(mapId, saved, theme, tech, opts = {}) {
    const plan = saved ? saved.plan : opts.plan, map = plan || mapOf(saved ? saved.map : mapId) || MAPS[0], rule = map.rule, tune = map.mood || map.id;
    const ground = map.paths.map(measure), sky = map.air.map(measure), onPath = pathCells(map);
    const s = saved ? JSON.parse(JSON.stringify(saved)) : {
      v: 4, map: map.id, theme: theme || 'troll', time: 0, gold: 160, lives: 20, wave: 0, kills: 0, sun: 0, sunT: 0,
      id: 1, busy: false, over: null, endless: false, towers: [], foes: [], shots: [], queue: [],
      tech: tech ? { ...tech } : null, cls: ON.heroes && HEROES[opts.cls] ? opts.cls : 'kriger', build: opts.hero ? JSON.parse(JSON.stringify(opts.hero)) : null, paid: 0, last: map.waves, ch: (ON.challenges && opts.ch || []).filter(c => CHALLENGES[c]), round: opts.round === 2 && !isBonus(map.id) ? 2 : 1, seed: opts.seed || Math.floor(Math.random() * 1e9) + 1,
      ...(plan ? { plan: JSON.parse(JSON.stringify(plan)), mode: opts.mode || 'own', info: opts.info } : {}), ...(opts.deck ? { deck: opts.deck.filter(t => TOWERS[t]), slots: opts.slots || opts.deck.length } : {}), ...(opts.kid ? { kid: 1 } : {}), ...(opts.mods ? { mods: opts.mods.filter(k => MODS[k]) } : {}), ...(ON.levels && !plan && !isBonus(map.id) && DIFF[opts.diff] && opts.diff !== 'normal' ? { diff: opts.diff } : {})
    };
    const mode = s.mode || null, test = mode === 'test', free = !!mode || isBonus(map.id), grade = DIFF[s.diff] || DIFF.normal; // free: gir verken medaljer eller XP
    const mod = (k, no = 1) => (s.mods || []).reduce((a, m) => MODS[m][k] ? a * MODS[m][k] : a, no);
    if (!HEROES[s.cls]) s.cls = 'kriger'; const cls = s.cls, C = HEROES[cls], pk = (c, i, w) => cls === c && deep(i, w), tal = (i, w) => pk('kriger', i, w);
    const glory = k => 1 + (ON.path ? gloryOf(s.build, k) : 0);
    const pts = k => ON.path && s.build && s.build[k] || 0, deep = (i, w) => ON.path && !!s.build && (s.build.t || [])[i - 1] === w && heroPts(s.build) >= i * PATH.talent; // talent nummer i
    const rank = id => s.tech && s.tech[id] || 0;
    if (!saved) { s.gold += 25 * rank('gold') + 10 * rank('camp'); s.lives += 3 * rank('lives') + 2 * rank('wat'); s.gold += 20 * rank('tra'); if (rule === 'rush') s.gold += 2600; if ((s.mods || []).includes('rich')) s.gold += MODS.rich.gold; if (test) s.gold = 99999; if (grade.lives && !opts.lives) s.lives += grade.lives; }
    // Felter som kom til senere. Et spill lagret før de fantes, får dem her.
    s.ch = s.ch || []; const has = c => s.ch.includes(c); if (!saved && has('life')) s.lives = 1; if (!saved && (s.mods || []).includes('glass')) s.lives = MODS.glass.lives; if (!saved && opts.lives) s.lives = opts.lives;
    if (!s.tough) s.tough = s.round !== 2 ? map.hp : saved ? OLD2[MAPS.indexOf(map)] || map.hp2 : map.hp2; // et påbegynt spill beholder styrken det startet med
    if (s.endless && s.kills0 === undefined) s.kills0 = s.kills; // lagret før uten slutt fikk egne poeng
    if (!s.life0) s.life0 = saved ? 20 + 3 * rank('lives') : s.lives;
    s.seed = s.seed || 1; s.cards = s.cards || []; s.units = s.units || []; s.bombs = s.bombs || []; s.oil = s.oil || []; s.fields = s.fields || []; s.by = s.by || {}; s.leaks = s.leaks || {}; s.gone = s.gone || []; s.made = s.made || {}; s.lost = s.lost || 0; s.work = s.work || {}; s.cd = s.cd || { men: 12, hit: 18 }; if (s.cd.ult === undefined) s.cd.ult = 15; s.guns = s.guns || []; s.traps = s.traps || []; s.rolls = s.rolls || []; s.mines = s.mines || []; s.blades = s.blades || []; s.slams = s.slams || []; const kit = ON.kits && ON.hero ? KITS[cls] : OLDKIT, SUN = SUNS[kit.sun], sunny = k => s.sunT > 0 && kit.sun === k;
    const card = id => s.cards.reduce((a, c) => a + (c === id ? 1 : 0), 0);
    if (ON.hero && !s.hero) { const p = at(ground[0], ground[0].len * 0.55); s.hero = { x: p.x, y: p.y, tx: p.x, ty: p.y, lv: 1, xp: 0, hp: C.hp, cool: 0, back: 0, last: -9, aim: 0, busy: -9 }; }
    if (!ON.hero) s.hero = null;
    const last = s.last || 20, sunNeed = Math.round(SUN_NEED * (1 - 0.1 * rank('charge')) * mod('sun')), sunTime = SUN_TIME + 0.5 * rank('long');
    if (!saved && rank('ready')) s.sun = sunNeed;
    const topLv = Math.min(has('low') ? 3 : 9, s.tech ? 4 + rank('lv5') + rank('lv6') : 6), tough = s.tech || rule ? s.tough : 1;
    const share = f => f.part || 1;
    const hpScale = n => test ? s.power || 1 : mod('hp') * grade.hp * hpAt(n);
    const hpAt = n => rule === 'endless' ? tough * Math.pow(ENDLESS.grow, n - 1) * Math.pow(ENDLESS.steep, Math.max(0, n - 20) ** 2) * (1 + 0.2 * card('r_hp')) : tough * Math.pow(1.135, n - 1) * (n > 20 ? Math.pow(1.06, n - 20) : 1) * (s.endless ? Math.pow(ENDLESS.steep, Math.max(0, n - last) ** 2) : 1) * (has('hard') ? 1.4 : 1) * (1 + 0.2 * card('r_hp'));
    const xpRate = () => 1 + s.ch.reduce((a, c) => a + CHALLENGES[c], 0) + RISK_XP * RISKS.reduce((a, c) => a + card(c), 0);
    const kindsFull = type => has('few') && !s.towers.some(t => t.type === type) && new Set(s.towers.map(t => t.type)).size >= 3;
    const mine = type => (s.deck ? s.deck.includes(type) : !s.tech || !MORE[type]) && (s.kid || MORE[type] || !s.tech || !TECH[type] || rank(type) > 0 || !!s.deck && !!mode); // er tårnet med i denne runden
    const unlocked = type => !(type === 'kjempe' && s.towers.some(t => t.type === 'kjempe')) && (test || rule !== 'solo' && !kindsFull(type) && mine(type));
    const listPrice = type => Math.round(TOWERS[type].cost * (1 - 0.05 * rank('sale') - 0.1 * rank(type + '_g')) * (type === 'gruve' ? 1 - 0.04 * rank('gruve_r') : 1) * Math.pow(0.88, card('cheap')));
    const spread = type => ON.match ? 1 + 0.12 * Math.max(0, s.towers.filter(t => t.type === type).length - 2) : 1; // fra det tredje like tårnet blir hvert nytt 12 % dyrere, så det lønner seg å blande
    const price = type => (c => rank('crew') && !s.free ? Math.max(0, c - 150) : c)(Math.round(listPrice(type) * spread(type) * (1 - 0.03 * rank('bnew')) * (pk('bygger', 2, 'c') ? 0.9 : 1))); // «crew»: det første tårnet er gratis (kjempen får 150 i avslag)
    const startLv = type => rank('vet') + rank(type + '_v');
    const earn = (g, k = 1) => { s.frac = (s.frac || 0) + g * k * mod('pay') * (1 + 0.08 * rank('bounty')) * Math.pow(0.75, card('r_gold')); const w = Math.floor(s.frac + 1e-9); s.frac -= w; s.gold += w; return w; };
    let events = [], acc = 0;
    const emit = (e, o) => { if (events.length < 400) events.push(Object.assign({ e }, o)); };

    // Tallene for et tårn endres bare av nivå, spesialisering og kort, så de regnes ut én gang
    const memo = new Map();
    const stats = (t, lv = t.lv, spec = t.spec) => { const k = t.type + lv + (spec || '-') + s.cards.length; let q = memo.get(k); if (!q) memo.set(k, q = workOut(t, lv, spec)); return { ...q }; };
    const workOut = (t, lv, spec) => {
      const q = { ...TOWERS[t.type] };
      q.dmg *= LEVELS[lv].dmg * (1 + 0.06 * rank('dmg')) * (1 + 0.1 * rank('might')); q.rate *= (1 + 0.05 * rank('rate')) * (1 + 0.04 * rank('swift')); q.range *= 1 + 0.04 * rank('range'); q.range += lv * (q.pulse || q.boost || q.near ? 0.06 : 0.12);
      if (q.chain) q.chain += lv >> 1;
      if (q.boost) q.boost += lv * 0.06;
      const d = rank(t.type + '_d'), r = rank(t.type + '_r'), b = rank(t.type + '_s'), k = rank(t.type + '_k');
      q.dmg *= (1 + 0.04 * rank('vsp') * (q.splash || q.pulse ? 1 : 0)) * (1 + 0.04 * rank('vrg') * (t.type === 'bue' || t.type === 'snipe' ? 1 : 0)) * (1 + 0.05 * rank('apo') * (q.dot ? 1 : 0)) * (1 + 0.05 * rank('abu') * (q.pulse ? 1 : 0));
      q.dmg *= (1 + 0.03 * rank('cra')) * (1 + 0.03 * rank('cold1') * (['bue', 'stein', 'frost', 'gift'].includes(t.type) ? 1 : 0)) * (1 + 0.03 * rank('cnew') * (['snipe', 'lyn', 'ild'].includes(t.type) ? 1 : 0)) * (1 + 0.04 * rank('chigh') * (lv > 2 ? 1 : 0)) * (1 + 0.04 * rank('cspec') * (spec ? 1 : 0)); q.rate *= 1 + 0.02 * rank('vol');
      q.range *= 1 + 0.02 * rank('sco'); q.rate *= 1 + 0.02 * rank('tem'); if (q.splash) q.splash *= 1 + 0.04 * rank('sie'); q.dmg *= 1 + 0.06 * rank('spl') * (q.splash ? 1 : 0) + 0.06 * rank('tch') * (q.chain ? 1 : 0) + 0.06 * rank(t.type + '_m');
      if (q.boost) q.boost += 0.02 * rank('ban') + 0.02 * rank('horn_m'); if (q.dot) q.dot *= 1 + 0.06 * rank('rpsn');
      if (rank(t.type + '_u')) switch (t.type) {
        case 'bue': q.multi = (q.multi || 1) + 1; break; case 'stein': q.splash *= 1.2; q.dmg *= 1.1; break; case 'frost': q.air = true; break; case 'gift': q.dot *= 1.35; break;
        case 'lyn': q.chain += 2; break; case 'ild': q.dmg *= 1.15; q.range *= 1.1; break; case 'horn': q.range += 0.6; break;
      }
      if (q.slow) { q.slow -= 0.02 * rank('afr'); q.slowT += 0.2 * rank('alc'); }
      q.dmg *= 1 + 0.1 * d; if (t.type !== 'horn') q.rate *= 1 + 0.05 * r;
      if (spec) SPECS[t.type][spec](q);
      switch (t.type) {
        case 'bue': q.range *= 1 + 0.06 * b; if (k) q.multi = (q.multi || 1) + 1; break;
        case 'stein': q.splash *= 1 + 0.08 * b; if (k) q.stun = (q.stun || 0) + 0.3; break;
        case 'frost': q.slowT += 0.3 * b; if (k) q.slow -= 0.1; break;
        case 'gift': q.dot += 0.7 * b; if (k) q.acid = true; break;
        case 'lyn': q.chain += b; if (k) q.rate *= 1.2; break;
        case 'snipe': q.range *= 1 + 0.08 * b; if (k) q.big = (q.big || 1) * 1.35; break;
        case 'ild': q.range *= 1 + 0.07 * b; if (k) q.air = true; break;
        case 'horn': q.boost += 0.03 * d; q.range += 0.12 * r; if (b) q.haste = (q.haste || 0) + 0.05 * b; break;
      }
      const plus = MORE[t.type];
      if (plus) {
        const x = (plus.aid ? 1 + 0.06 * d : 1) * (1 + 0.25 * card('t_' + t.type));
        if (q.see) { q.see = (q.see + 0.02 * lv) * x; q.range += 0.12 * r; } if (q.mark) q.mark = (q.mark + 0.04 * lv) * x; if (q.income) q.income = Math.round(q.income * (1 + 0.75 * lv + 0.12 * lv * lv) * x);
        if (q.guards) { q.hp *= (1 + 0.5 * lv) * (1 + 0.05 * rank('chp')); q.back = (q.back || 9) - r; } if (q.mines) q.mines += lv >> 1; if (q.net) q.net += lv >> 1; if (q.gust) q.gust += 0.05 * lv; if (q.sting) q.sting *= 1;
        plus.s(q, b); if (spec) plus[spec](q, rank(t.type + '_' + spec));
        if (q.income) q.income = Math.round(q.income);
      }
      const sa = spec === 'a' && !plus ? rank(t.type + '_a') : 0, sb = spec === 'b' && !plus ? rank(t.type + '_b') : 0;
      if (sa) switch (t.type) {
        case 'bue': q.multi += sa; break; case 'stein': q.splash *= 1 + 0.1 * sa; break; case 'frost': q.slowT += 0.5 * sa; break; case 'gift': q.splash *= 1 + 0.15 * sa; break;
        case 'lyn': q.chain += sa; break; case 'snipe': q.big += 0.2 * sa; break; case 'ild': q.range *= 1 + 0.08 * sa; break; case 'horn': q.haste += 0.05 * sa;
      }
      if (sb) { if (t.type === 'stein') q.stun += 0.2 * sb; else if (t.type === 'snipe') q.rate *= 1 + 0.08 * sb; else if (t.type !== 'horn') q.dmg *= 1 + 0.15 * sb; }
      if (lv >= 5) q.dmg *= 1 + 0.12 * rank('myth');
      q.dmg *= 1 + 0.25 * card('t_' + t.type); if (q.boost) q.boost += 0.1 * card('t_horn');
      q.rate *= 1 + 0.1 * card('rate'); q.range *= 1 + 0.08 * card('range'); q.src = t.type; if (s.mods) { q.dmg *= mod('dmg'); q.range *= mod('range'); q.rate *= mod('rate'); }
      if (rank('elem') && ELEMENTS.includes(t.type)) q.dmg *= 1.08;
      if (q.income && !plus) q.income *= lv - 1;
      if (t.type === 'horn' && sb) q.income += 6 * sb;
      if (t.type === 'horn' && k) q.income = (q.income || 0) + 8; if (t.type === 'horn') q.income = (q.income || 0) + 4 * rank('tinc') + 4 * rank('bpay') || undefined;
      return q;
    };
    // Støttetårn: de tre beste i nærheten teller, men nummer to og tre gir mindre (STACK).
    const hornsNear = t => s.towers.filter(o => o.type === 'horn').map(o => { const q = stats(o); return Math.hypot(o.x - t.x, o.y - t.y) <= q.range ? { id: o.id, dmg: q.boost, haste: q.haste || 0 } : null; }).filter(Boolean).sort((a, b) => b.dmg - a.dmg).slice(0, ON.links ? 3 : 1);
    const inAura = t => cls === 'bygger' && !!s.hero && !s.hero.back && Math.hypot(s.hero.x - t.x, s.hero.y - t.y) <= (pk('bygger', 1, 'c') ? 3.2 : C.aura);
    const soulOf = (t, q = stats(t)) => t.type === 'sjel' ? Math.min(t.souls || 0, q.souls) * q.soul : 0; // hvor mye sterkere sjelefangeren er blitt
    // Utkikken: den beste i nærheten teller. Gir lengre rekkevidde, og med spesialisering b et kraftig skudd innimellom
    const eyeFor = t => { const out = { see: 0, keen: 0 }; for (const o of s.towers) if (o.type === 'utkikk' && o !== t) { const q = stats(o); if (Math.hypot(o.x - t.x, o.y - t.y) <= q.range) { out.see = Math.max(out.see, q.see); out.keen = Math.max(out.keen, q.keen || 0); } } return out; };
    const reach = t => stats(t).range * (TOWERS[t.type].near || TOWERS[t.type].boost ? 1 : 1 + eyeFor(t).see);
    const cheapFor = t => s.towers.reduce((a, o) => o.type === 'gruve' && o !== t && o.spec === 'b' && Math.hypot(o.x - t.x, o.y - t.y) <= stats(o).range ? Math.max(a, stats(o).cheap) : a, 0);
    const boostFor = t => {
      let dmg = 0, haste = 0; const near = hornsNear(t); near.forEach((q, i) => { dmg += q.dmg * STACK[i]; }); near.map(q => q.haste).sort((a, b) => b - a).forEach((q, i) => { haste += q * STACK[i]; });
      const h = s.hero, flag = tal(5, 'c'); if ((flag || tal(1, 'c')) && h && !h.back && Math.hypot(h.x - t.x, h.y - t.y) <= (flag ? 3.5 : 2.5)) dmg += flag ? 0.45 : 0.25;
      if (inAura(t)) { dmg += 0.4 + 0.012 * pts('dmg') + (pk('bygger', 5, 'c') ? 0.25 : 0); if (pk('bygger', 3, 'c')) haste += 0.2; }
      if (pk('skytter', 4, 'c') && h && !h.back && Math.hypot(h.x - t.x, h.y - t.y) <= 2.5) haste += 0.15;
      let share = 0; for (const o of s.towers) if (o.type === 'sjel' && o !== t && o.spec === 'b' && Math.hypot(o.x - t.x, o.y - t.y) < 1.6) share = Math.max(share, stats(o).share * soulOf(o)); dmg += share;
      if (t.hotT > s.time) haste += pk('bygger', 7, 'c') ? 0.6 : 1; if (sunny('eye')) haste += SUN.haste;
      return { dmg: 1 + dmg, haste: 1 + haste };
    };
    // Strømtårn som begge rekker hverandre, henger sammen i en lenke. Svarer med lenkene (par av tårn) og hvor mange som er i hver gruppe
    function links() {
      const l = ON.links ? s.towers.filter(t => t.type === 'lyn') : [], size = new Map(), pairs = [], seen = new Set();
      for (const a of l) if (!seen.has(a)) {
        const group = [a]; seen.add(a);
        for (const t of group) { const rt = stats(t).range; for (const o of l) if (!seen.has(o) && Math.hypot(o.x - t.x, o.y - t.y) <= Math.min(rt, stats(o).range)) { seen.add(o); group.push(o); pairs.push([t, o]); } }
        for (const t of group) size.set(t.id, group.length);
      }
      return { pairs, size };
    }
    const linkBoost = n => 1 + (LINK.more + 0.02 * rank('aly')) * (Math.min(LINK.top, n || 1) - 1);
    // Løft fra treet som avhenger av hvordan tårnene står
    const might = t => {
      let near = 0, high = 0; const kinds = new Set();
      for (const o of s.towers) { kinds.add(o.type); if (o.lv >= 4) high++; if (o !== t && Math.abs(o.x - t.x) < 2 && Math.abs(o.y - t.y) < 2) near++; }
      return (1 + 0.01 * rank('legion') * high) * (near ? 1 + 0.02 * rank('team') * near : 1 + 0.12 * rank('solo')) * (1 + 0.01 * rank('mixed') * kinds.size) * (1 + 0.01 * rank('march') * s.wave) * (1 + 0.04 * rank('bnear') * (rank('bnear') && hornsNear(t).length ? 1 : 0)) * (s.hero && !s.hero.back && rank('bhero') && Math.hypot(s.hero.x - t.x, s.hero.y - t.y) < 2.5 ? 1.15 : 1) * (1 + 0.01 * rank('tclean') * Math.min(10, s.calm || 0));
    };
    // Ett tårn om gangen kan bli legendarisk: nivået over det høyeste
    const mayCrown = t => t.lv === 5 && !!rank('crown') && !has('low') && !s.towers.some(o => o.lv > 5);
    const upCost = t => t.lv + 1 < topLv || mayCrown(t) ? Math.round(listPrice(t.type) * (pk('bygger', 4, 'c') ? 0.9 : 1) * (1 - 0.06 * rank('mentor')) * (1 - 0.03 * rank('tup')) * (t.lv >= 3 ? 1 - 0.04 * rank('btop') : 1) * (1 - 0.08 * rank(t.type + '_x')) * (1 - cheapFor(t)) * LEVELS[t.lv + 1].cost / 5) * 5 : null;
    const needsSpec = t => t.lv + 1 === SPEC_LV && !t.spec && !s.kid; // i barnemodus velges den første spesialiseringen av seg selv
    const sellValue = t => Math.floor(t.spent * (rank('scrap') ? 1 : 0.7));
    const towerAt = (x, y) => s.towers.find(t => t.x === x && t.y === y);
    const canBuild = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS && (map.grid[y][x] === '.' || s.gone.includes(x + ',' + y)) && !onPath.has(x + ',' + y) && !towerAt(x, y);
    const block = (x, y) => { const q = (map.grid[y] || '')[x]; return DIGS[q] && !onPath.has(x + ',' + y) && !s.gone.includes(x + ',' + y) ? q : null; }; // tre eller stein som kan ryddes

    function build(type, x, y) {
      const d = TOWERS[type], c = d && price(type);
      if (s.over || !d || !unlocked(type) || s.gold < c || !canBuild(x, y)) return null;
      const t = { id: s.id++, type, x, y, lv: startLv(type), cool: 0, aim: -Math.PI / 2, last: -9, spent: c, mode: ['snipe', 'strale', 'merke'].includes(type) ? 'strong' : type === 'jeger' ? 'weak' : 'first', spec: null }; if (s.kid && t.lv >= SPEC_LV) t.spec = 'a';
      t.at = s.time; if (!s.free) t.was = 1; s.gold -= c; s.free = true; s.towers.push(t); s.made[type] = (s.made[type] || 0) + 1; emit('build', { x, y, made: type }); return t;
    }
    // Et tårn som nettopp er bygd og ikke har skutt, kan angres for full pris: når som helst mellom bølgene, og i åtte sekunder mens en bølge går
    const canUndo = t => !!t && t.at !== undefined && !s.over && !t.n && t.lv === startLv(t.type) && !t.spec && (!s.busy || s.time - t.at < 8);
    function undo(id) {
      const i = s.towers.findIndex(t => t.id === id), t = s.towers[i]; if (!canUndo(t)) return false;
      s.gold += t.spent; if (t.was) s.free = false; s.made[t.type]--; if (!s.made[t.type]) delete s.made[t.type]; s.towers.splice(i, 1); emit('sell', t); emit('undo', { type: t.type }); return true;
    }
    function upgrade(id, spec) {
      const t = s.towers.find(t => t.id === id), c = t && upCost(t);
      if (!c || s.gold < c || s.over || (needsSpec(t) && !SPECS[t.type][spec])) return false;
      const chose = needsSpec(t); if (chose) t.spec = spec; if (s.kid && t.lv + 1 === SPEC_LV) t.spec = 'a';
      s.gold -= c; t.spent += c; t.lv++; emit('build', { x: t.x, y: t.y, lv: t.lv, spec: chose ? t.type + '_' + spec : null }); return true;
    }
    function sell(id) {
      const i = s.towers.findIndex(t => t.id === id);
      if (i < 0 || s.over) return false;
      s.gold += sellValue(s.towers[i]); emit('sell', s.towers[i]); s.towers.splice(i, 1); return true;
    }
    const clearBonus = n => 18 + n * 4 + 20 * card('income') + 10 * rank('tax') + Math.min(60 * rank('bank'), Math.floor(s.gold * 0.05 * rank('bank'))) + s.towers.reduce((a, t) => a + (stats(t).income || 0), 0);
    const canStart = () => !test && !s.over && !s.queue.length && !s.offer;
    const groups = n => { const k = mod('count'), g = waveGroups(n, last, tune).map(q => s.kid && PLAIN[q[0]] ? [PLAIN[q[0]], ...q.slice(1)] : q); return k === 1 ? g : g.map(([t, c, gap, wait, part = 1]) => { if (t === 'konge') return [t, c, gap, wait, part]; const m = Math.max(1, Math[t === 'lege' ? 'floor' : 'round'](c * k)); return [t, m, gap * c / m, wait, part * c / m]; }); };
    // Treningsplassen: send inn fiender når som helst. like er hvor seige de er
    function send(type, n, king, like) {
      if (!test || s.queue.length + s.foes.length > 90) return false; s.power = like; s.wave++; s.busy = true; s.t0 = s.time;
      for (let i = 0; i < n; i++) s.queue.push({ t: s.time + i * (type === 'konge' ? 3 : 0.8), type, w: 1, r: i % ground.length, ...(king ? { k: king } : {}) });
      s.queue.sort((a, b) => a.t - b.t); return true;
    }
    function startWave() {
      if (!canStart()) return false;
      if (s.busy) { const g = clearBonus(s.wave) + 15 + 20 * rank('early'); s.gold += g; emit('early', { g }); }
      s.wave++; s.t0 = s.time; s.busy = true; s.guard = rank('shield') + (tal(5, 'g') ? 2 : 0);
      let n = 0;
      for (const [type, count, gap, wait, part] of groups(s.wave))
        for (let i = 0; i < count; i++) s.queue.push({ t: s.time + wait + i * gap, type, w: s.wave, r: n++ % ground.length, part, ...(type === 'konge' ? { k: kingOf(tune, s.wave, last, i) } : {}) });
      s.queue.sort((a, b) => a.t - b.t);
      emit('wave', { n: s.wave }); return true;
    }
    function sunrise() {
      if (s.sun < sunNeed || s.over || !s.foes.length) return false;
      s.sun = Math.floor(sunNeed * 0.15 * rank('echo')); shine(); emit('used', {}); s.gold += 20 * rank('mint'); emit('sun', {});
      if (rank('pulse')) for (const f of s.foes) if (f.y > -0.6) hurt(f, f.max * 0.04 * rank('pulse') / 1.5, true, 'sun', true);
      return true;
    }
    function shine() { s.sunT = sunTime; s.sunN = 0; if (kit.sun === 'roll') s.rolls = ground.map((g, r) => { const p = at(g, g.len - 0.4); return { r, d: g.len - 0.4, x: p.x, y: p.y, hit: [] }; }); }
    // Det den første kraften gjør så lenge den varer
    function sunTurn(dt) {
      if (s.sunT <= 0) { s.rolls = []; return; }
      if (kit.sun === 'storm' && s.time >= s.sunN) {
        s.sunN = s.time + SUN.every; let f = null; for (const o of s.foes) if (o.hp > 0 && !o.under && o.y > -0.4 && !(o.zapT > s.time) && (!f || o.hp > f.hp)) f = o; if (!f) return;
        emit('zap', { pts: [[f.x + 0.5, f.y - 5], [f.x - 0.2, f.y - 2.4], [f.x, f.y]] }); emit('boom', { x: f.x, y: f.y, type: 'frost', r: 0.8 }); f.zapT = s.time + 0.9;
        for (const o of s.foes.slice()) if (o.hp > 0 && !o.under && Math.hypot(o.x - f.x, o.y - f.y) < 0.8) { o.sh = 0; daze(o, 0.8); hurt(o, o.max * (o.type === 'konge' ? 0.012 : o.type === 'berg' ? 0.08 : 0.12), true, 'sun', true); }
      }
      for (const q of s.rolls) {
        q.d -= SUN.speed * dt; const p = at(ground[q.r], Math.max(0, q.d)); q.x = p.x; q.y = p.y; q.aim = Math.atan2(-p.dy, -p.dx);
        for (const f of s.foes.slice()) if (f.hp > 0 && !f.under && !FOES[f.type].air && !q.hit.includes(f.id) && Math.hypot(f.x - q.x, f.y - q.y) < 0.75) {
          q.hit.push(f.id); f.sh = 0; if (f.type !== 'konge') { f.d = Math.max(0.2, f.d - 0.8); daze(f, 1.2); } emit('boom', { x: f.x, y: f.y, type: 'stein', r: 0.4 }); hurt(f, f.max * (f.type === 'konge' ? 0.08 : f.type === 'berg' ? 0.25 : 0.42), true, 'sun', true);
        }
      }
      s.rolls = s.rolls.filter(q => q.d > 0.2);
    }
    const bountyOf = () => { const t = s.towers.find(t => t.id === actor); return t && stats(t).bounty || TOWERS.jeger.bounty; };
    let actor = 0; // tårnet som gjør skaden nå, så hvert tårn kan vise sin egen sum
    // dot: skade over tid, går forbi skjoldet
    function hurt(f, dmg, pierce, src, dot) {
      if (f.hp <= 0 || f.under && !dot) return;
      if (f.sh > 0 && !dot) { f.sh--; f.hit = f.jolt = s.time; emit('block', { x: f.x, y: f.y, off: !f.sh }); return; }
      const armor = f.armor * Math.pow(0.75, card('armor'));
      let d = pierce ? dmg : Math.max(dmg * 0.25, dmg - armor);
      d *= matchOf(src, f.type); if ((rule === 'endless' || s.endless) && (src === 'sun' || src === 'hit' || src === 'men')) d *= Math.min(1, (s.endless ? last : 15) / f.w); // det som tar en andel av livet, ville ellers holdt evig
      if (f.type === 'konge' || f.type === 'berg') d *= 1 + 0.05 * rank('vbo'); if (f.left < 2.5) d *= 1 + 0.06 * rank('vend');
      if (s.tech && TOWERS[src]) d *= (1 + 0.07 * rank('ssky') * (FOES[f.type].air ? 1 : 0)) * (1 + 0.07 * rank('sgho') * (f.type === 'skygge' || f.type === 'grave' ? 1 : 0)) * (1 + 0.05 * rank('snew') * (s.time - f.born < 8 ? 1 : 0)) * (1 + 0.05 * rank('sslow') * (f.slowT > s.time || f.stunT > s.time ? 1 : 0)) * (1 + 0.05 * rank('scrowd') * (s.foes.length >= 12 ? 1 : 0)) * (1 + 0.03 * rank('rit') * (f.hp < f.max / 2 ? 1 : 0)) * (1 + 0.05 * rank('tboss') * (f.w % 10 === 0 || f.w === last ? 1 : 0));
      if (s.sunT > 0) d *= 1 + SUN.more + 0.1 * rank('zeal') + 0.07 * rank('rsun');
      if (f.tagT > s.time) d *= 1 + POWERS.mark.more; if (f.netT > s.time) d *= 1 + POWERS.net.more; if (f.hexT > s.time) d *= 1 + POWERS.curse.more;
      if (f.type === 'konge' || f.type === 'berg') d *= (1 + 0.07 * rank('heavy')) * (1 + 0.3 * card('boss'));
      if (s.tech) {
        d *= 1 + 0.1 * rank('h' + f.type); const cold = f.slowT > s.time, sick = f.psnT > s.time;
        if (f.hp >= f.max) d *= 1 + 0.15 * rank('first'); else if (f.hp < f.max * 0.3) d *= 1 + 0.12 * rank('finish');
        if (cold) d *= 1 + 0.06 * rank('cold'); if (sick) d *= 1 + 0.06 * rank('tox'); if (cold && sick && rank('storm')) d *= 1.25;
      }
      if (TOWERS[src]) { if (f.markT > s.time) d *= 1 + f.mark; if (f.slowT > s.time && pk('magiker', 3, 'g')) d *= 1.2; if (f.curseT > s.time) d *= 1.2; if (f.aimT > s.time) d *= 1 + f.aim; if (src === 'bryt' && f.ward > 0) d *= 3; }
      if (f.ward > 0) { const w = Math.min(f.ward, d); f.ward -= w; d -= w; f.hit = s.time; if (f.ward <= 0) { f.ward = 0; f.next = s.time + WARD.back; emit('block', { x: f.x, y: f.y, off: true }); } }
      if (src) s.by[src] = (s.by[src] || 0) + Math.min(d, f.hp); if (actor && TOWERS[src]) { const t = s.towers.find(t => t.id === actor); if (t) t.sum = (t.sum || 0) + Math.min(d, f.hp); }
      f.hp -= d; if (src === 'snipe' && rank('snipe_u') && f.type !== 'konge' && f.hp < f.max * 0.1) f.hp = 0; f.hit = s.time; if (!dot && !(s.time - f.jolt < 0.2)) f.jolt = s.time; f.seen = s.time + 1.5;
      if (f.boss === 'twin' && !f.mini && f.hp < f.max / 2) { split(f); return; }
      if (f.hp <= 0) {
        const big = f.type === 'konge' || f.type === 'berg', g = earn((f.free ? 1 : FOES[f.type].gold) * share(f) * (src === 'jeger' ? 1 + bountyOf() : 1) * (big ? 1 + 0.3 * rank('prize') : 1) + rank('hunt') * share(f), tal(3, 'c') && s.hero && !s.hero.back && Math.hypot(s.hero.x - f.x, s.hero.y - f.y) < 3.2 ? 1.5 : pk('skytter', 3, 'c') && src === 'hero' ? 1.5 : pk('aander', 3, 'c') && nearHero(f) ? 1.3 : 1); s.kills++; if (src !== 'sun') for (const t of s.towers) if (t.type === 'sjel' && Math.hypot(t.x - f.x, t.y - f.y) < 2.6) t.souls = (t.souls || 0) + 1;
        if (s.sunT <= 0 && !f.free) s.sun = Math.min(sunNeed, s.sun + (f.type === 'konge' ? 10 : share(f)) * (1 + 0.06 * rank('rkil')));
        if (f.type === 'konge' && !f.mini && rank('rlife') && !has('life')) s.lives++;
        if (f.type === 'berg' && rank('scat')) { emit('boom', { x: f.x, y: f.y, type: 'stein', r: 1.2 }); for (const o of s.foes.slice()) if (o !== f && o.hp > 0 && !o.under && Math.hypot(o.x - f.x, o.y - f.y) < 1.4) hurt(o, f.max * 0.2, true, 'sun', true); }
        emit('kill', { x: f.x, y: f.y, type: f.type, g, by: src, mini: f.mini, boss: f.boss });
        if (f.psnT > s.time && rank('ajump')) { let n = null, nd = 1.3; for (const o of s.foes) if (o.hp > 0 && !o.under && !(o.psnT > s.time) && o.y > -0.5) { const q = Math.hypot(o.x - f.x, o.y - f.y); if (q < nd) { nd = q; n = o; } } if (n) { n.psn = f.psn; n.psnT = s.time + 2.5; n.psnBy = f.psnBy; n.psnId = f.psnId; } }
        const h = s.hero; if (h && !h.back && Math.hypot(h.x - f.x, h.y - f.y) < 3.2) { h.xp += f.type === 'konge' ? 12 : (f.type === 'berg' ? 3 : 1) * share(f); while (h.lv < HERO.top && h.xp >= heroNeed(h.lv)) { h.xp -= heroNeed(h.lv); h.lv++; h.hp = heroHp(); emit('level', { x: h.x, y: h.y, lv: h.lv }); } }
        fell(f);
        if (f.tagT > s.time) { let n = null, nd = 3; for (const o of s.foes) if (o !== f && o.hp > 0 && !o.under && o.y > -0.4 && !(o.tagT > s.time)) { const q = Math.hypot(o.x - f.x, o.y - f.y) - (o.type === 'konge' || o.type === 'berg' ? 1.5 : 0); if (q < nd) { nd = q; n = o; } } if (n) { n.tagT = f.tagT; emit('tag', { x: n.x, y: n.y }); } }
        if (f.type === 'dele') for (const k of [-0.22, 0.22]) spawn('unge', f.w, f.r, Math.max(0, f.d + k)).part = f.part;
      }
    }
    // Sjefen som deler seg: to mindre sjefer med det som er igjen av helsen. De koster halvparten hvis de slipper gjennom
    function split(f) {
      const hp = Math.max(1, f.hp); f.hp = 0; f.out = true; f.cut = 1; emit('split', { x: f.x, y: f.y });
      for (const k of [-0.35, 0.35]) { const o = spawn('konge', f.w, f.r, Math.max(0, f.d + k), false, 'mini'); Object.assign(o, { hp: hp / 2, max: f.max / 4, mini: 1, part: 0.5 * share(f), born: f.born, slowT: f.slowT, slow: f.slow }); }
    }
    const nearHero = f => { const h = s.hero; return !!h && !h.back && Math.hypot(h.x - f.x, h.y - f.y) < (cls === 'aander' ? 4.5 : 3.2); };
    // Det helten får ut av at en fiende faller
    function fell(f) {
      const h = s.hero; if (!h || f.y < -0.5) return;
      const burst = (r, k) => { emit('spin', { x: f.x, y: f.y, r }); for (const o of s.foes.slice()) if (o !== f && o.hp > 0 && !o.under && Math.hypot(o.x - f.x, o.y - f.y) < r) hurt(o, Math.min(o.max, f.max) * k * (o.type === 'konge' ? 0.3 : 1), true, 'hero', true); };
      if (f.burnT > s.time && pk('magiker', 3, 'w')) burst(1, 0.15);
      const hex = f.hexT > s.time && bones().length < boneCap() + 4; if (hex) wake(f.x, f.y);
      if (cls !== 'aander' || !nearHero(f)) return;
      if (pk('aander', 1, 'c')) { h.hp = Math.min(heroHp(), h.hp + heroHp() * 0.04); s.cd.ult = Math.max(0, s.cd.ult - 0.5); }
      if (pk('aander', 5, 'c')) burst(0.9, 0.04);
      if (!hex && s.time >= (h.raise || 0) && bones().length < boneCap()) { h.raise = s.time + (pk('aander', 3, 'w') ? 0.5 : 1) / ((1 + PATH.stats.rate * pts('rate')) * glory('rate')); wake(f.x, f.y); }
    }
    // Åndemanerens hær: går mot strømmen og sperrer veien
    const bones = () => s.units.filter(u => u.bone), boneSize = () => pk('aander', 7, 'w') ? 0.6 : pk('aander', 7, 'g') ? 2.4 : 1, boneCap = () => { const n = C.cap + (pk('aander', 1, 'w') ? 2 : 0) + (pk('aander', 5, 'w') ? 3 : 0); return pk('aander', 7, 'w') ? Math.round(n * 1.6) : pk('aander', 7, 'g') ? Math.max(2, Math.round(n * 0.4)) : n; }, boneHp = () => heroHp() * boneSize() * 1.2 * (pk('aander', 1, 'g') ? 1.6 : 1);
    function wake(x, y) {
      let b = null, bd = 9; ground.forEach((g, r) => { for (let d = 0.8; d < g.len - 0.5; d += 0.1) { const p = at(g, d), q = Math.hypot(p.x - x, p.y - y); if (q < bd) { bd = q; b = { r, d, p }; } } });
      if (!b) return; s.units.push({ id: s.id++, bone: 1, size: boneSize(), r: b.r, d: b.d, x: b.p.x, y: b.p.y, hp: boneHp(), max: boneHp(), end: s.time + (pk('aander', 2, 'w') ? 20 : 12), n: 0, last: -9 }); emit('raise', { x: b.p.x, y: b.p.y });
    }
    const chill = (f, k, t) => { f.slow = f.slowT > s.time ? Math.min(f.slow || 1, k) : k; f.slowT = Math.max(f.slowT, s.time + t * (f.type === 'konge' ? 0.5 : 1)); };
    const daze = (f, t) => { if (f.type !== 'konge' && s.time >= (f.firm || 0)) { f.stunT = s.time + t; f.firm = f.stunT + 1.5 * t; } };
    const between = () => !s.busy && !s.foes.length, heroSpeed = () => (between() && (pk('kriger', 6, 'w') || pk('bygger', 6, 'w') || pk('aander', 6, 'w')) ? 2 : 1) * (1 + 0.04 * rank('cspd')) * (pk('skytter', 2, 'c') ? 1.4 : 1) * C.speed * (1 + PATH.stats.move * pts('move')) * glory('move'), heroReach = () => C.range * (pk('skytter', 1, 'w') ? 1.25 : 1) * (1 + 0.02 * pts('move')), heroRest = () => (tal(2, 'g') ? 4 : HERO.rest) - rank('wrest');
    const heroNeed = lv => (8 + 6 * lv) * (1 - 0.08 * rank('clv')), heroHp = () => C.hp * (1 + 0.06 * rank('chp')) * (pk('bygger', 1, 'g') ? 1.6 : 1) * (1 + 0.15 * rank('valor')) * (1 + 0.2 * (s.hero.lv - 1)) * (1 + 0.25 * card('hero')) * (1 + PATH.stats.hp * pts('hp')) * glory('hp') * (tal(1, 'g') ? 1.5 : 1);
    const follow = Math.pow(Math.min(tough, 20), 0.75) * Math.pow(Math.max(1, tough / 20), 0.35); // helten følger brettene, men saktere på de siste, så tårnene fortsatt avgjør
    const patience = Math.max(1.25, Math.min(2, 2 - (tough - 20) * 0.0095)); // 2 ganger normal tid på de første brettene, 1,25 på de siste
    const heroHit = () => C.dmg * (1 + 0.03 * rank('com')) * (1 + 0.05 * rank('cdmg')) * Math.pow(HERO.grow, s.hero.lv - 1) * follow * (1 + 0.06 * rank('dmg')) * (1 + 0.15 * rank('valor')) * (1 + 0.4 * card('hero')) * (1 + PATH.stats.dmg * pts('dmg')) * glory('dmg');
    function spawn(type, w, r, d, free, king) {
      const q = FOES[type], hp = q.hp * hpScale(w) * (ON.crowd && type !== 'konge' ? CROWD.hp : 1) * (rule === 'ants' && type !== 'konge' ? 0.3 : 1);
      const f = { id: s.id++, type, w, r, d: d || 0, hp, max: hp, armor: q.armor * (1 + w * 0.05) * (1 - 0.12 * rank('crack')) * (1 - 0.1 * rank('sarm')), slowT: 0, hit: -9, v: 0, left: 99, x: 0, y: -9, dx: 0, dy: 1, born: s.time };
      if (free) f.free = 1; if (type === 'skjold') f.sh = SHIELD_HITS + Math.floor(w / 8);
      if (type === 'konge' && ON.bosses) { f.boss = king || kingOf(tune, w, last); f.next = s.time + 7; if (f.boss === 'ward') f.ward = f.wardMax = f.max * WARD.part; if (f.boss === 'heal') f.hp = f.max *= 0.9; }
      if (rule === 'ants' && type !== 'konge') f.tiny = 1;
      if (f.d) Object.assign(f, at((q.air ? sky : ground)[r], f.d)); s.foes.push(f); return f;
    }
    // Det sjefen gjør underveis
    function bossTurn(f) {
      if (!f.boss || f.y < 0 || sunny('freeze') || sunny('fear')) return;
      if (f.boss === 'rush') { if (!f.rush && f.hp < f.max * 0.4) { f.rush = 1; emit('rush', { x: f.x, y: f.y }); } return; }
      if (s.time < f.next) return;
      if (f.boss === 'ward') { f.next = s.time + 1; if (!(f.ward > 0)) { f.ward = f.wardMax; emit('shield', { x: f.x, y: f.y }); } }
      if (f.boss === 'heal') { f.next = s.time + PULSE.wait; emit('pulseheal', { x: f.x, y: f.y, r: PULSE.r }); for (const o of s.foes) if (o !== f && o.hp > 0 && o.hp < o.max && !(o.cured > s.time) && Math.hypot(o.x - f.x, o.y - f.y) < PULSE.r) { o.cured = s.time + PULSE.wait - 0.1; o.hp = Math.min(o.max, o.hp + o.max * PULSE.part * (o.type === 'konge' ? 0.2 : 1)); } }
      if (f.boss === 'rage') { f.next = s.time + 6; emit('roar', { x: f.x, y: f.y }); for (const o of s.foes) if (o !== f && o.hp > 0 && o.type !== 'konge' && Math.hypot(o.x - f.x, o.y - f.y) < 2) o.fastT = s.time + 2.5; }
      if (f.boss === 'call') { f.next = s.time + 8; for (const k of [-0.5, -0.9]) if (f.d + k > 0) spawn('smaa', f.w, f.r, f.d + k, true); emit('call', { x: f.x, y: f.y }); }
      if (f.boss === 'stun') { const t = s.towers.filter(t => Math.hypot(t.x - f.x, t.y - f.y) < 3 && !(pk('bygger', 4, 'g') && inAura(t)) && !(t.out > s.time)).sort((a, b) => b.spent - a.spent)[0]; f.next = s.time + (t ? 7 : 1); if (t) { t.out = s.time + 3; emit('stun', { x: f.x, y: f.y, tx: t.x, ty: t.y }); } }
    }
    // Helt og soldater kan holde igjen fiender på bakken. Tunge og sjefer lar seg ikke stoppe.
    function holds(f) {
      if (sunny('fear')) return null;
      if (!FOES[f.type].air && !f.under && f.y >= 0) for (const u of s.units) if (u.wall && u.hp > 0 && Math.hypot(u.x - f.x, u.y - f.y) < 0.5) { if (f.type !== 'konge') { u.n++; return u; } u.hp -= u.max * 0.6 * STEP; }
      if (FOES[f.type].air || f.type === 'konge' || f.type === 'berg' && !tal(4, 'g') && !pk('aander', 4, 'g') || f.under || f.y < 0) return null;
      const h = s.hero; if (h && !h.back && !h.walk && !h.jump && h.n < (tal(1, 'g') || pk('bygger', 2, 'g') ? 3 : C.hold) && !h.dig && (!h.goal || h.goal === f.id) && Math.hypot(h.x - f.x, h.y - f.y) < 0.5) { h.n++; return h; }
      for (const u of s.units) if (!u.wall && (f.type !== 'berg' || u.guard && u.big || u.bone && pk('aander', 4, 'g')) && u.n < (u.guard ? u.grip || 1 : u.bone && pk('aander', 2, 'g') ? 3 : 2) && Math.hypot(u.x - f.x, u.y - f.y) < 0.42) { u.n++; return u; }
      return null;
    }
    const menHp = () => POWERS.men.hp * (tal(4, 'c') ? 1.5 : 1) * (pk('kriger', 7, 'g') ? 1.8 : 1);
    function moveHero(x, y) { const h = s.hero; if (!h || h.back || s.over) return false; h.goal = 0; h.dig = null; h.tx = Math.max(0, Math.min(COLS - 1, x)); h.ty = Math.max(0, Math.min(ROWS - 1, y)); h.post = [h.tx, h.ty]; if (pk('magiker', 7, 'c') && s.time >= (h.blink || 0) && Math.hypot(h.tx - h.x, h.ty - h.y) > 0.8) { emit('blink', { x: h.x, y: h.y, tx: h.tx, ty: h.ty }); h.x = h.tx; h.y = h.ty; h.blink = s.time + 6; } return true; }
    // Helten jakter på én fiende til den er død eller har sluppet gjennom, eller til spilleren flytter helten
    function chase(id) { const h = s.hero; if (!h || s.over || !s.foes.some(f => f.id === id && f.hp > 0)) return false; h.goal = id; h.dig = null; return true; }
    // Helten går bort til et tre eller en stein og rydder den. Det tar tid fra kampen, og går bare framover mens en bølge er i gang.
    function dig(x, y) {
      const h = s.hero; if (!ON.dig || !h || h.back || s.over || !block(x, y)) return false; let dx = h.x - x, dy = h.y - y, l = Math.hypot(dx, dy); if (l < 0.1) { dy = 1; dx = 0; l = 1; }
      moveHero(x + dx / l * 0.62, y + dy / l * 0.62); h.dig = [x, y]; return true;
    }
    function roadNear(x, y) { let best = null, bd = 1.3; for (const g of ground) for (let d = 0.6; d < g.len - 0.6; d += 0.1) { const p = at(g, d), q = Math.hypot(p.x - x, p.y - y); if (q < bd) { bd = q; best = p; } } return best; }
    const fast = () => pk('skytter', 5, 'g') || pk('magiker', 4, 'c') || pk('aander', 4, 'c') ? 0.65 : pk('bygger', 5, 'w') ? 0.6 : 1;
    const wait = k => k === 'ult' ? C.wait * Math.pow(0.75, card('power')) * fast() * (1 - 0.04 * rank('wpow')) : POWERS[kit[k]].wait * (pk('magiker', 3, 'c') ? 0.75 : 1) * Math.pow(0.75, card('power')) * (tal(4, 'c') ? 0.65 : 1) * (1 - 0.04 * rank('wpow'));
    // k er knappen (men eller hit). Hva den gjør, kommer an på helten.
    function power(k, x, y) {
      if (!ON.powers || s.over || s.cd[k] > 0) return false;
      const h = s.hero, a = kit[k], q = POWERS[a], on = () => s.foes.filter(f => f.hp > 0 && !f.under && f.y > -0.6), near = () => on().filter(f => Math.hypot(f.x - x, f.y - y) < q.r + 0.2), road = q.aim === 'road' ? roadNear(x, y) : null;
      if (q.aim === 'road' && !road) return false;
      if (a === 'men') { const p = road; for (const q of pk('kriger', 7, 'g') ? [-0.2, 0.2] : [-0.34, 0, 0.34]) s.units.push({ id: s.id++, x: p.x + p.dx * q + p.dy * (q ? 0.16 : -0.16), y: p.y + p.dy * q + p.dx * (q ? 0.16 : -0.16), hp: menHp(), big: pk('kriger', 7, 'g') ? 1 : 0, end: s.time + POWERS.men.time + 2 * rank('cmen'), n: 0, last: -9 }); emit('men', { x: p.x, y: p.y }); }
      else if (a === 'hit' || a === 'fire') { s.bombs.push({ x, y, t: s.time + q.fall, k: a }); emit('fall', { x, y }); }
      else if (a === 'leap') { if (!h || h.back) return false; x = Math.max(0, Math.min(COLS - 1, x)); y = Math.max(0, Math.min(ROWS - 1, y)); moveHero(x, y); h.jump = { x: h.x, y: h.y, tx: x, ty: y, t: s.time }; h.aim = Math.atan2(y - h.y, x - h.x); emit('jump', { x: h.x, y: h.y }); }
      else if (a === 'net') { s.traps.push({ id: s.id++, k: 'net', x: road.x, y: road.y, r: q.r, n: pk('skytter', 7, 'w') ? 7 : q.n, end: s.time + q.time }); emit('men', { x: road.x, y: road.y }); }
      else if (a === 'wall') { const late = pk('bygger', 7, 'g'), hp = q.hp * (1 + 0.06 * s.wave) * (late ? 0.65 : 1); s.units.push({ id: s.id++, wall: 1, x: road.x, y: road.y, aim: Math.atan2(road.dy, road.dx), hp, max: hp, end: s.time + q.time * (late ? 1.6 : 1), n: 0, last: -9 }); emit('men', { x: road.x, y: road.y }); }
      else if (a === 'mark') { const f = near().sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, pk('skytter', 7, 'g') ? 2 : q.n); if (!f.length) return false; for (const o of f) { o.tagT = s.time + q.time * (pk('skytter', 7, 'g') ? 2 : 1); emit('tag', { x: o.x, y: o.y }); } }
      else if (a === 'portal') { const hit = near(); if (!hit.length) return false; for (const f of hit) { const way = (FOES[f.type].air ? sky : ground)[f.r]; f.d = Math.max(0.3, f.d - q.back * (pk('magiker', 7, 'g') ? 0.6 : 1) * (f.type === 'konge' ? 0.4 : 1)); f.sh = 0; if (pk('magiker', 7, 'g')) chill(f, 0.55, 4); Object.assign(f, at(way, f.d)); f.left = (way.len - f.d) / FOES[f.type].speed; daze(f, 0.6); emit('warp', { x, y, tx: f.x, ty: f.y }); } emit('gate', { x, y, r: q.r }); }
      else if (a === 'over') { const t = s.towers.filter(t => !['horn', 'utkikk', 'gruve'].includes(t.type) && Math.hypot(t.x - x, t.y - y) < q.r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!t) return false; t.hotT = s.time + q.time * (pk('bygger', 7, 'c') ? 1.7 : 1); t.out = 0; emit('hot', { x: t.x, y: t.y }); }
      else if (a === 'curse') { const hit = near(); if (!hit.length) return false; for (const f of hit) f.hexT = s.time + q.time; emit('hex', { x, y, r: q.r }); }
      else if (a === 'soul') { const all = bones(); if (!all.length || !on().length) return false; const half = pk('aander', 7, 'c') ? 0.65 : 1, d = heroHit() * 3 * half; for (const u of all) { emit('soul', { x: u.x, y: u.y, r: q.r }); for (const f of on()) if (Math.hypot(f.x - u.x, f.y - u.y) < q.r) { f.sh = 0; hurt(f, d + f.max * (f.type === 'konge' ? 0.015 : f.type === 'berg' ? 0.09 : 0.16) * half, true, 'hit', true); } } let n = 0; s.units = s.units.filter(u => !u.bone || half < 1 && n++ % 2 === 0); }
      s.cd[k] = wait(k); emit('used', {}); return true;
    }
    function land(h) {
      const long = pk('kriger', 7, 'w'), q = { ...POWERS.leap, r: POWERS.leap.r * (long ? 1.4 : 1) }; h.jump = null; h.last = s.time; emit('hit', { x: h.x, y: h.y, r: q.r });
      for (const f of s.foes.slice()) if (f.hp > 0 && !f.under && f.y > -0.6 && Math.hypot(f.x - h.x, f.y - h.y) < q.r + 0.2) { f.sh = 0; daze(f, long ? 0.8 : 1.5); hurt(f, heroHit() * 1.5 + f.max * (f.type === 'konge' ? 0.04 : f.type === 'berg' ? 0.16 : 0.27), true, 'hit', true); }
    }
    function trapTurn(dt) {
      for (const q of s.traps) for (const f of s.foes.slice()) {
        if (f.hp <= 0 || f.under || f.y < -0.4 || Math.hypot(f.x - q.x, f.y - q.y) > q.r) continue;
        if (q.k === 'fire') { f.burnT = Math.max(f.burnT || 0, s.time + 0.1); if (!(f.burn > 0)) f.burn = 0; hurt(f, f.max * (f.type === 'konge' ? 0.008 : 0.06) * (pk('magiker', 7, 'w') ? 0.7 : 1) * dt, true, 'men', true); }
        else if (q.n > 0 && !FOES[f.type].air && !(f.netT > s.time - 3)) { q.n--; emit('snare', { x: f.x, y: f.y }); if (f.type === 'konge') { f.netT = s.time; chill(f, 0.5, 6); } else f.netT = s.time + POWERS.net.hold * (pk('skytter', 7, 'w') ? 1.75 : 1) * (f.type === 'berg' ? 0.6 : 1); hurt(f, f.max * POWERS.net.dmg * (f.type === 'konge' ? 0.15 : f.type === 'berg' ? 0.6 : 1), true, 'men', true); }
      }
      s.traps = s.traps.filter(q => q.end > s.time && q.n !== 0);
    }
    // Angrepet spilleren utløser selv. Hver helt har sitt eget.
    function ult() {
      const h = s.hero; if (!ON.heroes || !h || h.back || s.over || s.cd.ult > 0 || !s.foes.some(f => f.y > -0.6)) return false;
      const on = s.foes.filter(f => f.hp > 0 && !f.under && f.y > -0.6), near = r => on.filter(f => Math.hypot(f.x - h.x, f.y - h.y) < r), d = heroHit(); h.last = s.time;
      if (cls === 'kriger') { emit('ult', { x: h.x, y: h.y, r: 2, k: cls }); for (const f of near(2)) { f.sh = 0; hurt(f, d * 3.5, true, 'hero'); if (!pk('kriger', 7, 'c')) daze(f, 1.5); else if (f.type !== 'konge') { f.d = Math.max(0.2, f.d - 1.1); chill(f, 0.7, 1.5); } } }
      else if (cls === 'skytter') { const hit = near(5.5).sort((a, b) => pk('skytter', 7, 'c') ? Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y) : a.left - b.left).slice(0, pk('skytter', 5, 'g') ? 16 : 8); if (!hit.length) return false; emit('ult', { x: h.x, y: h.y, r: 1, k: cls }); for (const f of hit) { emit('bolt', { x: h.x, y: h.y, tx: f.x, ty: f.y, k: cls }); f.sh = 0; hurt(f, d * 4 + f.max * (f.type === 'konge' ? 0.01 : 0.1), true, 'hero'); } }
      else if (cls === 'magiker') { const ice = pk('magiker', 5, 'g'), r = ice ? 4 : 2.7, hit = near(r); if (!hit.length) return false; emit('ult', { x: h.x, y: h.y, r, k: cls }); for (const f of hit) { chill(f, 0.25, ice ? 5 : 3); daze(f, 1.2); hurt(f, d * 2 + (pk('magiker', 5, 'w') ? f.max * (f.type === 'konge' ? 0.05 : 0.25) : 0), true, 'hero', true); } }
      else if (cls === 'bygger') { const most = pk('bygger', 3, 'w') ? 2 : 1; while (s.guns.length >= most) s.guns.shift(); s.guns.push({ id: s.id++, x: h.x, y: Math.max(0, h.y - 0.05), end: s.time + (pk('bygger', 2, 'w') ? 40 : 25) * (pk('bygger', 7, 'w') ? 1.8 : 1), cool: 0.4, aim: 0, last: -9 }); emit('ult', { x: h.x, y: h.y, r: 0.8, k: cls }); }
      else { emit('ult', { x: h.x, y: h.y, r: 1.6, k: cls }); for (const u of bones()) { u.hp = u.max; u.rage = s.time + 8; } for (let i = 0; i < 4 && bones().length < boneCap() + 2; i++) { const a = i * 1.571; wake(h.x + Math.cos(a) * 0.8, h.y + Math.sin(a) * 0.8); s.units[s.units.length - 1].rage = s.time + 8; } }
      s.cd.ult = wait('ult'); emit('used', {}); return true;
    }
    // Slag eller skudd fra helten
    function heroAct(h, f) {
      const n = h.hits, d = heroHit(), big = f.type === 'konge' || f.type === 'berg', open = o => o.hp > 0 && !o.under && o.y > -0.6;
      if (cls === 'skytter') {
        const more = 1 + (pk('skytter', 1, 'g') ? 1 : 0) + (pk('skytter', 4, 'g') ? 1 : 0), list = [f, ...s.foes.filter(o => o !== f && open(o) && Math.hypot(o.x - h.x, o.y - h.y) < heroReach()).sort((a, b) => a.left - b.left)].slice(0, more);
        list.forEach((o, i) => {
          const heavy = o.type === 'konge' || o.type === 'berg', quick = FOES[o.type].air || o.type === 'varg'; let k = i ? 0.6 : 1;
          if (quick) k *= 1.4 * (pk('skytter', 2, 'g') ? 1.6 : 1); if (heavy && pk('skytter', 4, 'w')) k *= 1.6; if (!i && pk('skytter', 5, 'w') && n % 8 === 0) k *= 5; else if (!i && pk('skytter', 2, 'w') && n % 3 === 0) k *= 2;
          emit('bolt', { x: h.x, y: h.y, tx: o.x, ty: o.y, k: cls, big: k >= 2 });
          if (pk('skytter', 1, 'c')) { o.mark = pk('skytter', 5, 'c') ? 0.25 : 0.12; o.markT = s.time + 3; } if (pk('skytter', 3, 'g')) chill(o, 0.75, 1);
          hurt(o, d * k, true, 'hero'); if (o.hp > 0 && o.type !== 'konge' && o.hp < o.max * 0.25 && pk('skytter', 3, 'w')) hurt(o, o.hp * 9, true, 'hero', true);
        });
      } else if (cls === 'magiker') {
        const cast = (o, k) => {
          const ice = n % 2 === 0, r = C.splash * (pk('magiker', 2, 'w') ? 1.35 : 1); emit('bolt', { x: h.x, y: h.y, tx: o.x, ty: o.y, k: ice ? 'ice' : 'fire', r });
          for (const q of s.foes.slice()) if (open(q) && Math.hypot(q.x - o.x, q.y - o.y) < r) {
            const hot = q.burnT > s.time && pk('magiker', 4, 'w') ? 1.5 : 1;
            if (ice) chill(q, pk('magiker', 1, 'g') ? 0.4 : 0.55, pk('magiker', 2, 'g') ? 3.2 : 1.6); else { q.burn = Math.max(q.burnT > s.time ? q.burn : 0, d * 0.5 * k); q.burnT = s.time + (pk('magiker', 1, 'w') ? 4 : 2); }
            if (pk('magiker', 4, 'g') && n % 4 === 0) daze(q, 1); hurt(q, d * k * hot, true, 'hero');
          }
        };
        cast(f, 1); if (pk('magiker', 5, 'c') && n % 3 === 0) cast(f, 1);
        if (pk('magiker', 2, 'c')) { const o = s.foes.find(o => open(o) && Math.hypot(o.x - f.x, o.y - f.y) > C.splash && Math.hypot(o.x - h.x, o.y - h.y) < heroReach() + 1); if (o) cast(o, 0.6); }
      } else if (cls === 'aander') { emit('bolt', { x: h.x, y: h.y, tx: f.x, ty: f.y, k: cls }); hurt(f, d, true, 'hero'); }
      else if (cls === 'bygger') { emit('slash', { x: f.x, y: f.y }); hurt(f, d, true, 'hero'); }
      else {
        const hard = tal(3, 'w') && n % 4 === 0, spin = tal(4, 'w') && n % 5 === 0; emit('slash', { x: f.x, y: f.y, big: hard }); if (spin) emit('spin', { x: h.x, y: h.y, r: 1.3 });
        for (const o of s.foes.slice()) if (open(o)) { const k = o === f ? 1 : spin && Math.hypot(o.x - h.x, o.y - h.y) < 1.4 ? 1.5 : tal(1, 'w') && Math.hypot(o.x - f.x, o.y - f.y) < 0.9 ? 0.3 : 0; if (k) hurt(o, d * (hard ? 2.2 : 1) * k * (tal(2, 'w') && (o.type === 'konge' || o.type === 'berg') ? 1.4 : 1), true, 'hero'); }
      }
    }
    // Byggmesterens lille tårn
    function gunTurn(g, dt) {
      if ((g.cool -= dt) > 0) return; let f = null; for (const o of s.foes) if (o.hp > 0 && !o.under && o.y > -0.6 && Math.hypot(o.x - g.x, o.y - g.y) < 2.8 && (!f || o.left < f.left)) f = o; if (!f) { g.cool = 0; return; }
      g.cool = 0.5 / (1 + PATH.stats.rate * pts('rate')) / glory('rate'); g.last = s.time; g.aim = Math.atan2(f.y - g.y, f.x - g.x); const d = heroHit() * 0.55 * (pk('bygger', 1, 'w') ? 1.5 : 1) * (pk('bygger', 7, 'w') ? 0.65 : 1); emit('bolt', { x: g.x, y: g.y - 0.2, tx: f.x, ty: f.y, k: 'bygger' });
      if (pk('bygger', 4, 'w')) { for (const o of s.foes.slice()) if (o !== f && o.hp > 0 && !o.under && Math.hypot(o.x - f.x, o.y - f.y) < 0.9) hurt(o, d * 0.4, true, 'hero'); } hurt(f, d, true, 'hero');
    }
    function tickHelp(dt) {
      if (s.busy) for (const k in s.cd) s.cd[k] = Math.max(0, s.cd[k] - dt);
      for (const b of s.bombs) if (b.t <= s.time) { b.done = 1; emit('hit', { x: b.x, y: b.y, r: POWERS.hit.r }); if (b.k === 'fire') s.traps.push({ id: s.id++, k: 'fire', x: b.x, y: b.y, r: POWERS.fire.r, end: s.time + POWERS.fire.time * (pk('magiker', 7, 'w') ? 1.7 : 1) }); for (const f of s.foes) if (!f.under && Math.hypot(f.x - b.x, f.y - b.y) < POWERS.hit.r + 0.2) { f.sh = 0; hurt(f, f.max * (f.type === 'konge' ? 0.07 : f.type === 'berg' ? 0.25 : 0.45) * (b.k === 'fire' ? 0.65 : 1), true, b.k === 'fire' ? 'men' : 'hit', true); } }
      s.bombs = s.bombs.filter(b => !b.done); trapTurn(dt); sunTurn(dt); for (const g of s.guns) gunTurn(g, dt); s.guns = s.guns.filter(g => g.end > s.time);
      for (const u of s.units) if (u.bone) {
        if (u.hp <= 0 && !u.again && pk('aander', 5, 'g')) { u.again = 1; u.hp = u.max / 2; emit('raise', { x: u.x, y: u.y }); }
        if (u.hp <= 0 && pk('aander', 3, 'g')) { emit('spin', { x: u.x, y: u.y, r: 1 }); for (const f of s.foes.slice()) if (f.hp > 0 && !f.under && Math.hypot(f.x - u.x, f.y - u.y) < 1) hurt(f, f.max * (f.type === 'konge' ? 0.02 : 0.08), true, 'hero', true); }
        const big = !u.n && s.foes.find(f => (f.type === 'konge' || f.type === 'berg') && f.hp > 0 && !f.under && Math.hypot(f.x - u.x, f.y - u.y) < 0.8); // tunge og sjefer lar seg ikke stoppe, men hjelperne går løs på dem
        if (big) { u.last = s.time; u.aim = Math.atan2(big.y - u.y, big.x - u.x); u.walk = true; const g = ground[u.r]; u.d = Math.min(g.len - 0.5, u.d + big.v * dt); const p = at(g, u.d); u.x = p.x + (u.id % 3 - 1) * 0.2; u.y = p.y + (u.id % 2 - 0.5) * 0.3; hurt(big, heroHit() * 4 * (u.size || 1) * (pk('aander', 4, 'w') ? 1.6 : 1) * (u.rage > s.time ? 1.6 : 1) * dt, true, 'hero', true); }
        else if (!u.n && u.d > 1) { u.d -= 0.9 * dt; const p = at(ground[u.r], u.d); u.x = p.x + (u.id % 3 - 1) * 0.12; u.y = p.y + (u.id % 2 - 0.5) * 0.14; u.aim = Math.atan2(-p.dy, -p.dx); u.walk = true; } else u.walk = false;
      }
      for (const u of s.units) if (u.guard) { if (!s.towers.some(t => t.id === u.guard)) u.hp = 0; const dx = u.tx - u.x, dy = u.ty - u.y, l = Math.hypot(dx, dy); u.walk = l > 0.04 && !u.n; if (u.walk) { const k = Math.min(l, 1.6 * dt); u.x += dx / l * k; u.y += dy / l * k; u.aim = Math.atan2(dy, dx); } }
      s.units = s.units.filter(u => u.end > s.time && u.hp > 0);
      const h = s.hero; if (!h) return;
      if (h.jump && !h.back) { const j = h.jump, k = Math.min(1, (s.time - j.t) / POWERS.leap.fly); h.x = j.x + (j.tx - j.x) * k; h.y = j.y + (j.ty - j.y) * k; h.up = Math.sin(k * Math.PI) * 1.3; if (k >= 1) { h.up = 0; land(h); } return; }
      const prey = h.goal ? s.foes.find(f => f.id === h.goal && f.hp > 0 && !f.out) : null; if (h.goal && !prey) { h.goal = 0; h.tx = h.x; h.ty = h.y; if (pk('kriger', 6, 'g') && h.post) [h.tx, h.ty] = h.post; }
      if (h.back) { if (s.time >= h.back) { h.back = 0; h.hp = heroHp(); emit('hero', { x: h.x, y: h.y }); } return; }
      if (h.hp <= 0) { h.back = s.time + heroRest(); h.walk = false; emit('down', { x: h.x, y: h.y }); return; }
      if (s.time - h.busy > 3) h.hp = Math.min(heroHp(), h.hp + heroHp() * (tal(2, 'g') ? 0.16 : 0.08) * dt);
      if (prey) { const d = Math.hypot(prey.x - h.x, prey.y - h.y), k = Math.max(0, 1 - (C.far ? heroReach() * 0.8 : 0.33) / d) || 0; h.tx = Math.max(0, Math.min(COLS - 1, h.x + (prey.x - h.x) * k)); h.ty = Math.max(0, Math.min(ROWS - 1, h.y + (prey.y - h.y) * k)); } // stopper rett ved fienden
      const dx = h.tx - h.x, dy = h.ty - h.y, l = Math.hypot(dx, dy); h.walk = l > (prey ? prey.v > 0 ? 0.0004 : 0.12 : 0.03);
      if (h.walk) { const go = Math.min(l, heroSpeed() * dt); h.x += dx / l * go; h.y += dy / l * go; h.aim = Math.atan2(dy, dx); if (!prey && !pk('skytter', 2, 'c')) return; }
      if (h.dig) {
        const [x, y] = h.dig, q = block(x, y), k = x + ',' + y; if (!q) { h.dig = null; return; } h.aim = Math.atan2(y - h.y, x - h.x); if (!s.busy && !pk('kriger', 6, 'c') && !pk('magiker', 6, 'w')) return;
        s.work[k] = (s.work[k] || 0) + dt * (tal(2, 'c') || cls === 'bygger' ? 2 : 1); if ((h.cool -= dt) <= 0) { h.cool = 0.6; h.last = s.time; emit('chop', { x, y, q }); }
        if (s.work[k] >= DIGS[q].time) { delete s.work[k]; s.gone.push(k); const g = Math.round(DIGS[q].gold * (tal(2, 'c') ? 1.5 : 1) * (1 + 0.3 * rank('tdig'))); s.gold += g; h.dig = null; emit('dug', { x, y, q, g }); }
        return;
      }
      if ((h.cool -= dt) > 0) return;
      let f = null, bd = Infinity; const reach = heroReach();
      for (const o of prey ? [prey] : s.foes) if (o.hp > 0 && !o.under && o.y > -0.6) { const d = Math.hypot(o.x - h.x, o.y - h.y); if (d >= reach) continue; const v = cls === 'skytter' ? o.left : cls === 'magiker' ? -s.foes.filter(q => q.hp > 0 && Math.hypot(q.x - o.x, q.y - o.y) < C.splash).length + o.left * 0.01 : d; if (v < bd) { bd = v; f = o; } }
      if (!f) { h.cool = 0; return; }
      h.cool = 1 / C.rate / (1 + PATH.stats.rate * pts('rate')) / glory('rate') / (tal(5, 'w') ? 1.3 : 1) / (pk('magiker', 1, 'c') ? 1.2 : 1); h.last = s.time; h.aim = Math.atan2(f.y - h.y, f.x - h.x); h.hits = (h.hits || 0) + 1; heroAct(h, f);
    }
    // Kort: to vanlige og ett vanskelig. Trekkes av et tall i lagringen, så et lagret spill gir samme kort.
    const roll = () => (s.seed = (s.seed * 48271) % 2147483647) / 2147483647;
    const canRedraw = () => !!s.offer && !s.redrawn && (pk('magiker', 6, 'c') || pk('bygger', 6, 'c'));
    function redraw() { if (!canRedraw()) return false; s.redrawn = 1; deal(); return true; }
    function deal() {
      const pool = [...Object.keys(TOWERS).filter(t => unlocked(t)).map(t => 't_' + t), ...CARDS.filter(c => (ON.hero || c !== 'hero') && (ON.powers || c !== 'power') && !(rule === 'solo' && ['rate', 'range', 'cheap', 'gold', 'income'].includes(c)))], out = [], risks = RISKS.filter(c => rule !== 'solo' || c !== 'r_gold');
      while (out.length < (rank('tcard') ? 3 : 2) + (free || s.endless ? 1 : 0)) out.push(pool.splice(Math.floor(roll() * pool.length), 1)[0]);
      s.offer = free || s.endless ? out : [...out, risks[Math.floor(roll() * risks.length)]]; // de vanskelige kortene gir flere medaljer, så de er ikke med der det ikke gis noen
      emit('cards', {});
    }
    function pickCard(i) {
      const c = s.offer && s.offer[i]; if (!c) return false;
      s.offer = null; s.cards.push(c); if (c === 'gold') s.gold += 60 + 14 * s.wave; if (c === 'life') s.lives += has('life') ? 1 : 5; emit('card', { id: c, hard: RISKS.includes(c) }); return true;
    }
    function strike(f, st) { // alt et treff gjør med én fiende
      const king = f.type === 'konge', big = st.big && (king || f.type === 'berg') ? st.big : 1;
      if (st.acid && !f.acid) { f.acid = 1; f.armor *= 0.4; }
      if (st.crack) { if (f.sh > 0) { f.sh = Math.max(0, f.sh - st.strip); emit('block', { x: f.x, y: f.y, off: !f.sh }); } if (!(f.crk > 3)) { f.crk = (f.crk || 0) + 1; f.armor *= st.crack; } }
      if (st.src === 'jeger') { const k = f.hp / f.max; if (k > 0.7) st = { ...st, dmg: st.dmg * 0.7 }; else if (k < 0.5) st = { ...st, dmg: st.dmg * 1.3 }; if (st.end && !king && k < st.end) st = { ...st, dmg: f.hp * 9, pierce: true }; }
      if (st.down && FOES[f.type].air) { f.downT = s.time + st.down; chill(f, 0.6, st.down); }
      if (st.dot) { f.psn = f.psnT > s.time ? Math.max(f.psn, st.dmg) : st.dmg; f.psnT = s.time + st.dot; f.psnBy = st.src; f.psnId = actor; f.seen = s.time + 1.5; }
      else hurt(f, st.dmg * big, st.pierce, st.src);
      if (st.slow) { f.slow = f.slowT > s.time ? Math.min(f.slow || 1, st.slow) : st.slow; f.slowT = s.time + st.slowT * (king ? 0.5 : 1); }
      if (st.stun && !king && s.time >= (f.firm || 0)) { f.stunT = s.time + st.stun; f.firm = f.stunT + 1.5 * st.stun; } // etter en lammelse tåler fienden den neste en stund, så ingen låses fast
    }
    const flies = f => !!FOES[f.type].air && !(f.downT > s.time); // luftvernet kan tvinge flygende ned på bakken
    // Skyver en fiende bakover langs veien. Den samme fienden kan ikke skyves igjen med en gang, og den som har brukt lang tid, står imot
    function shove(f, k, rest = 2.5) {
      if (f.hp <= 0 || f.under || f.y < 0 || s.time < (f.still || 0)) return false; const len = (FOES[f.type].air ? sky : ground)[f.r].len, grit = Math.max(0, Math.min(1, (s.time - f.born) * FOES[f.type].speed / len - patience));
      k *= (WEIGHT[f.type] || 1) * (1 - grit); f.still = s.time + rest; f.shoveT = s.time + 0.35; f.shoveV = k / 0.35; return true;
    }
    function blast(x, y, st) {
      for (const f of s.foes) {
        if (f.hp <= 0 || f.under || (flies(f) ? !st.air : !st.ground)) continue;
        if (Math.hypot(f.x - x, f.y - y) <= st.splash + FOES[f.type].size * 0.5) strike(f, st);
      }
    }
    function pick(t, st, skip) {
      let best = null, score = -Infinity;
      for (const f of s.foes) {
        if (f.hp <= 0 || f.under || f.y < -0.6 || (skip && skip.includes(f)) || (flies(f) ? !st.air : !st.ground)) continue;
        const d = Math.hypot(f.x - t.x, f.y - t.y);
        if (d > st.range || d < (st.min || 0) || f.type === 'skygge' && !f.shown && !rank('sone') && d > SEE_R && !sunny('eye')) continue;
        if (rule === 'dark' && !f.lit) continue;
        // Ved likt velges den som er kommet lengst
        let v = t.mode === 'weak' ? -Math.round(f.hp) : t.mode === 'strong' ? Math.round(f.max) : t.mode === 'full' ? Math.round(f.hp / f.max * 200) : t.mode === 'near' ? -d : t.mode === 'heal' ? (f.type === 'lege' || f.boss === 'heal' ? 500 : 0) - f.left : -f.left;
        if (st.slow && t.mode === 'first' && f.slowT > s.time + 0.4) v -= 100;
        if (st.dot && t.mode === 'first' && f.psnT > s.time + 1) v -= 100;
        if (st.mark && f.aimT > s.time + 0.5) v -= 1e7; if (st.net && (f.stunT > s.time || f.firm > s.time)) v -= 100; if (st.gust && s.time < (f.still || 0)) v -= 100;
        if (v > score || v === score && f.left < best.left) { score = v; best = f; }
      }
      return best;
    }
    // Klumpene sikter dit fiendene kommer til å være, og sprer seg langs veien så feltene ikke havner oppå hverandre
    // cold: bremsetårnets felt. De ligger lenger, og kastes ett om gangen
    function embers(t, st, f, haste, k = 'fire') {
      const cold = k === 'cold', go = cold ? POOL.fly : k === 'laser' ? LASER.fly : EMBER.fly, r = cold ? st.splash * POOL.r : st.range * EMBER.r, most = cold ? 1 : 2, on = (o, more) => at((FOES[o.type].air ? sky : ground)[o.r], Math.max(0, o.d + Math.max(0, o.v) * go + more)), spots = [];
      const near = s.foes.filter(o => o !== f && o.hp > 0 && !o.under && o.y > -0.6 && (flies(o) ? st.air : st.ground) && Math.hypot(o.x - t.x, o.y - t.y) <= st.range).sort((a, b) => a.left - b.left);
      for (const o of [f, ...near]) spots.push(on(o, cold ? 0.35 : 0.1)); for (const k of [1.4, -1.4, 2.8, -2.8]) spots.push(on(f, k * r));
      const busy = [...s.fields.filter(q => q.by === t.id && q.end > s.time + go + 0.8), ...s.oil.filter(o => o.k && o.by === t.id).flatMap(o => o.pts.map(p => ({ x: p[0], y: p[1] })))], pts = [];
      for (const p of spots) if (pts.length < most && p.y > -0.4 && Math.hypot(p.x - t.x, p.y - t.y) <= st.range + 0.15 && !busy.some(q => Math.hypot(q.x - p.x, q.y - p.y) < r * 1.2) && !pts.some(q => Math.hypot(q[0] - p.x, q[1] - p.y) < r * 1.2)) pts.push([p.x, p.y]);
      if (!pts.length) pts.push([spots[0].x, spots[0].y]);
      s.oil.push({ id: s.id++, k, by: t.id, x: t.x, y: t.y, t0: s.time, t: s.time + go, pts, r, life: cold ? st.slowT + POOL.more : EMBER.time + 0.3 * rank('alc'), hot: t.spec === 'b' ? 1 : 0, every: 1 / st.rate / haste, st: { ...st, dmg: st.dmg * (cold ? 1 : EMBER.dmg) } });
    }
    function ignite(o) {
      for (const [x, y] of o.pts) {
        const old = s.fields.find(q => q.by === o.by && Math.hypot(q.x - x, q.y - y) < o.r * 0.7); // en ny klump på samme sted holder liv i feltet som alt brenner
        if (old) { Object.assign(old, { end: s.time + (o.life || EMBER.time), st: o.st, every: o.every, r: o.r, hot: o.hot }); continue; }
        s.fields.push({ id: s.id++, k: o.k, by: o.by, x, y, r: o.r, hot: o.hot, every: o.every, t0: s.time, end: s.time + (o.life || EMBER.time), st: o.st });
      }
    }
    // Felter fra samme bål legges ikke sammen: hver fiende brennes i takten til bålet, uansett hvor mange felter den står i
    function burnTurn() {
      for (const q of s.fields) for (const f of s.foes) {
        if (f.hp <= 0 || f.under || f.y < -0.6 || (flies(f) ? !q.st.air : !q.st.ground) || Math.hypot(f.x - q.x, f.y - q.y) > q.r + FOES[f.type].size * 0.5) continue;
        if (q.k === 'cold') chill(f, q.st.slow, 0.45); else f.fireT = s.time + 0.3; actor = q.by; const was = f.sear || (f.sear = {}); if (was[q.by] > s.time) continue; was[q.by] = s.time + q.every; if (q.k === 'cold') hurt(f, q.st.dmg, q.st.pierce, 'frost'); else strike(f, q.st);
      }
      actor = 0;
      s.fields = s.fields.filter(q => q.end > s.time);
    }
    const pools = t => t.type === 'ild' ? s.theme === 'troll' || s.theme === 'scifi' : ON.pools && t.type === 'frost';
    function fire(t, st, f, up, haste) {
      t.aim = Math.atan2(f.y - t.y, f.x - t.x); t.last = s.time; emit('shot', { type: t.type });
      const near = (r, x = t.x, y = t.y) => s.foes.filter(o => o.hp > 0 && !o.under && o.y > -0.6 && (flies(o) ? st.air : st.ground) && Math.hypot(o.x - x, o.y - y) <= r);
      const inCone = w => near(st.range + 0.2).filter(o => o === f || Math.abs((Math.atan2(o.y - t.y, o.x - t.x) - t.aim + Math.PI * 3) % (Math.PI * 2) - Math.PI) <= w || Math.hypot(o.x - t.x, o.y - t.y) < 0.5);
      if (st.cone) {
        for (const o of inCone(st.cone)) { strike(o, { ...st, dmg: st.dmg * (1.3 - 0.8 * Math.min(1, Math.hypot(o.x - t.x, o.y - t.y) / st.range)) }); if (st.shove) shove(o, st.shove, 2); }
        emit('cone', { x: t.x, y: t.y, a: t.aim, r: st.range, w: st.cone }); return;
      }
      if (st.gust) {
        for (const o of inCone(0.75)) { hurt(o, st.dmg, true, 'vind'); shove(o, st.gust * (FOES[o.type].air ? st.lift || 1 : 1), 3); }
        emit('gust', { x: t.x, y: t.y, a: t.aim, r: st.range }); return;
      }
      if (st.blades) { for (let i = 0; i < st.blades; i++) s.blades.push({ id: s.id++, by: t.id, x: t.x, y: t.y, ox: t.x, oy: t.y, a: t.aim + (st.blades > 1 ? (i ? 0.3 : -0.3) : 0), far: st.range + 0.4, t0: s.time, hit: [], back: [], st }); return; }
      if (st.mark) { const list = [f]; while (list.length < st.marks) { const o = pick(t, st, list); if (!o) break; list.push(o); } for (const o of list) { o.aim = o.aimT > s.time ? Math.max(o.aim, st.mark) : st.mark; o.aimT = s.time + st.markT; o.seen = s.time + 1.5; emit('tag', { x: o.x, y: o.y }); } return; }
      if (st.slam) { const p = at((FOES[f.type].air ? sky : ground)[f.r], Math.max(0, f.d + Math.max(0, f.v) * st.slam)); s.slams.push({ id: s.id++, by: t.id, x: p.x, y: p.y, ox: t.x, oy: t.y, t0: s.time, t: s.time + st.slam, r: st.splash, st }); return; }
      if (pools(t)) { embers(t, st, f, haste, t.type === 'frost' ? 'cold' : s.theme === 'scifi' ? 'laser' : 'fire'); return; }
      if (st.pulse && s.theme === 'medieval') { // varm olje: klumpene er i lufta en stund, og skaden kommer når de lander
        const go = OIL.fly, near = s.foes.filter(o => o.hp > 0 && !o.under && o.y > -0.6 && Math.hypot(o.x - t.x, o.y - t.y) <= st.range).sort((a, b) => a.left - b.left).slice(0, OIL.most), n = t.n || 0;
        const pts = near.map(o => { const q = [o.x + o.dx * Math.max(0, o.v) * go, o.y + o.dy * Math.max(0, o.v) * go], l = Math.hypot(q[0] - t.x, q[1] - t.y), k = Math.min(1, st.range / (l || 1)); return [t.x + (q[0] - t.x) * k, t.y + (q[1] - t.y) * k]; });
        while (pts.length < 2) { const a = t.aim + (n % 2 ? 1 : -1) * 0.7; pts.push([t.x + Math.cos(a) * st.range * 0.8, t.y + Math.sin(a) * st.range * 0.8]); } // minst to klumper i hvert kast
        s.oil.push({ id: s.id++, by: t.id, x: t.x, y: t.y, t0: s.time, t: s.time + go, pts, st: { ...st, splash: st.range } }); return;
      }
      if (st.pulse) { blast(t.x, t.y, { ...st, splash: st.range }); emit('pulse', { x: t.x, y: t.y, r: st.range }); return; }
      if (st.chain) {
        const pts = [[t.x, t.y - 0.45]], seen = new Set(); let cur = f, dmg = st.dmg;
        for (let i = 0; i < st.chain && cur; i++) {
          seen.add(cur.id); pts.push([cur.x, cur.y]); hurt(cur, dmg, true, 'lyn'); dmg *= 0.75 + 0.07 * rank('arc');
          let nx = null, nd = 1.6;
          for (const o of s.foes) {
            const d = Math.hypot(o.x - cur.x, o.y - cur.y);
            if (o.hp > 0 && !o.under && !seen.has(o.id) && o.y > -0.6 && d < nd) { nd = d; nx = o; }
          }
          cur = nx;
        }
        emit('zap', { pts }); return;
      }
      if (t.type === 'artil') {
        for (let i = 0; i < (st.shells || 1); i++) {
          const go = Math.hypot(f.x - t.x, f.y - t.y) / st.speed, d = f.d + f.v * go + (st.shells ? (i - 1) * 0.7 : 0), q = at(ground[f.r], Math.max(0, Math.min(ground[f.r].len, d)));
          s.shots.push({ id: s.id++, type: t.type, lv: t.lv, spec: t.spec, by: t.id, up, x: t.x, y: t.y - 0.3, tx: q.x, ty: q.y, target: 0, gone: 0, full: Math.max(0.01, Math.hypot(q.x - t.x, q.y - t.y + 0.3)) });
        }
        return;
      }
      const p = { id: s.id++, type: t.type, lv: t.lv, spec: t.spec, by: t.id, up, x: t.x, y: t.y - 0.3, tx: f.x, ty: f.y, target: f.id, gone: 0 };
      if (t.type === 'stein') { // sikter dit fienden kommer til å være
        const go = Math.hypot(f.x - t.x, f.y - t.y) / st.speed;
        const q = sunny('freeze') ? f : at(ground[f.r], Math.max(0, Math.min(ground[f.r].len, f.d + f.v * go)));
        p.tx = q.x; p.ty = q.y; p.target = 0;
      }
      p.full = Math.max(0.01, Math.hypot(p.tx - p.x, p.ty - p.y)); s.shots.push(p);
    }
    // Brakka: vaktene går ut på nærmeste vei, sperrer den, og kommer tilbake en stund etter at de er slått
    function guardTurn(t, dt) {
      const st = stats(t), own = s.units.filter(u => u.guard === t.id);
      if (!t.post || t.postR !== st.range) { let b = null, bd = st.range + 0.01; for (const g of ground) for (let d = 0.8; d < g.len - 0.6; d += 0.1) { const p = at(g, d), q = Math.hypot(p.x - t.x, p.y - t.y); if (q < bd - 0.05) { bd = q; b = p; } } t.post = b; t.postR = st.range; }
      if (!t.post) return; const up = boostFor(t), n = st.guards, side = [[0], [-0.24, 0.24], [-0.34, 0, 0.34]][Math.min(3, n) - 1];
      own.forEach((u, i) => { const k = side[i % side.length]; u.tx = t.post.x + t.post.dx * k + t.post.dy * (i % 2 ? 0.14 : -0.14); u.ty = t.post.y + t.post.dy * k + t.post.dx * (i % 2 ? 0.14 : -0.14); if (u.max !== st.hp) { u.hp += Math.max(0, st.hp - u.max); u.max = st.hp; u.hp = Math.min(u.hp, u.max); } u.hit = st.dmg * st.rate * up.dmg * might(t) * up.haste; u.grip = st.grip || 1; u.big = st.grip ? 1 : 0; if (s.time - (u.busy || -9) > 2) u.hp = Math.min(u.max, u.hp + u.max * 0.12 * dt); });
      if (own.length > n) own.slice(n).forEach(u => { u.hp = 0; }); if (own.length >= n) { t.cool = 0; t.full = 1; return; }
      if (t.full) { t.full = 0; t.cool = st.back; } if ((t.cool -= dt) > 0) return; t.cool = t.was2 ? st.back : 0; if (own.length + 1 >= n) t.was2 = 1;
      s.units.push({ id: s.id++, guard: t.id, x: t.x, y: t.y + 0.1, tx: t.post.x, ty: t.post.y, hp: st.hp, max: st.hp, hit: 0, grip: 1, end: 1e9, n: 0, last: -9 }); t.last = s.time; emit('men', { x: t.x, y: t.y });
    }
    // Mineleggeren: legger én mine om gangen på veien rundt seg, også mellom bølgene, der det er lengst til nærmeste mine
    function mineTurn(t, dt) {
      const st = stats(t), own = s.mines.filter(m => m.by === t.id); if (own.length >= st.mines) { t.cool = 0; return; }
      const up = boostFor(t); if ((t.cool -= dt * (between() ? 2 : 1)) > 0) return; t.cool = 1 / st.rate / up.haste; const R = st.range * (1 + eyeFor(t).see);
      let best = null, bd = -1; for (const g of ground) for (let d = 0.8; d < g.len - 0.3; d += 0.2) { const p = at(g, d); if (Math.hypot(p.x - t.x, p.y - t.y) > R) continue; const q = Math.min(3, ...s.mines.map(m => Math.hypot(m.x - p.x, m.y - p.y))) + ((t.id * 7 + own.length * 13 + Math.round(d * 5)) % 11) * 0.02; if (q > bd) { bd = q; best = p; } }
      if (!best) return; t.aim = Math.atan2(best.y - t.y, best.x - t.x); t.last = s.time; s.mines.push({ id: s.id++, by: t.id, ox: t.x, oy: t.y, x: best.x + (s.id % 5 - 2) * 0.06, y: best.y + (s.id % 3 - 1) * 0.08, t0: s.time }); emit('lay', { x: best.x, y: best.y });
    }
    function mineHits() {
      for (const m of s.mines) {
        const t = s.towers.find(t => t.id === m.by); if (!t) { m.done = 1; continue; } if (s.time < m.t0 + 0.5) continue;
        if (!s.foes.some(f => f.hp > 0 && !f.under && !flies(f) && f.y > -0.4 && Math.hypot(f.x - m.x, f.y - m.y) < 0.36 + (f.type === 'konge' ? 0.2 : 0))) continue;
        m.done = 1; const st = stats(t); st.dmg *= boostFor(t).dmg * might(t); t.n = (t.n || 0) + 1; actor = t.id; blast(m.x, m.y, st); actor = 0; emit('boom', { x: m.x, y: m.y, type: 'mine', r: st.splash });
      }
      s.mines = s.mines.filter(m => !m.done);
    }
    // Bladene som flyr ut og tilbake. Hver fiende treffes én gang hver vei
    function bladeTurn() {
      for (const b of s.blades) {
        const T = b.far / 2.6, k = (s.time - b.t0) / T; if (k >= 1) { b.done = 1; continue; } const d = b.far * (1 - (1 - 2 * k) ** 2), list = k < 0.5 ? b.hit : b.back; b.x = b.ox + Math.cos(b.a) * d; b.y = b.oy + Math.sin(b.a) * d; b.k = k;
        for (const f of s.foes) if (f.hp > 0 && !f.under && f.y > -0.6 && !list.includes(f.id) && Math.hypot(f.x - b.x, f.y - b.y) < 0.4 + FOES[f.type].size * 0.4) { list.push(f.id); actor = b.by; strike(f, b.st); actor = 0; emit('land', { x: f.x, y: f.y, type: 'bumer', a: b.a }); }
      }
      s.blades = s.blades.filter(b => !b.done);
    }
    // Strålen blir hetere så lenge den treffer den samme fienden
    function beamTurn(t, st, up, dt) {
      t.cool -= dt; const see = f => f && f.hp > 0 && !f.under && f.y > -0.6 && Math.hypot(f.x - t.x, f.y - t.y) <= st.range + 0.1;
      const was = (t.beam || []).map(id => s.foes.find(f => f.id === id)).filter(see), list = was.slice(0, st.beams); while (list.length < st.beams) { const o = pick(t, st, list); if (!o) break; list.push(o); }
      if (!list.length) { t.beam = null; t.hot = 0; return; } if (!was.length || was[0] !== list[0]) { t.hot = 0; emit('shot', { type: 'strale' }); } t.beam = list.map(f => f.id); t.hot = Math.min(1, (t.hot || 0) + dt / 3.5); t.aim = Math.atan2(list[0].y - t.y, list[0].x - t.x); t.last = s.time;
      if (t.cool > 0) return; t.cool = 1 / st.rate / up.haste; t.n = (t.n || 0) + 1; actor = t.id; for (const f of list) hurt(f, st.dmg * up.dmg * might(t) * (1 + (st.heat - 1) * t.hot), true, 'strale'); actor = 0;
    }
    function tick() {
      if (s.over) return;
      const dt = STEP; s.time += dt;
      if (s.sunT > 0) s.sunT = Math.max(0, s.sunT - dt);
      while (s.queue.length && s.queue[0].t <= s.time) {
        const q = s.queue.shift(); spawn(q.type, q.w, q.r, 0, false, q.k).part = q.part; if (q.type === 'konge') emit('boss', {});
      }
      for (const u of s.units) u.n = 0; if (s.hero) s.hero.n = 0;
      const horns = s.towers.filter(t => t.type === 'horn').map(t => [t.x, t.y, stats(t).range]), pace = (1 - 0.03 * rank('mud')) * (1 - 0.02 * rank('wslow')) * Math.pow(0.94, card('slow')) * (1 + 0.12 * card('r_speed')) * (has('hard') ? 1.1 : 1), fresh = s.foes.slice();
      if (s.hero && !s.hero.back) horns.push([s.hero.x, s.hero.y, pk('skytter', 6, 'g') || pk('aander', 6, 'g') ? 3.5 : 2]); for (const u of s.units) horns.push([u.x, u.y, 1]); const eyes = s.towers.filter(t => t.type === 'utkikk').map(t => [t.x, t.y, stats(t).range + 0.6]), spied = f => eyes.some(q => Math.hypot(q[0] - f.x, q[1] - f.y) <= q[2]); horns.push(...eyes);
      for (const f of fresh) {
        if (f.hp <= 0) continue;
        const d = FOES[f.type], route = (d.air ? sky : ground)[f.r], stuck = f.slowT > s.time || f.stunT > s.time || f.netT > s.time || sunny('freeze') || sunny('fear');
        if (f.type === 'konge') bossTurn(f);
        if (f.type === 'grave') f.under = !stuck && !f.stop && !(eyes.length && spied(f)) && f.d > 1 && route.len - f.d > 1.5 && (s.time - f.born + f.id * 0.37) % DIG.cycle < DIG.under;
        if (f.boss === 'dig') { const q = (s.time - f.born) % BURROW.cycle, under = !stuck && f.d > 1 && route.len - f.d > 1.5 && q > BURROW.cycle - BURROW.under; if (under !== !!f.under) emit('burrow', { x: f.x, y: f.y }); f.under = under; }
        if (f.type === 'skygge') f.shown = !!rank('sone') || f.seen > s.time || horns.some(q => Math.hypot(q[0] - f.x, q[1] - f.y) <= q[2]);
        if (f.type === 'lege' && f.y > -0.5 && s.time >= (f.next || 0)) { f.next = s.time + 1.2; let any = false; for (const o of s.foes) if (o !== f && o.hp > 0 && o.hp < o.max && !(o.cured > s.time) && Math.hypot(o.x - f.x, o.y - f.y) < HEAL_R) { o.cured = s.time + 1.1; o.hp = Math.min(o.max, o.hp + o.max * (o.type === 'konge' ? 0.012 : 0.07) * (1 - 0.12 * rank('rheal'))); any = true; } if (any) emit('heal', { x: f.x, y: f.y }); }
        const wall = holds(f); f.stop = !!wall;
        if (wall && wall === s.hero && tal(3, 'g')) hurt(f, f.max * 0.1 * dt, true, 'hero', true);
        if (wall) { wall.hp -= (4 + 3 * d.hurt) * (1 + 0.03 * f.w) * dt; wall.busy = s.time; if (wall.bone) { wall.last = s.time; wall.aim = Math.atan2(f.y - wall.y, f.x - wall.x); if (pk('aander', 2, 'c')) f.curseT = s.time + 1; hurt(f, (heroHit() * 1.8 * (wall.size || 1) * (pk('aander', 4, 'w') ? 1.6 : 1) + f.max * 0.02) * (wall.rage > s.time ? 1.6 : 1) * dt, true, 'hero', true); } else if (wall.wall) wall.last = s.time; else if (wall.guard) { wall.last = s.time; wall.aim = Math.atan2(f.y - wall.y, f.x - wall.x); const t = s.towers.find(t => t.id === wall.guard); if (t) t.n = (t.n || 0) + 1; actor = wall.guard; hurt(f, (wall.hit || 0) * dt, true, 'brakke', true); actor = 0; } else if (!wall.rate && wall.end) { wall.last = s.time; wall.aim = Math.atan2(f.y - wall.y, f.x - wall.x); hurt(f, f.max * 0.04 * dt, true, 'men', true); } }
        // En fiende som har brukt mye lengre tid enn veien tar, lar seg gradvis ikke bremse (se patience)
        const grit = Math.max(0, Math.min(1, (s.time - f.born) * d.speed / route.len - patience)), slowed = f.slowT > s.time ? (f.slow || 0.5) + (1 - (f.slow || 0.5)) * grit : 1;
        f.v = sunny('freeze') || wall ? 0 : sunny('fear') ? -d.speed * SUN.back * (f.type === 'konge' ? 0.4 : 1) : (f.stunT > s.time || f.netT > s.time) && grit < 1 ? 0 : d.speed * pace * mod('speed') * (f.rush ? 2 : f.boss === 'rage' ? 1 + 0.5 * (1 - f.hp / f.max) : f.fastT > s.time ? 1.3 : 1) * (f.under ? DIG.speed : 1) * slowed;
        if (pk('bygger', 5, 'g') && nearHero(f)) f.v *= 0.65; if (f.burnT > s.time) hurt(f, f.burn * dt, true, 'hero', true);
        if (f.psnT > s.time) { actor = f.psnId || 0; hurt(f, f.psn * dt, true, f.psnBy, true); actor = 0; }
        f.d = Math.max(f.v < 0 ? Math.min(f.d, 0.1) : -9, f.d + f.v * dt); if (f.shoveT > s.time) f.d = Math.max(Math.min(f.d, 0.3), f.d - f.shoveV * dt); f.left = (route.len - f.d) / d.speed;
        Object.assign(f, at(route, f.d)); if (f.v < 0) { f.dx = -f.dx; f.dy = -f.dy; } const w = ON.spread ? f.mini ? 0.12 : WIDE[f.type] ?? 0.17 : 0; f.x += (f.id * 0.618 % 1 - 0.5) * 2 * w; f.y += (f.id * 0.755 % 1 - 0.5) * 2 * w;
        if (f.hp > 0 && f.d >= route.len && rank('wback') && f.type !== 'konge' && (s.turned || 0) < 3) { s.turned = (s.turned || 0) + 1; f.d = route.len / 2; Object.assign(f, at(route, f.d)); f.left = (route.len - f.d) / d.speed; emit('gate', { x: f.x, y: f.y, r: 0.7 }); }
        if (f.hp > 0 && f.d >= route.len) {
          f.hp = 0; f.out = true; const n = s.guard ? 0 : f.type === 'konge' ? Math.max(1, Math.round((rank('keep') ? 5 : d.hurt) / (f.mini ? 2 : 1)) - rank('wboss')) : rule === 'ants' ? (f.id % 3 ? 0 : 1) : d.hurt; s.guard = Math.max(0, (s.guard || 0) - 1);
          if (n) s.leaks[f.type] = (s.leaks[f.type] || 0) + 1; s.lost += n; if (n) s.leak = s.wave; s.lives = Math.max(0, s.lives - n); emit('leak', { n });
        }
      }
      tickHelp(dt);
      if (rule === 'dark') for (const f of s.foes) f.lit = s.towers.some(t => Math.hypot(t.x - f.x, t.y - f.y) < 2.1) || s.units.some(u => Math.hypot(u.x - f.x, u.y - f.y) < 1.5) || s.sunT > 0 || !!s.hero && !s.hero.back && Math.hypot(s.hero.x - f.x, s.hero.y - f.y) < 2.8;
      if (rank('tbolt') && s.time >= (s.bolt || 0)) { let f = null; for (const o of s.foes) if (o.hp > 0 && !o.under && o.y > -0.4 && (!f || o.hp > f.hp)) f = o; if (f) { s.bolt = s.time + 8; emit('zap', { pts: [[f.x + 0.5, f.y - 5], [f.x - 0.2, f.y - 2.4], [f.x, f.y]] }); hurt(f, f.max * (f.type === 'konge' ? 0.03 : 0.25), true, 'sun', true); } }
      const chain = links().size, quick = rank('tfast') && s.time - (s.t0 || 0) < 12 ? 1 + 0.07 * rank('tfast') : 1;
      const seers = s.towers.some(t => t.type === 'utkikk');
      for (const t of s.towers) {
        if (t.type === 'horn' || t.type === 'utkikk' || t.type === 'gruve' || t.out > s.time) continue;
        if (t.type === 'brakke') { guardTurn(t, dt); continue; } if (t.type === 'mine') { mineTurn(t, dt); continue; }
        if (t.type !== 'strale' && (t.cool -= dt) > 0) continue;
        const st = stats(t), eye = seers ? eyeFor(t) : null; if (eye) st.range *= 1 + eye.see; if (sunny('eye')) st.range *= SUN.range;
        if (t.type === 'strale') { beamTurn(t, st, boostFor(t), dt); continue; }
        const f = pick(t, st);
        if (!f) { t.cool = 0; continue; }
        const up = boostFor(t), hit = [f]; up.dmg *= might(t); t.n = (t.n || 0) + 1; if (rank('crit') && t.n % (11 - 2 * rank('crit')) === 0) up.dmg *= 2 + 0.3 * rank('ccrit'); if (eye && eye.keen && t.n % Math.max(3, 9 - Math.round(eye.keen / 2)) === 0) up.dmg *= 2; if (t.type === 'sjel') up.dmg *= 1 + soulOf(t, st); if (t.type === 'lyn') up.dmg *= linkBoost(chain.get(t.id)); if (rank('sfar') && Math.hypot(f.x - t.x, f.y - t.y) > 2.5) up.dmg *= 1 + 0.05 * rank('sfar'); if (rank('vop') && t.fresh !== s.wave) { t.fresh = s.wave; up.dmg *= 3; } st.dmg *= up.dmg;
        for (let i = 1; i < (st.multi || 1); i++) { const o = pick(t, st, hit); if (o) hit.push(o); }
        actor = t.id; hit.forEach(o => fire(t, st, o, up.dmg, up.haste)); actor = 0; t.cool = (pools(t) ? t.type === 'frost' ? POOL.wait : EMBER.wait : 1) / st.rate / up.haste / quick;
      }
      for (const o of s.oil) if (o.t <= s.time) { o.done = 1; actor = o.by || 0; if (o.k) ignite(o); else blast(o.x, o.y, o.st); emit(o.k === 'cold' ? 'pool' : o.k ? 'ember' : 'oil', { x: o.x, y: o.y, pts: o.pts, hot: o.hot, k: o.k, r: o.r }); }
      if (s.mines.length) mineHits(); if (s.blades.length) bladeTurn();
      for (const q of s.slams) if (q.t <= s.time) { q.done = 1; actor = q.by; blast(q.x, q.y, q.st); emit('quake', { x: q.x, y: q.y, r: q.r }); } if (s.slams.length) s.slams = s.slams.filter(q => !q.done);
      if (s.oil.length) s.oil = s.oil.filter(o => !o.done);
      actor = 0; if (s.fields.length) burnTurn();
      for (const p of s.shots) {
        const st = stats(p); st.dmg *= p.up || 1; const f = p.target && s.foes.find(f => f.id === p.target);
        if (f && f.hp > 0) { p.tx = f.x; p.ty = f.y; }
        const dx = p.tx - p.x, dy = p.ty - p.y, l = Math.hypot(dx, dy), go = st.speed * dt; p.gone += go;
        if (l <= go) {
          p.done = true; actor = p.by || 0;
          if (st.net) {
            const list = s.foes.filter(o => o.hp > 0 && !o.under && o.y > -0.6 && Math.hypot(o.x - p.tx, o.y - p.ty) < 0.95).sort((a, b) => Math.hypot(a.x - p.tx, a.y - p.ty) - Math.hypot(b.x - p.tx, b.y - p.ty)).slice(0, st.net);
            for (const o of list) { hurt(o, st.dmg, st.pierce, 'garn'); if (o.type === 'konge') chill(o, 0.6, 2 * st.hold); else if (s.time >= (o.firm || 0)) { daze(o, st.hold); o.netted = o.stunT; } if (st.sting) { o.psn = Math.max(o.psnT > s.time ? o.psn : 0, st.dmg * st.sting); o.psnT = s.time + st.hold + 1; o.psnBy = 'garn'; o.psnId = p.by; } }
            emit('net', { x: p.tx, y: p.ty });
          } else if (st.splash) { blast(p.tx, p.ty, st); emit('boom', { x: p.tx, y: p.ty, type: p.type, r: st.splash }); }
          else { if (f && f.hp > 0) strike(f, st); emit('land', { x: p.tx, y: p.ty, type: p.type, a: Math.atan2(dy, dx) }); }
          actor = 0;
        } else { p.x += dx / l * go; p.y += dy / l * go; }
      }
      s.shots = s.shots.filter(p => !p.done); s.foes = s.foes.filter(f => f.hp > 0);
      if (test) { s.lives = 99; s.gold = Math.max(s.gold, 50000); }
      if (s.lives <= 0 && rank('stand') && !s.stood && !has('life')) { s.stood = true; s.lives = 5; shine(); emit('stand', {}); }
      if (s.lives <= 0) { s.over = 'lost'; emit('lose', {}); return; }
      const clearOf = n => !s.queue.some(q => q.w <= n) && !s.foes.some(f => f.w <= n);
      while (s.tech && s.paid < s.wave && clearOf(s.paid + 1)) { s.paid++; const q = free || s.endless ? 0 : gemsFor(map.id, s.paid, s.round) * grade.pay * (1 + 0.04 * rank('tlu')) * (1 + 0.1 * rank('luck')) * xpRate() + (s.luck || 0) + 1e-9, g = Math.floor(q); if (!free && !s.endless) s.luck = q - g; if (rule === 'endless') s.score = (s.score || 0) + ENDLESS.wave * s.paid; emit('beat', { n: s.paid, g }); if (ON.cards && !s.kid && s.paid % 5 === 0 && (s.paid < last || s.endless) && !s.offer) deal(); }
      if (s.busy && !s.queue.length && !s.foes.length) {
        s.busy = false; s.calm = s.leak === s.wave ? 0 : (s.calm || 0) + 1; if (s.hero && !s.hero.back && (pk('magiker', 6, 'g') || pk('bygger', 6, 'g'))) s.hero.hp = heroHp(); if (rank('repair') && !has('life') && s.wave % (6 - rank('repair')) === 0) s.lives++; if (pk('bygger', 3, 'g') && !has('life') && s.wave % 3 === 0) s.lives++;
        const g = clearBonus(s.wave); s.gold += g; for (const t of s.towers) if (t.type === 'gruve') t.n = 1; emit('clear', { g });
        if (s.wave >= last && !s.endless) { s.over = 'won'; emit('win', {}); }
      }
    }
    // Hvor en fiende under bakken kommer opp igjen, hvis helten har talentet som viser det
    function rise(f) {
      if (!f.under || !(pk('skytter', 6, 'w') || pk('aander', 6, 'c'))) return null; const big = f.type === 'konge', q = big ? BURROW : DIG, left = big ? q.cycle - (s.time - f.born) % q.cycle : q.under - (s.time - f.born + f.id * 0.37) % q.cycle;
      const g = ground[f.r]; return at(g, Math.min(g.len - 1.5, f.d + Math.max(0, f.v) * Math.max(0, left)));
    }
    // Det som teller på poengtavlene: brettet, bølgene og poengene. På vanlige brett teller bare det som kommer etter at brettet er slått.
    // counts er usann på lett og i barnemodus, der fiendene er svakere
    function lap() {
      if (!s.tech) return null; if (rule === 'endless') return { m: map.id, w: s.paid, p: (s.score || 0) + s.kills, counts: true };
      if (!s.endless || free) return null; const w = s.paid - last; return { m: keyOf(map.id, s.round), w, p: ENDLESS.wave * w * (w + 1) / 2 + s.kills - s.kills0, counts: !s.kid && s.diff !== 'easy' };
    }
    return {
      mode, free, tune, grade, undo, canUndo, send, lap, mayCrown, links, linkBoost, hornsNear, rise, canRedraw, redraw, rule, scout: () => pk('skytter', 6, 'c'), afterWave: () => s.wave + 2 > last && !s.endless ? null : groups(s.wave + 2), kingAt: (n, i) => kingOf(tune, n, last, i),
      s, map, onPath, stats, upCost, needsSpec, boostFor, unlocked, price, startLv, sunNeed, topLv, last, sellValue, towerAt, canBuild, build, upgrade, sell, canStart, startWave, sunrise, tick,
      nextWave: () => groups(s.wave + 1),
      // Oppgraderinger kjøpt midt i kampen gjelder med en gang: lag spillet på nytt fra save() etter dette
      retool(tech, build) { const was = s.tech || {}, up = k => (tech[k] || 0) - (was[k] || 0); s.gold += 25 * up('gold') + 10 * up('camp') + 20 * up('tra'); if (!has('life')) { const l = 3 * up('lives') + 2 * up('wat'); s.lives += l; s.life0 += l; } s.tech = { ...tech }; if (build) s.build = JSON.parse(JSON.stringify(build)); if (s.deck && !s.kid && !mode) for (const t of FIRST) if (TECH[t] && tech[t] && !was[t] && s.deck.length < s.slots && !s.deck.includes(t)) s.deck.push(t); return JSON.parse(JSON.stringify(s)); },
      setMode(id, m) { const t = s.towers.find(t => t.id === id); if (t) t.mode = m; },
      keepGoing() { if (s.over === 'won') { s.over = null; s.endless = true; s.kills0 = s.kills; } },
      advance(sec) { acc = Math.min(acc + sec, 0.25); while (acc >= STEP) { tick(); acc -= STEP; } },
      owned: type => test || rule !== 'solo' && mine(type), reach, eyeFor, soulOf, moveHero, chase, dig, block, heroHp: () => s.hero ? heroHp() : 0, heroHit: () => heroHit(), heroRest, menHp, tal, heroNeed, power, kit, sunny, ult, inAura, pk, roadNear, wait, pickCard, xpRate, kindsFull,
      stars: all => { const k = s.lives / s.life0; return Math.min(all ? 3 : grade.stars, k >= 0.9 ? 3 : k >= 0.5 ? 2 : 1); },
      linkOf: t => linkBoost(links().size.get(t.id)), drain() { const e = events; events = []; return e; },
      save: () => JSON.parse(JSON.stringify(s))
    };
  }
  const MODES = ['first', 'strong', 'weak', 'full', 'near', 'heal'];
  return { MORE, EXTRA, FIRST, IDLE, AID, PLAIN, nodeOf, towerOpen, towersOf, slotsOf, suggest, deckOf, MODES, DIFF, MODS, TOUGH, ENDLESS, bestRuns, treeSize, treeHas, BONUS, mapOf, isBonus, KINGS, kingOf, LINK, STACK, POOL, LASER, WARD, PULSE, OUTER, runsOf, putRun, bestEnds, pathCost, ON, OIL, EMBER, HEROES, heroOpen, heroXp, GOOD, matchOf, goodFor, CROWD, HEALERS, MOOD, HERO, DIGS, POWERS, KITS, OLDKIT, SUNS, CHALLENGES, CARDS, RISKS, RISK_XP, HEAL_R, SEE_R, PATH, heroPts, heroLevel, heroWay, heroCost, heroSpent, heroFull, gloryN, gloryOf, GLORY, talentsOpen, starXp, challengeXp, create, MAPS, TOWERS, FOES, LEVELS, SPECS, SPEC_LV, COLS, ROWS, TECH, needOf, techCost, techMet, techOpen, techSpent, upgradeProgress, moreMaps, mergeProgress, openTo, gemsFor, firstWin, keyOf, roundOpen, openTo2, STEP };
});
