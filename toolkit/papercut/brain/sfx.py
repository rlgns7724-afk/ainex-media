exec(open('/home/claude/ainex-media/toolkit/tools/audio_base.py').read().split('def mx(')[0])
def mx(*a):
    n=max(len(v) for v in a); o=np.zeros(n)
    for v in a: o[:len(v)]+=v
    return o
def amb(d,f=500): n=int(d*SR); return lp(rng.standard_normal(n),f)*env(n,.3,.6)
put(mx(thump(.7,70,30),.5*whoosh(.5,False)),0.0,-13)
put(amb(1.9,700),0.1,-27)
for t in (1.89,4.62,7.48,10.2,14.94,17.74,21.35,24.2,26.33,30.8,34.19): put(whoosh(.4,True),t-0.15,-20)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),2.4,-21)
put(mx(pop(),.4*ping(880,.2,15)),5.0,-20)
put(mx(thump(.4,140,50),pop()),8.0,-17)
put(mx(pop(),.4*ping(660,.2,15)),10.5,-20)
put(mx(thump(.5,110,40),pop()),12.1,-14)
put(mx(thump(.6,120,40),.6*whoosh(.4,False)),13.83,-10)
put(mx(pop(),.5*ping(1100,.25,12)),15.8,-19)
put(mx(ping(1568,.4,8),.5*ping(2093,.4,8)),18.5,-22)
put(mx(pop(),.4*ping(880,.2,15)),22.0,-21)
put(amb(2.0,900),24.2,-27)
put(mx(pop(),.5*ping(990,.25,12)),28.4,-19)
put(mx(thump(.6,110,38),.5*whoosh(.5,True)),32.1,-12)
put(amb(4.0,600),34.3,-28)
import wave
y=np.clip(out,-1,1); w=wave.open('out/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('sfx ok')
