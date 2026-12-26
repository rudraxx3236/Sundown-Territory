'use strict';
/* Sundown Territory: the wider world. New towns, regions, wildlife and work. */
Object.assign(P,{gold:0,found:0,heists:0,talked:0});
for(const k of['gold','found','heists','talked']){KEYS.push(k);FRESH[k]=0}

/* ----- Iron Creek and outposts ----- */
function clearArea(x,y,w,h){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){const n=j*N+i;if(props[n]){props[n]=undefined;solid[n]=0}}}
function raise(x,y,w,h,z,wall,roof,sign,use){
  clearArea(x-1,y-1,w+2,h+3);const b={x,y,w,h,z,wall,roof,sign,use,door:{x:x+w/2,y:y+h+.6}};
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){solid[j*N+i]=2;tile[j*N+i]=3}
  buildings.push(b);return b;
}
clearArea(84,28,18,18);
raise(85,29,5,4,70,'#4f6a8a','#2e3a4c','SALOON','saloon');
const bank=raise(95,29,4,4,80,'#cfc4a8','#4a4038','BANK','bank');
raise(85,39,4,3,56,'#8a6a46','#5a3a26','GENERAL','store');
raise(95,39,4,4,58,'#7a4a3a','#3c2a20','ASSAY','assay');
raise(64,80,3,3,50,'#7a5636','#4a3222','BAIT','bait');
raise(27,95,3,3,48,'#5a5a3c','#38402a','SHACK','shack');
raise(94,91,4,3,56,'#8a5c3c','#e4e8ec','LODGE','saloon');

/* ----- places worth finding ----- */
const PLACES=[
  ['Sundown',36,36,9],['Holloway Ranch',51,23,7],['Iron Creek',92,36,10],['Old Gold Mine',104,54,6],
  ['Mirror Lake',65,83,11],['Blackwater Marsh',24,96,13],['Pinecrest Timber',92,92,14],['Stone Circle',62,8,5],['Wrecked Wagon Train',80,62,6]
];
const MINE={x:104.5,y:54.5},COACH=[{n:'Sundown',x:33,y:37.5},{n:'Iron Creek',x:89,y:37.5},{n:'Mirror Lake',x:68,y:80.5},{n:'Pinecrest Lodge',x:92,y:94.5}];
const SITES=[];
function site(k,x,y,block){const i=(y|0)*N+(x|0);if(solid[i]===2)return;props[i]=undefined;solid[i]=block?1:0;SITES.push({k,x,y})}
site('mine',104.5,53.5,true);for(const[x,y]of[[102,54],[106,56],[103,57]])site('orecart',x+.5,y+.5,true);
for(let i=0;i<8;i++)site('menhir',Math.floor(62+Math.cos(i*.785)*3.4)+.5,Math.floor(8+Math.sin(i*.785)*3.4)+.5,true);
for(const[x,y]of[[78,61],[81,63],[83,60]])site('wreck',x+.5,y+.5,true);
for(const c of COACH)site('coach',c.x,c.y,false);
for(let i=0;i<9;i++)site('dock',65.5,80.5+i*.9,false);
for(const[x,y]of[[97,96],[100,88],[88,99]])site('snowman',x+.5,y+.5,true);
for(const[x,y]of[[25,98],[31,93],[20,90],[33,101],[14,93]])site('willow',x+.5,y+.5,true);
for(const x of[84.5,90.5,93.5,99.5])for(const y of[34.3,38.6])site('lamppost',x,y,false);

/* ----- wildlife ----- */
const WILD={bear:{hp:220,sp:3.7,dmg:24,see:8},gator:{hp:130,sp:2.6,dmg:20,see:6}};
function wild(kind,cx,cy,r){
  for(let i=0;i<30;i++){const x=cx+R(-r,r),y=cy+R(-r,r);if(free(x,y,.6)&&Math.hypot(x-P.x,y-P.y)>11){beasts.push(person(x,y,{kind,hp:WILD[kind].hp,bite:0,own:true}));return}}
}
for(let i=0;i<4;i++)wild('bear',92,92,16);for(let i=0;i<5;i++)wild('gator',24,96,16);
const critters=[];
for(const[cx,cy,n]of[[37,35,6],[92,37,5],[51,24,4]])for(let i=0;i<n;i++)critters.push(person(cx+R(-4,4),cy+R(-2,3),{kind:i%3===2?'pig':'hen',base:{x:cx,y:cy}}));

