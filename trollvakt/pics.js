// Bildene til egenskapene, talentene og kreftene til heltene. SVG-tekst satt sammen av små deler, så de er skarpe i alle størrelser og ikke kan tømmes av nettleseren slik lerreter kan.
// Flaten er 48 x 48, og delene er tegnet rundt (0, 0). TowerPics.talent(helt, vei, nummer) og TowerPics.stat(helt, egenskap) og TowerPics.power(kraft, tema) gir ferdig <svg>.
(function (root) {
  'use strict';
  const INK = '#10211d', p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`, c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`, e = (x, y, a, b, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
  const NO = 'stroke="none"', l = (d, col, w = 2.4) => `<path d="${d}" fill="none" stroke-width="${w + 2.4}"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"/>`; // strek med mørk kant
  const s = (d, col, w = 1.6, o = 1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${o}"/>`; // strek uten kant
  const at = (q, x, y, k = 1, r = 0, fx = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k * fx} ${k})">${q}</g>`;
  const ST = '#e6eef2', SD = '#9db0bd', WO = '#a8703f', WD = '#6f4526', GO = '#ffd23f', GD = '#d9931b', RE = '#f0583a', RD = '#a8301f', CR = '#fff3d6', ICE = '#dff6ff', IB = '#7cd3ff', ID = '#3d8fd0', VI = '#c9a8ff', VD = '#7a55b8', GR = '#93c24d', GX = '#5d8a2e', TE = '#a8f0c8', TD = '#4fae8c';
  // ---------- deler ----------
  const sword = (a = ST, b = SD) => p('M-3.6 7V-15L0-20 3.6-15V7z', a) + p('M0 7V-20L3.6-15V7z', b, NO) + l('M0 9V16', WD, 3) + p('M-8 6.500h16v3.600h-16z', GO) + c(0, 17.500, 2.600, GO);
  const axe = p('M-1.700-17h3.400V19h-3.400z', WO) + p('M1-15C8-19 14-16 15-9 15-3 9 1 1-2z', ST) + p('M10-16.500C14-15 15-11 15-9 15-4 11-1 7-.6 11-5 12-11 10-16.500z', SD, NO) + p('M-1-13l-7-2v9l7-2z', SD);
  const hammer = (a = '#a9b6c0', b = '#6d7d89') => p('M-1.900-6h3.800V19h-3.800z', WO) + p('M-12-17h24v12h-24z', a) + p('M-12-9.500h24V-5h-24z', b, NO) + p('M-3-17h6v12h-6z', GO, NO);
  const arrow = (a = ST, b = RE) => l('M0 15V-10', WO, 2.200) + p('M-5-9L0-19 5-9 0-11.500z', a) + p('M0 10l-5 3v6l5-3 5 3v-6z', b);
  const bow = l('M-4-18C10-12 10 12-4 18', WO, 3.600) + s('M-4-18V18', CR, 1.200);
  const staff = (a = IB, b = ICE) => l('M0 19V-6', WD, 3) + l('M-6-8c0 5 12 5 12 0', GO, 2.200) + c(0, -12, 6.500, a) + c(-2, -14, 2.200, b, NO);
  const shield = (a = '#4f9ad6', b = '#2f6da6', q = GO) => p('M0-17C5-14 10-13 14-13 14 3 9 12 0 17-9 12-14 3-14-13-10-13-5-14 0-17z', q) + p('M0-12.500C4-10.500 7-10 10.500-9.500 10 2 7 8.500 0 12.500z', b, NO) + p('M0-12.500C-4-10.500-7-10-10.500-9.500-10 2-7 8.500 0 12.500z', a, NO);
  const heart = (a = RE, b = RD) => p('M0 15C-10 7-16 1-15-6-14-14-4-15 0-8 4-15 14-14 15-6 16 1 10 7 0 15z', a) + p('M0 15C10 7 16 1 15-6 14.300-11 10.500-13.300 7-12.500 13-6 9 5 0 15z', b, NO) + e(-8, -6, 2.600, 3.600, '#ffc0a8', NO + ' transform="rotate(30 -8 -6)"');
  const boot = p('M-7-15H5V2C9 4 15 5 15 11H-7z', '#b9763f') + p('M-8 10H16v4H-8z', WD) + p('M-8-17H6v5H-8z', CR) + s('M-2-7h5M-2-3h5', GO, 1.600);
  const wing = p('M0 6C-6 6-14 3-18-10-13-8-12-9-10-12-7-8-5-9-3-13 2-8 3 0 0 6z', '#ffffff') + s('M-3 2C-7 1-11-2-14-7M-1-1C-4-2-6-5-7-8', '#b7cbd6', 1.400);
  const flame = (a = '#ee4a22', b = '#ff9d24', d = '#ffe58a') => p('M0 17C-11 17-14 8-11 1-9-3-7-4-7-9-3-7-2-4-2-1 1-6 2-12-1-19 8-14 14-5 13 5 12 13 7 17 0 17z', a) + p('M0 17C-7 17-9 10-6 5-4 6-3 7-2 9 1 5 2 1 1-4 7 1 9 7 8 11 7 15 4 17 0 17z', b, NO) + p('M0 17C-4 17-5 13-3 10-1 11 0 12 1 13 2 11 3 9 2.500 7 6 11 5 17 0 17z', d, NO);
  const snow = (a = '#ffffff') => { let q = ''; for (let i = 0; i < 6; i++) q += `<g transform="rotate(${i * 60})">${l('M0 0V-16M-4.500-14L0-9.500 4.500-14', a, 2.200)}</g>`; return q + c(0, 0, 3.200, IB); };
  const crystal = (a = ICE, b = IB, d = ID) => p('M0-18L7-9V9L0 17-7 9V-9z', b) + p('M0-18L-7-9V9L0 17z', a, NO) + p('M0-18L7-9 0-6-7-9z', '#fff', NO) + p('M7-9V9L0 17V-6z', d, NO + ' opacity=".55"');
  const coin = (q = '') => c(0, 1.500, 11, GD) + c(0, 0, 11, GO) + c(0, 0, 7.600, '#ffe58a', `stroke="${GD}" stroke-width="1.4"`) + q;
  const pile = [[-9, 9], [0, 11], [9, 9], [-5, 5], [5, 5], [0, 1]].map(([x, y]) => e(x, y + 1.500, 6.500, 3.600, GD) + e(x, y, 6.500, 3.600, GO)).join('');
  const banner = (a = RE, b = RD) => l('M-10 20V-18', WO, 2.800) + p('M-9-16H14L9-7 14 2H-9z', a) + p('M-9-5H10L14 2H-9z', b, NO) + c(-10, -19, 2.600, GO) + p('M0-13l1.700 3.500 3.800.5-2.800 2.600.7 3.900L0-4.500-3.400-2.500l.7-3.900L-5.500-9l3.800-.5z', GO, NO);
  const cannon = p('M-13-7C-13-11-9-12-6-11L15-8V4L-6 5C-10 5-13 3-13-1z', '#7c8b99') + p('M-13-2L15-1V4L-6 5C-10 5-13 2-13-2z', '#4d5a68', NO) + p('M13-10h5V6h-5z', GO) + p('M-5-11h4V5h-4z', GO, NO) + c(-3, 9, 7.500, WO) + c(-3, 9, 3, WD, NO) + s('M-3 2v14M-10 9h14', WD, 1.300);
  const tower = p('M-9 16L-7-6H7L9 16z', '#b7c0c6') + p('M1 16V-6H7L9 16z', '#84919b', NO) + p('M-11-6V-16H-6V-12H-2.500V-16H2.500V-12H6V-16H11V-6z', '#ced6db') + p('M-3 16V8a3 3 0 0 1 6 0v8z', '#33414a', NO) + p('M-1.300-3h2.600v5h-2.600z', '#33414a', NO);
  const gear = (a = '#c3ced6', b = '#74838f') => { let d = ''; for (let i = 0; i < 8; i++) d += `<path d="M-3-15h6l1 6h-8z" transform="rotate(${i * 45})" fill="${a}"/>`; return d + c(0, 0, 10.500, a) + c(0, 0, 4.600, b); };
  const wrench = p('M-3 18V-3C-9-5-10-13-5-17V-10L0-7 5-10V-17C10-13 9-5 3-3V18C3 20-3 20-3 18z', ST) + p('M0 19V-7L5-10V-17C10-13 9-5 3-3V18C3 19 1.500 19.500 0 19z', SD, NO);
  const skull = (a = '#fdf6e3', b = '#d3c7a8', eye = '#2a1f2b') => p('M0-16C-10-16-14-9-13-2-13 2-10 4-8 6V13H8V6C10 4 13 2 13-2 14-9 10-16 0-16z', a) + p('M4-15.500C10-14 14-9 13-2 13 2 10 4 8 6V13H3V7C9 3 10-9 4-15.500z', b, NO) + e(-5, -2, 3.600, 4, eye, NO) + e(5, -2, 3.600, 4, eye, NO) + p('M0 2l-2 4h4z', eye, NO) + s('M-3.500 9v4M0 9v4M3.500 9v4', eye, 1.300);
  const ghost = (a = TE, b = TD, mad = 0) => p('M-11 15V-4C-11-20 11-20 11-4V15L7 11 3.500 15 0 11-3.500 15-7 11z', a) + p('M3-15.600C9-14 11-10 11-4V15L7 11 5 13C8 4 7-9 3-15.600z', b, NO + ' opacity=".7"') + e(-4, -4, 2.200, 3, INK, NO) + e(4, -4, 2.200, 3, INK, NO) + (mad ? s('M-8-10l6 3M8-10l-6 3', INK, 2) + p('M-4 3h8l-1.500 4h-5z', INK, NO) : e(0, 3, 2, 2.600, INK, NO));
  const goblin = (a = GR, b = GX) => p('M-8-4L-20-9-10 4zM8-4L20-9 10 4z', b) + p('M0-12C-8-12-10-6-10 0-10 8-5 13 0 13S10 8 10 0C10-6 8-12 0-12z', a) + c(-4, -1, 2.800, '#fff7c9', NO) + c(4, -1, 2.800, '#fff7c9', NO) + c(-3.500, -.5, 1.300, INK, NO) + c(3.500, -.5, 1.300, INK, NO) + s('M-4 7c3 2 5 2 8 0', INK, 1.600) + p('M-7-11L-3-17-1-12 2-18 4-12 8-15 7-9z', '#4a3222');
  const ogre = p('M0-15C-12-15-14-6-14 2-14 11-7 15 0 15S14 11 14 2C14-6 12-15 0-15z', '#93a0a6') + p('M5-14.500C12-13 14-6 14 2 14 11 7 15 2 15 11 9 11-6 5-14.500z', '#66757d', NO) + c(-5, -3, 2.800, '#ffe98a', NO) + c(5, -3, 2.800, '#ffe98a', NO) + c(-4.600, -2.600, 1.300, INK, NO) + c(4.600, -2.600, 1.300, INK, NO) + s('M-9-8l6 2.500M9-8l-6 2.500', INK, 2.200) + s('M-7 7h14', INK, 2) + p('M-7 7l2-7 2 7zM3 7l2-7 2 7z', CR);
  const bolt = (a = '#ffe34d') => p('M3-18L-9 3H-1L-4 18 10-4H2z', a);
  const burst = (a = '#ff9d24', b = '#ffe58a') => p('M0-21L5-10 15-16 11-5 21 0 11 5 16 15 5 11 0 21-5 11-16 15-11 5-21 0-11-5-15-16-5-10z', a) + p('M0-12L3-5 9-8 6-2 12 1 6 4 8 10 2 7-1 12-3 6-9 8-6 2-12-1-6-3-8-9-2-6z', b, NO);
  const star = (a = GO, b = GD) => p('M0-16L4.700-5.500 16-4.500 7.500 3 10 14.500 0 8.500-10 14.500-7.500 3-16-4.500-4.700-5.500z', a) + p('M0-16L4.700-5.500 16-4.500 7.500 3 10 14.500 0 8.500z', b, NO + ' opacity=".55"');
  const clock = c(0, 0, 13, GO) + c(0, 0, 10, CR, NO) + s('M0-7V0L5 3', INK, 2.200) + p('M-2.500-17h5v4h-5z', GD);
  const glass = p('M-9-16H9V-12C9-5 2-3 2 0S9 5 9 12V16H-9V12C-9 5-2 3-2 0S-9-5-9-12z', '#e4f3f7') + p('M-6-9H6C5-4 1-3 0-1-1-3-5-4-6-9zM-6 13C-5 8-1 7 0 5 1 7 5 8 6 13z', GO, NO) + p('M-11-18h22v4h-22zM-11 14h22v4h-22z', WO);
  const tent = p('M0-13L17 14H-17z', '#e8a33a') + p('M0-13L17 14H7z', '#b8711c', NO) + p('M0-3L6 14H-6z', '#3a2417', NO) + s('M0-13l-3-5M0-13l3-5', WD, 2.200);
  const tree = p('M-2.500 6h5V17h-5z', WD) + p('M0-18L12 8H-12z', '#4f9a52') + p('M0-18L12 8H3z', '#2f6f42', NO);
  const bag = p('M-5-9C-16-2-16 15 0 15S16-2 5-9z', '#c08a4a') + p('M5-9C16-2 16 15 2 15 11 10 10-3 3-9z', '#8a5a2c', NO) + p('M-7-16L-4-9H4L7-16 3-14 0-17-3-14z', '#c08a4a') + l('M-5-9H5', RE, 2) + at(coin(), 0, 4, .5);
  const bricks = [[-13, -10, 12], [0, -10, 13], [-16, -3, 9], [-6, -3, 12], [7, -3, 9], [-13, 4, 12], [0, 4, 13]].map(([x, y, w], i) => p(`M${x} ${y}h${w}v6h-${w}z`, i % 2 ? '#c56a45' : '#dc8458')).join('');
  const eye = p('M-18 0C-9-13 9-13 18 0 9 13-9 13-18 0z', '#fff') + c(0, 0, 7.500, '#58b0e8') + c(0, 0, 3.600, INK, NO) + c(-2.600, -2.800, 1.800, '#fff', NO);
  const cup = p('M-9-15H9V-5C9 3 4 6 0 6S-9 3-9-5z', GO) + p('M3-15H9V-5C9 3 4 6 1 6 5 1 5-9 3-15z', GD, NO) + l('M-9-12h-5c0 7 3 9 6 9M9-12h5c0 7-3 9-6 9', GO, 2) + p('M-2 6h4v5h-4zM-8 11H8v5H-8z', GD);
  const wolf = p('M-12-16L-5-8H5L12-16 13-1 5 7 0 16-5 7-13-1z', '#8d99a3') + p('M12-16L13-1 5 7 0 16V-8H5z', '#5f6d78', NO) + p('M-8-2l5 2-4 2zM8-2l-5 2 4 2z', '#ffe34d', NO) + e(0, 12, 2.400, 2, INK, NO);
  const hand = (a = TE, b = TD) => p('M-6 18V6L-11-1C-13-4-9-6-7-3L-5-1V-13C-5-16-1.500-16-1.500-13V-4 -15C-1.500-18 2-18 2-15V-4 -13C2-16 5.500-16 5.500-13V-3 -9C5.500-12 9-12 9-9V4L6 9V18z', a) + p('M4 18V8C8 4 6 0 6-3L9-9V4L6 9V18z', b, NO);
  const helmet = p('M-12 8C-13-10-6-15 0-15S13-10 12 8L5 12V1H-5V12z', ST) + p('M3-15C10-13 13-7 12 8L5 12V1H3z', SD, NO) + p('M-2-19h4V1h-4z', RE);
  const ball = (a, b, d) => c(0, 0, 9, a) + c(1.500, 2, 6, b, NO) + c(-3, -3.500, 2.600, d, NO);
  const bomb = c(0, 2, 11, '#3a4350') + c(-4, -2, 3, '#7d8a99', NO) + p('M-3.500-12h7v4h-7z', '#59636f') + l('M0-12c0-5 5-6 8-4', CR, 1.600) + at(burst(), 9, -16, .32);
  const horn = p('M-16 5C-4 8 4 4 8-11L17-3C10 12-4 18-16 11z', '#f0dcae') + p('M-16 9C-4 13 8 7 14-6L17-3C10 12-4 18-16 11z', '#c9a368', NO) + p('M7-12L18-3 15 0 4-9z', GO) + l('M-7 6l-1 7M0 5l2 7', GO, 1.600);
  const cloud = p('M-13 6C-20 6-19-4-12-4-11-13 1-14 4-7 9-11 17-6 14-1 20 1 18 7 12 6z', '#c5d3dd') + p('M-13 6C-16 6-18 4-17 1-8 4 6 3 16 0 18 3 16 6 12 6z', '#93a5b5', NO);
  const book = p('M0-9C-5-13-12-13-17-11V11C-12 9-5 9 0 13 5 9 12 9 17 11V-11C12-13 5-13 0-9z', CR) + p('M0-9C5-13 12-13 17-11V11C12 9 5 9 0 13z', '#e2d2a8', NO) + s('M0-9V13M-13-6c3-1 6-1 9 1M-13-1c3-1 6-1 9 1M4-5c3-2 6-2 9-1M4 0c3-2 6-2 9-1', '#8d6a3a', 1.300);
  const grave = p('M-11 16V-4C-11-18 11-18 11-4V16z', '#a5b1b8') + p('M4-13.500C9-12 11-9 11-4V16H5z', '#75838c', NO) + s('M0-8V5M-5-4H5', '#4d5a62', 2.600) + p('M-16 13h32v5h-32z', '#5d8a2e');
  const spy = at(p('M-17-4H-6V4H-17z', '#8a5a2c') + p('M-6-5.500H5V5.500H-6z', '#b9763f') + p('M5-7.500H17V7.500H5z', '#8a5a2c') + p('M-8-6h3V6h-3zM4-8h3V8H4zM15-8.500h3V8.500h-3z', GO) + e(18, 0, 2, 7, ICE), 0, 0, 1, -28);
  const aim = c(0, 0, 14, '#fff') + c(0, 0, 10.500, RE, NO) + c(0, 0, 7, '#fff', NO) + c(0, 0, 3.600, RE, NO);
  const potion = p('M-4-16H4V-6C12-3 14 4 12 9 10 15-10 15-12 9-14 4-12-3-4-6z', '#e4f6ff') + p('M-11 2H11C13 5 12 8 11 10 8 14-8 14-11 10-12 8-13 5-11 2z', '#3fa8f0', NO) + c(-3, 7, 2, ICE, NO) + c(4, 5, 1.400, ICE, NO) + p('M-5-19H5v5H-5z', WO);
  const crate = p('M-13-9H13V13H-13z', WO) + s('M-13-2H13M-13 6H13M-8-9V13M8-9V13', WD, 1.800);
  const scythe = l('M-6 19L5-15', WO, 3) + p('M7-17C-4-20-15-15-18-3-11-11-3-12 5-10z', ST) + p('M5-10C-3-12-11-11-18-3-12-14-2-16 6-14z', SD, NO);
  // ---------- effekter ----------
  const swoosh = (col = '#fff') => p('M-20 6C-16-14 8-22 20-8 8-15-8-10-12 8z', col, NO + ' opacity=".85"'), rays = (col = '#fff', n = 10) => Array.from({ length: n }, (_, i) => `<path d="M-2.200-30h4.400L0 0z" transform="rotate(${i * 360 / n})" fill="${col}" opacity=".2" stroke="none"/>`).join('');
  const speed = (col = '#fff') => s('M-22-9h12M-24 0h14M-22 9h12', col, 2.400, .85), rings = col => [9, 15, 21].map((r, i) => c(0, 0, r, 'none', `stroke="${col}" stroke-width="2" opacity="${.95 - i * .25}"`)).join(''), up = (col = '#b8f05a') => p('M0-9L9 0H4.500V8H-4.500V0H-9z', col), dots = (col, l) => l.map(([x, y, r]) => c(x, y, r, col, NO)).join(''), crack = s('M-1-16l3 8-5 5 6 6-4 6 3 7', INK, 1.800);
  const turn = (col = '#b8f05a') => l('M15 3A15 15 0 1 1 9-12', col, 3) + p('M5-18L16-14 8-5z', col);
  const slash = (x, y, k = 1) => at(p('M-14 12C-4 6 6-4 14-14 8 0-2 10-14 12z', '#fff', NO), x, y, k);
  const M = 24, two = (q, k = .7, g = 9) => at(q, M - g, M, k, -14) + at(q, M + g, M, k, 14);
  // ---------- talentene: vei w, g og c, fem i hver ----------
  const PICS = {
    kriger: {
      w: [at(goblin(), 13, 31, .62) + at(goblin(), 35, 31, .62) + at(swoosh('#ffe9a8'), 24, 23, 1.050) + at(sword(), 27, 19, .85, 48),
        at(ogre, 21, 28, 1) + at(sword(), 32, 17, .82, 215),
        at(burst(), 24, 34, .8) + at(hammer(), 27, 20, .95, -32),
        [0, 90, 180, 270].map(r => `<g transform="rotate(${r} 24 24)">${at(sword(), 24, 12, .5)}${s('M29 7A18 18 0 0 1 41 19', '#fff', 3, .85)}</g>`).join('') + at(ball(GO, GD, CR), 24, 24, .45),
        at(sword(), 14, 25, .84, -30) + at(sword(), 34, 25, .84, 30) + at(sword('#fff6cf', '#f0c14a'), 24, 23, 1)],
      g: [at(shield('#d9583e', '#a53524'), 11, 26, .68) + at(shield('#d9583e', '#a53524'), 37, 26, .68) + at(shield(), 24, 24, .98),
        at(turn(), 24, 24, 1.150) + at(heart(), 24, 25, .7),
        Array.from({ length: 10 }, (_, i) => `<g transform="rotate(${i * 36} 24 24)">${p('M20 10L24 1 28 10z', ST)}</g>`).join('') + at(shield('#5f9e42', '#3b7030', '#7b5a3a'), 24, 24, .86),
        p('M5 40L10 22 20 10 32 8 41 20 44 40z', '#97a5ac') + p('M32 8L41 20 44 40H28L33 24z', '#6a7981', NO) + p('M10 22L20 10 24 18 16 26z', '#c0cbd0', NO) + s('M14 27l7 2.500M35 27l-7 2.500', INK, 2.400) + dots('#ffe34d', [[18, 31, 2.200], [31, 31, 2.200]]) + s('M19 37h11', INK, 2.400),
        at(rays('#fff'), 24, 22, 1.100) + at(wing, 15, 24, .85) + at(wing, 33, 24, .85, 0, -1) + at(ghost('#fffbe6', '#e6d490'), 24, 26, .86) + e(24, 7, 7, 2.400, 'none', `stroke="${GO}" stroke-width="2.400"`)],
      c: [at(tower, 15, 29, .8) + at(banner(), 33, 24, .82) + at(up(), 15, 9, .55),
        at(tree, 15, 24, 1.050) + at(axe, 33, 26, .9, 18) + slash(22, 31, .55),
        at(pile, 24, 34, 1.050) + at(bag, 24, 20, .92),
        at(crate, 18, 31, .9) + at(potion, 36, 30, .75) + at(helmet, 18, 13, .68),
        at(rays(GO, 12), 24, 22, 1.150) + at(banner('#ff6a3c', '#c23a24'), 22, 25, 1.120) + at(star(), 40, 10, .36) + at(star(), 41, 38, .28)] },
    skytter: {
      w: [at(eye, 24, 18, 1.050) + at(arrow(), 24, 37, .95, 90),
        at(bow, 24, 24, 1.050) + at(arrow(), 24, 19, .85, 90) + at(arrow(ST, GO), 24, 30, .85, 90),
        at(skull(), 24, 25, .98) + at(arrow(), 28, 17, .95, 235),
        at(ogre, 22, 28, 1) + at(arrow(ST, GO), 33, 15, .8, 220) + at(arrow(), 13, 14, .7, 140),
        at(rays(GO, 12), 24, 24, 1.100) + at(aim, 22, 26, 1.080) + at(arrow(GO, RE), 32, 16, .9, 225)],
      g: [at(arrow(), 15, 24, 1, -16) + at(arrow(ST, '#5ab4f0'), 33, 24, 1, 16),
        at(speed(), 21, 24, .95) + at(wolf, 29, 24, 1),
        at(arrow('#c9d4db', '#7a5a3a'), 24, 25, 1.080, 35) + [[24, 25], [20, 31], [28, 19]].map(([x, y]) => l(`M${x} ${y}l-6-1M${x} ${y}l0 6`, ST, 1.800)).join('') + dots(RE, [[36, 27, 2.200], [40, 33, 1.500]]),
        at(arrow(), 12, 27, .85, -22) + at(arrow(), 36, 27, .85, 22) + at(arrow(ST, GO), 24, 22, 1.050),
        at(cloud, 24, 13, 1.050) + [[10, 32], [19, 37], [29, 32], [38, 37]].map(([x, y]) => at(arrow(), x, y, .5, 195)).join('')],
      c: [at(spy, 24, 23, 1.080) + dots('#fff', [[41, 34, 1.500], [9, 12, 1.500]]),
        at(wing, 16, 19, .95, -8) + at(boot, 28, 26, 1) + s('M4 34h9M2 39h12', '#fff', 2.200, .8),
        at(rays(GO, 10), 24, 22, 1) + at(cup, 24, 25, 1.080),
        at(tower, 24, 27, 1) + at(up('#ffe34d'), 8, 21, .62) + at(up('#ffe34d'), 40, 21, .62),
        at(goblin(), 24, 25, 1) + c(24, 25, 17, 'none', `stroke="${INK}" stroke-width="5"`) + c(24, 25, 17, 'none', `stroke="${RE}" stroke-width="2.800"`) + l('M24 3v9M24 38v9M2 25h9M37 25h9', RE, 2.600)] },
    magiker: {
      w: [at(flame(), 24, 19, .8) + [[12, 36, 6], [24, 38, 7], [36, 36, 6]].map(([x, y, r]) => c(x, y, r, '#4a2a22') + c(x, y, r * .5, '#ff7a1f', NO)).join(''),
        at(flame(), 11, 30, .6) + at(flame(), 37, 30, .6) + at(flame(), 24, 24, 1.200),
        at(burst('#ee4a22', '#ffb02e'), 24, 24, 1.080) + at(goblin('#4a3a3a', '#2f2626'), 24, 25, .66),
        at(flame(), 24, 18, .92) + l('M9 41L39 33M9 33L39 41', WO, 5),
        at(flame(), 24, 21, 1.250) + at(skull('#fff3d0', '#ffc46a', '#7a1a0c'), 24, 30, .68)],
      g: [at(snow(), 24, 24, 1.200),
        at(glass, 17, 25, .95) + at(snow(), 35, 23, .68),
        at(crystal(), 24, 24, 1.200) + at(crack, 24, 24, 1),
        at(goblin(), 24, 26, .76) + p('M7 10L14 4H41V34L34 41H7z', IB, 'fill-opacity=".45"') + s('M7 10H34V41M34 10L41 4M12 16v9M12 29v2', '#fff', 2.200, .95),
        at(crystal(), 10, 32, .66, -16) + at(crystal(), 38, 32, .66, 16) + at(crystal(), 24, 23, 1.080) + e(24, 42, 20, 4, '#fff')],
      c: [at(rays(VI, 10), 27, 16, 1) + at(staff(VI, '#fff'), 28, 26, 1, 14) + at(speed(), 24, 30, .7),
        l('M9 34C10 12 22 10 24 26 27 10 38 12 39 30', VI, 2.400) + at(ball('#ff8a3c', '#e0501f', '#ffe58a'), 9, 35, .62) + at(ball(VI, VD, '#fff'), 24, 28, .62) + at(ball(IB, ID, '#fff'), 39, 33, .62),
        at(rays(IB, 10), 24, 26, 1) + at(potion, 24, 25, 1.080) + at(up('#7cf0ff'), 40, 13, .5),
        at(book, 24, 31, 1.050) + at(bolt(), 24, 15, .78),
        at(rays('#fff', 8), 24, 24, 1) + at(flame(), 14, 25, .9, -8) + at(crystal(), 34, 25, .9, 8)] },
    bygger: {
      w: [at(burst(), 40, 14, .45) + at(cannon, 22, 28, 1.200, -14),
        at(cannon, 19, 31, .95) + at(glass, 37, 15, .62),
        at(cannon, 26, 16, .8) + at(cannon, 21, 35, .88),
        at(burst(), 24, 25, 1.080) + at(bomb, 23, 26, .8),
        at(speed(), 19, 25, .9) + at(gear(), 33, 31, .72) + at(hammer(), 26, 20, .82, 30)],
      g: [at(heart(), 24, 22, 1.080) + p('M11 24H37L33 42H15z', '#b9763f') + p('M26 24H37L33 42H26z', '#8a5428', NO) + dots(GO, [[15, 28, 1.500], [33, 28, 1.500]]),
        [9, 19, 29, 39].map(x => p(`M${x - 4} 42V13L${x} 5 ${x + 4} 13V42z`, WO) + p(`M${x} 42V5L${x + 4} 13V42z`, WD, NO + ' opacity=".5"')).join('') + p('M3 19h42v5H3zM3 32h42v5H3z', '#8a5a2c'),
        at(heart(), 19, 28, .92) + at(wrench, 33, 21, .92, 35),
        at(tower, 18, 24, 1.050) + at(shield(), 34, 31, .68),
        p('M2 34C10 26 38 26 46 34L44 45H4z', '#7a5432') + at(goblin(), 24, 21, .8) + p('M8 34C16 28 32 28 40 34 34 40 14 40 8 34z', '#5a3b22', NO) + [[9, 36, 4], [38, 37, 4.500], [24, 40, 3.500]].map(([x, y, r]) => e(x, y, r, r * .7, '#a9b4ba')).join('')],
      c: [at(rings('#ffe9a8'), 24, 24, 1) + at(tower, 24, 24, .85),
        at(tower, 16, 26, .85) + at(coin(s('M-3 3L3-3', GD, 2)), 34, 31, .85) + at(up('#7ee06a'), 35, 11, .6, 180),
        at(clock, 20, 26, 1.050) + at(hammer(), 35, 19, .7, 24),
        at(gear(), 17, 19, .85) + at(gear(GO, GD), 33, 32, .72) + at(gear('#d08a5a', '#8a5030'), 36, 11, .42),
        at(rays(GO, 12), 24, 24, 1.150) + at(star(), 24, 17, .85) + at(hammer(GO, GD), 24, 31, .72, 90)] },
    aander: {
      w: [at(hand(), 11, 30, .78, -14) + at(hand(), 37, 30, .78, 14, -1) + at(hand('#d4ffe6', TE), 24, 24, 1),
        at(ghost(), 12, 23, .72) + at(ghost(), 36, 23, .72) + [15, 24, 33].map((x, i) => e(x, 38, 6, 3.600, 'none', `stroke="${INK}" stroke-width="5"`) + e(x, 38, 6, 3.600, 'none', `stroke="${i % 2 ? GO : ST}" stroke-width="2.600"`)).join(''),
        at(speed('#d4ffe6'), 21, 25, .95) + at(ghost(), 29, 24, 1, 10),
        at(rays(RE, 10), 24, 24, 1.100) + at(ghost('#ff9a7a', '#c23a24', 1), 24, 24, 1.120),
        at(ghost('#7fd0ac', '#3f8f72'), 9, 20, .62) + at(ghost('#7fd0ac', '#3f8f72'), 39, 20, .62) + at(ghost(), 16, 28, .72) + at(ghost(), 32, 28, .72) + at(ghost('#e2fff0', TE), 24, 33, .72)],
      g: [at(ghost(), 21, 21, 1.050) + at(shield(), 32, 32, .7),
        at(bricks, 24, 20, 1.120) + at(ghost(), 12, 33, .62) + at(ghost(), 24, 33, .62) + at(ghost(), 36, 33, .62),
        at(burst('#4fd0a0', '#dfffe9'), 24, 24, 1.120) + at(ghost('#fff', TE, 1), 24, 25, .72),
        at(ogre, 33, 21, .88) + at(ghost(TE, TD, 1), 14, 29, .82),
        at(grave, 18, 29, .86) + at(ghost(), 32, 19, .8, 10) + at(up(), 41, 36, .5)],
      c: [at(ball('#7ef0c0', '#3fae8a', '#fff'), 14, 33, .8) + s('M14 25c-2-5 3-6 1-11', '#c8ffe4', 2.400) + at(scythe, 30, 25, 1.050),
        at(rays(VI, 10), 24, 24, 1.100) + at(skull('#d9c2ff', '#9a74d6', '#3a1f5c'), 24, 25, 1.080) + dots('#ff7af0', [[19, 23, 1.700], [29, 23, 1.700]]),
        at(pile, 24, 35, 1) + at(coin(at(skull(), 0, 0, .42)), 24, 17, 1.120),
        at(horn, 19, 27, 1) + s('M36 14c4 4 5 9 3 15M41 9c5 6 7 14 4 22', '#d4ffe6', 2.800),
        c(10, 32, 8, '#6fae3a') + c(38, 32, 8, '#6fae3a') + c(24, 37, 9, '#8fd04a') + at(skull(), 24, 20, .95) + c(15, 38, 5, '#b4e86a', NO) + c(33, 38, 5, '#b4e86a', NO)] }
  };
  // Rad 6 og 7: nye muligheter, så bildene viser hva som skjer
  const moon = p('M6-15A15 15 0 1 0 14 8 12 12 0 1 1 6-15z', '#fff3c9'), back = l('M17 12C20-6 4-14-8-9', '#b8f05a', 3) + p('M-5-16L-17-7-4-1z', '#b8f05a'), push = [-10, 0, 10].map(y => l(`M-6 ${y}H8`, '#ffe9a8', 3) + p(`M6 ${y - 5}L15 ${y} 6 ${y + 5}z`, '#ffe9a8')).join(''), cards = at(p('M-9-13H9V13H-9z', '#5ab4f0'), -7, 2, 1, -14) + at(p('M-9-13H9V13H-9z', CR), 7, 1, 1, 12) + at(star(), 7, 1, .5, 12);
  const mole = p('M-20 12C-14 2 14 2 20 12z', '#7a5432') + at(goblin('#8d7a6a', '#5f5046'), 0, -2, .7) + p('M-16 13C-8 6 8 6 16 13z', '#5a3b22', NO), net = s('M-14-14C-5-10 5-10 14-14M-14 14C-5 10 5 10 14 14M-14-14C-10-5-10 5-14 14M14-14C10-5 10 5 14 14M0-11V11M-11 0H11', INK, 4) + s('M-14-14C-5-10 5-10 14-14M-14 14C-5 10 5 10 14 14M-14-14C-10-5-10 5-14 14M14-14C10-5 10 5 14 14M0-11V11M-11 0H11', '#f6e3bf', 2);
  const MORE = {
    kriger: { w: [at(speed(), 19, 30, .95) + at(boot, 29, 29, .95) + at(moon, 12, 13, .55), at(burst('#d9b48a', '#f6e3bf'), 24, 33, 1) + l('M5 30C8 4 30 2 33 20', GO, 3.200) + at(boot, 33, 23, .75, 12)],
      g: [at(tower, 14, 30, .75) + at(helmet, 32, 32, .8) + at(back, 24, 15, .8), at(shield(), 24, 31, .95) + at(helmet, 13, 15, .78) + at(helmet, 35, 15, .78)],
      c: [at(tree, 13, 26, .9) + at(axe, 33, 28, .85, 18) + at(moon, 37, 10, .45), at(horn, 15, 27, .8) + at(push, 33, 24, .9)] },
    skytter: { w: [at(mole, 24, 31, 1.050) + at(rings('#ffe9a8'), 24, 13, .6), at(net, 24, 24, .8) + at(glass, 37, 34, .6)],
      g: [at(moon, 13, 12, .55) + at(eye, 24, 28, 1.100), at(ogre, 17, 27, .8) + at(aim, 17, 27, .6) + at(glass, 37, 24, .9)],
      c: [at(spy, 22, 31, .95) + at(two(flame()), 27, 2, .5), [[11, 15], [24, 11], [37, 15]].map(([x, y]) => at(arrow(), x, y, .6, 180)).join('') + at(helmet, 24, 34, .85)] },
    magiker: { w: [at(tree, 15, 26, .95) + at(flame(), 33, 28, .9) + at(moon, 38, 9, .4), at(flame(), 17, 27, .95) + at(glass, 36, 27, .95)],
      g: [at(heart(), 24, 26, 1) + at(snow(), 24, 25, .55) + at(moon, 40, 9, .4), at(ball(VI, VD, '#fff'), 24, 24, 1.700) + at(snow(), 24, 24, .85)],
      c: [at(cards, 24, 24, 1.150), at(ghost('#d9c2ff', '#8f68d0'), 11, 30, .55) + l('M14 20C18 8 28 8 32 16', VI, 2.600) + at(rays(VI, 8), 34, 27, .7) + at(staff(VI, '#fff'), 34, 27, .85, 10)] },
    bygger: { w: [at(speed(), 19, 30, .95) + at(boot, 29, 29, .95) + at(hammer(), 14, 13, .5, -30), at(cannon, 19, 28, 1, -10) + at(glass, 38, 24, .9)],
      g: [at(heart(), 20, 27, 1) + at(cup, 36, 17, .7), at(bricks, 24, 20, 1.120) + at(clock, 37, 35, .62)],
      c: [at(cards, 24, 24, 1.150), at(gear(), 18, 27, 1) + at(clock, 35, 20, .78)] },
    aander: { w: [at(speed('#d4ffe6'), 18, 28, 1) + at(cloud, 20, 11, .6) + at(ghost(), 31, 28, .85, 12), [[9, 14], [24, 10], [39, 14], [14, 29], [34, 29], [24, 37]].map(([x, y]) => at(ghost(), x, y, .48)).join('')],
      g: [at(moon, 11, 12, .5) + at(eye, 24, 31, 1) + at(ghost(), 35, 13, .55), at(ghost(), 24, 24, 1.350) + at(goblin(), 8, 40, .35) + at(goblin(), 40, 40, .35)],
      c: [at(mole, 24, 32, 1) + at(ghost(), 24, 11, .5), at(burst('#8f68d0', '#e3d2ff'), 14, 25, .8) + at(ghost(), 34, 25, .95)] }
  };
  for (const id in MORE) for (const w in MORE[id]) PICS[id][w].push(...MORE[id][w]);
  // Egenskapene. Styrke og ferdighet viser våpenet til helten
  const ARM = { kriger: sword(), skytter: bow + at(arrow(), 2, 0, .9, 90), magiker: staff(VI, '#fff'), bygger: hammer(), aander: scythe };
  const STATS = {
    dmg: me => at(burst('#ff7a3c', '#ffd98a'), 24, 24, 1.080) + at(ARM[me], 24, 24, .98, me === 'skytter' ? -20 : 32),
    hp: () => at(shield('#c9d4db', '#93a5b2'), 24, 25, 1.180) + at(heart(), 24, 23, .72),
    rate: me => at(speed(), 23, 24, .92) + at(ARM[me], 30, 23, .98, me === 'skytter' ? -20 : 24) + at(bolt(), 14, 32, .78, 8),
    move: () => at(wing, 15, 18, .95, -8) + at(boot, 28, 26, 1.080) + s('M3 34h9M2 40h12', '#fff', 2.400, .85)
  };
  // ---------- kreftene: tre fra KITS i engine.js og ult_ for den fjerde. freeze heter og ser forskjellig ut i hvert tema ----------
  const sun = (a, b, face = '') => Array.from({ length: 10 }, (_, i) => `<path d="M-3.600-12L0-21 3.600-12z" transform="rotate(${i * 36})" fill="${b}"/>`).join('') + c(0, 0, 11, a) + c(-3, -3.500, 3.200, '#fff8d8', NO + ' opacity=".8"') + face;
  const bell = p('M-13 10C-9 6-10-14 0-14S9 6 13 10z', GO) + p('M3-13.500C9-11 9 6 13 10H4C8 2 7-9 3-13.500z', GD, NO) + c(0, 13, 3.600, GD) + p('M-14 8h28v4h-28z', GD) + c(0, -16, 2.800, GO);
  const boulder = c(0, 0, 15, '#a3afb6') + p('M4-14.500A15 15 0 1 1-10 11C2 12 11 0 4-14.500z', '#74828b', NO) + s('M-9-5l5 3-1 5M3-9l3 4M2 6l5-2', '#4d5a62', 2);
  const man = p('M-10 18C-10 6 10 6 10 18z', '#c4502e') + c(0, 0, 7, '#f0c39a') + p('M-8.500 0C-9-12 9-12 8.500 0z', ST) + p('M2-9C8-8 8.500-4 8.500 0H4C5-3 4-7 2-9z', SD, NO), spear = l('M0 20V-12', WO, 2.200) + p('M-4-11L0-20 4-11z', ST);
  const swirl = c(0, 0, 17, '#3b2470') + c(0, 0, 13, '#6a45b8', NO) + s('M0 0C3-4 8-1 6 4 3 10-7 9-9 1-10-8 1-14 9-9', '#e3d2ff', 3) + s('M0 0C-3 3-6 1-5-2', '#e3d2ff', 2.400) + c(0, 0, 2.400, '#fff', NO);
  const waves = col => s('M-15-9A18 18 0 0 0-15 9M-20-13A25 25 0 0 0-20 13M15-9A18 18 0 0 1 15 9M20-13A25 25 0 0 1 20 13', col, 2.800, .95);
  const FREEZE = {
    troll: at(sun(GO, '#ff9d24', s('M-4 3c3 3 5 3 8 0', '#a8560c', 1.800) + dots('#a8560c', [[-4, -1, 1.500], [4, -1, 1.500]])), 24, 24, 1.060),
    orc: at(rays('#fff8d8', 12), 24, 24, 1.150) + at(sun('#fffbe6', GO), 24, 24, .8) + p('M21.500 14h5v7h7v5h-7v11h-5V26h-7v-5h7z', GO),
    scifi: at(rings('#5af4ff'), 24, 24, 1.020) + at(ball('#dffcff', '#7fe9f7', '#fff'), 24, 24, 1.150) + at(bolt('#2b62d8'), 24, 24, .62),
    medieval: at(waves('#ff8a2b'), 24, 24, .9) + at(bell, 24, 24, 1.020)
  };
  const POWERS = {
    eye: at(rays(GO, 10), 24, 24, 1.100) + p('M3 17C12 4 36 4 45 17L36 15 24 19 12 15z', '#8a5a2c') + at(eye, 24, 26, 1.080) + c(24, 26, 5.200, GO) + e(24, 26, 1.800, 4.600, INK, NO),
    storm: at(bolt(), 14, 33, .74, 8) + at(bolt('#fff6a8'), 34, 33, .74, -4) + at(cloud, 24, 14, 1.150) + at(bolt(), 24, 32, .84),
    roll: at(speed(), 22, 22, .95) + at(boulder, 29, 23, 1.050) + s('M5 43h38', '#fff', 2.200, .6) + dots('#c9b08a', [[9, 38, 2.400], [15, 40, 1.800], [5, 34, 1.500]]),
    fear: at(rays(VI, 10), 24, 24, 1.150) + at(ghost('#d9c2ff', '#8f68d0', 1), 24, 25, 1.200) + dots('#ff5a7a', [[19.200, 20.500, 1.900], [28.800, 20.500, 1.900]]),
    men: at(spear, 7, 24, .95, -6) + at(spear, 41, 24, .95, 6) + at(man, 15, 23, .86) + at(man, 33, 23, .86) + at(shield(), 24, 33, .72),
    net: at(goblin(), 24, 24, .8) + s('M5 5C17 10 31 10 43 5M5 5C10 17 10 31 5 43M43 5C38 17 38 31 43 43M5 43C17 38 31 38 43 43M24 9v30M9 24h30M12 12L36 36M36 12L12 36', INK, 4) + s('M5 5C17 10 31 10 43 5M5 5C10 17 10 31 5 43M43 5C38 17 38 31 43 43M5 43C17 38 31 38 43 43M24 9v30M9 24h30M12 12L36 36M36 12L12 36', '#f3e2b8', 1.900) + [[5, 5], [43, 5], [5, 43], [43, 43]].map(([x, y]) => c(x, y, 3, '#a9b6c0')).join(''),
    leap: at(burst('#d9b48a', '#f6e3bf'), 32, 38, .62) + l('M6 38C6 12 22 5 32 20', GO, 3.200) + at(boot, 31, 25, .88, 12) + s('M12 41h8M14 45h6', '#fff', 2, .7),
    mark: at(ogre, 24, 24, .92) + c(24, 24, 17, 'none', 'stroke-width="6"') + c(24, 24, 17, 'none', `stroke="${RE}" stroke-width="3.200"`) + l('M24 2v10M24 36v10M2 24h10M36 24h10', RE, 3),
    fire: [[12, 14, .56], [36, 11, .52], [24, 22, .74]].map(([x, y, k]) => at(flame(), x, y, k, 200)).join('') + [[12, 26], [36, 22], [24, 36]].map(([x, y]) => at(ball('#5a2a1c', '#3a1a12', '#ff9d24'), x, y - 3, .5)).join('') + s('M6 44h36', '#ff9d24', 3.400) + dots('#ffe58a', [[10, 40, 1.800], [38, 38, 1.800], [31, 41, 1.400]]),
    portal: at(rays(VI, 10), 24, 24, 1.100) + at(swirl, 24, 24, 1.180) + dots('#fff', [[7, 12, 1.500], [42, 35, 1.800], [40, 8, 1.200]]),
    wall: [10, 24, 38].map(x => at(p('M-5 20V-12L0-20 5-12V20z', WO) + p('M0-20L5-12V20H1z', WD, NO), x, 24, 1)).join('') + l('M4 38L44 18M4 18L44 38', '#c9975c', 4) + dots(ST, [[24, 28, 2]]),
    over: at(speed('#ffe34d'), 19, 24, .95) + at(cannon, 25, 28, 1.100, -10) + at(bolt(), 38, 13, .62) + at(up('#ffe34d'), 11, 11, .6),
    curse: at(grave, 24, 27, 1.050) + at(skull('#d9c2ff', '#9a74d6', '#3a1f5c'), 24, 25, .6) + s('M7 14c-3-4 2-6 0-10M41 14c3-4-2-6 0-10', VI, 2.600),
    soul: at(burst('#8f68d0', '#e3d2ff'), 24, 24, 1.150) + at(ghost('#fff', '#d9c2ff', 1), 24, 24, .84),
    hit: at(s('M-13-20L-5-8M-4-22L0-11M-20-11L-9-3', '#ffe58a', 3), 24, 22, .95) + at(boulder, 27, 25, .9) + at(burst(), 27, 42, .36),
    ult_kriger: at(waves('#ff6a3c'), 24, 23, .92) + at(helmet, 24, 23, 1.100) + e(24, 30, 3.400, 4.600, '#a8301f'),
    ult_skytter: [[10, 14], [38, 14], [17, 28], [31, 28]].map(([x, y]) => at(arrow(), x, y, .66, 188)).join('') + at(arrow(ST, GO), 24, 19, .95, 180) + s('M8 44h32', '#fff', 2.400, .7),
    ult_magiker: at(burst(IB, '#dff6ff'), 24, 24, 1.180) + at(snow(), 24, 24, .92),
    ult_bygger: p('M11 44L17 29H31L37 44z', '#8a979f') + p('M26 29H31L37 44H29z', '#5f6d76', NO) + at(cannon, 23, 21, .98, -12) + dots(GO, [[17, 41, 1.500], [31, 41, 1.500]]),
    ult_aander: at(ghost('#7fd0ac', '#3f8f72'), 9, 31, .74) + at(ghost('#7fd0ac', '#3f8f72'), 39, 31, .74) + at(ghost(), 24, 29, .95) + at(up('#e2fff0'), 9, 9, .55) + at(up('#e2fff0'), 39, 9, .55) + p('M16 14L15 5 20 9 24 3 28 9 33 5 32 14z', GO)
  };
  const svg = q => `<svg class="tv-pic" viewBox="0 0 48 48" aria-hidden="true"><g stroke="${INK}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke">${q}</g></svg>`;
  root.TowerPics = { talent: (me, way, i) => svg(PICS[me][way][i]), stat: (me, k) => svg(STATS[k](me)), power: (id, theme) => svg(id === 'freeze' ? FREEZE[theme] || FREEZE.troll : POWERS[id]), PICS, POWERS };
})(self);
