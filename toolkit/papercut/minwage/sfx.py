import sys; sys.path.insert(0,'/home/claude/ainex-media/toolkit/tools')
exec(open('/home/claude/ainex-media/toolkit/tools/audio_base.py').read().split('def mx(')[0])
def mx(*a):
    n=max(len(v) for v in a); o=np.zeros(n)
    for v in a: o[:len(v)]+=v
    return o
def paper(d=.25):  # paper slide: filtered noise swell
    n=int(d*SR); x=bp(rng.standard_normal(n),1200,6000); return x*np.sin(np.linspace(0,np.pi,n))**2
put(paper(.3),0.0,-14); put(pop(),1.4,-20)                      # card in, counter
for t in (7.56,26.20,30.91,39.16): put(paper(.28),t-0.05,-18)   # card content swaps
put(mx(thump(.5,120,45),.5*whoosh(.35,False)),14.40,-9)          # twist hard cut
put(paper(.3),15.93,-15)
for t in (2.3,9.0,19.5,23.5,33.4): put(tick(),t,-22)            # number lands
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),40.9,-20)              # '액은 오릅니다'
import wave
y=np.clip(out,-1,1); w=wave.open('sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('sfx ok')
