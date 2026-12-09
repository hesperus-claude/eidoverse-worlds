// shape-import-test — the shape audit's rules live in the v1 importer, their one real user (tools/import-v1/shapes.js):
// a v1 world comes out in today's spelling and with its socket maps lifted, and a world founded today needs nothing, so no
// marker, maintenance command, write gate or rollback exists.
//   usage: BUN_RUNTIME_TRANSPILER_CACHE_PATH=0 bun test/shared/shape-import-test.ts
// @ts-nocheck
import "../harness/fixture-ids.ts";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scratchWorld } from "../harness/scratchworld.ts";
import { isComponent } from "../../shared/protocol/fold.js";
import { partSlot } from "../../shared/protocol/names.js";
import { repairComps, repairWorld, repairMotion } from "../../tools/import-v1/shapes.js";
import { translate } from "../../tools/import-v1/translate-v1.js";
import * as A from "../../shared/protocol/authority.js";
import { REFUSAL_CODES } from "../../shared/protocol/refusalcodes.js";

let pass = 0, fail = 0;
const check = (name: string, ok: boolean, detail: any = "") => { if (ok) pass++; else fail++; console.log(`${ok ? "✓" : "✗"} ${name}${!ok && detail !== "" ? `  — ${JSON.stringify(detail).slice(0, 400)}` : ""}`); };
const ENGINE = fileURLToPath(new URL("../../", import.meta.url));
const TF = { pos: [0, 0, 0], q: [0, 0, 0, 1], scale: [1, 1, 1] };
const genesis = { seq: 0, ts: 1, actor: "world", verb: "genesis", args: { v: 2, dialect: "eidoverse-log", roles: { ann: { role: "owner" } } } };

// ---- the rules, pure
{ const r = repairComps({ motion: { type: "spin", part: "tripo_part_3", degPerSec: 10 } });
  const keys = Object.keys(r.c).filter((k) => k.startsWith("motion:"));
  check("SI1 a bare motion naming tripo_part_3 becomes motion:<slot> {node: \"tripo_part_3\"}, its key in the §2.3 grammar; a second run finds nothing",
    keys.length === 1 && isComponent(keys[0]) && r.c[keys[0]].node === "tripo_part_3" && !r.c.motion && repairComps(r.c).set.length === 0, r.c);
  const k3 = repairComps({ motion: { type: "spin", part: "Seat Plank" }, "motion:p0": { type: "oscillate", node: "Seat Plank" } }).c;
  check("SI1 …a motion already on that node wins (the bare one is dropped)", !k3.motion && k3["motion:p0"].type === "oscillate", k3);
  const m = repairMotion({ amplitude: "0.4", axis: "-y", type: "pendulum" });
  check("SI2 amplitude → amp (a numeric string read as its number), a letter axis → its vector, a pendulum's unwritten readings written", m.amp === 0.4 && JSON.stringify(m.axis) === "[0,-1,0]" && m.period === 3.5 && m.damp === 0 && m.maxAmp === 1.1, m);
  const w = repairWorld({ sky: { hours: 10, azimuth: 400, weatherSeconds: 0 } }).c.sky;
  check("SI3 a v1 sky's azimuth in degrees becomes radians (400° wraps to 40°); weatherSeconds 0 is dropped", Math.abs(w.azimuth - 40 * Math.PI / 180) < 1e-12 && !("weatherSeconds" in w) && !("transition" in w), w); }

