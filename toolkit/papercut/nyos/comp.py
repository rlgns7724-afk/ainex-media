import cairo, numpy as np, cv2, glob, math, subprocess, os, sys
W,H=1080,1920; FPS=30; END=56.0; N=int(END*FPS)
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
def hills(ctx,base,amp,col,ph,fr):
    ctx.move_to(-20,H)
    for x in range(-20,W+41,10): ctx.line_to(x,base-amp*(0.6+0.4*math.sin(x/W*math.pi*fr+ph))*(0.7+0.3*math.sin(x/97+ph)))
    ctx.line_to(W+40,H); ctx.close_path(); ctx.set_source_rgba(*col); ctx.fill()
hills(ctx,1250,520,c(SAGE,0.45),0.4,2.2); hills(ctx,1300,300,c(SAGE,0.75),2.0,3.1)
BG=blur(arr(s),9)
s,ctx=surf(); g=cairo.LinearGradient(0,1260,0,H); g.add_color_stop_rgba(0,*c((0xD9,0xCF,0xBF))); g.add_color_stop_rgba(1,*c((0xEA,0xE2,0xD4)))
ctx.set_source(g); ctx.rectangle(0,1260,W,H-1260); ctx.fill(); DESK=blur(arr(s),3)
s,ctx=surf()
def coin_stack(cx,by,n,col):
    for i in range(n):
        y=by-i*22; ctx.save(); ctx.translate(cx,y); ctx.scale(1,0.32); ctx.arc(0,0,70,0,2*math.pi); ctx.restore()
        ctx.set_source_rgba(*c(col)); ctx.fill_preserve(); ctx.set_source_rgba(*c(NAVY,0.25)); ctx.set_line_width(2); ctx.stroke()
def hut(x,y,s,col):
    ctx.rectangle(x-45*s,y-60*s,90*s,60*s); ctx.set_source_rgba(*c(col)); ctx.fill()
    ctx.move_to(x-62*s,y-58*s); ctx.line_to(x+62*s,y-58*s); ctx.line_to(x,y-110*s); ctx.close_path(); ctx.fill()
    ctx.rectangle(x-10*s,y-42*s,20*s,20*s); ctx.set_source_rgba(*c(AMBER)); ctx.fill()
ctx.save(); ctx.translate(520,1420); ctx.scale(1,0.22); ctx.arc(0,0,300,0,2*math.pi); ctx.restore(); ctx.set_source_rgba(*c(NAVY,0.55)); ctx.fill()
for x,y,s_ in ((90,1500,1.1),(220,1470,0.85),(1000,1470,0.8)): hut(x,y,s_,NAVY)
for x in (330,700): ctx.move_to(x-40,1450); ctx.line_to(x+40,1450); ctx.line_to(x,1340); ctx.close_path(); ctx.set_source_rgba(*c(SAGE)); ctx.fill()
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
    mw=max(sum(ctx.text_extents(t).x_advance for t,_ in segs) for segs in lines)
    if mw>880: size=size*880/mw; ctx.set_font_size(size)
    for li,segs in enumerate(lines):
        tw=sum(ctx.text_extents(t).x_advance for t,_ in segs); x=(W-tw)/2; y=y0+li*size*lh
        for t,col in segs: ctx.move_to(x,y); ctx.text_path(t); ctx.set_source_rgba(*col); ctx.fill(); x+=ctx.text_extents(t).x_advance
    L=arr(s); glow=blur(L[...,3:4]*np.array([CREAM[0]/255,CREAM[1]/255,CREAM[2]/255,1],np.float32),14)*0.85
    return over(glow,L)
TOP=text_layer([[("● ",c(AMBER)),("알고 보면 다른 사건",c(NAVY,0.78))]],205,38,"Pretendard SemiBold")
N_=c(NAVY); A_=c(AMBER)
# captions: (start, end, lines)  — amber only on 1-2 keywords
CAPS=[(0.0,3.49,[[("불도 없이, 하룻밤에",N_)],[("1,700명",A_),("이 숨졌다고요?",N_)]]),
 (3.49,5.07,[[("1986년,",N_)]]),
 (5.07,7.56,[[("아프리카 카메룬의",N_)],[("한 호숫가 마을",N_)]]),
 (7.56,8.78,[[("밤 9시쯤,",N_)]]),
 (8.78,10.61,[[("다들 잠자리에 들었습니다",N_)]]),
 (10.61,11.99,[[("그런데 많은 사람이,",N_)]]),
 (11.99,13.65,[[("아침",A_),("을 보지 못했습니다",N_)]]),
 (13.65,16.12,[[("계곡을 따라,",N_)],[("20km",A_),(" 넘게",N_)]]),
 (16.12,18.11,[[("사람 ",N_),("1,700명",A_),(" 넘게,",N_)]]),
 (18.11,19.91,[[("가축 ",N_),("3,500마리",A_)]]),
 (19.91,22.50,[[("불탄 집도,",N_)],[("무너진 벽도 없었죠",N_)]]),
 (22.50,24.85,[[("다들 ",N_),("화산",A_),("이",N_)],[("터졌다고 생각했습니다",N_)]]),
 (24.85,25.95,[[("그런데 말이죠",A_)]]),
 (25.95,28.37,[[("범인은 ",N_),("호수 바닥",A_),("에",N_)],[("있었습니다",N_)]]),
 (28.37,31.11,[[("이 호수는 깊이가",N_)],[("200m",A_),("가 넘습니다",N_)]]),
 (31.11,34.57,[[("땅속 ",N_),("이산화탄소",A_),("가,",N_)],[("바닥 물에 계속 녹아들었죠",N_)]]),
 (34.57,37.86,[[("위쪽 물의 무게가,",N_)],[("뚜껑",A_),("처럼 꽉 누르고 있었고요",N_)]]),
 (37.86,40.77,[[("그러다 무언가가,",N_)],[("그 뚜껑을 건드렸습니다",N_)]]),
 (40.77,42.64,[[("흔든 ",N_),("탄산수",A_),("를 딴 것처럼,",N_)]]),
 (42.64,43.96,[[("가스가 솟구쳤죠",N_)]]),
 (43.96,47.67,[[("공기보다 ",N_),("무거운 가스",A_),("가,",N_)],[("계곡 따라 마을로 흘렀습니다",N_)]]),
 (47.67,49.96,[[("사람들을 삼킨 건",N_)],[("화산이 아니라,",N_)]]),
 (49.96,51.75,[[("거대한 ",N_),("탄산수",A_),("였습니다",N_)]]),
 (51.75,END,[[("여러분이라면,",N_)],[("이 호숫가에 ",N_),("다시 살까요?",A_)]])]
