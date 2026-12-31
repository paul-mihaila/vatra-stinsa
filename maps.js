'use strict';
/* The three maps of the first chapter: who lives there, what grows there, who waits at the end, and how the ground is laid out.
   A tier is a night on a map: tiers 1-3 are the first night, 4-6 the second, 7-9 the third. */
const mapOf = t => (t - 1) % 3, nightOf = t => Math.floor((t - 1) / 3) + 1, ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const MAPS = [
  { n: ['Moara Strigoilor', 'Mill of the Risen'], st: 'hunt', soul: 'soul', boss: 'moara', mus: 'moara', war: 'boss1', lair: 'moara', glow: 0x6fa8ff, ring: '#8fc4ff', amb: 0x8f9a94, mats: ['matraguna', 'panza', 'esenta'], nodes: [['matraguna', 5]], far: 'oak',
    pal: { base: '#080a07', floor: ['#2c321f', '#363d26', '#212617'], cliff: '#24221a', path: ['#5a4a38', '#665440', '#46392b'], tuft: '#7a7a42' },
    main: [['strigoi', 'strigoi', 'strigoi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi'], ['strigoi', 'strigoi', 'strigoi', 'moroi'], ['strigoi', 'strigoi', 'strigoi', 'moroi']],
    /* wheat, stubble, orchard, pasture, barn, graveyard */ side: [['strigoi', 'strigoi', 'strigoi', 'strigoi', 'strigoi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi', 'moroi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi', 'moroi', 'moroi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi', 'moroi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi', 'strigoi', 'moroi', 'moroi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi', 'moroi', 'moroi']], mods: ['vanjos', 'venin', 'ger'] },
  { n: ['Creasta Lupilor', 'Wolf Ridge'], st: 'm2', soul: 'soul2', boss: 'lupb', mus: 'creasta', war: 'boss2', lair: 'vizuina', glow: 0xd89a50, ring: '#e0a860', amb: 0x6c6068, mats: ['fier', 'piele', 'colt', 'lemn'], nodes: [], far: 'brad',
    pal: { base: '#080609', floor: ['#231d22', '#2c252a', '#181318'], cliff: '#292530', stone: '#565a68', path: ['#3a3438', '#46403f', '#2e2a2e'], tuft: '#7a5a4e' },
    main: [], side: [] }, // who lives here is set down place by place in ridgeLand
  { n: ['Codrul Adormit', 'The Sleeping Forest'], st: 'm3', soul: 'soul3', boss: 'muma', mus: 'adormit', war: 'boss3', lair: 'scorbura', glow: 0x7fe8ff, ring: '#7affd0', amb: 0x525f6e, mats: ['argint', 'lemn', 'esenta', 'colt'], nodes: [['argint', 3], ['lemn', 4]], far: '',
    pal: { base: '#05080b', floor: ['#182129', '#202b34', '#10171d'], cliff: '#18222c', path: ['#2c3944', '#384652', '#222c36'], tuft: '#5a7a8a' },
    main: [], side: [] } // who lives here is set down place by place in coreLand
];
/** the cellar under the mill: a small place of its own between the first two maps, with no master of the forest in it */
const CELLAR = { n: ['Pivnița Morii', 'The Mill Cellar'], st: '', soul: '', mus: 'moara', amb: 0x4c4a56, mats: ['panza', 'esenta'], nodes: [], mods: ['vanjos'], lv: [3, 4],
  pal: { base: '#060609', floor: ['#25232a', '#2f2c33', '#1a181e'], cliff: '#4c4854', path: ['#3c3840', '#47424a', '#302c34'], tuft: '#6a5c40' } };
/** the ford: out of the cellar's tunnel, over a narrow stream three times and up to the ridge */
const FORD = { n: ['Vadul Rece', 'Cold Ford'], st: '', soul: '', mus: 'creasta', amb: 0x7c8a98, mats: ['piele', 'colt', 'panza'], nodes: [], mods: ['iute', 'vanjos'], lv: [4, 5],
  pal: { base: '#06090a', floor: ['#252c26', '#2f372d', '#1b211d'], cliff: '#22282a', path: ['#4e463a', '#5a5144', '#3d372f'], tuft: '#6a7a52' } };
/** the empty fold: off the main road, from the last bend of the ford */
const FOLD = { n: ['Stâna Părăsită', 'Empty Fold'], st: '', soul: '', mus: 'creasta', amb: 0x748494, mats: ['piele', 'colt'], nodes: [], mods: ['iute'], lv: [5, 6],
  pal: { base: '#06090a', floor: ['#2a3026', '#353c2c', '#1e231c'], cliff: '#22282a', path: ['#3e3828', '#48402e', '#322d21'], tuft: '#7a8052' } };
/** the fallen mine: in and out by one mouth, on the second terrace of the ridge */
const MINE = { n: ['Mina Surpată', 'Fallen Mine'], st: '', soul: '', mus: 'creasta', amb: 0x565058, mats: ['fier', 'esenta'], nodes: [['fier', 3]], mods: ['vanjos'], lv: [5, 5],
  pal: { base: '#060507', floor: ['#29242a', '#342d31', '#1c181d'], cliff: '#4a434a', stone: '#5a525a', path: ['#3e3634', '#4a403c', '#302a2a'], tuft: '#6a5a4a' } };
/** the silent glade: over the ridge, where the sun does not reach, on the way to the sleeping forest */
const MUTE = { n: ['Poiana Mută', 'Silent Glade'], st: '', soul: '', mus: 'adormit', amb: 0x6a7c84, mats: ['matraguna', 'fier', 'esenta'], nodes: [['matraguna', 3], ['fier', 3]], mods: ['vanjos', 'ger'], lv: [7, 7],
  pal: { base: '#05090a', floor: ['#1e2a27', '#283630', '#151d1b'], cliff: '#18221f', path: ['#36423d', '#424f48', '#2a3430'], tuft: '#6f8f80' } };
const mapNow = () => Z.map || MAPS[mapOf(Z.tier || 1)];
/** Toma's hammer: taken out of the cellar, and then given back to him */
const hamGot = () => !!(S.seen.ham || S.seen.hamg);
/** has the ford been crossed? A story that was already on the ridge has been past it */
const vadGot = () => !!S.seen.vad || S.maxTier > 1;
/** has the silent glade been crossed? A story that was already in the forest has been past it */
const poiGot = () => !!S.seen.poi || S.maxTier > 2;
/** the foes' levels on a map: from the gate to the lair */
const tierLv = t => [1 + (t - 1) * 3, 3 + (t - 1) * 3];

/** can the boss, the crosses and what the story needs be reached on foot from the gate? */
/** something worked out as if the footbridge were already mended */
function asMended(Z, f) { const n = Z.nodes.find(n => n.k === 'punte' && !n.gone), w = GM.wf, B = !Z.core && Z.shut || []; if (!n && !B.length) return f(); const v = Z.nav; if (n) n.gone = 1; for (const i of B) Z.g[i] = 0; Z.nav = GM.wf = null; const r = f(); if (n) n.gone = 0; for (const i of B) Z.g[i] = 3; Z.nav = v; GM.wf = w; return r; }
/** what is left at the side of the road where a piece of the cart was */
function downCart(Z, x, y, i) { prop(Z, 'baricadar', x, y, { fl: !!i }); if (i) prop(Z, 'sfaramat', x, y, { low: 1 }); }
/** on the first way up nobody comes to the master of the mill before the carter has fallen: roots hold the bridge. Kept last, since what is remembered of a map counts by place in the list */
function barMill(Z) {
  if (S.stage !== 'hunt' || S.fell === 'hunt' || !Z.nodes.some(n => n.k === 'baricada' && n.i)) return Z; Z.shut = [];
  for (const y of [24, 25]) for (let x = 25; x <= 31; x++) if (!Z.g[y * Z.w + x]) { Z.g[y * Z.w + x] = 3; Z.shut.push(y * Z.w + x); for (const o of [.25, .75]) prop(Z, 'radacina', (x + o) * C, (y + .7) * C, { shut: 1, fl: o > .5 }); } Z.nav = null; nodeAt(Z, 'bara', 28.5 * C, 26 * C, { bare: 1, r: 90 }); return Z;
}
function openMill(Z) { if (!Z.shut) return; for (const i of Z.shut) Z.g[i] = 0; Z.shut = null; clearPath(Z); }
function roadOpen(Z) { return asMended(Z, () => roadOpen1(Z)); }
function roadOpen1(Z) {
  const W = Z.w, n = navOf(Z), at = (x, y) => Math.floor(y / C) * W + Math.floor(x / C), s = at(...Z.spawn), d = new Uint8Array(Z.g.length), q = [s]; d[s] = 1; for (let i = 0; i < q.length; i++) for (const b of [q[i] - 1, q[i] + 1, q[i] - W, q[i] + W]) if (!d[b] && (i < 5 ? !(n[b] & 1) : navOk(n, W, q[i], b))) { d[b] = 1; q.push(b); }
  return [[Z.boss[0], Z.boss[1] + 60], ...Z.folk.map(k => [k.x, k.y + 24]), ...Z.nodes.filter(k => k.q || k.k === 'troita').map(k => [k.x, k.y]), ...Z.nodes.filter(k => k.k === 'mina' || k.k === 'vale').map(k => [k.x, k.y + 24])].every(p => { const c = at(...p); return [c, c - 1, c + 1, c - W, c + W].some(k => d[k]); });
}
/** a map whose trees have not closed the road; one in a thousand would, and is grown again */
function genForest(tier) { let Z; for (let i = 0; i < 8; i++) if (roadOpen(Z = growForest(tier))) break; return barMill(Z); }
/** the mill's land is not a road through a wood but an open plain: a cart road straight up the middle, three plots on either
    side of it that open into one another, a stream along the east, and the mill beyond the only bridge. Cells, not units. */
