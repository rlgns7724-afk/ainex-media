from manim import *
NAVY="#1E2A3A"; CREAM="#F2ECE1"; SAGE="#8FA39A"; AMBER="#E9A23B"
config.pixel_width=780; config.pixel_height=902; config.frame_rate=30
config.frame_width=9; config.frame_height=10.4; config.background_opacity=0.0
F="Pretendard"
class Steps(Scene):
    def construct(self):
        yrs=list(range(25,34)); vals=[9+0.5*i for i in range(9)]
        base=-3.6; unit=0.62; w=0.66; gap=0.88; x0=-gap*4
        bars=VGroup(); labs=VGroup()
        for i,(y,v) in enumerate(zip(yrs,vals)):
            h=(v-7)*unit
            col=AMBER if y==27 else (SAGE if y>27 else NAVY)
            r=RoundedRectangle(corner_radius=0.08,width=w,height=h,fill_color=col,fill_opacity=1,stroke_width=0)
            r.move_to([x0+i*gap,base+h/2,0]); bars.add(r)
            labs.add(Text(f"'{y}",font=F,weight=SEMIBOLD,font_size=26,color=NAVY).set_opacity(0.7).next_to([x0+i*gap,base,0],DOWN,buff=0.18))
        axis=Line([x0-0.6,base,0],[x0+8*gap+0.6,base,0],color=NAVY,stroke_width=3).set_opacity(0.35)
        title=Text("국민연금 보험료율",font=F,weight=BOLD,font_size=40,color=NAVY).move_to([0,4.4,0])
        num=DecimalNumber(9.5,num_decimal_places=1,font_size=120,color=NAVY,mob_class=Text,mob_class_kwargs={"font":F,"weight":"BOLD"} ) if False else None
        tracker=ValueTracker(9.5)
        def mk():
            v=tracker.get_value(); t=Text(f"{v:.1f}%",font=F,weight=BOLD,font_size=110,color=AMBER if v>9.74 else NAVY)
            return t.move_to([0,3.2,0])
        big=always_redraw(mk)
        tag=Text("2033년 13%까지",font=F,weight=SEMIBOLD,font_size=30,color=NAVY).set_opacity(0.75)
        tag.next_to(bars[-1],UP,buff=0.2).shift(LEFT*0.9)
        self.add(axis,title,big,labs)
        self.play(LaggedStart(*[GrowFromEdge(b,DOWN) for b in bars[:3]],lag_ratio=0.35),run_time=1.3,rate_func=smooth)
        self.play(tracker.animate.set_value(10.0),Indicate(bars[2],color=AMBER,scale_factor=1.06),run_time=0.9)
        self.play(LaggedStart(*[GrowFromEdge(b,DOWN) for b in bars[3:]],lag_ratio=0.18),FadeIn(tag,shift=UP*0.2),run_time=1.2)
        self.wait(1.0)
