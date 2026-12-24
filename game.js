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
  ST = { ...s, w, rng: c ? c.rng : 52, aps: (c ? c.as : 1.1) * was * (1 + s.as / 100), mhp: Math.round((c ? c.hp : 70) + (S.lvl - 1) * 11 + A.p * 5 + s.hp), sk: 1 + A.d * .03, cdr: Math.min(50, s.cdr), sp: 138 * (1 + Math.min(60, s.ms) / 100), dash: 1 + (s.dash || 0) };
  if (H) { H.hp = Math.min(H.hp, ST.mhp); H.mhp = ST.mhp; }
}
const dpsNow = () => ((ST.w[0] + ST.w[1]) / 2 * (1 + ST.dmg / 100) + ST.fire) * ST.aps * (1 + ST.crit / 100 * ST.cdmg / 100);
const look = () => ({ sex: S.sex, skin: S.skin, hair: S.hair, hairc: S.hairc, beard: S.beard, g: S.eq });
function dressed() { recalc(); if (sc) { bakeHero(sc, look()); if (H && H.s) setD(H.s, 'hi0', H.fd); if (typeof UI !== 'undefined') UI.face(); } save(); }
const potMax = () => 3 + (S.potUp || 0);

/** names stay crisp: they are page text laid over the coarse picture */
class Label { constructor(t, col, cls) { const e = this.e = document.createElement('div'); e.textContent = t; e.style.color = col; e.className = cls; document.getElementById('labs').append(e); Label.all.add(this); } setPosition(x, y) { this.x = x; this.y = y; return this; } destroy() { this.e.remove(); Label.all.delete(this); } }
Label.all = new Set(); Label.draw = (x0, y0) => { const k = GM.px, W = (GM.vw - 1) * k; for (const l of Label.all) { const w = l.w || (l.w = l.e.offsetWidth / 2), X = (l.x - x0) * k; l.e.style.transform = `translate(${Math.round(X > -60 && X < W + 60 && w * 2 < W ? clamp(X, w + 4, W - w - 4) : X)}px,${(l.y - y0) * k}px) translate(-50%,-100%)`; } };
/* ---------- sprites */
const pool = [];
function spr(f, x, y, d = y) { const q = FR[f], s = pool.pop() || sc.add.image(0, 0, q.t); return s.setTexture(q.t, f).setOrigin(q.ax, q.ay).setPosition(x, y).setDepth(d).setScale(1 / B).setAlpha(1).setRotation(0).clearTint().setBlendMode(0).setFlipX(false).setCrop().setVisible(true); }
const setF = (s, f) => { const q = FR[f]; if (!q) { console.error('no frame ' + f); return s; } if (s.frame.name !== f || s.texture.key !== q.t) s.setTexture(q.t, f).setOrigin(q.ax, q.ay); return s; };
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
const CALM = matchMedia('(prefers-reduced-motion:reduce)');
const shake = v => { if (S.shk && !CALM.matches) GM.shake = Math.max(GM.shake, v); if (v > 5 && navigator.vibrate) try { navigator.vibrate(18); } catch (e) { } };

/* ---------- zones */
/** something that happens a little later, unless the place has been left by then */
const later = (ms, f) => { const r = GM.run; setTimeout(() => { if (GM.run === r) f(); }, ms); };
function clearZone() {
  GM.run = (GM.run || 0) + 1; if (sc && sc.aimG) sc.aimG.clear();
  for (const L of [E, P, HZ, D, F, N]) for (const o of L) { drop(o.s); drop(o.s2); o.s = o.s2 = null; for (const k of ['sh', 'b0', 'b1', 'gl']) { drop(o[k]); o[k] = null; } if (o.hl) { o.hl.forEach(drop); o.hl = null; } if (o.rings) { for (const r of o.rings) drop(r.s); o.rings = []; } if (o.lab) { o.lab.destroy(); o.lab = null; } }
  if (Z) { for (const p of Z.props) { drop(p.s); p.s = null; } for (const n of Z.nodes) { drop(n.s); n.s = null; } for (const m of Z.marks) { m.lab && m.lab.destroy(); } Z.marks = []; for (const f of Z.flames || []) drop(f.s); Z.flames = []; for (const k in sc.chunks) freeChunk(k); if (Z === forest) { Z.E = E.filter(e => !e.minion); Z.D = D.filter(d => !d.done); } }
  clearLife(); GM.shk.clear(); E = []; P = []; HZ = []; D = []; F = []; N = []; GM.target = GM.goal = null;
}
function enter(z, at, ghost = 0) {
  UI.boss(null); clearZone(); Z = z; if (z.id === 'sat') S.brew = 0; const p = at || Z.spawn;
  const hp = H && !ghost ? H.hp : 1e9; recalc();
  if (H) { for (const k of ['s', 'sh', 'wB', 'wF', 'wG']) if (H[k]) drop(H[k]); dropDragon(H); }
  H = { x: p[0], y: p[1], hp: Math.min(ST.mhp, hp), mhp: ST.mhp, dir: 1, fd: 2, fx: 0, fy: -1, wt: .2, atk: null, cd: [0, 0], roll: 0, dn: ST.dash, inv: 1, stun: 0, slowT: 0, spin: 0, breath: 0, ps: 0, act: null, ghost, dead: 0, potT: 0 };
  H.sh = spr('umbraf', H.x, H.y, FLOOR + 5); H.s = spr('hi0', H.x, H.y);
  if (z.E) { E = z.E; D = z.D || []; for (const d of D) dropSprite(d); for (const e of E) { e.t = 0; if (e.st !== 'sleep') e.st = 'chase'; if (e.boss) resetBoss(e); } } else if (Z.id === 'codru') spawnPacks();
  if (Z.id === 'codru' && S.stage === 'hunt' && S.wins > 0 && !Z.nodes.some(n => n.k === 'suflet')) { const [a, b] = freeSpot(Z.spawn[0], Z.spawn[1] - 130); nodeAt(Z, 'suflet', a, b); } // the hag is dead but the soul was never picked up: it has found its own way to the gate
  Z.flames = []; for (const q of Z.props) if (q.fire) for (const [n, a, b] of FLAMES['casa' + q.f[4]]) Z.flames.push({ n, x: q.x + a, y: q.y + b, d: q.y + (b < -40 ? 1 : 2), sm: n === 'fol', pr: q });
  Z.chim = []; for (const q of Z.props) if (q.f === 'forja') { for (const [a, b] of [[45, -14], [56, -14], [50, -12]]) Z.flames.push({ n: 'foj', x: q.x + a, y: q.y + b, d: q.y + 1, pr: q }); Z.chim.push({ x: q.x + 50, y: q.y - 146, k: 1 }); } else if (q.f === 'coliba') Z.chim.push({ x: q.x + 39, y: q.y - 141, k: .7 });
  if (Z.hearth) Z.flames.push({ n: S.stage === 'ghost' ? 'fob' : 'fov', x: Z.hearth[0], y: Z.hearth[1] + (S.stage === 'ghost' ? 0 : 2), d: Z.hearth[1] + 3, hearth: 1 });
  for (const f of Z.flames) { f.ph = R() * 8; f.s = spr(f.n + '0', f.x, f.y, f.d); }
  if (Z.id === 'sat' && !ghost) { H.hp = ST.mhp; S.pot = potMax(); if (['hammer', 'craft'].includes(S.stage)) N.push({ k: 'smith', x: Z.forge[0] + 20, y: Z.forge[1] - 2, s: spr('si0', Z.forge[0] + 20, Z.forge[1] - 2), get f() { return S.stage === 'craft' ? 'S' : 's'; } }); }
  if (Z.dochia) N.push({ k: 'doch', x: Z.dochia[0], y: Z.dochia[1], s: spr('bi0', ...Z.dochia), f: 'b' });
  sc.cx = H.x; sc.cy = H.y; GM.flowT = 0; GM.fresh = 1.2; GM.lifeT = GM.wayT = 0; for (const n of N) if (n.f) solid(Z, 'npc', n.x, n.y); reveal(); buildNodes(); GM.on = 1; UI.zone(TT(Z.name)); GM.zk = ''; AU.zone(Z.id === 'prolog' ? 'burn' : Z.id === 'sat' ? (ghost ? 'ghost' : ['hammer', 'craft'].includes(S.stage) ? 'sat2' : 'sat') : 'codru'); save();
}
const NODE = { arama: 'arama', fier: 'fier', argint: 'argint', lemn: 'lemn', sunatoare: 'sunatoare', matraguna: 'matraguna', iarbafiarelor: 'iarbafiarelor', troita: 'troita', cufar: 'cufar', ham0: 'suflet', ham2: 'argint', iesire: 'portal', suflet: 'suflet', portal: 'portal', par: 'stick' };
function buildNodes() { for (const n of Z.nodes) if (!n.gone && !n.s) { n.s = spr(n.k === 'cufar' && n.open ? 'cufar2' : NODE[n.k], n.x, n.y); if (n.k === 'ham2') sz(n.s, 1.5); if (n.k === 'ham0') { drop(n.s); n.s = null; n.gone = 0; n.s = spr('nicovala', n.x, n.y); } } }
function reveal() { const cx = Math.floor(H.x / C), cy = Math.floor(H.y / C); for (let y = cy - 10; y <= cy + 9; y++) for (let x = cx - 7; x <= cx + 7; x++) if (x >= 0 && y >= 0 && x < Z.w && y < Z.h && (x - cx) ** 2 + ((y - cy) * .75) ** 2 < 50) Z.seen[y * Z.w + x] = 1; }

