import cairo, numpy as np, cv2, glob, math, subprocess, os, sys
W,H=1080,1920; FPS=30; END=46.8; N=int(END*FPS)
NAVY=(0x1E,0x2A,0x3A); CREAM=(0xF2,0xEC,0xE1); SAGE=(0x8F,0xA3,0x9A); AMBER=(0xE9,0xA2,0x3B)
def c(rgb,a=1): return (rgb[0]/255,rgb[1]/255,rgb[2]/255,a)
def surf(): s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); return s,cairo.Context(s)
def arr(s):
    a=np.ndarray((H,W,4),np.uint8,s.get_data()).astype(np.float32)/255
    return np.concatenate([a[...,2::-1],a[...,3:4]],-1)
def blur(L,k): return cv2.GaussianBlur(L,(0,0),k)
def shadow_of(L,dx,dy,k,op):
    al=cv2.warpAffine(L[...,3],np.float32([[1,0,dx],[0,1,dy]]),(W,H)); al=blur(al,k)*op
    S=np.zeros_like(L); S[...,:3]=np.array(NAVY,np.float32)/255*al[...,None]; S[...,3]=al; return S
def over(d,s): return s+d*(1-s[...,3:4])
rng=np.random.default_rng(3)
# ---- static diorama (same as approved test)
s,ctx=surf(); g=cairo.LinearGradient(0,0,0,H*0.72); g.add_color_stop_rgba(0,*c((0xE4,0xDC,0xCE))); g.add_color_stop_rgba(1,*c((0xEE,0xE7,0xDA)))
ctx.set_source(g); ctx.rectangle(0,0,W,H); ctx.fill()
def skyline(ctx,base,hmin,hmax,col,seed):
    r=np.random.default_rng(seed); x=-20; ctx.move_to(-20,H)
    while x<W+40:
        w=r.integers(70,150); h=r.integers(hmin,hmax); ctx.line_to(x,base-h); ctx.line_to(x+w,base-h); x+=w
    ctx.line_to(W+40,H); ctx.close_path(); ctx.set_source_rgba(*col); ctx.fill()
skyline(ctx,1250,250,520,c(SAGE,0.45),1); skyline(ctx,1300,120,330,c(SAGE,0.75),2)
BG=blur(arr(s),9)
s,ctx=surf(); g=cairo.LinearGradient(0,1260,0,H); g.add_color_stop_rgba(0,*c((0xD9,0xCF,0xBF))); g.add_color_stop_rgba(1,*c((0xEA,0xE2,0xD4)))
ctx.set_source(g); ctx.rectangle(0,1260,W,H-1260); ctx.fill(); DESK=blur(arr(s),3)
s,ctx=surf()
def coin_stack(cx,by,n,col):
    for i in range(n):
        y=by-i*22; ctx.save(); ctx.translate(cx,y); ctx.scale(1,0.32); ctx.arc(0,0,70,0,2*math.pi); ctx.restore()
        ctx.set_source_rgba(*c(col)); ctx.fill_preserve(); ctx.set_source_rgba(*c(NAVY,0.25)); ctx.set_line_width(2); ctx.stroke()
coin_stack(150,1470,7,AMBER); coin_stack(935,1450,9,SAGE); coin_stack(1035,1500,4,AMBER)
MID=arr(s); MID=over(shadow_of(MID,14,10,10,0.25),MID); MID=blur(MID,4.5)
BASE0=over(over(BG,DESK),MID)  # static back stack (single parallax value used below for speed)
s,ctx=surf(); CX,CY,CW,CH=110,250,860,910  # 쇼츠 안전 영역: 카드 아래 끝 1160, 자막 첫 줄 1250(2026-12-27)
def card(ctx):
    r=34; x,y,w,h=CX,CY,CW,CH; ctx.new_path(); ctx.arc(x+w-r,y+r,r,-math.pi/2,0); ctx.arc(x+w-r,y+h-r,r,0,math.pi/2); ctx.arc(x+r,y+h-r,r,math.pi/2,math.pi); ctx.arc(x+r,y+r,r,math.pi,1.5*math.pi); ctx.close_path()
