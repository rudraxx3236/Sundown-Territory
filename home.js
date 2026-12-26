'use strict';
/* Sundown Territory: the main menu. An ink-and-wash canyon town behind a territorial registry book. */

/* ===== the painting, laid out on a 1344 x 756 sheet ===== */
const HOME_W=1344,HOME_H=756,HOME_INK='#3a2216';
let homeArt=null,homeKey='',homeView={k:1,x:0,y:0};

function paintHomeArt(c){
  const path=(f,p,stroke=HOME_INK,lw=1.6)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();if(f){c.fillStyle=f;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
  const rect=(x,y,w,h,f,stroke,lw)=>path(f,[x,y,x+w,y,x+w,y+h,x,y+h],stroke,lw);
  const ln=(x0,y0,x1,y1,col=HOME_INK,lw=1.2)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke()};
  const oval=(x,y,rx,ry,f,stroke,lw=1.4)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);if(f){c.fillStyle=f;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}};
  /* a soft pool of colour, the way wet paint spreads */
  const wash=(x,y,rx,ry,rgb,a)=>{c.save();c.translate(x,y);c.scale(1,ry/rx);const q=c.createRadialGradient(0,0,rx*.15,0,0,rx);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=q;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore()};
  const rnd=(i,j)=>hash(i,j,907);
  c.lineCap=c.lineJoin='round';

  /* sky */
  let q=c.createLinearGradient(0,0,0,340);
  for(const[s,col]of[[0,'#6d5563'],[.3,'#9a6e6c'],[.58,'#d49266'],[.8,'#f2bd74'],[1,'#fbe0a4']])q.addColorStop(s,col);
  c.fillStyle=q;c.fillRect(-200,-100,HOME_W+400,460);
  for(let i=0;i<70;i++)wash(rnd(i,1)*1500-80,rnd(i,2)*190,60+rnd(i,3)*150,10+rnd(i,4)*24,i%3===0?'255,200,140':i%3===1?'86,62,92':'190,110,100',.28);
  wash(672,300,330,120,'255,238,180',.85);
  for(let i=0;i<16;i++){const y=30+rnd(i,5)*200,x=rnd(i,6)*1344;c.strokeStyle=i%2?'#ffd9a055':'#6a48604d';c.lineWidth=2+rnd(i,7)*3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+80,y-9,x+150+rnd(i,8)*90,y+2);c.stroke()}

  /* far blue hills */
  const hills=(base,amp,col,seed)=>{const p=[-200,380];for(let x=-200;x<=1560;x+=44)p.push(x,base-rnd(x|0,seed)*amp);p.push(1560,380);path(col,p,null)};
  hills(318,46,'#a87b80',11);hills(336,24,'#b4766a',12);

  /* red rock buttes */
  const butte=(x,w,top,base,seed,light='#c4714c',dark='#8c463a')=>{
    const h=base-top,p=[x-w*.78,base,x-w*.56,base-h*.26,x-w*.42,base-h*.34,x-w*.4,top+12];
    for(let i=0;i<=6;i++)p.push(x-w*.36+w*.72*i/6,top+rnd(i,seed)*16-(i>1&&i<4?10:0));
    p.push(x+w*.42,top+14,x+w*.44,base-h*.36,x+w*.6,base-h*.24,x+w*.82,base);
    path(light,p,'#5a2c26',1.6);
    c.save();c.clip();
    for(let i=0;i<9;i++){const u=x-w*.45+rnd(i,seed+1)*w*.9;path(i%3?dark+'99':'#e89a6888',[u,top-12,u+6+rnd(i,seed+2)*16,top-12,u+2+rnd(i,seed+3)*14,base-h*.3,u-4,base-h*.34],null)}
    path(dark+'aa',[x+w*.14,top-20,x+w,top-20,x+w,base,x+w*.3,base],null);
    for(let i=1;i<6;i++){const y=top+h*i/6.5;ln(x-w,y+rnd(i,seed+4)*5,x+w,y+rnd(i,seed+5)*7,'#5a2c2655',1)}
    for(let i=0;i<14;i++){const u=x-w*.4+rnd(i,seed+6)*w*.8,v=top+rnd(i,seed+7)*h*.55;ln(u,v,u+rnd(i,seed+8)*3-1.5,v+10+rnd(i,seed+9)*26,'#4a201c88',1)}
    c.restore();
  };
  butte(70,150,86,336,21);butte(184,30,142,330,22);butte(286,84,188,336,23,'#b8705a','#86483e');butte(400,46,226,336,24,'#b47a68','#8a5450');
  butte(958,52,228,338,25,'#b47a68','#8a5450');butte(1046,88,182,338,26,'#b8705a','#86483e');butte(1190,38,118,334,27);butte(1292,140,76,338,28);

  /* desert floor */
  q=c.createLinearGradient(0,326,0,756);q.addColorStop(0,'#d49a68');q.addColorStop(.3,'#cd955f');q.addColorStop(1,'#a56f44');
  c.fillStyle=q;c.fillRect(-200,326,HOME_W+400,530);
  for(let i=0;i<90;i++)wash(rnd(i,31)*1500-80,340+rnd(i,32)*420,30+rnd(i,33)*90,8+rnd(i,34)*18,i%2?'240,196,130':'128,78,52',.2);
  /* wagon roads running in from both corners */
  for(const m of[1,-1]){c.save();if(m<0){c.translate(HOME_W,0);c.scale(-1,1)}
    path('#e2b27a',[40,756,190,640,238,540,330,452,470,378,540,338,560,340,500,386,420,470,370,560,372,650,330,756],null);
    for(const d of[0,62]){c.strokeStyle='#8a583666';c.lineWidth=4;c.beginPath();c.moveTo(110+d,756);c.bezierCurveTo(250+d*.8,620,230+d*.8,540,330+d*.5,458);c.bezierCurveTo(390+d*.3,408,480,366,546,340);c.stroke()}
    c.restore()}
  for(let i=0;i<700;i++){const x=rnd(i,35)*HOME_W,y=340+rnd(i,36)*416,s=(y-300)/380;oval(x,y,1+rnd(i,37)*2.4*s,.8+s,i%3?'#7a4a2c88':'#f0cc9499')}

  /* the railway out on the right */
  const rail=x=>338+(x-1000)*.052;
  ln(960,rail(960)+4,1344,rail(1344)+4,'#6a4630',3);
  for(let x=962;x<1346;x+=11)ln(x,rail(x)+1,x+3,rail(x)+9,'#5a3a26',2.4);
  c.save();c.translate(1122,rail(1122));c.rotate(.052);
  const wheel=(x,y,r)=>{oval(x,y,r,r,'#241814',HOME_INK);oval(x,y,r*.35,r*.35,'#8a6a4a')};
  rect(0,-22,58,14,'#3a3234',HOME_INK);oval(10,-26,9,9,'#2c2628',HOME_INK);path('#2c2628',[10,-33,6,-48,22,-48,18,-33]);rect(34,-34,26,27,'#4a3a38',HOME_INK);rect(39,-30,8,9,'#f4cf86',HOME_INK,1);rect(31,-38,32,5,'#2c2628',HOME_INK);
  path('#7a3024',[0,-9,-13,0,6,0]);for(const x of[9,24,40,54])wheel(x,-5,x<30?6:8);
  rect(66,-25,28,18,'#342c2e',HOME_INK);for(const x of[72,88])wheel(x,-5,5.5);
  for(let i=0;i<3;i++){const x=100+i*48;rect(x,-28,43,21,i===1?'#8a4a34':'#7a4030',HOME_INK);rect(x-2,-32,47,5,'#4a2c22',HOME_INK,1);for(let u=x+6;u<x+40;u+=7)ln(u,-26,u,-9,'#3a221688',1);for(const d of[8,35])wheel(x+d,-5,5.5)}
  c.restore();

  /* water tower */
  for(const[a,b]of[[150,160],[196,188],[164,170],[182,178]])ln(a+(a<173?2:-2),306,b+(a<173?-6:6),420,'#4a2e1c',4);
  for(const y of[334,362,392]){ln(153,y,194,y,'#4a2e1c',2.5);ln(153,y,192,y+28,'#4a2e1c',1.4);ln(194,y,154,y+28,'#4a2e1c',1.4)}
  rect(146,262,54,44,'#8a5c38',HOME_INK);for(let x=152;x<198;x+=7)ln(x,262,x,306,'#4a2e1c',1);for(const y of[272,296])ln(146,y,200,y,'#3a2216',3);
  path('#6a4028',[141,263,173,240,205,263]);ln(173,240,173,230,HOME_INK,2);rect(142,306,62,5,'#5a3822',HOME_INK);

  /* one frontier building: a plank front, a shaded side wall, a porch and a roof or false front */
  const house=(x,base,w,h,o={})=>{
    const col=o.col||'#b88a5a',roof=o.roof||'#6a4a38',top=base-h,s=o.side||0,sw=Math.abs(s),dy=sw*.32;
    oval(x+w/2+s*.5,base+2,w*.62+sw*.5,9,'#4a261844');
    if(s){const e=s>0?x+w:x,f=e+s;
      path(shade(col,-.24),[e,base,e,top,f,top+dy,f,base-dy]);
      for(let i=1;i<sw/9;i++){const u=e+s*i*9/sw,v=dy*i*9/sw;ln(u,top+v,u,base-v,'#3a221677',1)}
      for(let i=0;i<2;i++){const u=e+s*(.24+i*.42),v=dy*(.24+i*.42),ww=Math.min(13,sw*.24),m=s>0?1:-1;
        path('#4a3430',[u,top+h*.34+v,u+ww*m,top+h*.34+v+ww*.32,u+ww*m,top+h*.34+v+ww*.32+19,u,top+h*.34+v+19])}
      path(roof,[e-(s>0?4:-4),top+2,e,top-12,f,top+dy-7,f+(s>0?5:-5),top+dy+3]);
    }
    rect(x,top,w,h,col,HOME_INK);
    for(let u=x+7;u<x+w-3;u+=8.5)ln(u,top+2,u,base-2,'#5a382044',1);
    for(let i=0;i<22;i++){const u=x+rnd(i,x|0)*(w-8),v=top+rnd(i,base|0)*(h-22);ln(u,v,u,v+8+rnd(i,h|0)*14,i%2?'#f0c89055':'#4a2a1855',2)}
    if(o.front){path(shade(col,.06),[x-4,top+4,x-4,top-16,x+w*.2,top-16,x+w*.3,top-38,x+w*.7,top-38,x+w*.8,top-16,x+w+4,top-16,x+w+4,top+4]);
      ln(x-4,top-12,x+w*.2,top-12);ln(x+w*.8,top-12,x+w+4,top-12);ln(x+w*.3,top-33,x+w*.7,top-33);ln(x-4,top+4,x+w+4,top+4,HOME_INK,2);
      if(o.sign){rect(x+w*.16,top-9,w*.68,17,'#e4c690',HOME_INK);c.fillStyle='#4a2416';c.font='700 11px Rye,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(o.sign,x+w/2,top,w*.62)}}
    else{path(roof,[x-10,top+5,x+w*.5,top-30,x+w+10,top+5]);for(let i=1;i<6;i++){const u=i/6;ln(x-10+(w*.5+10)*u,top+5-35*u,x+w*.5,top-30+35*(1-u),'#2a160c55',1)}rect(x+w*.5-6,top-13,12,13,'#3a2a28',HOME_INK,1)}
    /* upper windows */
    const n=Math.max(2,Math.round(w/42));
    for(let i=0;i<n;i++){const u=x+w*(i+.5)/n-8,v=top+18;rect(u-2,v-3,20,29,'#d8b484',HOME_INK,1.2);rect(u,v,16,24,o.lit===i?'#f6c870':'#4c3836',HOME_INK,1);ln(u+8,v,u+8,v+24,'#d8b484',1.4);ln(u,v+12,u+16,v+12,'#d8b484',1.4)}
    /* porch */
    const py=base-52;
    rect(x+w/2-12,base-40,24,40,'#3a2418',HOME_INK);rect(x+w/2-10,base-31,9,21,'#8a5c34',HOME_INK,1);rect(x+w/2+1,base-31,9,21,'#8a5c34',HOME_INK,1);
    for(const u of[x+8,x+w-24]){rect(u,base-37,16,21,'#4c3836',HOME_INK,1.2);ln(u+8,base-37,u+8,base-16,'#d8b484')}
    path(shade(roof,.08),[x-4,py-10,x+w+4,py-10,x+w+13,py+6,x-13,py+6]);for(let u=x;u<x+w;u+=11)ln(u,py-9,u-4,py+5,'#2a160c55',1);
    for(const u of[x-8,x+w*.34,x+w*.66,x+w+8]){ln(u,py+6,u,base+6,HOME_INK,5.5);ln(u,py+7,u,base+5,'#a87a4c',3)}
    rect(x-13,base,w+26,7,'#8a5e3a',HOME_INK);for(let u=x-6;u<x+w+12;u+=13)ln(u,base+1,u,base+6,'#3a221688',1);
  };
  /* left side of the street, back to front */
  house(232,462,70,88,{col:'#a87a5c',roof:'#5c4440',side:34});
  house(160,490,92,112,{col:'#b4906a',front:1,side:30});
  house(14,500,104,120,{col:'#9a6e52',roof:'#584038',side:40,lit:1});
  house(62,568,118,150,{col:'#c29460',front:1,sign:'SALOON',side:46,lit:0});
  house(-62,628,108,156,{col:'#8e6448',roof:'#4c3832',side:44});
  /* right side */
  house(1046,466,72,86,{col:'#a87a5c',roof:'#5c4440',side:-34});
  house(1090,512,96,110,{col:'#c29460',front:1,sign:'BANK',side:-36,lit:1});
  house(1246,518,104,128,{col:'#9a6e52',roof:'#584038',side:-40});
  house(1190,590,116,156,{col:'#b88a5a',front:1,sign:'GENERAL',side:-46,lit:0});
  house(1304,646,100,150,{col:'#8e6448',roof:'#4c3832',side:-36});

  /* telegraph pole */
  ln(1180,330,1180,432,'#4a2e1c',4);ln(1166,342,1194,342,'#4a2e1c',3);ln(1194,342,1344,318,'#4a2e1c88',1);ln(1166,342,1070,350,'#4a2e1c88',1);

  /* wagon wheel, barrels, crates, brush and cactus */
  const spokes=(x,y,r)=>{oval(x,y,r,r,null,'#3a2216',7);oval(x,y,r,r,null,'#8a5e38',3.5);for(let i=0;i<10;i++){const a=i*.628;ln(x,y,x+Math.cos(a)*r,y+Math.sin(a)*r,'#5a3820',2.4)}oval(x,y,6,6,'#6a4428',HOME_INK)};
  spokes(26,650,32);
  const barrel=(x,y)=>{oval(x,y+2,20,6,'#3a1c1055');c.beginPath();c.moveTo(x-13,y-36);c.quadraticCurveTo(x-19,y-18,x-13,y);c.lineTo(x+13,y);c.quadraticCurveTo(x+19,y-18,x+13,y-36);c.closePath();c.fillStyle='#8a5a34';c.fill();c.strokeStyle=HOME_INK;c.lineWidth=1.6;c.stroke();for(const v of[-29,-8])ln(x-15,y+v,x+15,y+v,'#2c2422',3);for(const u of[-6,2,9])ln(x+u,y-35,x+u,y-2,'#4a2a1466',1);oval(x,y-36,13,5,'#a87444',HOME_INK)};
  barrel(1264,646);barrel(188,586);
  for(const[x,y,s]of[[96,676,30],[124,690,24],[104,648,22]]){rect(x-s/2,y-s,s,s,'#a87a48',HOME_INK);ln(x-s/2,y-s,x+s/2,y,'#5a3820',2);rect(x-s/2+3,y-s+3,s-6,s-6,null,'#5a3820',1.4)}
  const tuft=(x,y,s,i)=>{for(let k=0;k<13;k++){const a=-2.7+k*.19+rnd(k,i)*.14,l=s*(.55+rnd(k,i+1)*.6);ln(x+(k-6)*1.6,y,x+(k-6)*1.6+Math.cos(a)*l,y+Math.sin(a)*l,k%3?'#7a7040':'#c2a860',1.6)}};
  for(let i=0;i<70;i++){const x=rnd(i,41)*HOME_W,y=352+rnd(i,42)*404;if(x>250&&x<1090&&y>400)continue;tuft(x,y,6+(y-340)/28,i)}
  for(const[x,y,s]of[[262,706,22],[300,742,30],[1062,718,24],[30,742,34],[1326,736,30]])tuft(x,y,s,x);
  const cactus=(x,y,s)=>{const arm=(a,b,d,e,w)=>{ln(a,b,d,e,HOME_INK,w+3);ln(a,b,d,e,'#6c7c48',w);ln(a-w*.2,b,d-w*.2,e,'#9aa668',w*.22)};
    oval(x,y,14*s,5*s,'#3a1c1055');arm(x,y,x,y-52*s,13*s);arm(x,y-20*s,x-17*s,y-24*s,9*s);arm(x-17*s,y-24*s,x-17*s,y-42*s,9*s);arm(x,y-28*s,x+17*s,y-33*s,9*s);arm(x+17*s,y-33*s,x+17*s,y-48*s,9*s)};
  cactus(1052,752,1.15);cactus(258,744,.55);cactus(980,386,.4);cactus(400,390,.35);

  /* riders heading up the road */
  const rider=(x,y,s,flip,horse,coat)=>{c.save();c.translate(x,y);c.scale(s*flip,s);
    oval(2,3,34,8,'#3a1c1066');
    const leg=(p,col)=>{ln(p[0],p[1],p[2],p[3],HOME_INK,7.5);ln(p[2],p[3],p[4],p[5],HOME_INK,6);ln(p[0],p[1],p[2],p[3],col,5);ln(p[2],p[3],p[4],p[5],col,3.6);ln(p[4],p[5],p[4]+4,p[5],'#1c100a',4)};
    leg([-18,-32,-24,-16,-22,0],shade(horse,-.3));leg([14,-32,20,-17,16,-2],shade(horse,-.3));
    ln(-27,-38,-39,-16,'#241410',8);oval(-2,-36,29,15,horse,HOME_INK,1.8);
    leg([-21,-30,-18,-14,-12,-1],horse);leg([18,-32,28,-22,26,-8],horse);
    path(horse,[13,-45,29,-68,40,-68,32,-32]);path(horse,[27,-70,40,-74,57,-55,50,-48,36,-58]);path(horse,[31,-71,33,-82,39,-72],HOME_INK,1.2);
    ln(28,-68,17,-47,'#241410',5);oval(41,-66,1.6,1.6,'#120804');
    rect(-13,-52,22,8,'#4a2414',HOME_INK);path(coat,[-10,-50,8,-50,7,-78,-7,-78]);ln(2,-49,13,-30,HOME_INK,9);ln(2,-49,13,-30,'#3c3844',6);ln(13,-30,11,-18,'#241410',5);
    ln(0,-72,20,-56,HOME_INK,7);ln(0,-72,20,-56,coat,4.5);ln(20,-57,50,-55,'#3a2012',1.2);
    oval(0,-85,7,7.5,'#d8a070',HOME_INK);oval(0,-90,16,4.5,'#4a3020',HOME_INK);path('#4a3020',[-8,-91,-6,-102,0,-99,6,-102,8,-91]);c.restore()};
  rider(228,658,1.15,1,'#8a4a28','#4a4658');rider(1108,652,1.15,-1,'#96542c','#5a3c30');
  rider(1070,334,.3,1,'#3a2418','#3a2a28');rider(1092,335,.3,1,'#5a3420','#4a3a30');

  /* paper grain, warm glaze and a darkened edge */
  for(let i=0;i<5200;i++){const x=rnd(i,51)*1500-80,y=rnd(i,52)*800-20;c.fillStyle=i%2?'#3a1c0a17':'#fff4d81a';c.fillRect(x,y,1+rnd(i,53)*2,1+rnd(i,54)*2)}
  q=c.createRadialGradient(672,380,260,672,380,900);q.addColorStop(0,'#2a100400');q.addColorStop(1,'#2a100488');c.fillStyle=q;c.fillRect(-200,-100,HOME_W+400,960);
}

function paintFront(ms){
  if(!sceneOn)return;
  if(!still&&ms-sceneLast<40)return requestAnimationFrame(paintFront);
  sceneLast=ms;
  const t=still?0:ms/1000,w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2),pw=Math.round(w*d),ph=Math.round(h*d);
  if(scene.width!==pw||scene.height!==ph){scene.width=pw;scene.height=ph}
  /* fill the window, keeping the towns at the sides for as long as they fit */
  const k=Math.max(w/HOME_W,h/HOME_H);homeView={k,x:(w-HOME_W*k)/2,y:(h-HOME_H*k)/2};
  const key=pw+'x'+ph+(document.fonts?.status||'');
  if(key!==homeKey){
    homeKey=key;homeArt=homeArt||document.createElement('canvas');homeArt.width=pw;homeArt.height=ph;
    const a=homeArt.getContext('2d');a.setTransform(k*d,0,0,k*d,homeView.x*d,homeView.y*d);paintHomeArt(a);
  }
  const c=scene.getContext('2d');c.setTransform(1,0,0,1,0,0);c.drawImage(homeArt,0,0);
  c.setTransform(k*d,0,0,k*d,homeView.x*d,homeView.y*d);c.lineCap='round';
  /* only the things that move are drawn again */
  const puff=(x,y,r,a)=>{c.fillStyle=`rgba(244,232,220,${a})`;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  for(let i=0;i<9;i++){const u=(t*.16+i/9)%1;puff(1136+u*120+Math.sin(i*2.3)*5,292-u*46+Math.sin(t+i)*3,4+u*17,.8*(1-u))}
  for(const[x,y]of[[1214,463],[34,378]])for(let i=0;i<5;i++){const u=(t*.12+i/5)%1;puff(x+u*30,y-u*56,3+u*9,.34*(1-u))}
  c.strokeStyle='#3a2030';c.lineWidth=2;
  for(let i=0;i<4;i++){const x=(t*14+i*37+180)%1500-80,y=104+i*17+Math.sin(t*.8+i)*8,f=Math.sin(t*4+i*1.7)*5;c.beginPath();c.moveTo(x-9,y-f);c.quadraticCurveTo(x-3,y-2,x,y);c.quadraticCurveTo(x+3,y-2,x+9,y-f);c.stroke()}
  for(let i=0;i<34;i++){const x=(hash(i,61,5)*1344+t*(16+i%5*8))%1360-8,y=420+hash(i,62,5)*330+Math.sin(t+i)*4;puff(x,y,1+i%3*.7,.22)}
  if(!still)requestAnimationFrame(paintFront);
}

/* ===== the registry book ===== */
{const s=document.createElement('style');s.textContent=`
#modal.title #card{position:fixed;left:50%;top:50%;width:780px!important;height:756px;max-width:none;max-height:none;overflow:visible;margin:0;padding:0;background:none!important;border:0;outline:0;box-shadow:none;border-radius:0;transform:translate(-50%,-50%) scale(var(--ts,1));color:#2b1b12;text-align:center}
#modal.title #card.slim{width:520px!important}
#homeLogo{position:absolute;left:50%;top:0;width:520px;height:268px;margin-left:-260px;overflow:visible}
#board{position:absolute;left:30px;right:30px;top:272px;bottom:30px;border-radius:14px;background:repeating-linear-gradient(2deg,#0000 0 17px,#2a120630 17px 19px),linear-gradient(#7a4c2c,#5a341c 60%,#44260f);border:2px solid #2a140a;box-shadow:0 18px 40px #000a,inset 0 2px 0 #c8905844}
#cover{position:absolute;inset:8px 26px;border-radius:12px;background:linear-gradient(135deg,#7c3e22,#54240f 55%,#6c331a);border:2px solid #2a1006;box-shadow:inset 0 0 0 4px #3a180a,inset 0 0 0 5px #d8a06055,0 6px 14px #0008}
#cover .brass{position:absolute;width:32px;height:32px;background:linear-gradient(135deg,#f4dc94,#a8822e 55%,#e4c468);border:1px solid #4a3008;clip-path:polygon(0 0,100% 0,100% 32%,32% 100%,0 100%);left:-2px;top:-2px}
#cover .brass:nth-of-type(2){left:auto;right:-2px;transform:scaleX(-1)}
#cover .brass:nth-of-type(3){top:auto;bottom:-2px;transform:scaleY(-1)}
#cover .brass:nth-of-type(4){left:auto;top:auto;right:-2px;bottom:-2px;transform:scale(-1)}
#pages{position:absolute;inset:11px 24px 13px;border-radius:5px;background:radial-gradient(ellipse at 14% 82%,#c8a0602e,#0000 34%),radial-gradient(ellipse at 88% 14%,#c8a06033,#0000 30%),linear-gradient(90deg,#dcc596,#f6ebcb 9%,#f8efd4 44%,#d8c092 49.4%,#8a6c44 50%,#dcc698 50.8%,#f8efd4 57%,#f4e7c4 92%,#d6bd8a);box-shadow:0 3px 0 #e8d8ac,0 4px 0 #8a6c44,0 7px 0 #e0cc9c,0 8px 0 #6a5030,inset 0 0 26px #8a5a2440}
#modal.title #card #pages h2{position:absolute;left:0;right:0;top:18px;margin:0;font:400 16px 'Rye',serif;color:#2b1b12;letter-spacing:.02em;white-space:nowrap}
#modal.title #card.slim #pages h2{font-size:13px;top:19px}
#pages h2::after{content:'';display:block;width:58%;height:2px;margin:9px auto 0;background:linear-gradient(90deg,#0000,#5a3a20 20%,#5a3a20 80%,#0000)}
#choices{position:absolute;left:50%;top:66px;width:320px;margin-left:-160px;display:flex;flex-direction:column;gap:17px}
#modal.title #card #choices button{position:relative;width:100%;height:52px;margin:0;padding:0 26px;border-radius:7px;border:2px solid #2a0f04!important;background:linear-gradient(#8c4a28,#6a3018 55%,#55240f);color:#fbeccb;font:400 20px 'Rye',serif;text-shadow:0 2px 0 #2a0c02;box-shadow:inset 0 1px 0 #ffc89055,0 4px 0 #3a1808,0 8px 12px #3a200a66;transition:transform .1s,filter .1s}
#modal.title #card #choices button::before{content:'';position:absolute;inset:4px;border:1.5px dashed #e8b47866;border-radius:4px;pointer-events:none}
#modal.title #card #choices button::after{content:'';position:absolute;left:11px;right:11px;top:50%;height:10px;margin-top:-5px;background:radial-gradient(circle at 5px 5px,#fbe6a4 0 2px,#a8802c 3px 4.5px,#0000 5px) left/10px 10px no-repeat,radial-gradient(circle at 5px 5px,#fbe6a4 0 2px,#a8802c 3px 4.5px,#0000 5px) right/10px 10px no-repeat;pointer-events:none}
#modal.title #card #choices button:hover,#modal.title #card #choices button:focus-visible{background:linear-gradient(#b8602e,#8e3a18 55%,#6e2a0e);filter:brightness(1.08);transform:translateY(-2px);outline:3px solid #e8b84a;outline-offset:2px}
#modal.title #card #choices button:active{transform:translateY(3px);box-shadow:inset 0 1px 0 #ffc89055,0 1px 0 #3a1808}
#links{position:absolute;left:0;right:0;bottom:16px;display:flex;justify-content:center;gap:26px}
#modal.title #card #links button{width:auto;margin:0;padding:4px 6px;background:none;border:0!important;border-bottom:2px solid #7a5a3466!important;border-radius:0;color:#4a2a16;font:700 16px 'Zilla Slab',serif}
#modal.title #card #links button:hover,#modal.title #card #links button:focus-visible{background:none;color:#a02a14;border-bottom-color:#a02a14!important}
#compass{position:absolute;left:8px;top:404px;width:150px;height:240px;overflow:visible;pointer-events:none;filter:drop-shadow(0 8px 8px #0007)}
#seal{position:absolute;left:112px;top:618px;width:86px;height:100px;overflow:visible;pointer-events:none;filter:drop-shadow(0 3px 3px #0006)}
#poster2{position:absolute;right:22px;top:348px;width:96px;padding:9px 4px 8px;background:linear-gradient(160deg,#f6ebc8,#dcc492);border:1px solid #6a4a28;box-shadow:0 6px 10px #0007;transform:rotate(3deg);font:400 15px/1.25 'Rye',serif;pointer-events:none}
#poster2::before{content:'';position:absolute;left:50%;top:-5px;width:11px;height:11px;margin-left:-5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#c8d0d8,#3a4450)}
#poster2 b{display:block;font:400 24px 'Rye',serif}#poster2 small{display:block;font:700 10px 'Zilla Slab',serif}
#strap{position:absolute;right:22px;top:494px;width:62px;height:34px;border-radius:5px;background:linear-gradient(#8c4a28,#55240f);border:2px solid #2a0f04;box-shadow:0 4px 8px #0008}
#strap::after{content:'';position:absolute;right:8px;top:9px;width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fbe6a4,#8a6420)}
#note{position:absolute;right:136px;bottom:100px;font:italic 500 13px/1.5 'Zilla Slab',serif;color:#4a362699;transform:rotate(-6deg);pointer-events:none}
#foot{position:absolute;left:0;right:0;bottom:4px;font:700 12px 'Zilla Slab',serif;letter-spacing:.14em;color:#f4e2bc;text-shadow:0 1px 3px #000}
#card.slim #compass,#card.slim #seal,#card.slim #poster2,#card.slim #strap,#card.slim #note{display:none}
#card.slim #board{left:6px;right:6px}#card.slim #cover{inset:8px 10px}#card.slim #pages{inset:11px 14px 13px}
`;document.head.appendChild(s)}

/* gold lettering, a tin star, two revolvers and a ribbon */
function homeLogo(){
  const word=(t,y,size,len)=>`<g font-family="Rye,serif" font-size="${size}" text-anchor="middle"><text x="260" y="${y+6}" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="#2a1006" stroke="#2a1006" stroke-width="12" stroke-linejoin="round">${t}</text><text x="260" y="${y}" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="url(#gold)" stroke="#4a1e08" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${t}</text></g>`;
  const gun=`<g stroke="#20140e" stroke-width="2" stroke-linejoin="round"><path d="M0 0h34v7h-34z" fill="#8a929c"/><path d="M30 -2h18v13h-18z" fill="#6a727c"/><path d="M46 0l10 3 10 22-12 4-9-17-6-1z" fill="#7a4a28"/><path d="M38 11q-2 10 8 8" fill="none"/></g>`;
  const curl='M0 0c-18-2-26-16-16-24s22 0 14 8m2 16c-24 4-40-4-46-16m46 16c-20 12-36 12-48 4';
  let star='';for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?11:25;star+=(i?'L':'M')+(260+Math.cos(a)*r).toFixed(1)+' '+(34+Math.sin(a)*r).toFixed(1)}
  let tips='';for(let i=0;i<5;i++){const a=i*Math.PI*.4-Math.PI/2;tips+=`<circle cx="${(260+Math.cos(a)*25).toFixed(1)}" cy="${(34+Math.sin(a)*25).toFixed(1)}" r="3.6"/>`}
  return `<svg id="homeLogo" viewBox="0 0 520 268" role="img" aria-label="Sundown Territory, Iron Creek 1898">
<defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0bc"/><stop offset=".45" stop-color="#e8b04a"/><stop offset=".62" stop-color="#b8742a"/><stop offset="1" stop-color="#f0c868"/></linearGradient></defs>
<g fill="none" stroke="#4a2408" stroke-width="6" stroke-linecap="round"><path transform="translate(196 40)" d="${curl}"/><path transform="translate(324 40) scale(-1 1)" d="${curl}"/></g>
<g fill="none" stroke="#e8b85a" stroke-width="2.6" stroke-linecap="round"><path transform="translate(196 40)" d="${curl}"/><path transform="translate(324 40) scale(-1 1)" d="${curl}"/></g>
<g fill="#d8d4c8" stroke="#3a3428" stroke-width="2"><path d="${star}Z"/>${tips}<circle cx="260" cy="34" r="7" fill="#a8a498"/></g>
<g transform="translate(-8 154) rotate(-24) scale(1.1)">${gun}</g><g transform="translate(528 154) scale(-1.1 1.1) rotate(-24)">${gun}</g>
${word('SUNDOWN',122,86,404)}${word('TERRITORY',191,70,416)}
<g stroke="#3a1c0a" stroke-width="2" stroke-linejoin="round"><path d="M130 222l-30 4 12 12-12 14 40-4z" fill="#c8a870"/><path d="M390 222l30 4-12 12 12 14-40-4z" fill="#c8a870"/><path d="M130 214q130-14 260 0l-2 34q-128-13-256 0z" fill="#efdcac"/></g>
<text x="260" y="236" text-anchor="middle" font-family="Rye,serif" font-size="19" fill="#3a1c0a">IRON CREEK · 1898</text>
<g fill="#f0c868"><text x="76" y="200" font-size="17">✦</text><text x="432" y="200" font-size="17">✦</text></g></svg>`;
}
function homeCompass(){
  let marks='';for(let i=0;i<32;i++){const a=i*Math.PI/16,r=i%4?50:46;marks+=`M${(70+Math.cos(a)*r).toFixed(1)} ${(174+Math.sin(a)*r).toFixed(1)}L${(70+Math.cos(a)*54).toFixed(1)} ${(174+Math.sin(a)*54).toFixed(1)}`}
  return `<svg id="compass" viewBox="0 0 150 240" aria-hidden="true">
<path d="M124 4C70 22 40 58 56 100" fill="none" stroke="#5a4210" stroke-width="7" stroke-dasharray="9 4" stroke-linecap="round"/><path d="M124 4C70 22 40 58 56 100" fill="none" stroke="#e4c468" stroke-width="3" stroke-dasharray="9 4" stroke-linecap="round"/>
<circle cx="66" cy="102" r="10" fill="none" stroke="#c8a040" stroke-width="5"/><rect x="62" y="108" width="14" height="12" rx="3" fill="#c8a040" stroke="#4a3008"/>
<circle cx="70" cy="174" r="68" fill="#b8902e" stroke="#4a3008" stroke-width="3"/><circle cx="70" cy="174" r="62" fill="none" stroke="#f4dc94" stroke-width="4"/><circle cx="70" cy="174" r="56" fill="#f6ecd0" stroke="#4a3008" stroke-width="2"/>
<path d="${marks}" stroke="#4a3420" stroke-width="1.2"/>
<g font-family="Rye,serif" font-size="14" text-anchor="middle" fill="#3a2210"><text x="70" y="140">N</text><text x="70" y="218">S</text><text x="109" y="179">E</text><text x="31" y="179">W</text></g>
<g transform="rotate(24 70 174)"><path d="M70 134l8 40h-16z" fill="#b02a1c" stroke="#3a0c06"/><path d="M70 214l8-40h-16z" fill="#4a6070" stroke="#1c2830"/></g><circle cx="70" cy="174" r="6" fill="#e4c468" stroke="#4a3008" stroke-width="2"/>
<path d="M30 146a48 48 0 0 1 40-26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"/></svg>`;
}
function homeSeal(){
  let edge='';for(let i=0;i<22;i++){const a=i/22*6.283,r=37+hash(i,3,67)*7;edge+=(i?'L':'M')+(43+Math.cos(a)*r).toFixed(1)+' '+(42+Math.sin(a)*r).toFixed(1)}
  return `<svg id="seal" viewBox="0 0 86 100" aria-hidden="true"><path d="M30 60l-10 36 12-7 8 9 6-34z" fill="#c8b078" stroke="#6a4a28"/><path d="${edge}Z" fill="#9c1c14" stroke="#560a06" stroke-width="2" stroke-linejoin="round"/><circle cx="43" cy="42" r="27" fill="#ac261a" stroke="#6a100a" stroke-width="3"/><path d="M24 52l13-22 8 12 5-8 12 18z" fill="#7a120c"/><circle cx="52" cy="27" r="4" fill="#7a120c"/><path d="M22 30a24 24 0 0 1 16-13" fill="none" stroke="#ff9080" stroke-width="3" opacity=".6" stroke-linecap="round"/></svg>`;
}

