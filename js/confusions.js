/* Confusions (v1.70.0, coach request 10): groups of words Shay mixes up, shown together with a meaning and a very short example,
   a game on top (words he misses come back more often) and his own groups. Built-in groups: data/confusions.js (CONF).
   Own groups and the per-word score live in localStorage (KEY-conf) and in the backup (`confusions`). Loaded after ui.js. */
const CFKEY=KEY+'-conf';
let cf={custom:[],st:{},arch:[]},cfView='list',cfG=null,cfQ=null,cfPick=[],cfRound=null,cfConfirm=null;
try{const d=JSON.parse(localStorage.getItem(CFKEY)||'{}');if(d&&typeof d==='object'){cf.custom=Array.isArray(d.custom)?d.custom:[];cf.st=d.st&&typeof d.st==='object'?d.st:{};cf.arch=Array.isArray(d.arch)?d.arch.filter(x=>typeof x==='string'):[]}}catch(e){}
const saveCf=()=>{try{localStorage.setItem(CFKEY,JSON.stringify(cf))}catch(e){}};
const confBackup=()=>({custom:cf.custom.map(g=>g.w.map(x=>x.es)),score:cf.st,archived:cf.arch});
const allGroups=()=>CONF.concat(cf.custom);
/* v1.76.0: a group Shay has figured out can be archived: it leaves the list and the game and waits in a closed section at the bottom (Restore brings it back). */
const cfArch=g=>cf.arch.includes(g.id),activeGroups=()=>allGroups().filter(g=>!cfArch(g)),archivedGroups=()=>allGroups().filter(cfArch);
const cfGroupHtml=(g,arch)=>'<section class="cfg"><div class="cfh"><h3>'+g.w.map(x=>esc(x.es)).join(' / ')+'</h3>'+cpyBtn(g.w.map(x=>x.es).join(' / ')+g.w.filter(x=>x.ex).map(x=>'\n'+x.ex).join(''),'Copy this group in Spanish')+'</div>'
  +g.w.map(x=>'<div class="mpair">'+spkBtn('cfsay','Hear '+esc(x.es),' data-s="'+esc(x.es)+'"')+'<span><b>'+esc(x.es)+'</b> '+esc(x.en)+(x.ex?'<small>'+esc(x.ex)+(x.exen?' — '+esc(x.exen):'')+'</small>':'')+'</span></div>').join('')
  +'<button type="button" class="cfarch" data-g="'+esc(g.id)+'" data-a="'+(arch?0:1)+'">'+(arch?'Restore to the list':'I figured it out · archive')+'</button>'
  +(g.mine?'<button type="button" class="cfdel" data-g="'+esc(g.id)+'">Remove my group</button>':'')+'</section>';
const cfBlank=(ex,es)=>{const re=new RegExp('(^|[^\\p{L}])'+reEsc(es)+'(?=[^\\p{L}]|$)','iu');return re.test(ex)?ex.replace(re,'$1____'):null};
const cfStat=es=>cf.st[es]||(cf.st[es]={ok:0,bad:0});
const cfShuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function cfBody(h){$('cfBody').innerHTML=h}
function cfList(){cfView='list';cfConfirm=null;
 const G=activeGroups(),AR=archivedGroups(),miss=G.reduce((n,g)=>n+g.w.filter(x=>cfStat(x.es).bad>cfStat(x.es).ok).length,0);
 cfBody('<p class="hint">Words that look or sound alike, side by side. Learn the difference, then play.</p>'
 +(G.length?'<button type="button" class="pri wide" id="cfPlay">Play the game</button>':'<p class="hint">All groups are archived. Restore one below to play.</p>')
 +'<button type="button" class="wide" id="cfAdd" style="margin-top:8px">Mark a new confusion</button>'
 +(()=>{const f=confusingList();return f.length?'<section class="cfg"><h3>Marked by you</h3>'+f.map(x=>'<div class="mpair"><span><b>'+esc(x.es)+'</b> '+esc(x.en)+(x.mixedWith.length?'<small>you picked: '+esc(x.mixedWith.join(', '))+'</small>':'')+'</span></div>').join('')+'</section>':''})()
 +(miss?'<p class="hint">'+miss+' word'+(miss>1?'s':'')+' you still mix up: they come back more often in the game.</p>':'')
 +G.map(g=>cfGroupHtml(g,false)).join('')
 +(AR.length?'<details class="cfarchive"><summary>Archived · '+AR.length+'</summary>'+AR.map(g=>cfGroupHtml(g,true)).join('')+'</details>':''))}
