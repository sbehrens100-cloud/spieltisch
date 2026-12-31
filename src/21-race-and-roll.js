
/* ===== Ludo ===== */
const LPATH=[[0,4],[1,4],[2,4],[3,4],[4,4],[4,3],[4,2],[4,1],[4,0],[5,0],[6,0],[6,1],[6,2],[6,3],[6,4],[7,4],[8,4],[9,4],[10,4],[10,5],[10,6],[9,6],[8,6],[7,6],[6,6],[6,7],[6,8],[6,9],[6,10],[5,10],[4,10],[4,9],[4,8],[4,7],[4,6],[3,6],[2,6],[1,6],[0,6],[0,5]];
const LGOAL=[[[1,5],[2,5],[3,5],[4,5]],[[5,1],[5,2],[5,3],[5,4]],[[9,5],[8,5],[7,5],[6,5]],[[5,9],[5,8],[5,7],[5,6]]];
const LHOME=[[[0,0],[1,0],[0,1],[1,1]],[[9,0],[10,0],[9,1],[10,1]],[[9,9],[10,9],[9,10],[10,10]],[[0,9],[1,9],[0,10],[1,10]]];
const LCOL=['#b8352b','#2d5f9e','#3f8a52','#d9a520'];
GAMEFN.ludo=(root,{diff,bots},api)=>{
 const P=[{...me},...bots.map(b=>({...b,bot:!b.human}))].slice(0,4).map((p,i)=>({...p,color:LCOL[i],pcs:[-1,-1,-1,-1]}));
 setChatPlayers(P.slice(1));
 let cur=0,die=0,tries=0,phase='roll',busy=false;
 const pct=([x,y])=>[4+(x+.5)/11*92,4+(y+.5)/11*92];
 root.innerHTML=`<div class="ludo-wrap"><div><div class="c3d" id="l3d"></div><div class="lboard" id="lb"></div></div><aside class="panel side"><div class="status" id="ls"><i></i><span></span></div><div class="players" id="lpl" style="flex-direction:column"></div><button class="btn" id="lroll">Würfeln</button><div class="log" id="llog"></div></aside></div>`;
 const B=$('#lb',root);
 let h='';
 LPATH.forEach((c,i)=>{const [l,t]=pct(c);const st=[0,10,20,30].indexOf(i);h+=`<div class="lcell" style="left:${l}%;top:${t}%;${st>=0?`background:${LCOL[st]};`:''}"></div>`});
 LGOAL.forEach((g,pi)=>g.forEach(c=>{const [l,t]=pct(c);h+=`<div class="lcell" style="left:${l}%;top:${t}%;background:${LCOL[pi]};opacity:.75"></div>`}));
 LHOME.forEach((g,pi)=>{const mx=Math.min(...g.map(c=>c[0])),my=Math.min(...g.map(c=>c[1]));h+=`<div style="position:absolute;left:${4+mx/11*92-.5}%;top:${4+my/11*92-.5}%;width:${2/11*92+1}%;height:${2/11*92+1}%;border-radius:18px;background:${LCOL[pi]};opacity:.22"></div>`;g.forEach(c=>{const [l,t]=pct(c);h+=`<div class="lcell" style="left:${l}%;top:${t}%;background:${LCOL[pi]}"></div>`})});
 B.innerHTML=h+`<div class="ldie" id="ldie">${dieHTML(0)}</div>`;
 const pieceEls=P.map((p,pi)=>p.pcs.map((_,k)=>{const e=document.createElement('button');e.className='lpiece';e.innerHTML=pawnSVG(p.color);e.setAttribute('aria-label',`Figur ${p.name} ${k+1}`);e.onclick=()=>humanPick(pi,k);B.append(e);return e}));
 const absSq=(pi,rel)=>(pi*10+rel)%40;
 function coord(pi,k){const r=P[pi].pcs[k];if(r<0)return LHOME[pi][k];if(r>=40)return LGOAL[pi][r-40];return LPATH[absSq(pi,r)]}
 let l3d=null;if(webglOK()){try{l3d=Ludo3D($('#l3d',root),pk=>{if(pk.die)$('#lroll',root).click();else humanPick(pk.pi,pk.k)});$('#lb',root).classList.add('hidden')}catch(e){console.warn('3D aus',e);l3d=null;$('#l3d',root).remove()}}
 const mo3=new MutationObserver(()=>{if(!root.isConnected){l3d&&l3d.destroy();mo3.disconnect()}});mo3.observe(document.body,{childList:true});
 function sync3d(instant){if(!l3d)return;const can=new Set();if(phase==='pick'&&!P[cur].bot)legal(cur,die).forEach(m=>can.add(cur*4+m.k));l3d.update(P,can,die,cur,instant)}
 function posAll(instant){P.forEach((p,pi)=>p.pcs.forEach((_,k)=>{const [l,t]=pct(coord(pi,k));const e=pieceEls[pi][k];e.style.left=l+'%';e.style.top=t+'%'}));sync3d(instant)}
 function log(t){const d=document.createElement('div');d.textContent=t;$('#llog',root).prepend(d)}
 function legal(pi,d){const p=P[pi],mv=[];const own=r=>p.pcs.includes(r);
  p.pcs.forEach((r,k)=>{if(r<0){if(d===6&&!own(0))mv.push({k,to:0,exit:true})}else if(r<44){const n=r+d;if(n>43||own(n))return;if(n>=40){for(let s=Math.max(r+1,40);s<n;s++)if(own(s))return}mv.push({k,to:n})}});
  const exits=mv.filter(m=>m.exit);if(exits.length)return exits;
  const sk=p.pcs.indexOf(0);if(sk>=0&&p.pcs.some(r=>r<0)){const s=mv.filter(m=>m.k===sk);if(s.length)return s}
  return mv}
 function victimAt(pi,rel){if(rel>=40)return null;const a=absSq(pi,rel);for(let q=0;q<P.length;q++){if(q===pi)continue;const k=P[q].pcs.findIndex(r=>r>=0&&r<40&&absSq(q,r)===a);if(k>=0)return [q,k]}return null}
 function draw(){const p=P[cur],hot=P.some(q=>q.human);$('#ls span',root).textContent=p.bot?`${p.name} ist am Zug…`:hot?(phase==='roll'?`${amZug(p.name)} – würfeln!`:`${p.name}: wähle eine Figur`):phase==='roll'?'Du bist am Zug!':'Wähle eine Figur';
  $('#lpl',root).innerHTML=P.map((q,j)=>`<span class="pl ${j===cur?'cur':''}">${av(q)}${esc(q.name)} <small>${q.pcs.filter(r=>r>=40).length}/4 im Ziel</small></span>`).join('');
  const rb=$('#lroll',root);rb.disabled=p.bot||phase!=='roll'||busy;rb.textContent=tries>0&&!p.bot?`Würfeln (Versuch ${tries+1}/3)`:'Würfeln';
  $('#ldie',root).classList.toggle('can',!p.bot&&phase==='roll'&&!busy)}
 async function rollDie(){busy=true;draw();const e=$('#ldie .die',root);die=1+rnd(6);setPips(e,die);e.classList.remove('roll');e.offsetWidth;e.classList.add('roll');sync3d();await sleep(550);busy=false;return die}
 async function turn(){if(!api.alive())return;const p=P[cur];draw();
  if(p.bot){await sleep(650);await rollDie();if(!api.alive())return;await afterRoll()}}
 async function afterRoll(){const p=P[cur];const mv=legal(cur,die);log(`${p.name} würfelt ${die}`);
  if(!mv.length){const onBoard=p.pcs.some(r=>r>=0&&r<40)||p.pcs.some((r,k)=>r>=40&&legal(cur,6).length);
   if(!p.pcs.some(r=>r>=0&&r<40)&&tries<2&&die!==6){tries++;phase='roll';draw();if(p.bot){await sleep(500);await rollDie();return afterRoll()}return}
   await sleep(600);return endTurn(false)}
  if(p.bot){await sleep(450);return doMove(botPick(mv))}
  phase='pick';mv.forEach(m=>pieceEls[cur][m.k].classList.add('can'));draw();sync3d();
  if(mv.length===1){await sleep(500);if(phase==='pick'&&P[cur]===p)doMove(mv[0])}}
 function humanPick(pi,k){if(pi!==cur||phase!=='pick'||P[cur].bot)return;const m=legal(cur,die).find(m=>m.k===k);if(m)doMove(m)}
 async function doMove(m){phase='move';$$('.lpiece.can',root).forEach(e=>e.classList.remove('can'));draw();sync3d();const p=P[cur];
  if(m.exit){p.pcs[m.k]=0;posAll();await sleep(200)}else{while(p.pcs[m.k]<m.to){p.pcs[m.k]++;posAll();await sleep(170)}}
  const v=victimAt(cur,p.pcs[m.k]);
  if(v){const [q,k]=v;await fxKick(p.color,P[q].color);if(!api.alive())return;P[q].pcs[k]=-1;posAll();log(`${p.name} wirft ${P[q].name} raus!`);
   if(P[q].bot)say(P[q],'kicked',.85);if(p.bot)say(p,'kicks',.6)}
  if(p.pcs.every(r=>r>=40)){draw();api.end(cur===0,cur===0&&!P.some(q=>q.human)?'Alle vier Figuren im Ziel – stark!':`${hatW(p.name)} zuerst alle Figuren im Ziel.`,p.name);return}
  endTurn(die===6)}
 async function endTurn(again){tries=0;phase='roll';if(!again)cur=(cur+1)%P.length;else log(`${P[cur].name} darf nochmal`);await sleep(250);turn()}
 function threat(pi,rel){if(rel>=40)return 0;const a=absSq(pi,rel);let t=0;for(let q=0;q<P.length;q++){if(q===pi)continue;P[q].pcs.forEach(r=>{if(r>=0&&r<40){const d=(a-absSq(q,r)+40)%40;if(d>=1&&d<=6)t++}});if(a===q*10&&P[q].pcs.some(r=>r<0))t+=1.5}return t}
 function botPick(mv){if(diff==='easy')return Math.random()<.35?(mv.find(m=>victimAt(cur,m.to))||pick(mv)):pick(mv);
  const p=P[cur];let best=null,bs=-1e9;
  for(const m of mv){const from=p.pcs[m.k];let s=0;const v=victimAt(cur,m.to);
   if(diff==='medium'){s=(v?100:0)+(m.exit?80:0)+(m.to>=40&&from<40?60:0)+m.to/10}
   else{if(v){s+=120+P[v[0]].pcs[v[1]]}if(m.exit)s+=90;if(m.to>=40&&from<40)s+=75;s+=m.to*.4;s-=threat(cur,m.to)*28;if(from>=0&&from<40)s+=threat(cur,from)*22;if(from===0&&p.pcs.some(r=>r<0))s+=15}
   s+=Math.random()*2;if(s>bs){bs=s;best=m}}return best}
 $('#lroll',root).onclick=async()=>{if(P[cur].bot||phase!=='roll'||busy)return;await rollDie();afterRoll()};
 $('#ldie',root).onclick=()=>$('#lroll',root).click();
 posAll(true);turn();
};
