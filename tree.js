'use strict';
/* ------------------------------------------------ the tree of powers. Points come fast at first, then every other level (ptsAt). Both powers grow into one of two forms, and one
   of them into its last shape; six quiet gifts stand beside. Everything can be forgotten at the hearth, for nothing. */
const FORMS = {
  voinic: {
    a1: [['Cutremur', 'Earthquake'], ['Izbitura lovește a doua oară după o clipă, cu 80% din putere.', 'Earthbreaker strikes again a moment later, at 80% of its power.'], 'izb1'], a2: [['Falia', 'Fissure'], ['Pământul crapă în linie dreaptă, în față: daune mai mari, amețeală mai lungă.', 'The ground splits in a straight line ahead: more damage and a longer stun.'], 'izb2'],
    b1: [['Vârtejul', 'Whirlwind'], ['Hora trage dușmanii spre tine în loc să-i împingă.', 'The dance pulls enemies towards you instead of pushing them away.'], 'hora1'], b2: [['Hora de fier', 'Iron dance'], ['Primești cu 40% mai puține daune cât te învârți.', 'You take 40% less damage while you spin.'], 'hora2'],
    exe: [['Călăul', 'Executioner'], ['Loviturile de bază fac +50% daune celor amețiți.', 'Basic blows deal +50% damage to stunned enemies.'], 'exe'], hvy: [['Mână grea', 'Heavy hands'], ['Fiecare a patra lovitură cade roată, pe toți din jur, cu +40% daune.', 'Every fourth blow sweeps all around you for +40% damage.'], 'hvy'], pur: [['Goana', 'Pursuit'], ['După câțiva pași în luptă, prima lovitură bate mai departe și face +60% daune.', 'After a few steps in a fight, your next blow reaches farther and deals +60% damage.'], 'pur'],
    cA: [['Spărgătorul de munți', 'Mountain breaker'], ['Dacă Izbitura prinde trei dușmani, se reîncarcă de două ori mai repede.', 'When Earthbreaker hits three enemies, half its cooldown is given back.'], 'cA1'], cB: [['Hora fără sfârșit', 'Endless dance'], ['Fiecare dușman răpus de Horă o lungește, cu cel mult 2 secunde.', 'Every enemy slain by the dance makes it last longer, up to 2 seconds.'], 'cB1']
  },
  arcas: {
    a1: [['Trei săgeți', 'Split arrow'], ['Trei săgeți de foc deodată, în evantai.', 'Three fire arrows at once, spread in a fan.'], 'foc1'], a2: [['Săgeata grea', 'Heavy arrow'], ['O singură săgeată cu +40% daune, care împinge și amețește.', 'A single arrow with +40% damage that pushes back and stuns.'], 'foc2'],
    b1: [['Ploaie largă', 'Wide rain'], ['Săgețile acoperă un loc cu o treime mai larg.', 'The arrows cover a place one third wider.'], 'ploaie1'], b2: [['Ploaie deasă', 'Thick rain'], ['Ploaia ține cu o secundă mai mult și încetinește.', 'The rain lasts one second longer and slows enemies.'], 'ploaie2'],
    exe: [['Ochitorul', 'Marksman'], ['Săgețile de bază fac +40% daune celor aflați departe.', 'Basic arrows deal +40% damage to distant enemies.'], 'exe2'], hvy: [['Vârf de oțel', 'Steel tip'], ['Fiecare a patra săgeată trece prin toți dușmanii.', 'Every fourth arrow passes through all enemies.'], 'hvy2'], pur: [['Din mers', 'On the move'], ['După câțiva pași în luptă, prima săgeată e sigur critică.', 'After a few steps in a fight, your next arrow is always critical.'], 'pur2'],
    cA: [['Ochi de vultur', 'Eagle eye'], ['Dacă Săgeata de foc prinde trei dușmani, se reîncarcă de două ori mai repede.', 'When Fire arrow hits three enemies, half its cooldown is given back.'], 'cA2'], cB: [['Ploaia fără sfârșit', 'Endless rain'], ['Fiecare dușman răpus de ploaie o lungește, cu cel mult 2 secunde.', 'Every enemy slain by the rain makes it last longer, up to 2 seconds.'], 'cB2']
  },
  solomonar: {
    a1: [['Semne multe', 'Many marks'], ['Însemnezi șapte dușmani în loc de patru.', 'You mark seven enemies instead of four.'], 'trasnet1'], a2: [['Trăsnetul cel mare', 'The great bolt'], ['Un singur semn, dar trăsnetul lovește de două ori mai tare și sare mai departe.', 'A single mark, but the lightning strikes twice as hard and leaps farther.'], 'trasnet2'],
    b1: [['Furtună lungă', 'Long storm'], ['Balaurul stă deasupra ta cu o secundă și jumătate mai mult.', 'The dragon stays above you a second and a half longer.'], 'furtuna1'], b2: [['Solzi', 'Scales'], ['Primești cu 40% mai puține daune cât balaurul e deasupra ta.', 'You take 40% less damage while the dragon is above you.'], 'furtuna2'],
    exe: [['Însemnații', 'The marked'], ['Cei loviți de Trăsnet rămân însemnați 4 secunde. Fulgerul de bază le face +50% daune.', 'Those struck by the Thunderbolt stay marked for 4 seconds. Basic lightning deals them +50% damage.'], 'exeto'], hvy: [['Fulger ramificat', 'Forked lightning'], ['Fiecare al patrulea fulger sare la încă doi dușmani.', 'Every fourth lightning leaps to two more enemies.'], 'hvy3'], pur: [['Descărcarea', 'Discharge'], ['După câțiva pași în luptă, fulgerul lovește singur roată în jurul tău, când se apropie cineva.', 'After a few steps in a fight, lightning strikes all around you by itself when someone comes near.'], 'pur3'],
    cA: [['Norul se întoarce', 'Returning cloud'], ['Dacă Trăsnetul prinde trei dușmani, se reîncarcă de două ori mai repede.', 'When Thunderbolt hits three enemies, half its cooldown is given back.'], 'cAto'], cB: [['Furtuna nesătulă', 'Hungry storm'], ['Fiecare dușman răpus de balaur îl ține mai mult deasupra ta, cu cel mult 2 secunde.', 'Every enemy slain by the dragon keeps it above you longer, up to 2 seconds.'], 'cBto']
  }
};
const GIFTS = { mom: [['Avânt', 'Momentum'], ['După ce folosești o putere, ataci cu 30% mai repede timp de 3 secunde. Cel mult o dată la 8 secunde.', 'After using a power you attack 30% faster for 3 seconds. At most once every 8 seconds.'], 'mom'], wind: [['Suflu nou', 'Second wind'], ['Trei dușmani răpuși în 4 secunde îți dau înapoi 6% din viață.', 'Slaying three enemies within 4 seconds restores 6% of your life.'], 'wind'], rep: [['Răsplata', 'Reprisal'], ['Când ești lovit, prima putere se reîncarcă cu o secundă mai repede. Cel mult o dată la 3 secunde.', 'When you are hit, your first power recovers one second sooner. At most once every 3 seconds.'], 'rep'] };
/** id: place on the screen in hundredths, what must be known before (any one of them), the level it asks for */
const TREE = { a: [25, 9, []], b: [75, 9, ['a'], 4], a1: [11, 31, ['a']], a2: [39, 31, ['a']], b1: [61, 31, ['b']], b2: [89, 31, ['b']], cA: [25, 52, ['a1', 'a2'], 10], cB: [75, 52, ['b1', 'b2'], 10], mom: [17, 72, ['a']], pur: [50, 72, ['mom']], wind: [83, 72, ['pur']], hvy: [17, 89, ['a']], exe: [50, 89, ['hvy']], rep: [83, 89, ['exe']] }, RIVAL = { a1: 'a2', a2: 'a1', b1: 'b2', b2: 'b1', cA: 'cB', cB: 'cA' };
const PMAX = 11, spent = () => Object.keys(S.tree).length, ptsAt = l => Math.min(PMAX, l < 5 ? l - 1 : 3 + Math.floor((l - 4) / 2)), pts = () => Math.max(0, ptsAt(S.lvl) - spent()), nextPt = () => { let l = S.lvl + 1; while (ptsAt(l) <= spent()) l++; return l; }; // levels 2, 3, 4, then 6, 8 ... 20. A story that had more keeps what it learned
const nodeOf = k => k === 'a' || k === 'b' ? (s => [s.n, s.d, s.i])(mySk()[k === 'a' ? 0 : 1]) : GIFTS[k] || myArm() && myArm().f[k] || FORMS[S.cls][k];
/** why a node cannot be taken now: nothing, or a reason in words */
function barred(k) {
  const [, , need0, lv] = TREE[k]; if (S.tree[k]) return T('Învățată', 'Learned'); if (RIVAL[k] && S.tree[RIVAL[k]]) return T('Ai ales deja: ', 'You have already chosen: ') + TT(nodeOf(RIVAL[k])[0]); if (need0.length && !need0.some(q => S.tree[q])) return T('Întâi: ', 'First: ') + need0.map(q => TT(nodeOf(q)[0])).join(T(' sau ', ' or '));
  if (lv > S.lvl) return T('De la nivelul ', 'From level ') + lv; return pts() > 0 ? '' : T('Nu ai niciun punct', 'You have no points');
}
/** the picture of a power, in the form it has taken */
const formIcon = i => { const q = 'ab'[i], k = S.tree[q + 1] ? q + 1 : S.tree[q + 2] ? q + 2 : q, f = nodeOf(k)[2]; return ICN[f] ? f : mySk()[i].i; };

