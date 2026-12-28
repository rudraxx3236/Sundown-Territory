'use strict';
/* Sundown Territory: more than one of everything. Each object picks a look from where it stands,
   so neighbours differ and the map is the same every visit. A look is stored as v = shade + 10 * style. */

const styleOf=(x,y,n,seed)=>hash(x*3|0,y*3|0,seed)*n|0;
const PROP_STYLES={rock:4,cactus:4,bush:4};
function propV(o){const n=PROP_STYLES[o.k];return (hash(o.x|0,o.y|0)*3|0)+(n?10*styleOf(o.x,o.y,n,1701):0)}

/* shared bits */
const vPost=(x,y0,y1,w=3.5,c='#6a4424')=>limb(x,y0,x,y1,c,w);
const vRing=(x,y,rx,ry,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.stroke()};
const vWheel=(x,y,r=9)=>{vRing(x,y,r,r+2,INK,4);vRing(x,y,r,r+2,'#8a5a30',2);for(let i=0;i<4;i++){const a=i*.785;line(x-Math.cos(a)*r,y-Math.sin(a)*(r+1),x+Math.cos(a)*r,y+Math.sin(a)*(r+1),'#8a5a30',1.4)}blob(x,y,2.5,2.5,'#4a2e18')};
const vBarrel=(x,y)=>{shape([x-8,y-18,x+8,y-18,x+9,y-9,x+8,y,x-8,y,x-9,y-9],'#8a5a30');for(const h of[13,5])line(x-9,y-h,x+9,y-h,'#3a2a20',2);ell(x,y-18,8,3,'#a87444');ell(x,y-18,5,1.8,'#8a5a30')};
const vCrate=(x,y,c='#b08048')=>{shape([x-9,y-15,x+9,y-15,x+9,y,x-9,y],c);line(x-9,y-15,x+9,y,'#6a4a28',2);shape([x-9,y-15,x-4,y-20,x+14,y-20,x+9,y-15],shade(c,.18))};

/* ----- rocks, cactus and brush ----- */
const STYLED={};
STYLED.rock=[null,
  (b,r)=>{ /* flat red sandstone, in layers */
    for(const[y,w,h,c]of[[2,25,9,'#8e4a30'],[-6,21,8,'#a85c3a'],[-13,17,8,'#bc7048']]){shape([-w,y-h,-w*.6,y-h-5,w*.7,y-h-5,w,y-h,w*.9,y,-w*.9,y+1],c,'#3c1c10',1.1);shape([-w,y-h,-w*.6,y-h-5,w*.7,y-h-5,w,y-h],shade(c,.28),null);line(-w*.8,y-h*.45,w*.7,y-h*.5,'#3c1c1088',1)}
    for(let i=0;i<6;i++)ell(r(i)*36-18,3+r(i+9)*4,1.5+r(i+20),1,'#a85c3a')},
  (b,r)=>{ /* a heap of round grey boulders */
    for(const[x,y,rx,ry]of[[-12,-7,11,10],[9,-9,13,12],[-1,-19,9,9],[18,1,6,5],[-20,3,5,4]]){const c=['#8a8880','#7e7a74','#96918a'][b];blob(x,y,rx,ry,c,'#2a241e');blob(x-rx*.25,y-ry*.3,rx*.55,ry*.45,shade(c,.25),null);line(x+rx*.1,y-ry*.1,x+rx*.5,y+ry*.45,'#3a342c99',.9);ell(x-rx*.35,y-ry*.75,3,1.3,'#8c9250aa')}},
  (b,r)=>{ /* a standing spire */
    const c=['#9a6444','#8e5a40','#a87050'][b];shape([-13,3,-11,-20,-6,-28,-7,-42,1,-52,8,-40,6,-30,12,-20,15,2,2,7],c,'#341a0e',1.1);shape([-11,-20,-6,-28,-7,-42,1,-52,0,-32,-4,-12,-6,3,-13,3],shade(c,.26),null);shape([8,-40,6,-30,12,-20,15,2,2,7,3,-16],shade(c,-.28),null);
    for(const y of[-12,-26,-38])line(-9,y,10,y+3,'#3c1c1077',1);blob(17,2,6,4,shade(c,-.08));blob(-18,4,4,3,c)}];
