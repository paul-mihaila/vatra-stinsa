'use strict';
/* The base of all drawing: shared colours, tools for painting with a pen, effects, icons, and the baking of everything into sprite sheets. */
const TAU = Math.PI * 2, KY = .72, PAGE = 2048; // KY: how much the ground is foreshortened
function curve(p, M, L, Q, keep = 0) { const n = p.length / 2, P = i => [p[(i + n) % n * 2], p[(i + n) % n * 2 + 1]]; for (let i = 0; i < n; i++) { const a = P(i - 1), b = P(i), c = P(i + 1), u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], l = Math.hypot(...u) * Math.hypot(...v) || 1, k = (u[0] * v[0] + u[1] * v[1]) / l, f = i < keep || k > .42 ? 0 : k > -.34 ? .3 : .5; if (!f) { i ? L(...b) : M(...b); continue; } const x = [b[0] + u[0] * f, b[1] + u[1] * f]; i ? L(...x) : M(...x); Q(...b, b[0] + v[0] * f, b[1] + v[1] * f); } }
const SKIN = ['#eeb088', '#d9965f', '#a8663c', '#6e402a'], HAIRC = ['#3a2430', '#7a3d22', '#c46a24', '#f0b63c', '#a7a4bb', '#d23a2a'];
const PAL = [['#b01e30', '#d8c8a8', '#d89a34'], ['#23627e', '#c8ccc0', '#d8a044'], ['#3a6e42', '#d2c49a', '#c8622e'], ['#5e2f94', '#cdbccc', '#d8a83a'], ['#74482a', '#d2c2a2', '#b02c3a']], METAL = ['#a06a42', '#a8683a', '#8e9cb0', '#d09a3a'];
const INK = '#08090b', B = 1, SS = 2; // one art pixel per world unit; models are drawn SS times larger and reduced
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
/** reduce to pixel art in place: hard edges, few shades, a fine ordered dither between them */
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function pix(g, w, h, st = 18, hard = 1, top = 0) { const I = g.getImageData(0, top, w, h), d = I.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { if (hard) { if (d[i + 3] < 118) { d[i + 3] = 0; continue; } d[i + 3] = 255; } else if (!d[i + 3]) continue; const t = (BAY[(y & 3) * 4 + (x & 3)] / 16 - .47) * st * .8; for (let c = 0; c < 3; c++) d[i + c] = Math.round((d[i + c] + t) / st) * st; } g.putImageData(I, 0, top); return g; }
const small = (src, w, h, st, hard) => { const c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, w, h); pix(g, c.width, c.height, st, hard); return c; };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const lite = (c, k = .25) => mix(c, '#fff2d0', k), dark = (c, k = .3) => mix(c, '#12061e', k);
/* ---- 2D drawing: flowing outlines with sharp tips */
const pg = (g, p, c, lw = 0, ink = INK) => { g.beginPath(); curve(p, (x, y) => g.moveTo(x, y), (x, y) => g.lineTo(x, y), (u, v, x, y) => g.quadraticCurveTo(u, v, x, y)); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (lw) { g.lineWidth = lw; g.lineJoin = 'round'; g.strokeStyle = ink; g.stroke(); } };
const ln = (g, p, w, c) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length - 2; i += 2) g.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2); g.lineTo(p[p.length - 2], p[p.length - 1]); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
const disc2 = (g, x, y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
const star = (g, x, y, r, c, n = 8, q = .42) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, k = i % 2 ? r * q : r; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.fill(); };
/** six-petal rosette, carved on Romanian gates and beams */
function rosette(g, r, c, w) { g.strokeStyle = c; g.lineWidth = w; for (const q of [1, .92, .56]) { g.beginPath(); g.arc(0, 0, r * q, 0, TAU); g.stroke(); } for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a - .5) * r * .36, Math.sin(a - .5) * r * .36, Math.cos(a) * r * .55, Math.sin(a) * r * .55); g.quadraticCurveTo(Math.cos(a + .5) * r * .36, Math.sin(a + .5) * r * .36, 0, 0); g.stroke(); } for (let i = 0; i < 24; i++) { const a = i * TAU / 24, b = a + TAU / 48; g.beginPath(); g.moveTo(Math.cos(a) * r * .6, Math.sin(a) * r * .6); g.lineTo(Math.cos(b) * r * .86, Math.sin(b) * r * .86); g.lineTo(Math.cos(a + TAU / 24) * r * .6, Math.sin(a + TAU / 24) * r * .6); g.stroke(); } }