/* ---------- foes */
function spawn(k, x, y, lv, o = {}) {
  const d = FO[k], el = o.elite, tl = 1 + ((Z.tier || 1) - 1) * .15, e = { k, d, x, y, hx: x, hy: y, lv, v: k === 'strigoi' && R() < .45, st: o.awake ? 'chase' : 'sleep', t: 0, cd: rf(.2, 1.2), fd: ri(0, 7), ph: R(), stun: 0, slow: 0, burn: 0, kx: 0, ky: 0, sc: el ? 1.3 : 1, mods: [], ...o };
  e.mhp = d.hp * (1 + (lv - 1) * .2) * tl; e.dmg = d.dmg * (1 + (lv - 1) * .12) * tl; e.sp = d.sp;
  if (el) { const m = Object.keys(MODS); while (e.mods.length < (Z.tier > 1 ? 2 : 1) + (R() < .35 ? 1 : 0)) { const q = pick(m); if (!e.mods.includes(q)) e.mods.push(q); } e.mhp *= e.mods.includes('vanjos') ? 6 : 4; e.dmg *= 1.3; if (e.mods.includes('iute')) e.sp *= 1.35; }
  e.r = d.r * e.sc; e.hp = e.mhp; E.push(e); return e;
}
function spawnPacks() { for (const p of Z.packs) p.list.forEach((k, i) => { let x = p.x, y = p.y; for (let t = 0; t < 20; t++) { const a = R() * TAU, r = R() * p.r * C; x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r; if (fits(x, y)) break; [x, y] = freeSpot(p.x, p.y); } spawn(k, x, y, Z.lvl(y), { elite: p.elite && i === 0, ham: p.ham && i === 0, pack: p }); }); const b = spawn('muma', Z.boss[0], Z.boss[1] - 110, Z.lvl(Z.boss[1]), { boss: 1 }); b.r = 34; resetBoss(b); }
const elab = e => { if (e.lab) e.lab.destroy(); e.lab = new Label(eName(e), '#d8b45a', 'en-l').setPosition(e.x, e.y); };
function eName(e) { return (e.mods.length ? e.mods.map(m => TT(MODS[m])).join(', ') + ' · ' : '') + TT(e.d.n); }
function blockedLine(ax, ay, bx, by) { const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / 7); for (let i = 1; i < n; i++) { const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n; if (cell(Z, x, y) || tallAt(Z, x, y)) return true; } return false; }
/* every body is the same size to the walls: a foe squeezed in by a smaller one could never leave again */
const BODY = 9, wallAt = (x, y) => cell(Z, x - BODY, y - 4.5) || cell(Z, x + BODY, y - 4.5) || cell(Z, x - BODY, y + 3.6) || cell(Z, x + BODY, y + 3.6) || boxAt(Z, x, y), fits = (x, y) => !wallAt(x, y) && !roundAt(Z, x, y, .97);
function clearWay(ax, ay, bx, by) { const L = Math.hypot(bx - ax, by - ay), n = Math.ceil(L / 12); for (let i = 1; i < n; i++) if (!fits(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false; return true; }
/** the nearest place a body can stand; with near, only where the hero can be reached from */
function freeSpot(x, y, near) { const cx = Math.floor(x / C), cy = Math.floor(y / C), ok = (i, j) => i >= 0 && j >= 0 && i < Z.w && j < Z.h && !(navOf(Z)[j * Z.w + i] & 1) && (!near || GM.flow && GM.flow[j * Z.w + i] >= 0); if (fits(x, y) && ok(cx, cy)) return [x, y]; let b = null, bd = 1e9; for (let q = 0; q < 14 && !b; q++) for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== q || !ok(cx + i, cy + j)) continue; const X = (cx + i + .5) * C, Y = (cy + j + .5) * C, d = Math.hypot(X - x, Y - y); if (d < bd) { bd = d; b = [X, Y]; } } return b || [x, y]; }
/** walks along walls and round anything round; tells whether the way was barred */
function move(o, dx, dy) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 8)), sx = dx / n, sy = dy / n, X0 = o.x, Y0 = o.y; let hit = 0;
  for (let i = 0; i < n; i++) { const px = o.x, py = o.y; if (!wallAt(px + sx, py)) o.x += sx; else hit = 1; if (!wallAt(o.x, py + sy)) o.y += sy; else hit = 1;
    for (let t = 0; t < 3; t++) { const q = roundAt(Z, o.x, o.y); if (!q) break; const a = q.a + BW, b = q.b + BD; let u = (o.x - q.x) / a, v = (o.y - q.y) / b; const L = Math.hypot(u, v) || .01, ux = sx / a, uy = sy / b, cr = u * uy - v * ux; u /= L; v /= L; if (Math.abs(cr) < Math.hypot(ux, uy) * .12 && u * ux + v * uy < 0) { const e = .06 * (cr < 0 ? -1 : 1), w = u; u -= v * e; v += w * e; } o.x = q.x + u * a * 1.003; o.y = q.y + v * b * 1.003; }
    if (wallAt(o.x, o.y) || roundAt(Z, o.x, o.y, .99)) { if (fits(px, py)) { o.x = px; o.y = py; } hit = 1; } }
  const L2 = dx * dx + dy * dy; if (L2 > .01 && ((o.x - X0) * dx + (o.y - Y0) * dy) < L2 * .3) hit = 1; return hit;
}
function flow() { // breadth-first distances to the hero, so foes walk round trees
  const W = Z.w, nv = navOf(Z), q = [], d = GM.flow && GM.flow.length === Z.g.length ? GM.flow : (GM.flow = new Int16Array(Z.g.length)); d.fill(-1); const s = Math.floor(H.y / C) * W + Math.floor(H.x / C); d[s] = 0; q.push(s);
  for (const r of [1, 2]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const b = s + j * W + i; if (Math.max(Math.abs(i), Math.abs(j)) === r && b >= 0 && b < d.length && d[b] < 0 && !(nv[b] & 1) && clearWay(H.x, H.y, (b % W + .5) * C, (Math.floor(b / W) + .5) * C)) { d[b] = r; q.push(b); } } // a hero between two trunks is reached from wherever a body has room to come
  for (let i = 0; i < q.length; i++) { const a = q[i], v = d[a]; if (v > (Z.id === 'prolog' ? 60 : 22)) break; for (const b of [a - 1, a + 1, a - W, a + W]) if (b >= 0 && d[b] < 0 && navOk(nv, W, a, b)) { d[b] = v + 1; q.push(b); } }
}
function steer(e, sp, dt, away) {
  let dx = H.x - e.x, dy = H.y - e.y, L = Math.hypot(dx, dy) || 1; const s = sp * (e.slow > 0 ? .5 : 1) * dt;
  if (e.d.phase) { e.fd = d8(dx, dy, e.fd); e.mv = 1; e.x += dx / L * s; e.y += dy / L * s; return; } // a shadow has no body to stop
  if (away) { dx = -dx; dy = -dy; }
  else if (!clearWay(e.x, e.y, H.x, H.y) && GM.flow) { // follow the distances, cutting corners where the whole body fits
    const W = Z.w; let cx = Math.floor(e.x / C), cy = Math.floor(e.y / C), v = GM.flow[cy * W + cx], b = null; if (v < 0) v = 999;
    for (let k = 0; k < 5; k++) { let n = null, nv = v; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const c0 = cy * W + cx, c1 = c0 + j * W + i, q = GM.flow[c1]; if (q >= 0 && q < nv && (v === 999 || navOk(navOf(Z), W, c0, c1) || q === 0)) { nv = q; n = [cx + i, cy + j]; } } if (!n || k && !clearWay(e.x, e.y, (n[0] + .5) * C, (n[1] + .5) * C)) break; b = n; [cx, cy] = n; v = nv; }
    if (b) { dx = (b[0] + .5) * C - e.x; dy = (b[1] + .5) * C - e.y; } else if (v === 999 && (sealed || L > 520)) return; }
  L = Math.hypot(dx, dy) || 1; e.fd = d8(dx, dy, e.fd); e.mv = 1; if (e.free > 0) { const c = .2, k = e.side || 1, a = dx * c - dy * k, b = dy * c + dx * k; move(e, a / L * s, b / L * s); } else move(e, dx / L * s, dy / L * s);
}
/** no foe may walk on the spot: one caught in a wall is drawn out, one that gets nowhere is let through */
function unstick(e, dt, d) {
  if (e.free > 0) { e.free -= dt; return; } if (e.d.phase) return; // stuck: a few steps to one side, next time to the other
  if (!fits(e.x, e.y)) { const [x, y] = freeSpot(e.x, e.y), L = Math.hypot(x - e.x, y - e.y) || 1, s = Math.min(L, 200 * dt); e.x += (x - e.x) / L * s; e.y += (y - e.y) / L * s; return; }
  if (e.st !== 'chase' || !e.mv || d < 70) { e.jt = 0; e.jx = e.x; e.jy = e.y; return; } e.jt = (e.jt || 0) + dt; if (e.jt > .7) { if (Math.hypot(e.x - e.jx, e.y - e.jy) < 9) { e.free = .45; e.side = -(e.side || 1); } e.jt = 0; e.jx = e.x; e.jy = e.y; }
}
function wake(e) { if (e.st !== 'sleep' || e.boss) return; for (const o of E) if (o === e || (o.st === 'sleep' && !o.boss && (o.pack && o.pack === e.pack || dist(o, e) < 110))) { o.st = 'chase'; o.t = 0; o.goal = null; o.ges = 0; if (Z.id === 'codru') { o.alert = rf(.22, .5); if (o.s) { fx('n!', o.x, o.y - o.d.h * o.sc - 12, .6, (q, k) => sz(q.s.setPosition(o.x, o.y - o.d.h * o.sc - 12 - Math.sin(Math.min(1, k * 3) * 1.57) * 7).setTint(0xffc23a).setAlpha(k > .7 ? (1 - k) / .3 : 1), 1.5), DEEP + 6); } } } if (e.s && Z.id === 'codru') AU.p('alert', e); if (e.s) AU.p(VOICE[e.k] || 'moan', e); }
/* telegraphs: a filled shape that hurts when full. c circle, l line */
function hazard(o) { const h = { t: 0, col: 0xff5040, kind: 'c', r: 40, T: .8, ...o }; if (h.kind === 'c') { h.s = flat(spr('zona', h.x, h.y, FLOOR + 2), h.r / 60).setTint(h.col); h.s2 = sz(spr('disc', h.x, h.y, FLOOR + 3), .01).setTint(h.col).setAlpha(.42); } else { h.s = spr('px', h.x + Math.cos(h.a) * h.len / 2, h.y + Math.sin(h.a) * h.len / 2, FLOOR + 2).setTint(h.col).setAlpha(.26).setRotation(h.a); sz(h.s, h.len / 8, h.w / 8); h.s2 = spr('px', h.x, h.y, FLOOR + 3).setTint(h.col).setAlpha(.42).setRotation(h.a); } HZ.push(h); return h; }
function shoot(x, y, a, v, o) { const p = { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 8, life: 2.2, hits: new Set(), pierce: 0, ...o }; { const q = tallAt(Z, x, y + 22 + (p.lift || 0)); p.skip = q && (q.x - x) * p.vx / q.a ** 2 + (q.y - y - 22 - (p.lift || 0)) * p.vy / q.b ** 2 > 0 ? null : q; } p.s = spr(p.f, x, y, DEEP + 1).setRotation(p.spin ? 0 : a); if (p.sc) sz(p.s, p.sc); P.push(p); return p; }

function hurtHero(v, src, o = {}) {
  if (H.dead || H.ghost || GM.god || (H.inv > 0 && !o.dot) || (H.roll > 0 && !o.dot)) return false;
  const d = Math.max(1, Math.round(v * (S.cls && CLS[S.cls].tough || 1) * (o.dot ? 1 : 1 - Math.min(.7, ST.arm / (ST.arm + 60 + (src && src.lv || 1) * 8))) * (o.dot ? 1 : rf(.9, 1.1)))); H.hp -= d; H.hurt = .18; if (!o.dot) { H.inv = Z.id === 'prolog' ? .1 : .28; if (H.act) { H.act = null; UI.act(0); } }
  num(H.x, H.y - 72, d, 0xff6a5a, 1.05); if (!o.dot) { shake(clamp(d / ST.mhp * 26, Z.id === 'prolog' ? 1.2 : 2, 10)); AU.p('hurt'); burst(H.x, H.y - 24, 5, 0xd8303a, 90); }
  if (H.hp <= 0) die(src); return true;
}
function die() {
  H.hp = 0; H.dead = .001; H.spin = H.breath = 0; H.cast = null; horaOff(H); dropDragon(H); if (sc && sc.aimG) sc.aimG.clear(); GM.target = GM.goal = null; AU.p('death'); if (!$('panel').hidden) UI.close();
  if (Z.id === 'prolog') { if (dir) dir.over = 1; AU.heat(0); AU.zone('hush'); GM.slow = 1.1; shake(9); later(1500, () => UI.story([T('Nu știi să te bați. N-ai știut niciodată.', 'You do not know how to fight. You never did.'), T('Ultimul lucru pe care îl vezi e satul tău, arzând.', 'The last thing you see is your village, burning.')], () => { S.stage = 'ghost'; S.eq = {}; S.body = [Math.round(H.x), Math.round(H.y), H.s.flipX ? 1 : 0]; dressed(); wakeDead(); })); return; }
  AU.zone('hush'); S.deaths++; const lost = Math.floor(S.gold * .1); S.gold -= lost; const sb = E.find(e => e.boss); if (sb) unseal();
  later(1100, () => UI.death(lost, () => { enter(genVillage('hub')); UI.obj(); }));
}
/** the second chapter opens on the hero's own corpse; a tap draws the spirit out of it, and the corpse stays */
function wakeDead() {
  const z = genVillage('hub'), was = Z, b = S.body || [...z.spawn, 0]; Z = z; const p = freeSpot(b[0], b[1]); Z = was; prop(z, 'hd6', p[0], p[1], { fl: b[2], tint: 0xa8a0b4 }); z.lights.push([p[0], p[1] - 8, 90, 0x6f8fb0]);
  enter(z, p, 1); H.lying = 1; H.rise = 1; UI.obj(); talkStep(0);
  UI.tap(T('Atinge ecranul', 'Tap the screen'), () => { H.lying = 0; H.fd = 2; AU.p('soul'); ringFx(H.x, H.y, 70, 0x8fdcff, .9); burst(H.x, H.y - 6, 16, 0x9fe4ff, 70, 'dot', 1.2); later(1300, () => UI.say(null, () => [T('Nu simți frigul. Nu simți nimic. La picioarele tale e trupul tău.', 'You do not feel the cold. You feel nothing. At your feet lies your own body.'), T('Tăciunii din mijlocul satului încă pâlpâie.', 'The embers in the middle of the village still flicker.')])); });
}
function hitFoe(e, mul, o = {}) {
  if (e.dead || e.hidden || e.boss && e.st === 'sleep') return; const cr = R() * 100 < ST.crit, b = rf(ST.w[0], ST.w[1]) * (1 + ST.dmg / 100) * mul * (o.sk ? ST.sk : 1) + (o.dot ? 0 : ST.fire * (o.sk ? .6 : 1)); let v = Math.max(1, Math.round(b * (cr ? 1 + ST.cdmg / 100 : 1))); if (e.k === 'umbra') v = 0;
  wake(e); e.hp -= v; if (!o.quiet || GM.t - (e.ft || -9) > .35) { e.fl = o.quiet ? .05 : .1; e.ft = GM.t; lit(e, cr); } if (!o.dot && !o.quiet && GM.t - (GM.gt ?? -9) > .03) { GM.gt = GM.t; gleam(e.x, e.y - e.d.h * .45, cr ? 40 : 24, S.cls === 'solomonar' ? 0x7ac8ff : 0xffc23a, .16, .6); } if (o.quiet || !cr && !e.boss && GM.crowd > 4 && v < e.hp) { e.na = (e.na || 0) + v; if (e.nt == null) e.nt = GM.t; if (e.hp <= 0) tally(e); } else { e.lane = ((e.lane ?? ri(0, 2)) + 1) % 3; num(e.x + (e.lane - 1) * 15, e.y - e.d.h * e.sc - 8 - (e.lane & 1) * 7, v + (e.na || 0), cr ? 0xffc83a : 0xd8d4c8, cr ? 1.35 : .95); e.na = 0; e.nt = null; } if (!o.quiet) AU.p(cr ? 'crit' : 'hit'); if (e.hp > 0 && !(e.vt > GM.t) && R() < (e.boss ? .3 : .55)) { e.vt = GM.t + rf(.7, 1.4); AU.p('d_' + e.k, e); }
  burst(e.x, e.y - e.d.h * .4, cr ? 7 : 3, e.k === 'ciot' || e.boss ? 0xb08050 : 0xc03a4a, 110); if (o.stun && !e.boss) { e.stun = o.stun; e.st = 'chase'; } if (o.slow) e.slow = o.slow; if (o.burn) e.burn = o.burn;
  if (o.kb && !e.boss && e.k !== 'capcaun') { const a = Math.atan2(e.y - H.y, e.x - H.x); e.kx = Math.cos(a) * o.kb; e.ky = Math.sin(a) * o.kb; }
  if (e.mods.includes('spini') && R() < .3) shoot(e.x, e.y - 24, Math.atan2(H.y - e.y, H.x - e.x) + rf(-.5, .5), 130, { f: 'bilaf', dmg: e.dmg * .6, foe: e, life: 2.4 });
  if (e.hp <= 0) killFoe(e);
}
/** a blow lights a foe up for a moment, without wiping out what he looks like */
const lit = (e, cr) => { if (!e.s || !cr && GM.crowd > 7 && R() < .5) return; fx(e.s.frame.name, e.x, e.y, cr ? .13 : .09, (o, k) => { if (!e.s) return o.s.setAlpha(0); setF(o.s, e.s.frame.name).setPosition(e.s.x, e.s.y).setFlipX(e.s.flipX).setScale(e.s.scaleX, e.s.scaleY).setTintFill(0xffc890).setBlendMode(1).setAlpha(e.sk > 0 ? 0 : (cr ? .6 : .42) * (1 - k * .7)); }, e.y + .5); };
const tally = e => { if (e.na) num(e.x + rf(-6, 6), e.y - e.d.h * e.sc - 8, e.na, 0xe8c890, 1.1); e.na = 0; e.nt = null; };
function killFoe(e) {
  e.dead = 1; S.kills++; if (H.hp > 0 && ST.leech) H.hp = Math.min(ST.mhp, H.hp + ST.leech); H.potC = (H.potC || 0) + (e.elite ? 5 : 1); if (H.potC >= 14 && S.pot < potMax()) { H.potC = 0; S.pot++; }
  const c = e.d.glow || 0x8a5a9a; burst(e.x, e.y - 24, e.boss ? 40 : 10, c, e.boss ? 260 : 130, 'dot', .7); fx('suflet', e.x, e.y - 14, .9, (o, k) => sz(o.s.setPosition(e.x, e.y - 14 - k * 46).setAlpha((1 - k) * .55), .5 + k * .2), DEEP); AU.p(e.boss ? 'bossdie' : 'kill'); if (!e.boss) AU.p('m_' + e.k, e);
  if (e.s) { const b = e.k + (e.v ? 'f' : '') + '_d', f = setF(spr('dot', e.x, e.y), b + 0).setFlipX(e.s.flipX), sc0 = e.sc, kx = (e.kx || 0) * .12, life = e.boss ? 6 : 5; sz(f, sc0); F.push({ s: f, x: e.x, y: e.y, t: 0, life, up: (o, k) => { const t = k * life, i = Math.min(4, Math.floor(t / (e.boss ? .22 : .085))); setF(o.s, b + i).setPosition(e.x + kx * Math.min(1, t * 4), e.y).setDepth(i > 3 ? FLOOR + 7 : e.y).setAlpha(Math.min(1, (life - t) / 1.2)); if (t < .05) o.s.setTintFill(0xe8c89a); else o.s.setTint(i > 3 ? 0x9a94a0 : 0xffffff); } }); }
  if (e.hl) { e.hl.forEach(drop); e.hl = null; } drop(e.s); drop(e.sh); drop(e.b0); drop(e.b1); drop(e.gl); e.lab && e.lab.destroy(); e.s = e.sh = e.b0 = e.b1 = e.gl = e.lab = null; if (Z.id === 'prolog') { dir && dir.kills++; return; }
  gainXp(Math.round(e.d.xp * (1 + (e.lv - 1) * .12) * (e.elite ? 5 : 1)));
  if (e.mods.includes('venin')) hazard({ x: e.x, y: e.y, r: 62, T: .9, dmg: e.dmg * 1.2, foe: e, col: 0x7fd040 });
  if (e.boss) return bossDead(e); if (e.k === 'ciot' && e.minion) return;
  if (e.elite || R() < DROP.gold) dropG(e.x, e.y, Math.round(rf(4, 9) * (1 + e.lv * .25) * (e.elite ? 4 : 1))); if (e.d.mat && (e.elite || R() < (e.k === 'lup' && !S.know.herb && (S.mat.piele || 0) < 3 ? .4 : DROP.mat * (1 + ST.luck / 100)))) dropM(e.x, e.y, e.d.mat, e.elite ? 2 : 1); if (e.ham) dropHam(1, e.x, e.y);
}
function gainXp(v) { S.xp += v; while (S.xp >= need(S.lvl)) { S.xp -= need(S.lvl); S.lvl++; S.pts += 3; recalc(); H.hp = ST.mhp; ringFx(H.x, H.y - 10, 120, 0xffd860, .8); burst(H.x, H.y - 30, 24, 0xffe08a, 190, 'star4', .9); AU.p('level'); { const L = new Label(T('Nivelul ', 'Level ') + S.lvl, '#ffdc78', 'lv-l').setPosition(H.x, H.y - 82); setTimeout(() => L.destroy(), 1800); } UI.skills(); UI.grew(); } }

