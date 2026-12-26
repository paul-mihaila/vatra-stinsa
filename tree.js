'use strict';
/* ------------------------------------------------ the tree of powers. Points come fast at first, then every other level (ptsAt). Both powers grow into one of two forms, and one
   of them into its last shape; six quiet gifts stand beside. Everything can be forgotten at the hearth, for nothing. */
const FORMS = {
  voinic: {
    a1: [['Cutremur', 'Earthquake'], ['Izbitura lovește a doua oară după o clipă, cu 80% din putere.', 'Earthbreaker strikes again a moment later, at 80% of its power.'], 'izb1'], a2: [['Falia', 'Fissure'], ['Pământul crapă în linie dreaptă, în față: daune mai mari, amețeală mai lungă.', 'The ground splits in a straight line ahead: more damage and a longer stun.'], 'izb2'],
    b1: [['Vârtejul', 'Whirlwind'], ['Hora trage dușmanii spre tine în loc să-i împingă.', 'The dance pulls enemies towards you instead of pushing them away.'], 'hora1'], b2: [['Hora de fier', 'Iron dance'], ['Primești cu 40% mai puține daune cât te învârți.', 'You take 40% less damage while you spin.'], 'hora2'],
    exe: [['Călăul', 'Executioner'], ['Loviturile de bază fac +50% daune celor amețiți.', 'Basic blows deal +50% damage to stunned enemies.'], 'exe'], hvy: [['Mână grea', 'Heavy hands'], ['Fiecare a patra lovitură cade roată, pe toți din jur, cu +40% daune.', 'Every fourth blow sweeps all around you for +40% damage.'], 'hvy'], pur: [['Goana', 'Pursuit'], ['După eschivă, prima lovitură sare asupra dușmanului.', 'After a dodge, your first blow leaps at the enemy.'], 'pur'],
    cA: [['Spărgătorul de munți', 'Mountain breaker'], ['Dacă Izbitura prinde trei dușmani, se reîncarcă de două ori mai repede.', 'When Earthbreaker hits three enemies, half its cooldown is given back.'], 'cA1'], cB: [['Hora fără sfârșit', 'Endless dance'], ['Fiecare dușman răpus de Horă o lungește, cu cel mult 2 secunde.', 'Every enemy slain by the dance makes it last longer, up to 2 seconds.'], 'cB1']
  },
  arcas: {
    a1: [['Trei săgeți', 'Split arrow'], ['Trei săgeți de foc deodată, în evantai.', 'Three fire arrows at once, spread in a fan.'], 'foc1'], a2: [['Săgeata grea', 'Heavy arrow'], ['O singură săgeată cu +40% daune, care împinge și amețește.', 'A single arrow with +40% damage that pushes back and stuns.'], 'foc2'],
    b1: [['Ploaie largă', 'Wide rain'], ['Săgețile acoperă un loc cu o treime mai larg.', 'The arrows cover a place one third wider.'], 'ploaie1'], b2: [['Ploaie deasă', 'Thick rain'], ['Ploaia ține cu o secundă mai mult și încetinește.', 'The rain lasts one second longer and slows enemies.'], 'ploaie2'],
    exe: [['Ochitorul', 'Marksman'], ['Săgețile de bază fac +40% daune celor aflați departe.', 'Basic arrows deal +40% damage to distant enemies.'], 'exe2'], hvy: [['Vârf de oțel', 'Steel tip'], ['Fiecare a patra săgeată trece prin toți dușmanii.', 'Every fourth arrow passes through all enemies.'], 'hvy2'], pur: [['Din săritură', 'Leaping shot'], ['După eschivă, prima săgeată e sigur critică.', 'After a dodge, your first arrow is always critical.'], 'pur2'],
    cA: [['Ochi de vultur', 'Eagle eye'], ['Dacă Săgeata de foc prinde trei dușmani, se reîncarcă de două ori mai repede.', 'When Fire arrow hits three enemies, half its cooldown is given back.'], 'cA2'], cB: [['Ploaia fără sfârșit', 'Endless rain'], ['Fiecare dușman răpus de ploaie o lungește, cu cel mult 2 secunde.', 'Every enemy slain by the rain makes it last longer, up to 2 seconds.'], 'cB2']
  },
  solomonar: {
    a1: [['Grindină grea', 'Heavy hail'], ['Bucăți mai mari de gheață: +40% daune.', 'Bigger lumps of ice: +40% damage.'], 'grind1'], a2: [['Viscolul', 'Blizzard'], ['Grindina acoperă un loc mai larg și îngheață o clipă pe fiecare.', 'The hail covers a wider place and freezes each enemy for a moment.'], 'grind2'],
    b1: [['Suflare lungă', 'Long breath'], ['Balaurul suflă cu aproape o secundă mai mult.', 'The dragon breathes for almost a second longer.'], 'balaur1'], b2: [['Solzi', 'Scales'], ['Primești cu 40% mai puține daune cât suflă balaurul.', 'You take 40% less damage while the dragon breathes.'], 'balaur2'],
    exe: [['Trăsnetul rece', 'Cold strike'], ['Fulgerul de bază face +50% daune celor încetiniți.', 'Basic lightning deals +50% damage to slowed enemies.'], 'exe3'], hvy: [['Fulger ramificat', 'Forked lightning'], ['Fiecare al patrulea fulger sare la încă doi dușmani.', 'Every fourth lightning leaps to two more enemies.'], 'hvy3'], pur: [['Descărcarea', 'Discharge'], ['La capătul eschivei, fulgerul lovește roată în jurul tău.', 'At the end of a dodge, lightning strikes all around you.'], 'pur3'],
    cA: [['Norul se întoarce', 'Returning cloud'], ['Dacă Grindina prinde trei dușmani, se reîncarcă de două ori mai repede.', 'When Hail hits three enemies, half its cooldown is given back.'], 'cA3'], cB: [['Balaurul nesătul', 'Hungry dragon'], ['Fiecare dușman răpus de foc lungește suflarea, cu cel mult 2 secunde.', 'Every enemy slain by the fire makes the breath last longer, up to 2 seconds.'], 'cB3']
  }
};
const GIFTS = { mom: [['Avânt', 'Momentum'], ['După eschivă ataci cu 30% mai repede, timp de 3 secunde.', 'After a dodge you attack 30% faster for 3 seconds.'], 'mom'], wind: [['Suflu nou', 'Second wind'], ['Trei dușmani răpuși în 4 secunde îți dau înapoi 6% din viață.', 'Slaying three enemies within 4 seconds restores 6% of your life.'], 'wind'], rep: [['Răsplata', 'Reprisal'], ['Când ești lovit, prima putere se reîncarcă cu o secundă mai repede. Cel mult o dată la 3 secunde.', 'When you are hit, your first power recovers one second sooner. At most once every 3 seconds.'], 'rep'] };
/** id: place on the screen in hundredths, what must be known before (any one of them), the level it asks for */
const TREE = { a: [25, 9, []], b: [75, 9, ['a'], 4], a1: [11, 31, ['a']], a2: [39, 31, ['a']], b1: [61, 31, ['b']], b2: [89, 31, ['b']], cA: [25, 52, ['a1', 'a2'], 10], cB: [75, 52, ['b1', 'b2'], 10], mom: [17, 72, ['a']], pur: [50, 72, ['mom']], wind: [83, 72, ['pur']], hvy: [17, 89, ['a']], exe: [50, 89, ['hvy']], rep: [83, 89, ['exe']] }, RIVAL = { a1: 'a2', a2: 'a1', b1: 'b2', b2: 'b1', cA: 'cB', cB: 'cA' };
const PMAX = 11, spent = () => Object.keys(S.tree).length, ptsAt = l => Math.min(PMAX, l < 5 ? l - 1 : 3 + Math.floor((l - 4) / 2)), pts = () => Math.max(0, ptsAt(S.lvl) - spent()), nextPt = () => { let l = S.lvl + 1; while (ptsAt(l) <= spent()) l++; return l; }; // levels 2, 3, 4, then 6, 8 ... 20. A story that had more keeps what it learned
const nodeOf = k => k === 'a' || k === 'b' ? (s => [s.n, s.d, s.i])(CLS[S.cls].sk[k === 'a' ? 0 : 1]) : GIFTS[k] || FORMS[S.cls][k];
/** why a node cannot be taken now: nothing, or a reason in words */
function barred(k) {
  const [, , need0, lv] = TREE[k]; if (S.tree[k]) return T('Învățată', 'Learned'); if (RIVAL[k] && S.tree[RIVAL[k]]) return T('Ai ales deja: ', 'You have already chosen: ') + TT(nodeOf(RIVAL[k])[0]); if (need0.length && !need0.some(q => S.tree[q])) return T('Întâi: ', 'First: ') + need0.map(q => TT(nodeOf(q)[0])).join(T(' sau ', ' or '));
  if (lv > S.lvl) return T('De la nivelul ', 'From level ') + lv; return pts() > 0 ? '' : T('Nu ai niciun punct', 'You have no points');
}
/** the picture of a power, in the form it has taken */
const formIcon = i => { const q = 'ab'[i], k = S.tree[q + 1] ? q + 1 : S.tree[q + 2] ? q + 2 : q, f = nodeOf(k)[2]; return PAINT[f] ? f : CLS[S.cls].sk[i].i; };

