# 풀스크린 다층 장면 렌더러 (레밍 '뛰어든 게 아니라 떠밀렸다' 편) — cairo + fxkit + 승인 자막.
# 공용 그리기 함수는 columbus/fs.py에서 가져온다.
import importlib.util, math, sys, subprocess, numpy as np, cairo
sys.path.insert(0,'/home/claude/ainex-media/toolkit/papercut')
import fxkit
_sp=importlib.util.spec_from_file_location('cb','/home/claude/ainex-media/toolkit/papercut/columbus/fs.py'); cb=importlib.util.module_from_spec(_sp); _sp.loader.exec_module(cb)
for _n in ['c','mix','ease','S','blur_surf','ell','rrect','vgrad','glow','text','person','dust','rays','stamp','stars','pil2surf','top_label','load_nex','to_np','from_np','layer','paint_layer','cam_begin','PAD','waves',
           'NAVY','CREAM','SAGE','AMBER','RED','ORANGE','INK','GOLD','W','H','FPS']:
    globals()[_n]=getattr(cb,_n)
END=38.6; N=int(END*FPS)
FUR=(0xB0,0x7A,0x48); FUR2=(0x5A,0x3A,0x22); BELLY=(0xE8,0xD8,0xB8); SNOW=(0xEE,0xF2,0xF4); ICE=(0xB8,0xCC,0xD8); ROCK=(0x3A,0x40,0x48)
T_L2,T_L3,T_L4,T_BUT,T_FAKE,T_MAP,T_TURN,T_PUSH,T_RIVER,T_TV,T_REAL,T_TW,T_END=2.53,5.86,8.83,11.15,12.24,14.34,17.08,19.81,22.65,24.93,28.22,31.85,34.26
R=np.random.default_rng(5)
def lemming(x,cx,cy,s,t,col=FUR,k=1.0,run=True,flip=False,rot=0.0,sil=None):
    x.save(); x.translate(cx,cy); x.rotate(rot); x.scale(-s if flip else s,s)
    b=math.sin(t*22)*4 if run else 0
    fc=sil if sil else col
    x.set_source_rgba(*c(fc if sil else FUR2,k))
    for lx,ph in ((-28,0),(22,math.pi)):
        sw=math.sin(t*22+ph)*10 if run else 0; ell(x,lx+sw,34,12,9); x.fill()
    x.set_source_rgba(*c(fc,k)); ell(x,0,b,58,36); x.fill(); ell(x,48,b-10,30,26); x.fill()
    if not sil:
        x.set_source_rgba(*c(FUR2,k)); ell(x,-6,b-22,40,12); x.fill()
        x.set_source_rgba(*c(BELLY,k)); ell(x,6,b+18,40,14); x.fill()
        x.set_source_rgba(*c(INK,k)); x.arc(60,b-16,4.5,0,7); x.fill(); x.arc(78,b-4,3.5,0,7); x.fill()
        x.set_source_rgba(*c(FUR2,k)); ell(x,36,b-34,9,8); x.fill()
    x.restore()
def tundra_sky(x,top=(0x1A,0x2A,0x44),mid=(0x8A,0x6A,0x7A),bot=(0xF0,0xB0,0x70)):
    x.set_source(vgrad(0,1300,[(0,c(top)),(0.6,c(mid)),(1,c(bot))])); x.rectangle(-300,-300,W+600,H+600); x.fill()
def cliff(x,edge,top,col=ROCK,snow=True):
    x.set_source_rgba(*c(col)); x.move_to(-300,top); x.line_to(edge,top); x.line_to(edge+30,top+120); x.line_to(edge-10,top+300); x.line_to(edge+40,top+520); x.line_to(edge,H+300); x.line_to(-300,H+300); x.close_path(); x.fill()
    if snow: x.set_source_rgba(*c(SNOW,0.95)); x.move_to(-300,top-14); x.line_to(edge+6,top-14); x.line_to(edge+12,top+16); x.line_to(-300,top+20); x.close_path(); x.fill()
def mountains(x,by,col,s=1.0):
    x.set_source_rgba(*c(col)); x.move_to(-200,by)
    for i,(px,py) in enumerate(((0,-260),(180,-120),(360,-340),(560,-150),(760,-300),(960,-110),(1180,-280))): x.line_to(px,by+py*s)
    x.line_to(1300,by); x.close_path(); x.fill()
SNO=[(R.uniform(0,W),R.uniform(0,1),R.uniform(2,6),R.uniform(0,6)) for _ in range(80)]
def snowfall(x,t,k=1.0):
    for sx,sy,r,ph in SNO:
        y=((sy+t*0.06*(r/4))%1)*H; xx=sx+math.sin(t+ph)*30
        x.set_source_rgba(1,1,1,0.6*k); x.arc(xx,y,r,0,7); x.fill()
def splash(x,cx,cy,t,k=1.0):
    for i in range(7):
        f=((t*1.4+i/7)%1); a=-math.pi*(0.15+0.7*i/6)
        x.set_source_rgba(*c(CREAM,0.8*(1-f)*k)); x.arc(cx+math.cos(a)*90*f,cy+math.sin(a)*120*f+f*f*80,8,0,7); x.fill()
