'use strict';
/* The three maps of the first chapter: who lives there, what grows there, who waits at the end, and how the ground is laid out.
   A tier is a night on a map: tiers 1-3 are the first night, 4-6 the second, 7-9 the third. */
const mapOf = t => (t - 1) % 3, nightOf = t => Math.floor((t - 1) / 3) + 1, ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const MAPS = [
  { n: ['Moara Strigoilor', 'Mill of the Risen'], st: 'hunt', soul: 'soul', boss: 'moara', mus: 'moara', war: 'boss1', lair: 'moara', glow: 0x6fa8ff, ring: '#8fc4ff', amb: 0x5c6358, mats: ['lemn', 'panza', 'esenta'], nodes: [['lemn', 5]], far: 'oak',
    pal: { base: '#070806', floor: ['#20221a', '#2a2c20', '#171812'], cliff: '#1f1e19', path: ['#33322c', '#3e3c34', '#292822'], tuft: '#62663a' },
    main: [['strigoi', 'strigoi', 'strigoi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi'], ['strigoi', 'strigoi', 'strigoi', 'moroi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi', 'moroi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi', 'moroi'], ['strigoi', 'strigoi', 'strigoi', 'moroi', 'strigoi']],
    side: [['strigoi', 'strigoi', 'strigoi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi'], ['strigoi', 'strigoi', 'strigoi', 'moroi'], ['strigoi', 'strigoi', 'strigoi', 'strigoi', 'moroi']], mods: ['vanjos', 'venin', 'ger'] },
  { n: ['Creasta Lupilor', 'Wolf Ridge'], st: 'm2', soul: 'soul2', boss: 'lupb', mus: 'creasta', war: 'boss2', lair: 'vizuina', glow: 0xd89a50, ring: '#e0a860', amb: 0x64565c, mats: ['fier', 'piele', 'colt', 'lemn'], nodes: [['fier', 5]], far: 'brad',
    pal: { base: '#080609', floor: ['#231d22', '#2c252a', '#181318'], cliff: '#292530', path: ['#3a3438', '#46403f', '#2e2a2e'], tuft: '#7a5a4e' },
    main: [['lup', 'lup', 'lup'], ['ciot', 'ciot', 'ciot', 'ciot'], ['lup', 'lup', 'lup', 'lup'], ['ciot', 'ciot', 'ciot', 'lup', 'lup'], ['lup', 'lup', 'lup', 'lup'], ['lup', 'lup', 'lup', 'ciot', 'ciot']],
    side: [['lup', 'lup', 'lup'], ['ciot', 'ciot', 'ciot', 'ciot'], ['lup', 'lup', 'lup', 'lup'], ['ciot', 'ciot', 'ciot', 'lup']], event: ['capcaun', 'ciot', 'ciot'] },
  { n: ['Codrul Adormit', 'The Sleeping Forest'], st: 'm3', soul: 'soul3', boss: 'muma', mus: 'adormit', war: 'boss3', lair: 'scorbura', glow: 0x7fe8ff, ring: '#7affd0', amb: 0x525f6e, mats: ['argint', 'matraguna', 'esenta', 'colt'], nodes: [['argint', 3], ['matraguna', 4]], far: '',
    pal: { base: '#05080b', floor: ['#182129', '#202b34', '#10171d'], cliff: '#18222c', path: ['#2c3944', '#384652', '#222c36'], tuft: '#5a7a8a' },
    main: [['ciot', 'ciot', 'ciot', 'moroi'], ['iele', 'iele', 'iele'], ['moroi', 'moroi', 'ciot', 'ciot'], ['iele', 'iele', 'moroi', 'ciot'], ['ciot', 'ciot', 'ciot', 'iele', 'iele'], ['iele', 'iele', 'moroi', 'moroi']],
    side: [['ciot', 'ciot', 'moroi', 'moroi'], ['iele', 'iele', 'ciot', 'ciot'], ['moroi', 'moroi', 'moroi'], ['iele', 'iele', 'iele', 'moroi']], lead: 'varcolac' }
];
const mapNow = () => MAPS[mapOf(Z.tier || 1)];
/** the foes' levels on a map: from the gate to the lair */
const tierLv = t => [1 + (t - 1) * 3, 3 + (t - 1) * 3];

