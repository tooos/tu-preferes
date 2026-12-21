/* ---- Affichage ---- */
function show(){
const inT=!!S&&!$('setup').dataset.on;
$('setup').classList.toggle('hide',inT);
$('tools').classList.toggle('hide',!inT);
$('duel').classList.toggle('hide',!(inT&&tab==='duel'&&!S.champ));
$('champ').classList.toggle('hide',!(inT&&tab==='duel'&&S.champ));
$('bracket').classList.toggle('hide',!(inT&&(tab==='tab'||S.champ)));
{const t=S&&S.champ?'Résultat':'Duels';$('tDuel').title=t;$('tDuel').setAttribute('aria-label',t)}
document.body.classList.toggle('ingame',inT);
$('tDuel').setAttribute('aria-pressed',tab==='duel');$('tTab').setAttribute('aria-pressed',tab==='tab');
document.body.classList.toggle('induel',inT&&tab==='duel');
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
function howTxt(R){const p=R.lucky.length>1;return R.how==='draw'?(p?' tirés au sort':' tiré au sort'):R.how==='auto'?(p?' repêchés au hasard':' repêché au hasard'):R.how==='mix'?' (complétés au hasard)':''}
function render(anim){
const c=current();
if(c){
const R=S.rounds[c[0]],m=R.m[c[1]];
$('rname').textContent=R.label;
let soon='';if(!needLL(R)&&S.mode!=='first'){let k=winners(R);while(k>2){if((k/2)%2){soon=`Lucky loser au tour à ${k}`;break}k=k/2}}
$('prog').innerHTML=`Duel ${c[1]+1} sur ${R.m.length}`+(soon?`<span class="llsoon">${soon}</span>`:'');
$('barfill').style.width=(c[1]/R.m.length*100)+'%';
$('mesh').style.setProperty('--ca',col(m.a)[0]);$('mesh').style.setProperty('--cb',col(m.b)[0]);
paint($('pa'),m.a,'← Gauche');paint($('pb'),m.b,'Droite →');
if(anim){$('pa').classList.add('in');$('pb').classList.add('in')}
const left=llLeft();
$('llbar').classList.toggle('hide',!needLL(R));
$('llbtn').disabled=left<=0;
const n=(R.llm||[]).length,K=llNeed(R);
$('llinfo').textContent=`${n} ${pl(n,'candidat')} pour ${K} ${pl(K,'place')} de lucky loser`+(n>K?' · tirage au sort entre eux à la fin du tour':n<K?' · sinon repêchage au hasard':'');
setLL(llMode);
const key=c[0]+R.label;
if(anim!==undefined&&key!==lastLabel){
const P=S.rounds[c[0]-1];
const K2=llNeed(R);banner(R.label,P&&P.lucky?`${pl(P.lucky.length,'Lucky loser')}${howTxt(P)} : ${P.lucky.join(', ')}`:K2?`${K2} ${pl(K2,'place')} de lucky loser à gagner`:'',P&&P.lucky?2600:1250);
}
lastLabel=key;
}else if(S.champ){
const w=S.champ,[bg,fg]=col(w);
$('cpic').style.background=bg;$('cpic').style.color=fg;$('cpic').innerHTML=picHTML(w);
$('cname').textContent=w;$('mesh').style.setProperty('--ca',bg);$('mesh').style.setProperty('--cb',col(S.names[(S.names.indexOf(w)+3)%S.names.length])[0]);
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
let showNext=false;
const EYE='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYEOFF='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.6 5.1A10.5 10.5 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.6 3.4M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>';
function futureCols(){
const L=S.rounds[S.rounds.length-1];let k=winners(L)+llNeed(L),h='';
while(k>=2){const m=k/2;h+=`<div class="col fut"><h3>${esc(lab(k,false))}</h3>`+Array.from({length:m},()=>`<div class="m ph fut"><div><i></i><s></s></div><div><i></i><s></s></div></div>`).join('')+`</div>`;k=m}
return h+`<div class="col fut"><h3>Champion</h3><div class="m ph fut king0"><b>?</b></div></div>`;
}
function drawBracket(c){
const ch=S.champ,cc=ch?col(ch)[0]:'';
$('btitle').textContent=ch?'Le tableau complet':'Le tableau';
$('tnext').classList.toggle('hide',!!ch);$('tnextl').classList.toggle('hide',!!ch);
$('tnext').setAttribute('aria-pressed',showNext);$('tnext').innerHTML=showNext?EYE:EYEOFF;
const lb=showNext?'Cacher les prochains duels':'Montrer les prochains duels';$('tnext').title=lb;$('tnext').setAttribute('aria-label',lb);
$('tnextl').textContent=showNext?'Prochains duels visibles':'Prochains duels cachés';
const all=ch||showNext;
$('cols').innerHTML=S.rounds.map((R,r)=>{
const vis=R.m.map((m,i)=>all||m.w||(c&&c[0]===r&&c[1]===i));
return `<div class="col"><h3>${esc(R.label)}</h3>`+
R.m.map((m,i)=>vis[i]?`<div class="m${c&&c[0]===r&&c[1]===i?' cur':''}${ch&&m.w===ch?' cp':''}" style="--cp:${cc}">${line(m.a,m,R)}${line(m.b,m,R)}</div>`:`<button class="m ph" aria-label="Afficher les duels"><div><i></i><s></s></div><div><i></i><s></s></div><span>Afficher les duels</span></button>`).join('')+

(R.bye?`<div class="extra">${esc(R.bye)} : qualifié d'office (nombre impair)</div>`:'')+
(R.lucky&&R.lucky.length?`<div class="extra">${pl(R.lucky.length,'Lucky loser')}${howTxt(R)} : ${R.lucky.map(esc).join(', ')}</div>`:'')+
`</div>`}).join('')+(ch?'':futureCols())+(ch?`<div class="col"><h3>Champion</h3><div class="king" style="background:${cc};color:${col(ch)[1]}">${picHTML(ch)}${esc(ch)}</div></div>`:'');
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
let wasPerfect=null;
function updCount(){
const list=parse($('names').value),n=list.length;
draft=list;
$('count').textContent=n;
const T=[2,4,8,16,32,64,128],perfect=T.includes(n),next=T.find(t=>t>n),prev=T.filter(t=>t<n).pop()||0;
const tgt=perfect?n:next;
$('rnext').textContent=tgt||'–';
$('rlab').textContent=perfect?'palier atteint':'prochain palier';
$('rfill').style.strokeDashoffset=314.16*(1-(perfect?1:tgt?Math.max(.03,n/tgt):1));
$('meter').classList.toggle('perfect',perfect);
$('start').classList.toggle('ready',perfect);
$('startlbl').textContent=perfect?'Tableau parfait, on lance !':'Mélanger et lancer';
if(perfect&&wasPerfect===false){const b=$('start');b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');burstAt(b)}
wasPerfect=perfect;
$('startsub').textContent=n<2?'2 noms minimum':perfect?`${n} noms · aucun lucky loser`:next?`${n} noms · encore ${next-n} pour ${next}`:`${n} noms`;
const steps=[];let k=n,bye=false,firstK=0;
if(n>=2){if(k%2){bye=true;k++}while(k>2){const w=k/2;if(w%2){steps.push(k);k=w+1}else k=w}}
if(n>=2&&!perfect){const w1=Math.ceil(n/2);firstK=p2(w1)-w1}
const mode=llPref,hasLL=mode==='first'?firstK>0:steps.length>0;
if(n<2){$('countinfo').textContent='Il en faut au moins 2.';$('tierhint').textContent=''}
else if(perfect){$('countinfo').innerHTML='Tableau parfait : aucun lucky loser.';$('tierhint').innerHTML=`On démarre en <b>${lab(n,true).toLowerCase()}</b>, puis chaque tour divise le tableau par 2.`}
else{
const plus=next?next-n:0,minus=prev>=4?n-prev:0;
$('countinfo').innerHTML=next?`Encore <b>${plus}</b> ${pl(plus,'nom')} pour un tableau parfait de ${next}.`:'Au-delà de 128, le tableau ne peut plus être parfait.';
$('tierhint').innerHTML=(minus?`Ou retires-en <b>${minus}</b> pour tomber à ${prev}.`:'')+(bye?' Nombre impair : un nom tiré au sort passe directement le premier tour.':'');
}
const ls=$('llsum');
ls.classList.toggle('hide',!(n>=2&&!perfect));
ls.innerHTML=!hasLL?'En l\'état : <b>aucun lucky loser</b> nécessaire.':mode==='first'?`En l'état : <b>${firstK} lucky ${pl(firstK,'loser')}</b> repêché${firstK>1?'s':''} dès le 1er tour.`:`En l'état : <b>${steps.length} lucky ${pl(steps.length,'loser')}</b>, ${steps.length>1?'aux tours':'au tour'} à ${steps.map(t=>`<b>${t}</b>`).join(', ')}.`;
$('llcard').classList.toggle('hide',!(firstK>0||steps.length>0));
document.querySelectorAll('#llseg button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.m===mode));
$('llwhere').innerHTML=mode==='first'?(firstK?`Au 1er tour, ${firstK} ${pl(firstK,'perdant')} ${firstK>1?'sont repêchés':'est repêché'} pour former un tableau de ${p2(Math.ceil(n/2))}. Idéal pour ceux tombés trop tôt contre un gros morceau.`:'Avec ce nombre, aucun repêchage au 1er tour n\'est nécessaire.'):(steps.length?`Un perdant est repêché seulement quand un tour tombe impair (${steps.map(t=>`<b>tour à ${t}</b>`).join(', ')}).`:'Avec ce nombre, aucun tour ne tombe impair.');
const cnt={};list.forEach(x=>{const k=norm(x);cnt[k]=(cnt[k]||0)+1});
const dups=Object.keys(cnt).filter(k=>cnt[k]>1);
const raw=$('names').value;
$('hl').innerHTML=raw.split(/([\n,])/).map(t=>/^[\n,]$/.test(t)?esc(t):(t.trim()&&cnt[norm(t)]>1?t.replace(/^(\s*)(.*?)(\s*)$/s,(m,a,x,z)=>esc(a)+'<mark>'+esc(x)+'</mark>'+esc(z)):esc(t))).join('')+'\n ';
syncHL();
const de=$('duperr');de.classList.toggle('hide',!dups.length);
if(dups.length){const shown=dups.map(k=>{const orig=list.find(x=>norm(x)===k);return `<b>${esc(orig)}</b> (×${cnt[k]})`});de.innerHTML=`${dups.length>1?'Doublons':'Doublon'} : ${shown.join(', ')}. Retire-${dups.length>1?'les':'le'} pour lancer.`}
$('start').disabled=dups.length>0||n<2;$('start').style.opacity=$('start').disabled?.5:1;
$('chips').innerHTML=list.slice(0,80).map(x=>{const [bg,fg]=col(x),p=photo(x);return `<span class="chip${cnt[norm(x)]>1?' dup':''}"><b style="background-color:${bg};color:${fg};${p?`background-image:url('${p}')`:''}">${p?'':initial(x)}</b><span>${esc(x)}</span></span>`}).join('');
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
function syncHL(){const t=$('names'),h=$('hl');h.style.height=t.offsetHeight+'px';h.scrollTop=t.scrollTop}
$('names').addEventListener('scroll',syncHL);
new ResizeObserver(syncHL).observe($('names'));
document.querySelectorAll('#llseg button').forEach(x=>x.addEventListener('click',()=>{llPref=x.dataset.m;try{localStorage.setItem('tp-llpref',llPref)}catch(e){}updCount()}));
$('start').addEventListener('click',start);
$('pa').addEventListener('click',()=>pick('a'));
$('pb').addEventListener('click',()=>pick('b'));
$('llbtn').addEventListener('click',()=>setLL(!llMode));
$('undo').addEventListener('click',undo);
$('edit').addEventListener('click',()=>{if(S&&!S.champ&&hist.length){$('quit').classList.remove('hide');$('qno').focus()}else quitT()});
function quitT(){$('quit').classList.add('hide');const names=S.names;S=null;hist=[];try{localStorage.removeItem(KEY)}catch(e){}$('names').value=names.join('\n');updCount();$('setup').dataset.on='1';show();window.scrollTo({top:0})}
$('qno').addEventListener('click',()=>$('quit').classList.add('hide'));
$('qyes').addEventListener('click',quitT);
$('quit').addEventListener('click',e=>{if(e.target.id==='quit')$('quit').classList.add('hide')});
$('edit2').addEventListener('click',toSetup);
$('again').addEventListener('click',()=>{newT(S.names);tab='duel';save();render(true);window.scrollTo({top:0})});
$('party').addEventListener('click',party);
$('tDuel').addEventListener('click',()=>{tab='duel';render()});
$('tnext').addEventListener('click',()=>{showNext=!showNext;drawBracket(current())});
$('cols').addEventListener('click',e=>{if(e.target.closest('.ph')){showNext=true;drawBracket(current());const t=$('tnext');t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop')}});
$('tTab').addEventListener('click',()=>{tab='tab';render()});
document.addEventListener('keydown',e=>{
if(!$('quit').classList.contains('hide')){if(e.key==='Escape')$('quit').classList.add('hide');return}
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
