// collider-off-bodies-test — a thing whose collision is off for bodies (collider {enabled: false}, or blocks without
// "bodies": simlayer.js solidOff, the authority's reading) gives the walker nothing to meet, on the realize paths below
// (not a retiring carrier's step-off: see the dismount case) (review of PR #260).
//
//   BUN_RUNTIME_TRANSPILER_CACHE_PATH=0 bun test/client/collider-off-bodies-test.ts
//
// The REAL realizers (client/lib/realize/models.js and structure.js), state.js and the real bus, and the REAL
// colliders.js with resolveColliders, the walker's own step; the renderer cone stubbed (test/stubs/collider-off-stub.mjs). Fed
// the views a client folds from a scratch world behind the real door (hydrate the cut's view, then applyView after each
// write), as components-wire-test does. No server process, no browser.
//
// What each part pins:
//  - a mesh thing: no collider when it loads, when it's born live, when a mesh change reshapes it, and when it's
//    dismounted (models.js syncParts, execDismount);
//  - a structure thing: no wall or floor box, only the grass mask, and a live collider change takes its boxes away and
//    back (structure.js realize, onChange);
//  - the structure realizer's retire() gives an anchor back only for a building it realized: a thing born without a
//    structure keeps its `hidden`, its collider off, and the collider preference it asked for; and a building whose
//    structure is removed has its anchor back as hidden as it says, with the collider preference it asks for;
//  - controls beside each: the same thing with collision on has its collider, and a walker stepping into it is pushed out.
import "../harness/fixture-ids.ts";   // fixtures seed the ids they read (R 10-17: writers never choose ids)
import { plugin } from 'bun';
import { stubResolve } from '../harness/stub.ts';
import { fileURLToPath } from 'node:url';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { suite } from '../gate/suite.ts';

const STUB = fileURLToPath(new URL('../stubs/collider-off-stub.mjs', import.meta.url));
plugin({
  name: 'collider-off-stub',
  setup(b) {
    for (const f of ['^\\.\\./(core|assets|(render/)?lightrig|(render/)?lightgizmo|world|(render/)?materials|defs)\\.js$', '^\\./(core|world|player/remotes)\\.js$']) {
      stubResolve(b, new RegExp(f), () => ({ path: STUB }));
    }
  },
});

// config.ts makes WORLDS_DIR at import: keep the bench out of the repo's worlds/
const SCRATCH = mkdtempSync(join(tmpdir(), 'ew-collider-off-'));
process.env.WORLDS_DIR = join(SCRATCH, 'worlds');

const { check, done } = suite("collider-off-bodies");

const stub: any = await import('../stubs/collider-off-stub.mjs');
const C: any = await import('../../client/lib/colliders.js');
const M: any = await import('../../client/lib/realize/models.js');
const ST: any = await import('../../client/lib/realize/structure.js');
const S: any = await import('../../client/lib/state.js');
const { scratchWorld } = await import('../harness/scratchworld.ts');
const { until } = await import('../gate/wait.ts');

