import subprocess, numpy as np, sys, glob, os
for f in sorted(glob.glob(sys.argv[1] + '/*.mp3')):
    a = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
    w = 800; e = np.array([np.sqrt((a[i:i+w]**2).mean()) for i in range(0,len(a)-w,w)]); m = e.max()
    print(os.path.basename(f), 'peak %.2f' % abs(a).max(), ''.join(' .:-=+*#%@'[min(9,int(x/m*9.99))] for x in e), '| 50 ms each')
