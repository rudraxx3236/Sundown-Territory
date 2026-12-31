'use strict';
/* Sundown Territory: walk through a door into the room behind it. Each kind of building has its own
   furniture, people and counter. The world outside waits while you are indoors. */
(()=>{
let IN=null,fade=0,talk=null;
const WALL=112;
const at=(x,y,z=0)=>{const p=iso(x,y);return[p.x,p.y-z]};
const Q=(pts,c,edge=INK,lw=1)=>shape(pts.flatMap(p=>at(...p)),c,edge,lw);
const L=(a,b,c,w=1)=>line(...at(...a),...at(...b),c,w);
/* a solid block: top, the face toward lower-left (+y) and toward lower-right (+x) */
function box(x0,y0,x1,y1,z0,z1,c,top){
  Q([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],c);Q([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],shade(c,-.28));
  Q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],top||shade(c,.2));
  if(z1-z0>9){const d=z1-z0;for(const t of[.3,.62]){L([x0+.03,y1,z0+d*t],[x1-.03,y1,z0+d*t+1.4],'#2a100433',1);L([x1,y0+.03,z0+d*t+2],[x1,y1-.03,z0+d*t],'#1a08042c',1)}
    L([x0,y1,z1-1],[x1,y1,z1-1],'#ffe8c066',1.2);L([x1,y0,z1-1],[x1,y1,z1-1],'#ffe8c033',1.2);L([x1,y1,z0],[x1,y1,z1],'#ffd8a040',1)}
}
/* flat pictures on the two back walls: u runs along the wall */
const onL=(u0,u1,z0,z1,c,edge=INK)=>Q([[0,u0,z0],[0,u1,z0],[0,u1,z1],[0,u0,z1]],c,edge,1.2);
const onR=(u0,u1,z0,z1,c,edge=INK)=>Q([[u0,0,z0],[u1,0,z0],[u1,0,z1],[u0,0,z1]],c,edge,1.2);
const wallQ=(side,u0,u1,z0,z1,c,edge)=>(side==='L'?onL:onR)(u0,u1,z0,z1,c,edge);
const wp=(side,u,z)=>side==='L'?[0,u,z]:[u,0,z];
function windowAt(side,u){
  const night=time>18.3||time<6.5;
  wins?.push({side,u});
  wallQ(side,u-.1,u+1.1,41,88,'#4a2c18');wallQ(side,u-.06,u+1.06,43,85,'#8a5c34');wallQ(side,u,u+1,46,82,night?'#25304e':'#9fd0e8');
  if(!night){wallQ(side,u,u+1,66,82,'#7ab8e0',null);
    Q([[...wp(side,u,46)],[...wp(side,u,58)],[...wp(side,u+.22,64)],[...wp(side,u+.42,64)],[...wp(side,u+.55,54)],[...wp(side,u+.7,60)],[...wp(side,u+1,56)],[...wp(side,u+1,46)]],'#b8684a',null);
    wallQ(side,u,u+1,46,52,'#d8a86c',null);L(wp(side,u+.12,50),wp(side,u+.12,57),'#4a6a32',2);L(wp(side,u+.62,70),wp(side,u+.86,80),'#ffffff88',2)}else for(let i=0;i<5;i++)ell(...at(...wp(side,u+.15+i*.17,66+(i*7)%13)),.9,.9,'#fff8d0');
  L(wp(side,u+.5,46),wp(side,u+.5,82),'#6a4428',2.4);L(wp(side,u,64),wp(side,u+1,64),'#6a4428',2.4);
  wallQ(side,u-.16,u+1.16,39,44,'#a8743c');L(wp(side,u-.2,93),wp(side,u+1.2,93),'#c8a050',2);
  wallQ(side,u-.14,u+.16,44,86,'#8a3a2c');wallQ(side,u+.84,u+1.14,44,86,'#8a3a2c');wallQ(side,u-.18,u+1.18,86,92,'#7a5434');
}
function picture(side,u,z,w,col){wallQ(side,u,u+w,z,z+24,'#c8a050');wallQ(side,u+.07,u+w-.07,z+3,z+21,col||'#8aa0a8',null);const p=at(...wp(side,u+w/2,z+9));ell(p[0],p[1],5,4,'#5a6a3a')}
function poster(side,u){wallQ(side,u,u+.6,44,82,'#eadcb8');const p=at(...wp(side,u+.3,66));ell(p[0],p[1],5,6,'#6a4a30');for(const z of[52,56])L(wp(side,u+.1,z),wp(side,u+.5,z),'#6a4a30',1.2);L(wp(side,u+.1,76),wp(side,u+.5,76),'#8a2418',2.4)}
function shelves(side,u0,u1,kind){
  wallQ(side,u0,u1,26,92,'#4a2c18');
  for(const z of[30,50,70]){let i=0;for(let u=u0+.12;u<u1-.1;u+=.24,i++){const p=at(...wp(side,u,z+2)),c=['#4a7a3a','#8a4a20','#c8a050','#3a5a7a','#a83a2c','#d8d0b8'][(i*5+z)%6];
      if(kind==='bottles'){shape([p[0]-3,p[1],p[0]+3,p[1],p[0]+3,p[1]-9,p[0]+1,p[1]-12,p[0]+1,p[1]-15,p[0]-1,p[1]-15,p[0]-1,p[1]-12,p[0]-3,p[1]-9],c)}
      else if(kind==='rocks'){blob(p[0],p[1]-4,5,4,['#8a8a86','#a07a62','#d8b040','#6a8aa0'][(i+z)%4])}
      else if(i%3===0){shape([p[0]-5,p[1],p[0]+5,p[1],p[0]+5,p[1]-10,p[0]-5,p[1]-10],c)}else{blob(p[0],p[1]-6,4,6,c);ell(p[0],p[1]-12,3,1.4,'#e8dcc0')}}
    L(wp(side,u0,z),wp(side,u1,z),'#a87444',3.5)}
}
/* furniture: a footprint [x0,y0,x1,y1] to walk around and to sort by, and how to draw it */
const thing=(x0,y0,x1,y1,draw,flat)=>({x0,y0,x1,y1,draw,flat});
const table=(x,y,r=.55,cloth)=>thing(x-r,y-r,x+r,y+r,()=>{
  const p=at(x,y);shadow(p[0],p[1],r*34,r*17);limb(p[0],p[1],p[0],p[1]-20,'#5a3a22',5);blob(p[0],p[1]-21,r*40,r*20,cloth||'#8a5c34');ell(p[0]-r*10,p[1]-24,r*18,r*7,'#ffffff1a');
  blob(p[0]-8,p[1]-26,3.4,4.4,'#c8a050');shape([p[0]+6,p[1]-23,p[0]+13,p[1]-25,p[0]+15,p[1]-21,p[0]+8,p[1]-19],'#f4ead0');ell(p[0]+2,p[1]-20,3,1.8,'#d8b040')});
