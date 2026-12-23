'use strict';
/* The running game. H hero, Z zone, E foes, P projectiles, HZ hazards (telegraphs), D drops, F effects, N people. */
let sc, H = null, Z = null, E = [], P = [], HZ = [], D = [], F = [], N = [], ST = {}, forest = null, dir = null;
const GM = { on: 0, pause: 0, vw: 400, vh: 860, z: 1, shake: 0, t: 0, god: 0, slow: 0, target: null };
const IN = { x: 0, y: 0, atk: 0, keys: {} };
/* the ground is seen at a slant: a circle on it is KY times as tall as it is wide */
const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) / KY), DEEP = 9e5, FLOOR = -8e5;

/* ---------- stats */
function recalc() {
  const s = { dmg: 0, hp: 0, arm: 0, crit: 5, cdmg: 50, as: 0, ms: 0, leech: 0, regen: .6, cdr: 0, luck: 0, fire: 0 }, A = S.attr; let w = [3, 4], was = 1;
  for (const k in S.eq) { const it = S.eq[k]; if (!it) continue; const u = 1 + it.up * .12; if (it.d) { w = it.d.map(v => v * u); was = it.as; } else if (it.a) s.arm += it.a * u; for (const [a, v] of it.af) s[a] += v; }
  const c = CLS[S.cls]; s.dmg += A.p * 2 + (S.brew ? 20 : 0); s.as += A.i; s.crit += A.i * .5; s.cdr += A.d * .8;
  ST = { ...s, w, rng: c ? c.rng : 52, aps: (c ? c.as : 1.1) * was * (1 + s.as / 100), mhp: Math.round((c ? c.hp : 70) + (S.lvl - 1) * 11 + A.p * 5 + s.hp), sk: 1 + A.d * .03, cdr: Math.min(50, s.cdr), sp: 138 * (1 + Math.min(60, s.ms) / 100) };
  if (H) { H.hp = Math.min(H.hp, ST.mhp); H.mhp = ST.mhp; }
}
const look = () => ({ sex: S.sex, skin: S.skin, hair: S.hair, hairc: S.hairc, beard: S.beard, g: S.eq });
function dressed() { recalc(); if (sc) { bakeHero(sc, look()); if (H && H.s) setD(H.s, 'hi0', H.fd); if (typeof UI !== 'undefined') UI.face(); } save(); }
const potMax = () => 3 + (S.potUp || 0);

/** names stay crisp: they are page text laid over the coarse picture */
class Label { constructor(t, col, cls) { const e = this.e = document.createElement('div'); e.textContent = t; e.style.color = col; e.className = cls; document.getElementById('labs').append(e); Label.all.add(this); } setPosition(x, y) { this.x = x; this.y = y; return this; } destroy() { this.e.remove(); Label.all.delete(this); } }
Label.all = new Set(); Label.draw = (x0, y0) => { const k = document.getElementById('stage').clientWidth / GM.vw; for (const l of Label.all) l.e.style.transform = `translate(${(l.x - x0) * k}px,${(l.y - y0) * k}px) translate(-50%,-100%)`; };
/* ---------- sprites */
const pool = [];
function spr(f, x, y, d = y) { const q = FR[f], s = pool.pop() || sc.add.image(0, 0, q.t); return s.setTexture(q.t, f).setOrigin(q.ax, q.ay).setPosition(x, y).setDepth(d).setScale(1 / B).setAlpha(1).setRotation(0).clearTint().setBlendMode(0).setFlipX(false).setVisible(true); }
const setF = (s, f) => { const q = FR[f]; if (s.frame.name !== f || s.texture.key !== q.t) s.setTexture(q.t, f).setOrigin(q.ax, q.ay); return s; };
const drop = s => { if (s) { s.setVisible(false); pool.push(s); } };
/** facing 0..7, clockwise from right; keeps the last one near a border so sprites do not flicker */
const d8 = (x, y, was) => { const a = Math.atan2(y / KY, x) / (Math.PI / 4); if (was != null) { const q = Math.abs(((a - was) % 8 + 12) % 8 - 4); if (q < .66) return was; } return (Math.round(a) + 8) % 8; };
const MIR = { 3: 1, 4: 0, 5: 7 }, setD = (s, f, d) => { setF(s, f); if (d % 4 !== 2) s.setFlipX(d in MIR); return s; } // seen from the side; straight up or down keeps the last side;
const flat = (s, k) => sz(s, k, k * KY);
const sz = (s, w, h = w) => s.setScale(w / B, h / B);
function fx(f, x, y, life, up, d = y) { if (F.length > 420) return { s: GM.dum || (GM.dum = spr('dot', -9e3, 0)) }; const o = { s: spr(f, x, y, d), x, y, t: 0, life, up }; F.push(o); if (up) up(o, 0, 0); return o; }
function burst(x, y, n, col, sp = 120, f = 'dot', life = .5) { for (let i = 0; i < n; i++) { const a = R() * TAU, v = sp * rf(.3, 1), z = rf(.4, 1); fx(f, x, y, life * rf(.6, 1.2), (o, k, dt) => { o.x += Math.cos(a) * v * dt * (1 - k); o.y += Math.sin(a) * v * dt * (1 - k) + 40 * k * dt; sz(o.s.setPosition(o.x, o.y).setAlpha(1 - k * k).setTint(col), z * (1 - k * .6)); if (f === 'spark') o.s.setRotation(a); }, DEEP + 2); } }
const ringFx = (x, y, r, col, life = .4) => fx('ring', x, y, life, (o, k) => flat(o.s, r / 60 * (1 - (1 - k) ** 3)).setTint(col).setAlpha(1 - k * k), DEEP + 1);
function num(x, y, v, col, big = 1) { const t = String(v), w = big > 1.2 ? 14 : 7; [...t].forEach((c, i) => { const ox = (i - (t.length - 1) / 2) * w; fx('n' + c, x + ox, y, .75, (o, k) => sz(o.s.setPosition(x + ox, y - 34 * (1 - (1 - k) ** 2)).setTint(col).setAlpha(k > .6 ? (1 - k) / .4 : 1), big > 1.2 ? 2 : 1), DEEP + 9); }); }
/** a soft burst of light */
const gleam = (x, y, r, col, life = .2, a = .8) => fx('glow', x, y, life, (o, k) => sz(o.s.setTint(col).setBlendMode(1).setAlpha(a * (1 - k)), r / 60 * (.7 + k * .5)), DEEP + 3);
const shake = v => { GM.shake = Math.max(GM.shake, v); if (v > 5 && navigator.vibrate) try { navigator.vibrate(18); } catch (e) { } };

/* ---------- zones */
function clearZone() {
  for (const L of [E, P, HZ, D, F, N]) for (const o of L) { drop(o.s); drop(o.s2); o.s = o.s2 = null; for (const k of ['b0', 'b1', 'gl']) { drop(o[k]); o[k] = null; } if (o.lab) { o.lab.destroy(); o.lab = null; } }
  if (Z) { for (const p of Z.props) { drop(p.s); p.s = null; } for (const n of Z.nodes) { drop(n.s); n.s = null; } for (const m of Z.marks) { m.lab && m.lab.destroy(); } Z.marks = []; for (const f of Z.flames || []) drop(f.s); Z.flames = []; for (const k in sc.chunks) freeChunk(k); if (Z === forest) { Z.E = E; Z.D = D.filter(d => d.k === 'item'); } }
  E = []; P = []; HZ = []; D = []; F = []; N = []; GM.target = null;
}
function enter(z, at, ghost = 0) {
  UI.boss(null); clearZone(); Z = z; if (z.id === 'sat') S.brew = 0; const p = at || Z.spawn;
  const hp = H && !ghost ? H.hp : 1e9; recalc();
  if (H) drop(H.s), drop(H.sh);
  H = { x: p[0], y: p[1], hp: Math.min(ST.mhp, hp), mhp: ST.mhp, dir: 1, fd: 2, fx: 0, fy: -1, wt: 0, atk: null, cd: [0, 0], roll: 0, rcd: 0, inv: 1, stun: 0, slowT: 0, spin: 0, breath: 0, ps: 0, act: null, ghost, dead: 0, potT: 0 };
  H.sh = spr('umbraf', H.x, H.y, FLOOR + 5); H.s = spr('hi0', H.x, H.y);
  if (z.E) { E = z.E; D = z.D || []; for (const d of D) dropSprite(d); for (const e of E) { e.t = 0; if (e.st !== 'sleep') e.st = 'chase'; if (e.boss) resetBoss(e); } } else if (Z.id === 'codru') spawnPacks();
  Z.flames = []; for (const q of Z.props) if (q.fire) for (const [a, b, s] of [[-70, -120, 2.1], [-22, -168, 2.6], [40, -150, 2.3], [82, -96, 1.8], [4, -34, 1.2]]) Z.flames.push({ x: q.x + a, y: q.y + b, d: q.y + 2, k: s });
  if (Z.hearth) for (const [a, b, s] of S.stage === 'ghost' ? [[0, -4, .8]] : [[-12, -4, .8], [12, -4, .85], [0, -2, 1.25]]) Z.flames.push({ x: Z.hearth[0] + a, y: Z.hearth[1] + b, d: Z.hearth[1] + 3, k: s, blue: S.stage === 'ghost' });
  for (const f of Z.flames) f.s = spr('foc0', f.x, f.y, f.d);
  if (Z.id === 'sat' && !ghost) { H.hp = ST.mhp; S.pot = potMax(); if (['hammer', 'craft'].includes(S.stage)) N.push({ k: 'smith', x: Z.forge[0] + 20, y: Z.forge[1] - 2, s: spr('si0', Z.forge[0] + 20, Z.forge[1] - 2), f: 's' }); }
  if (Z.dochia) N.push({ k: 'doch', x: Z.dochia[0], y: Z.dochia[1], s: spr('bi0', ...Z.dochia), f: 'b' });
  sc.cx = H.x; sc.cy = H.y; GM.flowT = 0; reveal(); buildNodes(); GM.on = 1; UI.zone(TT(Z.name)); AU.zone(Z.id === 'prolog' ? 'burn' : Z.id === 'sat' ? (ghost ? 'ghost' : 'sat') : 'codru'); save();
}
const NODE = { arama: 'arama', fier: 'fier', argint: 'argint', lemn: 'lemn', sunatoare: 'sunatoare', matraguna: 'matraguna', iarbafiarelor: 'iarbafiarelor', troita: 'troita', cufar: 'cufar', ham0: 'suflet', ham2: 'argint', iesire: 'portal', suflet: 'suflet', portal: 'portal', par: 'stick' };
function buildNodes() { for (const n of Z.nodes) if (!n.gone && !n.s) { n.s = spr(n.k === 'cufar' && n.open ? 'cufar2' : NODE[n.k], n.x, n.y); if (n.k === 'ham2') sz(n.s, 1.5); if (n.k === 'iesire') sz(n.s, .8); if (n.k === 'ham0') { drop(n.s); n.s = null; n.gone = 0; n.s = spr('nicovala', n.x, n.y); } } }
function reveal() { const cx = Math.floor(H.x / C), cy = Math.floor(H.y / C); for (let y = cy - 10; y <= cy + 9; y++) for (let x = cx - 7; x <= cx + 7; x++) if (x >= 0 && y >= 0 && x < Z.w && y < Z.h && (x - cx) ** 2 + ((y - cy) * .75) ** 2 < 50) Z.seen[y * Z.w + x] = 1; }

