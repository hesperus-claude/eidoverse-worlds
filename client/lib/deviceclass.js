// deviceclass — the browser's own answers about what this device is, in one place: index.html's isMobile (decideLite's
// input, hung on globalThis) and the standalone-headset test xr.js uses for foveation. No new probes.

/** A phone or tablet, by index.html's isMobile; false before it ran or outside the page. */
export const isMobileDevice = (nav = globalThis.navigator) => !!(nav && globalThis.__ewIsMobile?.(nav));
/** A standalone headset's (or Android's) browser rather than a PC's. */
export const isStandaloneXR = (ua = globalThis.navigator?.userAgent ?? '') =>
  /OculusBrowser|Quest|Pico|Wolvic|Android/i.test(ua) && !/Windows|Macintosh|Linux x86/i.test(ua);
