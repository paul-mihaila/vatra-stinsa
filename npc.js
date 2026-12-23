'use strict';
/* People with a shape of their own: the old herb-woman, the smith, and the neighbours who run through the burning village. */

/** Baba Dochia: bent double under nine sheepskins, chin past her knees, a crooked staff hung with herbs. b: breath 0..1, w: sway */
function crone(X, b, w) {
  const y = v => v + b * .8, fur = (P, c, o = {}) => X.poly(P.map((v, i) => i & 1 ? y(v) : v), c, { tx: 'fur', fall: .9, ...o });
  // the staff, planted in front of her
  const s = w * .5; X.limb(17, 0, 16 + s, -22, 2.6, 2.4, '#5e4632', 'bark'); X.limb(16 + s, -22, 18.5 + s, -50, 2.4, 2.2, '#6a503a', 'bark'); X.limb(18.5 + s, -50, 14 + s, -55, 2.6, 2, '#6a503a', 'bark'); X.limb(14 + s, -55, 12 + s, -51, 2, 1.4, '#6a503a'); X.limb(18.5 + s, -49, 22 + s, -53, 2, 1.2, '#5e4632');
  for (const [dx, l, c, t] of [[-4, 9, '#5a7a3a', '#d8b03a'], [-1.4, 12, '#46643a', '#7a4aa0'], [2.6, 8, '#6a7a3e', '#c8503a']]) { const hx = 16 + s + dx, k = w * (.5 + l * .06); X.ln(hx, -50, hx + k * .5, -50 + l * .5, '#8a7450'); X.limb(hx + k * .5, -50 + l * .5, hx + k, -50 + l, 2, 3.2, c, 'fur'); X.p(hx + k, -50 + l + 1, t); X.p(hx + k + 1, -50 + l, t); X.p(hx + k - 1, -49 + l, t); }
  // feet in rags, three skirts of different hides
  X.limb(-6, -2, -2, -1, 4.6, 3.4, '#4e3e34'); X.limb(5, -2, 9.5, -1, 4.6, 3.4, '#5e4a3c');
  fur([-13, -20, 9, -20, 12 + w * .3, -4, 7, -2, 2, -4, -3, -2, -8, -4, -15 - w * .3, -2], '#4a3c44', { folds: 5, tx: 'rag' });
  X.poly([-1, y(-21), 8, y(-20), 10.4 + w * .2, -6, 1 + w * .2, -5], '#6a2c34', { folds: 3, hem: 2, hc: '#b89a58' });
  fur([-16, -27, 7, -24, 9, -13, 4, -11, 0, -14, -5, -10, -10, -13, -18, -10], '#8a7c6a');
  // the hump and the shawl of pelts
  fur([-17, -22, -19, -32, -13, -41, -3, -43, 6, -38, 9, -29, 7, -21, 1, -19, -4, -22, -9, -18, -13, -21], '#6e6054'); fur([-15, -30, -13, -39, -5, -44, 4, -41, 8, -34, 5, -28, 0, -31, -5, -27, -10, -30], '#a89a84');
  for (let i = 0; i < 6; i++) X.p(-10 + i * 3, y(-26 + (i & 1) * 2), '#d8ccb0');
  // both hands on the staff
  X.limb(4, y(-31), 11, y(-25), 5.4, 4, '#7c6e5e', 'fur'); X.limb(11, y(-25), 16 + s, y(-29), 3.6, 2.6, '#8c7e6a'); X.disc(16.4 + s, y(-29.5), 2, 2.2, '#c09a80'); X.p(18 + s, y(-29), '#8a6450'); X.p(17 + s, y(-31), '#e0bca0');
  // the head, low and thrust forward: a dark kerchief, white wisps, a hooked nose, one pale green eye
  const hx = 9 + w * .15, hy = y(-41), S = ramp6('#b8947c'), K = '#2e2a3c'; X.disc(hx - 2, hy - 1, 7.4, 7.6, K); X.poly([hx - 9, hy - 1, hx - 1, hy - 8.4, hx + 5, hy - 6.6, hx + 6.6, hy - 2, hx + 2, hy - 3, hx + 1, hy + 6, hx - 3, hy + 11, hx - 9, hy + 7], K, { folds: 2 }); for (let i = 0; i < 5; i++) X.p(hx - 5 + i * 2.4, hy - 6 - (i > 0 && i < 4 ? 1 : 0), i & 1 ? '#b03a40' : '#c8a04a');
  X.poly([hx + 1, hy - 4, hx + 6, hy - 3.4, hx + 7, hy + 1, hx + 6.4, hy + 5, hx + 4, hy + 7, hx + 1, hy + 4], '#b8947c', { fall: .8 });
  X.limb(hx + 6, hy - 1, hx + 10, hy + 2, 2.4, 1.6, '#c09a80'); X.p(hx + 10, hy + 3, S[2]); X.p(hx + 9, hy + 3.6, S[1]); // the nose
  X.limb(hx + 4, hy + 6, hx + 7.6, hy + 6.4, 2.6, 1.6, '#a88068'); X.ln(hx + 4, hy + 4, hx + 7, hy + 4, '#4a2a28'); X.ln(hx + 3, hy - 3, hx + 6, hy - 2, '#d8d0d4'); X.p(hx + 4.4, hy - 1, '#8affc0'); X.p(hx + 5.4, hy - 1, '#1c6a4c'); X.p(hx + 3, hy + 1, S[1]); X.p(hx + 3, hy + 3, S[1]); X.p(hx + 4, hy + 2, S[2]);
  X.limb(hx + 1, hy - 4, hx + .4 + w * .3, hy + 9, 1.6, 1, '#d8d4dc'); X.limb(hx + 2.4, hy - 4, hx + 2 + w * .4, hy + 6, 1.2, .8, '#b8b4c0');
}
/** Toma: broad as a door, bald, a beard to the belt, bare burnt arms and a leather apron. hm: he has his hammer back */
function smith(X, b, w, hm) {
  const u = v => v - b * 1.1, sk = '#c08a64', lt = '#6a4630', arm = (sx, sy, ex, ey, hx, hy, k) => { const c = k ? sk : farc(sk); X.disc(sx, sy, 5.2, 5, c); X.limb(sx, sy, ex, ey, 9, 7.4, c); X.limb(ex, ey, hx, hy, 7.6, 5.4, c); const m = [(ex * .35 + hx * .65), (ey * .35 + hy * .65)]; X.limb(m[0], m[1], hx + (hx - m[0]) * .1, hy + (hy - m[1]) * .1, 6.6, 6, k ? '#4a3226' : farc('#4a3226')); X.disc(hx, hy, 3.2, 3.2, c); };
  for (const [x, c] of [[8, farc('#4a4450')], [-8, '#4a4450']]) { X.limb(x * .7, -30, x, -14, 10, 8, c); X.limb(x, -14, x * 1.06, -5, 8, 6.6, c); X.limb(x * 1.06, -8, x * 1.06, -1, 7.6, 6.6, x > 0 ? farc('#5a3c28') : '#5a3c28'); X.limb(x * 1.06, -1.6, x * 1.06 + (x > 0 ? 5 : -1), -1, 5, 3.6, x > 0 ? farc('#5a3c28') : '#5a3c28'); }
  arm(13, u(-51), 19, u(-40), 12.5, u(-30.5), 0);
  X.poly([-9, -28, -12, u(-38), -15.5, u(-49), -12, u(-55), -4, u(-58), 5, u(-58), 12.5, u(-55), 15, u(-49), 11.5, u(-38), 9.5, -28], '#a89c88', { folds: 0, fall: .8, fn: (a, v, x, y) => (hsh(x >> 1, y >> 2) < .14 ? -.9 : 0) });
  X.poly([-9.4, u(-51), 9.4, u(-51), 10.4, u(-38), 11, -26, 10 + w * .2, -11, 5, -9.6, 0, -11, -5, -9.4, -10.4 + w * .2, -11, -11, -26, -10.6, u(-38)], lt, { fall: 1, fn: (a, v, x, y) => (hsh(x, y >> 1) < .1 ? -1 : 0) + (a < .06 || a > .95 ? 1 : 0) }); X.ln(-9, u(-51), -11, u(-56), '#3e2a1e'); X.ln(9, u(-51), 10, u(-56), '#3e2a1e');
  X.poly([-11.4, -31, 11.4, -31, 11.4, -27, -11.4, -27], '#3a261c'); X.disc(1, -29, 2.6, 2.4, '#b0904a'); for (const x of [-8, -5, 6, 9]) X.p(x, -29, '#c8a860'); X.limb(-7, -27, -8 + w * .4, -19, 2, 2, '#8a92a0'); X.limb(-5, -27, -4.6 + w * .4, -19, 1.8, 1.8, '#6a7280'); for (const [x, y, c] of [[-5, -20, '#2a1c18'], [4, -16, '#2a1c18'], [6, -36, '#2a1c18'], [-3, -14, '#d8602a']]) X.p(x, y, c);
  // head: bald, brows like thatch, soot on the scalp
  const hy = u(-61); X.limb(1, hy + 5, 1.6, hy + 1, 8, 7, farc(sk)); X.disc(2, hy - 4, 6.6, 7.4, sk); X.disc(-4.4, hy - 2.6, 1.6, 2.2, farc(sk)); X.p(-1, hy - 9, '#8a5a40'); X.p(0, hy - 10, '#8a5a40'); X.p(5, hy - 8, '#8a5a40');
  X.poly([-4, hy - 1, 0, hy, 4, hy - .6, 8.6, hy - 1, 9, hy + 5, 7, hy + 11, 3.4 + w * .3, hy + 17, 0, hy + 12, -3.6, hy + 6], '#c4bcc0', { folds: 4, ph: .1, fall: 1.2 }); X.limb(1, hy - .6, 7, hy - .4, 2.6, 2.4, '#ddd6d8'); X.ln(3, hy + 1.4, 6, hy + 1.4, '#6a3a34'); X.limb(4.4, hy - 4, 5.4, hy - 1.6, 1.8, 2.4, '#cc9870');
  X.limb(0, hy - 5, 3, hy - 5.4, 1.8, 1.6, '#e8e2e4'); X.limb(5.4, hy - 5.4, 8, hy - 5, 1.8, 1.6, '#e8e2e4'); X.p(1.6, hy - 3.6, '#1a1014'); X.p(6.6, hy - 3.6, '#1a1014');
  // the front arm: on the hammer, or tongs at rest
  if (hm) { X.limb(-20, -1, -18.6, -30, 3, 2.8, '#7a5636', 'bark'); px5(X, -27, -11, -13, -1, '#6c7684'); X.ln(-27, -11, -14, -11, '#c0ccd8'); arm(-14, u(-51), -21, u(-41), -18.6, u(-31), 1); } else { X.limb(-17, u(-30), -19 + w * .3, -8, 2.4, 1.8, '#5a626e'); X.limb(-17, u(-30), -15 + w * .3, -8, 2.4, 1.8, '#7a8490'); arm(-14, u(-51), -20, u(-41), -17, u(-31), 1); }
}
const px5 = (X, x0, y0, x1, y1, c) => { const R = ramp6(c); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) X.p(x, y, R[idx6(3.6 - (x - x0) / (x1 - x0) * 1.6 - (y - y0) / (y1 - y0) * 1.2 + (hsh(x, y) < .12 ? -.8 : 0))]); };
/* the neighbours: each a different age, build and dress */
const FOLK = [
  { sex: 'f', skin: 0, hair: 1, hairc: 1, scarf: '#33507a', apron: '#4a3a5a' }, { sex: 'm', skin: 1, hair: 0, hairc2: '#d0c8c4', beard: 2, g: { cap: { st: 1, c: 1 }, piept: { st: 1, c: 1 } } }, { sex: 'f', skin: 1, hair: 0, hairc2: '#c8964a', apron: '#3c6a4c' },
  { sex: 'm', skin: 0, hair: 1, hairc2: '#7a4426', linen: '#8a7c68', g: { brau: { st: 1, c: 1 } } }, { sex: 'f', skin: 0, hair: 1, hairc2: '#d8d4d8', scarf: '#5a4a3a', apron: '#38343e', linen: '#9a917e' }, { sex: 'm', skin: 2, hair: 3, hairc: 0, beard: 1, linen: '#a89a7c', g: { mantie: { st: 1, c: 1 } } }
].map(f => ({ g: {}, ...f }));
function bakeFolk(scene) {
  const O = []; for (let i = 0; i < BREATH; i++) { const a = i / BREATH * TAU, b = (1 - Math.cos(a)) / 2, w = Math.sin(a - .9) * 1.4; for (const [n, f, box] of [['b', X => crone(X, b, w), [76, 78, 36, 72]], ['s', X => smith(X, b, w, 0), [84, 92, 42, 86]], ['S', X => smith(X, b, w, 1), [84, 92, 42, 86]]]) { const X = new Fx(...box); f(X); O.push({ n: n + 'i' + i, px: X.outline() }); } }
  FOLK.forEach((L, j) => { for (let i = 0; i < WALK; i++) O.push({ n: 'v' + j + 'w' + i, px: heroPx(L, hFlee(i), [90, 100, 45, 90]) }); for (const k of [3, 6]) O.push({ n: 'v' + j + 'd' + k, px: fallen(L, FALL[k]) }); });
  packPx(scene, 'folk', O);
}
/** running for their lives: arms up, leaning, looking for a way out */
const hFlee = i => { const q = hRun(i, ''), a = .55 * Math.cos(i / WALK * TAU); return { ...q, sp: .16, af: [-.5 - a * 1.1, 1.5], ab: [.9 + a * .9, 1.5] }; };
