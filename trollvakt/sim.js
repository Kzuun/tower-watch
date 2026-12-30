// Balansetest: en enkel robot spiller hele kampanjen og kjøper i oppgraderingstreet mellom forsøkene.
//   node sim.js            hele kampanjen
// Hvert tall er slåtte bølger, ! er seier, og +n er poengene som ble kjøpt etterpå.
//   node sim.js from sjoene 4500   bare brettene fra sjoene, med oppgraderinger for 4500 XP
//   node sim.js 2          fortsetter med runde to etterpå
//   node sim.js first      brett 1 (eller et annet: node sim.js first enga) uten oppgraderinger, flere måter å spille på
const E = require('./engine.js');
const BOTS = { mix: ['bue', 'bue', 'frost', 'stein', 'gift', 'lyn', 'horn', 'snipe', 'bue', 'ild'], bue: ['bue'], stein: ['bue', 'stein'], gift: ['bue', 'gift', 'frost'], snipe: ['bue', 'bue', 'snipe', 'stein'] };
let seed = 7;
function play(map, bot, spec, tech, max = 15, ch = [], round = 1) {
  const g = E.create(map, null, 'troll', tech, { seed: seed++, ch, round }), cells = [], order = BOTS[bot].filter(t => g.unlocked(t));
  const road = [...g.onPath].map(k => k.split(',').map(Number)), near = (x, y, r) => road.filter(([a, b]) => Math.hypot(a - x, b - y) <= r).length;
  for (let y = 0; y < 12; y++) for (let x = 0; x < 9; x++) if (g.canBuild(x, y)) cells.push([x, y]);
  let i = 0, gems = 0, look = 0;
  while (!g.s.over && g.s.time < 5000) {
    if (!g.s.busy) {
      for (let k = 0; k < 60; k++) {
        const n = g.s.towers.length, ups = g.s.towers.filter(t => g.upCost(t)).sort((a, b) => g.upCost(a) - g.upCost(b));
        if (n < max && (n < 5 || i % 2 === 0 || !ups.length)) {
          const ty = order[n % order.length], r = E.TOWERS[ty].range, c = cells.filter(c => g.canBuild(...c)).sort((a, b) => near(...b, r) - near(...a, r))[0];
          if (!g.build(ty, ...c)) break; i++;
        } else if (ups.length) { if (!g.upgrade(ups[0].id, spec)) break; i++; } else break;
      }
      g.startWave();
    }
    if (g.s.offer) g.pickCard(0); // roboten tar aldri det vanskelige kortet
    if (g.s.time - look > .5) { // og bruker helten og kreftene enkelt
      look = g.s.time; const lead = g.s.foes.filter(f => f.y > 0 && f.left < 9).sort((a, b) => a.left - b.left)[0];
      if (lead) { g.power('hit', lead.x, lead.y); g.power('men', lead.x + lead.dx, lead.y + lead.dy); if (g.s.foes.length > 7) g.sunrise(); }
    }
    g.tick(); for (const e of g.drain()) if (e.e === 'beat') gems += e.g;
  }
  return { won: g.s.over === 'won', wave: g.s.paid, gems, lives: g.s.lives, time: g.s.time };
}
if (process.argv[2] === 'first') {
  for (const b in BOTS) for (const s of ['a', 'b']) { const r = play(process.argv[3] || 'dalen', b, s, {}); console.log(b, s, r.won ? 'vant' : 'tapte', 'etter', r.wave, 'bølger,', r.gems, 'XP'); }
} else {
  const tech = {}, from = process.argv[2] === 'from' ? E.MAPS.findIndex(m => m.id === process.argv[3]) : 0; let gems = from ? +process.argv[4] : 0, total = 0, time = 0;
  const shop = () => { // kjøper alltid det billigste
    let got = 0; for (;;) {
      const q = Object.keys(E.TECH).filter(id => E.techCost(tech, id) && E.techOpen(tech, id)).sort((a, b) => E.techCost(tech, a) - E.techCost(tech, b))[0];
      if (!q || E.techCost(tech, q) > gems) return got; gems -= E.techCost(tech, q); tech[q] = (tech[q] || 0) + 1; got++;
    }
  };
  if (from) shop();
  for (const rd of process.argv[2] === '2' ? [1, 2] : [1]) for (const m of E.MAPS.slice(from)) {
    const log = [];
    for (let n = 1; n <= 25; n++) {
      const r = play(m.id, ['mix', 'bue', 'stein'][n % 3 ? 0 : 1], 'b', tech, 15, [], rd); total++; time += r.time; gems += r.gems; log.push(r.wave + (r.won ? '!' : ''));
      if (r.won) gems += E.firstWin(m.id, rd);
      const got = shop();
      log[log.length - 1] += '+' + got;
      if (r.won) break;
    }
    console.log(E.keyOf(m.id, rd).padEnd(11), log.join(' '), '| brukt', E.techSpent(tech));
  }
  console.log('forsøk', total, 'spilletid i 1x', Math.round(time / 60), 'min, hele treet koster', E.techSpent(Object.fromEntries(Object.entries(E.TECH).map(([k, v]) => [k, v.cost.length]))));
}
