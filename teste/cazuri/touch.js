// one finger walks, a tap acts at once, a second finger may use a power while the first still walks, a lost finger lets go
module.exports = async ({ g, ev, wait, ok, start }) => {
  await start({ forest: 1 }); await ev('E = E.filter(e => e.boss); Z.nodes = []; for (const n of N) n.x = -9e3; GM.god = 1; 0'); const tap = (x, y) => g.touchscreen.tap(x, y);
  const p0 = await ev('[H.x, H.y]'); await tap(100, 560); await wait(70); await tap(108, 566); await wait(300); ok('two quick taps on the ground do nothing', await ev(`Math.hypot(H.x - ${p0[0]}, H.y - ${p0[1]}) < 1`));
  await ev(`spawn('strigoi', H.x + 90, H.y, 3, { awake: 1 }).stun = 99; window.PE = (t, id, x, y) => document.getElementById('touch').dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true }))`);
  await ev("PE('pointerdown', 1, 120, 600); PE('pointermove', 1, 165, 600)"); await wait(400); ok('dragging walks', await ev('IN.x > .5'));
  await g.tap('#bS0'); await wait(60); ok('a second finger uses a power', await ev('H.cd[0] > 0')); ok('while the first still walks', await ev('IN.x > .5'));
  await ev("window.dispatchEvent(new Event('blur'))"); ok('leaving the page lets go of the drag', await ev('IN.x === 0 && IN.y === 0'));
};
