for (let k = 0; k < 120; k++) { await sim(0.2); await new Promise(r => setTimeout(r, 1000)); const ok = await ev(() => (XM.cast || []).filter(c => c.rag.modelLoaded).length >= 8 && XM.allIn); if (ok) break; }
const r = await ev(() => { const T = XM.THREE, L = XM.room.lawn, x = (L.x0 + L.x1) / 2, z = (L.z0 + L.z1) / 2; XM.cast.forEach((c, i) => { c.active = false; c.life = { k: 'none', until: 1e9 }; c.habitT = 1e9; if (c.seated) c.unseat(); c.rag.placeAt(x - 3.5 + i, z, 0); c.faceYaw = 0; c.state = 'idle'; });
  for (let i = 0; i < 60; i++) XM.sim(1 / 30);
  const R = XM.renderer, gl = R.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, buf = new Uint8Array(W * H * 4);
  const sc = new T.Scene(); const groups = XM.cast.map(c => c.rag.group);
  const out = {};
  for (const [nm, cp, ct] of [['near', [x, 1.0, z + 2.2], [x, 0.8, z]], ['row', [x, 1.5, z + 4.5], [x, 0.9, z]]]) {
    const cam = XM.camera.clone(); cam.position.set(...cp); cam.lookAt(...ct); cam.updateMatrixWorld();
    for (const mode of ['full', 'band', 'front']) {
      const saved = []; XM.cast.forEach(c => c.rag.group.traverse(o => { if (!o.isSkinnedMesh) return; saved.push([o, o.material, o.visible, o.onBeforeRender]); const ins = o.name === 'inside';
        let side = ins ? 1 : (c.rag.doubleSide ? (mode === 'full' ? 2 : 0) : o.material.side); if (ins && mode !== 'band') o.visible = false;
        o.onBeforeRender = ins ? o.onBeforeRender : () => {};
        o.material = new T.MeshBasicMaterial({ color: new T.Color(1 / 255, 0, 0), blending: T.AdditiveBlending, depthWrite: true, side, toneMapped: false }); }));
      const vis = []; XM.scene.children.forEach(o => { if (!o.isLight && !groups.includes(o)) { vis.push([o, o.visible]); o.visible = false; } });
      R.setRenderTarget(null); R.setClearColor(0x000000, 1); R.clear(); const bg = XM.scene.background; XM.scene.background = null; const fog = XM.scene.fog; XM.scene.fog = null;
      R.render(XM.scene, cam); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      XM.scene.background = bg; XM.scene.fog = fog; for (const [o, v] of vis) o.visible = v; for (const [o, m, v, ob] of saved) { o.material = m; o.visible = v; o.onBeforeRender = ob; }
      let sum = 0, cov = 0; for (let i = 0; i < W * H; i++) { const v = buf[i * 4]; sum += v; if (v) cov++; } out[nm + '_' + mode] = { frags: sum, covered: cov };
    } }
  return out; });
console.log('FRAG', JSON.stringify(r));