/* ---------- foes */
function spawn(k, x, y, lv, o = {}) {
  const d = FO[k], el = o.elite, tl = 1 + ((Z.tier || 1) - 1) * .15, e = { k, d, x, y, hx: x, hy: y, lv, v: k === 'strigoi' && R() < .45, st: o.awake ? 'chase' : 'sleep', t: 0, cd: rf(.2, 1.2), fd: ri(0, 7), ph: R(), stun: 0, slow: 0, burn: 0, kx: 0, ky: 0, sc: el ? 1.3 : 1, mods: [], ...o };
  e.mhp = d.hp * (1 + (lv - 1) * .2) * tl; e.dmg = d.dmg * (1 + (lv - 1) * .12) * tl; e.sp = d.sp;
  if (el) { const m = Object.keys(MODS); while (e.mods.length < (Z.tier > 1 ? 2 : 1) + (R() < .35 ? 1 : 0)) { const q = pick(m); if (!e.mods.includes(q)) e.mods.push(q); } e.mhp *= e.mods.includes('vanjos') ? 6 : 4; e.dmg *= 1.3; if (e.mods.includes('iute')) e.sp *= 1.35; }
  e.r = d.r * e.sc; e.hp = e.mhp; E.push(e); return e;
}
function spawnPacks() { for (const p of Z.packs) p.list.forEach((k, i) => { let x = p.x, y = p.y; for (let t = 0; t < 20; t++) { const a = R() * TAU, r = R() * p.r * C; x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r; if (!cell(Z, x, y)) break; x = p.x; y = p.y; } spawn(k, x, y, Z.lvl(y), { elite: p.elite && i === 0, ham: p.ham && i === 0, pack: p }); }); const b = spawn('muma', Z.boss[0], Z.boss[1] - 110, Z.lvl(Z.boss[1]), { boss: 1 }); b.r = 34; resetBoss(b); }
function eName(e) { return (e.mods.length ? e.mods.map(m => TT(MODS[m])).join(', ') + ' · ' : '') + TT(e.d.n); }
function blockedLine(ax, ay, bx, by) { const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / 18); for (let i = 1; i < n; i++) if (cell(Z, ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return true; return false; }
function move(o, dx, dy, r = 10) { // slides along walls
  const ok = (x, y) => !cell(Z, x - r, y - r * .5) && !cell(Z, x + r, y - r * .5) && !cell(Z, x - r, y + r * .4) && !cell(Z, x + r, y + r * .4);
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 12)); let hit = 0; for (let i = 0; i < n; i++) { if (ok(o.x + dx / n, o.y)) o.x += dx / n; else hit = 1; if (ok(o.x, o.y + dy / n)) o.y += dy / n; else hit = 1; } return hit;
}
function flow() { // breadth-first distances to the hero, so foes walk round trees
  const W = Z.w, q = [], d = GM.flow && GM.flow.length === Z.g.length ? GM.flow : (GM.flow = new Int16Array(Z.g.length)); d.fill(-1); const s = Math.floor(H.y / C) * W + Math.floor(H.x / C); d[s] = 0; q.push(s);
  for (let i = 0; i < q.length; i++) { const a = q[i], v = d[a]; if (v > 17) break; for (const b of [a - 1, a + 1, a - W, a + W]) if (b >= 0 && b < d.length && d[b] < 0 && !Z.g[b]) { d[b] = v + 1; q.push(b); } }
}
function steer(e, sp, dt, away) {
  let dx = H.x - e.x, dy = H.y - e.y, L = Math.hypot(dx, dy) || 1; if (away) { dx = -dx; dy = -dy; }
  else if (L > 60 && blockedLine(e.x, e.y, H.x, H.y) && GM.flow) { const W = Z.w, cx = Math.floor(e.x / C), cy = Math.floor(e.y / C), me = GM.flow[cy * W + cx]; let b = null, bv = me < 0 ? 999 : me; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = GM.flow[(cy + j) * W + cx + i]; if (v >= 0 && v < bv) { bv = v; b = [cx + i, cy + j]; } } if (!b) return; dx = (b[0] + .5) * C - e.x; dy = (b[1] + .5) * C - e.y; }
  L = Math.hypot(dx, dy) || 1; e.fd = d8(dx, dy, e.fd); e.mv = 1; const s = sp * (e.slow > 0 ? .5 : 1) * dt; move(e, dx / L * s, dy / L * s, 9);
}
function wake(e) { if (e.st !== 'sleep') return; for (const o of E) if (o === e || (o.st === 'sleep' && !o.boss && (o.pack && o.pack === e.pack || dist(o, e) < 110))) { o.st = 'chase'; o.t = 0; } }
/* telegraphs: a filled shape that hurts when full. c circle, l line */
function hazard(o) { const h = { t: 0, col: 0xff5040, kind: 'c', r: 40, T: .8, ...o }; if (h.kind === 'c') { h.s = flat(spr('zona', h.x, h.y, FLOOR + 2), h.r / 60).setTint(h.col); h.s2 = sz(spr('disc', h.x, h.y, FLOOR + 3), .01).setTint(h.col).setAlpha(.42); } else { h.s = spr('px', h.x + Math.cos(h.a) * h.len / 2, h.y + Math.sin(h.a) * h.len / 2, FLOOR + 2).setTint(h.col).setAlpha(.26).setRotation(h.a); sz(h.s, h.len / 8, h.w / 8); h.s2 = spr('px', h.x, h.y, FLOOR + 3).setTint(h.col).setAlpha(.42).setRotation(h.a); } HZ.push(h); return h; }
function shoot(x, y, a, v, o) { const p = { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 8, life: 2.2, hits: new Set(), pierce: 0, ...o }; p.s = spr(p.f, x, y, DEEP + 1).setRotation(p.spin ? 0 : a); if (p.sc) sz(p.s, p.sc); P.push(p); return p; }

function hurtHero(v, src, o = {}) {
  if (H.dead || H.ghost || GM.god || (H.inv > 0 && !o.dot) || (H.roll > 0 && !o.dot)) return false;
  const d = Math.max(1, Math.round(v * (S.cls && CLS[S.cls].tough || 1) * (o.dot ? 1 : 1 - Math.min(.7, ST.arm / (ST.arm + 60 + (src && src.lv || 1) * 8))) * (o.dot ? 1 : rf(.9, 1.1)))); H.hp -= d; H.hurt = .18; if (!o.dot) { H.inv = .28; if (H.act) { H.act = null; UI.act(0); } }
  num(H.x, H.y - 72, d, 0xff6a5a, 1.05); if (!o.dot) { shake(clamp(d / ST.mhp * 26, 2, 10)); AU.p('hurt'); burst(H.x, H.y - 24, 5, 0xd8303a, 90); }
  if (H.hp <= 0) die(src); return true;
}
function die() {
  H.hp = 0; H.dead = .001; GM.target = null; AU.p('death');
  if (Z.id === 'prolog') { if (dir) dir.over = 1; UI.story([T('Nu știi să te bați. N-ai știut niciodată.', 'You do not know how to fight. You never did.'), T('Ultimul lucru pe care îl vezi e satul tău, arzând.', 'The last thing you see is your village, burning.')], () => { S.stage = 'ghost'; S.eq = {}; dressed(); enter(genVillage('hub'), null, 1); UI.obj(); UI.say(null, [T('Nu simți frigul. Nu simți nimic. Tăciunii din mijlocul satului încă pâlpâie.', 'You do not feel the cold. You feel nothing. The embers in the middle of the village still flicker.')]); }); return; }
  S.deaths++; const lost = Math.floor(S.gold * .1); S.gold -= lost; const sb = E.find(e => e.boss); if (sb) unseal();
  setTimeout(() => UI.death(lost, () => { enter(genVillage('hub')); UI.obj(); }), 1100);
}
function hitFoe(e, mul, o = {}) {
  if (e.dead || e.hidden) return; const cr = R() * 100 < ST.crit, b = rf(ST.w[0], ST.w[1]) * (1 + ST.dmg / 100) * mul * (o.sk ? ST.sk : 1) + (o.dot ? 0 : ST.fire * (o.sk ? .6 : 1)); let v = Math.max(1, Math.round(b * (cr ? 1 + ST.cdmg / 100 : 1))); if (e.k === 'umbra') v = 0;
  wake(e); e.hp -= v; e.fl = .1; if (!o.dot && !o.quiet) gleam(e.x, e.y - e.d.h * .45, cr ? 46 : 28, S.cls === 'solomonar' ? 0x7ac8ff : 0xffc23a); num(e.x + rf(-8, 8), e.y - e.d.h * e.sc * .8, v, cr ? 0xffc83a : 0xd8d4c8, cr ? 1.35 : .95); if (!o.quiet) AU.p(cr ? 'crit' : 'hit');
  burst(e.x, e.y - e.d.h * .4, cr ? 7 : 3, e.k === 'ciot' || e.boss ? 0xb08050 : 0xc03a4a, 110); if (o.stun && !e.boss) { e.stun = o.stun; e.st = 'chase'; } if (o.slow) e.slow = o.slow; if (o.burn) e.burn = o.burn;
  if (o.kb && !e.boss && e.k !== 'capcaun') { const a = Math.atan2(e.y - H.y, e.x - H.x); e.kx = Math.cos(a) * o.kb; e.ky = Math.sin(a) * o.kb; }
  if (e.mods.includes('spini') && R() < .3) shoot(e.x, e.y - 24, Math.atan2(H.y - e.y, H.x - e.x) + rf(-.5, .5), 130, { f: 'bilaf', dmg: e.dmg * .6, foe: e, life: 2.4 });
  if (e.hp <= 0) killFoe(e);
}
function killFoe(e) {
  e.dead = 1; S.kills++; if (H.hp > 0 && ST.leech) H.hp = Math.min(ST.mhp, H.hp + ST.leech); H.potC = (H.potC || 0) + (e.elite ? 5 : 1); if (H.potC >= 14 && S.pot < potMax()) { H.potC = 0; S.pot++; }
  const c = e.d.glow || 0x8a5a9a; burst(e.x, e.y - 24, e.boss ? 40 : 10, c, e.boss ? 260 : 130, 'dot', .7); fx('suflet', e.x, e.y - 14, .9, (o, k) => sz(o.s.setPosition(e.x, e.y - 14 - k * 46).setAlpha((1 - k) * .55), .5 + k * .2), DEEP); AU.p(e.boss ? 'bossdie' : 'kill');
  if (e.s) { const b = e.k + (e.v ? 'f' : '') + '_d', f = setF(spr('dot', e.x, e.y), b + 0).setFlipX(e.s.flipX), sc0 = e.sc, kx = (e.kx || 0) * .12, life = e.boss ? 6 : 5; sz(f, sc0); F.push({ s: f, x: e.x, y: e.y, t: 0, life, up: (o, k) => { const t = k * life, i = Math.min(4, Math.floor(t / (e.boss ? .22 : .085))); setF(o.s, b + i).setPosition(e.x + kx * Math.min(1, t * 4), e.y).setDepth(i > 3 ? FLOOR + 7 : e.y).setAlpha(Math.min(1, (life - t) / 1.2)); if (t < .07) o.s.setTintFill(0xffffff); else o.s.setTint(i > 3 ? 0x9a94a0 : 0xffffff); } }); }
  drop(e.s); drop(e.sh); drop(e.b0); drop(e.b1); drop(e.gl); e.lab && e.lab.destroy(); e.s = e.sh = e.b0 = e.b1 = e.gl = e.lab = null; if (Z.id === 'prolog') { dir && dir.kills++; return; }
  gainXp(Math.round(e.d.xp * (1 + (e.lv - 1) * .12) * (e.elite ? 5 : 1)));
  if (e.mods.includes('venin')) hazard({ x: e.x, y: e.y, r: 62, T: .9, dmg: e.dmg * 1.2, foe: e, col: 0x7fd040 });
  if (e.boss) return bossDead(e); if (e.k === 'ciot' && e.minion) return;
  if (e.elite || R() < DROP.gold) dropG(e.x, e.y, Math.round(rf(4, 9) * (1 + e.lv * .25) * (e.elite ? 5 : 1))); if (e.d.mat && (e.elite || R() < DROP.mat * (1 + ST.luck / 100))) dropM(e.x, e.y, e.d.mat, e.elite ? ri(3, 5) : 1); if (e.ham) dropHam(1, e.x, e.y);
}
function gainXp(v) { S.xp += v; while (S.xp >= need(S.lvl)) { S.xp -= need(S.lvl); S.lvl++; S.pts += 3; recalc(); H.hp = ST.mhp; ringFx(H.x, H.y - 10, 120, 0xffd860, .8); burst(H.x, H.y - 30, 24, 0xffe08a, 190, 'star4', .9); AU.p('level'); UI.toast(T('Nivelul ', 'Level ') + S.lvl, T('Ai 3 puncte de pus în însușiri', '3 attribute points to spend')); if (S.lvl === CLS[S.cls].sk[1].lv) UI.toast(TT(CLS[S.cls].sk[1].n), T('Putere nouă', 'New skill')); UI.skills(); } }

