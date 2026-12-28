'use strict';
/* Sundown Territory: art pass. Repaints terrain, structures, creatures and scenery. */
const INK='#4b3122';
const hash=(x,y,k=0)=>{let h=(x*374761393+y*668265263+k*1442695041)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296};
function shade(hex,f){const n=parseInt(hex.slice(1),16),c=v=>clamp(Math.round(f<0?v*(1+f):v+(255-v)*f),0,255);return'#'+((1<<24)|(c(n>>16)<<16)|(c(n>>8&255)<<8)|c(n&255)).toString(16).slice(1)}
/* painted look: every shape is outlined in a deeper shade of its own colour, not one flat ink */
const RIMS=new Map();
let FLAT=0;                       // people and horses are drawn flat, with dark ink edges
function rim(f){if(FLAT)return INK;let r=RIMS.get(f);if(r===undefined){r=typeof f==='string'&&f.length===7&&f[0]==='#'?shade(f,-.56):INK;if(RIMS.size<4000)RIMS.set(f,r)}return r}
const solid7=f=>typeof f==='string'&&f.length===7&&f[0]==='#';
/* a rounded silhouette through the given corners, lit from the upper left */
function soft(pts,fill,lw=1.1){
  const n=pts.length/2,X=i=>pts[(i%n)*2],Y=i=>pts[(i%n)*2+1];let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(let i=0;i<n;i++){x0=Math.min(x0,X(i));x1=Math.max(x1,X(i));y0=Math.min(y0,Y(i));y1=Math.max(y1,Y(i))}
  g.beginPath();g.moveTo((X(0)+X(1))/2,(Y(0)+Y(1))/2);
  for(let i=1;i<=n;i++){const cx=X(i),cy=Y(i),mx=(cx+X(i+1))/2,my=(cy+Y(i+1))/2,k=.62;
    g.bezierCurveTo((X(i-1)+cx)/2*(1-k)+cx*k,(Y(i-1)+cy)/2*(1-k)+cy*k,mx*(1-k)+cx*k,my*(1-k)+cy*k,mx,my)}
  g.closePath();
  if(solid7(fill)){const q=g.createLinearGradient(x0,y0,x1,y0+(y1-y0)*.7);q.addColorStop(0,shade(fill,.2));q.addColorStop(.45,fill);q.addColorStop(1,shade(fill,-.34));g.fillStyle=q}else g.fillStyle=fill;
  g.fill();g.strokeStyle=rim(fill);g.lineWidth=lw;g.lineJoin='round';g.stroke();
}
function shape(pts,fill,edge=INK,lw=1){if(edge===INK)edge=rim(fill);poly(pts,fill);if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.lineJoin='round';g.stroke()}}
function blob(x,y,rx,ry,fill,edge=INK){if(edge===INK)edge=rim(fill);ell(x,y,rx,ry,fill);if(edge){g.strokeStyle=edge;g.lineWidth=1;g.stroke()}
  if(!FLAT&&rx>=3.6&&solid7(fill))ell(x-rx*.26,y-ry*.3,rx*.46,ry*.36,'#fff2d024')}
/* a rounded shape that is thick at one end and fine at the other: muscle, shank, neck */
function taper(x1,y1,r1,x2,y2,r2,fill,edge=true){
  const a=Math.atan2(y2-y1,x2-x1);g.beginPath();g.arc(x1,y1,r1,a+1.5708,a+4.7124);g.arc(x2,y2,r2,a-1.5708,a+1.5708);g.closePath();
  if(edge){g.strokeStyle=rim(fill);g.lineWidth=1.5;g.lineJoin='round';g.stroke()}g.fillStyle=fill;g.fill();
}
function limb(x1,y1,x2,y2,c,w){line(x1,y1,x2,y2,rim(c),w+1.3);line(x1,y1,x2,y2,c,w);
  if(!FLAT&&w>=3.2){const o=w*.2;line(x1+o,y1+o*.6,x2+o,y2+o*.6,'#2a0a0030',w*.46);line(x1-o,y1-o*.5,x2-o,y2-o*.5,'#fff0cc30',w*.26)}}
function shadow(x,y,rx,ry){const s=clamp((time-12)/6,-1,1);ell(x+s*rx*.7,y+1,rx*(1+Math.abs(s)*.6),ry,'#1c0c0438')}

