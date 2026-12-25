import base64,re
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
p=S+'/t/title/index.html'; t=open(p).read()
def r(a,b,n=1):
    global t; assert t.count(a)==n,(t.count(a),a[:70]); t=t.replace(a,b)
def span(a,b,new):      # everything from a up to (not with) b
    global t; assert t.count(a)==1,(t.count(a),a[:60]); i=t.index(a); j=t.index(b,i); t=t[:i]+new+t[j:]
F=base64.b64encode(open(S+'/ttl/title.woff2','rb').read()).decode()
# ---- the lights along the top
span("    /* fairy lights strung across the top:", "    /* a screen: always scrolls", '''    /* the lights along the top: a thin garland with coloured bulbs (drawn in Blender: tools/hall/titlebits.py), and the same with
       every other bulb lit, the two fading in turn (opacity only: smooth, never freezes) */
    .lights { position: fixed; top: 0; left: 0; right: 0; height: calc(env(safe-area-inset-top) + 46px); z-index: 52; pointer-events: none; overflow: hidden; background: linear-gradient(180deg, rgba(6,11,28,0.55), rgba(6,11,28,0)); }
    .lights i, .lights::before, .lights::after { content: ''; position: absolute; left: 0; right: 0; bottom: -2px; height: 64px; background: url(./assets/title/lights.webp) 50% 0 / 120px 64px repeat-x; }
    .lights::before, .lights::after { z-index: 1; will-change: opacity; animation: bulbs 1.9s ease-in-out infinite alternate; background-image: url(./assets/title/lights_a.webp); } .lights::after { animation-direction: alternate-reverse; background-image: url(./assets/title/lights_b.webp); }
    @keyframes bulbs { from { opacity: 1; } to { opacity: 0.12; } }

''')
# ---- the title
span("    /* ---------------- the title: a lit-up night scene", "    .panel { max-width: 440px;", '''    /* ---------------- the title: Nan's at dusk in the snow, with the tree lit ----------------
       One picture (tools/hall/title.py drew it: an upright one for phones, a wide one for computers; only the one that's needed
       comes down), a tiny blurred one written in here so there's something from the first moment, and a few of its lights glowing
       in turn. Only opacity and transform ever change, and it all stops when the title isn't showing. */
    @font-face { font-family: 'Nans'; font-weight: 700; src: url(data:font/woff2;base64,'''+F+''') format('woff2'); }
    #scene { position: fixed; inset: 0; z-index: 0; overflow: hidden; pointer-events: none; contain: strict; background: #1b2a55; transition: opacity 0.35s, visibility 0.35s; }
    #menu:has(#sc-title[hidden]) #scene { opacity: 0; visibility: hidden; } #menu:has(#sc-title[hidden]) #scene * { animation: none; } #menu:has(#sc-title:not([hidden]))::after { content: none; }
    #scene .pic { --w: max(100vw, calc(100vh * var(--ar))); --h: max(100vh, calc(100vw / var(--ar))); position: absolute; width: var(--w); height: var(--h); left: calc((100vw - var(--w)) * 0.56); top: calc((100vh - var(--h)) * 0.55); background-size: 100% 100%; will-change: transform; transform-origin: 62% 58%; animation: breathe 24s ease-in-out infinite alternate; }
    #scene img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
    #scene .pic i { position: absolute; background-size: 100% 100%; background-repeat: no-repeat; opacity: 0; will-change: opacity; animation: glow 3.1s ease-in-out infinite; } #scene .l1 { animation-delay: -1.05s !important; } #scene .l2 { animation-delay: -2.1s !important; } #scene .l3 { animation-duration: 4.3s !important; } #scene .l4 { animation-duration: 4.3s !important; animation-delay: -2.15s !important; } #scene .l5 { animation: flame 2.7s ease-in-out infinite !important; }
    #scene::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(7,13,38,0.42) 0%, rgba(7,13,38,0.16) 26%, rgba(7,13,38,0) 40%, rgba(7,13,38,0) 60%, rgba(7,13,38,0.42) 82%, rgba(7,13,38,0.66) 100%); }
    @keyframes breathe { from { transform: scale(1); } to { transform: scale(1.045); } }
    @keyframes glow { 0%, 100% { opacity: 0; } 50% { opacity: 1; } }
    @keyframes flame { 0%, 100% { opacity: 0.35; } 22% { opacity: 0.75; } 40% { opacity: 0.45; } 63% { opacity: 0.95; } 80% { opacity: 0.55; } }
    /* (made by tools/hall/titleout.py: */
    /* :made by tools/hall/titleout.py) */
    .title-wrap { position: relative; margin-bottom: 18px; }
    .title-small { font: 800 clamp(10.5px, 2.9vw, 13px) var(--fb); color: #eef3ff; letter-spacing: 0.15em; text-transform: uppercase; text-shadow: 0 1px 2px rgba(4,8,26,0.9), 0 0 14px rgba(4,8,26,0.7); }
    /* gold leaf (a picture of some) in the letters, with their thickness and their shadow behind them */
    .title-big { margin: 4px 0 0; font: 700 clamp(46px, 15.6vw, 104px)/0.98 'Nans', var(--fh); letter-spacing: 0; white-space: nowrap; }
    .foil { position: relative; z-index: 0; display: inline-block; padding: 0.02em 0.06em 0.10em; color: transparent; -webkit-background-clip: text; background-clip: text; background-image: linear-gradient(180deg, rgba(255,250,224,0.80) 12%, rgba(255,240,190,0.30) 42%, rgba(120,62,0,0.10) 58%, rgba(110,52,0,0.42) 92%), url(./assets/title/leaf.webp); background-color: #e8b14a; background-size: 100% 100%, 5.6em auto; }
    .foil::before { content: attr(data-t); position: absolute; z-index: -1; inset: 0; padding: inherit; color: #8a5510; text-shadow: 0 -0.012em 0 #fff2c4, 0.010em 0 0 #c98a26, -0.010em 0 0 #ffe7a6, 0 0.014em 0 #a86c18, 0 0.028em 0 #8a5510, 0 0.042em 0 #6e400a, 0 0.056em 0 #532e06, 0 0.10em 0.06em rgba(4,6,20,0.65), 0 0.16em 0.30em rgba(4,6,20,0.60); }
    /* a red satin ribbon with gold edges */
    .ribbon { position: relative; z-index: 0; display: inline-block; margin: 0.30em auto 0; padding: 0.24em 1.0em 0.34em; font: 700 0.50em/1 'Nans', var(--fh); letter-spacing: 0.02em; color: #ffe9b8; text-shadow: 0 -0.02em 0 #fff8e2, 0 0.03em 0 #b67a1e, 0 0.06em 0.02em #5a0610, 0 0.10em 0.16em rgba(40,0,6,0.8); }
    .ribbon::before { content: ''; position: absolute; z-index: -1; left: 50%; top: 50%; width: 8.1em; height: 2.43em; transform: translate(-50%, -46.5%); background: url(./assets/title/ribbon.webp) 50% 50% / 100% 100% no-repeat; filter: drop-shadow(0 0.14em 0.16em rgba(4,6,20,0.55)); }
    .title-sub { margin-top: 0.9em; font: 900 12px var(--fb); letter-spacing: 0.5em; color: #ffe2a0; text-indent: 0.5em; text-shadow: 0 1px 2px rgba(4,8,26,0.95), 0 0 12px rgba(4,8,26,0.8); }
    .title-sub::before, .title-sub::after { content: '✦'; margin: 0 10px; color: #ffe7a8; letter-spacing: 0; }
''')
r("    .title-ver { margin-top: 14px; color: rgba(232,240,255,0.45); font: 700 12px var(--fb); letter-spacing: 0.08em; }", '''    #sc-title { justify-content: space-between; }
    #sc-title .panel.card { background: none; border: 0; border-radius: 0; box-shadow: none; padding: 20px 10px 0; -webkit-backdrop-filter: none; backdrop-filter: none; }
    .title-ver { margin-top: 10px; color: rgba(236,242,255,0.72); font: 700 12px var(--fb); letter-spacing: 0.08em; text-shadow: 0 1px 2px rgba(4,8,26,0.9); }''')
