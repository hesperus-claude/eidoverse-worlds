// clickuse-test.ts — the mouse on things while holding one (R 10-17 20:26, live in the gym): right-clicking the crate she held
// still offered "pick up" beside "put down", and right-clicking the desk while holding a crate offered nothing to put it on.
// Headless, through the real client/lib/player/clickuse.js: every module it reaches that owns a renderer, the DOM or the network is
// a stand-in served from this file (a bun plugin's virtual namespace); three and shared/ are real, so thingAt and aimPoint
// raycast real meshes.
//   BUN_RUNTIME_TRANSPILER_CACHE_PATH=0 bun test/client/clickuse-test.ts
import { plugin } from 'bun';
import { stubResolve } from '../harness/stub.ts';
import { fileURLToPath } from 'node:url';
import { suite } from "../gate/suite.ts";
const THREE_PATH = fileURLToPath(new URL('../../client/node_modules/three/build/three.module.js', import.meta.url));
const STUBS: Record<string, string> = {
  core: `import * as THREE from ${JSON.stringify(THREE_PATH)}; export { THREE };
    export const camera = new THREE.PerspectiveCamera(60, 1, 0.05, 100); camera.position.set(0, 1.6, 0); camera.lookAt(0, 0.4, -3); camera.updateMatrixWorld(true);
    const L = {}; export const canvas = { style: {}, addEventListener: (k, f) => { (L[k] ??= []).push(f); }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }), _fire: (k, e) => { for (const f of L[k] ?? []) f(e); } };
    globalThis.__cu.core = { THREE, camera, canvas };`,
  'edit/myview': `export const outOfMyView = () => false;`,
  world: `export const entities = new Map(); export const bags = {}; export const bagOf = (id) => bags[id]; export const socketsOn = () => []; export const childrenOf = (id) => Object.keys(bags).filter((k) => bags[k]?.parent?.to === id); globalThis.__cu.world = { entities, bags };`,
  'edit/fieldpanels': `export const menus = []; export function contextMenu(x, y, items) { menus.push(items); } export function closeContextMenu() {} globalThis.__cu.panels = { menus };`,
  'ui/ui': `export const flashHint = () => {};`,
  'xr/xrask': `export const xrActive = () => false;`,
  'ui/plainwords': `export const nameOf = (id) => id; export const plain = (w) => w;`,
  thingphysics: `export const held = []; export const calls = [];
    export const physicsApi = { mine: () => held.slice(), grabbable: (id) => (id === 'crate' || id === 'ball' ? { enabled: true } : null), inReach: () => true, whereFromMe: () => null,
      grab: (id) => calls.push(['grab', id]), put: (id, at) => calls.push(['put', id, at]), throw: () => calls.push(['throw']), punt: () => {}, canPunt: () => true, canPutAt: () => true };
    export const requestWithBody = async () => ({ ok: true });
    globalThis.__cu.tp = { held, calls };`,
  // the real ui/useprompt.js (the E prompt) is imported below, beside the stand-in clickuse.js gets: these are its other imports
  'up/world': `export const entities = globalThis.__cu.world.entities; export const bagOf = (id) => globalThis.__cu.world.bags[id]; export const bags = () => Object.entries(globalThis.__cu.world.bags);`,
  'up/base': `export const bus = { on: () => {}, emit: () => {} };`,
  'up/actions': `export const register = () => {};`,
  'up/net': `export const sendRequest = () => {};`,
  'up/state': `export const state = { st: null };`,   // the real ui/plainwords.js (the prompt's names) reads its records from here, and its bags from up/world
  'up/markup': `export const html = (s, ...v) => s.reduce((a, x, i) => a + x + (i < v.length ? v[i] : ''), '');`,
  'ui/useprompt': `export const actionsOf = (id) => globalThis.__cu.acts?.[id] ?? []; export const useThing = (...a) => { (globalThis.__cu.uses ??= []).push(a); };`,
  localbody: `export const trySitOn = () => {};`,
  controller: `export const walkTo = async () => 'arrived'; export const clampToBounds = (x, z) => [x, z];`,
};
plugin({
  name: 'clickuse-stubs',
  setup(b) {
    stubResolve(b, new RegExp(`^\\.\\.?/(${Object.keys(STUBS).join('|')})\\.js$`), (a) => (a.importer.endsWith('clickuse.js') ? { path: a.path.replace(/^\.\.?\//, '').slice(0, -3), namespace: 'cu-stub' } : undefined));
    const UP: Record<string, string> = { '../core.js': 'core', '../world.js': 'up/world', '../edit/myview.js': 'edit/myview', '../base.js': 'up/base', './actions.js': 'up/actions', '../xr/xrask.js': 'xr/xrask',
      '../net.js': 'up/net', '../thingphysics.js': 'thingphysics', './ui.js': 'ui/ui', './markup.js': 'up/markup', '../state.js': 'up/state' };
    // the E prompt's names go through the real ui/plainwords.js (bot review #34: a stand-in nameOf never checked the label shown)
    stubResolve(b, /^\.\.?\/[\w/]+\.js$/, (a) => (/ui\/(useprompt|plainwords)\.js$/.test(a.importer.replace(/\\/g, '/')) && UP[a.path] ? { path: UP[a.path], namespace: 'cu-stub' } : undefined));
    b.onLoad({ filter: /.*/, namespace: 'cu-stub' }, (a) => ({ contents: STUBS[a.path], loader: 'js' }));
  },
});
(globalThis as any).__cu = {};
(globalThis as any).document ??= { pointerLockElement: null };
const winL: Record<string, Function[]> = {}; (globalThis as any).addEventListener = (k: string, f: Function) => { (winL[k] ??= []).push(f); };

const S = suite("clickuse");
const check = (name: string, ok: unknown, detail?: unknown) => S.check(name, ok, detail);

const cu: any = await import('../../client/lib/player/clickuse.js');
const { core, world, panels, tp } = (globalThis as any).__cu;
const { THREE } = core;
cu.initClickUse({ editing: () => false, busy: () => false, myPos: () => new THREE.Vector3(0, 0, 0) });
const scene = new THREE.Scene();
const thing = (id: string, size: number[], at: number[], bag: any) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...size)); m.position.set(...at); m.userData.entityId = id; scene.add(m); m.updateMatrixWorld(true); world.entities.set(id, m); world.bags[id] = bag; return m; };
// a desk 3 m ahead (nothing to pick up or use: a surface), and the crate (held below) on the floor 3 m to the right, out of the click's line
thing('desk', [1.6, 0.8, 0.8], [0, 0.4, -3], { label: 'desk' });
thing('crate', [0.5, 0.5, 0.5], [3, 0.25, 0], { label: 'crate', physics: { kind: 'dynamic' } });
const keys = (offers: any[]) => offers.map((o) => o.k);
const click = (b: number, x = 50, y = 50) => { core.canvas._fire('mousedown', { button: b, clientX: x, clientY: y }); for (const f of winL.mouseup ?? []) f({ button: b, clientX: x, clientY: y }); };

// ---- holding the crate, its own menu: put down and throw, never "pick up"
tp.held.splice(0, Infinity, 'crate');
const own = keys(cu.offersOf('crate'));
check('holding the crate, its menu offers put down and throw', own.includes('put') && own.includes('throw'), JSON.stringify(own));
check('holding the crate, its menu does not offer to pick it up', !own.includes('grab'), JSON.stringify(own));

// ---- holding the crate, a right-click on the desk: put the crate on the desk, where the click landed
panels.menus.length = 0; click(2);
const menu = panels.menus.at(-1)?.map((i: any) => i.k) ?? null;
check('holding the crate, right-clicking the desk offers to put it on the desk', !!menu && menu.includes('puton'), JSON.stringify(menu));
// ---- …and a left-click on the desk sets it down on the desk's top
tp.calls.length = 0; click(0); await new Promise((r) => setImmediate(r));
const put = tp.calls.find((c: any[]) => c[0] === 'put');
check('holding the crate, left-clicking the desk puts it down there, on its top', !!put && put[1] === 'crate' && Math.abs(put[2][0]) < 0.8 && Math.abs(put[2][1] + 3) < 0.4, JSON.stringify(tp.calls));

// ---- holding the crate, a left-click on another thing to pick up still picks it up (its own first use); the menu offers put-on (pick up is the left click's first use, never a menu item while a thing is held)
thing('ball', [0.3, 0.3, 0.3], [0, 0.8, -2], { label: 'ball' });   // in the line of the click, in front of the desk
tp.calls.length = 0; click(0); await new Promise((r) => setImmediate(r));
check('holding the crate, left-clicking a ball picks the ball up (its own first use)', JSON.stringify(tp.calls) === '[["grab","ball"]]', JSON.stringify(tp.calls));
panels.menus.length = 0; click(2); const bm = panels.menus.at(-1)?.map((i: any) => i.k) ?? null;
check('holding the crate, right-clicking the ball offers to put the crate on it', !!bm && bm[0] === 'puton', JSON.stringify(bm));
scene.remove(world.entities.get('ball')); world.entities.delete('ball'); delete world.bags.ball;

// ---- holding nothing, the desk offers nothing (a click on it is not a thing's use) and the crate offers pick up
tp.held.splice(0, Infinity); panels.menus.length = 0; click(2);
check('holding nothing, a right-click on the desk opens no menu', panels.menus.length === 0, JSON.stringify(panels.menus));
check('holding nothing, the crate offers pick up', keys(cu.offersOf('crate')).includes('grab'));

const cuG = (globalThis as any).__cu;
const hinge = new THREE.Group(); hinge.position.set(-0.5, 0, -2); hinge.userData.entityId = 'hinge'; scene.add(hinge);
const leaf = new THREE.Mesh(new THREE.BoxGeometry(1, 1.6, 0.1)); leaf.position.set(0.5, 0.8, 0); leaf.userData.entityId = 'leaf'; hinge.add(leaf); hinge.updateMatrixWorld(true);
world.entities.set('hinge', hinge); world.bags.hinge = { openable: { open: false }, hinge: { of: 'leaf' } };
world.entities.set('leaf', leaf); world.bags.leaf = { mesh: { shape: 'box', size: [1, 1.6, 0.1] }, parent: { to: 'hinge' } };
cuG.acts = { hinge: [{ action: 'open', verb: 'open' }] };
check('a click on a door leaf whose hinge opens picks the hinge', cu.thingAt(50, 50) === 'hinge', cu.thingAt(50, 50));
cuG.uses = []; click(0); await new Promise((r) => setImmediate(r));
check('a left-click on that leaf opens the door', JSON.stringify(cuG.uses) === '[["hinge","open","open"]]', JSON.stringify(cuG.uses));
// bot review #17: holding a crate, the same click still opens the door, as on main where the door owned its open; the crate is not put on the leaf
tp.held.splice(0, Infinity, 'crate'); cuG.uses = []; tp.calls.length = 0; click(0); await new Promise((r) => setImmediate(r));
check('holding a crate, a left-click on a door leaf whose hinge opens opens the door and puts nothing down', JSON.stringify(cuG.uses) === '[["hinge","open","open"]]' && !tp.calls.some((c: any[]) => c[0] === 'put'), JSON.stringify([cuG.uses, tp.calls]));
panels.menus.length = 0; click(2); const hm17 = panels.menus.at(-1)?.map((i: any) => i.k) ?? null;
check('…and its right-click menu offers to open the door and to put the crate on it', !!hm17 && hm17.includes('use:open') && hm17.includes('puton'), JSON.stringify(hm17));
// …but only through its own marked hinge: under the same parent unmarked, a full hand puts the crate on the leaf, as main did
delete world.bags.hinge.hinge; cuG.uses = []; tp.calls.length = 0; click(0); await new Promise((r) => setImmediate(r));
check('holding a crate, a left-click on a leaf under an unmarked parent that opens puts the crate on the leaf, where it was clicked', JSON.stringify(cuG.uses) === '[]' && tp.calls.some((c: any[]) => c[0] === 'put' && c[1] === 'crate' && Array.isArray(c[2]) && Math.abs(c[2][0]) < 0.6 && Math.abs(c[2][1] + 2) < 0.5), JSON.stringify([cuG.uses, tp.calls]));
world.bags.hinge.hinge = { of: 'leaf' };
// …and a leaf whose id is escaped ("Front Door"): the page reads it decoded, the hinge's mark holds the stored spelling (cold read r16 F4)
{ const { enc } = await import('../../shared/protocol/names.js');
  world.entities.delete('leaf'); leaf.userData.entityId = 'Front Door'; world.entities.set('Front Door', leaf);
  world.bags['Front Door'] = world.bags.leaf; delete world.bags.leaf; world.bags.hinge.hinge = { of: enc('Front Door') };
  cuG.uses = []; tp.calls.length = 0; click(0); await new Promise((r) => setImmediate(r));
  check('holding a crate, a left-click on a leaf with an escaped id ("Front Door") under its marked hinge opens the door', enc('Front Door') !== 'Front Door' && JSON.stringify(cuG.uses) === '[["hinge","open","open"]]' && !tp.calls.some((c: any[]) => c[0] === 'put'), JSON.stringify([enc('Front Door'), cuG.uses, tp.calls]));
  world.entities.delete('Front Door'); leaf.userData.entityId = 'leaf'; world.entities.set('leaf', leaf);
  world.bags.leaf = world.bags['Front Door']; delete world.bags['Front Door']; world.bags.hinge.hinge = { of: 'leaf' }; }
tp.held.splice(0, Infinity);
// R 12-07 13:11: the offer names the thing that carries the name: the clicked leaf if it has one, else the door it opens
world.bags.hinge.label = 'hinge'; world.bags.leaf.label = 'door';
panels.menus.length = 0; click(2);
check('a right-click on a leaf named "door" under a hinge named "hinge" offers to open the door, by the leaf\'s name', JSON.stringify(panels.menus.at(-1)?.map((i: any) => i.label)) === '["open door"]', JSON.stringify(panels.menus));
delete world.bags.leaf.label; panels.menus.length = 0; click(2);
check('…and a leaf with no name of its own lends the hinge\'s', JSON.stringify(panels.menus.at(-1)?.map((i: any) => i.label)) === '["open hinge"]', JSON.stringify(panels.menus));
// …and the E prompt (the real ui/useprompt.js) names the leaf in the middle of the view the same way
const UPm: any = await import('../../client/lib/ui/useprompt.js');
UPm.initUsePrompt({ myPos: () => new THREE.Vector3(0, 0, 0), camera: core.camera, editing: () => false, busy: () => false });
world.bags.leaf.label = 'door';
check('the E prompt names the leaf in view by its label, "door", not the hinge whose opening it uses', UPm.usePromptHint() === '<kbd>E</kbd> open “door”' && UPm.usable()?.id === 'hinge', UPm.usePromptHint());
// …but never a labelled thing behind a socket: what sits in a seat isn't how you name the door (a cushion in the leaf's seat socket)
const sockE = new THREE.Group(); sockE.userData.entityId = 'sockE'; sockE.userData.socket = true; leaf.add(sockE);
const cushion = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 0.3)); cushion.position.set(0, 0, 0.1); cushion.userData.entityId = 'cushion'; sockE.add(cushion); hinge.updateMatrixWorld(true);
world.entities.set('sockE', sockE); world.entities.set('cushion', cushion); world.bags.sockE = { socket: { name: 'seat' } }; world.bags.cushion = { label: 'cushion', mesh: { shape: 'box' } };
check('…and never a labelled thing sitting in a socket inside it (the prompt names the hinge, as the use goes)', UPm.usePromptHint() === '<kbd>E</kbd> open “hinge”', UPm.usePromptHint());
leaf.remove(sockE); world.entities.delete('sockE'); world.entities.delete('cushion'); delete world.bags.sockE; delete world.bags.cushion;
delete world.bags.leaf.label;
check('…and the hinge, by its label, when the leaf has no name', UPm.usePromptHint() === '<kbd>E</kbd> open “hinge”', UPm.usePromptHint());
cuG.acts = { leaf: [{ action: 'open', verb: 'open' }] };
check('control: a leaf that opens itself is the thing the click picks', cu.thingAt(50, 50) === 'leaf', cu.thingAt(50, 50));
scene.remove(hinge); world.entities.delete('hinge'); world.entities.delete('leaf'); delete world.bags.hinge; delete world.bags.leaf;

