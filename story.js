'use strict';
/* Sundown Territory: story, duels, companions, style and polish. */
Object.assign(P,{ch:0,dog:0,coat:0,hatc:0,steed:0,ownC:1,ownH:1,ownS:1,zoom:1,duels:0});
for(const k of['ch','dog','coat','hatc','steed','ownC','ownH','ownS','zoom','duels']){KEYS.push(k);FRESH[k]=P[k]}
const RANCH={x:51,y:23},PEN={x:53.5,y:21},MAE={x:49.5,y:24.5};
for(let y=RANCH.y-7;y<=RANCH.y+7;y++)for(let x=RANCH.x-7;x<=RANCH.x+7;x++){const i=y*N+x;if(props[i]&&!['fire','tent','crate'].includes(props[i].k)){props[i]=undefined;solid[i]=0}}
for(let y=18;y<21;y++)for(let x=46;x<49;x++){solid[y*N+x]=2}
buildings.push({x:46,y:18,w:3,h:3,z:54,wall:'#9a6238',roof:'#5a2c20',sign:'HOLLOWAY',door:{x:47.5,y:21.6}});

let M=null,cows=[],floats=[];
const dog={x:35,y:37,face:0,walk:0,bite:0};
const mae=person(MAE.x,MAE.y,{coat:'#7a3a5a',hat:'#e0d0a8'});

/* ----- story ----- */
const CHAPTERS=[
  {t:'Teeth in the Night',say:'"Wolves have been at my herd three nights running. Put them down and I\'ll make it worth your while."',pay:60},
  {t:'Strays',say:'"The shooting scattered my cattle. Ride behind them and push all five back into the pen."',pay:80},
  {t:'The Night Riders',say:'"Crane\'s men are coming to burn me out. Three waves, if I know him. Hold the ranch."',pay:140},
  {t:'The Strongbox',say:'"He took my deed, in a strongbox at Redstone Bluff. Get it back here before his rider moves it."',pay:180},
  {t:'High Noon',say:'"Silas Crane is waiting by the chapel. He wants it settled the old way. Don\'t draw early."',pay:400}
];
function around(c,r,min=0){for(let i=0;i<80;i++){const x=c.x+R(-r,r),y=c.y+R(-r,r);if(free(x,y,.4)&&Math.hypot(x-c.x,y-c.y)>=min)return{x,y}}return{x:c.x,y:c.y}}
function gunman(at,o){const p=person(at.x,at.y,Object.assign({hp:65,max:65,coat:'#2a2630',hat:'#5a1c14',story:true,kind:'pistol',bt:5},o));foes.push(p);return p}
function wave(n){for(let i=0;i<2+n;i++)gunman(around(RANCH,11,8),{alert:true,kind:['pistol','shotgun','rifle','pistol','bomber'][i]});toast(`Wave ${n} of 3`)}
function begin(){
  const c=P.ch;M={c};close();
  if(c===0)for(let i=0;i<4;i++){const a=around(RANCH,9,5);beasts.push(person(a.x,a.y,{kind:'wolf',hp:50,bite:1,story:true}))}
  if(c===1){cows=[];for(let i=0;i<5;i++){const a=around(PEN,9,5);cows.push(person(a.x,a.y,{penned:false}))}}
  if(c===2){M.wave=1;wave(1)}
  if(c===3){const k=CAMPS[1];M.box=around(k,1.5);for(let i=0;i<4;i++)gunman(around(k,4,1.5),{kind:['pistol','rifle','shotgun','bomber'][i]});M.left=0}
  toast(CHAPTERS[c].t);
}
function finish(){
  const c=M.c,ch=CHAPTERS[c];M=null;P.ch=c+1;P.money+=ch.pay;P.honor+=8;
  [523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.35),i*170));
  if(c===0){P.dog=1;dog.x=MAE.x;dog.y=MAE.y}
  save();
  menu(`<h2>Chapter ${c+1} complete</h2><p>You earned <b>$${ch.pay}</b>.</p>${c===0?'<p>Mae gives you her dog, <b>Biscuit</b>. He fetches drops and goes for anything that means you harm.</p>':''}${c===4?'<p>Silas Crane is finished, and the Holloway ranch stands. The territory is yours to ride.</p>':''}`,[['Ride on',close]]);
}
function fail(why){M=null;foes=foes.filter(f=>!f.story);beasts=beasts.filter(b=>!b.story);cows=[];toast(why)}
function talk(){
  if(P.ch>=5)return menu('<h2>Mae Holloway</h2><p>"Coffee\'s always on for you."</p>',[['Rest a while',()=>{P.hp=P.maxHp;close()}],['Leave',close]]);
  const c=CHAPTERS[P.ch];
  if(M)return menu(`<h2>${c.t}</h2><p>${c.say}</p>`,[['Leave',close]]);
  menu(`<h2>Chapter ${P.ch+1}: ${c.t}</h2><p>${c.say}</p><p>Pays $${c.pay}.</p>`,[
    P.job?['Finish your bounty first',close,true]:[P.ch===4?'Understood':'I\'ll do it',P.ch===4?()=>{M={c:4};close();toast('Crane waits at the chapel')}:begin],['Not yet',close]]);
}
const CHAPEL={x:46.5,y:34.6};

