// from the first night to the forge: the steps that could leave a player stuck
module.exports = async ({ g, ev, wait, ok, start, ready }) => {
  await ev(`S = { ...NEW(), lang: 'en', name: 'Test' }; UI.resume()`); await wait(1500); ok('a new story starts in the burning village', await ev(`S.stage === 'prologue' && Z.id === 'prolog'`));
  const say = async () => { for (let i = 0; i < 60; i++) { if (!await ev('!document.getElementById("say").hidden && (document.getElementById("say").click(), 1)')) break; await wait(240); } };
  await start({ forest: 1, cls: 'arcas' }); await ev('GM.god = 1'); await ev('killFoe(E.find(e => e.boss))'); await wait(500); ok('the boss leaves a soul', await ev(`S.wins === 1 && Z.nodes.some(n => n.k === 'suflet')`));
  await g.reload(); await ready(g); await g.mouse.click(200, 300); await wait(300); await ev('UI.resume()'); await wait(900); await ev('goForest(1, 0)'); await wait(1400); await ev('GM.god = 1'); ok('the soul is still there after leaving the game', await ev(`Z.nodes.some(n => n.k === 'suflet')`));
  await ev('killFoe(E.find(e => e.boss))'); await wait(300); ok('and there is never a second one', await ev(`Z.nodes.filter(n => n.k === 'suflet' && !n.gone).length === 1`));
  await ev(`(n => { E = E.filter(e => e.boss); H.x = n.x; H.y = n.y + 20; })(Z.nodes.find(n => n.k === 'suflet' && !n.gone))`); await wait(700); await ev('interact()'); await wait(2300); await say(); ok('the soul can be taken', await ev(`S.stage === 'soul'`), await ev('S.stage'));
  await ev('recall()'); await wait(4500); await say(); await ev('H.x = Z.forge[0]; H.y = Z.forge[1] + 30'); await wait(700); await ev('interact()'); await wait(1500); await say(); ok('and brings Toma back', await ev(`S.stage === 'm2' && N.some(n => n.k === 'smith')`), await ev('S.stage'));
  await start({ stage: 'm2' }); ok('each map holds one piece of the hammer', await ev(`(() => { S.ham = [0, 0, 0]; const h = [1, 2, 3].map(t => genForest(t)), k = (z, n) => z.nodes.filter(q => q.k === n).length; return h.map(z => [k(z, 'ham0'), z.packs.filter(p => p.ham).length, k(z, 'ham2')].join('')).join(' '); })()`) === '100 010 001');
  await start({ stage: 'craft' }); await ev('S.top = 9; S.maxTier = 9; UI.obj(); save()'); await g.reload(); await ready(g); ok('the story survives a reload', await ev(`S.stage === 'craft' && S.top === 9`));
};
