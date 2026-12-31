# Edge of Abyss — design specification

This document distills the project discussion through prototype v0.5 (December 29, 2026). It is a handoff, not a verbatim transcript. User-approved design direction takes precedence over provisional prototype parameters and assistant suggestions.

## v0.71 · Matter campaign

Start on the empty canyon with the siphon ledge visible. The opening grant equals the first build price (1,800). The launch gate opens after construction. The campaign uses a new save key, `edgeOfAbyss_proto_071`. No previous progress is imported. Checkpoints use independent keys.

All eight buildings produce resources. The reactor takes the second production slot and has no separate power meter. The order below supersedes the support role and level-one unlock rule of Visual Lab 1.6. Industrial prices, ship costs, refining, expedition rules and gate requirements follow the 0.7 formulas.

| Facility | Requires previous level | Depth price anchor |
|---|---:|---:|
| Kinetic siphon | — | 1 |
| Fusion reactor | 10 | 2 |
| Magnetic intake | 25 | 3 |
| Mass separator | 100 | 5 |
| Plasma refinery | 250 | 7 |
| Molecular forge | 500 | 10 |
| Compression plant | 600 | 15 |
| Atomic assembler | 750 | 21 |

Station art changes at 1, 25 and 100. After prestige the heavy installation remains lit. Siphon branches follow actual income on a logarithmic scale between depth price anchors, independent of playtest acceleration. The station uses the same purchases as the Industry list. Abyss includes the Hangar. Research includes flight reports, industry history and checkpoints.

## Visual Lab 1.6 · Matter station

The canyon holds eight facilities in total. Build the kinetic siphon, fusion reactor, magnetic intake, mass separator, plasma refinery, molecular forge, compression plant and atomic assembler in that order. The reactor supports seven producers. The singularity press is omitted from this study. Campaign production and saves remain unchanged.

The camera stays fixed. Construction reveals machinery on the basalt cliffs. At levels 1, 25 and 100 each facility uses a region of a matching full-scene render. Other levels still affect production. Higher output splits the single siphon stream into branches that converge at the collector. Start without a selection and tap empty terrain to clear the hologram.

## Visual Lab 1.4 · Sequential construction

Construction proceeds from the back of the ravine toward the viewer. The kinetic siphon comes first and the fusion reactor sits to its left. The remaining sites are the magnetic intake, mass separator, plasma refinery, molecular forge, compression plant, atomic assembler and singularity press, in that order. In this preview the first level opens the next site. The reactor retains its support role and the eight producers keep their rates.

Tap the next site in the footer to survey it, then build. The Industry panel shows prerequisites. The outpost preset isolates the first pair. The renderer places walls, machinery and upgrades in sequence so that foreground construction covers earlier foundations. Picking checks the frontmost built silhouette first.

## Visual Lab 1.3 · Building the Matter station

Start without a selection. Tapping a built silhouette shows the hologram. Tapping outside clears it, including over the black hole. Tapping the black hole again opens the launch preview. Swipes and the Industry list also reach empty sites. With no selection the footer switches between three independent sets of levels. All three share the lab's simulated balance and research. Settings can restore the current layout to its starting levels.

The default complex preserves the 1.2 composition. Open with #zero for bare rock or #outpost for a small working site. For this study the kinetic siphon must be built first. Level one places a structure and its foundation. Levels 10, 25, 50 and 100 add service decks, elevated walkways, vent stacks and relay dishes respectively. Later milestones add equipment density. With all facilities present the station gains continuous industrial walls, bridge traffic and the foreground observation deck.

A generated basalt vista underlies the incomplete districts. The renderer rebuilds its texture when construction changes. Moving traffic, warning lights and exhaust follow the motion setting. These are visual trials, separate from saved campaign progression.

## Visual Lab 1.2 · Fixed Matter station

The player looks across an industrial canyon toward the kinetic siphon. Eight production facilities including the siphon and one supporting reactor occupy permanent locations. Tap a structure or its marker to select it. Horizontal swipes and arrows move only the cyan outline and callout. Industry still offers a list. Milestones light the selected district without moving or enlarging the architecture.

