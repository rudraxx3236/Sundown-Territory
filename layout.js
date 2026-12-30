'use strict';
/* Sundown Territory: the open country. Trees gather into woods with clearings between,
   road shoulders stay clear and desert plants keep to the desert. */
{
  const noise=(x,y)=>{const i=Math.floor(x/9),j=Math.floor(y/9),u=x/9-i,v=y/9-j,a=u*u*(3-2*u),b=v*v*(3-2*v),h=(p,q)=>hash(p+5,q+9,911);
    return (h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b};
  const T=(x,y)=>tile[clamp(y|0,0,N-1)*N+clamp(x|0,0,N-1)];
  const byRoad=(x,y,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const t=T(x+i,y+j);if(t===3||t===5)return true}return false};
  const spots=[...KEEP.map(([o])=>o),...PEOPLE.map(p=>p.spot).filter(Boolean),...SITES,...SCENE,...EXTRAS,...DETAILS,...DECOR,...CAMPS,...CACHES.map(c=>({x:c[0],y:c[1]})),
    ...Q.flatMap(q=>[q.at,...(q.items||[])].filter(Boolean).map(a=>({x:a[0],y:a[1]})))];
  const crowded=(x,y)=>spots.some(o=>Math.abs(o.x-x)<2.5&&Math.abs(o.y-y)<2.5)||buildings.some(b=>x>b.x-3&&x<b.x+b.w+3&&y>b.y-3&&y<b.y+b.h+3);
  const camp=new Set(['fire','tent','crate']);
  for(let n=0;n<N*N;n++){
    const p=props[n];if(!p||camp.has(p.k))continue;
    if(byRoad(p.x,p.y,1)||(p.k==='pine'&&noise(p.x,p.y)<.46)){props[n]=undefined;solid[n]=0}
  }
  for(let y=3;y<N-3;y++)for(let x=3;x<N-3;x++){
    const n=y*N+x,t=tile[n];
    if((t!==2&&t!==6)||solid[n]||props[n]||Math.abs(y-RAIL)<3||noise(x,y)<.64||hash(x,y,913)>.2)continue;
    if(byRoad(x,y,2)||TOWNSPOTS.some(o=>Math.hypot(o.x-x,o.y-y)<22)||Math.hypot(x-51,y-23)<9||crowded(x+.5,y+.5))continue;
    props[n]={k:'pine',x:x+.5,y:y+.5,s:.8+hash(x,y,917)*.5};solid[n]=1;
  }
  const dry=new Set(['yucca','barrelcactus']),bare=new Set(['deadtree','bones']);
  for(let i=EXTRAS.length-1;i>=0;i--){const e=EXTRAS[i],t=T(e.x,e.y);if((dry.has(e.k)&&(t===2||t===6||t===7))||(bare.has(e.k)&&t===6))EXTRAS.splice(i,1)}
  /* nothing stands inside a building */
  for(const list of[SCENE,EXTRAS])for(let i=list.length-1;i>=0;i--){const o=list[i];if(solid[(o.y|0)*N+(o.x|0)]===2)list.splice(i,1)}
  chunks.clear();
}
