# Sound and music

Read this before touching `audio.js`, `music.js` or anything that makes a noise.

## Music

- Music: calm, dark, melodic 8-bit, in the spirit of the sad doina (long notes, a knot in the throat, slow descents, two voices), always our own melodies. Dark by scale and silence, **never by bass**: a phone cannot play it (`teste/cazuri/music.js` measures it). Each map has one tune of about three minutes from gate to lair, Dochia's house included (`mus` in `MAPS`): changing it half way was tried and felt like a fault. Each boss has his (`war`); the village gains a voice with every soul brought home. Combat music for bosses only. Separate sliders for music and effects.
- Music is heard from the first touch, without having to switch it off and on.
- When a boss gets weaker the music may grow tenser, but no cut must be heard (#83).

## Sounds

- Sounds: menus and HUD speak like the old console; blows are bone, wood and iron, little boom. Foes warn by ear at the wind-up (`w_` + kind), not in the prologue. The forest (`WOODS` in `life.js`): animals every 25 to 55 s, a scream at most every two minutes, nothing in a fight.
- A warning that repeats must not nag: the pulse at low health was found annoying (#84).
- Every new sound is checked by a test: `music.js`, `sounds.js`, `voices.js` in `teste/cazuri/`.

## Rejected, do not try again

| What | Why |
| --- | --- |
| Combat music for common foes | far too intense; bosses only |
| Changing the tune half way through a map | it felt like a fault |
| Darkness made with bass | a phone cannot play it |

The ear decides: let both developers hear a new tune or an important sound before it reaches `main`.