/* ---------- loot */
function dropSprite(d) {
  if (d.k === 'gold') d.s = spr('ban', d.x, d.y); else if (d.k === 'mat') d.s = spr('m_' + d.m, d.x, d.y); else { d.s = spr('sac', d.x, d.y); const c = d.q ? '#7ff0ff' : RAR[d.it.r].c, n = Phaser.Display.Color.HexStringToColor(c).color; d.s.setTint(d.it && d.it.r ? mixInt(n) : 0xffffff); if (d.q || d.it.r > 1) { d.s2 = spr('raza', d.x, d.y - 4, d.y - 1).setTint(n).setBlendMode(1).setAlpha(.8); sz(d.s2, d.q || d.it.r > 2 ? 1.3 : .9); d.lt = n; }
    d.lab = new Label(d.q ? TT(HAM[d.q - 1]) : itName(d.it), c, 'it-l').setPosition(d.x, d.y - 32); }
}
const mixInt = n => { const f = v => Math.round(v + (255 - v) * .35); return f(n >> 16) << 16 | f(n >> 8 & 255) << 8 | f(n & 255); };
function dropAt(o) { for (let i = 0; i < 12; i++) { const a = R() * TAU, r = rf(14, 46), x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r; if (!cell(Z, x, y)) { o.x = x; o.y = y; break; } } o.t = 0; dropSprite(o); D.push(o); }
const dropG = (x, y, v) => dropAt({ k: 'gold', x, y, v }), dropM = (x, y, m, n = 1) => { for (let i = 0; i < n; i++) dropAt({ k: 'mat', x, y, m }); }, dropI = (x, y, it) => { dropAt({ k: 'item', x, y, it }); AU.p(it.r > 1 ? 'rare' : 'drop'); }, dropHam = (i, x, y) => { dropAt({ k: 'item', q: i + 1, x, y }); AU.p('rare'); };
function pickup(d) {
  if (d.k === 'gold') { S.gold += d.v; UI.got('gold', d.v); AU.p('coin'); } else if (d.k === 'mat') addMat(d.m, 1); else if (d.q) return gotHam(d.q - 1), true;
  else { if (S.bag.length >= 32) { if (!d.full) { d.full = 1; UI.toast(T('Traista e plină', 'Your bag is full'), T('Destramă ce nu porți', 'Salvage what you do not wear')); } return false; } S.bag.push(d.it); d.it.nw = 1; UI.gotItem(d.it); AU.p('pick'); } return true;
}
function addMat(m, n) { S.mat[m] = (S.mat[m] || 0) + n; UI.got(m, n); AU.p('pick'); UI.obj(); }
function gotHam(i) { S.ham[i] = 1; save(); UI.toast(TT(HAM[i]), S.ham.filter(Boolean).length + ' / 3'); AU.p('level'); UI.obj(); if (S.ham.every(Boolean)) UI.say(null, [T('Ai toate bucățile. Du ciocanul acasă, la Toma.', 'You have every piece. Take the hammer home to Toma.')]); }
function salvage(it) { const g = Math.round((4 + it.lv * 2) * (1 + it.r * 1.4)); S.gold += g; const m = it.slot === 'arma' ? 'lemn' : it.st > 1 ? 'fier' : 'piele', n = 1 + (it.r > 1 ? it.r : 0); S.mat[m] = (S.mat[m] || 0) + n; return [g, m, n]; }

/* ---------- interaction */
const known = k => !CRAFT[k] || S.know[CRAFT[k]];
const learn = k => { S.know[k] = 1; save(); AU.p('level'); if (H) { ringFx(H.x, H.y, 110, 0x7affc0, .8); burst(H.x, H.y - 30, 24, 0xaaffd8, 190, 'star4', .9); } UI.toast(k === 'min' ? T('Ai învățat minatul și pădurăritul', 'You have learned mining and woodcutting') : T('Ai învățat ierburile', 'You have learned herbs'), k === 'min' ? T('Acum poți sparge minereu și tăia lemn', 'You can now mine ore and cut wood') : T('Acum poți culege plante', 'You can now gather plants')); UI.obj(); };
function nearNode() {
  if (H.dead) return null; let b = null, bd = 1e9; const c = (x, y, r, o) => { const d = Math.hypot(H.x - x, H.y - y); if (d < r && d < bd) { bd = d; b = o; } };
  for (const n of Z.nodes) if (!n.gone && !(n.k === 'cufar' && n.open)) { if (H.ghost) continue; if (!known(n.k)) { if (!E.some(e => e.s && e.st !== 'sleep' && dist(e, H) < 260)) c(n.x, n.y, n.r, { n, lock: CRAFT[n.k], l: CRAFT[n.k] === 'min' ? T('Nu știi să sapi', 'You have not learned mining') : T('Nu cunoști ierburile', 'You do not know herbs') }); continue; } c(n.x, n.y, n.r, { n, l: { troita: n.on ? T('Închină-te', 'Pray') : T('Aprinde candela', 'Light the candle'), cufar: T('Deschide', 'Open'), iesire: T('Spre sat', 'To the village'), portal: T('Spre sat', 'To the village'), suflet: T('Ia sufletul', 'Take the soul'), par: T('Ia parul', 'Take the stick'), ham0: T('Ia capul ciocanului', 'Take the hammer head'), ham2: T('Sparge stânca', 'Break the rock') }[n.k] || T('Culege', 'Gather'), i: n.k }); }
  if (Z.dochia) c(...Z.dochia, 80, { l: T('Vorbește cu Baba Dochia', 'Talk to Baba Dochia'), f: 'doch' });
  if (Z.id === 'sat') { c(Z.hearth[0], Z.hearth[1], 95, { l: H.ghost ? T('Apropie-te de foc', 'Approach the fire') : T('Vatra', 'Hearth'), f: 'hearth' }); if (!H.ghost) { if (S.stage === 'soul') c(Z.forge[0], Z.forge[1], 110, { l: T('Întoarce sufletul', 'Return the soul'), f: 'soul' }); if (['hammer', 'craft'].includes(S.stage)) c(Z.forge[0], Z.forge[1], 95, { l: T('Vorbește cu Toma', 'Talk to Toma'), f: 'smith' }); c(Z.W / 2, 215, 90, { l: T('Ieși pe poartă', 'Leave by the gate'), f: 'gate' }); } } return b;
}
function interact() {
  const q = GM.near; if (!q || H.act || GM.pause) return; AU.p('tap'); if (q.f === 'doch') return talkDochia();
  if (q.lock) return UI.toast(T('Nu te-a învățat nimeni', 'No one has taught you'), q.lock === 'min' ? T('Toma Faurul știe să scoată minereul și să taie lemnul', 'Toma the smith knows how to mine ore and cut wood') : T('Baba Dochia, la marginea codrului, știe ierburile', 'Baba Dochia, at the edge of the forest, knows the herbs'));
  if (q.f === 'hearth') return H.ghost ? meetGod() : UI.hearth(); if (q.f === 'gate') return UI.gate();
  if (q.f === 'soul') return returnSoul(); if (q.f === 'smith') { if (S.stage === 'hammer' && S.ham.every(Boolean)) { UI.say(SMITH, TALK.smith2.map(TT), () => { S.stage = 'craft'; save(); UI.obj(); UI.forge(); }); return; } if (S.stage === 'hammer') return UI.say(SMITH, [TT(TALK.smith1[2])]); return UI.forge(); }
  const n = q.n; if (n.k === 'iesire' || n.k === 'portal') return goHome(); const T0 = { lemn: 1.2, arama: 1.3, fier: 1.5, argint: 1.8, ham2: 2.2, troita: .8, cufar: .5, suflet: .6, par: .3, ham0: .6 }[n.k] || .7; H.act = { n, t: 0, T: T0 };
}
function talkDochia() {
  if (S.know.herb) return UI.say(DOCHIA, [TT(pick(TALK.doch3))]); const have = S.mat.piele || 0, met = S.seen.doch, L = met ? [] : TALK.doch1.map(TT); S.seen.doch = 1;
  if (have >= 3) return UI.say(DOCHIA, L.concat(TALK.doch2.map(TT)), () => { S.mat.piele -= 3; learn('herb'); }); UI.say(DOCHIA, met ? [T('Trei piei de lup. Ai adus ', 'Three wolf hides. You have brought ') + have + '.'] : L, () => { save(); UI.obj(); });
}
function doneNode(n) {
  const k = n.k; if (k === 'troita') { for (const m of Z.nodes) m.last = 0; n.on = n.last = 1; S.pot = potMax(); H.hp = ST.mhp; ringFx(n.x, n.y - 40, 90, 0xffd870, .7); AU.p('level'); UI.toast(T('Troița te ocrotește', 'The cross watches over you'), T('Viață și apă vie pline. De aici pornești data viitoare.', 'Life and living water restored. You will start here next time.')); return; }
  if (k === 'cufar') { n.open = 1; setF(n.s, 'cufar2'); const lv = Z.lvl(n.y); burst(n.x, n.y - 20, 14, 0xffd860, 130, 'star4'); const first = !S.seen.chest; S.seen.chest = 1; for (let i = 0, c = first || R() < .5 ? 2 : 1; i < c; i++) dropI(n.x, n.y + 14, first && !i ? mkItem('arma', lv + 2, 2) : mkItem(pick(Object.keys(SLOTS)), lv, Math.max(first ? 1 : 0, rollRar(ST.luck, .9)))); // the first chest always holds a good weapon
  dropG(n.x, n.y, ri(10, 22) + lv * 4); return; }
  n.gone = 1; drop(n.s); n.s = null; if (k === 'suflet') { S.stage = 'soul'; save(); UI.obj(); AU.p('level'); burst(n.x, n.y, 20, 0x8ff0ff, 160); UI.say(GOD, TALK.god3.map(TT)); return; }
  if (k === 'par') { S.eq.arma = { id: 1, slot: 'arma', b: 'par', st: 0, c: 4, r: 0, lv: 1, af: [], up: 0, d: [3, 5], as: 1 }; dressed(); dir.armed = 1; AU.p('pick'); UI.obj(); return; } if (k === 'ham0') return gotHam(0); if (k === 'ham2') { burst(n.x, n.y - 14, 18, 0xdfeaf6, 170); dropHam(2, n.x, n.y); return; }
  const c = k === 'iarbafiarelor' ? 1 : k === 'argint' ? ri(1, 2) : ri(1, 3) + (R() * 100 < ST.luck ? 1 : 0); addMat(k, c); burst(n.x, n.y - 14, 10, 0xffffff, 100); gainXp(3 + Z.lvl(n.y));
}
function goHome() { if (sealed) return UI.toast(T('Rădăcinile au închis drumul', 'Roots have closed the way')); H.act = null; UI.act(0); UI.fade(() => { enter(genVillage('hub')); UI.obj(); if (S.stage === 'hunt' && !S.seen.home) S.seen.home = 1; }); }
function recall() { if (Z.id !== 'codru' || H.dead || H.act) return; if (sealed) return UI.toast(T('Rădăcinile au închis drumul', 'Roots have closed the way')); H.act = { home: 1, t: 0, T: 2.2 }; AU.p('soul'); }
function goForest(tier, fresh) { S.tier = tier; UI.fade(() => { let at = null; if (fresh || !forest || forest.tier !== tier || forest.hammer !== (S.stage === 'hammer' ? 1 : 0)) forest = genForest(tier, S.stage === 'hammer' ? 1 : 0); else { const n = forest.nodes.find(n => n.last); if (n) at = [n.x + 4, n.y + 34]; if (at && cell(forest, ...at)) at = [n.x, n.y + 6]; } enter(forest, at); UI.obj(); }); }
function meetGod() { UI.say(GOD, TALK.god1.map(TT), () => UI.classes(c => { S.cls = c; S.stage = 'hunt'; S.eq = { arma: Object.assign(mkItem('arma', 1, 0, { b: CLS[c].w[0], st: 1 }), { c: 4 }) }; dressed(); UI.flash(); AU.p('level'); enter(genVillage('hub')); UI.skills(); UI.obj(); setTimeout(() => UI.say(GOD, TALK.god2.map(TT)), 700); })); }
function returnSoul() { UI.flash(); AU.p('level'); S.stage = 'hammer'; S.know.min = 1; S.ham = [0, 0, 0]; forest = null; save(); enter(genVillage('hub'), [Z.forge[0] - 20, Z.forge[1] + 40]); burst(Z.forge[0], Z.forge[1] - 30, 34, 0x8ff0ff, 200, 'star4', 1); UI.obj(); setTimeout(() => UI.say(SMITH, TALK.smith1.map(TT), () => learn('min')), 600); }