def bigX(x,cx,cy,r,k,col=RED,lw=30):
    x.set_source_rgba(*c(col,k)); x.set_line_width(lw); x.set_line_cap(cairo.LINE_CAP_ROUND)
    x.move_to(cx-r*k,cy-r*k); x.line_to(cx+r*k,cy+r*k); x.move_to(cx+r*k,cy-r*k); x.line_to(cx-r*k,cy+r*k); x.stroke()
def camera(x,cx,cy,s,t,col=(0x14,0x16,0x1A)):
    x.save(); x.translate(cx,cy); x.scale(s,s); x.set_source_rgba(*c(col))
    rrect(x,-110,-70,200,130,14); x.fill(); x.rectangle(90,-40,70,70); x.fill()
    for rx,ang in ((-60,t*3),(40,t*3+1)):
        x.arc(rx,-120,52,0,7); x.fill(); x.set_source_rgba(*c((0x60,0x60,0x66))); x.set_line_width(5)
        for j in range(3): a=ang+j*2.09; x.move_to(rx,-120); x.line_to(rx+math.cos(a)*44,-120+math.sin(a)*44); x.stroke()
        x.set_source_rgba(*c(col))
    x.set_line_width(12); x.move_to(0,60); x.line_to(-90,330); x.move_to(0,60); x.line_to(90,330); x.move_to(0,60); x.line_to(0,330); x.stroke()
    x.restore()
LAY={}; EMIS=None
def L_sky(x): tundra_sky(x)
def L_mtn(x): mountains(x,1150,(0x4A,0x52,0x6A),1.0); mountains(x,1240,(0x2A,0x32,0x44),0.6)
def build():
    global EMIS
    LAY['sky']=[(layer(L_sky,6),0.25),(layer(L_mtn,2),0.5)]
    s,x=S(int(W*PAD),int(H*PAD)); x.translate(W*(PAD-1)/2,H*(PAD-1)/2); x.set_source_rgba(1,0.8,0.5,1); x.arc(760,1000,110,0,7); x.fill(); EMIS=blur_surf(s,26)
FX={}
def lemline(x,lt,t,edge,top,n=9,spd=170,fall=True,sil=None,ls=0.75):
    for i in range(n):
        p=(lt*spd+i*150)%(n*150)-300
        if p<edge-40:
            lemming(x,p,top-40*ls/0.75,ls,t+i,sil=sil)
        elif fall:
            d=(p-(edge-40))/spd; yy=top-40+0.5*1200*d*d; lemming(x,edge-40+80*d,yy,ls,t+i,rot=0.9*min(1,d*3),run=False,sil=sil)
def sc_hook(x,lt,t,dur):   # 통념 그림: 노을 절벽, 레밍 떼가 바다로 뛰어듦
    z=1.0+0.10*ease(lt/dur); px=-20*ease(lt/dur)
    far,mid=LAY['sky']; paint_layer(x,far[0],far[1],z,px,0); paint_layer(x,mid[0],mid[1],z,px,0)
    cam_begin(x,z,px,0,1.0)
    waves(x,t,1330,(0x1A,0x3A,0x52),amp=14,spd=1.4); waves(x,t+1,1380,(0x10,0x26,0x3A),amp=18,spd=1.0)
    cliff(x,640,880,(0x14,0x16,0x1E))
    lemline(x,lt,t,640,880,n=7,spd=220,sil=(0x0A,0x0C,0x10),ls=1.1)
    splash(x,780,1330,t)
    x.restore(); snowfall(x,t,0.6)
    FX['vol']=1-ease((lt-1.6)/0.6); FX['bloom']=0.9; FX['sun']=(760+px*0.6,1000)
def screen_frame(x,X,Y,w,h,k=1.0):
    x.set_source_rgba(*c((0x08,0x08,0x0A),k)); rrect(x,X-24,Y-24,w+48,h+48,10); x.fill()
