/**
 * A stretched thing holds a body up where it is drawn (a mirrored axis: where its size puts it, below).
 *
 * Run: bun test/mcpl/stretched-support-test.ts
 *
 * A thing's per-axis scale (scale3) stretches it along its own axes, as the
 * browser's applyScale does. The colliders' readers take one scale for all
 * three axes, so the door fits a stretched support at scale 1 with the stretch
 * in its own numbers: its box, its heightfield, its triangles. A thing lying
 * down is stretched along its own axes first and turned after. A mirrored axis
 * (a negative scale) is read as its size, as componentspec says physics does,
 * a mirror the same on every axis included. Each fixture carries the one-number
 * scale a record's transform gives beside its per-axis one (view.js tf: the
 * y axis's, when stretched), as the door receives it.
 *
 * Each case asks standOn for the ground just above where the stretched top is
 * drawn, so it answers that top or, if the stretch was lost, something lower.
 * An open door is held the same way: where its swing draws it, not where it was shut.
 */
import { WorldAgent } from "../../mcpl/agent.ts";
import { noWorldUrl } from "../harness/no-world.ts";
import { tryUntil } from "../gate/wait.ts";
import { registerSupport, registerSupportGrid, registerMeshSupport, removeSupport, standOn, inWorld } from "../../mcpl/physics.ts";
import { boxMesh } from "../fixtures/two-storey-fixture.ts";
import { LIE_GRID, TOPGRID_VERSION } from "../../shared/supportclass.js";

let failures = 0;
const check = (label: string, ok: boolean, detail?: string) => {
  console.log(ok ? `  \x1b[32m✓\x1b[0m ${label}` : `  \x1b[31m✗ ${label}${detail ? ` — ${detail}` : ""}\x1b[0m`);
  if (!ok) failures++;
};
const near = (a: number | null, b: number) => a !== null && Math.abs(a - b) < 0.02;
const flat = () => 0;
/** The ground standOn finds at (x, z) for a body whose feet are at y, in world W. */
const groundAt = (x: number, y: number, z: number) => inWorld("w", () => standOn({ x, y, z }, flat));
const HOLDER = "stretched-support-test";
const at = { position: [0, 0, 0], yaw: 0 };

console.log("data boxes");
{
  // a 2 × 1 × 2 box, stretched ×2 in height: drawn 2 m tall
  await registerSupport(HOLDER, "w/tall", [-1, 0, -1], [1, 1, 1], { ...at, scale: 2, scale3: [1, 2, 1] });
  const g = groundAt(0, 2.05, 0);
  check("a box stretched in height holds a body at its drawn top", near(g, 2), String(g));
  await removeSupport(HOLDER, "w/tall");
}
{
  // stretched ×3 in depth: its footprint reaches z = 3
  await registerSupport(HOLDER, "w/deep", [-1, 0, -1], [1, 1, 1], { ...at, scale: 1, scale3: [1, 1, 3] });
  const g = groundAt(0, 1.05, 2.5);
  check("a box stretched in depth holds a body over its drawn footprint", near(g, 1), String(g));
  await removeSupport(HOLDER, "w/deep");
}
{
  // mirrored in x and stretched ×2 in height
  await registerSupport(HOLDER, "w/mirror", [-1, 0, -1], [1, 1, 1], { ...at, scale: 2, scale3: [-1, 2, 1] });
  const g = groundAt(0, 2.05, 0);
  check("a mirrored, stretched box still holds a body, at its drawn top", near(g, 2), String(g));
  await removeSupport(HOLDER, "w/mirror");
}
{
  // mirrored in y alone, the same size on every axis: no stretch, and the one-number scale is −1
  await registerSupport(HOLDER, "w/flip", [-1, 0, -1], [1, 1, 1], { ...at, scale: -1, scale3: [1, -1, 1] });
  const g = groundAt(0, 1.05, 0);
  check("a box mirrored to the same size on every axis holds a body at its top", near(g, 1), String(g));
  await removeSupport(HOLDER, "w/flip");
  await registerSupport(HOLDER, "w/neg", [-1, 0, -1], [1, 1, 1], { ...at, scale: -1 });
  const g2 = groundAt(0, 1.05, 0);
  check("...and so does one whose one-number scale is −1", near(g2, 1), String(g2));
  await removeSupport(HOLDER, "w/neg");
}