/* ---------- loot */
function dropSprite(d) {
  if (d.k === 'gold') d.s = spr('ban', d.x, d.y); else if (d.k === 'mat') d.s = spr('m_' + d.m, d.x, d.y); else { d.s = spr('sac', d.x, d.y); const c = d.q ? '#7ff0ff' : RAR[d.it.r].c, n = Phaser.Display.Color.HexStringToColor(c).color; d.s.setTint(d.it && d.it.r ? mixInt(n) : 0xffffff); if (d.q || d.it.r > 1) { d.s2 = spr('raza', d.x, d.y - 4, d.y - 1).setTint(n).setBlendMode(1).setAlpha(.8); sz(d.s2, d.q || d.it.r > 2 ? 1.3 : .9); d.lt = n; }
    d.lab = new Label(d.q ? TT(HAM[d.q - 1]) : itName(d.it), c, 'it-l').setPosition(d.x, d.y - 32); d.lab.d = d; }
}
const mixInt = n => { const f = v => Math.round(v + (255 - v) * .35); return f(n >> 16) << 16 | f(n >> 8 & 255) << 8 | f(n & 255); };
function dropAt(o) { for (let i = 0; i < 12; i++) { const a = R() * TAU, r = rf(14, 46), x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r; if (fits(x, y)) { o.x = x; o.y = y; break; } } o.t = 0; dropSprite(o); D.push(o); }
const dropG = (x, y, v) => dropAt({ k: 'gold', x, y, v }), dropM = (x, y, m, n = 1) => { for (let i = 0; i < n; i++) dropAt({ k: 'mat', x, y, m }); }, dropI = (x, y, it) => { dropAt({ k: 'item', x, y, it }); AU.p(it.r > 1 ? 'rare' : 'drop'); }, dropHam = (i, x, y) => { dropAt({ k: 'item', q: i + 1, x, y }); AU.p('rare'); };
function pickup(d) {
  if (d.k === 'gold') { S.gold += d.v; UI.got('gold', d.v); AU.p('coin'); } else if (d.k === 'mat') addMat(d.m, 1); else if (d.q) return gotHam(d.q - 1), true;
  else { if (S.bag.length >= 32) { if (!d.full) { d.full = 1; UI.toast(T('Traista e plină', 'Your bag is full'), T('Destramă ce nu porți', 'Salvage what you do not wear')); } return false; } S.bag.push(d.it); d.it.nw = 1; UI.gotItem(d.it); AU.p('pick'); } return true;
}
function addMat(m, n) { S.mat[m] = (S.mat[m] || 0) + n; UI.got(m, n); AU.p('pick'); UI.obj(); }
function gotHam(i) { S.ham[i] = 1; save(); UI.toast(TT(HAM[i]), S.ham.filter(Boolean).length + ' / 3'); AU.p('level'); UI.obj(); if (S.ham.every(Boolean)) UI.say(null, [T('Ai toate bucățile. Du ciocanul acasă, la Toma.', 'You have every piece. Take the hammer home to Toma.')]); }
/** what a piece is worth taken apart: gold, which component, how many */
const worth = it => [Math.round((4 + it.lv * 2) * (1 + it.r * 1.4)), it.slot === 'arma' ? 'lemn' : it.st > 1 ? 'fier' : 'piele', 1 + (it.r > 1 ? it.r : 0)];
function salvage(it) { const [g, m, n] = worth(it); S.gold += g; S.mat[m] = (S.mat[m] || 0) + n; return [g, m, n]; }

/* ---------- interaction */
const known = k => !CRAFT[k] || S.know[CRAFT[k]];
const learn = k => { S.know[k] = 1; save(); AU.p('level'); if (H) { ringFx(H.x, H.y, 110, 0x7affc0, .8); burst(H.x, H.y - 30, 24, 0xaaffd8, 190, 'star4', .9); } UI.toast(k === 'min' ? T('Ai învățat minatul și pădurăritul', 'You have learned mining and woodcutting') : T('Ai învățat ierburile', 'You have learned herbs'), k === 'min' ? T('Acum poți sparge minereu și tăia lemn', 'You can now mine ore and cut wood') : T('Acum poți culege plante', 'You can now gather plants')); UI.obj(); };
/** everything a hand can be put to, each with its place, reach and name */
function things() {
  const L = [], c = (x, y, r, o) => L.push({ ...o, x, y, r });
  for (const n of Z.nodes) if (!n.gone && !(n.k === 'cufar' && n.open)) { if (H.ghost) continue; if (!known(n.k)) { if (!E.some(e => e.s && e.st !== 'sleep' && dist(e, H) < 260)) c(n.x, n.y, n.r, { n, lock: CRAFT[n.k], l: n.k === 'lemn' ? T('Nu știi să tai lemne', 'You have not learned woodcutting') : CRAFT[n.k] === 'min' ? T('Nu știi să sapi', 'You have not learned mining') : T('Nu cunoști ierburile', 'You do not know herbs') }); continue; } c(n.x, n.y, n.r, { n, l: { troita: n.on ? T('Închină-te', 'Pray') : T('Aprinde candela', 'Light the candle'), cufar: T('Deschide', 'Open'), iesire: T('Spre sat', 'To the village'), portal: T('Spre sat', 'To the village'), suflet: T('Ia sufletul', 'Take the soul'), par: T('Ia parul', 'Take the stick'), ham0: T('Ia capul ciocanului', 'Take the hammer head'), ham2: T('Sparge stânca', 'Break the rock') }[n.k] || (n.k === 'lemn' ? T('Taie lemne', 'Cut wood') : CRAFT[n.k] === 'min' ? T('Sapă ', 'Mine ') + TT(MATS[n.k]).toLowerCase() : T('Culege ', 'Pick ') + TT(MATS[n.k]).toLowerCase()), i: n.k }); }
  if (Z.dochia) c(...Z.dochia, 80, { l: T('Vorbește cu Baba Dochia', 'Talk to Old Dochia'), f: 'doch' });
  if (Z.id === 'sat') { c(Z.hearth[0], Z.hearth[1], 95, { l: H.ghost ? T('Apropie-te de foc', 'Approach the fire') : T('Vatra', 'Hearth'), f: 'hearth' }); if (!H.ghost) { if (S.stage === 'soul') c(Z.forge[0], Z.forge[1], 110, { l: T('Întoarce sufletul', 'Return the soul'), f: 'soul' }); if (['hammer', 'craft'].includes(S.stage)) c(Z.forge[0], Z.forge[1], 95, { l: T('Vorbește cu Toma', 'Talk to Toma'), f: 'smith' }); c(Z.W / 2, 215, 90, { l: T('Ieși pe poartă', 'Leave by the gate'), f: 'gate' }); } } return L;
}
/** the nearest one in reach; or the one asked for, if it is in reach */
function nearNode(id) { if (H.dead) return null; let b = null, bd = 1e9; for (const q of things()) { if (id && (q.n || q.f) !== id) continue; const d = Math.hypot(H.x - q.x, H.y - q.y); if (d < q.r && d < bd) { bd = d; b = q; } } return b; }
function interact() {
  const q = GM.near && nearNode(GM.near.n || GM.near.f); if (!q || H.act || GM.pause) return; AU.p(q.lock ? 'uno' : 'tap'); if (q.f === 'doch') return talkDochia();
  if (q.lock) return UI.toast(T('Nu te-a învățat nimeni', 'No one has taught you'), q.n.k === 'lemn' ? T('Toma Faurul te poate învăța să tai lemne', 'Toma the smith can teach you to cut wood') : q.lock === 'min' ? T('Toma Faurul te poate învăța să sapi minereu', 'Toma the smith can teach you to mine ore') : T('Baba Dochia, la marginea codrului, știe ierburile', 'Old Dochia, at the edge of the forest, knows the herbs'));
  if (q.f === 'hearth') return H.ghost ? meetGod() : UI.hearth(); if (q.f === 'gate') return UI.gate();
  if (q.f === 'soul') return returnSoul(); if (q.f === 'smith') { if (S.stage === 'hammer' && S.ham.every(Boolean)) { UI.say(SMITH, TALK.smith2.map(TT), () => { S.stage = 'craft'; save(); UI.obj(); UI.forge(); }); return; } if (S.stage === 'hammer') return UI.say(SMITH, [TT(TALK.smith1[2])]); return UI.forge(); }
  const n = q.n; if (n.k === 'iesire' || n.k === 'portal') return goHome(); const T0 = { lemn: 1.2, arama: 1.3, fier: 1.5, argint: 1.8, ham2: 2.2, troita: .8, cufar: .5, suflet: .6, par: .3, ham0: .6 }[n.k] || .7; H.act = { n, t: 0, T: T0 };
}
function talkDochia() {
  if (S.know.herb) return UI.say(DOCHIA, [TT(pick(TALK.doch3))]); const have = S.mat.piele || 0, met = S.seen.doch, L = met ? [] : TALK.doch1.map(TT); S.seen.doch = 1;
  if (have >= 3) return UI.say(DOCHIA, L.concat(TALK.doch2.map(TT)), () => { S.mat.piele -= 3; learn('herb'); }); UI.say(DOCHIA, met ? [T('Trei piei de lup. Ai adus ', 'Three wolf hides. You have brought ') + have + '.'] : L, () => { save(); UI.obj(); });
}
function doneNode(n) {
  if (n.gone || n.open) return;
  const k = n.k; if (k === 'troita') { for (const m of Z.nodes) m.last = 0; n.on = n.last = 1; S.pot = potMax(); H.hp = ST.mhp; ringFx(n.x, n.y - 40, 90, 0xffd870, .7); AU.p('level'); UI.toast(T('Troița te ocrotește', 'The cross watches over you'), T('Viață și apă vie pline. De aici pornești data viitoare.', 'Life and living water restored. You will start here next time.')); return; }
  if (k === 'cufar') { n.open = 1; setF(n.s, 'cufar2'); const lv = Z.lvl(n.y); burst(n.x, n.y - 20, 14, 0xffd860, 130, 'star4'); const first = !S.seen.chest; S.seen.chest = 1; for (let i = 0, c = first || R() < .5 ? 2 : 1; i < c; i++) dropI(n.x, n.y + 14, first && !i ? mkItem('arma', lv + 2, 2) : mkItem(pick(Object.keys(SLOTS)), lv, Math.max(first ? 1 : 0, rollRar(ST.luck, .9)))); // the first chest always holds a good weapon
  dropG(n.x, n.y, ri(10, 22) + lv * 4); return; }
  n.gone = 1; Z.nav = null; drop(n.s); n.s = null; if (k === 'suflet') { S.stage = 'soul'; save(); UI.obj(); AU.p('level'); burst(n.x, n.y, 20, 0x8ff0ff, 160); UI.say(GOD, TALK.god3.map(TT)); return; }
  if (k === 'par') { S.eq.arma = { id: 1, slot: 'arma', b: 'par', st: 0, c: 4, r: 0, lv: 1, af: [], up: 0, d: [1, 2], as: 1 }; dressed(); dir.armed = 1; AU.p('pick'); UI.obj(); return; } if (k === 'ham0') return gotHam(0); if (k === 'ham2') { burst(n.x, n.y - 14, 18, 0xdfeaf6, 170); dropHam(2, n.x, n.y); return; }
  const c = k === 'iarbafiarelor' ? 1 : k === 'argint' ? ri(1, 2) : ri(1, 3) + (R() * 100 < ST.luck ? 1 : 0); addMat(k, c); burst(n.x, n.y - 14, 10, 0xffffff, 100); gainXp(3 + Z.lvl(n.y));
}
function goHome() { if (sealed) return UI.toast(T('Rădăcinile au închis drumul', 'Roots have closed the way')); H.act = null; UI.act(0); UI.fade(() => { enter(genVillage('hub')); UI.obj(); if (S.stage === 'hunt' && !S.seen.home) S.seen.home = 1; }); }
function recall() { if (Z.id !== 'codru' || H.dead || H.act) return; if (sealed) return UI.toast(T('Rădăcinile au închis drumul', 'Roots have closed the way')); H.act = { home: 1, t: 0, T: 2.2 }; AU.p('soul'); }
function goForest(tier, fresh) { S.tier = tier; UI.fade(() => { let at = null; if (fresh || !forest || forest.tier !== tier || forest.hammer !== (S.stage === 'hammer' ? 1 : 0)) forest = genForest(tier, S.stage === 'hammer' ? 1 : 0); else { const n = forest.nodes.find(n => n.last); if (n) at = [n.x + 4, n.y + 34]; if (at && cell(forest, ...at)) at = [n.x, n.y + 6]; } enter(forest, at); UI.obj(); }); }
function meetGod() { UI.say(GOD, TALK.god1.map(TT), () => UI.classes(c => { S.cls = c; S.stage = 'hunt'; S.eq = { arma: Object.assign(mkItem('arma', 1, 0, { b: CLS[c].w[0], st: 1 }), { c: 4 }) }; dressed(); UI.flash(); AU.p('level'); enter(genVillage('hub')); UI.skills(); UI.obj(); later(700, () => UI.say(GOD, () => TALK.god2.map(TT))); })); }
function returnSoul() { UI.flash(); AU.p('level'); S.stage = 'hammer'; S.know.min = 1; S.ham = [0, 0, 0]; forest = null; save(); enter(genVillage('hub'), [Z.forge[0] - 20, Z.forge[1] + 40]); burst(Z.forge[0], Z.forge[1] - 30, 34, 0x8ff0ff, 200, 'star4', 1); UI.obj(); later(600, () => UI.say(SMITH, () => TALK.smith1.map(TT), () => learn('min'))); }

