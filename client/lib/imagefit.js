// imagefit — the one decode-size clamp for world images, store file or link (pictures.js imageTexture; assets.js
// loadImageTexture's `maxPx`). The cap is the upload refusal's promise: "viewers draw it at 2048" (server/upload.ts).

/** The longest side, in pixels, a world image is drawn at. */
export const WORLD_IMAGE_MAX_PX = 2048;

/** `bmp` itself when its long side is within maxPx (or maxPx is unset), else a resized copy, with `bmp` closed. */
export async function fitBitmap(bmp, maxPx) {
  const long = Math.max(bmp.width, bmp.height);
  if (!(maxPx > 0) || long <= maxPx) return bmp;
  const k = maxPx / long;
  const out = await createImageBitmap(bmp, {
    resizeWidth: Math.max(1, Math.round(bmp.width * k)), resizeHeight: Math.max(1, Math.round(bmp.height * k)), resizeQuality: 'high',
  });
  bmp.close?.();
  return out;
}
