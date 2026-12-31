
/* ===== Schach ===== */
const CV={p:100,n:320,b:330,r:500,q:900,k:0};
const GL={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
const isW=p=>p&&p===p.toUpperCase();
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],DI=[[-1,-1],[-1,1],[1,-1],[1,1]],OR=[[-1,0],[1,0],[0,-1],[0,1]];
function chInit(){const b=Array(64).fill(null);'rnbqkbnr'.split('').forEach((p,i)=>{b[i]=p;b[56+i]=p.toUpperCase();b[8+i]='p';b[48+i]='P'});return {b,w:true,cr:{K:1,Q:1,k:1,q:1},ep:-1,hm:0}}
function attacked(b,sq,byW){const r=sq>>3,c=sq&7;const at=(rr,cc)=>rr>=0&&rr<8&&cc>=0&&cc<8?b[rr*8+cc]:undefined;
 const pd=byW?1:-1;for(const dc of[-1,1]){const p=at(r+pd,c+dc);if(p===(byW?'P':'p'))return true}
 for(const[dr,dc]of KN){const p=at(r+dr,c+dc);if(p===(byW?'N':'n'))return true}
 for(const[dr,dc]of KG){const p=at(r+dr,c+dc);if(p===(byW?'K':'k'))return true}
 for(const[ds,set]of[[DI,'bq'],[OR,'rq']])for(const[dr,dc]of ds){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const p=b[rr*8+cc];if(p){if(isW(p)===byW&&set.includes(p.toLowerCase()))return true;break}rr+=dr;cc+=dc}}
 return false}
function chGen(s,capsOnly){const {b,w}=s,M=[];
 for(let f=0;f<64;f++){const p=b[f];if(!p||isW(p)!==w)continue;const t=p.toLowerCase(),r=f>>3,c=f&7;
  const add=(to,x={})=>{const cap=b[to];if(capsOnly&&!cap&&!x.ep&&!x.pr)return;M.push({f,t:to,c:cap||(x.ep?(w?'p':'P'):null),...x})};
  if(t==='p'){const d=w?-1:1,r2=r+d,last=w?0:7;
   if(r2>=0&&r2<8){if(!b[r2*8+c]){if(r2===last)['q','r','b','n'].forEach(pr=>add(r2*8+c,{pr}));else{add(r2*8+c);const r3=r+2*d;if((w?r===6:r===1)&&!b[r3*8+c])add(r3*8+c,{dbl:1})}}
    for(const dc of[-1,1]){const cc=c+dc;if(cc<0||cc>7)continue;const to=r2*8+cc,q=b[to];if(q&&isW(q)!==w){if(r2===last)['q','r','b','n'].forEach(pr=>add(to,{pr}));else add(to)}else if(to===s.ep)add(to,{ep:1})}}}
  else if(t==='n'||t==='k'){for(const[dr,dc]of t==='n'?KN:KG){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const q=b[rr*8+cc];if(!q||isW(q)!==w)add(rr*8+cc)}
   if(t==='k'&&!capsOnly){const R=w?'K':'k',Q=w?'Q':'q',base=w?60:4;if(f===base&&!attacked(b,f,!w)){
    if(s.cr[R]&&!b[f+1]&&!b[f+2]&&b[f+3]===(w?'R':'r')&&!attacked(b,f+1,!w)&&!attacked(b,f+2,!w))add(f+2,{cs:1});
    if(s.cr[Q]&&!b[f-1]&&!b[f-2]&&!b[f-3]&&b[f-4]===(w?'R':'r')&&!attacked(b,f-1,!w)&&!attacked(b,f-2,!w))add(f-2,{cs:-1})}}}
  else{const ds=t==='b'?DI:t==='r'?OR:[...DI,...OR];for(const[dr,dc]of ds){let rr=r+dr,cc=c+dc;while(rr>=0&&rr<8&&cc>=0&&cc<8){const q=b[rr*8+cc];if(q){if(isW(q)!==w)add(rr*8+cc);break}add(rr*8+cc);rr+=dr;cc+=dc}}}}
 return M}
function chMake(s,m){const b=s.b.slice(),p=b[m.f],w=s.w;b[m.t]=m.pr?(w?m.pr.toUpperCase():m.pr):p;b[m.f]=null;
 if(m.ep)b[m.t+(w?8:-8)]=null;if(m.cs){if(m.cs>0){b[m.t-1]=b[m.t+1];b[m.t+1]=null}else{b[m.t+1]=b[m.t-2];b[m.t-2]=null}}
 const cr={...s.cr};if(p==='K'){cr.K=cr.Q=0}if(p==='k'){cr.k=cr.q=0}
 [[63,'K'],[56,'Q'],[7,'k'],[0,'q']].forEach(([sq,k])=>{if(m.f===sq||m.t===sq)cr[k]=0});
 return {b,w:!w,cr,ep:m.dbl?(m.f+m.t)/2:-1,hm:(p.toLowerCase()==='p'||m.c)?0:s.hm+1}}