g=cairo.LinearGradient(CX,CY,CX+CW,CY+CH); g.add_color_stop_rgba(0,*c((0xF8,0xF4,0xEC))); g.add_color_stop_rgba(1,*c((0xEE,0xE7,0xDA)))
card(ctx); ctx.set_source(g); ctx.fill()
card(ctx); ctx.set_line_width(3); lg=cairo.LinearGradient(CX,CY,CX+CW,CY+CH); lg.add_color_stop_rgba(0,1,1,1,0.95); lg.add_color_stop_rgba(0.5,1,1,1,0.0); lg.add_color_stop_rgba(1,*c(NAVY,0.18)); ctx.set_source(lg); ctx.stroke()
CARD=arr(s); CARD=over(shadow_of(CARD,22,34,26,0.32),CARD)
s,ctx=surf(); ctx.save(); ctx.translate(40,1800); ctx.rotate(-0.5); ctx.scale(1,0.45); ctx.arc(0,0,230,0,2*math.pi); ctx.restore(); ctx.set_source_rgba(*c(SAGE,0.95)); ctx.fill()
ctx.save(); ctx.translate(1060,240); ctx.scale(1,0.4); ctx.arc(0,0,120,0,2*math.pi); ctx.restore(); ctx.set_source_rgba(*c(AMBER,0.9)); ctx.fill()
FG=blur(arr(s),22)
def text_layer(lines,y0,size,face="Pretendard ExtraBold",lh=1.18):
    s,ctx=surf(); ctx.select_font_face(face); ctx.set_font_size(size)
    for li,segs in enumerate(lines):
        tw=sum(ctx.text_extents(t).x_advance for t,_ in segs); x=(W-tw)/2; y=y0+li*size*lh
        for t,col in segs: ctx.move_to(x,y); ctx.text_path(t); ctx.set_source_rgba(*col); ctx.fill(); x+=ctx.text_extents(t).x_advance
    L=arr(s); glow=blur(L[...,3:4]*np.array([CREAM[0]/255,CREAM[1]/255,CREAM[2]/255,1],np.float32),14)*0.85
    return over(glow,L)
TOP=text_layer([[("● ",c(AMBER)),("알고 보면 다른 돈",c(NAVY,0.78))]],205,38,"Pretendard SemiBold")
N_=c(NAVY); A_=c(AMBER)
# captions: (start, end, lines)  — amber only on 1-2 keywords
CAPS=[(0.0,3.41,[[("2027년 최저시급",N_)],[("10,700원",A_)]]),
 (3.41,5.35,[[("380원 올랐죠",N_)]]),
 (5.35,7.56,[[("근데 그거, 다 ",N_),("내 돈",A_),("일까요?",N_)]]),
 (7.56,11.06,[[("한 달로 치면",N_)],[("2,236,300원",N_)]]),
 (11.06,14.42,[[("올해보다 ",N_),("79,420원",A_),(" 늘어요",N_)]]),
 (14.42,15.93,[[("그런데 말이죠",A_)]]),
 (15.93,18.99,[[("같은 1월,",N_)],[("국민연금 요율도 오릅니다",N_)]]),
 (18.99,22.00,[[("4.75%에서 ",N_),("5%",A_),("로요",N_)]]),
 (22.00,26.20,[[("연금으로 빠지는 돈",N_)],[("9,363원",A_),(" 늘어요",N_)]]),
 (26.20,28.17,[[("오른 돈의 약 ",N_),("1/8",A_),("이",N_)]]),
 (28.17,30.91,[[("통장에 닿기도 전에",N_)],[("먼저 빠지는 거죠",N_)]]),
 (30.91,33.30,[[("건강보험료율은 ",N_),("동결",A_),("인데도",N_)]]),
 (33.30,35.45,[[("2,855원",A_),(" 더 나가요",N_)]]),
 (35.45,39.16,[[("월급이 오르면",N_)],[("같은 비율이어도 금액이 커지니까요",N_)]]),
 (39.16,42.48,[[("율은 그대로여도,",N_)],[("액",A_),("은 오릅니다",N_)]]),
 (42.48,END,[[("여러분은 오른 월급,",N_)],[("체감되세요?",A_)]])]
def cap_layer(l):
    sz=80 if max(sum(len(t) for t,_ in ln) for ln in l)<=14 else 66
    return text_layer(l,CAP_Y,sz)
CAP_Y=1250  # 자막 첫 줄 기준선 = ainex-style-spec 승인값(화면 65%). 2줄이면 끝 약 1360, 유튜브 정보창(약 1440 아래)에 안 가림(2026-12-27 사용자 요청)
CAPL=[(a,b,cap_layer(l)) for a,b,l in CAPS]
SRC=text_layer([[("출처: 고용노동부 최저임금 고시(2026.8), 보건복지부(국민연금·건강보험)",c(NAVY,0.6))]],CY+CH-36,26,"Pretendard Medium")  # 출처: 카드 안 아래(1860은 정보창에 가림)
# scenes: (start,end,dir)  twist 14.42-15.93 has no card
SC=[(0.0,7.56,'S1'),(7.56,14.42,'S2'),(15.93,26.20,'S3'),(26.20,30.91,'S4'),(30.91,39.16,'S5'),(39.16,END,'S6')]
FR={d:sorted(glob.glob(f'cf_{d}/*.png')) for _,_,d in SC}
cache={}
def chart(d,i):
    k=(d,i)
    if k not in cache:
        if len(cache)>40: cache.clear()
        ch=cv2.imread(FR[d][i],cv2.IMREAD_UNCHANGED).astype(np.float32)/255; a=ch[...,3:4]
        L=np.zeros((H,W,4),np.float32); ox,oy=CX+40,CY+50; L[oy:oy+ch.shape[0],ox:ox+ch.shape[1]]=np.concatenate([ch[...,2::-1]*a,a],-1); cache[k]=L
    return cache[k]
