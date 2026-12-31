# Changelog — Edge of Abyss

This is a retrospective summary from the conversation, not an independently audited release log.

## v0.71 · Matter campaign
- Integrated the interactive canyon, matched the empty ledge to the built siphon and compressed seven scene images to WebP.
- Made the reactor the second of eight producers. Kept the campaign economy, prestige curve and crewed expedition rules.
- Added tap and swipe selection, quick purchases, production-driven siphon branches, prestige lighting and motion controls. Kept a static fallback for devices without WebGL 2.
- Moved Hangar into Abyss and added a return control for ongoing expeditions.
- Started new campaigns on bare rock with enough funds for construction. Earlier saves remain in separate storage.

## Visual Lab 1.6 · Matter station
- Fixed the mass separator appearing alongside the magnetic intake. Added a regression test for each bank of the canyon.
- Rebuilt the canyon with eight selectable facilities including the reactor. Added independent visual upgrades at levels 25 and 100.
- Linked siphon branching to production and aligned the stream with the collector aperture.
- Added a milestone comparison view. Open `visual/station/` for the full complex or append `#zero`, `#outpost` or `#tiers` to start from bare rock, the first two facilities or the comparison view.
- Updated the offline build and station tests. The lab keeps its state in memory.

## Visual Lab 1.4 · Sequential construction
- Moved the fusion reactor next to the siphon and made it the second unlock. The outpost now contains this pair.
- Matched the survey control, navigation, Industry panel, picking and drawing to a single construction order.
- Added temporary retaining walls and overlapping construction layers. Tested all nine unlocks and locked controls.

## Visual Lab 1.3 · Construction study
- Added a neutral opening view and tap-away deselection. Removed nearest-building selection outside the traced outlines.
- Added a bare surface, a small outpost and a developed complex, with per-site levels, reset and milestone structures.
- Added shuttle flights, bridge traffic, blinking beacons and exhaust. The extraction stream starts with the siphon.
- Updated the fallback, offline packer and station interaction tests.

## Visual Lab 1.2 · Fixed Matter station
- Replaced the rotating terrace with a fixed industrial vista and a holographic selection overlay.
- Added direct silhouette selection, a charge line and local upgrade lighting. Kept swipe, list and keyboard navigation.
- Updated the offline HTML packer and fallback artwork. Added tests for all nine markers and their positions after selection.

## Visual Lab 1.1 · Matter station
- Added a rotating terrace with seven processors and a reactor around the fixed kinetic siphon.
- Added a minimal portrait interface with building selection, milestone charging, a station overview, a launch preview and mock research.
- Shared the renderer with Visual Lab 1.0. The prototype stays separate from campaign saves and the live game.

## Visual Lab 1.0 · separate preview
- Added the orange kinetic siphon, red radiation array and purple occult conduit with animated accretion, a live intensity control, pause, unobstructed view and rendering diagnostics.
- Added an offline packager and still previews for browsers without WebGL 2. The live campaign remains unchanged.

## v0.7 · Integrated preview
- Combined the eight-factory economy with crewed expeditions, equipment risk, exposure and variable crew reports in index.html.
- Added depth-based costs, industrial gate requirements, permanent refining research and a per-flight breakdown of recovered resources, launch fee and repair liability.
- Added isolated checkpoints at depths 3, 10, 21 and 36. The campaign imports industrial progress while keeping legacy saves separate.

## Unreleased · Expedition Lab 02
- Added varied crew reports based on resolved outcomes, including interrupted distress calls and surviving captains naming missing ships.
- Replaced combat with crewed exploration, protective equipment, environmental hazards, captain’s logs and rising exposure.
- Increased repair costs and required industrial progress, exotic matter and recovered discoveries for gate lanes.
- Added an independent depth-14 trial. Live gameplay and prior saves remain unchanged.

## Expedition Lab 01
- Added a standalone portrait text trial with automatic combat, route selection, scanning, extraction and permanent equipment loss.
- Linked party progression to a simplified mine and exotic research. Kept the live build and its saves unchanged.

## v0.62 — station upgrade feedback
- Direct upgrade particles to the purchased building and flash it on impact.
- Synchronise the building bar and pulse with a longer hold that accelerates at the finish.
- Differentiate the eight factory silhouettes and match their lights to the Industry cards.
- Preserve the v0.61 economy, save format and prestige ring.

## v0.61 — extended industry progression
- Adopted the 1,000-level trial with eight doubling milestones, revised factory unlocks, bulk purchases and 1.75× prestige.
- Removed station power costs and payback text. Centered the launch control and highlighted affordable purchases in orange.
- Preserved v0.4–v0.6 saves and added v0.6 migration and model parity checks. Run python tests/industry.py, python tests/smoke.py and node tests/pacing.js.
- The default first-week simulation reaches factory eight in about seven days. All 40 tested scenarios met the two-minute target for the 1% income threshold. Timing varies with player choices.

