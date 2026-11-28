// governor — one quality controller, session-scoped, two-way.
//
// The contract (TEL0S_NOTES §12.6):
//   * every lever moves BOTH ways: what a slow minute takes, a smooth minute gives back;
//   * session-scoped, never a localStorage write: machine pressure is not a preference;
//   * the governor never touches the cloud tier (the resident's ⚙ choice; a sky rebuild is the most expensive
//     operation the client has).
//
// The ladder (LEVERS), in shed order; recovery unwinds it back-to-front, so detail returns first, then pixels, and
// content last:
//
//   casters    the shadow-caster budget halves toward 2 (castShadow is in no pipeline key: a free toggle, §12.1)
//   lights     RESTORE ONLY: never sheds (below); a cap left lowered still climbs back here, in this order
//   emitters   per-emitter instance counts thin (auto → med → low)
//   cosmetics  the 'autos' system (cloud drift, grass wind, billboards) runs at half rate
//   grass      the meadow thins (instanced count, no rebuild)
//   lod        far placed objects fetch their reduced tier sooner (lod_policy.js shed; swaps on the residency sweep)
//   pixels     render scale, −0.25 steps to 0.7
//   detail     LOD bias 2 (far bodies at half rate); the sun's shadow map is left alone (see the lever)
//
// Pacing: a shed needs 3 consecutive slow seconds and resets the counter, one lever per window, so a hitch cannot
// cascade the ladder. A restore needs 5 consecutive smooth seconds (more after a relapse in a headset: the back-off below). The band between counts toward neither, except the
// cruise lever below (§22j).
//
// Slow and smooth are fractions of a TARGET rate (targetFps, below), not absolute numbers: on a flat display the target
// is min(measured refresh, 60) and the fractions are 26/60 and 52/60, so a 60 Hz display decides exactly as the old
// absolute 26 and 52 did (test/client/governor-refresh-test.ts G1 pins that); a 48 or 50 Hz panel restores above 42–43
// instead of never (a 30 Hz panel is not recognised yet: refresh.js says why); a 144 Hz desktop is still held to 60 (60 fps is plenty, and a fast panel must not shed at 100). In a headset
// the target is the session's own refresh, and slow is below 0.9 of it: below refresh is a dropped frame there, felt as
// judder, and the headset guidance is to hold the display rate. Smooth is above 0.97 (an integer count over a ~1 s
// window, so a held 72 Hz reads 72–73 and two drops a second still count as held).
//
// Loading grace (§16.2.D): while the engine is LOADING (warm items, loadwork lanes, promote tails), storm fps is not a
// performance regime and lever moves make it worse (render-target and shadow-map reallocs, §16.1g): both directions
// freeze and the streaks reset. whenCalm() is the storm-edge signal deferred extras wait on: 5 smooth seconds with no
// loading work in flight.

import { renderer, BASE_PIXEL_RATIO } from '../core.js';
import { CONFIG, bus } from '../base.js';
import { busy as budgetBusy, setShare, budgetStats } from './framebudget.js';
import { promoteTailPending, modelQuality } from '../realize/models.js';
import { setSlotCap, getSlotCap, maxSlots,
  setCasterBudget, getCasterBudget, getCasterCeiling, casterCount } from './lightrig.js';
import { setEmitterQuality, emitterQuality, emitterCount } from '../realize/emitters.js';
import { setGrassDensity, getGrassDensity, hasGrass } from '../terrain.js';
import { setLodBias } from '../player/remotes.js';
import { setSystemEvery, getSystemEvery } from './frameloop.js';
import { refreshEstimate } from './refresh.js';
import { toast } from '../ui/ui.js';
import { statusChip, clearStatusChip } from '../ui/statuschips.js';

// the governor's model-detail shed, as a status chip (statuschips.js) for exactly as long as it holds
export const REDUCED_CHIP = {
  id: 'quality-reduced', level: 'attn', label: 'reduced detail', title: 'Distant objects reduced',
  body: 'The frame rate dipped, so objects at middle distance load a lighter version to keep it. ' +
        'Full detail comes back on its own once the frame rate recovers — this chip goes with it.',
  actions: [{ label: 'got it' }, { label: 'hide for this visit', clear: true, run: () => { reducedChipHidden = true; } }],
};

let reducedChipHidden = false;   // the viewer put the chip away (for this visit)
// builder mode: the governor's frame-rate toasts would land on the selection bar; the work still happens
const building = () => typeof document !== 'undefined' && document.body?.classList.contains('build-mode');