/* ----- talk ----- */
const LINES=['"Trains run heavy with payroll. Not that I\'d know."','"Iron Creek\'s bank has more locks than sense."','"Bears up in Pinecrest. Bring the repeater."',
  '"Something big lives in Blackwater. It isn\'t friendly."','"Old-timer says there\'s still colour in that mine."','"The fish in Mirror Lake fight like mules."',
  '"Coach stops will take you anywhere for ten dollars."','"Stones up north have stood longer than the town."'];

/* ----- interactions ----- */
function assayShop(){
  const v=P.gold*22;
  menu(`<h2>Assay Office</h2><p>You carry <b>${P.gold}</b> gold nuggets. They fetch $22 each.</p>`,[[`Sell gold ($${v})`,()=>{P.money+=v;P.gold=0;beep(990,.3);save();assayShop()},!P.gold],['Leave',close]]);
}
function baitShop(){menu('<h2>Lakeside Bait</h2><p>"Cast from the dock or any shore."</p>',[['Sit a spell (restore health)',()=>{P.hp=P.maxHp;close()}],['Buy a tonic ($12)',buy(12,()=>P.tonic++,baitShop),P.money<12],['Leave',close]])}
function shack(){menu('<h2>Marsh Shack</h2><p>A hermit stirs a black pot. "Gator stew keeps a body going."</p>',[['Eat a bowl ($6)',buy(6,()=>{P.hp=P.maxHp;P.st=P.fo=100},shack),P.money<6],['Buy 3 dynamite ($15)',buy(15,()=>P.dyn+=3,shack),P.money<15],['Leave',close]])}
function bankMenu(){
  menu('<h2>Iron Creek Bank</h2><p>The teller eyes your gun belt. The vault door stands half open.</p>',[
    ['Rob the vault',()=>{
      P.riding=false;const v=220+(Math.random()*180|0);P.money+=v;P.heists++;M2.heist=90;close();crime(120,`You grabbed $${v}!`);
      for(const[x,y]of[[90,35],[99,35],[93,44],[88,37]])if(free(x,y,.4))foes.push(person(x,y,{law:true,hp:80,max:80,coat:'#2f4866',hat:'#1b2838',alert:true,cool:1.5,kind:x>95?'shotgun':'pistol'}));save();
    },M2.heist>0],['Leave',close]]);
}
const M2={heist:0,dig:0};
function mine(){
  if(M2.dig>0)return toast('Catch your breath first');
  M2.dig=2.5;noise(.3,1200,.4);
  const r=Math.random();
  if(r<.5){const n=r<.1?3:1;P.gold+=n;toast(`Struck gold: ${n} nugget${n>1?'s':''}`);beep(1100,.3)}else toast('Only rock this time');
  for(let i=0;i<10;i++)parts.push({x:MINE.x,y:MINE.y,z:12,vx:R(-1.5,1.5),vy:R(-1.5,1.5),vz:R(8,34),t:.7,max:.7,r:3,c:'150,125,105'});
  if(Math.random()<.12)wild('bear',104,58,4);
}
function coachMenu(here){
  menu(`<h2>Stagecoach: ${here.n}</h2><p>Fare is $10. You have $${P.money}.</p>`,[...COACH.filter(c=>c!==here).map(c=>[`Ride to ${c.n}`,()=>{
    P.money-=10;P.x=c.x;P.y=c.y+1;horse.x=c.x+1.4;horse.y=c.y+1.2;P.riding=false;time=(time+2)%24;shots=[];foes=foes.filter(f=>!f.law);close();toast(c.n)},P.money<10||P.wanted>0||!!M]),['Leave',close]]);
}
const _int4=interaction;interaction=function(){
  if(!P.riding){
    for(const b of buildings){const f={bank:bankMenu,assay:assayShop,bait:baitShop,shack}[b.use];if(f&&dist(P,b.door)<1.6)return{text:'Enter '+b.sign.toLowerCase(),fn:f}}
    if(dist(P,MINE)<1.8)return{text:'Dig for gold',fn:mine};
  }
  const c=COACH.find(c=>dist(P,c)<1.5);if(c&&!P.riding)return{text:'Take the stagecoach',fn:()=>coachMenu(c)};
  const a=_int4();if(a)return a;
  const t=!P.riding&&folk.find(f=>!f.alert&&dist(f,P)<1.2);
  if(t)return{text:'Greet',fn:()=>{toast(LINES[P.talked++%LINES.length])}};
  return null;
};
for(let i=0;i<6;i++)folk.push(person(86+i*2.3,35+(i%2)*2.4,{coat:FOLKC[(i+2)%5][0],hat:FOLKC[(i+2)%5][1],hp:50}));
/* fishing line should reach whichever water is closest */
const _cast=cast;cast=function(){_cast();for(const[dx,dy]of[[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]])if(tile[clamp((P.y+dy)|0,0,N-1)*N+clamp((P.x+dx)|0,0,N-1)]===4){fishing.to={x:P.x+dx,y:P.y+dy};break}};

