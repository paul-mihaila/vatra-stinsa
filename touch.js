'use strict';
/* One thumb. Drag anywhere to walk, tap a thing to go and use it, tap a foe to go for it, tap twice to dash.
   Also what hangs on figures instead of the screen's edge: the hero's life, the ring under the chosen foe, the tag over a thing in reach. */
const TAP = { ms: 260, slop: 14, gap: 300, near: 110 };
/** how tall and how wide a thing is to a finger */
const SIZES = { baricada: [112, 56], punte: [90, 60], troita: [30, 92], cufar: [30, 44], iesire: [80, 110], portal: [70, 100], lemn: [30, 84], fier: [40, 48], argint: [36, 62], ham2: [36, 62], gate: [80, 120], hearth: [56, 70], smith: [70, 100], soul: [70, 100], doch: [34, 78], ilie: [34, 84], baies: [34, 84], mos: [34, 84], moara: [60, 90] }, sizeOf = q => SIZES[q.f || q.n.k] || [28, 40];
/** what a finger at this place on the ground picture means: a foe first, then a thing */
function pickAt(x, y) {
  let b = null, bd = 1e9; if (!H.ghost) for (const e of E) { if (e.dead || !e.s || e.hidden || e.boss && e.st === 'sleep') continue; const h = e.d.h * e.sc, dx = Math.abs(x - e.x); if (dx < e.r + 18 && y > e.y - h - 12 && y < e.y + 18) { const d = dx + Math.abs(y - e.y + h / 2) * .5; if (d < bd) { bd = d; b = { e }; } } } if (b) return b;
  for (const q of things()) { const [w, h] = sizeOf(q), dx = Math.abs(x - q.x); if (dx < w && y > q.y - h - 8 && y < q.y + 26) { const d = dx + Math.abs(y - q.y + h / 3) * .5; if (d < bd) { bd = d; b = { q }; } } } return b;
}
/** what of the world is under a point of the screen */
const seenAt = (cx, cy) => { const r = $('stage').getBoundingClientRect(), k = GM.px; return pickAt((cx - r.left) / k + sc.x0, (cy - r.top) / k + sc.y0); }, foeAt = (cx, cy) => { const p = H && seenAt(cx, cy); return !!(p && p.e); };
function tapAt(cx, cy) {
  if (!H || H.dead || GM.pause || H.lying) return 0; const p = seenAt(cx, cy); clearTimeout(GM.tapT); if (!p) return 0;
  if (p.e) { GM.target = p.e; GM.goal = { e: p.e }; AU.p('tap'); return 1; }
  GM.tapT = setTimeout(() => { if (GM.pause || !H || H.dead) return; ringFx(p.q.x, p.q.y, 34, 0xe8cf96, .3); GM.goal = { q: p.q, id: p.q.n || p.q.f }; }, S.dbl ? TAP.gap + 20 : 0); // with the double tap switched on, wait: it may be the first half of a dash
  return 1;
}
/** which way the hero walks on their own to what was tapped */
function goalDir(dt) {
  const g = GM.goal; if (!g || H.ghost && g.e || H.stun > 0) return [0, 0]; if (H.act) { GM.goal = null; return [0, 0]; } let x, y;
  if (g.e) { const e = g.e; if (e.dead || !e.s || e.hidden || e !== GM.target) { GM.goal = null; return [0, 0]; } const R0 = ST.rng * .92; if (dist(e, H) - e.r < R0 && (R0 < 90 || !blockedLine(H.x, H.y, e.x, e.y))) { g.still = 0; return [0, 0]; } [x, y] = [e.x, e.y]; }
  else { const a = nearNode(g.id); if (a) { GM.goal = null; GM.near = a; interact(); return [0, 0]; } if (g.q.n && g.q.n.gone) { GM.goal = null; return [0, 0]; } [x, y] = [g.q.x, g.q.y]; }
  g.t = (g.t || 0) - dt; if (g.t <= 0) { g.t = .2; g.p = null; if (!clearWay(H.x, H.y, x, y)) { const P = wayFrom(wayField({ x, y }), H.x, H.y, 3); g.p = P[Math.min(1, P.length - 1)]; } } if (g.p) [x, y] = g.p;
  g.w = (g.w || 0) + dt; if (g.w > .7) { if (g.o && Math.hypot(H.x - g.o[0], H.y - g.o[1]) < 8) { GM.goal = null; return [0, 0]; } g.w = 0; g.o = [H.x, H.y]; } // nothing gained: let it be
  const L = Math.hypot(x - H.x, y - H.y); return L < 3 ? [0, 0] : [(x - H.x) / L, (y - H.y) / L];
}
/* ------------------------------------------------ what hangs on figures */
function updTouch() {
  const b = GM.hb || (GM.hb = [0, 1, 2, 3].map(i => spr('px', 0, 0, DEEP + 20 + i))), k = clamp(H.hp / ST.mhp, 0, 1), on = !GM.talk && !H.dead && !H.ghost && !H.lying && (Z.id !== 'sat' || k < 1), x = Math.round(H.x), y = Math.round(H.y) + 15, w = 44, low = k < .3 && Math.sin(GM.t * 9) > 0;
  GM.hpk = GM.hpk === undefined || GM.hpk < k ? k : GM.hpk + (k - GM.hpk) * .07; for (const s of b) s.setVisible(on); if (on) { const bar = (s, q, W, Y, h, c) => sz(s.setPosition(x - w / 2 + W * q / 2, Y).setTint(c), Math.max(.01, W * q) / 7, h / 7); sz(b[0].setPosition(x, y - 1).setTint(0x08080a), (w + 4) / 7, 9 / 7); bar(b[1], GM.hpk, w, y - 1, 5, 0xe8cf96); bar(b[2], k, w, y - 1, 5, low ? 0xf07830 : 0xe0403a); b[3].setVisible(H.fir > 0 && sewn('fir')); if (H.fir > 0) bar(b[3], Math.min(1, H.fir / ST.mhp), w, y + 1, 2, 0x7fffc0); /* water kept by the thread */ }
  const N = on ? ST.dash : 0, q = GM.pips || (GM.pips = []); while (q.length < N * 2) q.push(spr('px', 0, 0, DEEP + 24 + q.length % 2)); for (let i = 0; i < q.length / 2; i++) { const a = q[i * 2], c = q[i * 2 + 1], X = x - (N - 1) * 5 + i * 10, k = clamp(H.dn - i, 0, 1); a.setVisible(i < N); c.setVisible(i < N); if (i >= N) continue; sz(a.setPosition(X, y + 5).setTint(0x08080a), 10 / 7, 5 / 7); sz(c.setPosition(X, y + 5).setTint(k < .5 ? 0x322e26 : k < 1 ? 0x6a6248 : 0xffe9a0), 6 / 7, 2 / 7); } // one small dash for every roll in hand
  const m = GM.tm || (GM.tm = flat(spr('zona', 0, 0, FLOOR + 6), .3)), e = GM.target; if (e && (e.dead || e.hidden || !e.s || dist(e, H) > 460)) GM.target = GM.goal && GM.goal.e ? (GM.goal = null) : null; m.setVisible(!!GM.target && !GM.talk); if (GM.target) flat(m.setPosition(e.x, e.y).setTint(0xe0403a).setAlpha(.75 + .2 * Math.sin(GM.t * 7)), (e.r + 9) / 60);
  const t = $('tag'), a = GM.near; if (t.hidden || !a) return; const st = $('stage'), z = GM.px, W = t.offsetWidth, h = t.offsetHeight, under = H.y < a.y - 12 && Math.abs(H.x - a.x) < 60, ty = under ? (a.y + 34 - sc.y0) * z : (a.y - sizeOf(a)[1] - 8 - sc.y0) * z - h; t.style.transform = `translate(${Math.round(clamp((a.x - sc.x0) * z - W / 2, 10, st.clientWidth - W - 10))}px,${Math.round(clamp(ty, 118, st.clientHeight - (st.clientWidth < 380 ? 250 : 268) - h))}px)`;
}
/* ------------------------------------------------ fingers */
let dropTouch = () => { };
function touchInput() {
  const el = $('touch'), J = $('joy'), PT = new Map(); let id = null, ox = 0, oy = 0, last = null;
  const mv = e => { const p = PT.get(e.pointerId); if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > TAP.slop) p.moved = 1; if (e.pointerId !== id) return; let x = e.clientX - ox, y = e.clientY - oy; const m = Math.hypot(x, y), q = 46; if (m > q) { const k = (m - q) * .6; ox += x / m * k; oy += y / m * k; x *= q / m; y *= q / m; } $('nub').style.transform = `translate(${x}px,${y}px)`; const v = Math.min(1, m / q), L = Math.max(1, Math.hypot(x, y)); if (m > 9) { J.hidden = false; GM.goal = null; clearTimeout(GM.tapT); } IN.x = m < 9 ? 0 : x / L * v; IN.y = m < 9 ? 0 : y / L * v; };
  const up = e => { const p = PT.get(e.pointerId); PT.delete(e.pointerId); if (e.pointerId === id) { id = null; IN.x = IN.y = 0; J.hidden = true; } if (!p || e.type !== 'pointerup' || p.moved || p.dash || e.timeStamp - p.t > TAP.ms) return; last = tapAt(p.x, p.y) && id !== null ? null : { t: e.timeStamp, x: p.x, y: p.y }; }; // a second finger that picks out foes while the first one walks is not asking for a dash
  el.addEventListener('pointerdown', e => {
    AU.start(); if (GM.pause) return; const p = { x: e.clientX, y: e.clientY, t: e.timeStamp }; PT.set(e.pointerId, p); try { el.setPointerCapture(e.pointerId); } catch (x) { }
    if (S.dbl && last && e.timeStamp - last.t < TAP.gap && Math.hypot(p.x - last.x, p.y - last.y) < TAP.near && !(id !== null && foeAt(p.x, p.y))) { last = null; p.dash = 1; clearTimeout(GM.tapT); GM.goal = null; dodge(); } // at the second touch, not when it ends
    if (id !== null) return; id = e.pointerId; ox = p.x; oy = p.y; const r = $('stage').getBoundingClientRect(); J.style.left = ox - r.left + 'px'; J.style.top = oy - r.top + 'px'; $('nub').style.transform = '';
  });
  /** forget every finger: the phone took the screen away, or a menu covers it */
  dropTouch = () => { id = last = null; GM.aim = null; for (const f of GM.offAim || []) f(); PT.clear(); IN.x = IN.y = 0; IN.atk = 0; IN.keys = {}; J.hidden = true; clearTimeout(GM.tapT); };
  el.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, up);
}
