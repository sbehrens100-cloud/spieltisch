
/* ===== Gedrechselte Schachfiguren als SVG (eigene Silhouetten, Holz-Look) ===== */
const CHESS_DEFS=`<defs>
<linearGradient id="cwW" x1="0" x2="1"><stop offset="0" stop-color="#c9b48c"/><stop offset=".3" stop-color="#fbf3df"/><stop offset=".55" stop-color="#eadbb9"/><stop offset="1" stop-color="#9c8660"/></linearGradient>
<linearGradient id="cwB" x1="0" x2="1"><stop offset="0" stop-color="#2a1b11"/><stop offset=".3" stop-color="#6a4a33"/><stop offset=".55" stop-color="#3b271a"/><stop offset="1" stop-color="#0e0804"/></linearGradient>
<radialGradient id="ctW" cx=".4" cy=".35"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#b6a07a"/></radialGradient>
<radialGradient id="ctB" cx=".4" cy=".35"><stop offset="0" stop-color="#7a5a42"/><stop offset="1" stop-color="#150c06"/></radialGradient>
</defs>`;
// Halbprofile (x>=50 ist Spiegel): Punkte [x,y] von unten (Fuß) nach oben
const CH_PROFILE={
 p:[[50,118],[82,118],[84,110],[70,104],[64,96],[66,78],[60,70],[70,58],[66,44],[50,38]],
 r:[[50,118],[84,118],[86,108],[72,102],[70,56],[80,50],[80,22],[72,22],[72,32],[62,32],[62,22],[50,22]],
 b:[[50,118],[84,118],[86,108],[72,102],[66,94],[68,74],[62,66],[72,52],[70,34],[58,22],[50,16]],
 q:[[50,118],[86,118],[88,108],[74,102],[68,94],[70,70],[62,60],[74,48],[82,30],[74,26],[70,36],[62,34],[60,22],[50,16]],
 k:[[50,118],[86,118],[88,108],[74,102],[68,94],[70,70],[62,60],[74,48],[76,34],[66,30],[58,34],[54,24],[50,22]],
 n:null};
function chPath(pts){const l=pts.map(([x,y])=>`${x},${y}`),r=pts.slice().reverse().map(([x,y])=>`${100-x},${y}`);return `M${l.join('L')}L${r.join('L')}Z`}
const KNIGHT='M30 118H72L74 108L64 102C64 90 68 82 74 74C82 66 84 56 80 46L76 30L68 36L62 24L54 32C42 36 30 46 28 58L30 68L40 62L44 68C36 78 34 88 36 102L28 108Z';
function chessSVG(p){const w=isW(p),t=p.toLowerCase(),g=w?'url(#cwW)':'url(#cwB)',tg=w?'url(#ctW)':'url(#ctB)',st=w?'#6b5a40':'#000';
 const body=t==='n'?`<path d="${KNIGHT}" fill="${g}" stroke="${st}" stroke-width="1.5"/><circle cx="64" cy="44" r="2.6" fill="${w?'#333':'#ddd'}"/><path d="M40 60l-6 4" stroke="${st}" stroke-width="2"/>`:`<path d="${chPath(CH_PROFILE[t])}" fill="${g}" stroke="${st}" stroke-width="1.5" stroke-linejoin="round"/>`;
 const top={p:`<circle cx="50" cy="36" r="11" fill="${tg}" stroke="${st}" stroke-width="1.5"/>`,
  r:``,b:`<circle cx="50" cy="12" r="5" fill="${tg}" stroke="${st}" stroke-width="1.5"/><path d="M50 26l8 14" stroke="${w?'#8a7452':'#000'}" stroke-width="2.5"/>`,
  q:`<circle cx="50" cy="12" r="6" fill="${tg}" stroke="${st}" stroke-width="1.5"/><circle cx="34" cy="24" r="4" fill="${tg}" stroke="${st}" stroke-width="1.2"/><circle cx="66" cy="24" r="4" fill="${tg}" stroke="${st}" stroke-width="1.2"/>`,
  k:`<path d="M50 2v20M41 10h18" stroke="${w?'#5a4830':'#000'}" stroke-width="6" stroke-linecap="round"/><path d="M50 2v20M41 10h18" stroke="${tg}" stroke-width="3.5" stroke-linecap="round"/>`,n:``}[t];
 return `<svg viewBox="0 0 100 124" class="cp">${CHESS_DEFS}<ellipse cx="52" cy="119" rx="24" ry="5" fill="rgba(0,0,0,.45)"/>${body}${top}<path d="M${t==='n'?'36':'50'} 112 Q50 108 ${t==='n'?'66':'82'} 112" fill="none" stroke="rgba(255,255,255,${w?'.6':'.25'})" stroke-width="2"/></svg>`}