/* ----- update ----- */
let wildT=20,region='';
const _up4=update;update=function(dt){
  _up4(dt);if(paused)return;
  M2.heist-=dt;M2.dig-=dt;
  PLACES.forEach(([n,x,y,r],i)=>{
    if(Math.hypot(P.x-x,P.y-y)<r&&region!==n){region=n;if(P.found>>i&1)toast(n);else{P.found|=1<<i;const v=i?20:0;P.money+=v;toast(`Discovered ${n}${v?': +$'+v:''}`);beep(660,.5);save()}}
  });
  if((wildT-=dt)<=0){wildT=25;const n=k=>beasts.filter(b=>b.kind===k).length;if(n('bear')<4)wild('bear',92,92,16);if(n('gator')<5)wild('gator',24,96,16)}
  for(const c of critters){
    c.t-=dt;
    if(dist(c,P)<1.8)step(c,c.x*2-P.x,c.y*2-P.y,3,dt);
    else{if(c.t<=0){c.t=R(1,4);c.dx=Math.random()<.5?0:R(-1,1);c.dy=R(-1,1)}if(c.dx)step(c,dist(c,c.base)>5?c.base.x:c.x+c.dx,dist(c,c.base)>5?c.base.y:c.y+c.dy,.8,dt)}
  }
  if(P.y>72&&P.x>76&&Math.random()<dt*2)noise(.6,500,.03);
};
/* bears and gators use their own strength in place of the wolf and bison rules */
const _up5=update;update=function(dt){
  _up5(dt);if(paused)return;
  /* they stay in beasts the whole time, so bullets and dynamite can find them */
  const own=beasts.filter(b=>b.own);
  for(const b of own){
    if(!beasts.includes(b))continue;const k=WILD[b.kind],d=dist(b,P);b.hurt-=dt;b.bite-=dt;b.t-=dt;
    if(d<k.see)b.alert=true;
    if(b.alert&&d<15){if(d>1)step(b,P.x,P.y,k.sp,dt);else if(b.bite<=0&&roll.t<=0){b.bite=1.5;P.hp-=k.dmg*DIFF[P.diff].m;P.hurt=.35;shake=7;noise(.35,260,.5)}}
    else{b.alert=false;if(b.t<=0){b.t=R(2,7);b.dx=Math.random()<.5?0:R(-1,1);b.dy=R(-1,1)}if(b.dx)step(b,b.x+b.dx,b.y+b.dy,.5,dt)}
  }
};
const _nr=nearest;nearest=function(){return _nr()};

