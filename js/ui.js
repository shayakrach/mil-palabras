/* Screen: everything that touches the page (cards, menu, charts, buttons, speech) and the start-up at the end. The rules live in engine.js. */
applyTheme();
const $=id=>document.getElementById(id);
const show=(id,on)=>$(id).classList.toggle('hide',!on);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function chips(el,items,val,set,after){el.innerHTML=items.map(([k,t])=>`<button type="button" data-k="${k}" aria-pressed="${String(k)===String(val)}">${t}</button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;const had=b===document.activeElement;set(k);after();const n=el.querySelector(`[data-k="${k}"]`);if(n&&had)n.focus()}}
const wIds=[['wDue','due'],['wNew','new'],['wLearn','learn']];
function applyTheme(){document.documentElement.style.colorScheme=theme==='auto'?'':theme;const mt=[...document.querySelectorAll('meta[name=theme-color]')];mt.forEach(m=>m.removeAttribute('media'));if(mt[0])mt[0].content=theme==='dark'||(theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches)?'#1a1411':'#fbf3ee';for(const m of mt.slice(1))m.remove()}
function syncW(){$('wReal').value=realP;$('wRealV').textContent=realP+'%';for(const [id,k] of wIds){$(id).value=pickW[k];$(id+'V').textContent=pickW[k]+'%'}}
function renderPickInfo(){const c=pickCalc(pool(),P().box,P().seen,true),t=[0,1,2].map(i=>c.lists[i].length&&c.w[i]>0?c.w[i]:0),T=t[0]+t[1]+t[2],pc=i=>T?Math.round(t[i]/T*100):0;
 $('pickInfo').textContent='Right now in Words: '+c.lists[0].length+' due, '+c.lists[1].length+' new, '+c.lists[2].length+' learning. Next card: due '+pc(0)+'%, new '+pc(1)+'%, learning '+pc(2)+'%. New words started today: '+newToday()+(capN?' of '+capN:'')+'.'}
for(const [id,k] of wIds){$(id).oninput=()=>{setW(k,+$(id).value);syncW();renderPickInfo()};$(id).onchange=()=>{logSettings();saveUI()}}
$('wReal').oninput=()=>{realP=+$('wReal').value;$('wRealV').textContent=realP+'%'};$('wReal').onchange=()=>{logSettings();saveUI()};
$('wReset').onclick=()=>{pickW={...DEF_W};realP=0;$('wReal').value=0;$('wRealV').textContent='0%';syncW();renderPickInfo();logSettings();saveUI()};
/* Settings explanations: the (i) button opens its note, one at a time; a tap elsewhere or Esc closes it. */
function closeTips(focus){for(const b of document.querySelectorAll('.info[aria-expanded=true]')){b.setAttribute('aria-expanded','false');$(b.getAttribute('aria-controls')).classList.add('hide');if(focus)b.focus()}}
document.addEventListener('click',e=>{const b=e.target.closest('.info');if(b){const was=b.getAttribute('aria-expanded')==='true';closeTips();if(!was){b.setAttribute('aria-expanded','true');$(b.getAttribute('aria-controls')).classList.remove('hide')}return}if(!e.target.closest('.itip'))closeTips()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.info[aria-expanded=true]')){e.preventDefault();e.stopPropagation();closeTips(true)}},true);
function renderChips(){
 const go=()=>{logSettings();saveUI();renderChips();stats();next()};
 chips($('dirs'),dirs,dir,k=>dir=k,go);
 chips($('decks'),decks.map((d,i)=>[i,d.n]),deck,k=>{deck=+k;mode='words'},go);
 chips($('rates'),RATES,speechRate,k=>speechRate=+k,()=>{logSettings();saveUI();renderChips();showRate();speakText('¿Cómo estás? Esta es mi voz.',false,speechRate)});
 chips($('misses'),[[4,'4 s'],[10,'10 s'],[30,'30 s'],[60,'60 s'],[0,'Manual']],missWait,k=>missWait=+k,()=>{logSettings();saveUI();renderChips()});
 chips($('ctxs'),[[1,'On'],[0,'Off']],ctxOn?1:0,k=>ctxOn=+k===1,()=>{logSettings();saveUI();renderChips()});
 chips($('guards'),[[0,'Off'],[20,'20'],[40,'40'],[60,'60']],guardN,k=>guardN=+k,()=>{logSettings();saveUI();renderChips();stats()});
 chips($('meets'),[[1,'On'],[0,'Off']],meet?1:0,k=>meet=+k===1,()=>{logSettings();saveUI();renderChips()});
 chips($('listenws'),[[1,'On'],[0,'Off']],listenW?1:0,k=>listenW=+k===1,()=>{logSettings();saveUI();renderChips()});
 chips($('listens'),[[1,'On'],[0,'Off']],listen?1:0,k=>listen=+k===1,()=>{logSettings();saveUI();renderChips()});
 chips($('themes'),[['auto','Auto'],['light','Light'],['dark','Dark']],theme,k=>theme=k,()=>{applyTheme();logSettings();saveUI();renderChips()});
 chips($('goals'),[[0,'Off'],[10,'10'],[20,'20'],[50,'50'],[100,'100']],goalN,k=>goalN=+k,()=>{logSettings();saveUI();renderChips();goalLine()});
 chips($('soons'),SOON_RANGES,soonR,k=>soonR=k,()=>{logSettings();saveUI();renderChips()});
 chips($('lapses'),[1,2,3,4,5].map(n=>[n,String(n)]),lapseX,k=>lapseX=+k,()=>{logSettings();saveUI();renderChips()});
 chips($('brakes'),[[0,'Off'],[10,'10'],[20,'20'],[30,'30']],brakeN,k=>brakeN=+k,()=>{logSettings();saveUI();renderChips()});
 chips($('caps'),[[0,'Off'],[5,'5'],[10,'10'],[20,'20'],[30,'30'],[50,'50']],capN,k=>capN=+k,()=>{logSettings();saveUI();renderChips()});
 syncW();renderPickInfo();
 chips($('slevels'),LEVELS.map(([k,t])=>[k,t+' ('+(k==='all'?getSL().length:getSL().filter(x=>lvl(x)===k).length)+')']),slevel,k=>{slevel=k;mode='sent'},go);
 chips($('filters'),filters,filter,k=>filter=k,()=>{renderChips();list()});
 $('mWords').setAttribute('aria-pressed',String(mode!=='sent'));$('mSent').setAttribute('aria-pressed',String(mode==='sent'))}

/* Clue: the word in a simple sentence. Opening it before the answer means you needed a clue, so the word can't reach
   "learned" this time (rec() caps its step). Opening it after the answer is free. */
const EXS=EX.map(l=>{const p=l.split('|');return{es:p[0],en:p[1]}});
let hinted=false,hintPhrase=false,exFor=null,exL=[],exI=0,exNone=false,exAnim='';
/* More examples for a word: the main sentence (EX) plus other loaded sentences that contain the word. */
function exList(){if(exFor!==cur){exFor=cur;exI=0;exNone=false;const main=EXS[cur.i],re=new RegExp('(^|[^\\p{L}])'+reEsc(cur.es)+'(?=[^\\p{L}]|$)','iu');
  exL=[main,...getSL().filter(x=>re.test(x.es)&&x.es!==main.es).slice(0,6).map(x=>({es:x.es,en:x.en}))]}return exL}
function exStep(d,via){exAnim=d>0?'L':'R';const L=exList();if(L.length<2){exNone=true}else{exI=(exI+d+L.length)%L.length;exNone=false}
 logEv('more_ex',{item:cur.i,extra:{via,shown:exI,have:L.length-1}});save();renderHint();exAnim=''}
const memoOf=w=>w&&!w.s?MEMO[w.es]:null;
const spkBtn=(cls,label,data)=>'<button type="button" class="speak '+cls+'" aria-label="'+label+'" title="'+label+'"'+(data||'')+'><svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>';
/* v1.77.0: copy Spanish only. cpyBtn(text) makes a small icon button; one click handler on the document copies its data-t and shows a short note. */
const CPY_ICON='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15"/></svg>';
const cpyBtn=(t,label)=>'<button type="button" class="speak cpy" data-t="'+esc(t)+'" aria-label="'+(label||'Copy the Spanish')+'" title="'+(label||'Copy the Spanish')+'">'+CPY_ICON+'</button>';
let copyT=0;
function copyNote(m){const el=$('copyMsg');el.textContent=m;el.classList.add('on');clearTimeout(copyT);copyT=setTimeout(()=>el.classList.remove('on'),1800)}
async function copyEs(t){let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(e2){}}
 if(ok)copyNote('Copied');else if(navigator.share){try{await navigator.share({text:t});ok=true}catch(e){}}else copyNote('Could not copy');
 logEv('copy',{extra:{n:t.length}});save();return ok}
document.addEventListener('click',e=>{const b=e.target.closest('.cpy[data-t]');if(b)copyEs(b.dataset.t)});
const cardEs=()=>{if(!cur)return'';if(cur.s)return cur.es;const x=EXS[cur.i];return cur.es+(x?'\n'+x.es:'')};
const answerShown=()=>answered||$('a').classList.contains('show');
function hintHTML(){const L=cur&&!cur.s&&EXS[cur.i]?exList():null;if(!L)return'';const e=L[Math.min(exI,L.length-1)];
 const spk='<button type="button" class="speak hsay" aria-label="Hear the sentence" title="Hear the sentence"><svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10L5 10H2z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>';
 const hi=t=>esc(t).replace(new RegExp('(^|[^\\p{L}])('+reEsc(esc(cur.es))+')(?=[^\\p{L}]|$)','giu'),'$1<b>$2</b>');
 const full=answerShown(),m=memoOf(cur);let h;
 if(hintPhrase&&m&&m.p){const[pe,pn]=m.p,a=dir==='es'?hi(pe):esc(pn),z=dir==='es'?esc(pn):hi(pe);
  return spkBtn('hsay','Hear the phrase')+'<div class="hbody">'+a+(full?'<small>'+z+'</small>':'')+'<button type="button" class="linkbtn hmore">Show the sentence</button></div>'}
 if(dir==='es')h=hi(e.es)+(full?'<small>'+esc(e.en)+'</small>':'');
 else h=esc(e.en)+(full?'<small>'+hi(e.es)+'</small>':'');
 const nav=L.length>1?'<div class="exnav"><button type="button" class="exprev" aria-label="Previous sentence">‹</button><span class="excount" aria-live="polite">Sentence '+(exI+1)+' of '+L.length+'</span><button type="button" class="exnext" aria-label="Next sentence">›</button></div>'
  :'<div class="exnav one">'+(exNone?'<span class="excount">Noted. More sentences are coming.</span>':'<button type="button" class="exask">Need another sentence?</button>')+'</div>';
 return spk+'<div class="hbody'+(exAnim?' slide'+exAnim:'')+'">'+h+'</div>'+nav}
function renderHint(){if($('hintbox').classList.contains('hide'))return;$('hintbox').innerHTML=hintHTML()}
function toggleHint(){if(!cur||cur.s)return;const open=$('hintbox').classList.contains('hide');
 if(open)hintPhrase=!!(memoOf(cur)||{}).p&&!ctx&&!meetOn;
 if(open&&!answerShown()&&!hinted&&!ctx){hinted=true;logEv('hint',{item:cur.i,extra:{fmt:qz?'options':'recall',...(hintPhrase?{phrase:1}:{})}});save()}
 if(answerShown())holdCard();
 show('hintbox',open);$('hint').setAttribute('aria-expanded',String(open));renderHint()}
/* Opening the sentence after an answer stops every countdown: the card waits until Continue. */
function holdCard(){clearTimeout(tmr);clearInterval(tick);$('selfq').classList.add('hold');const nb=$('nextb');if(!$('after').classList.contains('hide'))nb.textContent='Continue'}
$('hint').onclick=toggleHint;
$('hintbox').addEventListener('click',e=>{if(!cur||cur.s)return;
 if(e.target.closest('.exnext,.exask')){exStep(1,'btn');return}
 if(e.target.closest('.exprev')){exStep(-1,'btn');return}
 if(e.target.closest('.hmore')){hintPhrase=false;renderHint();logEv('hint_more',{item:cur.i});save();return}
 if(e.target.closest('.hsay')){logEv('audio',{item:cur.i,extra:{clue:1}});save();speakText(hintPhrase?memoOf(cur).p[0]:exList()[Math.min(exI,exList().length-1)].es)}});
let exX=null;$('hintbox').addEventListener('pointerdown',e=>{exX=e.clientX});
$('hintbox').addEventListener('pointerup',e=>{if(exX===null||!cur||cur.s||hintPhrase)return;const dx=e.clientX-exX;exX=null;if(Math.abs(dx)>45&&exList().length>1)exStep(dx<0?1:-1,'swipe')});
/* After a miss: the memory hook and any word it is easy to mix up with, side by side. Returns false if the word has neither. */
const partners=w=>w&&!w.s?PAIRS.filter(p=>p.includes(w.es)).map(p=>W.find(x=>x.es===p[p[0]===w.es?1:0])).filter(Boolean):[];
function showMemo(){const m=memoOf(cur),ps=partners(cur);if(!(m&&m.h)&&!ps.length)return false;
 const row=w=>'<div class="mpair">'+spkBtn('msay','Hear '+esc(w.es),' data-i="'+w.i+'"')+'<span><b>'+esc(w.es)+'</b> '+esc(w.en)+(MEMO[w.es]&&MEMO[w.es].p?'<small>'+esc(MEMO[w.es].p[0])+' · '+esc(MEMO[w.es].p[1])+'</small>':'')+'</span></div>';
 $('memo').innerHTML=(m&&m.h?'<p class="mhook">💡 '+esc(m.h)+'</p>':'')+(ps.length?'<p class="mhead2">Don’t mix up</p>'+[cur,...ps.slice(0,2)].map(row).join(''):'');
 show('memo',true);logEv('memo',{item:cur.i});return true}
$('memo').onclick=e=>{const b=e.target.closest('.msay');if(b){logEv('audio',{item:+b.dataset.i,extra:{pair:1}});save();speakText(W[+b.dataset.i].es)}};
function queueSoon(w){soon=soon.filter(x=>!(x.w===w&&x.d===dir));soon.push({w,left:soonDelay(soonR,Math.random()),d:dir});saveSoon()}
let cfuSet=confusingSet();
$('cpy').onclick=()=>{const t=cardEs();if(t)copyEs(t)};
$('confu').onclick=()=>{if(!cur||cur.s)return;const on=!cfuSet.has(cur.i);on?cfuSet.add(cur.i):cfuSet.delete(cur.i);$('confu').setAttribute('aria-pressed',String(on));
 logEv('confusing',{item:cur.i,result:on?'on':'off',extra:{step:(P().box[cur.k]||0)}});save();$('note').textContent=on?'Marked as confusing.':'Mark removed.'};
$('lowp').onclick=()=>{if(!cur||cur.s)return;const w=cur,on=!isLow(w);if(on)lowp[dir][w.i]=Date.now()+CFG.LOWP_DAYS*864e5;else delete lowp[dir][w.i];saveLow();
 $('lowp').setAttribute('aria-pressed',String(on));logEv('lowp',{item:w.i,result:on?'on':'off',extra:{step:(P().box[w.k]||0),days:CFG.LOWP_DAYS}});save();
 $('note').textContent=on?'Low priority: you will see it less for '+CFG.LOWP_DAYS+' days.':'Back to normal priority.';
 if(on){const c=cur;setTimeout(()=>{if(cur===c&&!menu.open)next()},900)}};
$('soon').onclick=()=>{if(!cur||cur.s)return;const on=!soon.some(x=>x.w===cur&&x.d===dir);soon=soon.filter(x=>!(x.w===cur&&x.d===dir));if(on)queueSoon(cur);else saveSoon();
 $('soon').setAttribute('aria-pressed',String(on));if(on){logEv('soon',{item:cur.i});save()}$('note').textContent=on?'It comes back in a few cards.':''};
let msgDone=0;
function next(){exFor=null;$('selfq').classList.remove('hold');meetOn=false;ctx=false;$('hintbox').classList.remove('ctxbox');clearTimeout(tmr);clearInterval(tick);hinted=false;show('hintbox',false);$('hint').setAttribute('aria-expanded','false');answered=false;spoken=false;cardT=Date.now();audioN=0;revealMs=null;const S=mode==='sent';
 if(S)revQ=null;if(revQ&&!revQ.length){revQ=null;msgDone=1;renderChips();stats()}
 const again=!S&&!revQ?takeSoon(soon,pool(),cur,dir):null;if(!S&&!revQ)saveSoon();
 cur=S?pickGen(sentPool(),P().sbox,P().sseen,false):revQ?W[revQ[0]]:again||pickGen(notWaiting(soon,pool(),dir),P().box,P().seen,true);
 hintPhrase=false;show('memo',false);$('soon').setAttribute('aria-pressed',String(!S&&soon.some(x=>x.w===cur&&x.d===dir)));show('soon',!S&&!!cur);$('confu').setAttribute('aria-pressed',String(!S&&!!cur&&cfuSet.has(cur.i)));show('confu',!S&&!!cur);$('lowp').setAttribute('aria-pressed',String(!S&&!!cur&&isLow(cur)));show('lowp',!S&&!!cur);
 if(S&&cur)noteSentence(cur.k);
 $('note').textContent=msgDone?'All mistakes reviewed. Back to Words.':'';msgDone=0;$('a').textContent='';$('a').className='ans';
 const c=$('card');c.classList.remove('enter');void c.offsetWidth;c.classList.add('enter');
 show('opts',false);$('opts').innerHTML='';show('selfq',false);show('grade',false);show('after',false);
 if(!cur){$('rank').textContent='';$('boxl').textContent='';$('boxl').className='box';
  $('q').textContent=S?(slevel==='all'?'No sentences yet':'No '+slevel+' sentences yet'):'No words here';$('q').className='big long';
  $('a').textContent=S?'Sentences are added as you learn more words.':filterOn()?'No words match this filter. Change it under Topics.':'This deck is empty.';
  show('acts',false);show('say',false);show('hint',false);return}
 const B=S?P().sbox:P().box,Se=S?P().sseen:P().seen;const b=B[cur.k]||0;
 /* Adaptive: a new word or the first step is asked with four options; from step 2 on (one right answer from learned,
    and for reviews of learned words) it is asked without options, so it only counts if you can recall it. */
 qz=!S&&b<CFG.RECALL_BOX;recall=!S&&b>=CFG.RECALL_BOX;
 show('acts',true);show('flip',!qz);show('dk',true);
 $('rank').textContent=S?cur.id+' · '+lvl(cur)[0].toUpperCase()+lvl(cur).slice(1):'#'+(cur.i+1);
 /* Learning shows how many of the 3 steps to "learned" are done. */
 const stt=b>=CFG.LEARNED_BOX?'learned':Se[cur.k]?'learning':'new',bl=$('boxl');bl.className='box '+stt;
 if(stt==='learning'){bl.innerHTML='Learning <span class="pips" aria-hidden="true">'+[1,2,3].map(n=>'<b'+(b>=n?' class="on"':'')+'></b>').join('')+'</span>';bl.setAttribute('aria-label','Learning, '+b+' of 3 steps')}
 else{bl.textContent=stt==='learned'?'Learned':'New';bl.removeAttribute('aria-label')}
 /* "Real" tag (v1.63.0): the word was heard in real conversations; the number is how many. */
 const rn=S?0:REAL[cur.es]||0,rb=$('realb');rb.textContent=rn?'Real · '+rn:'';if(rn)rb.setAttribute('aria-label','Heard in '+rn+' real conversation'+(rn>1?'s':''));else rb.removeAttribute('aria-label');
 /* Usage badge (v1.74.0): how common the word is in Spanish text and dialogue. */
 const uz=S?0:USE[cur.es]||0,ub=$('useb');ub.textContent=uz?useBand(uz)+' · '+uz.toFixed(1):'';if(uz){ub.title=useTip(uz);ub.setAttribute('aria-label',useTip(uz))}else{ub.removeAttribute('title');ub.removeAttribute('aria-label')}
 $('q').textContent=S?(dir==='es'?cur.es:cur.en):qText(cur);
 $('q').className='big'+(S||$('q').textContent.length>14?' long':'');
 lis=dir==='es'&&'speechSynthesis' in window&&(S?listen&&(P().sbox[cur.k]||0)>=CFG.LEARNED_BOX:listenW&&!!Se[cur.k]&&CFG.LISTEN_WORD_BOXES.includes(b));peeked=false;
 show('q',true);
 if(lis){$('q').textContent='';show('q',false)}
 show('peek',lis);$('say').classList.toggle('big',lis);
 show('say',true);show('hint',!S&&!!EXS[cur.i]);
 /* Auto-play: read the Spanish as soon as it is on screen (here when the question is in Spanish, otherwise with the answer). */
 if(auto&&(lis||dir==='es'))autoSay();
 if(recall&&b===CFG.RECALL_BOX)$('note').textContent='Last step before learned: no options this time. Think of the answer, then check.';
 /* Meet a brand-new word first (v1.33.0): show the word, its answer, its example sentence and the sound, with one Got it button.
    It is quizzed a few cards later. Nothing is graded here, so it can't be a guess that fails. */
 /* The ~100 most frequent words (de, que, se...) have no clean translation, so their example sentence is shown by default (v1.36.0).
    Shown on its own it is not a clue: no step cap (ctx), unlike opening the ? yourself. */
 if(!S&&!lis&&ctxOn&&!revQ&&cur.i<CFG.FREQ_WORDS&&EXS[cur.i]&&!(meet&&!Se[cur.k])){ctx=true;$('hintbox').classList.add('ctxbox');show('hintbox',true);$('hint').setAttribute('aria-expanded','true');renderHint()}
 if(!S&&meet&&!revQ&&!Se[cur.k]){meetOn=true;qz=false;recall=false;answered=true;show('acts',false);show('hint',false);show('opts',false);
  $('a').textContent=aText(cur);$('a').className='ans show';show('hintbox',!!EXS[cur.i]);renderHint();
  $('note').textContent='New word. Read it, listen, then tap Got it.';spoken=false;if(auto)autoSay();
  show('after',true);const nb=$('nextb');nb.textContent='Got it';nb.focus({preventScroll:true});return}
 if(qz){let src=pool();if(src.length<4)src=W.filter(x=>!sus(x.i));
  const o=[cur];const others=src.filter(x=>x.i!==cur.i&&aText(x)!==aText(cur));
  while(o.length<4&&others.length){const r=others.splice(Math.floor(Math.random()*others.length),1)[0];if(!o.some(x=>aText(x)===aText(r)))o.push(r)}
  o.sort(()=>Math.random()-.5);
  $('opts').innerHTML=o.map(x=>`<button type="button" data-i="${x.i}">${esc(aText(x))}</button>`).join('');show('opts',true)}
 if(!qz)$('flip').focus({preventScroll:true})}

/* Record a grade: 0 = again / don't know, 1 = hard, 2 = knew it. */
function rec(g,kind,extra){if(cur.s&&peeked&&g>1)g=1;const B=cur.s?P().sbox:P().box,Se=cur.s?P().sseen:P().seen;let b=B[cur.k]||0;const b0=b;missB0=b0;const since=Se[cur.k]?Date.now()-Se[cur.k]:null;
 /* Answer counts per word (stat, by number) and per sentence (sstat, by ID). */
 if(kind){const T=cur.s?P().sstat:P().stat,key=cur.s?cur.id:cur.k;const c=T[key]||(T[key]={});c[kind]=(c[kind]||0)+1}
 const L=P().lapse,sc=nextBox(b0,g,{sentence:!!cur.s,hinted,lapseN:L[cur.k],lapseX});b=sc.b;const lapseX2=sc.info;if(!cur.s&&b0>=CFG.LEARNED_BOX&&sc.lapse!==undefined)L[cur.k]=sc.lapse;
 if(hinted&&!cur.s){const c=P().stat[cur.k]||(P().stat[cur.k]={});c.c=(c.c||0)+1}
 if(!cur.s&&!Se[cur.k]){const d=dayKey(Date.now()),nd=P().newday;P().newday={d,n:(nd&&nd.d===d?nd.n:0)+1}}
 B[cur.k]=b;Se[cur.k]=Date.now();
 logEv('answer',{item:cur.s?cur.id:cur.i,result:kind||(g?'k':'w'),b0,b,ms:Date.now()-cardT,since,audio:audioN,extra:{grade:g,...(revealMs!=null?{revealMs}:{}),...(recall?{recall:1}:{}),...(hinted&&!cur.s?{hint:1}:{}),...(ctx&&!cur.s?{ctx:1}:{}),...(cur.s?(lis?{fmt:'listen'}:{}):{fmt:qz?'options':'recall'}),...(lis&&!cur.s?{listen:1}:{}),...(peeked?{peek:1}:{}),...(lapseX2||{}),...(extra||{})}});
 if(lapseX2&&lapseX2.demoted)logEv('demote',{item:cur.i,b0,b,extra:{lapses:lapseX2.lapse,limit:lapseX}});
 if(revQ&&!cur.s){const j=revQ.indexOf(cur.i);if(j>=0){revQ.splice(j,1);if(g===0)revQ.push(cur.i)}}
 stats();save()}
function grade(g){rec(g,g===0?'w':'k');if(g===1&&!cur.s&&soonR!=='off'){queueSoon(cur);logEv('soon',{item:cur.i,extra:{notSure:1}});save()}if(g===0&&cur.s)startReview();else if(g===0&&showMemo())finish(wrongMs(),true);else next()}
/* Review after a missed sentence: tap the words (or the structure) that tripped you up. Logged as `sentence_review`
   and counted per word in sprob, so the problem words show up in Progress. */
let revFor=null,revT=0;
function startReview(){revFor=cur;revT=Date.now();clearTimeout(tmr);show('acts',false);show('grade',false);show('after',false);
 $('revChips').innerHTML=sentTokens(cur.es).map(t=>`<button type="button" data-t="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')+'<button type="button" data-t="*" aria-pressed="false">The structure</button>';
 show('review',true);$('revChips').firstChild.focus({preventScroll:true})}
function endReview(saved){if(!revFor)return;const c=revFor;revFor=null;
 const on=[...$('revChips').querySelectorAll('[aria-pressed=true]')].map(b=>b.dataset.t),words=on.filter(t=>t!=='*');
 if(saved&&on.length){const pr=P().sprob;for(const t of on)pr[t]=(pr[t]||0)+1}
 logEv('sentence_review',{item:c.id,result:!saved?'skip':on.length?'problem':'none',ms:Date.now()-revT,extra:{words,ids:words.map(t=>WIDX[t]).filter(i=>i!==undefined),structure:on.includes('*')}});
 show('review',false);save();next()}
$('revChips').onclick=e=>{const b=e.target.closest('button');if(b)b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))};
$('revDone').onclick=()=>endReview(true);$('revSkip').onclick=()=>endReview(false);
function showAnswer(html){if(lis){$('q').textContent=cur.es;$('q').className=cur.s?'big long':'big';show('q',true)}show('peek',false);if(html)$('a').innerHTML=html;else $('a').textContent=answerText();$('a').className='ans show';renderHint();show('say',true);if(auto)autoSay()}
let tick=0;
/* After a miss the answer stays for missWait seconds (default 30; 0 = until you tap Continue). Continue skips the wait. */
function finish(ms,miss){clearInterval(tick);show('acts',false);show('grade',false);show('after',true);const nb=$('nextb');nb.textContent='Continue';nb.focus({preventScroll:true});setTimeout(()=>nb.scrollIntoView({block:'nearest'}),60);clearTimeout(tmr);
 if(!ms)return;const end=Date.now()+ms;tmr=setTimeout(next,ms);
 if(miss){const upd=()=>{nb.textContent='Continue · '+Math.max(0,Math.ceil((end-Date.now())/1000))+' s'};upd();tick=setInterval(upd,1000)}}
