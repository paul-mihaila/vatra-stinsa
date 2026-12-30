'use strict';
/* The powers and the plain blows that a weapon brings with it (words and numbers of the tree: ARMS in data.js). The Cleave of the axe is in skills.js, with the powers that were there before it; its Felling is here.
   BLOW: the plain blow of a weapon, when it is not the one of its class. STEP: a power that lives through its own steps; it says which drawing to show. LANDS (skills.js): a power that falls once.
   What stays on the ground or in the air after the cast is a thing in HZ with its own step (up), so it waits, ends and is cleared together with the zone; L: its pictures. */

/* ------------------------------------------------ pictures */
/* a bolt: short, thick, with an iron head */
for (let i = 0; i < 3; i++) SKFX['bolt' + i] = [44, 12, 32, 6, X => { for (let x = 0; x < [14, 18, 11][i]; x++) mist(X, -12 - x, 0, '#e8e4dc', .6 * (1 - x / 18)); X.limb(-10, 0, 4, 0, 2, 2, '#8a6440'); X.poly([3, -3, 10, 0, 3, 3], '#aab6c4', { lit: .3 }); for (const s of [-1, 1]) X.poly([-11, 0, -8, s * 3, -5, 0], '#8a3038'); X.outline(); }];
/* an icicle thrown out of the book */
for (let i = 0; i < 3; i++) SKFX['turt' + i] = [40, 12, 28, 6, X => { for (let x = 0; x < [12, 16, 10][i]; x++) mist(X, -8 - x, (x + i) % 3 - 1, '#a8d8f0', .55 * (1 - x / 16)); X.poly([-8, -2, 2, -2.4, 10, 0, 2, 2.4, -8, 2], '#8cc8e8', { lit: .4 }); X.ln(-5, -1, 5, -1, '#ffffff'); X.outline('#16283c'); }];
/* a cluster of ice standing up out of the ground */
SKFX.colt = [30, 40, 15, 35, X => { X.poly([-10, 0, -9, -11, -4, 0], '#6aa8d0', { lit: .3 }); X.poly([3, 1, 10, -14, 9, 1], '#7ab8dc', { lit: .3 }); X.poly([-5, 2, 1, -30, 5, 2], '#a8dcf4', { lit: .4 }); X.ln(0, -24, -2, -2, '#f0fcff'); X.ln(9, -11, 6, -1, '#d8f2ff'); X.outline('#16283c'); }];
/* the mark lightning falls on: a ring with three strokes, drawn flat on the ground */
SKFX.semn = [44, 32, 22, 16, X => { for (let a = 0; a < TAU; a += .02) { X.p(Math.cos(a) * 19, Math.sin(a) * 13.5, '#bfe4ff'); if (a % .8 < .5) X.p(Math.cos(a) * 15, Math.sin(a) * 10.6, '#6aa8e0'); } X.ln(3, -7, -4, 0, '#f0faff'); X.ln(-4, 0, 3, 0, '#f0faff'); X.ln(3, 0, -3, 7, '#f0faff'); }];
/* the dragon's head, green turned to blue: the one that breathes ice */
for (let i = 0; i < 2; i++) SKFX['ger' + i] = [64, 50, 28, 26, X => { zmeu(X, i, .66); for (let k = 0; k < X.d.length; k++) { const v = X.d[k]; X.d[k] = (v & 0xff0000ff | (v >>> 8 & 0xff00) | (v & 0xff00) << 8) >>> 0; } X.outline('#16283c'); }];
/* powder spilt on the ground */
for (let i = 0; i < 3; i++) SKFX['pulb' + i] = [24, 14, 12, 7, X => { const r = rng(i * 7 + 3); for (let k = 0; k < 60; k++) { const a = r() * TAU, q = Math.sqrt(r()); X.p(Math.cos(a) * q * 10, Math.sin(a) * q * 5, pick2(r, ['#1c1a22', '#3a3842', '#6a6672', '#a09ca6'])); } }];
function pick2(r, L) { return L[Math.floor(r() * L.length)]; }

/* ------------------------------------------------ what they share */
const ripe = e => !e.dead && e.s && !e.hidden && !(e.boss && e.st === 'sleep'), prime = e => ripe(e) && !e.prey, midOf = e => e.y - e.d.h * e.sc * .45;
/** an angle brought between -PI and PI */
const turnOf = a => Math.atan2(Math.sin(a), Math.cos(a));
/** a way on the screen as long as d on the ground */
const wayOf = (a, d) => { const x = Math.cos(a), y = Math.sin(a), L = d / Math.hypot(x, y / KY); return [x * L, y * L]; };
/** how near the foe e came to somebody going from X0, Y0 to X, Y, measured on the ground */
const nearWay = (e, X0, Y0, X, Y) => { const mx = X - X0, my = (Y - Y0) / KY, w = clamp(((e.x - X0) * mx + (e.y - Y0) / KY * my) / (mx * mx + my * my || 1), 0, 1); return Math.hypot(e.x - X0 - mx * w, (e.y - Y0) / KY - my * w); };
/** a thing that lasts, with its own step */
const lasting = o => { const h = { t: 0, L: [], ...o }; HZ.push(h); return h; }, dropHz = h => { drop(h.s); drop(h.s2); if (h.L) { h.L.forEach(drop); h.L = null; } };
/** a tongue of flame that stays in one place for a moment */
const lick = (x, y, z = 1, life = .34) => { const n = ri(0, 7); fx('foc' + n, x, y, life, (o, k) => sz(setF(o.s, 'foc' + (n + Math.floor(k * 5)) % 8).setAlpha(k > .6 ? (1 - k) / .4 : 1), z), y + 2); };
const SMOKE = 0x9a96a0, EARTH = [0x6a5a50, 0x8a7868, 0x4a3e3a];
/** where the muzzle is now, and which way the hero looks */
function muzzle(a) { const b = H.bw && H.bw.q ? H.bw : null, s = (b ? b.fl : Math.cos(a) < 0) ? -1 : 1, [u, w] = arrowAt(b ? b.el : Math.atan2(Math.sin(a), Math.abs(Math.cos(a))), look(), b ? b.q : undefined); return [H.x + u * s, H.y + w]; }
/** the fire and the smoke of a shot, z: how big */
function blaze(a, z = 1) { const [x, y] = muzzle(a), c = Math.cos(a), n = Math.sin(a); fx('sufl0', x, y, .13, (o, k) => { const q = muzzle(a); sz(setF(o.s, 'sufl' + Math.floor(k * 7.9)), .75 * z).setPosition(...q); }, DEEP + 2); gleam(x, y, 60 * z, 0xffa03a, .14, .8); for (let i = 0; i < 6 * z; i++) { const v = rf(20, 90) * z, q = rf(-.4, .4), l = rf(.5, 1); fx('praf0', x, y, l, (o, k) => sz(setF(o.s, 'praf' + Math.min(3, Math.floor(k * 4))).setTint(SMOKE).setAlpha(.6 * (1 - k)).setPosition(x + (c - n * q) * v * (1 - (1 - k) ** 2), y + (n + c * q) * v * (1 - (1 - k) ** 2) - 16 * k), 1 + k), DEEP + 1); } }
/** the grains of shot: short pale streaks in a fan */
function grains(a, r, w, n) { const [x, y] = muzzle(a); for (let i = 0; i < n; i++) { const [u, v] = wayOf(a + ((i + .5) / n * 2 - 1) * w + rf(-.04, .04), r * rf(.75, 1)), q = Math.atan2(v, u); fx('px', x, y, .12, (o, k) => sz(o.s.setTint(k < .4 ? 0xfff0c0 : 0xb0a498).setRotation(q).setPosition(x + u * k, y + v * k).setAlpha(1 - k * .6), 1.6, .18), DEEP + 1); } }
/** everyone in a slice of the ground whom nothing covers */
const inOpen = (a, r, w) => inSlice(H.x, H.y, a, r, w).filter(e => !blockedLine(H.x, H.y, e.x, e.y));
const upon = h => H === h && !h.dead;

