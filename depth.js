'use strict';
/* Sundown Territory: depth. Shadows cast by a low sun, shade where walls meet the ground,
   rolling land, and warm light over the view. */
const DEPTH={on:true};

/* where the shadows fall: down and to the right, long early and late, short at noon */
function sun(){
  const low=clamp(Math.abs(time-12.5)/5.5,0,1),dark=clamp(Math.max((time-18.5)/1.5,(6.5-time)/1.5),0,1);
  const len=.34+.8*low;
  return{dx:len,dy:len*.36,a:(.38-.22*dark)*(1-.55*(weather.k==='clear'?0:weather.a))};
}

/* ----- buildings: the outline of the floor, joined to the same outline pushed away from the sun ----- */
function shadowOutline(pts){
  pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const turn=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=list=>{const out=[];for(const p of list){while(out.length>1&&turn(out[out.length-2],out[out.length-1],p)<=0)out.pop();out.push(p)}out.pop();return out};
  return half(pts).concat(half(pts.slice().reverse()));
}
function buildingShadows({dx,dy,a}){
  const hw=W/2/Z+60,hh=H/2/Z+60,near=[];
  for(const b of buildings){
    const A=iso(b.x,b.y),B=iso(b.x+b.w,b.y),C=iso(b.x+b.w,b.y+b.h),D=iso(b.x,b.y+b.h),z=b.z+14;
    if(D.x>cam.x+hw||B.x+z*dx<cam.x-hw||A.y>cam.y+hh||C.y+z*dy<cam.y-hh)continue;
    near.push({B,C,D,pts:[.9,1,1.09].map(r=>shadowOutline([A,B,C,D].flatMap(p=>[[p.x,p.y],[p.x+z*r*dx,p.y+z*r*dy]])))});
  }
  if(!near.length)return;
  /* all in one fill, so two shadows that overlap are not twice as dark */
  /* three fills of growing length, so the far edge fades out instead of ending in a hard line */
  g.fillStyle=`rgba(34,20,52,${a*.38})`;
  for(let n=0;n<3;n++){g.beginPath();
    for(const{pts}of near){pts[n].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()}
    g.fill();
  }
  /* the dim line along the foot of the walls */
  g.lineJoin='round';g.lineCap='round';
  for(const[width,alpha]of[[22,.10],[11,.16],[4,.24]]){
    g.strokeStyle=`rgba(28,12,8,${alpha})`;g.lineWidth=width;g.beginPath();
    for(const{B,C,D}of near){g.moveTo(D.x,D.y+2);g.lineTo(C.x,C.y+2);g.lineTo(B.x,B.y+2)}
    g.stroke();
  }
}