/* ---------- hero */
function aimFor(rng) { let b = null, bd = rng; const g = GM.target; if (g && !g.dead && g.s && !g.hidden && dist(g, H) - g.r < rng && (rng < 90 || !blockedLine(H.x, H.y, g.x, g.y))) return g; for (const e of E) { if (e.dead || !e.s || e.hidden || e.boss && e.st === 'sleep') continue; const d = dist(e, H) - e.r; if (d < bd && (rng < 90 || !blockedLine(H.x, H.y, e.x, e.y))) { bd = d; b = e; } } return b; }
// for powers: a foe in the open first, else the nearest one in sight behind a corner, so the cast never ignores somebody standing close
function aimSkill() { let b = aimFor(280), bd = 190; if (!b) for (const e of E) if (!e.dead && e.s && !e.hidden && !e.prey && !(e.boss && e.st === 'sleep')) { const d = dist(e, H) - e.r; if (d < bd) { bd = d; b = e; } } return b; }
function attack() {
  const t = aimFor(ST.rng + (S.cls && S.cls !== 'voinic' ? 0 : 8)); if (!IN.atk && (!t || !S.auto && t !== GM.target)) return; if (t) { const a = Math.atan2(t.y - H.y, t.x - H.x); H.ax = Math.cos(a); H.ay = Math.sin(a); } else { H.ax = H.fx; H.ay = H.fy; }
  H.cmb = !H.cmb; H.atk = { t: 0, T: Math.min(.5, .92 / ST.aps), hit: 0, e: t, b: H.cmb }; H.acd = 1 / ST.aps; H.dir = H.ax >= 0 ? 1 : -1; H.fd = d8(H.ax, H.ay);
}
function strike() {
  const a = Math.atan2(H.ay, H.ax), t = H.atk.e; if (S.cls === 'arcas') { AU.p('bow'); gleam(H.x + H.ax * 22, H.y - 34 + H.ay * 16, 26, 0xffd89a, .12, .8); shoot(H.x + H.ax * 14, H.y - 26 + H.ay * 10, t ? Math.atan2(t.y - 20 - (H.y - 26), t.x - H.x) : a, 470, { f: 'sageata', own: 1, mul: 1, life: .62, r: 10 }); return; }
  if (S.cls === 'solomonar') { AU.p('zap'); zap(t, 1, 3); return; }
  AU.p('swing'); const sw = H.dir * (H.atk.b ? 1 : -1), hx = H.x + H.ax * 4, hy = H.y - 30 + H.ay * 6; fx('sl0', hx, hy, .2, (o, k) => sz(setF(o.s, 'sl' + Math.min(4, Math.floor(k * 5))).setRotation(a), 1, sw), DEEP + 1);
  for (const e of E) if (!e.dead && e.s) { const d = dist(e, H); if (d < ST.rng + e.r + 14 && (d < 26 || Math.cos(Math.atan2(e.y - H.y, e.x - H.x) - a) > .25)) { hitFoe(e, 1, { kb: Z.id === 'prolog' ? 55 : 130 }); if (Z.id !== 'prolog') H.hp = Math.min(ST.mhp, H.hp + 1 + S.lvl * .15); } }
}
/** lightning: a line that keeps breaking in two, redrawn several times before it dies, with forks */
const BOLT = []; const bolt = (x0, y0, x1, y1, col = 0x6ab8ff, life = .22, w = 2) => { if (BOLT.length < 40) BOLT.push({ a: [x0, y0, x1, y1], col, life, w, t: 0, s: ri(1, 1e6) }); };
function drawBolts(dt) {
  const G = sc.bolts; if (!BOLT.length) { if (G.used) { G.clear(); G.used = 0; } return; } G.clear(); G.used = 1; const mid = [Math.floor(sc.cx), Math.floor(sc.cy)];
  for (const b of BOLT) {
    b.t += dt; if (b.t >= b.life) continue; const k = b.t / b.life, r = rng(b.s + Math.floor(b.t / .045) * 77), al = k < .55 ? 1 : (1 - k) / .45, L = [], split = (x0, y0, x1, y1, n, m, th) => { const l = Math.hypot(x1 - x0, y1 - y0); if (l < 9 || !n) { L.push([x0, y0, x1, y1, th]); return; } const q = (r() - .5) * m * l, mx = (x0 + x1) / 2 - (y1 - y0) / l * q, my = (y0 + y1) / 2 + (x1 - x0) / l * q; split(x0, y0, mx, my, n - 1, m, th); split(mx, my, x1, y1, n - 1, m, th); if (th > 1 && l > 34 && r() < .55) { const a = Math.atan2(y1 - y0, x1 - x0) + (r() < .5 ? -1 : 1) * (.5 + r() * .5), z = l * (.3 + r() * .35); split(mx, my, mx + Math.cos(a) * z, my + Math.sin(a) * z, 2, m, 1); } };
    split(...b.a, 5, .42, b.w); const run = (f) => { for (const [x0, y0, x1, y1, th] of L) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i < n; i++) f(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), th); } };
    G.fillStyle(b.col, .34 * al); run((x, y, th) => th > 1 && G.fillRect(x - 2, y - 1, 5, 3)); G.fillStyle(b.col, al); run((x, y, th) => G.fillRect(x - (th > 1 ? 1 : 0), y, th > 1 ? 3 : 1, th > 1 ? 2 : 1)); G.fillStyle(0xf4fcff, al); run((x, y, th) => th > 1 && G.fillRect(x, y, 1, 1));
  }
  for (let i = BOLT.length; i--;) if (BOLT[i].t >= BOLT[i].life) BOLT.splice(i, 1);
}
/** where it strikes: a small torn star */
const spark = (x, y, col = 0x9fd8ff, z = 1) => fx('scan0', x, y, .2, (o, k) => sz(setF(o.s, 'scan' + Math.min(4, Math.floor(k * 5))).setTint(col), z), DEEP + 3);
function zap(t, mul, jumps, o = {}) { const x = H.x + H.dir * 14, y = H.y - 52; if (!t || t.dead) { bolt(x, y, H.x + H.ax * 120, H.y - 20 + H.ay * 120); return; } let a = { x, y: y + 24 }, seen = new Set(), c = t; for (let i = 0; i < jumps && c; i++) { bolt(a.x, a.y - 24, c.x, c.y - 24, 0x5aa8ff, .24, i ? 1.5 : 2); spark(c.x, c.y - 26); seen.add(c); hitFoe(c, mul * Math.pow(.7, i), o); a = c; c = E.filter(e => !e.dead && e.s && !seen.has(e) && dist(e, a) < 105).sort((p, q) => dist(p, a) - dist(q, a))[0]; } }
function skill(i) {
  if (!H || H.dead || H.ghost || GM.pause || !S.cls || H.roll > 0 || H.cast || H.stun > 0) return; const s = CLS[S.cls].sk[i]; if (s.lv > S.lvl || H.cd[i] > 0) return; H.cd[i] = s.cd * (1 - ST.cdr / 100); const t = aimSkill(); let a = Math.atan2(H.fy, H.fx); if (t) a = Math.atan2(t.y - H.y, t.x - H.x); if (!(H.spin > 0)) { H.dir = Math.cos(a) >= 0 ? 1 : -1; H.fd = d8(Math.cos(a), Math.sin(a)); } const tx = t ? t.x : H.x + Math.cos(a) * 130, ty = t ? t.y : H.y + Math.sin(a) * 130; H.act = null; UI.act(0);
  if (s.i === 'hora') { H.spin = HORA; H.spt = 0; H.atk = null; for (let i = 0; i < 5; i++) dust(H.x + rf(-16, 16), H.y + rf(-3, 5)); return; } H.atk = null; H.cast = { i: s.i, d: CAST[s.i], t: 0, a, x: tx, y: ty, n: i };
}
function dodge() { if (!H || H.dead || GM.pause || !(H.dn >= 1) || H.stun > 0) return; const m = Math.hypot(IN.x, IN.y); if (m > .15) { H.fx = IN.x / m; H.fy = IN.y / m; } if (!(H.spin > 0)) H.fd = d8(H.fx, H.fy); H.roll = DASH; H.gp = { x: H.x, y: H.y }; if (H.cast && !H.cast.hit) H.cd[H.cast.n] = 0; H.cast = null; H.dn--; H.atk = null; H.act = null; UI.act(0); AU.p('roll'); puff(H.x - H.fx * 6, H.y, 7, 90, 0xb0a4a0, 6); }
function drink() { if (!H || H.dead || H.ghost || GM.pause || !S.cls || S.pot < 1 || H.potT > 0 || H.hp >= ST.mhp) return; S.pot--; H.potT = 1; H.heal = .8; AU.p('drink'); }

