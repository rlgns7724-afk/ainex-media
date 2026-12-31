# 풀스크린 다층 장면 렌더러 (뇌 10% 편, 과학 What If) — cairo + fxkit + 승인 자막.
# 공용 그리기 함수는 columbus/fs.py에서 가져온다.
import importlib.util, math, sys, subprocess, numpy as np, cairo
sys.path.insert(0,'/home/claude/ainex-media/toolkit/papercut')
import fxkit
_sp=importlib.util.spec_from_file_location('cb','/home/claude/ainex-media/toolkit/papercut/columbus/fs.py'); cb=importlib.util.module_from_spec(_sp); _sp.loader.exec_module(cb)
for _n in ['c','mix','ease','S','blur_surf','ell','rrect','vgrad','glow','text','person','dust','rays','stamp','stars','pil2surf','top_label','load_nex','to_np','from_np','layer','paint_layer','cam_begin','PAD',
           'NAVY','CREAM','SAGE','AMBER','RED','ORANGE','INK','GOLD','PINK','W','H','FPS']:
    globals()[_n]=getattr(cb,_n)
END=38.6; N=int(END*FPS)
T1,T2,T3,T4,T_BUT,T6,T7,T8,T9,T10,T_TW,T_END=1.89,4.62,7.48,10.2,13.83,14.94,17.74,21.35,24.2,26.33,30.8,34.19
DARK=(0x2E,0x2A,0x3C); LITC=(0xFF,0xD2,0x7A); NEON=(0x7A,0xE0,0xFF)
R=np.random.default_rng(7)
# ---------- 뇌 ----------
REG=[(-190,-20,150,170),(40,-120,170,120),(235,10,105,140),(10,115,190,80),(-45,-95,70,150),(175,180,110,62)]
def brain_path(x):
    ell(x,0,0,300,200); ell(x,-150,30,170,160); ell(x,150,20,180,170); ell(x,175,180,112,66)
GYRI=[]
for _ in range(26):
    sx,sy=R.uniform(-380,300),R.uniform(-190,150); a=R.uniform(0,6.28); pts=[]
    for j in range(12):
        pts.append((sx+math.cos(a)*j*14+math.sin(j*1.3)*10,sy+math.sin(a)*j*14+math.cos(j*1.1)*10))
    GYRI.append(pts)
def brain(x,cx,cy,s,lit,t,k=1.0,base=DARK,lc=LITC,stem=True):
    x.save(); x.translate(cx,cy); x.scale(s,s)
    if stem: x.set_source_rgba(*c(mix(base,(0,0,0),0.3),k)); rrect(x,40,150,70,170,30); x.fill()
    x.set_source_rgba(*c(mix(base,(255,255,255),0.25),0.8*k)); x.set_line_width(16); brain_path(x); x.stroke()
    x.set_source_rgba(*c(base,1.0)); brain_path(x); x.fill()
    x.save(); brain_path(x); x.clip()
    for i,(rx,ry,ax,ay) in enumerate(REG):
        v=max(0,min(1,lit[i]))
        if v>0.01:
            g=cairo.RadialGradient(rx,ry,0,rx,ry,max(ax,ay)*1.25); g.add_color_stop_rgba(0,*c(lc,0.95*v*k)); g.add_color_stop_rgba(1,*c(lc,0)); x.set_source(g); ell(x,rx,ry,ax*1.25,ay*1.25); x.fill()
    x.set_line_width(9); x.set_line_cap(cairo.LINE_CAP_ROUND)
    for pts in GYRI:
        x.set_source_rgba(0,0,0,0.28*k); x.move_to(*pts[0])
        for p in pts[1:]: x.line_to(*p)
        x.stroke()
    x.restore()
    x.restore()
def sparks(x,cx,cy,s,t,n=14,col=LITC,a=0.9):
    for i in range(n):
        ph=(t*1.3+i*0.37)%1; ang=i*2.4; r=(120+ph*260)*s
        x.set_source_rgba(*c(col,a*(1-ph))); x.arc(cx+math.cos(ang)*r*1.3,cy+math.sin(ang)*r*0.9,6*s+3,0,7); x.fill()
def bg(x,top,bot): x.set_source(vgrad(0,H,[(0,c(top)),(1,c(bot))])); x.paint()
def zoom(x,lt,dur,cy=850,a=0.07,px=0):
    z=1.0+a*ease(lt/dur); x.save(); x.translate(540+px*ease(lt/dur),cy); x.scale(z,z); x.translate(-540,-cy)