const chair=(x,y,back='y')=>thing(x-.22,y-.22,x+.22,y+.22,()=>{
  for(const[a,b]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])L([x+a,y+b,0],[x+a,y+b,14],'#4a2e18',2.6);
  if(back==='x')box(x-.22,y-.22,x-.14,y+.22,14,36,'#7a5030');if(back==='y')box(x-.22,y-.22,x+.22,y-.14,14,36,'#7a5030');
  box(x-.22,y-.22,x+.22,y+.22,13,16,'#8a5c34');if(back==='Y')box(x-.22,y+.14,x+.22,y+.22,14,36,'#7a5030')});
const stool=(x,y)=>thing(x-.18,y-.18,x+.18,y+.18,()=>{const p=at(x,y);for(const d of[-5,5])line(p[0]+d,p[1],p[0]+d*.5,p[1]-17,'#4a2e18',2.4);blob(p[0],p[1]-18,8,4,'#a83a2c')});
const counter=(x0,y0,x1,y1,c='#7a4a2a',extra)=>thing(x0,y0,x1,y1,()=>{
  box(x0,y0,x1,y1,0,30,c);box(x0-.05,y0-.05,x1+.05,y1+.05,30,35,'#a8743c','#c89058');
  for(let u=x0+.2;u<x1-.15;u+=.55)Q([[u,y1,5],[Math.min(u+.36,x1-.05),y1,5],[Math.min(u+.36,x1-.05),y1,25],[u,y1,25]],shade(c,-.15),'#c8a050',.8);extra&&extra()});
const barrel=(x,y,c='#8a5a30')=>thing(x-.3,y-.3,x+.3,y+.3,()=>{const p=at(x,y),[X,Y]=p;shadow(X,Y,14,6);shape([X-11,Y-28,X+11,Y-28,X+13,Y-14,X+11,Y,X-11,Y,X-13,Y-14],c);for(const h of[7,21])line(X-12,Y-h,X+12,Y-h,'#3a2a20',2.4);blob(X,Y-28,11,4.5,'#a87444')});
const sack=(x,y)=>thing(x-.3,y-.3,x+.3,y+.3,()=>{const[X,Y]=at(x,y);blob(X,Y-11,13,12,'#d0b884');shape([X-4,Y-21,X+4,Y-21,X+7,Y-28,X-7,Y-28],'#d0b884');line(X-5,Y-22,X+5,Y-22,'#6a4a28',2)});
const crate=(x,y,h=22)=>thing(x-.32,y-.32,x+.32,y+.32,()=>{box(x-.32,y-.32,x+.32,y+.32,0,h,'#b08048');L([x-.32,y+.32,0],[x+.32,y+.32,h],'#6a4a28',2);L([x+.32,y+.32,0],[x+.32,y-.32,h],'#5a3a20',2)});
const plant=(x,y)=>thing(x-.22,y-.22,x+.22,y+.22,()=>{const[X,Y]=at(x,y);shape([X-8,Y-14,X+8,Y-14,X+5,Y,X-5,Y],'#b0603a');for(let i=0;i<9;i++){const a=3.4+i*.33;line(X,Y-14,X+Math.cos(a)*15,Y-14+Math.sin(a)*20,i%2?'#4c6a2c':'#6a8a3c',2.4)}});
const stove=(x,y)=>thing(x-.4,y-.4,x+.4,y+.4,()=>{const[X,Y]=at(x,y);box(x-.4,y-.4,x+.4,y+.4,6,34,'#33333c');for(const[a,b]of[[-.3,.4],[.3,.4],[.4,-.3]])L([x+a,y+b,0],[x+a,y+b,6],'#1c1c22',3);L([x-.15,y-.15,34],[x-.15,y-.15,WALL],'#2a2a32',8);
  Q([[x-.2,y+.4,12],[x+.2,y+.4,12],[x+.2,y+.4,24],[x-.2,y+.4,24]],Math.sin(now*9)>0?'#ff9a30':'#ffb440','#1c1c22',2);blob(...at(x+.15,y+.1,38),7,5,'#8a8a94');ell(X,Y-18,40,24,'#ff9a3018')});
const bed=(x0,y0,col)=>thing(x0,y0,x0+1.2,y0+2,()=>{box(x0,y0,x0+1.2,y0+.12,0,40,'#6a4428');box(x0,y0+.12,x0+1.2,y0+2,6,18,'#7a5030');box(x0+.04,y0+.14,x0+1.16,y0+1.96,18,23,'#f0e8d8');box(x0+.02,y0+.7,x0+1.18,y0+1.98,19,25,col);
  for(const v of[1,1.35,1.7])L([x0+.02,y0+v,25],[x0+1.18,y0+v,25],shade(col,.3),1.4);box(x0+.25,y0+.22,x0+.95,y0+.6,23,28,'#fff6e8');box(x0,y0+1.94,x0+1.2,y0+2.04,0,26,'#6a4428')});
