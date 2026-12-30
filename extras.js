'use strict';
/* Sundown Territory: expansion. Wraps the base game's functions. */
function cap(){return WEAP[P.weapon].cap}
var WEAP=[
  {n:'Cattleman Revolver',cap:6,cool:.28,dmg:1,life:.65,pellets:1,spread:.025,reload:1.1,snd:2600},
  {n:'Winchester 1894',cap:10,cool:.5,dmg:1.6,life:1,pellets:1,spread:.006,reload:1.8,snd:3400},
  {n:'Pump Shotgun',cap:5,cool:.7,dmg:.62,life:.27,pellets:7,spread:.24,reload:2,snd:900},
  {n:'Schofield Revolver',cap:6,cool:.45,dmg:1.55,life:.7,pellets:1,spread:.02,reload:1.6,snd:1800},
  {n:'Rolling Block Rifle',cap:1,cool:.6,dmg:4.2,life:1.5,pellets:1,spread:.001,reload:1.5,snd:1400}
];
var ITEMS=[],beasts=[],bombs=[],parts=[],weeds=[],roll={t:0,cd:0,x:0,y:0},fishing=null;
const EXTRA={weapon:0,rifle:0,scatter:0,dyn:2,c0:6,c1:10,c2:2,kills:0,hunted:0,fished:0,robbed:0,claimed:0,tre:0,diff:1,fish:0,mute:0};
Object.assign(P,EXTRA);KEYS.push(...Object.keys(EXTRA));
const DIFF=[{n:'Easy',m:.55},{n:'Normal',m:1},{n:'Hard',m:1.5}];

/* ----- weapons ----- */
const owned=i=>i===0||!!P[['','rifle','scatter','schofield','rolling'][i]];
function setWeapon(i){
  if(i===P.weapon)return;if(!owned(i))return toast(WEAP[i].n+' is sold at the general store');
  P['c'+P.weapon]=P.clip;P.weapon=i;P.clip=P['c'+i];P.reload=0;steady=false;marks=[];beep(300,.07);toast(WEAP[i].n);
}
const swap=()=>{for(let k=1;k<WEAP.length;k++){const i=(P.weapon+k)%WEAP.length;if(owned(i))return setWeapon(i)}toast('Buy more guns at the general store')};
shoot=function(t){
  if(P.reload>0||P.cool>0||roll.t>0||fishing)return;
  if(!P.clip)return reload();
  const w=WEAP[P.weapon];P.face=Math.atan2(t.y-P.y,t.x-P.x);P.clip--;P.cool=w.cool;
  for(let i=0;i<w.pellets;i++){
    const a=P.face+R(-w.spread,w.spread)*(P.riding?1.6:1);
    shots.push({x:P.x,y:P.y,vx:Math.cos(a)*22,vy:Math.sin(a)*22,life:w.life,dmg:P.dmg*w.dmg,mine:true});
  }
  fx.push({x:P.x+Math.cos(P.face)*.6,y:P.y+Math.sin(P.face)*.6,t:.08,k:'flash'});
  for(let i=0;i<4;i++)parts.push({x:P.x+Math.cos(P.face)*.6,y:P.y+Math.sin(P.face)*.6,z:25,vx:R(-.4,.4),vy:R(-.4,.4),vz:R(6,16),t:.8,max:.8,r:3,c:'200,190,170'});
  noise(.3,w.snd,.35);shake=Math.max(shake,P.weapon===2?7:3);
  for(const d of deer)if(dist(d,P)<10)d.flee=5;
};
const _reload=reload;reload=function(){const b=P.reload;_reload();if(b<=0&&P.reload>0)P.reload=WEAP[P.weapon].reload};
const _fire=fire;fire=function(from,ang,dmg,mine){
  if(mine)return _fire(from,ang,dmg,mine);
  dmg*=DIFF[P.diff].m;
  if(from.kind==='shotgun'){for(let i=-2;i<=2;i++){_fire(from,ang+i*.11,dmg*.55,false);shots[shots.length-1].life=.3}}
  else{_fire(from,ang,from.kind==='rifle'?dmg*1.5:dmg,false);if(from.kind==='rifle'){shots[shots.length-1].life=1;from.coolBonus=1}}
};

