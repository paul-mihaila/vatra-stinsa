// the light a villager stands in keeps its colour when the hero comes near: clothes do not wash out to grey
module.exports = async ({ ev, wait, ok, start }) => {
  for (const [who, st, f] of [['P', 'm3', 3], ['b', 'hunt', 1], ['s', 'm2', 0]]) {
    await start({ stage: st, forest: who === 'P' ? 0 : f, lvl: 6 }); if (who === 'P') { await ev('goMute(1)'); await wait(1500); }
    const r = await ev(`(() => { sc.game.loop.stop(); const n = N.find(n => n.f === '${who}'), E0 = E, h = [H.x, H.y], v = [sc.x0, sc.y0]; E = []; sc.x0 = n.x - GM.vw / 2; sc.y0 = n.y - GM.vh / 2; const at = d => { H.x = n.x; H.y = n.y + d; sc.light(); return [10, 28, 46].map(u => { const q = sc.lg.getImageData(Math.round((n.x - sc.x0 + 8) * .25), Math.round((n.y - u - sc.y0 + 8) * .25), 1, 1).data; return [q[0], q[1], q[2]]; }); }; const far = at(400), near = at(45); H.x = h[0]; H.y = h[1]; sc.x0 = v[0]; sc.y0 = v[1]; E = E0; sc.game.loop.start(sc.game.step.bind(sc.game)); return { far, near }; })()`);
    const d = Math.max(...r.far.flatMap((q, i) => q.map((v, k) => Math.abs(v / Math.max(...q) - r.near[i][k] / Math.max(...r.near[i]))))); ok(who + ' keeps the same colours near and far', d < .12, { d, ...r });
  }
};
