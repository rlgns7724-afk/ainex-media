# 풀스크린 다층 장면 렌더러 (나폴레옹 키 편) — cairo 직접 그리기, 3겹 시차 + 카메라 + 움직이는 요소
import cairo, math, numpy as np, cv2, subprocess, sys, os
W,H=1080,1920; FPS=30; END=40.6; N=int(END*FPS)
NAVY=(0x1E,0x2A,0x3A); CREAM=(0xF2,0xEC,0xE1); SAGE=(0x8F,0xA3,0x9A); AMBER=(0xE9,0xA2,0x3B)
RED=(0xC8,0x3A,0x2A); ORANGE=(0xE8,0x6A,0x2C); INK=(0x0E,0x14,0x1E)
HERE=os.path.dirname(os.path.abspath(__file__))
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
def vgrad(x,y0,y1,stops):
    g=cairo.LinearGradient(0,y0,0,y1)
    for p,col in stops: g.add_color_stop_rgba(p,*col)
    return g
def text(x,s,X,Y,size,col,face="Pretendard",bold=True,anchor='c',outline=None,ow=8):
    x.select_font_face(face,cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL); x.set_font_size(size)
    e=x.text_extents(s); xx=X-e.x_advance/2 if anchor=='c' else X
    x.move_to(xx,Y); x.text_path(s)
    if outline: x.set_source_rgba(*outline); x.set_line_width(ow); x.set_line_join(cairo.LINE_JOIN_ROUND); x.stroke_preserve()
    x.set_source_rgba(*col); x.fill(); return e.x_advance
# ---------- 사람 실루엣(얼굴 없음, 이각모) ----------
def figure(x,cx,by,h,col,hat=True,coat=True,arm=0.0):
    s=h/400.0; x.save(); x.translate(cx,by); x.scale(s,s)
    x.set_source_rgba(*col)
    x.rectangle(-38,-150,30,150); x.rectangle(8,-150,30,150); x.fill()               # 다리
    x.move_to(-62,-300); x.line_to(62,-300); x.line_to(80,-130); x.line_to(-80,-130); x.close_path(); x.fill()  # 외투
    if coat: x.move_to(-80,-135); x.line_to(80,-135); x.line_to(70,-95); x.line_to(-70,-95); x.close_path(); x.fill()
    ell(x,0,-335,34,38); x.fill()                                                      # 머리
    x.save(); x.translate(60,-285); x.rotate(0.25+arm); x.rectangle(-14,0,28,120); x.restore(); x.fill()  # 팔
    x.save(); x.translate(-60,-285); x.rotate(-0.25); x.rectangle(-14,0,28,120); x.restore(); x.fill()
    if hat:
        x.move_to(-95,-352); x.curve_to(-60,-420,60,-420,95,-352); x.curve_to(40,-372,-40,-372,-95,-352); x.close_path(); x.fill()
    x.restore()
def flag(x,px,top,t,col,w=110,h=70,ph=0):
    x.set_source_rgba(*c(INK)); x.rectangle(px-3,top,6,260); x.fill()
    x.move_to(px+3,top)
    for i in range(11):
        u=i/10; x.line_to(px+3+u*w,top+math.sin(t*5+u*5+ph)*10*u)
    for i in range(10,-1,-1):
        u=i/10; x.line_to(px+3+u*w,top+h+math.sin(t*5+u*5+ph+0.6)*10*u)
    x.close_path(); x.set_source_rgba(*col); x.fill()
# ---------- 공용 동적 요소 ----------
R=np.random.default_rng(11)
SMOKE=[(R.uniform(-100,W+100),R.uniform(900,1700),R.uniform(80,220),R.uniform(10,40),R.uniform(0,6)) for _ in range(14)]
def smoke(x,t,col,alpha=0.18,y0=0):
    for sx,sy,r,v,ph in SMOKE:
        xx=(sx+v*t*2)%(W+400)-200; yy=sy+y0-v*t*0.6+math.sin(t+ph)*20
        g=cairo.RadialGradient(xx,yy,0,xx,yy,r); g.add_color_stop_rgba(0,*c(col,alpha)); g.add_color_stop_rgba(1,*c(col,0))
        x.set_source(g); x.arc(xx,yy,r,0,2*math.pi); x.fill()
DUST=[(R.uniform(0,W),R.uniform(0,H),R.uniform(1.5,4.5),R.uniform(8,30),R.uniform(0,6)) for _ in range(90)]
def dust(x,t,col,alpha=0.5):
    for dx,dy,r,v,ph in DUST:
        yy=(dy-v*t)%H; xx=dx+math.sin(t*0.7+ph)*18
        x.set_source_rgba(*c(col,alpha*(0.5+0.5*math.sin(t*2+ph)))); x.arc(xx,yy,r,0,2*math.pi); x.fill()
