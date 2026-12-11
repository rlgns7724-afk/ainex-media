#!/usr/bin/env python3
"""2D 그림체 페이지 만들기.
사용: python3 mkpage2d.py <style: flat|retro> <scenes.js> <timeline.json> <out.html>
"""
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
style, scenes, tl, out = sys.argv[1:5]
font = os.path.join(D, '..', 'three3d', 'fonts', 'Jua-Regular.ttf')
js = open(os.path.join(D, 'kit_common.js')).read() + '\n' + open(os.path.join(D, f'kit_{style}.js')).read()
js += f"\nwindow.TL = {open(tl).read()};\nlet STYLE = KIT.{style};\n" + open(scenes).read()
html = f"""<html><head><meta charset="utf-8"><style>@font-face{{font-family:Jua;src:url(file://{os.path.abspath(font)})}}body{{margin:0;background:#000}}</style></head>
<body><div id=r></div><div style="font-family:Jua;position:absolute;opacity:0">가</div><div style="font-family:'Noto Sans CJK KR';font-weight:900;position:absolute;opacity:0">가</div>
<script>{js}</script></body></html>"""
open(out, 'w').write(html)
print('ok', out, 'TOTAL', json.load(open(tl))['TOTAL'])
