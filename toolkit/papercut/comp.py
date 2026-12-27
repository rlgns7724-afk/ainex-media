import cairo, numpy as np, cv2, glob, math, subprocess, os
W,H=1080,1920; FPS=30; N=150
NAVY=(0x1E,0x2A,0x3A); CREAM=(0xF2,0xEC,0xE1); SAGE=(0x8F,0xA3,0x9A); AMBER=(0xE9,0xA2,0x3B)
def c(rgb,a=1): return (rgb[0]/255,rgb[1]/255,rgb[2]/255,a)
def surf(): s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); return s,cairo.Context(s)
def arr(s):  # BGRA premultiplied -> float RGBA straight
    a=np.ndarray((H,W,4),np.uint8,s.get_data()).astype(np.float32)/255
    rgb=a[...,2::-1]; al=a[...,3:4]; return np.concatenate([rgb,al],-1)  # premult kept
def blur(L,k): return cv2.GaussianBlur(L,(0,0),k)
def shadow_of(L,dx,dy,k,op):
    al=L[...,3]; M=np.float32([[1,0,dx],[0,1,dy]]); al=cv2.warpAffine(al,M,(W,H)); al=blur(al,k)*op
    S=np.zeros_like(L); S[...,0]=NAVY[0]/255*al; S[...,1]=NAVY[1]/255*al; S[...,2]=NAVY[2]/255*al; S[...,3]=al; return S
def over(dst,src): return src+dst*(1-src[...,3:4])
def paper_edge(ctx,path_fn,fill,rim=True):
    # fill + rim light (key light upper-left -> bright top-left edge)
    path_fn(ctx); ctx.set_source_rgba(*fill); ctx.fill()
    if rim:
        ctx.save(); path_fn(ctx); ctx.clip(); path_fn(ctx); ctx.translate(2.5,2.5); ctx.set_line_width(5); ctx.set_source_rgba(1,0.97,0.9,0.55); 
        ctx.restore(); ctx.save(); ctx.translate(-2,-2); path_fn(ctx); ctx.restore(); ctx.save(); path_fn(ctx); ctx.clip()
        ctx.translate(2,2); path_fn(ctx); ctx.set_operator(cairo.OPERATOR_DEST_OUT); ctx.set_source_rgba(0,0,0,1); ctx.fill(); ctx.restore()
rng=np.random.default_rng(3)
# ---- far wall + skyline (very blurred)
s,ctx=surf(); g=cairo.LinearGradient(0,0,0,H*0.72); g.add_color_stop_rgba(0,*c((0xE4,0xDC,0xCE))); g.add_color_stop_rgba(1,*c((0xEE,0xE7,0xDA)))
ctx.set_source(g); ctx.rectangle(0,0,W,H); ctx.fill()
def skyline(ctx,base,hmin,hmax,col,seed):
    r=np.random.default_rng(seed); x=-20
    ctx.move_to(-20,H)
    while x<W+40:
        w=r.integers(70,150); h=r.integers(hmin,hmax); ctx.line_to(x,base-h); ctx.line_to(x+w,base-h); x+=w
    ctx.line_to(W+40,H); ctx.close_path(); ctx.set_source_rgba(*col); ctx.fill()
skyline(ctx,1250,250,520,c(SAGE,0.45),1); skyline(ctx,1300,120,330,c(SAGE,0.75),2)
BG=blur(arr(s),9)
# desk plane
s,ctx=surf(); g=cairo.LinearGradient(0,1260,0,H); g.add_color_stop_rgba(0,*c((0xD9,0xCF,0xBF))); g.add_color_stop_rgba(1,*c((0xEA,0xE2,0xD4)))
ctx.set_source(g); ctx.rectangle(0,1260,W,H-1260); ctx.fill(); DESK=blur(arr(s),3)
# mid props: paper coin stacks (blurred)
s,ctx=surf()
def coin_stack(cx,by,n,col):
    for i in range(n):
        y=by-i*22; ctx.save(); ctx.translate(cx,y); ctx.scale(1,0.32); ctx.arc(0,0,70,0,2*math.pi); ctx.restore()
        ctx.set_source_rgba(*c(col)); ctx.fill_preserve(); ctx.set_source_rgba(*c(NAVY,0.25)); ctx.set_line_width(2); ctx.stroke()