/* ------------------------------------------------ the plain blows */
/** fire that grows: every lash adds to the burn, three times at most */
const kindle = e => { if (!e.dead) e.jr = Math.min(3, (e.burn > 0 ? e.jr || 0 : 0) + 1); };
const BLOW = {
  arbaleta(a, t, big) { AU.p('xbow'); loose(a, 580, { f: 'bolt0', film: 'bolt', own: 1, mul: heft(), b: 1, life: .55, r: 11, pierce: big ? 99 : 0, sc: big ? 1.35 : 0, cr: H.pur > 0, kb: 120 }, t && !t.dead ? t : null); H.pur = 0; },
  /** the nearer, the harder: 1.25 at arm's length, .5 at the end of its reach */
  pusca(a, t, big) { const w = big ? .66 : .42, cr = H.pur > 0; H.pur = 0; AU.p('gun'); shake(2.5); blaze(a, big ? 1.3 : 1); grains(a, 140, w, big ? 11 : 7); for (const e of inOpen(a, RANGE.pusca + 8, w)) { hitFoe(e, heft() * (big ? 1.4 : 1) * clamp(1.25 - (dist(e, H) - 45) / 90 * .75, .5, 1.25), { b: 1, cr, kb: 170 }); if (H.dead) return; pock(e.x, midOf(e), a, 1); } },
  carte(a, t, big) { AU.p('ice'); const n = big ? 5 : 3, x = H.x + H.dir * 20, y = H.y - 36, q = t && !t.dead ? Math.atan2(t.y - 20 - y, t.x - x) : a; for (let i = 0; i < n; i++) shoot(x, y, q + (i - (n - 1) / 2) * .15, 400, { f: 'turt0', film: 'turt', own: 1, mul: .42, b: 1, life: .52, r: 9, slow: 1.2, kb: 20 }); gleam(x, y, 26, 0x9fdcff, .14, .6); },
  nuia(a, t, big) {
    AU.p('p_foc'); const r = RANGE.nuia, x = H.x + H.dir * 34, y = H.y - 50, hit = big ? E.filter(e => ripe(e) && dist(e, H) < 112 + e.r && !blockedLine(H.x, H.y, e.x, e.y)) : inOpen(a, r + 10, .2).sort((p, q) => dist(p, H) - dist(q, H)).slice(0, 3), end = !big && t && !t.dead ? [t.x, midOf(t)] : [H.x + Math.cos(a) * r, H.y - 22 + Math.sin(a) * r * KY];
    if (big) for (let i = 0; i < 26; i++) { const q = a + i / 26 * TAU * H.dir; later2(i * .006, () => lick(H.x + Math.cos(q) * 82, H.y - 6 + Math.sin(q) * 82 * KY, .8, .26)); }
    else { const dx = end[0] - x, dy = end[1] - y, L = Math.hypot(dx, dy) || 1, n = Math.ceil(L / 7), w = rf(-1, 1) > 0 ? 11 : -11; for (let i = 0; i <= n; i++) { const k = i / n, s = Math.sin(k * Math.PI * 1.5) * w * (1 - k * .6), X = x + dx * k - dy / L * s, Y = y + dy * k + dx / L * s; fx('sufl1', X, Y, .1 + k * .1, (o, q) => sz(setF(o.s, 'sufl' + Math.min(7, Math.floor(q * 6) + (k < .5 ? 2 : 0))).setAlpha(1 - q * .5), .3 + .16 * k), DEEP + 1); } gleam(...end, 34, 0xff9a3a, .16, .7); }
    for (const e of hit) { hitFoe(e, big ? .9 : .75, { b: 1, burn: 2.6, kb: 40 }); if (H.dead) return; kindle(e); }
  }
};
/** what his steps gathered goes off around him: ice from the book, fire from the wand */
function pulseOf(h) { const b = held(), ice = b === 'carte'; ringFx(h.x, h.y, 96, ice ? 0xa8e4ff : 0xff8a3a, .3); AU.p(ice ? 'ice' : 'p_foc'); for (let i = 0; i < 12; i++) { const q = i / 12 * TAU, x = h.x + Math.cos(q) * 70, y = h.y + Math.sin(q) * 70 * KY; if (ice) spikes(x, y, .9); else lick(x, y, .9); } for (const e of E) if (ripe(e) && dist(e, h) < 96 + e.r && !blockedLine(h.x, h.y, e.x, e.y)) { hitFoe(e, .9, ice ? { slow: 2 } : { burn: 3 }); if (h.dead) return; } }
const spikes = (x, y, z = 1) => { const f = R() < .5; fx('tand0', x, y, .34, (o, k) => sz(setF(o.s, 'tand' + Math.min(3, Math.floor(k * 4))).setFlipX(f).setAlpha(k > .7 ? (1 - k) / .3 : 1), z), y + 2); };

/** a blade of ice that grows out of the ground, stands, and breaks */
const crest = (x, y, z = 1) => { const f = R() < .5, h = z * rf(.8, 1.2); fx('colt', x, y, .46, (o, k) => { sz(o.s.setAlpha(k > .75 ? (1 - k) / .25 : 1), h * (f ? -1 : 1), h * Math.min(1, k * 7)); if (k > .75 && !o.b) { o.b = 1; if (R() < .35) spikes(x, y, .7); } }, y + 2); };