const MESH = { shape: 'box', size: [2, 2, 2] };
const LEAF = { shape: 'box', size: [1, 2, 0.1] };
// a two-cell room with its north wall, no doorway (structure-collider-test's house, without its door)
const HOUSE = { levels: [{ y: 0, tiles: [[0, 0], [1, 0]], walls: [[0, 0, 0], [0, 1, 0]] }] };
const W = scratchWorld('collideroff');
W.seed({
  meshoff: { pos: [5, 0, 0], mesh: MESH, collider: { enabled: false } },
  meshhulls: { pos: [10, 0, 0], mesh: MESH, collider: { blocks: ['hulls'] } },
  meshon: { pos: [15, 0, 0], mesh: MESH },
  modeloff: { model: 'eidoverse/assets/models/crate.glb', pos: [0, 0, 6], collider: { enabled: false } },
  modelon: { model: 'eidoverse/assets/models/crate.glb', pos: [3, 0, 6] },
  hiddenload: { pos: [-10, 0, 0], mesh: MESH, hidden: true },
  exactload: { pos: [25, 0, -6], mesh: MESH, collider: { shape: 'mesh' } },
  lightload: { pos: [-25, 0, -6], light: { intensity: 1 } },
  // each building's anchor is a mesh, so giving it back (its structure removed) has a shape to fit a collider to
  houseoff: { pos: [20, 0, 10], structure: HOUSE, mesh: MESH, collider: { enabled: false } },
  houseon: { pos: [-20, 0, 10], structure: HOUSE, mesh: MESH },
  househulls: { pos: [0, 0, 20], structure: HOUSE, mesh: MESH, collider: { blocks: ['hulls'] } },
  househidden: { pos: [10, 0, 20], structure: HOUSE, mesh: MESH, hidden: true },
  houseexact: { pos: [-10, 0, 20], structure: HOUSE, mesh: MESH, collider: { shape: 'mesh' } },
  cart: { pos: [0, 0, -20], mesh: MESH },
  housedis: { pos: [30, 0, -20], structure: HOUSE },
  porch: { pos: [-30, 0, -20], mesh: MESH },
  shed: { pos: [0, 0, 0], structure: HOUSE, parent: { to: 'porch', offset: [0, 0, 5] } },
  rideoff: { pos: [0, 0, 0], mesh: MESH, collider: { enabled: false }, parent: { to: 'cart', offset: [0, 2, 0] } },
  rideon: { pos: [0, 0, 0], mesh: MESH, parent: { to: 'cart', offset: [0, 4, 0] } },
  hinge: { pos: [40, 0, -40], openable: { open: false, angle: Math.PI / 2, time: 0 } },
  leaf: { pos: [0, 0, 0], mesh: LEAF, parent: { to: 'hinge', offset: [0.5, 0, 0] } },
  sololeaf: { pos: [60.5, 0, -40], mesh: LEAF },
  hinge2: { pos: [40, 0, -60], openable: { open: false, angle: Math.PI / 2, time: 0 } },
  thinleaf: { pos: [0, 0, 0], mesh: { shape: 'box', size: [1, 1, 1] }, scale3: [1, 2, 0.1], parent: { to: 'hinge2', offset: [0.5, 0, 0] } },
  // a model leaf (a GLB, realized through the promote tail) under a hinge, and a thing sitting in a socket beside its host
  hinge3: { pos: [40, 0, -80], openable: { open: false, angle: Math.PI / 2, time: 0 } },
  glbleaf: { model: 'eidoverse/assets/models/crate.glb', pos: [0, 0, 0], scale3: [1, 2, 0.1], parent: { to: 'hinge3', offset: [0.5, 0, 0] } },
  // a door that takes 2 s to swing, and an empty that spins with a leaf on it (a carried thing follows its hinge every frame)
  hinge4: { pos: [44, 0, -124], openable: { open: false, angle: Math.PI / 2, time: 2 } },
  leaf4: { pos: [0, 0, 0], mesh: LEAF, parent: { to: 'hinge4', offset: [0.5, 0, 0] } },
  spinner: { pos: [0, 0, 60], motion: { type: 'spin', degPerSec: 90 } },
  leaf5: { pos: [0, 0, 0], mesh: LEAF, parent: { to: 'spinner', offset: [0.5, 0, 0] } },
  hinge6: { pos: [3, 0, 60], label: 'hinge' },
  leaf6: { pos: [0, 0, 0], mesh: LEAF, parent: { to: 'hinge6', offset: [0.5, 0, 0] } },
  dock: { pos: [0, 0, -100], mesh: MESH },
  dockseat: { pos: [0, 0, 0], parent: { to: 'dock', offset: [4, 0, 0] }, socket: { name: 'top' } },
  docked: { pos: [0, 0, 0], mesh: { shape: 'box', size: [1, 2, 1] }, parent: { to: 'dockseat', offset: [0, 0, 0] } },
});
M.initModelsRealizer();
ST.initStructureRealizer();
S.hydrate(structuredClone(W.view()));
const live = (tool: string, args: any) => { const r = W.call(tool, args); if (!r.ok) throw new Error(`${tool} ${JSON.stringify(args)} refused: ${JSON.stringify(r.refused)}`); S.applyView(structuredClone(W.view())); return r; };
const settled = () => { M.residencySweep?.(); M.drainPromoteTail?.(); };
const realized = (id: string) => until(`${id} realized`, () => { settled(); return stub.entities.get(id); });
/** a model loaded and promoted, with its promote tail (where its collider is fitted) run */
const promoted = (id: string) => until(`${id} promoted`, () => { settled(); const o = stub.entities.get(id); return o?.userData?.lib && M.promoteTailPending() === 0 && o; });
const has = (id: string) => C.colliders.has(id);
/** where a walker standing at (x, z) on flat ground ends after the collider step */
const step = (x: number, z: number) => { const p = { x, y: 0, z }; C.resolveColliders(p, () => 0); return [+p.x.toFixed(3), +p.z.toFixed(3)]; };
const moved = (at: number[], x: number, z: number) => at[0] !== x || at[1] !== z;

console.log('\na mesh thing (models.js syncParts)');
for (const id of ['meshoff', 'meshhulls', 'meshon', 'hiddenload', 'cart']) await realized(id);
check('collider {enabled: false}: no collider once it loads', !has('meshoff'));
check('collider {blocks: ["hulls"]}: no collider once it loads (bodies aren\'t blocked)', !has('meshhulls'));
check('control: a mesh with no collider component has one', has('meshon'));
// the factory marks the receiver it is handed so the toolkit's sweeps skip it (shadow-fade SW1): the part must BE that receiver
{ const calls = stub.preparedMaterials.filter(([, r]: any[]) => r?.userData?.meshPart === true);
  check('a mesh part enters the material factory as its own material\'s receiver', calls.length >= 3 && calls.every(([m, r]: any[]) => r.material === m && m.name === 'surface'), `${calls.length} of ${stub.preparedMaterials.length} calls`); }
await promoted('modeloff'); await promoted('modelon');
check('control: a model with collider {enabled: false} has none once promoted (runPromoteTail\'s check)', !has('modeloff'));
check('control: a model with no collider component has one once promoted', has('modelon'));
const intoOff = step(4.2, 0), intoOn = step(14.2, 0);
check('a walker stepping 0.2 m into the collision-off mesh\'s box stays where it stepped', !moved(intoOff, 4.2, 0), JSON.stringify(intoOff));
check('control: the same step into the collision-on mesh pushes it out', moved(intoOn, 14.2, 0), JSON.stringify(intoOn));

W.seed({ meshlive: { pos: [5, 0, -6], mesh: MESH, collider: { enabled: false } }, hiddenborn: { pos: [-5, 0, 0], mesh: MESH, hidden: true },
  exactborn: { pos: [30, 0, -6], mesh: MESH, collider: { shape: 'mesh' } }, lightborn: { pos: [-30, 0, -6], light: { intensity: 1 } } });
