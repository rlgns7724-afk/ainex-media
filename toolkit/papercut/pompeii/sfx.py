exec(open('/home/claude/ainex-media/toolkit/tools/audio_base.py').read().split('def mx(')[0])
def mx(*a):
    n=max(len(v) for v in a); o=np.zeros(n)
    for v in a: o[:len(v)]+=v
    return o
def amb(d,f=500): n=int(d*SR); return lp(rng.standard_normal(n),f)*env(n,.3,.6)
put(mx(thump(.7,70,30),.5*whoosh(.5,False)),0.0,-13)
put(amb(2.4,250),0.1,-24)
for t in (2.42,5.70,10.20,13.21,16.76,20.23,23.09,28.77,33.08): put(whoosh(.4,True),t-0.15,-20)
put(mx(thump(.6,60,30),amb(1.5,200)),2.5,-14)
put(amb(4.0,1800),5.8,-30)
put(mx(pop(),.5*ping(1100,.25,12)),8.2,-19)
put(mx(thump(.5,110,40),.5*amb(.6,900)),10.7,-14)
put(amb(2.2,600),13.3,-28)
put(mx(thump(.6,120,40),.6*whoosh(.4,False)),15.53,-10)
put(mx(thump(.5,130,45),pop()),18.85,-14)
put(mx(amb(2.8,180),.6*whoosh(.8,False)),20.3,-18)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),26.8,-21)
put(mx(pop(),.4*ping(880,.2,15)),30.1,-20)
put(mx(thump(.6,110,38),.5*whoosh(.5,True)),31.5,-12)
put(amb(4.0,400),33.2,-28)
import wave
y=np.clip(out,-1,1); w=wave.open('out/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('sfx ok')