STYLED.cactus=[null,
  (b,r)=>{ /* prickly pear */
    for(const[x,y,rx,ry]of[[-2,-9,9,11],[-13,-19,7,9],[9,-21,8,10],[-6,-32,6,8],[14,-35,5,7],[13,-6,7,8]]){blob(x,y,rx,ry,b===1?'#6a8a48':'#5e8a50','#24361c');ell(x-rx*.3,y-ry*.3,rx*.35,ry*.4,'#8cb06a88');for(let i=0;i<6;i++)ell(x+(r(i+x)-.5)*rx*1.4,y+(r(i+y)-.5)*ry*1.4,.7,.7,'#f4ecc0')}
    for(const[x,y]of[[-13,-28],[9,-31],[14,-42],[-6,-40]]){ell(x,y,2.4,3,b===2?'#f4c430':'#d8406a');ell(x,y-1,1,1,'#ffe07a')}},
  (b,r)=>{ /* organ pipe */
    for(const[x,h]of[[-14,30],[-6,46],[3,38],[11,52],[18,24]]){limb(x,0,x+(x<0?-1.5:1.5),-h,'#4f7a48',7);line(x-1.5,-3,x-.5,-h+2,'#8ab070',1.2);line(x+2,-3,x+2.5,-h+2,'#30502c',1.2);for(let y=-6;y>-h;y-=7)line(x-4,y,x-6,y-2,'#e8dcae',.8);if((x+b)%3===0)ell(x+(x<0?-1.5:1.5),-h-3,2.5,2,'#f0e0e8')}},
  (b,r)=>{ /* cholla */
    limb(0,0,0,-26,'#7a5a3a',4);const arm=(x1,y1,x2,y2)=>{limb(x1,y1,x2,y2,'#7a5a3a',2.5);for(let i=0;i<9;i++){const x=x2+(r(i+x2)-.5)*9,y=y2+(r(i+y2+40)-.5)*9;blob(x,y,3.4,3,['#b8b878','#c8c48a','#a4a868'][i%3],null);line(x,y,x+(r(i)-.5)*7,y-3,'#f4ecc0',.7)}};
    arm(0,-12,-15,-24);arm(0,-18,14,-31);arm(0,-24,-7,-42);arm(0,-26,6,-46);arm(0,-8,13,-13)}];
STYLED.bush=[null,
  (b,r)=>{ /* silver sage */
    for(let i=0;i<14;i++){const x=(r(i)-.5)*36,y=-7-r(i+5)*19;line(x*.25,0,x,y,'#6a5a44',1.2);for(let k=0;k<5;k++)ell(x+(r(i*7+k)-.5)*9,y+(r(i*11+k)-.5)*8,2.4,1.6,['#8a9a86','#a4b49c','#c0ccb4'][k%3])}},
  (b,r)=>{ /* dry tumbleweed scrub */
    ell(0,-13,19,14,'#6a4c2455');for(let i=0;i<46;i++){const a=r(i)*6.28,c=r(i+50)*6.28;line(Math.cos(a)*18,-13+Math.sin(a)*13,Math.cos(c)*15,-13+Math.sin(c)*11,['#8a6a34','#b09050','#d0b070'][i%3],.9)}},
  (b,r)=>{ /* rabbitbrush in flower */
    for(let i=0;i<10;i++)line(0,0,(r(i)-.5)*32,-8-r(i+5)*16,'#5c4a26',1.2);for(let i=0;i<40;i++){const a=r(i)*7,d=Math.sqrt(r(i+40));blob(Math.cos(a)*d*16,-12+Math.sin(a)*d*11,3.4,2.6,i%2?'#5e6e30':'#77863c',null)}
    for(let i=0;i<26;i++){const a=r(i+90)*7,d=Math.sqrt(r(i+130));ell(Math.cos(a)*d*16,-15+Math.sin(a)*d*9,2,1.5,['#f4c830','#ffdc50','#e8a820'][i%3])}}];
