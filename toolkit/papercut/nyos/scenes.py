from manim import *
NAVY="#1E2A3A"; CREAM="#F2ECE1"; SAGE="#8FA39A"; AMBER="#E9A23B"
config.pixel_width=780; config.pixel_height=860; config.frame_rate=30
config.frame_width=9; config.frame_height=9.92  # 860px로 줄여도 글자 크기는 같게(2026-12-27, 카드 아래 끝 1160); config.background_opacity=0.0
F="Pretendard"
def T(s,size,col=NAVY,w=BOLD,op=1): return Text(s,font=F,weight=w,font_size=size,color=col).set_opacity(op)
def house(x,y,s=1.0,col=NAVY):
    b=Rectangle(width=0.9*s,height=0.65*s,fill_color=col,fill_opacity=1,stroke_width=0).move_to([x,y+0.325*s,0])
    r=Polygon([x-0.6*s,y+0.65*s,0],[x+0.6*s,y+0.65*s,0],[x,y+1.15*s,0],fill_color=col,fill_opacity=1,stroke_width=0)
    w=Square(0.2*s,fill_color=AMBER,fill_opacity=1,stroke_width=0).move_to([x,y+0.33*s,0])
    return VGroup(b,r,w)
class S1(Scene):  # 0.00-7.56 hook: 1,700 in one night; 3.49 1986; 5.07 Cameroon lake village
    def construct(self):
        t=T("하룻밤 사이",42).move_to([0,4.2,0]); tr=ValueTracker(0)
        big=always_redraw(lambda: T(f"{int(tr.get_value()):,}명",128,AMBER if tr.get_value()>1690 else NAVY).move_to([0,2.6,0]))
        plus=T("넘게",44,NAVY,SEMIBOLD,0.75).move_to([0,1.2,0])
        fire=VGroup(T("불 ✕",46,NAVY,SEMIBOLD),T("폭발 ✕",46,NAVY,SEMIBOLD)).arrange(RIGHT,buff=1.0).move_to([0,0.0,0])
        yr=T("1986년 8월",76,NAVY).move_to([0,-1.7,0])
        pl=T("카메룬 · 호숫가 마을",48,SAGE).move_to([0,-3.0,0])
        lake=Ellipse(width=3.2,height=0.7,fill_color=SAGE,fill_opacity=0.9,stroke_width=0).move_to([0,-4.3,0])
        hs=VGroup(house(-2.6,-4.6,0.55),house(2.6,-4.6,0.55),house(3.5,-4.7,0.45))
        self.add(t,big)
        self.play(tr.animate.set_value(1700),run_time=1.6,rate_func=smooth)
        self.play(FadeIn(plus),FadeIn(fire,shift=UP*0.15),run_time=0.5)
        self.wait(3.49-2.1)
        self.play(FadeIn(yr,shift=UP*0.2),run_time=0.4); self.wait(5.07-3.89)
        self.play(FadeIn(pl,shift=UP*0.2),GrowFromCenter(lake),LaggedStart(*[FadeIn(h,shift=UP*0.2) for h in hs],lag_ratio=0.3),run_time=0.9)
        self.wait(2.0)
class S2(Scene):  # 7.56-13.65 night 9pm, people went to bed; 10.61 many never saw morning
    def construct(self):
        moon=Circle(0.75,fill_color=AMBER,fill_opacity=1,stroke_width=0).move_to([2.6,3.6,0])
        bite=Circle(0.7,fill_color=CREAM,fill_opacity=1,stroke_width=0).move_to([3.0,3.85,0])
        clk=T("밤 9시쯤",88).move_to([-1.2,3.4,0])
        hs=VGroup(*[house(x,-1.6,1.25) for x in (-2.8,0,2.8)])
        ground=Rectangle(width=8.4,height=0.12,fill_color=NAVY,fill_opacity=0.35,stroke_width=0).move_to([0,-1.66,0])
        zz=VGroup(*[T("z",40+i*12,SAGE,BOLD).move_to([-2.4+i*0.35+k*2.8,0.6+i*0.45,0]) for k in range(3) for i in range(3)])
        nxt=T("다음 날 아침",50,NAVY,SEMIBOLD,0.8).move_to([0,-2.9,0])
        no=T("깨어나지 못함",70,AMBER).move_to([0,-4.1,0])
        self.add(ground,hs)
        self.play(FadeIn(moon),FadeIn(bite),FadeIn(clk,shift=UP*0.2),run_time=0.6)
        self.play(LaggedStart(*[FadeIn(z,shift=UP*0.2) for z in zz],lag_ratio=0.12),run_time=1.4)
        self.wait(10.61-7.56-2.0)
        win=[h[2] for h in hs]
        self.play(*[w.animate.set_fill(NAVY) for w in win],FadeOut(zz),FadeIn(nxt),run_time=0.6)
        self.play(FadeIn(no,scale=1.1),run_time=0.5); self.wait(2.5)
