import cairo, math, numpy as np, cv2, sys
W,H=600,800
NAVY=(0x1E,0x2A,0x3A); NAVY2=(0x2B,0x3A,0x50); CREAM=(0xF2,0xEC,0xE1); SAGE=(0x8F,0xA3,0x9A); AMBER=(0xE9,0xA2,0x3B)
def c(rgb,a=1): return (rgb[0]/255,rgb[1]/255,rgb[2]/255,a)
def piece(draw_path, fill, expr_ctx, shadow=True):
    """draw one paper piece: thickness shadow, fill, rim light"""
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); x=cairo.Context(s); draw_path(x); x.set_source_rgba(*c(fill)); x.fill()
    a=np.ndarray((H,W,4),np.uint8,s.get_data()).copy()
    return a
layers=[]
def add(path,fill,rim=True): layers.append((path,fill,rim))
def ellipse(x,cx,cy,rx,ry,rot=0):
    x.save(); x.translate(cx,cy); x.rotate(rot); x.scale(rx,ry); x.arc(0,0,1,0,2*math.pi); x.restore()
def build(expr,badge=True):
    layers.clear()
    # feet
    for fx in (250,350):
        def p(x,fx=fx):
            for d in (-16,0,16): ellipse(x,fx+d,742,11,18)
        add(p,AMBER)
    # body (lower half) + head (upper) equal size
    add(lambda x: ellipse(x,300,560,170,190),NAVY)
    # ear tufts
    def tufts(x):
        x.move_to(160,250); x.line_to(185,150); x.line_to(250,215); x.close_path()
        x.move_to(440,250); x.line_to(415,150); x.line_to(350,215); x.close_path()
    add(tufts,NAVY)
    add(lambda x: ellipse(x,300,320,175,165),NAVY)
    # belly
    add(lambda x: ellipse(x,300,590,105,125),CREAM)
    # belly feather marks (small navy arcs) as paper cutouts
    def marks(x):
        for i,(mx,my) in enumerate([(260,560),(300,560),(340,560),(280,610),(320,610)]):
            x.move_to(mx-14,my); x.curve_to(mx-8,my+12,mx+8,my+12,mx+14,my); x.curve_to(mx+8,my+6,mx-8,my+6,mx-14,my); x.close_path()
    add(marks,(0xD9,0xCF,0xBF),rim=False)
    # wings
    lw_rot = -1.25 if expr=='point' else 0.25
    def lwing(x):
        if expr=='think': ellipse(x,235,480,42,88,-0.55)   # wing raised to chin
        else: ellipse(x,150 if expr!='point' else 140,560 if expr!='point' else 478,48 if expr!='point' else 44,120 if expr!='point' else 100,lw_rot)
    def rwing(x): ellipse(x,450,560,48,120,-0.25)
    add(lwing,NAVY2); add(rwing,NAVY2)
    # scarf
    def scarf(x):
        x.move_to(155,440); x.curve_to(220,480,380,480,445,440); x.line_to(450,478); x.curve_to(380,520,220,520,150,478); x.close_path()
        x.move_to(370,490); x.line_to(420,600); x.line_to(380,610); x.line_to(345,500); x.close_path()
    add(scarf,SAGE)
    if badge: add(lambda x: ellipse(x,250,492,20,20),AMBER)
    # eyes
    k=1.2 if expr=='shock' else 1.0
    for ex in (225,375):
        add(lambda x,ex=ex: ellipse(x,ex,320,62*k,62*k),CREAM)
    for ex in (225,375):
        if expr=='think':
            # half-closed: pupil + eyelid
            add(lambda x,ex=ex: ellipse(x,ex+6,334,24,24),NAVY,rim=False)
            def lid(x,ex=ex):
                x.arc(ex,320,64,math.pi,2*math.pi); x.line_to(ex+64,322); x.line_to(ex-64,322); x.close_path()
            add(lid,NAVY)
        else:
            add(lambda x,ex=ex: ellipse(x,ex+4,326,26*k,26*k),NAVY,rim=False)
            add(lambda x,ex=ex: ellipse(x,ex+13,315,8,8),CREAM,rim=False)
    if expr=='shock':
        def brows(x):
            for ex,s in ((225,1),(375,-1)):
                x.move_to(ex-52,236); x.curve_to(ex-30,200,ex+30,200,ex+52,236); x.curve_to(ex+30,214,ex-30,214,ex-52,236); x.close_path()
        add(brows,NAVY2)
    # beak
    def beak(x): x.move_to(278,372); x.line_to(322,372); x.line_to(300,410); x.close_path()
    add(beak,AMBER)
    if expr=='think': add(lambda x: ellipse(x,292,428,30,20,0.4),NAVY2)  # wing tip under beak
