import subprocess,glob,numpy as np
from scipy.signal import stft
from PIL import Image,ImageDraw
F=sorted(glob.glob('*.mp3')); T=[]
for f in F:
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','22050','-f','f32le','-'],capture_output=True).stdout,np.float32); e=np.sqrt(np.convolve(a*a,np.ones(441)/441,'same')); pk=np.abs(a).max(); on=np.where(e>0.08*e.max())[0]
    q=e[::220]/e.max(); b=0; up=False
    for v in q:
        if not up and v>.45: b+=1; up=True
        elif up and v<.18: up=False
    f_,t_,Z=stft(a,22050,nperseg=512,noverlap=384); M=20*np.log10(np.abs(Z)+1e-6); M=np.clip((M-M.max()+70)/70,0,1)[::-1]; im=Image.fromarray((M*255).astype('uint8')).resize((300,150)); T.append((f,im)); c=(np.abs(Z)**2).sum(1); 
    print('%-12s peak %.2f  loud from %.2f to %.2f s  bursts %d  middle pitch %4d Hz  quiet floor %.4f'%(f,pk,on[0]/22050,on[-1]/22050,b,(f_*c).sum()/c.sum(),np.percentile(e,5)/e.max()))
W=Image.new('L',(300*6,170*4)); d=ImageDraw.Draw(W)
for i,(f,im) in enumerate(T): W.paste(im,((i%6)*300,(i//6)*170+18)); d.text(((i%6)*300+4,(i//6)*170+3),f,fill=255)
W.save('look.png')
