'use strict';
/* Sundown Territory: the look of a room. Floor, walls, fixtures, soft shadows and window light are
   painted once into a picture (so they can be rich at no cost per frame); lamps, fire, dust and pets move. */
const ROOMS=(()=>{
const WALL=112,TAU=Math.PI*2;
const rnd=(i,j=0)=>hash(i,j,4111);
const PAPER={saloon:1,bank:1,home:1,chapel:0},BOARDS={store:1,stable:1,barn:1,bait:1,shack:1};
/* draw flat onto a wall or the floor, measured in that surface's own pixels */
const onWall=(side,fn)=>{g.save();g.transform((side==='L'?-32:32)/36,16/36,0,-1,0,0);fn();g.restore()};
const onFloor=fn=>{g.save();g.transform(1,.5,-1,.5,0,0);fn();g.restore()};
/* right way up for lettering and pictures hung on a wall: u along it, z the height of the centre */
const hang=(side,u,z,fn)=>{g.save();g.translate((side==='L'?-32:32)*u,16*u-z);g.transform(1,side==='L'?-.5:.5,0,1,0,0);fn();g.restore()};
const fillR=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const grad=(x0,y0,x1,y1,...stops)=>{const q=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>q.addColorStop(i/(stops.length-1),c));return q};
const stroke=(pts,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke()};
const disc=(x,y,r,f,s,w=1)=>{g.beginPath();g.arc(x,y,r,0,TAU);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}};

/* ----- floors ----- */
function planks(w,h,col,worn){
  const W=w*32,H=h*32,row=13;
  for(let y=0,i=0;y<H;y+=row,i++){
    for(let x=-rnd(i,1)*70,j=0;x<W;j++){
      const len=46+rnd(i,j+2)*58,x0=Math.max(0,x),x1=Math.min(W,x+len),hh=Math.min(row,H-y);x+=len;if(x1<=x0)continue;
      fillR(x0,y,x1-x0,hh,shade(col,(rnd(i*7,j)-.55)*.26));
      for(let k=0;k<3;k++){const gy=y+2.5+k*3.6+rnd(i*3+k,j)*2;if(gy>y+hh-1)break;g.strokeStyle=k===1?'#ffe2b026':'#2a120438';g.lineWidth=.7;g.beginPath();g.moveTo(x0+1,gy);g.bezierCurveTo(x0+(x1-x0)*.3,gy-2+rnd(k,j)*4,x0+(x1-x0)*.7,gy+2-rnd(j,k)*4,x1-1,gy);g.stroke()}
      if(rnd(i*11,j)>.78&&x1-x0>20){const kx=x0+8+rnd(j,i)*(x1-x0-16),ky=y+hh/2;g.strokeStyle='#3a1c0888';g.lineWidth=1;g.beginPath();g.ellipse(kx,ky,3.4,1.9,0,0,TAU);g.stroke();disc(kx,ky,1,'#3a1c08aa')}
      fillR(x0,y,x1-x0,1,'#ffe8c030');fillR(x1-1,y,1.4,hh,'#24100499');
      disc(x0+3.5,y+3.5,.9,'#2a1a10aa');disc(x0+3.5,y+hh-3.5,.9,'#2a1a10aa');
    }
    fillR(0,y+row-1,W,1.3,'#22100588');
  }
  if(worn){const q=g.createRadialGradient(W/2,H*.62,8,W/2,H*.62,H*.55);q.addColorStop(0,'#f8d8a838');q.addColorStop(1,'#f8d8a800');fillR(0,0,W,H,q);
    for(let i=0;i<70;i++){const x=W/2+(rnd(i,41)-.5)*70,y=H*.35+rnd(i,42)*H*.65;stroke([x,y,x+rnd(i,43)*8-4,y+rnd(i,44)*5-2],'#3a1c0a2c',1)}}
}
function marble(w,h){
  for(let x=0;x<w;x++)for(let y=0;y<h;y++){
    const X=x*32,Y=y*32,cw=Math.min(32,w*32-X),ch=Math.min(32,h*32-Y),light=(x+y)&1;
    fillR(X,Y,cw,ch,light?'#d8c8a8':'#4a3a36');
    for(let k=0;k<3;k++){const a=X+rnd(x*9+k,y)*cw,b=Y+rnd(y*9+k,x)*ch;stroke([a,b,a+rnd(k,x)*14-7,b+rnd(k,y)*10,a+rnd(x,k)*18-9,b+rnd(y,k)*18-6],light?'#8a705066':'#c8b09844',.7)}
    fillR(X,Y,cw,1,'#fff6e040');fillR(X+cw-1,Y,1,ch,'#20100866');
  }
  fillR(0,0,w*32,h*32,grad(0,0,w*32,h*32,'#ffffff00','#ffffff26','#ffffff00','#ffffff18','#ffffff00'));
}
function earth(w,h){
  const W=w*32,H=h*32;fillR(0,0,W,H,'#8a6a42');
  for(let i=0;i<260;i++){g.fillStyle=['#6a4a2a55','#a8855855','#5a3c2244'][i%3];g.beginPath();g.ellipse(rnd(i,51)*W,rnd(i,52)*H,2+rnd(i,53)*13,1.5+rnd(i,54)*7,rnd(i,55)*3,0,TAU);g.fill()}
  for(let i=0;i<620;i++){const x=rnd(i,56)*W,y=rnd(i,57)*H,a=rnd(i,58)*TAU,l=3+rnd(i,59)*8;stroke([x,y,x+Math.cos(a)*l,y+Math.sin(a)*l],['#e8c868cc','#c8a048cc','#f4dc8ccc','#8a6a2acc'][i%4],1)}
}