/* ----- duels ----- */
function duel(name,speed,win,lose){
  let at=0,timer,done=false;
  menu(`<h2>Duel: ${name}</h2><p style="text-align:center">Wait for the word, then hit DRAW. Draw early and you lose.</p><p id="dw" style="text-align:center;font:400 34px Rye,serif">Steady…</p>`,[['DRAW',()=>{}]]);
  const b=$('card').querySelector('button');
  const end=(ok,msg)=>{done=true;clearTimeout(timer);noise(.4,2400,.5);setTimeout(()=>menu(`<h2>${ok?'You were faster':'Too slow'}</h2><p>${msg}</p>`,[['Continue',()=>{close();(ok?win:lose)()}]]),250)};
  const go=e=>{if(e.type==='keydown'&&(e.repeat||!['Space','Enter'].includes(e.code)))return;e.preventDefault();if(done)return;
    if(!at)return end(false,'You drew before the word.');const t=(performance.now()-at)/1000;end(t<speed,`Your draw: ${t.toFixed(2)}s. ${name}: ${speed.toFixed(2)}s.`)};
  b.onpointerdown=go;b.onkeydown=go;
  timer=setTimeout(()=>{at=performance.now();$('dw').textContent='DRAW!';$('dw').style.color='#9c2f1f';beep(1400,.2,.15,'square');timer=setTimeout(()=>{if(!done)end(false,'You never cleared leather.')},1500)},R(1600,4200));
}
function challenger(){
  const n=['Kid Laramie','Dutch Morrow','Pale Annie','The Undertaker'],i=Math.min(P.duels,3),speed=[.6,.5,.43,.37][i],bet=[10,25,40,60][i];
  if(P.money<bet)return toast(`A duel costs $${bet}`);
  duel(n[i],speed,()=>{P.money+=bet;P.duels++;save();toast(`Won $${bet}`)},()=>{P.money-=bet;P.hp=Math.max(20,P.hp-30);save()});
}
const _sal=saloon;saloon=function(){
  _sal();const b=document.createElement('button');b.textContent='Quick-draw duel';b.onclick=()=>{close();challenger()};$('card').insertBefore(b,$('card').querySelector('button:last-of-type'));
};

/* ----- tailor & horses ----- */
const COATS=[['Red shirt','#7b2b22'],['Blue duster','#2f4f70'],['Black coat','#24222a'],['Buckskin','#b08048']];
const HATS=[['Tan hat','#8a6a44'],['Black hat','#1c1612'],['White hat','#e6dcc0'],['Red hat','#8c2a20']];
const STEEDS=[['Chestnut mare','#7a4a28',9,0],['Black stallion','#2a2220',10.5,150],['White mustang','#d8d0c0',11.5,260]];
function wardrobe(){
  const row=(list,key,own,price)=>list.map((v,i)=>{if(!price&&v[2]&&!(P[own]>>i&1))return null;const has=P[own]>>i&1,cost=price?v[3]:30;return[`${P[key]===i?'✓ ':''}${v[0]}${has?'':` ($${cost})`}`,()=>{if(!has){P.money-=cost;P[own]|=1<<i}P[key]=i;style();save();wardrobe()},!has&&P.money<cost]}).filter(Boolean);
  menu(`<h2>Outfitter</h2><p>You have <b>$${P.money}</b>. Coats, hats and horses.</p>`,[...row(COATS,'coat','ownC'),...row(HATS,'hatc','ownH'),...row(STEEDS,'steed','ownS',true),['Leave',close]]);
}
function style(){HORSE.c=STEEDS[P.steed][1];HORSE.run=STEEDS[P.steed][2]}
const _stable=stable;stable=function(){
  _stable();const b=document.createElement('button');b.textContent='Outfits and horses';b.onclick=wardrobe;$('card').insertBefore(b,$('card').querySelector('button:last-of-type'));
};
const _man=drawMan;drawMan=function(e,x,y,coat,hat,seated){if(e===P){coat=COATS[P.coat][1];hat=HATS[P.hatc][1]}_man(e,x,y,coat,hat,seated)};

