'use strict';
/* Sundown Territory: townsfolk with things to do, and more life in the air and underfoot. */

/* ===== what people do when they stand still ===== */
const PASTIMES=['sweep','smoke','drink','hips','cross','sweep','look','look'];
/* frames a second, eight to each movement */
const FRAME_RATE={wave:13,tip:7,hands:9,talk:7,sweep:7,drink:2.4,hammer:11,smoke:1.8,look:1.4};
const nearAnvil=p=>DETAILS.some(d=>d.k==='anvil'&&Math.abs(d.x-p.x)<2.2&&Math.abs(d.y-p.y)<2.2);
const vigFace=(a,b)=>{a.face=Math.atan2(b.y-a.y,b.x-a.x)};
function vigQuit(p){p.act='';p.doing=null;p.pal=null}

function vigPerson(p,dt){
  /* the plain random wandering would drag them about in the middle of a job */
  p.t=9;p.dx=0;
  const d=dist(p,P),fixed=givers.has(p)||p._i!==undefined;

  /* gunfire: get clear of it, or put your hands up */
  const bang=P.kick>now&&d<11?P:shots.find(s=>Math.abs(s.x-p.x)<7&&Math.abs(s.y-p.y)<7);
  if(bang){p.scare=2.5;p.from={x:bang.x,y:bang.y}}
  p.run=false;
  if(p.scare>0){
    p.scare-=dt;vigQuit(p);p.goal=null;p.rest=2;
    const a=Math.atan2(p.y-p.from.y,p.x-p.from.x);
    if(!fixed&&dist(p,p.from)<9&&clearPath(p,p.x+Math.cos(a)*1.4,p.y+Math.sin(a)*1.4)){p.run=true;step(p,p.x+Math.cos(a)*2,p.y+Math.sin(a)*2,2.6,dt)}
    else{p.act='hands';vigFace(p,p.from)}
    return;
  }

  /* say hello as you pass */
  if(p.hello>0){p.hello-=dt;p.goal=null;p.rest=Math.max(p.rest||0,.5);vigFace(p,P);if(p.hello<=0)p.act='';return}
  if(d<3.4&&d>1&&now>(p.greetAt||0)&&!(Math.abs(P.kick-now)<3)){
    p.greetAt=now+30+Math.random()*30;
    if(P.honor>-20){vigQuit(p);p.hello=1.5;p.act=Math.random()<.5?'wave':'tip';return}
  }
  if(d<1.8){vigQuit(p);return}

  /* nobody stands inside anybody else */
  if(!fixed){const q=PEOPLE.find(q=>q!==p&&!q.hidden&&Math.abs(q.x-p.x)<.7&&Math.abs(q.y-p.y)<.7);
    if(q){const a=q.x===p.x&&q.y===p.y?R(0,6):Math.atan2(p.y-q.y,p.x-q.x),x=p.x+Math.cos(a)*dt,y=p.y+Math.sin(a)*dt;if(free(x,y,.25)){p.x=x;p.y=y;p.walk+=dt*4;p.face=a;vigQuit(p);return}}}

  if(!fixed&&!p.goal&&dist(p,p.spot)>5){step(p,p.spot.x,p.spot.y,1,dt);vigQuit(p);return}
  if(p.goal){vigQuit(p);return}

  /* two idle neighbours get talking */
  if(p.pal){
    const q=p.pal;
    if(q.pal!==p||q.hidden||q.alert||(p.chat-=dt)<=0){vigQuit(p);return}
    vigFace(p,q);p.rest=Math.max(p.rest||0,.5);p.act=Math.floor(now/1.8+(p.lead?0:1))%2?'talk':'cross';return;
  }
  if(fixed&&now>(p.again||0)){p.again=now+R(8,18);p.doing=null}
  if(p.doing===null||p.doing===undefined){
    const q=Math.random()<.5&&PEOPLE.find(q=>q!==p&&!q.hidden&&!q.alert&&!q.goal&&!q.pal&&!(q.scare>0)&&dist(p,q)>.8&&dist(p,q)<3.6&&clearPath(p,q.x,q.y));
    if(q){vigQuit(q);p.pal=q;q.pal=p;p.lead=true;q.lead=false;p.chat=q.chat=R(6,12);p.doing=q.doing='chat';return}
    p.doing=nearAnvil(p)?'hammer':PASTIMES[Math.random()*PASTIMES.length|0];
    if(p.doing&&!givers.has(p))p.rest=Math.max(p.rest||0,R(4,10));
  }
  p.act=p.doing==='chat'?'':p.doing;
  if(p.doing==='chat')p.doing=null;
}

