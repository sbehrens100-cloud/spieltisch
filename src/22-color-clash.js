
/* ===== Mau-Mau ===== */
const SUITS=[['h','♥',1],['k','♦',1],['p','♠',0],['x','♣',0]],SN={h:'Herz',k:'Karo',p:'Pik',x:'Kreuz'},SS={h:'♥',k:'♦',p:'♠',x:'♣'};
const RANKS=['7','8','9','10','B','D','K','A'];
function cardHTML(c,cls=''){const red=c.s==='h'||c.s==='k',s=SS[c.s]+'︎';const pic='BDK'.includes(c.r);
 return `<button class="card ${red?'r':''} ${cls}" aria-label="${SN[c.s]} ${c.r}"><span class="c1">${c.r}<br>${s}</span>${pic?`<span class="face">${c.r}</span>`:`<span class="mid">${s}</span>`}<span class="c2">${c.r}<br>${s}</span></button>`}
GAMEFN.maumau=(root,{diff,bots},api)=>{
 const P=[{...me,hand:[]},...bots.map(b=>({...b,bot:true,hand:[]}))];
 let deck=shuffle(SUITS.flatMap(([s])=>RANKS.map(r=>({s,r})))),pile=[],cur=0,wish=null,pend=0,drewThis=false,busy=false,mauOk=false,over=false;
 P.forEach(p=>p.hand=deck.splice(0,5));pile.push(deck.pop());
 root.innerHTML=`<div class="c3d" id="k3d"></div><div class="felt mm" id="mm2d"><div class="opps" id="mo"></div><div class="status" id="ms"><i></i><span></span></div>
  <div class="table-mid"><button class="card back" id="mdraw" aria-label="Karte ziehen"></button><div id="mtop"></div><div id="mwish"></div></div>
  <div class="wpctl"><button class="btn sm paper hidden" id="mkeep">Behalten & weiter</button><button class="btn hidden" id="mmau">Mau!</button></div>
  <div class="hand" id="mh"></div></div>`;
 const top=()=>pile[pile.length-1];
 function ok(c){const t=top();if(pend>0)return c.r==='7';if(c.r==='B')return t.r!=='B';if(wish)return c.s===wish;return c.s===t.s||c.r===t.r}
 function draw1(p){if(!deck.length){const t=pile.pop();deck=shuffle(pile);pile=[t];if(!deck.length)return false}p.hand.push(deck.pop());return true}
 function render(){const p=P[cur];
  $('#mo',root).innerHTML=P.slice(1).map((q,j)=>`<div class="opp ${cur===j+1?'cur':''}">${av(q)}<b>${esc(q.name)}</b><div class="mini">${'<span class="cb"></span>'.repeat(Math.min(q.hand.length,10))}</div><small>${q.hand.length} Karten</small></div>`).join('');
  $('#mtop',root).innerHTML=cardHTML(top());
  $('#mwish',root).innerHTML=wish?`<span class="wish">Wunsch: ${SN[wish]} ${SS[wish]}&#xFE0E;</span>`:pend?`<span class="wish">+${pend} ziehen!</span>`:'';
  $('#ms span',root).textContent=over?'Spiel vorbei':p.bot?`${p.name} ist am Zug…`:pend?`Lege eine 7 oder ziehe ${pend}`:drewThis?'Gezogene Karte legen oder behalten':'Du bist am Zug!';
  const mine=!p.bot&&!busy&&!over;
  $('#mh',root).innerHTML=P[0].hand.map((c,i)=>cardHTML(c,mine&&ok(c)&&(!drewThis||i===P[0].hand.length-1)?'ok':'no').replace('<button','<button data-i="'+i+'"')).join('');
  $$('#mh .card.ok',root).forEach(b=>b.onclick=()=>humanPlay(+b.dataset.i));
  $('#mdraw',root).disabled=!mine||drewThis;$('#mkeep',root).classList.toggle('hidden',!(mine&&drewThis));
  if(k3d){const okMask=P[0].hand.map((c,i)=>mine&&ok(c)&&(!drewThis||i===P[0].hand.length-1));k3d.update(P,cur,top(),okMask,drewThis,pend,wish);
   $('#ms',root).parentNode.querySelector('.table-mid').classList.add('hidden');$('#mh',root).classList.add('hidden');$('#mo',root).classList.add('hidden')}}
 function sortHand(){const o='hkpx';P[0].hand.sort((a,b)=>o.indexOf(a.s)-o.indexOf(b.s)||RANKS.indexOf(a.r)-RANKS.indexOf(b.r))}
 async function play(pi,i,ws){const p=P[pi],c=p.hand.splice(i,1)[0];pile.push(c);wish=null;
  if(c.r==='B'){wish=ws;addMsg(null,`${p.name} wünscht sich ${SN[ws]}.`,1)}
  let skip=false;if(c.r==='7')pend+=2;if(c.r==='8')skip=true;
  if(p.hand.length===1){if(p.bot){if(Math.random()<(diff==='easy'?.7:.95))addMsg(p,'Mau!')}}
  render();if(c.r==='7')stamp('+2');if(c.r==='8')stamp('Aussetzen!');
  if(!p.hand.length){over=true;render();stamp('Color Clash!');if(p.bot)say(p,'maumau');api.end(pi===0,pi===0?'Alle Karten weg – gewonnen!':`${esc(p.name)} hat zuerst alle Karten abgelegt.`);return}
  await advance(skip)}
 async function advance(skip){drewThis=false;cur=(cur+1+(skip?1:0))%P.length;render();await sleep(300);if(!api.alive()||over)return;
  if(P[cur].bot)botTurn()}
 async function humanPlay(i){const c=P[0].hand[i];if(!ok(c))return;
  if(c.r==='B'){modal(`<h2>Farbe wünschen</h2><div class="seg">${'hkpx'.split('').map(s=>`<button data-s="${s}" style="font-size:22px;color:${'hk'.includes(s)?'#b8352b':'#222'}">${SS[s]}&#xFE0E; ${SN[s]}</button>`).join('')}</div>`,b=>$$('[data-s]',b).forEach(x=>x.onclick=()=>{closeModal();go(x.dataset.s)}));$('#modal').dataset.lock=1}else go();
  async function go(ws){delete $('#modal').dataset.lock;busy=true;const left=P[0].hand.length-1;await play(0,i,ws);busy=false;
   if(left===1&&!over){mauOk=false;const mb=$('#mmau',root);mb.classList.remove('hidden');
    setTimeout(()=>{if(!api.alive()||over)return;mb.classList.add('hidden');if(!mauOk&&diff!=='easy'){const b=pick(bots);addMsg(b,'Du hast nicht „Mau“ gesagt! Strafkarte 😄');draw1(P[0]);sortHand();render()}},3200)}}}
 $('#mmau',root).onclick=()=>{mauOk=true;$('#mmau',root).classList.add('hidden');addMsg(me,'Mau!');stamp('Mau!')};
 $('#mdraw',root).onclick=async()=>{if(P[cur].bot||busy||drewThis||over)return;
  if(pend){const n=pend;pend=0;for(let k=0;k<n;k++)draw1(P[0]);sortHand();addMsg(null,`Du ziehst ${n} Karten.`,1);render();return advance(false)}
  draw1(P[0]);const c=P[0].hand[P[0].hand.length-1];if(ok(c)){drewThis=true;render()}else{sortHand();render();await sleep(400);advance(false)}};
 $('#mkeep',root).onclick=()=>{sortHand();advance(false)};
 function botChoose(p){const L=p.hand.map((c,i)=>[c,i]).filter(([c])=>ok(c));if(!L.length)return null;
  const cnt={};p.hand.forEach(c=>cnt[c.s]=(cnt[c.s]||0)+1);const bestSuit=Object.keys(cnt).filter(s=>p.hand.some(c=>c.s===s&&c.r!=='B')).sort((a,b)=>cnt[b]-cnt[a])[0]||pick('hkpx'.split(''));
  if(diff==='easy'){const [c,i]=pick(L);return [i,pick('hkpx'.split(''))]}
  const next=P[(cur+1)%P.length];let best,bs=-1e9;
  for(const [c,i] of L){let s=cnt[c.s]||0;if(c.r==='B')s=diff==='hard'&&p.hand.length>2?-20:-5;if(c.r==='7'||c.r==='8')s+=next.hand.length<=2?12:2;if(diff==='hard'&&c.r==='7'&&next===P[0])s+=3;s+=Math.random();if(s>bs){bs=s;best=i}}
  return [best,bestSuit]}
 async function botTurn(){const p=P[cur];await sleep(800+rnd(500));if(!api.alive()||over)return;
  let ch=botChoose(p);
  if(!ch){if(pend){const n=pend;pend=0;for(let k=0;k<n;k++)draw1(p);addMsg(null,`${p.name} zieht ${n} Karten.`,1);render();return advance(false)}
   draw1(p);render();await sleep(500);ch=botChoose(p);if(!ch||ch[0]!==p.hand.length-1){return advance(false)}}
  await play(cur,ch[0],ch[1])}
 let k3d=null;if(webglOK()){try{k3d=Cards3D($('#k3d',root),pk=>{if(pk.draw)$('#mdraw',root).click();else{const b=$(`#mh .card[data-i="${pk.i}"]`,root);if(b&&b.classList.contains('ok'))humanPlay(pk.i)}});$('#mm2d',root).classList.add('flat')}catch(e){console.warn('3D aus',e);k3d=null;$('#k3d',root).remove()}}
 sortHand();render();
};
