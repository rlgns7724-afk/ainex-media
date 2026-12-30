exec(open('/home/claude/ainex-media/toolkit/tools/audio_base.py').read().split('def mx(')[0])
def mx(*a):
    n=max(len(v) for v in a); o=np.zeros(n)
    for v in a: o[:len(v)]+=v
    return o
def amb(d,f=500): n=int(d*SR); return lp(rng.standard_normal(n),f)*env(n,.3,.6)
put(mx(thump(.7,70,30),.5*whoosh(.5,False)),0.0,-13)
put(amb(3.4,900),0.1,-26)
for t in (3.42,6.52,8.73,14.14,16.95,20.28,25.86,30.08,33.85,37.13): put(whoosh(.4,True),t-0.15,-20)
put(mx(thump(.6,60,30),amb(3.0,1200)),3.5,-15)
put(amb(2.2,1500),6.6,-26)
put(mx(pop(),.5*ping(1100,.25,12)),10.8,-19)
put(mx(thump(.6,120,40),.6*whoosh(.4,False)),13.11,-10)
put(mx(thump(.5,130,45),pop()),14.7,-14)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),17.0,-21)
put(mx(pop(),.4*ping(880,.2,15)),21.8,-20)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),23.6,-21)
put(mx(thump(.5,110,40),pop()),32.1,-14)
put(mx(thump(.6,110,38),.5*whoosh(.5,True)),35.3,-12)
put(amb(4.0,600),37.2,-28)
import wave
y=np.clip(out,-1,1); w=wave.open('out/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('sfx ok')
