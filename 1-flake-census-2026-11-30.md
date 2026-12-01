# Flake census, 2026-11-23 → 11-30 (local 16-shard gate + CI protocol-gate)

Measurement only: nothing edited, pushed or posted. Scratch data (job list, parsed rows, every CI log) is in the session scratchpad and is not kept.

## What was read

- **CI** (`anima-research/eidoverse-worlds`, workflow `protocol-gate`, created ≥ 11-23): 220 runs. Of the 189 that finished, 108 were green and 81 red. 30 were cancelled. The red runs had 246 failed jobs, and I fetched every log with `--allow-escape-sequences`. 245 logs were read. One (job 140721287950, gate-speed, Windows shard 6) returned `BlobNotFound` and is **unread**. 114 of the failed jobs are the `gate (os)` merge jobs, which only restate their shards' failures, so they are not counted twice. 2 were setup failures (`--siblings: cloning agent-framework failed`). That leaves **129 suite failures**.
- **Local** (`gate-ledger.py --days 7` plus my own parse of `~/eido/shard/run-*/shard-*.out`): 386 full gates, 169 of them red, **310 suite reds** (my parse matches the ledger suite for suite). Every local run peaks at load ≈ 50 on 30 cores, so load cannot separate red runs from green ones here. "Tips" below is the ledger's count of distinct branch tips.
- "Fixed" means a fix is on `anima/main`. I checked with `git merge-base --is-ancestor` that **every** red in the class predates the fix, and I counted runs that contain the fix.

## Ranked table (score = failures × distinct branches/tips; ≈ marks an estimate)

