// THE ROOMS AT NIGHT. The light indoors was worked out beforehand (lightvol.js), with the daylight coming in at the windows. This is the same again at night: only the lamps, the fairy lights and a little moon
// (tools/light/pack.py <place> <folder> night). As it gets dark the one turns into the other, so there's no patch of sunshine on the floor at midnight.
//
// It's done a slice at a time, so no picture ever has much to do: the graphics chip mixes one strip of the walls' picture, or a few layers of the block of air, into a third pair that the rooms are drawn from. All the
// way round takes under a second, and it only goes round again when it's got a sixtieth darker or lighter, so in between it costs nothing, and by day or in the middle of the night nothing at all.
// Nothing about the rooms' shaders changes: they look at the same two places, and there's another picture there.
//   new NightRooms(renderer, place)      tick(dt, k)   every picture you're playing: k is how much night it is       dispose()
import * as THREE from 'three'; import { now } from './lightvol.js'; import { LIGHT } from './lightpacks.js'; import { NIGHTS } from './lightnights.js'; import { fetch } from './line.js'; import { DAY } from './daylight.js';

const UNIT = 14, STRIP = 114, LAYERS = 4, STEP = 1 / 60;      // (where lightvol.js keeps its two pictures)
const V = `void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;
const PIC_F = `precision highp float; uniform sampler2D tDay, tNight; uniform float uK; void main() { ivec2 p = ivec2( gl_FragCoord.xy ); gl_FragColor = vec4( mix( texelFetch( tDay, p, 0 ).rgb, texelFetch( tNight, p, 0 ).rgb, uK ), 1.0 ); }`;
// (the night's block comes as a flat picture, its layers side by side: uCols across. Which of it has any light in, and how much of the sun gets there, is the day's to say: that's what's in its fourth number)
const VOL_F = `precision highp float; precision highp sampler3D; uniform sampler3D tDay; uniform sampler2D tNight; uniform float uK; uniform ivec4 uAt; void main() { ivec2 p = ivec2( gl_FragCoord.xy ); vec4 d = texelFetch( tDay, ivec3( p, uAt.x ), 0 );
  gl_FragColor = d.a == 0.0 ? vec4( 0.0 ) : vec4( mix( d.rgb, texelFetch( tNight, ivec2( ( uAt.x % uAt.y ) * uAt.z, ( uAt.x / uAt.y ) * uAt.w ) + p, 0 ).rgb, uK ), d.a ); }`;
const ROWS = 64;      // (how much of the night's pictures goes to the chip at once: half a megabyte)

export class NightRooms {
  // (the file doesn't come till the sun's getting low, so somebody who only looks in for ten minutes never waits for it, or pays for it)
  constructor(renderer, place) { const r = this.r = renderer; this.place = place; this.k = 0; this.going = null; this.at = 0; this.on = false; this.state = NIGHTS[place] && NIGHTS[place].of === LIGHT[place] ? 'wait' : 'none'; if (this.state === 'none') return;      // (only with the very day it was made to go with)
    const m = (F, u) => new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, tDay: { value: null }, tNight: { value: null }, ...u }, vertexShader: V, fragmentShader: F, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, fog: false }), g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.mP = m(PIC_F); this.mV = m(VOL_F, { uAt: { value: new THREE.Vector4() } }); this.scenes = [this.mP, this.mV].map(q => { const s = new THREE.Scene(), o = new THREE.Mesh(g, q); o.frustumCulled = false; s.add(o); s.matrixAutoUpdate = false; return s; }); this.cam = new THREE.Camera(); }
  // (what the day's are like tells how big the night's are. A thing a picture, a minute into the first afternoon, when there's nothing else going on)
  places() { const S = now(), j = S.info, r = this.r, [nx, ny, nz] = j.n, o = { depthBuffer: false, stencilBuffer: false, generateMipmaps: false }, n = this.made = (this.made || 0) + 1;
    if (n === 1) { this.pic = new THREE.WebGLRenderTarget(j.pic.w, j.pic.h, { ...o, colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.pic.scissorTest = true; r.initRenderTarget(this.pic); this.strips = Math.ceil(j.pic.h / STRIP); this.lots = Math.ceil(ny * 6 / LAYERS); }
    else if (n === 2) { this.vol = new THREE.WebGL3DRenderTarget(nx, nz, ny * 6, o); const x = this.vol.texture; x.colorSpace = THREE.SRGBColorSpace; x.type = THREE.UnsignedByteType; x.minFilter = x.magFilter = THREE.LinearFilter; x.wrapS = x.wrapT = x.wrapR = THREE.ClampToEdgeWrapping; r.initRenderTarget(this.vol); }
    else { const was = r.getRenderTarget(), face = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel(); r.setRenderTarget(this.pic); r.compile(this.scenes[n - 3], this.cam); r.setRenderTarget(was, face, mip); } }
  async fetch() { this.state = 'coming'; try { const r = await fetch(`./assets/light/${this.place}_night.lit?v=${NIGHTS[this.place].v}`); if (!r.ok) throw new Error('not there: ' + r.status); const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, S = now(); if (this.dead) return; if (!S.info || S.info.n.join() !== j.n.join() || S.info.pic.w !== j.pic.w || S.info.pic.h !== j.pic.h) throw new Error('not the same size as the day');
      // (each is opened off to one side, and cut into strips there too, so that only the handing over is left)
      const cut = async (q) => { const b = await createImageBitmap(new Blob([new Uint8Array(buf, 4 + n + q.at, q.len)], { type: 'image/webp' }), o), L = []; for (let y = 0; y < b.height && !this.dead; y += ROWS) L.push([y, await createImageBitmap(b, 0, y, b.width, Math.min(ROWS, b.height - y), o)]); const t = new THREE.DataTexture(null, b.width, b.height); t.source.dataReady = false; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; t.userData.keep = true; b.close(); return { t, L }; };
      this.bits = []; for (const q of [j.pic, j.vol]) this.bits.push(await cut(q)); if (this.dead) { this.shut(); return; } const [nx, , nz] = j.n; this.mP.uniforms.tNight.value = this.bits[0].t; this.mV.uniforms.tNight.value = this.bits[1].t; this.mV.uniforms.uAt.value.set(0, j.vol.cols, nx, nz); this.j = j; this.state = 'here'; } catch (e) { console.warn('the rooms at night', e); this.state = 'none'; } }
  // (one strip a picture on to the chip)
  hand() { const S = now(), gl = S.gl, b = this.bits.find(q => q.L.length); if (!b) { this.mP.uniforms.tDay.value = S.pic; this.mV.uniforms.tDay.value = S.vol; this.state = 'ready'; return; } if (!b.up) { b.up = true; this.r.initTexture(b.t); return; }
    const [y, m] = b.L.shift(); S.bind(0, gl.TEXTURE_2D, b.t); for (const [k, v] of [[gl.UNPACK_FLIP_Y_WEBGL, false], [gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false], [gl.UNPACK_ALIGNMENT, 4], [gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE]]) gl.pixelStorei(k, v); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, m); m.close(); }
  shut() { if (this.bits) for (const b of this.bits) { for (const [, m] of b.L) m.close(); b.L.length = 0; b.t.dispose(); } }
  slice(i) { const r = this.r, u = i < this.strips ? this.mP.uniforms : this.mV.uniforms; u.uK.value = this.going; if (i < this.strips) { const h = Math.min(STRIP, this.j.pic.h - i * STRIP); this.pic.scissor.set(0, i * STRIP, this.j.pic.w, h); r.setRenderTarget(this.pic); r.render(this.scenes[0], this.cam); }
    else for (let y = (i - this.strips) * LAYERS, e = Math.min(this.j.n[1] * 6, y + LAYERS); y < e; y++) { u.uAt.value.x = y; r.setRenderTarget(this.vol, y); r.render(this.scenes[1], this.cam); } }
  bind(mine) { const S = now(), gl = S.gl; this.on = mine; S.bind(UNIT, gl.TEXTURE_2D, mine ? this.pic.texture : S.pic); S.bind(UNIT + 1, gl.TEXTURE_3D, mine ? this.vol.texture : S.vol); }
  tick(dt, k) {
    if (this.state === 'none' || this.dead) return; const S = now(); if (!S.pic || !S.vol) { this.on = false; return; } if (!(this.made > 3)) { if (DAY.t < 0.05) return; try { this.places(); } catch (e) { console.warn('the rooms at night', e); this.state = 'none'; } return; }
    if (this.state === 'wait') { if (DAY.t > 0.27 && DAY.t < 0.86) this.fetch(); return; } if (this.state === 'coming') return; if (this.state === 'here') { this.hand(); return; }
    // (day: the rooms' own pictures back in their place, exactly as they were)
    if (this.going === null) { const d = k - this.k; if (k <= 0 && this.k <= 0) { if (this.on) this.bind(false); return; } if (Math.abs(d) < STEP && k > 0 && k < 1 || d === 0) return; this.fast = Math.abs(d) > 0.08; this.going = this.fast ? this.k + Math.sign(d) * Math.min(Math.abs(d), 0.12) : k; this.at = 0; }
    const r = this.r, was = r.getRenderTarget(), xr = r.xr.enabled, ac = r.autoClear, sh = r.shadowMap.autoUpdate, face = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel(), all = this.strips + this.lots; r.xr.enabled = false; r.autoClear = false; r.shadowMap.autoUpdate = false;
    try { for (let n = this.fast ? 7 : 1; n-- && this.at < all; this.at++) this.slice(this.at); } catch (e) { console.warn('the rooms at night', e); this.state = 'none'; if (this.on) this.bind(false); } r.setRenderTarget(was, face, mip); r.xr.enabled = xr; r.autoClear = ac; r.shadowMap.autoUpdate = sh;
    if (this.at >= all) { this.k = this.going; this.going = null; if (!this.on) this.bind(true); }
  }
  dispose() { this.dead = true; if (this.on && now().pic) this.bind(false); this.shut(); for (const o of [this.pic, this.vol, this.mP, this.mV, this.g]) if (o) o.dispose(); this.scenes = this.bits = null; }
}
