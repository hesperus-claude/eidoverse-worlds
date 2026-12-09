import { qRotate, qConj } from './rot.js';
import { AXES } from './axes.js';
import { enc } from './protocol/names.js';

const isBag = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
const vec3 = (v, d) => (Array.isArray(v) && v.length === 3 && v.every(Number.isFinite) ? v : d);

/** A thing at local transform `t` ({pos, q, scale}) made to turn about point `p` (its own frame, before scale):
 *  `hinge` is an empty's transform in the thing's old parent frame (at the point, the thing's orientation, unit scale),
 *  `leaf` the thing's transform under it. The thing's world pose is unchanged; `round` (a position's rounding, as its
 *  writer stores it) is applied to the hinge first, and the leaf is placed from the rounded hinge. */
export function hingeSplit(t, p, round = (v) => v) {
  const pos = vec3(t?.pos, [0, 0, 0]), q = Array.isArray(t?.q) && t.q.length === 4 ? t.q : [0, 0, 0, 1], s = vec3(t?.scale, [1, 1, 1]);
  const c = vec3(p, [0, 0, 0]).map((v, i) => v * s[i]); const qc = qRotate(q, c);
  const hp = pos.map((v, i) => round(v + qc[i])), lp = qRotate(qConj(q), pos.map((v, i) => v - hp[i])).map((v) => round(v) + 0);
  return { hinge: { pos: hp, q: [...q], scale: [1, 1, 1] }, leaf: { pos: lp, q: [0, 0, 0, 1], scale: [...s] } };
}

/** The components (a thing's bag `c`) that turn it about its origin, which go up to its hinge: a whole-thing spin or
 *  pendulum, an openable that turns, and the reactions that drive them. `up` moves; `reactions` is what stays (null: none
 *  do). A lock stays on the thing: a marked hinge is guarded by its thing's lock (authority/gate.js). */
export function hingeTurners(c) {
  const up = {};
  if (isBag(c?.motion) && typeof c.motion.part !== 'string' && (c.motion.type === 'spin' || c.motion.type === 'pendulum')) up.motion = c.motion;
  if (isBag(c?.openable) && !c.openable.part && !Array.isArray(c.openable.slide)) up.openable = c.openable;
  let reactions = isBag(c?.reactions) ? c.reactions : null;
  if (reactions) {
    const drives = (h) => (h?.kind === 'impulse' && !!up.motion) || ((h?.kind === 'toggle' || h?.kind === 'set') && (h.component ?? (h.kind === 'toggle' ? 'openable' : undefined)) in up);
    const moved = Object.entries(reactions).filter(([, h]) => drives(h));
    if (moved.length) { up.reactions = Object.fromEntries(moved); const kept = Object.entries(reactions).filter(([, h]) => !drives(h)); reactions = kept.length ? Object.fromEntries(kept) : null; }
  }
  return { up, reactions };
}

/** What a hinge never has: it is an empty, a point a thing turns about. */
export const HINGE_NOT_EMPTY = Object.freeze(['model', 'mesh', 'socket', 'structure']);

/** The thing whose lock guards `hid` as its hinge, or null: `hid` is an empty marked hinge {of} and that thing still hangs
 *  under it, sound or not (whatever else hangs there). `locked(bag)`: whether a thing's bag is locked. The one rule the
 *  gate (authority/gate.js) and lint (authority/reads.js) read. */
export function hingeGuard(bagOf, hid, locked) {
  const c = bagOf(hid), of = c?.hinge?.of;
  return typeof of === 'string' && !HINGE_NOT_EMPTY.some((x) => c[x] != null) && bagOf(of)?.parent?.to === hid && locked(bagOf(of)) ? of : null;
}

/** Why the thing `hid` can't be a hinge as it stands (its hinge {of} mark), or null: a hinge is an empty (no model,
 *  mesh, socket or structure) whose only child is the thing its mark names. `bagOf(id)`: a thing's components (the
 *  authority's c, or a view's record); `kidsOf(id)`: its children's ids, asked only of a marked empty (an unmarked parent
 *  costs no scan). */
export function hingeProblem(bagOf, kidsOf, hid, decoded = false) {
  const c = bagOf(hid), of = c?.hinge?.of;
  if (!isBag(c?.hinge) || typeof of !== 'string') return `${hid} has a hinge mark that names no thing.`;
  for (const k of HINGE_NOT_EMPTY) if (c[k] != null) return `${hid} is marked as the hinge of ${of}, but ${hid} has a ${k}, and a hinge must be an empty.`;
  const kids = [...kidsOf(hid)];
  const named = (k) => (decoded ? enc(k) === of : k === of);
  if (!kids.some(named)) return `${hid} is marked as the hinge of ${of}, but ${of} doesn't hang under it.`;
  if (kids.length > 1) return `${hid} is marked as the hinge of ${of}, but it holds ${kids.length} things, and a hinge holds only the thing it turns.`;
  return null;
}