const _upVig=update;update=function(dt){
  _upVig(dt);if(paused)return;
  for(const p of PEOPLE){
    if(p.hidden||p.hp<=0||p.alert||Math.abs(p.x-P.x)>22||Math.abs(p.y-P.y)>22){if(p.act)vigQuit(p);continue}
    vigPerson(p,dt);
    if(p.act)p.ap=Math.floor(now*(FRAME_RATE[p.act]||.1)+(p._p||0))%8;
  }
  footfalls();
  /* left alone for a while, you touch your hat and look about */
  const still=!P.riding&&P._m<.1&&!(P.kick>now-4);
  P.idle=still?(P.idle||0)+dt:0;
  const t=P.idle%9;
  P.act=P.idle>5&&t>5&&t<6.4?'tip':P.idle>5&&t>1&&t<4?'look':'';
  P.ap=P.act==='look'?Math.min(7,Math.floor((t-1)/3*8)):Math.floor(now*7)%8;
  /* gun out after shooting or with enemies about; run posture while sprinting */
  const ready=P.kick>now-2.5||steady||foes.some(f=>f.alert&&dist(f,P)<14);
  if(P.kick>now)P.raise=Math.max(P.raise||0,.85);
  P.raise=clamp((P.raise||0)+(ready?dt*6:-dt*2.2),0,1);
  const sprint=!P.riding&&P._m>.5&&(keys.has('ShiftLeft')||keys.has('ShiftRight'));
  P.run=clamp((P.run||0)+(sprint?dt*5:-dt*5),0,1);
};

/* ===== a dodge is a proper tumble ===== */
let rollFull=0;
const _entRoll=drawEntity;drawEntity=function(e){
  if(e!==P||P.riding||!(roll.t>0)){if(e===P)rollFull=0;return _entRoll(e)}
  rollFull=Math.max(rollFull,roll.t);
  const u=1-roll.t/rollFull,p=iso(P.x,P.y),spin=(roll.x-roll.y>=0?1:-1)*u*6.283,low=Math.sin(u*3.14);
  shadow(p.x,p.y,13,6);
  P.tumble=true;g.save();g.translate(p.x,p.y-22+low*9);g.rotate(spin);g.scale(1-low*.14,1-low*.14);
  try{drawMan(P,0,18,'#7b2b22','#8a6a44',true)}finally{g.restore();P.tumble=false}
};

/* ===== prints in the dirt and dust from the hooves ===== */
const PRINTS=[];let lastPrint={x:0,y:0},foot=1;
function footfalls(){
  if(aboard)return;
  const moved=Math.hypot(P.x-lastPrint.x,P.y-lastPrint.y),gap=P.riding?.75:.55;
  if(moved<gap)return;
  if(moved<3){
    const a=Math.atan2(P.y-lastPrint.y,P.x-lastPrint.x),s=(foot=-foot)*(P.riding?.2:.12);
    if(tile[(P.y|0)*N+(P.x|0)]!==4)PRINTS.push({x:P.x-Math.sin(a)*s,y:P.y+Math.cos(a)*s,a,t:now,shoe:P.riding});
    if(PRINTS.length>70)PRINTS.shift();
    if(P.riding)for(let i=0;i<2;i++)parts.push({x:P.x-Math.cos(a)*.6,y:P.y-Math.sin(a)*.6,z:2,vx:R(-.6,.6),vy:R(-.6,.6),vz:R(6,16),t:.5,max:.5,r:3.4,c:'205,170,120'});
  }
  lastPrint={x:P.x,y:P.y};
}
ITEMS.push((items,depth,vis)=>{
  for(const f of PRINTS){const age=now-f.t;if(age>14||!vis(f))continue;items.push({k:depth(f)-.9,f:()=>{const p=iso(f.x,f.y),fade=Math.round((1-age/14)*6)/6;
    ell(p.x,p.y,f.shoe?3.4:2.8,f.shoe?2:1.5,`rgba(52,28,10,${.34*fade})`);if(f.shoe)ell(p.x,p.y-.5,1.6,.9,`rgba(220,190,140,${.25*fade})`)}})}
  /* pipe smoke, drawn live over the still picture */
  for(const p of PEOPLE)if(p.act==='smoke'&&!p.hidden&&vis(p))items.push({k:depth(p)+.02,f:()=>{const s=iso(p.x,p.y);
    for(let i=0;i<3;i++){const u=(now*.4+i/3+(p._p||0))%1;ell(s.x+Math.sin(u*5+i)*4+u*6,s.y-38-u*24,1.5+u*4,1.3+u*3.4,`rgba(230,222,210,${.45*(1-u)})`)}}});
});

