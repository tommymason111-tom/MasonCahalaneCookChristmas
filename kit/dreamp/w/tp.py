def tpose(rig,V):
    turn={}
    for s,sg in (('L',1),('R',-1)):
        a,_=rig.ends(V,'upperarm01.'+s); e,_=rig.ends(V,'lowerarm01.'+s); w,_=rig.ends(V,'wrist.'+s); f,_=rig.ends(V,'finger3-1.'+s)
        C=mh.rot([0,0,sg],math.radians(9)); turn['clavicle.'+s]=C
        ax=np.array([sg,0,0.]); R1=mh.between(C@(e-a),ax); turn['upperarm01.'+s]=C.T@R1@C
        A=R1@C; R2=mh.between(A@(w-e),ax); turn['lowerarm01.'+s]=A.T@R2@A; A=R2@A; R3=mh.between(A@(f-w),ax); turn['wrist.'+s]=A.T@R3@A
    return turn