def sc_film(x,lt,t,dur):   # 1958년 극장 화면: 영사기 빛 + 화면 속 레밍 장면
    x.set_source(vgrad(0,H,[(0,c((0x10,0x0C,0x10))),(1,c((0x2A,0x1C,0x18)))])); x.paint()
    z=1.0+0.06*ease(lt/dur); x.save(); x.translate(540,700); x.scale(z,z); x.translate(-540,-700)
    X,Y,w,h=120,360,840,560; screen_frame(x,X,Y,w,h)
    x.save(); rrect(x,X,Y,w,h,6); x.clip(); x.translate(X,Y); x.scale(w/W,h/1500.0)
    tundra_sky(x,(0x5A,0x5A,0x62),(0x9A,0x92,0x88),(0xD8,0xCC,0xB0)); mountains(x,1150,(0x6A,0x6A,0x70),1.0)
    waves(x,t,1330,(0x4A,0x52,0x5A),amp=14,spd=1.4,bottom=1600); cliff(x,640,1060,(0x30,0x30,0x34)); lemline(x,lt,t,640,1060,n=8,spd=200,sil=(0x20,0x20,0x24))
    x.restore()
    # 필름 흠집·깜빡임
    fl=0.06+0.04*math.sin(t*37); x.set_source_rgba(1,1,1,fl); rrect(x,X,Y,w,h,6); x.fill()
    for i in range(3):
        sx=X+((t*400*(i+1)+i*300)%w); x.set_source_rgba(1,1,1,0.25); x.rectangle(sx,Y,2,h); x.fill()
    x.restore()
    # 관객 머리 실루엣
    for i in range(7): x.set_source_rgba(*c((0x06,0x05,0x06))); ell(x,90+i*150,1120+(i%2)*20,70,80); x.fill(); x.rectangle(20+i*150,1120+(i%2)*20,140,300); x.fill()
    glow(x,540,200,300,GOLD,0.25)
    k=ease(lt/0.4); text(x,"1958년",540,300,90,c(GOLD,k),outline=c(INK,k),ow=12)
    dust(x,t,GOLD,0.35); FX['bloom']=0.4
def sc_fall(x,lt,t,dur):   # 레밍 떼가 줄지어 달려가 물로 떨어짐 (가까이)
    tundra_sky(x,(0x2A,0x34,0x4A),(0x6A,0x6A,0x80),(0xC8,0x98,0x78))
    z=1.04+0.08*ease(lt/dur); px=-40*ease(lt/dur); x.save(); x.translate(540+px,900); x.scale(z,z); x.translate(-540,-900)
    mountains(x,1000,(0x3A,0x44,0x5A),0.8)
    waves(x,t,1250,(0x1A,0x3A,0x52),amp=16,spd=1.6); waves(x,t+2,1310,(0x10,0x26,0x3A),amp=20,spd=1.1)
    cliff(x,560,880,ROCK)
    for i in range(12):
        p=(lt*230+i*95)%(12*95)-350
        if p<520: lemming(x,p,840,1.0,t+i*0.7)
        else:
            d=(p-520)/230; lemming(x,520+90*d,840+0.5*1300*d*d,1.0,t+i,rot=1.0*min(1,d*3),run=False)
    splash(x,700,1250,t); splash(x,760,1260,t+0.4)
    x.restore(); snowfall(x,t,0.5)
def trophy(x,cx,cy,s,k=1.0):
    x.save(); x.translate(cx,cy); x.scale(s,s); x.set_source_rgba(*c(GOLD,k))
    x.move_to(-130,-260); x.line_to(130,-260); x.curve_to(130,-60,60,0,0,10); x.curve_to(-60,0,-130,-60,-130,-260); x.close_path(); x.fill()
    x.set_line_width(22); x.set_source_rgba(*c(GOLD,k)); x.arc(-130,-180,60,math.pi*0.5,math.pi*1.5); x.stroke(); x.arc(130,-180,60,-math.pi*0.5,math.pi*0.5); x.stroke()
    x.rectangle(-22,0,44,120); x.fill(); rrect(x,-120,110,240,70,10); x.fill()
    x.set_source_rgba(*c((0x5A,0x3A,0x10),k)); rrect(x,-150,170,300,60,10); x.fill()
    x.set_source_rgba(1,1,1,0.35*k); ell(x,-60,-170,24,70); x.fill()
    x.restore()
def sc_award(x,lt,t,dur):   # 상까지 받았다: 무대 조명 + 금빛 트로피 + 박수
    x.set_source(vgrad(0,H,[(0,c((0x14,0x08,0x10))),(1,c((0x4A,0x14,0x20)))])); x.paint()
    for i,a in enumerate((-0.35,0.35)):
        x.save(); x.translate(540+a*900,0); x.rotate(-a*0.9); g=cairo.LinearGradient(0,0,0,1100); g.add_color_stop_rgba(0,1,0.95,0.8,0.35); g.add_color_stop_rgba(1,1,0.95,0.8,0)
        x.set_source(g); x.move_to(-40,0); x.line_to(40,0); x.line_to(260,1100); x.line_to(-260,1100); x.close_path(); x.fill(); x.restore()
    z=1.0+0.08*ease(lt/dur); x.save(); x.translate(540,800); x.scale(z,z); x.translate(-540,-800)
    k=ease(lt/0.5); glow(x,540,700,380,GOLD,0.45*k); trophy(x,540,820,1.2*(0.8+0.2*k),k)
    x.restore()
    for i in range(6): person(x,90+i*180,1180+(i%2)*30,260,c((0x0A,0x04,0x08)),arm=-2.2+0.4*math.sin(t*14+i))
    text(x,"아카데미상",540,330,96,c(GOLD,k),outline=c(INK,k),ow=12)
    dust(x,t,GOLD,0.6); FX['bloom']=0.8