# ---- short phones on their side, computers
span("    /* a short phone on its side: the scene and the logo on the left, PLAY on the right */", "    /* buttons: a soft 3D pill", '''    /* wider than it's high (a computer, a tablet or a phone on its side): the lettering and PLAY on the left, Nan's on the right */
    @media (min-aspect-ratio: 1/1) {
      #scene .pic { left: calc((100vw - var(--w)) * 0.80); top: calc((100vh - var(--h)) * 0.62); transform-origin: 70% 60%; }
      #scene::after { background: linear-gradient(90deg, rgba(7,13,38,0.74) 0%, rgba(7,13,38,0.58) 24%, rgba(7,13,38,0.16) 44%, rgba(7,13,38,0) 56%), linear-gradient(180deg, rgba(7,13,38,0.30) 0%, rgba(7,13,38,0) 22%, rgba(7,13,38,0) 78%, rgba(7,13,38,0.30) 100%); }
      #sc-title { --col: clamp(300px, 38vw, 620px); width: 100%; margin: 0; justify-content: center; align-items: flex-start; padding-left: calc(env(safe-area-inset-left) + clamp(18px, 4.6vw, 110px)); }
      #sc-title > * { width: var(--col); max-width: var(--col); box-sizing: border-box; margin-left: 0; margin-right: 0; }
      .title-big { font-size: min(calc(var(--col) * 0.168), 17vh); } .title-small { font-size: clamp(10px, calc(var(--col) * 0.0235), 14px); }
      #sc-title .panel.card { padding: 14px calc(var(--col) * 0.07) 0; }
    }
    @media (min-aspect-ratio: 1/1) and (max-height: 540px) { #sc-title { padding-top: calc(env(safe-area-inset-top) + 46px); padding-bottom: calc(env(safe-area-inset-bottom) + 8px); } #sc-title .title-sub, #sc-title .tag { display: none; } #sc-title .title-wrap { margin-bottom: 6px; } #sc-title .title-ver { margin-top: 6px; } }
    @media (prefers-reduced-motion: reduce) { #scene .pic, #scene .pic i { animation: none; } }

''')
# ---- the signs and the cog
r("    #btn-play .gift { display: inline-block; animation:", '''    /* on the title they're enamel signs with a gold edge and snow along the top (drawn in Blender; the plain colour's there until they've come down) */
    #sc-title .big { overflow: visible; min-height: 54px; border: 1px solid transparent; border-radius: 16px; background: linear-gradient(180deg, #a5120f, #7d0505) padding-box; color: #fff3d6; box-shadow: 0 10px 22px rgba(4,6,20,0.55), 0 3px 6px rgba(4,6,20,0.45); text-shadow: 0 -1px 0 #fffdf4, 0 1px 0 #c79a52, 0 2px 1px rgba(40,0,0,0.85), 0 4px 7px rgba(30,0,0,0.6);
      border-image: var(--sign, url(./assets/title/sign_red.webp)) 129 132 99 132 fill / 43px 44px 33px 44px / 17px 10px 7px 10px; }
    #sc-title .big:not(#btn-play) { --sign: url(./assets/title/sign_blue.webp); width: 100%; margin-top: 24px; background-image: linear-gradient(180deg, #14305f, #0a1c40); border-image-width: 32px 33px 25px 33px; border-image-outset: 13px 7.5px 5px 7.5px; } #sc-title .big.green#title-vr { --sign: url(./assets/title/sign_green.webp); margin: 0 0 26px; background-image: linear-gradient(180deg, #0a5c30, #053a1c); }
    #sc-title .big::after { overflow: hidden; content: none; }
    #sc-title .big:active { transform: translateY(2px) scale(0.975); box-shadow: 0 4px 9px rgba(4,6,20,0.6); }
    #sc-title #btn-play { min-height: 76px; font-size: 34px; } #sc-title #title-vr:not([hidden]) + #btn-play { min-height: 58px; font-size: 21px; }
    #sc-title .tag { color: #f1f5ff; margin-top: 16px; text-wrap: balance; text-shadow: 0 1px 2px rgba(4,8,26,0.95), 0 0 12px rgba(4,8,26,0.85); }
    #btn-play .gift { width: 1.42em; height: 1.42em; margin: -0.3em 0.05em -0.2em 0; font-size: 1em; color: transparent; overflow: hidden; text-indent: -9em; text-shadow: none; background: url(./assets/title/gift.webp) 50% 50% / contain no-repeat; }
    #btn-play .gift { display: inline-block; animation:''')