def render(expr,badge=True):
    build(expr,badge)
    out=np.zeros((H,W,4),np.float32)
    rng=np.random.default_rng(7)
    grain=cv2.GaussianBlur(rng.normal(0,1,(H,W)).astype(np.float32),(0,0),0.8)*0.035
    for path,fill,rim in layers:
        s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); x=cairo.Context(s); path(x); x.set_source_rgba(1,1,1,1); x.fill()
        m=np.ndarray((H,W,4),np.uint8,s.get_data())[...,3].astype(np.float32)/255
        # thickness shadow down-right
        sh=cv2.GaussianBlur(cv2.warpAffine(m,np.float32([[1,0,3],[0,1,4]]),(W,H)),(0,0),2.5)*0.30
        col=np.array(fill,np.float32)/255
        # rim light: top-left edge highlight
        sh_in=cv2.warpAffine(m,np.float32([[1,0,3],[0,1,3]]),(W,H))
        edge=np.clip(m-sh_in,0,1) if rim else np.zeros_like(m)
        dark=np.clip(m-cv2.warpAffine(m,np.float32([[1,0,-3],[0,1,-3]]),(W,H)),0,1)
        rgb=np.clip(col[None,None,:]*(1+grain[...,None])+0.35*edge[...,None]*(1-col)-0.10*dark[...,None]*col,0,1)
        # composite shadow then piece (premultiplied)
        S=np.zeros_like(out); S[...,:3]=np.array(NAVY,np.float32)/255*sh[...,None]; S[...,3]=sh
        out=S+out*(1-S[...,3:4])
        P=np.concatenate([rgb*m[...,None],m[...,None]],-1)
        out=P+out*(1-P[...,3:4])
    a=out[...,3:4]; rgb=np.where(a>1e-4,out[...,:3]/np.maximum(a,1e-4),0)
    img=np.concatenate([rgb[...,::-1],a],-1)
    cv2.imwrite(f'nex/nex_{expr}.png',(img*255).astype(np.uint8))
for e in ['idle','shock','think','point']: render(e)
# reference sheet on cream with ground shadow
sheet=np.full((900,2400,3),(0xE1,0xEC,0xF2),np.uint8)  # BGR cream
for i,e in enumerate(['idle','shock','think','point']):
    im=cv2.imread(f'nex/nex_{e}.png',-1).astype(np.float32)/255
    x0=i*600; y0=40
    sh=np.zeros((900,2400),np.float32); cv2.ellipse(sh,(x0+322,y0+768),(150,22),0,0,360,1,-1); sh=cv2.GaussianBlur(sh,(0,0),14)*0.35
    sheet=(sheet*(1-sh[...,None])+np.array([0x3A,0x2A,0x1E])*sh[...,None]).astype(np.uint8)
    roi=sheet[y0:y0+800,x0:x0+600].astype(np.float32); a=im[...,3:4]
    sheet[y0:y0+800,x0:x0+600]=(roi*(1-a)+im[...,:3]*255*a).astype(np.uint8)
cv2.imwrite('nex/nex_sheet.png',sheet)
print('ok')
