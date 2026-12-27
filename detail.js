'use strict';
/* Sundown Territory: finer buildings, water towers and ground clutter.
   All of it is painted once and cached, so it adds almost nothing per frame. */

/* ===== buildings: shingled gables, false fronts, porches and framed windows ===== */
const _paintOld=paintBuilding;paintBuilding=function(b){
  if(b.sign==='CHAPEL')return _paintOld(b);
  const{x,y,w,h,z}=b,night=time>18.3||time<6.5,seed=x*7+y*13;
  const H=(i,j=0)=>hash(i,j,seed%97+101);
  const pt=(wx,wy,v=0)=>{const p=iso(wx,wy);return[p.x,p.y-v]};
  const F=(u,v)=>pt(x+w*u,y+h,v),S=(u,v)=>pt(x+w,y+h-h*u,v);        // front face, side face
  const quad=(f,u0,v0,u1,v1,c,edge=null,lw=1)=>shape([...f(u0,v0),...f(u1,v0),...f(u1,v1),...f(u0,v1)],c,edge,lw);
  const seg=(f,u0,v0,u1,v1,c,lw=1)=>line(...f(u0,v0),...f(u1,v1),c,lw);
  const wall=b.wall,side=shade(wall,-.3),trim=shade(wall,.42),dark=shade(wall,-.55);
  const ph=Math.min(38,z-5),rh=15+w*4,glass=night?'#ffd078':'#2e3a46';

  shape([...pt(x-.15,y+h+.15),...pt(x+w+.2,y+h+.15),...pt(x+w+.2,y-.1),...pt(x+w,y)],'#1c0c0440',null);

  /* front: horizontal clapboards */
  quad(F,0,0,1,z,wall,INK,1.2);
  for(let v=7,r=0;v<z-1;v+=4.6,r++){
    const top=Math.min(z,v+4.6);quad(F,0,v,1,top,shade(wall,(H(r,1)-.5)*.16));
    seg(F,0,v,1,v,shade(wall,-.34),.9);seg(F,0,v+1,1,v+1,shade(wall,.16),.5);
    for(let j=0;j<2;j++){const u=H(r,j+2)*.94+.03;seg(F,u,v,u,top,shade(wall,-.4),.8)}
    for(let j=0;j<3;j++){const u=H(r,j+9);seg(F,u,v+2.3,Math.min(1,u+.03+H(r,j+12)*.07),v+2.6,'#2a160c33',.6)}
  }
  /* side: board and batten */
  quad(S,0,0,1,z,side,INK,1.2);
  for(let i=0;i<22;i++){const u=i/22;quad(S,u,7,u+1/22,z,shade(side,(H(i,3)-.5)*.16));seg(S,u,7,u,z,shade(side,-.34),1.3);seg(S,u+.008,7,u+.008,z,shade(side,.2),.5);
    for(let j=0;j<2;j++){const q=S(u+.022,9+H(i,j+20)*(z-13));ell(q[0],q[1],.8,.8,'#1c0c04aa')}}
  /* weathering and stone footing */
  for(const f of[F,S]){
    for(let i=0;i<34;i++){const q=f(H(i,30),7+H(i,31)**2*13);ell(q[0],q[1],1+H(i,32)*3,.8+H(i,33)*1.8,'#7a4a2a44')}
    for(let i=0;i<9;i++){const u=H(i,34)*.96+.02;seg(f,u,z-4,u,z-9-H(i,35)*20,'#1c0c0428',2)}
    quad(f,0,0,1,7,'#7d6a5a',INK,1);
    for(let r=0;r<2;r++)for(let u=r*.04;u<.97;u+=.09)quad(f,u+.006,.7+r*3.3,Math.min(1,u+.082),3.2+r*3.3,['#9a887a','#6e5e52','#8a7468','#a89484'][H(u*50|0,r+40)*4|0]);
  }
  /* warm light high on the walls, cool shade down near the dirt */
  for(const[f,warm]of[[F,'#ffdc9a3a'],[S,'#ffdc9a18']]){const a=f(.5,z),c=f(.5,0),q=g.createLinearGradient(a[0],a[1],c[0],c[1]);q.addColorStop(0,warm);q.addColorStop(.5,'#ffdc9a00');q.addColorStop(1,'#24083070');quad(f,0,0,1,z,q)}
  quad(F,0,7,.028,z,trim,INK,.7);quad(F,.972,7,1,z,trim,INK,.7);quad(S,0,7,.022,z,shade(side,.3),INK,.7);quad(S,.978,7,1,z,shade(side,.3),INK,.7);

  const win=(f,u,v,uw,vh,shutters)=>{
    quad(f,u-.03,v-7.6,u+uw+.03,v-4.2,'#1c0c043a');                    // shadow under the sill
    quad(f,u-.022,v-2,u+uw+.022,v+vh+2,trim,INK,.9);quad(f,u,v,u+uw,v+vh,glass,INK,.7);
    if(!night){quad(f,u+uw*.08,v+vh*.55,u+uw*.4,v+vh-1,'#9ab4c444');seg(f,u+uw*.2,v+2,u+uw*.85,v+vh-2,'#cfe0ea44',1.4)}
    quad(f,u,v+vh*.6,u+uw*.28,v+vh,'#b8503c99');quad(f,u+uw*.72,v+vh*.6,u+uw,v+vh,'#b8503c99');
    seg(f,u+uw/2,v,u+uw/2,v+vh,trim,1.3);seg(f,u,v+vh*.5,u+uw,v+vh*.5,trim,1.3);
    quad(f,u-.038,v-4.5,u+uw+.038,v-2,shade(trim,-.25),INK,.6);quad(f,u-.03,v+vh+2,u+uw+.03,v+vh+4.5,shade(trim,.15),INK,.6);
    /* recessed frame, sill edge, lintel keystone and nail heads */
    seg(f,u+.004,v+vh-.8,u+uw-.004,v+vh-.8,'#1c0c0499',1.6);seg(f,u+.006,v+1,u+.006,v+vh-1,'#1c0c0466',1.3);seg(f,u-.038,v-2.4,u+uw+.038,v-2.4,shade(trim,.4),.8);
    quad(f,u+uw/2-.012,v+vh+1.6,u+uw/2+.012,v+vh+6,shade(trim,.3),INK,.5);
    for(const du of[-.011,uw+.011])for(const dv of[1.5,vh-1.5]){const q=f(u+du,v+dv);ell(q[0],q[1],.7,.7,'#2a160c')}
    if(shutters)for(const[a,c]of[[u-.068,u-.026],[u+uw+.026,u+uw+.068]]){quad(f,a,v-1,c,v+vh+1,shade(b.roof,.2),INK,.7);for(let k=v+2;k<v+vh;k+=3.2){seg(f,a,k,c,k,shade(b.roof,-.25),.7);seg(f,a+.004,k+.9,c-.004,k+.9,shade(b.roof,.45),.5)}
      for(const k of[v+1.5,v+vh-2]){seg(f,a,k,c,k,'#2a1c14',1.1);const q=f(a+.006,k);ell(q[0],q[1],.8,.8,'#b0a080')}}
  };
  const low=Math.min(17,ph-20);
  win(F,.11,9,.17,low,true);win(F,.72,9,.17,low,true);
  if(z>=55){for(const u of[.14,.43,.72])win(F,u,ph+7,.14,Math.min(13,z-ph-12),false);win(S,.18,z-20,.16,12,false);win(S,.62,z-20,.16,12,false)}
  win(S,.18,13,.17,15,true);win(S,.62,13,.17,15,true);
  /* door */
  const dh=Math.min(31,ph-5);
  quad(F,.39,0,.61,dh+3,trim,INK,.9);quad(F,.41,0,.59,dh,'#24140a');
  if(b.sign==='SALOON'){for(const[a,c]of[[.414,.496],[.504,.586]]){quad(F,a,8,c,dh*.72,'#a06a36',INK,.8);for(let k=11;k<dh*.72-2;k+=3)seg(F,a+.008,k,c-.008,k,'#3a2210',.8)}}
  else{quad(F,.415,0,.585,dh-1,shade(b.roof,.3),INK,.8);for(let u=.445;u<.58;u+=.03)seg(F,u,1,u,dh-2,shade(b.roof,-.1),.8);
    quad(F,.45,dh*.55,.55,dh-4,glass,INK,.7);seg(F,.5,dh*.55,.5,dh-4,trim,.9);const k=F(.56,dh*.42);ell(k[0],k[1],1.7,1.7,'#e8b848')}
  if(b.sign!=='SALOON'){for(const[v0,v1]of[[3,dh*.42],[dh*.46,dh*.5]]){quad(F,.432,v0,.568,v1,shade(b.roof,.18),INK,.6);seg(F,.436,v1-.8,.564,v1-.8,shade(b.roof,.55),.7);seg(F,.436,v0+.8,.564,v0+.8,'#1c0c0488',.9)}}
  for(const v of[5,dh-7])seg(F,.415,v,.445,v,'#2a1c14',1.5);
  quad(F,.38,dh+3,.62,dh+6,shade(trim,.15),INK,.7);seg(F,.39,dh+1.6,.61,dh+1.6,'#1c0c0455',1);
  {const q=[...pt(x+w*.39,y+h+.22),...pt(x+w*.61,y+h+.22),...pt(x+w*.61,y+h),...pt(x+w*.39,y+h)];shape(q,'#6a5a4a',INK,.8);line(...pt(x+w*.39,y+h+.11),...pt(x+w*.61,y+h+.11),'#2a1c1488',.8)}

  /* roof: two shingled slopes, ridge running front to back */
  const cx=x+w/2;
  const slope=(ex,tint)=>{
    const P0=(t,s)=>pt(ex+(cx-ex)*t,y-.12+(h+.24)*s,z+rh*t);
    shape([...P0(0,0),...P0(0,1),...P0(1,1),...P0(1,0)],shade(b.roof,tint),INK,1.2);
    const rows=9,cols=Math.round(h*3.4);
    for(let r=0;r<rows;r++){const t0=r/rows,t1=(r+1)/rows;
      for(let c=-1;c<cols;c++){const s0=clamp((c+(r%2)*.5)/cols,0,1),s1=clamp((c+1+(r%2)*.5)/cols,0,1);if(s1<=s0)continue;
        const k=(H(r*31+c,50)-.5)*.3;shape([...P0(t0,s0),...P0(t0,s1),...P0(t1,s1),...P0(t1,s0)],shade(b.roof,clamp(tint+k,-.8,.8)),null);
        line(...P0(t0,s0),...P0(t1,s0),'#1c0c0466',.7)}
      line(...P0(t0,0),...P0(t0,1),'#1c0c0488',1.3);line(...P0(t0+.022,0),...P0(t0+.022,1),'#ffe8c022',.7)}
    for(let i=0;i<14;i++){const q=P0(H(i,51)*.9,H(i,52));ell(q[0],q[1],2+H(i,53)*3,1+H(i,54),i%4?'#1c0c0433':'#8a9a5a44')}
    line(...P0(0,0),...P0(0,1),shade(b.roof,-.45),3);
    {const a=P0(1,.5),c=P0(0,.5),q=g.createLinearGradient(a[0],a[1],c[0],c[1]);q.addColorStop(0,'#ffe2a838');q.addColorStop(.5,'#ffe2a800');q.addColorStop(1,'#1c042452');shape([...P0(0,0),...P0(0,1),...P0(1,1),...P0(1,0)],q,null)}
  };
  quad(S,0,z-6,1,z,'#1c0c0455');                                      // the eave shades the top of the wall
  slope(x-.18,.2);slope(x+w+.18,-.12);
  for(const ex of[x-.18,x+w+.18]){ /* fascia board and the ends of the shingles along each eave */
    line(...pt(ex,y-.12,z),...pt(ex,y+h+.12,z),shade(trim,-.2),2.4);line(...pt(ex,y-.12,z+1),...pt(ex,y+h+.12,z+1),shade(trim,.25),.7);
    for(let s=.04;s<1;s+=.09){const q=pt(ex,y-.12+(h+.24)*s,z-1.6);ell(q[0],q[1],1,1.2,shade(b.roof,-.35))}}
  for(let t=0;t<1.01;t+=.2){const q=pt(cx,y-.12+(h+.24)*t,z+rh+1.2);ell(q[0],q[1],1.5,1.1,shade(b.roof,.55))}
  line(...pt(cx,y-.12,z+rh),...pt(cx,y+h+.12,z+rh),shade(b.roof,.4),3);line(...pt(cx,y-.12,z+rh-2),...pt(cx,y+h+.12,z+rh-2),'#1c0c0466',1);

  /* chimney, under the smoke */
  {const A=iso(x,y),B=iso(x+w,y),C=iso(x+w,y+h),Mx=(A.x+C.x)/2,My=(A.y+C.y)/2-z-24,hx=(B.x+Mx)/2,hy=(B.y-z+My)/2;
    shape([hx-7,hy,hx,hy+4,hx,hy-23,hx-7,hy-27],'#9a5a44');shape([hx,hy+4,hx+7,hy,hx+7,hy-27,hx,hy-23],'#70402e');
    for(let k=1;k<6;k++){line(hx-7,hy-k*4.5,hx,hy+4-k*4.5,'#3a1e14',.8);line(hx,hy+4-k*4.5,hx+7,hy-k*4.5,'#3a1e14',.8);const o=k%2*3;line(hx-5+o,hy+1-k*4.5,hx-5+o,hy+5.5-k*4.5,'#3a1e14',.7);line(hx+2+o,hy+3-k*4.5,hx+2+o,hy+7-k*4.5,'#3a1e14',.7)}
    shape([hx-9,hy-27,hx,hy-22,hx+9,hy-27,hx,hy-32],'#5a4038');line(hx-9,hy-27,hx,hy-22,'#a88a76',.9);line(hx-7,hy,hx-7,hy-25,'#e0a88444',1);ell(hx,hy-27,3.4,1.8,'#1c0e08')}

  if(b.sign&&b.sign!=='BARN'){
    /* stepped false front with cornice and painted signboard */
    const lo=z+rh*.55,hi=z+rh+11,outline=[[-.03,z-3],[1.03,z-3],[1.03,lo],[.8,lo],[.72,hi],[.28,hi],[.2,lo],[-.03,lo]];
    shape(outline.flatMap(([u,v])=>F(u,v)),shade(wall,.08),INK,1.4);
    for(let v=z+1,r=0;v<hi-2;v+=4.6,r++){const a=v<lo?-.02:.2+(v-lo)/(hi-lo)*.08,c=1-a;seg(F,a,v,c,v,shade(wall,-.3),.9);seg(F,a,v+1,c,v+1,shade(wall,.24),.5);const u=a+H(r,60)*(c-a);seg(F,u,v,u,v+4.6,shade(wall,-.36),.8)}
    for(const[a,c,v]of[[-.05,.21,lo],[.79,1.05,lo],[.26,.74,hi],[-.05,1.05,z-3]]){quad(F,a,v,c,v+3.6,trim,INK,.8);for(let u=a+.04;u<c-.02;u+=.09)quad(F,u,v-2.6,u+.022,v,shade(trim,-.2))}
    g.save();const p0=F(.5,z+8);g.translate(p0[0],p0[1]);g.transform(1,.5,0,1,0,0);
    g.font="15px Rye,serif";g.textAlign='center';const tw=Math.max(58,g.measureText(b.sign).width+18);
    shape([-tw/2-2,-14,tw/2+2,-14,tw/2+2,9,-tw/2-2,9],'#4a2814');shape([-tw/2,-12,tw/2,-12,tw/2,7,-tw/2,7],'#e6d2a0');
    for(let i=0;i<14;i++)ell(-tw/2+H(i,61)*tw,-11+H(i,62)*17,1.5,.8,'#8a6a4044');
    g.strokeStyle='#8a5a2a';g.lineWidth=.8;g.strokeRect(-tw/2+2,-10,tw-4,15);
    for(const s of[-1,1])for(const t of[-1,1]){ell(s*(tw/2+.2),-2.5+t*9.5,1,1,'#d8b060')}
    g.fillStyle='#2a1208';g.fillText(b.sign,1,3);g.fillStyle='#7a2a16';g.fillText(b.sign,0,2);
    for(const s of[-1,1])ell(s*(tw/2-3),-2.5,1.3,1.3,'#4a2814');g.restore();
  }else{
    shape([...F(0,z),...F(1,z),...F(.5,z+rh)],shade(wall,.05),INK,1.2);
    for(let v=z+4;v<z+rh-3;v+=4.6){const k=(v-z)/rh/2;seg(F,k,v,1-k,v,shade(wall,-.32),.9)}
    seg(F,0,z,.5,z+rh,trim,3);seg(F,.5,z+rh,1,z,trim,3);
    if(b.sign==='BARN'){quad(F,.4,z-2,.6,z+rh*.5,'#24140a',trim,1.5);for(let u=.43;u<.58;u+=.04)seg(F,u,z-2,u+.02,z+5,'#d8b050',1.2)}else win(F,.45,z+2,.1,8,false);
  }

  /* porch: shade, plank roof, posts and rail */
  const out=(u,v)=>pt(x+w*u,y+h+.95,v),roofC=shade(b.roof,.1);
  quad(F,0,ph-11,1,ph,'#1c0c043a');
  const deck=(u,t)=>{const a=F(u,ph),c=out(u,ph-8);return[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]};
  shape([...deck(-.03,0),...deck(1.03,0),...deck(1.03,1),...deck(-.03,1)],roofC,INK,1.2);
  const n=Math.round(w*6);
  for(let i=0;i<n;i++){const u0=-.03+1.06*i/n,u1=-.03+1.06*(i+1)/n;shape([...deck(u0,0),...deck(u1,0),...deck(u1,1),...deck(u0,1)],shade(roofC,(H(i,70)-.5)*.34),null);line(...deck(u0,0),...deck(u0,1),'#1c0c0477',.9)}
  line(...deck(-.03,.5),...deck(1.03,.5),'#1c0c0433',1);
  shape([...out(-.03,ph-8),...out(1.03,ph-8),...out(1.03,ph-12),...out(-.03,ph-12)],shade(b.roof,-.3),INK,.9);
  const post=shade(wall,.34);
  for(const u of[0,.34,.66,1]){
    limb(...out(u,0),...out(u,ph-11),post,3.4);line(...out(u,1),...out(u,ph-12),'#1c0c0466',.8);
    for(const v of[1.4,ph-15]){const q=out(u,v);shape([q[0]-3,q[1]-1.6,q[0]+3,q[1]-1.6,q[0]+3,q[1]+1.6,q[0]-3,q[1]+1.6],shade(post,-.12),INK,.6)}
    {const q=out(u,3),r=out(u,ph-18);line(q[0]-1,q[1],r[0]-1,r[1],shade(post,.35),.7)}
    for(const d of[-1,1])if(u+d*.08>=0&&u+d*.08<=1)line(...out(u,ph-19),...out(u+d*.08,ph-12),post,2);
    quad((a,v)=>out(a,v),u-.02,ph-14,u+.02,ph-12,shade(post,.2),INK,.6);
  }
  for(const[a,c]of[[0,.34],[.66,1]]){limb(...out(a,12),...out(c,12),post,2.2);for(let u=a+.045;u<c-.02;u+=.05)line(...out(u,1),...out(u,12),shade(wall,.2),1.3)}
  for(const u of[.34,.66]){const l=out(u,ph-17);if(night)ell(l[0],l[1],10,10,'#ffc05a38');shape([l[0]-2.5,l[1]-3,l[0]+2.5,l[1]-3,l[0]+2,l[1]+4,l[0]-2,l[1]+4],night?'#ffd87a':'#c8a858')}
  /* odds and ends against the side wall */
  {const q=pt(x+w+.28,y+h-.45),k=seed%3;
    if(k===0){shape([q[0]-7,q[1]-18,q[0]+7,q[1]-18,q[0]+8,q[1]-9,q[0]+7,q[1],q[0]-7,q[1],q[0]-8,q[1]-9],'#8a5a30');for(const v of[5,13])line(q[0]-8,q[1]-v,q[0]+8,q[1]-v,'#2a1c14',1.6);ell(q[0],q[1]-18,7,2.6,'#3a5a68')}
    else if(k===1){for(const[dx,dy]of[[-5,0],[7,4],[0,-11]]){const X=q[0]+dx,Y=q[1]+dy;shape([X-7,Y-11,X+7,Y-11,X+7,Y,X-7,Y],'#b08048');line(X-7,Y-11,X+7,Y,'#5a3a1e',1.4)}}
    else if(seed%9===2){g.strokeStyle=INK;g.lineWidth=3.5;g.beginPath();g.ellipse(q[0],q[1]-12,9,12,0,0,7);g.stroke();g.strokeStyle='#8a5a30';g.lineWidth=2;g.stroke();for(let i=0;i<4;i++){const a=i*.79;line(q[0]-Math.cos(a)*9,q[1]-12-Math.sin(a)*12,q[0]+Math.cos(a)*9,q[1]-12+Math.sin(a)*12,'#8a5a30',1.2)}}
    const p=S(.45,z>=55?21:ph-2);if(seed%2){shape([p[0]-4,p[1]-6,p[0]+4,p[1]-10,p[0]+4,p[1]+1,p[0]-4,p[1]+5],'#e6d2a0');line(p[0]-2,p[1]-4,p[0]+2,p[1]-6,'#7a1c10',1.4);line(p[0]-2,p[1]-1,p[0]+2,p[1]-3,'#3a2418',.8);line(p[0]-2,p[1]+1,p[0]+2,p[1]-1,'#3a2418',.8)}}
};
/* keep cached buildings crisp even when the game lowers its resolution */
const _houseD=drawBuilding;drawBuilding=function(b){const d=window.DPR;window.DPR=Math.max(d||1,1.25);_houseD(b);window.DPR=d};