class S3(Scene):  # 13.65-22.50 20km+, 1,700+ people, 3,500 livestock, no burnt houses
    def construct(self):
        t=T("하룻밤의 피해",42).move_to([0,4.4,0])
        km=VGroup(T("계곡을 따라",36,NAVY,SEMIBOLD,0.75),T("20km+",92,AMBER)).arrange(DOWN,buff=0.15).move_to([0,2.8,0])
        base=-2.4; unit=3.0/3500; w=1.9
        def bar(x,v,col): return RoundedRectangle(corner_radius=0.1,width=w,height=v*unit,fill_color=col,fill_opacity=1,stroke_width=0).move_to([x,base+v*unit/2,0])
        b0=bar(-1.6,1700,NAVY); b1=bar(1.6,3500,SAGE)
        v0=T("1,700명+",46,NAVY).next_to(b0,UP,0.15); v1=T("3,500마리",46,NAVY).next_to(b1,UP,0.15)
        l0=T("사람",36,NAVY,SEMIBOLD,0.75).next_to([-1.6,base,0],DOWN,0.2); l1=T("가축",36,NAVY,SEMIBOLD,0.75).next_to([1.6,base,0],DOWN,0.2)
        axis=Line([-3.4,base,0],[3.4,base,0],color=NAVY,stroke_width=3).set_opacity(0.35)
        note=T("사망자 수는 자료마다 1,700~1,800명",22,NAVY,MEDIUM,0.55).move_to([0,-3.25,0])
        zero=T("불탄 집 0  ·  무너진 벽 0",48,AMBER).move_to([0,-4.4,0])
        self.add(t,axis)
        self.play(FadeIn(km,shift=UP*0.2),run_time=0.5); self.wait(16.12-13.65-0.5)
        self.play(GrowFromEdge(b0,DOWN),FadeIn(l0),run_time=0.6); self.play(FadeIn(v0,shift=UP*0.1),FadeIn(note),run_time=0.3)
        self.wait(18.11-16.12-0.9)
        self.play(GrowFromEdge(b1,DOWN),FadeIn(l1),run_time=0.6); self.play(FadeIn(v1,shift=UP*0.1),run_time=0.3)
        self.wait(19.91-18.11-0.9)
        self.play(FadeIn(zero,scale=1.1),run_time=0.5); self.wait(3.0)
class S4(Scene):  # 22.50-24.85 everyone thought volcano
    def construct(self):
        v=Polygon([-3.0,-3.2,0],[3.0,-3.2,0],[0.9,1.2,0],[-0.9,1.2,0],fill_color=SAGE,fill_opacity=1,stroke_width=0)
        cr=Polygon([-0.9,1.2,0],[0.9,1.2,0],[0.5,0.7,0],[-0.5,0.7,0],fill_color=NAVY,fill_opacity=0.5,stroke_width=0)
        q=T("화산 폭발?",96,NAVY).move_to([0,3.4,0])
        self.play(FadeIn(v,shift=UP*0.3),FadeIn(cr),run_time=0.5)
        self.play(FadeIn(q,scale=1.15),run_time=0.4); self.play(Wiggle(q),run_time=0.8); self.wait(1.0)
def lake_section():
    rim=-0.2
    bowl=Polygon([-3.9,rim,0],[3.9,rim,0],[2.6,-3.8,0],[1.0,-4.4,0],[-1.0,-4.4,0],[-2.6,-3.8,0],fill_color=SAGE,fill_opacity=0.55,stroke_width=0)
    deep=Polygon([-3.15,-2.4,0],[3.15,-2.4,0],[2.6,-3.8,0],[1.0,-4.4,0],[-1.0,-4.4,0],[-2.6,-3.8,0],fill_color=NAVY,fill_opacity=0.85,stroke_width=0)
    ground=VGroup(Polygon([-4.5,rim,0],[-3.9,rim,0],[-2.6,-3.8,0],[-1.0,-4.4,0],[-4.5,-4.4,0],fill_color=NAVY,fill_opacity=0.12,stroke_width=0),
                  Polygon([4.5,rim,0],[3.9,rim,0],[2.6,-3.8,0],[1.0,-4.4,0],[4.5,-4.4,0],fill_color=NAVY,fill_opacity=0.12,stroke_width=0))
    return bowl,deep,ground