const kingSq=(b,w)=>b.indexOf(w?'K':'k');
function chLegal(s,capsOnly){return chGen(s,capsOnly).filter(m=>{const n=chMake(s,m);return !attacked(n.b,kingSq(n.b,s.w),!s.w)})}
const inCheck=s=>attacked(s.b,kingSq(s.b,s.w),!s.w);
function chEval(s){let v=0,mat=0;for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const t=p.toLowerCase(),W=isW(p),r=i>>3,c=i&7,rr=W?r:7-r;mat+=CV[t];
  let x=CV[t];const cen=3.5-Math.max(Math.abs(c-3.5),Math.abs(r-3.5));
  if(t==='p')x+=(6-rr)*6+(c>1&&c<6?(6-rr)*3:0);else if(t==='n')x+=cen*10;else if(t==='b')x+=cen*5;else if(t==='q')x+=cen*2;else if(t==='r')x+=(rr===1?15:0);else if(t==='k')x+=(rr===7?15:0)-(cen*4);
  v+=W?x:-x}return s.w?v:-v}
function chSearch(s,depth,qd){let nodes=0;
 const order=ms=>ms.sort((a,b)=>((b.c?CV[b.c.toLowerCase()]*10-CV[s.b[b.f].toLowerCase()]:0)+(b.pr?800:0))-((a.c?CV[a.c.toLowerCase()]*10-CV[s.b[a.f].toLowerCase()]:0)+(a.pr?800:0)));
 function q(st,a,b,d){nodes++;const sp=chEval(st);if(sp>=b||d<=0)return sp;if(sp>a)a=sp;
  const ms=chLegal(st,true);ms.sort((x,y)=>(y.c?CV[y.c.toLowerCase()]:0)-(x.c?CV[x.c.toLowerCase()]:0));for(const m of ms){const v=-q(chMake(st,m),-b,-a,d-1);if(v>=b)return v;if(v>a)a=v}return a}
 function nm(st,d,a,b,ply){const ms=chLegal(st);if(!ms.length)return inCheck(st)?-100000+ply:0;if(st.hm>=100)return 0;
  if(d===0)return qd?q(st,a,b,qd):chEval(st);
  ms.sort((x,y)=>(y.c?CV[y.c.toLowerCase()]*10:0)+(y.pr?800:0)-((x.c?CV[x.c.toLowerCase()]*10:0)+(x.pr?800:0)));
  let best=-1e9;for(const m of ms){const v=-nm(chMake(st,m),d-1,-b,-a,ply+1);if(v>best)best=v;if(v>a)a=v;if(a>=b)break}return best}
 const ms=chLegal(s);order(ms);const res=[];let a=-1e9;
 for(const m of ms){const v=-nm(chMake(s,m),depth-1,-1e9,1e9,1);res.push([m,v])}
 return res.sort((x,y)=>y[1]-x[1])}
