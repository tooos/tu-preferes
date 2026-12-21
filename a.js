const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const KEY='tournoi-v6',PKEY='tournoi-photos-v2';
const PAL=[['#ff5a4e','#fff'],['#ffc52e','#1a1a1a'],['#3d5afe','#fff'],['#12b886','#fff'],['#ff7ab6','#1a1a1a'],['#7c4dff','#fff'],['#ff922b','#1a1a1a'],['#22b8cf','#1a1a1a'],['#94d82d','#1a1a1a'],['#e64980','#fff']];
const sample=['Paris','Rome','Tokyo','New York','Le Caire','Lisbonne','Marrakech','Berlin','Séoul','Mexico','Istanbul','Londres','Barcelone','Bangkok','Rio','Phnom Penh','Hanoï','Oslo','Lima','Dakar','Sydney','Montréal','Athènes','Kyoto'];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let S=null,hist=[],photos={},tab='duel',draft=[],llMode=false,busy=false,lastLabel='',celebrated=false;
const parse=t=>t.split(/[\n,]+/).map(s=>s.trim()).filter(Boolean);
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const rname=n=>n===1?'Finale':n===2?'Demi-finales':n===4?'Quarts de finale':n===8?'Huitièmes de finale':n===16?'Seizièmes de finale':(n*2)+'es de finale';
const pairs=l=>{const m=[];for(let i=0;i+1<l.length;i+=2)m.push({a:l[i],b:l[i+1],w:null});return m};
function col(n){const L=S?S.names:draft,i=L.indexOf(n);let h=0;if(i<0)for(const c of n)h=(h*31+c.charCodeAt(0))>>>0;return PAL[(i<0?h:i)%PAL.length]}
const photo=n=>photos[norm(n)];
const initial=n=>{const w=n.trim().split(/\s+/).filter(Boolean);return esc(w.length>1?[...w[0]][0].toUpperCase()+[...w[1]][0].toUpperCase():([...(w[0]||'?')][0]||'?').toUpperCase())};
const picHTML=n=>{const p=photo(n);return p?`<div class="pic" style="background-image:url('${p}')"></div>`:`<div class="pic">${initial(n)}</div>`};
const pl=(n,w)=>n>1?w+'s':w;
/* ---- Logique ---- */
const STD={2:'Finale',4:'Demi-finales',8:'Quarts de finale',16:'Huitièmes de finale',32:'Seizièmes de finale',64:'32es de finale',128:'64es de finale'};
const lab=(n,first)=>STD[n]||(first?'Premier tour':`Tour à ${n}`);
const winners=R=>R.m.length+(R.bye?1:0);
const p2=x=>{let p=1;while(p<x)p*=2;return p};
let llPref='first';try{llPref=localStorage.getItem('tp-llpref')||'first'}catch(e){}
const llNeed=R=>{const w=winners(R);if(w<2)return 0;if((S&&S.mode||'late')==='first')return R.first?p2(w)-w:0;return w%2};
const needLL=R=>llNeed(R)>0;
function mkRound(list,first){const sh=shuffle(list),m=pairs(sh);return{label:lab(list.length,first),first,m,bye:sh.length%2?sh[sh.length-1]:null,llm:[]}}
function newT(list){
S={names:list,mode:llPref,champ:null,rounds:[mkRound(list,true)]};
hist=[];lastLabel='';celebrated=false;llMode=false;
}
function advance(){
const R=S.rounds[S.rounds.length-1],win=R.m.map(x=>x.w).concat(R.bye?[R.bye]:[]),lose=R.m.map(x=>x.w===x.a?x.b:x.a);
if(win.length===1){S.champ=win[0];return}
const K=llNeed(R);
if(K>0){
const mk=R.llm||[];
if(mk.length>=K){R.lucky=shuffle(mk).slice(0,K);R.how=mk.length>K?'draw':'exact'}
else{R.lucky=mk.concat(shuffle(lose.filter(x=>!mk.includes(x))).slice(0,K-mk.length));R.how=mk.length?'mix':'auto'}
win.push(...R.lucky);
}
S.rounds.push(mkRound(win,false));
}
function current(){
if(!S||S.champ)return null;
const r=S.rounds.length-1,i=S.rounds[r].m.findIndex(x=>!x.w);
return i<0?null:[r,i];
}
const llLeft=()=>{const c=current();return c&&needLL(S.rounds[c[0]])?1:0};
function save(){
try{localStorage.setItem(KEY,JSON.stringify({S,hist:hist.slice(-300)}))}catch(e){}
try{localStorage.setItem(PKEY,JSON.stringify(photos))}catch(e){}
}
/* ---- Confettis ---- */
const cv=$('fx'),cx=cv.getContext('2d');let parts=[],raf=0;
function fit(){cv.width=innerWidth*devicePixelRatio;cv.height=innerHeight*devicePixelRatio}
addEventListener('resize',fit);fit();
function spawn(x,y,n,spd,up){
if(RM)return;
for(let i=0;i<n;i++){const a=up?-Math.PI/2+(Math.random()-.5)*1.6:Math.random()*Math.PI*2,v=spd*(.4+Math.random());
parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:Math.random()*6,vr:(Math.random()-.5)*.4,w:6+Math.random()*7,h:4+Math.random()*5,c:PAL[i%PAL.length][0],life:0,shape:Math.random()<.3})}
if(!raf)raf=requestAnimationFrame(tick);
}
function tick(){
const d=devicePixelRatio;cx.clearRect(0,0,cv.width,cv.height);
parts=parts.filter(p=>p.y<innerHeight+40&&p.life<420);
for(const p of parts){p.life++;p.vy+=.18;p.vx*=.99;p.vy*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;
cx.save();cx.translate(p.x*d,p.y*d);cx.rotate(p.r);cx.fillStyle=p.c;
if(p.shape){cx.beginPath();cx.arc(0,0,p.w*d/2.4,0,7);cx.fill()}else{cx.scale(1,Math.cos(p.life*.15));cx.fillRect(-p.w*d/2,-p.h*d/2,p.w*d,p.h*d)}
cx.restore()}
raf=parts.length?requestAnimationFrame(tick):0;
}
function party(){
if(RM)return;
let k=0;const go=()=>{spawn(Math.random()*innerWidth,-20,22,4,false);spawn(0,innerHeight*.7,18,15,true);spawn(innerWidth,innerHeight*.7,18,15,true);if(++k<14)setTimeout(go,220)};
go();
}
function burstAt(el){const r=el.getBoundingClientRect();spawn(r.left+r.width/2,r.top+r.height/3,40,9,false)}