const _plantVary=paintPlant;paintPlant=function(k,v){
  const s=v/10|0,b=v%10;
  if(s&&STYLED[k])return STYLED[k][s](b,i=>hash(v,i,1709));
  _plantVary(k,b);
};

/* ----- yard and trail furniture ----- */
const EX={
  lamp:[null,
    ()=>{vPost(0,0,-50,4,'#2a2a30');blob(0,-1,6,3,'#4a4a54');g.strokeStyle='#2a2a30';g.lineWidth=2.4;g.beginPath();g.moveTo(0,-50);g.quadraticCurveTo(9,-60,9,-50);g.stroke();shape([4,-50,14,-50,12,-38,6,-38],'#f4d890');line(9,-50,9,-38,'#2a2a30',1);shape([3,-50,9,-55,15,-50],'#2a2a30');ell(9,-37,2,1.5,'#2a2a30')},
    ()=>{vPost(0,0,-44,6,'#7a5434');for(const y of[-12,-30])line(-4,y,4,y,'#3a2414',2);limb(-3,-42,15,-52,'#6a4424',3.5);line(9,-49,9,-48,'#2a1c10',1);shape([5,-48,13,-48,14,-40,4,-40],'#ffdc90');shape([4,-48,9,-53,14,-48],'#8a3424');line(4,-40,14,-40,'#2a1c10',2)}],
  wagon:[null,
    ()=>{vWheel(-10,-14);vWheel(22,-4);shape([-28,-24,14,-6,32,-16,-10,-34],'#5a381e');for(const[x,y]of[[-12,-24],[2,-18],[16,-18]])vBarrel(x,y);shape([-28,-24,14,-6,14,-18,-28,-36],'#5a7a4a');shape([14,-6,32,-16,32,-28,14,-18],'#42603a');for(const t of[.2,.5,.8])line(-28+42*t,-24+18*t,-28+42*t,-36+18*t,'#2a3a22',1.4);vWheel(-20,-8);vWheel(12,6);limb(-28,-20,-44,-10,'#6a4428',3)},
    ()=>{vWheel(-10,-14);vWheel(22,-4);shape([-28,-24,14,-6,32,-16,-10,-34],'#8a5a34');for(let i=0;i<34;i++){const t=hash(i,3,77),x=-24+t*44+hash(i,4,77)*8,y=-30+t*16-hash(i,5,77)*14;line(x,y,x+7,y-3,i%2?'#f4da84':'#c89a38',2)}shape([-28,-24,14,-6,14,-16,-28,-34],'#a87444');shape([14,-6,32,-16,32,-26,14,-16],'#70482a');for(let t=0;t<=1;t+=.25)vPost(-28+42*t,-22+18*t,-38+18*t,2.4);vWheel(-20,-8);vWheel(12,6);limb(-28,-20,-44,-10,'#6a4428',3)}],
  hay:[null,
    ()=>{shape([-20,0,-17,-16,-9,-27,0,-34,10,-26,18,-15,20,0,0,6],'#d0a43c','#4a3008');shape([0,-34,10,-26,18,-15,20,0,4,5],'#a87e2c',null);for(let i=0;i<44;i++){const y=-hash(i,1,78)*30,x=(hash(i,2,78)-.5)*(34+y);line(x,y+2,x+3,y-4,i%2?'#f4da84':'#8a6420',1)}vPost(0,-32,-40,2)},
    ()=>{for(const[x,y]of[[-10,0],[10,5],[0,-13]]){shape([x-11,y-12,x+8,y-12,x+8,y,x-11,y],'#d8b450');shape([x-11,y-12,x-6,y-17,x+13,y-17,x+8,y-12],'#ecd070');shape([x+8,y-12,x+13,y-17,x+13,y-5,x+8,y],'#a88430');for(const u of[-5,2])line(x+u,y-12,x+u,y,'#6a3418',1.4)}limb(18,4,24,-30,'#7a5030',2);for(const d of[-3,0,3])line(24+d,-30,24+d*1.4,-39,'#5a5a64',1.4)}],
  trough:[null,
    ()=>{shape([-22,-6,8,9,8,-4,-22,-19],'#948c80');shape([8,9,22,2,22,-11,8,-4],'#6e675e');shape([-22,-19,8,-4,22,-11,-8,-26],'#b0a898');shape([-17,-19,8,-7,17,-11,-8,-23],'#4c8a9c',null);line(-10,-19,2,-13,'#d8f4f8',1.4);for(const t of[.33,.66])line(-22+30*t,-6+15*t,-22+30*t,-19+15*t,'#5a544c',1);ell(-18,-4,4,2,'#6a7a34')},
    ()=>{for(const x of[-12,13]){shape([x-10,-14,x+10,-14,x+8,1,x-8,1],'#8a5a30');for(const y of[-10,-3])line(x-9,y,x+9,y,'#3a2a20',2);ell(x,-14,10,4,'#a87444');ell(x,-14,7.5,2.8,'#4c8a9c');line(x-4,-14,x+2,-15,'#d8f4f8',1)}}],
  hitch:[null,
    ()=>{for(const x of[-18,18])vPost(x,x*.5,x*.5-20,6);for(const h of[17,9])limb(-20,-10-h,20,10-h,'#8a5c34',3);g.strokeStyle='#c8a868';g.lineWidth=1.8;g.beginPath();g.arc(-5,-15,5,0,7);g.stroke();line(-5,-10,-2,-3,'#c8a868',1.4)},
    ()=>{for(const x of[-17,17]){vPost(x,x*.5,x*.5-14,5,'#8a8478');ell(x,x*.5-14,3,1.8,'#b0a898');vRing(x,x*.5-10,2.6,3,'#2a2a30',1.6)}g.strokeStyle='#4a4038';g.lineWidth=1.8;g.beginPath();g.moveTo(-17,-19);g.quadraticCurveTo(0,4,17,-2);g.stroke()}],
  sign:[null,
    ()=>{for(const x of[-17,14])vPost(x,0,-42,4);shape([-20,-40,18,-40,18,-14,-20,-14],'#8a5a30');for(const[x,y,a]of[[-16,-37,0],[-3,-35,2],[8,-38,1]]){shape([x,y,x+9,y+a,x+9,y+14+a,x,y+14],'#eadcb8',null);ell(x+4.5,y+5,2.4,2.6,'#6a4a30');for(const d of[10,12])line(x+2,y+d,x+7,y+d,'#6a4a30',.8)}shape([-24,-42,-1,-50,22,-42],'#7a3428')},
    ()=>{shape([-12,0,-12,-26,-6,-33,6,-33,12,-26,12,0,0,4],'#a49c8e','#33302a');shape([6,-33,12,-26,12,0,4,3],'#7c756a',null);for(const y of[-22,-16,-10])line(-8,y,6,y+1,'#4a443c',1.4);ell(-6,-2,6,2.4,'#6a7a34')}],
  yucca:[null,
    r=>{for(let i=0;i<17;i++){const a=3.35+i/16*2.75,l=16+r(i)*10,x=Math.cos(a)*l,y=-6+Math.sin(a)*l;shape([-3,-4,x,y,3,-4],['#6a9484','#82aa98','#5a8070'][i%3],'#2a3c34',.8);ell(x,y,1,1,'#5a3020')}},
    r=>{for(let i=0;i<30;i++){const a=3.25+r(i)*2.9,l=11+r(i+30)*18;line(0,-10,Math.cos(a)*l,-10+Math.sin(a)*l,i%3?'#8a7a3c':'#c8b468',1.2)}blob(0,-6,7,5,'#6a5a2c');for(const x of[-5,3,8]){line(x*.3,-14,x,-36,'#b09a54',1.2);for(let i=0;i<4;i++)ell(x+(r(i+x)-.5)*4,-36-i*2.4,1.4,1.8,'#d8c070')}}],
  stump:[null,
    r=>{limb(-18,2,14,-8,'#6a4428',11);ell(14,-8,4.5,6,'#c89a64');for(const s of[3,1.4])vRing(14,-8,s*.8,s,'#8a6036',.8);for(let i=0;i<8;i++)ell(-16+i*4,-4-i*1.2+r(i)*3,3,1.8,'#5c7a34aa');limb(-6,-5,-10,-17,'#6a4428',3);for(const x of[18,22]){line(x,3,x,-2,'#e8dcc0',1.6);ell(x,-3,2.6,1.6,'#c0432c')}},
    r=>{shape([-10,0,-8,-11,8,-11,10,0,3,4,-4,3],'#7a5030');ell(0,-11,8.5,4.2,'#c89a64');limb(1,-12,13,-33,'#a87448',2.4);shape([-4,-17,4,-15,5,-8,-6,-10],'#8a909a');line(-6,-10,4,-8,'#d8dce4',1);for(let i=0;i<7;i++)shape([-20+r(i)*9,3-i,-13+r(i)*9,1-i,-12+r(i)*9,5-i],'#d8b074',null)}],
  bones:[null,
    ()=>{vPost(0,0,-22,4);shape([-7,-34,7,-34,5,-24,2,-17,-2,-17,-5,-24],'#eee4cc');g.strokeStyle='#d8ccae';g.lineWidth=2.6;for(const d of[-1,1]){g.beginPath();g.moveTo(d*6,-32);g.quadraticCurveTo(d*18,-33,d*16,-42);g.stroke()}for(const d of[-3,3])ell(d,-29,1.8,2.2,'#2a1c10');ell(0,-20,1.4,1,'#2a1c10')},
    r=>{for(let i=0;i<5;i++){g.strokeStyle='#e8dcc0';g.lineWidth=2.4;g.beginPath();g.moveTo(-14+i*7,2-i);g.quadraticCurveTo(-20+i*7,-20+i,-8+i*6,-20+i);g.stroke()}limb(-18,3,17,-4,'#e8dcc0',2.4);blob(20,0,6,5,'#eee4cc');ell(22,-1,1.6,1.6,INK);for(let i=0;i<6;i++)line(r(i)*40-20,4,r(i)*40-18,-3,'#8a7a3c',1)}]
};
EX.barrelcactus=[null,null,
  (r)=>{for(const[x,y,s]of[[-10,0,.8],[2,3,1],[12,-2,.65]]){blob(x,y-8*s,8*s,10*s,'#6a8a4c');for(const d of[-4,0,4])line(x+d*s,y-1,x+d*s*.6,y-17*s,'#3c5a30',1);for(let i=0;i<14;i++)line(x+(r(i)-.5)*14*s,y-r(i+9)*17*s,x+(r(i)-.5)*19*s,y-r(i+9)*19*s,'#e8c880',.7);ell(x,y-18*s,4*s,2*s,'#e0506a')}}];
