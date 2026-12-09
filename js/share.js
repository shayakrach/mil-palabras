/* Share my progress (v1.46.0): draws a picture card and opens the phone's share sheet (WhatsApp etc.); downloads it where files can't be shared. Works offline. */
const APP_URL='https://shayakrach.github.io/mil-palabras/';
/* The numbers on the card, for the current direction (real data only, never sample data). */
function shareData(){let learned=0;for(const w of W)if(status(w.i)==='learned')learned++;
 const week=weekStats(st.log,dir,Date.now()),streak=dayInfo().streak,D=P().days,keys=Object.keys(D).sort();let v=0;const line=[];
 if(keys.length)for(let t=new Date(keys[0]+'T12:00').getTime();dayKey(t)<=keys[keys.length-1];t+=DAY){const k=dayKey(t);if(D[k])v=D[k][0];line.push(v)}
 return{learned,streak,answers:week.n,right:week.n?Math.round(week.ok/week.n*100):null,line:line.slice(-30),lang:dir==='es'?'Spanish → English':'English → Spanish'}}
function drawShareCard(d){const c=document.createElement('canvas'),X=1080,Y=1350;c.width=X;c.height=Y;const g=c.getContext('2d');
 const ink='#2a1a14',muted='#7a6158',rust='#b0502a',peach='#f4a27a';
 const box=(x,y,w,h,r,fill)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fillStyle=fill;g.fill()};
 const text=(t,x,y,size,color,weight,font)=>{g.font=(weight||400)+' '+size+'px '+(font||'Rubik, system-ui, sans-serif');g.fillStyle=color;g.textAlign='center';g.fillText(t,x,y)};
 g.fillStyle='#fbf3ee';g.fillRect(0,0,X,Y);
 g.fillStyle='#f9dccb';g.beginPath();g.arc(940,150,300,0,7);g.fill();g.fillStyle='#f8c9ac';g.beginPath();g.arc(940,150,185,0,7);g.fill();
 g.fillStyle='#f6dccd';g.beginPath();g.moveTo(0,1180);g.quadraticCurveTo(300,1020,700,1200);g.quadraticCurveTo(900,1290,1080,1180);g.lineTo(X,Y);g.lineTo(0,Y);g.fill();
 g.fillStyle='#f0c3a9';g.beginPath();g.moveTo(0,1290);g.quadraticCurveTo(420,1180,720,1270);g.quadraticCurveTo(920,1320,1080,1250);g.lineTo(X,Y);g.lineTo(0,Y);g.fill();
 text('MIL PALABRAS',540,130,60,ink,600,'Oswald, sans-serif');
 text(String(d.learned),540,420,260,rust,600,'Oswald, sans-serif');
 text('Spanish word'+(d.learned===1?'':'s')+' learned',540,500,48,ink,600);
 box(140,540,800,22,11,'#efdcd2');if(d.learned)box(140,540,Math.max(22,800*d.learned/W.length),22,11,peach);
 text('out of '+W.length.toLocaleString('en-US')+' most common words',540,610,30,muted);
 const tiles=[[d.streak,'day streak'],[d.answers,'answers this week'],[d.right===null?'–':d.right+'%','right this week']];
 tiles.forEach((t,i)=>{const x=70+i*320;box(x,660,300,180,32,'#fffbf8');text(String(t[0]),x+150,755,72,ink,600,'Oswald, sans-serif');text(t[1],x+150,806,28,muted)});
 box(70,870,940,250,32,'#fffbf8');
 if(d.line.length>=3){text('Words learned over time',540,920,30,muted,600);const max=Math.max(1,...d.line),px=i=>120+i*840/(d.line.length-1),py=v=>1085-v/max*130;
  g.beginPath();d.line.forEach((v,i)=>i?g.lineTo(px(i),py(v)):g.moveTo(px(i),py(v)));g.strokeStyle=rust;g.lineWidth=8;g.lineJoin=g.lineCap='round';g.stroke();
  g.lineTo(px(d.line.length-1),1090);g.lineTo(px(0),1090);g.closePath();g.fillStyle='rgba(244,162,122,.25)';g.fill()}
 else{text('¡Vamos!',540,990,70,rust,600,'Oswald, sans-serif');text('Learning Spanish, one word at a time.',540,1060,34,muted)}
 text('Learn with me',540,1225,34,ink,600);text(APP_URL.replace('https://','').replace(/\/$/,''),540,1285,32,ink);
 return c}
$('shareBtn').onclick=async()=>{const b=$('shareBtn'),m=t=>{$('shareMsg').textContent=t};b.disabled=true;m('Making your picture…');
 const name='mil-palabras-progress.png';let f=null;
 try{if(document.fonts)await Promise.race([Promise.all([document.fonts.load('600 60px Oswald'),document.fonts.load('600 40px Rubik')]).catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
  const d=shareData(),blob=await new Promise(r=>drawShareCard(d).toBlob(r,'image/png'));if(!blob)throw new Error('no picture');f=new File([blob],name,{type:'image/png'});
  const words='I’ve learned '+d.learned+' Spanish word'+(d.learned===1?'':'s')+' with Mil palabras. '+APP_URL;
  if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:words});m('Shared.')}
  else{download(f,name);m('Picture saved to Downloads. Attach it in WhatsApp.')}
  logEv('share',{extra:{learned:d.learned}});save()}
 catch(e){if(e&&e.name==='AbortError')m('Not shared – you closed the share menu.');
  else if(f){download(f,name);m('Sharing didn’t work, so the picture was saved to Downloads.')}
  else m('Could not make the picture on this device.')}
 finally{b.disabled=false}};
