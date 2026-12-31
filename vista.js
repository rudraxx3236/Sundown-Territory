'use strict';
/* Sundown Territory: the far country. Rocky ranges past the edge of the map, and a hand-drawn chart. */

/* a broken line between two points, the same every time for the same seed */
function crag(a,b,depth,amp,seed){
  let p=[a,b];
  for(let d=0;d<depth;d++){const q=[p[0]];for(let i=1;i<p.length;i++){const[x0,y0]=p[i-1],[x1,y1]=p[i],n=(hash(seed,d*97+i,4201)-.5)*amp;q.push([(x0+x1)/2+n*.6,(y0+y1)/2+n],p[i])}p=q;amp*=.55}
  return p;
}
const inked=(pts,fill,stroke,w=1)=>{g.beginPath();pts.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}};
const ROCK={
  snow:{lit:['#dbe3ee','#97a6bc','#7f8da4'],shade:'#3e4a66',gully:'#2a344e',edge:'#f2f6fc',foot:'#8c9ab2'},
  sand:{lit:['#e8b478','#bc8456','#96613e'],shade:'#5e3624',gully:'#3e2014',edge:'#f8d4a0',foot:'#9a6a44'},
  pine:{lit:['#b0b486','#7a8258','#56603e'],shade:'#2c3c2a',gully:'#1c2a1c',edge:'#d8dcaa',foot:'#4a5834'},
  red:{lit:['#ee9a5c','#c0623a','#964228'],shade:'#5c2416',gully:'#42160c',edge:'#ffc888',foot:'#8c4630'}};
const fir=(x,y,s,i)=>{const c=i%3===0?'#3c5e3c':i%3===1?'#2a4630':'#1e3628';
  for(let t=0;t<3;t++){const w=s*(.9-t*.2),b=y-t*s*.62;inked([[x-w,b],[x,b-s*1.15],[x+w,b]],c);inked([[x,b-s*1.15],[x+w,b],[x+w*.15,b]],'#0c1a1455')}
  inked([[x-s*.55,y-s*.2],[x,y-s*2.3]],null,'#8aa86a66',.8)};

