# 풀스크린 다층 장면 렌더러 (폼페이 '용암이 아니었다' 편) — cairo + fxkit + 승인 자막.
# 공용 그리기 함수(c, ease, glow, text, person, stamp, rays, dust, embers, stars, waves ...)는 columbus/fs.py에서 가져온다.
import importlib.util, math, sys, subprocess, numpy as np, cairo
sys.path.insert(0,'/home/claude/ainex-media/toolkit/papercut')
import fxkit
_sp=importlib.util.spec_from_file_location('cb','/home/claude/ainex-media/toolkit/papercut/columbus/fs.py'); cb=importlib.util.module_from_spec(_sp); _sp.loader.exec_module(cb)
for _n in ['c','mix','ease','S','blur_surf','ell','rrect','vgrad','glow','text','person','dust','embers','rays','stamp','stars','pil2surf','top_label','load_nex','to_np','from_np','layer','paint_layer','cam_begin','PAD',
           'NAVY','CREAM','SAGE','AMBER','RED','ORANGE','INK','GOLD','W','H','FPS']:
    globals()[_n]=getattr(cb,_n)
END=38.0; N=int(END*FPS)
ASH=(0x8A,0x84,0x7C); ASH2=(0x5A,0x54,0x50); STONE=(0xC8,0xBC,0xA4); ROOF=(0xA8,0x50,0x3A); WALL=(0xE0,0xC8,0xA0)
T_79,T_RAIN,T_PUM,T_ROOF,T_PILE,T_BUT,T_MORN,T_NOT,T_CLOUD,T_FAST,T_MAP,T_TW,T_TW2,T_TW3,T_END=2.42,5.70,8.11,10.20,13.21,15.53,16.76,18.82,20.23,23.09,26.29,28.77,30.05,31.45,33.08
R=np.random.default_rng(7)
# ---------- 소품 ----------
def volcano(x,cx,by,w,h,col,cap=None):
    x.set_source_rgba(*col); x.move_to(cx-w,by); x.curve_to(cx-w*0.55,by-h*0.35,cx-w*0.25,by-h*0.95,cx-w*0.12,by-h); x.line_to(cx+w*0.12,by-h)
    x.curve_to(cx+w*0.25,by-h*0.95,cx+w*0.55,by-h*0.35,cx+w,by); x.close_path(); x.fill()
    if cap: x.set_source_rgba(*cap); x.move_to(cx-w*0.12,by-h); x.line_to(cx+w*0.12,by-h); x.line_to(cx+w*0.2,by-h*0.85); x.line_to(cx-w*0.2,by-h*0.85); x.close_path(); x.fill()
PLUME=[(R.uniform(-1,1),R.uniform(0,1),R.uniform(0.6,1.2),R.uniform(0,6)) for _ in range(46)]
def plume(x,cx,ty,t,height,k=1.0,col=ASH2,lit=None):
    # 화산 기둥: 아래는 좁고 위는 우산처럼 퍼짐, 뭉게뭉게 올라감
    for dx,fy,sz,ph in PLUME:
        f=(fy+t*0.06)%1.0; y=ty-height*f; spread=40+520*f**1.6
        r=(50+150*f)*sz; xx=cx+dx*spread+math.sin(t*0.8+ph)*12
        cc=mix(col,(0x2A,0x24,0x22),0.4*(1-f))
        x.set_source_rgba(*c(cc,0.85*k)); x.arc(xx,y,r,0,7); x.fill()
        if lit: x.set_source_rgba(*c(lit,0.18*k*(1-f))); x.arc(xx-r*0.2,y+r*0.25,r*0.7,0,7); x.fill()
def town(x,by,t,col=(0x1A,0x12,0x10),s=1.0,lights=0.0):
    rr=np.random.default_rng(3); X=-60
    while X<W+60:
        w=int(rr.integers(90,170)*s); h=int(rr.integers(120,240)*s)
        x.set_source_rgba(*c(col)); x.rectangle(X,by-h,w,h); x.fill()
        x.move_to(X-8,by-h); x.line_to(X+w/2,by-h-40*s); x.line_to(X+w+8,by-h); x.close_path(); x.fill()
        if rr.random()<0.25:   # 기둥 신전
            for i in range(4): x.rectangle(X+10+i*(w-20)/3.3,by-h-90*s,12*s,90*s); x.fill()
            x.move_to(X-10,by-h-90*s); x.line_to(X+w/2,by-h-130*s); x.line_to(X+w+10,by-h-90*s); x.close_path(); x.fill()
        if lights>0:
            for j in range(2):
                x.set_source_rgba(*c(AMBER,lights*(0.6+0.4*math.sin(t*3+X+j)))); x.rectangle(X+20+j*40*s,by-h+40*s,16*s,22*s); x.fill()
        X+=w+int(rr.integers(4,20))