/* ----- walls ----- */
function wall(side,len,col,dark,style,seed){
  const L=len*36;
  onWall(side,()=>{
    g.beginPath();g.rect(0,0,L,WALL);g.clip();
    fillR(0,0,L,WALL,grad(0,0,0,WALL,shade(col,-.12),col,shade(col,.08)));
    if(style==='boards'){
      for(let x=0,i=0;x<L;x+=15,i++){const bw=Math.min(15,L-x);fillR(x,32,bw,WALL-32,shade(col,(rnd(i,seed)-.5)*.2));
        for(let k=0;k<3;k++){const gx=x+3+k*4;if(gx>x+bw-1)break;g.strokeStyle='#2a10042e';g.lineWidth=.8;g.beginPath();g.moveTo(gx,33);g.bezierCurveTo(gx+rnd(i,k)*4-2,55,gx-rnd(k,i)*4+2,85,gx,WALL-2);g.stroke()}
        if(rnd(i,seed+1)>.7)disc(x+7,45+rnd(i,seed+2)*55,1.8,'#3a1c0899');
        fillR(x,32,1.4,WALL-32,'#22100477');fillR(x+1.4,32,1,WALL-32,'#ffe8c02a');disc(x+7,37,1,'#2a2a32bb');disc(x+7,WALL-8,1,'#2a2a32bb')}
    }else if(style==='paper'){
      for(let x=0;x<L;x+=24){fillR(x+10,32,4,WALL-32,'#ffffff14');fillR(x+9,32,1,WALL-32,'#2a100422');fillR(x+14,32,1,WALL-32,'#2a100422')}
      for(let j=0;j<5;j++)for(let x=(j%2)*12;x<L;x+=24){const y=42+j*15;g.fillStyle='#ffe0b02c';
        g.beginPath();g.moveTo(x,y+6);g.quadraticCurveTo(x+5,y+1,x,y-6);g.quadraticCurveTo(x-5,y+1,x,y+6);g.fill();
        for(const s of[-1,1]){g.beginPath();g.ellipse(x+s*4.4,y-1,3.2,1.5,s*.8,0,TAU);g.fill()}disc(x,y-8.5,1.2,'#ffe0b03c')}
    }else{
      for(let i=0;i<150;i++){g.fillStyle=i%2?'#ffffff12':'#2a10041a';g.beginPath();g.ellipse(rnd(i,seed)*L,33+rnd(i,seed+1)*78,3+rnd(i,seed+2)*12,2+rnd(i,seed+3)*7,0,0,TAU);g.fill()}
      for(let i=0;i<3;i++){let x=30+rnd(i,seed+4)*(L-60),y=WALL-rnd(i,seed+5)*20;const p=[x,y];for(let k=0;k<6;k++){x+=rnd(i*7,k)*10-5;y-=4+rnd(k,i*5)*6;p.push(x,y)}stroke(p,'#3a201066',.9)}
      /* a patch where the plaster has come away from the brick */
      const bx=L*(.62+rnd(seed,7)*.2),by=48;g.save();g.beginPath();g.ellipse(bx,by,19,12,.2,0,TAU);g.clip();fillR(bx-22,by-14,44,28,'#c8a888');
      for(let r=0;r<5;r++)for(let c=-2;c<3;c++)fillR(bx+c*14+(r%2)*7-6,by-13+r*5.4,12.6,4.4,shade('#a0523a',(rnd(r,c+9)-.5)*.3));g.restore();
      g.strokeStyle='#4a2c1c66';g.lineWidth=1.2;g.beginPath();g.ellipse(bx,by,19,12,.2,0,TAU);g.stroke();
    }
    /* wainscot with raised panels */
    fillR(0,0,L,32,grad(0,0,0,32,shade(dark,-.3),dark,shade(dark,.08)));
    for(let x=6,i=0;x<L-10;x+=33,i++){const pw=Math.min(27,L-6-x);fillR(x,8,pw,19,shade(dark,(rnd(i,seed+9)-.5)*.12));fillR(x,26,pw,1.6,'#ffe0b04c');fillR(x,8,pw,1.6,'#1a080470');fillR(x,8,1.4,19,'#ffe0b030');fillR(x+pw-1.4,8,1.4,19,'#1a080460');
      for(let k=1;k<4;k++)stroke([x+2,8+k*5,x+pw-2,8+k*5+rnd(i,k)*2-1],'#1a080433',.7)}
    fillR(0,0,L,5,shade(dark,-.35));fillR(0,5,L,1.2,'#ffe0b038');
    fillR(0,31,L,4,shade(dark,.3));fillR(0,34.6,L,1,'#ffe8c070');fillR(0,29.6,L,1.6,'#1a080466');
    /* crown moulding, a row of dentils, and the dark gathering under it */
    fillR(0,WALL-20,L,20,grad(0,WALL-20,0,WALL,'#1a080400','#1a080466'));
    fillR(0,WALL-7,L,7,'#4a2c18');fillR(0,WALL-7,L,1.4,'#c8945a');fillR(0,WALL-2,L,2,'#2a160a');
    for(let x=3;x<L-4;x+=9)fillR(x,WALL-11,4.5,4,'#5a3820');
    /* corner shade */
    fillR(0,0,38,WALL,grad(0,0,38,0,'#1a080488','#1a080400'));
  });
}
function post(side,u){onWall(side,()=>{const x=u*36;fillR(x-5,0,10,WALL,grad(x-5,0,x+5,0,'#8a5a32','#6a4020','#3a200e'));stroke([x-1,4,x+.5,50,x-1.5,WALL-4],'#2a140877',.8);for(const z of[10,WALL-14])disc(x,z,1.6,'#2a2a32')})}

