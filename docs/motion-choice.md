# Player-controlled motion

VIEW / F / INFO → VIEW offers REDUCE MOTION or ALLOW FULL MOTION. A fresh page starts from the device's reduced-motion preference. The explicit choice lasts for the page, including mission selection, reset and checkpoint restoration; reloading uses the device preference again. It changes no run state, checkpoint fields, costs, timing or rules.

Reduced motion uses static poses and immediate movement, suppresses camera shake and replaces automatic following with one explicit focus action. Short static health/intent feedback remains. Choosing reduced motion immediately cancels existing follow/shake and refreshes actors at their current logical positions, removing old presentation tweens/effects. Choosing full motion permits ordinary animation without automatically enabling follow. Combat pause and viewing speed remain unchanged.

VIEW keeps Back visible while scrolling on short screens and supports Escape dismissal. Returning preserves the current combat pause and speed.

The entity renderer owns this bounded refresh and recreates existing actors/labels from the same run. Its motion controller receives the same choice as scene movement/camera presentation. It never executes a game command or advances simulation. Presentation effects can change intentionally while combat is paused; the domain and combat clock stay frozen.

`capture-motion-choice.py` stations a Rat through native controls and starts one legal partial raid. It checks full pose activity, immediate reduction, 50 native switches across five viewports, baseline reduced transforms, stable renderer ownership/texture/tween counts, and reset/mission/reload behavior. Run both initial device preferences against the clean artifact. Its one injected camera shake is an explicitly identified presentation diagnostic, not a gameplay fixture. Each pack completes zero raids and reports its one partial raid separately. The optional development flag is dirty discovery only.

Each pack also imports two retained legal v3 endings: 24 defenders from Split cellar and 17 mixed defenders from the 200-raid Restless policy. Ten switches per ending preserve its entire domain and bounded renderer counts. Those 18/200 raids are not replayed or added to completed-gameplay totals. The mixed ending includes all four defender roles.