S.applyView(structuredClone(W.view()));
const meshlive = await realized('meshlive'), hiddenborn = await realized('hiddenborn');
await realized('exactborn'); await realized('exactload');
const lightborn = await realized('lightborn'), lightload = await realized('lightload');
// an Empty owns no collider (its only mesh is a light's gizmo): the structure realizer's retire() fitted one to it
check('born live, a light (an Empty with its gizmo) has no collider', lightborn.userData?.empty === true && !has('lightborn'));
check('control: loaded with the world, the same', lightload.userData?.empty === true && !has('lightload'));
// the structure realizer's retire() refitted a thing it never realized with no preference, after the models realizer
// had fitted it with its own: a collider {shape: "mesh"} became one decided by size
check('born live with collider {shape: "mesh"}: its collider keeps the preference it asked for', C.colliders.get('exactborn')?.pref === 'exact',
  JSON.stringify(C.colliders.get('exactborn')?.pref ?? null));
check('control: loaded with the world, the same', C.colliders.get('exactload')?.pref === 'exact', JSON.stringify(C.colliders.get('exactload')?.pref ?? null));
check('born live with collision off: no collider (neither the mesh part nor the structure realizer fits one)', !has('meshlive'));
check('born live with hidden: true: not drawn (the structure realizer\'s retire() leaves a thing it never realized alone)', hiddenborn.visible === false);
check('control: loaded with hidden: true, not drawn', stub.entities.get('hiddenload')?.visible === false);
check('control: born live and not hidden, drawn', meshlive.visible === true);

live('set', { id: 'meshhulls', component: 'mesh', value: { shape: 'box', size: [4, 4, 4] } });
await until('meshhulls reshaped at its new size', () => { const o = stub.entities.get('meshhulls'); return o?.children.find((c: any) => c.userData?.meshPart)?.userData?.meshSize?.[0] === 4 && o; });
check('a mesh change on a collision-off mesh (reshaped in place) leaves it with no collider', !has('meshhulls'));

console.log('\nsteps off a carrier (models.js execDismount)');
const riders = () => [stub.entities.get('rideoff'), stub.entities.get('rideon')];
await until('the riders realized and mounted', () => { settled(); return riders().every((o: any) => o?.userData?.mountedTo); });
check('mounted: neither rider has a collider while it rides', !has('rideoff') && !has('rideon'));
live('delete', { id: 'rideoff', component: 'parent' });
live('delete', { id: 'rideon', component: 'parent' });
await until('the riders dismounted', () => riders().every((o: any) => o && !o.userData?.mountedTo));
check('dismounted with collision off: no collider', !has('rideoff'));
check('control: dismounted with collision on: a collider', has('rideon'));
// Not here: the carrier's own retire stepping its cargo off (models.js, the step-off in retire). A delete takes the
// cargo with it (the door deletes the subtree), and a mesh change on the carrier didn't reach the step-off either, so its
// guard is the same collisionOwnedElsewhere read as execDismount's, held by reading.

console.log('\na structure thing (structure.js realize)');
const boxes = (id: string) => C.structureBoxIds(id).filter((k: string) => !k.endsWith('#mask'));
const wallCentre = (id: string) => {
  const k = boxes(id).find((b: string) => C.colliders.get(b)?.structKind === 'wall');
  const e = k && C.colliders.get(k);
  return e ? [e.obj.position.x + (e.box.min.x + e.box.max.x) / 2, e.obj.position.z + (e.box.min.z + e.box.max.z) / 2] : null;
};
check('control: collision on, its floor and wall boxes register', boxes('houseon').length === 3, JSON.stringify(C.structureBoxIds('houseon')));
const onWall = wallCentre('houseon');
const atOn = onWall ? step(onWall[0], onWall[1]) : null;
check('control: a walker at its wall\'s centre is pushed out', !!atOn && moved(atOn, onWall![0], onWall![1]), JSON.stringify([onWall, atOn]));
check('collision off: no floor or wall box, only the grass mask', boxes('houseoff').length === 0 && C.structureBoxIds('houseoff').some((k: string) => k.endsWith('#mask')),
  JSON.stringify(C.structureBoxIds('houseoff')));
check('collider {blocks: ["hulls"]}: no floor or wall box, only the grass mask', boxes('househulls').length === 0 && C.structureBoxIds('househulls').some((k: string) => k.endsWith('#mask')),
  JSON.stringify(C.structureBoxIds('househulls')));
// the same wall, 40 m east: houseoff stands at [20, 0, 10], houseon at [-20, 0, 10]
const atOff = onWall ? step(onWall[0] + 40, onWall[1]) : null;
check('collision off: a walker where its wall stands stays where it stepped', !!atOff && !moved(atOff, onWall![0] + 40, onWall![1]), JSON.stringify(atOff));
live('set', { id: 'houseon', component: 'collider', value: { enabled: false } });
check('switching a building\'s collision off live takes its boxes away and keeps its mask', boxes('houseon').length === 0 && C.structureBoxIds('houseon').some((k: string) => k.endsWith('#mask')),
  JSON.stringify(C.structureBoxIds('houseon')));
live('set', { id: 'houseon', component: 'collider', value: { enabled: true } });
check('…and back on brings them back', boxes('houseon').length === 3, JSON.stringify(C.structureBoxIds('houseon')));
live('delete', { id: 'houseoff', component: 'structure' });
check('a collision-off building\'s structure removed: its anchor comes back with no collider', !has('houseoff') && C.structureBoxIds('houseoff').length === 0);
live('delete', { id: 'houseon', component: 'structure' });
check('control: a collision-on building\'s structure removed: its anchor comes back drawn and solid',
  has('houseon') && stub.entities.get('houseon')?.visible === true, JSON.stringify([has('houseon'), stub.entities.get('houseon')?.visible]));