/* ----- everything else: its own outline laid flat on the ground ----- */
const flat=new WeakMap();
function outlineOf(src){
  let c=flat.get(src);
  if(!c){
    c=document.createElement('canvas');c.width=src.width;c.height=src.height;
    const k=c.getContext('2d');k.filter='blur(3px)';k.drawImage(src,0,0,c.width,c.height);k.filter='none';k.globalCompositeOperation='source-in';k.fillStyle='#24101c';k.fillRect(0,0,c.width,c.height);
    BOXES.set(c,[0,0,c.width,c.height]);flat.set(src,c);
  }
  return c;
}
/* one picture each for a person, a rider and the kinds of animal, painted once */
const FIGURES={};
function figure(name){
  if(FIGURES[name])return FIGURES[name];
  const c=document.createElement('canvas');c.width=192;c.height=192;const k=c.getContext('2d');
  k.fillStyle=k.strokeStyle='#24101c';k.lineCap='round';k.translate(96,168);k.scale(2,2);
  const oval=(x,y,rx,ry)=>{k.beginPath();k.ellipse(x,y,rx,ry,0,0,7);k.fill()},bar=(x1,y1,x2,y2,w)=>{k.lineWidth=w;k.beginPath();k.moveTo(x1,y1);k.lineTo(x2,y2);k.stroke()};
  const man=(y=0)=>{bar(-3,y-13,-5,y-1,5);bar(3,y-13,5,y-1,5);oval(0,y-21,8,11);bar(-7,y-25,-10,y-15,4);bar(7,y-25,10,y-15,4);oval(0,y-35,5,5.5);oval(0,y-39,11,3);oval(0,y-42,6,4)};
  const animal=(long,tall,fat,neck)=>{for(const x of[-long*.7,-long*.42,long*.42,long*.7])bar(x,-tall,x,-1,fat*.34);oval(0,-tall-fat*.35,long,fat*.75);bar(long*.7,-tall-fat*.5,long*.95,-tall-fat*.5-neck,fat*.6);oval(long*1.08,-tall-fat*.55-neck,fat*.55,fat*.42);bar(-long*.9,-tall-fat*.6,-long*1.2,-tall*.6,3)};
  if(name==='man')man();
  else if(name==='rider'){animal(20,18,14,14);man(-24)}
  else if(name==='horse')animal(20,18,14,14);
  else if(name==='bulk')animal(21,14,20,4);
  else animal(12,10,9,7);
  BOXES.set(c,[0,0,192,192]);return FIGURES[name]=c;
}
const SHAPE_OF={horse:'horse',cow:'bulk',bison:'bulk',bear:'bulk',elk:'horse',moose:'horse',ox:'bulk',deer:'small',wolf:'small',dog:'small',sheep:'small',pig:'small',goat:'small',gator:null,duck:null,chicken:null,rabbit:null};
/* The outline is slanted once for each height of the sun and kept, so that drawing it is a plain copy,
   which is far cheaper than slanting it again every frame. */
const laid=new WeakMap();
function castShadow(img,p,s,w,h,left,top){
  const len=Math.round(s.dx*10)/10,dy=len*.36;
  let by=laid.get(img);if(!by)laid.set(img,by=new Map());
  const key=len+'|'+w+'|'+h;let q=by.get(key);
  if(!q){
    /* corners of the slanted picture, measured from the feet; sizes in world units */
    const xs=[],ys=[];for(const[x,y]of[[left,top],[left+w,top],[left,top+h],[left+w,top+h]]){xs.push(x-y*len);ys.push(-y*dy)}
    const x0=Math.min(...xs),y0=Math.min(...ys),W_=Math.max(...xs)-x0,H_=Math.max(...ys)-y0,c=document.createElement('canvas');
    c.width=Math.max(2,Math.ceil(W_*2));c.height=Math.max(2,Math.ceil(H_*2));
    const k=c.getContext('2d',{willReadFrequently:true});k.setTransform(2,0,-len*2,-dy*2,-x0*2,-y0*2);k.drawImage(img,left,top,w,h);
    BOXES.set(c,paintedBox(c));
    if(by.size>6)by.clear();by.set(key,q={c,x0,y0,w:c.width/2,h:c.height/2});
  }
  g.drawImage(q.c,p.x+q.x0,p.y+q.y0,q.w,q.h);
}
function looseShadows(s){
  const hw=W/2/Z+90,hh=H/2/Z+90,seen=p=>Math.abs(p.x-cam.x)<hw&&Math.abs(p.y-cam.y)<hh;
  g.globalAlpha=s.a;
  for(const o of props){
    if(!o||!['cactus','rock','bush','pine'].includes(o.k))continue;const p=iso(o.x,o.y);if(!seen(p))continue;
    const v=o.tree?hash(o.x|0,o.y|0)*3|0:propV(o),k=Math.round(o.s*5)/5;
    const kind=o.tree||o.k;castShadow(outlineOf(sprite(kind+v,()=>paintPlant(kind,v))),p,s,96*k,120*k,-48*k,-100*k);
  }
  for(const e of EXTRAS){
    if(e.k==='bones'||e.k==='reeds')continue;const p=iso(e.x,e.y);if(!seen(p))continue;
    castShadow(outlineOf(sprite(e.k+e.v,()=>paintExtra(e.k,e.v))),p,s,96,120,-48,-100);
  }
  const body=(e,name)=>{if(!name)return;const p=iso(e.x,e.y);if(seen(p))castShadow(figure(name),p,s,96,96,-48,-84)};
  if(!aboard)body(P,P.riding?'rider':'man');
  if(!P.riding&&!P.nohorse)body(horse,'horse');
  for(const e of folk)body(e,e.kind&&e.kind in SHAPE_OF?SHAPE_OF[e.kind]:'man');
  for(const e of foes)body(e,'man');
  for(const list of[deer,beasts,HERDS])for(const e of list){const k=e.kind||'deer';body(e,k in SHAPE_OF?SHAPE_OF[k]:'small')}
  g.globalAlpha=1;
}
const _groundDepth=drawGround;drawGround=function(){
  _groundDepth();
  if(!DEPTH.on||g!==main_)return;
  const s=sun();g.save();buildingShadows(s);looseShadows(s);g.restore();
};

