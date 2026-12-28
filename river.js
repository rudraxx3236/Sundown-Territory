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
const isRiver=(x,y)=>Math.abs(x-riverX(y))<4;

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
  /* damp ground, dry sand, wet sand, then shallow to deep */
  const all=LEVELS.map((_,i)=>{const p=new Path2D();for(const t of parts)if(t.paths[i])p.addPath(t.paths[i]);return p}),lip=[];
  for(const t of parts)for(const e of t.lip)lip.push(e);
  ['#b4875866','#b89064','#8c6a46','#9ad6e0','#62bcdd','#3a9cd2','#2680bd','#1c68a6'].forEach((c,i)=>{g.fillStyle=c;g.fill(all[i])});
  /* the cut bank casts a shade on the far side; foam along the waterline */
  g.save();g.clip(all[3]);
  /* glass: the banks mirrored as a darker band, and the sky lying on the surface in long soft streaks */
  strokeEdges(lip,'#12486a55',9,6);strokeEdges(lip,'#0e3a5a44',4,4);
  for(const[x,y]of tiles){
    if(field(x*4+2,y*4+2)<.66)continue;
    for(let i=0;i<2;i++){const h=k=>hash(x*3+i,y,1830+k);if(h(0)<.25)continue;const p=iso(x+.15+h(1)*.7,y+h(2)),len=22+h(3)*30,turn=isRiver(x,y)?-.4636:0;
      for(const[w,a]of[[5.5,.09],[2.6,.14],[.9,.34]]){g.fillStyle=`rgba(214,242,255,${a})`;g.beginPath();g.ellipse(p.x,p.y,len*(w>3?1:w>1?.82:.55),w,turn,0,7);g.fill()}}
  }
  g.restore();
  strokeEdges(lip,'#5a3c26',2.2,-1);strokeEdges(lip,'#eafaffcc',1.2,1.4);
  for(const[x,y]of tiles){
    const centre=field(x*4+2,y*4+2),H=(i)=>hash(x,y,1810+i);
    if(centre<.3)continue;
    if(centre<.62){ /* pebbles and grass tufts on the shore */
      for(let i=0;i<7;i++){const u=x+H(i),v=y+H(i+9),f=field(Math.round(u*4),Math.round(v*4));if(f<.3||f>.56)continue;const p=iso(u,v),r=1.4+H(i+20)*2.4;blob(p.x,p.y,r,r*.65,['#b4a48c','#8a7a68','#cbb89a','#9a8874'][i%4],'#4a362466')}
      if(H(30)<.55){const u=x+H(31),v=y+H(32),f=field(Math.round(u*4),Math.round(v*4));if(f>.28&&f<.46){const p=iso(u,v);for(let k=-3;k<4;k++)line(p.x+k*1.4,p.y,p.x+k*3,p.y-7-H(33+k)*7,k&1?'#6c8a3a':'#8ea450',1.3)}}
    }else{
      for(let i=0;i<3;i++){const p=iso(x+H(40+i),y+H(44+i));ell(p.x,p.y,7+H(48+i)*7,2.4+H(52+i)*2,i?'#0c3a5c30':'#9ad8f02c')} /* riverbed showing through */
      if(tile[y*N+x]!==4)continue;
      if(isRiver(x,y)){if(H(60)<.09){const p=iso(x+.5,y+.5);ell(p.x,p.y+3,15,6,'#1c3c4266');blob(p.x,p.y-2,11,7,'#8a8478','#2e2a22');blob(p.x-3,p.y-5,6,3.4,'#b0aa9a',null);ell(p.x-4,p.y-7,4,1.4,'#7c8c4a');blob(p.x+11,p.y+2,4.5,3,'#767068','#2e2a22')}}
      else if(H(61)<.34){for(let i=0;i<3;i++){const p=iso(x+.2+H(62+i)*.6,y+.2+H(66+i)*.6),r=6+H(70+i)*3;g.beginPath();g.moveTo(p.x,p.y);g.ellipse(p.x,p.y,r,r*.52,0,.5,6.1);g.closePath();g.fillStyle=i&1?'#5a8a3a':'#6e9c44';g.fill();g.strokeStyle='#2a4a20';g.lineWidth=.8;g.stroke();if(i===0&&H(73)<.5){blob(p.x-1,p.y-3,3,2.6,'#f4dce4');ell(p.x-1,p.y-4,1.2,1,'#f0c040')}}}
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
waterShimmer=function(){
  const c=[unproject(0,0),unproject(W,0),unproject(0,H),unproject(W,H)],near=[],far=[],seen=[];
  const x1=Math.max(0,Math.floor(Math.min(...c.map(p=>p.x)))),x2=Math.min(N-1,Math.ceil(Math.max(...c.map(p=>p.x)))),y1=Math.max(0,Math.floor(Math.min(...c.map(p=>p.y)))),y2=Math.min(N-1,Math.ceil(Math.max(...c.map(p=>p.y))));
  for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
    if(tile[y*N+x]!==4||!deep(x,y))continue;
    const h=hash(x,y,5),river=isRiver(x,y),p=iso(x+.5,y+.5);seen.push([x,y,h]);
    /* short streaks: sliding downstream on a river, rocking in place on a pond */
    const t=river?(now*.45+h*7)%1:.5+Math.sin(now*.9+h*9)*.12,u=x+.2+hash(x,y,6)*.6,v=y+t,a=iso(u,v-.3),b=iso(u,v+.26);
    if(river&&Math.abs(t-.5)>.34)far.push(a,b);else near.push(a,b);
    if(h>.62){const s=Math.sin(now*3+h*40);if(s>.55){const gx=p.x+(h*97%1)*30-15,gy=p.y-4,r=(s-.5)*11;line(gx-r,gy,gx+r,gy,'#ffffffdd',1);line(gx,gy-r*.5,gx,gy+r*.5,'#ffffffbb',1)}}
    if(river&&hash(x,y,1810+60)<.09){const w=(now*1.6+h*5)%1;g.strokeStyle=`rgba(230,248,244,${.75*(1-w)})`;g.lineWidth=1.6;g.beginPath();g.ellipse(p.x,p.y+2+w*7,12+w*9,5+w*3,0,.15,3);g.stroke()} /* wash round a rock */
  }
  for(const[list,col,w]of[[near,'#eefaff99',1.6],[far,'#eefaff40',1.1]]){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();for(let i=0;i<list.length;i+=2){g.moveTo(list[i].x,list[i].y);g.lineTo(list[i+1].x,list[i+1].y)}g.stroke()}
  for(const[x,y,h]of seen){
    /* a fish leaps now and then, leaving rings */
    if(h<.07){const t=(now+h*311)%9;if(t<1.5){const p=iso(x+.5,y+.5);if(t<.6){const k=t/.6,fx=p.x-10+k*20,fy=p.y-Math.sin(k*3.14)*17;g.save();g.translate(fx,fy);g.rotate((k-.5)*2);ell(0,0,6,2.4,'#b8c8cc');ell(1,-.8,4,1,'#e8f4f4');poly([-5,0,-9,-3,-9,3],'#8aa0a8');g.restore()}
      for(const d of[0,.35]){const k=(t-d-.45)/1;if(k>0&&k<1){g.strokeStyle=`rgba(220,244,240,${.7*(1-k)})`;g.lineWidth=1.3;g.beginPath();g.ellipse(p.x+9,p.y,4+k*16,2+k*7,0,0,7);g.stroke()}}}}
    if(h>.955){const span=2.2,ph=now*.13+h*50,x_=x+.5+Math.sin(ph*.7)*.25,y_=y+.5+Math.sin(ph)*span;if(tile[(y_|0)*N+(x_|0)]===4&&deep(x_|0,y_|0))duck(x_,y_,Math.cos(ph)>0?-1:1,x+y)}
  }
};
})();