function cfPickQ(){
 const flat=[];for(const g of activeGroups())for(const w of g.w)flat.push({g,w});
 const wt=flat.map(o=>{const s=cfStat(o.w.es);return(1+2*s.bad)/(1+s.ok)*(cfRound.last===o.w.es?.05:1)});
 let r=Math.random()*wt.reduce((a,b)=>a+b,0),k=0;for(;k<flat.length-1;k++){r-=wt[k];if(r<=0)break}
 const {g,w}=flat[k],bl=w.ex?cfBlank(w.ex,w.es):null,fmt=bl&&Math.random()<.5?'phrase':'meaning';
 return{g,w,fmt,bl,opts:cfShuffle(g.w),done:false}}
/* v1.75.0: one event per game (result = right of asked, ms = how long, extra = missed words, quit = stopped early). */
function cfGameEnd(quit){if(!cfRound||cfRound.logged||!cfRound.n)return;cfRound.logged=true;logEv('conf_game',{result:cfRound.right+'/'+cfRound.n,ms:Date.now()-(cfRound.t0||Date.now()),extra:{right:cfRound.right,asked:cfRound.n,missed:[...new Set(cfRound.missed)],quit:quit?1:0}});save()}
function cfNext(){
 if(cfRound.n>=cfRound.total){cfView='end';cfGameEnd(false);cfBody('<div class="pcard"><h3>'+cfRound.right+' of '+cfRound.total+' right</h3><p class="hint">'+(cfRound.right===cfRound.total?'Clean round.':'The words you missed will come back more often.')+'</p><button type="button" class="pri wide" id="cfAgain">Play again</button><button type="button" class="wide" id="cfBack" style="margin-top:8px">All groups</button></div>');$('cfAgain').focus();return}
 cfQ=cfPickQ();cfQ.t=Date.now();cfRound.last=cfQ.w.es;cfView='game';
 const p=cfQ.fmt==='phrase'?'<p class="cfq big">'+esc(cfQ.bl)+'</p><p class="hint">'+esc(cfQ.w.exen||'')+'</p><p class="hint">Which word fits?</p>':'<p class="cfq big">'+esc(cfQ.w.en)+'</p><p class="hint">Which Spanish word is this?</p>';
 cfBody('<div class="pcard"><p class="hint" id="cfProg">Question '+(cfRound.n+1)+' of '+cfRound.total+'</p>'+p
  +'<div class="opts" id="cfOpts">'+cfQ.opts.map((o,i)=>'<button type="button" data-i="'+i+'">'+esc(o.es)+'</button>').join('')+'</div>'
  +'<p class="hint" id="cfFb" role="status" aria-live="polite"></p><div id="cfAfter" class="hide"><button type="button" class="pri wide" id="cfNextB">Next</button></div>'
  +'<button type="button" class="wide" id="cfQuit" style="margin-top:8px">Stop</button></div>');
 $('cfOpts').firstChild.focus({preventScroll:true})}
function cfAnswer(i){if(!cfQ||cfQ.done)return;cfQ.done=true;const pick=cfQ.opts[i],ok=pick.es===cfQ.w.es,s=cfStat(cfQ.w.es);
 if(ok){s.ok++;cfRound.right++}else{s.bad++;cfRound.missed.push(cfQ.w.es)}cfRound.n++;
 if(!ok&&cfRound.extra<4){cfRound.extra++;cfRound.total++}
 saveCf();logEv('conf_answer',{item:cfQ.w.es,result:ok?'k':'w',ms:Date.now()-(cfQ.t||Date.now()),extra:{g:cfQ.g.id,fmt:cfQ.fmt,...(ok?{}:{picked:pick.es})}});save();
 [...$('cfOpts').children].forEach((b,j)=>{b.disabled=true;if(cfQ.opts[j].es===cfQ.w.es)b.classList.add('right');else if(j===i)b.classList.add('wrong')});
 $('cfFb').innerHTML=(ok?'Right. ':'Not quite. ')+'<b>'+esc(cfQ.w.es)+'</b> = '+esc(cfQ.w.en)+(ok?'':'. You picked <b>'+esc(pick.es)+'</b> = '+esc(pick.en))+(cfQ.w.ex?'<br>'+esc(cfQ.w.ex)+(cfQ.w.exen?' — '+esc(cfQ.w.exen):''):'');
 show('cfAfter',true);$('cfNextB').focus({preventScroll:true})}