def sc_but(x,lt,t,dur):
    x.set_source_rgba(*c((0x5A,0x10,0x10))); x.paint(); rays(x,540,900,t,RED,n=16,a=0.35,spd=0.5)
    g=cairo.RadialGradient(540,900,0,540,900,1100); g.add_color_stop_rgba(0,*c(INK,0)); g.add_color_stop_rgba(1,*c(INK,0.85)); x.set_source(g); x.paint()
    k=ease(lt/0.25); sc=1.25-0.25*k
    x.save(); x.translate(540,900); x.scale(sc,sc); x.translate(-540,-900)
    text(x,"그런데 말이죠",540+math.sin(t*40)*3*(1-k),930,130,c(CREAM,k),outline=c(INK,k),ow=14); x.restore()
def filmstrip(x,cy,t,k=1.0):
    off=(t*120)%200
    x.set_source_rgba(*c((0x14,0x12,0x12),k)); x.rectangle(-50,cy-230,W+100,460); x.fill()
    x.set_source_rgba(*c(CREAM,0.8*k))
    for i in range(-1,8):
        X=i*200-off+40; x.rectangle(X,cy-210,40,30); x.fill(); x.rectangle(X,cy+180,40,30); x.fill()
    for i in range(-1,4):
        X=i*380-off*1.9+20; x.set_source_rgba(*c((0x6A,0x64,0x5C),k)); rrect(x,X,cy-160,340,320,8); x.fill()
        x.save(); rrect(x,X,cy-160,340,320,8); x.clip(); lemming(x,X+170,cy+40,1.2,t,sil=(0x2A,0x26,0x22)); x.restore()
def sc_fake(x,lt,t,dur):   # 꾸며 낸 것: 필름 + '연출' 도장 (부정 한 마디: 효과 끔)
    x.set_source(vgrad(0,H,[(0,c((0x1A,0x16,0x1E))),(1,c((0x3A,0x2A,0x26)))])); x.paint()
    z=1.0+0.05*ease(lt/dur); x.save(); x.translate(540,760); x.scale(z,z); x.translate(-540,-760)
    filmstrip(x,760,t)
    kst=ease((lt-0.6)/0.25)
    if kst>0: stamp(x,540,760,-0.12,1.5-0.35*kst,"연출",kst,col=RED)
    x.restore()
def sc_map(x,lt,t,dur):   # 지도 1컷: 캐나다, 바다 없는 앨버타 vs 레밍 사는 북쪽 툰드라
    x.set_source(vgrad(0,H,[(0,c((0x10,0x16,0x22))),(1,c(NAVY))])); x.paint()
    z=1.0+0.04*ease(lt/dur); x.save(); x.translate(540,700); x.scale(z,z); x.translate(-540,-700)
    text(x,"캐나다 지도",540,300,52,c(CREAM),outline=c(INK),ow=8)
    X0,Y0,MW,MH=70,340,940,760
    x.set_source_rgba(*c((0x1E,0x40,0x5A))); rrect(x,X0,Y0,MW,MH,30); x.fill()
    x.save(); rrect(x,X0,Y0,MW,MH,30); x.clip()
    # 단순화한 캐나다 본토 (북쪽 바다·허드슨만은 파랑)
    x.set_source_rgba(*c((0xC8,0xB8,0x96)))
    x.move_to(70,640); x.curve_to(150,560,240,520,330,540); x.curve_to(420,500,520,520,600,560); x.curve_to(640,520,700,500,760,520)
    x.curve_to(860,480,940,520,1010,560); x.line_to(1010,1100); x.line_to(70,1100); x.close_path(); x.fill()
    x.set_source_rgba(*c((0x1E,0x40,0x5A))); ell(x,700,700,110,140); x.fill()   # 허드슨만
    x.set_source_rgba(*c((0xC8,0xB8,0x96))); ell(x,380,420,90,40); x.fill(); ell(x,560,410,110,45); x.fill(); ell(x,820,400,80,38); x.fill()  # 북쪽 섬들
    # 미국 국경선
    x.set_source_rgba(*c(INK,0.5)); x.set_line_width(4); x.set_dash([12,10]); x.move_to(70,990); x.line_to(1010,990); x.stroke(); x.set_dash([])
    # 레밍 사는 북쪽 툰드라
    kt=ease(lt/0.5)
    x.set_source_rgba(*c(SNOW,0.55*kt)); x.move_to(70,640); x.curve_to(150,560,240,520,330,540); x.curve_to(420,500,520,520,600,560); x.curve_to(640,520,700,500,760,520); x.curve_to(860,480,940,520,1010,560)
    x.line_to(1010,690); x.curve_to(800,660,600,700,400,680); x.curve_to(250,670,150,700,70,720); x.close_path(); x.fill()
    lemming(x,520,620,0.6,t,run=False,k=kt)
    text(x,"레밍 사는 북쪽 툰드라",540,600-60,40,c(CREAM,kt),outline=c(INK,kt),ow=6)
    # 앨버타 (바다 없는 내륙)
    ka=ease((lt-0.8)/0.5)
    if ka>0:
        ax0,ay0,ax1,ay1=250,740,380,990
        glow(x,(ax0+ax1)/2,(ay0+ay1)/2,200,RED,0.35*ka)
        x.set_source_rgba(*c(RED,0.85*ka)); x.move_to(ax0,ay0); x.line_to(ax1,ay0); x.line_to(ax1,ay1); x.line_to(ax0+30,ay1); x.line_to(ax0-30,ay0+120); x.close_path(); x.fill()
        x.set_source_rgba(*c(CREAM,ka)); x.set_line_width(5); x.move_to(ax0,ay0); x.line_to(ax1,ay0); x.line_to(ax1,ay1); x.line_to(ax0+30,ay1); x.line_to(ax0-30,ay0+120); x.close_path(); x.stroke()
        text(x,"앨버타",ax1+30,ay0+80,56,c(GOLD,ka),outline=c(INK,ka),ow=8,anchor='l')
        text(x,"촬영지 · 바다 없음",ax1+30,ay0+140,40,c(CREAM,ka),outline=c(INK,ka),ow=6,anchor='l')
        kc=ease((lt-1.4)/0.4); camera(x,ax1+150,ay0+210,0.28*kc+0.01,t)
    x.restore()
    x.set_source_rgba(*c(CREAM,0.5)); x.set_line_width(4); rrect(x,X0,Y0,MW,MH,30); x.stroke()
    x.restore()
    text(x,"출처: 알래스카 어류·야생동물국 · Snopes · Live Science",540,1130,24,c(CREAM,0.55),bold=False)
