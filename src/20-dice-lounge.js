
/* ===== Würfel (gemeinsam) ===== */
const PIPS={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function dieHTML(v,cls=''){return `<button class="die ${cls}" aria-label="Würfel ${v||''}">${Array.from({length:9},(_,i)=>`<i style="visibility:${PIPS[v].includes(i)?'visible':'hidden'}"></i>`).join('')}</button>`}
function setPips(el,v){$$('i',el).forEach((p,i)=>p.style.visibility=PIPS[v].includes(i)?'visible':'hidden');el.setAttribute('aria-label','Würfel '+(v||''))}

/* ===== Würfelpoker ===== */
const CATS=[['1','Einser'],['2','Zweier'],['3','Dreier'],['4','Vierer'],['5','Fünfer'],['6','Sechser'],['three','Dreierpasch'],['four','Viererpasch'],['full','Full House'],['small','Kleine Straße'],['large','Große Straße'],['five','Fünf Gleiche'],['chance','Chance']];
function wpScore(c,d){const cnt=[0,0,0,0,0,0,0];d.forEach(v=>cnt[v]++);const sum=d.reduce((a,b)=>a+b,0),mx=Math.max(...cnt);
 const has=s=>s.every(v=>cnt[v]>0);
 if(+c)return cnt[+c]*+c;
 return {three:mx>=3?sum:0,four:mx>=4?sum:0,full:(cnt.includes(3)&&cnt.includes(2))||mx===5?25:0,small:has([1,2,3,4])||has([2,3,4,5])||has([3,4,5,6])?30:0,large:has([1,2,3,4,5])||has([2,3,4,5,6])?40:0,five:mx===5?50:0,chance:sum}[c]}
const WBASE={1:2,2:5,3:8,4:11,5:14,6:17,three:15,four:9,full:16,small:20,large:14,five:10,chance:22};
function wpVal(c,d){const s=wpScore(c,d);let v=s-WBASE[c];if(+c&&s>=3*+c)v+=6;if(c==='chance'&&s<20)v-=6;return v}
function wpUpper(sc){return CATS.slice(0,6).reduce((a,[k])=>a+(sc[k]||0),0)}
function wpTotal(sc){const u=wpUpper(sc);return u+(u>=63?35:0)+CATS.slice(6).reduce((a,[k])=>a+(sc[k]||0),0)}

/* 3D-Würfel: Die Augenzahl ergibt sich allein aus der Endlage des Würfels.
   Sie wird beim Wurf festgelegt und danach nie mehr geändert. */
const FACE_ROT={1:[0,0],2:[-90,0],3:[0,-90],4:[0,90],5:[90,0],6:[0,180]};
const FACE_POS={1:'translateZ(var(--h))',6:'rotateY(180deg) translateZ(var(--h))',3:'rotateY(90deg) translateZ(var(--h))',4:'rotateY(-90deg) translateZ(var(--h))',2:'rotateX(90deg) translateZ(var(--h))',5:'rotateX(-90deg) translateZ(var(--h))'};
// Endlage: Würfel liegt flach, Oberseite zeigt zum Betrachter (Draufsicht wie am echten Tisch)
const cubeT=(yaw,ox,oy)=>`rotateX(14deg) rotateY(-12deg) rotateZ(${yaw}deg) rotateX(${ox}deg) rotateY(${oy}deg)`;
const pipsHTML=v=>Array.from({length:9},(_,i)=>`<i style="visibility:${PIPS[v].includes(i)?'visible':'hidden'}"></i>`).join('');
const PROPS={
 coffee:`<svg viewBox="0 0 200 200"><defs><radialGradient id="cs" cx=".45" cy=".4"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#d8cdb6"/></radialGradient><radialGradient id="cf" cx=".4" cy=".35"><stop offset="0" stop-color="#8a5a35"/><stop offset=".55" stop-color="#4a2a14"/><stop offset="1" stop-color="#2a170a"/></radialGradient></defs><circle cx="100" cy="100" r="92" fill="url(#cs)"/><circle cx="100" cy="100" r="80" fill="none" stroke="#c9bb9c" stroke-width="2"/><rect x="150" y="88" width="42" height="24" rx="12" fill="#efe7d6" stroke="#cdbf9f" stroke-width="2"/><circle cx="100" cy="100" r="58" fill="#f7f2e6" stroke="#cdbf9f" stroke-width="2"/><circle cx="100" cy="100" r="47" fill="url(#cf)"/><ellipse cx="88" cy="86" rx="16" ry="9" fill="#c9965f" opacity=".45"/></svg>`,
 pen:`<svg viewBox="0 0 40 420"><defs><linearGradient id="pb" x1="0" x2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".35" stop-color="#111"/><stop offset=".7" stop-color="#000"/><stop offset="1" stop-color="#2a2a2a"/></linearGradient><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stop-color="#a7843c"/><stop offset=".4" stop-color="#f4dc93"/><stop offset="1" stop-color="#8a6a2a"/></linearGradient></defs><path d="M20 410l-9-40h18z" fill="url(#pg)"/><rect x="9" y="150" width="22" height="222" rx="9" fill="url(#pb)"/><rect x="8" y="10" width="24" height="150" rx="11" fill="url(#pb)"/><rect x="8" y="150" width="24" height="10" fill="url(#pg)"/><rect x="8" y="128" width="24" height="5" fill="url(#pg)"/><rect x="27" y="22" width="6" height="96" rx="3" fill="url(#pg)"/><circle cx="20" cy="12" r="7" fill="url(#pg)"/></svg>`,
 pretzel:`<svg viewBox="0 0 260 260"><defs><radialGradient id="bw" cx=".45" cy=".4"><stop offset="0" stop-color="#b98450"/><stop offset=".8" stop-color="#7a4a26"/><stop offset="1" stop-color="#5a341a"/></radialGradient><radialGradient id="bi" cx=".5" cy=".45"><stop offset="0" stop-color="#9a6436"/><stop offset="1" stop-color="#5e371b"/></radialGradient></defs><circle cx="130" cy="130" r="122" fill="url(#bw)"/><circle cx="130" cy="130" r="104" fill="url(#bi)"/>${[[95,105,-20],[160,100,25],[120,165,5],[175,165,-40]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-30 12C-46-24-6-34 0-4C6-34 46-24 30 12C20 34-20 34-30 12Z M-18 22 L18 -6 M18 22 L-18 -6" fill="none" stroke="#7a3a12" stroke-width="13" stroke-linecap="round"/><path d="M-30 12C-46-24-6-34 0-4C6-34 46-24 30 12C20 34-20 34-30 12Z" fill="none" stroke="#b8642a" stroke-width="7" stroke-linecap="round"/>${[[-26,-6],[20,-14],[2,24],[-8,-20],[28,4]].map(([a,b])=>`<rect x="${a}" y="${b}" width="3" height="3" fill="#fff" opacity=".9"/>`).join('')}</g>`).join('')}</svg>`,
 cup:`<svg viewBox="0 0 230 170"><defs><linearGradient id="lt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5432"/><stop offset=".35" stop-color="#b8784a"/><stop offset=".6" stop-color="#7a4426"/><stop offset="1" stop-color="#4a2814"/></linearGradient><radialGradient id="mo" cx=".5" cy=".5"><stop offset="0" stop-color="#1a0d05"/><stop offset=".8" stop-color="#3a2010"/><stop offset="1" stop-color="#5a341a"/></radialGradient></defs><g transform="rotate(-28 115 85)"><path d="M48 30 H200 A18 55 0 0 1 200 140 H48 Z" fill="url(#lt)"/><ellipse cx="200" cy="85" rx="18" ry="55" fill="#5a3218"/><path d="M60 34 V136" stroke="#e8c79a" stroke-width="2.5" stroke-dasharray="6 6" opacity=".7"/><path d="M188 36 V134" stroke="#e8c79a" stroke-width="2" stroke-dasharray="5 6" opacity=".5"/><ellipse cx="48" cy="85" rx="24" ry="57" fill="#a06a40"/><ellipse cx="48" cy="85" rx="18" ry="49" fill="url(#mo)"/></g></svg>`,
 dice2:`<svg viewBox="0 0 64 46"><g fill="#fffdf6" stroke="#2b2b4a" stroke-width="2"><rect x="4" y="12" width="26" height="26" rx="6" transform="rotate(-12 17 25)"/><rect x="32" y="6" width="26" height="26" rx="6" transform="rotate(10 45 19)"/></g><g fill="#2b2b4a"><circle cx="12" cy="20" r="2.2"/><circle cx="18" cy="26" r="2.2"/><circle cx="23" cy="31" r="2.2"/><circle cx="40" cy="13" r="2.2"/><circle cx="50" cy="15" r="2.2"/><circle cx="38" cy="23" r="2.2"/><circle cx="48" cy="25" r="2.2"/></g></svg>`};

GAMEFN.wuerfel=(root,{diff,bots},api)=>{
 const P=[{...me,sc:{}},...bots.map(b=>({...b,bot:true,sc:{}}))];
 let cur=0,round=1,rolls=0,busy=false;
 const D=Array.from({length:5},()=>({v:0,held:false,x:50,y:50,yaw:0,ox:0,oy:0}));
 const HX=10,HY=i=>20+i*15.5,CUP=[86,6];
 root.innerHTML=`<div class="dl">
  <div class="clipb"><div class="sheet"><h3>Dice Lounge ${PROPS.dice2}</h3><table id="wt"></table><div class="foot">Mögliche Punkte sind grün. Tippe eine Zeile an, um einzutragen.</div></div></div>
  <div><div class="dltop"><div class="status" id="ws"><i></i><span></span></div><div class="rtag">Runde<b id="rnd">1 / 13</b></div></div>
   <div class="players" id="wpl" style="justify-content:center;margin-bottom:14px"></div>
   <div style="position:relative"><div class="tray3d" id="tray"><div class="hz"><b>GEHALTEN</b></div><div class="hint" id="thint"></div></div>
    <div id="cup" class="px" data-d="1.6"><img src="assets/becher.webp" alt=""></div></div>
   <div class="dlrow" id="pv"></div>
   <div class="dlctl"><button class="btn big" id="roll"></button><button class="btn ghost" id="rel">✕ Würfel freigeben</button></div>
   <div class="dlhint" id="hint"></div></div></div>
  <div id="lamp" class="px" data-d="-.6"><img src="assets/lampe.webp" alt=""></div><div id="snacks" class="px" data-d="1.2"><img src="assets/snacks.webp" alt=""></div>`;
 // Parallax: Requisiten bewegen sich leicht mit der Maus, damit Tiefe entsteht
 const px=$$('.px',root);const onMove=e=>{const x=(e.clientX/innerWidth-.5),y=(e.clientY/innerHeight-.5);px.forEach(el=>{const d=+el.dataset.d;el.style.translate=`${x*d*14}px ${y*d*10}px`})};
 addEventListener('mousemove',onMove,{passive:true});const mo=new MutationObserver(()=>{if(!root.isConnected){removeEventListener('mousemove',onMove);mo.disconnect()}});mo.observe(document.body,{childList:true});
 const tray=$('#tray',root);
 const els=D.map((d,i)=>{const b=document.createElement('button');b.className='d3';b.setAttribute('aria-label','Würfel');b.style.display='none';
  b.innerHTML=`<span class="sh"></span><span class="hp"><span class="cube">${[1,2,3,4,5,6].map(v=>`<span class="f" style="transform:${FACE_POS[v]}">${pipsHTML(v)}</span>`).join('')}</span></span>`;
  b.onclick=()=>{if(!busy&&!P[cur].bot&&rolls)toggleHold(i)};tray.append(b);return b});
 const setH=()=>els.forEach(e=>e.style.setProperty('--h',e.offsetWidth/2+'px'));
 const ro=new ResizeObserver(setH);ro.observe(tray);
 function place(i,anim){const d=D[i],e=els[i];e.classList.toggle('held',d.held);
  e.style.transition=anim?'left .45s cubic-bezier(.3,.8,.3,1),top .45s cubic-bezier(.3,.8,.3,1)':'none';
  e.style.left=(d.held?HX:d.x)+'%';e.style.top=(d.held?HY(i):d.y)+'%';e.style.display=d.v?'':'none'}
 function spots(n){const pts=[],W=tray.offsetWidth||700,a=(tray.offsetHeight||410)/W,md=(els[0]?.offsetWidth||60)/W*100*1.75,taken=D.filter(d=>!d.held&&d.v&&n===1).map(d=>({x:d.x,y:d.y}));let guard=0;
  while(pts.length<n&&guard++<4000){const x=28+Math.random()*58,y=16+Math.random()*62;if(x>70&&y<36)continue;
  if([...pts,...taken].every(p=>Math.hypot(p.x-x,(p.y-y)*a)>md))pts.push({x,y})}while(pts.length<n)pts.push({x:30+pts.length*12,y:50});return pts}
 function toggleHold(i){const d=D[i];d.held=!d.held;if(!d.held){const s=spots(1)[0];d.x=s.x;d.y=s.y}place(i,true);drawPV();drawSheet()}
 let rolling=false;
 async function roll(){busy=true;rolling=true;rolls++;draw();const free=D.map((d,i)=>i).filter(i=>!D[i].held);const sp=spots(free.length);
  const cupEl=$('#cup',root);cupEl.classList.remove('shake');cupEl.offsetWidth;cupEl.classList.add('shake');
  free.forEach((i,k)=>{const d=D[i],e=els[i],cube=$('.cube',e),hp=$('.hp',e);
   d.v=1+rnd(6);const [ox,oy]=FACE_ROT[d.v];d.ox=ox;d.oy=oy;d.yaw=rnd(70)-35;d.x=sp[k].x;d.y=sp[k].y;
   const sx=(Math.random()<.5?-1:1)*360*(2+rnd(2)),sy=(Math.random()<.5?-1:1)*360*(1+rnd(2));
   e.style.display='';e.style.transition='none';e.style.left=CUP[0]+'%';e.style.top=CUP[1]+'%';
   cube.style.transition='none';cube.style.transform=`rotateX(22deg) rotateY(-18deg) ${cubeT(d.yaw+rnd(240)-120,ox+sx,oy+sy)}`;hp.classList.remove('hop')});
  setH();tray.offsetWidth;
  free.forEach((i,k)=>{const d=D[i],e=els[i],cube=$('.cube',e),hp=$('.hp',e),T=1.25+Math.random()*.25,dl=k*.07;
   e.style.transition=`left ${T}s cubic-bezier(.15,.82,.28,1) ${dl}s,top ${T}s cubic-bezier(.22,.9,.32,1) ${dl}s`;e.style.left=d.x+'%';e.style.top=d.y+'%';
   cube.style.transition=`transform ${T+.15}s cubic-bezier(.12,.7,.2,1) ${dl}s`;cube.style.transform=cubeT(d.yaw,d.ox,d.oy);
   hp.style.setProperty('--t',T+'s');hp.style.animationDelay=dl+'s';hp.classList.add('hop')});
  drawPV();await sleep(1900);rolling=false;busy=false;draw()}
 function resetTurn(){rolls=0;D.forEach((d,i)=>{d.v=0;d.held=false;place(i)});drawPV()}
 function drawPV(){$('#pv',root).innerHTML=D.map((d,i)=>{const show=d.v&&(d.held||!rolling);return `<button class="pv ${show?'':'blank'} ${d.held?'held':''}" data-i="${i}" aria-label="Würfel ${show?d.v:'leer'}">${show?Array.from({length:9},(_,k)=>`<i style="visibility:${PIPS[d.v].includes(k)?'visible':'hidden'}"></i>`).join(''):''}</button>`}).join('');
  $$('.pv',root).forEach(b=>b.onclick=()=>{if(!busy&&!P[cur].bot&&rolls&&D[+b.dataset.i].v)toggleHold(+b.dataset.i)})}
 function drawSheet(){const p=P[cur],can=!p.bot&&rolls>0&&!busy;const dv=D.map(d=>d.v);
  const row=(k,n)=>`<tr class="${P[0].sc[k]!=null?'done':''}"><td>${n}</td>${P.map((q,j)=>{const v=q.sc[k];if(v!=null)return `<td class="filled ${v===0?'zero':''}">${v}</td>`;if(j===cur&&can){const s=wpScore(k,dv);return `<td class="opt ${s?'':'zero'}" data-k="${k}">${s}</td>`}return '<td></td>'}).join('')}</tr>`;
  $('#wt',root).innerHTML=`<tr><th>Kategorie</th>${P.map(q=>`<th>${esc(q.name)}</th>`).join('')}</tr>${CATS.slice(0,6).map(([k,n])=>row(k,n)).join('')}
  <tr class="sum"><td>Zwischensumme</td>${P.map(q=>`<td>${wpUpper(q.sc)}</td>`).join('')}</tr><tr class="sum"><td>Bonus (ab 63)</td>${P.map(q=>`<td>${wpUpper(q.sc)>=63?35:'–'}</td>`).join('')}</tr>
  ${CATS.slice(6).map(([k,n])=>row(k,n)).join('')}<tr class="sum"><td>Gesamtsumme</td>${P.map(q=>`<td>${wpTotal(q.sc)}</td>`).join('')}</tr>`;
  $$('td.opt',root).forEach(td=>td.onclick=()=>choose(td.dataset.k))}
 function draw(){const p=P[cur];$('#ws span',root).textContent=p.bot?`${p.name} ist am Zug…`:'Du bist am Zug!';$('#rnd',root).textContent=`${Math.min(round,13)} / 13`;
  $('#wpl',root).innerHTML=P.map((q,j)=>`<span class="pl ${j===cur?'cur':''}">${av(q)}${esc(q.name)} <small>${wpTotal(q.sc)}</small></span>`).join('');
  const rb=$('#roll',root);rb.disabled=p.bot||busy||rolls>=3;rb.innerHTML=`<svg viewBox="0 0 24 24" width="22" height="22"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="#fff" stroke-width="2"/><circle cx="8" cy="8" r="1.6" fill="#fff"/><circle cx="12" cy="12" r="1.6" fill="#fff"/><circle cx="16" cy="16" r="1.6" fill="#fff"/></svg>${busy&&!p.bot?'Würfelt …':'Würfeln'} <small>${rolls} / 3 Würfe</small>`;
  $('#rel',root).disabled=p.bot||busy||!D.some(d=>d.held);
  $('#thint',root).textContent=!p.bot&&rolls===0&&!busy?'Klicke auf „Würfeln“, um zu beginnen.':'';
  $('#hint',root).textContent=p.bot?'':rolls===0?'Bis zu drei Würfe pro Runde. Danach ein freies Feld auf dem Block wählen.':rolls<3?'Würfel antippen, um sie zu halten – oder ein Feld auf dem Block wählen.':'Wähle jetzt ein Feld auf dem Block.';
  drawPV();drawSheet()}
 async function choose(k){const p=P[cur];const s=wpScore(k,D.map(d=>d.v));p.sc[k]=s;
  if(k==='five'&&s)stamp('Fünf Gleiche!');else if(s>=30&&!p.bot)stamp(s+' Punkte!');
  if(!p.bot&&s>=30)say(pick(bots),'good',.6);
  draw();await sleep(p.bot?1000:350);if(!api.alive())return;next()}
 function next(){resetTurn();cur=(cur+1)%P.length;if(cur===0)round++;
  if(round>13){const t=P.map(q=>wpTotal(q.sc)),best=Math.max(...t);draw();const w=P[t.indexOf(best)];api.end(t[0]===best,`Endstand: ${P.map((q,j)=>`${esc(q.name)} ${t[j]}`).join(' · ')}. ${t[0]===best?'Du hast die meisten Punkte!':esc(w.name)+' gewinnt.'}`);return}
  draw();if(P[cur].bot)botTurn()}
 function keepMask(d,left,sc){const open=CATS.map(c=>c[0]).filter(k=>sc[k]==null);const cnt=[0,0,0,0,0,0,0];d.forEach(v=>cnt[v]++);
  const heur=()=>{if(open.includes('large')&&wpScore('large',d))return 31;if(open.includes('full')&&wpScore('full',d)&&!(cnt.includes(5)&&open.includes('five')))return 31;
   if((open.includes('small')||open.includes('large'))&&wpScore('small',d)&&Math.max(...cnt)<3){const run=[[1,2,3,4],[2,3,4,5],[3,4,5,6]].reverse().find(r=>r.every(v=>cnt[v]));let m=0;const used=new Set();d.forEach((v,i)=>{if(run.includes(v)&&!used.has(v)){used.add(v);m|=1<<i}});return m}
   let best=6;for(let v=6;v>=1;v--)if(cnt[v]>cnt[best])best=v;let m=0;d.forEach((v,i)=>{if(v===best)m|=1<<i});return m};
  if(diff==='easy')return Math.random()<.5?heur():rnd(32);
  if(diff==='medium')return heur();
  let bm=0,bv=-1e9;for(let m=0;m<32;m++){let tot=0;const N=70;for(let n=0;n<N;n++){const dd=d.slice();for(let r=0;r<left;r++)for(let i=0;i<5;i++)if(!(m>>i&1))dd[i]=1+rnd(6);let b=-1e9;for(const k of open)b=Math.max(b,wpVal(k,dd));tot+=b}if(tot/N>bv){bv=tot/N;bm=m}}return bm}
 function pickCat(d,sc){const open=CATS.map(c=>c[0]).filter(k=>sc[k]==null);
  if(diff==='easy'){const pos=open.filter(k=>wpScore(k,d)>0).sort((a,b)=>wpScore(b,d)-wpScore(a,d)).slice(0,3);return pos.length?pick(pos):pick(open)}
  const f=diff==='hard'?k=>wpVal(k,d):k=>wpScore(k,d)-WBASE[k]*.5;return open.reduce((a,b)=>f(b)>f(a)?b:a)}
 async function botTurn(){const p=P[cur];await sleep(800);
  for(let r=0;r<3;r++){if(!api.alive())return;await roll();if(!api.alive())return;await sleep(450);
   if(r<2){const m=keepMask(D.map(d=>d.v),2-r,p.sc);if(m===31&&diff!=='easy')break;
    for(let i=0;i<5;i++){const want=!!(m>>i&1);if(want!==D[i].held){toggleHold(i);await sleep(220)}}draw();await sleep(500)}}
  if(!api.alive())return;const k=pickCat(D.map(d=>d.v),p.sc);addMsg(null,`${p.name} trägt ${CATS.find(c=>c[0]===k)[1]} ein: ${wpScore(k,D.map(d=>d.v))}`,1);await choose(k)}
 $('#roll',root).onclick=()=>{if(!busy&&rolls<3&&!P[cur].bot)roll()};
 $('#rel',root).onclick=()=>{if(busy||P[cur].bot)return;D.forEach((d,i)=>{if(d.held)toggleHold(i)})};
 resetTurn();draw();
};