/* ===== lamplight, muzzle flashes and fireflies ===== */
function glowDisc(rgb){const c=document.createElement('canvas');c.width=c.height=128;const k=c.getContext('2d'),q=k.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,`rgba(${rgb},.9)`);q.addColorStop(.35,`rgba(${rgb},.38)`);q.addColorStop(1,`rgba(${rgb},0)`);k.fillStyle=q;k.fillRect(0,0,128,128);return c}
const LAMP_GLOW=glowDisc('255,170,70'),SPARK_GLOW=glowDisc('255,214,120'),FLY_GLOW=glowDisc('190,255,110');
/* nine arguments, so the picture is copied as it is */
const glowAt=(img,x,y,rx,ry,a)=>{g.globalAlpha=a;g.drawImage(img,0,0,128,128,x-rx,y-ry,rx*2,ry*2)};
/* lamps standing behind a building must not shine through it */
const BEHIND=new WeakMap();
function behindWall(o,own){
  let v=BEHIND.get(o);
  if(v===undefined){const p=iso(o.x,o.y);v=buildings.some(b=>{if(b===own||b.x+b.y+(b.w+b.h)/2<o.x+o.y)return false;
    const A=iso(b.x,b.y),B=iso(b.x+b.w,b.y),C=iso(b.x+b.w,b.y+b.h),D=iso(b.x,b.y+b.h);return p.x>D.x-20&&p.x<B.x+20&&p.y>A.y-b.z-30&&p.y<C.y});BEHIND.set(o,v)}
  return v;
}
const toScreen=(x,y,up=0)=>{const p=iso(x,y);return[(p.x-cam.x)*Z+W/2,(p.y-up-cam.y)*Z+H/2]};
const seen=([x,y],m)=>x>-m&&x<W+m&&y>-m&&y<H+m;
const _rdVig=render;render=function(){
  _rdVig();
  const night=clamp(Math.max((time-17.5)/2,(7-time)/1.5),0,1);
  g.save();g.globalCompositeOperation='lighter';
  if(night>.05){
    const lit=(x,y,up,r,a)=>{const s=toScreen(x,y,up);if(seen(s,r*Z))glowAt(LAMP_GLOW,s[0],s[1],r*Z,r*.62*Z,a*night)};
    for(const d of DETAILS){if((d.k!=='campfire'&&d.k!=='post')||behindWall(d))continue;
      if(d.k==='campfire')lit(d.x,d.y,8,72+Math.sin(now*9+d.x)*6,.42);else lit(d.x+.2,d.y-.2,30,44+Math.sin(now*7+d.y)*2,.38)}
    for(const b of buildings)if(!behindWall(b.door,b))lit(b.door.x,b.door.y,6,b.sign==='SALOON'?64:38,b.sign==='SALOON'?.34:.22);
    lit(P.x,P.y,14,52,.14);
    for(let i=0;i<(weather.a<.3?26:0);i++){
      const x=Math.floor((P.x+hash(i,71)*24-12)/24)*24+hash(i,72)*24+Math.sin(now*.5+i)*1.2,cx=x<P.x-12?x+24:x>P.x+12?x-24:x;
      const y=Math.floor((P.y+hash(i,73)*24-12)/24)*24+hash(i,74)*24+Math.cos(now*.4+i*2)*1.2,cy=y<P.y-12?y+24:y>P.y+12?y-24:y;
      const blink=Math.sin(now*1.7+i*2.4);if(blink<.1)continue;
      const s=toScreen(cx,cy,14+Math.sin(now*2+i)*7);if(seen(s,10))glowAt(FLY_GLOW,s[0],s[1],6*Z,6*Z,blink*night);
    }
  }
  for(const f of fx)if(f.k==='flash'){const s=toScreen(f.x,f.y,25);if(seen(s,60))glowAt(SPARK_GLOW,s[0],s[1],42*Z,30*Z,.85)}
  g.restore();g.globalAlpha=1;
};
