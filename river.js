'use strict';
/* Sundown Territory: rivers and ponds. Rounded banks, deepening colour, a current that moves, rocks,
   lily pads, ducks and leaping fish. Only the look changes: where you can walk is still the tile grid. */
(()=>{
const STEP=.25,SIDE=N*4+1,FIELD=new Float32Array(SIDE*SIDE).fill(-1);
const wet=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&(tile[y*N+x]===4||tile[y*N+x]===5);
const noise2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=hash(i,j,1801),b=hash(i+1,j,1801),c=hash(i,j+1,1801),d=hash(i+1,j+1,1801),s=u*u*(3-2*u),t=v*v*(3-2*v);return a+(b-a)*s+(c-a)*t+(a-b-c+d)*s*t};
/* how much water lies around a point: the blocky tiles, blurred, with a ragged edge */
function field(i,j){
  if(i<0||j<0||i>=SIDE||j>=SIDE)return 0;
  const n=j*SIDE+i;if(FIELD[n]>=0)return FIELD[n];
  const x=i*STEP,y=j*STEP,cx=Math.floor(x),cy=Math.floor(y);let sum=0,all=0;
  for(let b=cy-2;b<=cy+2;b++)for(let a=cx-2;a<=cx+2;a++){const d=(x-a-.5)**2+(y-b-.5)**2,k=Math.exp(-d*1.5);all+=k;if(wet(a,b))sum+=k}
  let v=sum/all;if(v>.001)v=Math.max(0,v+(noise2(x*1.7,y*1.7)-.5)*.14+(noise2(x*4.1,y*4.1)-.5)*.06);
  return FIELD[n]=v;
}
/* The outline of one tile's water at each level is worked out once and kept. */
const LEVELS=[.2,.3,.42,.5,.6,.72,.84,.93],GEOM=new Map();
function geom(x,y){
  const key=y*N+x;let t=GEOM.get(key);if(t)return t;
  const v=[];let lo=9,hi=0;
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){const f=field(x*4+i,y*4+j);v.push(f);if(f<lo)lo=f;if(f>hi)hi=f}
  const lip=[];
  const paths=LEVELS.map(level=>{
    if(hi<level)return null;
    const path=new Path2D(),put=pts=>{pts.forEach((p,k)=>{const q=px(p);k?path.lineTo(q[0],q[1]):path.moveTo(q[0],q[1])});path.closePath()};
    if(lo>=level){put([[x*4,y*4],[x*4+4,y*4],[x*4+4,y*4+4],[x*4,y*4+4]]);return path}
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const n=j*5+i,w=[v[n],v[n+1],v[n+6],v[n+5]];
      if(w[0]<level&&w[1]<level&&w[2]<level&&w[3]<level)continue;
      const X=x*4+i,Y=y*4+j,c=[[X,Y],[X+1,Y],[X+1,Y+1],[X,Y+1]],pts=[],cut=[];
      for(let k=0;k<4;k++){const m=(k+1)&3;if(w[k]>=level)pts.push(c[k]);
        if((w[k]>=level)!==(w[m]>=level)){const t=(level-w[k])/(w[m]-w[k]),p=[c[k][0]+(c[m][0]-c[k][0])*t,c[k][1]+(c[m][1]-c[k][1])*t];pts.push(p);cut.push(p)}}
      if(level===.5&&cut.length===2)lip.push(cut);
      put(pts);
    }
    return path;
  });
  GEOM.set(key,t={paths,lip,hi});return t;
}
const px=([a,b])=>[(a-b)*STEP*TW/2,(a+b)*STEP*TH/2];
function strokeEdges(edges,c,w,dy=0){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();for(const[a,b]of edges){const p=px(a),q=px(b);g.moveTo(p[0],p[1]+dy);g.lineTo(q[0],q[1]+dy)}g.stroke()}
const isRiver=(x,y)=>Math.abs(x-riverX(y))<5.5;

