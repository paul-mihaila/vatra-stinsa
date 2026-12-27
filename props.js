'use strict';
/* Buildings and things of the village, drawn pixel by pixel like the trees and the well. Light comes from the upper left;
   0,0 is where a thing stands, y grows downward. They take the place of the older modelled pictures of the same name. */
const { OBJ, bakeProps, FLAMES } = (() => {
const px4 = (X, x0, y0, x1, y1, c, fn) => { const R = ramp6(c); for (let y = Math.round(y0); y <= y1; y++) for (let x = Math.round(x0); x <= x1; x++) { const t = fn ? fn(x, y) : 3; if (t !== null) X.p(x, y, R[idx6(t)]); } };
/** squared logs laid one on another, their ends crossing at the corners */
const logs = (X, x0, y0, x1, y1, c = '#5c4836', o = {}) => { px4(X, x0, y0, x1, y1, c, (x, y) => { const r = Math.floor((y1 - y) / 7), v = (y1 - y) - r * 7; if (o.top && y < o.top(x)) return null; return (v > 5.4 ? 4 : v > 3 ? 3.2 : v > 1 ? 2.4 : .6) + (hsh(x >> 2, y + r * 9) < .16 ? -.9 : 0) + (hsh(x >> 4, r) - .5) * .9 - (x - x0) / (x1 - x0) * .8 + (o.dk || 0); }); if (!o.plain) for (let y = y1 - 3, i = 0; y > y0 + 2; y -= 7, i++) if (i & 1) for (const x of [x0 - 2, x1 + 1]) if (!o.top || y > o.top(x) + 2) { X.disc(x, y, 3, 3, mix(c, '#c8a878', .25)); X.p(x, y, ramp6(c)[1]); } };
const stones = (X, x0, y0, x1, y1, c = '#565a64') => px4(X, x0, y0, x1, y1, c, (x, y) => { const r = Math.floor((y - y0) / 6), w = 9 + (r & 1) * 2, q = x + (r * 5), k = Math.floor(q / w), u = ((q % w) + w) % w, v = (y - y0) % 6; return u < 1 || v < 1 ? .5 : 2.6 + (hsh(k, r) - .5) * 1.8 + (v < 2.5 ? .7 : 0) - (u > w - 2.5 ? .7 : 0); });
/** shingles in rows, each a little different, the lower edge of every row in shade; l and r give the sides at height v */
const roof = (X, y0, y1, l, r, c, o = {}) => { const R = ramp6(c), M = ramp6('#46583a'), n = Math.round((y1 - y0) / 7); for (let y = Math.round(y0); y <= y1 + 2; y++) { const v = Math.min(1, (y - y0) / (y1 - y0)), a = Math.round(l(v)), b = Math.round(r(v)), row = Math.floor((y - y0) / 7), f = ((y - y0) % 7) / 7; for (let x = a; x <= b; x++) { const q = x + (row & 1 ? 4 : 0) + 800, k = Math.floor(q / 8), u = (q % 8) / 8, h = hsh(k * 3, row + (o.s || 0)), sc = Math.abs(u - .5); if (o.hole && o.hole(x, y, h)) continue; if (y > y1 && (sc > .3 || y > y1 + 1 && sc > .18)) continue; let t = 3.7 - v * .9 + (h - .5) * 1.7 - (x - a) / (b - a) * 1.1 + (f < .16 ? .5 : 0) - (f > .84 ? 1.7 : 0) - (u < .13 ? 1.2 : 0) - (f > .66 && sc > .34 ? 1.2 : 0); if (x < a + 2) t += .6; if (h < .03) t = .3; X.p(x, y, (o.moss && hsh(k >> 1, row >> 1) < o.moss && h > .3 ? M : R)[idx6(t)]); } } if (!o.bare) X.limb(l(0) - 2, y0 - 1, r(0) + 2, y0 - 1, 4.4, 4.4, mix(c, '#201820', .25), 'bark'); };
/** straw: long strands, uneven lower edge */
const thatch = (X, y0, y1, l, r, c, o = {}) => { const R = ramp6(c), M = ramp6('#46583a'); for (let y = Math.round(y0); y <= y1 + 6; y++) { const v = Math.min(1, (y - y0) / (y1 - y0)), a = Math.round(l(v)), b = Math.round(r(v)); for (let x = a; x <= b; x++) { const s = Math.round(x - (x - (a + b) / 2) * v * .22), h = hsh(s, 7), g = hsh(s, y >> 3); if (y > y1 + h * 6) continue; const lay = ((y - y0) % 19) / 19; let t = 3.6 - v * .7 + (g - .5) * 2 - (x - a) / (b - a) * 1.4 - (lay > .86 ? 1.5 : lay < .1 ? .7 : 0); X.p(x, y, (o.moss && hsh(x >> 3, y >> 2) < o.moss ? M : R)[idx6(t)]); } } };
const EMB = ['#ffd070', '#ff8a2a', '#c83a18', '#6a1c14'];
/** live coals showing through a crack */
const coals = (X, x, y, n, a = 0, s = 1) => { const r = rng(Math.abs(x * 31 + y * 7 + s) | 0); for (let i = 0; i < n; i++) { a += (r() - .5) * 1.1; x += Math.cos(a) * 1.6; y += Math.sin(a); X.p(x, y + 1, EMB[3]); X.p(x, y, EMB[r() < .22 ? 0 : r() < .6 ? 1 : 2]); } };
const beam3 = (X, x0, y0, x1, y1, w, c = '#2e2624') => X.limb(x0, y0, x1, y1, w, w * .8, c, 'bark');
const glass = (X, x, y, w, h, lit = 1) => { px4(X, x - w - 2, y - h - 2, x + w + 2, y + h + 2, '#4a382a', (i, j) => j < y - h ? 4 : 2.4); for (let j = y - h; j <= y + h; j++) for (let i = x - w; i <= x + w; i++) X.p(i, j, lit ? ['#ffe9a0', '#ffc650', '#f09a30', '#b8641e'][Math.min(3, Math.floor(Math.hypot((i - x) / w, (j - y - 2) / h) * 2.2 + hsh(i, j) * .6))] : hsh(i, j) < .15 ? '#22262e' : '#101218'); for (let j = y - h; j <= y + h; j++) X.p(x, j, '#3a2a20'); for (let i = x - w; i <= x + w; i++) X.p(i, y - 1, '#3a2a20'); };
const carved = (X, x, y0, y1, w, c = '#6a4e36') => { px4(X, x - w, y0, x + w, y1, c, (i, j) => { const u = (i - x + w) / (2 * w), tw = ((j + (i - x) * 1.4) % 8 + 8) % 8; return 4.2 - u * 2.6 + (tw < 2 ? -1.4 : tw < 4 ? .5 : 0); }); for (const y of [y0 + 5, (y0 + y1) >> 1, y1 - 7]) px4(X, x - w - 1, y, x + w + 1, y + 3, c, (i, j) => j === y ? 4.6 : j === y + 3 ? 1 : 3.4 - (i - x) * .2); };
const cross = (X, x, y, h, w, t, c = '#6a5642', rf0 = 1) => { X.limb(x, y, x, y - h, t, t, c, 'bark'); X.limb(x - w, y - h * .66, x + w, y - h * .66, t, t, c, 'bark'); for (const s of [-1, 1]) X.disc(x + s * w, y - h * .66, t * .62, t * .72, c); if (rf0) { X.limb(x, y - h - 4, x - w - 1, y - h * .82, t * .8, t * .6, '#4c3c46', 'bark'); X.limb(x, y - h - 4, x + w + 1, y - h * .82, t * .8, t * .6, '#3c3038', 'bark'); } };
const candle = (X, x, y, h = 5) => { X.limb(x, y, x, y - h, 2, 1.6, '#e8dcb8'); X.p(x, y - h - 2, '#fff2b8'); X.p(x, y - h - 3, '#ffc03a'); X.p(x, y - h - 4, '#ff8a2a'); X.p(x - 1, y - h - 2, '#ffa83a'); };
const earth = (X, x, y, rx, ry, c = '#54463c', s = 3) => { const R = ramp6(c), G = ramp6('#465038'); for (let j = -ry; j <= ry * .55; j++) for (let i = -rx - 2; i <= rx + 2; i++) { const e = (i / rx) ** 2 + (j < 0 ? (j / ry) ** 2 : (j / (ry * .55)) ** 2) + (hsh(i + s >> 1, j) - .5) * .16; if (e > 1) continue; const h = hsh(i + s * 7 >> 1, j + s >> 1); X.p(x + i, y + j, (e > .72 && h > .62 ? G : R)[idx6(2.7 - i / rx * 1.1 - j / ry * 1.3 + (h < .2 ? -1.2 : h > .85 ? 1 : 0))]); } };

/* ------------------------------------------------ the burnt house: what is left of the walls, the chimney, fallen rafters, coals */
/** the hearth wall of a house, alone against the sky */
const stack = (X, x, top, y = -20) => { stones(X, x - 13, top + 6, x + 13, y, '#4a4a52'); stones(X, x - 16, top, x + 16, top + 7, '#5a5a62'); px4(X, x - 7, top, x + 7, top + 3, '#1a1618', () => 1); };
const footing = (X, x0 = -89, x1 = 89) => stones(X, x0, -8, x1, 1, '#4e5058');
const rubble = (X, r, x0, x1, n) => { for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = -3 + r() * 9; X.disc(x, y, 1.5 + r() * 2.4, 1.2 + r() * 1.6, r() < .5 ? '#2c2626' : '#4c4644'); } };
const charred = (X, x0, x1, top, y1 = -6) => { logs(X, x0, -100, x1, y1, '#4a3c36', { top, dk: -.35 }); px4(X, x0, -100, x1, y1, '#1c1618', (x, y) => { const t = top(x); return y < t || y > t + 6 + hsh(x >> 1, 3) * 10 ? null : 1 + hsh(x, y); }); };
/** the door still stands, in its carved frame, and there is no house behind it */
const ruinDoor = X => {
  const r = rng(23), J = Array.from({ length: 24 }, () => r() * 7), j = x => J[(Math.floor((x + 96) / 8) + 24) % 24], top = x => x < -30 ? -20 - (x + 86) * .16 + j(x) : x < 30 ? -34 + j(x) : -52 + (x - 30) * .5 + j(x);
  px4(X, -70, -60, 84, -14, '#241e20', (x, y) => y < top(x) - 12 - (x > 20 ? 8 : 0) ? null : 1.1 + (hsh(x >> 1, y >> 2) - .5) * 1.2); stack(X, -60, -96); beam3(X, 44, -10, 84, -66, 5); beam3(X, 58, -10, 30, -58, 4.5, '#352b28');
  charred(X, -86, 86, top); px4(X, -17, -78, 17, -6, '#0e0b0e', () => .5); // the opening
  px4(X, -14, -72, 6, -6, '#7a3a30', (x, y) => ((x + 14) % 5 === 0 ? 1 : 2.8 + (hsh(x, y >> 2) - .5)) - (y > -22 ? (y + 22) * .12 : 0)); for (const y of [-60, -26]) px4(X, -14, y, 4, y + 2, '#2a2624', (x, q) => q === y ? 4 : 2); X.disc(2, -38, 2, 2, '#d8a840'); // the door, a little open
  for (let i = -3; i <= 3; i++) for (let q = -3; q <= 3; q++) if (Math.abs(i) + Math.abs(q) === 3 || !i && !q) X.p(-5 + i, -46 + q, '#c89a5a');
  carved(X, -20, -82, -4, 3, '#7a5c40'); carved(X, 20, -82, -4, 3, '#6a4e36'); X.limb(-28, -84, 28, -86, 7, 6, '#7a5c40', 'bark'); X.limb(-30, -88, 0, -101, 4, 4, '#4c3c36', 'bark'); X.limb(0, -101, 18, -93, 4, 3, '#2e2624', 'bark'); footing(X); stones(X, -20, -3, 20, 5, '#666a72'); beam3(X, 30, 6, 78, -8, 6, '#3a2e2a'); beam3(X, -80, 5, -36, -4, 5); rubble(X, r, -76, -26, 14); rubble(X, r, 28, 80, 12); for (const [x, y, n] of [[-66, -2, 7], [52, -12, 7], [70, 2, 6]]) coals(X, x, y, n, 0, 3);
};
/** the floor has fallen in: a cellar with its steps, its barrels and its hatch thrown back */
const ruinCellar = X => {
  const r = rng(41), J = Array.from({ length: 24 }, () => r() * 7), j = x => J[(Math.floor((x + 96) / 8) + 24) % 24], top = x => x < -46 ? -44 + (x + 86) * .5 + j(x) : x > 52 ? -62 + (86 - x) * .7 + j(x) : -4;
  px4(X, -84, -72, 84, -10, '#2a2224', (x, y) => { const t = -40 - Math.abs(x - 4) * .22 + j(-x); return y < t ? null : y < t + 6 ? .6 : 1.3 + (y % 7 === 0 ? -.8 : 0) + (hsh(x >> 1, y >> 2) - .5); }); stack(X, 22, -84); px4(X, 13, -36, 31, -20, '#0c090b', (x, y) => Math.hypot((x - 22) / 9, (y + 22) / 13) > 1 && y < -22 ? null : .4); coals(X, 15, -22, 9, 0, 7); // the oven mouth
  px4(X, -84, -12, 84, 4, '#4a4038', (x, y) => 1.8 + (hsh(x >> 3, y >> 1) - .5) - ((x + 90) % 11 === 0 ? 1.4 : 0)); charred(X, -86, -46, top); charred(X, 52, 86, top); footing(X, -89, -46); footing(X, 52, 89);
  // the hole
  for (let y = -26; y <= 8; y++) { const h = y < -18 ? 38 + (y + 26) : y > 3 ? 46 - (y - 3) * 2 : 46; for (let x = -42; x <= 48; x++) { if (Math.abs(x - 3) > h) continue; const e = h - Math.abs(x - 3) < 3 || y < -23 || y > 5; X.p(x, y, e ? ramp6('#5a5a62')[idx6(2 + hsh(x >> 2, y >> 1) * 2)] : ramp6('#1a1418')[idx6(y < -14 ? 2.4 : 1 + hsh(x >> 2, y >> 1) * .6)]); } }
  for (let i = 0; i < 5; i++) px4(X, -34 + i * 9, -20 + i * 5, -23 + i * 9, -16 + i * 5, '#666a72', (x, y) => y === -20 + i * 5 ? 4.2 : 2.2 - i * .35); // steps going down
  for (const [x, y] of [[22, 1], [35, -1]]) { px4(X, x - 6, y - 15, x + 6, y, '#6a4a30', (a, b) => Math.abs(a - x) > 6 - Math.max(0, 2 - Math.min(b - y + 15, y - b)) ? null : b === y - 12 || b === y - 4 ? .8 : 3 - (a - x) * .22); px4(X, x - 4, y - 16, x + 4, y - 14, '#8a6a48', () => 3.6); }
  X.poly([-70, 4, -48, -2, -42, -34, -64, -30], '#6a4e36', { folds: 4 }); X.ln(-66, -22, -44, -26, '#2a2624'); X.ln(-68, -8, -47, -12, '#2a2624'); X.disc(-56, -17, 2.4, 2.4, '#8a8478'); X.p(-56, -17, '#2a2624'); // the hatch
  beam3(X, -30, 8, 60, -30, 6.5, '#3a2e2a'); beam3(X, 60, 6, 84, -50, 5); rubble(X, r, 48, 84, 14); rubble(X, r, -86, -60, 8); coals(X, 62, -2, 8, 0, 5); coals(X, -80, -30, 5, 1, 5);
};
/** the roof came down whole, over everything they owned */
const ruinRoof = X => {
  const r = rng(67), J = Array.from({ length: 24 }, () => r() * 7), j = x => J[(Math.floor((x + 96) / 8) + 24) % 24], top = x => x < 10 ? -30 + (x + 86) * .1 + j(x) : -68 + (86 - x) * .1 + j(x);
  stack(X, 66, -108); px4(X, 10, -80, 84, -14, '#241e20', (x, y) => y < top(x) - 8 ? null : 1.1 + (hsh(x >> 1, y >> 2) - .5)); charred(X, -86, 86, top); footing(X);
  // the slope of shingles, leaning on the wall that held
  for (let q = 0; q < 60; q++) { const v = q / 59, x0 = -84 + v * 6, x1 = 62 + v * 8 - hsh(q >> 2, 5) * 7, R = ramp6('#5e3c36'); for (let x = Math.round(x0 + hsh(q >> 2, 9) * 8); x <= x1; x++) { const u = (x + 84) / 146, y = Math.round(-26 - u * 54 + q * (.52 + .1 * u)), row = Math.floor(q / 8), s = (x + (row & 1 ? 5 : 0) + 200) % 10, h = hsh(Math.floor((x + (row & 1 ? 5 : 0) + 200) / 10), row); if (h < .13 && q > 6) { X.p(x, y, '#1a1416'); continue; } X.p(x, y, R[idx6(3.2 + (h - .5) * 1.8 - (q % 8 > 6 ? 1.6 : 0) - (s === 0 ? 1 : 0) - (h > .8 ? 1.4 : 0))]); } }
  for (const x of [-60, -20, 22]) beam3(X, x, -4, x + 34, -52 - (x + 60) * .32, 4, '#241c1c'); X.limb(-86, -30, 64, -84, 6, 6, '#3a2c28', 'bark');
  // what is left of a household: a dowry chest, a cradle, a wheel, a pot
  px4(X, -58, -16, -30, 4, '#8a4434', (x, y) => y === -16 || y === 4 ? 4 : y === -10 ? 1 : 2.8 - (x + 44) * .05); X.disc(-44, -5, 3.4, 3.4, '#d8a850'); X.disc(-44, -5, 1.5, 1.5, '#3a5a72'); px4(X, -45, -12, -43, -9, '#d8a840', () => 4);
  X.limb(-10, 5, 14, 5, 3, 3, '#7a5c40'); X.poly([-11, -7, -7, 3, 11, 3, 16, -7], '#8a6a48', { folds: 3 }); X.limb(-12, -8, -12, -17, 3, 3, '#7a5c40'); X.poly([-8, -7, -4, -11, 8, -10, 13, -7], '#c8bca0'); 
  for (let a = 0; a < 40; a++) { const t = a / 40 * TAU; X.disc(40 + Math.cos(t) * 10, -5 + Math.sin(t) * 9.4, 1.4, 1.4, '#7a5c40'); } for (let a = 0; a < 6; a++) X.ln(40, -5, 40 + Math.cos(a * 1.05 + .3) * 9, -5 + Math.sin(a * 1.05 + .3) * 8.6, '#5a4230'); X.disc(40, -5, 2.4, 2.4, '#8a6a48');
  X.disc(66, 0, 6, 5.4, '#8a4a34'); X.limb(61, -5, 71, -5, 2.4, 2.4, '#a85c40'); rubble(X, r, -84, -62, 10); rubble(X, r, 50, 84, 10); for (const [x, y, n] of [[-72, -18, 7], [16, -46, 8], [54, -34, 6]]) coals(X, x, y, n, 0, 11);
};
const ruin = (sd, fl) => X => {
  const m = x => fl ? -x : x, r = rng(sd), J = Array.from({ length: 24 }, () => r() * 9), top = x => { const q = m(x), k = Math.floor((q + 90) / 8), j = J[(k + 24) % 24]; return q < -58 ? -66 + j : q < -22 ? -50 + (q + 58) * .5 + j : q < 22 ? -13 + j * .5 : q < 52 ? -34 + j - (q - 22) * .35 : -48 + j; };
  px4(X, -84, -84, 84, -14, '#241e20', (x, y) => y < top(-x) - 14 ? null : 1.1 + (hsh(x >> 1, y >> 2) - .5) * 1.2 + (y < top(-x) - 12 ? 1.6 : 0)); // the back wall, in the dark
  stones(X, Math.min(m(38), m(64)), -112, Math.max(m(38), m(64)), -20, '#4a4a52'); stones(X, Math.min(m(35), m(67)), -118, Math.max(m(35), m(67)), -111, '#5a5a62'); px4(X, Math.min(m(44), m(58)), -118, Math.max(m(44), m(58)), -115, '#1a1618', () => 1); // the chimney outlives the house
  beam3(X, m(-62), -56, m(40), -98, 6); beam3(X, m(-30), -34, m(42), -76, 5); beam3(X, m(-4), -12, m(16), -88, 5, '#352b28'); beam3(X, m(20), -18, m(50), -84, 5);
  logs(X, -86, -72, 86, -6, '#4a3c36', { top, dk: -.35 }); px4(X, -86, -72, 86, -6, '#1c1618', (x, y) => { const t = top(x); return y < t || y > t + 7 + hsh(x >> 1, 3) * 12 ? null : 1 + hsh(x, y); }); // scorched along the break
  const D = [m(-9), m(-37)].sort((a, b) => a - b); px4(X, D[0], -40, D[1], -6, '#0e0b0e', (x, y) => y < top(x) ? null : .6); X.limb(D[0], -6, D[0], top(D[0]) + 2, 4, 4, '#3c302a', 'bark'); X.limb(D[1], -6, D[1], top(D[1]) + 2, 4, 4, '#3c302a', 'bark'); const W0 = m(-66); if (1) { px4(X, W0 - 7, -40, W0 + 7, -25, '#0e0b0e', () => .5); X.limb(W0 - 8, -23, W0 + 8, -23, 2.6, 2.6, '#54443a'); }
  stones(X, -89, -8, 89, 1, '#4e5058'); beam3(X, m(-30), 4, m(34), -24, 6.5, '#3a2e2a'); beam3(X, m(4), 7, m(62), -4, 5.5); beam3(X, m(48), 6, m(70), -30, 5, '#352b28'); for (let i = 0; i < 26; i++) { const x = m(-6 + r() * 66), y = -3 + r() * 9; X.disc(x, y, 1.5 + r() * 2.4, 1.2 + r() * 1.6, r() < .5 ? '#2c2626' : '#4c4644'); }
  for (const [x, y, n] of [[14, -8, 8], [34, -14, 7], [-20, 0, 7], [52, 3, 9], [-70, -56, 5], [26, 5, 6]]) coals(X, m(x), y, n, 0, sd);
};
const house = straw => X => {
  logs(X, -84, -50, 84, -4, '#5c4836'); px4(X, -78, -48, 78, -12, '#b8ac94', (x, y) => 3.2 + (hsh(x >> 2, y >> 2) - .5) * 1.3 - (x + 78) / 156 * 1 - (y < -40 ? 1.6 : 0) + (hsh(x, y >> 3) < .02 ? -2 : 0)); px4(X, -78, -13, 78, -6, straw ? '#7a3a34' : '#3a5a72', (x, y) => 2.8 - x / 90 + (hsh(x >> 2, y) - .5)); stones(X, -88, -6, 88, 2);
  px4(X, -12, -42, 12, -4, '#4a3628', (x, y) => (Math.abs(x) === 12 || y === -42 ? 4 : (x + 12) % 6 === 0 ? .8 : 2.6 + (hsh(x, y >> 2) - .5))); X.disc(7, -22, 1.6, 1.6, '#d8a840'); glass(X, -44, -27, 10, 9); glass(X, 44, -27, 10, 9); for (const x of [-80, -27, 27, 80]) carved(X, x, -52, -1, 3); px4(X, -80, -17, -27, -15, '#7a5c40', () => 3.4); px4(X, 27, -17, 80, -15, '#6a4e36', () => 2.8); for (const x of [-70, -62, -54, -46, -38, 36, 44, 52, 60, 70]) X.limb(x, -15, x, -2, 2, 2, '#604632');
  if (straw) { thatch(X, -140, -50, v => -44 - v * 54, v => 44 + v * 54, '#8a7444', { moss: .07 }); X.limb(-46, -141, 46, -141, 6, 6, '#6e5a34', 'rag'); for (const x of [-30, -6, 20, 38]) { X.limb(x - 5, -146, x + 4, -128, 2, 1.6, '#54402c'); X.limb(x + 5, -146, x - 4, -128, 2, 1.6, '#54402c'); } } else { roof(X, -140, -50, v => -48 - v * 50 + Math.sin(v * 3.1) * 5, v => 48 + v * 50 - Math.sin(v * 3.1) * 5, '#6a4038', { moss: .06 }); } stones(X, 26, -158, 42, -124, '#666a72'); px4(X, 24, -161, 44, -157, '#6e727c', (x, y) => y < -159 ? 4 : 2.4);
};
const OBJ = {
  casa0: [214, 176, 107, 168, house(0)], casa1: [214, 176, 107, 168, house(1)], casaarsa: [200, 142, 100, 126, ruinDoor], casaarsa2: [200, 142, 100, 126, ruinCellar], casaarsa3: [200, 142, 100, 126, ruinRoof], casaarsa4: [200, 142, 100, 126, ruin(11, 1)],
  /* a wooden church of the north: two roofs one over the other, a tall thin spire */
  biserica: [214, 344, 107, 334, X => {
    logs(X, -80, -56, 80, -5, '#54402f'); stones(X, -86, -6, 86, 3); px4(X, -13, -42, 13, -4, '#120d10', (x, y) => y < -34 && (x * x) / 170 + (y + 30) ** 2 / 150 > 1 ? null : .8); for (let a = 0; a <= 20; a++) { const g = Math.PI * a / 20; X.disc(Math.cos(g) * 15, -31 - Math.sin(g) * 13, 2, 2, '#7a5c40'); } for (const x of [-15, 15]) X.limb(x, -31, x, -4, 3.6, 3.6, '#7a5c40', 'bark'); for (const x of [-48, 48]) { glass(X, x, -27, 6, 8); } for (const x of [-79, -30, 30, 79]) carved(X, x, -58, -2, 2.6);
    roof(X, -96, -54, v => -80 - v * 18, v => 80 + v * 18, '#463c4c', { moss: .05, bare: 1 }); roof(X, -176, -92, v => -34 - v * 54 + Math.sin(v * 3.1) * 7, v => 34 + v * 54 - Math.sin(v * 3.1) * 7, '#4c4054', { moss: .07, s: 3 }); logs(X, -20, -212, 20, -170, '#5c4632', { plain: 1 }); for (const x of [-9, 9]) { px4(X, x - 5, -200, x + 5, -182, '#0e0a10', (i, j) => j < -195 && (i - x) ** 2 / 26 + (j + 194) ** 2 / 30 > 1 ? null : .5); } X.limb(0, -181, 0, -171, 2, 2, '#c8a050'); for (const x of [-20, 0, 20]) carved(X, x, -212, -171, 2);
    roof(X, -226, -208, v => -17 - v * 13, v => 17 + v * 13, '#463c4c', { bare: 1 }); roof(X, -312, -224, v => -1 - v * v * 13 - v * 3, v => 1 + v * v * 13 + v * 3, '#4c4054', { bare: 1, s: 5 }); X.limb(0, -312, 0, -331, 2.6, 2.2, '#c8a050'); X.limb(-6, -325, 6, -325, 2.4, 2.4, '#c8a050');
  }],
  forja: [214, 160, 107, 148, X => {
    stones(X, -84, -74, 84, -10, '#3c3e46'); px4(X, -84, -74, 84, -56, '#141116', () => .8); stones(X, 26, -88, 74, -4, '#5c5e66'); px4(X, 33, -40, 67, -14, '#1a0c0a', () => .6); for (let y = -40; y <= -14; y++) for (let x = 34; x <= 66; x++) { const d = Math.hypot((x - 50) / 17, (y + 13) / 24) + (hsh(x, y >> 1) - .5) * .3; if (d < 1) X.p(x, y, ['#a83e18', '#7a2814', '#4e1a12', '#2e100e'][Math.min(3, Math.floor(d * 4))]); } for (let i = 0; i < 16; i++) { const x = 36 + i * 1.9; X.disc(x, -14 - hsh(i, 3) * 3, 2.4, 2, i % 3 ? '#3a2220' : '#c8501e'); } for (let i = 0; i <= 14; i++) X.disc(50 - 19 * Math.cos(i / 14 * Math.PI), -34 - 9 * Math.sin(i / 14 * Math.PI), 3, 3, '#74767e');
    beam3(X, -76, -58, 18, -58, 3.4, '#6a4e36'); for (const [x, k] of [[-66, 0], [-52, 1], [-38, 2], [-24, 0], [-8, 3]]) { X.ln(x, -57, x, -52, '#8a8478'); if (k === 0) { X.limb(x, -52, x, -36, 2, 2, '#7a5a3c'); X.limb(x - 5, -36, x + 5, -36, 5, 5, '#8e96a4'); } if (k === 1) for (const s of [-1, 1]) X.ln(x + s, -52, x + s * 4, -34, '#8e96a4'); if (k === 2) X.poly([x - 3, -52, x + 3, -52, x + 2, -36, x, -31, x - 2, -36], '#a4acba'); if (k === 3) { for (let a = 0; a < TAU * .85; a += .15) X.p(x + Math.cos(a - 1) * 6, -44 + Math.sin(a - 1) * 7, '#a4acba'); } }
    px4(X, -74, -26, -14, -21, '#7a5c40', (x, y) => y === -26 ? 4.4 : 2.8 + (hsh(x >> 2, y) - .5)); for (const x of [-70, -18]) X.limb(x, -21, x, -4, 4, 4, '#5a4230', 'bark'); X.limb(-62, -28, -50, -28, 3, 3, '#9aa2b0'); X.limb(-34, -29, -30, -29, 6, 6, '#8a5a3a'); X.disc(6, -9, 9, 5, '#5a4230'); X.limb(6, -9, 6, -18, 17, 18, '#5a4230', 'bark'); X.disc(6, -19, 8.6, 3.6, '#24404e'); stones(X, -90, -6, 90, 2); for (const x of [-86, 88]) carved(X, x, -76, 0, 3.4); carved(X, 18, -76, -3, 2.6);
    roof(X, -124, -74, v => -72 - v * 26, v => 72 + v * 26, '#5e3f3a', { moss: .05 }); stones(X, 38, -146, 62, -108, '#5c5e66'); px4(X, 35, -148, 65, -144, '#74767e', (x, y) => y < -146 ? 4 : 2.6);
  }],
  /* the old woman's hut: a crooked cone of moss and straw on a low round wall */
  coliba: [184, 178, 92, 160, X => {
    logs(X, -58, -46, 58, -2, '#4e4030', { plain: 1 }); for (const s of [-1, 1]) px4(X, s < 0 ? -68 : 56, -44, s < 0 ? -56 : 68, -6, '#3e3228', (x, y) => Math.abs(x) - 56 > 10 - Math.abs(y + 24) * .1 ? null : 1.8 + (hsh(x >> 1, y >> 2) - .5)); px4(X, -14, -44, 14, -2, '#241612', (x, y) => y < -34 && x * x / 200 + (y + 32) ** 2 / 150 > 1 ? null : .7); for (let y = -40; y < -3; y++) for (let x = -11; x <= 11; x++) { const d = Math.hypot(x / 11, (y + 8) / 32); if (d < 1 && x * x / 150 + (Math.min(0, y + 30)) ** 2 / 110 < 1) X.p(x, y, d < .4 ? '#ffc65a' : d < .7 ? '#d8842e' : '#7a3a1a'); } X.poly([-12, -42, -2, -42, -4, -22, -8, -10, -13, -6], '#6a5a48', { folds: 3, tx: 'fur' }); X.limb(-15, -2, -14, -40, 5, 4, '#5a4632', 'bark'); X.limb(15, -2, 14, -40, 5, 4, '#5a4632', 'bark');
    X.limb(30, -104, 38, -140, 8, 7, '#565a64'); X.limb(34, -141, 44, -139, 9, 8, '#6a6e78'); thatch(X, -142, -42, v => -2 - Math.pow(v, .8) * 80 + v * 4 - (1 - v) * 9, v => 6 + Math.pow(v, .85) * 74 - (1 - v) * 5, '#6a6440', { moss: .42 }); X.limb(-14, -140, -4, -156, 3, 1.6, '#54402c'); X.limb(2, -140, -12, -154, 3, 1.6, '#54402c'); for (const [x, y] of [[-40, -76], [-34, -73], [26, -92], [48, -62], [-10, -112]]) { X.limb(x, y, x, y - 3, 2, 2, '#d8ccb0'); X.disc(x, y - 4, 3.4, 2, '#8a3a34'); }
    for (const [x, c] of [[-46, '#8a7a3a'], [-34, '#6a4a7a'], [-25, '#5a7a4a'], [27, '#8a3a40'], [38, '#7a7a44'], [48, '#4a6a7a']]) { X.ln(x, -40, x, -33, '#8a7a5a'); X.poly([x - 1, -34, x + 1, -34, x + 4, -25, x, -21, x - 4, -25], c, { tx: 'fur' }); } for (const s of [-1, 1]) { const x = s * 78; X.limb(x, 4, x - s * 2, -40, 3, 2.4, '#5a4632', 'bark'); X.disc(x - s * 2, -45, 5, 4.6, '#c8c0a8'); X.p(x - s * 2 - 2, -45, '#141014'); X.p(x - s * 2 + 2, -45, '#141014'); X.ln(x - s * 2 - 1, -41, x - s * 2 + 2, -41, '#6a6252'); }
  }],
  poarta: [316, 176, 158, 162, X => {
    for (const s of [-1, 1]) { const a = s < 0 ? -130 : 42, b = a + 88; for (let x = a; x <= b; x += 11) px4(X, x, -66 + (x % 2 ? 2 : 0), x + 10, 3, '#4e3c2e', (i, j) => i === x ? .6 : 3.4 - (i - x) * .12 + (hsh(i, j >> 3) < .18 ? -1 : 0) + (hsh(x, 5) - .5)); const c = (a + b) / 2; X.limb(a, -56, b, -56, 5, 5, '#5e4836', 'bark'); X.limb(a, -8, b, -8, 5, 5, '#5e4836', 'bark'); for (let y = -21; y <= 21; y++) for (let x = -21; x <= 21; x++) { const d = Math.hypot(x, y), g = Math.atan2(y, x); if (d < 21) X.p(c + x, -32 + y, ramp6(d > 17 ? '#8a6a44' : '#6e2c2c')[idx6(d > 17 ? 3.6 - x * .06 - y * .05 : d < 5 ? 4.4 : Math.cos(g * 8) > .25 ? 3.6 - d * .06 : 1.2)]); } }
    for (const x of [-131, -42, 42, 131]) { carved(X, x, -112, 4, 7, '#6e5238'); stones(X, x - 11, 0, x + 11, 9); for (const y of [-92, -34]) for (let a = 0; a < 6; a++) X.p(x + Math.cos(a * 1.05) * 3, y + Math.sin(a * 1.05) * 3, '#c8a050'); } for (const s of [-1, 1]) for (let i = 0; i <= 12; i++) { const g = i / 12 * Math.PI / 2; X.disc(s * (5 + Math.cos(g) * 30), -76 - Math.sin(g) * 30, 3, 3, '#6a4e36'); } X.limb(-140, -110, 140, -110, 8, 8, '#6a4e36', 'bark'); for (let x = -136; x < 138; x += 8) X.p(x, -109, '#c8a050');
    roof(X, -148, -114, v => -128 - v * 22, v => 128 + v * 22, '#4c3e50', { moss: .08 }); for (const x of [-100, 0, 100]) { X.limb(x, -150, x, -160, 3, 2, '#7a5c40'); X.disc(x, -155, 2.6, 2.6, '#7a5c40'); }
  }],
  /* the hag's hollow: an oak wider than a house, split open at the foot */
  scorbura: [392, 336, 196, 304, X => {
    const r = rng(17), w = '#4a3e3a', br = (x, y, a, l, t, n) => { const z = pol(x, y, a, l); X.limb(x, y, ...z, t, t * .7, w, 'bark'); if (n) for (let i = 0; i < 2 + (r() < .4 ? 1 : 0); i++) br(...z, a + (i - .6) * (.55 + r() * .4), l * (.66 + r() * .16), t * .62, n - 1); else for (let i = 0; i < 5; i++) { const q = pol(z[0], z[1], a + r() * 2 - 1, r() * 12); X.map([['l.', 'Ld', 'l.', 'd.'], ['.l', 'ld', '.L']][i & 1], q[0], q[1], { l: '#28544e', L: '#3c7468', d: '#18302e' }); } };
    for (const [x, y, a, l, t] of [[-24, -120, 3.95, 50, 26], [-6, -132, 3.35, 54, 27], [18, -128, 2.75, 54, 27], [32, -112, 2.2, 50, 22]]) br(x, y, a, l, t, 3); for (const [x, y, x1, y1, t] of [[-40, -14, -104, 6, 22], [-30, -8, -66, 20, 20], [40, -14, 106, 4, 22], [30, -8, 72, 20, 20], [-8, -4, -24, 24, 18], [14, -4, 26, 24, 18]]) { const mx = (x + x1) / 2, my = (y + y1) / 2 - 7; X.limb(x, y, mx, my, t, t * .7, w, 'bark'); X.limb(mx, my, x1, y1, t * .7, 3, w, 'bark'); }
    X.limb(0, -34, 2, -70, 100, 90, w, 'bark'); px4(X, -56, -34, 56, 4, w, (x, y) => { const k = 50 + (y + 34) * .16 + (hsh(x >> 3, 2) - .5) * 3; return Math.abs(x) > k || y > 3 - Math.abs(x) * .06 + Math.sin(x * .35) * 2 ? null : 3 - x / 56 * 1.6 + (hsh(x >> 1, y >> 3) < .28 ? -1.1 : hsh(x >> 1, y >> 3) > .9 ? 1 : 0); }); for (const [x, y, x1, y1, t] of [[-46, -14, -92, 12, 20], [48, -14, 94, 11, 20], [-38, -6, -52, 22, 16], [40, -6, 56, 22, 16]]) { X.limb(x, y, (x + x1) / 2, (y + y1) / 2 - 5, t, t * .7, w, 'bark'); X.limb((x + x1) / 2, (y + y1) / 2 - 5, x1, y1, t * .7, 3, w, 'bark'); } X.limb(2, -64, 4, -132, 92, 66, w, 'bark'); for (let i = 0; i < 34; i++) { let x = -50 + r() * 100, y = -8 - r() * 110; const c = r() < .5 ? '#2a2326' : '#6a5a50', n = 8 + r() * 18; for (let k = 0; k < n; k++) { X.p(x, y - k, c); x += (r() - .5) * .8; } }
    for (let y = -84; y <= 12; y++) for (let x = -36; x <= 36; x++) { const u = x / (25 + Math.sin(y * .16) * 3 + (y > -20 ? (y + 20) * .16 : 0)), v = y < -36 ? (y + 36) / 44 : 0, d = u * u + v * v; if (d > 1.32 || y > 8 - Math.abs(x) * .1) continue; X.p(x, y, d > 1 ? (x < 0 ? '#8a786a' : '#5a4c46') : d > .8 ? '#1c1416' : d > .45 ? '#0c0a0e' : y > -10 ? '#12302e' : '#08080c'); } for (const [x, y] of [[-8, -46], [7, -46]]) { X.map(['.g.', 'gGg'], x - 1, y, { g: '#3a9a8a', G: '#c8fff0' }); } for (let i = 0; i < 9; i++) { const x = -22 + i * 5.4, l = 8 + r() * 16; X.limb(x, -72 + Math.abs(x) * .7, x + r() * 4 - 2, -72 + Math.abs(x) * .7 + l, 2.4, 1, '#54463e'); }
    for (const [x, y] of [[-47, -18], [45, -26], [-41, -62], [42, -70]]) { X.limb(x, y, x, y - 5, 2, 2, '#a8d8c8'); X.disc(x, y - 6, 5, 2.8, '#2a8a80'); X.p(x - 1, y - 7, '#a8fff0'); } for (const [x, y] of [[-30, 14], [38, 14]]) { X.disc(x, y, 5, 4.4, '#b8b098'); X.p(x - 2, y, '#141014'); X.p(x + 2, y, '#141014'); }
  }],
  /* ---- small things */
  /* where the Forest Hag goes under: a black hole, the lip of earth in front of it, and the ridge that runs ahead of her */
  groapa: [176, 76, 88, 38, X => { for (let y = -26; y <= 26; y++) for (let x = -78; x <= 78; x++) { const e = Math.hypot(x / 72, y / 23) + (hsh(x >> 2, y >> 1) - .5) * .12; if (e < 1) X.p(x, y, e > .86 ? '#2a1c16' : e > .7 ? '#180f0e' : '#0a0608'); } for (let i = 0; i < 26; i++) { const a = -Math.PI * i / 25, r = 4 + hsh(i, 2) * 4; X.disc(Math.cos(a) * 74, Math.sin(a) * 23, r + 1.5, r, i % 3 ? '#4a372a' : '#5e4836', 'fur'); } }],
  tarana: [184, 66, 92, 20, X => { for (let i = 0; i < 40; i++) { const a = Math.PI * (i / 39), r = 5 + hsh(i, 5) * 5, k = 1 + (hsh(i, 6) - .5) * .12; X.disc(Math.cos(a) * 76 * k, Math.sin(a) * 25 * k, r + 2, r, ['#4a372a', '#5e4836', '#3e2e26'][i % 3], 'fur'); } for (const [a, l] of [[.5, 20], [1.1, 14], [1.9, 16], [2.7, 22]]) { const x = Math.cos(a) * 76, y = Math.sin(a) * 25; X.limb(x, y, x + Math.cos(a) * l * .6, y - l * .7, 5, 3, '#6a5038', 'bark'); X.limb(x + Math.cos(a) * l * .6, y - l * .7, x + Math.cos(a) * l, y - l * .3, 3, 1.2, '#6a5038', 'bark'); } }],
  musuroi: [76, 50, 38, 34, X => { for (let i = 0; i < 30; i++) { const u = i / 29 * 2 - 1, h = (1 - u * u) * 17; for (let k = 0; k < 3; k++) X.disc(u * 27 + hsh(i, k) * 5 - 2, 3 - h * k / 2 + hsh(k, i) * 3, 4 + hsh(i, k + 4) * 2.6, 3.6, ['#3e2e26', '#54402f', '#6a523e'][k], 'fur'); } X.limb(-9, -8, 2, -18, 4, 3, '#6a5038', 'bark'); X.limb(2, -18, 12, -9, 3, 1.4, '#6a5038', 'bark'); X.ln(-3, -14, 1, 1, '#140c0c'); X.ln(1, 1, -2, 6, '#140c0c'); }],
  mormant: [60, 66, 30, 48, X => { cross(X, 0, -1, 32, 9, 4, '#6e5a46'); X.poly([-5, -22, 5, -22, 6, -16, 4, -9, 2, -16, -3, -15, -5, -8], '#c8bca4', { folds: 3 }); X.p(4, -11, '#a02a38'); X.p(-5, -10, '#a02a38'); earth(X, 0, 5, 21, 10); for (const [x, y] of [[-19, 7], [-12, 10], [-3, 11], [7, 11], [15, 9], [20, 6]]) X.disc(x, y, 3, 2.3, '#6a6c74'); candle(X, 9, 4, 4); }],
  cruce: [40, 56, 20, 44, X => { cross(X, 0, 1, 33, 9, 4, '#665240'); earth(X, 0, 3, 9, 4, '#4a3e36', 8); X.disc(-6, 4, 2.6, 2, '#6a6c74'); X.disc(6, 5, 2.2, 1.8, '#5a5c64'); }],
  /* a plain pine coffin, a little shorter than a man, broad at the shoulders, a cross cut into the lid */
  sicriu: [60, 34, 30, 22, X => { const c = '#7e6044', S = [[-23, -4.6], [9, -8], [23, -5], [23, 3], [9, 6], [-23, 2.6]]; earth(X, 0, 6, 26, 6, '#3c342e', 5); X.poly([-23, 2, 9, 5, 23, 2.4, 23, 7.6, 9, 11, -23, 7.6], '#4e3a2a', { fn: (u, v, x, y) => (hsh(x >> 3, y) < .3 ? -.8 : 0) }); X.poly(S.flat(), c, { fn: (u, v, x, y) => (hsh(x >> 2, y) < .22 ? -.8 : 0) - (Math.abs(v - .52) < .05 ? 1.2 : 0), fall: .4 });
    for (let i = 0; i < 6; i++) { const [x0, y0] = S[i], [x1, y1] = S[(i + 1) % 6]; X.ln(x0, y0, x1, y1, i < 2 ? '#b08a62' : '#5e452f'); } X.ln(-8, -.6, 15, -.8, '#3a281c'); X.ln(-8, .4, 15, .2, '#a8845c'); X.ln(8, -4.6, 8, 3.4, '#3a281c'); X.ln(9, -4.4, 9, 3.4, '#a8845c'); for (const [x, y] of [[-20, -2.6], [-20, 1], [20, -3], [20, 1.4], [8, -6], [8, 4.6]]) X.p(x, y, '#c8c0b0'); }],
  feriga: [66, 46, 33, 37, X => { const F = [[-1, 27, 17, '#22382a'], [1, 27, 18, '#1f3326'], [-.55, 22, 25, '#28442f'], [.6, 23, 24, '#25402c'], [.05, 5, 30, '#2c4c34'], [-1, 22, 8, '#38603c'], [1, 23, 9, '#33583a'], [-.4, 15, 15, '#406c42'], [.42, 16, 14, '#3a643e']]; for (const [d, L, H1, c] of F) { const R = ramp6(c), n = 30, s = Math.sign(d) || 1, w = Math.abs(d) < .1 ? 5 : L; for (let i = 2; i <= n; i++) { const t = i / n, x = s * w * t, y = -H1 * Math.sin(t * 2.25) * (1 - t * .15) + 1, q = (1 - t) * 5.6 * Math.min(1, t * 5) + 1; X.p(x, y, R[3]); if (i & 1) for (let j = 1; j <= q; j++) { X.p(x - s * j * .55, y - j * .8, R[j > q - 1.4 ? 5 : 4]); X.p(x + s * j * .25, y + j * .85, R[j > q - 1.4 ? 3 : 2]); } } } }],
  nicovala: [54, 48, 27, 38, X => { X.disc(0, 1, 13, 5, '#54402f'); X.limb(0, 1, 0, -11, 24, 22, '#54402f', 'bark'); X.disc(0, -12, 11, 4.4, '#8a6c4c'); X.disc(0, -12, 6, 2.2, '#6e543a'); X.poly([-8, -12, 8, -12, 5, -16, 5, -19, -5, -19, -5, -16], '#666e7c'); X.poly([-23, -26, -14, -28, 15, -28, 17, -21, 7, -18, -7, -18, -13, -22], '#8a94a4', { fall: 1.4 }); X.ln(-14, -28, 15, -28, '#d8e0ea'); X.limb(9, -31, 14, -29, 4, 4, '#6a7280'); X.limb(12, -30, 22, -36, 2.2, 2, '#7a5a3c'); }],
  troita: [110, 152, 55, 132, X => { stones(X, -20, 1, 20, 10, '#5e626c'); stones(X, -14, -7, 14, 1, '#6a6e78'); carved(X, 0, -96, -7, 3.6, '#7a5c40'); X.limb(-23, -66, 23, -66, 6.4, 6.4, '#74563c', 'bark'); for (const x of [-23, 23]) { X.disc(x, -66, 4.6, 5, '#7a5c40'); X.p(x, -66, '#c8a050'); } for (const s of [-1, 1]) X.limb(s * 3, -48, s * 16, -63, 3, 3, '#64482f', 'bark'); X.disc(0, -66, 9, 9.4, '#c8983e'); X.disc(0, -66, 6.6, 7, '#7a2a2c'); X.disc(0, -67, 3, 3.4, '#e0b89a'); for (let a = 0; a < TAU; a += .3) X.p(Math.cos(a) * 4.6, -68 + Math.sin(a) * 4.6, '#f0c860'); X.poly([-3, -63, 3, -63, 4, -59, -4, -59], '#3a5a8a');
    for (const s of [-1, 1]) for (let i = 0; i <= 44; i++) for (let j = 0; j < 9; j++) { const x = s * i, y = -112 + i * .62 + j, R = ramp6(s < 0 ? '#74423a' : '#5a332f'); X.p(x, y, R[idx6(j === 0 ? 4.6 : j > 7 ? .8 : (i % 8 === 0 && j > 1 ? 1.2 : 3.2) + (hsh(i >> 3, s) - .5) * 1.4)]); } X.limb(0, -112, 0, -122, 3, 2, '#c8a050'); X.limb(-4, -118, 4, -118, 2, 2, '#c8a050'); X.poly([-19, -63, -11, -63, -12, -48, -15, -44, -18, -49], '#d0c6ae', { folds: 3 }); for (const y of [-50, -53]) X.ln(-17, y, -12, y, '#a82a38'); for (const [x, h] of [[-9, 6], [-3, 4], [4, 7], [10, 4]]) candle(X, x, -7, h); }],
  capita: [92, 116, 46, 94, X => { X.limb(0, -60, 0, -92, 3, 2, '#5e4836'); thatch(X, -84, 6, v => -4 - Math.pow(v, .62) * 35 + Math.max(0, v - .8) * 26, v => 4 + Math.pow(v, .62) * 35 - Math.max(0, v - .8) * 26, '#8e7a44'); for (const [x, y] of [[-34, 11], [-20, 13], [8, 14], [26, 12], [36, 8]]) X.ln(x, y, x + 7, y - 3, '#8e7a44'); X.limb(27, 10, 14, -46, 2.4, 2.4, '#6a4e36'); for (const d of [-4, 0, 4]) X.ln(14 + d, -48, 12 + d, -58, '#7a6048'); }],
  bocsa: [150, 128, 75, 92, X => { const R = ramp6('#4a4038'), G = ramp6('#424c34'); for (let y = -74; y <= 18; y++) for (let x = -58; x <= 58; x++) { const w = y < 0 ? 57 * Math.pow(1 - Math.pow(-y / 76, 1.9), .62) : 57 * Math.sqrt(Math.max(0, 1 - (y / 19) ** 2)); if (Math.abs(x) > w + (hsh(x, y >> 1) - .5) * 2) continue; const h = hsh(x >> 2, y >> 1); X.p(x, y, (h > .7 && y > -56 ? G : R)[idx6(3 - x / 58 * 1.2 - (y + 74) / 92 * .8 + (h < .2 ? -1.2 : h > .9 ? .9 : 0))]); } X.disc(0, -74, 9, 3.6, '#1c1412'); for (let i = 0; i < 12; i++) X.p(-6 + i, -74 + (i % 3 - 1), EMB[i % 3]); for (const [x, y, n, a] of [[-34, -26, 14, .4], [12, -44, 12, .9], [22, -10, 16, -.2], [-14, -4, 10, .1], [-16, -56, 8, 1.2]]) { coals(X, x, y, n, a); coals(X, x + 1, y + 1, n, a, 2); } X.disc(-2, 9, 10, 7, '#0e090a'); for (let i = 0; i < 26; i++) X.p(-8 + i % 13, 9 + Math.floor(i / 13) * 2 + (i % 2), EMB[(i * 7) % 4]); for (let i = 0; i < 5; i++) { X.limb(38 + i * 5, 20 - i % 2 * 3, 60 + i * 2, 14 - i % 2 * 4, 6, 6, '#5e4836', 'bark'); } for (const s of [0, 12]) X.limb(-62 + s, 14, -34 + s, -58, 3, 2.6, '#6a5038', 'bark'); for (let i = 1; i < 7; i++) X.limb(-62 + i * 4, 14 - i * 10.3, -50 + i * 4, 14 - i * 10.3, 2.4, 2.4, '#7a5e42'); }],
  gardr: [110, 56, 54, 40, X => { const P = [[-44, -30, 26], [-26, -4, 24], [-6, 17, 13], [14, 34, 17], [38, 40, 30]]; for (const [x, t, h] of P) X.limb(x, 3, t, -h, 4.6, 3.2, '#3c3029', 'bark'); for (let k = 0; k < 6; k++) { const R = ramp6(k % 3 ? '#54422f' : '#3a2f28'), e = -44 + 30 - k * 3; for (let x = -47; x < e; x++) { const y = -2 - k * 3.4 + Math.round(Math.sin((x + 40) / 16 * Math.PI + (k & 1) * Math.PI)); X.p(x, y - 1, R[4]); X.p(x, y, R[3]); X.p(x, y + 1, R[1]); } } for (const [x, y, u, v] of [[-14, 6, 12, 2], [2, 9, 30, 5], [20, 4, 44, 9], [-20, 10, -2, 7]]) X.limb(x, y, u, v, 2.4, 2, '#4c3b2b', 'bark'); }],
  gard: [96, 50, 48, 38, X => { const P = [-40, -24, -8, 8, 24, 40]; P.forEach((x, i) => { X.limb(x, 3, x + (i % 3 - 1), -29 - (i * 7) % 5, 4.4, 3.4, '#5e4836', 'bark'); }); for (let k = 0; k < 8; k++) { const y0 = -2 - k * 3, R = ramp6(k % 3 ? '#6a5238' : '#584430'); for (let x = -44; x <= 44; x++) { const s = Math.sin((x + 40) / 16 * Math.PI + (k & 1 ? Math.PI : 0)), y = y0 + Math.round(s * .8 + Math.sin(x * .11 + k) * .7); if (P.some(p => Math.abs(p - x) < 2.4) && ((P.findIndex(p => Math.abs(p - x) < 2.4) + k) & 1)) continue; X.p(x, y - 1, R[4]); X.p(x, y, R[3]); X.p(x, y + 1, R[1]); } } }],
  car: [124, 76, 58, 56, X => { const wheel = (x, y, r, c) => { for (let a = 0; a < TAU; a += .04) for (let d = 0; d < 3; d++) X.p(x + Math.cos(a) * (r - d), y + Math.sin(a) * (r - d), ramp6(c)[idx6(d === 0 ? 1.4 : 3.4 - Math.sin(a) - Math.cos(a))]); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + .2; X.limb(x - Math.cos(a) * (r - 3), y - Math.sin(a) * (r - 3), x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3), 1.8, 1.8, c); } X.disc(x, y, 3.2, 3.2, '#8a6a48'); X.p(x, y, '#241a16'); }; wheel(-22, -2, 11, '#3c2e26'); wheel(20, -2, 11, '#3c2e26'); X.limb(30, -14, 62, 9, 4, 3, '#5e4836', 'bark'); X.poly([-42, -20, 36, -20, 42, -38, -48, -38], '#1c1614', { flat: .4 }); for (let i = 0; i < 24; i++) X.ln(-38 + i * 3.2, -36, -40 + i * 3.2 + hsh(i, 2) * 8, -42 - hsh(i, 5) * 6, i % 2 ? '#8e7a44' : '#6e5e36'); X.poly([-49, -37, 43, -37, 37, -13, -42, -13], '#5e4836', { fn: (u, v, x, y) => ((y + 37) % 8 === 0 ? -2.4 : 0) + (hsh(x >> 3, y >> 3) - .5) * 1.2 }); for (const [a, b] of [[-46, -41], [-4, -4], [40, 35]]) X.limb(a, -40, b, -12, 4, 4, '#74583e', 'bark'); wheel(-26, 2, 14, '#6a5038'); wheel(24, 2, 14, '#6a5038'); }],
  /* the way home: a post, a pointing board, a lantern someone keeps lit */
  portal: [70, 104, 32, 92, X => { earth(X, 0, 3, 13, 6); X.limb(0, 2, -1, -76, 5.4, 4.6, '#6a5038', 'bark'); X.poly([-22, -70, 14, -72, 26, -64, 14, -55, -22, -56], '#7e6042', { fn: (u, v, x, y) => (hsh(x >> 2, y) < .2 ? -1 : 0) }); for (const y of [-66, -61]) X.ln(-15, y, 10, y - 1, '#3a2a20'); X.disc(-17, -63, 1.4, 1.4, '#a4aebc'); X.limb(-1, -46, 15, -48, 3, 2.4, '#5e4836', 'bark'); X.ln(14, -46, 14, -42, '#8a8478'); X.poly([9, -42, 19, -42, 18, -26, 10, -26], '#3a3230'); for (let y = -39; y <= -28; y++) for (let x = 11; x <= 17; x++) X.p(x, y, Math.hypot((x - 14) / 3.6, (y + 32) / 6) < .7 ? '#fff0b0' : '#ffb03a'); X.limb(9, -43, 19, -43, 2.4, 2.4, '#5a504a'); X.disc(-7, 5, 3.4, 2.6, '#6a6c74'); X.disc(8, 6, 2.8, 2.2, '#5a5c64'); }],
  vatra: [132, 104, 66, 64, X => { const R = ramp6('#2e2624'); for (let y = -26; y <= 26; y++) for (let x = -38; x <= 38; x++) { const d = Math.hypot(x / 37, y / 25); if (d < 1) X.p(x, y - 4, R[idx6(1.6 + (hsh(x >> 1, y) - .5) * 2.2 + (d < .5 ? .8 : 0))]); } const st = i => { const a = i / 15 * TAU + .1, x = Math.cos(a) * 45, y = Math.sin(a) * 32 - 4, h = hsh(i, 4); X.disc(x, y + 2, 8.6 + h * 2, 7 + h * 1.6, ['#5c606c', '#6a6e7a', '#54565e'][i % 3]); X.disc(x - 1.4, y - 1.4, 5.4, 3.4, ['#747884', '#80848e', '#686a74'][i % 3], 'rag'); }; for (let i = 0; i < 15; i++) if (Math.sin(i / 15 * TAU + .1) < 0) st(i); for (const [a, b, c, d] of [[-24, 6, 8, -14], [24, 4, -8, -14], [-4, 12, 3, -16], [-20, -10, 18, 6]]) X.limb(a, b - 2, c, d, 6.4, 5, '#3a2c26', 'bark'); for (const [x, y, n, a] of [[-14, 2, 12, -.5], [6, 0, 12, .3], [-4, 8, 14, 0], [12, -8, 8, 1], [-18, -6, 8, .4]]) coals(X, x, y, n, a); for (let i = 0; i < 15; i++) if (Math.sin(i / 15 * TAU + .1) >= 0) st(i); }]
};
/* ------------------------------------------------ fire. Eight frames that close into a loop: noise streams upward through a shape
   that is wide and white at the foot and tears into tongues at the top. Every size is drawn at its own scale and never stretched. */
