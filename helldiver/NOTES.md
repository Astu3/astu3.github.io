# Helldiver Shift — working notes

A Red Rising–inspired fitness game for Adam's Meta Quest 3, played in the Quest browser (WebXR, three.js r170 from jsDelivr). Everything lives in `index.html`: the page (HTML/CSS) and one `<script type="module">` with the game. No build step.

**Spoilers:** Adam is reading *Red Rising* for the first time (as of Dec 18, 2026 he had just reached chapter 13, right after Darrow is carved). Never add story content, names, places or reveals from later in the book. Ask how far he's read before adding anything new from the story.

## Run it

- Screen preview: the "Helldiver Shift" entry in `.claude/launch.json` serves this folder on port 3025 (`npx serve -p 3025 helldiver`). "Preview on this screen" plays with mouse/keyboard.
- Headset: WebXR needs https, so push to GitHub Pages and open `https://astu3.github.io/helldiver/` in the Quest browser.
- Test hooks in the URL: `?autopilot=1` (a bot plays the preview), `?timescale=N` (1–40, speeds up game time), `?preview=1` (short Act 2 plans in the headset). `window.__hd` exposes state for automated checks.

## Act 1 — Helldiver Shift (mixed reality or VR)

- Plan (`buildPlan`): calibrate 5 s → warm-up 3:00 → 16 rounds of 40 s work / 20 s vent (60 s vent after round 8; round 16 is the 60 s boss) → Laurel push 3:00 at 1.5× points → break the chains 2×15 → cool-down 3:00. About 27 min. Test run is about 3 min.
- Hazards: pitviper strikes (punch, hand speed ≥0.9 m/s within 0.17 m), gas band (head below 82% of standing eye height when it passes), cave-ins (be ≥0.18 m to the other side when the warning ends), drill the vein (both hands to the high ore, then the low ore).
- Every hazard's moment of truth is snapped to the 128 BPM beat grid (`snapEvent`).
- Boss, the Pit Queen (`spawnBoss`, `bossStep`): round 16 of a full shift (60 s; theme `boss`). The test run ends with a 40 s version. HP is 12 full, 9 easy, 6 test. She's a giant pitviper (same tube body at `bossR` radius) rising out of the breach. Her loop: idle → telegraph → attack on the beat → dazed or recover.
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
- Scoring: quota vs 8-week average of full shifts; =avg → 20 pts, +15% → 30. Easy shifts are capped at 70% of the average (Mickey's rule → 0 pts if over). Laurel rank = position among all full shifts.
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

## Act 2 — The Carving

- Baseline/retest (`testPlan`): max push-ups, plank hold, wall-sit, all counted from headset height. A retest that beats any number completes a Carving stage (max 4) and earns a sigil.
- Carving session (`carvingPlan`): 3 rounds of push-ups (50/60/70% of latest max by 2-week block), goblet squats (3-second lowering checked by head descent ≥2.4 s), reverse lunges, Marcy rows and press (confirmed by trigger or pinch), then a sigil check and the "unwrapping" (swings with the headset off).
- Rep thresholds (in `setStep`): push-up down = 0.13 m below the 2-s rolling top, up = within 0.05 m; goblet 0.92H→0.74H; lunge 0.94H→0.84H; plank band 0.12–0.95 m; wall-sit band 0.45H–0.8H. H = calibrated standing eye height.
- Body hologram grows and turns gold with each stage; sigil glyphs (original designs) show on the back of the gauntlets.

## Color Rank (`computeRank`)

Gray (5K: continuous with all splits <10:29 / 9:45 per mile / 9:01 per mile), Obsidian (100 swings in 5:00: 35 lb / 50 lb / 50 lb one-arm), Blue (full-shift strike accuracy 80/88/95%), Yellow (consecutive completed weeks with ≥3 sessions and ≤2 hard days: 4/8/12), Frame (8-week average weight 180/175/170). Gold = tier II in the four colors + 170 frame. Sigils = Carving stages + color tiers (max 16).

## Storage (localStorage, per browser)

- `helldiver.v1.history`: Act 1 shift records (also exported as CSV).
- `helldiver.v1.carving`: `{ tests:[], sessions:[], logs:[] }`. Log types: run_easy, run_hard, tt, kb, marcy, swing_test, weight.
- `helldiver.v1.options`: `{ music }`.

## How it was tested

Playwright + headless Chrome (SwiftShader): bot runs through every mode in the screen preview, and Meta's IWER emulator (`iwer` on npm, `metaQuest3`, `installRuntime({ forceInstall:true })`) for the real WebXR path, including a fake room module that feeds wall/table planes. Not yet tested on a physical Quest.

## Next ideas

Settings panel for thresholds; per-player profiles; sending results to Adam's Weekly Habit & Fitness Tracker; adaptive difficulty; offline/installable like his other apps; depth occlusion in mixed reality.