The station uses a generated 1536 × 1024 background with traced silhouettes shared by the overlay and touch picking. WebGL animates the black hole, stream, furnace light and embers. The fallback uses a still from the same scene. The lab uses temporary values and leaves campaign saves alone. The rotating layout below describes the earlier experiment.

## Visual Lab 1.1 · visual/station/index.html

Matter-era station UI study. The centre stays fixed while the surrounding terrace rotates to bring the selected facility near the front. Amber tracks show material flow. The cyan distribution loop connects the fusion reactor. Its illustrative MW figure does not constrain production. A single resource ribbon sits above the scene, with a selector and two upgrade controls below. Tap machinery, swipe horizontally or use arrows. Swipe up or tap Industry for a complete list. The Abyss opens a departure preview, and Research demonstrates a session-only output multiplier.

Eight independent mock producers share the station. Their milestones add annexes, increase height and raise output. Aggregate production and the central level scale the siphon. No save access, real campaign costs or actual expedition outcomes. The graphics settings offer a clean view and pause. Browsers without WebGL 2 get a station still and selectable controls.

Run python visual/pack.py station.html --station for a portable build. Run python tests/station.py with a local visual/station/ URL and optional HTML file to verify both versions.

## Visual Lab 1.0 · visual/index.html

A standalone rendering experiment. It does not read or write game saves. Kinetic harvesting uses orange induction coils and orbital debris. The radiation era uses red light and a rotating collector array. In the occult era, violet threads emerge from the shadow and meet inside a moving armillary sphere. Keep the source, extraction path and receiver visible together.

Three.js r160 and WebGL 2 render the three-dimensional collectors, moving debris, spline ribbons and light over a fixed illustrated station deck. The GLSL sky approximates gravitational lensing for a fixed view. The slider varies stream strength, particle count, motion and light. The renderer adapts resolution, stops drawing while hidden and starts paused for reduced motion. Devices without WebGL 2 can switch between still captures.

Serve the repository over HTTP and open /visual/. Run python tests/visual.py against port 3000 or pass the URL as an argument. Build a single offline file with python visual/pack.py output.html.

## v0.7 · Integrated playtest

The main HTML uses the Lab 02 crewed expedition rules below. The same eight factories finance launches, hull repairs, ship construction, ranks and lane expansion. Production continues during an expedition. The roster and equipment are locked until return. Research spends recovered exotic matter on a permanent 1.5× production boost per step. Factory costs stay fixed. Exposure, new damage, cargo, equipment losses and captain logs persist through reloads.

Depth pricing uses the combined base production of the minimum factory levels needed to open each new tier. Factory 1–8 correspond to depths 1, 2, 3, 5, 7, 10, 15 and 21. Depth 36 uses two completed prestiges on the eighth factory as a price reference. Interpolate geometrically between anchors and extrapolate beyond the last. Prices are independent of the player's current rate, test speed and party power. A launch costs 12 seconds at the selected depth, a rank upgrade costs 40 seconds at the target rank, and repairs use current rank. Recovery can fund industry immediately upon extraction. A flight summary subtracts the fee and incremental repair liability from secured resources. It excludes passive income, gear and matter. Repairing remains a separate purchase.

| Lane | Survey and extract | Industrial milestone | Matter | Reference hours |
|---|---|---|---|---|
| 2 | 3 | Automated foundry | 12 | 2 |
| 3 | 10 | Matter synthesizer | 36 | 6 |
| 4 | 21 | Singularity harvester | 80 | 12 |
| 5 | 36 | All factories and two prestiges in total | 160 | 24 |

On the same origin, the default campaign copies industry, resources, exotic matter, sound and speed into edgeOfAbyss_proto_07. Old ships, equipment, orders and operations stay in the untouched original save. The new expedition roster starts fresh. Each ?trial=3, 10, 21 or 36 checkpoint has its own save at 60× with a matching industry and party. Switch in Lab / Log → Research → Playtest checkpoints.

Run python tests/integration.py for the shared economy, python tests/industry.py for controls and migration, node tests/returns.js for repeatable single-passage economics and node tests/pacing.js for unmodified factory pacing. The historical fleet smoke test uses v0.62.

## Expedition Lab 02 · tools/expedition.html