class S5(Scene):  # 25.95-34.57 culprit at lake bottom; 28.37 200m+; 31.11 CO2 dissolves into bottom water
    def construct(self):
        t=T("호수 단면",42).move_to([0,4.4,0])
        bowl,deep,ground=lake_section()
        culprit=T("범인은 여기",50,AMBER).move_to([0,2.6,0])
        arr=Arrow([0,2.1,0],[0,-2.5,0],color=AMBER,stroke_width=10,buff=0)
        dl=Line([3.95,-0.2,0],[3.95,-4.4,0],color=NAVY,stroke_width=4)
        tk=VGroup(Line([3.75,-0.2,0],[4.15,-0.2,0],color=NAVY,stroke_width=4),Line([3.75,-4.4,0],[4.15,-4.4,0],color=NAVY,stroke_width=4))
        dep=T("깊이 200m+",58,NAVY).move_to([2.0,1.4,0])
        self.add(t,ground,bowl)
        self.play(FadeIn(deep),run_time=0.4)
        self.play(FadeIn(culprit,shift=DOWN*0.2),GrowArrow(arr),run_time=0.6); self.wait(28.37-25.95-1.0)
        self.play(FadeOut(culprit),FadeOut(arr),Create(dl),FadeIn(tk),FadeIn(dep,shift=UP*0.2),run_time=0.6)
        self.wait(31.11-28.37-0.6)
        lab=T("땅속 CO₂",48,AMBER).move_to([-2.1,1.4,0])
        rise=VGroup(*[Dot([x,-4.9,0],radius=0.09,color=AMBER) for x in (-0.8,-0.3,0.2,0.7,-0.5,0.5)])
        self.play(FadeIn(lab),run_time=0.3)
        dots=VGroup(*[Dot([np.random.uniform(-2.4,2.4),np.random.uniform(-4.0,-2.6),0],radius=0.07,color=AMBER) for _ in range(70)])
        self.play(LaggedStart(*[FadeIn(d,scale=0.3) for d in dots],lag_ratio=0.04),run_time=2.4)
        mix=T("바닥 물에 녹아 쌓임",36,NAVY,SEMIBOLD).move_to([0,-4.85,0])
        self.play(FadeIn(mix),run_time=0.4); self.wait(1.5)
class S6(Scene):  # 34.57-40.77 weight of water = cap; 37.86 something touched the cap
    def construct(self):
        body=RoundedRectangle(corner_radius=0.5,width=2.6,height=5.0,fill_color=SAGE,fill_opacity=0.6,stroke_color=NAVY,stroke_width=4).move_to([-1.6,-1.6,0])
        neck=Rectangle(width=1.1,height=1.0,fill_color=SAGE,fill_opacity=0.6,stroke_color=NAVY,stroke_width=4).move_to([-1.6,1.4,0])
        cap=RoundedRectangle(corner_radius=0.08,width=1.4,height=0.5,fill_color=AMBER,fill_opacity=1,stroke_width=0).move_to([-1.6,2.1,0])
        bub=VGroup(*[Dot([-1.6+np.random.uniform(-1.0,1.0),np.random.uniform(-3.9,-1.6),0],radius=0.07,color=NAVY) for _ in range(30)])
        lbl1=VGroup(T("위쪽 물의 무게",40,NAVY,SEMIBOLD),T("= 뚜껑",64,AMBER)).arrange(DOWN,buff=0.15,aligned_edge=LEFT).move_to([1.9,2.2,0])
        press=VGroup(*[Arrow([x,3.9,0],[x,2.45,0],color=NAVY,stroke_width=8,buff=0) for x in (-2.1,-1.1)])
        lbl2=VGroup(T("바닥의 CO₂",40,NAVY,SEMIBOLD),T("꽉 눌림",52,NAVY)).arrange(DOWN,buff=0.15,aligned_edge=LEFT).move_to([1.8,-1.6,0])
        self.add(body,neck,bub)
        self.play(FadeIn(cap,shift=DOWN*0.3),LaggedStart(*[GrowArrow(a) for a in press],lag_ratio=0.3),FadeIn(lbl1),run_time=0.8)
        self.play(FadeIn(lbl2),run_time=0.4); self.wait(37.86-34.57-1.2)
        q=VGroup(T("무언가가 건드림",40,NAVY,SEMIBOLD),T("산사태? 바람?",44,AMBER),T("지금도 확실히 모름",30,NAVY,MEDIUM,0.6)).arrange(DOWN,buff=0.18,aligned_edge=LEFT).move_to([1.9,-1.4,0])
        self.play(FadeOut(press),FadeOut(lbl2),Wiggle(cap,scale_value=1.15,rotation_angle=0.15),run_time=0.8)
        self.play(FadeIn(q,shift=UP*0.15),cap.animate.rotate(0.35).shift(UP*0.25),run_time=0.6); self.wait(2.5)
