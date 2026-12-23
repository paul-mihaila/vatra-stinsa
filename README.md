# Vatra Stinsă

A portrait action RPG for phones, set in Romanian mythology. This is a browser prototype; an Android build comes later.

## Play

Open `index.html` in Chrome. Nothing to install or build. An internet connection is only needed for the fonts.

Drag to walk. On a computer, use the browser's phone view (F12, then the device icon).
The in-game menu has test tools: levels, materials, random loot, jump to the boss.

## Files

| File | What it holds |
| --- | --- |
| `hero.js` | Hero and villagers: 2D pixel art, poses, worn gear |
| `sprites.js` | Enemies, weapons, trees and rocks: 2D pixel art and poses |
| `art.js` | Effects, portraits, icons, buildings and objects |
| `models.js` | 3D models that buildings and objects are drawn from |
| `data.js` | Classes, items, enemies, recipes, dialogue |
| `world.js` | Village and forest generation, ground painting |
| `game.js` | Movement, combat, boss, loot, quests |
| `ui.js` | Screens, menus, map |
| `audio.js` | Sound and music |
| `index.html` | Page and styles |

Libraries included: Phaser 3.90 and three.js r147 (both MIT).
