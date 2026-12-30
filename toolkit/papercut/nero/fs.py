# 풀스크린 다층 장면 렌더러 (네로 '바이올린은 없었다' 편) — cairo + fxkit + 승인 자막.
# 공용 그리기 함수(c, ease, glow, text, person, stamp, rays, dust, embers, stars, waves ...)는 columbus/fs.py에서 가져온다.
import importlib.util, math, sys, subprocess, numpy as np, cairo
sys.path.insert(0,'/home/claude/ainex-media/toolkit/papercut')
import fxkit
_sp=importlib.util.spec_from_file_location('cb','/home/claude/ainex-media/toolkit/papercut/columbus/fs.py'); cb=importlib.util.module_from_spec(_sp); _sp.loader.exec_module(cb)
for _n in ['c','mix','ease','S','blur_surf','ell','rrect','vgrad','glow','text','person','dust','embers','rays','stamp','stars','pil2surf','top_label','load_nex','to_np','from_np','layer','paint_layer','cam_begin','PAD',
           'NAVY','CREAM','SAGE','AMBER','RED','ORANGE','INK','GOLD','W','H','FPS']:
    globals()[_n]=getattr(cb,_n)
END=41.8; N=int(END*FPS)
STONE=(0xC8,0xBC,0xA4); ROOF=(0xA8,0x50,0x3A); WALL=(0xE0,0xC8,0xA0); MARBLE=(0xE8,0xE0,0xD0)
T_ROME,T_DAYS,T_RUM,T_EMP,T_BUT,T_NOV,T_THOU,T_AWAY,T_NOTR,T_ANT,T_BACK,T_SONG,T_TAC,T_TW,T_TW2,T_END=3.42,6.52,8.73,10.77,13.11,14.14,16.95,20.28,21.72,23.55,25.86,30.08,31.09,33.85,35.29,37.13
_pp=importlib.util.spec_from_file_location('pp','/home/claude/ainex-media/toolkit/papercut/pompeii/fs.py'); pp=importlib.util.module_from_spec(_pp); _pp.loader.exec_module(pp)
town=pp.town; ashfall=pp.ashfall
R=np.random.default_rng(9)
FL=[(R.uniform(-40,W+40),R.uniform(0.5,1.3),R.uniform(0,6)) for _ in range(34)]
def flames(x,by,t,k=1.0,hmax=380):
    for fx_,sz,ph in FL:
        h=hmax*sz*(0.75+0.25*math.sin(t*7+ph))*k; w=70*sz
        for col,s_ in ((RED,1.0),(ORANGE,0.72),(GOLD,0.42)):
            hh=h*s_; ww=w*s_; xx=fx_+math.sin(t*5+ph)*8*s_
            x.set_source_rgba(*c(col,0.9)); x.move_to(xx-ww,by); x.curve_to(xx-ww,by-hh*0.5,xx-ww*0.2,by-hh*0.7,xx+math.sin(t*6+ph)*ww*0.4,by-hh)
            x.curve_to(xx+ww*0.2,by-hh*0.7,xx+ww,by-hh*0.5,xx+ww,by); x.close_path(); x.fill()
SMK=[(R.uniform(0,W),R.uniform(0,1),R.uniform(80,200),R.uniform(0,6)) for _ in range(30)]
def smoke(x,t,k=1.0,top=100,bottom=1100,col=(0x2A,0x20,0x20)):
    for sx,sy,r,ph in SMK:
        f=(sy+t*0.05)%1.0; y=bottom-(bottom-top)*f; xx=sx+math.sin(t*0.6+ph)*40+f*80
        x.set_source_rgba(*c(col,0.55*k*(1-f*0.6))); x.arc(xx,y,r*(0.6+0.6*f),0,7); x.fill()
def rome(x,by,t,col=(0x1A,0x10,0x0E),s=1.0,lights=0.0):
    town(x,by,t,col=col,s=s,lights=lights)
    # 콜로세움 같은 아치 건물 대신 언덕 위 신전 하나(특정 건물 묘사 아님)
