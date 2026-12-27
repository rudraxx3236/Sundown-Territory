'use strict';
/* Sundown Territory: finer surfaces. Soft variation and shorelines on the ground,
   and plants and rocks drawn with volume. Everything here is painted once and kept. */

/* ----- grain: a square of speckle and mottling that repeats without a seam ----- */
function grainTile(size,cells,strength,speck){
  const c=document.createElement('canvas');c.width=c.height=size;const k=c.getContext('2d'),img=k.createImageData(size,size),d=img.data;
  const smooth=t=>t*t*(3-2*t);
  const noise_=(x,y,n,seed)=>{const fx=x/size*n,fy=y/size*n,i=fx|0,j=fy|0,u=smooth(fx-i),v=smooth(fy-j),
    at=(a,b)=>hash(a%n,b%n,seed),p=at(i,j)+(at(i+1,j)-at(i,j))*u,q=at(i,j+1)+(at(i+1,j+1)-at(i,j+1))*u;return p+(q-p)*v};
  for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i+=4){
    let v=(noise_(x,y,cells,301)-.5)*.6+(noise_(x,y,cells*4,302)-.5)*.5+(hash(x,y,303)-.5)*speck;
    const light=v>0;d[i]=light?255:40;d[i+1]=light?232:20;d[i+2]=light?196:10;d[i+3]=Math.min(255,Math.abs(v)*strength);
  }
  k.putImageData(img,0,0);return c;
}
const SOIL=grainTile(256,5,34,0);

/* ----- ground: soft shallows along the water, deeper in the middle, grass spilling over its edges ----- */
const _tilesReal=paintTiles;paintTiles=function(k,cx,cy){
  _tilesReal(k,cx,cy);
  const E=(x,y,rx,ry,f)=>{k.beginPath();k.ellipse(x,y,rx,ry,0,0,7);k.fillStyle=f;k.fill()};
  for(let y=cy*CH;y<Math.min(N,(cy+1)*CH);y++)for(let x=cx*CH;x<Math.min(N,(cx+1)*CH);x++){
    const t=tileAt(x,y);
    if(t===4){
      const shore=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>tileAt(x+a,y+b)!==4);
      if(!shore.length){const p=iso(x+.5,y+.5);E(p.x,p.y,30,15,'#0e2c3a22');continue}
      for(const[a,b]of shore)for(let i=0;i<7;i++){
        const u=(i+hash(x,y,i+210))/7,q=iso(x+(a?(a>0?.86:.14):u),y+(b?(b>0?.86:.14):u));
        E(q.x,q.y,9,4.5,'#9fc0a83c');if(hash(x,y,i+220)<.4)E(q.x+a*5,q.y+b*3,4,1.3,'#eef4e888');
      }
    }else if(t!==5&&t!==6){
      for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const n=tileAt(x+a,y+b);if((n!==2&&n!==7)||t===n)continue;
        for(let i=0;i<8;i++){const u=hash(x,y,i+230),reach=hash(x,y,i+240)*.34,q=iso(x+(a?(a>0?1-reach:reach):u),y+(b?(b>0?1-reach:reach):u));
          k.strokeStyle=i%3?'#6b7038':'#a8a35a';k.lineWidth=1.1;k.lineCap='round';k.beginPath();
          for(const d of[-2.5,0,2.5]){k.moveTo(q.x,q.y);k.lineTo(q.x+d*1.3,q.y-3-hash(x,y,i)*4)}k.stroke()}
      }
    }
  }
};
let soilFill=null;
const _bakeReal=bakeGround;bakeGround=function(tx,ty){
  const c=_bakeReal(tx,ty),k=c.getContext('2d'),x0=tx*gSize,y0=ty*gSize;
  k.save();k.setTransform(gScale,0,0,gScale,-x0*gScale,-y0*gScale);
  k.fillStyle=soilFill||(soilFill=k.createPattern(SOIL,'repeat'));k.fillRect(x0,y0,gSize,gSize);k.restore();
  return c;
};