/* ------------------------------------------------ effects, white ones are tinted in game */
const flame = (g, i) => { const s = [0, 4, -4][i], t = i * 3; pg(g, [-13, 3, -16, -10, -11, -20, -12 + s, -30, -5, -25, -3 + s, -50 + t, 4, -32, 9 - s, -39, 11, -20, 15, -12, 11, 3], '#b4222a'); pg(g, [-10, 2, -11, -9, -6, -18, -5 + s, -26, -1, -20, 1 + s * .7, -38 + t, 5, -21, 8, -10, 8, 2], '#de6a1e'); pg(g, [-5, 1, -5, -8, 0, -23 + t, 4, -9, 4, 1], '#f6cc6a'); };
const orb = (a, b, c) => [40, 40, 20, 20, g => { star(g, 0, 0, 18, a + '90', 8, .6); star(g, 0, 0, 12, b, 6, .7); star(g, 0, 0, 6.4, c, 4, .7); }];
const FX = {
  glow: [128, 128, 64, 64, g => { const G = g.createRadialGradient(0, 0, 0, 0, 0, 62); G.addColorStop(0, '#fff'); G.addColorStop(.3, '#ffffff80'); G.addColorStop(1, '#fff0'); g.fillStyle = G; g.fillRect(-64, -64, 128, 128); }],
  umbraf: [64, 40, 32, 20, g => { const G = g.createRadialGradient(0, 0, 6, 0, 0, 28); G.addColorStop(0, '#050010d0'); G.addColorStop(.7, '#05001090'); G.addColorStop(1, '#05001000'); g.scale(1, .6); g.fillStyle = G; g.fillRect(-32, -32, 64, 64); }],
  dot: [12, 12, 6, 6, g => pg(g, [-5, 0, 0, -5, 5, 0, 0, 5], '#fff')], spark: [34, 8, 17, 4, g => pg(g, [-16, 0, 2, -3, 16, 0, 2, 3], '#fff')], star4: [30, 30, 15, 15, g => star(g, 0, 0, 14, '#fff', 4, .22)],
  ring: [130, 130, 65, 65, g => { g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 60, 0, TAU); g.stroke(); g.globalAlpha = .35; g.lineWidth = 15; g.beginPath(); g.arc(0, 0, 51, 0, TAU); g.stroke(); for (let i = 0; i < 28; i++) { const a = i * TAU / 28; g.save(); g.rotate(a); pg(g, [46, -3, 58, 0, 46, 3], '#fff'); g.restore(); } }],
  zona: [130, 130, 65, 65, g => { g.globalAlpha = .26; disc2(g, 0, 0, 60, 60, '#fff'); g.globalAlpha = 1; g.lineWidth = 3.6; g.strokeStyle = '#fff'; g.beginPath(); g.arc(0, 0, 59, 0, TAU); g.stroke(); g.globalAlpha = .8; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.stroke(); for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * TAU / 24); pg(g, [44, 0, 50, -3.4, 55, 0, 50, 3.4], '#fff'); g.restore(); } }], disc: [130, 130, 65, 65, g => disc2(g, 0, 0, 60, 60, '#fff')], px: [8, 8, 4, 4, g => { g.fillStyle = '#fff'; g.fillRect(-4, -4, 8, 8); }],
  sageata: [60, 16, 42, 8, g => { pg(g, [-40, 0, 4, -3, 4, 3], '#ffffff80'); ln(g, [-26, 0, 6, 0], 4.4, INK); ln(g, [-26, 0, 6, 0], 2, '#ffe6b0'); pg(g, [4, -6, 17, 0, 4, 6, 8, 0], '#e6f8ff', 1.4); for (const s of [-1, 1]) pg(g, [-28, 0, -34, 5 * s, -24, 4 * s, -19, 0], '#ff2e4a', 1); }],
  bilaf: orb('#2e6aff', '#6ad4ff', '#ffffff'), bilar: orb('#ff2e2e', '#ffa02e', '#fff6d0'), bilam: orb('#7a3aff', '#8fd8ff', '#ffffff'),
  ghinda: [34, 34, 17, 17, g => { star(g, 0, 0, 16, '#ff3a5a80', 6, .6); pg(g, [0, -11, 9, -3, 7, 8, 0, 12, -7, 8, -9, -3], '#ff8a2e', 2); pg(g, [0, -11, 9, -3, -9, -3], '#6a2a3a', 1.4); pg(g, [-4, 0, -1, 0, -2, 7], '#ffe6a0'); }],
  gheata: [30, 46, 15, 28, g => { pg(g, [0, 17, -9, -5, -5, -24, 2, -28, 9, -8], '#4ab8ff', 2); pg(g, [0, 17, -2, -6, 2, -28, 9, -8], '#d8f8ff'); }], frunza: [18, 12, 9, 6, g => pg(g, [-8, 0, 0, -5, 8, 0, 1, 2], '#fff')],
  radacina: [56, 78, 28, 68, g => { for (const p of [[-17, 4, -8, 6, -4, -20, -12, -44, -18, -20], [-6, 6, 8, 6, 8, -28, 0, -64, -5, -26], [6, 5, 17, 3, 18, -20, 24, -40, 8, -24]]) { pg(g, p, '#6a3450', 2.2); pg(g, [p[0], p[1], p[0] + 4, p[1], p[6], p[7]], '#ffa05a'); } }],
  suflet: [52, 72, 26, 48, g => { pg(g, [0, 18, -14, 6, -12, -10, -7, -20, -5, -42, 5, -28, 9, -34, 13, -12, 14, 4], '#1ea0ff'); pg(g, [0, 12, -9, 3, -8, -9, -2, -28, 6, -14, 9, 2], '#6af0ff'); pg(g, [0, 7, -5, 0, 0, -15, 5, 0], '#ffffff'); for (const x of [-3, 3]) pg(g, [x - 1.6, -3, x, -6, x + 1.6, -3, x, 0], '#0a2a5a'); }],
  raza: [30, 150, 15, 148, g => { const G = g.createLinearGradient(0, 0, 0, -146); G.addColorStop(0, '#fff'); G.addColorStop(1, '#fff0'); g.fillStyle = G; g.beginPath(); g.moveTo(-5, 0); g.lineTo(5, 0); g.lineTo(11, -146); g.lineTo(-11, -146); g.fill(); }],
};
const PORT = {}, portrait = k => PORT[k] || (PORT[k] = BUST[k]());

