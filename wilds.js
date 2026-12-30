'use strict';
/* Sundown Territory: more to find on the ground, more clutter in town, and birds of several kinds.
   The ground litter is painted into the cached tiles and the props are cached pictures. */

/* ===== litter underfoot ===== */
function paintLitter(x0,y0,x1,y1){
  const sx=52,sy=38;
  for(let j=Math.floor(y0/sy)-1;j<=y1/sy;j++)for(let i=Math.floor(x0/sx)-1;i<=x1/sx;i++){
    const r=hash(i,j,331);if(r>.13)continue;
    const H=n=>hash(i*7+n,j,332),x=(i+H(0))*sx,y=(j+H(1))*sy,wx=y/TH+x/TW,wy=y/TH-x/TW;
    if(wx<1||wy<1||wx>N-1||wy>N-1||Math.abs(wy-RAIL-.5)<1.2)continue;
    const at=(wy|0)*N+(wx|0),t=tile[at];if(t===4||t===5||solid[at]===2)continue;
    const pick=H(2)*5|0;
    if(t===3){ /* on the road: straw, a lost shoe, scraps of paper */
      if(pick<3)for(let k=0;k<7;k++){const u=x+H(k+3)*18-9,v=y+H(k+11)*9-4;line(u,v,u+H(k+20)*8-4,v+H(k+27)*3-1.5,k%2?'#e0c070':'#b89448',.8)}
      else if(pick===3){g.strokeStyle='#4a4650';g.lineWidth=1.8;g.beginPath();g.ellipse(x,y,4,2.6,H(3)*3,.6,5.6);g.stroke()}
      else shape([x-4,y-1,x+2,y-3,x+4,y+1,x-2,y+2.5],'#e8dcb8','#6a5030',.6);
    }else if(t===6){ /* snow: little tracks */
      const a=H(3)*6.28;for(let k=0;k<6;k++){const u=x+Math.cos(a)*k*5+(k%2?2:-2),v=y+Math.sin(a)*k*2.5;ell(u,v,1.3,.9,'#8494ac99')}
    }else if(t===2||t===7){
      if(pick===0)for(let k=0;k<3;k++){const u=x+H(k+3)*16-8,v=y+H(k+7)*8-4,s=1.8+H(k+11)*1.6;line(u,v,u,v-4,'#e8dcc0',1.4);ell(u,v-4,s,s*.65,t===7?'#c8462c':'#c89a68');ell(u-.6,v-4.6,.6,.5,'#f8ecd8')}
      else if(pick===1)for(let k=0;k<9;k++){const u=x+H(k+3)*22-11,v=y+H(k+13)*11-5;for(const d of[0,2.1,4.2])ell(u+Math.cos(d)*1.3,v+Math.sin(d),1.3,1,'#5f7c3a')}
      else if(pick===2)for(let k=0;k<6;k++){const u=x+H(k+3)*20-10,v=y+H(k+9)*10-5;for(let p=0;p<5;p++)ell(u+Math.cos(p*1.256)*1.8,v+Math.sin(p*1.256)*1.3,1.1,.9,'#f4f0e0');ell(u,v,.8,.7,'#e8b830')}
      else if(pick===3)for(let k=0;k<8;k++){const u=x+H(k+3)*24-12,v=y+H(k+11)*12-6,a=H(k+19)*6.28;shape([u-Math.cos(a)*3,v-Math.sin(a)*1.5,u-1,v+1.4,u+Math.cos(a)*3,v+Math.sin(a)*1.5,u+1,v-1.4],['#c8782c','#a85a20','#d8a838'][k%3],null)}
      else{line(x-9,y+2,x+8,y-3,'#5a3c20',2.2);line(x-1,y-.5,x+3,y-6,'#5a3c20',1.2);line(x+3,y-1.5,x+9,y+1,'#5a3c20',1)}
    }else{
      if(pick===0){ell(x,y+2,8,3.4,'#3a1c0c44');shape([x-7,y+2,x-2,y-4,x+2,y-4,x+7,y+2],'#a8703c','#5a3418',.8);ell(x,y-3.4,1.4,.8,'#2a140a');for(let k=0;k<8;k++)ell(x+H(k+3)*26-13,y+H(k+11)*12-4,.7,.6,'#2a100a')}
      else if(pick===1){g.strokeStyle='#8a5a3055';g.lineWidth=1;for(let k=0;k<4;k++){g.beginPath();g.moveTo(x-13+k,y+k*4-8);g.quadraticCurveTo(x-2+k*2,y+k*4-12,x+11+k,y+k*4-8);g.stroke()}}
      else if(pick===2){const a=H(3)*6.28;for(let k=0;k<6;k++){const u=x+Math.cos(a)*k*6,v=y+Math.sin(a)*k*3+(k%2?2:-2);for(const d of[-.6,0,.6])line(u,v,u+Math.cos(a+d)*2.6,v+Math.sin(a+d)*1.6,'#5c361c99',.7)}}
      else if(pick===3){for(let k=0;k<9;k++){const u=x+H(k+3)*30-15,v=y+H(k+13)*15-7,s=.8+H(k+23)*2.2;ell(u+1.2,v+1,s,s*.6,'#2a140860');ell(u,v,s,s*.65,k%3?'#8c6c52':'#b4967a');ell(u-s*.3,v-s*.25,s*.4,s*.25,'#e0c8a877')}}
      else{for(const[dx,dy,s]of[[0,0,1],[6,1,.7],[-5,2,.6]]){ell(x+dx,y+dy,4*s,5*s,'#5c7a44');ell(x+dx-s,y+dy-s,1.4*s,2*s,'#8aa864');for(let k=0;k<5;k++)ell(x+dx+H(k+3)*6*s-3*s,y+dy+H(k+9)*8*s-4*s,.45,.45,'#f4ecc0')}}
    }
  }
}
const _bakeW=bakeGround;bakeGround=function(tx,ty){
  const c=_bakeW(tx,ty),main=g,x0=tx*gSize,y0=ty*gSize;g=c.getContext('2d');g.setTransform(gScale,0,0,gScale,-x0*gScale,-y0*gScale);
  try{paintLitter(x0,y0,x0+gSize,y0+gSize)}finally{g=main}
  return c;
};