def neurons(x,t,a=0.35,col=NEON):
    for i in range(40):
        px=(i*137)%W; py=(i*251)%1900; r=3+(i%3)
        x.set_source_rgba(*c(col,a*(0.5+0.5*math.sin(t*2+i)))); x.arc(px+math.sin(t*0.5+i)*20,py+math.cos(t*0.4+i)*20,r,0,7); x.fill()
def bigX(x,cx,cy,r,k,col=RED,lw=22):
    x.set_source_rgba(*c(col,k)); x.set_line_width(lw); x.set_line_cap(cairo.LINE_CAP_ROUND)
    x.move_to(cx-r*k,cy-r*k*0.6); x.line_to(cx+r*k,cy+r*k*0.6); x.move_to(cx+r*k,cy-r*k*0.6); x.line_to(cx-r*k,cy+r*k*0.6); x.stroke()
FX={}; EMIS=None; LAY={}
def build(): pass
L10=[0.06,0.04,0.05,0.05,1.0,0.03]
def sc_hook(x,lt,t,dur):   # 어두운 공간, 뇌는 한 줄기(10%)만 빛남
    bg(x,(0x06,0x08,0x14),(0x16,0x12,0x2A)); neurons(x,t,0.25)
    zoom(x,lt,dur,800,0.10)
    p=0.85+0.15*math.sin(t*6); glow(x,500,640,260,LITC,0.35*p)
    brain(x,540,760,1.3,[v*p for v in L10],t)
    x.restore()
    text(x,"뇌 10%?",540,470,150,c(GOLD),outline=c(INK),ow=16)
    FX['vol']=1-ease((lt-1.2)/0.6); FX['sun']=(480,640); FX['bloom']=0.9
def sc_movie(x,lt,t,dur):   # 영화: 나머지를 깨우면 천재
    bg(x,(0x0C,0x08,0x10),(0x2A,0x18,0x1C))
    zoom(x,lt,dur,700,0.06)
    X,Y,w,h=110,330,860,640
    x.set_source_rgba(*c((0x05,0x05,0x08))); rrect(x,X-22,Y-22,w+44,h+44,12); x.fill()
    x.save(); rrect(x,X,Y,w,h,6); x.clip(); bg(x,(0x10,0x1A,0x30),(0x20,0x30,0x50))
    k=ease((lt-0.2)/1.8); pct=int(10+90*k)
    x.set_source_rgba(*c((0x08,0x0C,0x18))); ell(x,540,700,150,180); x.fill(); x.rectangle(400,820,280,200); x.fill()
    brain(x,540,640,0.42,[min(1,k*1.4+(0.3 if i==4 else 0)) for i in range(6)],t,lc=NEON)
    glow(x,540,640,250,NEON,0.4*k); sparks(x,540,640,0.6,t,col=NEON,a=k)
    text(x,f"{pct}%",540,450,110,c(NEON),outline=c(INK),ow=12)
    fl=0.05+0.03*math.sin(t*37); x.set_source_rgba(1,1,1,fl); x.paint()
    x.restore(); x.restore()
    for i in range(7): x.set_source_rgba(*c((0x06,0x04,0x06))); ell(x,90+i*150,1080+(i%2)*20,70,80); x.fill(); x.rectangle(20+i*150,1080+(i%2)*20,140,300); x.fill()
    kk=ease((lt-1.2)/0.4)
    if kk>0: text(x,"천재?",540,940,96,c(GOLD,kk),outline=c(INK,kk),ow=12)
    FX['bloom']=0.6
def rooms(x,t,lit_idx,k=1.0,zz=False):
    X0,Y0,cw,ch=120,420,168,190
    for i in range(10):
        r,cl=i//5,i%5; X=X0+cl*cw; Y=Y0+r*(ch+40)
        on=i in lit_idx
        x.set_source_rgba(*c((0x3A,0x30,0x28))); rrect(x,X+6,Y,cw-12,ch,10); x.fill()
        x.set_source_rgba(*c(LITC if on else (0x14,0x14,0x1C))); rrect(x,X+22,Y+20,cw-44,ch-60,6); x.fill()
        if on: glow(x,X+cw/2,Y+ch/2,140,LITC,0.35+0.1*math.sin(t*5))
        elif zz:
            ph=(t*0.6+i*0.21)%1; text(x,"z",X+cw/2+ph*30,Y+70-ph*40,40+ph*14,c(CREAM,0.6*(1-ph)))