/* ----- soft shadow under every piece of furniture ----- */
function shadows(R){
  onFloor(()=>{
    g.save();const k=g.getTransform().a||1;
    g.shadowColor='#1a0a02a0';g.shadowBlur=12*Math.abs(k);g.fillStyle='#1a0a0230';
    for(const f of R.items)if(!f.flat&&!f.small){const x=f.x0*32,y=f.y0*32,w=(f.x1-f.x0)*32,h=(f.y1-f.y0)*32;g.beginPath();g.ellipse(x+w/2+3,y+h/2+3,w*.56,h*.56,0,0,TAU);g.fill()}
    g.restore();
    /* and where floor meets wall */
    fillR(0,0,26,R.h*32,grad(0,0,26,0,'#1a080470','#1a080400'));fillR(0,0,R.w*32,26,grad(0,0,0,26,'#1a080470','#1a080400'));
  });
}

/* ----- daylight or moonlight falling from each window ----- */
function shafts(R,wins,night){
  const c=night?'150,180,255':'255,222,150',a=night?.11:.2;
  for(const{side,u}of wins){
    const p=(d,v,z=0)=>{const x=side==='L'?d:v,y=side==='L'?v:d;return[(x-y)*32,(x+y)*16-z]};
    const quad=(pts,fill)=>{g.fillStyle=fill;g.beginPath();pts.forEach((q,i)=>g[i?'lineTo':'moveTo'](...q));g.closePath();g.fill()};
    for(const[v0,v1]of[[0,.46],[.54,1]]){
      const s=p(.45,u+v0+.25),e=p(2.4,u+v1+.9);
      quad([p(.45,u+v0+.25),p(.45,u+v1+.25),p(2.4,u+v1+.9),p(2.4,u+v0+.9)],grad(s[0],s[1],e[0],e[1],`rgba(${c},${a})`,`rgba(${c},0)`));
    }
    const t=p(0,u+.5,64),b=p(1.8,u+1.2);
    quad([p(0,u,82),p(0,u+1,82),p(2.2,u+1.8),p(1.1,u+.4)],grad(t[0],t[1],b[0],b[1],`rgba(${c},${a*.6})`,`rgba(${c},0)`));
  }
}

