# Vatra Stinsă: notes for Claude Code

Shared knowledge about the game, for both developers. `README.md` says how to play, how to test and what each file holds. This file holds what the code does not say: decisions, taste, traps. When a decision changes, change it here in the same pull request.

## How we work

- Two developers. `paul-mihaila` works on branch `pavel`, `anprocry` on branch `vali`. Check `git config user.name` and the current branch before you start; never commit to the other person's branch or straight to `main`.
- Before starting: `git pull`, then `git pull --no-rebase origin main`.
- Finished work reaches `main` by pull request. Write `Closes #N` in it.
- Commit or push only when the developer asks.
- `game.js`, `ui.js`, `hero.js` and `skills.js` have long lines, so two people editing the same file conflict easily. Keep a change small and never reformat a file.
- **Ask before changing the design.** Propose, say what fits and what does not, wait for a yes. Bug fixes do not need this. Issues labelled `idee` need a yes from both developers.
- Read an issue and its comments before working on it. Priorities are the labels `prioritate: mare / medie / mică`. Issues are written in Romanian, in plain words.
- Answer in the language the developer writes in.
- This repository is PUBLIC. No passwords, tokens or personal details in files, commits or issues. The password of the play page is never written down here.
- If Codex is installed, have it review changes and help with art. Check what it finds before applying it.

## The game

Portrait action RPG for phones: Android first, maybe iOS later; for now a browser prototype. Path of Exile / Diablo feel, gear progression, Romanian mythology, dark fantasy. The first boss (Muma Pădurii) is hard but beatable by skill.

- The god in the hearth stays **unnamed**.
- Class names (Voinic, Arcaș, Solomonar) are placeholders.
- The prologue (burning village) cannot be won: constant waves, the hero does almost no damage, it should feel like being hunted.
- Enemies drop only gold and crafting materials, never gear. Gear comes from chests and crafting.
- Ore, wood and herbs cannot be gathered until a villager teaches it.
- All worn gear is visible on the hero.

## Art

- Direction: dark pixel art in the spirit of Death Must Die, with more detailed characters. **Inspiration only**: never copy, trace, ship or commit its assets. None of its mechanics go in until both developers decide.
- Figures and props are 2D pixel art drawn in code. No 3D look, no low-poly, no glass icons, no realistic portraits.
- The hero **always faces the viewer**, three-quarters, mirrored left and right. No side profile, no back view. The only exception is Hora, where the whole body turns.
- Walking glides: upright, head over hips, no hopping, no leaning forward. Everyone always breathes when idle.
- One style and one palette for everything (`retro.js`, 57 colours).
- The central hearth **must smoke**. So must chimneys; the forge fire moves.
- Few crosses, few wild animals, no eyes over other objects or behind menus.
- Portraits: chunky 8-bit busts that match the figure in the game.
- Menus, loading pages and the password page use the game's own art, never generic effects.

## Abilities

They are being reworked one at a time, with approval on each. Starting abilities stay **simple**: the effect of a normal attack, not flashy, no fire.

- Hora (Voinic, level 3) is done: the whole body turns 7 times in 2.4 s, pale wind arcs that reach the real hit radius, dust, a small nick on each foe. Rejected on the way: fire ring, red trail, arms circling a still body, hidden weapon.
- Lesson: no limb may vanish behind the body and come back in a loop.
- Next in line, proposed and not yet approved: Izbitura (strike into the ground, dust, stones, a crack, no fire).

## Interface and sound

- Everything goes through `T(ro, en)` or `TT([ro, en])`. The game is fully Romanian or fully English, never mixed: every new text needs both.
- Nothing may overlap: HUD on HUD, plants on objects. No intrusive pop-ups, level-up included.
- No attack button: tap to act or attack, double tap to dodge. HP bar and dash pips sit under the hero. The minimap stays big.
- Dialogue goes in bubbles over the speaker while the world stays alive. A tap goes on.
- Music: calm, dark, melodic 8-bit; separate tunes for menu, pause and zones; combat music for the boss only. Separate sliders for music and effects.

## Code

- Phaser 3.90, plain scripts, no build step. Open `index.html`. HUD and menus are DOM/CSS over the canvas.
- 1 px = 1 world unit. `KY = .72` squashes the vertical axis.
- Sprite frames are drawn in code and packed into sheets. Frame names are registered once, so the frame list of a sheet must always be the same.
- Statements are long and often on one line: never insert a `//` comment in the middle of one, it cuts off the rest.
- Time-based effects must not depend on frame rate. Check that `GM.pause` stops new logic too.
- `DEV = 1` in `data.js` shows the test tools; it goes to 0 for release.
- `link/` builds the password-locked page (branch `gh-pages`). Leave `gh-pages` and `link/salt.bin` alone unless asked.

## Tests

`cd teste && npm install && npm test`, needs Node and Chrome. Run it before every pull request, and add a check for each bug you fix; make sure it fails on the old code.

- In puppeteer, `setViewport` with a changed `isMobile` reloads the page.
- The simulation stands still while `GM.pause` is 1, as on the title screen.
- Look at screenshots of any visual change yourself, at phone size.
- Not yet measured on a real phone (#29).