def cap_layer(l):
    sz=80 if max(sum(len(t) for t,_ in ln) for ln in l)<=14 else 66
    return text_layer(l,CAP_Y,sz)
CAP_Y=1250  # 자막 첫 줄 기준선 = ainex-style-spec 승인값(화면 65%). 2줄이면 끝 약 1360, 유튜브 정보창(약 1440 아래)에 안 가림(2026-12-27 사용자 요청)
CAPL=[(a,b,cap_layer(l)) for a,b,l in CAPS]
SRC=text_layer([[("출처: 스미스소니언, 미국지질조사국(USGS), NASA, 사이언티픽 아메리칸",c(NAVY,0.6))]],CY+CH-36,26,"Pretendard Medium")  # 출처: 카드 안 아래(1860은 정보창에 가림)
# scenes: (start,end,dir)  twist 14.42-15.93 has no card
SC=[(0.0,7.56,'S1'),(7.56,13.65,'S2'),(13.65,22.50,'S3'),(22.50,24.85,'S4'),(25.95,34.57,'S5'),(34.57,40.77,'S6'),(40.77,47.67,'S7'),(47.67,END,'S8')]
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
    if 0.3<=t<3.5: return 'shock'
    if 24.85<=t<28.0: return 'shock'
    if 37.86<=t<40.77 or t>=51.75: return 'think'
    if 47.67<=t<51.75 or 28.37<=t<31.11: return 'point'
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
    starts=[0.0,7.56,13.65,22.50,24.85,25.95,34.57,40.77,47.67]; s0=max(x for x in starts if x<=t); nxt=min([x for x in starts if x>t]+[END]); e=ease((t-s0)/max(0.1,nxt-s0))
    fr=over(np.concatenate([np.zeros((H,W,3),np.float32),np.ones((H,W,1),np.float32)],-1),warp(BASE0,1+0.025*e))
    sc=[x for x in SC if x[0]<=t<x[1]]
    if sc:
        st,en,d=sc[0]; i=min(len(FR[d])-1,int((t-st)*FPS))
        ck=ease((t-st)/0.33) if d in ('S1','S5') else 1.0
        L=over(CARD,chart(d,i))
        # crossfade content from previous scene for 0.3s (S2,S4,S5,S6)
        if d in ('S2','S3','S4','S6','S7','S8') and t-st<0.3:
            pd=[x for x in SC if x[1]==st][0]; P=over(CARD,chart(pd[2],len(FR[pd[2]])-1)); k=(t-st)/0.3; L=P*(1-k)+L*k
        fr=over(fr,warp(L*ck,1+0.05*e,dy=(1-ck)*40))
    fr=over(fr,warp(TOP,1+0.05*e))
    nx=NEX[nex_expr(t)]; br=1+0.02*math.sin(2*math.pi*t/3)
    nh,nw=nx.shape[:2]; nb=cv2.resize(nx,(nw,int(nh*br))); nL=np.zeros((H,W,4),np.float32); nL[NY+nh-nb.shape[0]:NY+nh,NX:NX+nw]=nb
    nk=ease((t-0.3)/0.35); fr=over(fr,warp(over(NEXSH,nL)*nk,1+0.05*e,dy=(1-nk)*30))
    fr=over(fr,warp(FG,1+0.09*e))
    for a,b,CL in CAPL:
        if a<=t<b:
            k=ease((t-a)/0.25); fr=over(fr,warp(CL*k,1.0,dy=(1-k)*24))
    if t>=END-3.2: fr=over(fr,SRC*ease((t-(END-3.2))/0.4))
    rgb=fr[...,:3]*VIG; gr=cv2.resize(GR[(f//3)%6],(W,H),interpolation=cv2.INTER_NEAREST)[...,None]*0.022
    ff.stdin.write((np.clip(rgb+gr,0,1)*255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait(); print('ok',a0,a1)