// ---- the translator writes today's spelling and lifts its socket maps
{ const old = [genesis,
    { seq: 1, ts: 2, actor: "ann", verb: "spawn", args: { id: "swing", lib: "crate", pos: [0, 0, 0] } },
    { seq: 2, ts: 3, actor: "ann", verb: "comp", args: { id: "swing", type: "motion", data: { type: "pendulum", part: "tripo_part_3", amp: 0.2, period: 2, damp: 0 } } },
    { seq: 3, ts: 4, actor: "ann", verb: "spawn", args: { id: "bench", lib: "crate", pos: [3, 0, 0] } },
    { seq: 4, ts: 5, actor: "ann", verb: "comp", args: { id: "bench", type: "sockets", data: { seat: { pos: [0, 0.5, 0], body: { action: "sit" } } } } },
    { seq: 5, ts: 6, actor: "ann", verb: "spawn", args: { id: "cup", lib: "crate", pos: [1, 0, 0] } },
    { seq: 6, ts: 7, actor: "ann", verb: "motion", args: { id: "cup", type: "pendulum", axis: [1, 0, 0], amp: 0.3 } }];
  const t = translate(old); const ks = `motion:${partSlot("tripo_part_3")}`;
  const f = t.final.translated;
  check("SI4 the translation writes motion:<slot> {node} for a bare part, and the old swing readings (3.5 s, 0, 1.1)",
    f.swing?.[ks]?.node === "tripo_part_3" && !f.swing?.motion && f.cup?.motion?.period === 3.5 && f.cup?.motion?.damp === 0 && f.cup?.motion?.maxAmp === 1.1, [f.swing, f.cup]);
  check("SI5 …and writes no repair-shapes marker (a translated world is in today's spelling; nothing reads a marker)", !t.out.some((e) => e?.verb === "repair-shapes"), t.out.slice(0, 3).map((e) => e.verb ?? e.kind));
  const lift = t.out.findIndex((e) => e?.verb === "lift-sockets"); const { fold } = await import("../../shared/protocol/fold.js");
  const g = Object.fromEntries(Object.entries(fold(t.out).entities).map(([id, e]) => [id, e.c])); const kids = Object.entries(g).filter(([, c]) => c?.parent?.to === "bench" && c?.socket?.name === "seat");
  check("SI6 a v1 sockets map is lifted by the translation itself: one lift-sockets act and its change at the tail, the seat a socket child with a station, the map gone",
    lift > 0 && t.out[lift + 1]?.kind === "change" && t.out[lift + 1].cause === lift && kids.length === 1 && kids[0][1].station?.action === "sit" && g.bench?.sockets === undefined && !!f.bench?.sockets && t.stats.lifted === 1, [lift, kids, g.bench]);
  const pl = t.out.findIndex((e) => e?.verb === "lift-pivots"), H = g["cup-hinge"];
  check("SI12 a v1 whole-thing pendulum swings from a hinge: one lift-pivots act and its change after the socket lifts, the empty at its old pivot (2 m up) carrying the swing, the cup under it where it stood, no pivot left",
    pl > lift && t.out[pl + 1]?.cause === pl && t.out[pl].body?.hinge === "cup-hinge" && H?.motion?.type === "pendulum" && JSON.stringify(H.transform?.pos) === "[1,2,0]" && H.label === "hinge"
      && g.cup?.parent?.to === "cup-hinge" && JSON.stringify(g.cup.transform?.pos) === "[0,-2,0]" && g.cup.motion === undefined && g.cup.pivot === undefined && t.stats.hinged === 1, [pl, H, g.cup]); }

