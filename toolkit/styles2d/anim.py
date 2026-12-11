import asyncio, sys, os
from playwright.async_api import async_playwright
js,fn,outdir,n0,n1=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
FPS=30
os.makedirs(outdir,exist_ok=True)
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1080,'height':1920})
        await pg.goto('file:///home/claude/anime/hq/page.html'); await pg.add_script_tag(path=js)
        await pg.evaluate("document.fonts.load('40px Jua')")
        for i in range(n0,n1):
            f=f'{outdir}/{i:04d}.jpg'
            if os.path.exists(f): continue
            await pg.evaluate(f"document.getElementById('r').innerHTML={fn}({i/FPS})")
            await pg.screenshot(path=f,type='jpeg',quality=92)
        await b.close()
asyncio.run(m())
