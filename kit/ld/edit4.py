p='js/xmas/main.js'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""const chipRest = async () => { const was = sentMark; sentMark = handed() ? chip.fenceSync(chip.SYNC_GPU_COMMANDS_COMPLETE, 0) : null; if (sentMark) chip.flush(); await nextFrame();
  if (was) { for (let i = 0; i < 20 && chip.clientWaitSync(was, 0, 0) === chip.TIMEOUT_EXPIRED; i++) await nextFrame(); chip.deleteSync(was); } };""","""// (ease: how much it's trusted with. It starts at the least there is. Each time it's been given its fill and it's done with it in time, and the hallway's picture came when it should, it's given a
// little more; the moment one's late, half as much. So a chip that's quick, or that's made these shaders before, isn't fed a crumb at a time)
let ease = 1; const MOST = 8;
const chipRest = async () => { const was = sentMark, fed = full(); sentMark = handed() ? chip.fenceSync(chip.SYNC_GPU_COMMANDS_COMPLETE, 0) : null; if (sentMark) chip.flush(); await nextFrame();
  let i = 0; if (was) { for (; i < 20 && chip.clientWaitSync(was, 0, 0) === chip.TIMEOUT_EXPIRED; i++) await nextFrame(); chip.deleteSync(was); }
  if (!waiting() || !renderer.xr.isPresenting) return; if (i || APP.wait.gap > 1400 / ((APP.session && APP.session.frameRate) || 72)) ease = Math.max(1, ease / 2); else if (fed) ease = Math.min(MOST, ease + 0.5); };""")
rep("""const CHOOSING = { sh: 1, mb: 2 }, COMING = { sh: 2, mb: 6 }, TITLE = { sh: 4, mb: 16 };
""","""const CHOOSING = { get sh() { return ease; }, get mb() { return 2 * ease; } }, COMING = { get sh() { return Math.max(2, ease); }, get mb() { return Math.max(6, 3 * ease); } }, TITLE = { sh: 4, mb: 16 };
""")
rep("window.__app = APP_API;","APP_API.ease = () => ease; window.__app = APP_API;")
open(p,'w',encoding='utf8').write(s)