/** The thing's hinge: its parent, when that parent is a sound hinge of this very thing (hinge {of}, hingeProblem: an
 *  empty whose only child it is), else null. What place carries, a push swings and the pivot tool moves. An unmarked
 *  parent is never guessed to be one, and a mark that no longer holds (a second child came, the thing left) is never read
 *  as a hinge here: it is inert, never refused, and lint names it. Locks are hingeGuard's, which asks less: an empty so
 *  marked is guarded by its thing's lock while the thing hangs under it, sound or not. `decoded`: the records are a
 *  view's, whose ids come decoded: a mark matches a view id when it is that id's encoding, the one the authority stores,
 *  so the view and the authority agree (an alias that names nothing there names nothing here). */
export function hingeOf(bagOf, id, kidsOf, decoded = false) {
  // a sound mark on the parent names its only child, and `id` is a child of it: so it names `id`
  const p = bagOf(id)?.parent?.to; if (typeof p !== 'string') return null;
  return hingeProblem(bagOf, kidsOf, p, decoded) ? null : p;
}
/** Children by scanning every record (for a caller with no index of them). */
export const scanKids = (ids, bagOf) => (p) => { const out = []; for (const k of ids()) if (bagOf(k)?.parent?.to === p) out.push(k); return out; };
/** hingeOf on the authority's state (`kidsOf`: its children index, when the caller has one), and on a view's records. */
export const hingeIn = (st, id, kidsOf = null) => { const b = (k) => st.entities[k]?.c; return hingeOf(b, id, kidsOf ?? scanKids(() => Object.keys(st.entities), b)); };
export const hingeInView = (world, id) => { const b = (k) => world?.[k]; return hingeOf(b, id, scanKids(() => Object.keys(world ?? {}), b), true); };

/** A copy of a thing's bag without what an older world stored about pivots, which nothing reads now: the pivot
 *  component and a whole motion's pivot field. {c, dropped: [what went]}. A copy, a blueprint's copy and an update
 *  carry the rest; the authority refuses only a new write of either (a fork and an undo carry them as they were). */
export function withoutPivots(c0) {
  const c = { ...c0 }, dropped = [];
  if (c.pivot !== undefined) { delete c.pivot; dropped.push('pivot'); }
  if (isBag(c.motion) && typeof c.motion.part !== 'string' && 'pivot' in c.motion) { const { pivot: _p, ...m } = c.motion; c.motion = m; dropped.push('motion.pivot'); }
  return { c, dropped };
}

/** The id a new hinge for `id` starts from (`<id>-hinge`, made unique by its minter). An escaped or hashed id (x--, h--)
 *  gets a plain one, since a suffix on an escape is no escape a view could decode. */
export const hingeIdBase = (id) => (/^[xh]--/.test(id) ? 'hinge' : `${id.slice(0, 58)}-hinge`);

const fine = (v) => +v.toPrecision(12) + 0;
const clone = (v) => JSON.parse(JSON.stringify(v));

/** A thing's own whole motion when its parent frame changes by `T` ({pos, q}: the new parent's place and turn in the old
 *  parent's frame, unit scale), so it moves in the world as before. An orbit's centre, a path's points and an oscillation's
 *  axis are a point, points and a direction in the parent's frame, so they are rewritten into the new one; an orbit (and a
 *  path that faces its way) also turns with the frame's heading, so its phase takes the heading back. {motion} (the same
 *  object when nothing changes), or {why} when the motion can't be kept: an orbit or a facing path under a tilted frame. */
