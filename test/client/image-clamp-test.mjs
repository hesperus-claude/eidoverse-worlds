// image-clamp-test — a world image reaches the GPU no larger than this viewer's cap on its long side, store file or link
// alike (client/lib/imagefit.js: `ew-texture-max`, default 4096 on a desktop, 2048 on a phone or standalone headset,
// 'full' = as uploaded). Drives the REAL pictures.js imageTexture (picture and material both hang through it), its
// editor block's upload, and the REAL assets.js loadImageTexture cache, with a scripted fetch and a createImageBitmap
// that reads its size from the bytes and honours resizeWidth/Height.
//
//   BUN_RUNTIME_TRANSPILER_CACHE_PATH=0 bun test/client/image-clamp-test.mjs
import { GlobalRegistrator } from '@happy-dom/global-registrator';
GlobalRegistrator.register();
import { plugin } from 'bun';
import { stubResolve } from '../harness/stub.ts';
import { suite } from '../gate/suite.ts';
import { tryUntil } from '../gate/wait.ts';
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
let uploadAnswer = null;   // what POST /upload?as=image answers the editor block
globalThis.fetch = async (url) => {
  if (String(url).startsWith('/upload?')) return new Response(JSON.stringify(uploadAnswer), { status: 200, headers: { 'content-type': 'application/json' } });
  const p = String(url).replace(/^\/library\//, '');
  if (files.has(p)) return new Response(files.get(p), { status: 200, headers: { 'content-length': '8' } });
  return new Response(null, { status: 404 });
};

const { imageTexture } = await import('../../client/lib/realize/pictures.js');
const fit = await import('../../client/lib/imagefit.js');
// tolerant imports, so the red run on a build without the setting reads row by row instead of dying at import
const dc = await import('../../client/lib/deviceclass.js').catch(() => ({ isStandaloneXR: () => null }));
const stub = await import('../stubs/guard-label-stub.mjs');
const S = suite('image-clamp');
const check = (name, ok, note) => S.check(name, ok, note);
const size = (t) => `${t.image.width}×${t.image.height}`;
const gpuMB = (t) => (t.image.width * t.image.height * 4 * 1.33) / 1e6;   // assets.js textureUploadBytes, mipmapped
// the viewer: a desktop unless a row says otherwise, nothing chosen
const KEY = 'ew-texture-max';
const viewer = ({ mobile = false, choice = null } = {}) => {
  globalThis.__ewIsMobile = () => mobile;   // index.html's isMobile, decideLite's input
  if (choice == null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, String(choice));
};
files.set('eidoverse/uploads/huge.png', bytesOf(8192, 8192));
files.set('eidoverse/uploads/wide.png', bytesOf(8192, 2048));
files.set('eidoverse/uploads/small.png', bytesOf(1024, 2048));

console.log('\n1. the default comes from the device');
viewer();
check('a desktop with nothing chosen: 4096', fit.textureMax?.() === 4096, fit.textureMax?.());
const desk = await imageTexture('eidoverse/uploads/huge.png', false);   // material's call (glTF UVs: no flip)
check('an 8192² store image on a desktop reaches the GPU at 4096²', desk.image.width === 4096 && desk.image.height === 4096, `${size(desk)}, ${gpuMB(desk).toFixed(0)} MB`);
const wideD = await imageTexture('eidoverse/uploads/wide.png', true);
check('an 8192×2048 one keeps its aspect (4096×1024)', wideD.image.width === 4096 && wideD.image.height === 1024, size(wideD));
const big = decodes.find((d) => d.from === 'bytes' && d.w === 8192 && d.h === 8192);
check('the full-size decode is closed once the small copy exists', big?.bmp.closed === true, big ? `closed: ${big.bmp.closed}` : 'no full decode seen');
viewer({ mobile: true });
check('a phone with nothing chosen: 2048', fit.textureMax?.() === 2048, fit.textureMax?.());
const phone = await imageTexture('eidoverse/uploads/huge.png', false);
check('the same image on a phone is 2048², ~22 MB not ~357', phone.image.width === 2048 && phone.image.height === 2048 && gpuMB(phone) < 25, `${size(phone)}, ${gpuMB(phone).toFixed(1)} MB`);
// Quest Browser's DEFAULT UA is desktop mode (X11; Linux x86_64), as test/client/lite-choice-test.mjs knows; its mobile mode says Android
const QUEST = 'Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/35.0 Chrome/128 VR Safari/537.36';
const QUEST_MOBILE = 'Mozilla/5.0 (Linux; Android 12; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/35.0 Chrome/128 VR Safari/537.36';
const PICO = 'Mozilla/5.0 (Linux; Android 10; Pico Neo3 Link) AppleWebKit/537.36 Chrome/105 Mobile VR Safari/537.36';
const PC = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36';
const LINUX = 'Mozilla/5.0 (X11; Linux x86_64; rv:131.0) Gecko/20100101 Firefox/131.0';
const dflt = (ua) => fit.defaultTextureMax?.({ mobile: false, standalone: dc.isStandaloneXR(ua) });
check('a Quest on its default (desktop-mode) UA is a standalone headset: 2048', dflt(QUEST) === 2048, dflt(QUEST));
check('…and on its mobile-mode UA, and a Pico: 2048', dflt(QUEST_MOBILE) === 2048 && dflt(PICO) === 2048);
check('a Windows PC and a Linux desktop are not: 4096', dflt(PC) === 4096 && dflt(LINUX) === 4096, [dflt(PC), dflt(LINUX)]);

console.log('\n2. the viewer\'s choice wins, up to full');
viewer({ choice: 'full' });
const whole = await imageTexture('eidoverse/uploads/huge.png', false);
check('"full" draws an 8192² store image at 8192²', whole.image.width === 8192 && whole.image.height === 8192, size(whole));
viewer({ mobile: true, choice: 'full' });
check('…on a phone too, when its viewer chose it (the GPU\'s limit, 8192 before the renderer reports one)', fit.textureMaxPx?.() === 8192, fit.textureMaxPx?.());
viewer({ choice: 1024 });
const low = await imageTexture('eidoverse/uploads/huge.png', false);
check('1024 on a desktop: 1024²', low.image.width === 1024, size(low));
viewer({ choice: 'nonsense' });
check('a stored value that isn\'t a choice falls back to the device default', fit.textureMax?.() === 4096, fit.textureMax?.());
check('setTextureMax refuses what isn\'t a choice and stores what is', fit.setTextureMax?.('9000') === false && fit.setTextureMax?.('2048') === true && fit.textureMax?.() === 2048, localStorage.getItem(KEY));

console.log('\n3. the cache keys on the cap');
viewer();
const again = await imageTexture('eidoverse/uploads/huge.png', false);
check('a second ask at the same cap is the cached texture', again === desk);
check('different caps are different textures (4096, 2048, full)', desk !== phone && desk !== whole && phone !== whole);
const raw = await globalThis.loadImageTexture(globalThis.Deno.readFileSync('eidoverse/uploads/huge.png'), { srgb: true, flipY: false });
check('an uncapped engine caller (vegetation, sprites) gets the full size, never a clamped texture', raw !== desk && raw !== phone && raw.image.width === 8192, size(raw));

console.log('\n4. at or under the cap nothing is re-decoded');
const n0 = decodes.length;
const small = await imageTexture('eidoverse/uploads/small.png', true);
check('a 1024×2048 store image keeps its size', small.image.width === 1024 && small.image.height === 2048, size(small));
check('with one decode, no resize pass', decodes.length - n0 === 1, decodes.slice(n0).map(({ from, w, h }) => `${from} ${w}×${h}`));

console.log('\n5. a link obeys the same cap');
const link = await imageTexture('https://example.com/pics/6000x3000.png', true);
check('a 6000×3000 link on a desktop is drawn at 4096×2048', link.image.width === 4096 && link.image.height === 2048, size(link));
viewer({ mobile: true });
const linkP = await imageTexture('https://example.com/pics/6000x3000.png', true);
check('…and on a phone at 2048×1024', linkP.image.width === 2048 && linkP.image.height === 1024, size(linkP));

console.log('\n5b. every tier, "full" included, respects the GPU\'s own limit (MAX_TEXTURE_SIZE / maxTextureDimension2D)');
viewer({ choice: 'full' });
const big5 = await imageTexture('https://example.com/pics/10000x5000.png', true);
check('a 10000×5000 link at "full" on an 8192 GPU is drawn at 8192×4096 (a link never passes the upload guard)', big5.image.width === 8192 && big5.image.height === 4096, size(big5));
fit.setGpuTextureLimit?.(4096);
const full4k = await imageTexture('eidoverse/uploads/huge.png', false);
check('"full" on a GPU whose limit is 4096: an 8192² store image is 4096²', full4k.image.width === 4096 && full4k.image.height === 4096, size(full4k));
viewer();
fit.setGpuTextureLimit?.(2048);
check('the desktop tier (4096) on a 2048 GPU: 2048', fit.textureMaxPx?.() === 2048, fit.textureMaxPx?.());
fit.setGpuTextureLimit?.(16384);
check('a 16384 GPU leaves the tier alone (4096)', fit.textureMaxPx?.() === 4096, fit.textureMaxPx?.());
fit.setGpuTextureLimit?.(null);
check('an unreported limit is WebGPU\'s guaranteed 8192', (viewer({ choice: 'full' }), fit.textureMaxPx?.()) === 8192, fit.textureMaxPx?.());
const gl = { MAX_TEXTURE_SIZE: 0x0D33, getParameter: (k) => (k === 0x0D33 ? 16384 : null) };
check('the limit read from a WebGL backend (gl.MAX_TEXTURE_SIZE) and a WebGPU one (device.limits.maxTextureDimension2D)',
  fit.gpuTextureLimitOf?.({ isWebGLBackend: true, gl }) === 16384 && fit.gpuTextureLimitOf?.({ isWebGPUBackend: true, device: { limits: { maxTextureDimension2D: 8192 } } }) === 8192 && fit.gpuTextureLimitOf?.({}) === null);
const coreSrc = (await import('node:fs')).readFileSync(new URL('../../client/lib/core.js', import.meta.url), 'utf8');
check('core.js hands the renderer\'s limit to the clamp once init() resolves', /await renderer\.init\(\);[\s\S]{0,400}setGpuTextureLimit\(gpuTextureLimitOf\(renderer\.backend\)\)/.test(coreSrc));
viewer();

console.log('\n6. the editor block shows the store\'s large-image warning beside the image field');
const editor = stub.editors[0];
const part = { isMesh: true, name: 'screenplane', material: {} };
const model = { userData: {}, traverse(f) { f(this); f(part); } };
stub.entities.set('wall', model); stub.comps.set('wall', {});
const host = document.createElement('div'); document.body.appendChild(host);
const upload = async (answer) => {
  uploadAnswer = answer;
  const r = editor({ id: 'wall', obj: model, bag: stub.bagOf('wall'), commit: () => {}, esc: (t) => t }); host.innerHTML = r.html; r.wire(host);
  const inp = host.querySelector('[data-pe="file"]'); Object.defineProperty(inp, 'files', { value: [new File([new Uint8Array(8)], 'art.png')], configurable: true });
  inp.dispatchEvent(new Event('change'));
  await tryUntil('the upload line settles', () => !/uploading/.test(host.querySelector('[data-pe="msg"]').textContent) || null, { ms: 2000 });
  const m = host.querySelector('[data-pe="msg"]'); return { text: m.textContent, warn: /warn/.test(m.style.color) };
};
const NOTE = 'This image is 8192 px on its long side. Most viewers will see it at 4096 px (2048 on phones and headsets) unless they set "world image size" to full in their video settings.';
let m = await upload({ path: 'store/images/aa.png', w: 4096, h: 4096 });
check('no note from the store: the line is the plain "in the store" one', /in the store as aa\.png/.test(m.text) && !/very large/.test(m.text) && !m.warn, m);
m = await upload({ path: 'store/images/bb.png', w: 8192, h: 8192, note: NOTE });
check('a note from the store is shown beside the field, as a warning', m.text.includes(NOTE) && m.warn, m);
check('…and the path is still filled in (a warning, not a refusal)', host.querySelector('[data-pe="src"]').value === 'store/images/bb.png');

console.log('\n7. the build-mode pick (Create ▸ Picture) toasts the same warning');
const { pickPicture } = await import('../../client/lib/realize/pictures.js');
const realClick = HTMLInputElement.prototype.click;
HTMLInputElement.prototype.click = function () {   // pickFile's hidden input: "choose" a file at once
  if (this.type !== 'file') return realClick.call(this);
  Object.defineProperty(this, 'files', { value: [new File([new Uint8Array(8)], 'art.png')], configurable: true }); queueMicrotask(() => this.onchange?.());
};
const pick = async (answer) => { uploadAnswer = answer; const t0 = stub.toasts.length; const path = await pickPicture(); return { path, toasts: stub.toasts.slice(t0) }; };
let pk = await pick({ path: 'store/images/cc.png', w: 2048, h: 2048 });
check('a pick with no note: the path, and no toast', pk.path === 'store/images/cc.png' && pk.toasts.length === 0, pk);
pk = await pick({ path: 'store/images/dd.png', w: 8192, h: 8192, note: NOTE });
check('a pick with the store\'s note: the path, and a warning toast carrying the note', pk.path === 'store/images/dd.png' && pk.toasts.some(([t, k]) => t.includes(NOTE) && k === 'warn'), pk);
HTMLInputElement.prototype.click = realClick;

S.done();
