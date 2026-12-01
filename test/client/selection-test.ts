// selection-test — the ONE selection store (client/lib/edit/selection.js) and the listener that
// depends on it. Headless: no three, no DOM.
//
// Pins (C6, PLAN-refactor-2026-10-12): set/extend/toggle/clear semantics; primary = the LAST id (the active one: the last
// added, Maya/Blender/Unity/Unreal; Rab, after #352);
// exactly one 'selection' bus event per change and none for a no-op; the old `extending` flag's
// contract ("un-primary promotes the next and the set survives") as "toggle(primary) emits once";
// and structure_ui follows 'selection', not the retired 'sg:selected' (the mutation: emit
// 'sg:selected' alone and the building must NOT change).
//   BUN_RUNTIME_TRANSPILER_CACHE_PATH=0 bun test/client/selection-test.ts
import { fileURLToPath } from "node:url";
import { plugin } from 'bun';
import { stubResolve } from '../harness/stub.ts';
const here = (f: string) => fileURLToPath(new URL(f, import.meta.url));
plugin({ name: 'selection-test-stubs', setup(b) {
  for (const m of ['core', 'writes', '(ui/)?ui'])
    stubResolve(b, new RegExp(`^(\\.\\.?/)+${m}\\.js$`), () => ({ path: here('../stubs/selection-test-stub.mjs') }));
  stubResolve(b, /^\.\.?\/realize\/structure\.js$/, () => ({ path: here('../stubs/selection-test-stub.mjs') }));
} });

import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { suite } from "../gate/suite.ts";
GlobalRegistrator.register();   // structure_ui's init adds window listeners

const { bus } = await import('../../client/lib/base.js');
const Sel = await import('../../client/lib/edit/selection.js');
const { state } = await import('../../client/lib/state.js');
const SU = await import('../../client/lib/edit/structure_ui.js');

const S = suite("selection");
const check = (name: string, ok: unknown, detail?: unknown) => S.check(name, ok, detail);
const J = (v: unknown) => JSON.stringify(v);

const events: any[] = [];
bus.on('selection', (s: any) => events.push(J(s)));
const drain = () => events.splice(0);

console.log('SELECTION — one store, one event');

Sel.clear();
drain();
check('empty: ids [] and kind null', J(Sel.selection()) === J({ ids: [], kind: null }), J(Sel.selection()));
check('empty: primary null', Sel.primary() === null);
Sel.clear();
check('clear on empty emits nothing', drain().length === 0);

Sel.set(['a']);
check("set(['a']) → ids ['a'], kind 'things'", J(Sel.selection()) === J({ ids: ['a'], kind: 'things' }), J(Sel.selection()));
check('set emits exactly once, with the new selection', J(drain()) === J([J({ ids: ['a'], kind: 'things' })]));
Sel.set(['a']);
check('set to the same selection emits nothing', drain().length === 0);
check('the returned selection is a copy', (() => { const s = Sel.selection(); s.ids.push('zzz'); return Sel.primary() === 'a' && Sel.selection().ids.length === 1; })());

Sel.set(['b', 'c', 'b', 'c']);
check('set dedupes and keeps order', J(Sel.selection().ids) === J(['b', 'c']), J(Sel.selection().ids));
check('primary = the LAST id (the active one, the last added)', Sel.primary() === 'c', String(Sel.primary()));
check('one event', drain().length === 1);

Sel.extend(['c', 'd', 'e']);
check('extend (a box select) adds the missing ids BEFORE the primary, which stays the active one', J(Sel.selection().ids) === J(['b', 'd', 'e', 'c']) && Sel.primary() === 'c', J(Sel.selection().ids));
check('extend emits once', drain().length === 1);
Sel.extend(['c']);
check('extend with nothing new emits nothing', drain().length === 0);
Sel.extend('f');
check('extend takes a single id too', J(Sel.selection().ids) === J(['b', 'd', 'e', 'f', 'c']) && drain().length === 1, J(Sel.selection().ids));

Sel.toggle('d');
check('toggle removes a present non-primary', J(Sel.selection().ids) === J(['b', 'e', 'f', 'c']) && Sel.primary() === 'c', J(Sel.selection().ids));
check('toggle emits once', drain().length === 1);
Sel.toggle('g');
check('toggle adds an absent id at the end: it is the primary (the active one)', J(Sel.selection().ids) === J(['b', 'e', 'f', 'c', 'g']) && Sel.primary() === 'g' && drain().length === 1, J(Sel.selection().ids));
Sel.toggle('g');
check("toggle(primary) takes it out and KEEPS the rest (the old `extending` contract)", J(Sel.selection().ids) === J(['b', 'e', 'f', 'c']), J(Sel.selection().ids));
check('…in ONE event (the old path emitted sg:selected mid-promotion and relied on a flag to survive it)', drain().length === 1);
check('…and the primary passes to the one added before it', Sel.primary() === 'c', String(Sel.primary()));

Sel.clear();
check('clear → empty, kind null', J(Sel.selection()) === J({ ids: [], kind: null }));
check('clear emits once', drain().length === 1);
Sel.toggle('h');
check('toggle on empty selects it (primary)', Sel.primary() === 'h' && Sel.selection().kind === 'things' && drain().length === 1);
Sel.toggle('h');
check('toggle the only id → empty', Sel.selection().ids.length === 0 && Sel.selection().kind === null && drain().length === 1);
Sel.extend(['i', 'j']);
check('extend on empty: the last becomes primary', Sel.primary() === 'j' && J(Sel.selection().ids) === J(['i', 'j']) && drain().length === 1, String(Sel.primary()));

