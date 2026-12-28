# 풀스크린 다층 장면 렌더러 (마리 앙투아네트 '케이크' 편) — cairo 그리기 + fxkit(빛줄기·발광·색보정) + 승인 자막
import cairo, math, numpy as np, cv2, subprocess, sys, os
sys.path.insert(0,'/home/claude/ainex-media/toolkit/papercut')
import fxkit
from PIL import Image
W,H=1080,1920; FPS=30; END=39.3; N=int(END*FPS)
NAVY=(0x1E,0x2A,0x3A); CREAM=(0xF2,0xEC,0xE1); SAGE=(0x8F,0xA3,0x9A); AMBER=(0xE9,0xA2,0x3B)
RED=(0xC8,0x3A,0x2A); ORANGE=(0xE8,0x6A,0x2C); INK=(0x0E,0x14,0x1E); GOLD=(0xF0,0xC0,0x60); PINK=(0xF2,0xB8,0xC0)
NEXD='/home/claude/ainex-media/toolkit/papercut/nex'
def c(rgb,a=1): return (rgb[0]/255,rgb[1]/255,rgb[2]/255,a)
def mix(a,b,k): return tuple(int(a[i]+(b[i]-a[i])*k) for i in range(3))
def ease(t): t=min(1,max(0,t)); return t*t*(3-2*t)
def S(w=W,h=H): s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); return s,cairo.Context(s)
def blur_surf(s,k):
    w,h=s.get_width(),s.get_height(); a=np.ndarray((h,w,4),np.uint8,s.get_data()).copy()
    b=cv2.GaussianBlur(a,(0,0),k); o=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h)
    np.ndarray((h,w,4),np.uint8,o.get_data())[:]=b; o.mark_dirty(); return o
def ell(x,cx,cy,rx,ry,rot=0): x.save(); x.translate(cx,cy); x.rotate(rot); x.scale(rx,ry); x.arc(0,0,1,0,2*math.pi); x.restore()
def rrect(x,X,Y,w,h,r):
    x.new_path(); x.arc(X+w-r,Y+r,r,-math.pi/2,0); x.arc(X+w-r,Y+h-r,r,0,math.pi/2); x.arc(X+r,Y+h-r,r,math.pi/2,math.pi); x.arc(X+r,Y+r,r,math.pi,1.5*math.pi); x.close_path()
def vgrad(y0,y1,stops):
    g=cairo.LinearGradient(0,y0,0,y1)
    for p,col in stops: g.add_color_stop_rgba(p,*col)
    return g
def glow(x,cx,cy,r,col,a):
    g=cairo.RadialGradient(cx,cy,0,cx,cy,r); g.add_color_stop_rgba(0,*c(col,a)); g.add_color_stop_rgba(1,*c(col,0)); x.set_source(g); x.arc(cx,cy,r,0,7); x.fill()
def text(x,s,X,Y,size,col,bold=True,anchor='c',outline=None,ow=8,face="Pretendard"):
    x.select_font_face(face,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL); x.set_font_size(size)
    e=x.text_extents(s); xx=X-e.x_advance/2 if anchor=='c' else (X-e.x_advance if anchor=='r' else X)
    x.move_to(xx,Y); x.text_path(s)
    if outline: x.set_source_rgba(*outline); x.set_line_width(ow); x.set_line_join(cairo.LINE_JOIN_ROUND); x.stroke_preserve()
    x.set_source_rgba(*col); x.fill(); return e.x_advance
# ---------- 인물 실루엣(얼굴 없음) ----------
def queen(x,cx,by,h,col,sway=0.0):
    s=h/600.0; x.save(); x.translate(cx,by); x.scale(s,s); x.set_source_rgba(*col)
    x.move_to(-40,-330); x.curve_to(-60,-250,-210,-120,-230,0); x.line_to(230,0); x.curve_to(210,-120,60,-250,40,-330); x.close_path(); x.fill()  # 부푼 치마
    x.move_to(-42,-420); x.line_to(42,-420); x.line_to(34,-320); x.line_to(-34,-320); x.close_path(); x.fill()   # 몸통
    x.rectangle(-12,-450,24,34); x.fill(); ell(x,0,-478,30,36); x.fill()                                          # 목·머리
    ell(x,4,-560,46,70,0.08*math.sin(sway)); x.fill()                                                             # 높이 올린 머리
    x.save(); x.translate(36,-410); x.rotate(0.35); x.rectangle(-10,0,20,120); x.restore(); x.fill()
    x.save(); x.translate(-36,-410); x.rotate(-0.35); x.rectangle(-10,0,20,120); x.restore(); x.fill()
    x.restore()
def person(x,cx,by,h,col,arm=0.0):
    s=h/400.0; x.save(); x.translate(cx,by); x.scale(s,s); x.set_source_rgba(*col)
    x.rectangle(-34,-150,26,150); x.rectangle(8,-150,26,150); x.fill()
    x.move_to(-55,-300); x.line_to(55,-300); x.line_to(70,-140); x.line_to(-70,-140); x.close_path(); x.fill()
    ell(x,0,-332,30,34); x.fill()
    x.save(); x.translate(52,-285); x.rotate(0.2+arm); x.rectangle(-12,0,24,115); x.restore(); x.fill()
    x.save(); x.translate(-52,-285); x.rotate(-0.2); x.rectangle(-12,0,24,115); x.restore(); x.fill()
    x.restore()