const HOT = ['#4a0f14', '#8e1f16', '#cc3c16', '#f0701e', '#ffa832', '#ffd866', '#fff3c0'], COLD = ['#10183e', '#1c3476', '#2a62b4', '#46a0e0', '#80d4f4', '#bcf0fc', '#f2ffff'];
const vn = (x, y, P) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = t => t * t * (3 - 2 * t), h = (i, j) => hsh(i + 31, ((j % P) + P) % P + 7), p0 = h(a, b) + (h(a + 1, b) - h(a, b)) * s(u), p1 = h(a, b + 1) + (h(a + 1, b + 1) - h(a, b + 1)) * s(u); return p0 + (p1 - p0) * s(v); };
/** T: tongues as [x, half width, height] */
const fire = (X, f, T, o = {}) => {
  const C6 = o.c || HOT, k = f / 8, top = Math.max(...T.map(t => t[2])), wide = Math.max(...T.map(t => Math.abs(t[0]) + t[1])) + 5, q = o.q || Math.max(4, wide * .34);
  for (let h = -2; h <= top * 1.2; h++) for (let x = -wide; x <= wide; x++) {
    const n = vn(x / q + 9, h / (q * 1.5) - k * 4, 4) * .66 + vn(x / (q * .5) + 3, h / (q * .75) - k * 8, 8) * .34; let e = -9;
    for (const [tx, tw, th, ph = 0] of T) { const v = h / (th * (1 + .1 * Math.sin(k * TAU + ph + tx))); if (v > 1.25) continue; const c = tx + Math.sin(v * 4.2 - k * TAU + ph) * v * tw * .42, w = tw * (v < .16 ? .74 + v * 1.6 : Math.pow(Math.max(0, 1.12 - v), .72) * 1.06); if (w < .4) continue; e = Math.max(e, 1 - Math.abs(x - c) / w - v * .34 + (n - .5) * (.55 + v * 1.7)); }
    if (e < .02) continue; const r = h < 0 ? e - .25 : e, t = r > .86 ? 6 : r > .68 ? 5 : r > .5 ? 4 : r > .32 ? 3 : r > .17 ? 2 : r > .07 ? 1 : 0; if (h < 0 && r < .1) continue; X.p(x, -h, C6[t]);
  }
  for (let s = 0; s < (o.sp ?? 2); s++) { const v = (k + s / (o.sp ?? 2)) % 1, y = top * (.7 + v * .6), x = Math.sin(v * 5 + s * 2.4) * wide * .4; X.p(x, -y, v < .5 ? C6[5] : C6[3]); if (v < .4) X.p(x, -y - 1, C6[4]); } // sparks torn off the tip
};
const FIRES = { foj: [[14, 20, 7, 17], [[0, 3.4, 11]], { sp: 1 }], foc: [[24, 38, 12, 34], [[0, 6.4, 24]], { sp: 1 }], fob: [[34, 44, 17, 39], [[-5, 6, 16, 2], [5, 6, 20, 4], [0, 8, 28]], { c: COLD, sp: 2 }], fom: [[36, 62, 18, 57], [[-6, 6, 22, 2], [6, 5.6, 26, 4], [0, 9, 42]], {}], fol: [[60, 92, 30, 86], [[-13, 9, 32, 1], [13, 9, 38, 3.4], [-3, 13, 64], [6, 9, 52, 5]], { sp: 3 }], fov: [[66, 74, 33, 68], [[-16, 7.6, 22, 1.2], [16, 7.6, 25, 3.8], [-7, 9, 38, 2.6], [8, 9, 42, 5], [0, 12, 52]], { sp: 4 }] };
for (const [n, [b, T, o]] of Object.entries(FIRES)) for (let f = 0; f < 8; f++) OBJ[n + f] = [...b, X => fire(X, f, T, o), 1];
/* a ball of fire thrown forward: white, then orange, then torn, then smoke. And smoke alone */
for (let f = 0; f < 8; f++) { const k = f / 7; OBJ['sufl' + f] = [48, 48, 24, 24, X => { const R0 = 5 + Math.sqrt(k) * 15; for (let y = -23; y <= 23; y++) for (let x = -23; x <= 23; x++) { const d = Math.hypot(x, y) / R0, a = Math.atan2(y, x), n = vn(x / 5 + f * 1.7 + 40, y / 5 + f * 2.3 + 40, 64) * .7 + vn(x / 2.6 + 80, y / 2.6 + f * 3 + 80, 64) * .3, e = 1.12 - d + (n - .5) * (.6 + k * 1.3) - k * k * .5; if (e < .06) continue; const h = e * 1.15 - k * .85; X.p(x, y, h > .62 ? HOT[6] : h > .42 ? HOT[5] : h > .24 ? HOT[4] : h > .06 ? HOT[3] : h > -.1 ? HOT[2] : h > -.24 ? HOT[1] : (x + y & 1) && k > .7 ? null : h > -.4 ? '#4a2426' : '#2c2226'); } }, 1];
  OBJ['fum' + f] = [48, 48, 24, 24, X => { const R0 = 7 + k * 14; for (let y = -23; y <= 23; y++) for (let x = -23; x <= 23; x++) { const n = vn(x / 6 + f * .5 + 20, y / 6 + f * 1.1 + 20, 64), e = 1 - Math.hypot(x, y) / R0 + (n - .5) * 1.1 - k * .22; if (e < .08) continue; if (k > .4 && ((x & 1) + (y & 1) * 2) / 4 < (k - .4) * 1.5 && (x + y) & 1) continue; X.p(x, y, e > .55 && y < 2 ? '#3e343c' : e > .3 ? '#2e272f' : '#211c24'); } }, 1]; }