function reveal(){if(!cur||answered)return;revealMs=Date.now()-cardT;showAnswer();$('note').textContent='How did you do?';show('acts',false);show('grade',true);$('good').focus({preventScroll:true})}
function dontKnow(){if(!cur||answered)return;answered=true;rec(0,'d');
 if(qz){const r=$('opts').querySelector(`[data-i="${cur.i}"]`);if(r)r.classList.add('shown')}
 showAnswer();if(cur.s)startReview();else{showMemo();finish(wrongMs(),true)}}
$('peek').onclick=()=>{if(!cur||!lis||peeked||answerShown())return;peeked=true;$('q').textContent=cur.es;$('q').className=cur.s?'big long':'big';show('peek',false);logEv('peek',{item:cur.s?cur.id:cur.i});if(!cur.s)hinted=true;save();$('note').textContent=cur.s?'Text shown: the best grade is now Not sure.':'Text shown: it counts as a clue.'};
/* A second tap on Continue (or on a card that just auto-advanced) must not hit the NEW card's buttons: ignore card taps for 0.5 s after a card appears. */
document.addEventListener('click',e=>{if(Date.now()-cardT<500&&e.target.closest('#opts,#dk,#flip,#grade,#peek,#hint,#soon,#memo')){e.stopPropagation();e.preventDefault()}},true);
$('flip').onclick=reveal;$('dk').onclick=dontKnow;function meetDone(){const Se=P().seen,B=P().box;if(!Se[cur.k]){const d=dayKey(Date.now()),nd=P().newday;P().newday={d,n:(nd&&nd.d===d?nd.n:0)+1}}
 B[cur.k]=B[cur.k]||0;Se[cur.k]=Date.now();logEv('meet',{item:cur.i,ms:Date.now()-cardT,audio:audioN});stats();save();next()}
