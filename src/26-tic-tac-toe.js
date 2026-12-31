
/* ===== Tic Tac Toe (Spiellogik + DOM-Fallback) ===== */
const TTT_L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const tttWin=B=>TTT_L.find(l=>B[l[0]]&&B[l[0]]===B[l[1]]&&B[l[0]]===B[l[2]])||null;
function tttMinimax(B,p,me){const w=tttWin(B);if(w)return B[w[0]]===me?10:-10;if(B.every(Boolean))return 0;let best=p===me?-99:99;
 for(let i=0;i<9;i++){if(B[i])continue;B[i]=p;const v=tttMinimax(B,p===1?2:1,me);B[i]=0;best=p===me?Math.max(best,v):Math.min(best,v)}return best}
GAMEFN.ttt=(root,{diff,bots,p1=p1},api)=>{
 const bot=bots[0];const B=Array(9).fill(0);let cur=1,over=false,busy=false,lastI=-1;
 const isH=p=>p===1||!!bot.human,nm=p=>p===1?p1.name:bot.name; // 2 Spieler abwechselnd: beide Seiten menschlich
 const ON=api.online,mine=p=>!ON||ON.seat===p-1,zug=p=>ON?(mine(p)?'Du bist am Zug':`${nm(p)} ist am Zug`):amZug(nm(p)); // online: nur der eigene Platz darf ziehen
 root.innerHTML=`<div class="center"><div class="status" id="ts"><i></i><span></span></div><div class="players"><span class="pl cur" id="tp1">${av({...me,color:'#b8352b'})}${esc(p1.name)} <small>X</small></span><span class="pl" id="tp2">${av({...bot,color:'#2d5f9e'})}${esc(bot.name)} <small>O</small></span></div>
  <div class="c3d" id="t3d"></div><div class="ttt" id="ttt"></div></div>`;
 let t3d=null;if(webglOK()){try{t3d=TTT3D($('#t3d',root),i=>play(i,cur));$('#ttt',root).classList.add('hidden')}catch(e){console.warn('3D aus',e);t3d=null;$('#t3d',root).remove()}}
 const mo3=new MutationObserver(()=>{if(!root.isConnected){t3d&&t3d.destroy();mo3.disconnect()}});mo3.observe(document.body,{childList:true});
 function render(win){$('#ttt',root).innerHTML=B.map((v,i)=>`<button class="tc ${win&&win.includes(i)?'win':''}" data-i="${i}" ${v||over||!isH(cur)||!mine(cur)?'disabled':''}>${v===1?'✕':v===2?'◯':''}</button>`).join('');
  $$('.tc',root).forEach(b=>b.onclick=()=>play(+b.dataset.i,cur));
  $('#tp1',root).classList.toggle('cur',cur===1);$('#tp2',root).classList.toggle('cur',cur===2);
  $('#ts span',root).textContent=over?'Spiel vorbei':bot.human?`${zug(cur)} (${cur===1?'X':'O'})`:cur===1?'Du bist am Zug!':`${bot.name} überlegt…`;
  if(t3d)t3d.update(B,lastI,win||null)}
 function play(i,p,remote){if(over||B[i]||p!==cur||(isH(p)&&busy))return;if(ON&&!remote){if(!mine(p))return;ON.send({i})}B[i]=p;lastI=i;const w=tttWin(B);
  if(w){over=true;render(w);stamp('Drei in einer Reihe!');api.end(ON?mine(p):p===1,bot.human?`${hatW(nm(p))} drei in einer Reihe.`:p===1?'Drei in einer Reihe – gewonnen!':`${esc(bot.name)} hat drei in einer Reihe.`,nm(p));return}
  if(B.every(Boolean)){over=true;render();api.end(null,'Unentschieden – alle Felder voll.');return}
  cur=p===1?2:1;render();if(!isH(cur)){busy=true;setTimeout(botMove,600)}}
 function botMove(){if(!api.alive()||over)return;const free=B.map((v,i)=>v?-1:i).filter(i=>i>=0);let m;
  const winFor=p=>free.find(i=>{B[i]=p;const w=tttWin(B);B[i]=0;return w});
  if(diff==='easy')m=Math.random()<.4?(winFor(2)??pick(free)):pick(free);
  else if(diff==='medium')m=winFor(2)??winFor(1)??(free.includes(4)?4:pick(free));
  else{let bs=-99;for(const i of shuffle(free.slice())){B[i]=2;const v=tttMinimax(B,1,2);B[i]=0;if(v>bs){bs=v;m=i}}}
  busy=false;play(m,2)}
 if(ON)ON.on(m=>play(m.i,cur,true));
 render();
};

/* ===== Tic Tac Toe in 3D: Holzbrett mit Rillen, X und O aus Holz ===== */
function TTT3D(host,onPick){
 const S=Scene3D(host,{r:14,el:.85,top:-.18,look:[0,0,.1],yawMax:.6,shadow:5,onPick});const T=S.T;
 S.scene.add(woodBoard(S,5.4,5.4,0xe0c9a0,.5,0x5a3a22));
 const groove=S.mat(0x3b2414,{roughness:.7});[-.8,.8].forEach(v=>{const a=new T.Mesh(new T.BoxGeometry(4.6,.04,.1),groove);a.position.set(0,.035,v);S.scene.add(a);const b=new T.Mesh(new T.BoxGeometry(.1,.04,4.6),groove);b.position.set(v,.035,0);S.scene.add(b)});
 const pos=i=>[((i%3)-1)*1.6,0,(Math.floor(i/3)-1)*1.6];
 for(let i=0;i<9;i++){const [x,,z]=pos(i);const h=new T.Mesh(new T.BoxGeometry(1.5,.3,1.5),S.mat(0xffffff,{transparent:true,opacity:0}));h.position.set(x,.15,z);h.userData.pick=i;S.scene.add(h);S.pick.push(h)}
 const mX=new T.MeshPhysicalMaterial({color:0xb8352b,roughness:.4,clearcoat:.5}),mO=new T.MeshPhysicalMaterial({color:0x2d5f9e,roughness:.4,clearcoat:.5});
 const pieces=new T.Group();S.scene.add(pieces);const placed=new Map();
 function mkX(){const g=new T.Group();[Math.PI/4,-Math.PI/4].forEach(r=>{const b=new T.Mesh(new T.BoxGeometry(1.25,.22,.24),mX);b.rotation.y=r;b.position.y=.11;g.add(b)});return S.shadowed(g)}
 function mkO(){const m=new T.Mesh(new T.TorusGeometry(.42,.12,16,40),mO);m.rotation.x=Math.PI/2;m.position.y=.12;return S.shadowed(m)}
 function update(B,lastI,win){B.forEach((v,i)=>{if(!v)return;let p=placed.get(i);if(!p){p=v===1?mkX():mkO();const [x,y,z]=pos(i);if(i===lastI){p.position.set(x,2.2,z);S.tween(p,{x,y:0,z},300,k=>k*k)}else p.position.set(x,0,z);pieces.add(p);placed.set(i,p)}
   p.traverse(o=>{if(o.isMesh){o.material=o.material.clone();if(win&&win.includes(i)){o.material.emissive=new T.Color(0xffffff);o.material.emissiveIntensity=.35}}})});
  if(!B.some(Boolean)){pieces.clear();placed.clear()}S.dirty()}
 return {update,destroy:S.destroy}
}