function cfAddView(){cfView='add';cfConfirm=null;
 cfBody('<div class="pcard"><label for="cfSearch" class="lbl">Pick two or more words you mix up</label><input id="cfSearch" class="field" type="search" placeholder="Spanish or English" autocomplete="off"><div id="cfRes" class="cfres"></div><p class="hint">Chosen:</p><div class="chips" id="cfChosen"></div><p class="hint" id="cfErr" role="alert"></p>'
 +'<button type="button" class="pri wide" id="cfSave">Save this confusion</button><button type="button" class="wide" id="cfCancel" style="margin-top:8px">Cancel</button></div>');cfPaint();$('cfSearch').focus()}
function cfPaint(){const q=norm($('cfSearch').value);
 const res=q?W.filter(w=>score(w,q)>=0&&!cfPick.includes(w.i)).sort((a,b)=>score(a,q)-score(b,q)||a.i-b.i).slice(0,6):[];
 $('cfRes').innerHTML=res.map(w=>'<button type="button" class="cfpick" data-i="'+w.i+'">'+esc(w.es)+' <small>'+esc(w.en)+'</small></button>').join('');
 $('cfChosen').innerHTML=cfPick.map(i=>'<button type="button" aria-pressed="true" data-x="'+i+'">'+esc(W[i].es)+' ✕</button>').join('')||'<span class="hint">None yet</span>'}
function cfSaveGroup(){if(cfPick.length<2){$('cfErr').textContent='Pick at least two words.';$('cfSearch').setAttribute('aria-invalid','true');return}
 const w=cfPick.map(i=>{const e=EXS[i],x={es:W[i].es,en:W[i].en};if(e&&cfBlank(e.es,W[i].es)){x.ex=e.es;x.exen=e.en}return x});
 cf.custom.push({id:'my'+Date.now(),mine:true,w});saveCf();logEv('conf_add',{extra:{words:w.map(x=>x.es)}});save();cfPick=[];cfList()}
function renderConf(){if(cfView==='game'||cfView==='end'||cfView==='add')cfView='list';cfList()}
const cfEl=$('cfBody');
cfEl.addEventListener('click',e=>{const t=e.target,b=t.closest('button');if(!b)return;
 if(b.classList.contains('cfsay')){logEv('audio',{extra:{conf:1}});save();speakText(b.dataset.s);return}
 if(b.id==='cfPlay'||b.id==='cfAgain'){cfRound={n:0,right:0,total:8,extra:0,last:null,t0:Date.now(),missed:[]};cfNext();return}
 if(b.id==='cfNextB'){cfNext();return}
 if(b.id==='cfQuit'||b.id==='cfBack'||b.id==='cfCancel'){if(b.id==='cfQuit')cfGameEnd(true);cfList();return}
 if(b.id==='cfAdd'){cfPick=[];cfAddView();return}
 if(b.id==='cfSave'){cfSaveGroup();return}
 if(b.closest('#cfOpts')){cfAnswer(+b.dataset.i);return}
 if(b.classList.contains('cfpick')){if(cfPick.length<6)cfPick.push(+b.dataset.i);$('cfSearch').value='';$('cfErr').textContent='';cfPaint();$('cfSearch').focus();return}
 if(b.dataset.x!==undefined){cfPick=cfPick.filter(i=>i!==+b.dataset.x);cfPaint();return}
 if(b.classList.contains('cfarch')){const id=b.dataset.g,on=b.dataset.a==='1';cf.arch=cf.arch.filter(x=>x!==id);if(on)cf.arch.push(id);saveCf();logEv('conf_archive',{item:id,result:on?'on':'off'});save();cfList();return}
 if(b.classList.contains('cfdel')){if(cfConfirm!==b.dataset.g){cfConfirm=b.dataset.g;b.textContent='Tap again to remove';return}cf.custom=cf.custom.filter(g=>g.id!==b.dataset.g);cfConfirm=null;saveCf();cfList()}});
cfEl.addEventListener('input',e=>{if(e.target.id==='cfSearch')cfPaint()});