STONES=[(R.uniform(-50,W+50),R.uniform(0,1),R.uniform(5,16),R.uniform(500,900),R.uniform(0,6)) for _ in range(140)]
def stonefall(x,t,k=1.0,col=STONE,speed=1.0,top=0,bottom=H):
    for sx,sy,r,v,ph in STONES:
        y=top+((sy*(bottom-top)+v*speed*t)%(bottom-top+60))-30; xx=sx+math.sin(ph)*10+0.15*(y-top)
        x.set_source_rgba(*c(col,0.9*k)); ell(x,xx,y,r,r*0.8,ph); x.fill()
        x.set_source_rgba(*c(INK,0.25*k)); x.arc(xx-r*0.3,y-r*0.2,r*0.25,0,7); x.fill()
ASHF=[(R.uniform(0,W),R.uniform(0,1),R.uniform(2,6),R.uniform(30,90),R.uniform(0,6)) for _ in range(160)]
def ashfall(x,t,k=1.0,col=(0xD8,0xD0,0xC4)):
    for sx,sy,r,v,ph in ASHF:
        y=(sy*H+v*t)%(H+20)-10; xx=sx+math.sin(t*0.9+ph)*25
        x.set_source_rgba(*c(col,0.6*k)); x.arc(xx,y,r,0,7); x.fill()
def pumice(x,cx,cy,r,t,k=1.0):
    x.save(); x.translate(cx,cy); x.rotate(0.15*math.sin(t*0.8))
    g=cairo.RadialGradient(-r*0.3,-r*0.3,r*0.1,0,0,r*1.1); g.add_color_stop_rgba(0,*c((0xF0,0xE8,0xD8),k)); g.add_color_stop_rgba(1,*c((0x9A,0x90,0x80),k)); x.set_source(g)
    x.move_to(r,0)
    for i in range(1,25): a=i/24*2*math.pi; rr=r*(1+0.12*math.sin(a*5)+0.06*math.sin(a*11)); x.line_to(rr*math.cos(a),rr*0.82*math.sin(a))
    x.close_path(); x.fill()
    rg=np.random.default_rng(5)
    for _ in range(38):
        a=rg.uniform(0,2*math.pi); d=rg.uniform(0,0.8)*r; hr=rg.uniform(4,14)*r/220
        x.set_source_rgba(*c((0x6A,0x60,0x56),0.8*k)); x.arc(d*math.cos(a),0.82*d*math.sin(a),hr,0,7); x.fill()
    x.restore()
CLOUD=[(R.uniform(0,1),R.uniform(0,1),R.uniform(0.6,1.3),R.uniform(0,6)) for _ in range(70)]
def surge(x,front,t,top=500,bottom=1250,k=1.0,dir_=1):
    # 화쇄류 구름: front(x좌표)까지 땅을 덮으며 굴러옴, 앞머리가 가장 높게 부풂
    for fx_,fy,sz,ph in CLOUD:
        xx=front-dir_*fx_*1400;
        if (dir_>0 and xx>front) or (dir_<0 and xx<front): continue
        near=1-fx_; y=bottom-(bottom-top)*fy*(0.5+0.5*near)+math.sin(t*1.5+ph)*10
        r=(90+120*near)*sz+8*math.sin(t*2+ph)
        x.set_source_rgba(*c(mix((0x4A,0x40,0x3A),(0x9A,0x8E,0x82),fy),0.95*k)); x.arc(xx+math.sin(t+ph)*14,y,r,0,7); x.fill()
        x.set_source_rgba(*c(ORANGE,0.22*k*(1-fy))); x.arc(xx,y+r*0.35,r*0.55,0,7); x.fill()
    x.set_source_rgba(*c((0x4A,0x40,0x3A),0.95*k))
    if dir_>0: x.rectangle(-300,bottom-60,front+300,H)
    else: x.rectangle(front,bottom-60,W+300,H)
    x.fill()