/* ===== more things standing about ===== */
function paintWildProp(k,v){
  const post=(x,y0,y1,w=3.5)=>limb(x,y0,x,y1,'#6a4424',w);
  if(k==='trough'){for(const x of[-13,13])post(x,2,-6,4);shape([-19,-14,19,-14,16,-4,-16,-4],'#8a5c34');line(-18,-10,18,-10,'#4a2e18',1);shape([-17,-14,17,-14,15,-11,-15,-11],'#4c7f8c',null);for(const x of[-9,3,11])line(x,-13,x+4,-13,'#d8f0f0',.8);line(-17,-4,17,-4,'#3a2414',2)}
  else if(k==='hitch'){for(const x of[-18,0,18])post(x,0,-20);limb(-20,-18,20,-18,'#8a6036',3.5);if(v){g.strokeStyle='#c8a868';g.lineWidth=1.6;g.beginPath();g.arc(8,-14,5,0,7);g.stroke();line(8,-9,11,-2,'#c8a868',1.4)}else{shape([-12,-19,-4,-19,-5,-6,-11,-6],['#a8321e','#3a5a7a','#8a6a2c'][v]);for(const y of[-15,-10])line(-11,y,-5,y,'#f4ead4',1)}}
  else if(k==='woodpile'){for(let row=0;row<3;row++)for(let i=0;i<5-row;i++){const x=-16+i*8+row*4,y=-4-row*6.6;blob(x,y,4.4,4,'#8a5a30');blob(x,y,2.8,2.6,'#d8b074',null);ell(x,y,1,1,'#8a6036')}limb(13,2,21,-13,'#7a5030',2);shape([18,-17,27,-13,23,-8,17,-12],'#8a8a94')}
  else if(k==='hay'){for(const[x,y]of v?[[-9,0],[9,2],[0,-12]]:[[0,0]]){shape([x-12,y-12,x+9,y-12,x+9,y,x-12,y],'#d8b450');shape([x-12,y-12,x-7,y-17,x+14,y-17,x+9,y-12],'#ecd070');shape([x+9,y-12,x+14,y-17,x+14,y-5,x+9,y],'#a88430');for(let i=0;i<14;i++){const u=x-11+hash(i,v,341)*19,w=y-1-hash(i,v,342)*10;line(u,w,u+3,w-2,i%2?'#f8e090':'#8a6a20',.7)}for(const u of[-6,3])line(x+u,y-12,x+u,y,'#6a3418',1.4)}line(12,0,18,-4,'#d8b450',1);line(-14,1,-19,-3,'#d8b450',1)}
  else if(k==='laundry'){for(const x of[-30,30]){post(x,2,-38,3);line(x-4,-38,x+4,-38,'#4a2e18',2)}g.strokeStyle='#3a2818';g.lineWidth=1;g.beginPath();g.moveTo(-30,-37);g.quadraticCurveTo(0,-30,30,-37);g.stroke();
    const cloth=(x,y,col)=>{shape([x-7,y,x+7,y,x+6,y+15,x+1,y+13,x-6,y+16],col);line(x-6,y+4,x+6,y+4,'#2a160c33',1);for(const d of[-6,6])line(x+d,y-2,x+d,y+2,'#8a6036',1.6)};
    cloth(-17,-35,['#e8e0cc','#a8c0d8','#d8a0a0'][v]);shape([-6,-34,9,-34,12,-28,8,-26,7,-30,6,-17,-3,-17,-4,-30,-5,-26,-9,-28],['#b0402c','#e8e0cc','#5a7a4a'][v]);cloth(20,-35,'#c8b890')}
  else if(k==='boulders'){for(const[x,y,rx,ry]of[[-11,-6,13,10],[10,-4,11,8],[1,-15,9,8],[19,2,5,4],[-21,3,4,3]]){blob(x,y,rx,ry,v===2?'#8a8a86':'#a07a62');blob(x-rx*.3,y-ry*.35,rx*.45,ry*.35,v===2?'#b4b4ac':'#c8a488',null);line(x+rx*.1,y-ry*.4,x+rx*.5,y+ry*.3,'#3a241c88',.8)}for(let i=0;i<6;i++){const x=-22+hash(i,v,343)*44;line(x,4,x+hash(i,v,344)*5-2.5,-3-hash(i,v,345)*5,'#6a6a30',1)}}
  else if(k==='signpost'){post(0,0,-40,4);const arm=(y,d,col)=>{shape([0,y,d*20,y,d*25,y+4,d*20,y+8,0,y+8],col);line(d*4,y+3,d*16,y+3,'#3a2010',1);line(d*4,y+5.5,d*13,y+5.5,'#3a2010',.8)};arm(-40,1,'#c8a068');arm(-29,-1,'#b08850');if(v===2)arm(-18,1,'#a87c48')}
  else if(k==='grave'){for(const[x,y]of v?[[-10,0],[9,4]]:[[0,0]]){ell(x+1,y+3,11,4.5,'#6a3c2066');for(let i=0;i<5;i++)blob(x-6+i*3,y+2+(i%2)*2,2.6,2,'#8a7a6c');limb(x,y,x,y-22,'#7a5a3a',3);limb(x-7,y-16,x+7,y-16,'#7a5a3a',3);line(x-1,y-18,x+2,y-14,'#c8a868',1.2)}line(-2,6,3,-1,'#5a7a34',1);ell(3,-2,2,1.8,'#e85a70')}
  else if(k==='berry'){for(const[x,y,r]of[[-9,-8,9],[8,-9,10],[0,-15,10],[0,-4,9]])blob(x,y,r,r*.8,'#4c6a30');for(let i=0;i<26;i++){const x=hash(i,v,346)*30-15,y=-2-hash(i,v,347)*20;ell(x,y,2,1.4,i%2?'#6a8a40':'#34481e')}for(let i=0;i<12;i++){const x=hash(i,v,348)*28-14,y=-3-hash(i,v,349)*18;ell(x,y,1.5,1.5,['#c8243a','#4a3a8a','#e87a20'][v]);ell(x-.5,y-.5,.45,.45,'#fff8')}}
  else{ /* a broken wagon wheel half sunk in the dirt */ for(const[col,w]of[[INK,5],['#8a5e38',3]]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(0,-3,17,2.9,6.2);g.stroke()}for(let i=0;i<5;i++){const a=3.2+i*.65;line(0,-3,Math.cos(a)*16,-3+Math.sin(a)*16,'#6a4426',2)}blob(0,-3,4,4,'#5a3a22');line(14,2,23,0,'#8a5e38',2.4);for(let i=0;i<7;i++){const x=-18+i*6;line(x,3,x+2,-4-hash(i,v,350)*5,'#8a7a40',1)}}
}
const EXTRA_KINDS=new Set(['trough','hitch','woodpile','hay','laundry','boulders','signpost','grave','berry','wheelbit']);
const _bitW=paintBit;paintBit=function(k,v){if(EXTRA_KINDS.has(k))paintWildProp(k,v);else _bitW(k,v)};

