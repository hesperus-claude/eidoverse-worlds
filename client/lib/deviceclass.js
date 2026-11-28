// deviceclass — the browser's own answers about what this device is, in one place: index.html's isMobile (decideLite's
// input, hung on globalThis) and the standalone-headset test xr.js uses for foveation. No new probes.

/** A phone or tablet, by index.html's isMobile; false before it ran or outside the page. */
export const isMobileDevice = (nav = globalThis.navigator) => !!(nav && globalThis.__ewIsMobile?.(nav));
/** A standalone headset's (or Android's) browser rather than a PC's. A headset by name, since Quest Browser's default UA
 *  is desktop mode (X11; Linux x86_64); the desktop-OS exclusion applies only to a bare Android token. */
export const isStandaloneXR = (ua = globalThis.navigator?.userAgent ?? '') =>
  /OculusBrowser|Quest|Pico|Wolvic/i.test(ua) || (/Android/i.test(ua) && !/Windows|Macintosh|Linux x86/i.test(ua));