/* ------------------------------------------------ the axe */
/* at: when it lands, far: how far a man flies, far2: whoever he sends flying in his turn, T: how long the flight takes */
const FELL = { at: .16, end: .54, r: 125, near: 34, reach: 74, v: 560, mul: 2.4, heavy: 3.6, bowl: 1.6, far: 180, far2: 115, T: .42 };
/** how far a foe leans back while he flies; only the picture */
const bent = e => { const k = (GM.t - (e.ft0 ?? -9)) / FELL.T; return k < 1 ? Math.sin(k * Math.PI) * .95 * e.fdx : 0; };
/** whom he fells: the one near him with the most foes behind, in the way he would fly; the nearest among equals */
function toFell() {
  const L = E.filter(e => prime(e) && e.k !== 'umbra' && inSight(e) && !blockedLine(H.x, H.y, e.x, e.y)), n = e => { if (heavy(e)) return 0; const a = Math.atan2(e.y - H.y, e.x - H.x), X = Math.cos(a) * FELL.far, Y = Math.sin(a) * FELL.far; return L.filter(q => q !== e && (q.x - e.x) * X + (q.y - e.y) * Y > 0 && nearWay(q, e.x, e.y, e.x + X, e.y + Y) < q.r + e.r + 6).length; };
  return L.filter(e => dist(e, H) - e.r < FELL.r).map(e => [e, n(e)]).sort((p, q) => q[1] - p[1] || dist(p[0], H) - dist(q[0], H)).map(p => p[0])[0];
}
/** the blow itself. The heavy ones stay where they are and take it all */
function strikeDown(h, c) {
  const e = c.e && ripe(c.e) && dist(c.e, h) - c.e.r < FELL.reach && !blockedLine(h.x, h.y, c.e.x, c.e.y) ? c.e : null, a = e ? Math.atan2(e.y - h.y, e.x - h.x) : c.a, d = h.dir; AU.p('swing'); fx('sm0', h.x + Math.cos(a) * 8, h.y - 28 + Math.sin(a) * 8, .2, (o, k) => sz(setF(o.s, 'sm' + Math.min(4, Math.floor(k * 5))).setRotation(a), 1.15, 1.15 * d), DEEP + 1); if (!e) return;
  const big = heavy(e), y = midOf(e); shake(big ? 6 : 8); GM.slow = .07; AU.p('chop', e); AU.p('p_izb'); fx('cresta0', e.x, y, .2, (o, k) => sz(setF(o.s, 'cresta' + Math.min(2, Math.floor(k * 3))).setRotation(a + Math.PI / 2), 1.9), DEEP + 4); spark(e.x, y, 0xfff0d0, 1); rocks(e.x, e.y, 5, [0x8a7868, 0x6a5a50, 0xb8a894]);
  if (big) hitFoe(e, FELL.heavy, { sk: 1, src: 'b', stun: .6, kb: 0 }); else hurl(e, a, FELL.far, FELL.mul, new Set([e]), 1);
}
/** a foe thrown off his feet: he flies, and bowls over whoever stands in the way. A dead one flies as well: then only his picture does (fling), and an empty body goes ahead of it and strikes. met: who was struck already */
function hurl(e, a, far, mul, met, first) {
  const X = Math.cos(a) * far, Y = Math.sin(a) * far, ghost = { x: e.x, y: e.y, r: e.r }, n0 = Math.ceil(far / 6); let short = false; for (let i = 0; i < n0 && !short; i++) { const x = ghost.x, y = ghost.y; move(ghost, X / n0, Y / n0); if (Math.hypot(ghost.x - x - X / n0, ghost.y - y - Y / n0) > .5) { ghost.x = x; ghost.y = y; short = true; } } /* where the way is shut he stops: he does not slide along it */
  const to = [ghost.x, ghost.y], x0 = e.x, y0 = e.y, b = { x: x0, y: y0, r: e.r }, own = new Set(); e.up = e.ft0 = GM.t; e.fdx = X < 0 ? -1 : 1; e.fling = b; e.kx = e.ky = 0; e.dash = null; hitFoe(e, mul, { sk: 1, src: 'b', stun: 1, kb: 0 }); if (!H || H.dead) return; if (!e.dead) e.fling = null; let n = 0, tr = 0, u0 = 0; const L = Math.hypot(to[0] - x0, to[1] - y0);
  lasting({ kind: 'zbor', up(q, dt) {
    const k = Math.min(1, q.t / FELL.T), u1 = 1 - (1 - k) ** 1.7, T = S.tree, m = Math.max(1, Math.ceil((u1 - u0) * L / 6)); tr -= dt; if (tr <= 0) { tr = .035; puff(b.x, b.y, 1, 40, 0xb8a894, 6); }
    for (let i = 1; i <= m && !q.done; i++) { const u = u0 + (u1 - u0) * i / m; b.x = x0 + (to[0] - x0) * u; b.y = y0 + (to[1] - y0) * u; if (!e.dead && e.s) { e.x = b.x; e.y = b.y; e.stun = Math.max(e.stun, .4); } /* in short steps, so that he meets them in their order on any phone */
      for (const o of E) { if (o === e || own.has(o) || !ripe(o) || o.k === 'umbra' || dist(o, b) > o.r + b.r + 5) continue; const hv = heavy(o), old = met.has(o); if (old && !hv) continue; own.add(o); met.add(o); const w = Math.atan2(o.y - b.y, o.x - b.x); AU.p('chop', o); shake(4); spark(o.x, midOf(o), 0xffe8c0, .8); puff(o.x, o.y, 4, 70, 0xb8a894);
        if (!hv && T.b1 && first && n < 2) { n++; hurl(o, a + clamp(turnOf(w - a), -.7, .7), FELL.far2, FELL.bowl, met, 0); } else if (!old) { if (!hv) o.up = GM.t; hitFoe(o, FELL.bowl, { sk: 1, src: 'b', stun: .9, kb: 0 }); if (!hv && !o.dead) { o.kx = Math.cos(w) * 130; o.ky = Math.sin(w) * 95; } } if (!H || H.dead) return; if (hv) { wham(e, b, T.b2, a); q.done = 1; break; } } }
    u0 = u1; if (k >= 1 && !q.done) { q.done = 1; if (short) wham(e, b, T.b2, a); else { shake(3); puff(b.x, b.y, 7, 110, 0xb8a894); } } if (q.done && !e.dead && e.s && !fits(e.x, e.y)) [e.x, e.y] = freeSpot(e.x, e.y);
  } });
}
/** he is stopped by a wall, or by somebody too heavy to fall. With its form that breaks him */
function wham(e, b, hard, a) { AU.p('lu_zid', b); shake(hard ? 8 : 4); puff(b.x, b.y, 9, 120, 0xb0a498); rocks(b.x, b.y, hard ? 10 : 5, [0x6a6a72, 0x4a4a52, 0x8a8a92]); if (!hard) return; cracks(b.x, b.y, .5, 1.6); if (e.dead || !e.s) return; fx('cresta0', e.x, midOf(e), .2, (o, k) => sz(setF(o.s, 'cresta' + Math.min(2, Math.floor(k * 3))).setRotation(a + Math.PI / 2), 1.7), DEEP + 4); hitFoe(e, 3, { sk: 1, src: 'b', stun: 1.8, kb: 0 }); }