/* each trade has its own clutter, kept clear of the doorway */
for(const b of buildings){
  const{x,y,w,h,use,sign}=b,front=y+h+.5,L=x-.5,R2=x+w+.5,put=(k,a,c,s)=>detail(k,a,c,s);
  if(use==='saloon'){put('hitch',x+.7,front);put('trough',x+w-.6,front);put('barrels',L,y+h-1,true)}
  else if(use==='sheriff'){put('hitch',x+.7,front);put('bench2',x+w-.6,front-.2)}
  else if(use==='store'){put('crates',L,y+h-1,true);put('sacks',R2,y+h-1,true);put('bench2',x+.7,front-.2)}
  else if(use==='stable'){put('hay',L,y+1.5,true);put('hay',L,y+2.7,true);put('trough',x+w-.6,front);put('hitch',x+.7,front)}
  else if(use==='assay'||use==='depot'){put('crates',L,y+h-1,true);put('barrels',R2,y+h-1,true)}
  else if(use==='bank'){put('post',x+.4,front);put('post',x+w-.4,front)}
  else if(sign==='CHAPEL'){for(let r=0;r<2;r++)for(let c=0;c<3;c++)put('grave',R2+.3+c*1.1,y+.7+r*1.3);put('berry',L,y+h-.5)}
  else if(sign==='BARN'){put('hay',L,y+1.5,true);put('hay',L,y+2.7,true);put('hay',L,y+3.9,true);put('trough',R2,y+2.5,true);put('woodpile',R2,y+1)}
}
/* homes keep firewood and washing at the side; shops get a hitching rail */
BUILT.forEach(({b,sign},i)=>{const{x,y}=b;
  if(sign)detail('hitch',x+1.6,y+3.7);
  else detail(i%2?'woodpile':'laundry',x-.6,y+1.4);
});
/* a signpost at each crossroads, and where a trail leaves for somewhere worth seeing */
TOWNSPOTS.forEach(t=>detail('signpost',t.x+2.5,t.y-2.5));
for(const[x,y]of[[93.8,54.5],[93.8,89.5],[38.5,96.5],[151.8,100.5]])detail('signpost',x,y);
/* and out in the open country */
for(let j=5;j<N-6;j+=9)for(let i=5;i<N-6;i+=9){
  const x=i+hash(i,j,361)*7,y=j+hash(i,j,362)*7,t=tAt(x,y);
  if(hash(i,j,363)>.5||[3,4,5,9].includes(t)||Math.abs(y-RAIL-.5)<3||TOWNSPOTS.some(o=>Math.hypot(o.x-x,o.y-y)<14))continue;
  const pool=t===2||t===7?['berry','boulders','berry']:t===6?['boulders','boulders','wheelbit']:['boulders','boulders','wheelbit'];
  const pick=pool[hash(i,j,364)*pool.length|0];
  /* a broken wheel is a rare find */
  if(pick!=='wheelbit'||hash(i,j,365)<.12)detail(pick,x,y);
}