/* ----- interactions & rules ----- */
const _int2=interaction;interaction=function(){
  if(!P.riding){
    if(dist(P,mae)<1.7)return{text:'Talk to Mae',fn:talk};
    if(M?.c===4&&dist(P,CHAPEL)<2.2)return{text:'Face Silas Crane',fn:()=>duel('Silas Crane',.45,finish,()=>{P.hp=Math.max(25,P.hp-40);toast('Winged. Crane waits for another go')})};
    if(M?.c===3&&M.box&&dist(P,M.box)<1.4)return{text:'Take the strongbox',fn:()=>{M.box=null;M.left=60;toast('Get it to Mae. 60 seconds');for(let i=0;i<3;i++)gunman(around(CAMPS[1],9,6),{alert:true})}};
  }
  return _int2();
};
const _job=sheriff;sheriff=function(){if(M)return menu("<h2>Sheriff's Office</h2><p>\"Finish your business with the Holloway woman first.\"</p>",[['Leave',close]]);_job()};
const _die3=die;die=function(){if(M&&M.c!==4)fail('Mission failed. Talk to Mae to try again');_die3()};
const _hit3=hit;hit=function(e,dmg){
  const h=e.hp;_hit3(e,dmg);
  if(e.hp<h)floats.push({x:e.x+R(-.2,.2),y:e.y,v:Math.round(h-e.hp),t:.8,k:e.hp<=0});
  if(h>0&&e.hp<=0)beep(160,.12,.1,'square');
};
function objective(){
  if(M){
    if(M.c===0){const w=beasts.filter(b=>b.story);return{at:w[0]||RANCH,s:`Wolves left: ${w.length}`}}
    if(M.c===1){const c=cows.filter(c=>!c.penned).sort((a,b)=>dist(a,P)-dist(b,P));return{at:c[0]&&dist(c[0],P)>3?c[0]:PEN,s:`Cattle penned: ${5-c.length}/5`}}
    if(M.c===2)return{at:foes.find(f=>f.story)||RANCH,s:`Hold the ranch: wave ${M.wave}/3`}
    if(M.c===3)return M.box?{at:M.box,s:'Get the strongbox'}:{at:mae,s:`Return to Mae: ${Math.ceil(M.left)}s`}
    return{at:CHAPEL,s:'Meet Crane at the chapel'}
  }
  if(P.job)return{at:P.job.camp,s:'Hunt '+P.job.b.name};
  return P.ch<5?{at:mae,s:`Story: see Mae Holloway`}:{at:buildings[1].door,s:'Bounty at the sheriff'};
}

/* ----- update ----- */
const _up3=update;update=function(dt){
  _up3(dt);if(paused)return;
  const wdt=steady?dt*.18:dt;
  for(const f of floats){f.t-=dt}floats=floats.filter(f=>f.t>0);
  if(P.dog){
    dog.bite-=wdt;
    if(dist(dog,P)>18){dog.x=P.x+.8;dog.y=P.y+.8}
    const enemy=[...beasts.filter(b=>b.kind==='wolf'),...foes.filter(f=>f.alert&&!f.flee&&!f.law)].find(e=>dist(e,P)<6);
    const loot=drops.find(d=>dist(d,P)<7&&dist(d,P)>1);
    const goal=enemy||loot||(dist(dog,P)>1.6?P:null);
    if(goal&&dist(dog,goal)>.6)step(dog,goal.x,goal.y,P.riding?10:6,wdt);
    if(enemy&&dist(dog,enemy)<1&&dog.bite<=0){dog.bite=1.2;hit(enemy,14);noise(.15,800,.25)}
    if(loot&&dist(dog,loot)<.7){loot.x=P.x;loot.y=P.y}
  }
  if(!M)return;
  if(M.c===0&&!beasts.some(b=>b.story))finish();
  else if(M.c===1){
    for(const c of cows){
      if(c.penned)continue;
      const d=dist(c,P);
      if(d<4){const a=Math.atan2(c.y-P.y,c.x-P.x),b=Math.atan2(PEN.y-c.y,PEN.x-c.x);step(c,c.x+Math.cos(a)+Math.cos(b)*.8,c.y+Math.sin(a)+Math.sin(b)*.8,3.4,wdt)}
      if(dist(c,PEN)<2.3){c.penned=true;beep(300,.4,.1,'sawtooth')}
    }
    if(cows.every(c=>c.penned))finish();
  }else if(M.c===2&&!foes.some(f=>f.story)){if(M.wave<3){M.wave++;P.ammo+=12;P.hp=Math.min(P.maxHp,P.hp+30);wave(M.wave)}else finish()}
  else if(M.c===3&&!M.box){if((M.left-=dt)<=0)fail('Too slow. The deed is gone, see Mae');else if(dist(P,mae)<2.5){foes=foes.filter(f=>!f.story);P.riding=false;finish()}}
};