/* ----- terrain, cached in chunks ----- */
const CH=8,chunks=new Map(),BASE=['#b6885a','#b6885a','#80834a','#9e744f','#466f7b','#735033','#dde2e7','#56633f','#a65b3e','#74502f'];
const tileAt=(x,y)=>tile[clamp(y,0,N-1)*N+clamp(x,0,N-1)];
function makeChunk(cx,cy){
  const c=document.createElement('canvas'),S=Math.min((window.DPR||1)*Z,2),w=CH*TW+96,h=CH*TH+64;c.width=w*S;c.height=h*S;
  const main=g,o=iso(cx*CH,cy*CH),ox=o.x-CH*TW/2-48,oy=o.y-32;
  const k=c.getContext('2d');k.setTransform(S,0,0,S,-ox*S,-oy*S);
  paintTiles(k,cx,cy);return{c,x:ox,y:oy,w,h};
}
function paintTiles(k,cx,cy){
  const E=(x,y,rx,ry,f)=>{k.beginPath();k.ellipse(x,y,rx,ry,0,0,7);k.fillStyle=f;k.fill()};
  const L=(x1,y1,x2,y2,c,w)=>{k.strokeStyle=c;k.lineWidth=w;k.lineCap='round';k.beginPath();k.moveTo(x1,y1);k.lineTo(x2,y2);k.stroke()};
  const tiles=[];for(let y=cy*CH;y<Math.min(N,(cy+1)*CH);y++)for(let x=cx*CH;x<Math.min(N,(cx+1)*CH);x++)tiles.push([x,y,tileAt(x,y),iso(x,y)]);
  for(const[x,y,t,p]of tiles){k.beginPath();k.moveTo(p.x,p.y-1);k.lineTo(p.x+34,p.y+16);k.lineTo(p.x,p.y+33);k.lineTo(p.x-34,p.y+16);k.fillStyle=shade(BASE[t],(hash(x,y)-.5)*.022);k.fill()}
  /* soft, ragged borders */
  for(const[x,y,t,p]of tiles){
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
      const n=tileAt(x+dx,y+dy);if(n===t||n===5||t===5)continue;
      for(let i=0;i<6;i++){const u=(i+hash(x,y,i))/6,ex=dx?(dx>0?.94:.06):u,ey=dy?(dy>0?.94:.06):u,q=iso(x+ex,y+ey);
        if(t===4)E(q.x,q.y,7,3.5,'#d8b27acc');else if(n!==4&&n>t)E(q.x,q.y,6+hash(x,y,i+9)*7,3+hash(x,y,i+20)*3,BASE[n])}
    }
  }
  for(const[x,y,t,p]of tiles){
    const at=(i)=>iso(x+.1+hash(x,y,i)*.8,y+.1+hash(x,y,i+50)*.8);
    if(t===4){const q=at(1);E(q.x,q.y,14,5,'#2f657455');continue}
    if(t===5){for(let i=0;i<6;i++){const a=iso(x+i/6,y),b=iso(x+i/6,y+1);L(a.x,a.y,b.x,b.y,i%2?'#4a2f1a':'#9a7048',i%2?1.5:3)}continue}
        if(t===3){const ew=tileAt(x-2,y)===3&&tileAt(x+2,y)===3;
      for(const o of[.3,.7]){const pt=u=>{const w=o+Math.sin((ew?x+u:y+u)*1.7+o*9)*.035;return ew?iso(x+u,y+w):iso(x+w,y+u)};
        for(const[dy,c,lw]of[[0,'#5a361f2c',6],[.3,'#4a2a1650',2.4],[2.6,'#f2cc9438',1.3]]){const a=pt(0),m=pt(.5),b=pt(1.02);k.strokeStyle=c;k.lineWidth=lw;k.lineCap='round';k.beginPath();k.moveTo(a.x,a.y+dy);k.quadraticCurveTo(m.x,m.y+dy,b.x,b.y+dy);k.stroke()}}}
    if(t===3){if((x+y)%2===0||hash(x,y,3)<.4)for(const o of[]){const ew=tileAt(x-2,y)===3&&tileAt(x+2,y)===3,a=ew?iso(x,y+o):iso(x+o,y),b=ew?iso(x+1,y+o):iso(x+o,y+1);L(a.x,a.y,b.x,b.y,'#7c513366',2.5)}continue}
    const r=hash(x,y,99);
    if(t===9){for(const o of[.2,.5,.8]){const a=iso(x,y+o),b=iso(x+1,y+o);L(a.x,a.y,b.x,b.y,'#5a3820',4);for(let i=0;i<4;i++){const q=iso(x+.12+i*.25,y+o);for(const d of[-3,0,3])L(q.x,q.y,q.x+d,q.y-6-(d?0:2),(x>>2)%2?'#d8b040':'#5c8a38',1.6)}}continue}
    if(t===6){for(let i=0;i<8;i++){const q=at(i+40);E(q.x,q.y,2+hash(x,y,i)*3,1.2,i%2?'#ffffffcc':'#b4c2d288')}if(r<.12){const q=at(20);for(const d of[-4,0,4])L(q.x,q.y,q.x+d,q.y-7,'#8a7a5a',1)}else if(r>.95){const q=at(21);for(let i=0;i<4;i++)E(q.x+i*7,q.y+i*3.5+(i%2)*4,2.2,1.4,'#8fa0b4aa')}continue}
    if(t===7){if(r<.2){const q=at(22);E(q.x,q.y,13,6,'#33473acc');E(q.x-3,q.y-1,5,2,'#6e8a6e66');if(r<.08){E(q.x+4,q.y+1,4,2,'#7ea04a');E(q.x+4,q.y,1.3,1.3,'#e8b0c8')}}for(let i=0;i<4;i++){const q=at(i+25);for(const d of[-2,0,2])L(q.x,q.y,q.x+d,q.y-5-hash(x,y,i)*6,d?'#47562c':'#8b9a52',1.2)}continue}
    if(t===2)for(let i=0;i<6;i++){const q=at(i+11);for(const d of[-3,0,3])L(q.x,q.y,q.x+d,q.y-5-hash(x,y,i)*4,d?'#6f7236':'#b3ac5c',1.2)}
    else if(r<.05){const q=at(20);for(const d of[-5,-2,1,4])L(q.x,q.y,q.x+d,q.y-8+Math.abs(d),'#b08d46',1.3)}
    if(t===2&&r<.3){const q=at(30),col=['#f2e2a0','#d85a3c','#b98ad0','#f4f0e0'][x%4];for(let i=0;i<5;i++){const fx=q.x+hash(x,y,i+80)*20-10,fy=q.y+hash(x,y,i+90)*10-5;L(fx,fy,fx,fy-4,'#5c6a30',1);E(fx,fy-5,2,1.7,col)}}
    else if(r>.998){const q=at(31);E(q.x,q.y,5,3.5,'#eadfc4');E(q.x-1.5,q.y,1.2,1.2,INK);E(q.x+2,q.y,1.2,1.2,INK);L(q.x-4,q.y-2,q.x-9,q.y-6,'#eadfc4',2);L(q.x+4,q.y-2,q.x+9,q.y-6,'#eadfc4',2)}
    else if(r>.982){const q=at(32);for(let i=0;i<5;i++){const a=hash(x,y,i+110)*20-10,b=hash(x,y,i+120)*8-4;E(q.x+a,q.y+b+1,4,2,'#3d201055');E(q.x+a,q.y+b,3.5,2.3,'#a27c62');E(q.x+a-1,q.y+b-1,1.6,1,'#cfae92')}}
    else if(r>.93){const q=at(33);L(q.x-10,q.y,q.x-3,q.y+3,'#6b4428',1.2);L(q.x-3,q.y+3,q.x+2,q.y,'#6b4428',1.2);L(q.x+2,q.y,q.x+12,q.y+2,'#6b4428',1.2);L(q.x+2,q.y,q.x+5,q.y-5,'#6b4428',1)}
  }
}
window.paintGround=function(){
  const hw=W/Z/2+40,hh=H/Z/2+40;
  for(let cy=0;cy<N/CH;cy++)for(let cx=0;cx<N/CH;cx++){
    const o=iso(cx*CH+CH/2,cy*CH+CH/2);if(Math.abs(o.x-cam.x)>hw+CH*TW/2||Math.abs(o.y-cam.y)>hh+CH*TH/2)continue;
    const key=cx+cy*99;let ch=chunks.get(key);
    if(!ch){ch=makeChunk(cx,cy);chunks.set(key,ch);if(chunks.size>40)chunks.delete(chunks.keys().next().value)}
    else{chunks.delete(key);chunks.set(key,ch)}
    g.drawImage(ch.c,ch.x,ch.y,ch.w,ch.h);
  }
  waterShimmer();
};
function waterShimmer(){
  const R=[];
  const c=[unproject(0,0),unproject(W,0),unproject(0,H),unproject(W,H)];
  for(let y=Math.max(0,Math.floor(Math.min(...c.map(p=>p.y))));y<Math.min(N,Math.max(...c.map(p=>p.y))+1);y++){
    for(let x=Math.max(0,Math.floor(Math.min(...c.map(p=>p.x))));x<Math.min(N,Math.max(...c.map(p=>p.x))+1);x++){if(tile[y*N+x]!==4||hash(x,y,5)>.75)continue;const h=hash(x,y),p=iso(x+.5,y+.5),s=Math.sin(now*1.8+h*9);
      R.push(p.x-12+s*5,p.y+h*10-5);
      if(h>.8)ell(p.x+10,p.y-3+s,2.5,1.2,`rgba(255,240,200,${.35+.35*s})`)}
  }
  /* all the ripples in one stroke */
  g.strokeStyle='#d6f0ee66';g.lineWidth=1.6;g.beginPath();for(let i=0;i<R.length;i+=2){g.moveTo(R[i],R[i+1]);g.lineTo(R[i]+12,R[i+1])}g.stroke();
};

