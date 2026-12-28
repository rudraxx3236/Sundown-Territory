'use strict';
/* Sundown Territory: real horse gaits. Walk, trot, canter, gallop, rearing and idle habits. */
/* footfall offsets are listed hind-left, hind-right, fore-left, fore-right */
const GAITS={
  walk:{hz:1.15,duty:.66,off:[0,.5,.75,.25],stride:11,lift:5,bob:.8,beat:2,pitch:0,neck:[11,18],nod:2,lean:0,tail:0},
  trot:{hz:1.6,duty:.46,off:[0,.5,.5,0],stride:16,lift:10,bob:3.6,beat:2,pitch:0,neck:[10,20],nod:.6,lean:.05,tail:.3},
  canter:{hz:1.75,duty:.4,off:[0,.67,.67,.34],stride:20,lift:11,bob:3,beat:1,pitch:4,neck:[13,17],nod:2.5,lean:.13,tail:.6},
  gallop:{hz:2.25,duty:.3,off:[0,.86,.5,.36],stride:27,lift:13,bob:4.2,beat:1,pitch:5.5,neck:[18,11],nod:3,lean:.3,tail:1}
};
function pace(e){
  if(e._gt===undefined){e._gt=now;e._gx=e.x;e._gy=e.y;e._spd=0;e._cy=Math.random();e._gn='walk'}
  const dt=now-e._gt;
  if(dt>.008){
    const v=Math.hypot(e.x-e._gx,e.y-e._gy)/dt;e._gt=now;e._gx=e.x;e._gy=e.y;
    if(v<30)e._spd+=(v-e._spd)*Math.min(1,dt*7);
    const s=e._spd;e._gn=s<4?'walk':s<6.6?'trot':s<8.2?'canter':'gallop';
    const q=GAITS[e._gn],was=e._cy;e._cy=(e._cy+dt*q.hz*(e._gn==='walk'?clamp(s/2.5,.5,1.4):1))%1;
    /* each galloping stride kicks up its own dust */
    if(e===horse&&e._gn==='gallop'&&e._cy<was)for(let i=0;i<5;i++)parts.push({x:e.x-Math.cos(e.face)*.7+R(-.2,.2),y:e.y-Math.sin(e.face)*.7+R(-.2,.2),z:1,vx:R(-.8,.8),vy:R(-.8,.8),vz:R(4,16),t:.7,max:.7,r:5,c:'200,160,110'});
  }
  return{q:GAITS[e._gn],t:e._cy,m:clamp(e._spd/1.2,0,1)};
}
function horseFigure(e,p,col,face,o){
  const{q,t,m}=pace(e),k=rig(e,p.x,p.y,face),at=k.at,hurt=e.hurt>0;
  const c=hurt?'#ffffff':col,dk=hurt?'#ddd':shade(col,-.32),mane=o.mane||'#1e120a',L=15,W2=6,LEG=21,BODY=19;
  const rearing=e._rearT?clamp((now-e._rearT)/.9,0,1):1,up=rearing<1?Math.sin(rearing*Math.PI):0;
  const idle=1-m,breath=Math.sin(now*1.8+(e._p||0))*.5*idle;
  const bob=Math.sin(t*Math.PI*2*q.beat)*q.bob*m+breath,pitch=Math.sin(t*Math.PI*2+1.2)*q.pitch*m+up*15;
  const Hr=LEG+bob-pitch*.45-up*3,Hf=LEG+bob+pitch;
  const paw=!o.rider&&idle>.9&&Math.sin(now*.6+(e._p||0)*3)>.93?Math.max(0,Math.sin(now*9)):0;
  shadow(p.x,p.y,L+BODY*.55,BODY*.42*(1-.12*m*(q===GAITS.gallop?1:0)));
  [[-L,-W2],[-L,W2],[L,-W2],[L,W2]].forEach(([f,r],i)=>{
    const u=(t+q.off[i])%1,fore=f>0;let x,lift;
    if(u<q.duty){x=q.stride*(.5-u/q.duty);lift=0}
    else{const v=(u-q.duty)/(1-q.duty);x=q.stride*(-.5+v*v*(3-2*v));lift=Math.sin(v*Math.PI)*q.lift}
    x*=m;lift*=m;
    if(i===3&&paw){lift=paw*9;x=paw*6}
    const top=fore?Hf:Hr;
    let kf=f+x*.5+(fore?2.5:-3)+(fore?lift*.55:-lift*.15),kh=top*.5+lift*.55,hf=f+x-(fore?lift*.35:-lift*.1),hh=2+lift;
    if(up&&fore){const kick=Math.sin(now*16+i*3);kf=f+9*up;kh=top-9-up*2+kick*2;hf=f+6*up+kick*4;hh=2+up*(top-14)+kick*3}
    const a=at(f,r,top),mid=at(kf,r,kh),z=at(hf,r,hh),hoof=at(hf+2.5,r,hh-1),cc=r<0?dk:c;
    const sock=(i+((e._p||0)*10|0))%5<2;
    k.add((a.d+z.d)/2-4,()=>{ /* heavy at the shoulder and thigh, fine below the knee */
      taper(mid.x,mid.y,2,z.x,z.y,1.35,cc);taper(a.x,a.y,fore?4.6:6,mid.x,mid.y,2.1,cc);ell(mid.x,mid.y,2.3,2.3,cc);
      line(a.x-1,a.y+2,mid.x-.8,mid.y-1,shade(cc,.2),1);line(mid.x+.3,mid.y+2,z.x+.3,z.y-1,shade(cc,-.3),.8);
      if(sock)line(z.x,z.y,(z.x*2+mid.x)/3,(z.y*2+mid.y)/3,'#efe6d0',3.2);ell(z.x,z.y,1.9,1.6,sock?'#efe6d0':cc);taper(z.x,z.y+.6,1.5,hoof.x,hoof.y,2.6,'#241810')});
  });
  const cr=Hr+BODY*.28,cf=Hf+BODY*.28,cy=(cr+cf)/2;
  const rear=at(-L*.8,0,cr),mid=at(0,0,cy),chest=at(L*.8,0,cf+1);
  k.add(mid.d+.2,()=>{const w=BODY,w2=BODY*.96;
    /* round haunch, a narrower barrel behind the ribs, deep chest; filled twice so no seam shows */
    for(const edge of[true,false]){taper(rear.x,rear.y,w*.56,mid.x,mid.y+.6,w*.45,c,edge);taper(mid.x,mid.y+.6,w*.45,chest.x,chest.y,w2*.53,c,edge)}
    ell(mid.x,mid.y+w*.22,w*.45,w*.16,hurt?'#eee':shade(col,-.18));
    if(!hurt){hide('horse',col,rear,mid,chest,{body:BODY});
      const lt=shade(col,.2),sh=shade(col,-.3);
      for(const[a,s]of[[rear,1],[chest,-1]]){ell(a.x-1.5,a.y-w*.17,w*.24,w*.17,lt+'77');g.strokeStyle=sh;g.lineWidth=1.1;g.beginPath();g.arc(a.x+s*1.5,a.y+1,w*.33,s>0?-.9:2,s>0?1.3:4.2);g.stroke()}
      /* seen head-on, the chest divides into two muscles; seen from behind, the quarters do */
      if(Math.abs(k.front)>.6){const a=k.front>0?chest:rear;line(a.x,a.y-1,a.x,a.y+w*.42,sh,1.4);for(const s of[-1,1]){g.strokeStyle=lt;g.lineWidth=1;g.beginPath();g.arc(a.x+s*4,a.y+1,3.6,3.4,5.4);g.stroke()}}}});
  if(o.saddle){const S=BODY*.52,pts=r=>[at(-7,r,cy-2),at(7,r,cy-2),at(-7,r*.5,cy+S),at(7,r*.5,cy+S)];
    k.add(mid.d+1,()=>{shape(hull([...pts(-S),...pts(S)]),'#a8321e');shape(hull([at(-6,-4,cy+S+1),at(5,-4,cy+S+1),at(6,4,cy+S+3),at(-6,4,cy+S+1),at(8,0,cy+S+5),at(-8,0,cy+S+4)]),'#5a2e16');
      const near=at(0,1,cy).d>mid.d?1:-1,side=r=>at(r,near*(S+1),cy-1);
      const t0=side(-7),t1=side(7);line(t0.x,t0.y,t1.x,t1.y,'#e8c060',1.3);for(let i=0;i<6;i++){const f=side(-6+i*2.4);line(f.x,f.y,f.x,f.y+3,'#e8c060',.8)}
      const s0=side(2),s1=at(3,near*(S+2),cy-12);line(s0.x,s0.y,s1.x,s1.y,'#3a2010',1.6);g.strokeStyle='#c8a050';g.lineWidth=1.6;g.beginPath();g.arc(s1.x,s1.y+3,3,0,7);g.stroke();
      const bag=side(-11);blob(bag.x,bag.y+5,5.4,6,'#7a4a22');line(bag.x-4,bag.y+3,bag.x+4,bag.y+3,'#3a2010',1.2);ell(bag.x,bag.y+5,1.1,1.1,'#e8c060');
      const roll=at(-10,0,cr+S+1);blob(roll.x,roll.y,6.5,4,'#8a8a5a');line(roll.x-2,roll.y-4,roll.x-2,roll.y+4,'#3a2010',1.2)})}
  /* neck and head stretch out flat at a gallop */
  const graze=o.graze||0,nod=Math.sin(t*Math.PI*2*q.beat+.6)*q.nod*m,shake=idle>.9&&!graze&&Math.sin(now*.37+(e._p||0))>.95?Math.sin(now*22)*3:0;
  const nx=(q.neck[0]-11)*m+11,ny=(q.neck[1]-19)*m+19;
  const headF=L+nx+graze*3-up*5,headH=cf+ny*(1-graze*1.6)+nod+up*5;
  const nb=at(L*.85,0,cf+BODY*.18),ne=at(headF,shake,headH),tip=at(headF+13-up*3,shake*1.5,headH-4.5-graze*6-(q===GAITS.gallop?-2*m:0));
  k.add((nb.d+ne.d)/2+.3,()=>{taper(nb.x,nb.y+1,6.8,ne.x,ne.y,3.7,c);if(!hurt)line(nb.x+1,nb.y+5,ne.x+1,ne.y+3,shade(col,-.24),1.2)});
  k.add((ne.d+tip.d)/2+.6,()=>{taper(ne.x,ne.y,4.9,tip.x,tip.y,2.7,c);ell(ne.x+(tip.x-ne.x)*.18,ne.y+(tip.y-ne.y)*.18+1.4,3.4,3.2,c);ell(tip.x,tip.y,2.4,2.3,dk);ell(tip.x+1,tip.y-.5,.9,.9,INK);
    if(!hurt){line(ne.x,ne.y-2.6,tip.x,tip.y-1.6,shade(col,.22),1.2);line(ne.x+.5,ne.y+3,(ne.x+tip.x*2)/3,(ne.y+tip.y*2)/3+2.6,shade(col,-.3),1.1);
      ell(tip.x-1.2,tip.y+.4,.7,.9,'#1c0c04');line(tip.x-2,tip.y+2,tip.x+1,tip.y+1.6,'#1c0c0477',.8);
      for(let i=-1;i<=1;i++)line(ne.x+i*1.4,ne.y-4.4,ne.x+i*2+(tip.x-ne.x)*.22,ne.y-1+(tip.y-ne.y)*.22,mane,1.2)}
    if((e._p||0)%3<2)line((ne.x*3+tip.x)/4,(ne.y*3+tip.y)/4-2.5,(ne.x+tip.x*3)/4,(ne.y+tip.y*3)/4-1.5,'#efe6d0',2.2);
    if(o.saddle){const nx0=(ne.x+tip.x*2)/3,ny0=(ne.y+tip.y*2)/3;line(nx0,ny0-4,nx0,ny0+4,'#3a2010',1.5);line(ne.x,ne.y,nx0,ny0,'#3a2010',1.3);
      const rein=at(8,0,cy+10);g.strokeStyle='#3a2010';g.lineWidth=1.1;g.beginPath();g.moveTo(nx0,ny0+3);g.quadraticCurveTo((nx0+rein.x)/2,Math.max(ny0,rein.y)+9,rein.x,rein.y);g.stroke()}});
  for(const r of[-1,1]){
    const eye=at(headF+3,r*3.8+shake,headH+1);if(eye.d>ne.d-1)k.add(eye.d+1.5,()=>ell(eye.x,eye.y,1.5,1.5,INK));
    const pin=q===GAITS.gallop?m:0,base=at(headF-1,r*3+shake,headH+3),tipE=at(headF-2-pin*6,r*4.5+shake,headH+8-pin*3);k.bone(base,tipE,c,3.4,.9);
    if(!hurt)k.add((base.d+tipE.d)/2+1.2,()=>line((base.x*2+tipE.x)/3,(base.y*2+tipE.y)/3,(base.x+tipE.x*4)/5,(base.y+tipE.y*4)/5,'#b87a5c',1));
  }
  /* mane and tail stream with speed */
  for(let i=0;i<8;i++){const u=i/7,fx=L*.85+(headF-L*.85)*u,h=cf+BODY*.4+(headH+2.7-cf-BODY*.4)*u,wave=Math.sin(now*14-i*.9)*2.2*q.tail*m;
    k.bone(at(fx,0,h),at(fx-5-q.tail*m*7,wave,h-3+q.tail*m*4),mane,2.8,1.1);
    if(i%2){const a=at(fx-.8,0,h),b=at(fx-4-q.tail*m*6,wave*.8,h-1.6+q.tail*m*3);k.add((a.d+b.d)/2+1,()=>line(a.x,a.y,b.x,b.y,shade(mane,.34),.8))}}
  const fast=q.tail*m,sw=Math.sin(now*(m>.3?11:2.3)+(e._p||0))*(3+fast*2),swish=idle>.9&&Math.sin(now*.8+(e._p||0))>.7?Math.sin(now*7)*7:0;
  const t0=at(-L-2,0,cr+BODY*.2),t1=at(-L-10-fast*11,sw*.5+swish,cr-2+fast*8),t2=at(-L-11-fast*22,sw+swish*1.6,cr-16+fast*18);
  k.bone(t0,t1,mane,6);k.bone(t1,t2,mane,5);
  k.add((t1.d+t2.d)/2+1,()=>{const hi=shade(mane,.34);for(const d of[-1.6,1.4]){line(t0.x+d*.5,t0.y,t1.x+d,t1.y,hi,.8);line(t1.x+d,t1.y,t2.x+d*1.3,t2.y+2,hi,.8)}});
  if(o.rider){
    /* the rider posts at the trot, leans into the gallop and hangs back when she rears */
    const post=q===GAITS.trot?Math.max(0,Math.sin(t*Math.PI*4))*3*m:0,crouch=q===GAITS.gallop?-2*m:0;
    const seat=at(0,0,cy),fwd=at(10,0,cy),dir=clamp((fwd.x-seat.x)/8,-1,1),lean=(q.lean*m-up*.35)*dir;
    k.add(mid.d+2.2,()=>{g.save();g.translate(seat.x,seat.y);g.transform(1,0,-lean,1,0,0);g.translate(-seat.x,-seat.y);o.rider(cy-LEG-BODY*.28+post+crouch);g.restore()});
  }
  k.draw();
}
const _beastH=beast;beast=function(e,kind,p,col,face,o={}){
  if(kind!=='horse')return _beastH(e,kind,p,col,face,o);
  horseFigure(e,p,col,face,o);
};
const _rearH=rear;rear=function(){const f=P.face;_rearH();if(P.face!==f)horse._rearT=now};

/* inked look for people and horses: flat colour and dark outlines */
const _manInk=drawMan;drawMan=function(e,x,y,coat,hat,seated){FLAT++;try{_manInk(e,x,y,coat,hat,seated)}finally{FLAT--}};
const _beastInk=beast;beast=function(e,kind,p,col,face,o={}){if(kind!=='horse')return _beastInk(e,kind,p,col,face,o);FLAT++;try{_beastInk(e,kind,p,col,face,o)}finally{FLAT--}};