live('delete', { id: 'househidden', component: 'structure' });
check('a hidden building\'s structure removed: its anchor comes back still hidden', stub.entities.get('househidden')?.visible === false,
  JSON.stringify(stub.entities.get('househidden')?.visible ?? 'no object'));
live('delete', { id: 'houseexact', component: 'structure' });
check('a building with collider {shape: "mesh"}: its structure removed, its anchor\'s collider keeps that preference',
  C.colliders.get('houseexact')?.pref === 'exact', JSON.stringify(C.colliders.get('houseexact')?.pref ?? null));

console.log('\na building under a carrier (structure.js: the composed world pose; the parent and carrier-pose events)');
// the porch stands at [-30, 0, -20] and the shed 5 m south of it in the porch's frame: its wall centre is at (-29, -15)
const shedWall0 = wallCentre('shed');
check('a building under a carrier stands where the carrier\'s frame puts it', !!shedWall0 && Math.abs(shedWall0[0] + 29) < 1e-6 && Math.abs(shedWall0[1] + 15) < 1e-6, JSON.stringify(shedWall0));
live('set', { id: 'porch', component: 'transform', value: { pos: [-30, 0, -10] } });
const shedWall1 = wallCentre('shed');
check('the carrier moved 10 m south: the building\'s boxes move with it', !!shedWall1 && Math.abs(shedWall1[0] + 29) < 1e-6 && Math.abs(shedWall1[1] + 5) < 1e-6, JSON.stringify(shedWall1));
// reparented, the authority re-expresses the shed's transform so it stays where it is: the boxes stay too
live('set', { id: 'shed', component: 'parent', value: { to: 'cart' } });
const shedWall2 = wallCentre('shed');
check('reparented to the cart (its pose re-expressed in the new frame): the boxes stay where the building stands', !!shedWall2 && Math.abs(shedWall2[0] + 29) < 1e-6 && Math.abs(shedWall2[1] + 5) < 1e-6, JSON.stringify(shedWall2));
live('set', { id: 'shed', component: 'parent', value: { to: 'porch' } });
live('set', { id: 'porch', component: 'transform', value: { pos: [-30, 0, -20] } });

console.log('\na switched-off building (structure.js ignored disabled)');
check('control: an enabled building and one under an enabled thing have their boxes', boxes('housedis').length === 3 && boxes('shed').length === 3, JSON.stringify([C.structureBoxIds('housedis'), C.structureBoxIds('shed')]));
live('set', { id: 'housedis', component: 'disabled', value: true }); live('set', { id: 'porch', component: 'disabled', value: true });
check('switched off, itself or the thing it hangs under: no boxes and not realized', C.structureBoxIds('housedis').length === 0 && C.structureBoxIds('shed').length === 0 && !ST.structureIds().includes('housedis') && !ST.structureIds().includes('shed'),
  JSON.stringify([C.structureBoxIds('housedis'), C.structureBoxIds('shed'), ST.structureIds()]));
live('delete', { id: 'housedis', component: 'disabled' }); live('delete', { id: 'porch', component: 'disabled' });
check('…switched back on, both are built again', boxes('housedis').length === 3 && boxes('shed').length === 3, JSON.stringify([C.structureBoxIds('housedis'), C.structureBoxIds('shed')]));

console.log('\na door leaf under a hinge empty');
const { tickOpenables } = await import('../../client/lib/realize/openable.js');
await until('the hinge, its leaf and the lone leaf realized, the leaf under the hinge', () => { settled(); return stub.entities.get('hinge') && stub.entities.get('sololeaf') && stub.entities.get('leaf')?.userData?.mountedTo === 'hinge'; });
check('(setup) the hinge is an Empty with no collider of its own', stub.entities.get('hinge').userData?.empty === true && !has('hinge'));
check('control: the same leaf standing on its own has a collider', has('sololeaf'));
const soloAt = step(60.5, -40);
check('control: a walker stepping into the lone leaf is pushed out', moved(soloAt, 60.5, -40), JSON.stringify(soloAt));
tickOpenables(0);
check('a leaf under a hinge has a collider', has('leaf'), JSON.stringify(C.colliders.get('leaf') ? 'has one' : null));
const shutAt = step(40.5, -40);
check('a walker stepping into the shut leaf is pushed out', moved(shutAt, 40.5, -40), JSON.stringify(shutAt));
live('set', { id: 'hinge', component: 'openable', value: { open: true, angle: Math.PI / 2, time: 0 } });
tickOpenables(1); tickOpenables(2);
const hq = stub.entities.get('hinge').quaternion;
check('(setup) open, the hinge has turned a quarter about +Y', Math.abs(Math.abs(hq.y) - Math.SQRT1_2) < 1e-6 && Math.abs(Math.abs(hq.w) - Math.SQRT1_2) < 1e-6, JSON.stringify(hq.toArray()));
const openAt = step(40, -40.5);
check('a walker stepping where the open leaf swung to is pushed out', moved(openAt, 40, -40.5), JSON.stringify(openAt));
const wasShutAt = step(40.5, -40);
check('…and where the shut leaf stood is clear once it has swung away', !moved(wasShutAt, 40.5, -40), JSON.stringify(wasShutAt));

await until('the scaled leaf rides its hinge', () => { settled(); return stub.entities.get('thinleaf')?.userData?.mountedTo === 'hinge2'; });
const thinAt = step(40.5, -60), frontAt = step(40.5, -59.6);
check('a leaf scaled [1, 2, 0.1] under a hinge blocks where it stands, and only as thick as it is drawn', moved(thinAt, 40.5, -60) && !moved(frontAt, 40.5, -59.6), JSON.stringify([thinAt, frontAt]));