console.log("heightfield");
const gridOf = (cell: (gx: number, gz: number) => number | null) => ({
  version: TOPGRID_VERSION, n: LIE_GRID, minXZ: [-1, -1], sizeXZ: [2, 2], lie: 0.2, certSpread: 0.01,
  cells: Array.from({ length: LIE_GRID * LIE_GRID }, (_, k) => cell(k % LIE_GRID, Math.floor(k / LIE_GRID))),
});
{
  // a 2 × 2 m grid whose tops are 0.5 on its −x half and 0.8 on its +x half, with one empty cell; stretched ×3 along x,
  // ×2 in height and ×1.5 along z, it is drawn 6 × 3 m, its tops at 1 and 1.6
  const HOLE = [18, 12];
  const grid = gridOf((gx, gz) => gx === HOLE[0] && gz === HOLE[1] ? null : gx < LIE_GRID / 2 ? 0.5 : 0.8);
  const ok = await registerSupportGrid(HOLDER, "w/grid", grid, { ...at, scale: 2, scale3: [3, 2, 1.5] });
  check("a stretched heightfield is fitted", ok === true);
  const right = groundAt(2.5, 1.65, 0), left = groundAt(-2.5, 1.05, 1.2);
  check("...and holds a body at its drawn cell tops, out along its stretched width", near(right, 1.6), String(right));
  check("...and across its stretched depth", near(left, 1), String(left));
  // the empty cell's middle, where it is drawn: [-3 + 18.5/24 × 6, -1.5 + 12.5/24 × 3]
  const hole = groundAt(-3 + (HOLE[0] + 0.5) / LIE_GRID * 6, 1.65, -1.5 + (HOLE[1] + 0.5) / LIE_GRID * 3);
  check("...and its empty cell holds nothing, where it is drawn", near(hole, 0), String(hole));
  await removeSupport(HOLDER, "w/grid");
}
{
  // every top at 0.5, under a one-number scale of −1: read as its size
  const ok = await registerSupportGrid(HOLDER, "w/grid-neg", gridOf(() => 0.5), { ...at, scale: -1 });
  const g = groundAt(0, 0.55, 0);
  check("a heightfield whose one-number scale is −1 is fitted at its size", ok === true && near(g, 0.5), `${ok} ${g}`);
  await removeSupport(HOLDER, "w/grid-neg");
}

console.log("triangles");
{
  const { pos, idx } = boxMesh([[-1, 0, -1, 1, 1, 1]]);
  const mesh = { positions: new Float32Array(pos), indices: new Uint32Array(idx) };
  // stretched ×3 along x and ×2 in height: drawn 6 m wide and 2 m tall
  const ok = await registerMeshSupport(HOLDER, "w/mesh", mesh, { ...at, scale: 2, scale3: [3, 2, 1], collide: "exact", model: "zz/box.glb" });
  const g = groundAt(2.5, 2.05, 0);
  check("a stretched mesh is fitted", ok === true);
  check("...and holds a body at its drawn top, out along its stretched width", near(g, 2), String(g));
  // the same model unstretched, beside it, still stands at its own height: the stretch stayed in its copy
  const ok2 = await registerMeshSupport(HOLDER, "w/mesh-plain", mesh, { position: [10, 0, 0], yaw: 0, scale: 1, collide: "exact", model: "zz/box.glb" });
  const g2 = groundAt(10, 1.05, 0);
  check("...and the same model unstretched stands at its own height", ok2 === true && near(g2, 1), String(g2));
  await removeSupport(HOLDER, "w/mesh");
  await removeSupport(HOLDER, "w/mesh-plain");
  // a one-number scale of −1: read as its size, not turned inside out below the ground
  const ok3 = await registerMeshSupport(HOLDER, "w/mesh-neg", mesh, { position: [20, 0, 0], yaw: 0, scale: -1, collide: "exact", model: "zz/box.glb" });
  const g3 = groundAt(20, 1.05, 0);
  check("a mesh whose one-number scale is −1 holds a body at its top", ok3 === true && near(g3, 1), `${ok3} ${g3}`);
  await removeSupport(HOLDER, "w/mesh-neg");
}