let holdT=0; /* a double tap on Not sure must not press Continue */
$('nextb').onclick=()=>{if(Date.now()-holdT<500)return;if(meetOn){meetDone();return}logEv('next_early',{item:cur&&(cur.s?cur.id:cur.i)});next()};
$('again').onclick=()=>grade(0);$('hard').onclick=()=>grade(1);$('good').onclick=()=>grade(2);
$('opts').onclick=e=>{const b=e.target.closest('button');if(!b||answered)return;answered=true;const ok=+b.dataset.i===cur.i;
 b.classList.add(ok?'right':'wrong');if(!ok)$('opts').querySelector(`[data-i="${cur.i}"]`).classList.add('right');
 showAnswer();show('acts',false);
 if(!ok){rec(0,'w',{picked:+b.dataset.i});showMemo();finish(wrongMs(),true);return}
 if(hinted){rec(1,'o',{selfRated:'clue'});$('note').textContent='';finish(2500);return}
 /* Right: a big "I knew it" button with a 3 s countdown. Tapping it moves the word on; "Not sure" or letting the
    countdown run out counts as right from the options and keeps the word at its step (then the next word comes by itself). */
 $('note').textContent='';show('selfq',true);$('sqGo').focus({preventScroll:true});setTimeout(()=>$('selfq').scrollIntoView({block:'nearest'}),60);
 clearTimeout(tmr);tmr=setTimeout(()=>selfRate(true,true),SELF_MS)};
