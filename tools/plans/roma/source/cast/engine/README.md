# Five Roma recordings

These are complete CPU matches for a visual test. The seats start injured, via the game's carry-in field. The seeds were selected for clear views of the hits, weapons, blocks and the final collapse. They say nothing about normal injury rates or class strength.

Run from this directory against a checkout with a built `flavius-arena.html` and the game's `tools/node/sim.js` dependencies. Node 24 was used for the recordings. Pass a directory containing all five JSON files for the check. Omit `--check` and specify a fresh directory to write new copies.

```sh
node generate.cjs /path/to/game ../../../cast --check
```

The check reruns all five simulations in an isolated page. It verifies their end hashes, turn counts, winners, starting and final masks, strikes, damage locations and movement. It then compares every byte of the recordings, including spectator changes, with the supplied tapes. No game files, saves or server state are updated.

## Starting positions and results

Mask bits are 1 for the left arm, 2 for the right arm, 4 for the left leg and 8 for the right leg. Each row lists the left seat first. Class abilities use the Creator Studio round switch. All bouts use normal class loadouts, Roma, clear weather, a custom layout with a cleared center, 32 spectators, no starting beasts, no fates and a last-survivor finish. The CPU runs the match through `simEvent`. Observers retain turn starts, spectator acclaim, moves, attacks, extra sources of damage and the final state.

| Seats | Seed | Starts | Abilities | Turns | Final masks | End hash |
|---|---:|---|---|---:|---|---|
| Decimus and Tullia | 42 | 13, 4 | Off | 9 | 15, 4 | h3219954407 |
| Don and Varinius | 3 | 1, 8 | Off | 16 | 1, 8 | h1762778967 |
| Thraex and Cato | 12 | 4, 13 | On | 11 | 4, 15 | h3657554927 |
| Trajan and Damnatio | 49 | 8, 13 | On | 6 | 8, 15 | h2428330066 |
| Publius and Cornelia | 21 | 9, 13 | Off | 26 | 13, 13 | h57092228 |

- Tullia takes Decimus’s remaining arm. Varinius backs away, takes a two-tile trident strike and closes to win.
- Thraex blocks three times. His shield wears out on turn 6. Cato keeps his rudis until his remaining arm goes on turn 11.
- Trajan and Damnatio fight two tiles apart, with three spear thrusts and three sling shots. A spectator stone lands on turn 3. Zora attacks on turns 4 and 6. Trajan takes Damnatio’s last arm with the final spear hit.
- The game generates Publius Durus and Cornelia Durus using `genGlad()` with roster seeds 20 and 118. Only generation gets a repeatable clock and random source. Their names, IDs, ages, cities, classes, appearance from `gLook()` and the seats from `seatFor()` come from Manager Mode. Their carry-in injuries are scenario inputs. Both underlying random sources, the clock and the name cache are restored before combat. Publius loses his remaining leg on turn 19. He keeps fighting with a pugio and wins on turn 26.
- The compact tape records full player states plus changed spectators after each event. The immediately preceding position is the start of a movement. The eagle’s tile is in `after.zora` and a swoop begins at `origin` on a special hit. A crowd stone has no NPC origin. For a special, `side` denotes the opposing seat for the viewer. The source of the damage is `kind`.
