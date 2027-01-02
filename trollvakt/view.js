/* Towerheim – skjerm, trykk og lyd.
   Bruk:  const spill = TowerWatch.mount(element, { onEnd: r => ..., onExit: () => ... });
          spill.pause(); spill.destroy();
   Valg:  theme    'troll' | 'orc' | 'scifi' | 'medieval'
          art      'toon' (tegneserie, standard) | 'model' (animerte 3D-modeller). Uten gl.js og models.js finnes bare 'toon'
          lang     'en' (standard) | 'no'. Spillerens eget valg på startskjermen går foran
          map      start rett på en bane ('dalen' | 'enga' | ..., se MAPS i engine.js)
          resume   tidligere spill.save()
          storage  nøkkel for lagring på enheten, eller false for å slå av
          sync     { load: async () => prog | null, save: prog => ... } lagrer framgangen et annet sted i tillegg
          account  innlogging og lagring på nett, se account.js
          guide    adressen til guiden. Viser et spørsmålstegn på startskjermen som åpner den i en ny fane
          scores   { top: async brett => ({ m, top }), send: async (brett, innhold) => ({ m, top, place }) } er poengtavlene, se board.js
          install  { ready: () => bool, go: () => void, onChange } viser knappen «Installer spillet» i innstillingene
          sound    false starter uten lyd
          features slå av deler av spillet, f.eks. { hero: false, cards: false }. Alle delene står i ON i engine.js
          onEnd    får { theme, map, wave, won, kills, stars } når et spill er slutt
          onExit   viser knappen «Exit» i menyen og kalles når den trykkes */
