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

- The hero **always faces the viewer**, three-quarters, mirrored left and right. No side profile, no back view. The only exception is Hora, where the whole body turns. Straight up he walks exactly as on the diagonal, on the side he last faced: a walk of its own for that heading looked as if he went backwards.
- Standing still, the feet are close together under the body and hardly turn out. Never wide apart.
- In plain clothes the man has broad shoulders, a narrow waist and slim arms; the woman a small waist, bust and hips. The legs and arms are rather short. Bulky arms were rejected.
- The base clothes are as plain as possible, so that every piece put on shows: a long linen shirt to the knee, a thin belt, dark trousers, low shoes, bare forearms. No embroidery, red cuffs, bodice or anything long behind.
- Hoods and helmets leave the whole face free, mouth included; the lower edge goes under the chin.
- With a chest piece on, both have the body and the skirts of the villagers, for which the armour was drawn. Only the feet differ: close together when standing. Do not slim or shorten the armour (Paul asked for it back twice).
- The hero has a build of his own (`BUILD` in `hero.js`); the villagers keep theirs.
- Walking glides: upright, head over hips, no hopping, no leaning forward. Everyone always breathes when idle.
- What the hero uses is in his hands, and his arms move with it; a tool never floats by itself over the thing he works on (Paul, 31 Dec 2026, about the hook at the cellar door).
- What marks the ground where the risen sleep is **turned, cracked earth, never a black pit** with a plank beside it, and never on the cart road of the mill.
- The bow is always held in both hands, in front of the body and never hidden by it, an arrow on the string, ready to shoot. When he shoots, the bow **turns to the mark through every angle, as on a circle**, the short way round, and settles on it before the arrow leaves; never from one fixed pose to another. For this the archer is drawn anew while he shoots (`bowPose`, `drawLive` in `hero.js`, `bowStep` in `game.js`), not taken from the sheets. The next arrow comes from over his shoulder. The arrow in flight is as small as the one on the string (`sageata`) and starts at the bow (`arrowAt`, `loose`), never from his body.
- **Basic attacks flow** (`HIT`, `blowF` in `hero.js`): twelve drawings on a smooth curve (the archer: as many as the screen shows), close together where the blow is fast. A blow ends in the stance where the next one starts; between two blows nobody goes back to rest, after the last one he settles by steps. The feet stay planted, not wide apart. The archer keeps the bow raised and only the other hand comes and goes; the staff strikes from the hand that carries it.
- **Basic attacks are plain**, so that better gear and powers have room to look better: an arrow of wood with pale feathers and no light, a pale cut of air, a thin pale bolt. No red, no fire, no glow. Plain is not dull: the arrow drags two thin streaks of wind (`sageata0-2`), the cut opens fast, is widest where it lands and breaks up into wisps (`SLASH`, a ribbon for blades, a blunter wedge for heavy weapons), a hit leaves a short pale burst (`pock`) and pushes the foe back for a blink, the arms stop for a moment when they bite. No shaking of the screen on a plain hit.
- Powers are in proportion to the figures: the fire arrow (`foca`) is about as long as a man is tall, not longer than the screen can bear.
- Heavy weapons **rest on the shoulder**, never held up beside it and never dragged behind: the shaft lies on top of the shoulder, the hand holds its end before the chest, elbow down, the head of the weapon behind him. The face stays clear, and the shaft is drawn over the arm, never through it. Legs never poke out of the armour.
- Axe and pick are held in both hands, both on the shaft: raised over the head, brought down in front. Arms never folded over the chest, the tool never across the face.
- Every villager looks like a different person; no two share a figure.
- Portraits: chunky 8-bit busts that match the figure in the game.

## Foes and animals

- Foes and bosses glide like the hero, no hopping. Animals look like real animals.
- Muma Pădurii sinks into the earth when she burrows.
- What binds someone must be seen to bind (Paul, 27 Dec 2026, about the old werewolf, whose roots looked like sticks): it comes out of something (`cuib`, torn earth), is wound round the body, thick at the foot and thin at the end, lies in bends when slack (`tether`, `funie0-7`), and when it holds he is caged by it to the paws.

## Icons

- **One set, one hand** (Paul, 29 Dec 2026, #90; style A4 of the sketches, "the same hand as the hero"): real objects of the world, washed muted tones, soft clusters of pixels, a thin edge in a darker shade of the material, light from the top left. They live in `icons.js`, 48 x 48, in the colours of `PAL8`.
- An icon must be known on a phone without reading its name. Iron and silver differ in shape, not only in shade.
- The icon of a piece shows **what the hero wears**, as a whole object without a body. What is madder red in the drawing takes the colour of the piece (`DYE`); change a piece on the hero and its icon changes too.
- A power stands on a dark round ground in the colour of its kind; things stand on nothing. How rare a piece is, only its frame says. It shows the one thing the power does, big: the dragon's breath is **fire only**, without the dragon, which was a blot at the size of a button (Paul, 29 Dec 2026).
- What lies on the ground to be picked up is the same drawing, smaller (`ICS` in `icons.js`): a dropped piece shows itself, in its colour, never a plain pouch. A new icon of a piece or a material needs both sizes.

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
