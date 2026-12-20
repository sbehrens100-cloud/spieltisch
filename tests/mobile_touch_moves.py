# Handy-Test: echte Touch-Züge in den 3D-Brettspielen. Aufruf: python3 tests/mobile_touch_moves.py [spiel,...]  (Server auf :8765)
import asyncio,json,sys
from playwright.async_api import async_playwright
POS='''(want)=>{const S=window.__scenes[window.__scenes.length-1];const T=THREE;let best=null;S.pick.forEach(p=>p.traverse(o=>{let q=o;while(q&&q.userData.pick==null)q=q.parent;if(!q||!o.isMesh)return;const v=q.userData.pick;const ok=typeof want==='object'?Object.keys(want).every(k=>v&&v[k]===want[k]):v===want;if(ok&&!best)best=q}));if(!best)return null;const b=new T.Box3().setFromObject(best);const c=b.getCenter(new T.Vector3()).project(S.cam);const r=S.el.getBoundingClientRect();return [r.left+(c.x+1)/2*r.width,r.top+(1-c.y)/2*r.height]}'''
async def tap(pg,want):
    p=await pg.evaluate(POS,want)
    if not p: return False
    await pg.touchscreen.tap(p[0],p[1]);await pg.wait_for_timeout(500);return True
async def run(ctx,g):
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
    await pg.goto('http://localhost:8765/index.html?g='+g+'#lobby');await pg.wait_for_timeout(900)
    await pg.locator(f'.tile[data-g="{g}"]').tap();await pg.locator('#sd button[data-v="easy"]').tap();await pg.locator('#sg').tap();await pg.wait_for_timeout(3500)
    ok=False
    if g=='ttt':
        await tap(pg,4);ok=(await pg.locator('.tc[data-i="4"]').text_content())=='✕'
    elif g=='schach':
        await tap(pg,52);await tap(pg,36);await pg.wait_for_timeout(800);ok='e4' in (await pg.locator('#clog').text_content() or '')
    elif g=='muehle':
        await tap(pg,0);await pg.wait_for_timeout(800);ok='setzt' in (await pg.locator('#mlog').text_content() or '')
    elif g=='vier':
        await tap(pg,3);await pg.wait_for_timeout(800);ok=await pg.locator('#c4 .c4d').count()>0
    elif g=='memory':
        before=await pg.evaluate("document.querySelectorAll('.mpc.up,.mpc.open,.mpc.flip,.mpc.on').length")
        await tap(pg,0);await pg.wait_for_timeout(300);after=await pg.evaluate("document.body.innerText");await tap(pg,1);await pg.wait_for_timeout(1200)
        ok=await pg.evaluate("()=>{const s=document.querySelector('.status');return s?s.textContent:''}")
    elif g=='ludo':
        await pg.locator('#lroll').tap();await pg.wait_for_timeout(2500)
        ok=await pg.evaluate("document.querySelector('#llog')?.textContent.slice(-80)")
    elif g=='maumau':
        before=await pg.evaluate("document.querySelectorAll('#mh .card').length")
        await tap(pg,{'draw':True});await pg.wait_for_timeout(1500)
        after=await pg.evaluate("document.querySelectorAll('#mh .card').length");ok=f'Hand {before}->{after}'
    await pg.screenshot(path=f'test-results/play_{g}.png')
    print(g,'OK' if ok is True else repr(ok)[:80],'ERRS',errs[:2]);await pg.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for W,H in [(390,844),(844,390)]:
            ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True)
            print('==',W,H)
            for g in (sys.argv[1].split(',') if len(sys.argv)>1 else ['ttt','schach','muehle','vier','memory','ludo','maumau']):
                try: await run(ctx,g)
                except Exception as e: print(g,'FEHLER',str(e)[:150])
            await ctx.close()
        await b.close()
asyncio.run(main())
