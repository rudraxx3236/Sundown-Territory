'use strict';
/* Sundown Territory: railway tunnels, bigger towns, and small signs of life. */

/* ===== tunnels at both ends of the line ===== */
const TUN_W=4.5,TUN_E=N-4.5;
for(let y=RAIL-3;y<=RAIL+3;y++)for(let x=0;x<N;x++){
  if(x>=Math.floor(TUN_W)&&x<Math.ceil(TUN_E))continue;
  const i=y*N+x;solid[i]=1;props[i]=undefined;
}
for(const list of[SCENE,EXTRAS,SITES])for(let i=list.length-1;i>=0;i--){const o=list[i];if((o.x<TUN_W+2||o.x>TUN_E-2)&&Math.abs(o.y-RAIL-.5)<4)list.splice(i,1)}

const tunPt=(x,y,z=0)=>{const p=iso(x,y);return[p.x,p.y-z]};
/* cars are cut off cleanly at each mouth, so they slide in and out */
const _carB=drawCar;drawCar=function(c){
  if(c.x+1.8<TUN_W||c.x-1.8>TUN_E)return;
  if(c.x-2.2>TUN_W&&c.x+2.2<TUN_E)return _carB(c);
  const q=[tunPt(TUN_W,RAIL+2),tunPt(TUN_E,RAIL+2),tunPt(TUN_E,RAIL-1),tunPt(TUN_E,RAIL-1,150),tunPt(TUN_W,RAIL-1,150),tunPt(TUN_W,RAIL+2,150)];
  g.save();g.beginPath();q.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();g.clip();_carB(c);g.restore();
};
/* no smoke or steam from inside the hill */
const _trainB=trainUpdate;trainUpdate=function(dt){
  const n=parts.length;_trainB(dt);
  for(let i=parts.length-1;i>=n;i--)if(parts[i].x<TUN_W||parts[i].x>TUN_E)parts.splice(i,1);
};

const PROFILE=[[-2.7,0],[-2.2,62],[-1.1,104],[0,142],[.9,128],[1.9,136],[2.9,78],[3.7,0]];
function hill(face,back){
  const sec=(x,k)=>PROFILE.map(([y,z])=>tunPt(x,RAIL+.5+(y-.5)*k,z*k));
  const F=sec(face,1),B=sec(back,.72),fill=(pts,col)=>shape(pts.flat(),col,'#3a1e12');
  const cols=['#8a5438','#9c6040','#b47850','#c08458','#a86c48','#8e5638','#74442c'];
  const sides=()=>{for(let i=0;i<PROFILE.length-1;i++)fill([F[i],F[i+1],B[i+1],B[i]],cols[i])};
  const strata=P0=>{for(const i of[1,2,5])line(P0[i][0],P0[i][1]+14,P0[i+1][0],P0[i+1][1]+18,'#e0a87044',3)};
  if(back<face){fill(B,'#6a3e28');sides();fill(F,'#9a5e3c');strata(F)}
  else{fill(F,'#6a3e28');sides();fill(B,'#94593a');strata(B)}
  /* cracks, loose boulders and scrub so it reads as rock */
  const mid=(face+back)/2,seed=face<back?5:3;
  for(let i=1;i<PROFILE.length-1;i++){const a=F[i],b=B[i];for(let k=0;k<3;k++){const u=hash(i,k,seed),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;line(x,y+3,x+hash(i,k,7)*14-7,y+12+hash(i,k,9)*14,'#3a1e1266',1.5);blob(x,y+2,3+u*3,2.5+u*2,cols[(i+k)%7],null)}}
  for(let i=0;i<10;i++){const front=i<7,x=front?back<face?back+i*.55:face+i*.55:mid+(i-8)*.8,p=tunPt(x,RAIL+(front?3.7+hash(i,1)*.5:1),front?0:128-Math.abs(i-8)*16),r=5+hash(i,2)*7;
    if(front){blob(p[0],p[1]-r*.4,r,r*.7,cols[i%7]);ell(p[0]-r*.3,p[1]-r*.7,r*.4,r*.2,'#e0b08066')}
    else for(let k=-2;k<3;k++)line(p[0],p[1],p[0]+k*4,p[1]-9+Math.abs(k)*2,'#5c7a3c',1.6)}
}
const ARCH=[[-.35,0],[-.35,58],[-.05,80],[.5,90],[1.05,80],[1.35,58],[1.35,0]];
function mouth(x,open){
  const pts=ARCH.map(([y,z])=>tunPt(x,RAIL+y,z));
  if(open){shape(pts.flat(),'#120a06');const inner=ARCH.map(([y,z])=>tunPt(x-.6,RAIL+.5+(y-.5)*.62,z*.66));shape(inner.flat(),'#050302',null)}
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];line(a[0],a[1],b[0],b[1],'#2a1a10',11);line(a[0],a[1],b[0],b[1],i%2?'#b8a890':'#cbbb9e',7)}
  for(const y of[-.35,1.35]){const a=tunPt(x,RAIL+y),b=tunPt(x,RAIL+y,60);limb(a[0],a[1],b[0],b[1],'#6a4428',5)}
  const k=tunPt(x,RAIL+.5,96);shape([k[0]-7,k[1]+2,k[0]-5,k[1]-10,k[0]+5,k[1]-10,k[0]+7,k[1]+2],'#d8c8a8');
}
function lantern(x,y){
  const a=tunPt(x,y),b=tunPt(x,y,34),flick=.75+Math.sin(now*9+x)*.12+Math.sin(now*23)*.07;
  limb(a[0],a[1],b[0],b[1],'#4a3420',3);ell(b[0],b[1]-3,11*flick,11*flick,'#ffb8403a');blob(b[0],b[1]-3,3.5,4.5,'#ffd870');
}