/* ----- dynamite & dodge ----- */
function boom(b){
  noise(1.1,500,.8);shake=16;
  for(let i=0;i<34;i++){const a=R(0,7),s=R(.5,4);parts.push({x:b.x,y:b.y,z:6,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:R(5,70),t:R(.3,1),max:1,r:R(3,9),c:i%3?'90,70,55':'255,150,40'})}
  for(const e of [...foes,...deer,...beasts,...folk])if(dist(e,b)<2.6)hit(e,b.mine?140:35);
  const d=dist(P,b);if(d<2.2&&roll.t<=0){P.hp-=(b.mine?35:30*DIFF[P.diff].m);P.hurt=.4}
}
function throwBomb(){
  if(paused)return;if(!P.dyn)return toast('No dynamite. The general store has it');
  const t=document.body.classList.contains('touch')?(nearest()||{x:P.x+Math.cos(P.face)*5,y:P.y+Math.sin(P.face)*5}):unproject(mouse.x,mouse.y);
  const d=Math.min(dist(P,t),8),a=Math.atan2(t.y-P.y,t.x-P.x);
  P.dyn--;P.face=a;bombs.push({x:P.x,y:P.y,sx:P.x,sy:P.y,tx:P.x+Math.cos(a)*d,ty:P.y+Math.sin(a)*d,t:0,mine:true});beep(400,.1);
}
function dodge(){
  if(P.riding||roll.cd>0||P.st<20)return;
  let a=P.face;const ix=(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft')),iy=(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'));
  const sx=stick?stick.dx:ix,sy=stick?stick.dy:iy;if(sx||sy)a=Math.atan2(sy/TH-sx/TW,sx/TW+sy/TH);
  roll={t:.3,cd:.8,x:Math.cos(a),y:Math.sin(a)};P.st-=20;noise(.2,700,.2);
}

/* ----- enemies ----- */
const _takeJob=takeJob;takeJob=function(i){
  _takeJob(i);
  const gang=foes.filter(f=>!f.boss&&!f.law);
  gang.forEach((f,k)=>{const kind=['pistol','rifle','shotgun','bomber'][(k+i)%4];f.kind=kind;
    f.coat={pistol:'#5a3a28',rifle:'#46523a',shotgun:'#3c3c4a',bomber:'#7a3418'}[kind];f.bt=R(3,6)});
  const boss=foes.find(f=>f.boss);if(boss&&i%4===3){boss.kind='rifle';boss.bt=4}
};

/* ----- wildlife ----- */
function spawnBeast(kind,near){
  for(let i=0;i<40;i++){
    const a=R(0,7),x=near?P.x+Math.cos(a)*13:R(3,N-3),y=near?P.y+Math.sin(a)*13:R(3,N-3);
    if(free(x,y,.6)&&Math.hypot(x-36,y-36)>16){beasts.push(person(x,y,{kind,hp:kind==='wolf'?50:150,bite:0}));return}
  }
}
for(let i=0;i<5;i++)spawnBeast('bison');
const _hit=hit;hit=function(e,dmg){
  if(beasts.includes(e)){
    e.hp-=dmg;e.hurt=.2;e.alert=true;
    for(let i=0;i<6;i++)fx.push({x:e.x,y:e.y,t:.35,k:'blood',vx:R(-2,2),vy:R(-2,2)});
    if(e.hp<=0){beasts.splice(beasts.indexOf(e),1);fx.push({x:e.x,y:e.y,t:14,k:'body',c:e.kind==='wolf'?'#77726c':'#4a2e1c'});
      drops.push({x:e.x,y:e.y,k:'pelt'});if(e.kind==='bison')drops.push({x:e.x+.4,y:e.y,k:'pelt'},{x:e.x,y:e.y+.4,k:'pelt'});P.hunted++}
    return;
  }
  const isDeer=deer.includes(e),isFoe=foes.includes(e)&&!e.law;
  if(!(e.hp>0))return;
  _hit(e,dmg);
  if(e.hp<=0){if(isDeer)P.hunted++;if(isFoe)P.kills++}
};
const _nearest=nearest;nearest=function(){return _nearest()||beasts.filter(f=>dist(f,P)<9&&sees(P,f)).sort((a,b)=>dist(a,P)-dist(b,P))[0]};

/* ----- train ----- */
const RAIL=50,train={x:-20,wait:20,robbed:false};
for(let x=0;x<N;x++){const i=RAIL*N+x;if(props[i]){props[i]=undefined;solid[i]=0}}
let cars=()=>[0,1,2,3].map(i=>({x:train.x-i*3.1,y:RAIL+.5,i}));
let express=()=>cars()[2];
function trainUpdate(dt){
  if(train.wait>0){if((train.wait-=dt)<=0){train.x=-2;train.robbed=false;toast('A train whistle echoes to the south');beep(330,1.2,.1,'square');beep(415,1.2,.08,'square')}return}
  train.x+=(train.robbed?6.5:4.2)*dt;
  if(train.x>N+14){train.wait=70;train.x=-20;return}
  for(const c of cars())if(c.x>0&&c.x<N&&Math.abs(P.x-c.x)<1.4&&Math.abs(P.y-c.y)<.55&&roll.t<=0){P.hp-=25;P.hurt=.4;P.y=c.y+(P.y<c.y?-1.3:1.3);shake=10}
  if(Math.random()<dt*9)parts.push({x:train.x+.6,y:RAIL+.5,z:62,vx:R(-1.5,-.5),vy:R(-.3,.3),vz:R(10,24),t:2,max:2,r:6,c:'190,185,180'});
}
function rob(){
  train.robbed=true;const v=60+(Math.random()*60|0);P.money+=v;P.ammo+=12;P.dyn++;P.robbed++;
  crime(50,`Train robbed, $${v} taken!`);
  const c=express();for(const d of[-1.6,1.6]){const x=clamp(c.x+d,1,N-1);if(free(x,RAIL-1,.3))foes.push(person(x,RAIL-1,{law:true,hp:80,max:80,coat:'#2f4866',hat:'#1b2838',alert:true,kind:'shotgun'}))}
  save();
}