function homeFit(){
  const c=$('card');if(!$('modal').classList.contains('title'))return;
  const slim=innerWidth/innerHeight<.85,w=slim?520:780;c.classList.toggle('slim',slim);
  c.style.setProperty('--ts',Math.min(innerWidth/w,innerHeight/756,1.6).toFixed(3));
}
addEventListener('resize',homeFit);

/* lay the title screen's own buttons out on the pages */
function homeCard(mine){
  const c=$('card');let saved=null;try{saved=JSON.parse(localStorage.getItem(SAVE))}catch(e){}
  const bounty=BOUNTIES[((saved&&saved.p&&saved.p.done)||0)%BOUNTIES.length];
  c.innerHTML=`${homeLogo()}<div id="board"><div id="cover"><i class="brass"></i><i class="brass"></i><i class="brass"></i><i class="brass"></i><div id="pages"><h2>TERRITORIAL REGISTRY · ENTER THE FRONTIER</h2><div id="choices"></div><div id="links"></div></div></div></div>
${homeCompass()}${homeSeal()}<div id="poster2">WANTED<b>$${bounty.pay}</b><small>DEAD OR ALIVE</small></div><div id="strap"></div><div id="note">Ride hard.<br>Draw first.<br>Survive.</div><div id="foot">SUNDOWN TERRITORY · 1898</div>`;
  const list=$('choices'),links=$('links');
  for(const b of mine){if(b.textContent==='Continue')b.textContent='Resume the trail';list.appendChild(b)}
  const btn=(l,fn,to)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;to.appendChild(b)};
  btn(`Difficulty: ${DIFF[P.diff].n}`,()=>{P.diff=(P.diff+1)%3;picked=true;title();[...$('choices').children].find(b=>/^Difficulty/.test(b.textContent)).focus({preventScroll:true})},list);
  btn('Controls',()=>controls(title),list);
  btn('How to play',()=>menu('<h2>How to play</h2><p>Follow the yellow arrow to Mae Holloway to start the story. A ★ marks someone with work. Open the satchel to find the gang camp, traders and strangers.</p>'+help,[['Back',title]]),links);
  btn(`Sound: ${P.mute?'off':'on'}`,()=>{P.mute=P.mute?0:1;picked=true;title()},links);
  homeFit();
  if(!list.contains(document.activeElement))list.children[0].focus({preventScroll:true});
}