# ---------- 소품 ----------
def cake(x,cx,by,s,t,k=1.0):
    x.save(); x.translate(cx,by); x.scale(s,s)
    tiers=[(260,120,PINK),(200,110,CREAM),(140,100,PINK)]; y=0
    ell(x,0,6,300,34); x.set_source_rgba(*c(GOLD,0.9*k)); x.fill()   # 받침
    for i,(w,hh,col) in enumerate(tiers):
        x.set_source_rgba(*c(col,k)); x.rectangle(-w,y-hh,2*w,hh); x.fill()
        ell(x,0,y-hh,w,22); x.fill()
        x.set_source_rgba(*c(mix(col,(255,255,255),0.5),k))   # 크림 흘러내림
        for j in range(9):
            dx=-w+j*2*w/8.0; x.arc(dx,y-hh+18,18,0,math.pi); x.fill()
        x.set_source_rgba(*c(mix(col,INK,0.25),0.5*k)); x.rectangle(-w,y-hh*0.35,2*w,6); x.fill()
        y-=hh
    x.set_source_rgba(*c(RED,k)); x.arc(0,y-30,24,0,7); x.fill()                         # 체리
    for dx in (-80,0,80):                                                               # 초
        x.set_source_rgba(*c(CREAM,k)); x.rectangle(dx-7,y-90+(0 if dx else -30),14,60); x.fill()
        fy=y-100+(0 if dx else -30)+2*math.sin(t*17+dx); x.set_source_rgba(*c(AMBER,k)); ell(x,dx,fy,9,18); x.fill()
    x.restore()
def brioche(x,cx,by,s,t,k=1.0):
    x.save(); x.translate(cx,by); x.scale(s,s)
    g=cairo.RadialGradient(-40,-170,20,0,-110,260); g.add_color_stop_rgba(0,*c((0xF6,0xC2,0x6A),k)); g.add_color_stop_rgba(1,*c((0x9A,0x55,0x1E),k))
    x.move_to(-230,-110)
    for i in range(13):                       # 주름진 아랫부분
        a0=math.pi+i*math.pi/12; x.line_to(230*math.cos(a0)*(1.0 if i%2==0 else 0.93), -110+150*math.sin(a0)*-0.0)
    x.new_path()
    for i in range(25):
        u=i/24; ang=math.pi*u; r=230*(1 if i%2==0 else 0.92)
        x.line_to(-r*math.cos(ang), -110-r*0.55*math.sin(ang))
    x.line_to(170,0); x.line_to(-170,0); x.close_path(); x.set_source(g); x.fill()
    g2=cairo.RadialGradient(-30,-300,10,0,-270,120); g2.add_color_stop_rgba(0,*c((0xF8,0xCC,0x78),k)); g2.add_color_stop_rgba(1,*c((0xA0,0x5A,0x20),k))
    x.set_source(g2); ell(x,0,-275,95,85); x.fill()
    x.set_source_rgba(*c((255,240,200),0.55*k)); ell(x,-35,-305,28,16,-0.4); x.fill(); ell(x,-90,-200,40,14,-0.3); x.fill()
    x.restore()
def tag(x,cx,cy,rot,s,label,k=1.0,col=CREAM):
    x.save(); x.translate(cx,cy); x.rotate(rot); x.scale(s,s)
    x.move_to(-200,-70); x.line_to(150,-70); x.line_to(210,0); x.line_to(150,70); x.line_to(-200,70); x.close_path()
    x.set_source_rgba(*c(col,k)); x.fill_preserve(); x.set_source_rgba(*c(INK,0.8*k)); x.set_line_width(6); x.stroke()
    x.set_source_rgba(*c(INK,k)); x.arc(140,0,14,0,7); x.fill()
    text(x,label,-25,18,52,c(RED,k)); x.restore()
# ---------- 공용 움직이는 요소 ----------
R=np.random.default_rng(11)
SMOKE=[(R.uniform(-100,W+100),R.uniform(500,1700),R.uniform(80,240),R.uniform(10,40),R.uniform(0,6)) for _ in range(14)]
def smoke(x,t,col,alpha=0.18,y0=0):
    for sx,sy,r,v,ph in SMOKE:
        xx=(sx+v*t*2)%(W+400)-200; yy=sy+y0-v*t*0.6+math.sin(t+ph)*20; glow(x,xx,yy,r,col,alpha)
DUST=[(R.uniform(0,W),R.uniform(0,H),R.uniform(1.5,4.5),R.uniform(8,30),R.uniform(0,6)) for _ in range(90)]
def dust(x,t,col,alpha=0.5):
    for dx,dy,r,v,ph in DUST:
        yy=(dy-v*t)%H; xx=dx+math.sin(t*0.7+ph)*18
        x.set_source_rgba(*c(col,alpha*(0.5+0.5*math.sin(t*2+ph)))); x.arc(xx,yy,r,0,2*math.pi); x.fill()
CONF=[(R.uniform(0,W),R.uniform(0,1),R.uniform(6,14),R.uniform(60,160),R.uniform(0,6)) for _ in range(50)]
def confetti(x,t,cols,alpha=0.85):
    for i,(ex,ey,r,v,ph) in enumerate(CONF):
        yy=((ey*H+v*t)%(H+100))-50; xx=ex+math.sin(t*1.3+ph)*40
        x.save(); x.translate(xx,yy); x.rotate(t*2+ph); x.set_source_rgba(*c(cols[i%len(cols)],alpha)); x.rectangle(-r,-r*0.4,2*r,r*0.8); x.fill(); x.restore()
