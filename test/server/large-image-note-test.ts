// large-image-note-test — an image past 4096 px on its long side is stored with a warning, never refused (the 8192 cap
// stays the only edge): shared/picture.js largeImageNote, in POST /upload?as=image's answer (server/upload.ts) and in the
// agent's upload result (mcpl/tools.ts UPLOAD_KINDS.image). The refusal past 8192 no longer promises a fixed 2048.
// The door runs in a child with a scratch OPT_DIR (config is read at import); the agent's upload reaches it through a
// fetch routed to handleUpload, so both answers are the real code's.
//   BUN_RUNTIME_TRANSPILER_CACHE_PATH=0 bun test/server/large-image-note-test.ts
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { suite } from "../gate/suite.ts";
import * as picture from "../../shared/picture.js";
// through the namespace, so a build without the note reads row by row (red) instead of failing at import
const largeImageNote = (w: number, h: number): string | null => (picture as any).largeImageNote?.(w, h) ?? null;
const LARGE_IMAGE_PX = (picture as any).LARGE_IMAGE_PX;

const S = suite("large-image-note"), { check } = S;

console.log("1. the note itself");
check("no note at 4096 on a side (the line is past it)", LARGE_IMAGE_PX === 4096 && largeImageNote(4096, 4096) === null && largeImageNote(4096, 100) === null);
const n = largeImageNote(4097, 100);
check("a note at 4097 says what viewers will see: the default sizes, and the setting that shows it whole", n === 'This image is 4097 px on its long side. Most viewers will see it at 4096 px (2048 on phones and headsets) unless they set "world image size" to full in their video settings.', n);

console.log("2. the door and the agent's tool, end to end");
const OPT = mkdtempSync(join(tmpdir(), "large-image-note-"));
const src = `
  const { handleUpload } = await import(${JSON.stringify(new URL("../../server/upload.ts", import.meta.url).href)});
  const { handleTool } = await import(${JSON.stringify(new URL("../../mcpl/tools.ts", import.meta.url).href)});
  const PNG = Uint8Array.from(atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="), (c) => c.charCodeAt(0));
  const png = (w, h) => { const b = PNG.slice(); const v = new DataView(b.buffer); v.setUint32(16, w); v.setUint32(20, h); v.setUint32(29, Bun.hash.crc32(b.subarray(12, 29))); return b; };
  const door = async (body) => { const u = new URL("http://127.0.0.1/upload?as=image&name=art"); const r = await handleUpload(new Request(u, { method: "POST", body }), u, { requestIP: () => ({ address: "127.0.0.1" }) }); return { status: r.status, text: await r.text() }; };
  globalThis.fetch = async (url, init) => { const u = new URL(String(url)); return handleUpload(new Request(u, init), u, { requestIP: () => ({ address: "127.0.0.1" }) }); };
  const agent = async (body) => (await handleTool({ agent: { httpBase: "http://127.0.0.1", readHeaders: {} } }, "upload", { data: Buffer.from(body).toString("base64"), as: "image" })).content[0].text;
  console.log(JSON.stringify({ at4096: await door(png(4096, 4096)), at8192: await door(png(8192, 64)), over: await door(png(8193, 64)),
    agent4096: await agent(png(4096, 32)), agent8192: await agent(png(64, 8192)) }));`;
const p = spawnSync(process.execPath, ["-e", src], { env: { ...process.env, OPT_DIR: OPT, SKIP_OPT_SWEEP: "1", JOIN_TOKEN: "", BUN_RUNTIME_TRANSPILER_CACHE_PATH: "0" }, encoding: "utf8" });
let s: any = null; try { s = JSON.parse(p.stdout.trim().split("\n").at(-1) ?? ""); } catch { /* shown below */ }
rmSync(OPT, { recursive: true, force: true });
if (!s) check("the child ran", false, `${p.status} ${p.stderr.slice(0, 600)}`);
else {
  const j = (r: any) => { try { return JSON.parse(r.text); } catch { return null; } };
  const a = j(s.at4096), b = j(s.at8192);
  check("a 4096² upload is stored with its size and no note", s.at4096.status === 200 && a?.w === 4096 && a?.h === 4096 && !("note" in a), s.at4096.text);
  check("an 8192×64 upload is stored (200), with the note", s.at8192.status === 200 && typeof b?.path === "string" && !!b?.note && b.note === largeImageNote(8192, 64), s.at8192.text);
  check("past 8192 is still refused 413, and no longer promises a fixed 2048", s.over.status === 413 && !/2048/.test(s.over.text) && /smaller, depending on their settings/.test(s.over.text), `${s.over.status} ${s.over.text}`);
  check("the agent's upload result for a 4096 image carries no note", /^stored as store\/images\//.test(s.agent4096) && !/very large/.test(s.agent4096), s.agent4096);
  check("the agent's upload result for an 8192 image carries the note", /^stored as store\/images\//.test(s.agent8192) && !!largeImageNote(64, 8192) && s.agent8192.includes(largeImageNote(64, 8192)!), s.agent8192);
}
S.done();
