from manim import *
NAVY="#1E2A3A"; CREAM="#F2ECE1"; SAGE="#8FA39A"; AMBER="#E9A23B"
config.pixel_width=780; config.pixel_height=860; config.frame_rate=30
config.frame_width=9; config.frame_height=9.92  # 860px로 줄여도 글자 크기는 같게(2026-12-27, 카드 아래 끝 1160); config.background_opacity=0.0
F="Pretendard"
def T(s,size,col=NAVY,w=BOLD,op=1): return Text(s,font=F,weight=w,font_size=size,color=col).set_opacity(op)
def won(v): return f"{int(round(v)):,}원"
class S1(Scene):  # hourly 10,320 -> 10,700
    def construct(self):
        t=T("2027년 최저시급",40).move_to([0,3.9,0]); tr=ValueTracker(10320)
        big=always_redraw(lambda: T(won(tr.get_value()),118,AMBER if tr.get_value()>10650 else NAVY).move_to([0,2.4,0]))
        d=T("+380원 (3.7%)",44,SAGE).move_to([0,0.9,0]).set_opacity(0)
        # two bars
        b0=RoundedRectangle(corner_radius=0.1,width=1.6,height=10320/10700*4.2,fill_color=NAVY,fill_opacity=1,stroke_width=0)
        b1=RoundedRectangle(corner_radius=0.1,width=1.6,height=4.2,fill_color=AMBER,fill_opacity=1,stroke_width=0)
        base=-4.2; b0.move_to([-1.3,base+b0.height/2,0]); b1.move_to([1.3,base+b1.height/2,0])
        l0=T("2026",30,NAVY,SEMIBOLD,0.7).next_to(b0,DOWN,0.15); l1=T("2027",30,NAVY,SEMIBOLD,0.7).next_to(b1,DOWN,0.15)
        self.add(t,big,l0,l1)
        self.play(GrowFromEdge(b0,DOWN),run_time=0.7)
        self.play(GrowFromEdge(b1,DOWN),tr.animate.set_value(10700),run_time=1.2)
        self.play(d.animate.set_opacity(1),run_time=0.4); self.wait(0.5)
class S2(Scene):  # monthly 2,156,880 -> 2,236,300 (+79,420)
    def construct(self):
        t=T("한 달 월급 (209시간)",40).move_to([0,3.9,0]); tr=ValueTracker(2156880)
        big=always_redraw(lambda: T(won(tr.get_value()),96).move_to([0,2.4,0]))
        plus=T("+79,420원",88,AMBER).move_to([0,0.2,0]).set_opacity(0)
        arr=Arrow([0,-3.6,0],[0,-1.3,0],color=AMBER,stroke_width=14,buff=0,max_tip_length_to_length_ratio=0.3)
        self.add(t,big)
        self.play(tr.animate.set_value(2236300),run_time=1.4)
        self.play(plus.animate.set_opacity(1),GrowArrow(arr),run_time=0.6); self.wait(0.5)
class S3(Scene):  # pension rate 4.75 -> 5.00 and +9,363
    def construct(self):
        t=T("국민연금 내 몫 (요율)",40).move_to([0,3.9,0]); tr=ValueTracker(4.75)
        big=always_redraw(lambda: T(f"{tr.get_value():.2f}%",118,AMBER if tr.get_value()>4.99 else NAVY).move_to([0,2.4,0]))
        r1=T("102,452원",54,NAVY).move_to([-2.0,-0.6,0]); ar=T("→",54,NAVY,op=0.5).move_to([0,-0.6,0]); r2=T("111,815원",54,NAVY).move_to([2.0,-0.6,0])
        sub=T("월 연금 공제액",30,NAVY,SEMIBOLD,0.65).move_to([0,0.4,0])
        d=T("+9,363원",96,AMBER).move_to([0,-2.4,0])
        self.add(t,big)
        self.play(tr.animate.set_value(5.0),run_time=1.0)
        self.play(FadeIn(sub),FadeIn(r1,shift=UP*0.2),run_time=0.4)
        self.play(FadeIn(ar),FadeIn(r2,shift=UP*0.2),run_time=0.4)
        self.play(FadeIn(d,scale=1.15),run_time=0.5); self.wait(0.5)
