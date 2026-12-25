p='js/xmas/feednan.js'; s=open(p).read()
def R(a,b,cnt=1):
    global s
    assert a in s, a[:80]; s=s.replace(a,b,cnt)
i=s.index("#nh-dz .cd { position: relative;"); j=s.index("#nh-dz .ring { width: 120px;")
R(s[i:j],"""#nh-dz .cd { position: relative; width: min(440px, 100%); max-height: min(100%, 700px); overflow: auto; box-sizing: border-box; border-radius: 26px; padding: 0 14px 14px;
  background: radial-gradient(140% 70% at 50% 0%, color-mix(in srgb, var(--pc, #ffd27a) 34%, #141c44), #121838 55%, #1a1234); border: 3px solid var(--pc, #ffd27a);
  box-shadow: 0 16px 44px rgba(0,0,0,0.6), 0 0 0 6px color-mix(in srgb, var(--pc, #ffd27a) 22%, transparent), 0 0 36px color-mix(in srgb, var(--pc, #ffd27a) 50%, transparent); animation: nhcard 0.5s cubic-bezier(.2,1.45,.4,1); }
#nh-dz .cd::before { content: ''; position: absolute; inset: 0; pointer-events: none; border-radius: 23px; opacity: 0.55;
  background: radial-gradient(2px 2px at 12% 18%, #fff, transparent), radial-gradient(1.5px 1.5px at 80% 12%, #fff, transparent), radial-gradient(2px 2px at 64% 30%, #fff8, transparent), radial-gradient(1.5px 1.5px at 30% 8%, #fff9, transparent), radial-gradient(2px 2px at 92% 40%, #fff7, transparent);
  animation: nhtw 2.4s ease-in-out infinite alternate; }
@keyframes nhtw { to { opacity: 0.15; transform: translateY(-4px); } }
@keyframes nhcard { 0% { transform: translateY(70px) scale(0.6) rotate(-6deg); } 70% { transform: translateY(-6px) scale(1.03) rotate(1deg); } }
#nh-dz .hd { position: relative; display: flex; align-items: center; gap: 12px; margin: 0 -14px; padding: 14px 14px 10px; border-radius: 23px 23px 0 0; background: linear-gradient(180deg, color-mix(in srgb, var(--pc, #ffd27a) 55%, transparent), transparent); }
#nh-dz .pf { flex: none; width: 92px; height: 92px; border-radius: 50%; border: 4px solid #fff; background: #ffd27a center/cover; box-shadow: 0 0 0 4px var(--pc, #ffd27a), 0 8px 18px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; font-size: 50px; overflow: hidden; animation: nhpop 0.55s 0.1s cubic-bezier(.2,1.6,.4,1) both; }
@keyframes nhpop { from { transform: scale(0.3) rotate(-20deg); } }
#nh-dz .pf img { width: 100%; height: 100%; object-fit: cover; object-position: 50% 25%; transform: scale(1.12); }
#nh-dz .hx { min-width: 0; flex: 1; }
#nh-dz .kk { display: inline-block; padding: 2px 9px; border-radius: 8px; background: var(--pc, #ffd27a); color: #111; font: 900 11px var(--fb); letter-spacing: 0.12em; text-transform: uppercase; }
#nh-dz .tk { margin-top: 5px; font: 900 23px/1.08 var(--fh); letter-spacing: 0.01em; text-transform: uppercase; color: #fff; text-shadow: 0 2px 0 rgba(0,0,0,0.35), 0 0 16px color-mix(in srgb, var(--pc, #ffd27a) 60%, transparent); }
#nh-dz .ic { flex: none; width: 62px; height: 62px; border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 40px; background: rgba(255,255,255,0.14); box-shadow: inset 0 0 0 2px rgba(255,255,255,0.25); animation: nhwig 1.2s ease-in-out infinite; }
@keyframes nhwig { 0%, 100% { transform: rotate(-8deg) scale(1); } 50% { transform: rotate(8deg) scale(1.08); } }
#nh-dz .sy { position: relative; margin: 4px 2px 10px; padding: 7px 11px; border-radius: 12px; background: rgba(255,255,255,0.95); color: #222; font: 800 13px/1.3 var(--fh); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
#nh-dz .sy::before { content: ''; position: absolute; left: 38px; top: -8px; border: 8px solid transparent; border-top: 0; border-bottom-color: rgba(255,255,255,0.95); }
#nh-dz .bd { display: flex; flex-direction: column; align-items: center; gap: 10px; }
#nh-dz .ft { margin-top: 8px; text-align: center; font: 800 12px/1.3 var(--fb); color: #cfdaff; }
#nh-dz .pr { position: relative; height: 14px; border-radius: 7px; background: rgba(255,255,255,0.14); overflow: hidden; margin-top: 10px; box-shadow: inset 0 1px 3px rgba(0,0,0,0.4); }
#nh-dz .pr i { position: relative; display: block; height: 100%; width: 0; border-radius: 7px; background: linear-gradient(90deg, var(--pc, #5ad6ff), #6cf09a); transition: width 0.15s linear; box-shadow: 0 0 10px #6cf09a; overflow: hidden; }
#nh-dz .pr i::after { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0 8px, transparent 8px 16px); }
#nh-dz .ok { margin-top: 6px; padding: 13px 28px; border-radius: 999px; border: 0; background: linear-gradient(180deg, #6cf09a, #22a35a); color: #06321a; font: 900 17px var(--fh); box-shadow: 0 6px 16px rgba(0,0,0,0.4); }
#nh-dz .ok[disabled] { opacity: 0.4; }
#nh-dz .done { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; border-radius: 23px; background: radial-gradient(circle, rgba(30,160,80,0.75), rgba(10,60,30,0.85)); animation: nhfade 0.2s; overflow: hidden; }
#nh-dz .done b { font: 900 38px var(--fh); color: #fff; padding: 8px 20px; border: 5px solid #fff; border-radius: 16px; transform: rotate(-8deg); text-shadow: 0 3px 0 rgba(0,0,0,0.3); animation: nhstamp 0.45s cubic-bezier(.2,1.6,.4,1); }
@keyframes nhstamp { from { transform: rotate(-8deg) scale(2.4); } }
#nh-dz .done i { position: absolute; left: 50%; top: 50%; width: 9px; height: 14px; border-radius: 2px; background: var(--c); animation: nhconf var(--d) cubic-bezier(.15,.6,.3,1) forwards; }
@keyframes nhconf { to { transform: translate(var(--x), var(--y)) rotate(var(--r)); opacity: 0; } }
""")
a=s[s.index("  card(body = '', foot = '', { ok = null, wide = false } = {}) {"):s.index("  hideCard() {")]
R(a,"""  card(body = '', foot = '', { ok = null, task = null, icon = null } = {}) {
    const ui = this.M.ui, f = FAMILY[this.id] || {}, sp = this.spec, el = ui.el.dz;
    const pc = this.id === 'teddy' ? '#ff8fb8' : f.color ? '#' + new THREE.Color(f.color).getHexString() : '#ffd27a';
    const big = task || this.taskLine || sp.task || sp.title, ic = icon || this.icon || sp.icon || '❗';
    el.innerHTML = `<div class="cd" style="--pc:${pc}"><div class="hd"><div class="pf">${this.id === 'teddy' ? '🐩' : faceImg(this.id)}</div><div class="hx"><div class="kk">${esc(who(this.id))}</div><div class="tk">${esc(big)}</div></div><div class="ic">${ic}</div></div>
      ${this.line ? `<div class="sy">${esc(this.line)}</div>` : ''}<div class="bd">${body}</div>${foot ? `<div class="ft">${foot}</div>` : ''}${ok ? `<div class="bd"><button class="ok" data-ok>${esc(ok)}</button></div>` : ''}<div class="pr"><i></i></div></div>`;
    el.hidden = false; this.cardEl = el.querySelector('.cd'); this.busy(true); this.M.hush();
    if (ok) el.querySelector('[data-ok]').onclick = () => this.onOk && this.onOk();
    return el.querySelector('.cd .bd');
  }
""")
R("""    if (this.cardEl) { const d = document.createElement('div'); d.className = 'done'; d.textContent = ok ? '✅ SORTED!' : why === 'timeout' ? '⌛ Never mind!' : '👋'; this.cardEl.appendChild(d); }""",
  """    if (this.cardEl) { const d = document.createElement('div'); d.className = 'done'; const cols = ['#ff5a6e', '#ffd27a', '#5ad6ff', '#6cf09a', '#ffffff', '#c084fc'];
      d.innerHTML = `<b>${ok ? 'SORTED! ✔' : why === 'timeout' ? 'NEVER MIND!' : '👋'}</b>` + (ok ? Array.from({ length: 36 }, (_, i) => { const a = Math.random() * Math.PI * 2, r = 90 + Math.random() * 170; return `<i style="--c:${cols[i % cols.length]};--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;--d:${(0.8 + Math.random() * 0.6).toFixed(2)}s"></i>`; }).join('') : '');
      this.cardEl.appendChild(d); this.setProgress(ok ? 1 : this.progress); this.doneT = 1.1; }""")
