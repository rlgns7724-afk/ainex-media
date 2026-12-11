import json, sys, asyncio
from playwright.async_api import async_playwright
JS = open('/home/claude/anime/anime.js').read()

async def render(jobs):
    """jobs: list of (out_png, width, height, js_expression_returning_html)"""
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        for out, w, h, expr in jobs:
            await pg.set_viewport_size({'width': w, 'height': h})
            await pg.set_content(f"<html><body style='margin:0;background:#fff'><div id=r></div><script>{JS}</script></body></html>")
            await pg.evaluate(f"document.getElementById('r').innerHTML = {expr}")
            await pg.screenshot(path=out, clip={'x': 0, 'y': 0, 'width': w, 'height': h})
        await b.close()

if __name__ == '__main__':
    asyncio.run(render(json.load(open(sys.argv[1]))))