/* ----- plants and rocks ----- */
const _plantReal=paintPlant;paintPlant=function(k,v){
  const r=i=>hash(v,i,7);
  const facet=(pts,c)=>shape(pts,c,null);
  if(k==='rock'){
    const tone=['#8d7260','#857468','#957058'][v];
    shape([-23,1,-20,-12,-12,-23,0,-29,13,-22,23,-8,19,3,5,8,-12,6],tone,'#3c2a20',1.1);
    facet([-20,-12,-12,-23,0,-29,-3,-18,-13,-11],shade(tone,.34));facet([0,-29,13,-22,7,-15,-3,-18],shade(tone,.2));
    facet([-23,1,-20,-12,-13,-11,-11,2],shade(tone,.06));facet([-13,-11,-3,-18,7,-15,5,0,-11,2],shade(tone,-.04));
    facet([7,-15,13,-22,23,-8,19,3,5,0],shade(tone,-.26));facet([-11,2,5,0,19,3,5,8,-12,6],shade(tone,-.36));
    for(const[a,b,c,d]of[[-13,-11,-3,-18],[-3,-18,7,-15],[7,-15,5,0],[-13,-11,-11,2]])line(a,b,c,d,'#2a180e55',.8);
    for(let i=0;i<60;i++){const x=r(i)*40-20,y=-r(i+60)*24+3;if(Math.abs(x)/22+Math.abs(y+10)/19<1)ell(x,y,.5+r(i+120)*.7,.5,i%2?'#f0d8bc66':'#2a180e66')}
    for(let i=0;i<9;i++)ell(-13+r(i+200)*13,-22+r(i+210)*6,1.6,1,'#8c9250aa');
    for(const[x,y,s]of[[19,4,4],[-21,5,3],[25,1,2.2]]){blob(x,y,s,s*.7,shade(tone,-.1),'#3c2a20');ell(x-s*.25,y-s*.25,s*.5,s*.3,shade(tone,.3))}
  }else if(k==='pine'){
    limb(0,0,0,-26,'#59361f',7);line(-1.5,-2,-1.5,-22,'#8a5a34',1.6);line(1.8,-2,1.8,-22,'#3a2212',1.4);
    for(let t=0;t<7;t++){
      const y=-9-t*10.5,w=27-t*3.2,sh=['#1d3524','#24402a','#2b4a31','#335538','#3c603f','#466b46','#507750'][t];
      shape([-w,y+2,-w*.45,y-7,0,y-20,w*.45,y-7,w,y+2,w*.45,y,0,y+6,-w*.45,y],sh,null);
      /* needles: many short strokes, pale on the lit side, dark on the other */
      for(let i=0;i<34;i++){const u=r(t*40+i)*2-1,x=u*w,yy=y+2-(1-Math.abs(u))*16*r(t*40+i+500)+Math.abs(u)*2,len=3+r(i+t)*3.5;
        line(x,yy,x+(u<0?-len:len)*.8,yy+len*.55,u<-.1?(i%3?'#6f9c5e':'#93b572'):u>.25?'#132418':'#4c7a4a',1)}
    }
    line(0,-80,0,-90,'#507750',1.6);
  }else if(k==='cactus'){
    _plantReal(k,v);
    const h=40+r(5)*16;
    for(const[x,c,w]of[[-5,'#a8c98255',2],[-2,'#2f4a2a66',.8],[1.5,'#a8c98244',1],[4.5,'#1f361e88',2.4]])line(x,-4,x,-h+1,c,w);
    for(let y=-6;y>-h;y-=4)for(const x of[-4,0,4]){const o=r(y*7+x)*2;line(x,y+o,x-1.6,y+o-1.4,'#f4e8c0aa',.6);line(x,y+o,x+1.6,y+o-1.4,'#f4e8c0aa',.6)}
  }else if(k==='bush'){
    ell(0,-2,19,6,'#2a180e33');
    for(let i=0;i<11;i++)line(0,0,(r(i)-.5)*36,-6-r(i+5)*19,'#5c4a26',1.2);
    /* leaves from the back and bottom to the front and top, getting lighter */
    for(let i=0;i<190;i++){const a=r(i)*6.283,d=Math.sqrt(r(i+200)),x=Math.cos(a)*d*18,y=-12+Math.sin(a)*d*11,
      lit=clamp((-(y+12)/11-x/30)*.5+.5+(i/190-.5)*.5,0,.99),col=['#444a26','#5b602f','#75773c','#91904c','#b1ab62'][lit*5|0];
      g.save();g.translate(x,y);g.rotate(a);ell(0,0,2.6,1.3,col);g.restore()}
    if(v===2)for(let i=0;i<9;i++){const x=r(i+60)*26-13,y=-r(i+70)*15-6;ell(x,y,1.7,1.7,'#a8341f');ell(x-.5,y-.5,.6,.6,'#ffb090')}
  }else _plantReal(k,v);
};
/* boulders: broken stone with a lit side and a shaded side */
const _propReal=paintWildProp;paintWildProp=function(k,v){
  if(k!=='boulders')return _propReal(k,v);
  const tone=v===2?'#80807a':'#8f7260';
  for(const[x,y,rx,ry,n]of[[1,-14,11,9,1],[-11,-6,13,10,2],[10,-4,12,8,3],[19,2,5,4,4],[-21,3,4,3,5]]){
    const P_=[];for(let i=0;i<7;i++){const a=i/7*6.283+hash(n,i,360)*.4,d=.82+hash(i,n+v,361)*.35;P_.push([x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d])}
    ell(x+3,y+ry*.8,rx*1.05,ry*.35,'#2a180e44');
    shape(P_.flat(),tone,'#3c2a20',1);
    const mid=[x-rx*.15,y-ry*.2];
    for(let i=0;i<7;i++){const p=P_[i],q=P_[(i+1)%7],a=(i+.5)/7*6.283,lit=-Math.cos(a)*.5-Math.sin(a)*.8;shape([...mid,...p,...q],shade(tone,lit>0?lit*.34:lit*.4),null)}
    for(let i=0;i<14;i++)ell(x+(hash(n,i,362)-.5)*rx*1.4,y+(hash(i,n,363)-.5)*ry*1.3,.6,.5,i%2?'#f0d8bc55':'#2a180e66');
  }
  for(let i=0;i<9;i++){const x=-22+hash(i,v,343)*44;line(x,5,x+hash(i,v,344)*5-2.5,-2-hash(i,v,345)*6,i%2?'#6a6a30':'#9a9050',1)}
};
sprites.clear();houses.clear();dropTiles();