/* ----- plants and rocks, pre-rendered ----- */
const sprites=new Map();
function sprite(key,paint){
  let c=sprites.get(key);
  if(!c){c=document.createElement('canvas');c.width=192;c.height=240;const main=g;g=c.getContext('2d');g.setTransform(2,0,0,2,96,200);try{paint()}finally{g=main}sprites.set(key,c)}
  return c;
}
function paintPlant(k,v){
  const r=i=>hash(v,i,7);
  if(k==='cactus'){
    const arm=(d,y,up)=>{limb(0,y,d*13,y-2,'#4d7442',8);limb(d*13,y-2,d*13,y-up,'#4d7442',8);line(d*14,y-4,d*14,y-up,'#7ea562',2)};
    arm(-1,-17-r(1)*8,13+r(2)*9);if(v!==1)arm(1,-25-r(3)*8,11+r(4)*9);
    const h=40+r(5)*16;limb(0,-2,0,-h,'#557d46',13);for(const d of[-3.5,0,3.5])line(d,-4,d,-h+1,d>0?'#86ad68':'#3c5c34',1.2);
    for(let y=-8;y>-h;y-=6){line(-7,y,-9,y-2,'#e8dcae',1);line(7,y-3,9,y-5,'#e8dcae',1)}
    if(v!==2){blob(0,-h-6,4,3,'#e0567a');blob(0,-h-7,1.5,1.5,'#ffd25a',null)}
  }else if(k==='rock'){
    shape([-22,0,-19,-13,-11,-23,1,-28,13,-21,22,-6,17,4,2,8,-13,5],'#94705a');shape([-19,-13,-11,-23,1,-28,13,-21,3,-14,-7,-16],'#bd9878',null);
    shape([3,-14,13,-21,22,-6,17,4,2,8],'#6f5042',null);line(-7,-16,-10,-3,'#5a3c30',1);line(-10,-3,-4,3,'#5a3c30',1);line(3,-14,8,-4,'#4a3028',1);
    for(let i=0;i<9;i++)ell(r(i)*28-16,-r(i+9)*18-2,1.4,1,i%2?'#d8bc9c':'#5a3c30');
    shape([14,5,19,-3,26,1,22,7],'#a07c62');ell(-8,-20,5,2,'#8a8a44');
  }else if(k==='bush'){
    for(let i=0;i<9;i++)line(0,0,(r(i)-.5)*34,-6-r(i+5)*18,'#5c4a26',1.3);
    for(let i=0;i<46;i++){const a=r(i)*7,d=Math.sqrt(r(i+40));blob(Math.cos(a)*d*16,-11+Math.sin(a)*d*10,3.6,2.8,['#6c6a34','#868248','#a09a5a'][Math.min(2,i/16|0)],null)}
    if(v===2)for(let i=0;i<8;i++)ell(r(i+60)*24-12,-r(i+70)*14-6,1.6,1.6,'#c0432c');
  }else{
    limb(0,0,0,-24,'#59361f',7);line(-1,-2,-1,-20,'#80512e',2);
    for(let i=0;i<6;i++){const y=-10-i*11,w=26-i*3.3,c=['#24402b','#2b4a30','#325336','#3a5d3b','#446843','#4f7449'][i];
      shape([-w,y,-w*.6,y-2,-w*.7,y+3,-w*.25,y-1,0,y+5,w*.3,y-1,w*.7,y+3,w*.6,y-2,w,y,0,y-22],c,'#14261a');
      line(-w*.55,y-4,-3,y-17,'#6f9a5c77',1.5)}
  }
}
drawProp=function(o){
  const p=iso(o.x,o.y),s=o.s,v=hash(o.x|0,o.y|0)*3|0;
  if(['cactus','rock','bush','pine'].includes(o.k)){
    shadow(p.x,p.y,(o.k==='pine'?19:15)*s,6*s);
    const near=o.k==='pine'&&o.x+o.y>P.x+P.y&&Math.abs(p.x-iso(P.x,P.y).x)<24&&p.y-iso(P.x,P.y).y<80;
    if(near)g.globalAlpha=.45;
    const sway=o.k==='rock'?0:(Math.sin(now*1.7+o.x*.7+o.y*.4)+Math.sin(now*3.1+o.x))*(o.k==='cactus'?.004:.018)*(weather.k==='clear'?1:2.4);
    g.save();g.translate(p.x,p.y);g.transform(1,0,sway,1,0,0);g.drawImage(sprite(o.k+v,()=>paintPlant(o.k,v)),-48*s,-100*s,96*s,120*s);g.restore();g.globalAlpha=1;return;
  }
  g.save();g.translate(p.x,p.y);
  if(o.k==='tent'){
    shadow(0,2,30,9);shape([-30,0,0,-40,6,11],'#dcc79c');shape([0,-40,6,11,33,-5],'#a58b64');shape([-15,3,-6,-23,1,8],'#2e1f14');
    for(const d of[-22,-10])line(d,-d*.0+1,0,-40,'#b39a70',1);line(0,-40,0,-48,INK,2);line(0,-46,-36,6,'#6b5030',1);line(0,-46,39,0,'#6b5030',1);shape([12,-8,21,-13,22,-4,13,1],'#8a6a4a');
  }else if(o.k==='crate'){
    shadow(0,0,16,7);shape([-14,-7,0,1,0,-18,-14,-25],'#946a3e');shape([0,1,14,-7,14,-25,0,-18],'#6d4a2a');shape([-14,-25,0,-18,14,-25,0,-32],'#b48854');
    line(-13,-9,-1,-16,'#5a3a1e',2);line(1,-2,13,-23,'#4a3018',2);for(const[x,y]of[[-11,-20],[-3,-4],[3,-15],[11,-9]])ell(x,y,1,1,'#222');
  }else{
    for(let i=0;i<8;i++){const a=i*.785;blob(Math.cos(a)*13,Math.sin(a)*6,4,2.8,'#8a7260')}
    limb(-10,2,10,-3,'#4a3020',4);limb(-8,-4,9,3,'#4a3020',4);
    for(const[w,h,c,q]of[[10,24,'#d8441e',0],[7,18,'#f08a24',2],[4,11,'#ffd85a',4]]){const f=Math.sin(now*11+q)*3;shape([-w,0,-w*.5,-h*.5,f*.5-2,-h*.4,f,-h,w*.4,-h*.5,w*.6,-h*.7,w,0],c,null)}
    for(let i=0;i<4;i++){const t=(now*.7+i*.27)%1;ell(Math.sin(now*3+i*2)*7,-18-t*34,1.3,1.3,`rgba(255,190,80,${1-t})`);ell(Math.sin(now+i)*6+t*14,-30-t*46,4+t*7,3+t*5,`rgba(90,80,75,${.25*(1-t)})`)}
    limb(-22,-2,-18,-28,'#5a3a22',2);limb(22,-6,17,-30,'#5a3a22',2);limb(-18,-28,17,-30,'#333',1);blob(0,-23,6,5,'#2c2c30');
  }
  g.restore();
};

