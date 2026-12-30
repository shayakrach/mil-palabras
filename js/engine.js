/* Business logic, no DOM: the rules of the app (steps, scheduling, picking the next card, search, streaks, summaries). Reads state.js and config.js. */
const W=RAW.concat(REALX).map((s,i)=>{const p=s.split('|');return{i,k:i,es:p[0],en:p[1]}});
/* Sentences come from the files in the sentences/ folder next to the app (kept in progress, so backups carry them). */
const lvl=x=>['easy','medium','hard'].includes(x.level)?x.level:'easy';
const sentPool=()=>getSL().filter(x=>slevel==='all'||lvl(x)===slevel);
/* Each sentence gets a fixed ID (S1, S2, …) when it arrives, like the word numbers. */
const getSL=()=>{const m=new Map();for(const x of st.sent)if(x&&x.es&&!m.has(x.es))m.set(x.es,{...x,k:x.es,s:true});return [...m.values()]};
const nextSid=()=>'S'+(1+Math.max(0,...st.sent.map(x=>+String(x.id||'').slice(1)||0)));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const decks=[{n:'All',a:0,b:W.length}];for(let k=0;k<W.length;k+=CFG.DECK_SIZE)decks.push({n:(k+1)+'–'+Math.min(k+CFG.DECK_SIZE,W.length),a:k,b:Math.min(k+CFG.DECK_SIZE,W.length)});
const wstat=i=>P().stat[i]||{};
/* The words file for the listening coach: only words already seen, tab separated (the English has commas). Learning words
   and the most missed come first. A direction column is added only when English → Spanish has words. Over the size limit,
   English is cut to its first meaning, then rows are dropped from the end (the best-known words). Returns {text,n,left}. */
function wordsExport(dirs,words,max){const two=Object.keys(dirs.en.seen).length>0,rows=[];
 for(const d of two?['es','en']:['es']){const q=dirs[d];for(const w of words)if(q.seen[w.i]){const s=q.box[w.i]||0,c=q.stat[w.i]||{};rows.push({w,d,s,x:(c.w||0)+(c.d||0)})}}
 rows.sort((a,b)=>(a.s>=CFG.LEARNED_BOX)-(b.s>=CFG.LEARNED_BOX)||b.x-a.x||a.w.i-b.w.i);
 const size=t=>new TextEncoder().encode(t).length,head=['spanish','english','status','step','times_wrong',...(two?['direction']:[])].join('\t');
 const line=(r,short)=>[r.w.es,short?r.w.en.split(/[,;]/)[0].trim():r.w.en,r.s>=CFG.LEARNED_BOX?'learned':'learning',r.s,r.x,...(two?[r.d==='es'?'es-en':'en-es']:[])].join('\t');
 let lines=rows.map(r=>line(r));if(size([head,...lines].join('\n'))>max)lines=rows.map(r=>line(r,true));
 let n=lines.length,used=size([head,...lines].join('\n')+'\n');while(used>max&&n)used-=size(lines[--n]+'\n');
 return{text:[head,...lines.slice(0,n)].join('\n')+'\n',n,left:lines.length-n}}
const tricky=i=>{const c=wstat(i);return (c.w||0)+(c.d||0)>=2&&(c.w||0)+(c.d||0)>(c.k||0)};
const bx=i=>P().box[i]||0, sus=i=>false;
const status=i=>sus(i)?'susp':!P().seen[i]?'new':bx(i)>=CFG.LEARNED_BOX?'learned':'learning';
/* Topic filter: any number of topics at once (empty = all words). Topics override the batch of 100. */
const topicOf=id=>TOPICS.find(t=>t.id===id)||null;
const topicIdx=ids=>[...new Set(ids.flatMap(id=>(topicOf(id)||{i:[]}).i))].sort((a,b)=>a-b);
/* v1.75.1: "Ignore real filter" keeps the Real tag on real words but switches off the Only-real filter and the extra chance, so real words are drawn like any other word. */
const realOn=()=>realOnly&&!realIgnore,realPe=()=>realIgnore?0:realP;
const filterOn=()=>topics.length>0||realOn();
/* Real filter (v1.65.0): realOnly narrows the topics (or all words) to the words tagged real in data/real.js. */
const topicWords=()=>filterOn()?(topics.length?topicIdx(topics).map(i=>W[i]).filter(Boolean):W).filter(w=>!realOn()||REAL[w.es]):null;
const pool=()=>(topicWords()||W.slice(decks[deck].a,decks[deck].b)).filter(w=>!sus(w.i));
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\s+/g,' ').trim();