/* ------------------------------------------------ the sabre */
const STRAP = { go: .14, fly: .18, turn: .5, len: 195, near: 17 }, SEVEN = { n: 7, go: .12, gap: .085, hold: .2, end: .26, r: 130, on: 150, near: 40, reach: 92, v: 620, mul: .6, last: 1.8 };
/* ------------------------------------------------ the crossbow, the flintlock */
const PIN = { back: 125, T: 1.6 }, LANE = { at: .4, gap: .2, gap3: .14, n: 8, n3: 12, w: 24 }, BLAST = { r: 138, w: .55 }, BALL = { len: 330, w: 26 }, POWDER = { T: 2, gap: 13, r: 34, run: .035 };
/* ------------------------------------------------ lightning, ice, fire */
const MARK = { T: .75, r: 175, leap: 82, leap2: 125 }, STORM = { T: 4, gap: .36, r: 195 }, WAVE = { at: .3, gap: .42, len: 235, fly: .42, w: .46 }, JAR = { warn: .4, r: 58, T: 3 };

const STEP = {
  /** a short flat blow. He takes the last steps to him by himself, unless the thumb leads him elsewhere. c.w: how long that took */
  dobor(h, c, dt) {
    const D = FELL, led = Math.hypot(IN.x, IN.y) > .12; if (c.w === undefined) { c.w = 0; c.e = toFell(); if (!c.e) h.cd[1] = Math.min(h.cd[1], 1.5 * (1 - ST.cdr / 100)); }
    if (!c.hit) { const e = c.e; if (e && ripe(e)) { const dx = e.x - h.x, dy = e.y - h.y, L = Math.hypot(dx, dy) || 1, far = L - e.r - D.near; h.dir = dx >= 0 ? 1 : -1; h.fd = d8(dx, dy); if (far > 0 && !led) { const s = Math.min(far, D.v * dt) * (h.grab || 1); move(h, dx / L * s, dy / L * s, 9); if (far > 24 && c.w < .22) { c.w += dt; c.t = Math.min(c.t, D.at - .02); } } } if (c.t >= D.at) { c.hit = 1; strikeDown(h, c); if (!upon(h)) return null; } }
    if (c.t >= D.end) { h.cast = null; return null; } return 'hc' + Math.min(REAP - 1, Math.floor(c.t / D.end * REAP));
  },
  /** he darts through them all; with the first form he comes back the way he went */
  strap(h, c) {
    const t = c.t, D = STRAP, two = S.tree.a1; if (t < D.go) return 'hq0';
    const leg = (dx, dy, a) => { c.S = new Set(); c.p = 0; c.v = [dx, dy]; c.from = [h.x, h.y]; h.dir = Math.cos(a) >= 0 ? 1 : -1; h.fd = d8(Math.cos(a), Math.sin(a)); AU.p('swing'); AU.p('rush'); puff(h.x, h.y, 7, 90, 0xb0a4a0, 5); };
    if (!c.hit) { c.hit = 1; leg(...wayOf(c.a, D.len), c.a); } if (two && !c.two && t >= D.turn) { c.two = 1; const dx = c.from[0] - h.x, dy = c.from[1] - h.y; leg(dx, dy, Math.hypot(dx, dy) > 4 ? Math.atan2(dy, dx) : c.a + Math.PI); }
    const p = clamp((t - (c.two ? D.turn : D.go)) / D.fly, 0, 1); if (p > c.p) {
      const X0 = h.x, Y0 = h.y, k = (p - c.p) * (h.grab || 1), first = !c.p, a = Math.atan2(c.v[1], c.v[0]); c.p = p; move(h, c.v[0] * k, c.v[1] * k, 9); h.inv = Math.max(h.inv, .1); const n = Math.hypot(h.x - X0, h.y - Y0);
      if (first || dist(h, c.g) > 24) { c.g = { x: h.x, y: h.y }; const f = h.dir < 0, x = h.x, y = h.y; fx('dot', x, y, .26, (o, q) => setF(o.s, 'hq1').setFlipX(f).setTintFill(0xd8d4cc).setAlpha(.42 * (1 - q)), y - 2); } if (n > 2) fx('px', (X0 + h.x) / 2, (Y0 + h.y) / 2 - 34, .2, (o, q) => sz(o.s.setRotation(a).setTint(0xf4f0e6).setAlpha(.7 * (1 - q)), n / 7 + .6, .3 * (1 - q)), DEEP);
      const along = e => (e.x - X0) * c.v[0] + (e.y - Y0) * c.v[1] / KY / KY; for (const e of E.filter(e => ripe(e) && !c.S.has(e) && nearWay(e, X0, Y0, h.x, h.y) < e.r + D.near).sort((p, q) => along(p) - along(q))) { const heart = S.tree.a2 && !c.S.size; c.S.add(e); fx('cresta0', e.x, midOf(e), .16, (o, q) => sz(setF(o.s, 'cresta' + Math.min(2, Math.floor(q * 3))).setRotation(a), heart ? 1.6 : 1.15), DEEP + 4); if (heart) { shake(5); GM.slow = .05; } hitFoe(e, (heart ? 3.8 : 1.9) * (c.two ? .8 : 1), { sk: 1, src: 'a', stun: heart ? 1.1 : .55, kb: 0 }); if (!upon(h)) return null; }
    }
    const at = c.two ? D.turn : D.go, on = t - at; if (two && !c.two) return on < D.fly ? 'hq1' : 'hq0'; if (on >= D.fly + .2) h.cast = null; return on < D.fly ? 'hq1' : on < D.fly + .1 ? 'hq2' : 'hq3';
  },
  /** seven cuts on the stoutest foe near him. He steps up to him by himself, unless the thumb leads him elsewhere. c.k: cuts given, c.at: when the next one comes, c.w: how long he has been stepping up */
  sapte(h, c, dt) {
    const D = SEVEN, led = Math.hypot(IN.x, IN.y) > .12, stop = () => { c.k = D.n; c.fin = c.t + .12; }; if (!c.at) { c.at = D.go; c.k = c.w = 0; c.e = stoutest(D.r); if (!c.e) h.cd[1] = Math.min(h.cd[1], 1.5 * (1 - ST.cdr / 100)); /* cuts at nobody cost little */ c.air = !c.e; }
    if (c.k < D.n && !c.air && !ripe(c.e)) { c.e = S.tree.b1 && c.e.dead ? stoutest(D.on) : null; c.w = 0; if (c.e) c.at = Math.max(c.at, c.t + .06); else stop(); }
    if (c.e && c.k < D.n && ripe(c.e)) { const e = c.e, dx = e.x - h.x, dy = e.y - h.y, L = Math.hypot(dx, dy) || 1, far = L - e.r - D.near; h.dir = dx >= 0 ? 1 : -1; h.fd = d8(dx, dy); if (far > 0 && !led) { const s = Math.min(far, D.v * dt) * (h.grab || 1); move(h, dx / L * s, dy / L * s, 9); if (far > 30 && c.w < .25) { c.w += dt; c.at = Math.max(c.at, c.t + .03); } } }
    while (c.k < D.n && c.t >= c.at) { c.hit = 1; slit(h, c); if (!upon(h)) return null; c.k++; if (c.k >= D.n) { c.fin = c.at + D.end; break; } c.at += c.k === D.n - 1 ? D.hold : D.gap; if (!c.air && !ripe(c.e)) break; }
    if (c.k >= D.n && c.t >= c.fin) { h.cast = null; return null; } const p = c.k >= D.n ? c.fin - c.t > .1 ? 5 : 1 : !c.k ? 0 : c.k === D.n - 1 && c.at - c.t < D.hold - .05 ? 4 : 1 + (c.k - 1) % 3; return led ? 'hm' + (p * 4 + (Math.floor(h.wt * 8) % 8 >> 1)) : 'hy' + p;
  },
  /** bolt after bolt along one line. c.N: how many in all */
  culoar(h, c) {
    const three = S.tree.b1, gap = three ? LANE.gap3 : LANE.gap; if (c.t < LANE.at) return 'ha4'; if (!c.hit) { c.hit = 1; c.k = 0; c.N = three ? LANE.n3 : LANE.n; }
    while (c.k < c.N && c.t >= LANE.at + c.k * gap) { const o = three ? ((c.k + 1) % 3 - 1) * LANE.w : 0; c.k++; AU.p('xbow'); const p = loose(c.a, 620, { f: 'bolt0', film: 'bolt', own: 1, mul: three ? .75 : .95, sk: 1, src: 'b', life: .5, r: 10, pierce: 99, kb: 50, quiet: c.k & 1 }, null, Math.cos(c.a), Math.sin(c.a)); p.x -= Math.sin(c.a) * o; p.y += Math.cos(c.a) * o * KY; }
    if (c.k >= c.N && c.t >= LANE.at + c.N * gap && !P.some(p => p.own && p.src === 'b' && !p.done)) h.cast = null; /* till the last bolt has landed: a foe slain by it still gives two more */ return 'ha5';
  },
  /** the dragon of ice breathes over his shoulder, wave after wave. c.more: those earned by the last form */
  gheata(h, c) {
    if (c.t < WAVE.at) return 'ha4'; if (!c.hit) { c.hit = 1; c.k = 0; c.more = 0; frostHead(h, c); } const n = 3 + (S.tree.b1 ? 1 : 0) + c.more;
    while (c.k < n && c.t >= WAVE.at + c.k * WAVE.gap) { iceWave(c, c.k); c.k++; } if (c.k >= n && c.t >= WAVE.at + (n - 1) * WAVE.gap + WAVE.fly + .08) h.cast = null; return 'ha6';
  }
};
/** the foe with the most life left near the hero, in the open */
const stoutest = r => E.filter(e => prime(e) && e.k !== 'umbra' && dist(e, H) - e.r < r && inSight(e) && !blockedLine(H.x, H.y, e.x, e.y)).sort((p, q) => q.hp - p.hp || dist(p, H) - dist(q, H))[0];
/** one of the seven: the blade's arc, the line it leaves across him, the harm. The last one is heavy, and with its other form twice as heavy on whoever has under half his life */
function slit(h, c) {
  const D = SEVEN, last = c.k === D.n - 1, e = c.e, a = e ? Math.atan2(e.y - h.y, e.x - h.x) : c.a, z = last ? 1.25 : .8, s = (c.k & 1 ? -1 : 1) * h.dir, a0 = a + (last ? 0 : [.3, -.35, .1, -.2, .4, -.1][c.k]), x = h.x + Math.cos(a) * 6, y = h.y - 30 + Math.sin(a) * 6; AU.p('swing');
  fx('sl0', x, y, last ? .2 : .13, (o, k) => sz(setF(o.s, 'sl' + Math.min(4, Math.floor(k * 5))).setRotation(a0), z, s * z), DEEP + 1); if (!e || dist(e, h) - e.r > D.reach || blockedLine(h.x, h.y, e.x, e.y)) return;
  const deep = last && S.tree.b2 && e.hp < e.mhp / 2, w = last ? .75 * h.dir : c.k * 2.4 + .5, X = e.x, Y = midOf(e); fx('px', X, Y, last ? .3 : .34, (o, k) => sz(o.s.setRotation(w).setTint(last ? 0xfffbe8 : 0xe8ecf4).setAlpha(.9 * (1 - k)), last ? 9 : 5.5, (last ? .45 : .28) * (1 - k)), DEEP + 3); if (last) { fx('cresta0', X, Y, .18, (o, k) => sz(setF(o.s, 'cresta' + Math.min(2, Math.floor(k * 3))).setRotation(w), deep ? 2 : 1.5), DEEP + 4); shake(deep ? 6 : 4); GM.slow = .05; }
  hitFoe(e, last ? D.last * (deep ? 2 : 1) : D.mul, { sk: 1, src: 'b', stun: last ? .5 : 0, kb: last ? 110 : 0 });
}