/** can the boss, the crosses and what the story needs be reached on foot from the gate? */
function roadOpen(Z) {
  const W = Z.w, n = navOf(Z), at = (x, y) => Math.floor(y / C) * W + Math.floor(x / C), s = at(...Z.spawn), d = new Uint8Array(Z.g.length), q = [s]; d[s] = 1; for (let i = 0; i < q.length; i++) for (const b of [q[i] - 1, q[i] + 1, q[i] - W, q[i] + W]) if (!d[b] && (i < 5 ? !(n[b] & 1) : navOk(n, W, q[i], b))) { d[b] = 1; q.push(b); }
  return [[Z.boss[0], Z.boss[1] + 60], ...Z.folk.map(k => [k.x, k.y + 24]), ...Z.nodes.filter(k => k.q || k.k === 'troita').map(k => [k.x, k.y]), ...Z.packs.filter(k => k.ham).map(k => [k.x, k.y])].every(p => { const c = at(...p); return [c, c - 1, c + 1, c - W, c + W].some(k => d[k]); });
}
/** a map whose trees have not closed the road; one in a thousand would, and is grown again */
function genForest(tier) { let Z; for (let i = 0; i < 8; i++) if (roadOpen(Z = growForest(tier))) break; return Z; }
function growForest(tier) {
  const mi = mapOf(tier), M = MAPS[mi], night = nightOf(tier), Z = mkZone(56, 84, 'codru'), W = Z.w, H = Z.h; Z.tier = tier; Z.m = mi; Z.far = M.far; Z.pal = M.pal; Z.folk = [];
  const carve = (x, y, r, path) => { for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (i > 1 && j > 1 && i < W - 2 && j < H - 2 && (i - x) ** 2 + (j - y) ** 2 <= r * r * (.82 + R() * .3)) { Z.g[j * W + i] = 0; if (path) Z.path[j * W + i] = 1; } };
  const road = (a, b, r) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = R() * 9, am = rf(1.5, 3.5); for (let t = 0; t <= L; t += .5) { const k = t / L, w = Math.sin(k * Math.PI) * Math.sin(k * 5 + q) * am, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, x = a[0] + (b[0] - a[0]) * k + nx * w, y = a[1] + (b[1] - a[1]) * k + ny * w; carve(x, y, r); { const i = Math.round(x), j = Math.round(y); Z.path[j * W + i] = 1; } } };
  const main = []; for (let i = 0; i < 7; i++) main.push([i ? clamp(W / 2 + (i % 2 ? -1 : 1) * rf(4, 14), 12, W - 12) : W / 2, H - 9 - i * 7.6 + rf(-1, 1)]); const boss = [W / 2, 13];
  main.forEach((n, i) => { carve(n[0], n[1], i ? rf(4.2, 6) : 4.6); if (i) road(main[i - 1], n, 1.9); }); road(main[6], [boss[0], boss[1] + 8], 1.6); for (let j = 3; j < 24; j++) for (let i = 0; i < W; i++) if ((i - boss[0]) ** 2 + ((j - boss[1]) * 1.08) ** 2 <= 9.4 * 9.4) Z.g[j * W + i] = 0;
  const sides = []; for (let i = 1; i < 7; i++) { const m = main[i], x = m[0] < W / 2 ? rf(W - 15, W - 8) : rf(8, 15), s = [x, m[1] + rf(-2, 1)]; carve(s[0], s[1], rf(3.4, 4.8)); road(m, s, 1.5); sides.push(s); }
  const hut = [main[0][0] - 12, main[0][1] - 1]; carve(...hut, 4.2); road(main[0], hut, 1.6);
  { // open cells cut off from the road become forest again, so nothing is ever put where nobody can walk
    const seen = new Uint8Array(W * H), s = Math.round(main[0][1]) * W + Math.round(main[0][0]), q = [s]; seen[s] = 1; for (let i = 0; i < q.length; i++) for (const b of [q[i] - 1, q[i] + 1, q[i] - W, q[i] + W]) if (!seen[b] && Z.g[b] !== 1) { seen[b] = 1; q.push(b); } for (let i = 0; i < seen.length; i++) if (!seen[i]) Z.g[i] = 1;
  }
  const px = c => (c + .5) * C, free = (n, r) => { for (let t = 0; t < 40; t++) { const a = R() * TAU, q = Math.sqrt(R()) * r, x = px(n[0]) + Math.cos(a) * q * C, y = px(n[1]) + Math.sin(a) * q * C; if (!cell(Z, x, y) && !Z.nodes.some(k => Math.hypot(k.x - x, k.y - y) < 60)) return [x, y]; } return [px(n[0]), px(n[1])]; };
  // the lair, and the clearing beside the gate where someone may live
  Z.boss = [px(boss[0]), px(boss[1])]; Z.bossR = 8.3 * C; Z.gateY = Z.boss[1] + 8.8 * C; prop(Z, M.lair, Z.boss[0], Z.boss[1] - 290); Z.lights.push([Z.boss[0], Z.boss[1] - 330, 130, M.glow]); Z.deco = [[...Z.boss, 230, M.ring], [px(main[0][0]), px(main[0][1]), 90, '#ffc070']]; Z.hut = [px(hut[0]) + 14, px(hut[1]) + 44];
  const [bl, tl] = tierLv(tier); Z.lvl = y => bl + clamp(Math.round((tl - bl) * (1 - (y - 900) / (Z.H - 1300))), 0, tl - bl);
  const s0 = [px(main[0][0]), px(main[0][1])]; Z.spawn = [s0[0], s0[1] + 30]; nodeAt(Z, 'troita', s0[0] + 70, s0[1] - 20, { on: 1 }); nodeAt(Z, 'iesire', s0[0] - 74, s0[1] + 46); for (const i of [3, 6]) { const f = free(main[i], 2.4); nodeAt(Z, 'troita', ...f); }
  const [hx, hy] = [px(hut[0]), px(hut[1])]; if (mi === 0) { Z.folk.push({ k: 'ilie', f: 'P', x: Z.hut[0], y: Z.hut[1] - 10 }); prop(Z, 'busteni', hx - 62, hy - 14); prop(Z, 'busteni', hx - 50, hy + 10); prop(Z, 'ciotp', hx + 52, hy - 24); Z.lights.push([hx, hy, 170, 0xffb060, 1]); } else if (mi === 1) { Z.folk.push({ k: 'doch', f: 'b', x: Z.hut[0], y: Z.hut[1] }); prop(Z, 'coliba', hx - 24, hy - 6); Z.lights.push([hx - 10, hy, 190, 0x7affa0, 1]); if (!past('m3')) { Z.folk.push({ k: 'baies', f: 'M', x: s0[0] - 78, y: s0[1] - 58, gh: 1 }); Z.lights.push([s0[0] - 78, s0[1] - 80, 100, 0x7fc8ff]); } } else { nodeAt(Z, 'argint', hx - 34, hy - 10); nodeAt(Z, 'matraguna', hx + 40, hy + 14); Z.lights.push([hx, hy, 150, 0x7affd0, 1]); }
  // who lives here: a pack at every turn of the road and one in every side clearing; three of them have a leader
  const more = night - 1, pack = (n, list, r, o = {}) => { const p = { list: list.slice(), at: n, x: px(n[0]), y: px(n[1]), r, ...o }; for (let i = 0; i < more; i++) p.list.push(pick(p.list)); if (p.elite && M.lead && !p.ham) p.list[0] = M.lead; Z.packs.push(p); return p; };
  const poi = sides.map((s, i) => i); for (let i = poi.length - 1; i > 0; i--) { const j = ri(0, i);[poi[i], poi[j]] = [poi[j], poi[i]]; } const quest = mi === 1 && past('m2'); // the three pieces of the hammer lie on the ridge, and only once Toma has asked for them
  main.forEach((n, i) => { if (i) pack(n, M.main[i - 1], 3.4, { elite: i === 5 || more > 0 && i === 3 }); });
  sides.forEach((s, i) => { const at = poi.indexOf(i); if (!at && M.event) { pack(s, M.event, 2, { elite: 1, ham: quest && !S.ham[1], big: 1 }); return; } const [hx1, hy1] = [px(s[0]), px(s[1])]; if (quest && at === 5 && !S.ham[2]) nodeAt(Z, 'ham2', hx1, hy1, { q: 1 }); if (quest && at === 4 && !S.ham[0]) { prop(Z, 'bocsa', hx1, hy1 - 20); Z.lights.push([hx1, hy1 - 40, 130, 0xff7a3a, 1]); nodeAt(Z, 'ham0', hx1, hy1 + 34, { q: 1 }); } pack(s, M.side[[0, 1, 1, 2, 3, 3][i]], 2.6, { elite: at === 1 || at === 2 }); });
  for (const i of [1, 2, 3]) nodeAt(Z, 'cufar', ...free(sides[poi[i]], 2));
  // what can be gathered: few things, off the road or beside it
  { const spots = [...main.slice(1), ...sides]; for (let i = spots.length - 1; i > 0; i--) { const j = ri(0, i);[spots[i], spots[j]] = [spots[j], spots[i]]; } let k = 0; for (const [f, n] of M.nodes) for (let i = (mi === 2 ? 1 : 0); i < n; i++) { let p; for (let t = 0; t < 12; t++) { p = free(spots[k++ % spots.length], 3.4); if (f !== 'lemn' || ![...Z.nodes, ...Z.folk].some(q => Math.abs(q.x - p[0]) < 84 && q.y < p[1] + 40 && q.y > p[1] - 170)) break; } nodeAt(Z, f, ...p); } }
  // a few big trees out in the open, well away from the road
  [...main.slice(1), ...sides].forEach(n => { if (R() < .35) return; for (let t = 0, k = 0; t < 30 && k < 2; t++) { const [x, y] = free(n, 5.5), a = Math.floor(x / C), b = Math.floor(y / C); let ok = y > (Z.boss[1] + 520); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const c = (b + j) * W + a + i; if (Z.path[c] || Math.abs(i) < 2 && Math.abs(j) < 2 && Z.g[c]) ok = 0; } if (!ok || Z.nodes.some(q => Math.hypot(q.x - x, q.y - y) < 95) || Z.props.some(q => TALL.has(q.f) && Math.hypot(q.x - x, q.y - y) < 110)) continue; k++; const f = pick([['oak0', 'oak1', 'oak2', 'mort', 'mort2'], ['brad2', 'mort', 'mort2', 'brad0'], ['oak0', 'oak1', 'oak2', 'oak3', 'oakh', 'mort2', 'brad2']][mi]); prop(Z, f, x, y, { fl: R() < .5, inn: 1 }); if (f === 'oakh') Z.eyes.push({ x, y: y - 37, k: R(), h: 1 }); prop(Z, pick(FERN), x + rf(18, 28) * (R() < .5 ? -1 : 1), y + rf(2, 9)); } });
  // the ground tells who is near: turned graves, bones, a ring of mushrooms, claws, a dragged club, wet earth
  Z.decal = []; const MARK = { strigoi: ['groapa', 'groapa', 'mal'], lup: ['oase', 'urme', 'urme'], iele: ['hora'], varcolac: ['gheare', 'oase', 'gheare'], capcaun: ['tarat', 'oase'], moroi: ['balta', 'balta'], ciot: ['urme'] };
  for (const p of Z.packs) { const l = MARK[p.list[0]] || []; l.forEach((k, i) => { const a = i * TAU / l.length + R(), d = k === 'hora' ? 0 : rf(40, 85), x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d * .8; if (!cell(Z, x - 22, y) && !cell(Z, x + 22, y) && !cell(Z, x, y - 16)) Z.decal.push([k, x, y, ri(1, 9999)]); }); }
  if (mi === 2) Z.decal.push(['radacini', Z.boss[0], Z.boss[1] - 288, 3]); else for (const [k, x, y] of mi ? [['oase', -120, -240], ['gheare', 130, -225], ['oase', 210, -120], ['gheare', -215, -90]] : [['balta', 170, -236], ['balta', 232, -170], ['mal', -200, -190], ['groapa', -240, -70]]) Z.decal.push([k, Z.boss[0] + x, Z.boss[1] + y, ri(1, 9999)]);
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2; Z.decal.push(['semn', Z.boss[0] + Math.cos(a) * 285, Z.boss[1] + Math.sin(a) * 285 * KY, i]); }
  Z.soil = [[Z.hut[0] - 20, Z.hut[1] - 6, 110, 44, '#33281c'], [Z.boss[0], Z.boss[1] - 250, 170, 60, '#15110f']];
  // clutter: stumps and logs by the mill, stones on the ridge, mushrooms in the deep forest
  const few = [.012, 0, .06][mi], st = [.018, .05, .018][mi], logs = [.03, .006, .006][mi], TR = [['mort', 'oak0', 'oak1', 'mort2'], ['mort', 'brad0', 'brad2', 'mort2'], ['mort', 'oak0', 'oak1', 'brad0', 'brad2', 'mort2']][mi];
  for (let y = 24; y < H - 4; y++) for (let x = 3; x < W - 3; x++) { if (Z.g[y * W + x] || Z.path[y * W + x]) continue; const q = R(), X = px(x), Y = px(y); if (Z.nodes.some(k => Math.hypot(k.x - X, k.y - Y) < 70) || Z.folk.some(k => Math.hypot(k.x - X, k.y - Y) < 80)) continue; let n = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (Z.g[(y + b) * W + x + a] === 1) n++; const lush = land(x / 3.4 + Z.seed % 97, y / 3.4), hi = lush > .6 ? .85 : lush > .45 ? .28 : .13;
    if (q >= .13 && q < hi) { const k = R(), m = lush > .6 ? 2 : 1, kind = land(x / 5 + 40, y / 5 + Z.seed % 31); for (let i = 0; i < m; i++) prop(Z, k < .04 ? 'oase' : k < .1 ? 'puiet' : i ? pick(GRASS) : kind > .5 ? pick(FERN) : k < .3 ? pick(BUSH) : pick(GRASS), X + rf(-17, 17), Y + rf(-17, 17), { fl: R() < .5 }); continue; }
    let u = q; const hit = p => (u -= p) < 0; if (hit(.036)) prop(Z, pick(BUSH), X, Y); else if (hit(few)) { prop(Z, 'ciuperci', X, Y); Z.lights.push([X, Y - 12, 74, 0x4affe0]); } else if (hit(st)) { if (n || mi === 1 && R() < .4) prop(Z, 'piatra', X, Y); } else if (hit(.014)) { if (n) { const h = R() < .4; prop(Z, h ? 'ciotp' : pick(TR), X, Y, { fl: R() < .5 }); if (h && R() < .6) Z.eyes.push({ x: X, y: Y - 13, k: R(), h: 1 }); } } else if (hit(logs) && n) prop(Z, 'busteni', X, Y); }
  forestEdge(Z, 1); tidy(Z); placeEyes(Z); Z.amb = M.amb; Z.name = M.n; return Z;
}