const _extraVary=paintExtra;paintExtra=function(k,v){
  const s=v/10|0,b=v%10;
  if(s&&EX[k]&&EX[k][s])return EX[k][s](i=>hash(v,i,1711),b);
  _extraVary(k,b);
};

/* ----- town square and yards ----- */
const SC={
  well:[null,
    ()=>{shape([-18,0,4,11,22,1,0,-10],'#8a623c');for(const t of[.33,.66])line(-18+18*t,-10*t,4+18*t,11-10*t,'#4a3018',1);vPost(-2,0,-30,7,'#5a5a66');ell(-2,-31,5,3,'#7a7a88');limb(-2,-24,12,-19,'#4a4a56',3);limb(-4,-30,-17,-42,'#4a4a56',2.5);ell(-18,-43,3,3,'#8a3424');vBarrel(14,5);line(12,-18,13,-13,'#8fd0e0',2)},
    ()=>{blob(0,-2,16,9,'#a8785a');shape([-16,-2,-16,-13,16,-13,16,-2,0,7],'#b0603c');for(const y of[-8,-3])line(-15,y,15,y,'#e8c8a8',.8);for(let i=-10;i<14;i+=7)line(i,-12,i,0,'#e8c8a8',.8);blob(0,-13,16,8,'#2a3a48');for(const[x,y]of[[-15,-8],[15,-8],[0,0]])limb(x,y,0,-52,'#6a4428',3);ell(0,-40,5,5,'#4a3420');line(0,-40,0,-24,'#c8b080',1);shape([-5,-25,5,-25,4,-16,-4,-16],'#7a5432');line(-5,-22,5,-22,'#3a2a20',1.4)}],
  bench:[null,
    ()=>{for(const x of[-13,13]){blob(x,-3,5,5,'#8a5a30');ell(x,-3,2.4,2.4,'#d8a86c')}shape([-20,-12,20,-12,20,-6,-20,-6],'#7a5030');shape([-20,-12,-18,-15,22,-15,20,-12],'#b48450');for(const x of[-9,4,13])line(x,-11,x+3,-7,'#4a2e18',1)},
    ()=>{for(const x of[-17,17]){g.strokeStyle='#2a2a30';g.lineWidth=2.4;g.beginPath();g.moveTo(x-3,3);g.quadraticCurveTo(x+3,-10,x,-22);g.stroke();line(x-4,-9,x+4,-9,'#2a2a30',2);line(x+4,-9,x+5,2,'#2a2a30',2)}for(const y of[-21,-16,-10])shape([-18,y,18,y,18,y+3.5,-18,y+3.5],'#3f6a4a')}],
  stall:[null,
    b=>{vWheel(-14,-7,7);vWheel(15,-7,7);shape([-24,-20,24,-20,21,-8,-21,-8],'#3f6a6a');for(let i=0;i<18;i++)blob(-19+(i%9)*4.8,-22-(i/9|0)*4,3.2,3,['#e8a020','#e04028','#f4d040'][(i+b)%3]);limb(24,-18,36,-8,'#6a4428',2.5);vPost(0,-22,-44,2);shape([-22,-42,0,-55,22,-42],['#c0392b','#d8a83a','#4a6a9a'][b]);for(let i=0;i<6;i++)blob(-18+i*7.2,-42,4,2.6,'#f0e4c4',null)},
    b=>{for(const x of[-23,23])vPost(x,0,-42,3);shape([-28,-44,28,-44,24,-34,-24,-34],['#8a3a5a','#5a7a3a','#a85a28'][b]);for(let i=-20;i<24;i+=8)line(i,-43,i-1,-35,'#f0e4c4',2);shape([-24,-15,24,-15,24,0,-24,0],'#7a5432');shape([-24,-15,-20,-19,28,-19,24,-15],'#c8a064');for(let i=0;i<5;i++){const x=-18+i*9;shape([x-3,-18,x+3,-18,x+4,-24,x+1,-27,x-1,-27,x-4,-24],['#b0603a','#6a8a8a','#c89050'][(i+b)%3])}for(let i=0;i<4;i++){const x=-20+i*11;shape([x,-13,x+8,-13,x+8,-3,x,-3],['#a83a2c','#3a5a7a','#d8b060','#5a7a3a'][(i+b)%4],null)}}]
};
const _sceneVary=paintScene;paintScene=function(k,v){
  const s=v/10|0,b=v%10;
  if(s&&SC[k])return SC[k][s](b);
  _sceneVary(k,b);
};

