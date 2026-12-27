from manim import *
import numpy as np
NAVY="#1E2A3A"; CREAM="#F2ECE1"; SAGE="#8FA39A"; AMBER="#E9A23B"
config.pixel_width=780; config.pixel_height=860; config.frame_rate=30
config.frame_width=9; config.frame_height=9.92; config.background_opacity=0.0
F="Pretendard"
def T(s,size,col=NAVY,w=BOLD,op=1): return Text(s,font=F,weight=w,font_size=size,color=col).set_opacity(op)

def tower(n=8,s=1.0,col=NAVY):
    g=VGroup(); y=0; fh=0.62*s; w=1.35*s
    for i in range(n):
        ww=w*(0.82 if i==n-1 else 1.0)
        fl=Rectangle(width=ww,height=fh,fill_color=CREAM if i%2==0 else "#E7DFD1",fill_opacity=1,stroke_color=col,stroke_width=3).move_to([0,y+fh/2,0])
        arcs=VGroup(*[Line([x,y+0.12*s,0],[x,y+fh-0.12*s,0],color=col,stroke_width=2).set_opacity(0.55) for x in np.linspace(-ww/2+0.17*s,ww/2-0.17*s,5)])
        band=Line([-ww/2,y+fh,0],[ww/2,y+fh,0],color=col,stroke_width=5)
        g.add(VGroup(fl,arcs,band)); y+=fh
    return g

def soil(y0=-1.0,y1=-4.6,x0=-4.4,x1=4.4):
    clay=Rectangle(width=x1-x0,height=y0-y1,fill_color=SAGE,fill_opacity=0.55,stroke_width=0).move_to([(x0+x1)/2,(y0+y1)/2,0])
    rng=np.random.default_rng(5)
    dots=VGroup(*[Dot([rng.uniform(x0+0.2,x1-0.2),rng.uniform(y1+0.2,y0-0.15),0],radius=rng.uniform(0.04,0.08),color=NAVY).set_opacity(0.35) for _ in range(90)])
    top=Line([x0,y0,0],[x1,y0,0],color=NAVY,stroke_width=4)
    return clay,dots,top

class S1(Scene):  # 0-6.31 hook: 일부러? 2.71 아닙니다 3.79 5년 만에 기울었죠
    def construct(self):
        lab=T("1173년 · 이탈리아 피사",34,NAVY,SEMIBOLD,0.7).move_to([0,4.3,0])
        tw=tower(8,0.92); tw.move_to([0,-0.6,0]); base=tw.get_bottom()
        gr=Line([-3.6,base[1],0],[3.6,base[1],0],color=NAVY,stroke_width=4)
        q=T("일부러?",70,AMBER).move_to([2.6,2.6,0])
        self.add(lab,gr)
        self.play(LaggedStart(*[FadeIn(f,shift=DOWN*0.15) for f in tw],lag_ratio=0.08),run_time=0.9)
        self.play(Rotate(tw,angle=-5.5*DEGREES,about_point=base+RIGHT*0.6),FadeIn(q,scale=1.2),run_time=0.6)
        self.wait(2.71-1.5)
        no=T("아니다",64,NAVY).move_to([2.6,2.6,0]); X=Cross(q,stroke_color=NAVY,stroke_width=8)
        self.play(Create(X),run_time=0.3); self.play(FadeOut(q),FadeOut(X),FadeIn(no,scale=1.1),run_time=0.3)
        self.wait(3.79-3.31)
        tl=VGroup(T("1173 착공",40,NAVY),T("→",40,NAVY,SEMIBOLD,0.6),T("5년 뒤 기울기 시작",40,AMBER)).arrange(RIGHT,buff=0.2).move_to([0,-4.4,0])
        self.play(FadeIn(tl,shift=UP*0.2),run_time=0.5); self.wait(2.0)

