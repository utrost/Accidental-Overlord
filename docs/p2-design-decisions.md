# Local P2 gameplay decisions — 2026-11-18

This implementation preserves save-free Chapter 1/Hold 20 and direct mission selection and renderer-independent simulation. These are the scoped decisions for issues [#31](https://github.com/utrost/Accidental-Overlord/issues/31), [#32](https://github.com/utrost/Accidental-Overlord/issues/32), and [#33](https://github.com/utrost/Accidental-Overlord/issues/33).

## Completion and lesson evaluation

Box survival through the selected incident remains the completion requirement. Focused mission lessons are visible optional mastery goals, evaluated separately so a new player can survive, see what they missed, and retry. They do not create persistent unlocks or secretly change the winning condition. The prologue and Hold 20 display their required wave-survival goals.

| Incident | Optional mastery goal |
|---|---|
| Visible Wealth | Build Treasury and finish with at least the starting Loot reserve |
| Suspicious Floor | Trigger a trap and pay to rearm a fired trap |
| Municipal Rating | Build evidence and intercept an Inspector before it escapes; prevention before citation also counts |
| Door Aspirations | Build a legal Door and observe a capable opener |
| Known Nuisance | Combine Treasury, Lair, Door, and fired/rearmed traps |

Successful commands and actual simulation events update run-local progress. Rejected commands do not count. Endings state both the survival result and the lesson result. Balance recipes include an achievable mastery example and comparison controls, rather than treating Box survival as proof of every lesson.

## Bounded Rumor consequences

The first five incidents retain fixed teaching parties at every Rumor value. Known Nuisance's first two waves and Hold 20's first five waves also stay fixed.

After those introductions, effective Rumor includes the room pressure about to be paid at wave start. Below 40 the base party remains unchanged. At 40 there is one extra Fighter. At 80, when Inspector evidence is reachable, an Inspector replaces that extra Fighter. There is always at most one extra visitor; enormous Rumor cannot keep growing the party. The preview and actual scheduler resolve the same plan.

Counterplay is to defend escape routes, avoid unnecessary digging and exposed wealth, and prepare for the previewed visitor. Rumor is not a spendable currency and does not quietly reduce rewards or strengthen every enemy. Further pressure systems remain deferred.

## Authored layouts

Every declared playable layout key dispatches through `scenarioLayouts.ts`. The prologue map is unchanged. Treasury has a vault alcove; traps have a work alcove; inspection has an evidence neck; Doors have a pre-dug bypass; the finale has bait/habitat pockets; Hold 20 has its own maintenance pocket. These are deterministic authored maps, not random generation. Resources and tools still come from the selected mission contract. Each layout is newly allocated on reset, and every initial map has an ordinary route to the Box.

## Evidence limits

Automated browser checks establish behavior and layout, not fresh-player comprehension or physical-phone ergonomics. [Issue #34](https://github.com/utrost/Accidental-Overlord/issues/34) requires an actual person/device session. No automated result will be labeled as that evidence. Public and Alice uploads remain deferred under the user's local-only instruction.
