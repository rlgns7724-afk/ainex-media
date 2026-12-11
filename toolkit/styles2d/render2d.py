#!/usr/bin/env python3
"""2D 그림체 렌더.
probe:  python3 render2d.py page.html probe out_dir t1 t2 ...   (PNG 정지컷)
frames: python3 render2d.py page.html frames a b out.mp4        (프레임 a..b-1, 30fps, 무음 mp4)
"""
import sys, asyncio, subprocess, os
from playwright.async_api import async_playwright
page, mode = sys.argv[1], sys.argv[2]
FPS = 30
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1080, 'height': 1920})
        await pg.goto('file://' + os.path.abspath(page))
        await pg.evaluate("Promise.all([document.fonts.load('40px Jua'), document.fonts.load('900 40px \"Noto Sans CJK KR\"')])")
        async def shot(t, **kw):
            await pg.evaluate(f"document.getElementById('r').innerHTML = frame({t})")
            return await pg.screenshot(**kw)
        if mode == 'probe':
            out = sys.argv[3]; os.makedirs(out, exist_ok=True)
            for ts in sys.argv[4:]:
                await shot(float(ts), path=f"{out}/p{float(ts):06.2f}.png")
        else:
            a, bb, out = int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
            ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-',
                                   '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
            for i in range(a, bb):
                ff.stdin.write(await shot(i / FPS, type='jpeg', quality=95))
            ff.stdin.close(); ff.wait()
        await b.close()
asyncio.run(main())