/* The three weights always add up to 100: moving one rescales the other two in proportion. */
function normW(){const ks=['due','new','learn'],t=ks.reduce((a,k)=>a+pickW[k],0);if(t===100)return;
 if(!t){pickW={...DEF_W};return}let sum=0;for(const k of ks){pickW[k]=Math.round(pickW[k]/t*100);sum+=pickW[k]}
 const big=ks.reduce((a,k)=>pickW[k]>pickW[a]?k:a,'due');pickW[big]+=100-sum}
function setW(k,v){const o=['due','new','learn'].filter(x=>x!==k);v=Math.max(0,Math.min(100,Math.round(v)));const rest=100-v,t=pickW[o[0]]+pickW[o[1]];
 let a=t?Math.round(pickW[o[0]]/t*rest):Math.round(rest/2);pickW[k]=v;pickW[o[0]]=a;pickW[o[1]]=rest-a}
/* Spaced repetition pick: mostly due reviews, then new items in order, otherwise weak ones. */
/* Card choice: three kinds of card – due reviews, new items (in order), learning items (seen, below learned, not due) –
   are drawn by weight (Settings → How cards are chosen). A kind with nothing available is skipped. For words only:
   an optional soft brake lowers the new-word weight as unfinished words (step 0–1) pile up, and an optional daily cap
   sets it to 0 once enough new words were started today. If nothing is available, any seen item is reviewed. */
const newToday=()=>{const nd=P().newday;return nd&&nd.d===dayKey(Date.now())?nd.n:0};
function pickCalc(p,B,S,words){const now=Date.now();
 const due=p.filter(x=>S[x.k]&&(B[x.k]||0)<5&&now>=S[x.k]+GAP[B[x.k]||0]),ds=new Set(due);
 const fresh=p.filter(x=>!S[x.k]),learn=p.filter(x=>S[x.k]&&(B[x.k]||0)<CFG.LEARNED_BOX&&!ds.has(x));
 let wn=pickW.new;
 if(words){const un=p.filter(x=>S[x.k]&&(B[x.k]||0)<CFG.RECALL_BOX).length;if(guardN&&un>=guardN)wn=0;else if(capN&&newToday()>=capN)wn=0;else if(brakeN)wn*=Math.max(.1,1-un/brakeN)}
 return{lists:[due,fresh,learn],w:[pickW.due,wn,pickW.learn]}}
const recentS=[];/* keys of the last sentence cards shown */
function noteSentence(k){recentS.push(k);if(recentS.length>CFG.SENT_REPEAT_WINDOW)recentS.shift()}
/* Low priority (v1.73.0): words Shay marked "not now" are mostly left out of the draw for CFG.LOWP_DAYS days; per direction, in `lowp` = {dir:{index:untilMs}}. */
/* Usage score (v1.74.0): Zipf scale from data/usage.js. 3 = 1 word in a million, 5 = 1 in 10,000, 7 = 1 in 100. */
const useBand=z=>z>=6?'Very common':z>=5?'Common':z>=4?'Everyday':'Less common';
const useTip=z=>'Usage '+z.toFixed(1)+' of 8 · '+useBand(z)+' · about 1 in '+(Math.round(1e9/Math.pow(10,z)/10)*10).toLocaleString('en-US')+' words';
const isLow=w=>{const u=(lowp[dir]||{})[w.i];return !!u&&u>Date.now()};
function pickGen(p,B,S,words){if(!p.length)return null;
 if(words&&p.length>1){const q=p.filter(x=>!isLow(x)||Math.random()<CFG.LOWP_KEEP);if(q.length)p=q}
 if(p.length>1)p=p.filter(x=>x!==cur);/* never show the same card twice in a row */
 if(!words){const n=k=>recentS.filter(x=>x===k).length,q=p.filter(x=>n(x.k)<CFG.SENT_REPEAT_MAX);if(q.length)p=q}/* a sentence you are unsure of does not keep coming back */
 if(words&&realPe()>0&&Math.random()*100<realPe()){const q=p.filter(x=>REAL[x.es]);if(q.length)p=q}/* Real-words share (Settings → How cards are chosen) */
 const c=pickCalc(p,B,S,words),g=[0,1,2].filter(i=>c.lists[i].length&&c.w[i]>0);
 if(!g.length){const sp=p.filter(x=>S[x.k]);return sp.length?rnd(sp):p[0]}
 let r=Math.random()*g.reduce((t,i)=>t+c.w[i],0),k=g[g.length-1];for(const i of g){if((r-=c.w[i])<=0){k=i;break}}
 return k===1?c.lists[1][0]:rnd(c.lists[k])}