class S2(Scene):  # 6.31-12.80 3층까지 올리자 한쪽으로 꺼짐; 9.52 진흙+모래 무른 땅
    def construct(self):
        t=T("땅 속 단면",38,NAVY,SEMIBOLD,0.75).move_to([0,4.4,0])
        clay,dots,top=soil(-0.6)
        tw=tower(3,1.15); tw.move_to([0,-0.6+tw.height/2,0]); base=np.array([0,-0.6,0])
        self.add(t,clay,dots,top)
        self.play(LaggedStart(*[FadeIn(f,shift=DOWN*0.2) for f in tw],lag_ratio=0.35),run_time=1.0)
        f3=T("3층",56,NAVY).move_to([-2.6,2.0,0]); self.play(FadeIn(f3),run_time=0.3)
        arr=Arrow([0.55,-0.9,0],[0.55,-2.2,0],color=AMBER,stroke_width=10,buff=0)
        self.play(Rotate(tw,angle=-4*DEGREES,about_point=base+RIGHT*0.4),GrowArrow(arr),run_time=1.0)
        sink=T("한쪽이 꺼짐",44,AMBER).move_to([2.4,2.0,0]); self.play(FadeIn(sink),run_time=0.3)
        self.wait(9.52-6.31-2.6)
        lbl=VGroup(T("진흙 + 모래",50,CREAM),T("무른 땅",64,AMBER)).arrange(DOWN,buff=0.15).move_to([0,-3.2,0])
        bg=RoundedRectangle(corner_radius=0.2,width=lbl.width+0.6,height=lbl.height+0.4,fill_color=NAVY,fill_opacity=0.85,stroke_width=0).move_to(lbl)
        self.play(FadeIn(bg),FadeIn(lbl,scale=1.1),run_time=0.5)
        self.play(*[d.animate.shift([np.random.uniform(-0.05,0.05),np.random.uniform(-0.05,0.05),0]) for d in dots],run_time=1.2)
        self.wait(1.5)

class S3(Scene):  # 12.80-15.90 그대로 더 올렸다면 쓰러졌을 것
    def construct(self):
        clay,dots,top=soil(-2.6)
        base=np.array([0,-2.6,0])
        tw=tower(8,0.88); tw.move_to(base+UP*tw.height/2); tw.rotate(-4*DEGREES,about_point=base+RIGHT*0.4)
        self.add(clay,dots,top,tw[:3])
        self.play(LaggedStart(*[FadeIn(f,shift=DOWN*0.15) for f in tw[3:]],lag_ratio=0.2),run_time=1.0)
        if_=T("계속 올렸다면?",46,NAVY).move_to([0,4.4,0]); self.play(FadeIn(if_),run_time=0.3)
        self.play(Rotate(tw,angle=-18*DEGREES,about_point=base+RIGHT*0.6),run_time=0.8,rate_func=rate_functions.ease_in_quad)
        fall=T("쓰러짐",80,AMBER).move_to([-2.3,1.6,0]); self.play(FadeIn(fall,scale=1.2),run_time=0.3); self.wait(1.0)