Each ship has a captain and crew. Their reports progress from instrument readings toward testimony and prayer. Crew and power are deferred as resources. No weapons or opponents appear in the trial. Compare two passages, optionally scan, then take environmental damage based on radiation, gravity and anomaly protection. Anomalies enter the hazard pool at depth 11. An active specialist adds 28 protection in its channel to companions. The Pathfinder adds a scan. The Ark carries extra cargo.

Generate transmissions after resolving hull and equipment damage. A surviving captain reports disabled companions. A wipe records a final transmission. Rotate written lines without replacement by situation and preserve both the line pools and recorded messages across reloads.

Complete three passages and extract to chart a depth. Returning early saves cargo. A disabled vessel permanently loses a random fitted item and all carrying capacity. Excess cargo must be dropped. A wipe forfeits everything in the hold and any uncharted discoveries. Exposure rises on each passage. Starting at 25% pressure increases, from 50% readings can be false, and finishing at 75% or more risks gear loss even on surviving ships. Reaching 100% disables every vessel. Return resets exposure.

Repairs cost 30, 120, 600, 1800 and 5400 seconds of reference production at 90, 75, 50, 25 and zero hull. Interpolate between these points using the vessel’s rank. One mine stands in for the full economy. A depth or rank corresponds to ten mine levels. Pressure rises 24% per depth and a rank offsets one step. Gate lanes require surveys at depths 3, 10, 21 and 36, mine levels 31, 101, 211 and 361, exotic matter and a lump sum worth 2, 6, 12 and 24 hours at the corresponding reference output.

The normal run and ?deep scenario have separate autosaves, independent of Lab 01 and the game. The latter starts at depth 14 with three ships and a guaranteed anomalous investigation on approach. All tuning is provisional. Run python tests/expedition.py from the repository root.

## v0.62 — station feedback

Each factory has a distinct roof silhouette and accent colour matching its Industry card. A 940 ms hold drives both the button fill and the bar above the target, with initial movement, resistance and a fast finish. Pulse the building during the hold. Cancel both indicators on early release without spending resources. After a successful purchase, send sparks from the control to the building and flash it on arrival. Reduced motion retains progress and text feedback without flight, pulsing or flash.

## v0.61 — current industry rules

The game uses the 1,000-level variant of the extended level trial below. Keep the embedded levelCurve function in index.html identical to tools/levels.js. Factory levels add 2% to that factory's production, compounded. Production doubles again at 10, 25, 50, 100, 250, 500, 750 and 1,000. Reaching level 1,000 with all factories open enables prestige. The next cycle starts at 1.75× the prior cycle's final output.

Factories two through eight become available when the preceding factory reaches 10, 25, 100, 250, 500, 600 and 750 respectively. The player pays the build price to open each one. The new tier starts at 2.5× the preceding tier's production at the required level. Prices exclude outpost power. The HUD no longer displays it. Expedition combat power remains separate.

Hold for the next milestone, build or prestige. Tap smaller batches when available. If a level contributes less than 1% of total output, the panel offers +5, +10 and +25 purchases that fall short of the next milestone. Orange shows affordability. The panel shows time to affordability without calculating payback for the player.

### Migration and verification
On the same origin v0.61 and v0.62 read the shared v0.61 save, then v0.6, then the original v0.4/v0.5 key. Older keys stay intact. Retain local levels, prestige counts and already open factories. Convert resources in proportion to the production rate to keep equivalent earning time. The simulator has its own saves and does not migrate to the game. The two-minute pacing objective is a simulation benchmark, not a timer or a guarantee. At extreme magnitudes the game stops offering purchases before offline income could overflow numeric storage.

## Prototype 06 — historical rules

The following rules supersede the historical facility and HUD notes below. Eight factories contribute independently, using the model in the final section. Buy one ordinary level with a tap. Hold for 680 ms to build, reach the next milestone or prestige. The price includes any required expansion of the single power station in blocks of 25. New purchases take effect when the hold finishes. Prestige begins at level 250 once the eighth factory exists. The shipyard and research array remain separately upgradeable in Fleet and Lab. Industrial Breakthrough is retired.