function updHero(dt) {
  const h = H; if (h.dn < ST.dash) h.dn = Math.min(ST.dash, h.dn + dt); for (const k of ['inv', 'hurt', 'acd', 'potT', 'slowT', 'stun']) if (h[k] > 0) h[k] -= dt; for (let i = 0; i < 2; i++) if (h.cd[i] > 0) h.cd[i] -= dt;
  if (h.dead) { h.dead += dt; setD(h.s, 'hd' + Math.min(6, Math.floor(h.dead / .085)), h.fd).setTint(h.dead < .12 ? 0xff8a80 : 0xb8b0c0); return; }
  if (!h.ghost && Z.id !== 'prolog') h.hp = Math.min(ST.mhp, h.hp + ST.regen * dt); if (h.heal > 0) { h.heal -= dt; h.hp = Math.min(ST.mhp, h.hp + ST.mhp * .5 * dt / .8); if (R() < .4) burst(h.x, h.y - 26, 1, 0x7fffc0, 60, 'star4'); }
  let mx = IN.x, my = IN.y; if (mx || my) GM.goal = null; else if (GM.goal && !(h.roll > 0) && !h.cast) [mx, my] = goalDir(dt); if (H !== h || GM.pause) return; let m = Math.hypot(mx, my); if (m > 1) { mx /= m; my /= m; m = 1; } if (h.stun > 0) mx = my = m = 0; let f; const was = [h.x, h.y];
  { const k = Math.min(1, dt * (m > .12 ? 13 : 22)); h.vx = (h.vx || 0) + (mx - (h.vx || 0)) * k; h.vy = (h.vy || 0) + (my - (h.vy || 0)) * k; if (h.roll > 0 || h.stun > 0) { h.vx = mx; h.vy = my; } mx = h.vx; my = h.vy; m = Math.hypot(mx, my); } // a body has weight: it gathers pace and settles
  if (h.stun > 0) { if (h.cast && !h.cast.hit) { h.cd[h.cast.n] = 0; h.cast = null; } if (h.atk && !h.atk.hit) h.atk = null; }
  const cf = castStep(h, dt); if (H !== h || h.dead) return; if (h.kx || h.ky) { move(h, h.kx * dt, h.ky * dt, 9); h.kx *= .84; h.ky *= .84; if (Math.abs(h.kx) + Math.abs(h.ky) < 6) h.kx = h.ky = 0; }
  if (h.spin > 0) { h.spin -= dt; h.spt -= dt; if (h.spt <= 0 && h.spin > .01) { h.spt += .24; AU.p('swing'); const hit = E.filter(e => !e.dead && !e.hidden && e.s && !(e.boss && e.st === 'sleep') && dist(e, h) < 78 + e.r); horaHit(h, hit); for (const e of hit) hitFoe(e, .75, { sk: 1, kb: 60, quiet: 1 }); } } // the dance goes on through a dash
  if (h.breath > 0) { h.bt -= Math.min(dt, h.breath); h.breath -= dt; const t = aimFor(220); if (t) { const w = Math.atan2(t.y - h.y, t.x - h.x); let d = Math.atan2(Math.sin(w - h.ba), Math.cos(w - h.ba)); h.ba += clamp(d, -2.4 * dt, 2.4 * dt); } if (!(h.roll > 0)) h.fd = d8(Math.cos(h.ba), Math.sin(h.ba)); for (let i = 0; h.bt <= 0 && i < 8; i++) { h.bt += .055; const a = h.ba + rf(-.28, .28); const [fx0, fy0] = maw(h); if (R() < .3) gleam(fx0, fy0, 34, 0xff9a3a, .14, .5); if (blockedLine(h.x, h.y, h.x + Math.cos(h.ba) * 50, h.y + Math.sin(h.ba) * 30)) continue; shoot(fx0, fy0, a, rf(230, 350), { f: 'sufl0', d0: rf(-.06, .1), own: 1, mul: .34, sk: 1, life: .55, r: 18, pierce: 3, burn: 2, spin: 1, grow: 1, quiet: 1, lift: Math.max(0, h.y - 22 + Math.sin(h.ba) * 30 - fy0), sink: 70 }); } }
  if (h.roll > 0) dashStep(h, dt);
  else {
    if (m > .12) { h.fx = mx / m; h.fy = my / m; if (!h.atk && !h.cast && !(h.spin > 0) && !(h.breath > 0)) { if (Math.abs(mx) > .12) h.dir = mx > 0 ? 1 : -1; h.fd = d8(mx, my, h.fd); } if (h.act && h.act.t > .08) { h.act = null; UI.act(0); } const v = ST.sp * (h.atk ? .55 : h.spin > 0 ? .85 : h.breath > 0 ? .4 : h.cast ? h.cast.d.mv : 1) * (h.slowT > 0 ? .6 : 1) * (h.ghost ? .85 : 1) * (h.grab || 1); move(h, mx * v * dt, my * v * dt, 9); const st0 = Math.floor((h.wt || 0) * 2); h.wt = (h.wt || 0) + dt * v * m / PACE; if (Math.floor(h.wt * 2) !== st0 && !h.ghost) AU.p('step'); }
    else h.wt = .2;
    const can = !h.ghost && !h.act && S.eq.arma && h.stun <= 0 && !(h.spin > 0) && !(h.breath > 0) && !h.cast; if (can && !h.atk && !(h.acd > 0) && (S.auto || IN.atk || GM.target)) attack();
  }
  if (h.atk) { const a = h.atk; a.t += dt; if (!a.hit && a.t > a.T * .55) { a.hit = 1; strike(); } if (a.t >= a.T) h.atk = null; }
  if (h.act) { const a = h.act; a.t += dt; UI.act(a.t / a.T); if (a.n && !['troita', 'cufar', 'suflet', 'par', 'ham0'].includes(a.n.k)) { const k = a.t % .45 / .45; if (k < (a.lk || 1)) { AU.p(['arama', 'fier', 'argint', 'ham2'].includes(a.n.k) ? 'mine' : a.n.k === 'lemn' ? 'chop' : 'rustle'); burst(a.n.x, a.n.y - 14, 3, 0xffffff, 80); } a.lk = k; } if (a.n) h.fd = d8(a.n.x - h.x, a.n.y - h.y, h.fd); if (a.t >= a.T) { const n = a.n; h.act = null; UI.act(0); if (a.home) goHome(); else doneNode(n); } }
  if (H !== h) return; // the zone changed under us
  if (h.spin > 0) f = 'hs' + spinF(h); else if (h.roll > 0) f = 'ht' + Math.min(5, Math.floor((1 - h.roll / DASH) * 6)); else if (cf) f = cf; else if (h.breath > 0) f = 'ha3'; else if (h.atk) { const k = Math.min(5, Math.floor(h.atk.t / h.atk.T * 6)); f = m > .12 ? 'hr' + (h.atk.b || S.cls === 'arcas' || S.cls === 'solomonar' ? 'a' : 'b') + k + Math.floor(h.wt * 8) % 8 : (h.atk.b ? 'ha' : 'hb') + k; } else if (h.act && h.act.n) f = CRAFT[h.act.n.k] === 'min' ? 'ha' + Math.floor(h.act.t % .45 / .45 * 6) : 'hk0'; else if (m > .12) f = 'hw' + Math.floor(h.wt * WALK) % WALK; else f = 'hi' + Math.floor(GM.t * 7.5) % BREATH;
  setD(h.s, viewed(f, f[1] === 'r' ? d8(h.fx, h.fy) : h.fd), h.fd); const gh = h.ghost ? Math.sin(GM.t * 3) * 3 - 7 : 0; h.s.setPosition(h.x, h.y + gh).setDepth(h.y + (Z.id === 'prolog' ? 14 : h.ghost ? 6 : 0)).setTint(h.ghost ? 0x8fdcff : h.hurt > 0 ? 0xff8a80 : h.slowT > 0 ? 0xa0c8ff : 0xffffff).setRotation(0); sz(h.s, 1); h.mvd = h.x !== was[0] || h.y !== was[1]; ghostly(h, gh); if (h.roll > 0) { if (!(h.spin > 0)) dashDress(h); horaDress(h); if (h.dr) dragon(h); } else castDress(h); drawAim(h, dt); if (h.atk) { const u = h.atk.t / h.atk.T, bow = S.cls === 'arcas', p = u < .4 ? -u / .4 * 2.5 : u < .62 ? (u - .4) / .22 * 8 - 2.5 : 5.5 * (1 - (u - .62) / .38), q = bow ? (u > .55 && u < .8 ? -3 : 0) : S.cls === 'solomonar' ? p * .4 : p; h.s.x += Math.round((h.ax || 0) * q); h.s.y += Math.round((h.ay || 0) * q * .7); if (S.cls === 'solomonar' && u > .1 && u < .55 && R() < .5) crackle(h.x + h.dir * 6, h.y - 74, 8 + u * 14, 0x6ab8ff); }
}

const idleF = e => '_i' + Math.floor(GM.t * 6 + (e.sd || (e.sd = 1 + R() * 9))) % 8;
/* ---------- foe behaviour */
function updFoe(e, dt) {
  const d = dist(e, H), far = Math.abs(e.x - H.x) > (e.st === 'sleep' ? 330 : 620) || Math.abs(e.y - H.y) > 620; e.mv = 0;
  if (far && !e.boss && Z.id !== 'prolog') { if (e.s) { drop(e.s); drop(e.sh); drop(e.b0); drop(e.b1); drop(e.gl); e.lab && e.lab.destroy(); e.s = e.sh = e.b0 = e.b1 = e.gl = e.lab = null; } if (e.st !== 'sleep' && d > 900) { e.st = 'sleep'; e.hx = e.x; e.hy = e.y; } return; }
  if (!e.s) { e.sh = spr('umbraf', e.x, e.y, FLOOR + 5); sz(e.sh, e.r / 13); e.s = spr(e.k + (e.v ? 'f' : '') + '_i0', e.x, e.y); if (e.elite) elab(e); }
  for (const k of ['cd', 'stun', 'slow', 'fl']) if (e[k] > 0) e[k] -= dt; if (e.burn > 0) { e.burn -= dt; e.bt = (e.bt || 0) - dt; if (e.bt <= 0) { e.bt = .5; hitFoe(e, .22, { dot: 1, quiet: 1 }); if (e.dead) return; } if (R() < .25) { const n = ri(0, 7), x = rf(-8, 8), y = rf(4, 26); fx('foc' + n, e.x + x, e.y - y, .34, (o, k) => setF(o.s, 'foc' + (n + Math.floor(k * 5)) % 8).setPosition(e.x + x, e.y - y).setAlpha(k > .6 ? (1 - k) / .4 : 1), e.y + 2); } }
  if (e.kx || e.ky) { move(e, e.kx * dt, e.ky * dt, 9); e.kx *= .86; e.ky *= .86; if (Math.abs(e.kx) + Math.abs(e.ky) < 6) e.kx = e.ky = 0; }
  if (e.na && GM.t - e.nt > .4) tally(e); let fr = null; e.t += dt; const X0 = e.x, Y0 = e.y;
  if (e.rise > 0) { e.rise -= dt; fr = '_i0'; if (R() < .3) burst(e.x + rf(-10, 10), e.y, 1, 0x6a4a3a, 90); }
  else if (e.boss) fr = updBoss(e, dt, d);
  else if (e.stun > 0) { fr = '_i0'; if (R() < .1) fx('star4', e.x + rf(-10, 10), e.y - e.d.h, .4, (o, k) => sz(o.s.setTint(0xffe080).setAlpha(1 - k), .4), DEEP); }
  else if (e.st === 'sleep') { if (!H.ghost && !H.dead && d < 215 && !blockedLine(e.x, e.y, H.x, H.y)) wake(e); else fr = idleFoe(e, dt); }
  else if (e.alert > 0) { e.alert -= dt; fr = '_i' + Math.floor(Math.max(0, e.alert) * 14) % 2 * 2; e.fd = H.x > e.x ? 0 : 4; }
  else if (e.st === 'chase') {
    const D0 = e.d; if (H.dead) { } else if (e.prey) prey(e, dt); else if (d < D0.rg + 4 && e.cd <= 0 && (D0.phase || (D0.at === 'dash' || D0.at === 'leap' ? clearWay(e.x, e.y, H.x, H.y) : d <= 60 || !blockedLine(e.x, e.y, H.x, H.y)))) begin(e, d); else if (D0.keep && d < D0.keep) steer(e, e.sp * .75, dt, 1); else if (d > (D0.keep || (D0.at === 'dash' || D0.at === 'leap' ? 44 : D0.rg * .72)) || d > 40 && blockedLine(e.x, e.y, H.x, H.y)) steer(e, e.sp, dt);
  } else if (e.st === 'wind') { const T = e.d.wu; fr = '_a' + Math.min(5, Math.floor(e.t / T * 6)); if (e.t >= T) { e.st = 'act'; e.t = 0; act(e); } }
  else if (e.st === 'act') { fr = '_a' + (e.dash ? 6 + Math.min(2, Math.floor(e.t / e.dT * 3)) : 6 + Math.min(2, Math.floor(e.t / .05))); if (e.dash) { const hit = move(e, e.dash[0] * dt, e.dash[1] * dt, 9); if (!e.dh && d < e.r + 16) { e.dh = 1; hurtHero(e.dmg, e); } if (e.t > e.dT || hit) { e.dash = null; if (e.k === 'varcolac') { hazard({ x: e.x, y: e.y, r: 48, T: .3, dmg: e.dmg, foe: e }); } e.st = 'rec'; e.t = 0; } } else if (e.t > .16) { e.st = 'rec'; e.t = 0; } }
  else if (e.st === 'rec') { fr = '_a' + (9 + Math.min(3, Math.floor(e.t / .11))); if (e.t > .42) { e.st = 'chase'; e.cd = e.d.cd * rf(.8, 1.3) * (e.mods.includes('iute') ? .7 : 1); } }
  if (e.dead || !e.s) return;
  // keep bodies apart
  if (!e.boss) for (const o of E) if (o !== e && !o.dead && o.s && !o.boss) { const x = e.x - o.x, y = e.y - o.y, q = x * x + y * y, w = (e.r + o.r) * .85; if (q < w * w && q > .01) { const L = Math.sqrt(q), p = (w - L) * .25; if (!e.d.phase) move(e, x / L * p, y / L * p); } }
  if (Z.id === 'prolog' && !e.d.phase && !e.dash && d < 32) { const L = d || 1, p = Math.min(32 - d, 150 * dt); move(e, (e.x - H.x) / L * p, (e.y - H.y) / L * p); } if (e.st !== 'sleep' && !e.dash) unstick(e, dt, d); { const go = e.mv ? Math.hypot(e.x - X0, e.y - Y0) / (e.sp * dt) : 0; e.go = (e.go || 0) + (go - (e.go || 0)) * Math.min(1, dt * 9); } if (!e.boss && e.go < .22) e.mv = 0; if (e.mv) e.ph += Math.min(Math.hypot(e.x - X0, e.y - Y0), e.sp * dt * 1.5) / ((e.st === 'sleep' && CREA[e.k].s ? 26 : CREA[e.k].pace) * e.sc); /* held up by the crowd: stand, do not pedal */ if (e.boss && fr) { const k = 1 - e.frt / (e.frT || 1); fr = fr === '_a0' ? '_a' + Math.min(4, Math.floor(k * 7)) : fr === '_a1' ? '_a' + (5 + Math.floor(GM.t * 9) % 3) : '_a' + (k < .12 ? 9 : k < .6 ? 10 : k < .8 ? 11 : 12); } if (!fr) fr = e.mv ? (e.st === 'sleep' && CREA[e.k].s ? '_s' : '_w') + Math.floor(e.ph * WALK) % WALK : idleF(e); if (fr.includes('N')) fr = '_i0';
  setD(e.s, e.k + (e.v ? 'f' : '') + fr, Math.abs(H.x - e.x) > 6 && e.st !== 'sleep' && !e.prey && !e.dash && !e.boss ? (H.x > e.x ? 0 : 4) : e.fd); const fl = ['moroi', 'iele'].includes(e.k) ? Math.sin(GM.t * 3 + e.ph * 9) * 3 - 5 : 0, sl = e.rise > 0 ? clamp(1 - e.rise / .55, .08, 1) : 1; e.s.setPosition(e.x + (e.st === 'wind' ? rf(-1, 1) : 0), e.y + fl).setDepth(e.y).setAlpha(e.k === 'moroi' ? .85 : 1).setVisible(!e.hidden); sz(e.s, e.sc, e.sc * sl); e.sh.setPosition(e.x, e.y).setVisible(!e.hidden); if (e.boss) sinkBoss(e, dt);
  if (e.fl > 0) e.s.setTint(0xffb8a0); else e.s.setTint(e.slow > 0 ? 0x90c8ff : e.elite ? (e.mods.includes('ger') ? 0xb0dcff : e.mods.includes('venin') ? 0xc8f0a0 : 0xffd8a0) : 0xffffff);
  if (!e.boss && e.hp < e.mhp && Z.id !== 'prolog') { const w = e.elite ? 46 : 28, y = e.y - e.d.h * e.sc - 6; if (!e.b0) { e.b0 = spr('px', 0, 0, DEEP + 2).setTint(0x180d1a); e.b1 = spr('px', 0, 0, DEEP + 3).setTint(e.elite ? 0xffb03a : 0xe0403a); } sz(e.b0.setPosition(e.x, y), (w + 3) / 7, 6 / 7); sz(e.b1.setPosition(e.x - w * (1 - e.hp / e.mhp) / 2, y), w * Math.max(0, e.hp / e.mhp) / 7, 3 / 7); }
  if (e.lab) e.lab.setPosition(e.x, e.y - e.d.h * e.sc - 11);
}
function begin(e, d) {
  e.st = 'wind'; e.t = 0; e.fd = d8(H.x - e.x, H.y - e.y); const a = Math.atan2(H.y - e.y, H.x - e.x), T = e.d.wu; e.a = a;
  if (e.d.at === 'swipe') hazard({ x: e.x + Math.cos(a) * 24 * e.sc, y: e.y + Math.sin(a) * 24 * e.sc, r: (e.k === 'umbra' ? 70 : 27) * e.sc, T, dmg: e.dmg, foe: e });
  if (e.d.at === 'dash') hazard({ kind: 'l', x: e.x, y: e.y, a, len: 150, w: 24, T, foe: e, soft: 1 }); if (e.d.at === 'leap') hazard({ kind: 'l', x: e.x, y: e.y, a, len: Math.min(190, d + 30), w: 34, T, foe: e, soft: 1 });
  if (e.d.at === 'slam') hazard({ x: e.x + Math.cos(a) * 44, y: e.y + Math.sin(a) * 44, r: 58 * e.sc, T, dmg: e.dmg, foe: e, big: 1 }); if (e.d.at === 'hora') hazard({ x: H.x, y: H.y, r: 50, T: 1.15, dmg: e.dmg, foe: e, col: 0x60e8a0, slow: 1.4 });
}
function act(e) {
  if (e.d.at === 'bolt') { const n = e.elite ? 3 : 1; for (let i = 0; i < n; i++) shoot(e.x, e.y - 30, Math.atan2(H.y - 20 - e.y + 30, H.x - e.x) + (i - (n - 1) / 2) * .3, 165, { f: 'bilaf', dmg: e.dmg, foe: e, slow: 0, home: .5 }); AU.p('ghost', e); }
  if (e.d.at === 'dash') { e.dash = [Math.cos(e.a) * 390, Math.sin(e.a) * 390]; e.dT = .36; e.dh = 0; AU.p('growl', e); } if (e.d.at === 'leap') { const v = 460; e.dash = [Math.cos(e.a) * v, Math.sin(e.a) * v]; e.dT = Math.min(.42, (dist(e, H) + 20) / v); e.dh = 0; AU.p('growl', e); }
}
function updHaz(dt) {
  for (const h of HZ) {
    if (h.done) continue; h.t += dt; const k = h.t / h.T; if (h.foe && h.foe.dead && h.foe.k !== 'muma' && h.col !== 0x7fd040) { h.done = 1; continue; } if (h.foe && h.foe.stun > 0 && !h.foe.dead) { h.done = 1; continue; }
    if (h.kind === 'rain') { h.nx -= dt; if (h.nx <= 0) { h.nx = .06; dropOne(h); } h.tk = (h.tk || .2) - dt; if (h.tk <= 0) { h.tk = .3; AU.p(h.ice ? 'ice' : 'bowhit'); for (const e of E) if (!e.dead && e.s && dist(e, h) < h.r + e.r) hitFoe(e, .62, { sk: 1, slow: h.ice ? 1.2 : 0, quiet: 1 }); } if (k >= 1) h.done = 1; continue; }
    if (h.kind === 'c') flat(h.s2, h.r / 60 * Math.min(1, k)); else { const l = h.len * Math.min(1, k); sz(h.s2.setPosition(h.x + Math.cos(h.a) * l / 2, h.y + Math.sin(h.a) * l / 2), l / 8, h.w / 8); }
    if (k >= 1) { h.done = 1; if (h.soft) continue; let hit; if (h.kind === 'c') hit = dist(h, H) < h.r + 5; else { const dx = H.x - h.x, dy = H.y - h.y, u = dx * Math.cos(h.a) + dy * Math.sin(h.a), v = Math.abs(-dx * Math.sin(h.a) + dy * Math.cos(h.a)); hit = u > -8 && u < h.len && v < h.w / 2 + 6; }
      if (hit && hurtHero(h.dmg, h.foe)) { if (h.slow || h.foe.mods && h.foe.mods.includes('ger')) H.slowT = h.slow || 1.4; if (h.big) H.stun = .35; }
      if (h.kind === 'c') { ringFx(h.x, h.y, h.r, h.col, .3); if (h.big) { shake(5); AU.p('slam'); burst(h.x, h.y, 12, 0xb0a090, 150); } else AU.p('claw'); } if (h.root) { AU.p('root'); const n = h.kind === 'l' ? Math.floor(h.len / 34) : 3; for (let i = 0; i < n; i++) { const x = h.kind === 'l' ? h.x + Math.cos(h.a) * (i + .5) * 34 : h.x + rf(-.5, .5) * h.r, y = h.kind === 'l' ? h.y + Math.sin(h.a) * (i + .5) * 34 : h.y + rf(-.3, .5) * h.r; fx('radacina', x, y, .5, (o, q) => sz(o.s.setAlpha(q > .7 ? (1 - q) / .3 : 1), 1, Math.min(1, q * 7)), y); } } if (h.on) h.on(h); }
  }
  HZ = HZ.filter(h => { if (h.done) { drop(h.s); drop(h.s2); } return !h.done; });
}
function updProj(dt) {
  for (const p of P) { if (p.done) continue; p.life -= dt; if (p.home && p.foe) { const a = Math.atan2(H.y - 20 - p.y, H.x - p.x), b = Math.atan2(p.vy, p.vx), d = Math.atan2(Math.sin(a - b), Math.cos(a - b)), v = Math.hypot(p.vx, p.vy), c = b + clamp(d, -p.home * dt, p.home * dt); p.vx = Math.cos(c) * v; p.vy = Math.sin(c) * v; } const ox = p.x, oy = p.y + (p.lift || 0); p.x += p.vx * dt; p.y += p.vy * dt; if (p.lift) { const s = Math.min(p.lift, p.sink * dt); p.lift -= s; p.y += s; } const py = p.y + (p.lift || 0); /* lift: how high over its path on the ground it is drawn */ p.s.setPosition(p.x, p.y); if (p.fire && R() < .8) { const x = p.x - p.vx * .02, y = p.y - p.vy * .02 + 6, l = rf(.24, .38); fx('sufl1', x, y - 4, l, (o, k) => setF(o.s, 'sufl' + Math.min(7, 1 + Math.floor(k * 7))).setPosition(x, y - 4 - 10 * k), DEEP); } if (!p.grow && R() < .5) gleam(p.x, p.y, p.fire ? 30 : 22, p.own ? 0xffb42e : p.f === 'ghinda' ? 0xff5a2e : 0x4a8aff, .22, .7); if (p.grow) setF(p.s, 'sufl' + clamp(Math.floor((1 - p.life / .55 + p.d0) * 8), 0, 7)); if (p.fire && R() < .8) burst(p.x, p.y, 1, 0xff9a3a, 60);
    { const n = Math.max(1, Math.ceil(Math.hypot(p.x - ox, py - oy) / 6)); let q = null; for (let i = 1; i <= n && !q; i++) { q = tallAt(Z, ox + (p.x - ox) * i / n, oy + (py - oy) * i / n + 22); if (q && q === p.skip) q = null; else if (!q) p.skip = null; } if (q) { p.done = 1; if (!p.grow) { burst(p.x, p.y, 4, p.f === 'sageata' ? 0x8a6a48 : 0x9fc8ff, 70); AU.p('chop', p); } continue; } }
    if (p.life <= 0 || cell(Z, p.x, py + 22) === 3 || (cell(Z, p.x - 9, py + 13) === 1 && cell(Z, p.x + 9, py + 13) === 1 && cell(Z, p.x - 9, py + 31) === 1 && cell(Z, p.x + 9, py + 31) === 1)) { p.done = 1; continue; }
    if (p.own) { for (const e of E) if (!e.dead && e.s && !e.hidden && !p.hits.has(e) && Math.abs(e.x - p.x) < e.r + p.r && Math.abs(e.y - e.d.h * e.sc * .4 - py) < e.d.h * e.sc * .45 + p.r && (e.boss || !blockedLine(p.x, py + 22, e.x, e.y))) { p.hits.add(e); hitFoe(e, p.mul, { sk: p.sk, burn: p.burn, kb: p.pierce ? 0 : 70, quiet: p.quiet }); if (p.pierce-- <= 0) { p.done = 1; break; } } }
    else if (Math.hypot(H.x - p.x, H.y - 22 - p.y) < p.r + 11) { if (hurtHero(p.dmg, p.foe)) { p.done = 1; burst(p.x, p.y, 6, 0x9fc8ff, 90); if (p.foe.mods && p.foe.mods.includes('ger')) H.slowT = 1.4; } } }
  P = P.filter(p => { if (p.done) drop(p.s); return !p.done; });
}