function millLand(Z) {
  const W = Z.w, H = Z.h, cx = 28, G = Z.g, wob = (y, k) => (land(y / 5 + k, Z.seed % 97) - .5) * 3, at = (x, y) => y * W + x; Z.plot = new Uint8Array(W * H); Z.dirt = 1;
  const wet = (P, r, dry) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let k = 0; k <= n; k++) { const X = a + (c - a) * k / n, Y = b + (d - b) * k / n; for (let y = Math.max(1, Math.floor(Y - r)); y <= Y + r; y++) for (let x = Math.floor(X - r); x <= X + r; x++) if (x > 0 && x < W - 1 && y < H - 1 && (x - X) ** 2 + (y - Y) ** 2 <= r * r && !(dry && dry(x, y))) G[at(x, y)] = 2; } } };
  const yard = (x, y) => y > 6 && (x - cx) ** 2 + ((y - 13) * 1.08) ** 2 <= 9.4 * 9.4;
  for (let y = 26; y < 82; y++) { const top = Math.max(0, 31 - y), low = Math.max(0, y - 77), l = 4.5 + wob(y, 3) + top * top * .5 + low * low * .35, r = 48.6 - low * low * .3; for (let x = Math.ceil(l); x <= r; x++) G[at(x, y)] = 0; }
  for (let y = 3; y < 24; y++) for (let x = 0; x < W; x++) if ((x - cx) ** 2 + ((y - 13) * 1.08) ** 2 <= 9.4 * 9.4) G[at(x, y)] = 0;
  wet([[-1, 9.6], [3, 8.8], [9.5, 9]], 1.3); for (let y = 8; y < 11; y++) G[at(0, y)] = 2; /* the stream comes in from the ford */ wet([[9.5, 9], [10, 9]], 3.4); wet([[13, 7.6], [14, 7.8]], 4.1, yard); wet([[16, 5.6], [24, 5.6]], 1.05); wet([[22, 6], [19.6, 8.5], [17.4, 13], [18.6, 18], [21, 22], [24, 24.5], [34, 24.4], [43, 24.8], [47.4, 26.4], ...Array.from({ length: 14 }, (_, i) => [50 + (land(i * 1.7, Z.seed % 89) - .5) * 4.4, 31 + i * 4])], 1.3, yard);
  for (let y = 26; y < 82; y++) for (let x = 47; x < 53 && G[at(x, y)] !== 2; x++) if (y < 79 || !G[at(x, y - 1)]) G[at(x, y)] = 0; // the fields reach the bank
  for (let y = 22; y < 28; y++) for (let x = 26; x <= 30; x++) { G[at(x, y)] = 0; Z.path[at(x, y)] = 1; }
  Z.ruts = []; for (let y = 20; y < 81; y++) { const x = cx + (y > 27 ? Math.sin(y * .23 + Z.seed % 7) * .7 * Math.min(1, (y - 27) / 5) : y < 24 ? (24 - y) ** 2 * .19 : 0); /* past the bridge they swerve, to where the last of the cart lies */ Z.ruts.push([(x + .5) * C, (y + .5) * C]); if (y > 21) for (let i = Math.round(x) - 1; i <= Math.round(x) + 1; i++) Z.path[at(i, y)] = 1; }
  /* what keeps one from walking straight up grew here: tongues of the same wood that closes the plain, and two arms of the stream. Their middle rows are always shut, only the edges wander */
  Z.wood = new Uint8Array(W * H); const wood = (y, x0, x1) => { for (let x = x0; x <= x1; x++) { const end = Math.min(1, (x0 > 1 ? x - x0 + 1 : 9) / 3, (x1 < 25 || x0 > 30 ? x1 - x + 1 : 9) / 3), m = y + wob(x, y) * .5 * end, a = Math.min(y, Math.round(m - 2 * end)), b = Math.max(y + 1, Math.round(m + 1 + 1.4 * end)); for (let j = a; j <= b; j++) if (!G[at(x, j)] && !Z.path[at(x, j)]) G[at(x, j)] = Z.wood[at(x, j)] = 1; } };
  wood(55, 17, 25); wood(39, 1, 25); wood(39, 31, 36); const reach = y => { let x = 44; while (x < 54 && G[at(x, y)] !== 2) x++; return x + 1; };
  wet([[31.6, 55.5], [36, 55.2 + wob(2, 5) * .5], [41, 56 + wob(4, 6) * .5], [reach(55), 55.4]], 1.25); wet([[36.2, 39.5], [reach(39), 39.4]], 1.25); Z.ford = new Uint8Array(W * H); for (let y = 38; y < 42; y++) for (let x = 38; x < 42; x++) if (G[at(x, y)] === 2) { G[at(x, y)] = 0; Z.ford[at(x, y)] = 1; } // under the footbridge: painted as water, shut by the bridge itself while it is broken
  const plot = (k, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!G[at(x, y)] && !Z.path[at(x, y)]) Z.plot[at(x, y)] = k; }; plot(1, 5, 57, 22, 69); plot(2, 33, 57, 47, 69); plot(3, 5, 41, 22, 54); plot(4, 33, 41, 49, 54); for (let y = 31; y < 39; y++) for (let x = 15; x < 23; x++) if (Math.hypot(x - 18.6, (y - 34.6) / KY) < 3.6) Z.plot[at(x, y)] = 5; // the threshing floor is kept bare
  const j = (x, y, r = .8) => [x + rf(-r, r), y + rf(-r, r)], herbs = [[19.5, 73.5], [40.6, 78.4], [46.6, 72.4], [46, 43.5], [7.5, 53], [7, 73], [46, 53], [20, 43]]; for (let i = herbs.length - 1; i > 1; i--) { const k = ri(1, i);[herbs[i], herbs[k]] = [herbs[k], herbs[i]]; }
  return { main: [[cx, 76], j(cx, 68.8, .5), j(cx, 58, .5), j(cx, 45, .5), j(cx, 34.5, .5)], sides: [j(14.5, 63.5), j(40.5, 63.5), j(15, 48.3), j(40.5, 47), j(14.8, 34.5, .5), j(40.5, 34.5)], hut: [16, 75.5], cross: [[31, 51.3], [31.6, 29.6]], chests: [[46, 50], [8.5, 34.8], [46, 32]], herbs };
}
/** what stands on that plain: fences, the wheat itself, ricks, an orchard, a barn with its threshing floor, graves */
function millThings(Z, ml) {
  const p = c => (c + .5) * C, put = (f, x, y, o) => [-1.1, 0, 1.1].some(d => cell(Z, p(x + d), p(y))) ? 0 : prop(Z, f, p(x), p(y), o); // never in the stream
  /** a fence; here and there a piece of it has fallen */
  const row = (f, x0, y0, x1, y1, st) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) * C / st)); for (let i = 0; i <= n; i++) { if (R() < .1) continue; const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (!cell(Z, p(x), p(y))) put(f, x + rf(-.06, .06), y + rf(-.05, .05), { fl: R() < .5 }); } };
  for (const [a, b, y] of [[5.4, 22.6, 70.4], [33.4, 48, 70.8], [5.4, 11, 55.6]]) for (let x = a; x < b; x += rf(1.2, 3.4)) if (Math.abs(x - 14.5) > 2.4 && Math.abs(x - 40.1) > 2.4) put(pick(['tufa', 'iarba2', 'feriga', 'iarba', 'tufa2']), x, y + rf(-.5, .5), { fl: R() < .5 }); // the edge of a field: what the plough leaves
  /* the road is shut twice, each time by a piece of the same cart. The first time the only way round is on the left, through the wheat and the orchard; the second time on the right, by the pasture and the graves (see wood and wet in millLand),
     over a footbridge that is broken: its boards come out of the first wreck, so nobody reaches the mill without clearing that one.
     Whoever comes out on the road again can clear the first wreck away from behind; behind the second stands the man who drove the cart (see updCarter), and it breaks under him when he falls. From then on, every night, the straight road is open */
  [55.7, 40].forEach((y, i) => { if (S.seen['cut' + i] && S.seen.cut0) downCart(Z, p(28), p(y), i); else nodeAt(Z, 'baricada', p(28), p(y), { i, r: 105 }); }); Z.crossed = !!(S.seen.punte && S.seen.cut0); if (Z.crossed) prop(Z, 'puntea', p(39.5), p(39.5) - 46); else nodeAt(Z, 'punte', p(39.5), p(39.5), { r: 105 });
  for (const [x, L] of [[23.8, [[66.4, 69.8], [56.4, 61.4], [50.2, 55.4], [41, 45.4], [34.8, 38.4]]], [32.2, [[66.9, 70.2], [56.2, 62], [49.8, 53.8], [34, 39.7]]]]) for (const [a, b] of L) row('gardv', x, a, x, b, 58);
  for (const [x, y] of [[34.6, 59], [45.2, 58.6], [45.6, 63], [34.4, 66], [43.2, 68], [37.6, 69.2]]) put('capita', x + rf(-.4, .4), y + rf(-.3, .3), { fl: R() < .5 }); put('car', 36.4, 61.4, { fl: 1 });
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) { const x = 7 + i * 3.6 + (j & 1) * 1.6 + rf(-.3, .3), y = 43.2 + j * 3.2 + rf(-.2, .2); if (x < 22.4 && !Z.nodes.some(k => Math.hypot(k.x - p(x), k.y - p(y)) < 90)) put(R() < .5 ? 'pom' : 'pom2', x, y, { inn: 1, fl: R() < .5 }); }
  put('casah', 9.6, 31.4); put('gramada', 13.6, 30.2); Z.lights.push([p(9.6), p(31.4) - 30, 150, 0xffb060, 1]); Z.decal.push(['arie', p(18.6), p(34.6), 5], ['graunte', p(18), p(34.4), 6], ['saci', p(12.6), p(32), 7], ['graunte', p(12.2), p(32.6), 8]);
  for (const [x, y] of [[36.2, 33.4], [39.2, 32.2], [43.6, 31.6], [45.2, 34], [35.2, 36.4], [44.6, 38]]) put(R() < .5 ? 'mormant' : 'cruce', x + rf(-.3, .3), y + rf(-.3, .3));
  put('fantana', 41, 73.4); put('car', 22.2, 71.8); for (const y of [72.4, 52.6, 30.6]) put('stalp', 25.4, y);
  Z.decal.push(['pod', p(28), p(24.7), 3], ['roata', Z.boss[0] - 250, Z.boss[1] - 130, 4], ['saci', Z.boss[0] + 175, Z.boss[1] - 232, 5]);
  for (let y = 57; y < 70; y += .52) for (let x = 5; x < 23; x += .92) { const X = p(x + rf(-.2, .2)), Y = p(y + rf(-.08, .08)), c = Math.floor(Y / C) * Z.w + Math.floor(X / C), q = Z.packs.find(q => q.at === ml.sides[0]); if (Z.plot[c] !== 1 || Math.hypot((X / C - Z.burn[0]) / Z.burn[2], (Y / C - Z.burn[1]) / Z.burn[3]) < .75 + land(X / 40, Y / 40) * .4 || Math.hypot(X - q.x, (Y - q.y) / KY) < 74 + land(X / 30, Y / 30) * 60 || land(X / 90 + 7, Y / 70) > .74 || Z.nodes.some(k => Math.abs(k.x - X) < 60 && Y > k.y - 40 && Y < k.y + 60) || boxAt(Z, X, Y, 22, 10)) continue; prop(Z, R() < .5 ? 'grau' : 'grau2', X, Y, { fl: R() < .5, crop: 1 }); }
}
/** what the night of the attack left behind. It tells one story on the way up: people ran for the gate and dropped what they carried; the nearer
    the mill, the worse it is; at the bridge they made their last stand behind some logs. One cart ran for the mill and fell to pieces on the way: its back at the first
    wreck, its body at the second, the pole and the last wheel where the tracks end, by the ring of the mill. x, y in cells */
function millRuins(Z) {
  const p = c => (c + .5) * C, dec = L => { for (const [k, x, y] of L) Z.decal.push([k, p(x), p(y), ri(1, 9999)]); }, black = (x, y, a, b) => Z.soil.push([p(x), p(y), a, b, '#14100e'], [p(x) + a * .3, p(y) + b * .4, a * .6, b * .6, '#0d0b0c']); Z.soil = []; Z.burn = [20.6, 60.6, 3.6, 2.6];
  for (const [f, x, y] of [['casaarsa', 33.4, 74.2], ['casaarsa3', 45, 77.4], ['casaarsa2', 33.9, 44.4], ['casaarsa4', 22, 30], ['casaarsa3', 35.4, 29.4]]) { prop(Z, f, p(x), p(y), { fl: x < 28 }); black(x, y, 132, 52); Z.lights.push([p(x), p(y) - 26, 125, 0xff6a2a, 1]); }
  black(Z.burn[0], Z.burn[1], 150, 80); black(25.2, 53, 60, 30); black(30.9, 37.4, 66, 34); black(20.6, 11, 60, 40);
  dec([['panza', 26, 72.6], ['saci', 30.7, 71.4], ['cioburi', 29.9, 66], ['scaun', 25.4, 64.6], ['panza', 30.6, 55.4], ['scanduri', 31.6, 47.4], ['cioburi', 32.4, 46.4], ['scanduri', 30.3, 43.4], ['saci', 26.3, 51.6], ['graunte', 29.8, 52.6], ['graunte', 27, 48.6], ['roata', 26.2, 36], ['saci', 25.4, 36.4], ['scanduri', 26.6, 28.7], ['scanduri', 29.6, 27.7], ['scanduri', 24.4, 32], ['cioburi', 32.7, 31.2], ['scanduri', 22, 16.4], ['panza', 34.6, 17], ['scanduri', 34, 9]]);
  prop(Z, 'busteni', p(24.3), p(27.8), { fl: 1 }); prop(Z, 'oiste', p(31.4), p(19.9)); prop(Z, 'busteni', p(32), p(27.7));
  dec([['mal', 30.8, 73], ['mal', 25.2, 65.8], ['cioburi', 30.7, 60.2], ['mal', 25.4, 42.6], ['groapa', 25.4, 34], ['mal', 31.2, 32.6], ['panza', 25.6, 30.2]]); // no bodies: whoever fell here has risen, and only turned earth and their things are left
}
/** the ridge, after the sketch of the chapter: three open terraces one above the other with bare rock between them. Each has two ways up: a short one that is
    guarded, near the road, and a long quiet one at the far edge. The mine opens in the rock over the second terrace. Cells, not units */