NEXH=170  # 2026-12-28 기훈님 지적: 넥스가 유튜브 정보창·오른쪽 버튼에 가림 → 작게
def load_nex(e):
    im=cv2.imread(f'nex/nex_{e}.png',-1); w=int(im.shape[1]*NEXH/im.shape[0]); im=cv2.resize(im,(w,NEXH),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    a=im[...,3:4]; return np.concatenate([im[...,2::-1]*a,a],-1)
NEX={e:load_nex(e) for e in ['idle','shock','think','point']}
NX,NY=40,995  # 왼쪽, 자막 바로 위(아래 끝 1165). y≥1440 정보창·x≥940 버튼 구역 금지(2026-12-28)
nsh=np.zeros((H,W),np.float32); cv2.ellipse(nsh,(NX+int(NEXH*0.39),NY+NEXH-8),(int(NEXH*0.3),9),0,0,360,1,-1); nsh=blur(nsh,7)*0.35
NEXSH=np.zeros((H,W,4),np.float32); NEXSH[...,:3]=np.array(NAVY,np.float32)/255*nsh[...,None]; NEXSH[...,3]=nsh
def nex_expr(t):
    if 14.42<=t<17.5: return 'shock'
    if 26.2<=t<31.0: return 'think'
    if t>=42.48: return 'point'
    return 'idle'
GR=[rng.normal(0,1,(H//2,W//2)).astype(np.float32) for _ in range(6)]
yy,xx=np.mgrid[0:H,0:W]; VIG=(1-0.22*(((xx-W/2)/(W*0.75))**2+((yy-H*0.45)/(H*0.7))**2)).clip(0.7,1)[...,None].astype(np.float32)
def ease(t): t=min(1,max(0,t)); return t*t*(3-2*t)
def warp(L,sc,dy=0,cx=W/2,cy=H*0.47):
    if abs(sc-1)<1e-4 and dy==0: return L
    return cv2.warpAffine(L,np.float32([[sc,0,cx-sc*cx],[0,sc,cy-sc*cy+dy]]),(W,H),flags=cv2.INTER_LINEAR)
a0,a1=int(sys.argv[1]),int(sys.argv[2]); out=sys.argv[3]
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
for f in range(a0,min(a1,N)):
    t=f/FPS
    # camera: slow push-in restarting every scene (incl. twist)
    starts=[0.0,7.56,14.42,15.93,26.20,30.91,39.16]; s0=max(x for x in starts if x<=t); nxt=min([x for x in starts if x>t]+[END]); e=ease((t-s0)/max(0.1,nxt-s0))
    fr=over(np.concatenate([np.zeros((H,W,3),np.float32),np.ones((H,W,1),np.float32)],-1),warp(BASE0,1+0.025*e))
    sc=[x for x in SC if x[0]<=t<x[1]]
    if sc:
        st,en,d=sc[0]; i=min(len(FR[d])-1,int((t-st)*FPS))
        ck=ease((t-st)/0.33) if d in ('S1','S3') else 1.0
        L=over(CARD,chart(d,i))
        # crossfade content from previous scene for 0.3s (S2,S4,S5,S6)
        if d in ('S2','S4','S5','S6') and t-st<0.3:
            pd=[x for x in SC if x[1]==st][0]; P=over(CARD,chart(pd[2],len(FR[pd[2]])-1)); k=(t-st)/0.3; L=P*(1-k)+L*k
        fr=over(fr,warp(L*ck,1+0.05*e,dy=(1-ck)*40))
    fr=over(fr,warp(TOP,1+0.05*e))
    nx=NEX[nex_expr(t)]; br=1+0.02*math.sin(2*math.pi*t/3)
    nh,nw=nx.shape[:2]; nb=cv2.resize(nx,(nw,int(nh*br))); nL=np.zeros((H,W,4),np.float32); nL[NY+nh-nb.shape[0]:NY+nh,NX:NX+nw]=nb
    nk=ease((t-0.3)/0.35); fr=over(fr,warp(over(NEXSH,nL)*nk,1+0.05*e,dy=(1-nk)*30))
    for a,b,CL in CAPL:
        if a<=t<b:
            k=ease((t-a)/0.25); fr=over(fr,warp(CL*k,1.0,dy=(1-k)*24))
    if t>=END-3.2: fr=over(fr,SRC*ease((t-(END-3.2))/0.4))
    fr=over(fr,warp(FG,1+0.09*e))
    rgb=fr[...,:3]*VIG; gr=cv2.resize(GR[(f//3)%6],(W,H),interpolation=cv2.INTER_NEAREST)[...,None]*0.022
    ff.stdin.write((np.clip(rgb+gr,0,1)*255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait(); print('ok',a0,a1)