mountain=function(kind,v){
  const key=kind+v;let m=mounts.get(key);if(m)return m;
  const W0=260,H0=260,c=document.createElement('canvas');c.width=W0*2;c.height=H0*2;
  const main=g;g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);g.lineJoin=g.lineCap='round';
  const S=v*31+kind.length*7,r=i=>hash(S,i,4301),C=ROCK[kind],X=130,Y=225,w=96+r(1)*28,h=112+r(2)*70,mesa=kind==='red';
  /* shadow on the ground */
  g.fillStyle='#1c0c0440';g.beginPath();g.ellipse(X+18,Y+8,w*1.1,24,0,0,7);g.fill();
  /* the skyline */
  let keys,peaks;
  if(mesa){
    const top=Y-h*.82,tw=w*(.44+r(3)*.16);
    keys=[[X-w,Y],[X-w*.74,Y-h*.26],[X-tw-7,Y-h*.4],[X-tw,top+6],[X-tw*.42,top-6],[X+tw*.18,top+4],[X+tw*.5,top-9],[X+tw,top-1],[X+tw+9,Y-h*.42],[X+w*.78,Y-h*.22],[X+w,Y]];
    peaks=[[X-tw*.42,top-6],[X+tw*.5,top-9]];
  }else{
    const px=X+(r(3)-.5)*w*.5,py=Y-h,l=[X-w*.48,Y-h*(.48+r(4)*.24)],rt=[X+w*.54,Y-h*(.42+r(5)*.3)];
    keys=[[X-w,Y],l,[(l[0]+px)/2+6,(l[1]+py)/2+22],[px,py],[(px+rt[0])/2,(py+rt[1])/2+24],rt,[X+w,Y]];
    peaks=[[px,py],l,rt];
  }
  const sky=[keys[0]];for(let i=1;i<keys.length;i++)sky.push(...crag(keys[i-1],keys[i],3,mesa?6:11,S+i*13).slice(1));
  const body=[...sky,[X+w*.45,Y+17],[X,Y+21],[X-w*.45,Y+16]];
  g.save();g.beginPath();body.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();g.clip();
  const q=g.createLinearGradient(X-w,Y-h,X+w*.4,Y+10);C.lit.forEach((col,i)=>q.addColorStop(i/2,col));g.fillStyle=q;g.fillRect(0,0,W0,H0);
  if(mesa){
    /* bands of old stone, then standing cliffs */
    for(let i=0;i<13;i++){const y=Y-h*.82+i*h*.068;inked(crag([X-w,y+r(i+20)*8],[X+w,y+r(i+40)*8-4],4,7,S+i),null,['#ffd09855','#5a1c1066','#f0b07044','#7a2c1855'][i%4],2+r(i+60)*3.4)}
    for(let i=0;i<22;i++){const x=X-w*.62+r(i+80)*w*1.24,y=Y-h*(.86-r(i+120)*.14),len=h*(.14+r(i+140)*.34);
      const a=crag([x,y],[x+r(i+160)*8-4,y+len],3,6,S+i*5);inked(a,null,C.gully+'aa',2.6);inked(a.map(([p,q])=>[p-2.6,q]),null,C.edge+'88',1.2)}
  }
  /* each summit throws a shaded face down its right hand side */
  peaks.forEach(([px,py],k)=>{
    const foot=[px+w*(mesa?.16:.08)+r(k+200)*16,Y+22],crest=crag([px,py],foot,4,24,S+k*29);
    const side=sky.filter(([x,y])=>x>px&&x<px+w*(k?.42:.62));
    inked([...crest,[X+w*(k?0:.1)+(px-X)+w*.55,Y+22],...side.reverse()],C.shade+(k?'99':'c8'));
    inked(crest,null,C.edge+'cc',1.6);
  });
  /* ribs and gullies running down from the skyline */
  for(let i=4;i<sky.length-3;i+=3){
    const[x,y]=sky[i],len=(Y-y)*(.35+r(i+300)*.5),lean=(x-X)/w*len*.5,a=crag([x,y+2],[x+lean+r(i+320)*14-7,y+len],4,14,S+i*3);
    inked(a,null,C.gully+'88',1.7);inked(a.map(([p,q])=>[p-2.4,q+1]),null,C.edge+'66',1.1);
    const mid=a[a.length>>1];inked([[x,y+4],mid,[mid[0]+10+r(i)*8,mid[1]+14]],C.gully+'2e');
  }
  /* broken rock: small lit and shaded chips */
  for(let i=0;i<230;i++){const x=X-w+r(i+400)*w*2,y=Y+18-r(i+700)*h*1.02,s=1.6+r(i+1000)*4.6,d=r(i+1300)>.5;
    inked([[x,y-s],[x+s*1.1,y+s*.5],[x-s*.3,y+s*.8]],d?C.gully+'45':C.edge+'3c')}
  if(kind==='snow'||(kind==='sand'&&h>150)){
    peaks.forEach(([px,py],k)=>{if(k&&kind!=='snow')return;
      const d=(k?26:46)+r(k+220)*14,span=k?26:44,low=[];
      for(let i=0;i<=8;i++){const t=i/8;low.push([px-span+t*span*2,py+d*(.55+(i%2?.55:0)*(.6+r(i+k*9+240)*.7))])}
      inked([[px-span,py-4],[px,py-12],[px+span,py-4],...low.reverse()],'#f6f9ff');
      inked([[px,py-12],[px+span,py-4],[px+span*.7,py+d*.9],[px+span*.25,py+d*.5],[px+6,py+d*1.05],[px+4,py+d*.35]],'#a8bcdcdd');
      for(let i=0;i<5;i++){const x=px-span*.7+r(i+k*7+260)*span*1.4;inked([[x,py+d*.7],[x+r(i)*6-3,py+d*(1.1+r(i+5)*.6)]],null,'#eef3fccc',2)}
    });
  }
  /* loose stone fanned out at the foot */
  const fade=g.createLinearGradient(0,Y-h*.3,0,Y+20);fade.addColorStop(0,C.foot+'00');fade.addColorStop(1,C.foot+'ee');g.fillStyle=fade;g.fillRect(0,Y-h*.3,W0,h*.3+30);
  for(let i=0;i<120;i++){const x=X-w+r(i+1600)*w*2,y=Y+18-r(i+1700)**2*h*.3,s=1+r(i+1800)*3;g.fillStyle=i%2?C.edge+'66':C.gully+'66';g.beginPath();g.ellipse(x,y,s,s*.65,0,0,7);g.fill()}
  g.restore();
  inked(sky,null,C.gully+'cc',1.1);
  /* woods on the lower slopes */
  if(kind==='pine'||kind==='snow'){
    const n=kind==='pine'?120:40,trees=[];
    for(let i=0;i<n;i++){const u=r(i+1900),lift=r(i+2100)*h*(kind==='pine'?.46:.2)*(1-Math.abs(u-.5)*1.4);trees.push([X-w*.86+u*w*1.72,Y+14-lift,3.6+r(i+2300)*3.6,i])}
    trees.sort((a,b)=>a[1]-b[1]);for(const t of trees)fir(...t);
  }else for(let i=0;i<26;i++){const x=X-w*.9+r(i+2500)*w*1.8,y=Y+14-r(i+2600)*16,s=2+r(i+2700)*3;g.fillStyle='#5a6438';g.beginPath();g.ellipse(x,y,s*1.4,s,0,0,7);g.fill();g.fillStyle='#9aa25a';g.beginPath();g.ellipse(x-s*.4,y-s*.4,s*.6,s*.4,0,0,7);g.fill()}
  /* boulders */
  for(let i=0;i<13;i++){const x=X-w+r(i+2800)*w*2,y=Y+8+r(i+2900)*13,s=3+r(i+3000)*7;
    inked([[x-s,y],[x-s*.7,y-s*.8],[x,y-s],[x+s*.8,y-s*.6],[x+s,y],[x,y+s*.3]],C.lit[1],C.gully+'aa',.8);inked([[x,y-s],[x+s*.8,y-s*.6],[x+s,y],[x+s*.2,y]],C.shade+'aa');inked([[x-s*.7,y-s*.75],[x,y-s*.95]],null,C.edge,1)}
  g=main;m={c,X,Y,w,h};mounts.set(key,m);return m;
};