/* ------------------------------------------------ what the gifts do in a fight */
const HTREE = k => S.cls && S.tree[k];
/** how much harder this blow lands because of what was learned */
const edge = (e, o) => o.b && HTREE('exe') && (S.cls === 'voinic' ? e.stun > 0 || e.dz > GM.t : S.cls === 'arcas' ? held() === 'pusca' ? dist(e, H) - e.r < 62 : dist(e, H) > 170 : held() === 'nuia' ? e.burn > 0 : held() === 'carte' ? e.slow > 0 : e.sem > GM.t) ? S.cls === 'arcas' ? 1.4 : 1.5 : 1;
/** an arrow loosed on the move carries its luck with it */
const sure = o => !!o.cr;
const ward = () => HTREE('b2') && (S.cls === 'voinic' && H.spin > 0 || S.cls === 'arcas' && (H.cast && H.cast.i === 'culoar' || spilling()) || S.cls === 'solomonar' && (H.breath > 0 || H.cast && H.cast.i === 'gheata' || stormy())) ? .6 : 1;
/** the first power counts whom it hit: at the third it gives half its rest back */
function struck(e, o) { const q = H.as; if (o.src !== 'a' || !q || q.done || !HTREE('cA')) return; q.add(e); if (q.size > 2) { q.done = 1; H.cd[0] *= .5; ringFx(H.x, H.y, 60, 0xffdc78, .4); } }
function onHurt() { if (HTREE('rep') && !(H.rep > 0) && H.cd[0] > 0) { H.rep = 3; H.cd[0] = Math.max(0, H.cd[0] - 1); } }
function onKill(e) {
  if (HTREE('wind')) { H.kt = (H.kt || []).filter(t => GM.t - t < 4); H.kt.push(GM.t); if (H.kt.length > 2) { H.kt = []; H.hp = Math.min(ST.mhp, H.hp + ST.mhp * .06); burst(H.x, H.y - 26, 8, 0x9fe8b0, 80, 'star4', .7); } }
  if (e.src !== 'b' || !HTREE('cB') || (H.ext || 0) >= 2) return; const p = mySk()[1].i, c = H.cast && H.cast.i === p ? H.cast : null, more = v => H.ext = (H.ext || 0) + v; let h;
  if (p === 'dobor') { H.hp = Math.min(ST.mhp, H.hp + ST.mhp * .04); burst(H.x, H.y - 26, 6, 0xd8303a, 70, 'star4', .6); } else if (p === 'dara') { H.cd[1] = Math.max(0, H.cd[1] - 2); more(.7); } else if (p === 'hora') { if (H.spin > 0) H.xt = (H.xt || 0) + .4; } else if (p === 'sapte') { H.cd[1] *= .5; more(1); } else if (p === 'culoar') { if (c) { c.N += 2; more(.4); } } else if (p === 'gheata') { if (c) { c.more++; more(.7); } }
  else if (p === 'balaur') { if (H.breath > 0) { H.breath += .4; more(.4); } } else if (h = p === 'furtuna' ? stormy() : HZ.find(h => h.kind === 'rain' && !h.ice && !h.done)) { h.T += .4; more(.4); }
}
/** the dance grows by whole turns, so that he still ends it facing the viewer; if he was already slowing down he picks up speed from where he is */
function danceOn(h) { if (h.xt >= TURN - 1e-9 && (h.ext || 0) < 2 - 1e-6 && HORA - h.spin > TURN + WHIRLUP) { h.spin = h.spin < SETTLE ? TURN + SETTLE / 2 + Math.max(0, h.spin) ** 2 / SETTLE / 2 : h.spin + TURN; h.xt -= TURN; h.ext = (h.ext || 0) + TURN; } }
/** a power was used */
function charged() { if (HTREE('mom') && !(H.momT > 0)) { H.mom = 3; H.momT = 8; } }
const atWar = h => E.some(e => !e.dead && e.s && !e.lurk && e.st !== 'sleep' && e.k !== 'umbra' && dist(e, h) < 400);
/** what his own steps bring while there is somebody to fight, d: how far he has just walked. Nothing pushed, thrown or carried counts. PACES: steps for a gift, their rest, how long it waits; steps between two patches of frost. LONGER: how much farther the Voinic then reaches */
const PACES = { pur: 100, rest: 4, keep: 8, rime: 72 }, LONGER = 24;
function paced(h, d) {
  if (!d || h.ghost || !S.cls || !(HTREE('pur') || sewn('bruma')) || !atWar(h)) return; if (sewn('bruma') && (h.rm = (h.rm || 0) + d) >= PACES.rime) { h.rm %= PACES.rime; frostAt(h); }
  if (HTREE('pur') && !(h.pur > 0) && !(h.purT > 0) && (h.went = (h.went || 0) + d) >= PACES.pur) { h.went = 0; h.pur = PACES.keep; h.purT = PACES.rest; gleam(h.x, h.y - 30, 40, 0xffdc78, .3, .7); burst(h.x, h.y - 30, 6, 0xffdc78, 70, 'star4', .6); }
}
/** the gift that is ready shows on him, and with the Solomonar it goes off by itself when somebody is near enough */
function giftOn(h, dt) { if (!(h.pur > 0) || h.dead) return; if (R() < dt * 9) fx('star4', h.x + rf(-13, 13), h.y - rf(10, 52), .4, (o, k) => sz(o.s.setTint(0xffdc78).setAlpha(1 - k), .5), h.y + 1); if (S.cls === 'solomonar' && E.some(e => ripe(e) && dist(e, h) < 84 + e.r && !blockedLine(h.x, h.y, e.x, e.y))) pulse(h); }
function pulse(h) { h.pur = 0; if (held() !== 'toiag') return pulseOf(h); AU.p('zap'); ringFx(h.x, h.y, 96, 0x8fd0ff, .3); let n = 0; for (const e of E) if (!e.dead && e.s && !e.hidden && dist(e, h) < 96 + e.r) { if (n++ < 6) bolt(h.x, h.y - 26, e.x, e.y - 24, 0x5aa8ff, .22, 1.5); hitFoe(e, .9, { quiet: n > 2 }); } }
/* ---- the patterns (TIPARE) at work */
/** Frost Step: a patch every few steps of a fight */
function frostAt(h) { if (R() < .35) AU.p('ice'); HZ.push({ kind: 'frost', x: h.x, y: h.y, r: 26, t: 0, T: 2.4, s: spr('bruma' + ri(0, 1), h.x, h.y, FLOOR + 6).setAlpha(0) }); }
function frostStep(h) { h.s.setAlpha(.8 * Math.min(1, h.t / .12, (h.T - h.t) / .6)); if (h.t >= h.T) h.done = 1; else for (const e of E) if (!e.dead && e.s && !e.hidden && e.st !== 'sleep' && dist(e, h) < h.r + e.r) e.slow = Math.max(e.slow || 0, .35); }
/** Fate's Thread: what the water would heal above full life is kept, up to one skin, and closes the next wounds */
function spill(v) { if (sewn('fir')) H.fir = Math.min(ST.mhp * .4, (H.fir || 0) + v); }
function mend() { H.fir = sewn('fir') ? Math.min(H.fir, ST.mhp * .4) : 0; const v = Math.min(H.fir, ST.mhp - H.hp); if (v < 1) return; H.hp += v; H.fir -= v; if (H.fir < 1) H.fir = 0; num(H.x, H.y - 94, '+' + Math.round(v), 0x7fffc0, 1.05); gleam(H.x, H.y - 28, 44, 0x7fffc0, .3, .7); burst(H.x, H.y - 26, 8, 0x7fffc0, 80, 'star4', .7); }
/** Tin Mirror: true when what flies at his back was sent home */
function mirrored(p) {
  if (!sewn('oglinda') || H.dead || H.ghost || H.inv > 0) return false; const a = H.fd * Math.PI / 4, x = Math.cos(a), y = Math.sin(a) * KY, v = Math.hypot(p.vx, p.vy) * Math.hypot(x, y); if (!v || (p.vx * x + p.vy * y) / v < .5) return false;
  const e = p.foe, w = e && !e.dead && e.s && !e.hidden ? Math.atan2(e.y - e.d.h * e.sc * .4 - p.y, e.x - p.x) : Math.atan2(-p.vy, -p.vx); Object.assign(p, { own: 1, foe: null, back: e, home: 7, split: 0, pierce: 0, mul: 1, life: 1.6, vx: Math.cos(w) * 320, vy: Math.sin(w) * 320 }); p.hits.clear(); p.s.setRotation(p.spin ? 0 : w).setTint(0xf0f4ff);
  gleam(H.x, H.y - 28, 46, 0xdfeaff, .25, .8); burst(p.x, p.y, 7, 0xe8f0ff, 100, 'star4', .5); AU.p('ice'); return true;
}
/** what one drop of the rain or the hail does */
function rainHit(h, e) { if (!h.ice) return hitFoe(e, .62, { sk: 1, src: 'b', slow: HTREE('b2') ? .8 : 0, quiet: 1 }); const fz = HTREE('a2') && !(h.fz || (h.fz = new Set())).has(e); if (fz) h.fz.add(e); hitFoe(e, .62 * (HTREE('a1') ? 1.4 : 1), { sk: 1, src: 'a', slow: 1.2, stun: fz ? .8 : 0, quiet: 1 }); }