/* ----- treasure ----- */
const CACHES=[[6,32],[50,7],[67,40],[30,66],[46,57]];
for(const[x,y]of CACHES){const i=y*N+x;props[i]=undefined;solid[i]=0}

/* ----- fishing ----- */
const nearWater=()=>!P.riding&&[[1.2,0],[-1.2,0],[0,1.2],[0,-1.2],[0,0]].some(([dx,dy])=>tile[clamp((P.y+dy)|0,0,N-1)*N+clamp((P.x+dx)|0,0,N-1)]===4);
function cast(){fishing={wait:R(2,6),bite:0,x:P.x,y:P.y};toast('Line cast. Wait for the bite');noise(.3,1800,.15)}
function reel(){
  if(!fishing)return;
  if(fishing.bite>0){const k=[['Perch',6],['Catfish',11],['River trout',16],['Old Whiskers',45]],r=Math.random(),f=k[r<.45?0:r<.75?1:r<.95?2:3];P.money+=f[1];P.fished++;toast(`${f[0]} caught, sold for $${f[1]}`);beep(780,.3)}
  else toast('Pulled too early');
  fishing=null;
}

/* ----- interactions ----- */
const _inter=interaction;interaction=function(){
  if(fishing)return{text:fishing.bite>0?'BITE! Reel in now':'Reel in',fn:reel};
  if(!train.wait&&!train.robbed&&dist(P,express())<2.6)return{text:'Rob the express car',fn:rob};
  const c=CACHES.findIndex(([x,y],i)=>!(P.tre>>i&1)&&Math.hypot(P.x-x-.5,P.y-y-.5)<1.5);
  if(c>=0)return{text:'Dig up the cache',fn:()=>{P.tre|=1<<c;const v=40+c*15;P.money+=v;P.dyn++;toast(`Buried cache: $${v} and dynamite`);beep(880,.4);save()}};
  const a=_inter();if(a)return a;
  if(nearWater())return{text:'Fish',fn:cast};
  return null;
};

