# The game

What the game is and how it must play. Read this before touching story, maps, foes, gear, powers, crafting or balance.

## Idea

Portrait action RPG for phones: Android first, maybe iOS later; for now a browser prototype. Path of Exile / Diablo feel, gear progression, Romanian mythology, dark fantasy. Muma Pădurii, the last boss of Chapter 1, is hard but beatable by skill; the two before her are easier.

- It should be neither too complex nor brainless.
- The god in the hearth stays **unnamed**.
- Class names (Voinic, Arcaș, Solomonar) are placeholders.
- All worn gear is visible on the hero.
- By default the hero looks like a poor peasant.

## Story and maps

- The prologue (burning village) cannot be won: constant waves, the hero does almost no damage, it should feel like being hunted.
- Chapter 1 is three maps, each with its own boss, enemies and one or two things to gather: Moara Strigoilor (Moroiul Morii), Creasta Lupilor (the old werewolf), Codrul Adormit (Muma Pădurii, the chapter's last and hardest). Mechanics come slowly: bolts, then charges, then splitting seeds. After it the maps return as harder nights, nine in all.
- Each map has its own way of moving, never the same zigzag: the mill spreads out, the ridge should climb, the sleeping forest should go round (the last two are still built by the old skeleton). **Moara** is an open plain round a working mill (`millLand`, `millThings`): a straight cart road, three plots on either side that open into one another (wheat, stubble, orchard, pasture, barn with its threshing floor, graveyard), a stream, one bridge, the mill and its pond at the top. The people of the mill were killed in the same attack as the village, and the way up tells it (`millRuins`): things dropped by those who ran for the gate, houses that still smoke, a burnt strip of wheat, and a last stand behind logs at the bridge. One cart ran for the mill and broke in three: its back is the first blockage, its body the second, the pole and last wheel (`oiste`) lie where the tracks end, by the ring of the mill. **No bodies on the ground**: whoever fell has risen, only turned earth and their things are left. The risen are those same people, unburied; Dochia says so. Its shape stays the same every night; only small things move. Trees stand at the edge, in the orchard and in those tongues of wood; no crown hangs over the road. The road is shut by **two wrecks of that cart** (rows 55.7 and 40). What closes the plain beside them **grew there**: tongues of the edge wood (`Z.wood`) and two arms of the stream, never a hedge or a wall in a straight line (Paul, 26 Dec 2026): the first time one has to go round by the left, then by the right, so both sides are seen and nobody reaches the boss too weak. The way on the right crosses an arm of the stream on a **broken footbridge** (`punte`, mended `puntea`, `S.seen.punte`): its boards come only from the first wreck, so the mill cannot be reached without clearing that one (Paul, 26 Dec 2026). The arrow leads to the wreck, then to the footbridge. From behind, on the road again, each wreck can be cleared away (`S.seen.cut0`, `cut1`), and the straight road stays open on every later night. Leaders and chests are in the upper plots. The creaking wheel is heard louder as one comes near.
- Dochia lives where the road enters the fields of the mill, the miner at the foot of the ridge, Ilie at the edge of the sleeping forest.
- The road to the next map opens when the soul is home, not when the boss falls (`returnSoul`); after the story each night opens the next one at once. Each boss keeps a soul; bringing it home brings back Toma, the miner, then the elder. Toma must be home after the first map, so that gear matters early.
- Pace: levels about 4, 7 and 9 to 10 at the end of the maps, about 50 enemies a map. One point a level, 11 in all.

## Danger

- Danger: with the gear one has by then, a normal foe takes about 10 to 17% of the hero's life a blow, a leader 15 to 35%, a big telegraphed boss attack 20 to 45%; in grey gear on the third map more, up to about half. It must be felt more from map to map, not less: gear and armour grow, so blows grow faster (`spawn`, `hurtHero`). A careful player passes the first two bosses at once and needs a few tries for Muma. Measure again whenever gear or its properties change. In `FO`, `dmg` is the prologue blow and `hit` the one in the maps; `teste/cazuri/danger.js` guards the limits.
- Living water is not there from the start: Dochia gives two skins with her sickle, for three shroud cloths from the risen (`S.know.herb` means both). Five at most, 40% of a life each, filled only at crosses and at home, never by kills. Until then no button and no word about it.

## Gear and forge

- Gear is seldom and matters: about five pieces a map, from three chests, the boss and one or two leaders; common foes almost never leave any, and what foes leave is always common (grey). A long time without a piece makes the next leader leave one. Enchanted gear comes from chests and bosses, better gear from the forge. Only pieces the class can wear drop, bare and outgrown places first (`DROP`, `slotFor`). Every piece that falls gets a light, a ring and a sound, never a window.
- Armour belongs to the class: mail and plate (Voinic), leather (Arcaș), cloth (Solomonar). Belt, cloak and talisman are shared. Only the archer has a quiver (`tolba`, `mySlots`), a plain one from the first day; for now it gives attack speed and ordinary properties. He shoots calmly, about every 0.6 s, and each arrow weighs more for it (`heft` in `data.js`). Every class stays with the foe it is fighting until another is clearly nearer or is tapped (`keepTo`). It is meant to carry better arrows or arrows with effects later: which of the two is not decided.
- No attributes: figures come from level and gear, powers from the tree. The first point goes into the first power; until then it does not exist on the screen. Forgetting is free at the hearth.
- Forge: a grey piece takes an ingredient as its heart (one sure property, can be changed for ever); what a boss left makes it rare. A rare piece always keeps at least one other heart free, so most kinds have two properties besides the heart, and weapons, gloves and talismans two or three (`spare`, `free1`); a legend may be full, and then a heart may repeat a property. No tempering, no +1 to +5, no timing game. Toma asks for his hammer once he is home; only then do its three pieces appear, all on Creasta Lupilor. His forge does not open at all until the whole hammer is brought to him, then it does everything.

## Gathering

- Wood, ore and herbs cannot be gathered until someone teaches it: Dochia at the mill, the miner on the ridge, Ilie in the sleeping forest; what each teaches grows on the same map. Each gives the tool (axe, pick, sickle), and the hero is seen working with it, not with his weapon (`GATHER` in `hero.js`). Knowing the craft is owning the tool: nothing extra is saved.
- Gathering takes 2 to 4 seconds, in strokes of `STRK` (how many: `HEWS` in `game.js`). Things wear down in three pictures (`gather.js`: whole, `1`, `2`) and leave something behind (`r`); progress stays on the node when he is interrupted, only for that night. Trees to cut are real oaks with a pale blaze on the trunk, never a stump with an axe, and they fall away from the hero. Whatever can be gathered is drawn like the scenery, only a little brighter.

## Powers

They are being reworked one at a time, with approval on each. Starting abilities stay **simple**: the effect of a normal attack, not flashy, no fire.

- Hora (Voinic, level 4) is done: the whole body turns 7 times in 2.4 s (longer with its last gift), pale wind arcs that reach the real hit radius, dust, a small nick on each foe. Rejected on the way: fire ring, red trail, arms circling a still body, hidden weapon.
- Lesson: no limb may vanish behind the body and come back in a loop.
- Izbitura is a plain strike into the ground: dust, stones, a crack, no fire. The second form of a power may be stronger, the first stays plain.