function ridgeLand(Z) {
  const W = Z.w, H = Z.h, G = Z.g, at = (x, y) => y * W + x, wob = (a, k) => land(a / 3 + k, Z.seed % 97) * 1.9, S0 = [[36, 45]], bend = (x, k) => { for (const [a, b] of S0) if (x >= a && x <= b) x = (a + b) / 2; return Math.round(Math.sin(x * .17 + k + Z.seed % 7) * 1.3 + Math.sin(x * .37 + k * 3 + Z.seed % 5) * .9); }; /* the rock between two terraces winds, the same above and below */ Z.dirt = 1; Z.crag = new Uint8Array(W * H); Z.fall = new Uint8Array(W * H);
  /** straight: where the rim must not wander, since something stands against the rock */
  const shelf = (k, x0, y0, x1, y1, straight, up, low) => { for (let y = y0 - 3; y <= y1 + 3; y++) for (let x = x0; x <= x1; x++) if (x >= x0 + wob(y, k) * 1.6 && x <= x1 - wob(y, k + 5) * 1.2 && y >= y0 + (up ? bend(x, up) : 0) + (straight.some(([a, b]) => x >= a && x <= b) ? 0 : Math.floor(wob(x, k + 9))) && y <= y1 + (low ? bend(x, low) : 0) - Math.floor(wob(x, k + 20) * .8)) G[at(x, y)] = 0; };
  shelf(1, 6, 62, 50, 77, [], 2, 0); shelf(40, 4, 44, 51, 57, S0, 1, 2); shelf(80, 6, 27, 50, 39, [[3, 16], [26, 45]], 0, 1); const my = 44 + bend(40, 1);
  const line = (P, r, path) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let k = 0; k <= n; k++) { const X = a + (c - a) * k / n, Y = b + (d - b) * k / n; if (r) for (let y = Math.ceil(Y - r); y <= Y + r; y++) for (let x = Math.ceil(X - r); x <= X + r; x++) if (x > 1 && x < W - 2 && y > 3 && y < H - 2) G[at(x, y)] = 0; if (path) Z.path[at(Math.round(X), Math.round(Y))] = 1; } } };
  line([[34, 66], [33.6, 60], [34, 54]], 1.9); line([[8, 66], [8, 61.6], [11.6, 58.6], [11.6, 54]], 1.4); line([[22, 48], [22.4, 42], [22, 36]], 1.9); line([[48, 48], [48, 42.6], [46.4, 40.4], [46.4, 36]], 1.4); line([[28, 29], [28, 20]], 2.2); line([[28, 80], [28, 74]], 4.4);
  line([[28, 80], [29, 70], [34, 64], [33.6, 60], [34, 56], [30, 51], [22, 46], [22.4, 42], [22, 38], [26, 32], [28, 27], [28, 18]], 0, 1); line([[34, 56], [39.6, 51], [40, 45]], 0, 1);
  // the stream comes down from the spring along the east side, falls from terrace to terrace and leaves for the ford
  for (let y = 28; y < 65; y++) if (y < 40 || y > 43 && y < 58 || y > 61) for (let x = 47; x < 53; x++) if (!G[at(x, y)] || y > 28 && y < 39 || y > 44 && y < 57 || y > 62) G[at(x, y)] = 0;
  const P = [[56, 27], [53.4, 29.4], [53, 38], [53.4, 46], [52.8, 54], [53.4, 61], [53, 65], [56, 68]]; for (let i = 1; i < P.length; i++) for (let k = 0; k <= 30; k++) { const X = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / 30, Y = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / 30; for (let y = Math.ceil(Y - 1.2); y <= Y + 1.2; y++) for (let x = Math.ceil(X - 1.2); x <= Math.min(W - 1, X + 1.2); x++) { G[at(x, y)] = 2; if (y > 39 && y < 44 || y > 57 && y < 62) Z.fall[at(x, y)] = 1; } }
  for (let j = 3; j < 24; j++) for (let i = 0; i < W; i++) if ((i - 28) ** 2 + ((j - 13) * 1.08) ** 2 <= 9.4 * 9.4) G[at(i, j)] = 0;
  // what is rock (1) and where the ground ends and one looks down on the sleeping forest (2)
  for (let y = 9; y < 64; y++) for (let x = 2; x < 53; x++) if (G[at(x, y)] === 1) { const r = x > 9 && x < 49 && y > 24 || y > 36 && y < 48 || y > 54 || y > 21 && y < 30; if (y < 29 && x < 17 && x > 2) Z.crag[at(x, y)] = x < 16 && y < 27 ? 2 : 1; else if (r && x > 5) Z.crag[at(x, y)] = 1; }
  return { main: [[28, 78]], sides: [], hut: [11.4, 73.4], cross: [[36.6, 47], [32, 29.4]], chests: [[7.4, 50.6], [48, 31]], ores: [[47.4, 71], [47.6, 52.6], [9.6, 31]], rock: [37.4, 30.2], mouth: [40, my], view: [10, 27.7],
    /* first one young werewolf alone, with stones about him, to learn how he charges; from then on he comes in company. Stumps grow only high up, where the roots of the forest come through */
    packs: [[28.4, 69, ['pui'], .5], [43, 69.4, ['lup', 'lup', 'lup'], 1.6], [17, 71.6, ['lup', 'lup'], 1.4], [34, 64, ['lup', 'lup', 'pui'], 1.2], [9, 65.4, ['lup'], .4],
      [30, 51, ['lup', 'lup', 'lup'], 1.8], [22, 47.4, ['pui', 'lup', 'lup'], 1.2, { elite: 1 }], [11, 52, ['capcaun'], .4, { elite: 1, big: 1 }], [47, 48.6, ['lup', 'lup'], 1], [39.4, 54, ['pui'], .5],
      [41.4, 34.4, ['ciot', 'ciot', 'ciot', 'ciot'], 1.8], [31, 34, ['pui', 'pui'], 1.6], [18.6, 32, ['pui', 'ciot', 'ciot'], 1.4, { elite: 1 }], [10.4, 35, ['ciot', 'ciot', 'lup', 'lup'], 1.6]],
    stones: [[24.4, 67.4], [32.6, 70.6], [38.6, 65.6], [19.6, 66.4], [42.4, 74.4], [13, 76], [15.6, 47.6], [27, 47.6], [34.4, 52.6], [43.6, 50.2], [18, 54.6], [15, 35.6], [33.8, 36.6], [25, 30.4], [39, 37], [36, 32.6]] };
}
/** what men and wolves left on it */
function ridgeThings(Z, rl) {
  const p = c => (c + .5) * C, put = (f, x, y, o) => prop(Z, f, p(x), p(y), o), dec = L => { for (const [k, x, y] of L) Z.decal.push([k, p(x), p(y), ri(1, 9999)]); };
  for (const [x, y] of rl.stones) put('piatra', x + rf(-.3, .3), y + rf(-.2, .2), { fl: R() < .5, k: 1 });
  const [mx, my] = rl.mouth, [gx, gy] = Z.mouth = [p(mx), my * C + 6]; prop(Z, 'gurmina', gx, gy); nodeAt(Z, 'mina', gx, gy + 8, { bare: 1, r: 68 }); Z.lights.push([gx, gy - 20, 120, 0xffa850, 1]);
  dec([...[1.2, 3.15, 5.1].map(d => ['sinev', mx, my + d]), ['scanduri', 42.6, 49.6], ['minereu', 38.4, 46], ['minereu', 41.8, 47.2]]); put('vagonet', 43.6, 46.4, { fl: 1 }); put('car', 45.6, 75.4, { fl: 1 }); put('stalp', 25.4, 75.6); put('stalp', 36.8, 57);
  for (let x = 34; x < 52; x += rf(.7, 1.3)) prop(Z, pick(['brad0', 'brad1', 'brad2', 'brad0', 'mort2']), p(x), p(rf(20.4, 21.6)), { tall: 1, fl: R() < .5 }); // what still grows over the rock, out of reach
  // where the pack gathered before the attack: bones, claws, trodden ground
  dec([['oase', 26, 53.4], ['oase', 33, 48.4], ['gheare', 29, 48], ['urme', 25.6, 50], ['urme', 34, 50.6], ['gheare', 24.4, 45.4], ['gheare', 20, 38.2], ['urme', 28.4, 72], ['urme', 30.6, 66.6], ['fuga', 28.4, 75.4], ['radacini', 28, 22.6], ['oase', 8.6, 53.6]]);
  nodeAt(Z, 'vale', p(rl.view[0]), p(rl.view[1]), { bare: 1, r: 70 }); Z.lights.push([p(9), p(18), 560, 0xa8c4d8], [p(10), p(24), 360, 0x9ab8cc]);
}
/** the sleeping forest, after the sketch of the chapter: two rings of open wood round its heart. From the gate one goes round the great ring, left or right; the way into the small ring is at the far side, and the way from there into the heart is on the near side again. RING: its middle, and how much taller than wide. Cells, not units */
const RING = { x: 36, y: 42, k: 1.15 }, ringQ = (x, y) => Math.hypot(x - RING.x, (y - RING.y) / RING.k), ringAt = o => ringQ(o.x / C - .5, o.y / C - .5);
function coreLand(Z) {
  const W = Z.w, H = Z.h, G = Z.g, at = (x, y) => y * W + x, wob = (x, y) => (land(x / 3.6 + Z.seed % 97, y / 3.6) - .5) * 2.2, on = (a, q) => [RING.x + Math.sin(a * Math.PI / 180) * q, RING.y + Math.cos(a * Math.PI / 180) * q * RING.k]; /* a: 0 below, 90 on the right, 180 above */
  const blob = ([X, Y], r) => { for (let y = Math.max(3, Math.floor(Y - r - 1)); y <= Math.min(H - 4, Y + r + 1); y++) for (let x = Math.max(3, Math.floor(X - r - 1)); x <= Math.min(W - 4, X + r + 1); x++) if (Math.hypot(x - X, y - Y) < r + wob(x, y) * .4) G[at(x, y)] = 0; };
  const line = (x0, y0, x1, y1, r) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 3); for (let k = 0; k <= n; k++) { const X = x0 + (x1 - x0) * k / n + Math.sin(k / 9 + Z.seed) * .5, Y = y0 + (y1 - y0) * k / n; for (let y = Math.ceil(Y - r); y <= Y + r; y++) for (let x = Math.ceil(X - r); x <= X + r; x++) if (y > 2 && y < H - 3) G[at(x, y)] = 0; const i = at(Math.round(X), Math.round(Y)); if (!G[i]) Z.path[i] = 1; } };
  for (let y = 3; y < H - 3; y++) for (let x = 2; x < W - 2; x++) { const q = ringQ(x, y) + wob(x, y); if (q >= 21.4 && q <= 27.6 || q >= 12.7 && q <= 17.4) G[at(x, y)] = 0; }
  for (const [a, q, r] of [[112, 28.4, 3.7], [56, 28, 3.4], [-70, 28.4, 3.7], [-142, 27.4, 3.2], [-60, 17, 2.6], [104, 17, 2.6], [-28, 27.6, 3]]) blob(on(a, q), r); blob([36, 79.6], 4.6); for (let y = 3; y < H - 3; y++) for (let x = 2; x < W - 2; x++) { const q = ringQ(x, y); if (q > 18.9 && q < 20.8 || q > 10.8 && q < 12.2) G[at(x, y)] = 1; } /* never a second way through */
  line(36, 80, 36, 70, 1.9); line(36, 14, 36, 25, 1.8); line(36, 58, 36, 49, 1.8); line(36, 14, 36, 3, 1.6); Z.core = Z.dirt = 1; Z.paved = 12; /* nobody ever built here: only the old road above is of stone */
  for (let y = 30; y < 54; y++) for (let x = 24; x < 49; x++) if ((x - RING.x) ** 2 + ((y - RING.y) * 1.08) ** 2 <= 9.4 * 9.4) G[at(x, y)] = 0;
  return { main: [[36, 80]], sides: [], hut: on(-28, 26.4), cross: [[39, 14.4], on(20, 15.2)], chests: [on(112, 29.6), on(-70, 29.6), on(-60, 17.6)], silver: [on(56, 29), on(-142, 28), on(104, 17.6)], wood: [on(-100, 26.4), on(140, 25.8), on(-20, 15.6), on(84, 26.6)],
    /* whichever way one goes, it is a fight between stumps first, then what walks at night, then the maidens where both halves meet */
    packs: [[...on(0, 23.6), ['ciot', 'ciot'], 1.2],
      [...on(-46, 24.4), ['ghindar', 'ciot', 'ciot'], 1.4], [...on(-88, 24.4), ['moroi', 'moroi', 'ciot'], 1.5], [...on(-130, 24.4), ['varcolac', 'ciot', 'ciot'], 1.4, { elite: 1 }],
      [...on(42, 24.4), ['iele', 'iele'], 1], [...on(88, 24.4), ['ghindar', 'ciot', 'ciot'], 1.5], [...on(132, 24.4), ['moroi', 'moroi', 'ciot'], 1.5], [...on(178, 25), ['iele', 'iele', 'iele'], 1.2],
      [...on(136, 15), ['ghindar', 'ciot'], 1], [...on(-136, 15), ['moroi', 'moroi'], 1], [...on(84, 15.2), ['varcolac', 'iele', 'iele'], 1.2, { elite: 1 }], [...on(-84, 15), ['ghindar', 'ghindar'], 1.2], [...on(-6, 15), ['moroi', 'moroi', 'ciot'], 1.4]] };
}
/** the way out above, held shut by the roots while the Hag lives; and the things of the village that they dragged in here */
function coreThings(Z, cl) {
  const p = c => (c + .5) * C, G = Z.g; nodeAt(Z, 'drum', p(36), p(9), { bare: 1, r: 84 }); Z.lights.push([p(36), p(5), 230, 0xffd9a0, 1]);
  const on = (a, q) => [RING.x + Math.sin(a * Math.PI / 180) * q, RING.y + Math.cos(a * Math.PI / 180) * q * RING.k], near = (x, y) => Z.nodes.some(n => Math.hypot(n.x - x, n.y - y) < 64);
  // caught in the roots: a wheel, sacks, a chair, cloth, a bed of straw
  for (const [a, q, k] of [[-28, 28, 'culcus'], [-24, 27.2, 'scaun'], [58, 26.4, 'saci'], [106, 27.4, 'roata'], [-76, 27, 'panza'], [-148, 26.6, 'cioburi'], [160, 26.6, 'scaun'], [-54, 16.4, 'saci'], [110, 16.6, 'panza'], [30, 15.8, 'cioburi']]) { const [x, y] = on(a, q), X = p(x), Y = p(y); if (cell(Z, X, Y)) continue; Z.decal.push(['radacini', X, Y - 8, ri(1, 9)], [k, X, Y, ri(1, 9999)]); for (const s of [-1, 1]) if (!cell(Z, X + s * 34, Y - 16) && !near(X + s * 34, Y - 16) && R() < .75) prop(Z, 'radacina', X + s * 34, Y - 14 + R() * 8, { fl: s > 0 }); }
  Z.snares = []; for (const [q0, q1, ys, a0, a1, t0, t1] of [[20, 31, [50, 51], 53, 60, 43, 47], [11.2, 20, [39, 40], 31, 37, 43, 47]]) for (const side of [-1, 1]) { const c = []; for (const y of ys) for (let x = 2; x < Z.w - 2; x++) { const q = ringQ(x, y); if (q > q0 && q < q1 && Math.sign(x - RING.x) === side && !G[y * Z.w + x]) c.push(y * Z.w + x); } Z.snares.push({ q0, q1, side, c, a: [a0, a1], t: [t0, t1], y: ys[1] * C }); }
}
/** roots over the way out: there until the elder is home, and then gone for good */
function coreRoad(Z) {
  if (!Z.core) return; const W = Z.w; if (!past('craft')) { if (Z.shut) return; Z.shut = []; for (let y = 3; y < 8; y++) for (let x = 30; x < 43; x++) if (!Z.g[y * W + x]) { Z.g[y * W + x] = 3; Z.shut.push(y * W + x); if (y === 7 || y === 5) prop(Z, 'radacina', (x + .5) * C, (y + .8) * C, { shut: 1, fl: x & 1 }); } Z.nav = null; }
  else if (Z.shut) { for (const i of Z.shut) Z.g[i] = 0; Z.shut = null; clearPath(Z); }
}
/** the forest closes the road behind whoever goes round it: once in each half of each ring, for half a minute, and never where he stands. It is the Hag's own trick, met before she is */
function snare(s, z = Z) {
  s.on = 1; s.done = 1; s.left = 30; for (const i of s.c) z.g[i] = 3; s.L = []; for (const i of s.c) if ((i / z.w | 0) * C < s.y - 20 || R() < .5) s.L.push(prop(z, 'radacina', (i % z.w + rf(.2, .8)) * C, ((i / z.w | 0) + rf(.6, 1)) * C, { tmp: 2, fl: R() < .5 })); z.nav = null; GM.wf = null; GM.pt = 0; GM.wayT = 0;
  for (const e of E) if (!e.dead && cell(z, e.x, e.y)) [e.x, e.y] = freeSpot(e.x, e.y); shake(6); AU.p('root'); const e = E.filter(e => !e.dead && !e.boss && e.st === 'sleep' && Math.sign(e.x - z.boss[0]) === s.side && dist(e, H) < 560).sort((a, b) => dist(a, H) - dist(b, H))[0]; if (e) wake(e);
  if (!S.seen.snare) { S.seen.snare = 1; UI.toast(T('Codrul închide drumul', 'The forest closes the road'), T('Înapoi nu mai poți merge o vreme', 'For a while there is no going back')); }
}
function unsnare(s, z = Z) { if (!s.on) return; s.on = 0; for (const i of s.c) z.g[i] = 0; for (const p of s.L) { drop(p.s); p.s = null; } z.props = z.props.filter(p => !s.L.includes(p)); s.L = null; z.nav = null; GM.wf = null; }
function updCore(dt) {
  if (sealed) { for (const s of Z.snares) if (s.on && (s.left -= dt) <= 0) unsnare(s); return; } const q = ringAt(H), y = H.y / C, x = H.x / C - .5 - RING.x;
  for (const s of Z.snares) { if (s.on) { if ((s.left -= dt) <= 0) unsnare(s); continue; } if (s.done || H.dead) continue; if (q < s.q0 || q > s.q1 || Math.sign(x) !== s.side) { s.arm = 0; continue; } if (y > s.a[0] && y < s.a[1]) s.arm = 1; else if (s.arm && y > s.t[0] && y < s.t[1]) snare(s); }
}
function growForest(tier) {
  const mi = mapOf(tier), M = MAPS[mi], night = nightOf(tier), Z = mkZone(mi === 2 ? 72 : 56, mi === 2 ? 88 : 84, 'codru'), W = Z.w, H = Z.h; Z.tier = tier; Z.m = mi; Z.far = M.far; Z.pal = M.pal; Z.folk = [];
  const ml = mi ? null : millLand(Z), rl = mi === 1 ? ridgeLand(Z) : null, cl = mi === 2 ? coreLand(Z) : null, own = ml || rl || cl, main = own.main, boss = cl ? [RING.x, RING.y] : [W / 2, 13];
  const sides = own.sides, hut = own.hut;
  { // open cells cut off from the road become forest again, so nothing is ever put where nobody can walk
    const seen = new Uint8Array(W * H), s = Math.round(main[0][1]) * W + Math.round(main[0][0]), q = [s]; seen[s] = 1; for (let i = 0; i < q.length; i++) for (const b of [q[i] - 1, q[i] + 1, q[i] - W, q[i] + W]) if (!seen[b] && Z.g[b] === 0) { seen[b] = 1; q.push(b); } for (let i = 0; i < seen.length; i++) if (!seen[i] && !Z.g[i]) Z.g[i] = 1;
  }
  const px = c => (c + .5) * C, free = (n, r) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, q = Math.sqrt(R()) * r, x = px(n[0]) + Math.cos(a) * q * C, y = px(n[1]) + Math.sin(a) * q * C; if (!cell(Z, x, y) && !(own && (boxAt(Z, x, y, 30, 16) || roundAt(Z, x, y, 2))) && !Z.nodes.some(k => Math.hypot(k.x - x, k.y - y) < 60)) return [x, y]; } return [px(n[0]), px(n[1])]; };
  // the lair, and the clearing beside the gate where someone may live
  Z.boss = [px(boss[0]), px(boss[1])]; Z.bossR = 8.3 * C; Z.gateY = Z.boss[1] + 8.8 * C; prop(Z, M.lair, Z.boss[0], Z.boss[1] - 290, { fl: !!ml }); /* the wheel of the mill turns on the side of the pond */ Z.lights.push([Z.boss[0], Z.boss[1] - 330, 130, M.glow]); if (ml) nodeAt(Z, 'beci', Z.boss[0] + 62, Z.boss[1] - 262, { r: 66 }); Z.deco = [[...Z.boss, 230, M.ring], [px(main[0][0]), px(main[0][1]), 90, '#ffc070']]; Z.hut = [px(hut[0]) + 14, px(hut[1]) + 44];
  const [bl, tl] = tierLv(tier); Z.lvl = cl ? (y, x) => { const q = ringQ(x / C - .5, y / C - .5); return bl + (q > 19.4 ? 0 : q > 11 ? 1 : tl - bl); } : y => bl + clamp(Math.round((tl - bl) * (1 - (y - 900) / (Z.H - 1300))), 0, tl - bl);
  const s0 = [px(main[0][0]), px(main[0][1])]; Z.spawn = [s0[0], s0[1] + 30]; nodeAt(Z, 'troita', s0[0] + 70, s0[1] - 20, { on: 1 }); nodeAt(Z, 'iesire', s0[0] - 74, s0[1] + 46); for (const c of own.cross) nodeAt(Z, 'troita', ...free(c, .4));
  const [hx, hy] = [px(hut[0]), px(hut[1])]; if (mi === 0) { Z.folk.push({ k: 'doch', f: 'b', x: Z.hut[0], y: Z.hut[1] }); prop(Z, 'coliba', hx - 24, hy - 6); Z.lights.push([hx - 10, hy, 190, 0x7affa0, 1]); } else if (rl) { nodeAt(Z, 'fier', hx, hy); Z.lights.push([hx, hy, 150, 0xb07a60, 1]); }
  // who lives here: a pack at every turn of the road and one in every side clearing; three of them have a leader
  const more = night - 1, pack = (n, list, r, o = {}) => { const p = { list: list.slice(), at: n, x: px(n[0]), y: px(n[1]), r, ...o }; for (let i = 0; i < more; i++) p.list.push(pick(p.list)); Z.packs.push(p); return p; };
  if (own.packs) for (const [i, [x, y, list, r, o]] of own.packs.entries()) { pack([x, y], list, r, { ...o, ...(more > 0 && i === 5 ? { elite: 1 } : {}) }); if (list.length < 2) Z.packs[i].list.length = 1; } // whoever stands alone stays alone, on every night
  main.forEach((n, i) => { if (i) pack(n, M.main[i - 1], 3.4, { elite: more > 0 && i === 3 }); });
  sides.forEach((s, i) => pack(s, M.side[i], 2.6, { elite: i > 2 }));
  Z.decal = []; if (ml) millRuins(Z); for (const c of own.chests) nodeAt(Z, 'cufar', ...free(c, .4)); if (ml) { ml.herbs.slice(0, M.nodes[0][1]).forEach(c => nodeAt(Z, 'matraguna', ...free(c, .5))); millThings(Z, ml); }
  if (rl) { ridgeThings(Z, rl); for (const c of rl.ores) nodeAt(Z, 'fier', ...free(c, .4)); if (past('m2') && !S.ham[2]) nodeAt(Z, 'ham2', px(rl.rock[0]), px(rl.rock[1]), { q: 1 }); } // the last ember, only once Toma has asked for it
  if (cl) { for (const c of cl.silver) nodeAt(Z, 'argint', ...free(c, .4)); for (const c of cl.wood) nodeAt(Z, 'lemn', ...free(c, .4)); coreThings(Z, cl); }
  // the ground tells who is near: turned graves, bones, a ring of mushrooms, claws, a dragged club, wet earth
  const MARK = { strigoi: ['groapa', 'groapa', 'mal'], lup: ['oase', 'urme', 'urme'], iele: ['hora'], varcolac: ['gheare', 'oase', 'gheare'], pui: ['gheare', 'oase', 'gheare'], capcaun: ['tarat', 'oase'], moroi: ['balta', 'balta'], ciot: ['urme'] };
  for (const p of Z.packs) { const l = MARK[p.list[0]] || []; l.forEach((k, i) => { const a = i * TAU / l.length + R(), d = k === 'hora' ? 0 : rf(40, 85), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * .8; if (!cell(Z, x - 22, y) && !cell(Z, x + 22, y) && !cell(Z, x, y - 16) && !(Z.dirt && [-30, 0, 30].some(o => Z.path[Math.floor(y / C) * W + Math.floor((x + o) / C)]))) /* the cart road is left clean */ Z.decal.push([k, x, y, ri(1, 9999)]); }); }
  if (mi === 1) for (const [x, y] of STAKE) prop(Z, 'cuib', Z.boss[0] + x, Z.boss[1] + y);
  if (mi === 2) Z.decal.push(['radacini', Z.boss[0], Z.boss[1] - 288, 3]); else for (const [k, x, y] of mi ? [['oase', -120, -240], ['gheare', 130, -225], ['oase', 210, -120], ['gheare', -215, -90]] : [['balta', 170, -236], ['balta', 232, -170], ['mal', -200, -190], ['groapa', -240, -70]]) Z.decal.push([k, Z.boss[0] + x, Z.boss[1] + y, ri(1, 9999)]);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2; Z.decal.push(['semn', Z.boss[0] + Math.cos(a) * 285, Z.boss[1] + Math.sin(a) * 285 * KY, i]); }
  Z.soil = [...(Z.soil || []), [Z.hut[0] - 20, Z.hut[1] - 6, 110, 44, '#33281c'], [Z.boss[0], Z.boss[1] - 250, 170, 60, '#15110f']];
  // clutter: stumps and logs by the mill, stones on the ridge, mushrooms in the deep forest
  const few = [.004, 0, .06][mi], st = [.018, .022, .018][mi], logs = [.03, .006, .006][mi], TR = [['mort', 'oak0', 'oak1', 'mort2'], ['mort', 'brad0', 'brad2', 'mort2'], ['mort', 'oak0', 'oak1', 'brad0', 'brad2', 'mort2']][mi];
  for (let y = cl ? 8 : 24; y < H - 4; y++) for (let x = 3; x < W - 3; x++) { if (rl && [1, 2, 3, 4, 5, 6].some(d => Z.crag[y * W + x - d]) && [1, 2, 3, 4, 5, 6].some(d => Z.crag[y * W + x + d])) continue; /* nothing stands in a way up through the rock */ if (Z.g[y * W + x] || Z.path[y * W + x] || cl && ringQ(x, y) < 11 || ml && [1, 2, 5].includes(Z.plot[y * W + x])) continue; const q = R(), X = px(x), Y = px(y); if (Z.nodes.some(k => Math.hypot(k.x - X, k.y - Y) < 70) || Z.folk.some(k => Math.hypot(k.x - X, k.y - Y) < 80)) continue; let n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Z.g[(y + b) * W + x + a] === 1) n++; const lush = land(x / 3.4 + Z.seed % 97, y / 3.4), hi = rl ? lush > .62 ? .3 : .15 : lush > .6 ? .85 : lush > .45 ? .28 : .13; // on the ridge the wind lets nothing grow but short grass
    if (rl && q >= .13 && q < hi) { prop(Z, pick(GRASS), X + rf(-17, 17), Y + rf(-17, 17), { fl: R() < .5 }); continue; } if (rl && q < .036) continue; if (q >= .13 && q < hi) { const k = R(), m = lush > .6 ? 2 : 1, kind = land(x / 5 + 40, y / 5 + Z.seed % 31); for (let i = 0; i < m; i++) prop(Z, k < .04 ? 'oase' : k < .1 ? 'puiet' : i ? pick(GRASS) : kind > .5 ? pick(FERN) : k < .3 ? pick(BUSH) : pick(GRASS), X + rf(-17, 17), Y + rf(-17, 17), { fl: R() < .5 }); continue; }
    let u = q; const hit = p => (u -= p) < 0; if (hit(.036)) prop(Z, pick(BUSH), X, Y); else if (hit(few)) { prop(Z, 'ciuperci', X, Y); Z.lights.push([X, Y - 12, 74, 0x4affe0]); } else if (hit(st)) { if (n || mi === 1 && R() < .4) prop(Z, 'piatra', X, Y); } else if (hit(.014)) { if (n) { const h = R() < .4; prop(Z, h ? 'ciotp' : pick(TR), X, Y, { fl: R() < .5 }); if (h && R() < .6) Z.eyes.push({ x: X, y: Y - 13, k: R(), h: 1 }); } } else if (hit(logs) && n) prop(Z, 'busteni', X, Y); }
  forestEdge(Z, 1); tidy(Z); placeEyes(Z); coreRoad(Z); Z.amb = M.amb; Z.name = M.n; return Z;
}
/** the cellar, after the sketch of the chapter: stairs, grain, barrels and the miller's room, joined in a ring. Cells, not units */
function genCellar() {
  const Z = mkZone(44, 50, 'codru'), W = Z.w, at = (x, y) => y * W + x, p = c => (c + .5) * C, open = (x, y) => { if (x > 1 && y > 3 && x < W - 2 && y < Z.h - 1) Z.g[at(x, y)] = 0, Z.path[at(x, y)] = 1; };
  Object.assign(Z, { tier: 1, m: 0, under: 1, small: 0, map: CELLAR, pal: CELLAR.pal, amb: CELLAR.amb, name: CELLAR.n, folk: [], far: '', deco: [], decal: [] });
  const room = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) open(x, y); }, way = (...P) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let k = 0; k <= n; k++) { const X = Math.round(a + (c - a) * k / n), Y = Math.round(b + (d - b) * k / n); room(X - 1, Y - 1, X + 1, Y + 1); } } };
  room(15, 35, 28, 44); room(4, 23, 16, 32); room(28, 23, 40, 32); room(14, 9, 30, 20); way([17, 37], [11, 31]); way([26, 37], [32, 31]); way([10, 24], [10, 16], [15, 15]); way([34, 24], [34, 16], [29, 15]); room(21, 45, 23, 48);
  const put = (f, x, y, o) => prop(Z, f, p(x), p(y), o), dec = (k, x, y) => Z.decal.push([k, p(x), p(y), ri(1, 9999)]), lamp = (x, y) => { put('opait', x, y - .35); Z.lights.push([p(x), p(y) - 46, 190, 0xffa850, 1]); };
  Z.spawn = [p(22), p(42)]; Z.lvl = y => y < 21 * C ? 4 : 3; nodeAt(Z, 'troita', p(26), p(41), { on: 1 }); nodeAt(Z, 'iesire', p(22), p(46.4), { bare: 1, r: 70 }); Z.lights.push([p(22), p(48), 210, 0x8fb0e0]); dec('trepte', 22, 47); dec('zavor', 19.4, 43.2);
  /** a foe that waits inside a barrel: near is how close the hero may come, mill: it waits for the miller's call */
  const lurk = (x, y, o) => Z.packs.push({ list: ['strigoi'], at: [x, y], x: p(x), y: p(y), r: 0, cask: put('butoi', x, y), ...o });
  const foes = (x, y, list, o = {}) => Z.packs.push({ list, at: [x, y], x: p(x), y: p(y), r: .8, ...o });
  // the first barrel that opens stands alone, in spilled flour, where whoever comes in has to see it
  dec('faina', 22, 37.2); lurk(22, 36.6, { near: 215 }); for (const [x, y] of [[15.6, 36.4], [16.8, 36], [27.6, 43.4]]) put('butoi', x, y, { fl: 1 }); lamp(20, 35);
  // the grain room is walked in a circle, round a heap of sacks. Somebody small slept here
  put('saci3', 10, 28); put('saci3', 11.1, 28.7, { fl: 1 }); dec('graunte', 9, 29.4); dec('graunte', 12.6, 29.6); for (const [x, y] of [[4.8, 24.2], [6.4, 23.8], [4.8, 32], [14.8, 24], [15.6, 32]]) put('saci3', x, y, { fl: x > 9 }); dec('culcus', 6.7, 30.6); dec('graunte', 14, 25.2); lamp(7, 23); foes(7.3, 26.4, ['strigoi']); foes(13.6, 26.6, ['strigoi']);
  // the barrel room is crossed on the slant, and one of the barrels by the way out is not empty
  for (const [x, y] of [[29, 24.4], [30.3, 24], [39.6, 28.2], [39.2, 29.4], [39.5, 32], [38, 31.8], [29.2, 27.4]]) put('butoi', x, y, { fl: R() < .5 }); dec('scanduri', 32, 26.4); dec('cioburi', 36.6, 31); foes(36, 28.4, ['strigoi']); lurk(37, 25.2, { near: 150 }); Z.lights.push([p(34), p(27), 130, 0x6a7aa8]);
  // the miller, between two barrels; behind him what he guards, and the way on
  dec('faina', 22, 15.4); dec('faina', 19, 17.6); foes(22, 14.4, ['strigoi'], { r: 0, elite: 1, miller: 1 }); lurk(18, 12.2, { mill: 1 }); lurk(26, 11.8, { mill: 2 }); for (const [x, y] of [[14.8, 10.4], [15.8, 9.9], [14.8, 19.4], [29.4, 19.2]]) put('butoi', x, y); put('saci3', 16, 19.6);
  put('gura', 22, 8.5); nodeAt(Z, 'tunel', p(22), p(8.9), { bare: 1, r: 62 }); put('butuc', 22, 11.2); if (!hamGot()) nodeAt(Z, 'ciocan', p(22), p(11.2) + 1, { q: 1, r: 60 }); nodeAt(Z, 'cufar', p(29.2), p(13)); lamp(19, 9); lamp(25, 9);
  return Z;
}
/** down into the cellar: by the stairs, or back in through the tunnel */
let cellar = null;
/** a map grown for a new visit: afresh, or as he left it, even if the game was closed in between (S.map; the foes and the loot follow in enter) */
function grown(gen, key, fresh) {
  const Z = gen(), M = !fresh && S.map[key]; Z.keep = !!M; if (!M) return Z;
  for (const k in M.g) { const L = Z.nodes.filter(n => n.k === k); for (const i of M.g[k]) { const n = L[i]; if (!n) continue; if (k === 'cufar') n.open = 1; else if (k === 'troita') { n.on = 1; if (M.last === i) n.last = 1; } else { n.gone = 1; if (HEWS[k]) prop(Z, k + 'r', n.x, n.y); } } }
  if (Z.fold && M.done) Z.fold.done = 1; if (Z.boss && (M.all || M.k.b)) nodeAt(Z, 'portal', Z.boss[0] + 110, Z.boss[1] - 170); Z.nav = null; return Z;
}
function goCellar(fresh, tunnel) { UI.fade(() => { if (fresh || !cellar) cellar = grown(genCellar, 0, fresh); enter(cellar, tunnel && [24.5 * C, 11 * C]); UI.obj(); }); }

