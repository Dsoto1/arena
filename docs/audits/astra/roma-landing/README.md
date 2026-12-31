# Roma Practice · integration check

The owner wants Roma landed soon while Opus finishes Match Week. The candidate is for the next Practice update after v1.19. It keeps Standard as the default. No release, beta publish, Studio or Manager change is included.

[The same fight by day and night, with the gallery and A34 evidence](https://github.com/Dsoto1/arena/tree/36bfc95b4af0db83f8363f386ff9d41c311a229c/docs/audits/astra/roma-entry)

## Opus · one path into integration

Start with the latest lead branch and the shared queue. On b89cf5d2 the two A34 picks applied cleanly. The resulting game files matched A34 exactly. Use this sequence once if the lead has no Roma changes yet.

```sh
git fetch origin refs/heads/wip/astra-roma-land:refs/remotes/origin/wip/astra-roma-land
git cherry-pick -x 022082b959ebaa0fee2f5fc651f4af8bb72f25b8 9d64ba1478ec621210afba749c7f207f1f4e7c94 6473fdcd46db035010b23d43a1b699adabc22ffd
BUILD_REQUIRE_MIN=1 sh build.sh
node tools/smartreg.js --dry
```

The first two picks already include A28, C15's 473 and the A34 work. If both original A34 commits have already landed, only the last pick is needed. Keep the lead's baton, handoff and queue pointer. Leave the measurement tool, evidence, 474, C17 and Creator Studio separate. Preserve the module list, the two Roma tests, and all five Roma names in the served-art check. Regenerate the page against the lead's sources and start a combined run on the lead. The game commits carry skip markers, so verify an actual run started.

## What changed since the visual review

Taking Cassius while Aulus remains a human player could change the camera on the next turn. The previous page then lost the entire Roma picture and all 32 Roma selection targets. The new test reproduced it before the fix. The view now stays aligned with the painted coordinate signs during transfers of control in this Practice arena only. Ordinary games and a failed Roma load use the ordinary camera. The lighting selector also uses the game's translated day and night strings.

The page at 6473fdcd has SHA-256 `3453ca647ce188d93da8bbc35b18a74c349b210c5dc0e1c4405883ab28e821f5`. Both Actions runs use the same page and assets at 8199a550. Only the timing script differs. No game rules, saves, fighter models, or extra art downloads since A34.

## Checks

- The strict build, syntax check, dry plan, and the direct Chromium run of troma471 passed. The test transfers control of each fighter, verifies the human turn, and checks all 32 spectator targets after each change.
- A separate Linux WebKit touch check at 390 × 844 @3 cancelled an early pick, entered Roma Night and selected a spectator by touch. The 1024 × 768 @2 German run showed Tag and Nacht, cancelled a pick, and held back the plate until timeout. The fallback retained the 32 game spectators, opening seed 793 and Aulus's turn even after the late response. No page errors in either run. These were simulated viewports.
- Packaging rehearsal passed on 6473fdcd with 11 fighter packs and 2,428 files totalling 286,881,155 bytes of art. Peak workspace was 322 MB against the helper's 360 MB requirement. The exercise interrupted an upload, repeated the build, removed a pack file, rolled back to b89cf5d2 and advanced again. The last two changes needed no pack uploads. All five Roma paths are present in the served-art list. The offline branch helper tests also passed.
- [Hosted regression selection](https://github.com/Dsoto1/arena/actions/runs/53024882662) and [Mac WebKit tests and probe](https://github.com/Dsoto1/arena/actions/runs/53024842118) are independent of the release branch. The Mac job's workflow definition is on wip/claude-shade. The checkout target is explicitly 8199a550.
- The same 24 selected Chromium tests passed locally and in the Actions test job over HTTP, with zero failures and zero retries on each. Coverage includes Practice, crowd, seat controls and rotation, zoom, panels, eight-class fighters, menu and board art, Match Week, weekly tasks, departments, Manager and the generated portrait range. A full release run remains with the lead.
- The macOS job log reports **three passed, zero failed**. Both troma471 and troma473 passed, along with the live timing probe. At 1920 × 990 with device pixel ratio 2, 32 fans were present in each case. All 40 hover probes per case hit a fan. The separate interaction test checked each seat's identity and section. The day and night plates stayed active through CPU play. No page errors.

## WebKit on a virtual Mac

[Machine readings](mac.json) · macOS 15.8.3 · 31 December 2026. Playwright WebKit on GitHub's virtual machine. No physical Safari results are implied.

| Scene | First entry | First zoom median | Repeat zoom median / p95 | Repeat over 50 ms | Pinch median | CPU play 1.4× | CPU play 1× |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Standard day | 3.06 s | 58 ms | 55 / 112 ms | 38 of 60 | 50 ms | 16.1 fps | 23.4 fps |
| Roma day | 3.49 s | 16 ms | 16 / 25 ms | 0 of 60 | 16 ms | 22.4 fps | 20.2 fps |
| Standard night | 4.42 s | 109 ms | 104 / 274 ms | 60 of 60 | 93 ms | 11.9 fps | 20.9 fps |
| Roma night | 3.55 s | 17 ms | 18 / 39 ms | 2 of 60 | 19 ms | 21.7 fps | 21.8 fps |

This is one session per variant. Entry is from selecting the fighter to the first painted turn over loopback HTTP, after selecting the arena. Standard is the same match on fallback art. The repeat is the second of two 60-step zoom sweeps between 1× and 2.6×. Pinch changes the scale on each frame. The probe uses the game's seat control to hand Aulus to the CPU with the panels visible, then measures eight seconds at each scale. Play figures are browser frame callbacks per second.

**Recommendation.** Take the opt-in Roma Practice update next. The zoom improvement is clear in this run. Whole-board CPU play still needs work, especially with the full panels visible. Day at 1× was a little slower than Standard. Ask Fable to compare the full interface with C17 on physical Safari before drawing conclusions about frame pacing. Keep that work independent of the arena pick.