function selfRate(knew,auto){if(!cur||$('selfq').classList.contains('hide'))return;clearTimeout(tmr);show('selfq',false);
 if(!knew&&soonR!=='off'){queueSoon(cur);logEv('soon',{item:cur.i,extra:{notSure:1}})}
 rec(knew?2:1,knew?'k':'o',{selfRated:knew?(auto?'auto':'knew'):'options'});
 /* Not sure: no timer. The card stays until Continue. */
 if(knew){next();return}holdT=Date.now();$('soon').setAttribute('aria-pressed',String(soon.some(x=>x.w===cur&&x.d===dir)));finish(0)}
$('sqOpt').onclick=()=>selfRate(false);$('sqGo').onclick=()=>selfRate(true);
function say(manual){if(!cur)return;spoken=true;audioN++;if(manual===true){logEv('audio',{item:cur.s?cur.id:cur.i,...(speechRate<1?{extra:{rate:speechRate}}:{})});save()}speakText(cur.es)}
/* Speech: Chrome on Android can drop a speak() that follows cancel() at once, refuses speech with no tap before it,
   and needs a Spanish voice. So: cancel only if something is playing and wait a moment, pick an es voice, and tell the
   person (on a listen card) to tap the speaker when it did not start or was blocked. */
let spkTmr=0,spkGo=0;
function stopSpeech(){clearTimeout(spkGo);clearTimeout(spkTmr);try{speechSynthesis.cancel()}catch(e){}hlClear()}
function speakHelp(msg){if(cur&&lis&&!answerShown())$('note').textContent=msg}
function pickVoice(){const vs=speechSynthesis.getVoices(),n=x=>x.lang.replace('_','-').toLowerCase();
 for(const p of VOICE_PREF){const v=vs.find(x=>p==='es'?n(x).startsWith('es'):n(x)===p.toLowerCase());if(v)return v}return null}
let lastSpoken='';
const currentRate=()=>speechRate;
/* Highlight the word being read, in sentences, example sentences and stories (not single words). Uses the CSS Highlight API, so the
   text on the page is not changed. The voice reports each word (onboundary); many Android voices don't, so then the timing is estimated. */
let hlRun=0,hlTmr=0;
function hlClear(){hlRun++;clearTimeout(hlTmr);if(window.CSS&&CSS.highlights)CSS.highlights.delete('spoken')}
/* Range of characters a..b of the spoken text t, wherever t is visible right now (story paragraphs count as one text). */
function hlRange(t,a,b){const groups=$('storyDlg').open?[[...$('stText').children]]:[[$('q')],[$('a')],[$('hintbox')]];
 for(const g of groups){let all='';const nodes=[];
  for(const el of g){if(!el.getClientRects().length)continue;if(all)all+=' ';const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){nodes.push([n,all.length]);all+=n.data}}
  const at=all.indexOf(t);if(at<0)continue;
  const pos=(i,end)=>{for(const[n,s]of nodes)if(end?i>s&&i<=s+n.length:i>=s&&i<s+n.length)return[n,i-s]};
  const x=pos(at+a),y=pos(at+b,true);if(!x||!y)return null;const r=new Range();r.setStart(...x);r.setEnd(...y);return r}
 return null}
function hlWatch(u,t){hlClear();if(!(window.CSS&&CSS.highlights&&window.Highlight))return;
 const words=[...t.matchAll(/\S+/g)];if(words.length<2)return;
 const run=hlRun,mark=k=>{const m=words[k],r=hlRange(t,m.index,m.index+m[0].length);if(r)CSS.highlights.set('spoken',new Highlight(r));else CSS.highlights.delete('spoken')};
 let real=false;
 const guess=k=>{if(run!==hlRun||real||k>=words.length)return;mark(k);const w=words[k][0],pause=/[.!?…]$/.test(w)?450:/[,;:]$/.test(w)?200:0;hlTmr=setTimeout(()=>guess(k+1),(w.length*65+90+pause)/u.rate)};
 u.addEventListener('start',()=>{if(run===hlRun)guess(0)});
 u.addEventListener('boundary',e=>{if(run!==hlRun||(e.name&&e.name!=='word'))return;real=true;clearTimeout(hlTmr);let k=0;while(k+1<words.length&&words[k+1].index<=e.charIndex)k++;mark(k)});
 const end=()=>{if(run===hlRun)hlClear()};u.addEventListener('end',end);u.addEventListener('error',end)}
function speakText(t,fallback,rate){lastSpoken=t;try{const ss=speechSynthesis,u=new SpeechSynthesisUtterance(t);u.rate=rate||currentRate();hlWatch(u,t);
 const v=fallback?null:pickVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang=fallback?'es-ES':'es-AR';
 let started=false;u.onstart=()=>{started=true;clearTimeout(spkTmr)};
 u.onerror=e=>{if(e.error==='canceled'||e.error==='interrupted')return;clearTimeout(spkTmr);if(!fallback&&(e.error==='language-unavailable'||e.error==='voice-unavailable'||e.error==='synthesis-failed')){speakText(t,true,rate);return}speakHelp(e.error==='not-allowed'?'Tap the speaker to listen.':'No Spanish voice found on this phone. Tap Show text.')};
 clearTimeout(spkTmr);spkTmr=setTimeout(()=>{if(!started)speakHelp('No sound? Tap the speaker. If it stays silent, tap Show text.')},1500);
 if($('storyDlg').open)storyPlaying(u);
 const busy=ss.speaking||ss.pending;if(busy)ss.cancel();ss.resume();clearTimeout(spkGo);spkGo=setTimeout(()=>ss.speak(u),busy?90:0)}catch(e){$('note').textContent='Audio isn’t available on this device.'}}
/* Read each card's Spanish once by itself; the short wait lets the card change first. */
function autoSay(){if(spoken||!cur)return;spoken=true;const c=cur;setTimeout(()=>{if(cur===c)say()},150)}
function setAuto(on){auto=on;$('auto').setAttribute('aria-pressed',String(on));saveUI();logSettings()}
$('say').onclick=()=>say(true);
/* Turtle: an on/off switch for slow speech, on the card and in Stories. Tapped while something is being read, it starts that text again at the new speed. */
/* Speed chip next to the speaker (card and Stories): shows the speed, opens a row of speeds. Picking one saves it (same value as
   Settings → Speaking speed) and plays the text again at that speed. Replaced the turtle switch in v1.51.0. */