/* ------------------------------------------------ the powers that fall once */
/** a bolt has gone in: he stops where he is, and a rope runs from him to whoever stood behind him. Both are held until it gives way */
function pinned(e, p) {
  const T = PIN.T + (S.tree.a2 ? 1 : 0), a = Math.atan2(p.vy, p.vx); AU.p('chop', e); puff(e.x, e.y, 5, 60, 0xa8987e); if (e.dead) return; if (!heavy(e)) { e.kx = e.ky = 0; e.dash = null; }
  const q = E.filter(q => q !== e && prime(q) && dist(q, e) < PIN.back + q.r && Math.abs(turnOf(Math.atan2(q.y - e.y, q.x - e.x) - a)) < .75 && !blockedLine(e.x, e.y, q.x, q.y)).sort((m, n) => dist(m, e) - dist(n, e))[0]; if (q) hitFoe(q, p.mul * .6, { sk: 1, src: 'a', stun: heavy(q) ? 0 : T, kb: 0 });
  const tied = q && !q.dead, held1 = o => !o.dead && o.s && !o.hidden, h = lasting({ kind: 'cui', T, up(h) {
    if (!held1(e) || h.t >= T || heavy(e) && h.t > .8) { h.done = 1; return; } const y = midOf(e), two = tied && held1(q); h.L[0].setPosition(e.x, y).setDepth(e.y + 1);
    const x1 = two ? q.x : e.x, y1 = two ? midOf(q) : y, l = Math.hypot(x1 - e.x, y1 - y), n = two ? Math.max(1, Math.ceil(l / 9)) : 0, w = Math.atan2(y1 - y, x1 - e.x); while (h.L.length < n + 1) h.L.push(spr('sfoara', 0, 0)); for (let i = 1; i < h.L.length; i++) { const s = h.L[i], k = (i - .5) / n; s.setVisible(i <= n); if (i <= n) sz(s.setPosition(e.x + (x1 - e.x) * k, y + (y1 - y) * k + Math.sin(k * Math.PI) * 4).setRotation(w).setDepth(Math.max(e.y, q.y) + 1), (l / n + 1.5) / 10, 1); }
  } }); h.L.push(sz(spr('bolt1', e.x, midOf(e), e.y + 1).setRotation(a), S.tree.a2 ? 1.4 : 1.1));
}
/** a mark on the ground under somebody; when its time comes lightning falls there and leaps to those beside him. c: the cast, so that nobody is leapt at twice */
function mark(e, c, big) {
  lasting({ kind: 'semn', x: e.x, y: e.y, T: MARK.T, s: sz(spr('semn', e.x, e.y, FLOOR + 6), big ? 1.7 : 1), up(h) {
    if (ripe(e)) { h.x = e.x; h.y = e.y; } sz(h.s.setPosition(h.x, h.y).setAlpha(.45 + .55 * Math.abs(Math.sin(h.t * 14))), (big ? 1.7 : 1) * (1.5 - .5 * Math.min(1, h.t / h.T))); if (h.t < h.T) return; h.done = 1; AU.p('p_grind'); AU.p('zap'); shake(big ? 8 : 3);
    const { x, y } = h; bolt(x + rf(-30, 30), y - 230, x, y - 8, 0x8fd0ff, big ? .34 : .26, big ? 4 : 2.6); spark(x, y - 14, 0xd8f0ff, big ? 1.7 : 1); ringFx(x, y, big ? 90 : 44, 0x9fd8ff, .3); cracks(x, y, big ? .5 : .24, 1.4); rocks(x, y, big ? 12 : 4, EARTH);
    const say = (q, m, st) => { q.sem = GM.t + 4; hitFoe(q, m, { sk: 1, src: 'a', stun: st }); }; if (ripe(e)) say(e, big ? 4.4 : 2.2, big ? 1 : .35); if (H.dead) return; let n = 0;
    for (const q of E) if (q !== e && ripe(q) && !c.L.includes(q) && !c.J.has(q) && dist(q, h) < (big ? MARK.leap2 : MARK.leap) + q.r && !blockedLine(x, y, q.x, q.y)) { c.J.add(q); if (n++ < 6) bolt(x, y - 20, q.x, midOf(q), 0x5aa8ff, .22, 1.5); say(q, big ? 1.3 : .8, 0); if (H.dead) return; }
  } });
}
/** the dragon of the storm goes round above him and strikes by itself, somebody else each time */
function storm() {
  for (const q of HZ) if (q.kind === 'furt') q.done = 1;   const n = 14, h = H, s = lasting({ kind: 'furt', T: STORM.T + (S.tree.b1 ? 1.5 : 0), nx: .3, last: null, own: h, up(q, dt) {
    if (H !== h || h.dead || mySk()[1].i !== 'furtuna' || q.t >= q.T) { q.done = 1; return; } const al = Math.min(1, q.t * 4, (q.T - q.t) * 3), at = i => { const a = q.t * 2.6 - i * .2; return [h.x + Math.cos(a) * 50, h.y - 104 + Math.sin(a) * 15 + Math.sin(a * 2 + 1) * 4, Math.sin(a), a]; };
    q.L[n + 1].setPosition(h.x, h.y - 126 + Math.sin(q.t * 2) * 2).setAlpha(.72 * al).setDepth(h.y - 90); setF(q.L[n + 1], 'nor' + Math.floor(GM.t * 6) % 4);
    for (let i = 1; i <= n; i++) { const [x, y, z] = at(i); q.L[i].setPosition(x, y).setDepth(h.y + z * 60).setAlpha(al); } const [x, y, z, a] = at(0); setF(q.L[0], q.fl > GM.t ? 'zmeu1' : 'zmeu0').setPosition(x, y).setFlipX(Math.sin(a) > 0).setDepth(h.y + z * 60 + 2).setAlpha(al); sz(q.L[0], .8); if (R() < dt * 5) crackle(x, y, 12, 0x8fd0ff);
    q.nx -= dt; if (q.nx > 0) return; q.nx += STORM.gap; const L = E.filter(e => prime(e) && dist(e, h) < STORM.r + e.r && inSight(e) && !blockedLine(h.x, h.y, e.x, e.y)), o = L.length > 1 ? L.filter(e => e !== q.last) : L, e = o.length ? pick(o) : null; if (!e) { q.nx = .1; return; }
    q.last = e; q.fl = GM.t + .16; AU.p('zap'); bolt(x, y, e.x, midOf(e), 0x8fd0ff, .22, 2); spark(e.x, midOf(e), 0xbfe8ff, .9); hitFoe(e, .75, { sk: 1, src: 'b' });
  } }); for (let i = 0; i <= n; i++) s.L.push(sz(spr(i ? 'inel' + Math.max(2, 7 - Math.floor(i / 2.6)) : 'zmeu0', h.x, h.y).setAlpha(0), .62)); s.L.push(sz(spr('nor0', h.x, h.y).setAlpha(0), .72));
}
const stormy = () => HZ.find(h => h.kind === 'furt' && !h.done);
/** the head of the dragon of ice, for as long as it breathes */
function frostHead(h, c) { const s = lasting({ kind: 'cap', up(q) { const on = H === h && h.cast === c && !h.dead; q.al = clamp((q.al || 0) + (on ? .12 : -.12), 0, 1); if (H !== h || !on && !q.al) { q.done = 1; return; } const x = Math.cos(c.a), y = Math.sin(c.a); setF(q.L[0], c.t % WAVE.gap < .3 ? 'ger1' : 'ger0').setPosition(h.x + x * 26, h.y - 78 + y * 22 + Math.sin(GM.t * 7) * 2).setFlipX(x < 0).setRotation(clamp(y, -.6, .6) * (x < 0 ? -1 : 1) * .7).setAlpha(q.al).setDepth(h.y + (y < 0 ? -2 : 30)); } }); s.L.push(spr('ger0', h.x, h.y - 78).setAlpha(0)); AU.p('p_balaur'); }
/** one wave of ice, going out over the ground from where he stands. i: which one; the second freezes */
function iceWave(c, i) {
  const x = H.x, y = H.y, a = c.a, b = flatA(a), hit = new Set(); AU.p('ice'); AU.p('p_grind'); shake(2.5);
  lasting({ kind: 'val', p: 0, up(h) {
    const p = Math.min(1, h.t / WAVE.fly), r0 = h.p * WAVE.len, r = p * WAVE.len; for (let q = Math.ceil(r0 / 20); q * 20 <= r; q++) if (q > 1) for (let n = Math.min(3, Math.ceil(q / 4)), k = -n; k <= n; k++) { const o = b + k / n * WAVE.w * .9 + rf(-.03, .03), X = x + Math.cos(o) * q * 20, Y = y + Math.sin(o) * q * 20 * KY; if ( !blockedLine(x, y, X, Y)) crest(X, Y, i === 1 ? 1.25 : 1); }
    for (const e of inSlice(x, y, a, r, WAVE.w)) if (!hit.has(e) && !blockedLine(x, y, e.x, e.y)) { hit.add(e); const ice = i === 1; if (ice && !e.boss) { const s = e; fx('bob2', s.x, s.y, 1.2, (o, k) => sz(o.s.setTint(0xc8f0ff).setAlpha(s.dead ? 0 : .5 * (k > .8 ? (1 - k) / .2 : 1)).setPosition(s.x, s.y), 2.6, 1.7), s.y + 3); } hitFoe(e, 1.3, { sk: 1, src: 'b', slow: 2, stun: ice ? 1.3 : 0, kb: 30 }); if (H.dead) { h.done = 1; return; } }
    h.p = p; if (p >= 1) h.done = 1;
  } });
}
/** the ground bursts, then goes on burning. S1: whom this cast has burst under already */
function hearth(x, y, r, T, mul, S1) {
  lasting({ kind: 'jar', x, y, r, T: JAR.warn + T, tk: 0, s: flat(spr('zona', x, y, FLOOR + 2), r / 60).setTint(0xff7a2a), up(h, dt) {
    if (h.t < JAR.warn) { h.s.setAlpha(.35 + .5 * h.t / JAR.warn); if (R() < dt * 30) burst(x + rf(-r, r) * .6, y + rf(-r, r) * .4, 1, 0xff9a3a, 50, 'spark'); return; }
    if (!h.on) { h.on = 1; h.s.setAlpha(.3); AU.p('p_foc'); AU.p('p_izb'); shake(6); gleam(x, y - 20, r * 1.6, 0xff8a2a, .3, .8); fx('crapa1', x, y, T + .3, (o, k) => sz(o.s, r / 105).setAlpha(Math.min(1, (1 - k) * 3)), FLOOR + 3); rocks(x, y, 10, [0x6a5a50, 0xc85a22, 0x4a3e3a]); for (let i = 0; i < 12; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r * .8, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q * KY; lick(X, Y, rf(1.2, 2), rf(.35, .6)); } for (const e of E) if (ripe(e) && !S1.has(e) && dist(e, h) < r + e.r && !blockedLine(x, y, e.x, e.y)) { S1.add(e); hitFoe(e, mul, { sk: 1, src: 'a', burn: 3, stun: .35 }); if (H.dead) return; } }
    if (R() < dt * r * .34) { const a = R() * TAU, q = Math.sqrt(R()) * r * .9; lick(x + Math.cos(a) * q, y + Math.sin(a) * q * KY, rf(.8, 1.3), rf(.3, .5)); } h.tk += dt; while (h.tk >= .5) { h.tk -= .5; for (const e of E) if (ripe(e) && dist(e, h) < r + e.r && !blockedLine(x, y, e.x, e.y)) { hitFoe(e, .35, { sk: 1, src: 'a', burn: 1.2, quiet: 1 }); if (H.dead) return; } }
    if (h.t > h.T - .3) h.s.setAlpha(Math.max(0, h.T - h.t)); if (h.t >= h.T) h.done = 1;
  } });
}
/** powder spilt behind him for a while, then lit at the end where he began. pts: where it lies */
function layPowder() {
  const h = H, r = POWDER.r * (S.tree.b1 ? 4 / 3 : 1), hit = new Set(); lasting({ kind: 'dara', T: POWDER.T, own: h, pts: [], up(q, dt) {
    if (H !== h || h.dead || mySk()[1].i !== 'dara') { q.done = 1; return; }
    if (q.t < q.T) { const w = q.pts[q.pts.length - 1]; if (!w || dist(w, h) >= POWDER.gap) { const n = w ? Math.min(12, Math.floor(dist(w, h) / POWDER.gap)) : 1, p0 = w || h; for (let i = 1; i <= n; i++) { const X = p0.x + (h.x - p0.x) * i / n, Y = p0.y + (h.y - p0.y) * i / n; q.pts.push({ x: X, y: Y }); q.L.push(sz(spr('pulb' + ri(0, 2), X, Y, FLOOR + 5), S.tree.b1 ? 1.35 : 1)); } } if (S.tree.b2 && R() < dt * 16) puff(h.x + rf(-12, 12), h.y - rf(4, 30), 1, 24, SMOKE, 16); return; }
    if (!q.lit) { q.lit = 1; q.k = 0; q.t0 = q.t; AU.p('gun'); } while (q.k < q.pts.length && q.t - q.t0 >= q.k * POWDER.run) {
      const p = q.pts[q.k]; q.L[q.k].setVisible(false); if (!(q.k & 1)) { lick(p.x, p.y, S.tree.b1 ? 1.9 : 1.45, .5); rocks(p.x, p.y, 1, [0xff9a3a, 0x4a3e3a]); puff(p.x, p.y, 1, 40, SMOKE, 24); } if (q.k % 5 === 0) { gleam(p.x, p.y - 10, r * 1.8, 0xff8a2a, .22, .7); shake(3); AU.p('p_foc'); } q.k++;
      for (const e of E) if (ripe(e) && !hit.has(e) && dist(e, p) < r + e.r && !blockedLine(p.x, p.y, e.x, e.y)) { hit.add(e); hitFoe(e, 2.8, { sk: 1, src: 'b', burn: 2.5, stun: .3, kb: 0 }); if (!upon(h)) { q.done = 1; return; } }
    } if (q.k >= q.pts.length) q.done = 1;
  } });
}
const spilling = () => HZ.find(h => h.kind === 'dara' && !h.done && h.t < h.T);

