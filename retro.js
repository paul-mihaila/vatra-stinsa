'use strict';
/* The 8-bit look: the whole picture is brought to one small palette, with a checker of pixels between two neighbouring colours.
   It runs once a frame on the game canvas, where one canvas pixel is one art pixel. Without WebGL the picture simply stays as drawn. */
const PAL8 = ('050608 0b0e12 12171b 1b2227 28323a 3a4750 52626c 74858e 9fb0b4 ccd8d4 f4f6ea ' + // night, stone, silver
  '0a110e 121d16 1c2b1d 2a3f27 405834 647f48 94a860 ' + // moss
  '120c0b 20140f 342018 4e3122 6e4a30 946a42 bc925c dcc08a f0e2b8 ' + // wood, gold, bone
  '1c080b 360d13 5c141c 8a1e26 bc2c2e e0503c f07830 f8a83c ffd868 fff2b0 ' + // blood and fire
  '8a5238 b87850 dca47c f0c8a0 ' + // skin
  '0c1424 142440 203c66 2f5f98 4a94d0 84ccf0 c8f0ff ' + // frost and lightning
  '0c2a2c 14504e 1f8480 44c0ac 90f0d0 ' + // spirits
  '1a1226 30204a 52387a 8060b0').split(' ').map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)));
const RETRO = { on: 1, dith: .036, n: 32 };
const okl = (r, g, b) => { const f = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; r = f(r); g = f(g); b = f(b); const l = Math.cbrt(.4122 * r + .5363 * g + .0515 * b), m = Math.cbrt(.2119 * r + .6807 * g + .1074 * b), s = Math.cbrt(.0883 * r + .2817 * g + .63 * b); return [.2105 * l + .7936 * m - .0041 * s, (1.978 * l - 2.4286 * m + .4506 * s) * 1.3, (.0259 * l + .7828 * m - .8087 * s) * 1.3]; };
/** every colour's nearest one in the palette; the steps are finer in the dark, where most of the game lives */
function palTable() {
  const n = RETRO.n, c = document.createElement('canvas'); c.width = n * n; c.height = n; const g = c.getContext('2d'), I = g.createImageData(n * n, n), L = PAL8.map(p => okl(...p)), v = i => 255 * (i / (n - 1)) ** 2;
  for (let b = 0; b < n; b++) for (let y = 0; y < n; y++) for (let r = 0; r < n; r++) { const q = okl(v(r), v(y), v(b)); let k = 0, m = 9; for (let i = 0; i < L.length; i++) { const p = L[i], d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < m) { m = d; k = i; } } const o = (y * n * n + b * n + r) * 4; I.data.set(PAL8[k], o); I.data[o + 3] = 255; }
  g.putImageData(I, 0, 0); return c;
}
const RETRO_FS = `precision mediump float;uniform sampler2D uMainSampler;uniform sampler2D uLut;uniform vec2 uOff;uniform float uH;uniform float uD;varying vec2 outTexCoord;
float b2(vec2 a){a=floor(a);return fract(a.x*.5+a.y*a.y*.75);}
void main(){vec3 c=texture2D(uMainSampler,outTexCoord).rgb;vec2 p=mod(vec2(floor(gl_FragCoord.x),uH-1.-floor(gl_FragCoord.y))+uOff,4.);float d=b2(p*.5)*.25+b2(p);
c=clamp(sqrt(c)+(d-.47)*uD,0.,1.);vec3 q=floor(c*${RETRO.n - 1}.+.5);gl_FragColor=vec4(texture2D(uLut,vec2((q.b*${RETRO.n}.+q.r+.5)/${RETRO.n * RETRO.n}.,(q.g+.5)/${RETRO.n}.)).rgb,1.);}`;
function retro(scene) {
  const r = scene.renderer; if (!r || !r.gl || !RETRO.on) return; const W = Phaser.Renderer.WebGL, cam = scene.cameras.main;
  class Retro extends W.Pipelines.PostFXPipeline {
    constructor(game) { super({ game, renderTarget: true, fragShader: RETRO_FS }); }
    onBoot() { this.lut = r.canvasToTexture(palTable(), null, true, false); }
    onDraw(t) { this.set1i('uLut', 1); this.set2f('uOff', ((cam.scrollX % 4) + 4) % 4, ((cam.scrollY % 4) + 4) % 4); this.set1f('uH', r.height); this.set1f('uD', RETRO.dith); this.bindTexture(this.lut, 1); this.bindAndDraw(t); }
  }
  try { r.pipelines.addPostPipeline('Retro', Retro); cam.setPostPipeline('Retro'); } catch (e) { console.warn('no palette', e); }
}
