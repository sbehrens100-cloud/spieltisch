# Test: 2 Spieler abwechselnd am selben Gerät (Hotseat). Aufruf: python3 tests/hotseat_two_players.py [spiel,...]  (Server auf :8765)
import asyncio,sys
from playwright.async_api import async_playwright
POS=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'mobile_touch_moves.py')).read().split("POS='''")[1].split("'''")[0]
async def tap(pg,want):
    p=await pg.evaluate(POS,want)
    if not p: return False
    await pg.touchscreen.tap(p[0],p[1]);await pg.wait_for_timeout(500);return True
async def st(pg): return (await pg.evaluate("()=>[...document.querySelectorAll('.status span')].map(x=>x.textContent).join('|')"))
async def run(ctx,g):
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await pg.goto('http://localhost:8765/index.html#lobby');await pg.wait_for_timeout(900)
    await pg.locator(f'.tile[data-g="{g}"]').tap();await pg.wait_for_timeout(300)
    await pg.locator('#sh button[data-v="2"]').tap();await pg.locator('.hotnames input').first.fill('Anna')
    nb=await pg.evaluate("[...document.querySelectorAll('#sn button.on')].map(b=>b.dataset.v).join()")
    await pg.locator('#sg').tap();await pg.wait_for_timeout(3500)
    tags=await pg.evaluate("[...document.querySelectorAll('.tag')].map(t=>t.textContent).join('|')")
    res=[]
    if g=='ttt':
        await tap(pg,4);res.append(await st(pg));await tap(pg,0);await pg.wait_for_timeout(1500)
        marks=await pg.evaluate("[...document.querySelectorAll('.tc')].map(b=>b.textContent.trim()).join(',')");res+= [marks,await st(pg)]
    elif g=='vier':
        await tap(pg,3);await pg.wait_for_timeout(700);res.append(await st(pg));await tap(pg,3);await pg.wait_for_timeout(1800)
        res+=[await pg.evaluate("document.querySelectorAll('#c4 .c4d').length"),await st(pg)]
    elif g=='schach':
        await tap(pg,52);await tap(pg,36);await pg.wait_for_timeout(600);res.append(await st(pg))
        await tap(pg,12);await tap(pg,28);await pg.wait_for_timeout(1500);res+=[await pg.locator('#clog').text_content(),await st(pg)]
    elif g=='muehle':
        await tap(pg,0);await pg.wait_for_timeout(600);res.append(await st(pg));await tap(pg,1);await pg.wait_for_timeout(1500)
        res+=[await pg.locator('#mlog').text_content(),await st(pg)]
    elif g=='memory':
        res.append(await st(pg));await tap(pg,0);await tap(pg,1);await pg.wait_for_timeout(2500);res.append(await st(pg))
    elif g=='ludo':
        for i in range(8):
            s=await st(pg)
            if 'Anna' in s: break
            if await pg.locator('#lroll').is_enabled(): await pg.locator('#lroll').tap()
            await pg.wait_for_timeout(1500)
            if 'Figur' in (await st(pg)):
                for k in range(4):
                    if await tap(pg,{'p':0,'k':k}) if False else False: pass
                await pg.evaluate("()=>{const b=[...document.querySelectorAll('.lpiece')].slice(0,8);b.forEach(x=>x.click())}");await pg.wait_for_timeout(1500)
        res+=[await st(pg),(await pg.locator('#llog').text_content())[:200]]
    elif g=='wuerfel':
        await pg.locator('#roll').tap();await pg.wait_for_timeout(2500)
        await pg.locator('tr.pick').first.tap();await pg.wait_for_timeout(1800);res.append(await st(pg))
    print(g,'bots:',nb,'tags:',tags,'|',[str(x)[:160] for x in res],'ERRS',errs[:2]);await pg.screenshot(path=f'test-results/hot_{g}.png');await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        for g in (sys.argv[1].split(',') if len(sys.argv)>1 else ['ttt','vier','schach','muehle','memory','ludo','wuerfel']):
            try: await run(ctx,g)
            except Exception as e: print(g,'FEHLER',str(e)[:200])
        await b.close()
asyncio.run(main())