/* ----- the territory chart ----- */
let sheet=null;
function mapSheet(col,S){
  if(sheet)return sheet;
  sheet=document.createElement('canvas');sheet.width=sheet.height=864;
  const c=sheet.getContext('2d'),at=(x,y)=>tile[clamp(y,0,N-1)*N+clamp(x,0,N-1)];
  /* washes of colour with ragged, softened borders */
  const wash=['#dcb176','#d4a46a','#aeae6a','#c99a66','#5f93a8','#a8825a','#eef0ee','#8a9a62','#cc7a52','#a07a54'];
  const small=document.createElement('canvas');small.width=small.height=N*2;const s=small.getContext('2d');
  for(let y=0;y<N*2;y++)for(let x=0;x<N*2;x++){const jx=(x+(hash(x>>2,y>>2,4401)-.5)*5+(hash(x,y,4402)-.5)*2)/2,jy=(y+(hash(x>>2,y>>2,4403)-.5)*5+(hash(x,y,4404)-.5)*2)/2;s.fillStyle=wash[at(jx|0,jy|0)]||col[0];s.fillRect(x,y,1,1)}
  c.imageSmoothingQuality='high';c.drawImage(small,0,0,864,864);
  for(let i=0;i<900;i++){const x=hash(i,1,4501)*864,y=hash(i,2,4501)*864,r=4+hash(i,3,4501)*30;c.fillStyle=i%2?'#fff2d00e':'#7a4a1c0d';c.beginPath();c.ellipse(x,y,r,r*.6,hash(i,4,4501)*3,0,7);c.fill()}
  /* little drawings for each kind of country */
  c.lineCap=c.lineJoin='round';
  const stroke=(p,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()},poly=(p,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()};
  const clear=(x,y)=>!buildings.some(b=>x>b.x-3&&x<b.x+b.w+3&&y>b.y-3&&y<b.y+b.h+3);
  for(let y=3;y<N-2;y+=5)for(let x=3;x<N-2;x+=5){
    const tx=x+(hash(x,y,4601)*3-1.5)|0,ty=y+(hash(x,y,4602)*3-1.5)|0,t=at(tx,ty);if(!clear(tx,ty))continue;
    const X=tx*S,Y=ty*S,k=hash(x,y,4603);
    if(t===6&&k>.35){poly([X-13,Y+8,X,Y-12,X+13,Y+8],'#f8f8f4');poly([X,Y-12,X+13,Y+8,X+3,Y+8],'#9aa8bc');stroke([X-13,Y+8,X,Y-12,X+13,Y+8],'#4a4a58',1.6)}
    else if(t===8&&k>.6){poly([X-12,Y+7,X-7,Y-7,X+6,Y-8,X+12,Y+7],'#b85a34');poly([X+1,Y-8,X+6,Y-8,X+12,Y+7,X+3,Y+7],'#6e2c18');stroke([X-12,Y+7,X-7,Y-7,X+6,Y-8,X+12,Y+7],'#4a1c0c',1.4)}
    else if((t===7&&k>.25)||(t===2&&k>.78)){stroke([X,Y+7,X,Y+3],'#4a3018',1.6);poly([X-6,Y+4,X,Y-8,X+6,Y+4],t===7?'#3e5a38':'#5a7a3a');poly([X,Y-8,X+6,Y+4,X,Y+4],'#1e32248a')}
    else if(t===2&&k>.45)stroke([X-4,Y,X-2,Y+4,X,Y-1,X+2,Y+4,X+4,Y],'#5a6a2a',1.2);
    else if((t===0||t===1)&&k>.86){stroke([X,Y+6,X,Y-6],'#4a6a34',2.6);stroke([X-4,Y-3,X-4,Y+1,X,Y+1],'#4a6a34',1.8);stroke([X+4,Y-5,X+4,Y-1,X,Y-1],'#4a6a34',1.8)}
    else if((t===0||t===1)&&k<.2)stroke([X-7,Y+2,X-2,Y-1,X+3,Y+2,X+8,Y],'#8a5a2a77',1.2);
  }
  /* banks around the water */
  for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){if(at(x,y)!==4)continue;const X=x*S,Y=y*S;
    if(at(x-1,y)!==4)stroke([X,Y,X,Y+S],'#24485a',1.8);if(at(x+1,y)!==4)stroke([X+S,Y,X+S,Y+S],'#24485a',1.8);if(at(x,y-1)!==4)stroke([X,Y,X+S,Y],'#24485a',1.8);if(at(x,y+1)!==4)stroke([X,Y+S,X+S,Y+S],'#24485a',1.8);
    if(hash(x,y,4701)>.93)stroke([X-5,Y+3,X-1,Y,X+3,Y+3,X+7,Y],'#e8f2f4aa',1.2)}
  /* the railroad */
  const ry=RAIL*S+3;stroke([0,ry,864,ry],'#2a1a10',3);for(let x=4;x<864;x+=11)stroke([x,ry-5,x,ry+5],'#2a1a10',1.8);
  /* houses with gabled roofs */
  for(const b of buildings){const x=b.x*S,y=b.y*S,w=Math.max(12,b.w*S*.82),h=Math.max(10,b.h*S*.62);
    c.fillStyle='#3a1c0a44';c.fillRect(x+3,y+4,w,h);c.fillStyle='#e8d0a0';c.fillRect(x,y+h*.3,w,h*.7);
    poly([x-2,y+h*.42,x+w/2,y-h*.18,x+w+2,y+h*.42],b.sign==='CHAPEL'?'#6a6a72':'#9c3c24');stroke([x-2,y+h*.42,x+w/2,y-h*.18,x+w+2,y+h*.42],'#3a1608',1.4);
    c.strokeStyle='#3a1608';c.lineWidth=1.3;c.strokeRect(x,y+h*.42,w,h*.58);c.fillStyle='#4a2410';c.fillRect(x+w*.4,y+h*.62,w*.2,h*.38)}
  /* aged paper: grain, burnt edges and a ruled border */
  for(let i=0;i<9000;i++){c.fillStyle=i%2?'#3a200a14':'#fff6dc18';c.fillRect(hash(i,5,4801)*864,hash(i,6,4801)*864,1.6,1.6)}
  const e=c.createRadialGradient(432,432,300,432,432,640);e.addColorStop(0,'#6a3a1000');e.addColorStop(1,'#4a240a8c');c.fillStyle=e;c.fillRect(0,0,864,864);
  c.strokeStyle='#3a1c0a';c.lineWidth=5;c.strokeRect(6,6,852,852);c.lineWidth=1.5;c.strokeRect(15,15,834,834);
  /* compass rose */
  c.save();c.translate(800,64);c.fillStyle='#f2e0b4d8';c.beginPath();c.arc(0,0,40,0,7);c.fill();c.strokeStyle='#3a1c0a';c.lineWidth=2;c.stroke();
  for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);const l=i%2?20:34;poly([0,-l,5,-5,0,0],'#3a1c0a');poly([0,-l,-5,-5,0,0],i?'#c89a58':'#b8321c');c.restore()}
  c.fillStyle='#3a1c0a';c.font="700 14px 'Rye',serif";c.textAlign='center';c.fillText('N',0,-24);c.restore();
  return sheet;
}