/* ===== bigger towns ===== */
const TOWNSPOTS=[{n:'Sundown',x:36,y:36},{n:'Iron Creek',x:92,y:36},...TOWNS];
const SHOPS=['BAKERY','SMITHY','BARBER','HOTEL','LAUNDRY'];
const BUILT=[],DETAILS=[];
const tAt=(x,y)=>tile[(y|0)*N+(x|0)];
const near2=(list,x,y,r,f=o=>o)=>list.some(o=>{const p=f(o);return p&&Math.abs(p.x-x)<r&&Math.abs(p.y-y)<r});
/* places that must stay open: hideouts, traders, legends, buried maps and story spots */
const KEEP=[...HIDEOUTS.map(o=>[o,10]),...FIXED.map(f=>[f.p,6]),...LEGENDS.map(o=>[o,6]),...MARKS.flatMap(m=>[[m,5],[{x:m.dig[0],y:m.dig[1]},4]]),
  [CELLAR,8],...MEDALS.map(o=>[o,4]),[TATE,7],[BOYD,7],[GHOST,12],[RANCH,9],[{x:150.5,y:108.5},5]];
/* houses stand in rows that face a street: the back lane, the main street, then the south side */
function slotOk(x,y){
  if(x<5||x>N-9||y<6||y>N-9)return false;
  for(let j=y;j<y+4;j++)for(let i=x-1;i<x+4;i++){const n=j*N+i;if(solid[n]===2||(j<y+3&&i>=x&&i<x+3&&[3,4,5,9].includes(tile[n])))return false}
  const cx=x+1.5,cy=y+1.5,at=(a,b,r)=>Math.abs(a-cx)<r&&Math.abs(b-cy)<r;
  return !(KEEP.some(([o,r])=>at(o.x,o.y,Math.min(r,4)))||PEOPLE.some(p=>p.spot&&at(p.spot.x,p.spot.y,2.3))||SITES.some(o=>at(o.x,o.y,2.5))||DECOR.some(o=>at(o.x,o.y,2.5))
    ||SCENE.some(o=>(o.k==='well'||o.k==='stall'||o.k==='name')&&at(o.x,o.y,2))||CAMPS.some(c=>at(c.x,c.y,5))||CACHES.some(c=>at(c[0],c[1],2.5))
    ||Q.some(q=>(q.at&&at(q.at[0],q.at[1],3))||(q.items&&q.items.some(i=>at(i[0],i[1],2.5)))));
}
const NEWNAMES=['Abel','Birdie','Cyrus','Dora','Eli','Fern','Grady','Ida','Jonah','Kate','Levi','Mabel','Nate','Opal','Pearl','Ransom','Sadie Mae','Thad','Una','Virgil','Willa','Emmett','Hazel','Josiah','Minnie','Orson','Ruth','Silvie','Amos','Bess'];
let who=0;
TOWNSPOTS.forEach((t,ti)=>{
  const south=ti<2?3:4,slots=[[10,-6],[-14,-6],[19,-6],[-5,-14],[3,-14],[-10,-14],[8,-14],[-15,-14],[13,-14],[-5,south],[-14,south],[10,south],[15,south],[19,south]];
  let made=0;
  for(const[dx,dy]of slots){
    const x=t.x+dx,y=t.y+dy;if(made>=10||!slotOk(x,y))continue;
    const[wall,roof]=PAINT[(ti*3+made*2+1)%PAINT.length],sign=made===0?SHOPS[ti]:'';
    for(const list of[SCENE,EXTRAS])for(let i=list.length-1;i>=0;i--){const o=list[i];if(o.x>x&&o.x<x+3&&o.y>y&&o.y<y+3)list.splice(i,1)}
    const b=raise(x,y,3,3,38+(made*7+ti*5)%26,wall,roof,sign,'house');BUILT.push({b,t,sign});made++;
    for(let k=0;k<(made<4?2:0);k++){const px=x+.5+k*2,py=y+4.3;if(free(px,py,.35)&&tAt(px,py)!==4){npc(NEWNAMES[who%NEWNAMES.length],px,py,who+ti,{town:t});who++}}
  }
});
chunks.clear();