// a full hand climbs only through the hit thing's own hinges (R 12-08: main's door owned its open, and a hinge is that pivot
// moved up one level): a table inside a room that has a reaction takes the crate, as on main; an empty hand climbs to the room
const room = new THREE.Group(); room.position.set(0, 0, -2.2); room.userData.entityId = 'room'; scene.add(room);
const table = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.8)); table.position.set(0, 0.4, 0); table.userData.entityId = 'table'; room.add(table); room.updateMatrixWorld(true);
world.entities.set('room', room); world.bags.room = { reactions: { lights: { kind: 'toggle', component: 'light', field: 'on' } } };
world.entities.set('table', table); world.bags.table = { mesh: { shape: 'box' }, parent: { to: 'room' } };
cuG.acts = { room: [{ action: 'lights', verb: 'switch' }] };
tp.held.splice(0, Infinity, 'crate'); cuG.uses = []; tp.calls.length = 0; click(0); await new Promise((r) => setImmediate(r));
check('holding a crate, a left-click on a table inside a room that has a reaction puts the crate on the table, as on main', JSON.stringify(cuG.uses) === '[]' && tp.calls.some((c: any[]) => c[0] === 'put' && c[1] === 'crate' && Array.isArray(c[2]) && Math.abs(c[2][0]) < 0.6 && Math.abs(c[2][1] + 2.2) < 0.5), JSON.stringify([cuG.uses, tp.calls]));
tp.held.splice(0, Infinity); cuG.uses = []; tp.calls.length = 0; click(0); await new Promise((r) => setImmediate(r));
check('control: with an empty hand, the same click climbs to the room and uses it', JSON.stringify(cuG.uses) === '[["room","lights","switch"]]', JSON.stringify([cuG.uses, tp.calls]));
scene.remove(room); world.entities.delete('room'); world.entities.delete('table'); delete world.bags.room; delete world.bags.table;