## v0.6 — Industry and feedback
- Integrated the eight-factory playtest, automatic power expansion, individual prestige and optional resource acceleration. Added a separate save with one-time conversion from v0.4 and v0.5.
- Added hold-to-upgrade charging, synthesized chimes, income sparks, milestone bursts, sound toggle and reduced-motion support. Added feedback for fabrication, recon, launch, research, equipment and recovered cargo.
- Anchored the scene, moved the launch button to the status line, and moved support upgrades to Fleet and Lab. Removed Industrial Breakthrough.
- Run `python tests/smoke.py` and `python tests/industry.py` in a checkout with Git history, Playwright and Chromium.

## v0.1
Initial self-contained HTML prototype with passive extraction/power, production queues, three elements, independent offence and defence, blind expeditions, reconnaissance, casualties and repairs, veterancy, randomized gear, research, procedural station growth, local saves and offline progression. Browser testing reported; native iPhone verification incomplete.

## v0.2
Textured blood-red abyss and modular station/ship visuals; industrial activity and fleet motion. Exponential economy, major production multipliers, grouped fleet management, automatic repairs, freight capacity, exotic matter and separate industrial/expedition loops. Mandatory expedition result acknowledgement. Early gameplay retained.

## v0.3
Base on rocky body; timed foundation/assembly; fixed vessel prices, no repairs, batch production; longer expeditions (35/55 seconds in initial balance); second loot overlay; higher attrition and individual-vessel strength advantage. Continuous threat scaling introduced but playtest found it ran away from production.

## v0.4
Eight fixed buildings, level cap 250 and individual prestige; bulk upgrades, every-25-level output milestones and every-50-level visual evolution. Cosmic background slowly rotates; removed emerging horror tendrils; construction indicators over buildings. Fixed encounter difficulty until refresh; routine/transient growth caps; concentrated elements. User confirmed economy felt much better and liked hauler vulnerability, but wanted stronger attrition. GitHub Pages deployment of v0.4 was manually uploaded. Two identical HTML files were seen in repository; index.html is canonical. Duplicate deletion attempt was rejected by GitHub with 403.

## v0.5 — GitHub Pages
Verified that Pages served the uploaded index.html from 5a36a96. This build adds the compact resource bar, Industry default, round expedition control and countdown, stronger attrition with defensive matchups and hauler vulnerability, per-class losses and more precise production multipliers.

The follow-up corrects the launch label for an empty selection and the accessible label during debrief. No balance or save format changes. Retained the v0.4 HTML as a compatibility fixture.

Chromium touch emulation passed at 320×568 and 390×844 for tab width checks. The regression suite also covers v0.4 offline construction and ship production, an active v0.4 expedition, reload during flight and loot, both acknowledgement paths, threat refresh and sample multiplier and casualty calculations. Run `python tests/smoke.py` from the repository root with Python Playwright and Chromium installed.

## Pre-v0.6 economy simulation
Added a standalone 90-day industrial simulator with adjustable visits, fleet budget, prestige and accelerated time projections. Game code and storage are unchanged.

### Economy preview update
Added the manual industry test in tools/playtest.html and applied introductory pricing to both tools. The five-visit simulation reaches factory eight in about 7 days with 20% spending reserved and 5 days 12 hours with all income reinvested. These figures supersede the earlier timing estimates. The manual test reinvests all income and uses instant orders.

### Faster introductory discount fade
The discount declines each level from 90% at level 2 to zero at level 25. With 1,551 of 1,575 power used, the next Quantum Forge upgrade at level 2 pays back in 4h 9m versus 8h 25m for the level 14 Matter Synthesizer. Five simulated visits per day reach factory eight in 7 days with 20% reserved or 5 days 16 hours with full reinvestment. The earlier estimate with full reinvestment is superseded.

### Factory unlock and milestone playtest
Replaced regular 25-level bonuses with milestones at 10, 25, 50, 100 and 250. Increased starting production and tier separation. Added simulated income share at unlock and updated manual milestone buttons, large number formatting and test save conversion. The five-visit model reaches factory eight at seven days with 20% reserved, or five days 16 hours with no reserve. First prestige with 20% reserved occurs after 11 days 16 hours.

## Experimental pacing comparison
Added tools/pacing.html and isolated manual trial prices. Five visits per day, a 20% reserve, a 1% minimum gain and the payback buyer produce 14 quiet visits out of 35 on both v0.6 and the 2× early upgrade trial. Applying 2× throughout the first cycle brings factory eight forward to about 12 hours. No changes to the game.

### Extended levels in the pacing simulator
Added shared experimental pricing in tools/levels.js and separate manual saves per level cap. The 1,000-level trial opens factory eight around day seven at five visits per day with a 20% reserve. The longest useful gap was 100 seconds for the default buyer. Run node tests/pacing.js to check milestone prices and 40 first-week scenarios at the 1% threshold.