/* ----- the things each kind of room hangs on its walls ----- */
const sign=(side,u,z,text,w,bg='#e8d4a0',fg='#3a1c0a')=>hang(side,u,z,()=>{fillR(-w/2-3,-10,w+6,20,'#4a2c18');fillR(-w/2,-7.5,w,15,bg);g.fillStyle=fg;g.font="700 10px 'Rye','HudCond',serif";g.textAlign='center';g.textBaseline='middle';g.fillText(text,0,.5,w-4)});
const clock=(side,u,z)=>hang(side,u,z,()=>{fillR(-10,-6,20,34,'#5a321a');fillR(-7,6,14,19,'#2a1608');disc(0,-6,13,'#6a3c1e','#2a1608',1.4);disc(0,-6,9.5,'#f4ead0','#c8a050',1.6);stroke([0,-13,0,-6,5,-4],'#2a160a',1.4);for(let i=0;i<12;i++){const a=i*TAU/12;disc(Math.cos(a)*7.4,-6+Math.sin(a)*7.4,.6,'#2a160a')}});
const horns=(side,u,z)=>hang(side,u,z,()=>{for(const s of[-1,1]){g.strokeStyle='#e8dcc0';g.lineCap='round';g.lineWidth=4;g.beginPath();g.moveTo(s*5,2);g.quadraticCurveTo(s*24,4,s*28,-9);g.stroke();stroke([s*26,-6,s*28,-10],'#4a3018',3)}fillR(-8,-5,16,15,'#6a3c1e');disc(0,4,6,'#8a5a34','#3a200e');disc(-2,3,1,'#1a0a04');disc(2,3,1,'#1a0a04')});
const wheel=(side,u,z,r)=>hang(side,u,z,()=>{disc(0,0,r,null,'#3a2210',4.5);disc(0,0,r,null,'#8a5a30',2.4);for(let i=0;i<8;i++){const a=i*TAU/8;stroke([0,0,Math.cos(a)*r,Math.sin(a)*r],'#7a4a26',2)}disc(0,0,4,'#4a2c18','#c8a050')});
const coil=(side,u,z)=>hang(side,u,z,()=>{stroke([0,-16,0,-10],'#2a2a32',2.4);for(const d of[0,2.5,5])disc(d*.3,d*.5,10-d*.5,null,d===2.5?'#e0c080':'#b89458',2)});
const photo=(side,u,z,n)=>hang(side,u,z,()=>{fillR(-9,-11,18,22,'#c8a050');fillR(-7,-9,14,18,'#d8c098');disc(0,-2,3.4,'#6a4a30');g.fillStyle=n%2?'#4a3426':'#5a4a3a';g.beginPath();g.ellipse(0,8,6,6,0,Math.PI,TAU);g.fill()});
const tool=(side,u,z,pick)=>hang(side,u,z,()=>{stroke([-11,18,11,-18],'#7a5030',3.4);if(pick){g.strokeStyle='#8a8a94';g.lineWidth=3.6;g.beginPath();g.moveTo(-1,-22);g.quadraticCurveTo(14,-22,19,-7);g.stroke()}else{g.fillStyle='#8a8a94';g.beginPath();g.ellipse(13,-22,7,9,.6,0,TAU);g.fill()}});
const hung=(side,u,z,k)=>hang(side,u,z,()=>{stroke([0,-18,0,-9],'#6a5030',1.2);
  if(k==='pan'){disc(0,0,9,'#3a3a44','#1a1a22',1.4);disc(0,0,6,'#4a4a56');fillR(-2,7,4,13,'#2a2a32')}
  else if(k==='ham'){g.fillStyle='#a8523a';g.beginPath();g.ellipse(0,2,7.5,12,0,0,TAU);g.fill();g.fillStyle='#e8b890';g.beginPath();g.ellipse(-2,-3,2.4,5,.3,0,TAU);g.fill();stroke([-6,-1,6,4,-5,9],'#f0e0c0',.8)}
  else{for(let i=0;i<9;i++){stroke([0,-10,i*1.8-7.2,6+rnd(i,71)*6],i%2?'#7a8a3a':'#a8904a',1.4)}fillR(-3,-11,6,4,'#a8321e')}});
