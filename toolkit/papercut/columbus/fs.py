# 풀스크린 다층 장면 렌더러 (콜럼버스 '평평한 지구' 편) — cairo 그리기 + fxkit(빛줄기·발광·색보정) + 승인 자막
import cairo, math, numpy as np, cv2, subprocess, sys, os
sys.path.insert(0,'/home/claude/ainex-media/toolkit/papercut')
import fxkit
from PIL import Image
W,H=1080,1920; FPS=30; END=41.0; N=int(END*FPS)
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
# ---------- 소품 ----------
SEA=(0x1A,0x3A,0x52); SEA2=(0x2A,0x5A,0x72); LAND=(0x8F,0xA3,0x9A)
def ship(x,cx,by,s,t,col=(0x0A,0x0C,0x10),sail=(0xE8,0xDC,0xC0),bob=True):
    x.save(); x.translate(cx,by+(6*math.sin(t*2.1) if bob else 0)); x.rotate(0.03*math.sin(t*1.7) if bob else 0); x.scale(s,s)
    x.set_source_rgba(*col); x.move_to(-260,-60); x.line_to(260,-90); x.line_to(200,0); x.line_to(-200,0); x.close_path(); x.fill()
    x.rectangle(-260,-110,90,52); x.fill(); x.rectangle(180,-130,80,44); x.fill()
    for mx_,mh in ((-120,330),(20,400),(150,280)):
        x.set_source_rgba(*col); x.rectangle(mx_-6,-60-mh,12,mh); x.fill()
        bw=60+mh*0.18; puff=10*math.sin(t*1.5+mx_)
        for j,(yy,hh) in enumerate(((-60-mh+30,mh*0.38),(-60-mh*0.55,mh*0.36))):
            x.set_source_rgba(*sail); x.move_to(mx_-bw,yy); x.line_to(mx_+bw,yy); x.curve_to(mx_+bw+puff,yy+hh*0.5,mx_+bw+puff,yy+hh*0.5,mx_+bw-6,yy+hh); x.line_to(mx_-bw+6,yy+hh); x.curve_to(mx_-bw+puff,yy+hh*0.5,mx_-bw+puff,yy+hh*0.5,mx_-bw,yy); x.close_path(); x.fill()
            if j==0 and mx_==20: x.set_source_rgba(*c(RED,0.9)); x.rectangle(mx_-10,yy+hh*0.3,20,hh*0.4); x.fill(); x.rectangle(mx_-bw*0.4,yy+hh*0.45,bw*0.8,hh*0.12); x.fill()
    x.set_source_rgba(*col); x.move_to(260,-90); x.line_to(380,-160); x.set_line_width(8); x.stroke()
    x.restore()
CONT=[(-0.6,0.3,0.35,0.22),(0.1,-0.2,0.28,0.4),(0.9,0.1,0.3,0.25),(1.8,0.35,0.2,0.18),(2.6,-0.3,0.33,0.2),(3.6,0.2,0.4,0.3),(4.5,-0.1,0.25,0.35),(5.4,0.4,0.22,0.15)]
def globe(x,cx,cy,r,t,k=1.0,spin=0.25,sea=SEA2,land=LAND):
    x.save(); x.arc(cx,cy,r,0,7); x.clip()
    g=cairo.RadialGradient(cx-r*0.35,cy-r*0.35,r*0.1,cx,cy,r*1.05); g.add_color_stop_rgba(0,*c(mix(sea,(255,255,255),0.25),k)); g.add_color_stop_rgba(1,*c(mix(sea,INK,0.5),k)); x.set_source(g); x.paint()
    for lo,la,w,h in CONT:
        a=(lo+t*spin)%(2*math.pi)-math.pi
        if abs(a)>math.pi/2: continue
        px_=cx+r*math.sin(a); sq=math.cos(a)
        x.set_source_rgba(*c(land,0.95*k)); ell(x,px_,cy+la*r,max(2,w*r*sq),h*r); x.fill()
    x.set_source_rgba(*c(CREAM,0.18*k)); x.set_line_width(3)
    for i in range(1,6): ell(x,cx,cy,r*abs(math.cos(i*math.pi/6+t*spin%(math.pi/6))),r); x.stroke()
    for la in (-0.5,0,0.5): x.move_to(cx-r,cy+la*r); x.line_to(cx+r,cy+la*r); x.stroke()
    g=cairo.RadialGradient(cx+r*0.3,cy+r*0.3,r*0.3,cx,cy,r); g.add_color_stop_rgba(0,0,0,0,0); g.add_color_stop_rgba(1,0,0,0,0.45*k); x.set_source(g); x.paint()
    x.restore(); x.set_source_rgba(*c(CREAM,0.5*k)); x.set_line_width(4); x.arc(cx,cy,r,0,7); x.stroke()
