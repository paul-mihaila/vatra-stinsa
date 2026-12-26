'use strict';
/* What makes the world lived in: animals that flee, eyes that watch, foes with something to do, and the arrow that shows the way.
   None of it can be fought. A holds the animals. */
let A = [];
function animal(k, x, y) { const a = { k, d: BEAST[k], x, y, z: 0, t: rf(0, 2), f: R() < .5 ? 0 : 4, st: 'i', vx: 0, vy: 0, ph: R() * 9, feed: R() < .5, al: 1 }; a.sh = spr('umbraf', x, y, FLOOR + 5); sz(a.sh, a.d ? a.d.sh : .42); a.s = spr(k + '_i0', x, y); A.push(a); return a; }
function clearLife() { for (const a of A) { drop(a.s); drop(a.sh); } A = []; if (Z) for (const e of Z.eyes) { drop(e.s); e.s = null; } }
function flee(a, x, y) { a.st = 'r'; a.t = 0; const g = Math.atan2(a.y - y, a.x - x) + rf(-.5, .5), v = a.d ? a.d.sp : 190; a.vx = Math.cos(g) * v; a.vy = Math.sin(g) * v * .8; if (Math.abs(a.vx) < 40) a.vx = 40 * (a.vx < 0 ? -1 : 1); AU.p(a.k === 'corb' ? 'caw' : 'rustle', a); burst(a.x, a.y - 4, 3, a.k === 'corb' ? 0x30303e : 0x5a6a4a, 70); }
function updLife(dt) {
  if (Z.id === 'prolog') return; GM.lifeT = (GM.lifeT || 0) - dt; const wood = Z.id === 'codru';
  const seen = (x, y) => GM.fresh <= 0 && Math.abs(x - H.x) < GM.vw / 2 + 30 && Math.abs(y - H.y) < GM.vh / 2 + 30; // nothing appears before the eyes
  if (GM.lifeT <= 0) { GM.lifeT = GM.fresh > 0 ? .3 : rf(9, 18); if (A.length < (GM.fresh > 0 ? 1 : 3)) for (let t = 0; t < 6; t++) { const g = R() * TAU, r = GM.fresh > 0 ? rf(180, 420) : rf(300, 520), x = H.x + Math.cos(g) * r, y = H.y + Math.sin(g) * r; if (seen(x, y)) continue; if (!fits(x, y) || sealed) continue; const q = R(), k = wood ? q < .5 ? 'corb' : q < .76 ? 'iepure' : q < .9 ? 'vulpe' : q < .97 ? 'ciuta' : 'cerb' : q < .75 ? 'corb' : 'sobolan'; if (wood && H.y < Z.gateY + 430) break; // nothing lives near the Hag
      if (k === 'corb' && !wood && R() < .7) { const p = pick(Z.props.filter(p => /^(gard|casaarsa[234]?|capita)$/.test(p.f))); if (p && !A.some(a => a.up && a.x0 === p.x) && dist(p, H) > 140 && !seen(p.x, p.y) && !seen(p.x, p.y - 118)) { const [dx, z] = { gard: [rf(-30, 30), 31], capita: [0, 92], casaarsa: [-60, 96], casaarsa2: [22, 84], casaarsa3: [66, 108], casaarsa4: [-52, 118] }[p.f], a = animal(k, p.x + dx, p.y + 1); a.x0 = p.x; a.z = a.up = z; break; } }
      if (k === 'iepure' || k === 'ciuta') { const p = pick(Z.props.filter(p => FERN.includes(p.f) && dist(p, H) > 180 && dist(p, H) < 520)); if (p && !seen(p.x - 30, p.y) && !seen(p.x + 24, p.y) && fits(p.x + 24, p.y + 8)) { animal(k, p.x + 24, p.y + 8); if (k === 'ciuta' && fits(p.x - 30, p.y + 20)) animal(k, p.x - 30, p.y + 20); break; } }
      animal(k, x, y); if (k === 'corb' && R() < .4) { const p = [x + rf(-34, 34), y + rf(-26, 26)]; if (fits(...p)) animal(k, ...p); } break; } }
  GM.fresh = Math.max(0, (GM.fresh || 0) - dt);
  for (const a of A) {
    a.t += dt; const d = dist(a, H);
    if (a.st === 'i') { const see = a.d ? a.d.see : 105; if (d < see && !H.dead && !H.lying) flee(a, H.x, H.y); else if (R() < dt * 2) for (const e of E) if (e.s && e.st !== 'sleep' && dist(e, a) < 90) { flee(a, e.x, e.y); break; }
      if (a.st === 'i') { if (a.go > 0) { a.go -= dt; const v = 24 * dt * (a.f ? -1 : 1), was = a.x; move(a, v, a.gy * dt); if (a.x === was) a.go = 0; } else if (a.t > 1.6) { a.t = rf(-1.6, .6); a.feed = R() < .6; if (R() < .35 && !a.up) { a.f = R() < .5 ? 0 : 4; a.go = rf(.4, 1.3); a.gy = rf(-9, 9); } } }
    } else { if (a.d && a.k !== 'corb') for (let t = 0; t < 10; t++) { const x = a.x + a.vx * .09, y = a.y + a.vy * .09; if (!boxAt(Z, x, y) && !roundAt(Z, x, y)) break; const c = Math.cos(.6), s = Math.sin(.6) * (a.ph > 4.5 ? 1 : -1), v = a.vx; a.vx = v * c - a.vy * s; a.vy = v * s + a.vy * c; } { const x = a.x + a.vx * dt, y = a.y + a.vy * dt; if (a.k === 'corb' || !boxAt(Z, x, y) && !roundAt(Z, x, y) || boxAt(Z, a.x, a.y) || roundAt(Z, a.x, a.y)) { a.x = x; a.y = y; } else a.al -= dt * 2; } a.f = a.vx < 0 ? 4 : 0; if (a.k === 'corb') { a.z = Math.min(230, a.z + dt * 105); a.al = a.z > 150 ? 1 - (a.z - 150) / 80 : 1; } else if (Z.g[Math.floor(a.y / C) * Z.w + Math.floor(a.x / C)] === 1) a.al -= dt * 2.6; else if (R() < .1) burst(a.x, a.y, 1, 0x5a5048, 40); }
    if (a.al <= 0 || d > 760) { a.done = 1; drop(a.s); drop(a.sh); a.s = null; continue; }
    const f = a.st === 'r' ? 'r' + Math.floor(a.t * (a.d ? a.d.sp / a.d.pace : 3.4) * 12) % 12 : a.go > 0 ? 'w' + Math.floor((a.t + 9) * 24 / (a.d ? Math.max(12, a.d.H * 1.5) : 12) * 12) % 12 : 'i' + ((a.feed ? 2 : 0) + (Math.sin(a.t * 3 + a.ph) > .5 ? 1 : 0)); setD(a.s, a.k + '_' + f, a.f).setPosition(a.x, a.y - a.z).setDepth(a.z > 4 ? DEEP - 1 : a.y).setAlpha(Math.max(0, a.al)); a.sh.setPosition(a.x, a.y).setAlpha(Math.max(0, a.al - a.z / 120) * .8);
  }
  A = A.filter(a => !a.done);
  // brushing through leaves
  const c = Math.floor(H.y / C) * Z.w + Math.floor(H.x / C); if (IN.x || IN.y) for (const q of [c, c + Z.w]) for (const p of Z.soft.get(q) || []) if (!p.shk && Math.abs(p.x - H.x) < 16 && Math.abs(p.y - H.y) < 11) { p.shk = .42; GM.shk.add(p); AU.p('leaf'); }
  for (const p of GM.shk) { p.shk -= dt; if (p.shk <= 0 || !p.s) { p.shk = 0; GM.shk.delete(p); if (p.s) p.s.x = p.x; } else p.s.x = p.x + Math.round(Math.sin(p.shk * 40) * 1.6); }
  // far voices
  if (Z.id === 'codru' && !sealed) { let n = 0; for (const e of E) if (!e.dead && e.st !== 'sleep' && dist(e, H) < 480) n += e.elite ? 2 : 1; const q = H.dead ? 0 : Math.min(1, (n ? .16 + n * .11 : 0) + (n && H.hp < ST.mhp * .35 ? .25 : 0)); GM.hs = (GM.hs || 0) + (q - (GM.hs || 0)) * Math.min(1, dt * (q > (GM.hs || 0) ? 2.6 : .35)); } // how much of the forest is awake: far voices keep quiet in a fight
  if (wood) farWoods(dt); GM.farT = (GM.farT || 5) - dt; if (!wood && GM.farT <= 0) { const calm = (GM.hs || 0) < .3; GM.farT = calm ? rf(5, 12) : rf(10, 18); const g = R() * TAU, r = rf(150, 260), at = { x: H.x + Math.cos(g) * r, y: H.y + Math.sin(g) * r }; if (!H.dead && !sealed) { let k; do k = pick(['creak', 'caw2', 'whisper', 'clopot', 'plans', 'lant', 'geamat', 'owl']); while (k === GM.farK); GM.farK = k; AU.p(k, at); } }
  if (Z.dirt && !sealed && !H.dead && (GM.millT = (GM.millT || 0) - dt) <= 0) { GM.millT = rf(2.4, 3.4); const x = Z.boss[0] - 84 - H.x, y = Z.boss[1] - 330 - H.y, d = Math.hypot(x, y) || 1, k = 400 * Math.min(1, d / 2000) / d; AU.p('creak', { x: H.x + x * k, y: H.y + y * k }); } // the wheel of the mill is heard from far away, louder as he comes near
  if (wood && !sealed && !H.dead) { const k = mapNow().mus; if (k !== GM.zk) { GM.zk = k; GM.zt = 1.6; } else if (GM.zt > 0 && (GM.zt -= dt) <= 0) AU.zone(k); }
}
GM.shk = new Set();
/** the forest out of sight: small things often, animals now and then, fear seldom; dread only in the far half. Seconds between them, and what is heard from afar (echo) or close by.
    All of it keeps quiet in a fight, so that a warning is never covered */
