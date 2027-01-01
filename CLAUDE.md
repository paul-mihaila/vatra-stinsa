# Vatra Stinsă: notes for Claude Code

A portrait action RPG for phones in Romanian mythology, dark fantasy; for now a browser prototype. `README.md` says how to play, how to test and what each code file holds. This file and `docs/` hold what the code does not say: decisions, taste, traps.

## Read first

Before you change something, read the file of every area it touches; leave the others:

| You work on | Read |
| --- | --- |
| story, maps, foes, balance, gear, forge, gathering, powers | `docs/joc.md` |
| drawings, animations, effects, portraits, backgrounds | `docs/arta.md` |
| music, sound effects | `docs/sunet.md` |
| HUD, menus, buttons, dialogue, texts | `docs/interfata.md` |
| "why is it like this?" or an idea that may have been tried | `docs/decizii.md` |

## Never, whatever the task

- Never copy, trace, ship or commit anything from Death Must Die. It is inspiration only, and none of its mechanics go in until both developers decide.
- The god in the hearth stays unnamed.
- Never mix Romanian and English in the game: every text through `T(ro, en)` or `TT([ro, en])`.
- The hero always faces the viewer. The only exception is Hora.
- The central hearth must smoke.

## How we work

- Two developers. `paul-mihaila` works on branch `pavel`, `anprocry` on branch `vali`. Check `git config user.name` and the current branch before you start; never commit to the other person's branch or straight to `main`.
- Before starting: `git pull`, then `git pull --no-rebase origin main`.
- Finished work reaches `main` by pull request. Write `Closes #N` in it.
- Commit or push only when the developer asks.
- `game.js`, `ui.js`, `hero.js` and `skills.js` have long lines, so two people editing the same file conflict easily. Keep a change small and never reformat a file.
- **Ask before changing the design.** Propose, say what fits and what does not, wait for a yes. **A new map, place or concept starts with a sketch**: show it, let the developer choose, and only then build it; once it is built, its sketch in the plan of the chapter is replaced with a picture of the map as it is in the game (Paul, 27 Dec 2026). Bug fixes do not need this. Issues labelled `idee` need a yes from both developers.
- **Every change has its own issue on the board** (Paul, 27 Dec 2026): made when the work starts, with a picture from the game wherever there is something to see, and moved to Done when it is finished. Look first whether it already has one. Pictures go on the branch `poze` and are linked by commit.
- Read an issue and its comments before working on it. Priorities are the labels `prioritate: mare / medie / mică`. Issues are written in Romanian, in plain words, each with a reference picture (Paul, 27 Dec 2026).
- Answer in the language the developer writes in.
- This repository is PUBLIC. No passwords, tokens or personal details in files, commits or issues. The password of the play page is never written down here.
- If Codex is installed, have it review changes and help with art. Check what it finds before applying it.
- One chat for one issue. A new idea or bug found on the way becomes an issue, not a detour.

## Keep these notes alive

- A developer decides something or says what they like or dislike: write it in the file of its area, in the same pull request, so nobody has to say it twice. If it changes an older decision, also add a row to `docs/decizii.md`.
- **Correct the old line, do not add a second one that disagrees.** Remove what is no longer true.
- Do not write here what is left to do (that is the project board) or what the code already shows.
- Keep it short: about one page for this file, at most two for one in `docs/`.

## Code

- Phaser 3.90, plain scripts, no build step. Open `index.html`. HUD and menus are DOM/CSS over the canvas.
- 1 px = 1 world unit. `KY = .72` squashes the vertical axis.
- Sprite frames are drawn in code and packed into sheets. Frame names are registered once, so the frame list of a sheet must always be the same.
- Statements are long and often on one line: never insert a `//` comment in the middle of one, it cuts off the rest.
- `S.stage` walks through `STAGES`; ask with `past('m2')`, never with a list of stages. `Z.tier` 1 to 9 is three maps, three nights each: `mapOf(t)` 0 to 2, `nightOf(t)` 1 to 3, `mapNow()` the map itself.
- `SOON` (`later2`) is a queue run by the simulation, `later` is wall-clock time: things in a fight belong in the first.
- A save with `r` below 2, or none, is from before the three maps and goes through `moveOld`. Raise `r` and add a step there when the shape of a save changes.
- `UI.x` functions that open a menu are wrapped by the list at the end of `scene.js`: a new menu goes there too.
- Time-based effects must not depend on frame rate. Check that `GM.pause` stops new logic too.
- The ground is painted ahead in small steps (`paintSteps` in `world.js`, `ground` in `game.js`). Anything that changes the ground while playing must change `groundSig`, or a kept old piece is shown. A long new painting pass needs a `yield`.
- `DEV = 1` in `data.js` shows the test tools; it goes to 0 for release.
- `link/` builds the password-locked page (branch `gh-pages`). Leave `gh-pages` and `link/salt.bin` alone unless asked.

## Tests

`cd teste && npm install && npm test`, needs Node and Chrome. Run it before every pull request, and add a check for each bug you fix; make sure it fails on the old code.

- In puppeteer, `setViewport` with a changed `isMobile` reloads the page.
- The simulation stands still while `GM.pause` is 1, as on the title screen.
- Look at screenshots of any visual change yourself, at phone size.
- Not yet measured on a real phone (#29). Pause, Test tools, Measure smoothness shows what the phone does. On a computer, slow the processor down 4 to 6 times to see what a phone feels.