Sel.set(['@world'], 'world');
check("set with a kind: {ids:['@world'], kind:'world'}", J(Sel.selection()) === J({ ids: ['@world'], kind: 'world' }), J(Sel.selection()));
check('one event', drain().length === 1);
Sel.set(['@world'], 'env:sky');
check('same ids, new kind: a change (one event)', Sel.selection().kind === 'env:sky' && drain().length === 1);
Sel.set([]);
check('set([]) clears (kind null), one event', J(Sel.selection()) === J({ ids: [], kind: null }) && drain().length === 1);
Sel.set(['x'], 'things'); drain();
check('isSelected', Sel.isSelected('x') && !Sel.isSelected('y'));

// ---- the ACTIVE thing is the primary, the LAST added (Maya's key object, Blender's active, Unity's, Unreal's; Rab, after #352).
// One rule in one place: the gizmo, the Inspector and every single-thing tool read primary(); nothing reads the first.
console.log('ACTIVE — the last added');
const pick = (id: string) => (Sel as any).pick?.(id);   // a Shift-click in the viewport (absent before this rule: the rows go red, not throw)
Sel.set(['chair']); drain();
pick('table');
check("Rab's case: the chair, then a Shift-click on the table: both selected, the TABLE active", J(Sel.selection().ids) === J(['chair', 'table']) && Sel.primary() === 'table', J({ ids: Sel.selection().ids, p: Sel.primary() }));
check('…one event', drain().length === 1);
pick('chair');
check('a Shift-click on a selected thing that is not the active one makes it active and takes nothing out', Sel.primary() === 'chair' && Sel.isSelected('table') && Sel.selection().ids.length === 2, J({ ids: Sel.selection().ids, p: Sel.primary() }));
check('…one event', drain().length === 1);
pick('chair');
check('a Shift-click on the active one takes it out; the active passes to the one left', J(Sel.selection().ids) === J(['table']) && Sel.primary() === 'table', J(Sel.selection().ids));
pick('table');
check('…and on the only one, it empties the selection', Sel.selection().ids.length === 0 && Sel.selection().kind === null, J(Sel.selection()));
Sel.set(['x', 'y', 'z']); drain();
Sel.toggle('z');
check('taking the active one out (a Ctrl-click) passes it to the most recently added one left', Sel.primary() === 'y' && J(Sel.selection().ids) === J(['x', 'y']), J(Sel.selection().ids));
Sel.set(['x', 'y', 'z']); pick('x'); pick('x');
check('…and one made active by a Shift-click counts as added then: taking it out passes the active to z, not back to y', Sel.primary() === 'z' && J(Sel.selection().ids) === J(['y', 'z']), J(Sel.selection().ids));
Sel.set(['m', 'n']); Sel.extend(['o', 'p']);
check('a box select (extend) leaves the active one alone', Sel.primary() === 'n' && Sel.selection().ids.length === 4, J(Sel.selection().ids));
drain();
Sel.set(['r1', 'r2', 'r3'], 'things', 'r1');
check('set(list, kind, active): the named one goes last, as the active one (a Shift range: the row clicked)', Sel.primary() === 'r1' && J(Sel.selection().ids) === J(['r2', 'r3', 'r1']) && drain().length === 1, J(Sel.selection().ids));
Sel.set(['r1', 'r2', 'r3'], 'things', 'r2');
check('same things, a new active one: a change (one event, so the Inspector repaints)', Sel.primary() === 'r2' && drain().length === 1);
Sel.set(['r1', 'r2', 'r3'], 'things', 'r2');
check('…and the same again is a no-op (no event)', drain().length === 0);
Sel.set(['r1', 'r2'], 'things', 'zz');
check('an active id that is not in the list is ignored (the last stands in)', Sel.primary() === 'r2');
Sel.set(['w1', 'w2'], 'world');
check('primaryThing: the primary when the selection is things, else null', Sel.primaryThing?.() === null && (Sel.set(['t1', 't2']), Sel.primaryThing?.() === 't2'));
Sel.clear();
check('empty: primary null', Sel.primary() === null);
drain();

// ---- a listener's view: the payload is the state at emit time, and reading the store inside agrees
{
  let seen: any = null; let agreed = false;
  const off = bus.on('selection', (s: any) => { seen = J(s); agreed = J(Sel.selection()) === J(s); });
  Sel.set(['p', 'q']);
  check('listener gets {ids, kind} and the store already holds it', seen === J({ ids: ['p', 'q'], kind: 'things' }) && agreed, seen);
  off();
  drain();
}

// ---- structure_ui follows 'selection' — and ONLY it
console.log('STRUCTURE_UI — the tools edit the selected building');
state.st.entities = {
  b1: { pos: [0, 0, 0], comp: { structure: { tile: 1, levels: [{ y: 0, tiles: [[0, 0]] }] } } },
  b2: { pos: [20, 0, 0], comp: { structure: { tile: 1, levels: [{ y: 0, tiles: [[0, 0]] }] } } },
  crate: { pos: [5, 0, 5], comp: {} },
};
SU.initStructureUI();
Sel.set(['b1']);
check("set(['b1']) → structure_ui's building is b1", SU.structureSelection() === 'b1', String(SU.structureSelection()));
Sel.set(['b1', 'b2']);
check('the PRIMARY (the last added) is the building (b2)', SU.structureSelection() === 'b2', String(SU.structureSelection()));
bus.emit('sg:selected', 'b1');
check("MUTATION: 'sg:selected' alone moves nothing (structure_ui no longer listens to it)", SU.structureSelection() === 'b2', String(SU.structureSelection()));
Sel.set(['@world'], 'world');
check('a world selection is no building', SU.structureSelection() === null, String(SU.structureSelection()));
Sel.set(['crate']);
check('a thing that is not a building: selectedId follows (target() decides it is not a building)', SU.structureSelection() === 'crate');
Sel.clear();
check('clear → null', SU.structureSelection() === null);
drain();

S.done();
