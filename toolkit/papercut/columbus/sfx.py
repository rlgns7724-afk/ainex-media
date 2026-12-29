exec(open('/home/claude/ainex-media/toolkit/tools/audio_base.py').read().split('def mx(')[0])
def mx(*a):
    n=max(len(v) for v in a); o=np.zeros(n)
    for v in a: o[:len(v)]+=v
    return o
def amb(d,f=500): n=int(d*SR); return lp(rng.standard_normal(n),f)*env(n,.3,.6)
put(mx(thump(.6,90,35),.5*whoosh(.5,False)),0.0,-14)
put(amb(3.0,350),0.2,-26)
for t in (3.15,6.55,12.45,14.85,19.15,24.9,27.95,32.05,36.0): put(whoosh(.4,True),t-0.15,-20)
put(mx(pop(),.5*ping(1320,.3,12)),5.4,-18)
put(whoosh(.6,False),9.6,-21)
put(mx(thump(.5,120,40),pop()),16.85,-14)
put(mx(thump(.6,120,40),.6*whoosh(.4,False)),17.95,-10)
put(mx(pop(),.4*ping(880,.2,15)),21.45,-20)
put(mx(thump(.4,150,50),pop()),22.85,-15)
put(amb(2.0,300),22.9,-26)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),25.6,-21)
put(mx(thump(.5,100,40),.4*whoosh(.3,False)),28.05,-15)
put(mx(pop(),.5*ping(1100,.2,20)),29.7,-20)
put(mx(thump(.6,110,38),.5*whoosh(.5,True)),34.95,-12)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),35.1,-20)
put(amb(4.5,400),36.1,-28)
import wave
y=np.clip(out,-1,1); w=wave.open('out/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('sfx ok')