/** the ford, after the sketch of the chapter: a glade that the stream crosses three times. The water can be waded anywhere, but it holds the feet; the stones do not. Cells, not units */
function genFord() {
  const Z = mkZone(44, 60, 'codru'), W = Z.w, at = (x, y) => y * W + x, p = c => (c + .5) * C, G = Z.g, wob = (x, y) => land(x / 4 + Z.seed % 89, y / 4) - .5;
  Object.assign(Z, { tier: 1, m: -1, small: -1, map: FORD, pal: FORD.pal, amb: FORD.amb, name: FORD.n, folk: [], far: 'brad', deco: [], decal: [], soil: [], dirt: 1, crossed: 0, plot: new Uint8Array(W * Z.h), ford: new Uint8Array(W * Z.h), dry: new Uint8Array(W * Z.h) });
  const line = (P, f) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let k = 0; k <= n; k++) f(a + (c - a) * k / n, b + (d - b) * k / n); } }, disc = (X, Y, r, f) => { for (let y = Math.max(0, Math.ceil(Y - r)); y <= Math.min(Z.h - 1, Y + r); y++) for (let x = Math.max(0, Math.ceil(X - r)); x <= Math.min(W - 1, X + r); x++) if ((x - X) ** 2 + (y - Y) ** 2 <= r * r) f(x, y); };
  for (let y = 7; y < 58; y++) for (let x = 3; x < 41; x++) if (((x - 22) / 16.9) ** 2 + ((y - 31.4) / 25.2) ** 2 < 1 + wob(x, y) * .3) G[at(x, y)] = 0;
  for (const P of [[[22, 56], [22, 50]], [[22, 14], [22, 6]]]) line(P, (X, Y) => disc(X, Y, 3.1, (x, y) => { if (y > 3) G[at(x, y)] = 0; })); line([[31, 21.4], [38, 19.6]], (X, Y) => disc(X, Y, 1.5, (x, y) => G[at(x, y)] = 0));
  // at its two bends the stream runs hard by the wood, so no dry strip leads round it
  for (let y = 20; y < 32; y++) for (let x = 0; x < 6; x++) G[at(x, y)] = 1; for (let y = 31; y < 42; y++) for (let x = 38; x < W; x++) G[at(x, y)] = 1;
  const j = () => rf(-.35, .35); line([[0, 46 + j()], [8, 45.4 + j()], [14.7, 44.4], [22.7, 42.8], [30.8, 41], [36.2, 38.4], [36.6, 33.6], [30, 32 + j()], [23, 31], [14, 30 + j()], [7.4, 28.6], [7, 23], [13, 19.6 + j()], [21.7, 18.2], [30, 15.6 + j()], [37, 13 + j()], [43, 11.6]], (X, Y) => disc(X, Y, 1.45, (x, y) => { const i = at(x, y); if (G[i] === 1) G[i] = 2; else if (!G[i]) Z.ford[i] = 1; }));
  // the road, from the old gate of the village to the rock, and the stones it is crossed on
  line([[22, 57], [22.7, 48], [22.7, 41], [20.4, 37], [24.8, 33.4], [21.4, 28.6], [25, 25], [21.7, 21], [21.7, 15.6], [22, 5]], (X, Y) => { const i = at(Math.round(X), Math.round(Y)); if (!Z.ford[i]) Z.path[i] = 1; });
  const stones = (P, r) => line(P, (X, Y) => disc(X, Y, r, (x, y) => { const i = at(x, y); if (Z.ford[i] && !Z.dry[i]) { Z.dry[i] = 1; Z.decal.push(['lespede', p(x) + rf(-3, 3), p(y) + rf(-3, 3), ri(1, 9999)]); } })); stones([[22, 45], [22, 41]], 1); stones([[24.4, 33.4], [21.6, 28.8]], .8); stones([[22, 21], [22, 15.4]], 1.5);
  const put = (f, x, y, o) => prop(Z, f, p(x), p(y), o), dec = L => { for (const [k, x, y] of L) Z.decal.push([k, p(x), p(y), ri(1, 9999)]); }, foes = (x, y, list, o = {}) => Z.packs.push({ list, at: [x, y], x: p(x), y: p(y), r: 1, ...o });
  Z.spawn = [p(22), p(52)]; Z.lvl = y => y < 26 * C ? 5 : 4; nodeAt(Z, 'troita', p(27), p(50.6), { on: 1 }); nodeAt(Z, 'iesire', p(19.6), p(54.6)); put('gura', 14, 49.4); nodeAt(Z, 'intoarce', p(14), p(49.9), { bare: 1, r: 66 });
  // the near bank: a cart that got no further, and two who were on it
  put('car', 17.4, 46.9, { fl: 1 }); dec([['roata', 19.6, 47.6], ['saci', 15.6, 47.6], ['panza', 25, 47.4], ['fuga', 22.7, 48.6], ['fuga', 22.6, 46.3]]); foes(29.6, 47.4, ['strigoi', 'strigoi']);
  // beyond the first stones one wolf, alone, with room to learn it
  foes(22.6, 38.4, ['lup'], { r: .4 }); dec([['urme', 24.6, 39.6], ['fuga', 21.3, 39.2]]);
  // on the right the carter, with his back to a fallen trunk
  if (!S.seen.neagu) { Z.folk.push({ k: 'neagu', f: 'N', x: p(32), y: p(36.4), r: 70 }); foes(29.3, 37.2, ['lup', 'lup'], { r: .9, neagu: 1 }); } else foes(29.3, 37.2, []); /* their place in the list is kept: S.map counts by it */ put('busteni', 33.3, 35.5, { fl: 1 }); dec([['gheare', 30.8, 35.4]]);
  // on the left, in the crook of the stream, a charcoal pit that still glows; a black trail leads to it
  dec([['carbuni', 18.4, 38], ['carbuni', 16.3, 37.8], ['carbuni', 14.4, 37], ['carbuni', 12.7, 36.2]]); for (const [x, y] of [[16.3, 37.8], [12.7, 36.2]]) Z.lights.push([p(x), p(y), 60, 0xff7a3a, 1]); put('bocsa', 9.8, 34); Z.lights.push([p(9.8), p(34) - 20, 150, 0xff7a3a, 1]); if (!S.ham[0]) nodeAt(Z, 'ham0', p(10.8), p(35.7), { q: 1 }); nodeAt(Z, 'cufar', p(14), p(34)); foes(14, 38.4, ['strigoi', 'strigoi']); Z.soil.push([p(9.8), p(34.4), 96, 40, '#121010']);
  // over the slanted stones they come from one side
  foes(27.6, 26, ['strigoi', 'lup', 'lup']); dec([['fuga', 24, 26], ['oase', 29.5, 28]]);
  // where the path to the sheepfold leaves the road, it is closed by trunks
  foes(31, 22.6, ['strigoi', 'strigoi', 'strigoi'], { elite: 1 }); if (!S.seen.stana) { put('busteni', 35.2, 19.9, { shut: 1 }); put('busteni', 36.4, 20.9, { fl: 1, shut: 1 }); } put('stalp', 33.4, 19.4); nodeAt(Z, 'stana', p(35), p(20.8), { bare: 1, r: 76 }); dec([['groapa', 30, 24], ['mal', 33, 23.4]]);
  // the last stones, two wolves a little apart, and then nothing: only rock and a howl
  foes(18.6, 14.2, ['lup'], { r: .4 }); foes(25.6, 12.6, ['lup'], { r: .4 }); dec([['urme', 20.4, 16.2], ['fuga', 21.7, 12.8], ['gheare', 24.6, 9.6]]); for (const [x, y, fl] of [[17.6, 10.6], [18.2, 8.6, 1], [26.2, 9.8, 1], [25.6, 7.8], [17, 12.6, 1], [28.4, 11.4]]) put('piatra', x, y, { fl }); nodeAt(Z, 'sus', p(22), p(6.8), { bare: 1, r: 74 }); Z.lights.push([p(22), p(5), 170, 0x8fb0d8, 1]);
  for (const [f, x, y] of [['oak0', 33.4, 45], ['mort', 9.6, 42], ['brad2', 34, 28.6], ['brad0', 11, 25.4], ['mort2', 15.6, 22.8], ['brad0', 30.6, 11.4], ['piatra', 9.4, 26.6], ['piatra', 31.4, 18.8], ['busteni', 12.6, 53]]) put(f, x + rf(-.4, .4), y + rf(-.3, .3), { fl: R() < .5 });
  // what grows on the banks; the upper one is already bare rock
  const near = (x, y, d) => Z.nodes.some(k => Math.hypot(k.x - x, k.y - y) < d) || Z.folk.some(k => Math.hypot(k.x - x, k.y - y) < 70); for (let y = 7; y < 57; y++) for (let x = 3; x < 41; x++) { const i = at(x, y); if (G[i] || Z.ford[i] || Z.path[i]) continue; const X = p(x), Y = p(y), q = R(), hi = land(x / 3.4 + Z.seed % 97, y / 3.4) > .58 ? .55 : .14; if (near(X, Y, 66)) continue; if (y < 15) { if (q < .05) prop(Z, 'piatra', X, Y, { fl: R() < .5 }); else if (q < .13) prop(Z, pick(GRASS), X + rf(-15, 15), Y + rf(-15, 15)); continue; } if (q < hi) prop(Z, q < .015 ? 'puiet' : R() < .4 ? pick(FERN) : R() < .3 ? pick(BUSH) : pick(GRASS), X + rf(-17, 17), Y + rf(-17, 17), { fl: R() < .5 }); }
  forestEdge(Z, 1); tidy(Z); placeEyes(Z); return Z;
}
let ford = null;
/** from: 1 out of the tunnel, 2 down from the sheepfold */
function goFord(fresh, from) { UI.fade(() => { if (fresh || !ford) ford = grown(genFord, -1, fresh); else if (S.seen.neagu && ford.folk.length) { ford.folk = []; ford.npcs = null; for (const [k, l] of ford.bins) ford.bins.set(k, l.filter(q => q.f !== 'npc')); ford.nav = null; } /* he has gone home */ enter(ford, from === 2 ? [32.6 * C, 21.6 * C] : from && [15.5 * C, 52 * C]); UI.obj(); }); }
/** the trunks across the path to the sheepfold are rolled away, once and for all */
function clearPath(z) { const T1 = z.props.filter(p => p.shut); z.props = z.props.filter(p => !p.shut); for (const [k, l] of z.bins) z.bins.set(k, l.filter(q => !T1.some(p => q.f === p.f && q.px === p.x && q.py === p.y))); for (const p of T1) { drop(p.s); p.s = null; } z.nav = null; GM.wf = null; }