span("    #cog { position: fixed; top: calc(env(safe-area-inset-top) + 42px);", "    @media (hover: hover) { #cog:hover", '''    #cog { position: fixed; top: calc(env(safe-area-inset-top) + 48px); right: calc(env(safe-area-inset-right) + 12px); z-index: 55; width: 50px; height: 50px; border-radius: 50%; border: 0; padding: 0; background: #14305f url(./assets/title/cog.webp) 50% 50% / 62.5px 62.5px no-repeat; color: transparent; font-size: 0;
      box-shadow: 0 8px 18px rgba(4,6,20,0.55), 0 2px 4px rgba(4,6,20,0.5); transition: transform 0.5s cubic-bezier(.2,1.4,.4,1); }
''')
# ---- the picture itself
span('        <div class="hero" aria-hidden="true">', '        <div class="title-small">', '')
r('<span class="foil">Christmas Day</span>','<span class="foil" data-t="Christmas Day">Christmas Day</span>')
r('    <div class="lights"><i></i></div>', '''    <div id="scene" aria-hidden="true"><div class="pic">
      <picture><source media="(min-aspect-ratio: 1/1)" type="image/avif" srcset="./assets/title/wide.avif"><source media="(min-aspect-ratio: 1/1)" srcset="./assets/title/wide.webp"><source type="image/avif" srcset="./assets/title/tall.avif"><img src="./assets/title/tall.webp" alt="" decoding="async" draggable="false"></picture>
      <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><i class="l5"></i></div></div>
    <div class="lights"><i></i></div>''')
r('  <!-- scripts -->', '''  <link rel="preload" as="image" type="image/avif" media="(min-aspect-ratio: 1/1)" href="./assets/title/wide.avif"><link rel="preload" as="image" type="image/avif" media="not all and (min-aspect-ratio: 1/1)" href="./assets/title/tall.avif">
  <link rel="preload" as="image" href="./assets/title/sign_red.webp"><link rel="preload" as="image" href="./assets/title/leaf.webp"><link rel="preload" as="image" href="./assets/title/ribbon.webp">
  <!-- scripts -->''')
open(p,'w').write(t)
