'use strict';
/* Sundown Territory: the railway and the living world. */
const STATIONS=[{n:'Sundown',x:42},{n:'Iron Creek',x:87}];
raise(40,46,4,2,48,'#8a3c2c','#33424a','DEPOT','depot');
raise(85,46,4,2,48,'#8a3c2c','#33424a','DEPOT','depot');
const CARS=['engine','tender','coach','express','box','caboose'],GAP=3.1;
cars=()=>CARS.map((k,i)=>({x:train.x-i*GAP,y:RAIL+.5,i,k}));
express=()=>cars()[3];
Object.assign(train,{x:28,wait:0,v:3,stop:0,at:null,next:0,chug:0});
let aboard=false;

trainUpdate=function(dt){
  if(train.wait>0){if((train.wait-=dt)<=0){train.wait=0;train.x=-2;train.v=5;train.next=0;train.robbed=false;whistle2()}return}
  const st=STATIONS[train.next];
  if(train.stop>0){train.v=0;if((train.stop-=dt)<=0){train.next++;train.at=null;whistle2()}}
  else{
    const top=train.robbed?7:5,goal=st?st.x+GAP*2:Infinity,left=goal-train.x;
    train.v=Math.min(top,train.v+1.6*dt,st?Math.sqrt(Math.max(0,left)*2.4)+.35:top);
    train.x+=train.v*dt;
    if(st&&train.x>=goal-.05){train.x=goal;train.stop=12;train.at=st;if(dist(P,{x:st.x,y:RAIL})<14||aboard){toast(`${st.n} station. All aboard`);beep(880,.6,.08,'sine')}}
    else if(st&&train.x>goal+1)train.next++;
  }
  if(train.x>N+GAP*6){train.wait=aboard?2:10;train.x=-40;return}
  const near=Math.abs(P.x-train.x+GAP*2)<18&&Math.abs(P.y-RAIL)<16;
  if(!aboard&&train.v>1)for(const c of cars())if(c.x>0&&c.x<N&&Math.abs(P.x-c.x)<1.4&&Math.abs(P.y-c.y)<.55&&roll.t<=0){P.hp-=25;P.hurt=.4;P.y=c.y+(P.y<c.y?-1.3:1.3);shake=10}
  if(train.x>0&&train.x<N){
    if((train.chug-=dt)<=0){train.chug=train.v>.5?1.6/(train.v+1):1.1;
      parts.push({x:train.x+.9,y:RAIL+.5,z:68,vx:-train.v*.35+R(-.3,.3),vy:R(-.3,.3),vz:R(18,34),t:2.4,max:2.4,r:train.v>.5?8:5,c:'205,200,195'});
      if(near&&train.v>.5){noise(.16,700,.14)}}
    if(train.v>0&&train.v<2.5&&Math.random()<dt*14)parts.push({x:train.x+R(-.5,1),y:RAIL+1,z:8,vx:R(-1,1),vy:R(.3,1.4),vz:R(2,10),t:.8,max:.8,r:5,c:'235,240,245'});
  }
};
function whistle2(){const d=Math.abs(P.y-RAIL);if(d<22){beep(330,1.1,.09,'square');beep(415,1.1,.07,'square');beep(494,1.1,.05,'square')}}
function leave(){const c=cars()[2];aboard=false;P.x=clamp(c.x,2,N-2);P.y=RAIL-.7;if(!free(P.x,P.y,.25))P.y=RAIL-1.3;horse.x=clamp(P.x+1.5,1,N-1);horse.y=RAIL-1.2;horse.coming=false;if(train.v>1){P.hp-=8;roll={t:.3,cd:.8,x:0,y:-1};toast('You jumped from the train')}}
const _int6=interaction;interaction=function(){
  if(aboard)return{text:train.stop>0?`Step off at ${train.at.n}`:'Jump off the train',fn:leave};
  const c=cars()[2];
  if(train.stop>0&&!P.riding&&dist(P,c)<2.8)return{text:'Board the train ($5)',fn:()=>{if(P.money<5)return toast('The fare is $5');P.money-=5;aboard=true;toast('All aboard. Press Use to step off')}};
  const a=_int6();if(a)return a;
  const d=!P.riding&&buildings.find(b=>b.use==='depot'&&dist(P,b.door)<1.6);
  if(d)return{text:'Read the timetable',fn:()=>menu(`<h2>Railway Depot</h2><p>${train.stop>0?`The train is standing at ${train.at.n}.`:train.wait>0?'The train is due from the west shortly.':STATIONS[train.next]?`Next stop: ${STATIONS[train.next].n}.`:'The train is heading east, then loops back.'}</p><p>Board at the green-roofed coach while it waits. Fare $5. You can also gallop alongside and rob the express car.</p>`,[['Close',close]])};
  return null;
};
const _die6=die;die=function(){aboard=false;_die6()};