GAMEFN.schach=(root,{diff,bots,p1=p1},api)=>{
 const bot=bots[0];let s=chInit(),hist=[],sel=-1,last=null,busy=false,over=false,capW=[],capB=[];
 const ON=api.online,mineW=w=>!ON||ON.seat===(w?0:1);
 const hot=!!bot.human,myTurn=()=>(s.w||hot)&&mineW(s.w),sideName=w=>w?p1.name:bot.name;
 const zugS=w=>ON?(mineW(w)?'Du bist am Zug':`${sideName(w)} ist am Zug`):amZug(sideName(w)); // 2 Spieler: Schwarz ist auch menschlich
 root.innerHTML=`<div class="ch-wrap"><div><div class="c3d" id="c3d"></div><div class="cboard" id="cb"></div></div><aside class="panel side"><div class="status" id="cs"><i></i><span></span></div>
  <div class="players" style="flex-direction:column"><span class="pl">${av(bot)}${esc(bot.name)} <small>Schwarz</small></span><div class="caps" id="capB"></div><span class="pl">${av(p1)}${esc(p1.name)} <small>Weiß</small></span><div class="caps" id="capW"></div></div>
  <button class="btn ghost" id="undo">Zug zurück</button><div class="log" id="clog"></div></aside></div>`;
 const glyph=p=>chessSVG(p);
 let c3d=null;if(webglOK()){try{c3d=Chess3D($('#c3d',root),i=>click(i),{black:!!(ON&&ON.seat===1)});$('#cb',root).classList.add('hidden')}catch(e){console.warn('3D aus',e);c3d=null;$('#c3d',root).remove()}}
 const mo=new MutationObserver(()=>{if(!root.isConnected){c3d&&c3d.destroy();mo.disconnect()}});mo.observe(document.body,{childList:true,subtree:false});
 const files='abcdefgh';const nameSq=i=>files[i&7]+(8-(i>>3));
 function render(){const L=sel>=0?chLegal(s).filter(m=>m.f===sel):[];const chk=inCheck(s)?kingSq(s.b,s.w):-1;
  $('#cb',root).innerHTML=s.b.map((p,i)=>{const r=i>>3,c=i&7,tg=L.find(m=>m.t===i);return `<button class="sq ${(r+c)%2?'d':'l'} ${i===sel?'sel':''} ${last&&(i===last.f||i===last.t)?'last':''} ${i===chk?'chk':''}" data-i="${i}" aria-label="${nameSq(i)}">${p?glyph(p):''}${tg?(p||tg.ep?'<span class="ring"></span>':'<span class="dot"></span>'):''}${c===0?`<span class="co" style="top:1px;bottom:auto">${8-r}</span>`:''}${r===7?`<span class="co" style="left:auto;right:3px">${files[c]}</span>`:''}</button>`}).join('');
  $$('.sq',root).forEach(b=>b.onclick=()=>click(+b.dataset.i));
  if(c3d)c3d.update(s.b,sel,last,chk,L.map(m=>({t:m.t,cap:!!(s.b[m.t]||m.ep)})));
  $('#cs span',root).textContent=over?'Partie beendet':hot?`${inCheck(s)?'Schach! ':''}${zugS(s.w)} (${s.w?'Weiß':'Schwarz'})`:s.w?(inCheck(s)?'Schach! Du bist am Zug':'Du bist am Zug!'):`${bot.name} denkt nach…`;
  $('#capW',root).innerHTML=capW.map(glyph).join('');$('#capB',root).innerHTML=capB.map(glyph).join('');$('#undo',root).disabled=!!ON||busy||hist.length<(hot?1:2)||over}
 function log(t){const d=document.createElement('div');d.textContent=t;$('#clog',root).prepend(d)}
 function san(m,st){const p=st.b[m.f].toLowerCase();return m.cs?(m.cs>0?'O-O':'O-O-O'):(p==='p'?'':p.toUpperCase().replace('N','S').replace('B','L').replace('R','T').replace('Q','D'))+nameSq(m.f)+(m.c?'x':'-')+nameSq(m.t)+(m.pr?'='+m.pr.toUpperCase().replace('Q','D').replace('R','T').replace('B','L').replace('N','S'):'')}
 function apply(m){hist.push({s,last,capW:capW.slice(),capB:capB.slice()});log((s.w?p1.name:bot.name)+': '+san(m,s));if(m.c){(s.w?capW:capB).push(m.c)}s=chMake(s,m);last=m;sel=-1;
  const ms=chLegal(s);if(!ms.length){over=true;render();if(inCheck(s)){stamp('Schachmatt!');api.end(ON?mineW(!s.w):!s.w,hot?`Schachmatt – ${gewinntW(sideName(!s.w))}.`:!s.w?'Schachmatt – du hast gewonnen!':`${esc(bot.name)} setzt dich schachmatt.`,sideName(!s.w))}else{stamp('Patt');api.end(null,'Patt – keiner kann mehr ziehen.')}return false}
  if(s.hm>=100||s.b.filter(Boolean).length===2){over=true;render();api.end(null,'Remis.');return false}
  if(inCheck(s)){stamp('Schach!');if(!s.w)0;else say(bot,'check',.6)}return true}
 function click(i){if(over||busy||!myTurn())return;const p=s.b[i];
  if(sel>=0){const ms=chLegal(s).filter(m=>m.f===sel&&m.t===i);if(ms.length){if(ms[0].pr){modal(`<h2>Umwandeln in</h2><div class="seg">${['q','r','b','n'].map(x=>`<button data-p="${x}" style="font-size:34px">${GL[x]}&#xFE0E;</button>`).join('')}</div>`,b=>$$('[data-p]',b).forEach(x=>x.onclick=()=>{closeModal();doHuman(ms.find(m=>m.pr===x.dataset.p))}));return}return doHuman(ms[0])}}
  sel=p&&isW(p)===s.w?(sel===i?-1:i):-1;render()}
 function doHuman(m){if(ON)ON.send({f:m.f,t:m.t,pr:m.pr||null});if(apply(m)){render();if(!hot)setTimeout(botMove,250)}}
 function remoteMove(x){if(over)return;const m=chLegal(s).find(y=>y.f===x.f&&y.t===x.t&&(y.pr||null)===(x.pr||null));if(m&&apply(m))render()}
 function botMove(){if(!api.alive()||over)return;busy=true;render();setTimeout(()=>{if(!api.alive())return;
  const depth={easy:1,medium:2,hard:3}[diff],qd={easy:0,medium:2,hard:4}[diff];let res=chSearch(s,depth,qd);let m;
  if(diff==='easy'){m=Math.random()<.3?pick(res)[0]:res.map(([mm,v])=>[mm,v+Math.random()*240]).sort((a,b)=>b[1]-a[1])[0][0]}
  else if(diff==='medium'){m=res.map(([mm,v])=>[mm,v+Math.random()*40]).sort((a,b)=>b[1]-a[1])[0][0]}
  else{const top=res.filter(r=>r[1]>=res[0][1]-8);m=pick(top)[0]}
  busy=false;apply(m);render()},60)}
 $('#undo',root).onclick=()=>{if(ON)return;if(hist.length<(hot?1:2)||busy)return;if(!hot)hist.pop();const h=hist.pop();s=h.s;last=h.last;capW=h.capW;capB=h.capB;sel=-1;over=false;render();log('Zug zurückgenommen')};
 if(ON){ON.on(remoteMove);$('#undo',root).classList.add('hidden')}
 render();
};