def waves(x,t,y0,col,amp=18,lam=180,spd=1.0,a=1.0,bottom=H+300):
    x.move_to(-200,bottom)
    for X in range(-200,W+220,20): x.line_to(X,y0+amp*math.sin(X/lam*2*math.pi+t*spd)+amp*0.4*math.sin(X/(lam*0.43)-t*spd*1.7))
    x.line_to(W+200,bottom); x.close_path(); x.set_source_rgba(*c(col,a)); x.fill()
def stamp(x,cx,cy,rot,s,label,k=1.0,col=RED):
    x.save(); x.translate(cx,cy); x.rotate(rot); x.scale(s,s); x.set_source_rgba(*c(col,0.9*k)); x.set_line_width(12); rrect(x,-260,-80,520,160,20); x.stroke()
    text(x,label,0,28,86,c(col,0.95*k)); x.restore()
def book(x,cx,cy,s,k=1.0):
    x.save(); x.translate(cx,cy); x.scale(s,s)
    x.set_source_rgba(*c((0x5A,0x22,0x1A),k)); rrect(x,-150,-210,300,420,14); x.fill()
    x.set_source_rgba(*c(GOLD,k)); x.rectangle(-110,-150,220,8); x.rectangle(-110,140,220,8); x.fill()
    text(x,"COLUMBUS",0,-60,40,c(GOLD,k),face="Serif"); text(x,"1828",0,10,44,c(CREAM,k),face="Serif")
    x.set_source_rgba(*c(CREAM,0.9*k)); x.rectangle(150,-200,14,400); x.fill(); x.restore()
STARS=[(R.uniform(0,W),R.uniform(0,900),R.uniform(1,3),R.uniform(0,6)) for _ in range(120)]
def stars(x,t,a=0.8):
    for sx,sy,r,ph in STARS: x.set_source_rgba(*c(CREAM,a*(0.4+0.6*abs(math.sin(t*1.5+ph))))); x.arc(sx,sy,r,0,7); x.fill()
