'use strict';
/* Toma's forge. Two things are done here: a piece that is worn is made better, or a new one is made.
   Better means one of two: an ingredient set into its heart, which can be changed as often as one likes; or what a boss left, which makes an enchanted piece rare. */
/** Toma can only better pieces until his hammer is whole again */
const hamWhole = () => !!S.seen.ham;
const FORGE = { tab: 'up', slot: 'arma', pick: null, st: 1, rare: 0, w: 0 };
/** the pieces of figures a property is written with */
const affT = ([k, v]) => `+${T(String(v).replace('.', ','), v)}${TT(AFF[k])}`;
/** what the chosen ingredient would do to this piece: the piece as it would be, and the price; rare: what the boss left adds a property nobody can choose */
function plan(it, m) {
  if (!it || !m) return null; if (m === 'rare') return it.r === 1 ? { it: { ...it, r: 2 }, cost: rareCost(it), rare: 1 } : null;
  if (!HEART[m] || !fits1(it, m) || it.h && it.h[2] === m) return null; return { it: { ...it, r: Math.max(1, it.r), h: heartOf(m, it.lv) }, cost: heartCost(it, m) };
}
Object.assign(UI, {
  /** the round of nine places about the hero, the chosen one lit */
  ring(on) {
    const cell1 = k => { const it = S.eq[k]; return `<button class="it ${k === on ? 'sel' : ''}" data-a="sl" data-k="${k}" style="--r:${it ? RAR[it.r].c : '#54405e'}" aria-pressed="${k === on}" aria-label="${TT(SLOTS[k])}">${it ? `<img src="${icon(it)}" alt="">` : ''}<small>${TT(SLOTS[k])}</small></button>`; };
    return `<div class="gear fg"><div>${['cap', 'arma', 'maini', 'brau'].map(cell1).join('')}</div><div id="dollbox"></div><div>${['mantie', 'talisman', 'piept', 'picioare', 'picior2'].map(cell1).join('')}</div></div>`;
  },
  forge(tab = FORGE.tab, slot = FORGE.slot) {
    if (!past('m2')) return; if (tab !== FORGE.tab || slot !== FORGE.slot) { FORGE.pick = null; } FORGE.tab = tab; FORGE.slot = slot; const y0 = $('panel').querySelector('.fg') ? $('panel').scrollTop : 0;
    const head = `<div class="tabs"><button data-a="up" class="${tab === 'up' ? 'on' : ''}">${T('Îmbunătățește', 'Improve')}</button><button data-a="mk" class="${tab === 'mk' ? 'on' : ''} ${hamWhole() ? '' : 'shut'}">${T('Făurește', 'Craft')}${hamWhole() ? '' : ` <small>${S.ham.filter(Boolean).length} / 3</small>`}</button></div>`, shut = tab === 'mk' && !hamWhole();
    this.open(head + `<div class="fgp"></div>` + (shut ? this.noHammer() : this.ring(slot) + (tab === 'mk' ? this.making(slot) : this.bettering(slot))), {
      up: () => this.forge('up', slot), mk: () => this.forge('mk', slot), sl: b => this.forge(tab, b.dataset.k), in: b => { FORGE.pick = b.dataset.k; this.forge(); }, st: b => { FORGE.st = +b.dataset.v; this.forge(); }, wp: b => { FORGE.w = +b.dataset.v; this.forge(); }, ra: b => { FORGE.rare = +b.dataset.v; this.forge(); }, do: () => tab === 'mk' ? this.make(slot) : this.better1(slot)
    }); if (!shut) $('dollbox').append(doll(look(), 420)); $('panel').scrollTop = y0;
  },
  /** why nothing new can be made yet, and where the pieces of the hammer are */
  noHammer() { return `<p class="mid">${T('Ca să făurească piese noi, Toma are nevoie de ciocanul întreg.', 'To craft new pieces, Toma needs his hammer whole.')}</p><div class="mats hmr">${HAM.map((h, i) => `<div class="${S.ham[i] ? '' : 'no'}"><img src="${mico(['ciocan', 'coada', 'pana'][i])}" alt=""><span>${TT(h)}<small>${TT(MAPS[i].n)}</small></span><b>${S.ham[i] ? T('ai', 'have') : ''}</b></div>`).join('')}</div><p class="mid dim">${T('Până atunci poate îmbunătăți ce porți.', 'Until then he can improve what you wear.')}</p>`; },
  /** what is missing for a price, in words */
  lack(c) { const L = Object.entries({ gold: c.gold, ...c.m }).map(([k, n]) => [k, n - (k === 'gold' ? S.gold : S.mat[k] || 0)]).filter(q => q[1] > 0); return L.length ? T('Îți lipsesc: ', 'You are missing: ') + L.map(([k, n]) => n + ' ' + (k === 'gold' ? T('galbeni', 'gold') : TT(MATS[k]).toLowerCase())).join(', ') : ''; },
  /* ---- a worn piece */
  bettering(slot) {
    const it = S.eq[slot]; if (!it) return `<p class="mid dim">${hamWhole() ? T('Nu porți nimic aici. Făurește o piesă sau găsește una în cufere.', 'You wear nothing here. Craft a piece, or find one in a chest.') : T('Nu porți nimic aici. Caută în cufere și la căpetenii.', 'You wear nothing here. Look in chests and at the leaders.')}</p>`; if (it.b === 'par') return `<p class="mid dim">${T('Din parul ăsta nu mai iese nimic.', 'Nothing more can come of this stick.')}</p>`;
    const L = heartsFor(it), ok = m => !!plan(it, m); if (!FORGE.pick || !ok(FORGE.pick)) FORGE.pick = L.filter(ok).find(m => this.can(heartCost(it, m))) || L.find(ok) || (it.r === 1 ? 'rare' : null); const p = plan(it, FORGE.pick), chip = (k, img, t, n, dis, cur) => `<button data-a="in" data-k="${k}" class="ing ${k === FORGE.pick ? 'on' : ''} ${cur ? 'cur' : ''}" ${dis ? 'disabled' : ''}><img src="${mico(img)}" alt=""><span><b>${t}</b><small>${cur ? T('în inimă acum', 'in its heart now') : n}</small></span></button>`, have = m => T('ai ', 'you have ') + (S.mat[m] || 0);
    const row = L.map(m => { const cur = it.h && it.h[2] === m, twin = !cur && it.af.some(a => a[0] === HEART[m]); return chip(m, m, affT(heartOf(m, it.lv)), twin ? T('are deja asta', 'already has this') : TT(MATS[m]) + ', ' + have(m), cur || twin, cur); }).join(''), bm = BOSSM[clamp(it.st, 1, 3) - 1], rare = it.r === 1 ? chip('rare', bm, T('Fă-o rară: încă o proprietate', 'Make it rare: one more property'), TT(MATS[bm]) + ', ' + have(bm)) : '';
    const why = p ? this.lack(p.cost) : '', word = !p ? '' : p.rare ? T('Fă-o rară', 'Make it rare') : it.r ? T('Schimbă inima', 'Change its heart') : T('Farmecă piesa', 'Enchant it');
    return `<div class="card fc" style="--r:${RAR[it.r].c}"><div class="hd"><img src="${icon(it)}" alt=""><div><b>${itName(it)}</b><small>${TT(RAR[it.r].n)}, ${T('nivel', 'level')} ${it.lv}</small></div></div>${this.lines(it)}${it.h ? '' : `<p class="dim">${T('Nu are inimă', 'It has no heart')}</p>`}</div><h3 class="mid">${it.h ? T('Altă inimă', 'Another heart') : T('Ce să-i pui la inimă?', 'What goes into its heart?')}</h3><div class="ings">${row}${rare}</div>${p ? (p.rare ? '' : this.change(p.it)) + `<div class="mid">${this.cost(p.cost)}</div>${why ? `<p class="mid bad">${why}</p>` : ''}<div class="foot"><button class="big" data-a="do" ${why ? 'disabled' : ''}>${word}</button></div>` : ''}`;
  },
  better1(slot) {
    const it = S.eq[slot], p = plan(it, FORGE.pick); if (!p || !this.can(p.cost)) return; this.pay(p.cost); const was = new Set(props(it).map(affT)), r0 = it.r; it.r = p.it.r; if (!r0 && it.s == null) it.s = ri(0, RN[0].length - 1); if (p.rare) { const L = SLAFF[it.slot].filter(k => !it.af.some(a => a[0] === k) && !(it.h && it.h[0] === k)); if (L.length) it.af.push(roll(pick(L), it.lv, 1.15)); } else it.h = p.it.h;
    S.seen.made = 1; FORGE.pick = null; dressed(); this.strike(it, t => was.has(t) ? '' : 'nu', [[T('Bine', 'Good'), () => this.forge()]]);
  },
  /* ---- a new piece */
  making(slot) {
    const wl = slot === 'arma' ? CLS[S.cls].w : [ARM5.includes(slot) ? myFam() + '_' + slot : slot], w = wl[FORGE.w % wl.length], rare = FORGE.rare; if (S.lvl < MAKELV[FORGE.st - 1]) FORGE.st = MAKELV.filter(l => l <= S.lvl).length; const st = FORGE.st, c = makeCost(slot, st, rare), base = mkItem(slot, Math.max(S.lvl, MAKELV[st - 1]), 0, { b: w, st, bare: 1 }), full = S.bag.length >= 32, why = full ? T('Traista e plină: destramă ceva ca să faci loc', 'Your bag is full: salvage something to make room') : this.lack(c);
    return `${wl.length > 1 ? `<div class="seg wrap">${wl.map((b, i) => `<button data-a="wp" data-v="${i}" class="${b === w ? 'on' : ''}">${TT(BASES[b][0])}</button>`).join('')}</div>` : ''}<div class="mks">${[1, 2, 3].map(q => { const lk = S.lvl < MAKELV[q - 1]; return `<button data-a="st" data-v="${q}" class="it ${q === st ? 'sel' : ''} ${lk ? 'lk' : ''}" ${lk ? 'disabled' : ''}><img src="${icon({ slot, b: w, st: q, c: 1, r: 0 })}" alt=""><span>${lk ? T('de la nivelul ', 'from level ') + MAKELV[q - 1] : TT(BASES[w][q - 1])}</span></button>`; }).join('')}</div>
      <div class="seg">${[[0, T('Simplă', 'Common')], [1, T('Rară', 'Rare')]].map(([v, n]) => `<button data-a="ra" data-v="${v}" class="${+rare === v ? 'on' : ''}" >${n}</button>`).join('')}</div><p class="mid dim">${rare ? T('Două sau trei proprietăți și o inimă. Uneori iese o piesă de basm.', 'Two or three properties and a heart. Now and then it turns out legendary.') : T('O proprietate simplă. Inima i-o pui tu.', 'One simple property. You give it its heart.')}</p>
      ${S.eq[slot] ? `<p class="mid dim">${T('Fără proprietăți, față de ce porți:', 'Before any property, against what you wear:')}</p>` : ''}${this.change(base)}<div class="mid">${this.cost(c)}</div>${why ? `<p class="mid bad">${why}</p>` : ''}<div class="foot"><button class="big" data-a="do" data-w="${w}" ${why ? 'disabled' : ''}>${T('Făurește', 'Craft')}</button></div>`;
  },
  make(slot) {
    const wl = slot === 'arma' ? CLS[S.cls].w : [undefined], st = FORGE.st, rare = FORGE.rare, c = makeCost(slot, st, rare); if (!hamWhole() || !this.can(c) || S.lvl < MAKELV[st - 1] || S.bag.length >= 32) return; this.pay(c); const it = forged(slot, wl[FORGE.w % wl.length], st, rare); S.bag.push(it); it.nw = 1; S.seen.made = 1; save();
    this.strike(it, () => '', [[T('Îmbracă', 'Wear'), () => { this.wear(it); dressed(); AU.p('pick'); FORGE.tab = 'up'; this.forge('up', slot); }], [T('Pune-o în traistă', 'Put it in the bag'), () => this.forge()]]);
  },
  /* ---- three blows of the hammer; each one shows a part of the piece. A touch shows it all at once */
  strike(it, mark, acts) {
    const t = $('tip'), P = props(it), lines = [[`<b style="color:${RAR[it.r].c}">${itName(it)}</b><small>${TT(RAR[it.r].n)}, ${TT(SLOTS[it.slot]).toLowerCase()}, ${T('nivel', 'level')} ${it.lv}</small>`, 1], [this.baseline(it), 2], ...P.map((p, i) => [`<p class="${mark(affT(p))}">${it.h && p === it.h ? `<img src="${mico(p[2])}" alt="">` : ''}${affT(p)}</p>`, i < P.length / 2 && P.length > 1 ? 2 : 3])];
    t.innerHTML = `<div class="anv"><canvas width="132" height="92"></canvas></div><div class="rev mid" aria-live="polite">${lines.map(([h, n]) => `<div data-n="${n}">${h}</div>`).join('')}</div><div class="row" hidden>${acts.map(([n], i) => `<button class="${i ? '' : 'hot'}" data-a="k${i}">${n}</button>`).join('')}</div>`; t.hidden = false; t.scrollTop = 0;
    const c = t.querySelector('canvas'), g = c.getContext('2d'), row = t.querySelector('.row'), im = new Image(), t0 = performance.now(), D0 = 380, sp = []; let hit = 0, over = 0; im.src = icon(it); clearInterval(this.anv); g.imageSmoothingEnabled = false;
    const an = strikeArt(), show = n => t.querySelectorAll('.rev [data-n]').forEach(e => { if (+e.dataset.n <= n) e.classList.add('in'); }), end = () => { if (over) return; over = 1; hit = 3; show(3); row.hidden = false; clearInterval(this.anv); paint(9e9); this.tacts2 = tacts; if (it.r > 1) AU.p('rare'); }, tacts = { no: () => { t.hidden = true; acts[acts.length - 1][1](); } }; acts.forEach(([, f], i) => tacts['k' + i] = () => { t.hidden = true; f(); });
    const paint = ms => { const n = Math.floor(ms / D0), u = ms % D0 / D0, up = ms > D0 * 3 ? .25 : u < .62 ? Math.sin(u / .62 * Math.PI / 2) : Math.max(0, 1 - (u - .62) / .16); g.clearRect(0, 0, 132, 92); g.drawImage(an.anvil, 0, 0); const j = u < .1 && n > 0 && n < 4 ? 1 : 0; const done = ms > 8e8; if (im.complete) done ? g.drawImage(im, 44, 9, 42, 42) : g.drawImage(im, 44, 29 + j, 42, 23); g.save(); done ? (g.translate(116, 88), g.rotate(1.32)) : (g.translate(114, 34 + j), g.rotate(-.12 + up * 1.15)); g.drawImage(an.hammer, -52, -14); g.restore(); for (const s of sp) { const q = (ms - s[4]) / 380; if (q < 0 || q > 1) continue; g.fillStyle = q < .4 ? '#fff0b0' : q < .7 ? '#ffb040' : '#b04a20'; g.fillRect(Math.round(66 + s[0] * q * 46), Math.round(36 + s[1] * q * 34 + 50 * q * q), s[2], s[2]); } };
    this.tacts2 = { no: end }; c.parentNode.onclick = end; if (CALM.matches) { im.onload = () => paint(9e9); return end(); }
    this.anv = setInterval(() => { if (t.hidden || !c.isConnected) return clearInterval(this.anv); const ms = performance.now() - t0, n = Math.floor(ms / D0); if (n > hit && hit < 3) { hit++; AU.p('forge'); show(hit); for (let i = 0; i < 16; i++) { const a = -Math.PI * R(); sp.push([Math.cos(a) * rf(.4, 1.2), Math.sin(a) * rf(.5, 1.3), R() < .3 ? 2 : 1, 0, hit * D0]); } } paint(ms); if (ms > D0 * 3 + 330) end(); }, 33);
  }
});
/** the anvil and the hammer, drawn once with the hand that drew the rest of the game */
function strikeArt() {
  if (strikeArt.made) return strikeArt.made; const A = new Fx(132, 92, 66, 60); A.poly([-28, 31, 28, 31, 25, 19, -25, 19], '#4a3626', { tx: 'bark' }); A.ln(-24, 19, 24, 19, '#7a5c3c'); A.poly([-21, 19, 21, 19, 18, 12, -18, 12], '#4c5260'); A.poly([-11, 12, 11, 12, 9, 6, 13, 1, -13, 1, -9, 6], '#454a57'); A.poly([-30, -9, -30, 2, -38, 0, -49, -6, -46, -9], '#626876'); A.poly([-30, 2, 27, 2, 27, -9, -30, -9], '#727988'); A.ln(-46, -9, 27, -9, '#c4cad6'); A.ln(-30, 1, 27, 1, '#3c404c'); A.outline();
  const M = new Fx(70, 28, 52, 14); M.limb(0, 0, -42, 0, 3.4, 3, '#7a5230', 'bark'); M.poly([-52, -10, -36, -10, -36, 10, -52, 10], '#767a88'); M.ln(-52, -10, -36, -10, '#c8ccd8'); M.outline(); return strikeArt.made = { anvil: A.canvas(), hammer: M.canvas() };
}