/* ===== water towers ===== */
const TOWERS=[];
for(const t of TOWNSPOTS){
  search:for(const[dx,dy]of[[13,-12],[-16,-12],[14,10],[-17,10],[0,-16],[20,-3],[-22,-3],[9,-15],[-9,16]]){
    const tx=t.x+dx,ty=t.y+dy;if(tx<8||ty<8||tx>N-8||ty>N-8||Math.abs(ty-RAIL)<5)continue;
    for(let j=ty-1;j<=ty+1;j++)for(let i=tx-1;i<=tx+1;i++)if(solid[j*N+i]||[3,4,5,9].includes(tile[j*N+i]))continue search;
    if(PEOPLE.some(p=>Math.hypot(p.spot.x-tx,p.spot.y-ty)<2.5))continue;
    for(let j=ty-1;j<=ty;j++)for(let i=tx-1;i<=tx;i++){solid[j*N+i]=1;props[j*N+i]=undefined}
    TOWERS.push({x:tx,y:ty});break;
  }
}
function paintTower(){
  const leg=(a,b,c,d,col,lw)=>{line(a,b,c,d,INK,lw+1.4);line(a,b,c,d,col,lw)};
  leg(-6,-18,-4,-92,'#4a2e1a',4);leg(6,-18,4,-92,'#4a2e1a',4);
  leg(-27,-6,-17,-92,'#7a5232',5);leg(27,-6,17,-92,'#64401f',5);leg(0,6,0,-90,'#8a5e3a',5);
  for(const[a,b]of[[-16,-46],[-50,-80]]){line(-26,a,0,b+8,'#5a3a22',2);line(0,a+8,-20,b,'#5a3a22',2);line(0,a+8,20,b,'#4a2e1a',2);line(26,a,0,b+8,'#4a2e1a',2)}
  shape([-31,-90,0,-80,31,-90,31,-97,0,-87,-31,-97],'#6a4628');
  shape([-27,-138,-27,-96,-14,-90,0,-88,14,-90,27,-96,27,-138],'#8a5a34');
  for(let i=-24;i<=24;i+=5){const dy=(1-(i/27)**2)*8;line(i,-137+dy,i,-96+dy,i>8?'#4a2e1acc':'#3a2414aa',1);line(i+1.3,-137+dy,i+1.3,-96+dy,'#d8a86a44',.8)}
  shape([8,-133,27,-138,27,-96,14,-90,8,-89],'#1c0c0433',null);
  for(const v of[-129,-111,-99]){g.strokeStyle='#2a2420';g.lineWidth=2.4;g.beginPath();g.moveTo(-27,v);g.quadraticCurveTo(0,v+13,27,v);g.stroke()}
  shape([-32,-138,0,-164,32,-138,0,-129],'#5a4636');shape([0,-164,32,-138,0,-129],'#41322a',null);
  for(let i=-24;i<=24;i+=8)line(0,-164,i,-134+Math.abs(i)*.0,'#1c0c0455',1);
  leg(0,-164,0,-172,'#3a2a20',2);
  for(let k=-6;k>-90;k-=8)line(18,k-2,26,k,'#3a2414',1.5);
}
let towerArt=null;
ITEMS.push((items,depth,vis)=>{
  for(const t of TOWERS){const p=iso(t.x,t.y);if(Math.abs(p.x-cam.x)>W/Z/2+120||p.y<cam.y-H/Z/2-40||p.y-200>cam.y+H/Z/2)continue;
    items.push({k:t.x+t.y,f:()=>{
      if(!towerArt){const c=document.createElement('canvas');c.width=144;c.height=380;const main=g;g=c.getContext('2d');g.setTransform(2,0,0,2,72,360);try{paintTower()}finally{g=main}towerArt={c}}
      shadow(p.x,p.y,30,11);g.drawImage(towerArt.c,p.x-36,p.y-180,72,190)}})}
});

