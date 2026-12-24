// dead hero, boss that sleeps, stun, powers at any frame rate
module.exports = async ({ ev, g, wait, ok, start }) => {
  await start({ forest: 1 }); await ev('die()'); await wait(300); await g.click('#bBag').catch(() => 0); await wait(200);
  ok('the bag stays shut for a dead hero', await ev('H.dead > 0 && !document.querySelector("#dollbox")?.offsetParent'));
  await start({ cls: 'arcas', forest: 1 });
  const b = await ev(`(() => { const b = E.find(e => e.boss), hp = b.hp; hitFoe(b, 5, {}); const asleep = b.hp === hp; b.burn = 3; resetBoss(b); H.x = Z.spawn[0]; H.y = Z.spawn[1]; for (let i = 0; i < 120; i++) stepWorld(1 / 60); return { asleep, st: b.st, burn: b.burn, full: b.hp === b.mhp }; })()`);
  ok('a sleeping boss cannot be hurt', b.asleep, b); ok('the boss goes back to sleep healed and unburnt', b.st === 'sleep' && !b.burn && b.full, b);
  await start({ cls: 'solomonar', forest: 1 });
  const c = await ev(`(() => { let n = 0; const o = { ...LANDS }; for (const k in LANDS) LANDS[k] = () => n++; skill(0); const cast = !!H.cast; H.stun = 1; for (let i = 0; i < 40; i++) stepWorld(1 / 60); Object.assign(LANDS, o); return { cast, n, cd: H.cd && H.cd[0] }; })()`);
  ok('stun stops a power before it lands', c.cast && !c.n, c);
  const r = await ev(`(() => { const r = []; for (const f of [20, 21, 27, 30, 60, 90, 120]) { let n = 0; const o = shoot; shoot = (...a) => { if (a[4] && a[4].f === 'sufl0') n++; return o(...a); }; H.stun = 0; H.cast = null; H.breath = 1.2; H.bt = H.ba = 0; for (let i = 0; i < f * 1.4; i++) stepWorld(1 / f); shoot = o; r.push(n); } return r; })()`);
  await start({ forest: 1 }); await ev('H.cd = [0, 0]; H.spin = 2; H.dn = ST.dash'); await wait(200); const w = await ev('!!H.wB'); await ev('die()'); ok('the whirl ends with the hero', w && await ev('!H.wB && !H.spin'));
  ok('the dragon breath is as strong at any frame rate', r.every(n => n === 22), r);
  await start(); ok('no living water before Dochia gives it', await ev(`(() => { S.pot = 3; H.hp = 20; drink(); const a = !(H.heal > 0) && document.getElementById('bPot').hidden; UI.hearth(); const b = !document.querySelector('#panel [data-a=pot]') && !/apa vie/.test(document.getElementById('panel').textContent) && S.pot === 0; UI.close(); return a && b; })()`)); ok('her gift brings the button and full skins', await ev(`(() => { learn('herb'); H.hp = 20; const n = S.pot, a = !document.getElementById('bPot').hidden; GM.pause = 0; drink(); return a && n === 2 && S.pot === 1 && H.heal > 0; })()`)); ok('one skin gives back two fifths of a life', await ev(`(() => { sc.game.loop.stop(); ST.regen = 0; H.hp = 1; H.heal = 0; H.potT = 0; S.pot = 1; drink(); for (let i = 0; i < 90; i++) stepWorld(1 / 40); const v = (H.hp - 1) / ST.mhp; recalc(); sc.game.loop.start(sc.game.step.bind(sc.game)); return Math.abs(v - .4) < .005; })()`)); ok('the hearth heals and fills the flask', await ev('(H.hp = 20, S.pot = 0, UI.hearth(), H.hp === ST.mhp && S.pot === potMax())'));
};