The resource speed selector multiplies conventional income only. It defaults to 1×. At 10×, 60× and 168× a single offline absence still earns at most eight simulated hours of resources. Payback is expressed in base production time. Fleet orders, encounters and expedition timers keep real time. The station stays visible while the lower panel scrolls. Sound is optional and new reward animations honor reduced motion.

### Save transition
- Read the local v0.6 key first. If absent, copy a v0.4 or v0.5 save from the original key, which remains intact. Factory test saves belong to the standalone preview.
- Credit paid construction once at conversion. Assign developed facilities to successive factories in mine, refinery, foundry, fusion, sensor, exotic, reactor and yard order. Skip empty facilities and starter-only reactor and yard. Preserve cumulative levels including prestige. Keep the existing yard, foundry fabrication bonus and scan progress for fleet support.
- Convert conventional resources using the ratio of new to old production to preserve seconds of income. The old Industrial Breakthrough factor counts in the prior rate only. Resume remaining offline time with the new economy. Keep inventory, ships, queues, expeditions and reports.

## Vision
A portrait-first, HTML-based incremental/idle game combining an industrial space outpost with blind, high-risk expeditions into a black hole. Eventually package for iOS and Android, but retain easy browser playtesting. The base is the stable, satisfying economy; the abyss is the uncertain strategic risk. There is no real-money wagering. The game begins as civilian exploration and gradually militarises as a consequence of the player's discoveries. Lovecraftian horror emerges through gameplay, visuals, sound and telemetry, with little or no exposition and no explicit depiction of the enemy or combat.

## Core loop
Automatically extract conventional resources and generate power; invest in permanent infrastructure; manually queue ship production; assemble an expedition fleet balancing elemental power and cargo capacity; optionally spend intelligence on reconnaissance; commit the fleet; wait for return; acknowledge the casualty/intelligence report and then a separate loot screen; reinvest exotic matter and equipment into industrial and fleet progression. Surviving ships become veterans; losses are permanent, while the base and technological knowledge survive. Expedition difficulty becomes the progression bottleneck and gives industrial expansion purpose.

## Economy and station
- Keep the conventional economy simple: resources and power. Asteroid mining, solar energy, fusion, and later high-sci-fi generation/extraction are thematic sources, not complex resource chains. Exotic matter is the basic abyss-exclusive material that motivates exploration, unlocks major technology and funds later construction. Intelligence is also a distinct resource; equipment is separate loot.
- Passive extraction and power generation continue offline. Ship production runs offline only while player-managed queues have work. Fleet production speed is a meaningful bottleneck. Do not automatically fill the queue or increase ship prices with player progress. Stronger ship classes have their own fixed prices.
- Eight fixed facility sites, each with up to 250 levels and individual prestige; progressively unlock facilities along the exponential idle-game curve. Later facilities require exotic matter. Use K, M, B, T, aa, ab, ac, etc. Bulk upgrades and major multipliers should keep the economy engaging throughout expeditions.
- Current eight facility concepts: Solar Array, Mining Facility, Refinery, Shipyard, Fusion Reactor, Research Array, Automated Foundry, Exotic Reactor. Current implementation and balance should be read from the source rather than assumed from this list.
- No spatial micro-management. Facilities appear immediately on their sites when construction starts; show local progress indicators, generic foundation/assembly phases, and actual construction times. Change the building appearance every 50 levels; prestige can visually transform it. Limit station footprint; procedural variations may be used within the fixed sites.
- Station sits on a rocky astronomical body's surface. Retain industrial activity, docking, drones, welding, and clear visual growth. Player liked v0.4 idle economy and visual construction; preserve as baseline.

## Fleet and elements
- Fleet composition is central. Three persistent color-coded elements: Force (amber), Agility (cyan), Field (violet). The prototype's rock-paper-scissors relation should be read from code. Neutral has no elemental advantage/disadvantage; not a fourth element. Offence and defence are separate; ships have innate characteristics that equipment can modify, including dual affiliations and neutral capabilities.
- Civilian origins: haulers, surveyors, research vessels; progressively unlock combat ship classes, larger platforms and exotic capabilities. Civilian freight remains economically relevant.
- Avoid individual ship administration; group ordinary vessels by class/configuration while preserving individual equipment and veterancy. Repair was removed in v0.3 at user's request. Loss of ships, fitted gear and accumulated experience must matter. Rare equipment is randomized, risk/difficulty-sensitive, and expendable; permanent research unlocks persist.
- Freight limits recovered exotic matter, with surviving cargo capacity relevant to payout. Haulers should be especially vulnerable, even in powerful fleets. Protective equipment/technology should become valuable later.

