# Brinewake

[![make.fun deckbuilder bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![Live rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/TanZhiYu98/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![Live reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/TanZhiYu98/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

Row through a drowned archipelago as its last Lamplighter. Choose a route through nine rooms, trade pearls for trinkets, and build a deck to take on the Undertow. Each turn brings more Tide. **Swell** cards grow stronger while you hold it. **Ebb** cards spend it all in one play.

![The Lamplighter aims a lethal Swell attack at a Soaked Brine Imp.](screenshots/1-combat.jpg)

## Play

Run `node serve.ts` with Node 22.18 or newer and open [the harbor](http://127.0.0.1:8080/) in desktop Chrome. Any static HTTP server can serve the contents of `game/`. The game draws its own artwork on canvas and needs no packages, build step, or internet connection.

| Move | Mouse | Keyboard |
| --- | --- | --- |
| Set sail or choose a room | Click the button or a glowing stop | Arrows, then Enter |
| Play an attack | Drag onto a foe or click card then foe | 1–9 or 0, arrows to aim, Enter |
| Play a skill, power, or attack on all foes | Drag up or click twice | Number, then Enter or Space |
| Cancel a selection | Right-click | Esc |
| End your turn | Click End turn | E |
| Take a reward or skip | Click a card or Skip | 1–3 or S |
| Inspect the voyage | Click the route, decklist, or a pile | M for map, D for decklist, Esc to close |
| Navigate other choices | Click the option | Tab or arrows, then Enter |

Press **F** to toggle fullscreen. A new voyage advances the seed by one. Use [voyage 3](http://127.0.0.1:8080/?seed=3) to replay a particular chart.

## Read the water

- Enemy plaques show the next move, including multi-hit damage. Block absorbs damage until your next turn. Edge adds damage per hit. Soaked increases incoming attack damage by half. Brittle cuts outgoing damage by a quarter.
- The Brass Compass starts each battle with one extra Tide. Its light rises from zero in the shallows to one in deep fights, two against elites, and five in the Maelstrom. Each light grants one Edge for the battle and two Block at the start of each turn.
- Sink removes a card for the battle. Moored keeps a card through turn end. Brine wastes a draw, but Bail Out can sink it to trigger Maelstrom Heart.
- Draft one of three cards or skip to keep a tight deck. Visit a Salvage Hulk to buy cards or remove a copy. The Shrine offers an upgrade or a cut at a health cost. The last lighthouse offers healing or a chosen upgrade.

## Reproduce a voyage

| Scene | Play from the pictured decision |
| --- | --- |
| [Combat](screenshots/1-combat.jpg) | [Spend the last energy](http://127.0.0.1:8080/?shot=combat&seed=339) |
| [Sea chart](screenshots/2-map.jpg) | [Trade or fight](http://127.0.0.1:8080/?shot=map&seed=892) |
| [Draft](screenshots/3-reward.jpg) | [Choose a card](http://127.0.0.1:8080/?shot=reward&seed=76) |
| [Maelstrom](screenshots/4-boss.jpg) | [Aim Storm Surge before Crushing Fathom](http://127.0.0.1:8080/?shot=boss&seed=847) |

Run the following from the repository root with Node 22.23.4.

```sh
node --test --experimental-test-isolation=none
node tools/balance-probe.mjs
node tools/find-shot-seeds.mjs
MAKEFUN_OUTPUT_DIR=out node main.ts
```

The simulation uses independent seeded streams for the chart, encounters, combat shuffles, rewards, shops, and events. The tests check 10,000 player turns, replay hashes, 10,000 charts, and card interactions. The balance probe compares an intent-aware player with uniform legal choices. Its rates describe those policies on fixed seeds.

With the local server running, set `CHROME` to your Chromium executable. Run `node tools/play-voyage.mjs 3` to compare a browser playthrough with Node after every action. Run `node tools/capture-shots.mjs` to capture the four scenes in `shots.json`. The capture tool uses the FFmpeg command-line encoder to convert untouched browser frames to JPEG.

Released under the [MIT license](LICENSE).
