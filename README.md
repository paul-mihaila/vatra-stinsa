# Vatra Stinsă

A portrait action RPG for phones, set in Romanian mythology. This is a browser prototype; an Android build comes later.

## Play

Open `index.html` in Chrome. Nothing to install or build. An internet connection is only needed for the fonts.

Drag to walk. Tap a thing to use it or an enemy to attack it (nearby enemies are attacked on their own; this can be turned off). Double-tap to dodge. On a computer, use the browser's phone view (F12, then the device icon).
The in-game menu has test tools: levels, materials, random loot, jump to the boss.

## Files

| File | What it holds |
| --- | --- |
| `hero.js` | Hero: 2D pixel art, poses, worn gear |
| `npc.js` | Baba Dochia, Toma and their dialogue portraits, the six villagers and how they flee |
| `foes.js` | Enemies, the boss and wild animals: drawing, gaits, attacks, deaths |
| `sprites.js` | Pixel drawing tools, weapons, trees and rocks |
| `props.js` | Houses, church, fires, graves and other objects: 2D pixel art |
| `skills.js` | Ability animations, dash, ability icons |
| `art.js` | Effects, portraits, item icons, sprite sheets |
| `models.js` | 3D models that ores, chests and other small items are drawn from |
| `data.js` | Classes, items, enemies, recipes, dialogue |
| `world.js` | Village and forest generation, ground painting |
| `game.js` | Movement, combat, boss, loot, quests |
| `life.js` | Animals, eyes in the dark, idle enemies, waypoint arrow |
| `touch.js` | Touch control: drag, tap, double tap |
| `scene.js` | Animated pictures behind the menus |
| `ui.js` | Screens, menus, language switch, title picture |
| `map.js` | Maps, gate road, quest log |
| `audio.js` | Sound effects, mixing, volume |
| `music.js` | The scores and the players that perform them |
| `index.html` | Page and styles |

Libraries included: Phaser 3.90 and three.js r147 (both MIT).