const chart=(side,u,z,w,h)=>hang(side,u,z,()=>{fillR(-w/2-2,-h/2-2,w+4,h+4,'#5a381e');fillR(-w/2,-h/2,w,h,'#e8d4a8');stroke([-w/2+4,h*.2,-w*.2,-h*.15,w*.05,h*.1,w*.25,-h*.25,w/2-4,0],'#4a7a9a',1.6);stroke([-w/2+6,-h*.3,w*.1,-h*.05,w/2-6,h*.3],'#8a5a30',1);for(let i=0;i<6;i++)disc((rnd(i,81)-.5)*(w-10),(rnd(i,82)-.5)*(h-8),1.7,'#a8321e')});
const net=(side,u0,u1)=>onWall(side,()=>{const a=u0*36,b=u1*36;g.strokeStyle='#d8c89877';g.lineWidth=.8;for(let x=a;x<b;x+=8){g.beginPath();g.moveTo(x,WALL-12);g.lineTo(x+26,WALL-42);g.stroke();g.beginPath();g.moveTo(x+26,WALL-12);g.lineTo(x,WALL-42);g.stroke()}for(let x=a+6;x<b;x+=22)disc(x,WALL-40-rnd(x|0,3)*5,3,'#8a5a30','#3a200e')});
const HANG={
  saloon(){horns('R',2.5,101);sign('L',2.1,92,'NO CREDIT',54);wheel('L',.55,70,13);photo('R',6.5,66,1)},
  store(){sign('R',2.3,101,'DRY GOODS',62);hung('L',.25,78,'pan');hung('L',3.9,86,'ham');hung('R',4.6,80,'herb');coil('L',5.6,66)},
  sheriff(){chart('R',5.6,66,40,30);hang('L',3,60,()=>{fillR(-16,-18,32,6,'#5a381e');for(const x of[-10,0,10]){disc(x,-12,2,'#c8a050');stroke([x,-10,x-2,2],'#8a8a94',1.4);disc(x-2,5,3,null,'#8a8a94',1.4)}});sign('L',1.8,94,'THE LAW',48)},
  bank(){clock('L',2.9,0+90);sign('R',4.9,94,'DEPOSITS',56,'#2a3a2a','#f4d060');photo('R',1,0+90,0);photo('R',5.8,66,1)},
  stable(){wheel('R',5.2,66,15);coil('L',5.2,62);tool('L',4.4,66,false);sign('R',2.6,96,'STALLS',44)},
  assay(){tool('L',5.3,62,true);chart('R',5.7,66,34,28);sign('R',2,101,'ASSAYS 25¢',62)},
  bait(){net('L',2.9,5.2);sign('R',2,98,'LIVE BAIT',52)},
  shack(){hung('L',4.4,82,'pan');coil('L',5,56);horns('R',4,100)},
  chapel(){hang('L',7,62,()=>{fillR(-15,-22,30,44,'#4a2c18');g.fillStyle='#f4ead0';g.font="700 11px 'Rye',serif";g.textAlign='center';['23','108','41'].forEach((n,i)=>g.fillText(n,0,-7+i*13))})},
  depot(){chart('R',5.9,64,38,32);sign('L',2.4,94,'TICKETS',52);sign('R',2,101,'IRON CREEK LINE',80)},
  barn(){wheel('L',2.4,62,18);coil('L',6,58);tool('R',4.4,70,false);tool('R',7.2,60,true)},
  home(){clock('R',3.4,72);photo('L',.6,66,1);photo('L',2.5,84,0);photo('R',1.4,84,1)},
};