/* ----- drawing ----- */
const _beast=drawBeast;drawBeast=function(a){
  if(a.kind!=='bear'&&a.kind!=='gator')return _beast(a);
  const p=iso(a.x,a.y),x=p.x,y=p.y,d=Math.cos(a.face)-Math.sin(a.face)>=0?1:-1,s=Math.sin(a.walk)*4,X=v=>x+d*v;
  if(a.kind==='bear'){const c=a.hurt>0?'#fff':'#5a3822';
    shadow(x,y,26,9);leg(X(-13),y-18,X(-15)+s,y-1,'#2e1c10',8);leg(X(9),y-18,X(7)-s,y-1,'#2e1c10',8);
    blob(X(-6),y-23,20,14,c);blob(X(7),y-27,15,15,c);leg(X(-9),y-17,X(-8)-s,y-1,c,8);leg(X(13),y-18,X(15)+s,y-1,c,8);
    blob(X(21),y-32,10,9,c);blob(X(17),y-41,3.5,3.5,c);blob(X(25),y-41,3.5,3.5,c);blob(X(29),y-29,6,4.5,'#a07a54');ell(X(33),y-31,2.2,2,INK);ell(X(24),y-34,1.5,1.5,INK);
    for(let i=0;i<18;i++){const u=hash(i,4)*30-18,v=hash(i,5)*18-32;line(X(u),y+v,X(u-3),y+v+3,'#7a5236',1.2)}
  }else{const c=a.hurt>0?'#fff':'#4a6234';
    shadow(x,y,32,7);const w=Math.sin(a.walk*2)*5;
    shape([X(-10),y-12,X(-28),y-10+w*.5,X(-44),y-3+w,X(-26),y-4,X(-8),y-3],c);
    for(const k of[-10,10])line(X(k),y-6,X(k+5)+s*.5,y,'#2e3e20',5);
    blob(X(2),y-9,20,8,c);ell(X(3),y-5,15,3,'#a8b468');shape([X(15),y-15,X(27),y-14,X(44),y-9,X(43),y-6,X(20),y-4],c);
    line(X(24),y-8,X(43),y-7,INK,1.2);for(let u=26;u<42;u+=3.5)line(X(u),y-8,X(u+1),y-5.5,'#f4f0dc',1);
    blob(X(20),y-16,3.5,3,c);ell(X(21),y-16.5,1.4,1.4,'#ffd030');for(let u=-24;u<14;u+=5)shape([X(u),y-15,X(u+2.5),y-20,X(u+5),y-15],'#2e4222',null);
  }
};
const _prop=drawProp;drawProp=function(o){
  _prop(o);
  if(tile[(o.y|0)*N+(o.x|0)]!==6)return;const p=iso(o.x,o.y),s=o.s;
  if(o.k==='pine')for(let i=0;i<6;i++){const y=p.y-(10+i*11)*s,w=(26-i*3.3)*s;shape([p.x-w*.8,y-1,p.x-w*.3,y-6*s,p.x,y-20*s,p.x+w*.3,y-6*s,p.x+w*.8,y-1,p.x+w*.3,y-3,p.x,y,p.x-w*.3,y-3],'#eef3f8',null)}
  else if(o.k==='rock')shape([p.x-17*s,p.y-15*s,p.x-10*s,p.y-24*s,p.x+1*s,p.y-29*s,p.x+13*s,p.y-22*s,p.x+18*s,p.y-13*s,p.x+4*s,p.y-18*s,p.x-6*s,p.y-13*s],'#eef3f8',null);
};
function drawSite(o){
  const p=iso(o.x,o.y),x=p.x,y=p.y;
  if(o.k==='mine'){shape([x-70,y+8,x-56,y-48,x-20,y-84,x+24,y-76,x+62,y-44,x+74,y+6,x,y+26],'#7e5238');shape([x-56,y-48,x-20,y-84,x+24,y-76,x+4,y-56,x-30,y-52],'#a06c48',null);
    shape([x-22,y+17,x-22,y-30,x,y-42,x+22,y-30,x+22,y+17,x,y+24],'#140c08');for(const k of[-23,23])limb(x+k,y+18,x+k,y-32,'#8a5a30',6);limb(x-27,y-32,x+27,y-32,'#8a5a30',6);
    for(const k of[-7,7])line(x+k,y+20,x+k*2.5,y+44,'#888',2);for(let i=0;i<5;i++)line(x-10-i*2,y+24+i*5,x+10+i*2,y+24+i*5,'#5a3a20',2);
    for(let i=0;i<9;i++)ell(x-50+hash(i,6)*105,y-10-hash(i,7)*50,2,1.6,Math.sin(now*3+i*2)>.6?'#fff2a0':'#d8a830');
  }else if(o.k==='orecart'){shadow(x,y,16,6);shape([x-15,y-22,x+15,y-22,x+10,y-6,x-10,y-6],'#5a5048');for(let i=0;i<6;i++)blob(x-10+i*4,y-23-(i%2)*4,4,3.5,i%3?'#8a7260':'#e0b030');for(const k of[-8,8]){blob(x+k,y-4,5,5,'#2a2420');ell(x+k,y-4,1.5,1.5,'#999')}
  }else if(o.k==='menhir'){shadow(x,y,14,6);shape([x-11,y,x-9,y-40,x-2,y-52,x+8,y-44,x+12,y-2,x+2,y+5],'#8c8c86');shape([x+2,y+5,x+8,y-44,x+12,y-2],'#66665f',null);const gl=time>19||time<5?.5+.5*Math.sin(now*2+o.x):0;g.strokeStyle=gl?`rgba(130,230,255,${gl})`:'#55554e';g.lineWidth=1.5;g.beginPath();g.arc(x-2,y-28,5,0,5);g.lineTo(x-2,y-16);g.stroke()
  }else if(o.k==='wreck'){shadow(x,y,30,9);shape([x-28,y-4,x+6,y+4,x+22,y-16,x-12,y-24],'#6e4c30');for(let i=0;i<4;i++){g.strokeStyle='#8a7a60';g.lineWidth=2.5;g.beginPath();g.arc(x-18+i*11,y-16+i*2,12-i,3.3,5.6);g.stroke()}shape([x-16,y-28,x-2,y-40,x+4,y-24,x-8,y-20],'#cfc0a0');g.strokeStyle='#4a3018';g.lineWidth=3;g.beginPath();g.ellipse(x+26,y-2,11,6,-.3,0,7);g.stroke();limb(x-28,y-6,x-44,y+4,'#5a3a20',3)
  }else if(o.k==='coach'){shadow(x-2,y-6,30,9);for(const[k,r]of[[-20,9],[16,9]]){g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.ellipse(x+k,y-12,r,r,0,0,7);g.stroke();g.strokeStyle='#c89040';g.lineWidth=2;g.stroke();for(let i=0;i<4;i++)line(x+k-Math.cos(i*.785)*r,y-12-Math.sin(i*.785)*r,x+k+Math.cos(i*.785)*r,y-12+Math.sin(i*.785)*r,'#c89040',1.2)}
    shape([x-26,y-20,x+22,y-20,x+26,y-44,x-24,y-46],'#8a2418');shape([x-28,y-46,x+28,y-44,x+22,y-52,x-22,y-53],'#3a2018');for(const k of[-16,6])shape([x+k,y-40,x+k+10,y-40,x+k+10,y-28,x+k,y-28],'#f0d890');line(x-24,y-24,x+22,y-24,'#e8b84a',2);shape([x-14,y-54,x+2,y-54,x+2,y-62,x-14,y-62],'#7a5a34')
  }else if(o.k==='dock'){shape([x-32,y,x,y-16,x+32,y,x,y+16],'#8a623c');for(const k of[-.5,0,.5])line(x-16+k*20,y-8-k*10,x+16+k*20,y+8-k*10,'#4a3018',1);if(o.y>87){limb(x-24,y+2,x-24,y-14,'#5a3a22',4);limb(x+24,y+2,x+24,y-14,'#5a3a22',4)}
  }else if(o.k==='snowman'){shadow(x,y,13,5);blob(x,y-10,12,11,'#f4f8fc');blob(x,y-27,8.5,8,'#f4f8fc');blob(x,y-40,6,6,'#f4f8fc');ell(x-2,y-41,1,1,INK);ell(x+3,y-41,1,1,INK);shape([x+1,y-39,x+10,y-37,x+1,y-37],'#e87820');shape([x-7,y-45,x+7,y-45,x+5,y-54,x-5,y-54],'#3a2418');limb(x-8,y-28,x-18,y-36,'#5a3a20',1.5);limb(x+8,y-28,x+18,y-34,'#5a3a20',1.5)
  }else if(o.k==='willow'){shadow(x,y,28,10);limb(x,y,x-3,y-38,'#4a3a28',10);limb(x-3,y-34,x-20,y-54,'#4a3a28',4);limb(x-3,y-36,x+18,y-58,'#4a3a28',4);for(let i=0;i<9;i++)blob(x-28+i*7,y-58-Math.sin(i*.4)*14,12,9,i%2?'#56683a':'#66783f',null);for(let i=0;i<34;i++){const u=x-32+i*1.9,t=y-60-Math.sin(i*.092)*16;line(u,t,u+Math.sin(now+i)*3,t+18+hash(i,9)*24,i%3?'#6e8244':'#94a85a',1.4)}
  }else{limb(x,y,x,y-52,'#2e2018',4);shape([x-5,y-60,x+5,y-60,x+4,y-49,x-4,y-49],'#f4d890');shape([x-7,y-60,x,y-67,x+7,y-60],'#2a1c10')}
}
const _hen=(c)=>{const p=iso(c.x,c.y),x=p.x,y=p.y,d=Math.cos(c.face)-Math.sin(c.face)>=0?1:-1,peck=Math.sin(now*4+c.base.x+c.x*7)>.6?5:0;
  shadow(x,y,6,2.5);if(c.kind==='pig'){for(const k of[-6,5])line(x+k,y-6,x+k+Math.sin(c.walk)*2,y,'#a86a60',3);blob(x,y-10,11,7,'#e0a094');blob(x+d*11,y-11+peck*.5,5.5,5,'#e0a094');ell(x+d*15,y-10+peck*.5,2.5,2.5,'#c07a70');shape([x+d*9,y-16,x+d*11,y-20,x+d*13,y-15],'#c07a70');line(x-d*11,y-12,x-d*15,y-15,'#c07a70',1.5);
    for(const[u,v,r]of[[-5,-13,3],[2,-7,2.2],[-1,-14,1.6]])ell(x+u,y+v,r,r*.7,'#b86a66');ell(x+d*12,y-13+peck*.5,.9,.9,INK);ell(x+d*14.4,y-10+peck*.5,.6,.9,'#5a2a24');ell(x+d*16,y-10+peck*.5,.6,.9,'#5a2a24');
    g.strokeStyle='#c07a70';g.lineWidth=1.2;g.beginPath();g.arc(x-d*16,y-16,2.2,0,5.4);g.stroke()}
  else{line(x-2,y-4,x-2,y,'#d8901c',1.2);line(x+2,y-4,x+2,y,'#d8901c',1.2);blob(x,y-7,6,4.5,'#f0e4cc');shape([x-d*4,y-9,x-d*10,y-14,x-d*6,y-6],'#c8a878');blob(x+d*5,y-12+peck,3,3,'#f0e4cc');ell(x+d*5,y-15+peck,2,1.3,'#d02818');shape([x+d*7,y-12+peck,x+d*11,y-11+peck,x+d*7,y-10+peck],'#e8a020');
    for(let i=0;i<3;i++)line(x-d*(1+i*1.6),y-8+i,x-d*(5+i*1.4),y-6+i*.6,'#b89868',1);line(x-d*9,y-13,x-d*11,y-17,'#8a6a44',1.6);line(x-d*7,y-12,x-d*7,y-17,'#c8a878',1.4);
    ell(x+d*6,y-12.6+peck,.8,.8,INK);ell(x+d*6.6,y-9.4+peck,1,1.5,'#d02818');for(const k of[-2,2]){line(x+k,y,x+k+d*3,y,'#d8901c',.9)}}};