export function reframeMotion(m, T) {
  if (isBag(m) && typeof m.part !== 'string' && 'pivot' in m) m = withoutPivots({ motion: m }).c.motion;   // an older world's field, read by nothing
  if (!isBag(m) || typeof m.part === 'string' || !['orbit', 'path', 'oscillate'].includes(m.type)) return { motion: m };
  const pos = vec3(T?.pos, [0, 0, 0]), q = Array.isArray(T?.q) && T.q.length === 4 ? T.q : [0, 0, 0, 1], iq = qConj(q);
  if (pos.every((v) => v === 0) && q[0] === 0 && q[1] === 0 && q[2] === 0) return { motion: m };
  const pt = (p) => qRotate(iq, [0, 1, 2].map((i) => p[i] - pos[i])).map(fine);
  const upright = Math.abs(q[0]) < 1e-9 && Math.abs(q[2]) < 1e-9, heading = 2 * Math.atan2(q[1], q[3]);
  const turns = m.type === 'orbit' || (m.type === 'path' && m.face !== false);
  if (turns && !upright) return { why: `${m.type === 'orbit' ? "Its orbit lies flat in its parent's frame, and under a tilted hinge the orbit would tilt as well." : "Its path faces the way it goes in its parent's frame, and under a tilted hinge that facing would tilt as well."} To hinge it anyway, delete its motion first, and then set the motion again on the thing.` };
  const out = { ...m };
  if (m.type === 'orbit') { if (Array.isArray(m.center) && m.center.length === 3 && m.center.every(Number.isFinite)) out.center = pt(m.center);
    if (Math.abs(heading) > 1e-12) out.phase = fine((m.phase ?? 0) - heading); }
  if (m.type === 'path' && Array.isArray(m.points) && m.points.every((p) => Array.isArray(p) && p.length >= 3 && p.slice(0, 3).every(Number.isFinite))) out.points = m.points.map((p) => pt(p));
  if (m.type === 'oscillate' && (q[0] !== 0 || q[1] !== 0 || q[2] !== 0)) { const a = Array.isArray(m.axis) && m.axis.length === 3 ? m.axis : typeof m.axis === 'string' ? AXES[m.axis.toLowerCase()] : null;
    out.axis = qRotate(iq, a ?? [0, 1, 0]).map(fine); }
  return { motion: out };
}

/** What putting a thing (its bag `c`) under its hinge writes, beside the two transforms: `hinge` {component: value} on the
 *  empty, and `thing` {component: value, or null to delete} on the thing. What turns it (hingeTurners) moves up; `hc` is
 *  the hinge's own bag when the empty already exists (its reactions stay beside the ones that come up, and a motion or
 *  openable of its own is never overwritten: {why}; null for a new one). A pivot an older world left on the thing goes. `T` (reframeMotion's) is the thing's frame change, when its parent
 *  changes: its own motion is rewritten so it moves in the world as before. `turn`: the thing's turn in the hinge's frame,
 *  when it isn't none (an empty it already hangs under): the axes that come up are turned by it, so it swings and opens
 *  about the same line. {hinge, thing}, or {why} (reframeMotion's). */
export function hingeWrites(c, hc = null, T = null, turn = null) {
  const { up, reactions } = hingeTurners(c), hinge = {}, thing = {};
  for (const k of ['motion', 'openable']) if (up[k] && hc?.[k] != null) return { clash: k, why: `Both the thing and its hinge already have ${k === 'motion' ? 'a motion' : 'an openable'}, but a hinge can hold only one. Remove one of them first: in the editor, from the hinge's or the thing's inspector; as a request, delete {component: '${k}'} for the hinge or for the thing.` };
  // a reaction of the same name already on the hinge is never overwritten
  for (const [k, h] of Object.entries(up.reactions ?? {})) if (isBag(hc?.reactions) && hc.reactions[k] !== undefined && JSON.stringify(hc.reactions[k]) !== JSON.stringify(h))
    return { clash: 'reactions', why: `Both the thing and its hinge have a reaction named '${k}', and the two differ. Delete or rename one of them first.` };
  for (const [k, v] of Object.entries(up)) if (k !== 'reactions') { hinge[k] = k === 'motion' ? withoutPivots({ motion: clone(v) }).c.motion : clone(v); thing[k] = null; }   // an older world's motion.pivot isn't carried up (#44)
  if (Array.isArray(turn) && turn.length === 4 && (Math.abs(turn[0]) > 1e-12 || Math.abs(turn[1]) > 1e-12 || Math.abs(turn[2]) > 1e-12)) {
    const axis = (v, d) => qRotate(turn, Array.isArray(v) && v.length === 3 ? v : typeof v === 'string' && AXES[v.toLowerCase()] ? AXES[v.toLowerCase()] : d).map(fine);
    if (hinge.motion) hinge.motion.axis = axis(hinge.motion.axis, hinge.motion.type === 'spin' ? [0, 1, 0] : [1, 0, 0]);
    if (hinge.openable) hinge.openable.axis = axis(hinge.openable.axis, [0, 1, 0]);
  }
  if (up.reactions) { hinge.reactions = { ...(isBag(hc?.reactions) ? clone(hc.reactions) : {}), ...clone(up.reactions) }; thing.reactions = reactions ? clone(reactions) : null; }
  if (c?.pivot !== undefined) thing.pivot = null;
  if (T && isBag(c?.motion) && !up.motion) { const r = reframeMotion(c.motion, T); if (r.why) return { why: r.why }; if (r.motion !== c.motion) thing.motion = r.motion; }
  return { hinge, thing };
}