def warehouse(x):
    x.set_source_rgba(*c((0x22,0x1C,0x18))); x.move_to(60,420); x.line_to(540,200); x.line_to(1020,420); x.line_to(1020,1100); x.line_to(60,1100); x.close_path(); x.fill()
    x.set_source_rgba(*c((0x5A,0x3A,0x22))); x.set_line_width(14); x.move_to(40,430); x.line_to(540,190); x.line_to(1040,430); x.stroke()
def sc_store(x,lt,t,dur):   # 잠든 창고 90%
    bg(x,(0x0E,0x12,0x22),(0x2A,0x2E,0x3E)); stars(x,t,0.5)
    zoom(x,lt,dur,760,0.06); warehouse(x); rooms(x,t,[0],zz=True); x.restore()
    k=ease((lt-0.3)/0.4)
    text(x,"90%",770,360,96,c(GOLD,k),outline=c(INK,k),ow=12); text(x,"10%",200,360,64,c(LITC,k),outline=c(INK,k),ow=10)
def meter(x,cx,cy,r,t,spd):
    x.set_source_rgba(*c(CREAM)); x.arc(cx,cy,r,0,7); x.fill(); x.set_source_rgba(*c(INK)); x.set_line_width(8); x.arc(cx,cy,r,0,7); x.stroke()
    for j in range(12): a=j*0.5236; x.move_to(cx+math.cos(a)*r*0.8,cy+math.sin(a)*r*0.8); x.line_to(cx+math.cos(a)*r*0.92,cy+math.sin(a)*r*0.92); x.stroke()
    a=t*spd; x.set_source_rgba(*c(RED)); x.set_line_width(10); x.move_to(cx,cy); x.line_to(cx+math.cos(a)*r*0.75,cy+math.sin(a)*r*0.75); x.stroke()
def bolt(x,cx,cy,s,k=1.0):
    x.save(); x.translate(cx,cy); x.scale(s,s); x.set_source_rgba(*c(GOLD,k))
    x.move_to(10,-60); x.line_to(-25,5); x.line_to(2,5); x.line_to(-12,60); x.line_to(28,-10); x.line_to(2,-10); x.close_path(); x.fill(); x.restore()
def sc_power(x,lt,t,dur):   # 창고가 전기를 엄청 먹음
    bg(x,(0x10,0x0E,0x1A),(0x3A,0x22,0x1A))
    zoom(x,lt,dur,760,0.08); warehouse(x); rooms(x,t,[0],zz=True)
    meter(x,540,300+20,90,t,9.0)
    for i in range(5):
        ph=(t*1.8+i*0.2)%1; bolt(x,180+i*180,320-ph*120,1.2,1-ph)
    x.restore()
    FX['bloom']=0.5
def sc_chart(x,lt,t,dur):   # 숫자 1컷: 몸무게 2~3% vs 에너지 20%
    bg(x,(0x10,0x16,0x26),NAVY); neurons(x,t,0.18)
    zoom(x,lt,dur,700,0.04)
    text(x,"뇌가 차지하는 몫",540,300,64,c(CREAM),outline=c(INK),ow=10)
    base=1000; sc=26.0
    x.set_source_rgba(*c(CREAM,0.5)); x.set_line_width(4); x.move_to(140,base); x.line_to(940,base); x.stroke()
    k1=ease((lt-0.2)/0.6); k2=ease((lt-1.6)/0.9)
    h1=2.5*sc*k1; x.set_source_rgba(*c(SAGE)); rrect(x,220,base-h1,240,max(h1,1),10); x.fill()
    h2=20*sc*k2
    if k2>0:
        glow(x,740,base-h2,260,GOLD,0.35*k2); x.set_source_rgba(*c(GOLD)); rrect(x,620,base-h2,240,max(h2,1),10); x.fill()
    text(x,"2~3%",340,base-h1-30,80,c(CREAM,k1),outline=c(INK,k1),ow=10)
    if k2>0: text(x,f"{int(round(20*k2))}%",740,base-h2-30,110,c(GOLD,k2),outline=c(INK,k2),ow=12)
    text(x,"몸무게",340,base+70,54,c(CREAM),outline=c(INK),ow=8); text(x,"에너지",740,base+70,54,c(GOLD),outline=c(INK),ow=8)
    x.restore()
    text(x,"출처: Scientific American · MIT 맥거번 연구소 · Medical News Today",540,1135,24,c(CREAM,0.6),bold=False)
    FX['bloom']=0.5
