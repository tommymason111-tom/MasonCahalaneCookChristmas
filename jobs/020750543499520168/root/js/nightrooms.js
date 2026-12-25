// THE ROOMS AT NIGHT. The light indoors was worked out beforehand (lightvol.js), with the daylight coming in at the windows. This is the same again at night: only the lamps, the fairy lights and a little moon
// (tools/light/pack.py <place> <folder> night). As it gets dark the one turns into the other, so there's no patch of sunshine on the floor at midnight.
//
// It's done a slice at a time, so no picture ever has much to do: the graphics chip mixes one strip of the walls' picture, or a few layers of the block of air, into a third pair that the rooms are drawn from. All the
// way round takes under a second, and it only goes round again when it's got a sixtieth darker or lighter, so in between it costs nothing, and by day or in the middle of the night nothing at all.
// Nothing about the rooms' shaders changes: they look at the same two places, and there's another picture there.
//   new NightRooms(renderer, place)      tick(dt, k)   every picture you're playing: k is how much night it is       dispose()
import * as THREE from 'three'; import { now } from './lightvol.js'; import { LIGHT } from './lightpacks.js'; import { NIGHTS } from './lightnights.js'; import { fetch } from './line.js';

const UNIT = 14, STRIP = 114, LAYERS = 4, STEP = 1 / 60;      // (where lightvol.js keeps its two pictures)
const V = `void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;
const PIC_F = `precision highp float; uniform sampler2D tDay, tNight; uniform float uK; void main() { ivec2 p = ivec2( gl_FragCoord.xy ); gl_FragColor = vec4( mix( texelFetch( tDay, p, 0 ).rgb, texelFetch( tNight, p, 0 ).rgb, uK ), 1.0 ); }`;
// (the night's block comes as a flat picture, its layers side by side: uCols across. Which of it has any light in, and how much of the sun gets there, is the day's to say: that's what's in its fourth number)
const VOL_F = `precision highp float; precision highp sampler3D; uniform sampler3D tDay; uniform sampler2D tNight; uniform float uK; uniform ivec4 uAt; void main() { ivec2 p = ivec2( gl_FragCoord.xy ); vec4 d = texelFetch( tDay, ivec3( p, uAt.x ), 0 );
  gl_FragColor = d.a == 0.0 ? vec4( 0.0 ) : vec4( mix( d.rgb, texelFetch( tNight, ivec2( ( uAt.x % uAt.y ) * uAt.z, ( uAt.x / uAt.y ) * uAt.w ) + p, 0 ).rgb, uK ), d.a ); }`;
const flat = (b) => { const t = new THREE.Texture(b); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; t.userData.keep = true; return t; };

export class NightRooms {
  constructor(renderer, place) { this.r = renderer; this.place = place; this.k = 0; this.going = null; this.at = 0; this.on = false; this.state = NIGHTS[place] && NIGHTS[place].of === LIGHT[place] ? 'wait' : 'none'; }      // (only with the very day it was made to go with)
  async fetch() { this.state = 'coming'; try { const r = await fetch(`./assets/light/${this.place}_night.lit?v=${NIGHTS[this.place].v}`); if (!r.ok) throw new Error('not there: ' + r.status); const buf = await r.arrayBuffer(), n = new DataView(buf).getUint32(0, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, open = (q) => createImageBitmap(new Blob([new Uint8Array(buf, 4 + n + q.at, q.len)], { type: 'image/webp' }), o);
      const [pic, vol] = await Promise.all([open(j.pic), open(j.vol)]); if (this.dead) { pic.close(); vol.close(); return; } this.j = j; this.bits = [pic, vol]; this.state = 'here'; } catch (e) { console.warn('the rooms at night', e); this.state = 'none'; } }
  // (everything it needs on the chip, one thing a picture)
  make() { const S = now(), r = this.r, j = this.j, [nx, ny, nz] = j.n; if (!S.pic || !S.vol || !S.info || S.info.n.join() !== j.n.join()) return; const rt = (R, ...a) => { const t = new R(...a, { colorSpace: THREE.SRGBColorSpace, depthBuffer: false, stencilBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, type: THREE.UnsignedByteType }); return t; };
    if (!this.nPic) { this.nPic = flat(this.bits[0]); this.nPic.needsUpdate = true; r.initTexture(this.nPic); this.bits[0].close(); return; } if (!this.nVol) { this.nVol = flat(this.bits[1]); this.nVol.needsUpdate = true; r.initTexture(this.nVol); this.bits[1].close(); return; }
    if (!this.pic) { this.pic = rt(THREE.WebGLRenderTarget, j.pic.w, j.pic.h); this.pic.scissorTest = true; r.initRenderTarget(this.pic); return; }
    if (!this.vol) { const t = this.vol = new THREE.WebGL3DRenderTarget(nx, nz, ny * 6, { depthBuffer: false, stencilBuffer: false, generateMipmaps: false }); const x = t.texture; x.colorSpace = THREE.SRGBColorSpace; x.type = THREE.UnsignedByteType; x.minFilter = x.magFilter = THREE.LinearFilter; x.wrapS = x.wrapT = x.wrapR = THREE.ClampToEdgeWrapping; r.initRenderTarget(t); return; }
    const m = (F, u) => new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, ...u }, vertexShader: V, fragmentShader: F, depthTest: false, depthWrite: false, blending: THREE.NoBlending, toneMapped: false, fog: false }), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); this.g = g;
    this.mP = m(PIC_F, { tDay: { value: S.pic }, tNight: { value: this.nPic } }); this.mV = m(VOL_F, { tDay: { value: S.vol }, tNight: { value: this.nVol }, uAt: { value: new THREE.Vector4(0, j.vol.cols, nx, nz) } }); this.scenes = [this.mP, this.mV].map(q => { const s = new THREE.Scene(), o = new THREE.Mesh(g, q); o.frustumCulled = false; s.add(o); s.matrixAutoUpdate = false; return s; }); this.cam = new THREE.Camera(); this.strips = Math.ceil(j.pic.h / STRIP); this.lots = Math.ceil(ny * 6 / LAYERS); this.state = 'ready'; }
  slice(i) { const r = this.r, u = i < this.strips ? this.mP.uniforms : this.mV.uniforms; u.uK.value = this.going; if (i < this.strips) { const h = Math.min(STRIP, this.j.pic.h - i * STRIP); this.pic.scissor.set(0, i * STRIP, this.j.pic.w, h); r.setRenderTarget(this.pic); r.render(this.scenes[0], this.cam); }
    else for (let y = (i - this.strips) * LAYERS, e = Math.min(this.j.n[1] * 6, y + LAYERS); y < e; y++) { u.uAt.value.x = y; r.setRenderTarget(this.vol, y); r.render(this.scenes[1], this.cam); } }
  bind(mine) { const S = now(), gl = S.gl; this.on = mine; S.bind(UNIT, gl.TEXTURE_2D, mine ? this.pic.texture : S.pic); S.bind(UNIT + 1, gl.TEXTURE_3D, mine ? this.vol.texture : S.vol); }
  tick(dt, k) {
    if (this.state === 'none' || this.dead) return; if (this.state === 'wait') { if (k > 0 && now().pic) this.fetch(); return; } if (this.state === 'coming') return; if (this.state === 'here') { this.make(); return; } const S = now(); if (!S.pic || S.pic !== this.mP.uniforms.tDay.value) { if (this.on) this.on = false; return; }
    // (day: the rooms' own pictures back in their place, exactly as they were)
    if (this.going === null) { const d = k - this.k; if (k <= 0 && this.k <= 0) { if (this.on) this.bind(false); return; } if (Math.abs(d) < STEP && k > 0 && k < 1 || d === 0) return; this.fast = Math.abs(d) > 0.08; this.going = this.fast ? this.k + Math.sign(d) * Math.min(Math.abs(d), 0.12) : k; this.at = 0; }
    const r = this.r, was = r.getRenderTarget(), xr = r.xr.enabled, ac = r.autoClear, sh = r.shadowMap.autoUpdate, face = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel(), all = this.strips + this.lots; r.xr.enabled = false; r.autoClear = false; r.shadowMap.autoUpdate = false;
    try { for (let n = this.fast ? 7 : 1; n-- && this.at < all; this.at++) this.slice(this.at); } catch (e) { console.warn('the rooms at night', e); this.state = 'none'; if (this.on) this.bind(false); } r.setRenderTarget(was, face, mip); r.xr.enabled = xr; r.autoClear = ac; r.shadowMap.autoUpdate = sh;
    if (this.at >= all) { this.k = this.going; this.going = null; if (!this.on) this.bind(true); }
  }
  dispose() { this.dead = true; if (this.on && now().pic) this.bind(false); if (this.bits) for (const b of this.bits) b.close(); for (const o of [this.nPic, this.nVol, this.pic, this.vol, this.mP, this.mV, this.g]) if (o) o.dispose(); this.scenes = this.bits = null; }
}