def sc_turn(x,lt,t,dur):   # 눈 덮인 회전판 위를 달리는 레밍 + 카메라
    x.set_source(vgrad(0,H,[(0,c((0x2A,0x30,0x3E))),(1,c((0x6A,0x70,0x7E)))])); x.paint()
    z=1.0+0.07*ease(lt/dur); x.save(); x.translate(540,850); x.scale(z,z); x.translate(-540,-850)
    cx,cy=500,900; ang=t*1.6
    x.set_source_rgba(*c((0x30,0x30,0x36))); ell(x,cx,cy+40,400,120); x.fill()
    x.set_source_rgba(*c(SNOW)); ell(x,cx,cy,400,120); x.fill()
    x.set_source_rgba(*c(ICE)); x.set_line_width(4)
    for j in range(8): a=ang+j*0.785; x.move_to(cx,cy); x.line_to(cx+math.cos(a)*390,cy+math.sin(a)*115); x.stroke()
    for j in range(6):
        a=ang+j*1.047; lx=cx+math.cos(a)*270; ly=cy+math.sin(a)*80-30
        lemming(x,lx,ly,0.8,t+j,flip=math.sin(a)>0)
    # 회전 화살표
    x.set_source_rgba(*c(AMBER,0.9)); x.set_line_width(10); x.save(); x.translate(cx,cy-10); x.scale(1,0.3); x.arc(0,0,470,-2.6,-0.5); x.restore(); x.stroke()
    camera(x,920,620,0.9,t)
    x.restore(); snowfall(x,t,0.4)
    k=ease(lt/0.4); text(x,"회전판",540,360,90,c(GOLD,k),outline=c(INK,k),ow=12)
def hand(x,cx,cy,s,col=(0x0C,0x0C,0x10)):
    x.save(); x.translate(cx,cy); x.scale(s,s); x.set_source_rgba(*c(col))
    rrect(x,-300,-50,260,100,40); x.fill(); rrect(x,-60,-70,120,140,40); x.fill()
    for i in range(4): rrect(x,40,-64+i*34,70,28,14); x.fill()
    x.restore()
def sc_push(x,lt,t,dur):   # 촬영팀이 절벽 아래로 밈 (어둡고 붉은 위기 톤)
    x.set_source(vgrad(0,H,[(0,c((0x14,0x06,0x08))),(0.7,c((0x5A,0x14,0x10))),(1,c((0x9A,0x2A,0x18)))])); x.paint()
    sh=math.sin(t*23)*2; z=1.04+0.08*ease(lt/dur); x.save(); x.translate(540,900+sh); x.scale(z,z); x.translate(-540,-900)
    mountains(x,1000,(0x2A,0x0E,0x10),0.7)
    cliff(x,640,900,(0x10,0x08,0x0A),snow=True)
    pushx=420+120*ease((lt%1.4)/0.7)
    for i in range(4):
        p=pushx+70+i*50
        if p<620: lemming(x,p,860,0.85,t+i,run=False)
    for i in range(3):
        d=((lt*0.9+i/3)%1); lemming(x,650+60*d,860+0.5*1500*d*d,0.85,t+i,rot=1.2*d,run=False)
    hand(x,pushx,840,0.9)
    person(x,pushx-330,900,520,c((0x0A,0x04,0x06)),arm=-1.5)
    x.restore()
    k=ease(lt/0.3); text(x,"촬영팀",540,360,90,c(AMBER,k),outline=c(INK,k),ow=12)
