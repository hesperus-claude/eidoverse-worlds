// imagefit — the one decode-size clamp for world images, store file or link (pictures.js imageTexture; assets.js
// loadImageTexture's `maxPx`). The world owns the look, the viewer owns the cost: the cap is this viewer's setting
// (`ew-texture-max`, Settings ▸ video), defaulting by device. Notes: render-tiers/DESIGN-material-and-shadows-2026-11-28.md 3.2.
import { isMobileDevice, isStandaloneXR } from './deviceclass.js';

export const TEXTURE_MAX_KEY = 'ew-texture-max';
/** The choices; 'full' draws an image at the size it was uploaded, up to this GPU's own limit. */
export const TEXTURE_MAX_CHOICES = Object.freeze([1024, 2048, 4096, 'full']);
/** The device's default: 2048 on a phone or a standalone headset, 4096 elsewhere. */
export const defaultTextureMax = ({ mobile = isMobileDevice(), standalone = isStandaloneXR() } = {}) => (mobile || standalone ? 2048 : 4096);
const parse = (v) => TEXTURE_MAX_CHOICES.find((c) => String(c) === String(v));
/** This viewer's choice, else the device's default. Read at each load, so a change applies to the next image loaded. */
export function textureMax() {
  let v = null; try { v = localStorage.getItem(TEXTURE_MAX_KEY); } catch { /* storage blocked */ }
  return parse(v) ?? defaultTextureMax();
}
export function setTextureMax(v) {
  const c = parse(v); if (c === undefined) return false;
  try { localStorage.setItem(TEXTURE_MAX_KEY, String(c)); } catch { /* private mode: this session's default stands */ }
  return true;
}
// The GPU's own largest texture side, which every tier respects ('full' = the original, clamped to it). core.js sets it
// once renderer.init() resolves; until then (and when a backend can't say), WebGPU's guaranteed 8192.
const GPU_DEFAULT = 8192;
let gpuLimit = null;
/** A renderer backend's limit: WebGL's MAX_TEXTURE_SIZE, or WebGPU's device.limits.maxTextureDimension2D; null if unknown. */
export function gpuTextureLimitOf(backend) {
  try {
    const n = backend?.isWebGLBackend ? backend.gl?.getParameter(backend.gl.MAX_TEXTURE_SIZE) : backend?.device?.limits?.maxTextureDimension2D;
    return Number.isInteger(n) && n > 0 ? n : null;
  } catch { return null; }
}
export const setGpuTextureLimit = (n) => { gpuLimit = Number.isInteger(n) && n > 0 ? n : null; };
export const gpuTextureLimit = () => gpuLimit ?? GPU_DEFAULT;
/** The cap in pixels for fitBitmap: the viewer's tier, never past the GPU's limit ('full' is the limit itself). */
export const textureMaxPx = () => { const v = textureMax(); return Math.min(v === 'full' ? Infinity : v, gpuTextureLimit()); };

/** `bmp` itself when its long side is within maxPx (or maxPx is 0/unset), else a resized copy, with `bmp` closed. */
export async function fitBitmap(bmp, maxPx) {
  const long = Math.max(bmp.width, bmp.height);
  if (!(maxPx > 0) || long <= maxPx) return bmp;
  const k = maxPx / long;
  const out = await createImageBitmap(bmp, {
    resizeWidth: Math.max(1, Math.round(bmp.width * k)), resizeHeight: Math.max(1, Math.round(bmp.height * k)), resizeQuality: 'high', colorSpaceConversion: 'none',
  });
  bmp.close?.();
  return out;
}