// ---- a v1 pivot on a turned, scaled thing riding a turned post: the hinge keeps its swing exactly (the cold read's p2 probe), with
// its parent, its lock and the push that drives it; a dynamic body only loses its pivot; a swing in a socket hangs its hinge there
{ const { fold } = await import("../../shared/protocol/fold.js"); const { evalWholeMotion, qApply, qMul } = await import("../../shared/motioneval.js");
  const old = [genesis,
    { seq: 1, ts: 2, actor: "ann", verb: "spawn", args: { id: "post", lib: "crate", pos: [2, 0, 1], yaw: 0.6 } },
    { seq: 2, ts: 3, actor: "ann", verb: "spawn", args: { id: "lamp", lib: "crate", pos: [0, 0, 0], yaw: 1.1, scale: 1.7 } },
    { seq: 3, ts: 4, actor: "ann", verb: "mount", args: { id: "lamp", to: "post", offset: [0.4, 1.2, -0.3] } },
    { seq: 4, ts: 5, actor: "ann", verb: "motion", args: { id: "lamp", type: "pendulum", axis: [1, 0, 0], amp: 0.5, period: 2, damp: 0, pivot: [0.2, 1.5, 0.1] } },
    { seq: 5, ts: 6, actor: "ann", verb: "comp", args: { id: "lamp", type: "lock", data: true } },
    { seq: 6, ts: 7, actor: "ann", verb: "comp", args: { id: "lamp", type: "reactions", data: { push: { impulse: 0.35 } } } },
    { seq: 7, ts: 8, actor: "ann", verb: "spawn", args: { id: "ball", lib: "crate", pos: [6, 0, 0] } },
    { seq: 8, ts: 9, actor: "ann", verb: "comp", args: { id: "ball", type: "physics", data: { kind: "dynamic" } } },
    { seq: 9, ts: 10, actor: "ann", verb: "motion", args: { id: "ball", type: "pendulum", axis: [1, 0, 0], amp: 0.2, pivot: [0, 1, 0] } },
    { seq: 10, ts: 11, actor: "ann", verb: "spawn", args: { id: "bench", lib: "crate", pos: [3, 0, 4] } },
    { seq: 11, ts: 12, actor: "ann", verb: "comp", args: { id: "bench", type: "sockets", data: { hook: { pos: [0, 1.5, 0.5] } } } },
    { seq: 12, ts: 13, actor: "ann", verb: "spawn", args: { id: "chime", lib: "crate", pos: [0, 0, 0] } },
    { seq: 13, ts: 14, actor: "ann", verb: "mount", args: { id: "chime", to: "bench", slot: "hook" } },
    { seq: 14, ts: 15, actor: "ann", verb: "motion", args: { id: "chime", type: "pendulum", axis: [1, 0, 0], amp: 0.3 } },
    { seq: 15, ts: 16, actor: "ann", verb: "spawn", args: { id: "lamp2", lib: "crate", pos: [5, 0, 5], yaw: 1.1, scale: 1.7 } },
    { seq: 16, ts: 17, actor: "ann", verb: "motion", args: { id: "lamp2", type: "pendulum", axis: [1, 0, 0], amp: 0.5, period: 2, damp: 0, pivot: [0.2, 1.5, 0.1] } },
    // a v1 spawn keeps a full q (fold.js orient): a tilted gate that orbits and opens, with a pivot
    { seq: 17, ts: 18, actor: "ann", verb: "spawn", args: { id: "gate", lib: "crate", pos: [9, 0, 9], q: [Math.sin(0.15), 0, 0, Math.cos(0.15)] } },
    { seq: 18, ts: 19, actor: "ann", verb: "comp", args: { id: "gate", type: "door", data: { open: false } } },
    { seq: 19, ts: 20, actor: "ann", verb: "motion", args: { id: "gate", type: "orbit", radius: 2, period: 10, pivot: [0.5, 0, 0] } }];
  const t = translate(old), pl = t.out.findIndex((e) => e?.verb === "lift-pivots");
  const pre = fold(t.out.slice(0, pl)).entities, post = fold(t.out).entities, C = (E, id) => E[id]?.c ?? {};
  const tf = (c) => ({ pos: c.transform?.pos ?? [0, 0, 0], q: c.transform?.q ?? [0, 0, 0, 1], scale: c.transform?.scale ?? [1, 1, 1] });
  const compose = (P, L) => ({ pos: qApply(P.q, L.pos.map((v, i) => v * P.scale[i])).map((v, i) => v + P.pos[i]), q: qMul(P.q, L.q), scale: L.scale.map((v, i) => v * P.scale[i]) });
  // the old reading: the thing turns about its pivot (own frame, before scale); the new: its hinge turns about its own origin
  function at(E, id, ms, old) { const c = C(E, id); let L = tf(c);
    if (c.motion?.type) { const r = evalWholeMotion({ pos: L.pos, q: L.q }, c.motion, (c.motion.t0 ?? 0) + ms), sp = old && c.pivot?.pos ? c.pivot.pos.map((v, i) => v * L.scale[i]) : [0, 0, 0];
      const d = qApply(L.q, sp).map((v, i) => v - qApply(r.quat, sp)[i]); L = { pos: r.pos.map((v, i) => v + d[i]), q: r.quat, scale: L.scale }; }
    const p = c.parent?.to; return p && E[p] ? compose(at(E, p, ms, old), L) : L; }
  let worst = 0; for (const id of ["lamp", "lamp2"]) for (const ms of [0, 137, 500, 777, 1000, 1999, 3210]) { const a = at(pre, id, ms, true), b = at(post, id, ms, false);
    worst = Math.max(worst, Math.hypot(...a.pos.map((v, i) => v - b.pos[i])), 1 - Math.abs(a.q.reduce((x, v, i) => x + v * b.q[i], 0))); }
  const H = C(post, "lamp-hinge");
  check("SI13 a v1 pendulum with a pivot, on a turned and scaled thing (one riding a turned post, one on its own) swings the same through its hinge (every sampled moment within 1e-9)", C(pre, "lamp").pivot && C(pre, "lamp2").pivot && C(post, "lamp2").parent?.to === "lamp2-hinge" && H.motion?.type === "pendulum" && worst < 1e-9, { worst, H, lamp: C(post, "lamp") });
  check("SI14 …its hinge (marked hinge {of: lamp}) rides the post and takes the push that drives the swing; the lamp keeps its lock (which guards the hinge) and neither swing nor push",
    H.parent?.to === "post" && H.hinge?.of === "lamp" && H.lock === undefined && C(post, "lamp").lock != null && H.reactions?.push?.kind === "impulse" && C(post, "lamp").parent?.to === "lamp-hinge" && !C(post, "lamp").motion && !C(post, "lamp").reactions?.push, { H, lamp: C(post, "lamp") });
  check("SI15 a dynamic body with a v1 pivot only loses the pivot: no hinge (the engine unparents what it moves), its swing its own", !post["ball-hinge"] && C(post, "ball").pivot === undefined && C(post, "ball").motion?.type === "pendulum" && !C(post, "ball").parent, C(post, "ball"));
  const dr = Object.fromEntries((t.stats.pivotsDropped ?? []).map((d) => [d.id, d.why]));
  check("SI15b each pivot the translation drops with no hinge is listed with why and what turns about the origin now (a dynamic body; a tilted gate whose orbit can't move into a tilted hinge's frame), and only hinges are counted as hinged (bot r17 #13)",
    !post["gate-hinge"] && C(post, "gate").pivot === undefined && C(post, "gate").openable && /dynamic body.*swing or spin now turns about its own origin/.test(dr.ball ?? "") && /tilted.*orbit.*opening now turns about its own origin/.test(dr.gate ?? "")
      && Object.keys(dr).length === 2 && t.stats.hinged === 3, { dropped: t.stats.pivotsDropped, hinged: t.stats.hinged });
  const sock = Object.keys(post).find((k) => C(post, k).socket?.name === "hook" && C(post, k).parent?.to === "bench"), ch = C(post, "chime-hinge"), wa = at(pre, "chime", 0, true), wb = at(post, "chime", 0, false);
  const off16 = Math.max(...[0, 777, 1999].map((ms) => { const a = at(pre, "chime", ms, true), b = at(post, "chime", ms, false); return Math.max(Math.hypot(...a.pos.map((v, i) => v - b.pos[i])), 1 - Math.abs(a.q.reduce((x, v, i) => x + v * b.q[i], 0))); }));
  check("SI16 a v1 swing in a socket hangs its hinge in the socket (the hinge is what sits there, the swing under it), and stands and swings as it did (place and turn, at rest and mid-swing)",
    !!sock && ch.parent?.to === sock && ch.hinge?.of === "chime" && C(post, "chime").parent?.to === "chime-hinge" && ch.motion?.type === "pendulum" && Math.hypot(...wa.pos.map((v, i) => v - wb.pos[i])) < 1e-9 && off16 < 1e-9, { sock, ch, chime: C(post, "chime"), off16 }); }

