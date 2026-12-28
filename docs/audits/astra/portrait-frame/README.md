# Manager menus and portraits

28 December 2026 · Astra · Reviewed on `wip/astra-portrait-frame` · Base `9a5a4bb3a2` · No deployment

## Integration

The lead can take the following three commits independently. Rebuild on integration. The generated review page `48b0e9eb9d`, local handoff and baton stay on the topic branch. The three patches applied cleanly to a scratch copy of the lead’s `4ed805f2b4`. A required minified build passed there and again with the code from `1f50eea8bb`. Neither revision overlapped the 44 source, test and art paths. The combined release still needs the lead's checks.

| Queue item | Feature | Contents |
| --- | --- | --- |
| A14-frame | `2aa1901e282a234a4f278bb7df0baa33bf078922` | 301 and 294, tpaintworld461 |
| A14-pool | `9ab795ddaec45c9f1cf8eebe88685580c2d381bc` | 17 and 272, tv99q |
| A13-school | `8379f111b9a84e7cd2e37809295700da87b8dd21` | 351, tv104d, 36 WebP files in assets/ |

## Upgrade School

![Upgrade School with the eight building choices](school.png)

The 640 px popup and its inner list each had a height limit and vertical scrolling. At 1800 × 900 the baseline dialog exposed 624 of 1,240 px, while the list exposed 558 of 1,229 px. The new dialog fits the eight choices in two rows on a wide desktop. At 1366 × 768 its size is 1,311 × 653 in Chromium. Smaller screens keep a single scroll area and a fixed close control.

Every empty site, level I, II and III has a separate painting. The preview at each step matches the facility after the upgrade. The same stage art appears in Winter Works. The building times, eligibility checks, costs, effects and advisor groups are unchanged.

[Phone](school-phone.png) · [All level III](complete.png)

## Promote

![Four actions with their own art, prices and effects](promote.png)

The original scene thumbnails were shared with other screens. The new scenes show sharing bread, sponsoring the games, a herald in the Forum and a mural in progress. The price and effect stay visible without a hover. The close button has dedicated space even on small screens. The existing city map and campaign controls remain in place.

[Phone](promote-phone.png) · [Expanded campaign](campaign.png) · [Menu measurements](menus.json)

## Portraits

| Surface | Before | Updated |
| --- | --- | --- |
| Event briefing | [92 × 129 inside a 56 px circle](before-briefing.png) | [Whole face inside the same ring](after-briefing.png) |
| Match Week | [Portrait spread across schedule](before-week.png) | [Portrait beside the assigned fighter](after-week.png) |

The briefing used a negative offset and an oversized portrait. Match Week forced static positioning on a wrapper, so its absolute paint layer used the schedule as its containing block. The measured desktop canvas now occupies 18 × 18 CSS px inside the 20 px slot, down from 546 × 109. The schedule opens in both engines. Full, Light and Off briefing checks included the printed fighters and the class coin. No new portrait downloads, rerolled identities or changes to the shared painter.

[Match Week bounds](week.json)

## Generated Manager recruits

The original one-in-five roll could be overridden by age and city class rolls. Age-based class selection now respects the generated sex. Ordinary-market retries for Damnatio retain that choice. The existing Thysdrus specialty remains, and the random city pool accounts for it. An explicitly chosen Amazonia remains female. Existing rosters, manual choices and saved data are unchanged. Twenty percent is a long-run target. Cities, short lists and existing leagues can differ.

| Generated sample | Count per run | Baseline Chromium | New Chromium | New WebKit |
| --- | ---: | ---: | ---: | ---: |
| Ordinary | 30,000 | 25.78% | 19.91% | 19.78% |
| Rookie | 10,000 | 24.71% | 20.35% | 19.92% |
| Age 25 | 10,000 | 32.56% | 20.02% | 20.19% |
| Auction mix, half the rolls set to Damnatio | 10,000 | 23.15% | 19.99% | 20.53% |

[Sample counts](pool.json) come from the compiled game using genGlad with synthetic names and the test runner's seeds 272, 414, 17 and 18. The auction mix is a stress case. The first 500 of each sample also checked gLook. The sample measures incoming fighters. Career turnover and recruitment choices can affect the active roster.

## Packaging and verification

- 32 facility paintings total 817,722 bytes. The initial empty-school comparison uses 16 of them at 425,364 bytes. The four Promote paintings total 260,824 bytes. The full addition of 1,078,546 bytes sits outside the fighter packs. The generated site HTML grew by 6,162 bytes. These are file sizes, excluding network headers and decoding.
- Standalone review build via `tools/mkshare.py` produced a 70,381,022-byte HTML file. `tools/chkshare.py` checked all 16 scripts. The 36 decoded WebP payloads matched their source bytes. Rebuild with the combined release assets for the final size.
- Playwright over local HTTP, Chromium 156 and WebKit 26.5 on Linux. The seeded Manager run opens both menus at 1800 × 900, 1366 × 768, 1024 × 768, 390 × 844, 320 × 640 and 844 × 390. Level I, II and III captures use 1440 × 800. Both engines passed all 18 layout states with zero broken images, clipping or additional scrollbars. All 24 next-stage previews matched the completed stage.
- The construction check starts Barracks II with 2,000 coin, verifies the two-week project and 1,400 remaining, and checks the concurrent-project lock. Hiring the criers leaves 1,394. Chromium touch emulation at 390 × 844 and DPR 2 moved the list 340 px and the expanded campaign 487 px with zero shell movement. An additional wheel and Escape check covered portrait and landscape. Physical iPhone, iPad and Mac Safari remain unverified.
- Required minified build, smartreg dry plan and offline deploy-helper mock. All 14 distinct scoped tests passed across three runs with no retries. The full suite remains with the integration lead.

| Test group | Checks |
| --- | --- |
| Portraits | tpaintworld461, tv100bf, tv100l, tludus442 |
| Recruitment and related flows | tv99q, tv109a, tv105s, tpaintworld461, tv100bf, tv100l |
| School and Promote | tv104d, tv104f, tv100l2, tv102b, tv84p, tv109a, tworkflows457, tdepartments456 |

- No release command, changes to beta, production, board rules or save schema. The lead owns the combined run and beta update.