/* ----- buildings ----- */
function paintBuilding(b){
  const A=iso(b.x,b.y),B=iso(b.x+b.w,b.y),C=iso(b.x+b.w,b.y+b.h),D=iso(b.x,b.y+b.h),z=b.z;
  const night=time>18.3||time<6.5,up=(p,v)=>[p.x,p.y-v];
  const at=(P0,P1,u,v)=>[P0.x+(P1.x-P0.x)*u,P0.y+(P1.y-P0.y)*u-v];
  const quad=(P0,P1,u,v,w,h,c,edge=INK)=>shape([...at(P0,P1,u,v),...at(P0,P1,u+w,v),...at(P0,P1,u+w,v+h),...at(P0,P1,u,v+h)],c,edge);
  const seg=(P0,P1,u1,v1,u2,v2,c,w)=>line(...at(P0,P1,u1,v1),...at(P0,P1,u2,v2),c,w);
  shape([D.x-6,D.y+2,C.x,C.y+9,B.x+22,B.y+2,B.x,B.y-6],'#1c0c0430',null);
  const wall=(P0,P1,col)=>{
    quad(P0,P1,0,0,1,z,col);
    for(let i=1;i<20;i++){const u=i/20;seg(P0,P1,u,7,u,z,shade(col,-.22),1);if(hash(i,b.x,b.y)<.45)seg(P0,P1,u+.012,7,u+.012,z,shade(col,.14),1.5);
      const k=10+hash(i,b.y,3)*(z-16);ell(...at(P0,P1,u+.02,k),1,1,'#2a160c88')}
    for(let i=0;i<70;i++){const u=hash(i,b.x,11)*.96+.01,v=9+hash(i,b.y,12)*(z-20),n=3+hash(i,b.x,13)*9;seg(P0,P1,u,v,u+.004*(hash(i,3)-.5),v+n,i%3?'#2a160c3a':'#ffe8c040',.7)}
    for(let i=0;i<7;i++){const q=at(P0,P1,hash(i,b.x,14)*.9+.05,12+hash(i,b.y,15)*(z-22));ell(q[0],q[1],2.2,3,shade(col,-.4));ell(q[0],q[1],.9,1.3,shade(col,-.6))}
    for(let v=24;v<z-8;v+=19)for(let u=.04;u<1;u+=.05){ell(...at(P0,P1,u,v+hash(u*99|0,v,b.x)*1.5),.8,.8,'#d8c8a866')}
    for(let i=0;i<14;i++){const u=hash(i,b.x,16)*.94+.02;seg(P0,P1,u,z-6,u,z-10-hash(i,b.y,17)*22,'#1c0c042e',2.5)}
    for(let i=0;i<30;i++){const q=at(P0,P1,hash(i,b.x,18),7+hash(i,b.y,19)**2*14);ell(q[0],q[1],1.5+hash(i,20)*3,1+hash(i,21)*2,'#8a5c3a44')}
    quad(P0,P1,0,0,1,7,'#7d6a5a');for(let u=.04;u<.96;u+=.075)for(const v of[.8,4.2]){quad(P0,P1,u+(v>2?.03:0),v,.055,2.6,['#9a887a','#6e5e52','#8a7468'][(u*40+v|0)%3],null)}
    for(let u=.08;u<1;u+=.11)seg(P0,P1,u,0,u,7,'#4a3c32',1);seg(P0,P1,0,3.5,1,3.5,'#4a3c32',1);
    quad(P0,P1,0,z-5,1,5,shade(col,-.35));quad(P0,P1,0,7,.025,z-7,shade(col,.3));quad(P0,P1,.975,7,.025,z-7,shade(col,.3));
  };
  const window_=(P0,P1,u,v,w,h)=>{
    quad(P0,P1,u-.015,v-3,w+.03,h+6,shade(b.wall,.42));quad(P0,P1,u,v,w,h,night?'#ffd078':'#35404e');
    if(!night)seg(P0,P1,u+.02,v+3,u+w*.6,v+h-2,'#aac6d866',2);
    seg(P0,P1,u+w/2,v,u+w/2,v+h,shade(b.wall,.42),1.5);seg(P0,P1,u,v+h/2,u+w,v+h/2,shade(b.wall,.42),1.5);
    quad(P0,P1,u-.03,v-6,w+.06,3,shade(b.wall,-.4));
    quad(P0,P1,u-.045,v,.03,h,shade(b.roof,.18));quad(P0,P1,u+w+.015,v,.03,h,shade(b.roof,.18));
  };
  wall(D,C,b.wall);wall(C,B,shade(b.wall,-.28));
  window_(D,C,.1,17,.19,20);window_(D,C,.72,17,.19,20);window_(C,B,.16,17,.2,20);window_(C,B,.62,17,.2,20);
  quad(D,C,.39,0,.23,37,shade(b.wall,.35));quad(D,C,.41,0,.19,34,'#3a2012');
  if(b.sign==='SALOON'){quad(D,C,.415,9,.088,18,'#a06a36');quad(D,C,.507,9,.088,18,'#8a5a2c');for(let v=13;v<26;v+=4){seg(D,C,.425,v,.495,v,INK,1);seg(D,C,.515,v,.585,v,INK,1)}}
  else{seg(D,C,.505,1,.505,33,'#1c0e06',1);quad(D,C,.43,19,.055,10,night?'#ffd078':'#35404e');quad(D,C,.525,19,.055,10,night?'#ffd078':'#35404e');ell(...at(D,C,.56,14),1.6,1.6,'#d8a83a')}
  /* roof */
  const M={x:(A.x+C.x)/2,y:(A.y+C.y)/2-z-24},o=5;
  const a=[A.x,A.y-z-o],bb=[B.x+o*1.6,B.y-z],c=[C.x,C.y-z+o],d=[D.x-o*1.6,D.y-z];
  const roof=(p,q,col)=>{shape([...p,...q,M.x,M.y],col);
    for(let i=1;i<7;i++){const t=i/7,l=[p[0]+(M.x-p[0])*t,p[1]+(M.y-p[1])*t],r=[q[0]+(M.x-q[0])*t,q[1]+(M.y-q[1])*t];line(...l,...r,shade(col,-.3),1.3);
      for(let j=1;j<9-i;j++){const u=(j+(i%2)*.5)/(9-i),x=l[0]+(r[0]-l[0])*u,y=l[1]+(r[1]-l[1])*u;line(x,y,x+(M.x-x)/(7-i)*.8,y+(M.y-y)/(7-i)*.8,shade(col,-.22),1)}}};
  const tex=(p,q,col)=>{for(let i=0;i<90;i++){const t=hash(i,b.x,31)*.92,u=hash(i,b.y,32),l=[p[0]+(M.x-p[0])*t,p[1]+(M.y-p[1])*t],r=[q[0]+(M.x-q[0])*t,q[1]+(M.y-q[1])*t],x=l[0]+(r[0]-l[0])*u,y=l[1]+(r[1]-l[1])*u;
    ell(x,y,2.6,1.5,i%9===0?'#6a8a4a88':i%2?shade(col,.2)+'88':shade(col,-.45)+'77')}};
  roof(a,bb,shade(b.roof,.1));roof(d,a,shade(b.roof,.2));roof(d,c,b.roof);roof(c,bb,shade(b.roof,-.25));
  tex(d,c,b.roof);tex(c,bb,shade(b.roof,-.25));tex(d,a,shade(b.roof,.2));
  line(...d,M.x,M.y,shade(b.roof,.35),2);line(...c,M.x,M.y,shade(b.roof,.35),2);
  /* chimney */
  const hx=(B.x+M.x)/2,hy=(B.y-z+M.y)/2;
  shape([hx-7,hy+3,hx,hy+7,hx,hy-17,hx-7,hy-21],'#9a5a44');shape([hx,hy+7,hx+7,hy+3,hx+7,hy-21,hx,hy-17],'#74402f');shape([hx-9,hy-21,hx,hy-16,hx+9,hy-21,hx,hy-26],'#5a4038');
  if(b.sign==='CHAPEL'){
    const x=M.x,y=M.y+6;shape([x-13,y,x,y+7,x,y-26,x-13,y-33],b.wall);shape([x,y+7,x+13,y,x+13,y-33,x,y-26],shade(b.wall,-.25));
    blob(x-6,y-19,3,5,'#2a1c12');shape([x-16,y-33,x,y-25,x,y-58],shade(b.roof,.15));shape([x,y-25,x+16,y-33,x,y-58],shade(b.roof,-.2));
    limb(x,y-57,x,y-74,'#d8b85a',2.5);limb(x-6,y-68,x+6,y-68,'#d8b85a',2.5);
  }else if(b.sign){
    /* false front */
    const fz=z+17;
    shape([...up(D,z-4),...up(C,z-4),...up(C,z+10),...at(D,C,.78,fz-3),...at(D,C,.66,fz+9),...at(D,C,.34,fz+9),...at(D,C,.22,fz-3),...up(D,z+10)],shade(b.wall,.12));
    seg(D,C,0,z+9,.22,fz-4,shade(b.wall,.45),3);seg(D,C,.22,fz-4,.34,fz+8,shade(b.wall,.45),3);seg(D,C,.34,fz+8,.66,fz+8,shade(b.wall,.45),3);seg(D,C,.66,fz+8,.78,fz-4,shade(b.wall,.45),3);seg(D,C,.78,fz-4,1,z+9,shade(b.wall,.45),3);
    g.save();const p0=at(D,C,.5,z+5);g.translate(p0[0],p0[1]);g.transform(1,(C.y-D.y)/(C.x-D.x),0,1,0,0);
    g.font='15px Rye,serif';g.textAlign='center';const tw=Math.max(56,g.measureText(b.sign).width+16);
    shape([-tw/2,-12,tw/2,-12,tw/2,8,-tw/2,8],'#ecd9a8');g.fillStyle='#5a2012';g.fillText(b.sign,0,3);g.restore();
  }
  /* porch */
  const out=(u,v)=>{const q=at(D,C,u,v),o=iso(0,.55);return[q[0]+o.x,q[1]+o.y]};
  shape([...at(D,C,0,43),...at(D,C,1,43),...out(1.01,35),...out(-.01,35)],shade(b.roof,.12));
  for(let u=.08;u<1;u+=.09)line(...at(D,C,u,43),...out(u,35),shade(b.roof,-.3),1);
  shape([...out(-.01,35),...out(1.01,35),...out(1.01,31),...out(-.01,31)],shade(b.roof,-.3));
  for(const u of[.02,.34,.67,.98]){limb(...out(u,0),...out(u,32),shade(b.wall,.3),3)}
  for(const[u0,u1]of[[.02,.34],[.67,.98]]){limb(...out(u0,13),...out(u1,13),shade(b.wall,.25),2);for(let u=u0+.06;u<u1;u+=.065)line(...out(u,1),...out(u,13),shade(b.wall,.15),1.5)}
  if(night){const l=out(.34,26);ell(l[0],l[1],9,9,'#ffc05a33');blob(l[0],l[1],3,4,'#ffd87a')}
};

