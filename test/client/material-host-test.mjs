// material-host-test — the material host (client/lib/realize/material.js) frees what it owns: a link's texture
// (userData.owned, pictures.js linkTexture) is the wearer's, so taking the material off, replacing it, the thing
// leaving, or a load that went stale disposes it; a store file's texture is the asset cache's and is never disposed.
//   BUN_RUNTIME_TRANSPILER_CACHE_PATH=0 bun test/client/material-host-test.mjs
import { plugin } from 'bun';
import { stubResolve } from '../harness/stub.ts';
import { suite } from '../gate/suite.ts';
const here = (p) => `${import.meta.dir}/${p}`;
plugin({ name: 'material-host-stubs', setup(b) {
  for (const m of ['base', 'world', 'render/materials', 'mediaprefs', 'pictures'])
    stubResolve(b, new RegExp(`^(\\.\\.?/)+${m}\\.js$`), () => ({ path: here('../stubs/material-host-stub.mjs') }));
} });
const stub = await import('../stubs/material-host-stub.mjs');
await import('../../client/lib/realize/material.js');
const { THREE, bus, entities, loads } = stub;
const S = suite('material-host');
const check = (name, ok, note) => S.check(name, ok, note);
const settle = () => new Promise((r) => setImmediate(r));

const tv = new THREE.Group(); const screen = new THREE.Mesh(new THREE.PlaneGeometry(), new THREE.MeshStandardMaterial()); screen.name = 'screen'; tv.add(screen);
entities.set('tv', tv);
const wear = async (texture) => { bus.emit('comp', { id: 'tv', type: 'material', data: texture == null ? null : { node: 'screen', texture } }); await settle(); await settle(); };
const tex = (src) => loads.filter((l) => l.src === src).at(-1)?.tex;
const LINK_A = 'https://images.example.org/a.png', LINK_B = 'https://images.example.org/b.png', STORE = 'store/images/0123456789abcdef.png';

console.log('\n1. taking it off frees a link\'s texture, never a store file\'s');
await wear(LINK_A);
check('the link is worn', screen.material.map === tex(LINK_A));
await wear(null);
check('taken off: the link\'s texture is disposed', tex(LINK_A).disposed === 1, tex(LINK_A).disposed);
await wear(STORE); await wear(null);
check('a store file\'s texture is not (the cache owns it)', tex(STORE).disposed === 0, tex(STORE).disposed);

console.log('\n2. a replace frees the one it replaced');
await wear(LINK_A); const a2 = tex(LINK_A);
await wear(LINK_B);
check('link A replaced by link B: A disposed, B worn', a2.disposed === 1 && screen.material.map === tex(LINK_B) && tex(LINK_B).disposed === 0, [a2.disposed, tex(LINK_B).disposed]);

console.log('\n3. the thing leaving frees it');
bus.emit('entity', { id: 'tv', kind: 'remove' });
check('removed: the worn link\'s texture is disposed', tex(LINK_B).disposed === 1, tex(LINK_B).disposed);

console.log('\n4. a load that went stale frees what it loaded');
entities.set('tv', tv);
let open; loads.push({ src: LINK_A, done: false, wait: new Promise((r) => { open = r; }) });
bus.emit('comp', { id: 'tv', type: 'material', data: { node: 'screen', texture: LINK_A } });   // in flight
await wear(STORE);                                                                              // a newer bag
open(); await settle(); await settle();
const stale = tex(LINK_A);
check('the stale link load is disposed, never worn', stale.disposed === 1 && screen.material.map !== stale, stale.disposed);
S.done();