Object.assign(CAST, {
  dobor: { T: 9, at: 9, mv: .5, fr: ['c0'] }, strap: { T: 9, at: 9, mv: 0, fr: ['q0'] }, sapte: { T: 9, at: 9, mv: .7, fr: ['y0'] }, culoar: { T: 9, at: 9, mv: .4, fr: ['a4'] }, gheata: { T: 9, at: 9, mv: .5, fr: ['a4'], glow: 0x9fdcff },
  tintui: { T: .6, at: .3, mv: .4, fr: ['a4'] }, bubui: { T: .6, at: .26, mv: .4, fr: ['a4'] }, bubui1: { T: 1, at: .26, two: .62, mv: .4, fr: ['a4'] }, dara: { T: .16, at: .04, mv: 1, fr: ['a4'] },
  trasnet: { T: .55, at: .28, mv: .4, fr: ['a2', 'a3', 'a4', 'a4', 'a5', 'a6', 'a8', 'aa'], glow: 0x8fd8ff }, furtuna: { T: .5, at: .26, mv: .4, fr: ['a2', 'a4', 'a4', 'a5', 'a6', 'aa'], glow: 0x8fd8ff }, jar: { T: .55, at: .28, mv: .4, fr: ['a2', 'a3', 'a4', 'a4', 'a5', 'a6', 'a8', 'aa'] }
});
Object.assign(LANDS, {
  tintui(c) { const t = S.tree, n = t.a1 ? 3 : 1, hits = new Set(); /* one nail in each, the others fly on */ AU.p('xbow'); shake(2.4); H.kx = -Math.cos(c.a) * 80; H.ky = -Math.sin(c.a) * 55; for (let i = 0; i < n; i++) loose(c.a + (i - (n - 1) / 2) * .3, 640, { f: 'bolt0', film: 'bolt', own: 1, mul: t.a1 ? 1.7 : t.a2 ? 3.6 : 2.4, sk: 1, src: 'a', life: .5, r: 12, pierce: 0, sc: t.a2 ? 1.5 : 1.15, stun: PIN.T + (t.a2 ? 1 : 0), kb: 1, hits, on: pinned }, null, Math.cos(c.a), Math.sin(c.a)); },
  bubui(c) { blastOff(c, 1); }, bubui1(c) { blastOff(c, .8); }, dara() { layPowder(); },
  trasnet(c) {
    const t = S.tree, at = { x: c.x, y: c.y }, L = E.filter(e => prime(e) && inSight(e) && dist(e, at) < MARK.r + e.r).sort((p, q) => dist(p, at) - dist(q, at)).slice(0, t.a2 ? 1 : t.a1 ? 7 : 4), k = { L, J: new Set() }, [x, y] = [H.x + H.dir * 37, H.y - 70]; AU.p('p_grind'); spark(x, y, 0xbfe8ff); bolt(x, y, x + rf(-20, 20), y - 160, 0x8fd0ff, .24, 2.4);
    for (const e of L) mark(e, k, t.a2); if (!L.length) { H.cd[0] = Math.min(H.cd[0], 1.5 * (1 - ST.cdr / 100)); bolt(c.x, c.y - 230, c.x, c.y, 0x8fd0ff, .26, 2.4); spark(c.x, c.y - 10); }
  },
  furtuna() { AU.p('p_balaur'); shake(4); ringFx(H.x, H.y, 70, 0x8fd0ff, .35); storm(); },
  jar(c) { const t = S.tree, r = JAR.r * (t.a2 ? 4 / 3 : 1), T = JAR.T + (t.a2 ? 1.5 : 0), S1 = new Set(); if (!t.a1) return hearth(c.x, c.y, r, T, 2.2, S1); const [u, v] = [-Math.sin(c.a), Math.cos(c.a) * KY]; for (const k of [0, -1, 1]) hearth(c.x + u * k * 84, c.y + v * k * 84, r * .9, T, 1.8, S1); }
});
/** a shot at close range that throws them one way and him the other; with its other form one ball goes through the whole line */
function blastOff(c, k) {
  const a = c.a, t = S.tree; AU.p('gun'); shake(k < 1 ? 5 : 8); blaze(a, 1.7); const one = t.a1 && k === 1; { const [u, v] = wayOf(a, one ? 160 : 610); H.kx = -u; H.ky = -v; } /* of two shots the second one throws */
  if (t.a2) { const [u, v] = wayOf(a, BALL.len), [x, y] = muzzle(a), q = Math.atan2(v, u), L = Math.hypot(u, v), hit = E.filter(e => ripe(e) && nearWay(e, H.x, H.y, H.x + u, H.y + v) < BALL.w + e.r && !blockedLine(H.x, H.y, e.x, e.y)); fx('px', x, y, .2, (o, m) => sz(o.s.setRotation(q).setTint(0xffe8c0).setAlpha(.8 * (1 - m)).setPosition(x + u * .5, y + v * .5), L / 7, .5 * (1 - m)), DEEP + 1); for (const e of hit) { pock(e.x, midOf(e), q, 1.6, 0xffe0b0); hitFoe(e, 3.6, { sk: 1, src: 'a', stun: .6, kb: 160 }); if (H.dead) return; } return; }
  grains(a, BLAST.r * 1.05, BLAST.w, 14); for (const e of inOpen(a, BLAST.r, BLAST.w)) { pock(e.x, midOf(e), a, 1.3); hitFoe(e, 2.5 * k, { sk: 1, src: 'a', stun: .7, kb: one ? 90 : 330 }); if (H.dead) return; }
}
/** what each of them shows on the ground while it is aimed. u: how far the wind-up has come */
const AIMS = (() => {
  const strip = (g, h, a, d, q, k) => { const [X, Y] = wayOf(a, d), l = Math.hypot(X, Y) || 1, n = [-Y / l * q, X / l * q]; g.fillStyle(k, .22); g.fillPoints([[h.x + n[0], h.y + n[1]], [h.x + X + n[0], h.y + Y + n[1]], [h.x + X - n[0], h.y + Y - n[1]], [h.x - n[0], h.y - n[1]]].map(([x, y]) => ({ x, y })), true); g.lineStyle(2, k, .7); for (const s of [-1, 1]) g.lineBetween(h.x + n[0] * s, h.y + n[1] * s, h.x + X + n[0] * s, h.y + Y + n[1] * s); };
  const fan = (g, h, a, r, w, k) => { const b = flatA(a), L = [{ x: h.x, y: h.y }]; for (let i = -8; i <= 8; i++) L.push({ x: h.x + Math.cos(b + i / 8 * w) * r, y: h.y + Math.sin(b + i / 8 * w) * r * KY }); g.fillStyle(k, .2); g.fillPoints(L, true); g.lineStyle(2, k, .85); g.strokePoints(L, true, true); }, spot = (g, x, y, r, k) => { g.fillStyle(k, .2); g.fillEllipse(x, y, r * 2, r * 2 * KY); g.lineStyle(2, k, .85); g.strokeEllipse(x, y, r * 2, r * 2 * KY); };
  return { strap: (g, h, c, k) => strip(g, h, c.a, STRAP.len, 14, k), dobor(g, h, c, k) { const e = h.cast && !h.cast.hit && h.cast.e; if (!e || !ripe(e)) return; spot(g, e.x, e.y, e.r + 8, k); if (!heavy(e)) { const a = Math.atan2(e.y - h.y, e.x - h.x); g.lineStyle(3, k, .5); g.lineBetween(e.x, e.y, e.x + Math.cos(a) * FELL.far, e.y + Math.sin(a) * FELL.far); } }, sapte(g, h, c, k) { const e = h.cast && h.cast.e; if (e && ripe(e)) spot(g, e.x, e.y, e.r + 8, k); }, furtuna() { }, dara() { }, culoar: (g, h, c, k) => strip(g, h, c.a, 330, S.tree.b1 ? 38 : 12, k), gheata: (g, h, c, k) => fan(g, h, c.a, WAVE.len, WAVE.w, k), tintui: (g, h, c, k) => { if (S.tree.a1) for (const o of [-.3, .3]) strip(g, h, c.a + o, 300, 6, k); strip(g, h, c.a, 300, S.tree.a2 ? 13 : 9, k); }, bubui: (g, h, c, k) => S.tree.a2 ? strip(g, h, c.a, BALL.len, 13, k) : fan(g, h, c.a, BLAST.r, BLAST.w, k), trasnet: (g, h, c, k) => spot(g, c.x, c.y, MARK.r, k), jar: (g, h, c, k) => { const r = JAR.r * (S.tree.a2 ? 4 / 3 : 1); if (S.tree.a1) for (const s of [-1, 1]) spot(g, c.x - Math.sin(c.a) * s * 84, c.y + Math.cos(c.a) * KY * s * 84, r * .9, k); spot(g, c.x, c.y, S.tree.a1 ? r * .9 : r, k); } };
})();
