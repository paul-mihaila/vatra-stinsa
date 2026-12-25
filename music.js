'use strict';
/* The music: small slow tunes for an old console. Two pulse voices, a stepped triangle and a little noise, nothing else.
   A tune is a list of parts; a part is a row of bars, each with its chord, what the first voice sings (note:length, - is a rest) and,
   where two sing, the lower voice.
   Lengths are counted in eighths. Fights with ordinary foes do not change the music; only the bosses have tunes of their own.
   The mood is that of the sad doina: long notes with a knot in the throat, a slow way down, a held note under it. Dark by its scale and its silences, not by bass. */
const TUNES = (() => {
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, num = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1); };
  /** a chord: its low note, and four notes to break it into */
  const chord = c => { const m = /^([A-G])([#b]?)(m?)(7?)$/.exec(c), r = N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), lo = 36 + (r + 12) % 12, b = lo > 43 ? lo - 12 : lo, a = b + 24 > 60 ? b + 12 : b + 24; return [b + 12, [12, m[3] ? 15 : 16, 19, m[4] ? 22 : 24].map(q => a + q)]; };
  /** what a voice sings, bar by bar. ^ is a knot in the throat before the note, / a slide up into it */
  const sing = (L, C, mel) => { const M = (mel || C.map(() => '-:' + L).join(' | ')).split(' | ').map(b => { let t = 0; const o = []; for (const q of b.split(' ')) { const [n, l] = q.split(':'), how = '^/'.indexOf(n[0]) + 1; if (n !== '-') o.push([t, num(how ? n.slice(1) : n), +l, how]); t += +l; } if (t !== L) console.warn('bar of', t, 'for', L, b); return o; }); if (M.length !== C.length) console.warn('bars', M.length, C.length); return M; };
  const part = (L, ch, mel, low) => { const C = ch.split(' ').map(chord), M = sing(L, C, mel), V = sing(L, C, low); return C.map((c, i) => ({ c, m: M[i], v: V[i] })); };
  const song = (L, o, parts, form) => { const P = {}; for (const k in parts) P[k] = part(L, ...parts[k]); return { L, ...o, in: form[0] === 'i' ? P.i.length : 0 /* the opening is played once, not at every return */, bars: form.split('').flatMap(k => P[k].map(b => ({ ...b, k }))) }; };
  /* Nearly all of it is in the old Romanian minor: D E F G# A B C, with its wide sad step from F to G#.
     v2: loudness of the second voice; ison: of the held note; orn: a knot before every long note; rub: how freely the bar breathes.
     For a fight (war): wd drums at each of three heats, wb where the bass falls, wo which of those jump an octave, wt how far apart it falls in the thin part.
     bpm in quarters; lead, arp, low: loudness of the three voices; d: how much of its period the pulse is up; pat: how the chord is broken.
     dr: drums, one string a bar, two letters a step: k low drum, s snare, h tick, t toaca (the wooden board struck before prayer); dv: how loud */
  const A8 = [0, 1, 2, 1, 3, 1, 2, 1], O8 = '................', TO = 't.....t...t.t...', TL = 't...t...t.t.ttt.';
  return {
    title: song(8, { bpm: 66, lead: .162, d: .5, arp: .035, ad: .25, low: .06, pat: [-1, -1, -1, -1, 0, 2, 1, 2], hold: 1, orn: 1, rub: .08, dr: [O8, O8, O8, TO, O8, O8, O8, TL], dv: .33 }, {
      i: ['Dm Dm E Dm'],
      a: ['Dm Dm E Dm F E Am Dm', 'D5:3 E5:1 F5:4 | G#5:2 F5:1 E5:1 D5:4 | B4:2 E5:2 G#5:3 F5:1 | E5:2 D5:2 A4:4 | A5:3 G#5:1 F5:4 | E5:1 F5:1 E5:2 B4:4 | C5:2 B4:1 A4:1 G#4:2 A4:2 | D5:6 -:2'],
      b: ['F Am E Dm F E Am Dm', 'C5:2 F5:2 A5:4 | E5:3 D5:1 C5:4 | B4:2 D5:1 E5:1 G#5:4 | F5:2 E5:2 D5:4 | A4:2 C5:2 F5:2 A5:2 | G#5:3 F5:1 E5:4 | E5:1 D5:1 C5:2 B4:2 G#4:2 | A4:8']
    }, 'iaba'),
    sat: song(8, { bpm: 63, lead: .151, d: .5, arp: .032, ad: .125, low: .057, pat: [0, -1, 1, -1, 2, -1, 1, -1], hold: 1, orn: 1, rub: .08, dr: [O8, O8, O8, O8, O8, O8, O8, TO], dv: .24 }, {
      i: ['Dm E Dm Dm'],
      a: ['Dm E Dm Am Dm E Am Dm', 'A4:5 B4:1 A4:2 | G#4:2 F4:2 E4:4 | D4:2 F4:2 A4:3 G#4:1 | A4:6 -:2 | D5:4 C5:1 B4:1 A4:2 | B4:2 G#4:2 E4:4 | F4:1 E4:1 D4:2 C4:2 E4:2 | D4:6 -:2'],
      b: ['F Am Dm E F Dm E Dm', 'C5:3 A4:1 F4:4 | E5:4 C5:4 | F5:2 E5:1 D5:1 A4:4 | G#4:3 A4:1 B4:4 | A4:2 C5:2 F5:4 | E5:1 F5:1 E5:1 D5:1 A4:4 | B4:2 A4:1 G#4:1 F4:2 E4:2 | D4:6 -:2']
    }, 'iaba'),
    sat2: song(8, { bpm: 92, lead: .14, d: .5, arp: .038, ad: .25, low: .054, pat: A8, bs: 1, dr: ['k.......h.......', 'k.......h...t...'], dv: .3 }, {
      i: ['Am D Am E'],
      a: ['Am D Am G Am D E Am', 'A4:2 C5:1 D5:1 E5:4 | F#5:2 E5:1 D5:1 F#4:2 A4:2 | C5:2 B4:1 A4:1 E5:4 | D5:2 B4:2 G4:4 | A4:2 C5:1 D5:1 E5:2 A5:2 | F#5:3 E5:1 D5:4 | B4:2 D5:1 C5:1 B4:2 G#4:2 | A4:6 -:2', 'E4:2 A4:1 B4:1 C5:4 | D5:2 C5:1 B4:1 D4:2 F#4:2 | A4:2 G4:1 F#4:1 C5:4 | B4:2 G4:2 D4:4 | E4:2 A4:1 B4:1 C5:2 E5:2 | D5:3 C5:1 A4:4 | G#4:2 B4:1 A4:1 G#4:2 E4:2 | E4:6 -:2'],
      b: ['F C G Am F C E E', 'A4:1 C5:1 F5:2 A5:4 | G5:3 E5:1 C5:4 | D5:2 B4:2 G4:2 B4:2 | C5:2 B4:1 A4:1 E4:4 | F4:2 A4:2 C5:4 | E5:2 D5:1 C5:1 G4:4 | B4:2 G#4:1 B4:1 E5:4 | D5:2 B4:2 G#4:4', 'F4:1 A4:1 C5:2 F5:4 | E5:3 C5:1 G4:4 | B4:2 G4:2 D4:2 G4:2 | A4:2 G4:1 E4:1 C4:4 | C4:2 F4:2 A4:4 | C5:2 B4:1 G4:1 E4:4 | G#4:2 E4:1 G#4:1 B4:4 | B4:2 G#4:2 E4:4']
    }, 'iaba'),
    burn: song(8, { bpm: 118, lead: .151, d: .25, arp: .035, ad: .125, low: .063, pat: A8, bs: 1, dr: ['k...h...k.k.h...', 'k...h...k...h.h.', 'k...h...k.k.h...', 'k...t...t.t.ttt.'], dv: .45 }, {
      a: ['Dm Dm E Dm F Am E E', 'D5:1 E5:1 F5:1 E5:1 D5:2 A4:2 | D5:1 E5:1 F5:1 G#5:1 A5:4 | G#5:2 F5:1 E5:1 B4:4 | F5:1 E5:1 D5:1 C5:1 D5:4 | A5:2 G#5:1 F5:1 C5:4 | E5:2 C5:2 A4:4 | B4:1 D5:1 E5:1 F5:1 G#5:2 B5:2 | A5:2 G#5:2 E5:4'],
      b: ['Dm Dm E E', 'D4:3 F4:1 E4:4 | D4:3 F4:1 G#4:4 | E4:3 G#4:1 F4:4 | B4:2 A4:2 G#4:4']
    }, 'bab'),
    /* the mill: a lonely tune over a wheel that keeps turning */
    moara: song(8, { bpm: 72, lead: .15, d: .25, arp: .034, ad: .25, low: .05, v2: .06, pat: [0, -1, 2, -1, 1, -1, 2, -1], hold: 1, rub: .05, dr: ['h.......h.......', 'h.......h.......', 'h.......h.......', 'h.....t.t...t...'], dv: .45 }, {
      i: ['Dm Dm E Dm'],
      a: ['Dm Dm E Am F E E Dm', '^A4:3 G#4:1 A4:4 | F5:2 E5:1 D5:1 ^A4:4 | G#4:3 B4:1 ^E5:4 | -:4 C5:2 B4:2 | A4:3 C5:1 ^F5:4 | E5:3 D5:1 B4:4 | G#4:2 F4:1 G#4:1 B4:2 G#4:2 | ^A4:2 D5:4 -:2'],
      b: ['Dm F E E Am F E Dm', '^D5:6 E5:1 F5:1 | ^A5:4 F5:2 E5:2 | G#5:3 F5:1 ^E5:4 | -:8 | C5:2 E5:2 ^A5:4 | F5:3 E5:1 C5:4 | B4:3 C5:1 B4:2 G#4:2 | A4:4 ^D5:4', 'A4:6 C5:1 D5:1 | F5:4 C5:2 C5:2 | E5:3 D5:1 B4:4 | -:8 | A4:2 C5:2 E5:4 | C5:3 C5:1 A4:4 | G#4:3 A4:1 G#4:2 E4:2 | A4:4 A4:4'],
      c: ['Am Dm E F Dm Am E Dm', '^E5:5 D5:1 C5:2 | A4:3 F5:1 D5:4 | B4:2 G#4:2 ^B4:4 | C5:3 A4:1 F5:4 | ^A5:3 G#5:1 F5:2 D5:2 | E5:2 C5:2 A4:4 | G#4:1 A4:1 B4:2 ^D5:2 B4:2 | A4:6 -:2'],
      d: ['F E Dm E F Am E E', '-:4 F5:2 A5:2 | ^G#5:6 E5:2 | F5:2 E5:1 D5:1 A4:4 | B4:6 -:2 | A5:2 C6:2 ^A5:4 | E5:2 D5:1 C5:1 E5:4 | D5:2 B4:2 G#4:4 | B4:2 D5:1 B4:1 ^E5:4', '-:8 | B4:6 B4:2 | A4:4 F4:4 | G#4:6 -:2 | F5:2 A5:2 F5:4 | C5:2 B4:1 A4:1 C5:4 | B4:2 G#4:2 E4:4 | G#4:4 B4:4']
    }, 'iabacdba'),
    /* the ridge: a horn calls from one hill to another, then a dance that limps, three three two */
    creasta: song(8, { bpm: 104, lead: .17, d: .125, arp: .06, ad: .25, low: .035, v2: .065, pat: [0, -1, 1, 2, -1, 1, 3, -1], dr: ['t.....h.....t...', 't.....t.....h.h.'], dv: .5 }, {
      i: ['Dm Dm Dm E', '/A4:3 /D5:5 | -:4 /A4:1 D5:3 | /D5:3 /A5:5 | -:8'],
      a: ['E E F E Dm Am F E', 'E5:3 F5:3 E5:2 | B4:3 G#4:3 B4:2 | C5:3 A4:3 F5:2 | ^E5:6 -:2 | D5:3 F5:3 A5:2 | E5:3 C5:3 A4:2 | A5:3 F5:3 C5:2 | G#5:3 F5:1 ^E5:4'],
      b: ['Dm E F E Dm F E E', 'A5:3 G#5:3 A5:2 | B5:3 G#5:3 E5:2 | C6:3 A5:3 F5:2 | ^G#5:6 -:2 | F5:1 E5:1 D5:1 F5:3 A5:2 | A5:1 G#5:1 F5:1 C5:3 F5:2 | E5:3 G#5:3 B5:2 | ^E5:8', 'F5:3 E5:3 F5:2 | G#5:3 E5:3 B4:2 | A5:3 F5:3 C5:2 | E5:6 -:2 | D5:1 C5:1 A4:1 D5:3 F5:2 | F5:1 E5:1 C5:1 A4:3 C5:2 | B4:3 E5:3 G#5:2 | B4:8'],
      c: ['Am Am Dm Dm F F E E', '/A4:3 /E5:5 | C5:3 B4:3 A4:2 | D5:3 E5:3 F5:2 | ^A5:6 -:2 | C6:3 A5:3 F5:2 | A5:1 G#5:1 F5:1 C5:3 A4:2 | B4:3 D5:3 E5:2 | ^G#5:6 -:2'],
      d: ['Dm E Dm E F Dm E Dm', 'F5:3 D5:3 A4:2 | G#4:3 B4:3 E5:2 | F5:1 G#5:1 A5:1 F5:3 D5:2 | E5:8 | A5:3 F5:3 A5:2 | D5:3 F5:3 A5:2 | B5:1 A5:1 G#5:1 F5:3 E5:2 | ^D5:6 -:2', 'D5:3 A4:3 F4:2 | E4:3 G#4:3 B4:2 | D5:3 D5:3 A4:2 | B4:8 | F5:3 C5:3 F5:2 | A4:3 D5:3 F5:2 | G#5:3 D5:3 B4:2 | A4:6 -:2']
    }, 'iabcadibcda'),
    /* the sleeping forest: a doina for two voices over a held note. Long high notes with a knot in the throat, then the slow way down */
    adormit: song(8, { bpm: 56, lead: .125, d: 0, arp: .018, ad: .5, low: .025, v2: .04, pat: [-1, -1, 0, -1, -1, 2, -1, -1], hold: 1, ison: .02, rub: .16, dr: null }, {
      i: ['Dm Dm'],
      a: ['Dm Dm F E Dm Am E Dm', '^A5:6 G#5:1 F5:1 | ^A5:3 G#5:1 F5:1 E5:1 D5:2 | F5:1 E5:1 ^F5:4 C5:2 | B4:1 C5:1 B4:1 G#4:1 ^B4:4 | ^D5:5 E5:1 F5:1 E5:1 | ^E5:3 D5:1 C5:2 A4:2 | ^B4:2 A4:1 G#4:1 F4:1 G#4:3 | ^A4:6 -:2', 'F5:6 E5:1 D5:1 | F5:3 E5:1 D5:1 C5:1 D5:2 | A4:6 A4:2 | G#4:4 G#4:4 | A4:5 C5:1 D5:1 C5:1 | C5:3 B4:1 A4:4 | E4:4 D4:1 E4:3 | A4:6 -:2'],
      b: ['F Dm E Am F E E Dm', 'C5:2 ^F5:4 E5:2 | ^F5:3 E5:1 D5:4 | B4:1 D5:1 ^E5:4 B4:2 | C5:3 B4:1 ^A4:4 | -:4 A4:1 C5:1 F5:2 | E5:1 F5:1 E5:1 D5:1 ^B4:4 | G#4:2 B4:1 A4:1 G#4:4 | A4:3 E5:1 ^D5:4'],
      c: ['Dm F Am E F Dm E Dm', '^D5:4 F5:2 A5:2 | ^C6:5 A5:1 F5:2 | E5:3 D5:1 C5:4 | B4:5 C5:1 B4:1 G#4:1 | -:2 A4:2 ^C5:4 | D5:1 E5:1 ^F5:4 D5:2 | E5:2 D5:1 B4:1 G#4:4 | A4:2 ^D5:6', 'A4:4 D5:2 F5:2 | A5:5 F5:1 C5:2 | C5:3 B4:1 A4:4 | G#4:5 A4:1 G#4:1 E4:1 | -:2 F4:2 A4:4 | A4:2 A4:4 F4:2 | G#4:4 E4:4 | F4:2 A4:6']
    }, 'iabacba'),
    /* the wraith of the mill: twelve to the bar, a stone that grinds round and does not stop */
    boss1: song(12, { bpm: 196, lead: .14, d: .5, arp: .045, ad: .125, low: .1, v2: .05, pat: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1], war: 1, wb: [0, 3, 6, 9], wo: [9], wt: 6, wd: ['', 'k..t..k..t..', 'k..s..k.hs..', 'k.hs.hk.ks.h'] }, {
      i: ['Dm E'],
      a: ['Dm Dm E Dm F E Dm Dm', 'D5:3 F5:3 E5:3 D5:3 | ^A5:6 G#5:3 F5:3 | E5:3 F5:3 G#5:3 B5:3 | ^A5:9 -:3 | C6:3 A5:3 F5:3 C5:3 | B5:3 G#5:3 ^E5:6 | D5:2 E5:1 F5:3 E5:3 D5:3 | A4:6 ^D5:6'],
      b: ['E F E Dm', 'G#5:3 B5:3 G#5:3 E5:3 | A5:3 C6:3 A5:3 F5:3 | G#5:2 A5:1 G#5:3 F5:3 E5:3 | ^D5:12', 'E5:3 G#5:3 E5:3 B4:3 | F5:3 A5:3 F5:3 C5:3 | E5:2 F5:1 E5:3 D5:3 B4:3 | A4:12'],
      c: ['Dm E', '/D5:6 A4:6 | G#4:6 B4:6']
    }, 'iabacb'),
    /* the old werewolf: a gallop of three three two; when it stops for breath, it howls */
    boss2: song(8, { bpm: 236, lead: .16, d: .25, arp: .05, ad: .125, low: .055, v2: .06, pat: [0, 1, 2, 0, 1, 2, 3, 2], war: 1, wb: [0, 3, 6], wo: [6], wt: 8, wd: ['', 'k..k..h.', 'k..k.hs.', 'k.hk.hsh'] }, {
      i: ['Am E'],
      a: ['Am Am F E Dm Am F E', 'A5:3 B5:3 C6:2 | B5:3 A5:3 E5:2 | F5:3 A5:3 C6:2 | ^B5:6 G#5:2 | D5:3 F5:3 A5:2 | C6:3 B5:3 A5:2 | F5:1 G#5:1 A5:1 F5:3 C5:2 | ^E5:8'],
      b: ['Dm Dm E E', 'A5:1 G#5:1 F5:1 A5:1 G#5:1 F5:1 D5:2 | F5:1 E5:1 D5:1 F5:3 A5:2 | B5:1 A5:1 G#5:1 B5:1 A5:1 G#5:1 E5:2 | G#5:3 B5:3 E5:2'],
      c: ['Am Am E E', '/E5:2 /A5:6 | A5:4 E5:4 | /G#5:2 /B5:6 | -:8', '-:8 | /C5:2 /E5:6 | -:4 /E5:4 | G#5:4 E5:4']
    }, 'iaabbcab'),
    /* Muma: seven to the half bar, counted 2 2 3, slower and heavier; in the middle the forest's own doina comes back, as a lament */
    boss3: song(14, { bpm: 246, lead: .15, d: .25, arp: .042, ad: .125, low: .08, v2: .065, pat: [0, 1, 2, 1, 0, 1, 2, 0, 1, 2, 1, 3, 2, 1], war: 1 }, {
      i: ['E E'],
      a: ['E E F E Am F E E', 'E5:4 G#5:3 F5:2 E5:5 | B5:4 A5:3 ^G#5:7 | A5:2 C6:2 A5:3 F5:4 C5:3 | G#5:2 F5:2 E5:3 ^B4:7 | C5:2 E5:2 A5:3 B5:2 A5:2 E5:3 | F5:4 A5:3 C6:4 A5:3 | B5:2 A5:2 G#5:3 F5:2 E5:2 D5:3 | ^E5:7 B4:4 E5:3', 'B4:4 E5:3 D5:2 B4:5 | G#5:4 F5:3 E5:7 | F5:2 A5:2 F5:3 C5:4 A4:3 | E5:2 D5:2 B4:3 G#4:7 | A4:2 C5:2 E5:3 G#5:2 E5:2 C5:3 | C5:4 F5:3 A5:4 F5:3 | G#5:2 F5:2 E5:3 D5:2 B4:2 B4:3 | B4:7 G#4:4 B4:3'],
      b: ['Dm Am E F Dm F E E', 'D5:2 F5:2 A5:3 F5:4 D5:3 | E5:4 C5:3 ^A4:7 | B4:2 E5:2 G#5:3 B5:4 G#5:3 | C6:4 A5:3 ^F5:7 | A5:2 G#5:2 F5:3 D5:2 F5:2 A5:3 | C6:2 A5:2 F5:3 C5:7 | G#5:1 A5:1 G#5:1 F5:1 E5:3 G#5:1 A5:1 G#5:1 F5:1 E5:3 | B5:7 E5:7'],
      c: ['Dm Dm E Am', '^A5:11 G#5:1 F5:2 | ^A5:4 G#5:3 F5:2 E5:2 D5:3 | ^B4:4 C5:3 B4:4 G#4:3 | ^A4:14', 'F5:11 E5:1 D5:2 | F5:4 E5:3 D5:2 C5:2 A4:3 | G#4:4 A4:3 G#4:4 E4:3 | A4:14']
    }, 'iacbacb')
  };
})();
/* the village, one soul after another: the second voice comes with the miner, the dance with the elder */
TUNES.sat3 = { ...TUNES.sat2, v2: .06 }; TUNES.sat4 = { ...TUNES.sat3, bpm: 104, v2: .07, dr: ['k...h.t.k...h.t.', 'k...h.t.k.h.t.t.'] };
TUNES.ghost = { ...TUNES.sat, bpm: 54, key: -5, lead: .216, d: 0, arp: .028, ad: .5, low: .042, pat: [0, -1, -1, 2, -1, -1, 1, -1], dr: null, heart: 0 };
