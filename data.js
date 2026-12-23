'use strict';
/* Story, items, enemies and numbers. Balance lives here. */
const KEY = 'vatra.v1';
const NEW = () => ({ v: 1, lang: (navigator.language || 'ro').startsWith('ro') ? 'ro' : 'en', name: '', sex: 'm', skin: 0, hair: 0, hairc: 0, beard: 0, cls: '', stage: 'new', lvl: 1, xp: 0, pts: 0, attr: { p: 0, i: 0, d: 0 }, gold: 0, mat: {}, eq: {}, bag: [], ham: [0, 0, 0], tier: 1, maxTier: 1, wins: 0, deaths: 0, kills: 0, pot: 3, brew: 0, snd: 1, mus: 1, auto: 1, seen: {}, know: { min: 0, herb: 0 }, t: 0 });
let S = NEW();
try { const j = JSON.parse(localStorage.getItem(KEY) || 'null'); if (j && j.v === 1) { S = { ...S, ...j }; if (!j.know) S.know = { min: ['hammer', 'craft'].includes(j.stage) ? 1 : 0, herb: 0 }; } } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
const T = (ro, en) => S.lang === 'ro' ? ro : en, TT = a => a[S.lang === 'ro' ? 0 : 1];
const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), rf = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)], clamp = (v, a, b) => v < a ? a : v > b ? b : v;