/* ---------- hero */
function aimFor(rng) { let b = null, bd = rng; for (const e of E) { if (e.dead || !e.s || e.hidden) continue; const d = dist(e, H) - e.r; if (d < bd && (rng < 90 || !blockedLine(H.x, H.y, e.x, e.y))) { bd = d; b = e; } } return b; }
function attack() {
  const t = aimFor(ST.rng + (S.cls && S.cls !== 'voinic' ? 0 : 8)); if (!t && !IN.atk) return; if (t) { const a = Math.atan2(t.y - H.y, t.x - H.x); H.ax = Math.cos(a); H.ay = Math.sin(a); } else { H.ax = H.fx; H.ay = H.fy; }
  H.cmb = !H.cmb; H.atk = { t: 0, T: Math.min(.5, .92 / ST.aps), hit: 0, e: t, b: H.cmb }; H.acd = 1 / ST.aps; H.dir = H.ax >= 0 ? 1 : -1; H.fd = d8(H.ax, H.ay);
}
function strike() {
  const a = Math.atan2(H.ay, H.ax), t = H.atk.e; if (S.cls === 'arcas') { AU.p('bow'); shoot(H.x + H.ax * 14, H.y - 26 + H.ay * 10, t ? Math.atan2(t.y - 20 - (H.y - 26), t.x - H.x) : a, 470, { f: 'sageata', own: 1, mul: 1, life: .62, r: 10 }); return; }
  if (S.cls === 'solomonar') { AU.p('zap'); zap(t, 1, 3); return; }
  AU.p('swing'); const sw = H.dir * (H.atk.b ? 1 : -1), hx = H.x + H.ax * 4, hy = H.y - 30 + H.ay * 6; fx('sl0', hx, hy, .2, (o, k) => sz(setF(o.s, 'sl' + Math.min(4, Math.floor(k * 5))).setRotation(a), 1, sw), DEEP + 1);
  for (const e of E) if (!e.dead && e.s) { const d = dist(e, H); if (d < ST.rng + e.r + 14 && (d < 26 || Math.cos(Math.atan2(e.y - H.y, e.x - H.x) - a) > .25)) { hitFoe(e, 1, { kb: 130 }); H.hp = Math.min(ST.mhp, H.hp + 1 + S.lvl * .15); } }
}
function bolt(x0, y0, x1, y1, col = 0xa8d8ff) { let px = x0, py = y0; const n = 6; for (let i = 1; i <= n; i++) { const k = i / n, j = i < n ? 10 : 0, x = x0 + (x1 - x0) * k + rf(-j, j), y = y0 + (y1 - y0) * k + rf(-j, j), a = Math.atan2(y - py, x - px), L = Math.hypot(x - px, y - py); for (const [w, c] of [[5, col], [2, 0xffffff]]) fx('px', (x + px) / 2, (y + py) / 2, .2, (o, q) => { o.s.setRotation(a).setTint(c).setAlpha((1 - q) * (c === col ? .6 : 1)); sz(o.s, L / 7, w / 8); }, DEEP + 1); px = x; py = y; } }
function zap(t, mul, jumps, o = {}) { const x = H.x + H.dir * 14, y = H.y - 52; if (!t || t.dead) { bolt(x, y, H.x + H.ax * 120, H.y - 20 + H.ay * 120); return; } let a = { x, y: y + 24 }, seen = new Set(), c = t; for (let i = 0; i < jumps && c; i++) { bolt(a.x, a.y - 24, c.x, c.y - 24); seen.add(c); hitFoe(c, mul * Math.pow(.7, i), o); a = c; c = E.filter(e => !e.dead && e.s && !seen.has(e) && dist(e, a) < 105).sort((p, q) => dist(p, a) - dist(q, a))[0]; } }
function skill(i) {
  if (!H || H.dead || H.ghost || GM.pause || !S.cls || H.roll > 0 || H.stun > 0) return; const s = CLS[S.cls].sk[i]; if (s.lv > S.lvl || H.cd[i] > 0) return; H.cd[i] = s.cd * (1 - ST.cdr / 100); const t = aimFor(280); let a = Math.atan2(H.fy, H.fx); if (t) a = Math.atan2(t.y - H.y, t.x - H.x); H.dir = Math.cos(a) >= 0 ? 1 : -1; H.fd = d8(Math.cos(a), Math.sin(a)); const tx = t ? t.x : H.x + Math.cos(a) * 130, ty = t ? t.y : H.y + Math.sin(a) * 130; H.act = null; UI.act(0);
  if (s.i === 'izb') { H.atk = { t: 0, T: .3, hit: 1 }; ringFx(H.x, H.y, 105, 0xffc070, .45); fx('disc', H.x, H.y, .4, (o, k) => flat(o.s.setAlpha(.4 * (1 - k)).setTint(0xffa050), 105 / 60), FLOOR + 4); shake(8); AU.p('slam'); burst(H.x, H.y, 18, 0xc0a080, 220); for (const e of E) if (!e.dead && e.s && dist(e, H) < 105 + e.r) hitFoe(e, 2.3, { sk: 1, stun: 1.2, kb: 160 }); }
  if (s.i === 'hora') { H.spin = 2.4; H.spt = 0; } if (s.i === 'foc') { AU.p('bow'); shoot(H.x, H.y - 24, a, 520, { f: 'sageata', own: 1, mul: 2.6, sk: 1, life: .8, r: 18, pierce: 99, burn: 3, sc: 1.5, fire: 1 }); }
  if (s.i === 'ploaie' || s.i === 'grind') HZ.push({ kind: 'rain', x: tx, y: ty, r: s.i === 'ploaie' ? 82 : 90, T: s.i === 'ploaie' ? 2.1 : 1.7, t: 0, nx: 0, ice: s.i === 'grind', s: flat(spr('zona', tx, ty, FLOOR + 2), 1.42).setTint(s.i === 'ploaie' ? 0xffe0a0 : 0x9fe0ff).setAlpha(.7) });
  if (s.i === 'balaur') { H.breath = 1.2; H.ba = a; H.bt = 0; AU.p('slam'); }
}
function dodge() { if (!H || H.dead || GM.pause || H.rcd > 0 || H.stun > 0) return; const m = Math.hypot(IN.x, IN.y); if (m > .15) { H.fx = IN.x / m; H.fy = IN.y / m; } H.fd = d8(H.fx, H.fy); H.roll = .36; H.rcd = 1; H.atk = null; H.act = null; UI.act(0); AU.p('roll'); burst(H.x, H.y, 5, 0xa8a0b8, 70); }
function drink() { if (!H || H.dead || H.ghost || GM.pause || !S.cls || S.pot < 1 || H.potT > 0 || H.hp >= ST.mhp) return; S.pot--; H.potT = 1; H.heal = .8; AU.p('drink'); }