drawCar=function(c){
  const x=c.x-1.4,y=c.y-.45,spin=train.x*3.2,rock=train.v>.5?Math.sin(now*17+c.i*2)*.9:0;
  const wheel=(k,r)=>{const p=iso(x+k,y+.98),q=p.y-r+1;blob(p.x,q,r,r,'#1c1410');g.strokeStyle='#8a2418';g.lineWidth=1.5;g.beginPath();g.ellipse(p.x,q,r-2,r-2,0,0,7);g.stroke();for(let i=0;i<4;i++){const a=spin+i*1.57;line(p.x,q,p.x+Math.cos(a)*(r-2),q+Math.sin(a)*(r-2),'#c8b8a0',1)}ell(p.x,q,1.5,1.5,'#ddd');return[p.x+Math.cos(spin)*4,q+Math.sin(spin)*4]};
  const sh=iso(c.x,c.y);ell(sh.x+6,sh.y+6,58,17,'#1c0c0438');
  const a=iso(x-.3,c.y),bb=iso(x,c.y);line(a.x,a.y-12,bb.x,bb.y-12,INK,4);
  g.save();g.translate(0,rock);
  const win=(k,w,z,h,col)=>{const p=iso(x+k,y+.9),q=iso(x+k+w,y+.9);shape([p.x,p.y-z,q.x,q.y-z,q.x,q.y-z-h,p.x,p.y-z-h],col)};
  if(c.k==='engine'){
    box(x,y,2.8,.9,8,9,'#2a2a30','#17171b','#41414a');
    box(x+.85,y+.07,1.8,.76,17,21,'#383842','#22222a','#565662');
    for(const k of[1.2,1.75,2.3]){const p=iso(x+k,y+.83),q=iso(x+k,y+.07);line(p.x,p.y-17,p.x,p.y-38,'#d8a83a',2);line(p.x,p.y-38,q.x,q.y-38,'#d8a83a',1.5)}
    box(x,y-.02,.95,.94,17,34,'#8a2418','#661a10','#2c201c');win(.2,.55,30,15,'#f3d98a');box(x-.08,y-.06,1.15,1.04,51,4,'#2a1a16','#1c100e','#4a342c');
    const s=iso(x+2.35,y+.45);shape([s.x-5,s.y-38,s.x+5,s.y-38,s.x+5,s.y-54,s.x+11,s.y-68,s.x-11,s.y-68,s.x-5,s.y-54],'#1a1a1e');line(s.x-10,s.y-66,s.x+10,s.y-66,'#d8a83a',2);
    const bell=iso(x+1.65,y+.45),sw=Math.sin(now*7)*(train.v<2?4:2);blob(bell.x+sw,bell.y-43,4,5,'#d8a83a');blob(bell.x,bell.y-49,6,5,'#4a4a54');
    const f=iso(x+2.95,y+.45);blob(f.x,f.y-30,5.5,6,'#fff0b0');ell(f.x,f.y-30,12,12,'#ffdf8040');
    const n=iso(x+3.45,y+.45),l=iso(x+2.8,y+.95),r=iso(x+2.8,y-.05);shape([l.x,l.y-17,n.x,n.y-2,r.x,r.y-17],'#8a2418');for(let t=.2;t<1;t+=.2)line(l.x+(r.x-l.x)*t,l.y-17+(r.y-l.y)*t,n.x,n.y-2,'#d8a83a',1);
    wheel(2.5,6);const p1=wheel(1.55,9),p2=wheel(.6,9);line(p1[0],p1[1],p2[0],p2[1],'#d8d0c0',3);const cyl=iso(x+2.55,y+1);line(p1[0],p1[1],cyl.x,cyl.y-9,'#b8b0a0',2.5);
  }else{
    if(c.k==='tender'){box(x+.1,y,2.5,.9,8,20,'#2a2a30','#17171b','#3a3a42');for(let i=0;i<22;i++){const p=iso(x+.35+hash(i,1)*2,y+.15+hash(i,2)*.6);blob(p.x,p.y-30-hash(i,3)*5,4,3,i%4?'#141414':'#33333a')}win(.4,1.8,14,9,'#8a2418')}
    else if(c.k==='coach'){box(x,y,2.8,.9,8,32,'#2f5a46','#20402f','#3c6e56');box(x+.3,y+.15,2.2,.6,40,6,'#285040','#1c3a2c','#4a8066');
      for(let i=0;i<4;i++){const k=.22+i*.66;win(k,.42,21,14,'#f3d98a');const p=iso(x+k+.21,y+.9);if(aboard&&i===1){blob(p.x,p.y-25,3.5,4,'#dca878');blob(p.x,p.y-29,6,2.2,HATS[P.hatc][1],null)}else if(i!==2){const bob=Math.sin(now*2+i)*.6;blob(p.x,p.y-25+bob,3,3.5,'#5a3428',null)}}win(.05,2.7,15,2,'#d8a83a')}
    else if(c.k==='express'){box(x,y,2.8,.9,8,30,'#2c4478','#1e3054','#3c5894');win(1.05,.7,9,25,'#24365e');win(1.4,.02,9,25,'#d8a83a');win(.1,2.6,33,2,'#d8a83a');if(!train.robbed){const p=iso(c.x,c.y);g.fillStyle='#ffe6a8';g.font='20px Rye,serif';g.textAlign='center';g.fillText('$',p.x,p.y-48+Math.sin(now*4)*3)}}
    else if(c.k==='box'){box(x,y,2.8,.9,8,28,'#8a5a30','#66401f','#a4743f');for(let k=.25;k<2.7;k+=.3){const p=iso(x+k,y+.9);line(p.x,p.y-9,p.x,p.y-35,'#4a2e18',1)}win(1,.8,10,23,'#6a4222')}
    else{box(x+.1,y,2.5,.9,8,28,'#a02c1c','#781e12','#40241c');box(x+.9,y+.12,.9,.66,36,13,'#a02c1c','#781e12','#40241c');for(const k of[.4,1.9])win(k,.4,19,12,'#f3d98a');const p=iso(x+.15,y+.9);blob(p.x,p.y-28,3.5,4.5,Math.sin(now*5)>0?'#ff5030':'#a02010');ell(p.x,p.y-28,10,10,'#ff503030')}
    wheel(.4,7);wheel(.95,7);wheel(1.85,7);wheel(2.4,7);
  }
  g.restore();
};

