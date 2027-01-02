'use strict';
/* Sundown Territory: the comforts of a big-budget western.
   Weapon wheel, sneaking and silent takedowns, wild plants and crafting, a field guide,
   awards, photo mode, hit markers and a proper death screen. */
(()=>{
const KEEP={sage:0,yarrow:0,ginseng:0,herbs:0,made:0,silent:0,shots:0,awards:0,seen:0,visited:0};
for(const k in KEEP){P[k]=0;KEYS.push(k);FRESH[k]=0}

document.head.insertAdjacentHTML('beforeend',`<style>
#wheel{position:fixed;inset:0;z-index:30;display:none;background:radial-gradient(circle,#0000 110px,#140a04aa 340px);user-select:none}
#wheel .slot{position:absolute;width:132px;height:92px;margin:-46px -66px;border-radius:50%/50%;border:3px solid #6a4322;background:#e6cc98ee;color:#2e1808;cursor:pointer;
  display:flex;flex-direction:column;align-items:center;justify-content:center;font:700 12.5px/1.15 'HudCond','Zilla Slab',serif;text-transform:uppercase;text-align:center;padding:0;box-shadow:0 6px 14px #000a}
#wheel .slot svg{width:74px;height:26px;fill:#2e1808}
#wheel .slot.sel{background:#fff0c4;border-color:#b8260e;transform:scale(1.14);box-shadow:0 0 22px #ffb428}
#wheel .slot.no{opacity:.45}
#wheel .mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:170px;text-align:center;color:#f6e2b4;font:700 15px/1.3 'HudCond','Zilla Slab',serif;text-shadow:0 2px 4px #000}
#award{position:fixed;left:50%;top:14%;transform:translate(-50%,-12px);z-index:40;pointer-events:none;opacity:0;transition:opacity .35s,transform .35s;min-width:250px;padding:8px 22px 10px;text-align:center;
  border:3px double #e8c060;border-radius:6px;background:linear-gradient(#3a2210f2,#1c0f06f2);color:#f8e6b8;font:600 14px/1.3 'Zilla Slab',serif;box-shadow:0 10px 26px #000b}
#award b{display:block;font:400 20px 'Rye',serif;color:#ffd45a}
#award.on{opacity:1;transform:translate(-50%,0)}
#dead{position:fixed;inset:0;z-index:35;display:none;pointer-events:none;align-items:center;justify-content:center;background:#1a0200cc;color:#d8321c;font:400 clamp(44px,9vw,96px) 'Rye',serif;text-shadow:0 4px 0 #000;letter-spacing:.08em}
#sneakTag{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:4;display:none;pointer-events:none;padding:2px 14px;border-radius:12px;background:#120a04cc;color:#d8f0c0;font:700 13px 'HudCond','Zilla Slab',serif;text-transform:uppercase;letter-spacing:.1em}
body.front #sneakTag{display:none!important}
body.photo>*:not(#c):not(#photoBar):not(#photoOut){visibility:hidden!important}
#photoBar{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:45;display:none;gap:8px;flex-wrap:wrap;justify-content:center;width:max-content;max-width:96vw;padding:8px 12px;border-radius:8px;background:#160b04dd;color:#f4e0b0;font:600 13px 'Zilla Slab',serif;align-items:center}
#photoBar button,#photoOut button,#photoOut a{font:700 13px 'HudCond','Zilla Slab',serif;text-transform:uppercase;padding:6px 11px;border:2px solid #8a5a2c;border-radius:5px;background:#e8cf9a;color:#2e1808;cursor:pointer;text-decoration:none}
#photoBar small{width:100%;text-align:center;opacity:.8}
#photoOut{position:fixed;inset:0;z-index:50;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:#0d0602ee;color:#f4e0b0;font:600 14px 'Zilla Slab',serif}
#photoOut img{max-width:90vw;max-height:74vh;border:10px solid #f2e6c8;box-shadow:0 12px 40px #000}
#modal.board #card .sheet .bar2{height:10px;border:1px solid #3a1e0c;background:#0002;border-radius:5px;overflow:hidden}
.bar2 i{display:block;height:100%;background:#9c3a14}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="wheel"><div class="mid"></div></div><div id="award"></div><div id="dead">YOU DIED</div><div id="sneakTag">Sneaking</div><div id="photoBar"></div><div id="photoOut"></div>');

/* ===================== weapon wheel ===================== */
const GUNART=[
  '<path d="M8 8h34v2h18v4H44l-4 3h-9l-4 9H17l5-10-8-2z"/><circle cx="36" cy="12" r="5"/>',
  '<path d="M2 17l18-7h16v-2h40v3H52v3H36l-6 4h-6l-2-3-18 6z"/>',
  '<path d="M2 18l18-9h18V7h38v4H54v4h-6v-3H38l-8 5h-8l-18 7z"/>',
  '<path d="M10 7h44v3H42v6H30l-4 11H15l6-12-9-3z"/><circle cx="35" cy="12" r="4"/>',
  '<path d="M2 16l20-6h14V8h42v3H42v5H30l-7 3-19 5z"/>'];
const wheel=$('wheel');let wheelOn=false,sel=0,tabAt=0;
const art=i=>`<svg viewBox="0 0 80 30">${GUNART[i]}</svg>`;
function openWheel(){
  if(paused||wheelOn||ROOM.now)return false;
  wheelOn=true;sel=P.weapon;wheel.style.display='block';
  wheel.querySelectorAll('.slot').forEach(n=>n.remove());
  const r=Math.min(190,innerWidth/2-74,innerHeight/2-60);
  WEAP.forEach((w,i)=>{
    const a=-Math.PI/2+i*Math.PI*2/WEAP.length,b=document.createElement('button');
    b.className='slot'+(owned(i)?'':' no');b.style.left=`calc(50% + ${Math.cos(a)*r}px)`;b.style.top=`calc(50% + ${Math.sin(a)*r}px)`;
    b.innerHTML=art(i)+`<span>${w.n}</span><span>${owned(i)?(i===P.weapon?P.clip:P['c'+i])+' / '+w.cap:'Not owned'}</span>`;
    b.onpointerdown=e=>{e.preventDefault();sel=i;shutWheel(true)};wheel.appendChild(b);
  });
  markSel();return true;
}
function markSel(){
  wheel.querySelectorAll('.slot').forEach((n,i)=>n.classList.toggle('sel',i===sel));
  wheel.querySelector('.mid').innerHTML=`${WEAP[sel].n}<br>${owned(sel)?P.ammo+' spare rounds':'Sold at the general store'}`;
}
function shutWheel(take){if(!wheelOn)return;wheelOn=false;wheel.style.display='none';if(take&&!paused)setWeapon(sel)}
wheel.addEventListener('pointermove',e=>{
  const dx=e.clientX-innerWidth/2,dy=e.clientY-innerHeight/2;if(Math.hypot(dx,dy)<50)return;
  const n=WEAP.length;sel=((Math.round((Math.atan2(dy,dx)+Math.PI/2)/(Math.PI*2/n))%n)+n)%n;markSel();
});
/* a tap still takes the next gun; holding opens the wheel */
let holding=false,holdT=0;
const _swapW=swap;swap=function(){if(!holding)_swapW()};
addEventListener('keydown',e=>{
  if(e.code!=='Tab'||paused)return;e.preventDefault();
  if(e.repeat||holding)return;holding=true;tabAt=performance.now();holdT=setTimeout(openWheel,190);
},true);
addEventListener('keyup',e=>{
  if(e.code!=='Tab'||!holding)return;clearTimeout(holdT);holding=false;
  if(wheelOn)shutWheel(true);else if(performance.now()-tabAt<400&&!paused)_swapW();
},true);
addEventListener('blur',()=>{clearTimeout(holdT);holding=false;shutWheel(false)});

/* ===================== sneaking ===================== */
let sneak=false;
function setSneak(v){sneak=v&&!P.riding;$('sneakTag').style.display=sneak?'block':'none'}
const _seesS=sees;sees=function(a,b){
  if(sneak&&b===P&&!a.alert&&foes.includes(a)){
    const ang=Math.atan2(P.y-a.y,P.x-a.x)-(a.face||0),ahead=Math.abs(Math.atan2(Math.sin(ang),Math.cos(ang)))<1.3;
    if(dist(a,P)>(ahead?4.5:.8))return false;
  }
  return _seesS(a,b);
};
const _manS=drawMan;drawMan=function(e,x,y,coat,hat,seated){
  if(e!==P||!sneak||seated)return _manS(e,x,y,coat,hat,seated);
  g.save();g.translate(x,y);g.scale(1.06,.8);g.translate(-x,-y);_manS(e,x,y,coat,hat,seated);g.restore();
};
const quietTarget=()=>sneak&&!P.riding&&foes.find(f=>!f.alert&&!f.law&&!f.flee&&dist(f,P)<1.6);
function takedown(f){
  const boss=f.boss;P.silent++;
  P.face=Math.atan2(f.y-P.y,f.x-P.x);emote('stab',.6);
  hit(f,boss?f.max*.6:9999);
  beep(110,.15,.1,'sine');toast(boss?'A knife in the back. He is hurt and he knows it':'Silent takedown');
}

/* ===================== wild plants and crafting ===================== */
const PLANT=[{k:'sage',n:'Sage',c:'#b7a8e8',leaf:'#7d9a72'},{k:'yarrow',n:'Yarrow',c:'#f6f2dc',leaf:'#5f8a3a'},{k:'ginseng',n:'Ginseng',c:'#e8402c',leaf:'#3f7a34'}];
const plants=[];window.PLANTS=plants;
{let s=9173;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  for(let i=0;i<4000&&plants.length<150;i++){
    const x=4+rnd()*(N-8),y=4+rnd()*(N-8);
    if(!free(x,y,.5)||tile[(y|0)*N+(x|0)]===4||Math.abs(y-RAIL-.5)<2||buildings.some(b=>x>b.x-2&&x<b.x+b.w+2&&y>b.y-2&&y<b.y+b.h+2))continue;
    plants.push({x,y,t:plants.length%3,back:0});
  }
}
/* each lean of each kind of herb is drawn once, then copied; only the glint is drawn live */
const HERBART=new Map();
function drawPlant(p){
  const q=iso(p.x,p.y),P_=PLANT[p.t],lean=Math.round(Math.sin(now*1.6+p.x*3)*4),sway=lean*.3,k=g.getTransform().a||1,key=p.t+'|'+lean+'|'+k;
  let c=HERBART.get(key);
  if(!c){
    if(HERBART.size>120){HERBART.forEach(release);HERBART.clear()}
    c=document.createElement('canvas');c.width=Math.ceil(32*k);c.height=Math.ceil(36*k);
    const main=g;g=c.getContext('2d');g.setTransform(k,0,0,k,16*k,28*k);
    try{
      ell(0,0,9,4,'#0003');
      for(let i=-2;i<=2;i++){const tx=i*4+sway,ty=-11-(2-Math.abs(i))*3;line(i,0,tx,ty,P_.leaf,1.6);ell(tx,ty,2.4,2.4,P_.c)}
    }finally{g=main}
    HERBART.set(key,c);
  }
  /* wholeImage: copy it as drawn, without the sunlight the figures get */
  wholeImage.call(g,bitmap(c),q.x-16,q.y-28,c.width/k,c.height/k);
  const t=(now*.8+p.x)%4;if(t<.5){const gx=q.x+sway,gy=q.y-24,r=4*Math.sin(t*6.28);line(gx-r,gy,gx+r,gy,'#fff8c8',1);line(gx,gy-r,gx,gy+r,'#fff8c8',1)}
}
ITEMS.push((items,depth,vis)=>{for(const p of plants)if(p.back<=now&&vis(p))items.push({k:depth(p),f:()=>drawPlant(p)})});
function pick(p){
  const t=PLANT[p.t];p.back=now+240;P.face=Math.atan2(p.y-P.y,p.x-P.x);emote('pick',.9);P[t.k]++;P.herbs++;beep(760,.12);toast(`Picked ${t.n.toLowerCase()} (${P[t.k]})`);save();
}
const _intA=interaction;interaction=function(){
  if(!ROOM.now){const f=quietTarget();if(f)return{text:'Silent takedown',fn:()=>takedown(f)}}
  const a=_intA();if(a||ROOM.now||P.riding)return a;
  const p=plants.find(p=>p.back<=now&&Math.hypot(P.x-p.x,P.y-p.y)<1.1);
  return p?{text:'Pick '+PLANT[p.t].n.toLowerCase(),fn:()=>pick(p)}:a;
};
const RECIPES=[
  ['Health tonic',{sage:2,yarrow:1},()=>P.tonic++,'One more tonic in the satchel'],
  ['Trail stew',{meat:1,sage:1},()=>{P.hp=P.maxHp;P.hCore=100;P.sCore=100},'Full health and both cores'],
  ['Snake-oil bitters',{ginseng:2},()=>{P.fo=100;P.dCore=100},'Steady Hand refilled'],
  ['Ginseng coffee',{ginseng:1,coffee:1},()=>{P.st=100;P.sCore=100},'Stamina refilled'],
  ['Handmade dynamite',{yarrow:3,whisk:1},()=>P.dyn++,'One stick of dynamite']];
const NAMES={sage:'sage',yarrow:'yarrow',ginseng:'ginseng',meat:'meat',coffee:'coffee',whisk:'whiskey'};
function workbench(){
  const need=r=>Object.entries(r).map(([k,n])=>`${n} ${NAMES[k]}`).join(' + ');
  menu(`<h2>Crafting</h2><p>Sage ${P.sage} · Yarrow ${P.yarrow} · Ginseng ${P.ginseng} · Meat ${P.meat} · Coffee ${P.coffee} · Whiskey ${P.whisk}</p><p>${RECIPES.map(([n,r,,d])=>`<b>${n}</b>: ${need(r)}. ${d}.`).join('<br>')}</p>`,[
    ...RECIPES.map(([n,r,fn])=>[`Make ${n.toLowerCase()}`,()=>{for(const k in r)P[k]-=r[k];fn();P.made++;beep(620,.2);save();workbench();},Object.entries(r).some(([k,n])=>(P[k]||0)<n)]),
    ['Back',satchel]]);
}

/* ===================== field guide and awards ===================== */
const BEASTS=[['Mule deer',a=>deer.includes(a),'Shy. Creep up with sneak, or take a long rifle shot.'],['Grey wolf',a=>a.kind==='wolf'&&!a.hound,'Hunts in the dark, far from town.'],
  ['Bison',a=>a.kind==='bison','Three pelts if you can bring one down.'],['Black bear',a=>a.kind==='bear','Keep your distance. It hits hard.'],['Alligator',a=>a.kind==='gator','Lies still in the wet places.']];
const PLACES=[{n:'Sundown',x:36,y:36},{n:'Iron Creek',x:92,y:36},...TOWNS,...CAMPS];
const bits=v=>{let c=0;for(let i=0;i<31;i++)c+=v>>>i&1;return c};
const caches=()=>CACHES.filter((_,i)=>P.tre>>i&1).length;
const quests=()=>Q.filter(q=>P['q'+q.i]<0).length;
function score(){
  const parts=[['Story',Math.min(P.ch,10),10],['Bounties',Math.min(P.done,BOUNTIES.length),BOUNTIES.length],['Side quests',quests(),Q.length],['Buried caches',caches(),CACHES.length],
    ['Places found',Math.min(bits(P.visited),PLACES.length),PLACES.length],['Animals recorded',bits(P.seen),BEASTS.length],['Awards',bits(P.awards),AWARDS.length]];
  return{parts,pct:Math.floor(parts.reduce((s,[,a,b])=>s+a/b,0)/parts.length*100)};
}
const AWARDS=[
  ['First Blood','Drop an outlaw',()=>P.kills>=1],['Gunslinger','Drop 25 outlaws',()=>P.kills>=25],['Ghost','5 silent takedowns',()=>P.silent>=5],
  ['Hunter','Hunt 1 animal',()=>P.hunted>=1],['Mountain Man','Hunt 15 animals',()=>P.hunted>=15],['Gone Fishing','Land a fish',()=>P.fished>=1],['Old Salt','Land 10 fish',()=>P.fished>=10],
  ['Green Thumb','Pick 10 plants',()=>P.herbs>=10],['Medicine Man','Craft 3 things',()=>P.made>=3],['Highwayman','Rob a train',()=>P.robbed>=1],['Quickest Draw','Win a duel',()=>P.duels>=1],
  ['Paid in Full','Collect a bounty',()=>P.done>=1],['Law of the Land','Collect every bounty',()=>P.done>=BOUNTIES.length],['Good Neighbour','Finish 5 side quests',()=>quests()>=5],
  ['Prospector','Dig up every cache',()=>caches()>=CACHES.length],['Big Money','Hold $500',()=>P.money>=500],['Pathfinder','Visit every town and camp',()=>bits(P.visited)>=PLACES.length],
  ['Holloway’s Friend','Finish five story chapters',()=>P.ch>=5],['End of the Line','Finish the story',()=>P.ch>=10],['Picture Maker','Take a photograph',()=>P.shots>=1]];
let banner=0;
function award(name,desc){
  const a=$('award');a.innerHTML=`Award earned<b>${name}</b>${desc}`;a.classList.add('on');banner=performance.now()+3400;
  beep(660,.2);setTimeout(()=>beep(990,.35),140);setTimeout(()=>a.classList.remove('on'),3000);
}
setInterval(()=>{
  if(paused||ROOM.now)return;
  PLACES.forEach((t,i)=>{if(!(P.visited>>>i&1)&&Math.hypot(P.x-t.x,P.y-t.y)<9){P.visited|=1<<i;toast('Discovered: '+t.n)}});
  for(const a of[...deer,...beasts])if(dist(a,P)<9){const i=BEASTS.findIndex(b=>b[1](a));if(i>=0&&!(P.seen>>i&1)){P.seen|=1<<i;toast('Field guide: '+BEASTS[i][0])}}
  if(performance.now()<banner)return;
  const i=AWARDS.findIndex((a,i)=>!(P.awards>>>i&1)&&a[2]());
  if(i>=0){P.awards|=1<<i;award(AWARDS[i][0],AWARDS[i][1]);save()}
},700);
function guide(){
  const s=score();
  menu(`<h2>Field guide</h2><p><b>Territory ${s.pct}% complete</b><br>${s.parts.map(([n,a,b])=>`${n}: ${a} of ${b}`).join(' · ')}</p>
  <p><b>Animals</b><br>${BEASTS.map(([n,,d],i)=>P.seen>>i&1?`<b>${n}</b>: ${d}`:'??? not yet seen').join('<br>')}</p>
  <p><b>Plants</b><br>${PLANT.map(p=>`${p.n}: ${P[p.k]} held`).join(' · ')}</p>
  <p><b>Places</b><br>${PLACES.map((t,i)=>P.visited>>>i&1?t.n:'???').join(' · ')}</p>
  <p><b>Your record</b><br>Outlaws ${P.kills} · Silent ${P.silent} · Animals ${P.hunted} · Fish ${P.fished} · Trains ${P.robbed} · Duels ${P.duels} · Plants ${P.herbs}</p>`,
  [['Awards',awards],['Back',journal],['Close',close]]);
}
function awards(){
  menu(`<h2>Awards ${bits(P.awards)} of ${AWARDS.length}</h2><p>${AWARDS.map(([n,d],i)=>P.awards>>>i&1?`★ <b>${n}</b>: ${d}`:`☆ ${n}: ${d}`).join('<br>')}</p>`,[['Back',guide],['Close',close]]);
}
/* slips for these on the journal and satchel pages */
const slip=(label,fn)=>{const c=$('card'),b=document.createElement('button');b.textContent=label;b.onclick=fn;const last=[...c.querySelectorAll('button')].pop();last.parentNode.insertBefore(b,last)};
const _jrA=journal;journal=function(){_jrA();slip('Field guide',guide);slip('Awards',awards);slip('Photo mode',()=>{close();photoStart()})};
const _satA=satchel;satchel=function(){_satA();slip(`Crafting`,workbench)};

/* ===================== photo mode ===================== */
const LOOKS=[['Natural','none'],['Tintype','sepia(.85) contrast(1.15)'],['Noir','grayscale(1) contrast(1.35)'],['Golden','saturate(1.35) sepia(.22) brightness(1.05)'],['Moonlit','brightness(.72) saturate(.7) hue-rotate(185deg) sepia(.2)']];
let photo=null;
function photoStart(){
  if(photo||ROOM.now||P.hp<=0)return;
  shutWheel(false);paused=true;keys.clear();
  photo={look:0,z:Z,at:{x:P.x,y:P.y},held:new Set(),last:performance.now()};camFocus=photo.at;
  document.body.classList.add('photo');$('photoBar').style.display='flex';photoBar();requestAnimationFrame(photoTick);
}
function photoBar(){
  const b=$('photoBar');b.innerHTML='';
  const add=(t,fn)=>{const n=document.createElement('button');n.textContent=t;n.onclick=()=>{n.blur();fn()};b.appendChild(n)};
  add('Filter: '+LOOKS[photo.look][0],()=>{photo.look=(photo.look+1)%LOOKS.length;cv.style.filter=LOOKS[photo.look][1];photoBar()});
  add('Closer',()=>zoomBy(1.15));add('Wider',()=>zoomBy(1/1.15));add('Take picture',snap);add('Done',photoEnd);
  b.insertAdjacentHTML('beforeend','<small>WASD or arrows move the camera · + and − zoom · Enter takes the picture · Esc leaves</small>');
}
function zoomBy(k){Z=clamp(Z*k,photo.z*.7,photo.z*2.4)}
function photoTick(t){
  if(!photo)return;const dt=Math.min(.05,(t-photo.last)/1000);photo.last=t;
  const h=c=>photo.held.has(c),ix=(h('KeyD')||h('ArrowRight'))-(h('KeyA')||h('ArrowLeft')),iy=(h('KeyS')||h('ArrowDown'))-(h('KeyW')||h('ArrowUp'));
  if(ix||iy){photo.at.x=clamp(photo.at.x+(ix/TW+iy/TH)*300*dt,P.x-9,P.x+9);photo.at.y=clamp(photo.at.y+(iy/TH-ix/TW)*300*dt,P.y-9,P.y+9)}
  requestAnimationFrame(photoTick);
}
function snap(){
  const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d');
  let url;
  try{x.filter=LOOKS[photo.look][1];x.drawImage(cv,0,0);x.filter='none';
    const s=Math.max(12,c.height/40);x.font=`${s}px Rye,serif`;x.textAlign='right';x.fillStyle='#000a';x.fillText('Sundown Territory',c.width-s+2,c.height-s+2);x.fillStyle='#f6e2b4';x.fillText('Sundown Territory',c.width-s,c.height-s);
    url=c.toDataURL('image/png')}catch(e){return toast('This browser would not save the picture')}
  P.shots++;noise(.08,5000,.3);
  const o=$('photoOut');o.innerHTML=`<img alt="Your photograph" src="${url}"><div><a download="sundown-photo.png" href="${url}">Save picture</a> <button>Back</button></div><div>If nothing downloads, right-click the picture and choose Save image.</div>`;
  o.style.display='flex';o.querySelector('button').onclick=()=>o.style.display='none';
}
function photoEnd(){
  if(!photo)return;Z=photo.z;photo=null;camFocus=null;cv.style.filter='';document.body.classList.remove('photo');
  $('photoBar').style.display=$('photoOut').style.display='none';paused=false;keys.clear();save();
}
addEventListener('keydown',e=>{
  if(!photo)return;e.preventDefault();e.stopImmediatePropagation();
  if(e.code==='Escape'||e.code==='KeyO'){if($('photoOut').style.display==='flex')$('photoOut').style.display='none';else photoEnd();return}
  if(e.code==='Enter')return snap();
  if(e.code==='Equal'||e.code==='NumpadAdd')return zoomBy(1.15);
  if(e.code==='Minus'||e.code==='NumpadSubtract')return zoomBy(1/1.15);
  photo.held.add(e.code);
},true);
addEventListener('keyup',e=>{if(photo)photo.held.delete(e.code)},true);

/* ===================== hits and death ===================== */
let mark=null;
const _hitA=hit;hit=function(e,dmg){
  const h=e.hp;_hitA(e,dmg);
  if(e.hp<h)mark={x:e.x,y:e.y,t:performance.now(),kill:e.hp<=0};
};
const _upA=update;update=function(dt){
  if(wheelOn)dt*=.18;
  if(sneak&&P.riding)setSneak(false);
  const x=P.x,y=P.y,calm=sneak?deer.filter(d=>d.flee<=0):null;
  if(sneak){keys.delete('ShiftLeft');keys.delete('ShiftRight')}
  _upA(dt);
  if(paused)return;
  if(sneak&&!ROOM.now&&Math.hypot(P.x-x,P.y-y)<1){P.x=x+(P.x-x)*.55;P.y=y+(P.y-y)*.55;if(calm)for(const d of calm)if(d.flee===3&&dist(d,P)>2.4)d.flee=0}
};
const _rnA=render;render=function(){
  _rnA();
  if(ROOM.now||photo)return;
  const t=performance.now();
  if(mark){
    const k=(t-mark.t)/(mark.kill?520:240);
    if(k>=1)mark=null;else{
      const p=iso(mark.x,mark.y),x=(p.x-cam.x)*Z+W/2,y=(p.y-26-cam.y)*Z+H/2,r=(mark.kill?13:8)+k*5,c=mark.kill?'#ff3b1f':'#fff';
      for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){line(x+a*r*.45,y+b*r*.45,x+a*r,y+b*r,'#000a',4.5);line(x+a*r*.45,y+b*r*.45,x+a*r,y+b*r,c,2.2)}
    }
  }
};
const _dieA=die;die=function(){
  setSneak(false);shutWheel(false);_dieA();
  const d=$('dead');d.style.display='flex';
  if(d.animate)d.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.75},{opacity:0}],{duration:2100});
  setTimeout(()=>d.style.display='none',2050);
};

/* ===================== keys, buttons and help ===================== */
ACTIONS.push(['sneak','Sneak / takedown','KeyB'],['photo','Photo mode','KeyO'],['guide','Field guide','KeyK']);
addEventListener('keydown',e=>{
  if(paused||e.repeat)return;
  if(e.code==='KeyB'){if(P.riding)return toast('Get down from the horse to sneak');setSneak(!sneak)}
  if(e.code==='KeyO')photoStart();
  if(e.code==='KeyK')guide();
});
for(const[id,label,fn,right,bottom]of[['bSneak','Sneak',()=>setSneak(!sneak),252,24]]){
  const b=document.createElement('button');b.id=id;b.textContent=label;b.style.right=right+'px';b.style.bottom=`calc(${bottom}px + env(safe-area-inset-bottom))`;$('touch').appendChild(b);tap(id,fn);
}
applyControls();
})();
