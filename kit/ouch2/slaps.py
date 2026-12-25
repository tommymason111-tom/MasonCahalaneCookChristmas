from lib import *
a = load(R+'/raw/slap_a.mp3'); e = rms(a, 44); 
# onsets: the loudest thousandth of a second rising out of quiet
on=[]; i=0
while i < len(e):
    if e[i] > e.max()*0.08: j = i+int(np.argmax(e[i:i+30])); on.append((i,j)); i += 300
    else: i += 1
items=[]
for i,j in on:
    s=max(0,i*44-220); b=a[s:s+int(.4*SR)]; pk=np.abs(b).max(); E=rms(b,44); E/=E.max(); t10=next((k for k in range(int(np.argmax(E)),len(E)) if E[k:k+5].max()<.316),0); t30=next((k for k in range(int(np.argmax(E)),len(E)) if E[k:k+5].max()<.0316),0)
    F=np.abs(np.fft.rfft(b[:4096]*np.hanning(4096)))**2; f=np.fft.rfftfreq(4096,1/SR); c=(F*f).sum()/F.sum(); B=[10*np.log10(F[(f>=lo)&(f<hi)].sum()/F.sum()+1e-9) for lo,hi in ((60,250),(250,600),(600,1200),(1200,2500),(2500,5000),(5000,10000))]
    print(f'at {i*44/SR:.3f}  rise {j-i} ms  peak {pk:.2f}  -10dB after {t10} ms  -30dB after {t30} ms  middle {c:.0f} Hz  bands', *[f'{x:.0f}' for x in B]); items.append((f'{i*44/SR:.2f}',b/pk,SR))
picture(items, R+'/s2.png', h=170, fmax=16000)
