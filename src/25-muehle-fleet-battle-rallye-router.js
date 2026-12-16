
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
GAMEFN.muehle=(root,{diff,bots},api)=>{
 const bot=bots[0];let st={B:Array(24).fill(0),hand:{1:9,2:9}},cur=1,sel=-1,removing=false,pendMove=null,over=false,moves=0;
 root.innerHTML=`<div class="ch-wrap"><div><div class="c3d" id="m3d"></div><div class="mboard" id="mb2d"><svg viewBox="-0.6 -0.6 7.2 7.2" id="msv"></svg></div></div><aside class="panel side"><div class="status" id="mst"><i></i><span></span></div><div class="players" style="flex-direction:column" id="mpl"></div><div class="log" id="mlog"></div></aside></div>`;
 function log(t){const d=document.createElement('div');d.textContent=t;$('#mlog',root).prepend(d)}
 function render(hl){const sv=$('#msv',root);let h='<g fill="none" stroke="#3b2414" stroke-width=".07"><rect x="0" y="0" width="6" height="6"/><rect x="1" y="1" width="4" height="4"/><rect x="2" y="2" width="2" height="2"/><path d="M3 0v2M3 4v2M0 3h2M4 3h2"/></g>';
  const can=new Set();if(!over&&cur===1){if(removing)mRemovable(pendMove.B,2).forEach(i=>can.add(i));else if(st.hand[1]>0)st.B.forEach((v,i)=>!v&&can.add(i));else if(sel>=0)mMoves(st,1).filter(m=>m.f===sel).forEach(m=>can.add(m.t));else mMoves(st,1).forEach(m=>can.add(m.f))}
  const B=removing?pendMove.B:st.B;
  MXY.forEach(([x,y],i)=>{const v=B[i];h+=`<circle cx="${x}" cy="${y}" r=".16" fill="#3b2414"/>`;
   if(v)h+=`<circle cx="${x+.05}" cy="${y+.09}" r=".37" fill="rgba(0,0,0,.45)"/><circle class="stone" cx="${x}" cy="${y}" r=".36" fill="${v===1?'url(#sw)':'url(#sb)'}" stroke="${i===sel?'#3f8a52':hl&&hl.includes(i)?'#d9b46a':'rgba(0,0,0,.4)'}" stroke-width="${i===sel||(hl&&hl.includes(i))?.1:.03}"/>`;
   if(can.has(i))h+=`<circle cx="${x}" cy="${y}" r="${v?.42:.2}" fill="${v?'none':'rgba(63,138,82,.7)'}" stroke="${removing?'#b8352b':'#3f8a52'}" stroke-width=".07"/>`;
   h+=`<circle class="mpt" data-i="${i}" cx="${x}" cy="${y}" r=".45" fill="transparent"/>`});
  sv.innerHTML=`<defs><radialGradient id="sw" cx=".35" cy=".3"><stop offset="0" stop-color="#fffdf5"/><stop offset="1" stop-color="#d9ccb0"/></radialGradient><radialGradient id="sb" cx=".35" cy=".3"><stop offset="0" stop-color="#6b4a33"/><stop offset="1" stop-color="#1e120a"/></radialGradient></defs>`+h;
  $$('.mpt',sv).forEach(c=>c.onclick=()=>click(+c.dataset.i));
  if(m3d)m3d.update(B,sel,[...can],removing,hl||null);
  const info=p=>`${p===1?esc(me.name):esc(bot.name)} <small>${st.B.filter(v=>v===p).length} auf dem Brett · ${st.hand[p]} in der Hand</small>`;
  $('#mpl',root).innerHTML=`<span class="pl ${cur===1?'cur':''}">${av(me)}${info(1)}</span><span class="pl ${cur===2?'cur':''}">${av(bot)}${info(2)}</span>`;
  $('#mst span',root).textContent=over?'Spiel vorbei':cur===2?`${bot.name} ist am Zug…`:removing?'Mühle! Nimm einen Stein':st.hand[1]>0?'Setze einen Stein':st.B.filter(v=>v===1).length===3?'Springen erlaubt!':'Ziehe einen Stein'}
 function finish(m,pl){const formed=m.r>=0;st=mApply(st,m,pl);moves++;
  if(formed){stamp('Mühle!');if(pl===2)say(bot,'mill',.6);else say(bot,'millMine',.5)}
  log(`${pl===1?me.name:bot.name}: ${m.f>=0?'zieht':'setzt'}${formed?' – Mühle!':''}`);
  render(formed?MILLS.find(x=>x.includes(m.t)&&x.every(y=>st.B[y]===pl)):null);
  const opp=3-pl;if(mLost(st,opp)){over=true;render();api.end(pl===1,pl===1?`${esc(bot.name)} kann nicht mehr – du gewinnst!`:'Du hast zu wenige Steine oder keinen Zug mehr.');return}
  if(moves>=200){over=true;api.end(null,'Nach 200 Zügen: Remis.');return}
  cur=opp;render();if(cur===2)setTimeout(botMove,700)}
 function click(i){if(over||cur!==1)return;
  if(removing){if(mRemovable(pendMove.B,2).includes(i)){removing=false;const m={...pendMove.m,r:i};pendMove=null;finish(m,1)}return}
  if(st.hand[1]>0){if(st.B[i])return;tryMove({f:-1,t:i});return}
  if(st.B[i]===1){sel=sel===i?-1:i;render();return}
  if(sel>=0&&mMoves(st,1).some(m=>m.f===sel&&m.t===i)){const f=sel;sel=-1;tryMove({f,t:i})}}
 function tryMove(m){const B=st.B.slice();if(m.f>=0)B[m.f]=0;B[m.t]=1;if(inMill(B,m.t)){removing=true;pendMove={m,B};render(MILLS.find(x=>x.includes(m.t)&&x.every(y=>B[y]===1)));stamp('Mühle!')}else finish({...m,r:-1},1)}
 function botMove(){if(!api.alive()||over)return;const ms=mMoves(st,2);let m;
  if(diff==='easy'){m=Math.random()<.5&&ms.some(x=>x.r>=0)?pick(ms.filter(x=>x.r>=0)):pick(ms)}
  else{const d=diff==='medium'?2:(st.hand[2]>0?4:5);let bs=-1e9;for(const x of shuffle(ms)){const v=-mSearch(mApply(st,x,2),1,d-1,-1e9,1e9);if(v>bs){bs=v;m=x}}}
  finish(m,2)}
 let m3d=null;if(webglOK()){try{m3d=Mill3D($('#m3d',root),i=>click(i));$('#mb2d',root).classList.add('hidden')}catch(e){console.warn('3D aus',e);m3d=null;$('#m3d',root).remove()}}
 const mo3=new MutationObserver(()=>{if(!root.isConnected){m3d&&m3d.destroy();mo3.disconnect()}});mo3.observe(document.body,{childList:true});
 render();
};