console.log("lying down");
{
  // A 2 × 0.5 × 1 box, stretched ×4 in depth (4 m along its own z), tipped forward a quarter turn about x: its own z
  // stands up, so it is drawn 4 m tall, from y −2 to 2. Stretched after the turn instead, the ×4 would land on what
  // is now its 0.5 m thickness.
  const ag: any = new WorldAgent({ name: "lier", world: "w", url: noWorldUrl() });
  const s = Math.SQRT1_2;
  ag.entities.set("log", { id: "log", model: "zz/log.glb", kind: "thing", pos: [0, 0, 0], yaw: 0, actor: "x", scale: 1, scale3: [1, 1, 4], q: [s, 0, 0, s] });
  ag.ground.geomFor = async () => ({ bbox: { min: [-1, 0, -0.5], max: [1, 0.5, 0.5], size: [2, 0.5, 1] } });
  ag.ground.meshFor = async () => null;
  await ag.ground.syncSupport("log");
  let g: number | null = null;
  await tryUntil("the ground under 0, 2.05, 0.25 reads 2 m", () => near(g = groundAt(0, 2.05, 0.25), 2), { ms: 500, step: 10 });
  check("a stretched thing lying down is stretched along its own axes, then turned", near(g, 2), String(g));
  ag.ground.dropSupport("log");
  // A stump whose box runs from its base (z 0) to 1 m along its own z, stretched ×4 and mirrored along that axis, tipped
  // back a quarter turn so its own z stands up. A mirrored axis is read as its size, as every support reads it, so it
  // stands 4 m tall from the ground; read signed, its 4 m would run below the ground instead.
  ag.ground.geomFor = async (model: string) => model === "zz/stump.glb"
    ? { bbox: { min: [-0.5, -0.5, 0], max: [0.5, 0.5, 1], size: [1, 1, 1] } }
    : { bbox: { min: [-1, 0, -0.5], max: [1, 0.5, 0.5], size: [2, 0.5, 1] } };
  ag.entities.set("stump", { id: "stump", model: "zz/stump.glb", kind: "thing", pos: [6, 0, 0], yaw: 0, actor: "x", scale: 1, scale3: [1, 1, -4], q: [-s, 0, 0, s] });
  await ag.ground.syncSupport("stump");
  let g2: number | null = null;
  await tryUntil("the ground under 6, 4.05, 0 reads 4 m", () => near(g2 = groundAt(6, 4.05, 0), 4), { ms: 500, step: 10 });
  check("...and one mirrored along its length stands at its size, as unmirrored", near(g2, 4), String(g2));
  ag.ground.dropSupport("stump");
  // unstretched: a 1 × 2 × 0.5 slab on its side lies along x in [18, 20], 1 m tall. Built from its position and yaw
  // alone it would stand as a 2 m column at its origin
  ag.ground.geomFor = async () => ({ bbox: { min: [-0.5, 0, -0.25], max: [0.5, 2, 0.25], size: [1, 2, 0.5] } });
  ag.entities.set("slab", { id: "slab", model: "zz/slab.glb", kind: "thing", pos: [20, 0.5, 0], yaw: 0, actor: "x", scale: 1, q: [0, 0, s, s] });
  await ag.ground.syncSupport("slab");
  let g3: number | null = null;
  await tryUntil("the ground under 19, 1.05, 0 reads 1 m", () => near(g3 = groundAt(19, 1.05, 0), 1), { ms: 500, step: 10 });
  check("an unstretched slab lying on its side holds a body at its true top (y 1)", near(g3, 1), String(g3));
  const ph = groundAt(20.3, 2.05, 0);
  check("...and nothing stands where its yaw alone would put a 2 m deck", near(ph, 0), String(ph));
  ag.ground.dropSupport("slab");
}