/* ===== small details ===== */
function detail(k,x,y,block){
  if(!free(x,y,.3)||tAt(x,y)===4||near2(DETAILS,x,y,.9)||near2(PEOPLE,x,y,.9,p=>p.spot))return false;
  if(block)solid[(y|0)*N+(x|0)]=1;DETAILS.push({k,x,y,v:(hash(x*3|0,y*3|0,83)*3|0)});return true;
}
/* every object belongs to the building it stands beside */
BUILT.forEach(({b,sign},i)=>{
  const{x,y}=b;
  if(sign){detail(['barrels','crates','sacks'][i%3],x+3.5,y+1.5,true)}
  detail(sign?'pots':['pots','mailbox','pots','cat','mailbox','dog'][i%6],x+.4,y+3.5);
  if(sign==='SMITHY')detail('anvil',x+2.6,y+3.7);
  if(sign==='BAKERY'||sign==='HOTEL')detail('bench2',x+2.6,y+3.7);
});
TOWNSPOTS.forEach((t,i)=>{
  detail('windmill',t.x+17.5,t.y+6.5,true)||detail('windmill',t.x-17.5,t.y+6.5,true);
  if(i>1)for(const dx of[-16,-8,8,16])for(const dy of[-1.5,2.5])detail('post',t.x+dx+.5,t.y+dy);
  detail('cat',t.x-5.5,t.y-2.5);detail('dog',t.x+5.5,t.y+3.5);
});

