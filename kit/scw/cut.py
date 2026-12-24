import sys; sys.path.append(sys.argv[1]+'/scw/py')
import cv2, numpy as np
S=sys.argv[1]; R=S+'/t/xpark/assets/photos/'
# rough outlines by eye (photo pixels), tidied up by grabcut
O={'max':[(45,440),(60,350),(110,270),(170,180),(250,120),(335,110),(350,85),(420,70),(480,95),(530,160),(545,215),(600,300),(615,420),(605,470),(575,490),(570,600),(545,680),(500,765),(440,765),(380,700),(300,690),(260,755),(180,765),(145,735),(150,640),(135,545),(90,520),(60,480)],
   'archie':[(55,270),(65,220),(95,180),(150,150),(200,90),(250,65),(310,85),(370,85),(430,150),(480,240),(515,350),(560,420),(610,520),(618,680),(625,780),(590,879),(110,879),(100,740),(85,600),(90,500),(130,440),(90,390),(90,350),(60,300)]}
out=[]
for n,P in O.items():
    im=cv2.imread(R+n+'.jpg'); h,w=im.shape[:2]; m=np.full((h,w),cv2.GC_BGD,np.uint8); p=np.array(P,np.int32)
    a=np.zeros((h,w),np.uint8); cv2.fillPoly(a,[p],1); k=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
    m[cv2.dilate(a,k(14))>0]=cv2.GC_PR_BGD; m[a>0]=cv2.GC_PR_FGD; m[cv2.erode(a,k(26))>0]=cv2.GC_FGD
    if n=='archie': m[840:, 130:600]=cv2.GC_FGD
    cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),8,cv2.GC_INIT_WITH_MASK)
    f=((m==1)|(m==3)).astype(np.uint8); c,l,s,_=cv2.connectedComponentsWithStats(f); f=(l==1+np.argmax(s[1:,4])).astype(np.uint8); f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,k(7)); f=cv2.morphologyEx(f,cv2.MORPH_OPEN,k(4))
    cv2.imwrite(f'{S}/scw/{n}_m.png',f*255); v=im.copy(); v[f==0]=(v[f==0]*0.25+np.array([160,60,160])*0.6).astype(np.uint8); out.append(v)
cv2.imwrite(S+'/scw/v.png',np.hstack(out))