/* ----- goods, graves and mills ----- */
const BIT={
  barrels:[null,()=>{vBarrel(-11,0);shape([-2,-14,18,-9,18,3,-2,-2],'#8a5a30');ell(18,-3,4.5,6.5,'#a87444');for(const x of[3,11])line(x,-13+x*.12,x,0+x*.12,'#3a2a20',2)},
    ()=>{vBarrel(-9,2);vBarrel(9,2);vBarrel(0,-15);shape([-16,-2,-2,-2,-2,4,-16,4],'#e8dcc0',null);line(-13,1,-5,1,'#6a2a1a',1.6)}],
  crates:[null,()=>{vCrate(-9,3,'#a06c40');vCrate(-9,-12,'#c09058');vCrate(-9,-27,'#a87848');vCrate(10,5)},
    ()=>{vCrate(-10,1,'#6a7a4a');vCrate(10,5,'#6a7a4a');vBarrel(1,-9);for(const x of[-13,7])line(x,-6,x+6,-6,'#f0e4c4',2)}],
  sacks:[null,()=>{vCrate(9,3);for(const[x,y]of[[-10,1],[-9,-10],[10,-14]]){blob(x,y-6,11,7,'#c0a070');line(x-6,y-6,x+6,y-6,'#8a6a40',1.2)}},
    ()=>{for(const[x,y]of[[-10,0],[10,3]]){blob(x,y-8,9,10,'#d8c090');ell(x,y-16,7,3,'#8a6a40');for(let i=0;i<9;i++)ell(x-5+i*1.3,y-17-(i%3),1.6,1.3,x<0?'#e8c040':'#8a4a28')}shape([0,-6,8,-14,11,-11,3,-4],'#9a9aa4')}],
  grave:[null,()=>{ell(1,3,13,5,'#6a3c2066');shape([-9,1,-9,-19,-5,-25,5,-25,9,-19,9,1],'#a8a094','#33302a');shape([3,-25,9,-19,9,1,3,2],'#807a70',null);line(0,-21,0,-10,'#4a443c',1.6);line(-4,-18,4,-18,'#4a443c',1.6);for(let i=0;i<5;i++)ell(-8+i*4,4+(i%2)*2,2,1.5,'#8a7a6c');ell(11,3,2,1.8,'#e85a70')},
    ()=>{for(const[x,y,r]of[[-8,2,6],[2,3,7],[11,1,5],[-3,-4,6],[6,-5,5],[1,-11,4.5]])blob(x,y,r,r*.75,'#8a8074');limb(1,-13,1,-30,'#7a5a3a',2.5);limb(-5,-25,7,-25,'#7a5a3a',2.5);vRing(1,-27,4,4,'#c8a868',1.2)}],
  signpost:[null,()=>{for(const[x,y]of[[-6,2],[4,3],[0,-2]])blob(x,y,6,4,'#8a8074');vPost(0,-2,-42,4);shape([-19,-42,17,-42,24,-36,17,-30,-19,-30],'#d0b078');for(const y of[-39,-34])line(-14,y,11,y,'#4a2a14',1.4)},
    ()=>{vPost(-12,0,-44,4.5);limb(-14,-42,17,-42,'#6a4424',3);for(const x of[-4,13])line(x,-42,x,-34,'#2a1c10',1);shape([-7,-34,16,-34,16,-19,-7,-19],'#a87c48');shape([-4,-31,13,-31,13,-22,-4,-22],'#e8d4a0',null);line(-1,-28,10,-28,'#4a2a14',1.4);line(1,-25,8,-25,'#4a2a14',1.4)}],
  woodpile:[null,()=>{for(const x of[-18,18])vPost(x,2,-28,3.5);for(let row=0;row<5;row++)for(let i=0;i<6;i++){const x=-13+i*5.4+(row%2)*2,y=-2-row*5;blob(x,y,3,2.9,'#8a5a30');ell(x,y,1.7,1.6,'#d8b074')}shape([-21,-28,-15,-33,23,-33,18,-28],'#7a5434')},
    ()=>{for(const d of[[-16,2,8,-14],[-8,4,0,-18],[16,2,-7,-14]])limb(...d,'#7a5030',4);for(let i=0;i<5;i++){const x=-14+i*7;ell(x,3,3.2,2.6,'#d8b074')}blob(19,4,7,5,'#6a4424');ell(19,1,6,2.6,'#c89a64');limb(19,0,27,-15,'#a87448',2);shape([23,-17,32,-13,29,-9,22,-13],'#8a909a')}],
  windmill:[null,
    ()=>{shape([-17,0,-9,-70,9,-70,17,0,0,7],'#a49a8a','#33302a',1.1);shape([3,-70,9,-70,17,0,4,5],'#7e766a',null);for(let y=-8;y>-68;y-=9){const w=17-(-y)*.11;line(-w,y,w,y+2,'#5a544a',.8);for(let x=-w+4;x<w;x+=9)line(x+((y/9|0)&1?4:0),y,x+((y/9|0)&1?4:0),y-9,'#5a544a',.7)}shape([-4,3,-4,-12,4,-12,4,4],'#4a2e18');shape([-11,-70,0,-82,11,-70],'#8a3a28')},
    ()=>{for(const x of[-15,15])line(x,0,x*.15,-74,'#5a5e68',2.4);line(0,6,0,-74,'#484c56',2);for(let i=0;i<5;i++){const y=-i*14,w=15*(1-i*14/90),w2=15*(1-(i+1)*14/90);line(-w,y,w2,y-14,'#7a808c',1);line(w,y,-w2,y-14,'#7a808c',1);line(-w,y,w,y,'#7a808c',1.2)}shape([-8,-70,8,-70,8,-74,-8,-74],'#5a5e68');vBarrel(18,8)}]
};
const _bitVary=paintBit;paintBit=function(k,v){
  const s=v/10|0,b=v%10;
  if(s&&BIT[k])return BIT[k][s](b);
  _bitVary(k,b);
};

