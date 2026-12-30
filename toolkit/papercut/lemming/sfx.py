exec(open('/home/claude/ainex-media/toolkit/tools/audio_base.py').read().split('def mx(')[0])
def mx(*a):
    n=max(len(v) for v in a); o=np.zeros(n)
    for v in a: o[:len(v)]+=v
    return o
def amb(d,f=500): n=int(d*SR); return lp(rng.standard_normal(n),f)*env(n,.3,.6)
put(mx(thump(.7,70,30),.5*whoosh(.5,False)),0.0,-13)
put(amb(2.5,700),0.1,-26)
for t in (2.53,5.86,8.83,14.34,17.08,19.81,22.65,24.93,28.22,34.26): put(whoosh(.4,True),t-0.15,-20)
put(mx(pop(),.4*ping(880,.2,15)),2.9,-20)
put(amb(2.8,1400),5.9,-25)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),9.0,-20)
put(mx(thump(.6,120,40),.6*whoosh(.4,False)),11.15,-10)
put(mx(thump(.5,130,45),pop()),12.85,-14)
put(mx(pop(),.4*ping(880,.2,15)),15.2,-20)
put(mx(thump(.6,60,30),amb(1.5,900)),19.9,-15)
put(mx(pop(),.5*ping(1100,.25,12)),23.3,-19)
put(mx(thump(.5,110,40),pop()),26.6,-14)
put(mx(thump(.6,110,38),.5*whoosh(.5,True)),33.1,-12)
put(amb(4.0,600),34.3,-28)
import wave
y=np.clip(out,-1,1); w=wave.open('out/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('sfx ok')