const WOODS = { mic: [9, 20, ['cioc', 'greieri', 'creanga', 'creak', 'whisper']], fiare: [25, 55, ['owl', 'corb', 'urlet', 'cerb', 'vulpe']], adanc: [45, 90, ['geamat', 'pasi', 'lant', 'gafait', 'trosc']], spaima: [120, 200, ['tipat', 'chemare']] }, AFAR = ['urlet', 'cerb', 'vulpe', 'tipat', 'chemare'];
function farWoods(dt) {
  const T = GM.woods || (GM.woods = { mic: 5, fiare: 14, adanc: 40, spaima: 100, last: {} }); if (sealed || H.dead) return;
  for (const k in WOODS) { const [a, b, L] = WOODS[k]; if (k === 'adanc' && H.y > Z.H * .5) continue; T[k] -= dt; if (T[k] > 0) continue; if ((GM.hs || 0) >= .16) { T[k] = 4; continue; } T[k] = rf(a, b); let n; do n = pick(L); while (n === T.last[k]); T.last[k] = n; const g = R() * TAU, r = rf(130, 210); if (AFAR.includes(n)) AU.far(n, Math.cos(g) * .8); else AU.p(n, { x: H.x + Math.cos(g) * r, y: H.y + Math.sin(g) * r }); return; }
}
/** eyes open while the hero is a little way off, follow, and are gone when looked for */
function updEyes(dt) {
  if (Z.id === 'prolog') return; GM.eyeT = (GM.eyeT || 0) - 1; const all = GM.eyeT <= 0; if (all) { GM.eyeT = 12; for (const e of Z.eyes) { const n = Math.abs(e.x - H.x) < 260 && Math.abs(e.y - H.y) < 500; if (n && !e.s) { e.s = spr('ochi0', e.x, e.y, DEEP + 1).setAlpha(0); e.a = 0; e.t = rf(0, 5); e.c = e.h ? 0xffb03a : pick([0xffd84a, 0xffd84a, 0xff4a3a, 0xc8ff8a, 0xdfe8ff]); } else if (!n && e.s) { drop(e.s); e.s = null; } } }
  for (const e of Z.eyes) if (e.s) { e.t += dt; const d = dist(e, H), cyc = (e.t + e.k * 7) % (6 + e.k * 7), hid = [H, ...E, ...A].some(o => o.s && !o.dead && o.y > e.y - 4 && o.y - e.y < 84 && Math.abs(o.x - e.x) < 26), on = !hid && d > 78 && d < 330 && cyc > 1.6, bl = e.t % (2.3 + e.k * 2); e.a += ((on ? .95 : 0) - e.a) * Math.min(1, dt * (on ? 2.2 : hid ? 30 : 9)); setF(e.s, bl < .13 ? 'ochi1' : 'ochi0').setPosition(e.x, e.y).setTint(e.c).setAlpha(e.a < .03 ? 0 : e.a).setDepth(DEEP + 1); }
}

