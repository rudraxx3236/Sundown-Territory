'use strict';
/* Sundown Territory: extra ground detail. It is all painted into the cached ground tiles,
   so it costs nothing while the game is running. */
function dress(x0,y0,x1,y1){
  const seen=(p,m=90)=>p.x>x0-m&&p.x<x1+m&&p.y>y0-m&&p.y<y1+m;
  const at=(x,y)=>x<0||y<0||x>=N||y>=N?4:tile[y*N+x];
  const path=(pts,col)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.fillStyle=col;g.fill()};
  g.lineCap='round';
  /* broad patches of sun and shade, then clumps of grass, stones and flowers */
  const disc=(x,y,r,c)=>{const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.save();g.translate(x,y);g.scale(1,.5);g.fillStyle=q;g.beginPath();g.arc(0,0,r,0,7);g.fill();g.restore()};
  for(let j=Math.floor(y0/120)-1;j<=y1/120+1;j++)for(let i=Math.floor(x0/170)-1;i<=x1/170+1;i++){
    const h=hash(i,j,91);disc(i*170+hash(i,j,92)*170,j*120+hash(i,j,93)*120,70+hash(i,j,94)*80,h<.5?'#ffd99030':'#3a142830');
  }
  for(let j=Math.floor(y0/44)-1;j<=y1/44+1;j++)for(let i=Math.floor(x0/62)-1;i<=x1/62+1;i++){
    const h=hash(i,j,95);if(h>.5)continue;
    const u=i*62+hash(i,j,96)*62,v=j*44+hash(i,j,97)*44,tx=Math.floor(v/TH+u/TW),ty=Math.floor(v/TH-u/TW),kind=at(tx,ty);
    if(kind===4||kind===3||(tx>=0&&ty>=0&&tx<N&&ty<N&&solid[ty*N+tx]===2))continue;
    if(h<.3){ell(u,v+1,9,3,'#24100422');for(let k=-3;k<=3;k++)line(u+k*1.6,v,u+k*3,v-6-hash(i+k,j,98)*7,k%2?'#8c8a40':'#b7a24e',1.3)}
    else if(h<.42){ell(u+1,v+2,6,3,'#24100440');ell(u,v,5,3.4,'#8d7258');ell(u-1,v-1,3,1.8,'#c9ab86');ell(u+7,v+2,2.6,1.8,'#a2846a')}
    else for(let k=0;k<5;k++){const a=u+hash(i,k,99)*18-9,b=v+hash(j,k,100)*10-5;line(a,b,a,b-4,'#6d7a34',1);ell(a,b-4,1.8,1.6,['#f4e6b0','#e0723a','#d8d0ee'][(i+j&3)%3])}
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
