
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

GAMEFN.wuerfel=(root,{diff,bots},api)=>{
 const P=[{...me,sc:{}},...bots.map(b=>({...b,bot:true,sc:{}}))];
 let cur=0,round=1,rolls=0,busy=false;
 const D=Array.from({length:5},()=>({v:0,held:false,x:0,y:0,r:0}));
 root.innerHTML=`<div class="wp"><div class="sheet"><h3>Dice Lounge</h3><table id="wt"></table></div>
  <div class="center"><div class="status" id="ws"><i></i><span></span></div><div class="players" id="wpl"></div>
  <div class="felt tray" id="tray"><svg viewBox="0 0 60 60" style="position:absolute;right:4%;top:6%;width:13%;filter:drop-shadow(0 6px 6px rgba(0,0,0,.5))"><ellipse cx="30" cy="12" rx="24" ry="8" fill="#3b2414"/><path d="M6 12v34c0 6 48 6 48 0V12" fill="#6b4226"/><ellipse cx="30" cy="12" rx="24" ry="8" fill="none" stroke="#a0703f" stroke-width="2"/></svg></div>
  <div class="holds" id="holds">${'<div class="slot"></div>'.repeat(5)}</div>
  <div class="wpctl"><button class="btn" id="roll">Würfeln</button><span class="note" id="hint">Tippe Würfel an, um sie zu halten.</span></div></div></div>`;
 const tray=$('#tray',root),holds=$('#holds',root);
 const els=D.map((d,i)=>{const w=document.createElement('div');w.innerHTML=dieHTML(0);const e=w.firstChild;e.dataset.i=i;e.style.display='none';
  e.onclick=()=>{if(busy||P[cur].bot||!rolls)return;toggleHold(i)};return e});
 function place(i){const d=D[i],e=els[i];if(d.held){e.style.position='static';e.style.transform='rotate(0deg)';e.style.transition='none';holds.children[i].replaceWith?0:0;
   const slot=holds.children[i];slot.innerHTML='';slot.style.border='0';slot.append(e);e.style.display=''}
  else{if(e.parentNode!==tray)tray.append(e);holds.children[i].style.border='';e.style.position='absolute';e.style.left=d.x+'%';e.style.top=d.y+'%';e.style.transform=`rotate(${d.r}deg)`;e.style.display=d.v?'':'none'}}
 function freeSpots(n){const cells=shuffle([...Array(8).keys()]).slice(0,n);return cells.map(c=>({x:6+(c%4)*21+rnd(6),y:14+Math.floor(c/4)*40+rnd(10),r:rnd(50)-25}))}
 function toggleHold(i){const d=D[i];d.held=!d.held;if(!d.held){const s=freeSpots(1)[0];d.x=s.x;d.y=s.y;d.r=s.r}place(i);drawSheet()}
 async function roll(){busy=true;rolls++;const free=D.map((d,i)=>i).filter(i=>!D[i].held);const spots=freeSpots(free.length);
  free.forEach((i,k)=>{const d=D[i],e=els[i];d.v=1+rnd(6);setPips(e,d.v);
   // Start im Becher, dann ausrollen – Augenzahl steht ab hier fest
   e.style.transition='none';if(e.parentNode!==tray)tray.append(e);e.style.position='absolute';e.style.display='';e.style.left='80%';e.style.top='4%';e.style.transform=`rotate(${spots[k].r+540+rnd(360)}deg) scale(.7)`;
   d.x=spots[k].x;d.y=spots[k].y;d.r=spots[k].r});
  tray.offsetWidth;
  free.forEach((i,k)=>{const d=D[i],e=els[i],t=1.05+k*.08;e.style.transition=`left ${t}s cubic-bezier(.15,.85,.3,1),top ${t}s cubic-bezier(.2,.9,.3,1),transform ${t+.15}s cubic-bezier(.1,.75,.25,1)`;e.style.left=d.x+'%';e.style.top=d.y+'%';e.style.transform=`rotate(${d.r}deg)`});
  await sleep(1450);busy=false;draw()}
 function resetTurn(){rolls=0;D.forEach((d,i)=>{d.v=0;d.held=false;const s=holds.children[i];s.innerHTML='';s.style.border='';els[i].style.display='none';tray.append(els[i])})}
 function drawSheet(){const p=P[cur],can=!p.bot&&rolls>0&&!busy;const dv=D.map(d=>d.v);
  const row=(k,n)=>`<tr><td>${n}</td>${P.map((q,j)=>{const v=q.sc[k];if(v!=null)return `<td class="filled ${v===0?'zero':''}">${v}</td>`;if(j===cur&&can){const s=wpScore(k,dv);return `<td class="opt ${s?'':'zero'}" data-k="${k}">${s}</td>`}return '<td></td>'}).join('')}</tr>`;
  $('#wt',root).innerHTML=`<tr><th></th>${P.map(q=>`<th>${esc(q.name)}</th>`).join('')}</tr>${CATS.slice(0,6).map(([k,n])=>row(k,n)).join('')}
  <tr class="sum"><td>Oben</td>${P.map(q=>`<td>${wpUpper(q.sc)}</td>`).join('')}</tr><tr class="sum"><td>Bonus (ab 63)</td>${P.map(q=>`<td>${wpUpper(q.sc)>=63?35:'–'}</td>`).join('')}</tr>
  ${CATS.slice(6).map(([k,n])=>row(k,n)).join('')}<tr class="sum"><td>Gesamt</td>${P.map(q=>`<td>${wpTotal(q.sc)}</td>`).join('')}</tr>`;
  $$('td.opt',root).forEach(td=>td.onclick=()=>choose(td.dataset.k))}
 function draw(){const p=P[cur];$('#ws span',root).textContent=p.bot?`${p.name} ist am Zug…`:rolls?`Wurf ${rolls} von 3`:'Du bist am Zug!';
  $('#wpl',root).innerHTML=P.map((q,j)=>`<span class="pl ${j===cur?'cur':''}">${av(q)}${esc(q.name)} <small>${wpTotal(q.sc)}</small></span>`).join('')+`<span class="pl">Runde ${Math.min(round,13)}/13</span>`;
  const rb=$('#roll',root);rb.disabled=p.bot||busy||rolls>=3;rb.textContent=rolls>=3?'Eintragen!':`Würfeln ${rolls}/3`;
  $('#hint',root).textContent=p.bot?'':rolls===0?'Los geht’s – würfeln!':rolls<3?'Würfel antippen zum Halten, oder auf dem Zettel eintragen.':'Wähle eine Zeile auf dem Zettel.';
  drawSheet()}
 async function choose(k){const p=P[cur];const s=wpScore(k,D.map(d=>d.v));p.sc[k]=s;
  if(k==='five'&&s)stamp('Fünf Gleiche!');else if(s>=30&&!p.bot)stamp(s+' Punkte!');
  if(p.bot&&s>=30)say(P.find(q=>!q.bot)===p?null:pick(P.filter(q=>q.bot&&q!==p)),'good',.5);else if(!p.bot&&s>=30)say(pick(bots),'good',.6);
  draw();await sleep(p.bot?900:300);if(!api.alive())return;next()}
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
 async function botTurn(){const p=P[cur];await sleep(700);
  for(let r=0;r<3;r++){if(!api.alive())return;await roll();if(!api.alive())return;await sleep(500);
   if(r<2){const m=keepMask(D.map(d=>d.v),2-r,p.sc);if(m===31&&diff!=='easy')break;
    D.forEach((d,i)=>{const want=!!(m>>i&1);if(want!==d.held){d.held=want;if(!want){const s=freeSpots(1)[0];d.x=s.x;d.y=s.y;d.r=s.r}place(i)}});draw();await sleep(700)}}
  if(!api.alive())return;const k=pickCat(D.map(d=>d.v),p.sc);addMsg(null,`${p.name} trägt ${CATS.find(c=>c[0]===k)[1]} ein: ${wpScore(k,D.map(d=>d.v))}`,1);await choose(k)}
 $('#roll',root).onclick=()=>{if(!busy&&rolls<3&&!P[cur].bot)roll()};
 resetTurn();draw();
};
