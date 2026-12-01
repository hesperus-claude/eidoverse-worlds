// selection — the editor's ONE selection: `{ ids, kind }`; the LAST is the PRIMARY. One 'selection' bus
// event per change, none for a no-op. Headless: nothing here knows whether an id exists (callers check `entities`).
//
// THE PRIMARY IS THE ACTIVE THING, THE LAST ADDED (Maya's key object, Blender's active object, Unity's active GameObject,
// Unreal's last selected; Rab, after #352). The gizmo anchors on it (multimove.js leadOf still picks what moves), the Inspector
// shows it, every single-thing tool acts on it, and its box is drawn in its own colour. Every reader asks primary() or
// primaryThing(); nothing reads the first. The rule lives in the order of `ids`, so the event's payload carries it too. Only the
// last place means anything: the rest is roughly the order added (a box select and a Shift-pick reorder it), so no tool may give
// ids[0] a role (the reset button's is the primary):
//   - an add goes last, so it is active; a Shift-click on a member that isn't active (pick) moves it last, as if added again
//   - a box select (extend) adds before the primary: the active one stays
//   - taking the primary out leaves the one added before it last: the active passes to the most recently added left
//
//   kind: 'things' (placed entities) | 'world' (the @world entity) | 'env:<key>' (the world with one environment
//         card in focus) | null when empty
//
// scenegraph.sceneSelected() and panels.js selection() are thin adapters over this: the 'things' view of the store.
import { bus } from '../base.js';

let ids = [];
let kind = null;
let gen = 0;      // bumped on every change: a selection made later (when an async reply lands) checks it hasn't moved

const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const dedupe = (list) => { const out = []; for (const id of list ?? []) if (id != null && !out.includes(id)) out.push(id); return out; };
/** `list` with `a` moved last (the active one), when it is in it. */
const last = (list, a) => (a != null && list.includes(a) ? [...list.filter((x) => x !== a), a] : list);

function commit(next, k) {
  const nk = next.length ? k : null;
  if (nk === kind && same(next, ids)) return false;
  ids = next; kind = nk; gen++;
  bus.emit('selection', selection());
  return true;
}

/** The selection, as a copy: `{ ids, kind }`, the primary last. */
export const selection = () => ({ ids: [...ids], kind });
/** The PRIMARY, the active thing: the last added, or null. */
export const primary = () => ids.at(-1) ?? null;
/** The primary when the selection is things (not the world, not an environment card), else null. */
export const primaryThing = () => (kind === 'things' ? primary() : null);
export const isSelected = (id) => ids.includes(id);
export const isEmpty = () => ids.length === 0;

/** Replace the selection, in the list's order (its last is the primary). An empty list clears. `a`, if in the list, is moved
 *  last to be the primary (a Shift range: the row clicked; a press on one of several: the thing pressed). */
export function set(list, k = 'things', a = null) { return commit(last(dedupe(Array.isArray(list) ? list : [list]), a), k); }
/** Add what is missing (a box select: never takes one off), before the primary, which stays the active one. On an empty
 *  selection the last added becomes the primary. */
export function extend(list, k = 'things') {
  const add = dedupe(Array.isArray(list) ? list : [list]).filter((id) => !ids.includes(id));
  if (!add.length) return false;
  return commit(kind === k || kind === null ? [...ids.slice(0, -1), ...add, ...ids.slice(-1)] : add, k);
}
/** A Ctrl-click: add it if absent (it becomes the primary), take it out if present (taking the primary out passes it to the
 *  one added before), in one event. */
export function toggle(id, k = 'things') {
  if (id == null) return false;
  if (kind !== null && kind !== k) return set([id], k);
  return commit(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id], k);
}
/** A Shift-click in the viewport (Blender, Unity): add it if absent; a member that isn't the primary becomes it (nothing taken
 *  out); the primary itself is taken out, and the one added before it becomes the primary. */
export function pick(id, k = 'things') {
  if (id == null) return false;
  if (kind !== null && kind !== k) return set([id], k);
  return id === primary() ? toggle(id, k) : commit([...ids.filter((x) => x !== id), id], k);
}
export function clear() { return commit([], null); }

/** A mark of the selection as it stands now. */
export const mark = () => gen;
/** Select `list` only if the selection hasn't changed since `since` (a `mark()`): a selection that follows an async step
 *  (a duplicate's reply, a placed thing appearing) must not undo what the person picked while it was in flight. */
export function setIfUnchanged(since, list, k = 'things', a = null) { return gen === since ? set(list, k, a) : false; }