def sc_but(x,lt,t,dur):
    x.set_source_rgba(*c((0x14,0x1E,0x4A))); x.paint(); rays(x,540,900,t,NEON,n=16,a=0.25,spd=0.5)
    g=cairo.RadialGradient(540,900,0,540,900,1100); g.add_color_stop_rgba(0,*c(INK,0)); g.add_color_stop_rgba(1,*c(INK,0.85)); x.set_source(g); x.paint()
    k=ease(lt/0.25); sc=1.25-0.25*k
    x.save(); x.translate(540,900); x.scale(sc,sc); x.translate(-540,-900)
    text(x,"그런데 말이죠",540+math.sin(t*40)*3*(1-k),930,130,c(CREAM,k),outline=c(INK,k),ow=14); x.restore()
def sc_bill(x,lt,t,dur):   # 안 쓰는 창고에 전기세? (효과 끔)
    bg(x,(0x1A,0x16,0x1E),(0x3A,0x2A,0x26))
    zoom(x,lt,dur,760,0.06)
    x.save(); x.translate(540,740); x.rotate(-0.06+0.02*math.sin(t*2))
    x.set_source_rgba(0,0,0,0.4); rrect(x,-300,-370,620,760,16); x.fill()
    x.set_source_rgba(*c(CREAM)); rrect(x,-310,-380,620,760,16); x.fill()
    text(x,"전기 요금",0,-280,72,c(INK))
    x.set_source_rgba(*c(INK,0.3))
    for j in range(4): x.rectangle(-240,-200+j*60,480,14); x.fill()
    text(x,"뇌",-150,120,80,c(NAVY)); text(x,"20%",130,130,120,c(RED))
    x.set_source_rgba(*c(INK)); x.rectangle(-250,190,500,6); x.fill()
    x.restore()
    k=ease((lt-0.8)/0.4)
    if k>0: text(x,"?",880,520,260*(0.7+0.3*k),c(GOLD,k),outline=c(INK,k),ow=16)
    x.restore()
def clock(x,cx,cy,r,t,frac):
    x.set_source_rgba(*c(INK,0.8)); x.arc(cx,cy,r,0,7); x.fill()
    x.set_source_rgba(*c(GOLD,0.85)); x.move_to(cx,cy); x.arc(cx,cy,r*0.9,-math.pi/2,-math.pi/2+2*math.pi*frac); x.close_path(); x.fill()
    x.set_source_rgba(*c(CREAM)); x.set_line_width(6); x.arc(cx,cy,r,0,7); x.stroke()
    text(x,"24시간",cx,cy+r+70,56,c(CREAM),outline=c(INK),ow=8)
def sc_scan(x,lt,t,dur):   # 뇌를 찍어 보면 하루 동안 거의 모든 곳에 불
    bg(x,(0x04,0x10,0x18),(0x0A,0x24,0x30))
    x.set_source_rgba(*c(NEON,0.08)); x.set_line_width(2)
    for i in range(0,W,60): x.move_to(i,0); x.line_to(i,H); x.stroke()
    for j in range(0,H,60): x.move_to(0,j); x.line_to(W,j); x.stroke()
    zoom(x,lt,dur,760,0.07)
    fr=ease(lt/(dur*0.85))
    lit=[ease(fr*6-i*0.8) for i in range(6)]
    brain(x,520,720,1.15,[v*(0.8+0.2*math.sin(t*5+i)) for i,v in enumerate(lit)],t,lc=LITC)
    sy=420+((t*500)%700); x.set_source_rgba(*c(NEON,0.6)); x.rectangle(120,sy,860,6); x.fill()
    x.restore()
    clock(x,880,330,90,t,fr)
    FX['bloom']=0.7