coin_stack(150,1470,7,AMBER); coin_stack(935,1450,9,SAGE); coin_stack(1035,1500,4,AMBER)
MID=arr(s); MID=over(shadow_of(MID,14,10,10,0.25),MID); MID=blur(MID,4.5)
# card (sharp)
s,ctx=surf(); CX,CY,CW,CH=110,250,860,910  # 쇼츠 안전 영역: 카드 아래 끝 1160, 자막 첫 줄 1250(2026-12-27)
def card(ctx):
    r=34; x,y,w,h=CX,CY,CW,CH; ctx.new_path(); ctx.arc(x+w-r,y+r,r,-math.pi/2,0); ctx.arc(x+w-r,y+h-r,r,0,math.pi/2); ctx.arc(x+r,y+h-r,r,math.pi/2,math.pi); ctx.arc(x+r,y+r,r,math.pi,1.5*math.pi); ctx.close_path()
g=cairo.LinearGradient(CX,CY,CX+CW,CY+CH); g.add_color_stop_rgba(0,*c((0xF8,0xF4,0xEC))); g.add_color_stop_rgba(1,*c((0xEE,0xE7,0xDA)))
card(ctx); ctx.set_source(g); ctx.fill()
# rim light: bright thin edge top-left, slightly darker bottom-right
card(ctx); ctx.set_line_width(3); lg=cairo.LinearGradient(CX,CY,CX+CW,CY+CH); lg.add_color_stop_rgba(0,1,1,1,0.95); lg.add_color_stop_rgba(0.5,1,1,1,0.0); lg.add_color_stop_rgba(1,*c(NAVY,0.18)); ctx.set_source(lg); ctx.stroke()
CARD=arr(s); CARDSH=shadow_of(CARD,22,34,26,0.32)
# foreground out-of-focus paper leaf (bottom-left) and coin (top-right)
s,ctx=surf(); ctx.save(); ctx.translate(40,1800); ctx.rotate(-0.5); ctx.scale(1,0.45); ctx.arc(0,0,230,0,2*math.pi); ctx.restore(); ctx.set_source_rgba(*c(SAGE,0.95)); ctx.fill()
ctx.save(); ctx.translate(1060,240); ctx.scale(1,0.4); ctx.arc(0,0,120,0,2*math.pi); ctx.restore(); ctx.set_source_rgba(*c(AMBER,0.9)); ctx.fill()
FG=blur(arr(s),22)
# text layers
def text_layer(lines,y0,size,weight_face="Pretendard ExtraBold",lh=1.18):
    s,ctx=surf(); ctx.select_font_face(weight_face); ctx.set_font_size(size)
    for li,segs in enumerate(lines):
        tw=sum(ctx.text_extents(t).x_advance for t,_ in segs); x=(W-tw)/2; y=y0+li*size*lh
        for t,col in segs:
            ctx.move_to(x,y); ctx.text_path(t); ctx.set_source_rgba(*col); ctx.fill(); x+=ctx.text_extents(t).x_advance
    return arr(s)