/* ----- the whole shell ----- */
function shell(R,kind,night,wins){
  const[col,dark,floor]=R.wall,{w,h}=R,style=BOARDS[kind]?'boards':PAPER[kind]?'paper':'plaster',seed=kind.length*13;
  onFloor(()=>{g.save();g.beginPath();g.rect(0,0,w*32,h*32);g.clip();if(R.floor==='check')marble(w,h);else if(R.floor==='straw')earth(w,h);else planks(w,h,floor,true);g.restore()});
  wall('L',h,col,dark,style,seed);wall('R',w,shade(col,-.14),shade(dark,-.14),style,seed+31);
  post('L',h-.14);post('R',w-.14);post('L',.08);
  R.decor();
  HANG[kind]?.();
  const door=R.exit.x;
  onFloor(()=>{const x=(door-.62)*32,y=(h-.62)*32;fillR(x,y,40,18,'#6a2a1e');fillR(x+2,y+2,36,14,'#8a3a2c');for(let i=6;i<36;i+=7)fillR(x+i,y+3,2.4,12,'#e8c878')});
  for(const f of R.items)if(f.flat)f.draw();
  shadows(R);
  shafts(R,wins,night);
  /* the room grows dim away from its windows and lamps */
  onFloor(()=>{const W=w*32,H=h*32,q=g.createRadialGradient(W*.5,H*.45,H*.2,W*.5,H*.45,Math.max(W,H)*.75);q.addColorStop(0,'#12060000');q.addColorStop(1,night?'#1206006a':'#12060040');fillR(0,0,W,H,q)});
}

/* ----- what surrounds the room: a dark timber hall with the lamps' warmth behind ----- */
let back=null,backKey='';
function backdrop(warm){
  const k=g.getTransform().a||1,key=W+'x'+H+'x'+k+warm;
  if(key!==backKey){
    backKey=key;back=back||document.createElement('canvas');back.width=Math.ceil(W*k);back.height=Math.ceil(H*k);
    const main=g;g=back.getContext('2d');g.setTransform(k,0,0,k,0,0);
    try{
      fillR(0,0,W,H,'#170c07');
      for(let x=0,i=0;x<W;x+=58,i++){fillR(x,0,58,H,shade('#22120a',(rnd(i,91)-.5)*.16));fillR(x,0,1.2,H,'#08030166');for(let j=0;j<5;j++)stroke([x+8+j*10,0,x+8+j*10+rnd(i,j)*8-4,H*.5,x+8+j*10,H],'#00000033',1);for(const y of[H*.18,H*.82])disc(x+28,y,2,'#0a0502')}
      const q=g.createRadialGradient(W/2,H*.46,40,W/2,H*.46,Math.max(W,H)*.62);q.addColorStop(0,warm);q.addColorStop(.55,'#2a140855');q.addColorStop(1,'#050201e8');fillR(0,0,W,H,q);
    }finally{g=main}
  }
  g.drawImage(back,0,0,back.width,back.height,0,0,W,H);
}
/* the floor casts a shadow into the dark below it */
function plinth(w,h){
  g.fillStyle='#00000070';for(const d of[22,14,7]){g.beginPath();g.moveTo(-h*32,h*16);g.lineTo((w-h)*32,(w+h)*16);g.lineTo(w*32,w*16);g.lineTo(w*32,w*16+d);g.lineTo((w-h)*32,(w+h)*16+d);g.lineTo(-h*32,h*16+d);g.closePath();g.fill()}
}

/* ----- the moving parts ----- */
let glowPic=null;
function glow(x,y,rx,ry,a){
  if(!glowPic){glowPic=document.createElement('canvas');glowPic.width=glowPic.height=128;const c=glowPic.getContext('2d'),q=c.createRadialGradient(64,64,2,64,64,64);q.addColorStop(0,'rgba(255,200,110,1)');q.addColorStop(.4,'rgba(255,180,90,.45)');q.addColorStop(1,'rgba(255,160,70,0)');c.fillStyle=q;c.fillRect(0,0,128,128)}
  const o=g.globalAlpha;g.globalAlpha=o*a;g.drawImage(glowPic,0,0,128,128,x-rx,y-ry,rx*2,ry*2);g.globalAlpha=o;
}
function flame(x,y,s,i){const f=Math.sin(now*11+i*2.1)*.25+Math.sin(now*23+i)*.15+1;g.fillStyle='#ff8a20';g.beginPath();g.moveTo(x-s,y);g.quadraticCurveTo(x-s,y-s*1.5,x+Math.sin(now*7+i)*s*.4,y-s*3*f);g.quadraticCurveTo(x+s,y-s*1.5,x+s,y);g.fill();g.fillStyle='#ffe888';g.beginPath();g.ellipse(x,y-s*.7,s*.5,s*.9*f,0,0,TAU);g.fill()}
function cat(x,y,col){const p=iso(x,y),b=Math.sin(now*2.1)*.7;g.fillStyle='#0000002a';g.beginPath();g.ellipse(p.x,p.y+2,15,6,0,0,TAU);g.fill();
  g.strokeStyle=col;g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(p.x+9,p.y-2);g.quadraticCurveTo(p.x+17,p.y+4+Math.sin(now*1.3)*3,p.x+4,p.y+4);g.stroke();
  blob(p.x+2,p.y-4-b*.5,11,7+b,col);blob(p.x-7,p.y-6,5.5,5,col);for(const s of[-1,1]){g.fillStyle=col;g.beginPath();g.moveTo(p.x-7+s*4,p.y-9);g.lineTo(p.x-7+s*4.6,p.y-15);g.lineTo(p.x-7+s*1,p.y-10.5);g.fill()}
  line(p.x-10,p.y-6,p.x-8,p.y-6,'#2a1a10',1);line(p.x-6,p.y-6,p.x-4,p.y-6,'#2a1a10',1)}