/* ------------------------------------------------ those met on the way, and those brought home */
/** what each of them teaches out in the wild */
const TEACH = { ilie: 'wood', baies: 'min', doch: 'herb' };
const FOLKS = {
  ilie: { who: ILIE, art: 'padurar', v: 118, l: () => T('Vorbește cu Ilie', 'Talk to Ilie') }, doch: { who: DOCHIA, art: 'dochia', v: 290, l: () => T('Vorbește cu Baba Dochia', 'Talk to Old Dochia') }, baies: { who: BAIES, art: 'baies', v: 150, l: () => T('Vorbește cu băieșul', 'Talk to the miner') },
  mos: { who: MOS, art: 'mos', v: 175, l: () => T('Vorbește cu moșul', 'Talk to the elder') }, smith: { who: SMITH, art: 'faur', v: 130, l: () => T('Vorbește cu Toma', 'Talk to Toma') }
};
/** what each of them has to say now */
function talkTo(k) {
  const F0 = FOLKS[k], say = (L, cb) => UI.say(F0.who, L.map(TT), cb), one = L => say([L[(S.seen['t' + k] = (S.seen['t' + k] || 0) + 1) % L.length]]);
  if (k === 'ilie') return S.know.wood ? one(TALK.wood2) : say(TALK.wood1, () => learn('wood'));
  if (k === 'baies') return Z.id === 'sat' ? one(TALK.mine3) : S.know.min ? one([TALK.mine1[2], TALK.mine1[0]]) : say(TALK.mine1, () => learn('min'));
  if (k === 'mos') return one(TALK.elder2);
  if (k === 'smith') return S.ham.every(Boolean) && !S.seen.ham ? say(TALK.smith2, () => { S.seen.ham = 1; save(); UI.obj(); UI.forge('mk'); }) : hamWhole() ? UI.forge() : say([['Fără ciocan nu pot lucra. Pe Creasta Lupilor mai ai de găsit:', 'Without my hammer I cannot work. Still to be found on Wolf Ridge:'], [0, 1].map(l => HAM.map((h, i) => S.ham[i] ? '' : h[l].toLowerCase() + ' ' + HAMAT[i][l]).filter(Boolean).join(', ') + (S.ham.filter(Boolean).length > 1 ? ['. O vezi pe hartă.', '. It is on your map.'] : ['. Le vezi pe hartă.', '. They are on your map.'])[l])]); // every place at once, so that nobody has to come back and ask
  if (S.know.herb) return one(TALK.doch3); const have = S.mat.piele || 0, met = S.seen.doch, L = met ? [] : TALK.doch1; S.seen.doch = 1;
  if (have >= 3) return say(L.concat(TALK.doch2), () => { S.mat.piele -= 3; learn('herb'); }); UI.say(DOCHIA, met ? [T('Trei piei de lup. Ai adus ', 'Three wolf hides. You have brought ') + have + '.'] : L.map(TT), () => { save(); UI.obj(); });
}
/** the tool that comes with a craft; whoever knows the craft has it, so it is never lost and takes no room */
const TOOLS = { wood: ['Toporul lui Ilie', "Ilie's axe"], min: ['Târnăcopul băieșului', "The miner's pick"], herb: ['Secera Dochiei', "Dochia's sickle"] }, craftOf = k => CRAFT[k] === 'arg' ? 'min' : CRAFT[k];
/** what learning a craft says on the screen */
const LEARN = { wood: [['Ai învățat pădurăritul', 'You have learned woodcutting'], ['Acum poți tăia lemn', 'You can now cut wood']], min: [['Ai învățat minatul', 'You have learned mining'], ['Acum poți sparge fier', 'You can now mine iron']], arg: [['Ai învățat să scoți argint', 'You have learned to mine silver'], ['Argintul e în Codrul Adormit', 'Silver lies in the Sleeping Forest']], herb: [['Ai învățat ierburile', 'You have learned herbs'], ['Acum poți culege mătrăgună și bea apă vie', 'You can now pick mandrake and drink living water']] };
const UNTAUGHT = { wood: [['Nu știi să tai lemne', 'You have not learned woodcutting'], ['Ilie Pădurarul te poate învăța. Stă lângă poarta morii', 'Ilie the woodcutter can teach you. He is near the gate at the mill']], min: [['Nu știi să sapi', 'You have not learned mining'], ['Caută-l pe băieș, la intrarea pe Creasta Lupilor', 'Look for the miner, at the foot of Wolf Ridge']], arg: [['Nu știi să scoți argint', 'You cannot mine silver yet'], ['Băieșul știe, dar sufletul lui e la lup', 'The miner knows how, but the old wolf has his soul']], herb: [['Nu cunoști ierburile', 'You do not know herbs'], ['Baba Dochia, de pe Creasta Lupilor, le știe', 'Old Dochia, on Wolf Ridge, knows them']] };

