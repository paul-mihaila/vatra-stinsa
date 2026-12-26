# Art

How things look and move. Read this before drawing or animating anything.

## Direction

- Direction: dark pixel art in the spirit of Death Must Die, with more detailed characters. **Inspiration only**: never copy, trace, ship or commit its assets. None of its mechanics go in until both developers decide.
- Figures and props are 2D pixel art drawn in code. No 3D look, no low-poly, no glass icons, no realistic portraits.
- One style and one palette for everything (`retro.js`, 57 colours).
- Few crosses, few wild animals, no eyes over other objects or behind menus.
- Menus, loading pages and the password page use the game's own art, never generic effects.
- An object must make sense at a glance.

## Hero and people

- The hero **always faces the viewer**, three-quarters, mirrored left and right. No side profile, no back view. The only exception is Hora, where the whole body turns.
- Standing still, the feet are close together under the body and hardly turn out. Never wide apart.
- In plain clothes the man has broad shoulders, a narrow waist and slim arms; the woman a small waist, bust and hips. The legs and arms are rather short. Bulky arms were rejected.
- The base clothes are as plain as possible, so that every piece put on shows: a long linen shirt to the knee, a thin belt, dark trousers, low shoes, bare forearms. No embroidery, red cuffs, bodice or anything long behind.
- Hoods and helmets leave the whole face free, mouth included; the lower edge goes under the chin.
- With a chest piece on, both have the body and the skirts of the villagers, for which the armour was drawn. Only the feet differ: close together when standing. Do not slim or shorten the armour (Paul asked for it back twice).
- The hero has a build of his own (`BUILD` in `hero.js`); the villagers keep theirs.
- Walking glides: upright, head over hips, no hopping, no leaning forward. Everyone always breathes when idle.
- Dash up and down have their own drawings, also face-on; the sideways ones are not reused.
- The bow is always held in both hands, in front of the body and never hidden by it, an arrow on the string, ready to shoot. When he shoots, the bow points at the mark, also up and down, and the next arrow comes from over his shoulder. The arrow in flight is as small as the one on the string (`sageata`; the fire arrow of the power is the big `sageatam`) and starts at the bow (`arrowAt`, `loose`), never from his body.
- **Basic attacks flow** (`HIT`, `blowF` in `hero.js`): twelve drawings on a smooth curve, close together where the blow is fast. A blow ends in the stance where the next one starts; between two blows nobody goes back to rest, after the last one he settles by steps. The feet stay planted, not wide apart. The archer keeps the bow raised and only the other hand comes and goes; the staff strikes from the hand that carries it.
- **Basic attacks are plain**, so that better gear and powers have room to look better: an arrow of wood with pale feathers and no light, a thin grey cut of air, a thin pale bolt. No red, no fire, no glow.
- Heavy weapons are carried at the shoulder, never dragged behind: elbow low, hand outside the shoulder, the shaft leaning out. The shaft must not pass through the body or the arm. Legs never poke out of the armour.
- Every villager looks like a different person; no two share a figure.
- Portraits: chunky 8-bit busts that match the figure in the game.

## Foes and animals

- Foes and bosses glide like the hero, no hopping. Animals look like real animals.
- Muma Pădurii sinks into the earth when she burrows.

## Fire and smoke

- The central hearth **must smoke**. So must chimneys; the forge fire moves.
- Forge flames are small.

## Things to gather

- Stages, sizes and rules are in [joc.md](joc.md), under Gathering.

## Rejected, do not try again

| What | Why |
| --- | --- |
| Glass icons, blocky low-poly, figures rendered from 3D models | not the look of the game, even when pixelated |
| Realistic or sculpted portraits; saturated ones with a big aura | they must be chunky 8-bit, washed tones, with a faint edge light |
| Hero in side profile, from behind, or turning through 360 degrees (except in Hora) | the player wants to see the face |
| An indoor brick fireplace behind the menus | only places from the game itself |
| A tree to cut drawn as a stump with an axe | it must be a real tree |

## Check your work

- Look at it at phone size, in the game, beside the things around it, and frame by frame if it moves.
- Codex can draw: give it pictures of the game itself as reference. What it drew best so far are the portraits, the ores and the mandrake.