/* ----- livelier people and fights ----- */
const falls=[],flocks=[],flyers=[];
const _fire6=fire;fire=function(from,ang,dmg,mine){from.kick=now+.14;_fire6(from,ang,dmg,mine)};
const _shoot6=shoot;shoot=function(t){const c=P.clip;_shoot6(t);if(P.clip<c){P.kick=now+.18;parts.push({x:P.x,y:P.y,z:26,vx:R(-1,1),vy:R(-1,1),vz:R(20,40),t:.5,max:.5,r:1.6,c:'255,200,80'})}};
const _hit6=hit;hit=function(e,dmg){
  const human=foes.includes(e)||folk.includes(e),alive=e.hp>0;_hit6(e,dmg);
  if(human&&alive&&e.hp<=0){const i=fx.findIndex(f=>f.k==='body'&&f.x===e.x&&f.y===e.y);if(i>=0){const body=fx.splice(i,1)[0];falls.push({x:e.x,y:e.y,t:0,c:body.c,hat:e.hat||'#2e2018',d:Math.random()<.5?-1:1})}}
};
function drawFall(f){
  const p=iso(f.x,f.y),u=clamp(f.t/.75,0,1),d=f.d;
  /* knees give way first, then over he goes, with one small bounce */
  const buckle=clamp(u/.35,0,1),over=clamp((u-.25)/.55,0,1),bounce=u>.8?Math.sin((u-.8)/.2*3.14)*.1:0;
  const a=(-.16*buckle*(1-over)+over*over*1.55-bounce)*d,drop=buckle*(1-over)*7,fling=Math.sin(clamp(u/.8,0,1)*3.14);
  g.globalAlpha=clamp((14-f.t)/2,0,1);ell(p.x+d*over*16,p.y,6+over*15,3+over*4.5,'#5e140c99');
  if(u>.75&&f.t<1.3){const q=(f.t-.56)/.74;for(let i=0;i<7;i++){const v=i/6;ell(p.x+d*(8+v*34)+(v-.5)*q*18,p.y-q*9*Math.sin(v*3.14),2+q*5,1.6+q*3,`rgba(205,170,120,${.5*(1-q)})`)}}
  g.save();g.translate(p.x,p.y-over*4);g.rotate(a);
  const kx=d*(buckle*(1-over)*6);
  limb(-3,-15+drop,-4+kx,-8+drop*.5,'#33384a',5);limb(-4+kx,-8+drop*.5,-6,-1,'#33384a',4.4);limb(3,-15+drop,5+kx,-8+drop*.5,'#434a60',5);limb(5+kx,-8+drop*.5,6,-1,'#434a60',4.4);
  shape([-8,-13+drop,8,-13+drop,7,-33+drop,-7,-33+drop],f.c);
  limb(-6,-30+drop,-13-fling*3,-22+drop-fling*15+over*4,f.c,4);limb(6,-30+drop,14+fling*3,-26+drop-fling*11,f.c,4);
  blob(-d*fling*2,-39+drop,6,6.5,'#dca878');g.restore();
  /* the hat leaves on its own */
  const h=clamp((f.t-.1)/.7,0,1),hx=p.x+d*h*56,hy=p.y-44+h*44-Math.sin(h*3.14)*30;
  g.save();g.translate(hx,hy);g.rotate(h<1?h*d*7:0);blob(0,0,12,4.5,f.hat);blob(0,-4,7,5,f.hat);g.restore();g.globalAlpha=1;
}