/** the sheepfold, after the sketch of the chapter: one round pen with three breaches, and the pack comes in through all of them. Units from the middle of the pen */
function genFold() {
  const Z = mkZone(40, 40, 'codru'), W = Z.w, at = (x, y) => y * W + x, p = c => (c + .5) * C, G = Z.g, X0 = 820, Y0 = 800, wob = (x, y) => land(x / 4 + Z.seed % 89, y / 4) - .5;
  Object.assign(Z, { tier: 1, m: -2, small: -2, map: FOLD, pal: FOLD.pal, amb: FOLD.amb, name: FOLD.n, folk: [], far: 'brad', deco: [], decal: [], soil: [], dirt: 1, plot: new Uint8Array(W * Z.h), mid: [X0, Y0], fold: { w: 0, t: 0 } });
  for (let y = 5; y < 36; y++) for (let x = 3; x < 37; x++) if (((x - 20) / 14.6) ** 2 + ((y - 19.6) / 13.2) ** 2 < 1 + wob(x, y) * .25) G[at(x, y)] = 0;
  const way = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G[at(x, y)] = 0; }; way(2, 19, 9, 23); way(31, 15, 37, 18); way(21, 4, 25, 9);
  for (let x = 2; x < 15; x++) { const y = 20 + Math.round(Math.sin(x * .7 + Z.seed % 5) * .8); Z.path[at(x, y)] = 1; if (x % 3) Z.path[at(x, y + 1)] = 1; }
  const put = (f, x, y, o) => prop(Z, f, X0 + x, Y0 + y, o), dec = L => { for (const [k, x, y] of L) Z.decal.push([k, X0 + x, Y0 + y, ri(1, 9999)]); };
  Z.gaps = [[-342, 49, -1, 0], [120, -306, 0, -1], [342, -66, 1, 0]]; Z.lvl = () => 5;
  Z.spawn = [p(6.4), p(20.7)]; nodeAt(Z, 'troita', p(9), p(17.8), { on: 1 }); nodeAt(Z, 'iesire', p(6.6), p(24)); nodeAt(Z, 'lavad', p(2.8), p(20.6), { bare: 1, r: 66 }); Z.lights.push([p(2.6), p(20.6), 170, 0x8fb0d8, 1]);
  // what is left of the place: a cold hut, a trough, bones, and the horn that was meant to warn the village
  put('coliba', -120, -160, { cold: 1, tint: 0x7c86a0 }); put('busteni', -170, 190); nodeAt(Z, 'cufar', X0 + 180, Y0 + 130); Z.decal.push(['bucium', X0 - 440, Y0 + 128, 7]); nodeAt(Z, 'bucium', X0 - 440, Y0 + 128, { bare: 1, r: 58 });
  dec([['saci', -20, -146], ['scaun', -196, -120], ['oase', 60, 30], ['oase', -110, 90], ['oase', 210, -20], ['gheare', -30, 190], ['gheare', 220, -150], ['scanduri', -372, 20], ['scanduri', 150, -334], ['scanduri', 374, -96], ['urme', -390, 60], ['urme', 110, -390], ['urme', 430, -70], ['urme', 20, -60]]); Z.soil.push([X0, Y0 + 10, 250, 190, '#2e271d'], [X0 - 120, Y0 - 130, 110, 40, '#2a221a']);
  Z.lights.push([X0, Y0, 420, 0x6a7a90, 1], ...Z.gaps.map(([x, y]) => [X0 + x, Y0 + y, 150, 0x8094b8, 1]));
  const near = (x, y) => Z.nodes.some(k => Math.hypot(k.x - x, k.y - y) < 66), pen = (x, y) => Math.abs(x - X0) < 372 && y > Y0 - 330 && y < Y0 + 330;
  for (let y = 5; y < 36; y++) for (let x = 3; x < 37; x++) { const i = at(x, y), X = p(x), Y = p(y), q = R(); if (G[i] || Z.path[i] || near(X, Y)) continue; if (pen(X, Y)) { if (q < .1 && Math.abs(X - X0) < 250 && Math.abs(Y - Y0) < 190) prop(Z, pick(GRASS), X + rf(-15, 15), Y + rf(-12, 12)); continue; } if (q < .03) prop(Z, 'piatra', X, Y, { fl: R() < .5 }); else if (q < (land(x / 3.4 + Z.seed % 97, y / 3.4) > .55 ? .5 : .16)) prop(Z, R() < .3 ? pick(FERN) : pick(GRASS), X + rf(-17, 17), Y + rf(-17, 17), { fl: R() < .5 }); }
  forestEdge(Z, 1); tidy(Z); placeEyes(Z);
  // the wattle goes up last, so that nothing moves it: it runs in steps round the pen, open in three places
  for (const s of [-1, 1]) { for (const y of [280, -306]) for (const x of [80, 160]) if (s < 0 || y > 0) put('gard', s * x, y); for (const [x, y] of [[240, 222], [305, 164], [305, -188], [240, -246]]) put('gard', s * x, y); for (const [x, y] of [[200, 278], [280, 220], [280, -190], [200, -248]]) put('gardv', s * x, y); for (const y of [160, 102, 44, -14, -72, -130]) if (!(s < 0 ? y === 44 || y === 102 : y === -14 || y === -72)) put('gardv', s * 342, y); }
  put('gard', 0, 280); put('gard', 0, -306); return Z;
}
/** whoever left before the pack was beaten finds it whole again */
let fold = null;
function goFold(fresh) { UI.fade(() => { if (fresh || !fold) fold = grown(genFold, -2, fresh); else if (!fold.fold.done) { fold.E = []; fold.fold = { w: 0, t: 0 }; } enter(fold); UI.obj(); }); }
/** the pack: two and two from two sides, then one through every breach, then the she-wolf, who calls the last two when she is half beaten */
function updFold(dt) {
  const F = Z.fold, [x0, y0] = Z.mid; if (F.done || H.dead || H.ghost) return; const left = E.filter(e => !e.dead).length; F.t += dt;
  const come = (g, n, o = {}) => { const [a, b, u, v] = Z.gaps[g], L = []; for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * 34, [x, y] = freeSpot(x0 + a + u * 130 + v * s, y0 + b + v * 90 + u * s); L.push(spawn('lup', x, y, Z.lvl(y) + (o.she ? 1 : 0), { awake: 1, alert: .25 + i * .15, pack: F, ...o })); } AU.p('growl', { x: x0 + a, y: y0 + b }); for (let i = 0; i < 3; i++) puff(x0 + a + rf(-20, 20), y0 + b + rf(-10, 10), 2, 50, 0x8a8478, 6); return L[0]; }, next = w => { F.w = w; F.t = 0; };
  if (!F.w) { if (Math.abs(H.x - x0) < 235 && Math.abs(H.y - y0) < 235) { next(1); AU.far('urlet', 0); UI.toast(T('Haita', 'The pack'), T('Vin prin spărturile gardului', 'They come through the breaches in the fence')); } }
  else if (F.w === 1) { if (F.t > 1.1) { come(1, 2); next(2); } }
  else if (F.w === 2) { if (F.t > 1) { come(2, 2); next(3); } }
  else if (F.w === 3) { if (left < 2) next(4); }
  else if (F.w === 4) { if (F.t > .8) { for (const g of [0, 1, 2]) come(g, 1); next(5); } }
  else if (F.w === 5) { if (!left) { next(6); AU.far('urlet', 0); } }
  else if (F.w === 6) { if (F.t > 1.6) { F.she = come(1, 1, { she: 1, elite: 1, mods: ['iute'] }); next(7); UI.toast(T('Lupoaica', 'The She-Wolf'), T('Ea conduce haita', 'She leads the pack')); } }
  else if (F.w === 7 && !F.she.dead && !F.called && F.she.hp < F.she.mhp / 2) { F.called = 1; AU.p('lu_urla', F.she); ringFx(F.she.x, F.she.y, 70, 0xe0b070, .9); come(0, 1); come(2, 1); }
  else if (F.w === 7 && F.she.dead && !left) { F.done = 1; S.seen.lup = 1; if (recOf()) recOf().done = 1; save(); GM.wayT = 0; UI.obj(); AU.p('level'); UI.toast(T('Haita a căzut', 'The pack has fallen'), T('Cufărul ciobanului e în țarc', 'The shepherd’s chest is in the pen')); }
}
/** the mine, after the sketch of the chapter: a gallery that comes down behind whoever walks in, the miner's chamber, a hole in the back wall where the roots of the forest broke through, and an old gallery that leads round to the entrance, behind boards. Cells, not units */
const ROOF = { d: { n: ['Tavanul minei', 'The roof of the mine'] }, mods: [], hp: 1, stun: 0, dead: 0 };
function genMine() {
  const Z = mkZone(54, 54, 'codru'), W = Z.w, at = (x, y) => y * W + x, p = c => (c + .5) * C, open = (x, y) => { if (x > 1 && y > 3 && x < W - 2 && y < Z.h - 1) Z.g[at(x, y)] = 0; }, wob = (x, y) => land(x / 3 + Z.seed % 89, y / 3) - .5, shut = !!S.seen.surpat;
  Object.assign(Z, { tier: 2, m: -3, under: 1, small: -3, map: MINE, pal: MINE.pal, amb: MINE.amb, name: MINE.n, folk: [], far: '', deco: [], decal: [], soil: [], dirt: 1, raw: 1 });
  const blob = (X, Y, a, b) => { for (let y = 0; y < Z.h; y++) for (let x = 0; x < W; x++) if (((x - X) / a) ** 2 + ((y - Y) / b) ** 2 < 1 + wob(x, y) * .3) open(x, y); }, way = (P, path) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let k = 0; k <= n; k++) { const X = Math.round(a + (c - a) * k / n), Y = Math.round(b + (d - b) * k / n); for (let y = Y - 1; y <= Y + 1; y++) for (let x = X - 1; x <= X + 1; x++) open(x, y); if (path) Z.path[at(X, Y)] = 1; } } };
  blob(27, 25, 14, 7.5); blob(27, 8.6, 9, 4); way([[27, 19], [27, 11]]); way([[11, 52], [11, 36], [17, 28]], 1); way([[17, 28], [27, 26], [38, 26]], 1); way([[38, 26], [44, 29], [44, 36], [36, 38], [20, 38], [20, 48]], 1); way([[20, 48], [11, 48]]); Z.g[at(11, 53)] = 0;
  const put = (f, x, y, o) => prop(Z, f, p(x), p(y), o), dec = L => { for (const [k, x, y] of L) Z.decal.push([k, p(x), p(y), ri(1, 9999)]); }, lamp = (x, y) => { put('opait', x, y); Z.lights.push([p(x), p(y) - 32, 200, 0xffa850, 1]); }, foes = (x, y, list, o = {}) => Z.packs.push({ list, at: [x, y], x: p(x), y: p(y), r: .8, ...o });
  Z.spawn = [p(11), p(49)]; Z.lvl = () => 5;
  nodeAt(Z, 'iese', p(11), p(51.6), { bare: 1, r: 70 }); Z.lights.push([p(11), p(53), 230, 0x8fb0e0]);
  // the way in: props, rails, one of the dead miners, and further up the place where the roof gives
  for (const y of [48, 44, 40.4, 36.6]) for (const s of [-1, 1]) if (y < 48 || s < 0) put('proptea', 11 + s * 1.55, y, { fl: s > 0 }); for (let y = 51; y > 35; y -= 1.95) dec([['sinev', 11, y]]); dec([['crapat', 11, 41.6], ['crapat', 11.4, 39.6]]); foes(11, 45, ['strigoi'], { r: .3 }); if (shut) put('surpare', 11, 41.8); lamp(12.2, 35.2);
  // the chamber: the miner by his cart, the dead who dug with him, iron in the walls. In the middle and by the way out the roof is loose
  if (!past('m3')) { Z.folk.push({ k: 'baies', f: 'M', x: p(18), y: p(24.2), gh: 1 }); Z.lights.push([p(18), p(23.4), 130, 0x7fc8ff]); } put('vagonet', 21, 22.4); lamp(16.4, 22.2); lamp(37.6, 22.4); for (let x = 20.4; x < 37; x += 1.95) dec([['sineh', x, 26.4]]); dec([['minereu', 22.6, 23.6], ['minereu', 35.6, 21.8], ['scanduri', 31.6, 29.4], ['scaun', 19.4, 21.4], ['panza', 33, 23.4]]);
  foes(31, 22.6, ['strigoi', 'strigoi', 'strigoi']); foes(37.4, 28, ['moroi', 'moroi']); for (const [x, y] of [[34.6, 20.6], [21, 30]]) nodeAt(Z, 'fier', p(x), p(y)); for (const [x, y] of [[24, 20.4], [30, 30.2]]) put('proptea', x, y);
  Z.weak = [[p(27.4), p(26), 150], [p(44), p(33), 120]]; dec([['crapat', 27, 25], ['crapat', 29.4, 27.6], ['crapat', 25, 28], ['crapat', 44, 33], ['crapat', 43.6, 30.8]]);
  // behind it the wall is broken from the other side: roots, and what they came for, the last warm thing in the mine
  for (const [x, y, fl] of [[22.4, 6.2], [25, 5.4, 1], [29.2, 5.4], [31.8, 6.2, 1], [23.4, 11.4, 1]]) put('radacina', x, y, { fl }); dec([['radacini', 27, 9.6], ['radacini', 27.6, 14.6]]); Z.lights.push([p(27), p(8), 210, 0x6fd0a0, 1]); if (past('m2') && !S.ham[1]) nodeAt(Z, 'ham1', p(27), p(7.2), { q: 1 }); nodeAt(Z, 'cufar', p(32), p(8.6)); nodeAt(Z, 'fier', p(20.8), p(8.4)); foes(23.4, 9.4, ['ciot'], { r: .3 }); foes(30, 10, ['ciot'], { r: .3 });
  // the way back: an old gallery round under the chamber, to boards nailed over it close by the entrance
  for (const [x, y] of [[44, 35], [20, 41.6]]) for (const s of [-1, 1]) put('proptea', x + s * 1.55, y, { fl: s > 0 }); for (let x = 23.4; x < 36; x += 1.95) dec([['sineh', x, 38.4]]); dec([['scanduri', 30.4, 37.2], ['minereu', 40.6, 36.6], ['panza', 19.2, 38], ['scanduri', 17, 48.4]]); lamp(45.2, 28.8); lamp(28.6, 36.9); lamp(21.3, 46.8);
  if (S.seen.mscurt) put('batutes', 20, 44.4); else nodeAt(Z, 'batute', p(20), p(44.4), { r: 84 });
  for (let y = 4; y < 52; y++) for (let x = 2; x < W - 2; x++) { const i = at(x, y); if (Z.g[i] || Z.path[i] || R() > .05 || Z.nodes.some(k => Math.hypot(k.x - p(x), k.y - p(y)) < 70) || Z.folk.some(k => Math.hypot(k.x - p(x), k.y - p(y)) < 80)) continue; Z.decal.push(['minereu', p(x), p(y), ri(1, 9999)]); }
  return Z;
}
let mine = null;
function goMine(fresh) { UI.fade(() => { if (fresh || !mine || past('m3') && mine.folk.length) mine = grown(genMine, -3, fresh); if (!S.seen.surpat) mine.giveT = null; /* whoever left before it came down is warned again */ S.seen.mina = 1; enter(mine); UI.obj(); }); }
/** back out on the ridge, where one went in */
function goRidge() { UI.fade(() => { if (!forest || mapOf(forest.tier) !== 1) { const t = mapOf(S.tier) === 1 && S.tier <= S.maxTier ? S.tier : 2; forest = grown(() => genForest(t), t); } S.tier = forest.tier; const [x, y] = forest.mouth; enter(forest, [x, y + 62]); UI.obj(); }); }
/** the roof comes down on one spot; the dust tells where, more than a second before. It does not choose whom it hits */
function caveIn(x, y, r = 46) { AU.p('creak', { x, y }); hazard({ x, y, r, T: 1.3, dmg: 46, foe: ROOF, big: 1, cave: 1, snd: 'lu_zid', col: 0xffb45a, on: () => { shake(5); rocks(x, y, 12, [0x6a6268, 0x4a434a, 0x8a8086]); puff(x, y, 12, 120, 0xa09488, 9); for (const e of E) if (!e.dead && e.s && !e.hidden && dist(e, { x, y }) < r + e.r) hitFoe(e, 1.5, { quiet: 1 }); } }); }
function updMine(dt) {
  if (H.dead || H.ghost) return; for (const h of HZ) if (h.cave && R() < dt * 26) { const x = h.x + rf(-.7, .7) * h.r, y = h.y + rf(-.4, .4) * h.r; fx('dot', x, y - 130, .5, (o, k) => sz(o.s.setPosition(x, y - 130 * (1 - k * k)).setTint(0xc8b8a0).setAlpha(.8), .5), DEEP); }
  if (!S.seen.surpat) { const Y = 41.8 * C, X = 11.5 * C; if (Z.giveT == null) { if (H.y < 38 * C) { Z.giveT = 1.5; AU.p('creak', H); shake(4); UI.toast(T('Tavanul cedează', 'The roof is giving way'), T('Unde cade praf, cade și piatra', 'Where dust falls, stone will follow')); for (const y of [41.8, 40.4]) caveIn(X + rf(-14, 14), y * C, 58); } }
    else if ((Z.giveT -= dt) <= 0 && H.y < 40 * C) { S.seen.surpat = 1; prop(Z, 'surpare', X, Y); Z.nav = null; GM.wf = null; GM.pt = 0; GM.wayT = 0; save(); shake(10); AU.p('slam'); AU.p('lu_zid'); puff(X, Y, 22, 190, 0xa09488, 11); rocks(X, Y, 18, [0x6a6268, 0x4a434a, 0x8a8086]); for (const e of E) if (!e.dead && Math.abs(e.y - Y) < 60 && Math.abs(e.x - X) < 90) { e.hp = 0; killFoe(e); } for (const e of E) if (!e.dead && e.y > Y) e.st = 'sleep'; UI.toast(T('Galeria s-a surpat', 'The gallery has come down'), T('Caută altă ieșire', 'Find another way out')); UI.obj(); } return; }
  const w = Z.weak.find(([x, y, r]) => Math.hypot(H.x - x, (H.y - y) / KY) < r); if (!w) { Z.dropT = .5; return; } if ((Z.dropT = (Z.dropT ?? .5) - dt) > 0) return; Z.dropT = rf(2.2, 3.4); const [x, y] = freeSpot(H.x + IN.x * 46, H.y + IN.y * 46); caveIn(x, y);
}
/** the silent glade, after the sketch of the chapter: three clearings one above the other, on the side of the ridge where the sun never comes. Animals sleep there on their feet, and must not be woken. Cells, not units */
const HERD = { d: { n: ['Fiara trezită', 'The woken beast'] }, mods: [], hp: 1, stun: 0, dead: 0 };
function genMute() {
  const Z = mkZone(44, 60, 'codru'), W = Z.w, at = (x, y) => y * W + x, p = c => (c + .5) * C, G = Z.g, wob = (x, y) => land(x / 4 + Z.seed % 89, y / 4) - .5;
  Object.assign(Z, { tier: 3, m: -4, small: -4, mute: 1, dirt: 1, map: MUTE, pal: MUTE.pal, amb: MUTE.amb, name: MUTE.n, folk: [], far: '', deco: [], decal: [], soil: [], herd: [] });
  const open = (x, y) => { if (x >= 0 && y > 2 && x < W - 2 && y < Z.h - 2) G[at(x, y)] = 0; }, blob = (X, Y, a, b) => { for (let y = 3; y < Z.h - 2; y++) for (let x = 3; x < W - 3; x++) if (((x - X) / a) ** 2 + ((y - Y) / b) ** 2 < 1 + wob(x, y) * .3) open(x, y); };
  const way = (P, r) => { for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], n = Math.ceil(Math.hypot(c - a, d - b) * 3); for (let k = 0; k <= n; k++) { const X = a + (c - a) * k / n, Y = b + (d - b) * k / n; for (let y = Math.ceil(Y - r); y <= Y + r; y++) for (let x = Math.ceil(X - r); x <= X + r; x++) if ((x - X) ** 2 + (y - Y) ** 2 <= r * r) open(x, y); const i1 = at(Math.round(X), Math.round(Y)); if (G[i1] === 0) Z.path[i1] = 1; } } };
  blob(24, 45, 14, 8); blob(18, 28, 13, 7.4); blob(25, 11.6, 13, 7); way([[22, 56], [22.4, 47], [22.6, 40], [18.4, 34], [17, 28], [21, 21], [25.4, 14], [24, 4]], 2.2); way([[17, 28], [8, 27.4], [1, 27.4]], 1.7);
  const put = (f, x, y, o) => prop(Z, f, p(x), p(y), o), dec = L => { for (const [k, x, y] of L) Z.decal.push([k, p(x), p(y), ri(1, 9999)]); }, foes = (x, y, list, o = {}) => Z.packs.push({ list, at: [x, y], x: p(x), y: p(y), r: 1, ...o }), doze = (k, x, y, f = 0) => Z.herd.push({ k, x: p(x), y: p(y), f, st: 's', ph: R() * 9, al: 1 });
  Z.spawn = [p(22), p(51.6)]; Z.lvl = () => 7; nodeAt(Z, 'troita', p(26), p(51), { on: 1 }); nodeAt(Z, 'iesire', p(18.6), p(52.6));
  // the first clearing: a hind and her stag, seen before anything else; one who throws acorns stands alone, with room to learn it
  doze('ciuta', 17.6, 47.4); doze('cerb', 14.6, 45.4); doze('ciuta', 31.6, 47.6, 4); foes(23.2, 41.6, ['ghindar'], { r: .3 }); foes(31.6, 42.4, ['ciot', 'ciot'], { r: .9 });
  // the second: they stand between the sleepers. To the left the path to the spring, which is grown shut
  doze('cerb', 24.4, 30.4, 4); doze('ciuta', 13, 24.4); doze('ciuta', 11.4, 31.4, 4); foes(15.4, 32.2, ['ciot', 'ciot', 'ghindar'], { r: 1.2 }); foes(23.6, 25.6, ['moroi', 'moroi'], { r: .9 }); foes(17.4, 23.8, ['ghindar', 'ciot', 'ciot'], { elite: 1 });
  if (!S.seen.izvor) for (const [x, y, fl] of [[4.6, 26.2], [4.9, 27.6, 1], [4.5, 29]]) put('radacina', x, y, { fl, shut: 1 }); nodeAt(Z, 'izvor', p(5), p(27.6), { bare: 1, r: 84 }); dec([['radacini', 7.6, 27.4]]); Z.lights.push([p(3), p(27.4), 150, 0x4a7a90, 1]);
  // the third: the last of the herd, wood maidens who dance round the way out, and Ilie, the last man before the forest
  doze('cerb', 18.4, 10.4); doze('ciuta', 21, 8.2, 4); foes(16.6, 14.4, ['ghindar', 'ghindar'], { r: 1.2 }); foes(27, 8.4, ['iele', 'iele'], { r: .9 }); nodeAt(Z, 'cufar', p(29.2), p(29.4)); dec([['hora', 27, 8.4]]);
  Z.hut = [p(34), p(13)]; Z.folk.push({ k: 'ilie', f: 'P', x: p(34), y: p(13) }); put('gramada', 36.2, 11); put('busteni', 31.6, 14.6); put('ciotp', 32, 11.2); Z.lights.push([p(34), p(12.4), 180, 0xffb060, 1]); Z.soil.push([p(34), p(13), 110, 46, '#2c2620']);
  nodeAt(Z, 'sus2', p(24), p(4.6), { bare: 1, r: 80 }); Z.lights.push([p(24), p(3), 180, 0x7fe8ff, 1]); dec([['urme', 23, 38], ['urme', 19, 20.4]]);
  // what can be gathered lies near the sleepers, so that one goes there quietly
  for (const [x, y] of [[12.6, 48.2], [34.4, 46], [9.4, 24.6]]) nodeAt(Z, 'matraguna', p(x), p(y)); for (const [x, y] of [[33.8, 39.8], [28.4, 25.4], [14.4, 8.4]]) nodeAt(Z, 'fier', p(x), p(y));
  const near = (x, y, d) => Z.nodes.some(k => Math.hypot(k.x - x, k.y - y) < d) || Z.folk.some(k => Math.hypot(k.x - x, k.y - y) < 80) || Z.herd.some(k => Math.hypot(k.x - x, k.y - y) < 76);
  for (const [f, x, y] of [['oak1', 28.6, 50], ['mort2', 35, 43], ['oak2', 10.6, 41.8], ['mort', 27, 33], ['oak0', 8.8, 29.8], ['mort2', 28.6, 22.8], ['oak1', 15.6, 6.4], ['mort', 34.4, 7.6]]) if (!near(p(x), p(y), 90) && !cell(Z, p(x), p(y))) put(f, x, y, { fl: R() < .5, inn: 1 });
  for (let y = 4; y < 57; y++) for (let x = 3; x < 41; x++) { const i = at(x, y), X = p(x), Y = p(y), q = R(), lush = land(x / 3.4 + Z.seed % 97, y / 3.4); if (G[i] || Z.path[i] || near(X, Y, 66)) continue; if (q < .03) { prop(Z, 'ciuperci', X, Y); Z.lights.push([X, Y - 12, 74, 0x4affe0]); } else if (q < .04) prop(Z, 'piatra', X, Y, { fl: R() < .5 }); else if (q < (lush > .56 ? .5 : .14)) prop(Z, R() < .45 ? pick(FERN) : pick(GRASS), X + rf(-17, 17), Y + rf(-17, 17), { fl: R() < .5 }); }
  forestEdge(Z, 1); tidy(Z); Z.eyes = []; if (!S.seen.izvor) for (let y = 24; y < 32; y++) for (let x = 0; x < 4; x++) if (!G[at(x, y)]) G[at(x, y)] = 3; // the roots shut the path to the spring
  return Z; // nothing watches here: everything sleeps
}
let mute = null;
function goMute(fresh, from) { UI.fade(() => { if (fresh || !mute) mute = grown(genMute, -4, fresh); enter(mute, from && [8.4 * C, 28.4 * C]); UI.obj(); }); }
/** a blow lands near the sleepers: whoever is close enough wakes. Walking past them is safe */
function stir(x, y, r = 104) { for (const a of Z.herd || []) if (a.st === 's' && Math.hypot(a.x - x, (a.y - y) / KY) < r) { a.st = 'w'; a.t = 0; a.a = Math.atan2(H.y - a.y, H.x - a.x); a.f = H.x < a.x ? 4 : 0; a.hit = new Set(); AU.p('cerb', a); hazard({ kind: 'l', x: a.x, y: a.y, a: a.a, len: 380, w: 34, T: .95, foe: HERD, soft: 1, col: 0xe8dcc0 }); if (!S.seen.fiara) { S.seen.fiara = 1; UI.toast(T('Lupta l-a trezit', 'The fight has woken it'), T('Fugi din calea lui. Calcă pe oricine', 'Get out of its way. It tramples anyone')); } } }
function updMute(dt) {
  if (!Z.told && !H.dead && Z.herd.some(a => a.st === 's' && dist(a, H) < 190)) { Z.told = 1; UI.toast(T('Dorm în picioare', 'They sleep on their feet'), T('Treci încet. Nu te lupta lângă ele', 'Go past slowly. Do not fight beside them')); }
  for (const a of Z.herd) {
    if (a.st === 'x') continue; const D0 = BEAST[a.k]; if (!a.s) { if (dist(a, H) > 640) continue; a.sh = spr('umbraf', a.x, a.y, FLOOR + 5); sz(a.sh, D0.sh); a.s = spr(a.k + '_s0', a.x, a.y); } let fr = 's' + (Math.sin(GM.t * 1.1 + a.ph) > 0 ? 1 : 0);
    if (a.st === 's') { a.br = (a.br ?? rf(0, 3)) - dt; if (a.br <= 0) { a.br = rf(2.6, 4); puff(a.x + (a.f ? -30 : 30), a.y - 30, 1, 8, 0xcfe0dc, 5); } if (dist(a, H) > 700) { drop(a.s); drop(a.sh); a.s = a.sh = null; continue; } }
    else if (a.st === 'w') { a.t += dt; fr = 'i' + (Math.floor(a.t * 12) & 1); if (a.t > .95) { a.st = 'r'; a.t = 0; AU.p('lu_fuga', a); puff(a.x, a.y, 6, 90, 0x8a9a94); } }
    else { const v = 430 * dt, x = a.x + Math.cos(a.a) * v, y = a.y + Math.sin(a.a) * v; a.t += dt; fr = 'r' + Math.floor(a.t * 430 / D0.pace * 12) % 12; if (a.al === 1 && (cell(Z, x, y) || boxAt(Z, x, y) || roundAt(Z, x, y))) a.al = .99; a.x = x; a.y = y; if (a.t > .86) a.al = Math.min(a.al, .9); /* it hurts nobody beyond the line that it showed */ if (a.al < 1) a.al -= dt * 3.4;
      if (a.al > .9) { if (!a.hit.has(H) && dist(a, H) < 28) { a.hit.add(H); if (hurtHero(62, HERD)) H.stun = Math.max(H.stun, .3); } for (const e of E) if (!e.dead && e.s && !e.hidden && !a.hit.has(e) && dist(a, e) < 24 + e.r) { a.hit.add(e); hitFoe(e, 2.2, { quiet: 1, herd: 1, stun: .8, kb: 200 }); } } if (R() < dt * 22) puff(a.x, a.y, 1, 40, 0x8a9a94, 6); if (a.al <= 0 || a.t > 3) { a.st = 'x'; drop(a.s); drop(a.sh); a.s = a.sh = null; continue; } }
    setD(a.s, a.k + '_' + fr, a.f).setPosition(a.x + (a.st === 'w' ? rf(-1, 1) : 0), a.y).setDepth(a.y).setAlpha(Math.max(0, a.al)); a.sh.setPosition(a.x, a.y).setAlpha(Math.max(0, a.al) * .8);
  }
}
/** the road of stone, after the sketch of the chapter: older than the village, seen again now that the roots let go. Nobody waits here and nothing is fought for; it is the first morning of the game. Cells, not units */
const ROAD = { n: ['Drumul de Piatră', 'Stone Road'], st: '', soul: '', mus: 'sat3', amb: 0xf4dcb4, mats: ['fier'], nodes: [['fier', 3]], mods: [], lv: [9, 9], calm: 1,
  pal: { base: '#171810', floor: ['#6c6a42', '#7c784c', '#585a38'], cliff: '#3c3a28', path: ['#a69a80', '#b8ac90', '#8c8068'], tuft: '#b8b064' } };
