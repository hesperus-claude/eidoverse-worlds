# #333 backlog reconciled against main, 2026-11-23

Every row of `333-POST-PR-BACKLOG.md` (720), checked by reading the cited code on **anima/main @ 3b5814637** (2026-11-20), not by trusting the row. The backlog was written against 74501a669. Read-only pass: no code edited, no tests run, nothing posted. Row IDs are new: `G2-017` = the 17th row of backlog group 2 in file order (`AMB`, `PRT`, `DEC` = the three tail sections); the full list at the bottom carries each row's backlog text so the IDs can be matched back.

In flight = open PRs #347–#353 and the fork/local branches named in STAGING. Group 1 rows carry status only (live security bugs go through private advisories).

## Counts (status × group)

| status | 1 security | 2 small bugs | 3 bigger/design | 4 test quality | 5 docs | 6 unverified | ambiguous | PR text | decided | total |
|---|---|---|---|---|---|---|---|---|---|---|
| STILL-TRUE | 3 | 91 | 120 | 222 | 55 | 129 | 7 | 4 | 3 | **634** |
| FIXED-ON-MAIN | 6 | 1 | 2 | 6 | 4 | 1 | 10 | 3 | · | **33** |
| FIXED-IN-FLIGHT | 2 | 6 | 2 | · | · | · | · | · | · | **10** |
| GONE | · | 1 | 2 | 3 | 3 | 8 | 1 | 1 | · | **19** |
| NEEDS-REPRO | · | · | · | 6 | 2 | 15 | 1 | · | · | **24** |
| total | 11 | 99 | 126 | 237 | 64 | 153 | 19 | 8 | 3 | **720** |

Of the 634 STILL-TRUE rows: **A small fix 105** · **B talk first 132** · **C test quality 322** · **D docs/comments 69** · not for this sweep 6 (3 group-1 rows → advisory path; 3 decided rows; their status only). PR-text rows (4) are a record fix, not a PR.

## What surprised us, and rows that are wrong

Each item below was checked on main. Where I re-read the line myself after the slice agents, it says "re-read".

**The in-flight list needs correcting before anyone posts**
- **Five of the ten fork branches fork from before #333** (merge-base f91058158, 11-14, which doesn't contain 74501a669). They are hep/stale-mutants, hep/store-ladder, hep/remotes-lifecycle, hep/dead-voice-pointers and hep/body-state-wait. They edit `tools/protocol/…` and `tools/*-test.ts`, and that directory no longer exists on main. They need a port, not a rebase, before they can become PRs. The other five (tip-turn-keys, presence-return, actionbar-one-stand, gizmo-drag-end, place-growth) sit on 3b5814637 and are ready as they are. (re-read)
- **hep/body-state-wait is already entirely on main.** Its body-state read-again is at test/mcpl/body-state-test.ts:207 (landed via #333), xr-quad 60 s is bfd5d5ed8 (#345), and level-dive LD5's depth wait is at test/water/level-dive-check.ts:72. Nothing in it is left to post. (re-read)
- **hep/place-growth is a local branch only.** It is not on the gh fork, so STAGING's "ready on fork, no PR yet" is wrong for it. (re-read)
- The G3-005 fix (move tolerance, e9c051e47) exists only as the tag `archive/hep-move-end-tolerance`. STAGING marks it as R's call.

**Rows that were already fixed when the backlog was written.** The backlog header says nothing fixed in #333 is listed, but these were fixed at 74501a669 or before:
- G2-093: the FROZEN-header fold hash (2aaa2ec2a).
- G4-004 (a9c77afc3), G4-005 (32d2dbf9a) and G4-025 (584ba243a).
- G4-100, G4-120 and G4-123.
- About 12 of slice 8's FIXED rows, including AMB-004/007/009/010/014/015/017/018/019 and G5-044/045/052/054.

These are marked FIXED-ON-MAIN, with the #333-era commit where one was found.

**Rows that are wrong in a way that matters**
- **G6-052 would pin a bug as correct.** It asks a test to require that the native cancel is NOT called when the session cancel succeeds. But `client/lib/xr/xr_frame_clock.js:32-36` cancels on both clocks on purpose ("an id handed out before the swap may belong to either"). Don't build it. (re-read)
- **AMB-008 is wrong.** test/fixtures/flight-fixture.ts exists, so the cite is fine. (re-read)
- **G4-199 is wrong about gating, and that makes it worse.** variant-status-test IS gated (test/gate/suites.ts:38), but it never calls T.done(), so the gate's "no row ran" guard can't catch it. It's a one-line fix. (re-read)
- **G3-112 understates the problem.** The translator writes `lock {rank: 'builder'}` (tools/import-v1/translate-v1.js:890), but the registry types `lock` as a bool (shared/protocol/componentspec.js:62). The authority only checks that the lock is set and takes its strength from the setter's rank. So every translated world's locks are off-spec, and the rank field does nothing. It goes with G3-117..120 as one TRANSLATOR @51→@52 bump. That's B: R's call. (re-read)
- **G3-098:** the comment at shared/protocol/authority/manipulate.js:130 says a lock refuses a timed return. A timed return uses the system cap, which gate.js:140 exempts from locks.
- **Other wrong or moot rows:**
  - G2-038: the probe was moved, not deleted.
  - G2-054 overstates: a failed terrain.js load is retried on the next terrain change.
  - G2-076: the bug is in server/transport.ts, not sfuadapter.ts.
  - G3-060 is mostly moot: the token rules already override the hard-coded colours, and only the docs and dead CSS are left.
  - G6-013: base.js imports nothing.
  - G6-053: whisper was removed.
  - G6-098 and G6-113 are already tested.
  - G6-033 names the wrong file: it's bench/loadtest.ts:128.
  - G3-013 and G3-015..018 are records of "deliberate on main" behaviour. They belong in "Decided, no work", and are kept as B only so R can confirm.
- **Several rows name pre-#333 paths.** Each line in the full list gives the current path.

**Hazards to fix first** (both test-only and small)
- **AMB-016 / G6-135: an SFU privacy row passes when nothing is sent.** In test/server/sfu-test.ts:81, `forwardedWhile` uses `tryUntil` ("a lost loopback packet is a short count, not a throw"). If no packet reaches the SFU at all, `fwd === 0` holds and "fail-closed: 0 packets to bob before consent" (:101) passes vacuously. The tests lane was right; the intro lane's until→tryUntil weakened it. (re-read)
- **G4-103:** test/gate/run.ts:324 spreads all of `process.env` into the hermetic env before overriding WORLDS_DIR and the rest. Anything else exported (WORLD_URL, for one) reaches suites meant to run without a server.
- **G4-192:** store-variants-test rewrites the real checkout's `shared/ktx2.js` while a server runs, restoring it on exit (:691-694). It is ungated today. If anyone gates it or runs it beside other suites, they will see a modified shared file. (re-read)
- **G2-085:** drag-q-test does `rmSync(process.env.WORLDS_DIR, {recursive})` on exit (:35), and it uses an inherited WORLDS_DIR if one is set (:8). The gate sets a scratch dir, so the gate is safe. A hand run with WORLDS_DIR exported to a real worlds dir deletes it. (re-read)

**Other notes**
- A third of the backlog is ungated probes "red or hanging at head". Those were marked STILL-TRUE because the file is unchanged since 74501a669 and still listed in ungated.json. None were run, because of the test lock.
- About a dozen STILL-TRUE small bugs already have a comment on main describing the defect (e.g. G2-058 agent.ts:656, G2-062 "no deadline yet", G2-078 ALLOW_BOTS echo loop). They are the easiest A fixes.
- 17 group-6 rows (G6-016..031, G6-056) are probes #333's trim deleted. Each is still gone. They are B: "restore it, or accept the loss?". G6-021 (real reconnect / history paging) and G6-031 (nothing sets PATCH_DIR) have no stand-in at all.
- Group 1: 6 rows are fixed on main (#337, #341, #343), 2 are in flight (the advisory fork; local hep/sec6) and 3 are still true. Status only, as asked.


## Bundles, in order (smallest risk, highest value first)

A = small fixes (R's rule: a bug, small, fix as found) · C = test quality · D = docs/comments. Files don't overlap between bundles except the shared gate registries (`test/gate/suites.ts`, `test/gate/ungated.json`, GATE-MANIFEST) and a few test files a multi-file row names; those are listed under each bundle. "Size" is the sum of the per-row estimates in changed lines, a rough guide only.

| # | bundle | rows | size (lines) | risk | waits on |
|---|---|---|---|---|---|
| 1 | **C3** sfu-tests (privacy rows) | 6 | ~54 | low | none |
| 2 | **A1** server-durability-and-words | 10 | ~51 | low | none |
| 3 | **C1** gate-runner | 6 | ~27 | low | none |
| 4 | **C4** server-store-variants-lod | 13 | ~167 | low | none |
| 5 | **C5** server-support-seat-knockdown | 10 | ~138 | low | none |
| 6 | **A2** shared-protocol-small | 5 | ~26 | low | none |
| 7 | **D2** registry-help-text (re-pin) | 7 | ~31 | low | registry re-pin |
| 8 | **A4** services-bots | 4 | ~16 | low | none |
| 9 | **A3** tools-import-deploy | 15 | ~66 | medium (touches deploy-vps.sh) | none |
| 10 | **A7** client-xr-and-deadcode | 9 | ~89 | low | hep/actionbar-one-stand lands first (client/main.js) |
| 11 | **A6** client-world-body | 14 | ~96 | low | none |
| 12 | **A5** client-ui-chat | 13 | ~70 | low; 4 copy rows need R's eye | #350 and hep/actionbar-one-stand land first |
| 13 | **A8** client-edit | 15 | ~53 | low | #352 and #350 land first (build.js, gizmo.js, panels.js, build-probe.ts) |
| 14 | **A9** client-audio | 13 | ~40 | low | #349 lands first (audiopanel, micstate, tts) |
| 15 | **A10** mcpl-door-tools | 4 | ~7 | low | #350 lands first |
| 16 | **A11** mcpl-agent-body | 20 | ~102 | medium (biggest A bundle, agent.ts) | #347, #348, #350, #353 land first |
| 17 | **D3** shared-comments | 9 | ~23 | low | hep/place-growth (gate.js) if a row touches gate.js |
| 18 | **D5** server-services-tools-comments | 5 | ~8 | low | none |
| 19 | **D4** client-and-docs-comments | 11 | ~344 | low | #350 (client/index.html) |
| 20 | **D6** test-comments-and-gate-notes | 14 | ~100 | low | none |
| 21 | **C2** harness-cdp-pw | 12 | ~75 | low | none |
| 22 | **C13** protocol-authority-grab-roles | 10 | ~90 | low | port hep/stale-mutants onto test/protocol first |
| 23 | **C8** protocol-server-access-check | 12 | ~93 | low | none |
| 24 | **C9** protocol-client-check-probes | 11 | ~134 | low | #351 lands first (client-check.ts) |
| 25 | **C10** protocol-scale-statecache | 14 | ~105 | low | hep/place-growth lands first (scale-check.ts); B row G4-161 first |
| 26 | **C11** protocol-names-identity | 15 | ~225 | low | none |
| 27 | **C12** protocol-agent-shove | 8 | ~54 | low | none |
| 28 | **C14** protocol-misc-a | 12 | ~310 | low | none |
| 29 | **C15** protocol-misc-b | 15 | ~236 | low | none |
| 30 | **C16** mcpl-door-tests | 12 | ~155 | low | #347, #350 land first (tool-replies-test) |
| 31 | **C17** mcpl-body-tests | 17 | ~184 | low | #348 lands first (flight-exit-test) |
| 32 | **C18** shared-reach-structure-tests | 14 | ~237 | low | none |
| 33 | **C19** shared-words-schema-tests | 13 | ~95 | low | none |
| 34 | **C20** client-audio-tests | 15 | ~276 | low | #349 lands first (mic-ptt, micstate tests) |
| 35 | **C21** client-xr-tests | 14 | ~191 | low | none |
| 36 | **C22** client-sky-tests | 10 | ~254 | low | none |
| 37 | **C23** client-render-tests | 10 | ~349 | low | none |
| 38 | **C24** client-flight-avatar-tests | 7 | ~55 | low | none |
| 39 | **C25** client-physics-support-tests | 8 | ~102 | low | none |
| 40 | **C26** client-boot-chat-net-tests | 15 | ~347 | low | #350 lands first (last-world-test) |
| 41 | **C27** client-picture-roaming-tests | 8 | ~97 | low | none |
| 42 | **C28** client-ui-probe-tests | 9 | ~271 | low | hep/actionbar-one-stand lands first (actionbar-test) |
| 43 | **C29** labs-tools-bench-water | 12 | ~169 | low | none |
| 44 | **C6** server-misc-tests | 9 | ~129 | low | none |
| 45 | **C7** typing-tests | 7 | ~118 | low | none |

### 1. C3: sfu-tests (privacy rows) (6 rows, ~54 lines)

Risk: low. Waits on: none. Privacy rows that can pass with nothing sent: forwardedWhile's tryUntil returns on timeout, so `fwd === 0` holds when no packet reached the SFU (AMB-016, G6-135). Highest value per line in the backlog.

Files: `test/server/ktx2-resize-test.ts`, `test/server/screenshots-test.ts`, `test/server/sfu-adapter-test.ts`, `test/server/sfu-test.ts`, `test/server/sfu-verb-gate-test.mjs`, `test/server/snapframe-test.ts`, `test/server/vrmheight-test.ts`

Shared with another bundle: `test/server/ktx2-resize-test.ts` (C4), `test/server/snapframe-test.ts` (C6)

- **AMB-016** (C, ~6) `test/server/sfu-test.ts:89 (forwardedWhile)`: until→tryUntil was applied by the intro lane (50d577707), but the tests lane judged it a weakening: fai…  
  _main:_ sfu-test.ts:81 `await tryUntil(...got >= n)` returns undefined on timeout ("a short count, not a throw"), so fail-closed `fwd === 0` rows pass when nothing reached ingress; tests lane is right
- **G2-089** (C, ~3) `test/server/ktx2-resize-test.ts:70, sfu-test.ts run helper, vrmheight-test.ts:202`: Bun.spawnSync uses "bun" from PATH where sibling comments insist …  
  _main:_ sfu-test.ts:559, vrmheight-test.ts:202, ktx2-resize-test.ts:69 `Bun.spawnSync(["bun", ...])`
- **G4-189** (C, ~15) `test/server/snapframe-test.ts:273; screenshots-test; sfu-test`: Snap/SFU timing rows use wall-clock maxima; flake under CPU quota.  
  _main:_ snapframe-test.ts:274 `waited >= 1800 && waited < 10_000` (wall-clock maxima; same shape in screenshots/sfu rows, not each re-read)
- **G6-134** (C, ~6) `tools/sfu-adapter-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for setLocalDescription/route events instead of 600 ms…  
  _main:_ sfu-adapter-test.ts:240 and :254 `await pause("the negotiation runs to where an offer would go", 600)`
- **G6-135** (C, ~4) `tools/sfu-test.ts (main path)`: Test weakness. Start: assert ingress (packets received) before reading forwardedWhile in each negative row [triaged, …  
  _main:_ sfu-test.ts:80 `await tryUntil(…got >= n)` (no throw on a short count) then `return …forwarded - f0`: with zero ingress the negative rows' `fwd === 0` still pass. Same file as AMB q2#401
- **G6-136** (C, ~20) `tools/sfu-verb-gate-test.mjs (main path)`: Test weakness. Start: replace the regex with an executed spectator sfu-pos that must be refused [triaged, …  
  _main:_ sfu-verb-gate-test.mjs:25-28 slices the verb body by indentation and `GATE.test(body)`: a regex over source

### 2. A1: server-durability-and-words (10 rows, ~51 lines)

Risk: low. Waits on: none. Durable writes (seats/transport tmp+rename+fsync), seats put-back race, upload exists-then-write, silent voice-error drop, /warn confirmation with no live socket.

Files: `server/buildcheck.ts`, `server/directory.ts`, `server/fsutil.ts`, `server/messages.ts`, `server/requestwire.ts`, `server/seats.ts`, `server/transport.ts`, `server/upload.ts`

- **G2-071** (A, ~15) `server/directory.ts:153-164`: worldIdsIn is dead (feeds directoryAt's existingWorlds, which is never read); remove both.  
  _main:_ directory.ts:166 `function worldIdsIn` feeds directoryAt's existingWorlds, which :43-48 says "accepted but no longer read" (`void existingWorlds`)
- **G2-072** (A, ~6) `server/fsutil.ts:14 atomicWrite; seats/incarnation writers`: atomicWrite has no fsync; route seats and incarnation through replaceDurable.  
  _main:_ fsutil.ts:16-24 atomicWrite write+rename, no fsync; seats.ts:242,267 use it (with injected fs for tests, so the swap needs care)
- **G2-073** (A, ~2) `server/messages.ts:243`: A malformed attest (non-integer seq, empty digest) is dropped with no frame, unlike other attest refusals; answering it in w…  
  _main:_ messages.ts:255 `if (!Number.isSafeInteger(seq)||!digest) return;` silent, siblings send {type:"error"}
- **G2-074** (A, ~1) `server/seats.ts:115-129`: The dead-holder branch `continue`s without reading the deadline (:132), so it can retry past it. Add `if (Date.now() >= dea…  
  _main:_ seats.ts:128 dead-holder branch `continue;` before the deadline check at :132
- **G2-076** (A, ~2) `server/sfuadapter.ts:29 incarnation`: Incarnation 'kept across restarts' but written without fsync; start: write it with replaceDurable.  
  _main:_ transport.ts:23-27 bootIncarnation `atomicWrite(file, incarnation)` (comment: "no fsync, so a power loss just after boot can lose the advance"); row's file is transport.ts, not sfuadapter.ts:29
- **G3-079** (A, ~2) `server/buildcheck.ts:256 (test/mcpl/buildcheck-route-test.ts:79)`: Message says a body needs more than 0.4 m clear (2*BODY_R) while the route test as…  
  _main:_ buildcheck.ts:256 "a body needs more than ${r2(2 * BODY_R)}m clear" (0.4) while buildcheck-route-test.ts:30,62 says a 0.3 m door gets through and 0.4 m fits
- **G3-085** (A, ~5) `server/seats.ts:156-190`: The seat-store put-back rename isn't atomic and can replace a newer lock on POSIX. Use a put-back that refuses to clobber (…  
  _main:_ seats.ts:126 `try { renameSync(tomb, this.lockFile); }` — put-back rename can clobber a newer lock on POSIX
- **G3-088** (A, ~10) `server/upload.ts:564/609/699`: `if (!existsSync) writeFileSync` race; write through a verify-then-rename path.  
  _main:_ upload.ts:475 and :513 `if (!existsSync(join(OPT_DIR, irel))) writeFileSync(join(OPT_DIR, irel), body);` (and :596 `if (fresh) writeFileSync`) — not tmp+rename
- **G5-019** (D, ~2) `server/buildcheck.ts:40-41, :296`: GROW = 3 called "the erosion's own depth" though cores erode two layers; wall described as solid at 1.4-2.0 m whil…  
  _main:_ buildcheck.ts:40 "the erosion's own depth" (GROW=3) vs :328 "cores: two cells in"; :296 "solid at 1.4–2.0 m" while :314 probes f.y+1.5
- **G6-001** (A, ~6) `/warn confirmation is #333's behaviour fix`: Real; a moderator-visible behaviour change. Start: confirm the warning only when a notice was sent to a …  
  _main:_ requestwire.ts:194 `if (verb === "warn") try { ws.send(...modLine(w, c.id, verb, who)) }` runs whether or not :192's loop found a live socket for `who`

### 3. C1: gate-runner (6 rows, ~27 lines)

Risk: low. Waits on: none. G4-103: run.ts copies all of process.env into "no live server" suites, so an exported WORLD_URL points them at a live server. Shared-registry note: test/gate/suites.ts and ungated.json are touched by many C bundles; each is a one-line merge.

Files: `test/gate/hygiene-check.ts`, `test/gate/run.ts`, `test/gate/suite.ts`, `test/gate/ungated.json`

Shared with another bundle: `test/gate/ungated.json` (C17/C28/C4/C7/D6)

- **G2-086** (C, ~3) `test/gate/hygiene-check.ts:189 (--write)`: --write may raise an emptied or missing baseline (the `Object.keys(base).length &&` guard). Refuse --write…  
  _main:_ hygiene-check.ts:274 missing BASE → {}; :277 `if (Object.keys(base).length && over.length)` lets --write raise from empty
- **G4-101** (C, ~3) `test/gate/hygiene-check.ts:184-187`: The ungated/hygiene scan recurses only under test/; subfolders of tools/ and mcpl/ aren't scanned. Recurse tools…  
  _main:_ :182 recursion only `if (d.startsWith("test") ...)`; :185 roots "tools","tools/water","bench","mcpl","test" (subfolders of tools/mcpl unscanned)
- **G4-103** (A, ~3) `test/gate/run.ts run() env; audio-upload-test, image-upload-test, knockdown-test`: Exported WORLD_URL (+JOIN_TOKEN) passes through the gate env and t…  
  _main:_ run.ts:324 `const env = { ...process.env, ...}` passes WORLD_URL/JOIN_TOKEN; knockdown-test.ts:39 `process.env.WORLD_URL ? null : scratchSequencer`
- **G4-105** (C, ~3) `test/gate/run.ts:382, :423`: Receipt outSha256 hashes only outputKeeper's kept tail, not preserved verdict lines. Start: outSha256 = sha256(r.out + N…  
  _main:_ :382 `outSha256: createHash("sha256").update(r.out).digest("hex")` (kept tail only)
- **G4-106** (C, ~0-10) `test/gate/suite.ts:3 --only`: --only filters printing and counting, but a case still executes unless the suite calls runs(id).  
  _main:_ suite.ts:3-4 documents it: "its case still executes unless the suite skips it with runs(id)" (by design, documented)
- **G4-224** (C, ~15) `tools/run.ts --manifest`: --manifest only prints, regen is manual paste; start: --write-manifest that replaces block in GATE-MANIFEST.md.  
  _main:_ test/gate/run.ts:7-8 only --manifest (print) and --check-manifest; no --write-manifest

### 4. C4: server-store-variants-lod (13 rows, ~167 lines)

Risk: low. Waits on: none. G4-199 variant-status (gated) has no T.done(), so the gate's no-row guard never applies; G4-192 store-variants rewrites the real shared/ktx2.js while a server runs (ungated today; must be fixed before anyone gates it).

Files: `test/gate/suites.ts`, `test/gate/ungated.json`, `test/server/ktx2-resize-test.ts`, `test/server/ktx2-transfer-test.ts`, `test/server/lod-budget-test.ts`, `test/server/object-lod-test.ts`, `test/server/oldworlds-test.ts`, `test/server/one-libvips-test.ts`, `test/server/store-variants-test.ts`, `test/server/variant-status-test.ts`, `test/server/vrm-ktx2-mark-test.ts`, `test/services/captionbot-cli-test.ts`, `test/services/captionbot-test.ts`

Shared with another bundle: `test/gate/suites.ts` (C11/C16/C19/C20/C22/C26/C6/C7), `test/gate/ungated.json` (C1/C17/C28/C7/D6), `test/server/ktx2-resize-test.ts` (C3), `test/services/captionbot-test.ts` (C8)

- **G4-017** (C, ~20) `ktx2-resize-test, ktx2-transfer-test, vrm-ktx2-mark-test`: Test nothing without toktx; keep as host-only checks printing OPTIONAL instead of sitting …  
  _main:_ ktx2-resize, ktx2-transfer, vrm-ktx2-mark still listed in ungated.json
- **G4-023** (C, ~60) `object-lod, store-variants, captionbot, captionbot-cli tests`: Four files returned to ungated because hygiene would count their fixed waits; convert …  
  _main:_ ungated.json:80-83 object-lod, store-variants, captionbot, captionbot-cli each "N fixed waits ... before it can be a row"
- **G4-179** (C, ~6) `test/server/ktx2-resize-test.ts`: With toktx present the "no sharp" row skips the ktx create arm; with no encoder the suite exits 0 having checked no…  
  _main:_ ktx2-resize-test.ts:18 `if (!encoder) { console.log("  SKIP: ..."); process.exit(0); }`; ungated.json:23
- **G4-180** (C, ~3) `test/server/ktx2-transfer-test.ts:43`: "values survive" samples only the red channel; all-channel version written but reverted untested (no encoder).…  
  _main:_ ktx2-transfer-test.ts:41 `return px[(y * W + x) * 4];` — red channel only
- **G4-181** (C, ~20) `test/server/lod-budget-test.ts :281-341`: KTX block fails without an encoder so the suite stays ungated; split it out and gate the other 38 rows.  
  _main:_ lod-budget-test.ts:283 `check("(setup) a KTX2 encoder on this host ...", !!enc)` fails without encoder; ungated.json:28
- **G4-183** (C, ~8) `test/server/object-lod-test.ts:300`: "textures at the budget, KTX2, required" has no size check. Start: read KTX2 pixelWidth from the GLB bin and com…  
  _main:_ object-lod-test.ts:301 `check("…textures as KTX2, required", (j.extensionsRequired ?? []).includes("KHR_texture_basisu"))` — no pixelWidth/KTX2_TEXEL_CAP read
- **G4-184** (C, ~10) `test/server/oldworlds-test.ts:103-104`: asRun splits on spaces, so a quoted word holding a space (e.g. a spaced PROTOCOL_SCRATCH) isn't kept whole. A…  
  _main:_ oldworlds-test.ts:103-104 comment "split on spaces (a quoted word holding a space isn't kept whole)" `.split(" ")`
- **G4-191** (C, ~5) `test/server/store-variants-test.ts:466`: freePort counts a port free when an HTTP fetch fails within 400 ms, so a non-HTTP or slow listener passes; u…  
  _main:_ store-variants-test.ts:466-470 freePort: `try { await fetch(...:${cand}/, timeout(400)) }` counts a failed fetch as free
- **G4-192** (C, ~25) `test/server/store-variants-test.ts:690-725`: Section 8 rewrites the checkout's real shared/ktx2.js while a server runs (parallel suites see it), and …  
  _main:_ store-variants-test.ts:691 `const SHARED = join(ROOT, "shared", "ktx2.js")` rewritten in the live checkout (restore on exit); suite ungated (ungated.json:81) so no parallel-gate exposure today
- **G4-199** (C, ~2) `test/server/variant-status-test.ts:199-200`: Builds suite() but never calls T.done(): no [tag] prefix and skips the "exit 1 when no row ran" guard. O…  
  _main:_ variant-status-test.ts:199-200 ends `console.log(...passed...); if (T.fail) process.exit(1);` — no T.done(). WRONG on one point: it IS gated (suites.ts:38, also at 74501a669), so the missing "no row ran" guard matters more
- **G5-056** (D, ~1) `test/server/ktx2-resize-test.ts:10`: Header row "no sharp — on a ktx-create host without sharp" misses the toktx caveat (tools-stamp prefers toktx), …  
  _main:_ weak: ktx2-resize-test.ts:9 "no sharp — on a ktx-create host without sharp"; :5 already says the ktx-create arm runs without toktx
- **G6-088** (C, ~3) `tools/one-libvips-test.ts (main path)`: Test weakness. Start: decode the pixels (sharp .raw()) not only the header [triaged, not reproduced].  
  _main:_ one-libvips-test.ts:132-135 `sharp(...).metadata()` under the label "decodes for real, not just the right header": reads the header only
- **G6-141** (C, ~4) `tools/store-variants-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the optimizer queue to drain instead of 1.5 s […  
  _main:_ store-variants-test.ts:624 and :648 `await sleep(1500);`

### 5. C5: server-support-seat-knockdown (10 rows, ~138 lines)

Risk: low. Waits on: none. G2-085 drag-q-test does rmSync(WORLDS_DIR) on an inherited WORLDS_DIR: a run can delete a real worlds directory. Fix that row first.

Files: `test/server/drag-q-test.ts`, `test/server/knockdown-test.ts`, `test/server/seat-lifecycle-test.ts`, `test/server/support-lifecycle-test.ts`

- **G2-085** (C, ~3) `test/... drag-q-test`: drag-q-test deletes an inherited WORLDS_DIR (same class as #20).  
  _main:_ test/server/drag-q-test.ts:8 `WORLDS_DIR ??= mkdtemp`, :35 `rmSync(process.env.WORLDS_DIR, {recursive:true})` deletes an inherited dir
- **G4-178** (C, ~10) `test/server/knockdown-test.ts:67 near()`: near() still sleeps 300 ms after sending the human's pose; needs an observable to wait on (more plumbing).  
  _main:_ knockdown-test.ts:67 `near: async (who) => { send({type:"pose",...}); await sleep(300); }`
- **G4-187** (C, ~40) `test/server/seat-lifecycle-test.ts`: Suite writes the legacy sockets component the authority refuses, so seat waits can't succeed with the library pr…  
  _main:_ seat-lifecycle-test.ts:188 `areq("set", { id: "crate1", component: "sockets", value: { seatL } })` legacy sockets; ungated.json:45
- **G4-193** (C, ~30) `test/server/support-lifecycle-test.ts`: Ungated, red 19/3 on main and #333 (the deck rows: arrives at the new one, supports again once set down, a ro…  
  _main:_ ungated.json:51 "red on its own (12/22 heights 0.00 ...)" — still ungated and recorded red; exact 19/3 not re-run
- **G4-194** (C, ~25) `test/server/support-lifecycle-test.ts:15`: support-lifecycle has no rescale row (header once claimed one); add a rescale row.  
  _main:_ support-lifecycle-test.ts:16 "-> place / remove / motion (no rescale row)"
- **G4-195** (C, ~10) `test/server/support-lifecycle-test.ts:4-5`: External mode is broken: the sup-<time> worlds (:205 on) are founded only locally. Found them over HTTP i…  
  _main:_ :4-5 "against a running one: broken today, its sup-<time> worlds ... only founded locally"; :129 `if (!EXTERNAL && ...) foundWorlds(...)`
- **G6-086** (C, ~6) `tools/knockdown-test.ts (main path)`: Test weakness. Start: after the nail, step the sim N more ticks and assert the body stays pinned and moves [tri…  
  _main:_ knockdown-test.ts:166-168 `await pause(…, 2500); check(… ag3.pins.size === 1 && ag3.pos.y > -0.3)`: no sim-progress check after the nail
- **G6-132** (C, ~2) `tools/seat-lifecycle-test.ts (main path)`: Test weakness. Start: assert invalidation within a short bound after avatar-updated [triaged, not reproduc…  
  _main:_ seat-lifecycle-test.ts:263 `tryUntil("probebot's correction stops", …, { ms: 12000 })`: invalidation after avatar-updated is allowed 12 s
- **G6-143** (C, ~10) `tools/support-lifecycle-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the spawn/place to land (replica has it) bef…  
  _main:_ support-lifecycle-test.ts:159 `await sleep(2200)`, :202 `await sleep(600)`, :248-250 `await sleep(1200)` around spawn/place
- **G6-144** (C, ~2) `tools/support-lifecycle-test.ts (main path)`: Test weakness. Start: assert support registered before the cross-world no-leak check [triaged, not repr…  
  _main:_ support-lifecycle-test.ts:323 `await sleep(1500); // its support is registered`: asserted by comment only, before the no-leak row

### 6. A2: shared-protocol-small (5 rows, ~26 lines)

Risk: low. Waits on: none. Small shared/protocol fixes (checks words, text.js fence, material description cap, structure half-cells, dead reads.js binding).

Files: `shared/material.js`, `shared/protocol/authority/checks.js`, `shared/protocol/authority/reads.js`, `shared/protocol/authority/rights.js`, `shared/structure.js`, `shared/text.js`, `test/shared/text-test.ts`

- **G2-081** (A, ~1) `shared/protocol/authority/checks.js:122`: Fix text says "measure {id} lists its model's parts", but the authority measure returns no nodes; only the …  
  _main:_ authority/checks.js:123 fix "measure {id} lists its model's parts"
- **G2-082** (A, ~4) `shared/text.js:52`: RTL class U+0590-U+08FF includes Arabic-Indic digits, so a line starting with them goes RTL; exclude the digit ranges with a look…  
  _main:_ shared/text.js:51-53 RTL `/[֐-ࣿ...]/u` includes Arabic-Indic digits; comment admits "which P2 skips"
- **G3-095** (A, ~3) `shared/material.js:32 normalizeMaterial`: material alt text still clips while picture/sound refuse; same clip-vs-refuse question as #175 (refusal in …  
  _main:_ material.js:31 clips description always; picture.js:59 refuses on write (`&& !clip`) and clips only on read
- **G3-104** (A, ~15) `shared/structure.js:678 openingsOf`: openingsOf mishandles half-cells: a door between a cut cell and a whole one shows from the whole side only and t…  
  _main:_ structure.js:658-660 openingsOf matches `mine.has(aK) ? … : mine.has(bK)` on edge cells only; no nodeOnSide / axis>=2 handling
- **G6-042** (A, ~3) `shared/protocol/authority/rights.js:54 latestOf, reads.js:28 resolve`: Look unused within the authority files; not checked repo-wide.  
  _main:_ rights.js:53 `latestOf` is only exported (:151), with no caller repo-wide; reads.js:28 `const resolve = (...a) => UP.resolve(...a)` has no caller in reads.js

### 7. D2: registry-help-text (re-pin) (7 rows, ~31 lines)

Risk: low. Waits on: registry re-pin. componentspec/verbspec help text; G5-034/G5-036 are pinned in spec/registry-pin.json, so one re-pin covers the bundle. Carries G2-052 (consent words) so consent.js has one owner.

Files: `shared/protocol/componentspec.js`, `shared/protocol/consent.js`, `shared/protocol/features.js`, `shared/protocol/simlayer.js`, `shared/protocol/verbspec.js`, `spec/registry-pin.json`, `test/protocol/hygiene or a help-text test`

- **G2-052** (A, ~2) `consent.js:10-11 (GATE_WORDS)`: Tips say "On/Off by default", but decide() takes the world's body-default first. Suggested tail: "On (off for touch) …  
  _main:_ shared/protocol/consent.js:10-11 tips end "On by default." / "Off by default." while decide() reads @world.body-default first (:78)
- **G2-080** (D, ~20) `shared VERBSPEC / COMPONENTS help, consent.js:102`: 13 more review tags (R 10-28 etc.) remain in help text: kick.minutes, consent args, station/grabb…  
  _main:_ verbspec.js:96-97 "retired (R 10-28)", componentspec.js:138,217 "(R 10-17)", :547 "(R 10-17 15:09", consent.js:103 "(R 10-28)" still in help/refusal text
- **G3-101** (D, ~3) `shared/protocol/features.js:4,7; shared/protocol/simlayer.js`: Loose bounds: FEATURE_ID matches at most 86 chars vs MAX 88, parent-chain caps are 32 …  
  _main:_ features.js:4 regex max 32+1+48+1+4=86 vs MAX_FEATURE_ID_LEN = 88 (:7); simlayer.js:87 n<33 vs :335 n++<32
- **G5-034** (D, ~2) `shared/protocol/componentspec.js (locomotion help); spec/PROTOCOL.md:345`: only walk/swim are read; fly/climb are accepted but nothing slows them; co…  
  _main:_ half: PROTOCOL.md now says "fly and climb are accepted names that nothing slows yet"; componentspec.js:486 help still lists them without that, and it is pinned (registry-pin.json)
- **G5-035** (D, ~1) `shared/protocol/componentspec.js:389`: access help text still says moderators and owners always get in (same claim as #256); registry text may be pin…  
  _main:_ componentspec.js:392 access help ends "moderators and owners always get in" (access.ts bypass is listed mods/owners skipping age+capacity); NOT pinned in registry-pin.json
- **G5-036** (D, ~2) `shared/protocol/componentspec.js:477-483 (docs field)`: physics-volume `modes` docs text (wire-visible, pinned in spec/registry-pin.json) still shows…  
  _main:_ componentspec.js:486 modes: "walk / swim / fly / climb (Unreal's per-mode settings); absent: all" (pinned: registry-pin.json 1 hit)
- **G5-038** (D, ~1) `shared/protocol/verbspec.js:128`: scripts test doc string lists events without grab/release, which script.itemEnums.on has; may be deliberate.  
  _main:_ verbspec.js scripts test doc: "{on: 'use'/'tick'/'wake'/'say'/'enter'/'leave'/'changed:<comp>'"; componentspec on: has grab, release

### 8. A4: services-bots (4 rows, ~16 lines)

Risk: low. Waits on: none. Chat bridge / voice bot redial after hello `refused` (captionbot already has the pattern), ALLOW_BOTS echo loop, captioner one-liner.

Files: `services/captionbot/captioner.ts`, `services/chatbridge/index.ts`, `services/voicebot/index.ts`

- **G2-077** (A, ~1) `services/captionbot/captioner.ts:115`: revisions are dropped only after the segment ends; also drop revisions while the segment is open.  
  _main:_ captioner.ts:112 `if (cur === undefined && seg.t1 !== undefined && seg.emitted.has(...))` drops emitted revisions only after the segment ends
- **G2-078** (A, ~1) `services/chatbridge/index.ts`: own-mirror skip is webhook-only; ALLOW_BOTS=1 with no webhook echoes the bridge's own posts; also skip m.author.id ===…  
  _main:_ chatbridge/index.ts:271-272 skips own webhook only; header :35-36 documents the ALLOW_BOTS echo loop with no webhook
- **G2-079** (A, ~2) `services/chatbridge/index.ts:150-152`: The offline break comes before the MAX_BACKLOG trim, so toWorld grows without bound while the world is down; m…  
  _main:_ chatbridge/index.ts:151 `if (!joined ...) break;` sits before the MAX_BACKLOG trim at :152; messageCreate keeps pushing
- **G3-091** (A, ~12) `services/chatbridge, services/voicebot`: the chat bridge and voice bot don't handle hello `refused` and keep redialing; handle it and stop.  
  _main:_ voicebot/index.ts:141 and chatbridge/index.ts:179-182 onclose always redial in 1.5 s; no handling of hello `refused` (captionbot does: world.ts:149)

### 9. A3: tools-import-deploy (15 rows, ~66 lines)

Risk: medium (touches deploy-vps.sh). Waits on: none. Tools, import-v1, operator and deploy fixes. G3-059 (deploy retry forgets an optional unit) should get R's eye before the next deploy; G3-004 is the mcpl/bun.lock drift.

Files: `deploy/deploy-vps.sh`, `mcpl/bun.lock`, `test/protocol/owners-check.ts`, `tools/assets/collider-survey.ts`, `tools/assets/import-tripo-avatar.ts`, `tools/glb2vrm.ts`, `tools/import-v1/translate-v1.js`, `tools/import-v1/world.ts`, `tools/migrate-identities.ts`, `tools/mv-module.ts`, `tools/operator/join-canary.mjs`, `tools/operator/smoke.ts`, `tools/world.ts`

- **G2-090** (A, ~4) `tools/assets/glb2vrm.ts:258`: --measure on a non-Tripo VRM 1.0 missing toe bones throws at `bones[k].node`. Fall back to foot-only facing when the to…  
  _main:_ moved to tools/glb2vrm.ts:262 `bones ? bones[k].node as number` throws when leftToes/rightToes are absent
- **G2-091** (A, ~12) `tools/assets/import-tripo-avatar.ts (main :265/:324)`: wing springs are written only inside the hair-springs branch; move the wing block out of the h…  
  _main:_ import-tripo-avatar.ts:221 hair `if (chains.size && ...)` encloses the wing block :247-290; header :10 says "wing springs are written only when hair springs are"
- **G2-092** (A, ~5) `tools/collider-survey.ts:122-123`: Survey kind models decide()'s size gates only, so floor-shaped exact lies print as box candidates. Start: kind = e…  
  _main:_ collider-survey.ts:121-123 "decide()'s size gates only: its floor-shaped lie exception ... isn't modelled here"
- **G2-094** (A, ~4) `tools/import-v1/translate-v1.js:846-848, :932-934`: two identical toCan helpers (made the T1 mutant anchor ambiguous); keep one.  
  _main:_ translate-v1.js:849 and :935 two identical `const toCan = (v) => ...` (hep/stale-mutants re-points T1's anchor, doesn't dedupe)
- **G2-095** (A, ~5) `tools/import-v1/world.ts:210,234`: bindAdvice prints a bind command without WORLDS_DIR=<worlds dir>, which bindCli needs; prefix it and move owners-c…  
  _main:_ import-v1/world.ts:211 bindAdvice `bun tools/operator/operator-repair.ts bind ...` with no WORLDS_DIR= (operator-repair.ts:5 usage needs it)
- **G2-096** (A, ~2) `tools/import-v1/world.ts:235 (ownerWarning)`: On owner-name collisions the advice is name-based, which bindIdentity refuses for same-named identities…  
  _main:_ import-v1/world.ts:235 ownerWarning `bind ${world} <name> <their account>` (name, not id)
- **G2-097** (A, ~4) `tools/migrate-identities.ts:32,86,101; tools/operator/smoke.ts:160`: migrate-identities assumes 20-letter ids but PERSON_ID allows 20 or 24; use PERS…  
  _main:_ migrate-identities.ts:32,86,101 `/^u-[a-z2-7]{20}$/`; operator/smoke.ts:160 same; PERSON_ID (shared/protocol/ids.js:17) allows 20 or 24
- **G2-098** (A, ~1) `tools/operator/join-canary.mjs:10`: A URL with a trailing slash builds //ws, which the /ws route doesn't match; strip it with URL.replace(/\/+$/, '')…  
  _main:_ join-canary.mjs:10 `${URL.replace(/^http/, 'ws')}/ws` no trailing-slash strip
- **G2-099** (A, ~1) `tools/world.ts approvalFor step 3 (r2 cites test/protocol/inplace-check.ts:58)`: Approval advice prints a bare `translate ... --approved` line. Prefi…  
  _main:_ tools/world.ts:95 step 3 `translate ${words} --no-founder-key --approved <hash>` without `bun tools/world.ts` (step 1 has it)
- **G3-004** (A, ~10) `mcpl/bun.lock`: bun install in mcpl/ rewrites the lock (typescript 5.9.3 to 7.0.2 from the pinned mcpl-core-ts devDependencies); committed lock does …  
  _main:_ mcpl/bun.lock:319 `typescript@5.9.3`, sibling entry :21 devDeps `typescript ^5.5.0`; local mcpl-core-ts package.json:28 `"typescript": "^7.0.2"` (did not run bun install; pin ref not checked)
- **G3-049** (A, ~3) `client/lib/ui/upgradeview.js`: rollback command string is cwd-relative (bun tools/world.ts); stronger fix is an absolute path in the CLI's rollback s…  
  _main:_ tools/world.ts:263 rollback `WORLDS_DIR=… bun tools/world.ts rollback ${name}` (cwd-relative), shown by upgradeview.js:92
- **G3-059** (A, ~10) `deploy/deploy-vps.sh:62-87`: Retry forgets an optional unit that died in the restart; next run try-restart skips it and reports success. Start: recor…  
  _main:_ deploy-vps.sh:64 optional added only if `is-active`; :84 try-restart; a unit that died last run is skipped next run and deploy reports success
- **G3-123** (A, ~3) `tools/mv-module.ts:22`: --check matches only quoted specifiers (SPEC), so template-literal imports are never examined; widen SPEC to backticks (the $…  
  _main:_ mv-module.ts:31 SPEC `(['"])(\.\.?\/[^'"\n]*)\2` — no backticks (row's ":110 ${ guard" isn't there; minor)
- **G5-060** (D, ~1) `tools/assets/import-tripo-avatar.ts:6`: "PORCELAIN/RAVEN/GOLD get factor materials" is inexact; GOLD only gets double-sided.  
  _main:_ import-tripo-avatar.ts:6 "PORCELAIN/RAVEN/GOLD get factor materials" (GOLD branch :126)
- **G5-063** (D, ~1) `tools/import-v1/translate-v1.js:1`: Says the v1 fold was "extracted to legacy/"; lines 10-11 say it is ./fold.js; no legacy/ directory exists.  
  _main:_ translate-v1.js:1 "(anima/main shared/fold.js, extracted to legacy/)"; no legacy/ dir, fold.js beside it

### 10. A7: client-xr-and-deadcode (9 rows, ~89 lines)

Risk: low. Waits on: hep/actionbar-one-stand lands first (client/main.js). XR fixes, the dead-code sweep (G2-006, 8 files), watervolumes, the xr-entry-effects test.

Files: `client/lib/assets.js`, `client/lib/colliders.js`, `client/lib/flora.js`, `client/lib/realize/watervolumes.js`, `client/lib/ui/commandbar.js`, `client/lib/ui/ui-door.js`, `client/lib/ui/windows.js`, `client/lib/world.js`, `client/lib/xr/domquad.js`, `client/lib/xr/vrmic.js`, `client/lib/xr/vrmic_policy.js`, `client/lib/xr/xr.js`, `client/lib/xr/xr_entry_effects.js`, `client/main.js`, `test xr-panel-drag-probe`, `test/client/grass-quality-test.ts`, `test/client/named-pose-test.ts`, `test/client/xr-entry-effects-test.mjs`, `test/client/xr-session-lifecycle-test.mjs`

Shared with another bundle: `test/client/xr-session-lifecycle-test.mjs` (C21)

- **G2-005** (A, ~10) `client xr.js:898-1036`: Left XR ray works only while a right controller is connected (pointer loop inside if (R)); start: close if (R) before the bot…  
  _main:_ client/lib/xr/xr.js:899 `if (R) {` wraps the both-hands pointer loop (:950); header :3-5 documents "the left one only while a right controller is connected"
- **G2-006** (A, ~15) `client/lib (xr.js, world.js, colliders.js, ui-door.js, windows.js, commandbar.js:304, assets.js)`: Unused code: wornNameOf import (xr.js), currentSky…  
  _main:_ all 7 still there: xr.js wornNameOf import (1 use); world.js:480 currentSkyArgs never read; colliders.js:16 LIE_GRID 1 use; ui-door.js:3 paint shadowed by :40; windows.js:250 "collapsible is accepted and unused"; commandbar.js:304 self-replace; assets.js:100-101 double has
- **G2-020** (A, ~2) `client/lib/domquad.js domQuadsRelease`: B/Y hides quads but a held press stays in panelPress; release clicks the hidden button. Start: cancel when !p…  
  _main:_ client/lib/xr/domquad.js:259 `if (!press||cancel||press.dragging||!press.mesh.parent) return;` checks parent, not visible
- **G2-036** (A, ~4) `client/lib/realize/watervolumes.js:19-20`: setWaterClock(serverNow) injection exists for an import cycle that is gone; import serverclock.js directly…  
  _main:_ client/lib/realize/watervolumes.js:20 `export function setWaterClock(fn) { serverNow = fn; }`; client/main.js:515
- **G2-051** (A, ~3) `client/lib/xr/xr_entry_effects.js:29 (pinned by test/client/xr-entry-effects-test.mjs:177-184)`: A superseded intent's callback sets timer = null unc…  
  _main:_ xr_entry_effects.js:29 `timer = deps.setTimer(() => { timer = null; ...` unconditional null; latent (cancel(null) clears the old timer first)
- **G3-052** (A, ~3) `client/lib/xr/vrmic.js`: VR mic permission card shows even when the desktop mic is already live; skip the card when micOn().  
  _main:_ vrmic.js:61-62 preVrStep reads permission state only, no micOn() check (vrmic_policy.js:19-25)
- **G4-021** (C, ~30) `named-pose-test.ts :246-262, grass-quality-test.ts :65-71 :184-188`: Brace-match functions out of main.js/flora.js and run via new Function; export t…  
  _main:_ named-pose-test.ts:255 `new Function("deps", ...)`; grass-quality-test.ts:61, :174 `new Function(...)`
- **G4-236** (C, ~-20) `xr-session-lifecycle-test :229-252, xr-entry-effects-test :236-260`: Wiring regexes stay while xr-lifecycle-probe is ungated; delete once it is gated…  
  _main:_ xr-entry-effects-test.mjs:236-240 regexes on xr.js source remain; xr-lifecycle-probe still ungated (ungated.json:72)
- **G5-009** (D, ~2) `client/lib/colliders.js:609`: Says tall is 1.9 for a standing avatar; MOVER.body.height is 1.7.  
  _main:_ colliders.js:611 "(1.9 for a standing avatar" and :618 "a 1.9 m avatar"; MOVER.body.height 1.7

### 11. A6: client-world-body (14 rows, ~96 lines)

Risk: low. Waits on: none. Avatar, ragdoll, realize, render and debug small fixes, plus the avatar comment/test rows that touch avatar.js.

Files: `client/lib/avatar/avatar.js`, `client/lib/avatar/fp_view.js`, `client/lib/debug/perfscope.js`, `client/lib/debug/posecommands.js`, `client/lib/player/reachnet.js`, `client/lib/ragdoll/ammodoll-dressing.js`, `client/lib/ragdoll/ammodoll.js`, `client/lib/ragdoll/bodysim.js`, `client/lib/realize/emitter_field.js`, `client/lib/realize/lookats.js`, `client/lib/thingphysics.js`, `test/client/avatar-test.ts`, `test/client/particles-test.ts`, `test/client/reach-order-test.ts`

- **G2-003** (A, ~1) `client avatar.js:897-898`: /eyes-closed eyes open on getting up (setEyes(true) reports lids); start: _limpEyes = !face.eyesShut() && setEyes(true).  
  _main:_ client/lib/avatar/avatar.js:899 `if (on) { this._limpEyes = this.setEyes(true); }` (no eyesShut check)
- **G2-019** (A, ~4) `client/lib/debug/posecommands.js pose()`: Browser EW.pose stores an unvalidated pose. Start: run validatePose and console.warn its report.  
  _main:_ client/lib/debug/posecommands.js (pose, ~:63) `state.pose = bones === null ? null : mergePose(...)`; no validatePose (exists in shared/humanoid.js)
- **G2-030** (A, ~6) `client/lib/player/reachnet.js:96`: dropRemoteReach is a dead export (body swap covered by applyRemoteReach re-assert, avatar disposed on leave); dele…  
  _main:_ client/lib/player/reachnet.js:96 `export function dropRemoteReach(r)`; only user test/client/reach-order-test.ts:71
- **G2-031** (A, ~4) `client/lib/ragdoll/ammodoll.js:234,372`: The btVector3 handed to each btBoxShape (also ammodoll-dressing.js:119, :238) isn't tracked, contrary to the…  
  _main:_ ragdoll/ammodoll.js:234 `keep(new AMMO.btBoxShape(new AMMO.btVector3(halfX, halfY, halfZ)))` inner vector untracked; also ammodoll-dressing.js:120,:239
- **G2-032** (A, ~2) `client/lib/ragdoll/bodysim.js:80`: bodyEngine() reports ammo even when makeRagdoll's catch fell back to Verlet; mark the engine failed in the catch (…  
  _main:_ client/lib/ragdoll/bodysim.js:81 `catch (err) { report(`${engine} construct — verlet fallback`, err); }` engine not marked failed
- **G2-033** (A, ~30) `client/lib/realize/emitter_field.js:22-45`: adoptSystem/retireRawSystem have no caller outside particles-test 2b (whose comments describe removed mak…  
  _main:_ client/lib/realize/emitter_field.js:24,:39 retireRawSystem/adoptSystem; only caller test/client/particles-test.ts:230-244
- **G2-034** (A, ~3) `client/lib/realize/lookats.js:34`: A remote look-at target is root.position + 1.5 m, not its head; use headWorldPosition (small product change, needs…  
  _main:_ client/lib/realize/lookats.js:35-36 `const p = r.avatar.root.position; consider([p.x, p.y + 1.5, p.z]);`
- **G2-037** (A, ~2) `client/lib/render/net_capture.js:118 / avatar/fp_view.js:95-96`: composeFirstPerson's finally sets the root visible, so an already-hidden root reappe…  
  _main:_ client/lib/avatar/fp_view.js:94-95 `} finally { setOwnVisible(true); }` (docblock :74 says "not its earlier state")
- **G2-069** (A, ~4) `perfscope.js:634, :714`: copyReceipt swallows a clipboard failure into console.log and the button toasts "receipt copied" anyway. Return {n, copied} …  
  _main:_ perfscope.js:634 `try { await navigator.clipboard.writeText(text); } catch { console.log(text); }`; :714 toasts "receipt copied" regardless
- **G2-070** (A, ~3) `sendRequest (punt path)`: punt refused-not-here re-arrive in sendRequest still teleports on noTeleport; thread {noTeleport} through sendRequest for p…  
  _main:_ thingphysics.js:172-174 sendRequest on not-here calls `track(true)` without {noTeleport}; shove (:714) passes noTeleport only to its own track
- **G4-038** (C, ~20) `test/client/avatar-test.ts:732-750,879-884`: Avatar tests copy fixture logic (springBoneManager guard, swap) instead of calling Avatar. Start: move t…  
  _main:_ avatar-test.ts:744-747 copies the __simHair springBoneManager guard instead of calling Avatar
- **G4-039** (C, ~15) `test/client/avatar-test.ts:903-907`: Eased crossfade rows run a hand copy of _xfade that always smoothsteps; product uses x.linear ? u : smoothstep. …  
  _main:_ avatar-test.ts:~904 hand copy `w = u * u * (3 - 2 * u)` always smoothsteps
- **G5-004** (D, ~1) `client/lib/avatar/avatar.js _measureChain doc`: "in the root's frame, where rest is identity" conflicts with reachbone.js "rest is not identity on Mi…  
  _main:_ avatar.js:565 "(in the root's frame, where rest is identity)" vs reachbone.js:85 "rest is not identity on Mixamo-derived rigs"
- **G5-005** (D, ~1) `client/lib/avatar/avatar.js:1177`: "smoothstep in, its complement out" omits the linear case.  
  _main:_ avatar.js:1179 "smoothstep in, its complement out"; next line has `x.linear ? u :`

### 12. A5: client-ui-chat (13 rows, ~70 lines)

Risk: low; 4 copy rows need R's eye. Waits on: #350 and hep/actionbar-one-stand land first. Chat, roles panel, ui.js, commands registry, actionbar. Includes the 4 player-facing copy rows (G2-044/045/049/050): builder drafts, R reads before it posts.

Files: `client/lib/base.js`, `client/lib/net.js`, `client/lib/ui/actionbar.js`, `client/lib/ui/chat.js`, `client/lib/ui/commands/registry.js`, `client/lib/ui/rolespanels.js`, `client/lib/ui/ui-menu.js`, `client/lib/ui/ui.js`, `client/lib/ui/videopanel.js`, `test/client/chat-scrollback-test.ts`

Shared with another bundle: `test/client/chat-scrollback-test.ts` (C26)

- **G2-017** (A, ~2) `client/lib/base.js:123, :126 setName`: setName still calls store?.setItem raw (:123, :126); on a store whose calls throw, a rename throws; use rememb…  
  _main:_ client/lib/base.js:123 `store?.setItem('ew-name', name);` and :126 `store?.setItem('ew-account', name)` raw
- **G2-029** (A, ~8) `client/lib/net.js onSnapshot`: pendingLive backlog is dead: hydrating is set and cleared in one synchronous stretch; delete it and the push during hy…  
  _main:_ client/lib/net.js:1052-1055 `hydrating = true; pendingLive = [];` then immediately filtered and cleared; :315 push
- **G2-042** (A, ~1) `client/lib/ui/actionbar.js:108`: The label "${name} — key ${i+1}" shows past 9 though main.js binds only Digit1-9. Use `i < 9 ? ... : name`.  
  _main:_ client/lib/ui/actionbar.js:108 `b.title = `${name} — key ${i + 1}`;`
- **G2-043** (A, ~1) `client/lib/ui/chat.js:318`: The merge branch stamps lastAt = Date.now() while buildLine compares the server ts against it (:395-397). Use `lastAt = m…  
  _main:_ client/lib/ui/chat.js:318 `lastAt = Date.now();` vs :395 server-ts compare
- **G2-044** (D, ~3) `client/lib/ui/commands/registry.js:24 (kick/ban/unban)`: Help says "(owner)", but the moderator role has kick and ban (roles.js:82); whether unban ne…  
  _main:_ ui/commands/registry.js:24,42,43 "(owner)"; shared/roles.js:58-59 kick/ban are mod powers, ban "lift bans you may" (unban = ban power)
- **G2-045** (D, ~1) `client/lib/ui/commands/registry.js:27 (/boom)`: /boom help says power 0.2-12, but power below BLAST.min 0.3 knocks nobody over. Suggested "(power 0.2…  
  _main:_ registry.js:26 "power 0.2–12 m/..." ; physconst.js:33 BLAST.min 0.3
- **G2-047** (A, ~2) `client/lib/ui/rolespanels.js:281-282`: World-about name maxlength=80 and text maxlength=2000 against an authority that counts graphemes (same class a…  
  _main:_ client/lib/ui/rolespanels.js:283 `maxlength="80"`, :284 `maxlength="2000"` (lines moved +2)
- **G2-048** (A, ~4) `client/lib/ui/ui.js errorToast`: Network-error load failures ('Failed to fetch') aren't grouped into one toast. Start: map them to a fetch-net kind.  
  _main:_ client/lib/ui/ui.js:64 `/\bfetch (\S+): (\d{3})\b/` misses 'Failed to fetch'; falls to per-thing toast
- **G2-049** (D, ~1) `client/lib/ui/ui.js:482-484`: User-visible help text says the corner padlock locks the layout; the lock is a row in the ∃ menu.  
  _main:_ client/lib/ui/ui.js:479 "The 🔓 in the corner locks the layout"; lock is ui-menu.js:119 menu:lock (ui-dock.js:14 says so)
- **G2-050** (D, ~2) `client/lib/ui/videopanel.js:183`: The reload hint ignores ?msaa= and ?webgl=/?webgpu=, which beat the stored pref. Add "(a ?msaa= or ?webgl= in the a…  
  _main:_ client/lib/ui/videopanel.js:66 reads ?msaa= first, :50 reload title and :182 row hint don't mention the URL override
- **G3-028** (A, ~10) `client/lib/chat.js:328 (readHistory floor)`: Paging stopped at the reader's floor is labelled 'the beginning of this world'. Start: readHistory repor…  
  _main:_ ui/chat.js:278 `endMarker.textContent = '— the beginning of this world —';` no `floored` anywhere in client
- **G3-048** (A, ~15) `client/lib/ui/rolespanels.js:221, client/lib/ui/ui-menu.js:239`: Native confirm() used in panels that also open as headset quads, where it is unseen …  
  _main:_ rolespanels.js:221 `!confirm(…Close the door?)`; ui-menu.js:240 `!confirm(\`Log out of …\`)`
- **G4-049** (C, ~20) `test/client/chat-scrollback-test.ts:406-426 (client chat.js:141 trimLog)`: Mutant pageCursor===null ? false leaves all 94 rows green: dead branch or …  
  _main:_ chat.js:124 `if (pageCursor !== null && ...)` branch unchanged; test unchanged; mutant not re-run

### 13. A8: client-edit (15 rows, ~53 lines)

Risk: low. Waits on: #352 and #350 land first (build.js, gizmo.js, panels.js, build-probe.ts). Editor panels, ground panel, sky panel, paint, widgets, the scale drag's missing relayDrag (G3-029, one line on build.js).

Files: `client/lib/edit/build.js`, `client/lib/edit/groundpanel.js`, `client/lib/edit/paint.js`, `client/lib/edit/panels.js`, `client/lib/edit/rows.js`, `client/lib/edit/skypanel.js`, `client/lib/edit/widgets.js`, `client/lib/vegetation/flora.js`, `shared/worldentity.js`, `test/protocol/build-probe.ts`

- **G2-023** (A, ~3) `client/lib/edit/groundpanel.js`: grass pickers recommit only after grow on this page (module state st.grass); seed st.grass from the world's grass.  
  _main:_ client/lib/edit/groundpanel.js:3 "after 🌱 grow on this page (st.grass, not read from the world)"; :20 `grass: false` never seeded
- **G2-024** (A, ~3) `client/lib/edit/panels.js:1144-1150`: Failed whole-world History read has no retry (3 s re-read only fires on another repaint); give the world view t…  
  _main:_ client/lib/edit/panels.js:1150 `if (id == null) return;` (world view relies on 3 s key change, :1145)
- **G2-025** (A, ~1) `client/lib/edit/panels.js:651`: Hint says the #handle "is its id ... permanent", but it is a shortest unique prefix that can grow. Suggested: "#abcd …  
  _main:_ client/lib/edit/panels.js:653 `#${idHandle(id)} is its id (${id}) ... It is permanent`
- **G2-026** (A, ~2) `client/lib/edit/rows.js:24`: The nmW option is accepted but unused (label width is CSS's); dead option left in product code.  
  _main:_ client/lib/edit/rows.js:24 "nmW is accepted but unused", :30 `nmW = '54px'`
- **G2-027** (A, ~1) `client/lib/edit/widgets.js:177`: w: Math.max(28, 16) is a constant 28 written as a max; harmless.  
  _main:_ client/lib/edit/widgets.js:176 `w: Math.max(28, 16)`
- **G2-028** (A, ~6) `client/lib/groundpanel.js:105-107`: Ground panel reports requested density even when wireDensityDial couldn't apply it. Start: read the applied facto…  
  _main:_ path now client/lib/edit/groundpanel.js:105 `eff = getGrassDensity()` reports the dial; flora.js:136 wireDensityDial can return early (no attrs) with nothing applied
- **G2-067** (A, ~4) `openWorldCard (Create > Environment)`: Create > Environment opens the card but doesn't scroll to it. Start: rAF cardHeader(title)?.scrollIntoView in …  
  _main:_ panels.js:99-103 openWorldCard opens the fold and selects, no scrollIntoView (cardHeader exists at :106, unused here)
- **G2-068** (A, ~1) `panels.js:1032`: Tint tile hint "...ground, grass to match" is wrong: a tint emits only terrainOp, so planted grass keeps its colour. Suggested "(gra…  
  _main:_ panels.js:1034 hint `${layer} ground, grass to match`; worldentity.js:359-361 tint writes only terrainOp
- **G2-083** (A, ~4) `shared/worldentity.js:176, :344; client/lib/edit/panels.js:597`: User-visible text says shaping the world is the owner's, but editWorld can be grante…  
  _main:_ panels.js:599 and :1027 "shaping the world is the owner's — read-only for you"; worldentity.js:176/:344 now name editWorld/build (ddaf69159), still "the world's look is the owner's"
- **G2-084** (A, ~5) `skypanel.js:324-326`: The sky panel shows "logged" without awaiting sendOps, so a refused write still reads as logged. Await sendOps; on r.ok show lo…  
  _main:_ skypanel.js:324-326 `sendOps(...)` not awaited, then `commit.textContent = '✓ logged'`
- **G3-029** (A, ~1) `client/lib/edit/build.js:332-334`: A scale drag is not relayed (rotate calls relayDrag, scale doesn't) though the receiver applies scale; possibly de…  
  _main:_ build.js:332-333 scale branch `reindexCollider(selected.id); refreshOutline();` (no relayDrag; rotate :331 has it). #352 keeps it (no relayDrag on scale); hep/gizmo-drag-end streams gizmo scale, so intent is clear
- **G3-032** (A, ~5) `client/lib/edit/paint.js:87`: enumLines puts an option wider than avail alone on a line where it overruns; wrapping or truncating the label is a pain…  
  _main:_ paint.js:86 "a single option wider than `avail` gets a line of its own and overruns it"
- **G3-034** (A, ~3) `client/lib/edit/widgets.js:177`: Tree disclosure (28 px) and the checkbox (32 px) hit targets are narrower than minHit 34; widening them is a layout …  
  _main:_ widgets.js:176 tree disclosure `w: Math.max(28, 16)`; :182 checkbox `w: s + 8` (< minHit 34)
- **G4-135** (C, ~10) `test/protocol/build-probe.ts:184 SC5`: A roleless person's (member) use of the script is untested (row now names a builder). Start from SC5 with a fr…  
  _main:_ :184 SC5 "another builder's use runs it (Bob's)"; no member row
- **G6-010** (A, ~4) `client/lib/flora.js (main path)`: Test weakness. Start: apply lodForce before the global-rank continue in flora.js applyTiles (debug diag only) [tria…  
  _main:_ flora.js:418 the global-rank (gr) branch `continue`s before :436 `const wantFar = lodForce ? ...`, so forceBladeLod never reaches those tiles (debug diag only)

### 14. A9: client-audio (13 rows, ~40 lines)

Risk: low. Waits on: #349 lands first (audiopanel, micstate, tts). Thirteen small audio rows: stt, tts, ttsrow, voicesfu, voicesfubridge, engine-piper.

Files: `client/lib/audio/audiopanel.js`, `client/lib/audio/engine-piper.js`, `client/lib/audio/micstate.js`, `client/lib/audio/stt.js`, `client/lib/audio/tts-chunk.js`, `client/lib/audio/tts.js`, `client/lib/audio/ttsrow.js`, `client/lib/audio/voicesfu.js`, `client/lib/audio/voicesfubridge.js`, `test/client/tts*-test`

- **G2-007** (A, ~3) `client/lib/audio/audiopanel.js:35,172`: import { CONFIG } exists only to pass CONFIG.name to toggleMic(), which takes no parameter; drop the import a…  
  _main:_ client/lib/audio/audiopanel.js:33-34 comment + `import { CONFIG } from '../base.js';`, :173 `toggleMic(CONFIG.name)` (#349 keeps it)
- **G2-008** (A, ~1) `client/lib/audio/engine-piper.js:11`: _phonCost is declared ("measured once: see speak()") and never used; dead variable.  
  _main:_ client/lib/audio/engine-piper.js:11 `let _phonCost = 0;   // measured once: see speak()` (only occurrence)
- **G2-009** (A, ~2) `client/lib/audio/micstate.js:19`: The audioContext import from ./audioctx.js is unused; dropping it may change audioctx.js load order, so check befor…  
  _main:_ client/lib/audio/micstate.js:17-18 "Unused here" + `import { audioContext } from './audioctx.js';` (#349 keeps it)
- **G2-010** (A, ~2) `client/lib/audio/stt.js:134`: A synchronous start() throw only report()s with no chat notice; add flashHint + logChat line in the catch.  
  _main:_ client/lib/audio/stt.js:141 `try { rec.start(); listening = true; } catch (e) { report('stt', e); wanted = false; }` no flashHint/logChat
- **G2-011** (A, ~4) `client/lib/audio/tts-chunk.js:27`: Only triple-backtick fences are dropped; a ~~~ fence is read aloud; match a regex for both fence kinds plus a spok…  
  _main:_ client/lib/audio/tts-chunk.js:27 `.replace(/```[\s\S]*?(?:```|$)/g, ' ')`; docblock :22 admits "a ~~~ fence isn't"
- **G2-012** (A, ~4) `client/lib/audio/tts-chunk.js:31`: spokenForm strips pictographic emoji but flags (regional indicators), keycap U+20E3 and tag chars survive and are …  
  _main:_ tts-chunk.js:31 strip set is Extended_Pictographic/Emoji_Modifier/FE0F/200D only; no regional indicators, U+20E3, U+E0020-E007F
- **G2-013** (A, ~4) `client/lib/audio/tts.js:222 (main :494-497)`: resample 'off' still labels samples OUT_RATE so speech plays at the wrong speed; emit at inRate or drop…  
  _main:_ client/lib/audio/tts.js:223-225 "eidoTtsResample = 'off' skips it: the samples still go out labelled OUT_RATE"
- **G2-014** (A, ~2) `client/lib/audio/ttsrow.js:165, :410`: last click wins only for the tick's own load; finishImport enables TTS anyway; guard setTtsEnabled.  
  _main:_ client/lib/audio/ttsrow.js:167 finishImport `setTtsEnabled(true);` unconditionally; :412 comment "finishImport enables regardless"
- **G2-015** (A, ~2) `client/lib/audio/voicesfu.js:102`: Console text says the build "does not configure (iceServers: [])", but the server fills STUN by default. Suggested…  
  _main:_ client/lib/audio/voicesfu.js:104 `'STUN/TURN server, which this build does not configure (iceServers: []).'` while :59 uses credential?.iceServers
- **G2-016** (A, ~5) `client/lib/audio/voicesfubridge.js:21`: A synth fallback mic (getUserMedia failed) makes sfuMicOn() true, so the rebuild hook never republishes the n…  
  _main:_ client/lib/audio/voicesfubridge.js:20-22 comment admits it, `if (sfuMicOn()) return;`; voicesfu.js:22 sfuMicOn = !!micStream && wantMic (no synthetic flag)
- **G2-039** (A, ~3) `client/lib/stt.js (onend)`: Race: an old recognizer's onend clears listening for the new one, so PTT release skips stop(). Start: onend ignores a rec…  
  _main:_ client/lib/audio/stt.js:52-55 old rec stopped, `rec = new SR();`; old rec's onend (:83-84 `listening = false;`) not checked against current
- **G2-040** (A, ~4) `client/lib/ttslist.js`: Earlier failure's 2.5-3 s clear timer nulls _busy/_loadingId of a newer load; left as is.  
  _main:_ client/lib/audio/ttsrow.js:121 `setTimeout(() => { _busy = null; repaint(); }, 2500);` and :172 also nulls _loadingId; no generation check
- **G2-041** (A, ~4) `client/lib/ttsrow.js setTtsEnabled`: Marking voice B while TTS is off keeps A's source live, so re-enabling speaks A. Start: setTtsEnabled(true) load…  
  _main:_ ttsrow.js:377-378 with TTS off select only sets `_selected = id;`; re-tick :420 `if (ttsAvailable()) { ... setTtsEnabled(true)` speaks old voice

### 15. A10: mcpl-door-tools (4 rows, ~7 lines)

Risk: low. Waits on: #350 lands first. net-server.ts and tools.ts small fixes #350 doesn't cover (G2-059, G2-060, G2-063).

Files: `mcpl/net-server.ts`, `mcpl/tools.ts`

Shared with another bundle: `mcpl/net-server.ts` (A11)

- **G2-059** (A, ~2) `mcpl/net-server.ts serve() replay prelude`: Race: prelude awaits missedSince then installs seenTimer after finally may have run. Start: check session…  
  _main:_ net-server.ts:573 `await this.agent.missedSince(sinceSeq)` then :597 `seenTimer = setInterval(...)` with no isClosed check after the await (finally at :732 may already have cleared)
- **G2-060** (A, ~1) `mcpl/net-server.ts:834`: Message says world names are "lowercase letters", but WORLD_NAME_RE is case-insensitive. Say "letters", or what founding acc…  
  _main:_ net-server.ts:837 "a name is 1 to 64 lowercase letters, digits, _ or -" vs server/limits.ts:16 `/^[a-z0-9_-]{1,64}$/i`
- **G2-063** (A, ~3) `mcpl/tools.ts (worlds list; main :1212-1215, catch :1552)`: `r.json()` sits outside the try, so a body timeout lands in the generic catch. Wrap the b…  
  _main:_ tools.ts:1211 `const body = (await r.json())` outside the try at :1208
- **G5-017** (D, ~1) `mcpl/tools.ts:104`: act tool's force text still says "each body in radius" (only bodies whose falloff reaches BLAST.min are gated).  
  _main:_ tools.ts:122 force: "each body in radius 0.5–30 m, default 4, is knocked over by its own consent" (line moved from :104)

### 16. A11: mcpl-agent-body (20 rows, ~102 lines)

Risk: medium (biggest A bundle, agent.ts). Waits on: #347, #348, #350, #353 land first. Agent body, ground, reach, flight, physics, senses. G6-036: takeOff has no joined re-check after await loadBodyBones(), and #348 doesn't add one.

Files: `mcpl/agent-flight.ts`, `mcpl/agent-ground.ts`, `mcpl/agent-reach.ts`, `mcpl/agent-senses.ts`, `mcpl/agent.ts`, `mcpl/body-state.ts`, `mcpl/net-server.ts`, `mcpl/physics.ts`, `mcpl/pose-clips.ts`, `mcpl/rigbones.ts`, `shared/flight.js`, `shared/protocol/replica.js`, `shared/terrainmath.js`, `test/mcpl (skywatch row)`

Shared with another bundle: `mcpl/net-server.ts` (A10)

- **G2-004** (A, ~3) `client flight.js:243-245 / agent-flight.ts:329`: glide_to reach uses f.pos.y not height over terrain, so lands wrong over ground below 0; start: pass…  
  _main:_ mcpl/agent-flight.ts:329 `const reach = glideRange(this.a.flightCfg, f.pos.y);` (shared/flight.js:244-246 comment admits it; no client caller)
- **G2-053** (A, ~8) `mcpl agent inbox`: Agent inbox is unbounded. Start: trim to N and shift inboxCursor with it.  
  _main:_ agent.ts:372 `inbox: InboxItem[] = []`, only pushed (agent.ts, agent-senses.ts:353); no trim; net-server history/catch_up also slice it
- **G2-054** (A, ~6) `mcpl/agent-ground.ts:103 (agent.ts:1131-1135)`: A failed or timed-out terrain.js read is caught in applyView and terrainSrc is never set, so terrain …  
  _main:_ agent-ground.ts:103-108 a failed terrain.js fetch throws, caught at agent.ts:1130 (applyView catch); retried only on the next terrain change, not by tick(). Row slightly WRONG: "never retried" overstates
- **G2-055** (A, ~2) `mcpl/agent-reach.ts:260`: The stale (fresh: false) reply leads with "not shown to anyone" though it may have shown. Drop that lead and say it may hav…  
  _main:_ agent-reach.ts:260 stale branch still leads "not shown to anyone —" then says "it may have shown for a moment"
- **G2-056** (A, ~2) `mcpl/agent-senses.ts look`: Agent look's room-of uses the saved pose. Start: pass eff(e.id)'s pos/yaw into localizePoint.  
  _main:_ agent-senses.ts:612 `localizePoint(e, me.x, feet, me.z)` uses the saved entity, not eff(e.id)
- **G2-057** (A, ~3) `mcpl/agent.ts classifyJoinFailure (main :1060)`: A fatal travel failure still says "trying again by itself" though net-server closes after it. Drop t…  
  _main:_ agent.ts:627 full-world reject "trying again by itself while this body is kept open" reaches travel's fatal path (net-server.ts:844-850 classifies plain Error fatal, then says CLOSED); wording softened since, contradiction remains
- **G2-058** (A, ~2) `mcpl/agent.ts:656-658`: After a 4006 close only the 8 s join timer rejects, so the moderation words arrive 8 s late. Reject with joinRefused in the 4…  
  _main:_ agent.ts:656-658 comment "after a 4006 close only the 8 s timer does"; untimed 4006 → `this.close(); return;` (:615) without reject(joinRefused)
- **G2-061** (A, ~6) `mcpl/physics.ts (skeleton/rig cache)`: Skeleton/rig cache keys on avatar path alone, not server or asset generation. Start: key on httpBase + path an…  
  _main:_ physics.ts:350-354 `skeletons` Map keyed `avatarPath.split("?")[0]` only; invalidateBodyAsset (agent.ts:966) drops rigbones readings, not skeletons (rigbones.ts already keys httpBase+path)
- **G2-062** (A, ~6) `mcpl/rigbones.ts:55, mcpl/physics.ts:358`: Skeleton/rig fetches have no deadline and physics.ts caches null on a 503. Start: AbortSignal.timeout(WORL…  
  _main:_ physics.ts:358 `fetch(...)   // no deadline yet`; catch caches `skeletons.set(key, null)`; rigbones.ts:57 headerAndJson "No deadline yet"
- **G3-003** (A, ~25) `mcpl/agent-senses.ts:597 (replica.js:150 skyStamp)`: skyStamp is the last writer of any sky op (weather too), so effectiveClock seq/by can name a wea…  
  _main:_ agent-senses.ts:639 effectiveClock falls back to skyStamp, comment: "the last writer of any part of the sky (weather too), not only of its clock"
- **G3-063** (A, ~3) `mcpl/agent-flight.ts:566`: flightStatus prints raw integrator yaw (north reads 270deg) though body_state promises heading; print worldYaw as a compas…  
  _main:_ agent-flight.ts:566 `heading ${((f.yaw * 180 / Math.PI + 360) % 360)…}deg` raw integrator yaw
- **G3-064** (A, ~6) `mcpl/agent-ground.ts (snapshot handling, main agent.ts:1185)`: Rejoin keeps supports for entities deleted while disconnected; old collider stays in t…  
  _main:_ agent.ts:1123 non-live applyView diffs against emptyView(), so ids gone while away never reach dropSupport; agent-ground supportIds keeps their boxes (agent-ground.ts:295)
- **G3-067** (A, ~5) `mcpl/agent-reach.ts:69`: Agent holder capsule classifier uses upright capsules, ignoring body q. Start: inverse-rotate the point by person.pose.q bef…  
  _main:_ agent-reach.ts:68-69 comment: "Unlike the relay's, the capsule is not turned by `q`"; pointClass on (pt-at)/sc only
- **G3-070** (A, ~4) `mcpl/agent.ts onmessage ('warned')`: Agent ignores the server's 'warned' message, so people.js's 'notice they must dismiss' is false for agents. Star…  
  _main:_ mcpl/agent*.ts have no 'warned' case; server sends {type:"warned",by,reason} (requestwire.ts:190); people.js:240 shows it to browsers only
- **G3-072** (A, ~6) `mcpl/body-state.ts:138-147 rootPoint`: rootPoint uses yaw only (ignores pose q), and its comment claims it matches reachnet's localToWorld; carry pos…  
  _main:_ body-state.ts:142-144 rootPoint uses `Math.cos(pose.yaw)` only; ignores pose.q
- **G5-027** (D, ~2) `shared/flight.js:136-137, :198`: Swing arithmetic comment (12 m/s, 3.4 s, 30 m) doesn't add up; "~2400 evaluations" counted ~1,550.  
  _main:_ flight.js:136-137 "at 12 m/s a 3.4 s swing is barely one and a half from 30 m"; :198 now says "~1,230 evaluations" (count not re-derived)
- **G5-028** (D, ~6) `shared/flight.js:197-202, shared/terrainmath.js:16-19`: Misplaced docstrings carrying @returns/@param tags (bestGlide's on _bestCache; terrainParams'…  
  _main:_ flight.js:196-201 bestGlide's docblock sits on `const _bestCache`; terrainmath.js:16-18 terrainParams' doc above flatHeightOf
- **G5-029** (D, ~1) `shared/flight.js:38-43`: FlightEnv typedef lacks box though step/stepPilot/stepGlide read env.box; one-line JSDoc addition.  
  _main:_ flight.js:39-43 FlightEnv typedef: groundY, lift, input, consent; no box; :426,:447 read env.box
- **G6-034** (A, ~3) `mcpl agent roster load on main`: Real (a failure handled silently); behaviour change for agents. Start: retry the /animations roster after a failed l…  
  _main:_ pose-clips.ts:12-14 `this.roster ??= fetch(...).then(r.ok ? … : new Map()).catch(() => new Map())`: one failed /animations read is cached empty for the agent's life
- **G6-036** (A, ~3) `mcpl/agent.ts (main path)`: Real race, no cheap unit seam here. Start: after the bone read, re-check this.joined/ws before installing the flight (as …  
  _main:_ agent-flight.ts:225 `await this.a.loadBodyBones();` and then installs the flight with no joined/ws re-check (knockdown has the bodyEpoch guard at :526); PR #348 doesn't add one

### 17. D3: shared-comments (9 rows, ~23 lines)

Risk: low. Waits on: hep/place-growth (gate.js) if a row touches gate.js. Comments in shared/.

Files: `shared/README.md`, `shared/axes.js`, `shared/briefing.js`, `shared/captions.js (+repo-wide 'sequencer')`, `shared/editschema.js`, `shared/flora_args.js`, `shared/layers.js`, `shared/protocol/authority.js`, `shared/protocol/authority/gate.js`, `shared/protocol/names.js`, `shared/snapframe.js`, `spec/REGISTRY-CHANGELOG.md`, `test/* (5)`, `test/shared/axes-test.ts`

- **AMB-005** (D, ~2) `shared/axes.js:2`: "the editor takes all six" is wrong (only the motion writer does); slice c had full shared/ coverage, unclear if fixed.  
  _main:_ axes.js:2 "the editor … take[s] all six"; editschema.js:584 openable hinge uses POSITIVE_AXES (editor partly positive-only); pinned by axes-test
- **G5-025** (D, ~1-20) `shared/captions.js:2`: "the sequencer (validator + fold)" is the authority now; word used repo-wide.  
  _main:_ captions.js:2 "verbatim between the sequencer (validator + fold)"; word repo-wide
- **G5-026** (D, ~12) `shared/editschema.js:276,1221; shared/protocol/authority/gate.js:168; 5 test comments`: "§5" cited for locks; in spec/PROTOCOL.md §5 is "Two planes",…  
  _main:_ gate.js:39,142,170,281,285 and editschema.js:348,1307 cite "§5" for locks; PROTOCOL §5 = "Two planes", locks at :1044 under §7
- **G5-030** (D, ~2) `shared/flora_args.js:8-9`: Cites client/lib/vegetation/vegetation.js: 91/138/35; no such literals found there.  
  _main:_ flora_args.js:8-9 cites "vegetation.js: 91/138/35"; no such literals in vegetation.js
- **G5-033** (D, ~1) `shared/protocol/authority.js:248`: "(`shove: true` is its old spelling)" is stale; the door refuses shove and :249 reads only contact.  
  _main:_ authority.js:248 "(`shove: true` is its old spelling)"; :249 reads only contact
- **G5-037** (D, ~1) `shared/protocol/names.js:104`: "u- + 20 base32" while ACTOR_ID and PERSON_ID also accept 24.  
  _main:_ names.js:104 "u- + 20 base32"; :108 ACTOR_ID accepts optional 4 more
- **G5-039** (D, ~3) `shared/README.md:50`: "Every file's first line says what it is" is false (briefing.js has no header, layers.js opens with an import); server-only (40…  
  _main:_ shared/README.md:50 "Every file's first line says what it is"; briefing.js opens with export, layers.js with import
- **G5-040** (D, ~1) `shared/snapframe.js header`: Calls the agent tool snapshot; it is screenshot.  
  _main:_ snapframe.js:2 "the agent `snapshot` tool (mcpl/tools.ts)"; tools.ts:105 name "screenshot"
- **G5-041** (D, ~0-5 (changelog: maybe leave)) `spec/REGISTRY-CHANGELOG.md`: Cites five paths that no longer exist (supportclass.js, DESIGN-log-vocabulary.md, MAINTENANCE.md, kernel-check.ts, tools…  
  _main:_ REGISTRY-CHANGELOG.md still cites supportclass.js(4), DESIGN-log-vocabulary.md, MAINTENANCE.md, kernel-check.ts, tools/protocol/world.ts

### 18. D5: server-services-tools-comments (5 rows, ~8 lines)

Risk: low. Waits on: none. Comments in server/, services/, tools/, mcpl/.

Files: `server/oneshot.ts`, `server/optimize.ts`, `server/routes.ts`, `server/worldlog.ts`, `services/captionbot/package.json`

- **G5-020** (D, ~2) `server/optimize.ts:576-581`: "KTX2 for VRMs" section header sits over the output-validation section; VRM code starts 45 lines later (fix means moving…  
  _main:_ optimize.ts:577 "// ---- KTX2 for VRMs: the surgical container rewrite" over the validation section (move the header, not code)
- **G5-021** (D, ~3) `server/optimize.ts:905,923; server/messages.ts:289; server/worldlog.ts`: Unresolvable section pointers: "(§20)", "(§20d)", "(design §5)", "(design 20…  
  _main:_ optimize.ts:906 "(§20)", :924 "(§20d)", worldlog.ts:274 "(orphans, 18a)"; messages.ts "(design …)" no longer found
- **G5-022** (D, ~1) `server/worldlog.ts:409; server/routes.ts:982`: info() doc speaks of {dialect, v} and world it doesn't return; routes.ts:982 "optimized mirror first" …  
  _main:_ half: worldlog info() doc now accurate (:408-409); routes.ts:986 "optimized mirror first" still ~70 lines above its code
- **G5-023** (D, ~1) `services/captionbot/package.json`: Description says "a bounded captions comp on the screen entity"; index.ts says the door folds the current line and…  
  _main:_ captionbot package.json "a bounded captions comp on the screen entity"; index.ts:6-7 "the door folds the current line…history is the log"
- **G6-041** (D, ~1) `server/oneshot.ts:15`: Says fs.watch and Worker aren't seen while the HANDLE regex names Watcher and Worker; not checked.  
  _main:_ oneshot.ts:15 "Not seen: fs.watch and Worker." while :16 HANDLE regex names Watcher and Worker; the comment and regex disagree (which is right is unchecked)

### 19. D4: client-and-docs-comments (11 rows, ~344 lines)

Risk: low. Waits on: #350 (client/index.html). Client and docs comments; G3-060 MODDING-UI.md says the chrome hard-codes colours (overridden since a2ce5cd78), plus the dead CSS.

Files: `client/index.html`, `client/lib/audio/ttslist.js`, `client/lib/avatar/bodyruntimes/claude_robot_dof.js`, `client/lib/avatar/locomotion_clip.js`, `client/lib/player/consentsync.js`, `client/lib/ragdoll/ragdoll.js`, `client/lib/realize/sounds.js`, `client/lib/splashrays.worker.js`, `client/lib/ui/icons.js`, `defs/ui/_help.json`, `docs/guide/MODDING-UI.md`, `docs/research/*`

Shared with another bundle: `client/index.html` (D6), `client/lib/avatar/bodyruntimes/claude_robot_dof.js` (D6)

- **G3-056** (D, ~1) `defs/ui/_help.json`: Says of /push and /punt "their client always decides what actually happens to their body"; client-check A1 asserts the authority…  
  _main:_ _help.json:110 "/push name shoves and /punt name boots harder; their client always decides what actually happens to their body." (authority decides)
- **G3-060** (D, ~6) `docs/guide/MODDING-UI.md:10-15 (client/index.html:1992, :2104)`: Editor chrome colours (.edit-tool.on, .edit-vbtn.on) are hard-coded, not theme token…  
  _main:_ WRONG in part: index.html:1943,2055 hard-coded `.edit-tool.on`/`.edit-vbtn.on` are overridden by later token rules :2098,:2105 (var(--e-press), since a2ce5cd78 09-30); MODDING-UI.md:13-14 still says they hard-code
- **G5-003** (D, ~20) `client/lib/audio/ttslist.js`: Long dated notes are CSS comments inside a template string (code tokens); worth trimming in a code change.  
  _main:_ ttslist.js:8,33,44,63 dated owner-quote CSS comments in template string, e.g. "(live, 2026-08-09: "should the model list"
- **G5-006** (D, ~300+) `client/lib/avatar/bodyruntimes/claude_robot_dof.js`: About half of 1,593 lines are comments of measurement provenance (dates, rounds, 8 work/tmp path…  
  _main:_ claude_robot_dof.js 1594 lines, 12 work/tmp path mentions; provenance comments unmoved
- **G5-007** (D, ~1) `client/lib/avatar/bodyruntimes/claude_robot_dof.js:14-15`: points at eidoverse/examples/claude_robot.js in the library repo; existence unverified.  
  _main:_ :14-15 "eidoverse/examples/claude_robot.js"; local asset-lib eidoverse/examples has no claude_robot.js (local copy only checked)
- **G5-008** (D, ~1) `client/lib/avatar/locomotion_clip.js:23`: Cites "bodyscale.js scaledSpeed"; the controller uses shared/mover.js walkSpeed.  
  _main:_ locomotion_clip.js:23 "(bodyscale.js scaledSpeed)"; controller.js:649 uses mover.js walkSpeed({scale})
- **G5-011** (D, ~2) `client/lib/player/consentsync.js:26`: Trailing comment on the noteHeld line describes the send('consent', {}) read above it.  
  _main:_ consentsync.js:26 noteHeld line ends "// reads, changes nothing: send only what differs" (describes the read above)
- **G5-012** (D, ~1) `client/lib/ragdoll/ragdoll.js:6-7`: "The server never ... sees a bone" is false: the server relays presence bones and strips them in settledPose. Int…  
  _main:_ ragdoll.js:8 "The server never simulates and never sees a bone"
- **G5-013** (D, ~1-3) `client/lib/realize/sounds.js:132`: Says "the loadedmetadata retry below covers it" but no retry is registered when the duration is already known.  
  _main:_ sounds.js:133 catch says "the loadedmetadata retry below covers it" but :135 calls apply() directly when duration known, no retry registered
- **G5-014** (D, ~10) `client/lib/splashrays.worker.js`: GLSL comments (inside a template literal) carry owner quotes, tuning history and a stale shafts/haze note; h1/n1/fb…  
  _main:_ splashrays.worker.js:15-19 h1/n1/fbm1/n2 defined, never called; :23,:35 owner quotes in GLSL
- **G5-015** (D, ~1) `client/lib/ui/icons.js:35`: Says "Lucide bed (MIT)" while the header says Lucide is ISC; licence statement left for a maintainer.  
  _main:_ icons.js:36 "// Lucide bed (MIT)" vs :8 "lucide-icons/lucide (ISC licence)"

### 20. D6: test-comments-and-gate-notes (14 rows, ~100 lines)

Risk: low. Waits on: none. Test comments and ungated.json notes. G5-001 is a repo-wide sweep; split it if it grows.

Files: `bench/*`, `client`, `client/index.html`, `client/lib/avatar/bodyruntimes/claude_robot_dof.js`, `client/lib/edit/*`, `server`, `spec/conformance/*.py`, `test/**`, `test/gate/ungated.json`, `test/harness/dummy.ts`, `test/labs/rag-tune.mjs`, `test/mcpl/poseclip-parity-test.ts`, `test/mcpl/storey-walk-test.ts`, `test/protocol/blockers-mutants.ts`, `test/protocol/history-rows-check.ts`, `test/protocol/reachgate-check.ts`, `test/protocol/{describe-particles`, `test/server/lod-normals-test.ts`, `test/server/sfu-browser-probe.mjs`, `test/shared/component-needs-test.ts`, `test/shared/components-corpus-test.ts`, `tools/*`, `…}-check.ts`

Shared with another bundle: `client/index.html` (D4), `client/lib/avatar/bodyruntimes/claude_robot_dof.js` (D4), `test/gate/ungated.json` (C1/C17/C28/C4/C7), `test/mcpl/poseclip-parity-test.ts` (C17)

- **G4-134** (D, ~1) `test/protocol/blockers-mutants.ts:48`: MUTANTS has no M9 row; if the architecture note's M9 has code its mutant is missing, else the exemption note s…  
  _main:_ :47 "M9 has no mutant here" with no reason given
- **G4-146** (D, ~1) `test/protocol/history-rows-check.ts:14`: H1's name says "(state/say are not)"; the fixture's non-act kinds are change and say.  
  _main:_ history-rows-check :14 "H1 only acts are rows (state/say are not)"
- **G5-001** (D, ~50+) `bench/, spec/conformance py, tools/ rest, client/index.html CSS, claude_robot_dof.js`: comment-round top-up pass still owed on the skimmed tails.  
  _main:_ process item: no post-#333 commit did a comment top-up over bench/, spec/conformance py, tools/ rest, index.html CSS, claude_robot_dof.js
- **G5-043** (D, ~18) `test/**, client/lib/edit/*`: Citations of notes outside the repo ("LEGACY-PINS item N", AUDIT-*, REVIEW-stern-r11, DESIGN-physics-responsiveness, STR…  
  _main:_ 18 cites of LEGACY-PINS/REVIEW-stern-r11/DESIGN-physics-responsiveness/STRIKES remain in test/ + client/lib/edit
- **G5-047** (D, ~1) `test/gate/ungated.json`: other "duplicate or near-duplicate of its rows" notes (screenshots-wire, sfu-verb-gate, voice-wiring, underwater-wire) are u…  
  _main:_ narrowed: screenshots-wire/voice-wiring deleted, sfu-verb-gate gated; only underwater-wire's (ungated.json:54) duplicate note unchecked
- **G5-048** (D, ~1) `test/gate/ungated.json audio-upload reason`: audio-upload-test's ungated reason says Chromium probe; it launches none.  
  _main:_ ungated.json:5 audio-upload "Chromium probe: 1 fixed waits…"; test/client/audio-upload-test.ts has no browser launch
- **G5-049** (D, ~1) `test/harness/dummy.ts`: "Runs as eidoverse-dummy.service on the show VPS": deploy/ has no such unit; unverified.  
  _main:_ dummy.ts:10 "Runs as eidoverse-dummy.service on the show VPS"; deploy/ has no such unit (VPS not checkable)
- **G5-051** (D, ~3) `test/protocol/reachgate-check.ts:16,77,377`: Header says RG15-RG17 went with the ask but RG16c is still at :287; RETIRED tombstones (RG3, AG3/AG4) le…  
  _main:_ reachgate-check.ts:16 "RG15–RG17 went with the ask" but RG16c at :287; RETIRED at :77, :477
- **G5-055** (D, ~12) `test/protocol/{describe-particles-check:218, blockers-mutants:136, names-check:1-2, physlive-check:1, oneshot-check:33, owners-check header, simckpt-…  
  _main:_ e.g. describe-particles-check:218 "@12 (R 10-17)", client-check.ts:1 "slice 3b", server-check.ts:556 "(design 20)"
- **G5-057** (D, ~5) `test/server/lod-normals-test.ts:76; test/mcpl/storey-walk-test.ts; test/mcpl/poseclip-parity-test.ts`: Docstring above const reader not offShading; r…  
  _main:_ lod-normals-test.ts:76 docstring above `const reader`, not offShading; storey-walk :1006/:1051 "used to"; poseclip-parity starts with imports
- **G5-058** (D, ~2) `test/server/sfu-browser-probe.mjs:95-97`: "not a LiveKit leg that happened to be up" probably stale (no LiveKit under server/); "plus two the SFU mak…  
  _main:_ sfu-browser-probe.mjs:86 "not a LiveKit leg that happened to be up", :6 "plus two the SFU makes newly checkable"
- **G5-059** (D, ~2) `test/shared/components-corpus-test.ts:55`: Cites '(design §6)' and component-needs-test.ts:2 cites '(design §3, step 3)', but DESIGN.md has no number…  
  _main:_ components-corpus-test.ts:33 "design §6", component-needs-test.ts:2 "(design §3, step 3)"; DESIGN.md has no numbered sections
- **G5-064** (D, ~1) `ungated.json:68`: Ungated duplicate-claim note should say the contract suite holds the 8 registry rows and the hidden-vs-shown laser rows (xrpanels-c…  
  _main:_ ungated.json:69 xrpanels-contract "MERGE … (the 8 contract rows move)"; doesn't mention laser rows at contract :58
- **G6-131** (D, ~2) `tools/rag-tune.mjs (main path)`: Test weakness. Start: rag-tune's rigs mode: include libraryRigs() (or say in its header that the default avatar is l…  
  _main:_ rag-tune.mjs:1 "against the whole shipped fleet" but :31 `const FLEET = rigs()...` (no libraryRigs())

### 21. C2: harness-cdp-pw (12 rows, ~75 lines)

Risk: low. Waits on: none. cdp-pw gaps (Object-argument formatting, no pressSequentially, etc.): fixing them explains and may re-gate boot-check and lite-banner-probe (G6-003..005).

Files: `test/client/lite-banner-probe.mjs`, `test/harness/cdp-pw.mjs`, `test/harness/contact-mutation-preload.ts`, `test/harness/probe-harness.mjs`, `test/harness/run-client.ts`, `test/harness/scratchworld.ts`

Shared with another bundle: `test/harness/probe-harness.mjs` (C21/C29)

- **G2-087** (C, ~2) `test/harness/probe-harness.mjs:47`: armSignals traps SIGINT, SIGTERM and uncaught throws but not SIGHUP, so a closed terminal leaves scratch servers;…  
  _main:_ probe-harness.mjs:50 `process.once('SIGINT', onSignal); process.once('SIGTERM', onSignal);` no SIGHUP
- **G4-058** (C, ~20) `test/client/lite-banner-probe and other ungated probes`: lite-banner-probe fails (__ewLite never set, 30 s) with or without the shim; ungated probes …  
  _main:_ lite-banner-probe.mjs still ungated, untouched since 74501a669; not run
- **G4-108** (C, ~15) `test/harness/cdp-pw.mjs (evaluateHandle)`: CDP driver's evaluateHandle lacks asElement, so card.asElement() throws (probe ungated). Start: selector p…  
  _main:_ cdp-pw.mjs:183 `evaluateHandle: ... return { jsonValue, dispose }` (no asElement)
- **G4-110** (C, ~8) `test/harness/cdp-pw.mjs:81`: cdp-pw contexts have no route(), so logo-probe throws (ungated); a context route list applied to each newPage.  
  _main:_ :81-87 newContext returns only addInitScript/newPage/close; route() exists on pages (:211) only
- **G4-111** (C, ~2) `test/harness/contact-mutation-preload.ts`: Reads without LF normalisation, so a CRLF checkout can miss anchors.  
  _main:_ :7 `readFileSync(args.path,'utf8')` then `s.split(m.from)` with no \r\n normalisation
- **G4-112** (C, ~5) `test/harness/run-client.ts:92`: Full mode spawns bun <file>, which does not run bun:test test()/describe blocks (e.g. screenshots-test), so such file…  
  _main:_ run-client.ts:92 `spawn(process.execPath, [file], ...)` (bun <file>, not bun test)
- **G4-223** (C, ~3) `tools/run-client.ts --import-only`: a top-level TypeError (not a linkError) still counts as loaded; treat non-zero exit with an uncaught error as dea…  
  _main:_ test/harness/run-client.ts:121 `if (importOnly) return done({ file, kind: "loaded", ms });` — exit code / uncaught TypeError ignored
- **G5-050** (D, ~3) `test/harness/probe-harness.mjs:27-31`: BOOT_CHECK_VIEWPORT and BOOT_CHECK_TOUCH are read by every probe through launchBrowser, but only boot-check's …  
  _main:_ probe-harness.mjs:28,31 comment them at the read site only; no probe header or docs/ list them
- **G6-003** (C, ~4) `cdp-pw.mjs (main path)`: Test weakness. Start: cdp-pw's console text: format an Object arg (a.preview / JSON) like Playwright did, so '[boot] ready ……  
  _main:_ cdp-pw.mjs:101 `p.args.map((a) => a.value ?? a.description ?? '')` prints an Object arg as "Object"; ungated.json:9 boot-check is red on exactly that ("[boot] ready … Object")
- **G6-004** (C, ~6) `cdp-pw.mjs (main path)`: Test weakness. Start: the probe is in ungated.json (red on the CDP harness); give cdp-pw locator evaluate/pressSequentially …  
  _main:_ cdp-pw.mjs:240 locator has no evaluate/pressSequentially; lite-banner-probe.mjs:93 calls box.pressSequentially; ungated.json:27 lists it red on CDP
- **G6-005** (C, ~2) `cdp-pw.mjs (main path)`: Test weakness. Start: cdp-pw click: honour the timeout option [triaged, not reproduced].  
  _main:_ cdp-pw.mjs:221 `click: async (sel, { button = 'left' } = {})` ignores timeout; center() waits a fixed 30 s (:145). panels-tour-probe passes {timeout: 3000}
- **G6-121** (C, ~5) `tools/protocol/scratchworld.ts (main path)`: A design choice, not a bug. Start: compare runs with the catalogue of the checkout under test, or pin la…  
  _main:_ scratchworld.ts:8 `import { LAB_CATALOGUE } from "./labmodels.js";`: the catalogue is the running checkout's, not the tree under test's (a design choice, as the row says)

### 22. C13: protocol-authority-grab-roles (10 rows, ~90 lines)

Risk: low. Waits on: port hep/stale-mutants onto test/protocol first. grab/roles/authority check rows; the branch re-points the --mutants anchors but not --control (G4-176).

Files: `test/protocol/attack-check.ts`, `test/protocol/authority-check.ts`, `test/protocol/batch2-check.ts`, `test/protocol/grab-check.ts`, `test/protocol/roles-check.ts`, `test/protocol/shiplist-check.ts`

Shared with another bundle: `test/protocol/attack-check.ts` (C14), `test/protocol/shiplist-check.ts` (C15)

- **AMB-001** (C, ~2) `authority-check G1 :1787, heightmap-route :40, navgrid-test :111/:122`: Wall-clock bounds named in M10; trim lists M10 applied but its seam list does…  
  _main:_ half: heightmap-route/navgrid now count probes/statuses; authority-check.ts:1853 G1 still "ms < 2000"
- **G4-006** (C, ~30) `attack-check.ts H1a/H1c/H1g/H1h3`: Reduce to authority-check P6/P12/P31/P44 when PROTOCOL_LAB is unset.  
  _main:_ attack-check.ts H1a :39, H1c :50, H1g :77, H1h3 :95 still run the PROTOCOL_LAB control arm; no authority-check reduction
- **G4-145** (C, ~3) `test/protocol/grab-check.ts:148, :310 M4`: grab-check passes --expect-absent that nothing reads; M4 filed as a migration case but uses grabbable, whi…  
  _main:_ :151 `runSelf(d, null, ["--expect-absent"])` and nothing else reads the flag (1 occurrence); M4 per :15
- **G4-176** (C, ~30) `test/protocol/{batch2-check.ts:93, shiplist-check.ts:106, grab-check.ts, roles-check.ts}`: Documented --control modes cannot run since the folder mov…  
  _main:_ --control still documented/live: batch2-check.ts:7,:93 (7f1f1934), shiplist-check.ts:106 (git archive BASE), grab-check.ts:6 (7a3d8435), roles-check.ts:6,:148 (6c4eb3c8); hep/stale-mutants re-points --mutants only
- **G6-096** (C, ~6) `tools/protocol/authority-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound G1 on counted work; keep wall time as a coars…  
  _main:_ authority-check.ts:1853 `ok(ms < 2000 && UP.guess(...)…, "G1 … in under 2 s")`: wall bound only
- **G6-097** (C, ~3) `tools/protocol/authority-check.ts (main path)`: Test weakness. Start: assert the setup writes and the undo's purged-value conflict [triaged, not repr…  
  _main:_ authority-check.ts:608-613 RD1: c/set/undo results never asserted (no ok on the create, the set, or the undo's conflict)
- **G6-105** (C, ~10) `tools/protocol/grab-check.ts (main path)`: Test weakness. Start: give M4's control tree a grab path (or skip M4 at that base with a stated reason) [t…  
  _main:_ grab-check.ts:6-8 header: "--control … Broken today: the base predates shared/protocol/, so it reports 'no case ran'"; M4 has no grab path at that base (hep/stale-mutants fixes --mutants only)
- **G6-114** (C, ~2) `tools/protocol/roles-check.ts (main path)`: Test weakness. Start: assert reactions.coup installed and the use reached its refusal [triaged, not repro…  
  _main:_ roles-check.ts:571-573 V10 `good: (o) => o.olive === "owner"`: whether the reactions set and the use reached its refusal is never asserted
- **G6-115** (C, ~2) `tools/protocol/roles-check.ts (main path)`: Test weakness. Start: assert each setup move created a presence body [triaged, not reproduced].  
  _main:_ roles-check.ts:554-558 K5 `body: !!s.w().presence.bodies.vic` false passes even if the setup move never made a body
- **G6-117** (C, ~2) `tools/protocol/roles-check.ts (main path)`: Test weakness. Start: assert the mute succeeded and the say was refused 'muted' [triaged, not reproduced]…  
  _main:_ roles-check.ts:559-561 V7 never asserts the mute succeeded or that the say was refused 'muted'. hep/stale-mutants rewrites V7's check (recorded) but not this; add it there

### 23. C8: protocol-server-access-check (12 rows, ~93 lines)

Risk: low. Waits on: none. server-check SY3 regex matches createAt's generic message (G4-167); a guard that can never fire (G4-166); access-check rows.

Files: `test/protocol/access-check.ts`, `test/protocol/server-check.ts`, `test/services/captionbot-test.ts`

Shared with another bundle: `test/services/captionbot-test.ts` (C4)

- **G4-128** (C, ~3) `test/protocol/access-check.ts`: Under a mutant the suite hung to its 600 s timeout: it does not bound a socket that never closes.  
  _main:_ join/req are bounded (:73-76, 4 s req), but :69 `await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; })` has no bound; mutant hang not re-run
- **G4-129** (C, ~15) `test/protocol/access-check.ts B17 :738, A3b`: Case-variant refusal never runs on the Linux gate (now na); add a unit row on worldDirNamed with a stub…  
  _main:_ :737 `if (caseless) ok(...B17...)`: never runs on Linux; no worldDirNamed unit row with stubbed listing
- **G4-130** (C, ~20) `test/protocol/access-check.ts:456,481,304,643,96`: S4 act+result pairing not asserted; failure details read nonexistent snapshot.cut; S* regex altern…  
  _main:_ WRONG file: rows are in test/protocol/server-check.ts: :190 S4 "their pairing with results isn't ch[ecked]"; :125 detail `ann.snapshot?.cut`; DR/S* not re-read
- **G4-165** (C, ~8) `test/protocol/server-check.ts startServer`: Readiness polls /worlds and can't tell its own child from another server. Start: prove it's our child (pe…  
  _main:_ :76 `tryUntil(\`the ${tag} server answers /worlds\`, ... fetch(.../worlds) ... .ok` — no proof it is our child (no nonce, no exitCode check)
- **G4-166** (C, ~3) `test/protocol/server-check.ts:234`: server-check stubs ag.verb but WorldAgent has no verb method, so the guard can't fire; belongs to the test lane (…  
  _main:_ :234 `ag.verb = () => { throw ... }` but WorldAgent has no verb method (grep of mcpl/agent*.ts: none), so the guard can never fire
- **G4-167** (C, ~4) `test/protocol/server-check.ts:424 CM6g, :217 SY3`: CM6g "a page is 50 by default" passes for any page over 30; SY3's /\byaw\b/ matches createAt's gen…  
  _main:_ :424 `seqs(T(whd)).length > 30||!/more before/` (passes any page >30); :208 yawRefusal `/\byaw\b/` also matches createAt's generic "create's at is a point or {pos, yaw}" (writes.js:246)
- **G4-168** (C, ~20) `test/protocol/server-check.ts:584`: The CB block never retries an accepted caption, so the duplicate-read-as-receipt path is not driven (captionbot-t…  
  _main:_ :595 header itself: "(a duplicate read as a receipt isn't driven here)"; no retry row
- **G6-091** (C, ~4) `tools/protocol/access-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: set the grant with room for the join, or freeze the cl…  
  _main:_ access-check.ts:241 `until: Date.now() + 2500` is set before the holder's join and the notice wait: a slow join eats the window
- **G6-123** (C, ~2) `tools/protocol/server-check.ts (main path)`: Test weakness. Start: assert each waitFor returned true (the log reached Bob live) before S8/SH6 read hi…  
  _main:_ server-check.ts:552 and :665 `await tryUntil("Ann is sent the label's entry", …)` results unasserted; S8's `.every(...)` passes on an empty log
- **G6-124** (C, ~6) `tools/protocol/server-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier: a later broadcast Vic must receive before jud…  
  _main:_ server-check.ts:326 `await pause("a kick that removed nobody has had its chance…", 250)`; :395 the same for a second unban
- **G6-125** (C, ~6) `tools/protocol/server-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier after the duplicate (a following frame) instea…  
  _main:_ server-check.ts:345 and :574 `await pause("a second copy would arrive within the old window", 400)`
- **G6-126** (C, ~2) `tools/protocol/server-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait on the owner's socket receiving the caption log, …  
  _main:_ server-check.ts:607-610 waits on `!bot.pendingCount` (the bot's queue), then reads own's replica `heldBy(own)?.view()`

### 24. C9: protocol-client-check-probes (11 rows, ~134 lines)

Risk: low. Waits on: #351 lands first (client-check.ts). client-check, build/party/xss probes.

Files: `test/protocol/client-check.ts`, `test/protocol/party-probe.ts`, `test/protocol/xss-probe.ts`

- **G4-024** (C, ~40) `party-probe.ts B4a/B4e/S5b/M1`: Pure rows inside the slowest browser probe (347 s, 32 sleeps) to move to unit tests.  
  _main:_ party-probe.ts:176 B4a still in the browser probe; 30 sleep( calls
- **G4-136** (C, ~8) `test/protocol/client-check.ts:653-662 (r2 cites client/lib/edit/panels.js:803)`: Deleted rowcontrols-probe E left uncovered that a hidden thing can s…  
  _main:_ client-check :656-665 E1-E4 cover eye/hierarchy only; no viewport-click-at-hidden row (also :661 `await sleep(500)`)
- **G4-137** (C, ~25) `test/protocol/client-check.ts:866,231,505,478,857,1022,606,919`: B4 clause cannot fail and name claims B5's check; L3 cumulative myRefused>=1; I14 no…  
  _main:_ L3 :234 `myRefused() >= 1` cumulative; I14 :508 no count; ST0 :864 label now says "the value isn't checked"; I4/A1/MS5/CP8 as described
- **G4-138** (C, ~5) `test/protocol/client-check.ts:871 B5`: B5 and its __v1sent hook: nothing sends type 'verb' and nov1-check forbids it by source; keep as belt-and-brac…  
  _main:_ :95 `window.__v1sent` hook and :878 B5 still present
- **G4-237** (C, ~40) `xss-probe.ts M1/C4/A1`: html template, header read and raw-socket join rows could be unit/fetch rows instead of browser.  
  _main:_ test/protocol/xss-probe.ts A/S rows still one headless Chromium (header :1-10)
- **G6-099** (C, ~2) `tools/protocol/client-check.ts (main path)`: Test weakness. Start: wait for the change entry (not the request) before reading setT [triaged, not repr…  
  _main:_ client-check.ts:434 `const setT = disk().entities[...]?.c.transform` is read right after F4's act wait, not after the change entry it should mirror
- **G6-100** (C, ~3) `tools/protocol/client-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the authority reply before checking the selec…  
  _main:_ client-check.ts:260 `await pause("past the copy's 400 ms select, and its reply", 1500)`
- **G6-101** (C, ~4) `tools/protocol/client-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier (a later reply) instead of 1.5 s / 600 ms slee…  
  _main:_ client-check.ts:220 `await sleep(1500)` before X2; :450 F7 `(await sleep(600), myActs().length === n0)`
- **G6-102** (C, ~4) `tools/protocol/client-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the inspector's repaint marker instead of 400…  
  _main:_ client-check.ts:632-636 `hierDo('open'…); await sleep(300)`, `hierDo('filter'…); await sleep(400)`, `clickRow…; await sleep(400)` (the inspector/hierarchy repaint waits)
- **G6-103** (C, ~1) `tools/protocol/client-check.ts (main path)`: Test weakness. Start: assert the client entered the non-retry state before the offline say [triaged, not…  
  _main:_ client-check.ts:1085 `await waitFor(...net.status === 'rejected', 5000);`: the result is discarded, never asserted before CP10's say
- **G6-111** (C, ~2) `tools/protocol/party-probe.ts (main path)`: Test weakness. Start: assert vicky's presence reached the browser before reading the error list [triaged,…  
  _main:_ party-probe.ts:295 `const vic = guest("vicky"); await vic.join(); await sleep(800);`: vicky's presence in the page is never confirmed before the frameErrs read

### 25. C10: protocol-scale-statecache (14 rows, ~105 lines)

Risk: low. Waits on: hep/place-growth lands first (scale-check.ts); B row G4-161 first. scale, statecache (G6-130: a crashed child counts as "key changed"), phystick, simckpt.

Files: `test/protocol/phystick-check.ts`, `test/protocol/scale-check.ts`, `test/protocol/scars-check.ts`, `test/protocol/simckpt-check.ts`, `test/protocol/statecache-check.ts`

- **G4-155** (C, ~5) `test/protocol/phystick-check.ts:92 T5`: Unsure whether T5 means resting outside or crossing; compare T5 against T8 and fix.  
  _main:_ T5 :82 "leaves the world", :92 "rested outside and was sent home" vs T8 :143 "CROSSES the edge is lost there and then"
- **G4-159** (C, ~0 (watch)) `test/protocol/scale-check.ts:282, :290`: Q2/Q3 require units >= budget but the 150 ms clock backstop can decide first on a slow host; rec keep strict…  
  _main:_ Q2 good `o.dryUnits >= o.budget && o.realUnits >= o.budget && o.dryUnits <= o.budget + 1000` (strict; act only if CI flakes). hep/place-growth touches scale-check (S3/S7) not Q2/Q3
- **G4-160** (C, ~15) `test/protocol/scale-check.ts:427-430`: R1 compares changedQ only; the release (held) queue isn't read. heldQ is empty at the hook (only script held-e…  
  _main:_ R1 :433-434 reads only `w.changedQ`; heldQ never read
- **G4-162** (D, ~1) `test/protocol/scale-check.ts:507`: G3's name says "150 things"; the creates count ~135 (not counted in fix).  
  _main:_ :507 G3 what: "one scenario of 150 things" (creates ~135, uncounted)
- **G4-163** (C, ~15) `test/protocol/scale-check.ts:615-616, MUTANTS`: G3 socket and notes filters matched nothing in a --scenario run (lab models lost sockets or leftovers…  
  _main:_ MUTANTS (:50-) name no Q2b, Q4b, C2a or G3 (each id appears only at its own row); the --scenario filter-matches-nothing half not checked by reading (needs a --scenario run)
- **G4-164** (C, ~4) `test/protocol/scars-check.ts:279 Q3`: Claims chain reads the purged undo the same way as the index; asserts only no crash and readback null; after1 u…  
  _main:_ :291 Q3 good: `o.u1 === "ok" && !/CRASH/.test(o.mem) && !/CRASH/.test(o.stub) && ...readback[0] === null` — after1 computed, never asserted; no mem-vs-stub compare
- **G4-174** (C, ~15) `test/protocol/simckpt-check.ts (scriptrun.js:183)`: The flight-deferral branch of checkpointSim has no row; PC5 throws among checkpoints but doesn't …  
  _main:_ simckpt-check.ts:3 "a live flight defers the checkpoint (no row here drives one)"
- **G4-214** (C, ~5) `tools phystick-check.ts T3`: Under NO_TICK T3's catch-up row stays green; start: compare to a no-op beat, assert ticks advanced.  
  _main:_ phystick-check.ts:4 "NO_TICK=1 ... T3's catch-up row stays green, its two beats being no-ops"
- **G4-215** (C, ~1) `tools statecache-check.ts:113 SC3c`: SC3c follows only 'from' imports; start: also match ^import\s+['"] in the regex.  
  _main:_ statecache-check.ts:114 regex `(?:import OR export)\b[^;]*?\bfrom\s*["']` — bare `import './x.js'` not followed (header :9 says so); fold.js has none today
- **G6-118** (C, ~3) `tools/protocol/scale-check.ts (main path)`: Test weakness. Start: count a mutant whose run timed out as 'unknown', not as all its cases red [triaged,…  
  _main:_ scale-check.ts:104-106 `// a mutant whose cases can't finish in MUTANT_MS is as red as one that fails them` / `redIds = r.timedOut ? cases : …`
- **G6-119** (C, ~30) `tools/protocol/scale-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: judge the scale rows on counted work, keep the wall bou…  
  _main:_ scale-check.ts rows judged on wall-time growth (S-rows); hep/place-growth adds one counted-work row (S7, whole-world reads/copies) but the others stay wall-bound
- **G6-120** (C, ~3) `tools/protocol/scale-check.ts (main path)`: Test weakness. Start: have the catalogue mutant's row ignore I4 when the library is absent (as the plain …  
  _main:_ scale-check.ts:422 I4 good `(o.skipped === true && !argv.includes("--tree"))||…`: under --tree (the mutant run) a missing library makes I4 red, so the catalogue mutant "passes" with no library
- **G6-129** (C, ~6) `tools/protocol/statecache-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: judge SC11 on CPU time or the off-thread marker, n…  
  _main:_ statecache-check.ts:203-204 `agreed === true && maxLag * 10 < tookMs`: judged on the largest wall gap (relative)
- **G6-130** (C, ~2) `tools/protocol/statecache-check.ts (main path)`: Test weakness. Start: check each spawned process's exit status before comparing its key [triaged, no…  
  _main:_ statecache-check.ts:120-121 `Bun.spawnSync(...)`; `if (p.stdout…pop() === base) still.push(f)`: a child that crashed (empty stdout) counts as "key changed"

### 26. C11: protocol-names-identity (15 rows, ~225 lines)

Risk: low. Waits on: none. names, identity, ids (G6-109: scope it to the inspector; the Hierarchy shows ids on purpose), directory, hello, toast.

Files: `test/client/colour-picker-bench.ts`, `test/client/comps-parity-test.ts`, `test/client/harness-test.ts`, `test/gate/suites.ts`, `test/protocol/directory-check.ts`, `test/protocol/engine-scenarios.ts`, `test/protocol/hello-refused-check.ts`, `test/protocol/identity-check.ts`, `test/protocol/ids-check.ts`, `test/protocol/names-check.ts`, `test/protocol/physlive-check.ts`, `test/protocol/refusedjoin-check.ts`, `test/protocol/toast-group-check.ts`

Shared with another bundle: `test/gate/suites.ts` (C16/C19/C20/C22/C26/C4/C6/C7)

- **AMB-013** (C, ~20) `test/protocol/names-check.ts source rows`: 13 of 58 rows read source only; W1 duplicates agenttools AT12; trim kept them without stating post-PR.  
  _main:_ names-check.ts keeps source-reading rows (e.g. :64 '"/worlds sorts by kind", "server/routes.ts"'); W1 (:319) alongside AT12
- **G4-003** (C, ~5) `test/protocol/names-check.ts --control P3`: names-check --control still reports 1 wrong: P3 is ok at base (WRONG AT BASE); look at why.  
  _main:_ names-check.ts unchanged since 74501a669; P3 row (:287) and --control (:172-185) as written; not run (test lock)
- **G4-050** (C, ~60) `test/client/colour-picker-bench.ts (gated browser)`: Move widgets.js DOM rows down to happy-dom, keep one browser row; check widgets.js imports under…  
  _main:_ colour-picker-bench.ts still a gated browser suite (suites.ts:290)
- **G4-140** (C, ~2) `test/protocol/directory-check.ts:657`: D40b tests only that 21 chars is refused; isMinted accepts 20 or 24; add a 24-char positive and 23-char negati…  
  _main:_ :665 only `!isMinted("u-" + "a".repeat(21))`; no 24-char positive / 23-char negative (directory.ts:26 accepts 20 or 24)
- **G4-147** (C, ~10) `test/protocol/identity-check.ts:315 RS2b`: RS2b sleeps 2600 ms past the 2 s sweep, so dropping only the mint-time sanctionSweep stays green. Proposed…  
  _main:_ now :339 tryUntil "Moss is muted on the fresh leg" waits through the 2 s sweep, so dropping the mint-time sweep stays green; no immediate read
- **G4-150** (C, ~10) `test/protocol/names-check.ts (--control/--mutants)`: names-check reads any thrown row as 'red as expected' at base. Start: rows list modules they may…  
  _main:_ --control :180-182 a FAIL at base is "as expected" unless guard row or "Cannot find package"; no absentAtBase list
- **G4-151** (C, ~5) `test/protocol/names-check.ts A5`: re-targeted station-takes-pose mutant applies but A5 stays green; its "old station refused" leg may not test what i…  
  _main:_ :78 station mutant row and :392 A5 unchanged since 333; not run (needs --mutants)
- **G4-152** (C, ~10) `test/protocol/names-check.ts:537,595; test/protocol/physlive-check.ts:182`: K5 "the spec gives..." reads POSE-WIRE.md; OS4 computes cyc/card/typeRow/…  
  _main:_ names K5 :538 reads POSE-WIRE.md (:113); OS4 :596-600 computes now/old/sch; physlive W2 :182 `code(r) === "solid"` (refusal cause not re-read)
- **G4-212** (C, ~30) `toast-group-check, refusedjoin-check, comps-parity-test, harness-test, colour-picker-bench, server-clock-test, version-route-test, voice-wire-test`: …  
  _main:_ names unchanged (e.g. test/protocol/refusedjoin-check.ts, toast-group-check.ts drive a browser; engine-scenarios.ts still in test/protocol, header "Writes the physics conformance scenarios")
- **G4-213** (C, ~40) `toast-group-check.ts`: errorToast grouping testable under happy-dom like soundclock-check; move down.  
  _main:_ toast-group-check.ts still a browser check (not happy-dom)
- **G6-106** (C, ~25) `tools/protocol/hello-refused-check.ts (main path)`: Test weakness. Start: HR3: execute the refusal paths instead of grepping for their strings [triag…  
  _main:_ hello-refused-check.ts:31-33 HR3 `/case 'refused'/.test(net) && … /refusalWords/.test(cap)`: a source grep, nothing runs
- **G6-107** (C, ~2) `tools/protocol/identity-check.ts (main path)`: Test weakness. Start: assert j2 resolved to wren's identity (its snapshot.you) before C2 compares the …  
  _main:_ identity-check.ts:177 `const j2 = await t1.join("orchard", "Wren", { agentToken: "tok-wren" });`: j2.snapshot.you is never asserted before C2 compares you(j3) with you(j1)
- **G6-108** (C, ~2) `tools/protocol/identity-check.ts (main path)`: Test weakness. Start: assert both non-owner requests were refused with their codes [triaged, not repro…  
  _main:_ identity-check.ts:283-284 waits for "an error" on fern and vis; their refusal codes are never checked
- **G6-109** (C, ~2) `tools/protocol/ids-check.ts (main path)`: Test weakness. Start: restore main's H5 absence check (no showid button / showId toggle) [triaged, not repr…  
  _main:_ ids-check.ts:215-219 H5's title says "no 'show id' button" but nothing checks for its absence. Scope it to the inspector: the Hierarchy's 'show ids' option (panels.js:150) exists on purpose
- **G6-110** (C, ~2) `tools/protocol/names-check.ts (main path)`: Test weakness. Start: assert the cup exists and the refusal names the reserved 'live' [triaged, not repro…  
  _main:_ names-check.ts:532-536 K4: `g`/`st` only need /^refused/; the cup's create isn't asserted and the refusal needn't name 'live'

### 27. C12: protocol-agent-shove (8 rows, ~54 lines)

Risk: low. Waits on: none. agentshove, agenttools, shove.

Files: `test/protocol/agentshove-check.ts`, `test/protocol/agenttools-check.ts`, `test/protocol/shove-check.ts`

- **G4-131** (C, ~3) `test/protocol/agentshove-check.ts:106`: anyPunt matches refused requests by id in the body, but refused bodies carry argNames only, so the helper can…  
  _main:_ :106 `anyPunt = ... JSON.stringify(e.body ?? {}).includes(`"${N(id)}"`)`
- **G4-132** (C, ~15) `test/protocol/agenttools-check.ts AT9; batch-driving tests`: tests that drive one connection hard hit the busy meter on slow runners; pace against th…  
  _main:_ AT9 (:390) etc. only gained busyEvidence() reporting (:188-195); no pacing against the meter
- **G4-173** (C, ~15) `test/protocol/shove-check.ts`: S0, S1, S11, S14, S20, S25 have no mutant; header explains only S7 and S8.  
  _main:_ MUTANTS case lists cover S2-S6,S9,S10,S12,S13,S15-S19,S21-S24; none for S0,S1,S11,S14,S20,S25
- **G4-216** (C, ~6) `tools/agentshove-check.ts:253 AS15`: AS15 doesn't check move=false throughout; start: read authority's table for the agent in the rejoin snapshot bef…  
  _main:_ agentshove-check.ts:243 comment "the authority's own table between the join and the replay isn't read here"; only `after?.table?.move === false`
- **G6-092** (C, ~2) `tools/protocol/agentshove-check.ts (main path)`: Test weakness. Start: assert the second move reached the crate (or failed with its code) [triaged, n…  
  _main:_ agentshove-check.ts:200-204 AS8: `const tA = T(await wA)` is only checked negatively (!/solid…/); the first walk's outcome is never asserted
- **G6-093** (C, ~4) `tools/protocol/agentshove-check.ts (main path)`: Test weakness. Start: assert a too-fast refusal occurred before the retry [triaged, not reproduced].  
  _main:_ agentshove-check.ts:236-240 AS16 asserts s1/s2 ok and the walk arrived; nothing shows the track was spent (a too-fast "not yet" happened)
- **G6-094** (C, ~3) `tools/protocol/agenttools-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier after the refused create instead of 300 ms…  
  _main:_ agenttools-check.ts:216 `await pause("refused creates have had their chance to mint something (they must not)", 300)`
- **G6-095** (C, ~6) `tools/protocol/agenttools-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: observe tries via an event, not a sampled count [t…  
  _main:_ agenttools-check.ts:447 `tryUntil("the drop counted one try", () => rid.redial?.tries === 1, {ms:1500, step:5})`: samples a transient count (its comment says so)

### 28. C14: protocol-misc-a (12 rows, ~310 lines)

Risk: low. Waits on: none. attack, batch2, fork-reset, freeze, gaps, hostile, mover, r8, r9, reset-race, sweep, settle, setup.

Files: `importer-check.ts`, `pretrans-check.ts`, `r10-check.ts`, `r11-check.ts`, `r9-check.ts`, `scars-check.ts`, `spec/fixtures/replay/README.md`, `test/protocol/attack-check.ts`, `test/protocol/fork-reset-check.ts`, `test/protocol/freeze-check.ts`, `test/protocol/gaps-check.ts`, `test/protocol/hostile-check.ts`, `test/protocol/mover-check.ts`, `test/protocol/r8-check.ts`, `test/protocol/r9-check.ts`, `test/protocol/reset-race-check.ts`, `test/protocol/settle-check.ts`, `test/protocol/setup-check.ts`, `test/protocol/sweep.ts`

Shared with another bundle: `test/protocol/attack-check.ts` (C13)

- **AMB-012** (C, ~5) `test/protocol/mover-check.ts:48`: Negative-of-old-text clause listed in M12; not in trim's applied or kept lists.  
  _main:_ mover-check.ts:45 D1 still regex-matches old text ("running \? 4\.0 : 1\.55") as negatives
- **G4-015** (C, ~40) `hostile-check.ts R120/R173/R194/R228/R228b :170-205`: Direct unit calls inside the fold-proof suite; move them (R228b only cover of a malformed trans…  
  _main:_ hostile-check.ts R120 :181, R173 :186, R228 :192, R228b :198, R194 :207 still inside the fold-proof suite
- **G4-026** (C, ~200) `r8/r9/r10/r11/scars-check, pretrans-check K7-K26`: Suites grouped by review round not subject; pretrans K7-K26 belong with importer-check; regroup la…  
  _main:_ r8/r9/r10/r11/scars-check and pretrans-check K7-K26 (:12, :189) still grouped by round
- **G4-029** (C, ~15) `spec/fixtures/replay/README.md`: replay sweep checks simDigest only; the recorded instant-fold digest is never checked; add that check.  
  _main:_ spec/fixtures/replay/README.md "The instant-fold `digest` is recorded but nothing checks it today."
- **G4-133** (C, ~4) `test/protocol/attack-check.ts:2 (gaps-check.ts:24-25)`: PROTOCOL_LAB control arm fails to load (scratch archive has door.js, not authority.js).  
  _main:_ gaps-check :24-25 `labAt(BASE, ["door.js", ...])` then `import(B + "authority.js")`; attack-check same lab arm
- **G4-157** (C, ~2) `test/protocol/r9-check.ts:284 L3`: Escape hatch: good is o.logged OR (trigger===null && by===null); if a no-physics grab becomes logged the row skips…  
  _main:_ r9 :284 `(o.logged OR (o.trigger === null && o.by === null))`
- **G4-158** (C, ~15) `test/protocol/reset-race-check.ts:77-79`: reset-race gate sits before the whole WorldLog.request so the recheck after warm() is unpinned; SR: gate in…  
  _main:_ :78-79 "a gate in front of the whole real WorldLog.request ... so the recheck's place after warm() isn't pinned here"
- **G4-169** (C, ~5) `test/protocol/settle-check.ts:113`: Trailing comment says simlayer worldPose reads no sockets; since sockets became child entities it probably does, …  
  _main:_ :113 comment still "simlayer worldPose reads no sockets" + delete cup workaround; whether worldPose now reads socket children unprobed
- **G4-170** (C, ~1) `test/protocol/setup-check.ts`: setup-check SU6's Bearer reply isn't scanned for the token; tighten with !claim.text.includes(t) in SU6.  
  _main:_ :212 SU6 asserts status/account/stored/before/after; never checks claim.text omits the token t
- **G4-219** (C, ~15) `tools/protocol/freeze-check.ts F26`: Missing row that founds a world with an owner key in genesis and presents that key.  
  _main:_ freeze-check.ts:132 F26 label: "an arbitrary key: this genesis names no founder's, so a real founder key is untested"
- **G6-104** (C, ~4) `tools/protocol/fork-reset-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: freeze the authority's rate clock in the test or s…  
  _main:_ fork-reset-check.ts:182-184 eight creates against ACT_RATE=5 on the wall clock, `firstRate <= 5`: slow creates spread across the window
- **G6-112** (C, ~4) `tools/protocol/reset-race-check.ts (main path)`: Test weakness. Start: DW1: record the sync/rename order and assert sync precedes rename [triaged, no…  
  _main:_ reset-race-check.ts:186-187 DW1 counts `synced++` and never records order against the rename

### 29. C15: protocol-misc-b (15 rows, ~236 lines)

Risk: low. Waits on: none. eidosim-live, kernel, parity, pretrans, scripts, shiplist, soundclock, verbclasses.

Files: `test/protocol/eidosim-live-check.ts`, `test/protocol/kernel-check.ts`, `test/protocol/parity-check.ts`, `test/protocol/pretrans-check.ts`, `test/protocol/scripts-check.ts`, `test/protocol/shiplist-check.ts`, `test/protocol/shiplist-probe.ts`, `test/protocol/soundclock-check.ts`, `test/protocol/verbclasses-check.ts`

Shared with another bundle: `test/protocol/shiplist-check.ts` (C13)

- **G4-012** (C, ~5) `FC1b check`: FC1b doesn't tell hand sides apart; start: require leftHand.side's sign for the body's left.  
  _main:_ shiplist-probe.ts:1209 FC1b "on opposite sides (which is which isn't checked)"
- **G4-028** (C, ~60) `shiplist-probe.ts F2 :155, sleeps :665 :687`: F2 repeats shiplist-check P1/P1c; 102 literal sleeps (~91 s), the 2.5 s and 2 s ones first.  
  _main:_ shiplist-probe.ts F2 :155 still there; ~100 sleep() calls, `await sleep(2500)` at :336, :635, :1010
- **G4-141** (C, ~5) `test/protocol/eidosim-live-check.ts:125 K9`: "No face buried under its own parts" has no assertion of its own (implied by asc()); intent unclear.  
  _main:_ :100 comment "no face buried under its own parts"; :124 K9 asserts only asc()/top, nothing of its own for burial
- **G4-142** (C, ~5) `test/protocol/eidosim-live-check.ts:3, :54`: K5 runs labhost over the lab catalogue; use livehost with ENGINE_CATALOGUE.  
  _main:_ :8 `import { openLive } from "../harness/labhost.ts"`; :54 K5 "labhost's openLive: the lab catalogue"
- **G4-149** (C, ~10) `test/protocol/kernel-check.ts:178`: K3b is red whenever the pin has no firstDeploy, so the documented change re-pin turns it red. K3b should tamper w…  
  _main:_ :167 comment "after a change's re-pin (companions, no firstDeploy) it is red until it learns that shape"; :169 `if (!fd) return [false, ...]`
- **G4-154** (C, ~5) `test/protocol/parity-check.ts:215 D7`: D7 depends on joins from D1-D6; under --only D7 it passes on an empty log. Start: D7 makes its own join, or --…  
  _main:_ :217 `good: (o) => !o.declares && !o.agent && o.lines > 1 } // ... under --only D7 nobody has joined`
- **G4-156** (C, ~-100) `test/protocol/pretrans-check.ts (14 blocks)`: Scratch dir + genesis + translate + parse pasted 14 times; one translated(tag, rows) helper.  
  _main:_ 24 `genesis` mentions, no translated() helper
- **G4-172** (C, ~4) `test/protocol/shiplist-check.ts:223`: R1 silently skips plans that need a choice or error in the planner, and no part-specific addition is tried. Pri…  
  _main:_ :222 `if (r0.choice OR r0.errors.length) continue;` — skipped silently, nothing printed
- **G4-175** (C, ~1) `test/protocol/verbclasses-check.ts:29`: Subset row allows inbox in WIRE_READS while verbclasses.js:13 says inbox is not a spectator's; harmless while…  
  _main:_ verbclasses-check.ts:29 `sub(V.WIRE_READS, new Set([...V.READ_ONLY, "wait", "whois", "inbox"]))` vs verbclasses.js:11 "`inbox` is a body's but not a spectator's" (harmless: exact pin at :27)
- **G4-220** (C, ~10) `tools/protocol/scripts-check.ts:164-184`: --control can't run at bbc9ac22 (missing authority.js, unguarded import); start: pick a loadable base or tr…  
  _main:_ scripts-check.ts:36 `const BASE = "bbc9ac22"`; --control (:175) archives that base unguarded (file touched since #333 by range/consent work, not this)
- **G5-053** (D, ~1) `test/protocol/scripts-check.ts:137`: row name "a world.use act..." still says act; those entries are kind request now.  
  _main:_ scripts-check.ts:145 row name "a world.use act is a link, not a depth level"; anchor reads kind "request"
- **G6-055** (C, ~8) `the trim moved IM-I6 to K22 and lost this case`: Test weakness. Start: restore the IM-I6 case (a grant with a sub, then a ban without one, same accou…  
  _main:_ old IM-I6 granted Zed with `sub: "human:discord:9"` and banned without one; pretrans-check K22 (:493-506) has no grant with a sub
- **G6-122** (C, ~15) `tools/protocol/scripts-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound isolation rows on fuel/duty, wall as a coarse b…  
  _main:_ scripts-check.ts isolation rows: `x.ms < 700 && x.other && x.otherMs < 150` (performance.now wall bounds)
- **G6-127** (C, ~1) `tools/protocol/shiplist-probe.ts (main path)`: Test weakness. Start: assert the first click picked the crate up before CU7's put-down [triaged, not r…  
  _main:_ shiplist-probe.ts:321 `await waitFor(...mine().includes('cuball'), 4000); await sleep(800);`: the pickup's result is discarded before CU7
- **G6-128** (C, ~6) `tools/protocol/soundclock-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: inject the clock into playheadOf instead of a wall…  
  _main:_ soundclock-check.ts:26-31 `CLK.noteServerTime(Date.now() + 60_000)` … `Math.abs(at - 5) < 0.5`: wall clock with a 0.5 s tolerance

### 30. C16: mcpl-door-tests (12 rows, ~155 lines)

Risk: low. Waits on: #347, #350 land first (tool-replies-test). MCPL door tests.

Files: `test/gate/suites.ts`, `test/mcpl/buildcheck-route-test.ts`, `test/mcpl/door-cap-gate-live-test.mjs`, `test/mcpl/door-unit-test.ts`, `test/mcpl/join-rfc005-test.ts`, `test/mcpl/net-server-host-test.ts (new)`, `test/mcpl/stdio-door-test.ts`, `test/mcpl/tool-replies-test.ts`

Shared with another bundle: `test/gate/suites.ts` (C11/C19/C20/C22/C26/C4/C6/C7)

- **G4-020** (C, ~80) `mcpl/playtest.ts (deleted)`: McplServerConnection path has no gated test (playtest.ts deleted, main never gated it). Start: gated test driving a scra…  
  _main:_ no file in repo uses McplServerConnection since playtest.ts deleted (0bcfdfdf0); it comes from @animalabs/agent-framework (file:../.siblings), so a gated test needs the sibling present
- **G4-125** (C, ~6) `test/mcpl/join-rfc005-test.ts:914-930 (r2 :744)`: Door row reopens the channel before checking, so a lost channelOpen reset after travel still passes…  
  _main:_ now :743 `const reopened = await shutter.request("channels/open", ...)` before checking initiallyOpen (re-open itself opens)
- **G4-177** (C, ~30) `test/server/door-unit-test.ts:134; NetServer.onEvent`: Body-notice tests stop before the channel; source-reading only. Start: fake host on NetServer,…  
  _main:_ door-unit-test.ts:134-137 reads speechTags/pingDelivery helpers ("net-server.ts's onEvent reaches these through event-wire.ts"); no fake-host channel row
- **G6-038** (C, ~2) `mcpl/door-unit-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: replace the wall-clock maxima with event waits or a generous b…  
  _main:_ door-unit-test.ts:257 `Date.now() - t0 < HTTP_READ_MS + 5_000`, a wall-clock maximum
- **G6-039** (C, ~2) `mcpl/door-unit-test.ts (main path)`: Test weakness. Start: assert the refused loop reply is an error, not only the absence of end:replaced [triaged, …  
  _main:_ door-unit-test.ts:90-91 the result of handleTool isn't kept; the row asserts only `!calls.includes("end:replaced")`
- **G6-040** (C, ~4) `mcpl/tool-replies-test.ts (main path)`: Test weakness. Start: set lastRefusal on a later tick in the fakes, as a WebSocket reply arrives [triaged, no…  
  _main:_ tool-replies-test.ts:143,159 the fakes' puppet() sets `ag.lastRefusal` synchronously, never on a later tick as a WebSocket reply would
- **G6-065** (C, ~3) `tools/buildcheck-route-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: await the eleventh response instead of sleeping [triag…  
  _main:_ buildcheck-route-test.ts:104 `await sleep(1500)` before counting the burst's 429s
- **G6-068** (C, ~4) `tools/door-cap-gate-live-test.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for an end-of-stream marker after withdrawal i…  
  _main:_ door-cap-gate-live-test.mjs:398 `await pause("a signal already in flight lands", 1000)` after the withdrawal
- **G6-069** (C, ~4) `tools/door-cap-gate-live-test.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier (a later frame) instead of 1.5 s [triaged, …  
  _main:_ door-cap-gate-live-test.mjs:376 `typingRaised(full, 1500)` and :421 `pause(..., 1500)` are fixed windows
- **G6-084** (C, ~4) `tools/join-rfc005.test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the close event instead of 500 ms [triaged, not re…  
  _main:_ join-rfc005-test.ts:781 `await pause("…must still be open after it", 500)` before the readyState===OPEN check (the row's "close event" is an absence window)
- **G6-085** (C, ~12) `tools/join-rfc005.test.ts (main path)`: Test weakness. Start: record every persisted watermark, not only the final file [triaged, not reproduced].  
  _main:_ join-rfc005-test.ts:827-830 "any such write would be on disk here": only the final state file is read for a -1 watermark
- **G6-140** (C, ~4) `tools/stdio-door-test.ts (main path)`: Test weakness. Start: race the stderr read against the RPC timeout [triaged, not reproduced].  
  _main:_ stdio-door-test.ts:149 `await new Response(child.stderr).text()` runs only in the catch, after the RPC timeout (up to 60 s)

### 31. C17: mcpl-body-tests (17 rows, ~184 lines)

Risk: low. Waits on: #348 lands first (flight-exit-test). MCPL body tests.

Files: `test/client/held-pose-parity-test.ts`, `test/gate/ungated.json`, `test/mcpl/agent-mesh-collision-test.ts`, `test/mcpl/body-state-mutation-test.ts`, `test/mcpl/body-state-rigs-test.ts`, `test/mcpl/body-state-test.ts`, `test/mcpl/denoise-test.ts`, `test/mcpl/door-media-whitelist-test.mjs`, `test/mcpl/effective-test.ts`, `test/mcpl/flight-exit-test.ts`, `test/mcpl/heightmap-readiness-test.ts`, `test/mcpl/modclose-support-test.ts`, `test/mcpl/poseclip-parity-test.ts`, `test/mcpl/reach-test.ts`, `test/mcpl/water-lifecycle-test.ts`

Shared with another bundle: `test/gate/ungated.json` (C1/C28/C4/C7/D6), `test/mcpl/poseclip-parity-test.ts` (D6)

- **G4-002** (C, ~30) `test/mcpl/poseclip-parity-test.ts:10`: The library-backed posture parity check (real VRMs + VRMA clips from EIDOVERSE_DIR) was deleted; parity is pin…  
  _main:_ poseclip-parity-test.ts uses fixture()/postureFixture() only; no EIDOVERSE_DIR row (file untouched since 74501a669)
- **G4-117** (C, ~20) `test/mcpl/agent-mesh-collision-test.ts`: mesh-collision check compares index count and y extent only; per-vertex comparison is a bigger test change.  
  _main:_ :10 "count and y extent, not each vertex"
- **G4-118** (C, ~40) `test/mcpl/body-state-mutation-test.ts row 8`: Row 8's witness pins (27) contacts; fix it and host the file as body-state --mutants (row 1 witness fix…  
  _main:_ :19 witness "every contact (27) scales about the body root"; still ungated (ungated.json:7 "MERGE into body-state as --mutants pending")
- **G4-119** (C, ~25) `test/mcpl/body-state-rigs-test.ts:34`: Only real-rig corpus run; make it an EIDOVERSE_DIR section of body-state-test and add a contacts-count clause …  
  _main:_ :33-34 checks only contacts' quality/finite/normal (passes on empty contacts object); still separate & ungated (ungated.json:8)
- **G4-121** (C, ~10) `test/mcpl/denoise-test.ts:430`: Pacing row uses 130 ms sleeps with a <=3 pulse bound; flakes when sleeps stretch.  
  _main:_ :438 `await pause("pacing across pulse windows...", 130)` x5 then `afterPacing >= 2 && afterPacing <= 3`
- **G4-122** (C, ~20) `test/mcpl/effective-test.ts:302-340`: "no invented event during folded replay" and "live mount and folded late join agree": the test's own fold helpe…  
  _main:_ :65 own `fold` helper; :327-338 "the synthetic order a folded join produces (stateToEntries)"
- **G4-124** (C, ~8) `test/mcpl/flight-exit-test.ts:346; door-media-whitelist-test.mjs:52-53`: "lie on the ground" compares against 0 not heightAt; the "say injected" cont…  
  _main:_ flight-exit :359 `Math.min(...ys) >= -1e-6` (vs 0, not heightAt; onGround also checked); door-media :53 `guard.replace(...).includes('"say"')` is a string tautology, not the matcher
- **G4-126** (C, ~?) `test/mcpl/modclose-support-test.ts`: Gated by H18 then re-ungated (tracker 1693f4ad3): held-pose-parity crashes on the gate's empty library, modclose…  
  _main:_ ungated.json:3 "red: the shared platform's support holders read empty ({})...still red alone, 11-16"
- **G4-127** (C, ~0 (run it)) `test/mcpl/reach-test.ts:88`: Fix applied (unconditional check) but never run: no rig store on the host.  
  _main:_ reach rows at :80-95 present; unrun for lack of a rig store (not checkable by reading)
- **G6-046** (C, ~?) `test modclose-support`: modclose-support red, not investigated.  
  _main:_ ungated.json:3 "modclose-support-test.ts: red: the shared platform's support holders read empty ({}) … still red alone, 11-16"; cause not found
- **G6-059** (C, ~4) `tools/agent-mesh-collision-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the walk to be planned instead of 2.5 s […  
  _main:_ agent-mesh-collision-test.ts:207 `await pause("the pen's model download, held up", 2500)`
- **G6-077** (C, ~4) `tools/effective-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: evaluate against the sequencer clock sampled at look(), not a…  
  _main:_ effective-test.ts:352-360 B1's expected phase is hand-computed from `t0 = Date.now()`; look() runs later, so the phase drifts under load (period 20 s, the text match is to 0.1 m)
- **G6-078** (C, ~6) `tools/effective-test.ts (main path)`: Test weakness. Start: have the replay fake call the handler with live:false, as a real replay does [triaged, no…  
  _main:_ effective-test.ts:75-76 `if (live && entry.verb === "comp") A.onThingChange(...)`: folded replay never calls the handler, while agent.ts:1129 calls onThingChange(c, …, live=false)
- **G6-079** (C, ~10) `tools/flight-exit-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound on simulated time, not wall time [triaged, not reprod…  
  _main:_ flight-exit-test.ts:253-261 `const t0 = Date.now(); … setTimeout(go, 700) … landedAt < 1000`: wall-clock deadline row (#348 edits this file, not these lines)
- **G6-083** (C, ~2) `tools/heightmap-readiness-test.ts (main path)`: Test weakness. Start: assert a cache exists (defined) before comparing identities [triaged, not repro…  
  _main:_ heightmap-readiness-test.ts:59-63 `const beforePending = routeGrid(); … whilePending === beforePending`: passes undefined === undefined if there's no cache
- **G6-149** (C, ~2) `tools/water-lifecycle-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait on the old continuation's settle instead of 100 ms…  
  _main:_ water-lifecycle-test.ts:71 `await pause("…and the answer handed back", 100);`
- **G6-150** (C, ~3) `tools/water-lifecycle-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the server to see the pending read before rele…  
  _main:_ water-lifecycle-test.ts:105 `await pause("the re-measure's download fails first", 100);`: the failure is never confirmed before `down = false`

### 32. C18: shared-reach-structure-tests (14 rows, ~237 lines)

Risk: low. Waits on: none. Reach, structure, nav, simmath tests, plus reachlive.

Files: `shared/navgrid.js`, `test/client/armsolve-test.ts`, `test/client/door-wording-test.ts`, `test/client/grant-command-test.ts`, `test/client/nameplate-card-probe.mjs`, `test/client/plateanchor-test.ts`, `test/client/reachlive-test.ts`, `test/client/skywatch-test.ts`, `test/client/uneven-support-test.ts`, `test/client/xr-entry-effects-test.ts`, `test/client/xrpanels-contract-test.ts`, `test/fixtures/reach-frame-fixture.ts`, `test/shared/hierarchy-test.ts`, `test/shared/navgrid-test.ts`, `test/shared/reach-continuity-test.ts`, `test/shared/reachrig-test.ts`, `test/shared/schema-layers-test.ts`, `test/shared/shape-attach-test.ts`, `test/shared/shape-physics-test.ts`, `test/shared/shape-render-test.ts`, `test/shared/simmath-test.ts`, `test/shared/structure-oracle.ts`, `test/shared/structure-route-test.ts`, `test/shared/structure-threshold-test.ts`, `tools/assets/rig-load.mjs`

Shared with another bundle: `test/client/armsolve-test.ts` (C21), `test/client/nameplate-card-probe.mjs` (C28), `test/client/uneven-support-test.ts` (C25), `test/client/xrpanels-contract-test.ts` (C21)

- **G3-107** (C, ~10) `test/.../structure-oracle.ts:9`: structure oracle doesn't count a collinear overlap along a wall as a crossing.  
  _main:_ structure-oracle.ts:18-19 "A leg running along a wall's line is not counted as crossing it."
- **G4-019** (C, ~10) `libraryRigs() (reach suites)`: libraryRigs() repeats rigs that assets/opt holds. Start: skip names present in VRM_DIR, then rebaseline the reach suit…  
  _main:_ tools/assets/rig-load.mjs:17 "[...rigs(), ...libraryRigs()] names it twice"; reach-frame-fixture.ts:11 concatenates both
- **G4-022** (C, ~15) `navgrid test (time bound)`: Navgrid time check replaced by probe count; a costlier probe at the same count isn't caught. Start: weigh probes by colli…  
  _main:_ navgrid-test.ts:112/:122 bound on `navStats.probes` count only
- **G4-033** (C, ~20) `test/client/armsolve-test, xr-entry-effects-test, skywatch-test, simmath-test, hierarchy-test, door-wording-test`: Duplicate or misnumbered section l…  
  _main:_ files unchanged since 74501a669 (armsolve, xr-entry-effects, skywatch, simmath, hierarchy, door-wording); labels not re-read line by line
- **G4-070** (C, ~30) `test/client/reachlive-test.ts:138,435`: The strict spike/inverted checks are red at last measurement (~66x, 440/1296) and the suite is ungated (no ri…  
  _main:_ reachlive-test.ts still in ungated.json (no rig fixture), untouched since 74501a669
- **G4-071** (C, ~5) `test/client/reachlive-test.ts:600`: A second "...and it ran on every rig" row counts reaches, not rigs (same weakness as #481, which was fixed per ri…  
  _main:_ reachlive-test.ts:606 `check('...and it ran on every rig', tested >= 14, ...)` counts reaches
- **G4-203** (C, ~40) `test/shared/reach-continuity-test.ts`: Only rows through Avatar._applyReach; keep as reachlive's through-the-Avatar section using the fixture fallbac…  
  _main:_ reach-continuity-test.ts drives av._applyReach (:31); ungated.json:41 "MERGE into reachlive pending"
- **G4-204** (C, ~60) `test/shared/reachrig-test.ts -> reachlive-test.ts`: Merge reachrig's unique rows (:108, :136, :164-166 only cover) into reachlive, add good.length>=1…  
  _main:_ ungated.json:42-43: reachlive "no rig-fixture fallback yet"; reachrig "MERGE into reachlive pending"
- **G4-205** (C, ~30) `test/shared/shape-*.ts, grant-command-test:64, uneven-support-test:298, xrpanels-contract-test:55, schema-layers-test:148, nameplate-card-probe:229, …  
  _main:_ e.g. grant-command-test.ts:64 `r === undefined OR !('until' in ...)`; uneven-support-test.ts:298 `agent.supportSeams > 0`; shape-*.ts ST6/PV2/PT4/PT5 via code(...)
- **G4-206** (C, ~6) `test/shared/simmath-test.ts:102`: expT is swept over +-700 only, so its cutoffs (simmath.js:120-121) are unpinned. Add pinned-bits rows for expT at -…  
  _main:_ simmath-test.ts:103 sweep `expT((next() - 0.5) * 1400)`; :70 checks only expT(710)/expT(-746); cutoffs simmath.js:120-121 (709.782712893384, -745.2) unpinned at the edge
- **G4-207** (C, ~5) `test/shared/structure-route-test.ts:157`: Routing bound is wall-clock (worstMs); fails under CPU quota.  
  _main:_ structure-route-test.ts:160 `worstMs < 2000 * WAIT_SCALE`
- **G4-208** (C, ~?) `test/shared/structure-threshold-test.ts:46`: Comment admits an undiagnosed order dependence: process-wide headless state after the foreign-wall block…  
  _main:_ structure-threshold-test.ts:37 "after the foreign-wall block below, process-wide headless state turns two of their rows red (undiagnosed)"
- **G5-042** (D, ~5) `test ragdoll/support suite :128`: The :128 "KNOWN RED" comment is stale (snap row green 3.90x <= 6, 0/864 backwards); the :420 essay is current; smal…  
  _main:_ file is test/client/reachlive-test.ts:128 "⚠ KNOWN RED: the check below is strict (spike <= 6)"
- **G6-142** (C, ~1) `tools/structure-threshold-test.ts (main path)`: Test weakness. Start: assert the first walk started (a target or legs) before the sealed replacement …  
  _main:_ structure-threshold-test.ts:236-238 `const old=b.walkTo(-3,-3,true); const result=await walk(b,…)`: the first walk is never shown to have started

### 33. C19: shared-words-schema-tests (13 rows, ~95 lines)

Risk: low. Waits on: none. Door wording, captions, blueprint, editschema, worldentity tests.

Files: `test/client (new)`, `test/fixtures`, `test/gate/suites.ts`, `test/shared/blueprint-test.ts`, `test/shared/captions-test.ts`, `test/shared/door-wording-test.ts`, `test/shared/editor-range-test.ts`, `test/shared/editschema-test.ts`, `test/shared/framebudget-test.mjs`, `test/shared/glb2vrm-test.ts`, `test/shared/skywatch-test.ts`, `test/shared/worldentity-test.ts`

Shared with another bundle: `test/gate/suites.ts` (C11/C16/C20/C22/C26/C4/C6/C7)

- **G4-202** (C, ~25) `test/shared/glb2vrm-test.ts:101`: glb2vrm check is only 'neither refusal message'; a positive pass-marker needs a skinned fixture.  
  _main:_ glb2vrm-test.ts:117 "checked as: neither of the gate's two refusal messages" — no positive pass marker
- **G4-209** (C, ~40) `test/shared/worldentity-test.ts §4 :513-523`: Tests client/lib/edit/tabs.js; move to test/client.  
  _main:_ worldentity-test.ts:29 imports client/lib/edit/tabs.js; §4 at :244 "the left column's tab memory (edit/tabs.js)"
- **G6-062** (C, ~2) `tools/blueprint-test.ts (main path)`: Test weakness. Start: capture the bulb's id before undo and assert that id is gone [triaged, not reproduced].  
  _main:_ blueprint-test.ts:90 `!E()[partOf(E(), 'lamp-1', 'bulb')]`: after undo partOf finds nothing, so E()[undefined] passes whatever happened to the bulb
- **G6-066** (C, ~4) `tools/captions-test.ts (main path)`: Test weakness. Start: add a fixture with only a `line` (no window) for describeCaptions/captionsDetail [triaged,…  
  _main:_ captions-test.ts:24 every fixture is a `window:` value; no `line:`-only (today's shape, captions.js:145) fixture for describeCaptions/captionsDetail
- **G6-070** (C, ~3) `tools/door-wording-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: have the fake send 4002 after the agent reports joined, no…  
  _main:_ door-wording-test.ts:734 `"taken-over": (ws) => { ws.send(snapshot()); setTimeout(() => ws.close(4002, …), 200); }`
- **G6-071** (C, ~1) `tools/door-wording-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: widen or remove the wall limits (they test timers, not bud…  
  _main:_ door-wording-test.ts:263 `… && Date.now() - t0 < 3000` (budgetMs 1000 + grace 500)
- **G6-072** (C, ~3) `tools/door-wording-test.ts (main path)`: Test weakness. Start: have the fake record entering its hang branch and assert it [triaged, not reproduced].  
  _main:_ door-wording-test.ts:64 `if (follow === "hang") return new Promise(() => {})`: the fake doesn't record that the hang branch ran
- **G6-073** (C, ~2) `tools/door-wording-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound on outcome, not wall time; settle by event [triaged,…  
  _main:_ the same :263 wall bound on the screenshot hang; the outcome is timed, not settled by event
- **G6-074** (C, ~3) `tools/door-wording-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: widen or event-drive the interruption window [triaged, not…  
  _main:_ door-wording-test.ts:742 the restart fake closes 1001 at 300 ms and answers at 9000 ms; the interruption window is fixed timers
- **G6-075** (C, ~2) `tools/editor-range-test.ts (main path)`: Test weakness. Start: assert the valid src was written alongside the refused width/radius [triaged, not repr…  
  _main:_ editor-range-test.ts:102,104 labels say "its src still commits" but assert only `errors.length > 0 && x.v !== 0`
- **G6-076** (C, ~3) `tools/editschema-test.ts (main path)`: Test weakness. Start: fail when a descriptor-backed row is rowless (or list the expected rowless set) [triaged…  
  _main:_ editschema-test.ts:477 `if (!g) { rowless.push(…); continue; }`: rowless fields are only printed in F2a's label, never failed (not changed by the post-#333 additions)
- **G6-082** (C, ~6) `tools/framebudget-test.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: inject the clock into the hidden-loop row [triaged, not re…  
  _main:_ framebudget-test.mjs:152 `await settle(300); rafCalls = 0; await fb.nextFrame();`: the hidden-loop row is judged after a 300 ms wall settle
- **G6-139** (C, ~1) `tools/skywatch-test.ts (main path)`: Test weakness. Start: assert the agent installed skyState before calling checkSky [triaged, not reproduced].  
  _main:_ skywatch-test.ts:80-82 "authored-only static sky never speaks" `events.length === 0` with no check that skyState was installed

### 34. C20: client-audio-tests (15 rows, ~276 lines)

Risk: low. Waits on: #349 lands first (mic-ptt, micstate tests). Client audio tests.

Files: `test/client/audio-upload-test.ts`, `test/client/mic-hud-probe.mjs`, `test/client/mic-ptt-test.mjs`, `test/client/micstate-test.mjs`, `test/client/sound-probe.ts`, `test/client/tts-fault-test.ts`, `test/client/tts-test.ts`, `test/client/ttsrow-test.mjs`, `test/client/voicesfu-recovery-test.mjs (new)`, `test/client/voicesource-real-test.mjs`, `test/gate/suites.ts`, `test/harness/harness-test.ts`

Shared with another bundle: `test/client/sound-probe.ts` (C28), `test/gate/suites.ts` (C11/C16/C19/C22/C26/C4/C6/C7)

- **G3-109** (C, ~4) `test/client/tts-fault-test.ts:208-214`: "panel does not claim ready while provider unavailable" cannot fail (avail ? true arm; \bready\b misses model…  
  _main:_ tts-fault-test.ts:223-224 `avail ? true : !claimsLive` and the regex live-or-ready on word boundaries (misses modelready)
- **G4-007** (C, ~80) `client/lib/audio/voicesfu*.js`: voicesfu/voicesfubridge media-recovery (sfu-media-dead to fresh cred, cap 3, reset on sfu-media-live) and speaker dro…  
  _main:_ no test references sfu-media-dead/sfu-media-live (only voicesfu.js, voicesfubridge.js); voicesfu-devtrack covers device stop, not recovery
- **G4-032** (C, ~10) `test/client engines/piper row`: After the engines import fix, "failed load leaves NO engine selected" is still weak (nothing was ever selected).  
  _main:_ tts-fault-test.ts:85 "failed load leaves NO engine selected" checks `!synthProvider()?.available?.()` with nothing selected before
- **G4-035** (C, ~20) `test/client/audio-upload-test.ts :100-111`: Only rows for probe-harness proveOwned; move them to harness-test.ts.  
  _main:_ audio-upload-test.ts:98-108 proveOwned negative controls still here (file touched since only for the limits change)
- **G4-061** (C, ~15) `test/client/mic-hud-probe.mjs:61-71`: The HUD check is sampled once after ON. Poll after OFF that micPublished and the slash never coexist, with an O…  
  _main:_ mic-hud-probe.mjs still ungated, untouched since 74501a669
- **G4-062** (C, ~20) `test/client/mic-ptt-test.mjs (main :124-126)`: Fixed 2600/900 ms sleeps. Wait on a count of speech-machine ticks instead of wall time.  
  _main:_ mic-ptt-test.mjs:127 `pause(..., 2600)`, :128 `pause('past the 700 ms hang time', 900)`; #349 doesn't change them
- **G4-063** (C, ~15) `test/client/mic-ptt-test.mjs:173`: checkbox half of the regex is satisfied by a comment (mictoggle.js:274); drive a focused checkbox + V (only cover)…  
  _main:_ mic-ptt-test.mjs:180 `/checkbox-or-TEXT_INPUT/.test(mt)` (regex alternation) still a source regex
- **G4-064** (C, ~20) `test/client/mic-ptt-test.mjs:175,180,182`: Three source-regex rows in an "execute, not grep" file; 180 could be executed with the listener already dr…  
  _main:_ #349 removes the :175 badge regex row; :180 (V guard) and :182 (audiopanel dimFloor) regex rows remain
- **G4-082** (C, ~20) `test/client/sound-probe.ts`: sound-probe B checks see playback before any gesture so the gesture-unlock queue is unproven; make it a real unlock rece…  
  _main:_ header :10-11 admits "the gesture unlock queue itself is NOT proven here"; B row :110 checks paused===false only
- **G4-087** (C, ~15) `test/client/tts-test.ts:316-325`: The control unsets the synth provider, but speak() still writes 1920 speech frames, so the control shows nothing. I…  
  _main:_ :365 comment now admits "it does not rerun any check with it unset, so it doesn't show the suite going red"; control still proves nothing
- **G4-088** (C, ~8) `test/client/ttsrow-test.mjs`: No row pins the empty-list loading-row case that #851's one-liner fixed in ttslist.js syncSelection; the fix is unpinne…  
  _main:_ no ttsrow row renders an empty list then a loading row (ttslist.js:92 guard `loading row vs ... (empty list)` unpinned); :150 only checks empty stays in place
- **G4-091** (C, ~5) `test/client/voicesource-real-test.mjs:26`: The core.js mock is dead (voicesource.js imports report from base.js), so it passes whatever it returns; d…  
  _main:_ :16-19 dead mock kept with comment "Left from when voicesource.js took `report` from core.js"; voicesource.js:7 imports base.js
- **G4-228** (C, ~30) `tts labels row`: Applied as labels only; there is no remember/forget round-trip row.  
  _main:_ tts-test.ts:314 "voicestore: identity is digests (remember/forget, IndexedDB, is not run here)"; ttsrow-test stubs rememberVoice/forgetVoice
- **G6-009** (C, ~8) `client/lib/engine-piper.js (main path)`: Test weakness. Start: import the real matchEngine (engine-piper.js) in the fake, or add a row that drives ad…  
  _main:_ ttsrow-test.mjs:31 fakes `matchEngine` as onnx&&json boolean; the real one (voiceengines.js:37 + engine-piper score 1 for a lone .onnx) returns piper for a lone .onnx, so ttsrow.js:196's branch is tested against a fake that disagrees
- **G6-011** (C, ~6) `client/lib/micgate.js (main path)`: Fixed sleep/wall-clock bound (load flake). Start: count observed onset ticks with a bounded wait instead of 90 ms…  
  _main:_ micstate-test.mjs:152,170 `await pause("four-plus 20 ms onset ticks ...", 90)`; PR #349 doesn't touch these lines

### 35. C21: client-xr-tests (14 rows, ~191 lines)

Risk: low. Waits on: none. XR probes; G6-153: the xr-mirror "stops drawing" check passes trivially once the killswitch has fired.

Files: `test/client/armsolve-test.ts`, `test/client/dropdown-test.ts`, `test/client/xr-debug-live-probe.mjs`, `test/client/xr-desktop-banner-probe.mjs`, `test/client/xr-dropdown-probe.mjs`, `test/client/xr-lifecycle-probe.mjs`, `test/client/xr-mirror-probe.mjs`, `test/client/xr-panel-drag-probe.mjs`, `test/client/xr-plate-card-probe.mjs`, `test/client/xr-pointer-probe.mjs`, `test/client/xr-quad-colour-probe.mjs`, `test/client/xr-render-errors-probe.mjs`, `test/client/xr-ring-probe.mjs`, `test/client/xr-session-lifecycle-test.mjs`, `test/client/xrpanels-contract-test.ts`, `test/harness/probe-harness.mjs`, `test/stubs/xrpanels-domquad-stub.mjs`

Shared with another bundle: `test/client/armsolve-test.ts` (C18), `test/client/xr-session-lifecycle-test.mjs` (A7), `test/client/xrpanels-contract-test.ts` (C18), `test/harness/probe-harness.mjs` (C2/C29)

- **G3-110** (C, ~3) `test/client/xr-plate-card-probe.mjs (VR card .msg)`: xr-plate-card "no message button in VR" is red (btns: flex) once the dead setup was fixed; check…  
  _main:_ probe :164 expects `.pc-btns` display none in VR; index.html:2495-2496 now shows .pc-btns in XR and hides only mention — test is stale (probe ungated, ungated.json:64)
- **G4-034** (C, ~2) `test/client/armsolve-test.ts:92-93 vs :111`: Comment says hand keeps <= 15 deg (roll 85); assertion allows 70-100. Tighten to ~85±3 if intended.  
  _main:_ armsolve-test.ts:93 "(hand keeps ≤ 15°)" vs :111 `forearmRoll > 70 && forearmRoll < 100`
- **G4-093** (C, ~15) `test/client/xr-debug-live-probe.mjs:19-20`: The probe opens the debug quad via domQuadShow directly, never through the ring; a ring-driven open would…  
  _main:_ :19 `dq.domQuadShow('debug', true)` opens directly, never via the ring
- **G4-094** (C, ~40) `test/client/xr-dropdown-probe.mjs -> xr-pointer-probe.mjs`: Merge :62/:64 into xr-pointer-probe, pin the pop-not-in-body DOM fact in dropdown-test; x…  
  _main:_ both xr-dropdown-probe.mjs and xr-pointer-probe.mjs exist; no merge; xr-pointer red on CDP (ungated.json:65)
- **G4-095** (C, ~4) `test/client/xr-mirror, xr-panel-drag, xr-dropdown, xr-lifecycle probes`: Probes call iwerInit(pg) without cloud:'off' (same sky-guard class as 118); …  
  _main:_ mirror :19, panel-drag :10, dropdown :10, lifecycle :27 all `await iwerInit(pg)` with no {cloud:'off'} (harness supports it, probe-harness.mjs:151)
- **G4-096** (C, ~6) `test/client/xr-pointer-probe.mjs:449`: xr-pointer and xr-plate-card probes drop any console error containing 401, not only the signed-out /whoami fet…  
  _main:_ xr-pointer :449 and xr-plate-card :277 `conErrs.filter((t) => !/401 or whoami/.test(t))`
- **G4-097** (C, ~2) `test/client/xr-quad-colour-probe.mjs (:307)`: The session-end evaluate isn't raced, so a pinned page hangs before the 3-minute poll; race activeSessi…  
  _main:_ :309 `await pg.evaluate(() => { window.__iwerDevice.activeSession?.end(); });` not raced; probe dies earlier on evaluateHandle (ungated.json:66)
- **G4-098** (C, ~2) `test/client/xr-render-errors-probe.mjs`: per-key rate limit can hide an in-session repeat of a desktop error; also require deskErrs === 0.  
  _main:_ :59 `const deskErrs = frameErrs.length;` and :100 checks only the delta; header :9 admits zero is meaningful only if desktop had none; no deskErrs===0 row
- **G4-099** (C, ~6) `test/client/xr-ring-probe.mjs:20-21`: The Promise.all awaits nothing (no map has .ready), so the 60 frames are the only wait. Poll ink every 100 ms u…  
  _main:_ :20 `await Promise.all(ring.slots.map((m) => m.material?.map?.ready ?? null));` comment admits nothing waits; then 60 frames
- **G4-234** (C, ~30) `xr-mirror-probe.mjs kill run`: Fold the mirror's killswitch run (:84, :100-102) into xr-desktop-banner-probe; mirror probe times out.  
  _main:_ xr-mirror-probe.mjs killswitch rows (:85, :99-101) still there; ungated.json:62 "red ... exit TIMEOUT"
- **G4-235** (C, ~60) `xr-pointer/xr-plate-card/xr-dropdown/xr-panel-drag probes`: The in-page VR controller rig is pasted four times; one vrRig(pg) helper in probe-harness…  
  _main:_ no vrRig helper in test/harness/probe-harness.mjs (grep: none); duplication across the four probes pattern-matched, not diffed
- **G5-046** (D, ~2) `test/client/xr-session-lifecycle-test.mjs:101-114`: Comment places the latch window between end and restore; the row calls the stale shim after resto…  
  _main:_ xr-session-lifecycle-test.mjs:103 "Between 'end' firing and the restore completing"; :109 "ended; restore has run" then stale shim
- **G6-008** (C, ~15) `client/lib/domquad.js (main path)`: Test weakness. Start: run the hidden-panel row against the real domquad raycast, not a stub [triaged, not reprodu…  
  _main:_ xrpanels-contract-test.ts:70 hidden-quad pick row runs over test/stubs/xrpanels-domquad-stub.mjs (`domQuadsPick = () => null`, `domQuadsEnabled = () => false`), never the real domquad raycast
- **G6-153** (C, ~4) `tools/xr-mirror-probe.mjs (main path)`: Test weakness. Start: after the killswitch, compare two screenshots a few frames apart (or count renderer.inf…  
  _main:_ xr-mirror-probe.mjs:63 `liveAcrossShot = after.passes > passesBefore && !after.killed`; :100 `!slow.liveAcrossShot` is trivially true once killed (vacuous)

### 36. C22: client-sky-tests (10 rows, ~254 lines)

Risk: low. Waits on: none. Sky tests.

Files: `(new GPU-only probe)`, `test/client/sky-baked-test.mjs (new)`, `test/client/sky-bands-test.mjs (new)`, `test/client/sky-interim-probe.mjs`, `test/client/sky-interim-test.mjs (new)`, `test/client/sky-lifecycle-test.mjs`, `test/client/skypanel-state-test.ts`, `test/gate/suites.ts`

Shared with another bundle: `test/gate/suites.ts` (C11/C16/C19/C20/C26/C4/C6/C7)

- **G4-008** (C, ~60) `client/lib/sky/sky_baked.js (sky-xr-livehold deleted)`: Real holdLiveDomes/releaseLiveDomes/detachBakedDome restore has no test (sky-lifecycle fakes …  
  _main:_ sky-lifecycle-test.mjs:6 "only its NEIGHBOURS are fakes: ... sky_baked.js (dome hold/park/attach)"; sky-degrade-test also mocks sky_baked (:61)
- **G4-009** (C, ~30) `client/lib/sky/sky_interim.js:39, :54`: Real sky_interim show/hide event is gated nowhere (sky-busy-probe deleted; interim probe ungated, red). Start…  
  _main:_ sky_interim.js:39 `bus.emit('sky-interim', true)` / :54 false; both gated sky suites mock.module sky_interim.js; sky-interim-probe ungated
- **G4-076** (C, ~60) `test/client/sky-flip-probe.mjs`: sky-flip probe coverage (GPU-only, SKY_FLIP_GPU=1: empty measurement, missing phase line, page error) was lost and i…  
  _main:_ sky-flip-probe.mjs is gone from the tree; no other test reads SKY_FLIP_GPU
- **G4-077** (C, ~10) `test/client/sky-interim-probe`: lines not cleared before the reload; applied but no reload-only mutant shown red.  
  _main:_ duplicate of G4-078: sky-interim-probe.mjs:20 clears lines before :21 reload (applied); no reload-only mutant shown red
- **G4-078** (C, ~15) `test/client/sky-interim-probe.mjs reload`: Reload-only mutants stayed green: the first boot logs neither held-from-birth nor world-settled before its…  
  _main:_ sky-interim-probe.mjs untouched since 74501a669; reload half unpinned (not run)
- **G4-079** (C, ~40) `test/client/sky-lifecycle-test.mjs :282-299`: bandCuts pure maths inside a suite that fakes it to one band; own sky-bands-test.mjs.  
  _main:_ sky-lifecycle-test.mjs:88 fakes `bandCuts: () => [0, 1]`; real bandCuts rows at :395 inside the same suite
- **G4-080** (C, ~25) `test/client/sky-lifecycle-test.mjs:157`: Sky lifecycle uses fixed (scaled) 3000/300 ms sleeps instead of waiting for idle/bake-run (waits changed sin…  
  _main:_ sky-lifecycle-test.mjs:157 `elapse("finishSky's 1 s settle, swaps, bakes", 3000)`, :230 `elapse(..., 300)`
- **G4-081** (C, ~3) `test/client/skypanel-state-test.ts :162-165`: MutationObserver read after Bun.sleep(0) may not drain in happy-dom, so the 0-mutations row may not fai…  
  _main:_ file unchanged since 333; `await Bun.sleep(0); mo.disconnect();` then `n === 0` (:164-165); mutant not run
- **G6-137** (C, ~8) `tools/sky-lifecycle-test.mjs (main path)`: Test weakness. Start: gate the bake, enter XR while it is held, then release it (the row's own suggestion)…  
  _main:_ sky-lifecycle-test.mjs:276-277 `BAKE.fail = 1; leave(); …setCloudQuality('low'); enter();`: the failing bake is set up outside XR, not held and released inside the session
- **G6-138** (C, ~3) `tools/sky-lifecycle-test.mjs (main path)`: Test weakness. Start: record presenting frames for both sessions and require some before asserting none we…  
  _main:_ sky-lifecycle-test.mjs:241 `liveInHeadset().length === 0`: no row requires any presenting frames to have been sampled

### 37. C23: client-render-tests (10 rows, ~349 lines)

Risk: low. Waits on: none. Render probes.

Files: `test/client/camera-world-probe.mjs`, `test/client/flora-test.ts`, `test/client/foliage-probe.mjs`, `test/client/gputime-probe.mjs`, `test/client/ground-now-probe.mjs`, `test/client/lamp-slot-policy-test.mjs`, `test/client/realized-lifecycle-test.ts`, `test/client/shadow-fade-test.mjs or a probe`, `test/client/snapframe-render-test.ts (or new probe)`, `test/client/syncgate-probe.mjs`, `test/client/transmission-test.mjs`

- **G4-014** (C, ~15) `flora-test.ts :92-99 vs :104-108`: Corn and sunflower blocks differ by one number (and corn's peel row); a two-row table.  
  _main:_ flora-test.ts:93-108 corn and sunflower blocks still separate near-identical checks
- **G4-043** (C, ~40) `test/client/camera-world-probe.mjs`: Move residencyDistance rows down into realized-lifecycle-test (stub camera parented to a Group); 149 s for 3 row…  
  _main:_ camera-world-probe.mjs still in ungated.json, untouched since 74501a669
- **G4-055** (C, ~20) `test/client/gputime-probe.mjs`: Rows :95-101 repeat gputime-test; probe also hangs past 300 s after native rows.  
  _main:_ gputime-probe.mjs still in ungated.json, untouched since 74501a669
- **G4-056** (C, ~5) `test/client/ground-now-probe.mjs`: Dead subject: the door refuses @world.grass key 'clear'.  
  _main:_ ground-now-probe.mjs:52 `grow({ clear: true })`; componentspec.js:340 grass fields have no `clear`
- **G4-075** (C, ~40) `test/client/shadow-fade-test.mjs:362`: Deleting shadow-toggle-probe left only stub-flag checks, so a real pipeline rebuild or render error on shadow …  
  _main:_ shadow-toggle-probe deleted; shadow-fade-test.mjs uses shadow-fade-core-stub (stub flags), untouched since 74501a669
- **G4-084** (C, ~8) `test/client/syncgate-probe.mjs:115`: `drawnAt >= 1` only excludes frame 0. Record the requesting frame and require drawnAt > it. Not applied: probe r…  
  _main:_ :116 `on.drawnAt !== null && on.drawnAt >= 1` (only excludes frame 0); probe ungated (ungated.json:52)
- **G4-085** (C, ~110 (move)) `test/client/transmission-test.mjs :208-313`: Avatar lamp lifecycle and assignDirty rows (only cover) belong in lamp-slot-policy-test.mjs; re-home.  
  _main:_ LAMP LIFECYCLE / assignDirty rows still in transmission-test.mjs (:199-257)
- **G4-086** (C, ~30) `test/client/transmission-test.mjs:188`: The AUTHORED ZERO row is a regex over avatar.js source; execute the zero-intensity lamp lifecycle instead (ne…  
  _main:_ :172-178 AUTHORED ZERO row "the lamp base uses ?? so an authored zero survives" is a source pin on avatar.js
- **G4-188** (C, ~80) `test/server/snapframe-render-test (tools/fp-snap-probe.ts deleted)`: #333 deleted the only end-to-end first-person snapshot check. Start: browser row…  
  _main:_ no fp-snap-probe; test/client/snapframe-render-test.ts stubs fp_view.js's composer (:49 mock.module), so no real first-person render check
- **G4-217** (C, ~1) `tools/foliage-probe.mjs:124`: Raycast row only requires hits>0 with no core, so "each leaf plane once" is unchecked. Require hits.length === 6 along …  
  _main:_ test/client/foliage-probe.mjs:125 `r.hits.length > 0 && r.hits.every((h) => h !== 'foliage-core')`

### 38. C24: client-flight-avatar-tests (7 rows, ~55 lines)

Risk: low. Waits on: none. Flight tests; G6-080: the telemetry row passes whatever happens (flightEvent is empty).

Files: `test/client/avatar-perf-probe.mjs`, `test/client/flight-test.ts`, `test/client/locomotion-clip-test.mjs`

- **G4-036** (C, ~20) `test/client/avatar-perf-probe.mjs`: 1 FAIL (Bearer header row) then hangs past the 300 s cap.  
  _main:_ avatar-perf-probe.mjs still in ungated.json, untouched since 74501a669; not run
- **G4-053** (C, ~10) `test/client/flight-test.ts:482-490`: Only the fixture is read, so a changed mythos-wings VRM isn't seen until regenerated. When the asset is present,…  
  _main:_ flight-test.ts:481 reads only test/fixtures/mythos-wings-rig.json; no sha256 compare against the asset when present
- **G4-060** (C, ~5) `test/client/locomotion-clip-test.mjs:84`: The test checks per rule and per precedence pair, not every combination; the mantle+lie pair is one uncover…  
  _main:_ locomotion-clip-test.mjs:81 rules/pairs as before; untouched since 74501a669
- **G4-201** (C, ~10) `test/shared/flight-test.ts rig.json half (flight-headless merge)`: The merged flight-headless rig.json half is n/a without MYTHOS_RIG_JSON; never run…  
  _main:_ path moved: test/client/flight-test.ts:1254 `if (!RIG) S.na('leaf forces ...', 'set MYTHOS_RIG_JSON ...')` (no test/shared/flight-test.ts)
- **G6-054** (C, ~3) `the trim merged flight-headless into flight-test and dropped it`: Test weakness. Start: restore the 'took off' event assertion [triaged, not reproduc…  
  _main:_ flight-headless-test's `seen.includes('took off')` (befa6ecbc~1:118) has no counterpart: flight-test.ts never asserts the 'took off' event (shared/flight.js:708)
- **G6-080** (C, ~3) `tools/flight-test.ts (main path)`: Test weakness. Start: stub request as well as say (or make the agent joined) so a resident say via request is coun…  
  _main:_ flight-test.ts:1274-1275 stubs `ag.door`/`ag.say` only; agent.ts:2537 `request(verb…)` unstubbed. Also vacuous today: agent-flight.ts:152 flightEvent is an empty body
- **G6-081** (C, ~4) `tools/flight-test.ts (main path)`: Test weakness. Start: restore main's negative check that a world role update isn't merged into net.myRights [triag…  
  _main:_ main's "the dead hand-merge is gone" (!/net\.myRights = \{ \.\.\.net\.myRights, \.\.\.worldRoles/ in client/lib/world.js) is absent from test/client/flight-test.ts; world.js still exists

### 39. C25: client-physics-support-tests (8 rows, ~102 lines)

Risk: low. Waits on: none. Physics, support, seat, bodygate tests.

Files: `test/client/ammodoll-test.ts`, `test/client/bodygate-test.mjs`, `test/client/capsule-recovery-test.mjs`, `test/client/getup-browser-probe.ts`, `test/client/seatcore-test.ts`, `test/client/support-test.ts`, `test/client/uneven-support-test.ts`

Shared with another bundle: `test/client/uneven-support-test.ts` (C18)

- **G4-037** (C, ~60) `test/client/avatar-test.ts:1027 (ragdoll-shots probe deleted)`: Deleting ragdoll-shots-probe lost the agent-to-browser and late-join fall check with …  
  _main:_ ragdoll-shots probe gone; new getup-browser-probe (#338) covers the browser's own getUp and reload restore floor, not an agent's fall seen by a browser or a late join
- **G4-045** (C, ~10) `test/client/capsule-recovery-test.mjs`: A backoff-shape mutant survives: the backoff shape was never pinned.  
  _main:_ capsule-recovery-test.mjs:52 sets the shipped backoff [400,1600,5000] itself; untouched since 74501a669, no row pins the shape
- **G4-074** (C, ~2) `test/client/seatcore-test.ts:101-114`: Every socketAnchor row uses body:{anchor}; removing sock?.anchor leaves suite green. Add a station-shaped row …  
  _main:_ seatcore-test.ts rows all `body: {anchor}`; none `socketAnchor({anchor:'surface'})`; seatcore.js:138 reads `sock?.anchor ?? sock?.body?.anchor`
- **G4-083** (C, ~3) `test/client/support-test.ts:128-130`: Comment says body at 2.6 over the deck but the seed lifts joints +1.6 (feet under the slab) and row still expec…  
  _main:_ :128 comment "body at 2.6 over the deck" vs :130 `p.push(w[0], w[1] + 1.6, w[2])`; seed or comment still disagree
- **G4-090** (C, ~10) `test/client/uneven-support-test.ts`: Ungated suite has 3 pre-existing reds and exits at once without BLANKET_GLB as well as EIDOVERSE_DIR.  
  _main:_ :54-56 `if (!process.env.EIDOVERSE_DIR or !process.env.BLANKET_GLB) ... process.exit(1)`; still ungated (ungated.json:55, reason now names the avatar store)
- **G6-060** (C, ~5) `tools/ammodoll-test.ts (main path)`: Test weakness. Start: assert capture and terrain contact per yaw before the burial check [triaged, not reproduce…  
  _main:_ ammodoll-test.ts:592-598 steps to rd.done or 900 and checks only `under > 0.25`; no per-yaw capture or terrain contact assert, so a doll that never fell passes
- **G6-061** (C, ~4) `tools/ammodoll-test.ts (main path)`: Test weakness. Start: require a completed, prone fall before judging clearance [triaged, not reproduced].  
  _main:_ ammodoll-test.ts:621-626 face-plant judges `rd.p.head?.y` with no check that rd.done is set or the body lies prone
- **G6-087** (C, ~8) `tools/loadgate-boundary-test.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound on outcome, not 50 ms / 1 s wall [triaged, not…  
  _main:_ old file folded into test/client/bodygate-test.mjs (d1f33d4ab, before #333); its :35/:44/:50/:57 still judge on wall time (`ms < 50`, `ms >= 100 && ms < 1000`)

### 40. C26: client-boot-chat-net-tests (15 rows, ~347 lines)

Risk: low. Waits on: #350 lands first (last-world-test). Boot, chat, net, wiring tests.

Files: `test/client/boot-check.mjs`, `test/client/bus-events-test.ts`, `test/client/chat-log-test.ts`, `test/client/chat-log-test.ts or a probe`, `test/client/chat-scrollback-test.ts`, `test/client/last-world-test.ts`, `test/client/lite-choice-test.mjs`, `test/client/lite-graph-test.ts or a probe`, `test/client/name-snowball-test.ts`, `test/client/net-send-shape-test.ts`, `test/client/renderer-join-test.ts`, `test/client/version-route-test.ts`, `test/client/wiring-check.ts`, `test/gate/suites.ts`, `test/harness/`

Shared with another bundle: `test/client/chat-scrollback-test.ts` (A5), `test/gate/suites.ts` (C11/C16/C19/C20/C22/C4/C6/C7)

- **G4-001** (C, ~15) `test/client/boot-check.mjs:14-15`: The deleted cutover-receipts.sh was the only runner of boot-check's viewport matrix; boot-check is ungated, so no …  
  _main:_ boot-check.mjs:15 "No command runs a viewport matrix now"; boot-check still in ungated.json, not in suites.ts
- **G4-018** (C, ~80) `last-world-test, lite-choice-test, renderer-join-test, name-snowball-test`: Page-load harness (new Function loader, bun -e net.js loader, stub lists)…  
  _main:_ last-world-test.ts and lite-choice-test.mjs still `new Function` loaders; no shared page-load helper in test/harness/
- **G4-031** (C, ~10) `test/.../version-route-test.ts:71`: Writes an untracked file into the repo's client/ directory during the run.  
  _main:_ version-route-test.ts:71 `join(REPO, "client", \`vr-nonce-...txt\`)` writeFileSync into the checkout
- **G4-041** (C, ~5) `test/client/boot-check.mjs:168`: When the dock can't open the action bar, the measurement is silently skipped; fail there except on boots with no doc…  
  _main:_ boot-check.mjs:170 if opened is "opened" or "already open" {...}: 'no action bar dock button' / 'click did not open it' fall through silently
- **G4-042** (C, ~30) `test/client/bus-events-test.ts:2-3`: only the keyhint emit is driven; dock and lantern emits stay untested.  
  _main:_ bus-events-test.ts:3 "The dock's move and the lantern's emits aren't driven here." (suites.ts:372 says it covers them: overclaim)
- **G4-046** (C, ~30) `test/client/chat-log-test.ts:284`: #333 deleted the /audio browser probe; test mocks /version. Start: probe row typing /audio + Enter in the real inp…  
  _main:_ chat-log-test.ts:41 mocks fetch of /version; no browser row types /audio
- **G4-047** (C, ~20) `test/client/chat-log-test.ts:523; net.js:930, people.js:240`: Warning test builds its own line (supplies moderatorHeader/links itself), and the heads…  
  _main:_ chat-log-test.ts:~527 builds the warning line itself: `logChat('*', \`${moderatorHeader?.('garden')}…\`, …, { links: false })`
- **G4-048** (C, ~25) `test/client/chat-scrollback-test.ts :156-170, :290-303, :321-333`: Fake-layout block pasted three times; one fakeLayout(el, ...) helper.  
  _main:_ chat-scrollback-test.ts unchanged since 74501a669; fake-layout blocks not re-read
- **G4-059** (C, ~40) `test/client/lite-graph-test.ts:22`: #333 deleted the lite-weight network probe; static order check can't see dynamic imports or lost chat subscriptio…  
  _main:_ lite-graph-test.ts:22 static `import ... from` regex only; no lite-boot network probe
- **G4-065** (C, ~60) `test/client/name-snowball-test.ts`: 160 s; :41-50 asserts its own hand model of sendJoin, :92-96 repeat renderer-join; trim and fold into renderer-jo…  
  _main:_ name-snowball-test.ts still ungated (ungated.json), untouched since 74501a669
- **G4-073** (C, ~20) `test/client/say-live-test.ts:30`: Offline-say row's 50 ms race returns 'pending' even if offline text is discarded; drive a reconnect and assert deli…  
  _main:_ moved: say-live-test → test/client/net-send-shape-test.ts (in #333); :53 `within = (p, ms = 50) => Promise.race([p, ... "pending"])`
- **G4-233** (C, ~3) `wiring-check:53 (generate.js)`: Conjure wiring check needs one crossorigin img; a second Orrery img without it passes. Start: count every Orrery /api…  
  _main:_ wiring-check.ts:53 must one `/<img crossorigin="use-credentials"\s+src=...\/api\/assets\//` (one match suffices); generate.js:203 has the only img today
- **G6-063** (C, ~6) `tools/boot-check.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the bar's layout / resize handling instead of 900/1200 …  
  _main:_ boot-check.mjs:167 `setTimeout(r, 900)`, :208 `setTimeout(r, 1200)` before checkGeometry
- **G6-064** (C, ~2) `tools/boot-check.mjs (main path)`: Test weakness. Start: require non-empty rects (chat at least) before checkGeometry [triaged, not reproduced].  
  _main:_ boot-check.mjs:131 `const rs = g.rects ?? []`: empty rects give no pairs and pass
- **G6-067** (C, ~1) `tools/chat-log-test.ts (main path)`: Test weakness. Start: assert the self row exists before the double-click [triaged, not reproduced].  
  _main:_ chat-log-test.ts:222-225 `selfRow?.dispatchEvent(...)`: if no .self row exists, "double-clicking YOURSELF does nothing" passes

### 41. C27: client-picture-roaming-tests (8 rows, ~97 lines)

Risk: low. Waits on: none. Picture and roaming-renderer tests.

Files: `client/lib/realize/picture*.js`, `server (log line)`, `test/client/picture-editor-probe.ts`, `test/client/picture-probe.ts`, `test/client/picture-race-probe.ts`, `test/client/roaming-renderer-check.ts`

- **G3-125** (C, ~3) `tools/roaming-renderer-check.ts:4`: roaming-renderer token must be enrolled as builder-agent since /snap follows a fixed name; optionally make the na…  
  _main:_ moved to test/client/roaming-renderer-check.ts:4,28,90 fixed name 'builder-agent'
- **G4-067** (C, ~20) `test/client/picture-probe.ts`: Rows print ok then hangs past 300 s.  
  _main:_ picture-probe.ts still ungated, untouched since 74501a669
- **G4-068** (C, ~15) `test/client/picture-race-probe.ts`: Proposed row not applied: probe died on pg.unroute (cdp-pw unroute later added, r2-a#37); row still to apply.  
  _main:_ picture-race-probe.ts still ungated, untouched since 74501a669; proposed row not present
- **G4-069** (C, ~20) `test/client/picture-race-probe.ts:198-206`: Row G can't show a stale load is refused: both loads carry the same image. Needs an install counter in th…  
  _main:_ picture-race-probe.ts untouched since 74501a669 (row G same image for both loads, not re-read)
- **G4-072** (C, ~10) `test/client/roaming-renderer-check.ts`: Exits 1 in 2 s with no output: broken as listed in ungated.json.  
  _main:_ roaming-renderer-check.ts still in ungated.json, untouched since 74501a669; not run
- **G4-222** (C, ~10) `tools/roaming-renderer-check.ts:97`: Can't tell prewarm from sweep; suggested grace fix would break row 139. Start: server log line naming the summon…  
  _main:_ roaming-renderer-check.ts:98 prewarm is a 20 s poll on rendererWorld(); nothing names the summon mode
- **G6-012** (C, ~15) `client/lib/pictures.js (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait on the removal/late-load events instead of fixed sleeps […  
  _main:_ picture-race-probe.ts:88 `settle = (ms = 1500) => setTimeout` used 8x (:115-204); probe is ungated (ungated.json:37)
- **G6-090** (C, ~4) `tools/picture-editor-probe.ts (main path)`: Test weakness. Start: inspect the reload array the harness returns in picture-editor and picture-race [tr…  
  _main:_ probe-harness.mjs:122-126 says waitJoined resolves to the reload list and "a probe checks the list is empty"; picture-editor-probe.ts:87 and picture-race-probe.ts:64 `await waitJoined(pg);` discard it

### 42. C28: client-ui-probe-tests (9 rows, ~271 lines)

Risk: low. Waits on: hep/actionbar-one-stand lands first (actionbar-test). UI probes.

Files: `test/client/*-probe.mjs (6 files)`, `test/client/actionbar-test.ts`, `test/client/capnotice-probe.mjs`, `test/client/credits-probe.mjs`, `test/client/emenu-probe.mjs`, `test/client/library-badge-probe.mjs`, `test/client/nameplate-card-probe.mjs`, `test/client/namereveal-test.mjs`, `test/client/panels-tour-probe.mjs`, `test/client/sound-probe.ts`, `test/gate/ungated.json`

Shared with another bundle: `test/client/nameplate-card-probe.mjs` (C18), `test/client/sound-probe.ts` (C20), `test/gate/ungated.json` (C1/C17/C4/C7/D6)

- **G4-011** (C, ~30) `emenu-probe 6/48, nameplate-card-probe 3/43 (phone tap), sound-probe row B`: Ungated browser probes red on specific rows at head (sound-probe on seek…  
  _main:_ emenu-probe, nameplate-card-probe, sound-probe all still in ungated.json; files untouched since 74501a669; red rows not re-run
- **G4-016** (C, ~150) `htmlmesh-wrap, panel-teardown (285 s), sky-prebuild, xr-render-errors, xrpanels-contract, contact-mutation`: Ungated files whose ungated.json plan is…  
  _main:_ htmlmesh-wrap, panel-teardown, sky-prebuild, xr-render-errors probes, xrpanels-contract, contact-mutation tests all still exist and in ungated.json
- **G4-044** (C, ~20) `test/client/capnotice-probe.mjs`: Probe red at head (splash never gone / boot not finished in 120 s); proposed row not applied.  
  _main:_ capnotice-probe.mjs still ungated, untouched since 74501a669; red state not re-run
- **G4-051** (C, ~10) `test/client/credits-probe.mjs:16`: The page's own links are checked only for a non-empty href. Fetch each same-origin link and require 200. Not appli…  
  _main:_ credits-probe.mjs:16 `dead: [...].filter((a) => !a.getAttribute('href'))` only; no fetch of each link
- **G4-052** (C, ~15) `test/client/credits-probe.mjs:17`: credits-probe only checks >= 15 items and no empty href; a real completeness check needs the expected list.  
  _main:_ credits-probe.mjs:17 `m.items >= 15 && !m.dead`
- **G4-057** (C, ~20) `test/client/library-badge-probe.mjs`: Probe times out at 300 s at head; proposed row not applied.  
  _main:_ library-badge-probe.mjs still ungated, untouched since 74501a669; not run
- **G4-066** (C, ~15) `test/client/namereveal-test.mjs (client namereveal.js:67-69)`: Nothing drives namereveal.js's keyup or blur listeners; coverage gap.  
  _main:_ namereveal-test.mjs has no keyup or blur
- **G6-058** (C, ~6) `tools/actionbar-test.ts (main path)`: Test weakness. Start: place the bar beside a rail wide enough that min(saved, room) < 352 [triaged, not reprodu…  
  _main:_ actionbar-test.ts:118 `f._state.w = 352`, and no fixture puts the bar by a rail where min(saved, room) < 352
- **G6-089** (C, ~5) `tools/panels-tour-probe.mjs (main path)`: Test weakness. Start: the probe is in ungated.json; give its splash wait a condition the CDP harness meets,…  
  _main:_ panels-tour-probe.mjs:34 splash wait; ungated.json:34 records it as red on the CDP harness ("never became true within 120000 ms")

### 43. C29: labs-tools-bench-water (12 rows, ~169 lines)

Risk: low. Waits on: none. Labs, surface-parity, bench, water.

Files: `bench/bootbench.ts`, `bench/loadtest.ts`, `bench/overdraw-measure.mjs`, `bench/sfu-load.ts`, `test/harness/no-world.ts`, `test/harness/probe-harness.mjs`, `test/labs/particles-shots.ts`, `test/labs/rag-pose-audit.mjs`, `test/labs/sky.ts`, `test/labs/surface-matrix-owned.ts`, `test/labs/surface-test.py`, `test/water/gpu-test.ts`, `test/water/level-underwater-check.ts`, `tools/surface-parity.ts`

Shared with another bundle: `test/harness/probe-harness.mjs` (C2/C21)

- **G2-002** (A, ~1) `bench/bootbench.ts:23`: bootbench defaults to 8941 (MCPL door, serves no client page) but headless Chrome loads the client; likely should be 8940 and…  
  _main:_ bench/bootbench.ts:23 `const BASE = process.env.URL ?? "http://localhost:8941";` (8941 = MCPL door, server/config.ts PORT 8940)
- **G2-088** (C, ~1) `test/labs/particles-shots.ts:20`: The default SHOTS dir is <repo>/notes/particle-shots/<mode>, so a bare run writes into the checkout (notes/ neither…  
  _main:_ particles-shots.ts:20 `OUT = process.env.SHOTS ?? path.join(ENGINE, "notes", "particle-shots", MODE)`
- **G4-113** (C, ~-70) `test/labs surface-matrix-owned.ts T4/T8/T9`: rtc vectors dead (server has no rtc handler): 4 reds (three T4, T9) plus vacuous T4/T8 rows. Delete T4/T…  
  _main:_ WRONG file detail: rows live in test/labs/surface-test.py (:79-146 T4/T8/T9 send type "rtc"), driven by surface-matrix-owned.ts; no rtc handler in server/
- **G4-114** (C, ~-?) `test/labs/sky.ts, bench/bootbench.ts, bench/overdraw-measure.mjs, bench/sfu-load.ts`: Orphans that still load, referenced by nothing; unused exports …  
  _main:_ test/labs/sky.ts, bench/bootbench.ts, overdraw-measure.mjs, sfu-load.ts referenced by nothing (only a comment in bootjank.ts, a history doc); no-world.ts:10 noWorldAsked and probe-harness.mjs:188 exitVR unused
- **G4-196** (C, ~15) `test/server/surface-matrix-owned.ts:4-7`: Ownership check is 'our token's join is taken', so a foreign server with the worlds passes. Start: spawn on…  
  _main:_ test/labs/surface-matrix-owned.ts:5-7 'Ownership is only "a join with our token is taken"' (file lives in test/labs, not test/server)
- **G4-210** (C, ~10) `test/surface-parity treeOk (surface-parity.ts:131, :301)`: Surface-parity requires the new layout on an old tree. Start: treeOk and page probes take …  
  _main:_ tools/surface-parity.ts:131 `treeOk = ... ["client/lib/sky/sky.js", "tools/world.ts"]` — new layout only
- **G4-211** (C, ~30) `test/water/level-underwater-check.ts:54,100-112`: The check calls st.foldLive, which no longer exists in client/lib/state.js, so it never reaches its…  
  _main:_ level-underwater-check.ts:54 `st.foldLive({...})`; client/lib/state.js exports applyView (:51), no foldLive
- **G4-221** (C, ~5) `tools/rag-pose-audit.mjs:68`: flex is acos(u.v), unsigned 0-180, so the `lo < -5` hyperextension check can never fire. Sign flex by cross(u,v).H.n.  
  _main:_ test/labs/rag-pose-audit.mjs:70 `flex: Math.acos(...)` unsigned; :63 comment "so HYPEREXTENDS never fires"
- **G4-225** (C, ~10) `tools/surface-parity.ts (main :406-410)`: Only the first camera has a control; other cameras are judged against its floor. Add a control per camera (…  
  _main:_ tools/surface-parity.ts:396 `noise = diffPNG(oldPNG.get(cams[0].name)!, ...)` — first camera only, applied to every cam at :402
- **G4-226** (C, ~8) `tools/surface-parity.ts header :35-38`: sky.js now uses serverNow(), which the Date.now clock pin doesn't reach; pin serverclock's offset in the new …  
  _main:_ tools/surface-parity.ts:35-38 header: "Only Date.now(): sky.js takes the sun ... from serverNow() ... which the pin doesn't reach"
- **G4-232** (C, ~15) `water/gpu-test.ts, water/level-underwater-check.ts`: Can't launch: want channel 'chrome' (+ a preview on :19347, mac-only).  
  _main:_ gpu-test.ts:3 / level-underwater-check.ts:12 `chromium.launch({..., channel: 'chrome' ...})`; default URL :19347 preview
- **G6-033** (C, ~4) `deploy/SHOW_RUNBOOK.md (main path)`: Test weakness. Start: count still-pending reconnects as failures when results are computed [triaged, not reprodu…  
  _main:_ the code is bench/loadtest.ts, not the runbook: :128 `reconnFails = specs.filter((s) => s.joinMs === -2)`; a reconnect still pending at :113 keeps the old spec and counts as ok

### 44. C6: server-misc-tests (9 rows, ~129 lines)

Risk: low. Waits on: none. Other server tests (relay, renderer-cred, navgrid, snapframe, underwater).

Files: `server/screenshots.ts`, `test/gate/suites.ts`, `test/protocol/presence-check.ts`, `test/server/navgrid-test.ts`, `test/server/pose-handler-test.ts`, `test/server/relay-decision-test.ts`, `test/server/renderer-cred-test.ts`, `test/server/request-body-cap-test.ts (new)`, `test/server/snapframe-test.ts`, `test/server/underwater-presence-test.ts`, `test/server/underwater-wire-test.ts`

Shared with another bundle: `test/gate/suites.ts` (C11/C16/C19/C20/C22/C26/C4/C7), `test/server/snapframe-test.ts` (C3)

- **G4-027** (C, ~50) `server/request-body.ts`: Capped route reads lack over-cap tests (only upload 413 pinned). Start: post MAX_PROPOSAL_BYTES+1 expecting 413, thumb route…  
  _main:_ only upload-cap, door-reresolve and clientlog pin 413; no MAX_PROPOSAL_BYTES+1, thumb or perflog over-cap row in test/
- **G4-116** (C, ~1) `test/mcpl navgrid-test.ts:40`: Sleep after supportReady not converted.  
  _main:_ WRONG path (test/server/navgrid-test.ts): :40 `await sleep(300);` after supportReady
- **G4-182** (C, ~10) `test/server/navgrid-test.ts:93`: No row sends a destination with nothing to stand on (only the sealed room is refused); needs a fixture point the pla…  
  _main:_ navgrid-test.ts rows :51-124: only the sealed room (:96) is refused; no unstandable-destination row
- **G4-185** (C, ~2) `test/server/relay-decision-test.ts:22`: "lost-file restart cannot equal prev" compares two nextIncarnation(null, ...) calls with no prev involved; we…  
  _main:_ relay-decision-test.ts:22 `nextIncarnation(null, "x9") !== nextIncarnation(null, "abc")` — no prev involved
- **G4-186** (C, ~8) `test/server/renderer-cred-test.ts:74`: Fixed 600/800 ms sleeps after `shut`. Use a clock barrier on the renderer's socket (as snapframe-test does), t…  
  _main:_ renderer-cred-test.ts:74 `await h.sleep(600)`, :76 `await h.sleep(800)` around shut
- **G4-190** (C, ~10) `test/server/snapframe-test.ts:352`: Nothing shows the second screenshot ask reached the broker while the donor was busy; needs a server-side observab…  
  _main:_ snapframe-test.ts:353 `await pause("a second ask must not be answered within 300 ms ...", 300)`; B2 asserts only queuedDone===false, no broker observable
- **G4-198** (C, ~25) `test/server/underwater-wire-test.ts :35-41`: Ungated and red: 3 unique rows (spectator pose not relayed, no movement logged, q/locomotion) need movin…  
  _main:_ underwater-wire-test.ts:41 `!['create-world','batch'].includes(e.verb)` (verb, not op); ungated.json:54 "MERGE into presence-check"
- **G4-230** (C, ~20) `underwater-presence-test.ts vs pose-handler-test.ts :29-55`: Both table sanePose; move q/locomotion cases over and drop the suite row.  
  _main:_ underwater-presence-test.ts tables sanePose q/locomotion cases; pose-handler-test.ts:30- tables the fence too; both gated (suites.ts:61)
- **G6-148** (C, ~3) `tools/underwater-wire-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier after the invalid frame instead of 200 ms [tria…  
  _main:_ underwater-wire-test.ts:35 `b.ws.send(...pose...);await sleep(200);` before the absence assert

### 45. C7: typing-tests (7 rows, ~118 lines)

Risk: low. Waits on: none. Typing tests (server, MCPL, client).

Files: `new test (client)`, `test/gate/suites.ts`, `test/gate/ungated.json`, `test/mcpl/typing-relay-test.ts`, `test/server/typing-mcpl-test.ts`

Shared with another bundle: `test/gate/suites.ts` (C11/C16/C19/C20/C22/C26/C4/C6), `test/gate/ungated.json` (C1/C17/C28/C4/D6)

- **G4-089** (C, ~25) `test/client/typing rows (walk_to)`: Typing long-call rows use removed walk_to; move is too fast for a 15 s call. Start: bigger world (>=100 m) with m…  
  _main:_ WRONG path (file is test/server/typing-mcpl-test.ts): :213 still calls `name: "walk_to"`; ungated.json:53 says refused at once
- **G4-197** (C, ~60) `test/server/typing-mcpl-test.ts:115`: Deleting typing-dots-probe left no end-to-end check of the page applying relayed typing frames (pill restored a…  
  _main:_ typing-mcpl-test.ts checks only the world-side frames; no client test drives a relayed typing frame onto the page's pill (firstperson-plate / nameplate-card set _typingUntil directly)
- **G4-227** (C, ~6) `tools/typing-mcpl.test.ts:60-76`: 2.5 s startup sleep before dialling. Start: poll each child's port or ready line.  
  _main:_ path moved to test/server/typing-mcpl-test.ts: `await sleep(2500);` after spawning net-server
- **G4-229** (C, ~10) `typing cadence bounds`: Cadence bounds subtract the watcher's stalls, not a throttled child's (residual flake). Start: measure the child's stall via …  
  _main:_ typing-mcpl-test.ts:38-42 waitedIn subtracts the watcher's own heartbeat stalls only
- **G6-145** (C, ~8) `tools/typing-mcpl.test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: replace the 600 ms no-dots sleeps with a barrier (a later f…  
  _main:_ typing-mcpl-test.ts:178-200 repeated `await sleep(600);` no-dots windows
- **G6-146** (C, ~1) `tools/typing-mcpl.test.ts (main path)`: Test weakness. Start: clear frames before the second start, so the setup check needs a new frame [triaged, no…  
  _main:_ typing-mcpl-test.ts:144-148 control() (:110-112) leaves its own typing frame in `seen`, so "the dots are up again before the raw say" is already true before the new start
- **G6-147** (C, ~8) `tools/typing-relay-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: judge refresh gaps on the host's own schedule, not wall la…  
  _main:_ typing-relay-test.ts:67-70 `while (performance.now() < end) { await pause(…, REFRESH); if (!r.active) lapsed = true; …}`

## Group B: talk first (R's call before anyone builds)

Each is still true on main, and either never worked, has an unclear intention, or is more than a few lines. One question per row. Grouped by area.

**authority-checks**
- **G3-097** Refuse an impulse reaction at write when motion isn't a pendulum (motion can change later)?  
  _row:_ `shared/protocol/authority/checks.js:377-380 effectCheck`: impulse handler unchecked at write (effectCheck returns early…

**authority-manipulate**
- **G3-098** Should a timed return respect a lock (code change) or is lock-exempt right (comment change)?  
  _row:_ `shared/protocol/authority/manipulate.js:129-132 returnPlan`: Timed return (returnDue) admits as cap.kind system, which …

**authority-moderation**
- **G3-099** Cap ban.days by rank (moderator shorter than owner)?  
  _row:_ `shared/protocol/authority/moderation.js`: A moderator can ban as long as an owner (<=3650 d or until lifted). Start: ca…

**authority-reach**
- **G3-096** Carry body scale in the authority's presence so its reach classifies against a scaled capsule, as the relay does?  
  _row:_ `shared/protocol/authority/bodyconsent.js pointClass`: Authority reach classifies a point against an unscaled capsule wh…

**authority-roles**
- **G3-012** Rights change: should an explicit grant of the default role also get default-role.can?  
  _row:_ `shared/protocol/roles.js:181-182`: default-role.can applies only to people holding the role by default, not to an expli…

**authority-verbs**
- **G3-100** Should build batch children accept throughLock/expect, or is batch-level only right?  
  _row:_ `shared/protocol/authority/verbs.js:130`: buildBatch refuses children carrying throughLock/expect as unknown args; wheth…

**client-assets**
- **G3-023** Retry a mid-body failure too (behaviour change)?  
  _row:_ `client/lib/assets.js`: fetch retries cover failures before a response only; a mid-body failure is not retried (retrying…

**client-audio**
- **G3-001** Drop Piper's OPFS seeding/PATH_MAP and the OPFS gate (browsers without OPFS would then get Piper)?  
  _row:_ `client/lib/audio/engine-piper.js:59`: Piper load() seeds OPFS and registers PATH_MAP that the hand-built session never …
- **G3-025** Should file imports share pick's one-load-at-a-time guard?  
  _row:_ `client/lib/audio/ttsrow.js:139-150`: Imports (addFile, resumePending to finishImport) load on their own path, bypassing…
- **G3-045** Drop STT finals while the mic gate is closed (behaviour change)?  
  _row:_ `client/lib/stt.js onresult`: Speech-to-text hears audio below the mic gate marker; start: skip a final while micstate's…
- **G3-046** Build the picker from registered engines' accept/match (only matters once a second engine exists)?  
  _row:_ `client/lib/ttsrow.js:235-238; voiceengines.js:4-5`: A single-file TTS engine can't be imported by the UI (picker asks f…

**client-avatar**
- **G3-014** Re-export resetArmDOF for hosts reusing a VRM across shots, or leave removed (no in-tree caller)?  
  _row:_ `(removed exports) resetArmDOF/restoreArmPose`: resetArmDOF/restoreArmPose deleted; a host reusing a VRM across shots lo…
- **G3-026** Zero hips translation too when measuring stature?  
  _row:_ `client/lib/avatar/avatar.js:311`: bodyHeight caches its first reading with a posed hips translation left in (restBonePo…

**client-avatar-wings**
- **G3-027** Is R_Wing_Upper_2 missing from the Blender action read-out (needs the .blend), or deliberate?  
  _row:_ `client/lib/avatar/wings.js:38-50 (test/client/flight-test.ts:846-850)`: WING_FOLDED has six L_ and five R_ entries (no …

**client-boot**
- **G3-043** Open the gate on its 12 s timeout so later loads don't each wait 12 s (boot order)?  
  _row:_ `client/lib/render/bodygate.js:23-27 awaitBodyGate`: awaitBodyGate's 12 s timeout never sets released, so every later wo…

**client-capture**
- **G3-044** Should captures wait for queued models near the followed body (slower snaps)?  
  _row:_ `client/lib/render/net_capture.js:21 (main.js setSnapReadiness)`: capture readiness ignores waiting models; count reside…

**client-edit**
- **G3-013** Deliberate per row: move to "decided, no work"? (aim at terrain instead of feet plane?)  
  _row:_ `(aim point)`: Aim point falls back to a level plane at the feet, not terrain; deliberate on main.
- **G3-015** Deliberate: close as decided?  
  _row:_ `(Shift-click range, editor rows)`: Shift-click range skips switched-off rows; deliberate on main, change only if design…
- **G3-030** What should a mesh drag do under the pivot tool: nothing, or move the pivot?  
  _row:_ `client/lib/edit/build.js:571`: Pivot tool body drag falls through to move branch of updateBuild and moves the thing; de…
- **G3-031** Should @world edits carry expect (stale-write refusal) like thing edits?  
  _row:_ `client/lib/edit/inspect.js:142`: commitEdit sends expect:false for @world fields; whether world edits should carry expe…
- **G3-033** Delete the sectionless-schema lane (and uncomp:/scriptsUp false branch) or keep with one honest line?  
  _row:_ `client/lib/edit/panels.js:726-751`: The "schema without sections" lane is nearly dead (paints an empty Channels group);…
- **G3-077** Add Path on a moving thing: seed from the logged pose (today) or where it visibly is?  
  _row:_ `seed pose (Add seed)`: Seed reads logged pose, not visible pose of a moving thing: design question.

**client-edit-theme**
- **G3-002** Which way for the colour ladder: lift faint (and move dim), or keep faint below 4.5:1 for placeholders only?  
  _row:_ `client/lib/edit/theme.js:19`: faint placeholder #5e5e66 on well #121214 is 2.91:1; lifting to about #8a8a94 collides wi…

**client-frame**
- **G3-055** Move send-pose after the xr tick (frame-order change)?  
  _row:_ `client/main.js:490`: The xr frame task runs after send-pose and can rewrite myState.pos, so one myState writer runs aft…

**client-player**
- **G3-038** Raise the interp floor to ~140 ms (more lag, fewer hold-jumps)?  
  _row:_ `client/lib/player/interpdelay.js:9`: The 110 ms floor rides out a late packet but not a dropped 15 Hz sample (needs 133…

**client-ragdoll**
- **G3-040** Hair vs skull: add G_FINGER to the head mask, or a hair group bit?  
  _row:_ `client/lib/ragdoll/ammodoll.js about line 557 (head mask); ammodoll-dressing.js`: Hair misses the skull (head mask lack…
- **G3-041** Fix the mass sum and rescale clamps ~1.93x, then a feel check (needs R's hands)?  
  _row:_ `client/lib/ragdoll/ammodoll.js:854-858`: totalMass counts the trunk ~1.93x (torso plus its three parts); PIN_CLAMP_X/GR…
- **G3-042** Add a final _pin after the iterations (owner's call)?  
  _row:_ `client/lib/ragdoll/ragdoll.js:505-512`: Nothing re-pins after the iterations, so _terrain() (:580) can lift a pinned jo…

**client-ragdoll-perf**
- **G3-020** Open perf question: measure whether warming ammo at boot pays before changing anything?  
  _row:_ `bodysim.js:43 (client/index.html:2316-2318)`: bodysim warms the ammo engine at module load after boot unless the saved …

**client-realize**
- **G2-035** Should a pitch change re-stamp t0 (every client re-seeks, a small jump for those already playing), or should clients re-seek on pitch change from the current playhead?  
  _row:_ `client/lib/realize/sounds.js`: sounds re-seek only on a new t0, so a pitch change keeping t0 drifts from a late joiner;…

**client-render**
- **G3-035** Only if starvation is ever seen: let an aged GPU waiter take the unit?  
  _row:_ `client/lib/framebudget.js ask()`: GPU waiter can starve; start: let an aged GPU waiter take the unit if starvation is s…
- **G3-036** Pinned render scale: never shed (code) or say it can (reword videopanel)?  
  _row:_ `client/lib/governor.js (pixels rung); videopanel.js:141`: Governor's pixels rung sheds under a pinned render scale (pla…
- **G4-040** With both ?webgl=1 and ?webgpu=1 in the URL, which should win (or should it be refused)?  
  _row:_ `test/client/backend-choice-test.mjs:19`: No row covers ?webgl=1 and ?webgpu=1 together; a row needs the intended preced…

**client-render-lod**
- **G3-024** Feature: capacity-aware budget per device? (No reliable WebGPU/WebGL capacity API; maybe leave.)  
  _row:_ `client/lib/assets.js:172,500`: gpuPressure divides by a fixed 1.5 GB GPU_BUDGET and never reads the device's capacity; …
- **G3-037** Measure LOD distance to bounds instead of origin (long models)?  
  _row:_ `client/lib/lod_policy.js chooseTier`: LOD distance measured to origin so a long model's far end can be reduced within r…

**client-structure**
- **G3-016** Deliberate: close as decided?  
  _row:_ `(structure ghost)`: Structure ghost omits floor parts; deliberate on main, change only if design should differ.
- **G3-017** Deliberate: close as decided?  
  _row:_ `(style refetch overlay)`: A failed style refetch keeps the stale overlay; deliberate on main.

**client-vegetation**
- **G3-050** Re-export hydrateFloraDefs for standalone hosts, or leave private (no in-tree need)?  
  _row:_ `client/lib/vegetation.js:41, :64`: hydrateFloraDefs now module-private; a standalone host must serve /defs. PR body now…

**client-xr**
- **G3-051** Enter in place on WebGPU-XR (needs a WebGPU-XR Chrome to verify)?  
  _row:_ `client/lib/xr.js visorEnter; videopanel.js:124`: visorEnter always reloads on WebGPU despite WebGPU-XR backend choice. …
- **G3-053** VR wire pitch: use look.x (sign check vs receiver) or drop pitch from the VR override?  
  _row:_ `client/lib/xr/xrbody.js:47`: xrLookPitch always 0 because dbg.look is never set; decide whether VR wire pitch should be…
- **G3-054** Should snap turns also pulse the comfort vignette?  
  _row:_ `client/lib/xr/xrvignette.js`: comfort vignette only reacts to smooth turn (turnMag), not snap turn; making snap close t…

**comments-policy**
- **G5-018** Keep review-thread tags like "(#260 bot 1)"/"GUESS-nn" in server comments as history, or strip them in one pass?  
  _row:_ `server/*, spec/conformance/reader.py`: Review-thread tags kept ("(#260 bot 1)", "bot #333 5", "H2:", "GUESS-nn" etc.); …

**consent**
- **G3-021** Want block-follow stored server-side per account (cross-device)? A feature.  
  _row:_ `client consent follow queue`: Block/follow queue lives in one browser's localStorage, no cross-device follow; start: st…

**deploy**
- **G3-057** Operator yes for the chatbridge env-file migration on the show box?  
  _row:_ `deploy/deploy-vps.sh, deploy/eido-chatbridge.service`: Operator migration needs owner yes: first deploy requires /etc/e…
- **G3-058** Is ball.glb a runtime prop the show needs (copy it to the operator's assets) or fixture-only?  
  _row:_ `deploy/deploy-vps.sh:6-8; test/fixtures/props/ball.glb`: ball.glb moved out of assets/opt/props, so the deploy reset de…
- **AMB-003** Leave the EnvironmentFile preflight plain-only (every unit we ship is plain), or parse '-'/quotes now?  
  _row:_ `deploy/deploy-vps.sh:51`: The new EnvironmentFile preflight parses only plain `EnvironmentFile=<path>` lines (no `-` pr…

**deploy-mcpl**
- **G3-061** Collapse to one env name (keep the other as an alias)? Operator-facing.  
  _row:_ `eidoverse-mcpl.service.template:19; AGENT_TOKENS_PATH / MCPL_TOKENS`: two env names for the same tokens file; collapse …

**docs-vocab**
- **G4-010** _help.json's tagline says "people and AIs": reword to "participants" (and scan defs/ui), or keep it as player-facing copy?  
  _row:_ `defs/ui/_help.json:4, docs/design/ROADMAP.md:15`: Proposed vocab rows would go red on existing text people and AIs / hu…

**import-v1**
- **G3-112** Translated locks: write `true` (registry's bool, translator bump) or does the registry mean to accept {rank}?  
  _row:_ `test/shared/shape-attach-test.ts TR1 :152-159 / translate-v1.js:888`: TR1 expects translator lock {rank:'builder'} whil…
- **G3-117** Carry other traversal fields as imported:traversal (translator bump @52)?  
  _row:_ `tools/import-v1/translate-v1.js (climbPartsOf/unmappedOf)`: Top-level traversal fields other than routes are dropped si…
- **G3-118** Ship with the next translator bump?  
  _row:_ `tools/import-v1/translate-v1.js:525 stageBoundsOf`: stageBoundsOf grows only for water with explicit center+size, ignor…
- **G3-119** Merge into an existing imported:<component> instead of leaving the unknown key? (translator owner)  
  _row:_ `tools/import-v1/translate-v1.js:56`: splitUnknown leaves the unknown key on the closed component when imported:<compone…
- **G3-120** Batch with the next TRANSLATOR bump (@52)?  
  _row:_ `tools/import-v1/translate-v1.js:828`: v1 translator cuts text by code points not graphemes; one-line graphemeList, but …
- **G3-121** Add the fold(back) == liftProjection(final) check before write, as sweep.ts does?  
  _row:_ `tools/import-v1/world.ts`: import-v1 checks a clean readback, not fold == translator final state. Start: compare canoni…

**import-v1-frozen**
- **G5-061** Worth a v1FoldBuild bump to fix fold.js's stale header/:323 comment, or leave the frozen file alone?  
  _row:_ `tools/import-v1/fold.js:1,3`: fold.js header has three stale pointers (old tools/protocol paths, spec/PROTOCOL.md, spec…
- **G5-062** Add one-line FROZEN headers to three hash-pinned files (re-stamps the pin), or leave?  
  _row:_ `tools/import-v1/frozen/ components.js:20, hierarchy.js:3, blueprint.js:34`: Overclaiming comments in hash-pinned frozen…

**mcpl-agent**
- **G6-035** Should look/water stance say "height unknown, assumed 1.6 m" when the rig header can't be read?  
  _row:_ `mcpl agent stature on main`: Real (a failure handled silently); behaviour change for agents. Start: note the stature as…

**mcpl-door**
- **G3-062** Delete the founding lane, or have /access offer `found` (is founding a wanted feature)?  
  _row:_ `mcpl founding lane / server/routes.ts:682`: Founding lane is dead: /access (routes.ts:682) never returns found, so foun…
- **G3-071** On a 4002 takeover, should the MCPL session itself end (stdio too), or only refuse travel/rejoin?  
  _row:_ `mcpl/agent.ts:635-637 (MCP session after a body close)`: 4002 closes the body but not the owning session: old MCPL host…
- **G3-074** Session-ended flag + re-check before COMMIT: ok to land as a race fix with a test?  
  _row:_ `mcpl/net-server.ts:530 (joinWorld)`: Race: an old session's travel commits after a takeover closed it. Start: Session e…
- **G3-075** Should channels/publish wait for the say's answer (adds latency) and report a refused say as delivered:false?  
  _row:_ `mcpl/net-server.ts:813-814 handlePublish`: channels/publish returns delivered:true without the authority's answer; cmfi…

**mcpl-ground**
- **G6-037** Should an agent be told (look/support note) when a model's exact collision fell back to its box, and why?  
  _row:_ `mcpl/agent.ts (main path)`: Real (a failure handled silently); behaviour change for agents. Start: tell the agent when …

**mcpl-join**
- **G3-068** Should connect()'s 8 s deadline time only the snapshot, or should join-time reads be held under 8 s?  
  _row:_ `mcpl/agent-result.ts:35-36 (connect 8 s deadline)`: Reads made during the join (e.g. a 9 s terrain read) are cut by con…
- **G3-069** If the socket dropped during applyView, should the join stop and leave the redial to own it?  
  _row:_ `mcpl/agent.ts (join after applyView)`: After applyView the join re-checks only this.closed, so a drop during applyView …

**mcpl-moderation**
- **G2-001** Global ban sends the raw name and the server resolves it (present/directory); keep that, or resolve via whois first so an ambiguous name is caught agent-side like a world ban?  
  _row:_ `act ban {global: true} (sendMod)`: Global ban sends the raw name, skipping resolveWho. Start: resolve before sendMod (i…

**mcpl-perception**
- **G3-073** Mounted thing with its own motion: inert (agent) or moving in parent's frame (renderer)? Pick one rule for both.  
  _row:_ `mcpl/effective.ts:89 vs shared motion.js:133-135`: Agent perception treats a mounted entity's own motion as inert; rend…

**mcpl-reach**
- **G3-066** Joined: should one failed body_state read hold the last attestation (as unjoined does) or drop every reach's `reached`?  
  _row:_ `mcpl/agent-reach.ts:306`: Joined reach deletes reached on any non-ok result or failed reading (unjoined holds); one tra…

**mcpl-tools**
- **G2-064** Should SNAP_CALL_BUDGET_MS=0 ("no budget") still keep a no-answer backstop (e.g. server's 55 s + grace), or is unbounded the intended meaning of 0?  
  _row:_ `mcpl/tools.ts snapCallBudgetMs`: budget 0 asks once with no deadline on that fetch; bound the 0 case.

**mcpl-walk**
- **G3-005** Revive archived e9c051e47 (routed walks honor the 0.01 m default) or reword the documented default?  
  _row:_ `mcpl/tools.ts:673 move default tolerance`: move {to} with no tolerance lands 0.045 m short (both directions) despite th…

**player-copy**
- **AMB-002** Have you looked over lane c's player-facing copy on main (1d679943b)?  
  _row:_ `client player-facing copy (c0081e024: 395,399,402,405,414,417,419,421,422,423,424); change-text.md:58`: lane c's player…

**protocol-registry**
- **G3-105** Add reservedShape to pinOf (re-pins every pin)? Ask Mica.  
  _row:_ `spec/PROTOCOL.md:494-500 pinOf`: reservedShape not in pin; add to pinOf (every pin changes, needs re-pin).

**protocol-seats**
- **G3-103** Add an occupancy id to vacated (protocol change) so a stale vacated can't unseat a retaken seat?  
  _row:_ `shared/sockbody.js:150`: vacatedFromMine compares socket ids only, so a stale vacated for a seat I have retaken still m…

**protocol-spec**
- **G3-102** A malformed requiresAdd: fold ok (today, pinned) or unsupported-feature?  
  _row:_ `shared/protocol/features.js:42,49 with fold.js:307-309`: A malformed requiresAdd ends the feature walk and the fold rep…

**server-auth**
- **G3-009** Self-host default: ownOrigin(req) (6b73f8406), or loopback request origin? (Security-adjacent; STAGING self-host login item)  
  _row:_ `server/routes.ts:30-34 approve origin (auth.ts:77 ownOrigin)`: restoring main's HN_NATIVE_ORIGIN default means self-hos…
- **G3-078** If tokens.json disappears after a good load, should reserved agent names stay reserved (as on a parse error)?  
  _row:_ `server/auth.ts tokens.json reload`: Removed tokens.json frees every reserved name; decide whether a missing registry af…

**server-geometry**
- **G3-080** Restrict summarizeGlb to the default scene (what three.js draws)? Low priority.  
  _row:_ `server/geometry.ts:109-112 summarizeGlb`: summarizeGlb counts nodes from every scene, though three.js renders only the …

**server-relay**
- **G3-081** Should a bodydrag to an absent body be refused (a protocol change) or stay silently dropped?  
  _row:_ `server/messages.ts bodydrag`: Bodydrag to an absent actor is silently dropped, not refused; refusing is a protocol chan…

**server-requestwire**
- **G3-083** Should world-fork/world-reset be charged to the busy meter?  
  _row:_ `server/requestwire.ts`: busy meter does not charge world-fork/world-reset (own unmetered owner-only messages); whether …
- **G3-084** Limit world-fork (busy meter or per-owner rate) since each copies every blob synchronously?  
  _row:_ `server/requestwire.ts:159, :248 (world-fork)`: Fork limits removed: repeated world-fork copies all blobs synchronously …

**server-routes**
- **G3-008** Serve client tree + /shared/ no-cache (ETag 304) instead of no-store? Dev reload behaviour changes.  
  _row:_ `server/routes.ts:1109, :1114 (and /shared/ :1050)`: Client tree and /shared/ are served no-store, so the "ETag 304" onl…
- **G3-019** Serve docs/guide+reference publicly, or make AGENTS.md links absolute (GitHub)?  
  _row:_ `AGENTS.md:974; server/routes.ts:1125`: the served guide's relative links never resolve (PR adds more); serve docs/** or…
- **G3-076** Do we add 301s from #333's pre-move /lib/ URLs for saved mods, or accept the break as disclosed?  
  _row:_ `routes.ts:1123 (moved /lib/*.js URLs)`: Reorg moved served /lib/*.js URLs; saved mods importing by URL break, no redire…

**server-tick**
- **G3-086** Move stage-frames first (measure) or fix the doc to say order is incidental?  
  _row:_ `server/server.ts:984`: registerSystem doc says fast fanouts (frames) first, but stage-frames is registered last; moving…

**server-wire**
- **G3-006** Route drive frames through requestwire's queue/meters (ask Mica), or keep the named exception?  
  _row:_ `server/messages.ts:299`: drive frames call requestSync directly, outside requestwire's queue and meters (T11 names the …
- **G3-007** Want latest-wins for anim (one pending per sender, sent on drain)?  
  _row:_ `server/messages.ts:69-73 relayLossy (anim)`: Anim relayed lossy: an anim skips a socket over 32 KB buffered, so a backl…

**server-worldlog**
- **G3-089** Should a failed directory sync at founding/reset refuse the request, or warn as today?  
  _row:_ `server/worldlog.ts:472, :602 (txn-check.ts:275-277)`: A names sync that throws before the answer is logged, not refused…

**server-worlds**
- **G3-082** One shared world-name grammar (letter/digit first) for fork, CLI and doors?  
  _row:_ `server/oldworlds.ts:43, tools/world.ts:47, server/limits.ts:15`: World-name grammars differ (FOUND_NAME and the letter-…
- **G3-114** Should fork refuse a name that differs only in case on every OS?  
  _row:_ `tools world.ts forkWorld:211-213`: forkWorld case-folded uniqueness only on macOS/Windows; start: compare lowercased re…

**services-captionbot**
- **G3-090** Should the door's high-water refusal distinguish duplicate from below-high-water-never-landed so the bot can tell?  
  _row:_ `services/captionbot/world.ts`: door refuses any n at or below high-water mark, so captionbot reads a refusal as receipt…
- **G3-116** Buffer the onset window's frames for STT (only if first syllables are being lost)?  
  _row:_ `tools/captionbot/captioner.ts`: Recognizer misses segment start; start: buffer last onsetMs of frames and send when a s…

**sfu**
- **G2-075** Should one browser's unanswered offer mark the whole voice service degraded, or only that leg (a silent client isn't an SFU outage)?  
  _row:_ `server/sfuadapter.ts negotiate`: Negotiation timeout only logged, voice never marked degraded; start: call markVoiceDeg…

**shared-captions**
- **G3-010** Keep the session high-water n after an end, or is post-end resend acceptance wanted?  
  _row:_ `shared/captions.js:27, :113`: After an `end` clears the caption bag, a resend is accepted again, though the captionbot …

**shared-editschema**
- **G3-011** Seed a node path from the node's rest pose (needs the model in hand), or hide path for node motions?  
  _row:_ `shared/editschema.js:984-990, :1297 (Add Path on a part)`: A node motion switched to path gets no points and is refused…
- **G3-092** Can the v1 importer still produce a keyless (light-verb) light? If not, remove the branch.  
  _row:_ `shared/editschema.js:810-816`: Light card keyless branch probably dead since light-verb lights went (10-06); confirm th…

**shared-flight**
- **G3-093** Swap stepPilot's bounds/glide order (changes flight) or keep the documented difference?  
  _row:_ `shared/flight.js`: stepPilot runs bounds after the pilot's move, before glide's; swapping the order would change flight…
- **G3-094** Drop the spec-only refillPerchPerSec key (and its test row), or implement perch refill?  
  _row:_ `shared/flight.js:78`: stamina.refillPerchPerSec is in DEFAULT_CONFIG with no runtime consumer, so makeConfig accepts a …

**shared-sky**
- **G3-113** Worth seeding skyStamp from the snapshot and attributing the forecast to its own entry?  
  _row:_ `test/shared/skystamp-test.ts`: skyStamp is last live writer not forecast author and snapshot joiners get '?'; seed skyS…

**shared-structure**
- **G3-018** Deliberate: close as decided?  
  _row:_ `(window on diagonal wall)`: A window on a diagonal wall keeps its collision; deliberate on main.

**spec-cites**
- **G5-032** Do the dead spec-section cites in shared/protocol get one pass with the spec author, or just dropped?  
  _row:_ `shared/protocol/* (~20 files)`: Comments cite spec sections (§2.1-§2.4, §3d, L1/L6/L7, Covenant I-IV) that no longer re…

**test-trim-restore**
- **G6-016** Do we want the submarine/water browser probe back (ungated), or headless rows for what it showed, or is the loss OK?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: decide with R whether the submarine/water …
- **G6-017** Restore the bodyscale browser probe ungated, or add a headless presence→remote→reload row?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the bodyscale probe as an ungated …
- **G6-018** Add a headless row that queues a warm while the XR frame clock is parked?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: a headless row that enqueues a warm under …
- **G6-019** Restore the eye-viewport probe as an ungated browser row?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the eye-viewport probe as an ungat…
- **G6-020** Restore the attention probe ungated, or add a geometry check to attention-test?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the attention probe as an ungated …
- **G6-021** Restore the chat catch-up probe (real reconnect + paging)?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the chat catch-up probe (real reco…
- **G6-022** Restore the relayout probe?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the relayout probe (real dock togg…
- **G6-023** Restore the lantern probe's real sky/wave actions, or accept happy-dom keys only?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the lantern probe (real sky/wave a…
- **G6-024** Restore the library-status check (served bytes vs catalog)?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the library-status probe (served b…
- **G6-025** Restore the LOD gate fixture test?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the LOD gate fixture test (larger …
- **G6-026** Restore the two-agent live-contact test?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the two-agent live-contact test [t…
- **G6-027** Restore the meadow probe?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the meadow probe (grassgrank=0 vs …
- **G6-028** Restore the pose-release browser probe?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the pose-release browser probe [tr…
- **G6-029** Restore the read-history test?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the read-history test (reconnect t…
- **G6-030** Restore the puddle-gate probe?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the puddle-gate probe [triaged, no…
- **G6-031** Add the PATCH_DIR override and overlay-only rows to served-routes-test?  
  _row:_ `deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the served-path test (PATCH_DIR ov…
- **G6-056** Restore the shadow-fade browser probe (real WGSL)?  
  _row:_ `the trim replaced it with a stub-renderer test`: #333 trim deleted coverage nothing replaces. Start: restore the shadow…

**tests-forecast**
- **G3-108** Is the #65 B1 "anchor on parking moment" guard still intended (then the fold regressed) or is the row name stale?  
  _row:_ `test/client/forecast-test.ts:370, client forecast.js:246`: "#65 B1: fallback anchors on the PARKING moment" passes by c…

**tests-gate**
- **G4-102** Should hygiene enforce shrink-only (diff ungated.json/baseline vs merge-base), or stay review-held?  
  _row:_ `test/gate/hygiene-check.ts:38, :271`: shrink-only rules are held by review, not enforced; diff against the base.
- **G4-104** Should a suite that exits 0 but printed FAIL/✗ lines be failed by the gate? (row says unsettled)  
  _row:_ `test/gate/run.ts:370-374 (test/harness/stub.ts:19,47)`: The suite verdict comes from the exit code alone; stub.ts sets …
- **G4-107** Should an all-n/a run (e.g. Windows) exit 1 unless the suite opts in?  
  _row:_ `test/gate/suite.ts:47`: done() counts n/a rows as ran, so an all-n/a Windows run exits 0 with nothing checked; needs de…

**tests-harness**
- **G4-109** Keep cdp-pw as the one driver (and port the 9 playwright files), or go back to Playwright as agreed 11-15?  
  _row:_ `test/harness/cdp-pw.mjs, tools/probe-harness.mjs`: Playwright-to-cdp-pw launcher swap reverses R's 11-15 agreement; own…

**tests-physics**
- **G3-111** Should a carried occupant's launch p be rounded to 3 dp like the tray's? (needs one run to see)  
  _row:_ `test/shared/physconst-test.ts:83 (A3)`: The occupant's logged p isn't rounded to 3 dp (1.7000000000000002), contrary to…

**tests-protocol**
- **G4-139** Should shared/mover.js stay exempt from the determinism check (authority steps it once), or be held to it?  
  _row:_ `test/protocol/determinism-check.ts (mover.js allow)`: Whether shared/mover.js should be exempt from the determinism che…
- **G4-143** May a re-pin insert more than one bounds set, or should fixture-repin cap the count at one?  
  _row:_ `test/protocol/fixture-repin.ts:42-46`: Bounds-set insertions are checked for kind and cause only, not their count; whet…
- **G4-144** Should FP2 also sweep spec/conformance/physics/ logs (they may need the sim)?  
  _row:_ `test/protocol/foldparity-check.ts:176`: FP2 sweeps spec/conformance/*.jsonl and logs/ only, never spec/conformance/phys…
- **G4-148** Keep IM-I42 (catches only one guessed derivation) or drop it?  
  _row:_ `test/protocol/importer-check.ts:489-496 IM-I42`: Tests against one guessed derivation (sha256 of eido-dry-run + key); c…
- **G4-153** Should nonumber stop blanking 40+ char letter-digit runs (catch long identifiers holding a protocol number), accepting more hash allow-lists?  
  _row:_ `test/protocol/nonumber-check.ts:55`: CAMEL/NAME checks blank 40+ letter-digit runs as hashes, so a long identifier hold…

**tests-protocol-scale**
- **G4-161** Keep scale-check machine-free (growth + counted work + 500 ms hang backstop), or restore an absolute per-op ms bound × LOAD as main had?  
  _row:_ `test/protocol/scale-check.ts:49`: growth checks plus 500 ms backstop replaced main's absolute 50 ms x LOAD bound; owner…

**tools-assets**
- **G3-115** Make the eye bones optional in the Tripo importer?  
  _row:_ `tools/assets/import-tripo-avatar.ts:169, :189`: every mapped bone is required; making the eyes optional was left (behav…

**tools-migrate**
- **G3-122** Should identity migration rewrite request args (e.g. args.component roles:bob)?  
  _row:_ `tools/migrate-identities.ts:70-75`: Identity migration rewrites change keys and actor/author/sponsor but not a request'…

**tools-mv**
- **G3-124** Worth a tokenizer in mv-module, or accept and rely on review?  
  _row:_ `tools/mv-module.ts:58; hygiene-check.ts:260`: mv-module treats string literals as imports: a moved file's string holdin…

**tools-tend**
- **G3-126** Make tend a real agent (AGENT_TOKEN)?  
  _row:_ `tools/tend.ts`: tend joins as plain 'claude' with no agentToken/agent:true; making it a real agent (AGENT_TOKEN) is a b…

## NEEDS-REPRO

- **G4-030** [tests-assets] `test/... (BLANKET_GLB / EIDOVERSE_DIR rows)`: unsure whether "registers nothing" now asserts the summary fallback; run …  
  _repro:_ can't settle by reading; repro: run the cited suite with BLANKET_GLB and EIDOVERSE_DIR set, check the "registers nothing" row asserts the summary fallback
- **G4-054** [tests-client-frames] `test/client/frames-layout-test.ts`: Suite red at head on 2 other rows under the mutant run; its comment's 61/0 is stale…  
  _repro:_ the stale "61/0" is no longer in frames-layout-test.ts (comment passes in #333); the 2 red rows under the mutant run need a run: `bun test/client/frames-layout-test.ts` + its mutant
- **G4-171** [tests-protocol-shiplist] `test/protocol/shiplist-check.ts --mutants`: four rows fail on this tree (Add Openable stays green; rpm to degPerSec, Ad…  
  _repro:_ every MUTANTS anchor (:37-) now resolves exactly once (checked mechanically, incl. rpm, Add Path, plainFix); "Add Openable stays green" can't be read. Repro: bun test/protocol/shiplist-check.ts --mutants
- **G4-200** [tests-services-captionbot] `test/services/captionbot-test.ts (H rows)`: Row H (session drain-first and rotateSession refuses backwards) went red on…  
  _repro:_ flaky once (44/2), green 3×; nothing to read. Repro: run test/services/captionbot-test.ts 20× under shard load, record H-row failures
- **G4-218** [tools-operator-smoke] `tools/operator/smoke.ts`: 4 pre-existing reds in smoke.ts: terrain colour schema, mowing, puppet.  
  _repro:_ tools/operator/smoke.ts unchanged since #333; reds are runtime. Repro: bun tools/operator/smoke.ts against a scratch server, list failing rows (terrain colour schema, mowing, puppet)
- **G4-231** [tests-ungated] `ungated suites left running servers`: Several ungated suites leave a server behind when run standalone (left= in Part 4…  
  _repro:_ row names no suite; can't confirm by reading. Repro: run each ungated.json suite standalone, then list listeners left (ss -ltnp) per suite
- **G5-016** [xr-comments] `client/lib/xr/xrbody.js step 1 comment`: Says the controller already turns the root to the HMD's yaw; xr.js says body y…  
  _repro:_ xrbody.js:472 "the controller already turns the root to the HMD's" vs xr.js:863 "the body's yaw is not driven from here"; repro: in a headset, turn head without stick, watch root yaw
- **G5-031** [shared-comments] `shared/particle_effects.js:519`: "(stars' 22 m area)" example of a document past a writer's limit; stars' document pass…  
  _repro:_ particle_effects.js:520 "(stars' 22 m area)"; :346 says 22 m is over the author's 8 m, row says the document passes effectProblem (extent 64); repro: effectProblem(the stars Essential's document)
- **AMB-011** [mcpl-tests] `test/mcpl/door-is-error-test.ts:6`: lane did not confirm the partial-edit case of door-is-error (assumes authority acce…  
  _repro:_ door-is-error partial-edit case unconfirmed; repro: an edit tool batch with one valid + one refused op, read whether anything was written and isError set
- **G6-002** [docs-bench-spec] `bench/ (8 files), spec/conformance/reader.py, test_reader.py, spec/*.md prose`: Only comment-skimmed: bootjank, editwor…  
  _repro:_ a read pass: each bench header and spec paragraph checked against the code it names
- **G6-006** [audio-stt] `client stt.js (PTT captions)`: Inferred, not run: Chrome recognizer cold start on each PTT press may clip the first syl…  
  _repro:_ in Chrome, hold PTT and speak at once, 10 presses; count how often the first word goes missing from the caption
- **G6-007** [client-css-comments] `client/index.html CSS (~1199,1254,1395,1557,1580,1619,1741,2040,2561)`: About 370 CSS comments got only a triage pass; …  
  _repro:_ a read pass of the long rationale comments at the cited lines against the rules under them
- **G6-014** [xr-mic] `client/lib/vrmic.js (main path)`: Real race, no cheap unit seam here. Start: let a user's visor click cancel a pending …  
  _repro:_ stub navigator.permissions.query to take 2 s, press the visor twice; see whether the second press is lost with nothing said
- **G6-015** [ui-windows-tests] `client/lib/windows.js (main path)`: Test weakness. Start: give the hide row's fixture autoHidden: true [triaged, not re…  
  _repro:_ find the row in the r2-b#319 source finding; check whether its fixture reaches windows.js:724's auto-restore path
- **G6-043** [shared-comments] `shared/protocol/view.js:67-70; shared/places.js:11; shared/protocol/authority/occupants.js:72-73,105-106`: Unverified c…  
  _repro:_ grep the fixtures for {pos, comp}, read the right `places` needs (componentspec/rights), find the command that "lifts"
- **G6-044** [test-misc] `test client B5/__v1sent, _help.json push/punt, CM6g, SY3 yaw regex, scale G3 filters/MUTANTS`: Not re-run (sub-reader […  
  _repro:_ re-read each named row against its code; run scale --mutants once the lock is free
- **G6-045** [mcpl-tests] `test effective-test:302-340`: Join shape not checked; needs someone who knows the v4 join.  
  _repro:_ compare the offlineAgent fold input with a v4 snapshot an agent really joins on
- **G6-047** [client-test-comments] `test/client (xr-res/xr-dropdown/xr-mirror probes, armsolve, import-golden-check:17, ammodoll-test, lamp-skin-test, stru…  
  _repro:_ a read pass of each claim against the code or a run
- **G6-048** [client-tests] `test/client/ammodoll-test.ts, avatar-test.ts, held-pose-parity-test.ts, consent-client-test.ts, harness-test.ts, browse…  
  _repro:_ a row-by-row read, long one-line assertions to their tails
- **G6-049** [gate-docs] `test/gate/suites.ts`: About 520 one-line suite descriptions not each checked against their suites.  
  _repro:_ a scripted pass: each description against its suite's header
- **G6-050** [protocol-browser-tests] `test/protocol browser suites, shiplist-probe.ts:210-1078, pretrans/names-check regex rows`: Not run (client-check, buil…  
  _repro:_ run the named browser suites once the lock is free; read shiplist stage names against their bodies
- **G6-051** [test-comments] `test/protocol/{agentshove-check:210, access-panel-probe:133, eidosim-check:26,176}; test/server/{typing-mcpl-test:252, …  
  _repro:_ check each figure against the code or one run
- **G6-116** [test-protocol-roles] `tools/protocol/roles-check.ts (main path)`: Test weakness. Start: pick a control base whose imports load, or guard the …  
  _repro:_ run `bun test/protocol/roles-check.ts --control` and see whether any case ran or "no case ran at BASE"
- **G6-152** [docs-tools] `tools/world.ts, tools/operator/*, tools/surface-parity.ts, tools/glb2vrm.ts, tools/assets/*, tools/water/*, tools/impor…  
  _repro:_ a line-by-line comment read of those files (import-v1/frozen is frozen; skip it)

## Every row

Format: ID · status · class · evidence on main (a quoted line, a commit, a PR/branch, or why it is gone) · the backlog row, shortened.

### 1 security

- **G1-001** FIXED-IN-FLIGHT · local branch hep/sec6 @98c20744b (~/eido/wt-sec6), built, posts only after the ICE advisory publishes; sfuadapter.ts unchanged on main · `server/sfuadapter.ts:121`: SFU nonce FIFO: a leg whose gens stay live through 4096 other …
- **G1-002** STILL-TRUE · `client/lib/mods.js:149`: mods byHand guard lets mod code act during any user click and sk…
- **G1-003** FIXED-ON-MAIN · 7ad95f38a + 23df71805 (#341) · `mcpl/net-server.ts admit()`: admit() after async accessProbe doesn't re-resolve the legac…
- **G1-004** FIXED-ON-MAIN · a0f455c20 + 5b866924f (#341) · `server door code (/upload, /seat-profile)`: TOCTOU: credential resolved before reading bo…
- **G1-005** FIXED-ON-MAIN · f79380def (#337) · `server/directory.ts accountTag`: accountTag unsalted allows guess-testing and cross-serve…
- **G1-006** FIXED-ON-MAIN · 1e1c65b2a (#337) · `server/durable.ts:92-96 (r2: :145)`: Blobs chmodded 0644: under umask 077 new script/blue…
- **G1-007** FIXED-ON-MAIN · 5d974f545 (+72b4eefec, c7597ac04; #343) · `server/reachgate.ts gateReach; server/messages.ts:39-40 (non-grab bodydrag)`: Non-grab bo…
- **G1-008** FIXED-IN-FLIGHT · advisory GHSA-xh5p-583m-vv9j fix PR in the advisory fork, waiting on telØS; sfu.ts unchanged on main · `server/sfu.ts addIceCandidate`: Private security advisory GHSA-xh5p-583m-vv9j (Weft, seco…
- **G1-009** STILL-TRUE · `server/upload.ts:401-410`: Clients now send Bearer for /upload, but the server still acce…
- **G1-010** STILL-TRUE · `server/upload.ts:526, routes.ts:667, mcpl/net-server.ts:1436`: aid1 join scope is accepte…
- **G1-011** FIXED-ON-MAIN · 5d974f545 + 6e79f7e86 (#343); range now asked for every body kind where the world sets a range · `shared/protocol/authority/bodyconsent.js:132-145`: Authority ignores world range; body dr…

### 2 small bugs

- **G2-001** STILL-TRUE · B · mcpl/tools.ts:541-542 `if (a.global && name !== "kick") { ag.sendMod(... { id, ...` raw name; but server/messages.ts:393-414 resolves names itself (present or directory), so likely not a bug (WRONG-ish) · _`act ban {global: true} (sendMod)`: Global ban sends the raw name, skipping resolveWho. Start: resolve before sendMod (if server moderation …_
- **G2-002** STILL-TRUE · A · bench/bootbench.ts:23 `const BASE = process.env.URL ?? "http://localhost:8941";` (8941 = MCPL door, server/config.ts PORT 8940) · _`bench/bootbench.ts:23`: bootbench defaults to 8941 (MCPL door, serves no client page) but headless Chrome loads the client; likely should b…_
- **G2-003** STILL-TRUE · A · client/lib/avatar/avatar.js:899 `if (on) { this._limpEyes = this.setEyes(true); }` (no eyesShut check) · _`client avatar.js:897-898`: /eyes-closed eyes open on getting up (setEyes(true) reports lids); start: _limpEyes = !face.eyesShut() && setEye…_
- **G2-004** STILL-TRUE · A · mcpl/agent-flight.ts:329 `const reach = glideRange(this.a.flightCfg, f.pos.y);` (shared/flight.js:244-246 comment admits it; no client caller) · _`client flight.js:243-245 / agent-flight.ts:329`: glide_to reach uses f.pos.y not height over terrain, so lands wrong over ground below 0; s…_
- **G2-005** STILL-TRUE · A · client/lib/xr/xr.js:899 `if (R) {` wraps the both-hands pointer loop (:950); header :3-5 documents "the left one only while a right controller is connected" · _`client xr.js:898-1036`: Left XR ray works only while a right controller is connected (pointer loop inside if (R)); start: close if (R) befo…_
- **G2-006** STILL-TRUE · A · all 7 still there: xr.js wornNameOf import (1 use); world.js:480 currentSkyArgs never read; colliders.js:16 LIE_GRID 1 use; ui-door.js:3 paint shadowed by :40; windows.js:250 "collapsible is accepted and unused"; commandbar.js:304 self-replace; assets.js:100-101 double has · _`client/lib (xr.js, world.js, colliders.js, ui-door.js, windows.js, commandbar.js:304, assets.js)`: Unused code: wornNameOf import (xr.js), …_
- **G2-007** STILL-TRUE · A · client/lib/audio/audiopanel.js:33-34 comment + `import { CONFIG } from '../base.js';`, :173 `toggleMic(CONFIG.name)` (#349 keeps it) · _`client/lib/audio/audiopanel.js:35,172`: import { CONFIG } exists only to pass CONFIG.name to toggleMic(), which takes no parameter; drop th…_
- **G2-008** STILL-TRUE · A · client/lib/audio/engine-piper.js:11 `let _phonCost = 0;   // measured once: see speak()` (only occurrence) · _`client/lib/audio/engine-piper.js:11`: _phonCost is declared ("measured once: see speak()") and never used; dead variable._
- **G2-009** STILL-TRUE · A · client/lib/audio/micstate.js:17-18 "Unused here" + `import { audioContext } from './audioctx.js';` (#349 keeps it) · _`client/lib/audio/micstate.js:19`: The audioContext import from ./audioctx.js is unused; dropping it may change audioctx.js load order, so c…_
- **G2-010** STILL-TRUE · A · client/lib/audio/stt.js:141 `try { rec.start(); listening = true; } catch (e) { report('stt', e); wanted = false; }` no flashHint/logChat · _`client/lib/audio/stt.js:134`: A synchronous start() throw only report()s with no chat notice; add flashHint + logChat line in the catch._
- **G2-011** STILL-TRUE · A · client/lib/audio/tts-chunk.js:27 `.replace(/```[\s\S]*?(?:```|$)/g, ' ')`; docblock :22 admits "a ~~~ fence isn't" · _`client/lib/audio/tts-chunk.js:27`: Only triple-backtick fences are dropped; a ~~~ fence is read aloud; match a regex for both fence kinds p…_
- **G2-012** STILL-TRUE · A · tts-chunk.js:31 strip set is Extended_Pictographic/Emoji_Modifier/FE0F/200D only; no regional indicators, U+20E3, U+E0020-E007F · _`client/lib/audio/tts-chunk.js:31`: spokenForm strips pictographic emoji but flags (regional indicators), keycap U+20E3 and tag chars surviv…_
- **G2-013** STILL-TRUE · A · client/lib/audio/tts.js:223-225 "eidoTtsResample = 'off' skips it: the samples still go out labelled OUT_RATE" · _`client/lib/audio/tts.js:222 (main :494-497)`: resample 'off' still labels samples OUT_RATE so speech plays at the wrong speed; emit at inRa…_
- **G2-014** STILL-TRUE · A · client/lib/audio/ttsrow.js:167 finishImport `setTtsEnabled(true);` unconditionally; :412 comment "finishImport enables regardless" · _`client/lib/audio/ttsrow.js:165, :410`: last click wins only for the tick's own load; finishImport enables TTS anyway; guard setTtsEnabled._
- **G2-015** STILL-TRUE · A · client/lib/audio/voicesfu.js:104 `'STUN/TURN server, which this build does not configure (iceServers: []).'` while :59 uses credential?.iceServers · _`client/lib/audio/voicesfu.js:102`: Console text says the build "does not configure (iceServers: [])", but the server fills STUN by default.…_
- **G2-016** STILL-TRUE · A · client/lib/audio/voicesfubridge.js:20-22 comment admits it, `if (sfuMicOn()) return;`; voicesfu.js:22 sfuMicOn = !!micStream && wantMic (no synthetic flag) · _`client/lib/audio/voicesfubridge.js:21`: A synth fallback mic (getUserMedia failed) makes sfuMicOn() true, so the rebuild hook never republi…_
- **G2-017** STILL-TRUE · A · client/lib/base.js:123 `store?.setItem('ew-name', name);` and :126 `store?.setItem('ew-account', name)` raw · _`client/lib/base.js:123, :126 setName`: setName still calls store?.setItem raw (:123, :126); on a store whose calls throw, a rename throws; …_
- **G2-018** FIXED-IN-FLIGHT · - · hep/tip-turn-keys ca572b545; main boot.js:113 still `<b>Q</b>/<b>E</b> to turn` · _✅ fixed on hep/tip-turn-keys @ca572b545 (11-22) — `client/lib/boot.js:113`: Tip "Q/E to turn" is wrong: Q is the select tool and E rotate. S…_
- **G2-019** STILL-TRUE · A · client/lib/debug/posecommands.js (pose, ~:63) `state.pose = bones === null ? null : mergePose(...)`; no validatePose (exists in shared/humanoid.js) · _`client/lib/debug/posecommands.js pose()`: Browser EW.pose stores an unvalidated pose. Start: run validatePose and console.warn its report._
- **G2-020** STILL-TRUE · A · client/lib/xr/domquad.js:259 `if (!press||cancel||press.dragging||!press.mesh.parent) return;` checks parent, not visible · _`client/lib/domquad.js domQuadsRelease`: B/Y hides quads but a held press stays in panelPress; release clicks the hidden button. Start: canc…_
- **G2-021** FIXED-IN-FLIGHT · - · hep/gizmo-drag-end 12bf86037 (scale streamed) + 5a43ab9f9 (put-back carries scale). Note #352 also edits gizmo.js: merge-order conflict risk · _`client/lib/edit/gizmo.js:132 onChange`: Scale gizmo's live drag sends no scale, so peers see the stretch only on commit. Start: pass { scal…_
- **G2-022** FIXED-IN-FLIGHT · - · hep/gizmo-drag-end 21815314d (end sample on release; row cites d85cfce19, which is the put-back end:true) · _✅ fixed on hep/gizmo-drag-end @d85cfce19 (11-22) — `client/lib/edit/gizmo.js:145`: Gizmo never sends an {end: true} drag sample on release, …_
- **G2-023** STILL-TRUE · A · client/lib/edit/groundpanel.js:3 "after 🌱 grow on this page (st.grass, not read from the world)"; :20 `grass: false` never seeded · _`client/lib/edit/groundpanel.js`: grass pickers recommit only after grow on this page (module state st.grass); seed st.grass from the world'…_
- **G2-024** STILL-TRUE · A · client/lib/edit/panels.js:1150 `if (id == null) return;` (world view relies on 3 s key change, :1145) · _`client/lib/edit/panels.js:1144-1150`: Failed whole-world History read has no retry (3 s re-read only fires on another repaint); give the wo…_
- **G2-025** STILL-TRUE · A · client/lib/edit/panels.js:653 `#${idHandle(id)} is its id (${id}) ... It is permanent` · _`client/lib/edit/panels.js:651`: Hint says the #handle "is its id ... permanent", but it is a shortest unique prefix that can grow. Suggeste…_
- **G2-026** STILL-TRUE · A · client/lib/edit/rows.js:24 "nmW is accepted but unused", :30 `nmW = '54px'` · _`client/lib/edit/rows.js:24`: The nmW option is accepted but unused (label width is CSS's); dead option left in product code._
- **G2-027** STILL-TRUE · A · client/lib/edit/widgets.js:176 `w: Math.max(28, 16)` · _`client/lib/edit/widgets.js:177`: w: Math.max(28, 16) is a constant 28 written as a max; harmless._
- **G2-028** STILL-TRUE · A · path now client/lib/edit/groundpanel.js:105 `eff = getGrassDensity()` reports the dial; flora.js:136 wireDensityDial can return early (no attrs) with nothing applied · _`client/lib/groundpanel.js:105-107`: Ground panel reports requested density even when wireDensityDial couldn't apply it. Start: read the app…_
- **G2-029** STILL-TRUE · A · client/lib/net.js:1052-1055 `hydrating = true; pendingLive = [];` then immediately filtered and cleared; :315 push · _`client/lib/net.js onSnapshot`: pendingLive backlog is dead: hydrating is set and cleared in one synchronous stretch; delete it and the push…_
- **G2-030** STILL-TRUE · A · client/lib/player/reachnet.js:96 `export function dropRemoteReach(r)`; only user test/client/reach-order-test.ts:71 · _`client/lib/player/reachnet.js:96`: dropRemoteReach is a dead export (body swap covered by applyRemoteReach re-assert, avatar disposed on le…_
- **G2-031** STILL-TRUE · A · ragdoll/ammodoll.js:234 `keep(new AMMO.btBoxShape(new AMMO.btVector3(halfX, halfY, halfZ)))` inner vector untracked; also ammodoll-dressing.js:120,:239 · _`client/lib/ragdoll/ammodoll.js:234,372`: The btVector3 handed to each btBoxShape (also ammodoll-dressing.js:119, :238) isn't tracked, contr…_
- **G2-032** STILL-TRUE · A · client/lib/ragdoll/bodysim.js:81 `catch (err) { report(`${engine} construct — verlet fallback`, err); }` engine not marked failed · _`client/lib/ragdoll/bodysim.js:80`: bodyEngine() reports ammo even when makeRagdoll's catch fell back to Verlet; mark the engine failed in t…_
- **G2-033** STILL-TRUE · A · client/lib/realize/emitter_field.js:24,:39 retireRawSystem/adoptSystem; only caller test/client/particles-test.ts:230-244 · _`client/lib/realize/emitter_field.js:22-45`: adoptSystem/retireRawSystem have no caller outside particles-test 2b (whose comments describe r…_
- **G2-034** STILL-TRUE · A · client/lib/realize/lookats.js:35-36 `const p = r.avatar.root.position; consider([p.x, p.y + 1.5, p.z]);` · _`client/lib/realize/lookats.js:34`: A remote look-at target is root.position + 1.5 m, not its head; use headWorldPosition (small product cha…_
- **G2-035** STILL-TRUE · B · client/lib/realize/sounds.js:16 comment admits it; :160 `if (prev.t0 !== sound.t0||...) seekTo(h)` · _`client/lib/realize/sounds.js`: sounds re-seek only on a new t0, so a pitch change keeping t0 drifts from a late joiner; make followups stam…_
- **G2-036** STILL-TRUE · A · client/lib/realize/watervolumes.js:20 `export function setWaterClock(fn) { serverNow = fn; }`; client/main.js:515 · _`client/lib/realize/watervolumes.js:19-20`: setWaterClock(serverNow) injection exists for an import cycle that is gone; import serverclock.j…_
- **G2-037** STILL-TRUE · A · client/lib/avatar/fp_view.js:94-95 `} finally { setOwnVisible(true); }` (docblock :74 says "not its earlier state") · _`client/lib/render/net_capture.js:118 / avatar/fp_view.js:95-96`: composeFirstPerson's finally sets the root visible, so an already-hidden r…_
- **G2-038** GONE · - · WRONG: reader not deleted, it moved: test/client/sky-interim-probe.mjs:60 calls bakedCloudsPinned(); export is live · _`client/lib/sky/sky_baked.js:59`: bakedCloudsPinned is exported but nothing reads it any more (its only reader was the deleted tools/sky-int…_
- **G2-039** STILL-TRUE · A · client/lib/audio/stt.js:52-55 old rec stopped, `rec = new SR();`; old rec's onend (:83-84 `listening = false;`) not checked against current · _`client/lib/stt.js (onend)`: Race: an old recognizer's onend clears listening for the new one, so PTT release skips stop(). Start: onend ign…_
- **G2-040** STILL-TRUE · A · client/lib/audio/ttsrow.js:121 `setTimeout(() => { _busy = null; repaint(); }, 2500);` and :172 also nulls _loadingId; no generation check · _`client/lib/ttslist.js`: Earlier failure's 2.5-3 s clear timer nulls _busy/_loadingId of a newer load; left as is._
- **G2-041** STILL-TRUE · A · ttsrow.js:377-378 with TTS off select only sets `_selected = id;`; re-tick :420 `if (ttsAvailable()) { ... setTtsEnabled(true)` speaks old voice · _`client/lib/ttsrow.js setTtsEnabled`: Marking voice B while TTS is off keeps A's source live, so re-enabling speaks A. Start: setTtsEnabled(…_
- **G2-042** STILL-TRUE · A · client/lib/ui/actionbar.js:108 `b.title = `${name} — key ${i + 1}`;` · _`client/lib/ui/actionbar.js:108`: The label "${name} — key ${i+1}" shows past 9 though main.js binds only Digit1-9. Use `i < 9 ? ... : name`…_
- **G2-043** STILL-TRUE · A · client/lib/ui/chat.js:318 `lastAt = Date.now();` vs :395 server-ts compare · _`client/lib/ui/chat.js:318`: The merge branch stamps lastAt = Date.now() while buildLine compares the server ts against it (:395-397). Use `…_
- **G2-044** STILL-TRUE · D · ui/commands/registry.js:24,42,43 "(owner)"; shared/roles.js:58-59 kick/ban are mod powers, ban "lift bans you may" (unban = ban power) · _`client/lib/ui/commands/registry.js:24 (kick/ban/unban)`: Help says "(owner)", but the moderator role has kick and ban (roles.js:82); whethe…_
- **G2-045** STILL-TRUE · D · registry.js:26 "power 0.2–12 m/..." ; physconst.js:33 BLAST.min 0.3 · _`client/lib/ui/commands/registry.js:27 (/boom)`: /boom help says power 0.2-12, but power below BLAST.min 0.3 knocks nobody over. Suggested "…_
- **G2-046** FIXED-IN-FLIGHT · - · hep/presence-return 81e92c2e9; main presence.js:24 still sets present without seen() · _✅ fixed on hep/presence-return @81e92c2e9 (11-22) — `client/lib/ui/presence.js:24-25`: On returning to the tab, visibilitychange sets presen…_
- **G2-047** STILL-TRUE · A · client/lib/ui/rolespanels.js:283 `maxlength="80"`, :284 `maxlength="2000"` (lines moved +2) · _`client/lib/ui/rolespanels.js:281-282`: World-about name maxlength=80 and text maxlength=2000 against an authority that counts graphemes (sa…_
- **G2-048** STILL-TRUE · A · client/lib/ui/ui.js:64 `/\bfetch (\S+): (\d{3})\b/` misses 'Failed to fetch'; falls to per-thing toast · _`client/lib/ui/ui.js errorToast`: Network-error load failures ('Failed to fetch') aren't grouped into one toast. Start: map them to a fetch-…_
- **G2-049** STILL-TRUE · D · client/lib/ui/ui.js:479 "The 🔓 in the corner locks the layout"; lock is ui-menu.js:119 menu:lock (ui-dock.js:14 says so) · _`client/lib/ui/ui.js:482-484`: User-visible help text says the corner padlock locks the layout; the lock is a row in the ∃ menu._
- **G2-050** STILL-TRUE · D · client/lib/ui/videopanel.js:66 reads ?msaa= first, :50 reload title and :182 row hint don't mention the URL override · _`client/lib/ui/videopanel.js:183`: The reload hint ignores ?msaa= and ?webgl=/?webgpu=, which beat the stored pref. Add "(a ?msaa= or ?webgl…_
- **G2-051** STILL-TRUE · A · xr_entry_effects.js:29 `timer = deps.setTimer(() => { timer = null; ...` unconditional null; latent (cancel(null) clears the old timer first) · _`client/lib/xr/xr_entry_effects.js:29 (pinned by test/client/xr-entry-effects-test.mjs:177-184)`: A superseded intent's callback sets timer …_
- **G2-052** STILL-TRUE · A · shared/protocol/consent.js:10-11 tips end "On by default." / "Off by default." while decide() reads @world.body-default first (:78) · _`consent.js:10-11 (GATE_WORDS)`: Tips say "On/Off by default", but decide() takes the world's body-default first. Suggested tail: "On (off f…_
- **G2-053** STILL-TRUE · A · agent.ts:372 `inbox: InboxItem[] = []`, only pushed (agent.ts, agent-senses.ts:353); no trim; net-server history/catch_up also slice it · _`mcpl agent inbox`: Agent inbox is unbounded. Start: trim to N and shift inboxCursor with it._
- **G2-054** STILL-TRUE · A · agent-ground.ts:103-108 a failed terrain.js fetch throws, caught at agent.ts:1130 (applyView catch); retried only on the next terrain change, not by tick(). Row slightly WRONG: "never retried" overstates · _`mcpl/agent-ground.ts:103 (agent.ts:1131-1135)`: A failed or timed-out terrain.js read is caught in applyView and terrainSrc is never set, s…_
- **G2-055** STILL-TRUE · A · agent-reach.ts:260 stale branch still leads "not shown to anyone —" then says "it may have shown for a moment" · _`mcpl/agent-reach.ts:260`: The stale (fresh: false) reply leads with "not shown to anyone" though it may have shown. Drop that lead and say …_
- **G2-056** STILL-TRUE · A · agent-senses.ts:612 `localizePoint(e, me.x, feet, me.z)` uses the saved entity, not eff(e.id) · _`mcpl/agent-senses.ts look`: Agent look's room-of uses the saved pose. Start: pass eff(e.id)'s pos/yaw into localizePoint._
- **G2-057** STILL-TRUE · A · agent.ts:627 full-world reject "trying again by itself while this body is kept open" reaches travel's fatal path (net-server.ts:844-850 classifies plain Error fatal, then says CLOSED); wording softened since, contradiction remains · _`mcpl/agent.ts classifyJoinFailure (main :1060)`: A fatal travel failure still says "trying again by itself" though net-server closes after …_
- **G2-058** STILL-TRUE · A · agent.ts:656-658 comment "after a 4006 close only the 8 s timer does"; untimed 4006 → `this.close(); return;` (:615) without reject(joinRefused) · _`mcpl/agent.ts:656-658`: After a 4006 close only the 8 s join timer rejects, so the moderation words arrive 8 s late. Reject with joinRefuse…_
- **G2-059** STILL-TRUE · A · net-server.ts:573 `await this.agent.missedSince(sinceSeq)` then :597 `seenTimer = setInterval(...)` with no isClosed check after the await (finally at :732 may already have cleared) · _`mcpl/net-server.ts serve() replay prelude`: Race: prelude awaits missedSince then installs seenTimer after finally may have run. Start: che…_
- **G2-060** STILL-TRUE · A · net-server.ts:837 "a name is 1 to 64 lowercase letters, digits, _ or -" vs server/limits.ts:16 `/^[a-z0-9_-]{1,64}$/i` · _`mcpl/net-server.ts:834`: Message says world names are "lowercase letters", but WORLD_NAME_RE is case-insensitive. Say "letters", or what fo…_
- **G2-061** STILL-TRUE · A · physics.ts:350-354 `skeletons` Map keyed `avatarPath.split("?")[0]` only; invalidateBodyAsset (agent.ts:966) drops rigbones readings, not skeletons (rigbones.ts already keys httpBase+path) · _`mcpl/physics.ts (skeleton/rig cache)`: Skeleton/rig cache keys on avatar path alone, not server or asset generation. Start: key on httpBase…_
- **G2-062** STILL-TRUE · A · physics.ts:358 `fetch(...)   // no deadline yet`; catch caches `skeletons.set(key, null)`; rigbones.ts:57 headerAndJson "No deadline yet" · _`mcpl/rigbones.ts:55, mcpl/physics.ts:358`: Skeleton/rig fetches have no deadline and physics.ts caches null on a 503. Start: AbortSignal.ti…_
- **G2-063** STILL-TRUE · A · tools.ts:1211 `const body = (await r.json())` outside the try at :1208 · _`mcpl/tools.ts (worlds list; main :1212-1215, catch :1552)`: `r.json()` sits outside the try, so a body timeout lands in the generic catch. …_
- **G2-064** STILL-TRUE · B · tools.ts:257 doc "0 asks once, with no deadline on that fetch"; screenshotOnce :306 noAnswerMs undefined when budget 0 (documented, so intent unclear) · _`mcpl/tools.ts snapCallBudgetMs`: budget 0 asks once with no deadline on that fetch; bound the 0 case._
- **G2-065** FIXED-IN-FLIGHT · - · #350 (hep/nissa-door-v2) searchLibrary returns {hits, failed, retry}; library says "catalog couldn't be searched" · _`mcpl/tools.ts:184-190 (searchLibrary)`: Library search timeout or 503 reported as 'no matches' instead of 'catalog unreachable' (503 half n…_
- **G2-066** FIXED-IN-FLIGHT · - · #350 contactSheet tile `t.failed ? "preview failed" : "no preview yet"` + "Previews that couldn't be fetched" · _`mcpl/tools.ts:650`: A failed preview read shows "no preview yet". Carry a read-failed flag to the tile text._
- **G2-067** STILL-TRUE · A · panels.js:99-103 openWorldCard opens the fold and selects, no scrollIntoView (cardHeader exists at :106, unused here) · _`openWorldCard (Create > Environment)`: Create > Environment opens the card but doesn't scroll to it. Start: rAF cardHeader(title)?.scrollIn…_
- **G2-068** STILL-TRUE · A · panels.js:1034 hint `${layer} ground, grass to match`; worldentity.js:359-361 tint writes only terrainOp · _`panels.js:1032`: Tint tile hint "...ground, grass to match" is wrong: a tint emits only terrainOp, so planted grass keeps its colour. Sugge…_
- **G2-069** STILL-TRUE · A · perfscope.js:634 `try { await navigator.clipboard.writeText(text); } catch { console.log(text); }`; :714 toasts "receipt copied" regardless · _`perfscope.js:634, :714`: copyReceipt swallows a clipboard failure into console.log and the button toasts "receipt copied" anyway. Return {n…_
- **G2-070** STILL-TRUE · A · thingphysics.js:172-174 sendRequest on not-here calls `track(true)` without {noTeleport}; shove (:714) passes noTeleport only to its own track · _`sendRequest (punt path)`: punt refused-not-here re-arrive in sendRequest still teleports on noTeleport; thread {noTeleport} through sendReq…_
- **G2-071** STILL-TRUE · A · directory.ts:166 `function worldIdsIn` feeds directoryAt's existingWorlds, which :43-48 says "accepted but no longer read" (`void existingWorlds`) · _`server/directory.ts:153-164`: worldIdsIn is dead (feeds directoryAt's existingWorlds, which is never read); remove both._
- **G2-072** STILL-TRUE · A · fsutil.ts:16-24 atomicWrite write+rename, no fsync; seats.ts:242,267 use it (with injected fs for tests, so the swap needs care) · _`server/fsutil.ts:14 atomicWrite; seats/incarnation writers`: atomicWrite has no fsync; route seats and incarnation through replaceDurable._
- **G2-073** STILL-TRUE · A · messages.ts:255 `if (!Number.isSafeInteger(seq)||!digest) return;` silent, siblings send {type:"error"} · _`server/messages.ts:243`: A malformed attest (non-integer seq, empty digest) is dropped with no frame, unlike other attest refusals; answeri…_
- **G2-074** STILL-TRUE · A · seats.ts:128 dead-holder branch `continue;` before the deadline check at :132 · _`server/seats.ts:115-129`: The dead-holder branch `continue`s without reading the deadline (:132), so it can retry past it. Add `if (Date.no…_
- **G2-075** STILL-TRUE · B · sfuadapter.ts:241 "answer timeout" rejects; :247 `.catch((e) => console.error(...))` only, no markVoiceDegraded · _`server/sfuadapter.ts negotiate`: Negotiation timeout only logged, voice never marked degraded; start: call markVoiceDegraded from negotiate…_
- **G2-076** STILL-TRUE · A · transport.ts:23-27 bootIncarnation `atomicWrite(file, incarnation)` (comment: "no fsync, so a power loss just after boot can lose the advance"); row's file is transport.ts, not sfuadapter.ts:29 · _`server/sfuadapter.ts:29 incarnation`: Incarnation 'kept across restarts' but written without fsync; start: write it with replaceDurable._
- **G2-077** STILL-TRUE · A · captioner.ts:112 `if (cur === undefined && seg.t1 !== undefined && seg.emitted.has(...))` drops emitted revisions only after the segment ends · _`services/captionbot/captioner.ts:115`: revisions are dropped only after the segment ends; also drop revisions while the segment is open._
- **G2-078** STILL-TRUE · A · chatbridge/index.ts:271-272 skips own webhook only; header :35-36 documents the ALLOW_BOTS echo loop with no webhook · _`services/chatbridge/index.ts`: own-mirror skip is webhook-only; ALLOW_BOTS=1 with no webhook echoes the bridge's own posts; also skip m.aut…_
- **G2-079** STILL-TRUE · A · chatbridge/index.ts:151 `if (!joined ...) break;` sits before the MAX_BACKLOG trim at :152; messageCreate keeps pushing · _`services/chatbridge/index.ts:150-152`: The offline break comes before the MAX_BACKLOG trim, so toWorld grows without bound while the world …_
- **G2-080** STILL-TRUE · D · verbspec.js:96-97 "retired (R 10-28)", componentspec.js:138,217 "(R 10-17)", :547 "(R 10-17 15:09", consent.js:103 "(R 10-28)" still in help/refusal text · _`shared VERBSPEC / COMPONENTS help, consent.js:102`: 13 more review tags (R 10-28 etc.) remain in help text: kick.minutes, consent args, sta…_
- **G2-081** STILL-TRUE · A · authority/checks.js:123 fix "measure {id} lists its model's parts" · _`shared/protocol/authority/checks.js:122`: Fix text says "measure {id} lists its model's parts", but the authority measure returns no nodes;…_
- **G2-082** STILL-TRUE · A · shared/text.js:51-53 RTL `/[֐-ࣿ...]/u` includes Arabic-Indic digits; comment admits "which P2 skips" · _`shared/text.js:52`: RTL class U+0590-U+08FF includes Arabic-Indic digits, so a line starting with them goes RTL; exclude the digit ranges w…_
- **G2-083** STILL-TRUE · A · panels.js:599 and :1027 "shaping the world is the owner's — read-only for you"; worldentity.js:176/:344 now name editWorld/build (ddaf69159), still "the world's look is the owner's" · _`shared/worldentity.js:176, :344; client/lib/edit/panels.js:597`: User-visible text says shaping the world is the owner's, but editWorld can…_
- **G2-084** STILL-TRUE · A · skypanel.js:324-326 `sendOps(...)` not awaited, then `commit.textContent = '✓ logged'` · _`skypanel.js:324-326`: The sky panel shows "logged" without awaiting sendOps, so a refused write still reads as logged. Await sendOps; on r.…_
- **G2-085** STILL-TRUE · C · test/server/drag-q-test.ts:8 `WORLDS_DIR ??= mkdtemp`, :35 `rmSync(process.env.WORLDS_DIR, {recursive:true})` deletes an inherited dir · _`test/... drag-q-test`: drag-q-test deletes an inherited WORLDS_DIR (same class as #20)._
- **G2-086** STILL-TRUE · C · hygiene-check.ts:274 missing BASE → {}; :277 `if (Object.keys(base).length && over.length)` lets --write raise from empty · _`test/gate/hygiene-check.ts:189 (--write)`: --write may raise an emptied or missing baseline (the `Object.keys(base).length &&` guard). Refu…_
- **G2-087** STILL-TRUE · C · probe-harness.mjs:50 `process.once('SIGINT', onSignal); process.once('SIGTERM', onSignal);` no SIGHUP · _`test/harness/probe-harness.mjs:47`: armSignals traps SIGINT, SIGTERM and uncaught throws but not SIGHUP, so a closed terminal leaves scratc…_
- **G2-088** STILL-TRUE · C · particles-shots.ts:20 `OUT = process.env.SHOTS ?? path.join(ENGINE, "notes", "particle-shots", MODE)` · _`test/labs/particles-shots.ts:20`: The default SHOTS dir is <repo>/notes/particle-shots/<mode>, so a bare run writes into the checkout (note…_
- **G2-089** STILL-TRUE · C · sfu-test.ts:559, vrmheight-test.ts:202, ktx2-resize-test.ts:69 `Bun.spawnSync(["bun", ...])` · _`test/server/ktx2-resize-test.ts:70, sfu-test.ts run helper, vrmheight-test.ts:202`: Bun.spawnSync uses "bun" from PATH where sibling commen…_
- **G2-090** STILL-TRUE · A · moved to tools/glb2vrm.ts:262 `bones ? bones[k].node as number` throws when leftToes/rightToes are absent · _`tools/assets/glb2vrm.ts:258`: --measure on a non-Tripo VRM 1.0 missing toe bones throws at `bones[k].node`. Fall back to foot-only facing w…_
- **G2-091** STILL-TRUE · A · import-tripo-avatar.ts:221 hair `if (chains.size && ...)` encloses the wing block :247-290; header :10 says "wing springs are written only when hair springs are" · _`tools/assets/import-tripo-avatar.ts (main :265/:324)`: wing springs are written only inside the hair-springs branch; move the wing block ou…_
- **G2-092** STILL-TRUE · A · collider-survey.ts:121-123 "decide()'s size gates only: its floor-shaped lie exception ... isn't modelled here" · _`tools/collider-survey.ts:122-123`: Survey kind models decide()'s size gates only, so floor-shaped exact lies print as box candidates. Start…_
- **G2-093** FIXED-ON-MAIN · - · 2aaa2ec2a (inside #333 before merge) restored frozen bytes; IM-I3c pins the fold build. Row WRONG: was fixed before 74501a669 · _`tools/import-v1/frozen/forecast.js, captions.js (v1FoldBuild)`: #333's FROZEN headers changed the fold build hash, so a pre-move upgrade ap…_
- **G2-094** STILL-TRUE · A · translate-v1.js:849 and :935 two identical `const toCan = (v) => ...` (hep/stale-mutants re-points T1's anchor, doesn't dedupe) · _`tools/import-v1/translate-v1.js:846-848, :932-934`: two identical toCan helpers (made the T1 mutant anchor ambiguous); keep one._
- **G2-095** STILL-TRUE · A · import-v1/world.ts:211 bindAdvice `bun tools/operator/operator-repair.ts bind ...` with no WORLDS_DIR= (operator-repair.ts:5 usage needs it) · _`tools/import-v1/world.ts:210,234`: bindAdvice prints a bind command without WORLDS_DIR=<worlds dir>, which bindCli needs; prefix it and mov…_
- **G2-096** STILL-TRUE · A · import-v1/world.ts:235 ownerWarning `bind ${world} <name> <their account>` (name, not id) · _`tools/import-v1/world.ts:235 (ownerWarning)`: On owner-name collisions the advice is name-based, which bindIdentity refuses for same-named …_
- **G2-097** STILL-TRUE · A · migrate-identities.ts:32,86,101 `/^u-[a-z2-7]{20}$/`; operator/smoke.ts:160 same; PERSON_ID (shared/protocol/ids.js:17) allows 20 or 24 · _`tools/migrate-identities.ts:32,86,101; tools/operator/smoke.ts:160`: migrate-identities assumes 20-letter ids but PERSON_ID allows 20 or 24…_
- **G2-098** STILL-TRUE · A · join-canary.mjs:10 `${URL.replace(/^http/, 'ws')}/ws` no trailing-slash strip · _`tools/operator/join-canary.mjs:10`: A URL with a trailing slash builds //ws, which the /ws route doesn't match; strip it with URL.replace(/…_
- **G2-099** STILL-TRUE · A · tools/world.ts:95 step 3 `translate ${words} --no-founder-key --approved <hash>` without `bun tools/world.ts` (step 1 has it) · _`tools/world.ts approvalFor step 3 (r2 cites test/protocol/inplace-check.ts:58)`: Approval advice prints a bare `translate ... --approved` l…_

### 3 bigger/design

- **G3-001** STILL-TRUE · B · engine-piper.js:59 "Seed the runtime's OPFS cache…"; :83 `if (e.PATH_MAP && !e.PATH_MAP[base])`; :20 supported gates on navigator.storage.getDirectory; header :1-2 still names them · _`client/lib/audio/engine-piper.js:59`: Piper load() seeds OPFS and registers PATH_MAP that the hand-built session never reads, and supported…_
- **G3-002** STILL-TRUE · B · theme.js:19 `faint: '#5e5e66'`; edittheme-test.ts:17 says faint "isn't held" to 4.5:1 · _`client/lib/edit/theme.js:19`: faint placeholder #5e5e66 on well #121214 is 2.91:1; lifting to about #8a8a94 collides with dim; needs a hier…_
- **G3-003** STILL-TRUE · A · agent-senses.ts:639 effectiveClock falls back to skyStamp, comment: "the last writer of any part of the sky (weather too), not only of its clock" · _`mcpl/agent-senses.ts:597 (replica.js:150 skyStamp)`: skyStamp is the last writer of any sky op (weather too), so effectiveClock seq/by can …_
- **G3-004** STILL-TRUE · A · mcpl/bun.lock:319 `typescript@5.9.3`, sibling entry :21 devDeps `typescript ^5.5.0`; local mcpl-core-ts package.json:28 `"typescript": "^7.0.2"` (did not run bun install; pin ref not checked) · _`mcpl/bun.lock`: bun install in mcpl/ rewrites the lock (typescript 5.9.3 to 7.0.2 from the pinned mcpl-core-ts devDependencies); committed …_
- **G3-005** STILL-TRUE · B · agent.ts:2108 `this.walkTolerance = routed ? Math.max(tolerance, NAV_NUDGE) : tolerance;` tools.ts:766 default 0.01. Fix e9c051e47 exists only as tag archive/hep-move-end-tolerance, not a live branch · _`mcpl/tools.ts:673 move default tolerance`: move {to} with no tolerance lands 0.045 m short (both directions) despite the documented 0.01 m …_
- **G3-006** STILL-TRUE · B · messages.ts:311 `c.world.log!.requestSync(actorIdOf(c), "drive", …)` outside requestwire · _`server/messages.ts:299`: drive frames call requestSync directly, outside requestwire's queue and meters (T11 names the exception); route dr…_
- **G3-007** STILL-TRUE · B · messages.ts:128 anim still `relayLossy(c.world, { type: "anim", … loop … })` · _`server/messages.ts:69-73 relayLossy (anim)`: Anim relayed lossy: an anim skips a socket over 32 KB buffered, so a backlogged viewer misses …_
- **G3-008** STILL-TRUE · B · routes.ts:1130 catch-all `serveFrom(join(ROOT,"client"), …, false, req)` (no-store); :1066 /shared/ cache=false · _`server/routes.ts:1109, :1114 (and /shared/ :1050)`: Client tree and /shared/ are served no-store, so the "ETag 304" only happens for a clie…_
- **G3-009** STILL-TRUE · B · native-login.ts:8 `nativeOriginOf = (v=process.env.HN_NATIVE_ORIGIN) => v||"https://eidoverse.animalabs.ai"` used at routes.ts:29; self-host without env still gets the show's origin · _`server/routes.ts:30-34 approve origin (auth.ts:77 ownOrigin)`: restoring main's HN_NATIVE_ORIGIN default means self-hosters without it get …_
- **G3-010** STILL-TRUE · B · captions.js:29-30 "an `end` clears it, and a resend after that is accepted again" · _`shared/captions.js:27, :113`: After an `end` clears the caption bag, a resend is accepted again, though the captionbot relies on the door d…_
- **G3-011** STILL-TRUE · B · editschema.js:1388 `if (!Array.isArray(next.points) && motionNode(mkey, next) == null) next.points = pathPoints(ent);` node motion gets no points → refused · _`shared/editschema.js:984-990, :1297 (Add Path on a part)`: A node motion switched to path gets no points and is refused; Add Path seeds a n…_
- **G3-012** STILL-TRUE · B · roles.js:183 `if (!entry && !opts.anon && isObj(dr?.can)) Object.assign(can, …)` (explicit grant skips default-role.can) · _`shared/protocol/roles.js:181-182`: default-role.can applies only to people holding the role by default, not to an explicit grant of the sam…_
- **G3-013** STILL-TRUE · B · build.js:291 aimPoint falls back to a plane when no hit (deliberate on main; not a defect) · _`(aim point)`: Aim point falls back to a level plane at the feet, not terrain; deliberate on main._
- **G3-014** STILL-TRUE · B · no export of resetArmDOF/restoreArmPose anywhere in client/ shared/ (grep empty) · _`(removed exports) resetArmDOF/restoreArmPose`: resetArmDOF/restoreArmPose deleted; a host reusing a VRM across shots loses the wrist-memo r…_
- **G3-015** STILL-TRUE · B · keyhints.js:14 Shift-click range; skip of switched-off rows not re-read (deliberate per row) · _`(Shift-click range, editor rows)`: Shift-click range skips switched-off rows; deliberate on main, change only if design should differ._
- **G3-016** STILL-TRUE · B · structure_ui.js:5 "(floors) are not ghosted." deliberate · _`(structure ghost)`: Structure ghost omits floor parts; deliberate on main, change only if design should differ._
- **G3-017** STILL-TRUE · B · not re-read in depth (style refetch in client/lib/realize/structure.js); row says deliberate on main · _`(style refetch overlay)`: A failed style refetch keeps the stale overlay; deliberate on main._
- **G3-018** STILL-TRUE · B · structure.js:36-37 "on a diagonal wall … only a door or an arch opens the collision, a window's stays" (documented, deliberate) · _`(window on diagonal wall)`: A window on a diagonal wall keeps its collision; deliberate on main._
- **G3-019** STILL-TRUE · B · AGENTS.md:853,1053,1075,1091 relative `](docs/...)`; routes.ts serves only /docs/TRANSLATING-OLD-WORLDS.md (:1120), rest falls to client tree 404 · _`AGENTS.md:974; server/routes.ts:1125`: the served guide's relative links never resolve (PR adds more); serve docs/** or use absolute links._
- **G3-020** STILL-TRUE · B · bodysim.js:43 `if (engine !== 'verlet') loadEngine(engine);   // warm the wasm before the first fall` · _`bodysim.js:43 (client/index.html:2316-2318)`: bodysim warms the ammo engine at module load after boot unless the saved engine is verlet; wh…_
- **G3-021** STILL-TRUE · B · player/consent.js:3-4 "remembers my choice (localStorage …)"; BLOCK_FOLLOW_WORDS :28 "from the browser you set it in" · _`client consent follow queue`: Block/follow queue lives in one browser's localStorage, no cross-device follow; start: store the queue server…_
- **G3-022** FIXED-IN-FLIGHT · - · #349 (hep/mic-glyph): audiopanel bar reads micstate RMS, drops __sfuMyLevel peak (voicesfu.js:322 peak still on main) · _`client voicesfu.js / micgate.js:227`: Level meter shows peak but gate uses RMS, so marker != gate; start: meter on RMS (visible change), po…_
- **G3-023** STILL-TRUE · B · assets.js:109-111 retry loop covers fetch() throw / 5xx only, body read not retried · _`client/lib/assets.js`: fetch retries cover failures before a response only; a mid-body failure is not retried (retrying body read = behavio…_
- **G3-024** STILL-TRUE · B · assets.js:502 `const GPU_BUDGET = 1_500_000_000;` :173 gpuPressure = total / GPU_BUDGET · _`client/lib/assets.js:172,500`: gpuPressure divides by a fixed 1.5 GB GPU_BUDGET and never reads the device's capacity; capacity-aware LOD t…_
- **G3-025** STILL-TRUE · B · ttsrow.js:20 `_inFlight` guards pick (:73) only; finishImport (:141) runs loadFromFiles without it · _`client/lib/audio/ttsrow.js:139-150`: Imports (addFile, resumePending to finishImport) load on their own path, bypassing pick's _inFlight gu…_
- **G3-026** STILL-TRUE · B · avatar.js:313 "A hips translation is left as posed (restBonePositions), so a first reading under a crouching pose is low, and kept." · _`client/lib/avatar/avatar.js:311`: bodyHeight caches its first reading with a posed hips translation left in (restBonePositions zeroes rotat…_
- **G3-027** STILL-TRUE · B · wings.js:38-50 WING_FOLDED has L_Wing_Upper_2 but no R_Wing_Upper_2 (6 L, 5 R) · _`client/lib/avatar/wings.js:38-50 (test/client/flight-test.ts:846-850)`: WING_FOLDED has six L_ and five R_ entries (no R_Wing_Upper_2); tes…_
- **G3-028** STILL-TRUE · A · ui/chat.js:278 `endMarker.textContent = '— the beginning of this world —';` no `floored` anywhere in client · _`client/lib/chat.js:328 (readHistory floor)`: Paging stopped at the reader's floor is labelled 'the beginning of this world'. Start: readHis…_
- **G3-029** STILL-TRUE · A · build.js:332-333 scale branch `reindexCollider(selected.id); refreshOutline();` (no relayDrag; rotate :331 has it). #352 keeps it (no relayDrag on scale); hep/gizmo-drag-end streams gizmo scale, so intent is clear · _`client/lib/edit/build.js:332-334`: A scale drag is not relayed (rotate calls relayDrag, scale doesn't) though the receiver applies scale; p…_
- **G3-030** STILL-TRUE · B · build.js:326-365 no pivot branch: under P a body drag falls to the move `else` (#352 only skips followers under pivot) · _`client/lib/edit/build.js:571`: Pivot tool body drag falls through to move branch of updateBuild and moves the thing; decide what a body dra…_
- **G3-031** STILL-TRUE · B · inspect.js:145,176 `Edits.sendOps(ops, { …, expect: false })` for world fields · _`client/lib/edit/inspect.js:142`: commitEdit sends expect:false for @world fields; whether world edits should carry expect is an open behavi…_
- **G3-032** STILL-TRUE · A · paint.js:86 "a single option wider than `avail` gets a line of its own and overruns it" · _`client/lib/edit/paint.js:87`: enumLines puts an option wider than avail alone on a line where it overruns; wrapping or truncating the label…_
- **G3-033** STILL-TRUE · B · panels.js:726 `} else {   // a schema without sections …: the channels lane, then the groups` still present · _`client/lib/edit/panels.js:726-751`: The "schema without sections" lane is nearly dead (paints an empty Channels group); remove with dependa…_
- **G3-034** STILL-TRUE · A · widgets.js:176 tree disclosure `w: Math.max(28, 16)`; :182 checkbox `w: s + 8` (< minHit 34) · _`client/lib/edit/widgets.js:177`: Tree disclosure (28 px) and the checkbox (32 px) hit targets are narrower than minHit 34; widening them is…_
- **G3-035** STILL-TRUE · B · framebudget.js:13-14 "a GPU waiter still needs the frame's one gpu unit free, so another GPU asker taking it first every frame can hold it back." · _`client/lib/framebudget.js ask()`: GPU waiter can starve; start: let an aged GPU waiter take the unit if starvation is seen._
- **G3-036** STILL-TRUE · B · governor.js:57 "The emergency <26 fps pixels lever still sheds below a pinned base"; videopanel.js:141 implies only auto steps down · _`client/lib/governor.js (pixels rung); videopanel.js:141`: Governor's pixels rung sheds under a pinned render scale (player-visible). Start:…_
- **G3-037** STILL-TRUE · B · models.js:833 entDist uses `foldWorldPos(ent, _v)` (origin), not bounds; lod_policy.js:7-9 · _`client/lib/lod_policy.js chooseTier`: LOD distance measured to origin so a long model's far end can be reduced within reach; start: use dis…_
- **G3-038** STILL-TRUE · B · interpdelay.js:9-10 "110 rides out a late packet, not a dropped one (that needs 133 ms…)" `INTERP_MS = 110` · _`client/lib/player/interpdelay.js:9`: The 110 ms floor rides out a late packet but not a dropped 15 Hz sample (needs 133 ms), so the body ho…_
- **G3-039** FIXED-ON-MAIN · - · 9df48a744 (via #338): localbody.js:87 `myState.pos.y = floorUnderLyingBody(me);` · _`client/lib/player/localbody.js:80`: getUp sets myState.pos.y = 0, so a body resting on a raised surface stands up at ground level; keeping …_
- **G3-040** STILL-TRUE · B · ammodoll.js:557 head mask built from G_STATIC + other bits; G_FINGER bodies collide G_STATIC only (:572, :772); hair group not re-read in depth · _`client/lib/ragdoll/ammodoll.js about line 557 (head mask); ammodoll-dressing.js`: Hair misses the skull (head mask lacks G_FINGER). Decide:…_
- **G3-041** STILL-TRUE · B · ammodoll.js:855-858 totalMass loops MASS_FRAC with n=1 for torso/head (trunk double count per row; MASS_FRAC keys not re-checked) · _`client/lib/ragdoll/ammodoll.js:854-858`: totalMass counts the trunk ~1.93x (torso plus its three parts); PIN_CLAMP_X/GRAB_CLAMP_X were tune…_
- **G3-042** STILL-TRUE · B · ragdoll.js:507-514 `this._pin(dt);` before the loop; iterations end with `_terrain(); _limits();` no re-pin · _`client/lib/ragdoll/ragdoll.js:505-512`: Nothing re-pins after the iterations, so _terrain() (:580) can lift a pinned joint off its nail for…_
- **G3-043** STILL-TRUE · B · bodygate.js:23-27 timeout resolves 'timeout' without setting released · _`client/lib/render/bodygate.js:23-27 awaitBodyGate`: awaitBodyGate's 12 s timeout never sets released, so every later world load waits its o…_
- **G3-044** STILL-TRUE · B · net_capture.js:20-21 "one still queued (residencyDebug's `waiting` …) isn't counted, so it doesn't hold a capture" · _`client/lib/render/net_capture.js:21 (main.js setSnapReadiness)`: capture readiness ignores waiting models; count residencyDebug().waiting n…_
- **G3-045** STILL-TRUE · B · stt.js:77 `if (!wanted||!micIsLive()||!keyAllows()) continue;` no micstate gate check · _`client/lib/stt.js onresult`: Speech-to-text hears audio below the mic gate marker; start: skip a final while micstate's gate is closed (beh…_
- **G3-046** STILL-TRUE · B · ttsrow.js:240 picker `'Piper voice (.onnx + .onnx.json)'`; voiceengines.js:4-5 says so · _`client/lib/ttsrow.js:235-238; voiceengines.js:4-5`: A single-file TTS engine can't be imported by the UI (picker asks for Piper's .onnx pai…_
- **G3-047** FIXED-IN-FLIGHT · - · hep/actionbar-one-stand 1ee180fd2 · _✅ fixed on hep/actionbar-one-stand @1ee180fd2 (11-22) — `client/lib/ui/actionbar.js:16-17`: Actionbar emits bus event and calls controller: …_
- **G3-048** STILL-TRUE · A · rolespanels.js:221 `!confirm(…Close the door?)`; ui-menu.js:240 `!confirm(\`Log out of …\`)` · _`client/lib/ui/rolespanels.js:221, client/lib/ui/ui-menu.js:239`: Native confirm() used in panels that also open as headset quads, where it …_
- **G3-049** STILL-TRUE · A · tools/world.ts:263 rollback `WORLDS_DIR=… bun tools/world.ts rollback ${name}` (cwd-relative), shown by upgradeview.js:92 · _`client/lib/ui/upgradeview.js`: rollback command string is cwd-relative (bun tools/world.ts); stronger fix is an absolute path in the CLI's …_
- **G3-050** STILL-TRUE · B · vegetation/vegetation.js:69 `function hydrateFloraDefs(reg)` not exported · _`client/lib/vegetation.js:41, :64`: hydrateFloraDefs now module-private; a standalone host must serve /defs. PR body now lists it; open opti…_
- **G3-051** STILL-TRUE · B · xr/xr.js:1156-1158 WebGPU backend → "asking before the reload onto WebGL" · _`client/lib/xr.js visorEnter; videopanel.js:124`: visorEnter always reloads on WebGPU despite WebGPU-XR backend choice. Start: when WEBGPU_X…_
- **G3-052** STILL-TRUE · A · vrmic.js:61-62 preVrStep reads permission state only, no micOn() check (vrmic_policy.js:19-25) · _`client/lib/xr/vrmic.js`: VR mic permission card shows even when the desktop mic is already live; skip the card when micOn()._
- **G3-053** STILL-TRUE · B · xrbody.js:47 `xrLookPitch = () => dbg.look?.[0] ?? 0;` dbg (:44) never gets `look` · _`client/lib/xr/xrbody.js:47`: xrLookPitch always 0 because dbg.look is never set; decide whether VR wire pitch should be look.x (check sign …_
- **G3-054** STILL-TRUE · B · xrvignette.js:1 "smooth-turn on the stick (snap: no)"; :28 uses turnMagnitude() only · _`client/lib/xr/xrvignette.js`: comfort vignette only reacts to smooth turn (turnMag), not snap turn; making snap close the vignette is a des…_
- **G3-055** STILL-TRUE · B · main.js:551 `registerSystem('send-pose' …)` before :553 `registerSystem('xr' …)`; :500 comment names it · _`client/main.js:490`: The xr frame task runs after send-pose and can rewrite myState.pos, so one myState writer runs after the pose is sent;…_
- **G3-056** STILL-TRUE · D · _help.json:110 "/push name shoves and /punt name boots harder; their client always decides what actually happens to their body." (authority decides) · _`defs/ui/_help.json`: Says of /push and /punt "their client always decides what actually happens to their body"; client-check A1 asserts the…_
- **G3-057** STILL-TRUE · B · deploy-vps.sh:19-26 refuses on a missing EnvironmentFile before the reset; untested against systemd · _`deploy/deploy-vps.sh, deploy/eido-chatbridge.service`: Operator migration needs owner yes: first deploy requires /etc/eidoverse/eido-chatbr…_
- **G3-058** STILL-TRUE · B · 00bc84fea (in #333) deleted tracked assets/opt/props/ball.glb → test/fixtures/props/ball.glb; a deploy reset removes the operator's tracked copy · _`deploy/deploy-vps.sh:6-8; test/fixtures/props/ball.glb`: ball.glb moved out of assets/opt/props, so the deploy reset deletes the operator's…_
- **G3-059** STILL-TRUE · A · deploy-vps.sh:64 optional added only if `is-active`; :84 try-restart; a unit that died last run is skipped next run and deploy reports success · _`deploy/deploy-vps.sh:62-87`: Retry forgets an optional unit that died in the restart; next run try-restart skips it and reports success. St…_
- **G3-060** STILL-TRUE · D · WRONG in part: index.html:1943,2055 hard-coded `.edit-tool.on`/`.edit-vbtn.on` are overridden by later token rules :2098,:2105 (var(--e-press), since a2ce5cd78 09-30); MODDING-UI.md:13-14 still says they hard-code · _`docs/guide/MODDING-UI.md:10-15 (client/index.html:1992, :2104)`: Editor chrome colours (.edit-tool.on, .edit-vbtn.on) are hard-coded, not t…_
- **G3-061** STILL-TRUE · B · net-server.ts:46 `process.env.MCPL_TOKENS`; auth.ts:108 `process.env.AGENT_TOKENS_PATH`; template:18-19 "point both at the same file" · _`eidoverse-mcpl.service.template:19; AGENT_TOKENS_PATH / MCPL_TOKENS`: two env names for the same tokens file; collapse to one env name._
- **G3-062** STILL-TRUE · B · routes.ts:703 /access returns `{world, exists, you, why}` never `found`; net-server.ts:301-303 founding branch unreachable · _`mcpl founding lane / server/routes.ts:682`: Founding lane is dead: /access (routes.ts:682) never returns found, so founding branches/logs a…_
- **G3-063** STILL-TRUE · A · agent-flight.ts:566 `heading ${((f.yaw * 180 / Math.PI + 360) % 360)…}deg` raw integrator yaw · _`mcpl/agent-flight.ts:566`: flightStatus prints raw integrator yaw (north reads 270deg) though body_state promises heading; print worldYaw a…_
- **G3-064** STILL-TRUE · A · agent.ts:1123 non-live applyView diffs against emptyView(), so ids gone while away never reach dropSupport; agent-ground supportIds keeps their boxes (agent-ground.ts:295) · _`mcpl/agent-ground.ts (snapshot handling, main agent.ts:1185)`: Rejoin keeps supports for entities deleted while disconnected; old collider …_
- **G3-065** GONE · - · agent-ground.ts:377-381 now: "a read that threw, timed out or met a 5xx … isn't kept … (a 4xx is kept as no geometry)"; 4xx caching is deliberate. Row is pre-r2; nothing left · _`mcpl/agent-ground.ts:366`: non-ok world reads are cached (thrown/timed-out ones aren't); r2 later made 5xx reject._
- **G3-066** STILL-TRUE · B · agent-reach.ts:309 `.catch(() => { for (const entry of this.a.reaches.values()) delete entry.reached; })` — one failed read drops every joined reach · _`mcpl/agent-reach.ts:306`: Joined reach deletes reached on any non-ok result or failed reading (unjoined holds); one transient read error (.…_
- **G3-067** STILL-TRUE · A · agent-reach.ts:68-69 comment: "Unlike the relay's, the capsule is not turned by `q`"; pointClass on (pt-at)/sc only · _`mcpl/agent-reach.ts:69`: Agent holder capsule classifier uses upright capsules, ignoring body q. Start: inverse-rotate the point by person.…_
- **G3-068** STILL-TRUE · B · agent.ts:594 `setTimeout(… "the world didn't answer the join within 8 seconds"), 8000)` while WORLD_READ_MS=10_000 (agent-result.ts:37) and the comment says join-time reads are cut by it · _`mcpl/agent-result.ts:35-36 (connect 8 s deadline)`: Reads made during the join (e.g. a 9 s terrain read) are cut by connect()'s 8 s deadlin…_
- **G3-069** STILL-TRUE · B · agent.ts:778 after `await this.applyView(…)` only `if (this.closed)` is checked, then `this.joined = true` · _`mcpl/agent.ts (join after applyView)`: After applyView the join re-checks only this.closed, so a drop during applyView still marks joined; …_
- **G3-070** STILL-TRUE · A · mcpl/agent*.ts have no 'warned' case; server sends {type:"warned",by,reason} (requestwire.ts:190); people.js:240 shows it to browsers only · _`mcpl/agent.ts onmessage ('warned')`: Agent ignores the server's 'warned' message, so people.js's 'notice they must dismiss' is false for ag…_
- **G3-071** STILL-TRUE · B · agent.ts:637-639 on 4002 `this.close(); return;` — only the body closes; net-server session keeps serving and can joinWorld again · _`mcpl/agent.ts:635-637 (MCP session after a body close)`: 4002 closes the body but not the owning session: old MCPL host can travel and join…_
- **G3-072** STILL-TRUE · A · body-state.ts:142-144 rootPoint uses `Math.cos(pose.yaw)` only; ignores pose.q · _`mcpl/body-state.ts:138-147 rootPoint`: rootPoint uses yaw only (ignores pose q), and its comment claims it matches reachnet's localToWorld;…_
- **G3-073** STILL-TRUE · B · effective.ts:89 "A mounted entity's own root motion is inert, as in the renderer (client/lib/motion.js)" — comment says renderer agrees, row says renderer now moves it in parent frame · _`mcpl/effective.ts:89 vs shared motion.js:133-135`: Agent perception treats a mounted entity's own motion as inert; renderer now moves it in…_
- **G3-074** STILL-TRUE · B · net-server.ts:353-370 COMMIT: no ended flag; `old.close(); this.agent = next;` with no re-check after await connect · _`mcpl/net-server.ts:530 (joinWorld)`: Race: an old session's travel commits after a takeover closed it. Start: Session ended flag set in clo…_
- **G3-075** STILL-TRUE · B · net-server.ts:814-815 `this.agent.say(cutSpeech(text)); return { delivered: true };` — no await of the authority's answer · _`mcpl/net-server.ts:813-814 handlePublish`: channels/publish returns delivered:true without the authority's answer; cmfix showed a say never…_
- **G3-076** STILL-TRUE · B · server/routes.ts has no 301/redirect for moved /lib/*.js (only the /auth redirect, :336) · _`routes.ts:1123 (moved /lib/*.js URLs)`: Reorg moved served /lib/*.js URLs; saved mods importing by URL break, no redirect. PR body now disc…_
- **G3-077** STILL-TRUE · B · shared/editschema.js:1065 pathPoints seeds from `ent.pos` (logged pose), not the visible pose of a moving thing; lane b called it on purpose · _`seed pose (Add seed)`: Seed reads logged pose, not visible pose of a moving thing: design question._
- **G3-078** STILL-TRUE · B · auth.ts:117-122 `if (live) {…}` — tokens.json removed → stamp 0 → names = new Set(); only a parse error keeps names (:145) · _`server/auth.ts tokens.json reload`: Removed tokens.json frees every reserved name; decide whether a missing registry after a good load keep…_
- **G3-079** STILL-TRUE · A · buildcheck.ts:256 "a body needs more than ${r2(2 * BODY_R)}m clear" (0.4) while buildcheck-route-test.ts:30,62 says a 0.3 m door gets through and 0.4 m fits · _`server/buildcheck.ts:256 (test/mcpl/buildcheck-route-test.ts:79)`: Message says a body needs more than 0.4 m clear (2*BODY_R) while the rou…_
- **G3-080** STILL-TRUE · B · geometry.ts:108-111 "a node in ANY scene counts (three.js renders only the default one)"; loops listScenes() · _`server/geometry.ts:109-112 summarizeGlb`: summarizeGlb counts nodes from every scene, though three.js renders only the default; rec: restri…_
- **G3-081** STILL-TRUE · B · messages.ts:182 `if (!tc) return;  // dragging the departed: silently moot` · _`server/messages.ts bodydrag`: Bodydrag to an absent actor is silently dropped, not refused; refusing is a protocol change, post-PR if wante…_
- **G3-082** STILL-TRUE · B · worldlog.ts:436 FOUND_NAME `/^[a-z0-9][a-z0-9-]{2,31}$/`; oldworlds.ts:43 and tools/world.ts:47 copy `/^[a-z0-9][a-z0-9_-]{0,63}$/i`; limits.ts:15 WORLD_NAME_RE `[a-z0-9_-]{1,64}` · _`server/oldworlds.ts:43, tools/world.ts:47, server/limits.ts:15`: World-name grammars differ (FOUND_NAME and the letter-first CLI NAME are s…_
- **G3-083** STILL-TRUE · B · requestwire.ts:57 "every authority request … not world-fork/world-reset" is metered · _`server/requestwire.ts`: busy meter does not charge world-fork/world-reset (own unmetered owner-only messages); whether to charge fork is a …_
- **G3-084** STILL-TRUE · B · requestwire.ts:242-251 world-fork: owner check only, then worldlog.ts:525 `fs.cpSync(blobs…)` synchronously; no rate/busy · _`server/requestwire.ts:159, :248 (world-fork)`: Fork limits removed: repeated world-fork copies all blobs synchronously and can fill the dis…_
- **G3-085** STILL-TRUE · A · seats.ts:126 `try { renameSync(tomb, this.lockFile); }` — put-back rename can clobber a newer lock on POSIX · _`server/seats.ts:156-190`: The seat-store put-back rename isn't atomic and can replace a newer lock on POSIX. Use a put-back that refuses to…_
- **G3-086** STILL-TRUE · B · tick.ts:16 "Registration order is execution order … fast fanouts (frames) first" vs server.ts:1005 stage-frames registered last · _`server/server.ts:984`: registerSystem doc says fast fanouts (frames) first, but stage-frames is registered last; moving it changes per-beat…_
- **G3-087** FIXED-ON-MAIN · - · 9536e4261: window is the uploader's, UPLOADS_PER_MINUTE = 30 (upload.ts:27); "image and audio upload tests no longer rest a minute". Still a constant, not an operator setting · _`server/upload.ts:429 4/min rail`: Hard-coded 4/min upload rate costs audio-upload/image-upload two 61 s rests (also bit auth-test); make it…_
- **G3-088** STILL-TRUE · A · upload.ts:475 and :513 `if (!existsSync(join(OPT_DIR, irel))) writeFileSync(join(OPT_DIR, irel), body);` (and :596 `if (fresh) writeFileSync`) — not tmp+rename · _`server/upload.ts:564/609/699`: `if (!existsSync) writeFileSync` race; write through a verify-then-rename path._
- **G3-089** STILL-TRUE · B · worldlog.ts:472 `try { syncDir(WORLDS_DIR); } catch (e) { console.warn(… "founded, but … wasn't synced") }` — logged, not refused · _`server/worldlog.ts:472, :602 (txn-check.ts:275-277)`: A names sync that throws before the answer is logged, not refused. Whether a failed s…_
- **G3-090** STILL-TRUE · B · services/captionbot/world.ts:10-12 comment: refusal "read as the receipt: right for a duplicate, wrong for a lower n that never landed" · _`services/captionbot/world.ts`: door refuses any n at or below high-water mark, so captionbot reads a refusal as receipt for a lower n that …_
- **G3-091** STILL-TRUE · A · voicebot/index.ts:141 and chatbridge/index.ts:179-182 onclose always redial in 1.5 s; no handling of hello `refused` (captionbot does: world.ts:149) · _`services/chatbridge, services/voicebot`: the chat bridge and voice bot don't handle hello `refused` and keep redialing; handle it and stop._
- **G3-092** STILL-TRUE · B · editschema.js:886-889 "keyless = the light-verb light … if (inst.key == null OR compLight(ent))" still there · _`shared/editschema.js:810-816`: Light card keyless branch probably dead since light-verb lights went (10-06); confirm the importer can't pro…_
- **G3-093** STILL-TRUE · B · flight.js:445 "bounds runs after the pilot's move, before glide's, so a pilot's climb reaches the margin a step sooner" — documented · _`shared/flight.js`: stepPilot runs bounds after the pilot's move, before glide's; swapping the order would change flight._
- **G3-094** STILL-TRUE · B · flight.js:78 `refillPerchPerSec: 2, // … SPEC ONLY, no runtime`; flight-test.ts:230 still asserts it · _`shared/flight.js:78`: stamina.refillPerchPerSec is in DEFAULT_CONFIG with no runtime consumer, so makeConfig accepts a key that does nothin…_
- **G3-095** STILL-TRUE · A · material.js:31 clips description always; picture.js:59 refuses on write (`&& !clip`) and clips only on read · _`shared/material.js:32 normalizeMaterial`: material alt text still clips while picture/sound refuse; same clip-vs-refuse question as #175 (r…_
- **G3-096** STILL-TRUE · B · bodyconsent.js:148 `C.pointClass(b.at, a.at)` unscaled; reachgate.ts:81 scales by pose scale · _`shared/protocol/authority/bodyconsent.js pointClass`: Authority reach classifies a point against an unscaled capsule while the relay divide…_
- **G3-097** STILL-TRUE · B · checks.js:408 `if (h.kind !== "set" && h.kind !== "toggle") return;` — impulse handler unchecked at write · _`shared/protocol/authority/checks.js:377-380 effectCheck`: impulse handler unchecked at write (effectCheck returns early for anything but se…_
- **G3-098** STILL-TRUE · B · manipulate.js:136 cap kind "system"; gate.js:140 exempts ["rest","system"] from locks; comment :130 says "Refused (a lock…) means it stays" · _`shared/protocol/authority/manipulate.js:129-132 returnPlan`: Timed return (returnDue) admits as cap.kind system, which is lock-exempt, so a…_
- **G3-099** STILL-TRUE · B · moderation.js:57 "up to 3650 days, for anyone who may ban (no lower cap below owner)" · _`shared/protocol/authority/moderation.js`: A moderator can ban as long as an owner (<=3650 d or until lifted). Start: cap ban.days by rank._
- **G3-100** STILL-TRUE · B · verbs.js:129-130 "throughLock and expect go on the batch itself, so a child carrying one is refused as an unknown arg" · _`shared/protocol/authority/verbs.js:130`: buildBatch refuses children carrying throughLock/expect as unknown args; whether children should a…_
- **G3-101** STILL-TRUE · D · features.js:4 regex max 32+1+48+1+4=86 vs MAX_FEATURE_ID_LEN = 88 (:7); simlayer.js:87 n<33 vs :335 n++<32 · _`shared/protocol/features.js:4,7; shared/protocol/simlayer.js`: Loose bounds: FEATURE_ID matches at most 86 chars vs MAX 88, parent-chain ca…_
- **G3-102** STILL-TRUE · B · features.js:50 malformed → `unsupported: null, malformed`; fold.js:308-309 logs malformed but only `unsupported` returns no-world · _`shared/protocol/features.js:42,49 with fold.js:307-309`: A malformed requiresAdd ends the feature walk and the fold reports ok, not unsuppo…_
- **G3-103** STILL-TRUE · B · sockbody.js:147 `u.socket === mount.to` — socket ids only · _`shared/sockbody.js:150`: vacatedFromMine compares socket ids only, so a stale vacated for a seat I have retaken still matches; telling them…_
- **G3-104** STILL-TRUE · A · structure.js:658-660 openingsOf matches `mine.has(aK) ? … : mine.has(bK)` on edge cells only; no nodeOnSide / axis>=2 handling · _`shared/structure.js:678 openingsOf`: openingsOf mishandles half-cells: a door between a cut cell and a whole one shows from the whole side …_
- **G3-105** STILL-TRUE · B · PROTOCOL.md:509 "`reservedShape` is not in the pin yet (componentspec.js pinOf)" · _`spec/PROTOCOL.md:494-500 pinOf`: reservedShape not in pin; add to pinOf (every pin changes, needs re-pin)._
- **G3-106** GONE · - · #333 merged with the C-9 re-pin; only a record note on a merged PR remains (belongs with PR-text rows) · _`spec/registry-pin.json (C-9 re-pin)`: C-9 re-pin wrote a REGISTRY-CHANGELOG line and refolds every state cache once; disclose in the PR bod…_
- **G3-107** STILL-TRUE · C · structure-oracle.ts:18-19 "A leg running along a wall's line is not counted as crossing it." · _`test/.../structure-oracle.ts:9`: structure oracle doesn't count a collinear overlap along a wall as a crossing._
- **G3-108** STILL-TRUE · B · forecast-test.ts:371 "#65 B1: fallback anchors on the PARKING moment, not the re-issue ts" checks hoursAt(typo,T1)≈6.8 · _`test/client/forecast-test.ts:370, client forecast.js:246`: "#65 B1: fallback anchors on the PARKING moment" passes by coincidence (T2-T1 is…_
- **G3-109** STILL-TRUE · C · tts-fault-test.ts:223-224 `avail ? true : !claimsLive` and the regex live-or-ready on word boundaries (misses modelready) · _`test/client/tts-fault-test.ts:208-214`: "panel does not claim ready while provider unavailable" cannot fail (avail ? true arm; \bready\b mi…_
- **G3-110** STILL-TRUE · C · probe :164 expects `.pc-btns` display none in VR; index.html:2495-2496 now shows .pc-btns in XR and hides only mention — test is stale (probe ungated, ungated.json:64) · _`test/client/xr-plate-card-probe.mjs (VR card .msg)`: xr-plate-card "no message button in VR" is red (btns: flex) once the dead setup was fi…_
- **G3-111** STILL-TRUE · B · physconst-test.ts:84 label now only claims a JSON round trip; whether the occupant's logged p is rounded to 3 dp is still unsettled (needs a run) · _`test/shared/physconst-test.ts:83 (A3)`: The occupant's logged p isn't rounded to 3 dp (1.7000000000000002), contrary to main's label; the r…_
- **G3-112** STILL-TRUE · B · translate-v1.js:890 `if (c.lock === true) c.lock = { rank: "builder" }` while componentspec.js:62 lock is type "bool"; lockedC reads truthy and strength comes from the setter, so `rank` is ignored. Matters: imported locks don't match the registry · _`test/shared/shape-attach-test.ts TR1 :152-159 / translate-v1.js:888`: TR1 expects translator lock {rank:'builder'} while registry and door …_
- **G3-113** STILL-TRUE · B · skystamp-test.ts:4-5 "That is the sky's last writer, not necessarily the forecast's author; an agent that joined from a snapshot has no stamp yet ("?")" · _`test/shared/skystamp-test.ts`: skyStamp is last live writer not forecast author and snapshot joiners get '?'; seed skyStamp from the snapsh…_
- **G3-114** STILL-TRUE · B · moved: server/worldlog.ts:520 `if (fs.existsSync(dest))` folds case only on macOS/Windows; world.ts:212-213 documents Linux "Commons and commons are two names" · _`tools world.ts forkWorld:211-213`: forkWorld case-folded uniqueness only on macOS/Windows; start: compare lowercased readdirSync(WORLDS_DIR…_
- **G3-115** STILL-TRUE · B · import-tripo-avatar.ts:164,170 "every bone here is required" · _`tools/assets/import-tripo-avatar.ts:169, :189`: every mapped bone is required; making the eyes optional was left (behaviour)._
- **G3-116** STILL-TRUE · B · moved to services/captionbot/captioner.ts:1-3 "the onset window's frames went by before the session opened … its audio doesn't" · _`tools/captionbot/captioner.ts`: Recognizer misses segment start; start: buffer last onsetMs of frames and send when a session opens, if fir…_
- **G3-117** STILL-TRUE · B · translate-v1.js:386-396 climbPartsOf reads only d.routes; other traversal fields reach no output (unmappedOf :587 lists routes only) · _`tools/import-v1/translate-v1.js (climbPartsOf/unmappedOf)`: Top-level traversal fields other than routes are dropped silently. Start: carry…_
- **G3-118** STILL-TRUE · B · translate-v1.js:528 `if (w && ok(w.center) && ok(w.size))` — no waterOfOld defaults · _`tools/import-v1/translate-v1.js:525 stageBoundsOf`: stageBoundsOf grows only for water with explicit center+size, ignoring waterOfOld defau…_
- **G3-119** STILL-TRUE · B · translate-v1.js:59 `if (lk in c) continue; // … leave the component whole` · _`tools/import-v1/translate-v1.js:56`: splitUnknown leaves the unknown key on the closed component when imported:<component> is already taken…_
- **G3-120** STILL-TRUE · B · translate-v1.js:831 `[...x].slice(0, r.maxLen)` code points; TRANSLATOR still @51 (:131) · _`tools/import-v1/translate-v1.js:828`: v1 translator cuts text by code points not graphemes; one-line graphemeList, but needs TRANSLATOR @51…_
- **G3-121** STILL-TRUE · B · import-v1/world.ts:390-392 only `back.status !== "ok"` OR malformed.length; no fold==translator final compare · _`tools/import-v1/world.ts`: import-v1 checks a clean readback, not fold == translator final state. Start: compare canonical fold(back) with …_
- **G3-122** STILL-TRUE · B · migrate-identities.ts:71-76 rewrites actor/author/sponsor/change keys; request args untouched · _`tools/migrate-identities.ts:70-75`: Identity migration rewrites change keys and actor/author/sponsor but not a request's own args (e.g. arg…_
- **G3-123** STILL-TRUE · A · mv-module.ts:31 SPEC `(['"])(\.\.?\/[^'"\n]*)\2` — no backticks (row's ":110 ${ guard" isn't there; minor) · _`tools/mv-module.ts:22`: --check matches only quoted specifiers (SPEC), so template-literal imports are never examined; widen SPEC to backti…_
- **G3-124** STILL-TRUE · B · mv-module.ts:87 `s.replace(SPEC, …)` over raw text: a string literal containing import './x.js' is rewritten · _`tools/mv-module.ts:58; hygiene-check.ts:260`: mv-module treats string literals as imports: a moved file's string holding import './foo.js' …_
- **G3-125** STILL-TRUE · C · moved to test/client/roaming-renderer-check.ts:4,28,90 fixed name 'builder-agent' · _`tools/roaming-renderer-check.ts:4`: roaming-renderer token must be enrolled as builder-agent since /snap follows a fixed name; optionally m…_
- **G3-126** STILL-TRUE · B · tools/tend.ts:13 joins `id: "claude"` with no agentToken/agent:true · _`tools/tend.ts`: tend joins as plain 'claude' with no agentToken/agent:true; making it a real agent (AGENT_TOKEN) is a behaviour change._

### 4 test quality

- **G4-001** STILL-TRUE · C · boot-check.mjs:15 "No command runs a viewport matrix now"; boot-check still in ungated.json, not in suites.ts · _`test/client/boot-check.mjs:14-15`: The deleted cutover-receipts.sh was the only runner of boot-check's viewport matrix; boot-check is ungat…_
- **G4-002** STILL-TRUE · C · poseclip-parity-test.ts uses fixture()/postureFixture() only; no EIDOVERSE_DIR row (file untouched since 74501a669) · _`test/mcpl/poseclip-parity-test.ts:10`: The library-backed posture parity check (real VRMs + VRMA clips from EIDOVERSE_DIR) was deleted; par…_
- **G4-003** STILL-TRUE · C · names-check.ts unchanged since 74501a669; P3 row (:287) and --control (:172-185) as written; not run (test lock) · _`test/protocol/names-check.ts --control P3`: names-check --control still reports 1 wrong: P3 is ok at base (WRONG AT BASE); look at why._
- **G4-004** FIXED-ON-MAIN · - · WRONG: vocab-check.ts:134 now compares `docs/${f}` to "docs/history/INCIDENTS.md" (a path to a path); fixed in a9c77afc3, inside #333 itself · _`test/protocol/vocab-check.ts:133`: INCIDENTS filter compares a bare filename to a path, so it never excludes anything._
- **G4-005** FIXED-ON-MAIN · - · tests-q1#238 = drive-check --tree pre-reorg translator path; drive-check.ts:317-318 falls back to tools/protocol/import-v1 (32d2dbf9a, inside #333) · _`? (pre-reorg base needed)`: Proposed test fix needs a pre-reorg base checkout to show; not run._
- **G4-006** STILL-TRUE · C · attack-check.ts H1a :39, H1c :50, H1g :77, H1h3 :95 still run the PROTOCOL_LAB control arm; no authority-check reduction · _`attack-check.ts H1a/H1c/H1g/H1h3`: Reduce to authority-check P6/P12/P31/P44 when PROTOCOL_LAB is unset._
- **G4-007** STILL-TRUE · C · no test references sfu-media-dead/sfu-media-live (only voicesfu.js, voicesfubridge.js); voicesfu-devtrack covers device stop, not recovery · _`client/lib/audio/voicesfu*.js`: voicesfu/voicesfubridge media-recovery (sfu-media-dead to fresh cred, cap 3, reset on sfu-media-live) and s…_
- **G4-008** STILL-TRUE · C · sky-lifecycle-test.mjs:6 "only its NEIGHBOURS are fakes: ... sky_baked.js (dome hold/park/attach)"; sky-degrade-test also mocks sky_baked (:61) · _`client/lib/sky/sky_baked.js (sky-xr-livehold deleted)`: Real holdLiveDomes/releaseLiveDomes/detachBakedDome restore has no test (sky-lifecy…_
- **G4-009** STILL-TRUE · C · sky_interim.js:39 `bus.emit('sky-interim', true)` / :54 false; both gated sky suites mock.module sky_interim.js; sky-interim-probe ungated · _`client/lib/sky/sky_interim.js:39, :54`: Real sky_interim show/hide event is gated nowhere (sky-busy-probe deleted; interim probe ungated, r…_
- **G4-010** STILL-TRUE · B · SPLIT rule now exists (vocab-check.ts:137) for .md only; ROADMAP:15 allowlisted via PERSON_OK; defs/ui/_help.json:4 still "A shared place for people and AIs" and is unscanned · _`defs/ui/_help.json:4, docs/design/ROADMAP.md:15`: Proposed vocab rows would go red on existing text people and AIs / humans and AIs; owner'…_
- **G4-011** STILL-TRUE · C · emenu-probe, nameplate-card-probe, sound-probe all still in ungated.json; files untouched since 74501a669; red rows not re-run · _`emenu-probe 6/48, nameplate-card-probe 3/43 (phone tap), sound-probe row B`: Ungated browser probes red on specific rows at head (sound-pro…_
- **G4-012** STILL-TRUE · C · shiplist-probe.ts:1209 FC1b "on opposite sides (which is which isn't checked)" · _`FC1b check`: FC1b doesn't tell hand sides apart; start: require leftHand.side's sign for the body's left._
- **G4-013** GONE · - · WRONG at writing: trim H6 (befa6ecbc, in #333) merged flight-headless into flight-test and dropped the rows that "tested a copy of skeletonFor"; flight-test.ts has no skeleton graft copy · _`flight-headless rows, now in test/client/flight-test.ts (was test/shared/flight-headless-test.ts:31)`: The leaf-force stand-in copies mcpl/…_
- **G4-014** STILL-TRUE · C · flora-test.ts:93-108 corn and sunflower blocks still separate near-identical checks · _`flora-test.ts :92-99 vs :104-108`: Corn and sunflower blocks differ by one number (and corn's peel row); a two-row table._
- **G4-015** STILL-TRUE · C · hostile-check.ts R120 :181, R173 :186, R228 :192, R228b :198, R194 :207 still inside the fold-proof suite · _`hostile-check.ts R120/R173/R194/R228/R228b :170-205`: Direct unit calls inside the fold-proof suite; move them (R228b only cover of a malfo…_
- **G4-016** STILL-TRUE · C · htmlmesh-wrap, panel-teardown, sky-prebuild, xr-render-errors probes, xrpanels-contract, contact-mutation tests all still exist and in ungated.json · _`htmlmesh-wrap, panel-teardown (285 s), sky-prebuild, xr-render-errors, xrpanels-contract, contact-mutation`: Ungated files whose ungated.js…_
- **G4-017** STILL-TRUE · C · ktx2-resize, ktx2-transfer, vrm-ktx2-mark still listed in ungated.json · _`ktx2-resize-test, ktx2-transfer-test, vrm-ktx2-mark-test`: Test nothing without toktx; keep as host-only checks printing OPTIONAL instead o…_
- **G4-018** STILL-TRUE · C · last-world-test.ts and lite-choice-test.mjs still `new Function` loaders; no shared page-load helper in test/harness/ · _`last-world-test, lite-choice-test, renderer-join-test, name-snowball-test`: Page-load harness (new Function loader, bun -e net.js loader, s…_
- **G4-019** STILL-TRUE · C · tools/assets/rig-load.mjs:17 "[...rigs(), ...libraryRigs()] names it twice"; reach-frame-fixture.ts:11 concatenates both · _`libraryRigs() (reach suites)`: libraryRigs() repeats rigs that assets/opt holds. Start: skip names present in VRM_DIR, then rebaseline the …_
- **G4-020** STILL-TRUE · C · no file in repo uses McplServerConnection since playtest.ts deleted (0bcfdfdf0); it comes from @animalabs/agent-framework (file:../.siblings), so a gated test needs the sibling present · _`mcpl/playtest.ts (deleted)`: McplServerConnection path has no gated test (playtest.ts deleted, main never gated it). Start: gated test driv…_
- **G4-021** STILL-TRUE · C · named-pose-test.ts:255 `new Function("deps", ...)`; grass-quality-test.ts:61, :174 `new Function(...)` · _`named-pose-test.ts :246-262, grass-quality-test.ts :65-71 :184-188`: Brace-match functions out of main.js/flora.js and run via new Function…_
- **G4-022** STILL-TRUE · C · navgrid-test.ts:112/:122 bound on `navStats.probes` count only · _`navgrid test (time bound)`: Navgrid time check replaced by probe count; a costlier probe at the same count isn't caught. Start: weigh probe…_
- **G4-023** STILL-TRUE · C · ungated.json:80-83 object-lod, store-variants, captionbot, captionbot-cli each "N fixed waits ... before it can be a row" · _`object-lod, store-variants, captionbot, captionbot-cli tests`: Four files returned to ungated because hygiene would count their fixed waits…_
- **G4-024** STILL-TRUE · C · party-probe.ts:176 B4a still in the browser probe; 30 sleep( calls · _`party-probe.ts B4a/B4e/S5b/M1`: Pure rows inside the slowest browser probe (347 s, 32 sleeps) to move to unit tests._
- **G4-025** FIXED-ON-MAIN · - · WRONG at writing: tests-q2#491 (surface-test.py T5 human1 can't see arrivals) applied in 584ba243a (in #333): T5 :100 joins t5's legs while human1 watches · _`python lab (aux surface)`: Proposed fix on an unverified python lab surface; not attempted._
- **G4-026** STILL-TRUE · C · r8/r9/r10/r11/scars-check and pretrans-check K7-K26 (:12, :189) still grouped by round · _`r8/r9/r10/r11/scars-check, pretrans-check K7-K26`: Suites grouped by review round not subject; pretrans K7-K26 belong with importer-check; …_
- **G4-027** STILL-TRUE · C · only upload-cap, door-reresolve and clientlog pin 413; no MAX_PROPOSAL_BYTES+1, thumb or perflog over-cap row in test/ · _`server/request-body.ts`: Capped route reads lack over-cap tests (only upload 413 pinned). Start: post MAX_PROPOSAL_BYTES+1 expecting 413, t…_
- **G4-028** STILL-TRUE · C · shiplist-probe.ts F2 :155 still there; ~100 sleep() calls, `await sleep(2500)` at :336, :635, :1010 · _`shiplist-probe.ts F2 :155, sleeps :665 :687`: F2 repeats shiplist-check P1/P1c; 102 literal sleeps (~91 s), the 2.5 s and 2 s ones first._
- **G4-029** STILL-TRUE · C · spec/fixtures/replay/README.md "The instant-fold `digest` is recorded but nothing checks it today." · _`spec/fixtures/replay/README.md`: replay sweep checks simDigest only; the recorded instant-fold digest is never checked; add that check._
- **G4-030** NEEDS-REPRO · C · can't settle by reading; repro: run the cited suite with BLANKET_GLB and EIDOVERSE_DIR set, check the "registers nothing" row asserts the summary fallback · _`test/... (BLANKET_GLB / EIDOVERSE_DIR rows)`: unsure whether "registers nothing" now asserts the summary fallback; run with BLANKET_GLB/EID…_
- **G4-031** STILL-TRUE · C · version-route-test.ts:71 `join(REPO, "client", \`vr-nonce-...txt\`)` writeFileSync into the checkout · _`test/.../version-route-test.ts:71`: Writes an untracked file into the repo's client/ directory during the run._
- **G4-032** STILL-TRUE · C · tts-fault-test.ts:85 "failed load leaves NO engine selected" checks `!synthProvider()?.available?.()` with nothing selected before · _`test/client engines/piper row`: After the engines import fix, "failed load leaves NO engine selected" is still weak (nothing was ever selec…_
- **G4-033** STILL-TRUE · C · files unchanged since 74501a669 (armsolve, xr-entry-effects, skywatch, simmath, hierarchy, door-wording); labels not re-read line by line · _`test/client/armsolve-test, xr-entry-effects-test, skywatch-test, simmath-test, hierarchy-test, door-wording-test`: Duplicate or misnumbered…_
- **G4-034** STILL-TRUE · C · armsolve-test.ts:93 "(hand keeps ≤ 15°)" vs :111 `forearmRoll > 70 && forearmRoll < 100` · _`test/client/armsolve-test.ts:92-93 vs :111`: Comment says hand keeps <= 15 deg (roll 85); assertion allows 70-100. Tighten to ~85±3 if inte…_
- **G4-035** STILL-TRUE · C · audio-upload-test.ts:98-108 proveOwned negative controls still here (file touched since only for the limits change) · _`test/client/audio-upload-test.ts :100-111`: Only rows for probe-harness proveOwned; move them to harness-test.ts._
- **G4-036** STILL-TRUE · C · avatar-perf-probe.mjs still in ungated.json, untouched since 74501a669; not run · _`test/client/avatar-perf-probe.mjs`: 1 FAIL (Bearer header row) then hangs past the 300 s cap._
- **G4-037** STILL-TRUE · C · ragdoll-shots probe gone; new getup-browser-probe (#338) covers the browser's own getUp and reload restore floor, not an agent's fall seen by a browser or a late join · _`test/client/avatar-test.ts:1027 (ragdoll-shots probe deleted)`: Deleting ragdoll-shots-probe lost the agent-to-browser and late-join fall c…_
- **G4-038** STILL-TRUE · C · avatar-test.ts:744-747 copies the __simHair springBoneManager guard instead of calling Avatar · _`test/client/avatar-test.ts:732-750,879-884`: Avatar tests copy fixture logic (springBoneManager guard, swap) instead of calling Avatar. Sta…_
- **G4-039** STILL-TRUE · C · avatar-test.ts:~904 hand copy `w = u * u * (3 - 2 * u)` always smoothsteps · _`test/client/avatar-test.ts:903-907`: Eased crossfade rows run a hand copy of _xfade that always smoothsteps; product uses x.linear ? u : sm…_
- **G4-040** STILL-TRUE · B · backend-choice-test.mjs:19-28 rows for webgl=1 and webgpu=1 alone, none for both · _`test/client/backend-choice-test.mjs:19`: No row covers ?webgl=1 and ?webgpu=1 together; a row needs the intended precedence decided first._
- **G4-041** STILL-TRUE · C · boot-check.mjs:170 if opened is "opened" or "already open" {...}: 'no action bar dock button' / 'click did not open it' fall through silently · _`test/client/boot-check.mjs:168`: When the dock can't open the action bar, the measurement is silently skipped; fail there except on boots w…_
- **G4-042** STILL-TRUE · C · bus-events-test.ts:3 "The dock's move and the lantern's emits aren't driven here." (suites.ts:372 says it covers them: overclaim) · _`test/client/bus-events-test.ts:2-3`: only the keyhint emit is driven; dock and lantern emits stay untested._
- **G4-043** STILL-TRUE · C · camera-world-probe.mjs still in ungated.json, untouched since 74501a669 · _`test/client/camera-world-probe.mjs`: Move residencyDistance rows down into realized-lifecycle-test (stub camera parented to a Group); 149 s…_
- **G4-044** STILL-TRUE · C · capnotice-probe.mjs still ungated, untouched since 74501a669; red state not re-run · _`test/client/capnotice-probe.mjs`: Probe red at head (splash never gone / boot not finished in 120 s); proposed row not applied._
- **G4-045** STILL-TRUE · C · capsule-recovery-test.mjs:52 sets the shipped backoff [400,1600,5000] itself; untouched since 74501a669, no row pins the shape · _`test/client/capsule-recovery-test.mjs`: A backoff-shape mutant survives: the backoff shape was never pinned._
- **G4-046** STILL-TRUE · C · chat-log-test.ts:41 mocks fetch of /version; no browser row types /audio · _`test/client/chat-log-test.ts:284`: #333 deleted the /audio browser probe; test mocks /version. Start: probe row typing /audio + Enter in th…_
- **G4-047** STILL-TRUE · C · chat-log-test.ts:~527 builds the warning line itself: `logChat('*', \`${moderatorHeader?.('garden')}…\`, …, { links: false })` · _`test/client/chat-log-test.ts:523; net.js:930, people.js:240`: Warning test builds its own line (supplies moderatorHeader/links itself), and…_
- **G4-048** STILL-TRUE · C · chat-scrollback-test.ts unchanged since 74501a669; fake-layout blocks not re-read · _`test/client/chat-scrollback-test.ts :156-170, :290-303, :321-333`: Fake-layout block pasted three times; one fakeLayout(el, ...) helper._
- **G4-049** STILL-TRUE · C · chat.js:124 `if (pageCursor !== null && ...)` branch unchanged; test unchanged; mutant not re-run · _`test/client/chat-scrollback-test.ts:406-426 (client chat.js:141 trimLog)`: Mutant pageCursor===null ? false leaves all 94 rows green: dead …_
- **G4-050** STILL-TRUE · C · colour-picker-bench.ts still a gated browser suite (suites.ts:290) · _`test/client/colour-picker-bench.ts (gated browser)`: Move widgets.js DOM rows down to happy-dom, keep one browser row; check widgets.js imp…_
- **G4-051** STILL-TRUE · C · credits-probe.mjs:16 `dead: [...].filter((a) => !a.getAttribute('href'))` only; no fetch of each link · _`test/client/credits-probe.mjs:16`: The page's own links are checked only for a non-empty href. Fetch each same-origin link and require 200.…_
- **G4-052** STILL-TRUE · C · credits-probe.mjs:17 `m.items >= 15 && !m.dead` · _`test/client/credits-probe.mjs:17`: credits-probe only checks >= 15 items and no empty href; a real completeness check needs the expected li…_
- **G4-053** STILL-TRUE · C · flight-test.ts:481 reads only test/fixtures/mythos-wings-rig.json; no sha256 compare against the asset when present · _`test/client/flight-test.ts:482-490`: Only the fixture is read, so a changed mythos-wings VRM isn't seen until regenerated. When the asset i…_
- **G4-054** NEEDS-REPRO · C · the stale "61/0" is no longer in frames-layout-test.ts (comment passes in #333); the 2 red rows under the mutant run need a run: `bun test/client/frames-layout-test.ts` + its mutant · _`test/client/frames-layout-test.ts`: Suite red at head on 2 other rows under the mutant run; its comment's 61/0 is stale._
- **G4-055** STILL-TRUE · C · gputime-probe.mjs still in ungated.json, untouched since 74501a669 · _`test/client/gputime-probe.mjs`: Rows :95-101 repeat gputime-test; probe also hangs past 300 s after native rows._
- **G4-056** STILL-TRUE · C · ground-now-probe.mjs:52 `grow({ clear: true })`; componentspec.js:340 grass fields have no `clear` · _`test/client/ground-now-probe.mjs`: Dead subject: the door refuses @world.grass key 'clear'._
- **G4-057** STILL-TRUE · C · library-badge-probe.mjs still ungated, untouched since 74501a669; not run · _`test/client/library-badge-probe.mjs`: Probe times out at 300 s at head; proposed row not applied._
- **G4-058** STILL-TRUE · C · lite-banner-probe.mjs still ungated, untouched since 74501a669; not run · _`test/client/lite-banner-probe and other ungated probes`: lite-banner-probe fails (__ewLite never set, 30 s) with or without the shim; ungat…_
- **G4-059** STILL-TRUE · C · lite-graph-test.ts:22 static `import ... from` regex only; no lite-boot network probe · _`test/client/lite-graph-test.ts:22`: #333 deleted the lite-weight network probe; static order check can't see dynamic imports or lost chat s…_
- **G4-060** STILL-TRUE · C · locomotion-clip-test.mjs:81 rules/pairs as before; untouched since 74501a669 · _`test/client/locomotion-clip-test.mjs:84`: The test checks per rule and per precedence pair, not every combination; the mantle+lie pair is o…_
- **G4-061** STILL-TRUE · C · mic-hud-probe.mjs still ungated, untouched since 74501a669 · _`test/client/mic-hud-probe.mjs:61-71`: The HUD check is sampled once after ON. Poll after OFF that micPublished and the slash never coexist,…_
- **G4-062** STILL-TRUE · C · mic-ptt-test.mjs:127 `pause(..., 2600)`, :128 `pause('past the 700 ms hang time', 900)`; #349 doesn't change them · _`test/client/mic-ptt-test.mjs (main :124-126)`: Fixed 2600/900 ms sleeps. Wait on a count of speech-machine ticks instead of wall time._
- **G4-063** STILL-TRUE · C · mic-ptt-test.mjs:180 `/checkbox-or-TEXT_INPUT/.test(mt)` (regex alternation) still a source regex · _`test/client/mic-ptt-test.mjs:173`: checkbox half of the regex is satisfied by a comment (mictoggle.js:274); drive a focused checkbox + V (o…_
- **G4-064** STILL-TRUE · C · #349 removes the :175 badge regex row; :180 (V guard) and :182 (audiopanel dimFloor) regex rows remain · _`test/client/mic-ptt-test.mjs:175,180,182`: Three source-regex rows in an "execute, not grep" file; 180 could be executed with the listener …_
- **G4-065** STILL-TRUE · C · name-snowball-test.ts still ungated (ungated.json), untouched since 74501a669 · _`test/client/name-snowball-test.ts`: 160 s; :41-50 asserts its own hand model of sendJoin, :92-96 repeat renderer-join; trim and fold into r…_
- **G4-066** STILL-TRUE · C · namereveal-test.mjs has no keyup or blur · _`test/client/namereveal-test.mjs (client namereveal.js:67-69)`: Nothing drives namereveal.js's keyup or blur listeners; coverage gap._
- **G4-067** STILL-TRUE · C · picture-probe.ts still ungated, untouched since 74501a669 · _`test/client/picture-probe.ts`: Rows print ok then hangs past 300 s._
- **G4-068** STILL-TRUE · C · picture-race-probe.ts still ungated, untouched since 74501a669; proposed row not present · _`test/client/picture-race-probe.ts`: Proposed row not applied: probe died on pg.unroute (cdp-pw unroute later added, r2-a#37); row still to …_
- **G4-069** STILL-TRUE · C · picture-race-probe.ts untouched since 74501a669 (row G same image for both loads, not re-read) · _`test/client/picture-race-probe.ts:198-206`: Row G can't show a stale load is refused: both loads carry the same image. Needs an install cou…_
- **G4-070** STILL-TRUE · C · reachlive-test.ts still in ungated.json (no rig fixture), untouched since 74501a669 · _`test/client/reachlive-test.ts:138,435`: The strict spike/inverted checks are red at last measurement (~66x, 440/1296) and the suite is unga…_
- **G4-071** STILL-TRUE · C · reachlive-test.ts:606 `check('...and it ran on every rig', tested >= 14, ...)` counts reaches · _`test/client/reachlive-test.ts:600`: A second "...and it ran on every rig" row counts reaches, not rigs (same weakness as #481, which was fi…_
- **G4-072** STILL-TRUE · C · roaming-renderer-check.ts still in ungated.json, untouched since 74501a669; not run · _`test/client/roaming-renderer-check.ts`: Exits 1 in 2 s with no output: broken as listed in ungated.json._
- **G4-073** STILL-TRUE · C · moved: say-live-test → test/client/net-send-shape-test.ts (in #333); :53 `within = (p, ms = 50) => Promise.race([p, ... "pending"])` · _`test/client/say-live-test.ts:30`: Offline-say row's 50 ms race returns 'pending' even if offline text is discarded; drive a reconnect and a…_
- **G4-074** STILL-TRUE · C · seatcore-test.ts rows all `body: {anchor}`; none `socketAnchor({anchor:'surface'})`; seatcore.js:138 reads `sock?.anchor ?? sock?.body?.anchor` · _`test/client/seatcore-test.ts:101-114`: Every socketAnchor row uses body:{anchor}; removing sock?.anchor leaves suite green. Add a station-s…_
- **G4-075** STILL-TRUE · C · shadow-toggle-probe deleted; shadow-fade-test.mjs uses shadow-fade-core-stub (stub flags), untouched since 74501a669 · _`test/client/shadow-fade-test.mjs:362`: Deleting shadow-toggle-probe left only stub-flag checks, so a real pipeline rebuild or render error …_
- **G4-076** STILL-TRUE · C · sky-flip-probe.mjs is gone from the tree; no other test reads SKY_FLIP_GPU · _`test/client/sky-flip-probe.mjs`: sky-flip probe coverage (GPU-only, SKY_FLIP_GPU=1: empty measurement, missing phase line, page error) was …_
- **G4-077** STILL-TRUE · C · duplicate of G4-078: sky-interim-probe.mjs:20 clears lines before :21 reload (applied); no reload-only mutant shown red · _`test/client/sky-interim-probe`: lines not cleared before the reload; applied but no reload-only mutant shown red._
- **G4-078** STILL-TRUE · C · sky-interim-probe.mjs untouched since 74501a669; reload half unpinned (not run) · _`test/client/sky-interim-probe.mjs reload`: Reload-only mutants stayed green: the first boot logs neither held-from-birth nor world-settled …_
- **G4-079** STILL-TRUE · C · sky-lifecycle-test.mjs:88 fakes `bandCuts: () => [0, 1]`; real bandCuts rows at :395 inside the same suite · _`test/client/sky-lifecycle-test.mjs :282-299`: bandCuts pure maths inside a suite that fakes it to one band; own sky-bands-test.mjs._
- **G4-080** STILL-TRUE · C · sky-lifecycle-test.mjs:157 `elapse("finishSky's 1 s settle, swaps, bakes", 3000)`, :230 `elapse(..., 300)` · _`test/client/sky-lifecycle-test.mjs:157`: Sky lifecycle uses fixed (scaled) 3000/300 ms sleeps instead of waiting for idle/bake-run (waits c…_
- **G4-081** STILL-TRUE · C · file unchanged since 333; `await Bun.sleep(0); mo.disconnect();` then `n === 0` (:164-165); mutant not run · _`test/client/skypanel-state-test.ts :162-165`: MutationObserver read after Bun.sleep(0) may not drain in happy-dom, so the 0-mutations row m…_
- **G4-082** STILL-TRUE · C · header :10-11 admits "the gesture unlock queue itself is NOT proven here"; B row :110 checks paused===false only · _`test/client/sound-probe.ts`: sound-probe B checks see playback before any gesture so the gesture-unlock queue is unproven; make it a real u…_
- **G4-083** STILL-TRUE · C · :128 comment "body at 2.6 over the deck" vs :130 `p.push(w[0], w[1] + 1.6, w[2])`; seed or comment still disagree · _`test/client/support-test.ts:128-130`: Comment says body at 2.6 over the deck but the seed lifts joints +1.6 (feet under the slab) and row s…_
- **G4-084** STILL-TRUE · C · :116 `on.drawnAt !== null && on.drawnAt >= 1` (only excludes frame 0); probe ungated (ungated.json:52) · _`test/client/syncgate-probe.mjs:115`: `drawnAt >= 1` only excludes frame 0. Record the requesting frame and require drawnAt > it. Not applie…_
- **G4-085** STILL-TRUE · C · LAMP LIFECYCLE / assignDirty rows still in transmission-test.mjs (:199-257) · _`test/client/transmission-test.mjs :208-313`: Avatar lamp lifecycle and assignDirty rows (only cover) belong in lamp-slot-policy-test.mjs; r…_
- **G4-086** STILL-TRUE · C · :172-178 AUTHORED ZERO row "the lamp base uses ?? so an authored zero survives" is a source pin on avatar.js · _`test/client/transmission-test.mjs:188`: The AUTHORED ZERO row is a regex over avatar.js source; execute the zero-intensity lamp lifecycle i…_
- **G4-087** STILL-TRUE · C · :365 comment now admits "it does not rerun any check with it unset, so it doesn't show the suite going red"; control still proves nothing · _`test/client/tts-test.ts:316-325`: The control unsets the synth provider, but speak() still writes 1920 speech frames, so the control shows …_
- **G4-088** STILL-TRUE · C · no ttsrow row renders an empty list then a loading row (ttslist.js:92 guard `loading row vs ... (empty list)` unpinned); :150 only checks empty stays in place · _`test/client/ttsrow-test.mjs`: No row pins the empty-list loading-row case that #851's one-liner fixed in ttslist.js syncSelection; the fix …_
- **G4-089** STILL-TRUE · C · WRONG path (file is test/server/typing-mcpl-test.ts): :213 still calls `name: "walk_to"`; ungated.json:53 says refused at once · _`test/client/typing rows (walk_to)`: Typing long-call rows use removed walk_to; move is too fast for a 15 s call. Start: bigger world (>=100…_
- **G4-090** STILL-TRUE · C · :54-56 `if (!process.env.EIDOVERSE_DIR or !process.env.BLANKET_GLB) ... process.exit(1)`; still ungated (ungated.json:55, reason now names the avatar store) · _`test/client/uneven-support-test.ts`: Ungated suite has 3 pre-existing reds and exits at once without BLANKET_GLB as well as EIDOVERSE_DIR._
- **G4-091** STILL-TRUE · C · :16-19 dead mock kept with comment "Left from when voicesource.js took `report` from core.js"; voicesource.js:7 imports base.js · _`test/client/voicesource-real-test.mjs:26`: The core.js mock is dead (voicesource.js imports report from base.js), so it passes whatever it …_
- **G4-092** GONE · - · ungated.json:57 reason no longer "stale": it now names a concrete CDP red (VR settle 58 s) and 10 fixed waits; row's premise outdated · _`test/client/vrmic-probe.mjs`: Listed red in ungated.json but green 33/33 here; reason stale._
- **G4-093** STILL-TRUE · C · :19 `dq.domQuadShow('debug', true)` opens directly, never via the ring · _`test/client/xr-debug-live-probe.mjs:19-20`: The probe opens the debug quad via domQuadShow directly, never through the ring; a ring-driven …_
- **G4-094** STILL-TRUE · C · both xr-dropdown-probe.mjs and xr-pointer-probe.mjs exist; no merge; xr-pointer red on CDP (ungated.json:65) · _`test/client/xr-dropdown-probe.mjs -> xr-pointer-probe.mjs`: Merge :62/:64 into xr-pointer-probe, pin the pop-not-in-body DOM fact in dropdo…_
- **G4-095** STILL-TRUE · C · mirror :19, panel-drag :10, dropdown :10, lifecycle :27 all `await iwerInit(pg)` with no {cloud:'off'} (harness supports it, probe-harness.mjs:151) · _`test/client/xr-mirror, xr-panel-drag, xr-dropdown, xr-lifecycle probes`: Probes call iwerInit(pg) without cloud:'off' (same sky-guard class…_
- **G4-096** STILL-TRUE · C · xr-pointer :449 and xr-plate-card :277 `conErrs.filter((t) => !/401 or whoami/.test(t))` · _`test/client/xr-pointer-probe.mjs:449`: xr-pointer and xr-plate-card probes drop any console error containing 401, not only the signed-out /…_
- **G4-097** STILL-TRUE · C · :309 `await pg.evaluate(() => { window.__iwerDevice.activeSession?.end(); });` not raced; probe dies earlier on evaluateHandle (ungated.json:66) · _`test/client/xr-quad-colour-probe.mjs (:307)`: The session-end evaluate isn't raced, so a pinned page hangs before the 3-minute poll; race a…_
- **G4-098** STILL-TRUE · C · :59 `const deskErrs = frameErrs.length;` and :100 checks only the delta; header :9 admits zero is meaningful only if desktop had none; no deskErrs===0 row · _`test/client/xr-render-errors-probe.mjs`: per-key rate limit can hide an in-session repeat of a desktop error; also require deskErrs === 0._
- **G4-099** STILL-TRUE · C · :20 `await Promise.all(ring.slots.map((m) => m.material?.map?.ready ?? null));` comment admits nothing waits; then 60 frames · _`test/client/xr-ring-probe.mjs:20-21`: The Promise.all awaits nothing (no map has .ready), so the 60 frames are the only wait. Poll ink ever…_
- **G4-100** FIXED-ON-MAIN · - · already at 74501a669 (file unchanged since): :177 scans a runner's file argument (`for (const a of file.split(" ").slice(1)) ...`); WRONG: row stale when written · _`test/gate/hygiene-check.ts`: optional: also scan a runner row's file argument (bun-test.ts x-test.ts); may expose existing debt._
- **G4-101** STILL-TRUE · C · :182 recursion only `if (d.startsWith("test") ...)`; :185 roots "tools","tools/water","bench","mcpl","test" (subfolders of tools/mcpl unscanned) · _`test/gate/hygiene-check.ts:184-187`: The ungated/hygiene scan recurses only under test/; subfolders of tools/ and mcpl/ aren't scanned. Rec…_
- **G4-102** STILL-TRUE · B · :38 "that list is meant to shrink (review's to hold: nothing here diffs it against the base)"; :271 "a hand-edited raise is review's to catch" · _`test/gate/hygiene-check.ts:38, :271`: shrink-only rules are held by review, not enforced; diff against the base._
- **G4-103** STILL-TRUE · A · run.ts:324 `const env = { ...process.env, ...}` passes WORLD_URL/JOIN_TOKEN; knockdown-test.ts:39 `process.env.WORLD_URL ? null : scratchSequencer` · _`test/gate/run.ts run() env; audio-upload-test, image-upload-test, knockdown-test`: Exported WORLD_URL (+JOIN_TOKEN) passes through the gate…_
- **G4-104** STILL-TRUE · B · :375 `let status = r.code === 0 ? "pass" : ...` ; FAIL lines (:371) never flip a code-0 suite · _`test/gate/run.ts:370-374 (test/harness/stub.ts:19,47)`: The suite verdict comes from the exit code alone; stub.ts sets exitCode in an exit …_
- **G4-105** STILL-TRUE · C · :382 `outSha256: createHash("sha256").update(r.out).digest("hex")` (kept tail only) · _`test/gate/run.ts:382, :423`: Receipt outSha256 hashes only outputKeeper's kept tail, not preserved verdict lines. Start: outSha256 = sha256…_
- **G4-106** STILL-TRUE · C · suite.ts:3-4 documents it: "its case still executes unless the suite skips it with runs(id)" (by design, documented) · _`test/gate/suite.ts:3 --only`: --only filters printing and counting, but a case still executes unless the suite calls runs(id)._
- **G4-107** STILL-TRUE · B · :47 `const none = pass + fail + nas === 0;` all-n/a exits 0 · _`test/gate/suite.ts:47`: done() counts n/a rows as ran, so an all-n/a Windows run exits 0 with nothing checked; needs decision. Start: n/a-o…_
- **G4-108** STILL-TRUE · C · cdp-pw.mjs:183 `evaluateHandle: ... return { jsonValue, dispose }` (no asElement) · _`test/harness/cdp-pw.mjs (evaluateHandle)`: CDP driver's evaluateHandle lacks asElement, so card.asElement() throws (probe ungated). Start: …_
- **G4-109** STILL-TRUE · B · cdp-pw still the launcher; 9 files under test/tools/bench still import playwright (two drivers in tree) · _`test/harness/cdp-pw.mjs, tools/probe-harness.mjs`: Playwright-to-cdp-pw launcher swap reverses R's 11-15 agreement; owner decides. Known ga…_
- **G4-110** STILL-TRUE · C · :81-87 newContext returns only addInitScript/newPage/close; route() exists on pages (:211) only · _`test/harness/cdp-pw.mjs:81`: cdp-pw contexts have no route(), so logo-probe throws (ungated); a context route list applied to each newPage._
- **G4-111** STILL-TRUE · C · :7 `readFileSync(args.path,'utf8')` then `s.split(m.from)` with no \r\n normalisation · _`test/harness/contact-mutation-preload.ts`: Reads without LF normalisation, so a CRLF checkout can miss anchors._
- **G4-112** STILL-TRUE · C · run-client.ts:92 `spawn(process.execPath, [file], ...)` (bun <file>, not bun test) · _`test/harness/run-client.ts:92`: Full mode spawns bun <file>, which does not run bun:test test()/describe blocks (e.g. screenshots-test), so…_
- **G4-113** STILL-TRUE · C · WRONG file detail: rows live in test/labs/surface-test.py (:79-146 T4/T8/T9 send type "rtc"), driven by surface-matrix-owned.ts; no rtc handler in server/ · _`test/labs surface-matrix-owned.ts T4/T8/T9`: rtc vectors dead (server has no rtc handler): 4 reds (three T4, T9) plus vacuous T4/T8 rows. D…_
- **G4-114** STILL-TRUE · C · test/labs/sky.ts, bench/bootbench.ts, overdraw-measure.mjs, sfu-load.ts referenced by nothing (only a comment in bootjank.ts, a history doc); no-world.ts:10 noWorldAsked and probe-harness.mjs:188 exitVR unused · _`test/labs/sky.ts, bench/bootbench.ts, bench/overdraw-measure.mjs, bench/sfu-load.ts`: Orphans that still load, referenced by nothing; unuse…_
- **G4-115** FIXED-ON-MAIN · - · a1697c962 (in #333): :208 tryUntil re-reads until bodyGeneration; residual unguarded `.bodyGeneration.value` at :204/:222. Note: hep/body-state-wait's 57a94b4e1 duplicates this already-merged fix · _`test/mcpl body-state-test.ts:208`: Throws big.bodyGeneration undefined under two mutants before their witness rows run (fragile)._
- **G4-116** STILL-TRUE · C · WRONG path (test/server/navgrid-test.ts): :40 `await sleep(300);` after supportReady · _`test/mcpl navgrid-test.ts:40`: Sleep after supportReady not converted._
- **G4-117** STILL-TRUE · C · :10 "count and y extent, not each vertex" · _`test/mcpl/agent-mesh-collision-test.ts`: mesh-collision check compares index count and y extent only; per-vertex comparison is a bigger tes…_
- **G4-118** STILL-TRUE · C · :19 witness "every contact (27) scales about the body root"; still ungated (ungated.json:7 "MERGE into body-state as --mutants pending") · _`test/mcpl/body-state-mutation-test.ts row 8`: Row 8's witness pins (27) contacts; fix it and host the file as body-state --mutants (row 1 w…_
- **G4-119** STILL-TRUE · C · :33-34 checks only contacts' quality/finite/normal (passes on empty contacts object); still separate & ungated (ungated.json:8) · _`test/mcpl/body-state-rigs-test.ts:34`: Only real-rig corpus run; make it an EIDOVERSE_DIR section of body-state-test and add a contacts-cou…_
- **G4-120** FIXED-ON-MAIN · - · already at 74501a669 (file unchanged since): denoise-test.ts:348 `check("a live walk-up still pings approach", ...)`; WRONG: row stale · _`test/mcpl/denoise-test.ts:334-339`: merge dropped main's "a live walk-up still pings approach" check (main approach-seed-test.ts:70)._
- **G4-121** STILL-TRUE · C · :438 `await pause("pacing across pulse windows...", 130)` x5 then `afterPacing >= 2 && afterPacing <= 3` · _`test/mcpl/denoise-test.ts:430`: Pacing row uses 130 ms sleeps with a <=3 pulse bound; flakes when sleeps stretch._
- **G4-122** STILL-TRUE · C · :65 own `fold` helper; :327-338 "the synthetic order a folded join produces (stateToEntries)" · _`test/mcpl/effective-test.ts:302-340`: "no invented event during folded replay" and "live mount and folded late join agree": the test's own …_
- **G4-123** GONE · - · :18-19 the only agent is `bench()`, which stubs `ag.loadBodyBones = async () => WINGED` (also at 74501a669); no /library GET; WRONG/stale · _`test/mcpl/flight-exit-test.ts`: The serverless flight-exit suite still GETs /library/eidoverse/assets/vrms/claude.vrm from WORLD_URL (defau…_
- **G4-124** STILL-TRUE · C · flight-exit :359 `Math.min(...ys) >= -1e-6` (vs 0, not heightAt; onGround also checked); door-media :53 `guard.replace(...).includes('"say"')` is a string tautology, not the matcher · _`test/mcpl/flight-exit-test.ts:346; door-media-whitelist-test.mjs:52-53`: "lie on the ground" compares against 0 not heightAt; the "say inje…_
- **G4-125** STILL-TRUE · C · now :743 `const reopened = await shutter.request("channels/open", ...)` before checking initiallyOpen (re-open itself opens) · _`test/mcpl/join-rfc005-test.ts:914-930 (r2 :744)`: Door row reopens the channel before checking, so a lost channelOpen reset after travel st…_
- **G4-126** STILL-TRUE · C · ungated.json:3 "red: the shared platform's support holders read empty ({})...still red alone, 11-16" · _`test/mcpl/modclose-support-test.ts`: Gated by H18 then re-ungated (tracker 1693f4ad3): held-pose-parity crashes on the gate's empty library…_
- **G4-127** STILL-TRUE · C · reach rows at :80-95 present; unrun for lack of a rig store (not checkable by reading) · _`test/mcpl/reach-test.ts:88`: Fix applied (unconditional check) but never run: no rig store on the host._
- **G4-128** STILL-TRUE · C · join/req are bounded (:73-76, 4 s req), but :69 `await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; })` has no bound; mutant hang not re-run · _`test/protocol/access-check.ts`: Under a mutant the suite hung to its 600 s timeout: it does not bound a socket that never closes._
- **G4-129** STILL-TRUE · C · :737 `if (caseless) ok(...B17...)`: never runs on Linux; no worldDirNamed unit row with stubbed listing · _`test/protocol/access-check.ts B17 :738, A3b`: Case-variant refusal never runs on the Linux gate (now na); add a unit row on worldDirNamed w…_
- **G4-130** STILL-TRUE · C · WRONG file: rows are in test/protocol/server-check.ts: :190 S4 "their pairing with results isn't ch[ecked]"; :125 detail `ann.snapshot?.cut`; DR/S* not re-read · _`test/protocol/access-check.ts:456,481,304,643,96`: S4 act+result pairing not asserted; failure details read nonexistent snapshot.cut; S* re…_
- **G4-131** STILL-TRUE · C · :106 `anyPunt = ... JSON.stringify(e.body ?? {}).includes(`"${N(id)}"`)` · _`test/protocol/agentshove-check.ts:106`: anyPunt matches refused requests by id in the body, but refused bodies carry argNames only, so the …_
- **G4-132** STILL-TRUE · C · AT9 (:390) etc. only gained busyEvidence() reporting (:188-195); no pacing against the meter · _`test/protocol/agenttools-check.ts AT9; batch-driving tests`: tests that drive one connection hard hit the busy meter on slow runners; pace …_
- **G4-133** STILL-TRUE · C · gaps-check :24-25 `labAt(BASE, ["door.js", ...])` then `import(B + "authority.js")`; attack-check same lab arm · _`test/protocol/attack-check.ts:2 (gaps-check.ts:24-25)`: PROTOCOL_LAB control arm fails to load (scratch archive has door.js, not authority.…_
- **G4-134** STILL-TRUE · D · :47 "M9 has no mutant here" with no reason given · _`test/protocol/blockers-mutants.ts:48`: MUTANTS has no M9 row; if the architecture note's M9 has code its mutant is missing, else the exempt…_
- **G4-135** STILL-TRUE · C · :184 SC5 "another builder's use runs it (Bob's)"; no member row · _`test/protocol/build-probe.ts:184 SC5`: A roleless person's (member) use of the script is untested (row now names a builder). Start from SC5…_
- **G4-136** STILL-TRUE · C · client-check :656-665 E1-E4 cover eye/hierarchy only; no viewport-click-at-hidden row (also :661 `await sleep(500)`) · _`test/protocol/client-check.ts:653-662 (r2 cites client/lib/edit/panels.js:803)`: Deleted rowcontrols-probe E left uncovered that a hidden t…_
- **G4-137** STILL-TRUE · C · L3 :234 `myRefused() >= 1` cumulative; I14 :508 no count; ST0 :864 label now says "the value isn't checked"; I4/A1/MS5/CP8 as described · _`test/protocol/client-check.ts:866,231,505,478,857,1022,606,919`: B4 clause cannot fail and name claims B5's check; L3 cumulative myRefused>…_
- **G4-138** STILL-TRUE · C · :95 `window.__v1sent` hook and :878 B5 still present · _`test/protocol/client-check.ts:871 B5`: B5 and its __v1sent hook: nothing sends type 'verb' and nov1-check forbids it by source; keep as bel…_
- **G4-139** STILL-TRUE · B · determinism-check :20 `["shared/mover.js", /...Math\.(?:exp, atan2)\(/, "the walker: the authority steps it once..."]` · _`test/protocol/determinism-check.ts (mover.js allow)`: Whether shared/mover.js should be exempt from the determinism check at all is the own…_
- **G4-140** STILL-TRUE · C · :665 only `!isMinted("u-" + "a".repeat(21))`; no 24-char positive / 23-char negative (directory.ts:26 accepts 20 or 24) · _`test/protocol/directory-check.ts:657`: D40b tests only that 21 chars is refused; isMinted accepts 20 or 24; add a 24-char positive and 23-c…_
- **G4-141** STILL-TRUE · C · :100 comment "no face buried under its own parts"; :124 K9 asserts only asc()/top, nothing of its own for burial · _`test/protocol/eidosim-live-check.ts:125 K9`: "No face buried under its own parts" has no assertion of its own (implied by asc()); intent un…_
- **G4-142** STILL-TRUE · C · :8 `import { openLive } from "../harness/labhost.ts"`; :54 K5 "labhost's openLive: the lab catalogue" · _`test/protocol/eidosim-live-check.ts:3, :54`: K5 runs labhost over the lab catalogue; use livehost with ENGINE_CATALOGUE._
- **G4-143** STILL-TRUE · B · :43 comment "every insertion must be a bounds set (their count isn't limited...)" · _`test/protocol/fixture-repin.ts:42-46`: Bounds-set insertions are checked for kind and cause only, not their count; whether more than one sh…_
- **G4-144** STILL-TRUE · B · :7 "(spec/conformance/ and its logs/, not physics/)" · _`test/protocol/foldparity-check.ts:176`: FP2 sweeps spec/conformance/*.jsonl and logs/ only, never spec/conformance/physics/; whether it sho…_
- **G4-145** STILL-TRUE · C · :151 `runSelf(d, null, ["--expect-absent"])` and nothing else reads the flag (1 occurrence); M4 per :15 · _`test/protocol/grab-check.ts:148, :310 M4`: grab-check passes --expect-absent that nothing reads; M4 filed as a migration case but uses grab…_
- **G4-146** STILL-TRUE · D · history-rows-check :14 "H1 only acts are rows (state/say are not)" · _`test/protocol/history-rows-check.ts:14`: H1's name says "(state/say are not)"; the fixture's non-act kinds are change and say._
- **G4-147** STILL-TRUE · C · now :339 tryUntil "Moss is muted on the fresh leg" waits through the 2 s sweep, so dropping the mint-time sweep stays green; no immediate read · _`test/protocol/identity-check.ts:315 RS2b`: RS2b sleeps 2600 ms past the 2 s sweep, so dropping only the mint-time sanctionSweep stays green…_
- **G4-148** STILL-TRUE · B · :500 `dictionary = sha256("eido-dry-run\0"+key)` guess; the one derivation it can catch · _`test/protocol/importer-check.ts:489-496 IM-I42`: Tests against one guessed derivation (sha256 of eido-dry-run + key); can only fail if the …_
- **G4-149** STILL-TRUE · C · :167 comment "after a change's re-pin (companions, no firstDeploy) it is red until it learns that shape"; :169 `if (!fd) return [false, ...]` · _`test/protocol/kernel-check.ts:178`: K3b is red whenever the pin has no firstDeploy, so the documented change re-pin turns it red. K3b shoul…_
- **G4-150** STILL-TRUE · C · --control :180-182 a FAIL at base is "as expected" unless guard row or "Cannot find package"; no absentAtBase list · _`test/protocol/names-check.ts (--control/--mutants)`: names-check reads any thrown row as 'red as expected' at base. Start: rows list module…_
- **G4-151** STILL-TRUE · C · :78 station mutant row and :392 A5 unchanged since 333; not run (needs --mutants) · _`test/protocol/names-check.ts A5`: re-targeted station-takes-pose mutant applies but A5 stays green; its "old station refused" leg may not t…_
- **G4-152** STILL-TRUE · C · names K5 :538 reads POSE-WIRE.md (:113); OS4 :596-600 computes now/old/sch; physlive W2 :182 `code(r) === "solid"` (refusal cause not re-read) · _`test/protocol/names-check.ts:537,595; test/protocol/physlive-check.ts:182`: K5 "the spec gives..." reads POSE-WIRE.md; OS4 computes cyc/car…_
- **G4-153** STILL-TRUE · B · :56 `CAMEL.test(line.replace(LONG, " "))` (long runs blanked as hashes) · _`test/protocol/nonumber-check.ts:55`: CAMEL/NAME checks blank 40+ letter-digit runs as hashes, so a long identifier holding the protocol nam…_
- **G4-154** STILL-TRUE · C · :217 `good: (o) => !o.declares && !o.agent && o.lines > 1 } // ... under --only D7 nobody has joined` · _`test/protocol/parity-check.ts:215 D7`: D7 depends on joins from D1-D6; under --only D7 it passes on an empty log. Start: D7 makes its own j…_
- **G4-155** STILL-TRUE · C · T5 :82 "leaves the world", :92 "rested outside and was sent home" vs T8 :143 "CROSSES the edge is lost there and then" · _`test/protocol/phystick-check.ts:92 T5`: Unsure whether T5 means resting outside or crossing; compare T5 against T8 and fix._
- **G4-156** STILL-TRUE · C · 24 `genesis` mentions, no translated() helper · _`test/protocol/pretrans-check.ts (14 blocks)`: Scratch dir + genesis + translate + parse pasted 14 times; one translated(tag, rows) helper._
- **G4-157** STILL-TRUE · C · r9 :284 `(o.logged OR (o.trigger === null && o.by === null))` · _`test/protocol/r9-check.ts:284 L3`: Escape hatch: good is o.logged OR (trigger===null && by===null); if a no-physics grab becomes logged the…_
- **G4-158** STILL-TRUE · C · :78-79 "a gate in front of the whole real WorldLog.request ... so the recheck's place after warm() isn't pinned here" · _`test/protocol/reset-race-check.ts:77-79`: reset-race gate sits before the whole WorldLog.request so the recheck after warm() is unpinned; S…_
- **G4-159** STILL-TRUE · C · Q2 good `o.dryUnits >= o.budget && o.realUnits >= o.budget && o.dryUnits <= o.budget + 1000` (strict; act only if CI flakes). hep/place-growth touches scale-check (S3/S7) not Q2/Q3 · _`test/protocol/scale-check.ts:282, :290`: Q2/Q3 require units >= budget but the 150 ms clock backstop can decide first on a slow host; rec k…_
- **G4-160** STILL-TRUE · C · R1 :433-434 reads only `w.changedQ`; heldQ never read · _`test/protocol/scale-check.ts:427-430`: R1 compares changedQ only; the release (held) queue isn't read. heldQ is empty at the hook (only scr…_
- **G4-161** STILL-TRUE · B · :43 `const BOUND_MS = 500, GROWS = 3, FLOOR_MS = 1;` growth checks + 500 ms hang backstop, no absolute per-op bound (place-growth branch adds S7 work-count, not an absolute bound) · _`test/protocol/scale-check.ts:49`: growth checks plus 500 ms backstop replaced main's absolute 50 ms x LOAD bound; owner: restore an absolut…_
- **G4-162** STILL-TRUE · D · :507 G3 what: "one scenario of 150 things" (creates ~135, uncounted) · _`test/protocol/scale-check.ts:507`: G3's name says "150 things"; the creates count ~135 (not counted in fix)._
- **G4-163** STILL-TRUE · C · MUTANTS (:50-) name no Q2b, Q4b, C2a or G3 (each id appears only at its own row); the --scenario filter-matches-nothing half not checked by reading (needs a --scenario run) · _`test/protocol/scale-check.ts:615-616, MUTANTS`: G3 socket and notes filters matched nothing in a --scenario run (lab models lost sockets or…_
- **G4-164** STILL-TRUE · C · :291 Q3 good: `o.u1 === "ok" && !/CRASH/.test(o.mem) && !/CRASH/.test(o.stub) && ...readback[0] === null` — after1 computed, never asserted; no mem-vs-stub compare · _`test/protocol/scars-check.ts:279 Q3`: Claims chain reads the purged undo the same way as the index; asserts only no crash and readback null…_
- **G4-165** STILL-TRUE · C · :76 `tryUntil(\`the ${tag} server answers /worlds\`, ... fetch(.../worlds) ... .ok` — no proof it is our child (no nonce, no exitCode check) · _`test/protocol/server-check.ts startServer`: Readiness polls /worlds and can't tell its own child from another server. Start: prove it's our…_
- **G4-166** STILL-TRUE · C · :234 `ag.verb = () => { throw ... }` but WorldAgent has no verb method (grep of mcpl/agent*.ts: none), so the guard can never fire · _`test/protocol/server-check.ts:234`: server-check stubs ag.verb but WorldAgent has no verb method, so the guard can't fire; belongs to the t…_
- **G4-167** STILL-TRUE · C · :424 `seqs(T(whd)).length > 30||!/more before/` (passes any page >30); :208 yawRefusal `/\byaw\b/` also matches createAt's generic "create's at is a point or {pos, yaw}" (writes.js:246) · _`test/protocol/server-check.ts:424 CM6g, :217 SY3`: CM6g "a page is 50 by default" passes for any page over 30; SY3's /\byaw\b/ matches crea…_
- **G4-168** STILL-TRUE · C · :595 header itself: "(a duplicate read as a receipt isn't driven here)"; no retry row · _`test/protocol/server-check.ts:584`: The CB block never retries an accepted caption, so the duplicate-read-as-receipt path is not driven (ca…_
- **G4-169** STILL-TRUE · C · :113 comment still "simlayer worldPose reads no sockets" + delete cup workaround; whether worldPose now reads socket children unprobed · _`test/protocol/settle-check.ts:113`: Trailing comment says simlayer worldPose reads no sockets; since sockets became child entities it proba…_
- **G4-170** STILL-TRUE · C · :212 SU6 asserts status/account/stored/before/after; never checks claim.text omits the token t · _`test/protocol/setup-check.ts`: setup-check SU6's Bearer reply isn't scanned for the token; tighten with !claim.text.includes(t) in SU6._
- **G4-171** NEEDS-REPRO · C · every MUTANTS anchor (:37-) now resolves exactly once (checked mechanically, incl. rpm, Add Path, plainFix); "Add Openable stays green" can't be read. Repro: bun test/protocol/shiplist-check.ts --mutants · _`test/protocol/shiplist-check.ts --mutants`: four rows fail on this tree (Add Openable stays green; rpm to degPerSec, Add Path, tool-syntax …_
- **G4-172** STILL-TRUE · C · :222 `if (r0.choice OR r0.errors.length) continue;` — skipped silently, nothing printed · _`test/protocol/shiplist-check.ts:223`: R1 silently skips plans that need a choice or error in the planner, and no part-specific addition is …_
- **G4-173** STILL-TRUE · C · MUTANTS case lists cover S2-S6,S9,S10,S12,S13,S15-S19,S21-S24; none for S0,S1,S11,S14,S20,S25 · _`test/protocol/shove-check.ts`: S0, S1, S11, S14, S20, S25 have no mutant; header explains only S7 and S8._
- **G4-174** STILL-TRUE · C · simckpt-check.ts:3 "a live flight defers the checkpoint (no row here drives one)" · _`test/protocol/simckpt-check.ts (scriptrun.js:183)`: The flight-deferral branch of checkpointSim has no row; PC5 throws among checkpoints bu…_
- **G4-175** STILL-TRUE · C · verbclasses-check.ts:29 `sub(V.WIRE_READS, new Set([...V.READ_ONLY, "wait", "whois", "inbox"]))` vs verbclasses.js:11 "`inbox` is a body's but not a spectator's" (harmless: exact pin at :27) · _`test/protocol/verbclasses-check.ts:29`: Subset row allows inbox in WIRE_READS while verbclasses.js:13 says inbox is not a spectator's; harm…_
- **G4-176** STILL-TRUE · C · --control still documented/live: batch2-check.ts:7,:93 (7f1f1934), shiplist-check.ts:106 (git archive BASE), grab-check.ts:6 (7a3d8435), roles-check.ts:6,:148 (6c4eb3c8); hep/stale-mutants re-points --mutants only · _`test/protocol/{batch2-check.ts:93, shiplist-check.ts:106, grab-check.ts, roles-check.ts}`: Documented --control modes cannot run since the …_
- **G4-177** STILL-TRUE · C · door-unit-test.ts:134-137 reads speechTags/pingDelivery helpers ("net-server.ts's onEvent reaches these through event-wire.ts"); no fake-host channel row · _`test/server/door-unit-test.ts:134; NetServer.onEvent`: Body-notice tests stop before the channel; source-reading only. Start: fake host on …_
- **G4-178** STILL-TRUE · C · knockdown-test.ts:67 `near: async (who) => { send({type:"pose",...}); await sleep(300); }` · _`test/server/knockdown-test.ts:67 near()`: near() still sleeps 300 ms after sending the human's pose; needs an observable to wait on (more p…_
- **G4-179** STILL-TRUE · C · ktx2-resize-test.ts:18 `if (!encoder) { console.log("  SKIP: ..."); process.exit(0); }`; ungated.json:23 · _`test/server/ktx2-resize-test.ts`: With toktx present the "no sharp" row skips the ktx create arm; with no encoder the suite exits 0 having …_
- **G4-180** STILL-TRUE · C · ktx2-transfer-test.ts:41 `return px[(y * W + x) * 4];` — red channel only · _`test/server/ktx2-transfer-test.ts:43`: "values survive" samples only the red channel; all-channel version written but reverted untested (no…_
- **G4-181** STILL-TRUE · C · lod-budget-test.ts:283 `check("(setup) a KTX2 encoder on this host ...", !!enc)` fails without encoder; ungated.json:28 · _`test/server/lod-budget-test.ts :281-341`: KTX block fails without an encoder so the suite stays ungated; split it out and gate the other 38…_
- **G4-182** STILL-TRUE · C · navgrid-test.ts rows :51-124: only the sealed room (:96) is refused; no unstandable-destination row · _`test/server/navgrid-test.ts:93`: No row sends a destination with nothing to stand on (only the sealed room is refused); needs a fixture poi…_
- **G4-183** STILL-TRUE · C · object-lod-test.ts:301 `check("…textures as KTX2, required", (j.extensionsRequired ?? []).includes("KHR_texture_basisu"))` — no pixelWidth/KTX2_TEXEL_CAP read · _`test/server/object-lod-test.ts:300`: "textures at the budget, KTX2, required" has no size check. Start: read KTX2 pixelWidth from the GLB b…_
- **G4-184** STILL-TRUE · C · oldworlds-test.ts:103-104 comment "split on spaces (a quoted word holding a space isn't kept whole)" `.split(" ")` · _`test/server/oldworlds-test.ts:103-104`: asRun splits on spaces, so a quoted word holding a space (e.g. a spaced PROTOCOL_SCRATCH) isn't kep…_
- **G4-185** STILL-TRUE · C · relay-decision-test.ts:22 `nextIncarnation(null, "x9") !== nextIncarnation(null, "abc")` — no prev involved · _`test/server/relay-decision-test.ts:22`: "lost-file restart cannot equal prev" compares two nextIncarnation(null, ...) calls with no prev in…_
- **G4-186** STILL-TRUE · C · renderer-cred-test.ts:74 `await h.sleep(600)`, :76 `await h.sleep(800)` around shut · _`test/server/renderer-cred-test.ts:74`: Fixed 600/800 ms sleeps after `shut`. Use a clock barrier on the renderer's socket (as snapframe-tes…_
- **G4-187** STILL-TRUE · C · seat-lifecycle-test.ts:188 `areq("set", { id: "crate1", component: "sockets", value: { seatL } })` legacy sockets; ungated.json:45 · _`test/server/seat-lifecycle-test.ts`: Suite writes the legacy sockets component the authority refuses, so seat waits can't succeed with the …_
- **G4-188** STILL-TRUE · C · no fp-snap-probe; test/client/snapframe-render-test.ts stubs fp_view.js's composer (:49 mock.module), so no real first-person render check · _`test/server/snapframe-render-test (tools/fp-snap-probe.ts deleted)`: #333 deleted the only end-to-end first-person snapshot check. Start: b…_
- **G4-189** STILL-TRUE · C · snapframe-test.ts:274 `waited >= 1800 && waited < 10_000` (wall-clock maxima; same shape in screenshots/sfu rows, not each re-read) · _`test/server/snapframe-test.ts:273; screenshots-test; sfu-test`: Snap/SFU timing rows use wall-clock maxima; flake under CPU quota._
- **G4-190** STILL-TRUE · C · snapframe-test.ts:353 `await pause("a second ask must not be answered within 300 ms ...", 300)`; B2 asserts only queuedDone===false, no broker observable · _`test/server/snapframe-test.ts:352`: Nothing shows the second screenshot ask reached the broker while the donor was busy; needs a server-sid…_
- **G4-191** STILL-TRUE · C · store-variants-test.ts:466-470 freePort: `try { await fetch(...:${cand}/, timeout(400)) }` counts a failed fetch as free · _`test/server/store-variants-test.ts:466`: freePort counts a port free when an HTTP fetch fails within 400 ms, so a non-HTTP or slow listener…_
- **G4-192** STILL-TRUE · C · store-variants-test.ts:691 `const SHARED = join(ROOT, "shared", "ktx2.js")` rewritten in the live checkout (restore on exit); suite ungated (ungated.json:81) so no parallel-gate exposure today · _`test/server/store-variants-test.ts:690-725`: Section 8 rewrites the checkout's real shared/ktx2.js while a server runs (parallel suites see…_
- **G4-193** STILL-TRUE · C · ungated.json:51 "red on its own (12/22 heights 0.00 ...)" — still ungated and recorded red; exact 19/3 not re-run · _`test/server/support-lifecycle-test.ts`: Ungated, red 19/3 on main and #333 (the deck rows: arrives at the new one, supports again once set …_
- **G4-194** STILL-TRUE · C · support-lifecycle-test.ts:16 "-> place / remove / motion (no rescale row)" · _`test/server/support-lifecycle-test.ts:15`: support-lifecycle has no rescale row (header once claimed one); add a rescale row._
- **G4-195** STILL-TRUE · C · :4-5 "against a running one: broken today, its sup-<time> worlds ... only founded locally"; :129 `if (!EXTERNAL && ...) foundWorlds(...)` · _`test/server/support-lifecycle-test.ts:4-5`: External mode is broken: the sup-<time> worlds (:205 on) are founded only locally. Found them o…_
- **G4-196** STILL-TRUE · C · test/labs/surface-matrix-owned.ts:5-7 'Ownership is only "a join with our token is taken"' (file lives in test/labs, not test/server) · _`test/server/surface-matrix-owned.ts:4-7`: Ownership check is 'our token's join is taken', so a foreign server with the worlds passes. Start…_
- **G4-197** STILL-TRUE · C · typing-mcpl-test.ts checks only the world-side frames; no client test drives a relayed typing frame onto the page's pill (firstperson-plate / nameplate-card set _typingUntil directly) · _`test/server/typing-mcpl-test.ts:115`: Deleting typing-dots-probe left no end-to-end check of the page applying relayed typing frames (pill …_
- **G4-198** STILL-TRUE · C · underwater-wire-test.ts:41 `!['create-world','batch'].includes(e.verb)` (verb, not op); ungated.json:54 "MERGE into presence-check" · _`test/server/underwater-wire-test.ts :35-41`: Ungated and red: 3 unique rows (spectator pose not relayed, no movement logged, q/locomotion) …_
- **G4-199** STILL-TRUE · C · variant-status-test.ts:199-200 ends `console.log(...passed...); if (T.fail) process.exit(1);` — no T.done(). WRONG on one point: it IS gated (suites.ts:38, also at 74501a669), so the missing "no row ran" guard matters more · _`test/server/variant-status-test.ts:199-200`: Builds suite() but never calls T.done(): no [tag] prefix and skips the "exit 1 when no row ran…_
- **G4-200** NEEDS-REPRO · C · flaky once (44/2), green 3×; nothing to read. Repro: run test/services/captionbot-test.ts 20× under shard load, record H-row failures · _`test/services/captionbot-test.ts (H rows)`: Row H (session drain-first and rotateSession refuses backwards) went red once (44/2) then green…_
- **G4-201** STILL-TRUE · C · path moved: test/client/flight-test.ts:1254 `if (!RIG) S.na('leaf forces ...', 'set MYTHOS_RIG_JSON ...')` (no test/shared/flight-test.ts) · _`test/shared/flight-test.ts rig.json half (flight-headless merge)`: The merged flight-headless rig.json half is n/a without MYTHOS_RIG_JSON;…_
- **G4-202** STILL-TRUE · C · glb2vrm-test.ts:117 "checked as: neither of the gate's two refusal messages" — no positive pass marker · _`test/shared/glb2vrm-test.ts:101`: glb2vrm check is only 'neither refusal message'; a positive pass-marker needs a skinned fixture._
- **G4-203** STILL-TRUE · C · reach-continuity-test.ts drives av._applyReach (:31); ungated.json:41 "MERGE into reachlive pending" · _`test/shared/reach-continuity-test.ts`: Only rows through Avatar._applyReach; keep as reachlive's through-the-Avatar section using the fixtu…_
- **G4-204** STILL-TRUE · C · ungated.json:42-43: reachlive "no rig-fixture fallback yet"; reachrig "MERGE into reachlive pending" · _`test/shared/reachrig-test.ts -> reachlive-test.ts`: Merge reachrig's unique rows (:108, :136, :164-166 only cover) into reachlive, add good…_
- **G4-205** STILL-TRUE · C · e.g. grant-command-test.ts:64 `r === undefined OR !('until' in ...)`; uneven-support-test.ts:298 `agent.supportSeams > 0`; shape-*.ts ST6/PV2/PT4/PT5 via code(...) · _`test/shared/shape-*.ts, grant-command-test:64, uneven-support-test:298, xrpanels-contract-test:55, schema-layers-test:148, nameplate-card-p…_
- **G4-206** STILL-TRUE · C · simmath-test.ts:103 sweep `expT((next() - 0.5) * 1400)`; :70 checks only expT(710)/expT(-746); cutoffs simmath.js:120-121 (709.782712893384, -745.2) unpinned at the edge · _`test/shared/simmath-test.ts:102`: expT is swept over +-700 only, so its cutoffs (simmath.js:120-121) are unpinned. Add pinned-bits rows for…_
- **G4-207** STILL-TRUE · C · structure-route-test.ts:160 `worstMs < 2000 * WAIT_SCALE` · _`test/shared/structure-route-test.ts:157`: Routing bound is wall-clock (worstMs); fails under CPU quota._
- **G4-208** STILL-TRUE · C · structure-threshold-test.ts:37 "after the foreign-wall block below, process-wide headless state turns two of their rows red (undiagnosed)" · _`test/shared/structure-threshold-test.ts:46`: Comment admits an undiagnosed order dependence: process-wide headless state after the foreign-…_
- **G4-209** STILL-TRUE · C · worldentity-test.ts:29 imports client/lib/edit/tabs.js; §4 at :244 "the left column's tab memory (edit/tabs.js)" · _`test/shared/worldentity-test.ts §4 :513-523`: Tests client/lib/edit/tabs.js; move to test/client._
- **G4-210** STILL-TRUE · C · tools/surface-parity.ts:131 `treeOk = ... ["client/lib/sky/sky.js", "tools/world.ts"]` — new layout only · _`test/surface-parity treeOk (surface-parity.ts:131, :301)`: Surface-parity requires the new layout on an old tree. Start: treeOk and page pr…_
- **G4-211** STILL-TRUE · C · level-underwater-check.ts:54 `st.foldLive({...})`; client/lib/state.js exports applyView (:51), no foldLive · _`test/water/level-underwater-check.ts:54,100-112`: The check calls st.foldLive, which no longer exists in client/lib/state.js, so it never r…_
- **G4-212** STILL-TRUE · C · names unchanged (e.g. test/protocol/refusedjoin-check.ts, toast-group-check.ts drive a browser; engine-scenarios.ts still in test/protocol, header "Writes the physics conformance scenarios") · _`toast-group-check, refusedjoin-check, comps-parity-test, harness-test, colour-picker-bench, server-clock-test, version-route-test, voice-wi…_
- **G4-213** STILL-TRUE · C · toast-group-check.ts still a browser check (not happy-dom) · _`toast-group-check.ts`: errorToast grouping testable under happy-dom like soundclock-check; move down._
- **G4-214** STILL-TRUE · C · phystick-check.ts:4 "NO_TICK=1 ... T3's catch-up row stays green, its two beats being no-ops" · _`tools phystick-check.ts T3`: Under NO_TICK T3's catch-up row stays green; start: compare to a no-op beat, assert ticks advanced._
- **G4-215** STILL-TRUE · C · statecache-check.ts:114 regex `(?:import OR export)\b[^;]*?\bfrom\s*["']` — bare `import './x.js'` not followed (header :9 says so); fold.js has none today · _`tools statecache-check.ts:113 SC3c`: SC3c follows only 'from' imports; start: also match ^import\s+['"] in the regex._
- **G4-216** STILL-TRUE · C · agentshove-check.ts:243 comment "the authority's own table between the join and the replay isn't read here"; only `after?.table?.move === false` · _`tools/agentshove-check.ts:253 AS15`: AS15 doesn't check move=false throughout; start: read authority's table for the agent in the rejoin sn…_
- **G4-217** STILL-TRUE · C · test/client/foliage-probe.mjs:125 `r.hits.length > 0 && r.hits.every((h) => h !== 'foliage-core')` · _`tools/foliage-probe.mjs:124`: Raycast row only requires hits>0 with no core, so "each leaf plane once" is unchecked. Require hits.length ==…_
- **G4-218** NEEDS-REPRO · C · tools/operator/smoke.ts unchanged since #333; reds are runtime. Repro: bun tools/operator/smoke.ts against a scratch server, list failing rows (terrain colour schema, mowing, puppet) · _`tools/operator/smoke.ts`: 4 pre-existing reds in smoke.ts: terrain colour schema, mowing, puppet._
- **G4-219** STILL-TRUE · C · freeze-check.ts:132 F26 label: "an arbitrary key: this genesis names no founder's, so a real founder key is untested" · _`tools/protocol/freeze-check.ts F26`: Missing row that founds a world with an owner key in genesis and presents that key._
- **G4-220** STILL-TRUE · C · scripts-check.ts:36 `const BASE = "bbc9ac22"`; --control (:175) archives that base unguarded (file touched since #333 by range/consent work, not this) · _`tools/protocol/scripts-check.ts:164-184`: --control can't run at bbc9ac22 (missing authority.js, unguarded import); start: pick a loadable …_
- **G4-221** STILL-TRUE · C · test/labs/rag-pose-audit.mjs:70 `flex: Math.acos(...)` unsigned; :63 comment "so HYPEREXTENDS never fires" · _`tools/rag-pose-audit.mjs:68`: flex is acos(u.v), unsigned 0-180, so the `lo < -5` hyperextension check can never fire. Sign flex by cross(u…_
- **G4-222** STILL-TRUE · C · roaming-renderer-check.ts:98 prewarm is a 20 s poll on rendererWorld(); nothing names the summon mode · _`tools/roaming-renderer-check.ts:97`: Can't tell prewarm from sweep; suggested grace fix would break row 139. Start: server log line naming …_
- **G4-223** STILL-TRUE · C · test/harness/run-client.ts:121 `if (importOnly) return done({ file, kind: "loaded", ms });` — exit code / uncaught TypeError ignored · _`tools/run-client.ts --import-only`: a top-level TypeError (not a linkError) still counts as loaded; treat non-zero exit with an uncaught er…_
- **G4-224** STILL-TRUE · C · test/gate/run.ts:7-8 only --manifest (print) and --check-manifest; no --write-manifest · _`tools/run.ts --manifest`: --manifest only prints, regen is manual paste; start: --write-manifest that replaces block in GATE-MANIFEST.md._
- **G4-225** STILL-TRUE · C · tools/surface-parity.ts:396 `noise = diffPNG(oldPNG.get(cams[0].name)!, ...)` — first camera only, applied to every cam at :402 · _`tools/surface-parity.ts (main :406-410)`: Only the first camera has a control; other cameras are judged against its floor. Add a control pe…_
- **G4-226** STILL-TRUE · C · tools/surface-parity.ts:35-38 header: "Only Date.now(): sky.js takes the sun ... from serverNow() ... which the pin doesn't reach" · _`tools/surface-parity.ts header :35-38`: sky.js now uses serverNow(), which the Date.now clock pin doesn't reach; pin serverclock's offset i…_
- **G4-227** STILL-TRUE · C · path moved to test/server/typing-mcpl-test.ts: `await sleep(2500);` after spawning net-server · _`tools/typing-mcpl.test.ts:60-76`: 2.5 s startup sleep before dialling. Start: poll each child's port or ready line._
- **G4-228** STILL-TRUE · C · tts-test.ts:314 "voicestore: identity is digests (remember/forget, IndexedDB, is not run here)"; ttsrow-test stubs rememberVoice/forgetVoice · _`tts labels row`: Applied as labels only; there is no remember/forget round-trip row._
- **G4-229** STILL-TRUE · C · typing-mcpl-test.ts:38-42 waitedIn subtracts the watcher's own heartbeat stalls only · _`typing cadence bounds`: Cadence bounds subtract the watcher's stalls, not a throttled child's (residual flake). Start: measure the child's …_
- **G4-230** STILL-TRUE · C · underwater-presence-test.ts tables sanePose q/locomotion cases; pose-handler-test.ts:30- tables the fence too; both gated (suites.ts:61) · _`underwater-presence-test.ts vs pose-handler-test.ts :29-55`: Both table sanePose; move q/locomotion cases over and drop the suite row._
- **G4-231** NEEDS-REPRO · C · row names no suite; can't confirm by reading. Repro: run each ungated.json suite standalone, then list listeners left (ss -ltnp) per suite · _`ungated suites left running servers`: Several ungated suites leave a server behind when run standalone (left= in Part 4); add a finally._
- **G4-232** STILL-TRUE · C · gpu-test.ts:3 / level-underwater-check.ts:12 `chromium.launch({..., channel: 'chrome' ...})`; default URL :19347 preview · _`water/gpu-test.ts, water/level-underwater-check.ts`: Can't launch: want channel 'chrome' (+ a preview on :19347, mac-only)._
- **G4-233** STILL-TRUE · C · wiring-check.ts:53 must one `/<img crossorigin="use-credentials"\s+src=...\/api\/assets\//` (one match suffices); generate.js:203 has the only img today · _`wiring-check:53 (generate.js)`: Conjure wiring check needs one crossorigin img; a second Orrery img without it passes. Start: count every O…_
- **G4-234** STILL-TRUE · C · xr-mirror-probe.mjs killswitch rows (:85, :99-101) still there; ungated.json:62 "red ... exit TIMEOUT" · _`xr-mirror-probe.mjs kill run`: Fold the mirror's killswitch run (:84, :100-102) into xr-desktop-banner-probe; mirror probe times out._
- **G4-235** STILL-TRUE · C · no vrRig helper in test/harness/probe-harness.mjs (grep: none); duplication across the four probes pattern-matched, not diffed · _`xr-pointer/xr-plate-card/xr-dropdown/xr-panel-drag probes`: The in-page VR controller rig is pasted four times; one vrRig(pg) helper in pro…_
- **G4-236** STILL-TRUE · C · xr-entry-effects-test.mjs:236-240 regexes on xr.js source remain; xr-lifecycle-probe still ungated (ungated.json:72) · _`xr-session-lifecycle-test :229-252, xr-entry-effects-test :236-260`: Wiring regexes stay while xr-lifecycle-probe is ungated; delete once i…_
- **G4-237** STILL-TRUE · C · test/protocol/xss-probe.ts A/S rows still one headless Chromium (header :1-10) · _`xss-probe.ts M1/C4/A1`: html template, header read and raw-socket join rows could be unit/fetch rows instead of browser._

### 5 docs

- **G5-001** STILL-TRUE · D · process item: no post-#333 commit did a comment top-up over bench/, spec/conformance py, tools/ rest, index.html CSS, claude_robot_dof.js · _`bench/, spec/conformance py, tools/ rest, client/index.html CSS, claude_robot_dof.js`: comment-round top-up pass still owed on the skimmed …_
- **G5-002** GONE · - · change-text.md = #333's PR description; the live #333 body has no dome-order claim (grep 'dome': 0) · _`change-text.md:58`: after deleting the sky dome-order probe (0025c8705), check change-text.md line 58 does not claim dome ordering is still…_
- **G5-003** STILL-TRUE · D · ttslist.js:8,33,44,63 dated owner-quote CSS comments in template string, e.g. "(live, 2026-08-09: "should the model list" · _`client/lib/audio/ttslist.js`: Long dated notes are CSS comments inside a template string (code tokens); worth trimming in a code change._
- **G5-004** STILL-TRUE · D · avatar.js:565 "(in the root's frame, where rest is identity)" vs reachbone.js:85 "rest is not identity on Mixamo-derived rigs" · _`client/lib/avatar/avatar.js _measureChain doc`: "in the root's frame, where rest is identity" conflicts with reachbone.js "rest is not iden…_
- **G5-005** STILL-TRUE · D · avatar.js:1179 "smoothstep in, its complement out"; next line has `x.linear ? u :` · _`client/lib/avatar/avatar.js:1177`: "smoothstep in, its complement out" omits the linear case._
- **G5-006** STILL-TRUE · D · claude_robot_dof.js 1594 lines, 12 work/tmp path mentions; provenance comments unmoved · _`client/lib/avatar/bodyruntimes/claude_robot_dof.js`: About half of 1,593 lines are comments of measurement provenance (dates, rounds, 8 wor…_
- **G5-007** STILL-TRUE · D · :14-15 "eidoverse/examples/claude_robot.js"; local asset-lib eidoverse/examples has no claude_robot.js (local copy only checked) · _`client/lib/avatar/bodyruntimes/claude_robot_dof.js:14-15`: points at eidoverse/examples/claude_robot.js in the library repo; existence unve…_
- **G5-008** STILL-TRUE · D · locomotion_clip.js:23 "(bodyscale.js scaledSpeed)"; controller.js:649 uses mover.js walkSpeed({scale}) · _`client/lib/avatar/locomotion_clip.js:23`: Cites "bodyscale.js scaledSpeed"; the controller uses shared/mover.js walkSpeed._
- **G5-009** STILL-TRUE · D · colliders.js:611 "(1.9 for a standing avatar" and :618 "a 1.9 m avatar"; MOVER.body.height 1.7 · _`client/lib/colliders.js:609`: Says tall is 1.9 for a standing avatar; MOVER.body.height is 1.7._
- **G5-010** GONE · - · cited lines drifted; no §14.2 (or any unresolved §) left in catalog/layout/panels; chat.js § refs resolve to MODDING-UI/PROTOCOL; row is unspecific · _`client/lib/edit/catalog.js:187, layout.js:160/334, panels.js:186/408, chat.js:502`: Loosely placed comments and unresolved section refs (e.…_
- **G5-011** STILL-TRUE · D · consentsync.js:26 noteHeld line ends "// reads, changes nothing: send only what differs" (describes the read above) · _`client/lib/player/consentsync.js:26`: Trailing comment on the noteHeld line describes the send('consent', {}) read above it._
- **G5-012** STILL-TRUE · D · ragdoll.js:8 "The server never simulates and never sees a bone" · _`client/lib/ragdoll/ragdoll.js:6-7`: "The server never ... sees a bone" is false: the server relays presence bones and strips them in settle…_
- **G5-013** STILL-TRUE · D · sounds.js:133 catch says "the loadedmetadata retry below covers it" but :135 calls apply() directly when duration known, no retry registered · _`client/lib/realize/sounds.js:132`: Says "the loadedmetadata retry below covers it" but no retry is registered when the duration is already …_
- **G5-014** STILL-TRUE · D · splashrays.worker.js:15-19 h1/n1/fbm1/n2 defined, never called; :23,:35 owner quotes in GLSL · _`client/lib/splashrays.worker.js`: GLSL comments (inside a template literal) carry owner quotes, tuning history and a stale shafts/haze note…_
- **G5-015** STILL-TRUE · D · icons.js:36 "// Lucide bed (MIT)" vs :8 "lucide-icons/lucide (ISC licence)" · _`client/lib/ui/icons.js:35`: Says "Lucide bed (MIT)" while the header says Lucide is ISC; licence statement left for a maintainer._
- **G5-016** NEEDS-REPRO · D · xrbody.js:472 "the controller already turns the root to the HMD's" vs xr.js:863 "the body's yaw is not driven from here"; repro: in a headset, turn head without stick, watch root yaw · _`client/lib/xr/xrbody.js step 1 comment`: Says the controller already turns the root to the HMD's yaw; xr.js says body yaw is not driven fro…_
- **G5-017** STILL-TRUE · D · tools.ts:122 force: "each body in radius 0.5–30 m, default 4, is knocked over by its own consent" (line moved from :104) · _`mcpl/tools.ts:104`: act tool's force text still says "each body in radius" (only bodies whose falloff reaches BLAST.min are gated)._
- **G5-018** STILL-TRUE · B · 32 review-thread tags ("(#260 bot", "bot #333", "GUESS-") in server/ + spec/conformance · _`server/*, spec/conformance/reader.py`: Review-thread tags kept ("(#260 bot 1)", "bot #333 5", "H2:", "GUESS-nn" etc.); history by the brief…_
- **G5-019** STILL-TRUE · D · buildcheck.ts:40 "the erosion's own depth" (GROW=3) vs :328 "cores: two cells in"; :296 "solid at 1.4–2.0 m" while :314 probes f.y+1.5 · _`server/buildcheck.ts:40-41, :296`: GROW = 3 called "the erosion's own depth" though cores erode two layers; wall described as solid at 1.4-…_
- **G5-020** STILL-TRUE · D · optimize.ts:577 "// ---- KTX2 for VRMs: the surgical container rewrite" over the validation section (move the header, not code) · _`server/optimize.ts:576-581`: "KTX2 for VRMs" section header sits over the output-validation section; VRM code starts 45 lines later (fix me…_
- **G5-021** STILL-TRUE · D · optimize.ts:906 "(§20)", :924 "(§20d)", worldlog.ts:274 "(orphans, 18a)"; messages.ts "(design …)" no longer found · _`server/optimize.ts:905,923; server/messages.ts:289; server/worldlog.ts`: Unresolvable section pointers: "(§20)", "(§20d)", "(design §5)", "…_
- **G5-022** STILL-TRUE · D · half: worldlog info() doc now accurate (:408-409); routes.ts:986 "optimized mirror first" still ~70 lines above its code · _`server/worldlog.ts:409; server/routes.ts:982`: info() doc speaks of {dialect, v} and world it doesn't return; routes.ts:982 "optimized mirr…_
- **G5-023** STILL-TRUE · D · captionbot package.json "a bounded captions comp on the screen entity"; index.ts:6-7 "the door folds the current line…history is the log" · _`services/captionbot/package.json`: Description says "a bounded captions comp on the screen entity"; index.ts says the door folds the curren…_
- **G5-024** GONE · - · no "vCaption" anywhere in shared/ (captions.js :108-111 now cites the sequencer's stamp) · _`shared/captions.js:110`: Cites vCaption (v1 only)._
- **G5-025** STILL-TRUE · D · captions.js:2 "verbatim between the sequencer (validator + fold)"; word repo-wide · _`shared/captions.js:2`: "the sequencer (validator + fold)" is the authority now; word used repo-wide._
- **G5-026** STILL-TRUE · D · gate.js:39,142,170,281,285 and editschema.js:348,1307 cite "§5" for locks; PROTOCOL §5 = "Two planes", locks at :1044 under §7 · _`shared/editschema.js:276,1221; shared/protocol/authority/gate.js:168; 5 test comments`: "§5" cited for locks; in spec/PROTOCOL.md §5 is "Tw…_
- **G5-027** STILL-TRUE · D · flight.js:136-137 "at 12 m/s a 3.4 s swing is barely one and a half from 30 m"; :198 now says "~1,230 evaluations" (count not re-derived) · _`shared/flight.js:136-137, :198`: Swing arithmetic comment (12 m/s, 3.4 s, 30 m) doesn't add up; "~2400 evaluations" counted ~1,550._
- **G5-028** STILL-TRUE · D · flight.js:196-201 bestGlide's docblock sits on `const _bestCache`; terrainmath.js:16-18 terrainParams' doc above flatHeightOf · _`shared/flight.js:197-202, shared/terrainmath.js:16-19`: Misplaced docstrings carrying @returns/@param tags (bestGlide's on _bestCache; terr…_
- **G5-029** STILL-TRUE · D · flight.js:39-43 FlightEnv typedef: groundY, lift, input, consent; no box; :426,:447 read env.box · _`shared/flight.js:38-43`: FlightEnv typedef lacks box though step/stepPilot/stepGlide read env.box; one-line JSDoc addition._
- **G5-030** STILL-TRUE · D · flora_args.js:8-9 cites "vegetation.js: 91/138/35"; no such literals in vegetation.js · _`shared/flora_args.js:8-9`: Cites client/lib/vegetation/vegetation.js: 91/138/35; no such literals found there._
- **G5-031** NEEDS-REPRO · D · particle_effects.js:520 "(stars' 22 m area)"; :346 says 22 m is over the author's 8 m, row says the document passes effectProblem (extent 64); repro: effectProblem(the stars Essential's document) · _`shared/particle_effects.js:519`: "(stars' 22 m area)" example of a document past a writer's limit; stars' document passes effectProblem (li…_
- **G5-032** STILL-TRUE · B · 23 files in shared/protocol cite §2.1-2.4/§3d/Covenant; e.g. authority/scripts.js:29 "Stated rule (§3d)" · _`shared/protocol/* (~20 files)`: Comments cite spec sections (§2.1-§2.4, §3d, L1/L6/L7, Covenant I-IV) that no longer resolve in spec/PROTOC…_
- **G5-033** STILL-TRUE · D · authority.js:248 "(`shove: true` is its old spelling)"; :249 reads only contact · _`shared/protocol/authority.js:248`: "(`shove: true` is its old spelling)" is stale; the door refuses shove and :249 reads only contact._
- **G5-034** STILL-TRUE · D · half: PROTOCOL.md now says "fly and climb are accepted names that nothing slows yet"; componentspec.js:486 help still lists them without that, and it is pinned (registry-pin.json) · _`shared/protocol/componentspec.js (locomotion help); spec/PROTOCOL.md:345`: only walk/swim are read; fly/climb are accepted but nothing slow…_
- **G5-035** STILL-TRUE · D · componentspec.js:392 access help ends "moderators and owners always get in" (access.ts bypass is listed mods/owners skipping age+capacity); NOT pinned in registry-pin.json · _`shared/protocol/componentspec.js:389`: access help text still says moderators and owners always get in (same claim as #256); registry text …_
- **G5-036** STILL-TRUE · D · componentspec.js:486 modes: "walk / swim / fly / climb (Unreal's per-mode settings); absent: all" (pinned: registry-pin.json 1 hit) · _`shared/protocol/componentspec.js:477-483 (docs field)`: physics-volume `modes` docs text (wire-visible, pinned in spec/registry-pin.json) s…_
- **G5-037** STILL-TRUE · D · names.js:104 "u- + 20 base32"; :108 ACTOR_ID accepts optional 4 more · _`shared/protocol/names.js:104`: "u- + 20 base32" while ACTOR_ID and PERSON_ID also accept 24._
- **G5-038** STILL-TRUE · D · verbspec.js scripts test doc: "{on: 'use'/'tick'/'wake'/'say'/'enter'/'leave'/'changed:<comp>'"; componentspec on: has grab, release · _`shared/protocol/verbspec.js:128`: scripts test doc string lists events without grab/release, which script.itemEnums.on has; may be delibera…_
- **G5-039** STILL-TRUE · D · shared/README.md:50 "Every file's first line says what it is"; briefing.js opens with export, layers.js with import · _`shared/README.md:50`: "Every file's first line says what it is" is false (briefing.js has no header, layers.js opens with an import); serve…_
- **G5-040** STILL-TRUE · D · snapframe.js:2 "the agent `snapshot` tool (mcpl/tools.ts)"; tools.ts:105 name "screenshot" · _`shared/snapframe.js header`: Calls the agent tool snapshot; it is screenshot._
- **G5-041** STILL-TRUE · D · REGISTRY-CHANGELOG.md still cites supportclass.js(4), DESIGN-log-vocabulary.md, MAINTENANCE.md, kernel-check.ts, tools/protocol/world.ts · _`spec/REGISTRY-CHANGELOG.md`: Cites five paths that no longer exist (supportclass.js, DESIGN-log-vocabulary.md, MAINTENANCE.md, kernel-check…_
- **G5-042** STILL-TRUE · D · file is test/client/reachlive-test.ts:128 "⚠ KNOWN RED: the check below is strict (spike <= 6)" · _`test ragdoll/support suite :128`: The :128 "KNOWN RED" comment is stale (snap row green 3.90x <= 6, 0/864 backwards); the :420 essay is cur…_
- **G5-043** STILL-TRUE · D · 18 cites of LEGACY-PINS/REVIEW-stern-r11/DESIGN-physics-responsiveness/STRIKES remain in test/ + client/lib/edit · _`test/**, client/lib/edit/*`: Citations of notes outside the repo ("LEGACY-PINS item N", AUDIT-*, REVIEW-stern-r11, DESIGN-physics-responsiv…_
- **G5-044** FIXED-ON-MAIN · - · e2784c5b4 (inside #333): :16 "RETRY_MAX → 9999, once listed here, is caught by the cap section below"; row stale at extraction · _`test/client/capsule-recovery-test.mjs:20-24`: The RETRY_MAX bullet contradicts the new header and the short-backoff cap section at :110-118…_
- **G5-045** FIXED-ON-MAIN · - · inside #333: flight-test.ts:883-890 now explains two entry points + physics.ts/agent.ts listed; ALLOWED (:891) has four · _`test/client/flight-test.ts:874`: Comment says THREE deliberate importers but ALLOWED (:879) lists four (agent.ts, agent-flight.ts, controll…_
- **G5-046** STILL-TRUE · D · xr-session-lifecycle-test.mjs:103 "Between 'end' firing and the restore completing"; :109 "ended; restore has run" then stale shim · _`test/client/xr-session-lifecycle-test.mjs:101-114`: Comment places the latch window between end and restore; the row calls the stale shim a…_
- **G5-047** STILL-TRUE · D · narrowed: screenshots-wire/voice-wiring deleted, sfu-verb-gate gated; only underwater-wire's (ungated.json:54) duplicate note unchecked · _`test/gate/ungated.json`: other "duplicate or near-duplicate of its rows" notes (screenshots-wire, sfu-verb-gate, voice-wiring, underwater-w…_
- **G5-048** STILL-TRUE · D · ungated.json:5 audio-upload "Chromium probe: 1 fixed waits…"; test/client/audio-upload-test.ts has no browser launch · _`test/gate/ungated.json audio-upload reason`: audio-upload-test's ungated reason says Chromium probe; it launches none._
- **G5-049** STILL-TRUE · D · dummy.ts:10 "Runs as eidoverse-dummy.service on the show VPS"; deploy/ has no such unit (VPS not checkable) · _`test/harness/dummy.ts`: "Runs as eidoverse-dummy.service on the show VPS": deploy/ has no such unit; unverified._
- **G5-050** STILL-TRUE · D · probe-harness.mjs:28,31 comment them at the read site only; no probe header or docs/ list them · _`test/harness/probe-harness.mjs:27-31`: BOOT_CHECK_VIEWPORT and BOOT_CHECK_TOUCH are read by every probe through launchBrowser, but only boo…_
- **G5-051** STILL-TRUE · D · reachgate-check.ts:16 "RG15–RG17 went with the ask" but RG16c at :287; RETIRED at :77, :477 · _`test/protocol/reachgate-check.ts:16,77,377`: Header says RG15-RG17 went with the ask but RG16c is still at :287; RETIRED tombstones (RG3, A…_
- **G5-052** FIXED-ON-MAIN · - · inside #333: build-probe.ts:3 and refusedjoin-check.ts:27 now say "(a host's own script, outside this repo)" · _`test/protocol/refusedjoin-check.ts:28, test/protocol/build-probe.ts:3`: Still cite code/scripts/eido-probe.sh, a host script that isn't in …_
- **G5-053** STILL-TRUE · D · scripts-check.ts:145 row name "a world.use act is a link, not a depth level"; anchor reads kind "request" · _`test/protocol/scripts-check.ts:137`: row name "a world.use act..." still says act; those entries are kind request now._
- **G5-054** FIXED-ON-MAIN · - · inside #333: txn-check.ts:402 T10 waits as "all 100 replies" (same at 74501a669:392) · _`test/protocol/txn-check.ts:390`: T10's tryUntil label is copied from T9f ('the reply to operator-repair visitor') but it waits for 100 repl…_
- **G5-055** STILL-TRUE · D · e.g. describe-particles-check:218 "@12 (R 10-17)", client-check.ts:1 "slice 3b", server-check.ts:556 "(design 20)" · _`test/protocol/{describe-particles-check:218, blockers-mutants:136, names-check:1-2, physlive-check:1, oneshot-check:33, owners-check header…_
- **G5-056** STILL-TRUE · D · weak: ktx2-resize-test.ts:9 "no sharp — on a ktx-create host without sharp"; :5 already says the ktx-create arm runs without toktx · _`test/server/ktx2-resize-test.ts:10`: Header row "no sharp — on a ktx-create host without sharp" misses the toktx caveat (tools-stamp prefer…_
- **G5-057** STILL-TRUE · D · lod-normals-test.ts:76 docstring above `const reader`, not offShading; storey-walk :1006/:1051 "used to"; poseclip-parity starts with imports · _`test/server/lod-normals-test.ts:76; test/mcpl/storey-walk-test.ts; test/mcpl/poseclip-parity-test.ts`: Docstring above const reader not off…_
- **G5-058** STILL-TRUE · D · sfu-browser-probe.mjs:86 "not a LiveKit leg that happened to be up", :6 "plus two the SFU makes newly checkable" · _`test/server/sfu-browser-probe.mjs:95-97`: "not a LiveKit leg that happened to be up" probably stale (no LiveKit under server/); "plus two t…_
- **G5-059** STILL-TRUE · D · components-corpus-test.ts:33 "design §6", component-needs-test.ts:2 "(design §3, step 3)"; DESIGN.md has no numbered sections · _`test/shared/components-corpus-test.ts:55`: Cites '(design §6)' and component-needs-test.ts:2 cites '(design §3, step 3)', but DESIGN.md has…_
- **G5-060** STILL-TRUE · D · import-tripo-avatar.ts:6 "PORCELAIN/RAVEN/GOLD get factor materials" (GOLD branch :126) · _`tools/assets/import-tripo-avatar.ts:6`: "PORCELAIN/RAVEN/GOLD get factor materials" is inexact; GOLD only gets double-sided._
- **G5-061** STILL-TRUE · B · fold.js:1 "tools/protocol/import-v1/fold.js", :3 "(tools/protocol/nov1-check.ts"; bump-gated (v1FoldBuild) · _`tools/import-v1/fold.js:1,3`: fold.js header has three stale pointers (old tools/protocol paths, spec/PROTOCOL.md, spec/fixtures) and the r…_
- **G5-062** STILL-TRUE · B · frozen/components.js:1 "// shared/components.js — the component library…" (no FROZEN header); hash-pinned · _`tools/import-v1/frozen/ components.js:20, hierarchy.js:3, blueprint.js:34`: Overclaiming comments in hash-pinned frozen files. Start: one-l…_
- **G5-063** STILL-TRUE · D · translate-v1.js:1 "(anima/main shared/fold.js, extracted to legacy/)"; no legacy/ dir, fold.js beside it · _`tools/import-v1/translate-v1.js:1`: Says the v1 fold was "extracted to legacy/"; lines 10-11 say it is ./fold.js; no legacy/ directory exis…_
- **G5-064** STILL-TRUE · D · ungated.json:69 xrpanels-contract "MERGE … (the 8 contract rows move)"; doesn't mention laser rows at contract :58 · _`ungated.json:68`: Ungated duplicate-claim note should say the contract suite holds the 8 registry rows and the hidden-vs-shown laser rows (…_

### 6 unverified

- **G6-001** STILL-TRUE · A · requestwire.ts:194 `if (verb === "warn") try { ws.send(...modLine(w, c.id, verb, who)) }` runs whether or not :192's loop found a live socket for `who` · _`/warn confirmation is #333's behaviour fix`: Real; a moderator-visible behaviour change. Start: confirm the warning only when a notice was …_
- **G6-002** NEEDS-REPRO · D · coverage gap, not a defect: bench/ (8 files), spec/conformance/reader.py + test_reader.py, spec/*.md prose were only comment-skimmed in #333 · _`bench/ (8 files), spec/conformance/reader.py, test_reader.py, spec/*.md prose`: Only comment-skimmed: bootjank, editworkspace-bench, panelb…_
- **G6-003** STILL-TRUE · C · cdp-pw.mjs:101 `p.args.map((a) => a.value ?? a.description ?? '')` prints an Object arg as "Object"; ungated.json:9 boot-check is red on exactly that ("[boot] ready … Object") · _`cdp-pw.mjs (main path)`: Test weakness. Start: cdp-pw's console text: format an Object arg (a.preview / JSON) like Playwright did, so '[boo…_
- **G6-004** STILL-TRUE · C · cdp-pw.mjs:240 locator has no evaluate/pressSequentially; lite-banner-probe.mjs:93 calls box.pressSequentially; ungated.json:27 lists it red on CDP · _`cdp-pw.mjs (main path)`: Test weakness. Start: the probe is in ungated.json (red on the CDP harness); give cdp-pw locator evaluate/pressSeq…_
- **G6-005** STILL-TRUE · C · cdp-pw.mjs:221 `click: async (sel, { button = 'left' } = {})` ignores timeout; center() waits a fixed 30 s (:145). panels-tour-probe passes {timeout: 3000} · _`cdp-pw.mjs (main path)`: Test weakness. Start: cdp-pw click: honour the timeout option [triaged, not reproduced]._
- **G6-006** NEEDS-REPRO · - · stt.js:147 `rec.start()` on every press (no warm recognizer); the clipping is only inferred · _`client stt.js (PTT captions)`: Inferred, not run: Chrome recognizer cold start on each PTT press may clip the first syllable of each held u…_
- **G6-007** NEEDS-REPRO · D · coverage gap: about 370 CSS comments in client/index.html got a triage pass only · _`client/index.html CSS (~1199,1254,1395,1557,1580,1619,1741,2040,2561)`: About 370 CSS comments got only a triage pass; the long rationale c…_
- **G6-008** STILL-TRUE · C · xrpanels-contract-test.ts:70 hidden-quad pick row runs over test/stubs/xrpanels-domquad-stub.mjs (`domQuadsPick = () => null`, `domQuadsEnabled = () => false`), never the real domquad raycast · _`client/lib/domquad.js (main path)`: Test weakness. Start: run the hidden-panel row against the real domquad raycast, not a stub [triaged, n…_
- **G6-009** STILL-TRUE · C · ttsrow-test.mjs:31 fakes `matchEngine` as onnx&&json boolean; the real one (voiceengines.js:37 + engine-piper score 1 for a lone .onnx) returns piper for a lone .onnx, so ttsrow.js:196's branch is tested against a fake that disagrees · _`client/lib/engine-piper.js (main path)`: Test weakness. Start: import the real matchEngine (engine-piper.js) in the fake, or add a row that…_
- **G6-010** STILL-TRUE · A · flora.js:418 the global-rank (gr) branch `continue`s before :436 `const wantFar = lodForce ? ...`, so forceBladeLod never reaches those tiles (debug diag only) · _`client/lib/flora.js (main path)`: Test weakness. Start: apply lodForce before the global-rank continue in flora.js applyTiles (debug diag o…_
- **G6-011** STILL-TRUE · C · micstate-test.mjs:152,170 `await pause("four-plus 20 ms onset ticks ...", 90)`; PR #349 doesn't touch these lines · _`client/lib/micgate.js (main path)`: Fixed sleep/wall-clock bound (load flake). Start: count observed onset ticks with a bounded wait instea…_
- **G6-012** STILL-TRUE · C · picture-race-probe.ts:88 `settle = (ms = 1500) => setTimeout` used 8x (:115-204); probe is ungated (ungated.json:37) · _`client/lib/pictures.js (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait on the removal/late-load events instead of fixe…_
- **G6-013** GONE · - · WRONG: base.js has no import statements ("base imports NOTHING from the rest of the client", base.js:6), so statuschips' header guard holds · _`client/lib/ui/statuschips.js:20-22`: statuschips now imports base.js (the bus); whether base.js pulls in the engine the header guards again…_
- **G6-014** NEEDS-REPRO · - · vrmic.js:59 `if (preflighting) return 'busy'` drops a second visor press during the permission query; the code has no "busy retry" to cancel, so the row's fix doesn't match the code · _`client/lib/vrmic.js (main path)`: Real race, no cheap unit seam here. Start: let a user's visor click cancel a pending busy retry during th…_
- **G6-015** NEEDS-REPRO · C · can't tell which "hide row" r2-b#319 means: windows.js:377 hide() clears autoHidden; actionbar-test:45 / debug-tabs-test:32 fixtures already carry autoHidden: true · _`client/lib/windows.js (main path)`: Test weakness. Start: give the hide row's fixture autoHidden: true [triaged, not reproduced]._
- **G6-016** STILL-TRUE · B · tools/water/browser-check.ts + controller-check + regression-check deleted in #333 (76d196f6b), nothing back on main; zone-water-check ZM holds only the maths · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: decide with R whether the submarine/water probe returns (ungat…_
- **G6-017** STILL-TRUE · B · tools/bodyscale-probe.mjs deleted; test/client/bodyscale-test.ts covers wire/maths headless but not a presence→remote→reload round trip · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the bodyscale probe as an ungated browser row, or add …_
- **G6-018** STILL-TRUE · B · test/client/xr-frame-clock-test.mjs deleted in #333; xr-session-lifecycle-test has no warm-under-parked-clock row (no "park"/warm match) · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: a headless row that enqueues a warm under a parked XR frame cl…_
- **G6-019** STILL-TRUE · B · tools/xr-eye-viewport-probe.mjs deleted in #333; nothing on main reads the eye viewport · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the eye-viewport probe as an ungated browser row [tria…_
- **G6-020** STILL-TRUE · B · tools/attention-probe.ts deleted; test/client/attention-test.ts is "pure gating plus the real renderer-free chat" (no geometry) · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the attention probe as an ungated browser row, or add …_
- **G6-021** STILL-TRUE · B · tools/chat-catchup-probe.ts deleted; no real reconnect + history-paging test on main (chat-resync-wire-test is ungated on main; hep/remotes-lifecycle gates it but it's a wire stub) · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the chat catch-up probe (real reconnect + history pagi…_
- **G6-022** STILL-TRUE · B · tools/frames-relayout-probe.mjs deleted; no real dock-toggle/drag browser row on main · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the relayout probe (real dock toggle and drag) [triage…_
- **G6-023** STILL-TRUE · B · tools/lantern-probe.mjs deleted; lantern-test.ts drives keys in happy-dom, not the real sky/wave actions · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the lantern probe (real sky/wave actions) [triaged, no…_
- **G6-024** STILL-TRUE · B · tools/library-status-probe.mjs deleted; nothing compares served bytes with the catalog · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the library-status probe (served bytes vs catalog) [tr…_
- **G6-025** STILL-TRUE · B · tools/lod-gate-test.ts deleted; lod-policy/object-lod tests don't pin "larger on disk, smaller on GPU" · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the LOD gate fixture test (larger on disk, smaller on …_
- **G6-026** STILL-TRUE · B · tools/live-contact-test.ts deleted; contact-mutation-test is single-process, no two-agent live row · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the two-agent live-contact test [triaged, not reproduc…_
- **G6-027** STILL-TRUE · B · tools/meadow-grank-probe.mjs deleted; no grassgrank=0 vs default comparison on main · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the meadow probe (grassgrank=0 vs default) [triaged, n…_
- **G6-028** STILL-TRUE · B · tools/pose-release-probe.ts deleted; settled-pose-test is server-side only · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the pose-release browser probe [triaged, not reproduce…_
- **G6-029** STILL-TRUE · B · tools/readhistory-test.ts deleted in #333; no reconnect-tail / fold-boundary read-history test on main (history-request-test is the debug request) · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the read-history test (reconnect tail, fold boundary) …_
- **G6-030** STILL-TRUE · B · tools/puddle-gate-probe.mjs deleted in #333; not back · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the puddle-gate probe [triaged, not reproduced]._
- **G6-031** STILL-TRUE · B · tools/served-path-test.ts absorbed into served-routes-test (e6f797ba4); no test sets PATCH_DIR (grep: only gate/run.ts), so the override + overlay-only model are uncovered · _`deleted in #333's trim`: #333 trim deleted coverage nothing replaces. Start: restore the served-path test (PATCH_DIR override, overlay-only…_
- **G6-032** GONE · - · holds today: the preflight reads only deploy/*.service (deploy-vps.sh:20); the one such unit, eido-chatbridge.service, documents its env file in its header (:3-4); the .templates aren't read · _`deploy/deploy-vps.sh:53`: The refusal text "(its header says what goes in it)" assumes every unit's header documents its env file; never ch…_
- **G6-033** STILL-TRUE · C · the code is bench/loadtest.ts, not the runbook: :128 `reconnFails = specs.filter((s) => s.joinMs === -2)`; a reconnect still pending at :113 keeps the old spec and counts as ok · _`deploy/SHOW_RUNBOOK.md (main path)`: Test weakness. Start: count still-pending reconnects as failures when results are computed [triaged, n…_
- **G6-034** STILL-TRUE · A · pose-clips.ts:12-14 `this.roster ??= fetch(...).then(r.ok ? … : new Map()).catch(() => new Map())`: one failed /animations read is cached empty for the agent's life · _`mcpl agent roster load on main`: Real (a failure handled silently); behaviour change for agents. Start: retry the /animations roster after …_
- **G6-035** STILL-TRUE · B · agent.ts:1200 a failed read sets `bodyH ??= STATURE_FALLBACK; statureFor = null` (retried when the terrain settles), but the agent is never told the stature is a guess · _`mcpl agent stature on main`: Real (a failure handled silently); behaviour change for agents. Start: note the stature as unknown (and retry)…_
- **G6-036** STILL-TRUE · A · agent-flight.ts:225 `await this.a.loadBodyBones();` and then installs the flight with no joined/ws re-check (knockdown has the bodyEpoch guard at :526); PR #348 doesn't add one · _`mcpl/agent.ts (main path)`: Real race, no cheap unit seam here. Start: after the bone read, re-check this.joined/ws before installing the f…_
- **G6-037** STILL-TRUE · B · agent-ground.ts:355 `fallback = (why) => { meshGovernor.fallbacks.set(key, why); … }`: the reason is recorded, but nothing reads meshGovernor.fallbacks (grep: only :41) · _`mcpl/agent.ts (main path)`: Real (a failure handled silently); behaviour change for agents. Start: tell the agent when exact collision geom…_
- **G6-038** STILL-TRUE · C · door-unit-test.ts:257 `Date.now() - t0 < HTTP_READ_MS + 5_000`, a wall-clock maximum · _`mcpl/door-unit-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: replace the wall-clock maxima with event waits or a …_
- **G6-039** STILL-TRUE · C · door-unit-test.ts:90-91 the result of handleTool isn't kept; the row asserts only `!calls.includes("end:replaced")` · _`mcpl/door-unit-test.ts (main path)`: Test weakness. Start: assert the refused loop reply is an error, not only the absence of end:replaced …_
- **G6-040** STILL-TRUE · C · tool-replies-test.ts:143,159 the fakes' puppet() sets `ag.lastRefusal` synchronously, never on a later tick as a WebSocket reply would · _`mcpl/tool-replies-test.ts (main path)`: Test weakness. Start: set lastRefusal on a later tick in the fakes, as a WebSocket reply arrives [t…_
- **G6-041** STILL-TRUE · D · oneshot.ts:15 "Not seen: fs.watch and Worker." while :16 HANDLE regex names Watcher and Worker; the comment and regex disagree (which is right is unchecked) · _`server/oneshot.ts:15`: Says fs.watch and Worker aren't seen while the HANDLE regex names Watcher and Worker; not checked._
- **G6-042** STILL-TRUE · A · rights.js:53 `latestOf` is only exported (:151), with no caller repo-wide; reads.js:28 `const resolve = (...a) => UP.resolve(...a)` has no caller in reads.js · _`shared/protocol/authority/rights.js:54 latestOf, reads.js:28 resolve`: Look unused within the authority files; not checked repo-wide._
- **G6-043** NEEDS-REPRO · D · the comments are still there: view.js:69 "Test fixtures still build the old shape", places.js:11 "anyone with builder rank", occupants.js:72,106 "the maintenance command's lift"; whether each is true wasn't settled · _`shared/protocol/view.js:67-70; shared/places.js:11; shared/protocol/authority/occupants.js:72-73,105-106`: Unverified comment claims: fixtu…_
- **G6-044** NEEDS-REPRO · C · cmfix-4 sub-reader [d] items never re-run (B5/__v1sent, _help.json push/punt, CM6g, SY3 /\byaw\b/, scale G3 filters + MUTANTS) · _`test client B5/__v1sent, _help.json push/punt, CM6g, SY3 yaw regex, scale G3 filters/MUTANTS`: Not re-run (sub-reader [d]): B5 delete or ke…_
- **G6-045** NEEDS-REPRO · C · effective-test.ts:302-312 folds v1 verbs (spawn/comp/motion/mount); whether that join shape is what a v4 agent sees isn't settled by reading · _`test effective-test:302-340`: Join shape not checked; needs someone who knows the v4 join._
- **G6-046** STILL-TRUE · C · ungated.json:3 "modclose-support-test.ts: red: the shared platform's support holders read empty ({}) … still red alone, 11-16"; cause not found · _`test modclose-support`: modclose-support red, not investigated._
- **G6-047** NEEDS-REPRO · D · comment claims in xr-res/xr-dropdown/xr-mirror probes, armsolve, import-golden-check:17 etc. never verified · _`test/client (xr-res/xr-dropdown/xr-mirror probes, armsolve, import-golden-check:17, ammodoll-test, lamp-skin-test, structure-demo, componen…_
- **G6-048** NEEDS-REPRO · C · ammodoll/avatar/held-pose-parity/consent-client/harness tests checked only on cited constants · _`test/client/ammodoll-test.ts, avatar-test.ts, held-pose-parity-test.ts, consent-client-test.ts, harness-test.ts, browser probes`: Thinner c…_
- **G6-049** NEEDS-REPRO · D · about 520 one-line suite descriptions in suites.ts were never each checked · _`test/gate/suites.ts`: About 520 one-line suite descriptions not each checked against their suites._
- **G6-050** NEEDS-REPRO · C · browser suites not run (client-check, build-probe, party-probe, refusedjoin, xss-probe, server-check S5); shiplist-probe stage names after :210 not verified · _`test/protocol browser suites, shiplist-probe.ts:210-1078, pretrans/names-check regex rows`: Not run (client-check, build-probe, party-probe…_
- **G6-051** NEEDS-REPRO · D · numeric comment claims (AS10 ids, AP9 first option, rest tick 24, ±20 m, band figures, ~135 s) unverified · _`test/protocol/{agentshove-check:210, access-panel-probe:133, eidosim-check:26,176}; test/server/{typing-mcpl-test:252, support-lifecycle-te…_
- **G6-052** GONE · - · WRONG: xr_frame_clock.js:32-36 "Cancel reaches both clocks" calls native.caf even after a session cancel succeeds, by design (an id may belong to either clock), so the proposed row would assert a bug · _`the trim`: Test weakness. Start: restore a row where session.cancelAnimationFrame succeeds and native.caf must not be called [triaged, not …_
- **G6-053** GONE · - · whisper was removed (R 10-18): presence-check.ts:83-85 and door-is-error-test.ts:1134 pin "refused as removed", so there is no queueing left to test · _`the trim dropped it`: Test weakness. Start: restore the reconnect scenario: a whisper to an absent recipient is refused, not queued [triage…_
- **G6-054** STILL-TRUE · C · flight-headless-test's `seen.includes('took off')` (befa6ecbc~1:118) has no counterpart: flight-test.ts never asserts the 'took off' event (shared/flight.js:708) · _`the trim merged flight-headless into flight-test and dropped it`: Test weakness. Start: restore the 'took off' event assertion [triaged, no…_
- **G6-055** STILL-TRUE · C · old IM-I6 granted Zed with `sub: "human:discord:9"` and banned without one; pretrans-check K22 (:493-506) has no grant with a sub · _`the trim moved IM-I6 to K22 and lost this case`: Test weakness. Start: restore the IM-I6 case (a grant with a sub, then a ban without one, …_
- **G6-056** STILL-TRUE · B · tools/shadow-fade-probe.mjs deleted; shadow-fade-test.mjs runs over shadow-fade-core-stub (no real WGSL pipeline) · _`the trim replaced it with a stub-renderer test`: #333 trim deleted coverage nothing replaces. Start: restore the shadow-fade browser probe …_
- **G6-057** FIXED-ON-MAIN · - · 769a09ba6 (#336): sfu-mic-gated-test.mjs runs the gated lane and asserts each sender path is handed gateFor's track, not the device's (red on `const s = raw`) · _`the wiring check was deleted in #333's trim`: Test weakness. Start: a transport row that the SFU publishes gateFor's return, on a distinct-…_
- **G6-058** STILL-TRUE · C · actionbar-test.ts:118 `f._state.w = 352`, and no fixture puts the bar by a rail where min(saved, room) < 352 · _`tools/actionbar-test.ts (main path)`: Test weakness. Start: place the bar beside a rail wide enough that min(saved, room) < 352 [triaged, n…_
- **G6-059** STILL-TRUE · C · agent-mesh-collision-test.ts:207 `await pause("the pen's model download, held up", 2500)` · _`tools/agent-mesh-collision-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the walk to be planned instead …_
- **G6-060** STILL-TRUE · C · ammodoll-test.ts:592-598 steps to rd.done or 900 and checks only `under > 0.25`; no per-yaw capture or terrain contact assert, so a doll that never fell passes · _`tools/ammodoll-test.ts (main path)`: Test weakness. Start: assert capture and terrain contact per yaw before the burial check [triaged, not…_
- **G6-061** STILL-TRUE · C · ammodoll-test.ts:621-626 face-plant judges `rd.p.head?.y` with no check that rd.done is set or the body lies prone · _`tools/ammodoll-test.ts (main path)`: Test weakness. Start: require a completed, prone fall before judging clearance [triaged, not reproduce…_
- **G6-062** STILL-TRUE · C · blueprint-test.ts:90 `!E()[partOf(E(), 'lamp-1', 'bulb')]`: after undo partOf finds nothing, so E()[undefined] passes whatever happened to the bulb · _`tools/blueprint-test.ts (main path)`: Test weakness. Start: capture the bulb's id before undo and assert that id is gone [triaged, not repr…_
- **G6-063** STILL-TRUE · C · boot-check.mjs:167 `setTimeout(r, 900)`, :208 `setTimeout(r, 1200)` before checkGeometry · _`tools/boot-check.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the bar's layout / resize handling instead of…_
- **G6-064** STILL-TRUE · C · boot-check.mjs:131 `const rs = g.rects ?? []`: empty rects give no pairs and pass · _`tools/boot-check.mjs (main path)`: Test weakness. Start: require non-empty rects (chat at least) before checkGeometry [triaged, not reprodu…_
- **G6-065** STILL-TRUE · C · buildcheck-route-test.ts:104 `await sleep(1500)` before counting the burst's 429s · _`tools/buildcheck-route-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: await the eleventh response instead of sleep…_
- **G6-066** STILL-TRUE · C · captions-test.ts:24 every fixture is a `window:` value; no `line:`-only (today's shape, captions.js:145) fixture for describeCaptions/captionsDetail · _`tools/captions-test.ts (main path)`: Test weakness. Start: add a fixture with only a `line` (no window) for describeCaptions/captionsDetail…_
- **G6-067** STILL-TRUE · C · chat-log-test.ts:222-225 `selfRow?.dispatchEvent(...)`: if no .self row exists, "double-clicking YOURSELF does nothing" passes · _`tools/chat-log-test.ts (main path)`: Test weakness. Start: assert the self row exists before the double-click [triaged, not reproduced]._
- **G6-068** STILL-TRUE · C · door-cap-gate-live-test.mjs:398 `await pause("a signal already in flight lands", 1000)` after the withdrawal · _`tools/door-cap-gate-live-test.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for an end-of-stream marker after wi…_
- **G6-069** STILL-TRUE · C · door-cap-gate-live-test.mjs:376 `typingRaised(full, 1500)` and :421 `pause(..., 1500)` are fixed windows · _`tools/door-cap-gate-live-test.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier (a later frame) instead of 1.5 s …_
- **G6-070** STILL-TRUE · C · door-wording-test.ts:734 `"taken-over": (ws) => { ws.send(snapshot()); setTimeout(() => ws.close(4002, …), 200); }` · _`tools/door-wording-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: have the fake send 4002 after the agent reports …_
- **G6-071** STILL-TRUE · C · door-wording-test.ts:263 `… && Date.now() - t0 < 3000` (budgetMs 1000 + grace 500) · _`tools/door-wording-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: widen or remove the wall limits (they test timer…_
- **G6-072** STILL-TRUE · C · door-wording-test.ts:64 `if (follow === "hang") return new Promise(() => {})`: the fake doesn't record that the hang branch ran · _`tools/door-wording-test.ts (main path)`: Test weakness. Start: have the fake record entering its hang branch and assert it [triaged, not re…_
- **G6-073** STILL-TRUE · C · the same :263 wall bound on the screenshot hang; the outcome is timed, not settled by event · _`tools/door-wording-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound on outcome, not wall time; settle by event…_
- **G6-074** STILL-TRUE · C · door-wording-test.ts:742 the restart fake closes 1001 at 300 ms and answers at 9000 ms; the interruption window is fixed timers · _`tools/door-wording-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: widen or event-drive the interruption window [tr…_
- **G6-075** STILL-TRUE · C · editor-range-test.ts:102,104 labels say "its src still commits" but assert only `errors.length > 0 && x.v !== 0` · _`tools/editor-range-test.ts (main path)`: Test weakness. Start: assert the valid src was written alongside the refused width/radius [triaged…_
- **G6-076** STILL-TRUE · C · editschema-test.ts:477 `if (!g) { rowless.push(…); continue; }`: rowless fields are only printed in F2a's label, never failed (not changed by the post-#333 additions) · _`tools/editschema-test.ts (main path)`: Test weakness. Start: fail when a descriptor-backed row is rowless (or list the expected rowless set…_
- **G6-077** STILL-TRUE · C · effective-test.ts:352-360 B1's expected phase is hand-computed from `t0 = Date.now()`; look() runs later, so the phase drifts under load (period 20 s, the text match is to 0.1 m) · _`tools/effective-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: evaluate against the sequencer clock sampled at loo…_
- **G6-078** STILL-TRUE · C · effective-test.ts:75-76 `if (live && entry.verb === "comp") A.onThingChange(...)`: folded replay never calls the handler, while agent.ts:1129 calls onThingChange(c, …, live=false) · _`tools/effective-test.ts (main path)`: Test weakness. Start: have the replay fake call the handler with live:false, as a real replay does [t…_
- **G6-079** STILL-TRUE · C · flight-exit-test.ts:253-261 `const t0 = Date.now(); … setTimeout(go, 700) … landedAt < 1000`: wall-clock deadline row (#348 edits this file, not these lines) · _`tools/flight-exit-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound on simulated time, not wall time [triaged, …_
- **G6-080** STILL-TRUE · C · flight-test.ts:1274-1275 stubs `ag.door`/`ag.say` only; agent.ts:2537 `request(verb…)` unstubbed. Also vacuous today: agent-flight.ts:152 flightEvent is an empty body · _`tools/flight-test.ts (main path)`: Test weakness. Start: stub request as well as say (or make the agent joined) so a resident say via reque…_
- **G6-081** STILL-TRUE · C · main's "the dead hand-merge is gone" (!/net\.myRights = \{ \.\.\.net\.myRights, \.\.\.worldRoles/ in client/lib/world.js) is absent from test/client/flight-test.ts; world.js still exists · _`tools/flight-test.ts (main path)`: Test weakness. Start: restore main's negative check that a world role update isn't merged into net.myRig…_
- **G6-082** STILL-TRUE · C · framebudget-test.mjs:152 `await settle(300); rafCalls = 0; await fb.nextFrame();`: the hidden-loop row is judged after a 300 ms wall settle · _`tools/framebudget-test.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: inject the clock into the hidden-loop row [triag…_
- **G6-083** STILL-TRUE · C · heightmap-readiness-test.ts:59-63 `const beforePending = routeGrid(); … whilePending === beforePending`: passes undefined === undefined if there's no cache · _`tools/heightmap-readiness-test.ts (main path)`: Test weakness. Start: assert a cache exists (defined) before comparing identities [triaged,…_
- **G6-084** STILL-TRUE · C · join-rfc005-test.ts:781 `await pause("…must still be open after it", 500)` before the readyState===OPEN check (the row's "close event" is an absence window) · _`tools/join-rfc005.test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the close event instead of 500 ms [triag…_
- **G6-085** STILL-TRUE · C · join-rfc005-test.ts:827-830 "any such write would be on disk here": only the final state file is read for a -1 watermark · _`tools/join-rfc005.test.ts (main path)`: Test weakness. Start: record every persisted watermark, not only the final file [triaged, not repro…_
- **G6-086** STILL-TRUE · C · knockdown-test.ts:166-168 `await pause(…, 2500); check(… ag3.pins.size === 1 && ag3.pos.y > -0.3)`: no sim-progress check after the nail · _`tools/knockdown-test.ts (main path)`: Test weakness. Start: after the nail, step the sim N more ticks and assert the body stays pinned and …_
- **G6-087** STILL-TRUE · C · old file folded into test/client/bodygate-test.mjs (d1f33d4ab, before #333); its :35/:44/:50/:57 still judge on wall time (`ms < 50`, `ms >= 100 && ms < 1000`) · _`tools/loadgate-boundary-test.mjs (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound on outcome, not 50 ms / 1 s wall [tr…_
- **G6-088** STILL-TRUE · C · one-libvips-test.ts:132-135 `sharp(...).metadata()` under the label "decodes for real, not just the right header": reads the header only · _`tools/one-libvips-test.ts (main path)`: Test weakness. Start: decode the pixels (sharp .raw()) not only the header [triaged, not reproduced…_
- **G6-089** STILL-TRUE · C · panels-tour-probe.mjs:34 splash wait; ungated.json:34 records it as red on the CDP harness ("never became true within 120000 ms") · _`tools/panels-tour-probe.mjs (main path)`: Test weakness. Start: the probe is in ungated.json; give its splash wait a condition the CDP harn…_
- **G6-090** STILL-TRUE · C · probe-harness.mjs:122-126 says waitJoined resolves to the reload list and "a probe checks the list is empty"; picture-editor-probe.ts:87 and picture-race-probe.ts:64 `await waitJoined(pg);` discard it · _`tools/picture-editor-probe.ts (main path)`: Test weakness. Start: inspect the reload array the harness returns in picture-editor and pictur…_
- **G6-091** STILL-TRUE · C · access-check.ts:241 `until: Date.now() + 2500` is set before the holder's join and the notice wait: a slow join eats the window · _`tools/protocol/access-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: set the grant with room for the join, or fre…_
- **G6-092** STILL-TRUE · C · agentshove-check.ts:200-204 AS8: `const tA = T(await wA)` is only checked negatively (!/solid…/); the first walk's outcome is never asserted · _`tools/protocol/agentshove-check.ts (main path)`: Test weakness. Start: assert the second move reached the crate (or failed with its code) […_
- **G6-093** STILL-TRUE · C · agentshove-check.ts:236-240 AS16 asserts s1/s2 ok and the walk arrived; nothing shows the track was spent (a too-fast "not yet" happened) · _`tools/protocol/agentshove-check.ts (main path)`: Test weakness. Start: assert a too-fast refusal occurred before the retry [triaged, not re…_
- **G6-094** STILL-TRUE · C · agenttools-check.ts:216 `await pause("refused creates have had their chance to mint something (they must not)", 300)` · _`tools/protocol/agenttools-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier after the refused create instead…_
- **G6-095** STILL-TRUE · C · agenttools-check.ts:447 `tryUntil("the drop counted one try", () => rid.redial?.tries === 1, {ms:1500, step:5})`: samples a transient count (its comment says so) · _`tools/protocol/agenttools-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: observe tries via an event, not a sample…_
- **G6-096** STILL-TRUE · C · authority-check.ts:1853 `ok(ms < 2000 && UP.guess(...)…, "G1 … in under 2 s")`: wall bound only · _`tools/protocol/authority-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound G1 on counted work; keep wall time …_
- **G6-097** STILL-TRUE · C · authority-check.ts:608-613 RD1: c/set/undo results never asserted (no ok on the create, the set, or the undo's conflict) · _`tools/protocol/authority-check.ts (main path)`: Test weakness. Start: assert the setup writes and the undo's purged-value conflict [triaged…_
- **G6-098** GONE · - · WRONG: P6c already covers PNG and JPEG zero sizes: batch2-check.ts:293 `o.png0 === null && o.jpg0 === null` beside the WebP case · _`tools/protocol/batch2-check.ts (main path)`: Test weakness. Start: P6c: add zero-size PNG/JPEG cases, not only WebP [triaged, not reproduce…_
- **G6-099** STILL-TRUE · C · client-check.ts:434 `const setT = disk().entities[...]?.c.transform` is read right after F4's act wait, not after the change entry it should mirror · _`tools/protocol/client-check.ts (main path)`: Test weakness. Start: wait for the change entry (not the request) before reading setT [triaged…_
- **G6-100** STILL-TRUE · C · client-check.ts:260 `await pause("past the copy's 400 ms select, and its reply", 1500)` · _`tools/protocol/client-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the authority reply before checking…_
- **G6-101** STILL-TRUE · C · client-check.ts:220 `await sleep(1500)` before X2; :450 F7 `(await sleep(600), myActs().length === n0)` · _`tools/protocol/client-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier (a later reply) instead of 1.5 s / 6…_
- **G6-102** STILL-TRUE · C · client-check.ts:632-636 `hierDo('open'…); await sleep(300)`, `hierDo('filter'…); await sleep(400)`, `clickRow…; await sleep(400)` (the inspector/hierarchy repaint waits) · _`tools/protocol/client-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the inspector's repaint marker inst…_
- **G6-103** STILL-TRUE · C · client-check.ts:1085 `await waitFor(...net.status === 'rejected', 5000);`: the result is discarded, never asserted before CP10's say · _`tools/protocol/client-check.ts (main path)`: Test weakness. Start: assert the client entered the non-retry state before the offline say [tr…_
- **G6-104** STILL-TRUE · C · fork-reset-check.ts:182-184 eight creates against ACT_RATE=5 on the wall clock, `firstRate <= 5`: slow creates spread across the window · _`tools/protocol/fork-reset-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: freeze the authority's rate clock in the…_
- **G6-105** STILL-TRUE · C · grab-check.ts:6-8 header: "--control … Broken today: the base predates shared/protocol/, so it reports 'no case ran'"; M4 has no grab path at that base (hep/stale-mutants fixes --mutants only) · _`tools/protocol/grab-check.ts (main path)`: Test weakness. Start: give M4's control tree a grab path (or skip M4 at that base with a stated …_
- **G6-106** STILL-TRUE · C · hello-refused-check.ts:31-33 HR3 `/case 'refused'/.test(net) && … /refusalWords/.test(cap)`: a source grep, nothing runs · _`tools/protocol/hello-refused-check.ts (main path)`: Test weakness. Start: HR3: execute the refusal paths instead of grepping for their stri…_
- **G6-107** STILL-TRUE · C · identity-check.ts:177 `const j2 = await t1.join("orchard", "Wren", { agentToken: "tok-wren" });`: j2.snapshot.you is never asserted before C2 compares you(j3) with you(j1) · _`tools/protocol/identity-check.ts (main path)`: Test weakness. Start: assert j2 resolved to wren's identity (its snapshot.you) before C2 com…_
- **G6-108** STILL-TRUE · C · identity-check.ts:283-284 waits for "an error" on fern and vis; their refusal codes are never checked · _`tools/protocol/identity-check.ts (main path)`: Test weakness. Start: assert both non-owner requests were refused with their codes [triaged,…_
- **G6-109** STILL-TRUE · C · ids-check.ts:215-219 H5's title says "no 'show id' button" but nothing checks for its absence. Scope it to the inspector: the Hierarchy's 'show ids' option (panels.js:150) exists on purpose · _`tools/protocol/ids-check.ts (main path)`: Test weakness. Start: restore main's H5 absence check (no showid button / showId toggle) [triaged…_
- **G6-110** STILL-TRUE · C · names-check.ts:532-536 K4: `g`/`st` only need /^refused/; the cup's create isn't asserted and the refusal needn't name 'live' · _`tools/protocol/names-check.ts (main path)`: Test weakness. Start: assert the cup exists and the refusal names the reserved 'live' [triaged,…_
- **G6-111** STILL-TRUE · C · party-probe.ts:295 `const vic = guest("vicky"); await vic.join(); await sleep(800);`: vicky's presence in the page is never confirmed before the frameErrs read · _`tools/protocol/party-probe.ts (main path)`: Test weakness. Start: assert vicky's presence reached the browser before reading the error list…_
- **G6-112** STILL-TRUE · C · reset-race-check.ts:186-187 DW1 counts `synced++` and never records order against the rename · _`tools/protocol/reset-race-check.ts (main path)`: Test weakness. Start: DW1: record the sync/rename order and assert sync precedes rename [t…_
- **G6-113** GONE · - · WRONG: SR4 already waits for the first request to enter the stub, at reset-race-check.ts:114 `await tryUntil("the grant is inside the await", () => entered > e0…)` (that wait's result is unasserted, a 1-line nit) · _`tools/protocol/reset-race-check.ts (main path)`: Test weakness. Start: wait until the first request entered the stub before queuing whois […_
- **G6-114** STILL-TRUE · C · roles-check.ts:571-573 V10 `good: (o) => o.olive === "owner"`: whether the reactions set and the use reached its refusal is never asserted · _`tools/protocol/roles-check.ts (main path)`: Test weakness. Start: assert reactions.coup installed and the use reached its refusal [triaged,…_
- **G6-115** STILL-TRUE · C · roles-check.ts:554-558 K5 `body: !!s.w().presence.bodies.vic` false passes even if the setup move never made a body · _`tools/protocol/roles-check.ts (main path)`: Test weakness. Start: assert each setup move created a presence body [triaged, not reproduced]._
- **G6-116** NEEDS-REPRO · C · roles-check.ts:148-160 --control archives BASE's shared/+server/ and refuses an empty run; whether BASE's imports load can't be decided by reading · _`tools/protocol/roles-check.ts (main path)`: Test weakness. Start: pick a control base whose imports load, or guard the imports (as #65's co…_
- **G6-117** STILL-TRUE · C · roles-check.ts:559-561 V7 never asserts the mute succeeded or that the say was refused 'muted'. hep/stale-mutants rewrites V7's check (recorded) but not this; add it there · _`tools/protocol/roles-check.ts (main path)`: Test weakness. Start: assert the mute succeeded and the say was refused 'muted' [triaged, not r…_
- **G6-118** STILL-TRUE · C · scale-check.ts:104-106 `// a mutant whose cases can't finish in MUTANT_MS is as red as one that fails them` / `redIds = r.timedOut ? cases : …` · _`tools/protocol/scale-check.ts (main path)`: Test weakness. Start: count a mutant whose run timed out as 'unknown', not as all its cases red…_
- **G6-119** STILL-TRUE · C · scale-check.ts rows judged on wall-time growth (S-rows); hep/place-growth adds one counted-work row (S7, whole-world reads/copies) but the others stay wall-bound · _`tools/protocol/scale-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: judge the scale rows on counted work, keep th…_
- **G6-120** STILL-TRUE · C · scale-check.ts:422 I4 good `(o.skipped === true && !argv.includes("--tree"))||…`: under --tree (the mutant run) a missing library makes I4 red, so the catalogue mutant "passes" with no library · _`tools/protocol/scale-check.ts (main path)`: Test weakness. Start: have the catalogue mutant's row ignore I4 when the library is absent (as …_
- **G6-121** STILL-TRUE · C · scratchworld.ts:8 `import { LAB_CATALOGUE } from "./labmodels.js";`: the catalogue is the running checkout's, not the tree under test's (a design choice, as the row says) · _`tools/protocol/scratchworld.ts (main path)`: A design choice, not a bug. Start: compare runs with the catalogue of the checkout under test,…_
- **G6-122** STILL-TRUE · C · scripts-check.ts isolation rows: `x.ms < 700 && x.other && x.otherMs < 150` (performance.now wall bounds) · _`tools/protocol/scripts-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: bound isolation rows on fuel/duty, wall as …_
- **G6-123** STILL-TRUE · C · server-check.ts:552 and :665 `await tryUntil("Ann is sent the label's entry", …)` results unasserted; S8's `.every(...)` passes on an empty log · _`tools/protocol/server-check.ts (main path)`: Test weakness. Start: assert each waitFor returned true (the log reached Bob live) before S8/S…_
- **G6-124** STILL-TRUE · C · server-check.ts:326 `await pause("a kick that removed nobody has had its chance…", 250)`; :395 the same for a second unban · _`tools/protocol/server-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier: a later broadcast Vic must receive …_
- **G6-125** STILL-TRUE · C · server-check.ts:345 and :574 `await pause("a second copy would arrive within the old window", 400)` · _`tools/protocol/server-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier after the duplicate (a following fra…_
- **G6-126** STILL-TRUE · C · server-check.ts:607-610 waits on `!bot.pendingCount` (the bot's queue), then reads own's replica `heldBy(own)?.view()` · _`tools/protocol/server-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait on the owner's socket receiving the cap…_
- **G6-127** STILL-TRUE · C · shiplist-probe.ts:321 `await waitFor(...mine().includes('cuball'), 4000); await sleep(800);`: the pickup's result is discarded before CU7 · _`tools/protocol/shiplist-probe.ts (main path)`: Test weakness. Start: assert the first click picked the crate up before CU7's put-down [tria…_
- **G6-128** STILL-TRUE · C · soundclock-check.ts:26-31 `CLK.noteServerTime(Date.now() + 60_000)` … `Math.abs(at - 5) < 0.5`: wall clock with a 0.5 s tolerance · _`tools/protocol/soundclock-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: inject the clock into playheadOf instead…_
- **G6-129** STILL-TRUE · C · statecache-check.ts:203-204 `agreed === true && maxLag * 10 < tookMs`: judged on the largest wall gap (relative) · _`tools/protocol/statecache-check.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: judge SC11 on CPU time or the off-thread…_
- **G6-130** STILL-TRUE · C · statecache-check.ts:120-121 `Bun.spawnSync(...)`; `if (p.stdout…pop() === base) still.push(f)`: a child that crashed (empty stdout) counts as "key changed" · _`tools/protocol/statecache-check.ts (main path)`: Test weakness. Start: check each spawned process's exit status before comparing its key [t…_
- **G6-131** STILL-TRUE · D · rag-tune.mjs:1 "against the whole shipped fleet" but :31 `const FLEET = rigs()...` (no libraryRigs()) · _`tools/rag-tune.mjs (main path)`: Test weakness. Start: rag-tune's rigs mode: include libraryRigs() (or say in its header that the default a…_
- **G6-132** STILL-TRUE · C · seat-lifecycle-test.ts:263 `tryUntil("probebot's correction stops", …, { ms: 12000 })`: invalidation after avatar-updated is allowed 12 s · _`tools/seat-lifecycle-test.ts (main path)`: Test weakness. Start: assert invalidation within a short bound after avatar-updated [triaged, no…_
- **G6-133** GONE · - · reading: settings-panels-test.ts:343 `await tick();` follows makeSection, and the setup row checks World is built and auto-hidden before the vp() resizes (medium confidence) · _`tools/settings-panels-test.ts (main path)`: Test weakness. Start: await the registration timer (a flush) before the resizes, so ensureTab i…_
- **G6-134** STILL-TRUE · C · sfu-adapter-test.ts:240 and :254 `await pause("the negotiation runs to where an offer would go", 600)` · _`tools/sfu-adapter-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for setLocalDescription/route events instead…_
- **G6-135** STILL-TRUE · C · sfu-test.ts:80 `await tryUntil(…got >= n)` (no throw on a short count) then `return …forwarded - f0`: with zero ingress the negative rows' `fwd === 0` still pass. Same file as AMB q2#401 · _`tools/sfu-test.ts (main path)`: Test weakness. Start: assert ingress (packets received) before reading forwardedWhile in each negative row …_
- **G6-136** STILL-TRUE · C · sfu-verb-gate-test.mjs:25-28 slices the verb body by indentation and `GATE.test(body)`: a regex over source · _`tools/sfu-verb-gate-test.mjs (main path)`: Test weakness. Start: replace the regex with an executed spectator sfu-pos that must be refused …_
- **G6-137** STILL-TRUE · C · sky-lifecycle-test.mjs:276-277 `BAKE.fail = 1; leave(); …setCloudQuality('low'); enter();`: the failing bake is set up outside XR, not held and released inside the session · _`tools/sky-lifecycle-test.mjs (main path)`: Test weakness. Start: gate the bake, enter XR while it is held, then release it (the row's own s…_
- **G6-138** STILL-TRUE · C · sky-lifecycle-test.mjs:241 `liveInHeadset().length === 0`: no row requires any presenting frames to have been sampled · _`tools/sky-lifecycle-test.mjs (main path)`: Test weakness. Start: record presenting frames for both sessions and require some before asserti…_
- **G6-139** STILL-TRUE · C · skywatch-test.ts:80-82 "authored-only static sky never speaks" `events.length === 0` with no check that skyState was installed · _`tools/skywatch-test.ts (main path)`: Test weakness. Start: assert the agent installed skyState before calling checkSky [triaged, not reprod…_
- **G6-140** STILL-TRUE · C · stdio-door-test.ts:149 `await new Response(child.stderr).text()` runs only in the catch, after the RPC timeout (up to 60 s) · _`tools/stdio-door-test.ts (main path)`: Test weakness. Start: race the stderr read against the RPC timeout [triaged, not reproduced]._
- **G6-141** STILL-TRUE · C · store-variants-test.ts:624 and :648 `await sleep(1500);` · _`tools/store-variants-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the optimizer queue to drain instead …_
- **G6-142** STILL-TRUE · C · structure-threshold-test.ts:236-238 `const old=b.walkTo(-3,-3,true); const result=await walk(b,…)`: the first walk is never shown to have started · _`tools/structure-threshold-test.ts (main path)`: Test weakness. Start: assert the first walk started (a target or legs) before the sealed re…_
- **G6-143** STILL-TRUE · C · support-lifecycle-test.ts:159 `await sleep(2200)`, :202 `await sleep(600)`, :248-250 `await sleep(1200)` around spawn/place · _`tools/support-lifecycle-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the spawn/place to land (replica h…_
- **G6-144** STILL-TRUE · C · support-lifecycle-test.ts:323 `await sleep(1500); // its support is registered`: asserted by comment only, before the no-leak row · _`tools/support-lifecycle-test.ts (main path)`: Test weakness. Start: assert support registered before the cross-world no-leak check [triaged…_
- **G6-145** STILL-TRUE · C · typing-mcpl-test.ts:178-200 repeated `await sleep(600);` no-dots windows · _`tools/typing-mcpl.test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: replace the 600 ms no-dots sleeps with a barrier …_
- **G6-146** STILL-TRUE · C · typing-mcpl-test.ts:144-148 control() (:110-112) leaves its own typing frame in `seen`, so "the dots are up again before the raw say" is already true before the new start · _`tools/typing-mcpl.test.ts (main path)`: Test weakness. Start: clear frames before the second start, so the setup check needs a new frame [t…_
- **G6-147** STILL-TRUE · C · typing-relay-test.ts:67-70 `while (performance.now() < end) { await pause(…, REFRESH); if (!r.active) lapsed = true; …}` · _`tools/typing-relay-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: judge refresh gaps on the host's own schedule, n…_
- **G6-148** STILL-TRUE · C · underwater-wire-test.ts:35 `b.ws.send(...pose...);await sleep(200);` before the absence assert · _`tools/underwater-wire-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: barrier after the invalid frame instead of 20…_
- **G6-149** STILL-TRUE · C · water-lifecycle-test.ts:71 `await pause("…and the answer handed back", 100);` · _`tools/water-lifecycle-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait on the old continuation's settle instead…_
- **G6-150** STILL-TRUE · C · water-lifecycle-test.ts:105 `await pause("the re-measure's download fails first", 100);`: the failure is never confirmed before `down = false` · _`tools/water-lifecycle-test.ts (main path)`: Fixed sleep/wall-clock bound (load flake). Start: wait for the server to see the pending read b…_
- **G6-151** GONE · - · test/client/models-field-test.ts launches no browser (no puppeteer/playwright/chromium); tools/water/README.md:163-164 names fog-mask-check (Chromium) and gpu-test (WebGPU), which is accurate · _`tools/water/README.md:163`: Unverified whether models-field-test launches a browser; the README now says only gpu-test needs WebGPU and a p…_
- **G6-152** NEEDS-REPRO · D · a review-coverage note, not a defect: tools/world.ts, operator/, surface-parity.ts, glb2vrm.ts, assets/, water/, import-v1/ all exist; only their headers were read · _`tools/world.ts, tools/operator/*, tools/surface-parity.ts, tools/glb2vrm.ts, tools/assets/*, tools/water/*, tools/import-v1/*`: Headers and…_
- **G6-153** STILL-TRUE · C · xr-mirror-probe.mjs:63 `liveAcrossShot = after.passes > passesBefore && !after.killed`; :100 `!slow.liveAcrossShot` is trivially true once killed (vacuous) · _`tools/xr-mirror-probe.mjs (main path)`: Test weakness. Start: after the killswitch, compare two screenshots a few frames apart (or count re…_

### ambiguous

- **AMB-001** STILL-TRUE · C · half: heightmap-route/navgrid now count probes/statuses; authority-check.ts:1853 G1 still "ms < 2000" · _`authority-check G1 :1787, heightmap-route :40, navgrid-test :111/:122`: Wall-clock bounds named in M10; trim lists M10 applied but its seam…_
- **AMB-002** STILL-TRUE · B · lane c copy is on main as 1d679943b (c0081e024 is the lane-branch hash); no record of R's eye; change-text.md half = PR body, not in tree · _`client player-facing copy (c0081e024: 395,399,402,405,414,417,419,421,422,423,424); change-text.md:58`: lane c's player-copy changes wait f…_
- **AMB-003** STILL-TRUE · B · deploy-vps.sh:25 "plain EnvironmentFile=<path> lines only: a "-" prefix, quotes or several paths…are not parsed"; both units use plain form · _`deploy/deploy-vps.sh:51`: The new EnvironmentFile preflight parses only plain `EnvironmentFile=<path>` lines (no `-` prefix, quotes or seve…_
- **AMB-004** FIXED-ON-MAIN · - · inside #333: presence-check has no sleeps (tryUntil); reach-order :31, animnames-retry :15, dismount-height :82 all tryUntil · _`presence-check (9 sleeps), reach-order :31, animnames-retry :15, dismount-height :80`: Fixed sleeps listed in M11 but not in trim's done li…_
- **AMB-005** STILL-TRUE · D · axes.js:2 "the editor … take[s] all six"; editschema.js:584 openable hinge uses POSITIVE_AXES (editor partly positive-only); pinned by axes-test · _`shared/axes.js:2`: "the editor takes all six" is wrong (only the motion writer does); slice c had full shared/ coverage, unclear if fixed._
- **AMB-006** FIXED-ON-MAIN · - · no "x y z -x -y -z" message left in shared/editschema.js (fixed by #333 or after; commit not pinned) · _`shared/editschema.js:1309`: openable-axis error lists "x y z -x -y -z" but the door refuses signed letters; r2-a#26 limited signed letters,…_
- **AMB-007** FIXED-ON-MAIN · - · inside #333: kernelspec.js:29 one docblock on KERNEL_COMPONENTS · _`shared/protocol/kernelspec.js:28-29`: two docblocks on KERNEL_COMPONENTS; the first ("trial-kernel") is stale; slice c likely fixed._
- **AMB-008** GONE · - · WRONG premise: test/fixtures/flight-fixture.ts exists; flight-test.ts:480 cite is right; fixture json read, the gitignored vrm isn't needed · _`test/client/flight-test.ts:484`: Comment cites bun test/fixtures/flight-fixture.ts which the tests lane said does not exist; other files re…_
- **AMB-009** FIXED-ON-MAIN · - · inside #333: "both trees" no longer in grass-quality-test.ts (labels say "this tree") · _`test/client/grass-quality-test.ts:24,63,183,210`: "both trees" still in a comment and printed labels after #782, though the A/B can't run o…_
- **AMB-010** FIXED-ON-MAIN · - · inside #333: heading :128 now backed by DOM-build row + per-quad paint rows (target, value, words) · _`test/client/panels-schema-test.ts:127`: Heading "every WIDGETS entry draws on every surface" overclaims; #478 and r2 c936fb8bf added paint …_
- **AMB-011** NEEDS-REPRO · C · door-is-error partial-edit case unconfirmed; repro: an edit tool batch with one valid + one refused op, read whether anything was written and isError set · _`test/mcpl/door-is-error-test.ts:6`: lane did not confirm the partial-edit case of door-is-error (assumes authority accepts/refuses batch wh…_
- **AMB-012** STILL-TRUE · C · mover-check.ts:45 D1 still regex-matches old text ("running \? 4\.0 : 1\.55") as negatives · _`test/protocol/mover-check.ts:48`: Negative-of-old-text clause listed in M12; not in trim's applied or kept lists._
- **AMB-013** STILL-TRUE · C · names-check.ts keeps source-reading rows (e.g. :64 '"/worlds sorts by kind", "server/routes.ts"'); W1 (:319) alongside AT12 · _`test/protocol/names-check.ts source rows`: 13 of 58 rows read source only; W1 duplicates agenttools AT12; trim kept them without stating po…_
- **AMB-014** FIXED-ON-MAIN · - · inside #333: scripts-check.ts:101 and :145 anchors both resolve (1 hit each in authority/use.js, authority/scripts.js) · _`test/protocol/scripts-check.ts (imported binding, W4)`: "imported binding says re-install" and W4 anchors don't resolve (verb to op); mutan…_
- **AMB-015** FIXED-ON-MAIN · - · inside #333: smoke became test/server/sfu-browser-probe.mjs (1f41c6cae); :8,:17,:30 say `bun` · _`test/server/sfu-browser-smoke.mjs:17, :31`: Said `node ...` in q2's worktree; q1 #177 changed them to `bun` on its own branch. Check that i…_
- **AMB-016** STILL-TRUE · C · sfu-test.ts:81 `await tryUntil(...got >= n)` returns undefined on timeout ("a short count, not a throw"), so fail-closed `fwd === 0` rows pass when nothing reached ingress; tests lane is right · _`test/server/sfu-test.ts:89 (forwardedWhile)`: until→tryUntil was applied by the intro lane (50d577707), but the tests lane judged it a weak…_
- **AMB-017** FIXED-ON-MAIN · - · inside #333: "one place per thing" no longer in editschema-test.ts or hierarchy-test.ts · _`test/shared/editschema-test.ts:369; hierarchy-test.ts:43`: still say "one place per thing" (rule removed 11-05); slice f/g full read likely…_
- **AMB-018** FIXED-ON-MAIN · - · inside #333: mv-module.ts:72 tries .ts/.js/.mjs for an extensionless specifier ("./foo for foo.ts") · _`tools/mv-module.ts moved() (:7-8, :111)`: An extensionless relative import (`./foo`) isn't rewritten; only the closing check reports it. Fo…_
- **AMB-019** FIXED-ON-MAIN · - · inside #333: typing-relay-test gated (suites.ts), waits are wait.ts pause() with reasons (:29,:43,:69,:105) · _`typing-relay-test (ungated.json:76)`: Neither typing test ran in main's gate. Gate typing-relay-test (it passes) once its 6 fixed waits are…_

### PR text

- **PRT-001** STILL-TRUE · D · record uncorrected: a08c5cead (on main) message lists lod-look-probe under "Assert nothing"; commit text can't change, only a follow-up note · _`?`: The a08c5cead "Assert nothing" list wrongly includes tools/lod-look-probe.mjs, which had an opt-in LOD_LOOK_MAX gate; corrected line dr…_
- **PRT-002** STILL-TRUE · D · record uncorrected: a08c5cead lists sky-flip-probe under "Assert nothing" · _`?`: a08c5cead commit text lists tools/sky-flip-probe.mjs under 'Assert nothing'; corrected line drafted for the PR body if the owner wants …_
- **PRT-003** GONE · - · the #333 body has no serverNow wording; nothing to correct · _`change-text.md:38 (PR description)`: Bot cited PR-description wording for finding 20 (serverNow); not in tree, wording is the PR author's._
- **PRT-004** STILL-TRUE · D · #333 body never mentions SFU sends gated on joined; voicesfubridge.js:16 `const send = (o) => { sendJoined(o); };` · _`client/lib/audio/voicesfubridge.js:16`: SFU sends now gated on joined (main sent on any open socket); a behaviour change not in the descrip…_
- **PRT-005** FIXED-ON-MAIN · - · #333 body :61 "Removed or made private: … the foldParity field names" (rename detail not spelled out) · _`client/lib/debug/parity.js:16-22`: Description should say EW.foldParity() renamed onlyShadow/onlyLegacy to onlyFold/onlyScene and records s…_
- **PRT-006** STILL-TRUE · D · record uncorrected: 452c8b890 (on main) message claim stands · _`commit 452c8b890 (glbperf-file-test.ts:84-85, server/glbperf.ts:129)`: Commit message claims "a real replacement is never inside the same m…_
- **PRT-007** FIXED-ON-MAIN · - · #333 body :57-60 now lists PTT captions, mic dB, null coordinate, black tint, TTS clock, arch/door, FOV 55, tokens fail closed, anim skip, /geom, /perflog, /auth, screenshot clock · _`PR description`: Description gaps, no code defect: PTT captions; mic meter dB; null coordinate refusal (r2 #342); black tint (r2 #450); TTS…_
- **PRT-008** FIXED-ON-MAIN · - · #333 body :60 "/geom says no-store; the /perflog cap is in bytes; /auth answers 413 over 64 KiB; the screenshot broker uses the monotonic clock" · _`server/routes.ts:508,763,430; server/screenshots.ts:53`: Description should list /geom no-store, /perflog 100 kB byte cap, /auth 64 KiB (no…_

### decided

- **DEC-001** STILL-TRUE · - · agent.ts:605 "A kick (no until), an untimed ban…" no redial, as decided · _`mcpl/agent.ts:1037-1045 (kick redial)`: A kicked agent never redials (kick carries no until), though a kick 'may come back at once'; R agre…_
- **DEC-002** STILL-TRUE · - · voicebot/index.ts VOICES_FILE ?? "./voices.json" beside services/voicebot, as decided · _`services/voicebot/index.ts:40`: Voicebot default voices path moved; an operator with tools/voicebot/voices.json and no VOICES_FILE gets an …_
- **DEC-003** STILL-TRUE · - · fold.js:3 "(tools/protocol/nov1-check.ts" kept (frozen); same as G5-061 · _`tools/import-v1/fold.js:3`: fold.js cites the old nov1-check path (now test/protocol/nov1-check.ts); kept via paths-check ALLOW (frozen fil…_