const CLS = {
  voinic: { n: ['Voinic', 'Voinic (warrior)'], d: ['Sparge rândurile din apropiere, cu ghioaga. Rezistă cel mai mult.', 'Breaks the ranks up close with a mace. The toughest of the three.'], w: ['buzdugan', 'topor', 'palos'], hp: 150, tough: .8, rng: 62, as: 1.35, sk: [
    { n: ['Izbitura', 'Earthbreaker'], d: ['Lovește pământul și amețește tot ce e aproape.', 'Strikes the ground and stuns everything near.'], cd: 6, i: 'izb' }, { n: ['Hora', 'Hora'], d: ['Te învârți ca la horă și lovești în jur cât mergi.', 'Spin like the round dance, striking all around as you walk.'], cd: 10, i: 'hora', lv: 3 }] },
  arcas: { n: ['Arcaș', 'Arcaș (archer)'], d: ['Săgeți de departe. Iute, dar plăpând.', 'Arrows from afar. Quick but frail.'], w: ['arc'], hp: 132, tough: .8, rng: 230, as: 1.95, sk: [
    { n: ['Săgeata de foc', 'Fire arrow'], d: ['Trece prin toți dușmanii și îi aprinde.', 'Passes through every enemy and sets them alight.'], cd: 5, i: 'foc' }, { n: ['Ploaia de săgeți', 'Rain of arrows'], d: ['Săgețile cad peste un loc timp de 2 secunde.', 'Arrows fall on one spot for 2 seconds.'], cd: 10, i: 'ploaie', lv: 3 }] },
  solomonar: { n: ['Solomonar', 'Solomonar (mage)'], d: ['Stăpânul vremii din Școala Solomonarilor. Fulgerul lui sare de la unul la altul.', 'A weather-master of the Solomonari school. His lightning leaps between foes.'], w: ['toiag'], hp: 112, tough: .85, rng: 205, as: 1.15, sk: [
    { n: ['Grindina', 'Hail'], d: ['Cheamă grindina peste dușmani și îi încetinește.', 'Calls hail on the enemies and slows them.'], cd: 6, i: 'grind' }, { n: ['Suflarea balaurului', "Balaur's breath"], d: ['Balaurul pe care îl călărești suflă foc în față.', 'The dragon you ride breathes fire ahead of you.'], cd: 11, i: 'balaur', lv: 3 }] }
};
const SLOTS = { arma: ['Armă', 'Weapon'], cap: ['Cap', 'Head'], piept: ['Piept', 'Chest'], maini: ['Mâini', 'Hands'], brau: ['Brâu', 'Belt'], picioare: ['Picioare', 'Legs'], picior2: ['Încălțări', 'Feet'], mantie: ['Mantie', 'Cloak'], talisman: ['Talisman', 'Talisman'] };
/* base names by visual tier 1..3 */
const BASES = {
  par: [['Par', 'Stick']], buzdugan: [['Ghioagă', 'Club-mace'], ['Buzdugan de fier', 'Iron buzdugan'], ['Buzdugan domnesc', 'Princely buzdugan']], topor: [['Baltag', 'Shepherd axe'], ['Topor de luptă', 'War axe'], ['Topor domnesc', 'Princely axe']], palos: [['Cosor', 'Billhook'], ['Paloș', 'Broadsword'], ['Paloș domnesc', 'Princely sword']],
  arc: [['Arc de corn', 'Cornel bow'], ['Arc ferecat', 'Bound bow'], ['Arc domnesc', 'Princely bow']], toiag: [['Toiag de alun', 'Hazel staff'], ['Toiag de vreme', 'Weather staff'], ['Toiag de balaur', 'Dragon staff']],
  cap: [['Căciulă de miel', 'Lambskin cap'], ['Coif', 'Helm'], ['Coroană de luptă', 'War crown']], piept: [['Cojoc', 'Sheepskin vest'], ['Cămașă de zale', 'Mail shirt'], ['Platoșă', 'Breastplate']], maini: [['Mănuși de piele', 'Leather gloves'], ['Mănuși de fier', 'Iron gauntlets'], ['Mănuși aurite', 'Gilded gauntlets']],
  brau: [['Brâu țesut', 'Woven sash'], ['Chimir', 'Studded belt'], ['Brâu domnesc', 'Princely belt']], picioare: [['Ițari de lână', 'Wool trousers'], ['Jambiere de zale', 'Mail leggings'], ['Cioareci domnești', 'Princely leggings']], picior2: [['Opinci', 'Opinci'], ['Cizme', 'Boots'], ['Cizme domnești', 'Princely boots']],
  mantie: [['Suman', 'Wool cloak'], ['Sarică', 'Shaggy sarica'], ['Hlamidă', 'Royal mantle']], talisman: [['Cățel de usturoi', 'Garlic clove'], ['Talger de argint', 'Silver disc'], ['Soare de aur', 'Golden sun']]
};
const RAR = [{ n: ['Simplu', 'Common'], c: '#d8cfc0' }, { n: ['Fermecat', 'Enchanted'], c: '#6fb4ff' }, { n: ['Rar', 'Rare'], c: '#ffd84a' }, { n: ['De basm', 'Legendary'], c: '#ff8a3a' }];
const AFF = { // [ro, en, min, max, growth/level, slots]
  dmg: ['% daune', '% damage', 5, 11, 1], hp: [' viață', ' life', 8, 16, 3], arm: [' apărare', ' armour', 3, 7, 1.2], crit: ['% lovituri critice', '% critical chance', 2, 5, .2], cdmg: ['% daune critice', '% critical damage', 10, 22, 1], as: ['% viteză de atac', '% attack speed', 4, 9, .4], ms: ['% viteză de mers', '% move speed', 3, 6, .2], leech: [' viață la răpunere', ' life per kill', 1, 3, .35], regen: [' viață pe secundă', ' life per second', .4, 1, .15], cdr: ['% reîncărcare', '% cooldown recovery', 4, 8, .3], luck: ['% noroc la pradă', '% loot luck', 6, 14, .8], fire: [' daune de foc', ' fire damage', 2, 4, .8]
};
const SLAFF = { arma: ['dmg', 'crit', 'cdmg', 'as', 'fire', 'leech'], cap: ['hp', 'arm', 'cdr', 'crit', 'luck'], piept: ['hp', 'arm', 'regen', 'leech'], maini: ['dmg', 'as', 'crit', 'cdmg', 'arm'], brau: ['hp', 'regen', 'cdr', 'arm'], picioare: ['hp', 'arm', 'ms', 'regen'], picior2: ['ms', 'arm', 'hp', 'luck'], mantie: ['hp', 'cdr', 'luck', 'regen', 'ms'], talisman: ['dmg', 'crit', 'fire', 'luck', 'cdr', 'leech'] };
/* names from the folk tales collected by Petre Ispirescu and others */
const LEG = {
  buzdugan: ['Buzduganul lui Greuceanu', "Greuceanu's Buzdugan", 'fire', ['„A frânt zmeii și a adus înapoi soarele și luna.”', '“It broke the zmei and brought back the sun and moon.”']], topor: ['Toporul lui Strâmbă-Lemne', "Tree-Bender's Axe", 'cdmg', ['„Codrul întreg i se pleca înainte.”', '“The whole forest bowed before him.”']], palos: ['Paloșul lui Făt-Frumos', "Făt-Frumos's Sword", 'crit', ['„Știe singur drumul spre inima balaurului.”', '“It knows its own way to the dragon’s heart.”']],
  arc: ['Arcul lui Prâslea', "Prâslea's Bow", 'as', ['„A păzit merele de aur până în zori.”', '“It guarded the golden apples until dawn.”']], toiag: ['Toiagul din Solomanță', 'Staff of the Solomanță', 'cdr', ['„Al zecelea ucenic nu s-a mai întors.”', '“The tenth pupil never came back.”']],
  cap: ['Căciula nevăzutului', 'Cap of the Unseen', 'crit', ['„Trei frați s-au certat pentru ea.”', '“Three brothers fought over it.”']], piept: ['Zalele Zmeului Zmeilor', 'Mail of the Zmeu of Zmei', 'hp', ['„Încă miroase a foc.”', '“It still smells of fire.”']], maini: ['Mâinile lui Sfarmă-Piatră', "Stone-Crusher's Hands", 'dmg', ['„Strângea piatra până ieșea apă.”', '“He squeezed stone until water came.”']],
  brau: ['Brâul Ilenei Cosânzene', "Ileana Cosânzeana's Sash", 'regen', ['„Țesut din păr de aur.”', '“Woven from golden hair.”']], picioare: ['Pasul lui Păsări-Lăți-Lungilă', "Long-Stretcher's Stride", 'ms', ['„O pădure la un pas.”', '“One forest to a step.”']], picior2: ['Opincile de fier', 'The Iron Opinci', 'ms', ['„Se rup abia la capătul pământului.”', '“They wear out only at the end of the earth.”']],
  mantie: ['Aripa Zburătorului', "Zburător's Wing", 'cdr', ['„Vine noaptea, pe horn.”', '“He comes at night, down the chimney.”']], talisman: ['Darul Sfintei Vineri', "Saint Friday's Gift", 'luck', ['„Să-l deschizi doar la mare nevoie.”', '“Open it only in great need.”']]
};
const RN = [[['lupului', 'of the Wolf'], ['iernii', 'of Winter'], ['jurământului', 'of the Oath'], ['strigoilor', 'of the Strigoi'], ['codrului', 'of the Codru'], ['blestemului', 'of the Curse'], ['haiducului', 'of the Haiduc'], ['lunii noi', 'of the New Moon'], ['vâlvei', 'of the Vâlva']]];
let uid = Date.now() % 1e9;
function mkItem(slot, lv, r, o = {}) {
  const b = slot === 'arma' ? o.b || pick(CLS[S.cls || 'voinic'].w) : slot, st = o.st || clamp(lv < 5 ? 1 : lv < 10 ? ri(1, 2) : ri(2, 3), 1, 3), it = { id: ++uid, slot, b, st: r === 3 ? 3 : st, c: r === 3 ? pick([0, 1, 3]) : ri(0, 4), r, lv, af: [], up: 0 };
  const q = 1 + (lv - 1) * .16;
  if (slot === 'arma') { const k = { buzdugan: [11, 15, 1], topor: [9, 19, .95], palos: [9, 12, 1.18], arc: [10, 15, 1], toiag: [12, 18, 1] }[b]; it.d = [k[0] * q * (1 + st * .06), k[1] * q * (1 + st * .06)].map(v => Math.round(v * 10) / 10); it.as = k[2]; }
  else it.a = Math.max(1, Math.round({ cap: 4, piept: 8, maini: 3, brau: 3, picioare: 5, picior2: 3, mantie: 3, talisman: 1 }[slot] * q * (.8 + st * .2)));
  const pool = SLAFF[slot].slice(), n = [0, ri(1, 2), ri(3, 4), 4][r];
  const roll = (k, m = 1) => { const a = AFF[k], v = (rf(a[2], a[3]) + a[4] * (lv - 1) * .8) * m; return [k, k === 'regen' ? Math.round(v * 10) / 10 : Math.round(v)]; };
  if (r === 3) { const L = LEG[b]; it.leg = 1; it.af.push(roll(L[2], 2)); pool.splice(pool.indexOf(L[2]), pool.includes(L[2]) ? 1 : 0); }
  while (it.af.length < n && pool.length) it.af.push(roll(pool.splice(Math.floor(R() * pool.length), 1)[0]));
  if (r === 1 || r === 2) it.s = ri(0, RN[0].length - 1); return it;
}
const itName = it => it.leg ? T(LEG[it.b][0], LEG[it.b][1]) : TT(BASES[it.b][it.st ? it.st - 1 : 0]) + (it.s != null ? ' ' + TT(RN[0][it.s]) : '');
const rollRar = (luck, bonus = 0) => { const x = R() / (1 + luck / 100 + bonus); return x < .012 ? 3 : x < .1 ? 2 : x < .42 ? 1 : 0; };
const itScore = it => (it.d ? (it.d[0] + it.d[1]) / 2 * it.as * 6 : it.a * 3) * (1 + it.up * .12) + it.af.reduce((s, [k, v]) => s + v * ({ dmg: 2.4, hp: .7, arm: 2, crit: 3.4, cdmg: .8, as: 2.4, ms: 2.2, leech: 3, regen: 7, cdr: 1.8, luck: .5, fire: 3 }[k]), 0);

