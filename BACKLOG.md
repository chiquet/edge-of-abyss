# Backlog — Edge of Abyss

## v0.71
- [x] Use the original siphon ledge in the empty campaign scene.
- [x] Assign the reactor the second production slot and start a fresh campaign.
- [ ] Check the first construction, sustained frame rate and heat on iPhone Safari with motion enabled.
- [ ] Review whether new facility availability is clear while upgrading the previous facility.

## Visual Lab 1.6
- [ ] Check the distant forge tap target and mixed upgrade seams on a phone, especially the reactor before the refinery opens.
- [ ] Measure frame pacing, memory and heat with all siphon branches active on mobile hardware.
- [ ] Assess whether levels 10 and 50 need distinct artwork.

## Visual Lab 1.4
- [ ] Review how the retaining walls meet the terrain on a phone, especially before the magnetic intake and processing platforms are installed.
- [ ] Decide the campaign requirements for the next facility. The visual study opens it at level one.

## Visual Lab 1.3
- [ ] On a phone, compare the visibility of construction milestones with and without the hologram. Check if the relay dish and exhaust compete with the siphon.
- [ ] Refine the seams between partially constructed districts and terrain. Consider unique late-game architecture for each facility.
- [ ] Evaluate frame pacing and battery use with traffic and exhaust active before campaign integration.

## Visual Lab 1.2
- [ ] Playtest the fixed layout on a phone. Check whether adjacent districts are easy to select with a thumb and whether the hologram obscures the stream.
- [ ] Compare clean view with the full overlay for atmosphere and readability. Check sustained frame rate and heat.
- [ ] Once the layout is settled, explore visible milestone construction and the radiation and occult variants while keeping landmarks in place.

## Visual Lab 1.1
- [ ] Check device frame rate and selection accuracy on rear facilities. Compare the pull-up station overview with individual controls during rapid upgrades.
- [ ] Decide whether the terrace and central siphon read clearly enough for the radiation and occult variants before building them.

## Visual Lab 1.0
- [ ] Check motion, heat and readability on a real iPhone across all three phases. Test at low and high intensity before integrating with game production.
- [ ] Determine when extraction changes phase and how much of the portrait display the station needs alongside the economy controls.

## v0.7 playtest
- [ ] Compare the opportunity cost of refining versus saving exotic matter for another lane. Check repeat farming of shallow investigations.
- [ ] Test whether adding ships helps enough to justify the combined repair bill. Review sharp rank cost jumps near factory unlocks.
- [ ] Compare survey returns with the cost of the next factory upgrade, including after multiple prestiges. Test two prestiges on different factories against the fifth lane price.
- [ ] Decide how to recognise legacy fleet investment before a public release.

## Expedition trial
- [ ] Start with radiation alone, then introduce gravity, then occult phenomena. The first encounter with each new hazard should overwhelm existing defences and cause heavy losses or a catastrophic expedition. Introduce the corresponding specialist ship class in the aftermath.
- [ ] Consider crew and power as future resources. Keep crew narrative only during the trial.
- [ ] Tune repair costs, lane requirements and high-exposure equipment loss.
- [x] Map lane thresholds to factories 3, 6, 8 and multiple prestiges.
- [x] Tie crew transmissions to vessel losses, emergency recoveries and exposure.
- [ ] Add artefact-specific testimony and evaluate Tracery or RiTa if the narrative outgrows the offline line pools.
- [ ] Playtest the cost of losing a favourite module, empty loadouts, repair costs and the temptation to continue past a completed survey.
- [ ] Compare early and late party balance against the full eight-factory economy. Review route variety, equipment affixes, combat timing and idle farming before integration.
- [ ] Revisit the cute building silhouettes and lighting for a more industrial station.

## Station visuals
- [ ] Give prestige a more dramatic visual payoff in a later release. Keep the current ring for now.

## v0.61 playtest
- Check the two-minute pacing objective on an actual phone, especially around levels 500–750. Compare single and bulk buying.
- Monitor the relevance of earlier factories, large currency displays, later prestige cycles and encounter scaling. Check a migrated late-game save before considering further balance changes.

## v0.6 playtest feedback