EMIS=None
def L_sky(x):
    x.set_source(vgrad(-200,1150,[(0,c((0x0C,0x12,0x26))),(0.55,c((0x2A,0x2C,0x4A))),(0.85,c((0x9A,0x4A,0x3A))),(1,c(AMBER))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    x.set_source_rgba(*c((0xFF,0xE6,0xB8))); x.arc(760,1010,70,0,7); x.fill()
def L_seafar(x):
    x.set_source(vgrad(1040,1400,[(0,c((0x3A,0x40,0x58))),(1,c((0x14,0x22,0x34)))])); x.rectangle(-200,1040,W+400,H); x.fill()
    for i in range(14): x.set_source_rgba(*c(AMBER,0.35-i*0.02)); x.rectangle(700-i*6,1050+i*14,120+i*12,4); x.fill()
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
def L_hall(x):
    x.set_source(vgrad(-200,H+200,[(0,c((0x2A,0x0C,0x0E))),(1,c((0x0C,0x06,0x08)))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    for i in range(-1,9):
        x.set_source_rgba(*c((0x3A,0x16,0x16))); x.rectangle(i*150+30,150,60,1000); x.fill()
        x.arc(i*150+135,150,45,math.pi,0); x.set_line_width(14); x.stroke()
    x.set_source_rgba(*c((0x4A,0x20,0x14))); x.rectangle(-200,1000,W+400,140); x.fill()
LAY={}
def build():
    global EMIS
    LAY['sea']=[(layer(L_sky,6),0.25),(layer(L_seafar,2),0.55)]
    s,x=S(int(W*PAD),int(H*PAD)); x.translate(W*(PAD-1)/2,H*(PAD-1)/2); x.set_source_rgba(1,0.85,0.6,1); x.arc(760,1010,90,0,7); x.fill(); EMIS=blur_surf(s,20)
    LAY['study']=[(layer(L_study,5),0.35),(layer(L_desk,1),0.9)]
    LAY['hall']=[(layer(L_hall,4),0.35)]
def paint_layer(x,surf,depth,z,px,py):
    sc=1+(z-1)*depth; x.save(); x.translate(W/2+px*depth,H*0.5+py*depth); x.scale(sc,sc); x.translate(-W/2*PAD,-H/2*PAD)
    x.set_source_surface(surf,0,0); x.get_source().set_filter(cairo.FILTER_BILINEAR); x.paint(); x.restore()
def cam_begin(x,z,px,py,depth):
    sc=1+(z-1)*depth; x.save(); x.translate(W/2+px*depth,H*0.5+py*depth); x.scale(sc,sc); x.translate(-W/2,-H/2)
# ---------- 장면 (시각은 TTS 실측) ----------
T_KNEW,T_ROUND,T_FIGHT,T_SMALL,T_WEST,T_EXP,T_FAR,T_BUT,T_RIGHT,T_AMER,T_SAIL,T_FLAT,T_1828,T_WRI,T_TW,T_PEO,T_COL,T_END=3.15,5.35,6.55,9.5,12.45,14.85,16.8,17.95,19.15,21.35,22.8,24.9,27.95,29.55,32.05,33.45,34.9,36.0
FX={}
def sea_bg(x,z,px,t,dusk=1.0):
    far,mid=LAY['sea']; paint_layer(x,far[0],far[1],z,px,0); stars(x,t,0.6*dusk); paint_layer(x,mid[0],mid[1],z,px,0)
def sc_hook(x,lt,t,dur):  # 노을 바다 + 배 + 떠오르는 지구본
    z=1.0+0.10*ease(lt/dur); px=-25*ease(lt/dur)
    sea_bg(x,z,px,t); smoke(x,t,(0xF0,0xC0,0x90),0.07,-500)
    cam_begin(x,z,px,0,1.0)
    k=ease(lt/0.6); glow(x,540,560,380,AMBER,0.35*k); globe(x,540,560,230*(0.8+0.2*k),t,k)
    waves(x,t,1120,(0x14,0x22,0x34),amp=14,spd=1.2)
    ship(x,330,1150,0.95,t,sail=(0x5A,0x4A,0x40))
    waves(x,t+1,1170,(0x0A,0x12,0x1E),amp=20,lam=240,spd=1.6)
    x.restore(); dust(x,t,CREAM,0.2)
    FX['vol']=1-ease((lt-2.2)/0.6); FX['bloom']=0.8; FX['sun']=(760+px*0.25,1010)
def sc_scholars(x,lt,t,dur):  # 학자의 서재: 책상 위 지구본, 학자 실루엣
    z=1.02+0.08*ease(lt/dur); px=20*math.sin(lt*0.5)
    paint_layer(x,LAY['study'][0][0],0.35,z,px,0)
    fl=0.75+0.15*math.sin(t*13)+0.1*math.sin(t*7.3); glow(x,820,900,800,AMBER,0.45*fl)
    paint_layer(x,LAY['study'][1][0],0.9,z,px,0)
    cam_begin(x,z,px,0,0.9)
    x.set_source_rgba(*c((0x6A,0x4A,0x2A))); x.rectangle(520,1040,16,60); x.fill(); x.arc(528,760,300,0.25*math.pi,0.75*math.pi); x.set_line_width(10); x.stroke()
    globe(x,528,760,260,t*0.6+lt*0.8,1.0)
    for i,(px_,hh,arm) in enumerate(((170,560,0.9),(900,520,-0.4))): person(x,px_,1100,hh,c((0x0A,0x07,0x06)),arm=arm+0.05*math.sin(t*2+i))
    x.set_source_rgba(*c(CREAM)); x.rectangle(780,960,26,80); x.fill(); ell(x,793,942+2*math.sin(t*20),10*fl,22*fl); x.set_source_rgba(*c(AMBER)); x.fill()
    if lt>T_ROUND-T_KNEW:
        kk=ease((lt-(T_ROUND-T_KNEW))/0.4); stamp(x,540,1000,-0.08,0.9*kk+0.01,"둥글다 ✓",kk,col=GOLD)
    x.restore(); dust(x,t,AMBER,0.3)
def sc_size(x,lt,t,dur):  # 실제 지구 vs 콜럼버스가 계산한 지구
    x.set_source(vgrad(0,H,[(0,c((0x0A,0x10,0x20))),(1,c(NAVY))])); x.paint(); stars(x,t,0.7)
    z=1.0+0.05*ease(lt/dur); x.save(); x.translate(540,700); x.scale(z,z); x.translate(-540,-700)
    ka=ease(lt/0.6)
    text(x,"모양이 아니라, 크기",540,300,64,c(CREAM,ka),outline=c(INK,ka),ow=8)
    glow(x,330,700,330,SEA2,0.4*ka); globe(x,330,700,250,t,ka)
    text(x,"실제 지구",330,1040,46,c(CREAM,ka),outline=c(INK,ka),ow=6)
    ks=ease((lt-(T_SMALL-T_FIGHT)+0.2)/0.9)
    if ks>0:
        r2=250-80*ks; glow(x,800,700,r2*1.4,AMBER,0.35*ks); globe(x,800,700,r2,t*1.3,ks,sea=(0x3A,0x5A,0x6A),land=AMBER)
        text(x,"콜럼버스의 지구",800,1040,46,c(AMBER,ks),outline=c(INK,ks),ow=6)
        for d in (-1,1):
            x.set_source_rgba(*c(AMBER,0.8*ks)); x.set_line_width(6); x.move_to(800+d*(r2+50),700); x.line_to(800+d*(r2+14),700); x.stroke()
            x.move_to(800+d*(r2+14),700); x.line_to(800+d*(r2+34),686); x.line_to(800+d*(r2+34),714); x.close_path(); x.fill()
    x.restore()
def sc_west(x,lt,t,dur):  # 서쪽으로 조금만 가면 아시아? (짧은 화살표 착각)
    z=1.03+0.07*ease(lt/dur); px=-40*ease(lt/dur)
    sea_bg(x,z,px,t,0.6)
    cam_begin(x,z,px,0,1.0)
    waves(x,t,1100,(0x1A,0x2E,0x44),amp=16,spd=1.3)
    k=ease((lt-0.3)/0.8)
    x.set_source_rgba(*c(GOLD,0.9)); x.set_line_width(14); x.set_dash([30,18]); x.move_to(900,760); x.curve_to(700,600,450,600,250,700*1.0); x.stroke(); x.set_dash([])
    x.move_to(232,708); x.line_to(276,666); x.line_to(290,724); x.close_path(); x.fill()
    x.set_source_rgba(*c(LAND,k)); ell(x,130,820,200,110); x.fill(); ell(x,60,700,120,90); x.fill()
    text(x,"아시아?",160,620,62,c(AMBER,k),outline=c(INK,k),ow=8)
    text(x,"스페인",930,860,44,c(CREAM),outline=c(INK),ow=6)
    sp=ease(lt/dur); ship(x,880-380*sp,1150,0.6,t,sail=(0xC8,0xB8,0x98))
    waves(x,t+2,1180,(0x0A,0x14,0x22),amp=18,lam=220,spd=1.6)
    x.restore()
def sc_experts(x,lt,t,dur):  # 붉은 회의장, 고개 젓는 전문가들, '너무 멀다' 도장
    z=1.0+0.10*ease(lt/dur); sh=math.sin(t*23)*1.5
    paint_layer(x,LAY['hall'][0][0],0.35,z,0,sh); glow(x,540,700,700,RED,0.25)
    cam_begin(x,z,0,sh,0.9)
    for i,px_ in enumerate((180,400,640,880)):
        x.save(); x.translate(px_,1000); x.rotate(0.06*math.sin(t*6+i*1.3)); x.translate(-px_,-1000)
        person(x,px_,1150,460,c((0x05,0x03,0x04)),arm=0.0); x.restore()
    x.set_source_rgba(*c((0x22,0x0E,0x0A))); x.rectangle(-100,1000,W+200,160); x.fill()
    for i in range(4): sheet(x,250+i*190,1010,(-0.2+0.15*i),0.22,0.85)
    if lt>T_FAR-T_EXP-0.1:
        kk=ease((lt-(T_FAR-T_EXP-0.1))/0.25); stamp(x,540,480,-0.14,1.6-0.5*kk,"너무 멀다",kk)
    x.restore(); embers(x,t,0.35)
def sc_but(x,lt,t,dur):
    x.set_source_rgba(*c((0x5A,0x10,0x10))); x.paint(); rays(x,540,900,t,RED,n=16,a=0.35,spd=0.5)
    g=cairo.RadialGradient(540,900,0,540,900,1100); g.add_color_stop_rgba(0,*c(INK,0)); g.add_color_stop_rgba(1,*c(INK,0.85)); x.set_source(g); x.paint()
    k=ease(lt/0.25); sc=1.25-0.25*k
    x.save(); x.translate(540,900); x.scale(sc,sc); x.translate(-540,-900)
    text(x,"그런데 말이죠",540+math.sin(t*40)*3*(1-k),930,130,c(CREAM,k),outline=c(INK,k),ow=14); x.restore()
def sc_right(x,lt,t,dur):  # 끝없는 바다, 가운데 솟는 아메리카, 아메리카가 없으면 작은 배는 바다 한가운데
    x.set_source(vgrad(0,H,[(0,c((0x08,0x0C,0x16))),(0.5,c((0x16,0x1E,0x2E))),(1,c((0x30,0x0E,0x0C)))])); x.paint()
    z=1.0+0.06*ease(lt/dur); sh=math.sin(t*17)*2
    x.save(); x.translate(540,800+sh); x.scale(z,z); x.translate(-540,-800)
    # 위에서 본 지도: 유럽(오른쪽) — 아시아(왼쪽), 사이 넓은 바다
    x.set_source_rgba(*c((0x14,0x2C,0x44))); rrect(x,60,300,960,780,30); x.fill()
    for i in range(8): x.set_source_rgba(*c(CREAM,0.07)); x.rectangle(60,320+i*95,960,3); x.fill()
    x.set_source_rgba(*c(LAND)); ell(x,1000,620,90,220); x.fill(); ell(x,80,640,90,240); x.fill()
    text(x,"유럽",960,450,40,c(CREAM),outline=c(INK),ow=6); text(x,"아시아",130,450,40,c(CREAM),outline=c(INK),ow=6)
    ka=ease((lt-(T_AMER-T_RIGHT)+0.2)/0.6)
    kg=ease((lt-(T_SAIL-T_RIGHT))/0.5)   # '없었다면' → 아메리카가 흐려짐
    am=ka*(1-0.85*kg)
    if am>0:
        x.set_source_rgba(*c(SAGE,am)); x.move_to(560,330); x.curve_to(680,380,640,560,600,640); x.curve_to(700,720,680,900,600,1040); x.curve_to(540,960,540,760,500,660); x.curve_to(420,560,480,380,560,330); x.close_path(); x.fill()
        text(x,"아메리카",590,960,44,c(INK,am),outline=c(CREAM,am),ow=6)
    if kg>0: stamp(x,590,690,-0.2,0.8*kg+0.01,"없다면?",kg)
    # 항로: 유럽 → 서쪽
    p=min(1,lt/dur*1.3); x.set_source_rgba(*c(GOLD,0.9)); x.set_line_width(8); x.set_dash([20,14]); x.move_to(930,700); x.line_to(930-760*p,700); x.stroke(); x.set_dash([])
    ship(x,930-760*p,705,0.16,t,col=(0x05,0x05,0x08),sail=CREAM)
    if kg>0:
        x.set_source_rgba(*c(RED,0.35*kg*(0.6+0.4*math.sin(t*6)))); rrect(x,60,300,960,780,30); x.set_line_width(14); x.stroke()
    x.restore()
    waves(x,t,1110,(0x0A,0x10,0x1A),amp=22,lam=260,spd=1.8,a=0.95)
def sc_flat(x,lt,t,dur):  # 평평한 지구 전설: 원반 끝에서 떨어지는 배 + 물음표
    x.set_source(vgrad(0,H,[(0,c((0x10,0x0E,0x1A))),(1,c((0x3A,0x22,0x1A)))])); x.paint(); stars(x,t,0.6)
    z=1.0+0.08*ease(lt/dur); x.save(); x.translate(540,800); x.scale(z,z); x.translate(-540,-800); x.rotate(0.0)
    cx,cy=540,760; k=ease(lt/0.6)
    x.set_source_rgba(*c((0x5A,0x3A,0x26),k)); ell(x,cx,cy+40,430,120); x.fill()
    x.set_source_rgba(*c(SEA2,k)); ell(x,cx,cy,430,110); x.fill()
    x.set_source_rgba(*c(LAND,k)); ell(x,cx-40,cy-10,160,50); x.fill()
    for i in range(6):  # 가장자리 폭포
        X=cx+380+i*8; x.set_source_rgba(*c((0x9A,0xC8,0xD8),0.5*k)); x.rectangle(X-130+i*20,cy+40,14,200+60*math.sin(t*3+i)); x.fill()
    fall=(lt*0.5)%1.0; ship(x,880+20*fall,cy-30+380*fall*fall,0.18,t,bob=False)
    kq=ease((lt-0.8)/0.5); text(x,"?",540,450,220,c(AMBER,kq),outline=c(INK,kq),ow=12)
    x.restore(); dust(x,t,CREAM,0.2)
def sc_chart(x,lt,t,dur):  # 숫자·연표 1컷: 1492 항해 → 1828 전기
    x.set_source(vgrad(0,H,[(0,c((0x10,0x16,0x22))),(1,c(NAVY))])); x.paint()
    glow(x,540,650,800,AMBER,0.16); dust(x,t,AMBER,0.25)
    z=1.0+0.04*ease(lt/dur); x.save(); x.translate(540,650); x.scale(z,z); x.translate(-540,-650)
    text(x,"평평한 지구 이야기, 언제 생겼나?",540,300,50,c(CREAM),outline=c(INK),ow=6)
    X0,X1,Y=170,910,700; k=ease(lt/0.7)
    x.set_source_rgba(*c(CREAM,0.7)); x.rectangle(X0,Y-3,(X1-X0)*k,6); x.fill()
    x.set_source_rgba(*c(CREAM)); x.arc(X0,Y,16,0,7); x.fill()
    text(x,"1492",X0,Y+80,52,c(CREAM),outline=c(INK),ow=6); text(x,"콜럼버스 항해",X0+20,Y+130,34,c(CREAM,0.9),bold=False)
    ship(x,X0,Y-60,0.22,t,col=(0x05,0x05,0x08),sail=CREAM)
    text(x,"이때 이미: 지구는 둥글다",X0+10,Y-210,30,c(SAGE),anchor='l',bold=False)
    kb=ease((lt-0.15)/0.5)
    if kb>0:
        r=(26)*(0.6+0.4*kb)*(1+0.08*math.sin(t*5)); x.set_source_rgba(*c(RED,kb)); x.arc(X1,Y,r,0,7); x.fill()
        text(x,"1828년",X1-10,Y+86,64,c(AMBER,kb),outline=c(INK,kb),ow=8)
        book(x,X1-20,Y-190,0.45*kb+0.01,kb)
    kw=ease((lt-(T_WRI-T_1828))/0.5)
    if kw>0:
        x.set_source_rgba(*c(RED,0.25*kw)); rrect(x,140,Y+190,800,120,18); x.fill()
        text(x,"한 작가의 콜럼버스 전기",540,Y+245,44,c(CREAM,kw))
        text(x,"'학자들은 평평하다 믿었다'",540,Y+292,34,c(AMBER,kw),bold=False)
    x.restore()
    text(x,"출처: History.com·NASA·바티칸 천문대·IEEE Spectrum",540,360,24,c(CREAM,0.5),bold=False)
def sc_twist(x,lt,t,dur):  # 반전: 갑판 위 콜럼버스 실루엣, 작은 지구본, '잘못 안 사람' 이름표
    x.set_source(vgrad(0,H,[(0,c(INK)),(1,c((0x3A,0x16,0x10)))])); x.paint()
    rays(x,540,1500,t,AMBER,n=20,a=0.08,spd=0.2)
    z=1.0+0.08*ease(lt/dur); x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    glow(x,540,800,600,AMBER,0.30)
    x.set_source_rgba(*c((0x2A,0x18,0x12))); x.rectangle(0,1120,W,800); x.fill()
    kp=ease((lt-(T_PEO-T_TW))/0.4)
    for i,px_ in enumerate((150,930)):   # 그 시절 사람들: 밝아지며 ✓
        person(x,px_,1120,420,c(mix((0x05,0x04,0x04),SAGE,0.5*kp)),arm=0)
    person(x,540,1120,680,c((0x05,0x04,0x04)),arm=-1.2)
    globe(x,690,520,70,t*2,1.0)   # 손에 든 작은 지구
    kl=ease((lt-(T_COL-T_TW))/0.4)
    if kl>0: stamp(x,540,330+120,-0.1,1.4-0.4*kl,"틀린 쪽",kl)
    x.restore(); embers(x,t,0.6)
def sc_end(x,lt,t,dur):
    z=1.08-0.06*ease(lt/dur); px=30-30*ease(lt/dur)
    sea_bg(x,z,px,t,0.4)
    cam_begin(x,z,px,0,1.0)
    waves(x,t,1110,(0x14,0x22,0x34),amp=14,spd=1.2)
    ship(x,540,1140,0.85,t,sail=(0xB8,0xA6,0x88))
    waves(x,t+1,1170,(0x0A,0x12,0x1E),amp=20,lam=240,spd=1.6)
    k=ease(lt/0.5)
    text(x,"천재?",300,560,110,c(GOLD,k),outline=c(INK,k),ow=12); text(x,"VS",540,560,70,c(CREAM,k),outline=c(INK,k),ow=10); text(x,"운?",790,560,110,c(AMBER,k),outline=c(INK,k),ow=12)
    x.restore(); FX['bloom']=0.6
SCENES=[(0.0,T_KNEW,sc_hook),(T_KNEW,T_FIGHT,sc_scholars),(T_FIGHT,T_WEST,sc_size),(T_WEST,T_EXP,sc_west),(T_EXP,T_BUT,sc_experts),(T_BUT,T_RIGHT,sc_but),
        (T_RIGHT,T_FLAT,sc_right),(T_FLAT,T_1828,sc_flat),(T_1828,T_TW,sc_chart),(T_TW,T_END,sc_twist),(T_END,END,sc_end)]
Wh=fxkit.WHITE; Y=fxkit.YEL
CAPS=[(0.0,T_KNEW,[[("콜럼버스,",Wh)],[("지구 둥근 거 ",Wh),("증명",Y),("했다고요?",Wh)]]),
 (T_KNEW,T_ROUND,[[("그때 배운 사람들은",Wh)],[("이미 알았어요",Wh)]]),
 (T_ROUND,T_FIGHT,[[("둥글다",Y),("는 거요",Wh)]]),
 (T_FIGHT,T_SMALL,[[("진짜 싸움은 모양이 아니라,",Wh)],[("크기",Y),("였죠",Wh)]]),
 (T_SMALL,T_WEST,[[("콜럼버스는 지구를",Wh)],[("훨씬 작게",Y),(" 계산했어요",Wh)]]),
 (T_WEST,T_EXP,[[("서쪽으로 조금만 가면",Wh)],[("아시아",Y),("라고요",Wh)]]),
 (T_EXP,T_FAR,[[("전문가들은",Wh)],[("고개를 저었죠",Wh)]]),
 (T_FAR,T_BUT,[[("너무 멀다",Y)]]),
 (T_RIGHT,T_AMER,[[("맞은 쪽은",Wh)],[("전문가들",Y),("이었어요",Wh)]]),
 (T_AMER,T_SAIL,[[("아메리카",Y),("가 없었다면,",Wh)]]),
 (T_SAIL,T_FLAT,[[("선원들은",Wh)],[("바다에서 끝났을 거예요",Wh)]]),
 (T_FLAT,T_1828,[[("그럼 ",Wh),("평평한 지구",Y),(" 얘기는",Wh)],[("어디서 왔을까요?",Wh)]]),
 (T_1828,T_WRI,[[("1828년",Y),(",",Wh)]]),
 (T_WRI,T_TW,[[("한 작가가 쓴",Wh)],[("콜럼버스 ",Wh),("전기",Y),("예요",Wh)]]),
 (T_TW,T_PEO,[[("지구를 잘못 안 건,",Wh)]]),
 (T_PEO,T_COL,[[("그 시절 사람들이 아니라",Wh)]]),
 (T_COL,T_END,[[("콜럼버스",Y),("였어요",Wh)]]),
 (T_END,END,[[("콜럼버스,",Wh)],[("천재",Y),("였을까요, ",Wh),("운",Y),("이었을까요?",Wh)]])]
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
    if 0.3<=t<T_KNEW: return 'shock'
    if T_FIGHT<=t<T_WEST or T_EXP<=t<T_BUT or T_FLAT<=t<T_1828 or T_END<=t: return 'think'
    if T_RIGHT<=t<T_FLAT or T_1828<=t<T_END: return 'point'
    return 'idle'
def nex_off(t): return T_BUT<=t<T_RIGHT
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
            e2,ex=S(); ex.set_source_surface(EMIS,-W*(PAD-1)/2,-H*(PAD-1)/2); ex.paint(); e2.flush()
            em=to_np(e2)*np.array([1.0,0.75,0.4],np.float32)*0.6
        sc=fxkit.bloom(sc,em,w=FX['bloom'])
    sc=fxkit.grade(sc); from_np(fs,sc)
    if cur and cur[0]>0 and t-cur[1]<0.22: x.set_source_rgba(*c(CREAM,0.45*(1-(t-cur[1])/0.22))); x.paint()
    x.set_source_surface(TOPS,0,0); x.paint()
    if t<T_KNEW: x.set_source_surface(SUB,0,0); x.paint_with_alpha(0.9)
    if not nex_off(t):
        e=nex_expr(t); nk=ease((t-0.3)/0.35); br=1+0.02*math.sin(2*math.pi*t/3)
        x.save(); x.translate(NX,NY+NEXH*(1-br)+(1-nk)*30); x.scale(1,br); x.set_source_surface(NEX[e],0,0); x.paint_with_alpha(nk); x.restore()
    g=cairo.RadialGradient(540,860,300,540,860,1250); g.add_color_stop_rgba(0,0,0,0,0); g.add_color_stop_rgba(1,0,0,0,0.5); x.set_source(g); x.paint()
    x.save(); x.scale(2,2); x.set_source_surface(GR[(f//2)%4],0,0); x.get_source().set_filter(cairo.FILTER_NEAREST); x.paint(); x.restore()
    for a,b,CS,xy in CAPL:   # 자막은 맨 마지막
        if a<=t<b:
            k=1.0 if a==0 else ease((t-a)/0.2); x.save(); x.translate(xy[0],xy[1]+(1-k)*20); x.set_source_surface(CS,0,0); x.paint_with_alpha(k); x.restore()
def main():
    build()
    global CAPL,TOPS,NEX,GR,SUB
    CAPL=[]
    for a,b,l in CAPS:
        im,xy=fxkit.caption_layer(l); CAPL.append((a,b,pil2surf(im),xy))
    TOPS=top_label("알고 보면 다른 사건"); SUB=top_label("1492 · 대서양 항해",265,34)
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