/* ----- town: shop, cards, journal ----- */
store=function(){
  const v=P.pelts*14,item=(label,cost,fn,have)=>[have?label+' (owned)':`${label} ($${cost})`,buy(cost,fn,store),have||P.money<cost];
  menu(`<h2>General Store</h2><p>You have <b>$${P.money}</b>, ${P.ammo} rounds, ${P.dyn} dynamite and ${P.tonic} tonic.</p>`,[
    [`Sell ${P.pelts} pelts ($${v})`,()=>{P.money+=v;P.pelts=0;beep(880,.15);store()},!P.pelts],
    item('24 rounds',8,()=>P.ammo+=24),item('3 sticks of dynamite',18,()=>P.dyn+=3),item('Health tonic',12,()=>P.tonic++),
    item('Winchester 1894',120,()=>{P.rifle=1},P.rifle),item('Pump shotgun',85,()=>{P.scatter=1},P.scatter),
    item('Rifled barrels, harder hits',90,()=>P.dmg=52,P.dmg>34),['Leave',close]]);
};
const _saloon=saloon;saloon=function(){
  _saloon();const c=$('card'),b=document.createElement('button');b.textContent='Play Twenty-One';b.onclick=()=>cards();c.insertBefore(b,c.querySelector('button:last-of-type'));
};
function cards(h){
  const draw=()=>Math.min(10,1+(Math.random()*13|0)),sum=a=>{let t=a.reduce((x,y)=>x+y,0);return a.includes(1)&&t<=11?t+10:t},face=a=>a.map(v=>v===1?'A':v).join('  ');
  if(!h)return menu(`<h2>Twenty-One</h2><p>Beat the dealer without going over 21. The dealer stands on 17. You have <b>$${P.money}</b>.</p>`,[
    ...[5,20,50].map(n=>[`Bet $${n}`,()=>{P.money-=n;cards({n,you:[draw(),draw()],them:[draw()]})},P.money<n]),['Back',saloon]]);
  const end=()=>{while(sum(h.them)<17)h.them.push(draw());const y=sum(h.you),t=sum(h.them);
    const win=y<=21&&(t>21||y>t),tie=y<=21&&y===t;P.money+=win?h.n*2:tie?h.n:0;beep(win?880:200,.3);save();
    menu(`<h2>${win?'You win':tie?'A draw':'House wins'}</h2><p>Your hand: <b>${face(h.you)}</b> (${y})<br>Dealer: <b>${face(h.them)}</b> (${t})</p>`,[['Another hand',()=>cards()],['Leave the table',close]])};
  if(sum(h.you)>=21)return end();
  menu(`<h2>Twenty-One, $${h.n}</h2><p>Your hand: <b>${face(h.you)}</b> (${sum(h.you)})<br>Dealer shows: <b>${face(h.them)}</b></p>`,[['Hit',()=>{h.you.push(draw());cards(h)}],['Stand',end]]);
}
const GOALS=[
  ['Gunhand: drop 10 outlaws','kills',10,60],['Provider: hunt 8 animals','hunted',8,70],
  ['Angler: land 5 fish','fished',5,50],['Highwayman: rob 2 trains','robbed',2,100],['Prospector: dig up all 5 caches','tre',5,200]
];
const progress=k=>k==='tre'?CACHES.filter((_,i)=>P.tre>>i&1).length:P[k];
function journal(){
  menu(`<h2>Journal</h2><dl>${GOALS.map(([n,k,m,r],i)=>`<dt>${n}</dt><dd>${P.claimed>>i&1?'Done':Math.min(progress(k),m)+'/'+m+' · $'+r}</dd>`).join('')}</dl><p>Outlaw bounties collected: ${P.done}. Caches show as green marks on your map.</p>`,[['Close',close]]);
}
function bigMap(){
  menu('<h2>The Territory</h2><canvas id="bm" width="864" height="864" style="width:100%;max-width:62vh;display:block;margin:auto;border:2px solid var(--ink)"></canvas><p style="font-size:14px">White: you · Yellow: objective · Red: outlaw camps · Green: caches · Brown: your horse</p>',[['Close',close]]);
  const c=$('bm').getContext('2d'),S=864/N,col=['#c08a52','#b57d49','#8f8a4e','#a9774c','#4f7f8a','#7b5433','#e4e8ec','#5c6440','#b5603c','#7d5232'];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){c.fillStyle=col[tile[y*N+x]];c.fillRect(x*S,y*S,S,S)}
  c.fillStyle='#3a2416';c.fillRect(0,RAIL*S+2,N*S,2);
  for(const b of buildings)c.fillRect(b.x*S,b.y*S,b.w*S,b.h*S);
  const dot=(x,y,f,r=5)=>{c.fillStyle=f;c.beginPath();c.arc(x*S,y*S,r,0,7);c.fill()};
  c.font='700 17px serif';c.textAlign='center';
  for(const k of CAMPS){dot(k.x,k.y,'#9c2f1f');c.fillStyle='#1c0d06';c.fillText(k.n,k.x*S,k.y*S-9)}
  CACHES.forEach(([x,y],i)=>{if(!(P.tre>>i&1))dot(x,y,'#2f6b2f')});
  const t=P.job?P.job.camp:buildings[1].door;dot(t.x,t.y,'#ffd23a',4);dot(horse.x,horse.y,'#5c2e12',4);dot(P.x,P.y,'#fff',5);
}

/* ----- weather, particles, music ----- */
let weather={k:'clear',t:40,a:0},flash=0,shake=0,beastT=5,musicT=0,note=0,hoofT=0;
for(let i=0;i<8;i++)weeds.push({x:R(0,N),y:R(0,N),r:R(0,7)});
const _noise=noise,_beep=beep;noise=(...a)=>{if(!P.mute)_noise(...a)};beep=(...a)=>{if(!P.mute)_beep(...a)};
const SCALE=[146.8,174.6,196,220,261.6,293.7,349.2],TUNE=[0,3,5,3,2,-1,1,-1,0,3,6,5,3,-1,2,-1];
function music(dt){
  if((musicT-=dt)>0)return;
  const fight=foes.some(f=>f.alert&&!f.flee&&dist(f,P)<14);musicT=fight?.2:.46;
  const n=TUNE[note%TUNE.length];
  if(fight){if(note%2===0)noise(.09,240,.3);if(n>=0)beep(SCALE[n],.18,.035,'sawtooth')}
  else{if(n>=0&&(note%64)<32)beep(SCALE[n],.9,.035);if(note%8===0)beep(SCALE[0]/2,2.4,.04,'sine')}
  note++;
}