/* ------------------------------------------------ what the gifts do in a fight */
const HTREE = k => S.cls && S.tree[k];
/** how much harder this blow lands because of what was learned */
const edge = (e, o) => o.b && HTREE('exe') && (S.cls === 'voinic' ? e.stun > 0 || e.dz > GM.t : S.cls === 'arcas' ? dist(e, H) > 170 : e.slow > 0) ? S.cls === 'arcas' ? 1.4 : 1.5 : 1;
/** the arrow loosed first after a dash carries its luck with it */
const sure = o => !!o.cr;
const ward = () => HTREE('b2') && (S.cls === 'voinic' && H.spin > 0 || S.cls === 'solomonar' && H.breath > 0) ? .6 : 1;
/** the first power counts whom it hit: at the third it gives half its rest back */
function struck(e, o) { const q = H.as; if (o.src !== 'a' || !q || q.done || !HTREE('cA')) return; q.add(e); if (q.size > 2) { q.done = 1; H.cd[0] *= .5; ringFx(H.x, H.y, 60, 0xffdc78, .4); } }
function onHurt() { if (HTREE('rep') && !(H.rep > 0) && H.cd[0] > 0) { H.rep = 3; H.cd[0] = Math.max(0, H.cd[0] - 1); } }
function onKill(e) {
  if (HTREE('wind')) { H.kt = (H.kt || []).filter(t => GM.t - t < 4); H.kt.push(GM.t); if (H.kt.length > 2) { H.kt = []; H.hp = Math.min(ST.mhp, H.hp + ST.mhp * .06); burst(H.x, H.y - 26, 8, 0x9fe8b0, 80, 'star4', .7); } }
  if (e.src !== 'b' || !HTREE('cB') || (H.ext || 0) >= 2) return; if (S.cls === 'voinic') { if (H.spin > 0) H.xt = (H.xt || 0) + .4; } else if (S.cls === 'solomonar') { if (H.breath > 0) { H.breath += .4; H.ext = (H.ext || 0) + .4; } } else { const h = HZ.find(h => h.kind === 'rain' && !h.ice && !h.done); if (h) { h.T += .4; H.ext = (H.ext || 0) + .4; } }
}
/** the dance grows by whole turns, so that he still ends it facing the viewer */
function danceOn(h) { if (h.xt >= TURN && (h.ext || 0) < 2 && HORA - h.spin > TURN * 1.5) { h.spin += TURN; h.xt -= TURN; h.ext = (h.ext || 0) + TURN; } }
function dodged() { H.rm = null; if (HTREE('mom')) H.mom = 3; if (HTREE('pur')) H.pur = 1.6; }
function dashEnd(h) { if (S.cls !== 'solomonar' || !(h.pur > 0)) return; h.pur = 0; AU.p('zap'); ringFx(h.x, h.y, 96, 0x8fd0ff, .3); let n = 0; for (const e of E) if (!e.dead && e.s && !e.hidden && dist(e, h) < 96 + e.r) { if (n++ < 6) bolt(h.x, h.y - 26, e.x, e.y - 24, 0x5aa8ff, .22, 1.5); hitFoe(e, .9, { quiet: n > 2 }); } }
/** the first blow after a dash carries him to his foe */
function lunge(t) { H.pur = 0; if (!t) return; const d = Math.hypot(t.x - H.x, t.y - H.y), g = Math.max(0, d - t.r - 24); if (g < 6) return; H.kx = (t.x - H.x) / d * g * 9.4; H.ky = (t.y - H.y) / d * g * 9.4; puff(H.x, H.y, 5, 70, 0xb0a4a0, 5); }
/* ---- the patterns (TIPARE) at work */
/** Frost Step: a patch every few steps of the dash */
function rime(h) { if (!sewn('bruma') || h.rm && dist(h.rm, h) < 24) return; if (!h.rm) AU.p('ice'); h.rm = { x: h.x, y: h.y }; HZ.push({ kind: 'frost', x: h.x, y: h.y, r: 26, t: 0, T: 2.4, s: spr('bruma' + ri(0, 1), h.x, h.y, FLOOR + 6).setAlpha(0) }); }
function frostStep(h) { h.s.setAlpha(.8 * Math.min(1, h.t / .12, (h.T - h.t) / .6)); if (h.t >= h.T) h.done = 1; else for (const e of E) if (!e.dead && e.s && !e.hidden && e.st !== 'sleep' && dist(e, h) < h.r + e.r) e.slow = Math.max(e.slow || 0, .35); }
/** Fate's Thread: what the water would heal above full life is kept, up to one skin, and closes the next wounds */
function spill(v) { if (sewn('fir')) H.fir = Math.min(ST.mhp * .4, (H.fir || 0) + v); }
function mend() { H.fir = sewn('fir') ? Math.min(H.fir, ST.mhp * .4) : 0; const v = Math.min(H.fir, ST.mhp - H.hp); if (v < 1) return; H.hp += v; H.fir -= v; if (H.fir < 1) H.fir = 0; num(H.x, H.y - 94, '+' + Math.round(v), 0x7fffc0, 1.05); gleam(H.x, H.y - 28, 44, 0x7fffc0, .3, .7); burst(H.x, H.y - 26, 8, 0x7fffc0, 80, 'star4', .7); }
/** Tin Mirror: true when what flies at his back was sent home. A dash still only lets it pass */
function mirrored(p) {
  if (!sewn('oglinda') || H.dead || H.ghost || H.roll > 0 || H.inv > 0) return false; const a = H.fd * Math.PI / 4, x = Math.cos(a), y = Math.sin(a) * KY, v = Math.hypot(p.vx, p.vy) * Math.hypot(x, y); if (!v || (p.vx * x + p.vy * y) / v < .5) return false;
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
    t.innerHTML = `<div class="card pwr"><div class="hd"><img src="${ski(q[2])}" alt=""><div><b>${TT(q[0])}</b><small>${i > -1 ? T('Putere, se reîncarcă în ', 'Power, recovers in ') + CLS[S.cls].sk[i].cd + ' s' : /^c/.test(k) ? T('Ultima treaptă', 'Last step') : r ? T('Forma puterii', 'Form of the power') : T('Dar', 'Gift')}</small></div></div><p>${TT(q[1])}</p>${r && !S.tree[k] && !S.tree[r] ? `<p class="dim">${T('Alegi una singură: aceasta sau ', 'Choose only one: this or ')}${TT(nodeOf(r)[0])}.</p>` : ''}</div>${why ? `<p class="mid ${S.tree[k] ? 'good' : 'bad'}">${why}</p>` : ''}<div class="row">${why ? '' : `<button class="hot" data-a="on">${T('Învață', 'Learn')}</button>`}<button data-a="no">${T('Înapoi', 'Back')}</button></div>`; t.hidden = false; t.scrollTop = 0;
    this.tacts2 = { no: () => t.hidden = true, on: () => { if (barred(k)) return; S.tree[k] = 1; t.hidden = true; AU.p('level'); save(); this.skills(); const y = $('panel').scrollTop; this.tree(); $('panel').scrollTop = y; } };
  },
  forget() { S.tree = {}; AU.p('soul'); save(); this.skills(); this.toast(T('Ai uitat totul', 'You have forgotten everything'), T('Punctele tale așteaptă', 'Your points are waiting')); this.tree(); }
});