def sc_river(x,lt,t,dur):   # 아래는 바다가 아니라 강
    x.set_source(vgrad(0,H,[(0,c((0x3A,0x4A,0x5A))),(1,c((0x7A,0x88,0x8A)))])); x.paint()
    z=1.0+0.07*ease(lt/dur); x.save(); x.translate(540,850); x.scale(z,z); x.translate(-540,-850)
    # 강 양쪽 둑 (위에서 내려다본 구도)
    x.set_source_rgba(*c((0x5A,0x6A,0x4A))); x.rectangle(-100,400,W+200,900); x.fill()
    x.set_source_rgba(*c((0x2A,0x5A,0x7A))); x.move_to(380,400); x.curve_to(300,650,560,800,460,1300); x.line_to(720,1300); x.curve_to(800,800,560,650,640,400); x.close_path(); x.fill()
    x.set_source_rgba(*c(CREAM,0.5)); x.set_line_width(4)
    for i in range(6):
        f=((t*0.3+i/6)%1); yy=400+f*900; xx=510+math.sin(yy/120)*60; x.move_to(xx-30,yy); x.line_to(xx+30,yy+10); x.stroke()
    for i,(tx,ty) in enumerate(((150,560),(220,900),(920,620),(880,1000),(120,1180),(960,1220))):
        x.set_source_rgba(*c((0x2A,0x3A,0x2A))); x.move_to(tx,ty-120); x.line_to(tx-50,ty); x.line_to(tx+50,ty); x.close_path(); x.fill()
    x.restore()
    k=ease(lt/0.3); text(x,"강",540+40,700,150,c(GOLD,k),outline=c(INK,k),ow=14)
    k2=ease((lt-0.6)/0.3)
    if k2>0:
        text(x,"바다",540,380,96,c(CREAM,k2),outline=c(INK,k2),ow=12); bigX(x,540,350,80,k2,lw=18)
def tv(x,cx,cy,s,t,k=1.0):
    x.save(); x.translate(cx,cy); x.scale(s,s)
    x.set_source_rgba(*c((0x5A,0x3A,0x22),k)); rrect(x,-330,-250,660,480,40); x.fill()
    x.set_source_rgba(*c((0x1A,0x22,0x2A),k)); rrect(x,-290,-210,480,400,30); x.fill()
    x.set_source_rgba(*c((0x2A,0x1A,0x10),k)); x.arc(250,-120,26,0,7); x.fill(); x.arc(250,-40,26,0,7); x.fill()
    x.set_line_width(8); x.move_to(-60,-250); x.line_to(-160,-400); x.move_to(-20,-250); x.line_to(80,-400); x.stroke()
    x.rectangle(-260,230,40,60); x.rectangle(220,230,40,60); x.fill()
    x.restore()
def sc_tv(x,lt,t,dur):   # 1983년 캐나다 방송 조사: TV + '조작' 도장
    x.set_source(vgrad(0,H,[(0,c((0x14,0x18,0x22))),(1,c((0x3A,0x2E,0x26)))])); x.paint()
    glow(x,540,760,420,(0x9A,0xC8,0xE8),0.25+0.05*math.sin(t*13))
    z=1.0+0.06*ease(lt/dur); x.save(); x.translate(540,800); x.scale(z,z); x.translate(-540,-800)
    tv(x,540,800,1.3,t)
    # TV 화면 속: 필름 + 돋보기
    x.save(); rrect(x,540-290*1.3,800-210*1.3,480*1.3,400*1.3,30); x.clip()
    x.set_source_rgba(*c((0x2A,0x3A,0x4A))); x.paint()
    for i in range(30): yy=800-280+((i*19+t*200)%560); x.set_source_rgba(1,1,1,0.04); x.rectangle(0,yy,W,4); x.fill()
    lemming(x,470,840,1.4,t,run=False)
    mx_,my_=470+math.sin(t*1.5)*60,800
    x.set_source_rgba(*c(CREAM)); x.set_line_width(14); x.arc(mx_,my_,110,0,7); x.stroke(); x.set_line_width(26); x.move_to(mx_+80,my_+80); x.line_to(mx_+180,my_+180); x.stroke()
    x.restore()
    kst=ease((lt-1.6)/0.25)
    if kst>0: stamp(x,540,1000,-0.1,1.3-0.3*kst,"조작",kst,col=RED)
    x.restore()
    k=ease(lt/0.4); text(x,"1983년",540,330,96,c(GOLD,k),outline=c(INK,k),ow=12)
    dust(x,t,CREAM,0.25)
def sc_real(x,lt,t,dur):   # 진짜 레밍: 먹이가 모자라면 사방으로 흩어짐
    x.set_source(vgrad(0,H,[(0,c((0x8A,0xA8,0xC0))),(0.55,c((0xD8,0xE0,0xDC))),(1,c((0xA8,0xA0,0x80)))])); x.paint()
    z=1.0+0.06*ease(lt/dur); x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    mountains(x,820,(0x8A,0x98,0xA8),0.5)
    x.set_source_rgba(*c((0x9A,0x92,0x6A))); x.rectangle(-100,820,W+200,800); x.fill()
    for i in range(14):   # 듬성듬성한 풀
        gx=40+i*75; gy=880+(i*53)%360
        x.set_source_rgba(*c((0x5A,0x6A,0x3A))); x.set_line_width(5)
        for j in range(3): x.move_to(gx,gy); x.line_to(gx-12+j*12,gy-30-j*6); x.stroke()
    k=ease((lt-0.6)/1.8)
    for i in range(10):
        a=i/10*2*math.pi+0.3; r=40+380*k
        lx=540+math.cos(a)*r; ly=980+math.sin(a)*r*0.35
        lemming(x,lx,ly,0.7,t+i,flip=math.cos(a)<0,run=k<1)
    x.restore()
    kk=ease(lt/0.4); text(x,"흩어질 뿐",540,360,96,c(NAVY,kk),outline=c(CREAM,kk),ow=12)
