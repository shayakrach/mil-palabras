/* Runtime state shared by the other files: current card, settings, mode. Defaults come from config.js. */
let lowp={es:{},en:{}},pickW={...DEF_W},brakeN=DEFAULTS.brakeN,capN=DEFAULTS.capN,goalN=DEFAULTS.goalN,revQ=null,theme='auto',listen=true,listenW=true,soon=[],soonR=DEFAULTS.soonR,lis=false,peeked=false,missWait=DEFAULTS.missWait,speechRate=DEFAULTS.speechRate,topics=[],realOnly=false,realIgnore=false,realP=0,meet=true,meetOn=false,guardN=DEFAULTS.guardN,ctxOn=true,ctx=false;
let mode='words',lapseX=DEFAULTS.lapseX,qz=false,dir='es',deck=0,slevel='all',filter='all',cur=null,answered=false,tmr=0,recall=false,auto=false,spoken=false;
let missB0=0;/* step before the miss: words you already know (step 2+) wait at most 10 s, new ones the full wait */
let cardT=0,audioN=0,revealMs=null,lastSet='';