TOP=text_layer([[("● ",c(AMBER)),("알고 보면 다른 돈",c(NAVY,0.78))]],205,38,"Pretendard SemiBold")
CAP=text_layer([[("1월 월급부터",c(NAVY))],[("국민연금 ",c(NAVY)),("또 오른다",c(AMBER))]],1250,80)  # 쇼츠 안전 영역(2026-12-27)
CAPGLOW=blur(CAP[...,3:4]*np.array([CREAM[0]/255,CREAM[1]/255,CREAM[2]/255,1],np.float32),14)*0.85
cf=sorted(glob.glob('cf/*.png'))
NEXH=270
def load_nex(e):
    im=cv2.imread(f'nex/nex_{e}.png',-1); w=int(im.shape[1]*NEXH/im.shape[0]); im=cv2.resize(im,(w,NEXH),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    a=im[...,3:4]; return np.concatenate([im[...,2::-1]*a,a],-1)
NEX={e:load_nex(e) for e in ['idle','shock']}
NX,NY=850,1450  # 자막과 겹치지 않게 아래로(2026-12-27)
nsh=np.zeros((H,W),np.float32); cv2.ellipse(nsh,(NX+105,NY+262),(80,12),0,0,360,1,-1); nsh=blur(nsh,7)*0.35
NEXSH=np.zeros((H,W,4),np.float32); NEXSH[...,0]=NAVY[0]/255*nsh; NEXSH[...,1]=NAVY[1]/255*nsh; NEXSH[...,2]=NAVY[2]/255*nsh; NEXSH[...,3]=nsh
GR=[(rng.normal(0,1,(H//2,W//2)).astype(np.float32)) for _ in range(6)]
yy,xx=np.mgrid[0:H,0:W]; VIG=(1-0.22*(((xx-W/2)/(W*0.75))**2+((yy-H*0.45)/(H*0.7))**2)).clip(0.7,1)[...,None].astype(np.float32)
def ease(t): return t*t*(3-2*t)
def warp(L,sc,cx=W/2,cy=H*0.47,dy=0):
    M=np.float32([[sc,0,cx-sc*cx],[0,sc,cy-sc*cy+dy]]); return cv2.warpAffine(L,M,(W,H),flags=cv2.INTER_LINEAR)
os.makedirs('out',exist_ok=True)
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','out/test5s.mp4'],stdin=subprocess.PIPE)
for f in range(N):
    t=f/(N-1); e=ease(t)
    fr=np.zeros((H,W,4),np.float32); fr[...,3]=1
    fr=over(fr,warp(BG,1+0.015*e)); fr=over(fr,warp(DESK,1+0.02*e)); fr=over(fr,warp(MID,1+0.03*e))
    # card enters: rises 40px + fades 0..0.35s
    k=ease(min(1,f/10)); dy=(1-k)*40
    ci=min(len(cf)-1,max(0,f-12)); ch=cv2.imread(cf[ci],cv2.IMREAD_UNCHANGED).astype(np.float32)/255
    chl=np.zeros((H,W,4),np.float32); ox,oy=CX+40,CY+50; a=ch[...,3:4]; rgb=ch[...,2::-1]*a
    chl[oy:oy+ch.shape[0],ox:ox+ch.shape[1]]=np.concatenate([rgb,a],-1)
    cardL=over(over(CARDSH,CARD),chl)*k
    fr=over(fr,warp(cardL,1+0.05*e,dy=dy))
    fr=over(fr,warp(TOP,1+0.05*e))
    nx=NEX['shock' if 52<=f<110 else 'idle']; br=1+0.02*math.sin(2*math.pi*f/90)
    nh,nw=nx.shape[:2]; nb=cv2.resize(nx,(nw,int(nh*br)),interpolation=cv2.INTER_LINEAR); nL=np.zeros((H,W,4),np.float32)
    nL[NY+nh-nb.shape[0]:NY+nh,NX:NX+nw]=nb
    nk=ease(min(1,max(0,(f-8)/10)))
    fr=over(fr,warp(over(NEXSH,nL)*nk,1+0.05*e,dy=(1-nk)*30))
    ck=ease(min(1,max(0,(f-6)/12))); capL=over(CAPGLOW,CAP)*ck
    fr=over(fr,warp(capL,1+0.05*e,dy=(1-ck)*24))
    fr=over(fr,warp(FG,1+0.09*e))
    rgb=fr[...,:3]*VIG
    gr=cv2.resize(GR[(f//3)%6],(W,H),interpolation=cv2.INTER_NEAREST)[...,None]*0.022
    rgb=np.clip(rgb+gr,0,1)
    ff.stdin.write((rgb*255).astype(np.uint8).tobytes())
ff.stdin.close(); ff.wait(); print('done')