| # | class (mechanism) | rows | failures (local + CI) | OS | branches | main? | status | score |
|---|---|---|---|---|---|---|---|---|
| 1 | Suite wall-clock cap too tight under local load | blockers-mutants-a/b/d, inplace | 66 + 0 | local | 26 tips | — | **fixed** (93acd8a5b/fe450808d via #377, 11-29): 0 red in 27 runs since, slowest piece 413 s against 550 | ≈1700 |
| 2 | Upload stream bound read under load | upload-cap "10 MB stream … 413 after 47 pulls" | 33 + 0 | local | 21 | — | **fixed** #374 (11-26): 0/225 | 693 |
| 3 | **Wall-clock thresholds in correctness rows** | scale S3; scripts I1/I3/I5/I8/B5/R5b; waterkind river budget; statecache SC11; oneshot OS4h | 22 + 11 | win, ubu, mac, local | ≈20 | **yes** (S3 b09e06fdc 11-23, R5b bc9b163a4 11-26) | **open**; the timing research covers it | ≈660 |
| 4 | WebSocket read before ready (settings) | settings-panels World Settings tab | 30 + 0 | local | 19 | — | **fixed** #373 (11-26): 1/226 since, triaged REAL (a stub's module moved) | 570 |
| 5 | **CDP evaluation or browser lifetime lost under load** | harness "console/runtime/evaluate errors survive"; party-probe "Promise was collected"; water-cross "browser connection closed"; level-dive | 27 + 3 | local, ubu, mac | ≈18 | no | **open** | ≈540 |
| 6 | WebGPU noise in headless Chrome | comps-parity "no page errors": `Instance dropped in popErrorScope` (local: access-panel ×1) | 1 + 24 | **win only** | 16 | **yes** (bc9b163a4 11-26) | **fixed** #380 (11-30 04:35Z): 0/19 CI runs since | 384 |
| 7 | **Client never boots under load** (read before ready at boot) | "client comes up / boots: 0 sections", "Failed to fetch dynamically imported module" | 18 + 0 | local | ≈14 | — | **open**; local only | ≈250 |
| 8 | **Product load-shedding refusing test traffic** | per-connection server time 3000 ms/10 s (3019–3985 ms): shiplist WB2, agentshove AS7, agenttools AT16g, places, fork-reset; scripting K2/K5 "no sandbox process is ready" | 9 + 5 | win (CI), local | 13 | no | **open** | ≈180 |
| 9 | Process pipe order on Windows | run-client-settle `--import-only … whichever pipe's chunk came first` | 0 + 10 | **win** | 10 | no | **fixed** #389 (11-29): 0/39 | 100 |
| 10 | Test aims or acts before the scene is in place | build-client ST4/ST5 (Windows, 7 jobs; ST5's "Couldn't undo" follows from ST4) | 0 + 7 | win | 7 | no | **fixed** #396 (11-30): 0/11 | 49 |
| 11 | Walk class (separate research) | shiplist WB1 (engine collider bug); agent-mesh-collision (test spawn race) | 1 + 6 | mac (WB1), win | 6 | no | **open**; diagnosed | ≈40 |
| 12 | Reconnect timer read early | agenttools AT15 `{"t0":0,"tries":0}` | 0 + 3 | win, mac | 3 | no | **fixed** #372 (11-29): 0/69 | 9 |
| 13 | Signal-tree teardown race | procgroup PG24 (linux) | 0 + 2 | ubu | 2 | no | fix #395 merged 11-30 19:02Z; only 1 run since, **unconfirmed** | 4 |

**Open classes, in order:** #3 timing thresholds, #5 CDP lifetime, #7 boot under load, #8 load-shedding, #11 walk. On local runs since 11-29 20:00 (36 gates), only 9 single reds remain, each in a different suite. Most of the local load fell to fixes #1, #2 and #4.

## The open classes

### 3. Wall-clock thresholds in correctness rows (open; main affected)
- scale S3: local 10 (7 tips); CI 5 (Windows 3, Ubuntu 2) on hep/at15-latch, xr-confirm ×2, anchor-walk-v2 and **main** b09e06fdc.
- scripts (one-shot `ms <` rows): local 7 (7 tips; I5 ×4, I3/fairness/isolation); CI 4: I3 (ubu, still-room), B5 (mac, pkg-server-tests), **R5b on main** bc9b163a4 (mac), I1 (ubu, xr-confirm).
- waterkind: local 5, `a 513² world-filling forced river analyses within budget (1380 ms ≤ 1200)`.
- statecache SC11 (mac, pg24-race, 11-29): `"maxLag":340.6,"tookMs":3031`. **The known "statecache exits 9 on Windows" did not happen in this window**, locally or in CI.
- oneshot OS4h (mac, 349-bot-followup, 11-29): `"ms":8999` against a 9 s guard. **1 occurrence.**
- **SR2e (WORK_BUDGET 150 ms): 0 in this window**, local and CI.
```
FAIL S3   at 2 000 things every request costs at most 3× what it does at 72 … (over the bound every time: 3 over-bound attempt(s): 22.3 ms, 22.7 ms, 22.3 ms)
```
Fix: as RESEARCH-timing-test-basis-2026-11-29.md says. Count work instead of timing it, keep wall clock only as a hang timeout, and widen real-deadline bounds to where the mutant lands. Add waterkind and SC11 to that list. OS4h needs a guard with tolerance (≥ 9000 − ε), not an exact boundary. Confidence: high on the mechanism; the fix is already designed.

### 5. CDP evaluation or browser lifetime lost under load (open)
- harness: local 17 (11 tips; 13 of them also red "evaluate exceptions are thrown to the caller"); CI 1 (ubu, pkg6). The row reads `browser.events.jsonl` from a child that has already failed. My guess (inferred, **not run**) is that sentinels are still in flight when the child exits, so this is flush-before-exit.
- party-probe `Runtime.evaluate: Promise was collected`: local 6, CI 2 (ubu: xr-confirm, point-shadow-leak). level-dive: local 1, same text.
- water-cross `Runtime.evaluate: browser connection closed`: local 3, all in the 11-28 heavy cluster.
```
✗ X (the stage threw)  Runtime.evaluate: Promise was collected
```
Fix guess (medium-low confidence): in `cdp-pw`, retry an evaluate once when its promise is collected or its context is destroyed (a navigation or GC during the call), and have the harness child flush or close its event log before it exits. Someone should read cdp-pw before trusting this.

### 7. Client never boots under load (open, local only)
13 failing blocks in 11 runs read "0 sections": client-b2 ×4, comps-parity ×2, build-client ×2, and one each in xss-probe, client, shiplist-probe, colour-picker and lock-strength. refusedjoin adds 5 with `TypeError: Failed to fetch dynamically imported module: http://127.0.0.1:9654/lib/…`. **CI: 0.** refusedjoin's other 6 reds (W7, W8, W11/b/c, W12, splash wording) are unclassified.
```
✗ boot: the client comes up  0 sections
```
Fix guess (medium confidence): one shared boot wait that retries a failed module import, or reloads once, and names the failing URL, used by every probe in place of a fixed boot timeout. The static server may also be starved for sockets at load 50; that is worth one measurement.

### 8. Product load-shedding refusing test traffic (open)
CI: 5 jobs on 5 branches, all Windows: `this connection's requests took 3019 ms of the server's time in 10 s (at most 3000; every world shares it)`. They broke setup rows in shiplist WB2, agentshove AS7, agenttools AT16g, places and fork-reset. Local: scripting K2 ×4 and K5 ×5, `failed unavailable: no sandbox process is ready` (8 tips; 0 in CI).

Fix (high confidence for the rate budget, medium for the sandbox pool): the test server sets these rails off, or very wide, the same way scale-check already sets `WORK_BUDGET.ms = Infinity`. Then one row tests each rail on purpose. scripting should wait for a warm spare before K2/K5 rather than racing the pool.

### 11. Walk class: counted, not researched again (see RESEARCH-walk-stop-class-2026-11-30.md)
WB1: CI 5, all macOS, on 5 branches (multimove-v2, pkg-server-tests, pkg7-test-sweeps, translate-quickstart, fly-without-wings); 4 of them show `"x":-0.251`. Local 0. agent-mesh-collision: CI 1 (Windows, xr-layer-from-grant, 11-30) and local 1 (11-23).

## Smaller things I counted

- client-b2 HIS1 "reading the log…": **CI 1** (win, 349-bot-followup, 11-30), local 0. Local client-b2's 4 reds are boot failures (class 7).
- build-client SC2/3/5/6 "Couldn't undo: everything that act touched has been changed": **CI 1** (mac, 349-bot-followup 1ea9107df, 11-30, after #396). One occurrence, so I can't tell a flake from a PR bug yet.
- shiplist macOS singles, one each: D6, EC7, CL1, CB8, F2. client SF3 tooltip: 2 (mac and ubu, 11-29/30, 2 branches); it may be a new row.
- chatbridge rate retry: 1 (win, flakes-1129). CI setup: sibling clone failed ×2 (point-shadow-leak, mac).

## Not flakes (one PR's own reds, or deterministic tree content)

CI: xr-confirm 8 (one PR), pretrans D13 8 (translate-quickstart, d13-merge-base), loading-recovery 3, mv-module 3, scenegraph-scripts 3, command-replies 3 and vocab 3 (each red on all three OSes, one head), point-shadow-leak 2, clone-discard 2, build-client MM30–42 3 (multimove-v2). client ST0/ST1 on 4 branches within 7 minutes on 11-23 00:22Z looks like a shared-base regression burst, not a recurring flake.

Local: hygiene 14 (debt over baseline), mutant-anchors 9 (find text drifted), paths 4, setup 4, nonumber 4, mv-module 4, vocab 3. Their messages name tree content, so I call them branch work. That is inferred from the messages; I did not rerun them.

## Counted vs inferred

**Counted:** every number in the table, the OS splits, the branches, main or not, and the post-fix run counts. Those come from logs and git ancestry. **Inferred:** the class grouping for #5 and #7, every "fix guess", the harness flush mechanism, and the tip counts marked ≈ (I summed per-suite tips that overlap). There are few same-commit reruns locally, so "flake" for a local suite rests on many unrelated tips, not on a red and a green of the same commit.