/* buildings are painted once per day/night state; only the smoke moves */
const houses=new Map();
drawBuilding=function(b){
  const A=iso(b.x,b.y),B=iso(b.x+b.w,b.y),C=iso(b.x+b.w,b.y+b.h),D=iso(b.x,b.y+b.h),pl=iso(P.x,P.y),z=b.z;
  const night=time>18.3||time<6.5,key=b.x+','+b.y+night,S=Math.min((window.DPR||1)*Z,2.5);
  const ox=D.x-50,oy=A.y-z-100,w=B.x-D.x+100,h=C.y-oy+40;
  let c=houses.get(key);
  if(!c){c=document.createElement('canvas');c.width=w*S;c.height=h*S;const main=g;g=c.getContext('2d');g.setTransform(S,0,0,S,-ox*S,-oy*S);try{paintBuilding(b)}finally{g=main}
    if(!document.fonts||document.fonts.status==='loaded'){houses.set(key,c);if(houses.size>72){const old=houses.keys().next().value,v=houses.get(old);if(typeof release==='function')release(v.c||v);houses.delete(old)}}}
  const hidden=P.x+P.y<b.x+b.y+b.w+b.h-1&&Math.abs(pl.x-(B.x+D.x)/2)<(B.x-D.x)/2&&pl.y<C.y&&pl.y>A.y-z-30;
  g.globalAlpha=hidden?.38:1;g.drawImage(c,ox,oy,w,h);
  if(b.sign!=='CHAPEL'){const M={x:(A.x+C.x)/2,y:(A.y+C.y)/2-z-24},hx=(B.x+M.x)/2,hy=(B.y-z+M.y)/2;
    for(let i=0;i<4;i++){const t=(now*.22+i*.25+b.x*.13)%1;ell(hx+t*24,hy-28-t*40,3+t*9,2.5+t*7,`rgba(225,215,200,${.38*(1-t)})`)}}
  g.globalAlpha=1;
};

/* ----- people ----- */
drawMan=function(e,x,y,coat,hat,seated){
  if(e===P){coat=COATS[P.coat][1];hat=HATS[P.hatc][1]}
  const dir=Math.cos(e.face)-Math.sin(e.face)>=0?1:-1,back=Math.cos(e.face)+Math.sin(e.face)<-.35;
  if(e._w===undefined){e._w=e.walk;e._m=0;e._t=now;e._p=hash(e.home?e.home.x*9|0:1,e.home?e.home.y*9|0:2)*9}
  if(now>e._t){const moving=Math.abs(e.walk-e._w)>.01?1:0;e._m+=(moving-e._m)*Math.min(1,(now-e._t)*10);e._w=e.walk;e._t=now}
  const amp=seated?0:e._m,sw=Math.sin(e.walk)*6.5*amp,breath=Math.sin(now*2.2+e._p)*.7*(1-amp),bob=seated?0:Math.abs(Math.cos(e.walk))*2.2*amp-breath;
  const kick=Math.max(0,(e.kick||0)-now)*40;
  const hurt=e.hurt>0,c=hurt?'#ffffff':coat,dk=hurt?'#dddddd':shade(coat,-.28),skin=hurt?'#fff':'#dca878';
  const a=iso(Math.cos(e.face),Math.sin(e.face)),m=Math.hypot(a.x,a.y)||1,ax=a.x/m,ay=a.y/m;
  const armed=e===P||(foes.includes(e)&&e.alert);
  if(!seated){shadow(x,y,11,5);
    for(const[side,ph,col]of[[-1,0,'#33384a'],[1,Math.PI,'#434a60']]){
      const t=e.walk+ph,fx=x+side*3.5+Math.sin(t)*7*amp*dir,fy=y-3-Math.max(0,Math.cos(t))*5*amp,kx=(x+side*3+fx)/2+dir*(1.5+Math.max(0,Math.cos(t))*3*amp),ky=(y-15-bob+fy)/2;
      limb(x+side*3,y-15-bob,kx,ky,col,5.2);limb(kx,ky,fx,fy,col,4.4);limb(fx,fy,fx+dir*3.5,fy+2,'#4a2a16',4.5);line(fx-dir*2,fy+2,fx-dir*4,fy+1,'#c8b888',1)}}
  else{limb(x,y-14,x+dir*9,y-6,'#434a60',5);limb(x+dir*9,y-6,x+dir*8,y+6,'#4a2a16',4.5)}
  y-=bob;
  const gun=()=>{const hx=x+ax*(15-kick),hy=y-25+ay*(10-kick*.6)-kick*.5;limb(x+dir*5,y-29,hx,hy,c,4);blob(hx,hy,2.5,2.5,skin);
    const long=(e===P&&P.weapon)||e.kind==='rifle'||e.kind==='shotgun';limb(hx,hy,hx+ax*(long?19:9),hy+ay*(long?12:6),'#33333a',2.6);if(long)limb(hx-ax*9,hy-ay*6,hx,hy,'#7a4a24',3.5);else line(hx,hy,hx,hy+4,'#5a3418',3)};
  if(armed&&back)gun();
  if(!armed||!back)limb(x-dir*7,y-30,x-dir*9,y-19+sw*.4,dk,4);
  if(amp>.2){const f=Math.sin(now*14+e._p)*2;shape([x-dir*6,y-22,x-dir*(13+amp*4),y-12+f,x-dir*(9+amp*3),y-8-f,x-dir*4,y-13],dk)}
  shape([x-9,y-12,x-4,y-10,x,y-14,x+4,y-10,x+9,y-12,x+8,y-32,x+4,y-34,x-4,y-34,x-8,y-32],c);
  shape([x-dir*9,y-12,x-dir*4,y-13,x-dir*4,y-33,x-dir*8,y-32],dk,null);
  if(!back){shape([x-3,y-33,x+3,y-33,x+dir,y-18],'#e8dcc0',null);for(let i=0;i<3;i++)ell(x+dir*2,y-28+i*4,.9,.9,'#e8c860')}
  shape([x-8.5,y-17,x+8.5,y-17,x+8.5,y-14,x-8.5,y-14],'#4a2a16',null);if(!back){shape([x+dir*2-2.5,y-18,x+dir*2+2.5,y-18,x+dir*2+2.5,y-13.5,x+dir*2-2.5,y-13.5],'#e0b84a');shape([x-dir*8,y-14,x-dir*4,y-14,x-dir*5,y-6,x-dir*9,y-7],'#5a3418')}
  shape([x-5,y-34,x+5,y-34,x+dir,y-28],e===P?'#d8a028':e.kind?'#b0281c':'#8a3a30');
  blob(x,y-39,6,6.5,skin);
  if(back)shape([x-6,y-42,x+6,y-42,x+5,y-36,x-5,y-36],'#3a2212',null);
  else{ell(x+dir*.5,y-40,1,1.2,INK);ell(x+dir*4,y-40,1,1.2,INK);line(x+dir*2,y-39,x+dir*3,y-37.5,shade('#dca878',-.3),1);
    if(e.kind==='bomber'||(e.story&&e.kind==='pistol'))shape([x-5,y-38,x+6,y-38,x+dir,y-31],'#7a1c14');else if(foes.includes(e)||hash(e.home?e.home.x|0:3,5)<.5)line(x+dir*.5,y-36,x+dir*5,y-36,'#3a2212',2)}
  const hh=hurt?'#fff':hat;
  blob(x,y-43,13,4.6,hh);shape([x-7,y-44,x-6,y-52,x-2,y-54,x,y-52,x+2,y-54,x+6,y-52,x+7,y-44],hh);
  shape([x-7,y-47,x+7,y-47,x+7,y-44.5,x-7,y-44.5],'#241008',null);line(x-4,y-51,x-5,y-48,shade(hat,.35),1.5);
  if(e.law)ell(x+dir*4,y-27,2.5,2.5,'#ffd85a');
  if(armed&&!back)gun();else if(!armed){const g2=(now*.5+e._p)%9;
    if(amp<.2&&g2<1.4&&!foes.includes(e)){const w=Math.sin(now*11)*3;limb(x+dir*7,y-30,x+dir*14,y-33,c,4);limb(x+dir*14,y-33,x+dir*13+w,y-44,c,3.6);blob(x+dir*13+w,y-46,2.4,2.4,skin)}
    else{limb(x+dir*7,y-30,x+dir*9+sw*.5,y-19-Math.abs(sw)*.2,c,4);blob(x+dir*9+sw*.5,y-17-Math.abs(sw)*.2,2.2,2.2,skin)}}
};

