# Vatra Stinsă

A portrait action RPG for phones, set in Romanian mythology. This is a browser prototype; an Android build comes later.

## Set up

1. Install Git, Node.js (LTS), Google Chrome and, if you use it, Claude Code.
2. Get the project and switch to your own branch (`pavel` for paul-mihaila, `vali` for anprocry):

```
git clone https://github.com/paul-mihaila/vatra-stinsa.git
cd vatra-stinsa
git switch vali
git pull --no-rebase origin main
```

3. Play it and run the tests, as described below.
4. For Claude Code, type `claude` in the `vatra-stinsa` folder. It reads `CLAUDE.md` by itself, and from there the notes in `docs/` that the task needs. Start a new chat for each issue.

## Work together

Issues and their status are on the [project board](https://github.com/users/paul-mihaila/projects/2) (private, for the two developers).

1. Before you start, on your own branch: `git pull`, then `git pull --no-rebase origin main`.
2. Pick a card, set its Owner and move it to In progress.
3. When it is done, run the tests, then commit and push to your branch.
4. Open a pull request into `main` with `Closes #number` in it and move the card to Review. Merging it closes the issue.

Never work directly on `main` or on the other person's branch. Agree on design changes together first. A new issue has to be added to the board by hand, from the issue page, under Projects.

## Play

Open `index.html` in Chrome. Nothing to install or build, and no internet connection is needed.

Drag to walk. Tap a thing to use it or an enemy to attack it (nearby enemies are attacked on their own; this can be turned off). There is no dodge: step out of the marks on the ground before the blow lands. Tap a power to use it, or hold and drag to aim it yourself; drag back to the middle to cancel. The pause menu can mirror the buttons for the left hand. On a computer, use the browser's phone view (F12, then the device icon).
The in-game menu has test tools: levels, materials, random loot, jump to the boss. Set `DEV` to 0 in `data.js` to hide them.

## Test

With Node and Chrome installed:

```
cd teste
npm install
npm test
```

Every check is printed as `ok` or `FAIL`; it takes about a minute. `npm test -- touch story` runs only those files.

## Files

| File | What it holds |
| --- | --- |
| `hero.js` | Hero: 2D pixel art, poses, worn gear |
| `npc.js` | Baba Dochia, Toma, Ilie, the miner, the elder, the six villagers and how they flee |
| `foes.js` | Enemies, Muma Pădurii and wild animals: drawing, gaits, attacks, deaths |
| `bosses.js` | The first two bosses drawn, and how all three fight |
| `maps.js` | The three maps: who lives there, what grows there, the ground, the people met and their souls |
| `tree.js` | The tree of powers: forms, gifts, what they do, its page |
| `forge.js` | Toma's forge: cores (hearts), iron, rare pieces, plain crafting, the three hammer blows |
| `sprites.js` | Pixel drawing tools, weapons, trees and rocks |
| `retro.js` | The 8-bit look: the whole picture in 57 colours, dithered, in one WebGL pass |
| `props.js` | Houses, church, fires, graves and other objects: 2D pixel art |
| `items.js` | Chests, logs, projectiles, what lies on the ground |
| `gather.js` | What can be gathered: oak, iron, silver, mandrake, whole, half worked and what is left |
| `portraits.js` | Dialogue portraits, 104x76 pixels: generated with Codex after the figures in the game, then set on a clean pixel grid |
| `skills.js` | Ability animations, the powers of the mace, the axe and the bow |
| `arms.js` | Powers and plain blows of the other weapons: sabre, crossbow, flintlock, staff, book, ember wand |
| `icons.js` | All the icons, packed as 48x48 pixels, and the colours of dyed pieces |
| `art.js` | Effects, item icons, sprite sheets |
| `data.js` | Classes, items, enemies, prices, levels, dialogue, saves |
| `world.js` | The village, what is solid, ground painting |
| `game.js` | Movement, combat, loot, moving between places |
| `life.js` | Animals, eyes in the dark, idle enemies, waypoint arrow |
| `touch.js` | Touch control: drag and tap |
| `scene.js` | Animated pictures behind the menus |
| `ui.js` | Screens, menus, language switch, title picture |
| `map.js` | Maps, gate road, quest log |
| `audio.js` | Sound effects, mixing, volume |
| `music.js` | The tunes: melody, chords and tempo, all 8-bit |
| `index.html` | Page, styles and the font |
| `docs/` | Notes for both developers and their Claude Code: the game, art, sound, interface, decisions |
| `teste/` | Automatic checks: music, sounds, fights, how hard foes hit, tools, crafting and loot, bosses, the tree, saves, touch, items, story, maps, screens |
| `perf.js` | Measuring display from the test tools: frames a second, longest stop |
| `link/` | Builds the page protected by a password |

Library included: Phaser 3.90 (MIT). Font included: Jersey 10 (SIL Open Font License).