// ---- the resident's render-scale dial (§22k) --------------------------------
// The MANUAL override, a persisted preference like clouds⚙ and grass⚙: 'auto' lets the cruise drive; a pinned factor
// sets the base outright and turns the cruise off. The emergency (slow-regime) pixels lever still sheds below a pinned base
// (and restores to it): a crisis outranks a preference, only while it lasts.
const RS_KEY = 'ew-render-scale';
export const RENDER_SCALES = ['auto', '1', '0.85', '0.7'];
let renderScale = RENDER_SCALES.includes(localStorage.getItem(RS_KEY))
  ? localStorage.getItem(RS_KEY) : 'auto';
const residentBase = () =>
  renderScale === 'auto' ? BASE_PIXEL_RATIO : BASE_PIXEL_RATIO * Number(renderScale);

let pixelRatio = BASE_PIXEL_RATIO;
// A pixel-ratio change RESIZES the canvas, which clears its drawing buffer. The governor decides after the frame is
// drawn, so applying here would show a black frame: the change waits for the next frame's start
// (applyPendingPixelRatio, registered just before 'render').
let pendingPR = null;
const setPR = (v) => { pixelRatio = v; pendingPR = v; };
// VR exit resizes the canvas outside the governor (xr.js); the stored ratio is still the truth, so re-assert it
bus.on('xr:exit-resized', () => { pendingPR = pixelRatio; });
/** Apply a pixel-ratio change the governor made, BEFORE this frame renders. */
export function applyPendingPixelRatio() {
  if (pendingPR == null) return;
  if (renderer.xr?.isPresenting) return;   // never mid-session (the ratio scales each eye's viewport); lands after exit
  const v = pendingPR; pendingPR = null;
  renderer.setPixelRatio(v);
}

export const getRenderScale = () => renderScale;
export function setRenderScale(v) {
  if (!RENDER_SCALES.includes(v)) return renderScale;
  renderScale = v;
  localStorage.setItem(RS_KEY, v);
  // an explicit move re-anchors outright: session sheds don't survive the resident taking the wheel
  setPR(residentBase());
  return renderScale;
}
if (renderScale !== 'auto') setPR(residentBase());

// ---- the resident's particle and avatar-detail dials (§22k siblings) --------
// Same contract as render scale: 'auto' lets the governor drive; a pinned value is a persisted preference the levers
// leave alone. Applied at module init so a pin survives a reload (emitters created later inherit the tier; remotes
// read lodBias live).
const EP_KEY = 'ew-particles';
export const PARTICLE_TIERS = ['auto', 'med', 'low'];
let particleTier = PARTICLE_TIERS.includes(localStorage.getItem(EP_KEY)) ? localStorage.getItem(EP_KEY) : 'auto';
export const getParticleTier = () => particleTier;
export function setParticleTier(v) {
  if (!PARTICLE_TIERS.includes(v)) return particleTier;
  particleTier = v;
  localStorage.setItem(EP_KEY, v);
  setEmitterQuality(v);
  return particleTier;
}
if (particleTier !== 'auto') setEmitterQuality(particleTier);

const AD_KEY = 'ew-avatar-detail';
// how often far bodies update: the lodBias multiplier remotes.js applies to its
// distance bands (1 = every frame near, 2 = half rate, 4 = quarter)
export const AVATAR_DETAILS = { auto: null, full: 1, half: 2, low: 4 };
let avatarDetail = Object.hasOwn(AVATAR_DETAILS, localStorage.getItem(AD_KEY)) ? localStorage.getItem(AD_KEY) : 'auto';
export const getAvatarDetail = () => avatarDetail;
export function setAvatarDetail(v) {
  if (!Object.hasOwn(AVATAR_DETAILS, v)) return avatarDetail;
  avatarDetail = v;
  localStorage.setItem(AD_KEY, v);
  setLodBias(v === 'auto' ? (shedDetail ? 2 : 1) : AVATAR_DETAILS[v]);
  return avatarDetail;
}
if (avatarDetail !== 'auto') setLodBias(AVATAR_DETAILS[avatarDetail]);

