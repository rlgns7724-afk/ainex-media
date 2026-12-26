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
put(paper(.3),0.0,-14); put(pop(),1.6,-20)
for t in (7.56,13.65,22.50,34.57,40.77,47.67): put(paper(.28),t-0.05,-18)
put(mx(thump(.5,120,45),.5*whoosh(.35,False)),24.83,-9)
put(paper(.3),25.95,-15)
for t in (3.9,14.1,16.7,18.7,20.4,28.9,49.96): put(tick(),t,-22)
put(fizz(2.6),31.4,-26)
put(mx(pop(),.5*ping(900,.2,20)),38.5,-18)
put(mx(whoosh(.6,True),fizz(1.4)),40.85,-17)
put(lp(rng.standard_normal(int(2.6*SR)),250)*env(int(2.6*SR),.3,.8),44.2,-22)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),50.0,-20)
import wave
y=np.clip(out,-1,1); w=wave.open('out/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('sfx ok')