/* ----- rolling land: broad light and shade baked into each piece of ground once ----- */
const _bakeDepth=bakeGround;bakeGround=function(tx,ty){
  const c=_bakeDepth(tx,ty),k=c.getContext('2d'),x0=tx*gSize,y0=ty*gSize,CELL_W=230,CELL_H=150,R_=170;
  k.save();k.setTransform(gScale,0,0,gScale,-x0*gScale,-y0*gScale);
  for(let y=Math.floor((y0-R_)/CELL_H);y<=(y0+gSize+R_)/CELL_H;y++)for(let x=Math.floor((x0-R_)/CELL_W);x<=(x0+gSize+R_)/CELL_W;x++){
    if(hash(x,y,201)<.3)continue;
    const cx=(x+hash(x,y,202))*CELL_W,cy=(y+hash(x,y,203))*CELL_H,r=80+hash(x,y,204)*80;
    for(const[ox,oy,col,a]of[[-r*.22,-r*.12,'255,210,140',.11],[r*.26,r*.16,'46,20,30',.12]]){
      k.save();k.translate(cx+ox,cy+oy);k.scale(1,.55);
      const q=k.createRadialGradient(0,0,0,0,0,r*.85);q.addColorStop(0,`rgba(${col},${a})`);q.addColorStop(1,`rgba(${col},0)`);
      k.fillStyle=q;k.fillRect(-r,-r,r*2,r*2);k.restore();
    }
  }
  k.restore();return c;
};
dropTiles();

/* ----- the air itself: warm light from the sun's side, haze far off, darker edges.
   A layer of its own over the picture, so the browser blends it without redrawing anything. ----- */
document.head.insertAdjacentHTML('beforeend',`<style>
#air{position:fixed;inset:0;pointer-events:none;transition:opacity 1.2s;
background:
 radial-gradient(130% 110% at 0% 0%,rgba(255,206,130,.10),rgba(255,206,130,0) 50%),
 radial-gradient(115% 105% at 50% 46%,rgba(20,8,6,0) 62%,rgba(20,8,6,.14) 84%,rgba(16,6,8,.34))}
#gold{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity 2s;
background:linear-gradient(135deg,rgba(255,150,50,.17),rgba(255,176,80,.07) 34%,rgba(255,190,110,0) 52%,rgba(48,30,90,0) 62%,rgba(48,30,90,.13))}
</style>`);
const air_=document.createElement('div');air_.id='air';cv.after(air_);
/* late and early in the day the light turns gold on the sun's side and cool away from it */
const gold_=document.createElement('div');gold_.id='gold';cv.after(gold_);
let airNow='',goldNow='';
const _renderDepth=render;render=function(){
  _renderDepth();
  const dark=clamp(Math.max((time-17.5)/3,(7-time)/2),0,1),v=DEPTH.on?String(Math.round((1-.6*dark)*20)/20):'0';
  if(v!==airNow)air_.style.opacity=airNow=v;
  const low=clamp((Math.abs(time-12.5)-1.5)/4,0,1),gv=DEPTH.on&&weather.k==='clear'?String(Math.round((.35+.65*low)*(1-dark)*20)/20):'0';
  if(gv!==goldNow)gold_.style.opacity=goldNow=gv;
};
PARTS.push(['No depth shading',()=>{DEPTH.on=false;air_.style.display=gold_.style.display='none';return()=>{DEPTH.on=true;air_.style.display=gold_.style.display=''}}]);
