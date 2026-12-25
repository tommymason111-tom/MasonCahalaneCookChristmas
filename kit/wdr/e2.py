p='js/xmas/extras/wood_look.js'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("new V3(C[0], 1, C[1]), 62)","new V3(C[0], 1, C[1]), 72)")
r("let since = -1e9, bit = 1.5; export const hurry = (on) => { bit = on ? 9 : 1.5; };\nexport const breath = async () => { if (performance.now() - since < bit) return; await picture(); since = performance.now(); };",
"// (the house has closed with it half made: the next breath() is the last)\nlet since = -1e9, bit = 1.5, stopped = false; export const hurry = (on) => { bit = on ? 9 : 1.5; };\nexport const breath = async () => { if (performance.now() - since < bit) return; await picture(); if (stopped) throw new Error('the wood: not wanted now'); since = performance.now(); };")
r("  constructor(small) { this.small = small;","  constructor(small) { stopped = false; this.small = small;")
r("  dispose() { this.root.removeFromParent(); const G","  dispose() { stopped = true; this.root.removeFromParent(); const G")
open(p,'w').write(s)
p='js/xmas/extras/wood_folk.js'; s=open(p).read()
r("this.faun = new Fennel(W); await step(); this.bert = new Beaver(W, 'beaver1', { name: 'Bert', color: '#2f6b3a', pitch: 0.82 }); this.bramble","this.faun = new Fennel(W); await step(); this.bert = new Beaver(W, 'beaver1', { name: 'Bert', color: '#2f6b3a', pitch: 0.82 }); await step(); this.bramble")
r("this.queen = new Queen(W); this.sled = new Sledge(W, this.queen); await step(); this.lion = new Lion(W); this.robin = new Robin(W); this.bub = new Bubble(W, this.o.small); this.balls = new Snowballs(W);\n","this.queen = new Queen(W); await step(); this.sled = new Sledge(W, this.queen); await step(); this.lion = new Lion(W); await step(); this.robin = new Robin(W); this.bub = new Bubble(W, this.o.small); await step(); this.balls = new Snowballs(W); await step(); const way = new Way(LIONS); await step();\n")
r("this.lionWay = new Way(LIONS); this.others","this.lionWay = way; this.others")
open(p,'w').write(s)