/* a village house while it burns: the roof eaten through, coals along the edges of the holes. Flames stand in FLAMES */
const FLAMES = { casa0: [['fol', -34, -86], ['fom', 2, -116], ['fol', 44, -78], ['foc', -44, -28], ['foc', 44, -28], ['fom', -74, -54]], casa1: [['fol', -40, -84], ['fol', 30, -98], ['fom', -6, -124], ['fom', 70, -58], ['foc', -44, -28], ['foc', 44, -28]] };
const char = (X, x0, y0, rx, ry) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) { const i = (Math.round(y0 + y) + X.oy) * X.w + Math.round(x0 + x) + X.ox; if (!X.d[i]) continue; const e = Math.hypot(x / rx, y / ry) + (vn(x / 4 + 50, y / 4 + 50, 64) - .5) * .8; if (e > 1) continue; if (e < .62) X.p(x0 + x, y0 + y, hsh(x, y) < .1 ? '#8e1f16' : '#120b0e'); else if (e < .7) X.p(x0 + x, y0 + y, hsh(x, y >> 1) < .6 ? '#f0701e' : '#cc3c16'); else { const v = X.d[i], m = q => (v >>> q & 255) * .38 | 0; X.d[i] = (255 << 24 | m(16) << 16 | m(8) << 8 | m(0)) >>> 0; } } };
/* the church with nobody in it */
OBJ.bisericas = [...OBJ.biserica.slice(0, 4), X => { OBJ.biserica[4](X); for (const x of [-48, 48]) px4(X, x - 6, -35, x + 6, -19, '#120d10', () => .8); }];
for (const n of ['casa0', 'casa1']) { const b = OBJ[n]; OBJ['arde' + n[4]] = [...b.slice(0, 4), X => { b[4](X); for (const [k, x, y] of FLAMES[n]) if (y < -40) char(X, x, y - 4, k === 'fol' ? 24 : 15, k === 'fol' ? 15 : 10); else for (let j = -9; j <= 9; j++) for (let i = -10; i <= 10; i++) if (hsh(i >> 1, j >> 1) < .8) X.p(x + i, y + 1 + j, hsh(i, j) < .3 ? HOT[4] : HOT[3]); }]; }
/* chimney smoke, pale enough to be seen against the night: the same puffs in other greys */
for (let f = 0; f < 8; f++) { const b = OBJ['fum' + f]; OBJ['horn' + f] = [...b.slice(0, 4), X => { const p = X.p.bind(X), M = { '#3e343c': '#8c8a98', '#2e272f': '#686674', '#211c24': '#4c4a58' }; X.p = (x, y, c) => p(x, y, M[c] || c); b[4](X); }, 1]; }
function bakeProps(scene) { packPx(scene, 'obj', Object.entries(OBJ).map(([n, p]) => { const X = new Fx(...p); p[4](X); return { n, px: p[5] ? X : X.outline() }; })); }
/* the lairs of the first two bosses, what the bosses leave, and the hammer */
/* the fields round the mill */
const wheat = s => X => { const r = rng(s); for (let i = 0; i < 21; i++) { const x = -21 + i * 2.1 + r() * 2, h = 11 + r() * 7, b = (r() - .5) * 8, y0 = 2 - r() * 5, c = ['#8f7a42', '#a48c4a', '#75643a'][Math.floor(r() * 3)]; X.ln(x, y0, x + b * .4, y0 - h * .6, dark(c, .35)); X.ln(x + b * .4, y0 - h * .6, x + b, y0 - h, c); for (let k = 0; k < 7; k++) { X.p(x + b + k * b * .05, y0 - h - k, k & 1 ? '#d3ba72' : '#b39a55'); X.p(x + b + (k & 1 ? 1 : -1), y0 - h - k + 1, k & 1 ? '#e0c884' : '#8a7440'); } } };
const apple = s => X => { const r = rng(s); earth(X, 0, 2, 12, 4, '#3a3426', s); X.limb(0, 2, 1, -26, 8, 6, '#5a4634', 'bark'); X.limb(0, -22, -17, -44, 5, 3, '#5a4634', 'bark'); X.limb(1, -24, 18, -46, 5, 3, '#4e3c2e', 'bark'); for (const [x, y, a, b, c] of [[-17, -46, 17, 13, '#2c3f24'], [17, -48, 18, 13, '#2a3b22'], [0, -40, 16, 10, '#24341e'], [0, -61, 22, 15, '#3a522e'], [-13, -55, 13, 9, '#456036'], [12, -60, 12, 8, '#4a6639']]) X.disc(x, y, a, b, c, 'rag'); for (let i = 0; i < 90; i++) { const a = r() * TAU, q = Math.sqrt(r()), x = Math.cos(a) * q * 32, y = -52 + Math.sin(a) * q * 21; X.p(x, y, r() < .5 ? '#5c7a44' : '#22301c'); X.p(x + 1, y, r() < .5 ? '#4d6a38' : '#1e2a1a'); } for (let i = 0; i < 9; i++) { const x = -27 + i * 6.6 + r() * 4, y = -39 - r() * 26; X.disc(x, y, 2.4, 2.4, '#a8403a'); X.p(x - 1, y - 1, '#e08a6a'); } for (const [x, y] of [[-14, 4], [11, 6]]) { X.disc(x, y, 2.2, 1.9, '#7e3430'); X.p(x - 1, y - 1, '#c06a50'); } };
/** pieces of the broken cart, in the colours of the whole one. sq: how flat the wheel lies; left: how many of its five spokes */
const cartWheel = (X, x, y, r, sq, c, left = 5) => { const R = ramp6(c), end = left < 5 ? TAU * .84 : TAU; for (let a = .5; a < .5 + end; a += .03) for (let d = 0; d < 4; d++) X.p(x + Math.cos(a) * (r - d), y + Math.sin(a) * (r - d) * sq + (sq < .6 ? 2 : 0), R[idx6(d === 0 ? 1.2 : 3.6 - Math.sin(a) - Math.cos(a))]); for (let i = 0; i < left; i++) { const a = i * TAU / 5 + .7; X.limb(x, y, x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3) * sq, 2.4, 2, c); } X.disc(x, y, 4, 4 * Math.max(.6, sq), '#8a6a48'); X.p(x, y, '#241a16'); };
const cartSide = (X, a, b, c, d, h) => { const L = c - a, k = (d - b) / L; X.poly([a, b, c, d, c - 5, d + h * .3, c + 3, d + h * .5, c - 7, d + h * .7, c, d + h, a, b + h], '#5e4836', { fn: (u, v, x, y) => (Math.round(y - b - (x - a) * k) % 8 === 0 ? -2.4 : 0) + (hsh(x >> 3, y >> 3) - .5) * 1.2 }); for (const t of [.06, .45, .8]) X.limb(a + L * t, b + L * t * k - 3, a + L * t, b + L * t * k + h + 1, 4, 4, '#74583e', 'bark'); };
const plank = (X, a, b, c, d, h, i = 0) => X.poly([a, b, c, d, c, d + h, a, b + h], ['#5e4836', '#6a5038', '#54402f'][i % 3], { fn: (u, v, x, y) => (y - b - (x - a) * (d - b) / (c - a) < 1.5 ? 1.2 : 0) + (hsh(x >> 3, y) - .5) * 1.2 });
const sack = (X, x, y) => { X.disc(x, y - 6, 11, 8, '#7a6a50', 'rag'); X.disc(x - 3, y - 9, 5, 3, '#94835f', 'rag'); X.limb(x + 5, y - 13, x + 9, y - 16, 4, 3, '#5a4a36'); };
Object.assign(OBJ, {
  grau: [62, 48, 31, 42, wheat(3)], grau2: [62, 48, 31, 42, wheat(11)], pom: [92, 100, 46, 88, apple(4)], pom2: [92, 100, 46, 88, apple(9)],
  /* one cart, broken in three on its way to the mill. First its back: the bed down on a snapped axle, the load spilled across the road */
  baricada: [250, 116, 125, 92, X => { earth(X, 0, 2, 114, 10, '#3a3024', 4); X.disc(-52, -12, 30, 13, '#6e5e36', 'rag'); X.disc(-60, -18, 19, 8, '#8e7a44', 'rag'); for (const [a, b, c, d, w, k] of [[-120, -2, -74, -26, 7, '#5e4836'], [-116, -22, -66, 0, 6, '#54402f'], [118, 0, 62, -20, 7, '#5e4836'], [112, -20, 70, 4, 6, '#4e3c2e']]) X.limb(a, b, c, d, w, w * .8, k, 'bark');
    cartWheel(X, 40, -34, 19, 1, '#54402f'); X.poly([-42, -30, 30, -56, 46, -40, -34, -12], '#241c18', { flat: .5 }); cartSide(X, -46, -34, 36, -66, 22); cartSide(X, -36, -12, 50, -40, 25); X.limb(-46, -36, -36, 12, 5, 5, '#74583e', 'bark'); X.limb(-36, 6, 54, -16, 5, 4, '#6a5038', 'bark');
    cartWheel(X, -10, -14, 21, 1, '#74583e'); cartWheel(X, 88, -8, 21, .45, '#74583e', 3); for (const [x, y] of [[58, 0], [73, 5], [-86, 4], [-70, 7]]) sack(X, x, y); X.disc(40, 8, 14, 4, '#a8904e', 'rag'); X.limb(6, 10, 36, 6, 4, 3, '#7a5c40', 'bark'); }],
  /* then its body, turned right over: the boards of the bottom, both axles, one wheel still on */
  baricada2: [250, 116, 125, 92, X => { earth(X, 0, 2, 114, 10, '#3a3024', 7); for (const [a, b, c, d, w, k] of [[-118, 0, -60, -24, 7, '#5e4836'], [-114, -24, -64, 4, 6, '#4e3c2e'], [120, -4, 58, -22, 7, '#54402f'], [114, 4, 72, -28, 6, '#5e4836']]) X.limb(a, b, c, d, w, w * .8, k, 'bark');
    cartWheel(X, 44, -56, 18, .8, '#54402f'); X.poly([-60, -36, 58, -50, 70, -22, -54, -4], '#5e4836', { fn: (u, v, x, y) => ((y + Math.round(x * .12) + 80) % 8 === 0 ? -2.4 : 0) + (hsh(x >> 3, y >> 3) - .5) * 1.4 }); X.poly([-54, -4, 70, -22, 68, -8, -52, 8], '#3e3026', { fn: (u, v, x, y) => (hsh(x >> 2, y >> 3) - .5) * 1.2 }); X.poly([4, -36, 22, -39, 19, -26, 8, -22], '#17110f', { flat: .4 });
    for (const [a, b, c, d] of [[-60, -36, 58, -50], [-54, -4, 70, -22], [-36, -48, -28, 0], [42, -60, 52, -16]]) X.limb(a, b, c, d, 5, 5, '#7a5c40', 'bark'); X.limb(-37, -46, -39, -62, 4, 2, '#6a5038', 'bark'); cartWheel(X, 53, -18, 20, .85, '#74583e'); cartWheel(X, -84, -4, 20, .45, '#74583e', 4); sack(X, 84, 5); sack(X, 98, 1); X.limb(-30, 12, 4, 8, 4, 3, '#7a5c40', 'bark'); X.limb(18, 4, 38, 12, 4, 3, '#54402f', 'bark'); }],
  baricadar: [260, 74, 130, 52, X => { for (const s of [-1, 1]) { earth(X, s * 100, 4, 24, 7, '#3a3024', 4 + s); for (const [a, b, c, d, w, k] of [[80, 6, 122, -10, 7, '#5e4836'], [84, -10, 120, 6, 6, '#54402f'], [92, 10, 124, 2, 6, '#6a5038']]) X.limb(s * a, b, s * c, d, w, w * .8, k, 'bark'); } cartSide(X, 82, -12, 122, -24, 17); cartWheel(X, -100, -8, 19, .5, '#74583e', 3); sack(X, -84, 8); for (const [x, y] of [[-60, 8], [66, 12], [-52, 14]]) X.limb(x, y, x + 9, y - 2, 3, 2, '#6a5038'); }],
  /* the footbridge over the arm of the stream: what is left of it, and mended with the boards of the cart. It is anchored at its far end, so whoever walks on it is drawn over it */
  punte: [180, 120, 90, 62, X => { plank(X, -70, -40, 62, -31, 9); plank(X, -72, 34, -14, 38, 9); plank(X, 20, 36, 70, 31, 8); X.limb(-52, -12, -8, 6, 6, 4, '#4a3a2e', 'bark'); X.limb(24, -4, 58, 14, 5, 3, '#54402f', 'bark'); for (const [x, y, h] of [[-74, -34, 16], [74, -30, 12], [-76, 42, 18], [76, 40, 15]]) { X.limb(x, y, x + 1, y - h, 8, 6, '#6a5038', 'bark'); X.disc(x + 1, y - h, 3.4, 2, '#a8875a'); } }],
  puntea: [180, 126, 90, 20, X => { for (const x of [-60, 60]) X.limb(x, -4, x, 94, 7, 7, '#3a2c22', 'bark'); for (let i = 0; i < 10; i++) plank(X, -76 + hsh(i, 1) * 6, -5 + i * 10.4, 70 + hsh(i, 2) * 6, -5 + i * 10.4 + hsh(i, 3) * 2 - 1, 9, i); for (const [x, y] of [[-78, 2], [78, 2], [-78, 98], [78, 98]]) { X.limb(x, y, x, y - 14, 8, 6, '#6a5038', 'bark'); X.disc(x, y - 14, 3.4, 2, '#a8875a'); } }],
  /* and last the pole, with the front axle and the wheel that got this far */
  oiste: [150, 84, 78, 62, X => { earth(X, -18, 2, 34, 7, '#3a3024', 9); X.limb(-16, -6, 62, 10, 6, 4, '#6a5038', 'bark'); X.limb(50, 14, 58, 2, 3, 3, '#74583e', 'bark'); X.limb(-34, 6, -2, -26, 7, 6, '#5e4836', 'bark'); cartWheel(X, -2, -28, 18, .9, '#74583e'); cartWheel(X, -46, 4, 19, .45, '#6a5038', 4); sack(X, 18, 12); X.limb(-14, 14, 6, 12, 4, 3, '#54402f', 'bark'); }],
  /* a wattle fence that runs away from the eye */
  gardv: [36, 108, 18, 92, X => { for (let q = 0; q < 7; q++) for (let y = -58; y <= 5; y++) { const s = Math.round(Math.sin((y + 58) / 15.5 * Math.PI + q * Math.PI) * 2.6), R = ramp6(q % 3 ? '#74593c' : '#5c4832'); for (let d = -3; d <= 3; d++) X.p(s + d, y - 2 - q * 3.4, R[d < -1 ? 5 : d < 1 ? 4 : d < 3 ? 2 : 1]); } for (let k = 0; k < 5; k++) { const y = -57 + k * 15.5; X.limb(k % 2 ? 2 : -2, y, k % 2 ? 3 : -3, y - 30 - k % 3 * 2, 6, 4.6, '#86683f', 'bark'); } }],
  /* a signpost: this way to the mill */
  /* the gate at the end of the road of stone: two pillars, a worn lintel, and morning behind it */
  poartap: [250, 244, 125, 226, X => {
    earth(X, 0, 2, 112, 12, '#262a22', 4); /* morning: a pale sky, two lines of hills that the mist half hides, and the road going on into it */ for (let y = -178; y <= -1; y++) for (let x = -46; x <= 46; x++) { const u = -y / 178, n = (hsh(x >> 1, y >> 1) - .5) * .1, h1 = .56 + Math.sin(x * .09) * .05 + Math.sin(x * .23) * .02, h2 = .43 + Math.sin(x * .07 + 2) * .06, w = 9 + (1 - u / .4) * 26, v = u + n; X.p(x, y, u > h1 ? v > .9 ? '#e8b878' : v > .76 ? '#ffdc9c' : '#fff0c8' : u > h2 ? v > .5 ? '#d8bc90' : '#e6cca0' : u > .36 ? '#c4b088' : Math.abs(x - Math.sin(u * 9) * 5) < w ? hsh(x >> 2, y >> 1) > .3 ? '#c8baa0' : '#a89a82' : v > .2 ? '#a8a070' : '#8a8858'); }
    for (const s of [-1, 1]) { stones(X, s < 0 ? -84 : 46, -170, s < 0 ? -46 : 84, 0, '#7c7a74'); stones(X, s < 0 ? -92 : 40, -8, s < 0 ? -40 : 92, 6, '#8a887e'); stones(X, s < 0 ? -90 : 42, -178, s < 0 ? -42 : 90, -168, '#8a887e'); for (let i = 0; i < 9; i++) X.disc(s * (52 + hsh(i, s + 5) * 30), -4 - hsh(i, s + 9) * 56, 5, 3, '#5a6a42', 'fur'); }
    stones(X, -104, -204, 104, -178, '#86847a'); px4(X, -108, -208, 108, -203, '#9a988c', (x, y) => y < -206 ? 4.4 : 2.6); for (let a = 0; a < TAU; a += .12) X.p(Math.cos(a) * 9, -191 + Math.sin(a) * 9, '#3a3a38'); for (let a = 0; a < 8; a++) X.ln(0, -191, Math.cos(a * Math.PI / 4) * 7, -191 + Math.sin(a * Math.PI / 4) * 7, '#4c4c48'); for (const x of [-96, -88, 78, 92, 100]) X.limb(x, -204, x + 3, -186 + hsh(x, 1) * 22, 4, 2, '#5a6a42', 'fur');
  }],
  /* boundary stones: the signs on them were struck off; the second one is broken in two */
  hotar: [60, 92, 30, 80, X => { earth(X, 0, 2, 18, 6, '#262a22', 2); X.poly([-13, 2, -12, -58, -5, -68, 8, -66, 13, -56, 13, 2], '#7e7c76', { tx: 'fur' }); for (let i = 0; i < 26; i++) X.p(-7 + hsh(i, 2) * 14, -52 + hsh(i, 7) * 26, i % 3 ? '#4a4846' : '#a4a29a'); X.ln(-8, -44, 7, -48, '#3c3a38'); X.ln(-6, -34, 8, -30, '#3c3a38'); X.disc(-7, -3, 7, 4, '#5a6a42', 'fur'); }],
  hotar2: [84, 64, 34, 50, X => { earth(X, 4, 2, 26, 7, '#262a22', 2); X.poly([-13, 2, -13, -26, -6, -34, 2, -28, 8, -36, 13, -24, 13, 2], '#76746e', { tx: 'fur' }); X.poly([18, 6, 20, -6, 42, -10, 46, 0, 40, 8], '#7e7c76', { tx: 'fur' }); for (let i = 0; i < 12; i++) X.p(24 + hsh(i, 2) * 16, -5 + hsh(i, 7) * 9, '#4a4846'); X.disc(-8, -2, 6, 3, '#5a6a42', 'fur'); }],
  stalp: [60, 84, 30, 76, X => { earth(X, 0, 2, 9, 4); X.limb(0, 2, 0, -58, 5, 4, '#6a5038', 'bark'); X.poly([-19, -50, 19, -50, 19, -38, -19, -38], '#7e6042', { tx: 'bark' }); X.ln(-7, -44, 0, -48, '#241a12'); X.ln(0, -48, 7, -44, '#241a12'); X.ln(0, -47, 0, -40, '#241a12'); X.disc(0, -60, 3.4, 3, '#8a6a48'); }],
  /* the barn: great doors, a hay loft under the thatch */
  casah: [214, 176, 107, 168, X => { logs(X, -86, -66, 86, -4, '#5e4a36'); footing(X); px4(X, -30, -58, 30, -4, '#241a14', () => .8); for (const s of [-1, 1]) { const a = s < 0 ? -30 : 2, b = s < 0 ? -2 : 30; px4(X, a, -57, b, -4, '#6e543a', (x, y) => ((x - a) % 7 === 0 ? 1 : 3) + (hsh(x, y >> 3) - .5)); X.limb(a + 2, -10, b - 2, -52, 3.4, 3.4, '#8a6a48'); X.limb(a + 1, -8, b - 1, -8, 3, 3, '#8a6a48'); X.limb(a + 1, -54, b - 1, -54, 3, 3, '#8a6a48'); } for (const x of [-84, -34, 34, 84]) carved(X, x, -66, -4, 3, '#7a5c40'); for (const x of [-60, 60]) { px4(X, x - 9, -46, x + 9, -30, '#1a1410', () => 1); for (const d of [-5, 0, 5]) X.limb(x + d, -46, x + d, -30, 2, 2, '#6a5038'); }
    thatch(X, -146, -60, v => -58 - v * 42, v => 58 + v * 42, '#7e6c40'); px4(X, -15, -104, 15, -76, '#1a1410', (x, y) => y < -104 + Math.abs(x) * .7 ? null : 1); for (let i = 0; i < 46; i++) X.ln(-13 + hsh(i, 1) * 26, -76, -14 + hsh(i, 2) * 28, -84 - hsh(i, 3) * 9, i & 1 ? '#b39a55' : '#8f7a42'); X.limb(0, -112, 0, -122, 3, 3, '#5e4836'); X.limb(-19, -75, 19, -75, 4, 4, '#74583e', 'bark'); }]
});
const NEWOBJ = {
  moara: [300, 300, 150, 268, X => {
    const w = '#684e3b', k = '#100d15', b = (x,y,u,v,t,c=w) => X.limb(x,y,u,v,t,t,c,'bark'), fill = (l,t,r,d,c,f) => {
      for (let y=t;y<=d;y++) for (let x=l;x<=r;x++) X.p(x,y,f ? ramp6(c)[idx6(f(x,y))] : c);
    };
    fill(-110,-32,74,0,'#555460',(x,y) => {
      const j=y+32,i=x+160+((j>>3)&1)*7;
      return i%14===0 || j%8===0 ? .6 : 2+hsh(Math.floor(i/14),j>>3)*1.3+(j%8<3?.8:0);
    });
    fill(-105,-161,69,-32,'#59453a',(x,y) => {
      const v=(y+161)%7;
      return (v===0?4:v<3?3.2:v<5?2.3:.7)-.004*(x+105)+(hsh(x>>3,y)-.5)*1.4-(y<-137?1:0);
    });
    for (let y=-42;y>-147;y-=14) for (const x of [-107,71]) X.disc(x,y,4,4,w);
    for (const x of [-101,61]) b(x,-148,x,-32,8);
    for (const x of [-70,-15,38]) {
      fill(x-13,-133,x+13,-95,k);
      for (const s of [-14,14]) b(x+s,-135,x+s,-94,4);
      b(x-17,-94,x+17,-94,5);
      if (x!==-15) { b(x-13,-101,x+12,-120,6,'#735541'); b(x-12,-113,x+9,-128,4); }
      else for (let i=-9;i<11;i+=6) X.limb(x+i,-133,x+i,-124+hsh(i,2)*13,5,1,'#463738');
    }
    b(-106,-55,-76,-85,8); b(-115,-87,77,-87,10);
    fill(-37,-80,11,0,'#090911');
    fill(-25,-51,0,-12,'#122031',(x,y)=>y<-43?1:3);
    X.poly([-25,-12,-25,-22,-13,-26,-5,-36,0,-37,0,-12],'#26465e',{flat:1.55});
    X.poly([-25,-12,-12,-16,0,-26,0,-12],'#37657a',{flat:1.8});
    X.poly([-25,-12,0,-12,10,0,-37,0],'#234353',{flat:1.5});
    for (const x of [-40,14]) { b(x,-76,x,0,9); for (const y of [-71,-18]) b(x-5,y,x+5,y,3,'#877256'); }
    b(-49,-79,23,-79,8);
    for (const [x,y,h,c] of [[-32,-78,40,'#626676'],[-84,-145,33,'#713c40'],[-9,-94,26,'#723b40']])
      X.poly([x,y,x+16,y,x+15,y+h-9,x+11,y+h-17,x+8,y+h,x+5,y+h-14,x-3,y+h-3,x+1,y+12],c,{folds:3,tx:'rag'});
    // The broken ridge and exposed laths
    const sag=x=>Math.round(17*Math.max(0,1-((x+10)/83)**2)), R=ramp6('#624645');
    X.poly([-123,-151,-79,-230,43,-231,93,-151,14,-136,-44,-139],k,{flat:1});
    for (const x of [-69,-51,13,35]) b(x,-230,x-9,-154,5,'#433133');
    for (let y=-242;y<=-152;y++) {
      const v=(y+242)/90,j=Math.floor((y+242)/7),f=(y+242)%7;
      for (let x=Math.round(-77-51*v);x<=47+50*v;x++) {
        const q=x+160+(j&1)*4,i=q>>3,u=q%8,h=hsh(i,j),z=y+sag(x);
        if (((x+58-u)**2+(y-f+204)**2<340 || (x-u-21)**2+(y-f+194)**2<220) && h>.12 || j===12&&h<.18) continue;
        X.p(x,z,(hsh(i>>1,j>>1)<.09?ramp6('#51543c'):R)[idx6(3.4-v*.6-x*.005+(h-.5)*1.6-(u===0?1:0)-(f===6?1.8:0)+(f===0?.6:0))]);
      }
    }
    for (let x=-80;x<48;x+=8) b(x,-244+sag(x),x+8,-244+sag(x+8),5,'#583f38');
    // Sacking and runner stone
    for (const [x,y] of [[-99,-4],[-84,4]]) {
      X.disc(x,y-13,13,15,'#928068','rag'); X.poly([x-9,y-36,x+6,y-33,x+3,y-26,x+10,y-17,x-11,y-17,x-4,y-26],'#958369',{folds:3});
      b(x-5,y-26,x+4,y-26,3,'#53342c'); X.poly([x-7,y-14,x+1,y-17,x-2,y-13,x+4,y-11,x-5,y-10],k);
    }
    X.disc(-64,-18,21,23,'#515059'); X.disc(-58,-18,20,23,'#89857b');
    for (let i=0;i<12;i++) { const a=i*TAU/12; X.ln(-58+7*Math.cos(a),-18+8*Math.sin(a),-58+18*Math.cos(a+.24),-18+21*Math.sin(a+.24),'#494451'); }
    X.disc(-58,-18,5,6,k); X.poly([-58,-20,-55,-30,-51,-29,-48,-40,-49,-26,-53,-27],k);
    // Two rims, bucket boards and iron pins
    const P=(i,r,d=0)=>[84+d+Math.cos(i*TAU/20+.09)*r,-59+Math.sin(i*TAU/20+.09)*r];
    for (const d of [-13,0]) {
      for (let i=0;i<20;i+=2) b(84+d,-59,...P(i,i===18?23:50,d),7,d?'#38282a':w);
      for (let i=0;i<20;i++) {
        if (i===17 || i===18) continue;
        if (!d && ![1,6,12,16,19].includes(i)) {
          X.poly([...P(i-.23,49),...P(i-.23,61),...P(i+.23,61),...P(i+.23,49)],'#77573e',{tx:'bark'});
          X.poly([...P(i-.23,61,-13),...P(i+.23,61,-13),...P(i+.23,61),...P(i-.23,61)],'#644832');
          b(...P(i-.23,61),...P(i+.23,61),2,'#866448');
        }
        b(...P(i,50,d),...P(i+1,50,d),9,d?'#3c2c2a':'#74563d');
        X.disc(...P(i,50,d),1.7,1.7,'#858076');
      }
    }
    X.disc(84,-59,13,13,'#392c2a'); X.disc(86,-60,10,10,'#856344','bark'); X.disc(88,-60,6,6,'#565662');
  }],
  vizuina: [330, 250, 165, 214, X => {
    const k='#09080e',w='#72523d',bone='#c2b598',r=rng(43),b=(x,y,u,v,t,c=w)=>X.limb(x,y,u,v,t,t,c,'bark');
    const rock=(x,y,a,h,c='#50505b')=>{
      const skew=r()*.55-.28, tilt=r()*.35-.17, p=(...A)=>A.map((v,i)=>i&1?y+v*h+tilt*A[i-1]*a:x+(v+skew*A[i+1])*a),f=(u,v,i,j)=>hsh(i>>1,(j+(i>>1))>>2)<.1?-.55:0;
      X.poly(p(-1,0,-.96,-.48,-.51,-.82,-.18,-1,.53,-.94,.76,-.55,1,-.38,.94,-.08,.32,.04),c,{fn:f,fall:1.6});
      X.poly(p(-.18,-1,.53,-.94,.27,-.8,-.4,-.69,-.96,-.48,-.51,-.82),c,{flat:2.4,fn:f});
      X.poly(p(.53,-.94,.76,-.55,1,-.38,.94,-.08,.32,.04,.48,-.34,.16,-.51),c,{flat:.7,fn:f});
      X.poly(p(-.4,-.69,.27,-.8,-.19,-.66,-.48,-.32,-.38,-.58,-.8,-.44),c,{flat:.85});
    };
    X.poly([-141,-8,-98,-124,-30,-160,80,-131,138,-9,45,-1,-50,0],k,{flat:0});
    for (const A of [[-45,-95,53,102],[26,-89,52,84],[-88,-45,39,113],[87,-50,37,96],[-22,-104,40,52],[41,-95,38,43],[-112,-9,34,90],[115,-11,32,97],[-79,-8,27,105],[78,-7,30,91],[-132,-4,25,48],[129,-5,25,54]]) rock(...A);
    X.poly([-48,-5,-42,-82,-27,-102,32,-99,47,-70,48,-7,26,-2,-29,-3],'#050408',{flat:0});
    for (const [x,y,t] of [[-47,-176,1],[-92,-116,-1],[34,-155,1],[88,-121,-1],[110,-80,1],[-113,-68,1]]) {
      X.poly([x,y,x+7*t,y+12,x+3*t,y+13,x+9*t,y+32,x,y+11,x+4*t,y+10],'#292534');
      X.ln(x+3*t,y+14,x-9*t,y+20,'#252231');
    }
    for (const s of [-1,1]) {
      b(56*s,-66,27*s,-101,10,'#574032'); b(63*s,-3,52*s,-102,15);
      for (const y of [-89,-84,-24]) b(s*(55+y*.11),y,s*(71+y*.11),y-2,3,'#484550');
      X.poly([s*57,-78,s*60,-61,s*57,-64,s*61,-32,s*55,-69,s*58,-66],k);
    }
    b(-73,-109,70,-102,17);
    for (const x of [-55,54]) X.disc(x,-106,3,3,'#686771');
    X.poly([-70,-112,-36,-109,-45,-111,-17,-107,-52,-110],k);
    for (const x of [23,30,37]) { X.limb(x,-114,x-10,-96,3,.6,k); X.ln(x+2,-114,x-9,-97,'#c49365'); }
    for (const x of [-8,-4,5]) b(x,-115,x+1,-99,2,'#94724c');
    X.disc(0,-95,12,11,bone); X.limb(-4,-104,2,-109,2,2,'#90704e'); X.limb(2,-109,7,-102,2,2,'#90704e'); X.poly([-13,-98,13,-98,14,-88,7,-85,5,-72,-5,-72,-7,-85,-14,-89],bone);
    for (const s of [-1,1]) {
      X.disc(8*s,-92,4,4,k); X.limb(4*s,-94,11*s,-98,2,3,bone); X.limb(5*s,-78,5*s,-68,3,.6,bone); X.limb(13*s,-90,8*s,-83,2,1,bone);
      X.ln(3*s,-88,2*s,-79,'#85745e');
    }
    X.disc(0,-75,3,3,k); X.ln(-3,-74,0,-71,k); X.ln(3,-74,0,-71,k);
    for (let i=0;i<32;i++) rock((i&1?1:-1)*(57+r()*84),-7+r()*13,4+r()*14,5+r()*19);
    for (const [x,y] of [[-84,-151],[-56,-185],[63,-128],[110,-99],[-118,-76],[131,-49],[-100,-21],[57,0]]) for (let i=-5;i<=5;i++) X.limb(x+i,y,x+i*2-4,y-4-r()*13,1.5,.4,i%3?'#746145':'#998157');
    const P=(i,d)=>[91+d*Math.cos(i*.3927+.17),-22+d*.91*Math.sin(i*.3927+.17)];
    for (let i=0;i<16;i++) {
      if (!(i&1)) b(91,-22,...P(i,i===12?10:27),3);
      if (i<10||i>13) b(...P(i,27),...P(i+1,27),5,w);
    }
    X.disc(91,-22,7,6,'#896849'); X.disc(92,-22,3,3,'#383342');
    for (const [x,y,u,v] of [[-72,3,-47,-4],[-49,5,-31,1],[32,-4,53,3],[-81,-17,-65,-9]]) {
      X.limb(x,y,u,v,3,3,bone);
      for (const j of [-2,2]) { X.disc(x,y+j,2,2,bone); X.disc(u,v+j,2,2,bone); }
    }
  }],
  m_zale: [36,36,18,25,X=>{
    for (let j=0;j<6;j++) for (let i=0;i<5-(j>3?j-3:0);i++) X.map(['.HH.','L..m','m..d','.dd.'],-14+i*4+(j&1)*2,-12+j*3,{H:'#b6b9b8',L:'#828a90',m:'#585465',d:'#343043'});
    X.poly([-5,-14,8,-17,13,-12,10,-1,3,-4,-4,-2],'#808492');
    X.ln(-5,-14,8,-17,'#d4d1cb'); X.ln(8,-16,3,-5,'#414052'); X.disc(-2,-11,1.5,1.5,'#353444');
  }],
  m_curele: [36,36,18,25,X=>{
    for (const [x,y,u,v] of [[-13,1,6,-17],[-9,6,9,-14],[-3,7,14,-12]]) {
      X.poly([x,y,u,v,u+1,v+6,x+4,y+2],'#ab5934'); X.ln(x,y,u,v,'#cf8955');
      for (let i=3;i<8;i+=3) X.p(x+i,y-i+2,'#321720');
    }
    for (let i=0;i<3;i++) X.limb(-5+i*2,-10-i,5+i*2,-1-i,2,2,i===1?'#70442c':'#c7a466'); X.disc(1,-7,2,2,'#e1bc77');
  }],
  m_petice: [36,36,18,25,X=>{
    for (const [x,y,c] of [[-12,3,'#554581'],[-10,-2,'#494c92'],[-13,-7,'#7968ab']]) {
      X.poly([x,y,x+6,y-7,x+24,y-5,x+25,y+3,x+4,y+5,x,y+3],c,{tx:'rag'});
      X.ln(x+1,y+2,x+23,y,c);
      for (let i=3;i<23;i+=4) X.ln(x+i,y+1,x+i+1,y+3,'#c4b1bf');
    }
  }],
  m_piatra: [36,36,18,25,X=>{
    X.poly([-13,-6,-8,-14,3,-18,11,-17,9,2,5,7,-13,1],'#989ca3');
    X.poly([-13,-6,-8,-14,3,-18,11,-17,7,-4,4,-1],'#bfc4c2');
    for (let i=0;i<3;i++) X.ln(-10+i*6,-10-i*3,-4+i*4,-6-i,'#747885');
    for (const [x,y,u,v] of [[4,-17,0,-10],[0,-10,3,-8],[3,-8,-2,-3],[-2,-3,-1,3]]) { X.ln(x-1,y,u-1,v,'#344762'); X.ln(x,y,u,v,'#90d7ef'); }
  }],
  m_blana: [36,36,18,25,X=>{
    X.limb(-8,-10,7,-11,13,14,'#5d6168','fur'); X.disc(-9,-10,6,7,'#868787'); X.disc(-9,-10,4,5,'#32323c'); X.disc(-8,-9,2,3,'#62656a');
    X.limb(8,-10,9,-1,8,9,'#51535e','fur'); X.limb(9,-1,2,4,9,7,'#5e6068','fur'); X.limb(2,4,-6,5,7,1,'#a09f98','fur');
    X.limb(-1,-17,0,-5,3,3,'#825438');
  }],
  m_radac: [36,36,18,25,X=>{
    X.poly([3,-14,10,-4,8,2,1,4,-3,-3],'#dc801d'); X.disc(4,-2,5,6,'#ed901c'); X.limb(2,-5,1,-2,2,2,'#ffe7a0');
    for (const [x,y,u,v,a,b] of [[-13,-20,-6,-11,2,8],[-6,-11,-8,-2,8,6],[-8,-2,0,6,6,4],[0,6,9,5,4,1],[-6,-10,6,-15,6,3],[6,-15,12,-6,3,1],[-7,-6,-14,2,4,1],[5,-15,3,-20,3,2],[3,-20,7,-23,2,1],[-9,-9,-14,-9,3,1],[12,-6,9,1,3,1],[-6,-3,3,1,4,1]]) X.limb(x,y,u,v,a,b,'#67402c','bark');
  }],
  ciocan: [54,54,27,40,X=>{
    X.poly([-22,-6,-14,-11,16,-10,22,-5,20,3,-17,4,-23,1],'#696874'); X.disc(0,-6,21,4,'#87837e');
    X.poly([-18,-22,-9,-22,-5,-19,12,-20,18,-16,13,-14,16,-11,5,-8,-8,-10,-17,-7],'#4f5361');
    X.poly([-18,-22,-11,-26,13,-24,18,-16,7,-18,-9,-18],'#9399a1');
    X.poly([-18,-22,-12,-20,-12,-9,-17,-7],'#848797'); X.ln(-18,-22,-17,-8,'#bfc4c1');
    X.ln(-12,-19,-12,-10,'#383846'); X.ln(-7,-17,9,-18,'#8e949f');
    X.disc(0,-22,5,2,'#15141c'); X.ln(-9,-18,-9,-10,'#262231'); X.ln(11,-19,6,-14,'#171520'); X.ln(6,-14,9,-10,'#171520');
  }],
  coada: [54,40,27,30,X=>{
    X.limb(-17,1,18,-19,7,5,'#91603e','bark'); X.limb(-17,1,-11,-2,9,7,'#c4b48d'); X.limb(-18,1,-22,-6,7,1,'#d7c89e');
    for (const x of [-9,-5,-1,3,10,14]) X.limb(x,-12-x*.57,x+3,-6-x*.57,2,2,x>5?'#cebb94':'#573125');
  }],
  /* the cellar: a barrel, what is left of one, sacks, a block, the hammer that lies on it, a lamp on the wall, the tunnel, and the hatch by the mill */
  butoi: [44, 58, 22, 50, X => { earth(X, 0, 2, 17, 6, '#17141a', 2); px4(X, -15, -40, 15, 3, '#6e5038', (x, y) => { const v = (y + 18.5) / 21.5, w = 15.4 - v * v * 3.6; if (Math.abs(x) > w || y > 3 - x * x / 60 || y < -40 + x * x / 90) return null; const u = (x + w) / (2 * w), st = ((x + 30) % 6) === 0; return st ? 1 : 4.2 - u * 3 + (hsh(x >> 1, y >> 3) - .5) * .8; }); for (const y of [-33, -19, -4]) px4(X, -16, y - 1, 16, y + 2, '#6a6e78', (x, j) => { const v = (y + 18.5) / 21.5, w = 16.2 - v * v * 3.6; return Math.abs(x) > w ? null : 4.4 - (x + w) / (2 * w) * 3.4 - (j > y + 1 ? 1 : 0); }); X.disc(0, -40, 12, 4.6, '#3e2c20'); X.disc(0, -40.5, 10, 3.4, '#5a4230'); X.ln(-8, -41, 8, -41, '#3a2a1e'); X.ln(-7, -39, 7, -39, '#7a5c40'); }],
  butoi2: [84, 36, 42, 24, X => { earth(X, 0, 2, 30, 8, '#17141a', 2); for (const [a, b, c, d] of [[-32, -2, -12, 4], [-24, -8, -4, -4], [4, -7, 26, -3], [10, 4, 34, 0], [-8, 6, 14, 7], [-14, -1, 8, 1]]) X.limb(a, b, c, d, 5, 4, hsh(a, b + 40) < .5 ? '#6e5038' : '#5a4230', 'bark'); X.limb(-20, 6, -2, -9, 2, 2, '#6a6e78'); X.limb(-2, -9, 17, -6, 2, 2, '#5c6068'); X.disc(20, 5, 8, 3.4, '#5a4230'); }],
  saci3: [76, 56, 38, 46, X => { earth(X, 0, 3, 30, 8, '#17141a', 2); const bag = (x, y, c, k = 1) => { X.disc(x, y - 9 * k, 14 * k, 11 * k, c, 'rag'); X.disc(x, y - 3 * k, 15 * k, 7 * k, c, 'rag'); X.limb(x + 2, y - 19 * k, x + 4, y - 24 * k, 4, 6, c); X.ln(x - 1, y - 19 * k, x + 6, y - 19 * k, '#4a3420'); }; bag(3, -11, '#94815c'); bag(-14, 1, '#a08c64'); bag(15, 3, '#8a7754'); }],
  butuc: [48, 40, 24, 32, X => { earth(X, 0, 2, 19, 6, '#17141a', 2); px4(X, -16, -17, 16, 2, '#6a5038', (x, y) => y > 3 - x * x / 70 ? null : 3.6 - (x + 16) / 32 * 2.4 + (hsh(x, 7) - .5) * 1.4); X.disc(0, -18, 16, 6, '#8a6c4a'); X.disc(0, -18, 10, 3.6, '#a08058'); X.disc(0, -18, 4, 1.6, '#7a5c40'); }],
  ciocanul: [62, 66, 31, 58, X => { X.limb(-2, -20, 9, -47, 5, 4.4, '#8a6240', 'bark'); X.limb(6, -40, 9, -47, 5.6, 5.2, '#c0a878'); X.poly([-17, -31, 11, -23, 9, -14, -19, -22], '#7c828e'); X.poly([-17, -31, 11, -23, 10, -20, -18, -28], '#c4ccd4', { flat: 3 }); X.poly([11, -23, 15, -21, 13, -14, 9, -14], '#5c606c'); X.ln(-17, -31, -19, -22, '#e4eaf0'); X.ln(-8, -28, -9, -20, '#4c505c'); X.ln(3, -25, 2, -17, '#4c505c'); }],
  opait: [28, 44, 14, 36, X => { X.limb(0, -18, 0, -27, 3, 3, '#5c6068'); X.limb(-7, -28, 7, -28, 4, 4, '#4c505c'); X.disc(0, -30, 8, 3.4, '#6a6e78'); X.disc(0, -31, 6, 2, '#2a1c14'); }],
  /* the mine: a timbered mouth in the rock, what came down behind him, a cart, a prop that still holds */
  gurmina: [140, 122, 70, 112, X => { px4(X, -36, -74, 36, 0, '#0b090e', (x, y) => y > -3 ? 1.6 : .4); for (let i = 0; i < 4; i++) px4(X, -30 + i * 3, -6 - i * 7, 30 - i * 3, -4 - i * 7, '#2e2a30', () => 3 - i * .7); for (const s of [-1, 1]) { X.disc(s * 57, -18, 11, 15, '#5a525a'); X.disc(s * 58, -46, 9, 15, '#4e474f'); X.disc(s * 54, -3, 13, 7, '#645c64'); X.limb(s * 43, 3, s * 37, -78, 12, 10, '#6a5038', 'bark'); X.limb(s * 22, -78, s * 37, -56, 5, 5, '#54402f', 'bark'); } X.limb(-56, -80, 56, -83, 14, 13, '#74583e', 'bark'); X.limb(-46, -92, 40, -90, 8, 7, '#54402f', 'bark'); for (const [x, y, a] of [[-50, -96, 9], [-28, -101, 10], [-2, -103, 12], [24, -101, 10], [48, -95, 10]]) X.disc(x, y, a, a * .62, '#5a525a'); for (const s of [-1, 1]) X.limb(s * 9, 6, s * 6, -18, 2.4, 1.6, '#7c7a82'); X.limb(-14, 2, 14, 2, 3, 3, '#4a3828'); }],
  surpare: [168, 98, 84, 78, X => { const S = [[-58, 0, 20, 15], [-30, -8, 24, 20], [6, -10, 27, 22], [40, -6, 23, 18], [62, 2, 15, 12], [-46, -28, 18, 15], [-12, -36, 22, 18], [24, -34, 20, 16], [4, -56, 15, 12], [-28, -50, 11, 9]]; earth(X, 0, 6, 76, 9, '#2e282a', 7); X.limb(-68, -34, -18, 6, 9, 8, '#5e4836', 'bark'); for (const [x, y, a, b] of S) X.disc(x, y, a, b, hsh(x, y) < .4 ? '#5e555e' : hsh(y, x) < .5 ? '#6e656c' : '#544c54'); X.limb(14, 8, 66, -46, 9, 7, '#6a5038', 'bark'); X.limb(-40, 12, 8, 2, 8, 7, '#54402f', 'bark'); for (const [x, y, a] of [[-72, 9, 6], [-20, 12, 8], [30, 12, 9], [54, 12, 5], [74, 8, 5], [-52, 13, 5]]) X.disc(x, y, a, a * .75, '#645b63'); }],
  vagonet: [88, 74, 44, 58, X => { earth(X, 0, 5, 34, 6, '#2e282a', 5); for (const x of [-17, 17]) { X.disc(x, 1, 8, 8, '#3a3840'); X.disc(x, 1, 4, 4, '#5c5a62'); X.p(x, 1, '#141218'); } for (const [x, y, a] of [[-18, -36, 9], [-4, -40, 10], [12, -38, 10], [22, -34, 7]]) X.disc(x, y, a, a * .8, hsh(x, y) < .5 ? '#6a5a58' : '#7a5040'); X.poly([-32, -34, 32, -34, 24, -5, -24, -5], '#54525c', { fn: (u, v, x, y) => (hsh(x >> 2, y >> 1) < .16 ? -1.4 : 0) + (y < -31 ? 1.6 : 0) }); for (const x of [-22, 0, 22]) X.limb(x * 1.25, -33, x, -6, 3, 3, '#6e6c76'); X.limb(-33, -34, 33, -34, 4, 4, '#7c7a84'); X.limb(32, -8, 42, -4, 3, 2, '#4a4852'); }],
  proptea: [44, 104, 20, 94, X => { X.disc(0, 2, 8, 4, '#4a434a'); X.limb(0, 3, -1, -84, 9, 8, '#6a5038', 'bark'); X.limb(0, -62, 14, -84, 5, 5, '#54402f', 'bark'); X.limb(-12, -87, 18, -89, 8, 8, '#74583e', 'bark'); }],
  /* boards nailed across a gallery, seen from its lower side; and what is left once they are broken */
  batute: [156, 116, 78, 100, X => { earth(X, 0, 4, 66, 7, '#2e2826', 5); X.poly([-58, -84, 58, -84, 60, 0, -60, 0], '#120e10', { flat: .4 }); for (const s of [-1, 1]) X.limb(s * 60, 4, s * 59, -88, 10, 9, '#6a5038', 'bark'); X.limb(-68, -90, 68, -92, 9, 9, '#74583e', 'bark'); plank(X, -64, -10, 63, -16, 13); plank(X, -62, -34, 64, -28, 13); plank(X, -64, -50, 62, -57, 13); plank(X, -61, -76, 63, -70, 12); plank(X, -56, -4, 54, -78, 12); for (const [x, y] of [[-58, -10], [57, -16], [-56, -34], [58, -29], [-58, -51], [56, -57], [-55, -76], [57, -71], [-48, -10], [46, -73]]) { X.disc(x, y, 2, 2, '#1c181c'); X.p(x, y - 1, '#a8a4b0'); } }],
  batutes: [156, 116, 78, 100, X => { for (const s of [-1, 1]) { earth(X, s * 58, 4, 14, 6, '#2e2826', 5 + s); X.limb(s * 60, 4, s * 59, -88, 10, 9, '#6a5038', 'bark'); } X.limb(-68, -90, 68, -92, 9, 9, '#74583e', 'bark'); plank(X, -64, -50, -42, -54, 13); plank(X, 44, -30, 64, -28, 13); plank(X, 46, -72, 63, -70, 12); plank(X, -62, -14, -48, -12, 12); X.limb(-50, 9, -22, 4, 5, 4, '#7a5c40', 'bark'); X.limb(30, 6, 54, 11, 5, 4, '#6a5038', 'bark'); }],
  gura: [140, 112, 70, 104, X => { for (let a = 0; a <= 24; a++) { const g = Math.PI * a / 24, x = Math.cos(g) * 48, y = -42 - Math.sin(g) * 46; X.disc(x, y, 9, 8, a % 3 ? '#6a6672' : '#7a7682'); } stones(X, -57, -44, -39, 2, '#6a6672'); stones(X, 39, -44, 57, 2, '#5c5864'); px4(X, -40, -84, 40, 2, '#0a090e', (x, y) => y < -42 && (x * x) / 1600 + (y + 42) ** 2 / 1500 > 1 ? null : .6); for (let i = 0; i < 4; i++) px4(X, -30 + i * 5, -8 - i * 9, 30 - i * 5, -6 - i * 9, '#2a2832', () => 3 - i * .6); X.poly([-7, -90, 7, -90, 5, -76, -5, -76], '#8a8692'); }],
  beci: [92, 62, 46, 50, X => { earth(X, 0, 2, 40, 9, '#2a241c', 3); stones(X, -38, -34, -28, 3, '#5a5c64'); stones(X, 28, -34, 38, 3, '#4c4e56'); stones(X, -38, -42, 38, -34, '#62646c'); px4(X, -27, -34, 27, 0, '#5a4230', (x, y) => ((x + 60) % 9 === 0 || x === 0 ? .6 : 3.6 - (y + 34) * .04 + (hsh(x >> 3, y >> 2) - .5))); for (const y of [-27, -9]) px4(X, -26, y, 26, y + 3, '#5c6068', (x, j) => Math.abs(x) < 3 ? null : 3.4 - (j - y)); for (const s of [-1, 1]) X.disc(s * 6, -17, 2.6, 3, '#8a8e98'); }],
  pana: [40,40,20,30,X=>{
    X.poly([-10,-19,3,-24,10,-20,3,5,-4,3],'#aab3c2'); X.poly([-10,-19,3,-24,10,-20,-3,-15],'#d2d6d3',{flat:2.5});
    X.ln(-3,-15,2,4,'#eff0df'); X.ln(0,-12,5,-16,'#343547'); X.ln(0,-12,4,-9,'#343547'); X.ln(4,-9,2,-5,'#343547');
  }]
};
Object.assign(OBJ, NEWOBJ);
return { OBJ, bakeProps, FLAMES };
})();
