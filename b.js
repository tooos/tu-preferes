/* ---- Affichage ---- */
function show(){
const inT=!!S&&!$('setup').dataset.on;
$('setup').classList.toggle('hide',inT);
$('tools').classList.toggle('hide',!inT);
$('duel').classList.toggle('hide',!(inT&&tab==='duel'&&!S.champ));
$('champ').classList.toggle('hide',!(inT&&tab==='duel'&&S.champ));
$('bracket').classList.toggle('hide',!(inT&&(tab==='tab'||S.champ)));
$('tDuel').textContent=S&&S.champ?'Résultat':'Duels';
$('tDuel').setAttribute('aria-pressed',tab==='duel');$('tTab').setAttribute('aria-pressed',tab==='tab');
$('undo').disabled=!hist.length;$('undo').style.opacity=hist.length?1:.4;
}
function paint(el,n,side){
const [bg,fg]=col(n);el.style.background=bg;el.style.color=fg;el.className='pick';
el.innerHTML=`${picHTML(n)}<div class="nm">${esc(n)}</div><div class="side">${side}</div><div class="stamp">LUCKY LOSER</div>`;
el.setAttribute('aria-label',`Choisir ${n}`);
}
function banner(t,sub,dur=1250){
if(RM)return;
$('bantext').innerHTML=esc(t)+(sub?`<small>${esc(sub)}</small>`:'');
$('banner').classList.remove('hide');const d=$('bantext');d.style.animation='none';d.offsetWidth;d.style.animation='';
d.style.animationDuration=dur+'ms';clearTimeout(banner.t);banner.t=setTimeout(()=>$('banner').classList.add('hide'),dur);
}
function setLL(on){
llMode=on&&llLeft()>0;
$('llbtn').setAttribute('aria-pressed',llMode);$('arena').classList.toggle('llmode',llMode);
$('hint').textContent=llMode?'Mode lucky loser : choisis le gagnant, l\'autre est repêché. ↓ pour annuler':'Clique sur ton choix, ou flèches ← →';
}
function render(anim){
const c=current();
if(c){
const R=S.rounds[c[0]],m=R.m[c[1]];
$('rname').textContent=R.label;
$('prog').textContent=`Duel ${c[1]+1} sur ${R.m.length}`;
$('barfill').style.width=(c[1]/R.m.length*100)+'%';
paint($('pa'),m.a,'← Gauche');paint($('pb'),m.b,'Droite →');
if(anim){$('pa').classList.add('in');$('pb').classList.add('in')}
const left=llLeft();
$('llbar').classList.toggle('hide',!needLL(R));
$('llbtn').disabled=left<=0;
const n=(R.llm||[]).length,K=1;
$('llinfo').textContent=`${n} ${pl(n,'candidat')} pour ${K} ${pl(K,'place')} de lucky loser`+(n>K?' · tirage au sort entre eux à la fin du tour':n<K?' · sinon repêchage au hasard':'');
setLL(llMode);
const key=c[0]+R.label;
if(anim!==undefined&&key!==lastLabel){
const P=S.rounds[c[0]-1];
banner(R.label,P&&P.lucky?`Lucky loser ${P.how==='draw'?'tiré au sort':P.how==='auto'?'repêché au hasard':''} : ${P.lucky.join(', ')}`:needLL(R)?'Nombre impair : 1 place de lucky loser à gagner':'',P&&P.lucky?2600:1250);
}
lastLabel=key;
}else if(S.champ){
const w=S.champ,[bg,fg]=col(w);
$('cpic').style.background=bg;$('cpic').style.color=fg;$('cpic').innerHTML=picHTML(w);
$('cname').textContent=w;
$('cpath').textContent=`Vainqueur parmi ${S.names.length} participants. Son parcours :`;
$('path').innerHTML=S.rounds.flatMap(R=>R.m.filter(m=>m.w===w).map(m=>`<span><b>${esc(R.label)}</b> ${esc(m.a===w?m.b:m.a)}</span>`)).join('');
if(!celebrated&&anim!==undefined){celebrated=true;setTimeout(party,250)}
}
drawBracket(c);show();
}
function line(n,m,R){
const isLL=m.w&&m.w!==n&&(R.lucky?R.lucky.includes(n):(R.llm||[]).includes(n));
const cls=m.w?(m.w===n?'w':'l'):'';
return `<div class="${cls}" title="${esc(n)}"><i style="background:${col(n)[0]}"></i>${esc(n)}${isLL?'<span class="lltag">LL</span>':''}</div>`;
}
function drawBracket(c){
const ch=S.champ,cc=ch?col(ch)[0]:'';
$('btitle').textContent=ch?'Le tableau complet':'Le tableau';
$('cols').innerHTML=S.rounds.map((R,r)=>`<div class="col${R.kind==='rep'?' rep':''}"><h3>${esc(R.label)}</h3>`+
R.m.map((m,i)=>`<div class="m${c&&c[0]===r&&c[1]===i?' cur':''}${ch&&m.w===ch?' cp':''}" style="--cp:${cc}">${line(m.a,m,R)}${line(m.b,m,R)}</div>`).join('')+
(R.bye?`<div class="extra">${esc(R.bye)} : qualifié d'office (nombre impair)</div>`:'')+
(R.lucky&&R.lucky.length?`<div class="extra">Lucky loser ${R.how==='draw'?'tiré au sort':R.how==='auto'?'repêché au hasard':''} : ${R.lucky.map(esc).join(', ')}</div>`:'')+
`</div>`).join('')+(ch?`<div class="col"><h3>Champion</h3><div class="king" style="background:${cc};color:${col(ch)[1]}">${picHTML(ch)}${esc(ch)}</div></div>`:'');
}
function pick(s){
const c=current();if(!c||busy)return;
busy=true;
const win=s==='a'?$('pa'):$('pb'),lose=s==='a'?$('pb'):$('pa'),asLL=llMode&&llLeft()>0;
win.classList.remove('in');lose.classList.remove('in');
win.classList.add('won');lose.classList.add(asLL?'lucky':'lost');
burstAt(win);
setTimeout(()=>{
hist.push(JSON.stringify(S));
const R=S.rounds[c[0]],m=R.m[c[1]];m.w=s==='a'?m.a:m.b;
if(asLL){m.ll=true;R.llm=(R.llm||[]).concat(s==='a'?m.b:m.a)}
llMode=false;
if(R.m.every(x=>x.w))advance();
save();busy=false;render(true);
},RM?0:asLL?900:680);
}
function undo(){if(!hist.length||busy)return;S=JSON.parse(hist.pop());celebrated=!!S.champ;llMode=false;tab='duel';save();render(true)}
function updCount(){
const list=parse($('names').value),n=list.length;let P=1;while(P<n)P*=2;
draft=list;
$('count').textContent=n;
if(n<2)$('countinfo').textContent='participants (2 minimum)';
else{const steps=[];let k=n;if(k%2){steps.push(`premier tour impair : 1 nom tiré au sort passe directement`);k++}
while(k>2){const w=k/2;if(w%2){steps.push(`tour à ${k} : 1 lucky loser`);k=w+1}else k=w}
$('countinfo').textContent=steps.length?'participants · '+steps.join(' · '):'participants, aucun lucky loser nécessaire'}
$('chips').innerHTML=list.slice(0,80).map(x=>{const [bg,fg]=col(x),p=photo(x);return `<span class="chip"><b style="background-color:${bg};color:${fg};${p?`background-image:url('${p}')`:''}">${p?'':initial(x)}</b><span>${esc(x)}</span></span>`}).join('');
}
function start(){
const list=parse($('names').value),seen=new Set();let dup=null;
for(const x of list){const k=norm(x);if(seen.has(k))dup=x;seen.add(k)}
if(list.length<2){$('err').textContent='Il faut au moins 2 noms.';return}
if(dup){$('err').textContent='Ce nom apparaît deux fois : '+dup;return}
$('err').textContent='';delete $('setup').dataset.on;newT(list);tab='duel';save();render(true);window.scrollTo({top:0});
}
function toSetup(){const keep=S;$('names').value=S.names.join('\n');S=null;updCount();S=keep;$('setup').dataset.on='1';show()}
function shrink(file){return new Promise(res=>{
const img=new Image(),url=URL.createObjectURL(file);
img.onload=()=>{const s=Math.min(1,480/Math.max(img.width,img.height)),c=document.createElement('canvas');
c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.82))};
img.onerror=()=>{URL.revokeObjectURL(url);res(null)};img.src=url;
})}
$('photos').addEventListener('change',async e=>{
const keys=new Set(parse($('names').value).map(norm)),add=[];
for(const f of e.target.files){
const base=f.name.replace(/\.[^.]+$/,'').replace(/_+/g,' ').trim(),k=norm(base),d=await shrink(f);
if(!d)continue;photos[k]=d;
if(!keys.has(k)){add.push(base);keys.add(k)}
}
if(add.length)$('names').value=($('names').value.trim()?$('names').value.trim()+'\n':'')+add.join('\n');
e.target.value='';updCount();save();
});
$('names').addEventListener('input',updCount);
$('start').addEventListener('click',start);
$('pa').addEventListener('click',()=>pick('a'));
$('pb').addEventListener('click',()=>pick('b'));
$('llbtn').addEventListener('click',()=>setLL(!llMode));
$('undo').addEventListener('click',undo);
$('edit').addEventListener('click',toSetup);
$('edit2').addEventListener('click',toSetup);
$('again').addEventListener('click',()=>{newT(S.names);tab='duel';save();render(true);window.scrollTo({top:0})});
$('party').addEventListener('click',party);
$('tDuel').addEventListener('click',()=>{tab='duel';render()});
$('tTab').addEventListener('click',()=>{tab='tab';render()});
document.addEventListener('keydown',e=>{
if($('duel').classList.contains('hide'))return;
if(e.key==='ArrowLeft'){e.preventDefault();pick('a')}
else if(e.key==='ArrowRight'){e.preventDefault();pick('b')}
else if(e.key==='ArrowDown'){e.preventDefault();if(!busy)setLL(!llMode)}
else if((e.ctrlKey||e.metaKey)&&e.key==='z'){e.preventDefault();undo()}
});
try{photos=JSON.parse(localStorage.getItem(PKEY))||{}}catch(e){photos={}}
let saved=null;try{saved=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(saved&&saved.S&&saved.S.rounds){S=saved.S;hist=saved.hist||[];celebrated=!!S.champ;render()}
else{$('names').value=sample.join('\n');updCount();$('setup').dataset.on='1';show()}
