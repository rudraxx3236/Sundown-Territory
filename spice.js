'use strict';
/* Sundown Territory: a little Weird West and a little Red Dead. Powder kegs and grass fires, a last-shot
   slow motion, a tracker's eye, and words that can start a fight. */
(()=>{
const kegs=[],fires=[],met=new WeakSet();

/* ===================== powder kegs and fire ===================== */
function placeKeg(f){
  for(let i=0;i<24;i++){
    const a=R(0,7),r=R(1.1,2.2),x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r;
    if(free(x,y,.45)&&Math.hypot(x-P.x,y-P.y)>4){kegs.push({x,y,fuse:0,told:false});if(kegs.length>6)kegs.shift();return}
  }
}
function blow(k){
  const i=kegs.indexOf(k);if(i<0)return;kegs.splice(i,1);
  boom({x:k.x,y:k.y,mine:true});
  for(let n=0;n<5;n++){const x=k.x+R(-1.4,1.4),y=k.y+R(-1.4,1.4);if(free(x,y,.2))fires.push({x,y,t:R(3,5.5),bite:R(0,.4)})}
  while(fires.length>14)fires.shift();
}
/* any blast nearby lights the fuse of the next keg */
const _boomS=boom;boom=function(b){_boomS(b);for(const k of kegs)if(!k.fuse&&dist(k,b)<2.8)k.fuse=.18};
function shotNear(s,k,dt){
  const vx=s.vx*dt,vy=s.vy*dt,l=vx*vx+vy*vy||1,u=clamp(((k.x-s.x)*vx+(k.y-s.y)*vy)/l,0,1);
  return Math.hypot(s.x+vx*u-k.x,s.y+vy*u-k.y)<.5;
}
function drawKeg(k){
  const p=iso(k.x,k.y),flash=k.fuse&&Math.sin(now*60)>0;
  ell(p.x,p.y,11,5,'#0004');
  shape([p.x-8,p.y-20,p.x+8,p.y-20,p.x+10,p.y-10,p.x+8,p.y,p.x-8,p.y,p.x-10,p.y-10],flash?'#fff0a0':'#b42c1c');
  ell(p.x,p.y-20,8,3.4,'#d8582c');line(p.x-9.4,p.y-15,p.x+9.4,p.y-15,'#2a1a10',2);line(p.x-9.4,p.y-5,p.x+9.4,p.y-5,'#2a1a10',2);
  shape([p.x,p.y-14,p.x+4,p.y-7,p.x-4,p.y-7],'#ffd23c');line(p.x,p.y-12,p.x,p.y-9.5,'#2a1a10',1.4);
}
function drawFire(f){
  const p=iso(f.x,f.y),s=clamp(f.t,0,1);
  ell(p.x,p.y,14,6,'#1c0c0499');ell(p.x,p.y-2,11,5,'#ff7a1c44');
  for(let i=-1;i<=1;i++){
    const h=(13+Math.sin(now*11+i*2+f.x*5)*4-Math.abs(i)*4)*s,x=p.x+i*5,w=Math.sin(now*7+i+f.y*3)*2;
    shape([x-4*s,p.y,x+w,p.y-h,x+4*s,p.y],'#ff6a14');shape([x-2*s,p.y,x+w*.6,p.y-h*.6,x+2*s,p.y],'#ffd23c');
  }
}
ITEMS.push((items,depth,vis)=>{
  for(const k of kegs)if(vis(k))items.push({k:depth(k),f:()=>drawKeg(k)});
  for(const f of fires)if(vis(f))items.push({k:depth(f),f:()=>drawFire(f)});
});

/* ===================== last man down, in slow motion ===================== */
let fought=0,cine=0,zoomed=1;
const _hitS=hit;hit=function(e,dmg){
  const was=foes.includes(e)&&e.hp>0&&!e.law;
  _hitS(e,dmg);
  if(!was||e.hp>0)return;
  fought++;
  if(fought>=2&&!foes.some(f=>f.alert&&!f.flee&&!f.law&&dist(f,P)<14)){cine=1.1;fought=0;beep(90,.6,.14,'sine')}
};
function zoomTo(k){Z=Z/zoomed*k;zoomed=k}

/* ===================== tracker's eye ===================== */
let sense=0,rest=0;
function look(){
  if(paused||ROOM.now)return;
  if(rest>now)return toast('Your eyes need a moment');
  sense=now+6;rest=now+11;beep(420,.3,.08,'sine');setTimeout(()=>beep(630,.4,.06,'sine'),120);
}

/* ===================== fighting words ===================== */
const JAB=['That hat looks borrowed.','You smell like your horse.','I have seen better faces on a mule.','Move along, turnip.'];
const BACK=['Watch your mouth.','Say that again, I dare you.','You are looking for trouble.','Mind your manners, stranger.'];
const sore=new WeakMap();
function insult(){
  if(paused||ROOM.now||P.riding)return;
  const who=[...folk,...PEOPLE].filter(p=>!p.alert&&dist(p,P)<1.8).sort((a,b)=>dist(a,P)-dist(b,P))[0];
  if(!who)return toast('Nobody close enough to hear you');
  const n=(sore.get(who)||0)+1,i=Math.random()*4|0;sore.set(who,n);who.face=Math.atan2(P.y-who.y,P.x-who.x);
  if(n===1){P.honor-=1;chat(who,[[0,JAB[i]],[1,BACK[i]]]);return}
  if(!folk.includes(who)){chat(who,[[0,JAB[i]],[1,'I will not waste breath on you.']]);return}
  folk.splice(folk.indexOf(who),1);
  if(Math.random()<.5){P.honor-=4;foes.push(Object.assign(who,{hp:55,max:55,alert:true,cool:1.4,flee:false,kind:'pistol'}));toast('He goes for his gun!')}
  else{who.alert=true;folk.push(who);toast('He backs off and hurries away')}
}

/* ===================== each frame ===================== */
let scan=0,tick=0;
const _upS=update;update=function(dt){
  if(cine>0){cine-=dt;zoomTo(1+.2*clamp(Math.min(cine*3,(1.1-cine)*6),0,1));dt*=.3;if(cine<=0)zoomTo(1)}
  if(!paused){
    for(const k of[...kegs])for(let i=shots.length-1;i>=0;i--)if(shotNear(shots[i],k,dt)){shots.splice(i,1);blow(k);break}
  }
  _upS(dt);
  if(paused)return;
  for(const k of[...kegs]){
    if(k.fuse&&(k.fuse-=dt)<=0)blow(k);
    else if(!k.told&&dist(k,P)<9){k.told=true;if(!P.kegTip){P.kegTip=1;toast('A powder keg. One bullet will set it off')}}
  }
  /* outlaws who are new to us sometimes keep a keg close by */
  if((scan-=dt)<=0){
    scan=.5;
    for(const f of foes)if(!f.law&&!met.has(f)){met.add(f);if(Math.random()<.45&&!kegs.some(k=>dist(k,f)<7))placeKeg(f)}
    for(let i=kegs.length-1;i>=0;i--)if(dist(kegs[i],P)>40)kegs.splice(i,1);
    if(!foes.some(f=>f.alert))fought=0;
  }
  const burn=(tick-=dt)<=0;if(burn)tick=.45;
  for(let i=fires.length-1;i>=0;i--){
    const f=fires[i];if((f.t-=dt)<=0){fires.splice(i,1);continue}
    if(Math.random()<dt*4)parts.push({x:f.x,y:f.y,z:14,vx:R(-.2,.2),vy:R(-.2,.2),vz:R(18,34),t:1.1,max:1.1,r:R(3,6),c:'70,60,55'});
    if(!burn)continue;
    for(const e of[...foes,...beasts,...deer])if(dist(e,f)<.85)hit(e,9);
    if(dist(P,f)<.7&&roll.t<=0){P.hp-=4;P.hurt=.25}
  }
};
const _rnS=render;render=function(){
  _rnS();
  if(ROOM.now||sense<=now)return;
  const fade=clamp((sense-now)*2,0,1),pulse=1+Math.sin(now*7)*.12;
  g.save();g.globalAlpha=fade;g.fillStyle='#1c2c4a2e';g.fillRect(0,0,W,H);
  g.textAlign='center';g.font='700 12px HudCond,serif';
  const tag=(o,c,label)=>{
    if(dist(o,P)>16)return;const p=iso(o.x,o.y),x=(p.x-cam.x)*Z+W/2,y=(p.y-cam.y)*Z+H/2;
    if(x<0||y<0||x>W||y>H)return;
    g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,17*Z*.6*pulse,8*Z*.6*pulse,0,0,7);g.stroke();
    g.fillStyle='#000c';g.fillText(label,x+1,y+19);g.fillStyle=c;g.fillText(label,x,y+18);
  };
  for(const f of foes)tag(f,'#ff5a3c',f.law?'Lawman':'Outlaw');
  for(const a of beasts)tag(a,'#ffa030','Beast');
  for(const d of deer)tag(d,'#ffe070','Game');
  for(const d of drops)tag(d,'#7ae0ff',d.k==='cash'?'Money':d.k==='ammo'?'Rounds':'Pickup');
  for(const p of window.PLANTS||[])if(p.back<=now)tag(p,'#9cff8a',['Sage','Yarrow','Ginseng'][p.t]);
  for(const k of kegs)tag(k,'#ff5a3c','Powder');
  g.restore();
};
const _dieS=die;die=function(){kegs.length=fires.length=0;fought=0;cine=0;zoomTo(1);sense=0;_dieS()};

ACTIONS.push(['sense','Tracker’s eye','KeyY'],['insult','Insult','KeyU']);
addEventListener('keydown',e=>{if(paused||e.repeat)return;if(e.code==='KeyY')look();if(e.code==='KeyU')insult()});
const b=document.createElement('button');b.id='bSense';b.textContent='Eye';b.style.right='252px';b.style.bottom='calc(96px + env(safe-area-inset-bottom))';$('touch').appendChild(b);tap('bSense',look);
applyControls();
window.SPICE={kegs,fires,placeKeg};
})();