// mid-swing, the leaf blocks where it is drawn, not where it stood (main's door was its own collider and followed every
// frame; a carried thing's collider is a copy of its pose, so it follows each frame its hinge moves)
await until('the slow leaf rides its hinge', () => { settled(); return stub.entities.get('leaf4')?.userData?.mountedTo === 'hinge4' && has('leaf4'); });
tickOpenables(10);
live('set', { id: 'hinge4', component: 'openable', value: { open: true, angle: Math.PI / 2, time: 2 } });
tickOpenables(100); tickOpenables(1100);   // halfway through its 2 s swing: turned 45°
const hq4 = stub.entities.get('hinge4').quaternion, midAt = step(44.495, -124.495), shut4At = step(44.8, -124);
check('(setup) halfway through a 2 s swing, the hinge has turned an eighth about +Y', Math.abs(Math.abs(hq4.y) - Math.sin(Math.PI / 8)) < 1e-6, JSON.stringify(hq4.toArray()));
check('halfway through its swing, a walker stepping into the leaf where it is drawn is pushed out', moved(midAt, 44.495, -124.495), JSON.stringify(midAt));
check('…and where the shut leaf stood, clear of it now, nothing blocks', !moved(shut4At, 44.8, -124), JSON.stringify(shut4At));
await until('the leaf rides the spinning empty', () => { settled(); return stub.entities.get('leaf5')?.userData?.mountedTo === 'spinner' && has('leaf5'); });
const { tickMotion } = await import('../../client/lib/motion.js');
// the scratch world's lab clock runs ahead of Date.now (the stub's serverNow), so the bag's spin gets a start on this clock
stub.comps.set('spinner', { ...stub.bagOf('spinner'), motion: { type: 'spin', degPerSec: 90, t0: Date.now() } });
const sq = stub.entities.get('spinner').quaternion; tickMotion(); const sy0 = sq.y;
await until('the spinner has turned since its first frame', () => { tickMotion(); return Math.abs(sq.y - sy0) > 0.02; }, { step: 10 });
const l5 = stub.entities.get('leaf5'); l5.updateWorldMatrix(true, false); const e5 = C.colliders.get('leaf5').obj.position, w5 = l5.matrixWorld.elements;
check('a leaf on a spinning empty: its collider stands where the leaf is drawn this frame', Math.hypot(e5.x - w5[12], e5.z - w5[14]) < 1e-6 && Math.hypot(w5[12] - 0.5, w5[14] - 60) > 1e-3, JSON.stringify([[e5.x, e5.z], [w5[12], w5[14]]]));
// a hinge carrying its leaf, mounted onto the spinner while it spins (its carried-things memo already made): the
// leaf follows from then on (the mount drops the memo; the hinge itself has no collider, so no fit or removal would)
await until('the second leaf rides its hinge', () => { settled(); return stub.entities.get('leaf6')?.userData?.mountedTo === 'hinge6' && has('leaf6'); });
live('set', { id: 'hinge6', component: 'parent', value: { to: 'spinner' } });
await until('the hinge rides the spinner', () => { settled(); return stub.entities.get('hinge6')?.userData?.mountedTo === 'spinner'; });
tickMotion(); const sy6 = sq.y;
await until('the spinner has turned since the hinge was mounted', () => { tickMotion(); return Math.abs(sq.y - sy6) > 0.02; }, { step: 10 });
const l6 = stub.entities.get('leaf6'); l6.updateWorldMatrix(true, false); const e6 = C.colliders.get('leaf6').obj.position, w6 = l6.matrixWorld.elements;
check('a hinge with its leaf, mounted onto the spinning empty: the leaf\'s collider stands where it is drawn this frame', Math.hypot(e6.x - w6[12], e6.z - w6[14]) < 1e-6, JSON.stringify([[e6.x, e6.z], [w6[12], w6[14]]]));

// the promote tail (a model's collider is fitted there, models.js runPromoteTail): a GLB leaf under a hinge collides itself,
// rigid in the world, so a scaled one is as thin as it is drawn
await until('the GLB leaf rides its hinge', () => { settled(); return stub.entities.get('glbleaf')?.userData?.mountedTo === 'hinge3'; });
await promoted('glbleaf');
const glbAt = step(40.5, -80), glbFront = step(40.5, -79.7);
check('a GLB leaf (promoted) under a hinge has its own collider, and a walker stepping into it is pushed out', has('glbleaf') && moved(glbAt, 40.5, -80), JSON.stringify([has('glbleaf'), glbAt]));
check('…and scaled [1, 2, 0.1] it blocks only as thick as it is drawn', !moved(glbFront, 40.5, -79.7), JSON.stringify(glbFront));

// a thing in a socket rides an empty (the socket): it owns its collider, where it sits, not its host
await until('the docked thing rides its socket', () => { settled(); return stub.entities.get('docked')?.userData?.mountedTo === 'dockseat'; });
const dockedAt = step(4, -100);
check('a thing sitting in a socket has its own collider where it sits, beside its host, and a walker there is pushed out', has('docked') && moved(dockedAt, 4, -100), JSON.stringify([has('docked'), dockedAt]));
// …and keeps owning it when it changes: a bigger mesh refits it (models.js partsChanged), a collider preference keeps it (applyColliderPref)
live('set', { id: 'docked', component: 'mesh', value: { shape: 'box', size: [2, 2, 1] } }); settled();
const widerAt = step(4.8, -100);
check('a thing in a socket whose mesh grows collides as wide as it is now (its own collider refitted, not its host\'s)', has('docked') && moved(widerAt, 4.8, -100), JSON.stringify([has('docked'), widerAt]));
live('set', { id: 'docked', component: 'collider', value: { shape: 'box' } }); settled();
check('…and given a collider preference it keeps its own collider', has('docked') && moved(step(4, -100), 4, -100), JSON.stringify(has('docked')));

