/* Saving and loading: localStorage, migration of old saves, the event log, backup text. No screen code. */
/* Progress is kept separately for each direction (Spanish → English and English → Spanish): switching direction
   starts that direction from its own progress. Older progress (one shared set) becomes Spanish → English. */
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const fixDir=d=>{d=obj(d);return{box:obj(d.box),seen:obj(d.seen),sbox:obj(d.sbox),sseen:obj(d.sseen),stat:obj(d.stat),sstat:obj(d.sstat),days:obj(d.days),sdays:obj(d.sdays),sprob:obj(d.sprob),lapse:obj(d.lapse),newday:obj(d.newday)}};
const withIds=a=>{let n=Math.max(0,...a.map(x=>+String(x&&x.id||'').slice(1)||0));return a.map(x=>x&&!x.id?{...x,id:'S'+(++n)}:x)};
const upRow=r=>Array.isArray(r)&&r.length===7?[r[0]*1e3,'',"answer",r[6],r[5],null,r[1],r[2],r[3],r[4],null,null,null,null]:r;
const fix=s=>{s=obj(s);const dirs=s.dirs?obj(s.dirs):{es:s};
 return{dirs:{es:fixDir(dirs.es),en:fixDir(dirs.en)},sent:withIds(Array.isArray(s.sent)?s.sent.filter(x=>x&&x.es):[]),log:(Array.isArray(s.log)?s.log:[]).map(upRow).filter(Array.isArray)}};
const P=()=>st.dirs[dir]||st.dirs.es;
let st={};
try{st=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){}
st=fix(st);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
try{const p=JSON.parse(localStorage.getItem(KEY+'-ui')||'{}');mode=p.mode==='sent'?'sent':'words';dir=p.dir||dir;deck=p.deck??deck;slevel=p.slevel||slevel;auto=!!p.auto;lapseX=[1,2,3,4,5].includes(+p.lapseX)?+p.lapseX:DEFAULTS.lapseX;if(p.pickW&&['due','new','learn'].every(k=>p.pickW[k]>=0&&p.pickW[k]<=100))pickW={due:+p.pickW.due,new:+p.pickW.new,learn:+p.pickW.learn};normW();brakeN=[0,10,20,30].includes(+p.brakeN)?+p.brakeN:DEFAULTS.brakeN;capN=[0,5,10,20,30,50].includes(+p.capN)?+p.capN:DEFAULTS.capN;goalN=[0,10,20,50,100].includes(+p.goalN)?+p.goalN:DEFAULTS.goalN;theme=['light','dark'].includes(p.theme)?p.theme:'auto';listen=p.listen!==false;listenW=p.listenW!==false;soonR=SOON_RANGES.some(r=>r[0]===p.soonR)?p.soonR:DEFAULTS.soonR;meet=p.meet!==false;guardN=[0,20,40,60].includes(+p.guardN)&&p.guardN!==undefined?+p.guardN:DEFAULTS.guardN;ctxOn=p.ctxOn!==false;missWait=[0,4,10,30,60].includes(+p.missWait)&&p.missWait!==undefined?+p.missWait:DEFAULTS.missWait;realOnly=!!p.realOnly;realIgnore=!!p.realIgnore;realP=Math.max(0,Math.min(100,Math.round(+p.realP||0)));topics=(Array.isArray(p.topics)?p.topics:p.topic?[p.topic]:[]).filter(id=>topicOf(id));slowOn=p.slowOn===true;speechRate=RATES.some(r=>r[0]===+p.speechRate)?+p.speechRate:DEFAULTS.speechRate}catch(e){}
const saveUI=()=>{try{localStorage.setItem(KEY+'-ui',JSON.stringify({mode,dir,deck,slevel,auto,lapseX,pickW,brakeN,capN,goalN,theme,listen,listenW,soonR,missWait,speechRate,topics,realOnly,realIgnore,realP,meet,guardN,ctxOn}))}catch(e){}};
if(!decks[deck])deck=0;
const SESSION=Date.now().toString(36);
/* st.log keeps every word answer as [time (s), word index, kind k/o/w/d, step before, step after, mode, direction]:
   compact rows that are easy to load into a table later. P().days keeps a daily snapshot [learned, learning]. */