/* ===== Schiffe versenken ===== */
const FLEET=[[5,'Schlachtschiff'],[4,'Kreuzer'],[3,'Zerstörer'],[3,'U-Boot'],[2,'Schnellboot']];
function bsPlace(){for(let tries=0;tries<200;tries++){const occ=Array(100).fill(-1),ships=[];let ok=true;
 for(const[len,name]of FLEET){let placed=false;for(let t=0;t<300&&!placed;t++){const h=Math.random()<.5,r=rnd(h?10:11-len),c=rnd(h?11-len:10);const cells=Array.from({length:len},(_,k)=>h?r*10+c+k:(r+k)*10+c);
   const bad=cells.some(i=>{const rr=Math.floor(i/10),cc=i%10;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const r2=rr+dr,c2=cc+dc;if(r2>=0&&r2<10&&c2>=0&&c2<10&&occ[r2*10+c2]>=0)return true}return false});
   if(!bad){cells.forEach(i=>occ[i]=ships.length);ships.push({len,name,cells,hits:0,h});placed=true}}if(!placed){ok=false;break}}
 if(ok)return {occ,ships,shot:Array(100).fill(0)}}}
GAMEFN.schiffe=(root,{diff,bots},api)=>{
 const bot=bots[0];let mine=bsPlace(),foe=bsPlace(),phase='setup',busy=false,over=false;
 const ai={hits:[]};
 root.innerHTML=`<div class="center" style="margin-bottom:14px"><div class="status" id="bst"><i></i><span></span></div><div class="wpctl" id="bsc"><button class="btn paper" id="bsr">Neu verteilen</button><button class="btn" id="bsg">Los geht’s!</button></div></div>
 <div class="c3d wide" id="f3d"></div><div class="bs" id="bs2d"><section><h3>${esc(bot.name)}s Meer</h3><div class="grid10" id="gf"></div><div class="fleet" id="ff"></div></section><section><h3>Dein Meer</h3><div class="grid10" id="gm"></div><div class="fleet" id="fm"></div></section></div>`;
 const L='ABCDEFGHIJ';
 function grid(el,bd,own){let h='<span></span>'+[...Array(10)].map((_,i)=>`<span class="lbl">${i+1}</span>`).join('');
  for(let r=0;r<10;r++){h+=`<span class="lbl">${L[r]}</span>`;for(let c=0;c<10;c++){const i=r*10+c,s=bd.shot[i],sh=bd.occ[i],sunk=sh>=0&&bd.ships[sh].hits===bd.ships[sh].len;
   const cls=s?(sh>=0?(sunk?'sunk':'hit'):'miss'):((own||over)&&sh>=0?'ship':'');h+=`<button class="cell ${cls} ${!own&&!s&&phase==='play'?'t':''}" data-i="${i}" aria-label="${L[r]}${c+1}"></button>`}}
  el.innerHTML=h}
 function fleet(el,bd){el.innerHTML=bd.ships.map(s=>`<span class="${s.hits===s.len?'dead':''}">${s.name} (${s.len})</span>`).join('')}
 function render(){grid($('#gf',root),foe,false);grid($('#gm',root),mine,true);fleet($('#ff',root),foe);fleet($('#fm',root),mine);
  $('#bst span',root).textContent=over?'Spiel vorbei':phase==='setup'?'Stelle deine Flotte auf':busy?`${bot.name} zielt…`:'Du bist dran – schieß!';
  $('#bsc',root).classList.toggle('hidden',phase!=='setup');
  if(phase==='play'&&!busy&&!over)$$('#gf .cell.t',root).forEach(b=>b.onclick=()=>shoot(+b.dataset.i));
  if(f3d)f3d.update(foe,mine,over)}
 function splash(gridId,i){const c=$(`#${gridId} .cell[data-i="${i}"]`,root);if(c){const s=document.createElement('span');s.className='splash';c.append(s);setTimeout(()=>s.remove(),650)}}
 async function fire(bd,i,gridId,byHuman){bd.shot[i]=1;const sh=bd.occ[i];
  if(sh<0){render();splash(gridId,i);return 'miss'}
  const S=bd.ships[sh];S.hits++;render();
  if(S.hits===S.len){await fxSunk(S.name);if(byHuman)say(bot,'sunkMine',.8);return 'sunk'}
  await fxHit();if(!byHuman)say(bot,'hit',.35);return 'hit'}
 const allSunk=bd=>bd.ships.every(s=>s.hits===s.len);
 async function shoot(i){if(busy||over||foe.shot[i])return;busy=true;const r=await fire(foe,i,'gf',true);if(!api.alive())return;
  if(allSunk(foe)){over=true;busy=false;render();api.end(true,'Die gesamte gegnerische Flotte liegt auf dem Meeresgrund!');return}
  if(r==='miss'){render();await sleep(600);await botTurn()}busy=false;render()}
 function aiPick(){const shot=mine.shot,free=[...Array(100).keys()].filter(i=>!shot[i]);
  const sunkCells=new Set(mine.ships.filter(s=>s.hits===s.len).flatMap(s=>s.cells));
  const near=i=>{const r=Math.floor(i/10),c=i%10;for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const r2=r+dr,c2=c+dc;if(r2>=0&&r2<10&&c2>=0&&c2<10&&sunkCells.has(r2*10+c2))return true}return false};
  const cand=free.filter(i=>!near(i));if(diff==='easy')return pick(cand.length?cand:free);
  const open=[...Array(100).keys()].filter(i=>shot[i]&&mine.occ[i]>=0&&!sunkCells.has(i));
  if(diff==='medium'){if(open.length){const nb=[];open.forEach(i=>{const r=Math.floor(i/10),c=i%10;[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].forEach(([a,b])=>{if(a>=0&&a<10&&b>=0&&b<10&&!shot[a*10+b])nb.push(a*10+b)})});
    if(open.length>=2){const h=Math.floor(open[0]/10)===Math.floor(open[1]/10);const line=nb.filter(i=>h?Math.floor(i/10)===Math.floor(open[0]/10):i%10===open[0]%10);if(line.length)return pick(line)}if(nb.length)return pick(nb)}
   const par=cand.filter(i=>(Math.floor(i/10)+i%10)%2===0);return pick(par.length?par:cand)}
  const left=mine.ships.filter(s=>s.hits<s.len).map(s=>s.len);const w=Array(100).fill(0);
  for(const len of left)for(let h=0;h<2;h++)for(let r=0;r<(h?10:11-len);r++)for(let c=0;c<(h?11-len:10);c++){const cells=Array.from({length:len},(_,k)=>h?r*10+c+k:(r+k)*10+c);
   if(cells.some(i=>(shot[i]&&mine.occ[i]<0)||sunkCells.has(i)||(!shot[i]&&near(i))))continue;const hitsIn=cells.filter(i=>open.includes(i)).length;if(open.length&&!hitsIn)continue;cells.forEach(i=>{if(!shot[i])w[i]+=1+hitsIn*20})}
  let best=-1,bw=-1;free.forEach(i=>{const v=w[i]+Math.random()*.5;if(v>bw){bw=v;best=i}});return best}
 async function botTurn(){busy=true;render();
  while(api.alive()&&!over){await sleep(750);const i=aiPick();const r=await fire(mine,i,'gm',false);if(!api.alive())return;
   if(allSunk(mine)){over=true;render();api.end(false,`${esc(bot.name)} hat deine ganze Flotte versenkt.`);return}if(r==='miss')break}
  busy=false}
 let f3d=null;if(webglOK()){try{f3d=Fleet3D($('#f3d',root),pk=>{if(phase==='play'&&!pk.side)shoot(pk.i)});$('#bs2d',root).classList.add('hidden')}catch(e){console.warn('3D aus',e);f3d=null;$('#f3d',root).remove()}}
 const mo3=new MutationObserver(()=>{if(!root.isConnected){f3d&&f3d.destroy();mo3.disconnect()}});mo3.observe(document.body,{childList:true});
 $('#bsr',root).onclick=()=>{mine=bsPlace();render()};
 $('#bsg',root).onclick=()=>{phase='play';render();addMsg(null,'Die Schlacht beginnt!',1)};
 render();
};