/** has the gate been looked at? A story that has gone on into the deeper nights need not come back for it */
const roadGot = () => !!S.seen.drum || (S.top || 0) > 3;
function genRoad() {
  const Z = mkZone(42, 50, 'codru'), W = Z.w, G = Z.g, at = (x, y) => y * W + x, p = c => (c + .5) * C, wob = (x, y) => land(x / 4 + Z.seed % 89, y / 4) - .5, open = (x, y) => { if (x > 1 && y > 2 && x < W - 2 && y < Z.h - 2) G[at(x, y)] = 0; };
  Object.assign(Z, { tier: 3, m: -5, small: -5, dawn: 1, map: ROAD, pal: ROAD.pal, amb: ROAD.amb, name: ROAD.n, folk: [], far: '', deco: [], decal: [], soil: [] });
  for (let y = 3; y < 48; y++) for (let x = 2; x < 40; x++) if (((x - 20.5) / 15) ** 2 + ((y - 28) / 13.4) ** 2 < 1 + wob(x, y) * .3 || Math.abs(x - 20.5) < (y > 38 ? 4.4 : y < 18 ? 7.4 : 0) + wob(x, y) * 2) open(x, y);
  // the road: straight up from the forest, and at the crossing an arm to either side, which the wood has swallowed
  const pave = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!G[at(x, y)]) Z.path[at(x, y)] = 1; }; pave(19, 8, 22, 47); pave(7, 27, 34, 28);
  const put = (f, x, y, o) => prop(Z, f, p(x), p(y), o), dec = L => { for (const [k, x, y] of L) Z.decal.push([k, p(x), p(y), ri(1, 9999)]); };
  Z.spawn = [p(20.5), p(43)]; Z.lvl = () => 9; nodeAt(Z, 'iesire', p(16.8), p(43.6)); put('poartap', 20.5, 9.4); nodeAt(Z, 'poartav', p(20.5), p(10.4), { bare: 1, r: 90 }); Z.lights.push([p(20.5), p(6), 420, 0xffe2ae, 1], [p(20.5), p(12), 260, 0xffe2ae, 1]); for (let y = 3; y < 9; y++) for (let x = 13; x < 29; x++) if (!G[at(x, y)]) G[at(x, y)] = 3; // beyond the gate there is only morning mist
  // the stones that marked the crossing: someone has struck off what was written on them
  for (const [f, x, y, fl] of [['hotar', 16.8, 25.4], ['hotar2', 24.4, 25.6, 1], ['hotar2', 16.6, 30.8], ['hotar', 24.6, 30.6, 1]]) put(f, x, y, { fl }); nodeAt(Z, 'hotar', p(16.8), p(26), { bare: 1, r: 70 });
  for (const [x, y] of [[9.6, 24.4], [31.4, 32.6], [27.4, 15.4]]) nodeAt(Z, 'fier', p(x), p(y)); nodeAt(Z, 'cufar', p(30.4), p(23.8)); dec([['radacini', 8.4, 27.4], ['radacini', 33, 27.6], ['radacini', 20.5, 45.6]]); for (const [x, y, fl] of [[6.8, 26.6], [6.6, 28.4, 1], [34.4, 26.8], [34.8, 28.6, 1]]) put('radacina', x, y, { fl }); // here they are only dead wood
  const near = (x, y, d) => Z.nodes.some(k => Math.hypot(k.x - x, k.y - y) < d) || Math.abs(x - p(20.5)) < 190 && y < 12 * C;
  for (const [f, x, y] of [['oak1', 11, 33.6], ['oak0', 29.6, 36.4], ['oak1', 30.6, 19.6]]) if (!cell(Z, p(x), p(y)) && !near(p(x), p(y), 80)) put(f, x, y, { inn: 1, fl: R() < .5 });
  for (let y = 5; y < 47; y++) for (let x = 3; x < 39; x++) { const i = at(x, y), X = p(x), Y = p(y), q = R(), lush = land(x / 3.4 + Z.seed % 97, y / 3.4); if (G[i] || Z.path[i] || near(X, Y, 64)) continue; if (q < .02) prop(Z, 'piatra', X, Y, { fl: R() < .5 }); else if (q < (lush > .5 ? .5 : .16)) prop(Z, R() < .4 ? pick(FERN) : pick(GRASS), X + rf(-17, 17), Y + rf(-17, 17), { fl: R() < .5 }); }
  forestEdge(Z, 1); tidy(Z); Z.eyes = []; return Z; // nothing watches here
}
let stoneRoad = null;
function goRoad(fresh) { UI.fade(() => { if (fresh || !stoneRoad) stoneRoad = grown(genRoad, -5, fresh); enter(stoneRoad); UI.obj(); }); }
/** the blind spring, after the sketch of the chapter: narrow ground between pools of black water. Cells, not units */
const SPRING = { n: ['Izvorul Orb', 'Blind Spring'], st: '', soul: '', mus: 'adormit', amb: 0x7a8c9a, mats: ['fier', 'esenta', 'matraguna'], nodes: [['fier', 2], ['matraguna', 1]], mods: ['vanjos', 'ger'], lv: [7, 8],
  pal: { base: '#05090a', floor: ['#222e2c', '#2d3a36', '#182120'], cliff: '#1a2524', path: ['#3a4642', '#46524c', '#2e3834'], tuft: '#6f8f80' } };
