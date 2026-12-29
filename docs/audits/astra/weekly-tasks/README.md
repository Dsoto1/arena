# Weekly tasks · design review

A20-tasks · 29 December 2026 · [Brief](https://github.com/Dsoto1/arena/blob/wip/astra-oversight/docs/briefs/weekly-tasks.md) · [Notes for Claude on the beta and props](review.md)

One direction in four states. These are pictures with illustrative names and fixtures, using the game's painted presets, generated Council members, fonts and room paintings. The desktop study shows 1650 px of Manager content. The 390 px study follows the same parchment down the phone screen. The surrounding navigation and departments provide context. No new behavior has been implemented.

| Week | Desktop | Phone | What to check |
| --- | --- | --- | --- |
| Opening | [1650](desktop/opening.webp) | [390](phone/opening.webp) | Four bouts, one entry. The two training actions are visible. |
| Busy | [1650](desktop/busy.webp) | [390](phone/busy.webp) | Eight open tasks including two decisions. Cato is worn. Three fighters entered. |
| All done | [1650](desktop/ready.webp) | [390](phone/ready.webp) | No stale fighter pickers. The existing End the week action takes the focus. |
| Bye | [1650](desktop/bye.webp) | [390](phone/bye.webp) | No bout rows. Care, training and the next fixture remain visible. |

## Recommendation for the lead

1. Start with the four dated rows in place of the green lineup box and one action per advisor item. Keep the red Match Week shortcut. These two changes work on their own with the current task order and completion checks. Use the live bout sequence, cardinality and special day. Use the real name, shape, fatigue state, fees and availability of each existing action. Retain any required price or confirmation when renewing.
2. Keep entries separate from task progress. One entry clears the existing entry reminder (231), so the other three open slots are optional. The opening illustration counts three completed items and three remaining ones after separating the advisor's two jobs. Derive all totals from the current records after filtering. Preserve each item's actual dismissal and action eligibility.
3. If the owner approves the full treatment, put time-sensitive decisions first and move the other jobs under Worth doing. Keep Letters for information. Show the existing finish action when clear and a short explanation when something remains. Keep the existing way to end the week and all its warnings. No new blocking conditions.
4. Let the Manager page grow. Keep a single vertical scroll, allow button text to wrap and preserve touch targets. The designs were checked in Chromium at both widths with longer button labels. Check the actual translated UI and physical Safari after implementation.

![Opening week](desktop/opening.webp)
![Busy week](desktop/busy.webp)
![All done](desktop/ready.webp)
![Bye week](desktop/bye.webp)