EMB=[(R.uniform(0,W),R.uniform(0,1),R.uniform(2,6),R.uniform(60,160),R.uniform(0,6)) for _ in range(60)]
def embers(x,t,alpha=0.9):
    for ex,ey,r,v,ph in EMB:
        yy=H-((ey*H+v*t*1.6)%(H+200)); xx=ex+math.sin(t*1.3+ph)*30
        x.set_source_rgba(*c(mix(ORANGE,AMBER,0.5+0.5*math.sin(ph)),alpha*(0.4+0.6*abs(math.sin(t*3+ph))))); x.arc(xx,yy,r,0,2*math.pi); x.fill()
def rays(x,cx,cy,t,col,n=18,a=0.12,spd=0.15):
    for i in range(n):
        ang=i/n*2*math.pi+t*spd; x.move_to(cx,cy); x.arc(cx,cy,2600,ang,ang+math.pi/n*0.9); x.close_path(); x.set_source_rgba(*c(col,a)); x.fill()
SHEETS=[(R.uniform(0,W),R.uniform(0,1),R.uniform(-0.6,0.6),R.uniform(0.18,0.3),R.uniform(90,200),R.uniform(0,6)) for _ in range(10)]
def sheet(x,cx,cy,rot,s,k=1.0):
    x.save(); x.translate(cx,cy); x.rotate(rot); x.scale(s,s); x.set_source_rgba(*c(CREAM,k)); x.rectangle(-180,-240,360,480); x.fill()
    for i in range(9): x.set_source_rgba(*c(INK,0.35*k)); x.rectangle(-140,-190+i*44,280 if i%3 else 180,10); x.fill()
    x.restore()
# ---------- 정적 레이어 ----------
PAD=1.18
def layer(draw,blur=0):
    s,x=S(int(W*PAD),int(H*PAD)); x.translate(W*(PAD-1)/2,H*(PAD-1)/2); draw(x)
    return blur_surf(s,blur) if blur else s