/* ---------- boss: Muma Padurii */
let sealed = 0;
function resetBoss(b) { Z.nav = null; unseal(); b.hp = b.mhp; b.st = 'sleep'; b.burn = b.bt = b.slow = b.stun = b.fl = b.na = b.kx = b.ky = 0; b.nt = null; b.x = b.hx = Z.boss[0]; b.y = b.hy = Z.boss[1] - 110; b.hidden = 0; b.q = []; b.w = 0; b.rings = []; b.phase = 1; b.last = ''; b.fr = null; b.sk = b.skT = 0; }
function seal() { if (sealed) return; sealed = 1; const W = Z.w; Z.sealc = []; for (const y of [24, 25]) for (let x = 2; x < W - 2; x++) { const i = y * W + x; if (Z.g[i] === 0) { Z.g[i] = 3; Z.sealc.push(i); Z.nav = null; for (const o of [.2, .7]) prop(Z, 'radacina', (x + o) * C, (y + .7) * C, { tmp: 1 }); } } GM.pt = 0; shake(9); AU.p('root'); }
function unseal() { if (!sealed) return; sealed = 0; const z = forest; if (!z) return; for (const i of z.sealc || []) z.g[i] = 0; z.nav = null; z.props = z.props.filter(p => { if (p.tmp) { drop(p.s); p.s = null; } return !p.tmp; }); }
function updBoss(b, dt, d) {
  if (b.st === 'sleep') { b.fd = 2; if (dist(H, { x: Z.boss[0], y: Z.boss[1] }) < Z.bossR - 30 && !H.dead) { b.st = 'fight'; b.w = 1.8; seal(); AU.zone('boss'); AU.p('scream'); UI.boss(b); } return null; }
  if (H.dead) return null; const pr = b.hp / b.mhp, ph = pr > .66 ? 1 : pr > .33 ? 2 : 3, fast = [1, 1, .9, .78][ph]; if (ph !== b.phase) { AU.heat([0, .62, .8, 1][ph]); b.phase = ph; b.hidden = 0; b.skT = 0; b.q = [{ t: 0, f: () => { AU.p('scream'); shake(9); ringWave(b, 0); if (ph === 3) UI.toast(T('Codrul urlă', 'The forest howls')); } }, { t: .9, f: () => ringWave(b, 0) }, { t: 1.6, f: () => summon(b, ph === 2 ? 2 : 3) }]; b.w = 3; }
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
  if (m === 'burrow') { AU.p('root'); pose('_a0', .62); b.skT = 1; b.skV = 1.75; shake(3); q(.62, () => { b.hidden = 1; AU.p('root'); }); q(.9 * fast, () => { const x0 = b.x, y0 = b.y, n = Math.max(3, Math.round(dist(b, H) / 40)), X1 = H.x, Y1 = H.y; for (let i = 1; i < n; i++) q(.8 * fast * i / n, () => ridge(x0 + (X1 - x0) * i / n, y0 + (Y1 - y0) * i / n)); b.x = H.x; b.y = H.y; hazard({ x: b.x, y: b.y, r: 92, T: .95 * fast, dmg: b.dmg * 1.45, foe: b, big: 1, root: 1, on: () => { b.hidden = 0; b.sk = .85; b.skT = 0; b.skV = 4.2; b.fl = .1; AU.p('root'); burst(b.x, b.y - 10, 20, 0x6a523e, 240); pose('_a1', .5); if (b.phase > 1) ringWave(b, 0); } }); }); q(2.1 * fast, () => { b.hidden = 0; b.skT = 0; }); b.w = 1.7; }
  if (b.w < 9) b.w *= fast; return b.fr;
}
/** the ground heaves where she passes underneath */
function ridge(x, y) { burst(x, y - 4, 4, 0x6a523e, 110); const m = rf(.6, .85), l = R() < .5 ? -1 : 1; fx('musuroi', x + rf(-8, 8), y, .8, (o, k) => { const u = k < .12 ? k / .12 : k > .6 ? (1 - k) / .4 : 1; o.s.setScale(m * l, m * .8 * Math.max(.05, u)).setAlpha(k > .75 ? (1 - k) * 4 : 1); }, y - 8); }
/** she sinks into the earth or climbs out of it: what is below the ground line is not drawn, and earth is thrown up around her */
function sinkBoss(e, dt) {
  if (e.sk !== e.skT) { const v = (e.skV || 2) * dt; e.sk = e.sk < e.skT ? Math.min(e.skT, e.sk + v) : Math.max(e.skT, e.sk - v); if (R() < .7) for (const l of [-1, 1]) burst(e.x + l * rf(30, 78) * e.sc, e.y + rf(-4, 16), 1, R() < .5 ? 0x6a523e : 0x4a372a, 150); if (R() < dt * 9) shake(2); }
  const on = e.sk > 0; if (on && !e.hl) { e.hl = [spr('groapa', 0, 0), spr('tarana', 0, 0)]; } if (e.hl) { if (!on) { for (const s of e.hl) drop(s); e.hl = null; } else { const u = Math.min(1, e.sk * 4) * (e.hidden ? .9 : 1); e.hl[0].setPosition(e.x, e.y + 1).setDepth(e.y - 1).setScale(e.sc * u, e.sc * u).setAlpha(1); e.hl[1].setPosition(e.x, e.y + 1).setDepth(e.y + 1).setScale(e.sc * u, e.sc * u).setAlpha(1); if (e.hidden) { e.hla = Math.max(0, (e.hla ?? 1) - dt * 3); for (const s of e.hl) s.setAlpha(e.hla); } else e.hla = 1; } }
  if (on) { const f = e.s.frame, dep = e.sk * e.sk * (e.d.h + 12) * e.sc; e.s.y += dep; e.s.setCrop(0, 0, f.realWidth, Math.max(0, f.realHeight * e.s.originY + 10 - dep / e.sc)); e.sh.setAlpha(1 - e.sk); e.cr = 1; } else if (e.cr) { e.s.setCrop(); e.sh.setAlpha(1); e.cr = 0; }
}
function ringWave(b) { AU.p('slam'); shake(4); b.rings.push({ x: b.x, y: b.y, r: 20, v: 215, s: spr('val', b.x, b.y, FLOOR + 6).setTint(0xb48ad8) }); }
function summon(b, n) { AU.p('ghost'); for (let i = 0; i < n; i++) { const a = R() * TAU, x = b.x + Math.cos(a) * 100, y = b.y + Math.sin(a) * 90; if (!fits(x, y)) continue; const e = spawn('ciot', x, y, b.lv, { awake: 1, minion: 1 }); burst(x, y, 10, 0x8a6a5a, 110); e.cd = 1; } }
function bossDead(b) {
  S.wins++; S.top = Math.max(S.top || 0, Z.tier || 1); S.maxTier = Math.max(S.maxTier, Math.min(9, (Z.tier || 1) + 1)); for (const r of b.rings) drop(r.s); b.rings = []; for (const e of E) if (e.minion && !e.dead) { e.hp = 0; killFoe(e); } for (const h of HZ) h.done = 1; for (const p of P) p.done = 1; unseal(); shake(14); UI.boss(null); AU.zone('codru'); GM.slow = 1.2;
  dropG(b.x, b.y, 120 + b.lv * 22); for (const [m, n] of [['argint', 3], ['colt', 3], ['esenta', 3], ['panza', 3], ['piele', 2]]) dropM(b.x, b.y, m, n);
  const add = (k, x, y) => { const n = nodeAt(Z, k, x, y); buildNodes(); return n; }; if (S.stage === 'hunt') { for (const n of Z.nodes) if (n.k === 'suflet' && !n.gone) { n.gone = 1; drop(n.s); n.s = null; } add('suflet', Z.boss[0], Z.boss[1] - 200); UI.toast(T('Muma Pădurii a căzut', 'The Forest Hag has fallen'), T('Ceva cald strălucește lângă scorbură', 'Something warm glows by the hollow')); } else UI.toast(T('Muma Pădurii a căzut', 'The Forest Hag has fallen'), (Z.tier || 1) < 9 ? T('La poartă s-a deschis o noapte mai grea', 'A harder night is open at the gate') : T('Ai trecut prin toate cele nouă nopți', 'You have come through all nine nights')); add('portal', Z.boss[0] + 90, Z.boss[1] - 190); GM.wayT = 0; save(); UI.obj();
}