class S4(Scene):  # split of +79,420
    def construct(self):
        t=T("오른 79,420원은 어디로?",40).move_to([0,3.9,0])
        total=79420; parts=[("국민연금",9363,AMBER),("건강보험",2855,SAGE),("남는 돈",67202,NAVY)]
        Wd=7.6; x=-Wd/2; y=1.2; h=1.4; rects=[]; labs=[]
        for name,v,col in parts:
            w=Wd*v/total; r=Rectangle(width=w,height=h,fill_color=col,fill_opacity=1,stroke_width=0).move_to([x+w/2,y,0]); x+=w; rects.append(r)
        frame=RoundedRectangle(corner_radius=0.12,width=Wd,height=h,stroke_color=NAVY,stroke_width=2,stroke_opacity=0.3).move_to([0,y,0])
        rows=VGroup(*[VGroup(Square(0.38,fill_color=c,fill_opacity=1,stroke_width=0),T(n,38,NAVY,SEMIBOLD),T(won(v),42,AMBER if c==AMBER else NAVY)).arrange(RIGHT,buff=0.35) for n,v,c in parts]).arrange(DOWN,aligned_edge=LEFT,buff=0.45).move_to([0,-1.6,0])
        frac=T("약 1/8이 먼저 빠짐",44,AMBER).move_to([0,-4.0,0])
        note=T("소득세·장기요양보험 제외, 계산값",24,NAVY,MEDIUM,0.55).move_to([0,-4.75,0])
        self.add(t,frame)
        self.play(LaggedStart(*[GrowFromEdge(r,LEFT) for r in rects],lag_ratio=0.6),run_time=1.6)
        self.play(LaggedStart(*[FadeIn(r,shift=UP*0.15) for r in rows],lag_ratio=0.3),run_time=0.9)
        self.play(FadeIn(frac,scale=1.1),FadeIn(note),run_time=0.5); self.wait(0.5)
class S5(Scene):  # health rate frozen, amount up
    def construct(self):
        t=T("건강보험료율",40).move_to([0,3.9,0])
        a=T("7.19%",88).move_to([-2.25,2.3,0]); b=T("7.19%",88).move_to([2.25,2.3,0])
        y0=T("2026",30,NAVY,SEMIBOLD,0.65).next_to(a,UP,0.2); y1=T("2027",30,NAVY,SEMIBOLD,0.65).next_to(b,UP,0.2)
        eq=T("=",70,NAVY,op=0.45).move_to([0,2.3,0]); fz=T("동결",44,SAGE).move_to([0,1.0,0])
        d=T("내 몫 +2,855원",84,AMBER).move_to([0,-1.6,0]); why=T("월급이 올라서",40,NAVY,SEMIBOLD,0.7).move_to([0,-3.0,0])
        self.add(t,y0,y1); self.play(FadeIn(a),FadeIn(b),FadeIn(eq),run_time=0.6); self.play(FadeIn(fz),run_time=0.3)
        self.play(FadeIn(d,scale=1.12),FadeIn(why),run_time=0.6); self.wait(0.5)
class S6(Scene):  # rate same, amount up
    def construct(self):
        L=VGroup(T("율",120),T("그대로",48,SAGE)).arrange(DOWN,buff=0.3).move_to([-2.0,1.2,0])
        R=VGroup(T("액",120,AMBER),T("오른다",48,AMBER)).arrange(DOWN,buff=0.3).move_to([2.0,1.2,0])
        line=Line([0,3.2,0],[0,-0.8,0],color=NAVY,stroke_width=3).set_opacity(0.25)
        upa=Arrow([2.0,-3.6,0],[2.0,-1.4,0],color=AMBER,stroke_width=14,buff=0)
        eqa=Line([-2.9,-2.5,0],[-1.1,-2.5,0],color=SAGE,stroke_width=14)
        self.add(line); self.play(FadeIn(L,shift=UP*0.2),run_time=0.5); self.play(FadeIn(R,shift=UP*0.2),run_time=0.5)
        self.play(Create(eqa),GrowArrow(upa),run_time=0.6); self.wait(0.5)