/* ----- animals ----- */
function leg(x,y,x2,y2,c,w){const mx=(x+x2)/2+(x2-x)*.2+1,my=(y+y2)/2;limb(x,y,mx,my,c,w);limb(mx,my,x2,y2,c,w*.7);line(x2,y2,x2+2,y2,INK,w*.9)}
drawHorse=function(){
  const p=iso(horse.x,horse.y),x=p.x,y=p.y,d=Math.cos(horse.face)-Math.sin(horse.face)>=0?1:-1;
  if(horse._w===undefined){horse._w=horse.walk;horse._m=0;horse._t=now}
  if(now>horse._t){const mv=Math.abs(horse.walk-horse._w)>.01?1:0;horse._m+=(mv-horse._m)*Math.min(1,(now-horse._t)*8);horse._w=horse.walk;horse._t=now}
  const m=horse._m,ph=horse.walk*1.5,s=Math.sin(ph)*10*m,b=Math.abs(Math.cos(ph))*3.5*m-Math.sin(now*1.8)*.6*(1-m);
  const graze=!P.riding&&m<.1?clamp(Math.sin(now*.45)*3-1.6,0,1):0,swish=Math.sin(now*(m>.3?12:2.3))*(m>.3?3:5);
  const lift=k=>Math.max(0,Math.cos(ph+k))*7*m,hx=k=>Math.sin(ph+k)*10*m;
  const c=HORSE.c,dk=shade(c,-.35),lt=shade(c,.2),mane=c==='#d8d0c0'?'#f4f0e4':'#1e120a',X=v=>x+d*v;
  shadow(x,y,26,9);
  leg(X(-13),y-22-b,X(-16)+hx(.9),y-1-lift(.9),dk,5);leg(X(13),y-22-b,X(12)+hx(4),y-1-lift(4),dk,5);
  for(let i=0;i<5;i++)line(X(-20),y-33-b+i,X(-31-i-m*7)+swish*.6,y-12-m*13+Math.sin(now*9+i)*m*3+i*2,mane,2.5);
  blob(X(0),y-28-b,23,12,c);ell(X(-12),y-30-b,11,10,c);ell(X(-13),y-33-b,6,4,lt);ell(X(2),y-22-b,15,5,dk);ell(X(8),y-33-b,9,3.5,lt);
  leg(X(-9),y-22-b,X(-8)+hx(0),y-1-lift(0),c,5.5);leg(X(14),y-22-b,X(16)+hx(3.1),y-1-lift(3.1),c,5.5);
  g.save();g.translate(X(14),y-30-b);g.rotate(d*(graze*1.15+Math.sin(ph)*.09*m));g.translate(-X(14),-(y-30-b));
  shape([X(11),y-35-b,X(23),y-55-b,X(30),y-52-b,X(23),y-26-b],c);
  shape([X(22),y-55-b,X(29),y-57-b,X(41),y-45-b,X(38),y-40-b,X(28),y-45-b],c);
  ell(X(38),y-43-b,3.5,3,dk);ell(X(29),y-51-b,1.4,1.4,INK);shape([X(23),y-55-b,X(24),y-64-b,X(28),y-56-b],c);
  for(let i=0;i<7;i++)line(X(22-i*1.7),y-55-b+i*3.4,X(15-i*1.9),y-49-b+i*3.4+s*.15,mane,3);
  line(X(30),y-50-b,X(37),y-43-b,'#3a1c0c',1.5);g.restore();if(!graze)line(X(33),y-45-b,X(8),y-38-b,'#3a1c0c',1);
  shape([X(-11),y-41-b,X(7),y-41-b,X(9),y-25-b,X(-13),y-25-b],'#a8321e');line(X(-12),y-29-b,X(8),y-29-b,'#e8c870',2);
  shape([X(-10),y-43-b,X(-6),y-37-b,X(3),y-37-b,X(7),y-44-b,X(2),y-40-b,X(-5),y-40-b],'#5a2e16');
  blob(X(-15),y-30-b,5,7,'#7a5a34');limb(X(0),y-37-b,X(1),y-20-b,'#3a1c0c',1.5);shape([X(-2),y-21-b,X(4),y-21-b,X(3),y-17-b,X(-1),y-17-b],'#c8c0b0');
};
drawDeer=function(a){
  const p=iso(a.x,a.y),x=p.x,y=p.y,d=Math.cos(a.face)-Math.sin(a.face)>=0?1:-1,s=Math.sin(a.walk)*4,c=a.hurt>0?'#fff':'#b07c48',X=v=>x+d*v;
  shadow(x,y,15,6);leg(X(-9),y-16,X(-11)+s,y-1,'#7a5230',3);leg(X(8),y-16,X(7)-s,y-1,'#7a5230',3);
  blob(x,y-20,15,7.5,c);ell(X(-1),y-16,10,3,'#e8d4b0');blob(X(-14),y-23,4,4.5,'#f4ead4');
  leg(X(-7),y-16,X(-6)-s,y-1,c,3);leg(X(10),y-16,X(12)+s,y-1,c,3);
  shape([X(7),y-22,X(16),y-37,X(21),y-34,X(14),y-18],c);blob(X(20),y-37,6.5,4.5,c);blob(X(26),y-35,2,2,INK,null);ell(X(20),y-39,1.2,1.2,INK);
  shape([X(15),y-39,X(11),y-45,X(18),y-41],c);for(const k of[0,5]){limb(X(17+k),y-41,X(13+k),y-52,'#e4d4ac',1.6);limb(X(15+k),y-47,X(20+k),y-53,'#e4d4ac',1.3)}
  for(const[u,v]of[[-6,-23],[-1,-25],[4,-22]])ell(X(u),y+v,1.2,1,'#e8d4b0');
};
drawBeast=function(a){
  const p=iso(a.x,a.y),x=p.x,y=p.y,d=Math.cos(a.face)-Math.sin(a.face)>=0?1:-1,s=Math.sin(a.walk)*4,X=v=>x+d*v;
  if(a.kind==='wolf'){const c=a.hurt>0?'#fff':'#7e786f';
    shadow(x,y,16,6);leg(X(-9),y-12,X(-12)+s,y-1,'#55504a',3);leg(X(7),y-12,X(6)-s,y-1,'#55504a',3);
    shape([X(-12),y-18,X(-22),y-16+s*.4,X(-27),y-9,X(-19),y-12,X(-11),y-12],c);
    shape([X(-14),y-18,X(-2),y-22,X(10),y-23,X(14),y-14,X(2),y-10,X(-12),y-11],c);ell(X(1),y-12,8,3,'#cfc8ba');
    leg(X(-7),y-12,X(-6)-s,y-1,c,3);leg(X(10),y-13,X(13)+s,y-1,c,3);
    shape([X(8),y-22,X(14),y-28,X(21),y-23,X(29),y-18,X(27),y-15,X(18),y-15,X(11),y-13],c);
    for(const k of[0,5])shape([X(11+k),y-25,X(12+k),y-33,X(16+k),y-25],c);ell(X(19),y-21,1.6,1.3,'#ffd030');ell(X(29),y-17,1.6,1.6,INK);line(X(22),y-15,X(27),y-15,'#eee',1);
  }else{const c=a.hurt>0?'#fff':'#63402a';
    shadow(x,y,30,10);leg(X(-16),y-18,X(-18)+s,y-1,'#2e1c10',6);leg(X(10),y-18,X(8)-s,y-1,'#2e1c10',6);
    blob(X(-9),y-24,19,13,c);leg(X(-11),y-18,X(-10)-s,y-1,'#3e2616',6);leg(X(14),y-18,X(16)+s,y-1,'#3e2616',6);
    blob(X(8),y-32,18,18,'#4a2e1a');for(let i=0;i<26;i++){const u=hash(i,2)*30-8,v=hash(i,3)*28-46;line(X(u),y+v,X(u-2),y+v+5,i%2?'#6e4a2c':'#2e1c0e',1.5)}
    line(X(-27),y-28,X(-33),y-14,'#2e1c10',2.5);blob(X(23),y-24,11,12,'#3a2414');shape([X(18),y-16,X(30),y-15,X(25),y-4],'#22140a');
    for(const k of[0,7])limb(X(19+k),y-34,X(24+k),y-43,'#e4d4ac',2.5);ell(X(27),y-27,1.5,1.5,'#e8c890');ell(X(32),y-20,2.5,2,INK);
  }
};