ITEMS.push((items,depth,vis)=>{
  for(const s of SITES)if(vis(s))items.push({k:s.k==='dock'?s.x+s.y-2:depth(s),f:()=>drawSite(s)});
  for(const c of critters)if(vis(c))items.push({k:depth(c),f:()=>_hen(c)});
});
const _rd5=render;render=function(){
  _rd5();
  const s=clamp((P.x+P.y-150)/20,0,1)*(P.x>70&&P.y>66?1:0);
  if(s>0){for(let i=0;i<110;i++){const x=((i*157+now*(14+i%5*6)+Math.sin(now+i)*24-cam.x)%W+W)%W,y=((i*91+now*(40+i%7*9)-cam.y)%H+H)%H;ell(x,y,1+i%3*.7,1+i%3*.7,`rgba(255,255,255,${.75*s})`)}}
  if(P.x<52&&P.y>76){rect(0,0,W,H,'rgba(70,100,70,.12)');for(let i=0;i<7;i++){const x=((i*233+now*9-cam.x*.8)%(W+500)+W+500)%(W+500)-250,y=((i*149-cam.y*.8)%(H+200)+H+200)%(H+200)-100;g.save();g.translate(x,y);g.scale(1,.3);const q=g.createRadialGradient(0,0,10,0,0,220);q.addColorStop(0,'#cfe0cc38');q.addColorStop(1,'#cfe0cc00');g.fillStyle=q;g.fillRect(-220,-220,440,440);g.restore()}}
};
const _bm=bigMap;bigMap=function(){
  _bm();const c=$('bm').getContext('2d'),S=864/N;c.font='700 16px serif';c.textAlign='center';
  PLACES.forEach(([n,x,y],i)=>{const known=P.found>>i&1;c.fillStyle=known?'#1c0d06':'#1c0d0688';c.fillText(known?n:'?',x*S,y*S+(i<2?14:4))});
  $('card').querySelector('p').textContent+=` · Places found: ${PLACES.filter((_,i)=>P.found>>i&1).length}/${PLACES.length}`;
};
const _j=journal;journal=function(){_j();const p=document.createElement('p');p.textContent=`Places found ${PLACES.filter((_,i)=>P.found>>i&1).length}/${PLACES.length} · Gold ${P.gold} · Bank jobs ${P.heists}`;$('card').insertBefore(p,$('card').querySelector('button'))};