(function (root) {
  const E = root.TrollvaktEngine, FE = root.TowerFeats, A = root.TowerArt, X = root.TowerText, MO = root.TowerModes, U = A.U, IDS = Object.keys(X.THEMES);
  const ICON = {
    heart: '<svg viewBox="0 0 24 24"><path fill="#ef5a40" d="M12 21C3 14 2 10 2 7.500A5.500 5.500 0 0 1 12 5a5.500 5.500 0 0 1 10 2.500C22 10 21 14 12 21z"/></svg>',
    coin: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#d9971b"/><circle cx="11.400" cy="11.400" r="8" fill="#ffd23f"/><path d="M11.400 7v9M8 9.500l3.400-2.500 3.400 2.500" stroke="#a86a12" stroke-width="2" fill="none"/></svg>',
    flag: '<svg viewBox="0 0 24 24"><path d="M5 2v20" stroke="#c3d8c4" stroke-width="2.500"/><path fill="#fbf3dc" d="M6 3h14l-4 5 4 5H6z"/></svg>',
    medal: '<svg viewBox="0 0 24 24"><path fill="#d5432a" d="M6 1h5l3 8H9z"/><path fill="#3f7fc4" d="M18 1h-5l-3 8h5z"/><circle cx="12" cy="15" r="8" fill="#b9791a"/><circle cx="12" cy="14.600" r="7" fill="#ffd23f"/><path fill="#b9791a" d="M12 10l1.400 2.900 3.200.4-2.400 2.200.7 3.100-2.900-1.600-2.900 1.600.7-3.100-2.400-2.200 3.200-.4z"/></svg>',
    cup: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.200" d="M7 5H3c0 4 2 6 4.500 6M17 5h4c0 4-2 6-4.500 6"/><path fill="currentColor" d="M6.500 2.500h11V9a5.500 5.500 0 0 1-4.200 5.300V18H17v3.500H7V18h3.700v-3.700A5.500 5.500 0 0 1 6.500 9z"/></svg>',
    gift: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 1.500l2.600 5.200L20 4.500l-2.200 5.400L23 12.500l-5.200 2.600L20 20.500l-5.400-2.200L12 23.500l-2.600-5.200L4 20.500l2.200-5.400L1 12.500l5.200-2.600L4 4.500l5.400 2.200z"/></svg>',
    xp: '<svg viewBox="0 0 24 24"><path fill="#9be564" d="M12 2l10 8v5l-10-8-10 8v-5z"/><path fill="#5fb53a" d="M12 11l10 8v4l-10-8-10 8v-4z"/></svg>',
    lock: '<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.600"/><rect x="4" y="10.500" width="16" height="11" rx="2.500" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#ffd23f"/><path d="M6.500 12.500l4 4 7-8.500" fill="none" stroke="#4a2a00" stroke-width="3"/></svg>',
    pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    run: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3l15 9-15 9z"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" d="M3 7h8M17 7h4M3 17h4M13 17h8"/><circle cx="14" cy="7" r="3" fill="none" stroke="currentColor" stroke-width="2.400"/><circle cx="10" cy="17" r="3" fill="none" stroke="currentColor" stroke-width="2.400"/></svg>',
    globe: '<svg viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" d="M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19zM2.500 12h19M12 2.500c-6 6-6 13 0 19 6-6 6-13 0-19z"/></svg>',
    help: '<svg viewBox="0 0 24 24"><path d="M7.500 8.500a4.500 4.500 0 1 1 6.700 3.900c-1.500.9-2.200 1.700-2.200 3.400" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="20.500" r="1.900" fill="currentColor"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="M12 2l3 6.500 7 .8-5.200 4.700 1.500 7L12 17.500 5.700 21l1.500-7L2 9.300l7-.8z"/></svg>'
  };
  const GLYPH = {
    gold: '<ellipse cx="12" cy="18" rx="8" ry="3.500"/><ellipse cx="12" cy="13" rx="8" ry="3.500"/><ellipse cx="12" cy="8" rx="8" ry="3.500"/>',
    tax: '<path d="M5 2v20M6 3h14l-4 4 4 4H6"/><circle cx="16" cy="18" r="3.500"/>',
    bounty: '<path d="M5 3h14v18H5zM9 7h6M9 17h6"/><circle cx="12" cy="12" r="2.500"/>',
    sale: '<path d="M3 11V3h8l10 10-8 8z"/><circle cx="7.500" cy="7.500" r="1.500"/>',
    bank: '<path d="M3 20h18M12 4l9 5H3zM6 10v8M12 10v8M18 10v8"/>',
    dmg: '<path d="M20 3l-1 6-9 9-4-4 9-9zM4 13l7 7M3 21l4-4"/>',
    rate: '<path d="M4 5l7 7-7 7M12 5l7 7-7 7"/>',
    range: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5"/>',
    lv5: '<path d="M5 14l7-7 7 7M5 20l7-7 7 7"/>',
    lv6: '<path d="M3 21h18M3 17L2 7l6 4 4-7 4 7 6-4-1 10z"/>',
    vet: '<path d="M12 2l3 6.500 7 .8-5.200 4.700 1.500 7L12 17.500 5.700 21l1.500-7L2 9.300l7-.8z"/>',
    lives: '<path d="M12 21C3 14 3 10 3 8a4.500 4.500 0 0 1 9-1.500A4.500 4.500 0 0 1 21 8c0 2 0 6-9 13z"/>',
    charge: '<path d="M13 2L5 13h6l-1 9 9-12h-6z"/>',
    long: '<path d="M6 2h12M6 22h12M7 2c0 6 10 8 10 14v6M17 2c0 6-10 8-10 14v6"/>',
    crack: '<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM13 3l-3 6 4 3-3 8"/>',
    stand: '<path d="M4 21V9h3V5h3v4h4V5h3v4h3v12zM10 21v-5h4v5"/>',
    crew2: '<path d="M4 4h11v8c0 5-3 7-5.500 9C7 19 4 17 4 12zM9.500 7.500v7M6.500 10.500h6M20 2v20M18 5l2-3 2 3"/>',
    fall: '<path d="M21 3l-6 6M15 3l-4 4M21 9l-4 4"/><circle cx="9" cy="15" r="6"/>'
  };
  Object.assign(GLYPH, {
    camp: '<path d="M12 4L3 20h18zM12 4l-1.500-2M12 4l1.500-2M12 12l-3 8h6z"/>',
    heavy: '<path d="M4 4h12v7H4zM16 6h3v3h-3M10 11v11"/>',
    scrap: '<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>',
    repair: '<path d="M20 6l-4 4-3-3 4-4a5.500 5.500 0 0 0-7 7L3 17l4 4 7-7a5.500 5.500 0 0 0 6-8z"/>',
    zeal: '<path d="M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 4 4 1-3 1-6 0-9z"/>',
    ready: '<circle cx="12" cy="12" r="4.500"/><path d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2 2M17.400 17.400l2 2M19.400 4.600l-2 2M6.600 17.400l-2 2"/>',
    first: '<path d="M12 3v11M7 9l5 5 5-5M4 20h16"/>', finish: '<path d="M5 11a7 7 0 0 1 14 0v4l-3 1v4H8v-4l-3-1z"/><circle cx="9.500" cy="11.500" r="1.300"/><circle cx="14.500" cy="11.500" r="1.300"/>',
    might: '<path d="M12 2l2.500 6.500L21 11l-6.500 2.500L12 20l-2.500-6.500L3 11l6.500-2.500zM19 3v4M17 5h4M5 17v4M3 19h4"/>', valor: '<path d="M5 3h14v8c0 5-3 8-7 10-4-2-7-5-7-10zM12 6l1.500 3.500 3.500.5-2.500 2.500.5 3.500-3-1.800L9 16l.5-3.500L7 10l3.500-.5z"/>', swift: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 3M2 4l3-2M22 4l-3-2"/>',
    crit: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.500 8.500v.01M15.500 15.500v.01M12 12v.01M15.500 8.500v.01M8.500 15.500v.01" stroke-width="3"/>',
    mentor: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>', myth: '<path d="M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4M5 21h14M8 18h8M12 12v3"/>', legion: '<path d="M6 21V6l6-3 6 3v15l-6-3zM9 10h6M9 13.500h6"/>',
    early: '<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6"/>', prize: '<path d="M7 3h10v6a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 14v4M8 21h8"/>', luck: '<path d="M8.500 16a7 7 0 1 1 7 0v2.500h-7zM9.500 21.500h5M12 16v-5M9.500 9.500L12 11l2.500-1.500"/>',
    mud: '<path d="M2 8c3-3 5-3 7 0s5 3 7 0 4-3 6 0M2 14c3-3 5-3 7 0s5 3 7 0 4-3 6 0M2 20c3-3 5-3 7 0s5 3 7 0 4-3 6 0"/>', shield: '<path d="M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5zM8 12l3 3 5-6"/>', keep: '<path d="M4 21V10a8 8 0 0 1 16 0v11zM9 3v18M15 3v18M4 12h16M4 17h16"/>',
    pulse: '<circle cx="12" cy="12" r="2.500"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="10"/>', mint: '<path d="M12 22V8M12 12C8 12 6 9 6 6c4 0 6 2 6 6zM12 17c4 0 6-3 6-6-4 0-6 2-6 6zM12 8c-2-2-2-4 0-6 2 2 2 4 0 6z"/>', echo: '<path d="M20 12a8 8 0 1 1-3-6.200M20 3v5h-5"/><path d="M12.500 8l-3 5h5l-3 4"/>',
    elem: '<path d="M12 2l9 5v10l-9 5-9-5V7zM12 2v20M3 7l18 10M21 7L3 17"/>', cold: '<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9 3.500l3 3 3-3M9 20.500l3-3 3 3"/>', tox: '<path d="M12 2c4 5 7 9 7 12.500a7 7 0 0 1-14 0C5 11 8 7 12 2zM9 15a3 3 0 0 0 3 3"/>', arc: '<path d="M3 5l6 3-3 4 7 1-3 4 11 4M14 3l3 4h4"/>', storm: '<path d="M6 13a4 4 0 0 1 0-8 6 6 0 0 1 11.500 1A3.700 3.700 0 0 1 18 13M13 9l-4 6h5l-3 7"/>',
    hunt: '<path d="M12 14l-3 4 3 4 3-4zM12 14C6 14 5 9 5 3M12 14c6 0 7-5 7-11M5 8H2M19 8h3"/>', hsmaa: '<path d="M4 20c6-1 12-7 16-16M20 4h-6M20 4v6M4 4l16 16"/>', hvarg: '<ellipse cx="12" cy="16" rx="4.500" ry="4"/><circle cx="5.500" cy="11" r="1.800"/><circle cx="9.500" cy="6" r="1.800"/><circle cx="14.500" cy="6" r="1.800"/><circle cx="18.500" cy="11" r="1.800"/>', hravn: '<path d="M2 9c4-3 8-1 10 4 2-5 6-7 10-4-4 0-6 3-7 7l-3 3-3-3C8 12 6 9 2 9z"/>', hkonge: '<path d="M4 9l4 3 4-7 4 7 4-3-2 9H6z"/><path d="M12 1v2M12 20v3M1 13h2M21 13h2"/>',
    crew: '<circle cx="8" cy="7" r="3.500"/><path d="M2 20c0-5 2-7 6-7s6 2 6 7M18 8v8M14 12h8"/>', team: '<circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M2 20c0-5 2-7 5-7s5 2 5 7c0-5 2-7 5-7s5 2 5 7"/>', mixed: '<circle cx="7" cy="7" r="4"/><path d="M14 3h7v8h-7zM7 13l5 8H2zM17.500 13.500l4 4-4 4-4-4z"/>', solo: '<circle cx="12" cy="7" r="4"/><path d="M5 21c0-6 3-8 7-8s7 2 7 8"/>', march: '<path d="M3 18l6-6 4 4 8-9M21 13V7h-6"/>',
    coins: '<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v9c0 2 3 3 6 3M15 7v4"/><circle cx="16.500" cy="16.500" r="5"/><path d="M14.500 16.500h4"/>', elite: '<path d="M5 9l7-6 7 6M5 15l7-6 7 6M5 21l7-6 7 6"/>', wayA: '<path d="M12 21v-8L4 5M4 11V5h6M12 13l5-5"/>', wayB: '<path d="M12 21v-8l8-8M20 11V5h-6M12 13L7 8"/>',
    blast: '<path d="M12 2l2.500 6L20 5l-2 6 5 2-6 2 2 6-6-3-3 5-1-6-6 1 4-5-4-4 6 0z"/>',
    chain: '<circle cx="5" cy="18" r="3"/><circle cx="12" cy="7" r="3"/><circle cx="19" cy="17" r="3"/><path d="M6.600 15.500l3.800-6M13.700 9.500l3.700 5"/>'
  });
  Object.assign(GLYPH, { vol: GLYPH.rate, vsp: GLYPH.blast, vrg: GLYPH.range, vbo: GLYPH.heavy, vend: GLYPH.keep, vop: GLYPH.ready, alc: '<path d="M9 2h6M10 2v7l-6 10c-1 2 0 3 2 3h12c2 0 3-1 2-3l-6-10V2M7 15h10"/>', apo: GLYPH.tox, afr: GLYPH.mud, abu: GLYPH.zeal, aly: GLYPH.chain, ajump: GLYPH.arc,
    tra: '<path d="M3 9l2-6h14l2 6M3 9c0 4 6 4 6 0 0 4 6 4 6 0 0 4 6 4 6 0M5 12v9h14v-9M9 21v-5h6v5"/>', tdig: '<path d="M14 4l6 6M17 7L5 19l-2-2L15 5M12 3c4-1 8 3 9 8"/>', tinc: GLYPH.tax, tlu: GLYPH.prize, tup: GLYPH.sale, tcard: '<path d="M4 6l9-3 5 15-9 3zM15 5h5v13"/>', wat: GLYPH.stand, wboss: GLYPH.hkonge, wrest: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M12 9v7M8.500 12.500h7"/>', wpow: GLYPH.charge, wslow: '<path d="M2 8h6l2 4 3-5 2 5h7M4 17h16"/>', wback: GLYPH.echo,
    com: GLYPH.team, cdmg: GLYPH.dmg, chp: GLYPH.shield, cmen: GLYPH.long, clv: GLYPH.elite, cspd: GLYPH.march, cra: '<path d="M3 21h18M5 21v-4h14v4M7 17V8h10v9M10 8V3h4v5"/>', cold1: GLYPH.camp, cnew: GLYPH.elem, chigh: GLYPH.lv6, cspec: GLYPH.wayA, ccrit: GLYPH.crit });
  Object.assign(GLYPH, { sco: GLYPH.range, ssky: GLYPH.hravn, sgho: GLYPH.hvarg, sfar: GLYPH.hsmaa, snew: GLYPH.first, sone: '<path d="M1.500 12C5 6 8 4.500 12 4.500S19 6 22.500 12C19 18 16 19.500 12 19.500S5 18 1.500 12z"/><circle cx="12" cy="12" r="3.500"/>',
    sie: GLYPH.stand, spl: GLYPH.blast, sarm: GLYPH.crack, sslow: GLYPH.cold, scrowd: GLYPH.team, scat: '<path d="M2 21L9 7l4 6 2-3 7 11zM15 3v.01M19 5v.01M18 9v.01" stroke-width="2.400"/>',
    rit: '<path d="M12 2l9 16H3zM12 22L3 7h18z"/>', rpsn: GLYPH.tox, rkil: GLYPH.charge, rsun: GLYPH.ready, rheal: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6zM3 3l18 18"/>', rlife: GLYPH.lives, tem: '<path d="M2 9h11a3.500 3.500 0 1 0-3.500-3.500M2 14h16a3.500 3.500 0 1 1-3.500 3.500M2 19h7"/>', tch: GLYPH.chain, tfast: GLYPH.rate, tboss: GLYPH.hkonge, tclean: GLYPH.shield, tbolt: GLYPH.storm,
    ban: GLYPH.charge, bnew: GLYPH.crew, bpay: GLYPH.tax, bnear: GLYPH.mixed, btop: GLYPH.lv5, bhero: '<path d="M5 2v20M6 3h13l-3 4.500 3 4.500H6"/>', crown: GLYPH.lv6 });
  // Ikon for nodene i tårngruppene: d er skade, r er fart, k er toppen, a og b er spesialiseringene, s varierer
  const glyphOf = id => { const [t, q] = id.split('_'); return GLYPH[!q ? t : q === 'd' ? 'dmg' : q === 'k' ? 'vet' : q === 'a' ? 'wayA' : q === 'b' ? 'wayB' : q === 'x' ? 'coins' : q === 'm' ? 'might' : q === 'u' ? 'valor' : q === 'v' ? 'elite' : q === 'r' ? (t === 'horn' ? 'range' : 'rate') : { stein: 'blast', frost: 'long', gift: 'long', lyn: 'chain', horn: 'charge' }[t] || SIGN[t] || 'range']; }, SIGN = { bryt: 'crack', garn: 'long', brakke: 'shield', gruve: 'tax', merke: 'long', mine: 'blast', artil: 'blast', sjel: 'might', strale: 'range' };
  const CARD = { rate: 'rate', range: 'range', gold: 'gold', cheap: 'sale', life: 'lives', slow: 'mud', armor: 'crack', boss: 'hkonge', hero: 'stand', power: 'charge', income: 'tax', r_hp: 'shield', r_speed: 'march', r_gold: 'bounty' };
  // Det som virker godt mot hver fiende: tårn, soldater (men) eller nedslag (hit)
  const WEAK = E.GOOD;
  const PIC = root.TowerPics; // bildene til talentene, egenskapene og kreftene til heltene, se pics.js
  // Hver gruppe i treet har sin farge
  const TINT = { core: '#fbf3dc', attack: '#ff7a5c', master: '#ffb43d', legend: '#ffe9a8', economy: '#ffd84d', defence: '#7ed389', power: '#c79bff', bue: '#a5d65a', stein: '#d9b48a', frost: '#7cd3ff', gift: '#5fe0a0', ild: '#ff9350', snipe: '#8fb0ff', lyn: '#ffe97a', horn: '#ff9ccb', element: '#63e6e2', hunt: '#e8a36b', tactics: '#a9b8ff', volley: '#ff8fa3', brew: '#8be07a', trade: '#ffc76b', ward: '#9ad0c2', company: '#ffb38a', craft: '#c5d3dd', scouts: '#b5e07a', siege: '#e6b08a', rites: '#b79bff', tempest: '#8fd0ff', band: '#ffa6d8', crown: '#ffd23f' };
  const DYES = Object.fromEntries(Object.entries(FE.COLOURS).map(([k, q]) => ['c_' + k, q])), coinOf = n => `<span class="tv-gems">${ICON.medal}${n}</span>`;
  const HTML = `
  <div class="tv-hud"><span class="num">${ICON.heart}<span data-k="lives"></span></span><span class="num">${ICON.coin}<span data-k="gold"></span></span><span class="num">${ICON.flag}<span data-k="wave"></span></span><i></i>
    <div><button type="button" data-a="speed"></button><button type="button" data-a="pause">${ICON.pause}</button></div></div>
  <div class="tv-main"><div class="tv-stage"><canvas class="tv-gl" hidden></canvas><canvas class="tv-board"></canvas><div class="tv-peek" hidden></div><div class="tv-over"><div class="tv-toast" role="status"></div><button type="button" class="tv-undo" data-a="undo" hidden></button><div class="tv-hold tv-fast" hidden><p></p><div><button type="button" data-a="nofast"></button><button type="button" data-a="fast" data-v="2">2×</button><button type="button" class="go" data-a="fast" data-v="3">3×</button></div></div><div class="tv-hold tv-stop" hidden><p></p><div><button type="button" data-a="menu2"></button><button type="button" data-a="uptech"></button><button type="button" class="go" data-a="unhold"></button></div></div></div></div>
  <div class="tv-dock"><p class="tv-hint"></p><div class="tv-tray"><div class="tv-shop"></div><div class="tv-info" hidden></div></div>
    <div class="tv-act"><button type="button" class="sol" data-a="sun"><i></i><svg viewBox="0 0 24 24">${GLYPH.ready}</svg></button>${['men', 'hit'].map(q => `<button type="button" class="sol" data-a="arm" data-p="${q}"><i></i><svg viewBox="0 0 24 24">${GLYPH[q === 'men' ? 'crew2' : 'fall']}</svg></button>`).join('')}<button type="button" class="sol tv-ult" data-a="ult"><i></i><svg viewBox="0 0 24 24"></svg></button><button type="button" class="go" data-a="go"></button></div></div></div>
  <div class="tv-menu"></div>`;

  function mount(el, opt = {}) {
    const ON = Object.assign(E.ON, opt.features); A.grow = ON.grow; A.juice = ON.juice;
    const box = document.createElement('div'); box.className = 'tv'; box.innerHTML = HTML; el.appendChild(box);
    const $ = q => box.querySelector(q), k = n => $(`[data-k=${n}]`);
    const cv = $('.tv-board'), ctx = cv.getContext('2d'), stage = $('.tv-stage'), menu = $('.tv-menu'), hint = $('.tv-hint'), shop = $('.tv-shop'), info = $('.tv-info'), toastEl = $('.tv-toast'), go = $('[data-a=go]'), sol = $('.sol');
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, key = opt.storage === false ? null : opt.storage || 'trollvakt';
    let store = { best: {}, sound: opt.sound !== false, game: null, lang: opt.lang || 'en', theme: opt.theme || 'troll', art: opt.art || 'toon', fx: 'full', level: null, prog: null };
    try { Object.assign(store, JSON.parse(key && localStorage.getItem(key)) || {}); } catch (e) { /* uten lagring */ }
    const keep = () => { if (key) try { localStorage.setItem(key, JSON.stringify(store)); } catch (e) { /* uten lagring */ } };

    if (!X.UI[store.lang]) store.lang = 'en'; if (!X.THEMES[store.theme]) store.theme = 'troll';
    // Framgang: XP (gems er det gamle navnet på feltet), valgte oppgraderinger, beste bølge og fullførte brett. Deles av alle temaene.
    if (!store.prog) store.prog = { gems: Math.min(60, Object.values(store.best).reduce((a, n) => a + n, 0)), earned: 0, tech: {}, best: {}, done: [], at: 0 };
    const acc = opt.account || null;
    let P, node = 'camp', dirty = false, refunded = 0, renamed = store.v !== 25 && store.prog.earned > 0; store.v = 25;
    // Framgang fra det første treet flyttes over: brukte XP gis tilbake
    let ready = false, late = 0; // late: XP for prestasjoner som var nådd før de ga XP
    const adopt = q => { const had = q.gems || 0; P = store.prog = E.moreMaps(E.upgradeProgress(q)); if (!P.hstars) P.hstars = { kriger: { ...P.stars } }; if (P.gems > had) refunded = P.gems - had; if (ON.feats) { FE.check(P); if (ready) late += cash(); } }; // det som er nådd før, merkes uten beskjeder
    adopt(store.prog);
    const fresh5 = () => ({ dmg: 0, hp: 0, rate: 0, move: 0, t: [] }), HEROES = Object.keys(E.HEROES);
    // Helten spilleren har valgt, og helten som vises på heltesiden
    const who = () => HEROES.includes(store.hero) && E.heroOpen(P, store.hero) ? store.hero : 'kriger'; let view5 = null;
    const build = (id = who()) => id === 'kriger' ? P.hero = P.hero || fresh5() : (P.heroes = P.heroes || {})[id] = P.heroes[id] || fresh5(), purse = (id = who()) => (P.hxp || {})[id] || 0;
    const pay = (id, n) => { P.hxp = { ...P.hxp, [id]: purse(id) + n }; };
    // Prestasjonene gir like mye XP som poengene de er verdt, én gang hver, til helten som kjemper eller er valgt
    const cash = () => { if (!ON.feats || !ON.path || !ON.hero) return 0; const n = FE.cash(P), id = game && !demo && !game.mode ? game.s.cls : who(); if (n) { pay(id, n); P.hgot = { ...P.hgot, [id]: ((P.hgot || {})[id] || 0) + n }; } return n; };
    const reward = () => { const got = FE.check(P); cash(); return got; }, featText = q => `${T.achNew(q[store.lang][0])}${ON.path && ON.hero ? ` +${q.pts} XP.` : ''}`;
    const hname = (id = who(), big) => { const q = id === 'kriger' ? N.hero : N.heroes[id]; return big ? q[0].toUpperCase() + q.slice(1) : q; }, lore = id => ({ ways: T.ways, talents: T.talents, ...T.heroes5[id] });
    const rankOf = (b, cls = 'kriger', gear) => ({ L: gear && gear.plain || (ON.path ? E.heroLevel(b) : 1), way: ON.path ? E.heroWay(b) : '', cls, gear: gear || FE.lookOf(P, cls), dyes: DYES });
    const title = k => N.kings[k] || N.f.konge[0], nearBoss = e => { const f = game.s.foes.filter(f => f.type === 'konge').sort((a, b) => Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0]; return title(f && f.boss); };
    const heroCan = () => { if (!ON.path || !ON.hero) return false; const h = build(), c = E.heroCost(h); return h.t.length < E.talentsOpen(h) || c > 0 && c <= purse() || ON.heroes && HEROES.some(id => id !== 'kriger' && E.heroOpen(P, id) && !(store.met || {})[id]); };
    const bank = n => { P.gems += n; P.earned += n; if (ON.path && ON.hero && game) bankHero(Math.ceil(E.heroXp(n) * (game.grade.xp || 1))); };
    const bankHero = n => { const id = game.s.cls; pay(id, n); P.hgot = { ...P.hgot, [id]: ((P.hgot || {})[id] || 0) + n }; game.s.hgems = (game.s.hgems || 0) + n; };
    const keepProg = () => { P.at = Date.now(); dirty = true; keep(); if (opt.sync) opt.sync.save(JSON.parse(JSON.stringify(P))); if (acc) acc.changed(); };
    // Runde to: de samme brettene, seigere fiender. pk er navnet på et brett i framgangen, i runden som er valgt på startskjermen.
    const round = () => store.round === 2 && E.roundOpen(P) ? 2 : 1, pk = (id, r = round()) => E.keyOf(id, r);
    const topLevel = () => round() === 2 ? E.openTo2(P) : E.openTo(P), openLevel = i => i <= topLevel();
    const nextLevel = () => { const i = E.MAPS.findIndex((m, i) => openLevel(i) && !P.done.includes(pk(m.id))); return i < 0 ? topLevel() : i; };
    // 3D-stilen lages første gang den velges. Mangler WebGL 2, brukes tegneseriestilen.
    let glc = $('.tv-gl'), M3 = null, noGL = !root.TowerModels, sharp = 1, pace = 0, paceN = 0;
    function solid() {
      if (store.art !== 'model' || noGL) return false;
      if (!M3) { try { M3 = root.TowerModels.create(glc); } catch (e) { console.error(e); } if (!M3) { noGL = true; return false; } root.TowerModels.grow = ON.grow; root.TowerModels.juice = ON.juice; M3.onback = later; }
      return M3.ok;
    }
    // Android kan tømme ferdige bilder mens appen ligger i bakgrunnen. Alle stillbilder tegnes derfor gjennom ink, som husker
    // hvordan de ble laget, og redo tegner dem og brettet på nytt når appen kommer fram igjen eller et lerret har mistet innholdet.
    const inks = new WeakMap(); let redoT = 0, hidAt = document.hidden ? performance.now() : 0;
    const ink = (q, draw) => { inks.set(q, draw); const c = q.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, q.width, q.height); draw(c); return q; };
    const pic = type => { const q = document.createElement('canvas'); q.width = q.height = 88; return ink(q, c => figure(c, type)); };
    function redo() {
      if (dead) return; A.renew(); shadeKey = foeEl = ''; layer = null; idolT = 0;
      for (const n in thumbs) if (!thumbs[n].isConnected) delete thumbs[n];
      for (const q of new Set([...box.querySelectorAll('canvas'), ...Object.values(figs)])) if (inks.has(q)) ink(q, inks.get(q));
      resize(); if (calm) idol(0);
    }
    function later() { clearTimeout(redoT); redoT = setTimeout(redo, 60); }
    // Kommer 3D-lerretet aldri tilbake av seg selv, lages det på nytt
    function revive() { if (dead || document.hidden || !M3 || M3.ok) return; M3.free(); const q = glc.cloneNode(); glc.replaceWith(q); glc = q; M3 = null; redo(); }
    function back() { if (dead || !hidAt) return; const gone = performance.now() - hidAt; hidAt = 0; if (gone < 3000) return; later(); setTimeout(() => { revive(); later(); }, 1500); }
    // T: felles tekst, R: tårnroller, N: navn i temaet som vises nå
    let T, R, N, theme = store.theme;
    const gameName = g => g.mode ? SC.gameName(g) : mapName(theme, g.map) + (g.round === 2 ? T.inRound : '');
    const mapName = (th, m) => E.isBonus(m) ? T.bonuses[m][0] : X.THEMES[th][store.lang].maps[E.MAPS.findIndex(q => q.id === m)];
    let hold = false, arm = null, foeId = null, foeEl = '', told = {}; // hold: pause der man kan bygge, arm: kraften som venter på et trykk, foeId: fienden helten jakter på, som vises i kortene øverst
    const chal = new Set(); // utfordringene som er valgt på startskjermen
    // Stemningen på brettet. tired: enheten klarte ikke farten, så det som beveger seg slås av
    let tired = false, lights = [], shadeC = null, shadeKey = '', before = new Map(), corpses = [], slow = 0;
    const mood = () => game.rule === 'dark' ? 'night' : ON.moods && store.fx !== 'simple' ? A.SKY[game.map.id] || game.mode && A.SKY[game.map.mood] || 'day' : 'day', lively = () => ON.alive && store.fx !== 'simple' && !tired && !calm;
    let game, demo = true, paused = false, speed = [1, 2, 3].includes(store.speed) ? store.speed : 1, idle = 0, tipped = false, picked = null, sel = null, ghost = null, auto = !!store.auto, autoT = 0;
    let fx = [], shake = 0, scale = 1, ox = 0, oy = 0, dpr = 1, layer = null, raf = 0, last = 0, saveT = 0, hudKey = '', toastT = 0, dead = false;

    // Skjermene utenom kampen ligger i screens.js, og får det de trenger herfra
    const CTX = { $, menu, store, ICON, WEAK, DYES, calm, keep, keepProg: () => keepProg(), safe: q => safe(q), ink, pic: t => pic(t), face: (...a) => face(...a), who, build, hname, lore, rankOf, title, open: (...a) => open(...a), btn: (...a) => btn(...a), ask: (...a) => ask(...a), close: () => close(), snd: (...a) => snd(...a), toast: (...a) => toast(...a), play: (...a) => play(...a), launch: o => launch(o), start: id => start(id), showStart: () => showStart(), gameName: g => gameName(g), report: w => report(w), advice: () => advice(), feats: () => newFeats(),
      showGear: () => { via = true; showHero(); heroView = 'gear'; gearAt = (FE.GEAR.find(q => q.need && !FE.owns(P, q.id)) || FE.GEAR.find(q => q.need)).id; heroSheet(); const q = menu.querySelector(`[data-g=${gearAt}]`); if (q) q.scrollIntoView({ block: 'center' }); }, news: k => { if (!(store.news || {})[k]) { store.news = { ...store.news, [k]: 1 }; keep(); } },
      get T() { return T; }, get N() { return N; }, get P() { return P; }, get theme() { return theme; }, get game() { return game; }, get demo() { return demo; }, get R() { return R; }, words: id => words(id), glyph: glyphOf, tabs: on => tabs(on), backBtn: () => backBtn(), tell: t => bark(t), deckRow: (id, from) => DK.choose() ? DK.row(id, from) : '', backs: {} }, SC = root.TowerScreens(CTX), DK = root.TowerDeck(CTX);
    const bark = t => { let q = $('.tv-bark'); if (!q) { q = document.createElement('p'); q.className = 'tv-bark'; q.setAttribute('role', 'status'); menu.appendChild(q); } q.textContent = t; clearTimeout(bark.t); bark.t = setTimeout(() => q.remove(), 2200); }; // kort beskjed oppå en meny

    // ---------- lyd ----------
    // Alle lydene og musikken ligger i sound.js. Uten den filen er spillet stille
    const SO = root.TowerSound ? root.TowerSound.create({ sound: () => store.sound, music: () => store.music !== false }) : null;
    const snd = (name, inMenu) => { if (SO && !(demo && !inMenu)) SO.play(name, theme); }, wake = () => { if (SO && !dead) SO.wake(); };
    // Musikken er rolig i menyene, og får trommer når det kommer fiender
    const mood5 = () => { if (SO) SO.scene(theme, demo || hold || paused || !game || !game.s.busy ? 0 : game.s.foes.some(f => f.type === 'konge') ? 2 : 1); };

    // ---------- størrelse ----------
    function resize() {
      const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
      box.classList.toggle('wide', w >= 560 && w > h * .82); box.classList.toggle('low', h < 520);
      const W = stage.clientWidth, H = stage.clientHeight; if (!W || !H) return;
      dpr = Math.min(2, root.devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      scale = Math.min(W / (E.COLS * U), H / ((E.ROWS + .3) * U)); ox = (W - E.COLS * U * scale) / 2; oy = (H - (E.ROWS + .3) * U * scale) / 2 + .3 * U * scale;
      if (demo) oy = Math.max(6 * scale, oy);
      paint(); if (paused || demo && calm) draw(0); SC.resize();
    }
    function paint() {
      if (!game || !cv.width) return;
      const padX = Math.max(ox, stage.clientWidth - ox - E.COLS * U * scale) / U / scale + .2, padY = Math.max(oy, stage.clientHeight - oy - E.ROWS * U * scale) / U / scale + .2, on = solid(); glc.hidden = !on;
      lights = A.LIT[mood()] ? A.torches(game.map, game.onPath, E) : []; shadeKey = ''; swayT = lively();
      if (on) { layer = null; const r = Math.min(dpr, 2) * sharp; glc.width = Math.round(stage.clientWidth * r); glc.height = Math.round(stage.clientHeight * r); M3.scene(field(), game.onPath, E, theme, padX, padY, mood(), lights); return; }
      layer = document.createElement('canvas'); layer.width = cv.width; layer.height = cv.height;
      const c = layer.getContext('2d'), z = scale * dpr; c.setTransform(z, 0, 0, z, ox * dpr, oy * dpr);
      A.land(c, field(), game.onPath, E, padX, padY, theme, { torches: lights, live: swayT });
    }
    // Brettet slik det er nå, uten det helten har ryddet
    let plot = null, plotKey = '';
    function field() { const g = game.s.gone, key = [game.map.id, game.s.seed, g.length, g[g.length - 1]].join(); if (key !== plotKey) { plotKey = key; plot = g.length ? { ...game.map, grid: game.map.grid.map((r, y) => [...r].map((q, x) => g.includes(x + ',' + y) ? '.' : q).join('')) } : game.map; } return plot; }
    let swayT = false; // om trærne ble utelatt fra laget for å tegnes levende

    // ---------- tegning ----------
    const puff = (x, y, col, n, sp) => { if (fx.length < 260) for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, v = sp * (.4 + Math.random()); fx.push({ t: 'p', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, col, r: 2 + Math.random() * 3, life: .5, max: .5 }); } };
    const tell = (k, b) => { if (!told[k]) { told[k] = 1; toast(T[k](b)); } };
    // Nye achievements vises som en beskjed, én om gangen
    let newFeat = 0, feats = [], featT = 0;
    function praise(dt) { if (!ON.feats || demo) return; if (newFeat && (featT -= dt) <= 0) { newFeat = 0; featT = .5; const got = reward(); if (got.length) { feats.push(...got); keepProg(); } } if (feats.length && toastT <= 0) { toast(featText(feats.shift()), 3.500); snd('win'); } }
    // Navnene på sjefene i en bølge
    const kings = (n, count) => Array.from({ length: count }, (_, i) => title(game.kingAt(n, i)));
    const rubble = q => q === 'S' ? A.LAND[theme].rock[1] : { troll: '#2f7d4f', orc: '#d9772b', scifi: '#4fd6d2', medieval: '#f4fafc' }[theme];
    function react() {
      for (const e of game.drain()) {
        if (!demo && ON.feats) { FE.event(P, e, game.s); if (['build', 'card', 'dug', 'kill'].includes(e.e)) newFeat = 1; }
        if (e.e === 'kill' && !demo && ON.codex && !(P.met || {})[e.type]) know(e.type);
        const x = e.x * U + U / 2, y = e.y * U + U / 2;
        if (e.e === 'shot') snd(e.type);
        else if (e.e === 'zap') fx.push({ t: 'z', pts: e.pts.map(p => [p[0] * U + U / 2, p[1] * U + U / 2]), life: .22, max: .22 }), e.pts.slice(1).forEach(p => sparks(p[0] * U + U / 2, p[1] * U + U / 2, Math.random() * 6.3, '#fff3a0', 3, 90));
        else if (e.e === 'pulse') fx.push({ t: 'f', x, y, r: e.r * U, a: Math.random() * 6.3, life: .42, max: .42 });
        else if (e.e === 'cone') { const R = e.r * U; fx.push({ t: 'n', x, y, a: e.a, w: e.w, r: R, life: .18, max: .18, col: theme === 'scifi' ? '#9ffcff' : theme === 'troll' ? '#d8cdb0' : '#ffd98a' }); for (let i = 0; i < 9; i++) { const a = e.a + (i / 8 - .5) * 2 * e.w, v = R * (3 + Math.random() * 2); fx.push({ t: 'k', x: x + Math.cos(a) * 12, y: y - 6 + Math.sin(a) * 12, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: theme === 'scifi' ? '#9ffcff' : theme === 'troll' ? '#b9c4b8' : '#ffe9b0', life: .2, max: .2 }); } }
        else if (e.e === 'gust') { const col = theme === 'scifi' ? '#c79bff' : '#eefbff'; for (let i = 0; i < 7; i++) { const a = e.a + (i / 6 - .5) * 1.4, v = e.r * U * (1.6 + Math.random()); fx.push({ t: 'w', x: x + Math.cos(a) * 14, y: y - 4 + Math.sin(a) * 14, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, life: .5, max: .5 }); } }
        else if (e.e === 'lay') { puff(x, y, SAND[theme], 4, 26); snd('chop'); }
        else if (e.e === 'net') { fx.push({ t: 'r', x, y, r: 36, col: theme === 'scifi' ? '#7df3ff' : '#e9dcb8', life: .3, max: .3 }); }
        else if (e.e === 'quake') { const col = { troll: '#e7dcc0', orc: '#ff9a3c', scifi: '#9ffcff', medieval: '#ffe08a' }[theme]; for (const [q, l] of [[.6, .35], [1, .5], [1.3, .7]]) fx.push({ t: 'r', x, y, r: e.r * U * q, col, life: l, max: l }); fx.push({ t: 'f', x, y, r: e.r * U * .8, life: .35, max: .35 }); stain(e.x, e.y, 30, 'crack'); cloud(x, y, SAND[theme], 12, 15); drops(x, y, [col, '#8b979a'], 12, 95, 3.4, 170); shake = .4; snd('boom'); }
        else if (e.e === 'ember') { for (const p of e.pts) { drops(p[0] * U + U / 2, p[1] * U + U / 2, A.EMBERS[A.heat(e)], e.k === 'laser' ? 7 : 4, 30, 1.8, 60); if (e.k === 'laser') fx.push({ t: 'r', x: p[0] * U + U / 2, y: p[1] * U + U / 2, r: 16, col: A.EMBERS[A.heat(e)][1], life: .25, max: .25 }); } snd(e.k === 'laser' ? 'snipe' : 'gift'); }
        else if (e.e === 'pool') { for (const p of e.pts) { const X = p[0] * U + U / 2, Y = p[1] * U + U / 2; drops(X, Y, A.CHILL[theme], 6, 44, 2.5, 80); fx.push({ t: 'r', x: X, y: Y, r: e.r * U, col: A.CHILL[theme][1], life: .3, max: .3 }); } snd('frost'); }
        else if (e.e === 'split') { puff(x, y, '#ffd23f', 18, 80); fx.push({ t: 'r', x, y, r: 55, col: '#ffd23f', life: .5, max: .5 }); shake = .25; snd('boom'); tell('split', nearBoss(e)); }
        else if (e.e === 'shield') { puff(x, y - 10, '#bfe6ff', 20, 90); fx.push({ t: 'r', x, y, r: 48, col: '#bfe6ff', life: .45, max: .45 }); snd('boom'); tell('broke', nearBoss(e)); }
        else if (e.e === 'pulseheal') fx.push({ t: 'r', x, y, r: e.r * U, col: '#7dff9f', life: .7, max: .7 });
        else if (e.e === 'roar') { for (const [r, l] of [[30, .35], [60, .55]]) fx.push({ t: 'r', x, y: y - 10, r, col: '#ff5a3c', life: l, max: l }); shake = .2; snd('leak'); tell('roar', nearBoss(e)); }
        else if (e.e === 'burrow') { cloud(x, y + 6, SAND[theme], 10, 11); snd('chop'); tell('burrow', nearBoss(e)); }
        else if (e.e === 'blink') { const X2 = e.tx * U + U / 2, Y2 = e.ty * U + U / 2; for (const [a, b] of [[x, y], [X2, Y2]]) { puff(a, b - 6, '#c9b6ff', 10, 50); fx.push({ t: 'r', x: a, y: b, r: 24, col: '#a98cff', life: .35, max: .35 }); } snd('frost'); }
        else if (e.e === 'oil') { for (const p of e.pts) { const X = p[0] * U + U / 2, Y = p[1] * U + U / 2; stain(p[0], p[1], 12, 'oil'); drops(X, Y, [A.OILS[1], A.OILS[2], A.OILS[1], A.OILS[0]], 6, 42, 2.5, 80); } snd('gift'); }
        else if (e.e === 'land') { if (e.type === 'gift') { stain(e.x, e.y, 9, 'gift'); drops(x, y, ['#a6e63c', '#dcf7a0', '#4f8a1c'], 5, 40, 2.4, 70); } else { sparks(x, y - 6, e.a, theme === 'scifi' ? '#9ffcff' : '#fff6d8', e.type === 'snipe' ? 7 : 3, e.type === 'snipe' ? 170 : 110); if (e.type === 'snipe') fx.push({ t: 'r', x, y: y - 6, r: 13, col: '#fff6d8', life: .2, max: .2 }); } }
        else if (e.e === 'boom') { fx.push({ t: 'r', x, y, r: e.r * U, col: e.type === 'gift' ? '#a6e63c' : e.type === 'frost' ? (theme === 'medieval' ? '#17151a' : '#d5f1f5') : '#f1ddb0', life: .3, max: .3 }); if (['stein', 'artil', 'mine', 'luft'].includes(e.type)) { if (e.type !== 'luft') stain(e.x, e.y, 15, 'crack'); cloud(x, y, SAND[theme], rich() ? 6 : 3, 9); drops(x, y, theme === 'scifi' ? ['#ff9a4a', '#ffd9a0'] : ['#8b979a', '#5d6d70', '#a87f4b'], 6, 60, 3, 120); snd('boom'); } else if (e.type === 'frost') { stain(e.x, e.y, 12, theme === 'medieval' ? 'tar' : 'frost'); drops(x, y, theme === 'medieval' ? ['#17151a', '#59555f'] : ['#dffaff', '#9fe6f7', '#fff'], 6, 50, 2.6, 80); } }
        else if (e.e === 'kill') { puff(x, y, e.type === 'ravn' ? '#23272f' : game.sunny('freeze') ? '#a9b6b0' : { troll: '#e8efc4', orc: '#93b85a', scifi: '#c8ff5a', medieval: '#8d98a6' }[theme], e.type === 'konge' ? 30 : 4, 55); if (rich() && e.type !== 'ravn') cloud(x, y + 6, SAND[theme], 3, 6); fx.push({ t: 't', x, y: y - 16, s: '+' + e.g, life: .8, max: .8 }); snd('kill'); if (ON.juice && e.type === 'konge' && e.mini) { shake = .2; fx.push({ t: 'r', x, y, r: 45, col: '#ffd23f', life: .5, max: .5 }); } else if (ON.juice && e.type === 'konge') { slow = calm ? 0 : .7; shake = .45; snd('boom'); for (const [r, l] of [[45, .5], [80, .8], [120, 1.1]]) fx.push({ t: 'r', x, y, r, col: '#ffd23f', life: l, max: l }); for (let i = 0; i < 16; i++) { const a = i * .393, v = 60 + i % 3 * 30; fx.push({ t: 'p', x, y: y - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - 70, col: i % 3 ? '#ffd23f' : '#fff3c9', r: 3.5, life: 1.1, max: 1.1 }); } } }
        else if (e.e === 'undo') toast(T.undone);
        else if (e.e === 'build') { if (e.made && !demo) { const q = game.towerAt(e.x, e.y), m = (store.aims || {})[e.made]; if (q && m) game.setMode(q.id, m); fresh = q ? { id: q.id, t: 8 } : null; } const q = game.towerAt(e.x, e.y), more = q && feel.has(q.id); if (q) rise(q.id); cloud(x, y + 9, SAND[theme], 7, 8); if (more) for (let i = 0; i < 9; i++) { const l = .5 + Math.random() * .4; fx.push({ t: 'u', x: x + (Math.random() - .5) * 34, y: y + 10 - Math.random() * 14, vy: -46 - Math.random() * 30, col: i % 3 ? '#ffd23f' : '#fff8dc', r: 2.6, life: l, max: l }); } snd('build'); }
        else if (e.e === 'sell') { cloud(x, y, SAND[theme], 8, 9); drops(x, y, ['#ffd23f', '#d9971b'], 6, 45, 2.6, 110); snd('build'); }
        else if (e.e === 'leak') { shake = .3; snd('leak'); }
        else if (e.e === 'sun') { snd('sun'); toast(skill('sun')[2]); }
        else if (e.e === 'boss') { toast(T.boss(kings(game.s.wave, 1)[0])); if (ON.juice) shake = .3; }
        else if (e.e === 'early') toast(T.early(e.g));
        else if (e.e === 'wave') { snd('wave'); meet(); }
        else if (e.e === 'clear' && !demo) { toast(T.clear(e.g)); autoT = 2.5; save(); }
        else if (e.e === 'beat' && !demo) { const g = e.g, m = pk(game.s.map, game.s.round); if (g) bank(g); game.s.gems = (game.s.gems || 0) + g; if (!game.mode && e.n > (P.best[m] || 0)) { P.best[m] = e.n; game.s.rec = true; } logRun(); save(); keepProg(); }
        else if (e.e === 'chop') { puff(x, y - 4, rubble(e.q), 4, 60); snd('chop'); }
        else if (e.e === 'dug') { puff(x, y - 4, rubble(e.q), 16, 75); puff(x, y, '#ffd23f', 5, 60); fx.push({ t: 't', x, y: y - 16, s: '+' + e.g, life: 1.2, max: 1.2 }); snd('build'); paint(); save(); }
        else if (e.e === 'stand') toast(T.stand);
        else if (e.e === 'block') { if (e.off) puff(x, y, '#c9d1d8', 8, 60); snd('block'); }
        else if (e.e === 'spin') { fx.push({ t: 'r', x, y, r: e.r * U, col: A.colours(rankOf(game.s.build).way, theme)[2], life: .35, max: .35 }); for (let i = 0; i < 4; i++) fx.push({ t: 's', x, y, a: i * 1.57, r: 34, life: .3, max: .3 }); snd('slash'); }
        else if (e.e === 'slash') { fx.push({ t: 's', x, y: y - 6, a: Math.random() * 3, r: e.big ? 21 : 13, col: e.big ? '#ffd23f' : undefined, life: e.big ? .28 : .16, max: e.big ? .28 : .16 }); snd('slash'); }
        else if (e.e === 'bolt') { const X2 = e.tx * U + U / 2, Y2 = e.ty * U + U / 2, col = { skytter: '#fff3c9', ice: '#9fe6f7', fire: '#ff9a3c', bygger: '#ffd76a', aander: { troll: '#c8f5a0', orc: '#9fd8ff', scifi: '#5af4ff', medieval: '#a6e63c' }[theme] }[e.k]; fx.push({ t: 'b', x, y: y - 10, x2: X2, y2: Y2 - 4, col, w: e.big ? 6 : e.k === 'skytter' ? 2.5 : 4, life: .2, max: .2 }); if (e.r) { fx.push({ t: 'r', x: X2, y: Y2, r: e.r * U, col, life: .35, max: .35 }); puff(X2, Y2, col, 5, 45); } snd(e.k === 'skytter' ? 'bue' : e.k === 'bygger' ? 'snipe' : 'gift'); }
        else if (e.e === 'ult') { const col = { kriger: '#ffd23f', skytter: '#fff3c9', magiker: '#9fe6f7', bygger: '#f1ddb0', aander: '#c8f5a0' }[e.k]; for (const [q, l] of [[.6, .4], [1.1, .7]]) fx.push({ t: 'r', x, y, r: e.r * U * q, col, life: l, max: l }); puff(x, y, col, 16, 80); shake = .2; snd('level'); }
        else if (e.e === 'raise') { puff(x, y + 6, theme === 'scifi' ? '#5af4ff' : theme === 'orc' ? '#bfe6ff' : '#c8f5a0', 8, 40); fx.push({ t: 'r', x, y, r: 18, col: '#eaffda', life: .35, max: .35 }); }
        else if (e.e === 'heal') fx.push({ t: 'r', x, y, r: E.HEAL_R * U, col: '#7dff9f', life: .5, max: .5 });
        else if (e.e === 'level') { fx.push({ t: 't', x, y: y - 30, s: T.heroLv(e.lv), life: 1.4, max: 1.4 }, { t: 'r', x, y, r: 40, col: '#ffd23f', life: .5, max: .5 }); snd('level'); }
        else if (e.e === 'men') { puff(x, y + 8, '#f1ddb0', 10, 45); snd('build'); }
        else if (e.e === 'hit') { fx.push({ t: 'f', x, y, r: e.r * U, life: .4, max: .4 }, { t: 'r', x, y, r: e.r * U * 1.15, col: '#fff3c9', life: .4, max: .4 }); puff(x, y, theme === 'scifi' ? '#5af4ff' : '#a87f4b', 14, 80); shake = .25; snd('boom'); }
        else if (e.e === 'jump') { puff(x, y + 8, '#f1ddb0', 10, 50); snd('slash'); }
        else if (e.e === 'tag') { fx.push({ t: 'r', x, y, r: 26, col: '#ff5a3c', life: .5, max: .5 }); snd('bue'); }
        else if (e.e === 'hot') { fx.push({ t: 'r', x, y, r: 34, col: '#ff9a3c', life: .5, max: .5 }); puff(x, y, '#ffd23f', 10, 60); snd('level'); }
        else if (e.e === 'hex') { fx.push({ t: 'r', x, y, r: e.r * U * 1.1, col: '#b58cff', life: .6, max: .6 }); puff(x, y, '#b58cff', 14, 60); snd('gift'); }
        else if (e.e === 'soul') { fx.push({ t: 'f', x, y, r: e.r * U, life: .35, max: .35 }, { t: 'r', x, y, r: e.r * U * 1.1, col: '#c8f5a0', life: .45, max: .45 }); puff(x, y, '#c8f5a0', 8, 80); shake = .25; snd('boom'); }
        else if (e.e === 'gate') { for (const [q, l] of [[1.1, .7], [.7, .5], [.35, .35]]) fx.push({ t: 'r', x, y, r: e.r * U * q, col: '#a98cff', life: l, max: l }); snd('level'); }
        else if (e.e === 'warp') { const X2 = e.tx * U + U / 2, Y2 = e.ty * U + U / 2; fx.push({ t: 'b', x, y, x2: X2, y2: Y2, col: '#c9b6ff', w: 4, life: .35, max: .35 }, { t: 'r', x: X2, y: Y2, r: 20, col: '#a98cff', life: .5, max: .5 }); }
        else if (e.e === 'snare') puff(x, y, '#e9dcb8', 4, 35);
        else if (e.e === 'down') { puff(x, y, '#f1ddb0', 10, 40); toast(T.heroDown(hname(game.s.cls), game.heroRest())); }
        else if (e.e === 'hero') puff(x, y, '#ffd23f', 12, 50);
        else if (e.e === 'rush' || e.e === 'call' || e.e === 'stun') { const b = nearBoss(e); if (e.e === 'stun') fx.push({ t: 'z', pts: [[x, y - 30], [e.tx * U + U / 2, e.ty * U + U / 2 - 8]], life: .3, max: .3 }); if (!told[e.e]) { told[e.e] = 1; const t = game.towerAt(e.tx, e.ty); toast(e.e === 'stun' ? T.stun(b, t ? N.t[t.type] : '') : T[e.e](b)); } }
        else if (e.e === 'cards' && !demo) { if (!game.s.over) showCards(); }
        else if ((e.e === 'win' || e.e === 'lose') && !demo) finish(e.e === 'win');
      }
    }
    // Det som gjør at tårnene føles levende: feel har klokkeslettet for bygging, om gryta heller (tip) og retningen de ser i tegneserien.
    let feel = new Map(), splats = [], steps = new Map();
    const rich = () => store.fx !== 'simple' && !tired && !calm;
    const rise = id => { const q = feel.get(id) || {}; feel.set(id, { ...q, at: beat, full: q.aim == null }); };
    function sense(dt) {
      const s = game.s, now = s.time, on = new Set(); for (const t of s.towers) {
        const q = feel.get(t.id) || {}; feel.set(t.id, q); on.add(t.id); const since = now - t.last, k = q.at == null || calm ? 9 : beat - q.at;
        q.pop = k > .8 ? 1 : q.full ? A.ease.pop(k) : 1 + .2 * Math.exp(-k * 6) * Math.sin(k * 20);
        q.tip = (q.tip || 0) + ((since < .3 ? 1 : 0) - (q.tip || 0)) * Math.min(1, dt * 5);
        const d = q.aim == null ? 0 : Math.atan2(Math.sin(t.aim - q.aim), Math.cos(t.aim - q.aim)); q.aim = q.aim == null ? t.aim : q.aim + d * Math.min(1, dt * 18);
      }
      for (const id of feel.keys()) if (!on.has(id)) feel.delete(id);
      splats = splats.filter(q => now >= q.at && now - q.at < A.SPLAT[q.k][3]);
      // Tunge fiender virvler opp støv for hvert steg
      if (rich()) for (const f of s.foes) if ((f.type === 'konge' || f.type === 'berg') && f.y > -.4 && f.v > 0) { const n = Math.floor((f.d * (f.type === 'konge' ? 4.4 : 5.3) + f.id) / Math.PI), was = steps.get(f.id); steps.set(f.id, n); if (was != null && was !== n) cloud(f.x * U + U / 2, f.y * U + U / 2 + 12, SAND[theme], f.type === 'konge' ? 3 : 1, f.type === 'konge' ? 7 : 5); }
      if (steps.size > 60) steps.clear();
    }
    const SAND = { troll: '#e3cd9b', orc: '#dba86c', scifi: '#b79ae0', medieval: '#e6edf2' };
    // Støv og røyk som brer seg ut og blir borte
    const cloud = (x, y, col, n, r) => { if (fx.length < 220) for (let i = 0; i < n; i++) { const a = i / n * 6.3 + Math.random(), l = .45 + Math.random() * .3; fx.push({ t: 'c', x, y, vx: Math.cos(a) * r * 3.2, vy: Math.sin(a) * r * 1.4 - 8, r: r * (.7 + Math.random() * .5), col, life: l, max: l }); } };
    // Dråper og biter som spretter opp og faller ned på bakken igjen
    const drops = (x, y, cols, n, sp, r = 2.6, up = 95) => { if (!rich()) n = Math.ceil(n / 2); if (fx.length < 220) for (let i = 0; i < n; i++) { const a = i / n * 6.3 + Math.random() * .7, v = sp * (.5 + Math.random() * .7), l = .55 + Math.random() * .25; fx.push({ t: 'd', x, y, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6, vz: up * (.6 + Math.random() * .7), r: r * (.6 + Math.random() * .7), col: cols[i % cols.length], life: l, max: l }); } };
    const sparks = (x, y, a, col, n, sp = 120) => { if (fx.length < 220) for (let i = 0; i < n; i++) { const b = a + Math.PI + (Math.random() - .5) * 2.2, v = sp * (.5 + Math.random()); fx.push({ t: 'k', x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, col, life: .2, max: .2 }); } };
    const stain = (x, y, r, k) => { splats.push({ x, y, r, k, id: splats.length + Math.floor(game.s.time * 60) % 97, at: game.s.time }); if (splats.length > 28) splats.shift(); };
    let prints = [], stepT = 0, stepN = 0; // sporene etter helten
    let beat = 0; // egen klokke for vær og vind, så de går også når spillet står på pause
    function draw(dt) {
      if (!stage.clientWidth || !stage.clientHeight) return; // skjult, for eksempel i en fane i en app
      const s = game.s, z = scale * dpr, now = s.time, live = lively(); beat += dt; sense(dt); if (!solid() && swayT !== live) paint();
      ctx.setTransform(1, 0, 0, 1, 0, 0); if (!layer && !solid()) paint(); // 3D falt ut underveis
      const on = solid() && !layer; if (layer) ctx.drawImage(layer, 0, 0); else ctx.clearRect(0, 0, cv.width, cv.height);
      const j = shake > 0 && !calm ? Math.sin(shake * 90) * 3 * shake / .3 : 0; shake = Math.max(0, shake - dt);
      ctx.setTransform(z, 0, 0, z, (ox + j) * dpr, oy * dpr); ctx.save(); ctx.translate(U / 2, U / 2);
      if (!on && live) A.ripples(ctx, game.map, theme, beat);
      if (picked) { ctx.fillStyle = 'rgba(251,243,220,.38)'; for (let y = 0; y < E.ROWS; y++) for (let x = 0; x < E.COLS; x++) if (game.canBuild(x, y)) { ctx.beginPath(); ctx.roundRect(x * U - 17, y * U - 17, 34, 34, 7); ctx.fill(); } }
      const ring = (x, y, r, ok) => { ctx.beginPath(); ctx.arc(x * U, y * U, r * U, 0, 6.29); ctx.fillStyle = ok ? 'rgba(251,243,220,.22)' : 'rgba(213,67,42,.25)'; ctx.fill(); ctx.strokeStyle = ok ? '#fbf3dc' : '#d5432a'; ctx.lineWidth = 2; ctx.stroke(); };
      const t = sel && s.towers.find(t => t.id === sel); const inner = (x, y, r) => { if (!r) return; ctx.beginPath(); ctx.arc(x * U, y * U, r * U, 0, 6.29); ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]); }; if (t) { ring(t.x, t.y, game.reach(t), true); inner(t.x, t.y, game.stats(t).min); }
      if (on) {
        const r = glc.width / stage.clientWidth, px = U * scale * r, gh = picked && ghost && { type: picked, x: ghost.x, y: ghost.y, ok: game.canBuild(ghost.x, ghost.y), lv: game.startLv(picked) };
        M3.draw(game, theme, dt, [px, (ox + j) * r + px / 2, oy * r + px / 2], gh, rankOf(s.build, s.cls), feel, splats);
              }
      if (s.hero && s.hero.dig) { const [x, y] = s.hero.dig; ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x * U - 18, y * U - 18, 36, 36, 8); ctx.stroke(); }
      if (arm && ghost) { const q = E.POWERS[game.kit[arm]]; ring(ghost.fx, ghost.fy, q.r || .6, q.aim !== 'road' || !!game.roadNear(ghost.fx, ghost.fy)); }
      const seenFoe = foeId && s.foes.find(f => f.id === foeId); if (seenFoe) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(seenFoe.x * U, seenFoe.y * U + 9, 18, 8, 0, 0, 6.29); ctx.stroke(); }
      const hero = s.hero && !s.hero.back && s.hero, most = game.heroHp(), rk = rankOf(s.build, s.cls);
      if (on) { if (hero) A.life(ctx, hero, most, hero.x * U, hero.y * U - 42); for (const u of s.units) A.life(ctx, u, u.max || game.menHp(), u.x * U, u.y * U - 28); }
      if (!on) for (const q of s.fields) A.field(ctx, q, now, rich(), theme);
      if (!on) for (const q of splats) A.splat(ctx, q, now - q.at);
      if (hero && rk.gear.trail && hero.walk && beat - stepT > .11) { stepT = beat; prints.push({ x: hero.x, y: hero.y, at: beat, id: stepN++ }); }
      prints = prints.filter(q => beat - q.at < 1.100); if (rk.gear.trail) for (const q of prints) A.track(ctx, rk.gear.trail, q.x * U, q.y * U, (beat - q.at) / 1.100, q.id, beat);
      for (const q of s.traps) A.trap(ctx, q, now, theme);
      const list = on ? [] : s.towers.map(t => [t.y + .2, () => A.tower(ctx, t.type, t.x * U, t.y * U, { theme, lv: t.lv, spec: t.spec, aim: feel.get(t.id).aim, tip: feel.get(t.id).tip, pop: feel.get(t.id).pop, since: now - t.last, time: now + t.id, hot: t.hot, souls: t.souls })]);
      if (!on) { for (const m of s.mines) A.mine(ctx, m, now, theme); for (const b of s.blades) list.push([(b.y == null ? b.oy : b.y) + .3, () => A.blade(ctx, b, now, theme)]); } // i 3D tegnes de i models.js
      if (!on) for (const f of s.foes) if (f.y > -.5) list.push([f.y + (E.FOES[f.type].air ? 20 : 0), () => A.foe(ctx, f, now, game.sunny('freeze'), theme, true)]);
      if (!on) { if (swayT) for (const q of A.treesOf(field())) list.push([q[1] + .3, () => A.sway(ctx, q, theme, beat)]); fallen(now, list); }
      if (!on) { if (hero) list.push([hero.y + .1, () => A.hero(ctx, hero.up ? { ...hero, y: hero.y - hero.up } : hero, now, theme, most, rk.L, rk.way, rk.cls, rk.gear, DYES)]); for (const u of s.units) list.push([u.y, () => u.bone ? A.helper(ctx, u, now, theme) : u.wall ? A.wall(ctx, u, now, theme) : A.soldier(ctx, u, now, theme)]); for (const g of s.guns) list.push([g.y, () => A.gun(ctx, g, now, theme)]); for (const q of s.rolls) list.push([q.y + .2, () => A.boulder(ctx, q, now, theme)]); }
      list.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());
      if (!on) { for (const p of s.shots) A.shot(ctx, p, now, theme); for (const o of s.oil) A.oil(ctx, o, now, theme); } else for (const o of s.oil) if (o.k === 'laser') A.beam(ctx, o, now, 1);
      for (const t of s.towers) if (t.beam) for (const id of t.beam) { const f = s.foes.find(f => f.id === id); if (f) A.beamOf(ctx, t, f, now, theme, on ? 38 : theme === 'orc' ? 20 : 11); }
      for (const f of s.foes) { if (f.hp <= 0 || f.under) continue; if (!on && f.netted > now) A.snare(ctx, f, now, theme); if (f.aimT > now) A.aim(ctx, f, now, E.FOES[f.type].air || f.type === 'berg' ? 12 : f.type === 'konge' ? 26 : 0); }
      if (!on || theme === 'scifi' || theme === 'medieval') for (const q of s.slams) A.slam(ctx, q, now, theme);
      if (ON.links) { const q = game.links().pairs; if (q.length) A.arcs(ctx, q, now, theme, on ? 1.100 : undefined); }
      for (const f of s.foes) { const q = f.under && game.rise(f); if (!q) continue; const k = .5 + .5 * Math.sin(beat * 7); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 2.500; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.ellipse(q.x * U, q.y * U + 4, 13 + k * 3, 7 + k * 2, 0, 0, 6.29); ctx.stroke(); ctx.setLineDash([]); A.line(ctx, '#ffd23f', 3, [[q.x * U, q.y * U - 18 - k * 4], [q.x * U, q.y * U - 5 - k * 4]]); A.line(ctx, '#ffd23f', 3, [[q.x * U - 5, q.y * U - 10 - k * 4], [q.x * U, q.y * U - 4 - k * 4], [q.x * U + 5, q.y * U - 10 - k * 4]]); }
      for (const q of s.fields) A.fumes(ctx, q, now, rich());
      for (const b of s.bombs) A.falling(ctx, b, 1 - Math.max(0, b.t - now) / E.POWERS.hit.fall, b.k === 'fire' ? 'fire' : theme);
      for (const q of s.towers) if (q.hotT > now) A.flame(ctx, q.x * U, q.y * U + 14, .5 + .1 * Math.sin(now * 9), now, theme === 'scifi' ? ['#1f9fc4', '#5af4ff', '#eaffff'] : undefined);
      for (const f of s.foes) if (f.y > -.5) A.signs(ctx, f, now, theme, on ? M3.lift(f) * U + 4 : undefined);
      for (const q of s.towers) if (q.out > now) for (let i = 0; i < 4; i++) { const a = now * 5 + i * 1.57; A.ell(ctx, '#ffe58a', q.x * U + Math.cos(a) * 15, q.y * U - 26 + Math.sin(a) * 5, 2.6, 2.6); }
      if (picked && ghost) { const ok = game.canBuild(ghost.x, ghost.y); const q = { type: picked, lv: game.startLv(picked), x: ghost.x, y: ghost.y }, r = game.reach(q), road = picked !== 'brakke' && picked !== 'mine' || [...game.onPath].some(k => { const [a, b] = k.split(',').map(Number); return Math.hypot(a - ghost.x, b - ghost.y) <= r + .1; }); ring(ghost.x, ghost.y, r, ok && road); inner(ghost.x, ghost.y, game.stats(q).min); ctx.globalAlpha = ok ? .9 : .45; if (!on) A.tower(ctx, picked, ghost.x * U, ghost.y * U, { theme }); ctx.globalAlpha = 1; }
      for (const [x, y] of lights) A.flame(ctx, x * U, y * U - (on ? 26 : 11), .5, beat + x, theme === 'scifi' ? ['#1f9fc4', '#5af4ff', '#eaffff'] : undefined);
      if (live) for (const p of game.map.paths) { const e = p[p.length - 1]; A.smoke(ctx, e[0], e[1] - (on ? .35 : .08), theme, beat); }
      gloom(on, live, now);
      for (const f of s.foes) if (f.y > -.5) A.marks(ctx, f, now, game.sunny('freeze'), theme, on ? M3.lift(f) * U + 4 : undefined);
      for (const q in s.work) { const [x, y] = q.split(',').map(Number), b = game.block(x, y); if (!b) continue; ctx.fillStyle = '#17151a'; ctx.fillRect(x * U - 15, y * U + 13, 30, 6); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x * U - 14, y * U + 14, 28 * Math.min(1, s.work[q] / E.DIGS[b].time), 4); }
      ctx.restore();
      for (const p of fx) {
        p.life -= dt; const q = Math.max(0, p.life / p.max); ctx.globalAlpha = q;
        if (p.t === 'p') { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; const r = p.r * (.35 + .65 * q); A.ell(ctx, p.col, p.x, p.y, r, r); }
        else if (p.t === 'c') { const f = Math.exp(-dt * 4); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; ctx.globalAlpha = q * .55; const r = p.r * (1.5 - q * .9); A.ell(ctx, p.col, p.x, p.y, r, r * .8); }
        else if (p.t === 'd') { if (p.z > 0) { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= 420 * dt; } else p.z = 0; ctx.globalAlpha = Math.min(1, q * 2.5); p.z > 0 ? A.ell(ctx, p.col, p.x, p.y - p.z, p.r, p.r * (1 + Math.min(.6, Math.abs(p.vz) / 200))) : A.ell(ctx, p.col, p.x, p.y, p.r * 1.5, p.r * .6); }
        else if (p.t === 'k') { p.x += p.vx * dt; p.y += p.vy * dt; A.line(ctx, p.col, 2 * q + .6, [[p.x, p.y], [p.x - p.vx * .05 * q, p.y - p.vy * .05 * q]]); }
        else if (p.t === 'u') { p.y += p.vy * dt; const r = p.r * q; A.line(ctx, p.col, 1.6, [[p.x - r, p.y], [p.x + r, p.y]]); A.line(ctx, p.col, 1.6, [[p.x, p.y - r * 1.6], [p.x, p.y + r * 1.6]]); }
        else if (p.t === 'f') { // ildringen: flammer som løper utover og legger seg
          const e = 1 - q * q * q, R = p.r * (.25 + e * .75), n = rich() && fx.length < 90 ? 10 : 5; ctx.globalAlpha = q * .4; A.ell(ctx, '#ff7a1f', p.x, p.y, R, R * .92); ctx.globalAlpha = q * .35; A.ell(ctx, '#ffd23f', p.x, p.y, R * .7, R * .64);
          ctx.globalAlpha = Math.min(1, q * 1.6); for (let i = 0; i < n; i++) { const a = p.a + i / n * 6.283; A.flame(ctx, p.x + Math.cos(a) * R * .9, p.y + Math.sin(a) * R * .83 + 4, .3 + .45 * q, beat + i, theme === 'scifi' ? ['#ff3d7a', '#ff9a4a', '#fff0b0'] : undefined); } }
        else if (p.t === 'n') { ctx.globalAlpha = q * .4; ctx.fillStyle = p.col; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, p.r * (1.1 - q * .4), p.a - p.w, p.a + p.w); ctx.closePath(); ctx.fill(); }
        else if (p.t === 'w') { p.x += p.vx * dt; p.y += p.vy * dt; ctx.strokeStyle = p.col; ctx.lineWidth = 3.2 * q; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(p.x, p.y, 13, p.a - .8, p.a + .8); ctx.stroke(); }
        else if (p.t === 'r') { ctx.strokeStyle = p.col; ctx.lineWidth = 5 * q; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.08 - q * q * q * .75), 0, 6.29); ctx.stroke(); }
        else if (p.t === 'b') { const a = 1 - q, k = Math.min(1, a * 1.8); A.line(ctx, p.col, p.w * q + 1, [[p.x + (p.x2 - p.x) * Math.max(0, k - .45), p.y + (p.y2 - p.y) * Math.max(0, k - .45)], [p.x + (p.x2 - p.x) * k, p.y + (p.y2 - p.y) * k]]); }
        else if (p.t === 's') { ctx.strokeStyle = p.col || '#fff'; ctx.lineCap = 'round'; const a = p.a + (1 - q * q) * 1.9; for (let i = 0; i < 3; i++) { ctx.lineWidth = (3.4 - i) * q + .8; ctx.beginPath(); ctx.arc(p.x, p.y, (p.r || 13) - i * 1.6, a - 1.7 * q + i * .22, a + .5 - i * .12); ctx.stroke(); } }
        else if (p.t === 't') { const g = A.ease.pop((p.max - p.life) * 2.4); ctx.globalAlpha = Math.min(1, q * 2.2); ctx.font = `700 ${(14 * Math.max(.1, g)).toFixed(1)}px "Alegreya Sans",sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#4a2a00'; ctx.strokeText(p.s, p.x, p.y - 20 * (1 - q * q)); ctx.fillStyle = '#ffd23f'; ctx.fillText(p.s, p.x, p.y - 20 * (1 - q * q)); }
        else { const w = []; p.pts.forEach((a, i) => { if (i) { const b = p.pts[i - 1]; for (const m of [.33, .66]) w.push([b[0] + (a[0] - b[0]) * m + (Math.random() - .5) * 12, b[1] + (a[1] - b[1]) * m + (Math.random() - .5) * 12]); } w.push(a); }); A.line(ctx, '#ffdf4d', 5, w); A.line(ctx, '#fffef0', 2, w); }
      }
      ctx.globalAlpha = 1; fx = fx.filter(p => p.life > 0);
      if (s.sunT > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.min(.3, s.sunT * .3); ctx.fillStyle = { eye: '#fff0a8', storm: '#26337a', roll: '#b98a4a', fear: '#3a1a5c' }[game.kit.sun] || (theme === 'scifi' ? '#7fe3f5' : '#ffc53a'); ctx.fillRect(0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
    }

    // Slåtte fiender i tegneseriestilen: de som var her i forrige bilde, men ikke nå
    function fallen(now, list) {
      const cur = new Map(game.s.foes.map(f => [f.id, f])); if (ON.juice) for (const [id, f] of before) if (!cur.has(id) && !f.out && f.y > -.4 && corpses.length < 24) corpses.push({ f: { ...f }, at: now, stone: game.sunny('freeze') });
      before = cur; corpses = corpses.filter(q => now >= q.at && now - q.at < (A.FALL[q.f.type] || .8)); for (const q of corpses) list.push([q.f.y - .05, () => A.corpse(ctx, q.f, now - q.at, theme, q.stone)]);
    }
    // Lys, skyer og vær over hele brettet. Lyset tegnes i lav oppløsning og bare når noe har flyttet seg.
    function gloom(on, live, now) {
      const m = mood(), s = game.s, W = stage.clientWidth, H = stage.clientHeight; ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (m === 'day') { if (live && !on) A.shadows(ctx, beat, W, H); ctx.restore(); return; }
      const hr = s.hero && !s.hero.back ? [Math.round(s.hero.x * 4) / 4, Math.round(s.hero.y * 4) / 4] : null, sig = [m, W, H, on, theme, s.towers.length, s.towers.length && s.towers[s.towers.length - 1].id, hr].join();
      if (sig !== shadeKey) { shadeKey = sig; shadeC = shadeC || document.createElement('canvas'); shadeC.width = Math.ceil(W / 4); shadeC.height = Math.ceil(H / 4);
        const L = lights.map(q => [q[0], q[1] - .2, 1.9, 1]); if (A.LIT[m]) { for (const p of game.map.paths) { const e = p[p.length - 1]; L.push([e[0], e[1], 2.4, 1], [p[0][0], 0, 1.8]); } for (const t of s.towers) L.push([t.x, t.y - .2, 1.25]); if (hr) L.push([hr[0], hr[1] - .2, 1.5]); }
        A.shade(shadeC.getContext('2d'), m, shadeC.width, shadeC.height, U * scale / 4, ox / 4, oy / 4, L, on, theme); }
      const day = game.sunny('freeze') && A.LIT[m] ? .25 : 1; ctx.globalAlpha = day; ctx.drawImage(shadeC, 0, 0, W, H); if (game.rule === 'dark') { ctx.globalAlpha = day * .75; ctx.drawImage(shadeC, 0, 0, W, H); } ctx.globalAlpha = 1;
      if (live) A.weather(ctx, m, theme, beat, W, H); ctx.restore();
    }

    // ---------- knapper og tekst ----------
    function toast(t, sec = 2.4) { if (demo) return; toastEl.textContent = t; toastEl.classList.add('on'); toastT = sec; }
    // Første gang en ny fiende dukker opp, forteller vi hva den gjør
    const NEWS = ['lege', 'dele', 'skjold', 'skygge', 'grave'];
    const know = k => { if (!demo && game.mode !== 'test' && game.mode !== 'own') P.met = { ...P.met, [k]: 1 }; }; // til leksikonet
    function meet() { if (demo) return; if (ON.codex) for (const q of game.s.queue) { const b = q.type === 'konge' && (q.k || 'slow'), id = b ? 'k_' + b : q.type; if (!(P.met || {})[id]) know(id); } if (!ON.info) return; const seen = P.seen = P.seen || {}, q = game.s.queue.map(q => q.type).find(t => NEWS.includes(t) && !seen[t]); if (q) { seen[q] = 1; keepProg(); toast(T.newFoe(N.f[q][0], T.foe[q][0] + ' ' + T.foe[q][1](N)), 6); } else if (ON.dig && ON.hero && !seen.dig && game.s.wave > 1) { seen.dig = 1; keepProg(); toast(T.digHint(theme === 'scifi'), 6); } }
    const face = (c, kind, id = who(), gear, boss) => { const s = c.canvas.width; if (solid() && M3.face(c, s, theme, kind, kind === 'hero' ? rankOf(build(id), id, gear) : undefined, undefined, undefined, boss)) return; const k = s / 88, z = { konge: .95, berg: 1.35, dele: 1.4, unge: 2.2, varg: 1.4 }[kind] || 1.7; const hz = kind === 'hero' ? 1.34 - .035 * ((gear && gear.plain) || rankOf(build(id)).L) : z; c.setTransform(k * hz, 0, 0, k * hz, kind === 'hero' ? s * .4 : s / 2, s * .66); if (kind === 'hero') A.hero(c, { x: 0, y: 0, aim: .3, last: -9, hp: 1 }, 1, theme, 0, (gear && gear.plain) || rankOf(build(id)).L, rankOf(build(id)).way, id, gear || FE.lookOf(P, id), DYES); else A.foe(c, { type: kind, x: 0, y: 0, dx: 1, hp: 1, max: 1, id: 0, v: 0, sh: 3, shown: true, plain: true, boss }, 0, false, theme); };
    // Lite bilde av et tårn i valgt tegnestil, på et lerret på 88 x 88
    const figure = (c, type) => { if (solid() && M3.icon(c, 0, 0, 88, theme, type)) return; const z = { kjempe: .66, utkikk: .74, brakke: .8, luft: .92 }[type] || 1; c.scale(1.75 * z, 1.75 * z); A.tower(c, type, 24.5 / z, 31 / z + (1 - z) * 10, { theme }); };
    // Kreftene til helten: [navn, hva den gjør, hvor man trykker]. q er sun, men eller hit.
    let kitKey = '';
    const kitOf = id => ON.kits && ON.hero ? E.KITS[id] : E.OLDKIT;
    const skill = (q, id = game ? game.s.cls : who()) => { const k = kitOf(id)[q], t = T.kits[q === 'sun' ? 'sun' : 'arm'][k]; return [t[0] ? theme === 'scifi' && t[3] || t[0] : q === 'sun' ? N.sun[0] : N[k], t[1], t[2] || N.sun[1]]; };
    function dressKit() {
      const id = game.s.cls, key = [id, store.lang, theme].join(); if (key === kitKey) return; kitKey = key; $('.tv-act').dataset.kit = ON.kits && ON.hero ? id : '';
      for (const [q, b] of [['sun', sol], ['men', $('[data-p=men]')], ['hit', $('[data-p=hit]')]]) { const t = skill(q); b.lastChild.outerHTML = PIC.power(kitOf(id)[q], theme); b.title = `${t[0]}: ${t[1]}`; b.setAttribute('aria-label', b.title); }
    }
    // Setter tema og språk på alt rundt brettet
    function dress(th) {
      theme = th; T = X.UI[store.lang]; R = { ...X.ROLES[store.lang], ...X.OWN[store.lang][th] }; N = X.THEMES[th][store.lang];
      box.dataset.look = th; box.lang = store.lang;
      cv.setAttribute('aria-label', T.board); $('[data-a=speed]').setAttribute('aria-label', T.speed); $('[data-a=pause]').setAttribute('aria-label', T.pause); box.querySelectorAll('[data-a=arm]').forEach(b => { b.hidden = !ON.powers; }); kitKey = '';
      $('[data-a=menu2]').textContent = T.more; $('[data-a=undo]').innerHTML = `${SC.ICON.back}${T.undo}`; $('[data-a=uptech]').textContent = T.upg; $('[data-a=unhold]').textContent = T.resume; $('.tv-stop p').textContent = T.hold; $('.tv-fast p').textContent = T.fastTip; $('[data-a=nofast]').textContent = T.fastNo;
      for (const n of ['lives', 'gold', 'wave']) k(n).parentNode.title = T[n];
      hudKey = '';
    }
    // Tårnene som er låst opp får plassen, resten blir én smal knapp
    function stock() {
      const own = id => demo ? E.FIRST.includes(id) && (!E.TECH[id] || P.tech[id] > 0) : game.owned(id), all = Object.keys(E.TOWERS), n = all.filter(own).length, room = demo || game.s.kid || game.mode ? 0 : (game.s.slots || 8) - n, shut = room > 0 ? E.FIRST.filter(id => !own(id)) : [];
      box.classList.toggle('alone', !demo && game.rule === 'solo'); if (!demo && game.rule === 'solo') { box.classList.add('slim'); shop.innerHTML = ''; hudKey = ''; return; } box.classList.toggle('slim', n < 6); box.classList.toggle('six', n === 6 && !shut.length); box.classList.toggle('many', n > 8); box.style.setProperty('--n', n); shop.classList.toggle('none', !shut.length);
      shop.innerHTML = Object.entries(E.TOWERS).map(([id, d], i) => `<button type="button" data-t="${id}" aria-pressed="false" title="${N.t[id]}"><canvas width="88" height="88"></canvas><span>${N.t[id]}</span><b></b></button>`).filter((q, i) => own(all[i])).join('') + (shut.length ? `<button type="button" class="more" data-a="locked" aria-label="${T.lockedAdd(shut.map(id => N.t[id]).join(', '))}">${ICON.lock}<em>+${shut.length}</em></button>` : '');
      shop.querySelectorAll('[data-t]').forEach(b => { ink(b.querySelector('canvas'), c => figure(c, b.dataset.t)); });
      hudKey = '';
    }
    function waveText(groups = game.nextWave(), at = game.s.wave + 1) { const m = {}; for (const [t, n] of groups) m[t] = (m[t] || 0) + n; return Object.entries(m).map(([t, n]) => t === 'konge' ? kings(at, n).join(', ') : `${n} ${N.f[t][n > 1 ? 1 : 0]}`).join(', '); }
    function hud(force) {
      const s = game.s, t = sel && s.towers.find(t => t.id === sel);
      const kk = [s.over, s.lives, s.gold, s.wave, s.sun, s.sunT > 0, s.busy, s.queue.length > 0, !s.foes.length, picked, sel, t && t.lv, t && t.mode, theme, store.lang, speed, demo, hold, arm, foeId, Math.ceil(s.cd.men), Math.ceil(s.cd.hit), Math.ceil(s.cd.ult), s.hero && !s.hero.back, s.cls, s.cards.length, t && game.canUndo(t), !!fresh, t && t.souls >> 2, t && s.towers.length].join();
      if (kk === hudKey && !force) return; hudKey = kk; box.classList.toggle('kid', !!s.kid && !demo);
      dressKit(); $('[data-a=uptech]').hidden = !!s.kid || game.mode === 'daily' || game.mode === 'test'; $('[data-a=uptech]').classList.toggle('can', hold && !demo && (canBuy() || heroCan())); if (!demo && !calm && s.lives < +k('lives').textContent && k('lives').animate) k('lives').parentNode.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3) rotate(-4deg)' }, { transform: 'scale(.94) rotate(3deg)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); k('lives').textContent = s.lives; k('gold').textContent = s.gold; k('wave').textContent = game.mode === 'test' ? s.foes.length + s.queue.length : !demo && game.lap() ? `${s.wave} · ${num(game.lap().p)}` : s.endless || game.rule === 'endless' ? s.wave : `${s.wave}/${game.last}`;
      $('[data-a=speed]').textContent = speed + '×';
      shop.querySelectorAll('[data-t]').forEach(b => { const id = b.dataset.t, un = game.unlocked(id), c = game.price(id); b.disabled = !un || s.gold < c && picked !== id; b.classList.toggle('shut', !un); b.lastChild.innerHTML = un ? c : ICON.lock; b.setAttribute('aria-label', un ? `${N.t[id]}, ${T.gold_(c)}` : `${N.t[id]}: ${T.tech}`); b.setAttribute('aria-pressed', picked === b.dataset.t); });
      sol.firstChild.style.height = s.sun / game.sunNeed * 100 + '%'; const full = s.sun >= game.sunNeed; if (full && !sol.classList.contains('full')) toast(T.isReady(skill('sun')[0])); sol.classList.toggle('full', full); sol.classList.toggle('off', full && !s.foes.length);
      const yard = game.mode === 'test'; $('[data-a=undo]').hidden = !fresh || demo; go.disabled = !yard && !game.canStart(); go.textContent = yard ? T.yard.go : !game.canStart() ? T.coming(s.wave) : T.start(s.wave + 1);
      for (const p of ['men', 'hit']) { const b = $(`[data-p=${p}]`); b.hidden = !ON.powers || !!s.kid; const left = s.cd[p]; b.firstChild.style.height = (1 - left / game.wait(p)) * 100 + '%'; b.classList.toggle('full', !left); b.classList.toggle('armed', arm === p); b.setAttribute('aria-pressed', arm === p); }
      const ub = $('.tv-ult'); ub.hidden = !ON.heroes || !s.hero; if (!ub.hidden) { const L = s.cd.ult, u = lore(s.cls).ult; ub.firstChild.style.height = (1 - L / game.wait('ult')) * 100 + '%'; ub.classList.toggle('full', !L); ub.disabled = L <= 0 && (!s.foes.length || !!s.hero.back); if (ub.dataset.k !== s.cls + store.lang) { ub.dataset.k = s.cls + store.lang; ub.lastChild.outerHTML = PIC.power('ult_' + s.cls); ub.title = `${u[0]}: ${u[1]}`; ub.setAttribute('aria-label', ub.title); } }
      $('[data-a=pause]').innerHTML = hold ? ICON.run : ICON.pause; $('[data-a=pause]').setAttribute('aria-label', hold ? T.resume : T.pause); $('.tv-stop').hidden = !hold; if (hold || demo || speed > 1) $('.tv-fast').hidden = true;
      const tall = !!t, low = tall && t.y > 8.5; box.classList.toggle('tall', tall); stage.classList.toggle('lift', tall && (low || stage.classList.contains('lift')));
      shop.hidden = tall; info.hidden = !tall;
      if (t) {
        const up = game.upCost(t), a = game.stats(t), b = up && game.stats(t, t.lv + 1), poor = !up || s.gold < up ? 'disabled' : '', pick = up && game.needsSpec(t);
        const idle = a.boost || a.see || a.income, kind = a.boost ? 'boost' : a.see ? 'see_' : a.mark ? 'mark_' : a.income ? 'income_' : a.guards ? 'guards_' : '', num = a.dot || a.guards ? T.dps : T.dmg;
        const val = q => kind === 'guards_' || !kind ? Math.round(q.dmg * (q.heat ? q.rate : 1)) : kind === 'income_' ? q.income : Math.round((q.boost || q.see || q.mark) * 100), unit = a.heat ? T.dps : num, arrow = val(a) + (b ? ` → ${val(b)}` : ''), lead = a.guards ? T.guards_(a.guards, Math.round(a.hp) + (b ? ` → ${Math.round(b.hp)}` : '')) + ', ' : '', mute = E.IDLE.includes(t.type);
        hint.textContent = pick ? T.choose : T.level(N.t[t.type] + (t.spec ? ` (${R[t.type][t.spec][0]})` : ''), t.lv + 1) + ': ' + (kind && kind !== 'guards_' ? T[kind](arrow) : `${lead}${arrow} ${unit}`) + (t.type === 'sjel' && t.souls ? `. ${T.soul_(Math.round(game.soulOf(t) * 100))}` : '');
        info.innerHTML = (pick ? ['a', 'b'].map(q => `<button type="button" class="up spec" data-a="up" data-s="${q}" ${poor}><strong>${R[t.type][q][0]}</strong>${R[t.type][q][1]}<b>${T.gold_(up)}</b></button>`).join('')
          : `<button type="button" class="up" data-a="up" ${poor}>${up ? `${t.lv === 5 ? T.crownUp : T.upgrade}<b>${T.gold_(up)}</b>` : t.lv < 5 ? T.capped : rank('crown') && t.lv === 5 ? T.crownOne : T.max}${idle ? '' : bonds(t) + '<small class="tv-sum"></small>'}</button>`)
          + (mute || s.kid ? '' : `<button type="button" data-a="mode">${T.aim} <b>${T.modes[t.mode] || T.modes.first}</b></button>`) + (game.canUndo(t) ? `<button type="button" data-a="undosel" class="${mute || s.kid ? 'up2' : ''}">${T.undo} <b>+${t.spent}</b></button>` : `<button type="button" data-a="sell" class="${mute || s.kid ? 'up2' : ''}">${T.sell} <b>+${game.sellValue(t)}</b></button>`);
      } else if (arm) { const u = skill(arm); hint.textContent = `${u[0]}: ${u[2]}`; }
      else { const far2 = !picked && game.scout() && game.afterWave(); hint.textContent = picked ? R[picked].d : yard ? T.yard.hint : game.rule === 'solo' ? T.soloHint : !s.towers.length ? T.pick : T.next + waveText() + (far2 ? `. ${T.then}${waveText(far2, s.wave + 2)}` : ''); }
    }
    // Skaden tårnet har gjort står på kortet, og knappen for å angre det siste tårnet blir borte av seg selv
    let fresh = null; const short = n => n < 1e4 ? Math.round(n).toLocaleString(store.lang) : n < 1e7 ? Math.round(n / 1e3) + 'k' : (n / 1e6).toFixed(n < 1e8 ? 1 : 0) + 'M';
    function tally(dt) { const q = sel && $('.tv-sum'), t = q && game.s.towers.find(t => t.id === sel); if (t) { const x = T.sumOf(short(t.sum || 0)); if (q.textContent !== x) q.textContent = x; } if (fresh && ((fresh.t -= dt) <= 0 || !game.canUndo(game.s.towers.find(t => t.id === fresh.id)))) { fresh = null; hud(true); } }
    // Lenker og støttetårn som styrker tårnet
    const bonds = t => { if (!ON.links) return ''; const n = Math.min(E.LINK.top, game.links().size.get(t.id) || 1), h = game.hornsNear(t); const q = [n > 1 ? T.linked(n, Math.round((game.linkOf(t) - 1) * 100)) : '', h.length ? T.horned(h.length, Math.round(h.reduce((a, q, i) => a + q.dmg * E.STACK[i], 0) * 100)) : '', game.eyeFor(t).see ? T.seen_(Math.round(game.eyeFor(t).see * 100)) : ''].filter(Boolean); return q.length ? `<small>${q.join(' · ')}</small>` : ''; };
    // Små kort øverst til høyre om fienden helten jakter på: bilde og liv, hva den gjør, og hva som virker
    const peek = $('.tv-peek'), strong = f => { const have = E.GOOD[f].filter(t => game.owned(t)); return (have.length ? have : E.GOOD[f]).slice(0, 3); }; // tårnene som virker mot fienden, helst de spilleren har med
    function watch() {
      const h = game.s.hero; if (h) foeId = h.goal || null;
      const f = foeId && game.s.foes.find(f => f.id === foeId); if (!f) foeId = null; peek.hidden = !f || !ON.info || demo; if (peek.hidden) { foeEl = ''; return; }
      const sig = [f.id, theme, store.lang, store.art].join(); if (sig !== foeEl) {
        foeEl = sig; const boss = f.type === 'konge' && ON.bosses && f.boss, n = boss ? title(boss) : N.f[f.type][0], q = T.foe[f.type];
        peek.innerHTML = `<div><canvas width="132" height="132"></canvas><span><strong>${n[0].toUpperCase() + n.slice(1)}</strong><p class="tv-hp"><i></i><b></b></p><em></em></span></div><p>${boss ? T.bossDo[boss] : q[0]}</p>${WEAK[f.type] ? `<div role="img" aria-label="${q[1](N)}"><strong>${T.good}</strong>${strong(f.type).map(w => N.t[w] ? `<s data-f="${w}"></s>` : `<svg viewBox="0 0 24 24">${GLYPH[w === 'men' ? 'crew2' : 'fall']}</svg>`).join('')}</div>` : ''}`;
        { const kind = f.type; ink(peek.querySelector('canvas'), c => face(c, kind, undefined, undefined, boss || undefined)); }
        peek.querySelectorAll('s').forEach(q => q.replaceWith(pic(q.dataset.f)));
      }
      const few = n => n < 1e4 ? Math.ceil(n) : n < 1e7 ? Math.ceil(n / 1e3) + 'k' : Math.ceil(n / 1e6) + 'M', hp = `${few(f.hp)}/${few(f.max)}`, b = peek.querySelector('b'), e = peek.querySelector('em'), more = f.sh > 0 ? T.shield_(f.sh) : f.armor >= 1 ? `${T.armor} ${Math.round(f.armor)}` : '';
      if (b.textContent !== hp) { b.textContent = hp; b.previousSibling.style.width = f.hp / f.max * 100 + '%'; } if (e.textContent !== more) e.textContent = more;
      const x = ox + (f.x + .5) * U * scale, y = oy + (f.y + .5) * U * scale; peek.classList.toggle('thin', x > peek.offsetLeft - 14 && y < peek.offsetTop + peek.offsetHeight + 14); // fienden er bak kortene
    }
    const setPick = t => { picked = picked === t ? null : t; sel = arm = null; ghost = null; hud(); };
    function act(a, b) {
      const s = game.s;
      if (a.startsWith('x-')) return SC.act(a, b); if (a.startsWith('d-')) return DK.act(a, b);
      if (a === 'locked') toast(T.lockedAdd(E.FIRST.filter(id => !game.owned(id)).map(id => N.t[id]).join(', ')), 3.500);
      else if (a === 'go' && game.mode === 'test') return SC.showSend();
      else if (a === 'undo' || a === 'undosel') { const id = a === 'undo' ? fresh && fresh.id : sel; if (game.undo(id)) { fresh = null; if (sel === id) sel = null; } }
      else if (a === 'go') { hold = false; game.startWave(); autoT = 0; }
      else if (a === 'sun') { const u = skill('sun'); if (!game.sunrise()) toast(`${u[0]}: ${u[1]}`, 4); }
      else if (a === 'speed') { speed = store.speed = speed % 3 + 1; keep(); }
      else if (a === 'fast') { speed = store.speed = +b.dataset.v; keep(); }
      else if (a === 'nofast') { $('.tv-fast').hidden = true; store.slowOk = (store.slowOk || 0) + 1; keep(); }
      else if (a === 'pause') { if (hold) hold = false; else if (ON.plan) hold = true; else showPause(); }
      else if (a === 'unhold') hold = false;
      else if (a === 'menu2') showPause();
      else if (a === 'arm') { const p = b.dataset.p; const u = skill(p), k = game.kit[p]; if (s.cd[p] > 0) toast(`${u[0]}: ${u[1]} ${T.charging(Math.ceil(s.cd[p]))}`, 4); else if (!E.POWERS[k].aim) { if (!game.power(p)) toast(T.miss[k] || T.ultNo); } else { arm = arm === p ? null : p; picked = sel = ghost = null; } }
      else if (a === 'ult') { const u = lore(s.cls).ult; if (s.cd.ult > 0) toast(`${u[0]}: ${u[1]} ${T.charging(Math.ceil(s.cd.ult))}`, 4); else if (!game.ult()) toast(T.ultNo); }
      else if (a === 'pickhero') { const id = b.dataset.h; view5 = id; spotH = 'dmg'; if (E.heroOpen(P, id)) { store.hero = id; store.met = { ...store.met, [id]: 1 }; keep(); } heroSheet(); const q = $(`[data-h=${id}]`); if (q) q.focus({ preventScroll: true }); }
      else if (a === 'card') { game.pickCard(+b.dataset.i); snd('level', true); close(); save(); }
      else if (a === 'chal') { const c = b.dataset.c; if (!chal.delete(c)) chal.add(c); showStart(); const q = $(`[data-c=${c}]`); if (q) q.focus({ preventScroll: true }); }
      else if (a === 'up') game.upgrade(sel, b.dataset.s);
      else if (a === 'sell') { game.sell(sel); sel = null; }
      else if (a === 'mode') { const t = s.towers.find(t => t.id === sel), m = E.MODES, q = m[(m.indexOf(t.mode) + 1) % m.length]; game.setMode(sel, q); store.aims = { ...store.aims, [t.type]: q }; keep(); toast(`${T.modeIs(T.modes[q], T.modeTip[q])} ${T.aimKept(N.t[t.type])}.`, 3.500); }
      else if (a === 'level') { chal.clear(); store.level = b.dataset.m; keep(); showStart(); const q = $(`[data-m=${b.dataset.m}]`); if (q) q.focus({ preventScroll: true }); }
      else if (a === 'odd') play(b.dataset.m, () => start(b.dataset.m, [], 1), b.dataset.m === 'b_endless' ? SC.showEndless : showBonus);
      else if (a === 'diff') { store.diff = b.dataset.v; keep(); showStart(); const q = $(`[data-a=diff][data-v=${b.dataset.v}]`); if (q) q.focus({ preventScroll: true }); }
      else if (a === 'map') { const m = b.dataset.m; play(m, () => start(m, P.done.includes(pk(m)) ? [...chal] : []), showStart); }
      else if (a === 'yes' || a === 'no') { const q = asked; asked = null; if (q) q[a](); return hud(); }
      else if (a === 'round') { store.round = +b.dataset.v; store.level = null; chal.clear(); keep(); showStart(true); const q = $(`[data-a=round][data-v="${b.dataset.v}"]`); if (q) q.focus({ preventScroll: true }); }
      else if (a === 'install') opt.install.go();
      else if (a.startsWith('acc-')) return account(a.slice(4), b);
      else if (a === 'next') { store.level = E.MAPS[E.MAPS.findIndex(m => m.id === s.map) + 1].id; keep(); start(store.level, [], s.round); }
      else if (a === 'tech') showTech();
      else if (a === 'uptech') visit();
      else if (a === 'togame') toGame();
      else if (a === 'feats') showFeats();
      else if (a === 'bonus') showBonus();
      else if (a === 'board') { const m = b.dataset.m || 'b_endless'; boardBack = m === 'b_endless' ? 'x-endless' : 'home'; showBoard('mine', m); }
      else if (a === 'boardtab') { if (b.dataset.v === 'all') fetchBoard(); else { asking++; showBoard('mine'); } }
      else if (a === 'oddopen') { if (FE.unlock(P, b.dataset.m)) { keepProg(); snd('win', true); showBonus(b.dataset.m); } }
      else if (a === 'redraw') { if (game.redraw()) { game.drain(); showCards(); snd('build', true); } }
      else if (a === 'hview') { heroView = b.dataset.v; heroSheet(); }
      else if (a === 'gear') { gearAt = b.dataset.g; heroSheet(); const q = $(`[data-g=${gearAt}]`); if (q) q.focus({ preventScroll: true }); }
      else if (a === 'gearopen') { if (FE.unlock(P, gearAt)) { FE.wear(P, view5, gearAt); keepProg(); snd('win', true); glowH = 1; heroSheet(true); } }
      else if (a === 'wear') { if (FE.wear(P, view5, gearAt)) { keepProg(); snd('build', true); heroSheet(true); } }
      else if (a === 'advice') { const id = b.dataset.n; if (!demo && !live) showStart(); if (E.EXTRA[id] || E.MORE[id]) return DK.showTowers(id); node = id; cam = null; G = NEAR; showTech(); }
      else if (a === 'path') showHero();
      else if (a === 'skill' || a === 'perk') { spotH = a === 'skill' ? b.dataset.k : [b.dataset.w, +b.dataset.i]; heroSheet(); }
      else if (a === 'train') { const h = build(), c = E.heroCost(h), was = E.heroLevel(h), open = E.talentsOpen(h); if (c && c <= purse() && E.heroFull(h)) { if (!E.GLORY.most[spotH]) return; pay(who(), -c); h.glory = { ...h.glory, [spotH]: ((h.glory || {})[spotH] || 0) + 1 }; keepProg(); snd('level', true); heroSheet(true); } else if (c && c <= purse() && h[spotH] < E.PATH.each) { pay(who(), -c); h[spotH]++; keepProg(); snd(E.heroLevel(h) > was ? 'level' : 'build', true); if (E.heroLevel(h) > was) glowH = 1; if (ON.feats) feats.push(...reward()); if (E.talentsOpen(h) > open) spotH = [E.heroWay(h) || 'w', h.t.length]; heroSheet(true); } }
      else if (a === 'talent') { const h = build(); if (Array.isArray(spotH) && spotH[1] === h.t.length && h.t.length < E.talentsOpen(h)) { h.t.push(spotH[0]); keepProg(); snd('win', true); glowH = 1; heroSheet(true); } }
      else if (a === 'unhero') ask(T.askResetT, T.askHero(E.heroSpent(build())), T.askResetYes, () => { pay(who(), E.heroSpent(build())); if (who() === 'kriger') P.hero = null; else delete P.heroes[who()]; spotH = 'dmg'; keepProg(); showHero(); }, showHero);
      else if (a === 'node') { node = b.dataset.n; if (G < 50) glide(NEAR, spot(node)); sheet(); }
      else if (a === 'zoom') zoom();
      else if (a === 'buy') { const c = E.techCost(P.tech, node); if (c && c <= P.gems && E.techOpen(P.tech, node)) { P.gems -= c; P.tech[node] = (P.tech[node] || 0) + 1; renamed = false; if (ON.feats) feats.push(...reward()); keepProg(); snd('build', true); refunded = 0; look(); if (tree()) glide(G, spot(node)); sheet(); const f = menu.querySelector('[data-a=buy]:not(:disabled)') || menu.querySelector(`[data-n=${node}]`); if (f) f.focus({ preventScroll: true }); } }
      else if (a === 'reset') ask(T.askResetT, T.askReset(E.techSpent(P.tech)), T.askResetYes, () => { P.gems += E.techSpent(P.tech); P.tech = {}; node = 'camp'; cam = null; G = NEAR; keepProg(); showTech(); }, showTech);
      else if (a === 'settings') showSettings();
      else if (a === 'home') showStart();
      else if (a === 'fx') { store.fx = store.fx === 'simple' ? 'full' : 'simple'; tired = false; keep(); b.textContent = fxText(); paint(); draw(0); }
      else if (a === 'theme' || a === 'lang' || a === 'art') { store[a] = b.dataset.v; keep(); a === 'theme' || $('.tv-home') ? showStart() : showSettings(true); const q = $(`[data-a=${a}][data-v=${b.dataset.v}]`) || $(`.tv-home [data-a=${a}]`); if (q) q.focus({ preventScroll: true }); }
      else if (a === 'cont') resume(store.game);
      else if (a === 'play') { close(); if (s.offer) showCards(); }
      else if (a === 'again') { const run = () => game.mode ? SC.again() : start(s.map, s.ch, s.round, s.diff || 'normal'); if (!s.over && s.wave && game.mode !== 'test') ask(T.askAgainT, T.askAgain, T.askAgainYes, run, showPause); else run(); }
      else if (a === 'menu') { if (!s.over) save(); showStart(); greet(); }
      else if (a === 'endless') { game.keepGoing(); close(); save(); }
      else if (a === 'sound') { store.sound = !store.sound; keep(); b.textContent = soundText(); }
      else if (a === 'music') { store.music = store.music === false; keep(); b.textContent = musicText(); }
      else if (a === 'auto') { auto = store.auto = !auto; keep(); autoT = 1; b.textContent = autoText(); }
      else if (a === 'exit') opt.onExit();
      hud();
    }
    // Starter et brett, og spør først hvis et påbegynt spill blir borte
    function play(m, run, back) { const g = store.game, r = m && E.isBonus(m) ? 1 : round(); if (!g || !g.wave && !g.towers.length) run(); else if (m && !g.mode && g.map === m && (g.round || 1) === r) ask(T.askAgainT, T.askAgain, T.askAgainYes, run, back); else ask(T.askNewT, T.askNew(gameName(g), g.wave), T.askNewYes, run, back); }
    // Oppgraderinger midt i en kamp: spillet står på pause under skjermen, og lages på nytt med det som er kjøpt når spilleren går tilbake
    let live = false, liveKey = '';
    const builtNow = () => JSON.stringify([P.tech, build(game.s.cls)]);
    function visit() { if (demo || game.s.kid || game.s.over || game.mode === 'daily' || game.mode === 'test') return; picked = sel = arm = ghost = null; save(); live = true; liveKey = builtNow(); showTech(); }
    function toGame() { const changed = live && builtNow() !== liveKey; live = false; if (changed) { const th = theme, d = game.retool(P.tech, ON.path ? build(game.s.cls) : null), sp = speed; begin(E.create(d.map, { ...d, theme: th }), false); speed = sp; save(); } close(); hold = ON.plan; resize(); hud(true); }
    const fxText = () => `${T.fx}: ${T.fxs[store.fx] || T.fxs.full}`;
    const musicText = () => `${T.music}: ${store.music !== false ? T.on : T.off}`;
    const soundText = () => `${T.sound}: ${store.sound ? T.on : T.off}`, autoText = () => `${T.auto}: ${auto ? T.on : T.off}`;
    box.addEventListener('click', e => { wake(); const b = e.target.closest('button'); if (!b || b.disabled || !b.dataset.a && !b.dataset.t) return; snd('tap', true); if (b.dataset.t) setPick(b.dataset.t); else act(b.dataset.a, b); });

    // ---------- menyer ----------
    let via = false; const backBtn = () => live ? btn('togame', T.toGame) : btn(via ? 'x-village' : 'menu', T.back); // via: smia ble åpnet fra landsbyen
    const btn = (a, t, c = '') => `<button type="button" data-a="${a}" class="${c}">${t}</button>`;
    function open(html, dim = true) { paused = dim; menu.className = 'tv-menu' + (dim ? ' dim' : ''); menu.dataset.page = ''; menu.innerHTML = `<div class="tv-card">${html}</div>`; menu.hidden = false; $('.tv-hud').inert = $('.tv-main').inert = true; }
    // Et spørsmål før noe blir borte. Det trygge valget er det tydelige.
    let asked = null;
    function ask(title, text, yes, ok, back) { asked = { yes: ok, no: back }; open(`<h2>${title}</h2><p>${text}</p><div class="tv-row">${btn('yes', yes)}${btn('no', T.no, 'go')}</div>`); $('[data-a=no]').focus({ preventScroll: true }); }
    function close() { menu.hidden = true; paused = false; last = 0; $('.tv-hud').inert = $('.tv-main').inert = false; }
    const thumbs = {}, starRow = n => `<span class="tv-stars" role="img" aria-label="${T.stars(n)}">${[1, 2, 3].map(i => ICON.star.replace('<svg', `<svg class="${i <= n ? 'on' : ''}"`)).join('')}</span>`;
    function showCards() {
      const s = game.s; sel = arm = picked = ghost = null; hud(); save();
      open(`<h2>${T.cardsTitle}</h2><p>${T.cardsText}</p><div class="tv-cards${s.offer.length > 3 ? ' four' : ''}">${s.offer.map((c, i) => { const tower = c.startsWith('t_') && c.slice(2), q = tower ? T.cardT(N.t[tower], tower) : T.cards[c], hard = E.RISKS.includes(c), say = c === 'life' && s.ch.includes('life') ? '+1' + q[1].slice(2) : typeof q[1] === 'function' ? q[1](c === 'gold' ? s.wave : { ...N, hero: hname(s.cls, 1) }) : q[1];
        return `<button type="button" data-a="card" data-i="${i}" class="${hard ? 'hard' : ''}">${tower ? `<s data-f="${tower}"></s>` : `<svg viewBox="0 0 24 24">${GLYPH[CARD[c]]}</svg>`}<span><strong>${q[0]}</strong>${say}${hard ? `<b>${T.risky}: ${T.xpUp(E.RISK_XP * 100)}</b>` : ''}</span></button>`; }).join('')}</div>${game.canRedraw() ? btn('redraw', T.redraw) : ''}`);
      menu.querySelectorAll('[data-f]').forEach(q => q.replaceWith(pic(q.dataset.f)));
    }
    // Et slag i bakgrunnen, bak startskjermen og innstillingene
    function backdrop() {
      dress(store.theme); begin(E.create('fjorden', null, theme, null, { cls: HEROES[Math.floor(Math.random() * 5)] }), true);
      for (const [t, x, y] of [['bue', 2, 2], ['lyn', 5, 4], ['frost', 3, 4], ['stein', 6, 2], ['snipe', 2, 5], ['ild', 0, 2], ['gift', 5, 2], ['horn', 3, 2]]) { game.s.gold = 999; const q = game.build(t, x, y); if (q) { q.lv = t === 'bue' || t === 'lyn' ? 5 : 2; if (q.lv > 2) q.spec = 'a'; } }
      game.s.gold = 160; game.s.wave = 9; game.startWave(); for (let i = 0; i < 480; i++) game.tick(); game.drain();
    }
    const choice = (a, list, on, label, off = () => '') => `<p id="tv-${a}">${label}</p><div class="tv-art" role="group" aria-labelledby="tv-${a}">${list.map(([v, n]) => `<button type="button" data-a="${a}" data-v="${v}" aria-pressed="${v === on}" ${off(v)}>${n}</button>`).join('')}</div>`;
    function showSettings(fresh) {
      if (fresh) backdrop();
      open(`<h2>${T.settings}</h2>${choice('lang', [['en', 'English'], ['no', 'Norsk']], store.lang, T.lang)}
        ${choice('art', Object.entries(T.arts), noGL ? 'toon' : store.art, T.art, v => v === 'model' && noGL ? `disabled title="${T.noArt}"` : '')}
        <div class="tv-row">${btn('sound', soundText())}${btn('music', musicText())}</div>${btn('fx', fxText())}<p>${T.fxText}</p>${opt.install && opt.install.ready() ? btn('install', T.install) : ''}${acc && acc.on ? btn('acc-show', T.acc) : ''}${btn('home', T.done, 'go')}`, false); resize(); if (calm) draw(0);
    }
    // Reisekartet: brettene ligger langs en vei du ruller bortover
    const STEP = 92, MH = 150, trip = i => [76 + i * STEP, 84 + Math.sin(i * 1.150 + .6) * 34], tripW = STEP * (E.MAPS.length - 1) + 160;
    const TINTS = { morning: 'rgba(255,190,110,.26)', dusk: 'rgba(170,60,70,.34)', night: 'rgba(12,18,60,.56)', fog: 'rgba(226,234,238,.42)', rain: 'rgba(34,58,92,.3)', storm: 'rgba(18,28,58,.5)' };
    function atlas() {
      const n = theme + 'trip', d = Math.min(2, root.devicePixelRatio || 1, 8000 / tripW); if (thumbs[n]) return thumbs[n]; const q = thumbs[n] = document.createElement('canvas'), th = theme;
      q.width = tripW * d; q.height = MH * d; q.style.width = tripW + 'px'; q.getContext('2d', { willReadFrequently: true }); // holder kartet i vanlig minne, utenfor skjermkortet
      return ink(q, c => { c.scale(d, d); country(c, th); });
    }
    function country(c, theme) {
      const L = A.LAND[theme], rnd = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5; return s - Math.floor(s); };
      c.fillStyle = L.g[0]; c.fillRect(0, 0, tripW, MH); for (let i = 0; i < tripW / 22; i++) A.ell(c, L.g[1 + i % 2], rnd(i) * tripW, rnd(i + 200) * MH, 24 + rnd(i + 7) * 40, 8 + rnd(i + 3) * 14);
      E.MAPS.forEach((m, i) => { if (!m.grid.some(r => r.includes('W'))) return; const [x, y] = trip(i), top = y > 82, Y = top ? 16 : MH - 12; A.ell(c, L.shore, x + 20, Y, 46, 22); A.ell(c, L.water, x + 20, Y, 41, 18); });
      const road = () => { c.beginPath(); for (let i = -0.6; i <= E.MAPS.length - 1; i += .1) { const [x, y] = trip(i); i < -.5 ? c.moveTo(x, y) : c.lineTo(x, y); } }; c.lineJoin = c.lineCap = 'round'; for (const [col, w, dy] of [[L.path[0], 21, 2], [L.path[1], 18, 0], [L.path[2], 14, -1]]) { c.save(); c.translate(0, dy); road(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.restore(); }
      const far = (x, y) => { let k = 99; for (let i = -.6; i < E.MAPS.length; i += .1) { const p = trip(i); k = Math.min(k, Math.hypot((p[0] - x) * .8, p[1] - y)); } return k; };
      const wet = (x, y) => E.MAPS.some((m, i) => m.grid.some(r => r.includes('W')) && Math.hypot((trip(i)[0] + 20 - x) / 50, ((trip(i)[1] > 82 ? 16 : MH - 12) - y) / 26) < 1), trees = []; for (let i = 0; i < tripW / 8; i++) { const x = rnd(i + 400) * tripW, y = 14 + rnd(i + 700) * (MH - 16); if (far(x, y) > 31 && !wet(x, y)) trees.push([x, y, i]); } trees.sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => L.tree(c, x, y, .55 + rnd(i) * .25, i & 1));
      const [ex, ey] = trip(E.MAPS.length - 1); c.save(); c.translate(ex + 46, ey - 8); c.scale(.9, .9); L.gate(c, 0, 0); c.restore();
      if (ON.moods) E.MAPS.forEach((m, i) => { const k = A.SKY[m.id], t = TINTS[k]; if (!t) return; const x = trip(i)[0], g = c.createLinearGradient(x - STEP * .75, 0, x + STEP * .75, 0), no = t.replace(/[\d.]+\)$/, '0)'); g.addColorStop(0, no); g.addColorStop(.35, t); g.addColorStop(.65, t); g.addColorStop(1, no); c.fillStyle = g; c.fillRect(x - STEP * .75, 0, STEP * 1.500, MH);
        if (k === 'rain' || k === 'storm') { c.save(); c.beginPath(); c.rect(x - 44, 0, 88, MH); c.clip(); c.translate(x - 45, 0); A.weather(c, k, theme, 1.5, 90, MH); c.restore(); }
        if (k === 'night') { A.ell(c, '#fff3c9', x + 34, 18, 8, 8); A.ell(c, '#2a3560', x + 38, 16, 7, 7); for (let j = 0; j < 7; j++) A.ell(c, '#fff', x - 40 + rnd(i * 9 + j) * 80, 5 + rnd(i + j * 5) * 24, 1, 1); } });
    }
    function showStart(fresh) {
      live = via = false; const g = store.game, old = menu.querySelector('.tv-maps') ? menu.firstChild.scrollTop : 0, was = !fresh && $('.tv-maps') ? $('.tv-maps').scrollLeft : null, rd = round(); backdrop();
      const pick = E.MAPS.findIndex(m => m.id === store.level), lv = pick >= 0 && openLevel(pick) ? pick : nextLevel(), L = E.MAPS[lv], K = pk(L.id), top = topLevel(), [hx, hy] = trip(lv), kid = DK.kid(), best = E.goodFor(L.id).filter(t => E.FIRST.includes(t) || E.towerOpen(P, t)).slice(0, 3), haveT = t => E.towerOpen(P, t), deckUp = !kid && DK.choose();
      open(`<div class="tv-l"><div class="tv-top"><h1>${T.title}</h1><span class="tv-tools"><button type="button" class="tv-gear tv-lang" data-a="lang" data-v="${store.lang === 'no' ? 'en' : 'no'}" aria-label="${T.lang}: ${store.lang === 'no' ? 'Norsk' : 'English'}" title="${T.lang}">${ICON.globe}<b>${store.lang.toUpperCase()}</b></button>${opt.guide ? `<a class="tv-gear" href="${opt.guide}" target="_blank" rel="noopener" aria-label="${T.guide}" title="${T.guide}">${ICON.help}</a>` : ''}<button type="button" class="tv-gear" data-a="settings" aria-label="${T.settings}" title="${T.settings}">${ICON.gear}</button></span><p class="tv-nonet" role="status"></p></div>
        <div class="tv-themes" role="group" aria-label="${T.theme}">${IDS.map(v => `<button type="button" data-a="theme" data-v="${v}" aria-pressed="${v === theme}"><canvas width="240" height="180"></canvas><b>${X.THEMES[v][store.lang].name}</b></button>`).join('')}</div>
        ${E.roundOpen(P) && !kid ? `<div class="tv-art" role="group" aria-label="${T.round}">${[1, 2].map(v => `<button type="button" data-a="round" data-v="${v}" aria-pressed="${v === rd}">${T.rounds[v - 1]}</button>`).join('')}</div>` : ''}
        <div class="tv-maps"><div class="tv-trip${rd === 2 ? ' two' : ''}" style="width:${tripW}px;height:${MH}px"><s></s>${top < E.MAPS.length - 1 ? `<div class="tv-fog" style="left:${trip(top)[0] + 34}px"></div>` : ''}${E.MAPS.map((m, i) => { const at = `style="left:${trip(i)[0]}px;top:${trip(i)[1]}px"`; return openLevel(i) ? `<button type="button" ${at} data-a="level" data-m="${m.id}" class="${P.done.includes(pk(m.id)) ? 'done' : ''}" aria-pressed="${i === lv}" aria-label="${i + 1}. ${N.maps[i]}"><b>${i + 1}</b>${!P.done.includes(pk(m.id)) ? '' : ON.stars ? starRow(kid ? Math.max((P.kids || {})[pk(m.id)] || 0, (P.stars || {})[pk(m.id)] || 0) : (ON.heroes ? (P.hstars[who()] || {}) : P.stars || {})[pk(m.id)] || 0) : ICON.check}</button>` : `<button type="button" ${at} disabled aria-label="${T.locked(i + 1)}">${ICON.lock}</button>`; }).join('')}<canvas class="tv-me" width="132" height="132" style="left:${hx}px;top:${hy}px"></canvas></div></div></div>
        <div class="tv-r"><div class="tv-node"><strong>${N.maps[lv]}</strong><p>${T.info(lv + 1, L.waves)}${P.done.includes(K) ? T.cleared : P.best[K] ? T.bestShort(Math.min(P.best[K], L.waves), L.waves) : ''}${rd === 2 ? ' ' + T.roundInfo : ON.waves ? ` ${T.moods[E.MOOD[L.id].tag]}` : ''}</p>${deckUp ? DK.row(L.id) : ON.match && ON.waves && !kid ? `<div class="tv-good" role="group" aria-label="${T.fits} ${best.map(t => N.t[t]).join(', ')}"><b>${T.fits}</b>${best.map(t => haveT(t) ? `<i><s data-f="${t}"></s></i>` : `<button type="button" class="shut" data-a="advice" data-n="${t}" aria-label="${N.t[t]}, ${T.tech}"><s data-f="${t}"></s>${ICON.lock}</button>`).join('')}</div>` : ''}${ON.path && ON.hero && !kid ? `<button type="button" class="tv-chip ${heroCan() ? 'can' : ''}" data-a="path" aria-label="${T.heroPick}: ${hname()}, ${T.heroAt(E.heroLevel(build()))}"><canvas width="110" height="110"></canvas><span>${hname(who(), 1)}<b>${T.heroAt(E.heroLevel(build()))}</b></span></button>` : ''}</div>
        ${kid ? DK.kidRow() : ''}${ON.challenges && P.done.includes(K) && !kid ? `<div class="tv-chal" role="group" aria-label="${T.chTitle}"><p>${T.chTitle}</p>${Object.entries(T.chs).map(([c, n]) => `<button type="button" data-a="chal" data-c="${c}" aria-pressed="${chal.has(c)}">${((P.ch || {})[K] || []).includes(c) ? ICON.star : ''}${n}<b>${T.xpUp(E.CHALLENGES[c] * 100)}</b></button>`).join('')}</div>` : ''}
        ${P.done.includes(K) && !kid ? `<button type="button" class="tv-ends" data-a="board" data-m="${K}">${ICON.cup}<span>${T.endsBest((E.runsOf(P, K)[0] || {}).w || 0)}</span></button>` : ''}
        ${ON.levels && P.earned > 0 && !kid ? `<div class="tv-diff"><div class="tv-art tv-3" role="group" aria-label="${T.diffT}">${Object.keys(E.DIFF).filter(v => v !== 'kid').map(v => `<button type="button" data-a="diff" data-v="${v}" aria-pressed="${v === diff()}">${T.diffs[v]}</button>`).join('')}</div>${diff() === 'normal' ? '' : `<p>${T.diffText[diff()]}</p>`}</div>` : ''}
        ${g ? btn('cont', T.cont(gameName(g), g.wave), 'go') : ''}
        ${late ? `<p class="tv-note">${T.lateXp(late, hname(who(), 1))}</p>` : ''}
        ${kid ? '' : SC.quick()}${ON.kids ? DK.kidToggle() : ''}
        <div class="tv-row">${kid ? '' : `<button type="button" data-a="tech" class="${canBuy() ? 'can' : ''}">${T.tech} ${coinOf(P.gems)}</button>`}<button type="button" data-a="map" data-m="${L.id}" class="${g ? '' : 'go'}">${T.playLv(lv + 1)}</button></div>
        ${opt.onExit ? btn('exit', T.exit) : ''}</div>`, false); menu.firstChild.classList.add('tv-home'); late = 0;
      $('.tv-trip s').replaceWith(atlas()); menu.querySelectorAll('.tv-good s, .tv-deckrow s').forEach(q => q.replaceWith(pic(q.dataset.f))); DK.kidArt(); ink($('.tv-me'), c => face(c, 'hero')); if ($('.tv-chip')) ink($('.tv-chip canvas'), c => face(c, 'hero'));
      const row = $('.tv-maps'), goal = hx - row.clientWidth / 2; row.scrollLeft = was == null ? goal : was; if (was != null) row.scrollTo({ left: goal, behavior: calm ? 'auto' : 'smooth' });
      row.addEventListener('wheel', e => { if (!e.deltaX) { row.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
      menu.querySelectorAll('.tv-themes canvas').forEach((q, i) => ink(q, c => {
        const th = IDS[i], L = A.LAND[th]; c.scale(2.3, 2.3); c.fillStyle = L.g[0]; c.fillRect(0, 0, 110, 80); A.ell(c, L.g[1], 30, 20, 40, 14); L.tree(c, 11, 22, .8, 0); L.tree(c, 94, 20, .8, 1);
        c.fillStyle = L.path[1]; c.fillRect(0, 47, 110, 25); c.fillStyle = L.path[2]; c.fillRect(0, 49, 110, 20);
        if (solid()) { M3.portrait(c, -6, -6, 78, th); M3.icon(c, 58, 14, 50, th, 'snipe'); return; }
        A.foe(c, { type: 'konge', x: .8, y: 1.05, dx: 1, hp: 1, max: 1, id: 0, v: 0 }, 0, false, th); A.tower(c, 'snipe', 80, 50, { theme: th, aim: Math.PI + .2, lv: 0 });
      }));
      menu.firstChild.scrollTop = old; $('.tv-r').scrollTop = 999; resize(); if (calm) draw(0);
    }
    // ---------- oppgraderingstreet ----------
    // Treet vokser: noder ved siden av kjøpte noder vises, ett steg lenger ut vises «?», resten er skjult.
    let area = null, shown = null, figs = {};
    // Kameraet: G er piksler per rute, cam er punktet på treet som står midt i vinduet
    const NEAR = 84; let G = NEAR, cam = null, fly = 0;
    const spot = id => [E.TECH[id].at[0], E.TECH[id].at[1] * 1.250]; // litt mer luft i høyden, til gruppenavnene
    const rank = id => P.tech[id] || 0, size = id => E.nodeOf(id).cost.length, needs = id => E.TECH[id].need || [];
    const canBuy = () => canTree() || DK.canAny(), canTree = () => Object.keys(E.TECH).some(id => { const c = E.techCost(P.tech, id); return c && c <= P.gems && E.techOpen(P.tech, id); });
    const groupName = g => g === 'power' ? T.special : N.t[g] || T.groups[g];
    const words = id => { const q = X.TREE[store.lang]; const [t, w] = id.split('_'); if (w === 'a' || w === 'b') { const s = R[t][w][0]; return [`${s} II`, n => `${s}: ${q[id](n)}`]; } return X.TECH[store.lang][id] || q[id] || q[id.slice(id.indexOf('_'))]; };
    const techName = id => { const n = E.nodeOf(id), t = n.of || n.tower; return id === t ? N.t[t] : t ? `${N.t[t]}: ${words(id)[0]}` : words(id)[0]; };
    const seen = id => { if (E.TECH[id].all) return rank(id) || E.techOpen(P.tech, id) ? 2 : E.techOpen(P.tech, 'might') || rank('might') ? 1 : 0; const q = needs(id).map(q => E.needOf(q)[0]); return !q.length || q.some(rank) ? 2 : q.some(p => E.techOpen(P.tech, p)) ? 1 : 0; };
    function showTech() {
      if (!demo && !live) showStart(); // treet hører til mellom forsøkene, eller under en kamp på pause
      if (!seen(node)) node = 'camp';
      shown = null; figs = {};
      open(`<div class="tv-top">${tabs('tech')}<span class="num tv-gems" title="${T.gems}"></span></div>
        <div class="tv-field"><div class="tv-view"><div class="tv-tree"></div></div><button type="button" class="tv-back" data-a="reset">${T.reset}</button><button type="button" class="tv-zoom" data-a="zoom"></button><p class="tv-count num"></p></div>
        <div class="tv-sheet"></div>`);
      menu.firstChild.classList.add('tv-tech');
      gestures($('.tv-view')); tree(); if (!cam) cam = spot(node); lens(G); sheet();
      const f = menu.querySelector(`[data-n=${node}]`); if (f) f.focus({ preventScroll: true });
    }
    // ---------- helten ----------
    // Øverst figuren, så fire egenskaper og fem talenter å velge mellom. Feltet nederst forteller om det som er valgt.
    let spotH = 'dmg', glowH = 0, idolT = 0, heroView = 'path', gearAt = null;
    const tabs = on => ON.path && ON.hero ? `<div class="tv-art tv-tabs"><button type="button" data-a="tech" aria-pressed="${on === 'tech'}" class="${on !== 'tech' && canTree() ? 'can' : ''}">${T.treeTab}</button><button type="button" data-a="d-towers" aria-pressed="${on === 'towers'}" class="${on !== 'towers' && DK.canAny() ? 'can' : ''}">${T.towerTab}</button><button type="button" data-a="path" aria-pressed="${on === 'path'}" class="${on !== 'path' && heroCan() ? 'can' : ''}">${T.heroTab}</button></div>` : `<h2>${T.tech}</h2>`;
    function showHero() {
      const back = via; if (!demo && !live) showStart(); via = back;
      view5 = live ? game.s.cls : who(); heroView = 'path'; store.met = { ...store.met, [view5]: 1 }; const h = build(); if (h.t.length < E.talentsOpen(h)) spotH = [E.heroWay(h) || 'w', h.t.length];
      open(`<div class="tv-top">${tabs('path')}<span class="num tv-gems" title="${T.gems}"></span></div><div class="tv-path"></div><div class="tv-sheet"></div>`); menu.firstChild.classList.add('tv-tech'); heroSheet();
    }
    const pct = q => (q * 100).toLocaleString(store.lang, { maximumFractionDigits: 1 });
    function heroSheet(refocus) {
      const me = view5 || who(), shut = !E.heroOpen(P, me), L5 = lore(me), h = build(me), n = E.heroPts(h), lv = E.heroLevel(h), cost = E.heroCost(h), box2 = $('.tv-path'), top = box2.scrollTop, open = E.talentsOpen(h), stat = !Array.isArray(spotH), way = E.heroWay(h), peak = E.ON.glory && E.heroFull(h), glo = k => (h.glory || {})[k] || 0, wearing = heroView === 'gear';
      box2.style.setProperty('--w', A.colours(way, theme)[0]);
      box2.innerHTML = `${ON.heroes ? `<div class="tv-five" role="group" aria-label="${T.heroPick}">${HEROES.map(id => { const ok = E.heroOpen(P, id); return `<button type="button" data-a="pickhero" data-h="${id}" aria-pressed="${id === me}" aria-label="${hname(id, 1)}${ok ? '' : ', ' + T.heroShut(E.HEROES[id].open)}" class="${ok ? (store.met || {})[id] ? '' : 'can' : 'shut'}"><canvas width="120" height="120"></canvas>${ok ? '' : `<b>${ICON.lock}${E.HEROES[id].open}</b>`}</button>`; }).join('')}</div>` : ''}
        <div class="tv-idol"><canvas width="300" height="300"></canvas><div><strong>${hname(me, 1)}</strong><b>${shut ? T.heroShut(E.HEROES[me].open) : T.heroAt(lv) + (way ? `, ${L5.ways[way]}` : '')}</b>${ON.heroes ? `<p>${L5.role}</p>` : ''}<i>${[0, 1, 2, 3, 4].map(i => `<u class="${n >= E.PATH.max || i < n % 5 ? 'on' : ''}"></u>`).join('')}</i><p>${peak ? T.gloryAt(E.gloryN(h)) : T.heroPts(n, E.PATH.max)}</p>${n ? `${live ? '' : `<button type="button" data-a="unhero">${T.askResetYes}</button>`}` : ''}</div></div>
        <div class="tv-art tv-sub" role="group">${[['path', T.training], ['gear', T.outfit]].map(([v, t]) => `<button type="button" data-a="hview" data-v="${v}" aria-pressed="${heroView === v}">${t}</button>`).join('')}</div>
        ${wearing ? wardrobe(me) : `${ON.heroes ? `<div class="tv-kit" data-kit="${me}">${[...(ON.kits ? ['sun', 'men', 'hit'].map(q => [E.KITS[me][q], ...skill(q, me)]) : []), ['ult_' + me, ...L5.ult]].map(q => `<div class="tv-own">${PIC.power(q[0], theme)}<p><b>${q[1]}</b> ${q[2]}</p></div>`).join('')}</div>` : ''}
        <div class="tv-skills">${Object.keys(E.PATH.stats).map(k => `<button type="button" data-a="skill" data-k="${k}" aria-pressed="${spotH === k}">${PIC.stat(me, k)}<span>${T.stats[k][0]}<b>${h[k]}/${E.PATH.each}${peak ? ` +${glo(k)}` : ''}</b></span></button>`).join('')}</div>
        <div class="tv-perks" role="group" aria-label="${T.perks}"><span></span>${['w', 'g', 'c'].map(w => `<strong style="color:${A.colours(w, theme)[2]}">${L5.ways[w]}</strong>`).join('')}${L5.talents.w.map((_, i) => `<span class="${i < open ? 'on' : ''}">${(i + 1) * E.PATH.talent}</span>${['w', 'g', 'c'].map(w => `<button type="button" data-a="perk" data-w="${w}" data-i="${i}" style="--c:${A.colours(w, theme)[0]}" aria-label="${L5.talents[w][i][0]}" aria-pressed="${!stat && spotH[0] === w && spotH[1] === i}" class="${h.t[i] === w ? 'got' : i === h.t.length && i < open ? 'free' : 'shut'}">${PIC.talent(me, w, i)}</button>`).join('')}`).join('')}</div>`}`;
      box2.querySelectorAll('.tv-five canvas').forEach((q, i) => ink(q, c => face(c, 'hero', HEROES[i])));
      box2.scrollTop = glowH === 1 ? 0 : top; const next = refocus && !stat && box2.querySelector('.free'); if (next) box2.scrollTop = next.offsetTop - box2.clientHeight / 2; // vis figuren ved nytt nivå, eller talentet som venter
      if (wearing) return gearSheet(me, shut, refocus);
      const q = stat ? T.stats[spotH] : L5.talents[spotH[0]][spotH[1]], i = spotH[1], full = stat && !peak && h[spotH] >= E.PATH.each, got = !stat && h.t[i] === spotH[0], free = !shut && !stat && i === h.t.length && i < open;
      const wait = h.t.length < open ? T.pickTalent : '', rule = shut ? T.heroShut(E.HEROES[me].open) : stat ? wait || (peak ? T.gloryRule : T.heroRule) : got || free ? T.talentRule : h.t[i] ? T.taken : T.needPts((i + 1) * E.PATH.talent);
      $('.tv-sheet').innerHTML = `<div class="tv-node" aria-live="polite"><strong>${q[0]}</strong><span>${stat ? peak ? T.gloryAt(glo(spotH)) : T.rank(h[spotH], E.PATH.each) : L5.ways[spotH[0]]}</span><p>${stat ? peak ? `${T.glory[spotH](pct(E.gloryOf(h, spotH)))} → ${T.glory[spotH](pct(E.gloryOf(h, spotH, 1)))}` : h[spotH] && !full ? `${q[1](h[spotH])} → ${q[1](h[spotH] + 1)}` : q[1](Math.max(1, h[spotH])) : q[1]}</p><p class="tv-rule">${rule}${/[.!]$/.test(rule) ? '' : '.'}</p></div>
        <div class="tv-row">${backBtn()}${stat ? `<button type="button" data-a="train" class="go" ${shut || !cost || full || cost > purse(me) ? 'disabled' : ''}>${!cost ? T.heroTop : full ? T.statFull : `${T.buy}<small>${cost} XP</small>`}</button>` : `<button type="button" data-a="talent" class="go" ${free ? '' : 'disabled'}>${got ? T.chosen : free ? T.choosing : T.shut}</button>`}</div>`;
      menu.querySelector('.tv-top .tv-gems').innerHTML = ICON.xp + purse(me) + ' XP'; idolT = 0; idol(0);
      const f = refocus && menu.querySelector('.tv-sheet .go:not(:disabled)'); if (f) f.focus({ preventScroll: true });
    }
    // Utstyret: farge, hatt, noe på ryggen og spor. Bare utseende
    function wardrobe(me) {
      const on = FE.lookOf(P, me); if (!gearAt) gearAt = Object.values(on)[0] || FE.GEAR[0].id;
      return `<div class="tv-wear"><p>${T.outfitText}</p>${FE.SLOTS.map(k => `<h3>${T.slots[k]}</h3><div>${FE.GEAR.filter(q => q.slot === k).map(q => { const own = FE.owns(P, q.id); return `<button type="button" data-a="gear" data-g="${q.id}" aria-pressed="${q.id === gearAt}" class="${own ? 'mine' : ''}${on[k] === q.id ? ' on' : ''}"><canvas width="124" height="124"></canvas>${q[store.lang]}<b>${own ? on[k] === q.id ? ICON.check : '' : q.price && !(q.need && !FE.owns(P, q.need)) ? ICON.medal + q.price : ICON.lock}</b></button>`; }).join('')}</div>`).join('')}</div>`;
    }
    const wonText = w => w.startsWith('b_') ? T.wonOn(T.bonuses[w][0]) : w.startsWith('x_') ? T.wonTrip(SC.tname(w)) : T.wonDay(+w.slice(3));
    function gearSheet(me, shut, refocus) {
      const q = FE.GEAR.find(q => q.id === gearAt), own = FE.owns(P, q.id), on = FE.lookOf(P, me)[q.slot] === q.id, forge = q.need && !FE.owns(P, q.need);
      menu.querySelectorAll('.tv-wear canvas').forEach(c => { const g = FE.GEAR.find(q => q.id === c.parentNode.dataset.g); ink(c, d => { face(d, 'hero', me, { plain: 1, [g.slot]: g.id }); if (g.slot === 'trail') { d.setTransform(2, 0, 0, 2, 0, 0); for (let i = 0; i < 7; i++) A.track(d, g.id, 8 + i * 8, 46 + (i % 2) * 5, .08 + i * .06, i * 7 + 3, 1); } }); });
      $('.tv-sheet').innerHTML = `<div class="tv-node" aria-live="polite"><strong>${q[store.lang]}</strong><span>${T.slots[q.slot]}</span><p>${T.outfitText}</p><p class="tv-rule">${own ? '' : q.won ? wonText(q.won) + '.' : forge ? T.needForge(SC.vname(q.need)) + '.' : P.gems < q.price ? T.bonusNo + '.' : ''}</p></div>
        <div class="tv-row">${backBtn()}${own ? `<button type="button" data-a="wear" class="go">${on ? T.takeOff : T.put}</button>` : `<button type="button" data-a="gearopen" class="go" ${!q.price || forge || P.gems < q.price ? 'disabled' : ''}>${q.price && !forge ? `${T.unlockFor}<small>${ICON.medal} ${q.price}</small>` : T.shut}</button>`}</div>`;
      menu.querySelector('.tv-top .tv-gems').innerHTML = ICON.medal + P.gems; idolT = 0; idol(0);
      const f = refocus && menu.querySelector('.tv-sheet .go:not(:disabled)'); if (f) f.focus({ preventScroll: true });
    }
    // ---------- achievements ----------
    function showFeats() {
      if (!demo) showStart(); if (reward().length) keepProg(); else keep(); const got = FE.LIST.filter(q => FE.has(P, q.id)).length, L = store.lang;
      open(`<div class="tv-top"><h2>${T.ach}</h2><span class="num">${T.achN(got, FE.LIST.length)}</span></div><div class="tv-roll" tabindex="0"><p>${T.achP(FE.points(P), FE.POINTS)}.</p>${FE.GROUPS.map(g => `<h3>${T.achG[g]}</h3>${FE.LIST.filter(q => q.g === g).map(q => { const has = FE.has(P, q.id), n = has ? q.goal : FE.count(P, q); return `<div class="tv-feat${has ? ' got' : ''}">${ICON.star}<strong>${q[L][0]}</strong><b>${ON.path && ON.hero ? `+${q.pts} XP` : q.pts}</b><p>${q[L][1]}</p>${q.goal > 1 && !has ? `<i><u style="width:${n / q.goal * 100}%"></u><span>${T.achN(n.toLocaleString(L), q.goal.toLocaleString(L))}</span></i>` : ''}</div>`; }).join('')}`).join('')}</div><div class="tv-row">${btn('home', T.back)}</div>`);
      menu.firstChild.classList.add('tv-list');
    }
    // ---------- bonusbrett ----------
    function showBonus(at) {
      if (!demo) showStart(); const was = $('.tv-roll') ? $('.tv-roll').scrollTop : 0, L = store.lang;
      open(`<div class="tv-top"><h2>${T.bonus}</h2><span class="num tv-gems" title="${T.gems}">${ICON.medal}${P.gems}</span></div><div class="tv-roll"><p>${T.bonusText}</p>${E.BONUS.filter(m => m.price).map(m => { const own = FE.owns(P, m.id), near = FE.reached(P, m), done = P.done.includes(m.id), q = T.bonuses[m.id], g = FE.gift(m.id);
        return `<div class="tv-odd${own ? '' : ' shut'}"><canvas width="192" height="256" data-m="${m.id}"></canvas><div><strong>${q[0]}</strong><p>${q[1]} ${T.waves_(m.waves)}.${done ? T.cleared : ''}</p><small>${done ? T.gotIt(g[L]) : T.gives(g[L])}</small></div>${own ? `<button type="button" class="go" data-a="odd" data-m="${m.id}">${T.bonusPlay}</button>` : near ? `<button type="button" data-a="oddopen" data-m="${m.id}" ${P.gems < m.price ? 'disabled' : ''}>${T.unlockFor} ${coinOf(m.price)}</button>` : `<button type="button" disabled>${ICON.lock}${T.bonusAt(m.open)}</button>`}</div>`; }).join('')}</div><div class="tv-row">${btn('x-modes', T.back)}</div>`);
      menu.firstChild.classList.add('tv-list'); $('.tv-roll').scrollTop = was;
      menu.querySelectorAll('.tv-odd canvas').forEach(q => { const g = E.create(q.dataset.m, null, theme); ink(q, c => { const k = 192 / (E.COLS * U); c.scale(k, k); A.land(c, g.map, g.onPath, E, 0, 0, theme, {}); if (g.rule === 'dark') { c.fillStyle = 'rgba(8,12,40,.55)'; c.fillRect(0, 0, 999, 999); } }); });
      const f = at && $(`.go[data-m=${at}]`); if (f) f.focus({ preventScroll: true });
    }
    // De beste forsøkene uten slutt ligger i P.runs (Endeløs vakt) og P.ends (brettene), og følger framgangen mellom enhetene
    const logRun = () => { const s = game.s, q = demo ? null : game.lap(); if (q && q.counts && q.w > 0) E.putRun(P, q.m, { id: s.seed, p: q.p, w: q.w, h: s.cls, t: theme, d: Date.now() }); };
    // boardAt er tavlen som vises: 'total', 'b_endless' eller et brett, slik det heter i done
    let boardTab = 'mine', boardAt = 'total', boardBack = 'home', shared = null, knows = false, asking = 0;
    const safe = q => String(q).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
    const num = n => n.toLocaleString(store.lang), boardName = m => { if (m === 'total') return T.boardTotal; if (m === 'b_endless') return T.endlessName; const [id, two] = m.split('#'), i = E.MAPS.findIndex(q => q.id === id); return `${i + 1}. ${N.maps[i]}${two ? `, ${T.rounds[1].toLowerCase()}` : ''}`; };
    function showBoard(tab = boardTab, m = boardAt) {
      if (!demo) showStart(); boardTab = opt.scores ? tab : 'mine'; boardAt = m; const all = boardTab === 'all', total = m === 'total', bests = E.bestEnds(P), sum = bests.reduce((a, r) => a + r.w, 0), day = d => new Date(d).toLocaleDateString(store.lang === 'no' ? 'nb' : 'en', { day: 'numeric', month: 'short' });
      const row = (q, i) => `<li class="${q.me ? 'me' : ''}"><b>${i + 1}</b><strong>${num(total ? q.w : q.p)}</strong><span>${safe(q.n)}<small>${q.say}</small></span></li>`, who2 = q => E.HEROES[q.h] ? hname(q.h, 1) : '', say = q => m === 'b_endless' ? T.boardRow(q.w, who2(q)) : T.boardPast(q.w, who2(q));
      const list = all ? shared && shared.top && shared.top.map(q => ({ ...q, say: total ? T.boardOn(q.c) : say(q) })) : total ? [...bests].sort((a, b) => b.w - a.w).map(r => ({ ...r, n: boardName(r.m), say: T.points(num(r.p)) })) : E.runsOf(P, m).map((q, i) => ({ ...q, me: !i, n: day(q.d), say: say(q) }));
      const ids = ['total', ...(FE.reached(P, E.mapOf('b_endless')) ? ['b_endless'] : []), ...[1, 2].flatMap(r => E.MAPS.map(q => E.keyOf(q.id, r)).filter(k => P.done.includes(k)))]; if (!ids.includes(m)) ids.push(m);
      const ask = all && bests.length && !store.nick, none = total ? T.boardNoneT : m === 'b_endless' ? T.boardNone : T.boardNoneL;
      open(`<div class="tv-top"><h2>${T.boardT}</h2></div><div class="tv-roll" tabindex="0"><label class="tv-pick"><span>${T.boardPick}</span><select>${ids.map(k => `<option value="${k}" ${k === m ? 'selected' : ''}>${boardName(k)}</option>`).join('')}</select></label>${opt.scores ? `<div class="tv-art" role="group">${[['mine', T.boardMine], ['all', T.boardAll]].map(([v, t]) => `<button type="button" data-a="boardtab" data-v="${v}" aria-pressed="${boardTab === v}">${t}</button>`).join('')}</div>` : ''}
        ${m === 'b_endless' ? '' : `<p class="tv-note">${total ? T.boardHowT : T.boardHow}</p>`}${total && !all && sum ? `<p class="tv-sum">${T.boardSum(num(sum))}</p>` : ''}
        ${ask ? `<form class="tv-nick"><label>${T.boardNick}<input name="nick" maxlength="16" autocomplete="nickname" required></label><button class="go">${T.boardSave}</button></form>` : ''}
        ${all && !list ? `<p>${shared === false ? T.boardOff : shared ? T.boardSoon : T.boardWait}</p>` : !list.length ? `<p>${none}</p>` : `<ol class="tv-runs">${list.map(row).join('')}</ol>`}</div><div class="tv-row">${btn(boardBack, T.back)}${m === 'b_endless' && FE.reached(P, E.mapOf('b_endless')) ? `<button type="button" class="go" data-a="odd" data-m="b_endless">${T.bonusPlay}</button>` : ''}</div>`);
      menu.firstChild.classList.add('tv-list');
      const sel2 = $('.tv-pick select'); sel2.addEventListener('change', () => { boardAt = sel2.value; if (boardTab === 'all') fetchBoard(); else showBoard(); const q = $('.tv-pick select'); if (q) q.focus({ preventScroll: true }); });
      const form = $('.tv-nick'); if (form) form.addEventListener('submit', e => { e.preventDefault(); const v = form.nick.value.trim(); if (!v) return; store.nick = v; keep(); fetchBoard(); });
    }
    // Henter tavlen for alle, og sender spillerens beste forsøk som ikke er sendt før. En server som kan alle tavlene, svarer med navnet på tavlen (m).
    // Gjør den ikke det, kjenner den bare Endeløs vakt, og da må ingenting fra de andre brettene sendes, for det ville havnet på feil tavle
    async function getBoard(m) {
      const S = opt.scores, old = E.runsOf(P, 'b_endless')[0], mark = r => r.id + ':' + r.p; let q = null;
      if (!knows) { q = await S.top(m); knows = q.m === m; }
      if (knows) {
        if (!store.nick) return q || S.top(m); if (!P.who) { P.who = [...root.crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); keepProg(); }
        const sent = store.sent || {}, runs = E.bestEnds(P).filter(r => sent[r.m] !== mark(r)); q = await S.send(m, { n: store.nick, who: P.who, runs: runs.map(r => ({ m: r.m, p: r.p, w: r.w, h: r.h, t: r.t, run: r.id })) });
        store.sent = { ...sent, ...Object.fromEntries(runs.map(r => [r.m, mark(r)])) }; keep(); return q;
      }
      if (m !== 'b_endless') return { soon: true };
      if (!old || !store.nick || store.sentRun === mark(old)) return q; q = await S.send('', { n: store.nick, p: old.p, w: old.w, h: old.h, t: old.t, run: old.id }); store.sentRun = mark(old); keep(); return q;
    }
    function fetchBoard() {
      const no = ++asking; shared = null; showBoard('all'); getBoard(boardAt).catch(() => false).then(q => { if (no !== asking) return; shared = q; if (!dead && demo && boardTab === 'all' && $('.tv-pick')) showBoard('all'); });
    }
    // Figuren på skjermen rører seg, og blinker når helten går opp et nivå
    let idolC = 0; const tryOn = () => { const me = view5 || who(), q = heroView === 'gear' && FE.GEAR.find(q => q.id === gearAt); return q ? { ...FE.lookOf(P, me), [q.slot]: q.id } : undefined; };
    function idol(dt) {
      const q = $('.tv-idol canvas'); if (!q) return; idolC += dt; if (idolT > 0 && (idolT -= dt) > 0) return; idolT = solid() ? .07 : .03; glowH = Math.max(0, glowH - idolT * 1.200);
      const c = q.getContext('2d'), rk = rankOf(build(view5 || who()), view5 || who(), tryOn()), k = Math.max(0, 1 - idolC % 2.600 * 2.500), col = A.colours(rk.way, theme); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 300, 300);
      const g = c.createRadialGradient(150, 165, 10, 150, 165, 148); g.addColorStop(0, col[0] + (glowH ? 'ff' : '88')); g.addColorStop(1, col[0] + '00'); c.fillStyle = g; c.fillRect(0, 0, 300, 300);
      if (solid()) { const t = document.createElement('canvas'); t.width = t.height = 300; if (M3.face(t.getContext('2d'), 300, theme, 'hero', rk, idolC, k)) c.drawImage(t, 0, 0); if (rk.gear.trail) { c.setTransform(3, 0, 0, 3, 150, 225); for (let i = 0; i < 8; i++) { const q = (idolC * .8 + i / 8) % 1; A.track(c, rk.gear.trail, -24 + i * 7, i % 3 * 3, q, i * 13 + Math.floor(idolC * .8 + i / 8) * 7, idolC); } c.setTransform(1, 0, 0, 1, 0, 0); } }
      else { { const z = 3.600 - rk.L * .075; c.setTransform(z, 0, 0, z, 122 + rk.L * .8, 190); } if (rk.gear.trail) for (let i = 0; i < 8; i++) { const q = (idolC * .8 + i / 8) % 1; A.track(c, rk.gear.trail, -18 + i * 5.500, 4 + i % 3 * 3, q, i * 13 + Math.floor(idolC * .8 + i / 8) * 7, idolC); } A.hero(c, { x: 0, y: 0, aim: .15, last: idolC - (1 - k) / 3, hp: 1 }, idolC, theme, 0, rk.L, rk.way, rk.cls, rk.gear, DYES); c.setTransform(1, 0, 0, 1, 0, 0); }
      if (glowH > 0) { c.globalAlpha = glowH; c.strokeStyle = '#ffd23f'; c.lineWidth = 12 * glowH; c.beginPath(); c.arc(150, 150, 40 + (1 - glowH) * 105, 0, 6.29); c.stroke(); c.globalAlpha = 1; }
    }
    // Kartet har en halv skjerm luft rundt seg, så rulleposisjonen er lik kameraets avstand fra hjørnet
    function place() { const v = $('.tv-view'); if (!v) return; cam = [0, 1].map(i => Math.max(area[i], Math.min(area[i + 2], cam[i]))); v.scrollLeft = (cam[0] - area[0]) * G; v.scrollTop = (cam[1] - area[1]) * G; }
    // Tastaturet kan ha rullet vinduet, så kameraet leses av før en bevegelse starter
    function look() { cancelAnimationFrame(fly); const v = $('.tv-view'), x = v.scrollLeft / G + area[0], y = v.scrollTop / G + area[1]; if (Math.abs(x - cam[0]) * G > 2 || Math.abs(y - cam[1]) * G > 2) cam = [x, y]; }
    const fit = () => { const v = $('.tv-view'); return Math.max(8, Math.min(NEAR, v.clientWidth / (area[2] - area[0] + 1.300), (v.clientHeight - 100) / (area[3] - area[1] + 1.700))); };
    // Setter forstørrelsen. Punktet (px, py) regnet fra midten av vinduet blir stående i ro.
    function lens(g, px = 0, py = 0) {
      const el = $('.tv-tree'), was = G; G = Math.max(fit() * .9, Math.min(150, g)); cam = [cam[0] + px / was - px / G, cam[1] + py / was - py / G];
      el.style.setProperty('--g', G + 'px'); el.classList.toggle('far', G < 56); el.classList.toggle('tiny', G < 30); el.classList.toggle('named', G >= 74); place();
      const out = G > fit() * 1.200, b = $('.tv-zoom'); if (b.dataset.out === String(out)) return; b.dataset.out = out;
      b.setAttribute('aria-label', out ? T.overview : T.zoomIn); b.title = out ? T.overview : T.zoomIn; b.innerHTML = `<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15.500 15.500L22 22M7 10h6${out ? '' : 'M10 7v6'}"/></svg>`;
    }
    // Glir mykt til en plass og en forstørrelse
    function glide(g, to) {
      look(); const g0 = G, c0 = cam, t0 = performance.now(); if (calm) { cam = to; lens(g); return; }
      const step = now => { if (dead || !$('.tv-view')) return; const k = Math.min(1, Math.max(0, now - t0) / 260), e = 1 - (1 - k) ** 3; cam = [0, 1].map(i => c0[i] + (to[i] - c0[i]) * e); lens(g0 * (g / g0) ** e); if (k < 1) fly = requestAnimationFrame(step); };
      fly = requestAnimationFrame(step);
    }
    function zoom() { if (G > fit() * 1.200) glide(fit(), [(area[0] + area[2]) / 2, (area[1] + area[3]) / 2 + 10 / fit()]); else glide(NEAR, spot(node)); }
    // Én finger eller mus drar, to fingre zoomer, hjulet zoomer mot pekeren
    function gestures(view) {
      const down = new Map(); let moved = false, vx = 0, vy = 0, at = 0;
      const mid = () => { const q = [...down.values()], r = view.getBoundingClientRect(); return { x: q.reduce((a, p) => a + p.x, 0) / q.length - r.left - r.width / 2, y: q.reduce((a, p) => a + p.y, 0) / q.length - r.top - r.height / 2, d: q.length > 1 ? Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) : 0 }; };
      view.addEventListener('pointerdown', e => { if (e.button || down.size > 1) return; if (e.isPrimary) down.clear(); look(); vx = vy = 0; down.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY }); moved = down.size > 1; });
      view.addEventListener('pointermove', e => {
        const p = down.get(e.pointerId); if (!p) return; if (!(e.buttons & 1)) { down.delete(e.pointerId); return; }
        if (!moved && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < (e.pointerType === 'mouse' ? 5 : 9)) return;
        if (!moved) { moved = true; if (e.pointerType === 'mouse') view.setPointerCapture(e.pointerId); }
        const a = mid(); p.x = e.clientX; p.y = e.clientY; const b = mid(), dt = Math.max(1, e.timeStamp - at); at = e.timeStamp;
        cam = [cam[0] - (b.x - a.x) / G, cam[1] - (b.y - a.y) / G];
        if (a.d) { vx = vy = 0; lens(G * Math.max(b.d, 20) / Math.max(a.d, 20), b.x, b.y); }
        else { const k = dt > 80 ? 1 : .4; vx += ((b.x - a.x) / dt - vx) * k; vy += ((b.y - a.y) / dt - vy) * k; place(); }
      });
      const up = e => {
        if (!down.delete(e.pointerId) || down.size || !moved || calm || e.type !== 'pointerup' || e.timeStamp - at > 60 || Math.hypot(vx, vy) < .15) return;
        let t = performance.now(); // slipper man i fart, glir treet litt videre
        const step = now => { if (dead || !view.isConnected) return; const dt = Math.min(40, Math.max(0, now - t)); t = now; cam = [cam[0] - vx * dt / G, cam[1] - vy * dt / G]; const f = Math.exp(-dt / 260); vx *= f; vy *= f; place(); if (Math.hypot(vx, vy) > .02) fly = requestAnimationFrame(step); };
        fly = requestAnimationFrame(step);
      };
      view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
      view.addEventListener('click', e => { if (moved && e.detail) { e.stopPropagation(); moved = false; } }, true);
      view.addEventListener('wheel', e => { e.preventDefault(); look(); const r = view.getBoundingClientRect(); lens(G * Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * (e.ctrlKey ? .01 : .0018)), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }, { passive: false });
    }
    // Tegner treet på nytt. Svarer true når nye noder har dukket opp.
    function tree() {
      const el = $('.tv-tree'), vis = {}, before = shown; for (const id in E.TECH) if (seen(id)) vis[id] = seen(id);
      const boxes = {}; for (const id in E.TECH) { const n = E.TECH[id], [x, y] = spot(id), b = boxes[n.g] = boxes[n.g] || [x, y, x, y, null]; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); if (n.gate) b[4] = id; }
      const zones = Object.entries(boxes).filter(([, b]) => b[4] && vis[b[4]] === 2);
      // Gruppene som ligger rett utenfor en åpen gruppe, vises som tomme rammer, så det synes at treet er større
      const open = g => Object.values(E.TECH).some(n => n.g === g && n.gate) ? rank(boxes[g][4]) : rank('camp'), veiled = Object.entries(boxes).filter(([, b]) => b[4] && vis[b[4]] !== 2 && needs(b[4]).some(q => open(E.TECH[E.needOf(q)[0]].g)));
      area = [0, 0, 0, 0]; const add = (x, y, z, w) => { area = [Math.min(area[0], x), Math.min(area[1], y), Math.max(area[2], z), Math.max(area[3], w)]; };
      for (const id in vis) add(...spot(id), ...spot(id)); for (const [, b] of [...zones, ...veiled]) add(b[0], b[1], b[2], b[3]);
      const [ax, ay] = area, at = (x, y) => `left:calc(var(--g)*${+(x - ax).toFixed(2)});top:calc(var(--g)*${+(y - ay).toFixed(2)})`, fresh = id => before && !before[id] ? ' new' : '';
      const links = Object.keys(vis).flatMap(id => needs(id).map(q => [id, ...E.needOf(q)])).filter(q => vis[q[1]]);
      el.style.setProperty('--w', area[2] - ax); el.style.setProperty('--h', area[3] - ay);
      $('.tv-count').textContent = T.treeN(E.treeHas(P.tech), E.treeSize);
      el.innerHTML = `<div class="tv-org">${veiled.map(([g, b]) => `<div class="tv-zone veil" style="${at(b[0] - .5, b[1] - .720)};width:calc(var(--g)*${b[2] - b[0] + 1});height:calc(var(--g)*${b[3] - b[1] + 1.220});--c:${TINT[g]}">${vis[b[4]] ? '' : '<b>?</b>'}</div>`).join('')}${zones.map(([g, b]) => `<div class="tv-zone${rank(b[4]) ? ' on' : ''}" style="${at(b[0] - .5, b[1] - .720)};width:calc(var(--g)*${b[2] - b[0] + 1});height:calc(var(--g)*${b[3] - b[1] + 1.220});--c:${TINT[g]}"><span>${rank(b[4]) ? '' : ICON.lock}${groupName(g)}</span></div>`).join('')}
        <svg class="tv-links" viewBox="0 0 ${area[2] - ax || 1} ${area[3] - ay || 1}" aria-hidden="true">${links.map(([id, p, full]) => { const [a, b] = spot(p), [d, e] = spot(id); return `<line x1="${a - ax}" y1="${b - ay}" x2="${d - ax}" y2="${e - ay}" class="${E.techMet(P.tech, full ? p + '!' : p) ? 'on' : full ? 'full' : ''}"/>`; }).join('')}</svg>
        ${links.filter(([id, p, full]) => full && size(p) > 1 && vis[id] === 2 && !E.techMet(P.tech, p + '!')).map(([id, p]) => { const [a, b] = spot(p), [d, e] = spot(id); return `<b class="tv-max" style="${at((a + d) / 2, (b + e) / 2)}">MAX</b>`; }).join('')}
        ${Object.keys(vis).map(id => { const n = E.TECH[id], h = rank(id), can = E.techOpen(P.tech, id), c = E.techCost(P.tech, id), head = `style="${at(...spot(id))};--c:${TINT[n.g]}" type="button" data-a="node" data-n="${id}"`;
          if (vis[id] === 1) return `<button ${head} class="q${n.all ? ' deep' : ''}${fresh(id)}" aria-label="${T.secret}">?</button>`;
          return `<button ${head} aria-label="${techName(id)}, ${T.rank(h, size(id))}" class="${h === size(id) ? 'full' : h ? 'some' : can ? 'open' : 'shut'}${size(id) === 1 ? ' one' : ''}${n.gate || id === 'camp' ? ' gate' : ''}${n.all ? ' crown' : ''}${can && c && c <= P.gems ? ' can' : ''}${fresh(id)}">${n.tower ? `<s data-f="${n.tower}"></s>` : `<svg viewBox="0 0 24 24">${glyphOf(id)}</svg>`}<em aria-hidden="true">${n.tower === id ? N.t[id] : words(id)[0]}</em><i>${n.cost.map((_, k) => `<u class="${k < h ? 'on' : ''}"></u>`).join('')}</i></button>`; }).join('')}</div>`;
      el.querySelectorAll('[data-f]').forEach(s => { const t = s.dataset.f; s.replaceWith(figs[t] = figs[t] || pic(t)); });
      if (cam) place(); // kartet kan ha vokst mot venstre eller opp
      shown = vis; return !!before && Object.keys(vis).some(id => before[id] !== vis[id]);
    }
    // Feltet under treet: hva noden gjør, hva den åpner og hva den koster
    function sheet() {
      const n = E.TECH[node], have = rank(node), max = size(node), c = E.techCost(P.tech, node), free = E.techOpen(P.tech, node), secret = seen(node) < 2;
      const says = q => n.tower === node ? R[node].d : words(node)[1](q, N), kids = Object.values(E.TECH).flatMap(k => k.need || []).map(E.needOf).filter(q => q[0] === node), full = kids.some(q => q[1]), one = kids.some(q => !q[1]);
      const miss = needs(node).filter(q => !E.techMet(P.tech, q)).map(E.needOf), name = q => q[1] && size(q[0]) > 1 ? T.full(techName(q[0])) : techName(q[0]);
      const rule = n.all && !free ? T.crownNeed(E.treeHas(P.tech), E.treeSize) : !free ? T.needs((miss.length > 1 ? miss.map(name).join(T.and) : name(miss[0]))) + '.' : renamed ? T.nowMedals : refunded ? T.moved(refunded) : node === 'camp' && !have ? T.techHint : have === max ? '' : n.gate && !have ? T.opens(groupName(n.g)) : max === 1 ? (kids.length ? T.grow1 : '') : full && one && !have ? T.growBoth : full ? T.growMax : one && !have ? T.grow1 : '';
      const again = document.activeElement && document.activeElement.dataset.a === 'buy';
      $('.tv-sheet').innerHTML = `<div class="tv-node" aria-live="polite"><strong>${secret ? T.secret : n.tower === node && !have ? T.unlock(techName(node)) : techName(node)}</strong>${secret ? '' : `<span>${T.rank(have, max)}</span><p>${have && c ? `${says(have)} → ${says(have + 1)}` : says(Math.max(1, have))}</p>`}<p class="tv-rule">${rule}</p></div>
        <div class="tv-row">${backBtn()}<button type="button" data-a="buy" class="go" ${!c || !free || c > P.gems ? 'disabled' : ''}>${!c ? T.owned : !free ? T.shut : `${T.buy}<small>${ICON.medal} ${c}</small>`}</button></div>`;
      if (again) { const f = menu.querySelector('[data-a=buy]'); if (!f.disabled) f.focus({ preventScroll: true }); }
      menu.querySelector('.tv-top .tv-gems').innerHTML = ICON.medal + P.gems; $('.tv-back').hidden = live || !E.techSpent(P.tech);
      menu.querySelectorAll('.tv-tree button').forEach(b => b.setAttribute('aria-pressed', b.dataset.n === node));
    }
    const showPause = () => open(`<h2>${T.pause}</h2>${btn('play', T.play, 'go')}<button ${game.s.kid || game.mode === 'daily' || game.mode === 'test' ? 'hidden' : ''} type="button" data-a="uptech" class="tv-up ${canBuy() || heroCan() ? 'can' : ''}">${T.tech} ${coinOf(P.gems)}</button><div class="tv-row">${btn('sound', soundText())}${btn('music', musicText())}</div><div class="tv-row">${btn('auto', autoText())}${btn('fx', fxText())}</div><div class="tv-row">${btn('again', T.again)}${btn('menu', T.menu)}</div>`);
    function finish(won) {
      if (game.mode) { hold = false; const s = game.s; SC.finish(won); if (opt.onEnd) opt.onEnd({ theme, map: s.map, mode: s.mode, wave: s.wave, won, kills: s.kills, stars: 0 }); return; }
      hold = false; const s = game.s, wave = s.tech ? s.paid : won ? s.wave : s.wave - 1, i = E.MAPS.findIndex(m => m.id === s.map), name = mapName(theme, s.map), K = pk(s.map, s.round), odd = E.isBonus(s.map), first = !E.roundOpen(P), isNew = !P.done.includes(K); let gems = s.gems || 0;
      if (won && s.tech && !P.done.includes(K)) { P.done.push(K); const g = odd ? 0 : E.firstWin(s.map, s.round); if (g) bank(g); gems += g; if (!odd && E.MAPS[i + 1]) store.level = E.MAPS[i + 1].id; }
      const extra = [], stars = won && !odd ? game.stars() : 0, was = (P.stars || {})[K] || 0;
      if (won && s.tech && ON.stars && stars > was) { const g = E.starXp(s.map, s.round) * (stars - Math.max(1, was)); P.stars = { ...P.stars, [K]: stars }; if (g) { bank(g); gems += g; extra.push(T.starXp(g)); } }
      if (won && s.tech) for (const c of s.ch) { const had = (P.ch || {})[K] || []; if (had.includes(c)) continue; const g = E.challengeXp(s.map, c, s.round); P.ch = { ...P.ch, [K]: [...had, c] }; bank(g); gems += g; extra.push(T.chWon(T.chs[c], g)); }
      if (won && s.tech && ON.stars && ON.path && ON.hero) { const h5 = P.hstars[s.cls] || {}, had = h5[K] || 0; if (stars > had) { P.hstars = { ...P.hstars, [s.cls]: { ...h5, [K]: stars } }; bankHero(E.starXp(s.map, s.round) * (stars - had)); } }
      if (won && odd && isNew && s.tech) { const g = FE.gift(s.map); if (g) { FE.take(P, g.id); extra.push(T.gearNew(g[store.lang])); } }
      if (won && s.tech && s.diff === 'hard') P.hard = { ...P.hard, [K]: 1 };
      extra.push(...newFeats());
      if (first && E.roundOpen(P)) extra.push(T.roundOpen); if (s.kid) extra.length = 0; if (ON.path && ON.hero && s.hgems) { extra.unshift(T.heroXpT(s.hgems)); s.hgems = 0; }
      const spots = E.openTo(P) + 1; if (won && isNew && !odd && ON.heroes && !s.kid) for (const id of HEROES) if (E.HEROES[id].open === spots) extra.push(T.newHero(hname(id, 1)));
      if (won && isNew && !odd && s.round !== 2) { if (!s.kid) extra.push(...SC.opened(spots)); for (const t in E.MORE) if (E.MORE[t].open === i + 1 && !s.kid) extra.push(T.newTower(N.t[t])); }
      if (won && s.kid) P.kids = { ...P.kids, [K]: Math.max((P.kids || {})[K] || 0, game.stars(true)) };
      const lap = game.lap(), run = game.rule === 'endless' && lap, past = lap && !run ? lap : null; if (lap) { logRun(); const l = E.runsOf(P, lap.m), at = l.findIndex(r => r.id === s.seed); if (past) extra.unshift(past.w > 0 ? T.pastText(past.w, l[0] && at > 0 && l[0].w) : T.pastNone); else if (at >= 0) extra.unshift(T.place(at + 1)); if (past && !past.counts) extra.push(T.pastEasy); }
      s.gems = 0; store.game = null; keepProg(); snd(won ? 'win' : 'lose');
      const more = won && s.tech && !odd && E.MAPS[i + 1] && (s.round !== 2 || E.roundOpen(P));
      open(`<div class="tv-fin"><div class="tv-say2">${won && ON.stars && !odd ? starRow(s.kid ? game.stars(true) : stars) : ''}<h2>${won ? N.won : N.lost}</h2>${lap ? `<p class="tv-score num">${T.points(num(lap.p))}</p>` : ''}<p>${won ? T.wonText(game.last, name, s.lives) : T.lostText(wave, name)}${s.rec && wave ? T.record : ''}</p>
        ${s.diff && !s.kid ? `<p>${T.diffT}: ${T.diffs[s.diff]}</p>` : ''}${past ? `<p class="tv-free">${T.pastFree}</p>` : s.tech && !odd ? `<p class="tv-earn">${ICON.medal}${T.earned(gems)}</p>` : ''}${odd ? `<p class="tv-free">${run ? T.end.after : T.bonusNote}</p>` : ''}${extra.map(q => `<p>${q}</p>`).join('')}
        ${ON.info && !s.kid ? report(won) : ''}${!won && !s.kid && s.tech && s.deck && !game.mode && DK.choose() ? `<button type="button" data-a="d-deck" data-m="${s.map}">${T.swap}</button>` : ''}${!won && !s.kid && s.tech && game.rule !== 'solo' ? advice() : ''}</div><div class="tv-foot">
        ${more ? btn('next', T.nextLv, 'go') : run ? btn('again', T.retry, 'go') : odd ? btn('bonus', T.bonus, 'go') : won ? btn('endless', T.endless, 'go') : btn('again', T.retry, 'go')}
        <div class="tv-row">${s.kid ? '' : `<button type="button" data-a="tech" class="${canBuy() || heroCan() ? 'can' : ''}">${T.tech} ${coinOf(P.gems)}</button>`}${btn('menu', T.menu)}</div>
        ${run ? `<div class="tv-row">${btn('board', T.boardT)}${btn('home', T.end.toMap + ' ' + (nextLevel() + 1))}</div>` : won || odd ? `<div class="tv-row">${btn('again', T.again)}${more ? btn('endless', T.endless) : ''}</div>` : past && !s.kid ? `<div class="tv-row"><button type="button" data-a="board" data-m="${past.m}">${T.boardT}</button>${btn('home', T.end.toMap + ' ' + (nextLevel() + 1))}</div>` : ''}${won && !odd && s.tech ? `<p class="tv-note">${T.pastHint}</p>` : ''}</div></div>`);
      if (opt.onEnd) opt.onEnd({ theme, map: s.map, wave, won, kills: s.kills, stars });
    }
    const newFeats = () => { const l = ON.feats ? [...feats, ...reward()].map(featText) : []; feats = []; return l; };
    // Etter et tap: den noden spilleren har råd til som hjelper mest mot det som slapp gjennom
    function advice() {
      const s = game.s, cost = t => E.FOES[t].hurt * s.leaks[t], foe = Object.keys(s.leaks).sort((a, b) => cost(b) - cost(a))[0], good = E.GOOD[foe] || [], used = new Set(s.towers.map(t => t.type));
      const own = t => E.towerOpen(P, t), worth = id => { const n = E.nodeOf(id), t = n.of || n.tower; return t ? (good.includes(t) ? id === t ? 5 : own(t) ? 4 : 0 : used.has(t) ? 1 : 0) : n.g === 'attack' ? 3 : id === 'crack' && s.leaks.berg ? 3.5 : n.g === 'economy' || n.g === 'defence' ? 1.5 : 1; };
      const id = [...Object.keys(E.TECH), ...Object.keys(E.EXTRA).filter(id => s.deck && s.deck.includes(E.EXTRA[id].of))].filter(id => { const c = E.techCost(P.tech, id); return c && c <= P.gems && E.techOpen(P.tech, id) && (E.EXTRA[id] || seen(id) === 2); }).sort((a, b) => worth(b) - worth(a) || E.techCost(P.tech, a) - E.techCost(P.tech, b))[0];
      return id ? `<button type="button" class="tv-advice" data-a="advice" data-n="${id}"><span>${id === 'camp' ? T.begin : T.helps}</span><b>${techName(id)}</b></button>` : '';
    }
    // Hva som slapp gjennom, et tips mot det verste, og hvem som gjorde skaden
    function report(won) {
      const s = game.s, cost = t => E.FOES[t].hurt * s.leaks[t], got = Object.keys(s.leaks).sort((a, b) => cost(b) - cost(a)), by = Object.entries(s.by).filter(q => q[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 4), top = by.length && by[0][1], sum = Object.values(s.by).reduce((a, b) => a + b, 0);
      const src = q => N.t[q] || (q === 'hero' ? hname(s.cls, 1) : skill(q)[0]), many = t => t === 'konge' && s.leaks[t] === 1 ? title((E.MOOD[game.tune] || {}).boss) : `${s.leaks[t]} ${N.f[t][s.leaks[t] > 1 ? 1 : 0]}`;
      // Tipset nevner bare tårn spilleren har. Står det igjen gull som kunne vært brukt, sier vi det først
      const hint5 = f => { const q = T.foe[f], good = E.GOOD[f], have = good.filter(t => game.owned(t)).slice(0, 3), about = f === 'smaa' ? '' : q[0] + ' '; return about + (good.slice(0, 2).every(t => game.owned(t)) ? q[1](N) : have.length ? T.tipOwn(have.map(t => N.t[t]).join(T.and)) : T.tipShut(N.t[good[0]])); };
      const spare = !won && game.rule !== 'solo' && s.gold >= 150 && (s.towers.some(t => game.upCost(t) && game.upCost(t) <= s.gold) || s.towers.length < 8);
      return `<div class="tv-report">${spare ? `<p class="tv-spare">${T.unspent(s.gold)}</p>` : ''}${!won && got.length ? `<p><strong>${T.leaks}:</strong> ${got.slice(0, 4).map(many).join(', ')}</p><p><strong>${T.tip}:</strong> ${hint5(got[0])}</p>` : ''}${by.length ? `<p><strong>${T.dealt}</strong></p>${by.map(([q, n]) => `<div class="tv-bar"><span>${src(q)}</span><i style="width:${Math.max(2, n / top * 100)}%"></i><b>${Math.round(n / sum * 100)} %</b></div>`).join('')}` : ''}</div>`;
    }

    // ---------- framgang på nett ----------
    const fault = e => T.errs[e && e.code] || T.errAny, say = t => { const q = $('.tv-say'); if (q) q.textContent = t; };
    let greeted = false;
    // Kontovinduet kommer når spilleren har noe å ta vare på: én gang etter to slåtte brett. Den som var innlogget før og er falt ut, får det med en gang.
    const greet = () => { if (!acc || !acc.on || acc.player || !(acc.known || P.done.length >= 2 && !store.hi)) return; store.hi = 1; keep(); showWelcome(); };
    // Første gang: logg inn med Google, spill som gjest og få en kode, eller skriv inn en kode
    function showWelcome(text = '') { open(`<h2>${T.hiT}</h2><p>${T.hi}${P.earned ? ' ' + T.hiHas : ''}</p>${acc.google ? btn('acc-google', T.withGoogle, 'go') : ''}${btn('acc-guest', T.asGuest, acc.google ? '' : 'go')}<div class="tv-row">${btn('acc-type', T.haveCode)}${btn('home', T.later)}</div><p class="tv-say" role="status">${text}</p>`, false); }
    function showCode() { open(`<h2>${T.codeT}</h2><output class="tv-code">${acc.code}</output><p>${T.codeText}</p><div class="tv-row">${btn('acc-copy', T.copy)}${btn('home', T.codeOk, 'go')}</div>`); }
    function typeCode() { open(`<h2>${T.typeCode}</h2><input class="tv-code" aria-label="${T.typeCode}" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX"><p class="tv-say" role="status"></p><div class="tv-row">${btn('acc-back', T.back)}${btn('acc-login', T.logIn, 'go')}</div>`); const q = $('input.tv-code'); q.focus(); q.addEventListener('keydown', e => { if (e.key === 'Enter') $('[data-a=acc-login]').click(); }); }
    function showAccount(text = '') {
      if (!acc.player) return showWelcome(text);
      open(`<h2>${T.acc}</h2><p>${acc.player.google ? T.isGoogle : T.isGuest} ${acc.saved ? T.saved : T.unsaved}</p>${acc.code ? btn('acc-code', T.showCode) : btn('acc-renew', T.makeCode)}${acc.google && !acc.player.google ? btn('acc-google', T.linkGoogle) : ''}<div class="tv-row">${btn('acc-out', T.logOut)}${btn('acc-wipe', T.wipe)}</div><p class="tv-say" role="status">${text}</p>${btn('home', T.done, 'go')}`, false);
    }
    // Venter på serveren med låste knapper. Går det galt, står feilen på skjermen man var på.
    async function wait(b, work, then) { const all = [...menu.querySelectorAll('button')], card = menu.firstChild; all.forEach(q => { q.disabled = true; }); say(T.wait); try { await work(); if (!dead && menu.firstChild === card) then(); } catch (e) { if (menu.firstChild === card) { all.forEach(q => { q.disabled = false; }); say(fault(e)); } } }
    function account(a, b) {
      if (a === 'show') showAccount();
      else if (a === 'back') acc.player ? showAccount() : showWelcome();
      else if (a === 'type') typeCode();
      else if (a === 'code') showCode();
      else if (a === 'copy') { const done = () => { b.textContent = T.copied; }; const pick = () => { const r = document.createRange(); r.selectNodeContents($('.tv-code')); const s = root.getSelection(); s.removeAllRanges(); s.addRange(r); }; if (root.navigator.clipboard) root.navigator.clipboard.writeText(acc.code).then(done, pick); else pick(); }
      else if (a === 'guest') wait(b, () => acc.guest(), showCode);
      else if (a === 'login') { const q = $('input.tv-code').value.trim(); if (q) wait(b, () => acc.login(q), showStart); }
      else if (a === 'google') wait(b, () => { save(); return acc.googleStart(); }, () => {});
      else if (a === 'renew') { const make = () => { showAccount(); wait(b, () => acc.newCode(), showCode); }; if (acc.player.code) ask(T.renewT, T.renew, T.renewYes, make, showAccount); else make(); }
      else if (a === 'out') ask(T.logOutT, `${T.logOutText}${acc.player.google ? '' : ' ' + (acc.code ? T.logOutCode(acc.code) : T.logOutNoCode)}`, T.logOut, () => { showAccount(); wait(b, () => acc.logout(), showWelcome); }, showAccount);
      else if (a === 'wipe') ask(T.wipeT, T.wipeText, T.wipeYes, () => { showAccount(); wait(b, () => acc.remove(), showWelcome); }, showAccount);
    }
    const blank = () => ({ gems: 0, earned: 0, tech: {}, best: {}, done: [], at: 0, tree: 2, reach: E.MAPS[0].id });

    // ---------- spillflyt ----------
    function begin(g, isDemo) { game = g; demo = isDemo; fx = []; picked = sel = ghost = arm = foeId = null; hold = false; idle = 0; tipped = false; told = {}; fresh = null; if (!ON.cards) game.s.offer = null; autoT = 0; hudKey = ''; toastEl.classList.remove('on'); before = new Map(); corpses = []; slow = 0; feel = new Map(); splats = []; steps = new Map(); prints = []; feats = []; stock(); hud(true); }
    const diff = () => E.DIFF[store.diff] && store.diff !== 'kid' ? store.diff : 'normal';
    // Starter en runde i en av de andre spillmodusene. o er valgene til E.create, se modes.js
    function launch(o) { dress(store.theme); const cls = o.cls || who(); begin(E.create(o.map || null, null, theme, o.tech || P.tech, { hero: ON.path ? build(cls) : null, ...(o.mode === 'test' ? {} : { deck: E.deckOf(P, o.plan && o.plan.mood), slots: DK.slots() }), ...o, cls }), false); if (o.mode !== 'test') store.game = null; keep(); close(); resize(); }
    function start(id, ch = [], rd = round(), level = diff()) { if (!E.isBonus(id)) store.round = rd; dress(theme); const kid = DK.kid() && !E.isBonus(id) && DK.kidSet(id); begin(E.create(id, null, theme, kid ? kid.tech : P.tech, { ch, diff: level, round: rd, hero: ON.path ? build() : null, cls: who(), deck: DK.deck(id), slots: DK.slots(), ...kid }), false); store.game = null; keep(); close(); resize(); if (ON.hero && !(P.seen || {}).hero) { P.seen = { ...P.seen, hero: 1 }; keep(); toast(T.heroHint(hname()), 6); } }
    // Temaet er bare utseende, så et lagret spill fortsetter i temaet som er valgt nå
    function resume(d) { try { dress(store.theme); begin(E.create(d.map, { ...d, theme }), false); close(); resize(); if (game.s.offer) showCards(); } catch (e) { store.game = null; showStart(); } }
    function save() { if (!demo && !game.s.over && game.mode !== 'test') { store.game = game.save(); keep(); } }
    function frame(ts) {
      if (dead) return; raf = requestAnimationFrame(frame);
      const raw = last ? ts - last : 0, dt = Math.min(.05, raw / 1000); last = ts;
      // Klarer ikke enheten 3D-stilen i god fart, blir bildet litt grovere og til slutt skyggene enklere
      if (raw && raw < 400 && !paused) { pace += raw; if (++paceN >= 50) { if (pace / paceN > 27 && !tired && ON.alive && store.fx !== 'simple') tired = true; else if (pace / paceN > 27 && sharp > .45 && solid()) { sharp *= .8; if (sharp < .6) M3.lighten(); paint(); } pace = paceN = 0; } }
      if (!calm) idol(dt); SC.tick(dt); mood5();
      // Små 3D-bilder lages på samme lerret som brettet. Står spillet stille bak et vindu man ser gjennom, tegnes brettet på nytt
      if (paused || demo && calm) { if (game && M3 && M3.used && !menu.querySelector('.tv-list')) draw(0); return; }
      if (slow > 0) slow -= dt; if (!hold) for (let i = 0; i < (demo ? 1 : speed); i++) game.advance(slow > 0 ? dt * .3 : dt);
      if (game.mode === 'test') { game.s.lives = 99; game.s.gold = Math.max(game.s.gold, 9999); } tally(dt);
      if (demo && !game.s.busy) { game.s.wave = 9; game.startWave(); } if (demo) game.s.lives = 20;
      if (auto && !demo && !hold && !game.s.offer && !game.s.busy && game.s.wave && !game.s.over && (autoT -= dt) <= 0) game.startWave();
      // Står spilleren og ser på i 1× lenge mens en bølge går, kommer et tips om fart. Høyst én gang per forsøk, og aldri igjen etter to nei.
      if (!demo && !hold && speed === 1 && game.s.busy && !tipped && (store.slowOk || 0) < 2 && (idle += dt) > 25) { tipped = true; $('.tv-fast').hidden = false; }
      if (toastT > 0 && (toastT -= dt) <= 0) toastEl.classList.remove('on');
      react(); praise(dt); hud(); watch(); draw(dt);
      if ((saveT += dt) > 3) { saveT = 0; save(); }
    }
    const cell = e => { const r = cv.getBoundingClientRect(); const x = (e.clientX - r.left - ox) / scale / U, y = (e.clientY - r.top - oy) / scale / U; return { x: Math.floor(x), y: Math.floor(y), fx: x - .5, fy: y - .5 }; };
    cv.addEventListener('pointerdown', e => { wake(); toastT = 0; toastEl.classList.remove('on'); if (picked || arm) { cv.setPointerCapture(e.pointerId); ghost = cell(e); } });
    cv.addEventListener('pointermove', e => { if ((picked || arm) && (ghost || e.pointerType === 'mouse')) ghost = cell(e); });
    cv.addEventListener('pointercancel', () => { ghost = null; });
    cv.addEventListener('pointerup', e => {
      const q = cell(e), t = game.towerAt(q.x, q.y);
      // Fienden nærmest fingeren. Figurene er høyere enn ruta de står i, så vi måler litt over føttene.
      const near = !picked && !arm && !t && (ON.info || ON.hero) ? game.s.foes.map(f => [Math.hypot(f.x - q.fx, f.y - (f.type === 'konge' ? .6 : f.type === 'ravn' && solid() ? .8 : .2) - q.fy), f]).filter(p => p[0] < (p[1].type === 'konge' ? .95 : p[1].type === 'lege' ? 1 : .65) && p[1].y > -.5).map(([d, f]) => [d - (f.type === 'lege' || f.boss === 'heal' ? .6 : 0), f]).sort((a, b) => a[0] - b[0])[0] : null; // helbredere ligger ofte midt i flokken, så de velges først
      if (arm) { const k = game.kit[arm]; if (game.power(arm, q.fx, q.fy)) arm = null; else toast(T.miss[k === 'portal' || k === 'curse' ? 'group' : E.POWERS[k].aim]); }
      else if (picked && game.build(picked, q.x, q.y)) { picked = null; }
      else if (t) { picked = null; sel = sel === t.id ? null : t.id; }
      else if (near) { const f = near[1]; sel = null; foeId = f.id; if (game.chase(f.id)) fx.push({ t: 'r', x: f.x * U + U / 2, y: f.y * U + U / 2, r: 26, col: '#ffd23f', life: .4, max: .4 }); }
      else if (picked) toast(ON.dig && ON.hero && game.block(q.x, q.y) ? T.digFirst : T.noBuild, 3); else if (sel) sel = null;
      else if (game.dig(q.x, q.y)) { foeId = null; if (!game.s.busy) toast(T.digWait); }
      else { foeId = null; if (game.moveHero(q.fx, q.fy)) fx.push({ t: 'r', x: game.s.hero.tx * U + U / 2, y: game.s.hero.ty * U + U / 2, r: 22, col: '#ffd23f', life: .4, max: .4 }); }
      ghost = null; hud();
    });
    const onKey = e => {
      if (demo || !box.isConnected || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'Escape' || e.key === 'p') { if (picked || sel || arm) { picked = sel = arm = ghost = null; hud(); } else if (menu.hidden) { if (e.key === 'p') act('pause'); else showPause(); } else if (live) toGame(); else if (!game.s.over && !menu.querySelector('.tv-cards')) act('play'); return; }
      if (!menu.hidden) return;
      const q = shop.querySelectorAll('[data-t]')[+e.key - 1], n = q && q.dataset.t;
      if (n) { if (game.unlocked(n) && game.s.gold >= game.price(n)) setPick(n); }
      else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); act('go'); }
    };
    const onHide = () => { if (SO) SO.sleep(document.hidden); if (document.hidden) hidAt = performance.now(); else back(); if (document.hidden && !demo && !game.s.over) { save(); if (menu.hidden) showPause(); } };
    box.addEventListener('pointerdown', () => { idle = 0; }, true); box.addEventListener('keydown', () => { idle = 0; }, true);
    document.addEventListener('keydown', onKey); document.addEventListener('visibilitychange', onHide); root.addEventListener('pageshow', back); box.addEventListener('contextrestored', later, true);
    const ro = new ResizeObserver(resize); ro.observe(box); ro.observe(stage);
    ready = true; late = cash(); if (late) keepProg();
    if (opt.resume) { if (X.THEMES[opt.resume.theme]) store.theme = opt.resume.theme; resume(opt.resume); if (!demo) showPause(); } else if (opt.map) start(opt.map); else showStart();
    raf = requestAnimationFrame(frame);
    // Hent framgang fra et annet sted (f.eks. fra en annen enhet). Den som har tjent mest gjelder.
    if (opt.sync) opt.sync.load().then(q => {
      if (dead) return;
      if (q && q.tech && (q.earned > P.earned || q.earned === P.earned && !dirty && q.at > P.at)) { adopt(q); keep(); if (demo) ($('.tv-tree') ? showTech : $('.tv-path') ? showHero : showStart)(); }
      else if (P.at) opt.sync.save(JSON.parse(JSON.stringify(P)));
    }).catch(() => {});
    // Guiden er en egen side på nettet. Uten nett blir spilleren værende her og får vite hvorfor
    menu.addEventListener('click', ev => { if (ev.target.closest('a.tv-gear') && navigator.onLine === false) { ev.preventDefault(); $('.tv-nonet').textContent = T.noNet; } });
    if (opt.install) opt.install.onChange = () => { if (!dead && demo && $('[data-a=fx]')) showSettings(); };
    if (acc) acc.start({
      get: () => P,
      // Ny framgang fra nettet. null: utlogget, så enheten begynner på nytt. Et spill som pågår, hører til den forrige.
      set(q) { if (!q) { store.game = null; if (!demo) showStart(); } adopt(q || blank()); keep(); node = 'camp'; cam = null; spotH = 'dmg'; if (demo) ($('.tv-tree') ? showTech : $('.tv-path') ? showHero : $('.tv-home') ? showStart : () => {})(); }
    }).then(() => { if (dead || !demo || greeted || !$('.tv-home')) return; greeted = true; if (acc.came) showAccount(T.came[acc.came] || ''); else greet(); });
    return {
      pause() { if (!demo && menu.hidden) showPause(); },
      save: () => demo || game.s.over ? null : game.save(),
      get game() { return game; },
      destroy() { save(); dead = true; cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onHide); root.removeEventListener('pageshow', back); clearTimeout(redoT); if (SO) SO.close(); if (M3) M3.free(); box.remove(); }
    };
  }
  root.TowerWatch = { mount };
})(self);
