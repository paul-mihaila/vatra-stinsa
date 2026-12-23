'use strict';
/* The music: small slow tunes for an old console. Two pulse voices, a stepped triangle and a little noise, nothing else.
   A tune is a list of parts; a part is a row of bars, each with its chord and what the first voice sings: note:length, - is a rest.
   Lengths are counted in eighths. Fights with ordinary foes do not change the music; only the boss has a tune of its own. */
const TUNES = (() => {
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, num = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
  /** a chord: its low note, and four notes to break it into */
  const chord = c => { const m = /^([A-G])([#b]?)(m?)(7?)$/.exec(c), r = N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), lo = 36 + (r + 12) % 12, b = lo > 43 ? lo - 12 : lo, a = b + 24 > 60 ? b + 12 : b + 24; return [b, [a, a + (m[3] ? 3 : 4), a + 7, a + (m[4] ? 10 : 12)]]; };
  const part = (L, ch, mel) => { const C = ch.split(' ').map(chord), M = (mel || C.map(() => '-:' + L).join(' | ')).split(' | ').map((b, i) => { let t = 0; const o = []; for (const q of b.split(' ')) { const [n, l] = q.split(':'); if (n !== '-') o.push([t, num(n), +l]); t += +l; } if (t !== L) console.warn('bar of', t, 'for', L, b); return o; }); if (M.length !== C.length) console.warn('bars', M.length, C.length, ch); return C.map((c, i) => ({ c, m: M[i] })); };
  const song = (L, o, parts, form) => { const P = {}; for (const k in parts) P[k] = part(L, ...parts[k]); return { L, ...o, bars: form.split('').flatMap(k => P[k].map(b => ({ ...b, k }))) }; };
  /* Nearly all of it is in the old Romanian minor: D E F G# A B C, with its wide sad step from F to G#.
     bpm in quarters; lead, arp, low: loudness of the three voices; d: how much of its period the pulse is up; pat: how the chord is broken.
     dr: drums, one string a bar, two letters a step: k low drum, s snare, h tick, t toaca (the wooden board struck before prayer); dv: how loud */
  const A8 = [0, 1, 2, 1, 3, 1, 2, 1], O8 = '................', TO = 't.....t...t.t...', TL = 't...t...t.t.ttt.';
  return {
    title: song(8, { bpm: 66, lead: .15, d: .5, arp: .05, ad: .25, low: .2, pat: [-1, -1, -1, -1, 0, 2, 1, 2], hold: 1, dr: [O8, O8, O8, TO, O8, O8, O8, TL], dv: .55 }, {
      i: ['Dm Dm E Dm'],
      a: ['Dm Dm E Dm F E Am Dm', 'D5:3 E5:1 F5:4 | G#5:2 F5:1 E5:1 D5:4 | B4:2 E5:2 G#5:3 F5:1 | E5:2 D5:2 A4:4 | A5:3 G#5:1 F5:4 | E5:1 F5:1 E5:2 B4:4 | C5:2 B4:1 A4:1 G#4:2 A4:2 | D5:6 -:2'],
      b: ['F Am E Dm F E Am Dm', 'C5:2 F5:2 A5:4 | E5:3 D5:1 C5:4 | B4:2 D5:1 E5:1 G#5:4 | F5:2 E5:2 D5:4 | A4:2 C5:2 F5:2 A5:2 | G#5:3 F5:1 E5:4 | E5:1 D5:1 C5:2 B4:2 G#4:2 | A4:8']
    }, 'iaba'),
    sat: song(8, { bpm: 63, lead: .14, d: .5, arp: .045, ad: .125, low: .19, pat: [0, -1, 1, -1, 2, -1, 1, -1], hold: 1, dr: [O8, O8, O8, O8, O8, O8, O8, TO], dv: .4 }, {
      i: ['Dm E Dm Dm'],
      a: ['Dm E Dm Am Dm E Am Dm', 'A4:5 B4:1 A4:2 | G#4:2 F4:2 E4:4 | D4:2 F4:2 A4:3 G#4:1 | A4:6 -:2 | D5:4 C5:1 B4:1 A4:2 | B4:2 G#4:2 E4:4 | F4:1 E4:1 D4:2 C4:2 E4:2 | D4:6 -:2'],
      b: ['F Am Dm E F Dm E Dm', 'C5:3 A4:1 F4:4 | E5:4 C5:4 | F5:2 E5:1 D5:1 A4:4 | G#4:3 A4:1 B4:4 | A4:2 C5:2 F5:4 | E5:1 F5:1 E5:1 D5:1 A4:4 | B4:2 A4:1 G#4:1 F4:2 E4:2 | D4:6 -:2']
    }, 'iaba'),
    sat2: song(8, { bpm: 92, lead: .13, d: .5, arp: .055, ad: .25, low: .18, pat: A8, bs: 1, dr: ['k.......h.......', 'k.......h...t...'], dv: .5 }, {
      i: ['Am D Am E'],
      a: ['Am D Am G Am D E Am', 'A4:2 C5:1 D5:1 E5:4 | F#5:2 E5:1 D5:1 F#4:2 A4:2 | C5:2 B4:1 A4:1 E5:4 | D5:2 B4:2 G4:4 | A4:2 C5:1 D5:1 E5:2 A5:2 | F#5:3 E5:1 D5:4 | B4:2 D5:1 C5:1 B4:2 G#4:2 | A4:6 -:2'],
      b: ['F C G Am F C E E', 'A4:1 C5:1 F5:2 A5:4 | G5:3 E5:1 C5:4 | D5:2 B4:2 G4:2 B4:2 | C5:2 B4:1 A4:1 E4:4 | F4:2 A4:2 C5:4 | E5:2 D5:1 C5:1 G4:4 | B4:2 G#4:1 B4:1 E5:4 | D5:2 B4:2 G#4:4']
    }, 'iaba'),
    codru: song(8, { bpm: 96, lead: .13, d: .25, arp: .05, ad: .125, low: .2, pat: A8, bs: 1, dr: ['k.......k.....h.', 'k.....h.k...h...', 'k.......k.....h.', 'k...t...t.t.....'], dv: .6 }, {
      i: ['Dm Dm E Dm'],
      a: ['Dm Dm E Dm Dm Am E Dm', 'D5:3 E5:1 F5:2 E5:1 D5:1 | A5:4 G#5:1 F5:1 E5:2 | B4:2 E5:1 F5:1 G#5:3 F5:1 | E5:2 D5:2 A4:4 | D5:1 E5:1 F5:2 A5:2 B5:2 | C6:2 B5:1 A5:1 E5:4 | G#5:2 F5:1 E5:1 D5:1 C5:1 B4:2 | D5:6 -:2'],
      z: ['Dm F E Dm', '-:4 A4:1 G#4:1 A4:2 | -:8 | -:4 B4:1 A4:1 G#4:2 | -:8'],
      b: ['F E Dm Am F E E Dm', 'A5:4 F5:2 C5:2 | B5:2 G#5:2 E5:4 | F5:2 A5:1 G#5:1 F5:2 D5:2 | E5:3 D5:1 C5:4 | C5:2 D5:1 F5:1 A5:4 | G#5:1 A5:1 G#5:1 F5:1 E5:4 | B4:2 D5:2 E5:2 G#5:2 | A5:4 D5:4']
    }, 'iazbaz'),
    adanc: song(8, { bpm: 80, lead: .13, d: .25, arp: .045, ad: .125, low: .21, pat: [0, -1, 2, -1, 1, -1, 2, 3], bs: 1, dr: ['k...............', 'k.........t.....', 'k...............', 'k.....t...t.t...'], dv: .6 }, {
      i: ['E F E E'],
      a: ['E F E Am Dm F E E', 'E4:3 F4:1 G#4:4 | A4:2 G#4:1 F4:1 C4:4 | B4:3 A4:1 G#4:4 | C5:2 B4:1 A4:1 E4:4 | D5:3 C5:1 A4:4 | F4:2 A4:2 C5:2 A4:2 | G#4:1 A4:1 G#4:1 F4:1 E4:4 | E4:6 -:2'],
      b: ['Am E F Dm Am E F E', 'E5:4 C5:2 A4:2 | B4:2 G#4:2 E4:4 | C5:3 A4:1 F4:4 | F5:2 D5:2 A4:4 | E5:1 D5:1 C5:2 A4:4 | D5:2 B4:2 G#4:4 | A4:2 F4:2 C5:2 A4:2 | G#4:4 E4:4']
    }, 'iaiba'),
    prag: song(8, { bpm: 60, lead: .12, d: .125, arp: .04, ad: .25, low: .2, pat: [0, -1, 2, -1, 1, -1, 2, -1], heart: 1, dr: [O8, O8, O8, TO], dv: .5 }, {
      i: ['Dm Dm'], a: ['Dm E F E Dm F E E', 'A4:6 G#4:2 | F4:4 E4:4 | C5:6 A4:2 | B4:4 G#4:4 | D5:6 C5:1 B4:1 | A4:4 F4:4 | G#4:2 A4:2 F4:2 G#4:2 | E4:8']
    }, 'ia'),
    hut: song(6, { bpm: 100, lead: .14, d: .5, arp: .055, ad: .25, low: .16, pat: [0, -1, 1, -1, 2, -1], pluck: 1 }, {
      i: ['Dm Dm'],
      a: ['Dm E Dm Am F E Am Dm', 'A4:2 D5:2 F5:2 | G#5:2 F5:1 E5:1 B4:2 | D5:3 E5:1 F5:2 | E5:2 C5:2 A4:2 | A5:2 F5:2 C5:2 | B4:2 E5:1 F5:1 G#5:2 | E5:1 D5:1 C5:2 E5:2 | D5:6'],
      b: ['F Am E Dm F Dm E Dm', 'C5:2 F5:2 A5:2 | E5:3 D5:1 C5:2 | B4:2 G#4:2 B4:2 | D5:4 A4:2 | A5:1 G#5:1 F5:2 C5:2 | D5:2 F5:2 A5:2 | G#5:2 E5:2 B4:2 | D5:6']
    }, 'iaab'),
    burn: song(8, { bpm: 118, lead: .14, d: .25, arp: .05, ad: .125, low: .21, pat: A8, bs: 1, dr: ['k...h...k.k.h...', 'k...h...k...h.h.', 'k...h...k.k.h...', 'k...t...t.t.ttt.'], dv: .75 }, {
      a: ['Dm Dm E Dm F Am E E', 'D5:1 E5:1 F5:1 E5:1 D5:2 A4:2 | D5:1 E5:1 F5:1 G#5:1 A5:4 | G#5:2 F5:1 E5:1 B4:4 | F5:1 E5:1 D5:1 C5:1 D5:4 | A5:2 G#5:1 F5:1 C5:4 | E5:2 C5:2 A4:4 | B4:1 D5:1 E5:1 F5:1 G#5:2 B5:2 | A5:2 G#5:2 E5:4'],
      b: ['Dm Dm E E', 'D4:3 F4:1 E4:4 | D4:3 F4:1 G#4:4 | E4:3 G#4:1 F4:4 | B4:2 A4:2 G#4:4']
    }, 'bab'),
    // seven to the half bar, counted 2 2 3: it limps, as the dances of the south do
    boss: song(14, { bpm: 272, lead: .15, d: .25, arp: .05, ad: .125, low: .22, pat: [0, 1, 2, 1, 0, 1, 2, 0, 1, 2, 1, 3, 2, 1], war: 1 }, {
      i: ['E E'],
      a: ['E E F E Am F E E', 'E5:4 G#5:3 F5:2 E5:5 | B5:4 A5:3 G#5:7 | A5:2 C6:2 A5:3 F5:4 C5:3 | G#5:2 F5:2 E5:3 B4:7 | C5:2 E5:2 A5:3 B5:2 A5:2 E5:3 | F5:4 A5:3 C6:4 A5:3 | B5:2 A5:2 G#5:3 F5:2 E5:2 D5:3 | E5:7 B4:4 E5:3'],
      b: ['Dm Am E F Dm F E E', 'D5:2 F5:2 A5:3 F5:4 D5:3 | E5:4 C5:3 A4:7 | B4:2 E5:2 G#5:3 B5:4 G#5:3 | C6:4 A5:3 F5:7 | A5:2 G#5:2 F5:3 D5:2 F5:2 A5:3 | C6:2 A5:2 F5:3 C5:7 | G#5:1 A5:1 G#5:1 F5:1 E5:3 G#5:1 A5:1 G#5:1 F5:1 E5:3 | B5:7 E5:7'],
      c: ['E F Am E', 'E4:7 G#4:7 | A4:7 F4:7 | C5:7 B4:4 A4:3 | G#4:14']
    }, 'iabcab')
  };
})();
TUNES.ghost = { ...TUNES.sat, bpm: 54, key: -5, lead: .2, d: 0, arp: .04, ad: .5, low: .14, pat: [0, -1, -1, 2, -1, -1, 1, -1], dr: null, heart: 0 };