const dresser=(x0,y0,x1,y1)=>thing(x0,y0,x1,y1,()=>{box(x0,y0,x1,y1,0,42,'#7a4a2a');for(const z of[10,22,34])L([x1,y0+.06,z],[x1,y1-.06,z],'#4a2814',1.4);for(const z of[16,28])ell(...at(x1,(y0+y1)/2,z),1.8,1.8,'#d8b040');
  const[X,Y]=at((x0+x1)/2,(y0+y1)/2,42);blob(X,Y-7,4,7,'#3a7a8a');ell(X,Y-18,3,4,'#ffd860');ell(X,Y-16,16,12,'#ffcf6a22')});
const rug=(x0,y0,x1,y1,c)=>thing(x0,y0,x1,y1,()=>{Q([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],c,shade(c,-.4));Q([[x0+.18,y0+.18],[x1-.18,y0+.18],[x1-.18,y1-.18],[x0+.18,y1-.18]],'#00000000','#e8c878',2);Q([[(x0+x1)/2,y0+.35],[x1-.35,(y0+y1)/2],[(x0+x1)/2,y1-.35],[x0+.35,(y0+y1)/2]],shade(c,.25),'#e8c878',1)},true);
const bars=(x0,y0,x1,y1)=>thing(x0,y0,x1,y1,()=>{const along=x1-x0>y1-y0,n=9;for(let i=0;i<=n;i++){const t=i/n,x=along?x0+(x1-x0)*t:x1,y=along?y1:y0+(y1-y0)*t;L([x,y,0],[x,y,78],'#2a2a32',4);L([x-.02,y,2],[x-.02,y,76],'#7a7a88',1.2)}
  for(const z of[4,44,78])L(along?[x0,y1,z]:[x1,y0,z],[x1,y1,z],'#33333c',4)});
const horseIn=(x,y,col,face)=>thing(x-.45,y-.45,x+.45,y+.45,()=>{const p=iso(x,y);shadow(p.x,p.y,22,9);beast({walk:0,hurt:0,x,y,face,_p:col.length},'horse',p,col,face,{mane:'#1e120a'})});
const haystack=(x,y)=>thing(x-.45,y-.45,x+.45,y+.45,()=>{box(x-.45,y-.45,x+.45,y+.45,0,28,'#d8b450','#ecd070');for(let i=0;i<22;i++){const u=x-.4+hash(i,3,91)*.8,z=3+hash(i,4,91)*22;L([u,y+.45,z],[u+.12,y+.45,z+4],i%2?'#f8e090':'#8a6a20',1)}for(const u of[-.18,.18])L([x+u,y+.45,0],[x+u,y+.45,28],'#6a3418',2)});
const piano=(x,y)=>thing(x,y,x+.6,y+1.5,()=>{box(x,y,x+.42,y+1.5,0,52,'#4a2414');box(x+.42,y+.05,x+.6,y+1.45,24,28,'#5a2c18');Q([[x+.43,y+.12,28],[x+.6,y+.12,28],[x+.6,y+1.38,28],[x+.43,y+1.38,28]],'#f4ecd8');for(let v=.22;v<1.3;v+=.14)L([x+.43,y+v,29],[x+.52,y+v,29],'#1c1414',2);
  Q([[x+.43,y+.45,34],[x+.43,y+1.05,34],[x+.43,y+1.05,46],[x+.43,y+.45,46]],'#f4ecd0')});

