/* Towerheim – lyd og musikk, laget med WebAudio uten lydfiler.
   const s = TowerSound.create({ sound: () => bool, music: () => bool });
   s.wake() etter et trykk, s.play('bue', theme), s.scene(theme, heat) for musikken (0: meny og bygging, 1: bølge, 2: sjef), s.sleep(true) når appen ligger i bakgrunnen.
   Hver lyd i FX er lag på lag: [bølgeform eller 'noise', frekvens fra, til, lengde, styrke, { d: ventetid, lp, hp, rev }].
   Musikken i TUNE lages mens den spilles: akkorder, bass, en melodi som gjentar seg, og trommer når det kommer fiender. */
(function (root) {
  const FX = {
    bue: [['noise', 2600, 900, .07, .1], ['triangle', 520, 190, .09, .06]],
    stein: [['sine', 150, 55, .18, .15], ['noise', 500, 140, .13, .1]],
    frost: [['sine', 1900, 1250, .24, .035, { rev: .5 }], ['sine', 2850, 2200, .16, .018, { d: .03, rev: .5 }]],
    lyn: [['sawtooth', 1800, 120, .13, .035], ['noise', 5200, 2400, .1, .07]],
    boom: [['sine', 120, 34, .38, .26], ['noise', 900, 90, .34, .2, { rev: .2 }]],
    gift: [['sine', 240, 520, .09, .06], ['sine', 380, 760, .08, .045, { d: .07 }]],
    snipe: [['noise', 1900, 300, .13, .14, { rev: .25 }], ['triangle', 300, 60, .17, .09]],
    ild: [['noise', 800, 300, .24, .075]],
    kill: [['triangle', 420, 560, .06, .05], ['triangle', 640, 860, .07, .04, { d: .05 }]],
    build: [['noise', 1000, 220, .06, .16], ['triangle', 330, 320, .08, .08], ['triangle', 494, 480, .12, .08, { d: .08 }]],
    leak: [['sawtooth', 220, 92, .5, .1, { lp: 900 }], ['sine', 110, 58, .5, .16]],
    wave: [['sawtooth', 196, 196, .3, .07, { lp: 1100, rev: .5 }], ['sawtooth', 294, 294, .55, .08, { d: .24, lp: 1300, rev: .5 }]],
    sun: [392, 523, 659, 784, 1047].map((f, i) => ['triangle', f, f, .6, .07, { d: i * .07, rev: .7 }]),
    win: [[392, 0], [523, .14], [659, .28], [784, .42], [659, .62], [1047, .76]].map(([f, d], i) => ['triangle', f, f, i > 4 ? 1.1 : .28, .1, { d, rev: .5 }]),
    lose: [[392, 0], [349, .22], [311, .44], [196, .7]].map(([f, d], i) => ['triangle', f, f * .99, i > 2 ? 1.2 : .34, .1, { d, rev: .5 }]),
    slash: [['noise', 3400, 1100, .09, .085]],
    block: [['square', 900, 820, .05, .022, { rev: .3 }], ['triangle', 1420, 1380, .09, .03, { rev: .3 }]],
    level: [[523, 0], [659, .08], [784, .16], [1047, .24]].map(([f, d]) => ['triangle', f, f, .3, .075, { d, rev: .5 }]),
    chop: [['noise', 1300, 320, .06, .13], ['triangle', 210, 120, .06, .06]],
    tap: [['triangle', 620, 540, .035, .035]],
    // de seksten nyeste tårnene
    hagl: [['noise', 1500, 200, .16, .16], ['sine', 170, 60, .12, .1]], bumer: [['noise', 1200, 2600, .16, .06], ['triangle', 300, 520, .14, .03]], bryt: [['sine', 130, 48, .16, .18], ['triangle', 900, 640, .07, .05, { rev: .3 }]],
    luft: [['noise', 700, 2400, .2, .08], ['triangle', 480, 880, .12, .04]], garn: [['noise', 2200, 700, .14, .07], ['triangle', 260, 180, .1, .05]], vind: [['noise', 500, 1400, .38, .09, { rev: .3 }]],
    strale: [['sine', 700, 1400, .3, .035, { rev: .4 }]], merke: [['triangle', 880, 880, .09, .04], ['triangle', 1320, 1320, .12, .035, { d: .07, rev: .3 }]], artil: [['sine', 95, 40, .32, .22], ['noise', 420, 90, .26, .14, { rev: .3 }]],
    jeger: [['noise', 3600, 1400, .07, .08], ['triangle', 760, 300, .06, .04]], sjel: [['sine', 330, 620, .2, .045, { rev: .5 }], ['sine', 495, 930, .2, .025, { rev: .5 }]], kjempe: [['sine', 62, 110, .9, .16, { soft: .3 }], ['noise', 220, 500, .9, .07, { soft: .3 }]]
  };
  const SCI = {
    hagl: [['square', 700, 110, .12, .04], ['noise', 2600, 500, .12, .1]], bumer: [['sawtooth', 500, 1100, .16, .025]], bryt: [['sawtooth', 160, 420, .18, .04, { lp: 1600 }]], garn: [['sine', 240, 960, .28, .05, { rev: .5 }]], vind: [['sine', 420, 70, .34, .12]], jeger: [['square', 1900, 700, .07, .025]],
    bue: [['square', 1500, 320, .08, .028]], snipe: [['sawtooth', 2400, 90, .2, .05, { rev: .25 }], ['noise', 4000, 700, .1, .07]],
    stein: [['sine', 210, 48, .2, .15], ['noise', 700, 160, .12, .08]], build: [['square', 420, 420, .05, .03], ['square', 630, 630, .05, .03, { d: .07 }], ['square', 840, 840, .09, .03, { d: .14 }]],
    wave: [['sawtooth', 220, 440, .32, .06, { lp: 1500, rev: .4 }], ['sawtooth', 220, 440, .32, .06, { d: .36, lp: 1500, rev: .4 }]], ild: [['sawtooth', 190, 120, .2, .035, { lp: 1200 }], ['noise', 1600, 900, .2, .04]]
  };
  // scale: halvtonene i skalaen. chords: trinn for hver takt. beat: hvor trommene faller på de 16 delene av takten
  const TUNE = {
    troll: { bpm: 92, key: 50, scale: [0, 2, 3, 5, 7, 9, 10], chords: [0, 0, 3, 0, 6, 3, 4, 0], lead: 'triangle', dens: .5, low: 'x...x...x...x.x.', high: '..x...x...x...x.' },
    orc: { bpm: 80, key: 48, scale: [0, 2, 3, 5, 7, 8, 10], chords: [0, 0, 5, 6, 0, 3, 5, 4], lead: 'sawtooth', dens: .34, low: 'x..x..x.x..x..x.', high: '....x.......x.x.' },
    scifi: { bpm: 104, key: 45, scale: [0, 2, 3, 5, 7, 8, 10], chords: [0, 5, 2, 6, 0, 5, 3, 4], lead: 'square', dens: .72, low: 'x...x...x...x...', high: '..x...x...x.x.x.' },
    medieval: { bpm: 96, key: 55, scale: [0, 2, 4, 5, 7, 9, 10], chords: [0, 6, 3, 0, 0, 6, 4, 0], lead: 'triangle', dens: .55, low: 'x.....x.x.....x.', high: '....x.......x...' }
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  function create({ sound, music, ctx } = {}) {
    let ac = ctx || null, out, fxBus, tuneBus, room, hiss, timer = 0, next = 0, step = 0, theme = 'troll', want = 'troll', heat = 0, line = null; const last = {};
    function build() {
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.connect(ac.destination); out = ac.createGain(); out.connect(comp);
      fxBus = ac.createGain(); fxBus.gain.value = 2.2; fxBus.connect(out); tuneBus = ac.createGain(); tuneBus.gain.value = .0001; tuneBus.connect(out);
      const n = ac.sampleRate, noise = ac.createBuffer(1, n, n), d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; hiss = noise;
      const tail = ac.createBuffer(2, Math.floor(n * 1.3), n); for (let c = 0; c < 2; c++) { const q = tail.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / q.length, 3); }
      room = ac.createConvolver(); room.buffer = tail; const wet = ac.createGain(); wet.gain.value = .5; room.connect(wet).connect(out);
    }
    // Ett lag av en lyd: en tone eller sus som glir fra f0 til f1 og dør ut
    function voice(bus, kind, f0, f1, len, vol, { d = 0, lp = 0, rev = 0, at = ac.currentTime, soft = .004, pan = 0 } = {}) {
      const t = at + d, g = ac.createGain(); let src, head;
      if (kind === 'noise') { src = ac.createBufferSource(); src.buffer = hiss; src.loop = true; head = ac.createBiquadFilter(); head.type = f0 < 1100 ? 'lowpass' : 'bandpass'; head.Q.value = .8; head.frequency.setValueAtTime(f0, t); head.frequency.exponentialRampToValueAtTime(f1, t + len); src.connect(head); }
      else { src = ac.createOscillator(); src.type = kind; src.frequency.setValueAtTime(f0, t); if (f1 !== f0) src.frequency.exponentialRampToValueAtTime(f1, t + len); head = src; if (lp) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; head.connect(q); head = q; } }
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + Math.max(len, soft + .02)); head.connect(g); let end = g;
      if (pan && ac.createStereoPanner) { end = ac.createStereoPanner(); end.pan.value = pan; g.connect(end); } end.connect(bus);
      if (rev) { const w = ac.createGain(); w.gain.value = rev; end.connect(w).connect(room); if (bus === tuneBus) w.gain.value = rev * .35; }
      if (kind === 'noise') src.start(t, Math.random() * .5); else src.start(t); src.stop(t + len + .05);
    }
    function play(name, th) {
      if (!ac || ac.state !== 'running' || !sound()) return; const now = ac.currentTime, rest = { kill: .06, slash: .09, bue: .08 }[name] || .07; if (now - (last[name] ?? -1) < rest) return; last[name] = now;
      const k = ['win', 'lose', 'level', 'sun', 'wave'].includes(name) ? 1 : .94 + Math.random() * .12; for (const [kind, a, b, len, vol, more] of th === 'scifi' && SCI[name] || FX[name] || []) voice(fxBus, kind, a * k, b * k, len, vol, more);
    }

    // ---------- musikk ----------
    const tone = (q, n) => q.key + q.scale[((n % 7) + 7) % 7] + 12 * Math.floor(n / 7);
    // Melodien: to fraser på to takter, satt sammen som A A B A. En ny lages for hver runde på åtte takter
    function compose(q) {
      const phrase = () => { let at = 7 + Math.floor(Math.random() * 3) * 2; return Array.from({ length: 16 }, (_, i) => { if (i % 4 && Math.random() > q.dens || !(i % 4) && Math.random() > .86) return null; at += Math.floor(Math.random() * 5) - 2; at = Math.max(5, Math.min(13, at)); return i % 8 === 0 ? 'c' + (at > 9 ? 2 : 1) : at; }); };
      const a = phrase(), b = phrase(); return [...a, ...a, ...b, ...a];
    }
    function sixteenth(n, at) {
      const q = TUNE[theme], dt = 60 / q.bpm / 4, i = n % 16, bar = Math.floor(n / 16) % 8, root5 = q.chords[bar]; if (!line || n % 128 === 0) line = compose(q);
      if (i === 0) for (const [k, p] of [[0, -.4], [2, 0], [4, .4]]) voice(tuneBus, theme === 'scifi' ? 'sawtooth' : 'triangle', hz(tone(q, root5 + k)), hz(tone(q, root5 + k)), dt * 17, theme === 'scifi' ? .035 : .06, { at, soft: .35, lp: theme === 'scifi' ? 620 : 900, rev: .8, pan: p });
      if (heat ? i % 4 === 0 || i === 14 : i === 0 || i === 8) { const f = hz(tone(q, root5 + (i === 8 || i === 14 ? 4 : 0)) - 12); voice(tuneBus, heat > 1 ? 'sawtooth' : 'triangle', f, f, dt * 3.4, heat > 1 ? .08 : .12, { at, lp: 420, soft: .01 }); }
      if (i % 2 === 0) { const m = line[(Math.floor(n / 2)) % 64]; if (m != null && (heat || Math.random() > .25)) { const deg = typeof m === 'string' ? root5 + 7 + (+m[1] - 1) * 2 : m, f = hz(tone(q, deg) + (q.key > 52 ? 0 : 12)); voice(tuneBus, q.lead, f, f, dt * (i % 4 ? 2.6 : 4.5), q.lead === 'triangle' ? .18 : .065, { at, lp: q.lead === 'triangle' ? 3200 : 1500, soft: .008, rev: .7, pan: i % 4 ? .25 : -.15 }); } }
      if (heat && q.low[i] === 'x') voice(tuneBus, 'sine', 128, 44, .22, .2, { at }); if (heat && q.high[i] === 'x') voice(tuneBus, 'noise', theme === 'scifi' ? 7000 : 2400, theme === 'scifi' ? 6000 : 1500, .06, theme === 'scifi' ? .07 : .1, { at, pan: .2 });
      if (heat > 1 && i % 2) voice(tuneBus, 'noise', 5200, 4200, .035, .05, { at, pan: -.3 });
    }
    function plan(until) { while (next < until) { if (want !== theme && step % 16 === 0) { theme = want; step = 0; line = null; } sixteenth(step++, next); next += 60 / TUNE[theme].bpm / 4; } }
    function beat() {
      if (!ac || ac.state !== 'running') return; const on = sound() && music(), now = ac.currentTime; tuneBus.gain.setTargetAtTime(on ? .55 : .0001, now, on ? .6 : .12);
      if (!on) { next = 0; return; } if (next < now) next = now + .08; plan(now + .4);
    }
    return {
      play, plan: ctx ? (sec, th, h) => { theme = want = th; heat = h; build(); tuneBus.gain.value = .55; plan(sec); } : undefined, // til måling uten høyttaler
      test: ctx ? (name, th) => { if (!out) build(); for (const [k, a, b, len, vol, more] of th === 'scifi' && SCI[name] || FX[name]) voice(fxBus, k, a, b, len, vol, more); } : undefined, names: Object.keys(FX),
      wake() { try { if (!ac) { ac = new (root.AudioContext || root.webkitAudioContext)(); build(); } if (ac.state === 'suspended') ac.resume(); if (!timer) timer = setInterval(beat, 110); } catch (e) { /* uten lyd */ } },
      scene(th, h) { if (TUNE[th]) want = th; heat = h; },
      sleep(yes) { if (!ac) return; if (yes) { ac.suspend(); } else ac.resume(); },
      close() { clearInterval(timer); timer = 0; if (ac) ac.close(); ac = null; }
    };
  }
  root.TowerSound = { create };
})(self);
