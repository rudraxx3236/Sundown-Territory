'use strict';
/* Sundown Territory: each pose of a townsperson or animal is drawn once, then copied. */
const POSES=new Map();
/* frame sizes [left, top, width, height] around the feet, with room for the long shadow */
const BOX_MAN=[36,72,104,96],BOX_SMALL=[48,72,120,108],BOX_BIG=[84,100,200,140],BIG=/bison|cow|bear|moose|elk|ox/;
/* draw the pose at exactly the size it appears on screen, so copying it is cheap and sharp */
function posed(key,[l,t,w,h],paint,x,y){
  const k=Math.round(g.getTransform().a*4)/4||1;key+='|'+k;
  let c=POSES.get(key);
  if(c){POSES.delete(key);POSES.set(key,c)}else{
    if(POSES.size>=1200){const old=POSES.keys().next().value;release(POSES.get(old));POSES.delete(old)}
    c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);
    const main=g;g=c.getContext('2d');g.setTransform(k,0,0,k,l*k,t*k);
    try{paint()}finally{g=main}
    POSES.set(key,c);
    measureOnce(key,c,Math.ceil(9*k));
  }
  g.drawImage(c,x-l,y-t,c.width/k,c.height/k);
}
/* Reading a picture back to find its painted part is the slow step, so it is done once per figure and
   direction. The other walking steps reuse that rectangle, with room to spare for swinging legs. */
const SHAPES=new Map();
function measureOnce(key,c,pad){
  const part=key.split('|');
  if(part[0]==='m'||part[0]==='b')part.splice(part.length-2,1);
  if(part[0]==='tr')part.splice(2,1);/* one outline serves every wheel position of a car */
  const group=part.join('|');
  let box=SHAPES.get(group);
  if(!box){
    gUsedFresh=true;
    let[l,t,w,h]=paintedBox(c);
    const r=Math.min(c.width,l+w+pad),b=Math.min(c.height,t+h+pad);l=Math.max(0,l-pad);t=Math.max(0,t-pad);
    box=[l,t,r-l,b-t];if(SHAPES.size>3000)SHAPES.clear();SHAPES.set(group,box);
  }
  light(c,box);BOXES.set(c,box);
}
const TURN=Math.PI/8,aim=f=>((Math.round(f/TURN)%16)+16)%16,STEPS=12;
function turning(e,face){
  const dt=now-(e._fn??-9);e._fn=now;
  if(dt>.3||dt<0)e._fa=face;else e._fa+=Math.atan2(Math.sin(face-e._fa),Math.cos(face-e._fa))*Math.min(1,dt*14);
  return e._fa;
}
const stride=e=>gait(e)>.3?(Math.floor(e.walk/(Math.PI*2)*STEPS)%STEPS+STEPS)%STEPS:-1;
/* a stand-in that holds exactly one pose */
function model(face,s,extra){return Object.assign({face,_a:face,_at:now,walk:s<0?0:s/STEPS*Math.PI*2,_w:s<0?0:s/STEPS*Math.PI*2,_m:s<0?0:1,_t:now+1e6,hurt:0,x:0,y:0},extra)}

const _manFast=drawMan;drawMan=function(e,x,y,coat,hat,seated){
  if(e===P||seated||e.hurt>0||e.alert||(e.kick||0)>now||foes.includes(e))return _manFast(e,x,y,coat,hat,seated);
  gait(e);
  const f=aim(turning(e,e.face)),s=stride(e),look=Math.floor((e._p||0)*7)%6,her=e.name&&WOMEN.test(e.name)?1:0;
  const key=`m|${e.keep?0:Math.floor((e._p||0)*13)%12}|${coat}|${hat}|${look}|${(e._p||0)>3.5?1:0}|${(e._p||0)<4.5?1:0}|${her}|${e.law?1:0}|${e.kind||''}|${e.story?1:0}|${s<0&&e.act||''}|${s<0&&e.act?e.ap:0}|${s<0||!e.run?0:1}|${f}|${s}`;
  /* breathing is just the picture rising a little */
  posed(key,BOX_MAN,()=>{const still=now;now=0;try{_manFast(model(f*TURN,s,{_p:e._p||0,name:e.name,law:e.law,kind:e.kind,story:e.story,keep:e.keep,act:e.act,ap:e.ap,run:s<0?0:e.run}),0,0,coat,hat,false)}finally{now=still}},x,y+(s<0?Math.sin(now*2.2+(e._p||0))*.6:0));
};