EMB=[(R.uniform(0,W),R.uniform(0,1),R.uniform(2,6),R.uniform(60,160),R.uniform(0,6)) for _ in range(60)]
def embers(x,t,alpha=0.9):
    for ex,ey,r,v,ph in EMB:
        yy=H-((ey*H+v*t*1.6)%(H+200)); xx=ex+math.sin(t*1.3+ph)*30
        x.set_source_rgba(*c(mix(ORANGE,AMBER,0.5+0.5*math.sin(ph)),alpha*(0.4+0.6*abs(math.sin(t*3+ph))))); x.arc(xx,yy,r,0,2*math.pi); x.fill()
def rays(x,cx,cy,t,col,n=18,a=0.12,spd=0.15):
    for i in range(n):
        ang=i/n*2*math.pi+t*spd
        x.move_to(cx,cy); x.arc(cx,cy,2600,ang,ang+math.pi/n*0.9); x.close_path()
        x.set_source_rgba(*c(col,a)); x.fill()
# ---------- 정적 레이어(장면별, 미리 그려 흐림 적용) ----------
PAD=1.18  # 카메라 여유
def layer(draw,blur=0):
    s,x=S(int(W*PAD),int(H*PAD)); x.translate(W*(PAD-1)/2,H*(PAD-1)/2); draw(x)
    return blur_surf(s,blur) if blur else s