const rateLabel=r=>(RATES.find(x=>x[0]===r)||[0,r+'×'])[1];
function showRate(){for(const b of document.querySelectorAll('.rateb')){b.querySelector('.ratev').textContent=rateLabel(speechRate);b.setAttribute('aria-label','Speaking speed '+rateLabel(speechRate))}}
function closeRate(focus){for(const p of document.querySelectorAll('.ratepop:not(.hide)')){p.classList.add('hide');const b=p.parentNode.querySelector('.rateb');b.setAttribute('aria-expanded','false');if(focus)b.focus()}}
function openRate(b){const p=b.closest('.ratewrap').querySelector('.ratepop'),was=!p.classList.contains('hide');closeRate();if(was)return;
 p.innerHTML='<span class="ratet">Speed</span>'+RATES.map(([k,t])=>'<button type="button" data-r="'+k+'" aria-pressed="'+(k===speechRate)+'">'+t+'</button>').join('');
 p.classList.remove('hide');b.setAttribute('aria-expanded','true');(p.querySelector('[aria-pressed=true]')||p.querySelector('button')).focus()}
function pickRate(r){speechRate=r;saveUI();logSettings();showRate();renderChips();const inStory=$('storyDlg').open;closeRate(true);
 if(inStory){if(stCur)speakText(stCur.es.join(' '))}else if(cur&&(dir==='es'||answerShown()||lis))say(true)}
document.addEventListener('click',e=>{const b=e.target.closest('.rateb');if(b){openRate(b);return}const k=e.target.closest('.ratepop button');if(k){pickRate(+k.dataset.r);return}if(!e.target.closest('.ratepop'))closeRate()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.ratepop:not(.hide)')){e.preventDefault();e.stopPropagation();closeRate(true)}},true);
showRate();
$('auto').onclick=()=>{setAuto(!auto);if(auto&&cur&&(dir==='es'||$('a').classList.contains('show')))say()};
$('auto').setAttribute('aria-pressed',String(auto));

document.addEventListener('visibilitychange',()=>{logEv(document.visibilityState==='hidden'?'hide':'show');save()});
document.addEventListener('keydown',e=>{const t=e.target.tagName;if($('menu').open||revFor||t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
 if(!$('after').classList.contains('hide')){if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}return}
 if(e.key==='0'){dontKnow();return}
 if(e.key==='a'||e.key==='A'){$('auto').click();return}
 if(e.key==='h'||e.key==='H'){if(!$('hint').classList.contains('hide'))toggleHint();return}
 if(!qz){if(e.key===' '&&!$('acts').classList.contains('hide')){e.preventDefault();reveal()}else if(!$('grade').classList.contains('hide')){if(e.key==='1')grade(0);if(e.key==='2')grade(1);if(e.key==='3'||e.key===' '){e.preventDefault();grade(2)}}}
 if(!$('selfq').classList.contains('hide')){if(e.key==='o'||e.key==='O'||e.key==='2')selfRate(false);return}
 if(qz&&'1234'.includes(e.key)){const b=$('opts').children[+e.key-1];if(b)b.click()}});

function goalLine(){const d=dayInfo();let h='Today <b>'+d.today+(goalN?' / '+goalN:'')+'</b>'+(goalN&&d.today>=goalN?' ✓':goalN?'':' answers');
 if(d.streak)h+=' · '+d.streak+'-day streak';$('goalLine').innerHTML=h}
const sentOn=()=>mode==='sent'&&slevel!=='all';
const focusLabel=()=>mode==='sent'?(sentOn()?LEVELS.find(l=>l[0]===slevel)[1]:'Focus'):(filterOn()?topicLabel():realPe()?'Real '+realPe()+'%':'Focus');
const renderTopicsBtn=()=>{$('topicBtnT').textContent=focusLabel();$('topicBtn').classList.toggle('on',mode==='sent'?sentOn():filterOn()||realPe()>0)};
function stats(){goalLine();renderTopicsBtn();let n=0,l=0,d=0,s=0;for(const w of W){const c=status(w.i);if(c==='susp')s++;else if(c==='new')n++;else if(c==='learned')d++;else l++}
 const tot=W.length-s,SL=getSL(),sc=sentCounts(SL),S=mode==='sent';
 /* In Sentences mode the whole main screen counts sentences, and the page gets the sentence colour. */
 document.body.classList.toggle('sentmode',S);document.body.classList.toggle('revmode',!!revQ);
 /* The header counts what you are practising: the chosen batch of 100 words, or the chosen sentence level. */
 const TW=topicWords();let bn=0,bl=0,bd=0;if(TW)for(const w of TW){const c=status(w.i);if(c==='new')bn++;else if(c==='learned')bd++;else if(c==='learning')bl++}else if(deck)for(let i=decks[deck].a;i<decks[deck].b;i++){const c=status(i);if(c==='new')bn++;else if(c==='learned')bd++;else if(c==='learning')bl++}
 const SLs=SL.filter(x=>slevel==='all'||lvl(x)===slevel),scs=sentCounts(SLs);
 const v=S?scs:(TW||deck)?{n:bn,l:bl,d:bd}:{n,l,d},T=S?SLs.length:TW?TW.length:deck?decks[deck].b-decks[deck].a:tot;
 $('progSub').textContent=revQ?'Reviewing your mistakes since yesterday · '+revQ.length+' left':S?'Sentence practice · '+(slevel==='all'?'':LEVELS.find(x=>x[0]===slevel)[1]+' · ')+SLs.length+' sentence'+(SLs.length===1?'':'s'):TW?(realOnly?'Real words'+(topics.length?' in '+(topics.length<=2?topics.map(id=>topicOf(id).n).join(', '):topics.length+' topics'):''):topics.length<=2?'Topics: '+topics.map(id=>topicOf(id).n).join(', '):topics.length+' topics')+' · '+TW.length+' words':deck?'Only words '+decks[deck].n+' (batch '+deck+' of '+(decks.length-1)+')':'';
 if(guardActive())$('progSub').textContent='New words paused · '+unfinished()+' in progress, review first';
 $('prog').innerHTML='<b>'+v.d+'</b> / '+T+(S?' sentences':'')+' learned';$('progL').textContent=v.l+' learning';$('progSub').classList.toggle('hide',!$('progSub').textContent);$('bar').style.width=(T?v.d/T*100:0)+'%';
 {const rel=S?SLs.length!==SL.length:!!(TW||deck),gd=S?sc.d:d,gt=S?SL.length:tot;show('gwrap',rel&&gt>0);
  if(rel){$('gtxt').innerHTML='All '+(S?'sentences':'words')+': <b>'+gd+'</b> / '+gt+' learned';$('gbar').style.width=(gt?gd/gt*100:0)+'%';$('gm').setAttribute('aria-label','All '+(S?'sentences':'words')+': '+gd+' of '+gt+' learned')}}
 P().days[dayKey(Date.now())]=[d,l];P().sdays[dayKey(Date.now())]=[sc.d,sc.l];
 list();bkShow();if(curTab==='progress'&&menu.open)renderProgress()}

function statLine(i){const c=wstat(i),p=STATK.filter(([k])=>c[k]).map(([k,t])=>c[k]+' '+t);return p.length?'<span class="wst">'+p.join(' · ')+'</span>':''}
function list(){if($('p-words').hidden)return;const q=norm($('search').value);
 let rows=W.filter(w=>filter==='all'||(filter==='tricky'?tricky(w.i):status(w.i)===filter));
 if(q){rows=rows.map(w=>[score(w,q),w]).filter(x=>x[0]>=0).sort((a,b)=>a[0]-b[0]||a[1].i-b[1].i).map(x=>x[1])}
 const total=rows.length,cap=q||filter!=='all'?400:100;rows=rows.slice(0,cap);
 $('lcount').textContent=q||filter!=='all'?(total?total+' word'+(total>1?'s':'')+(total>cap?' (showing '+cap+')':''):filter==='tricky'&&!q?'No tricky words yet. Words you often get wrong or don’t know show up here.':'No matches.'):'Showing the first 100. Search or pick a filter to see more.';
 $('list').innerHTML=rows.map(w=>{const s=sus(w.i);return `<tr class="${s?'off':''}"><td>${w.i+1}</td><td class="w">${esc(w.es)}</td><td>${esc(w.en)}${REAL[w.es]?` <span class="box real" title="Heard in ${REAL[w.es]} real conversation${REAL[w.es]>1?'s':''}">Real · ${REAL[w.es]}</span>`:''}${USE[w.es]?` <span class="box use" title="${useTip(USE[w.es])}">${useBand(USE[w.es])} · ${USE[w.es].toFixed(1)}</span>`:''}${statLine(w.i)}</td><td><span class="lv l${bx(w.i)}" title="level ${bx(w.i)}"></span></td><td class="cp">${cpyBtn(w.es+(EXS[w.i]?"\n"+EXS[w.i].es:""),"Copy "+esc(w.es)+" in Spanish")}</td></tr>`}).join('')}
$('search').oninput=list;

let armed=false;$('reset').onclick=()=>{if(!armed){armed=true;$('rmsg').textContent=' Tap again to confirm.';setTimeout(()=>{armed=false;$('rmsg').textContent=''},4000);return}{const keep=st.log,sent=st.sent;st=fix({});st.log=keep;st.sent=sent;logEv('reset');}save();reloadSentences();armed=false;$('rmsg').textContent=' Progress cleared.';stats();next()};

const appVersion=()=>(document.querySelector('.ver')||{}).textContent||'';
function bkShow(){const n=getSL().length,days=bk.last?Math.floor((Date.now()-bk.last)/DAY):0,has=hasProgress();
 const when=!bk.last?'':days<1?'today':days===1?'yesterday':days+' days ago';
 $('bkTitle').textContent=bk.last?'Last backup '+when:'No backup yet';$('rowBk').textContent=bk.last?'Last backup '+when+' · save to Drive':'No backup yet · save to Drive';
 $('bkState').textContent=(bk.last?'':'Your progress is only on this phone. ')+n+' sentence'+(n===1?'':'s')+' · new ones arrive by themselves.';
 const due=has&&(!bk.last||days>=7);$('bkDot').className='dot '+(due?'off':'ok');
 $('nudge').textContent=bk.last?'Time for a backup – the last one was '+when+'.':'Back up your progress – tap to save it to Drive.';show('nudge',due)}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function fileStamp(){const t=new Date(),p=n=>String(n).padStart(2,'0');return t.getFullYear()+'-'+p(t.getMonth()+1)+'-'+p(t.getDate())+'-'+p(t.getHours())+p(t.getMinutes())}
$('bkNow').onclick=async()=>{const b=$('bkNow'),m=t=>{$('bkNowMsg').textContent=t};b.disabled=true;m('Preparing the backup…');
 const name='mil-palabras-backup-'+fileStamp()+'.txt',f=new File([backupText()],name,{type:'text/plain'});
 const ok=t=>{bk.last=Date.now();logEv('backup');save();try{localStorage.setItem(BKEY,JSON.stringify(bk))}catch(e){}bkShow();m(t)};
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});ok('Backed up.')}
  else{download(f,name);ok('Saved to Downloads as '+name+'. Move it to Drive › Mil palabras › Backups.')}}
 catch(e){if(e&&e.name==='AbortError')m('Not backed up – you closed the share menu.');
  else{try{download(f,name);ok('Saved to Downloads as '+name+'.')}catch(e2){m('Could not back up on this device.')}}}
 finally{b.disabled=false}};
