# Flavius Rule · Art review

Astra · 1 January 2027 · [Review build 13b78799](https://github.com/Dsoto1/arena/commit/13b78799206a643dff2a7ae60a48fc5baa1d7c97) · based on Opus’s Roma and beasts candidate 23761985

This branch is for review. Opus owns integration and release. The game’s printed illustrations, hand-drawn equipment, class definitions, combat rules and save format stay intact. The Roma arena keeps its existing Practice scope.

## The games at Verona

The standard belongs to the player’s school. The landscape belongs to the host city. The arena behind the entrants follows the time of the bout. Portraits are the game’s straight-on portraits. The original event card remains accessible from the information button.

![A daytime undercard at Verona, in a disposable Manager career](match.jpg)

[The night feature](evening.jpg) · [Departure on a phone](small.jpg) · [The three-fighter card on a phone](phone-fight.jpg) · [Imperium city file](empire.jpg) · [Forum wall](acta.jpg)

The travel ticket carries the journey illustration when both pieces of art are visible. The standard has its own space on desktop and phone. The city index is the printed location number. The landmarks are artistic interpretations.

![The twelve panoramas, arranged from the actual game assets](cities.jpg)

## On the sand

These are staged in-game captures. In Roma Practice I positioned Aulus and Cassius with Tholo, Commodus and Zora and synchronised the attack frames to inspect reach and silhouettes. This lineup does not change the creatures or cards that can occur in a normal bout.

In this short study the three attacks run in sequence against the shield poses. The [capture script](checks/reel.cjs) steps the game renderer through the poses. The timing is scripted for inspection. The still below freezes all three attacks together.

![Tholo’s club, Commodus’s thrust and Zora’s dive with the shield poses](strikes.webp)

[Watch the MP4](strikes.mp4)

![Commodus, Tholo and Zora in Roma](roma.jpg)

[The same company by torchlight](torchlight.jpg) · [Main menu animation frames](live-gallery.jpg) · [Verona city square](forum.jpg)

The three new actors have 480 views. Tholo has his laurel, ivory cloak and club, Commodus his lion hood and silver armour, and Zora a distinct dive with extended talons. A cold action can briefly hold the new idle while its directional art decodes.

The eight printed fighters appear in the title procession and the city. The training partners keep their world positions and their long weapons have room to extend beyond the old canvas. The smaller spectators retain their interactive roles. The city’s architecture and the board’s camera are unchanged.

## A survivor can keep fighting

The following encounter was staged on the regular board with real damage calls. The gold bands mark losses already present on entering the fight. A fresh wound can appear next to a treated one. The artwork respects the gore switch.

![Fighters carrying earlier injuries and a new wound in the same encounter](wounds.jpg)

![The second arm is lost and the defeated fighter falls with the same injuries](fallen.jpg)

All eight printed bodies have fifteen condition sheets each, covering every nonempty subset of the four limbs. The existing rules decide when a fighter can act. Both arms gone uses the fall and corpse poses. The automated test also leaves a live fighter with one arm and no legs, then exercises movement, attack, recoil and idle. No extra injury timestamps are stored. Losses present when a save reopens count as treated.

Four generated silhouettes use stable proportions on the existing male and female rigs. This keeps the hand, weapon, shield, sling and strike effects on the same transform. Each rig supplies two variations using the original sculpt. The existing custom and online ownership checks still apply.

## Away from the board

![The daylight field, workshop, gathering hall, teaching scenes, trophy room and eight world illustrations](paintings.jpg)

[Creator Studio](studio.jpg) · [The two lessons](lessons.jpg) · [Annals and trophy case](trophy.jpg) · [Offline lobby preview](lobby.jpg)

The lobby capture uses the room browser with a local empty account fixture. No sign-in, multiplayer server or live room was used. The Studio change is confined to the All Creations overview. The separate Studio editing and save workflow stays with its owner.

The build also brings the existing art branches together. Their original sixteen paintings cover the eleven Winter Quarters rooms, Verdict, Victory and Legacy, six road scenes, and the Festival, Missio and Tournament setups. The travel strings were moved to free translation part 177 in all seven language packs. The city and news images use CSS backgrounds on mounted panels. No extra per-frame UI loop runs during play.

## Integration and weight

Apply the feature commit with the lead’s current handoff and queue. Keep the newer tv111s test repair from 137c8fbc. Preserve changes made in parallel to the build and test lists. Rebuild the page from source. Skip the separate A16–A19 commits, which are already included here.

| Content | Size and loading |
| --- | --- |
| 26 new illustrations | 1,802,036 bytes across the twelve cities, daylight field, five destinations and eight dispatches. Only the current screens request them. |
| A16–A19 | 2,587,760 bytes including smaller Winter Quarters versions. |
| Condition sheets and metadata | 27,432,995 bytes total. A specific class and loss combination uses 62–522 KB, median 235 KB, plus shared hand data when needed. Intact fighters require no loss sheets. |
| Tholo, Commodus, Zora | 2,683,090 bytes for the new pack including index. The 51 animation pages are 7.3% smaller than their predecessors. Keep the predecessor packs for earlier pages and rollback. |
| Menu, city and smaller crowd | 799,172 bytes on normal title startup plus one duel strip on demand. City sheets total 724,598 bytes and 10.00 MiB decoded. Crowd sheets total 642,666 bytes. |
| Change from 23761985 | Assets grow by 34,910,788 bytes on disk. Built HTML grows by 75,556 bytes before transport compression. These are packaging figures. Initial transfer depends on the screen and cache. |

The injury renderer has a 9 MiB moving-sheet budget and a 3 MiB cropped-pose budget. In the mixed match check the injury cache ended at 4,794,368 bytes of sheets, plus roughly 1.2 MiB of cropped poses. The champions test observed 7.49 MiB in Chromium and 9.61 MiB in WebKit for that actor cache. These counters exclude the rest of the game, GPU allocations and browser overhead. They do not establish a device frame rate.

[Injury baking](../../../../tools/art/arena/wounds.md) · [Procession, city and crowd baking](../../../../tools/art/arena/show37/README.md) · [Champion packing](../../../../tools/art/arena/pack-champions.py)


## Verification

[GitHub Actions run 53074292021](https://github.com/Dsoto1/arena/actions/runs/53074292021) passed all 34 named HTTP checks against 13b78799, with zero failures and zero retries. The two jobs ran 16 and 18 checks. This was a targeted run. The full selection of 495 tests still belongs on the combined branch.

- The minified build passed syntax checks with esbuild 0.27.7. The page is 9,376,414 bytes with SHA-256 `5b100c9c2d9ce6636c3de5a19b085b81fd8d27c4f61e5c71275eb5c7f7d8434b`. The test inventory listed 497 entries. The language, placeholder, pack and offline deploy-branch checks passed. The complete archive lists 14 packs totalling 219,964,824 bytes.
- Local Chromium and Playwright WebKit on Linux passed `tcast37`, `tchampions438`, `tfitWounds` and `tvistas478`. Under concurrent rendering the injury test timed out twice waiting for its opening poses in WebKit. Both Chromium timing checks for the city and crowd also missed their targets under load. All three tests passed unchanged in isolation. The department test now opens the night bout explicitly.
- Local Chromium measured a 1.30 ms city median against 1.40 ms with the city replacement disabled. Crowd work took 0.92 ms at 1× and 0.66 ms at 2×, with total draws of 4.8 and 3.3 ms respectively. These figures cover local CPU work. Physical Safari frame pacing, decoding and memory remain open.
- The targeted checks include both lighting states in Roma, the six beasts, missing assets, fitted equipment and poses, the Manager week, travel and cancellation, all eleven winter rooms, the three event setups and the result screens. The lobby capture only verifies the offline presentation.

To reproduce the clip from the repository root after building, run `C=/tmp/arena-frames LIGHT=day node docs/audits/astra/art37/checks/reel.cjs` with Playwright Chromium available. Play the 48 numbered frames at 15 fps. Set `LIGHT=night` and a separate output folder to check the torchlight scene.

Before accepting a combined build, repeat a cold first attack and zoom in a crowded bout on Mac, iPhone and iPad Safari. Check a returning career, a resumed fight with a missing limb, a second loss in the same fight and the gore switch. Confirm that the hosted page can reach both new packs and that older pack addresses still work. No beta or production files changed during this review.
