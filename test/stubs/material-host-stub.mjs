// material-host-test's stand-in for everything realize/material.js imports but the module itself: a real bus, a world
// of plain Object3Ds, an inert material factory, a media pref, and an imageTexture the suite scripts.
import * as THREE from '../../client/node_modules/three/build/three.module.js';
export { THREE };
const handlers = new Map();
export const bus = { on(t, f) { (handlers.get(t) ?? handlers.set(t, []).get(t)).push(f); }, emit(t, p) { for (const f of handlers.get(t) ?? []) f(p); } };
export const CONFIG = {};
export const entities = new Map();
export const findPart = (root, name) => { let hit = null; root.traverse((o) => { if (!hit && o.name === name) hit = o; }); return hit; };
export function* bags() {}
export const prepareMaterial = () => {};
export const allowUntrusted = () => true;
// imageTexture(src): the suite's script; each call gets a fresh texture, owned (a link's) when src is https
export const loads = [];
export async function imageTexture(src) {
  const t = new THREE.Texture(); t.name = src; if (/^https:/.test(src)) t.userData.owned = true;
  t.disposed = 0; t.addEventListener('dispose', () => { t.disposed++; });
  const gate = loads.find((l) => l.src === src && !l.done);
  if (gate) await gate.wait;
  loads.push({ src, tex: t, done: true });
  return t;
}
