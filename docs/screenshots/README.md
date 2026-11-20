# Current screenshot gallery

Captured **2026-11-20** from the clean local production build at `http://127.0.0.1:5194/overlord/`, application source [`8568b4d08a8abca4dbb9fd51bf8545baf8cf0bd6`](https://github.com/utrost/Accidental-Overlord/commit/8568b4d08a8abca4dbb9fd51bf8545baf8cf0bd6), artifact `f2c427ec1889248fb60fcfa007ac9975b88e15449fbf1666f4ee5e9e5039fc2f`. The current documentation changes do not alter application source/assets. [Source-specific gameplay validation](../playtest-notes/2026-11-19-motion-choice.md), [documentation audit](../documentation-audit.md).

These are unedited Firefox 159.0 screenshots at exact emulated CSS viewports, not photos of a phone. No human/device, FPS, loading or touch-comfort claim is made. [Image manifest](2026-11-20/screenshots.json) records SHA-256, dimensions, bytes, original capture filename and evidence type for all **23** selected images.

## Selector and original missions

![Desktop selector with all six Chapter 1 missions, Hold 20, seeded survival and saved-run management](2026-11-20/selector-desktop.png)

Fresh-page desktop selector, 1440×900. All original missions remain directly selectable. The displayed 5–8/20–35 minute durations are product targets, not measured human session times.

![Known Nuisance map with two paid Rats, resource HUD, route guidance and desktop controls](2026-11-20/known-nuisance-desktop.png)

Known Nuisance, 1440×900, after two ordinary paid Rat placements and native Fit. This is the real starting map, with no injected resources or authored-layout changes.

| Compact and planning views | What the capture establishes |
|---|---|
| [Phone-size selector](2026-11-20/selector-phone.png) | Scrollable native selection at 390×844 |
| [Phone-size map](2026-11-20/known-nuisance-phone.png) | Find Box framing, structured HUD and shallow controls |
| [Planning board](2026-11-20/planning-desktop.png) | Actual next party, optional supplies and navigation |
| [Paused first-wave encounter](2026-11-20/combat-phone.png) | Native pause after 1.8 simulated seconds; an incomplete wave |
| [Live intruder roster](2026-11-20/roster-phone.png) | Portraits/HP in that same paused partial encounter |
| [VIEW and motion choice](2026-11-20/view-phone.png) | Immediate preference action and persistent Back |

## Optional survival and tactical tools

![Survival preparation after six raids, with Lair beds, fired traps, living defenders and role-filtered annotations](2026-11-20/survival-tactical-desktop.png)

Survival, 1440×900. This fresh capture **imports** the compatible preparation checkpoint after raid 6 from the retained legal `reclamation` recipe; those six raids were not replayed for this image. Tool interactions use native controls. The raw report identifies the checkpoint pack and producing revision.

![Maintenance card listing three fired traps, their full Material cost and a wounded defender](2026-11-20/maintenance-phone.png)

Maintenance, 390×844. The shown rearm quote is paid at confirmation; the image does not imply free trap resets or between-raid healing.

| View | What to look for |
|---|---|
| [Seed/contract setup, desktop](2026-11-20/survival-setup-desktop.png), [phone](2026-11-20/survival-setup-phone.png) | Explicit optional mode, reproducible seed and short contract choices |
| [Tactical map, phone](2026-11-20/survival-tactical-phone.png) | Fit overview and bounded annotations |
| [Role route filters](2026-11-20/tactical-filters-phone.png) | Announced intruder roles and clean-map option |
| [Live defender roster](2026-11-20/live-defenders-phone.png) | Current HP, intent and FIND actions on a legally derived run |
| [FIND focus on narrow desktop](2026-11-20/roster-narrow-desktop.png) | 700×720 focused map/keyboard-legend separation |
| [Battle report](2026-11-20/battle-report-desktop.png) | Bounded recent history and explanatory damage/support/economy data |
| [Combat time](2026-11-20/combat-time-phone.png) | 1×/2× controls; preparation remains at normal time |
| [Survival results](2026-11-20/survival-results-phone.png) | Scrolled results from a legal terminal checkpoint imported for result/navigation presentation, not twelve newly played raids |

## Role reference and availability

| Role or availability view | Scope |
|---|---|
| [Fungus Tender](2026-11-20/fungus-tender-390x844.png) | Stationary, finite, path-reachable healing; survival-only |
| [Angry Goose](2026-11-20/angry-goose-390x844.png) | Finite territorial slowing; survival-only |
| [Priest](2026-11-20/priest-390x844.png) | Party healing and interception counterplay; survival-only |
| [Mission 3 locks](2026-11-20/mission-locks-phone.png) | Reference does not recruit Goblins or unlock support tools |

These reference views show current effective rules and mission availability. They are separate from live occupant HP and the actual next party.

## Capture and reproduction

[Fresh-page/menu report](2026-11-20/current-report.json.gz): `scripts/capture-documentation.py`, ten captures, zero completed waves, one explicitly partial encounter, no domain fixtures. Paid Rat placements use native canvas input. Loop sleeping/stepping, camera centering for pointer setup, audio muting and exact iframe sizing are diagnostics. A fresh reload opens optional setup.

[Tactical report](2026-11-20/tactical-report.json.gz): `scripts/capture-tactical-controls.py --guide`, sixteen checks, 67 card/viewport cases and two complete 1×/2× comparison raids with matching full state/events/ticks. Imported preparation/terminal checkpoints are from the legal v3 pack named in the report. The full runner also performs an explicitly injected nine-role layout fixture; **none of that fixture's images is selected in this gallery**. Two additional partial combat probes are excluded from completed counts.

[Role-reference report](2026-11-20/roles-report.json.gz): `scripts/capture-guide-portraits.py`, thirteen native role/availability captures, zero purchases, domain fixtures or completed raids. Three are selected above. All runs recorded no runtime errors.

Only the two complete tactical comparison raids are new completed native evidence in this documentation pass. Earlier 116-wave/raid validation retains its own source-specific totals; imported checkpoints and incomplete waves are not added to those totals. The pass used the normal initial device-motion setting; earlier paired-motion proof remains in its dated record.

Run the commands against a retained clean production artifact as described in [local release testing](../local-release-testing.md). Write new captures into a new dated folder and update current links. Preserve earlier screenshots/reports at their original source revisions; do not replace an older proof image with a newer build while keeping its old caption.