/* Every behaviour is logged with a timestamp: answers (with response time, time since the item was last seen,
   audio plays, reveal time, the wrong option picked or the wrong text typed), audio taps, early Next, setting
   changes, app opened / hidden / shown, backup and reset (restore rows only in older logs). */
function logEv(event,o={}){st.log.push([Date.now(),SESSION,event,dir,mode,deck,o.item??null,o.result??null,o.b0??null,o.b??null,o.ms??null,o.since??null,o.audio??null,o.extra??null])}
function logSettings(){const now=JSON.stringify({mode,dir,deck,slevel,auto,lapseX,pickW,brakeN,capN,goalN,theme,listen,listenW,soonR,missWait,speechRate,topics,realOnly,realIgnore,realP,meet,guardN,ctxOn});if(lastSet&&now!==lastSet){logEv('settings',{extra:JSON.parse(now)});save()}lastSet=now}
/* Backup. Restoring is done outside the app (Claude reads the backup). The backup also lists learned words in plain text, for the sentence skill. */
/* v3 adds st.log (every word answer) and P().days (daily learned/learning snapshot); logFields names the log columns. */
/* v4: progress per direction (st.dirs.es / st.dirs.en) and the event log (logFields names its columns).
   learned / learning are the Spanish → English lists, which the weekly sentences use. */
const stOf=(d,i)=>{const q=st.dirs[d];return!q.seen[i]?'new':(q.box[i]||0)>=CFG.LEARNED_BOX?'learned':'learning'};
const hasProgress=()=>Object.keys(st.dirs.es.seen).length+Object.keys(st.dirs.en.seen).length>0;
const listsOf=d=>({learned:W.filter(w=>stOf(d,w.i)==='learned').map(w=>w.es),learning:W.filter(w=>stOf(d,w.i)==='learning').map(w=>w.es)});
/* Words Shay asked another example sentence for: how many times and when last (from the log), so more can be written. */
/* Confusing words (v1.72.0): one tap on the card marks a word; the latest tap wins. The backup lists each marked word with what he picked instead (wrong options / typed text from its answers). */
function confusingSet(){const s=new Set(),seen=new Set();for(let n=st.log.length-1;n>=0;n--){const r=st.log[n];if(r[2]!=='confusing'||seen.has(r[6]))continue;seen.add(r[6]);if(r[7]==='on')s.add(r[6])}return s}
function confusingList(){const on=confusingSet(),m={};
 for(const r of st.log){if(r[2]==='confusing'&&r[7]==='on'&&on.has(r[6])){const o=m[r[6]]||(m[r[6]]={n:0,last:0,mix:{}});o.n++;o.last=Math.max(o.last,r[0])}}
 for(const r of st.log){if(r[2]!=='answer'||!m[r[6]]||r[7]==='k')continue;const x=r[13]||{},p=x.picked||x.typed;if(p)m[r[6]].mix[p]=(m[r[6]].mix[p]||0)+1}
 return Object.entries(m).map(([i,o])=>({es:W[i].es,en:W[i].en,marked:o.n,last:new Date(o.last).toISOString().slice(0,10),mixedWith:Object.entries(o.mix).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([w,n])=>w+' x'+n)})).sort((a,b)=>b.marked-a.marked)}
