// imagefit — the one decode-size clamp for world images, store file or link (pictures.js imageTexture; assets.js
// loadImageTexture's `maxPx`). The world owns the look, the viewer owns the cost: the cap is this viewer's setting
// (`ew-texture-max`, Settings ▸ video), defaulting by device. Notes: render-tiers/DESIGN-material-and-shadows-2026-11-28.md 3.2.
import { isMobileDevice, isStandaloneXR } from './deviceclass.js';

export const TEXTURE_MAX_KEY = 'ew-texture-max';
/** The choices; 'full' draws an image at the size it was uploaded (the upload cap, 8192, is the only edge). */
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
/** The cap in pixels for fitBitmap: 0 = none ('full'). */
export const textureMaxPx = () => { const v = textureMax(); return v === 'full' ? 0 : v; };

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