/* ===== birds ===== */
const BIRD={
  crow:{body:'#2a2630',wing:'#14121a',belly:'#3a3442',beak:'#4a4a50',s:1.05},
  pigeon:{body:'#8a8c98',wing:'#62646e',belly:'#b4b2bc',beak:'#d8a060',s:1},
  sparrow:{body:'#9a7048',wing:'#66442a',belly:'#e0ceae',beak:'#c89838',s:.8},
  cardinal:{body:'#c03424',wing:'#862018',belly:'#e05a40',beak:'#e89a30',s:.85},
  bluejay:{body:'#4a72b0',wing:'#2c4a80',belly:'#d8dce4',beak:'#30303a',s:.85}};
const BIRD_NAMES=Object.keys(BIRD);
/* a standing bird facing right: pose 0 upright, 1 pecking, 2 looking back */
function paintPerched(kind,pose){
  const b=BIRD[kind];g.save();g.scale(b.s,b.s);
  for(const x of[-1.5,2]){line(x,-3,x,0,'#c8862c',.9);line(x-1.6,.4,x+2,.4,'#c8862c',.8)}
  shape([-5,-7,-14,pose===1?-12:-6,-13,pose===1?-8:-3,-4,-4],b.wing);
  blob(0,-7,6.4,4.6,b.body);ell(1.6,-5.4,3.8,2.4,b.belly);
  shape([-5,-9,2,-9.6,1,-5,-7,-5.6],b.wing,null);for(let i=0;i<3;i++)line(-5+i*2,-8.4,-8+i*2,-5.4,'#ffffff33',.6);
  const hx=pose===1?7.5:pose===2?2.5:5,hy=pose===1?-5:-12,d=pose===2?-1:1;
  blob(hx,hy,3.4,3.2,b.body);
  if(kind==='cardinal'||kind==='bluejay')shape([hx-2,hy-2,hx-d*3,hy-7,hx+1,hy-3],b.body);
  shape([hx+d*2.8,hy-1,hx+d*6.6,hy+(pose===1?2.4:.2),hx+d*2.8,hy+1.4],b.beak);
  ell(hx+d*1.1,hy-.8,1,1,'#f8f0e0');ell(hx+d*1.3,hy-.8,.55,.55,'#100804');
  if(kind==='pigeon')line(hx-2,hy+2.4,hx+2,hy+2.8,'#6a9a8a',1.2);
  g.restore();
}
function drawPerched(kind,pose,x,y,dir){
  const c=sprite('bird_'+kind+pose,()=>paintPerched(kind,pose));
  if(dir>0)g.drawImage(c,x-48,y-100,96,120);
  else{g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(c,-48,-100,96,120);g.restore()}
}
function drawFlying(kind,x,y,phase,dir){
  const b=BIRD[kind],w=Math.sin(phase)*7*b.s,s=b.s;
  for(const side of[-1,1]){shape([x,y-1,x+side*6*s,y-w-2,x+side*13*s,y-w*1.3,x+side*7*s,y-w*.4+1.5,x,y+2],side<0?b.wing:b.body,INK,.7)}
  blob(x,y,3.6*s,2.6*s,b.body,null);shape([x-dir*3*s,y,x-dir*9*s,y-1,x-dir*8*s,y+2.4],b.wing,null);
  ell(x+dir*4*s,y-1.6,2.2*s,2*s,b.body);line(x+dir*5.6*s,y-1.6,x+dir*8*s,y-1,b.beak,1.1);
}
/* flocks on the ground are now of different kinds */
drawFlock=function(f){
  const p=iso(f.x,f.y),kind=f.kind||(f.kind=BIRD_NAMES[Math.random()*3|0]);
  for(const b of f.birds){const q=iso(b.dx,b.dy),dir=Math.cos(b.p)>0?1:-1;
    if(!f.up){const c=(now*.8+b.p)%3,pose=c<1?(Math.sin(now*9+b.p)>0?1:0):c<2.4?0:2,hop=Math.abs(Math.sin(now*7+b.p))*(c>2.6?3:0),x=p.x+q.x,y=p.y+q.y;ell(x,y+.5,5,1.8,'#1c0c0433');drawPerched(kind,pose,x,y-hop,dir)}
    else{const x=p.x+q.x+b.vx*f.up*2.2,y=p.y+q.y-4+b.vy*f.up*2.2;g.globalAlpha=clamp(3-f.up,0,1);drawFlying(kind,x,y,now*22+b.p,b.vx>0?1:-1);g.globalAlpha=1}
  }
};
/* single birds sitting on fences and signposts, which take off if you come close */
const PERCHES=[];
{let n=0;for(const s of SCENE)if(s.k==='fence'&&hash(s.x*3|0,s.y*3|0,371)<.16)PERCHES.push({x:s.x+.5,y:s.y,up:15,n:n++});
 for(const d of DETAILS)if((d.k==='signpost'||d.k==='hitch'||d.k==='woodpile')&&hash(d.x*3|0,d.y*3|0,372)<.7)PERCHES.push({x:d.x,y:d.y+.02,up:d.k==='signpost'?41:d.k==='hitch'?20:19,n:n++});}