const _beastFast=beast;beast=function(e,kind,p,col,face,o={}){
  if(kind==='horse'||o.rider||e.hurt>0||e.alert)return _beastFast(e,kind,p,col,face,o);
  gait(e);
  const f=aim(turning(e,face)),s=stride(e),graze=Math.round((o.graze||0)*2)/2;
  const key=`b|${kind}|${col}|${o.headCol||''}|${o.spots||''}|${o.mane||''}|${graze}|${f}|${s}`;
  posed(key,BIG.test(kind)?BOX_BIG:BOX_SMALL,()=>{const still=now;now=0;try{_beastFast(model(f*TURN,s,{_p:0}),kind,{x:0,y:0},col,f*TURN,{...o,graze})}finally{now=still}},p.x,p.y);
};

/* ===== copy only the painted part of each picture =====
   Cached pictures are mostly empty space around the subject, and blending that space costs as much as
   blending paint. Each one is measured once; after that only its painted rectangle is copied. */
const scratch=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),BOXES=new WeakMap();
function paintedBox(c){
  const w=c.width,h=c.height,s=scratch.canvas;
  if(s.width<w||s.height<h){s.width=Math.max(s.width,w);s.height=Math.max(s.height,h)}
  scratch.clearRect(0,0,w,h);scratch.drawImage(c,0,0);
  const d=scratch.getImageData(0,0,w,h).data;let l=w,t=h,r=-1,b=-1;
  for(let y=0,i=3;y<h;y++)for(let x=0;x<w;x++,i+=4)if(d[i]){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;b=y}
  if(r<0)return[0,0,1,1];
  /* keep a clear rim so the edges are smoothed exactly as before */
  l=Math.max(0,(l-2)&~1);t=Math.max(0,(t-2)&~1);r=Math.min(w,(r+4)&~1);b=Math.min(h,(b+4)&~1);
  return[l,t,r-l,b-t];
}
const main_=g,wholeImage=main_.drawImage;
/* A finished picture is also kept as an ImageBitmap. It can never change, so the browser can hold on to
   it instead of preparing the canvas afresh each time, which Firefox in particular is slow at. */
const BITS=new WeakMap();let useBits=typeof createImageBitmap==='function';
function bitmap(c){
  if(!useBits)return c;
  let b=BITS.get(c);
  if(b===undefined){BITS.set(c,null);createImageBitmap(c).then(v=>{if(BITS.get(c)===false)v.close();else BITS.set(c,v)},()=>{})}
  return b||c;
}
/* when a picture is thrown away, hand its memory back at once instead of waiting for the browser */
function release(c){if(!c)return;const b=BITS.get(c);if(b)b.close();BITS.set(c,false)}
main_.drawImage=function(c,x,y,w,h){
  if(!(c instanceof HTMLCanvasElement))return wholeImage.apply(this,arguments);
  if(arguments.length===3)return wholeImage.call(this,bitmap(c),x,y);
  if(arguments.length!==5)return wholeImage.apply(this,arguments);
  let box=BOXES.get(c);if(!box){box=paintedBox(c);light(c,box);BOXES.set(c,box)}
  const[l,t,bw,bh]=box,kx=w/c.width,ky=h/c.height;
  wholeImage.call(this,bitmap(c),l,t,bw,bh,x+l*kx,y+t*ky,bw*kx,bh*ky);
};

/* ===== sunlight, painted onto each cached picture once =====
   Warm light from the upper left and cool shade toward the lower right, only where there is already paint. */
function light(c,[l,t,w,h]){
  const k=c.getContext('2d');k.save();k.setTransform(1,0,0,1,0,0);k.globalCompositeOperation='source-atop';
  const q=k.createLinearGradient(l,t,l+w*.55,t+h);
  q.addColorStop(0,'rgba(255,226,165,.38)');q.addColorStop(.45,'rgba(255,226,165,0)');q.addColorStop(1,'rgba(36,14,48,.30)');
  k.fillStyle=q;k.fillRect(l,t,w,h);
  /* darker toward the foot, where the ground blocks the sky */
  const f=k.createLinearGradient(0,t+h*.55,0,t+h);f.addColorStop(0,'rgba(30,14,8,0)');f.addColorStop(1,'rgba(30,14,8,.30)');k.fillStyle=f;k.fillRect(l,t,w,h);
  /* a dark rim behind the figure, so it stands out from the ground */
  if(!rimCanvas){rimCanvas=document.createElement('canvas')}
  if(rimCanvas.width<c.width||rimCanvas.height<c.height){rimCanvas.width=Math.max(rimCanvas.width,c.width);rimCanvas.height=Math.max(rimCanvas.height,c.height)}
  const n=rimCanvas.getContext('2d');n.globalCompositeOperation='source-over';n.clearRect(0,0,rimCanvas.width,rimCanvas.height);n.drawImage(c,0,0);
  n.globalCompositeOperation='source-in';n.fillStyle='#1a0b05';n.fillRect(0,0,rimCanvas.width,rimCanvas.height);
  k.globalCompositeOperation='destination-over';k.globalAlpha=.42;
  const d=Math.max(1,Math.round(c.width/Math.max(96,c.width/2)));
  for(const[x,y]of[[-d,0],[d,0],[0,-d],[0,d]])k.drawImage(rimCanvas,0,0,c.width,c.height,x,y,c.width,c.height);
  k.restore();
}
let rimCanvas=null;