## Expedition generation and resolution
- Routine opportunities are always available; transient opportunities have expiry windows; anomalous ones will later be rarer and more dangerous. Early encounters are single-stage; no interventions after launch. Later transient/anomalous expeditions can have multiple encounters, accumulating attrition, with decisions between stages to extract or continue. Combat itself is never shown.
- Difficulty is fixed for the lifetime of each opportunity; refresh only after routine/transient completion or transient expiry. Do NOT continuously raise current encounter difficulty while the player is building a fleet. Difficulty should grow rapidly enough to create walls, but not outrun ship production so aggressively that investment becomes futile. Difficulty scaling should eventually follow economic orders of magnitude. v0.4 uses capped growth per refresh; tune based on playtest.
- Enemy composition should usually be heavily concentrated around one element (early illustrative 80–100%); balanced fleets should not dominate specialized counters. Intelligence/reconnaissance improves probability estimates and later can reveal encounter traits; environmental modifiers add uncertainty as the game evolves. Recovered telemetry is complete if any ships survive; total annihilation returns no telemetry. Dedicated recon vessels and stale intel are future possibilities.
- Fleet vs enemy effective power, elemental offence/defence, individual vessel strength, risk and environment determine outcome. Attrition must be severe even when winning, to discourage sending the entire fleet. Many weak vessels against a strong enemy incur much greater losses than one individually superior vessel at equal total power. Correct defensive countering mitigates casualties. Haulers are intentionally vulnerable. Prefer minimum effective deployment, but allow rewards for overpowering; risk should influence rarity and margin of victory quantity (provisional design).
- Expiry windows should create tradeoffs between launching now or waiting to build a better counter. Longer expedition durations allow meaningful concurrent industrial play. v0.3 nominal durations were 35s routine and 55s transient, subject to tuning.
- Expedition result overlay must be acknowledged; show deployed/lost/returned/new total per class, casualty %, power lost, lost veteran vessels and modules, and enemy telemetry if survivors. When any ships survive, a separate loot overlay must then be acknowledged. Total losses end at debrief. Surviving ships visually return; destroyed fleets do not. Preserve acceleration and return animation.

## Abyss and visual direction
- Blood-red, Interstellar-inspired black hole on a dark cosmic background with subtle rotation/parallax. User liked v0.4 black hole and fleet animation; retain them. Removed emerging Lovecraftian lines because they looked poor. Preserve subtle horror, not explicit monsters.
- The abyss should grow in size and increasingly unsettling character as extraction awakens it; narrative emerges through gameplay without exposition. Mechanical difficulty can scale at encounter refresh independently of visual awakening. Later consider counter-incursions destroying unspent base resources but not permanent facilities/technology, with defensive investment/reserves. Not an early-game requirement.
- Realistic textured 2D assets, common perspective/scale, stark red lighting, dark industrial surface, modular detail. Keep HTML/CSS/JavaScript and Canvas rendering for now. Full 3D not required.

## UI direction (v0.5)
- Industry is the first/default tab, followed by Fleet, Abyss, Research (proposed order). Scene and counters are visible across tabs.
- Replace large HUD cards with slim icon-based resource bar for conventional resources, power, intelligence, exotic matter.
- Persistent round control at bottom centre of scene: Prepare opens expedition selection and fleet composition; an empty selection shows Select / Vessels; configured/ready state pulses as Launch; click commits the fleet; ring around button becomes return countdown, with time displayed centrally; after return and the two overlays, reset to Prepare.
- Fix refinery/shipyard multiplier display precision: show actual calculated factor, not integer-rounded approximation. Current/next-level benefits may be useful.