# ---------- 정적 레이어 ----------
def L_dusk(x):
    x.set_source(vgrad(-200,1200,[(0,c((0x14,0x0C,0x12))),(0.55,c((0x4A,0x1E,0x1A))),(0.85,c((0xC0,0x50,0x2A))),(1,c(AMBER))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
def L_bay(x):
    x.set_source(vgrad(1150,H,[(0,c((0x3A,0x2A,0x30))),(1,c((0x12,0x0E,0x14)))])); x.rectangle(-200,1150,W+400,H); x.fill()
LAY={}; EMIS=None
def build():
    global EMIS
    LAY['dusk']=[(layer(L_dusk,6),0.25),(layer(L_bay,2),0.55)]
    s,x=S(int(W*PAD),int(H*PAD)); x.translate(W*(PAD-1)/2,H*(PAD-1)/2); x.set_source_rgba(1,0.55,0.25,1); x.arc(560,560,110,0,7); x.fill(); EMIS=blur_surf(s,24)
FX={}
# ---------- 장면 ----------
def sc_hook(x,lt,t,dur):   # 노을 속 분화: 사람들이 떠올리는 '용암' 그림
    z=1.0+0.10*ease(lt/dur); px=-20*ease(lt/dur)
    far,mid=LAY['dusk']; paint_layer(x,far[0],far[1],z,px,0)
    cam_begin(x,z,px,0,0.6)
    plume(x,560,560,t,520,1.0,col=(0x3A,0x2A,0x28),lit=ORANGE)
    volcano(x,560,1180,620,640,c((0x2A,0x16,0x14)))
    for i,(dx,ln) in enumerate(((-60,380),(40,460),(110,300))):   # 통념 속 용암 줄기
        x.set_source_rgba(*c(ORANGE,0.85)); x.set_line_width(14-i*3); x.move_to(560+dx*0.2,560); x.curve_to(560+dx,700,560+dx*1.4,860,560+dx*1.8,560+ln+math.sin(t*3+i)*6); x.stroke()
    glow(x,560,560,200,ORANGE,0.6)
    x.restore()
    paint_layer(x,mid[0],mid[1],z,px,0)
    cam_begin(x,z,px,0,1.0); town(x,1240,t,lights=0.7); x.restore()
    embers(x,t,0.6)
    FX['vol']=1-ease((lt-1.6)/0.6); FX['bloom']=0.9; FX['sun']=(560+px*0.6,560)
def sc_erupt(x,lt,t,dur):   # 베수비오 기둥이 하늘로
    x.set_source(vgrad(0,H,[(0,c((0x1A,0x16,0x18))),(0.6,c((0x5A,0x44,0x3A))),(1,c((0x8A,0x6A,0x4A)))])); x.paint()
    z=1.04-0.04*ease(lt/dur); sh=math.sin(t*25)*2*(1-ease(lt/0.8))
    x.save(); x.translate(540,900+sh); x.scale(z,z); x.translate(-540,-900)
    k=ease(lt/1.2); plume(x,540,700,t,700*(0.5+0.5*k),1.0,col=(0x6A,0x62,0x5C),lit=(0xF0,0x90,0x50))
    volcano(x,540,1150,700,460,c((0x30,0x22,0x1E)))
    glow(x,540,690,160,ORANGE,0.5)
    text(x,"베수비오 화산",540,1060,50,c(CREAM),outline=c(INK),ow=8)
    x.restore()
    x.set_source_rgba(*c((0x2A,0x1C,0x18))); x.rectangle(0,1140,W,H); x.fill()
    dust(x,t,STONE,0.3)
def sc_rain(x,lt,t,dur):   # 돌비 → 부석 클로즈업
    x.set_source(vgrad(0,H,[(0,c((0x22,0x1E,0x1E))),(1,c((0x5A,0x4C,0x40)))])); x.paint()
    split=T_PUM-T_RAIN
    if lt<split:
        z=1.0+0.06*ease(lt/split); x.save(); x.translate(540,1000); x.scale(z,z); x.translate(-540,-1000)
        stonefall(x,t,0.6,speed=0.7); town(x,1200,t,col=(0x3A,0x2C,0x26),s=1.15); stonefall(x,t+3,1.0,speed=1.1)
        x.restore()
    else:
        l2=lt-split; k=ease(l2/0.4)
        stonefall(x,t,0.4,speed=0.5)
        glow(x,540,700,500,AMBER,0.22*k); pumice(x,540,700,230*(0.7+0.3*k),t,k)
        text(x,"부석",540,1030,84,c(GOLD,k),outline=c(INK,k),ow=10)
        text(x,"구멍 숭숭, 물에 뜨는 가벼운 돌",540,1100,38,c(CREAM,k),bold=False,outline=c(INK,k),ow=6)
def house(x,cx,by,w,h,t,collapse=0.0):
    x.set_source_rgba(*c(WALL)); x.rectangle(cx-w/2,by-h,w,h); x.fill()
    x.set_source_rgba(*c((0xB8,0x98,0x70))); x.rectangle(cx-w/2,by-h,w,26); x.fill()
    for i in range(3): x.set_source_rgba(*c((0x9A,0x3A,0x2A),0.85)); x.rectangle(cx-w/2+30+i*(w-60)/3,by-h+70,(w-60)/3-20,h*0.35); x.fill()   # 붉은 벽화 칸
    # 지붕: 무너지며 기울어 내려옴
    x.save(); x.translate(cx-w/2,by-h); x.rotate(0.35*collapse); x.translate(0,collapse*h*0.35)
    x.set_source_rgba(*c(ROOF)); x.move_to(-30,0); x.line_to(w/2,-110); x.line_to(w+30,0); x.close_path(); x.fill()
    x.set_source_rgba(*c(STONE));
    for i in range(14): ell(x,40+i*(w-60)/13,-40-30*math.sin(i),14,10); x.fill()
    x.restore()
def sc_roof(x,lt,t,dur):   # 집 단면: 지붕 무너짐, 안에 숨은 사람들
    x.set_source(vgrad(0,H,[(0,c((0x1C,0x18,0x18))),(1,c((0x44,0x38,0x30)))])); x.paint()
    stonefall(x,t,0.5,speed=0.9,bottom=760)
    z=1.0+0.08*ease(lt/dur); sh=math.sin(t*31)*3*ease((lt-0.4)/0.3)*(1-ease((lt-1.4)/0.5))
    x.save(); x.translate(540,900+sh); x.scale(z,z); x.translate(-540,-900)
    col=ease((lt-0.4)/0.9); house(x,540,1180,820,520,t,col)
    for i,(px_,hh) in enumerate(((330,300),(450,260),(620,320),(760,240))): person(x,px_,1180,hh,c((0x14,0x0E,0x0C)),arm=-0.6+0.05*math.sin(t*4+i))
    if col>0.3:
        for i in range(10): x.set_source_rgba(*c(STONE,0.9)); ell(x,200+i*70,1180-20-8*(i%3),22,14,i); x.fill()
    x.restore()
    dust(x,t,STONE,0.45)
def sc_pile(x,lt,t,dur):   # 밤새 쌓이는 층 (단면, 줄마다 솟아오름)
    x.set_source(vgrad(0,H,[(0,c((0x08,0x0A,0x14))),(1,c((0x22,0x1E,0x22)))])); x.paint(); stars(x,t,0.3)
    z=1.0+0.05*ease(lt/dur); x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    town(x,1180,t,col=(0x2A,0x22,0x20),s=1.2,lights=0.35)
    for i in range(6):   # 층마다 차례로 솟음
        k=ease((lt-i*0.32)/0.35)
        if k<=0: continue
        y=1180-i*70*k-70*k
        x.set_source_rgba(*c(mix(STONE,(0x8A,0x80,0x74),i/6),0.95)); x.move_to(-50,1180-i*70)
        for X in range(-50,W+60,40): x.line_to(X,y+6*math.sin(X/60+i))
        x.line_to(W+60,1180-i*70); x.close_path(); x.fill()
    x.restore()
    x.set_source_rgba(*c((0x6A,0x60,0x56))); x.rectangle(0,1170,W,H); x.fill()
    stonefall(x,t,0.6,speed=0.8,bottom=1180); FX['bloom']=0.5
def sc_but(x,lt,t,dur):
    x.set_source_rgba(*c((0x5A,0x10,0x10))); x.paint(); rays(x,540,900,t,RED,n=16,a=0.35,spd=0.5)
    g=cairo.RadialGradient(540,900,0,540,900,1100); g.add_color_stop_rgba(0,*c(INK,0)); g.add_color_stop_rgba(1,*c(INK,0.85)); x.set_source(g); x.paint()
    k=ease(lt/0.25); sc=1.25-0.25*k
    x.save(); x.translate(540,900); x.scale(sc,sc); x.translate(-540,-900)
    text(x,"그런데 말이죠",540+math.sin(t*40)*3*(1-k),930,130,c(CREAM,k),outline=c(INK,k),ow=14); x.restore()
def sc_morning(x,lt,t,dur):   # 다음 날 아침, 산에서 내려온 건 → 용암 ✕ (부정 한 마디: 효과 끄고 주인공만)
    x.set_source(vgrad(0,H,[(0,c((0x3A,0x34,0x3A))),(0.7,c((0xA0,0x86,0x70))),(1,c((0xC8,0xA4,0x7A)))])); x.paint()
    z=1.0+0.08*ease(lt/dur); x.save(); x.translate(540,800); x.scale(z,z); x.translate(-540,-800)
    plume(x,540,520,t,500,0.9,col=(0x7A,0x72,0x6A))
    volcano(x,540,1150,720,620,c((0x3A,0x2C,0x28)))
    split=T_NOT-T_MORN
    if lt<split:   # 무언가 내려온다: 물음표
        k=ease(lt/0.5); text(x,"?",780,700,200,c(AMBER,k),outline=c(INK,k),ow=12)
    else:
        k=ease((lt-split)/0.3)
        x.set_source_rgba(*c(ORANGE,0.9)); x.set_line_width(26)
        x.move_to(540,560); x.curve_to(500,700,600,820,560,980); x.stroke()
        x.set_source_rgba(*c(RED,k)); x.set_line_width(30); x.move_to(380,640); x.line_to(720,960); x.move_to(720,640); x.line_to(380,960); x.stroke()
        text(x,"용암",540,1060,72,c(CREAM,k),outline=c(INK,k),ow=10)
    x.restore()
    x.set_source_rgba(*c((0x2A,0x20,0x1C))); x.rectangle(0,1140,W,H); x.fill()
def sc_cloud(x,lt,t,dur):   # 뜨거운 가스+화산재 구름이 마을 쪽으로 굴러옴
    x.set_source(vgrad(0,H,[(0,c((0x2A,0x22,0x22))),(1,c((0x6A,0x4A,0x34)))])); x.paint()
    z=1.0+0.12*ease(lt/dur); sh=math.sin(t*19)*3
    x.save(); x.translate(540,900+sh); x.scale(z,z); x.translate(-540,-900)
    volcano(x,180,1100,520,560,c((0x3A,0x2C,0x28)))
    town(x,1200,t,col=(0x22,0x18,0x14),s=1.0)
    front=-200+1500*ease(lt/dur*1.1); surge(x,front,t,top=330,bottom=1230)
    x.restore()
    ashfall(x,t,0.5,col=(0xB0,0xA8,0x9C)); embers(x,t,0.4)
    kl=ease((lt-0.5)/0.4)
    text(x,"뜨거운 가스 + 화산재",540,420,62,c(AMBER,kl),outline=c(INK,kl),ow=10)
def sc_map(x,lt,t,dur):   # 지도 1컷: 구름은 폼페이를 덮고, 용암은 못 옴
    x.set_source(vgrad(0,H,[(0,c((0x10,0x16,0x22))),(1,c(NAVY))])); x.paint()
    z=1.0+0.04*ease(lt/dur); x.save(); x.translate(540,700); x.scale(z,z); x.translate(-540,-700)
    text(x,"서기 79년, 폼페이를 덮은 것",540,290,52,c(CREAM),outline=c(INK),ow=8)
    x.set_source_rgba(*c((0x1E,0x40,0x5A))); rrect(x,70,340,940,760,30); x.fill()   # 바다(나폴리 만)
    x.save(); rrect(x,70,340,940,760,30); x.clip()
    x.set_source_rgba(*c((0xC8,0xB8,0x96)))   # 육지
    x.move_to(1010,340); x.line_to(360,340); x.curve_to(420,500,560,560,520,700); x.curve_to(500,820,640,900,620,1100); x.line_to(1010,1100); x.close_path(); x.fill()
    text(x,"나폴리 만",250,820,40,c(CREAM,0.85),bold=False)
    vx,vy=780,560; px_,py_=690,900
    x.set_source_rgba(*c((0x6A,0x4A,0x3A))); x.arc(vx,vy,70,0,7); x.fill(); x.set_source_rgba(*c((0x3A,0x26,0x1E))); x.arc(vx,vy,26,0,7); x.fill()
    
    # 화산재 구름: 화산에서 퍼져 폼페이를 덮음
    kc=ease(lt/1.8); rad=60+300*kc
    g=cairo.RadialGradient(vx,vy,10,vx,vy,rad); g.add_color_stop_rgba(0,*c((0x3A,0x32,0x2E),0.95)); g.add_color_stop_rgba(0.85,*c((0x5A,0x50,0x48),0.85)); g.add_color_stop_rgba(1,*c((0x5A,0x50,0x48),0))
    x.save(); x.translate(vx,vy); x.rotate(1.3); x.scale(1.25,0.8); x.translate(-vx,-vy); x.set_source(g); x.arc(vx,vy,rad,0,7); x.fill(); x.restore()
    text(x,"베수비오",vx+40,vy-90,44,c(CREAM),outline=c(INK),ow=7)
    kt=ease((lt-0.6)/0.4); text(x,"화산재 구름",vx-150,vy-20,40,c(CREAM,kt),outline=c(INK,kt),ow=6)
    # 용암: 산자락에서 멈춤
    kl=ease((lt-(T_MAP-T_FAST))/0.5)
    if kl>0:
        x.set_source_rgba(*c(ORANGE,0.95*kl)); x.set_line_width(16); x.move_to(vx-10,vy+60); x.curve_to(vx-20,vy+100,vx-30,vy+120,vx-36,vy+150); x.stroke()
        x.set_source_rgba(*c(RED,kl)); x.set_line_width(12); x.move_to(vx-70,vy+180); x.line_to(vx-10,vy+240); x.move_to(vx-10,vy+180); x.line_to(vx-70,vy+240); x.stroke()
        text(x,"용암은 여기까지",vx-90,vy+225,38,c(ORANGE,kl),outline=c(INK,kl),ow=6,anchor="r")
    x.set_source_rgba(*c(RED)); x.arc(px_,py_,18*(1+0.15*math.sin(t*5)),0,7); x.fill()
    text(x,"폼페이",px_+30,py_+60,52,c(GOLD),outline=c(INK),ow=8,anchor='l')
    x.restore()
    x.set_source_rgba(*c(CREAM,0.5)); x.set_line_width(4); rrect(x,70,340,940,760,30); x.stroke()
    x.restore()
    text(x,"출처: Scientific American·National Geographic·History.com",540,1130,24,c(CREAM,0.55),bold=False)
def sc_twist(x,lt,t,dur):   # 반전: 재에 덮인 도시, 불 ✕ / 재 ✓
    x.set_source(vgrad(0,H,[(0,c((0x30,0x2C,0x2C))),(1,c((0x7A,0x72,0x6A)))])); x.paint()
    z=1.0+0.08*ease(lt/dur); x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    volcano(x,540,1000,700,420,c((0x4A,0x40,0x3C)))
    town(x,1180,t,col=(0x5A,0x52,0x4C),s=1.1)
    x.set_source_rgba(*c((0xB8,0xB0,0xA6))); x.move_to(-50,1180)
    for X in range(-50,W+60,40): x.line_to(X,1120+10*math.sin(X/70))
    x.line_to(W+60,1180); x.line_to(W+60,H); x.line_to(-50,H); x.close_path(); x.fill()
    k1=ease((lt-(T_TW2-T_TW))/0.3); k2=ease((lt-(T_TW3-T_TW))/0.3)
    if k1>0:
        stamp(x,540,480,-0.08,0.95,"흐르는 불",k1,col=ORANGE)
        x.save(); x.translate(540,480); x.rotate(-0.08); x.set_source_rgba(*c(RED,k1)); x.set_line_width(16); x.move_to(-240*k1,0); x.line_to(240*k1,0); x.stroke(); x.restore()
    if k2>0: glow(x,540,800,300,RED,0.25*k2); stamp(x,540,800,0.06,1.4-0.3*k2,"재",k2,col=RED)
    x.restore()
    ashfall(x,t,0.9)
def sc_end(x,lt,t,dur):
    z=1.08-0.06*ease(lt/dur); px=30-30*ease(lt/dur)
    far,mid=LAY['dusk']; paint_layer(x,far[0],far[1],z,px,0)
    cam_begin(x,z,px,0,0.6); plume(x,560,560,t,420,0.7); volcano(x,560,1180,620,640,c((0x2A,0x16,0x14))); x.restore()
    paint_layer(x,mid[0],mid[1],z,px,0)
    cam_begin(x,z,px,0,1.0); town(x,1240,t,lights=0.5); x.restore()
    k=ease(lt/0.5)
    text(x,"알았다?",290,330,96,c(GOLD,k),outline=c(INK,k),ow=12); text(x,"VS",540,330,64,c(CREAM,k),outline=c(INK,k),ow=10); text(x,"몰랐다?",800,330,96,c(AMBER,k),outline=c(INK,k),ow=12)
    ashfall(x,t,0.4); FX['bloom']=0.6
SCENES=[(0.0,T_79,sc_hook),(T_79,T_RAIN,sc_erupt),(T_RAIN,T_ROOF,sc_rain),(T_ROOF,T_PILE,sc_roof),(T_PILE,T_BUT,sc_pile),(T_BUT,T_MORN,sc_but),
        (T_MORN,T_CLOUD,sc_morning),(T_CLOUD,T_FAST,sc_cloud),(T_FAST,T_TW,sc_map),(T_TW,T_END,sc_twist),(T_END,END,sc_end)]
Wh=fxkit.WHITE; Y=fxkit.YEL
CAPS=[(0.0,T_79,[[("폼페이,",Wh)],[("용암",Y),("에 묻혔다고요?",Wh)]]),
 (T_79,T_RAIN,[[("서기 ",Wh),("79년",Y),(",",Wh)],[("베수비오 화산이 터졌어요",Wh)]]),
 (T_RAIN,T_PUM,[[("처음엔 하늘에서",Wh)],[("돌",Y),("이 쏟아졌죠",Wh)]]),
 (T_PUM,T_ROOF,[[("스펀지처럼 가벼운",Wh)],[("부석",Y),("이요",Wh)]]),
 (T_ROOF,T_PILE,[[("지붕이 무너지고,",Wh)],[("사람들은 ",Wh),("집 안",Y),("에 숨었어요",Wh)]]),
 (T_PILE,T_BUT,[[("밤새",Y),(" 쌓이고, 또 쌓였죠",Wh)]]),
 (T_MORN,T_NOT,[[("다음 날 아침",Y)],[("산에서 내려온 건,",Wh)]]),
 (T_NOT,T_CLOUD,[[("용암",Y),("이 아니었어요",Wh)]]),
 (T_CLOUD,T_FAST,[[("뜨거운 가스와 화산재가",Wh)],[("섞인 ",Wh),("구름",Y),("이었죠",Wh)]]),
 (T_FAST,T_MAP,[[("자동차보다 빠르게,",Wh)],[("도시를 ",Wh),("통째로",Y),(" 덮었어요",Wh)]]),
 (T_MAP,T_TW,[[("용암은 ",Wh),("폼페이까지",Y)],[("오지도 않았어요",Wh)]]),
 (T_TW,T_TW2,[[("폼페이를 끝낸 건,",Wh)]]),
 (T_TW2,T_TW3,[[("흐르는 불",Y),("이 아니라",Wh)]]),
 (T_TW3,T_END,[[("하늘에서 내린 ",Wh),("재",Y),("였어요",Wh)]]),
 (T_END,END,[[("여러분, ",Wh),("용암",Y),("인 줄",Wh)],[("알았어요, 몰랐어요?",Wh)]])]
NEXH=fxkit.NEXH; NX,NY=fxkit.NX,fxkit.NY
def nex_expr(t):
    if 0.3<=t<T_79: return 'shock'
    if T_PILE<=t<T_BUT or T_MORN<=t<T_NOT or T_END<=t: return 'think'
    if T_FAST<=t<T_END: return 'point'
    if T_NOT<=t<T_FAST: return 'shock'
    return 'idle'
def nex_off(t): return T_BUT<=t<T_MORN or T_PUM<=t<T_ROOF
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
    if t<T_79: x.set_source_surface(SUB,0,0); x.paint_with_alpha(0.9)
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
    TOPS=top_label("알고 보면 다른 사건"); SUB=top_label("서기 79년 · 폼페이",265,34)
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
