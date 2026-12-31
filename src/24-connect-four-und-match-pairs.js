
/* ===== Connect Four Lines ===== */
const C4W=7,C4H=6;
function c4Win(B,p){const g=(r,c)=>r>=0&&r<C4H&&c>=0&&c<C4W?B[r*C4W+c]:0;
 for(let r=0;r<C4H;r++)for(let c=0;c<C4W;c++){if(g(r,c)!==p)continue;for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){let k=1;while(k<4&&g(r+dr*k,c+dc*k)===p)k++;if(k===4)return [0,1,2,3].map(i=>(r+dr*i)*C4W+c+dc*i)}}return null}
const c4Drop=(B,c)=>{for(let r=C4H-1;r>=0;r--)if(!B[r*C4W+c])return r;return -1};
function c4Eval(B,p){const o=3-p;let s=0;for(let r=0;r<C4H;r++)s+=(B[r*C4W+3]===p?3:B[r*C4W+3]===o?-3:0);
 const win=(cells)=>{const a=cells.filter(x=>x===p).length,b=cells.filter(x=>x===o).length;if(a&&b)return 0;if(a===3)return 5;if(a===2)return 2;if(b===3)return -6;if(b===2)return -2;return 0};
 for(let r=0;r<C4H;r++)for(let c=0;c<C4W;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const er=r+dr*3,ec=c+dc*3;if(er<0||er>=C4H||ec<0||ec>=C4W)continue;s+=win([0,1,2,3].map(i=>B[(r+dr*i)*C4W+c+dc*i]))}return s}
function c4Search(B,p,d,a,b){const o=3-p,moves=[3,2,4,1,5,0,6].filter(c=>c4Drop(B,c)>=0);if(!moves.length)return 0;if(d===0)return c4Eval(B,p);
 let best=-1e9;for(const c of moves){const r=c4Drop(B,c);B[r*C4W+c]=p;const v=c4Win(B,p)?1000+d:-c4Search(B,o,d-1,-b,-a);B[r*C4W+c]=0;if(v>best)best=v;if(v>a)a=v;if(a>=b)break}return best}
GAMEFN.vier=(root,{diff,bots,p1=p1},api)=>{
 const bot=bots[0];const B=Array(C4W*C4H).fill(0);let cur=1,busy=false,over=false,lastI=-1;
 const isH=p=>p===1||!!bot.human,nm=p=>p===1?p1.name:bot.name;
 const ON=api.online,mine=p=>!ON||ON.seat===p-1,zug=p=>ON?(mine(p)?'Du bist am Zug':`${nm(p)} ist am Zug`):amZug(nm(p)); // online: nur der eigene Platz darf ziehen
 root.innerHTML=`<div class="center"><div class="status" id="vs"><i></i><span></span></div><div class="players"><span class="pl" id="vp1">${av({...me,color:'#b8352b'})}${esc(p1.name)} <small>Rot</small></span><span class="pl" id="vp2">${av({...bot,color:'#d9a520'})}${esc(bot.name)} <small>Gelb</small></span></div>
 <div class="c3d" id="v3d"></div><div class="c4" id="c4"></div></div>`;
 let v3d=null;if(webglOK()){try{v3d=C4_3D($('#v3d',root),c=>{if(!over&&!busy&&isH(cur)&&mine(cur))move(c,cur)});$('#c4',root).classList.add('hidden')}catch(e){console.warn('3D aus',e);v3d=null;$('#v3d',root).remove()}}
 const mo3=new MutationObserver(()=>{if(!root.isConnected){v3d&&v3d.destroy();mo3.disconnect()}});mo3.observe(document.body,{childList:true});
 function render(hl){$('#c4',root).innerHTML=Array.from({length:C4W},(_,c)=>`<button class="c4col" data-c="${c}" aria-label="Spalte ${c+1}" ${over||busy||!isH(cur)||!mine(cur)||c4Drop(B,c)<0?'disabled':''}>${Array.from({length:C4H},(_,r)=>{const v=B[r*C4W+c];return `<span class="c4h">${v?`<i class="c4d ${v===1?'r':'y'} ${hl&&hl.includes(r*C4W+c)?'win':''} ${r*C4W+c===lastI?'new':''}" style="--r:${r}"></i>`:''}</span>`}).join('')}</button>`).join('');
  $$('.c4col',root).forEach(b=>b.onclick=()=>move(+b.dataset.c,cur));$('#vp1',root).classList.toggle('cur',cur===1);$('#vp2',root).classList.toggle('cur',cur===2);
  if(v3d)v3d.update(B,lastI,hl||null);
  $('#vs span',root).textContent=over?'Spiel vorbei':bot.human?`${zug(cur)} (${cur===1?'Rot':'Gelb'})`:cur===1?'Du bist am Zug!':`${bot.name} überlegt…`}
 function move(c,p,remote){if(over||p!==cur||(isH(p)&&busy))return;const r=c4Drop(B,c);if(r<0)return;if(ON&&!remote){if(!mine(p))return;ON.send({c})}B[r*C4W+c]=p;lastI=r*C4W+c;const w=c4Win(B,p);
  if(w){over=true;render(w);stamp('Vier in einer Reihe!');api.end(ON?mine(p):p===1,bot.human?`${hatW(nm(p))} vier in einer Reihe.`:p===1?'Vier in einer Reihe – gewonnen!':`${esc(bot.name)} hat vier in einer Reihe.`,nm(p));return}
  if(B.every(Boolean)){over=true;render();api.end(null,'Das Brett ist voll – unentschieden.');return}
  cur=3-p;render();if(!isH(cur)){busy=true;setTimeout(botMove,650)}}
 function botMove(){if(!api.alive()||over)return;const ok=[0,1,2,3,4,5,6].filter(c=>c4Drop(B,c)>=0);let pickC;
  const tryWin=p=>ok.find(c=>{const r=c4Drop(B,c);B[r*C4W+c]=p;const w=c4Win(B,p);B[r*C4W+c]=0;return w});
  if(diff==='easy'){pickC=tryWin(2)??(Math.random()<.5?tryWin(1):undefined)??pick(ok)}
  else{const d=diff==='medium'?3:7;let bs=-1e9;for(const c of [3,2,4,1,5,0,6].filter(c=>ok.includes(c))){const r=c4Drop(B,c);B[r*C4W+c]=2;const v=c4Win(B,2)?1e5:-c4Search(B,1,d-1,-1e9,1e9)+(diff==='medium'?Math.random()*4:0);B[r*C4W+c]=0;if(v>bs){bs=v;pickC=c}}}
  busy=false;move(pickC,2)}
 if(ON)ON.on(m=>move(m.c,cur,true));
 render();
};