/* ----- the rooms ----- */
const who=(x,y,coat,hat,o={})=>Object.assign({x,y,coat,hat,walk:0,hurt:0,face:Math.PI/2,_p:hash(x*7|0,y*7|0,5)*9,home:{x,y}},o);
const LOOK={
  saloon:['#7a3a30','#5a2c1c','#8a5a34'],store:['#5f7468','#3a4a40','#9a7248'],sheriff:['#9a845c','#5a4428','#8a6438'],bank:['#3f5a4a','#24382c','#a88a60'],stable:['#8a4a32','#5a2c1c','#8a6a44'],
  assay:['#8a5a44','#4a2c20','#94704a'],bait:['#4f6a7a','#2c3e4a','#8a6a48'],shack:['#6a6a48','#3e3e2a','#7a5a3a'],chapel:['#e0d8c4','#8a7a68','#a87c50'],depot:['#a05a3c','#5a2c20','#96704a'],barn:['#9a4030','#5a2018','#8a6a3c']
};
const HOUSE=[['#6a8a8a','#41605e','#a87c50','#8a3a2c'],['#b88a6a','#7a4a34','#94704a','#3a5a7a'],['#8a7a9a','#544868','#a8845c','#6a7a3a'],['#c0a866','#8a6a34','#8a6444','#7a3a5a']];
function plan(kind,v){
  const R={w:7,h:6,items:[],folk:[],spots:[],live:[],kind:kind==='house'?'home':kind,id:kind+v+(plan.n=(plan.n||0)+1),decor(){},floor:'plank',title:''},put=(...a)=>R.items.push(...a),man=(x,y,coat,hat,o,line)=>{const p=who(x,y,coat,hat,o);p.line=line;R.folk.push(p);return p};
  const counterSpot=(x,y,label)=>R.spots.push({x,y,label,use:true});
  if(kind==='saloon'){Object.assign(R,{w:9,h:7.4,title:'Saloon'});
    R.decor=()=>{shelves('R',.5,4.6,'bottles');wallQ('R',5,6.2,50,84,'#c8a050');wallQ('R',5.08,6.12,54,80,'#b8d8e0',null);windowAt('R',7);windowAt('L',1.2);picture('L',3,58,1,'#c89a70');poster('L',4.6);windowAt('L',5.6)};
    put(counter(.5,1.1,4.8,1.7,'#6a2e1c',()=>{for(const u of[1,2.2,3.6]){const[X,Y]=at(u,1.4,35);blob(X,Y-5,3,5,'#d8d0a0');ell(X,Y-11,2.4,1.2,'#fff')}}));
    for(const u of[1,1.9,2.8,3.7,4.5])put(stool(u,2.15));
    put(table(3,4.4,.6,'#2e6a44'),chair(2.1,4.4,'x'),chair(3,3.5,'y'),chair(3.1,5.3,'Y'),table(6.4,3,.55),chair(5.55,3,'x'),chair(6.4,2.15,'y'),table(6.6,5.6,.55),chair(6.6,4.75,'y'),piano(.15,4.3),barrel(.5,.45),barrel(8.5,.5),plant(8.6,6.8));
    man(2.4,.55,'#e8e0d0','#2a1c10',{keep:true},'What will it be, stranger?');
    man(2.1,4.4,'#4a6a8a','#c9a46a',{seated:true,face:0},'Sit in or ride on.');man(3,3.5,'#6a7a3a','#222222',{seated:true},'I am holding four aces. Keep that quiet.');man(6.4,2.15,'#8a4a6a','#3a2a20',{seated:true,name:'Rosa'},'You look like you have ridden a long way.');
    counterSpot(2.6,2.5,'Order at the bar');R.spots.push({x:1.1,y:5,label:'Play the piano',fn:()=>{[523,659,784,659,880,784].forEach((f,i)=>setTimeout(()=>beep(f,.2),i*190));talk={p:R.folk[3],s:'Play that one again!',t:3}}});
  }else if(kind==='store'){Object.assign(R,{title:'General Store'});
    R.decor=()=>{shelves('R',.4,4.2,'goods');shelves('L',.6,3.6,'goods');windowAt('R',5);windowAt('L',4.2);poster('R',6.3)};
    put(counter(2,2,5,2.6,'#7a4a2a',()=>{const[X,Y]=at(2.6,2.3,35);line(X,Y,X,Y-14,'#8a8a94',2);line(X-10,Y-14,X+10,Y-14,'#8a8a94',2);for(const d of[-10,10])blob(X+d,Y-9,6,3,'#c8a050');for(const[u,c]of[[3.6,'#a83a2c'],[4.2,'#3a5a7a']]){const[a,b]=at(u,2.3,35);blob(a,b-5,6,6,c);ell(a,b-10,5,2,'#e8dcc0')}}));
    put(barrel(.6,4.2),barrel(.7,5),sack(1.5,5.3),sack(2.2,5.5),crate(6.4,.8,26),crate(6.4,1.6),crate(6.5,3.6,30),sack(6.4,4.6),table(4.6,4.5,.6,'#b08a5a'),plant(.5,.5));
    man(3.4,1.4,'#e8e0d0','#6b4a2c',{keep:true},'Flour, shot, tonic. All fair priced.');counterSpot(3.5,3.1,'Buy at the counter');
  }else if(kind==='sheriff'){Object.assign(R,{title:'Sheriff’s Office'});
    R.decor=()=>{windowAt('R',1.2);for(const u of[2.8,3.55,4.3])poster('R',u);wallQ('L',1,2.6,40,84,'#5a381e');for(const u of[1.3,1.7,2.1]){L([0,u,48],[0,u,80],'#2a2a32',3);L([0,u,44],[0,u,56],'#7a5030',5)}windowAt('L',3.8)};
    put(counter(1.6,2.2,3.6,3,'#6a4424',()=>{const[X,Y]=at(2.2,2.6,35);shape([X-7,Y,X+5,Y-6,X+12,Y-2,X,Y+4],'#f4ead0');blob(...at(3,2.6,40),4,5,'#ffd860')}),chair(2.5,1.7,'y'),bars(4.8,0,7,2.4),bars(4.8,0,4.82,2.4),bed(5.6,.1,'#6a6a62'),barrel(.6,.5),crate(.55,5.2),table(5.6,4.4,.5),chair(4.85,4.4,'x'),stove(.7,4));
    man(2.5,1.7,'#3a4a6a','#c9a46a',{law:true,keep:true},'Posters are on the wall. Pick a name.');man(5.6,1.5,'#6a5a4a','#3a2a20',{face:Math.PI/2},'It was not my horse, I swear.');counterSpot(2.6,3.5,'Ask about bounties');
  }else if(kind==='bank'){Object.assign(R,{title:'Bank',floor:'check'});
    R.decor=()=>{windowAt('R',1);picture('R',2.8,58,1.1,'#8a9aa8');windowAt('L',3.6);const c=at(.0,1.5,44);onL(.6,2.5,6,88,'#6a6e78');g.save();g.translate(...c);g.transform(1,-.5,0,1,0,0);blob(0,0,22,22,'#8a909c');blob(0,0,15,15,'#6a707c');for(let i=0;i<6;i++){const a=i*1.047+.4;line(0,0,Math.cos(a)*20,Math.sin(a)*20,'#d8b040',3)}blob(0,0,5,5,'#d8b040');g.restore()};
    put(counter(1.6,2.3,7,2.9,'#5a3a24',()=>{for(let u=1.8;u<6.9;u+=.34)if(Math.abs(u-4.2)>.45)L([u,2.6,35],[u,2.6,70],'#c8a050',2.2);L([1.7,2.6,70],[6.9,2.6,70],'#c8a050',4);for(const u of[3.4,5]){const[X,Y]=at(u,2.75,36);for(let i=0;i<4;i++)ell(X,Y-i*2.4,5,2.4,i%2?'#d8b040':'#f4d060')}}),
      crate(5.6,.7,18),crate(6.4,.8,30),plant(6.6,5.4),plant(.5,5.4),table(1.6,4.6,.45),chair(.8,4.6,'x'),rug(3.2,3.6,5.6,5.6,'#2c5a44'));
    man(4.2,1.6,'#2a2a34','#1c1c22',{keep:true},'Your money is perfectly safe with us.');man(6,4.3,'#7a4a6a','#ddd0b0',{name:'Ada',face:-Math.PI/2},'The line has not moved in an hour.');counterSpot(4.2,3.3,'See the teller');
  }else if(kind==='stable'){Object.assign(R,{w:8,h:6,title:'Stable',floor:'straw'});
    R.decor=()=>{windowAt('R',1);windowAt('R',4);for(const u of[1,2.4,3.8]){const p=at(0,u,58);g.strokeStyle='#8a8a94';g.lineWidth=3;g.beginPath();g.arc(p[0],p[1],6,.5,6);g.stroke();L([0,u+.45,70],[0,u+.45,36],'#6a4428',3)}wallQ('R',6,7.4,30,62,'#6a3a1e')};
    put(bars(2.5,0,2.52,2),bars(5,0,5.02,2),horseIn(1.2,1.1,'#8a5a30',Math.PI/2),horseIn(3.8,1.1,'#d8d0c0',Math.PI/2),horseIn(6.4,1.1,'#2e2420',Math.PI*.7),haystack(.7,5),haystack(1.7,5.3),haystack(.6,3.9),counter(5.4,3.6,6.8,4.2),barrel(7.4,5.4,'#6a7a7a'),sack(7.5,3));
    man(6,3.1,'#8a6a3a','#6b4a2c',{keep:true},'She is a good mare. Feed her and she will run all day.');counterSpot(6,4.7,'Talk to the stable hand');
  }else if(kind==='assay'){Object.assign(R,{title:'Assay Office'});
    R.decor=()=>{shelves('R',.5,3.6,'rocks');windowAt('R',4.6);windowAt('L',1);poster('L',3);picture('L',4.2,56,1,'#a8a070')};
    put(counter(2,2.2,5,2.8,'#6a4028',()=>{const[X,Y]=at(2.8,2.5,35);line(X,Y,X,Y-18,'#c8a050',2.4);line(X-12,Y-18,X+12,Y-14,'#c8a050',2);blob(X-12,Y-10,7,3,'#c8a050');blob(X+12,Y-7,7,3,'#c8a050');for(const u of[3.8,4.3,4.7])blob(...at(u,2.5,39),6,4,'#e8b830')}),crate(6.4,.8),crate(6.4,1.6,32),barrel(.6,5),sack(1.4,5.4),table(5.6,4.6,.55),stove(.7,3.6));
    man(3.4,1.5,'#7a5a3a','#222222',{keep:true},'Show me the colour of it.');counterSpot(3.5,3.3,'Weigh your gold');
  }else if(kind==='bait'){Object.assign(R,{w:6,h:5.4,title:'Lakeside Bait'});
    R.decor=()=>{windowAt('R',1);wallQ('R',3,5.4,40,86,'#5a3a20');for(let u=3.2;u<5.3;u+=.35){L([u,0,30],[u+.25,0,98],'#c8a868',2);ell(...at(u+.06,0,46),3,3,'#8a8a94')}windowAt('L',2.4);for(const u of[.8,1.6]){const p=at(0,u,70);blob(p[0],p[1],6,14,'#6a9a9a');shape([p[0]-5,p[1]+13,p[0]+5,p[1]+13,p[0],p[1]+20],'#6a9a9a');ell(p[0]-2,p[1]-7,1.6,1.6,INK)}};
    put(counter(1.4,1.8,3.6,2.4),barrel(5.4,.6,'#4a6a7a'),barrel(5.4,1.4),barrel(.6,4.4),crate(5.3,3.4),sack(1.4,4.6),table(4.2,4,.5),chair(3.35,4,'x'));
    man(2.4,1.2,'#4a6a8a','#c9a46a',{keep:true},'They bite best at dawn.');counterSpot(2.5,2.9,'Talk to the angler');
  }else if(kind==='shack'){Object.assign(R,{w:6,h:5.4,title:'Marsh Shack'});
    R.decor=()=>{windowAt('R',3.4);shelves('R',.4,2.4,'goods');for(const u of[.8,1.4,2,3.4,4]){L([0,u,100],[0,u,78],'#8a7a50',1.6);blob(...at(0,u,74),4,8,u%1>.5?'#6a7a3a':'#8a6a3a')}};
    put(stove(1,.9),bed(4.6,.3,'#5a6a3a'),table(2.8,3,.6),chair(1.95,3,'x'),chair(2.8,3.85,'Y'),barrel(.5,4.6),sack(5.4,4.6),crate(.6,3),rug(2,2,4,4.4,'#6a4a2a'));
    man(1.9,1.3,'#5a5a3c','#3a2a20',{keep:true},'Stew is on. Do not ask what is in it.');counterSpot(1.8,1.9,'Look in the pot');
  }else if(kind==='chapel'){Object.assign(R,{w:7,h:8,title:'Chapel'});
    R.decor=()=>{for(const u of[1,3.2,5.4]){wallQ('L',u,u+.8,34,88,'#4a3a6a');wallQ('L',u+.08,u+.72,38,62,'#c8506a',null);wallQ('L',u+.08,u+.72,62,84,'#e0b848',null);L([0,u+.4,36],[0,u+.4,86],'#4a3a6a',2.4)}for(const u of[.6,5.2]){wallQ('R',u,u+.8,34,88,'#4a3a6a');wallQ('R',u+.08,u+.72,38,84,'#5a8ac0',null);L([u,0,60],[u+.8,0,60],'#4a3a6a',2.4)}L([3.5,0,46],[3.5,0,104],'#6a4428',8);L([2.9,0,88],[4.1,0,88],'#6a4428',8)};
    put(counter(2.6,.8,4.4,1.4,'#d8d0c0',()=>{for(const u of[2.9,4.1]){const[X,Y]=at(u,1.1,35);line(X,Y,X,Y-10,'#f4ecd0',3);ell(X,Y-13,2,3.4,'#ffc840');ell(X,Y-12,12,10,'#ffcf6a28')}}),rug(3,1.8,4,7.6,'#8a2c24'));
    for(const y of[3,4.3,5.6,6.9])for(const[a,b]of[[.5,2.7],[4.3,6.5]])put(thing(a,y,b,y+.45,()=>{box(a,y+.34,b,y+.45,10,32,'#7a5030');box(a,y,b,y+.34,10,15,'#8a5c34');for(const u of[a+.05,b-.13])box(u,y,u+.08,y+.45,0,22,'#6a4428')}));
    man(3.5,.5,'#22222a','#1c1c22',{keep:true},'All are welcome here. Even you.');man(1.6,4.5,'#6a4a5a','#ddd0b0',{seated:true,face:-Math.PI/2,name:'Mary'},'Hush, now.');counterSpot(3.5,2,'Speak with the preacher');R.spots.at(-1).use=false;R.spots.at(-1).fn=()=>{talk={p:R.folk[0],s:'Ride careful, and be kinder than the country is.',t:4};beep(392,.6)};
  }else if(kind==='depot'){Object.assign(R,{title:'Railway Depot'});
    R.decor=()=>{windowAt('R',4.6);wallQ('R',1,3,42,88,'#2a3a30');for(let z=52;z<84;z+=8)L([1.2,0,z],[2.8,0,z],'#e8dcc0',1.4);const c=at(3.8,0,86);blob(c[0],c[1],13,13,'#c8a050');blob(c[0],c[1],10,10,'#f4ecd8');line(c[0],c[1],c[0],c[1]-8,INK,1.8);line(c[0],c[1],c[0]+5,c[1]+2,INK,2);windowAt('L',1);windowAt('L',3.4)};
    put(counter(1.2,1.6,3.2,2.2,'#5a3a24',()=>{for(let u=1.4;u<3.1;u+=.3)L([u,1.9,35],[u,1.9,66],'#2a2a32',2);L([1.3,1.9,66],[3.1,1.9,66],'#2a2a32',4)}),thing(.3,3,.8,5,()=>{box(.3,3,.42,5,10,34,'#7a5030');box(.42,3,.8,5,10,15,'#8a5c34')}),thing(3.4,4.6,5.4,5.1,()=>{box(3.4,4.98,5.4,5.1,10,32,'#7a5030');box(3.4,4.6,5.4,4.98,10,15,'#8a5c34')}),crate(6.3,.8),crate(6.3,1.6,30),crate(6.3,4.4,16),sack(6.4,3.4),plant(.5,.5));
    man(2.2,1,'#2c4478','#1e3054',{keep:true},'Trains run on time. Mostly.');man(.6,3.9,'#8a5a3a','#6b4a2c',{seated:true,face:0},'Waiting on my brother from back east.');counterSpot(2.2,2.7,'Read the timetable');
  }else if(kind==='barn'){Object.assign(R,{w:8,h:7,title:'Barn',floor:'straw'});
    R.decor=()=>{wallQ('R',.3,4,66,72,'#6a4428');for(let u=.5;u<3.8;u+=.5){const p=at(u,0,80);blob(p[0],p[1],14,9,'#d8b450')}windowAt('R',5.6);for(const u of[1,1.8,2.6]){L([0,u,30],[0,u+.2,86],'#7a5030',3.4);for(const d of[-.12,0,.12])L([0,u+.2+d,86],[0,u+.2+d*1.4,98],'#8a8a94',1.8)}windowAt('L',4.4)};
    put(haystack(.7,.7),haystack(1.7,.7),haystack(.7,1.7),haystack(6.8,5.8),haystack(7.3,4.8),bars(5.4,0,5.42,2.6),horseIn(6.7,1.3,'#a06a3a',Math.PI*.6),barrel(.6,5.6),sack(1.5,6.2),sack(.6,6.4),crate(3,3.4,20),crate(3.7,3.5,14));
    man(4.6,2.4,'#8a4a30','#c8a040',{keep:true},'Mind the pitchforks.');R.spots.push({x:2.2,y:1.8,label:'Search the hay',fn:()=>{if(R.searched)return toast('Just hay');R.searched=true;const n=2+(Math.random()*5|0);P.money+=n;toast(`Found $${n} in the hay`);beep(880,.2)}});
  }else{const[a,b,c,d]=HOUSE[v];Object.assign(R,{title:'Home',wall:[a,b,c],w:6.6,h:5.6});
    if(v%2===0){R.decor=()=>{windowAt('R',2.2);picture('R',4.2,58,.9);windowAt('L',1.4);picture('L',3.4,60,.8,'#c8a888')};
      put(bed(.2,.2,d),dresser(1.6,.1,2.4,.6),stove(5.9,.7),table(3.6,3.2,.6,'#e0d4bc'),chair(2.75,3.2,'x'),chair(3.6,2.35,'y'),rug(1.8,2,5.2,4.8,d),plant(.45,5),barrel(6.1,4.9),crate(6,2.2))}
    else{R.decor=()=>{windowAt('R',.8);shelves('R',3,5,'goods');windowAt('L',3.2);wallQ('L',.6,2,0,62,'#8a7a70');onL(.85,1.75,0,36,'#1c1414');wallQ('L',.5,2.1,62,70,'#6a4428')};R.live.push(()=>{const p=at(.05,1.3,12);ROOMS.glow(p[0]+14,p[1]+8,70,44,.55+Math.sin(now*9)*.06);L([.02,.9,3],[.02,1.7,3],'#4a2414',5);for(let i=0;i<3;i++){const q=at(.02,1.05+i*.3,4);ROOMS.flame(q[0],q[1],4.4-(i!==1),i)}});
      put(bed(5.2,.2,d),dresser(.1,3.9,.6,4.8),table(3,3.4,.55),chair(2.15,3.4,'x'),chair(3.85,3.4,'x'),chair(1.3,1.6,'x'),rug(.8,.8,3,2.8,d),sack(6.1,4.9),plant(2,.45))}
    const lines=['Wipe your boots.','Coffee is on the stove, if you want it.','Not often we get callers.','If you are selling something, we have it.'];
    man(4.6,2.6,['#4a6a8a','#8a4a6a','#6a7a3a','#a86a30'][v],['#c9a46a','#3a2a20','#222222','#6b4a2c'][v],v%2?{name:['','Rosa','','Ada'][v]}:{},lines[v]);
    R.spots.push({x:v%2?5.8:.8,y:2.6,label:'Rest a while',fn:()=>{if(P.hp>=P.maxHp&&P.st>=100)return toast('You are already rested');P.hp=Math.min(P.maxHp,P.hp+25);P.st=100;time=(time+1)%24;fade=1.4;toast('You rest for an hour');beep(440,.4)}});
  }
  if(!R.wall)R.wall=LOOK[kind];R.exit={x:R.w/2,y:R.h};return R;
}

