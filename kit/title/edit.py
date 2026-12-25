import re
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/title/'
f=R+'tools/hall/ribbon.py'; t=open(f).read(); a="smooth(0.06, 0.50, -nx - 0.10 * ny) * 0.60"; assert a in t; open(f,'w').write(t.replace(a,"smooth(0.0, 0.72, -nx - 0.10 * ny) * 0.56"))
f=R+'tools/hall/titleout.py'; t=open(f).read()
a="save(png('ribbon').resize((760, 228), Image.LANCZOS), 'ribbon', 86); "; assert a in t; t=t.replace(a,"os.system(f'{sys.executable} {ROOT}/tools/hall/ribbon.py {O}/ribbon.webp'); ")
a="p.save(f'{O}/{sh}.avif', quality=Q, speed=3, subsampling='4:4:4'); p.save(f'{O}/{sh}.webp', quality=min(90, Q), method=6);"; assert a in t
t=t.replace(a,"p.save(f'{O}/{sh}.avif', quality=80, speed=3, subsampling='4:2:0'); n = 900 if sh == 'tall' else 1600; p.resize((n, round(h * n / w)), Image.LANCZOS).save(f'{O}/{sh}_s.avif', quality=80, speed=3, subsampling='4:2:0'); p.save(f'{O}/{sh}.webp', quality=min(90, Q), method=6);"); open(f,'w').write(t)
f=R+'index.html'; t=open(f).read()
def sub(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:90]); t=t.replace(a,b)
sub('<link rel="preload" as="image" type="image/avif" media="(min-aspect-ratio: 1/1)" href="./assets/title/wide.avif"><link rel="preload" as="image" type="image/avif" media="not all and (min-aspect-ratio: 1/1)" href="./assets/title/tall.avif">',
 '<link rel="preload" as="image" fetchpriority="high" type="image/avif" media="(min-aspect-ratio: 1/1)" imagesrcset="./assets/title/wide_s.avif 1600w, ./assets/title/wide.avif 2560w" imagesizes="max(100vw, 170vh)"><link rel="preload" as="image" fetchpriority="high" type="image/avif" media="not all and (min-aspect-ratio: 1/1)" imagesrcset="./assets/title/tall_s.avif 900w, ./assets/title/tall.avif 1290w" imagesizes="max(100vw, 46vh)">')
