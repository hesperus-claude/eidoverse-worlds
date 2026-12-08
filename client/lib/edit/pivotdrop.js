// The pivot tool's (P) decisions, apart from its drawing (gizmo.js), so they read as plain data and can be checked headless.
import { hingeOps } from '../../../shared/hierarchy.js';
import { hingeInView } from '../../../shared/hinge.js';

/** The hinge `id` turns about now (a sound hinge {of} mark: shared/hinge.js), or null: where the tool's handle starts. */
export const pivotHinge = (world, id) => hingeInView(world, id);

/** A drop of the handle at `p` (the thing's own frame, before scale): {r: hingeOps' answer, or null when nothing changes},
 *  and the line the tool says. Its own origin is no change for a thing with no hinge; with one, it moves the hinge there. */
export function pivotDrop(world, id, p) {
  const r = !pivotHinge(world, id) && p.every((v) => v === 0) ? null : hingeOps(world, id, p);
  const said = !r ? "The handle is at the thing's own origin. The thing already turns about its origin, so the pivot tool changed nothing."
    : r.errors.length ? r.errors[0] : r.hinge === '$hinge' ? 'The pivot tool made a hinge at this point, so the thing now turns about it.'
    : "The pivot tool moved the hinge to this point. The thing's swing, spin or turning opening moved with the hinge, and the thing stayed where it is.";
  return { r, said };
}