/* ----- drawing the room ----- */
/* floor, walls and fixtures are painted once for each room, then copied */
let shellPic=null,shellKey='',wins=null;
function shellFor(R,night,k){
  const{w,h}=R,x=-h*32-16,y=-WALL-24,cw=(w+h)*32+32,ch=(w+h)*16+WALL+56,key=R.id+'|'+k.toFixed(3)+'|'+night+'|'+(document.fonts?.status||'');
  if(key!==shellKey){
    shellKey=key;shellPic=shellPic||document.createElement('canvas');shellPic.width=Math.ceil(cw*k);shellPic.height=Math.ceil(ch*k);
    const main=g;g=shellPic.getContext('2d');g.setTransform(k,0,0,k,-x*k,-y*k);g.lineJoin=g.lineCap='round';wins=[];
    try{ROOMS.shell(R,R.kind,night,wins)}finally{g=main}
    R.wins=wins;wins=null;
  }
  g.drawImage(shellPic,0,0,shellPic.width,shellPic.height,x,y,cw,ch);
}
function drawRoom(){
  const R=IN.r,[wall,dark]=R.wall,{w,h}=R,night=time>18.3||time<6.5;
  rect(0,0,W,H,'#120a06');
  ROOMS.backdrop(night?'#4a2c1cc0':'#6a4426c0');
  const wide=(w+h)*32+40,tall=(w+h)*16+WALL+30,narrow=W<620,S=narrow?Math.max(Math.min((W-12)/wide,(H-150)/tall),Math.min(.95,(H-330)/tall)):Math.min((W-12)/wide,(H-150)/tall,2);
  /* on a narrow screen the room is drawn larger and slides to keep you in view */
  const spill=Math.max(0,(wide*S-W)/2);
  g.save();g.translate(W/2-(w-h)*16*S+(spill?clamp((w-h)*16*S-(IN.x-IN.y)*32*S,-spill,spill):0),H/2-((w+h)*16-WALL)/2*S+14);g.scale(S,S);
  ROOMS.plinth(w,h);
  shellFor(R,night,g.getTransform().a);
  for(const f of R.live)f();
  const door=[R.exit.x-.6,R.exit.x+.6];
  ROOMS.under(R,R.kind);
  /* everyone and everything, farthest first */
  const list=R.items.filter(f=>!f.flat).concat([...R.folk,P].map(e=>({x0:e.x-.2,y0:e.y-.2,x1:e.x+.2,y1:e.y+.2,man:e,draw(){
    const p=iso(e===P?IN.x:e.x,e===P?IN.y:e.y);
    if(e===P)drawMan(P,p.x,p.y,'#000000','#000000',false);else drawMan(e,p.x,p.y,e.coat,e.hat,!!e.seated)}})));
  const me=list.find(i=>i.man===P);Object.assign(me,{x0:IN.x-.2,y0:IN.y-.2,x1:IN.x+.2,y1:IN.y+.2});
  /* a seated person goes on top of the chair they share a spot with */
  const under=(t,p)=>p.man?.seated&&!t.man&&p.man.x>t.x0&&p.man.x<t.x1&&p.man.y>t.y0&&p.man.y<t.y1;
  const behind=(a,b)=>{if(under(b,a))return false;if(under(a,b))return true;
    if(a.x1<=b.x0+.01)return true;if(b.x1<=a.x0+.01)return false;if(a.y1<=b.y0+.01)return true;if(b.y1<=a.y0+.01)return false;return a.x0+a.x1+a.y0+a.y1<b.x0+b.x1+b.y0+b.y1};
  const seen=new Set(),order=[],visit=a=>{if(seen.has(a))return;seen.add(a);for(const b of list)if(b!==a&&!seen.has(b)&&behind(b,a))visit(b);order.push(a)};
  list.sort((a,b)=>a.x0+a.y0-b.x0-b.y0).forEach(visit);order.forEach(i=>i.draw());
  /* front edge of the floor and the door posts */
  for(const[a,b]of[[[0,h],[door[0],h]],[[door[1],h],[w,h]],[[w,0],[w,h]]]){Q([[...a,0],[...b,0],[...b,9],[...a,9]],shade(dark,-.1));L([...a,9],[...b,9],shade(dark,.35),3)}
  for(const x of door){box(x-.07,h-.1,x+.07,h+.04,0,44,'#6a4428')}
  ROOMS.over(R,R.kind,night,R.wins||[]);
  if(talk){const e=talk.p,[X,Y]=at(e.x,e.y,e.seated?52:66);g.font="14px 'Zilla Slab',serif";const tw=g.measureText(talk.s).width+18;shape([X-tw/2,Y-26,X+tw/2,Y-26,X+tw/2,Y-4,X+5,Y-4,X,Y+3,X-5,Y-4,X-tw/2,Y-4],'#f8edd2','#2b1b12',1.6);g.fillStyle='#2b1b12';g.textAlign='center';g.fillText(talk.s,X,Y-11)}
  g.restore();
  /* phones have no clear space for a name between the dials and the room */
  if(!narrow){const ty=Math.max(92,H*.12,window.HUD_TOP||0);g.textAlign='center';g.font="22px Rye,serif";g.fillStyle='#000';g.fillText(R.title,W/2+2,ty+2);g.fillStyle='#ffd77a';g.fillText(R.title,W/2,ty);}
  if(fade>0)rect(0,0,W,H,`rgba(10,6,4,${Math.min(1,fade)})`);
}