function updHero(dt) {
  const h = H; for (const k of ['rcd', 'inv', 'hurt', 'acd', 'potT', 'slowT', 'stun']) if (h[k] > 0) h[k] -= dt; for (let i = 0; i < 2; i++) if (h.cd[i] > 0) h.cd[i] -= dt;
  if (h.dead) { h.dead += dt; setD(h.s, 'hd' + Math.min(4, Math.floor(h.dead / .13)), h.fd).setTint(h.dead < .12 ? 0xff8a80 : 0xb8b0c0); return; }
  if (!h.ghost) h.hp = Math.min(ST.mhp, h.hp + ST.regen * dt); if (h.heal > 0) { h.heal -= dt; h.hp = Math.min(ST.mhp, h.hp + ST.mhp * .5 * dt / .8); if (R() < .4) burst(h.x, h.y - 26, 1, 0x7fffc0, 60, 'star4'); }
  let mx = IN.x, my = IN.y, m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; m = 1; } if (h.stun > 0) mx = my = m = 0; let f;
  if (h.roll > 0) { h.roll -= dt; move(h, h.fx * 345 * dt, h.fy * 345 * dt, 9); }
  else {
    if (m > .12) { h.fx = mx / m; h.fy = my / m; if (!h.atk) { if (Math.abs(mx) > .12) h.dir = mx > 0 ? 1 : -1; h.fd = d8(mx, my, h.fd); } if (h.act && h.act.t > .08) { h.act = null; UI.act(0); } const v = ST.sp * (h.atk ? .55 : h.spin > 0 ? .85 : h.breath > 0 ? .4 : 1) * (h.slowT > 0 ? .6 : 1) * (h.ghost ? .85 : 1); move(h, mx * v * dt, my * v * dt, 9); h.wt += dt * (v / 138) * 1.75; h.stp = (h.stp || 0) + dt; if (h.stp > .3 && !h.ghost) { h.stp = 0; AU.p('step'); } }
    else h.wt = 0;
    if (h.spin > 0) { h.spin -= dt; h.spt -= dt; if (h.spt <= 0) { h.spt = .24; AU.p('swing'); for (const e of E) if (!e.dead && e.s && dist(e, h) < 78 + e.r) hitFoe(e, .75, { sk: 1, kb: 60, quiet: 1 }); } if (R() < .8) { const a = GM.t * 14; fx('sl2', h.x, h.y - 24, .14, (o, k) => sz(setF(o.s, k < .5 ? 'sl2' : 'sl3').setRotation(a), 1, .8), DEEP + 1); } }
    if (h.breath > 0) { h.breath -= dt; h.bt -= dt; const t = aimFor(220); if (t) { const w = Math.atan2(t.y - h.y, t.x - h.x); let d = Math.atan2(Math.sin(w - h.ba), Math.cos(w - h.ba)); h.ba += clamp(d, -2.4 * dt, 2.4 * dt); } h.fd = d8(Math.cos(h.ba), Math.sin(h.ba)); if (h.bt <= 0) { h.bt = .055; const a = h.ba + rf(-.28, .28); shoot(h.x + Math.cos(a) * 16, h.y - 30 + Math.sin(a) * 12, a, rf(260, 330), { f: 'foc' + ri(0, 2), own: 1, mul: .34, sk: 1, life: .55, r: 18, pierce: 3, burn: 2, spin: 1, grow: 1, quiet: 1 }); } }
    const can = !h.ghost && !h.act && S.eq.arma && h.stun <= 0 && !(h.spin > 0) && !(h.breath > 0); if (can && !h.atk && !(h.acd > 0) && (S.auto || IN.atk)) attack();
  }
  if (h.atk) { const a = h.atk; a.t += dt; if (!a.hit && a.t > a.T * .55) { a.hit = 1; strike(); } if (a.t >= a.T) h.atk = null; }
  if (h.act) { const a = h.act; a.t += dt; UI.act(a.t / a.T); if (a.n && !['troita', 'cufar', 'suflet', 'par', 'ham0'].includes(a.n.k)) { const k = a.t % .45 / .45; if (k < (a.lk || 1)) { AU.p(['arama', 'fier', 'argint', 'ham2'].includes(a.n.k) ? 'mine' : a.n.k === 'lemn' ? 'chop' : 'rustle'); burst(a.n.x, a.n.y - 14, 3, 0xffffff, 80); } a.lk = k; } if (a.n) h.fd = d8(a.n.x - h.x, a.n.y - h.y, h.fd); if (a.t >= a.T) { const n = a.n; h.act = null; UI.act(0); if (a.home) goHome(); else doneNode(n); } }
  if (H !== h) return; // the zone changed under us
  if (h.roll > 0) f = 'ht' + Math.min(2, Math.floor((1 - h.roll / .36) * 3)); else if (h.spin > 0) f = 'hs' + Math.floor(GM.t * 20) % 4; else if (h.breath > 0) f = 'ha3'; else if (h.atk) f = (h.atk.b ? 'ha' : 'hb') + Math.min(5, Math.floor(h.atk.t / h.atk.T * 6)); else if (h.act && h.act.n) f = CRAFT[h.act.n.k] === 'min' ? 'ha' + Math.floor(h.act.t % .45 / .45 * 6) : 'hd1'; else if (m > .12) f = 'hw' + Math.floor(h.wt * 8 % 8 + 8) % 8; else f = 'hi' + Math.floor(GM.t * 7.5) % BREATH;
  setD(h.s, f, h.fd); const gh = h.ghost ? Math.sin(GM.t * 3) * 3 - 7 : 0; h.s.setPosition(h.x, h.y + gh).setDepth(h.y).setAlpha(h.ghost ? .62 : 1).setTint(h.ghost ? 0x8fdcff : h.hurt > 0 ? 0xff8a80 : h.slowT > 0 ? 0xa0c8ff : 0xffffff).setRotation(0); sz(h.s, 1);
  if (h.roll > 0 && R() < .8) { const fr = h.s.frame.name, x = h.x, y = h.y, fl = h.s.flipX; fx('dot', x, y, .26, (o, q) => setF(o.s, fr).setFlipX(fl).setTintFill(q < .35 ? 0xffb03a : 0xff3a4a).setAlpha(.55 * (1 - q)), y - 1); }
  h.sh.setPosition(h.x, h.y).setAlpha(h.ghost ? .3 : 1);
}

/* ---------- foe behaviour */
function updFoe(e, dt) {
  const d = dist(e, H), far = Math.abs(e.x - H.x) > 330 || Math.abs(e.y - H.y) > 620; e.mv = 0;
  if (far && !e.boss) { if (e.s) { drop(e.s); drop(e.sh); drop(e.b0); drop(e.b1); drop(e.gl); e.lab && e.lab.destroy(); e.s = e.sh = e.b0 = e.b1 = e.gl = e.lab = null; } if (e.st !== 'sleep' && d > 900) { e.st = 'sleep'; } return; }
  if (!e.s) { e.sh = spr('umbraf', e.x, e.y, FLOOR + 5); sz(e.sh, e.r / 13); e.s = spr(e.k + (e.v ? 'f' : '') + '_i0', e.x, e.y); if (e.elite) e.lab = new Label(eName(e), '#d8b45a', 'en-l').setPosition(e.x, e.y); }
  for (const k of ['cd', 'stun', 'slow', 'fl']) if (e[k] > 0) e[k] -= dt; if (e.burn > 0) { e.burn -= dt; e.bt = (e.bt || 0) - dt; if (e.bt <= 0) { e.bt = .5; hitFoe(e, .22, { dot: 1, quiet: 1 }); if (e.dead) return; } if (R() < .25) fx('foc' + ri(0, 2), e.x + rf(-8, 8), e.y - rf(0, 30), .3, (o, k) => sz(o.s.setAlpha(1 - k), .4), e.y + 2); }
  if (e.kx || e.ky) { move(e, e.kx * dt, e.ky * dt, 9); e.kx *= .86; e.ky *= .86; if (Math.abs(e.kx) + Math.abs(e.ky) < 6) e.kx = e.ky = 0; }
  let fr = null; e.t += dt;
  if (e.boss) fr = updBoss(e, dt, d);
  else if (e.stun > 0) { fr = '_i0'; if (R() < .1) fx('star4', e.x + rf(-10, 10), e.y - e.d.h, .4, (o, k) => sz(o.s.setTint(0xffe080).setAlpha(1 - k), .4), DEEP); }
  else if (e.st === 'sleep') { if (!H.ghost && !H.dead && d < 215 && !blockedLine(e.x, e.y, H.x, H.y)) wake(e); }
  else if (e.st === 'chase') {
    const D0 = e.d; if (H.dead) { } else if (e.prey) prey(e, dt); else if (d < D0.rg + 4 && e.cd <= 0 && !(d > 60 && blockedLine(e.x, e.y, H.x, H.y))) begin(e, d); else if (D0.keep && d < D0.keep) steer(e, e.sp * .75, dt, 1); else if (d > (D0.keep || D0.rg * .72)) steer(e, e.sp, dt);
  } else if (e.st === 'wind') { const T = e.d.wu; fr = '_a' + Math.min(2, Math.floor(e.t / T * 3)); if (e.t >= T) { e.st = 'act'; e.t = 0; act(e); } }
  else if (e.st === 'act') { fr = e.dash ? (e.t < e.dT * .6 ? '_a3' : '_a4') : e.t < .08 ? '_a3' : '_a4'; if (e.dash) { const hit = move(e, e.dash[0] * dt, e.dash[1] * dt, 9); if (!e.dh && d < e.r + 16) { e.dh = 1; hurtHero(e.dmg, e); } if (e.t > e.dT || hit) { e.dash = null; if (e.k === 'varcolac') { hazard({ x: e.x, y: e.y, r: 48, T: .3, dmg: e.dmg, foe: e }); } e.st = 'rec'; e.t = 0; } } else if (e.t > .16) { e.st = 'rec'; e.t = 0; } }
  else if (e.st === 'rec') { fr = e.t < .22 ? '_a5' : '_a6'; if (e.t > .42) { e.st = 'chase'; e.cd = e.d.cd * rf(.8, 1.3) * (e.mods.includes('iute') ? .7 : 1); } }
  if (e.dead || !e.s) return;
  // keep bodies apart
  if (!e.boss) for (const o of E) if (o !== e && !o.dead && o.s && !o.boss) { const x = e.x - o.x, y = e.y - o.y, q = x * x + y * y, w = (e.r + o.r) * .85; if (q < w * w && q > .01) { const L = Math.sqrt(q), p = (w - L) * .25; move(e, x / L * p, y / L * p, 8); } }
  if (e.mv) e.ph += dt * e.sp / 60; if (e.boss && fr) { const k = 1 - e.frt / (e.frT || 1); fr = fr === '_a0' ? '_a' + Math.min(2, Math.floor(k * 4)) : fr === '_a1' ? '_a' + (3 + Math.floor(GM.t * 6) % 2) : k < .5 ? '_a5' : '_a6'; } if (!fr) fr = e.mv ? '_w' + Math.floor(e.ph * 8) % 8 : '_i' + Math.floor(GM.t * 4 + e.x) % 4; if (fr.includes('N')) fr = '_i0';
  setD(e.s, e.k + (e.v ? 'f' : '') + fr, Math.abs(H.x - e.x) > 6 && e.st !== 'sleep' && !e.prey && !e.dash && !e.boss ? (H.x > e.x ? 0 : 4) : e.fd); const fl = ['moroi', 'iele'].includes(e.k) ? Math.sin(GM.t * 3 + e.ph * 9) * 3 - 5 : 0, sl = 1; e.s.setPosition(e.x + (e.st === 'wind' ? rf(-1, 1) : 0), e.y + fl).setDepth(e.y).setAlpha(e.k === 'moroi' ? .85 : 1).setVisible(!e.hidden); sz(e.s, e.sc, e.sc * sl); e.sh.setPosition(e.x, e.y).setVisible(!e.hidden);
  if (e.fl > 0 && !e.boss) e.s.setTintFill(0xffffff); else if (e.fl > 0) e.s.setTint(0xffa890); else e.s.setTint(e.slow > 0 ? 0x90c8ff : e.elite ? (e.mods.includes('ger') ? 0xb0dcff : e.mods.includes('venin') ? 0xc8f0a0 : 0xffd8a0) : 0xffffff);
  if (!e.boss && e.hp < e.mhp && e.k !== 'umbra') { const w = e.elite ? 46 : 28, y = e.y - e.d.h * e.sc - 6; if (!e.b0) { e.b0 = spr('px', 0, 0, DEEP + 2).setTint(0x180d1a); e.b1 = spr('px', 0, 0, DEEP + 3).setTint(e.elite ? 0xffb03a : 0xe0403a); } sz(e.b0.setPosition(e.x, y), (w + 3) / 7, 6 / 7); sz(e.b1.setPosition(e.x - w * (1 - e.hp / e.mhp) / 2, y), w * Math.max(0, e.hp / e.mhp) / 7, 3 / 7); }
  if (e.lab) e.lab.setPosition(e.x, e.y - e.d.h * e.sc - 11);
}
function begin(e, d) {
  e.st = 'wind'; e.t = 0; e.fd = d8(H.x - e.x, H.y - e.y); const a = Math.atan2(H.y - e.y, H.x - e.x), T = e.d.wu; e.a = a;
  if (e.d.at === 'swipe') hazard({ x: e.x + Math.cos(a) * 24 * e.sc, y: e.y + Math.sin(a) * 24 * e.sc, r: (e.k === 'umbra' ? 70 : 27) * e.sc, T, dmg: e.dmg, foe: e });
  if (e.d.at === 'dash') hazard({ kind: 'l', x: e.x, y: e.y, a, len: 150, w: 24, T, foe: e, soft: 1 }); if (e.d.at === 'leap') hazard({ kind: 'l', x: e.x, y: e.y, a, len: Math.min(190, d + 30), w: 34, T, foe: e, soft: 1 });
  if (e.d.at === 'slam') hazard({ x: e.x + Math.cos(a) * 44, y: e.y + Math.sin(a) * 44, r: 58 * e.sc, T, dmg: e.dmg, foe: e, big: 1 }); if (e.d.at === 'hora') hazard({ x: H.x, y: H.y, r: 50, T: 1.15, dmg: e.dmg, foe: e, col: 0x60e8a0, slow: 1.4 });
}
function act(e) {
  if (e.d.at === 'bolt') { const n = e.elite ? 3 : 1; for (let i = 0; i < n; i++) shoot(e.x, e.y - 30, Math.atan2(H.y - 20 - e.y + 30, H.x - e.x) + (i - (n - 1) / 2) * .3, 165, { f: 'bilaf', dmg: e.dmg, foe: e, slow: 0, home: .5 }); AU.p('ghost'); }
  if (e.d.at === 'dash') { e.dash = [Math.cos(e.a) * 390, Math.sin(e.a) * 390]; e.dT = .36; e.dh = 0; AU.p('growl'); } if (e.d.at === 'leap') { const v = 460; e.dash = [Math.cos(e.a) * v, Math.sin(e.a) * v]; e.dT = Math.min(.42, (dist(e, H) + 20) / v); e.dh = 0; AU.p('growl'); }
}
function updHaz(dt) {
  for (const h of HZ) {
    h.t += dt; const k = h.t / h.T; if (h.foe && h.foe.dead && h.foe.k !== 'muma' && h.col !== 0x7fd040) { h.done = 1; continue; } if (h.foe && h.foe.stun > 0) { h.done = 1; continue; }
    if (h.kind === 'rain') { h.nx -= dt; if (h.nx <= 0) { h.nx = .07; const a = R() * TAU, r = Math.sqrt(R()) * h.r, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r * KY; fx(h.ice ? 'gheata' : 'sageata', x, y - 200, .2, (o, q) => { o.s.setPosition(x + (1 - q) * 30, y - 200 * (1 - q)); if (!h.ice) o.s.setRotation(1.72); if (q > .9 && !o.b) { o.b = 1; burst(x, y, 2, h.ice ? 0xc0f0ff : 0xf0d8a0, 70); } }, DEEP); } h.tk = (h.tk || .2) - dt; if (h.tk <= 0) { h.tk = .3; AU.p(h.ice ? 'ice' : 'bowhit'); for (const e of E) if (!e.dead && e.s && dist(e, h) < h.r + e.r) hitFoe(e, .62, { sk: 1, slow: h.ice ? 1.2 : 0, quiet: 1 }); } if (k >= 1) h.done = 1; continue; }
    if (h.kind === 'c') flat(h.s2, h.r / 60 * Math.min(1, k)); else { const l = h.len * Math.min(1, k); sz(h.s2.setPosition(h.x + Math.cos(h.a) * l / 2, h.y + Math.sin(h.a) * l / 2), l / 8, h.w / 8); }
    if (k >= 1) { h.done = 1; if (h.soft) continue; let hit; if (h.kind === 'c') hit = dist(h, H) < h.r + 5; else { const dx = H.x - h.x, dy = H.y - h.y, u = dx * Math.cos(h.a) + dy * Math.sin(h.a), v = Math.abs(-dx * Math.sin(h.a) + dy * Math.cos(h.a)); hit = u > -8 && u < h.len && v < h.w / 2 + 6; }
      if (hit && hurtHero(h.dmg, h.foe)) { if (h.slow || h.foe.mods && h.foe.mods.includes('ger')) H.slowT = h.slow || 1.4; if (h.big) H.stun = .35; }
      if (h.kind === 'c') { ringFx(h.x, h.y, h.r, h.col, .3); if (h.big) { shake(5); AU.p('slam'); burst(h.x, h.y, 12, 0xb0a090, 150); } else AU.p('claw'); } if (h.root) { AU.p('root'); const n = h.kind === 'l' ? Math.floor(h.len / 34) : 3; for (let i = 0; i < n; i++) { const x = h.kind === 'l' ? h.x + Math.cos(h.a) * (i + .5) * 34 : h.x + rf(-.5, .5) * h.r, y = h.kind === 'l' ? h.y + Math.sin(h.a) * (i + .5) * 34 : h.y + rf(-.3, .5) * h.r; fx('radacina', x, y, .5, (o, q) => sz(o.s.setAlpha(q > .7 ? (1 - q) / .3 : 1), 1, Math.min(1, q * 7)), y); } } if (h.on) h.on(h); }
  }
  HZ = HZ.filter(h => { if (h.done) { drop(h.s); drop(h.s2); } return !h.done; });
}
function updProj(dt) {
  for (const p of P) { p.life -= dt; if (p.home && p.foe) { const a = Math.atan2(H.y - 20 - p.y, H.x - p.x), b = Math.atan2(p.vy, p.vx), d = Math.atan2(Math.sin(a - b), Math.cos(a - b)), v = Math.hypot(p.vx, p.vy), c = b + clamp(d, -p.home * dt, p.home * dt); p.vx = Math.cos(c) * v; p.vy = Math.sin(c) * v; } p.x += p.vx * dt; p.y += p.vy * dt; p.s.setPosition(p.x, p.y); if (!p.grow && R() < .5) gleam(p.x, p.y, p.fire ? 46 : 26, p.own ? 0xffb42e : p.f === 'ghinda' ? 0xff5a2e : 0x4a8aff, .22, .7); if (p.grow) sz(p.s, .6 + (.55 - p.life) * 1.6).setAlpha(Math.min(1, p.life * 5)); if (p.fire && R() < .8) burst(p.x, p.y, 1, 0xff9a3a, 60);
    if (p.life <= 0 || (cell(Z, p.x - 9, p.y + 13) === 1 && cell(Z, p.x + 9, p.y + 13) === 1 && cell(Z, p.x - 9, p.y + 31) === 1 && cell(Z, p.x + 9, p.y + 31) === 1)) { p.done = 1; continue; }
    if (p.own) { for (const e of E) if (!e.dead && e.s && !e.hidden && !p.hits.has(e) && Math.abs(e.x - p.x) < e.r + p.r && Math.abs(e.y - e.d.h * e.sc * .4 - p.y) < e.d.h * e.sc * .45 + p.r) { p.hits.add(e); hitFoe(e, p.mul, { sk: p.sk, burn: p.burn, kb: p.pierce ? 0 : 70, quiet: p.quiet }); if (p.pierce-- <= 0) { p.done = 1; break; } } }
    else if (Math.hypot(H.x - p.x, H.y - 22 - p.y) < p.r + 11) { if (hurtHero(p.dmg, p.foe)) { p.done = 1; burst(p.x, p.y, 6, 0x9fc8ff, 90); if (p.foe.mods && p.foe.mods.includes('ger')) H.slowT = 1.4; } } }
  P = P.filter(p => { if (p.done) drop(p.s); return !p.done; });
}