/* ------------------------------------------------ foes that have not seen the hero yet */
const VOICE = { strigoi: 'moan', lup: 'growl', varcolac: 'growl', iele: 'sigh', moroi: 'sigh', capcaun: 'grunt', ciot: 'creak' };
function idleFoe(e, dt) {
  e.it = (e.it ?? rf(0, 2.5)) - dt; if (e.ges > 0) { e.ges -= dt; return '_a' + (e.ges > .5 ? 1 : 11); }
  if (e.goal) { const x = e.goal[0] - e.x, y = e.goal[1] - e.y, L = Math.hypot(x, y); if (L < 5 || e.it <= 0) { e.goal = null; e.it = rf(.6, 2.6); return null; } const v = e.sp * .34 * dt; e.fd = d8(x, y, e.fd); e.mv = 1; if (move(e, x / L * v, y / L * v)) e.goal = null; return null; }
  if (e.it <= 0) { const q = R(); if (q < .62) { for (let t = 0; t < 5; t++) { const g = R() * TAU, r = rf(24, 80), x = e.hx + Math.cos(g) * r, y = e.hy + Math.sin(g) * r; if (clearWay(e.x, e.y, x, y) && fits(x, y)) { e.goal = [x, y]; e.it = 6; break; } } if (!e.goal) e.it = 1; } else if (q < .8) { e.fd = R() < .5 ? 0 : 4; e.it = rf(.5, 1.8); } else { e.ges = .9; e.it = rf(1, 2.6); } if (R() < .22 && dist(e, H) < 420) AU.p(e.k === 'lup' && R() < .3 ? 'wolf' : VOICE[e.k] || 'moan', e); }
  return null;
}

