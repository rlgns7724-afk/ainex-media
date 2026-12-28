exec(open('/home/claude/ainex-media/toolkit/tools/audio_base.py').read().split('def mx(')[0])
def mx(*a):
    n=max(len(v) for v in a); o=np.zeros(n)
    for v in a: o[:len(v)]+=v
    return o
def flame(d):
    n=int(d*SR); return lp(rng.standard_normal(n),500)*env(n,.3,.6)
put(mx(thump(.6,90,35),.5*whoosh(.5,False)),0.0,-14)
put(flame(2.4),0.1,-26)
for t in (2.47,7.27,11.07,20.12,25.73,31.71,36.14): put(whoosh(.4,True),t-0.15,-20)
put(mx(pop(),.5*ping(700,.2,20)),4.9,-20)
put(thump(.5,70,30),7.35,-15)
put(mx(thump(.6,120,40),.6*whoosh(.4,False)),9.95,-10)
put(tick(),11.6,-22); put(tick(),12.0,-22)
put(lp(rng.standard_normal(int(1.5*SR)),1200)*env(int(1.5*SR),.1,.3),17.3,-24)
put(mx(pop(),.5*ping(1100,.2,20)),20.4,-19); put(pop(),21.3,-20)
put(mx(thump(.4,140,60),.5*ping(1320,.3,10)),22.8,-17)
for k in range(8): put(tick(),25.9+k*0.35,-25)
put(mx(pop(),.4*whoosh(.3,False)),28.1,-20)
put(mx(thump(.6,110,38),.5*whoosh(.5,True)),33.68,-13)
put(mx(ping(1319,.5,6),.6*ping(1760,.5,6)),34.55,-19)
put(flame(3.5),36.3,-28)
import wave
y=np.clip(out,-1,1); w=wave.open('out/sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close(); print('sfx ok')