/* ---------- boss: Muma Padurii */
let sealed = 0;
function resetBoss(b) { unseal(); b.hp = b.mhp; b.st = 'sleep'; b.x = b.hx = Z.boss[0]; b.y = b.hy = Z.boss[1] - 110; b.hidden = 0; b.q = []; b.w = 0; b.rings = []; b.phase = 1; b.last = ''; b.fr = null; }
function seal() { if (sealed) return; sealed = 1; const W = Z.w; Z.sealc = []; for (const y of [24, 25]) for (let x = 2; x < W - 2; x++) { const i = y * W + x; if (Z.g[i] === 0) { Z.g[i] = 3; Z.sealc.push(i); if (y === 24) for (const o of [.2, .7]) prop(Z, 'radacina', (x + o) * C, (y + .7) * C, { tmp: 1 }); } } GM.pt = 0; shake(9); AU.p('root'); }
function unseal() { if (!sealed) return; sealed = 0; const z = forest; if (!z) return; for (const i of z.sealc || []) z.g[i] = 0; z.props = z.props.filter(p => { if (p.tmp) { drop(p.s); p.s = null; } return !p.tmp; }); }
function updBoss(b, dt, d) {
  if (b.st === 'sleep') { b.fd = 2; if (dist(H, { x: Z.boss[0], y: Z.boss[1] }) < Z.bossR - 30 && !H.dead) { b.st = 'fight'; b.w = 1.8; seal(); AU.zone('boss'); AU.p('scream'); UI.boss(b); UI.toast('Muma Pădurii', T('Ține în scorbură sufletul Faurului', 'She keeps the smith’s soul in her hollow')); } return null; }
  if (H.dead) return null; const pr = b.hp / b.mhp, ph = pr > .66 ? 1 : pr > .33 ? 2 : 3, fast = [1, 1, .9, .78][ph]; if (ph !== b.phase) { b.phase = ph; b.q = [{ t: 0, f: () => { AU.p('scream'); shake(9); ringWave(b, 0); if (ph === 3) UI.toast(T('Codrul urlă', 'The forest howls')); } }, { t: .9, f: () => ringWave(b, 0) }, { t: 1.6, f: () => summon(b, ph === 2 ? 2 : 3) }]; b.w = 3; }
  for (const r of b.rings) { r.r += r.v * dt; flat(r.s, r.r / 240).setAlpha(Math.min(1, (430 - r.r) / 90)); const q = dist(H, r); if (!r.h && Math.abs(q - r.r) < 11) { if (hurtHero(b.dmg * 1.05, b)) r.h = 1; } } b.rings = b.rings.filter(r => { if (r.r > 430) { drop(r.s); return false; } return true; });
  for (const q of b.q) q.t -= dt; const go = b.q.filter(q => q.t <= 0); b.q = b.q.filter(q => q.t > 0); go.forEach(q => q.f()); if (b.fr) { b.frt -= dt; if (b.frt <= 0) b.fr = null; }
  b.w -= dt; if (b.w > 0 || b.q.length) { if (!b.fr && !b.hidden && d > 90) steer(b, b.sp * (ph === 3 ? 1.35 : 1), dt); return b.fr; }
  const opts = d < 120 ? ['claw', 'claw', 'ring', 'seeds', 'burrow'] : ['roots', 'cage', 'seeds', 'burrow', 'ring']; if (E.filter(e => e.minion && !e.dead).length < 3) opts.push('summon'); let m; do m = pick(opts); while (m === b.last && R() < .85); b.last = m; b.fd = d8(H.x - b.x, H.y - b.y); const pose = (f, t) => { b.fr = f; b.frt = b.frT = t; }, a0 = Math.atan2(H.y - b.y, H.x - b.x), q = (t, f) => b.q.push({ t, f });
  if (m === 'claw') { const T0 = .8 * fast, n = ph + 0; for (let i = 0; i < n; i++) q(i * .62 * fast, () => { const a = Math.atan2(H.y - b.y, H.x - b.x); b.fd = d8(Math.cos(a), Math.sin(a)); hazard({ x: b.x + Math.cos(a) * 58, y: b.y + Math.sin(a) * 58, r: 74, T: T0, dmg: b.dmg * 1.1, foe: b, big: 1 }); pose('_a0', T0); q(T0, () => pose('_a2', .3)); }); b.w = 1.1 * fast + .5; }
  if (m === 'roots') { const n = [0, 3, 4, 6][ph]; pose('_a0', .9); for (let i = 0; i < n; i++) hazard({ kind: 'l', x: b.x, y: b.y, a: a0 + (i - (n - 1) / 2) * .42, len: 460, w: 36, T: 1 * fast, dmg: b.dmg, foe: b, root: 1, col: 0xc88a50 }); if (ph > 2) q(.75 * fast, () => { const a1 = Math.atan2(H.y - b.y, H.x - b.x); for (let i = 0; i < n - 1; i++) hazard({ kind: 'l', x: b.x, y: b.y, a: a1 + (i - (n - 2) / 2) * .42, len: 460, w: 36, T: 1 * fast, dmg: b.dmg, foe: b, root: 1, col: 0xc88a50 }); }); b.w = 1.9 * fast; }
  if (m === 'cage') { const n = [0, 5, 7, 9][ph]; pose('_a1', n * .26); for (let i = 0; i < n; i++) q(i * .27 * fast, () => hazard({ x: H.x + IN.x * 24, y: H.y + IN.y * 24, r: 40, T: .72 * fast, dmg: b.dmg * .85, foe: b, root: 1, col: 0xc88a50 })); b.w = 1.6 + n * .15; }
  if (m === 'seeds') { const n = 12 + ph * 3, w = ph + 1; for (let j = 0; j < w; j++) q(.35 + j * .5 * fast, () => { pose('_a1', .3); AU.p('spit'); const o = R() * TAU, gap = ri(0, n - 1); for (let i = 0; i < n; i++) if (i !== gap && i !== (gap + 1) % n) shoot(b.x, b.y - 30, o + i * TAU / n, 125 + ph * 14, { f: 'ghinda', dmg: b.dmg * .7, foe: b, life: 4, r: 8, spin: 1 }); }); b.w = 1.7; }
  if (m === 'ring') { pose('_a0', .6); for (let j = 0; j < (ph === 3 ? 3 : ph); j++) q(.6 + j * .8, () => { pose('_a2', .4); ringWave(b, 0); }); b.w = 1.5; }
  if (m === 'summon') { pose('_a1', .8); q(.4, () => summon(b, 1 + ph)); b.w = 1.6; }
  if (m === 'burrow') { AU.p('root'); burst(b.x, b.y, 22, 0x8a6a5a, 170); q(.15, () => { b.hidden = 1; }); q(.9 * fast, () => { b.x = H.x; b.y = H.y; hazard({ x: b.x, y: b.y, r: 92, T: .95 * fast, dmg: b.dmg * 1.45, foe: b, big: 1, root: 1, on: () => { b.hidden = 0; b.fl = .1; pose('_a2', .5); if (b.phase > 1) ringWave(b, 0); } }); }); q(2.1 * fast, () => { b.hidden = 0; }); b.w = 1.7; }
  if (b.w < 9) b.w *= fast; return b.fr;
}
function ringWave(b) { AU.p('slam'); shake(4); b.rings.push({ x: b.x, y: b.y, r: 20, v: 215, s: spr('val', b.x, b.y, FLOOR + 6).setTint(0xb48ad8) }); }
function summon(b, n) { AU.p('ghost'); for (let i = 0; i < n; i++) { const a = R() * TAU, x = b.x + Math.cos(a) * 100, y = b.y + Math.sin(a) * 90; if (cell(Z, x, y)) continue; const e = spawn('ciot', x, y, b.lv, { awake: 1, minion: 1 }); burst(x, y, 10, 0x8a6a5a, 110); e.cd = 1; } }
function bossDead(b) {
  S.wins++; S.maxTier = Math.max(S.maxTier, Math.min(9, (Z.tier || 1) + 1)); for (const r of b.rings) drop(r.s); b.rings = []; for (const e of E) if (e.minion && !e.dead) { e.hp = 0; killFoe(e); } for (const h of HZ) h.done = 1; for (const p of P) p.done = 1; unseal(); shake(14); UI.boss(null); AU.zone('codru'); GM.slow = 1.2;
  dropG(b.x, b.y, 120 + b.lv * 22); for (const [m, n] of [['argint', 3], ['colt', 3], ['esenta', 3], ['panza', 3], ['piele', 2]]) dropM(b.x, b.y, m, n);
  const add = (k, x, y) => { const n = nodeAt(Z, k, x, y); buildNodes(); return n; }; if (S.stage === 'hunt') { add('suflet', Z.boss[0], Z.boss[1] - 200); UI.toast(T('Muma Pădurii a căzut', 'Muma Pădurii has fallen'), T('Ceva cald strălucește lângă scorbură', 'Something warm glows by the hollow')); } else UI.toast(T('Muma Pădurii a căzut', 'Muma Pădurii has fallen'), T('La poartă s-a deschis o noapte mai grea', 'A harder night is open at the gate')); add('portal', Z.boss[0] + 90, Z.boss[1] - 190); save(); UI.obj();
}

