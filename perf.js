'use strict';
/* What the phone really does, switched on from the test tools: frames a second, the longest stop of the last ten seconds, and since it was switched on the stops over 50 ms and the pieces of ground painted ahead / too late.
   It counts real frames, not the time of the simulation, which hides everything over 50 ms; menus and the time the page is hidden are left out. */
const PERF = {
  on: 0, KEY: 'vatra.perf',
  set(on) { this.on = on ? 1 : 0; try { localStorage.setItem(this.KEY, this.on); } catch (e) { } if (!on) { if (this.el) this.el.hidden = true; return; } if (!this.el) { this.el = document.createElement('div'); this.el.id = 'perf'; $('stage').append(this.el); } this.el.hidden = false; this.f = []; this.last = this.slow = this.shown = 0; this.g0 = [GR.ahead, GR.now]; if (!this.run) { this.run = 1; requestAnimationFrame(t => this.tick(t)); } },
  tick(t) {
    if (!this.on) { this.run = 0; return; } requestAnimationFrame(t => this.tick(t)); if (document.hidden || GM.pause || !GM.on || sc.cov) { this.last = 0; return; }
    if (this.last) { const d = t - this.last; this.f.push([t, d]); if (d > 50) this.slow++; } else this.f = []; this.last = t; while (this.f.length && t - this.f[0][0] > 1e4) this.f.shift();
    if (t - this.shown < 500 || !this.f.length) return; this.shown = t; const L = this.f.filter(f => t - f[0] < 2000), m = L.reduce((a, f) => a + f[1], 0) / L.length, w = Math.max(...this.f.map(f => f[1])), c = sc.game.canvas;
    this.el.textContent = `${Math.round(1000 / m)} ${T('cadre/s', 'fps')} · ${T('cea mai lungă oprire', 'longest stop')} ${Math.round(w)} ms\n${T('opriri peste 50 ms', 'stops over 50 ms')}: ${this.slow} · ${T('pământ', 'ground')} ${GR.ahead - this.g0[0]}/${GR.now - this.g0[1]} · ${c.width}×${c.height}${sc.up.hidden ? '' : '+'}`;
  }
};
{ const ready = UI.ready; UI.ready = function () { ready.call(this); try { if (DEV && +localStorage.getItem(PERF.KEY)) PERF.set(1); } catch (e) { } }; }
