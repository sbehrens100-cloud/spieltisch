# Handy-Test: jedes antippbare 3D-Objekt muss sichtbar, frei (nicht unter Panels) und per Strahl erreichbar sein. Aufruf: python3 tests/mobile_board_coverage.py  (Server auf :8765)
import asyncio,json,sys
from playwright.async_api import async_playwright
GAMES=sys.argv[1].split(',') if len(sys.argv)>1 else ['ludo','maumau','schach','muehle','vier','memory','ttt']
SIZES=[tuple(map(int,s.split('x'))) for s in sys.argv[2].split(',')] if len(sys.argv)>2 else [(390,844),(360,740),(844,390)]
JS='''()=>{const S=window.__scenes&&window.__scenes[window.__scenes.length-1];if(!S)return {err:'noscene'};const T=THREE;const c=S.el;const r=c.getBoundingClientRect();const out={total:0,offscreen:0,covered:0,ok:0,coveredBy:{}};const seen=new Set();
 const objs=[];S.pick.forEach(p=>p.traverse(o=>{let q=o;while(q&&q.userData.pick==null)q=q.parent;if(q&&!seen.has(q)&&(o.isMesh)){seen.add(q);objs.push(q)}}));
 objs.forEach(o=>{if(!o.visible&&!o.parent)return;const b=new T.Box3().setFromObject(o);if(b.isEmpty())return;const ctr=b.getCenter(new T.Vector3());ctr.y=b.min.y+(b.max.y-b.min.y)*.7;const v=ctr.clone().project(S.cam);out.total++;const x=r.left+(v.x+1)/2*r.width,y=r.top+(1-v.y)/2*r.height;if(x<2||y<2||x>innerWidth-2||y>innerHeight-2||v.z>1){out.offscreen++;return}const e=document.elementFromPoint(x,y);if(e===c){const T2=THREE;const ray=new T2.Raycaster();ray.setFromCamera(new T2.Vector2(v.x,v.y),S.cam);const h=ray.intersectObjects(S.pick,true)[0];let q=h&&h.object;while(q&&q.userData.pick==null)q=q.parent;if(q===o||(q&&JSON.stringify(q.userData.pick)===JSON.stringify(o.userData.pick)))out.ok++;else{out.occl=(out.occl||0)+1;out.occlEx=(out.occlEx||[]).concat([JSON.stringify(o.userData.pick)+'->'+JSON.stringify(q&&q.userData.pick)]).slice(0,4)}}else{out.covered++;const k=(e&&(e.id||String(e.className).split(' ')[0]||e.tagName))||'null';out.coveredBy[k]=(out.coveredBy[k]||0)+1}});return out}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for W,H in SIZES:
            ctx=await b.new_context(viewport={'width':W,'height':H},is_mobile=True,has_touch=True)
            for g in GAMES:
                pg=await ctx.new_page()
                await pg.goto('http://localhost:8765/index.html?g='+g+'#lobby');await pg.wait_for_timeout(900)
                await pg.locator(f'.tile[data-g="{g}"]').tap();await pg.locator('#sd button[data-v="easy"]').tap();await pg.locator('#sg').tap();await pg.wait_for_timeout(4000)
                res=await pg.evaluate(JS)
                print(f'{W}x{H}',g,json.dumps(res))
                await pg.screenshot(path=f'test-results/{g}_{W}x{H}.png')
                await pg.close()
            await ctx.close()
        await b.close()
asyncio.run(main())
