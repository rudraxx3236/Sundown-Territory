'use strict';
/* Sundown Territory: lived-in camps. Trampled ground, proper canvas tents, wagons, cook fires,
   bedrolls, stores and washing lines, for the outlaws' camps and the gang's own. Each piece is
   painted once and then copied. */
(()=>{
const BAKED=new Map();
/* a = x east-south, b = y south-west, z = height: the same slant as the world */
const P3=(a,b,z=0)=>[(a-b)*32,(a+b)*16-z];
const F=(fill,pts,edge)=>shape(pts.flatMap(p=>P3(...p)),fill,edge===undefined?INK:edge,1.2);
const L=(p,q,c,w=1)=>line(...P3(...p),...P3(...q),c,w);
const Lb=(p,q,c,w)=>limb(...P3(...p),...P3(...q),c,w);
function bake(key,p,w,h,ox,oy,paint,res=2){
  /* shadows swing and stretch with the sun: leave them room, and repaint as it moves */
  w+=90;ox+=45;key+='|'+Math.round(clamp((time-12)/6,-1,1)*3);
  let c=BAKED.get(key);
  if(!c){c=document.createElement('canvas');c.width=w*res;c.height=h*res;const main=g;g=c.getContext('2d');g.setTransform(res,0,0,res,ox*res,oy*res);try{paint()}finally{g=main}BAKED.set(key,c)}
  g.drawImage(c,p.x-ox,p.y-oy,w,h);
}
const R=(i,k=0)=>hash(i,k,71);
function box(a,b,z,la,lb,h,col){
  F(shade(col,-.12),[[a,b+lb,z],[a+la,b+lb,z],[a+la,b+lb,z+h],[a,b+lb,z+h]]);
  F(shade(col,-.34),[[a+la,b,z],[a+la,b+lb,z],[a+la,b+lb,z+h],[a+la,b,z+h]]);
  F(shade(col,.16),[[a,b,z+h],[a+la,b,z+h],[a+la,b+lb,z+h],[a,b+lb,z+h]]);
}
function barrel(x,y,col='#8a5a30'){
  shape([x-9,y-22,x+9,y-22,x+11,y-12,x+9,y,x-9,y,x-11,y-12],col);
  for(const d of[-5,0,5])line(x+d,y-20,x+d*1.15,y-2,shade(col,-.3),1);
  for(const v of[5,17])line(x-10,y-v,x+10,y-v,'#3a3a3e',2);
  blob(x,y-22,9,3.6,shade(col,.14));
}
function sack(x,y,col='#cbb385'){shape([x-10,y,x-11,y-9,x-5,y-17,x-2,y-15,x+2,y-19,x+4,y-15,x+10,y-9,x+9,y],col);line(x-5,y-15,x+4,y-15,'#6a4a28',1.5)}

/* ----- the pieces ----- */
const ART={
  tent(v,snow){
    const col=['#e6d6a8','#bdae7c','#cf9062','#a3ac8c'][v%4],A=.82,B=.68,H=46;
    shadow(4,4,52,19);
    F('#6a4a30',[[-A,-B],[A,-B],[A,B],[-A,B]],null);
    F(shade(col,-.28),[[-A,-B],[A,-B],[A,0,H],[-A,0,H]]);
    F(shade(col,-.14),[[A,-B],[A,B],[A,0,H]]);                               // gable end
    F('#2a1a10',[[A+.01,-B*.55],[A+.01,B*.55],[A+.01,0,H*.78]]);             // doorway
    F('#8a3a28',[[A+.02,-B*.34],[A+.02,B*.2],[A+.02,B*.1,7],[A+.02,-B*.28,7]]);   // a blanket inside
    F(shade(col,.1),[[A+.03,B*.55],[A+.24,B*.82],[A+.03,.04,H*.74]]);        // flap tied back
    F(shade(col,-.04),[[A+.03,-B*.55],[A+.2,-B*.8],[A+.03,-.04,H*.74]]);
    F(col,[[-A,B],[A,B],[A,0,H],[0,0,H-4],[-A,0,H]]);                         // the lit slope, sagging at the ridge
    for(const a of[-.42,0,.42])L([a,B],[a,0,H-4+Math.abs(a)*6],shade(col,-.2),1);
    L([-A,B*.5,H*.5],[A,B*.5,H*.5],'#fff6da88',1);
    const pa=R(v,3)*.6-.55;F(shade(col,-.22),[[pa,B*.72,H*.28],[pa+.34,B*.72,H*.28],[pa+.34,B*.45,H*.55],[pa,B*.45,H*.55]]);
    for(let i=0;i<5;i++)L([pa+i*.085,B*.72,H*.28],[pa+i*.085,B*.68,H*.32],'#4a3018',1);
    Lb([-A,0,H-1],[-A,0,H+10],'#6a4428',3);Lb([A,0,H-1],[A,0,H+10],'#6a4428',3);Lb([-A,0,H],[A,0,H],'#8a6238',2);
    for(const[s,a]of[[-A-.42,-A],[A+.46,A]]){L([a,0,H+6],[s,a<0?.2:.34],'#7a5a34',1);Lb([s,a<0?.2:.34],[s,a<0?.2:.34,6],'#5a3a20',3)}
    for(const a of[-A,-.2,.4]){L([a,B],[a-.08,B+.26],'#7a5a34',1);Lb([a-.08,B+.26],[a-.08,B+.26,4],'#5a3a20',2.5)}
    if(snow){F('#f2f5f8',[[-A,.16,H-9],[A,.16,H-9],[A,0,H+2],[0,0,H-2],[-A,0,H+2]]);L([-A,B],[A,B],'#eef2f6',3)}
  },
  wagon(v,snow){
    shadow(2,6,66,24);
    const wheel=(a,b)=>{const[x,y]=P3(a,b,14);g.save();g.translate(x,y);g.transform(1,.5,0,1,0,0);
      blob(0,0,13,14,'#3a2414');ell(0,0,9.5,10.5,'#8a6238');for(let i=0;i<8;i++){const t=i*.785;line(0,0,Math.cos(t)*10,Math.sin(t)*11,'#3a2414',2)}blob(0,0,3,3,'#b0905a');g.restore()};
    wheel(-.72,-.5);wheel(.72,-.5);
    Lb([1.05,0,14],[1.85,.1,3],'#6a4428',4);
    box(-1.05,-.48,14,2.1,.96,17,'#8a5630');
    for(const z of[20,26])L([-1.05,.49,z],[1.05,.49,z],'#4a2a14',1);
    for(const a of[-.7,0,.7])L([a,.5,14],[a,.5,31],'#3a3a3e',2.5);
    /* canvas over hoops */
    const col=v%2?'#d9c692':'#efe2ba',hoop=a=>[[a,.5,31],[a,.46,52],[a,.22,66],[a,0,70],[a,-.22,66],[a,-.46,52],[a,-.5,31]];
    F(shade(col,-.2),[...hoop(-.98),...hoop(.98).reverse()]);
    F(col,[[-.98,.5,31],[.98,.5,31],[.98,.46,52],[.98,.22,66],[.98,0,70],[-.98,0,70],[-.98,.22,66],[-.98,.46,52]]);
    F(shade(col,-.12),hoop(.98));F('#2e1c10',hoop(.99).map(([a,b,z])=>[a,b*.6,31+(z-31)*.66]));
    for(const a of[-.55,-.1,.35]){const h=hoop(a);for(let i=0;i<3;i++)L(h[i],h[i+1],shade(col,-.28),1.6)}
    L([-.98,.46,52],[.98,.46,52],'#fff8e088',1.5);
    wheel(-.72,.6);wheel(.72,.6);
    barrel(...P3(-.2,.82,0),'#7a4a28');
    if(snow)L([-.98,0,70],[.98,0,70],'#f4f7fa',5);
  },
  fire(){
    blob(0,0,26,13,'#4a3426',null);blob(0,0,17,8,'#2a201c',null);
    for(let i=0;i<11;i++){const t=i*.571;blob(Math.cos(t)*21,Math.sin(t)*10.5,4.6,3.4,['#8a8278','#6e675e','#a09888'][i%3])}
    limb(-13,3,12,-4,'#5a3820',4.5);limb(-11,-5,13,4,'#4a2c18',4.5);limb(-2,7,3,-7,'#6a4428',4);
  },
  spit(){ // the tripod and pot stand over the flames
    limb(-24,6,-1,-46,'#3a2a1c',2.6);limb(24,2,1,-46,'#3a2a1c',2.6);limb(3,-10,0,-46,'#3a2a1c',2.2);
    line(0,-44,0,-30,'#2a2a2e',1.4);blob(0,-23,10,8,'#2c2c32');ell(0,-28,8,3,'#4a4a52');ell(0,-28,6,2,'#b06a30');line(-8,-30,0,-36,'#2a2a2e',1.4);line(8,-30,0,-36,'#2a2a2e',1.4);
  },
  log(v){
    shadow(0,4,30,9);const d=v%2?[[0,-.55],[0,.55]]:[[-.55,0],[.55,0]];
    Lb([...d[0],6],[...d[1],6],'#7a5030',11);const[x,y]=P3(...d[1],6);blob(x,y,5.5,5.8,'#c89c66');blob(x,y,2.6,2.8,'#9a7044',null);
    L([...d[0],10],[...d[1],10],'#a87a4c',2);
  },
  bedroll(v){
    const col=['#9a3a2c','#3e5a72','#6a6a3a'][v%3];
    shadow(0,3,34,13);
    F('#b8a888',[[-.56,-.28,2],[.56,-.28,2],[.56,.28,2],[-.56,.28,2]]);
    F(col,[[-.3,-.3,5],[.56,-.3,5],[.56,.3,5],[-.3,.3,5]]);
    for(const a of[-.05,.2,.42])L([a,-.3,5.5],[a,.3,5.5],'#e8d8a8',1.6);
    F(shade(col,-.3),[[-.3,.3,5],[.56,.3,5],[.56,.3,0],[-.3,.3,0]]);
    /* a saddle for a pillow */
    const[x,y]=P3(-.48,0,8);shape([x-13,y+2,x-9,y-10,x-3,y-4,x+6,y-7,x+12,y-13,x+12,y+1,x+4,y+7,x-6,y+7],'#7a4420');
    blob(x+11,y-13,3,2.4,'#c89a40');line(x-2,y+3,x-4,y+14,'#4a2a14',2.5);blob(x-4,y+15,3,2,'#b0a890');
  },
  stores(v){
    shadow(0,4,44,16);
    box(-.72,-.55,0,.62,.62,26,'#a8793f');box(-.66,-.5,26,.48,.48,18,'#94662f');
    L([-.72,.07,13],[-.1,.07,13],'#5a3a1c',2);L([-.66,-.02,35],[-.18,-.02,35],'#5a3a1c',1.6);
    {const[x,y]=P3(-.4,.08,9);line(x-6,y-2,x+6,y+4,'#3a2410',2);line(x+6,y-6,x-6,y+8,'#3a2410',1)}
    barrel(...P3(.35,-.38));barrel(...P3(.62,.05),v%2?'#6a4428':'#94622e');sack(...P3(-.05,.55));sack(...P3(.4,.62),'#b59a68');
    {const[x,y]=P3(.35,-.38,22);limb(x-4,y-3,x+5,y-6,'#3e6a48',4);limb(x+5,y-6,x+9,y-8,'#3e6a48',2)}
  },
  rack(){
    shadow(0,3,30,9);
    Lb([-.5,0],[-.5,0,32],'#6a4428',4);Lb([.5,0],[.5,0,32],'#6a4428',4);Lb([-.55,0,26],[.55,0,26],'#8a6238',3.5);Lb([-.55,0,7],[.55,0,7],'#8a6238',3.5);
    for(const a of[-.3,0,.3]){Lb([a,.1,2],[a+.03,.06,18],'#7a4a26',4);L([a+.03,.06,18],[a+.06,.02,40],'#3c3e44',2.6);L([a+.035,.05,20],[a+.05,.04,30],'#8a8e96',1)}
  },
  lantern(snow){
    shadow(0,1,9,4);limb(0,0,0,-52,'#5a3a22',4);limb(0,-50,13,-50,'#5a3a22',3);line(13,-50,13,-44,'#222',1.2);
    shape([8,-44,18,-44,16,-31,10,-31],'#ffd978');shape([7,-44,13,-49,19,-44],'#3a3a3e');line(8,-31,18,-31,'#3a3a3e',2.5);line(13,-43,13,-32,'#8a6a30',1);
    if(snow)blob(0,-53,4,2.4,'#f2f5f8');
  },
  laundry(){
    shadow(0,4,46,8);Lb([-.95,0],[-.95,0,44],'#6a4428',3.5);Lb([.95,0],[.95,0,44],'#6a4428',3.5);L([-.95,0,42],[.95,0,42],'#4a3a2a',1.2);
    F('#b4442e',[[-.72,0,40],[-.34,0,40],[-.3,0,30],[-.4,0,32],[-.4,0,20],[-.68,0,20],[-.68,0,32],[-.78,0,30]]);
    F('#e8dcc0',[[-.12,0,40],[.26,0,40],[.24,0,17],[.1,0,17],[.07,0,30],[.02,0,17],[-.1,0,17]]);
    F('#4a6486',[[.44,0,40],[.74,0,40],[.76,0,14],[.64,0,14],[.59,0,30],[.54,0,14],[.42,0,14]]);
    for(const a of[-.62,-.44,.02,.18,.5,.68])L([a,0,44],[a,0,38],'#c89a50',2);
  },
  hitch(){
    shadow(0,4,44,10);for(const a of[-.75,.75])Lb([a,0],[a,0,28],'#5a3a22',5);Lb([-.85,0,26],[.85,0,26],'#8a6440',4.5);
    F('#2e5a6a',[[-.42,0,29],[-.06,0,29],[-.08,0,14],[-.4,0,14]]);L([-.42,0,18],[-.06,0,18],'#e8c468',1.5);
    const[x,y]=P3(-.24,0,30);shape([x-12,y+1,x-8,y-9,x-2,y-3,x+6,y-6,x+11,y-12,x+11,y+2,x,y+6],'#8a4c24');blob(x+10,y-12,3,2.4,'#c89a40');
    line(x-3,y+5,x-5,y+17,'#4a2a14',2.5);
    box(.05,.3,0,.82,.34,13,'#7a5030');F('#4a8aa0',[[.1,.35,13],[.82,.35,13],[.82,.59,13],[.1,.59,13]]);L([.2,.42,13.5],[.55,.42,13.5],'#bfe4ee',1.4);
    for(let i=0;i<7;i++){const[a,b]=P3(-.55+R(i,4)*.3,.45+R(i,5)*.3);line(a,b,a+(R(i,6)-.5)*9,b-4-R(i,7)*5,'#d8b450',1.4)}
  },
  table(){
    shadow(0,3,36,13);
    const stool=(a,b)=>{const[x,y]=P3(a,b);for(const d of[-5,5])limb(x+d,y,x+d*.6,y-12,'#4a2e18',2.6);blob(x,y-13,8,4,'#a8743c')};
    stool(-.2,-.62);
    for(const[a,b]of[[-.5,-.28],[.5,-.28],[-.5,.28],[.5,.28]])Lb([a,b],[a,b,19],'#4a2e18',3.5);
    box(-.6,-.38,18,1.2,.76,4,'#9a6432');
    F('#ead9a8',[[-.44,-.24,22.5],[.02,-.26,22.5],[.04,.16,22.5],[-.42,.18,22.5]]);L([-.34,-.14,23],[-.08,.06,23],'#a02818',1.4);L([-.36,.06,23],[-.14,-.14,23],'#5a7a8a',1);
    {const[x,y]=P3(.3,-.12,22);limb(x,y,x,y-10,'#4a7a52',6);limb(x,y-10,x,y-15,'#4a7a52',2.6);blob(x+11,y+3,3.4,2,'#c8ccd0')}
    for(let i=0;i<3;i++)F('#fdf8ea',[[.08+i*.1,.1,22.6],[.16+i*.1,.08,22.6],[.19+i*.1,.24,22.6],[.11+i*.1,.26,22.6]]);
    stool(.3,.68);
  },
  woodpile(snow){
    shadow(0,4,38,13);
    for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const x=-28+i*13+r*6.5,y=-6-r*10;blob(x,y,6.6,6.6,'#8a5c34');blob(x,y,3.6,3.6,'#d8b078',null);ell(x,y,1.2,1.2,'#8a5c34')}
    blob(31,1,12,6,'#7a5030');shape([19,1,19,-10,43,-10,43,1],'#6a4428');blob(31,-10,12,5.6,'#c89c66');blob(31,-10,6,2.8,'#a87a4c',null);
    limb(33,-11,45,-32,'#a87040',3);shape([29,-14,38,-19,40,-11,33,-8],'#b0b6c0');
    if(snow)line(-15,-31,2,-31,'#f2f5f8',4);
  },
  hide(){
    shadow(0,3,32,9);Lb([-.62,0],[-.5,0,46],'#6a4428',3.5);Lb([.62,0],[.5,0,46],'#6a4428',3.5);Lb([-.56,0,44],[.56,0,44],'#6a4428',3);
    F('#b98a58',[[-.38,0,40],[-.12,0,36],[.16,0,40],[.42,0,37],[.3,0,26],[.44,0,13],[.14,0,17],[-.1,0,9],[-.3,0,18],[-.44,0,14],[-.32,0,28]]);
    F('#d8b488',[[-.2,0,33],[.18,0,34],[.2,0,22],[-.18,0,21]],null);
    for(const[a,z,b,h]of[[-.38,40,-.52,44],[.42,37,.52,43],[.44,13,.58,6],[-.44,14,-.6,7]])L([a,0,z],[b,0,h],'#e8dcc0',1);
  },
  strong(){
    shadow(0,4,30,11);box(-.34,-.26,0,.68,.52,17,'#6a3c20');F('#4a2812',[[-.36,-.28,17],[.36,-.28,17],[.36,-.28,32],[-.36,-.28,32]]);
    F('#c89a3a',[[-.3,-.2,17.5],[.3,-.2,17.5],[.3,.2,17.5],[-.3,.2,17.5]]);
    for(let i=0;i<16;i++){const[x,y]=P3(R(i,8)*.5-.25,R(i,9)*.3-.15,19+R(i,10)*3);blob(x,y,3,1.8,i%3?'#ffd23a':'#ffe88a')}
    for(const a of[-.22,.22])L([a,.27,0],[a,.27,17],'#d8a83a',2.5);
    for(let i=0;i<5;i++){const[x,y]=P3(.42+R(i,11)*.4,.1+R(i,12)*.4);blob(x,y,2.8,1.7,'#ffd23a')}
  },
  stakes(v){
    shadow(0,4,52,9);
    for(let i=0;i<7;i++){const a=-.95+i*.31,[x,y]=P3(a,0),h=26+R(i,v)*9;
      shape([x-5,y,x-4,y-h,x,y-h-9,x+4,y-h,x+5,y],['#8a5c34','#7a4e2c','#946838'][i%3]);shape([x-4,y-h,x,y-h-9,x+4,y-h],'#d0a870');line(x+1,y-3,x+1,y-h+3,'#4a2e1877',1)}
    L([-1,.04,15],[1,.04,15],'#4a3018',3);L([-1,.05,15],[1,.05,15],'#b89868',1);
  },
  hay(){
    shadow(0,4,40,14);
    for(const[a,b,z]of[[-.55,-.3,0],[.0,-.14,0],[-.3,-.24,17]]){box(a,b,z,.52,.44,17,'#d8b450');
      for(const d of[.14,.36]){L([a+d,b+.44,z],[a+d,b+.44,z+17],'#7a5a20',2);L([a+d,b,z+17],[a+d,b+.44,z+17],'#7a5a20',2)}
      for(let i=0;i<9;i++){const u=R(i,a*9|0)*.48;L([a+u,b+.44,z+3+R(i,3)*12],[a+u+.06,b+.44,z+5+R(i,4)*10],'#f4dc88',1)}}
  },
  med(){ART.cartBase('#8a5a36',true)},
  cartBase(col,med){
    shadow(0,5,50,17);
    const wheel=(a,b)=>{const[x,y]=P3(a,b,11);blob(x,y,10,11,'#3a2414');ell(x,y,7,8,'#8a6238');for(let i=0;i<6;i++){const t=i*1.047;line(x,y,x+Math.cos(t)*7,y+Math.sin(t)*8,'#3a2414',1.6)}blob(x,y,2.4,2.4,'#b0905a')};
    wheel(-.5,-.4);wheel(.5,-.4);box(-.78,-.4,11,1.56,.8,15,col);wheel(-.5,.48);wheel(.5,.48);
    if(med){box(-.7,-.34,26,1.4,.68,22,'#efe6d0');const[x,y]=P3(0,.35,37);line(x,y-8,x,y+8,'#b02818',5);line(x-8,y,x+8,y,'#b02818',5)}
  },
  cart(){ART.cartBase('#5a5a3a');for(let i=0;i<3;i++){box(-.66+i*.46,-.22,26,.34,.4,13,'#8a3a28');const[x,y]=P3(-.49+i*.46,.19,33);ell(x,y,2.5,2.5,'#ffd23a')}},
  stew(){ART.fire();ART.spit();barrel(30,4,'#7a4a28')},
  box(){
    shadow(0,3,24,9);box(-.38,-.24,0,.76,.48,19,'#7a4c28');box(-.4,-.26,19,.8,.52,6,'#8a5a30');
    for(const a of[-.28,.28])L([a,.25,0],[a,.25,25],'#d8a83a',2.5);const[x,y]=P3(0,.25,15);blob(x,y,3.4,4,'#d8a83a');ell(x,y+1,1,1.6,'#3a2404');
  },
  post(){shadow(0,1,8,4);limb(0,0,0,-62,'#5a4030',3.5);blob(0,-64,3,3,'#d8a83a');for(let i=0;i<4;i++)blob(Math.cos(i*1.7)*8,Math.sin(i*1.7)*4+1,4,3,'#8a8278')},
};
function flames(p){
  const x=p.x,y=p.y;
  for(const[w,h,c,q]of[[11,27,'#d8441e',0],[8,20,'#f08a24',2],[4.5,13,'#ffd85a',4]]){const f=Math.sin(now*11+q+p.x)*3;shape([x-w,y,x-w*.5,y-h*.5,x+f*.5-2,y-h*.4,x+f,y-h,x+w*.4,y-h*.5,x+w*.6,y-h*.7,x+w,y],c,null)}
  for(let i=0;i<5;i++){const t=(now*.7+i*.21)%1;ell(x+Math.sin(now*3+i*2)*8,y-18-t*40,1.3,1.3,`rgba(255,190,80,${1-t})`);ell(x+Math.sin(now+i)*7+t*18,y-44-t*58,4+t*9,3+t*7,`rgba(110,100,95,${.22*(1-t)})`)}
}
function flag(p,col){
  bake('post',p,40,90,20,76,ART.post);
  const top=p.y-60,pts=[p.x,top];for(let i=1;i<=4;i++)pts.push(p.x+i*7,top+i*.8+Math.sin(now*4-i)*2.4);
  pts.push(p.x+20,top+10+Math.sin(now*4-3)*2.4,p.x+28,top+19+Math.sin(now*4-4)*2.4,p.x+14,top+17,p.x,top+19);
  shape(pts,col);blob(p.x+11,top+9+Math.sin(now*4-2)*1.6,4,3.6,'#e8e0cc');ell(p.x+9.6,top+9,1,1,INK);ell(p.x+12.4,top+9,1,1,INK);
}
function piece(k,p,v=0,snow=false){
  if(k==='flag')return flag(p,v?'#2e6a6a':'#9a2a1c');
  if(k==='fire'){bake('fire',p,70,40,35,20,ART.fire);flames(p);return bake('spit',p,70,70,35,56,ART.spit)}
  const big=k==='wagon',key=`${k}|${v}|${+snow}`;
  bake(key,p,big?220:170,big?150:120,big?100:85,big?108:88,()=>ART[k](k==='tent'||k==='wagon'||k==='log'||k==='bedroll'||k==='stores'||k==='stakes'?v:snow,snow));
  if(k==='stew')flames(p);
}

/* ----- the trodden ground under a camp ----- */
function ground(p,v,snow){
  bake(`ground|${v}|${+snow}`,p,560,280,280,140,()=>{
    const dirt=snow?'120,120,135':'92,56,30';
    /* soft overlapping scuffs, so the edge has no line to it */
    const scuff=(x,y,r,a)=>{g.save();g.translate(x,y);g.scale(1,.5);const q=g.createRadialGradient(0,0,r*.2,0,0,r);q.addColorStop(0,`rgba(${dirt},${a})`);q.addColorStop(1,`rgba(${dirt},0)`);g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore()};
    scuff(0,0,255,.34);for(let i=0;i<16;i++){const t=i/16*6.283+R(i,v)*.3;scuff(Math.cos(t)*(130+R(i,v+1)*60),Math.sin(t)*(64+R(i,v+2)*28),48+R(i,v+3)*34,.16)}
    for(let i=0;i<150;i++){const t=R(i,v+20)*6.283,d=Math.sqrt(R(i,v+21)),x=Math.cos(t)*210*d,y=Math.sin(t)*104*d;
      if(i%3===0)line(x,y,x+(R(i,22)-.5)*10,y-R(i,23)*4,snow?'#b8b0a0':'#d8b860',1.2);
      else if(i%3===1)ell(x,y,1.5+R(i,24)*2.5,1+R(i,25)*1.4,i%2?`rgba(${dirt},.5)`:'rgba(255,236,200,.35)');
      else{ell(x,y,3,1.8,`rgba(${dirt},.28)`);ell(x+7,y+4,3,1.8,`rgba(${dirt},.28)`)}}
  },1);   /* soft stuff: half the dots are plenty */
}

/* ----- where everything stands, measured in tiles from the middle of the camp ----- */
const OUTLAW=[['tent',-2,-1],['tent',1,-2],['stores',2,1],['table',-1,2],['fire',0,0],['log',-1.25,.1,1],['log',.1,-1.2,0],
  ['bedroll',.4,1.55],['bedroll',1.7,-.4,1],['lantern',2.7,-.9],['rack',3.1,.2],['woodpile',1,3.1],['flag',-.4,-3],['stakes',-3.2,-2.9],['stakes',3.6,-2.2,1],['tent',-3.2,.9,2]];
const EXTRA=[['wagon',-2,3.4],['hide',3,2.6],['strong',2.4,-2.6],['laundry',-3.4,-1.2],['wagon',-2,3.4,1],['hide',3,2.6],['strong',2.4,-2.6]];
const GANG_SET=[['log',-1.3,.2,1],['log',.2,-1.35],['wagon',6,-.8],['flag',.8,-5],['lantern',-3.2,2.9],['lantern',2.6,-1.6],['bedroll',-1.3,-3],['bedroll',.9,-3.2,1],['bedroll',-3.4,.4,2],
  ['laundry',-5,-1.8],['stores',-4.6,3.6],['rack',5.6,2.6],['woodpile',-5.4,-4],['hide',5.2,-3.6]];
const PLACED=[],S=1.22;   // elbow room between the pieces
const dry=(x,y)=>{const t=tile[(y|0)*N+(x|0)];return t!==4&&t!==5&&Math.abs((y|0)-RAIL)>1&&solid[(y|0)*N+(x|0)]!==2};

CAMPS.forEach((c,n)=>{
  const snow=tile[c.y*N+c.x]===6;
  clearArea(c.x-6,c.y-6,13,13);
  for(const a of[EXTRAS,DETAILS])for(let i=a.length-1;i>=0;i--)if(Math.hypot(a[i].x-c.x,a[i].y-c.y)<5.6)a.splice(i,1);
  const list=[];
  for(const[k,dx,dy,v]of[...OUTLAW,EXTRA[n%EXTRA.length]]){
    const x=Math.round(c.x+dx*S)+.5,y=Math.round(c.y+dy*S)+.5;if(!dry(x,y))continue;
    list.push({k,x,y,v:k==='tent'?(n+(v||0))%4:k==='flag'?0:(v||0)+(k==='stores'||k==='wagon'?n%2:0)});
    if(k==='tent'||k==='stores'||k==='table'||k==='wagon')solid[(y|0)*N+(x|0)]=1;
    if(k==='wagon')solid[(y|0)*N+((x+1)|0)]=1;
  }
  PLACED.push({c:{x:c.x+.5,y:c.y+.5},n,snow,list});
});
/* no water tower planted in the middle of anyone's camp */
for(let i=TOWERS.length-1;i>=0;i--){const t=TOWERS[i];if(![...CAMPS,...HIDEOUTS].some(c=>Math.hypot(t.x-c.x,t.y-c.y)<10))continue;
  for(let y=t.y-1;y<=t.y;y++)for(let x=t.x-1;x<=t.x;x++)solid[y*N+x]=0;TOWERS.splice(i,1)}
chunks.clear();
/* you go round the gang's tents and wagon, not through them */
for(const h of HIDEOUTS){const block=(x,y)=>{const i=(y|0)*N+(x|0);if(!solid[i]&&tile[i]!==4)solid[i]=1};
  for(const[dx,dy]of[[-2,-4],[2.5,-4],[-5,2]])block(h.x+dx+.5,h.y+dy+.5);
  const x=h.x+.5+6*S,y=h.y+.5-.8*S;block(x,y);block(x+1,y)}
chunks.clear();

/* the gang's own furniture gets the same craftsmanship */
const MINE={tent:1,box:1,fire:1,wood:'woodpile',hay:1,hitch:1,table:1,med:1,cart:1,stew:1};
let tents=0;
const _propCamp=prop;prop=function(k,p){
  if(!MINE[k])return _propCamp(k,p);
  if(k==='tent')return piece('tent',iso(p.x,p.y),Math.abs(Math.round(p.x*2+p.y))%4);
  piece(MINE[k]===1?k:MINE[k],iso(p.x,p.y));
};

ITEMS.push((items,depth,vis)=>{
  const near=o=>Math.abs(o.x-P.x)+Math.abs(o.y-P.y)<44;
  const under=(o,v,snow)=>{if(near(o))items.push({k:-1e6,f:()=>ground(iso(o.x,o.y),v,snow)})};
  for(const s of PLACED){
    if(!near(s.c))continue;under(s.c,s.n%3,s.snow);
    for(const o of s.list)if(vis(o))items.push({k:depth(o),f:()=>piece(o.k,iso(o.x,o.y),o.v,s.snow)});
  }
  const h=camp(),mid={x:h.x+.5,y:h.y+.5};
  if(!near(mid))return;under(mid,3,false);
  for(const[k,dx,dy,v]of GANG_SET){const o={x:mid.x+dx*S,y:mid.y+dy*S};if(dry(o.x,o.y)&&vis(o))items.push({k:depth(o),f:()=>piece(k,iso(o.x,o.y),k==='flag'?1:v||0)})}
});
})();