/* ----- new scenery ----- */
const EXTRAS=[];
function place(k,x,y,solidIt){const i=(y|0)*N+(x|0);if(solid[i]||props[i]||tile[i]===4||tile[i]===5||Math.abs((y|0)-RAIL)<1)return;if(solidIt)solid[i]=1;EXTRAS.push({k,x,y,v:hash(x|0,y|0,4)*3|0})}
/* town street furniture: placed off the paths people and horses use */
for(const x of[27.5,33.5,44.5,48.5])for(const y of[34.3,38.6])place('lamp',x,y);
for(const[x,y]of[[28.5,35.3],[43.6,43.6]])place('wagon',x,y,true);
for(const[x,y]of[[44.6,39.5],[44.6,40.6],[45.6,39.6],[49.5,19.5],[45.5,21.5]])place('hay',x,y,true);
for(const[x,y]of[[33.5,43.5],[29.5,34.6],[42.5,34.5],[41.5,43.6]])place('hitch',x,y);
for(const[x,y]of[[39.5,43.6],[28.5,31.5]])place('trough',x,y,true);
for(const[x,y]of[[26.5,38.5],[49.5,38.5],[33.5,27.5],[56.5,24.5]])place('sign',x,y);
for(let i=0;i<150;i++){const x=(hash(i,1,5)*(N-4)+2|0)+.5,y=(hash(i,2,5)*(N-4)+2|0)+.5;if(Math.hypot(x-36,y-36)<14||Math.hypot(x-51,y-23)<8||CAMPS.some(c=>Math.hypot(x-c.x,y-c.y)<4)||CACHES.some(c=>Math.hypot(x-c[0],y-c[1])<2))continue;place(['deadtree','bones','yucca','yucca','stump','barrelcactus','barrelcactus'][i%7],x,y)}
for(let y=2;y<N-2;y+=1){const x=riverX(y)+(y%2?2.1:-2.1);if(Math.abs(y-36)>3&&hash(y,8)<.6)place('reeds',Math.floor(x)+.5,y+.5)}
function paintExtra(k,v){
  const r=i=>hash(v,i,13);
  if(k==='deadtree'){limb(0,0,-2,-30,'#6e5040',7);limb(-2,-24,-20,-44,'#6e5040',4);limb(-14,-37,-16,-54,'#6e5040',2);limb(-2,-30,13,-52,'#6e5040',4);limb(7,-42,24,-46,'#6e5040',2);limb(13,-52,10,-64,'#6e5040',2);line(-1,-4,-3,-26,'#9a7860',2);if(v===1){blob(14,-55,5,4,'#1c1414');line(17,-57,22,-55,'#d8a83a',2)}}
  else if(k==='bones'){for(let i=0;i<5;i++){g.strokeStyle='#e8dcc0';g.lineWidth=2;g.beginPath();g.arc(-10+i*5,-2,7-Math.abs(i-2),3.4,6);g.stroke()}limb(-14,-1,14,-3,'#e8dcc0',2);blob(19,-5,6,5,'#eee4cc');ell(21,-6,1.5,1.5,INK);limb(16,-9,12,-15,'#eee4cc',2)}
  else if(k==='yucca'){for(let i=0;i<22;i++){const a=3.5+r(i)*2.4,l=13+r(i+30)*13;line(0,-8,Math.cos(a)*l,-8+Math.sin(a)*l,i%3?'#7c8c4a':'#a4b066',2.2)}limb(0,0,0,-9,'#6e5032',6);if(v!==0){limb(0,-18,0,-44,'#8a7a40',2);for(let i=0;i<14;i++)blob((r(i+60)-.5)*11,-44-r(i+80)*13,3,3,'#f2ead0')}}
  else if(k==='barrelcactus'){for(const[x,y,s]of[[-8,0,1],[9,2,.7]]){blob(x,y-9*s,10*s,11*s,'#577c44');for(const d of[-6,-2,2,6])line(x+d*s,y-1,x+d*s*.6,y-19*s,'#3c5a30',1);for(let i=0;i<10;i++)ell(x+(r(i)-.5)*18*s,y-r(i+9)*18*s,.8,.8,'#f0e4b4');blob(x,y-20*s,3*s,2*s,'#e8a020')}}
  else if(k==='stump'){shape([-11,0,-9,-12,9,-12,11,0,3,4,-5,3],'#7a5030');blob(0,-12,9,4.5,'#c89a64');for(const s of[5,2])ell(0,-12,s,s/2,s===5?'#a87a48':'#c89a64');limb(8,-3,18,2,'#6a4428',3);blob(-13,0,3,3,'#d8c8a0');blob(-13,-3,4,2.5,'#c0432c')}
  else if(k==='reeds'){for(let i=0;i<20;i++){const x=r(i)*34-17,h=14+r(i+20)*24;line(x,r(i+40)*8-4,x+(r(i+50)-.5)*9,-h,i%2?'#5c7a3c':'#90a252',1.6);if(i%4===0)limb(x+(r(i+50)-.5)*9,-h,x+(r(i+50)-.5)*10,-h-7,'#6a3e1e',3)}}
  else if(k==='lamp'){limb(0,0,0,-52,'#3a2818',4);limb(0,-52,9,-52,'#3a2818',2);shape([5,-50,13,-50,12,-39,6,-39],'#f4d890');shape([3,-50,9,-57,15,-50],'#2a1c10');blob(0,0,4,2,'#5a4a3a');line(-.9,-2,-.9,-50,'#a8845c',.8);for(const y of[-8,-44]){shape([-3,y-1.4,3,y-1.4,3,y+1.4,-3,y+1.4],'#6a5640')}
    line(9,-50,9,-39,'#2a1c10',.8);line(5.6,-45,12.4,-45,'#2a1c10',.8);line(7,-48,6.6,-42,'#fff6d0',1);ell(9,-57.6,1.4,1.4,'#c8a050');line(0,-45,5,-51,'#2a1c10',1.2)}
  else if(k==='wagon'){const wh=(x,y)=>{g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.ellipse(x,y,9,11,0,0,7);g.stroke();g.strokeStyle='#8a5a30';g.lineWidth=2;g.stroke();for(let i=0;i<4;i++){const a=i*.785;line(x-Math.cos(a)*8,y-Math.sin(a)*10,x+Math.cos(a)*8,y+Math.sin(a)*10,'#8a5a30',1.5)}for(let i=0;i<8;i++){const a=i*.785+.39;ell(x+Math.cos(a)*9,y+Math.sin(a)*11,.6,.6,'#c8b89a')}blob(x,y,2.5,2.5,'#4a2e18');ell(x,y,.9,.9,'#c8a050')};
    wh(-10,-14);wh(22,-4);shape([-28,-24,14,-6,32,-16,-10,-34],'#8a5a34');shape([-28,-24,14,-6,14,-18,-28,-36],'#a87444');shape([14,-6,32,-16,32,-28,14,-18],'#70482a');
    shape([-28,-36,14,-18,32,-28,28,-46,8,-58,-18,-52],'#e8dcbc');for(const t of[.3,.65]){line(-28+42*t,-36+18*t,-18+34*t,-53+10*t,'#b8a888',2);line(-26+42*t,-36+18*t,-16+34*t,-53+10*t,'#fff6e0',1)}
    for(const d of[-6,-11]){line(-28,d-17,14,d+1,'#5a3a1e',.8);line(14,d+1,32,d-9,'#3a2210',.8)}for(let t=.1;t<1;t+=.16)ell(-28+42*t,-25+18*t,.7,.7,'#2a1c10');wh(-20,-8);wh(12,6);limb(-28,-20,-44,-10,'#6a4428',3)}
  else if(k==='hay'){shape([-18,-6,0,3,0,-15,-18,-24],'#d0a43c');shape([0,3,18,-6,18,-24,0,-15],'#a87e2c');shape([-18,-24,0,-15,18,-24,0,-33],'#e8c25c');for(let i=0;i<28;i++){const x=r(i)*32-16,y=-r(i+40)*22-3;line(x,y,x+4,y+1,i%2?'#f4da84':'#8a6420',1)}line(-9,-1,-9,-28,'#6a3a18',1.5);line(9,-1,9,-28,'#6a3a18',1.5)}
  else if(k==='hitch'){for(const x of[-18,0,18])limb(x,x*.5,x,x*.5-17,'#6a4428',4);limb(-20,-26,20,-6,'#8a5c34',3.5);line(-19,-27,19,-8,'#d8a86c',.8);for(const x of[-18,0,18]){ell(x,x*.5-17,2.4,1.5,'#a87a48');line(x-2,x*.5-13,x+2,x*.5-12,'#2a1c10',1.4);line(x-.8,x*.5-2,x-.8,x*.5-11,'#b08858',.7)}}
  else if(k==='trough'){shape([-22,-7,8,8,8,-4,-22,-19],'#8a5c34');shape([8,8,22,1,22,-11,8,-4],'#64401f');shape([-22,-19,8,-4,22,-11,-8,-26],'#70482a');shape([-17,-19,8,-7,17,-11,-8,-23],'#5a9aa8',null);line(-10,-19,2,-13,'#cfeef0',1.5);line(-3,-19,3,-16,'#cfeef088',1);for(const d of[4,8]){line(-22,-19+d,8,-4+d,'#5a381c',.8);line(8,-4+d,22,-11+d,'#3a2210',.8)}for(const[x,y]of[[-19,-9],[5,3],[11,2],[19,-3]]){line(x,y-1,x,y-11,'#4a4038',1.6)}}
  else{limb(0,0,0,-30,'#5a3a20',4);shape([-20,-44,14,-44,23,-37,14,-30,-20,-30],'#c8a064');for(const y of[-40,-35])line(-15,y,10,y,'#5a3416',2)}
}
ITEMS.push((items,depth,vis)=>{
  for(const e of EXTRAS)if(vis(e))items.push({k:depth(e),f:()=>{const p=iso(e.x,e.y);
    if(e.k!=='bones'&&e.k!=='reeds')shadow(p.x,p.y,e.k==='wagon'?30:12,e.k==='wagon'?11:4);
    const sw=['reeds','yucca','deadtree'].includes(e.k)?Math.sin(now*2+e.x+e.y)*(e.k==='reeds'?.07:.015):0;g.save();g.translate(p.x,p.y);g.transform(1,0,sw,1,0,0);g.drawImage(sprite(e.k+e.v,()=>paintExtra(e.k,e.v)),-48,-100,96,120);g.restore();
    if(e.k==='lamp'&&(time>18.3||time<6.5)){g.globalAlpha=.53;lightAt('255,207,106',p.x+9,p.y-44,42);g.globalAlpha=1}
  }});
});