def cup(x,cx,cy,s,t,k=1.0):
    x.save(); x.translate(cx,cy); x.scale(s,s); x.set_source_rgba(*c(CREAM,k))
    x.move_to(-90,-80); x.line_to(90,-80); x.line_to(70,80); x.line_to(-70,80); x.close_path(); x.fill()
    x.set_line_width(18); x.arc(100,-10,40,-1.3,1.3); x.stroke()
    x.set_source_rgba(*c((0x4A,0x2A,0x18),k)); ell(x,0,-78,88,16); x.fill()
    for i in range(3):
        ph=(t*0.7+i/3)%1; x.set_source_rgba(1,1,1,0.4*(1-ph)); x.set_line_width(8); x.move_to(-40+i*40,-110-ph*120); x.curve_to(-60+i*40,-150-ph*120,-20+i*40,-170-ph*120,-40+i*40,-210-ph*120); x.stroke()
    x.restore()
def sc_coffee(x,lt,t,dur):   # 커피 한 잔 따를 때도 여러 곳이 같이 일함
    bg(x,(0x3A,0x26,0x1A),(0x6A,0x46,0x2A))
    zoom(x,lt,dur,800,0.06)
    x.set_source_rgba(*c((0x2A,0x18,0x10))); x.rectangle(-100,1020,W+200,400); x.fill()
    x.save(); x.translate(720,780); x.rotate(-0.5); x.set_source_rgba(*c((0x20,0x20,0x24))); rrect(x,-120,-90,220,180,30); x.fill(); x.rectangle(90,-40,120,40); x.fill(); x.set_line_width(22); x.arc(-140,0,60,1.6,4.7); x.stroke(); x.restore()
    x.set_source_rgba(*c((0x4A,0x2A,0x18))); x.set_line_width(14+2*math.sin(t*9)); x.move_to(805,830); x.curve_to(780,880,620,900,560,920); x.stroke()
    cup(x,540,960,1.0,t)
    x.restore()
    lit=[0.5+0.5*math.sin(t*4+i*1.7) for i in range(6)]
    glow(x,540,440,300,LITC,0.25); brain(x,540,460,0.75,lit,t)
    for i,(lx,ly,lab) in enumerate(((200,330,"보기"),(880,330,"손"),(170,620,"균형"),(900,620,"기억"))):
        kk=ease((lt-0.3-i*0.3)/0.3)
        if kk>0: x.set_source_rgba(*c(INK,0.7*kk)); rrect(x,lx-80,ly-50,160,70,30); x.fill(); text(x,lab,lx,ly,40,c(GOLD,kk))
    FX['bloom']=0.5
def sc_sleep(x,lt,t,dur):   # 잠잘 때도 뇌는 안 쉼
    bg(x,(0x06,0x0A,0x1E),(0x14,0x1E,0x3A)); stars(x,t,0.8)
    glow(x,880,260,160,CREAM,0.35); x.set_source_rgba(*c(CREAM)); x.arc(880,260,62,0,7); x.fill(); x.set_source_rgba(*c((0x06,0x0A,0x1E))); x.arc(908,240,58,0,7); x.fill()
    zoom(x,lt,dur,800,0.06)
    x.set_source_rgba(*c((0x2A,0x22,0x3A))); rrect(x,140,960,800,120,20); x.fill(); x.rectangle(140,1080,30,90); x.rectangle(910,1080,30,90); x.fill()
    x.set_source_rgba(*c((0x6A,0x7A,0x9A))); rrect(x,170,900,720,90,40); x.fill()
    x.set_source_rgba(*c(CREAM)); ell(x,250,900,80,40); x.fill()
    x.set_source_rgba(*c((0x10,0x12,0x20))); ell(x,270,860,52,46); x.fill()
    br=1+0.02*math.sin(t*2); x.set_source_rgba(*c((0x8A,0x9A,0xBA))); ell(x,560,900,330,60*br); x.fill()
    lit=[0.55+0.45*math.sin(t*3+i) for i in range(6)]
    glow(x,560,560,280,NEON,0.25); brain(x,560,560,0.7,lit,t,lc=NEON)
    for i in range(3):
        ph=(t*0.5+i/3)%1; x.set_source_rgba(*c(NEON,0.7*(1-ph))); x.set_line_width(6)
        x.move_to(300,560+i*30-ph*40)
        for X in range(300,820,20): x.line_to(X,560+i*60-200+math.sin(X/30+t*6)*18*(1-ph)-ph*40)
        x.stroke()
    for i in range(3):
        ph=(t*0.6+i/3)%1; text(x,"z",330+ph*80,820-ph*160,44+20*ph,c(CREAM,0.8*(1-ph)))
    x.restore()
    FX['bloom']=0.5