def lyre(x,cx,cy,s,col,k=1.0):
    x.save(); x.translate(cx,cy); x.scale(s,s); x.set_source_rgba(*c(col,k)); x.set_line_width(14)
    x.move_to(-60,60); x.curve_to(-110,-20,-70,-110,-50,-140); x.move_to(60,60); x.curve_to(110,-20,70,-110,50,-140); x.stroke()
    x.move_to(-75,-120); x.line_to(75,-120); x.stroke(); x.rectangle(-70,50,140,26); x.fill()
    x.set_line_width(3)
    for i in range(5): xx=-36+i*18; x.move_to(xx,-120); x.line_to(xx,52); x.stroke()
    x.restore()
def violin(x,cx,cy,s,col=(0x9A,0x4A,0x22),k=1.0,rot=0.0):
    x.save(); x.translate(cx,cy); x.rotate(rot); x.scale(s,s)
    x.set_source_rgba(*c(col,k)); ell(x,0,70,110,95); x.fill(); ell(x,0,-60,90,80); x.fill(); x.rectangle(-60,-10,120,30); x.fill()
    x.set_source_rgba(*c((0x2A,0x16,0x10),k)); x.rectangle(-14,-300,28,240); x.fill(); ell(x,0,-310,22,26); x.fill()
    x.set_source_rgba(*c(INK,k)); x.set_line_width(6); x.move_to(-40,30); x.curve_to(-60,0,-20,-10,-40,-30); x.stroke(); x.move_to(40,30); x.curve_to(60,0,20,-10,40,-30); x.stroke()
    x.set_source_rgba(*c(CREAM,0.8*k)); x.set_line_width(2)
    for i in range(4): x.move_to(-9+i*6,-300); x.line_to(-9+i*6,100); x.stroke()
    x.restore()
def bigX(x,cx,cy,r,k,col=RED,lw=30):
    x.set_source_rgba(*c(col,k)); x.set_line_width(lw); x.set_line_cap(cairo.LINE_CAP_ROUND)
    x.move_to(cx-r*k,cy-r*k); x.line_to(cx+r*k,cy+r*k); x.move_to(cx+r*k,cy-r*k); x.line_to(cx-r*k,cy+r*k); x.stroke()
def night_bg(x,top=(0x14,0x0A,0x10),mid=(0x5A,0x1A,0x12),bot=(0xC8,0x50,0x20)):
    x.set_source(vgrad(0,H,[(0,c(top)),(0.55,c(mid)),(1,c(bot))])); x.paint()