def L_dusk_far(x):
    x.set_source(vgrad(x,-200,1300,[(0,c(INK)),(0.45,c((0x5A,0x2A,0x2A))),(0.8,c(ORANGE)),(1,c(AMBER))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    g=cairo.RadialGradient(540,1150,0,540,1150,420); g.add_color_stop_rgba(0,*c(AMBER,0.95)); g.add_color_stop_rgba(1,*c(AMBER,0)); x.set_source(g); x.arc(540,1150,420,0,7); x.fill()
    x.set_source_rgba(*c((0x3A,0x22,0x2A))); x.move_to(-200,1250)
    for xx in range(-200,W+201,20): x.line_to(xx,1180-90*math.sin(xx/210)-40*math.sin(xx/77))
    x.line_to(W+200,H+200); x.line_to(-200,H+200); x.close_path(); x.fill()
def L_dusk_mid(x):
    x.set_source_rgba(*c((0x22,0x18,0x22))); x.move_to(-200,1400)
    for xx in range(-200,W+201,20): x.line_to(xx,1330-60*math.sin(xx/160+1))
    x.line_to(W+200,H+200); x.line_to(-200,H+200); x.close_path(); x.fill()
    for i,tx in enumerate((80,230,760,900,1010)):   # 막사
        by=1335-60*math.sin(tx/160+1)+8; x.move_to(tx-70,by); x.line_to(tx,by-90); x.line_to(tx+70,by); x.close_path(); x.fill()
    for k in range(9): figure(x,330+k*48,1310,120,c((0x22,0x18,0x22)),hat=False)
def L_dusk_near(x):
    x.set_source_rgba(*c(INK)); x.move_to(-200,1700)
    x.curve_to(200,1480,520,1440,760,1520); x.curve_to(950,1580,1100,1560,W+200,1600); x.line_to(W+200,H+200); x.line_to(-200,H+200); x.close_path(); x.fill()
def L_wall(x):  # 촛불 방 벽
    x.set_source(vgrad(x,-200,H+200,[(0,c((0x2A,0x1E,0x1A))),(1,c((0x14,0x0E,0x0C)))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    for i in range(-2,14):
        x.set_source_rgba(*c((0x3A,0x28,0x20),0.35)); x.rectangle(i*110,-200,4,H+400); x.fill()
def L_floor(x):
    x.set_source(vgrad(x,1100,H+200,[(0,c((0x30,0x20,0x18))),(1,c((0x10,0x0A,0x08)))])); x.rectangle(-200,1100,W+400,H); x.fill()
def L_desk_far(x):  # 작업실: 창문 빛
    x.set_source(vgrad(x,-200,H+200,[(0,c((0x2B,0x3A,0x50))),(1,c(NAVY))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    x.set_source_rgba(*c(CREAM,0.10)); x.move_to(700,-200); x.line_to(1000,-200); x.line_to(500,1500); x.line_to(100,1500); x.close_path(); x.fill()
    for i in range(3):
        for j in range(2): x.set_source_rgba(*c((0x9F,0xB8,0xC8),0.55)); x.rectangle(720+j*120,120+i*150,105,135); x.fill()
    x.set_source_rgba(*c(INK,0.6)); x.rectangle(-200,1080,W+400,30); x.fill()
def L_desk(x):
    x.set_source(vgrad(x,1110,H+200,[(0,c((0x7A,0x52,0x34))),(1,c((0x3A,0x24,0x16)))])); x.rectangle(-200,1110,W+400,H); x.fill()
    for i in range(12): x.set_source_rgba(*c((0x2A,0x18,0x10),0.25)); x.rectangle(-200,1150+i*70,W+400,3); x.fill()
def L_london_far(x):
    x.set_source(vgrad(x,-200,1400,[(0,c((0x1A,0x16,0x1C))),(1,c((0x6A,0x4A,0x3A)))])); x.rectangle(-200,-200,W+400,H+400); x.fill()
    x.set_source_rgba(*c((0x2A,0x22,0x26)))
    x.move_to(-200,1250); xx=-200; r=np.random.default_rng(4)
    while xx<W+200:
        w=int(r.integers(60,130)); h=int(r.integers(120,320)); x.line_to(xx,1250-h); x.line_to(xx+w,1250-h); xx+=w
    x.line_to(W+200,H+200); x.line_to(-200,H+200); x.close_path(); x.fill()
    x.arc(540,880,120,math.pi,0); x.rectangle(420,880,240,370); x.fill(); x.rectangle(530,700,20,70); x.fill()  # 둥근 지붕 건물
    x.rectangle(860,640,70,610); x.fill(); x.move_to(850,640); x.line_to(895,540); x.line_to(940,640); x.close_path(); x.fill()  # 시계탑
    x.set_source_rgba(*c(AMBER,0.8)); x.arc(895,700,22,0,7); x.fill()
def L_press(x):  # 인쇄소 앞
    x.set_source_rgba(*c((0x18,0x12,0x14))); x.rectangle(-200,1300,W+400,H); x.fill()
    x.set_source_rgba(*c((0x2E,0x24,0x22))); rrect(x,140,1040,800,320,30); x.fill()
    x.set_source_rgba(*c((0x40,0x32,0x2C))); x.rectangle(180,1360,60,260); x.rectangle(840,1360,60,260); x.fill()
LAY={}
def build():
    LAY['dusk']=[(layer(L_dusk_far,10),0.25),(layer(L_dusk_mid,3),0.6),(layer(L_dusk_near),1.0)]
    LAY['room']=[(layer(L_wall,2),0.4),(layer(L_floor),0.9)]
    LAY['desk']=[(layer(L_desk_far,8),0.3),(layer(L_desk,1),0.9)]
    LAY['london']=[(layer(L_london_far,7),0.3),(layer(L_press,2),0.8)]
def paint_layer(x,surf,depth,z,px,py):
    sc=1+(z-1)*depth; x.save(); x.translate(W/2+px*depth,H*0.5+py*depth); x.scale(sc,sc); x.translate(-W/2*PAD,-H/2*PAD)
    x.set_source_surface(surf,0,0); x.get_source().set_filter(cairo.FILTER_BILINEAR); x.paint(); x.restore()
def cam_begin(x,z,px,py,depth):
    sc=1+(z-1)*depth; x.save(); x.translate(W/2+px*depth,H*0.5+py*depth); x.scale(sc,sc); x.translate(-W/2,-H/2)
# ---------- 장면 ----------
def sc_hook(x,lt,t,dur):  # 0-4.64 노을 전장, 언덕 위 이각모 실루엣
    z=1.0+0.10*ease(lt/dur); px=-30*ease(lt/dur); sh=math.sin(t*23)*1.5
    far,mid,near=LAY['dusk']
    paint_layer(x,far[0],far[1],z,px,sh); smoke(x,t,(0x2A,0x18,0x18),0.25)
    paint_layer(x,mid[0],mid[1],z,px,sh)
    cam_begin(x,z,px,sh,0.6)
    for i,fx in enumerate((150,820,960)): flag(x,fx,1080,t,c(RED) if i!=1 else c(CREAM),ph=i)
    x.restore()
    paint_layer(x,near[0],near[1],z,px,sh)
    cam_begin(x,z,px,sh,1.0)
    g=cairo.RadialGradient(660,1350,0,660,1350,330); g.add_color_stop_rgba(0,*c(AMBER,0.5)); g.add_color_stop_rgba(1,*c(AMBER,0)); x.set_source(g); x.arc(660,1350,330,0,7); x.fill()
    figure(x,660,1540,420,c(INK)); flag(x,520,1220,t,c(RED),w=140,h=90)
    x.restore()
    embers(x,t,0.8)
    if lt>2.47:  # 157cm 자 등장
        k=ease((lt-2.47)/0.5)
        pass
def ruler(x,X,Ybot,height,ppu,label_every,col,tick_col,unit_lbl,show=1.0):
    x.set_source_rgba(*c(col,show)); rrect(x,X,Ybot-height,110,height,10); x.fill()
    n=int(height/ppu)
    for i in range(n+1):
        yy=Ybot-i*ppu; ln=50 if i%label_every==0 else 25
        x.set_source_rgba(*c(tick_col,show)); x.rectangle(X,yy-2,ln,4); x.fill()
    text(x,unit_lbl,X+55,Ybot-height-24,34,c(tick_col,show),bold=True)
def sc_measure(x,lt,t,dur):  # 2.47-7.27 기록 → 영국식 157
    z=1.02+0.08*ease(lt/dur); px=20*math.sin(lt*0.6)
    paint_layer(x,LAY['room'][0][0],0.4,z,px,0)
    # 촛불 빛 흔들림
    fl=0.75+0.15*math.sin(t*13)+0.1*math.sin(t*7.3)
    g=cairo.RadialGradient(300,900,0,300,900,900); g.add_color_stop_rgba(0,*c(AMBER,0.45*fl)); g.add_color_stop_rgba(1,*c(AMBER,0)); x.set_source(g); x.paint()
    paint_layer(x,LAY['room'][1][0],0.9,z,px,0)
    cam_begin(x,z,px,0,0.9); x.translate(0,-400)
    # 큰 그림자 (벽)
    x.save(); x.translate(560+8*math.sin(t*13),0); figure(x,0,1560,700+20*math.sin(t*9),c(INK,0.55)); x.restore()
    figure(x,560,1560,430,c((0x0A,0x08,0x08)))
    # 촛불
    x.set_source_rgba(*c(CREAM)); x.rectangle(280,1480,30,80); x.fill()
    ell(x,295,1460+2*math.sin(t*20),12*fl,26*fl); x.set_source_rgba(*c(AMBER)); x.fill()
    # 자 (157)
    k=ease((lt-0.3)/0.6)
    if k>0:
        ppu=430/157*10  # 10cm 단위
        ruler(x,780,1560,int(430*k)+2,ppu,5,CREAM,NAVY,"cm",1)
        if lt>2.3:
            kk=ease((lt-2.3)/0.4); x.set_source_rgba(*c(RED,kk)); x.rectangle(520,1560-430-3,370,6); x.fill()
            text(x,"157cm?",820,1560-430-70,64,c(RED,kk),outline=c(INK,kk),ow=8)
    x.restore()
    dust(x,t,AMBER,0.35)
def sc_complex(x,lt,t,dur):  # 7.27-9.95 나폴레옹 콤플렉스 — 작은 몸, 거대한 그림자
    z=1.05+0.12*ease(lt/dur); sh=math.sin(t*31)*2
    paint_layer(x,LAY['room'][0][0],0.4,z,0,sh)
    g=cairo.RadialGradient(540,1500,0,540,1500,1200); g.add_color_stop_rgba(0,*c(RED,0.55)); g.add_color_stop_rgba(1,*c(RED,0)); x.set_source(g); x.paint()
    paint_layer(x,LAY['room'][1][0],0.9,z,0,sh)
    cam_begin(x,z,0,sh,0.9); x.translate(0,-380)
    x.save(); x.translate(540+20*math.sin(t*3),0); figure(x,0,1560,1350,c(INK,0.75),arm=-0.9+0.2*math.sin(t*6)); x.restore()
    figure(x,540,1560,300,c((0x05,0x04,0x04)),arm=-0.9+0.2*math.sin(t*6))
    x.restore()
    embers(x,t,0.6)
def sc_but(x,lt,t,dur):
    x.set_source_rgba(*c((0x5A,0x10,0x10))); x.paint()
    rays(x,540,900,t,RED,n=16,a=0.35,spd=0.5)
    g=cairo.RadialGradient(540,900,0,540,900,1100); g.add_color_stop_rgba(0,*c(INK,0)); g.add_color_stop_rgba(1,*c(INK,0.85)); x.set_source(g); x.paint()
    k=ease(lt/0.25); sc=1.25-0.25*k
    x.save(); x.translate(540,900); x.scale(sc,sc); x.translate(-540,-900)
    text(x,"그런데 말이죠",540+math.sin(t*40)*3*(1-k),930,130,c(CREAM,k),outline=c(INK,k),ow=14); x.restore()
    embers(x,t,0.9)
def two_rulers(x,lt,show):
    # 프랑스 인치(2.71cm) vs 영국 인치(2.54cm) — 눈금 간격 차이를 과장 없이 비율대로
    base=140  # px per inch scale(영국)
    for row,(lbl,step,col) in enumerate((("프랑스 인치",base*2.71/2.54,AMBER),("영국 인치",base,CREAM))):
        Y=700+row*220; k=ease((lt-0.2-row*0.4)/0.8)*show
        if k<=0: continue
        Wd=900*k
        x.set_source_rgba(*c(col)); rrect(x,90,Y,Wd,120,12); x.fill()
        i=0
        while 90+i*step<=90+Wd:
            x.set_source_rgba(*c(NAVY)); x.rectangle(90+i*step-2,Y,5,60 if i%1==0 else 30); x.fill(); i+=1
        text(x,lbl,110,Y-24,46,c(CREAM),anchor='l',outline=c(INK),ow=6)
def cup(x,cx,by,w,h,fill_k,t,col_liq):
    x.save()
    x.move_to(cx-w/2,by-h); x.line_to(cx-w*0.38,by); x.line_to(cx+w*0.38,by); x.line_to(cx+w/2,by-h); x.close_path()
    x.set_source_rgba(*c(CREAM,0.25)); x.fill_preserve(); x.set_source_rgba(*c(CREAM,0.9)); x.set_line_width(6); x.stroke()
    lv=by-h*0.85*fill_k
    x.move_to(cx-w/2,by-h); x.line_to(cx-w*0.38,by); x.line_to(cx+w*0.38,by); x.line_to(cx+w/2,by-h); x.close_path(); x.clip()
    x.move_to(cx-w,lv)
    for i in range(21): u=i/20; x.line_to(cx-w/2+u*w,lv+math.sin(t*6+u*8)*6)
    x.line_to(cx+w,by+10); x.line_to(cx-w,by+10); x.close_path(); x.set_source_rgba(*c(col_liq,0.9)); x.fill()
    x.restore()
def sc_units(x,lt,t,dur):  # 11.07-20.12 두 자 → 두 컵
    z=1.03+0.06*ease(lt/dur); px=-40*ease(lt/dur)
    paint_layer(x,LAY['desk'][0][0],0.3,z,px,0)
    dust(x,t,CREAM,0.25)
    paint_layer(x,LAY['desk'][1][0],0.9,z,px,0)
    cam_begin(x,z,px,0,0.9)
    cupk=ease((lt-5.64)/0.6)  # 16.71
    two_rulers(x,lt,1-cupk)
    if lt<5.64:
        # 종이 기록(양피지) — '5 pieds 2 pouces'
        k=ease((lt-0.1)/0.5)
        x.save(); x.translate(540,430); x.rotate(-0.06); x.set_source_rgba(*c(CREAM,k)); rrect(x,-300,-150,600,300,14); x.fill()
        text(x,"5 pieds 2 pouces",0,-30,58,c(NAVY,k),face="Serif",bold=True)
        text(x,"(프랑스 단위)",0,60,44,c(RED,k)); x.restore()
    if cupk>0:
        fk=ease((lt-6.2)/1.6)
        x.save(); x.translate(0,(1-cupk)*200)
        cup(x,330,1110,230,330,fk,t,AMBER); cup(x,760,1110,300,450,fk,t,AMBER)
        text(x,"작은 컵",330,755,44,c(CREAM,cupk),outline=c(INK,cupk),ow=6); text(x,"큰 컵",760,635,44,c(CREAM,cupk),outline=c(INK,cupk),ow=6)
        # 물줄기
        if 0<lt-6.2<1.6:
            for cx in (330,760):
                x.set_source_rgba(*c(AMBER,0.85)); x.rectangle(cx-8,300,16,700); x.fill()
        x.restore()
    x.restore()
# ---- 숫자 비교 1컷 (영상 전체에 하나) ----
def sc_chart(x,lt,t,dur):  # 20.12-25.73
    x.set_source(vgrad(x,0,H,[(0,c((0x10,0x16,0x22))),(1,c(NAVY))])); x.paint()
    z=1.0+0.05*ease(lt/dur)
    g=cairo.RadialGradient(540,700,0,540,700,1000); g.add_color_stop_rgba(0,*c(AMBER,0.22)); g.add_color_stop_rgba(1,*c(AMBER,0)); x.set_source(g); x.paint()
    dust(x,t,AMBER,0.3)
    x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    BASE=980; ppcm=(BASE-380)/170.0   # 170cm = y380
    lo=140   # 140cm 부터 그려 차이를 보이되 축 표시
    def ycm(v): return BASE-(v-lo)*(BASE-420)/(170-lo)
    for v in (140,150,160,170):
        x.set_source_rgba(*c(CREAM,0.18)); x.rectangle(120,ycm(v)-1,880,2); x.fill(); text(x,f"{v}",80,ycm(v)+12,30,c(CREAM,0.5),bold=False)
    items=[("영국식으로 읽은 키",157,(0x8A,0x8A,0x8A),0.0,True),("당시 프랑스 남자 평균",165,SAGE,2.55,False),("다시 잰 나폴레옹",168,AMBER,0.25,False)]
    for i,(lbl,v,col,t0,cross) in enumerate(items):
        k=ease((lt-t0)/0.9)
        if k<=0: continue
        cx=270+i*270; top=ycm(lo+(v-lo)*k)
        x.set_source_rgba(*c(col,0.95)); rrect(x,cx-90,top,180,BASE-top,14); x.fill()
        val=f"약 {v}cm" if i else f"{v}cm"
        text(x,val,cx,top-30,56,c(CREAM if i!=2 else AMBER),outline=c(INK),ow=8)
        for j,ln in enumerate(lbl.split(' ',1) if i!=0 else ["영국식으로","읽은 키"]):
            text(x,ln,cx,BASE+52+j*44,36,c(CREAM,0.85*k),bold=False)
        if cross and lt>1.0:
            kk=ease((lt-1.0)/0.4); x.set_source_rgba(*c(RED,kk)); x.set_line_width(10)
            x.move_to(cx-100,top-80); x.line_to(cx-100+200*kk,top-80+(BASE-top+80)*kk); x.stroke()
    x.restore()
    text(x,"출처: History.com, HowStuffWorks(평균은 18세기 기준)",540,1130,26,c(CREAM,0.55),bold=False)
def cartoon_sheet(x,cx,cy,rot,s,t,k=1):
    x.save(); x.translate(cx,cy); x.rotate(rot); x.scale(s,s)
    x.set_source_rgba(*c(CREAM,k)); x.rectangle(-180,-240,360,480); x.fill()
    x.set_source_rgba(*c(NAVY,0.8*k)); x.set_line_width(5); x.rectangle(-160,-220,320,380); x.stroke()
    # 우리가 지어낸 일반 캐리커처: 아주 작은 몸 + 거대한 모자
    x.save(); x.translate(0,130); x.scale(1,1)
    x.set_source_rgba(*c(NAVY,k)); ell(x,0,-60,34,50); x.fill(); x.rectangle(-26,-14,18,24); x.rectangle(8,-14,18,24); x.fill()
    ell(x,0,-128,30,30); x.fill()
    x.move_to(-120,-150); x.curve_to(-60,-290,60,-290,120,-150); x.curve_to(40,-185,-40,-185,-120,-150); x.close_path(); x.fill()
    x.restore()
    text(x,"LITTLE BONEY",0,205,34,c(RED,k),face="Serif")
    x.restore()
SHEETS=[(R.uniform(0,W),R.uniform(0,1),R.uniform(-0.6,0.6),R.uniform(0.25,0.45),R.uniform(90,220),R.uniform(0,6)) for _ in range(9)]
def sc_press(x,lt,t,dur):  # 25.73-31.71 영국 만평
    z=1.02+0.10*ease(lt/dur); px=30*math.sin(lt*0.5)
    paint_layer(x,LAY['london'][0][0],0.3,z,px,0)
    smoke(x,t,(0x50,0x40,0x3A),0.22,-200)
    paint_layer(x,LAY['london'][1][0],0.8,z,px,0)
    cam_begin(x,z,px,0,0.8)
    # 인쇄 롤러 회전
    for rx in (330,750):
        x.save(); x.translate(rx,1200); x.rotate(t*3); x.set_source_rgba(*c((0x6A,0x56,0x48))); x.arc(0,0,90,0,7); x.fill()
        for i in range(6): x.set_source_rgba(*c(INK)); x.rotate(math.pi/3); x.rectangle(-6,-90,12,90); x.fill()
        x.restore()
    k=ease((lt-2.26)/0.6)
    cartoon_sheet(x,540,700-40*(1-k),-0.05+0.03*math.sin(t*2),1.15*k+0.01,t,k)
    x.restore()
    for sx,sy,rot,s,v,ph in SHEETS:
        yy=((sy*H+v*t*1.5)%(H+400))-200; xx=sx+math.sin(t+ph)*40
        cartoon_sheet(x,xx,yy,rot+t*0.4*math.sin(ph),s,t,0.85)
def sc_twist(x,lt,t,dur):  # 31.71-36.14 반전: 만평 속 작은 인물 → 진짜 키
    x.set_source(vgrad(x,0,H,[(0,c(INK)),(1,c((0x3A,0x16,0x10)))])); x.paint()
    rays(x,540,1500,t,AMBER,n=20,a=0.08,spd=0.2)
    z=1.0+0.08*ease(lt/dur)
    x.save(); x.translate(540,900); x.scale(z,z); x.translate(-540,-900)
    k=ease((lt-1.97)/0.9)   # 33.68 '키가 아니라'
    sheet_k=1-ease((lt-2.82)/0.6)  # 34.53 '영국 만평'
    # 진짜 크기 실루엣이 자라남
    hh=260+300*k
    g=cairo.RadialGradient(540,1560-hh/2,0,540,1560-hh/2,600); g.add_color_stop_rgba(0,*c(AMBER,0.35)); g.add_color_stop_rgba(1,*c(AMBER,0)); x.set_source(g); x.paint()
    x.set_source_rgba(*c((0x2A,0x18,0x12))); x.rectangle(0,1560,W,400); x.fill()
    figure(x,540,1560,hh,c((0x05,0x04,0x04)))
    if lt>2.82:
        kk=ease((lt-2.82)/0.5)
        cartoon_sheet(x,540+260*kk,620-200*kk,0.3*kk,0.9,t,1)
        x.set_source_rgba(*c(RED,kk)); x.set_line_width(14)
        x.move_to(540+260*kk-150,620-200*kk-200); x.line_to(540+260*kk+150,620-200*kk+200); x.stroke()
    x.restore()
    embers(x,t,0.8)
def sc_end(x,lt,t,dur):  # 36.14- 질문
    z=1.08-0.06*ease(lt/dur); px=30-30*ease(lt/dur)
    far,mid,near=LAY['dusk']
    paint_layer(x,far[0],far[1],z,px,0); smoke(x,t,(0x2A,0x18,0x18),0.2)
    paint_layer(x,mid[0],mid[1],z,px,0); paint_layer(x,near[0],near[1],z,px,0)
    cam_begin(x,z,px,0,1.0); figure(x,640,1530,330,c(INK)); flag(x,520,1220,t,c(RED),w=140,h=90); x.restore()
    embers(x,t,0.6)
SCENES=[(0.0,2.47,sc_hook),(2.47,7.27,sc_measure),(7.27,9.95,sc_complex),(9.95,11.07,sc_but),(11.07,20.12,sc_units),(20.12,25.73,sc_chart),(25.73,31.71,sc_press),(31.71,36.14,sc_twist),(36.14,END,sc_end)]
# ---------- 자막 ----------
A=c(AMBER); Cc=c(CREAM)
CAPS=[(0.0,2.47,[[("나폴레옹,",Cc)],[("키가 ",Cc),("작았다고요?",A)]]),
 (2.47,4.64,[[("기록엔 ",Cc),("5피트 2인치",A)]]),
 (4.64,7.27,[[("영국식으로 읽으면",Cc)],[("157cm",A),("죠",Cc)]]),
 (7.27,9.95,[[("'나폴레옹 콤플렉스'",A),("라는",Cc)],[("말까지 생겼고요",Cc)]]),
 (11.07,13.37,[[("그 기록은",Cc)],[("프랑스 단위",A),("였습니다",Cc)]]),
 (13.37,16.71,[[("프랑스 인치는 영국 인치보다",Cc)],[("조금 길었",A),("거든요",Cc)]]),
 (16.71,20.12,[[("같은 한 컵이라도,",Cc)],[("컵이 크면 ",Cc),("양이 다르죠",A)]]),
 (20.12,22.67,[[("다시 재면 ",Cc),("168cm 안팎",A)]]),
 (22.67,25.73,[[("당시 프랑스 남자 평균보다",Cc)],[("조금 컸습니다",A)]]),
 (25.73,27.99,[[("그런데 왜",Cc)],[("작게 기억될까요?",A)]]),
 (27.99,31.71,[[("영국 만평가가 그를 늘",Cc)],[("'꼬마 보니'",A),("로 그렸거든요",Cc)]]),
 (31.71,33.68,[[("나폴레옹을 작게 만든 건,",Cc)]]),
 (33.68,36.14,[[("키가 아니라,",Cc)],[("영국 만평",A),("이었습니다",Cc)]]),
 (36.14,END,[[("여러분은 이 얘기,",Cc)],[("알았어요, 몰랐어요?",A)]])]
CAP_Y=1250
def cap_surface(lines,big=False):
    s,x=S(); x.select_font_face("Pretendard",cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD)
    size=96 if big else (80 if max(sum(len(t) for t,_ in ln) for ln in lines)<=14 else 68)
    x.set_font_size(size)
    mw=max(sum(x.text_extents(t).x_advance for t,_ in ln) for ln in lines)
    if mw>900: size*=900/mw; x.set_font_size(size)
    y0=CAP_Y if not big else 760
    for li,ln in enumerate(lines):
        tw=sum(x.text_extents(t).x_advance for t,_ in ln); xx=(W-tw)/2; y=y0+li*size*1.2
        for tt,col in ln:
            x.move_to(xx,y); x.text_path(tt); x.set_source_rgba(*c(INK,0.95)); x.set_line_width(size*0.16); x.set_line_join(cairo.LINE_JOIN_ROUND); x.stroke_preserve(); x.set_source_rgba(*col); x.fill()
            xx+=x.text_extents(tt).x_advance
    return s
def top_label(s_txt,y=205):
    s,x=S(); text(x,"● ",0,0,1,c(AMBER))
    x.select_font_face("Pretendard",cairo.FONT_SLANT_NORMAL,cairo.FONT_WEIGHT_BOLD); x.set_font_size(38)
    w1=x.text_extents("● ").x_advance; w2=x.text_extents(s_txt).x_advance; X=(W-w1-w2)/2
    x.move_to(X,y); x.text_path("● "); x.set_source_rgba(*c(AMBER)); x.fill()
    x.move_to(X+w1,y); x.text_path(s_txt); x.set_source_rgba(*c(INK,0.9)); x.set_line_width(7); x.stroke_preserve(); x.set_source_rgba(*c(CREAM,0.92)); x.fill()
    return s
# ---------- 넥스 (구석에 작게, 버튼 구역 피함: 왼쪽 아래) ----------
NEXH=170  # 2026-12-28 기훈님 지적: 넥스가 유튜브 정보창·오른쪽 버튼에 가림 → 작게
def load_nex(e):
    im=cv2.imread(f'{HERE}/nex/nex_{e}.png',-1); w=int(im.shape[1]*NEXH/im.shape[0]); im=cv2.resize(im,(w,NEXH),interpolation=cv2.INTER_AREA)
    a=im[...,3:4].astype(np.float32)/255; pm=(im[...,:3].astype(np.float32)*a).astype(np.uint8)
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,NEXH); np.ndarray((NEXH,w,4),np.uint8,s.get_data())[:]=np.concatenate([pm,im[...,3:4]],-1); s.mark_dirty(); return s
def nex_expr(t):
    if 0.3<=t<2.47 or 9.95<=t<11.5: return 'shock'
    if 25.73<=t<27.99 or t>=36.14: return 'think'
    if 11.07<=t<16.71 or 31.71<=t<36.14 or 20.12<=t<25.73: return 'point'
    return 'idle'
NX,NY=40,995  # 왼쪽, 자막 바로 위(아래 끝 1165). y≥1440 정보창·x≥940 버튼 구역 금지(2026-12-28)
def render(x,f,t):
    x.set_source_rgb(0,0,0); x.paint()
    for i,(st,en,fn) in enumerate(SCENES):
        if st<=t<en:
            fn(x,t-st,t,en-st)
            if i>0 and t-st<0.22:   # 짧은 흰 플래시 전환
                x.set_source_rgba(*c(CREAM,0.5*(1-(t-st)/0.22))); x.paint()
            break
    # 비네트
    g=cairo.RadialGradient(540,860,300,540,860,1250); g.add_color_stop_rgba(0,0,0,0,0); g.add_color_stop_rgba(1,0,0,0,0.55); x.set_source(g); x.paint()
    x.set_source_surface(TOPS,0,0); x.paint()
    if t<2.47: x.set_source_surface(SUB,0,0); x.paint_with_alpha(0.85)
    if not (9.95<=t<11.07):
        e=nex_expr(t); nk=ease((t-0.3)/0.35); br=1+0.02*math.sin(2*math.pi*t/3)
        x.save(); x.translate(NX,NY+NEXH*(1-br)+(1-nk)*30); x.scale(1,br); x.set_source_surface(NEX[e],0,0); x.paint_with_alpha(nk); x.restore()
    for a,b,CS in CAPL:
        if a<=t<b:
            k=ease((t-a)/0.2); x.save(); x.translate(0,(1-k)*20); x.set_source_surface(CS,0,0); x.paint_with_alpha(k); x.restore()
    x.save(); x.scale(2,2); x.set_source_surface(GR[(f//2)%4],0,0); x.get_source().set_filter(cairo.FILTER_NEAREST); x.paint(); x.restore()

def main():
    build()
    global CAPL,TOPS,NEX,GR,SUB
    CAPL=[(a,b,cap_surface(l, big=(a==0.0))) for a,b,l in CAPS]
    TOPS=top_label("알고 보면 다른 사건"); SUB=top_label("1769–1821 · 프랑스",270)
    NEX={e:load_nex(e) for e in ['idle','shock','think','point']}
    rng=np.random.default_rng(3); GR=[]
    for _ in range(4):
        s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W//2,H//2); n=rng.integers(0,255,(H//2,W//2),dtype=np.uint8)
        a=np.full((H//2,W//2),12,np.uint8); v=(n.astype(np.uint16)*12//255).astype(np.uint8)
        np.ndarray((H//2,W//2,4),np.uint8,s.get_data())[:]=np.stack([v,v,v,a],-1); s.mark_dirty(); GR.append(s)
    if sys.argv[1]=='probe':
        fs,x=S()
        for ts in sys.argv[3:]:
            t=float(ts); f=int(t*FPS); render(x,f,t); fs.write_to_png(f'{sys.argv[2]}/p_{ts}.png')
        return
    a0,a1=int(sys.argv[1]),int(sys.argv[2]); out=sys.argv[3]
    ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','bgra','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    fs,x=S()
    for f in range(a0,min(a1,N)):
        t=f/FPS; render(x,f,t)
        fs.flush(); ff.stdin.write(bytes(fs.get_data()))
    ff.stdin.close(); ff.wait(); print('ok',a0,a1)
if __name__=='__main__': main()