/* ------------------------------------------------ painted icons for the forms, the gifts and the plain Earthbreaker */
const NEWICONS = {
  ...(() => {
    const iron = '#a4b3c5', pale = '#f6eed5', gold = '#daa857', ink = '#161321',
      hide = '#a35b36', red = '#bf3941', ice = '#99dcff', white = '#e9fcff', jade = '#46ab78';
    const family = (a,b) => (draw,back) => back ? [a,b,draw,back] : [a,b,draw];
    const earth = family('#81513c','#190f14'), forest = family('#38634a','#081612'),
      storm = family('#2c62a4','#070c20'), quiet = family('#534942','#151416');
    const arc = (X,x,y,r,h,a,b,c,w=1) => {
      for(let t=a;t<=b;t+=.024)
        for(let j=0;j<w;j+=.55) X.p(x+(r-j)*Math.cos(t),y+(h-j)*Math.sin(t),c);
    };
    const stone = (X,x,y,s) => {
      X.poly([x-s,y,x,y-s,x+s,y-1,x+s-1,y+s,x-s+1,y+s], '#ab8870');
      X.ln(x-s,y,x,y-s,'#ead3a5');
    };
    const mace = (X,x,y,r) => {
      X.limb(-15,-18,x,y,4,5,hide);
      X.limb(x-r*.95,y-r*1.14,x,y,6,6,iron);
      X.disc(x,y,r,r,'#758497');
      for(let i=0;i<6;i++) {
        const a=i*Math.PI/3-.17, u=Math.cos(a)*r,v=Math.sin(a)*r;
        X.limb(x+u*.76,y+v*.76,x+u*1.62,y+v*1.62,r*.58,1,iron);
      }
      X.disc(x-1,y-1,r*.48,r*.48,'#465168');
      X.disc(x-1,y-1,r*.35,r*.35,'#d7e2eb');
    };
    const blow = repeat => earth(X=>{
      X.poly([-23,10,-10,7,5,9,23,6,22,23,-22,23],'#845a41');
      if(repeat) for(const [r,h] of [[20,10],[13,5]]) {
        arc(X,0,9,r,h,0,6.3,ink,3);
        arc(X,0,8,r,h,0,6.3,'#d8b27f',2);
      }
      for(const s of [-1,1]) X.poly([0,8,s*13,12,s*9,13,s*17,18,s*5,13,s*8,12],ink);
      X.poly([0,9,4,14,1,15,4,23,-2,15,1,13],ink);
      for(const p of [[-16,2,2],[14,-5,3],[18,3,1],[9,-12,1]]) stone(X,...p);
      mace(X,0,repeat?0:2,repeat?6:7);
    },X=>{for(const s of [-1,1]) for(let i=0;i<3;i++) X.ln(s*(6+i*3),8,s*(11+i*5),-5+i*4,'#c89e74');});
    // Local coordinates along the shaft, measured back from the tip.
    const arrow = (X,x,y,u,v,s=1,fire=false) => {
      const n=Math.hypot(u-x,v-y), a=(u-x)/n,b=(v-y)/n;
      const at=(d,h=0)=>[x+a*d-b*h*s,y+b*d+a*h*s];
      const shape=(c,...p)=>X.poly(p.flatMap(([d,h])=>at(d*s,h)),c);
      X.limb(u,v,...at(4*s),2*s,2*s,'#edc586');
      for(const h of [-3,3]) X.poly([...at(n),...at(n+2,h),...at(n-4,h),...at(n-7)],red);
      if(fire) {
        shape('#e75720',[0,0],[5,-5],[11,-6],[8,-3],[17,-2],[11,1],[14,5],[8,4],[6,6]);
        shape('#ffca42',[1,0],[7,-4],[13,-2],[9,0],[11,3],[6,4]);
      }
      shape(iron,[0,0],[9,-4],[7,0],[9,4]);
      shape(white,[0,0],[9,4],[6,0]);
    };
    const shield=(X,x,y,s,dent=false)=>{
      for(const [k,c] of [[1,iron],[.83,ink],[.73,hide]]) {
        const p=[-13,-11,0,-15,13,-11,12,2,8,10,0,16,-8,10,-12,2];
        if(dent) p.push(-6,-4);
        X.poly(p.map((v,i)=>v*s*k+(i%2?y:x)),c);
      }
      X.disc(x,y,4*s,4*s,iron);
    };
    const shard=(X,x,y,s)=>{
      X.poly([x,y-12*s,x+6*s,y-1,x,y+11*s,x-6*s,y-1],ice);
      X.poly([x,y-12*s,x,y+7*s,x-6*s,y-1],white);
    };
    const dragon=(X,x,y)=>{
      const P=(p,c)=>X.poly(p.map((v,i)=>v+(i%2?y:x)),c);
      P([-6,-5,-12,-15,-2,-10,3,-4],pale);
      P([-8,-5,-14,-8,-11,0,-16,3,-8,5,-12,11,0,5],red);
      P([-9,11,-8,-4,-4,-9,2,-8,6,-4,13,-3,14,1,1,1,-3,5],jade);
      P([-6,2,4,7,11,6,9,9,1,10,-6,8],'#31855e');
      for(const i of [5,10]) P([i,1,i+2,1,i,4],pale);
      X.disc(x,y-4,2,1.6,'#ffcb36'); X.p(x+1,y-4,ink); X.p(x+11,y-2,ink);
    };
    return {
      izb: blow(false),
      izb1: blow(true),
      izb2: earth(X=>{
        const p=[-8,11,3,0,-2,-3,9,-11,6,-13,15,-20,10,-13,13,-11,4,-3,9,0,-1,12];
        X.poly(p.map((v,i)=>v-(i%2?0:2)),'#e1ba86');
        X.poly(p,ink);
        X.ln(6,-6,17,-4,ink); X.ln(1,-2,-4,-10,ink);
        X.poly([-9,17,-3,14,9,13,16,16,4,20,-8,21],'#946546');
        stone(X,8,10,2);
        mace(X,-5,10,6);
      }),
      hora1: earth(X=>{
        for(let k=0;k<3;k++) for(let t=0;t<1;t+=.005) {
          const a=k*2.094+t*3.7;
          for(let j=0;j<5*Math.sin(t*3.14);j+=.5) {
            const r=21-18*t-j;
            X.p(r*Math.cos(a),r*Math.sin(a),j<1?pale:j<3?'#c19870':'#825444');
          }
        }
        for(const p of [[-12,-12,3],[15,-3,3],[-4,13,2],[0,-4,1]]) stone(X,...p);
      }),
      hora2: earth(X=>{
        arc(X,0,2,19,10,3.14,6.3,iron,3);
        X.limb(-6,17,1,3,4,6,pale); X.limb(1,3,8,15,5,3,pale);
        X.limb(-14,-4,13,-9,4,4,pale); X.disc(14,-10,3,3,iron); X.limb(14,-12,14,-15,2,1,iron);
        X.poly([-5,-8,4,-9,4,0,10,6,-9,7,-4,0],red,{folds:3});
        X.disc(-1,-13,4,5,iron); X.ln(-3,-12,3,-12,ink); X.p(1,-12,gold);
        for(let i=-3;i<=3;i++){
          const x=i*5.5,y=10-i*i*.94;
          X.poly([x-2,y-3,x+2,y-3,x+2,y+3,x,y+5,x-2,y+3],iron);
          X.ln(x-2,y-3,x+2,y-3,pale); X.disc(x,y,1,1,gold);
        }
      },X=>{arc(X,0,4,21,12,.5,2.7,pale); arc(X,0,-4,20,7,3.2,4.52,'#d7b384'); arc(X,0,-5,18,9,3.55,4.35,pale);}),
      cA1: earth(X=>{
        X.poly([-21,12,-6,-5,-2,3,-6,6,0,18], '#ab8870');
        X.poly([2,-6,21,13,5,18,0,7,5,3], '#ae9076');
        X.poly([-17,9,-6,-5,-5,1,-10,5,-9,2],pale);
        X.poly([2,-6,14,6,7,2,6,5],pale);
        X.poly([-6,4,-13,15,-9,14,-5,9,-3,15,-4,8],'#654438');
        X.poly([8,4,14,14,9,12,6,15],'#694939');
        mace(X,-1,-11,5);
        stone(X,12,-9,2); stone(X,-14,-5,2);
      }),
      cB1: earth(X=>{
        for(let i=0;i<3;i++){
          const a=i*2.094, p=(x,y)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
          const blade=(c,...q)=>X.poly(q.flatMap(v=>p(...v)),c);
          blade(iron,[-14,-3],[-13,-11],[-6,-17],[3,-19],[12,-16],[18,-9],[10,-12],[4,-10],[-3,-7],[-7,-1],[-9,-6]);
          blade(white,[-13,-10],[-6,-17],[3,-19],[12,-16],[18,-9],[10,-14],[2,-16],[-6,-14]);
          X.disc(...p(-9,-10),2,2,gold);
        }
      }),
      foc1: forest(X=>{for(const s of [-1,1,0]) arrow(X,s*16,s?-12:-21,s*3,14,1,true);}),
      foc2: forest(X=>{
        shield(X,-2,1,1);
        X.disc(1,-1,5,6,ink);
        arrow(X,18,-11,-16,10,1.65);
        X.poly([-7,0,-1,-5,-3,1,-1,6,-6,5],hide);
        X.ln(-1,-5,-3,1,gold);
      }),
      ploaie1: forest(X=>{
        arc(X,0,10,19,8,0,6.3,gold,1.45);
        for(const x of [-14,0,14]) arrow(X,x,x?9:15,x+3,x?-10:-16,.88);
      }),
      ploaie2: forest(X=>{
        for(let i=-2;i<=2;i++) arrow(X,i*7-2,17-Math.abs(i)*4,i*7+2,-17+Math.abs(i)*3,.8);
      },X=>{for(let x=-15;x<18;x+=7) X.ln(x,-16,x-5,16,'#7aa690');}),
      cA2: forest(X=>{
        X.poly([-20,8,-16,-6,-8,-14,3,-15,13,-7,8,5,-1,9,1,16,-8,11,-11,16,-12,7], '#dac9a7');
        X.poly([9,-6,18,-3,20,2,16,9,15,4,5,3,-2,6],gold);
        X.ln(7,2,16,2,ink); X.p(13,-2,ink);
        X.poly([-14,-9,8,-5,2,1,-6,0],ink);
        X.disc(-2,-4,4,4,'#ffb528'); X.disc(-1,-4,2,2,ink); X.p(-2,-5,white);
        X.poly([-13,-12,9,-6,5,-5,-7,-8],pale);
      }),
      cB2: forest(X=>{
        for(let i=-1;i<=1;i++) arrow(X,-7,10,4+i*8,i?-15:-19,.94);
        X.poly([-13,-5,4,1,-6,18,-16,14],hide);
        X.limb(-13,-5,4,1,4,4,gold);
        X.limb(-14,12,-6,15,3,3,gold);
        arc(X,7,6,10,10,-1.25,1.85,pale,2);
        X.poly([6,-5,17,-8,12,2],pale);
      }),
      grind1: storm(X=>{
        X.poly([-17,-4,-10,-15,4,-17,15,-9,17,5,7,16,-7,15,-16,7], '#5d9cdb');
        X.poly([-17,-4,-10,-15,4,-17,11,-7,7,7,-6,11,-16,7],ice);
        X.poly([-17,-4,-10,-15,4,-17,-4,-8,-11,-5,-16,7],white);
        X.poly([4,-17,15,-9,11,-7,-4,-8], '#bcefff');
        X.poly([6,-17,1,-6,6,-5,-4,4,0,6,-9,15,-4,7,-9,4,0,-3,-4,-5], '#142541');
        X.ln(0,0,9,3,'#213458');
      }),
      grind2: storm(X=>{
        for(let i=0;i<3;i++){
          const a=i*2.094;
          for(let t=0;t<1;t+=.01){
            const r=20-6*t;
            X.disc(r*Math.cos(a+t*1.7),r*Math.sin(a+t*1.7),2.5-2*t,2.5-2*t,ice);
          }
          arc(X,0,0,13,13,a+.45,a+1.7,'#649ccf',2);
          shard(X,16*Math.cos(a),16*Math.sin(a),.5);
        }
        for(let i=0;i<6;i++){
          const a=i*1.047;
          const u=Math.cos(a),v=Math.sin(a);
          X.limb(0,0,9*u,9*v,3,1,white);
          for(const s of [-1,1]) X.ln(4*u,4*v,7*u+s*2*v,7*v-s*2*u,white);
        }
      }),
      balaur1: storm(X=>{
        dragon(X,-10,-3);
        X.poly([-5,1,21,-1,17,2,23,4,17,6],ice);
        X.limb(-4,1,21,3,2,1,white);
      }),
      balaur2: storm(X=>{
        shield(X,0,0,1.15);
        for(let j=3;j>=0;j--) for(let i=-Math.min(2,3-j);i<=Math.min(2,3-j);i+=2){
          const x=i*4,y=j*6-10;
          X.poly([x-4,y,x+4,y,x+3,y+6,x,y+9,x-4,y+5],ink);
          X.poly([x-4,y,x+3,y,x+3,y+5,x,y+7,x-3,y+4],jade);
          X.ln(x-3,y+2,x,y+6,'#a5e3a1'); X.ln(x,y+5,x+2,y+2,'#267551');
        }
      }),
      cA3: storm(X=>{
        for(const [x,y,r] of [[-12,-8,6],[-4,-11,9],[6,-8,7]]) X.disc(x,y,r,r*.79,'#a6b6d2');
        shard(X,-5,7,.87);
        arc(X,1,1,16,16,-.35,1.98,white,3);
        X.poly([9,-6,20,-9,17,1],white);
      }),
      cB3: storm(X=>{
        for(let i=0;i<150;i++){
          const a=-1.52+i*.035,x=14*Math.cos(a),y=14*Math.sin(a);
          if(i%11===0) X.limb(x,y,x*1.4-y*.19,y*1.4+x*.19,5,1,gold);
          const r=1+i*.03;
          X.disc(x,y,r,r,jade);
        }
        dragon(X,-6,-10);
        X.limb(12,-7,0,-6,5,1,'#7ad889');
        X.poly([3,-9,6,-9,4,-5],pale);
      }),
      mom: quiet(X=>{
        X.poly([-5,-16,10,-11,3,2,8,7,16,8,17,12,10,15,-2,11,-12,5],hide);
        X.limb(-6,-15,10,-10,5,5,'#c38d51');
        X.limb(-11,5,8,15,3,3,'#d7b78a');
        X.limb(8,15,16,12,3,2,'#d7b78a');
        for(let i=0;i<3;i++) X.ln(-1-i,-8+i*4,5-i,-6+i*4,gold);
      },X=>{for(let i=0;i<3;i++) X.ln(-17-i*2,-10+i*6,-7-i*2,-10+i*6,pale);}),
      exe: quiet(X=>{
        X.disc(3,11,10,9,iron);
        X.poly([-7,9,8,11,9,14,-7,12],ink);
        X.limb(0,8,-2,17,3,2,iron); X.ln(-6,7,9,9,pale);
        X.limb(-16,9,5,-16,4,4,hide);
        X.poly([-4,-16,7,-12,16,-11,15,-4,10,2,1,-6,-6,-9],iron);
        X.poly([16,-11,15,-4,10,2,7,-1,12,-6],white);
        X.disc(0,-10,2,2,gold);
      }),
      exe2: quiet(X=>{
        for(const r of [10,8,6,4,2]) X.disc(10,-6,r*.72,r,r%4?pale:red);
        arrow(X,10,-6,-16,10,1);
      }),
      exe3: quiet(X=>{
        for(const s of [-1,1]) X.limb(0,16,s*12,4,7,1,ice);
        shard(X,0,9,.92);
        X.poly([1,-19,11,-19,3,-10,10,-10,-3,6,0,-5,-7,-5],gold);
        X.ln(3,-18,-5,-6,pale); X.ln(-4,-6,5,-8,pale); X.ln(5,-8,-3,6,pale);
      }),
      wind: quiet(X=>{
        X.disc(-8,-5,8,8,red); X.disc(6,-5,8,8,red);
        X.poly([-16,-5,14,-5,11,4,-1,16,-13,4],red);
        X.limb(-13,-6,-10,-10,2,2,'#ffb08c');
        for(const [x,y,r] of [[14,-3,4],[9,9,3]]){
          X.ln(-11,y+r,x,y+r,pale); X.ln(-6,y+r-1,x,y+r-1,pale);
          arc(X,x,y,r,r,-2.7,1.6,pale,1.5);
        }
      }),
      hvy: quiet(X=>{
        X.poly([-14,-5,14,-5,13,7,7,16,-7,16,-14,6],hide);
        for(let i=0;i<4;i++){
          const x=i*7-11,y=[-8,-11,-10,-7][i];
          X.limb(x,y,x,0,7,6,i===3?gold:'#bd7950');
          X.limb(x-1,y,x+1,y,i===3?5:3,i===3?5:3,i===3?'#fff5ae':'#908489');
        }
        X.limb(-13,4,1,1,8,6,'#d18b59');
      }),
      hvy2: quiet(X=>{
        shield(X,-8,-3,.68); shield(X,7,4,.68);
        for(const x of [-8,7]) X.disc(x,-x*.23,3,4,ink);
        arrow(X,21,-4,-19,5,1.1);
        for(const x of [-8,7]) X.ln(x-3,1-x*.23,x-3,3-x*.23,gold);
      }),
      hvy3: quiet(X=>{
        for(const [x,y] of [[-15,9],[-2,-12],[15,5]]) X.disc(x,y,5,5,ice);
        X.poly([-15,9,-16,-4,-10,-2,-4,-13,1,-12,1,-1,9,-5,15,5,6,1,-4,6,-4,-6,-9,4,-12,2],white);
      }),
      rep: quiet(X=>{
        shield(X,-4,1,1,true);
        arc(X,2,0,16,15,-1.2,1.45,gold,3);
        X.poly([2,-16,14,-18,10,-9],pale);
      }),
      pur: quiet(X=>{
        X.limb(-6,4,-16,11,5,2,pale);
        X.limb(-6,4,5,4,5,4,pale); X.limb(5,4,1,14,4,2,pale);
        X.poly([-1,-7,-17,-5,-12,-2,-19,2,-5,1],red);
        X.limb(-6,4,0,-6,6,8,pale); X.disc(3,-12,4,4,pale);
        X.limb(0,-6,11,-5,4,3,pale);
        X.poly([10,-6,16,-13,22,-13,13,-4],iron);
        X.limb(9,-9,13,-2,2,2,gold);
      }),
      pur2: quiet(X=>{
        X.limb(-13,-12,-12,1,8,7,hide); X.limb(-12,1,-5,-2,7,5,hide); X.limb(-16,-11,-9,-11,3,3,gold);
        X.ln(-14,6,-4,6,'#c39673'); X.ln(-11,10,2,10,'#c39673'); arrow(X,20,-7,-5,9,1.16);
        for(const p of [[-14,9,2],[-10,13,1],[0,14,1]]) stone(X,...p);
      }),
      pur3: quiet(X=>{
        for(const s of [-1,1]){
          X.limb(s*6,-12,s*5,5,8,7,hide);
          X.limb(s*5,5,s*10,8,7,6,'#cc9560');
          X.limb(s*3,-10,s*9,-10,3,3,gold);
        }
        X.poly([-12,-2,-21,5,-16,5,-17,10,-3,15,-6,18,14,12,11,10,21,5,12,-2,16,5,5,9,8,11,-2,13,-12,9,-10,5,-17,4],ice);
        X.ln(-16,10,-4,14,white);
      }),
      lock: ['#50535a','#15171c',X=>{
        arc(X,0,-7,10,11,Math.PI,6.3,iron,5);
        arc(X,0,-7,9,10,3.2,5,pale);
        for(const x of [-8,8]) X.limb(x,-7,x,0,5,5,iron);
        X.poly([-13,-3,13,-3,13,12,9,16,-9,16,-13,12], '#87909d');
        X.ln(-12,-2,11,-2,pale);
        X.disc(0,4,3,3,ink); X.poly([0,5,-2,12,2,12],ink);
        for(const x of [-10,10]) X.disc(x,10,1.5,1.5,iron);
      }]
    };
  })()
};

Object.assign(PAINT, NEWICONS);
