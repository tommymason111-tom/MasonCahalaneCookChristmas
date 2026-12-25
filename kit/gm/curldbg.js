await sim(1);
console.log(await ev(() => { const c = XM.cast.find(x => x.id === 'paul'), r = c.rag, out = []; c.active = false; c.life = { k: 'none' }; c.habitT = 1e9;
  for (let i = 0; i < 5; i++) { const hp = r.handPose.lArmL; hp.curl = 0.9; hp.mid = 0.9; hp.heldF = r.frameNo; XM.sim(1 / 30); out.push(hp.curl.toFixed(2) + ' f' + r.frameNo + ' state ' + c.state + ' mode ' + r.mode); }
  const B = r.defs.length, j = r.extraBones.findIndex(e => e.name === 'lArmL' && e.kind === 'fingers'); out.push('bone q ' + r.bones[B + j].quaternion.toArray().map(x => x.toFixed(3)) + ' hand q ' + r.bones[r.handBone.lArmL].quaternion.toArray().map(x => x.toFixed(3)));
  return out.join('\n'); }));