function paintBit(k,v){
  const barrel=(x,y)=>{shape([x-8,y-18,x+8,y-18,x+9,y-9,x+8,y,x-8,y,x-9,y-9],'#8a5a30');for(const d of[-5,-1.5,2,5.5])line(x+d*.9,y-17,x+d,y-1,'#4a2c1488',.8);line(x-6,y-16,x-6.6,y-2,'#e0ac7066',1.6);line(x+6,y-16,x+6.6,y-2,'#2a160c55',2);
    for(const v of[13,5]){line(x-9,y-v,x+9,y-v,'#3a2a20',2);line(x-8,y-v-.8,x+2,y-v-.8,'#a89880',.6);for(const d of[-6,6])ell(x+d,y-v,.6,.6,'#c8b89a')}
    ell(x,y-18,8,3,'#a87444');ell(x,y-18,5.6,1.9,'#8a5a30');line(x-5,y-18,x+5,y-18,'#5a381c',.7);ell(x+2,y-18.4,1,.6,'#2a160c')};
  const crate=(x,y)=>{shape([x-9,y-15,x+9,y-15,x+9,y,x-9,y],'#b08048');line(x-9,y-15,x+9,y,'#6a4a28',2);line(x-9,y,x+9,y-15,'#6a4a28',2);shape([x-9,y-15,x-4,y-20,x+14,y-20,x+9,y-15],'#c89a5c');for(const d of[-3,3])line(x+d,y-15,x+d+5,y-20,'#7a5430',.8);
    line(x-8,y-14,x+8,y-14,'#e8c48866',1);for(const[a,b]of[[-7,-13],[7,-13],[-7,-2],[7,-2]])ell(x+a,y+b,.7,.7,'#2a1c10')};
  if(k==='barrels'){barrel(-9,0);barrel(9,3);barrel(0,-9)}
  else if(k==='crates'){crate(-10,2);crate(9,4);crate(-1,-13)}
  else if(k==='sacks'){for(const[x,y]of[[-9,0],[8,2],[0,-8]]){blob(x,y-7,10,8,'#d0b884');shape([x-3,y-14,x+3,y-14,x+5,y-19,x-5,y-19],'#d0b884');line(x-4,y-14,x+4,y-14,'#6a4a28',1.5)}}
  else if(k==='pots'){for(const x of[-10,3,14]){shape([x-5,-8,x+5,-8,x+3,0,x-3,0],'#b0603a');for(let i=0;i<4;i++){const px=x-4+i*2.7;line(x,-8,px,-14-(i%2)*3,'#4c6a2c',1.2);blob(px,-15-(i%2)*3,2.2,2,['#e85a70','#f4d040','#a878d0'][(v+i)%3],null)}}}
  else if(k==='mailbox'){limb(0,0,0,-18,'#5a3a20',3);shape([-9,-28,7,-28,11,-23,11,-18,-9,-18],['#a83a2c','#3a5a7a','#5a7a3a'][v]);line(7,-28,7,-36,'#3a2a20',1.5);shape([7,-36,13,-34,7,-32],'#f4d040')}
  else if(k==='cat'){const c=['#3a3230','#c8803a','#d8d0c0'][v];blob(0,-6,6,6,c);blob(1,-14,4.5,4,c);shape([-3,-16,-2,-21,1,-17],c);shape([2,-17,5,-21,6,-15],c);ell(0,-14,.8,.8,'#e8e050');ell(3,-14,.8,.8,'#e8e050')}
  else if(k==='dog'){const c=['#8a5a30','#c8b090','#4a3a30'][v];blob(-2,-7,9,6,c);blob(8,-13,5,4.5,c);shape([5,-17,4,-9,8,-13],'#3a2418');blob(12,-11,3,2.4,c);ell(9,-14,1,1,INK);ell(14,-11.5,1.4,1.2,INK);for(const x of[-6,3])limb(x,-4,x,0,c,2.5)}
  else if(k==='anvil'){shape([-6,0,6,0,4,-9,-4,-9],'#5a3a22');shape([-12,-16,10,-16,16,-14,8,-10,-8,-10],'#4a4a54')}
  else if(k==='bench2'){shape([-18,-10,18,-10,18,-6,-18,-6],'#a06c3c');line(-14,-6,-14,0,'#4a2e18',3);line(14,-6,14,0,'#4a2e18',3);for(const x of[-10,0,10])blob(x,-13,5,3.5,'#d89a48')}
  else if(k==='campfire'){for(let i=0;i<7;i++){const a=i/7*6.28;blob(Math.cos(a)*11,Math.sin(a)*5-1,3.5,2.8,'#7a746a')}limb(-8,0,8,-5,'#5a3418',4);limb(-8,-5,8,0,'#5a3418',4)}
  else if(k==='windmill'){for(const x of[-14,14])limb(x,0,x*.2,-70,'#6a4428',3);for(const y of[-22,-46]){const w=14*(1+y/88);line(-w,y,w,y,'#5a3a22',2);line(-w,y,w,y-14,'#5a3a22',1)}shape([-9,-70,9,-70,9,-75,-9,-75],'#8a5a30')}
  else{limb(0,0,0,-46,'#4a3420',3);line(0,-44,8,-44,'#4a3420',2);shape([4,-43,12,-43,11,-34,5,-34],'#f4d890')}
}
/* the moving part of each detail: a few cheap strokes on top of the cached picture */
function animate(d,x,y){
  const t=now+d.x*1.7+d.y;
  if(d.k==='cat'){const s=Math.sin(t*2.2)*5,c=['#3a3230','#c8803a','#d8d0c0'][d.v];g.strokeStyle=c;g.lineWidth=2.5;g.beginPath();g.moveTo(x-5,y-3);g.quadraticCurveTo(x-14,y-4,x-12+s,y-14);g.stroke()}
  else if(d.k==='dog'){const s=Math.sin(t*9)*(dist(P,d)<4?5:1.5);line(x-10,y-9,x-15+s,y-16,['#8a5a30','#c8b090','#4a3a30'][d.v],2.5)}
  else if(d.k==='campfire'){for(let i=0;i<3;i++){const h=10+Math.sin(t*11+i*2)*4;shape([x-6+i*6-4,y-3,x-6+i*6+Math.sin(t*7+i)*2,y-3-h,x-6+i*6+4,y-3],i===1?'#ffd040':'#f07020',null)}
    for(let i=0;i<3;i++){const u=(t*.45+i*.33)%1;ell(x+Math.sin(t+i*3)*4,y-18-u*30,2+u*6,2+u*5,`rgba(210,200,190,${.35*(1-u)})`)}ell(x,y-6,20,11,'#ff902022')}
  else if(d.k==='windmill'){const a0=t*(weather.k==='clear'?1.3:4);for(let i=0;i<6;i++){const a=a0+i*1.047;shape([x,y-78,x+Math.cos(a)*22,y-78+Math.sin(a)*22,x+Math.cos(a+.45)*20,y-78+Math.sin(a+.45)*20],'#c8c0ac')}blob(x,y-78,3,3,'#5a3a22')}
  else if(d.k==='anvil'){const u=(t*1.4)%1;if(u<.25)for(let i=0;i<5;i++){const a=3.4+i*.6,r=6+u*60;ell(x+Math.cos(a)*r,y-16+Math.sin(a)*r*.6,1.3,1.3,'#ffd050')}line(x+10,y-22-Math.abs(Math.sin(t*4.4))*12,x+20,y-30-Math.abs(Math.sin(t*4.4))*8,'#4a3420',2.5)}
  else if(d.k==='post'){if(time>18.3||time<6.5)ell(x+8,y-38,16+Math.sin(t*8),16+Math.sin(t*8),'#ffcf6a40')}
}