// a carrier that turns empty or solid hands its occupants' collision over: under a group with a mesh a leaf has none
// of its own (the group's covers it, as on main); delete that mesh and the leaf has its own; give an empty a mesh and its leaf's goes
W.seed({ group8: { pos: [0, 0, 140], mesh: MESH }, leaf8: { pos: [0, 0, 0], mesh: LEAF, parent: { to: 'group8', offset: [3, 0, 0] } },
  hinge9: { pos: [20, 0, 140] }, leaf9: { pos: [0, 0, 0], mesh: LEAF, parent: { to: 'hinge9', offset: [3, 0, 0] } } });
S.applyView(structuredClone(W.view()));
await until('the two leaves ride their carriers', () => { settled(); return stub.entities.get('leaf8')?.userData?.mountedTo === 'group8' && stub.entities.get('leaf9')?.userData?.mountedTo === 'hinge9'; });
check('(setup) a leaf under a group with a mesh has no collider of its own; one under an empty has', !has('leaf8') && has('leaf9'), JSON.stringify([has('leaf8'), has('leaf9')]));
live('delete', { id: 'group8', component: 'mesh' }); settled();
const leaf8At = step(3, 140);
check('the group\'s mesh deleted, the leaf has its own collider and a walker stepping into it is pushed out', has('leaf8') && moved(leaf8At, 3, 140), JSON.stringify([has('leaf8'), leaf8At]));
live('set', { id: 'hinge9', component: 'mesh', value: MESH }); settled();
check('an empty given a mesh: its leaf\'s own collider goes (the carrier collides for it now)', !has('leaf9'), JSON.stringify(has('leaf9')));

// a model mounted under an empty while its promote tail is still pending is fitted when the tail runs
W.seed({ hinge10: { pos: [-20, 0, 20] }, glb10: { model: 'eidoverse/assets/models/crate.glb', pos: [-19.5, 0, 20] } });
S.applyView(structuredClone(W.view()));
await until('the GLB has loaded, its promote tail not yet run', () => { M.residencySweep?.(); return stub.entities.get('glb10')?.userData?.lib && M.promoteTailPending() > 0; });
live('set', { id: 'glb10', component: 'parent', value: { to: 'hinge10' } });
await until('the GLB rides the empty', () => stub.entities.get('glb10')?.userData?.mountedTo === 'hinge10');
await promoted('glb10');
check('a GLB mounted under an empty before its promote tail ran has its own collider once the tail runs', has('glb10'), JSON.stringify(has('glb10')));
// a thing in a socket on a model's part follows the part each frame it animates, by an openable or a motion of that part
for (const [h, x] of [['ph1', -40], ['ph2', -30]]) W.seed({ [h]: { pos: [x, 0, 40], mesh: MESH } });
S.applyView(structuredClone(W.view()));
for (const h of ['ph1', 'ph2']) { const o = await realized(h); o.children.find((c: any) => c.userData?.meshPart).name = 'lid'; }
W.seed({ ps1: { pos: [3, 0, 0], parent: { to: 'ph1' }, socket: { name: 'top', part: 'lid' } }, po1: { pos: [0, 0, 0], mesh: { shape: 'box', size: [1, 1, 1] }, parent: { to: 'ps1', offset: [0, 0, 0] } },
  ps2: { pos: [3, 0, 0], parent: { to: 'ph2' }, socket: { name: 'top', part: 'lid' } }, po2: { pos: [0, 0, 0], mesh: { shape: 'box', size: [1, 1, 1] }, parent: { to: 'ps2', offset: [0, 0, 0] } } });
S.applyView(structuredClone(W.view()));
await until('the two occupants sit in their sockets on the lids', () => { settled(); return has('po1') && has('po2') && stub.entities.get('ps1')?.parent?.name === 'lid' && stub.entities.get('ps2')?.parent?.name === 'lid'; });
const drawnVsCollider = (id: string) => { const o = stub.entities.get(id); o.updateWorldMatrix(true, false); const e = C.colliders.get(id).obj.position, w = o.matrixWorld.elements; return [Math.hypot(e.x - w[12], e.z - w[14]), Math.hypot(w[12] - (id === 'po1' ? -37 : -27), w[14] - 40)]; };
tickOpenables(10); live('set', { id: 'ph1', component: 'openable', value: { open: true, part: 'lid', angle: Math.PI / 2, axis: [0, 1, 0], time: 2 } });
tickOpenables(100); tickOpenables(1100);
const [d1, m1] = drawnVsCollider('po1');
check('a thing in a socket on a lid that opens by a part openable: mid-swing its collider stands where it is drawn', d1 < 1e-6 && m1 > 0.5, JSON.stringify([d1, m1]));
stub.comps.set('ph2', { ...stub.bagOf('ph2'), 'motion:lid': { node: 'lid', type: 'spin', degPerSec: 90, t0: Date.now() } });
const lq = stub.entities.get('ps2').parent.quaternion; tickMotion(); const ly0 = lq.y;
await until('the lid has turned since its first frame', () => { tickMotion(); return Math.abs(lq.y - ly0) > 0.02; }, { step: 10 });
const [d2, m2] = drawnVsCollider('po2');
check('a thing in a socket on a lid spun by a part motion: its collider stands where it is drawn this frame', d2 < 1e-6 && m2 > 1e-3, JSON.stringify([d2, m2]));
// the part's motion and openable taken away, the lid snaps back to rest, and what sits on it goes back with it
{ const { 'motion:lid': _, ...rest2 } = stub.comps.get('ph2'); stub.comps.set('ph2', rest2); tickMotion();
  const [d3, m3] = drawnVsCollider('po2');
  check('a part motion taken away: the lid snaps back, and the collider of the thing in its socket stands where it is drawn, at rest', d3 < 1e-6 && m3 < 1e-6, JSON.stringify([d3, m3])); }