/* ===== soft shadows: one blurred disc, stretched to size ===== */
const SHADE=document.createElement('canvas');SHADE.width=SHADE.height=64;
{const k=SHADE.getContext('2d'),q=k.createRadialGradient(32,32,6,32,32,32);q.addColorStop(0,'rgba(30,14,22,.46)');q.addColorStop(.35,'rgba(30,14,22,.34)');q.addColorStop(.7,'rgba(30,14,22,.14)');q.addColorStop(1,'rgba(30,14,22,0)');k.fillStyle=q;k.fillRect(0,0,64,64)}
shadow=function(x,y,rx,ry){
  const s=clamp((time-12)/6,-1,1),a=rx*(1+Math.abs(s)*.6)*1.2,b=ry*1.25;
  wholeImage.call(g,bitmap(SHADE),x+s*rx*.7-a,y+1-b,a*2,b*2);
};

/* ===== chimney smoke: one soft puff, stretched and faded ===== */
const PUFF=document.createElement('canvas');PUFF.width=PUFF.height=32;
{const k=PUFF.getContext('2d');k.fillStyle='rgb(225,215,200)';k.beginPath();k.arc(16,16,15.5,0,7);k.fill()}
function smokePuff(x,y,rx,ry,a){const was=g.globalAlpha;g.globalAlpha=was*a;wholeImage.call(g,bitmap(PUFF),x-rx,y-ry,rx*2,ry*2);g.globalAlpha=was}

/* ===== hens and pigs: each pose is drawn once, then copied ===== */
const _henLive=_hen;_hen=function(c){
  const p=iso(c.x,c.y),d=Math.cos(c.face)-Math.sin(c.face)>=0?1:-1,peck=Math.sin(now*4+c.base.x+c.x*7)>.6,
    step=c.kind==='pig'?Math.round(Math.sin(c.walk)):0;
  posed(`hen|${c.kind}|${d}|${peck?1:0}|${step}`,[34,36,68,48],()=>{const still=now;now=peck?Math.PI/8:0;
    try{_henLive({x:0,y:0,base:{x:0,y:0},kind:c.kind,face:d>0?0:Math.PI,walk:step*Math.PI/2})}finally{now=still}},p.x,p.y);
};

/* ===== scenery that never moves: draw it once instead of every frame ===== */
const STILL=new Set(['tent','crate','orecart','wreck','coach','dock','lamp']);
function stillArt(key,o,paint){
  const p=iso(o.x,o.y);
  posed(key,[100,130,200,170],()=>{g.translate(-p.x,-p.y);paint()},p.x,p.y);
}
const _propFast=drawProp;drawProp=function(o){
  if(o.k!=='tent'&&o.k!=='crate')return _propFast(o);
  stillArt('p|'+o.k,o,()=>_propFast(o));
};
const _siteFast=drawSite;drawSite=function(o){
  const k=o.k;
  if(!STILL.has(k)&&k!=='post')return _siteFast(o);
  stillArt('s|'+k+(o.y>87?'s':''),o,()=>_siteFast(o));
};

/* ===== a building that is nowhere on screen is not drawn, smoke and all ===== */
const _houseFast=drawBuilding;drawBuilding=function(b){
  if(g===main_){
    const hw=W/2/Z+24,hh=H/2/Z+24;
    if((b.x-b.y-b.h)*32-60>cam.x+hw||(b.x+b.w-b.y)*32+60<cam.x-hw||(b.x+b.y)*16-b.z-130>cam.y+hh||(b.x+b.w+b.y+b.h)*16+50<cam.y-hh)return;
  }
  _houseFast(b);
};