ITEMS.push((items,depth,vis)=>{
  const onScreen=(x,y)=>{const p=iso(x,y);return Math.abs(p.x-cam.x)<W/Z/2+260&&Math.abs(p.y-cam.y)<H/Z/2+260};
  if(onScreen(TUN_W,RAIL)){items.push({k:TUN_W+RAIL-1.6,f:()=>{hill(TUN_W,TUN_W-3.6);mouth(TUN_W,true)}});items.push({k:TUN_W+RAIL+2.6,f:()=>lantern(TUN_W+.3,RAIL+2.2)})}
  if(onScreen(TUN_E,RAIL)){items.push({k:TUN_E+RAIL+1.6,f:()=>{hill(TUN_E,TUN_E+3.6);mouth(TUN_E,false)}});items.push({k:TUN_E+RAIL+2.8,f:()=>lantern(TUN_E-.3,RAIL+2.2)})}
  for(const d of DETAILS)if(vis(d))items.push({k:depth(d),f:()=>{const p=iso(d.x,d.y);
    if(d.k!=='campfire')shadow(p.x,p.y,d.k==='windmill'?20:11,d.k==='windmill'?7:4);
    g.drawImage(sprite('bit_'+d.k+d.v,()=>paintBit(d.k,d.v)),p.x-48,p.y-100,96,120);animate(d,p.x,p.y)}});
});

/* a saved game may now sit inside a new building: step out to open ground */
const _restoreB=restore;restore=function(d){
  const ok=_restoreB(d);
  for(const e of[P,horse])if(!free(e.x,e.y,.25)){
    search:for(let r=1;r<9;r++)for(let a=0;a<6.28;a+=.4){const x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;if(free(x,y,.3)){e.x=x;e.y=y;break search}}
  }
  return ok;
};