/* ----- drawing ----- */
function drawCow(c){
  const p=iso(c.x,c.y),x=p.x,y=p.y,d=Math.cos(c.face)-Math.sin(c.face)>=0?1:-1,s=Math.sin(c.walk)*3;
  ell(x,y,22,8,'#0003');for(const k of[-12,11])line(x+k,y-14,x+k+(k<0?s:-s),y-1,'#3a2a20',5);
  ell(x,y-22,20,11,'#e6ddcc');ell(x-6,y-24,8,6,'#5a3420');ell(x+9,y-18,6,5,'#5a3420');ell(x+d*21,y-27,8,7,'#5a3420');line(x+d*18,y-33,x+d*14,y-38,'#e8dcb0',3);line(x+d*24,y-33,x+d*28,y-38,'#e8dcb0',3);
}
function drawDog(){
  const p=iso(dog.x,dog.y),x=p.x,y=p.y,d=Math.cos(dog.face)-Math.sin(dog.face)>=0?1:-1,s=Math.sin(dog.walk)*3;
  ell(x,y,11,4,'#0003');line(x-6,y-8,x-7+s,y-1,'#7a4c20',3);line(x+6,y-8,x+7-s,y-1,'#7a4c20',3);ell(x,y-10,10,5,'#c8882e');line(x-d*8,y-12,x-d*15,y-20+s,'#c8882e',3);ell(x+d*10,y-16,5.5,5,'#c8882e');ell(x+d*7,y-17,2.5,5,'#7a4c20');ell(x+d*15,y-15,3,2.5,'#2a1a10');
}
ITEMS.push((items,depth,vis)=>{
  if(P.dog&&vis(dog))items.push({k:depth(dog),f:drawDog});
  for(const c of cows)if(vis(c))items.push({k:depth(c),f:()=>drawCow(c)});
  if(vis(mae))items.push({k:depth(mae),f:()=>{const p=iso(mae.x,mae.y);mae.face=Math.atan2(P.y-mae.y,P.x-mae.x);drawMan(mae,p.x,p.y,mae.coat,mae.hat);if(!M&&P.ch<5){g.font='22px Rye,serif';g.textAlign='center';g.fillStyle='#ffd23a';g.fillText('★',p.x,p.y-58+Math.sin(now*3)*3)}}});
  for(let i=0;i<=5;i++)for(const[x,y]of[[PEN.x-2.5+i,PEN.y-2.5],[PEN.x-2.5,PEN.y-2.5+i]])items.push({k:x+y,f:()=>{const p=iso(x,y);line(p.x,p.y,p.x,p.y-18,'#5a3a22',5);line(p.x-8,p.y-12,p.x+8,p.y-12,'#8a6440',3)}});
  if(M?.box){const b=M.box;items.push({k:b.x+b.y,f:()=>{box(b.x-.3,b.y-.25,.6,.5,0,14,'#7a5224','#5a3a18','#c89a40')}})}
});
const _gr3=drawGround;drawGround=function(){
  const far=[];
  for(let i=-6;i<=N+6;i+=3)for(const o of[2.5,6,9.5]){far.push([i,-o],[-o,i],[i,N+o],[N+o,i])}
  g.fillStyle='#8d6038';g.fillRect(cam.x-W/Z,cam.y-H/Z,W*2/Z,H*2/Z);
  for(const[x,y]of far.sort((a,b)=>a[0]+a[1]-b[0]-b[1])){
    const k=Math.abs(x*37+y*53),p=iso(x,y);p.x+=k%29-14;p.y+=k%13-6;
    if(Math.abs(p.x-cam.x)>W/Z/2+150||Math.abs(p.y-cam.y)>H/Z/2+150)continue;
    const h=22+k%61,w=62+k%34,j=k%17-8,X=p.x,Y=p.y,T=Y-h;
    poly([X-w,Y,X-w*.4,Y+26,X+j,Y+34,X+j,T+20,X-w*.35,T+14+j/2,X-w*.7,T+j],'#9c5a34');
    poly([X+j,Y+34,X+w*.55,Y+22,X+w,Y-4,X+w*.68,T-j,X+w*.3,T+15,X+j,T+20],'#77432b');
    poly([X-w*.7,T+j,X-w*.35,T+14+j/2,X+j,T+20,X+w*.3,T+15,X+w*.68,T-j,X+w*.25,T-18-j,X-w*.3,T-16+j],k%2?'#b06c41':'#a9663d');
    line(X-w*.85,Y-h*.45,X+j,Y+30-h*.45,'#c8875044',3);line(X+j,Y+30-h*.45,X+w*.8,Y-h*.45,'#c8875028',3);
  }
  _gr3();
};
const _rd3=render;render=function(){
  _rd3();
  const scr=(o,z=0)=>{const p=iso(o.x,o.y);return[(p.x-cam.x)*Z+W/2,(p.y-z-cam.y)*Z+H/2]};
  g.save();g.textAlign='center';
  for(const f of floats){const[x,y]=scr(f,55+(1-f.t)*30);g.font=`700 ${f.k?20:15}px 'Zilla Slab',serif`;g.fillStyle='#000';g.fillText(f.v,x+1,y+1);g.fillStyle=f.k?'#ff6a40':'#ffe6a8';g.fillText(f.v,x,y)}
  const o=objective(),[x,y]=scr(o.at,30);
  if(x<40||y<60||x>W-40||y>H-60){
    const a=Math.atan2(y-H/2,x-W/2),r=Math.min((W/2-36)/Math.abs(Math.cos(a)||1e-3),(H/2-(W<620?230:70))/Math.abs(Math.sin(a)||1e-3));
    g.translate(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);g.rotate(a);poly([14,0,-9,-10,-4,0,-9,10],'#ffd23a');
  }
  g.restore();
};
const _hud3=hud;hud=function(){
  _hud3();const o=objective(),hh=time|0;
  $('goal').textContent=`${o.s} · ${Math.round(dist(P,o.at)*3)} m · ${hh%12||12} ${hh<12?'AM':'PM'}`;
  if(P.hp<40&&P.tonic&&!$('prompt').textContent)$('prompt').textContent=document.body.classList.contains('touch')?'Low health: tap Tonic':'Low health: press T for tonic';
};