// ---- the resident's master switch -------------------------------------------
// 'keep full detail': the governor never sheds and the cruise never steps pixels (a builder wants the world as it is).
// Turning it on hands back everything already shed, at once. Persisted; loading grace and the calm signal still run.
// It overrides every lever, including the emergency pixels rung a pinned render scale still yields to.
const FD_KEY = 'ew-full-detail';
let fullDetail = (() => { try { return localStorage.getItem(FD_KEY) === '1'; } catch { return false; } })();
export const getFullDetail = () => fullDetail;
export function setFullDetail(on) {
  fullDetail = !!on;
  try { localStorage.setItem(FD_KEY, fullDetail ? '1' : '0'); } catch { /* private mode */ }
  if (fullDetail) {
    for (let i = LEVERS.length - 1; i >= 0; i--) {
      for (let n = 0; n < 16 && LEVERS[i].restore(); n++) { /* unwind this lever fully */ }
    }
    // two dials the levers' restore() guards can leave shed: pixels in a headset (restore declines while presenting;
    // queued here, applyPendingPixelRatio lands it after exit and xr:exit-resized re-asserts this value), and a
    // grass budget shed before the meadow was cleared (restore needs a live field; setGrass re-applies the budget)
    if (pixelRatio < residentBase()) setPR(residentBase());
    if (grassDial < 1) { grassDial = 1; setGrassDensity(1); }
    slowFor = 0; goodFor = 0; midFor = 0;
    if (history.length < 60) history.push(`✋ full detail @${Math.round(performance.now() / 1000)}s`);
  }
  return fullDetail;
}

const EMITTER_TIERS = ['auto', 'med', 'low'];
const GRASS_STEPS = [1, 0.6, 0.35];

// Each lever: shed() / restore() return whether they moved a notch. The toast goes with the shed (people deserve to
// know why the world changed); restores are silent.
const LEVERS = [
  {
    name: 'casters',
    // step toward 2 or the ceiling, robust to an off-ladder value set elsewhere
    shed() {
      if (casterCount() === 0) return false;   // nothing casting → no relief; don't burn the shed window
      const cur = getCasterBudget(); if (cur <= 2) return false;   // halve toward 2 (the ceiling is the person's Video setting)
      setCasterBudget(Math.max(2, Math.floor(cur / 2)));
      return true;
    },
    restore() {
      const cur = getCasterBudget(), top = getCasterCeiling(); if (cur >= top) return false;
      setCasterBudget(Math.min(top, cur * 2));
      return true;
    },
  },
  {
    name: 'lights',
    // Retired from shedding (critique 2026-11-25 C.2): three evaluates every light slot on every lit fragment, lit or
    // idle (an idle slot is uniform zeros, still computed: lab 11-23), so lowering the cap made a lamp go dark and bought
    // no GPU time. Lose fidelity before meaning: a lamp going dark changes what the world is. It may shed again only once a
    // dark slot is actually cheap (the gated slot, a separate branch), measured. Until then restore() stays, so a cap
    // lowered by anything else (an older build's shed, a tool calling setSlotCap) still comes back, and 'keep full
    // detail' still unwinds it. test/client/full-detail-test.ts L1–L6.
    shed() { return false; },
    restore() {
      if (getSlotCap() >= maxSlots()) return false;
      setSlotCap(getSlotCap() + 1);
      return true;
    },
  },
  {
    name: 'emitters',
    shed() {
      if (particleTier !== 'auto') return false;   // the resident's word
      if (!emitterCount()) return false;
      const i = EMITTER_TIERS.indexOf(emitterQuality());
      if (i < 0 || i >= EMITTER_TIERS.length - 1) return false;
      if (!setEmitterQuality(EMITTER_TIERS[i + 1])) return false;
      if (!building()) toast('particle effects thinned to keep the frame rate', 'warn', 8000);
      return true;
    },
    restore() {
      if (particleTier !== 'auto') return false;
      const i = EMITTER_TIERS.indexOf(emitterQuality());
      if (i <= 0) return false;
      return Boolean(setEmitterQuality(EMITTER_TIERS[i - 1]));
    },
  },
  {
    // the cosmetic per-frame hooks (cloud drift, grass wind, emitter billboards) at half rate: 30 Hz wind is a
    // degrade nobody reports; a lost frame is
    name: 'cosmetics',
    shed() {
      if (getSystemEvery('autos') >= 2) return false;
      setSystemEvery('autos', 2);
      return true;
    },
    restore() {
      if (getSystemEvery('autos') <= 1) return false;
      setSystemEvery('autos', 1);
      return true;
    },
  },
  {
    name: 'grass',
    // The governor tracks its OWN dial; effective density = min(resident's grass⚙ cap, this dial). Shed steps from
    // EFFECTIVE (no no-op toasts); restore answers for the dial alone, or a capped resident would wedge the unwind
    // (min() eats the change and restore returns true forever).
    shed() {
      const eff = getGrassDensity();
      if (!hasGrass() || eff <= GRASS_STEPS[GRASS_STEPS.length - 1]) return false;
      grassDial = eff > 0.65 ? 0.6 : 0.35;
      setGrassDensity(grassDial);
      if (!building()) toast('grass thinned to keep the frame rate', 'warn', 8000);
      return true;
    },
    restore() {
      if (!hasGrass() || grassDial >= 1) return false;
      grassDial = grassDial < 0.5 ? 0.6 : 1;
      setGrassDensity(grassDial);
      return true;
    },
  },
  {
    name: 'lod',
    // The tier policy's session dial (lod_policy.js shed): the reduce-at edge halves, so placed objects at middling
    // distance fetch the reduced variant on their next residency sweep. Nothing rebuilds.
    shed() {
      if (modelQuality.shed || modelQuality.quality !== 'auto') return false;
      modelQuality.setShed(true);
      // a STATE, not an event: the chip stays while the reduction holds; putting it away hides it for this visit only
      if (!reducedChipHidden) statusChip(REDUCED_CHIP);
      return true;
    },
    restore() {
      if (!modelQuality.shed) return false;
      modelQuality.setShed(false);
      clearStatusChip(REDUCED_CHIP.id);
      return true;
    },
  },
  {
    name: 'pixels',
    // in a headset the ratio scales each EYE'S VIEWPORT, not the resolution (xrpixelratio.js): not a lever there
    shed() {
      if (renderer.xr?.isPresenting) return false;
      if (pixelRatio <= 0.7) return false;
      setPR(Math.max(0.7, pixelRatio - 0.25));
      return true;
    },
    restore() {
      if (renderer.xr?.isPresenting) return false;
      if (pixelRatio >= residentBase()) return false;
      setPR(Math.min(residentBase(), pixelRatio + 0.125));
      return true;
    },
  },
  {
    name: 'detail',
    shed() {
      if (shedDetail) return false;
      shedDetail = true;
      if (avatarDetail === 'auto') setLodBias(2);   // far bodies animate at half rate
      // The sun's shadow map is not resized here any more. A size that goes there and back (2048 -> 1024 -> 2048) while
      // a model is not being drawn (hidden, or out of view) leaves that model on a destroyed depth texture: three r186's
      // NodeMaterialObserver records light.shadow.mapSize per render object only when the object draws, and recreates
      // the texture when the map draws. This lever made that pattern by itself. It may come back once three's observer
      // watches the depth texture (not in r186, nor, by reading, r187).
      return true;
    },
    restore() {
      if (!shedDetail) return false;
      shedDetail = false;
      if (avatarDetail === 'auto') setLodBias(1);
      return true;
    },
  },
];
let shedDetail = false;
let grassDial = 1;