/* ---------- prologue */
function startPrologue() {
  S.stage = 'prologue'; S.eq = {}; S.cls = ''; S.lvl = 1; bakeFoe(sc, 'umbra'); dressed(); const z = genVillage('burn'); enter(z); H.hp = ST.mhp; AU.heat(0); flow(); dir = { t: 0, armed: 0, kills: 0, next: 0, umbra: 0, over: 0 }; const n = nodeAt(z, 'par', 430 + 40, 1050, { r: 60 }); n.stick = 1; buildNodes();
  [[430, 760], [700, 640], [620, 850], [380, 620], [760, 820], [520, 560]].forEach(([x, y], i) => { const v = { k: 'vil', p: 'v' + i, x, y, s: spr('v' + i + 'w0', x, y), a: R() * 6, ph: R() * 8, hp: 1 }; N.push(v); const e = raise(i === 3 ? 'varcolac' : 'strigoi', x + rf(-80, 80), y - 60, 0); e.prey = v; e.pt = 2.5 + i * 2.1; });
  UI.obj(); UI.say(null, [T('Te trezești. Miroase a fum.', 'You wake. It smells of smoke.'), T('Cineva strigă numele tău, apoi nu mai strigă nimeni.', 'Someone screams your name, and then no one does.')]);
}
function prey(e, dt) { // villagers are run down one after another
  const v = e.prey; if (v.dead) { e.prey = null; if (!dir.armed) { const o = N.find(n => n.k === 'vil' && !n.dead); if (o) { e.prey = o; e.pt = 2; } else { e.st = 'sleep'; e.prey = null; e.cd = 1; } } return; }
  e.pt -= dt; if (e.pt < -5) { e.prey = null; return; } const dx = v.x - e.x, dy = v.y - e.y, L = Math.hypot(dx, dy) || 1; e.fd = d8(dx, dy, e.fd); if (L > 26) { e.mv = 1; const s = (e.pt > 0 ? 66 : 150) * dt; move(e, dx / L * s, dy / L * s); } else if (e.pt <= 0) { v.dead = 1; burst(v.x, v.y - 20, 12, 0xc02a3a, 120); AU.p('kill'); drop(v.s); v.s = spr(v.p + 'd3', v.x, v.y); setTimeout(() => v.s && setF(v.s, v.p + 'd6').setTint(0xb8a0a8).setDepth(FLOOR + 7), 110); }
}
function updPeople(dt) {
  for (const n of N) { if (n.f) { const near = dist(n, H) < 220; setD(n.s, n.f + 'i' + Math.floor(GM.t * 6.5 + n.x) % BREATH, n.fd = near ? d8(H.x - n.x, H.y - n.y, n.fd) : 2).setPosition(n.x, n.y).setDepth(n.y); continue; } if (n.dead) continue; n.a += rf(-3, 3) * dt; const hx = Z.W / 2 - n.x, hy = 800 - n.y; if (Math.hypot(hx, hy) > 260) n.a = Math.atan2(hy, hx); if (move(n, Math.cos(n.a) * 92 * dt, Math.sin(n.a) * 92 * dt, 8)) n.a += 2; setD(n.s, n.p + 'w' + Math.floor(GM.t * 92 / PACE * WALK + n.ph) % WALK, n.fd = d8(Math.cos(n.a), Math.sin(n.a), n.fd)).setPosition(n.x, n.y).setDepth(n.y); }
}
/* The siege. It cannot be won: each blow is light, but the crowd never stops growing. */
const SIEGE = { dmg: { strigoi: 6, lup: 6, moroi: 6, varcolac: 9, capcaun: 12 }, first: 5, most: 18, shadow: 3.2 };
function raise(k, x, y, heat, up) { [x, y] = freeSpot(x, y, 1); const e = spawn(k, x, y, 1, { awake: 1 }); e.dmg = (SIEGE.dmg[k] || 1) * (1 + heat); e.sp *= 1 + heat * .35; if (up) { e.rise = .55; burst(x, y, 9, 0x7a5a48, 130); } return e; }
function wave(n, heat, close) { for (let i = 0; i < n; i++) { const q = R(), k = q < .56 - heat * .16 ? 'strigoi' : q < .78 ? 'lup' : q < .9 ? 'moroi' : q < .975 || heat < .5 ? 'varcolac' : 'capcaun'; let x, y, ok = 0; for (let t = 0; t < 14; t++) { const a = R() * TAU, r = close ? rf(110, 170) : rf(210, 380); x = H.x + Math.cos(a) * r; y = H.y + Math.sin(a) * r; if (fits(x, y) && GM.flow[Math.floor(y / C) * Z.w + Math.floor(x / C)] >= 0) { ok = 1; break; } } if (ok) raise(k, x, y, heat, 1); } }
function updPrologue(dt) {
  if (dir.over) { H.grab = 1; return; } dir.t += dt;
  if (!dir.go) { if (!dir.armed && dir.t < 40) return; dir.go = 1; dir.t = 0; dir.next = .5; E.forEach((e, i) => { e.st = 'chase'; e.t = 0; if (i % 2) e.prey = null; else e.pt = .5 + i; }); wave(SIEGE.first, 0, 1); shake(7); AU.p('scream'); UI.toast(T('Vin din toate părțile', 'They come from every side')); }
  const heat = Math.min(1, dir.t / 8); AU.heat(.25 + heat * .75); Z.amb = [[0xac, 0xc0], [0x88, 0x58], [0x78, 0x50]].reduce((c, [a, b]) => c << 8 | Math.round(a + (b - a) * heat), 0);
  let near = 0; for (const e of E) if (!e.dead && !(e.rise > 0) && dist(e, H) < 46) near++; H.grab = Math.max(.42, 1 - near * .1); // hands hold on
  dir.next -= dt; if (dir.next <= 0) { dir.next = 1.1 - heat * .4; const room = Math.min(SIEGE.most, 9 + dir.t * 1.1) - E.length; if (room > 0) wave(Math.min(room, 1 + Math.round(heat)), heat, R() < .35); if (R() < .14) { AU.p('scream'); shake(5); } }
  if (!dir.umbra && dir.t > SIEGE.shadow) { const a = Math.atan2(H.y - Z.hearth[1], H.x - Z.hearth[0]), [x, y] = freeSpot(H.x + Math.cos(a) * 210, H.y + Math.sin(a) * 210, 1), e = spawn('umbra', x, y, 1, { awake: 1 }); dir.umbra = e; e.cd = .7; e.rise = .55; AU.p('scream'); shake(10); ringFx(x, y, 160, 0x8a2ad0, .8); UI.toast(T('Ceva te-a văzut', 'Something has seen you')); }
  if (dir.umbra) dir.umbra.sp = Math.min(250, dir.umbra.sp + dt * 45); // no one outruns it for long
}

/** one tick of the simulation, without drawing: tests can run it faster than real time */
function stepWorld(dt) {
  keysToInput(); GM.flowT = (GM.flowT || 0) - dt; if (GM.flowT <= 0) { GM.flowT = .28; flow(); reveal(); GM.crowd = E.reduce((n, e) => n + (e.s && !e.dead && e.st !== 'sleep' && dist(e, H) < 300 ? 1 : 0), 0); }
  const z0 = Z; updHero(dt); if (Z !== z0 || GM.pause) return; /* he began to talk */ for (const e of E.slice()) if (!e.dead && Z === z0) updFoe(e, dt); E = E.filter(e => !e.dead); updHaz(dt); updProj(dt); updPeople(dt); updLife(dt); if (Z.id === 'prolog' && dir) updPrologue(dt); updDrops(dt);
  for (const o of F) { o.t += dt; const k = o.t / o.life; if (k >= 1) { o.done = 1; drop(o.s); } else if (o.up) o.up(o, k, dt); } F = F.filter(o => !o.done);
}

/** while someone speaks nothing can hurt or be hurt, but everything still breathes */
function talkStep(dt) {
  const h = H, gh = h.ghost ? Math.sin(GM.t * 3) * 3 - 7 : 0; if (!h.dead) { setD(h.s, 'hi' + Math.floor(GM.t * 7.5) % BREATH, h.fd).setTint(h.ghost ? 0x8fdcff : 0xffffff); ghostly(h, gh); }
  for (const e of E.slice()) if (!e.dead && e.s) { if (Z.id === 'prolog' && e.prey) { e.pt = Math.max(e.pt, .4); updFoe(e, dt); } else if (!e.hidden && (e.st === 'sleep' || e.st === 'chase' || e.st === 'fight')) setF(e.s, e.k + (e.v ? 'f' : '') + idleF(e)); }
  updPeople(dt); updLife(dt); for (const o of F) { o.t += dt; const k = o.t / o.life; if (k >= 1) { o.done = 1; drop(o.s); } else if (o.up) o.up(o, k, dt); } F = F.filter(o => !o.done);
}
/** a spirit drawing itself up out of the body: rise runs from 1 to 0 */
function ghostly(h, gh) { const z = h.rise || 0; h.s.setPosition(h.x, h.y + gh * (1 - z) + z * 18).setAlpha(h.ghost ? .62 * (1 - z) : 1); h.sh.setPosition(h.x, h.y).setAlpha(h.ghost ? .3 * (1 - z) : 1); }

