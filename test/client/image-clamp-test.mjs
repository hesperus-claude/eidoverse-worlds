// image-clamp-test — a world image reaches the GPU no larger than the cap on its long side, store file or link alike:
// the upload refusal promises "viewers draw it at 2048" (server/upload.ts imageSizeRefusal). Drives the REAL
// pictures.js imageTexture (picture and material both hang through it) and the REAL assets.js loadImageTexture cache,
// with a scripted fetch and a createImageBitmap that reads its size from the bytes and honours resizeWidth/Height.
//
//   BUN_RUNTIME_TRANSPILER_CACHE_PATH=0 bun test/client/image-clamp-test.mjs
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register();
import { plugin } from 'bun';
import { stubResolve } from '../harness/stub.ts';
import { suite } from '../gate/suite.ts';
const HERE = import.meta.dir; const here = (p) => `${HERE}/${p.replace(/^\.\//, '')}`;
plugin({ name: 'image-clamp-stubs', setup(b) {
  stubResolve(b, /^(\.\.?\/)+(core|base)\.js$/, () => ({ path: here('../stubs/core-stub.mjs') }));
  stubResolve(b, /^(\.\.?\/)+(render\/)?loadwork\.js$/, () => ({ path: here('../stubs/loadwork-stub.mjs') }));
  for (const m of ['world', 'edit/inspect', '(ui/)?ui'])
    stubResolve(b, new RegExp(`^(\\.\\.?/)+${m}\\.js$`), () => ({ path: here('../stubs/guard-label-stub.mjs') }));
} });

// ---- a fake decoder: an "image" is 8 bytes, its width and height as uint32
const bytesOf = (w, h) => { const u = new Uint8Array(8); const v = new DataView(u.buffer); v.setUint32(0, w); v.setUint32(4, h); return u; };
const decodes = [];   // every createImageBitmap call: { from, w, h, bmp }
const bitmap = (w, h) => ({ width: w, height: h, closed: false, close() { this.closed = true; } });
globalThis.createImageBitmap = async (src, opts = {}) => {
  let w, h, from;
  if (src instanceof Blob) { const v = new DataView(await src.arrayBuffer()); w = v.getUint32(0); h = v.getUint32(4); from = 'bytes'; }
  else { w = src.width; h = src.height; from = src.close ? 'bitmap' : 'image'; }
  if (opts.resizeWidth) { w = opts.resizeWidth; h = opts.resizeHeight; }
  const bmp = bitmap(w, h); decodes.push({ from, w, h, bmp });
  return bmp;
};
// links load as an <img>: this one "loads" at the size its URL names (…/WxH.png)
globalThis.Image = class { constructor() { this.width = 0; this.height = 0; }
  set src(u) { const m = /(\d+)x(\d+)\.png$/.exec(u); this.width = +m[1]; this.height = +m[2]; queueMicrotask(() => this.onload?.()); } };
HTMLCanvasElement.prototype.getContext = function () { return { drawImage() {} }; };
const files = new Map();
globalThis.fetch = async (url) => {
  const p = String(url).replace(/^\/library\//, '');
  if (files.has(p)) return new Response(files.get(p), { status: 200, headers: { 'content-length': '8' } });
  return new Response(null, { status: 404 });
};

const { imageTexture } = await import('../../client/lib/realize/pictures.js');
const S = suite('image-clamp');
const check = (name, ok, note) => S.check(name, ok, note);
const CAP = 2048;
const long = (t) => Math.max(t.image.width, t.image.height);
const gpuMB = (t) => (t.image.width * t.image.height * 4 * 1.33) / 1e6;   // assets.js textureUploadBytes, mipmapped

console.log('\n1. a store image past the cap is decoded down to it, aspect kept');
files.set('eidoverse/uploads/wide.png', bytesOf(4096, 1024));
const wide = await imageTexture('eidoverse/uploads/wide.png', true);
check(`a 4096×1024 store image reaches the GPU at ${CAP} on its long side`, long(wide) === CAP, `${wide.image.width}×${wide.image.height}`);
check('its aspect is kept (2048×512)', wide.image.width === 2048 && wide.image.height === 512, `${wide.image.width}×${wide.image.height}`);

console.log('\n2. the upload cap\'s own worst case');
files.set('eidoverse/uploads/huge.png', bytesOf(8192, 8192));
const huge = await imageTexture('eidoverse/uploads/huge.png', false);   // material's call (glTF UVs: no flip)
check('an 8192² store image is held to 2048²', huge.image.width === CAP && huge.image.height === CAP, `${huge.image.width}×${huge.image.height}, ${gpuMB(huge).toFixed(0)} MB`);
check('it bills ~22 MB on the GPU, not ~357', gpuMB(huge) < 25, `${gpuMB(huge).toFixed(1)} MB`);
const full = decodes.find((d) => d.from === 'bytes' && d.w === 8192);
check('the full-size decode is closed once the small copy exists', full?.bmp.closed === true, full ? `closed: ${full.bmp.closed}` : 'no full decode seen');

console.log('\n3. at or under the cap nothing is re-decoded');
files.set('eidoverse/uploads/small.png', bytesOf(1024, 2048));
const n0 = decodes.length;
const small = await imageTexture('eidoverse/uploads/small.png', true);
check('a 1024×2048 store image keeps its size', small.image.width === 1024 && small.image.height === 2048, `${small.image.width}×${small.image.height}`);
check('with one decode, no resize pass', decodes.length - n0 === 1, decodes.slice(n0).map(({ from, w, h }) => `${from} ${w}×${h}`));

console.log('\n4. a link obeys the same cap (its path predates this suite)');
const link = await imageTexture('https://example.com/pics/6000x3000.png', true);
check(`a 6000×3000 link is drawn at ${CAP}×1024`, link.image.width === CAP && link.image.height === 1024, `${link.image.width}×${link.image.height}`);

console.log('\n5. the cache keys on the cap: an uncapped caller of the same bytes is not handed a clamped texture');
const raw = await globalThis.loadImageTexture(globalThis.Deno.readFileSync('eidoverse/uploads/wide.png'), { srgb: true, flipY: true });
check('loadImageTexture without a cap keeps the full size (engine textures: vegetation, sprites)', raw.image.width === 4096, `${raw.image.width}×${raw.image.height}`);
check('and is a different texture from the capped one', raw !== wide);
const again = await imageTexture('eidoverse/uploads/wide.png', true);
check('a second capped ask is the cached texture', again === wide);

S.done();
