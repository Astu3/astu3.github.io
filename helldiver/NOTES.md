# Helldiver Shift — working notes

A Red Rising–inspired fitness game for Adam's Meta Quest 3, played in the Quest browser (WebXR, three.js r170 from jsDelivr). Everything lives in `index.html`: the page (HTML/CSS) and one `<script type="module">` with the game. No build step.

**Spoilers:** Adam is reading *Red Rising* for the first time (as of Dec 18, 2026 he had just reached chapter 13, right after Darrow is carved). Never add story content, names, places or reveals from later in the book. Ask how far he's read before adding anything new from the story.

## Run it

- Screen preview: the "Helldiver Shift" entry in `.claude/launch.json` serves this folder on port 3025 (`npx serve -p 3025 helldiver`). "Preview on this screen" plays with mouse/keyboard.
- Headset: WebXR needs https, so push to GitHub Pages and open `https://astu3.github.io/helldiver/` in the Quest browser.
- Test hooks in the URL: `?autopilot=1` (a bot plays the preview), `?timescale=N` (1–40, speeds up game time), `?preview=1` (short Act 2 plans in the headset). `window.__hd` exposes state for automated checks.

## Act 1 — Helldiver Shift (mixed reality or VR)

- Plan (`buildPlan`): calibrate 5 s → warm-up 3:00 → 16 rounds of 40 s work / 20 s vent (60 s vent after round 8) → Laurel push 3:00 at 1.5× points → break the chains 2×15 → cool-down 3:00. About 27 min. Test run is about 3 min.
- Hazards: pitviper strikes (punch, hand speed ≥0.9 m/s within 0.17 m), gas band (head below 82% of standing eye height when it passes), cave-ins (be ≥0.18 m to the other side when the warning ends), drill the vein (both hands to the high ore, then the low ore).
- Every hazard's moment of truth is snapped to the 128 BPM beat grid (`snapEvent`).
- Scoring: quota vs 8-week average of full shifts; =avg → 20 pts, +15% → 30. Easy shifts are capped at 70% of the average (Mickey's rule → 0 pts if over). Laurel rank = position among all full shifts.
- Room scan: in mixed reality the game requests `plane-detection`, picks the wall straight ahead (1.4–7 m), opens the breach on it, and warns if a wall or furniture is inside the 4.5 ft play square (`processPlanes`). Without a scan the breach sits 3 m ahead.

## Physics and graphics (cosmetic only: nothing here changes a score)

- Rigid bodies (`bodyPool`, `stepBodies`): cave-in rocks, chips, ore shards and broken chain links are pooled instanced meshes (one draw call per kind). They tumble, bounce, roll to a stop, collide with each other, can be swatted by your gauntlets, then sink into the floor.
- Cave-ins: the 7 rocks are held in the ceiling during the warning, then released.
- Pitvipers: one tapered tube body (`tubeGeo`/`writeTube`) that slithers. A hit hands the snake to `flingSnake`: the head takes the punch's speed and direction (`h.vel`, or `h.peakVel` if the hand has stopped), and the body follows on distance constraints, then bounces and flops on the floor.
- Chain (`chain`, `stepChain`): a 16-point rope pinned to the wrists during "break the chains". It glows as it pulls taut, snaps in the middle on each counted rep, and re-forges when your hands come back within 0.3 m.
- Gas: 46 rotating puffs (a patched `PointsMaterial`) that circle in place. Your hands push them aside, and a spring brings them back. They never sink below the duck line.
- Contact shadows (`shadows`): soft dark discs on the floor under snakes, rocks, ore, chain and hands. One instanced draw. They work in mixed reality too.
- Ore veins: crystal seams (`crystalSeams`) with a slow pulse, in the mine walls and the breach tunnel.
- Quest tuning: framebuffer scale 1.15, fixed foveation 1. The game asks for 90 Hz when offered and drops to 72 Hz after two 2-second windows under 82 fps (`perf`, visible at `__hd.fx.perf`).
- Physics runs in equal sub-steps of at most 1/60 s (`stepFx`). Never let a step be a tiny remainder: position-based velocities divide by the step length, and a microsecond step once blew the chain up to NaN at 40× speed.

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