/* ===== ground clutter: tufts, pebbles and cracks ===== */
function paintClutter(x0,y0,x1,y1){
  const step=30;
  for(let j=Math.floor(y0/step);j<=y1/step;j++)for(let i=Math.floor(x0/step);i<=x1/step;i++){
    const r=hash(i,j,131);if(r>.62)continue;
    const px=(i+hash(i,j,132))*step,py=(j+hash(i,j,133))*step,wx=py/TH+px/TW,wy=py/TH-px/TW;
    if(wx<1||wy<1||wx>N-1||wy>N-1||Math.abs(wy-RAIL-.5)<1)continue;
    const t=tile[(wy|0)*N+(wx|0)];if(t===3||t===4||t===6)continue;
    if(r<.22){const col=t===2||t===7?['#4c5e2c','#a8b060']:['#7a6a36','#c8a862'];for(let k=0;k<6;k++)line(px+k-3,py,px+(k-3)*2.1+hash(i,k)*3,py-3-hash(j,k)*6,col[k%2],.9)}
    else if(r<.44){for(let k=0;k<4;k++){const u=px+hash(i,k,134)*14-7,v=py+hash(j,k,135)*7-3,s=1+hash(i+k,j)*1.8;ell(u+1,v+1,s,s*.6,'#1c0c0455');ell(u,v,s,s*.65,k%2?'#b8a088':'#8a7260')}}
    else if(r<.54){let u=px,v=py;for(let k=0;k<4;k++){const a=u+4+hash(i,k,136)*6,c=v+hash(j,k,137)*6-3;line(u,v,a,c,'#4a2a1466',.8);if(k===1)line(a,c,a+3,c+4,'#4a2a1455',.6);u=a;v=c}}
    else for(let k=0;k<7;k++)ell(px+hash(i,k,138)*22-11,py+hash(j,k,139)*11-5,.8,.6,k%2?'#2a160c55':'#f0d8a866');
  }
}
const _bakeD=bakeGround;bakeGround=function(tx,ty){
  const c=_bakeD(tx,ty),main=g,x0=tx*gSize,y0=ty*gSize;g=c.getContext('2d');g.setTransform(gScale,0,0,gScale,-x0*gScale,-y0*gScale);
  try{paintClutter(x0,y0,x0+gSize,y0+gSize)}finally{g=main}
  return c;
};
