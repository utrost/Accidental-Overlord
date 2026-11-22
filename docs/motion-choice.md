# Player-controlled motion

VIEW / F / INFO → VIEW offers REDUCE MOTION or ALLOW FULL MOTION. A browser without an explicit remembered override starts from the device's reduced-motion preference. VIEW's explicit choice is now remembered across reload, mission selection, reset and checkpoint restoration. READING / MOTION / AUDIO offers Follow device and RESET TO DEFAULTS. While following device, a changed device preference applies immediately; an explicit Full/Reduced override wins until changed/reset. It changes no run state, checkpoint fields, costs, timing or rules.

Reduced motion uses static poses and immediate movement, suppresses camera shake and replaces automatic following with one explicit focus action. Short static health/intent feedback remains. Choosing reduced motion immediately cancels existing follow/shake and refreshes actors at their current logical positions, removing old presentation tweens/effects. Choosing full motion permits ordinary animation without automatically enabling follow. Combat pause and viewing speed remain unchanged.

VIEW keeps Back visible while scrolling on short screens and supports Escape dismissal. Returning preserves the current combat pause and speed.

The entity renderer owns this bounded refresh and recreates existing actors/labels from the same run. Its motion controller receives the same choice as scene movement/camera presentation. It never executes a game command or advances simulation. Presentation effects can change intentionally while combat is paused; the domain and combat clock stay frozen.

`capture-motion-choice.py` stations a Rat through native controls and starts one legal partial raid. It checks full pose activity, immediate reduction, 50 native switches across five viewports, baseline reduced transforms, stable renderer ownership/texture/tween counts, and reset/mission/reload behavior. Run both initial device preferences against the clean artifact. Its one injected camera shake is an explicitly identified presentation diagnostic, not a gameplay fixture. Each pack completes zero raids and reports its one partial raid separately. The optional development flag is dirty discovery only.

Each pack also imports two retained legal current-content endings: 24 defenders from Split cellar and 17 mixed defenders from the 200-raid Restless policy. Ten switches per ending preserve its entire domain and bounded renderer counts. Those 18/200 raids are not replayed or added to completed-gameplay totals. The mixed ending includes all four defender roles.

The [player-flow contract](player-flow-improvements.md) owns the newer preference persistence and text-size surface. Older November 19/22 screenshots and reload observations retain their own source-specific page-only contracts; they do not describe the updated reload rule.
