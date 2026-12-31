# Test: Brett bleibt beim Spielen ruhig (Mühle zu zweit, Klapp-Handy 711x661, Handy, Tablet). Server auf :8765
import asyncio,json
from playwright.async_api import async_playwright
exec(open(__import__('os').path.join(__import__('os').path.dirname(__file__),'hotseat_two_players.py')).read().split('async def run')[0])
BOX="()=>{const S=window.__scenes[window.__scenes.length-1];if(!S)return null;const r=S.renderer.domElement.getBoundingClientRect();let xs=[],ys=[];S.pick.forEach(o=>{const v=new S.T.Vector3();o.getWorldPosition(v);v.project(S.cam);xs.push((v.x+1)/2*r.width);ys.push((1-v.y)/2*r.height)});return [Math.min(...xs)|0,Math.min(...ys)|0,Math.max(...xs)|0,Math.max(...ys)|0]}"
async def run(b,W,H):
    ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True);pg=await ctx.new_page()
    await pg.goto('http://localhost:8765/index.html#lobby');await pg.wait_for_timeout(900)
    await pg.locator('.tile[data-g="muehle"]').tap();await pg.locator('#sh button[data-v="2"]').tap();await pg.locator('.hotnames input').first.fill('Liam');await pg.locator('#sg').tap();await pg.wait_for_timeout(3500)
    boxes=[]
    try: b0=await pg.evaluate(BOX)
    except Exception as e: b0=str(e)[:80]
    seq=[0,9,1,10,2]  # Weiß 0,1,2 = Mühle (äußere obere Reihe)
    for i in seq:
        await tap(pg,i);await pg.wait_for_timeout(700)
        try: boxes.append(await pg.evaluate(BOX))
        except: boxes.append(None)
    s=await st(pg)
    await tap(pg,9);await pg.wait_for_timeout(900);s2=await st(pg)
    for i in [11,3,12,4,13]:
        await tap(pg,i);await pg.wait_for_timeout(700);boxes.append(await pg.evaluate(BOX))
    await pg.screenshot(path=f'test-results/mstab_{W}x{H}.png')
    print(W,H,'start',b0,'\n  boxes',boxes,'\n  nach Mühle:',s,'| nach Entfernen:',s2,'| jetzt:',await st(pg))
    await ctx.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for W,H in [(711,661),(390,844),(768,1024)]: await run(b,W,H)
        await b.close()
asyncio.run(main())