def sc_twist(x,lt,t,dur):   # 반전: 뛰어든 ✕ → 떠밀림
    tundra_sky(x,(0x14,0x0A,0x10),(0x40,0x14,0x14),(0x8A,0x30,0x18))
    z=1.0+0.08*ease(lt/dur); x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    cliff(x,600,1000,(0x0C,0x06,0x08))
    k1=ease(lt/0.3); k2=ease((lt-1.2)/0.3)
    lemming(x,520,960,1.6,t,run=False)
    hand(x,380-40*k2,940,0.9*k2+0.01)
    x.restore()
    text(x,"뛰어든 것",540,420,96,c(CREAM,k1*(1-0.4*k2)),outline=c(INK,k1),ow=12); bigX(x,540,390,180,k1*(1-0.4*k2),lw=20)
    if k2>0: glow(x,540,720,260,RED,0.25*k2); stamp(x,540,700,0.06,1.4-0.3*k2,"떠밀림",k2,col=RED)
def sc_end(x,lt,t,dur):
    z=1.08-0.06*ease(lt/dur); px=30-30*ease(lt/dur)
    far,mid=LAY['sky']; paint_layer(x,far[0],far[1],z,px,0); paint_layer(x,mid[0],mid[1],z,px,0)
    cam_begin(x,z,px,0,1.0)
    waves(x,t,1330,(0x1A,0x3A,0x52),amp=14,spd=1.4); cliff(x,640,880,(0x14,0x16,0x1E))
    lemming(x,560,840,1.1,t,run=False,sil=(0x0A,0x0C,0x10)); x.restore()
    k=ease(lt/0.5)
    text(x,"믿었다?",290,330,96,c(GOLD,k),outline=c(INK,k),ow=12); text(x,"VS",540,330,64,c(CREAM,k),outline=c(INK,k),ow=10); text(x,"안 믿었다?",810,330,88,c(AMBER,k),outline=c(INK,k),ow=12)
    snowfall(x,t,0.5); FX['bloom']=0.6
SCENES=[(0.0,T_L2,sc_hook),(T_L2,T_L3,sc_film),(T_L3,T_L4,sc_fall),(T_L4,T_BUT,sc_award),(T_BUT,T_FAKE,sc_but),(T_FAKE,T_MAP,sc_fake),
        (T_MAP,T_TURN,sc_map),(T_TURN,T_PUSH,sc_turn),(T_PUSH,T_RIVER,sc_push),(T_RIVER,T_TV,sc_river),(T_TV,T_REAL,sc_tv),(T_REAL,T_TW,sc_real),(T_TW,T_END,sc_twist),(T_END,END,sc_end)]
Wh=fxkit.WHITE; Y=fxkit.YEL
CAPS=[(0.0,T_L2,[[("레밍, ",Wh),("절벽",Y),("에",Wh)],[("뛰어든다고요?",Wh)]]),
 (T_L2,T_L3,[[("1958년",Y),(", 디즈니 다큐에",Wh)],[("그 장면이 나와요",Wh)]]),
 (T_L3,T_L4,[[("레밍 떼가 줄지어 달려가,",Wh)],[("물",Y),("로 떨어지죠",Wh)]]),
 (T_L4,T_BUT,[[("이 영화는 ",Wh),("아카데미상",Y),("까지",Wh)],[("받았어요",Wh)]]),
 (T_FAKE,T_MAP,[[("그 장면은 ",Wh),("꾸며 낸",Y),(" 거였어요",Wh)]]),
 (T_MAP,T_TURN,[[("촬영지는 ",Wh),("바다도 없는",Y)],[("캐나다 앨버타",Wh)]]),
 (T_TURN,T_PUSH,[[("레밍을 사 와서,",Wh)],[("회전판",Y),(" 위를 달리게 했죠",Wh)]]),
 (T_PUSH,T_RIVER,[[("그리고 촬영팀이",Wh)],[("절벽 아래로 ",Wh),("밀었어요",Y)]]),
 (T_RIVER,T_TV,[[("아래는 바다가 아니라",Wh)],[("강",Y),("이었고요",Wh)]]),
 (T_TV,T_REAL,[[("1983년",Y),(",",Wh)],[("캐나다 방송 조사로 드러났죠",Wh)]]),
 (T_REAL,T_TW,[[("진짜 레밍은 먹이가 모자라면",Wh)],[("흩어질",Y),(" 뿐이에요",Wh)]]),
 (T_TW,T_END,[[("뛰어든 게 아니라,",Wh)],[("떠밀린",Y),(" 거였어요",Wh)]]),
 (T_END,END,[[("여러분, ",Wh),("레밍",Y),(" 얘기",Wh)],[("믿었어요, 안 믿었어요?",Wh)]])]
