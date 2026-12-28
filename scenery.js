'use strict';
/* Sundown Territory: extra ground detail. It is all painted into the cached ground tiles,
   so it costs nothing while the game is running. */
function vnoise(x,y,k){const i=Math.floor(x),j=Math.floor(y),s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),p=hash(i,j,k)+(hash(i+1,j,k)-hash(i,j,k))*u,q=hash(i,j+1,k)+(hash(i+1,j+1,k)-hash(i,j+1,k))*u;return p+(q-p)*v}
/* the earth changes colour from place to place: pale dust, red clay, dark soil, dry straw */
const EARTH=[['255,226,170',.2],['150,62,30',.17],['70,40,26',.18],['196,160,72',.16]];
function earth(x0,y0,x1,y1){
  const W_=300,H_=180,R_=230;
  for(let j=Math.floor((y0-R_*.6)/H_)-1;j<=(y1+R_*.6)/H_;j++)for(let i=Math.floor((x0-R_)/W_)-1;i<=(x1+R_)/W_;i++)for(let n=0;n<2;n++){
    const u=(i+hash(i,j,120+n))*W_,v=(j+hash(i,j,122+n))*H_,tx=Math.floor(v/TH+u/TW),ty=Math.floor(v/TH-u/TW);
    const t=tx<0||ty<0||tx>=N||ty>=N?4:tile[ty*N+tx];if(t===4||t===6)continue;
    const[c,a]=EARTH[hash(i,j,124+n)*4|0],r=90+hash(i,j,126+n)*140;
    g.save();g.translate(u,v);g.rotate((hash(i,j,128+n)-.5)*.9);g.scale(1,.42);
    const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(.55,`rgba(${c},${a*.55})`);q.addColorStop(1,`rgba(${c},0)`);
    g.fillStyle=q;g.fillRect(-r,-r,r*2,r*2);g.restore();
  }
}
function dress(x0,y0,x1,y1){
  const seen=(p,m=90)=>p.x>x0-m&&p.x<x1+m&&p.y>y0-m&&p.y<y1+m;
  const at=(x,y)=>x<0||y<0||x>=N||y>=N?4:tile[y*N+x];
  const path=(pts,col)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.fillStyle=col;g.fill()};
  g.lineCap='round';
  earth(x0,y0,x1,y1);
  /* broad patches of sun and shade, then clumps of grass, stones and flowers */
  const disc=(x,y,r,c)=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.save();g.translate(x,y);g.scale(1,.5);g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore()};
  for(let j=Math.floor(y0/120)-1;j<=y1/120+1;j++)for(let i=Math.floor(x0/170)-1;i<=x1/170+1;i++){
    const h=hash(i,j,91);disc(i*170+hash(i,j,92)*170,j*120+hash(i,j,93)*120,70+hash(i,j,94)*80,h<.5?'#ffd9901c':'#3a14281c');
  }
  for(let j=Math.floor(y0/44)-1;j<=y1/44+1;j++)for(let i=Math.floor(x0/62)-1;i<=x1/62+1;i++){
    const u=i*62+hash(i,j,96)*62,v=j*44+hash(i,j,97)*44,
      /* plants grow in patches, with bare earth between them */
      rich=vnoise(u/230,v/130,111),h0=hash(i,j,95),h=h0<(rich>.56?.34:.025)?.1:h0>.975?.28:h0>.96&&rich>.5?.36:1;if(h>.5)continue;
    const tx=Math.floor(v/TH+u/TW),ty=Math.floor(v/TH-u/TW),kind=at(tx,ty);
    if(kind===4||kind===3||(tx>=0&&ty>=0&&tx<N&&ty<N&&solid[ty*N+tx]===2))continue;
    if(h<.24){const dry=kind!==2&&kind!==7;ell(u+2,v+1,11,3.6,'#2410042e');
      for(const[col,d,lift]of[[dry?'#8a6c34':'#4e6030',1,0],[dry?'#c29c50':'#7e9440',.68,1]])for(let k=-3;k<=3;k++){const X=u+k*2.2*d,tall=(9+hash(i+k,j,98+lift)*8-Math.abs(k)*1.4)*d,bend=k*2.4*d;
        g.beginPath();g.moveTo(X-1.7,v);g.quadraticCurveTo(X+bend*.2-1,v-tall*.7,X+bend,v-tall);g.quadraticCurveTo(X+bend*.3+1.4,v-tall*.6,X+1.7,v);g.closePath();g.fillStyle=col;g.fill()}}
    else if(h<.33){ell(u+1,v+2,6,3,'#24100440');ell(u,v,5,3.4,'#8d7258');ell(u-1,v-1,3,1.8,'#c9ab86');ell(u+7,v+2,2.6,1.8,'#a2846a')}
    else if(h<.4)for(let k=0;k<5;k++){const a=u+hash(i,k,99)*18-9,b=v+hash(j,k,100)*10-5;line(a,b,a,b-4,'#6d7a34',1);ell(a,b-4,1.8,1.6,['#f4e6b0','#e0723a','#d8d0ee'][(i+j&3)%3])}
  }
  /* shorelines: wet sand, a line of foam, reeds and pebbles */
  const cx=(x0+x1)/2,cy=(y0+y1)/2,mx=cy/TH+cx/TW,my=cy/TH-cx/TW,reach=(x1-x0)/TW+(y1-y0)/TH+2;
  for(let y=Math.max(0,Math.floor(my-reach));y<Math.min(N,my+reach);y++)for(let x=Math.max(0,Math.floor(mx-reach));x<Math.min(N,mx+reach);x++){
    if(tile[y*N+x]!==4||!seen(iso(x+.5,y+.5),50))continue;
    for(const[dx,dy,ax,ay,bx,by]of[[-1,0,0,0,0,1],[1,0,1,0,1,1],[0,-1,0,0,1,0],[0,1,0,1,1,1]]){
      if(at(x+dx,y+dy)===4)continue;
      const a=iso(x+ax,y+ay),b=iso(x+bx,y+by);
      line(a.x+dx*3,a.y+dy*2,b.x+dx*3,b.y+dy*2,'#4a321c55',6);
      line(a.x-dx*3,a.y-dy*3,b.x-dx*3,b.y-dy*3,'#e8f6ee88',1.6);
      const h=hash(x*3+dx,y*3+dy,81),u=a.x+(b.x-a.x)*h,v=a.y+(b.y-a.y)*h;
      if(h>.55){for(let i=-2;i<=2;i++)line(u+i*2,v,u+i*3.4,v-9-hash(x,y,82+i)*8,i%2?'#6d8a3c':'#8aa04a',1.4)}
      else{ell(u,v+1,4,2.4,'#7d6a56');ell(u-1,v,2,1.2,'#b8a48c')}
    }
  }
  /* buildings sit on the ground: a soft dark foot and a trodden patch at the door */
  for(const b of buildings){
    if(!seen(iso(b.x+b.w/2,b.y+b.h/2),260))continue;
    for(const[m,col]of[[.55,'#1e0e0414'],[.3,'#1e0e041c'],[.12,'#1e0e0426']])path([iso(b.x-m,b.y-m),iso(b.x+b.w+m,b.y-m),iso(b.x+b.w+m,b.y+b.h+m),iso(b.x-m,b.y+b.h+m)],col);
    const d=iso(b.x+b.w/2,b.y+b.h+.8);
    ell(d.x,d.y,34,14,'#5a381c1e');ell(d.x,d.y,20,9,'#5a381c22');
    for(let i=0;i<14;i++){const u=d.x+hash(i,b.x,83)*76-38,v=d.y+hash(i,b.y,84)*30-13;ell(u,v,2.4,1.5,i%3?'#3a241466':'#f0d8a855')}
  }
}
const _bakeS=bakeGround;bakeGround=function(tx,ty){
  const c=_bakeS(tx,ty),main=g,x0=tx*gSize,y0=ty*gSize;
  g=c.getContext('2d');g.setTransform(gScale,0,0,gScale,-x0*gScale,-y0*gScale);
  try{dress(x0,y0,x0+gSize,y0+gSize)}finally{g=main}
  return c;
};
