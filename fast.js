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
    if(POSES.size>=500)POSES.delete(POSES.keys().next().value);
    c=document.createElement('canvas');c.width=Math.ceil(w*k);c.height=Math.ceil(h*k);
    const main=g;g=c.getContext('2d');g.setTransform(k,0,0,k,l*k,t*k);
    try{paint()}finally{g=main}
    POSES.set(key,c);
  }
  g.drawImage(c,x-l,y-t,c.width/k,c.height/k);
}
const TURN=Math.PI/8,aim=f=>((Math.round(f/TURN)%16)+16)%16,STEPS=10;
const stride=e=>gait(e)>.3?(Math.floor(e.walk/(Math.PI*2)*STEPS)%STEPS+STEPS)%STEPS:-1;
/* a stand-in that holds exactly one pose */
function model(face,s,extra){return Object.assign({face,_a:face,_at:now,walk:s<0?0:s/STEPS*Math.PI*2,_w:s<0?0:s/STEPS*Math.PI*2,_m:s<0?0:1,_t:now+1e6,hurt:0,x:0,y:0},extra)}

const _manFast=drawMan;drawMan=function(e,x,y,coat,hat,seated){
  if(e===P||seated||e.hurt>0||e.alert||(e.kick||0)>now||foes.includes(e))return _manFast(e,x,y,coat,hat,seated);
  gait(e);
  const f=aim(e.face),s=stride(e),look=Math.floor((e._p||0)*7)%6,her=e.name&&WOMEN.test(e.name)?1:0;
  const key=`m|${coat}|${hat}|${look}|${(e._p||0)>3.5?1:0}|${(e._p||0)<4.5?1:0}|${her}|${e.law?1:0}|${e.kind||''}|${e.story?1:0}|${f}|${s}`;
  /* breathing is just the picture rising a little */
  posed(key,BOX_MAN,()=>{const still=now;now=0;try{_manFast(model(f*TURN,s,{_p:e._p||0,name:e.name,law:e.law,kind:e.kind,story:e.story}),0,0,coat,hat,false)}finally{now=still}},x,y+(s<0?Math.sin(now*2.2+(e._p||0))*.6:0));
};

const _beastFast=beast;beast=function(e,kind,p,col,face,o={}){
  if(kind==='horse'||o.rider||e.hurt>0||e.alert)return _beastFast(e,kind,p,col,face,o);
  gait(e);
  const f=aim(face),s=stride(e),graze=Math.round((o.graze||0)*2)/2;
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
main_.drawImage=function(c,x,y,w,h){
  if(arguments.length!==5||!(c instanceof HTMLCanvasElement))return wholeImage.apply(this,arguments);
  let box=BOXES.get(c);if(!box){box=paintedBox(c);BOXES.set(c,box)}
  const[l,t,bw,bh]=box,kx=w/c.width,ky=h/c.height;
  wholeImage.call(this,c,l,t,bw,bh,x+l*kx,y+t*ky,bw*kx,bh*ky);
};

window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data);