class S7(Scene):  # 40.77-47.67 opened like shaken soda, gas shot up; 43.96 heavier-than-air gas flowed down valley to village
    def construct(self):
        bowl,deep,ground=lake_section()
        g=VGroup(ground,bowl,deep).scale(0.55).move_to([-1.9,-1.4,0])
        sx,sy=g.get_center()[0],g.get_top()[1]
        jet=VGroup(*[Dot([sx+np.random.uniform(-0.35,0.35),sy+np.random.uniform(0,0.2),0],radius=np.random.uniform(0.08,0.16),color=AMBER) for _ in range(40)])
        lab=T("가스 분출",56,AMBER).move_to([-1.9,4.1,0])
        gr=g.get_right()[0]; slope=Polygon([gr,sy,0],[4.5,-4.0,0],[gr,-4.0,0],fill_color=NAVY,fill_opacity=0.15,stroke_width=0)
        hs=VGroup(house(3.0,-3.9,0.55),house(3.9,-4.0,0.5))
        self.add(g,slope,hs)
        self.play(LaggedStart(*[d.animate.shift(UP*np.random.uniform(1.4,2.9)+RIGHT*np.random.uniform(-0.8,0.8)) for d in jet],lag_ratio=0.02),FadeIn(lab),run_time=1.6)
        self.wait(43.96-40.77-1.6)
        cloud=VGroup(*[Circle(radius=np.random.uniform(0.35,0.6),fill_color=SAGE,fill_opacity=0.75,stroke_width=0).move_to([sx+np.random.uniform(-0.5,0.5),sy+0.6+np.random.uniform(0,0.8),0]) for _ in range(12)])
        heavy=VGroup(T("공기보다 무거운 CO₂",40,NAVY,SEMIBOLD),T("아래로 흘러감",48,NAVY)).arrange(DOWN,buff=0.15).move_to([1.4,2.6,0])
        self.play(FadeOut(jet),FadeIn(cloud),FadeIn(heavy),FadeOut(lab),run_time=0.5)
        self.play(*[c.animate.move_to([np.random.uniform(1.6,3.8),np.random.uniform(-3.6,-2.6),0]) for c in cloud],run_time=2.4,rate_func=smooth)
        self.wait(2.0)
class S8(Scene):  # 47.67-end: not volcano but giant soda water; question
    def construct(self):
        L=VGroup(T("화산",110,NAVY,BOLD,0.45),T("아니었다",44,NAVY,SEMIBOLD,0.6)).arrange(DOWN,buff=0.3).move_to([-2.0,2.0,0])
        X=VGroup(Line([-3.3,3.1,0],[-0.7,0.8,0],color=AMBER,stroke_width=14),Line([-0.7,3.1,0],[-3.3,0.8,0],color=AMBER,stroke_width=14))
        R=VGroup(T("탄산수",100,AMBER),T("거대한",44,AMBER,SEMIBOLD)).arrange(DOWN,buff=0.3).move_to([2.1,2.0,0])
        line=Line([0,3.4,0],[0,0.2,0],color=NAVY,stroke_width=3).set_opacity(0.25)
        q1=T("다시 산다",48,NAVY).move_to([-2.0,-2.6,0]); q2=T("떠난다",48,NAVY).move_to([2.0,-2.6,0])
        b1=RoundedRectangle(corner_radius=0.25,width=3.4,height=1.3,stroke_color=NAVY,stroke_width=4,fill_opacity=0).move_to(q1)
        b2=RoundedRectangle(corner_radius=0.25,width=3.4,height=1.3,stroke_color=AMBER,stroke_width=4,fill_opacity=0).move_to(q2)
        qq=T("여러분이라면?",44,NAVY,SEMIBOLD,0.75).move_to([0,-1.2,0])
        self.add(line); self.play(FadeIn(L,shift=UP*0.2),run_time=0.4); self.play(Create(X),run_time=0.4)
        self.wait(49.96-47.67-0.8)
        self.play(FadeIn(R,scale=1.15),run_time=0.5); self.wait(51.75-49.96-0.5)
        self.play(FadeIn(qq),FadeIn(b1),FadeIn(q1),FadeIn(b2),FadeIn(q2),run_time=0.5); self.wait(4.0)
