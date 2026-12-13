/* Stories: short unseen texts with multiple-choice questions in English (v1.45.0). Files live in stories/ (listed in stories/index.json),
   are fetched like the sentence files and kept in localStorage so they work offline. Results are logged (story_* events) and kept per story. */
const STKEY=KEY+'-stories',SRKEY=KEY+'-storyres';
let stories=[],sres={},sfiles={},stBusy=false,stCur=null,stQ=0,stRight=0,stPicks=[];
try{stories=JSON.parse(localStorage.getItem(STKEY)||'[]')||[];sres=JSON.parse(localStorage.getItem(SRKEY)||'{}')||{}}catch(e){}
const storyOk=s=>s&&typeof s.id==='string'&&typeof s.title==='string'&&Array.isArray(s.es)&&s.es.length&&Array.isArray(s.questions)&&s.questions.length&&s.questions.every(q=>q&&typeof q.q==='string'&&Array.isArray(q.options)&&q.options.length>=2&&Number.isInteger(q.a)&&q.a>=0&&q.a<q.options.length);
const saveStories=()=>{try{localStorage.setItem(STKEY,JSON.stringify(stories));localStorage.setItem(SRKEY,JSON.stringify(sres))}catch(e){}};
async function loadStories(){if(stBusy||!navigator.onLine)return;stBusy=true;
 try{const r=await fetch('stories/index.json',{cache:'no-cache'});if(!r.ok)return;const idx=await r.json();
  for(const name of Array.isArray(idx.files)?idx.files:[]){if(!/^[\w.-]+\.json$/.test(String(name)))continue;
   const f=await fetch('stories/'+name,{cache:'no-cache'});if(!f.ok)continue;const d=await f.json();
   for(const s of Array.isArray(d.stories)?d.stories:[])if(storyOk(s)){const i=stories.findIndex(x=>x.id===s.id);if(i<0)stories.push(s);else stories[i]=s}}
  saveStories();if($('storyDlg').open&&stView==='list')renderStoryList()}
 catch(e){/* offline: the saved stories stay */}
 finally{stBusy=false}}
let stView='list';
/* While the story is being read, Listen is a Stop button. stUtt is the reading in progress (null = silent). */
let stUtt=null;
function storyPlaying(u){stUtt=u;const b=$('stSay');b.textContent=u?'■ Stop':'🔊 Listen';b.setAttribute('aria-label',u?'Stop reading':'Hear the story');
 if(u){const done=()=>{if(stUtt===u)storyPlaying(null)};u.addEventListener('end',done);u.addEventListener('error',done)}}
function stopStory(){if(!stUtt)return;stopSpeech();storyPlaying(null)}
function stShow(v){stopStory();stView=v;for(const id of['stList','stRead','stQuiz','stDone'])$(id).classList.toggle('hide',id!=='st'+{list:'List',read:'Read',quiz:'Quiz',done:'Done'}[v]);$('stBack').classList.toggle('hide',v==='list');$('stTitle').textContent=v==='list'||!stCur?'Stories':stCur.title}
function renderStoryList(){stShow('list');
 $('stList').innerHTML=stories.length?stories.map(s=>{const r=sres[s.id];return '<button type="button" class="strow" data-id="'+esc(s.id)+'"><b>'+esc(s.title)+'</b><span>'+esc(s.level||'easy')+' · '+s.questions.length+' questions'+(r?' · best '+r.best+'/'+s.questions.length:' · new')+'</span></button>'}).join(''):'<p class="hint">No stories yet. Connect to the internet once and they arrive by themselves.</p>'}
function openStory(id){stCur=stories.find(s=>s.id===id);if(!stCur)return;stShow('read');
 $('stText').innerHTML=stCur.es.map(p=>'<p>'+esc(p)+'</p>').join('');logEv('story_open',{item:stCur.id,extra:{n:(sres[id]||{}).n||0}})}
function startQuiz(){stQ=0;stRight=0;stPicks=[];stShow('quiz');showQ();logEv('story_quiz',{item:stCur.id})}
function showQ(){const q=stCur.questions[stQ];$('stQn').textContent='Question '+(stQ+1)+' of '+stCur.questions.length;$('stQtext').textContent=q.q;
 $('stOpts').innerHTML=q.options.map((o,i)=>'<button type="button" data-i="'+i+'">'+esc(o)+'</button>').join('');$('stNext').classList.add('hide');$('stNote').textContent='';$('stOpts').querySelector('button').focus()}
function pickAnswer(i){const q=stCur.questions[stQ],bs=[...$('stOpts').querySelectorAll('button')];if(bs.some(b=>b.disabled))return;
 const ok=i===q.a;if(ok)stRight++;stPicks.push(i);bs.forEach((b,k)=>{b.disabled=true;if(k===q.a)b.classList.add('right');else if(k===i)b.classList.add('wrong')});
 $('stNote').textContent=ok?'Right!':'Not quite. The answer is highlighted.';logEv('story_answer',{item:stCur.id,result:ok?'k':'w',extra:{q:stQ,picked:i}});
 const last=stQ===stCur.questions.length-1;$('stNext').textContent=last?'See result':'Next question';$('stNext').classList.remove('hide');$('stNext').focus()}
function nextQ(){if(stQ<stCur.questions.length-1){stQ++;showQ();return}
 const T=stCur.questions.length,r=sres[stCur.id]||{n:0,best:0};r.n++;r.last=stRight;r.best=Math.max(r.best,stRight);sres[stCur.id]=r;saveStories();
 logEv('story_done',{item:stCur.id,result:stRight===T?'k':'w',extra:{right:stRight,of:T}});save();
 stShow('done');$('stScore').textContent=stRight+' of '+T+' right';$('stMsg').textContent=stRight===T?'Perfect.':stRight>=T/2?'Good. Read it once more and try again?':'Read it again, then try the questions once more.'}
function openStories(){$('storyDlg').showModal();renderStoryList();loadStories()}
function closeStories(){const d=$('storyDlg');if(!d.open||d.classList.contains('closing'))return;stopStory();const done=()=>{d.classList.remove('closing');d.close();$('mStory').focus()};if(reduced())done();else{d.classList.add('closing');setTimeout(done,160)}}
$('mStory').onclick=openStories;$('stClose').onclick=closeStories;
$('stBack').onclick=()=>{if(stView==='quiz'||stView==='done')stShow('read');else renderStoryList()};
$('stList').onclick=e=>{const b=e.target.closest('.strow');if(b)openStory(b.dataset.id)};
$('stSay').onclick=()=>{if(stUtt){stopStory();return}if(!stCur)return;speakText(stCur.es.join(' '));logEv('audio',{item:stCur.id,extra:{story:1}})};
$('stGo').onclick=startQuiz;$('stOpts').onclick=e=>{const b=e.target.closest('button');if(b)pickAnswer(+b.dataset.i)};$('stNext').onclick=nextQ;
$('stAgain').onclick=()=>stShow('read');$('stTry').onclick=startQuiz;$('stAll').onclick=renderStoryList;
$('storyDlg').addEventListener('cancel',e=>{e.preventDefault();closeStories()});
addEventListener('online',loadStories);setTimeout(loadStories,2000);