/* ----- birds, butterflies, flags ----- */
function newFlock(){for(let i=0;i<60;i++){const x=clamp(P.x+R(-16,16),3,N-3),y=clamp(P.y+R(-16,16),3,N-3);if(free(x,y,.6)&&dist(P,{x,y})>7){flocks.push({x,y,up:0,birds:Array.from({length:4+Math.random()*4|0},()=>({dx:R(-1,1),dy:R(-1,1),p:R(0,9),vx:R(-30,30),vy:R(-60,-35)}))});return}}}
function drawFlock(f){
  const p=iso(f.x,f.y);
  for(const b of f.birds){const q=iso(b.dx,b.dy);
    if(!f.up){const peck=Math.sin(now*6+b.p)>.5?3:0,x=p.x+q.x,y=p.y+q.y;ell(x,y,4,1.5,'#0003');line(x-1,y-2,x-1,y,'#b0603a',.8);line(x+1.4,y-2,x+1.4,y,'#b0603a',.8);
      shape([x-2,y-5,x-7.5,y-5.6,x-6.5,y-3,x-2,y-2.6],'#4e565e',null);blob(x,y-4,3.6,2.7,'#8a929c');ell(x-.8,y-4.2,2.5,1.6,'#5e666e');line(x-2.6,y-4,x+.6,y-3.4,'#2e343a',.7);
      blob(x+3,y-7+peck,2,2,'#6e767e');ell(x+2.6,y-5.4+peck*.6,1.5,.9,'#5a7a6a');ell(x+3.6,y-7.4+peck,.55,.55,'#1c0c04');line(x+4.8,y-6.8+peck,x+6.6,y-6+peck,'#e0a020',1.1)}
    else{const x=p.x+q.x+b.vx*f.up*2.2,y=p.y+q.y-4+b.vy*f.up*2.2,w=Math.sin(now*22+b.p)*5;g.globalAlpha=clamp(3-f.up,0,1);g.fillStyle='#2c2420';g.beginPath();g.moveTo(x,y-1.4);g.quadraticCurveTo(x-4,y-w-4,x-9,y-w);g.quadraticCurveTo(x-4,y-w-1,x,y+1.6);g.quadraticCurveTo(x+4,y-w-1,x+9,y-w);g.quadraticCurveTo(x+4,y-w-4,x,y-1.4);g.fill();ell(x,y+.6,1.6,2.6,'#2c2420');g.globalAlpha=1}
  }
}
const FLAGS=[[130.7,48.4],[43.7,48.4],[88.7,48.4],[39.3,34.6],[95.3,33.6]];
ITEMS.push((items,depth,vis)=>{
  for(const f of falls)if(vis(f))items.push({k:depth(f)-.2,f:()=>drawFall(f)});
  for(const f of flocks)if(vis(f))items.push({k:depth(f),f:()=>drawFlock(f)});
  for(const[x,y]of FLAGS)if(vis({x,y}))items.push({k:x+y,f:()=>{const p=iso(x,y);limb(p.x,p.y,p.x,p.y-72,'#5a4030',3);const w=i=>Math.sin(now*5+i*1.2+x)*i*1.3;shape([p.x,p.y-72,p.x+10,p.y-72+w(1),p.x+20,p.y-70+w(2),p.x+30,p.y-68+w(3),p.x+30,p.y-55+w(3),p.x+20,p.y-57+w(2),p.x+10,p.y-58+w(1),p.x,p.y-58],'#a8321e');blob(p.x,p.y-74,2.5,2.5,'#d8a83a')}});
  /* platforms */
  for(const s of STATIONS)for(let i=-3;i<=3;i++){const x=s.x+i,y=RAIL-.55;if(vis({x,y}))items.push({k:x+y-1.2,f:()=>{const a=iso(x-.5,y-.45),b=iso(x+.5,y-.45),c=iso(x+.5,y+.35),d=iso(x-.5,y+.35);shape([a.x,a.y-5,b.x,b.y-5,c.x,c.y-5,d.x,d.y-5],'#a87c4c','#4a3018');shape([d.x,d.y-5,c.x,c.y-5,c.x,c.y,d.x,d.y],'#6a4a2a')}})}
});
let flockT=1;
const _up6=update;update=function(dt){
  _up6(dt);if(paused)return;
  const wdt=steady?dt*.18:dt;
  if(aboard){const c=cars()[2];P.riding=false;P.x=clamp(c.x,.6,N-.6);P.y=c.y;roll.t=0;if(train.wait>0){P.x=1;time=(time+dt*.1)%24}}
  for(const f of falls)f.t+=wdt;while(falls.length&&falls[0].t>14)falls.shift();
  if((flockT-=dt)<=0){flockT=4;if(flocks.length<4)newFlock()}
  for(let i=flocks.length-1;i>=0;i--){const f=flocks[i];
    if(f.up){f.up+=wdt;if(f.up>3)flocks.splice(i,1)}
    else if(dist(P,f)<4.5||shots.some(s=>dist(s,f)<7)||(!train.wait&&train.v>1&&Math.abs(train.x-f.x)<4&&Math.abs(RAIL-f.y)<4)){f.up=.01;noise(.35,2200,.12)}
    else if(dist(P,f)>30)flocks.splice(i,1);
  }
  if(!P.riding&&!aboard&&P._m>.5&&(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&Math.random()<dt*9)parts.push({x:P.x,y:P.y,z:2,vx:R(-.5,.5),vy:R(-.5,.5),vz:R(5,12),t:.45,max:.45,r:3,c:'205,170,120'});
};
const _ent=drawEntity;drawEntity=function(e){if(e===P&&aboard)return;_ent(e)};
const _rd6=render;render=function(){
  _rd6();
  g.save();
  if(time>7&&time<17.5&&weather.k==='clear')for(let i=0;i<9;i++){const x=((i*307+Math.sin(now*.7+i)*60+Math.sin(now*2.1+i*3)*14-cam.x*Z)%(W+200)+W+200)%(W+200)-100,y=((i*211+Math.cos(now*.9+i*2)*40+Math.sin(now*3+i)*8-cam.y*Z)%(H+200)+H+200)%(H+200)-100,w=Math.abs(Math.sin(now*12+i))*4+1,c=['#f0d040','#f08030','#e8e8f8'][i%3];ell(x-w*.6,y,w*.7,2.6,c);ell(x+w*.6,y,w*.7,2.6,c);line(x,y-2,x,y+3,'#2a1a10',1)}
  g.restore();
  /* saloon doors swing, smoke from the pipe of anyone at rest */
  for(const b of buildings)if(b.sign==='SALOON'&&dist(P,b.door)<6){const p=iso(b.door.x,b.door.y-.6),x=(p.x-cam.x)*Z+W/2,y=(p.y-cam.y)*Z+H/2;for(let i=0;i<3;i++){const t=(now*.6+i*.33)%1;g.fillStyle=`rgba(255,230,150,${1-t})`;g.font='14px serif';g.fillText(i%2?'♪':'♫',x+Math.sin(now*3+i)*12+i*9-9,y-40*Z-t*46)}}
};
const _bm6=bigMap;bigMap=function(){_bm6();if(train.wait>0)return;const c=$('bm').getContext('2d'),S=864/N;c.fillStyle='#111';for(const k of cars())if(k.x>0&&k.x<N)c.fillRect(k.x*S-4,RAIL*S,9,6)};