sub('srcset="./assets/title/wide.avif"','srcset="./assets/title/wide_s.avif 1600w, ./assets/title/wide.avif 2560w" sizes="max(100vw, 170vh)"')
sub('srcset="./assets/title/tall.avif"','srcset="./assets/title/tall_s.avif 900w, ./assets/title/tall.avif 1290w" sizes="max(100vw, 46vh)"')
# the picking screens: Nan's stays behind them, dim and still
sub('#menu:has(#sc-title[hidden]) #scene { opacity: 0; visibility: hidden; }','#menu:has(#sc-title[hidden]) #scene { opacity: 0.34; } body.in-vr #scene { display: none; }')
sub('#menu:has(#sc-title:not([hidden]))::after { content: none; }','#menu::after { content: none !important; }')
sub('.scr.out-f { animation: scrOutF 0.17s ease-in both; } .scr.out-b { animation: scrOutB 0.17s ease-in both; }','.scr.out-f { animation: scrOutF 0.08s ease-in both; } .scr.out-b { animation: scrOutB 0.08s ease-in both; }')
sub('.scr.in-f { animation: scrInF 0.42s cubic-bezier(.2,.9,.25,1) backwards; } .scr.in-b { animation: scrInB 0.42s cubic-bezier(.2,.9,.25,1) backwards; }','.scr.in-f { animation: scrInF 0.3s cubic-bezier(.2,.9,.25,1) backwards; } .scr.in-b { animation: scrInB 0.3s cubic-bezier(.2,.9,.25,1) backwards; }')
sub('animation-delay: calc(90ms + var(--i, 0) * 45ms);','animation-delay: calc(20ms + var(--i, 0) * 22ms);')
a='    @media (max-width: 400px) and (max-height: 800px) { #where-list .bc i, #what-list .bc i {'; assert t.count(a)==1
i=t.index(a); j=t.index('\n',i)
new='''
    /* ---------------- the picking screens, to go with the title: NEXT and LET'S GO are the same enamel signs as PLAY, and everything there is to pick fits over them */
    .nav.sticky .big:not(.back) { overflow: visible; border: 1px solid transparent; border-radius: 16px; background: linear-gradient(180deg, #a5120f, #7d0505) padding-box; color: #fff3d6; font-size: 23px; letter-spacing: 0.03em; box-shadow: 0 10px 22px rgba(4,6,20,0.55), 0 3px 6px rgba(4,6,20,0.45); text-shadow: 0 1px 0 #c79a52, 0 2px 1px rgba(40,0,0,0.85), 0 4px 7px rgba(30,0,0,0.6);
      border-image: var(--sign, url(./assets/title/sign_red.webp)) 129 132 99 132 fill / 32px 33px 25px 33px / 13px 7.5px 5px 7.5px; }
    .nav.sticky .big.green { --sign: url(./assets/title/sign_green.webp); background-image: linear-gradient(180deg, #0a5c30, #053a1c); } .nav.sticky .big:not(.back)::after { content: none; } .nav.sticky .big:not(.back):active { transform: translateY(2px) scale(0.975); box-shadow: 0 4px 9px rgba(4,6,20,0.6); }
    .nav.sticky .big.back { border-radius: 16px; background: rgba(13,24,58,0.86); -webkit-backdrop-filter: none; backdrop-filter: none; } .nav.sticky { gap: 20px; } .sub { color: #cfdcf6; } .pc, .bc, #who-hero { background-color: rgba(10,19,48,0.62); }
    #where-list .bc i, #what-list .bc i { display: -webkit-box; -webkit-line-clamp: 9; -webkit-box-orient: vertical; overflow: hidden; }
    @media (max-aspect-ratio: 1/1) and (max-width: 480px) { .nav.sticky .big { max-width: none; } #who-next { flex: 1 1 100%; margin: 0 22px; } .who-body { gap: 10px; } }
    @media (max-aspect-ratio: 1/1) and (max-width: 480px) and (max-height: 900px) { #where-list .bc i { -webkit-line-clamp: 4; } }
    @media (max-aspect-ratio: 1/1) and (max-width: 480px) and (max-height: 780px) { #where-list .bc i { -webkit-line-clamp: 2; } #where-list .bc .art { height: 104px; } #what-list .bc i { -webkit-line-clamp: 3; } .bcards { gap: 10px; }
      #what-list .bc { grid-template-columns: 88px 1fr; } #what-list .bc .art { min-height: 98px; } #what-list .bc .txt { padding: 9px 12px; } #what-list .bc u { font-size: 10.5px; letter-spacing: 0.03em; } .scr.top .sub { margin-bottom: 10px; } }
    @media (orientation: landscape) and (max-height: 540px) { .lights { height: 32px; } .scr.top { padding-top: 38px; } #sc-title { padding-top: 34px !important; } #who-blurb { display: none; } .stepper { margin-bottom: 4px; } .nav.sticky { padding-top: 18px; padding-bottom: calc(env(safe-area-inset-bottom) + 8px); }
      #where-list .bc .art { height: clamp(48px, 24vh, 100px); } #what-list .bc .art { height: clamp(40px, 17vh, 78px); } #where-list .bc i { -webkit-line-clamp: 2; } #what-list .bc i { -webkit-line-clamp: 3; } #what-list .bc u { font-size: 10px; letter-spacing: 0.02em; white-space: nowrap; } .bc .txt { padding: 8px 12px 9px; } }
    @media (orientation: landscape) and (max-height: 540px) and (max-width: 720px) { #who-hero { display: none; } .who-body { display: block; } #what-list .bc u { white-space: normal; } }      /* (a small phone on its side: just the nine cards, the picked one's ringed) */
    @media (orientation: landscape) and (max-height: 380px) { #where-list .bc i { display: -webkit-box; } }
    @media (min-width: 900px) and (min-height: 541px) { .nav.sticky { background: none; padding-bottom: calc(env(safe-area-inset-bottom) + 3.5vh); } .scr.top { padding-top: calc(env(safe-area-inset-top) + 48px + 4vh); } .pc.sel { padding-right: 12px; } .pc.sel::after { top: 5px; margin-top: 0; right: 5px; width: 17px; height: 17px; font-size: 10px; line-height: 17px; } .bcards { gap: 18px; } #where-list { max-width: 940px; } #where-list .bc .art { height: clamp(112px, 24vh, 250px); } #what-list .bc .art { height: clamp(112px, 20vh, 210px); } }'''
t=t[:j]+new+t[j:]
open(f,'w').write(t)
f=R+'js/xmas/menu.js'; t=open(f).read(); sub("swapT = setTimeout(swap, 170);","swapT = setTimeout(swap, 80);"); sub("(170ms)","(80ms: a tap's answered at once)"); open(f,'w').write(t)