NEXH=fxkit.NEXH; NX,NY=fxkit.NX,fxkit.NY
def nex_expr(t):
    if 0.3<=t<T_L2: return 'shock'
    if T_L4<=t<T_BUT or T_END<=t: return 'think'
    if T_FAKE<=t<T_MAP: return 'shock'
    if T_MAP<=t<T_END: return 'point'
    return 'idle'
def nex_off(t): return T_BUT<=t<T_FAKE or T_MAP<=t<T_TURN or T_PUSH<=t<T_RIVER
def render(fs,x,f,t):
    FX.clear(); x.set_source_rgb(0,0,0); x.paint(); cur=None
    for i,(st,en,fn) in enumerate(SCENES):
        if st<=t<en: fn(x,t-st,t,en-st); cur=(i,st,fn); break
    fs.flush(); sc=to_np(fs)
    if FX.get('vol',0)>0:
        occ=np.clip((0.22-(sc@fxkit.LUMW))/0.12,0,1); sc=fxkit.volumetric(sc,occ,FX['sun'],w=FX['vol'],t=t)
    if FX.get('bloom',0)>0:
        em=None
        if cur and cur[2] in (sc_hook,sc_end) and EMIS is not None:
            e2,ex=S(); ex.set_source_surface(EMIS,-W*(PAD-1)/2,-H*(PAD-1)/2); ex.paint(); e2.flush(); em=to_np(e2)*np.array([1.0,0.6,0.3],np.float32)*0.6
        sc=fxkit.bloom(sc,em,w=FX['bloom'])
    sc=fxkit.grade(sc); from_np(fs,sc)
    if cur and cur[0]>0 and t-cur[1]<0.22: x.set_source_rgba(*c(CREAM,0.45*(1-(t-cur[1])/0.22))); x.paint()
    x.set_source_surface(TOPS,0,0); x.paint()
    if t<T_L2: x.set_source_surface(SUB,0,0); x.paint_with_alpha(0.9)
    if not nex_off(t):
        e=nex_expr(t); nk=ease((t-0.3)/0.35); br=1+0.02*math.sin(2*math.pi*t/3)
        x.save(); x.translate(NX,NY+NEXH*(1-br)+(1-nk)*30); x.scale(1,br); x.set_source_surface(NEX[e],0,0); x.paint_with_alpha(nk); x.restore()
    g=cairo.RadialGradient(540,860,300,540,860,1250); g.add_color_stop_rgba(0,0,0,0,0); g.add_color_stop_rgba(1,0,0,0,0.5); x.set_source(g); x.paint()
    x.save(); x.scale(2,2); x.set_source_surface(GR[(f//2)%4],0,0); x.get_source().set_filter(cairo.FILTER_NEAREST); x.paint(); x.restore()
    for a,b,CS,xy in CAPL:
        if a<=t<b:
            k=1.0 if a==0 else ease((t-a)/0.2); x.save(); x.translate(xy[0],xy[1]+(1-k)*20); x.set_source_surface(CS,0,0); x.paint_with_alpha(k); x.restore()
def main():
    build(); global CAPL,TOPS,NEX,GR,SUB
    CAPL=[]
    for a,b,l in CAPS: im,xy=fxkit.caption_layer(l); CAPL.append((a,b,pil2surf(im),xy))
    TOPS=top_label("알고 보면 다른 사건"); SUB=top_label("1958년 · 디즈니 다큐",265,34)
    NEX={e:load_nex(e) for e in ['idle','shock','think','point']}
    rng=np.random.default_rng(3); GR=[]
    for _ in range(4):
        s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W//2,H//2); n=rng.integers(0,255,(H//2,W//2),dtype=np.uint8)
        a=np.full((H//2,W//2),12,np.uint8); v=(n.astype(np.uint16)*12//255).astype(np.uint8)
        np.ndarray((H//2,W//2,4),np.uint8,s.get_data())[:]=np.stack([v,v,v,a],-1); s.mark_dirty(); GR.append(s)
    fs,x=S()
    if sys.argv[1]=='probe':
        for ts in sys.argv[3:]:
            t=float(ts); render(fs,x,int(t*FPS),t); fs.flush(); fs.write_to_png(f'{sys.argv[2]}/p_{ts}.png')
        return
    a0,a1=int(sys.argv[1]),int(sys.argv[2]); out=sys.argv[3]
    ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgra','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in range(a0,min(a1,N)):
        t=f/FPS; render(fs,x,f,t); fs.flush(); ff.stdin.write(bytes(fs.get_data()))
    ff.stdin.close(); ff.wait(); print('ok',a0,a1)
if __name__=='__main__': main()
