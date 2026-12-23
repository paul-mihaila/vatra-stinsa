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
const hFlee = i => { const q = hRun(i, ''), a = .55 * Math.cos(i / WALK * TAU); return { ...q, sp: .28, af: [-.5 - a * 1.1, 1.5], ab: [.9 + a * .9, 1.5] }; };

/* the same two people seen close, for when they speak: 165x220, lit from the upper left like everything else */
const BUST = {
  faur(X) {
    const sk = '#c08a64', D = farc(sk), S = ramp6(sk), lt = '#6a4630', be = '#c4bcc0', br = '#4a3226', L = (P, c) => { for (let i = 0; i + 3 < P.length; i += 2) X.ln(P[i], P[i + 1], P[i + 2], P[i + 3], c); };
    // the hammer over his shoulder
    X.limb(118, 214, 146, 44, 8, 8, '#7a5636', 'bark'); X.poly([116, 26, 158, 34, 154, 62, 111, 54], '#6c7684', { fall: 1.4 }); X.poly([116, 26, 158, 34, 157, 39, 115, 31], '#a8b4c2', { flat: 2.6 }); L([122, 50, 128, 44], '#3c4450'); L([140, 56, 147, 49], '#3c4450'); X.limb(136, 58, 134, 68, 11, 10, '#5a4030');
    // far arm, folded up to the handle
    X.disc(131, 128, 21, 22, D); X.limb(134, 130, 142, 176, 33, 28, D); X.limb(142, 178, 132, 132, 27, 19, D); X.limb(139, 164, 134, 142, 25, 22, farc(br)); L([128, 150, 146, 154], '#2a1c16'); X.disc(133, 122, 11, 10, D); for (const y of [115, 120, 125, 130]) X.limb(126, y, 141, y + 1, 6.4, 5.4, sk);
    // shirt and apron
    X.poly([22, 122, 42, 108, 66, 102, 104, 102, 124, 110, 136, 128, 134, 220, 20, 220], '#a89c88', { folds: 5, fall: .6 }); X.poly([42, 138, 118, 138, 126, 220, 34, 220], lt, { fall: .7, fn: (u, v, x, y) => (hsh(x >> 1, y >> 2) < .1 ? -1 : 0) + (u < .03 || u > .975 ? 1.4 : 0) + (v < .04 ? 1.2 : 0) }); X.limb(46, 142, 42, 106, 8, 8, '#4e3222'); X.limb(114, 142, 117, 107, 8, 8, '#3e281c'); for (const x of [46, 114]) { X.disc(x, 144, 4.4, 4.4, '#b0904a'); X.p(x - 1, 143, '#f0d898'); } for (const [x, y] of [[54, 196], [60, 208], [104, 190], [112, 206], [98, 212]]) X.disc(x, y, 2.4, 1.6, '#2a1c18'); L([100, 176, 112, 186], '#3a241a'); L([101, 177, 113, 187], '#8a6040');
    // near arm hangs at his side, scarred by sparks
    X.disc(26, 134, 22, 24, sk); X.limb(24, 136, 16, 190, 36, 30, sk); X.limb(16, 190, 20, 228, 30, 28, sk); X.poly([1, 194, 33, 196, 36, 220, 0, 220], br, { fall: .6 }); L([2, 202, 34, 204], '#7a5a44'); for (const [x, y] of [[18, 150], [28, 162], [12, 172], [24, 180]]) { X.disc(x, y, 2, 1.4, '#8a4a3a'); X.p(x - 1, y - 1, '#d8a48a'); } L([32, 126, 30, 146, 26, 158], S[2]);
    // neck, ears, the bald head
    X.limb(80, 112, 80, 88, 48, 44, D); X.disc(50, 62, 7, 10, sk); X.disc(51, 62, 3, 6, S[1]); X.disc(114, 63, 5, 9, D); X.disc(82, 48, 32, 34, sk); X.poly([50, 48, 114, 48, 113, 74, 104, 92, 62, 92, 51, 74], sk, { fall: .8 }); for (const [y, a, b] of [[22, 66, 74], [23, 63, 77], [24, 61, 78], [25, 60, 76], [26, 60, 72], [27, 60, 67]]) L([a, y, b, y], S[4]); L([65, 23, 73, 23], S[5]); L([63, 24, 70, 24], S[5]); for (const [x, y, r] of [[92, 22, 5], [99, 27, 4], [60, 36, 3]]) for (let q = 0; q < 26; q++) X.p(x + (hsh(q, r) - .5) * r * 4, y + (hsh(r, q) - .5) * r * 2.4, q % 3 ? '#8a5e44' : '#6a4636');
    L([64, 38, 76, 36, 90, 37, 104, 40], S[2]); L([66, 43, 78, 41, 92, 42, 103, 45], S[2]); L([102, 30, 98, 40, 100, 50], '#8a4a3a'); L([103, 30, 99, 40, 101, 50], '#dca890');
    // eyes under brows like thatch
    for (const [x, l] of [[69, 0], [97, 1]]) { X.disc(x, 59, 9, 6, S[l ? 1 : 2]); X.poly([x - 6, 60, x - 2, 57, x + 4, 57, x + 7, 60, x + 2, 63, x - 3, 63], '#d8d0cc', { flat: 2.4 }); X.disc(x + 1.5, 60, 2.6, 2.8, '#5a3a22'); X.p(x + 1, 60, '#120a0a'); X.p(x + 2, 60, '#120a0a'); X.p(x + 1, 59, '#f4ece4'); L([x - 7, 60, x - 2, 57, x + 4, 57, x + 7, 60], '#3a2018'); L([x - 5, 66, x + 1, 68, x + 6, 66], S[1]); }
    X.limb(58, 54, 77, 53, 6, 9, '#e0dadc', 'fur'); X.limb(90, 53, 108, 53, 9, 6, '#cfc8cc', 'fur'); for (const [x, y, q] of [[57, 53, -5], [62, 50, -3], [68, 49, -1], [74, 48, 1], [92, 48, -1], [98, 49, 1], [104, 50, 3], [108, 53, 5]]) L([x, y, x + q * .7, y - 4], '#efe9ea');
    X.poly([80, 56, 87, 56, 90, 68, 95, 78, 92, 83, 84, 85, 76, 82, 75, 77, 79, 68], '#cc9870', { fall: 1.3 }); X.disc(79, 80, 2, 1.4, S[0]); X.disc(90, 80, 2, 1.4, S[0]); X.p(80, 73, S[5]); X.p(81, 73, S[5]); L([60, 74, 66, 80], S[2]); L([106, 74, 102, 80], S[1]);
    // the beard, down to the belt
    X.poly([51, 70, 57, 80, 68, 86, 84, 88, 100, 85, 109, 79, 114, 68, 118, 92, 115, 122, 106, 146, 98, 172, 90, 188, 84, 178, 78, 192, 70, 172, 60, 150, 50, 124, 47, 94], be, { folds: 7, fall: 1.1 }); for (let i = 0; i < 44; i++) { const u = hsh(i, 1), x0 = 54 + u * 58, y0 = 92 + hsh(i, 2) * 40, l = 16 + hsh(i, 3) * 24, x1 = x0 + (84 - x0) * .32; L([x0, y0, (x0 + x1) / 2 + (hsh(i, 4) - .5) * 5, y0 + l * .5, x1, y0 + l], i % 3 ? '#efe8ea' : '#7c747e'); } for (const [x, y] of [[74, 128], [96, 134], [82, 150]]) X.p(x, y, '#e8803a');
    X.poly([72, 94, 84, 92, 97, 94, 92, 100, 78, 100], '#3a1c1c', { flat: 0 }); X.limb(76, 97, 92, 97, 2.4, 2.4, '#a8685a'); X.limb(84, 88, 62, 96, 11, 4, '#ddd6d8', 'fur'); X.limb(62, 96, 57, 104, 4, 1.4, '#ddd6d8'); X.limb(86, 88, 106, 95, 11, 4, '#c8c0c6', 'fur'); X.limb(106, 95, 110, 103, 4, 1.4, '#c8c0c6'); X.poly([54, 132, 104, 132, 102, 138, 57, 138], '#8a6a3e', { fall: .4 }); L([55, 135, 103, 135], '#4a3620');
  },
  dochia(X) {
    const sk = '#b8947c', S = ramp6(sk), K = '#3a344c', L = (P, c) => { for (let i = 0; i + 3 < P.length; i += 2) X.ln(P[i], P[i + 1], P[i + 2], P[i + 3], c); }, tuft = (P, c, n = 26) => { let pr = null; for (let i = 0; i < P.length; i += 2) { if (pr) { const d = Math.hypot(P[i] - pr[0], P[i + 1] - pr[1]); for (let q = 0; q < d; q += 3) { const x = pr[0] + (P[i] - pr[0]) * q / d, y = pr[1] + (P[i + 1] - pr[1]) * q / d; X.limb(x, y - 2, x + (hsh(x, y) - .5) * 5, y + 5 + hsh(y, x) * 5, 4, 1, c); } } pr = [P[i], P[i + 1]]; } };
    // the staff behind her hands, hung with herbs
    X.limb(141, 224, 137, 110, 9, 8, '#5e4632', 'bark'); X.limb(137, 110, 145, 40, 8, 7, '#6a503a', 'bark'); X.limb(145, 40, 134, 22, 7.4, 5.4, '#6a503a', 'bark'); X.limb(134, 22, 122, 26, 5.4, 3.6, '#6a503a', 'bark'); X.limb(122, 26, 121, 34, 3.6, 2, '#6a503a'); X.limb(144, 46, 157, 30, 5, 2.4, '#5e4632', 'bark'); X.limb(141, 74, 152, 66, 4, 2, '#5e4632', 'bark');
    for (const [x, y, l, c, f] of [[132, 26, 30, '#5a7a3a', '#d8b03a'], [150, 38, 38, '#46643a', '#8a5ab0'], [156, 32, 26, '#6a7a3e', '#c8503a'], [124, 34, 22, '#6a7a4a', '#e0d8c0']]) { L([x, y, x, y + l * .4], '#a08a60'); X.limb(x, y + l * .4, x + 1, y + l, 4, 11, c, 'fur'); for (let i = 0; i < 9; i++) { const a = x - 6 + hsh(i, l) * 13, b = y + l * .72 + hsh(l, i) * l * .4; X.disc(a, b, 1.8, 1.6, i % 3 ? f : c); X.p(a - 1, b - 1, '#f4ecd0'); } }
    // the hump, nine skins one over another
    X.poly([0, 220, 0, 118, 8, 82, 26, 56, 52, 42, 78, 46, 102, 74, 122, 116, 134, 168, 136, 220], '#5e5248', { tx: 'fur', fall: .9 }); const P1 = [2, 128, 22, 140, 44, 132, 66, 146, 90, 140, 112, 150, 126, 142]; X.poly([1, 122, 9, 86, 28, 60, 54, 46, 80, 52, 104, 86, 124, 136, 112, 146, 90, 136, 66, 142, 44, 128, 22, 136], '#8a7c6a', { tx: 'fur', fall: .8 }); tuft(P1, '#a09280'); X.poly([4, 100, 14, 74, 32, 54, 56, 44, 82, 50, 104, 82, 112, 108, 92, 104, 70, 112, 48, 98, 26, 108], '#b0a48e', { tx: 'fur', fall: 1 }); tuft([4, 100, 26, 108, 48, 98, 70, 112, 92, 104, 112, 108], '#c8bca4');
    X.poly([0, 174, 30, 166, 64, 178, 98, 170, 130, 178, 136, 220, 0, 220], '#4a3c44', { tx: 'fur', fall: .6 }); tuft([0, 172, 30, 166, 64, 178, 98, 170, 128, 178], '#6e5c60'); for (let i = 0; i < 9; i++) { const x = 20 + i * 11, y = 122 + Math.sin(i * 1.4) * 5; X.disc(x, y, 3, 3, '#d8ccb0'); X.p(x, y, '#3a3028'); if (i % 3 === 1) { X.limb(x, y + 3, x + 1, y + 13, 3, 1.4, '#e4dcc4'); } } L([14, 119, 34, 126, 56, 119, 78, 127, 108, 122], '#6a5038');
    // the kerchief, low between her shoulders
    X.disc(88, 82, 36, 38, K); X.poly([52, 80, 56, 58, 72, 44, 94, 42, 112, 52, 120, 68, 112, 66, 98, 64, 92, 84, 94, 112, 88, 134, 72, 142, 56, 128, 50, 104], K, { folds: 4, fall: .7 }); X.poly([64, 128, 84, 122, 92, 136, 84, 156, 72, 150], K, { folds: 3 }); for (let i = 0; i < 9; i++) { const a = -2.75 + i * .27, x = 90 + Math.cos(a) * 31, y = 80 + Math.sin(a) * 32; X.disc(x, y, 3.2, 3.2, i & 1 ? '#a83640' : '#c8a04a'); X.p(x - 1, y - 1, i & 1 ? '#e87a70' : '#fff0b0'); }
    // the face, turned toward whoever speaks
    X.poly([92, 62, 108, 59, 119, 66, 124, 80, 123, 96, 118, 110, 110, 122, 100, 126, 90, 114, 86, 96, 87, 76], sk, { fall: .9 }); L([94, 68, 104, 65, 116, 69], S[2]); L([94, 72, 104, 69, 112, 71], S[2]); X.disc(96, 98, 6, 5, S[4]); L([91, 92, 95, 106, 101, 114], S[2]); L([89, 98, 93, 110], S[2]); L([104, 98, 100, 108, 102, 116], S[1]);
    X.disc(104, 83, 8, 5.4, S[1]); X.poly([97, 84, 102, 80, 108, 80, 112, 84, 107, 87, 101, 87], '#dcd8cc', { flat: 2.4 }); X.disc(105.5, 83.4, 3.2, 3.4, '#4ae0a0'); X.p(105, 83, '#04100c'); X.p(106, 83, '#04100c'); X.p(105, 84, '#04100c'); X.p(106, 84, '#04100c'); X.p(104, 82, '#eafff4'); L([97, 84, 102, 80, 108, 80, 112, 84], '#4a2a28'); L([98, 89, 104, 91, 110, 89], S[1]); L([95, 82, 90, 79], S[1]); L([95, 85, 90, 86], S[1]);
    X.disc(121, 82, 3.4, 3.4, S[1]); X.p(121, 82, '#8affc8'); X.p(122, 82, '#2a8a64'); X.limb(95, 78, 110, 74, 5, 4.4, '#e4dfe2', 'fur'); X.limb(116, 75, 124, 76, 4, 2.6, '#c8c2c8');
    X.poly([112, 74, 118, 74, 126, 84, 135, 94, 138, 102, 135, 109, 130, 105, 122, 103, 114, 100, 111, 90], '#c49c82', { fall: 1.5 }); X.disc(121, 101, 2.6, 1.6, S[0]); L([121, 80, 129, 90, 134, 98], S[5]); X.disc(127, 95, 2.2, 2, '#8a5a4c'); X.p(127, 92, '#4a3430');
    L([102, 112, 110, 110, 118, 111, 123, 109], '#3a1c1c'); L([103, 113, 111, 111, 118, 112], '#8a5a50'); X.p(116, 113, '#e8dcb8'); X.p(116, 114, '#e8dcb8'); X.poly([102, 118, 116, 116, 126, 119, 127, 126, 120, 130, 108, 128], '#bc957c', { fall: 1.2 }); X.disc(122, 122, 1.6, 1.6, '#7a4e42'); L([122, 124, 123, 128], '#d8d4dc');
    for (const [x, y, a, b, q] of [[90, 60, 84, 96, 128], [87, 66, 78, 104, 140], [94, 58, 91, 80, 112], [84, 72, 74, 110, 134]]) { X.limb(x, y, a, b, 3.4, 2.6, '#d8d4dc'); X.limb(a, b, a + 4, q, 2.6, 1, '#b8b4c0'); }
    // hands like roots, one above the other on the staff
    X.limb(98, 188, 122, 166, 28, 20, '#8a7c6a', 'fur'); tuft([112, 160, 124, 174, 130, 182], '#a89a84'); X.disc(136, 160, 12, 10, sk); for (let i = 0; i < 4; i++) { X.limb(131, 154 + i * 5, 146, 153 + i * 5.4, 6, 4.6, i & 1 ? sk : '#c09a80'); X.disc(145, 153 + i * 5.4, 2.8, 2.6, S[4]); X.p(149, 153 + i * 5.4, '#e8dcc0'); X.p(150, 154 + i * 5.4, '#e8dcc0'); }
    X.limb(100, 216, 126, 196, 26, 18, '#7c6e5e', 'fur'); X.disc(138, 192, 11, 9, farc(sk)); for (let i = 0; i < 4; i++) { X.limb(133, 186 + i * 5, 148, 185 + i * 5.2, 5.6, 4.4, i & 1 ? farc(sk) : sk); X.p(151, 185 + i * 5.2, '#d8ccb0'); }
  }
};