class S4(Scene):  # 17.07-24.23 전쟁 → 100년 멈춤(19.15) → 200년(21.42): 직접 그린 연표 그래프
    def construct(self):
        t=T("탑 공사 연표",44).move_to([0,4.3,0])
        y0,y1=1173,1372; xa,xb=-3.8,3.8
        def X(y): return xa+(y-y0)/(y1-y0)*(xb-xa)
        axis=Line([xa,0,0],[xb,0,0],color=NAVY,stroke_width=5)
        ticks=VGroup(*[VGroup(Line([X(y),-0.15,0],[X(y),0.15,0],color=NAVY,stroke_width=4),T(str(y),28,NAVY,SEMIBOLD,0.8).move_to([X(y),-0.5,0])) for y in (1173,1272,1372)])
        build1=Rectangle(width=X(1178)-X(1173),height=0.7,fill_color=NAVY,fill_opacity=0.9,stroke_width=0).move_to([(X(1173)+X(1178))/2,0.6,0])
        war=Rectangle(width=X(1272)-X(1178),height=0.7,fill_color=AMBER,fill_opacity=1,stroke_width=0).move_to([(X(1178)+X(1272))/2,0.6,0])
        build2=Rectangle(width=X(1372)-X(1272),height=0.7,fill_color=NAVY,fill_opacity=0.9,stroke_width=0).move_to([(X(1272)+X(1372))/2,0.6,0])
        wl=T("전쟁",64,AMBER).move_to([(X(1178)+X(1272))/2+0.4,2.2,0])
        swords=VGroup(Line([-0.5,-0.5,0],[0.5,0.5,0],color=NAVY,stroke_width=10),Line([-0.5,0.5,0],[0.5,-0.5,0],color=NAVY,stroke_width=10)).scale(0.6).next_to(wl,LEFT,0.3)
        self.add(t,axis,ticks)
        self.play(GrowFromEdge(build1,LEFT),run_time=0.4)
        self.play(FadeIn(wl,scale=1.2),Create(swords),run_time=0.5)
        self.wait(19.15-17.07-0.9)
        self.play(GrowFromEdge(war,LEFT),run_time=0.8)
        stop=T("약 100년 멈춤",40,NAVY).move_to(war.get_center())
        self.play(FadeIn(stop),run_time=0.3)
        self.wait(21.42-19.15-1.1)
        self.play(GrowFromEdge(build2,LEFT),run_time=0.7)
        br=Brace(Line([xa,-0.8,0],[xb,-0.8,0]),DOWN,color=NAVY,buff=0.05)
        tot=VGroup(T("다 짓기까지",40,NAVY,SEMIBOLD,0.8),T("약 200년",84,AMBER)).arrange(DOWN,buff=0.15).move_to([0,-2.6,0])
        self.play(GrowFromCenter(br),FadeIn(tot,shift=UP*0.2),run_time=0.6)
        note=T("완공 해는 자료마다 1370~1372년",22,NAVY,MEDIUM,0.55).move_to([0,-3.9,0])
        self.play(FadeIn(note),run_time=0.3); self.wait(2.0)

class S5(Scene):  # 24.23-30.88 탑 무게에 눌린 진흙이 다져짐; 28.19 젖은 모래 꾹꾹
    def construct(self):
        x0,x1,ytop,ybot=-4.0,4.0,0.4,-3.6
        clay=Rectangle(width=x1-x0,height=ytop-ybot,fill_color=SAGE,fill_opacity=0.55,stroke_width=0).move_to([0,(ytop+ybot)/2,0])
        rng=np.random.default_rng(7)
        pts=[(rng.uniform(x0+0.2,x1-0.2),rng.uniform(ybot+0.2,ytop-0.15)) for _ in range(110)]
        dots=VGroup(*[Dot([x,y,0],radius=0.07,color=NAVY).set_opacity(0.45) for x,y in pts])
        tw=tower(3,0.75); tw.move_to([0,ytop+tw.height/2,0])
        wt=VGroup(*[Arrow([x,4.0,0],[x,ytop+tw.height+0.1,0],color=NAVY,stroke_width=8,buff=0) for x in (-0.3,0.3)])
        lab=T("탑 무게",46,NAVY).move_to([-2.5,3.2,0])
        self.add(clay,dots,tw)
        self.play(LaggedStart(*[GrowArrow(a) for a in wt],lag_ratio=0.2),FadeIn(lab),run_time=0.6)
        d=(ytop-ybot)*0.28
        self.play(clay.animate.stretch(0.72,1,about_edge=DOWN),*[dd.animate.move_to([dd.get_x(),ybot+(dd.get_y()-ybot)*0.72,0]) for dd in dots],tw.animate.shift(DOWN*d),wt.animate.shift(DOWN*d),run_time=2.2,rate_func=smooth)
        hard=VGroup(T("진흙이",40,NAVY,SEMIBOLD),T("단단하게",64,AMBER)).arrange(DOWN,buff=0.1).move_to([2.4,2.6,0])
        self.play(FadeIn(hard,shift=UP*0.2),run_time=0.4)
        self.wait(28.19-24.23-3.2)
        self.play(*[FadeOut(m) for m in (clay,dots,tw,wt,lab,hard)],run_time=0.3)
        pile=Polygon([-2.6,-2.4,0],[2.6,-2.4,0],[1.6,-0.4,0],[-1.6,-0.4,0],fill_color=AMBER,fill_opacity=0.75,stroke_width=0)
        sand=VGroup(*[Dot([rng.uniform(-2.2,2.2),rng.uniform(-2.3,-0.6),0],radius=0.05,color=NAVY).set_opacity(0.4) for _ in range(60)])
        hand=VGroup(RoundedRectangle(corner_radius=0.3,width=3.0,height=0.9,fill_color=NAVY,fill_opacity=1,stroke_width=0),
                    *[RoundedRectangle(corner_radius=0.15,width=0.42,height=1.0,fill_color=NAVY,fill_opacity=1,stroke_width=0).shift([x,0.75,0]) for x in (-1.05,-0.35,0.35,1.05)]).move_to([0,2.2,0])
        lab2=T("젖은 모래",54,NAVY).move_to([0,-3.4,0]); kk=T("꾹꾹",70,AMBER).move_to([2.8,2.4,0])
        self.play(FadeIn(pile),FadeIn(sand),FadeIn(lab2),FadeIn(hand,shift=DOWN*0.3),run_time=0.4)
        for i in range(2):
            self.play(hand.animate.shift(DOWN*1.9),pile.animate.stretch(0.85,1,about_edge=DOWN),sand.animate.stretch(0.85,1,about_edge=DOWN),run_time=0.35)
            if i==0: self.add(kk)
            self.play(hand.animate.shift(UP*1.9),run_time=0.3)
        self.wait(1.2)

