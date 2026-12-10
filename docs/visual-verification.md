# Squad survival and Cobra-La expansion verification

This is a targeted animation/gameplay update to the existing painted game, using the user's aiming sketch as the motion reference. The existing screen layout remains the visual specification. No new page design was introduced.

Production art/reference assets inspected with `view_image`:

- `public/assets/hero-kick.png` and `cobra-la-cast.png`: existing hero costumes and Cobra-La identities.
- `public/assets/arm-rig.png`: painted anatomical shoulder, forearm and glove components.
- `public/assets/nemesis-flight.png`: matching wing-beat, glide, dive and landing poses.
- `public/assets/assault-vehicles.png`: Ferret, A.S.P. and A.W.E. Striker cutouts.

Browser captures use Playwright Chromium at 1440 × 1100 and mobile 390 × 844, with the game canvas retaining its native 1440 × 800 resolution. Browser connector tools were unavailable; headless Playwright supplies actual UI interactions, assertions and screenshots. The source-only fixtures exercise difficult states without shipping mutable test controls.

## Fidelity ledger

| Comparison | Reference and rendered evidence | Result / repair |
| --- | --- | --- |
| Hero identity and painted anatomy | Existing hero-kick sheet, arm-rig sheet; `/workspace/joe-anatomical-punch.png` | Original costumes and painted torsos/legs retained. Replaced the flat stroke arm with fixed-length articulated painted muscles/sleeves, forearm and glove. |
| Target tracking and independent locomotion | User sketch; `/workspace/joe-aim-rear.png`, `joe-aim-front.png` | Upper-body articulation follows target depth, legs retain their run cadence and movement direction; shot/muzzle positions follow the same aim pose. |
| Wing and blade silhouette | Existing Cobra-La cast, new flight sheet; `/workspace/joe-nemesis-flight.png` | Purple body, maroon equipment, bat wings and ivory forearm blades preserved; authored airborne poses replace the standing airborne sprite. |
| Organic attack treatment | Biological FX sheet; `/workspace/joe-pythona-claws.png`, `joe-pythona-spores.png`, `joe-nemesis-tentacles.png` | Painted acid trails, spores and tentacles replace conventional-looking Cobra-La projectiles and ground explosives. |
| Squad health and death state | Existing lime/charcoal HUD; `/workspace/joe-survivor-handoff.png` | Individual HP / DOWN labels fit the existing squad rows. Downed controls dim and disable; fall/fade continues while the survivor remains playable. |
| Vehicle art and occupancy | Existing expansion-vehicles and new assault-vehicles sheets; `/workspace/joe-awe-striker.png` | New sprites share scale, shadows, facing and depth projection. Adjusted the A.W.E. Striker portrait slot down into its open passenger compartment. |
| Palette, typography and layout | Existing game screenshots; desktop and `/workspace/joe-squad-mobile.png` | Retained Barlow Condensed hierarchy, lime controls, dark panels, canvas framing and painted environments. No horizontal mobile overflow; health and touch actions remain legible. |

Above-the-fold copy audit: main title, fan-made credit, Codex credit and navigation remain intact. Intentional additions are operative HP/DOWN status, survivor-aware crew counts, new vehicle names, and biological attack warnings. Mission descriptions remain consistent with the playable chapter.

Intentional implementation choices: the aiming rig articulates painted 2D image regions rather than introducing 3D models. Game-state text, warning markers, projection, inverse kinematics and collision geometry are code-native; central new visual assets are painted image assets. No unresolved material visual mismatch was found in the inspected states.

## Functional checks

- Unit suite: 116 passing tests, including independent HP, leader changes, defeated-character guards, finite reinforcement rosters, biological attacks, wing-dive movement and survivor boarding.
- `test:expansion`: real ally bullet damage, first/second automatic handoffs, final third death, dead-character switching guard, persistence into the next mission, retry, land-vehicle loss, Tomahawk crash/reboarding with two crew, aiming both depth directions, painted melee, Cobra-La attacks and mobile controls.
- `test:brawl`: enemy facing while firing, punches/kicks, real damage and grunts, stationary loot, last-survivor fall/fade/retry, flight depth, crash effects and mobile actions.
- `test:campaign`: dialogue, credits, mission selection, boarding, driving, mounted abilities, Cobra-La, Serpentor, Rattler transition and mobile cutscenes.
- `test:perspective`: projectile travel between lanes, pickup proximity, POW reactions and mobile deployment.
- Production loading regression delays each animation/vehicle dependency and tests both mobile deployment and failed-art reload recovery.

The implementation was visually compared against the existing art direction and the user's supplied motion reference, with generated production assets and actual browser screenshots inspected directly. Functional behavior was verified independently from the visual comparison.

## Field medicine update

The painted pickup reference is `public/assets/health-pack.png`, inspected with `view_image` against `/workspace/joe-health-enemy-drop.png` and `/workspace/joe-health-pack-depth.png`. The revive state is captured in `/workspace/joe-revive-progress.png`, and mobile in `/workspace/joe-revive-mobile.png`. These use Playwright at the same desktop/mobile dimensions above; native CDP touch input verifies holding the mobile button.

Compared five details directly: the pouch's olive canvas and green medical patch; its readable silhouette and floor shadow; stable floor position and smaller rear-lane size; the existing charcoal/lime/cyan type and control styles; and revive progress/HP/DOWN labels on desktop and mobile. The pouch is painted production art; the beacon ring, percentage and status text are code-native gameplay feedback. Main title, credits and navigation copy are unchanged. Intentional additions are the H revive instruction, contextual hold button, rescue beacon labels and HEALTH +35 pickup label. The update faithfully preserves the existing painted art direction; no material visual mismatch remains in the inspected states.

The medicine browser suite checks health restoration independently for Duke, Scarlett and Snake Eyes, interrupted revival, revived selection, depth-correct collection, real enemy drops, and mobile holds. The squad expansion regression confirms that automatic handoffs, third-death defeat, mission persistence and survivor boarding continue working.