/* ------------------------------------------------ souls: each brought home moves the story on */
const SOULS = { soul: { go: 'm2', god: 'god3', who: SMITH, talk: 'smith1' }, soul2: { go: 'm3', god: 'god4', who: BAIES, talk: 'mine2', know: 'arg' }, soul3: { go: 'craft', god: 'god5', who: MOS, talk: 'elder1' } };
function returnSoul() {
  const q = SOULS[S.stage]; if (!q) return; const forge = S.stage === 'soul'; UI.flash(); AU.p('level'); S.stage = q.go; S.maxTier = Math.max(S.maxTier, { m2: 2, m3: 3, craft: 4 }[q.go]); if (q.know) { S.know[q.know] = 1; S.know.min = 1; } /* known from now on, even if the game is closed before he has spoken */ S.tier = q.go === 'm2' ? 2 : q.go === 'm3' ? 3 : S.maxTier; forest = null; save(); const [x, y] = forge ? [Z.forge[0] - 20, Z.forge[1] + 40] : [Z.hearth[0], Z.hearth[1] + 74]; enter(genVillage('hub'), [x, y]);
  const n = N.find(n => FOLKS[n.k] && FOLKS[n.k].who === q.who) || { x, y }; burst(n.x, n.y - 30, 34, 0x8ff0ff, 200, 'star4', 1); UI.obj(); later(600, () => UI.say(q.who, () => TALK[q.talk].map(TT), () => { if (q.know) learn(q.know); UI.obj(); }));
}
/** how many of the three have come home */
const soulsHome = () => ['m2', 'm3', 'craft'].filter(past).length;