// ---- the cruise lever (§22j) ------------------------------------------------
// A pixel-bound machine lives in the dead band (26–52 fps at 60 Hz), and resolution is the only lever that moves it. So pixels
// alone also answers a SUSTAINED mid-band cruise, gentler than the emergency ladder: an 8 s streak (vs 3) and a floor
// of 70% of BASE (vs the emergency 0.7 absolute). Restore is the shared +0.125 in the smooth regime. ?cruise=off disables it.
const CRUISE = (CONFIG.params.get('cruise') ?? 'on') !== 'off';
const cruiseFloor = () => Math.max(0.7, residentBase() * 0.7);
const cruiseActive = () => CRUISE && renderScale === 'auto' && !fullDetail;   // a pinned scale is the resident's word
let midFor = 0;

let slowFor = 0;
let goodFor = 0;
const history = [];   // recent lever moves, for the debug surface

// ---- relapse back-off (cold read 2026-11-27 F2) ------------------------------
// A headset falls off a vsync cliff (72 → 36), so one lever can jump the whole band: slow at full quality, smooth with
// one notch shed, slow again once it is restored. Undamped that is shed/restore every 8 s for good (shadows popping, the
// detail chip flashing). So a lever shed again within RELAPSE_S of its own restore doubles the smooth streak the NEXT
// restore needs (5 → 10 → 20 → 40 → 80 s); a restore that holds leaves it alone. Session-scoped like everything here:
// forgotten when presenting starts or stops, never written anywhere. Every lever still moves both ways; after a relapse
// a restore is only slower. Headset only for now (BACKOFF_FLAT): the 60 Hz trace itself relapses (governor-refresh G1:
// cosmetics 4 s and 6 s after a restore, pixels 11 s after), so damping a flat display changes what it does today, and
// that is the leads' call. Flipping BACKOFF_FLAT also covers the cruise's pixel step.
const RESTORE_STREAK = 5, RESTORE_STREAK_MAX = 80, RELAPSE_S = 20;
const BACKOFF_FLAT = false;
let pulse = 0;                     // governPerformance calls: the governor's own 1 Hz clock
let restoreNeed = RESTORE_STREAK;  // smooth seconds the next restore needs
const restoredAt = new Map();      // lever name → pulse of its last restore
let backoffPresenting = false;
const backoffOn = () => presentingNow() || BACKOFF_FLAT;
function noteShed(name) {
  const at = restoredAt.get(name);
  if (!backoffOn() || at == null || pulse - at > RELAPSE_S) return;
  restoreNeed = Math.min(RESTORE_STREAK_MAX, restoreNeed * 2);
  if (history.length < 60) history.push(`⟲ ${name} relapsed: next restore after ${restoreNeed}s @${Math.round(performance.now() / 1000)}s`);
}