/* ------------------------------------------------ baking to Phaser textures */
const FR = {}; // name -> {t,ax,ay}
const sheets = {};
function pack(scene, key, list, draw) { // draw(item,x,y) onto the open page; pages are reused when a set is baked again
  let x = 0, y = 0, rh = 0, p = 0, at = []; const AP = PAGE / SS, open = draw.open, flush = () => { const id = key + '#' + p, h = y + rh; let c = sheets[id]; if (!c || c.height !== h) { if (scene.textures.exists(id)) scene.textures.remove(id); c = sheets[id] = cv(AP, h); c.fresh = 1; } const g = c.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, AP, h); g.drawImage(draw.from(), 0, 0, AP * SS, h * SS, 0, 0, AP, h); if (!draw.soft) pix(g, AP, h); if (c.fresh) { c.fresh = 0; const t = scene.textures.addCanvas(id, c); for (const [n, q, w, h2, b] of at) { t.add(n, 0, q[0], q[1], w, h2); FR[n] = { t: id, ax: b[2] / b[0], ay: b[3] / b[1] }; } } else scene.textures.get(id).refresh(); at = []; x = y = rh = 0; p++; };
  open(); for (const it of list) { const w = Math.round(it.b[0] * B), h = Math.round(it.b[1] * B); if (x + w > AP) { x = 0; y += rh; rh = 0; } if (y + h > AP) { flush(); open(); } draw(it, x, y, w, h); at.push([it.n, [x, y], w, h, it.b]); x += w; rh = Math.max(rh, h); } if (at.length) flush();
}
const D2 = soft => { let c, g; return Object.assign((it, x, y, w, h) => { g.save(); g.scale(SS, SS); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + it.b[2] * B, y + it.b[3] * B); g.scale(B, B); it.d(g); g.restore(); }, { open: () => { c = cv(PAGE, PAGE); g = c.getContext('2d'); }, from: () => c, soft }); };
function bakeStatic(scene) {
  const SOFT = ['glow', 'umbraf', 'raza', 'disc']; pack(scene, 'soft', SOFT.map(n => ({ n, b: FX[n], d: FX[n][4] })), D2(1));
  pack(scene, 'fx', Object.entries(FX).filter(([n]) => !SOFT.includes(n) && !OBJ[n]).map(([n, p]) => ({ n, b: p, d: p[4] })).concat([...'0123456789!+'].map(d => ({ n: 'n' + d, b: [12, 18, 6, 9], d: g => { g.font = '700 14px "Jersey 10",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.strokeStyle = INK; g.strokeText(d, 0, 1); g.fillStyle = '#fff'; g.fillText(d, 0, 1); } }))), D2());
  packPx(scene, 'wood', Object.entries(PIX).map(([n, p]) => { const X = new Px(...p); p[4](X); return { n, px: X.outline() }; })); packPx(scene, 'sign', Object.entries(SIGN).map(([n, p]) => { const X = new Px(...p); p[4](X); return { n, px: n === 'way' ? X.outline() : X }; })); bakeFauna(scene); bakeSkill(scene); bakeProps(scene); bakeDrops(scene); bakeFolk(scene); packPx(scene, 'lash', SLASH.flatMap((L, h) => L.map((px, i) => ({ n: (h ? 'sm' : 'sl') + i, px }))));
  for (const k in CREA) if (k !== 'umbra') bakeFoe(scene, k);
}
/* ------------------------------------------------ pictures for menus */
const ICO = {};