const _update=update;update=function(dt){
  const wdt=steady?dt*.18:dt;
  if(roll.t>0){roll.t-=dt;move(P,roll.x*9*dt,roll.y*9*dt);parts.push({x:P.x,y:P.y,z:3,vx:R(-.5,.5),vy:R(-.5,.5),vz:8,t:.4,max:.4,r:4,c:'200,160,110'})}
  roll.cd-=dt;
  const before={x:P.x,y:P.y},hp=P.hp;
  _update(dt);
  if(roll.t>0&&P.hp<hp){P.hp=hp;P.hurt=0}
  if(paused)return;
  const moved=Math.hypot(P.x-before.x,P.y-before.y)/dt;
  if(P.riding&&moved>2){
    if((hoofT-=dt)<=0){hoofT=moved>7?.17:.3;noise(.07,500,.22)}
    if(Math.random()<dt*moved*3)parts.push({x:P.x-Math.cos(P.face)*.5,y:P.y-Math.sin(P.face)*.5,z:2,vx:R(-.6,.6),vy:R(-.6,.6),vz:R(5,14),t:.6,max:.6,r:4,c:'200,160,110'});
  }
  if(fishing){
    if(dist(P,fishing)>.3||P.hurt>0)fishing=null;
    else if(fishing.wait>0){if((fishing.wait-=dt)<=0){fishing.bite=1.1;beep(1300,.15);toast('A bite!')}}
    else if((fishing.bite-=dt)<=0){toast('It got away');fishing=null}
  }
  trainUpdate(wdt);
  for(const f of foes)if(f.coolBonus){f.cool+=1;f.coolBonus=0}
  for(const f of foes){
    if(f.kind==='bomber'&&f.alert&&!f.flee&&(f.bt-=wdt)<=0&&dist(f,P)<9){f.bt=R(5,8);bombs.push({x:f.x,y:f.y,sx:f.x,sy:f.y,tx:P.x,ty:P.y,t:0,mine:false})}
  }
  for(let i=bombs.length-1;i>=0;i--){
    const b=bombs[i];b.t+=wdt;const k=Math.min(b.t/.7,1);b.x=b.sx+(b.tx-b.sx)*k;b.y=b.sy+(b.ty-b.sy)*k;
    if(b.t>(b.mine?1.1:1.7)){bombs.splice(i,1);boom(b)}
  }
  const night=time>19||time<5;
  if((beastT-=wdt)<=0){
    beastT=night?18:45;
    const wolves=beasts.filter(b=>b.kind==='wolf').length;
    if(wolves<(night?3:1)&&Math.hypot(P.x-36,P.y-36)>18)spawnBeast('wolf',true);
    if(beasts.filter(b=>!b.own&&b.kind!=='wolf').length<5)spawnBeast('bison');
  }
  for(const b of beasts){
    if(b.own)continue;/* bears and gators are moved by world.js */
    b.hurt-=wdt;b.bite-=wdt;b.t-=wdt;const d=dist(b,P),wolf=b.kind==='wolf';
    if(wolf&&d<10)b.alert=true;
    if(b.alert&&d<16){
      if(d>(wolf?.8:1.1))step(b,P.x,P.y,wolf?4.2:3.6,wdt);
      else if(b.bite<=0&&roll.t<=0){b.bite=1.4;P.hp-=(wolf?9:20)*DIFF[P.diff].m;P.hurt=.3;noise(.25,350,.4)}
    }else{b.alert=false;if(b.t<=0){b.t=R(2,7);b.dx=Math.random()<.5?0:R(-1,1);b.dy=R(-1,1)}if(b.dx)step(b,b.x+b.dx,b.y+b.dy,.7,wdt)}
  }
  GOALS.forEach(([n,k,m,r],i)=>{if(!(P.claimed>>i&1)&&progress(k)>=m){P.claimed|=1<<i;P.money+=r;toast(`${n.split(':')[0]} complete: +$${r}`);beep(1040,.5)}});
  if((weather.t-=dt)<=0){weather.t=R(30,70);weather.k=Math.random()<.78?'clear':'rain'}
  weather.a+=((weather.k==='clear'?0:1)-weather.a)*dt*.6;
  flash-=dt;if(weather.k==='rain'){if(Math.random()<dt*.07){flash=.18;setTimeout(()=>noise(1.6,200,.7),600)}if(Math.random()<dt*14)noise(.25,3000,.025)}
  for(const w of weeds){w.x+=wdt*1.3;w.y-=wdt*.3;w.r+=wdt*5;if(w.x>P.x+18||Math.abs(w.y-P.y)>18){w.x=P.x-R(12,18);w.y=P.y+R(-12,12)}}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=wdt;p.x+=p.vx*wdt;p.y+=p.vy*wdt;p.z+=p.vz*wdt;p.vz*=1-wdt;if(p.t<=0)parts.splice(i,1)}
  music(dt);
};
function die2(){roll.t=0;fishing=null;bombs=[];beasts=beasts.filter(b=>b.kind!=='wolf')}
const _die=die;die=function(){die2();_die()};

/* ----- scenery ----- */
const DECOR=[{k:'tower',x:27.5,y:28.5},{k:'mill',x:47.5,y:42.5},{k:'barrel',x:34.6,y:33.4},{k:'barrel',x:34.6,y:34},{k:'barrel',x:43.5,y:33.5},
  ...[0,1,2,3,4,5].map(i=>({k:'grave',x:49.3+(i%3),y:31.5+(i>2?1.4:0)})),...[0,1,2,3].map(i=>({k:'fence',x:48.8+i,y:33.8}))];