/* ----- going in, moving about, coming out ----- */
function enter(b,outside){
  if(foes.some(f=>f.hp>0&&(f.alert||f.law)&&dist(f,P)<10))return toast('No time for that with them on your heels');
  const kind=b.sign==='CHAPEL'?'chapel':b.sign==='BARN'?'barn':b.use,v=hash(b.x,b.y,57)*4|0;
  const r=plan(kind,v);IN={b,r,x:r.exit.x,y:r.h-.55,outside,face:P.face};fade=1;talk=null;P.face=-Math.PI*.6;P.vx=P.vy=0;keys.clear();
  if(typeof clearSays==='function')clearSays();horse.coming=false;shots=[];marks.length=0;if(steady)toggleSteady();beep(330,.08);
}
function leaveRoom(){if(!IN)return;P.face=Math.PI/2;P.vx=P.vy=0;IN=null;talk=null;beep(260,.08)}
const hit=(x,y)=>x<.25||y<.25||x>IN.r.w-.2||y>IN.r.h-.12||IN.r.items.some(f=>!f.flat&&x>f.x0-.16&&x<f.x1+.16&&y>f.y0-.16&&y<f.y1+.16)||IN.r.folk.some(e=>!e.seated&&Math.hypot(e.x-x,e.y-y)<.42);
function walk(dt){
  time=(time+dt/25)%24;P.cool-=dt;P.hurt-=dt;fade-=dt*3;
  if(P.reload>0&&(P.reload-=dt)<=0){const n=Math.min(cap()-P.clip,P.ammo);P.clip+=n;P.ammo-=n}
  if(talk&&(talk.t-=dt)<=0)talk=null;
  let ix=(keys.has('KeyD')||keys.has('ArrowRight'))-(keys.has('KeyA')||keys.has('ArrowLeft')),iy=(keys.has('KeyS')||keys.has('ArrowDown'))-(keys.has('KeyW')||keys.has('ArrowUp'));
  if(stick){ix=stick.dx;iy=stick.dy}
  P.st=Math.min(100,P.st+20*dt);
  if(Math.hypot(ix,iy)<=.15)return;
  const wx=ix/TW+iy/TH,wy=iy/TH-ix/TW,m=Math.hypot(wx,wy),sp=(keys.has('ShiftLeft')||keys.has('ShiftRight')?3.8:2.6)*dt,dx=wx/m*sp,dy=wy/m*sp;
  P.face=Math.atan2(wy,wx);
  /* slide along whatever is in the way */
  let moved=false;if(dx&&!hit(IN.x+dx,IN.y)){IN.x+=dx;moved=true}if(dy&&!hit(IN.x,IN.y+dy)){IN.y+=dy;moved=true}
  if(moved)P.walk+=sp*4;
  if(dy>0&&IN.y>IN.r.h-.25&&Math.abs(IN.x-IN.r.exit.x)<.6)leaveRoom();
}
const _updIn=update;update=function(dt){IN?walk(dt):_updIn(dt)};
const _rndIn=render;render=function(){IN?drawRoom():_rndIn()};
for(const[name,set]of[['shoot',f=>shoot=f],['whistle',f=>whistle=f],['toggleSteady',f=>toggleSteady=f]]){const was={shoot,whistle,toggleSteady}[name];set(function(...a){if(!IN)return was(...a)})}