/* hand out the looks */
for(const[list,table,seed]of[[EXTRAS,EX,1721],[SCENE,SC,1723],[DETAILS,BIT,1733]])for(const o of list)if(table[o.k])o.v=o.v%10+10*styleOf(o.x,o.y,table[o.k].length,seed);
sprites.clear();

/* field fences: rails, pickets, wire or dry stone, one kind to a field */
function paintFence(s,p){
  const kind=hash(s.y*3|0,(s.x/14)|0,1741)*4|0;
  posed(`fn|${kind}`,[16,32,64,62],()=>fenceShape(kind),p.x,p.y);
}
function fenceShape(kind){
  const p={x:0,y:0},q={x:32,y:16},at=(t,h)=>[p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t-h];
  if(kind===0){line(p.x,p.y,p.x,p.y-16,'#5a3a22',4);for(const h of[12,6])line(...at(0,h),...at(1,h),'#8a6440',2.5)}
  else if(kind===1){for(const h of[11,5])line(...at(0,h),...at(1,h),'#a89878',2);for(let i=0;i<5;i++){const[x,y]=at(i/5,0);shape([x-2,y,x-2,y-14,x,y-17,x+2,y-14,x+2,y],'#e4d8bc','#4a3a28',.8)}}
  else if(kind===2){line(p.x,p.y,p.x+1,p.y-18,'#6a5240',3.5);for(const h of[15,10,5]){line(...at(0,h),...at(1,h),'#4a4a52',.9);for(const t of[.25,.55,.85]){const[x,y]=at(t,h);line(x-2,y-2,x+2,y+2,'#4a4a52',.9)}}}
  else{for(let row=0;row<2;row++)for(let i=0;i<5;i++){const[x,y]=at((i+row*.5)/5,3+row*6);blob(x,y,5.5,3.8,['#948a7c','#807668','#a89c8a'][(i+row)%3],'#3a3228')}}
}