def oldbook(x,cx,cy,s,k=1.0):
    x.save(); x.translate(cx,cy); x.scale(s,s)
    x.set_source_rgba(*c((0x5A,0x22,0x1A),k)); rrect(x,-330,-230,660,460,16); x.fill()
    x.set_source_rgba(*c((0xEC,0xE0,0xC4),k)); rrect(x,-310,-210,300,420,8); x.fill(); rrect(x,10,-210,300,420,8); x.fill()
    x.set_source_rgba(*c(INK,0.35*k))
    for j in range(7): x.rectangle(-280,-170+j*48,240,10); x.fill(); x.rectangle(40,-170+j*48,240,10); x.fill()
    x.restore()
def sc_origin(x,lt,t,dur):   # 1907년 '일부만 쓴다' → 숫자 10%로 부풂
    bg(x,(0x3A,0x2E,0x22),(0x7A,0x5E,0x3A)); dust(x,t,CREAM,0.35)
    zoom(x,lt,dur,860,0.06)
    oldbook(x,540,1010,0.95)
    k1=ease((lt-0.2)/0.4)
    x.set_source_rgba(*c(CREAM,0.95*k1)); rrect(x,170,560,740,150,30); x.fill()
    x.move_to(500,700); x.line_to(540,800); x.line_to(590,700); x.close_path(); x.fill()
    text(x,"“능력의 일부만 쓴다”",540,660,58,c(INK,k1))
    kb=ease((lt-1.8)/1.6)
    if kb>0:
        r=50+80*kb; cy=410+math.sin(t*3)*8
        x.set_source_rgba(*c(INK,0.6*kb)); x.set_line_width(4); x.move_to(540,cy+r); x.line_to(540,560); x.stroke()
        glow(x,540,cy,r*1.4,RED,0.3*kb); x.set_source_rgba(*c(RED,kb)); ell(x,540,cy,r,r*1.08); x.fill()
        x.set_source_rgba(1,1,1,0.3*kb); ell(x,540-r*0.4,cy-r*0.45,r*0.18,r*0.28,0.5); x.fill()
        text(x,"10%",540,cy+r*0.3,int(40+90*kb),c(CREAM,kb),outline=c(INK,kb),ow=10)
    x.restore()
    k=ease(lt/0.4); text(x,"1907년",160,330,64,c(GOLD,k),outline=c(INK,k),ow=10,anchor='l')
def sc_twist(x,lt,t,dur):   # 반전: 10% ✕ → 매일 다
    bg(x,(0x14,0x08,0x10),(0x40,0x18,0x14))
    zoom(x,lt,dur,760,0.08)
    k2=ease((lt-1.3)/0.6)
    glow(x,540,740,420,LITC,0.2+0.35*k2)
    brain(x,540,760,1.15,[0.25+0.75*k2]*6,t); sparks(x,540,760,1.0,t,a=k2)
    x.restore()
    k1=ease(lt/0.3)
    text(x,"10%만",540,420,110,c(CREAM,k1*(1-0.4*k2)),outline=c(INK,k1),ow=12); bigX(x,540,385,190,k1*(1-0.4*k2))
    if k2>0: stamp(x,540,760,0.06,1.4-0.3*k2,"매일 다",k2,col=RED)
    FX['bloom']=0.6*k2
def sc_end(x,lt,t,dur):
    bg(x,(0x06,0x08,0x14),(0x16,0x12,0x2A)); neurons(x,t,0.3)
    zoom(x,lt,dur,800,-0.05)
    glow(x,540,760,380,LITC,0.35); brain(x,540,780,1.1,[0.8+0.2*math.sin(t*3+i) for i in range(6)],t); sparks(x,540,780,1.0,t,a=0.6)
    x.restore()
    k=ease(lt/0.5)
    text(x,"믿었다?",290,400,96,c(GOLD,k),outline=c(INK,k),ow=12); text(x,"VS",540,400,64,c(CREAM,k),outline=c(INK,k),ow=10); text(x,"안 믿었다?",810,400,88,c(AMBER,k),outline=c(INK,k),ow=12)
    FX['bloom']=0.7