console.log("a summary's floors");
{
  // A 6 × 3 × 6 m building whose summary has one deck at 1.5 m, mirrored in x. A mirrored axis is its size, so the
  // building is room-scale and its deck holds a body; read signed, it was a 3 m pillar where its floor is.
  const ag: any = new WorldAgent({ name: "visitor", world: "w", url: noWorldUrl() });
  ag.entities.set("hall", { id: "hall", model: "zz/hall.glb", kind: "thing", pos: [30, 0, 0], yaw: 0, actor: "x", scale: 1, scale3: [-1, 1, 1] });
  ag.ground.geomFor = async () => ({ bbox: { min: [-3, 0, -3], max: [3, 3, 3], size: [6, 3, 6] }, topSurfaces: [{ x: [-3, 3], z: [-3, 3], y: 1.5, area: 36 }] });
  ag.ground.meshFor = async () => null;
  await ag.ground.syncSupport("hall");
  let g: number | null = null;
  await tryUntil("the ground under 32, 1.55, 2 reads 1.5 m", () => near(g = groundAt(32, 1.55, 2), 1.5), { ms: 500, step: 10 });
  check("a mirrored building's summary deck holds a body on its floor", near(g, 1.5), String(g));
  ag.ground.dropSupport("hall");
  // mirrored in height: its height is its size too, so it is still room-scale, and its deck holds
  ag.entities.set("hall2", { id: "hall2", model: "zz/hall.glb", kind: "thing", pos: [40, 0, 0], yaw: 0, actor: "x", scale: -1, scale3: [1, -1, 1] });
  await ag.ground.syncSupport("hall2");
  let g2: number | null = null;
  await tryUntil("the ground under 42, 1.55, 2 reads 1.5 m", () => near(g2 = groundAt(42, 1.55, 2), 1.5), { ms: 500, step: 10 });
  check("...and so does one mirrored in height", near(g2, 1.5), String(g2));
  ag.ground.dropSupport("hall2");
}
{
  // A rubble pile (2 × 0.4 × 2 m, its box top 0.4 m above cells at 0.15 m, lie 0.2 m) mirrored in height. Its lie is its
  // size, so it is uneven and gets its heightfield, never its box top, which floats a body over the rubble.
  const ag: any = new WorldAgent({ name: "visitor", world: "w", url: noWorldUrl() });
  const pile = (certSpread: number) => ({
    bbox: { min: [-1, 0, -1], max: [1, 0.4, 1], size: [2, 0.4, 2] }, lie: 0.2,
    topGrid: { ...gridOf(() => 0.15), certSpread },
  });
  ag.ground.meshFor = async () => null;
  ag.ground.geomFor = async () => pile(0.01);
  ag.entities.set("rubble", { id: "rubble", model: "zz/rubble.glb", kind: "thing", pos: [50, 0, 0], yaw: 0, actor: "x", scale: -1, scale3: [1, -1, 1] });
  await ag.ground.syncSupport("rubble");
  let g: number | null = null;
  await tryUntil("the ground under 50, 0.45, 0 reads 0.15 m", () => near(g = groundAt(50, 0.45, 0), 0.15), { ms: 500, step: 10 });
  check("rubble mirrored in height stands a body on its cells, not its box top", near(g, 0.15), String(g));
  ag.ground.dropSupport("rubble");
  // stretched ×2 in height and mirrored, a grid certified to 3 cm is 6 cm in the world, past the agreed 5 cm: abstain
  ag.ground.geomFor = async () => pile(0.03);
  ag.entities.set("rubble2", { id: "rubble2", model: "zz/rubble.glb", kind: "thing", pos: [60, 0, 0], yaw: 0, actor: "x", scale: -2, scale3: [1, -2, 1] });
  await ag.ground.syncSupport("rubble2");   // a heightfield is fitted before syncSupport returns, so its absence is final here
  const g2 = groundAt(60, 0.85, 0);
  check("...and one stretched past its certification in height abstains, as unmirrored", near(g2, 0), String(g2));
  ag.ground.dropSupport("rubble2");
}