ITEMS.push((items,depth,vis)=>{
  const night=time>19.5||time<5.5;
  for(const s of PERCHES){
    if(!vis(s))continue;
    const owl=night;if(owl&&(s.up<40||s.n%2))continue;
    if(!owl&&!s.gone&&(dist(s,P)<2.6||(P.kick>now&&dist(s,P)<12))){s.gone=now}
    if(s.gone&&now-s.gone>25&&dist(s,P)>9)s.gone=0;
    if(s.gone&&now-s.gone>2.5)continue;
    items.push({k:s.x+s.y+.05,f:()=>{const p=iso(s.x,s.y),y=p.y-s.up,kind=BIRD_NAMES[s.n%5],dir=s.n%2?1:-1;
      if(owl){g.drawImage(sprite('owl',paintOwl),p.x-48,y-100,96,120);if(Math.sin(now*.9+s.n)<.93)for(const d of[-2.6,2.6]){ell(p.x+d,y-13,1.7,1.7,'#ffd030');ell(p.x+d,y-13,.7,.9,'#100804')}return}
      if(s.gone){const u=now-s.gone;g.globalAlpha=clamp(2.5-u,0,1);drawFlying(kind,p.x+dir*u*90,y-6-u*70,now*22,dir);g.globalAlpha=1;return}
      const c=(now*.45+s.n*.7)%4;drawPerched(kind,c<2.6?0:c<3.4?2:(Math.sin(now*8)>0?1:0),p.x,y,dir)}});
  }
});
function paintOwl(){
  blob(0,-7,6,7.4,'#8a6c4a');ell(0,-4.6,3.8,4.4,'#d8c4a0');for(let i=0;i<6;i++)line(-3+(i%3)*3,-7+(i>2?3:0),-2+(i%3)*3,-5.4+(i>2?3:0),'#6a4c30',.7);
  blob(0,-13,6,5,'#8a6c4a');for(const d of[-1,1]){shape([d*2,-16,d*6,-21,d*5.6,-14],'#6a5038');blob(d*2.6,-13,2.7,2.7,'#e8d8b4',null)}shape([-1,-11.4,1,-11.4,0,-9],'#d8a030');for(const d of[-2,2])line(d,-.6,d,1,'#c8862c',1.4);
}