/* Unsure words waiting to come back (one list per direction, `d`). Each new word card counts them down; returns the first
   one that is due and in the pool. */
function takeSoon(list,p,current,d){for(const x of list)if(x.d===d)x.left--;const i=list.findIndex(x=>x.d===d&&x.left<=0&&x.w!==current&&p.includes(x.w));return i<0?null:list.splice(i,1)[0].w}
/* The pool without the words still waiting, so the normal picker does not show them early (unless nothing else is left). */
function notWaiting(list,p,d){const q=p.filter(x=>!list.some(y=>y.w===x&&y.d===d&&y.left>0));return q.length?q:p}
/* A random number of cards within a range like '8-13'. */
function soonDelay(range,r){const[lo,hi]=(range==='off'?DEFAULTS.soonR:range).split('-').map(Number);return lo+Math.floor(r*(hi-lo+1))}
const qText=w=>dir==='es'?w.es:w.en, aText=w=>dir==='es'?w.en:w.es;
function answerText(){if(cur.s)return dir==='es'?cur.en:cur.es;if(!qz)return aText(cur);return cur.es+' = '+cur.en}

const wrongMs=()=>missWait===0?0:(missB0>=CFG.RECALL_BOX?Math.min(missWait,CFG.KNOWN_MISS_MAX_S):missWait)*1000;
const WIDX={};W.forEach(w=>{if(!(w.es in WIDX))WIDX[w.es]=w.i});
const sentTokens=t=>{const seen=new Set(),o=[];for(const x of t.replace(/[¿?¡!.,;:"“”()]/g,' ').split(/\s+/)){const k=x.toLowerCase();if(k&&!seen.has(k)){seen.add(k);o.push(k)}}return o};
/* Sentence progress: same steps as words, keyed by the Spanish text. */
const sStatus=x=>!P().sseen[x.es]?'new':(P().sbox[x.es]||0)>=CFG.LEARNED_BOX?'learned':'learning';
function sentCounts(list){let n=0,l=0,d=0;for(const x of list){const c=sStatus(x);if(c==='new')n++;else if(c==='learned')d++;else l++}return{n,l,d}}
function dayInfo(){const per={};for(const r of st.log)if(r[2]==='answer'){const k=dayKey(r[0]);per[k]=(per[k]||0)+1}
 const need=goalN||1,t=new Date();t.setHours(12,0,0,0);let ms=t.getTime(),streak=0;const today=per[dayKey(ms)]||0;
 if(today<need)ms-=864e5;while((per[dayKey(ms)]||0)>=need){streak++;ms-=864e5}
 return{today,streak}}
/* Review of missed words: words answered wrong / don't know since the start of yesterday (this direction) and not answered right since. */
function missedWords(){const t=new Date();t.setHours(0,0,0,0);const from=t.getTime()-864e5,last={};
 for(const r of st.log)if(r[2]==='answer'&&r[3]===dir&&typeof r[6]==='number'&&r[0]>=from)last[r[6]]=r[7];
 return Object.keys(last).filter(i=>(last[i]==='w'||last[i]==='d')&&W[i]&&!sus(+i)).map(Number)}
/* Review list (v1.69.0): words pressed Don't know / Missed it / Not sure (or needed options) in the last 24 hours (this direction, Words mode); each word leaves the list 24 h after its latest such press. */
function reviewList(){const now=Date.now(),seen={},out=[];
 for(let n=st.log.length-1;n>=0;n--){const r=st.log[n];if(r[0]<now-864e5)break;if(r[2]!=='answer'||r[3]!==dir||typeof r[6]!=='number'||!W[r[6]]||seen[r[6]]!==undefined)continue;const x=r[13]||{};
  const k=r[7]==='d'?'d':r[7]==='w'?'w':(r[7]==='o'||x.grade===1)?'n':null;if(k){seen[r[6]]=1;out.push({i:r[6],k,t:r[0]})}}
 return out}
/* Backlog guard (v1.35.0): with guardN or more words at steps 0-1, no new word is started until some are reviewed. */
function unfinished(){const B=P().box,Se=P().seen;return pool().filter(x=>Se[x.k]&&(B[x.k]||0)<CFG.RECALL_BOX).length}
function guardActive(){return mode==='words'&&!revQ&&guardN>0&&unfinished()>=guardN}
/* Search: ranks exact matches first, then whole-word matches, then partial ones. Accents are ignored. */
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function score(w,q){const e=norm(w.es),n=norm(w.en);
 if(e===q)return 0;
 const parts=n.split(/[,;:()]+/).map(x=>x.trim().replace(/^(to|the|a|an) /,'')).filter(Boolean);
 if(parts.includes(q)||n===q)return 1;
 if(e.startsWith(q))return 2;
 if(new RegExp('(^|[^a-z])'+reEsc(q)+'($|[^a-z])').test(n))return 3;
 if(new RegExp('(^|[^a-z])'+reEsc(q)).test(n))return 4;
 if(e.includes(q))return 5;
 if(n.includes(q))return 6;
 return -1}
const dayKey=ms=>{const d=new Date(ms);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
/* Pure scheduling rule (v1.40.0): the step a card gets after an answer. g: 0 = miss, 1 = hard, 2 = knew it.
   A miss on a learned word is a lapse: forgiven (stays learned, due again in about an hour) until lapseX misses, then it goes back to
   Learning at the recall step. A clue used before the answer caps the step (never "learned" because of that answer). */
function nextBox(b0,g,o){let b=g===0?0:g===1?Math.max(1,b0):Math.min(CFG.LAST_BOX,b0+1),lapse=o.lapseN,info=null;
 if(!o.sentence&&b0>=CFG.LEARNED_BOX){if(g===0){const n=(o.lapseN||0)+1;if(n>=o.lapseX){b=CFG.RECALL_BOX;lapse=0;info={lapse:n,demoted:1}}else{b=CFG.LEARNED_BOX;lapse=n;info={lapse:n}}}else if(g===2&&b0>=CFG.LEARNED_BOX+1&&!o.hinted)lapse=0}
 if(o.hinted&&!o.sentence&&b>Math.max(CFG.CLUE_MAX_BOX,b0))b=Math.max(CFG.CLUE_MAX_BOX,b0);
 return{b,lapse,info}}
/* Last 7 days from the log (one direction): answers, right, words that reached learned, days practised, trickiest words. */
function weekStats(log,dirv,now){const from=now-CFG.WEEK_DAYS*CFG.DAY_MS,A=log.filter(r=>r[2]==='answer'&&r[3]===dirv&&r[0]>=from&&typeof r[6]==='number');
 const days=new Set(A.map(r=>dayKey(r[0]))),ok=A.filter(r=>r[7]==='k'||r[7]==='o').length,got=new Set(A.filter(r=>r[8]<CFG.LEARNED_BOX&&r[9]>=CFG.LEARNED_BOX).map(r=>r[6]));
 const miss={};for(const r of A)if(r[7]==='w'||r[7]==='d')miss[r[6]]=(miss[r[6]]||0)+1;
 const top=Object.entries(miss).filter(e=>e[1]>=2&&W[e[0]]).sort((a,b)=>b[1]-a[1]).slice(0,3);
 return{n:A.length,ok,days:days.size,got:got.size,top}}

/* Summary for the coach chat: the last CFG.COACH_DAYS days of Spanish → English. It goes at the START of the backup,
   because the reader that chat uses stops after about 100,000 characters. Pure: everything comes in as arguments.
   `name` turns a log item (sentence ID, word number) into its Spanish text. replays = plays beyond the first. */
function listenSummary(log,dirState,sentences,words,now){
 const from=now-CFG.COACH_DAYS*CFG.DAY_MS,byId={};for(const x of sentences)if(x&&x.id)byId[x.id]=x;
 const name=i=>typeof i==='number'?(words[i]||{}).es:byId[i]?byId[i].es:i;
 const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n),timesList=(o,n)=>top(o,n).map(([es,times])=>({es,times}));
 const zero=()=>({knew:0,barely:0,missed:0,dontKnow:0,peeks:0,replays:0});
 const total={cards:0,right:0,wrong:0,listen:zero(),speakerTaps:0,slowTaps:0,storyRight:0,storyAnswers:0},days={},sent={},missed={},items={};
 const day=k=>days[k]||(days[k]={date:k,cards:0,right:0,wrong:0,listen:zero(),speakerTaps:0,speeds:new Set(),missed:{},items:{}});
 const item=(o,es)=>o[es]||(o[es]={taps:0,replays:0});
 const perItem=(o,n)=>Object.entries(o).sort((a,b)=>b[1].taps+b[1].replays-a[1].taps-a[1].replays).slice(0,n).map(([es,v])=>({es,...v}));
 for(const r of log){const [t,,event,dirv,,,id,result,,b,,,audio,x]=r;if(t<from||dirv!=='es')continue;const e=x||{};
  if(event==='answer'){const d=day(dayKey(t)),es=name(id),ok=result==='k'||result==='o',re=Math.max(0,(audio||0)-1);
   for(const o of [d,total]){o.cards++;o[ok?'right':'wrong']++}
   if(!ok&&typeof id==='number'){missed[es]=(missed[es]||0)+1;d.missed[es]=(d.missed[es]||0)+1}
   if(re){item(items,es).replays+=re;item(d.items,es).replays+=re}
   const byEar=e.fmt==='listen'||e.listen;
   if(byEar){const s=e.fmt!=='listen'?{heard:0,...zero()}:sent[id]||(sent[id]={id,es,step:0,heard:0,...zero()});s.heard++;s.step=b;
    const k=result==='d'?'dontKnow':e.grade===2?'knew':e.grade===1?'barely':'missed';
    for(const o of [s,d.listen,total.listen]){o[k]++;o.replays+=re;if(e.peek)o.peeks++}}}
  else if(event==='audio'&&!e.story){const d=day(dayKey(t)),es=name(id);d.speakerTaps++;total.speakerTaps++;d.speeds.add(e.rate||1);if(e.rate)total.slowTaps++;
   if(es){item(items,es).taps++;item(d.items,es).taps++}}
  else if(event==='story_answer'){total.storyAnswers++;if(result==='k')total.storyRight++}}
 /* Words learned / learning at the end of each day, from the daily snapshots. */
 for(const [k,v] of Object.entries(dirState.days))if(k>=dayKey(from)){const d=day(k);d.learned=v[0];d.learning=v[1]}
 const miss=c=>(c.w||0)+(c.d||0);
 return{days:CFG.COACH_DAYS,total,
  byDay:Object.values(days).sort((a,b)=>a.date<b.date?1:-1).map(({speeds,missed,items,...d})=>({...d,speeds:[...speeds].sort(),mostMissedWords:timesList(missed,5),perItem:perItem(items,8)})),
  mostMissedWords:timesList(missed,15),perItem:perItem(items,20),
  listenSentences:Object.values(sent).sort((a,b)=>(b.missed+b.dontKnow+b.peeks)-(a.missed+a.dontKnow+a.peeks)).slice(0,30),
  hardestSentences:Object.entries(dirState.sstat).filter(([,c])=>miss(c)).sort((a,b)=>miss(b[1])-miss(a[1])).slice(0,10).map(([id,c])=>({id,es:name(id),missed:miss(c),knew:c.k||0})),
  trippedWords:top(dirState.sprob,15).map(([word,n])=>({word:word==='*'?'(sentence structure)':word,times:n}))}}