EMIS=None
def L_palace_far(x):
    x.set_source(vgrad(-200,1300,[(0,c((0x1C,0x1A,0x30))),(0.5,c((0x6A,0x34,0x3A))),(0.85,c(ORANGE)),(1,c(AMBER))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    x.set_source_rgba(*c((0xFF,0xE2,0xB0))); x.arc(780,640,58,0,7); x.fill()   # 해
def palace_body(x,win_alpha=1.0,emis=False):
    col=(0x2A,0x1C,0x26) if not emis else (0,0,0)
    if not emis:
        x.set_source_rgba(*c(col)); x.rectangle(-200,860,W+400,260); x.fill()
        x.move_to(300,860); x.line_to(540,760); x.line_to(780,860); x.close_path(); x.fill()
        for i in range(-2,14): x.rectangle(i*90+20,840,16,22); x.fill()   # 지붕 장식
    for row in range(2):
        for i in range(-2,14):
            X=i*90+30; Y=900+row*110
            x.set_source_rgba(*c(AMBER if emis else (0xF5,0xC8,0x70),win_alpha)); x.rectangle(X,Y,40,70); x.fill()
            if not emis: x.arc(X+20,Y,20,math.pi,0); x.fill()
def L_palace_mid(x): palace_body(x)
def L_garden(x):
    x.set_source(vgrad(1100,H+200,[(0,c((0x24,0x1A,0x1E))),(1,c((0x0C,0x08,0x0A)))])); x.rectangle(-200,1100,W+400,H); x.fill()
    for i in range(-1,12):
        x.set_source_rgba(*c((0x1A,0x22,0x1E))); ell(x,i*110,1110,46,90); x.fill()
def L_street_far(x):
    x.set_source(vgrad(-200,1400,[(0,c((0x12,0x14,0x1E))),(1,c((0x3A,0x30,0x34)))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    r=np.random.default_rng(4); xx=-200; x.set_source_rgba(*c((0x22,0x20,0x26))); x.move_to(-200,1200)
    while xx<W+200:
        w=int(r.integers(80,150)); h=int(r.integers(200,420)); x.line_to(xx,1200-h); x.line_to(xx+w,1200-h); xx+=w
    x.line_to(W+200,H+200); x.line_to(-200,H+200); x.close_path(); x.fill()
def L_street_near(x):
    x.set_source_rgba(*c((0x10,0x0E,0x12))); x.rectangle(-200,1180,W+400,H); x.fill()
def L_study(x):
    x.set_source(vgrad(-200,H+200,[(0,c((0x2A,0x1E,0x1A))),(1,c((0x12,0x0C,0x0A)))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    for i in range(-2,14): x.set_source_rgba(*c((0x3A,0x28,0x20),0.35)); x.rectangle(i*110,-200,4,H+400); x.fill()
    for j in range(4):   # 책장
        x.set_source_rgba(*c((0x22,0x16,0x12))); x.rectangle(-200,160+j*170,W+400,16); x.fill()
        r=np.random.default_rng(j); xx=-180
        while xx<W+180:
            w=int(r.integers(18,40)); hh=int(r.integers(90,150)); x.set_source_rgba(*c(mix((0x5A,0x30,0x24),(0x2E,0x3A,0x40),r.random()),0.8)); x.rectangle(xx,160+j*170-hh,w,hh); x.fill(); xx+=w+3
def L_desk(x):
    x.set_source(vgrad(1080,H+200,[(0,c((0x6A,0x44,0x2C))),(1,c((0x2A,0x1A,0x10)))])); x.rectangle(-200,1080,W+400,H); x.fill()
    for i in range(12): x.set_source_rgba(*c((0x2A,0x18,0x10),0.25)); x.rectangle(-200,1120+i*70,W+400,3); x.fill()
def L_press_far(x):
    x.set_source(vgrad(-200,1400,[(0,c((0x1A,0x16,0x1C))),(1,c((0x5A,0x40,0x34)))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    for i in range(-1,10): x.set_source_rgba(*c((0x2A,0x22,0x26))); x.rectangle(i*130,200,14,1000); x.fill()
    for i in range(5): x.set_source_rgba(*c((0xB8,0xA0,0x80),0.25)); x.rectangle(-200,300+i*170,W+400,4); x.fill()
def L_press_near(x):
    x.set_source_rgba(*c((0x18,0x12,0x14))); x.rectangle(-200,1150,W+400,H); x.fill()
LAY={}
def build():
    global EMIS
    LAY['palace']=[(layer(L_palace_far,8),0.25),(layer(L_palace_mid,2),0.55),(layer(L_garden),1.0)]
    s,x=S(int(W*PAD),int(H*PAD)); x.translate(W*(PAD-1)/2,H*(PAD-1)/2); palace_body(x,1.0,True); EMIS=blur_surf(s,1)
    LAY['street']=[(layer(L_street_far,6),0.3),(layer(L_street_near),0.9)]
    LAY['study']=[(layer(L_study,5),0.35),(layer(L_desk,1),0.9)]
    LAY['press']=[(layer(L_press_far,6),0.3),(layer(L_press_near,1),0.85)]
def paint_layer(x,surf,depth,z,px,py):
    sc=1+(z-1)*depth; x.save(); x.translate(W/2+px*depth,H*0.5+py*depth); x.scale(sc,sc); x.translate(-W/2*PAD,-H/2*PAD)
    x.set_source_surface(surf,0,0); x.get_source().set_filter(cairo.FILTER_BILINEAR); x.paint(); x.restore()
def cam_begin(x,z,px,py,depth):
    sc=1+(z-1)*depth; x.save(); x.translate(W/2+px*depth,H*0.5+py*depth); x.scale(sc,sc); x.translate(-W/2,-H/2)
# ---------- 장면 (시각은 TTS 실측) ----------
T_BREAD,T_SYM,T_BUT,T_BOOK,T_NAME,T_CHART,T_KID,T_1770,T_BRI,T_BRI2,T_TAG,T_DEC,T_TW,T_MOUTH,T_LABEL,T_END=2.45,5.0,7.85,9.1,12.15,15.0,18.05,20.0,22.55,24.9,26.75,28.4,30.3,32.0,33.2,34.9
FX={}   # 장면별 기법: 'vol'(빛줄기) 'bloom'(창문 발광)
def sc_hook(x,lt,t,dur):  # 노을 궁전 + 거대한 케이크
    z=1.0+0.10*ease(lt/dur); px=-25*ease(lt/dur)
    far,mid,near=LAY['palace']
    paint_layer(x,far[0],far[1],z,px,0); smoke(x,t,(0xF0,0xB0,0x80),0.10,-400)
    paint_layer(x,mid[0],mid[1],z,px,0); paint_layer(x,near[0],near[1],z,px,0)
    cam_begin(x,z,px,0,1.0)
    glow(x,540,900,420,AMBER,0.35)
    k=ease(lt/0.5); cake(x,600,1120,0.95+0.05*k,t,1.0)
    queen(x,250,1120,520,c((0x0C,0x08,0x0A)),t)
    x.restore()
    confetti(x,t,[GOLD,PINK,CREAM],0.7)
    FX['vol']=1-ease((lt-1.8)/0.6); FX['bloom']=0.8; FX['sun']=(780+px*0.25,640)
def sc_bread(x,lt,t,dur):  # 굶는 백성: 어두운 거리, 빈 빵 바구니, 궁전 불빛은 멀리
    z=1.02+0.08*ease(lt/dur); px=30*ease(lt/dur); sh=math.sin(t*19)*1.2
    paint_layer(x,LAY['street'][0][0],0.3,z,px,sh)
    glow(x,540,700,500,AMBER,0.25)
    smoke(x,t,(0x60,0x58,0x60),0.20)
    paint_layer(x,LAY['street'][1][0],0.9,z,px,sh)
    cam_begin(x,z,px,sh,0.9)
    for i in range(-1,13): x.set_source_rgba(*c(INK)); x.rectangle(i*90+20,620,12,560); x.fill()   # 궁전 철문
    x.rectangle(-100,640,W+200,16); x.fill(); x.rectangle(-100,1000,W+200,12); x.fill()
    for i,(px_,hh) in enumerate(((160,330),(330,300),(500,360),(700,310),(880,340))):
        person(x,px_,1180,hh,c((0x06,0x05,0x06)),arm=-0.6+0.08*math.sin(t*2+i) if i%2 else 0)
    # 빈 바구니
    x.set_source_rgba(*c((0x8A,0x60,0x34))); x.move_to(420,1010); x.line_to(660,1010); x.line_to(630,1100); x.line_to(450,1100); x.close_path(); x.fill()
    for j in range(4): x.set_source_rgba(*c((0x5A,0x3C,0x20))); x.rectangle(440+j*10,1030+j*18,200-j*20,5); x.fill()
    x.restore()
    dust(x,t,CREAM,0.25)
def sc_symbol(x,lt,t,dur):  # 철없는 왕비의 상징 — 전단지 휘날림 + 붉은 조명 속 실루엣
    z=1.0+0.12*ease(lt/dur); sh=math.sin(t*29)*2
    x.set_source(vgrad(0,H,[(0,c((0x2A,0x08,0x08))),(1,c(INK))])); x.paint()
    rays(x,540,700,t,RED,n=14,a=0.12,spd=0.25)
    glow(x,540,800,700,RED,0.35)
    x.save(); x.translate(540,900+sh); x.scale(z,z); x.translate(-540,-900)
    queen(x,540,1130,820,c((0x04,0x03,0x04)),t*2)
    k=ease((lt-0.6)/0.5)
    if k>0: tag(x,690,560,-0.18,1.05*k+0.01,"철없는 왕비",k)
    x.restore()
    for sx,sy,rot,s,v,ph in SHEETS:
        yy=((sy*H+v*t*1.5)%(H+400))-200; xx=sx+math.sin(t+ph)*40; sheet(x,xx,yy,rot+t*0.4*math.sin(ph),s,0.8)
    embers(x,t,0.6)
def sc_but(x,lt,t,dur):
    x.set_source_rgba(*c((0x5A,0x10,0x10))); x.paint(); rays(x,540,900,t,RED,n=16,a=0.35,spd=0.5)
    glow(x,540,900,1100,INK,0.0)
    g=cairo.RadialGradient(540,900,0,540,900,1100); g.add_color_stop_rgba(0,*c(INK,0)); g.add_color_stop_rgba(1,*c(INK,0.85)); x.set_source(g); x.paint()
    k=ease(lt/0.25); sc=1.25-0.25*k
    x.save(); x.translate(540,900); x.scale(sc,sc); x.translate(-540,-900)
    text(x,"그런데 말이죠",540+math.sin(t*40)*3*(1-k),930,130,c(CREAM,k),outline=c(INK,k),ow=14); x.restore()
def open_book(x,cx,cy,s,lt,t,hl):
    x.save(); x.translate(cx,cy); x.scale(s,s)
    x.set_source_rgba(*c((0x4A,0x22,0x1A))); rrect(x,-470,-330,940,640,20); x.fill()
    for side in (-1,1):
        x.save(); x.scale(side,1)
        x.move_to(6,-300); x.curve_to(150,-330,320,-320,440,-300); x.line_to(440,290); x.curve_to(320,270,150,280,6,300); x.close_path()
        x.set_source_rgba(*c((0xF0,0xE4,0xC8))); x.fill(); x.restore()
    x.set_source_rgba(*c(INK,0.25)); x.rectangle(-6,-300,12,600); x.fill()
    for i in range(9):
        for side in (-1,1):
            if side==1 and i in (3,4): continue
            x.set_source_rgba(*c(INK,0.35)); x.rectangle(40 if side==1 else -410,-240+i*58,360 if i%4 else 250,12); x.fill()
    text(x,"CONFESSIONS",-225,-262,30,c(RED,0.8),face="Serif")
    text(x,"J.-J. ROUSSEAU",-225,268,24,c(INK,0.6),face="Serif")
    # 강조된 구절
    x.set_source_rgba(*c(AMBER,0.55*hl)); x.rectangle(30,-82,400,112); x.fill()
    text(x,"« Qu'ils mangent",232,-40,36,c(INK,0.9),face="Serif")
    text(x,"de la brioche »",232,10,36,c(INK,0.9),face="Serif")
    x.restore()
def sc_book(x,lt,t,dur):  # 9.1–15.0 루소의 책, 이름 없는 공주
    z=1.02+0.10*ease(lt/dur); px=20*math.sin(lt*0.5)
    paint_layer(x,LAY['study'][0][0],0.35,z,px,0)
    fl=0.75+0.15*math.sin(t*13)+0.1*math.sin(t*7.3); glow(x,180,980,900,AMBER,0.45*fl)
    paint_layer(x,LAY['study'][1][0],0.9,z,px,0)
    cam_begin(x,z,px,0,0.9)
    k=ease(lt/0.6); open_book(x,540,880+(1-k)*80,0.85,lt,t,ease((lt-1.2)/0.6))
    x.set_source_rgba(*c(CREAM)); x.rectangle(120,960,30,90); x.fill()   # 촛불
    ell(x,135,940+2*math.sin(t*20),11*fl,24*fl); x.set_source_rgba(*c(AMBER)); x.fill()
    if lt>T_NAME-T_BOOK:   # 이름 없는 공주: 실루엣 + 물음표
        kk=ease((lt-(T_NAME-T_BOOK))/0.5)
        x.set_source_rgba(*c(INK,0.75*kk)); rrect(x,640,250,280,330,24); x.fill()
        queen(x,780,540,220,c((0x6A,0x5A,0x50),kk))
        text(x,"?",780,400,150,c(AMBER,kk),outline=c(INK,kk),ow=10)
        text(x,"'어느 높은 공주'",780,568,34,c(CREAM,kk),outline=c(INK,kk),ow=6)
    x.restore()
    dust(x,t,AMBER,0.3)
# ---- 숫자·연표 1컷 (영상 전체에 하나) ----
TL=[(1755,"탄생","오스트리아 빈",0.0),(1765,"루소가 그 대목을 씀","앙투아네트 10살쯤",0.5),(1770,"프랑스에 옴","",T_1770-T_CHART),(1793,"사망","",T_1770-T_CHART+1.0)]
def sc_chart(x,lt,t,dur):  # 15.0–22.55 세로 연표
    x.set_source(vgrad(0,H,[(0,c((0x10,0x16,0x22))),(1,c(NAVY))])); x.paint()
    glow(x,540,700,900,AMBER,0.18); dust(x,t,AMBER,0.25)
    z=1.0+0.04*ease(lt/dur)
    x.save(); x.translate(540,700); x.scale(z,z); x.translate(-540,-700)
    text(x,"그 말이 쓰인 때, 그녀는 몇 살?",540,310,52,c(CREAM),outline=c(INK),ow=6)
    AX=330; Y0,Y1=430,1060
    def yp(yr): return Y0+(yr-1755)/(1793-1755)*(Y1-Y0)
    k=ease(lt/0.8); x.set_source_rgba(*c(CREAM,0.7)); x.rectangle(AX-3,Y0,6,(Y1-Y0)*k); x.fill()
    ka=ease((lt-1.0)/0.6); x.set_source_rgba(*c(SAGE,0.6*ka)); x.rectangle(AX+18,yp(1755),22,yp(1770)-yp(1755)); x.fill()
    kf=ease((lt-(T_1770-T_CHART)-0.3)/0.6); x.set_source_rgba(*c(AMBER,0.6*kf)); x.rectangle(AX+18,yp(1770),22,yp(1793)-yp(1770)); x.fill()
    if ka>0: x.save(); x.translate(AX+75,(yp(1755)+yp(1770))/2); x.rotate(-math.pi/2); text(x,"",0,0,1,c(SAGE,ka)); x.restore()
    for i,(yr,lbl,sub,t0) in enumerate(TL):
        kk=ease((lt-t0)/0.5)
        if kk<=0: continue
        Yy=yp(yr); hi=(yr==1765)
        r=(24 if hi else 15)*(0.6+0.4*kk)*((1+0.1*math.sin(t*5)) if hi else 1)
        x.set_source_rgba(*c(RED if hi else CREAM,kk)); x.arc(AX,Yy,r,0,7); x.fill()
        text(x,"1765년 무렵" if hi else f"{yr}",AX-40,Yy+16,46 if hi else 44,c(AMBER if hi else CREAM,kk),outline=c(INK,kk),ow=6,anchor='r')
        if hi:
            x.set_source_rgba(*c(RED,0.25*kk)); rrect(x,AX+60,Yy-62,560,124,18); x.fill()
            text(x,lbl,AX+80,Yy-8,40,c(CREAM,kk),anchor='l')
            text(x,sub,AX+80,Yy+44,44,c(AMBER,kk),anchor='l',outline=c(INK,kk),ow=6)
        else:
            text(x,lbl+(" · "+sub if sub else ""),AX+80,Yy+14,40,c(CREAM,0.95*kk),anchor='l')
    kd=ease((lt-(T_1770-T_CHART)-1.6)/0.6)
    if kd>0:
        x.set_source_rgba(*c(CREAM,0.5*kd)); x.set_line_width(5); x.set_dash([14,12]); x.move_to(AX,Y1+20); x.line_to(AX,Y1+20+60*kd); x.stroke(); x.set_dash([])
        text(x,"그녀 말이라는 소문은 수십 년 뒤",AX+80,Y1+70,32,c(CREAM,0.7*kd),anchor='l',bold=False)
    x.restore()
    text(x,"출처: 위키백과·History.com·베르사유 궁전 (루소 집필 1765~67년)",540,365,24,c(CREAM,0.5),bold=False)
def sc_brioche(x,lt,t,dur):  # 22.55–26.75 케이크 X → 브리오슈
    z=1.03+0.07*ease(lt/dur); px=-30*ease(lt/dur)
    x.set_source(vgrad(0,H,[(0,c((0x3A,0x24,0x1A))),(1,c((0x14,0x0C,0x08)))])); x.paint()
    rays(x,540,760,t,AMBER,n=18,a=0.06,spd=0.2)
    cam_begin(x,z,px,0,1.0)
    x.set_source_rgba(*c((0x5A,0x3A,0x26))); x.rectangle(-200,1020,W+400,900); x.fill()   # 식탁
    x.set_source_rgba(*c(CREAM,0.85)); ell(x,540,1030,420,60); x.fill()                    # 접시
    kb=ease((lt-(T_BRI2-T_BRI)+0.3)/0.7)   # 브리오슈 등장
    kc=1-kb
    if kc>0.01:
        cake(x,540,1010,0.75,t,kc)
        kx=ease((lt-0.9)/0.4)
        if kx>0:
            x.set_source_rgba(*c(RED,kx*kc)); x.set_line_width(26); x.set_line_cap(cairo.LINE_CAP_ROUND)
            x.move_to(330,540); x.line_to(330+420*kx,540+440*kx); x.stroke()
            x.move_to(750,540); x.line_to(750-420*kx,540+440*kx); x.stroke()
    if kb>0:
        glow(x,540,820,420,GOLD,0.45*kb)
        brioche(x,540,1020-30*(1-kb),1.15,t,kb)
        text(x,"brioche",540,500,64,c(GOLD,kb),outline=c(INK,kb),ow=8,face="Serif")
        text(x,"버터·달걀로 만든 빵",540,570,40,c(CREAM,kb),outline=c(INK,kb),ow=6)
    x.restore()
    dust(x,t,GOLD,0.3)
def sc_tagged(x,lt,t,dur):  # 26.75–30.3 수십 년 뒤, 이름표가 붙음
    z=1.02+0.10*ease(lt/dur); px=25*math.sin(lt*0.5)
    paint_layer(x,LAY['press'][0][0],0.3,z,px,0); smoke(x,t,(0x50,0x40,0x3A),0.2,-200)
    paint_layer(x,LAY['press'][1][0],0.85,z,px,0)
    cam_begin(x,z,px,0,0.85)
    for rx in (300,780):   # 인쇄 롤러
        x.save(); x.translate(rx,1080); x.rotate(t*3); x.set_source_rgba(*c((0x6A,0x56,0x48))); x.arc(0,0,80,0,7); x.fill()
        for i in range(6): x.set_source_rgba(*c(INK)); x.rotate(math.pi/3); x.rectangle(-6,-80,12,80); x.fill()
        x.restore()
    x.save(); x.translate(540,640); x.rotate(-0.04); x.set_source_rgba(*c(CREAM)); x.rectangle(-330,-280,660,500); x.fill()
    text(x,"« Qu'ils mangent",0,-160,44,c(INK),face="Serif"); text(x,"de la brioche »",0,-100,44,c(INK),face="Serif")
    for i in range(4): x.set_source_rgba(*c(INK,0.3)); x.rectangle(-270,-30+i*50,540 if i%2 else 400,12); x.fill()
    x.restore()
    k=ease((lt-0.5)/0.45); fly=1-k
    tag(x,560+260*fly,820-520*fly,-0.12+0.8*fly,1.15,"— 앙투아네트",max(k,0.01))
    if 0<lt-0.95<0.25: x.set_source_rgba(*c(CREAM,0.35*(1-(lt-0.95)/0.25))); x.paint()
    x.restore()
    for sx,sy,rot,s,v,ph in SHEETS[:6]:
        yy=((sy*H+v*t*1.5)%(H+400))-200; xx=sx+math.sin(t+ph)*40; sheet(x,xx,yy,rot+t*0.4*math.sin(ph),s,0.7)
def sc_twist(x,lt,t,dur):  # 30.3–34.9 반전: 이름표가 떨어져 나감
    x.set_source(vgrad(0,H,[(0,c(INK)),(1,c((0x3A,0x16,0x10)))])); x.paint()
    rays(x,540,1500,t,AMBER,n=20,a=0.08,spd=0.2)
    z=1.0+0.08*ease(lt/dur)
    x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    glow(x,540,800,600,AMBER,0.30)
    x.set_source_rgba(*c((0x2A,0x18,0x12))); x.rectangle(0,1120,W,800); x.fill()
    queen(x,540,1120,760,c((0x05,0x04,0x04)),t)
    kl=ease((lt-(T_LABEL-T_TW))/0.8)   # '남이 붙인 이름표'에서 떨어져 나감
    if kl<1:
        tag(x,640+520*kl,640-420*kl,-0.15+1.6*kl,1.0,"철없는 왕비",1.0)
    if kl>0:
        text(x,"남이 붙인 이름표",540,330,72,c(AMBER,kl),outline=c(INK,kl),ow=10)
    x.restore()
    embers(x,t,0.7)
def sc_end(x,lt,t,dur):
    z=1.08-0.06*ease(lt/dur); px=30-30*ease(lt/dur)
    far,mid,near=LAY['palace']
    paint_layer(x,far[0],far[1],z,px,0); paint_layer(x,mid[0],mid[1],z,px,0); paint_layer(x,near[0],near[1],z,px,0)
    cam_begin(x,z,px,0,1.0)
    cake(x,330,1110,0.55,t,1.0); glow(x,760,960,260,GOLD,0.35); brioche(x,760,1110,0.75,t,1.0)
    text(x,"VS",545,960,80,c(CREAM),outline=c(INK),ow=10)
    x.restore()
    confetti(x,t,[GOLD,CREAM],0.5)
    FX['bloom']=0.6
SCENES=[(0.0,T_BREAD,sc_hook),(T_BREAD,T_SYM,sc_bread),(T_SYM,T_BUT,sc_symbol),(T_BUT,T_BOOK,sc_but),(T_BOOK,T_CHART,sc_book),
        (T_CHART,T_BRI,sc_chart),(T_BRI,T_TAG,sc_brioche),(T_TAG,T_TW,sc_tagged),(T_TW,T_END,sc_twist),(T_END,END,sc_end)]
# ---------- 자막 (fxkit 승인 규격) ----------
Wh=fxkit.WHITE; Y=fxkit.YEL
CAPS=[(0.0,T_BREAD,[[("앙투아네트,",Wh)],[("케이크",Y),(" 먹으랬다고요?",Wh)]]),
 (T_BREAD,T_SYM,[[("빵이 없어 굶는 백성에게",Wh)],[("했다는 말이죠",Wh)]]),
 (T_SYM,T_BUT,[[("그래서 ",Wh),("철없는 왕비",Y),("의",Wh)],[("상징이 됐고요",Wh)]]),
 (T_BOOK,T_NAME,[[("이 말, 처음 나온 곳은",Wh)],[("루소의 책",Y),("입니다",Wh)]]),
 (T_NAME,T_CHART,[[("이름도 없이,",Wh)],[("'어느 높은 공주'",Y),("의 말로요",Wh)]]),
 (T_CHART,T_KID,[[("그 대목을 쓸 무렵,",Wh)],[("앙투아네트는 ",Wh),("10살쯤",Y)]]),
 (T_KID,T_1770,[[("아직 ",Wh),("오스트리아",Y),("에 살던",Wh)],[("아이였죠",Wh)]]),
 (T_1770,T_BRI,[[("프랑스엔 ",Wh),("1770년",Y),("에",Wh)],[("왔으니까요",Wh)]]),
 (T_BRI,T_BRI2,[[("게다가 원래 말은",Wh)],[("케이크가 아니라,",Wh)]]),
 (T_BRI2,T_TAG,[[("버터 빵 ",Wh),("'브리오슈'",Y),("였고요",Wh)]]),
 (T_TAG,T_DEC,[[("그녀 말이라고 붙은 건,",Wh)]]),
 (T_DEC,T_TW,[[("죽고 나서 ",Wh),("수십 년 뒤",Y),("입니다",Wh)]]),
 (T_TW,T_MOUTH,[[("그녀를 철없게 만든 건,",Wh)]]),
 (T_MOUTH,T_LABEL,[[("그녀의 입이 아니라,",Wh)]]),
 (T_LABEL,T_END,[[("남이 붙인 ",Wh),("이름표",Y),("였습니다",Wh)]]),
 (T_END,END,[[("여러분, 이 말",Wh)],[("믿었어요, 안 믿었어요?",Y)]])]
def pil2surf(im):
    a=np.asarray(im.convert('RGBA')).astype(np.float32); al=a[...,3:4]/255
    bgra=np.concatenate([a[...,2::-1]*al,a[...,3:4]],-1).astype(np.uint8).copy()
    h,w=bgra.shape[:2]; s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); np.ndarray((h,w,4),np.uint8,s.get_data())[:]=bgra; s.mark_dirty(); return s
def top_label(s_txt,y=205,size=38):
    s,x=S(); x.select_font_face("Pretendard",cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); x.set_font_size(size)
    w1=x.text_extents("● ").x_advance; w2=x.text_extents(s_txt).x_advance; X=(W-w1-w2)/2
    x.move_to(X,y); x.text_path("● "); x.set_source_rgba(*c(AMBER)); x.fill()
    x.move_to(X+w1,y); x.text_path(s_txt); x.set_source_rgba(*c(INK,0.9)); x.set_line_width(7); x.stroke_preserve(); x.set_source_rgba(*c(CREAM,0.92)); x.fill()
    return s
NEXH=fxkit.NEXH; NX,NY=fxkit.NX,fxkit.NY
def load_nex(e):
    im=cv2.imread(f'{NEXD}/nex_{e}.png',-1); w=int(im.shape[1]*NEXH/im.shape[0]); im=cv2.resize(im,(w,NEXH),interpolation=cv2.INTER_AREA)
    a=im[...,3:4].astype(np.float32)/255; pm=(im[...,:3].astype(np.float32)*a).astype(np.uint8)
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,NEXH); np.ndarray((NEXH,w,4),np.uint8,s.get_data())[:]=np.concatenate([pm,im[...,3:4]],-1); s.mark_dirty(); return s
def nex_expr(t):
    if 0.3<=t<T_BREAD: return 'shock'
    if T_BOOK<=t<T_CHART or T_END<=t: return 'think'
    if T_CHART<=t<T_TAG or T_TW<=t<T_END: return 'point'
    return 'idle'
def nex_off(t): return T_BUT<=t<T_BOOK
def to_np(s):
    a=np.ndarray((H,W,4),np.uint8,s.get_data()); return a[...,2::-1].astype(np.float32)/255
def from_np(s,rgb):
    a=np.ndarray((H,W,4),np.uint8,s.get_data()); u=(np.clip(rgb,0,1)*255).astype(np.uint8)
    a[...,0]=u[...,2]; a[...,1]=u[...,1]; a[...,2]=u[...,0]; a[...,3]=255; s.mark_dirty()
def render(fs,x,f,t):
    FX.clear(); x.set_source_rgb(0,0,0); x.paint()
    cur=None
    for i,(st,en,fn) in enumerate(SCENES):
        if st<=t<en: fn(x,t-st,t,en-st); cur=(i,st,fn); break
    fs.flush(); sc=to_np(fs)
    if FX.get('vol',0)>0:   # 훅: 빛줄기·안개 (가리개 = 어두운 실루엣)
        occ=np.clip((0.22-(sc@fxkit.LUMW))/0.12,0,1)
        sc=fxkit.volumetric(sc,occ,FX['sun'],w=FX['vol'],t=t)
    if FX.get('bloom',0)>0:   # 궁전 창문 발광
        em=None
        if EMIS is not None:
            e2,ex=S(); z=1.0; ex.set_source_surface(EMIS,-W*(PAD-1)/2,-H*(PAD-1)/2); ex.paint(); e2.flush()
            em=to_np(e2)*np.array([1.0,0.75,0.4],np.float32)*0.6
        sc=fxkit.bloom(sc,em,w=FX['bloom'])
    sc=fxkit.grade(sc); from_np(fs,sc)
    if cur and cur[0]>0 and t-cur[1]<0.22: x.set_source_rgba(*c(CREAM,0.45*(1-(t-cur[1])/0.22))); x.paint()
    x.set_source_surface(TOPS,0,0); x.paint()
    if t<T_BREAD: x.set_source_surface(SUB,0,0); x.paint_with_alpha(0.9)
    if not nex_off(t):
        e=nex_expr(t); nk=ease((t-0.3)/0.35); br=1+0.02*math.sin(2*math.pi*t/3)
        x.save(); x.translate(NX,NY+NEXH*(1-br)+(1-nk)*30); x.scale(1,br); x.set_source_surface(NEX[e],0,0); x.paint_with_alpha(nk); x.restore()
    g=cairo.RadialGradient(540,860,300,540,860,1250); g.add_color_stop_rgba(0,0,0,0,0); g.add_color_stop_rgba(1,0,0,0,0.5); x.set_source(g); x.paint()
    x.save(); x.scale(2,2); x.set_source_surface(GR[(f//2)%4],0,0); x.get_source().set_filter(cairo.FILTER_NEAREST); x.paint(); x.restore()
    for a,b,CS,xy in CAPL:   # 자막은 맨 마지막
        if a<=t<b:
            k=ease((t-a)/0.2); x.save(); x.translate(xy[0],xy[1]+(1-k)*20); x.set_source_surface(CS,0,0); x.paint_with_alpha(k); x.restore()
def main():
    build()
    global CAPL,TOPS,NEX,GR,SUB
    CAPL=[]
    for a,b,l in CAPS:
        im,xy=fxkit.caption_layer(l); CAPL.append((a,b,pil2surf(im),xy))
    TOPS=top_label("알고 보면 다른 사건"); SUB=top_label("1755–1793 · 프랑스 왕비",265,34)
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