## Technical guardrails
- Repo: https://github.com/chiquet/edge-of-abyss ; Pages: https://chiquet.github.io/edge-of-abyss/ . Public repository; avoid secrets. Current baseline uses self-contained index.html with embedded assets. Keep that architecture initially to minimize breakage. Split into modules/assets later if beneficial, while keeping static hosting and portrait mobile playability.
- Retain v0.4 save compatibility and migrate rather than reset future saves. Browser storage is origin-specific; Tiiny Host saves do not automatically transfer to GitHub Pages. Test migration, offline progression, queued construction/production, expedition timers and acknowledgement states. Do not claim iOS testing without actually running on iOS.
- Prefer minimal scoped edits; test JavaScript and mobile viewport, then review and commit. Use version history and changelog. Preserve the current good economic balance unless playtest evidence requires changes.

## Industrial simulation branch
The next economy targets approximately seven elapsed days to the eighth resource factory, plus a separate power station. Each factory adds production independently. Per-factory prestige provides longer-term expansion. Early playtests should use accelerated time.

Open tools/economy.html in a browser for a standalone 90-day model. Its price curves, power purchases, post-factory-eight prestige gate and time scales are experimental. The v0.5 rules are historical. No game saves are accessed.

In the five-visit scenario with 20% of production reserved for fleets, factories 7 and 8 open after approximately 2 and 7 days. First prestige occurs around day 10. At day 30 the first two factories supply about 47% of total income together. Three visits per day put factory 8 at 7 days 8 hours. One daily visit takes 22 days with the eight-hour offline cap. These are model results under a payback-based purchase strategy. They exclude exotic matter requirements and actual expedition outcomes.

### Introductory factory pricing (playtest)
Factories 2–8 retain their initial build price. The discount on standard upgrade prices declines linearly from 90% at level 2 to zero at level 25. Power expansion always costs full price. Only the first cycle receives this discount. Older factories keep their milestones and output. The first upgrades should favor the new factory, then let older factories compete as the discount fades.

### Factory unlocks and milestones
The new factory should lift total income immediately. It should usually provide most production while older milestones can still win on marginal payback. The experimental curve gives each factory 15 production units on construction and one per subsequent level. A unit produces 50 times as much as in the previous tier. Its starting cost per unit of output rises fourfold. Double that factory's output at levels 10, 25, 50, 100 and 250. The existing introductory discount still ends at 25. Prestige keeps completed cycles and starts a new set of milestones.

The five-visit, 20% reserve simulation gives the Harvester 56% of income on purchase, 80% at level 10 and 93% at 25. Near level 50 its share can exceed 97%. The manual preview converts old cash to equivalent seconds of income and retains the original test save separately.

## Pacing experiments
Open tools/pacing.html to compare v0.6 against a lower cost per output unit across tiers. The early-level trial changes the tier factor at level 2 and interpolates back to the standard factor geometrically by level 25. The full-cycle trial changes builds and upgrades through 250. Both leave prestige pricing and output unchanged. Trials have separate browser saves.

A useful purchase raises total production by at least the selected percentage. Measure the fraction of scheduled active time during which no such order is affordable separately from visits where none was bought. Neither measure directly predicts whether a person will stay engaged. The first visit lasts 30 minutes and subsequent visits last 10 minutes. The buyer delay approximates interaction time. The manual trial reinvests all production and supports time skips.

### Extended level trial
The target is at most two minutes between purchases adding at least 1% to total income during active visits. In tools/pacing.html select More levels. The default trial uses 1,000 levels, with alternatives of 500 and 2,500. The 500 and 2,500 caps remain simulator options only.

- Every level grows local production by 2%. Double again at 10, 25, 50, 100, 250, 500, 750, 1,000, 1,500, 2,000 and 2,500 through the selected cap.
- Factories 2–8 require levels 10, 25, 100, 250, 500, 600 and 750 of the preceding factory, bounded by the cap. A new factory costs 60 seconds of its predecessor's production at that gate and starts with 2.5 times that output.
- Prices grow from 10 to 55 seconds of the factory's own output. The trial excludes power. Extra batches appear when a single level contributes less than 1% of total income.
- After unlocking factory eight, prestige at the selected cap starts a new cycle at 1.75 times the previous cycle's final output.
- Both simulated buyers pause 5–25 seconds per order. Gaps include visit boundaries and exclude time away. The 14-day trial projection limits the scope of the experiment. Long-term production, older factory relevance and numeric range still need evaluation.