$('wdNow').onclick=async()=>{const b=$('wdNow'),m=t=>{$('wdMsg').textContent=t},r=wordsExport(st.dirs,W,WORDS_MAX_BYTES);
 if(!r.n){m('No words seen yet. Practise first, then export.');return}
 const name='mil-palabras-words-'+fileStamp()+'.txt',f=new File([r.text],name,{type:'text/plain'}),count=r.n+' word'+(r.n===1?'':'s')+(r.left?' ('+r.left+' best-known left out to stay small)':'');
 const ok=t=>{logEv('words_export',{extra:{n:r.n,left:r.left}});save();m(t)};b.disabled=true;m('Preparing the list…');
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});ok('Exported '+count+'.')}
  else{download(f,name);ok('Saved '+count+' to Downloads as '+name+'.')}}
 catch(e){if(e&&e.name==='AbortError')m('Not exported – you closed the share menu.');
  else{try{download(f,name);ok('Saved to Downloads as '+name+'.')}catch(e2){m('Could not export on this device.')}}}
 finally{b.disabled=false}};
$('nudge').onclick=()=>openMenu('backup');
function addSentences(txt,auto){let d;try{d=JSON.parse(String(txt).trim())}catch(e){if(!auto)$('snMsg').textContent=' That isn’t a sentences file.';return 0}
 const arr=Array.isArray(d)?d:d&&Array.isArray(d.sentences)?d.sentences:null;
 if(!arr){if(!auto)$('snMsg').textContent=' That isn’t a sentences file.';return 0}
 const have=new Set(getSL().map(x=>x.es));let n=0;
 for(const x of arr){if(!x||typeof x.es!=='string'||typeof x.en!=='string'||!x.es.trim()||have.has(x.es))continue;
  st.sent.push({id:nextSid(),es:x.es.trim(),en:x.en.trim(),words:Array.isArray(x.words)?x.words:[],level:lvl(x)});have.add(x.es);n++}
 save();bkShow();if(n)stats();if(n||!auto)$('snMsg').textContent=n?' Added '+n+' new sentence'+(n>1?'s':'')+'. Total: '+getSL().length+'.':' No new sentences in that file.';renderChips();if(mode==='sent'&&!auto)next();return n}
$('snLoad').onclick=()=>$('snFile').click();
/* New sentences: sentences/index.json (next to the app) lists the sentence files. Files not loaded
   yet are added on opening and when the phone comes back online, without leaving the current card. */
let snBusy=false;
/* After a reset the progress may lack sentences from the files: load them all again (duplicates are skipped). */
function reloadSentences(){sf={};try{localStorage.removeItem(SFKEY)}catch(e){}loadSentences()}
async function loadSentences(){if(snBusy||!navigator.onLine)return;snBusy=true;
 try{const r=await fetch('sentences/index.json',{cache:'no-cache'});if(!r.ok)return;const idx=await r.json();let added=0;
  for(const e of Array.isArray(idx.files)?idx.files:[]){const name=String(e&&e.name||e);if(!/^[\w.-]+\.json$/.test(name)||sf[name])continue;
   const f=await fetch('sentences/'+name,{cache:'no-cache'});if(!f.ok)continue;
   added+=addSentences(await f.text(),true)||0;sf[name]=1;try{localStorage.setItem(SFKEY,JSON.stringify(sf))}catch(e){}}
  if(added)$('snMsg').textContent=added+' new sentence'+(added>1?'s':'')+' arrived.'}
 catch(e){/* offline or not there yet: the next check will try again */}
 finally{snBusy=false}}
addEventListener('online',loadSentences);setTimeout(loadSentences,1500);
$('snFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{addSentences(await f.text())}catch(err){$('snMsg').textContent=' Could not read that file.'}e.target.value=''};
/* Field errors shown right under the field they belong to. */
function fieldErr(id,msg){const f=$(id),e=$(id+'Err');e.textContent=msg;if(msg)f.setAttribute('aria-invalid','true');else f.removeAttribute('aria-invalid')}
/* Menu: a modal with a home list of sections; a row opens its section, Back returns to the list.
   Esc, the close button or a tap outside closes it; focus returns to the button that opened it. */
const menu=$('menu'),SECS={home:'Menu',practice:'Settings',words:'Words',review:'Review list',conf:'Confusions',progress:'Progress',backup:'Backup'};let opener=null,curTab='home';
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Progress tab: three tiles, learned over time, answers per day, and a bar per deck.
   Until there are 3 days of real history the two charts show clearly labelled sample data. */
const svgNS='http://www.w3.org/2000/svg';
const el=(tag,a={},txt)=>{const e=document.createElementNS(svgNS,tag);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e};
const fmtDay=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString([],{day:'numeric',month:'short'})};
const lastDays=n=>{const out=[];const t=new Date();t.setHours(12,0,0,0);for(let i=n-1;i>=0;i--)out.push(dayKey(t.getTime()-i*864e5));return out};
function sampleLearned(){let v=2;return lastDays(30).map((k,i)=>[k,v=Math.min(1000,v+Math.round(1+Math.abs(Math.sin(i*1.7))*3))])}
function sampleAnswers(){return lastDays(14).map((k,i)=>{const a=Math.round(10+Math.abs(Math.sin(i*2.1))*30);return[k,{k:Math.round(a*.55),w:Math.round(a*.15),o:Math.round(a*.2),d:Math.round(a*.1)}]})}
function tipFor(box){let t=box.querySelector('.tip');if(!t){t=document.createElement('div');t.className='tip';t.hidden=true;box.appendChild(t)}return t}
const RANGES=[['7d','7D',7],['1m','1M',30],['3m','3M',90],['max','Max',0]];let lrange='1m';
function chartLearned(){const box=$('chLearned');box.innerHTML='';
 const keys=Object.keys(P().days).sort();let pts,sample=false;
 if(keys.length<3){pts=sampleLearned();sample=true}
 else{pts=[];let v=0;const first=new Date(keys[0]+'T12:00');for(let t=first.getTime();dayKey(t)<=keys[keys.length-1];t+=864e5){const k=dayKey(t);if(P().days[k])v=P().days[k][0];pts.push([k,v])}}
 const rn=RANGES.find(r=>r[0]===lrange)||RANGES[1];if(rn[2]&&pts.length>rn[2])pts=pts.slice(-rn[2]);
 $('rRange').innerHTML=RANGES.map(r=>`<button type="button" data-r="${r[0]}" aria-pressed="${r[0]===lrange}">${r[1]}</button>`).join('');
 const dl=pts[pts.length-1][1]-pts[0][1],setBig=i=>{$('rVal').textContent=pts[i][1]+' learned';$('rSub').textContent=i===pts.length-1?(dl>=0?'+':'')+dl+' in '+(rn[2]&&pts.length>=rn[2]?rn[1]:pts.length+' days')+' · '+fmtDay(pts[i][0]):fmtDay(pts[i][0])};
 show('sampleA',sample);$('noteA').textContent=sample?'Sample data: your own line starts today and fills in as you practise.':'Learned words at the end of each day.';
 const W0=320,H0=150,L=30,Rr=12,T=12,B=22,w=W0-L-Rr,h=H0-T-B;const max=Math.max(10,...pts.map(p=>p[1]));const top=Math.ceil(max/10)*10;
 const X=i=>L+(pts.length>1?i*w/(pts.length-1):w/2),Y=v=>T+h-v/top*h;
 const svg=el('svg',{viewBox:`0 0 ${W0} ${H0}`,role:'img','aria-label':'Words learned over time'+(sample?' (sample data)':'')+': '+pts[pts.length-1][1]+' now'});
 for(const g of [0,.5,1]){const v=Math.round(top*g);svg.appendChild(el('line',{x1:L,x2:W0-Rr,y1:Y(v),y2:Y(v),stroke:'var(--line)','stroke-width':1}));svg.appendChild(el('text',{x:L-6,y:Y(v)+4,'text-anchor':'end'},v))}
 svg.appendChild(el('text',{x:L,y:H0-4},fmtDay(pts[0][0])));if(pts.length>6)svg.appendChild(el('text',{x:L+w/2,y:H0-4,'text-anchor':'middle'},fmtDay(pts[Math.floor(pts.length/2)][0])));svg.appendChild(el('text',{x:W0-Rr,y:H0-4,'text-anchor':'end'},fmtDay(pts[pts.length-1][0])));
 const line=pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(' ');
 svg.appendChild(el('path',{d:line+` L${X(pts.length-1)} ${T+h} L${X(0)} ${T+h} Z`,fill:'var(--c1)',opacity:.12}));
 svg.appendChild(el('path',{d:line,fill:'none',stroke:'var(--c1)','stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'}));
 const last=pts.length-1;svg.appendChild(el('circle',{cx:X(last),cy:Y(pts[last][1]),r:4,fill:'var(--c1)',stroke:'var(--card)','stroke-width':2}));
 const cross=el('line',{y1:T,y2:T+h,stroke:'var(--muted)','stroke-width':1,'stroke-dasharray':'3 3',visibility:'hidden'}),dot=el('circle',{r:4,fill:'var(--c1)',stroke:'var(--card)','stroke-width':2,visibility:'hidden'});svg.append(cross,dot);
 const hit=el('rect',{x:L,y:T,width:w,height:h,fill:'transparent'});svg.appendChild(hit);box.appendChild(svg);const tip=tipFor(box);
 const move=e=>{const r=svg.getBoundingClientRect(),sx=(e.clientX-r.left)*W0/r.width;const i=Math.max(0,Math.min(last,Math.round((sx-L)/(pts.length>1?w/(pts.length-1):1))));
  const x=X(i),y=Y(pts[i][1]);for(const n of [cross,dot])n.setAttribute('visibility','visible');cross.setAttribute('x1',x);cross.setAttribute('x2',x);dot.setAttribute('cx',x);dot.setAttribute('cy',y);
  tip.hidden=true;setBig(i)};
 hit.addEventListener('pointermove',move);hit.addEventListener('pointerdown',move);hit.addEventListener('pointerleave',()=>{setBig(last);cross.setAttribute('visibility','hidden');dot.setAttribute('visibility','hidden')});setBig(last)}
