# Mercantile — The Elderwood Road

**9.0.0 · The Jade Coast** &nbsp; [Play in your browser](https://sebby1770.github.io/mercantile-trade-simulator/)

Sail a lateen-rigged cutter out of Pearlwatch. Trade saffron for sea silk, follow the gulls to a ruined palace and face the giant crab guarding its vault. Your ship shares a save, a purse and a hero with the land campaign. You can take your first sea job as soon as you arrive in Eldermere.

![An Elf sailing the Kestrel towards Gullrock](docs/screenshots/coast.jpg)

## Your first voyage

1. Start or continue your journey. In any of the four market towns, press **Y** or tap **Coast** and choose **Travel to Pearlwatch**. The trip is free. Finish any active caravan delivery first.
2. Explore the sea fort or press **Y** again. On the first morning, select **Load & sail** for Gullrock. Two units of saffron cost 24 coin. The buyer offers 66.
3. The bow starts aimed at the harbour. Hold **W** to sail. Steer with **A/D** or the mouse, hold **Shift** for full sail and use **S** to reverse. On touchscreens, use the stick to move, drag to steer and hold **Sail** for speed.
4. In the gold mooring ring, press **E** or tap **Dock**, then **Deliver** to bank your profit and 55 XP. You can also sail empty, change course with **Y** or stop along the way. Your buyer honours the quoted price overnight.

![Pearlwatch market, its lighthouse and the sea fort](docs/screenshots/pearlwatch.jpg)

### Make the crossing pay

- Each harbour exports a different cargo. Pearlwatch sells saffron, Gullrock offers sea silk, Silkwind Key trades blue jade and the Sunken Crown yields black pearls. Each of the twelve directed routes pays once a day. Look for **High demand** before loading.
- Return to **Shipyard** in Pearlwatch after two deliveries to commission the four-space Sunrunner for 100 coin. After five deliveries, 250 coin buys the six-space Dawnstar. Each upgrade adds 1.25 m/s.
- Sail through floating chests to collect salvage. The eighth chest of the day pays 60 coin. At each dock, open **Fishing** and reel in as the float crosses the gold band. Catch all four species for a one-time bonus of 100 coin.
- Open **Treasure** for clues to two lost compass needles. Find them on Gullrock and Silkwind Key. Bring both and the Sigil of the Deep to the shell throne inside Pearlwatch’s fort. Restoring the Pearl Compass earns 200 coin and 250 XP, boosts sailing speed by 12% and adds 6 coin to each salvage find.

### Marrox, the Pearl Hoarder

![Marrox defending the vault in the Sunken Crown](docs/screenshots/marrox.jpg)

You can trade safely on the pier. Head inland to challenge **Marrox** around level 8. Parry the alternating claws, sidestep the charge and strike the glowing pearl with a heavy attack or storm magic. When the tide closes in, dodge inward and leave the centre before the last blast. Win the Sigil of the Deep and **Undertow**, an anchor axe that reels ordinary enemies into melee range. This optional hunt leaves the Hollow King’s seal unchanged.

## Caravan deliveries

![Riding through the market towards Crownkeep on Thistle](docs/screenshots/caravan.jpg)

1. Choose a Human, Elf, Wizard or Ogre. Press **T** in Eldermere or visit the striped wagon near the market.
2. Choose **The Mill Road** and select **Load & ride**. On the first morning, the two timber cost 20 coin. Bramble will be waiting in the town square, facing the first gold seal.
3. Ride with **W**, turn with the mouse or **A** and **D**, and hold **Shift** to gallop. Collect all three seals in order. **M** shows the route and your next turn.
4. At Mossbrook, open **T** and unload. The base payment is 52 coin. Beat the 46-second target to collect another 15 coin. Your first delivery unlocks Thistle in **Stables**.

![The Caravan Guild board in Eldermere](docs/screenshots/freight.jpg)

The four towns offer twelve directional routes. Each route pays once per day. Freight has its own cargo space and travels by road. Resting or missing the time target costs the express bonus. You can finish the journey at the agreed base rate or return unfinished cargo for 80% of its purchase price. Menus and photo mode pause the timer.

After your first delivery, invest 180 coin in a **trading post** at any market town. A post raises the local bid on your goods and adds 15 coin to new jobs starting or ending there. At merchant stalls, compare projected resale profits across towns with your local profit based on the average cost of your stock. Prices can move during the trip.

| Horse | Unlock | Riding bonus |
| --- | --- | --- |
| Bramble | Start your journey | Standard trot and gallop |
| Thistle | 1 delivery | Uses 40% less stamina at a gallop |
| Eclipse | 4 deliveries | 15% faster |
| Aster | 9 deliveries and defeat Vaelith | 15% faster and uses half the stamina |

## Hunt the Tempest Sovereign

At about level 16, head northeast out of Ironhold to **Stormbreak Heights**. Attune the Stormwatch waystone on the approach to the Thunder Crown. Track **Vaelith** from **M → Hunts**. A side marker tells you which way to turn when a legend moves behind you.

![Vaelith preparing to dive at the Thunder Crown](docs/screenshots/vaelith.jpg)

Dodge across the marked path or use Earthshatter during the windup to ground Vaelith. In the next phase, run toward the eye of the storm. In the last phase, change lanes between lightning strikes. Winning earns the Sigil of Thunder and **Skyfork**, a trident whose charged lunge calls lightning down on up to three foes. This hunt is optional for the Hollow King.

## Photo mode

Press **P** or choose **Photo mode** from Pause. Drag to orbit on horseback or at sea or look around on foot. Scroll or pinch to zoom. Toggle the framing grid with **G**, reset with **R**, and save a PNG with **S**. The image leaves out the grid, menus, weapons in hand and route marker.

## Play locally

On macOS with Python 3, double-click **Play Mercantile.command** and keep its Terminal window open while you play. Press **Control+C** in that window to stop the server.

From a terminal, run `npm run dev` or `python3 scripts/serve.py` from the repository root. Open [the game](http://127.0.0.1:4173/) in a WebGL 2 browser and choose **Enter the valley**. Three.js ships with the game. Optional Google Fonts fall back to local fonts when offline.

The server takes an optional port, for example `python3 scripts/serve.py 8000`. To continue a previous journey, use the same browser, hostname and port where you saved it.

## Crowns of the Wild

![Eldermere’s west stall and the road to Crownkeep](docs/screenshots/eldermere.jpg)

**Start in Eldermere.** Talk to Rowan at the western market stall to join the guild. Follow the banners north to Crownkeep and meet Maelis in the courtyard to learn spells outside your class. Visit Harvest Hall in Mossbrook, the Iron Crown in Ironhold and the Rimehall in Frostwatch. You can explore the courtyards and ground-floor halls. Towers and battlements form the skyline.

**Press M to plan a journey.** Markets shows two local specialties per town, the current purchase price and the best bid in another town. Prices change as you trade and when markets restock. In Hunts, select a legend to track its direction and distance. Select it again to return to your guild objective. You can also pin hunts from the journal with **J**.

| Recommended level | Route | Legend | Reward |
| --- | --- | --- | --- |
| 4 | Head west from Mossbrook into Amberfall Grove | Oren, the Gilded Hart | Briarhorn bow · a full draw splits into three piercing arrows |
| 6 | Follow the southern road from Eldermere to Starbloom Vale | Lysara, the Moth Queen | Moonloom spindle · seeking bolts slow enemies and ricochet |
| 12 | Cross the River Wren and follow the southeast road into Sunspire Basin | Khezir, the Sun Scourge | Sunsting glaive · a heavy whirl scatters poisoned needles |

Dodge sideways and watch for Oren’s return charge. Against Lysara, step between the petals and watch for the safe area to switch. When Khezir turns the sun wheel, move again after the first flash. These three hunts are optional. The Hollow King still requires the original three sigils.

![Lysara at the Moon Garden in Starbloom Vale](docs/screenshots/moon-garden.jpg)

## Publish with Vercel

Import this GitHub repository into Vercel with the repository root as the root directory. The included `vercel.json` builds the static game into `dist/`, serving the game directly at the website’s home page and Captain’s Chart at `/chart/`. No backend or environment variables are required. Saves are stored in each player’s browser.

## Hunters & Alchemists

- **Hunters' boards.** Every innkeeper posts a daily bounty against the creatures of the nearby wilds. Kills advance one open bounty at a time; claim the coin and experience at the inn that issued it. Up to three bounties can be open at once.
- **Alchemy.** Elin in Eldermere, Mira in Mossbrook and Brenna in Frostwatch brew satchel goods into a Mana draught (press **G**), an Ironbark tonic (25% less damage for 90 s) and a Swiftfoot tonic (faster stamina and cheaper dodges for 90 s). Drink tonics from the satchel.
- **Legend echoes.** A fallen legend leaves an echo stone in its lair. Press **E** at the stone to call back a stronger echo once per day for part of the original reward.
- **Bestiary.** The journal counts every creature and legend slain and reveals weaknesses after the first kill.

## Legends of the Wild

- **The valley** spans 600 m in each direction. North of Mossbrook and Ironhold lie the snowbound **Frostfang Highlands**, the outpost of **Frostwatch**, and a walkable frozen tarn where the River Wren rises, reached over a third bridge. To the southwest is the drowned **Mirefen Marsh**, with bog pools that slow you. To the east is the ashen **Cinder Reach**, where lava pools burn. Each region has its own weather, ground colouring, fog and ambient sound.
- **Waystones.** Thirteen standing stones attune when you walk up to them. Press **E** at an attuned stone to travel to another one for 12 coin and an hour of travel. You cannot fast travel during a legendary battle or while carrying sealed freight.
- **Nine legendary bosses** each have three phases and attacks with visible warnings. Magenta-red signals an unblockable attack. The four original hunts remain available.
  - **Hrimfang, Wyrm of the White Pass**, in the Frostfang Highlands: bites, tail sweeps, frost breath, ice spikes, a glacial nova and icicle rain.
  - **Morwen, the Mire Witch**, in Mirefen Marsh: hex bolts, bog pools, a blink step, drowned thralls, thorn lashes and a wailing hex.
  - **Pyrrhus, the Cinder Colossus**, in Cinder Reach: molten slams, magma sweeps, quake stomps, fire waves, falling cinders and eruptions.
  - **Aurelian, the Hollow King**, at the Old Stones. He stays sealed behind a rift until Hrimfang, Morwen and Pyrrhus have fallen, then fights with blade combinations, lunges, rift orbs, an eclipse and falling crowns.
- **Legendary rewards.** Each legend pays out once. You get a sigil, coin, experience, skill points, a permanent boost to health, mana and power, and a unique weapon. The original four drop **Frostfang**, the **Mirewood thornstaff**, the **Cinderheart maul** and the **Riftblade of the Hollow King**, respectively.
- **Melee overhaul.**
  - Tap attack for a three-hit combo that ends in a heavier finisher. Hold attack to charge a heavy blow with a move for each weapon: rising cut, dagger flurry, cleave, concussion, whirl, spear lunge, hammer slam, or a drawn piercing arrow. Frostfang and the Riftblade also launch a crescent wave.
  - Raise your guard just before a parryable blow lands to parry it. A parry staggers the attacker, sends bolts back at their caster and readies a riposte.
  - Dodge with **V** or **Ctrl**. A dodge costs stamina and makes you briefly invulnerable, and a last-moment perfect dodge also readies a riposte.
  - Blocking a blow costs stamina, and your guard breaks when you run out. Striking an enemy from behind is a backstab.
  - Every enemy has poise. Breaking it staggers the enemy, and staggered foes take extra damage.
- **Magic.**
  - Four new spells: the channelled **Sunlance** (hold the spell key), **Earthshatter**, **Thunderstorm** and **Soul siphon**.
  - Levelling up and slaying legends earn skill points. Spend them in the spellbook to raise spells to rank 3. Each rank makes a spell 25% more potent, and rank 3 unlocks the spell's mastery.
  - Casting lightning on a burning enemy triggers **Overload**, which splashes arcane damage onto nearby foes.
- **New foes.** Rime wolves, frost trolls, bog thralls, mire hexers, cinder imps and cinder brutes. Some attack from range, some inflict chill, poison or burning, and all have elemental weaknesses and resistances.
- **Save compatibility.** Existing saves carry over. Heroes gain one skill point for each level already earned, and journeys gain the Frostwatch market and the Eldermere waystone.

## Arcane Awakening

- Distinct spell visuals: fiery projectile trails, crystalline ice lances, branching lightning, falling meteors and shockwaves, rising healing spirals, patterned wards, blink portals, grasping vines, force novas, spirit trails and swirling snowstorms.
- Elemental combinations: ice prepares **Shatter** (fire, 65% bonus impact damage) or **Conduction** (lightning, 40% bonus damage). Fire burns over time; ice extinguishes burning. Rooting and weapon stuns remain separate from ice.
- Two reusable training targets beside the southern Eldermere road. At the blue focus stone southwest of the plaza, press **E** to restore mana and ready spells. Training grants no coins or experience.
- Press **Z** to select a hotbar spell without casting, then **Q** to cast it. Starfall and Winter’s veil display a ground targeting circle. The same selection control is available on the touch HUD.
- Enemies wind up their attacks with a visible warning, giving time to guard, move away or interrupt them with magic. Damage numbers, status labels, hit flashes, guard feedback and synthesised spell sounds make combat easier to read.
- Particle counts and temporary effects are capped, Low quality reduces particles, and menus pause combat effects and cancel active combat sounds.

## Characters and equipment

![The Ironbound, Moonwood Ranger, Astral Scholar and Stoneborn](docs/screenshots/heroes.png)

- **Four playable characters** with a rotating 3D preview: Human Ironbound, Elf Moonwood Ranger, Wizard Astral Scholar, and Ogre Stoneborn. Each has distinct health, mana, movement, combat bonuses, starting equipment, and spell access. Change character in a settlement without resetting your trading journey. Skill points raise spells to rank 3, and slain legends grant lasting boons.
- **30 weapons** including nine legendary rewards. Browse gear and ammunition at the equipment shops. Try a three-hit melee combo, charge a heavy blow or fire a seeking bolt. Switch between owned weapons anywhere.
- **24 spells** ranging from Fireball and Chain lightning to Mirror image, Gravity well and Stoneskin. The Wizard starts with all of them. Bind four to your hotbar and spend skill points to improve them.
- **21 wilderness encounters and nine legendary bosses** with 14 types of ordinary enemies, including thorn harts, prism moths and dune stingers. Guard, parry or dodge incoming attacks, earn coins and experience, and progress through twenty levels. Towns are safe areas. Defeated ordinary foes return the next day. Falling in battle returns you to Eldermere for a limited coin fee.
- **Improved presentation**: textured ground, stone and timber, smoother vegetation, wind animation, a procedural cloud and star sky, animated river shading, warm lights, environment lighting, and bloom in High quality. Visible 3D weapons, animated enemies and distinct spell effects bring combat into the world.
- Existing Elderwood saves gain a character profile on loading, keeping their coins, inventory and merchant progress. The Captain’s Chart save remains separate.

## The valley

- **Four caravan towns** with different architecture, merchants, and supply/demand: Eldermere supplies timber and cloth, Mossbrook grows grain and wool, Ironhold forges iron, and Frostwatch sells herbs and mushrooms but pays well for grain. The guild charter still counts the three original market towns.
- **Pearlwatch** has a walkable sea fort, a spice exchange, three harbour traders and a jetty. Its six harbourside houses and lighthouse are exterior scenery.
- **32 enterable buildings** with opening doors, collision, beds, shelves, fireplaces, tables, and in-world shop signs. Innkeepers trade and offer a bed until morning.
- **35 named residents** with contextual dialogue, including eight roaming characters, eight medieval goods, finite stock, quantity controls, cost tracking, and satchel upgrades.
- **A guild campaign**, repeatable delivery contracts, a persistent journal, settlement discoveries, and a 1,000-coin goal. Continue playing after earning the guild charter.
- **A living landscape** with a river, four bridges, a frozen tarn, marsh and lava fields, golden woods, luminous mushrooms, sand dunes, a storm plateau, a navigable bay, thirteen waystones, a windmill, wheat fields, an old stone circle, oak and pine woods, grass, flowers, and harvestable herbs, berries, and mushrooms.
- **Four ground animal species**: sheep, deer, rabbits, and chickens; plus flying birds and evening fireflies. Deer and rabbits flee when approached. Observe wildlife to record discoveries.
- **Time of day**, warm evening light, night lighting, changing daily market events, procedural birdsong and footsteps, stamina and sprinting.
- **Keyboard, mouse, and touch controls**, mouse-drag fallback, adjustable sensitivity, low graphics mode, and reduced camera motion.
- **Local autosave and continue**, with strict validation of incompatible or corrupted saves. This is a single-player browser-local campaign.

## Controls

| Input | Action |
| --- | --- |
| WASD / arrow keys | Walk |
| Mouse | Look; hold and drag if mouse capture is unavailable |
| Shift | Run or gallop |
| H | Mount or dismount outdoors. Entering a boss fight dismounts you |
| Y | Jade Coast, voyages, fishing, shipyard and treasure |
| T | Caravan Guild, freight, stables and trading posts |
| P | Photo mode |
| E | Speak, trade, open/close a door, gather, observe, travel by waystone, or call a legend's echo |
| Left click / Space | Attack; repeated taps chain a three-hit combo |
| Hold left click / Space | Charge and release a heavy attack (repeated attacks for weapons without one) |
| Right mouse / R | Guard; raise it just before a blow lands to parry |
| V / Ctrl | Dodge in the direction you are moving (backwards when standing still) |
| Mouse wheel | Cycle owned weapons |
| 1–4 / Q | Cast a hotbar spell / cast the selected spell; hold to channel Sunlance |
| Z | Select the next spell without casting; preview area targeting |
| B | Spellbook and hotbar bindings |
| Tab | Equipment |
| C | Character and progression |
| F | Drink a healing draught |
| G | Drink a mana draught |
| I | Satchel |
| J | Journal, deliveries, hunts and bestiary |
| M | Valley map, hunt tracking and market prices |
| Esc | Pause / close a menu |
| Touch | Left pad to walk; right side to look; Run, Interact, Attack (hold for heavy), Guard, Dodge and spell buttons |

Choose your character, then start with **Rowan**, at the west market stall in Eldermere. Open **B** to choose four spells for the hotbar. Rowan’s **Browse weapons & provisions** button opens the equipment shop. The gold marker guides your current objective. Wild plants regrow each day. Menus pause the game clock, and local progress saves after actions and every 20 seconds. Settings and campaign saves are separate from the original sailing game.

## Earlier game modes

**Captain’s Chart**, the complete version 2 sailing campaign, is available from the title screen or at `/chart/` when serving `web/`. Its original eight ports, ships, encounters, upgrades and saves remain intact. `terminal.html` preserves the earlier exchange terminal when serving the repository root.

The Python economy and FastAPI / WebSocket service also remain intact:

```bash
./start.sh
```

The server serves the new game from `web/` at [localhost:8000](http://localhost:8000). The 3D campaign is independent of the legacy multiplayer economy; the `/ws` and REST API retain their version 2 behavior.

| Variable | Default | Purpose |
| --- | --- | --- |
| `MERCANTILE_SEED` | unset | Seed for the legacy Python world RNG |
| `SIM_TOKEN` | `dev` | Token for `POST /api/sim/tick` when `ENV=production` |
| `ENV` | unset | Set to `production` to enforce sim-tick authentication |

## Develop and verify

```bash
npm ci
npm test
npm run build
python3 -m pip install -r requirements.txt
python3 -m pytest -q
```

The Node tests cover transaction invariants, profitable routes, cargo limits, exactly-once harvests and payouts, save migration and validation, door traversal, wall collision, river crossings, road reachability, character geometry, all spell actions, resource costs, progression, safe zones, and projectile collision ordering. Additional tests cover elemental combinations, burn timing, practice targets, enemy windups, spell effect bounds and cleanup. The Legends tests cover hero and journey migration, spell ranks, combos, heavy attacks, parrying, dodging, poise, affinities, boss phases, resets and rewards, the Hollow King's seal, hazard shapes, summons, channelling, the new spells, and the larger world's towns, waystones, bridges, tarn and river. The expansion tests also cover character rigs, patrols, all 32 doorways, hunt tracking, current market quotes, the new boss patterns and legendary weapons. The automated tests run in Node and Python. Use a WebGL 2 browser to check the rendered game.

`npm run build` copies the self-contained game into `dist/`. GitHub Pages continues to serve `web/`; a merge to `main` uses the existing Pages workflow. `web/vendor/` contains pinned Three.js 0.180.0, its postprocessing modules, and the MIT license. The three original material textures in `web/assets/` were generated for this project; their prompts are recorded in `web/assets/texture-prompts.txt`.

| Path | Purpose |
| --- | --- |
| `web/realm/main.js` | Game lifecycle, lighting, interaction, saving |
| `web/realm/world.js` | Procedural 3D world, houses, flora/fauna, collision, instancing |
| `web/realm/economy.js` | Pure trading, quest, contract and save-validation rules |
| `web/realm/rpg.js` | Characters, weapons, spells, spell ranks, progression and hero save validation |
| `web/realm/bosses.js` | Legendary bosses: arenas, phases, affinities, attack patterns and hazard geometry |
| `web/realm/combat.js` | Enemy and boss simulation, melee combos, heavy attacks, parry, dodge, poise, hazards, damage and spell actions |
| `web/realm/settlements.js`, `architecture.js` | Town plans, castle layouts, interiors and patrols |
| `web/realm/frontiers.js`, `wilds.js`, `ridges.js` | Region coordinates, trails, terrain and scenery |
| `web/realm/instancing.js` | Batched world geometry and visibility |
| `web/realm/models.js`, `heroes.js`, `inhabitants.js`, `foes.js`, `wild-models.js` | Procedural characters, townsfolk and enemies |
| `web/realm/armory.js`, `gauntlets.js` | Weapon details and first-person hands |
| `web/realm/graphics.js`, `materials.js`, `postprocessing.js` | Textures, sky, river, combat effects and rendering |
| `web/realm/weather.js` | Bounded snow, ash, embers, marsh motes, leaves, spores and sand that follow the camera |
| `web/realm/spell-effects.js`, `combat-feedback.js` | Bounded spell particles, impact geometry, hazard telegraphs, targeting feedback, damage numbers and boss banners |
| `web/realm/rpg-ui.js` | Character selection, equipment, spellbook ranks, combat HUD and boss bar |
| `web/realm/controls.js` | Desktop and touch movement / look input |
| `web/realm/ui.js` | Merchant dialogue, satchel, journal, waystone travel, settings and maps |
| `web/realm/audio.js` | Music, region ambience, effects and combat sounds |
| `web/realm/coast.js`, `voyages.js`, `harbour-ui.js` | Navigation, coastal trade, salvage, fishing and the Pearl Compass |
| `web/realm/pearlwatch.js`, `seascape.js`, `sailboat.js`, `reef-crab.js` | Sea fort, islands, ocean, ships and Marrox |
| `web/realm/ledger.js`, `freight.js`, `guild-ui.js`, `trade-desk.js` | Market terms, deliveries, posts, ranks and merchant comparisons |
| `web/realm/journey.js`, `mount.js`, `horse.js`, `rider.js`, `stables.js`, `caravans.js` | Mounted controls, animated horses and riders, town wagons and road markers |
| `web/realm/storm-drake.js`, `postcard.js` | Vaelith’s articulated model and in-game photography |
| `web/chart/` | Preserved Captain’s Chart game |
| `engine.py`, `server.py` | Legacy Python economy and API |
| `tests/realm.test.mjs` | 3D campaign logic and geometry checks |
| `tests/rpg.test.mjs` | Character, equipment, combat, save migration and graphics-source checks |
| `tests/arcane.test.mjs` | Elemental rules, training, windups, spell geometry and effect lifecycle checks |
| `tests/legends.test.mjs` | Migration, spell ranks, melee, parry, dodge, poise, bosses, hazards, new spells and world checks |
| `tests/guild.test.mjs` | Bounties, brewing, tonics, legend echoes, bestiary and 6.0 save migration |
| `tests/characters.test.mjs`, `tests/frontiers.test.mjs`, `tests/wild-hunts.test.mjs` | Character rigs, navigation, markets, hunts, combat and rewards |
| `tests/voyages.test.mjs`, `tests/tide.test.mjs`, `tests/pearlwatch.test.mjs`, `tests/sailboat.test.mjs` | Sailing routes, saves, rewards, encounters, port access and rigging |
| `tests/caravans.test.mjs`, `tests/freight.test.mjs`, `tests/trade-desk.test.mjs`, `tests/mount.test.mjs`, `tests/storm.test.mjs` | Mounted routes, contracts, trading, riding animation and the storm encounter |
| `tests/test_*.py` | Legacy engine and API tests |

An optional, feature-detected WebMCP interface exposes the current journey and opens the journal, map or satchel. Browsers without WebMCP support ignore it. Live WebMCP registration has not been verified in a supported browser context.

See the [Jade Coast artwork and prompts](docs/jade-coast-art.md), [Stormbound art and music credits](docs/stormbound-art.md), [previous title illustration prompt](docs/elderwood-art.md) and [release history](CHANGELOG.md).