live('delete', { id: 'ph1', component: 'openable' }); tickOpenables(1200);
{ const [d4, m4] = drawnVsCollider('po1');
  check('a part openable taken away mid-swing: the lid goes back to rest, and the collider of the thing in its socket stands where it is drawn', d4 < 1e-6 && m4 < 1e-6, JSON.stringify([d4, m4])); }
// a hinge scaled up refits what it carries at the new size, even before a render has updated the hinge's own matrix
W.seed({ hinge11: { pos: [-60, 0, 40] }, leaf11: { pos: [0, 0, 0], mesh: { shape: 'box', size: [1, 1, 0.1] }, parent: { to: 'hinge11', offset: [0.5, 0, 0] } } });
S.applyView(structuredClone(W.view()));
await until('the leaf rides its hinge', () => { settled(); return stub.entities.get('leaf11')?.userData?.mountedTo === 'hinge11' && has('leaf11'); });
const near11 = step(-59.2, 40);
live('set', { id: 'hinge11', component: 'transform', value: { pos: [-60, 0, 40], q: [0, 0, 0, 1], scale: [2, 2, 2] } }); settled();
const far11 = step(-58.2, 40);
check('a hinge scaled to twice its size: a walker stepping into the outer half of its leaf, drawn two metres wide now, is pushed out', moved(near11, -59.2, 40) && moved(far11, -58.2, 40), JSON.stringify([near11, far11]));
// a move alone doesn't bake what the hinge carries again (only a scale change does): the leaf keeps its box, at its new place
{ const b11 = C.colliders.get('leaf11').box;
  live('set', { id: 'hinge11', component: 'transform', value: { pos: [-60, 0, 44], q: [0, 0, 0, 1], scale: [2, 2, 2] } }); settled();
  const movedAt = step(-58.2, 44), leftAt = step(-58.2, 40);
  check('the scaled hinge moved 4 m at the same scale: its leaf keeps the same box, not baked again, and blocks where it is drawn now', C.colliders.get('leaf11').box === b11 && moved(movedAt, -58.2, 44) && !moved(leftAt, -58.2, 40),
    JSON.stringify([C.colliders.get('leaf11').box === b11, movedAt, leftAt])); }
// a thing held or in flight is out of the walking grid, and so is what it carries (a thing in its socket) until it is back
C.suspendCollider('dock', true); const held8 = step(4, -100);
C.suspendCollider('dock', false); const back8 = step(4, -100);
check('the host of a socket held in a hand: the thing in its socket blocks nobody while it is held, and blocks again once it is put back', !moved(held8, 4, -100) && moved(back8, 4, -100) && has('docked'), JSON.stringify([held8, back8]));
// a still hinge with its leaf moved onto another still host: the leaf's box goes where the leaf is drawn
W.seed({ hinge12: { pos: [-70, 0, 40] }, leaf12: { pos: [0, 0, 0], mesh: { shape: 'box', size: [1, 1, 0.1] }, parent: { to: 'hinge12', offset: [0.5, 0, 0] } }, host12: { pos: [-80, 0, 50] } });
S.applyView(structuredClone(W.view()));
await until('the leaf rides its hinge', () => { settled(); return stub.entities.get('leaf12')?.userData?.mountedTo === 'hinge12' && has('leaf12') && stub.entities.get('host12'); });
live('set', { id: 'hinge12', component: 'parent', value: { to: 'host12' } }); settled();
await until('the hinge rides the host', () => stub.entities.get('hinge12')?.userData?.mountedTo === 'host12');
{ const o = stub.entities.get('leaf12'); o.updateWorldMatrix(true, false); const w = o.matrixWorld.elements, e = C.colliders.get('leaf12').obj.position;
  check('a still hinge moved onto another still host (keeping its place): its leaf\'s collider stands where the leaf is drawn, and blocks there', Math.hypot(e.x - w[12], e.z - w[14]) < 1e-6 && moved(step(w[12], w[14]), w[12], w[14]), JSON.stringify([[e.x, e.z], [w[12], w[14]]])); }
// a held box carrying a hinge and its leaf: the leaf stays out of the walking grid while the box is held, when it is fitted again
// (its mesh changed) and when its hinge, opening, moves it; put back, it blocks where it is drawn
W.seed({ box13: { pos: [-90, 0, 60], mesh: MESH }, hinge13: { pos: [0, 0, 0], parent: { to: 'box13', offset: [3, 0, 0] }, openable: { open: false, angle: Math.PI / 2, time: 0 } },
  leaf13: { pos: [0, 0, 0], mesh: LEAF, parent: { to: 'hinge13', offset: [0.5, 0, 0] } } });
