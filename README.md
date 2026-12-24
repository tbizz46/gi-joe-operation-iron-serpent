# Terence Boyce’s G.I. Joe: Operation Iron Serpent

[Play the game](https://tbizz46.github.io/gi-joe-operation-iron-serpent/) · [Source on GitHub](https://github.com/tbizz46/gi-joe-operation-iron-serpent)

A fan-made game by **Terence Boyce** · **Codex assisted**.

[Play the new 12-mission edition](https://tbizz46.github.io/gi-joe-operation-iron-serpent/play/) on desktop. Use Q and Z for specials and Tab to switch vehicles. Mission 07B is Commander’s Foundry. The Unity edition has its own saves. Use the classic version below for touch controls and previous browser progress.

## Classic edition

Play the eleven-mission campaign [with one Joe](https://tbizz46.github.io/gi-joe-operation-iron-serpent/?mode=solo) or choose a squad of three from 28 operatives. Collect weapons and supplies, face Storm Shadow in the moonlit dojo, fly the Tomahawk and fight through Cobra-La to Serpentor’s Air Chariot.

## Run

`npm install`, `npm run dev` (port 3000), `npm run build`, `npm test`.

## Campaign

Gold radar marks indicate optional objectives. Walk over the intel, vault keys, cargo, spores or dojo seals. For equipment objectives, stay nearby for 1.2 seconds until the progress bar fills. Each awards 750 base points, reduces special cooldowns by five seconds and adds 30 rifle rounds per living Joe outside the dojo (up to 600). Complete all three for an extra mission star.

| Mission | Setting | Cobra encounter |
| --- | --- | --- |
| 01 | Jungle perimeter | Infantry and H.I.S.S. tanks |
| 02 | Cypress Blackwater swamp | Zartan: Chameleon Ambush; Firefly: Sabotage Mines |
| 02B | Moonlit Dojo | Storm Shadow and his ninjas. Swords, throwing stars, punches, kicks and smoke |
| 03 | Command center | Major Bludd and his mercenaries |
| 04 | Crimson Tower | Tomax: Crossfire Burst; Xamot: Flanking Assault |
| 05 | Desert arsenal | Destro: Rocket Barrage; Baroness: Sniper Lock |
| 06 | Frozen mountain citadel | Serpentor: Venom Fan |
| 07 | Jungle airfield | Cobra Commander: strafing Rattler cannon fire, wing missiles and afterburners |
| 08 | Armored pursuit | Cobra Stinger rocket jeeps and H.I.S.S. tanks |
| 09 | Cobra-La | Royal Guards, Pythona: Acid Claws / Spore Burst; Nemesis Enforcer: Wing Dive / Tentacle Lash |
| 10 | Cobra-La sky gate | Serpentor’s Air Chariot: Cannon Lock and Emperor’s Fury |

Campaign selection can start any mission. The selected roster persists in this browser. Squad selection before deployment starts the chosen mission anew. Infantry health, weapons and ammo carry between missions with a small rifle resupply. Failed aerial fights can be retried immediately without repeating the approach.

## Roster and specials

| Operative | Special | Effect |
| --- | --- | --- |
| Duke | Rally | Double damage for 8 seconds |
| Scarlett | Explosive Bolt | Fire a level bolt that explodes on impact |
| Snake Eyes | Blade Dash | Sword damage, forward dash and brief protection |
| Roadblock | Suppression | Wide gun burst and stun |
| Flint | Breach | Three timed charges in a line |
| Lady Jaye | Javelin | Pierce enemies in the firing lane |
| Gung-Ho | Shockwave | Nearby damage and stun |
| Beach Head | Ambush | Cloak squad and strike a nearby target |
| Shipwreck | Depth Charge | Three timed explosives |
| Stalker | Recon | Slow enemy fire and replenish rifle ammo |
| Doc | Field Medic | Restore up to 65 health and clear venom |
| Jinx | Whirlwind | Nearby damage, shot deflection and brief protection |
| Sergeant Slaughter | Hold the Line | Five seconds of protection and a three-second stun |
| Lt. Falcon | Cover fire | Shield the team for 3 seconds and replenish rifle ammo. |
| Chuckles | Missile toss | Throw a heavy missile down your lane. |
| Big Lob | Three pointer | Lob a grenade at the nearest enemy. |
| Tunnel Rat | Tunnel ambush | Disappear for 3 seconds and hit the closest foe. |
| Law & Order | Sic ’em | Send Order down your lane to tackle and stun the first enemy. |
| Quick Kick | Flying kick | Dash forward and strike a line of enemies. |
| Alpine | Grapple | Pull the nearest foot soldier close and stun them. |
| Bazooka | Double salvo | Launch two rockets. |
| Mercer | Defector | Clear incoming fire and strike enemies in front of you. |
| Taurus | Shockwave | Knock back and stun nearby enemies for 3 seconds. |
| Red Dog | Blitz | Charge into the fight with a 3-second shield. |
| Rock ’n Roll | Suppress | Resupply the squad and stun nearby enemies. |
| Lifeline | First aid | Restore up to 55 HP per teammate and grant a brief shield. |
| Iceberg | Whiteout | Slow enemy movement and fire for 8 seconds. |
| General Hawk | Air support | Strike around the nearest enemy. |

All 13 have independent cooldowns. New painted full-body run atlases preserve the reference run cadence. The original squad has dedicated action sheets; additional operatives use compact poses and whole-body somersaults. On-foot soldiers automatically face the nearest live enemy while strafing or retreating. The aircraft renders the actual selected crew.

## Guns and salvage

Defeated enemies leave visible pickups for 55 seconds. Any grounded squad member can collect by proximity. The currently controlled operative immediately equips the dropped weapon and receives its ammo, including salvage collected by a teammate; the HUD shows J to fire and B to switch. Rifle, heavy machine gun, rotary minigun and rocket launcher have different damage and fire rates. Rockets cause area damage. Ammo crates refill all types up to caps. If a heavy weapon runs dry, it falls back to the rifle when rifle ammo remains. No ammo is infinite on foot. Specials remain available when ammunition is exhausted.

## Controls

Move your mouse over the battlefield during play to steer the lead Joe, vehicle or helicopter. Point above or below your Joe to change lanes. Bring the pointer back to your Joe’s chest or outside the battlefield to stop. Press **G** or click **Mouse Move** to switch layouts. An explicit choice is saved in this browser. Arrow keys work with either layout. Press **Space** while steering to flip in that direction. Release movement for a vertical jump. On a controller, move the left stick and press A or Cross. On touch screens, hold a direction and tap Jump.

**Snake Eyes and Jinx** can use **F** for a sword slash and **V** for a throwing star in every mission on foot. Stars travel straight along your lane. Both ninjas also use these weapons as teammates. **J** and **K** still fire guns and grenades outside the dojo. Vehicles keep their own weapons.

In the Moonlit Dojo, everyone can use the sword and throwing stars. **J** or left-click punches and **K** or right-click kicks. The ninjas can use both weapons too. Dodge stars by ducking, rolling, jumping or changing lanes.

| Mouse movement enabled | Solo on foot | Squad |
| --- | --- | --- |
| W | Signature move, or smoke / kick in the dojo | Leader special |
| A | Rush roll | First teammate special |
| S | Second wind | Second teammate special |
| D | Combo | All ready squad specials |

The solo vehicle buttons show the corresponding driving and flight moves. Q, R, T and X remain available as shortcuts. The following table describes the keyboard movement layout.

| Key | Action |
| --- | --- |
| WASD / arrows | Move across firing lanes / drive / fly |
| J / hold left click | Fire equipped gun / aircraft cannon |
| F / V | Punch / kick · sword / throwing star for both ninjas and everyone in the dojo |
| H (hold) | Revive a nearby fallen teammate · 2 seconds |
| Space | Jump / directional flip / climb in flight |
| C (hold) | Duck / dive in flight |
| Shift / L | Roll / vehicle boost / aircraft flares |
| K / right click | Grenade / vehicle rockets / aircraft missile |
| E | Board the Tomahawk or board and exit ground vehicles |
| 1 / 2 / 3 | Switch operative on foot or when driving |
| Q / R / T | Squad specials, or signature move / Rush Roll / Second Wind in Solo |
| X | Solo combo on foot or Triple Salvo aboard a vehicle |
| B / scroll wheel | Cycle available guns |
| Z / middle click | Change facing target |
| P / Escape | Pause / resume |
| M / music button | Master mute |

Mobile players have a four-way touch pad and action buttons below the arena. Solo shows four special buttons with their remaining recharge times. Squad shows three character controls. Watch for warnings and move out of incoming fire.

### Controller

Press a button on a standard browser gamepad to connect. Use the left stick or D-pad to navigate, A to select, B to go back and Start to deploy or pause. Click the game once if the browser blocks audio. Disconnecting a controller pauses gameplay.

| Xbox / PlayStation | Action |
| --- | --- |
| Left stick | Move, drive or fly |
| RT / R2, RB / R1 | Fire, grenade or missile · punch, kick in the dojo |
| A / Cross, B / Circle | Jump, roll or boost |
| X / Square, Y / Triangle | Punch, kick · sword, throwing star for both ninjas and everyone in the dojo |
| LT / L2, LB / L1 | Duck, board or exit, or hold to revive |
| D-pad up, left, right, down | Q, R, T and Solo X specials |
| Left stick click, right stick click | Smoke, cycle guns |
| Right stick sideways | Change facing target |
| View / Share | Switch squad leader |

Shots still travel straight. Move into the enemy's lane to line up a hit.

## Soundtrack

Vehicle explosions use stereo positioning, impact sounds timed to individual pieces of debris and a fire loop that fades with burning wrecks. The game ships with the sound bank. To regenerate it, run `python tools/render_destruction.py` with NumPy and SciPy installed.

The G.I. Joe theme audio has not yet been supplied. **Soundtrack → Choose Theme Audio** accepts a user-supplied MP3, WAV, OGG or other browser-decodable file. It loops through all missions, uses the music slider, pauses with gameplay, and persists locally in IndexedDB. **Use Original Score** clears it. Invalid audio reports an error without replacing a working soundtrack. The existing original synthesized adaptive score remains the fallback; no theme recording or imitation is bundled.

## Verification and implementation

`npm test` covers movement, firing lanes, hitboxes, dodge windows, squad following, aircraft boarding, guns/missiles/flares, campaign progression, targeting, roster validity, finite ammo, salvage and every hero/boss special. Browser QA exercises selection, pickups, leader switching, specials, all missions, audio import/persistence, and desktop/mobile layout.

- `roster.js`, `arsenal.js`, `specials.js`: pure gameplay data and combat helpers.
- `campaign.js`: mission route and enemy placement.
- `expanded-art.js`: sprite extraction and character portraits.
- `music.js`, `theme-storage.js`: WebAudio score, imported soundtrack and browser persistence.
- `movement.js`, `combat-math.js`: ground physics and collisions.
- `air-combat.js`, `siege-art.js`: aerial encounter logic and vehicle rendering.
- `main.js`: game loop, scene drawing, UI and input integration.

New environment and character artwork matches the existing painted style. Visible salvage art reuses painted guns, missile and ammunition details from existing character/vehicle assets. The Tomahawk, Cobra Rattler and H.I.S.S. designs reference the toy franchise; Cobra Commander pilots the Rattler before the new Cobra-La campaign finale. References: [Tomahawk](https://www.3djoes.com/tomahawk.html), [H.I.S.S.](https://www.3djoes.com/cobra-hiss.html).

## Combat feedback and the Rattler dogfight

Rifle, heavy gun and rotary-gun rounds originate at the same nozzle positions used by the visible muzzle flashes. The launcher fires a separate rocket with exhaust, a slower travel speed and area damage, and has a visible launch tube/backblast. Painted comic effects provide impact starbursts, metallic sparks and explosion clouds with code-native impact lettering. Characters recoil and briefly flash when hit. Comic captions are throttled to keep fast gunfire readable. The Rattler replaces the earlier stationary mech: it strafes in both axes, aims its nose cannon and launches unguided wing missiles. Its hitbox follows the moving fuselage, with a smaller cockpit critical zone.

Actual damage triggers short character-dependent synthesized pain grunts through the existing sound mix. These are game sounds, not official actor recordings. They respect master mute and game pause, with a brief cooldown to prevent overlapping reactions. Theme audio is still awaiting the user's upload.

`combat-feedback.js` contains pure muzzle/projectile/recoil logic; `combat-fx.js` loads the painted effect sheet and draws flashes, exhaust and comic overlays. The launch-tube overlay and rocket silhouette are code-drawn; painted pickup/weapon details reuse existing production artwork.

## Cobra movement

All on-foot Cobra enemies now run, jump and perform airborne flips. Storm Shadow, Major Bludd, Destro, Baroness, Firefly, Zartan and Serpentor each have a complete eight-frame painted running atlas. Their movement profiles vary by speed, jump height, preferred firing distance and action cooldown. Cobra infantry also use the acrobatic cycle. Flip animation uses compact full-body poses and a somersault; existing dedicated action poses remain in use for Storm Shadow and Major Bludd. `enemy-motion.js` handles movement, landing, bounds and animation state. Special-attack telegraphs delay new jumps, and stunned airborne enemies still land normally. Vehicles retain their tank/aircraft behavior.

## Deployment loading regression

`npm run test:deployment` runs the browser regression suite (requires Playwright and Chromium). It delays separate run, action and vehicle assets, confirms the deploy button automatically unlocks when all dependencies finish, checks mobile selection/deployment and unavailable preference storage, and verifies a failed asset produces a working reload/retry action. The button now reports loading explicitly and listens to the actual asset promises instead of a portrait-only polling timer.

## GitHub Pages deployment

The `Deploy game to GitHub Pages` workflow tests and builds the game on each push to `main`, then publishes `dist` through GitHub Pages. Repository settings use **Pages → Build and deployment → GitHub Actions**. The source repository excludes dependencies, build outputs and local environment files.

The build sets `PAGES_BASE_PATH=/gi-joe-operation-iron-serpent/`; the shared asset helper and relative stylesheet URLs keep character art, effects and vehicles under the repository path. Local development uses `/` by default. To test the production build locally:

```sh
PAGES_BASE_PATH=/gi-joe-operation-iron-serpent/ npm run build
PAGES_BASE_PATH=/gi-joe-operation-iron-serpent/ npx vite preview
```

Theme files selected in Soundtrack stay in the individual browser's IndexedDB. No uploaded theme recording is stored in this repository or sent to GitHub.

## Story, vehicles, voices and credits

The main title and browser title read “Terence Boyce’s G.I. Joe: Operation Iron Serpent.” The title screen and footer identify it as a fan-made game and say “Codex assisted.” Each chapter opens with an illustrated cutscene: a fictional president issues mission orders, Cobra Commander and Serpentor plan their conquest, and Golobulus introduces Cobra-La. Next/Back and Enter/Space advance dialogue; Skip or Escape starts combat. The epilogue follows Serpentor’s defeat. Combat freezes during cutscenes.

Press **E**, tap **EXIT**, or press **LB / L1** while driving to dismount with all surviving Joes. They climb down the MOBAT, step out of the VAMP or A.W.E. Striker, or swing a leg back over the RAM. Vehicles stay parked with their remaining armor. Return to a squad vehicle and use the same control to board again. Near a fallen teammate, holding LB / L1 takes priority for revival.

At the motor pool, press E to board. The leader boards the VAMP, support one boards the MOBAT, and support two boards the RAM. Each has its own armor, speed and gun. The final sky-gate assault replaces the RAM with an A.W.E. Striker. All three fight, and each operative keeps their vehicle when switching control. J fires cannons, K fires rockets with a real reload, and Shift boosts. Character specials adapt to driving: Duke Rally Overdrive, Scarlett Burst Salvo, Snake Eyes EMP Dash, Roadblock Cannon Storm, Flint Breaching Salvo, Lady Jaye Armor Piercer, Gung-Ho Concussion Burst, Beach Head Stealth Drive, Shipwreck Depth Mines, Stalker Target Scan, Doc Field Repair and Jinx Missile Deflect. On-foot specials remain intact. Cobra fields H.I.S.S. tanks, Stinger rocket jeeps, Ferret ATVs and A.S.P. cannon pods.

Local synthesized voice clips call “YO JOE!”, “COOBRAAAA!” and “COOOBRAAA-LALALALALA!” at mission starts and enemy encounters. These clips are generated with eSpeak NG and chorus processing, and play even when the browser has no speech voices installed. Narration uses browser speech synthesis where available; readable dialogue always remains. Soundtrack has a voice toggle and a battle-cry test. Master mute stops voices as well as music/effects. No official actor recordings are bundled.

`npm run test:campaign` checks chapter dialogue navigation, title credits, three-person boarding, driving and gunfire, rockets, mounted specials, Cobra-La, a playable Air Chariot battle, local voice-clip playback, the Rattler-to-convoy transition, and mobile cutscene controls. It requires Playwright and Chromium, like the deployment browser suite. `npm test` also covers all twelve mounted specials, vehicle bounds, cannon nozzles, Cobra-La acrobatics and Serpentor’s telegraphed chariot attack. New art is loaded through the same deployment readiness gate as existing assets.

## 2D belt-scrolling combat

The ground campaign uses finite ambush waves entering from both screen edges. An ambush holds the camera within an arena while its troops approach from the left and right. Clear the active wave to get a GO arrow and continue scrolling toward the next encounter. Reserves remain part of the mission clear condition; there are no endless surprise spawns. Vehicles wait until the crew boards before starting their ambush. Bosses approach their arenas and only fire or start special attacks when near the visible screen.

Move up or down to line up shots. Characters stay the same size in every lane, including while jumping. The game draws the rear lanes first so characters can pass in front of one another.

Pythona and Nemesis Enforcer now have individual eight-frame painted full-body running sheets and use the same jump, flip, landing and hit animation path as the other villains. Pythona’s earlier cutout rig and Nemesis’s static hover override were removed. Their original character designs, claws, hair and wings remain.

`npm run test:belt-scroll` checks actual left/right entrances, inward movement, camera gating, near/far size changes, stable scale during jumping, multiple rendered run frames and flip poses for both Cobra-La bosses, and mobile play. It requires the local Vite dev server, Playwright and Chromium. Browser fixtures stay inside the test route and are not shipped as gameplay controls.

## Shared perspective and comic hit reactions

Joes and Cobra soldiers face left or right automatically. Z cycles which enemy the squad faces. Bullets, rockets, missiles, bolts and javelins continue horizontally at their launch height. Duck to fire low or jump to fire high. Grenades follow a fixed arc. Joes stand 180 game pixels tall with their feet farther apart, knees bent and shoulders forward. Moving between lanes keeps the same scale.

Pickups lie still on the floor with scaled art, glow and floor shadows. Their world coordinates remain fixed while actors move, and the floor scrolls at the same projected speed. Enemies defeated while entering leave their drops inside the reachable playfield. Collection requires getting within the item's actual lane and horizontal reach with feet grounded; standing in another depth plane cannot collect it. Player and enemy bullet hits cause a 0.38-second recoil and flash. Painted starbursts with outlined POW!, BAM! or WHAM! captions remain visible for 0.65 seconds, including after an enemy is defeated, and follow the target's depth.

`npm run test:perspective` checks the shared visual scale of soldiers, shots and pickups; straight shots for both teams and manual lane alignment; damage, recoil and POW effects on both enemy and player; pickup collection only after approaching the right lane; and mobile deployment. Requires the local Vite server, Playwright and Chromium. `tests/perspective-combat.test.js` checks projection, world-space collision, lane travel, pickup reach, occlusion order and hit feedback.

## Melee, reactions and flight depth

Outside the dojo, F punches and V kicks for non-ninjas, with dedicated mobile buttons. Holding either repeats the move; hits land once at the strike frame and require horizontal, lane and height reach. Allies fight nearby enemies automatically. Pythona and Nemesis Enforcer approach and alternate punches and kicks using their own painted four-frame sequences. Heroes keep their existing identities, with painted kick poses and animated unarmed punch rigs. Enemies continuously turn toward their live target while firing.

Actual damage plays a character-dependent grunt, with per-actor cooldowns. A defeated player cries out, falls, then fades over roughly two seconds before the retry screen appears. Defeated enemies also fall and fade, leaving stationary salvage. Vehicle defeats expose the pilot's fall; airborne defeats include a fading aircraft crash. All sounds respect master mute.

In the Tomahawk, W/S changes rear-to-front airspace and A/D moves horizontally. Space climbs and C dives independently of depth. Both aircraft, their crew, gunfire, missiles and effects use the same projection and lane-aware collision rules. The Rattler turns toward the Tomahawk and changes depth during its attack patterns.

`npm run test:brawl` checks target tracking, player and Cobra-La melee damage and animation, fixed pickup coordinates, grunts, death fall/fade and retry, aircraft depth and altitude, crash fade, and mobile controls. Source-only test fixtures are injected by Playwright and are not shipped. Unit tests cover strike timing, range, recovery, death sequencing and flight controls.

## Three-operative survival and expanded assaults

Every operative has separate health. Enemy bullets, melee, venom and area attacks can hurt the individual crew members. When the leader falls, control immediately passes to a living teammate while the fallen body completes its death animation. Switch buttons and specials for defeated operatives are disabled. Their defeated state persists across campaign chapters until a survivor revives them; retrying or starting a new mission restores the squad. The defeat screen appears only after all three have fallen. Each squad control shows its current health or DOWN status.

A destroyed ground vehicle defeats its pilot and passes control to a surviving mounted crew member. A lost Tomahawk crashes, then surviving crew eject near a replacement aircraft; it can depart with one or two survivors. The Rattler retains its damage. Boarding ignores defeated operatives.

The existing run-cycle legs are rendered separately from the shoulders and head. The painted upper body swivels toward the target's projected position while the legs continue running or strafing; muzzle and projectile origins follow that pose. Punches use painted anatomical shoulder, forearm and glove components with fixed-length two-bone motion, replacing the earlier flat strokes.

Mission forces now range from 9 final-assault threats to 24 infantry/armor threats. Finite four-enemy ambushes still alternate entry sides. Regular combat missions have five armored positions, including Ferrets and A.S.P. pods; the pursuit has 18 vehicles, Cobra-La has 18 Royal Guards and both guardians, and Serpentor has eight armored escorts. The final squad can drive the VAMP, MOBAT and A.W.E. Striker.

Pythona has 1,800 health and alternates a warned acid-claw rush with five organic poison-spore projectiles. Nemesis Enforcer has 2,600 health and alternates a genuine wing ascent/hover/blade dive with a close-range tentacle lash. His flight uses four painted states. Both shorten their warnings and recover faster below half health. They retain their melee attacks and do not fire conventional weapons. Attacks remain avoidable by changing lanes, jumping or rolling.

`npm run test:expansion` verifies three-character survival, individual damage, automatic handoff, defeated-character guards, campaign persistence, vehicle losses, survivor boarding, level aim, painted punches, biological specials, and mobile layout. Playwright injects fixtures only into the test route; production exposes read-only diagnostics. Unit tests also cover the larger finite wave rosters and boss attack timing.

## Revives and field health packs

Move near a fallen teammate's green rescue beacon in the same depth lane and hold **H** for two uninterrupted seconds. The teammate returns with **50 health**, becomes selectable again, and gets 1.5 seconds of hit protection. Moving, firing, melee, jumping, rolling, releasing H or taking a hit interrupts the rescue and resets its progress. The beacon stays after the body fades. Unresolved beacons move to reachable positions near the next chapter's entry. On mobile, the squad panel provides a hold-to-revive button and progress text. Reviving from a surviving convoy vehicle also restores the fallen pilot's vehicle with 100 armor. Crew lost in a Tomahawk crash can be rescued after the surviving crew lands. The game still ends when all three operatives are down.

Every third defeated enemy, and every defeated boss, leaves a painted **health pack** in addition to weapon/ammo salvage. Health packs remain fixed on the floor for 65 gameplay seconds and obey the shared depth and grounded pickup rules. A pack restores **35 health** to the actual wounded operative who reaches it, capped at 100. Fully healthy characters leave it for someone else; dead operatives cannot collect packs. A health pack heals the pilot, not vehicle armor.

`npm run test:medicine` verifies real revive input and cancellation, restored character switching, healing separately for all three operatives, full-health preservation, health caps, correct pickup depth, actual enemy health/salvage drops and native mobile touch holds. Unit tests also cover convoy rescues and beacon persistence. `DELAY_ASSET=health-pack.png npm run test:deployment` checks delayed medical-art loading along with mobile deployment and failed-art retry.

## Dodgeable Rattler fire

The Rattler flies its own route and holds altitude during the missile warning. The chevrons mark the incoming lane. Climb or dive to dodge. Both aircraft fire horizontally, so line up the Tomahawk before launching. Neither pilot can steer a shot after release. The same rules apply to the Rattler’s low pass over the airfield.

`npm run test:rattler` checks the actual flight controls against a frozen warning marker and verifies that live enemy bullet/missile velocities cannot change when the helicopter moves.

## Crimson Tower and rolling wheels

A tenth board links the command center to the desert arsenal. Crimson Tower has 28 infantry, two Stinger escorts and Tomax/Xamot, each with 2,835 health in Veteran squad mode. Tomax telegraphs a crossfire burst; Xamot jumps to the opposite flank before firing. The surviving twin attacks more frequently. New painted four-pose run atlases support their running, jumps and flips.

Crimson Guards (red uniforms, black helmet visors, silver shoulder braids) and Vipers (blue uniforms, red armor, silver faceplates) appear alongside regular blue Cobra troops throughout the Cobra infantry missions. They have stronger armor and faster gunfire. Cobra-La keeps its organic Royal Guards.

Painted wheel hubs and tank rollers spin with actual vehicle displacement, including reverse and depth movement. Parked and paused vehicles retain their wheel orientation. H.I.S.S. tread motion uses the same movement clock. The original vehicle bodies and wheel artwork are preserved.

`npm run test:crimson` checks direct mission selection, both twins’ special attacks, mixed uniforms, run animation samples, campaign advancement, wheel pixel changes, forward/reverse/parked/paused movement and mobile deployment.

## Connected bodies and seated vehicle crews

The sprite renderer supports bending a continuous textured mesh through the waist for custom poses. The feet retain their authored geometry. Retreat reverses the full-body run cadence; it never mirrors only the legs. Facing changes apply to the entire connected sprite. The small mesh cache stores native-resolution poses and preserves shared edges to prevent waist gaps.

All 28 operatives can drive and ride. The original 13 have dedicated crew paintings. The 15 new recruits use their cartoon poses cropped to each seat. VAMP and A.W.E. drivers sit behind the body panels, MOBAT commanders emerge through the turret hatch, and RAM riders lean toward the handlebars with bent knees and boots at footrests. Crew share the vehicle’s complete facing, depth and suspension transform. The Tomahawk also uses seated crew poses in its cabin. New crew artwork participates in the existing loading/retry gate.

The tiled floor moves at the same speed as grounded objects. High-quality image smoothing preserves the painted presentation.

`npm run test:graphics` checks a connected silhouette at both facings and multiple aim heights, actual movement/retreat, all twelve driver/rider assets, mounted convoy and Tomahawk rendering, and mobile boarding. `DELAY_ASSET=crew-drivers.png npm run test:deployment` verifies the new art cannot leave deployment stuck.

## Occupied vehicles, gun transports and hover propulsion

Usable parked Joe vehicles have visible support drivers until the selected operatives board. Open Cobra Stingers and Ferrets have seated drivers; A.S.P. guns have Viper operators. H.I.S.S. tanks and the Rattler retain their painted cockpit pilots. Destroyed wrecks are unoccupied.

Every moving A.S.P. is coupled to a driven Stinger through a visible tow bar, with its support jack raised. The pair shares movement, depth, facing, wheel displacement and health. Bullets and explosions can damage either the tractor or the gun; the gun never drives independently.

Serpentor’s Air Chariot has a rotating turbine, downward exhaust flames, drifting smoke and ground dust with scattered debris. Effects follow the craft’s lane depth and freeze when paused.

`npm run test:transport` verifies visible crew, both tow facings, real damage through the tractor, animated and paused hover effects, and mobile boarding. `DELAY_ASSET=vehicle-operators.png npm run test:deployment` and `DELAY_ASSET=hover-wash.png npm run test:deployment` cover delayed artwork loading.

## Cobra air raids and commander details

Outdoor patrols include piloted Cobra C.L.A.W. hang gliders. They fire level shots and swoop low enough for standing Joes to hit them. Jump and fire to catch them higher up.

Main ground villains have 80% more health, with a minimum of 1,400; Cobra Commander’s Rattler has 6,800 health. Every ground boss has three finite personal escorts who enter with the commander rather than being spent in earlier ambush waves. Zartan brings Buzzer, Ripper and Torch, each with a distinct Dreadnok outfit and animated running poses. Storm Shadow brings white ninjas, Destro brings black-and-gold Iron Grenadiers, Firefly brings grey saboteurs, the twins bring Crimson Guards, and Cobra-La leaders bring Royal Guards. Escorts remain part of the mission’s clear condition.

A punch moves through guard, wind-up, extension and recovery. The same whole pose mirrors when turning, keeping each fist connected to its authored shoulder. Kicks retain their existing artwork.

A separate six-shot-style **grenade launcher** can drop from infantry alongside existing weapons. Pick it up, use **J** to launch arcing explosive rounds, and **B** to cycle available weapons. It has its own ammunition, resupplied by ammo packs. **K** still throws a hand grenade. The grenade launcher and rocket launcher have separate shaded stocks/tubes, grips, sights and open muzzles; grenade launchers have a revolving drum. Grenade rounds have gravity and detonate on direct hits, landing or fuse expiry.

`npm run test:air-raid` checks all twelve punch poses, level shots in both directions, real glider fire and damage, Dreadnok deployment, launched-grenade ammo and damage, and mobile punch input. Unit tests cover finite escort activation, themed forces, boss endurance, altitude collisions and grenade trajectories. Delayed-art deployment checks include `cobra-gliders.png`, `cobra-details.png`, and all three `punch-*.png` sheets.

## Solo mode

Choose **Solo · 1 Joe**, select one operative and press **Deploy Solo**. The browser saves your choice separately from the three-person squad. A direct [Solo link](https://tbizz46.github.io/gi-joe-operation-iron-serpent/?mode=solo) opens that roster.

Regular patrols attack in groups of one or two. Commanders join after patrols clear, with staggered escorts. The dojo keeps its own reinforcement rules. Solo reduces enemy health and incoming damage. A fallen solo hero retries the mission.

| Key | On foot | VAMP | Tomahawk |
| --- | --- | --- | --- |
| Q | Signature ability, or smoke or kick in the dojo | Operative’s vehicle special | Automatic double-speed fire for 3 seconds |
| R | Rush Roll strikes and stuns | Ram | Air Screen clears enemy shots |
| T | Second Wind restores up to 45 HP | Repair up to 85 armor | Repair up to 60 hull points |
| X | Three- or four-hit combo | Triple Salvo | Triple Salvo |

Line up in the opponent’s lane before pressing **X**. The strikes carry you forward and the last hit stuns. Each hero has a different sequence. Duke opens with two punches and finishes with a kick. Jinx kicks, punches and kicks twice. The VAMP’s **J** cannon fires high and its **K** rockets travel low. Mission objectives shorten each ground cooldown by five seconds.

Run `npm run test:solo` with the development server active to test desktop and touch deployment, the combo, vehicle and aircraft powers, and the switch back to a squad.

## Unity web release

The /play/ directory runs the compiled WebGL edition. The dev and build scripts run tools/prepare-unity.mjs before Vite starts. That script verifies and joins the 2 MiB data and WebAssembly parts in web-release/. For future exports, replace the parts, loader, framework and checksums together. Leave gzip decompression fallback enabled for static hosting.