for(const d of DECOR){const i=(d.y|0)*N+(d.x|0);props[i]=undefined;solid[i]=d.k==='fence'?0:1}
function drawDecor(d){
  const p=iso(d.x,d.y);g.save();g.translate(p.x,p.y);
  if(d.k==='tower'){for(const x of[-18,-6,8,18])line(x,0,x*.7,-62,'#4a3020',4);rect(-22,-96,44,36,'#8a5a36');for(let x=-22;x<22;x+=7)line(x,-96,x,-60,'#0003',1);poly([-27,-96,0,-116,27,-96],'#5c3620');line(-22,-72,22,-72,'#2b1b12',3)}
  else if(d.k==='mill'){line(-14,0,0,-78,'#5a4030',4);line(14,0,0,-78,'#5a4030',4);line(-8,-32,8,-32,'#5a4030',3);for(let i=0;i<8;i++){const a=now*1.4+i*.785;line(0,-80,Math.cos(a)*25,-80+Math.sin(a)*25,'#d8d0bc',5)}ell(0,-80,4,4,'#2b1b12')}
  else if(d.k==='barrel'){ell(0,0,9,4,'#0003');shape([-8,-18,8,-18,9.4,-9,8,0,-8,0,-9.4,-9],'#7a4c28');for(const x of[-4.5,-1,3,6])line(x,-16,x*1.08,-1,'#3a200e88',.8);line(-6,-16,-7,-2,'#d8a06866',1.5);
    for(const y of[-13,-4]){line(-9,y,9,y,'#2b1b12',2);line(-8,y-.8,2,y-.8,'#a89880',.6)}ell(0,-18,8,3.5,'#9a6a40');ell(0,-18,5.6,2.2,'#7a4c28');line(-5,-18,5,-18,'#4a2c14',.7)}
  else if(d.k==='grave'){ell(2,4,10,4,'#0002');rect(-6,-14,12,14,'#a8a298');ell(0,-14,6,5,'#a8a298');line(0,-15,0,-7,'#55504a',2);line(-3,-12,3,-12,'#55504a',2)}
  else{line(-16,-8,16,8,'#8a6440',3);line(-16,-16,16,0,'#8a6440',3);line(-16,-2,-16,-20,'#6a4628',5)}
  g.restore();
}
function box(x,y,w,d,z,h,side,end,top){
  const A=iso(x,y),B=iso(x+w,y),C=iso(x+w,y+d),D=iso(x,y+d),up=(p,v)=>[p.x,p.y-v];
  poly([...up(D,z),...up(C,z),...up(C,z+h),...up(D,z+h)],side);poly([...up(C,z),...up(B,z),...up(B,z+h),...up(C,z+h)],end);
  poly([...up(A,z+h),...up(B,z+h),...up(C,z+h),...up(D,z+h)],top);
}
function drawCar(c){
  const x=c.x-1.4,y=c.y-.45;
  for(const k of[.4,1.2,2,2.5]){const p=iso(x+k,y+.95);ell(p.x,p.y-6,7,7,'#1c1410');ell(p.x,p.y-6,2,2,'#888')}
  if(c.i===0){box(x,y,2.8,.9,8,8,'#2a2a2e','#1a1a1e','#3a3a40');box(x+.9,y+.05,1.7,.8,16,20,'#34343a','#222226','#4a4a52');box(x,y,.9,.9,16,32,'#7a2a20','#5a1c14','#3a2a24');const p=iso(x+2.3,y+.45);rect(p.x-5,p.y-58,10,22,'#1a1a1e');rect(p.x-8,p.y-62,16,6,'#1a1a1e')}
  else{const col=c.i===2?['#3f5a48','#2c4034','#55705c']:['#8a4a30','#66341f','#a45e3c'];box(x,y,2.8,.9,8,30,...col);for(const k of[.3,1.1,1.9]){const p=iso(x+k+.25,y+.9);rect(p.x-5,p.y-31,10,11,'#f3d98a')}
    if(c.i===2&&!train.robbed){const p=iso(c.x,c.y);g.fillStyle='#ffe6a8';g.font='18px Rye,serif';g.textAlign='center';g.fillText('$',p.x,p.y-48)}}
}
function drawBeast(b){
  const p=iso(b.x,b.y),x=p.x,y=p.y,d=Math.cos(b.face)-Math.sin(b.face)>=0?1:-1,s=Math.sin(b.walk)*4;
  if(b.kind==='wolf'){const c=b.hurt>0?'#fff':'#77726c';ell(x,y,15,6,'#0003');line(x-9,y-10,x-10+s,y-1,'#55504c',3);line(x+9,y-10,x+10-s,y-1,'#55504c',3);ell(x,y-14,14,6,c);line(x-d*12,y-15,x-d*22,y-12,c,4);ell(x+d*13,y-19,6,5,c);line(x+d*16,y-18,x+d*23,y-16,c,4);poly([x+d*9,y-22,x+d*11,y-29,x+d*14,y-22],c);ell(x+d*15,y-20,1.3,1.3,'#ffcf30')}
  else{const c=b.hurt>0?'#fff':'#5a3a24';ell(x,y,27,10,'#0004');for(const k of[-14,12])line(x+k,y-14,x+k+(k<0?s:-s),y-1,'#2e1c10',7);ell(x-d*6,y-22,19,12,c);ell(x+d*8,y-29,17,17,'#3e2616');ell(x+d*23,y-22,10,11,'#2c1a0e');line(x+d*22,y-31,x+d*29,y-38,'#e0d0a8',3)}
}
/* a soft light centred on 0,0: built once, then moved into place wherever it is needed */
const LIGHTS=new Map();
function softLight(rgb,r){
  const key=rgb+'|'+r;let q=LIGHTS.get(key);if(q)return q;
  if(LIGHTS.size>200)LIGHTS.clear();
  q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(${rgb},1)`);q.addColorStop(1,`rgba(${rgb},0)`);LIGHTS.set(key,q);return q;
}
function lightAt(rgb,x,y,r,box=r){g.translate(x,y);g.fillStyle=softLight(rgb,r);g.fillRect(-box,-box,box*2,box*2);g.translate(-x,-y)}
ITEMS.push((items,depth,vis)=>{
  for(const d of DECOR)if(vis(d))items.push({k:depth(d),f:()=>{if(d.k==='mill')return drawDecor(d);const p=iso(d.x,d.y);posed('dc|'+d.k,[44,130,88,150],()=>drawDecor({k:d.k,x:0,y:0}),p.x,p.y)}});
  for(const b of beasts)if(vis(b))items.push({k:depth(b),f:()=>drawBeast(b)});
  if(!train.wait)for(const c of cars())if(c.x>-1&&c.x<N+1&&vis(c))items.push({k:c.x+c.y,f:()=>drawCar(c)});
  for(const w of weeds)if(vis(w))items.push({k:w.x+w.y,f:()=>{const p=iso(w.x,w.y),h=Math.abs(Math.sin(w.r))*9;ell(p.x,p.y,7,3,'#0003');g.strokeStyle='#8a6a3a';g.lineWidth=1;g.beginPath();for(let i=0;i<5;i++){const a=w.r+i;g.moveTo(p.x+9*Math.cos(a),p.y-9-h+9*Math.sin(a));g.ellipse(p.x,p.y-9-h,9,4+i,a,0,7)}g.stroke()}});
});
/* things that sit on the ground: front.js calls these around its own ground painting */
function groundShake(){if(shake>.3){g.translate(R(-shake,shake)*.5,R(-shake,shake)*.5);shake*=.86}}
function groundDetails(){
  const cx=cam.x;
  {const q=[iso(0,RAIL-.05),iso(N,RAIL-.05),iso(N,RAIL+1.05),iso(0,RAIL+1.05)];poly(q.flatMap(p=>[p.x,p.y]),'#7d6a58')}
  g.strokeStyle='#4a2e1c';g.lineWidth=5;g.beginPath();for(let x=0;x<N;x+=.5){const a=iso(x,RAIL+.15);if(Math.abs(a.x-cx)>W/Z/2+80||Math.abs(a.y-cam.y)>H/Z/2+80)continue;const b=iso(x,RAIL+.85);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)}g.stroke();
  for(const o of[.3,.7]){const a=iso(0,RAIL+o),b=iso(N,RAIL+o);line(a.x,a.y,b.x,b.y,'#9a9490',2.5)}
  CACHES.forEach(([x,y],i)=>{if(!(P.tre>>i&1)){const p=iso(x+.5,y+.5);line(p.x-7,p.y-4,p.x+7,p.y+4,'#5a2410',3);line(p.x+7,p.y-4,p.x-7,p.y+4,'#5a2410',3)}});
  if(fishing){const p=iso(P.x,P.y),q=iso(riverX(P.y),P.y),dx=q.x-p.x,dy=q.y-p.y,m=Math.hypot(dx,dy)||1,tx=p.x+dx/m*55,ty=p.y+dy/m*55+(fishing.bite>0?Math.sin(now*30)*3:0);line(p.x,p.y-42,tx,ty,'#eee8',1);ell(tx,ty,3,3,'#d8321c')}
};
const _render=render;render=function(){
  _render();
  const scr=(x,y,z=0)=>{const p=iso(x,y);return[(p.x-cam.x)*Z+W/2,(p.y-z-cam.y)*Z+H/2]};
  g.save();
  for(const p of parts){const[x,y]=scr(p.x,p.y,p.z),k=p.t/p.max;ell(x,y,p.r*Z*(1.6-k),p.r*Z*(1.6-k),`rgba(${p.c},${clamp(k,0,1)*.7})`)}
  for(const b of bombs){const k=Math.min(b.t/.7,1),[x,y]=scr(b.x,b.y,Math.sin(k*3.14)*60+4);rect(x-3,y-8,6,13,'#b0281c');ell(x,y-10,3,3,Math.sin(now*40)>0?'#ffe060':'#ff8020');
    if(k>=1){const[a,c]=scr(b.x,b.y);g.strokeStyle='#ff503099';g.lineWidth=2;g.beginPath();g.ellipse(a,c,2.6*45*Z,2.6*23*Z,0,0,7);g.stroke()}}
  const night=clamp(Math.max((time-17.5)/3,(7-time)/2),0,1);
  if(night>.1){
    g.globalCompositeOperation='lighter';
    const glow=(x,y,z,r,c)=>{const[a,b]=scr(x,y,z),R=r*Z;if(a<-R||b<-R||a>W+R||b>H+R)return;lightAt(c,a,b,Math.round(R/2)*2)};
    g.globalAlpha=night*.42;
    for(const b of buildings)glow(b.x+b.w/2,b.y+b.h,22,90,'255,170,60');
    for(const c of CAMPS)glow(c.x+.5,c.y+.5,8,130+Math.sin(now*9)*8,'255,130,40');
    if(!train.wait)glow(train.x+1.6,RAIL+.5,20,110,'255,220,150');
    glow(P.x,P.y,20,110,'200,150,90');
    g.globalAlpha=1;
    g.globalCompositeOperation='source-over';
  }
  const a=weather.a;
  if(a>.02){
    if(weather.k==='rain'){rect(0,0,W,H,`rgba(30,45,70,${a*.25})`);g.strokeStyle=`rgba(190,210,240,${a*.5})`;g.lineWidth=1;g.beginPath();for(let i=0;i<150;i++){const x=(i*137.5+now*90)%(W+60),y=(i*89.3+now*(620+i%5*40))%H;g.moveTo(x,y);g.lineTo(x-5,y+15)}g.stroke()}
  }
  if(flash>0)rect(0,0,W,H,`rgba(230,235,255,${flash*3})`);
  g.restore();
};
const _hud=hud;hud=function(){
  _hud();
  $('ammo').textContent=`${WEAP[P.weapon].n}  `+$('ammo').textContent+` · TNT ${P.dyn}`;
};

/* ----- controls ----- */
addEventListener('keydown',e=>{
  if(e.repeat||paused)return;
  if(/^Digit[1-5]$/.test(e.code))setWeapon(+e.code[5]-1);
  if(e.code==='Tab'){e.preventDefault();swap()}
  if(e.code==='KeyG')throwBomb();if(e.code==='KeyC')dodge();if(e.code==='KeyM')bigMap();if(e.code==='KeyJ')journal();
  if(e.code==='KeyN'){P.mute=P.mute?0:1;toast(P.mute?'Sound off':'Sound on')}
});
cv.addEventListener('wheel',e=>{if(!paused)swap()},{passive:true});
for(const[id,label,fn,right,bottom]of[['bSwap','Gun',swap,176,24],['bRoll','Roll',dodge,176,96],['bBomb','TNT',throwBomb,176,168],['bMenu','Menu',()=>pause(),24,262]]){
  const b=document.createElement('button');b.id=id;b.textContent=label;b.style.right=right+'px';b.style.bottom=`calc(${bottom}px + env(safe-area-inset-bottom))`;$('touch').appendChild(b);tap(id,fn);
}
help=`<dl><dt>WASD / arrows</dt><dd>Move. Shift runs or gallops</dd><dt>Mouse</dt><dd>Aim and fire</dd><dt>Space / right click</dt><dd>Steady Hand: mark targets, press again</dd><dt>1 2 3 / Tab</dt><dd>Change gun</dd><dt>G / C</dt><dd>Throw dynamite / dodge roll</dd><dt>E</dt><dd>Use: doors, horse, fish, dig, rob</dd><dt>H / R / T</dt><dd>Whistle / reload / tonic</dd><dt>M / J / N</dt><dd>Map / journal / sound</dd><dt>Touch</dt><dd>Drag on the left to move, buttons on the right</dd></dl>`;
pause=function(){
  menu('<h2>Paused</h2>'+help,[['Back to the trail',close],['Map',bigMap],['Journal',journal],
    [`Difficulty: ${DIFF[P.diff].n}`,()=>{P.diff=(P.diff+1)%3;pause()}],[`Sound: ${P.mute?'off':'on'}`,()=>{P.mute=P.mute?0:1;pause()}]]);
};
const FRESH=Object.fromEntries([...KEYS].map(k=>[k,P[k]]));
title=function(){
  let d=null;try{d=JSON.parse(localStorage.getItem(SAVE))}catch(e){}
  const go=()=>{try{ac=ac||new AudioContext()}catch(e){}close();toast(P.job?'Ride to '+P.job.camp.n:'Visit the sheriff for work')};
  const fresh=()=>{Object.assign(P,FRESH,{job:null,riding:false});foes=[];time=17.3;try{localStorage.removeItem(SAVE)}catch(e){}go()};
  const b=d&&d.p?[['Continue',()=>{restore(d);go()}],['Start over',fresh]]:[['Start a new trail',fresh]];
  menu(`<h1>Sundown Territory</h1><p style="text-align:center">Outlaws, iron horses, wolves at night and gold in the dirt. The frontier is yours if you can hold it.</p>${help}`,b);
};
const _restore=restore;restore=function(d){const ok=_restore(d);if(ok){P['c'+P.weapon]=P.clip}return ok};