// ---- the target rate and the two thresholds (header: Pacing) ----------------
// [numerator, denominator]: integer arithmetic keeps a 60 Hz target's thresholds exactly 26 and 52
const FLAT_SLOW = [26, 60], FLAT_SMOOTH = [52, 60];
const XR_SLOW = [9, 10], XR_SMOOTH = [97, 100];
const FLAT_CAP_HZ = 60;
// a headset with no reported frameRate and no measured cadence yet: the lowest rate current headsets run at. A measured
// cadence below it is not believed either (a runtime reprojecting at half rate would read as a 45 Hz "display" and the
// governor would call the drops smooth).
const XR_DEFAULT_HZ = 72;
const presentingNow = () => !!renderer.xr?.isPresenting;
/** The frame rate this display should hold: the governor's thresholds are fractions of it. */
export function targetFps() {
  if (presentingNow()) {
    const fr = renderer.xr.getSession?.()?.frameRate;   // WebXR's nominal refresh, where the runtime reports it
    if (Number.isFinite(fr) && fr > 0) return fr;
    return Math.max(XR_DEFAULT_HZ, refreshEstimate(true) ?? 0);
  }
  return Math.min(FLAT_CAP_HZ, refreshEstimate(false) ?? FLAT_CAP_HZ);   // no estimate yet: behave as 60
}
function thresholds(target = targetFps()) {
  const [sn, sd] = presentingNow() ? XR_SLOW : FLAT_SLOW, [gn, gd] = presentingNow() ? XR_SMOOTH : FLAT_SMOOTH;
  return { target, slowBelow: (target * sn) / sd, smoothAbove: (target * gn) / gd };
}
/** One pulse's regime: 'slow' (counts toward a shed), 'smooth' (toward a restore) or 'mid' (the dead band). */
function regime(fps, t = thresholds()) {
  if (fps > 0 && fps < t.slowBelow) return 'slow';
  if (fps > t.smoothAbove) return 'smooth';
  return 'mid';
}

// ---- loading grace + the calm signal (§16.2.D) ------------------------------

/** The busy predicate: is the engine loading RIGHT NOW? framebudget's busy() (the warm conductor, loadwork's lanes)
 *  plus the promote tail's pending boulders. (syncgate's deferred links link off-thread, so
 *  they're left out, though a big one can still stall the GPU on a cold cache: syncgate.js.) */
function loadingBusy() {
  return budgetBusy() || promoteTailPending() > 0;
}

// The share of each frame background work may use (framebudget), from the regime this pulse measured (the same
// target-relative regime the ladder reads): smooth gets the old 6 ms at 60 Hz; a slow machine gives loading less of a
// frame it is already missing; a headset's frames are shorter and a missed one is felt, so it is capped lower.
const XR_SHARE_CAP = 0.25;
function backgroundShare(r, fps) {
  const s = r === 'smooth' ? 0.36 : r === 'mid' && fps > 0 ? 0.3 : 0.2;   // no window measured yet (0) shares as slow, as before
  return presentingNow() ? Math.min(s, XR_SHARE_CAP) : s;
}

