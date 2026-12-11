import asyncio, sys
from playwright.async_api import async_playwright
# usage: shot.py js fn out.png [t]
js,fn,out=sys.argv[1:4]; t=float(sys.argv[4]) if len(sys.argv)>4 else 0
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1080,'height':1920})
        await pg.goto('file:///home/claude/anime/hq/page.html')
        await pg.add_script_tag(path=js)
        await pg.evaluate(f"document.fonts.load('40px Jua').then(()=>0)")
        await pg.evaluate(f"document.getElementById('r').innerHTML={fn}({t})")
        await pg.wait_for_timeout(300)
        await pg.screenshot(path=out); await b.close()
asyncio.run(m())
