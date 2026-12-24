// one finger walks, two taps dash, a second finger may dash too, a lost finger lets go
module.exports = async ({ g, ev, wait, ok, start }) => {
  await start({ forest: 1 }); await ev('E = E.filter(e => e.boss); GM.god = 1'); const tap = (x, y) => g.touchscreen.tap(x, y);
  await tap(100, 560); await wait(70); await tap(108, 566); await wait(40); ok('two quick taps dash', await ev('H.dn < 1')); await wait(1400);
  await tap(100, 560); await wait(500); await tap(100, 560); await wait(60); ok('two slow taps do not', await ev('H.dn >= 1')); await wait(1300);
  await ev("window.PE = (t, id, x, y) => document.getElementById('touch').dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: x, clientY: y, bubbles: true }))");
  await ev("H.dn = 1; PE('pointerdown', 1, 120, 600); PE('pointermove', 1, 165, 600)"); await wait(400); ok('dragging walks', await ev('IN.x > .5'));
  await ev("PE('pointerdown', 2, 250, 500)"); await wait(40); await ev("PE('pointerup', 2, 250, 500)"); await wait(60); await ev("PE('pointerdown', 3, 252, 502)"); ok('a second finger can dash', await ev('H.roll > 0')); await ev("PE('pointerup', 3, 252, 502)"); ok('while the first still walks', await ev('IN.x > .5'));
  await ev("window.dispatchEvent(new Event('blur'))"); ok('leaving the page lets go of the drag', await ev('IN.x === 0 && IN.y === 0'));
};
