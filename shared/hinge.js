import { qRotate, qConj } from './rot.js';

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
 *  do); `lock`: the hinge is locked too. */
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
  return { up, reactions, lock: c?.lock === true };
}