$('rRange').onclick=e=>{const b=e.target.closest('button[data-r]');if(b){lrange=b.dataset.r;chartLearned();logEv('chart_range',{extra:{r:lrange}});save()}};
const AK=[['k','knew','--c1'],['w','wrong','--c2'],['o','from options','--c3'],['d',"didn't know",'--c4']];
function chartAnswers(){const box=$('chAnswers');box.innerHTML='';
 const by={};for(const r of st.log){if(r[2]!=='answer'||r[3]!==dir||typeof r[6]!=='number'||!'kowd'.includes(r[7]))continue;const k=dayKey(r[0]);(by[k]=by[k]||{k:0,o:0,w:0,d:0})[r[7]]++}
 let rows=lastDays(14).map(k=>[k,by[k]||{k:0,o:0,w:0,d:0}]),sample=false;
 if(Object.keys(by).length<3){rows=sampleAnswers();sample=true}
 show('sampleB',sample);
 const tot={k:0,o:0,w:0,d:0};for(const [,c] of rows)for(const [k] of AK)tot[k]+=c[k];
 $('legB').innerHTML=AK.map(([k,t,c])=>`<span><i style="background:var(${c})"></i>${t} ${tot[k]}</span>`).join('');
 $('noteB').textContent=sample?'Sample data: your own answers show here from now on.':'Every word answer, per day. Tap a bar for the numbers.';
 const W0=320,H0=150,L=30,Rr=6,T=10,B=22,w=W0-L-Rr,h=H0-T-B;const max=Math.max(5,...rows.map(([,c])=>c.k+c.o+c.w+c.d));const top=Math.ceil(max/5)*5;
 const bw=w/rows.length,Y=v=>v/top*h;
 const svg=el('svg',{viewBox:`0 0 ${W0} ${H0}`,role:'img','aria-label':'Answers per day, last 14 days'+(sample?' (sample data)':'')+': '+AK.map(([k,t])=>tot[k]+' '+t).join(', ')});
 for(const g of [0,.5,1]){const v=Math.round(top*g),y=T+h-Y(v);svg.appendChild(el('line',{x1:L,x2:W0-Rr,y1:y,y2:y,stroke:'var(--line)','stroke-width':1}));svg.appendChild(el('text',{x:L-6,y:y+4,'text-anchor':'end'},v))}
 svg.appendChild(el('text',{x:L,y:H0-4},fmtDay(rows[0][0])));svg.appendChild(el('text',{x:W0-Rr,y:H0-4,'text-anchor':'end'},'Today'));
 const tip=tipFor(box);
 rows.forEach(([k,c],i)=>{let y=T+h;const x=L+i*bw+bw*.18,bwid=bw*.64;const g=el('g');const segs=AK.filter(([a])=>c[a]>0);
  segs.forEach(([a,,col],j)=>{const hh=Y(c[a]);const gap=j<segs.length-1?2:0;y-=hh;g.appendChild(el('rect',{x,y:y+gap/2,width:bwid,height:Math.max(0,hh-gap),rx:j===segs.length-1?3:1,fill:`var(${col})`}))});
  const hit=el('rect',{x:L+i*bw,y:T,width:bw,height:h,fill:'transparent'});g.appendChild(hit);svg.appendChild(g);
  const showTip=()=>{const r=svg.getBoundingClientRect();tip.hidden=false;tip.textContent=fmtDay(k)+'\n'+c.k+' knew · '+c.w+' wrong\n'+c.o+' from options · '+c.d+' didn’t know';const tw=tip.offsetWidth/2;tip.style.left=Math.min(Math.max((x+bwid/2)*r.width/W0,tw),r.width-tw)+'px';tip.style.top=((T+h-Y(c.k+c.o+c.w+c.d))*r.height/H0-8)+'px'};
  hit.addEventListener('pointerenter',showTip);hit.addEventListener('pointerdown',showTip);hit.addEventListener('pointerleave',()=>tip.hidden=true)});
 box.appendChild(svg)}
/* Last 7 days (v1.39.0), from the log, for the current direction: answers, share right, words that reached learned, days practised, trickiest words. */
function weekSummary(){const w=weekStats(st.log,dir,Date.now()),kp=(v,l)=>'<div class="kpi"><b>'+v+'</b><span>'+l+'</span></div>';
 $('weekK').innerHTML=w.n?kp(w.n,'answers')+kp(Math.round(w.ok/w.n*100)+'%','right')+kp(w.got,'reached learned'):'';
 $('weekNote').textContent=w.n?'Practised on '+w.days+' of the last '+CFG.WEEK_DAYS+' days.'+(w.top.length?' Trickiest: '+w.top.map(e=>W[e[0]].es+' (missed '+e[1]+'×)').join(', ')+'.':' No word was missed twice.'):'No answers in the last '+CFG.WEEK_DAYS+' days yet.'}
function renderProgress(){let n=0,l=0,d=0;for(const w of W){const c=status(w.i);if(c==='new')n++;else if(c==='learned')d++;else if(c!=='susp')l++}
 $('kLearned').textContent=d;$('kLearning').textContent=l;$('kNew').textContent=n;
 const ans=st.log.filter(r=>r[2]==='answer'),days=new Set(ans.map(r=>dayKey(r[0])));let streak=0;const t=new Date();t.setHours(12,0,0,0);let ms=t.getTime();if(!days.has(dayKey(ms)))ms-=864e5;while(days.has(dayKey(ms))){streak++;ms-=864e5}
 const today=ans.filter(r=>dayKey(r[0])===dayKey(Date.now())).length;
 $('progDir').textContent=dir==='es'?'Spanish → English':'English → Spanish';$('kLine').textContent=(streak?streak+'-day streak · ':'')+today+' answer'+(today===1?'':'s')+' today';
 weekSummary();chartLearned();chartAnswers();
 {const SL=getSL(),A=st.log.filter(r=>r[2]==='answer'&&r[3]===dir&&typeof r[6]==='string');let k=0,o=0,w=0,dd=0;for(const r of A){if(r[7]==='k')k++;else if(r[7]==='w')w++;else if(r[7]==='d')dd++;else o++}
  const sc=sentCounts(SL);$('sentTot').textContent=sc.d+' / '+SL.length+' learned';
  $('sentBox').innerHTML=['easy','medium','hard'].map(L=>{const xs=SL.filter(x=>lvl(x)===L),c=sentCounts(xs),N=xs.length||1;
   return `<div class="drow"><b>${L[0].toUpperCase()+L.slice(1)}</b><div class="trk" role="img" aria-label="${L}: ${c.d} learned, ${c.l} learning of ${xs.length}">${c.d?`<i style="width:${c.d/N*100}%;background:var(--c3)"></i>`:''}${c.l?`<i style="width:${c.l/N*100}%;background:var(--c3s)"></i>`:''}</div><span>${c.d} · ${c.l} / ${xs.length}</span></div>`}).join('');
  $('sentNote').textContent=A.length?A.length+' sentence answers: '+k+' knew, '+w+' wrong, '+dd+' didn’t know.'+(()=>{const t=Object.entries(P().sprob).sort((a,b)=>b[1]-a[1]).slice(0,5);return t.length?' Tripped you up: '+t.map(([w,n])=>(w==='*'?'structure':w)+' ×'+n).join(', ')+'.':''})():'No sentence answers yet.'}
 $('decksBox').innerHTML=decks.slice(1).map(dk=>{let a=0,b=0;for(let i=dk.a;i<dk.b;i++){const c=status(i);if(c==='learned')a++;else if(c==='learning')b++}const N=dk.b-dk.a;
  return `<div class="drow"><b>${dk.n}</b><div class="trk" role="img" aria-label="${dk.n}: ${a} learned, ${b} learning of ${N}">${a?`<i style="width:${a/N*100}%;background:var(--c1)"></i>`:''}${b?`<i style="width:${b/N*100}%;background:var(--c1s)"></i>`:''}</div><span>${a} · ${b}</span></div>`}).join('')}