/* ===== Rallye-Konzept ===== */
function rallye(){gameToken++;clearScenes();setChatPlayers([]);
 const car=(x,y,r,c,n)=>`<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="0" cy="4" rx="30" ry="18" fill="rgba(0,0,0,.3)"/><rect x="-28" y="-16" width="56" height="32" rx="12" fill="${c}"/><rect x="-6" y="-12" width="20" height="24" rx="5" fill="#cfe6f5" opacity=".9"/><circle cx="-4" cy="0" r="7" fill="#f3d2b0"/><rect x="-24" y="-22" width="12" height="8" rx="3" fill="#222"/><rect x="12" y="-22" width="12" height="8" rx="3" fill="#222"/><rect x="-24" y="14" width="12" height="8" rx="3" fill="#222"/><rect x="12" y="14" width="12" height="8" rx="3" fill="#222"/><text x="-18" y="5" font-size="12" font-weight="800" fill="#fff">${n}</text></g>`;
 const box=(x,y)=>`<g transform="translate(${x} ${y}) rotate(12)"><rect x="-16" y="-16" width="32" height="32" rx="7" fill="#fff6d8" stroke="#d9b46a" stroke-width="3"/><text x="0" y="8" text-anchor="middle" font-size="22" font-weight="800" fill="#b8352b">?</text></g>`;
 app.innerHTML=`<div class="wrap"><div class="gbar"><button class="btn ghost sm" id="back">← Lobby</button><h2>Spieltisch Rallye</h2><span class="tag">Konzept</span></div>
 <div class="ral"><div class="ralart"><svg viewBox="0 0 1200 620" role="img" aria-label="Konzeptbild: Spielzeugautos fahren ein Rennen über einen Holztisch mit Spielbrett, Würfeln und Spielkarten">
 <defs><pattern id="wd" width="240" height="40" patternUnits="userSpaceOnUse"><rect width="240" height="40" fill="#6b4526"/><path d="M0 12q60-6 120 0t120 0M0 30q80 5 160-2t80 4" stroke="#5a3a1f" stroke-width="3" fill="none"/></pattern></defs>
 <rect width="1200" height="620" fill="url(#wd)"/><rect width="1200" height="620" fill="url(#vig)" /><radialGradient id="vig"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></radialGradient>
 <g transform="translate(470 170) rotate(-6)"><rect width="300" height="300" rx="16" fill="#e9d9b4" stroke="#5a3a22" stroke-width="10"/>${[[20,20,'#b8352b'],[200,20,'#2d5f9e'],[200,200,'#3f8a52'],[20,200,'#d9a520']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="80" height="80" rx="12" fill="${c}" opacity=".85"/>`).join('')}<rect x="120" y="20" width="60" height="260" fill="#fffaf0"/><rect x="20" y="120" width="260" height="60" fill="#fffaf0"/></g>
 <path id="trk" d="M140 470C120 250 260 120 420 130S560 90 820 110 1080 170 1060 330 900 560 700 540 470 600 330 560 160 600 140 470z" fill="none" stroke="#efe3c8" stroke-width="96" stroke-linejoin="round" opacity=".95"/>
 <path d="M140 470C120 250 260 120 420 130S560 90 820 110 1080 170 1060 330 900 560 700 540 470 600 330 560 160 600 140 470z" fill="none" stroke="#b8352b" stroke-width="6" stroke-dasharray="26 26" opacity=".5"/>
 <g transform="translate(118 420)">${Array.from({length:6},(_,i)=>`<rect x="${(i%2)*14}" y="${i*12}" width="14" height="12" fill="${i%2?'#222':'#fff'}"/><rect x="${((i+1)%2)*14}" y="${i*12}" width="14" height="12" fill="${(i+1)%2?'#222':'#fff'}"/>`).join('')}</g>
 <g transform="translate(270 250) rotate(-10)"><rect width="120" height="170" rx="12" fill="#fffaf0" stroke="#0003"/><text x="60" y="110" text-anchor="middle" font-size="80" fill="#b8352b">♥&#xFE0E;</text></g>
 ${dieSVG(890,330,20,6).replace('translate(890 330)','translate(890 330) scale(2.2)')}
 ${box(300,140)}${box(720,100)}${box(1050,250)}
 <circle cx="860" cy="545" r="30" fill="#e0a640" opacity=".8"/><text x="860" y="553" text-anchor="middle" font-size="18" font-weight="800" fill="#5a3a1f">Honig</text>
 ${car(560,118,0,'#2d5f9e',2)}${car(470,128,-4,'#b8352b',1)}${car(950,170,30,'#3f8a52',3)}${car(180,300,-80,'#d9a520',4)}
 <g transform="translate(640 112)"><circle r="12" fill="#fbf6ea"/><path d="M-30 0h-40" stroke="#fff" stroke-width="5" stroke-dasharray="6 8"/></g>
 <g font-family="Nunito Sans,sans-serif" font-weight="800"><rect x="20" y="20" width="190" height="70" rx="14" fill="rgba(20,12,6,.75)"/><text x="40" y="66" font-size="38" fill="#f6eedb">2.</text><text x="90" y="52" font-size="16" fill="#cdbb9a">Platz</text><text x="90" y="74" font-size="16" fill="#cdbb9a">von 6</text>
 <rect x="990" y="20" width="190" height="70" rx="14" fill="rgba(20,12,6,.75)"/><text x="1010" y="52" font-size="16" fill="#cdbb9a">Runde</text><text x="1010" y="78" font-size="26" fill="#f6eedb">2 / 3</text>
 <rect x="530" y="520" width="140" height="80" rx="16" fill="rgba(20,12,6,.75)"/><g transform="translate(570 560) scale(.9)">${dieSVG(0,0,-10,5)}</g><text x="600" y="555" font-size="14" fill="#cdbb9a">Item</text><text x="600" y="576" font-size="15" fill="#f6eedb">Würfelbombe</text></g>
 </svg></div>
 <p class="banner">Konzeptbild – noch nicht spielbar. Die Idee: Ein Kart-Rennen im Mario-Kart-Stil, aber mit eigener Welt. Spielzeugautos rasen über den Spieltisch, zwischen Brettspielen, Würfeln und Karten.</p>
 <div class="cards3">
  <div class="info"><h3>Strecken</h3><ul><li>Küchentisch: rund um das Race-&amp;-Roll-Brett</li><li>Kinderzimmer-Teppich mit Bauklotz-Rampen</li><li>Picknickdecke im Garten</li><li>Schachbrett-Labyrinth</li></ul></div>
  <div class="info"><h3>Items aus der Spielkiste</h3><ul><li>Würfelbombe: rollt nach vorne</li><li>Spielfigur-Rakete: sucht den Ersten</li><li>Karten-Schild: blockt einen Treffer</li><li>Brezel-Boost: kurzer Turbo</li><li>Honig-Fleck: macht hinten langsam</li></ul></div>
  <div class="info"><h3>Modi</h3><ul><li>Rennen über 3 Runden, bis zu 6 Fahrer</li><li>Kampf-Arena auf dem Spielbrett</li><li>Zeitfahren mit Bestenliste</li><li>Bots leicht / mittel / schwer für leere Plätze</li></ul></div>
  <div class="info"><h3>Ehrliche Einschätzung</h3><ul><li>Viel aufwendiger als die Brettspiele: Fahrphysik, 3D-Grafik, Echtzeit-Server</li><li>Technik: Three.js im Browser und ein WebSocket-Server</li><li>Sinnvoll als Phase 2, wenn die Klassiker laufen und Spieler da sind</li></ul></div>
 </div></div></div>`;
 $('#back').onclick=()=>{location.hash='lobby';lobby()};scrollTo(0,0)}

/* ===== Router ===== */
function route(){const h=location.hash.slice(1);if(h==='rallye')rallye();else lobby(h==='raeume')}
addEventListener('hashchange',route);route();
addMsg(null,'Willkommen am Spieltisch! Hier chattest du mit deinen Mitspielern.',1);
}