SCENES=[(0.0,T1,sc_hook),(T1,T2,sc_movie),(T2,T3,sc_store),(T3,T4,sc_power),(T4,T_BUT,sc_chart),(T_BUT,T6,sc_but),(T6,T7,sc_bill),
        (T7,T8,sc_scan),(T8,T9,sc_coffee),(T9,T10,sc_sleep),(T10,T_TW,sc_origin),(T_TW,T_END,sc_twist),(T_END,END,sc_end)]
Wh=fxkit.WHITE; Y=fxkit.YEL
CAPS=[(0.0,T1,[[("뇌",Y),(", ",Wh),("10%",Y),("만 써요?",Wh)]]),
 (T1,T2,[[("영화에선 나머지를 깨우면",Wh)],[("천재",Y),("가 되죠",Wh)]]),
 (T2,T3,[[("나머지 ",Wh),("90%",Y),("는",Wh)],[("잠든 창고라는 거예요",Wh)]]),
 (T3,T4,[[("근데 이 창고,",Wh)],[("전기",Y),("를 엄청 먹어요",Wh)]]),
 (T4,T_BUT,[[("몸무게는 2~3%인데,",Wh)],[("에너지는 ",Wh),("20%",Y),("나 쓰거든요",Wh)]]),
 (T6,T7,[[("안 쓰는 창고에",Wh)],[("이런 ",Wh),("전기세",Y),("를 낼까요?",Wh)]]),
 (T7,T8,[[("뇌를 찍어 보면, 하루 동안",Wh)],[("거의 ",Wh),("모든 곳",Y),("에 불이 켜져요",Wh)]]),
 (T8,T9,[[("커피 한 잔 따를 때도",Wh)],[("여기저기가 ",Wh),("같이",Y),(" 일하죠",Wh)]]),
 (T9,T10,[[("잠잘 때도",Wh)],[("뇌는 ",Wh),("안 쉬어요",Y)]]),
 (T10,T_TW,[[("백여 년 전, ",Wh),("능력의 일부",Y),("만",Wh)],[("쓴다는 말이 숫자로 부풀었던 거죠",Wh)]]),
 (T_TW,T_END,[[("10%만 쓰는 게 아니라,",Wh)],[("매일 다",Y),(" 쓰고 있었어요",Wh)]]),
 (T_END,END,[[("여러분, ",Wh),("10%설",Y)],[("믿었어요, 안 믿었어요?",Wh)]])]
NEXH=fxkit.NEXH; NX,NY=fxkit.NX,fxkit.NY
def nex_expr(t):
    if 0.3<=t<T1: return 'shock'
    if T6<=t<T7 or T_END<=t: return 'think'
    if T7<=t<T_END: return 'point'
    return 'idle'
def nex_off(t): return T_BUT<=t<T6 or T4<=t<T_BUT

def render(fs,x,f,t):
    FX.clear(); x.set_source_rgb(0,0,0); x.paint(); cur=None
    for i,(st,en,fn) in enumerate(SCENES):
        if st<=t<en: fn(x,t-st,t,en-st); cur=(i,st,fn); break
    fs.flush(); sc=to_np(fs)
    if FX.get('vol',0)>0:
        occ=np.clip((0.22-(sc@fxkit.LUMW))/0.12,0,1); sc=fxkit.volumetric(sc,occ,FX['sun'],w=FX['vol'],t=t)
    if FX.get('bloom',0)>0:
        em=None
        if cur and False:
            e2,ex=S(); ex.set_source_surface(EMIS,-W*(PAD-1)/2,-H*(PAD-1)/2); ex.paint(); e2.flush(); em=to_np(e2)*np.array([1.0,0.6,0.3],np.float32)*0.6
        sc=fxkit.bloom(sc,em,w=FX['bloom'])
    sc=fxkit.grade(sc); from_np(fs,sc)
    if cur and cur[0]>0 and t-cur[1]<0.22: x.set_source_rgba(*c(CREAM,0.45*(1-(t-cur[1])/0.22))); x.paint()
    x.set_source_surface(TOPS,0,0); x.paint()
    if t<T1: x.set_source_surface(SUB,0,0); x.paint_with_alpha(0.9)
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
    TOPS=top_label("알고 보면 다른 과학"); SUB=top_label("영화 속 그 이야기",265,34)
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