/* depth to colour: olive shallows over sand, through green-blue, to a dark centre */
const RAMP=[[.46,[138,134,92]],[.58,[96,126,104]],[.7,[58,108,112]],[.84,[38,86,106]],[1,[27,66,92]]];
const CELL=3,pad=document.createElement('canvas'),padG=pad.getContext('2d');
const sample=(x,y)=>{const u=x*4,v=y*4,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j,a=field(i,j),b=field(i+1,j),c=field(i,j+1),d=field(i+1,j+1);return a+(b-a)*s+(c-a)*t+(a-b-c+d)*s*t};
const ease=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
function surface(x0,y0){
  const n=Math.ceil(gSize/CELL)+2;pad.width=pad.height=n;
  const img=padG.createImageData(n,n),d=img.data;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const X=x0+(i-.5)*CELL,Y=y0+(j-.5)*CELL,x=Y/TH+X/TW,y=Y/TH-X/TW,o=(j*n+i)*4;
    const f=sample(x,y);if(f<.36)continue;
    let k=0;while(k<RAMP.length-2&&f>RAMP[k+1][0])k++;
    const[f0,c0]=RAMP[k],[f1,c1]=RAMP[k+1],t=Math.max(0,Math.min(1,(f-f0)/(f1-f0)));
    let r=c0[0]+(c1[0]-c0[0])*t,gr=c0[1]+(c1[1]-c0[1])*t,b=c0[2]+(c1[2]-c0[2])*t;
    const mix=(R,G,B,a)=>{r+=(R-r)*a;gr+=(G-gr)*a;b+=(B-b)*a};
    /* long soft reflections of the sky, drawn out along the current; ponds lie flat */
    const river=Math.abs(x-riverX(y))<5.5,across=river?x-riverX(y):(x+y)*.8,along=river?y:(x-y)*.7;
    const w=noise2(across*2.3+noise2(across,along*.5)*1.4,along*.55)*.68+noise2(across*6,along*1.5)*.32;
    mix(146,184,196,ease(.54,.8,w)*.55*ease(.52,.72,f));
    mix(14,40,56,ease(.46,.22,w)*.34);
    /* the far bank and its grass, mirrored in the water just below it */
    const up=sample(x-.34-(w-.5)*.3,y-.34-(w-.5)*.3);
    mix(52,54,30,ease(.68,.36,up)*.62);
    d[o]=r;d[o+1]=gr;d[o+2]=b;d[o+3]=255;
  }
  padG.putImageData(img,0,0);return pad;
}
function paintWater(ax,bx,ay,by,x0,y0){
  const tiles=[],parts=[];
  for(let y=ay;y<=by;y++)for(let x=ax;x<=bx;x++){
    const p=iso(x+.5,y+.5);if(p.x<x0-48||p.x>x0+gSize+48||p.y<y0-32||p.y>y0+gSize+32)continue;
    let near=false;for(let b=-1;b<=1&&!near;b++)for(let a=-1;a<=1;a++)if(wet(x+a,y+b)){near=true;break}
    if(!near)continue;const t=geom(x,y);if(t.hi<LEVELS[0])continue;tiles.push([x,y]);parts.push(t);
  }
  if(!tiles.length)return;
  g.save();
  /* roads and bridge decks stay as they are */
  g.beginPath();g.rect(x0-4,y0-4,gSize+8,gSize+8);
  for(const[x,y]of tiles)if(tile[y*N+x]===5||tile[y*N+x]===3){const a=iso(x,y),b=iso(x+1,y),c=iso(x+1,y+1),d=iso(x,y+1);g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineTo(c.x,c.y);g.lineTo(d.x,d.y);g.closePath()}
  g.clip('evenodd');
  /* the banks: damp earth, then a dark wet slope down into the water */
  const all=LEVELS.map((_,i)=>{const p=new Path2D();for(const t of parts)if(t.paths[i])p.addPath(t.paths[i]);return p}),lip=[];
  for(const t of parts)for(const e of t.lip)lip.push(e);
  ['#9a744c55','#a8845899','#7c5c3c'].forEach((c,i)=>{g.fillStyle=c;g.fill(all[i])});
  /* a drop at the far bank: the same outline, a little lower, is the water */
  g.fillStyle='#4a3624';g.fill(all[3]);
  g.save();g.clip(all[3]);g.translate(0,4);g.clip(all[3]);g.translate(0,-4);
  g.imageSmoothingEnabled=true;g.drawImage(surface(x0,y0),x0-CELL,y0-CELL,gSize+CELL*2,gSize+CELL*2);
  g.restore();
  /* a soft bright line where the water meets the near bank, and grass hanging over the edge */
  g.save();g.clip(all[3]);strokeEdges(lip,'#d8e8d840',1.6,0);g.restore();
  lip.forEach(([a,b],i)=>{if(i%3)return;const p=px(a),n=hash(p[0]|0,p[1]|0,1861);if(n>.5)return;
    for(let k=-3;k<=3;k++){const h=hash(p[0]|0,k+(p[1]|0),1862);line(p[0]+k*1.7,p[1]+1,p[0]+k*3+(h-.5)*4,p[1]-4-h*8*(1-Math.abs(k)/5),['#4e6a2c','#6a8438','#8a9a46'][(k+9)%3],1.4)}});
  for(const[x,y]of tiles){
    const centre=field(x*4+2,y*4+2),H=(i)=>hash(x,y,1810+i);
    if(centre<.3)continue;
    if(centre<.62){ /* pebbles and grass tufts on the shore */
      for(let i=0;i<7;i++){const u=x+H(i),v=y+H(i+9),f=field(Math.round(u*4),Math.round(v*4));if(f<.3||f>.56)continue;const p=iso(u,v),r=1.4+H(i+20)*2.4;blob(p.x,p.y,r,r*.65,['#b4a48c','#8a7a68','#cbb89a','#9a8874'][i%4],'#4a362466')}
      if(H(30)<.55){const u=x+H(31),v=y+H(32),f=field(Math.round(u*4),Math.round(v*4));if(f>.28&&f<.46){const p=iso(u,v);for(let k=-3;k<4;k++)line(p.x+k*1.4,p.y,p.x+k*3,p.y-7-H(33+k)*7,k&1?'#6c8a3a':'#8ea450',1.3)}}
    }else{
      /* pebbles glimpsed through the shallows */
      for(let i=0;i<6;i++){const u=x+H(40+i),v=y+H(46+i),f=field(Math.round(u*4),Math.round(v*4));if(f<.55||f>.74)continue;const p=iso(u,v);ell(p.x,p.y,2.4+H(52+i)*3,1.4+H(58+i)*1.6,i&1?'#b8a47c40':'#2c3c3038')}
      if(tile[y*N+x]!==4)continue;
      if(isRiver(x,y)){if(H(60)<.09){const p=iso(x+.5,y+.5);ell(p.x,p.y+3,15,6,'#1c3c4266');blob(p.x,p.y-2,11,7,'#8a8478','#2e2a22');blob(p.x-3,p.y-5,6,3.4,'#b0aa9a',null);ell(p.x-4,p.y-7,4,1.4,'#7c8c4a');blob(p.x+11,p.y+2,4.5,3,'#767068','#2e2a22')}}
      else if(H(61)<.13){for(let i=0;i<3;i++){const p=iso(x+.2+H(62+i)*.6,y+.2+H(66+i)*.6),r=6+H(70+i)*3;g.beginPath();g.moveTo(p.x,p.y);g.ellipse(p.x,p.y,r,r*.52,0,.5,6.1);g.closePath();g.fillStyle=i&1?'#5a8a3a':'#6e9c44';g.fill();g.strokeStyle='#2a4a20';g.lineWidth=.8;g.stroke();if(i===0&&H(73)<.5){blob(p.x-1,p.y-3,3,2.6,'#f4dce4');ell(p.x-1,p.y-4,1.2,1,'#f0c040')}}}
    }
  }
  g.restore();
}
const _bakeWater=bakeGround;bakeGround=function(tx,ty){
  const c=_bakeWater(tx,ty),main=g,x0=tx*gSize,y0=ty*gSize;
  g=c.getContext('2d');g.save();g.setTransform(gScale,0,0,gScale,-x0*gScale,-y0*gScale);
  try{
    const xs=[],ys=[];for(const[a,b]of[[x0-90,y0-60],[x0+gSize+90,y0-60],[x0-90,y0+gSize+60],[x0+gSize+90,y0+gSize+60]]){xs.push(b/TH+a/TW);ys.push(b/TH-a/TW)}
    paintWater(Math.max(0,Math.floor(Math.min(...xs))),Math.min(N-1,Math.ceil(Math.max(...xs))),Math.max(0,Math.floor(Math.min(...ys))),Math.min(N-1,Math.ceil(Math.max(...ys))),x0,y0);
  }finally{g.restore();g=main}
  return c;
};
dropTiles();