/* ---------- scene */
class Main extends Phaser.Scene {
  constructor() { super('main'); }
  create() {
    sc = this; this.chunks = {}; bakeStatic(this); recalc(); bakeHero(this, look());
    this.lc = this.textures.createCanvas('light', 100, 230); this.lg = this.lc.getContext(); this.li = this.add.image(0, 0, 'light').setOrigin(0).setDepth(DEEP).setBlendMode(Phaser.BlendModes.MULTIPLY); this.lc.setFilter(0);
    this.bolts = this.add.graphics().setDepth(DEEP + 2); this.stamp = {}; this.resize(); this.fog = []; for (let i = 0; i < 5; i++) this.fog.push({ x: R(), y: R(), s: spr('ceata', 0, 0, DEEP - 5).setAlpha(.0) }); this.fl = []; for (let i = 0; i < 22; i++) this.fl.push({ x: R() * 500, y: R() * 1000, p: R() * 9, leaf: i % 3 === 0, s: spr(i % 3 === 0 ? 'frunza' : 'dot', 0, 0, DEEP + 1).setVisible(false) }); retro(this); UI.ready();
  }
  resize() { // one art pixel covers a whole number of screen pixels on phones; on coarse monitors a second canvas evens the pixels out
    const d = window.devicePixelRatio || 1, el = document.getElementById('stage'), w = el.clientWidth, h = el.clientHeight, W = w * d, ki = Math.max(1, Math.round(W / 370)), whole = ki > 1 && W / ki > 325 && W / ki < 450, k = whole ? ki : W / 370, cw = Math.ceil(W / k) + 1, ch = Math.ceil(h * d / k) + 1, c = this.game.canvas; this.scale.resize(cw, ch); GM.vw = cw; GM.vh = ch; GM.z = 1; GM.px = k / d; GM.dpr = d; c.style.width = cw * k / d + 'px'; c.style.height = ch * k / d + 'px'; this.cameras.main.setZoom(1).setSize(cw, ch).setRoundPixels(true); this.cameras.main.setBackgroundColor('#050608');
    if (!this.up) { this.up = document.createElement('canvas'); c.after(this.up); this.game.events.on('postrender', () => { if (this.up.hidden || this.cov) return; const g = this.up.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, this.up.width, this.up.height); }); } this.up.hidden = whole; c.style.opacity = whole ? 1 : 0; if (!whole) { const m = Math.ceil(k) + 1; this.up.width = cw * m; this.up.height = ch * m; this.up.style.width = c.style.width; this.up.style.height = c.style.height; this.up.style.imageRendering = 'auto'; }
  }
  update(t, ms) {
    const cov = !$('back').hidden || !$('poster').hidden; if (cov !== this.cov) { this.cov = cov; this.scene.setVisible(!cov); } if (cov) return; // a full picture hides the world: nothing there moves or is drawn
    const rt = Math.min(.05, ms / 1000); let dt = rt; if (!GM.on || !H) return; if (H.rise > 0 && !H.lying) H.rise = Math.max(0, H.rise - rt / 1.3); if (GM.slow > 0) { GM.slow -= dt; dt *= .35; } if (GM.pause) dt = 0; else { GM.t += dt; S.t += dt; }
    if (dt) stepWorld(dt); else if (GM.talk) { GM.t += rt; talkStep(rt); }
    this.camera(rt); this.world(dt || (GM.talk ? rt : 0)); updEyes(rt); updWay(rt); updTouch(); this.light(); UI.tick(); if (GM.talk) UI.place();
  }
  camera(dt) { const k = 1 - Math.pow(GM.talk ? .03 : .0008, dt), a = GM.talk && UI.speaker(); let tx = H.x + H.fx * 16, ty = H.y + GM.vh * .045 + H.fy * 16; if (a) { tx = a.x * .65 + H.x * .35; ty = a.y + GM.vh * UI.low(); } this.cx += (tx - this.cx) * k; this.cy += (ty - this.cy) * k; GM.shake *= Math.pow(.002, dt); if (GM.shake < .3 || GM.talk && GM.shake > 3) GM.shake = GM.shake < .3 ? 0 : 3; const s = GM.shake;
    // the camera glides between art pixels: whole pixels are scrolled, the rest moves the canvas itself. A walking hero is locked to it, so neither trembles against the other
    let x = this.cx, y = this.cy; const lock = H.mvd && !a; if (lock) { const f = (o, v) => Math.abs(v - o) > .8 ? Math.round(v) : o; this.ox = f(this.ox ?? 99999, x - H.x); this.oy = f(this.oy ?? 99999, y - H.y); x = H.x + this.ox; y = H.y + this.oy; }
    x += Math.round(rf(-s, s)) - Math.floor(GM.vw / 2); y += Math.round(rf(-s, s)) - Math.floor(GM.vh / 2); const X = Math.floor(x), Y = Math.floor(y), u = GM.dpr || 1, w = v => -Math.round(v * GM.px * u) / u, t = `translate(${w(x - X)}px,${w(y - Y)}px)`; this.cameras.main.setScroll(X, Y); this.game.canvas.style.transform = t; if (this.up) this.up.style.transform = t; this.x0 = x; this.y0 = y;
    if (lock) for (const q of [H.s, H.sh]) if (q) q.setPosition(q.x - (x - X), q.y - (y - Y)); H.mvd = 0; Label.draw(this.x0, this.y0); }
  world(dt) {
    drawBolts(dt); if (dt && R() < dt * 6) { let b = null, bd = 260; for (const f of Z.flames) { const q = dist(f, H); if (q < bd && R() < .6) { bd = q; b = f; } } if (b) AU.p('trosn', b); }
    if (dt && !H.dead && !H.ghost && Z.id !== 'prolog' && H.hp < ST.mhp * .3) { GM.beat = (GM.beat || 0) - dt; if (GM.beat <= 0) { GM.beat = .82; AU.p('inima'); } }
    const x0 = this.x0 - 30, y0 = this.y0 - 30, x1 = x0 + GM.vw + 60, y1 = y0 + GM.vh + 60, want = {}; for (let j = Math.floor(y0 / CH); j <= Math.floor(y1 / CH); j++) for (let i = Math.floor(x0 / CH); i <= Math.floor(x1 / CH); i++) want[i + ',' + j] = [i, j]; for (const k in this.chunks) if (!want[k]) freeChunk(k); let n = 0; for (const k in want) if (!this.chunks[k] && n < 2 || !this.chunks[k] && GM.t < .1) { n++; makeChunk(k, ...want[k]); } for (const k in want) if (!this.chunks[k]) makeChunk(k, ...want[k]);
    GM.pt = (GM.pt || 0) - 1; if (GM.pt <= 0) { GM.pt = 8; for (const p of Z.props) { const v = p.x > x0 - 170 && p.x < x1 + 170 && p.y > y0 - 10 && p.y < y1 + 420; if (v && !p.s) { p.s = sz(spr(p.f, p.x, p.y, p.low ? p.y - 30 : p.y), 1); if (p.scl) sz(p.s, p.scl); if (p.tint) p.s.setTint(p.tint); p.s.setFlipX(!!p.fl); } else if (!v && p.s) { drop(p.s); p.s = null; } } }
    for (const p of Z.props) if (p.s && (p.tall || p.inn || p.f.startsWith('casa') || p.f === 'biserica' || p.f === 'forja' || p.f === 'coliba' || p.f === 'poarta' || p.f === 'scorbura')) { const w = p.tall || p.inn ? 66 : 105, h = p.tall ? 190 : p.inn ? 150 : 185, hid = H.y < p.y - 6 && H.y > p.y - h && Math.abs(H.x - p.x) < w, a = hid ? p.f === 'poarta' ? .55 : .3 : 1; if (p.s.alpha !== a) p.s.setAlpha(p.s.alpha + (a - p.s.alpha) * .2); }
    for (const p of Z.props) if (p.f === 'fantana' && p.s) setF(p.s, 'fantana' + (['', '1', '2', '1'][Math.floor(GM.t * 2.2) % 4]));
    if (dt) for (const c of Z.chim) if (Math.abs(c.x - H.x) < 420 && Math.abs(c.y - H.y) < 620 && R() < dt * 3.2 * c.k) { const g = rf(16, 34), r = rf(-2, 2); fx('horn0', c.x + r, c.y, rf(2.6, 3.6), (o, k) => sz(setF(o.s, 'horn' + Math.min(7, Math.floor(k * 8))).setPosition(c.x + r + g * k * k + Math.sin(k * 5 + g) * 4 * k, c.y - 4 - 84 * k).setAlpha(.55 * (1 - k) * Math.min(1, k * 9)), .55 + k * .6), DEEP + 1); }
    // the great hearth always smokes: a thick column that leans with the wind, warm near the fire and grey above
    if (dt && Z.hearth && Math.abs(Z.hearth[0] - H.x) < 460 && Math.abs(Z.hearth[1] - H.y) < 760) { const cold = S.stage === 'ghost', puff1 = age => { const g = rf(8, 84), r = rf(-18, 18), w = rf(0, 6), z = rf(.75, 1.35), [X, Y] = Z.hearth, o = fx('horn0', X + r, Y - 44, rf(4.2, 5.4), (o, k) => { const q = Math.min(1, k * 7) * (1 - k) ** .8; sz(setF(o.s, 'horn' + Math.min(7, Math.floor(k * 8))).setPosition(X + r * (1 + k) + g * k * k * 1.5 + Math.sin(k * 6 + w) * 7 * k, Y - 44 - (150 + g) * k).setAlpha((cold ? .52 : .74) * q).setTint(cold ? 0xa8c8f0 : k < .14 ? 0xffb080 : k < .28 ? 0xe0b8a4 : 0xffffff), z * (.7 + k * .95)); }, DEEP + 1); if (age) o.t = age * o.life; }; if (Z.smk === undefined) { Z.smk = 0; for (let i = 0; i < 25; i++) puff1(i / 25); } Z.smk += dt; if (Z.smk > .19) { Z.smk = 0; puff1(0); } }
    for (const f of Z.flames) { setF(f.s, f.n + Math.floor(GM.t * 11 + f.ph) % 8); if (f.pr && f.pr.s) f.s.setAlpha(f.pr.s.alpha); if (dt && f.sm && R() < .05 && Math.abs(f.x - H.x) < 300) { const x = f.x + rf(-8, 8), y = f.y - 58, g = rf(-10, 22); fx('fum0', x, y, rf(1.8, 2.8), (o, k) => setF(o.s, 'fum' + Math.min(7, Math.floor(k * 8))).setPosition(x + g * k, y - 78 * k).setAlpha(.7 * (1 - k)), DEEP - 4); } if (dt && f.n !== 'foc' && f.n !== 'foj' && R() < .025) burst(f.x, f.y - 30, 1, f.n === 'fob' ? 0x80d4f4 : 0xffb060, 50); }
    for (const n of Z.nodes) if (n.s) { if (n.k === 'suflet') n.s.setPosition(n.x, n.y + Math.sin(GM.t * 3) * 5); if (R() < .012 && !GM.pause && known(n.k) && ['argint', 'fier', 'arama', 'cufar', 'iarbafiarelor', 'par', 'ham0', 'ham2'].includes(n.k) && !n.open) fx('star4', n.x + rf(-16, 16), n.y - rf(4, 30), .6, (o, k) => sz(o.s.setAlpha(Math.sin(k * 3.14)).setRotation(k), .5), DEEP + 1); }
    if (S.stage === 'soul' && Z.id !== 'x') { const s = this.soul || (this.soul = spr('suflet', 0, 0)); s.setVisible(true).setPosition(H.x - H.dir * 26, H.y - 44 + Math.sin(GM.t * 3) * 5).setDepth(DEEP + 1); sz(s, .7); } else if (this.soul) this.soul.setVisible(false);
    for (const f of this.fog) { const w = GM.vw + 300, h = GM.vh + 200, x = ((f.x * 900 + GM.t * 9 - this.x0) % w + w) % w - 150, y = ((f.y * 1600 - this.y0) % h + h) % h - 100; sz(f.s.setPosition(this.x0 + x, this.y0 + y).setAlpha(Z.id === 'prolog' ? .5 : .34).setTint(Z.id === 'prolog' ? 0x6a3a3a : 0x9fb8e8).setDepth(DEEP - 5), 1.7); }
    for (const p of this.fl) { const w = GM.vw + 40, h = GM.vh + 40; if (p.leaf) { p.y += dt * 26; p.x += dt * 14 * Math.sin(GM.t + p.p); } else { p.x += Math.sin(GM.t * .7 + p.p) * dt * 14; p.y += Math.cos(GM.t * .5 + p.p * 2) * dt * 12 - (Z.id === 'codru' ? 0 : dt * 24); } const x = ((p.x - this.x0) % w + w) % w - 20, y = ((p.y - this.y0) % h + h) % h - 20; p.s.setVisible(true).setPosition(this.x0 + x, this.y0 + y).setRotation(p.leaf ? GM.t + p.p : 0).setTint(p.leaf ? 0xd8703a : Z.id === 'codru' ? 0xc8ff90 : 0xff9a50).setAlpha(p.leaf ? .8 : .35 + .6 * Math.max(0, Math.sin(GM.t * 1.6 + p.p * 3))); sz(p.s, p.leaf ? .7 : .34); }
  }
  light() { // coloured lights on a small canvas, multiplied over the world
    const L = this.lg, k = .25, w = Math.ceil(GM.vw * k) + 4, h = Math.ceil(GM.vh * k) + 4; if (this.lc.width !== w || this.lc.height !== h) { this.lc.setSize(w, h); this.li.setTexture('light'); this.li.frame.setSize(w, h); } const x0 = this.x0 - 8, y0 = this.y0 - 8; L.globalCompositeOperation = 'source-over'; const am = H.ghost ? 0x7488c0 : Z.amb2 || (Z.amb2 = [16, 8, 0].reduce((a, s) => a | Math.min(255, Math.round((Z.amb >> s & 255) * 1.28)) << s, 0)); L.fillStyle = '#' + am.toString(16).padStart(6, '0'); L.fillRect(0, 0, w, h); L.globalCompositeOperation = 'lighter';
    const put = (x, y, r, c, a = 1) => { const X = (x - x0) * k, Y = (y - y0) * k, q = r * k; if (X < -q || Y < -q || X > w + q || Y > h + q) return; L.globalAlpha = a; L.drawImage(this.st(c), X - q, Y - q, q * 2, q * 2); };
    const fk = 1 + Math.sin(GM.t * 13) * .03 + Math.sin(GM.t * 7.3) * .03; put(H.x, H.y - 20, 235, H.ghost ? 0x6fb0e0 : 0xa89c72, .95); for (const l of Z.lights) put(l[0], l[1], l[2] * (l[4] ? fk : 1), l[3], l[4] ? .8 : .7); for (const n of Z.nodes) { if (n.gone) continue; if (n.k === 'troita') put(n.x, n.y - 30, n.on ? 170 : 60, 0xffb45a, .8); if (n.k === 'portal' || n.k === 'iesire') put(n.x, n.y - 40, 130, 0xff9a4a, .8); if (n.k === 'suflet') put(n.x, n.y, 150, 0x7fe8ff, .9); if (n.k === 'iarbafiarelor') put(n.x, n.y - 10, 60, 0x60e0ff, .7); if (n.k === 'ham2' || n.k === 'par') put(n.x, n.y - 10, 80, 0xe0e0ff, .7); }
    for (const p of P) put(p.x, p.y, 60, p.own ? (p.f === 'sageata' && !p.fire ? 0x403828 : 0xff8a3a) : p.f === 'ghinda' ? 0x805020 : 0x5a90ff, .7); for (const e of E) if (e.s && e.d.glow && !e.hidden) put(e.x, e.y - 30, e.boss ? 220 : 80, e.d.glow, .55); /* every family carries a light of its own, that swells before it strikes */ for (const e of E) if (e.s && e.d.sign && !e.hidden && !e.dead && e.st !== 'sleep') { const u = e.st === 'wind' ? Math.min(1, e.t / e.d.wu) : 0, long = e.k === 'lup'; put(e.x + (H.x > e.x ? 1 : -1) * (long ? 18 : 3), e.y - e.d.h * e.sc * (long ? .7 : .74), 40 + u * 34, e.d.sign, .5 + u * .45); } for (const d of D) if (d.lt) put(d.x, d.y, 90, d.lt, .6); if (S.stage === 'soul') put(H.x - H.dir * 26, H.y - 44, 110, 0x7fe8ff, .7); L.globalAlpha = 1;
    this.lc.refresh(); this.li.setPosition(x0, y0).setDisplaySize(w / k, h / k);
  }
  st(c) { let s = this.stamp[c]; if (s) return s; s = this.stamp[c] = cv(64, 64); const g = s.getContext('2d'), G = g.createRadialGradient(32, 32, 0, 32, 32, 32), h = '#' + c.toString(16).padStart(6, '0'); G.addColorStop(0, h); G.addColorStop(.4, h + '90'); G.addColorStop(1, h + '00'); g.fillStyle = G; g.fillRect(0, 0, 64, 64); return s; }
}
const cpool = []; let cid = 0;
function makeChunk(k, i, j) { let q = cpool.pop(); if (!q) { const n = 'gr' + cid++, t = sc.textures.createCanvas(n, CH * CS, CH * CS); q = { t, im: sc.add.image(0, 0, n).setOrigin(0) }; } paintChunk(Z, i, j, q.t.getContext()); q.t.refresh(); q.im.setTint(0xb4b8bc).setPosition(i * CH, j * CH).setDisplaySize(CH + .6, CH + .6).setDepth(-1e6).setVisible(true); sc.chunks[k] = q; }
function freeChunk(k) { const q = sc.chunks[k]; q.im.setVisible(false); cpool.push(q); delete sc.chunks[k]; }
function updDrops(dt) { for (const d of D) { d.t += dt; const q = dist(d, H); if (d.k !== 'item') { if (d.t > .35 && q < 95) { const v = 330 * dt; d.x += (H.x - d.x) / q * v; d.y += (H.y - d.y) / q * v; d.s.setPosition(d.x, d.y).setDepth(d.y); } if (q < 18) d.done = pickup(d); } else if (d.t > .6 && q < 30) d.done = pickup(d); if (d.done) { drop(d.s); drop(d.s2); d.lab && d.lab.destroy(); } } D = D.filter(d => !d.done); }
function keysToInput() { const k = IN.keys, x = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), y = (k.s || k.arrowdown ? 1 : 0) - (k.w || k.arrowup ? 1 : 0); if (x || y) { const m = Math.hypot(x, y); IN.x = x / m; IN.y = y / m; IN.kb = 1; } else if (IN.kb) { IN.x = IN.y = 0; IN.kb = 0; } }