LAY={}; EMIS=None
def L_sky(x): x.set_source(vgrad(-200,1300,[(0,c((0x12,0x08,0x10))),(0.6,c((0x5A,0x18,0x12))),(1,c((0xE0,0x70,0x2A)))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
def L_hill(x):
    x.set_source_rgba(*c((0x22,0x10,0x0E))); x.move_to(-200,1250); x.curve_to(200,1050,500,1120,800,1060); x.curve_to(1000,1020,1200,1100,1300,1250); x.line_to(1300,H+200); x.line_to(-200,H+200); x.close_path(); x.fill()
def build():
    global EMIS
    LAY['sky']=[(layer(L_sky,6),0.25),(layer(L_hill,2),0.55)]
    s,x=S(int(W*PAD),int(H*PAD)); x.translate(W*(PAD-1)/2,H*(PAD-1)/2); x.set_source_rgba(1,0.5,0.2,1); x.rectangle(0,900,W,300); x.fill(); EMIS=blur_surf(s,30)
FX={}
def sc_hook(x,lt,t,dur):   # 불타는 로마 + 언덕 위 바이올린 켜는 황제 실루엣 (통념 그림)
    z=1.0+0.10*ease(lt/dur); px=-20*ease(lt/dur)
    far,mid=LAY['sky']; paint_layer(x,far[0],far[1],z,px,0)
    cam_begin(x,z,px,0,0.6); smoke(x,t,0.8,top=150,bottom=1000); rome(x,1150,t,col=(0x20,0x10,0x0C),s=1.1); flames(x,1150,t,0.9,300); x.restore()
    paint_layer(x,mid[0],mid[1],z,px,0)
    cam_begin(x,z,px,0,1.0)
    person(x,760,1080,330,c((0x0A,0x06,0x06)),arm=-1.2+0.15*math.sin(t*6))
    violin(x,700,800,0.42,col=(0x0A,0x06,0x06),rot=-0.9)
    x.set_source_rgba(*c((0x0A,0x06,0x06))); x.set_line_width(6); x.move_to(640+math.sin(t*6)*40,700); x.line_to(860+math.sin(t*6)*40,880); x.stroke()   # 활
    for i in range(3):   # 음표
        f=((t*0.5+i/3)%1); text(x,"♪",820+i*40+f*60,760-f*260,60,c(GOLD,0.9*(1-f)),outline=c(INK,0.6*(1-f)),ow=4)
    x.restore(); embers(x,t,0.8)
    FX['vol']=1-ease((lt-1.6)/0.6); FX['bloom']=0.9; FX['sun']=(540+px*0.6,1000)
def sc_fire(x,lt,t,dur):   # 64년 로마 큰불: 가까운 거리, 지붕 위 불길
    night_bg(x)
    z=1.04+0.06*ease(lt/dur); sh=math.sin(t*23)*2
    x.save(); x.translate(540,900+sh); x.scale(z,z); x.translate(-540,-900)
    smoke(x,t,0.9,top=100,bottom=900)
    rome(x,1000,t,col=(0x3A,0x1A,0x12),s=0.8); flames(x,1000,t,0.6,220)
    rome(x,1200,t,col=(0x14,0x0A,0x08),s=1.3); flames(x,1200,t+1.3,1.0,360)
    x.restore(); embers(x,t,0.9); FX['bloom']=0.7
def sc_days(x,lt,t,dur):   # 며칠 동안 활활: 해와 달이 바뀌는 하늘, 줄마다 번지는 불
    night_bg(x,(0x10,0x08,0x10),(0x40,0x14,0x10),(0x9A,0x3A,0x18))
    for i in range(3):  # 하늘에 해/달이 지나감 = 며칠
        f=(lt/dur*1.6+i/3)%1; ang=math.pi*(1-f); cx=540+460*math.cos(ang); cy=820-520*math.sin(ang)
        glow(x,cx,cy,60,GOLD if i%2==0 else CREAM,0.6); x.set_source_rgba(*c(GOLD if i%2==0 else CREAM,0.9)); x.arc(cx,cy,34,0,7); x.fill()
    z=1.0+0.05*ease(lt/dur); x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    for r in range(4):
        k=ease((lt-r*0.45)/0.5); by=880+r*110
        rome(x,by,t,col=mix((0x40,0x20,0x18),(0x10,0x08,0x06),r/3),s=0.6+0.25*r)
        if k>0: flames(x,by,t+r,k*(0.5+0.2*r),160+60*r)
    x.restore(); smoke(x,t,0.5,top=100,bottom=700); embers(x,t,0.7); FX['bloom']=0.6
def sc_rumor(x,lt,t,dur):   # 소문: 수군대는 사람들 → 무대 위 노래하는 황제(상상)
    x.set_source(vgrad(0,H,[(0,c((0x1A,0x12,0x1A))),(1,c((0x4A,0x2A,0x22)))])); x.paint()
    split=T_EMP-T_RUM
    if lt<split:
        z=1.0+0.06*ease(lt/split); x.save(); x.translate(540,1000); x.scale(z,z); x.translate(-540,-1000)
        rome(x,900,t,col=(0x3A,0x22,0x1C),s=0.9); flames(x,900,t,0.4,140)
        for i,(px_,hh) in enumerate(((200,340),(360,300),(560,360),(740,320),(900,290))):
            person(x,px_,1200,hh,c((0x10,0x0A,0x0A)),arm=-0.3+0.1*math.sin(t*3+i))
        for i,(bx,by) in enumerate(((280,760),(650,720),(860,800))):   # 말풍선
            k=ease((lt-0.3*i)/0.3); x.set_source_rgba(*c(CREAM,0.92*k)); ell(x,bx,by,90,60); x.fill()
            x.move_to(bx-20,by+50); x.line_to(bx-40,by+95); x.line_to(bx+10,by+55); x.fill()
            text(x,"쉿…",bx,by+16,44,c(INK,k))
        x.restore()
    else:
        l2=lt-split; k=ease(l2/0.4); z=1.0+0.08*ease(l2/(dur-split))
        x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
        glow(x,540,760,420,ORANGE,0.35*k)
        x.set_source_rgba(*c((0x3A,0x22,0x18))); x.rectangle(150,1080,780,60); x.fill()   # 무대
        for cx in (200,880): x.set_source_rgba(*c(MARBLE,0.85)); x.rectangle(cx-24,600,48,480); x.fill()
        person(x,540,1080,380,c((0x10,0x08,0x08)),arm=-1.0+0.1*math.sin(t*5))
        lyre(x,610,840,0.7,(0x10,0x08,0x08))
        for i in range(4):
            f=((t*0.6+i/4)%1); text(x,"♪",620+i*50+f*90,700-f*300,64,c(GOLD,0.9*(1-f)*k),outline=c(INK,0.5*(1-f)*k),ow=4)
        x.restore()
        text(x,"소문",540,420,96,c(AMBER,k),outline=c(INK,k),ow=12)
    embers(x,t,0.4)
def sc_but(x,lt,t,dur):
    x.set_source_rgba(*c((0x5A,0x10,0x10))); x.paint(); rays(x,540,900,t,RED,n=16,a=0.35,spd=0.5)
    g=cairo.RadialGradient(540,900,0,540,900,1100); g.add_color_stop_rgba(0,*c(INK,0)); g.add_color_stop_rgba(1,*c(INK,0.85)); x.set_source(g); x.paint()
    k=ease(lt/0.25); sc=1.25-0.25*k
    x.save(); x.translate(540,900); x.scale(sc,sc); x.translate(-540,-900)
    text(x,"그런데 말이죠",540+math.sin(t*40)*3*(1-k),930,130,c(CREAM,k),outline=c(INK,k),ow=14); x.restore()
def sc_noviolin(x,lt,t,dur):   # 바이올린 ✕ (부정 한 마디: 효과 끄고 주인공만)
    x.set_source(vgrad(0,H,[(0,c((0x1A,0x16,0x1E))),(1,c((0x3A,0x2A,0x26)))])); x.paint()
    z=1.0+0.06*ease(lt/dur); x.save(); x.translate(540,750); x.scale(z,z); x.translate(-540,-750)
    glow(x,540,720,360,AMBER,0.18); violin(x,540,780,1.25,rot=0.25+0.03*math.sin(t*2))
    k=ease((lt-0.5)/0.3); bigX(x,540,700,300,k)
    x.restore()
    text(x,"서기 64년",540,330,64,c(CREAM),outline=c(INK),ow=8)
def sc_thousand(x,lt,t,dur):   # 활로 켜는 악기는 천 년 뒤: 모래시계 + 활 악기 등장
    x.set_source(vgrad(0,H,[(0,c((0x12,0x18,0x26))),(1,c(NAVY))])); x.paint(); stars(x,t,0.4)
    z=1.0+0.05*ease(lt/dur); x.save(); x.translate(540,800); x.scale(z,z); x.translate(-540,-800)
    # 모래시계(왼쪽)
    hx,hy=300,760; fr=min(1,lt/dur*1.1)
    x.set_source_rgba(*c(CREAM,0.9)); x.set_line_width(8); x.move_to(hx-110,hy-200); x.line_to(hx+110,hy-200); x.line_to(hx+10,hy); x.line_to(hx+110,hy+200); x.line_to(hx-110,hy+200); x.line_to(hx-10,hy); x.close_path(); x.stroke()
    x.set_source_rgba(*c(GOLD,0.95)); top=(1-fr)
    x.move_to(hx-100*top,hy-30-170*top); x.line_to(hx+100*top,hy-30-170*top); x.line_to(hx,hy-10); x.close_path(); x.fill()
    x.move_to(hx-100*fr,hy+195); x.line_to(hx+100*fr,hy+195); x.line_to(hx,hy+195-170*fr); x.close_path(); x.fill()
    x.rectangle(hx-3,hy-10,6,200); x.fill()
    # 활 악기(오른쪽) 서서히 등장
    k=ease((lt-1.0)/0.6)
    if k>0:
        violin(x,760,800,0.85*k+0.01,k=k,rot=-0.2)
        x.set_source_rgba(*c(CREAM,k)); x.set_line_width(6); x.move_to(600,560+math.sin(t*4)*20); x.line_to(960,980+math.sin(t*4)*20); x.stroke()
    x.restore()
    kt=ease(lt/0.4); text(x,"약 천 년 뒤",540,380,96,c(GOLD,kt),outline=c(INK,kt),ow=12)
def sc_map(x,lt,t,dur):   # 지도 1컷: 로마 vs 안티움(바닷가 별장)
    x.set_source(vgrad(0,H,[(0,c((0x10,0x16,0x22))),(1,c(NAVY))])); x.paint()
    z=1.0+0.04*ease(lt/dur); x.save(); x.translate(540,700); x.scale(z,z); x.translate(-540,-700)
    text(x,"서기 64년 7월, 불이 났을 때",540,290,52,c(CREAM),outline=c(INK),ow=8)
    x.set_source_rgba(*c((0x1E,0x40,0x5A))); rrect(x,70,340,940,760,30); x.fill()   # 바다(티레니아해)
    x.save(); rrect(x,70,340,940,760,30); x.clip()
    x.set_source_rgba(*c((0xC8,0xB8,0x96)))   # 육지: 오른쪽 위, 해안선은 왼쪽 위→오른쪽 아래
    x.move_to(1010,340); x.line_to(300,340); x.curve_to(380,470,470,560,520,660); x.curve_to(560,760,600,850,700,960); x.curve_to(780,1040,860,1080,1010,1100); x.close_path(); x.fill()
    text(x,"바다",260,900,44,c(CREAM,0.8),bold=False)
    x.set_source_rgba(*c((0x5A,0x8A,0xB0))); x.set_line_width(6); x.move_to(720,420); x.curve_to(640,500,600,560,560,640); x.stroke()   # 강
    rx,ry=700,520; ax,ay=650,930
    # 로마: 불타는 표시
    kr=ease(lt/0.5); glow(x,rx,ry,110,ORANGE,0.6*kr); x.set_source_rgba(*c(RED,kr)); x.arc(rx,ry,22*(1+0.15*math.sin(t*6)),0,7); x.fill()
    text(x,"로마",rx+40,ry+18,60,c(GOLD,kr),outline=c(INK,kr),ow=8,anchor='l')
    for i in range(5): f=((t*0.8+i/5)%1); x.set_source_rgba(*c(ORANGE,0.8*(1-f)*kr)); x.arc(rx+math.sin(i*2)*20,ry-20-f*80,8+10*f,0,7); x.fill()
    # 안티움: 네로가 있던 곳
    ka=ease((lt-(T_NOTR-T_AWAY))/0.5)
    if ka>0:
        x.set_source_rgba(*c(CREAM,ka)); x.arc(ax,ay,20,0,7); x.fill(); x.set_source_rgba(*c(NAVY,ka)); x.arc(ax,ay,9,0,7); x.fill()
        text(x,"안티움",ax-40,ay+18,56,c(CREAM,ka),outline=c(INK,ka),ow=8,anchor='r')
        text(x,"네로는 여기",ax-40,ay+76,40,c(AMBER,ka),outline=c(INK,ka),ow=6,anchor='r')
        # 점선: 안티움 → 로마
        kd=ease((lt-(T_ANT-T_AWAY)-0.6)/1.2)
        if kd>0:
            x.set_source_rgba(*c(GOLD,kd)); x.set_line_width(7); x.set_dash([18,14]); x.move_to(ax,ay)
            x.line_to(ax+(rx-ax)*kd,ay+(ry-ay)*kd); x.stroke(); x.set_dash([])
    x.restore()
    x.set_source_rgba(*c(CREAM,0.5)); x.set_line_width(4); rrect(x,70,340,940,760,30); x.stroke()
    x.restore()
    text(x,"출처: History.com·Live Science·Oxford University Press",540,1130,24,c(CREAM,0.55),bold=False)
def sc_back(x,lt,t,dur):   # 달려와 궁전·정원을 피난처로: 열린 문, 천막, 사람들
    x.set_source(vgrad(0,H,[(0,c((0x2A,0x18,0x1A))),(0.7,c((0x8A,0x4A,0x2A))),(1,c((0xC8,0x84,0x48)))])); x.paint()
    smoke(x,t,0.4,top=100,bottom=600)
    z=1.0+0.08*ease(lt/dur); x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    # 궁전 문과 기둥
    x.set_source_rgba(*c(MARBLE)); x.rectangle(130,560,820,60); x.fill()
    x.move_to(110,560); x.line_to(540,420); x.line_to(970,560); x.close_path(); x.fill()
    for i in range(6): x.rectangle(160+i*148,620,44,520); x.fill()
    ko=ease(lt/1.0)
    x.set_source_rgba(*c((0x6A,0x3A,0x22))); x.rectangle(430-120*ko,700,110,440); x.rectangle(540+10+120*ko,700,110,440); x.fill()   # 열리는 문
    glow(x,540,900,240,GOLD,0.35*ko)
    # 정원 나무
    for tx in (90,990): x.set_source_rgba(*c((0x3A,0x5A,0x42))); x.arc(tx,820,110,0,7); x.fill(); x.rectangle(tx-14,880,28,260); x.fill()
    # 천막
    for i,tx in enumerate((260,820)):
        k=ease((lt-0.8-0.3*i)/0.4); x.set_source_rgba(*c(CREAM,0.95*k)); x.move_to(tx-120,1140); x.line_to(tx,1000-60*k); x.line_to(tx+120,1140); x.close_path(); x.fill()
    # 문으로 걸어 들어가는 사람들
    for i in range(6):
        f=((lt*0.18+i/6)%1); px_=-60+f*600 if i%2==0 else W+60-f*600
        person(x,px_,1160,240+20*(i%3),c((0x14,0x0C,0x0A)),arm=0.2*math.sin(t*6+i))
    x.restore()
    x.set_source_rgba(*c((0x3A,0x22,0x18))); x.rectangle(0,1150,W,H); x.fill()
    dust(x,t,GOLD,0.4)
def scroll(x,cx,cy,w,h,k=1.0):
    x.set_source_rgba(*c((0xE8,0xD8,0xB0),k)); x.rectangle(cx-w/2,cy-h/2,w,h); x.fill()
    x.set_source_rgba(*c((0x8A,0x6A,0x40),k)); ell(x,cx-w/2,cy,22,h/2+16); x.fill(); ell(x,cx+w/2,cy,22,h/2+16); x.fill()
    x.set_source_rgba(*c((0x5A,0x44,0x30),0.7*k)); x.set_line_width(5)
    for i in range(9): y=cy-h/2+50+i*(h-100)/8; x.move_to(cx-w/2+50,y); x.line_to(cx+w/2-50-(i%3)*40,y); x.stroke()
def sc_tacitus(x,lt,t,dur):   # 노래 얘기는요? 타키투스의 두루마리 + '소문' 도장
    x.set_source(vgrad(0,H,[(0,c((0x1A,0x14,0x12))),(1,c((0x4A,0x34,0x24)))])); x.paint()
    glow(x,820,420,200,GOLD,0.35+0.05*math.sin(t*9))   # 등불
    split=T_TAC-T_SONG
    z=1.0+0.06*ease(lt/dur); x.save(); x.translate(540,800); x.scale(z,z); x.translate(-540,-800)
    if lt<split:
        k=ease(lt/0.3); lyre(x,540,760,1.4,(0xC8,0x9A,0x50),k); text(x,"?",780,600,180,c(AMBER,k),outline=c(INK,k),ow=12)
    else:
        l2=lt-split; ks=ease(l2/0.4)
        scroll(x,540,760,700,520,ks)
        text(x,"역사가 타키투스",540,430,56,c(CREAM,ks),outline=c(INK,ks),ow=8)
        kst=ease((l2-0.9)/0.25)
        if kst>0: stamp(x,540,780,-0.12,1.3-0.3*kst,"소문",kst,col=RED)
    x.restore()
    dust(x,t,GOLD,0.3)
def sc_twist(x,lt,t,dur):   # 반전: 바이올린 ✕ / 남은 건 '소문'
    night_bg(x,(0x14,0x0A,0x10),(0x30,0x14,0x12),(0x60,0x28,0x18))
    z=1.0+0.08*ease(lt/dur); x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    rome(x,1180,t,col=(0x1A,0x0E,0x0C),s=1.1); smoke(x,t,0.5,top=200,bottom=1100)
    k1=ease(lt/0.3); k2=ease((lt-(T_TW2-T_TW))/0.3)
    violin(x,540,560,0.6,k=k1*(1-0.5*k2),rot=0.2); bigX(x,540,520,170,k1,lw=22)
    if k2>0: glow(x,540,880,300,RED,0.25*k2); stamp(x,540,880,0.06,1.4-0.3*k2,"소문",k2,col=RED)
    x.restore(); embers(x,t,0.5)
def sc_end(x,lt,t,dur):
    z=1.08-0.06*ease(lt/dur); px=30-30*ease(lt/dur)
    far,mid=LAY['sky']; paint_layer(x,far[0],far[1],z,px,0)
    cam_begin(x,z,px,0,0.6); smoke(x,t,0.6,top=150,bottom=1000); rome(x,1150,t,col=(0x20,0x10,0x0C),s=1.1); flames(x,1150,t,0.6,240); x.restore()
    paint_layer(x,mid[0],mid[1],z,px,0)
    cam_begin(x,z,px,0,1.0); violin(x,800,900,0.45,col=(0x0A,0x06,0x06),rot=0.4); x.restore()
    k=ease(lt/0.5)
    text(x,"믿었다?",290,330,96,c(GOLD,k),outline=c(INK,k),ow=12); text(x,"VS",540,330,64,c(CREAM,k),outline=c(INK,k),ow=10); text(x,"안 믿었다?",810,330,88,c(AMBER,k),outline=c(INK,k),ow=12)
    embers(x,t,0.5); FX['bloom']=0.6
SCENES=[(0.0,T_ROME,sc_hook),(T_ROME,T_DAYS,sc_fire),(T_DAYS,T_RUM,sc_days),(T_RUM,T_BUT,sc_rumor),(T_BUT,T_NOV,sc_but),(T_NOV,T_THOU,sc_noviolin),
        (T_THOU,T_AWAY,sc_thousand),(T_AWAY,T_BACK,sc_map),(T_BACK,T_SONG,sc_back),(T_SONG,T_TW,sc_tacitus),(T_TW,T_END,sc_twist),(T_END,END,sc_end)]
Wh=fxkit.WHITE; Y=fxkit.YEL
CAPS=[(0.0,T_ROME,[[("네로, 로마 불탈 때",Wh)],[("바이올린",Y),(" 켰다고요?",Wh)]]),
 (T_ROME,T_DAYS,[[("서기 ",Wh),("64년",Y),(",",Wh)],[("로마에 큰불이 났어요",Wh)]]),
 (T_DAYS,T_RUM,[[("며칠",Y),(" 동안 도시가 활활 탔죠",Wh)]]),
 (T_RUM,T_EMP,[[("그러자 ",Wh),("소문",Y),("이 돌았어요",Wh)]]),
 (T_EMP,T_BUT,[[("황제가 불구경하며",Wh)],[("노래",Y),("를 불렀다고요",Wh)]]),
 (T_NOV,T_THOU,[[("그때 ",Wh),("바이올린",Y),("은",Wh)],[("세상에 없었어요",Wh)]]),
 (T_THOU,T_AWAY,[[("활로 켜는 악기는",Wh)],[("천 년",Y),("쯤 뒤에야 유행하거든요",Wh)]]),
 (T_AWAY,T_NOTR,[[("게다가 불이 났을 때,",Wh)]]),
 (T_NOTR,T_ANT,[[("네로는 ",Wh),("로마에 없었어요",Y)]]),
 (T_ANT,T_BACK,[[("바닷가 별장,",Wh)],[("안티움",Y),("에 있었죠",Wh)]]),
 (T_BACK,T_SONG,[[("소식을 듣고 달려와서,",Wh)],[("궁전과 정원",Y),("을 피난처로 열었어요",Wh)]]),
 (T_SONG,T_TAC,[[("노래 얘기는요?",Wh)]]),
 (T_TAC,T_TW,[[("역사가 타키투스도",Wh)],[("소문",Y),("이라고 적었죠",Wh)]]),
 (T_TW,T_TW2,[[("바이올린",Y),("은 없었고,",Wh)]]),
 (T_TW2,T_END,[[("남은 건 ",Wh),("소문",Y),("뿐이었어요",Wh)]]),
 (T_END,END,[[("여러분, ",Wh),("바이올린",Y),(" 얘기",Wh)],[("믿었어요, 안 믿었어요?",Wh)]])]
NEXH=fxkit.NEXH; NX,NY=fxkit.NX,fxkit.NY
def nex_expr(t):
    if 0.3<=t<T_ROME: return 'shock'
    if T_RUM<=t<T_BUT or T_SONG<=t<T_TAC or T_END<=t: return 'think'
    if T_NOV<=t<T_THOU: return 'shock'
    if T_THOU<=t<T_END: return 'point'
    return 'idle'
def nex_off(t): return T_BUT<=t<T_NOV or T_AWAY<=t<T_BACK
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
    if t<T_ROME: x.set_source_surface(SUB,0,0); x.paint_with_alpha(0.9)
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
    TOPS=top_label("알고 보면 다른 사건"); SUB=top_label("서기 64년 · 로마",265,34)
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
