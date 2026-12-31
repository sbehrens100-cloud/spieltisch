
/* ===== Mühle ===== */
const MXY=[[0,0],[3,0],[6,0],[6,3],[6,6],[3,6],[0,6],[0,3],[1,1],[3,1],[5,1],[5,3],[5,5],[3,5],[1,5],[1,3],[2,2],[3,2],[4,2],[4,3],[4,4],[3,4],[2,4],[2,3]];
const MADJ=Array.from({length:24},()=>[]);
for(let k=0;k<3;k++)for(let i=0;i<8;i++){const a=8*k+i,b=8*k+(i+1)%8;MADJ[a].push(b);MADJ[b].push(a)}
[[1,9],[9,17],[3,11],[11,19],[5,13],[13,21],[7,15],[15,23]].forEach(([a,b])=>{MADJ[a].push(b);MADJ[b].push(a)});
const MILLS=[];for(let k=0;k<3;k++)[[0,1,2],[2,3,4],[4,5,6],[6,7,0]].forEach(m=>MILLS.push(m.map(x=>x+8*k)));[[1,9,17],[3,11,19],[5,13,21],[7,15,23]].forEach(m=>MILLS.push(m));
const inMill=(B,i)=>B[i]&&MILLS.some(m=>m.includes(i)&&m.every(x=>B[x]===B[i]));
function mRemovable(B,opp){const all=B.map((v,i)=>v===opp?i:-1).filter(i=>i>=0);const free=all.filter(i=>!inMill(B,i));return free.length?free:all}
function mMoves(st,pl){const {B,hand}=st,opp=3-pl,M=[];const cnt=B.filter(v=>v===pl).length;
 const base=[];if(hand[pl]>0){B.forEach((v,i)=>{if(!v)base.push([-1,i])})}
 else{B.forEach((v,i)=>{if(v!==pl)return;const tg=cnt===3?B.map((w,j)=>w?-1:j).filter(j=>j>=0):MADJ[i].filter(j=>!B[j]);tg.forEach(j=>base.push([i,j]))})}
 for(const[f,t]of base){const B2=B.slice();if(f>=0)B2[f]=0;B2[t]=pl;if(inMill(B2,t))mRemovable(B2,opp).forEach(r=>M.push({f,t,r}));else M.push({f,t,r:-1})}return M}
function mApply(st,m,pl){const B=st.B.slice(),hand={...st.hand};if(m.f>=0)B[m.f]=0;else hand[pl]--;B[m.t]=pl;if(m.r>=0)B[m.r]=0;return {B,hand}}
function mLost(st,pl){const c=st.B.filter(v=>v===pl).length+st.hand[pl];return c<3||(st.hand[pl]===0&&!mMoves(st,pl).length)}
function mEval(st,pl){const opp=3-pl;const c=p=>st.B.filter(v=>v===p).length+st.hand[p];let v=(c(pl)-c(opp))*100;
 MILLS.forEach(m=>{const a=m.filter(x=>st.B[x]===pl).length,b=m.filter(x=>st.B[x]===opp).length,e=3-a-b;if(a===2&&e===1)v+=14;if(b===2&&e===1)v-=16;if(a===3)v+=8;if(b===3)v-=8});
 const mob=p=>st.hand[p]?0:st.B.reduce((s,w,i)=>w===p?s+MADJ[i].filter(j=>!st.B[j]).length:s,0);v+=(mob(pl)-mob(opp))*4;return v}
function mSearch(st,pl,d,a,b){if(mLost(st,pl))return -10000-d;if(mLost(st,3-pl))return 10000+d;if(d===0)return mEval(st,pl);
 const ms=mMoves(st,pl);ms.sort((x,y)=>(y.r>=0)-(x.r>=0));let best=-1e9;for(const m of ms){const v=-mSearch(mApply(st,m,pl),3-pl,d-1,-b,-a);if(v>best)best=v;if(v>a)a=v;if(a>=b)break}return best}
