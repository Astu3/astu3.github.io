# Helldiver Shift — working notes

A Red Rising–inspired fitness game for Adam's Meta Quest 3, played in the Quest browser (WebXR, three.js r170 from jsDelivr). Everything lives in `index.html`: the page (HTML/CSS) and one `<script type="module">` with the game. No build step.

**Spoilers:** Adam is reading *Red Rising* for the first time and finished book 1 on Dec 22, 2026. On Dec 30, 2026 Adam was at **chapter 39 of book 2** (*Golden Son*), maybe partway through it, so the game stops at the end of chapter 38. Never add story content, names, places or reveals from after that point, and don't hint at them. Ask how far Adam has read before adding anything new from the story. The page's reading bookmark (below) is the running record; a device that hasn't set one starts at book 1, chapter 44, the end of the book (`BOOKMARK_DEFAULT`).

## Run it

- Screen preview: the "Helldiver Shift" entry in `.claude/launch.json` serves this folder on port 3025 (`npx serve -p 3025 helldiver`). "Preview on this screen" plays with mouse/keyboard.
- Headset: WebXR needs https, so push to GitHub Pages and open `https://astu3.github.io/helldiver/` in the Quest browser.
- Test hooks in the URL: `?autopilot=1` (a bot plays the preview), `?timescale=N` (1–40, speeds up game time), `?preview=1` (short Act 2 plans in the headset), `?mr=1` (the screen preview draws the mixed reality effects against a plain stand-in room). `window.__hd` exposes state for automated checks; `__hd.frames(n, dt)` steps the game without the browser drawing frames (a hidden preview pane draws none).

## Acts and the reading bookmark

The plan is to add acts as Adam reads, not to plan the whole series up front (that would mean deciding the story from the books, which spoils them). Expect a new act whenever the story moves somewhere new, every handful of chapters, not one per book.

- **Registry:** `ACTS` in `index.html` (just above `newGame`) has one entry per act. The shared engine (headset, hands, physics, beat, board, results, history) only reaches an act through its hooks: `plan`, `setup`, `show`, `enter`, `calibrated`, `step`, `hud`, `done`, `finish`, `results`, `trigger`, `pose`, `autopilot`, plus the flags `hazards`, `beatGauntlets`, `copyRow`, `deskPreview`. The comment above `ACTS` documents each one. No other code checks which act is running.
- **Bookmark:** a Book / Chapter picker at the top of the page, saved in options (`helldiver.v1.options` → `bookmark`). Each act has `at: { book, ch }`, the furthest point in the books it draws on. An act past the bookmark is hidden completely: no section, no link, no title. The page only says how many more acts unlock. The small places count too: the weekly card, a duel two other players have open, and the preview's help line all check it. Act 1 is `{1, 1}`, Act 2 is `{1, 13}`, Act 3 is `{1, 17}`, Act 4 `{1, 25}`, Act 5 `{1, 31}`, Act 6 `{1, 34}`, Act 7 `{1, 36}`, Act 8 `{1, 44}`, Act 9 `{2, 12}`, Act 10 `{2, 22}`, Act 11 `{2, 27}`, Act 12 `{2, 29}`, Act 13 `{2, 35}`, Act 14 `{2, 38}`.
- **Storage for new acts:** `loadAct(n, empty)` / `saveAct(n, data)` use the key `helldiver.v1.act<n>`. Acts 1 and 2 keep their original keys.

### Adding an act

1. Ask Adam where the bookmark is. Since Dec 21, 2026, Adam prefers that Claude read a chapter summary up to the bookmark and pick the beats, rather than being asked what stuck. Use only chapters up to the bookmark, never mention anything past it, and set `at` to the furthest chapter used.
2. Pick a slot from the training map below.
3. Write its world builder (hidden by default, added to `playRoot`), its plan, and its hooks; add the `ACTS[n]` entry.
4. Add a page `<section>` with its start buttons: `enterXR('ar' | 'vr', n, kind)` and `enterDesk(n, kind)`.
5. Write an autopilot so `?autopilot=1` can play it, then run it at `?timescale=20` with no console errors.
6. Update these notes.

### Training map (no story in it)

Each act leans on one kind of training, so the week stays varied as acts pile up. When a new part of the book arrives, pair it with whichever open slot fits.

| Slot | Training | In use |
| --- | --- | --- |
| Intervals | punching on the beat, ducking, dodging, squats, shuffles, band pull-aparts | Act 1 |
| Strength benchmarks | push-ups, goblet squats, lunges, Marcy, swings, 2-week retests | Act 2 |
| Agility and footwork | quick steps, lateral moves, reaction cues inside the play square | Act 3 |
| Balance and coordination | single-leg holds, slow controlled reaches, mirrored sequences | Act 7 (planned) |
| Core | planks, standing anti-rotation, twists with the controllers | Act 9 |
| Endurance | long steady effort: marching, step-ups, low-intensity rounds | Act 4 (planned) |
| Mobility and recovery | stretching flows, breathing, long holds; the easy-day act | Act 6 (planned) |
| Power | fast, explosive upper-body throws and pushes (no jumping blind in the headset) | Act 5 (planned) |

### Act map across the series

Book 1's acts through chapter 36 come from a chapter-by-chapter summary read on Dec 21, 2026 (chapter-summaries.com). Adam asked for this instead of picking the moments. Act 8's come from the same site and ursummary.com, read on Dec 22, 2026, using only what both agree on. Later chapters and books stay training-only until Adam reads them. Act numbers are estimates.

Book 1 (finished; all eight acts are built):

| Act | Slot | Story source | Workout idea | Status |
| --- | --- | --- | --- | --- |
| 1 | Intervals | Lykos mine (ch. 1–6) | punches, ducks, dodges on the beat | built |
| 2 | Strength benchmarks | the Carving (ch. 10–13) | push-ups, goblet squats, lunges, Marcy, 2-week retests | built |
| 3 | Agility and reflexes | **The Testing** (ch. 14–17): the Aureate dances and the Polemides, the admissions battery (reflex, gravity, cold, heat trials), Fitchner's punch at the Draft | Polemides warm-up as a mirrored step sequence; reflex trials: lit cues in the square to step, slip and tap; a "high gravity" slow-squat round; a Fitchner slip-and-counter finisher | built |
| 4 | Endurance | **Our Dominion** (ch. 20–25): the dawn run through the highlands, the ambush in the grass, scouting, hunting, hauling supplies to the northern fort, the siege | long steady rounds: march and high knees through the territory, crouch-in-the-grass then spring, carry-and-stack rounds, a siege-wall hold | built |
| 5 | Power (and core) | **The House of Rage** (ch. 26–31): the night raid on Minerva, the Reaping Dance on horseback, Cassius's Kravat lessons, the duel with Pax in the burned clearing | explosive pushes and throws, controller "blade" twists (anti-rotation core), boss: Pax (break his hold, slip his axe, counter) | built |
| 6 | Mobility and recovery (easy day) | **The Northwoods** (ch. 34): the cave in early winter, slow recovery, hunting with a bow | slow breathing, stretching flows, bow draw-and-hold, quiet stalking steps | built |
| 7 | Balance and coordination | **A Second Test** (ch. 35–36): carving slingBlades in the keep at night, the balance trial on the tree-trunk ramp, lying buried in snow before dawn, rushing the Ceres walls | single-leg holds and a "trunk walk" heel-to-toe line, low snow-hide holds, a dawn wall-rush interval | built |
| 8 | Finale: a bit of everything | **War on Heaven** (ch. 37–44): the march south, the fall of Apollo's castle, the blizzard, then up to Olympus in gravBoots and Proctor Jupiter | sprint, strikes, a braced hold, cuts and a climb on the ground; then steps and squats through rings, shield reaches and pushes; boss: Jupiter (duck, shield, step, counter) | built |

Left out on purpose: the Passage (ch. 19), Titus's death (ch. 29), Lea (ch. 32) and Cassius's duel (ch. 33). These are killings and betrayals, not training moments. They can still color the HUD text and results in the acts around them. Act 8 leaves out chapter 41 the same way; Pax gets one kind line in its closing words.

Book 2, through chapter 38 (Acts 9–14, built Dec 30, 2026). Same game, so players, levels, the coach and the mix carry over. From chapter-summaries.com, chapters 1–38 (one source only).

| Act | Slot | Story source | Workout | Status |
| --- | --- | --- | --- | --- |
| 9 | Core | **The Razor** (ch. 3–12): the ambush in the Academy garden, Lorn's lessons, the duel on the gala rooftop | long diagonal whip cuts, blade holds against rotation, parries. Boss: Cassius | built |
| 10 | Intervals II | **Helldiver** (ch. 17–22): the storm and the lagoon, fired from the stork in a starShell, through the Vanguard's bridge | sprint, step and duck through walls of flak, pulseCannon punches, strikes, hold the bridge | built |
| 11 | Mobility and recovery (easy day) | **The Lower Decks** (ch. 23–27): the quiet after, the mess hall, the voyage to Europa | walk, 11 hip and shoulder holds, slow reaches for Sophocles's jelly beans, one-leg balance, breathing | built |
| 12 | Strength II | **Europa** (ch. 28–29): spikes planted through Lorn's forest, the ambush | lunge to plant each spike, a low still hold, spring, whip cuts. Boss: Aja (never beaten: she breaks off into the sea) | built |
| 13 | Power II | **Teatime** (ch. 34–35): hidden in the food transport, then the raid on the Invictus | two-hand door shoves, strikes, tearing locks apart, a sprint, then a long low hold on the thermal drill | built |
| 14 | Agility and endurance | **The Iron Rain** (ch. 36–38): the hangar, the launch, the landing on a snowy mountain, the northern valley | flak, flying through rings, step-and-sink landings, pulseCannons, strikes, a run | built |

Left out on purpose: the deaths of Leto, Quinn, Tactus and Harpy, the bomb plot, the hostage plans, Pliny, and the private talk in chapter 36. The rest of book 2 waits for Adam.

### How Acts 9–14 are built

- **Same drill kit as Acts 4–8** (`DRILL`, `DACT`, `dkPts`). New drills: `lash`, `parry`, `flak`, `cannon`, `beans`, `plant`, `door`, `locks`, `bore` (a `hold` with the drill in your hands), `bound`, and `foeDrill(key)`, which makes `cassius` and `aja` from the `FOE` table. New holds: `press`, `hips`, `crouch`.
- **The razor** (`bladeTick`, `KIT.blades`): trigger held = whip, let go = blade (`h.trig`; in the preview hold F). It shows in the drills in `BLADED` and the `press` hold. A parry is a hand or the blade on the light when the cut lands (`bladeAt`). In a combo a swing of the razor counts like a punch (`cutBy`), and it hits where it's drawn: the blade when it's a blade, the whip when it's a whip (`razorDist`). Keep the figures' lights out of reach of a resting blade.
- **Where a parry light goes** (`cutSpot`): never where a blade already is, or holding still would do the work.
- **The whip** (`lash`): the cut must come from a hand that was up at the gold light with the trigger held (`S.up`).
- **Flak:** three lanes, split halfway between them, and you're always in exactly one. The outer pillars reach past the edge of the square.
- **`reachTop()`:** nothing you reach for goes within 20 cm of the ceiling (2.45 m when none is scanned). `orbAt` does this for you; anything placed another way has to ask.
- **Duels:** attacks come from `FOE[key].pat`, one pattern per stage, repeating so they can be learned. Cassius feints from stage 2 (a cut turns into a cross). In stage 3 two saves in a row open the guard (Cassius only).
- **Worlds** (`W_MAKE[n]`, `bookWorld(n)`): built the first time the act starts, never at page load, and never in mixed reality. Each has one to three places; a phase picks one with `place`, and `placeTick` covers the change with mist (`VEIL`). Fog and light per place are in `LOOK`, footstep sounds in `FEET`, weather for mixed reality in `WEATHER`. One key light per place, or the headset stops to build shaders.
- `headlamp` dims to 3 while a door, the locks or a duelist is right in front of you, because it blinded at full power.
- **Where the lights go:** about 45° to the side at most, and never lower than two thirds of your height for a parry. A headset shows less to the side than a screen does, so check new ones through the emulator's eyes.
- **The door** stands `doorGap` in front of wherever you are when it rises (`S.hx`, `S.hz`). It hides whatever is behind it, so there the board hangs on the front of it (`boardAt`), at the same place to the eye, and it's already there when the door comes up.
- **First-use stalls** (`WARMQ`, `queuePictures`, `frameLoop`): three.js finishes a shader and sends a picture to the headset the first time it's drawn, which stopped Act 14 for a quarter of a second at its change of place. Now one of them is prepared per frame, right after an act starts. It helps every act.
- **A suit shutdown clears the air:** rings and walls of flak (`KIT.rings`, `KIT.flak`) are switched off, or they'd hit you as you stand back up.
- Aja is a woman: her opening is called "STRIKE NOW", not "HIT HIS CHEST".
- **When the coach stays quiet:** the last three seconds of a round belong to the count (`coach.msg`, `fault`; urgent lines and easy phases still speak). "Ten seconds" gives way when a new hold is about to be called. A target is only called when it's the first one or right out to the side. "Bend your knees" waits 0.4 s, or it nags people who are still on the way down. After a missed parry the next cut comes about a second later, so there's time to hear what went wrong.
- The bar in a wall of flak is hard to time by eye, so "Duck down!" is said 1.3 s before it arrives.

