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
  const UP3 = [0, 1, 2, 3, 2, 1], UP4 = [0, 1, 2, 3, 2, 3, 2, 1], SLOW4 = [0, -1, 2, -1, 1, -1, 2, -1], SLOW3 = [0, -1, 1, -1, 2, -1];
  /* bpm in quarters; lead, arp, low: loudness of the three voices; d: how much of its period the pulse is up; pat: how the chord is broken */
  return {
    title: song(6, { bpm: 76, lead: .15, d: .25, arp: .075, ad: .5, low: .2, pat: UP3, hold: 1 }, {
      i: ['Am F Am E'],
      a: ['Am Am F E Am Dm E Am', 'E4:4 A4:2 | C5:3 B4:1 A4:2 | C5:4 A4:2 | B4:3 A4:1 G#4:2 | A4:4 C5:2 | D5:3 C5:1 A4:2 | B4:2 G#4:2 E4:2 | A4:6'],
      b: ['F C Dm Am F Dm E E', 'A4:2 C5:2 F5:2 | E5:4 C5:2 | D5:3 E5:1 D5:2 | C5:2 B4:2 A4:2 | F5:4 E5:2 | D5:2 F5:2 A4:2 | B4:3 C5:1 D5:2 | B4:4 G#4:2']
    }, 'iaba'),
    sat: song(6, { bpm: 72, lead: .14, d: .25, arp: .07, ad: .125, low: .2, pat: UP3, hold: 1 }, {
      i: ['Dm Bb Dm A'],
      a: ['Dm Bb F C Gm Dm A A Dm Bb Am C Gm A Dm Dm', 'F4:3 G4:1 A4:2 | D5:4 Bb4:2 | C5:3 Bb4:1 A4:2 | G4:6 | Bb4:2 A4:2 G4:2 | A4:3 F4:1 D4:2 | E4:2 F4:2 G4:2 | E4:4 C#4:2 | F4:3 G4:1 A4:2 | D5:2 F5:4 | E5:2 C5:2 A4:2 | G4:4 C5:2 | Bb4:2 D5:2 G4:2 | A4:3 G4:1 E4:2 | D4:6 | -:6'],
      b: ['Bb C Am Dm Gm C F A', 'D5:4 F5:2 | E5:3 D5:1 C5:2 | C5:2 A4:4 | D5:4 A4:2 | Bb4:2 C5:2 D5:2 | E5:4 C5:2 | A4:2 C5:2 F5:2 | E5:3 C#5:1 A4:2']
    }, 'iaba'),
    sat2: song(6, { bpm: 88, lead: .14, d: .5, arp: .07, ad: .25, low: .2, pat: UP3, hold: 1 }, {
      i: ['F Dm Bb C'],
      a: ['F C Dm Bb F Dm Gm C F C Dm Bb Gm C F F', 'A4:3 Bb4:1 C5:2 | G4:4 C4:2 | F4:3 G4:1 A4:2 | D5:4 Bb4:2 | C5:2 A4:2 F4:2 | D4:2 F4:2 A4:2 | G4:3 A4:1 Bb4:2 | G4:6 | A4:3 Bb4:1 C5:2 | E5:4 C5:2 | D5:3 C5:1 A4:2 | Bb4:2 D5:4 | C5:2 Bb4:2 G4:2 | E4:2 G4:2 Bb4:2 | A4:3 G4:1 F4:2 | -:6'],
      b: ['Dm Am Bb F Gm Dm C C', 'F5:4 D5:2 | C5:3 D5:1 E5:2 | D5:2 Bb4:2 F4:2 | A4:4 C5:2 | Bb4:3 A4:1 G4:2 | A4:2 D5:4 | C5:2 G4:2 E4:2 | G4:6']
    }, 'iabia'),
    codru: song(8, { bpm: 80, lead: .13, d: .25, arp: .06, ad: .5, low: .19, pat: UP4 }, {
      i: ['Em C Em D'],
      a: ['Em Em C D Em G Am B', 'E4:2 G4:1 B4:3 A4:2 | G4:3 F#4:1 E4:4 | E4:2 G4:1 C5:3 B4:2 | A4:3 G4:1 F#4:4 | E4:2 G4:1 B4:3 D5:2 | B4:4 G4:2 D4:2 | C5:3 B4:1 A4:2 E4:2 | F#4:4 D#4:2 B3:2'],
      z: ['Em Em C D Am B Em Em', 'E4:2 G4:1 B4:3 A4:2 | G4:3 F#4:1 E4:4 | E4:2 G4:1 C5:3 B4:2 | A4:3 G4:1 F#4:4 | C5:2 B4:2 A4:2 F#4:2 | B4:3 A4:1 F#4:2 D#4:2 | E4:8 | -:8'],
      b: ['C G Am Em C D B Em', 'G4:2 C5:2 E5:4 | D5:3 C5:1 B4:4 | A4:2 C5:2 E5:2 C5:2 | B4:6 G4:2 | E5:3 D5:1 C5:2 G4:2 | F#4:2 A4:2 D5:4 | D#5:3 C5:1 B4:2 F#4:2 | E4:8']
    }, 'iaziibz'),
    adanc: song(8, { bpm: 72, lead: .13, d: .125, arp: .055, ad: .25, low: .21, pat: SLOW4, hold: 1 }, {
      i: ['Bm G Bm F#'],
      a: ['Bm Bm G F# Bm Em F# Bm', 'F#4:3 G4:1 F#4:4 | D4:2 C#4:2 B3:4 | B4:3 A4:1 G4:2 D4:2 | F#4:4 A#4:4 | B4:3 C#5:1 D5:4 | B4:2 G4:2 E4:4 | F#4:2 G4:2 A#4:2 C#5:2 | B4:8'],
      b: ['G D Em Bm G Em F# F#', 'B4:2 D5:2 G5:4 | F#5:3 E5:1 D5:4 | E5:2 D5:2 B4:4 | D5:3 C#5:1 B4:4 | G4:2 B4:2 D5:2 B4:2 | E4:2 G4:2 B4:4 | A#4:4 C#5:4 | F#4:8']
    }, 'iaiba'),
    prag: song(8, { bpm: 66, lead: .12, d: .125, arp: .045, ad: .5, low: .2, pat: SLOW4, heart: 1 }, {
      i: ['Am Am'], a: ['Am Bb Am E F Bb E Am', 'A4:6 Bb4:2 | D5:4 Bb4:4 | E4:4 C5:4 | B4:8 | A4:4 F4:4 | D5:6 Bb4:2 | G#4:8 | A4:8']
    }, 'ia'),
    hut: song(6, { bpm: 92, lead: .14, d: .5, arp: .06, ad: .25, low: .16, pat: SLOW3, pluck: 1 }, {
      a: ['Am E Am Dm F Am E Am', 'A4:2 C5:2 E5:2 | D5:2 B4:2 G#4:2 | C5:3 B4:1 A4:2 | A4:2 F4:4 | F4:2 A4:2 C5:2 | B4:2 A4:2 E4:2 | G#4:2 B4:2 E4:2 | A4:6'],
      b: ['Dm Am E Am Dm F E Am', 'D5:2 F5:2 A5:2 | E5:4 C5:2 | B4:2 C5:2 D5:2 | C5:4 A4:2 | F5:3 E5:1 D5:2 | C5:2 A4:2 F4:2 | E4:2 G#4:2 B4:2 | A4:6'], i: ['Am Am']
    }, 'iaab'),
    burn: song(8, { bpm: 76, lead: .14, d: .25, arp: .05, ad: .125, low: .2, pat: SLOW4, heart: 1 }, {
      a: ['Dm Dm Bb A Dm Gm A Dm', 'A4:4 Bb4:2 A4:2 | F4:3 E4:1 D4:4 | D5:3 C5:1 Bb4:4 | A4:4 C#4:4 | F4:2 G4:2 A4:2 D5:2 | Bb4:4 G4:4 | A4:2 G4:2 E4:2 C#4:2 | D4:8'],
      b: ['Gm Dm A Dm Bb Gm A A', 'D5:4 Bb4:4 | A4:3 F4:1 D4:4 | E4:2 G4:2 Bb4:2 A4:2 | F4:8 | F5:3 D5:1 Bb4:4 | D5:3 Bb4:1 G4:4 | E5:4 C#5:4 | A4:8']
    }, 'ab'),
    boss: song(8, { bpm: 126, lead: .15, d: .25, arp: .06, ad: .125, low: .22, pat: UP4, war: 1 }, {
      a: ['Cm Cm Ab G Cm Fm G G', 'C5:3 D5:1 Eb5:4 | G5:3 F5:1 Eb5:2 D5:2 | C5:3 Eb5:1 Ab5:4 | G5:4 B4:4 | C5:3 D5:1 Eb5:2 G5:2 | F5:3 Eb5:1 C5:2 Ab4:2 | G4:2 B4:2 D5:2 F5:2 | D5:4 B4:4'],
      b: ['Ab Bb Cm Cm Ab Fm G G', 'Eb5:4 C5:4 | F5:4 D5:4 | G5:6 F5:1 Eb5:1 | D5:3 C5:1 G4:4 | Ab5:4 Eb5:4 | F5:3 Eb5:1 C5:4 | B4:2 D5:2 G5:2 F5:2 | D5:8'],
      c: ['Cm Ab Eb G Fm Cm G G', 'G4:4 C5:4 | C5:6 Bb4:2 | Bb4:4 G4:4 | B4:4 D5:4 | C5:6 Ab4:2 | G4:4 Eb4:4 | D4:2 F4:2 Ab4:2 G4:2 | B3:8'], i: ['Cm Cm Ab G']
    }, 'iabac')
  };
})();
TUNES.ghost = { ...TUNES.sat, bpm: 58, key: -5, lead: .2, d: 0, arp: .04, ad: .5, low: .14, pat: [0, -1, -1, 2, -1, -1], heart: 0 };