GAMEFN.muehle=(root,{diff,bots,p1=p1},api)=>{
 const bot=bots[0];let st={B:Array(24).fill(0),hand:{1:9,2:9}},cur=1,sel=-1,removing=false,pendMove=null,over=false,moves=0;
 const hot=!!bot.human,isH=p=>p===1||hot,nm=p=>p===1?p1.name:bot.name;
 const ON=api.online,mine=p=>!ON||ON.seat===p-1; // 2 Spieler: auch Schwarz ist menschlich
 root.innerHTML=`<div class="ch-wrap"><div><div class="c3d" id="m3d"></div><div class="mboard" id="mb2d"><svg viewBox="-0.6 -0.6 7.2 7.2" id="msv"></svg></div></div><aside class="panel side"><div class="status" id="mst"><i></i><span></span></div><div class="players" style="flex-direction:column" id="mpl"></div><div class="log" id="mlog"></div></aside></div>`;
 function log(t){const d=document.createElement('div');d.textContent=t;$('#mlog',root).prepend(d)}
 function render(hl){const sv=$('#msv',root);let h='<g fill="none" stroke="#3b2414" stroke-width=".07"><rect x="0" y="0" width="6" height="6"/><rect x="1" y="1" width="4" height="4"/><rect x="2" y="2" width="2" height="2"/><path d="M3 0v2M3 4v2M0 3h2M4 3h2"/></g>';
  const can=new Set();if(!over&&isH(cur)&&mine(cur)){const c=cur;if(removing)mRemovable(pendMove.B,3-c).forEach(i=>can.add(i));else if(st.hand[c]>0)st.B.forEach((v,i)=>!v&&can.add(i));else if(sel>=0)mMoves(st,c).filter(m=>m.f===sel).forEach(m=>can.add(m.t));else mMoves(st,c).forEach(m=>can.add(m.f))}
  const B=removing?pendMove.B:st.B;
  MXY.forEach(([x,y],i)=>{const v=B[i];h+=`<circle cx="${x}" cy="${y}" r=".16" fill="#3b2414"/>`;
   if(v)h+=`<circle cx="${x+.05}" cy="${y+.09}" r=".37" fill="rgba(0,0,0,.45)"/><circle class="stone" cx="${x}" cy="${y}" r=".36" fill="${v===1?'url(#sw)':'url(#sb)'}" stroke="${i===sel?'#3f8a52':hl&&hl.includes(i)?'#d9b46a':'rgba(0,0,0,.4)'}" stroke-width="${i===sel||(hl&&hl.includes(i))?.1:.03}"/>`;
   if(can.has(i))h+=`<circle cx="${x}" cy="${y}" r="${v?.42:.2}" fill="${v?'none':'rgba(63,138,82,.7)'}" stroke="${removing?'#b8352b':'#3f8a52'}" stroke-width=".07"/>`;
   h+=`<circle class="mpt" data-i="${i}" cx="${x}" cy="${y}" r=".45" fill="transparent"/>`});
  sv.innerHTML=`<defs><radialGradient id="sw" cx=".35" cy=".3"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#d9ccb0"/></radialGradient><radialGradient id="sb" cx=".35" cy=".3"><stop offset="0" stop-color="#6b4a33"/><stop offset="1" stop-color="#1e120a"/></radialGradient></defs>`+h;
  $$('.mpt',sv).forEach(c=>c.onclick=()=>click(+c.dataset.i));
  if(m3d)m3d.update(B,sel,[...can],removing,hl||null);
  const info=p=>`${p===1?esc(p1.name):esc(bot.name)} <small>${st.B.filter(v=>v===p).length} auf dem Brett · ${st.hand[p]} in der Hand</small>`;
  $('#mpl',root).innerHTML=`<span class="pl ${cur===1?'cur':''}">${av(p1)}${info(1)}</span><span class="pl ${cur===2?'cur':''}">${av(bot)}${info(2)}</span>`;
  const who=ON?(mine(cur)?`Du (${cur===1?'Weiß':'Schwarz'}): `:''):hot?`${nm(cur)} (${cur===1?'Weiß':'Schwarz'}): `:'';
  $('#mst span',root).textContent=over?'Spiel vorbei':!isH(cur)?`${bot.name} ist am Zug…`:!mine(cur)?`${nm(cur)} ist am Zug…`:who+(removing?'Mühle! Nimm einen Stein':st.hand[cur]>0?'Setze einen Stein':st.B.filter(v=>v===cur).length===3?'Springen erlaubt!':'Ziehe einen Stein')}
 function finish(m,pl,remote){if(ON&&!remote)ON.send({m:{f:m.f,t:m.t,r:m.r}});const formed=m.r>=0;st=mApply(st,m,pl);moves++;
  if(formed){if(!isH(pl))stamp('Mühle!');if(pl===2)say(bot,'mill',.6);else say(bot,'millMine',.5)}
  log(`${pl===1?p1.name:bot.name}: ${m.f>=0?'zieht':'setzt'}${formed?' – Mühle!':''}`);
  render(formed?MILLS.find(x=>x.includes(m.t)&&x.every(y=>st.B[y]===pl)):null);
  const opp=3-pl;if(mLost(st,opp)){over=true;render();api.end(ON?mine(pl):pl===1,hot?`${hatW(nm(opp))} zu wenige Steine oder keinen Zug mehr.`:pl===1?`${esc(bot.name)} kann nicht mehr – du gewinnst!`:'Du hast zu wenige Steine oder keinen Zug mehr.',nm(pl));return}
  if(moves>=200){over=true;api.end(null,'Nach 200 Zügen: Remis.');return}
  cur=opp;render();if(!isH(cur))setTimeout(botMove,700)}
 function click(i){if(over||!isH(cur)||!mine(cur))return;const c=cur;
  if(removing){if(mRemovable(pendMove.B,3-c).includes(i)){removing=false;const m={...pendMove.m,r:i};pendMove=null;finish(m,c)}return}
  if(st.hand[c]>0){if(st.B[i])return;tryMove({f:-1,t:i});return}
  if(st.B[i]===c){sel=sel===i?-1:i;render();return}
  if(sel>=0&&mMoves(st,c).some(m=>m.f===sel&&m.t===i)){const f=sel;sel=-1;tryMove({f,t:i})}}
 function tryMove(m){const c=cur,B=st.B.slice();if(m.f>=0)B[m.f]=0;B[m.t]=c;if(inMill(B,m.t)){removing=true;pendMove={m,B};render(MILLS.find(x=>x.includes(m.t)&&x.every(y=>B[y]===c)));stamp('Mühle!')}else finish({...m,r:-1},c)}
 function botMove(){if(!api.alive()||over)return;const ms=mMoves(st,2);let m;
  if(diff==='easy'){m=Math.random()<.5&&ms.some(x=>x.r>=0)?pick(ms.filter(x=>x.r>=0)):pick(ms)}
  else{const d=diff==='medium'?2:(st.hand[2]>0?4:5);let bs=-1e9;for(const x of shuffle(ms)){const v=-mSearch(mApply(st,x,2),1,d-1,-1e9,1e9);if(v>bs){bs=v;m=x}}}
  finish(m,2)}
 let m3d=null;if(webglOK()){try{m3d=Mill3D($('#m3d',root),i=>click(i));$('#mb2d',root).classList.add('hidden')}catch(e){console.warn('3D aus',e);m3d=null;$('#m3d',root).remove()}}
 const mo3=new MutationObserver(()=>{if(!root.isConnected){m3d&&m3d.destroy();mo3.disconnect()}});mo3.observe(document.body,{childList:true});
 if(ON)ON.on(x=>{if(!over&&x&&x.m)finish(x.m,cur,true)});
 render();
};

/* ===== Schiffe versenken: siehe 41-flotte.js (Fleet Battle in 3D) ===== */

/* ===== Router ===== */
function route(){const h=location.hash.slice(1);if(h==='rallye')return rallye();
 const rc=h.match(/^raum=([A-Za-z0-9]{5})$/);if(rc){if(net.room&&net.room.code===rc[1].toUpperCase())return; // schon drin
  lobby();if(me.name==='Du')onlineCodeJoin(rc[1].toUpperCase());else net.send({t:'join',code:rc[1].toUpperCase()});return}
 lobby(h==='raeume')}
addEventListener('hashchange',route);route();
addMsg(null,'Willkommen am Spieltisch! Hier chattest du mit deinen Mitspielern.',1);
}