const PETS={store:[5.6,2.6,'#c8803a'],home:[2.4,4.4,'#6a6460'],sheriff:[1.3,4.9,'#8a5a34'],bait:[4.6,1.3,'#d8d0c0'],barn:[2.4,5,'#3a3230']};
/* on the floor, under the furniture and people */
function under(R,kind){const c=PETS[kind];if(c)cat(...c)}
/* above everything: pendulums, hanging lights, dust in the sunbeams */
function over(R,kind,night,wins){
  const{w,h}=R,fl=1+Math.sin(now*9)*.04+Math.sin(now*23)*.03;
  if(kind==='bank'||kind==='home'){const side=kind==='bank'?'L':'R',u=kind==='bank'?2.9:3.4,z=kind==='bank'?90:72;hang(side,u,z,()=>{const a=Math.sin(now*3)*.3;stroke([0,6,Math.sin(a)*13,6+Math.cos(a)*13],'#c8a050',1.4);disc(Math.sin(a)*13,6+Math.cos(a)*13,3,'#e8c060','#6a4a18')})}
  if(!night)for(const{side,u}of wins)for(let i=0;i<9;i++){const t=(now*(.05+rnd(i,95)*.06)+rnd(i,96))%1,d=.2+t*1.7,v=u+.2+rnd(i,97)*.9+t*.5,x=side==='L'?d:v,y=side==='L'?v:d,z=70*(1-t)+Math.sin(now*1.7+i)*5,p=iso(x,y);g.fillStyle=`rgba(255,240,200,${Math.sin(t*3.14)*.55})`;g.fillRect(p.x,p.y-z,1.6,1.6)}
  const lamp=(x,y,i)=>{const p=iso(x,y),Y=p.y-WALL-6,sway=Math.sin(now*.9+i*2)*1.2,X=p.x+sway;
    line(p.x,Y-30,X,Y-4,'#2a1c10',1.6);glow(X,Y+10,46*fl,40*fl,night?.55:.34);
    shape([X-13,Y+8,X+13,Y+8,X+6,Y-4,X-6,Y-4],'#8a6a30','#2a1c10',1.2);line(X-11,Y+6,X+11,Y+6,'#e8c878',1.4);blob(X,Y+11,5,4.4,'#ffe89a');
    glow(p.x,p.y,96*fl,48*fl,night?.3:.14)};
  if(kind==='saloon'){
    /* a wagon wheel of candles over the floor */
    const p=iso(w*.68,h*.66),Y=p.y-WALL-2,X=p.x+Math.sin(now*.8)*1.5;glow(X,Y+6,92*fl,60*fl,night?.5:.28);glow(p.x,p.y,150*fl,72*fl,night?.26:.12);
    for(const d of[-30,30])line(p.x,Y-44,X+d,Y,'#2a2a32',1.4);g.strokeStyle='#4a2c18';g.lineWidth=5;g.beginPath();g.ellipse(X,Y,38,15,0,0,TAU);g.stroke();g.strokeStyle='#8a5a30';g.lineWidth=2.4;g.stroke();
    for(let i=0;i<4;i++){const a=i*.785;line(X-Math.cos(a)*36,Y-Math.sin(a)*14,X+Math.cos(a)*36,Y+Math.sin(a)*14,'#6a4020',2)}
    for(let i=0;i<8;i++){const a=i*TAU/8+.2,x=X+Math.cos(a)*38,y=Y+Math.sin(a)*15;line(x,y,x,y-8,'#f4ecd0',3);flame(x,y-9,2,i)}
  }else{lamp(w*.3,h*.4,0);lamp(w*.72,h*.4,1)}
}
return{shell,backdrop,plinth,under,over,flame,glow};
})();