Books 2–7, about 3–5 acts each, rotating through the slots:

| Book | Acts | Rotation |
| --- | --- | --- |
| 2 | 9 on | Core, Intervals II, Mobility II (easy day), Strength II, Power II, Agility II (all built), then as Adam reads |
| 3 | after book 2 | Agility II, Endurance II, Mobility II (easy day), finale |
| 4 | then | Power II, Balance II, Core II, finale |
| 5 | then | Intervals III, Strength III, Mobility III, finale |
| 6 | then | Agility III, Endurance III, Balance III, finale |
| 7 | then | final rotation, series finale |

Rules:
- Every book ends with a boss act, a harder mixed shift in the Pit Queen style.
- II and III raise the difficulty of an earlier slot (new moves, tighter windows, longer rounds).
- No two acts in a row use the same slot.
- Every book has at least one easy-day act.

Headset rules for every act: stay inside the 6.5 × 6.5 ft square, no jumping, no movement that turns the player's back to the room for long, and a calibration first.

## Act 1 — Helldiver Shift (mixed reality or VR)

- Plan (`buildPlan`): calibrate 5 s → warm-up 0:30 → 9 rounds of 40 s work / 12 s vent (round 9 is the 60 s boss) → Laurel push 1:00 at 1.5× points → break the chains 2×10 (at most 35 s a set) → cool-down 0:45. 11:48 at most. Test run is about 4 min.
- Hazards: pitviper strikes (punch, hand speed ≥0.9 m/s within 0.17 m), gas band (head below 82% of standing eye height when it passes), cave-ins (be ≥0.18 m to the other side when the warning ends), drill the vein (both hands to the high ore, then the low ore).
- Every hazard's moment of truth is snapped to the 128 BPM beat grid (`snapEvent`).
- Boss, the Pit Queen (`spawnBoss`, `bossStep`): the last round of a full shift (60 s; theme `boss`). The test run ends with a 40 s version. HP is 12 full, 9 easy, 6 test. She's a giant pitviper (same tube body at `bossR` radius) rising out of the breach. Her loop: idle → telegraph → attack on the beat → dazed or recover.
  - Lunge: floor danger side. Dodge rule = cave-in (≥0.18 m to the other side).
  - Sweep: red line at 0.82H. Duck rule = gas.
  - Spit: below half HP, 3 venom globs. Punch rule = pitviper (≥0.9 m/s within 0.17 m).
  - A dodged or ducked attack dazes her for 2 s (2.4 easy): punch the crest (≥0.9 m/s within 0.26 m, 0.25 s per-hand cooldown, max 3 hits per daze).
  - At 0 HP: both hands to the high ore, then both onto the crest. She's handed to the ragdoll physics with her tail pinned in the breach.
  - If time runs out she retreats.
  - After a kill with >8 s left, the round continues as a `mixed` round (aftershocks).
  - Points: crest 8 + speed bonus, dodge/duck 10, venom 5+, kill 60 (30 if the finisher timed out) + 2 per second left.
  - Saved per shift: boss_defeated, boss_hits, boss_hp, boss_time_s, boss_dodges, boss_attacks, venom_punched, venom_total. Crest hits count toward peak punch speed, but not toward the average (which stays strikes-only).
  - The name "Pit Queen" is original, not from the book.