{ const bad = [genesis, { seq: 1, ts: 2, actor: "ann", verb: "spawn", args: { id: "a-cart", lib: "crate", pos: [0, 0, 0] } },
    { seq: 2, ts: 3, actor: "ann", verb: "comp", args: { id: "a-cart", type: "sockets", data: { "front seat": { pos: [0, 0.5, 0], body: { action: "sit" } } } } }];
  let threw = ""; try { translate(bad); } catch (e) { threw = String(e?.message ?? e); }
  check("SI11 a v1 seat today's door refuses (a name that isn't one word) refuses the translation, naming the host: never a socket child the door wouldn't write", /a-cart's v1 seat can't be a socket child/.test(threw), threw); }

// ---- a world founded today needs nothing: no marker, no command, no gate, no refusal code
{ const W = scratchWorld("shape-import");
  check("SI7 a founding writes no repair-shapes act and no `shapes` in its create-world body", !W.entries().some((e) => e?.verb === "repair-shapes") && W.entries().every((e) => e?.verb !== "create-world" || !("shapes" in (e.body ?? {}))), W.entries().map((e) => e?.verb ?? e?.kind));
  const r = W.call("create", { id: "seat", model: "crate", components: { transform: TF } });
  check("SI8 …and takes writes from its first (no repair-needed gate)", r.ok, r.refused);
  check("SI9 the maintenance machinery is gone: no maintain, repairShapes, liftWorld or maintenanceNeeds export; operator repair has no repair verb; no repair-needed code",
    !("maintain" in A) && !("repairShapes" in A) && !("liftWorld" in A) && !("maintenanceNeeds" in A) && !Object.hasOwn(REFUSAL_CODES, "repair-needed")
    && A.operatorRepair(W.world(), "olive", "repair", {})?.refused?.code === "rights", Object.keys(A).filter((k) => /repair|maintain|lift/i.test(k)));
  check("SI10 no runtime file names the shape repair (shaperepair.js is gone; the world CLI has no repair command)", !fs.existsSync(path.join(ENGINE, "shared/protocol/shaperepair.js")) && !/cmd === "repair"/.test(fs.readFileSync(path.join(ENGINE, "tools/world.ts"), "utf8")), ""); }

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
