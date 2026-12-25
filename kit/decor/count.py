import sys,re; sys.argv=['club.py','/tmp','x']; sys.path.insert(0,'.')
src=open('club.py').read(); head,main=src.split("if __name__ == '__main__':"); exec(compile(head,'club.py','exec'),globals())
import types
tot={}
stack=[]
def wrap(n):
    f=globals()[n]
    def g(*a,**k):
        s=sum(len(b['t']) for b in D.B); stack.append(0); r=f(*a,**k); d=sum(len(b['t']) for b in D.B)-s; inner=stack.pop(); t=tot.setdefault(n,[0,0]); t[0]+=1; t[1]+=d-inner
        if stack: stack[-1]+=d
        return r
    globals()[n]=g
for n in 'pie plate leafy holly cake snowman log trifle sarnies rolls hedgehog turkey punch pudding satsumas crackers bottle tied buffet bear hamper drum raffle puff nutcracker sack chair easel folk beast nativity bunches lantern hanging ceiling banner ropes wreaths poinsettia centres stockings cards tinsels'.split(): wrap(n)
buffet(12.79,-6.85); raffle(12.80,-3.85); chair(12.66,6.55); easel(12.80,8.35,NX+.1); nativity(12.35,-9.66,1.22); hanging(); ceiling(); banner(); ropes(); wreaths(); centres(); stockings(); cards(); tinsels(); bunches(13.25,2.3,1.8,.12); bunches(7.6,2.2,5.85,.05)
for k,v in sorted(tot.items(),key=lambda q:-q[1][1]): print(k,*v)