/* ===== Match Pairs ===== */
const MP_SYM=['🎲','♟️','🃏','⚓','🚗','🍀','⭐','🌙','🎈','🍒','🐟','🌻'];
GAMEFN.memory=(root,{diff,bots},api)=>{
 const P=[{...me,pts:0},...bots.map(b=>({...b,bot:!b.human,pts:0}))];const hot=P.some(q=>q.human);let cur=0,busy=false,open=[],over=false;
 const cards=shuffle([...MP_SYM,...MP_SYM].map((s,i)=>({s,gone:false,up:false})));const seen=new Map();
 const memChance={easy:.25,medium:.6,hard:.95}[diff];
 root.innerHTML=`<div class="center"><div class="status" id="ps"><i></i><span></span></div><div class="players" id="ppl"></div><div class="c3d" id="p3d"></div><div class="mpg" id="mpg"></div></div>`;
 let p3d=null;if(webglOK()){try{p3d=Pairs3D($('#p3d',root),i=>{if(!P[cur].bot&&!busy)flip(i)});$('#mpg',root).classList.add('hidden')}catch(e){console.warn('3D aus',e);p3d=null;$('#p3d',root).remove()}}
 const mo3=new MutationObserver(()=>{if(!root.isConnected){p3d&&p3d.destroy();mo3.disconnect()}});mo3.observe(document.body,{childList:true});
 function render(){$('#mpg',root).innerHTML=cards.map((c,i)=>`<button class="mpc ${c.up||c.gone?'up':''} ${c.gone?'gone':''}" data-i="${i}" aria-label="Karte ${i+1}" ${c.gone?'disabled':''}><span class="bk"></span><span class="fr">${c.s}</span></button>`).join('');
  $$('.mpc',root).forEach(b=>b.onclick=()=>{if(!P[cur].bot&&!busy)flip(+b.dataset.i)});
  if(p3d)p3d.update(cards);
  $('#ppl',root).innerHTML=P.map((q,j)=>`<span class="pl ${j===cur?'cur':''}">${av(q)}${esc(q.name)} <small>${q.pts} Paare</small></span>`).join('');
  $('#ps span',root).textContent=over?'Spiel vorbei':P[cur].bot?`${P[cur].name} ist am Zug…`:hot?`${P[cur].name}: decke zwei Karten auf!`:'Decke zwei Karten auf!'}
 function remember(i){if(Math.random()<memChance)seen.set(i,cards[i].s)}
 async function flip(i){const c=cards[i];if(c.gone||c.up||open.length>=2)return;c.up=true;open.push(i);remember(i);render();
  if(open.length<2)return;busy=true;const [a,b]=open;await sleep(900);if(!api.alive())return;
  if(cards[a].s===cards[b].s){cards[a].gone=cards[b].gone=true;seen.delete(a);seen.delete(b);P[cur].pts++;if(!P[cur].bot)stamp('Paar!');else say(P[cur],'good',.25)}
  else{cards[a].up=cards[b].up=false;cur=(cur+1)%P.length}
  open=[];busy=false;render();
  if(cards.every(c=>c.gone)){over=true;const best=Math.max(...P.map(q=>q.pts));const top=P.filter(q=>q.pts===best);render();api.end(top.length>1&&hot?null:P[0].pts===best,`Paare: ${P.map(q=>`${esc(q.name)} ${q.pts}`).join(' · ')}.`,top.length===1?top[0].name:null);return}
  if(P[cur].bot)botTurn()}
 async function botTurn(){await sleep(700);if(!api.alive()||over)return;
  const known=[...seen.entries()].filter(([i])=>!cards[i].gone);const pair=known.find(([i,s])=>known.some(([j,t])=>j!==i&&t===s));
  const unknown=cards.map((c,i)=>i).filter(i=>!cards[i].gone&&!seen.has(i));
  let first=pair?pair[0]:(unknown.length?pick(unknown):pick(known)[0]);await flip(first);await sleep(600);if(!api.alive())return;
  const s=cards[first].s;const match=[...seen.entries()].find(([j,t])=>j!==first&&t===s&&!cards[j].gone);
  const rest=cards.map((c,i)=>i).filter(i=>!cards[i].gone&&i!==first);const unk2=rest.filter(i=>!seen.has(i));
  await flip(match?match[0]:(unk2.length?pick(unk2):pick(rest)))}
 render();
};