/* high up: geese crossing in a V, and a hawk turning over the open country */
const _rdWild=render;render=function(){
  _rdWild();
  if(time<6.5||time>18.5||weather.a>.4)return;
  g.save();g.translate(W/2,H/2);g.scale(Z,Z);
  const hw=W/Z/2,hh=H/Z/2,u=(now%46)/14;
  if(u<1){const x=-hw-90+u*(hw*2+240),y=-hh*.55+Math.sin(u*3)*20;
    for(let i=0;i<7;i++){const r=Math.ceil(i/2),side=i%2?1:-1,gx=x-r*17,gy=y+side*r*10,w=Math.sin(now*7+i)*6;
      ell(gx+22,gy+84,6,2,'#1c0c041c');for(const s of[-1,1]){const tx=gx-6,ty=gy+s*13-w;g.beginPath();g.moveTo(gx+4,gy);g.quadraticCurveTo(gx+2,gy+s*8-w,tx,ty);g.quadraticCurveTo(gx-4,gy+s*5-w*.4,gx-4,gy);g.closePath();g.fillStyle=s<0?'#8a7660':'#6e5c4a';g.fill();g.strokeStyle='#3a2a1e';g.lineWidth=.8;g.stroke()}
      shape([gx-6,gy,gx-11,gy-2.6,gx-10,gy+2.6],'#4a3a2e',null);blob(gx,gy,7,3,'#a8957a');line(gx+5,gy,gx+10,gy-1,'#2a2018',2.4);ell(gx+10.6,gy-1,2.1,1.8,'#2a2018');ell(gx+10,gy-.2,1,.7,'#f4ecd8');line(gx+12,gy-1,gx+14.4,gy-.6,'#d8a030',1.2)}}
  const a=now*.28,hx=Math.cos(a)*hw*.45+hw*.18,hy=Math.sin(a*1.3)*hh*.3-hh*.3,t=Math.sin(now*1.4)*3;
  ell(hx+30,hy+110,9,3,'#1c0c041c');
  for(const s of[-1,1]){shape([hx,hy-2,hx+s*13,hy-7-t,hx+s*27,hy-5-t*1.6,hx+s*22,hy-1-t,hx+s*24,hy+2-t,hx+s*16,hy+1-t,hx,hy+3],'#6a4428',INK,.8);line(hx+s*3,hy-1,hx+s*19,hy-4-t,'#a87c50',1)}
  blob(hx,hy+1,3.4,5,'#7a5030');ell(hx,hy-4,2.4,2.2,'#f0e4cc');shape([hx-1,hy-5.6,hx+1,hy-5.6,hx,hy-8],'#e8a020',null);shape([hx-3,hy+5,hx+3,hy+5,hx+5,hy+10,hx-5,hy+10],'#b0562c',INK,.7);
  g.restore();
};
chunks.clear();gtiles.clear();sprites.clear();