// a cup sitting in a chair's seat socket offers nothing itself: the click stops at the socket and never sits you in the
// chair (the authority's use climbs the same way, use.js answererOf; cold read 12-07 #7)
const chair = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6)); chair.position.set(0, 0.25, -2.6); chair.userData.entityId = 'chair'; scene.add(chair);
const seat = new THREE.Group(); seat.position.set(0, 0.3, 0.3); seat.userData.entityId = 'seat'; seat.userData.socket = true; chair.add(seat);
const cup = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3)); cup.position.set(0, 0.2, 0); cup.userData.entityId = 'cup'; seat.add(cup); chair.updateMatrixWorld(true);
for (const [k, o] of [['chair', chair], ['seat', seat], ['cup', cup]] as const) world.entities.set(k, o);
world.bags.chair = { mesh: { shape: 'box' } }; world.bags.seat = { parent: { to: 'chair' }, socket: { name: 'seat' } }; world.bags.cup = { mesh: { shape: 'box' }, parent: { to: 'seat' } };
cuG.acts = { chair: [{ action: 'sit', verb: 'sit' }] };
seat.userData.socket = false;
check('control: with a plain empty where the socket is, the same click climbs from the cup to the chair', cu.thingAt(50, 50) === 'chair', cu.thingAt(50, 50));
seat.userData.socket = true;
check('a click on a cup in a chair\'s seat socket picks nothing (it never climbs through the socket to the chair)', cu.thingAt(50, 50) === null, cu.thingAt(50, 50));
cuG.acts = { seat: [{ action: 'sit', verb: 'sit' }] };
check('…nor to the seat socket itself when it offers a seat: a click on the actionless cup never sits you down (bot r17 #21)', cu.thingAt(50, 50) === null, cu.thingAt(50, 50));
cuG.acts = { chair: [{ action: 'sit', verb: 'sit' }], cup: [{ action: 'drink', verb: 'drink' }] };
check('control: a cup with an action of its own is what the click picks', cu.thingAt(50, 50) === 'cup', cu.thingAt(50, 50));
// …and a socket's own geometry, when the click lands on it first, passes nothing up to the chair either (bot review #39)
seat.remove(cup); world.entities.delete('cup'); delete world.bags.cup;
const pad = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.5)); seat.add(pad); chair.updateMatrixWorld(true);
cuG.acts = { chair: [{ action: 'sit', verb: 'sit' }] };
check('a click on a socket\'s own geometry picks nothing (the socket answers nothing and hands nothing up)', cu.thingAt(50, 50) === null, cu.thingAt(50, 50));

S.done();