console.log("an open door: a leaf under a hinge");
{
  // a 1 × 2 × 0.4 m leaf hung 0.5 m out along its hinge's +X, the hinge an empty at (79.5, 0, 0). Shut it spans x 79.5–80.5
  // at z 0; open a quarter turn it stands at (79.5, 0, -0.5) turned π/2, spanning x 79.3–79.7 and z -1–0, as the browser
  // draws and fits it
  const ag: any = new WorldAgent({ name: "visitor", world: "w", url: noWorldUrl() });
  ag.ground.geomFor = async () => ({ bbox: { min: [-0.5, 0, -0.2], max: [0.5, 2, 0.2], size: [1, 2, 0.4] } });
  ag.ground.meshFor = async () => null;
  const hinge = (open: boolean, extra = {}) => ({ id: "hinge", kind: "thing", pos: [79.5, 0, 0], yaw: 0, actor: "x", openable: { open, angle: Math.PI / 2, ...extra } });
  ag.entities.set("door", { id: "door", model: "zz/door.glb", kind: "thing", pos: [0, 0, 0], yaw: 0, actor: "x" });
  ag.mounts.set("door", { to: "hinge", offset: [0.5, 0, 0] });
  ag.entities.set("hinge", hinge(true));
  await ag.ground.syncSupport("door");
  let g: number | null = null;
  await tryUntil("the ground over the open leaf reads 2 m", () => near(g = groundAt(79.5, 2.05, -0.8), 2), { ms: 500, step: 10 });
  check("a leaf under an open hinge has support where it swung to (a thing riding an empty collides itself)", near(g, 2), String(g));
  const was = groundAt(80.3, 2.05, 0);
  check("...and nothing stands where it was shut", near(was, 0), String(was));
  ag.ground.dropSupport("door");
  ag.entities.set("hinge", hinge(true, { part: "" }));
  await ag.ground.syncSupport("door");
  let gb: number | null = null;
  await tryUntil("the ground over the open leaf reads 2 m", () => near(gb = groundAt(79.5, 2.05, -0.8), 2), { ms: 500, step: 10 });
  const wasB = groundAt(80.3, 2.05, 0);
  check("a hinge with an empty part name swings whole, as the browser reads it", near(gb, 2) && near(wasB, 0), `leaf ${gb}, shut spot ${wasB}`);
  ag.ground.dropSupport("door");
  ag.entities.set("hinge", hinge(false));
  await ag.ground.syncSupport("door");
  const shutFit = await tryUntil("the ground over the shut door reads 2 m", () => near(groundAt(80.3, 2.05, 0), 2), { ms: 500, step: 10 });
  const shutLeaf = groundAt(79.5, 2.05, -0.8);
  check("setup: the shut leaf's support stands where it is shut before it opens", !!shutFit && near(shutLeaf, 0), `shut spot ${groundAt(80.3, 2.05, 0)}, leaf ${shutLeaf}`);
  const prev = ag.entities.get("hinge");
  ag.entities.set("hinge", hinge(true));
  ag.onThingChange({ id: "hinge", what: "comp", comp: "openable" }, prev, true, "x", 0);
  let g2: number | null = null;
  await tryUntil("the ground over the opened leaf reads 2 m", () => near(g2 = groundAt(79.5, 2.05, -0.8), 2), { ms: 1000, step: 10 });
  const left = groundAt(80.3, 2.05, 0);
  check("a hinge opened while the agent watches moves its leaf's support with it", near(g2, 2) && near(left, 0), `leaf ${g2}, shut spot ${left}`);
  ag.ground.dropSupport("door");
  // a door that opens itself turns about its own origin: (80, 0, 0), x 79.8–80.2, z -0.5–0.5
  ag.mounts.delete("door"); ag.entities.delete("hinge");
  ag.entities.set("door", { id: "door", model: "zz/door.glb", kind: "thing", pos: [80, 0, 0], yaw: 0, actor: "x", pivot: { pos: [-0.5, 0, 0] }, openable: { open: true, angle: Math.PI / 2 } });
  await ag.ground.syncSupport("door");
  let g4: number | null = null;
  await tryUntil("the ground over the turned door reads 2 m", () => near(g4 = groundAt(80, 2.05, 0.4), 2), { ms: 1000, step: 10 });
  check("a door that opens itself turns about its own origin (a stray stored pivot is read by nothing)", near(g4, 2) && near(groundAt(79.5, 2.05, -0.8), 0), `origin leaf ${g4}`);
  ag.ground.dropSupport("door");
  // a leaf under a swinging hinge stands on nothing, and isn't even measured: a moving empty carries it like any moving carrier
  let asked = 0; const geom0 = ag.ground.geomFor; ag.ground.geomFor = async (m: string) => { asked++; return geom0(m); };
  ag.entities.set("door", { id: "door", model: "zz/door.glb", kind: "thing", pos: [0, 0, 0], yaw: 0, actor: "x" });
  ag.mounts.set("door", { to: "hinge", offset: [0.5, 0, 0] });
  ag.entities.set("hinge", { ...hinge(false), motion: { type: "pendulum", axis: [1, 0, 0], amp: 0.3, period: 3, t0: 0 } });
  await ag.ground.syncSupport("door");
  check("a leaf under a swinging hinge has no support, and its model isn't fetched to fit one", asked === 0 && near(groundAt(80, 2.05, 0), 0), `asked ${asked}, ground ${groundAt(80, 2.05, 0)}`);
  // …nor under a still empty that rides a spinning one: the leaf moves though its own parent doesn't
  ag.entities.set("hinge", hinge(false)); ag.mounts.set("hinge", { to: "spinner", offset: [0, 0, 0] });
  ag.entities.set("spinner", { id: "spinner", kind: "thing", pos: [79.5, 0, 0], yaw: 0, actor: "x", motion: { type: "spin", axis: [0, 1, 0], degPerSec: 30, t0: 0 } });
  await ag.ground.syncSupport("door");   // a fit is held (supportIds) before syncSupport returns; its registration may lag
  const f = ag.eff("door", ag.serverNow()), held = ag.ground.supportIds.has("door");
  check("a leaf under a still empty riding a spinning one has no support (none held, at whatever pose it has now)", f.ok && f.moving === "spin" && !held, `moving ${f.moving}, held ${held}`);
  ag.ground.geomFor = geom0; ag.mounts.delete("hinge"); ag.entities.delete("spinner"); ag.ground.dropSupport("door");
  // a leaf two levels under its hinge (hinge → empty → leaf) moves its support when the hinge opens
  ag.entities.set("mid", { id: "mid", kind: "thing", pos: [0, 0, 0], yaw: 0, actor: "x" }); ag.mounts.set("mid", { to: "hinge", offset: [0, 0, 0] }); ag.mounts.set("door", { to: "mid", offset: [0.5, 0, 0] });
  ag.entities.set("hinge", hinge(false)); await ag.ground.syncSupport("door");
  const shut2 = await tryUntil("the shut leaf two levels down holds a body", () => near(groundAt(80.3, 2.05, 0), 2), { ms: 500, step: 10 });
  const prev2 = ag.entities.get("hinge"); ag.entities.set("hinge", hinge(true)); ag.onThingChange({ id: "hinge", what: "comp", comp: "openable" }, prev2, true, "x", 0);
  let g5: number | null = null; await tryUntil("the ground over that leaf opened reads 2 m", () => near(g5 = groundAt(79.5, 2.05, -0.8), 2), { ms: 1000, step: 10 });
  check("a leaf two levels under a hinge (hinge, empty, leaf) moves its support when the hinge opens", !!shut2 && near(g5, 2) && near(groundAt(80.3, 2.05, 0), 0), `leaf ${g5}`);
  const { noOwnCollider } = await import("../../mcpl/agent-result.ts");
  ag.entities.set("cart", { id: "cart", model: "zz/cart.glb", kind: "thing", pos: [0, 0, 0], yaw: 0, actor: "x" }); ag.entities.set("box9", { id: "box9", model: "zz/door.glb", kind: "thing", pos: [0, 0, 0], yaw: 0, actor: "x" }); ag.mounts.set("box9", { to: "cart", offset: [0, 1, 0] });
  check("measure's check says a leaf riding an empty has a collider of its own, and cargo on a cart has none", noOwnCollider(ag.entities.get("door"), ag) === null && /mounted cargo has no collider/.test(noOwnCollider(ag.entities.get("box9"), ag) ?? ""), [noOwnCollider(ag.entities.get("door"), ag), noOwnCollider(ag.entities.get("box9"), ag)]);
  // a hinge switched off takes its leaf's support away and switched on gives it back; given a mesh, it carries the leaf
  ag.mounts.delete("mid"); ag.mounts.set("door", { to: "hinge", offset: [0.5, 0, 0] }); ag.entities.set("door", { ...ag.entities.get("door"), parent: { to: "hinge" } });
  ag.entities.set("hinge", hinge(false)); await ag.ground.syncSupport("door");
  const back = await tryUntil("the shut leaf under the hinge holds a body", () => near(groundAt(80.3, 2.05, 0), 2), { ms: 500, step: 10 });
  const flip = async (comp: string, next: any) => { const prev = ag.entities.get("hinge"); ag.entities.set("hinge", next); ag.onThingChange({ id: "hinge", what: "comp", comp }, prev, true, "x", 0); await ag.ground.supportReady(); };
  await flip("disabled", { ...hinge(false), disabled: true }); const off = groundAt(80.3, 2.05, 0);
  await flip("disabled", hinge(false)); let on: number | null = null; await tryUntil("the leaf holds a body again", () => near(on = groundAt(80.3, 2.05, 0), 2), { ms: 500, step: 10 });
  await flip("mesh", { ...hinge(false), mesh: { shape: "box", size: [0.1, 0.1, 0.1] } }); const meshed = groundAt(80.3, 2.05, 0);
  check("a hinge switched off takes its leaf's support away, switched back on gives it back, and given a mesh it carries the leaf (no support of its own)", !!back && near(off, 0) && near(on, 2) && near(meshed, 0), `off ${off}, on ${on}, meshed ${meshed}`);
  // a structure's anchor with no model or mesh covers nothing that rides it (its walls are the building's): the leaf keeps its own support, as in the browser
  await flip("mesh", hinge(false)); await tryUntil("the leaf holds a body again", () => near(groundAt(80.3, 2.05, 0), 2), { ms: 500, step: 10 });
  await flip("structure", { ...hinge(false), structure: { levels: [] } }); const anchored = groundAt(80.3, 2.05, 0);
  check("a leaf riding a structure's anchor (no model, no mesh) keeps its own support, and measure says it has its own collider", near(anchored, 2) && noOwnCollider(ag.entities.get("door"), ag) === null, `anchored ${anchored}, measure ${noOwnCollider(ag.entities.get("door"), ag)}`);
  // an empty has no parts, so a part motion on it moves nothing: its leaf keeps its support, as in the browser
  await flip("motion:lid", { ...hinge(false), "motion:lid": { node: "lid", type: "spin", degPerSec: 30, t0: 0 } }); const partMoved = groundAt(80.3, 2.05, 0);
  check("a part motion on an empty hinge (it has no parts) leaves its leaf's support where it is", near(partMoved, 2), `ground ${partMoved}`);
  // a model swapped in on the hinge (the view says gone, then born) carries the leaf; swapped out, the leaf has its own support again
  const swap = async (next: any) => { const prev = ag.entities.get("hinge"); ag.entities.set("hinge", next); for (const what of ["gone", "born"]) ag.onThingChange({ id: "hinge", what }, prev, true, "x", 0); await ag.ground.supportReady(); };
  await swap({ ...hinge(false), model: "zz/door.glb" }); const carried = groundAt(80.3, 2.05, 0);
  await swap(hinge(false)); let own: number | null = null; await tryUntil("the leaf holds a body again", () => near(own = groundAt(80.3, 2.05, 0), 2), { ms: 500, step: 10 });
  check("a model swapped in on a hinge takes its leaf's own support away (the model carries it), and swapped out gives it back", near(carried, 0) && near(own, 2), `with model ${carried}, without ${own}`);
  ag.mounts.delete("door"); ag.mounts.delete("mid"); ag.mounts.delete("box9"); ag.ground.dropSupport("door");
}

console.log(failures ? `\x1b[31m${failures} failed\x1b[0m` : "\x1b[32mall checks passed\x1b[0m");
process.exit(failures ? 1 : 0);
