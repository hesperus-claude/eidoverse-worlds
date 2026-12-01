// dragsmooth — someone else's live drag, drawn smoothly (Rab, from a second tab: "it's choppy… And smooth drags.").
// A drag's samples come at 15 Hz from its lead and round-robin from a group's followers (edit/multimove.js RELAY_MS,
// RELAY_PER_TICK): one follower of three is heard at ~5 Hz. Drawn where each sample lands, the thing jumps. So, as remotes.js
// draws bodies, each dragged thing is drawn a little behind its newest sample, between the two samples that bracket that
// moment: position and size linearly, the turn by slerp.
//   the delay is interpdelay.js's, fed the gap between this thing's samples (where remotes.js feeds a body's lateness): one gap
//   and one send interval of room, never under its 110 ms. That is ~130 ms behind a lead (66 ms apart) and ~270 ms behind one of
//   three followers (~200 ms apart): a fixed ~110 ms would run past a follower's newest sample every time and stall on it.
//   samples are stamped on arrival (performance.now()): the drag relay carries no clock (server/messages.ts drag).
//   the drawn moment never passes the newest sample (it holds there: no extrapolation) and never goes back; each frame it
//   advances by the frame's time and drifts toward `now − delay`, so a sample that comes late resumes the motion from where it
//   held instead of jumping to catch up.
// A drag's first sample starts from where the thing stands; its last (`end`) is reached, drawn, and the track is done (onDone):
// from then on the log's transform is the thing's own again. A frame where the drawn moment didn't move draws nothing, so a
// held drag doesn't fight a write from the log.

import { THREE } from '../core.js';
import { noteLateness, interpDelay } from '../player/interpdelay.js';
import { RELAY_MS } from './multimove.js';

const BUF_MAX = 8;          // a few samples: the bracket around the drawn moment, and room for a burst
const DRIFT_MS = 200;       // how quickly the drawn moment eases toward `now − delay` (a time constant: frame-rate independent)
const tracks = new Map();   // id -> { buf: [{ t, pos, q, scale, end }], gap, at, last }
const _e = new THREE.Euler();

/** A drag sample (the relay's {pos, yaw, q, scale, end}) as a whole pose: what it leaves out is the previous sample's, as when it
 *  was written straight onto the thing (a yaw alone turns about Y and keeps the rest). */
function poseOf(msg, prev, t) {
  const pos = Array.isArray(msg.pos) && msg.pos.length === 3 ? new THREE.Vector3(...msg.pos) : prev.pos.clone();
  const scale = Array.isArray(msg.scale) && msg.scale.length === 3 ? new THREE.Vector3(...msg.scale) : prev.scale.clone();
  let q;
  if (Array.isArray(msg.q) && msg.q.length === 4) q = new THREE.Quaternion(...msg.q);
  else if (msg.yaw != null) { _e.setFromQuaternion(prev.q); _e.y = msg.yaw; q = new THREE.Quaternion().setFromEuler(_e); }
  else q = prev.q.clone();
  return { t, pos, q, scale, end: msg.end === true };
}

/** A sample of someone's drag of `id` (whose object is `obj`), heard at `now`. */
export function noteDrag(id, obj, msg, now = performance.now()) {
  let tr = tracks.get(id);
  if (!tr) {
    // a new drag starts from where the thing stands, one send interval before its first sample: it moves once the drawn moment
    // reaches that, as it would have between two samples
    const t0 = now - RELAY_MS;
    tr = { buf: [{ t: t0, pos: obj.position.clone(), q: obj.quaternion.clone(), scale: obj.scale.clone(), end: false }], gap: null, at: t0, last: now };
    tracks.set(id, tr);
  } else tr.gap = noteLateness(tr.gap, now - tr.buf[tr.buf.length - 1].t);
  tr.buf.push(poseOf(msg, tr.buf[tr.buf.length - 1], now));
  while (tr.buf.length > BUF_MAX) tr.buf.shift();
}

/** Each frame: every drag in flight drawn at its moment, by draw(id, pos, q, scale) when that moment moved; onDone(id) once a
 *  drag's last sample is drawn. */
export function stepDrags(draw, onDone, now = performance.now()) {
  for (const [id, tr] of tracks) {
    const buf = tr.buf, newest = buf[buf.length - 1];
    const dt = Math.max(0, now - tr.last); tr.last = now;
    let at = tr.at + dt;
    at += (now - interpDelay(tr.gap) - at) * (1 - Math.exp(-dt / DRIFT_MS));
    at = Math.min(newest.t, Math.max(tr.at, at));
    const moved = at > tr.at; tr.at = at;
    while (buf.length > 2 && buf[1].t <= at) buf.shift();   // the older bracket's left edge is behind us
    if (moved) {
      let i = 1; while (i < buf.length - 1 && buf[i].t < at) i++;
      const a = buf[i - 1], b = buf[i], span = b.t - a.t, k = span > 0 ? THREE.MathUtils.clamp((at - a.t) / span, 0, 1) : 1;
      draw(id, _p.lerpVectors(a.pos, b.pos, k), _q.slerpQuaternions(a.q, b.q, k), _s.lerpVectors(a.scale, b.scale, k));
    }
    if (at >= newest.t && newest.end) { tracks.delete(id); onDone(id); }
  }
}
const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3();

/** Forget a drag (its claim lapsed, or a snapshot replaced the world): the thing stays where it was last drawn. */
export function dropDrag(id) { tracks.delete(id); }
export function dropAllDrags() { tracks.clear(); }
