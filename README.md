# Dig Deeper

A side-view cave digging game that runs in the browser. Drill for ore, watch your air, fill your bag, then ring the bell and hold off monsters until the lift arrives. If you don't make it out, you lose the bag.

## Play

**[Play it in your browser](https://mattydatty50.github.io/dig-deeper/)**, or open `index.html` from a copy of this repo. There is nothing to install. Your gold and gear are saved in that browser.

| | |
|---|---|
| Dive | Stand on the trapdoor and press down |
| Use things on the surface | E, or the button |
| Move and drill | Arrow keys or WASD, or drag anywhere on a touch screen |
| Fly | Hold up |
| TNT | Space, or the button |
| Grappling hook, once you own it | F and a direction, or the button |
| Your weapon's special move, once charged | G, or the button |
| Use the toy you carry | R, or the button |
| Ring the bell | E, or the button |
| Home, jobs, shop and scores, from anywhere on the surface | 1, 2, 3 and 4, or the buttons at the top |
| Pause and see your stats | P or Esc, or the button |
| Sound | M |

## What's in it

- **The surface**, between dives. Home, jobs, shop and scores sit around the trapdoor and open with one key from anywhere. The camp, your statue and the trophy case are on the left. The well, prize machine and bell game are on the right.
- **Old Roots**, 0 to 160 m
- **Crystal Caves**, 160 to 320 m. You need the Sapphire bit to get in.
- **King Geode**, the boss under the caves. His armor turns drills away, so make him charge into a wall or crack it with TNT.
- **The Furnace**, 360 to 520 m. Beat King Geode to open the way down. Lava flows into any tunnel you dig, burns you, and burns most monsters too.
- **Queen Scoria**, the boss under the Furnace. She is too hot to drill, so burst a water pod over her when she comes up. That turns her to stone for a few seconds.
- **The Hollow**, 560 to 740 m. Beat Queen Scoria to open the way down. It is a huge open cave of floating islands with weak gravity, so you fly instead of tunneling. Ride updrafts and rays, chase moths that steal your ore, and stay out of the cold mist at the bottom.
- **Things to find**: every layer hides chests, a ruin with a relic, and a lost miner. Bring miners home and they move into the camp and help you. Relics go in the trophy case. On some dives there is also a **golden chicken** to chase.
- **Big jobs**: six hard, one-time jobs on the board that pay well and unlock a look
- **Looks**: 46 hats, paints, lamps, pets, boot trails and lift bell sounds. You earn some by playing, some need secret words pieced together from clues, and the rest come out of the prize machine, which never gives the same one twice. It only takes gold from the game.
- **Toys**: a rubber chicken, a whoopee cushion, a disco ball and a giant bubble. Carry one per dive.
- **Daily dig**: the same map and gear for everyone, one scored try a day, and its own leaderboard
- **Digging tools**: mole claws that climb walls, a hammer that smashes wide tunnels, a rock blaster and a laser cutter. Your drill level powers whichever one you use.
- **Weapons**: a nail gun, boom barrel, boomerang pick or zap rod rides on your shoulder and fires on its own, faster while the lift is coming. Each has a **special move** that charges with time and with every monster you beat. Turrets and a shock fence guard the bell.
- **Armor**: spikes, stone plate, feathers, a medic coat or a fire suit. Wear one at a time.
- A shop with drills, air tanks and bags, plus **extras** such as a pet mole, rocket boots, a grappling hook, a faster lift, a treasure radar, a strongbox, a phoenix feather and a statue of you

## Change it

`index.html` is built, so don't edit it directly. Edit the files in `src/`, then run:

```
python3 build.py
```

| File | What it holds |
|---|---|
| `src/game.js` | The game: world, lava, monsters, boss, shop, drawing, controls |
| `src/head.html` | Page layout and styles |
| `src/online.js` | Nickname and Google sign-in, online saves, leaderboard |
| `src/room.js` | Codes, admin tools and the practice save |
| `src/hollow.js` | The Hollow: islands, updrafts, rays, creatures, mist |
| `src/finds.js` | Chests, ruins, relics, lost miners and the camp |
| `src/rare.js` | Rare gear: the hook, radar, strongbox, feather, lift engine and statue |
| `src/arsenal.js` | Digging tools, weapons and armor |
| `src/silly.js` | Hats, trails, bell sounds, the prize machine, toys and the golden chicken |
| `src/looks.js` | Looks, clues, the notebook and big jobs |
| `src/daily.js` | The daily dig |
| `src/firebase.js` | Your Firebase config. `null` keeps everything online switched off |
| `firestore.rules` | Who can read and write what, and which scores are possible |
| `src/engine.js`, `src/cave.js` | Character and object art |

## Turn on sign-in and the leaderboard

1. Create a project at https://console.firebase.google.com (Analytics isn't needed).
2. In Authentication, turn on the **Anonymous** and **Google** sign-in methods. Under Settings, Authorized domains, add the address the game is hosted on.
3. In Firestore Database, create a database in production mode, then paste `firestore.rules` into the Rules tab and publish it.
4. In Project settings, add a web app and copy its `firebaseConfig` into `src/firebase.js`, then run `python3 build.py`.

### Admins

In Firestore, add a document to `admins` whose ID is the player's User UID (Authentication, Users) with one empty string field called `code`. The rules check this list, so the game's own code can't grant access. After changing `firestore.rules`, paste it into the Rules tab again.

## Test it

```
bash tests/run.sh
```

This plays the game in headless Chrome and checks the rules. It needs Google Chrome and Python 3.