/* ---------- prologue */
function startPrologue() {
  S.stage = 'prologue'; S.eq = {}; S.cls = ''; S.lvl = 1; bakeFoe(sc, 'umbra'); dressed(); const z = genVillage('burn'); enter(z); H.hp = ST.mhp; dir = { t: 0, armed: 0, kills: 0, next: 3, umbra: 0, over: 0 }; const n = nodeAt(z, 'par', 430 + 40, 1050, { r: 60 }); n.stick = 1; buildNodes();
  [[430, 760], [700, 640], [620, 850], [380, 620], [760, 820], [520, 560]].forEach(([x, y], i) => { const v = { k: 'vil', p: i % 2 ? 'q' : 'p', x, y, s: spr((i % 2 ? 'q' : 'p') + 'w0', x, y), a: R() * 6, hp: 1 }; N.push(v); const e = spawn(i === 3 ? 'varcolac' : 'strigoi', x + rf(-80, 80), y - 60, 1, { awake: 1 }); e.prey = v; e.pt = 2.5 + i * 2.1; });
  UI.obj(); UI.say(null, [T('Te trezești. Miroase a fum.', 'You wake. It smells of smoke.'), T('Cineva strigă numele tău, apoi nu mai strigă nimeni.', 'Someone screams your name, and then no one does.')]);
}
function prey(e, dt) { // villagers are run down one after another
  const v = e.prey; if (v.dead) { e.prey = null; if (!dir.armed) { const o = N.find(n => n.k === 'vil' && !n.dead); if (o) { e.prey = o; e.pt = 2; } else { e.st = 'sleep'; e.prey = null; e.cd = 1; } } return; }
  e.pt -= dt; const dx = v.x - e.x, dy = v.y - e.y, L = Math.hypot(dx, dy) || 1; e.fd = d8(dx, dy, e.fd); if (L > 26) { e.mv = 1; const s = (e.pt > 0 ? 66 : 150) * dt; move(e, dx / L * s, dy / L * s, 8); } else if (e.pt <= 0) { v.dead = 1; burst(v.x, v.y - 20, 12, 0xc02a3a, 120); AU.p('kill'); drop(v.s); v.s = spr('trup', v.x, v.y); v.s.setTint(0xc8a0a8); }
}
function updPeople(dt) {
  for (const n of N) { if (n.f) { const near = dist(n, H) < 220; setD(n.s, n.f + 'i' + Math.floor(GM.t * 6.5 + n.x) % BREATH, n.fd = near ? d8(H.x - n.x, H.y - n.y, n.fd) : 2).setPosition(n.x, n.y).setDepth(n.y); continue; } if (n.dead) continue; n.a += rf(-3, 3) * dt; const hx = Z.W / 2 - n.x, hy = 800 - n.y; if (Math.hypot(hx, hy) > 260) n.a = Math.atan2(hy, hx); if (move(n, Math.cos(n.a) * 74 * dt, Math.sin(n.a) * 74 * dt, 8)) n.a += 2; setD(n.s, n.p + 'w' + Math.floor(GM.t * 12) % 8, n.fd = d8(Math.cos(n.a), Math.sin(n.a), n.fd)).setPosition(n.x, n.y).setDepth(n.y); }
}
function updPrologue(dt) {
  if (dir.over || !dir.armed) { if (!dir.armed && dir.t > 60) for (const e of E) { e.prey = null; e.st = 'chase'; } dir.t += dt; return; } if (!dir.go) { dir.go = 1; dir.t = 0; for (const e of E) { e.prey = null; e.st = 'chase'; e.t = 0; } } dir.t += dt; dir.next -= dt;
  if (dir.next <= 0 && E.length < 9 && !dir.umbra) { dir.next = 2.6; const a = R() * TAU, x = clamp(H.x + Math.cos(a) * 240, 300, 820), y = clamp(H.y + Math.sin(a) * 260, 480, 1150); if (!cell(Z, x, y)) spawn('strigoi', x, y, 1, { awake: 1 }); }
  if (!dir.umbra && (dir.t > 24 || dir.kills > 6 || H.hp < 22)) { dir.umbra = 1; H.hp = Math.max(H.hp, 25); AU.p('scream'); shake(8); const x = H.x, y = clamp(H.y - 230, 420, 1100), e = spawn('umbra', x, y, 1, { awake: 1 }); e.sc = 1; e.cd = .6; ringFx(x, y, 160, 0x8a2ad0, .8); UI.toast(T('Ceva te-a văzut', 'Something has seen you')); }
}

/** one tick of the simulation, without drawing: tests can run it faster than real time */
function stepWorld(dt) {
  keysToInput(); GM.flowT = (GM.flowT || 0) - dt; if (GM.flowT <= 0) { GM.flowT = .28; flow(); reveal(); }
  const z0 = Z; updHero(dt); if (Z !== z0) return; for (const e of E.slice()) if (!e.dead && Z === z0) updFoe(e, dt); E = E.filter(e => !e.dead); updHaz(dt); updProj(dt); updPeople(dt); if (Z.id === 'prolog' && dir) updPrologue(dt); updDrops(dt);
  for (const o of F) { o.t += dt; const k = o.t / o.life; if (k >= 1) { o.done = 1; drop(o.s); } else if (o.up) o.up(o, k, dt); } F = F.filter(o => !o.done);
}

