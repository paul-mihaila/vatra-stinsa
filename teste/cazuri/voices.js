// each master has a voice of its own: every blow is told before it lands, and every name asked for exists
module.exports = async ({ ev, ok, start }) => {
  const WARN = { moara: { bolt: 'mo_foc', fan: 'mo_foc', slam: 'mo_piatra' }, lupb: { charge: 'lu_goana', leap: 'lu_salt', howl: 'lu_urla' }, muma: { seeds: 'mu_ghinde', roots: 'mu_rad', ring: 'mu_val', burrow: 'mu_sapa' } };
  const LAND = { moara: ['mo_arunca', 'mo_izb', 'x_mo'], lupb: ['lu_fuga', 'lu_cade', 'x_lu'], muma: ['mu_arunca', 'mu_sparge', 'mu_iese', 'x_mu'] }, all = new Set;
  for (const [t, st, k] of [[1, 'hunt', 'moara'], [2, 'm2', 'lupb'], [3, 'm3', 'muma']]) {
    await start({ stage: st, forest: t, lvl: t * 3 });
    const r = await ev(`(() => { sc.game.loop.stop(); GM.pause = 0; GM.god = 1; S.auto = 0; UI.say = (w, l, cb) => cb && cb(); E = E.filter(e => e.boss); H.x = Z.boss[0]; H.y = Z.boss[1] + 120; const p0 = AU.p, L = [], b = E[0]; let T = 0; AU.p = n => L.push([+T.toFixed(2), n]);
      for (let i = 0; i < 60 * 70; i++) { T = i / 60; if (i === 1500) b.hp = b.mhp * .4; stepWorld(1 / 60); GM.t += 1 / 60; } b.hidden = 0; hitFoe(b, 1e7, {}); AU.p = p0; sc.game.loop.start(sc.game.step.bind(sc.game)); return { L, lost: [...new Set(L.map(q => q[1]))].filter(n => !AU.names.includes(n.replace(/_moara$/, '_moroi').replace(/_lupb$/, '_varcolac'))) }; })()`);
    const got = new Set(r.L.map(q => q[1])), miss = [...new Set([...Object.values(WARN[k]), ...LAND[k]])].filter(n => !got.has(n)); ok(k + ' is heard in every attack and in death', !miss.length, miss); ok(k + ' asks for no sound that is not there', !r.lost.length, r.lost);
    for (const [a, z] of { moara: [['mo_foc', 'mo_arunca'], ['mo_piatra', 'mo_izb']], lupb: [['lu_goana', 'lu_fuga'], ['lu_salt', 'lu_cade']], muma: [['mu_ghinde', 'mu_arunca'], ['mu_rad', 'mu_iese']] }[k]) { const i = r.L.findIndex(q => q[1] === z), w = r.L.filter(q => q[1] === a && q[0] < r.L[i]?.[0]).pop(), gap = w ? r.L[i][0] - w[0] : 0; ok(a + ' comes at least half a second before ' + z, gap >= .5, gap); }
  }
  const s = await ev(`(() => { const p0 = AU.p, L = []; AU.p = n => L.push(n); const c = { x: H.x + 40, y: H.y, a: 0 }; for (const i of ['izb', 'foc', 'ploaie', 'grind', 'balaur']) LANDS[i]({ ...c, i }); AU.p = p0; return ['p_izb', 'p_foc', 'p_ploaie', 'p_grind', 'p_balaur', 'p_hora', 'ciocan1', 'ciocan2', 'ciocan3', 'rara'].filter(n => !AU.names.includes(n) || (n[1] === '_' && n !== 'p_hora' && !L.includes(n))); })()`); ok('each power and each blow of the hammer has its own sound', !s.length, s);
};