/* ------------------------------------------------ where to go next */
/** the lost pieces of Toma's hammer that lie on this map; they are only pointed out once he has asked for them */
function hamSpots() { const M = []; if (Z.id !== 'codru' || !past('m2')) return M; for (const [i, f] of [() => Z.nodes.find(n => n.k === 'ham0' && !n.gone), () => E.find(e => e.ham) || D.find(d => d.q === 2), () => Z.nodes.find(n => n.k === 'ham2' && !n.gone) || D.find(d => d.q === 3)].entries()) if (!S.ham[i]) M.push(f()); return M.filter(Boolean).sort((a, b) => b.y - a.y); }
function objective() {
  const s = S.stage, nd = k => Z.nodes.find(n => n.k === k && !n.gone), home = () => Z.nodes.filter(n => (n.k === 'portal' || n.k === 'iesire') && !n.gone).sort((a, b) => dist(a, H) - dist(b, H))[0], at = (x, y, o) => ({ x, y, o });
  if (Z.id === 'prolog') return dir && !dir.armed ? nd('par') : null; if (Z.id === 'sat') { if (s === 'ghost' || s === 'soul2' || s === 'soul3') return at(...Z.hearth); if (s === 'soul' || past('m2') && S.ham.every(Boolean) && !S.seen.ham) return at(...Z.forge); return at(Z.W / 2, 215); }
  if (SOULS[s]) return home(); const dh = !sealed && !S.know.herb && S.seen.doch && (S.mat.panza || 0) > 2 && Z.folk.find(q => q.k === 'doch'); if (dh) return dh; /* she has what she needs: living water is worth the way back */ const q = Z.folk.find(q => q.k === 'ilie' && !S.know.wood || q.k === 'baies' && !S.know.min || q.k === 'doch' && !S.know.herb && !S.seen.doch); if (q && S.stage === mapNow().st && H.y > Z.H - 700) return q; // whoever can teach something stands near the gate: they come first
  const hm = sealed ? [] : hamSpots(), hk = hm.find(n => known(n.k)) || hm.length && Z.folk.find(f => f.k === 'baies'); /* the rock needs the miner's craft first */ const pn = !sealed && !nd('suflet') && !hk && H.y > 39 * C && nd('punte'), wr = pn && Z.nodes.filter(n => n.k === 'baricada' && !n.gone), w0 = wr && wr.find(n => !n.i); if (w0) return at(w0.x, w0.y - 170, w0); if (pn && wr.length) return at(pn.x, pn.y + 170, pn); /* the mill's plain: first the wreck that has the boards, then the footbridge */ return nd('suflet') || hk || (E.some(e => e.boss && !e.dead) ? at(...Z.boss) : home());
}
/** walking distances from a goal over the whole zone, kept until the goal or the ground changes */
function wayField(t) { const W = Z.w, c = Math.floor(t.y / C) * W + Math.floor(t.x / C), n = navOf(Z); if (GM.wf && GM.wf.c === c && GM.wf.n === n) return GM.wf.d; const d = new Int16Array(Z.g.length).fill(-1), q = [c]; d[c] = 0; for (let i = 0; i < q.length; i++) { const a = q[i]; for (const b of [a - 1, a + 1, a - W, a + W]) if (d[b] < 0 && (d[a] < 3 ? !(n[b] & 1) : navOk(n, W, a, b))) { d[b] = d[a] + 1; q.push(b); } } GM.wf = { c, n, d }; return d; }
/** the cells from a place down to the goal */
function wayFrom(d, x, y, max = 1e9) { const W = Z.w, n = navOf(Z), P = []; let c = Math.floor(y / C) * W + Math.floor(x / C), v = d[c]; if (v < 0) { const L = [c - 1, c + 1, c - W, c + W].filter(b => d[b] >= 0), b = L.find(b => { const X = (b % W + .5) * C, Y = (Math.floor(b / W) + .5) * C; return fits(X, Y) && clearWay(x, y, X, Y); }) ?? L[0]; /* pressed against a barricade: the side he stands on, not the one behind it */ if (b != null) { c = b; v = d[b]; } if (v < 0) return P; } while (v > 0 && P.length < max) { let k = -1; for (const b of [c - 1, c + 1, c - W, c + W]) if (d[b] >= 0 && d[b] < v && (v < 5 || navOk(n, W, c, b))) { v = d[b]; k = b; } if (k < 0) break; c = k; P.push([(c % W + .5) * C, (Math.floor(c / W) + .5) * C]); } return P; }
function updWay(dt) {
  const w = GM.way || (GM.way = { s: spr('way', 0, 0, DEEP + 4), a: 0, g: 0 }); let on = 0; if (!H.dead && !H.lying && !GM.pause && !sealed) { GM.wayT = (GM.wayT || 0) - dt; if (GM.wayT <= 0) { GM.wayT = .25; w.t = objective(); if (w.t && w.t.o && dist(w.t, H) < 130) w.q = [w.t.o.x, w.t.o.y]; /* on the right side of it: now to the thing itself */ else if (w.t) { const P = wayFrom(wayField(w.t), H.x, H.y, 6), q = P[P.length - 1] || [w.t.x, w.t.y]; w.q = q; } } if (w.t && w.q && dist(w.t.o || w.t, H) > 125) { on = E.some(e => e.s && e.st !== 'sleep' && dist(e, H) < 190) ? .22 : .8; const g = Math.atan2(w.q[1] - H.y, w.q[0] - H.x), k = Math.atan2(Math.sin(g - w.g), Math.cos(g - w.g)); w.g += k * Math.min(1, dt * 7); } }
  w.a += (on - w.a) * Math.min(1, dt * 5); const u = GM.t * 1.5 % 1, r = 54 + Math.sin(u * Math.PI) * 5; w.s.setVisible(w.a > .02).setPosition(H.x + Math.cos(w.g) * r, H.y - 20 + Math.sin(w.g) * r * .8).setRotation(w.g).setAlpha(w.a * (.62 + .38 * Math.sin(u * Math.PI))).setDepth(DEEP + 4);
}