let grace = false;        // the last pulse was held by loading grace
let graceDipped = false;  // this grace spell already told its story in history
let calmFor = 0;          // consecutive smooth AND non-busy seconds (not consumed by restores, unlike goodFor)
let calmReached = false;  // sticky: arrival proved smooth once this session
const calmWaiters = [];

/** Resolves once smoothness (the restore ladder's smooth read, fed at 1Hz)
 *  has held 5 consecutive seconds with the busy predicate false at each 1Hz
 *  sample (a job that starts and ends between two samples goes unseen).
 *  Sticky: this is a storm-edge signal for boot-deferred extras, and once
 *  the arrival has proven itself the answer stays yes. */
export function whenCalm() {
  if (calmReached) return Promise.resolve();
  return new Promise((res) => calmWaiters.push(res));
}

/** Feed once per second with the measured fps. */
export function governPerformance(fps) {
  pulse++;
  if (presentingNow() !== backoffPresenting) { backoffPresenting = presentingNow(); restoreNeed = RESTORE_STREAK; restoredAt.clear(); }
  const r = regime(fps);
  // the share follows the machine, not the storm: a second that loading itself slowed must not shrink loading's slice
  if (!loadingBusy()) setShare(backgroundShare(r, fps));
  // …but the headset's cap holds while loading too (entering VR mid-load is the usual cold entry). Only ever lowers it.
  else if (renderer.xr?.isPresenting) setShare(Math.min(budgetStats().share, XR_SHARE_CAP));
  if (loadingBusy()) {
    // freeze BOTH directions and reset every streak: a storm-dip shed and a splash-smooth restore are both answers
    // to loading, not to the machine
    if (!grace) { grace = true; graceDipped = false; }
    if (r === 'slow' && !graceDipped) {
      // one history line per grace spell, and only when grace swallowed a would-be slow second
      graceDipped = true;
      if (history.length < 60) history.push(`⏸ grace held ${Math.round(fps)}fps @${Math.round(performance.now() / 1000)}s`);
    }
    slowFor = 0;
    goodFor = 0;
    calmFor = 0;
    midFor = 0;
    return;
  }
  grace = false;
  if (r === 'slow') {
    goodFor = 0;
    calmFor = 0;
    midFor = 0;
    slowFor++;
    if (slowFor > 2 && !fullDetail) {
      for (const lever of LEVERS) {
        if (lever.shed()) {
          slowFor = 0;   // one lever per slow window — a hitch cannot cascade
          noteShed(lever.name);
          if (history.length < 60) history.push(`− ${lever.name} @${Math.round(performance.now() / 1000)}s`);
          break;
        }
      }
    }
  } else if (r === 'smooth') {
    slowFor = 0;
    midFor = 0;
    calmFor++;
    if (!calmReached && calmFor > 4) {
      calmReached = true;
      if (history.length < 60) history.push(`✓ calm @${Math.round(performance.now() / 1000)}s`);
      while (calmWaiters.length) calmWaiters.shift()();
    }
    goodFor++;
    if (goodFor >= restoreNeed) {
      // unwind back-to-front: pixels return before the meadow regrows
      for (let i = LEVERS.length - 1; i >= 0; i--) {
        if (LEVERS[i].restore()) {
          goodFor = 0;
          restoredAt.set(LEVERS[i].name, pulse);
          if (history.length < 60) history.push(`+ ${LEVERS[i].name} @${Math.round(performance.now() / 1000)}s`);
          break;
        }
      }
    }
  } else {
    // the dead band: the ladder counters re-earn their streaks; a SUSTAINED cruise steps pixels alone (§22j above)
    slowFor = 0;
    goodFor = 0;
    calmFor = 0;
    midFor++;
    if (cruiseActive() && midFor > 7 && pixelRatio > cruiseFloor() && !renderer.xr?.isPresenting) {
      setPR(Math.max(cruiseFloor(), pixelRatio - 0.25));
      midFor = 0;
      noteShed('pixels');   // a no-op while BACKOFF_FLAT is off (the cruise never runs in a headset)
      if (history.length < 60) history.push(`− pixels (cruise) @${Math.round(performance.now() / 1000)}s`);
    }
  }
}

export const governorDebug = () => ({
  pixelRatio, slowFor, goodFor, midFor, renderScale, fullDetail, ...thresholds(), restoreNeed,
  grace, calmFor, calm: calmReached,
  casterBudget: getCasterBudget(), slotCap: getSlotCap(),
  emitters: emitterQuality(), grass: getGrassDensity(),
  detailShed: shedDetail, history: [...history],
});
