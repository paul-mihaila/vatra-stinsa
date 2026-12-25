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

Portrait action RPG for phones: Android first, maybe iOS later; for now a browser prototype. Path of Exile / Diablo feel, gear progression, Romanian mythology, dark fantasy. Muma Pădurii, the last boss of Chapter 1, is hard but beatable by skill; the two before her are easier.

- The god in the hearth stays **unnamed**.
- Class names (Voinic, Arcaș, Solomonar) are placeholders.
- The prologue (burning village) cannot be won: constant waves, the hero does almost no damage, it should feel like being hunted.
- Chapter 1 is three maps, each with its own boss, enemies and one or two things to gather: Moara Strigoilor (Moroiul Morii), Creasta Lupilor (the old werewolf), Codrul Adormit (Muma Pădurii, the chapter's last and hardest). Mechanics come slowly: bolts, then charges, then splitting seeds. After it the maps return as harder nights, nine in all.
- The road to the next map opens when the soul is home, not when the boss falls (`returnSoul`); after the story each night opens the next one at once. Each boss keeps a soul; bringing it home brings back Toma, the miner, then the elder. Toma must be home after the first map, so that gear matters early.
- Danger: with the gear one has by then, a normal foe takes about 10 to 17% of the hero's life a blow, a leader 15 to 35%, a big telegraphed boss attack 20 to 45%; in grey gear on the third map more, up to about half. It must be felt more from map to map, not less: gear and armour grow, so blows grow faster (`spawn`, `hurtHero`). A careful player passes the first two bosses at once and needs a few tries for Muma. Measure again whenever gear or its properties change. In `FO`, `dmg` is the prologue blow and `hit` the one in the maps; `teste/cazuri/danger.js` guards the limits.
- Living water is not there from the start: Dochia gives two skins with her sickle, for three wolf hides (`S.know.herb` means both). Five at most, 40% of a life each, filled only at crosses and at home, never by kills. Until then no button and no word about it.
- Pace: levels about 4, 7 and 9 to 10 at the end of the maps, about 50 enemies a map. One point a level, 11 in all.
- Gear is seldom and matters: about five pieces a map, from three chests, the boss and one or two leaders; common foes almost never leave any, and what foes leave is always common (grey). A long time without a piece makes the next leader leave one. Enchanted gear comes from chests and bosses, better gear from the forge. Only pieces the class can wear drop, bare and outgrown places first (`DROP`, `slotFor`). Every piece that falls gets a light, a ring and a sound, never a window.
- Armour belongs to the class: mail and plate (Voinic), leather (Arcaș), cloth (Solomonar). Belt, cloak and talisman are shared.
- No attributes: figures come from level and gear, powers from the tree. The first point goes into the first power; until then it does not exist on the screen. Forgetting is free at the hearth.
- Forge: a grey piece takes an ingredient as its heart (one sure property, can be changed for ever); what a boss left makes it rare. A rare piece always keeps at least one other heart free, so most kinds have two properties besides the heart, and weapons, gloves and talismans two or three (`spare`, `free1`); a legend may be full, and then a heart may repeat a property. No tempering, no +1 to +5, no timing game. Toma asks for his hammer once he is home; only then do its three pieces appear, all on Creasta Lupilor. His forge does not open at all until the whole hammer is brought to him, then it does everything.
- Wood, ore and herbs cannot be gathered until someone teaches it: Ilie at the mill, the miner on the ridge, Dochia on the ridge. Each gives the tool (axe, pick, sickle), and the hero is seen working with it, not with his weapon (`GATHER` in `hero.js`). Knowing the craft is owning the tool: nothing extra is saved.
- Gathering takes 2 to 4 seconds, in strokes of `STRK` (how many: `HEWS` in `game.js`). Things wear down in three pictures (`gather.js`: whole, `1`, `2`) and leave something behind (`r`); progress stays on the node when he is interrupted, only for that night. Trees to cut are real oaks with a pale blaze on the trunk, never a stump with an axe, and they fall away from the hero. Whatever can be gathered is drawn like the scenery, only a little brighter.
- It should be neither too complex nor brainless.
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

- Hora (Voinic, level 4) is done: the whole body turns 7 times in 2.4 s, pale wind arcs that reach the real hit radius, dust, a small nick on each foe. Rejected on the way: fire ring, red trail, arms circling a still body, hidden weapon.
- Lesson: no limb may vanish behind the body and come back in a loop.
- Izbitura is a plain strike into the ground: dust, stones, a crack, no fire. The second form of a power may be stronger, the first stays plain.

## Interface and sound

- Everything goes through `T(ro, en)` or `TT([ro, en])`. The game is fully Romanian or fully English, never mixed: every new text needs both.
- Nothing may overlap: HUD on HUD, plants on objects. No intrusive pop-ups, level-up included.
- No attack button: tap to act or attack. The dodge button is the biggest, bottom right; it goes where the thumb steers, else where the hero looks. Double-tap dodge is an option, off by default. Powers: tap to use, hold and drag to aim. The phone's Back closes what is on top, and pauses while playing. HP bar and dash pips sit under the hero. The minimap stays big.
- Dialogue goes in bubbles over the speaker while the world stays alive. A tap goes on.
- Music: calm, dark, melodic 8-bit, in the spirit of the sad doina (long notes, a knot in the throat, slow descents, two voices), always our own melodies. Dark by scale and silence, **never by bass**: a phone cannot play it (`teste/cazuri/music.js` measures it). Each map has one tune of about three minutes from gate to lair, Dochia's house included (`mus` in `MAPS`): changing it half way was tried and felt like a fault. Each boss has his (`war`); the village gains a voice with every soul brought home. Combat music for bosses only. Separate sliders for music and effects.
- Sounds: menus and HUD speak like the old console; blows are bone, wood and iron, little boom. Foes warn by ear at the wind-up (`w_` + kind), not in the prologue. The forest (`WOODS` in `life.js`): animals every 25 to 55 s, a scream at most every two minutes, nothing in a fight.

## Code

- Phaser 3.90, plain scripts, no build step. Open `index.html`. HUD and menus are DOM/CSS over the canvas.
- 1 px = 1 world unit. `KY = .72` squashes the vertical axis.
- Sprite frames are drawn in code and packed into sheets. Frame names are registered once, so the frame list of a sheet must always be the same.
- Statements are long and often on one line: never insert a `//` comment in the middle of one, it cuts off the rest.
- `S.stage` walks through `STAGES`; ask with `past('m2')`, never with a list of stages. `Z.tier` 1 to 9 is a night on a map: `mapOf`, `nightOf`, `mapNow`.
- `SOON` (`later2`) is a queue run by the simulation, `later` is wall-clock time: things in a fight belong in the first.
- A save without `r: 2` is from before the three maps and goes through `moveOld`. Raise `r` and add a step there when the shape of a save changes.
- `UI.x` functions that open a menu are wrapped by the list at the end of `scene.js`: a new menu goes there too.
- Time-based effects must not depend on frame rate. Check that `GM.pause` stops new logic too.
- `DEV = 1` in `data.js` shows the test tools; it goes to 0 for release.
- `link/` builds the password-locked page (branch `gh-pages`). Leave `gh-pages` and `link/salt.bin` alone unless asked.

## Tests

`cd teste && npm install && npm test`, needs Node and Chrome. Run it before every pull request, and add a check for each bug you fix; make sure it fails on the old code.

- In puppeteer, `setViewport` with a changed `isMobile` reloads the page.
- The simulation stands still while `GM.pause` is 1, as on the title screen.
- Look at screenshots of any visual change yourself, at phone size.
- Not yet measured on a real phone (#29).