function genSpring() {
  const Z = mkZone(48, 46, 'codru'), W = Z.w, G = Z.g, at = (x, y) => y * W + x, p = c => (c + .5) * C, wob = (x, y) => land(x / 4 + Z.seed % 89, y / 4) - .5;
  Object.assign(Z, { tier: 3, m: -6, small: -6, dirt: 1, black: S.seen.apa ? 0 : 1, map: SPRING, pal: SPRING.pal, amb: SPRING.amb, name: SPRING.n, folk: [], far: '', deco: [], decal: [], soil: [], ford: new Uint8Array(W * Z.h), dry: new Uint8Array(W * Z.h) });
  for (let y = 3; y < 43; y++) for (let x = 2; x < 46; x++) if (((x - 22) / 18.4) ** 2 + ((y - 24) / 16.6) ** 2 < 1 + wob(x, y) * .24 || x > 34 && x < 45 && Math.abs(y - 25) < 2.2) G[at(x, y)] = 0;
  const pool = (X, Y, a, b) => { for (let y = 3; y < 43; y++) for (let x = 3; x < 45; x++) if (!G[at(x, y)] && ((x - X) / a) ** 2 + ((y - Y) / b) ** 2 < 1 + wob(x + 40, y) * .3) Z.ford[at(x, y)] = 1; };
  pool(13.6, 31, 6.4, 3.6); pool(30.6, 32.4, 6.6, 3.8); pool(21.6, 23, 5.4, 2.7); pool(10, 20.4, 3.9, 3.4); pool(33.4, 20, 4.4, 2.9); for (let y = 5; y < 13; y++) for (let x = 17; x < 27; x++) if (((x - 21.6) / 4.4) ** 2 + ((y - 9.6) / 2.2) ** 2 < 1) { G[at(x, y)] = 0; Z.ford[at(x, y)] = 1; }
  const put = (f, x, y, o) => prop(Z, f, p(x), p(y), o), dec = L => { for (const [k, x, y] of L) Z.decal.push([k, p(x), p(y), ri(1, 9999)]); }, foes = (x, y, list, o = {}) => Z.packs.push({ list, at: [x, y], x: p(x), y: p(y), r: .7, ...o });
  Z.spawn = [p(39.6), p(25)]; Z.lvl = y => y < 20 * C ? 8 : 7; nodeAt(Z, 'troita', p(37.4), p(23.2), { on: 1 }); nodeAt(Z, 'lapoiana', p(43.4), p(25), { bare: 1, r: 72 }); Z.lights.push([p(44), p(25), 170, 0x8fb8a8, 1]);
  // one alone where the ground first narrows; then between two pools; the last ones on the way up to the spring
  foes(30.6, 26.6, ['moroi'], { r: .3 }); foes(21.6, 28, ['ciot', 'ghindar']); foes(14.4, 25, ['iele', 'iele']); foes(27.6, 17.6, ['moroi', 'ciot']); foes(20.6, 14.4, ['iele'], { r: .2, elite: 1, keeper: 1 });
  nodeAt(Z, 'apa', p(21.6), p(12.4), { bare: 1, r: 86 }); if (!S.seen.apa) for (const [x, y, fl] of [[18, 9.4], [19.4, 10.6, 1], [21, 11.2], [22.6, 11.1, 1], [24.2, 10.4], [25.4, 9.2, 1]]) put('radacina', x, y, { fl, shut: 1 }); dec([...(S.seen.apa ? [] : [['radacini', 21.6, 10.4]]), ['hora', 20.6, 14.4]]); Z.lights.push([p(21.6), p(9), 200, 0x7fc8e8, 1]); for (const [x, y] of [[17, 7.6], [26.2, 7.4], [15.8, 10]]) put('piatra', x, y, { fl: R() < .5 });
  for (const [x, y] of [[6.6, 26], [36.4, 29]]) nodeAt(Z, 'fier', p(x), p(y)); nodeAt(Z, 'cufar', p(13.4), p(16.4)); nodeAt(Z, 'matraguna', p(22), p(36.6));
  const near = (x, y, d) => Z.nodes.some(k => Math.hypot(k.x - x, k.y - y) < d);
  for (const [f, x, y] of [['mort2', 6.8, 23.4], ['mort', 22.4, 38], ['oak2', 38, 16.6]]) if (!cell(Z, p(x), p(y)) && !near(p(x), p(y), 80)) put(f, x, y, { inn: 1, fl: R() < .5 });
  for (let y = 4; y < 43; y++) for (let x = 3; x < 44; x++) { const i = at(x, y), X = p(x), Y = p(y), q = R(), lush = land(x / 3.4 + Z.seed % 97, y / 3.4), bank = [1, -1, W, -W].some(d => Z.ford[i + d]); if (G[i] || Z.ford[i] || near(X, Y, 64)) continue; if (q < .03 && !bank) { prop(Z, 'ciuperci', X, Y); Z.lights.push([X, Y - 12, 74, 0x4affe0]); } else if (q < (bank ? .3 : lush > .56 ? .45 : .14)) prop(Z, R() < .3 ? pick(FERN) : pick(GRASS), X + rf(-15, 15), Y + rf(-15, 15), { fl: R() < .5 }); }
  forestEdge(Z, 1); tidy(Z); placeEyes(Z); return Z;
}
let spring = null;
function goSpring(fresh) { UI.fade(() => { if (fresh || !spring) spring = grown(genSpring, -6, fresh); enter(spring); UI.obj(); }); }
/** the black water hurts whoever stands in it, after a moment in which he can still step out; and a blow throws him the way it came, so it matters what lies behind */
function updSpring(dt) {
  if (!S.seen.pazit && !E.some(e => e.keeper && !e.dead)) { S.seen.pazit = 1; save(); UI.obj(); }
  if (!Z.black || H.dead || !wade(H)) { Z.burnT = .75; return; } if ((Z.burnT = (Z.burnT ?? .75) - dt) > 0) return; Z.burnT = .5; hurtHero(ST.mhp * .05, null, { dot: 1 }); AU.p('hurt'); splash(H, 4); burst(H.x, H.y - 10, 5, 0x6a5a8a, 60);
  if (!S.seen.neagra) { S.seen.neagra = 1; UI.toast(T('Apa neagră arde', 'The black water burns'), T('Ieși pe mal. Loviturile te împing spre ea', 'Get out onto the bank. Blows push you toward it')); }
}
const shove = src => { const x = H.x - src.x, y = H.y - src.y, d = Math.hypot(x, y) || 1; H.kx = x / d * 300; H.ky = y / d * 230; };
/** the roots at the spring are cut: every pool on this map runs clear at once */
function freeSpring(n) { n.gone = 1; S.seen.apa = 1; Z.black = 0; Z.decal = Z.decal.filter(d => d[0] !== 'radacini'); clearPath(Z); GM.pt = 0; for (const k in sc.chunks) freeChunk(k); S.pot = potMax(); save(); UI.skills(); UI.obj(); shake(6); AU.p('chop'); AU.p('level'); for (let i = 0; i < 18; i++) chip(n.x + rf(-120, 120), n.y - rf(20, 90), rf(-120, 120), rf(-160, -50), n.y + rf(0, 20), pick([0x5a4a40, 0x382c28, 0x7a6450]), rf(.9, 1.5)); burst(n.x, n.y - 60, 30, 0x8fe3ff, 190, 'star4'); ringFx(n.x, n.y - 60, 150, 0x8fe3ff, 1); UI.toast(T('Apa curge iar', 'The water runs again'), potMax() ? T('Ai umplut încă un burduf de apă vie, pentru totdeauna', 'You have filled one more skin of living water, for good') : T('Când vei ști ierburile, vei avea un burduf de apă vie în plus', 'Once you know the herbs, you will have one more skin of living water')); }
/** is the man still held there by the wolves? */
const beset = () => E.some(e => !e.dead && e.pack && e.pack.neagu);
/** the small maps between the nights, by their number on the road: when they open, when they are behind him, and what is said of them */
const SMALL = {
  0: { m: CELLAR, open: () => past('m2'), done: hamGot, go: goCellar, txt: () => hamGot() ? T('Morarul s-a ridicat iar.', 'The Miller has risen again.') : T('Morarul păzește ciocanul lui Toma.', 'The Miller guards Toma’s hammer.') },
  '-1': { m: FORD, open: () => past('m2') && hamGot(), done: vadGot, go: goFord, txt: () => vadGot() ? T('Lupii s-au întors la apă.', 'The wolves have come back to the water.') : T('Pe mal sunt urme de oameni care au fugit și urme de lupi.', 'On the bank are the tracks of people who fled, and of wolves.') },
  '-2': { m: FOLD, open: () => !!S.seen.stana, done: () => !!S.seen.lup, go: goFold, txt: () => S.seen.lup ? T('Altă haită s-a adunat la stână.', 'Another pack has gathered at the fold.') : T('Haita a lovit aici cu o noapte înaintea satului.', 'The pack struck here a night before the village.') },
  '-3': { m: MINE, open: () => !!S.seen.mina, done: () => !!(S.know.min && S.ham[1]), go: goMine, txt: () => S.seen.surpat ? S.seen.mscurt ? T('Se intră de pe a doua terasă a Crestei. Scurtătura e deschisă.', 'The way in is from the second terrace of the ridge. The shortcut is open.') : T('Se intră de pe a doua terasă a Crestei. Prima galerie s-a surpat.', 'The way in is from the second terrace of the ridge. The first gallery has come down.') : T('Se intră de pe a doua terasă a Crestei. Tavanul e slab.', 'The way in is from the second terrace of the ridge. The roof is weak.') },
  '-4': { m: MUTE, open: () => past('m3'), done: poiGot, go: goMute, txt: () => T('Animalele dorm în picioare. Nu te lupta lângă ele.', 'The animals sleep on their feet. Do not fight beside them.') },
  '-5': { m: ROAD, open: () => past('craft'), done: roadGot, go: goRoad, txt: () => T('Aici nu te așteaptă nimeni. Se face dimineață.', 'Nobody waits for you here. It is getting light.') },
  '-6': { m: SPRING, open: () => !!S.seen.izvor, done: () => !!S.seen.apa, go: goSpring, txt: () => S.seen.apa ? T('Apa curge limpede.', 'The water runs clear.') : T('Muma a astupat izvorul, iar apa s-a înnegrit.', 'The Hag has choked the spring, and its water has turned black.') }
};