function selectTab(name,focus){const from=curTab;curTab=name;for(const k in SECS)$('p-'+k).hidden=k!==name;
 $('menuTitle').textContent=SECS[name];show('menuBack',name!=='home');menu.scrollTop=0;
 if(name==='words')list();if(name==='progress')renderProgress();if(name==='conf')renderConf();if(name==='review'){renderReview();logEv('review_list',{extra:{n:reviewList().length}});save()}
 if(focus){if(name==='home'){const r=menu.querySelector('[data-sec="'+from+'"]');(r||menu.querySelector('.mrow')).focus()}else $('menuTitle').focus()}}
/* Review list (v1.69.0): words missed / not sure in the last 24 hours; each leaves 24 h after its press. #review opens it. */
const RVL={d:'Didn’t know',w:'Missed it',n:'Not sure'},rvLeft=t=>{const h=Math.max(1,Math.ceil((t+864e5-Date.now())/36e5));return h+' h left'};
function renderReview(){const L=reviewList().sort((a,b)=>({d:0,w:1,n:2}[a.k]-{d:0,w:1,n:2}[b.k])||b.t-a.t);
 $('rvCount').textContent=L.length?L.length+' word'+(L.length>1?'s':'')+' · each stays 24 hours':'Nothing to review. Words you answer Don’t know, Missed it or Not sure show here for 24 hours.';
 $('rvList').innerHTML=L.map(x=>{const w=W[x.i],m=MEMO[w.es],e=EXS[x.i];return '<div class="mpair">'+spkBtn('msay','Hear '+esc(w.es),' data-i="'+x.i+'"')+cpyBtn(w.es+(e?'\n'+e.es:''))+'<span><b>'+esc(w.es)+'</b> '+esc(w.en)+' <span class="box">'+RVL[x.k]+'</span> <small class="left">'+rvLeft(x.t)+'</small>'+(m&&m.p?'<small>'+esc(m.p[0])+' · '+esc(m.p[1])+'</small>':'')+(e?'<small>'+esc(e.es)+' — '+esc(e.en)+'</small>':'')+'</span></div>'}).join('');
 $('rvShare').disabled=!L.length;$('rvMsg').textContent=''}
$('rvList').onclick=e=>{const b=e.target.closest('.msay');if(b){logEv('audio',{item:+b.dataset.i,extra:{reviewList:1}});save();speakText(W[+b.dataset.i].es)}};
const rvLink=()=>location.origin+location.pathname+'#review';
$('rvShare').onclick=async()=>{const L=reviewList(),t='Mil palabras · review list\n'+L.map(x=>W[x.i].es+' = '+W[x.i].en+' ('+RVL[x.k]+')').join('\n');try{if(navigator.share){await navigator.share({title:'Review list',text:t,url:rvLink()});$('rvMsg').textContent='Shared.'}else{await navigator.clipboard.writeText(t);$('rvMsg').textContent='List copied.'}logEv('review_list',{extra:{n:L.length,share:1}});save()}catch(e){if(e&&e.name!=='AbortError')$('rvMsg').textContent='Could not share. Try Copy link.'}};
$('rvLink').onclick=async()=>{try{await navigator.clipboard.writeText(rvLink());$('rvMsg').textContent='Link copied. Opening it takes you straight to this list.'}catch(e){$('rvMsg').textContent=rvLink()}};
function openFromHash(){if(location.hash==='#review')openMenu('review')}
function openMenu(tab){opener=document.activeElement;selectTab(tab||'home');if(!menu.open)menu.showModal();if(tab)$('menuTitle').focus();else menu.querySelector('.mrow').focus()}
function setMode(m){if(mode===m&&!revQ)return;revQ=null;mode=m;logSettings();saveUI();renderChips();stats();next()}
function closeMenu(){if(!menu.open||menu.classList.contains('closing'))return;
 const done=()=>{menu.classList.remove('closing');menu.close();if(opener&&opener.focus)opener.focus({preventScroll:true})};
 if(reduced())return done();menu.classList.add('closing');setTimeout(done,160)}
$('menuBtn').onclick=()=>openMenu();$('mWords').onclick=()=>setMode('words');$('mSent').onclick=()=>setMode('sent');$('menuClose').onclick=closeMenu;
menu.addEventListener('cancel',e=>{e.preventDefault();closeMenu()});
menu.addEventListener('click',e=>{if(e.target===menu)closeMenu()});
menu.querySelectorAll('.mrow').forEach(b=>b.onclick=()=>selectTab(b.dataset.sec,true));
$('menuBack').onclick=()=>selectTab('home',true);
/* Topics: a button on the practice screen opens a sheet where any number of topics can be ticked. */
const topicNames=()=>topics.length<=2?topics.map(id=>topicOf(id).n).join(', '):topics.length+' topics';
const topicLabel=()=>!filterOn()?'All words':realOn()?(topics.length?'Real + '+(topics.length===1?topicOf(topics[0]).n:topics.length+' topics'):'Real words'):topicNames();
function topicSummary(){if(mode==='sent'){const SL=getSL();$('topicSum').textContent=SL.filter(x=>slevel==='all'||lvl(x)===slevel).length+' sentences';return}const n=filterOn()?topicWords().length:W.length;$('topicSum').textContent=n?(realOnly?'Real only · ':'')+(topics.length?topics.length+' topic'+(topics.length===1?'':'s')+' · ':'')+n+' words':'No real words in these topics yet'}
function focusChips(){const S=mode==='sent';$('fWords').classList.toggle('hide',S);$('fSent').classList.toggle('hide',!S);
 chips($('fDecks'),decks.map((d,i)=>[i,d.n]),deck,k=>{deck=+k},()=>{focusChips();renderTopics()});
 chips($('fLevels'),LEVELS.map(([k,t])=>[k,t+' ('+(k==='all'?getSL().length:getSL().filter(x=>lvl(x)===k).length)+')']),slevel,k=>{slevel=k},()=>{focusChips();renderTopics()});
 $('fReal').value=realP;$('fRealV').textContent=realP+'%'}
function renderTopics(){renderTopicsBtn();$('realChip').setAttribute('aria-pressed',String(realOnly));$('realIgn').setAttribute('aria-pressed',String(realIgnore));$('realChip').disabled=realIgnore;$('fReal').disabled=realIgnore;$('fWords').classList.toggle('realoff',realIgnore);$('realN').textContent=W.filter(w=>REAL[w.es]).length;
 $('topicChips').innerHTML=TOPICS.map(t=>'<button type="button" data-id="'+t.id+'" aria-pressed="'+topics.includes(t.id)+'">'+esc(t.n)+' <small>'+t.i.length+'</small></button>').join('');
 $('topicAll').disabled=mode==='sent'?!sentOn():!(filterOn()||realPe()>0||realOnly||realP>0||realIgnore);topicSummary()}
let topicsBefore='';
const focusKey=()=>[topics.join(),realOnly,realIgnore,realP,deck,slevel].join('|');
function openTopics(){topicsBefore=focusKey();focusChips();renderTopics();$('topicDlg').showModal();$('realChip').focus()}
function closeTopics(){const d=$('topicDlg');if(!d.open||d.classList.contains('closing'))return;const done=()=>{d.classList.remove('closing');d.close();$('topicBtn').focus();
  if(focusKey()!==topicsBefore){revQ=null;logSettings();saveUI();stats();renderChips();next()}};
 if(reduced())done();else{d.classList.add('closing');setTimeout(done,160)}}
$('topicBtn').onclick=openTopics;$('topicDone').onclick=closeTopics;$('topicX').onclick=closeTopics;
$('topicAll').onclick=()=>{if(mode==='sent')slevel='all';else{topics=[];realOnly=false;realIgnore=false;realP=0}focusChips();renderTopics()};
$('fReal').oninput=()=>{realP=+$('fReal').value;$('fRealV').textContent=realP+'%';renderTopics()};
$('realChip').onclick=()=>{realOnly=!realOnly;renderTopics();$('realChip').focus()};
$('realIgn').onclick=()=>{realIgnore=!realIgnore;renderTopics();$('realIgn').focus()};
$('topicChips').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id;topics=topics.includes(id)?topics.filter(x=>x!==id):[...topics,id];b.setAttribute('aria-pressed',String(topics.includes(id)));renderTopics()};
$('topicDlg').addEventListener('cancel',e=>{e.preventDefault();closeTopics()});
$('topicDlg').addEventListener('click',e=>{if(e.target===$('topicDlg'))closeTopics()});
renderTopics();
logEv('open',{extra:{v:appVersion()}});lastSet=JSON.stringify({mode,dir,deck,slevel,auto,lapseX,pickW,brakeN,capN,goalN,theme,listen,missWait,speechRate,topics,realOnly,realIgnore,realP,meet,guardN,ctxOn});save();
renderChips();stats();next();bkShow();

openFromHash();addEventListener('hashchange',openFromHash);