class S6(Scene):  # 30.88-34.83 살린 건 설계(32.68)가 아니라 전쟁(33.7)
    def construct(self):
        t=T("탑을 살린 건?",52).move_to([0,4.0,0])
        L=T("설계",120,NAVY,BOLD,0.45).move_to([-2.0,1.0,0])
        X=VGroup(Line([-3.3,2.1,0],[-0.7,-0.1,0],color=AMBER,stroke_width=14),Line([-0.7,2.1,0],[-3.3,-0.1,0],color=AMBER,stroke_width=14))
        R=T("전쟁",130,AMBER).move_to([2.0,1.0,0])
        line=Line([0,2.4,0],[0,-0.4,0],color=NAVY,stroke_width=3).set_opacity(0.25)
        why=T("공사가 멈춘 사이 땅이 다져짐",36,NAVY,SEMIBOLD,0.75).move_to([0,-1.7,0])
        tw=tower(8,0.36); tw.move_to([0,-3.4,0]); tw.rotate(-5*DEGREES)
        self.add(line,t)
        self.wait(32.68-30.88-0.2)
        self.play(FadeIn(L,shift=UP*0.2),run_time=0.3); self.play(Create(X),run_time=0.35)
        self.wait(max(0.05,33.7-32.68-0.65))
        self.play(FadeIn(R,scale=1.2),run_time=0.4); self.play(FadeIn(why),FadeIn(tw),run_time=0.4); self.wait(1.5)

class S7(Scene):  # 34.83-END question
    def construct(self):
        tw=tower(8,0.62); tw.move_to([0,1.9,0]); tw.rotate(-5.5*DEGREES)
        qq=T("여러분이라면?",48,NAVY,SEMIBOLD,0.8).move_to([0,-1.0,0])
        q1=T("올라간다",48,NAVY).move_to([-2.0,-2.7,0]); q2=T("안 올라간다",44,NAVY).move_to([2.0,-2.7,0])
        b1=RoundedRectangle(corner_radius=0.25,width=3.5,height=1.3,stroke_color=NAVY,stroke_width=4,fill_opacity=0).move_to(q1)
        b2=RoundedRectangle(corner_radius=0.25,width=3.5,height=1.3,stroke_color=AMBER,stroke_width=4,fill_opacity=0).move_to(q2)
        self.play(FadeIn(tw,shift=UP*0.2),FadeIn(qq),run_time=0.5)
        self.play(FadeIn(b1),FadeIn(q1),FadeIn(b2),FadeIn(q2),run_time=0.5)
        self.play(Wiggle(tw,scale_value=1.03,rotation_angle=0.03),run_time=1.0); self.wait(3.5)
