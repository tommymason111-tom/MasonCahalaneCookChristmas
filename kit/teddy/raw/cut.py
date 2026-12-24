import subprocess,numpy as np,os
P={'bark1':('bark_0',0,.40,.9),'bark2':('barks_0',.20,.62,.9),'bark3':('barks_2',.96,1.36,.9),'barks':('barks_2',0,1.36,.9),'barks2':('bark_2',.04,.72,.9),'growl1':('growl_3',0,1.55,.8),'growl2':('growl_0',0,1.55,.8),'whine':('whine_0',.05,1.1,.7),'yip':('yip_1',0,.52,.85),'pant':('pant_0',.05,2.12,.5),'sniff':('sniff_1',.08,1.2,.45)}
O='../sounds/'
for n,(f,a,b,pk) in P.items():
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f+'.mp3','-ac','1','-ar','32000','-f','f32le','-'],capture_output=True).stdout,np.float32)[int(a*32000):int(b*32000)].copy(); x/=np.abs(x).max(); x*=pk; i,o=(90,1100); x[:i]*=np.linspace(0,1,i); x[-o:]*=np.linspace(1,0,o)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','32000','-ac','1','-i','-','-map_metadata','-1','-b:a','64k',O+n+'.mp3'],input=x.astype(np.float32).tobytes(),check=True); print(n,round(len(x)/32000,2),'s',os.path.getsize(O+n+'.mp3'))