/* ---------- scene */
class Main extends Phaser.Scene {
  constructor() { super('main'); }
  create() {
    sc = this; this.chunks = {}; bakeStatic(this); const P1 = { sex: 'm', skin: 1, hair: 0, hairc: 1, beard: 2, g: { cap: { st: 1, c: 0 } } }, P2 = { sex: 'f', skin: 0, hair: 1, hairc: 0, g: { picioare: { st: 1, c: 1 } } }; const run = { i: 1, w: 8, a: 0 }, stand = { i: BREATH, w: 0, a: 0 }; bakeHero(this, P1, 'npc1', 'p', run); bakeHero(this, P2, 'npc2', 'q', run); bakeHero(this, SMITHL, 'npc3', 's', stand); bakeHero(this, DOCHL, 'npc4', 'b', stand); recalc(); bakeHero(this, look());
    this.lc = this.textures.createCanvas('light', 100, 230); this.lg = this.lc.getContext(); this.li = this.add.image(0, 0, 'light').setOrigin(0).setDepth(DEEP).setBlendMode(Phaser.BlendModes.MULTIPLY); this.lc.setFilter(0);
    this.stamp = {}; this.resize(); this.fog = []; for (let i = 0; i < 5; i++) this.fog.push({ x: R(), y: R(), s: spr('ceata', 0, 0, DEEP - 5).setAlpha(.0) }); this.fl = []; for (let i = 0; i < 22; i++) this.fl.push({ x: R() * 500, y: R() * 1000, p: R() * 9, leaf: i % 3 === 0, s: spr(i % 3 === 0 ? 'frunza' : 'dot', 0, 0, DEEP + 1).setVisible(false) }); UI.ready();
  }
  resize() { // one art pixel covers a whole number of screen pixels on phones; on coarse monitors a second canvas evens the pixels out
    const d = window.devicePixelRatio || 1, el = document.getElementById('stage'), w = el.clientWidth, h = el.clientHeight, W = w * d, ki = Math.max(1, Math.round(W / 370)), whole = ki > 1 && W / ki > 325 && W / ki < 450, k = whole ? ki : W / 370, cw = Math.ceil(W / k), ch = Math.ceil(h * d / k), c = this.game.canvas; this.scale.resize(cw, ch); GM.vw = cw; GM.vh = ch; GM.z = 1; c.style.width = cw * k / d + 'px'; c.style.height = ch * k / d + 'px'; this.cameras.main.setZoom(1).setSize(cw, ch).setRoundPixels(true); this.cameras.main.setBackgroundColor('#050608');
    if (!this.up) { this.up = document.createElement('canvas'); c.after(this.up); this.game.events.on('postrender', () => { if (this.up.hidden) return; const g = this.up.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, this.up.width, this.up.height); }); } this.up.hidden = whole; c.style.opacity = whole ? 1 : 0; if (!whole) { const m = Math.ceil(k) + 1; this.up.width = cw * m; this.up.height = ch * m; this.up.style.width = c.style.width; this.up.style.height = c.style.height; this.up.style.imageRendering = 'auto'; }
  }
  update(t, ms) {
    let dt = Math.min(.05, ms / 1000); if (!GM.on || !H) return; if (GM.slow > 0) { GM.slow -= dt; dt *= .35; } if (GM.pause) dt = 0; else { GM.t += dt; S.t += dt; }
    if (dt) stepWorld(dt);
    this.camera(dt); this.world(dt); this.light(); UI.tick();
  }
  camera(dt) { const k = 1 - Math.pow(.0008, dt); this.cx += (H.x + H.fx * 16 - this.cx) * k; this.cy += (H.y + GM.vh * .045 + H.fy * 16 - this.cy) * k; GM.shake *= Math.pow(.002, dt); const s = GM.shake; this.cameras.main.centerOn(this.cx + rf(-s, s), this.cy + rf(-s, s)); this.x0 = this.cx - GM.vw / 2; this.y0 = this.cy - GM.vh / 2; Label.draw(this.x0, this.y0); }
  world(dt) {
    const x0 = this.x0 - 30, y0 = this.y0 - 30, x1 = x0 + GM.vw + 60, y1 = y0 + GM.vh + 60, want = {}; for (let j = Math.floor(y0 / CH); j <= Math.floor(y1 / CH); j++) for (let i = Math.floor(x0 / CH); i <= Math.floor(x1 / CH); i++) want[i + ',' + j] = [i, j]; for (const k in this.chunks) if (!want[k]) freeChunk(k); let n = 0; for (const k in want) if (!this.chunks[k] && n < 2 || !this.chunks[k] && GM.t < .1) { n++; makeChunk(k, ...want[k]); } for (const k in want) if (!this.chunks[k]) makeChunk(k, ...want[k]);
    GM.pt = (GM.pt || 0) - 1; if (GM.pt <= 0) { GM.pt = 8; for (const p of Z.props) { const v = p.x > x0 - 170 && p.x < x1 + 170 && p.y > y0 - 10 && p.y < y1 + 420; if (v && !p.s) { p.s = sz(spr(p.f, p.x, p.y, p.low ? p.y - 30 : p.y), 1); if (p.scl) sz(p.s, p.scl); p.s.setFlipX(!!p.fl); } else if (!v && p.s) { drop(p.s); p.s = null; } } }
    for (const p of Z.props) if (p.s && (p.tall || p.f.startsWith('casa') || p.f === 'biserica' || p.f === 'forja' || p.f === 'coliba' || p.f === 'poarta' || p.f === 'scorbura')) { const w = p.tall ? 66 : 105, h = p.tall ? 190 : 185, hid = H.y < p.y - 6 && H.y > p.y - h && Math.abs(H.x - p.x) < w, a = hid ? .3 : 1; if (p.s.alpha !== a) p.s.setAlpha(p.s.alpha + (a - p.s.alpha) * .2); }
    for (const f of Z.flames) { setF(f.s, 'foc' + Math.floor(GM.t * 9 + f.x) % 3).setDepth(f.d); sz(f.s, f.k * (1 + .08 * Math.sin(GM.t * 11 + f.y))); if (f.blue) f.s.setTint(0x80c8ff); if (R() < .02 && !GM.pause) burst(f.x, f.y - 20, 1, 0xffb060, 50); }
    for (const n of Z.nodes) if (n.s) { if (n.k === 'suflet') n.s.setPosition(n.x, n.y + Math.sin(GM.t * 3) * 5); if (R() < .012 && !GM.pause && known(n.k) && ['argint', 'fier', 'arama', 'cufar', 'iarbafiarelor', 'par', 'ham0', 'ham2'].includes(n.k) && !n.open) fx('star4', n.x + rf(-16, 16), n.y - rf(4, 30), .6, (o, k) => sz(o.s.setAlpha(Math.sin(k * 3.14)).setRotation(k), .5), DEEP + 1); }
    if (S.stage === 'soul' && Z.id !== 'x') { const s = this.soul || (this.soul = spr('suflet', 0, 0)); s.setVisible(true).setPosition(H.x - H.dir * 26, H.y - 44 + Math.sin(GM.t * 3) * 5).setDepth(DEEP + 1); sz(s, .7); } else if (this.soul) this.soul.setVisible(false);
    for (const f of this.fog) { const w = GM.vw + 300, h = GM.vh + 200, x = ((f.x * 900 + GM.t * 9 - this.x0) % w + w) % w - 150, y = ((f.y * 1600 - this.y0) % h + h) % h - 100; sz(f.s.setPosition(this.x0 + x, this.y0 + y).setAlpha(Z.id === 'prolog' ? .5 : .34).setTint(Z.id === 'prolog' ? 0x6a3a3a : 0x9fb8e8).setDepth(DEEP - 5), 1.7); }
    for (const p of this.fl) { const w = GM.vw + 40, h = GM.vh + 40; if (p.leaf) { p.y += dt * 26; p.x += dt * 14 * Math.sin(GM.t + p.p); } else { p.x += Math.sin(GM.t * .7 + p.p) * dt * 14; p.y += Math.cos(GM.t * .5 + p.p * 2) * dt * 12 - (Z.id === 'codru' ? 0 : dt * 24); } const x = ((p.x - this.x0) % w + w) % w - 20, y = ((p.y - this.y0) % h + h) % h - 20; p.s.setVisible(true).setPosition(this.x0 + x, this.y0 + y).setRotation(p.leaf ? GM.t + p.p : 0).setTint(p.leaf ? 0xd8703a : Z.id === 'codru' ? 0xc8ff90 : 0xff9a50).setAlpha(p.leaf ? .8 : .35 + .6 * Math.max(0, Math.sin(GM.t * 1.6 + p.p * 3))); sz(p.s, p.leaf ? .7 : .34); }
  }
  light() { // coloured lights on a small canvas, multiplied over the world
    const L = this.lg, k = .25, w = Math.ceil(GM.vw * k) + 4, h = Math.ceil(GM.vh * k) + 4; if (this.lc.width !== w || this.lc.height !== h) { this.lc.setSize(w, h); this.li.setTexture('light'); this.li.frame.setSize(w, h); } const x0 = this.x0 - 8, y0 = this.y0 - 8; L.globalCompositeOperation = 'source-over'; const am = H.ghost ? 0x7488c0 : Z.amb; L.fillStyle = '#' + am.toString(16).padStart(6, '0'); L.fillRect(0, 0, w, h); L.globalCompositeOperation = 'lighter';
    const put = (x, y, r, c, a = 1) => { const X = (x - x0) * k, Y = (y - y0) * k, q = r * k; if (X < -q || Y < -q || X > w + q || Y > h + q) return; L.globalAlpha = a; L.drawImage(this.st(c), X - q, Y - q, q * 2, q * 2); };
    const fk = 1 + Math.sin(GM.t * 13) * .03 + Math.sin(GM.t * 7.3) * .03; put(H.x, H.y - 20, 250, H.ghost ? 0x6fb0e0 : 0x9a9468, .9); for (const l of Z.lights) put(l[0], l[1], l[2] * (l[4] ? fk : 1), l[3], l[4] ? .8 : .7); for (const n of Z.nodes) { if (n.gone) continue; if (n.k === 'troita') put(n.x, n.y - 30, n.on ? 170 : 60, 0xffb45a, .8); if (n.k === 'portal' || n.k === 'iesire') put(n.x, n.y - 40, 130, 0xff9a4a, .8); if (n.k === 'suflet') put(n.x, n.y, 150, 0x7fe8ff, .9); if (n.k === 'iarbafiarelor') put(n.x, n.y - 10, 60, 0x60e0ff, .7); if (n.k === 'ham2' || n.k === 'par') put(n.x, n.y - 10, 80, 0xe0e0ff, .7); }
    for (const p of P) put(p.x, p.y, 60, p.own ? (p.f === 'sageata' && !p.fire ? 0x403828 : 0xff8a3a) : p.f === 'ghinda' ? 0x805020 : 0x5a90ff, .7); for (const e of E) if (e.s && e.d.glow && !e.hidden) put(e.x, e.y - 30, e.boss ? 220 : 80, e.d.glow, .55); for (const d of D) if (d.lt) put(d.x, d.y, 90, d.lt, .6); if (S.stage === 'soul') put(H.x - H.dir * 26, H.y - 44, 110, 0x7fe8ff, .7); L.globalAlpha = 1;
    this.lc.refresh(); this.li.setPosition(x0, y0).setDisplaySize(w / k, h / k);
  }
  st(c) { let s = this.stamp[c]; if (s) return s; s = this.stamp[c] = cv(64, 64); const g = s.getContext('2d'), G = g.createRadialGradient(32, 32, 0, 32, 32, 32), h = '#' + c.toString(16).padStart(6, '0'); G.addColorStop(0, h); G.addColorStop(.4, h + '90'); G.addColorStop(1, h + '00'); g.fillStyle = G; g.fillRect(0, 0, 64, 64); return s; }
}
const SMITHL = { sex: 'm', skin: 1, hair: 3, hairc2: '#e2d8d2', beard: 2, bl: 7, g: { arma: { b: 'buzdugan', st: 1, c: 4 }, piept: { st: 1, c: 4 }, brau: { st: 2, c: 4 }, maini: { st: 1, c: 4 }, picioare: { st: 1, c: 4 }, picior2: { st: 2, c: 4 } } };
const DOCHL = { sex: 'f', skin: 1, hair: 1, hairc2: '#e8e0f0', eye: '#2affa0', g: { arma: { b: 'toiag', st: 1, c: 2 }, piept: { st: 1, c: 1 }, mantie: { st: 2, c: 1 }, picioare: { st: 1, c: 1 }, picior2: { st: 1, c: 1 } } };
const cpool = []; let cid = 0;
function makeChunk(k, i, j) { let q = cpool.pop(); if (!q) { const n = 'gr' + cid++, t = sc.textures.createCanvas(n, CH * CS, CH * CS); q = { t, im: sc.add.image(0, 0, n).setOrigin(0) }; } paintChunk(Z, i, j, q.t.getContext()); q.t.refresh(); q.im.setPosition(i * CH, j * CH).setDisplaySize(CH + .6, CH + .6).setDepth(-1e6).setVisible(true); sc.chunks[k] = q; }
function freeChunk(k) { const q = sc.chunks[k]; q.im.setVisible(false); cpool.push(q); delete sc.chunks[k]; }
function updDrops(dt) { for (const d of D) { d.t += dt; const q = dist(d, H); if (d.k !== 'item') { if (d.t > .35 && q < 95) { const v = 330 * dt; d.x += (H.x - d.x) / q * v; d.y += (H.y - d.y) / q * v; d.s.setPosition(d.x, d.y).setDepth(d.y); } if (q < 18) d.done = pickup(d); } else if (d.t > .6 && q < 30) d.done = pickup(d); if (d.done) { drop(d.s); drop(d.s2); d.lab && d.lab.destroy(); } } D = D.filter(d => !d.done); }
function keysToInput() { const k = IN.keys, x = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), y = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0); if (x || y) { const m = Math.hypot(x, y); IN.x = x / m; IN.y = y / m; IN.kb = 1; } else if (IN.kb) { IN.x = IN.y = 0; IN.kb = 0; } }
