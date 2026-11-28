// image-pixel-guard-test — the image door's decode-bomb guard (server/upload.ts imageSizeRefusal) is operator config
// (IMAGE_MAX_PIXELS, server/config.ts): total pixels from the HEADER, before anything decodes. The default 67,108,864
// (8192²) lets a wide panorama through. 0 = unlimited. The refusal names the remedy. Where the server does decode
// (sharp in server/optimize.ts), it takes the same limit and failOn: 'warning'.
// The door runs in children, one per setting (config is read at import), each with a scratch OPT_DIR.
//   BUN_RUNTIME_TRANSPILER_CACHE_PATH=0 bun test/server/image-pixel-guard-test.ts
import { mkdtempSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { suite } from "../gate/suite.ts";

const S = suite("image-pixel-guard"), { check } = S;
const UPLOAD = JSON.stringify(new URL("../../server/upload.ts", import.meta.url).href);
const OPTIMIZE = JSON.stringify(new URL("../../server/optimize.ts", import.meta.url).href);
/** Each [w, h] through POST /upload?as=image on a door started with `env`: [{status, text}]. */
function door(sizes: [number, number][], env: Record<string, string> = {}) {
  const OPT = mkdtempSync(join(tmpdir(), "image-pixel-guard-"));
  const src = `
    const { handleUpload } = await import(${UPLOAD});
    const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
    const png = (w, h) => { const b = PNG.slice(); const v = new DataView(b.buffer); v.setUint32(16, w); v.setUint32(20, h); v.setUint32(29, Bun.hash.crc32(b.subarray(12, 29))); return b; };
    const out = [];
    for (const [w, h] of ${JSON.stringify(sizes)}) { const u = new URL("http://127.0.0.1/upload?as=image&name=art"); const r = await handleUpload(new Request(u, { method: "POST", body: png(w, h) }), u, { requestIP: () => ({ address: "127.0.0.1" }) }); out.push({ status: r.status, text: await r.text() }); }
    console.log(JSON.stringify(out));`;
  const p = spawnSync(process.execPath, ["-e", src], { env: { ...process.env, OPT_DIR: OPT, SKIP_OPT_SWEEP: "1", JOIN_TOKEN: "", BUN_RUNTIME_TRANSPILER_CACHE_PATH: "0", ...env }, encoding: "utf8" });
  rmSync(OPT, { recursive: true, force: true });
  try { return JSON.parse(p.stdout.trim().split("\n").at(-1) ?? "") as { status: number; text: string }[]; } catch { return [{ status: -1, text: `${p.status} ${p.stderr.slice(0, 500)}` }]; }
}

console.log("1. the default guard: 67,108,864 pixels, read from the header");
const [pano, square, over, strip] = door([[16384, 4096], [8192, 8192], [8193, 8192], [20000, 64]]);
check("a 16384×4096 panorama is stored (it is 8192² in pixels)", pano.status === 200, `${pano.status} ${pano.text.slice(0, 160)}`);
check("8192×8192 is stored", square.status === 200, `${square.status} ${square.text.slice(0, 160)}`);
check("8193×8192 is refused 413", over.status === 413, `${over.status} ${over.text.slice(0, 160)}`);
check("…naming the setting and the remedy, with no promise of a fixed viewer size", /IMAGE_MAX_PIXELS/.test(over.text) && /resize it/i.test(over.text) && /67,108,864/.test(over.text) && !/2048/.test(over.text), over.text);
check("a 20000×64 strip is stored (no per-side cap: the guard is decoded pixels)", strip.status === 200, `${strip.status} ${strip.text.slice(0, 160)}`);

console.log("2. the operator's setting");
const [small, big] = door([[1000, 1000], [1001, 1000]], { IMAGE_MAX_PIXELS: "1000000" });
check("IMAGE_MAX_PIXELS=1000000: 1000×1000 stored, 1001×1000 refused", small.status === 200 && big.status === 413 && /1,000,000/.test(big.text), [small.status, big.status, big.text.slice(0, 120)]);
const [huge] = door([[30000, 30000]], { IMAGE_MAX_PIXELS: "0" });
check("IMAGE_MAX_PIXELS=0 (unlimited, allowed but not the default): 30000² is stored", huge.status === 200, `${huge.status} ${huge.text.slice(0, 160)}`);

console.log("3. where the server decodes, sharp takes the same limit");
const q = spawnSync(process.execPath, ["-e", `const O = await import(${OPTIMIZE}); console.log(JSON.stringify(O.sharpInput?.() ?? null));`],
  { env: { ...process.env, IMAGE_MAX_PIXELS: "1000000", BUN_RUNTIME_TRANSPILER_CACHE_PATH: "0" }, encoding: "utf8" });
let opts: any = null; try { opts = JSON.parse(q.stdout.trim().split("\n").at(-1) ?? ""); } catch { /* shown below */ }
check("optimize.ts sharpInput(): limitInputPixels is IMAGE_MAX_PIXELS and failOn is 'warning'", opts?.limitInputPixels === 1000000 && opts?.failOn === "warning", opts ?? q.stderr.slice(0, 300));
const q0 = spawnSync(process.execPath, ["-e", `const O = await import(${OPTIMIZE}); console.log(JSON.stringify(O.sharpInput?.() ?? null));`],
  { env: { ...process.env, IMAGE_MAX_PIXELS: "0", BUN_RUNTIME_TRANSPILER_CACHE_PATH: "0" }, encoding: "utf8" });
let opts0: any = null; try { opts0 = JSON.parse(q0.stdout.trim().split("\n").at(-1) ?? ""); } catch { /* shown below */ }
check("…and 0 is sharp's own 'no limit' (false)", opts0?.limitInputPixels === false, opts0 ?? q0.stderr.slice(0, 300));
// every decode site: a sharp( call, and gltf-transform's textureCompress encoder, goes through sharpInput
const optSrc = readFileSync(new URL("../../server/optimize.ts", import.meta.url), "utf8");
// a line that calls sharp( (not getSharp, guardedSharp or the wrapper's own call) is a decode site
const calls = optSrc.split("\n").filter((l) => /(?<![\w.])sharp\(/.test(l) && !/^\s*(\/\/|\*)/.test(l) && !/=> sharp\(input/.test(l));
check("every sharp(…) decode in optimize.ts passes sharpInput()", calls.length >= 2 && calls.every((l) => /sharpInput\(\)/.test(l)), calls.map((l) => l.trim().slice(0, 90)));
check("…and textureCompress's encoder is the guarded one", /encoder: guardedSharp\(sharp\)/.test(optSrc), "encoder line");
S.done();