/* ------------------------------------------------ those met on the way, and those brought home */
/** what each of them teaches out in the wild */
const TEACH = { ilie: 'wood', baies: 'min', doch: 'herb' };
const FOLKS = {
  neagu: { who: NEAGU, art: 'neagu', v: 140, l: () => Z.id === 'sat' && S.seen.marfa ? T('Vezi marfa lui Neagu', 'See what Neagu has') : T('Vorbește cu Neagu', 'Talk to Neagu') },
  ilie: { who: ILIE, art: 'padurar', v: 118, l: () => T('Vorbește cu Ilie', 'Talk to Ilie') }, doch: { who: DOCHIA, art: 'dochia', v: 290, l: () => T('Vorbește cu Baba Dochia', 'Talk to Old Dochia') }, baies: { who: BAIES, art: 'baies', v: 150, l: () => T('Vorbește cu băieșul', 'Talk to the miner') },
  mos: { who: MOS, art: 'mos', v: 175, l: () => T('Vorbește cu moșul', 'Talk to the elder') }, smith: { who: SMITH, art: 'faur', v: 130, l: () => T('Vorbește cu Toma', 'Talk to Toma') }
};
/** what each of them has to say now */
function talkTo(k) {
  const F0 = FOLKS[k], say = (L, cb) => UI.say(F0.who, L.map(TT), cb), one = L => say([L[(S.seen['t' + k] = (S.seen['t' + k] || 0) + 1) % L.length]]);
  if (k === 'ilie') return S.know.wood ? one(TALK.wood2) : say(TALK.wood1, () => learn('wood'));
  if (k === 'baies') return Z.id === 'sat' ? one(TALK.mine3) : S.know.min ? one([TALK.mine1[3], TALK.mine1[1]]) : say(TALK.mine1, () => learn('min'));
  if (k === 'neagu') return Z.id === 'sat' ? S.seen.marfa ? UI.shop() : say(TALK.neagu4, () => { S.seen.marfa = 1; UI.shop(); save(); }) : S.seen.neagu ? one(TALK.neagu2) : say(TALK.neagu1, () => { S.seen.neagu = 1; S.gold += 30; UI.got('gold', 30); AU.p('coin'); save(); UI.obj(); });
  if (k === 'mos') return one(TALK.elder2);
  if (k === 'smith') { if (!hamWhole()) return S.seen.hamg ? say(TALK.smith2, () => { S.seen.ham = 1; save(); AU.p('level'); UI.obj(); }) : one(TALK.smith0); const n = jars(); if (n <= S.jar) return UI.forge(); const L = [1, 2, 3].slice(S.jar, n).flatMap(i => TALK['jar' + i]); return say(L, () => { S.jar = n; save(); UI.obj(); FORGE.pick = null; UI.forge('up'); }); } // every ember he is given teaches one more step
  if (S.know.herb) return one(TALK.doch3); const have = S.mat.panza || 0, met = S.seen.doch, L = met ? [] : TALK.doch1; S.seen.doch = 1;
  if (have >= 3) return say(L.concat(TALK.doch2), () => { S.mat.panza -= 3; learn('herb'); }); UI.say(DOCHIA, met ? [T('Trei pânze de giulgiu. Ai adus ', 'Three shroud cloths. You have brought ') + have + '.'] : L.map(TT), () => { save(); UI.obj(); });
}
/** the tool that comes with a craft; whoever knows the craft has it, so it is never lost and takes no room */
const TOOLS = { wood: ['Toporul lui Ilie', "Ilie's axe"], min: ['Târnăcopul băieșului', "The miner's pick"], herb: ['Secera Dochiei', "Dochia's sickle"] }, craftOf = k => CRAFT[k] === 'arg' ? 'min' : CRAFT[k];
/** what learning a craft says on the screen */
const LEARN = { wood: [['Ai învățat pădurăritul', 'You have learned woodcutting'], ['Acum poți tăia lemn', 'You can now cut wood']], min: [['Ai învățat minatul', 'You have learned mining'], ['Acum poți sparge fier', 'You can now mine iron']], arg: [['Ai învățat să scoți argint', 'You have learned to mine silver'], ['Argintul e în Codrul Adormit', 'Silver lies in the Sleeping Forest']], herb: [['Ai învățat ierburile', 'You have learned herbs'], ['Acum poți culege mătrăgună și bea apă vie', 'You can now pick mandrake and drink living water']] };
const UNTAUGHT = { wood: [['Nu știi să tai lemne', 'You have not learned woodcutting'], ['Ilie Pădurarul te poate învăța. Stă în Poiana Mută, înainte de codru', 'Ilie the woodcutter can teach you. He is in the Silent Glade, before the forest']], min: [['Nu știi să sapi', 'You have not learned mining'], ['Caută-l pe băieș în Mina Surpată, de pe Creasta Lupilor', 'Look for the miner in the Fallen Mine, on Wolf Ridge']], arg: [['Nu știi să scoți argint', 'You cannot mine silver yet'], ['Băieșul știe, dar sufletul lui e la lup', 'The miner knows how, but the old wolf has his soul']], herb: [['Nu cunoști ierburile', 'You do not know herbs'], ['Baba Dochia le știe. Stă la intrarea pe câmpul morii', 'Old Dochia knows them. She lives where the road enters the fields of the mill']] };

/* ------------------------------------------------ souls: each brought home moves the story on */
const SOULS = { soul: { go: 'm2', god: 'god3', who: SMITH, talk: 'smith1' }, soul2: { go: 'm3', god: 'god4', who: BAIES, talk: 'mine2', know: 'arg' }, soul3: { go: 'craft', god: 'god5', who: MOS, talk: 'elder1' } };
function returnSoul() {
  const q = SOULS[S.stage]; if (!q) return; const forge = S.stage === 'soul'; UI.flash(); AU.p('level'); S.stage = q.go; /* the ridge waits until the ford is crossed */ S.maxTier = Math.max(S.maxTier, { m2: vadGot() ? 2 : 1, m3: poiGot() ? 3 : 2, craft: 4 }[q.go]); if (q.know) { S.know[q.know] = 1; S.know.min = 1; } /* known from now on, even if the game is closed before he has spoken */ S.tier = q.go === 'm2' ? Math.min(2, S.maxTier) : q.go === 'm3' ? Math.min(3, S.maxTier) : S.maxTier; forest = null; save(); const [x, y] = forge ? [Z.forge[0] - 20, Z.forge[1] + 40] : [Z.hearth[0], Z.hearth[1] + 74]; enter(genVillage('hub'), [x, y]);
  const n = N.find(n => FOLKS[n.k] && FOLKS[n.k].who === q.who) || { x, y }; burst(n.x, n.y - 30, 34, 0x8ff0ff, 200, 'star4', 1); UI.obj(); later(600, () => UI.say(q.who, () => TALK[q.talk].map(TT), () => { if (q.know) learn(q.know); UI.obj(); }));
}
/** how many of the three have come home */
const soulsHome = () => ['m2', 'm3', 'craft'].filter(past).length;