/* v1.75.0: the common mistakes of every word, not only the marked ones: which option or word was picked instead of the right one (word cards and the Confusions game). Top 40 pairs. */
function mixupList(){const m={};
 for(const r of st.log){if(r[7]==='k'||r[7]==='o')continue;const x=r[13]||{},p=x.picked;if(!p)continue;let w=null,src=null;
  if(r[2]==='answer'&&r[3]==='es'){const q=W[r[6]];if(q){w=q.es;src='cards'}}else if(r[2]==='conf_answer'){w=r[6];src='game'}
  if(!w)continue;const k=w+'>'+p+'>'+src,o=m[k]||(m[k]={w,p,src,n:0,last:0});o.n++;o.last=Math.max(o.last,r[0])}
 return Object.values(m).sort((a,b)=>b.n-a.n||b.last-a.last).slice(0,40).map(o=>({word:o.w,pickedInstead:o.p,times:o.n,last:new Date(o.last).toISOString().slice(0,10),source:o.src}))}
function exRequests(){const m={};for(const r of st.log){if(r[2]!=='more_ex')continue;const w=W[r[6]];if(!w)continue;const o=m[w.es]||(m[w.es]={n:0,last:0});o.n++;o.last=Math.max(o.last,r[0])}
 return Object.entries(m).map(([es,o])=>({es,asked:o.n,last:new Date(o.last).toISOString().slice(0,10)})).sort((a,b)=>b.asked-a.asked)}
/* The log goes last and newest first, so a reader that cuts the file off loses only the oldest rows. Nothing is dropped. */
const backupText=()=>JSON.stringify({app:'milpalabras',v:4,logFields:LOGF,logOrder:'newest first',appVersion:appVersion(),at:new Date().toISOString(),
 /* coach comes before the long parts on purpose (see listenSummary). */
 coach:{speed:speechRate,autoPlay:auto,listenCards:listen,...listenSummary(st.log,st.dirs.es,getSL(),W,Date.now())},
 ...listsOf('es'),byDirection:{es:listsOf('es'),en:listsOf('en')},
 confusing:confusingList(),mixups:mixupList(),lowPriority:lowList(),confusions:typeof confBackup==='function'?confBackup():null,moreExamples:exRequests(),
 sentenceCount:getSL().length,st:{...st,log:[...st.log].reverse()}});
const today=()=>new Date().toISOString().slice(0,10);
/* Back up: Android's share sheet (pick Drive), or a download where sharing files isn't possible.
   The file is .txt because Chrome won't share .json files; the content is the same JSON. */
const BKEY=KEY+'-backup';let bk={};try{bk=JSON.parse(localStorage.getItem(BKEY)||'{}')||{}}catch(e){}
/* Words waiting to come back, kept so they survive closing the app. */
const LOWKEY=KEY+'-lowp';try{const o=JSON.parse(localStorage.getItem(LOWKEY)||'{}');if(o&&typeof o==='object'){for(const d of ['es','en']){lowp[d]={};for(const[i,u]of Object.entries(o[d]||{}))if(W[i]&&u>Date.now())lowp[d][i]=u}}}catch(e){}
const saveLow=()=>{try{localStorage.setItem(LOWKEY,JSON.stringify(lowp))}catch(e){}};
const lowList=()=>{const out=[];for(const d of ['es','en'])for(const[i,u]of Object.entries(lowp[d]))if(u>Date.now()&&W[i])out.push({es:W[i].es,dir:d,until:new Date(u).toISOString().slice(0,10)});return out};
const SOONKEY=KEY+'-soon';try{const a=JSON.parse(localStorage.getItem(SOONKEY)||'[]');if(Array.isArray(a))soon=a.filter(x=>x&&W[x.i]&&x.left<99).map(x=>({w:W[x.i],left:x.left,d:x.d}))}catch(e){}
const saveSoon=()=>{try{localStorage.setItem(SOONKEY,JSON.stringify(soon.map(x=>({i:x.w.i,left:x.left,d:x.d}))))}catch(e){}};
const SFKEY=KEY+'-sentfiles';let sf={};try{sf=JSON.parse(localStorage.getItem(SFKEY)||'{}')||{}}catch(e){}