/* ----- sky life and light ----- */
const _rdArt=render;render=function(){
  _rdArt();
  const night=clamp(Math.max((time-17.5)/3,(7-time)/2),0,1),sx=x=>((x-cam.x*Z*.9)%(W+400)+W+400)%(W+400)-200,sy=y=>((y-cam.y*Z*.9)%(H+300)+H+300)%(H+300)-150;
  g.save();
  if(night<.7&&weather.a<.5){
    for(let i=0;i<4;i++){const x=sx(i*520+now*12),y=sy(i*310+now*4);if(x<-170||y<-170||x>W+170||y>H+170)continue;g.globalAlpha=.133;lightAt('42,20,8',x,y,170);g.globalAlpha=1}
    for(let i=0;i<3;i++){const a=now*.35+i*2.1,x=sx(700+Math.cos(a)*(90+i*30)+i*60),y=sy(150+Math.sin(a)*45+i*40),f=Math.sin(now*3+i*2)*4;
      ell(x+26,y+90,7,2.5,'#1c0c0422');line(x-11,y-f,x,y,'#24120a',2.5);line(x,y,x+11,y-f,'#24120a',2.5);ell(x,y+1,3,2,'#24120a')}
  }
  if(night>.3&&weather.a<.3)for(let i=0;i<28;i++){const x=sx(i*173+Math.sin(now*.8+i)*30),y=sy(i*97+Math.cos(now*.6+i*2)*22),k=(Math.sin(now*2.5+i*3)+1)/2*night;ell(x,y,5,5,`rgba(220,255,120,${k*.14})`);ell(x,y,1.4,1.4,`rgba(240,255,160,${k*.9})`)}
  
  g.restore();
};
document.fonts?.load('15px Rye').catch(()=>{});
