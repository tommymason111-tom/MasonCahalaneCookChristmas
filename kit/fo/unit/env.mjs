globalThis.self = globalThis;
import fs from 'node:fs'; const R = '/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/robots/';
globalThis.fetch = async (u) => new Response(fs.readFileSync(R + u.replace(/^\.\//, '').split('?')[0])); globalThis.createImageBitmap = async () => ({ width: 1024, height: 1024 });