const MATS = { lemn: ['Lemn de stejar', 'Oak wood'], arama: ['Aramă', 'Copper'], fier: ['Fier', 'Iron'], argint: ['Argint', 'Silver'], piele: ['Piele', 'Hide'], colt: ['Colți', 'Fangs'], panza: ['Pânză de giulgiu', 'Shroud cloth'], esenta: ['Esență de duh', 'Spirit essence'], sunatoare: ['Sunătoare', "St John's wort"], matraguna: ['Mătrăgună', 'Mandrake'], iarbafiarelor: ['Iarba fiarelor', "Beasts' herb"] };
/* what must be taught before it can be gathered */
const CRAFT = { lemn: 'min', arama: 'min', fier: 'min', argint: 'min', ham2: 'min', sunatoare: 'herb', matraguna: 'herb', iarbafiarelor: 'herb' };
/* how often a foe drops anything: gold and components only, never gear */
const DROP = { gold: .34, mat: .28 };
/* k:[ro,en] hp dmg speed xp radius attack range windup cooldown */
const FO = {
  strigoi: { n: ['Strigoi', 'Strigoi'], hp: 32, dmg: 8, sp: 62, xp: 7, r: 12, at: 'swipe', rg: 40, wu: .5, cd: 1.1, h: 58, mat: 'panza' },
  lup: { n: ['Lup', 'Wolf'], hp: 26, dmg: 8, sp: 108, xp: 7, r: 12, at: 'dash', rg: 118, wu: .5, cd: 1.9, h: 36, mat: 'piele' },
  moroi: { n: ['Moroi', 'Moroi'], hp: 28, dmg: 9, sp: 52, xp: 9, r: 12, at: 'bolt', rg: 200, wu: .55, cd: 2, h: 58, mat: 'esenta', keep: 130, glow: 0x6fa8ff },
  iele: { n: ['Iele', 'Iele'], hp: 36, dmg: 13, sp: 70, xp: 12, r: 12, at: 'hora', rg: 210, wu: .6, cd: 2.8, h: 66, mat: 'esenta', keep: 140, glow: 0x7fffc0 },
  capcaun: { n: ['Căpcăun', 'Căpcăun'], hp: 130, dmg: 24, sp: 46, xp: 26, r: 20, at: 'slam', rg: 72, wu: .95, cd: 1.7, h: 84, mat: 'colt' },
  varcolac: { n: ['Vârcolac', 'Vârcolac'], hp: 92, dmg: 17, sp: 96, xp: 24, r: 16, at: 'leap', rg: 165, wu: .6, cd: 1.9, h: 62, mat: 'colt' },
  ciot: { n: ['Ciot viu', 'Living stump'], hp: 22, dmg: 9, sp: 76, xp: 4, r: 12, at: 'swipe', rg: 36, wu: .5, cd: 1.2, h: 40, mat: 'lemn' },
  umbra: { n: ['???', '???'], hp: 99999, dmg: 9999, sp: 74, xp: 0, r: 20, at: 'swipe', rg: 74, wu: .8, cd: 1, h: 130 },
  muma: { n: ['Muma Pădurii', 'Muma Pădurii'], hp: 780, dmg: 13, sp: 48, xp: 260, r: 34, at: 'boss', h: 176, glow: 0xffb040 }
};
const MODS = { iute: ['Iute', 'Swift'], vanjos: ['Vânjos', 'Hulking'], venin: ['Veninos', 'Venomous'], ger: ['De ger', 'Frostbound'], spini: ['Cu duhuri', 'Haunted'] };
const HAM = [['Capul ciocanului', 'Hammer head'], ['Coada de corn', 'Cornel handle'], ['Pana de argint', 'Silver wedge']];
const need = l => Math.round(38 * Math.pow(l, 1.45));
/* crafting: recipe per visual tier */
const COST = slot => { const w = slot === 'arma', m = ['cap', 'piept', 'picioare', 'maini'].includes(slot); return [{ st: 1, lv: 1, gold: 40, m: w ? { lemn: 4, arama: 4 } : m ? { piele: 3, arama: 3 } : { piele: 3, panza: 3 } }, { st: 2, lv: 5, gold: 150, m: w ? { lemn: 5, fier: 7, colt: 2 } : m ? { fier: 6, piele: 4 } : { piele: 4, panza: 5, esenta: 2 } }, { st: 3, lv: 10, gold: 450, m: w || m ? { argint: 6, fier: 8, colt: 4, iarbafiarelor: 2 } : { argint: 4, panza: 8, esenta: 6, iarbafiarelor: 2 } }]; };
const FORGE_UP = it => ({ gold: 30 * (it.up + 1) * it.st, m: it.up < 2 ? { arama: 2 + it.up * 2 } : it.up < 4 ? { fier: 1 + it.up * 2 } : { argint: 4 } });
/* story */
const GOD = ['Glasul din vatră', 'The voice in the hearth'], SMITH = ['Toma Faurul', 'Toma the smith'], DOCHIA = ['Baba Dochia', 'Baba Dochia'];
const TALK = {
  god1: [['N-ai murit de tot. Mai pâlpâi, ca tăciunele sub cenușă.', 'You are not wholly dead. You still glimmer, like an ember under ash.'], ['Ți-au stins satul și ți-au luat vecinii. Sufletele lor nu au trecut dincolo. Sunt ținute în codru, în burta unor fiare mai bătrâne ca biserica.', 'They put out your village and took your neighbours. Their souls did not cross over. They are kept in the forest, in the bellies of beasts older than the church.'], ['Cine sunt eu? Încă nu e vremea să-mi știi numele. Știu că ai ridicat un par împotriva lor. Îmi ajunge.', 'Who am I? It is not yet time for you to know my name. I know you raised a stick against them. That is enough for me.'], ['Îți dau trup înapoi și îți dau meșteșugul luptei. Tu adu-mi oamenii acasă, câte unul. Alege ce vei fi.', 'I give you back your body, and I give you the craft of battle. You bring my people home, one by one. Choose what you will be.']],
  god2: [['Poarta satului dă în Codrul Adormit. Acolo e Toma Faurul, sau ce a rămas din el. Îl ține Muma Pădurii în scorbura ei.', 'The village gate opens on the Sleeping Forest. Toma the smith is there, or what is left of him. Muma Pădurii keeps him in her hollow.'], ['Fiarele poartă galbeni și lucruri bune de meșter: ia-le. Dar minereul și ierburile nu se lasă culese de cine nu a fost învățat. Caută-i pe cei care știu.', 'The beasts carry gold and things a craftsman can use: take them. But ore and herbs will not yield to someone who was never taught. Seek out those who know.']],
  god3: [['Îl simt. E cald în palmele tale. Du-l la fierăria lui.', 'I feel him. He is warm in your hands. Take him to his forge.']],
  smith1: [['...am visat rădăcini. Rădăcini în gură, în ochi. Tu m-ai scos de acolo?', '...I dreamed of roots. Roots in my mouth, in my eyes. Was it you who pulled me out?'], ['Fierăria stă în picioare, dar baba mi-a rupt ciocanul în trei și l-a împrăștiat prin codru, să nu mai bat fierul împotriva ei.', 'The forge still stands, but the hag broke my hammer in three and scattered it through the forest, so I would never beat iron against her again.'], ['Capul e la o bocșă de cărbunari. Coada o poartă în dinți un vârcolac bătrân. Pana de argint a înghițit-o o stâncă. Adu-mi-le și îți fac arme și straie de luptă.', 'The head lies by a charcoal kiln. An old vârcolac carries the handle in his teeth. The silver wedge was swallowed by a rock. Bring them to me and I will make you weapons and armour.'], ['Fără meșteșug nu scoți nimic din piatră. Uite: așa se ține târnăcopul, aici lovești vâna, iar stejarul îl tai împotriva fibrei. Acum știi și tu.', 'Without the craft you will get nothing out of stone. Look: this is how you hold the pick, here you strike the vein, and an oak you cut against the grain. Now you know it too.']],
  doch1: [['Stai. Nu călca pe sunătoare. O calcă toți, că nu știu ce e.', 'Stop. Do not step on the wort. Everyone steps on it, because they do not know what it is.'], ['Port nouă cojoace și tot mi-e frig, de când s-a stins vatra voastră. Adu-mi trei piei de lup și te învăț ierburile.', 'I wear nine sheepskins and I am still cold, ever since your hearth went out. Bring me three wolf hides and I will teach you the herbs.']],
  doch2: [['Bune piei. Ascultă acum. Sunătoarea se rupe la amiază. Mătrăguna se cere frumos, altfel te blestemă. Iarba fiarelor deschide orice lacăt, dar numai celui care tace.', 'Good hides. Now listen. The wort is picked at noon. The mandrake must be asked politely, or it will curse you. Beasts’ herb opens any lock, but only for one who keeps silent.'], ['Fierbe-le la vatră. Acum poți culege.', 'Brew them at the hearth. Now you may gather.']],
  doch3: [['Muma Pădurii mi-a fost vecină. Când urlă, fă eschiva prin inelul ei, nu de lângă el.', 'Muma Pădurii was once my neighbour. When she howls, dash through her ring, not away from it.'], ['Trei mătrăgune la vatră și lovești mai tare toată noaptea.', 'Three mandrakes at the hearth and you will strike harder all night.'], ['Ielele nu te urăsc. Doar nu vor să fie văzute.', 'The Iele do not hate you. They only do not want to be seen.']],
  smith2: [['Toate trei. Ia să văd... Da. Ăsta e ciocanul lui tata.', 'All three. Let me see... Yes. This is my father’s hammer.'], ['Vatra fierăriei e a ta. Adu-mi minereu, lemn și piele, și ce port eu în minte porți tu pe umeri.', 'The forge is yours. Bring me ore, wood and hide, and what I carry in my mind you will carry on your shoulders.']]
};
const TIPS = [['Fă eschiva prin inelul de umbră al Mumei. Nu fugi de el.', "Dash through Muma's ring of shadow. Do not run from it."], ['Troițele îți umplu apa vie și țin minte drumul.', 'Wayside crosses refill your living water and remember the way.'], ['Dușmanii cu nume galben lasă mai mult aur și mai multe componente.', 'Enemies with yellow names drop more gold and components.'], ['Armele și straiele se găsesc în cufere sau se făuresc la Toma.', 'Weapons and armour come from chests or from Toma’s forge.'], ['Baba Dochia, la marginea codrului, te poate învăța ierburile.', 'Baba Dochia, at the edge of the forest, can teach you herbs.'], ['Fierbe ierburi la vatră înainte de luptă.', 'Brew herbs at the hearth before a fight.']];