s=s.replace("<div class=\"pr\"><i></i></div>');","');")
R("  joan: { title: 'Help me with my phone, darling!',","  joan: { task: \"FIX NAN'S PHONE!\", icon: '📱', title: 'Help me with my phone, darling!',")
R("  tommy: { title: \"Nan's phone's doing the thing again\",","  tommy: { task: \"FIX NAN'S PHONE!\", icon: '📱', title: \"Nan's phone's doing the thing again\",")
R("  lisa: { title: \"Teddy's run off!\",","  lisa: { task: \"FIND TEDDY & CLIP HIS LEAD!\", icon: '🦮', title: \"Teddy's run off!\",")
R("  michael: { title: \"I've dropped my stick!\",","  michael: { task: \"FETCH MICHAEL'S STICK!\", icon: '🦯', title: \"I've dropped my stick!\",")
R("  teddy: { title: 'TEDDY!',","  teddy: { task: 'INCOMING POODLE!', icon: '🐩', title: 'TEDDY!',")
R("  karen: { title: \"You've tracked mud in!\",","  karen: { task: 'MOP UP THE MUD!', icon: '🧽', title: \"You've tracked mud in!\",")
R("  paul: { title: 'Hold this a sec!',","  paul: { task: 'HOLD THE STRING!', icon: '🧵', title: 'Hold this a sec!',")
R("  charli: { title: 'You HAVE to see my holiday photos',","  charli: { task: 'SWIPE HER HOLIDAY SNAPS!', icon: '🏖️', title: 'You HAVE to see my holiday photos',")
R("  sophie: { title: 'Selfie! Get in!',","  sophie: { task: 'STRIKE A POSE!', icon: '📸', title: 'Selfie! Get in!',")
R("  jimmy: { title: 'Watch me do this level!',","  jimmy: { task: 'MASH A + B!', icon: '🎮', title: 'Watch me do this level!',")
R("if (this.task === 'bargain') this.spec = { ...sp, title: 'Look at this bargain!',","if (this.task === 'bargain') this.spec = { ...sp, task: 'NOD AT THE BARGAIN!', icon: '🏷️', title: 'Look at this bargain!',")
R("const PHONE_TASK = {","const PHONE_LINE = { mute: \"UNMUTE NAN'S PHONE!\", bright: 'TURN THE BRIGHTNESS UP!', green: 'TAP THE GREEN BUTTON!', ads: 'CLOSE ALL 5 ADS!', caps: 'TURN OFF CAPS LOCK!', photos: 'OPEN HER PHOTOS!' };\nconst PHONE_ICON = { mute: '🔇', bright: '☀️', green: '📞', ads: '❌', caps: '⇪', photos: '🖼️' };\nconst PHONE_TASK = {")
R("      const kind = dz.phoneKind = pick(PHONE), nan = dz.g.who('joan'), sayer = dz.id === 'joan' ? dz.c : nan;",
  "      const kind = dz.phoneKind = pick(PHONE), nan = dz.g.who('joan'), sayer = dz.id === 'joan' ? dz.c : nan; dz.taskLine = PHONE_LINE[kind]; dz.icon = PHONE_ICON[kind];")
R("      if (mat) {\n","      dz.taskLine = mat ? 'WIPE YOUR FEET!' : 'MOP UP THE MUD!'; dz.icon = mat ? '👣' : '🧽';\n      if (mat) {\n")
R("    update(dz, dt) { dz.pow = Math.max(0, dz.pow - dt * 0.1); dz.gbar.style.width = Math.round(dz.pow * 100) + '%';","    update(dz, dt) { dz.pow = Math.max(0, dz.pow - dt * 0.1); dz.gbar.style.width = Math.round(dz.pow * 100) + '%'; dz.setProgress(dz.pow);")
R("      dz.listenT += dt; const f = dz.listenT / dz.listenFor, left","      dz.listenT += dt; const f = dz.listenT / dz.listenFor; dz.setProgress(f); const left")
R("    update(dz, dt) { dz.picT += dt;","    update(dz, dt) { dz.setProgress(dz.pi / 3); dz.picT += dt;")
open(p,'w').write(s)
print('ok')