- [ ] Keep the hold button animation, which feels good. Revisit the sound effects later.
- [ ] Let production per second fluctuate slightly, by a few percent.
- [ ] Give facilities increasingly ridiculous name prefixes as they level up. Consider random selection from level-specific lists.
- [x] Flash the facility in the station scene briefly for a single-level purchase. At levels 10, 25, 50, 100 and 250, pulse the facility and animate its upgrade bar.
- [x] Hide calculated payback time in the game so players can judge value intuitively.
- [x] Light up the +1 and milestone buttons in orange independently as soon as the player can afford each purchase.
- [ ] Keep meaningful actions available in the clicker economy as the waits between upgrades grow. Decide what players can do during those gaps.
- [x] Set the outpost power system aside for now. It currently adds no meaningful decision.
- [x] Center the round launch button both vertically and horizontally within the status ribbon.

## v0.5 playtest feedback

- [x] Keep the base and black hole visible across all tabs in portrait mode. Make only the lower panel scroll so players can reach all controls without moving the scene offscreen.
- [x] Move the round launch control down to the middle of the status line between “Fabricator idle” and the docked vessel count.
- [ ] Make the resource bar background slightly transparent while keeping the counters readable.
- [ ] Allow players to cancel queued fleet production.
- [x] Remove Industrial Breakthrough for now.
- [ ] Let players spend exotic matter in a full technology tree.
- [ ] Apply equipment by ship class. Managing hundreds of individual loadouts is impractical.
- [ ] Investigate transient difficulty scaling. The screenshot shows 128 vessels with 1.74K power against ~56 threat (about 31×). Check current fleet power when generating each new transient expedition. Keep its difficulty fixed once it appears.

## v0.6 verification
- Check hold duration, scrolling, chime levels and reduced motion on a physical phone. Assess frequent award effects during batch ship production.
- Check the existing encounter refresh caps under the new production magnitudes before considering fleet changes.
- Play through on a physical iPhone in Safari. Check safe areas, scrolling, touch targets, background/resume and portrait readability of the countdown and both overlays.
- Test a long-running player save at late-game magnitudes. Automated checks use isolated v0.4 saves.
- Keep GitHub Pages on main at the repository root. After each release compare the live HTML with the tested index.html.

## Next playtest / balancing
- Preserve engaging v0.4 idle economy while evaluating v0.5 attrition. Goal is to make smallest effective counter-fleet preferable to sending the entire fleet; make high-risk and overpowered runs reward differently without a dominant strategy.
- Verify raw multiplier values, clear resource icons and mobile screen-space improvements. Watch production bottleneck and refresh-based threat growth.
- Do not invent new requested features or change good visuals without reason.

## Later agreed directions (not all scheduled)
- Escalating civilian-to-military ship classes and equipment, rare randomized loot, permanent technology unlocks.
- Hauler survivability via armor, escort formations, elemental shielding, emergency extraction or cargo compression; exact options provisional, retain meaningful opportunity costs.
- Advanced recon, environmental modifiers and multi-stage transient/anomalous missions with attrition and early exit. Possible low-level expedition automation eventually; retain manual queue management.
- Increasingly uncanny abyss visual evolution and possible later counter-incursions destroying unspent resources while protecting permanent station progress.
- Long-term magnitude-safe numeric representation, scaling beyond temporary ship-count/fabrication limits, robust save migration/export, PWA/native packaging when browser loop is mature. Modularize code/assets as useful, not as prerequisite to next build.

## Economy simulation follow-up
- Compare the five-day gap between factories 7 and 8 with a later factory 7 unlock. Check the value of buying factory 8 itself.
- Compare modeled fleet spending against actual fixed-price replacement orders, shipyard throughput, construction delays and exotic matter availability.
- Test acceleration with human input timings. A uniform 60× projection compresses the first two purchases of new factories into 12 seconds.
- Check later prestige cycles and the impact of the eight-hour offline cap before selecting parameters. Plan save migration before replacing existing facilities.
- Playtest overlapping introductory discounts on factories 2–8 as prices return to standard by level 25. Check whether older milestones become appealing again.
- Check whether the newest factory dominates too strongly after level 25. Compare the wait from levels 50 to 100 with saving for the next factory, and inspect older milestone paybacks.
- Compare ways to spread useful purchases across a visit without shortening factory progression. Check days 3–7 with both buyer strategies in tools/pacing.html.
- Playtest the 1,000-level curve at 1×. Check repeated +1 purchases, dominance of later factories, bulk purchase options and older factories after prestige. Test beyond 14 days before adoption.