/* ===== prepare buildings before they scroll into view ===== */
const spare=document.createElement('canvas').getContext('2d'),warmed=new WeakMap();
function warmBuilding(){
  const night=time>18.5||time<6;
  for(const b of buildings){
    if(warmed.get(b)===night||Math.abs((b.x-b.y)*32-cam.x)>W/Z+300||Math.abs((b.x+b.y)*16-cam.y)>H/Z+300)continue;
    warmed.set(b,night);
    /* draw it out of sight, then measure and light whatever picture that produced */
    const main=g,draw=spare.drawImage;let made=null;
    spare.drawImage=function(c){if(c instanceof HTMLCanvasElement)made=c};
    g=spare;try{drawBuilding(b)}finally{g=main;spare.drawImage=draw}
    if(made&&!BOXES.has(made)){const box=paintedBox(made);light(made,box);BOXES.set(made,box)}
    return;
  }
}

/* ===== the dim line along the foot of the walls never changes: painted into the ground once =====
   (it was stroked afresh, three times over, on every frame) */
const _bakeFoot=bakeGround;bakeGround=function(tx,ty){
  const c=_bakeFoot(tx,ty),x0=tx*gSize,y0=ty*gSize,near=[];
  for(const b of buildings){
    const B=iso(b.x+b.w,b.y),C=iso(b.x+b.w,b.y+b.h),D=iso(b.x,b.y+b.h);
    if(D.x-16>x0+gSize||B.x+16<x0||Math.min(B.y,D.y)-16>y0+gSize||C.y+16<y0)continue;
    near.push({B,C,D});
  }
  if(!near.length)return c;
  const k=c.getContext('2d');k.save();k.setTransform(gScale,0,0,gScale,-x0*gScale,-y0*gScale);k.lineJoin='round';k.lineCap='round';
  for(const[width,alpha]of[[22,.10],[11,.16],[4,.24]]){
    k.strokeStyle=`rgba(28,12,8,${alpha})`;k.lineWidth=width;k.beginPath();
    for(const{B,C,D}of near){k.moveTo(D.x,D.y+2);k.lineTo(C.x,C.y+2);k.lineTo(B.x,B.y+2)}
    k.stroke();
  }
  k.restore();return c;
};
dropTiles();

/* ===== messages at the top of the screen queue up below the town sign =====
   The place name, then the message, then any tip: none of them on top of another. */
document.head.insertAdjacentHTML('beforeend',`<style>body.mock #toast{top:calc(136px * var(--ms) + 6px)}
#tip{z-index:4}
/* phones: the poster and the task stand clear of the thumb buttons */
.touch #poster{right:calc(176px + env(safe-area-inset-right))!important;top:calc(8px + env(safe-area-inset-top))!important}
.touch #obj{left:calc(10px + env(safe-area-inset-left))!important;right:auto!important;top:calc(226px + env(safe-area-inset-top))!important;transform-origin:0 0!important}
@media (orientation:portrait){.touch #poster{right:calc(10px + env(safe-area-inset-right))!important;top:calc(44px + env(safe-area-inset-top))!important}}</style>`);
let stackAt=0;
const _hudStack=hud;hud=function(){
  _hudStack();
  const t=performance.now();if(t-stackAt<100)return;stackAt=t;
  const tip=$('tip'),msg=$('toast'),shown=[];
  if(msg.classList.contains('on'))shown.push(msg.getBoundingClientRect());
  const sign=window.HUD_TOP?window.HUD_TOP+6:($('banner')?.getBoundingClientRect().bottom||40)+14;
  /* an award, then a tip, each below whatever is already up */
  for(const box of [$('award'),tip]){
    if(!box||!box.classList.contains('on'))continue;
    const top=Math.round(Math.max(sign,shown.length?shown[shown.length-1].bottom+10:sign));
    box.style.top=top+'px';
    shown.push({left:box.getBoundingClientRect().left,right:box.getBoundingClientRect().right,top,bottom:top+box.offsetHeight});
  }
  /* passing chatter keeps out of the way of a message being read */
  for(const b of document.querySelectorAll('.say')){
    const r=b.getBoundingClientRect();
    b.style.visibility=shown.some(m=>r.left<m.right&&r.right>m.left&&r.top<m.bottom&&r.bottom>m.top)?'hidden':'';
  }
};

/* the main menu's painting covers the whole window: don't draw the town underneath it */
/* Nor is there any need to draw it again and again under an open menu: the game is paused, so the town
   stands still, and leaving the picture alone lets the menu slide in without stuttering. */
let stale=2;
const _rTitle=render;render=function(){
  if(sceneOn)return;
  const m=$('modal');
  if(paused&&m.classList.contains('board')&&m.style.display!=='none'){if(stale<=0)return;stale--}else stale=2;
  _rTitle();
};
const _menuStill=menu;menu=function(h,b){stale=2;_menuStill(h,b)};
addEventListener('resize',()=>{stale=3});

window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