/* ------------------------------------------------ the page */
Object.assign(UI, {
  tree() {
    if (!S.cls) return this.char(); const n = pts(), L = [['a', 'b'], ['a', 'a1'], ['a', 'a2'], ['b', 'b1'], ['b', 'b2'], ['a1', 'cA'], ['a2', 'cA'], ['b1', 'cB'], ['b2', 'cB'], ['mom', 'pur'], ['pur', 'wind'], ['hvy', 'exe'], ['exe', 'rep']];
    const node = k => { const [x, y, , lv] = TREE[k], q = nodeOf(k), why = barred(k), on = S.tree[k], cap = k === 'cA' || k === 'cB'; return `<button class="tn ${on ? 'on' : why ? 'lk' : 'can'} ${k === 'a' || k === 'b' ? 'pw' : cap ? 'cp' : ''}" data-a="nd" data-k="${k}" style="left:${x}%;top:${y}%" aria-label="${esc(TT(q[0]))}${on ? ', ' + T('învățată', 'learned') : ''}"><img src="${ski(q[2])}" alt="">${!on && lv > S.lvl ? `<b>${T('Niv.', 'Lvl')} ${lv}</b>` : ''}<span>${TT(q[0])}</span></button>`; };
    this.open(this.tabs('tree') + `<p class="mid tp">${n > 0 ? T('Puncte de pus: ', 'Points to spend: ') + `<b class="good">${n}</b>` : spent() >= PMAX ? T('Ai pus toate punctele', 'All points are spent') : T('Următorul punct: la nivelul ', 'Next point: at level ') + nextPt()}</p><div id="tree"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${L.map(([a, b]) => `<path d="M${TREE[a][0]} ${TREE[a][1]}L${TREE[b][0]} ${TREE[b][1]}" class="${S.tree[a] && S.tree[b] ? 'on' : S.tree[a] ? 'can' : ''}"/>`).join('')}</svg>${Object.keys(TREE).map(node).join('')}</div><p class="mid dim">${T('Poți uita totul la vatră, oricând, fără plată.', 'You can forget everything at the hearth, at any time, for free.')}</p>`, { ...this.tacts(), nd: b => this.power(b.dataset.k) });
  },
  power(k) {
    const [, , , lv] = TREE[k], q = nodeOf(k), why = barred(k), t = $('tip'), i = k === 'a' ? 0 : k === 'b' ? 1 : -1, r = RIVAL[k];
    t.innerHTML = `<div class="card pwr"><div class="hd"><img src="${ski(q[2])}" alt=""><div><b>${TT(q[0])}</b><small>${i > -1 ? T('Putere, se reîncarcă în ', 'Power, recovers in ') + mySk()[i].cd + ' s' : /^c/.test(k) ? T('Ultima treaptă', 'Last step') : r ? T('Forma puterii', 'Form of the power') : T('Dar', 'Gift')}</small></div></div><p>${TT(q[1])}</p>${r && !S.tree[k] && !S.tree[r] ? `<p class="dim">${T('Alegi una singură: aceasta sau ', 'Choose only one: this or ')}${TT(nodeOf(r)[0])}.</p>` : ''}</div>${why ? `<p class="mid ${S.tree[k] ? 'good' : 'bad'}">${why}</p>` : ''}<div class="row">${why ? '' : `<button class="hot" data-a="on">${T('Învață', 'Learn')}</button>`}<button data-a="no">${T('Înapoi', 'Back')}</button></div>`; t.hidden = false; t.scrollTop = 0;
    this.tacts2 = { no: () => t.hidden = true, on: () => { if (barred(k)) return; S.tree[k] = 1; t.hidden = true; AU.p('level'); save(); this.skills(); const y = $('panel').scrollTop; this.tree(); $('panel').scrollTop = y; } };
  },
  forget() { S.tree = {}; AU.p('soul'); save(); this.skills(); this.toast(T('Ai uitat totul', 'You have forgotten everything'), T('Punctele tale așteaptă', 'Your points are waiting')); this.tree(); }
});