/* ----- the earth under the ranges: one kind of country fades into the next ----- */
let edgeSheet=null;
function edgeGround(){
  if(!edgeSheet){
    const cell=3,n=Math.ceil((N+96)/cell);edgeSheet=document.createElement('canvas');edgeSheet.width=edgeSheet.height=n;
    const c=edgeSheet.getContext('2d');
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const wx=x*cell-48+(hash(x>>2,y>>2,4901)-.5)*14+(hash(x,y,4902)-.5)*5,wy=y*cell-48+(hash(x>>2,y>>2,4903)-.5)*14+(hash(x,y,4904)-.5)*5;
      const t=tile[clamp(wy|0,1,N-2)*N+clamp(wx|0,1,N-2)],k=t===6?'snow':t===8?'red':t===2||t===7?'pine':'sand';
      c.fillStyle=shade(RANGE[k].base,(hash(x,y,4905)-.5)*.14);c.fillRect(x,y,1,1);
    }
  }
  const n=edgeSheet.width,size=n*3;
  g.save();g.imageSmoothingQuality='high';g.transform(TW/2,TH/2,-TW/2,TH/2,0,0);g.drawImage(edgeSheet,0,0,n,n,-48,-48,size,size);g.restore();
}

/* the rim of the map melts into that earth instead of stopping on a ruled line */
function rimFade(x0,y0,x1,y1){
  const R=150,kind=(x,y)=>{const t=tile[clamp(y|0,1,N-2)*N+clamp(x|0,1,N-2)];return t===6?'snow':t===8?'red':t===2||t===7?'pine':'sand'};
  for(let i=-2;i<=N+2;i+=2)for(const[s,x,y]of[[0,i,-.6],[1,-.6,i],[2,i,N+.6],[3,N+.6,i]]){
    const j=hash(i,s,4911)*2.4-1.2,wx=x+(s%2?j*.7:0),wy=y+(s%2?0:j*.7),p=iso(wx,wy);
    if(p.x+R<x0||p.x-R>x1||p.y+R/2<y0||p.y-R/2>y1)continue;
    const col=RANGE[kind(wx,wy)].base,r=R*(.7+hash(i,s,4912)*.3);
    g.save();g.translate(p.x,p.y);g.scale(1,.55);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,col+'e0');q.addColorStop(.45,col+'8c');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(-r,-r,r*2,r*2);g.restore();
  }
}
