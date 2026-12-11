import asyncio, math
from playwright.async_api import async_playwright
JS=open('anime.js').read()
FPS=24; N=FPS*5
def params(i):
    t=i/FPS
    blink=0
    for bt in (1.1,3.9):
        d=abs(t-bt)
        if d<0.09: blink=1-d/0.09
    talk=(0.3<t<2.5) or (3.5<t<4.8)
    m='smile'
    if talk: m=['open','smile','o','smile','grin','smile'][int(t*8)%6]
    expr={'eyes':'open','mouth':m,'blush':0.5}
    if 2.6<=t<3.4: expr={'eyes':'wink','mouth':'grin','sparkle':1,'blush':0.7}
    return t,blink,expr
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':810,'height':1080})
        await pg.set_content(f"<html><body style='margin:0'><div id=r></div><script>{JS}</script></body></html>")
        for i in range(N):
            t,bl,ex=params(i)
            await pg.evaluate("([t,bl,ex])=>{document.getElementById('r').innerHTML=charSVG({t:t,blink:bl,expr:ex,w:810,h:1080,look:Math.sin(t*0.9)*3})}",[t,bl,ex])
            await pg.screenshot(path=f'fr/{i:04d}.png')
        await b.close()
asyncio.run(main())
