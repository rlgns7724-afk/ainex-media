import sys; sys.path.insert(0,'/home/claude/ainex-media/toolkit/tools')
exec(open('/home/claude/ainex-media/toolkit/tools/audio_base.py').read().split('def mx(')[0])
def mx(*a):
    n=max(len(v) for v in a); o=np.zeros(n)
    for v in a: o[:len(v)]+=v
    return o
def paper(d=.25):
    n=int(d*SR); x=bp(rng.standard_normal(n),1200,6000); return x*np.sin(np.linspace(0,np.pi,n))**2
def fizz(d):
    n=int(d*SR); y=np.zeros(n)
    for k in rng.integers(0,n-800,int(d*260)): y[k:k+800]+=hp(rng.standard_normal(800),3000)*np.exp(-np.arange(800)/120)
    return y*env(n,.05,d*.5)
put(paper(.3),0.0,-14); put(pop(),0.95,-20)
for t in (6.31,12.80,24.23,30.88,34.83): put(paper(.28),t-0.05,-18)
put(mx(pop(),.5*ping(900,.2,20)),2.75,-19)
put(tick(),4.4,-22); put(tick(),7.3,-22); put(tick(),9.9,-22)
put(mx(thump(.5,120,45),.5*whoosh(.35,False)),14.45,-14)
put(mx(thump(.5,120,45),.5*whoosh(.35,False)),15.88,-9)
put(paper(.3),17.07,-15); put(thump(.4,90,40),17.6,-16)
put(whoosh(.6,True),19.2,-22); put(tick(),19.9,-22); put(mx(pop(),.5*ping(1100,.2,20)),21.9,-20)
put(lp(rng.standard_normal(int(2.2*SR)),300)*env(int(2.2*SR),.3,.8),25.0,-24)
for t in (28.55,29.2): put(thump(.25,140,50),t,-18)
put(mx(pop(),.4*whoosh(.3,False)),32.75,-20)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),33.7,-20)
import wave
y=np.clip(out,-1,1); w=wave.open('out/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('sfx ok')