- Scoring: quota vs 8-week average of full shifts; =avg → 20 pts, +15% → 30. Easy shifts are capped at 70% of the average effort, meaning points before the streak bonus and penalties (Mickey's rule → 0 pts if over). Laurel rank = position among all full shifts.
- Room scan: in mixed reality the game requests `plane-detection`, picks the wall straight ahead (1.4–7 m), opens the breach on it, and warns if a wall or furniture is inside the 4.5 ft play square (`processPlanes`). Without a scan the breach sits 3 m ahead.
- Beat grading (`beatGrade`, `gradedHit`): a strike's `eventAt` is when the head reaches arm's length (0.5 m ahead), on the 128 BPM grid. Contact time minus that = offset. PERFECT is −130…+70 ms (×1.5 points, gold shockwave, chime), GOOD is −280…+180 ms (×1.2), otherwise plain points. The window leans early because you meet a snake on its way in. Venom globs now travel a whole number of beats so they land on one too; crest hits grade against the nearest beat. Gauntlet knuckles flash on every beat during Act 1. Tune `BEAT_WIN` after headset play. Saved: perfect_hits, good_hits, beat_offset_ms (average; negative = early); results show both.
- Ghost of your best shift (`bestGhost`, `ghostStep`): full shifts save `trace`, the running quota every 10 s. A full shift loads the best saved full shift with a trace and the HUD's right side shows `vs best +N` (teal) or `−N` (orange) at the same second, with a callout when the lead changes (30-point slack, at most once per 25 s). Saved: vs_best. Older records have no trace, so the ghost starts with the first full shift played after this change.

## Physics and graphics (cosmetic only: nothing here changes a score)

- Rigid bodies (`bodyPool`, `stepBodies`): cave-in rocks, chips, ore shards and broken chain links are pooled instanced meshes (one draw call per kind). They tumble, bounce, roll to a stop, collide with each other, can be swatted by your gauntlets, then sink into the floor.
- Cave-ins: the 7 rocks are held in the ceiling during the warning, then released.
- Pitvipers: one tapered tube body (`tubeGeo`/`writeTube`) that slithers. A hit hands the snake to `flingSnake`: the head takes the punch's speed and direction (`h.vel`, or `h.peakVel` if the hand has stopped), and the body follows on distance constraints, then bounces and flops on the floor.
- Chain (`chain`, `stepChain`): a 16-point rope pinned to the wrists during "break the chains". It glows as it pulls taut, snaps in the middle on each counted rep, and re-forges when your hands come back within 0.3 m.
- Gas: 46 rotating puffs (a patched `PointsMaterial`) that circle in place. Your hands push them aside, and a spring brings them back. They never sink below the duck line.
- Contact shadows (`shadows`): soft dark discs on the floor under snakes, rocks, ore, chain and hands. One instanced draw. They work in mixed reality too.
- Ore veins: crystal seams (`crystalSeams`) with a slow pulse, in the mine walls and the breach tunnel.
- Real-room collisions (`roomCols`, `groundAt`, `hitWalls`; mixed reality only): `processPlanes` also turns the scan into colliders. Tables and other flat tops (0.1–2.2 m high) catch rocks, shards, links and flung snakes, and shadows fall on them. Walls bounce them back. The breach hole in your wall is left open: anything that flies through it fades out. `__hd.fakeRoom()` builds a test room (table right, wall left, wall ahead) for the screen preview.
- Bodies fade out by shrinking (`fade`) instead of sinking, since they may rest on a tabletop.
- Quest tuning: framebuffer scale 1.15, fixed foveation 1. The game asks for 90 Hz when offered and drops to 72 Hz after two 2-second windows under 82 fps (`perf`, visible at `__hd.fx.perf`).
- Physics runs in equal sub-steps of at most 1/60 s (`stepFx`). Never let a step be a tiny remainder: position-based velocities divide by the step length, and a microsecond step once blew the chain up to NaN at 40× speed.

## Graphics (engine: three.js r170, kept on purpose)

Staying on three.js: another web engine runs on the same Quest GPU, and a native Quest app would mean a rewrite, sideloading and losing the web link. The look comes from art and lighting:

- Baked texture sets (`BAKE_LIB`, `BAKE_SRC`, `PBR`): tileable texture sets drawn by a shader on the GPU at load, then read back into DataTextures (so each material can clone them with its own repeat). Each set has color, normal map, and an ORM map (R ambient occlusion, G roughness, B metalness). Sets: rock, floor, timber, rust (rusty steel), armor (clean steel), concrete, scales (plus an emissive map for the glowing seams). Still no image files. `pbrMaps(set, rx, ry, normalK)` spreads a set onto a material.
- Reflections (`buildEnv`, `ENV`): a small prefiltered environment. In VR it's a warm mine (lamp strips, breach glow); in mixed reality it's a neutral room. `scene.environmentIntensity` is 0.4 in VR and 0.8 in MR.
- Mine (`buildMine`, `SHAFT`, `shaftK`): a sculpted shaft (noise-displaced, vertex-color crevice shading), a gravel floor that stays flat in the play square and banks into rubble at the walls, timber sets (posts, caps, knee braces, lagging boards), rails and ties, boulders and rubble (`boulderGeo`, flat-projected texture per face), the ore cart by the face, lamps with light cones (`lightCone`, `coneMat`), low haze, lamp flicker (in `ambient`).
- Breach (`buildPortal`): in VR the mine ends at a rock face blasted open around the hole, scorched with heat cracks (`TX.heat`). The tunnel is displaced too.
- Characters: a sculpted viper head (`viperHeadGeo`) with slit pupils, overlapping keeled scales, a single flared hood shell (`hoodGeo`), and rim light (`addRim`) on snakes and the Pit Queen. The Queen adds a crown of brow horns, rows of teeth, ember markings inside her hood, a venom glow in her throat when her jaw opens (`mat.mouthGlow`), and larger scales for her size. Gauntlets (`makeGauntlet`, `GA`): armored fist, finger plates, glowing knuckle bar, back plates (sigils on top), thumb, riveted cuff with a sleeve.
- Mixed reality: `mask` is an invisible copy of your wall around the hole (writes depth only), so the tunnel only shows through the hole from any angle. Quest 3 depth sensing (`depth-sensing`, gpu-optimized) lets real hands and furniture hide virtual things; `occlusionSetup` makes three's depth mesh write depth only. `punch` resets depth inside the hole so your real wall doesn't hide the tunnel. Turn occlusion off with `?occlusion=0`. Not yet seen on a real headset.
- Effects: sparks draw motion streaks (`streaks`, camera-facing ribbons along each spark's velocity). Gas puffs are shaded darker underneath and carry glowing motes.
- HUD board: a riveted steel frame and a warm under-glow behind the canvas. `roundedBox` clamps its radius to half the smallest side (a bigger radius pushed the frame's face in front of the text).
- Act 2: the carving hologram has fuller anatomy (shoulders, chest, forearms, shins, hands, feet) and a hologram shader (`mat.holo`: glowing edges, scanlines, a band sweeping up, flicker) with a projector beam. The hideout gained ceiling I-beams, wall pipes with clamps, oil drums, and light cones under its lamps and the surgical lamp.
- Frame-rate fallback ignores the first 6 s of a session (shader compile hitches) and needs three slow 2 s windows before dropping to 72 Hz.
- Budget seen in the IWER emulator: about 160 draw calls and 164k triangles, 90 Hz held. Page ready in about 0.65 s on a desktop GPU (the bake will take longer on the Quest).

## Mixed reality pass (`mrFx`, Act 1 in mixed reality only)

The mine breaking into your room. All cosmetic; VR and the plain screen preview are unchanged.
- **Wall cracks and soot.** `crackTex` bakes a crack map once (red = soot, green = cracks with a bright core inside a soft halo). `crackMat` draws it as a 5.4 m decal on the breach wall. Its output is premultiplied: soot and cracks lie over the wall, and glow is added on top. The decal is drawn 8 cm nearer than the wall, so Quest depth sensing's rough wall depth can't hide it. It is clipped to the scanned wall's edges, the floor and the ceiling (`fitWall`).
- **Crack growth.** The cracks spread from just past the rock ring at the start to their full 1.75 m reach as you finish rounds. `breakIn` restarts the spread, with a thud and sparks, when the room scan moves the breach onto your wall.
- **Heat.** It follows the phase (vent 0.5, work 0.85, boss 1.15). Each strike that comes out of the breach kicks it up (`kick`).
- **Floor glow.** The breach's light falls on your floor, brightest at the foot of the wall.
- **Embers and dust.** 64 embers drift out of the breach across the room and cool as they go. 90 dust motes hang in the air, lit more brightly near the breach.
- **Cave-ins through the ceiling.** The ceiling height comes from the room scan (`ceilY`, default 2.45 m). During the warning, the ceiling cracks and glows and sheds grit, and the rocks stay hidden above it. When they drop, a dust burst comes down and the rocks fall from just below the ceiling.
- **Blending.** Added light (`addLight`) leaves the frame's alpha alone, so it brightens your passthrough without darkening it.
- **Cost.** Render CPU is unchanged in the emulator (about 1.7 ms a frame). Headset GPU cost is unmeasured; the wall decal covers a lot of screen.
- **Emulator note.** IWER in AR with depth sensing hits a three.js error (`getDepthInformation` of null), because the emulator has no WebXR layers. This predates the pass; test AR in IWER with `?occlusion=0`.

## Act 2 — The Carving

- Baseline/retest (`testPlan`): max push-ups, plank hold, wall-sit, all counted from headset height. A retest that beats any number completes a Carving stage (max 4) and earns a sigil.
- Carving session (`carvingPlan`): 3 rounds of push-ups (50/60/70% of latest max by 2-week block), goblet squats (3-second lowering checked by head descent ≥2.4 s), reverse lunges, Marcy rows and press (confirmed by trigger or pinch), then a sigil check and the "unwrapping" (swings with the headset off).
- Rep thresholds (in `setStep`; what starts and ends a push-up changed on Dec 22, see "final pass" below): push-up down = 0.13 m below the 2-s rolling top, up = within 0.05 m of the top you went down from (`r.downTop`; a rolling top used to sink while you held the bottom and count a phantom rep). The max test ends 6 s after the last rep at the top, or 12 s if you're still down mid-grind; goblet 0.92H→0.74H; lunge 0.94H→0.84H; plank band 0.12–0.95 m (less below 1.6 m eye height, see `offFloor`); wall-sit band 0.45H–0.8H. H = calibrated standing eye height.
- Any set can be left out or skipped: see "Skipping sets" (Dec 30, 2026).
- Body hologram grows and turns gold with each stage; sigil glyphs (original designs) show on the back of the gauntlets.

## Act 3 — The Testing (book 1, ch. 14–17)

- World: `buildHall` (VR only), a ring of 12 marble pillars with gold capitals, gold floor rings, a dark dome and a bright oculus. The marble texture is drawn on a canvas (`MARBLE`). The act's own pieces (`A3`) show in mixed reality too: 6 lights (`orbs`), a 3×3 floor grid (`tiles`, 0.42 m apart × `spaceK`), and Fitchner as a hologram (`mat.holo`) with a gauntlet fist.
- Plan (`testingPlan`, about 9 min): calibrate → **The Polemides** 0:30 → two rounds of three trials (reflex 50 s, footwork 50 s, gravity 45 s), each after a 12 s "Proctor review" → **The Draft** 75 s → cool-down 60 s. The quick test (and the desk preview) runs about 3 min and isn't saved.
- **The Polemides** (`polStep`): 6 positions (high/mid/low on each side, as fractions of H; reach scales with `a3k` = H/1.65, 0.65–1). Watch a pattern light up (0.75 s per step), then touch the same lights in order: 12 cm for the right light, 7 cm for a wrong one, so brushing past doesn't fail you. 3.2 s per step. Patterns start at 3 and grow to 7 after each success, one shorter after a miss.
- **Reflex** (`reflexStep`): one light at a time from a 4×3 grid within reach. Gold lights must be touched before the ring closes (1.35 s in round I, 1.05 s in round II, × hazard speed × level). Red lights (12% in round I, 25% in round II) must be left alone. Reaction time is logged.
- **Footwork** (`footStep`): a tile lights up and you step your head over it (within 0.2 m) in 2.3 s / 1.9 s, then step back to the centre.
- **Gravity** (`gravStep`): slow squats. A rep is good when the descent from 0.93H to 0.8H takes at least 1.8 s. The "G" on the board climbs from 1.0 to 1.5 over the trial; that's only for show.
- **The Draft** (`draftStep`): Fitchner winds up for 0.85 s and tracks your head until 0.25 s before the jab. A slip is ≥0.17 m to the side or ≥0.15 m down by the time the fist arrives. After a slip, step in ≥0.2 m within 1.1 s to kick his shin (the front tile lights up). Punching his fist (>1.5 m/s within 0.15 m) counts as "punched back" and costs score: in the book, punching back would have sent Darrow home.
- Score (`a3Score`, out of 1,000): reflex 25% (hit rate × speed factor × red-light discipline), footwork 25%, the Draft 20%, gravity 15% (5 good reps per trial is full marks), the Polemides 15%. Draft pick = 1 + (1000 − score) / 7, capped at 140; top 100 is "on the Draft board".
- Level (`A3_SPEED`, 4 steps of trial windows 1 / 0.92 / 0.85 / 0.8): +1 after a full run with ≥85% on both reflex and footwork, −1 after a run under 60% on either.
- Saved in `helldiver.v1.act3` (`{ runs:[], lvl }`, last 60 runs). It counts toward the weekly plan as "The Testing" (not a hard day) and toward the Yellow streak.
- Desk preview: mouse touches the lights; A/D step left/right, W/S step front/back on the grid, S/Space squat; W steps in during the Draft. `?autopilot=1` plays it all.
- Tuning report keys: `orb` (reaction time, misses `near`/`far` with nearest hand distance), `tile`, `slip` (offset at impact), `slowSquat` (descent seconds).

## Acts 4–8 — the drill kit (book 1, ch. 20–44)

Acts 4–8 share one engine instead of each having its own code. A drill phase is `{ kind:'drill', drill, name, dur, ...params }`. `DRILL[drill]` has `init` (counters), `start`, `step`, `hud`, `auto` (the test bot), `rows` (result rows) and optionally `finish`. Each drill adds earned / possible points (`dkPts`) under `ph.key || ph.drill`. An act's score out of 1,000 is the average of its drills' percentages (`dkScore`; weights per act in `DACT[n].w`, default equal). `DACT[n]` holds the act's plan, world, words, result cells and page KPIs; `drillAct(n)` turns it into an `ACTS` entry. `dkPlan` adds the calibration, rests between drills (with "Next: …") and the cool-down. The kit (`KIT`: 4 lights, a 3×3 floor grid, crate and stack, Pax and his axe, bow and deer, trunk line) shows in mixed reality too; the worlds `W4`, `W5`, `W6` are VR only. Saved per act in `helldiver.v1.act<n>` (`{ runs:[] }`, last 60).

Drills:
- `pump`: run or march in place; counts arm swings (a hand rising then dropping ≥9 cm relative to the head). Cadence over the last 5 s must stay above `ph.lo` per minute (75% of it earns half). Each swing is logged as 0.8 m of distance.
- `ambush`: drop below 0.8H, wait 2–5 s without rising above 0.87H ("spotted"), then on the flash rise above 0.86H and touch the light within 1.5 s. Not getting down within 7 s counts as a miss.
- `carry`: a crate low on one side (0.3H); hold both hands on it 0.25 s to lift, carry it across and set it on the stack on the other side (base 0.45H, +0.27 m per crate, up to 4 high but never more than about 15 cm above eye level). Slower than par earns half. Hands more than 0.65 m apart drops it.
- `hold`: poses from `ph.poses`, one every `ph.each` s. A pose can ask for a head band (fraction of H), hands on lights (17 cm) and stillness (smoothed head speed under `still` m/s). Time in the pose after the first 1.5 s counts. `rams` adds gate hits every 5–7 s.
- `strike`: punch lights at chest and face height; a hit at ≥2.6 m/s (× reach scale) is full credit, a soft touch 30%.
- `chop`: the Reaping Dance; a hand to the high light, then touch the low light on the other side at >1.8 m/s within 1.5 s.
- `twist`: hands within 25 cm of each other, their midpoint to the left light, then the right. Points at the end: turns against `dur / 1.8` (`dur / 3` easy).
- `pax`: the boss. Attacks every 0.9–1.7 s after a 0.9 s tell: axe sweep at head height (duck under 0.86H as it passes), overhead chop (be ≥18 cm to the side when it lands; he aims until 0.25 s before), grab (both hands forward at >1.6 m/s). A save starts a combo (see "Boss combos"). At no health he yields, which ends the round early. Each attack is worth 3 points: 1 for the save, 2 shared over the combo.
- `breathe`: in 4 s (arms above shoulder height in the second half), out 6 s (arms down below chest).
- `bow`: a deer at ±9–34° and 4.5 m. Front hand ≥0.42 m from the head and within 15° of the deer, back hand within 27 cm of the head; held steady (front hand under 0.35 m/s) for 2.5 s, it looses. 9 s or the deer bolts.
- `stalk`: creep to the lit tile and back with your head below 0.92H; smoothed head speed over 0.6 m/s snaps a twig.
- `line`: the tree-trunk walk, 1.1 m (× `spaceK`) from behind the centre forward, then backward. Head more than 15 cm off the line ends the crossing; a crossing faster than 2.5 s gets 40%.
- `climb`: touch the high hold (H + 0.28), then pull that hand down 30 cm below your eyes; alternate sides. Points at the end against `dur / 1.6`.

Acts:
- **Act 4, Our Dominion** (endurance, about 12 min, hard day): dawn march, then two legs of run the highlands (1:40 above 130 swings/min), an ambush in the grass (0:45) and hauling supplies (1:00), then hold the wall twice (sit at 0.68–0.9H, hands on the shield lights, rams on the gate). World: highlands at dawn, instanced grass, hills, a fort on the skyline.
- **Act 5, The House of Rage** (power and core, about 12 min, hard day): Kravat warm-up, three rounds of the night raid (strikes), the Reaping Dance and blade turns, then Pax (1:40). World: a burned clearing at night with embers and a moon.
- **Act 6, The Northwoods** (easy day, about 10 min): one breath (12 s), an 11-pose stretch flow (15 s each), the hunt with the bow, quiet stalking steps, one more breath. World: winter pines, falling snow, a campfire.
- **Act 7, A Second Test** (balance, about 12 min): walk the keep, then twice: one-leg balance (30 s each foot, arms out on the lights, still), the trunk walk, buried in snow (head at 0.3–0.74H and still), rush the walls (sprint above 180 swings/min) and climb. World: the Northwoods before dawn with the castle walls and torches on the skyline.
- The weekly plan knows them as Dominion and Rage (hard days), Northwoods and Second Test. All count toward the Yellow streak. The plan editor only lists kinds whose act is unlocked, so no title past the bookmark shows there.
- Every quick try runs about 3 minutes.
- The desk preview plays the quick plan. `?autopilot=1` plays every drill; run checks at timescale 1, because faster steps let the bot's hands skip past lights.

### Graphics of Acts 4–7 (Dec 21, 2026)
- Sky: `skyDome` is a gradient shader on a 55 m sphere with a sun or moon, halo and optional stars. The camera's far plane is 60 m, so all scenery stays inside 55 m. Each act's fog colour matches its sky's horizon, and `hemiCol` tints the hemisphere light; `showAct` restores Act 1's colours (`HEMI0`).
- Ground: `terrain` displaces a 104 m plane, flat inside 5 m and rising into hills (`hills`, `N3.fbm`) beyond it. Ground textures are painted at load (meadow, ash with dim ember cracks, snow with sparkle).
- Plants and props are instanced (`instances`), so each kind is one draw call: 7,000 grass tufts swaying on a shared `WIND` uniform (`mat.grass` onBeforeCompile), rocks, charred trunks, and pines (`PINE`: merged tiers, snow caps, trunk). Act 7 clears trees from the view ahead so the castle walls show.
- Atmosphere is particles only, with no new lights: dawn mist (Act 4), fire smoke and embers (Act 5), falling snow (Acts 6–7). Fires are sprites with a ground-glow decal that flickers (`campfire`, `flicker`). Each world has one directional key light.
- Kit (also in mixed reality): an armoured Pax holding a bearded axe (`PAX`, `paxPose`, `paxAxeRest`; it swings through the sweep), a deer with antlers, a timber crate, and a bark log with ringed ends.
- Mixed reality weather (`ROOM`, `roomWeather`): seeds drifting in the room for Act 4, embers for Act 5, snow for Acts 6–7. VR hides it, because the worlds have their own.
- Budget in the desk view: about 50 draw calls (95 at the busiest moment) and up to 63k triangles per act, with no shader compiles after the 1–2 s start-up warm-up.

### Feel pass (Dec 21, 2026; Acts 3–7, mixed reality too)
- Lights (`KIT.orbs`, `A3.orbs`) pop in with a quick overshoot, spin slowly and breathe (`feelTick`). It is cosmetic only: touches use the light's position, not its scale.
- Grid tiles have a glowing rounded edge (a texture on `mat.tile` and on every tile's copy); a lit tile pulses.
- Hand streaks: a ribbon behind each gauntlet when it moves faster than 1.5 m/s, in the act's colour (`FEEL.trails`). It warms up on a mesh with 4-component colours in `prewarm`, so it compiles before play.
- A ring rolls out from your feet at the start of every drill (`feelWave`).
- Tally: when a drill ends, the rest after it says how much of it you earned (`dkTally`: SUPERB ≥ 90%, STRONG ≥ 75%, SOLID ≥ 50%, else KEEP AT IT), with a rising chime of one to four notes.
- Act 3 hall: a coffered dome (painted texture with bump), a shaft of light from the oculus with dust drifting in it, and a pool of light on the floor (`hallTick`).
- Act 5: the ember cracks in the ash are dimmer.

### Audio, graphics, bugs and usability round (Dec 21, 2026)
**Audio** (all generated in the browser, no sound files; since Dec 30 this is only the backup, see "Music and impact sounds")
- Out through a limiter. Three buses: `audio.music`, `audio.sfx`, `audio.amb`. `setSpace(act, ar)` picks one reverb per act (`SPACES`; mixed reality uses less, since the real room has its own echo).
- Each act has its own chords, pad and voices (`SONGS`): war drums in Act 4, bells in Acts 3, 6 and 7. The pad follows the chords, and the last bar of a loud round is a drum roll. Act 1 keeps a kick on every beat because its hazards are graded on it.
- Background sound per act (`BEDS`, `bed`): wind loops, crackling fires, birds, owls, drips. It stops when the game ends.
- Drill sounds: footfalls by ground, breath in and out, bow twang, wood for crates, a twig snap, and a different warning for each of Pax's attacks (scrape = axe, rising heave = chop, growl = grab). Holds play a high note when you find the pose and a low one when you lose it, so you don't need to see the board.
- Effects volume (`fx`) is a page setting and thumbstick left/right (in Act 1's warm-up, left/right is still hazard speed).

**Usability**
- Every drill act opens with a "Get ready" briefing, and rests name the next drill and explain it in up to three lines (`DESC`, `descOf`). Before this, rests ahead of the hold drills showed "undefined".
- `boardAt` places the board. A raised board would go through a normal ceiling in mixed reality, so there it moves to your left. `cueTag` puts one word (DUCK, SLIP, SHOVE, HIT, STEP IN) on Pax's or Fitchner's chest.
- In mixed reality the deer stands 2 m away at about half size, so it's inside a normal room. A missed deer bounds away.
- Quick tries work in browsers that offer only VR.

**Bugs**
- Two lights need two different hands (`handsAt`), and the Reaping Dance needs both hands up (`bothAt`).
- Nothing scored yet shows "–", not 1,000. Quitting mid-drill plays no tally chime. Single-pose holds count down the drill's time, not from 999, and the board drops for the low ones.
- The breathing light's glow grows again (the feel pass had pinned it). Worlds keep moving on the end screen.
- Act 1's rock material had been overwritten by the Act 4 field rocks (`mat.rock`); the field uses `mat.fieldRock` now. Check for an existing name before adding to `mat`.
- `lookAt` needs world space: the bow and arrow now convert from play space.

**Graphics**
- Pax is solid plate, gold and cloth in three merged meshes, with arms that reach for the axe or for you. Fitchner's hologram draws depth first, so it has one clean outline.
- Embers in the ash show in patches, field rocks are grey stone, castle walls are cut stone, and the hall's marble is no longer blown out.
- Particles fade near your eyes (`nearFade`), and the room's snow is finer (`mat.roomFlake`).
- If frames still drop at 72 Hz, `thinScenery` cuts grass and snow and hides mist and smoke for the rest of that visit.

**Tested:** autopilot through Acts 1–7 on the screen (Acts 4–7 at full length, plus Acts 2–3 previews), Pax and the deer in emulated mixed reality, Pax in emulated VR, thumbstick volume, and measured sound levels per act (no clipping). The sound mix, the 2 m deer and the left-hand board still need a real headset.

## Act 8 — War on Heaven (Dec 22, 2026)

The finale of book 1: about 12 minutes, hard day, 126 bpm. Built on the drill kit, with three drills of its own.

**Plan:** on the ground, march south, rush the gates (sprint), the ramparts (strikes), brace in the blizzard (wall hold), the slingBlade (cuts), over the wall (climb). Then above the clouds: rings (1:40), shields, Jupiter (2:30). Quick version about 3 minutes.

**Two places, one world (`W8`):** phases with `air:true` belong to the heights. In the rest before the first of them, a white veil (`VEIL`, `tick8`) hides the switch (`setHeaven`), so nobody sees a jump or feels a lift. Olympus floats closer with every drill in the air. In a mix, Act 8's place is always the heights. In mixed reality the snow in your room turns into drifting gold.

**Drills:**
- `fly`: a ring every ~1.95 s (at least 1.05 s) takes 3.2 s to arrive. Three lanes, 0.42 m apart (× `spaceK` × reach scale, at least 0.7), at 0.99H (gold) or 0.74H (teal); never the same spot twice. Your head within 0.6 of a lane's width (− 3% per level) of the centre counts, so a ring is always narrower than the step to the next lane; a near miss (× 1.25) earns 40%. Below Level 6 (`lv` 2) the lane only changes by one.
- `shield`: a bolt lands on one light, or two (34%), 1.45 s after it's fired; a hand must be there as it lands. Five clean blocks charge a push: both hands moving away from you at >1.6 m/s (× reach scale; `pushing`, also used for Pax's shove) stuns a Proctor (2 points).
- `jupiter`: Razor (duck under 0.86H), bolts (both hands on the two lights), dive (≥ 26 cm out of the lane; he aims until 0.4 s before). A save starts a combo (see "Boss combos"). He gains the dive at two thirds, and at one third Sevro joins: two attacks in a row, then a combo one light longer. Each attack is worth 3 points. He yields; nobody dies.
- The windows never get shorter than 1.05 s (bolts, dive) or 1.1 s (his chest), so there's time to hear the call.

**Tested:** full-length bot runs at 1.0, 1.05, 1.7 and 2.0 m eye height and at Levels 1, 4 and 10; a player who stands still (about 50 of 1,000 points) and one who drifts off a third of the time (789 points, Jupiter beaten in 127 s; a perfect player needs about 75 s); a mix with all three drills; both headset modes in the IWER emulator with no errors; and that at chapters 36 and 43 nothing about Act 8 shows. Not yet on a real headset: check the ring spacing, whether the veil is comfortable, and how close Jupiter feels.

### Outside review of Act 8 (Antigravity, Dec 22, 2026)

14 findings, all checked against the code and all real, though some were milder than rated. Fixed:

- **Contrast:** the razor and axe bars, the dive lane, the rings around lights and the bolts were glows, which vanish against a bright sky or wall. They're now solid color with a dark edge (`warnEdge`, `ringEdge`, `laneEdge`, `boltEdge`). Rule for new warnings: no additive blending.
- **Rings:** a tall player in a small space could stand still and score 52%. Standing still now earns 10–28% in every setup tried.
- **Whiteout:** it kept running while paused and restarted after quitting. It's also a darker mist now, and the board and your hands stay visible in it.
- **Shields:** the lights appear around where you stand now, not where the drill began; pulling back no longer counts as a push; with one controller lost, the other hand does for both lights. The lights on a child's bolts sit at least 44 cm apart and only turn teal if the block will count.
- **Jupiter:** he's scaled to fit under the ceiling in mixed reality, the board moves beside him, and once Sevro joins he charges along the ground instead of flying. No countdown over the ending, which always gets its full 5 s (Pax's 4 s too).
- **Shaders:** the warm-up missed the later sky, and compiled every particle material as the wrong variant (stand-ins had texture coordinates), so all acts had small hitches when snow or fog appeared. Act 8 now compiles nothing mid-act.
- **Offline:** sw.js keeps a page only if its `VOICE_V` matches the recording in the cache, so a half-finished update can't silence the coach. **`V` in sw.js must be raised together with `VOICE_V`.**
- **Tuning report:** ring, Jupiter-duck and Pax-duck values now count upward, so their near-misses are right.
- Not in the review: in mixed reality the rings and Proctors start nearer (2.4 m and 1.9 m), because a real wall could hide them.

Left alone: a few small per-frame allocations in the Jupiter drill, and a mix or duel result already on the page staying there if the bookmark is moved back in the same visit.

### Outside review of the whole game (Antigravity, Dec 22, 2026)

3 problems with the Act 8 fixes and 10 findings (WG-01 to WG-10), all checked against the code, all real, all fixed:

- **Pushes** (`h.push`, `pushing`): pulling back to wind up and then shoving didn't count, for Pax or for the pulse. `h.push` is now the hand's speed while it's moving mostly forward, fading at 6 m/s². `peakVel` stays as it was, for knockback only.
- **Board beside a figure** (`SIDE`, `sideAt`): closer, smaller and nearer the middle, so all of it is in view and none of it is behind the figure's arm (the review's suggested spot was). It shifts right when the scan finds a wall close on the left.
- **Whiteout:** the mist ball shrinks with eye height, so the floor doesn't show through under a child.
- **Players:** removing one brought them straight back, empty (`switchPlayer` reads the saved list again, so save first).
- **Damaged saved data:** every loader now checks what it reads (`dated`, `num`, `readOpts`, `loadDuel`, `getBookmark`). A record without a real date takes it from its timestamp or is skipped. A damaged bookmark goes to chapter 1, never forward. Rule: **anything a page render reads from storage goes through one of these.**
- **Room scan in every act** (`roomReport`): re-centering in Acts 2–8 used to set off Act 1's breach. Those acts now only take the ceiling height, the walls and the "clear space" warning. New: they scan after calibrating too, so Jupiter and the boards use your real ceiling instead of 2.45 m.
- **Re-centering mid-drill** (`recenter`): lights laid out around the player (`S.ax`, `S.az`) come along. A new drill that anchors to where you stand should use the same two names.
- **Hauling with one controller lost:** the crate goes with the hand that's left.
- **Child heights:** breathing, push-ups, planks and the chains used adult distances (`offFloor`, `standing`, `chainThr`). Nothing changes from about 1.67 m eye height up; below that they shrink in step.
- **Midnight** (`newDay`): a page left open moves on to the new day. A log date you picked yourself stays.
- **Daily mix and duel:** never two boss fights in one (`pickN`).
- **Small:** Act 2 says "Ended early" or "Preview complete" when that's what happened, its baseline test has a VR button, and the week shows four days per row on phones.

Also fixed, not in the review: a finished duel with a damaged date, and a damaged next-player number, both of which could break the page.

### Outside review, final pass (Dec 22, 2026)

Eight findings (FR-01 to FR-08) on commit 43fda3f. All eight were real; each was reproduced on that version first, then fixed.

- **Room warning** (`roomWarn`, `warnStep`): CLEAR SPACE used to lock the message line for 6 s and came back after every re-center, hiding calls like RAZOR · DUCK. Now it's said once a session (again only for something at least 0.3 ft nearer), waits for a quiet moment, and never outranks a cue. Mid-drill it shows for 2.5 s and again in full at the next break.
- **Act 2 saving** (`bankCarving`, `ACTS[2].enough`): the Carving session is saved the moment the unwrapping starts, since that's when the board says to take the headset off. Leaving during the unwrapping, or during the test's results, now counts as finished.
- **Push-up counting** (`setStep`, `plankTop`): counting starts only below 0.54 × eye height, so kneeling can't start it. A rep counts when you stop at the top or start down again. Rising straight on past the top is getting up, and a head that has moved back more than 0.22 × eye height is sitting onto your knees. The "top was wrong" rescue now scales with height. That also fixed a bug the review missed: a small child (1.0 m eye height) who knelt first got 1 of 10 push-ups.
- **Shoves** (`h.push`, `freshPush`): only movement within 45° of straight ahead counts, and it has to start after the call.
- **Re-centering mid-attack** (`S.ax`, `diveAt`): Jupiter's bolts, his dive and the ambush light all come with you.
- **Board beside a figure** (`sideAt`): next to a very close wall it shrinks (to 70% at least) instead of going into the wall. With a wall 0.7 m to your left it still goes about 5 cm in.
- **Room scan, Acts 2–8**: keeps looking through the first minute until it has a ceiling and a wall; it used to stop once the floor arrived.
- **Whiteout** (`VEIL`): shrinks further, so the floor stays hidden in a crouch down to 0.36 m eye height.

**Tested**, old version against new with the same script: 30 push-up runs (eye heights 1.0, 1.3 and 1.7 m; getting up, kneeling, sitting back, ten reps at three speeds, a grinding rep), 9 shoves, 3 re-centers, 5 wall distances, 5 crouch heights. In the IWER emulator: late planes, the couch warning with two re-centers in the boss fight, and leaving Act 2 at each point. The bot finished every act and the mix at 1.7 m, and Acts 3–8 and the mix at 1.0 m, with no errors. Not tested: real push-ups in a headset. The 0.54 limit is the number to check first if real push-ups don't count.

## Players, adaptive levels, the coach and the daily mix (Dec 21, 2026)

**Players (`profiles`, `pk(k)`).**
- `helldiver.v1.profiles` = `{ cur, next, list:[{ id, name }] }`, up to 6. Player `p1` keeps the original keys (`helldiver.v1.history` and so on), so data saved before profiles existed never moved. Everyone else's data is under `helldiver.v1.<id>.<key>`. **Always build a key with `pk('…')`.**
- `switchPlayer(id)` refills the shared `opts` object, clears `optCache` and the last result, then redraws. It does nothing during a session.
- A new player copies the room, sound, coach and bookmark settings. Scores, levels, the weekly plan, hazard speed, seated mode and the Jarvis link start fresh. "Send to Jarvis" stays hidden for them until they save their own link, so one person's workout can't land in another's log.
- Body weight (the Frame rank row and the weight log) is on for `p1` and off for added players (`tracksWeight()`, "Track body weight" in Settings). Without it, Gold doesn't need Frame.
- Added players start with `WK_LIGHT` (mixes and one easy shift, no weights or hard days).
- With more than one player, the calibration board shows who is playing.

**Adaptive levels (`dkAdapt`, `lvl(g, step)`).**
- Each drill has a level per player, −3 to 6, shown as Level 1–10. 0 (Level 4) is the setting the drills were designed at. At least 90% of a drill's points: up one. Under 55%: down one. Fewer than 3 points at stake: no change. A change applies to the drill's next round, in the same workout too.
- Saved in `skill` after headset sessions only, including ones stopped early (but not a duel turn stopped early). Easy phases, breathing and stretches don't adapt. "Drills adapt to me" in Settings turns it off, except in a duel.
- `s.e / s.p` is the raw result (tally and level); `s.be` includes ±5% per level and feeds the score. So 1,000 is a clean run at the standard level, and higher levels can go past it.
- What a level changes: running pace, ambush and cut windows, crate time, how low the wall sit is, strike speed and time, blade-turn and climb pace, Pax's warning and counter window, bow hold, stalking speed, trunk width, stillness. The hold timers and round lengths never change.
- The tuning report lists the player and level changes.

**Coach (`coach`, `voice/`).**
- The Quest browser can't be relied on to speak (reports of `speechSynthesis` being missing), so 308 lines are recorded: `voice/coach.mp3` (4.2 MB, 11.6 minutes) plus `voice/coach.json` (start and length of each). The voice is `bm_daniel` (British) from Kokoro-82M, a free voice model under Apache 2.0 that allows publishing what it says; see "The coach's voice" below for how to re-record. Any voice can replace it as long as the line names stay the same.
- `say(line, prio, cooldown)`: 1 = names, times and tallies; 2 = cues; 3 = urgent. A higher priority cuts in; an equal or lower one is dropped, except that a new urgent cue always replaces an old one. `seq()` queues lines (what's next, then how to do it, the first time only). Board messages become cues through `COACH_MSG`. Faults (pace, too high, hands off the lights) must last 1–2.5 s before they're called.
- Music dips to 45% while it speaks. Settings: Full, Short (names, times, tallies) or Off, and a volume.

**Daily mix (`MIX_ACT` = 90, `MIX_POOL`, `mixPick`).**
- About 9 minutes: warm-up, six drills (two legs, two power, two calm, interleaved), breathing once Act 6 is open, cool-down. Only drills from acts the bookmark has unlocked, so it appears with Act 4. The ones done longest ago come first; ties are settled by the date and player.
- It's a drill act without a story. `DACT[90]` borrows a different unlocked act's world each day (`MIX.base`), and `soundAct` picks the matching music.
- Runs are saved in `act90` and count in the weekly plan (`mix`, not a hard day).

**Tested** on autopilot in the desktop preview (Acts 1–7 and the mix; Acts 4–7 also at Level 1 and Level 10) and one mixed-reality mix in the IWER emulator (levels up and down, saving, the other player's data unchanged). All 184 clips were checked for clean cuts, by measurement and not by ear. Not yet played on a real headset; how fast levels move for a person is still a guess.

## Family duel (Dec 21, 2026)

- In the Daily mix section, for two or more players. Pick who goes first, "Set up a duel", then each player takes a turn (mixed reality or VR). Whoever's turn it is becomes the current player on tapping the button.
- **Same for both:** six drills (fewer if the bookmarks have unlocked fewer), the place, normal hazard speed, and the smaller of the two players' play spaces (`c.space`). `makeDuel(ids)` picks them from what **both** bookmarks have unlocked, favoring drills the last duel didn't use. `MIX.fix` hands them to the mix's plan.
- **Scoring:** each drill is a round worth 0–100, the share of its points earned at the player's own level (`tally.pct`, no level bonus, warm-up not counted). Highest total wins; equal totals are a draw. That's what lets a child and an adult meet evenly.
- The second player sees the score to beat on the board, and hears who took each round. The first player only sees "You set the score".
- A turn counts once the cool-down ends, and only the first finished one. Stopping early lets you replay it. Each turn also saves as that player's daily mix, levels included.
- Stored for the whole headset in `helldiver.v1.duel` = `{ cur, log }` (last 60). If a player is removed, their duels go too. If a bookmark moves back past a drill in an open duel, the duel is dropped from view (`duelOk`).
- The finished table (with drill names) only shows to the two who played it.
- Previews never count. With nobody to chase yet, a preview makes up the other player's scores, and the results page says so.
- The coach's file is fetched with its version (`?v=13`): raise `VOICE_V` in index.html and `V` in sw.js, whenever the recording changes.

**Tested:** both turns in the IWER emulator with forced scores (rounds won, lost and tied; a turn stopped early; handover; winner; history), and a preview against made-up scores. Not yet played on a real headset.

## Color Rank (`computeRank`)

Gray (5K: continuous with all splits <10:29 / 9:45 per mile / 9:01 per mile), Obsidian (100 swings in 5:00: 35 lb / 50 lb / 50 lb one-arm), Blue (full-shift strike accuracy 80/88/95%), Yellow (consecutive completed weeks with ≥3 sessions and ≤2 hard days: 4/8/12), Frame (8-week average weight 180/175/170). Gold = tier II in the four colors + 170 frame. Sigils = Carving stages + color tiers (max 16).

## Storage (localStorage, per browser)

- These are the first player's keys. Other players' are `helldiver.v1.<id>.…` (see Players above); `helldiver.v1.profiles` lists them.
- `helldiver.v1.duel`: the open duel and past ones, shared by all players.
- `helldiver.v1.skill`: `{ drill: level }`, −3 to 6.
- `helldiver.v1.history`: Act 1 shift records (also exported as CSV).
- `helldiver.v1.carving`: `{ tests:[], sessions:[], logs:[] }`. Log types: run_easy, run_hard, tt, kb, marcy, swing_test, weight.
- `helldiver.v1.options`: `{ music, bookmark:{ book, ch }, week:[7], speed, space, seated, volume, fx, jarvis, coach, cv, adapt, weight, gearBoard, gearBell, gearMarcy }`.
- `helldiver.v1.tuning`: the last 6 headset tuning reports `{ ts, text }`.
- `helldiver.v1.act<n>`: one key per act added from Act 3 on (`loadAct` / `saveAct`). Act 3: `{ runs:[], lvl }`. Acts 4–7: `{ runs:[] }`, each run with `score` and `stats` per drill key.
- Only headset runs save. Screen previews of any act show their results but never write history (Act 1 used to save desk full and easy shifts by mistake).

## Tuning recorder (`tune`)

Every hit-or-miss decision notes the measured value and its threshold (all "higher is better"): punch speed and reach per strike (misses classed `wide` = fast but >0.17 m, `slow` = close but under 0.9 m/s, `no-hand-near`), duck depth as a fraction of H, dodge offset, boss ducks/dodges, crest hits, chain separations (including pulls that came back short), squat dips (shallow ones too, outside gas), push-up depth below the rolling top, goblet depth and lowering time, lunge depth, and each time a plank or wall-sit left its height band. Also: H, fps and slow-frame share, controller drop-outs, re-centers, texture bake time (`BAKE_MS`), and the comfort settings.
- Punch misses are noted with `ok:false` (a fast-but-wide miss used to tally as a success); `no-hand-near` misses add no speed value.
- `tune.report(g)` builds a short text block (p10/p50/p90 per kind, near-misses = failures within 70% of the threshold). It shows under "Tuning report" on the results page with "Copy tuning report". Headset sessions keep the last 6 in `helldiver.v1.tuning` ("Copy saved tuning reports" in Your shifts).
- Desk previews show a report too, but their numbers are bot numbers (and fps is inflated by `?timescale`).

## Weekly plan (`renderWeek`)

"This week" at the top: one planned activity per weekday (default Mon full shift, Tue easy run, Wed Carving, Thu easy shift, Fri rest, Sat kettlebell, Sun rest; editable, saved as `options.week`, Monday first). Days tick from the saved records (shifts, Carving sessions/tests, logs). "Today" names one thing with a button that jumps to it (and preselects the shift mode or log type). A retest that's due replaces a Carving or free day; no baseline yet turns Carving into the baseline test; a hard day when both hard days are used becomes an easy shift. Shows sessions (of 3), hard days (of 2) and the Yellow streak.

## Jarvis export

"Send to Jarvis" (results page, completed headset sessions only) copies one line: `HELLDIVER v1 {id, date, act, what, line, hard, min, tuning}` as single-line JSON (Jarvis's message box is a one-line input). Each act's `jarvis(rec)` hook writes `what`, `line` and `hard`. If Settings has a Jarvis link, it also opens Jarvis in a new tab. Jarvis (`importHelldiver` in jarvis/index.html, a private claude.ai artifact) logs it without an AI call: moving minutes and points (today only), a win, `days/{date}.hd` to ignore repeats, and the whole thing in its db at `helldiver/{id}`, where Claude can read the tuning report.

## Offline and install

`manifest.json`, `icons/` (rendered from icon.svg) and `sw.js`: the page network-first (updates show when online), three.js, Google Fonts and the coach's versioned recording cache-first (pinned URLs). A new version only installs once the page, three.js and the voice have all downloaded. Registered only over https. The baked textures aren't cached (about 40 MB for a ~0.5 s bake on desktop); the tuning report's `bake` figure will show the Quest's real bake time.

## Comfort settings

Page section "Settings" (saved in options): hazard speed (slower ×1.18 / normal / faster ×0.88 on hazard travel time and the gaps between hazards; recorded as `speed` on the shift and shown in history), play space (small = 0.8× floor square and room-scan warnings), seated shift (Act 1: "SIT TALL" calibration, no squats; ducks and dodges are leans), music volume, effects volume, and the Jarvis link. In the headset there are no touch controls (Adam's rule): settings are on the thumbsticks (`padStep`). Push either stick up or down to change music by 10% (outside rounds: warm-up, table, vents, rests, cool-down). Push left or right to change effects volume by 10%, or hazard speed during the Act 1 warm-up. Each push changes one step, a push has to pass 0.75 and come back under 0.3, and the HUD names the change. A hint shows when the warm-up or table starts. Seated calibration allows an eye height down to 0.85 m (standing: 1.2 m).

## Outside review fixes (Gemini Antigravity, Dec 18, 2026)

Each finding was checked against the code before anything changed.

**Fixed:**
- Push-ups: counting starts once you're down and still (0.25 s, or after 2.2 s) and forgets the climb down. An implausibly deep rep (more than 0.36 m) still counts after an 11 cm press, so a bad "top" can't lock the set at zero. Standing up resets the counter.
- Goblet tempo clock starts at 0.96 × H, not 0.92 × H, so a real 3 s descent isn't called too fast.
- Additive glows: `fixAdditive` switches every additive material to a blend that adds color and leaves alpha alone. Before, glows dimmed the passthrough behind them, and the hologram and beam, which write alpha 1, could black it out. It runs every 30 frames to catch new materials.
- Settings board: it was redrawn and re-uploaded on every frame (since replaced by thumbstick settings). `opt()` now reads from a cache that `saveOpts` clears.
- HUD stays in front of the scanned wall. When a real ceiling is too low for it, it comes closer and smaller, between the top of the breach (as you see it) and the ceiling.
- Room scan: waits until the plane count holds for 0.6 s. If no wall is found, it quietly scans again every 2 s through the warm-up (the spatial-data prompt may still be up). Re-centering in mixed reality rescans into the new frame, with no break-in replay.
- Pause (Meta menu, boundary): audio is suspended, and music and the frame-rate watch stop. On return, head and hands start fresh, so there's no velocity spike.
- Punches use the hand's path over the last frame (`handDist`), so a fast jab can't pass through a snake or glob between frames.
- Gas: the crossing fraction comes from the breach's actual distance (`gasFrac`), not the fixed 0.727.
- Crest hits are graded on a tighter window (`CREST_WIN`, ±0.08 / ±0.15 s): any moment is within half a beat of the nearest beat.
- Room-scan warnings use the wall's real outline (`nearSquare`), and tall non-wall planes (bookcases, doors) now warn too.
- Wall-crack decal is a ring (no hole to discard, no square corners). Per-frame arrays were removed from the motes, spark streaks and chain.
- Smaller fixes: no double session from double taps; a session that fails to start is ended; the desk's delayed exit only applies to its own game; `squatDown` resets each phase; the seated low ore sits at 0.6 × H; the gas motes geometry is disposed; the boss crest goes out on retreat; the HUD shows AFTERSHOCKS after a kill; `unsigned-short` was added to the depth formats.
- Cave-in warning: three rock tips show through the cracking ceiling and shake.

**Not changed:**
- Rejected: "depth occlusion never renders". three r170 draws the depth mesh itself on every frame (`projectObject(xr.getDepthSensingMesh())` in `WebGLRenderer.render`).
- Rejected: "depth texture goes stale". three r180 still binds it once, the same way.
- `punch` clears depth across the whole hole, so a real hand in front of the breach doesn't hide things in the tunnel. This is a known trade-off, and the gauntlets are drawn over your hands anyway.
- Waiting for headset data:
  - floor overlays being eaten by depth noise
  - plank band
  - knuckle offset for punch reach
  - easy-pace projection and round ramp
  - panner node churn
  - bake time
  - headlamp versus breach lighting

## Outside review fixes (Gemini Antigravity, Dec 21, 2026)

Covered players, levels, the coach, the mix and the duel. Each finding was checked against the code first; almost all held up.

**Fixed:**
- One player's first run could show up for, and be saved to, other players and acts: `loadAct` handed out the shared `DK_EMPTY.runs` list. It now returns a fresh list, and ignores runs that belong to another act.
- Two tabs: `syncProfiles()` re-reads the player list before changing it, and a `storage` listener (`syncTabs`) refreshes the other tab. Each tab keeps its own current player.
- Damaged saved data counts as empty (`readObj`, `arr`), `p1` always exists, and ids are never reused. Failed saves say so, and a player isn't added unless their bookmark could be saved.
- Players can't be switched, added or removed while a headset session is starting.
- Duel: hazard speed and play space no longer differ between players, levels always apply, quitting a turn doesn't lower your levels, and standing still in the ambush or beside the trunk counts as misses.
- Warm-ups have their own tally (`march`, a quarter of a drill's weight) and Act 7's run at the walls its own level (`sprint`, at most about 190 a minute). Everything keys by `keyOf(ph)`.
- Children: reach scales down to 0.65, the crate stack stops near eye level, arm swings and hand speeds scale with height, Pax stands closer, and strike lights sit at least 0.47 m out (nearer, a raised hand was almost on them and a punch couldn't build speed).
- Pax's grab always gives 0.8 s; the closing rings match the real time left.
- Act 2 wording is hidden until chapter 13 (`data-act2`, `data-no2`).
- Coach: "pushups" re-recorded, the rep count stops at 40, level changes are spoken at the cool-down, and faults reset with each pose or deer. One decode at a time, and the MP3 is dropped after it.
- Preview: the Exit button and the control bar were under the canvas.
- `sw.js`: an old recording can't be paired with a new list any more.

**Tested:** bot runs of the mix and Acts 4–7 at 1.7 m and 1.0–1.1 m eye height, at the standard level, and spot checks at Levels 1 and 10; Acts 1–3 and a duel in previews; two players' mixes and a quit duel turn in the IWER emulator; damaged data, two tabs and blocked saving; offline with the server stopped. Speech recognition hears "pushups" in the new clips. Not on a real headset.

**Not changed:**
- The default bookmark (now chapter 44) is the family's own device default. A player who has read less sets their own at the top of the page.
- Small per-frame allocations in the drills, and `fixAdditive` walking the scene: wait for headset numbers.
- Act 5's warm-up still shares the blade-turn tally.
- The voice's license: settled the next day, see "The coach's voice".

## The coach's voice (Dec 22, 2026)

Windows' license doesn't clearly allow publishing recordings of its voices, so "Microsoft Mark" was replaced by Kokoro-82M (Apache 2.0). The coach is British: voice `bm_daniel`, picked by ear from four (Daniel, Fable, George, Lewis). Before that it was `am_michael`.

**To re-record** (after editing `voice/lines.json`): put these in one folder outside the repo, then run `powershell.exe -File voice\make.ps1 -Tools <that folder> -Out <temp folder>`. It takes about 12 minutes. Then raise `VOICE_V` in index.html and `V` in sw.js.
- From Hugging Face, `onnx-community/Kokoro-82M-v1.0-ONNX` at commit `1939ad2`: `onnx/model_quantized.onnx` (92 MB), `tokenizer.json`, `voices/bm_daniel.bin`.
- From jsDelivr, `onnxruntime-web@1.22.0/dist`: `ort.wasm.bundle.min.mjs`, `ort-wasm-simd-threaded.wasm` (11 MB), `ort-wasm-simd-threaded.mjs`. `phonemizer@1.2.1/dist/phonemizer.js`, saved as `phonemizer.mjs`.

**How it works:** `make.mjs` records 6 takes of short lines and 2 of long ones; the numbers 1 to 20 get 7 more, said between other numbers and cut out. `make.ps1` has Windows' speech recognition match each take against all the lines and keeps the clearest. `pack.py` evens out the loudness and joins them.

**What was learned:**
- Kokoro is weak on single short words, so two or three words beat one. "Hit!", "Harder." and "Superb." became "Hit his chest!", "Hit harder." and "Superb work.".
- Read the sounds in `<temp folder>\_*.log` after a change: "Use both hands" came out with the noun "use", "Alternate" as the adjective, and "Pitvipers" with a short i. Those lines were reworded.
- The kokoro-js package uses espeak's sound symbols; the model was trained on misaki's (`ALPHABET` converts them).
- American voices only: "three", "thirteen" and "thirty" were heard as "four..." until spelled out by hand (`SPELL`) and slowed down. In the British voice "Sophocles" needs it too: the usual spelling gives "SOF-uh-kuls".
- Daniel mumbles short numbers said alone (nine of them were unclear). Saying them between two tens ("Ten. Four. Ten.") or in counting order and cutting out the middle one fixed that; other spellings didn't help. Speech recognition also can't judge a lone "three", so `check_count.ps1` hears each number between its neighbours, the way the game says it. The takes for 3 and 6 were chosen that way and are fixed in `make.ps1` (`$counted`): after any change to the numbers' takes, run the check again and update them.
- Voices that start with "b" are British. `make.mjs` gives them British sounds (`BRIT`); with American sounds George had scored badly.
- Style: British in the praise, the pushes and the openers ("Right then", "Lovely pace", "Cracking work", "Off you go"). Instructions stay plain, and a cue's first word is the action ("Duck down!").
- Among the American-sound recordings, `am_michael` was the clearest of six voices on the hard words (Fenrir, Puck, George, Heart and Bella were worse), by speech recognition and not by ear.

**Tested (Daniel, 208 lines):** speech recognition matches every line except "three" and "eight" said alone. Between their neighbours those score 0.84 and 0.92. In that check "two" and "fourteen" are misheard whichever take is used, so it can't judge them; alone they score 0.91 and 0.98. In the finished MP3 all 208 lines start where `coach.json` says, with silence on both sides and no clipping. The spoken instructions fit in every rest of Acts 4–8 and the mix (10.4 s at most, in rests of 12 s or more). All of Act 8 and Act 1 up to the cave-ins were played in a sped-up desktop preview with sound; not yet on a real headset, and judged by measurement, not by ear.

To add lines only, run `node voice/make.mjs <tools> <out> bm_daniel name1,name2`, then `make.ps1` with `-Reuse`.

**Acts 9–14 (Dec 30, 2026):** 79 lines added (all 307 in `lines.json` plus the numbers 1 to 40). The old lines kept their old takes, so they sound the same. Speech recognition understood 78 of the 79 at once; "pull" was heard as "the hunt", so it became "Now pull it apart!". The longest introduction to a drill leaves 1.2 s of its 12 s break. "Aja" is said "AH-juh", which is a guess. The decoded recording takes about 67 MB of memory (it was 47). A day later: "Same hand, high to low." was added and "Jelly beans for Sophocles" re-recorded (308 lines).

## First family test (Dec 20, 2026): "glitchy" in mixed reality

Played by Adam's son. No tuning report came back. Reported: stutter, moves not counting, things in the wrong place. Fixed without headset data:

- **Stutter.**
  - Shaders compiled the first time something appeared mid-shift: 7 during a desk run, including at the boss. `prewarm()` now compiles every material in `mat` (plus the duck label and 4-channel gas puffs) with `compileAsync` right after the first frame. The desk run then compiles 0 mid-shift.
  - The 1024×512 HUD canvas, glow blur included, was redrawn and re-uploaded 10× a second. It now redraws only when its content changes: 17 uploads in 10 s instead of 100. The floor counter works the same way.
  - Mixed reality renders at framebuffer scale 1.0 instead of 1.15 (VR keeps 1.15).
  - The drop from 90 to 72 Hz now happens after 2 slow 2-s windows (under 84 fps) instead of 3.
- **Things in the wrong place.**
  - Re-centering used to be both grips held for 1 s, and a clenched fist squeezes the grips. It's now both thumbsticks pressed in for 1 s. Holding the Meta button (the reference space's `reset` event) also re-centers the game and re-scans the room.
  - The play area's facing and centre are now averaged over the calibration hold, not taken at the last instant.
- **Moves not counting.**
  - Standing eye height was clamped to at least 1.2 m, so a child below that could never rise above 93% of it and squats never counted. The minimum is now 0.95 m (0.7 m seated).
  - If the head wobbles more than 6 cm during calibration, the count runs again, at most twice.
  - Strike targets sit `0.5 × clamp(H/1.65, 0.75, 1)` m ahead, within a shorter player's reach.

Still needed from the headset: the tuning report after a run (Results → To Jarvis), especially fps, slow frames and H.

## First headset session with Act 1 (Dec 23, 2026): what changed

The player's list after part of Act 1, and what each one became:

- **Time limits, every act** (`ACT_MAX` 720 s, `WARM_S` 30, `BREAK_S` 12): no act runs past 12 minutes, warm-ups are 30 s, breathing breaks and the breaks between drills are 12 s. The coach's longest instruction is 10.1 s, so they all still fit. Longest possible lengths: Act 1 11:48, Act 3 9:04, Act 4 11:43, Act 5 11:42, Act 6 9:44, Act 7 11:27, Act 8 11:43, mix about 9 min. Act 2's sets take as long as they take, so `carveCap` ends a Carving session at 12:00 and banks it; it's two rounds now, with 15–20 s rests, which strength sets need. The baseline test is 11:55 at most: push-ups stop at 90 s and each hold at 3:45.
- **Cave-ins**: the warning is 2.7 s (was 1.7). Debris used to fall within 0.6 m around the player, so facing the breach you hardly saw it; 70% now falls 0.5–1.7 m ahead on the danger side (`fallX`, `fallZ`). Grit, pebbles and dust thicken through the warning, then 30 rocks (5 of them slabs) pour for about a second, and dust rolls off the floor. Hanging rocks stay above the board (`hangAt`) so they never cover the call. Only one cave-in is live at a time (`conflict`), because the floor can only mark one side.
- **Pitvipers and gas** (`gasCeiling`): while a gas band is in the air, or will be before the strike is over, a viper's whole path stays at least 0.305 m under the band's edge.
- **Sigils** (`sigilsRed`): red in Act 1 always, red in Act 2 until the sigil check at the end of the first Carving session, gold from then on and in every later act. The emblem on the page follows saved Carving sessions.
- **Penalties**: Act 1 (`penalty`, `PENALTY`): bitten or burned −5, vein lost −8, gassed, crushed or hit by the Queen −10; the quota never goes below zero. Drill acts: a clean miss also costs a quarter of what the try was worth (`DK_MISS`); levels and duels judge by the share earned, without it. Act 3: −5 per miss. Every miss ends the streak.
- **Scorebug** (`BUG`, `placeBug`, `drawBug`): time left in the act, score (quota, reps in Act 2) and streak, fixed to the top left of the view in every act, drawn over everything, redrawn only when a value changes. It turns red for 0.7 s on a miss. The countdown shows the longest the rest could take, so it jumps down when you finish a chain set or beat a boss early.
- Full shifts now save `shiftV:2`, `bestStreak`, `misses` and `penaltyPts`. Averages, ranks and the ghost only use shifts of the same version, since a 27-minute quota can't be compared with a 12-minute one.

**Tested:** bot runs of every act at full length, a player who never moves in Acts 1, 2, 3, 5 and 8, Act 1 at 1.0 and 1.7 m eye height and in easy mode. In every frame of the Act 1 runs, gas and vipers stayed at least 0.32 m apart and no two cave-ins overlapped. The scorebug's place was measured in an emulated Quest 3 view. Not tested in a headset: how the scorebug feels, and frame rate with the extra debris and dust.

## Streaks, static and the suit (Dec 23, 2026)

The player asked for a fresh look at bugs and play, streak rewards, a fuzzy view on a miss and a life meter. (Some numbers in the section above are replaced here.)

**Unfair misses fixed:**
- CRUSHED never showed: the "SHUFFLE" call outranked it. `cueOver` takes a call off the board once its moment has passed (cave-ins and the Queen).
- Low vipers under gas now stop closer in and nearer the middle, within arm's reach from standing. The one-foot gap to the gas is unchanged.
- A viper you shuffled away from turns after you (`updStrike`: never more than 0.36 m to the side).
- What gets past you while the headset has lost a controller costs nothing (`handsBlind`): for 4 s after it drops out, then misses count again.
- The scorebug draws over Act 8's white fade (render order 70).

**Scoring:**
- `STREAK_X`: 1.25× from 5 in a row, 1.5× from 10, 2× from 20, in every act but Act 2. Duels are still judged by accuracy alone.
- Act 1 penalties doubled (10, 16 or 20). A cut of the vein is worth 30 (was 15).
- Drill acts and the mix: the score climbs from zero with the time played (`playedOf`, `dkScore`). A miss costs half of what the try was worth. Clean at the standard level is 1,000 before the bonus, about 2,000 with it. `clean` (no bonus, no penalties) picks the verdict.
- Act 3 climbs too: up to +3 a hit on a streak, −10 a miss. The Draft pick goes by the marks alone.
- `SHIFT_V` 3 and `SCORE_V` 2: averages, ranks, ghosts and bests only compare runs scored this way.
- The easy-day cap goes by `effort`, so a long streak on an easy day isn't read as working too hard.

**Static after a miss** (`fuzz`): 2 s of drifting grain from the edges, with everything but the coach muffled (`audio.muffle`). A web page can't blur the passthrough, so it's an overlay. The middle 16° stays clear, the board, cue tags and scorebug draw over it, and it waits 6 s before it can return. Off in Acts 2 and 6 and in the balance, trunk, stalking and breathing drills. Setting: "Fuzzy view after a miss".

**The suit** (`SUIT`, `suitStep`): 100 to start; −8 a miss, −15 when something hits you, half on easy shifts; +1.25 a hit, +2 a second in breaks. At zero, hazards and drills stop until five squats (seated: five reaches overhead) or 20 s. Then it's back at 60 with 20 s of no drain. The round clock keeps running, so no act gets longer. The blade and climbing goals shrink by the time lost. Off in Acts 2 and 6 and duels. Setting: "Suit meter". Four new coach lines (`VOICE_V` 7).

**Tested with simulated players** (Act 1, full shift): doing 95% or 90% of the moves right, no shutdowns; 80%, 0 to 2; 60%, 5 or 6. A shutdown forced into every round of Acts 1, 3, 4, 5, 7, 8 and the mix always recovered, and every act stayed under 12 minutes. Also a player who never moves, a seated shift, easy and test shifts, a controller dropping out, 1.05 m eye height, and a reboot in an emulated Quest 3. Not tested in a headset: how strong the static feels in passthrough, its cost in frame rate, and whether five squats is the right price.

## Graphics pass 2 and the best-run line (Dec 23, 2026)

**Best run on the scorebug.** Every scored run now saves its score every 10 s (`trace`). The scorebug's extra line shows `BEST 1,240` (what your best run had by this moment) and your lead in teal or orange. Acts 3–8 and the mix compare with the best run of the same `SCORE_V` (`runGhost`); Act 1 compares full with full and easy with easy (`bestGhost(mode)`). No line in Act 2, duels, tests, quick tries, or until one run with a trace is saved. Mix runs differ in their drills, so there it's a rough pace, not a like-for-like race.

**Figures** (`sculpt`): a body is a list of ellipsoids and tapered limbs blended into one skin (a distance field meshed with surface nets, ~20 ms each on a PC). `human(muscle, waist, arms)` makes the trainer (re-sculpted when your carving stage changes) and Fitchner; the deer, Pax's armor and Jupiter's use it too. Holograms draw a depth-only copy first (`mat.depthOnly`): both vertex shaders must compute the position the same way (`projectionMatrix * modelViewMatrix`), or dark blotches appear.

**Skies** (`skyBake`): clouds lit from the sun's side and three mountain ranges, drawn once at load into a texture (six of them, about 40 MB of graphics memory), one lookup per pixel in play.

**Ground** (`groundLight`, `lightGround`): shadows of trees, trunks, rocks and walls, thrown away from the sun and painted into one texture per place; it multiplies the ground (and the grass in Act 4). No shadow pass. If scenery moves, the painting must be redone.

**Pines** (`pineGeo`, `pines`): ragged boughs with needles, shade and snow in one mesh; a lighter build beyond 12 m. `boxUV`/`stoneOf`: castle walls as one mesh with the same block size everywhere. Flames have a flame shape. Mine: chipped flat stones instead of round beads, calmer wood grain, unstretched rust on the cart.

**Cost** on the PC at headset size, old → new, ms per eye: mine 2.25 → 2.28, highlands 1.12 → 1.23, night 0.91 → 0.93, snowy woods 1.11 → 1.56, storm 0.80 → 1.00. The woods are the heaviest in triangles (about 300,000 for both eyes). `thinScenery` now also swaps in the lighter pines. Not yet measured on a headset.

**Recording check**: right after the last push the site served the new line list with the old recording for about ten minutes, which would have made every line the wrong words (and the app would have kept the pair). The game now compares the recording's length with the list and fetches again, or stays silent. `VOICE_V`/`V` went to 8 with no new lines, to replace any mismatched copy.

## Eight-minute acts and the scorebug's new place (Dec 29, 2026)

Adam played again: good overall, but the scorebug was too far in the corner to read, and acts should be 8 minutes with less warm-up and cool-down.

**Lengths** (`ACT_MAX` 480 s, `WARM_S` 20, `COOL_S` 24, `BREAK_S` 12; these replace the 12-minute limits above). Longest possible: Act 1 7:57, Act 3 7:58, Act 4 7:56, Act 5 7:57, Act 6 7:53, Act 7 7:59, Act 8 7:58, mix 8:00 or less. The breaks stay at 12 s because the coach's longest instruction is 10.1 s, so the cuts came from rounds:
- Act 1: 6 rounds (the four hazards, one mixed round, the Queen), laurel push 40 s, two chain sets of 8.
- Act 2: the second round is push-ups and goblet squats only; `carveCap` ends at 8:00. Baseline test: holds stop at 2:00 (were 3:45), so someone who already holds longer can only improve on push-ups.
- Act 4: shorter legs, one wall hold. Act 5: two rounds before Pax. Act 7: one snow hide. Act 8: no blizzard hold, Jupiter 98 s (his health scales with the time).
- `SHIFT_V` 4 and `SCORE_V` 3: averages, bests and best-run lines start fresh; old runs stay in the history.

**Scorebug.** 18° left and 10° up (was 27° and 16°), nearly solid, larger small print. Looking toward it no longer pushes it away: it waits for up to 12° of head turn and drifts back after about 1.5 s. The board stands to the right and 15% smaller in the headset (`BOARD`, `besideBug`), and lower beside a giant (`SIDE.y`), so they don't overlap. When something you must hit or block is behind it, it turns see-through (`bugCovers`). A new drill with new kinds of targets has to be added there.

**Tested:** full-length bot runs of every act, the mix and the baseline test, and views from an emulated Quest 3 in every act. Not tested: how it reads in a real headset.

## Boss combos, punch power and reactions (Dec 29, 2026)

Pax and Jupiter used to take one punch to the chest per opening, all punches equal. Now both share `comboOpen` / `comboStep` / `bossHit` / `bossRock` (just above `DRILL`).

**Combo.** After a save he stumbles into reach and 2 to 4 lights show on him (level below 0: 2, 0–2: 3, 3 up: 4; one more in his last third, never over 4). `SPOT` holds the places in his own coordinates, so the lights follow him as he rocks. Always the chest first, because the recorded coach says "Hit his chest!". Bright = now, dim = next. About 1.6 s for the first, 1.05 s for each one after. Either hand counts, but a hand already on the next light has to come back for it.

**Power.** Damage = your punch speed ÷ your usual speed (`g.dk.pow`, learned from every solid punch, the strike drill included), kept between 0.7 and 1.6. So a child and an adult have the same fight. Under 1.6 m/s (scaled for size) is a tap: 0.35 damage, half the points, "Harder". Finishing the combo adds 0.5 per solid punch in it. His health is seconds × 0.125 (Pax) or 0.11 (Jupiter) × combo length.

**Reactions.** He rocks on a spring, away from the punch and by how hard it was; a big hit (1.25 × usual) or a finisher also stops him for 0.075 s. Only he stops, never the view. His armor cracks as health drops (`addRim(..., crack)`, texture `plateCracks`). Jupiter has his own `mat.jupArmor` so the Proctors watching don't crack.

**Tested.** Bot at levels −3, 0, 3 and 6 and eye heights 1.05–1.95 m: solid combos win in about 35–45 s of the 100. Taps alone at adult size, or only the first punch each time, don't win. Emulated Quest 3 with straight-armed punches at 1.7 m and 1.15 m: every light reached (this found the rib lights 19 cm out of reach, since fixed). Acts 5 and 8 run 7:00 or so for the bot. Not tested: how it feels in a real headset, or its smoothness there.

## Outside review fixes (Gemini Antigravity, Dec 29, 2026)

Review of `a851f0e`, 14 findings (GR-01 to GR-14), each checked against the code first.

- **Board** (GR-01, GR-05): Act 1's board tilt had slipped into a comment. `boardFit` brings a board that would sit inside a real wall or ceiling toward your eyes and shrinks it to match, so it looks the same. In Act 8 in mixed reality the board stays high for the rings and shields (it used to stand in the left lane under a normal ceiling); only giants, and ceilings under 30 cm above your eyes, put it at your side. In the hunt it hangs above the antlers for short players too.
- **Scorebug** (GR-02, GR-03): after a long look it goes all the way home. It also turns see-through for the deer's antlers, Act 8's rings, the Pit Queen's head, ore, and the bosses' weapons while they attack.
- **8:00** (GR-04): `borrow` takes recounts of your height and a boss who falls in the last seconds out of the cool-down (out of the long rests in the baseline test, now 32 s).
- **Records** (GR-06, GR-07): bests that are counts only compare runs of the same `SCORE_V`. Damaged numbers in storage are skipped (`bestOf`, `loadHist`, `loadCarv`).
- **Page and rests** (GR-09, GR-10): the Act 1 timeline and Act 2 sets match the 8-minute plans; Act 2's 15 s rests are 12 s.
- **Pacing** (GR-11): Polemides gaps are 0.8 s, so the warm-up fits three patterns. `breathK` stretches a breath so whole breaths fill the time. Pax's health already scaled with time (boss combos).
- **Draft** (GR-12): "BACK TO CENTRE" when you've drifted 30 cm forward; he waits up to 3 s. **Suit** (GR-13): rings in the air are cleared when it goes down.
- **Speed** (GR-08, GR-14): detailed pines only within 9 m and ahead; Act 6 went from about 142,000 to 118,000 triangles per eye. The best-run check runs four times a second.
- **Not true**: GR-08's sky mipmaps. They were already off in three.js r170 (checked live).
- **Found on the way**: a random pine could hide the deer in Act 6. The clearing ahead is now kept free to 7.5 m.

Tested with full bot runs of every act and the emulated Quest 3 in small, low rooms and at eye heights 1.1–1.9 m. Not tested on a real headset.

## Second Gemini review (Dec 29, 2026)

Review of the uncommitted boss combos and first-review fixes. All seven findings were real.

- **Draft**: "BACK TO CENTRE" could hold his jabs forever if you stayed forward (a slip in the GR-12 fix). `D.until` now caps the wait once per jab.
- **Combo scoring**: putting a boss down early in a combo earns the full 3 points. The streak goes up once per solid punch and only then (`dkPts(…, own)`): not for taps, not for a combo that ran out.
- **Arm-waving**: `SOFT` is 2.0 m/s (was 1.6) and `learnPunch` never goes below 2.2, both scaled by `a3k`. In bot fights with perfect saves, 1.95 m/s loses to Pax and 2.1 wins; a child 1.05 m at the eyes loses at 1.25 and wins at 1.45.
- **Reach**: mid-combo a hit rocks him less, and the lights follow only 0.05 rad of it. Under a low ceiling Jupiter opens higher. Worst light distance from the shoulder is now 0.86 m at 1.7 m eye height (reach with `HIT_R` is about 0.93).
- **Low, tight rooms**: `sideAt` goes through `boardFit` too. A high board under a low ceiling shrinks upward instead of dropping over the rings, and moves to your side when the ceiling is under 35 cm above your eyes. Act 2's board stays under the ceiling.
- **Crack texture**: same pixels, three times faster (nearest cells only), and made while you're on the page instead of on an act's first frame.
- **Damaged records**: a Draft pick of null no longer shows as #0. Time trials without a time and swing tests without a time or bell are skipped.

Tested with full bot runs of every act, bot fights at fixed punch speeds, and the emulated Quest 3. Not tested on a real headset; `SOFT` is the number to tune if real punches read as taps ("HARDER").

## Act intros (Dec 30, 2026)

A few narrated sentences before Acts 1–8, so you know where you are and what the act is for (`STORY`, `story`). They play over the time already there ("Get ready", or the warm-up in Acts 1–3), so no act got longer.

- **When:** the whole intro (`intro1`–`intro8`, 8–10 s) until you've heard or skipped it once in the headset, then a short line (`back1`–`back8`, 2–3 s). "Heard" is per player, in `helldiver.v1.intros`. Settings → Act intros: once (default), every time, off. None in duels, the mix or the strength test. A quick try too short for the whole intro gets the short line.
- **On the board:** the act, the sentence being spoken and "Trigger to skip" (`drawCard`). It works as captions when the voice coach is off. A message of priority 2 or more shows instead, and an urgent spoken cue ends the intro.
- **The world:** the view dims while your height is taken and comes up during the intro (`renderer.toneMappingExposure`), and each act adds one thing (`story.scene`): the breach beats (1), the body builds from the feet up (2, `cut` in `mat.holo`), the six lights wake (3), mist (4), Pax waits by a fire (5), the fire grows and the breathing light rises (6), torches and the trunk (7), the storm (8). Nothing moves your view.
- **After it:** the coach carries on with its usual opening. In Acts 4–8 the "how to" line is left out if there isn't time for it (it's on the board). Act 3's first pattern and Act 1's practice wait for the end.
- **Text:** `lines.json` must hold the same words as `STORY` (one spelling differs on purpose: "Hell-diver", or the voice says "held-iver"). The captions share out the recording's length by the number of letters.

## Graphics pass 3 (Dec 30, 2026)

Staying with three.js: Unreal has no web export, so it would mean a new native app, and its showpiece features aren't made for the headset's chip.

- **Stones** (`crag`): cut flat by twelve planes, dark at the foot, moss, bare or snow on top by vertex color. Two shapes per kind (`stones2`).
- **Campfires**: stacked logs, a ring of stones and a bed of coals, in fewer draws than before. Flames are laid over the view instead of added to it, so they stay orange against snow.
- **Act 2**: a working light on the right half, two bubbling tanks, the carver's drawings, glowing vials, a tray of instruments, and drums that look like drums.
- **Act 3**: a gallery with a gold rail and twelve cloaked Proctors looking down.
- **Act 5**: more moonlight and brighter ground, cold edges on the burnt trunks.
- **Act 8, on the ground**: a darker sky, bigger and denser snow, snow blowing along the ground (`wisp`), Apollo's banners, more torches, snow on the ledges, a trampled path, spears and shields. `thinScenery` drops the blowing snow.
- **Cost**: draw calls are within 4 of before, except Act 8 on the ground (43 → 58). Triangles per eye: Act 3 went from 6,000 to 29,000 (the Proctors), the others gained 11,000 at most. Frame times on the PC were too noisy to compare. Not measured on a headset.

## Skipping sets (Dec 30, 2026)

Asked for after the first real session with the intros ("Works great overall"): Act 2 needs a push-up board, a dumbbell and the Marcy, and they aren't always there.

- **On the page:** Act 2 → "Equipment I have today" (`GEAR`, options `gearBoard`, `gearBell`, `gearMarcy`, remembered per player). `haveGear` leaves those sets, and the strength test's push-ups, out of the plan. Lunges, the plank and the wall-sit need nothing.
- **In the headset:** hold either thumbstick to the right for 1 second (`skipStep`; N on a keyboard), 2 seconds once the set has reps, which then ends with the reps done. The board says so until your first rep. It doesn't work while you're down on the floor (a palm can lean on a stick), and one long hold skips one set only. Bare hands have no stick: use the page.
- **What it means:** a skipped set takes its rest with it, costs and earns nothing, isn't recorded as done, and is listed under "Skipped" in the results (`skipped` in the session record). Skip everything and nothing is saved.
- **Strength test:** a skipped number is saved as `null`, never 0. `lastTests` looks past it for your push-up target and for what a retest has to beat; a first number has nothing to beat. No push-up number yet: sets of 10.

## Third Gemini review, of e488a38 (Dec 30, 2026)

All eight findings were right, and are fixed:

- **HD-01** the first drill's name ran over the start of the drill after a full intro (cut off by "Breathe in" in Act 6): `coach.drill` now says only the name, or nothing, when that's all there's time for.
- **HD-02** the intro stayed silent if "Stand tall" was still being said: `story.begin` stops it first.
- **HD-03** "Helldiver" was said "held-iver": re-recorded (`VOICE_V` and `V` are 10).
- **HD-04** Act 8's shields floated: each sits on its own bit of snow, clear of spears and rocks. **HD-05** the Proctors' hoods went through the dome: the dome is 8% wider. **HD-06** the breathing light froze halfway if you skipped Act 6's intro. **HD-07** Act 2's fallen drum and the short tank pipes. **HD-08** `prewarm` missed the three drawings.

One of its headset warnings doesn't apply: the board's text isn't dimmed during the height count (`toneMapped:false`). It also confirmed that the live game works offline, voice included, which hadn't been checked before.

## Fourth Gemini review, of the skipping changes (Dec 30, 2026)

HD-01 to HD-08 confirmed fixed. Two new findings, both right and fixed:

- **SK-01** a thumbstick still held (or leaned on in push-ups) when a set ended by itself changed the volume as the rest began. `padStep` now ignores a stick that was pushed during a set or round until it goes back to the middle, in every act.
- **SK-02** skipping every set still played the gold sigils, the horn and "headset off, swings". Now the board says "All skipped, nothing saved" for 5 seconds and the session ends without a horn (`emptyAct2`). The results are titled "All sets skipped" or "All tests skipped".

## Music and impact sounds (Dec 30, 2026)

- **The bank** (`bank`): `sound/bank.mp3` (2.3 MB, 89 sounds) and `sound/bank.json` (where each starts, and its note). `sound/make.mjs` makes every sound from scratch: strings, choir, brass, harp, flute, bells, bass, war drums, metal, and the parts of a blow. No downloads and no one else's recordings. Rebuild with `powershell.exe -File sound\make.ps1 -Out <temp folder>`, then raise `VOICE_V` and `V` (now 13): one number covers the coach and the bank.
- **If it can't load**, the old simple music and effects play (`music.play` below its first line, the `tone(...)` half of each effect).
- **Music** (`SCORES`, `music.score`): eight bars of chords, a theme, and drum, bass and string patterns per act, scheduled on the game's beat. The theme plays, rests for eight bars, then returns on another instrument. Act 1's low drum is on every beat, because its hazards are graded on it. Act 6 has no drums.
- **It follows you** (`music.want`, 0 to 1): the kind of phase, plus your streak (5, 10, 20), plus the last 30 seconds of a round (the last third of a short one). Act 2 builds with your reps instead. Each layer has the level it comes in at (`lay(...)`). Ending a streak of 5 or more drops everything but the pulse for a bar (`music.drop`).
- **Bosses** (`BOSS_SCORES`): their own music for the Pit Queen, Pax, Jupiter, Cassius and Aja, also in the daily mix and in duels (`BOSS_ACT`). `music.sting(true)` is the winning cadence, also at the end of an act; `music.sting(false)` plays if the boss is still standing. With the music off, a horn sounds instead.
- **Blows** (`sfx.hit`): a body, a crack, debris and a low boom, mixed by punch speed, a different take each time. Chimes and horns are in the key of the music (`music.key`).
- **Levels**, measured by playing real acts into a file: the music is within 3 dB of the old one, Act 1's full mix is about 3 dB louder, peaks 0.75. `SCORE_VOL` sets the music. It hasn't been judged by ear in a headset.
- **Acts 9–14 (Dec 30, 2026):** six new scores and two boss scores, from the same instruments (`bank.mp3` didn't change). Measured over 24 bars at the same intensity, Acts 9–14 are −26.4 to −30.8 dB (Acts 1–8: −27.2 to −32.3) and the two bosses −27.0 and −27.4 (the old three: −26.2 to −27.2). Peaks 0.38, no clipping. To compare acts, measure the same bars: a short sample can land on a quiet one.

## Fifth Gemini review, of Acts 9–14 (Dec 31, 2026)

Ten findings on `22e11c1`. Each was replayed on that version first. Nine were right and are fixed; B2-06 can't happen in play.

- **B2-01** in flak, standing just outside the outer lane got you past every wall (75% of the points without moving). So did the seam between two lanes (71%), which the review hadn't found. Standing still now gets 17 to 38%, wherever you stand.
- **B2-02** targets could be above a low ceiling: up to 2.4 m under one of 2.2 m. See `reachTop()`. It also covers the bosses' lights and Act 1's two high marks.
- **B2-03** the door stood at a fixed place, so for someone who had drifted back the board was behind it, and re-centering left it behind. Now both follow you.
- **B2-04** one hand waiting at the gold light and the other one cutting got full marks; with the trigger held on the second hand only, nothing happened at all; and a hand resting on the low light counted as a bad cut. If one controller is lost, the other does it all. The wrong hand gets "SAME HAND · HIGH TO LOW".
- **B2-05** with the whip out, hits came from the blade you can't see. Checked: all 21 hits were within 17 cm of the whip as it's drawn.
- **B2-06** a suit shutdown freezing an attack: only a miss drains the suit, and a miss has already ended the attack. None of 66 real shutdowns, in nine acts, caught one in the air. The review had set the suit to zero by hand. Nothing changed.
- **B2-07** two hands held still in front parried 38% of Lorn's cuts and every cross in the duels. Now 0 of 114. Someone who parries from a normal guard gets the lights where they always were.
- **B2-08** "Sophocles", see "The coach's voice".
- **B2-09** a target still in the air when the round ended was counted as one that got away (in the tally, not in the points). A try now counts when it's decided: the cannons, the duels, and Pax and Jupiter, which had the same flaw.
- **B2-10** the raised board was cut off at the top of a 16:9 preview. It's smaller and lower there, and slides along when you step right, away from the scorebug. The headset is as it was.
- **Boss music in the daily mix** (a remark, not a finding): a boss got the background act's music. Fixed with `BOSS_ACT`.

**Does standing still pay anywhere else?** Tried in every drill of Acts 4–14: next to nothing, except Act 8's rings (31%; 49% halfway between two lanes, where you really are inside both). Left as it is.

## How it was tested

Playwright + headless Chrome (SwiftShader): bot runs through every mode in the screen preview, and Meta's IWER emulator (`iwer` on npm, `metaQuest3`, `installRuntime({ forceInstall:true })`) for the real WebXR path, including a fake room module that feeds wall/table planes. Not yet tested on a physical Quest.

**Acts 9–14 (Dec 30, 2026)**, on the final build:
- **Start to finish with the bot** (seconds): Act 9 410, 10 477, 11 462, 12 407, 13 472, 14 473. The older ones again: Act 1 430, 3 478, 4 476, 5 416, 6 473, 7 479, 8 421, mix 430, Carving 276, strength test 179. No errors. A player who never moves also gets through every new act in time, with next to no points.
- **Heights 0.95, 1.15 and 2.0 m:** all the moves can be done (Act 11 too, before the last coach changes).
- **Through the emulated headset's eyes**, VR and mixed reality, with a 2.15 m ceiling in Acts 9, 11, 13 and 14: everything is in view and fits. Also one controller lost, re-centering, a suit shutdown in 11 drills, quitting halfway through a change of place, and a whole family duel with the new drills.
- **Coach:** all 113 cues have a recorded line. What's said was logged and read for a good player and for one who never moves.
- **Offline** (version 12): the page, all 307 lines and the music load with the server off.
- **Not tested:** a real headset, and nobody has listened to the new music and lines by ear.

**After the fifth review (Dec 31, 2026):** every mode start to finish with the bot again: no errors, the longest is Act 7 with 479 s. Both players of a family duel. Heights 0.95, 1.15 and 2.0 m, and tall players under a 2.2 m ceiling: every move can be done. Whip and parries with either controller lost. The door and the flak through the emulated headset's eyes. Offline with version 13. Still no real headset, and nobody has judged the new music by ear.

The bot used to leave its fist out after a strike, so a light in the same spot was a miss (74 to 93% in every act with strikes). That was the bot, not the game: it now pulls back, and scores 100%.

## Next ideas

Tune thresholds, the level-up and level-down limits and the coach's timing from the first tuning reports; cache the baked textures if the Quest's bake time is long.