/* ----- zoom ----- */
function applyZoom(){resize();Z*=P.zoom}
addEventListener('resize',applyZoom);
function zoom(d){P.zoom=Math.round(clamp(P.zoom+d,.7,1.6)*10)/10;applyZoom();save()}
addEventListener('keydown',e=>{if(paused)return;if(e.key==='+'||e.key==='=')zoom(.1);if(e.key==='-')zoom(-.1)});
const _pause3=pause;pause=function(){
  _pause3();const c=$('card');
  for(const[l,d]of[['Zoom in',.15],['Zoom out',-.15]]){const b=document.createElement('button');b.textContent=l;b.onclick=()=>{zoom(d);pause()};c.appendChild(b)}
};
help=help.replace('</dl>','<dt>+ / -</dt><dd>Zoom</dd><dt>Story</dt><dd>Follow the yellow arrow to Mae Holloway</dd></dl>');
const _rs3=restore;restore=function(d){const ok=_rs3(d);if(ok){style();applyZoom()}return ok};
const _title3=title;title=function(){
  _title3();
  for(const b of $('card').querySelectorAll('button'))if(/Start/.test(b.textContent)){const f=b.onclick;b.onclick=()=>{M=null;cows=[];f();style();applyZoom()}}
};

const _toast=toast;toast=function(t){_toast(t==='Visit the sheriff for work'&&P.ch<5?'Find Mae Holloway, or see the sheriff':t)};
window.claude?.hot?.snapshot(snapshot);
function boot(d){
  if(restore(d)){menu('<h2>Sundown Territory</h2><p>The game was updated with a story. Your progress is kept.</p>',[['Back to the trail',()=>{try{ac=ac||new AudioContext()}catch(e){}close()}]])}else title();
  requestAnimationFrame(loop);
}