const DOOR=/^(Enter |Knock$|Look in the barn$|Read the timetable$)/;
const _intIn=interaction;interaction=function(){
  if(IN){
    const R=IN.r,near=(o,d)=>Math.hypot(o.x-IN.x,o.y-IN.y)<d;
    if(Math.hypot(R.exit.x-IN.x,R.exit.y-IN.y)<1)return{text:'Step outside',fn:leaveRoom};
    const s=R.spots.filter(s=>near(s,1)).sort((a,b)=>Math.hypot(a.x-IN.x,a.y-IN.y)-Math.hypot(b.x-IN.x,b.y-IN.y))[0];
    if(s){if(!s.use)return{text:s.label,fn:s.fn};if(IN.outside)return{text:s.label,fn:IN.outside};}
    const e=R.folk.find(e=>near(e,1.15));
    if(e)return{text:'Talk',fn:()=>{talk={p:e,s:e.line,t:3.5};if(!e.seated)e.face=Math.atan2(IN.y-e.y,IN.x-e.x);beep(520,.06)}};
    return null;
  }
  const a=_intIn();if(P.riding||aboard)return a;
  /* someone loitering in a doorway never stops you going in */
  if(a&&/^Greet\b/.test(a.text)){
    const b=buildings.find(b=>(b.use==='house'||b.use==='depot'||b.sign==='CHAPEL'||{bank:1,assay:1,bait:1,shack:1}[b.use])&&dist(P,b.door)<1.2);
    if(b){const fn={bank:bankMenu,assay:assayShop,bait:baitShop,shack}[b.use]||null;return{text:b.use==='house'?'Go inside':'Enter '+b.sign.toLowerCase(),fn:()=>enter(b,fn)}}
  }
  if(!a){const c=buildings.find(b=>b.sign==='CHAPEL'&&dist(P,b.door)<1.5);return c?{text:'Enter chapel',fn:()=>enter(c)}:null}
  if(!DOOR.test(a.text))return a;
  const b=buildings.filter(b=>dist(P,b.door)<1.6).sort((x,y)=>dist(x.door,P)-dist(y.door,P))[0];
  if(!b||!(b.use||b.sign==='CHAPEL'))return a;
  const text=a.text==='Knock'?'Go inside':a.text==='Look in the barn'?'Enter barn':a.text==='Read the timetable'?'Enter depot':a.text;
  return{text,fn:()=>enter(b,b.use==='house'?null:a.fn)};
};
/* a new game, a loaded game or a death always starts out of doors */
const _reIn=restore;restore=function(d){IN=null;return _reIn(d)};
const _tiIn=title;title=function(){IN=null;_tiIn()};
window.ROOM={get now(){return IN},leave:leaveRoom,enter};
})();