/* ----- what moves ----- */
const open=new Map();
const deep=(x,y)=>{const n=y*N+x;let v=open.get(n);if(v===undefined){v=tile[n]===4&&field(x*4+2,y*4+2)>.62;open.set(n,v)}return v};
function duck(x,y,dir,i){
  const p=iso(x,y),bob=Math.sin(now*2.6+i*2)*.8,f=dir;
  g.strokeStyle='#d8f0e488';g.lineWidth=1.2;g.beginPath();g.moveTo(p.x-f*7,p.y+1);g.lineTo(p.x-f*21,p.y-3);g.moveTo(p.x-f*7,p.y+3);g.lineTo(p.x-f*21,p.y+8);g.stroke();
  const drake=i%2===0;blob(p.x,p.y-3+bob,8,4.6,drake?'#9a8a72':'#9a7048');ell(p.x-f*2,p.y-4+bob,4.5,2.4,drake?'#6a5e4e':'#6e4c30');shape([p.x-f*7,p.y-4+bob,p.x-f*12,p.y-8+bob,p.x-f*6,p.y-1+bob],drake?'#3a3430':'#7a5434');
  blob(p.x+f*6,p.y-9+bob,3.8,3.6,drake?'#2e6a4a':'#8a6440');shape([p.x+f*9,p.y-9.5+bob,p.x+f*13.5,p.y-8+bob,p.x+f*9,p.y-7+bob],'#e8a028');ell(p.x+f*7,p.y-10+bob,.8,.8,INK);
}
/* a duck is drawn once for each plumage and heading, then only moved */
function swim(x,y,dir,i){
  const p=iso(x,y),bob=Math.sin(now*2.6+i*2)*.8,drake=i%2===0?0:1;
  posed(`duck|${drake}|${dir>0?1:0}`,[30,24,60,40],()=>{const still=now;now=-drake;try{g.translate(-p.x,-p.y);duck(x,y,dir,drake)}finally{now=still}},p.x,p.y+bob);
}
waterShimmer=function(){
  const c=[unproject(0,0),unproject(W,0),unproject(0,H),unproject(W,H)],near=[],far=[],seen=[];
  const x1=Math.max(0,Math.floor(Math.min(...c.map(p=>p.x)))),x2=Math.min(N-1,Math.ceil(Math.max(...c.map(p=>p.x)))),y1=Math.max(0,Math.floor(Math.min(...c.map(p=>p.y)))),y2=Math.min(N-1,Math.ceil(Math.max(...c.map(p=>p.y))));
  for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
    if(tile[y*N+x]!==4||!deep(x,y))continue;
    const h=hash(x,y,5),river=isRiver(x,y),p=iso(x+.5,y+.5);seen.push([x,y,h]);
    /* a few thin ripples, fading in and out as they drift downstream */
    if(h<.62){const t=river?(now*.22+h*7)%1:(now*.08+h*7)%1,a=Math.sin(t*3.1416),q=iso(x+.25+hash(x,y,6)*.5,y+(river?t:.5)),r=6+hash(x,y,7)*7;
      (a>.7?near:far).push(q,r)}
    /* now and then the sun catches the surface */
    if(h>.9){const s=Math.sin(now*2+h*40);if(s>.8)ell(p.x+(h*97%1)*24-12,p.y-3,(s-.8)*14,.9,'#f4fbf0bb')}
    if(river&&hash(x,y,1810+60)<.09){const w=(now*1.1+h*5)%1;g.strokeStyle=`rgba(214,232,226,${.55*(1-w)})`;g.lineWidth=1.3;g.beginPath();g.ellipse(p.x,p.y+2+w*7,12+w*9,5+w*3,0,.15,3);g.stroke()} /* wash round a rock */
  }
  for(const[list,col]of[[near,'#cfe6e266'],[far,'#cfe6e22c']]){g.strokeStyle=col;g.lineWidth=1.1;g.lineCap='round';g.beginPath();
    for(let i=0;i<list.length;i+=2){const p=list[i],r=list[i+1];g.moveTo(p.x-r,p.y);g.quadraticCurveTo(p.x,p.y+r*.34,p.x+r,p.y)}g.stroke()}
  for(const[x,y,h]of seen){
    /* a fish leaps now and then, leaving rings */
    if(h<.07){const t=(now+h*311)%9;if(t<1.5){const p=iso(x+.5,y+.5);if(t<.6){const k=t/.6,fx=p.x-10+k*20,fy=p.y-Math.sin(k*3.14)*17;g.save();g.translate(fx,fy);g.rotate((k-.5)*2);ell(0,0,6,2.4,'#b8c8cc');ell(1,-.8,4,1,'#e8f4f4');poly([-5,0,-9,-3,-9,3],'#8aa0a8');g.restore()}
      for(const d of[0,.35]){const k=(t-d-.45)/1;if(k>0&&k<1){g.strokeStyle=`rgba(220,244,240,${.7*(1-k)})`;g.lineWidth=1.3;g.beginPath();g.ellipse(p.x+9,p.y,4+k*16,2+k*7,0,0,7);g.stroke()}}}}
    if(h>.955){const span=2.2,ph=now*.13+h*50,x_=x+.5+Math.sin(ph*.7)*.25,y_=y+.5+Math.sin(ph)*span;if(tile[(y_|0)*N+(x_|0)]===4&&deep(x_|0,y_|0))swim(x_,y_,Math.cos(ph)>0?-1:1,x+y)}
  }
};
})();
