# Online-Test: zwei Browser (getrennte Profile) gegen einen Server. Aufruf: (cd server && node index.js) & python3 tests/online_two_browsers.py [ws://localhost:8787]  (Seiten-Server auf :8765)
import asyncio,sys
from playwright.async_api import async_playwright
POS=open(__import__('os').path.join(__import__('os').path.dirname(__file__),'mobile_touch_moves.py')).read().split("POS='''")[1].split("'''")[0]
SRV=sys.argv[1] if len(sys.argv)>1 else 'ws://localhost:8787'
BASE='http://localhost:8765/index.html?server='+SRV
async def tap(pg,want):
    p=await pg.evaluate(POS,want)
    if not p: return False
    await (pg.touchscreen.tap(p[0],p[1]) if pg.context._impl_obj._options.get('hasTouch') else pg.mouse.click(p[0],p[1]));await pg.wait_for_timeout(450);return True
async def st(pg): return await pg.evaluate("()=>[...document.querySelectorAll('.status span')].map(x=>x.textContent).join('|')")
async def h2(pg): return await pg.evaluate("()=>{const m=document.querySelector('#modal:not(.hidden) h2');return m?m.textContent:null}")
async def page(b,name,errs,mob=False):
    ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True) if mob else await b.new_context(viewport={'width':1100,'height':800})
    await ctx.add_init_script(f"localStorage.setItem('spieltisch.name',JSON.stringify('{name}'))")
    pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(name+': '+str(e)[:150]));pg.on('console',lambda m: m.type=='error' and errs.append(name+' console: '+m.text[:120]))
    await pg.goto(BASE+'#lobby');await pg.wait_for_timeout(1500);return ctx,pg
async def room(A,B,game):
    await A.locator('#newRoom').click();await A.select_option('#rg',game);await A.locator('#ro').click();await A.wait_for_timeout(800)
    code=(await A.locator('.invite .code').text_content()).strip()
    await B.wait_for_timeout(5500)
    listed=await B.evaluate(f"!!document.querySelector('[data-oc=\"{code}\"]')")
    await B.locator('#codeJoin').click();await B.fill('#jc',code);await B.locator('#jo').click();await B.wait_for_timeout(800)
    await A.wait_for_timeout(300);await A.locator('#go').click();await A.wait_for_timeout(3500)
    return code,listed
async def main():
    errs=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        ca,A=await page(b,'Sebi',errs);cb,B=await page(b,'Alex',errs)
        print('Netzstatus A:',await A.locator('#netState').text_content())
        # --- TTT ---
        code,listed=await room(A,B,'ttt');print('TTT Code',code,'in Liste bei B:',listed)
        print(' A:',await st(A),'| B:',await st(B))
        blocked=await tap(B,0);await B.wait_for_timeout(500);print(' B darf nicht zuerst:',await B.evaluate("[...document.querySelectorAll('.tc')].map(b=>b.textContent).join('')")=='')
        for pg,i in [(A,4),(B,0),(A,3),(B,1),(A,5)]:
            await tap(pg,i);await pg.wait_for_timeout(600)
        await A.wait_for_timeout(1500)
        print(' Ende A:',await h2(A),'| B:',await h2(B),'| Brett B:',await B.evaluate("[...document.querySelectorAll('.tc')].map(b=>b.textContent||'.').join('')"))
        await A.locator('#ea').click();await B.locator('#ea').click();await A.wait_for_timeout(3000)
        print(' Revanche A:',await st(A),'| B:',await st(B))
        # Wiedereinstieg: B macht Zug, dann neu laden
        await tap(B,8);await B.wait_for_timeout(800);await B.reload();await B.wait_for_timeout(4000)
        print(' nach Reload B:',await st(B),'| Brett:',await B.evaluate("[...document.querySelectorAll('.tc')].map(b=>b.textContent||'.').join('')"))
        await tap(A,4);await A.wait_for_timeout(1000);print(' A-Zug kommt an:',await B.evaluate("[...document.querySelectorAll('.tc')].map(b=>b.textContent||'.').join('')"))
        # Chat
        await A.evaluate("()=>{document.querySelector('#chatIn').value='Hallo Alex';document.querySelector('#chatForm').requestSubmit()}");await B.wait_for_timeout(800)
        print(' Chat bei B:','Hallo Alex' in (await B.locator('#msgs').text_content()))
        await A.locator('#back').click();await B.wait_for_timeout(1000);print(' B nach Verlassen von A:',await h2(B));await B.locator('#al').click();await B.wait_for_timeout(600)
        # --- Schach (Handy-Ansicht, steilere Kamera) ---
        await ca.close();await cb.close();ca,A=await page(b,'Sebi',errs,True);cb,B=await page(b,'Alex',errs,True)
        await room(A,B,'schach');print('Schach A:',await st(A),'| B:',await st(B))
        await tap(A,52);await tap(A,36);await B.wait_for_timeout(800);await tap(B,12);await tap(B,28);await A.wait_for_timeout(1000)
        print(' Log A:',await A.locator('#clog').text_content(),'| B:',await st(B));await B.screenshot(path='test-results/on_schach_black.png')
        await A.locator('#back').click();await B.wait_for_timeout(1000);print(' B nach Verlassen von A:',await h2(B));await B.locator('#al').click();await B.wait_for_timeout(600)
        # --- Vier ---
        await room(A,B,'vier');await tap(A,3);await B.wait_for_timeout(800);await tap(B,3);await A.wait_for_timeout(1000)
        print('Vier Steine A:',await A.evaluate("document.querySelectorAll('#c4 .c4d').length"),'B:',await B.evaluate("document.querySelectorAll('#c4 .c4d').length"),'|',await st(A))
        await A.locator('#back').click();await B.wait_for_timeout(1000);print(' B nach Verlassen von A:',await h2(B));await B.locator('#al').click();await B.wait_for_timeout(600)
        # --- Mühle ---
        await room(A,B,'muehle');await tap(A,0);await B.wait_for_timeout(800);await tap(B,1);await A.wait_for_timeout(1000)
        print('Mühle Log B:',await B.locator('#mlog').text_content(),'|',await st(A))
        print('FEHLER:',errs[:6])
        await b.close()
asyncio.run(main())