S.applyView(structuredClone(W.view()));
await until('the leaf rides its hinge on the box', () => { settled(); return stub.entities.get('leaf13')?.userData?.mountedTo === 'hinge13' && stub.entities.get('hinge13')?.userData?.mountedTo === 'box13' && has('leaf13'); });
tickOpenables(2000);
const drawn13 = () => { const o = stub.entities.get('leaf13'); o.updateWorldMatrix(true, false); const w = o.matrixWorld.elements; return [+w[12].toFixed(3), +w[14].toFixed(3)]; };
const free13 = step(-86.5, 60);
C.suspendCollider('box13', true);
live('set', { id: 'leaf13', component: 'mesh', value: { shape: 'box', size: [1, 2, 0.2] } }); settled();
const refit13 = step(-86.5, 60);
check('a leaf on a hinge on a held box, fitted again (its mesh changed): it blocks nobody while the box is held', moved(free13, -86.5, 60) && !moved(refit13, -86.5, 60) && has('leaf13'), JSON.stringify([free13, refit13, has('leaf13')]));
live('set', { id: 'hinge13', component: 'openable', value: { open: true, angle: Math.PI / 2, time: 0 } }); tickOpenables(2001); tickOpenables(2002);
const [ox13, oz13] = drawn13(), open13 = step(ox13, oz13);
check('…and opened while the box is held, the leaf swung away blocks nobody where it is drawn', Math.hypot(ox13 + 86.5, oz13 - 60) > 0.4 && !moved(open13, ox13, oz13), JSON.stringify([[ox13, oz13], open13]));
C.suspendCollider('box13', false);
const back13 = step(ox13, oz13);
check('…and the box put back, the leaf blocks where it is drawn', moved(back13, ox13, oz13), JSON.stringify(back13));
// a hinge taken off its host and moved in one view (the pose change read first, while it still hangs): its leaf's box goes with it
W.seed({ host14: { pos: [-110, 0, 60] }, hinge14: { pos: [0, 0, 0], parent: { to: 'host14', offset: [0, 0, 0] } }, leaf14: { pos: [0, 0, 0], mesh: LEAF, parent: { to: 'hinge14', offset: [0.5, 0, 0] } } });
S.applyView(structuredClone(W.view()));
await until('the leaf rides its hinge on the host', () => { settled(); return stub.entities.get('leaf14')?.userData?.mountedTo === 'hinge14' && stub.entities.get('hinge14')?.userData?.mountedTo === 'host14' && has('leaf14'); });
for (const [tool, args] of [['delete', { id: 'hinge14', component: 'parent' }], ['set', { id: 'hinge14', component: 'transform', value: { pos: [-110, 0, 70], q: [0, 0, 0, 1] } }]] as const) { const r = W.call(tool, args); if (!r.ok) throw new Error(`${tool} refused: ${JSON.stringify(r.refused)}`); }
S.applyView(structuredClone(W.view())); settled();
{ const o = stub.entities.get('leaf14'); o.updateWorldMatrix(true, false); const w = o.matrixWorld.elements, e = C.colliders.get('leaf14').obj.position;
  check('a hinge taken off its host and moved 10 m in the same view: its leaf\'s collider stands where the leaf is drawn, and blocks there', !stub.entities.get('hinge14').userData?.mountedTo && Math.abs(w[14] - 70) < 1e-6 && Math.hypot(e.x - w[12], e.z - w[14]) < 1e-6 && moved(step(w[12], w[14]), w[12], w[14]),
    JSON.stringify([[e.x, e.z], [w[12], w[14]]])); }
// a hinge moved under a scaled host (parent and pose in one batch): its leaf is baked again at the scale it has there
W.seed({ host15: { pos: [-130, 0, 60], mesh: MESH, scale3: [2, 2, 2] }, hinge15: { pos: [-140, 0, 60] }, leaf15: { pos: [0, 0, 0], mesh: { shape: 'box', size: [1, 1, 0.1] }, parent: { to: 'hinge15', offset: [0.5, 0, 0] } } });
S.applyView(structuredClone(W.view()));
await until('the leaf rides its hinge, and the host is there', () => { settled(); return stub.entities.get('leaf15')?.userData?.mountedTo === 'hinge15' && has('leaf15') && stub.entities.get('host15'); });
live('batch', { requests: [{ verb: 'set', args: { id: 'hinge15', component: 'parent', value: { to: 'host15' } } }, { verb: 'set', args: { id: 'hinge15', component: 'transform', value: { pos: [3, 0, 0], q: [0, 0, 0, 1], scale: [1, 1, 1] } } }] }); settled();
{ const b = C.colliders.get('leaf15')?.box, w15 = b ? +(b.max.x - b.min.x).toFixed(4) : null, outer15 = step(-122.1, 60);
  check('a hinge moved under a host scaled ×2: its leaf, drawn two metres wide there, has a box two metres wide, and a walker in its outer half is pushed out', stub.entities.get('hinge15')?.userData?.mountedTo === 'host15' && w15 === 2 && moved(outer15, -122.1, 60),
    JSON.stringify([w15, outer15])); }
// a live scale drag (build.js) only reindexes the host: its leaf is still baked again at the scale it has now
{ const h11 = stub.entities.get('hinge11'); h11.scale.setScalar(3); h11.updateMatrixWorld(true); C.reindexCollider('hinge11');
  const b = C.colliders.get('leaf11').box, w = +(b.max.x - b.min.x).toFixed(4);
  check('a hinge dragged live to three times its size (reindexed, not refitted): its leaf\'s box is three metres wide', w === 3, JSON.stringify(w)); }
rmSync(SCRATCH, { recursive: true, force: true });
done();
