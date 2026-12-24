# Vatra Stinsă

A portrait action RPG for phones, set in Romanian mythology. This is a browser prototype; an Android build comes later.

## Play

Open `index.html` in Chrome. Nothing to install or build, and no internet connection is needed.

Drag to walk. Tap a thing to use it or an enemy to attack it (nearby enemies are attacked on their own; this can be turned off). Double-tap to dodge. On a computer, use the browser's phone view (F12, then the device icon).
The in-game menu has test tools: levels, materials, random loot, jump to the boss. Set `DEV` to 0 in `data.js` to hide them.

## Test

With Node and Chrome installed:

```
cd teste
npm install
npm test
```

Every check is printed as `ok` or `FAIL`; it takes under a minute. `npm test -- touch story` runs only those files.

## Files

| File | What it holds |
| --- | --- |
| `hero.js` | Hero: 2D pixel art, poses, worn gear |
| `npc.js` | Baba Dochia, Toma, the six villagers and how they flee |
| `foes.js` | Enemies, the boss and wild animals: drawing, gaits, attacks, deaths |
| `sprites.js` | Pixel drawing tools, weapons, trees and rocks |
| `retro.js` | The 8-bit look: the whole picture in 57 colours, dithered, in one WebGL pass |
| `props.js` | Houses, church, fires, graves and other objects: 2D pixel art |
| `items.js` | Ore, herbs, chests, logs, projectiles, material icons |
| `portraits.js` | Dialogue portraits, 104x76 pixels: generated with Codex after the figures in the game, then set on a clean pixel grid |
| `skills.js` | Ability animations, dash, ability icons |
| `art.js` | Effects, item icons, sprite sheets |
| `data.js` | Classes, items, enemies, recipes, dialogue |
| `world.js` | Village and forest generation, ground painting |
| `game.js` | Movement, combat, boss, loot, quests |
| `life.js` | Animals, eyes in the dark, idle enemies, waypoint arrow |
| `touch.js` | Touch control: drag, tap, double tap |
| `scene.js` | Animated pictures behind the menus |
| `ui.js` | Screens, menus, language switch, title picture |
| `map.js` | Maps, gate road, quest log |
| `audio.js` | Sound effects, mixing, volume |
| `music.js` | The tunes: melody, chords and tempo, all 8-bit |
| `index.html` | Page, styles and the font |
| `teste/` | Automatic checks: fights, saves, touch, items, story, forests, screens |
| `link/` | Builds the page protected by a password |

Library included: Phaser 3.90 (MIT). Font included: Jersey 10 (SIL Open Font License).
