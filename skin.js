'use strict';
/* Sundown Territory: buildings. Four shapes (two floors with a balcony, flat parapet, front gable,
   false front) wearing one of four walls (rough planks, old brick, cracked stucco, board and batten)
   and, where the roof slopes, clay tiles, tar paper or slate. Painted once and cached. */
const SKINNED=b=>b.sign!=='CHAPEL'&&b.sign!=='BARN';
const HEIGHT={two:100,parapet:86,gable:70,front:72}; /* tall enough that the porch clears the door */
{ const done=[],used={},want={SALOON:'two',SHERIFF:'front',BANK:'parapet'};
  const pick=(b,key,list,salt)=>{ /* what is least seen close by, then least used overall */
    const score=k=>done.reduce((n,o)=>n+(o[key]===k?(Math.hypot(o.x-b.x,o.y-b.y)<9?100:Math.hypot(o.x-b.x,o.y-b.y)<18?20:0):0),0)+(used[key+k]||0)*3+hash(b.x+list.indexOf(k)*7,b.y,salt)*2;
    const got=list.slice().sort((p,q)=>score(p)-score(q))[0];used[key+got]=(used[key+got]||0)+1;return got};
  for(const b of buildings.filter(SKINNED).sort((a,b)=>(want[b.sign]?1:0)-(want[a.sign]?1:0))){
    b.snow=parseInt(b.roof.slice(1,3),16)>150;
    b.shape=want[b.sign]||pick(b,'shape',['two','parapet','gable','front'],411);
    b.walls=pick(b,'walls',['planks','brick','stucco','batten'],412);
    b.cover=b.shape==='two'||b.shape==='parapet'?'tar':pick(b,'cover',['tiles','tar','slate'],413);
    b.z=b.shape==='two'?Math.max(b.z,HEIGHT.two):HEIGHT[b.shape];done.push(b);
  }
}
const _paintPlain=paintBuilding;paintBuilding=function(b){
  if(!SKINNED(b))return _paintPlain(b);
  const{x,y,w,h,z,shape:form,walls,cover}=b,night=time>18.3||time<6.5,seed=x*7+y*13;
  const H=(i,j=0)=>hash(i,j,seed%97+601);
  const pt=(wx,wy,v=0)=>{const p=iso(wx,wy);return[p.x,p.y-v]};
  const F=(u,v)=>pt(x+w*u,y+h,v),S=(u,v)=>pt(x+w,y+h-h*u,v);       // front face, side face
  const out=(u,v,d=.65)=>pt(x+w*u,y+h+d,v);
  const quad=(f,u0,v0,u1,v1,c,edge=null,lw=1)=>shape([...f(u0,v0),...f(u1,v0),...f(u1,v1),...f(u0,v1)],c,edge,lw);
  const seg=(f,u0,v0,u1,v1,c,lw=1)=>line(...f(u0,v0),...f(u1,v1),c,lw);
  const poly=(f,pts,c,edge=null,lw=.7)=>shape(pts.flatMap(([u,v])=>f(u,v)),c,edge,lw);
  const path=pts=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath()};
  const clipped=(pts,paint)=>{g.save();path(pts);g.clip();paint();g.restore();path(pts);g.strokeStyle=INK;g.lineWidth=1.4;g.lineJoin='round';g.stroke()};

  /* ----- walls ----- */
  const PAINT={planks:['#8e6238','#7e5a3c','#9a7248'],brick:['#9a4630','#86382c','#a8583a'],stucco:['#d2a878','#dcbc90','#c4926a'],batten:['#8a4030','#5e7058','#5a6878']}[walls][seed%3];
  const skin=(f,t,len,id,top)=>{
    const R=(i,j)=>H(i+id,j),tone=(c,k)=>shade(c,clamp(t+k,-.85,.85)),base=c=>quad(f,0,0,1,top,tone(c,0),INK,1.3);
    if(walls==='planks'){
      base(PAINT);const n=Math.round(len*5.5);
      for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n,k=(R(i,1)-.5)*.34;quad(f,a,0,c,top,tone(PAINT,k));seg(f,a,0,a,top,tone(PAINT,-.55),1.4);seg(f,a+.006,0,a+.006,top,tone(PAINT,k+.22),.6);
        for(let j=0;j<3;j++){const u=a+(c-a)*(.25+j*.25),v=R(i,j+2)*top*.6;g.beginPath();g.moveTo(...f(u,v));g.quadraticCurveTo(...f(u+(c-a)*.36*(R(i,j+6)-.5),v+top*.18),...f(u,v+top*.36));g.strokeStyle=tone(PAINT,k-.28);g.lineWidth=.7;g.stroke()}
        if(R(i,9)<.55){const p=f((a+c)/2,8+R(i,10)*(top-18));ell(p[0],p[1],1.5,2.6,tone(PAINT,-.45));ell(p[0],p[1],.6,1.1,tone(PAINT,-.65))}
        for(const v of[6,top-6]){const p=f((a+c)/2,v);ell(p[0],p[1],.8,.8,'#241810')}}
    }else if(walls==='brick'){
      base('#c4ae94');const n=Math.round(len*4.4);
      for(let v=0,r=0;v<top;v+=4.4,r++)for(let i=-1;i<n;i++){const a=Math.max(0,(i+(r%2)*.5)/n),c=Math.min(1,(i+1+(r%2)*.5)/n-.007);if(c<=a)continue;const k=R(r*37+i,2),col=k<.08?'#5c3028':k<.16?'#c0805a':PAINT;
        quad(f,a,v+.5,c,Math.min(top,v+3.9),tone(col,(R(r*31+i,3)-.5)*.22));seg(f,a,Math.min(top,v+3.6),c,Math.min(top,v+3.6),'#ffd8b030',.7)}
      for(let i=0;i<3;i++){const u=R(i,4)*.7,v=R(i,5)*20;poly(f,[[u,v],[u+.2,v+2],[u+.24,v+12],[u+.12,v+17],[u+.03,v+10]],'#f0e0c81c')}
    }else if(walls==='stucco'){
      base(PAINT);
      for(let i=0;i<Math.round(len*6);i++){const p=f(R(i,1)*.86+.07,5+R(i,2)*(top-12));ell(p[0],p[1],6+R(i,3)*8,4+R(i,4)*5,i%2?'#ecc89a2a':'#8a50302a')}
      for(const[u,v]of[[.03,5],[.7,top-20]]){const s=Math.min(1,1.8/len);poly(f,[[u,v],[u+.13*s,v-2],[u+.22*s,v+5],[u+.18*s,v+13],[u+.08*s,v+15],[u-.01,v+8]],tone('#b48a68',0),INK,.8);
        for(let r=0;r<4;r++)for(let k=0;k<3;k++)quad(f,u+(.012+k*.06+(r%2)*.02)*s,v+r*3.3,u+(.062+k*.06+(r%2)*.02)*s,v+r*3.3+2.6,tone('#9a4a32',(R(r,k+9)-.5)*.2))}
      for(let i=0;i<4;i++){let u=R(i,20)*.8+.1,v=top-2;g.beginPath();g.moveTo(...f(u,v));for(let k=0;k<4;k++){u+=(R(i,k+21)-.5)*.08;v-=4+R(i,k+25)*5;g.lineTo(...f(u,v))}g.strokeStyle=tone('#6a3a20',0);g.lineWidth=.9;g.stroke()}
      quad(f,0,0,1,6,tone(PAINT,-.3),INK,.8);
    }else{ /* board and batten */
      base(PAINT);const n=Math.round(len*4);
      for(let i=0;i<n;i++){const a=i/n;quad(f,a,0,(i+1)/n,top,tone(PAINT,(R(i,1)-.5)*.16));for(let j=0;j<2;j++){const u=a+.02+j*.04,v=R(i,j+2)*top*.7;seg(f,u,v,u,v+8+R(i,j+4)*14,tone(PAINT,-.25),.6)}}
      for(let i=0;i<=n;i++){const u=Math.min(.975,i/n);quad(f,u,0,u+.022,top,tone(PAINT,.14),INK,.7);seg(f,u+.028,0,u+.028,top,tone(PAINT,-.45),1.2)}
      for(let i=0;i<Math.round(len*4);i++){const u=R(i,8)*.9;poly(f,[[u,0],[u+.06,0],[u+.05,3+R(i,9)*9],[u+.02,4+R(i,10)*6]],'#c09868aa')}
    }
  };

  /* ----- roofs: any sloping or flat plane; a runs up the slope, s along it ----- */
  const COVER={tiles:['#a85a3a','#9a4a32','#b06a44'],tar:['#3a3a40','#45403c','#34363a'],slate:['#4a5866','#56525e','#465a58']}[cover][(seed>>1)%3];
  const plane=(P,len,rows,t)=>{
    const Q=(pts,c,edge=null,lw=.7)=>shape(pts.flatMap(([a,s])=>P(a,s)),c,edge,lw),tone=(c,k)=>shade(c,clamp(t+k,-.85,.85)),all=[P(0,0),P(0,1),P(1,1),P(1,0)];
    clipped(all,()=>{
      Q([[0,0],[0,1],[1,1],[1,0]],tone(COVER,0));
      if(cover==='tiles'){const n=Math.round(len*5.6);
        for(let c=0;c<n;c++){const s=(c+.5)/n;line(...P(0,s),...P(1,s),tone(COVER,-.5),6.6);line(...P(0,s),...P(1,s),tone(COVER,(H(c,6)-.5)*.2),5);line(...P(0,s-.15/n),...P(1,s-.15/n),tone(COVER,.35),1.5);
          for(let r=1;r<rows;r++){const a=r/rows+(c%2)*.02;line(...P(a,s-.44/n),...P(a,s+.44/n),tone(COVER,-.45),1.3)}}
      }else if(cover==='tar'){const n=Math.max(2,Math.round(len*2.2));
        for(let c=0;c<=n;c++){const s=c/n;line(...P(0,s),...P(1,s),tone('#7a6048',0),3);line(...P(0,s+.012),...P(1,s+.012),'#1c0c0499',1)}
        for(let i=0;i<2;i++){const a=.12+i*.42,s=.12+H(i,7)*.6;Q([[a,s],[a+.04,s+.18],[a+.3,s+.17],[a+.27,s]],tone('#58524e',0),INK,.8);for(const[da,ds]of[[.05,.02],[.05,.15],[.25,.02],[.25,.15]])ell(...P(a+da,s+ds),.8,.8,'#c8c0b0')}
      }else{const n=Math.round(len*5.6);
        for(let r=rows+1;r>=0;r--){const a=r/(rows+2);for(let c=0;c<n;c++){const s0=clamp((c+(r%2)*.5)/n,0,1),s1=clamp((c+1+(r%2)*.5)/n,0,1);if(s1<=s0)continue;const m=(s0+s1)/2;
          Q([[a+.035,s0],[a,(s0+m)/2],[a-.012,m],[a,(s1+m)/2],[a+.035,s1],[a+.14,s1],[a+.14,s0]],tone(COVER,(H(r*23+c,7)-.5)*.34),tone(COVER,-.45),.7)}}}
      if(b.snow){Q([[0,0],[0,1],[1,1],[1,0]],'#e8eef4aa');for(let i=0;i<8;i++){const p=P(H(i,31),H(i,32));ell(p[0],p[1],7,3,'#ffffffaa')}}
    });
    line(...P(0,0),...P(0,1),tone(COVER,-.45),2.6);
  };

  const glass=night?'#ffd078':'#2e3a46',frame=walls==='stucco'?'#3f7a78':'#e6d6b0',wood=walls==='planks'?'#c9a878':'#7a5232';
  const pane=(f,u,v,uw,vh,arch)=>{
    quad(f,u-.02,v-2,u+uw+.02,v+vh+2,frame,INK,1);quad(f,u,v,u+uw,v+vh,glass,INK,.8);
    if(arch){const a=f(u-.02,v+vh+2),m=f(u+uw/2,v+vh+11),c=f(u+uw+.02,v+vh+2);g.beginPath();g.moveTo(...a);g.quadraticCurveTo(...m,...c);g.closePath();g.fillStyle=frame;g.fill();g.strokeStyle=INK;g.lineWidth=1;g.stroke()}
    if(!night)quad(f,u+uw*.08,v+vh*.55,u+uw*.4,v+vh-1,'#9ab4c455');
    quad(f,u,v+vh*.62,u+uw*.26,v+vh,'#b8503c88');quad(f,u+uw*.74,v+vh*.62,u+uw,v+vh,'#b8503c88');
    seg(f,u+uw/2,v,u+uw/2,v+vh,frame,1.4);seg(f,u,v+vh/2,u+uw,v+vh/2,frame,1.4);
    quad(f,u-.03,v-4.5,u+uw+.03,v-2,shade(frame,-.2),INK,.7);
  };
  const door=Math.min(.34,.9/w),d0=.5-door/2,d1=.5+door/2;
  const along=(v,vh,arch)=>{const n=Math.max(1,Math.round(h*.65)),uw=Math.min(.62/h,.88/n*.6);for(let i=0;i<n;i++)pane(S,.06+.88*(i+.5)/n-uw/2,v,uw,vh,arch)};
  const beside=(v,vh)=>{const uw=Math.min(.6/w,(d0-.1)*.8);for(const u of[d0/2-uw/2,(1+d1)/2-uw/2])pane(F,u,v,uw,vh)};
  const chimney=()=>{const A=iso(x,y),B=iso(x+w,y),C=iso(x+w,y+h),Mx=(A.x+C.x)/2,My=(A.y+C.y)/2-z-24,hx=(B.x+Mx)/2,hy=(B.y-z+My)/2;
    shape([hx-7,hy+6,hx,hy+10,hx,hy-23,hx-7,hy-27],'#9a5a44');shape([hx,hy+10,hx+7,hy+6,hx+7,hy-27,hx,hy-23],'#70402e');
    for(let k=0;k<6;k++){line(hx-7,hy-k*5,hx,hy+4-k*5,'#3a1e14',.8);line(hx,hy+4-k*5,hx+7,hy-k*5,'#3a1e14',.8)}
    shape([hx-9,hy-27,hx,hy-22,hx+9,hy-27,hx,hy-32],'#5a4038');ell(hx,hy-27,3.4,1.8,'#1c0e08')};
  const lamp=(u,v)=>{const l=out(u,v);if(night)ell(l[0],l[1],10,10,'#ffc05a38');shape([l[0]-2.5,l[1]-3,l[0]+2.5,l[1]-3,l[0]+2,l[1]+4,l[0]-2,l[1]+4],night?'#ffd87a':'#c8a858')};
  const sign=(v,bg,fg)=>{g.save();const p=F(.5,v);g.translate(p[0],p[1]);g.transform(1,.5,0,1,0,0);g.font='15px Rye,serif';g.textAlign='center';const tw=Math.max(58,g.measureText(b.sign).width+18);
    shape([-tw/2-2,-14,tw/2+2,-14,tw/2+2,9,-tw/2-2,9],'#3a200f');shape([-tw/2,-12,tw/2,-12,tw/2,7,-tw/2,7],bg);g.fillStyle=fg;g.fillText(b.sign,0,2);g.restore()};
  g.font='15px Rye,serif';const half=b.sign?Math.min(.46,Math.max(.32,(g.measureText(b.sign).width+40)/2/(w*TW/2))):.3,u0=.5-half,u1=.5+half;
  const porchPosts=(top,c)=>{for(const u of[.01,.34,.66,.99]){limb(...out(u,0),...out(u,top),c,3.6);const q=out(u,2);shape([q[0]-3,q[1]-1.6,q[0]+3,q[1]-1.6,q[0]+3,q[1]+1.6,q[0]-3,q[1]+1.6],shade(c,-.2),INK,.6)}};
  const porch=()=>{quad(F,0,48,1,57,'#1c0c043a');porchPosts(47,wood);
    const P=(a,s)=>{const u=-.03+1.06*s,p=out(u,49),q=F(u,58);return[p[0]+(q[0]-p[0])*a,p[1]+(q[1]-p[1])*a]};
    plane(P,w,3,.06);shape([...out(-.03,49),...out(1.03,49),...out(1.03,45),...out(-.03,45)],shade(COVER,-.35),INK,.9);
    for(const[a,c]of[[.01,.34],[.66,.99]]){limb(...out(a,12),...out(c,12),wood,2.2);for(let u=a+.05;u<c-.02;u+=.055)line(...out(u,1),...out(u,12),wood,1.3)}lamp(.34,40)};

  shape([...pt(x-.15,y+h+.15),...pt(x+w+.25,y+h+.15),...pt(x+w+.25,y-.1),...pt(x+w,y)],'#1c0c0444',null);
  skin(F,0,w,0,z);skin(S,-.27,h,50,z);
  for(const f of[F,S]){for(let i=0;i<8;i++){const u=H(i,4+(f===S))*.94+.02;seg(f,u,z-4,u,z-10-H(i,6)*20,'#1c0c0422',2)}
    for(let i=0;i<20;i++){const q=f(H(i,7),2+H(i,8)**2*12);ell(q[0],q[1],1+H(i,9)*3,.8+H(i,10)*1.6,'#7a4a2a44')}}

  if(form==='two'){quad(F,0,60,1,65,shade(wood,.1),INK,.8);quad(S,0,60,1,65,shade(wood,-.2),INK,.8);
    beside(14,27);for(let i=0,n=Math.max(2,Math.round(w*.75)),uw=Math.min(.62/w,.9/n*.62);i<n;i++)pane(F,.05+.9*(i+.5)/n-uw/2,73,uw,18,true);along(17,24);along(73,18,true)}
  else if(form==='parapet'){beside(14,27);along(17,24);if(z>=82){for(const u of[.14,.43,.72])pane(F,u,65,.14,13);along(63,14)}}
  else{beside(14,26);along(19,24)}
  /* door */
  quad(F,d0-.02,0,d1+.02,50,frame,INK,1);quad(F,d0,0,d1,47,'#1c0f08');
  if(b.sign==='SALOON'){for(const[a,c]of[[d0+.004,.496],[.504,d1-.004]]){quad(F,a,10,c,33,'#a06a36',INK,.9);for(let k=13;k<31;k+=3)seg(F,a+.008,k,c-.008,k,'#3a2210',.8)}}
  else{quad(F,d0+.006,0,d1-.006,46,'#5a3822',INK,.8);for(let u=d0+door*.2;u<d1-.01;u+=door*.2)seg(F,u,1,u,45,'#2a180c',.9);quad(F,d0+door*.24,27,d1-door*.24,40,glass,INK,.8);seg(F,.5,27,.5,40,frame,1);const k=F(d1-door*.2,21);ell(k[0],k[1],1.7,1.7,'#e8b848')}
  shape([...pt(x+w*d0,y+h+.95),...pt(x+w*d1,y+h+.95),...pt(x+w*d1,y+h),...pt(x+w*d0,y+h)],'#7a664e',INK,.9);line(...pt(x+w*d0,y+h+.8),...pt(x+w*d1,y+h+.8),'#3a2a1c',1);

  const trim=walls==='batten'||walls==='planks'?'#e6d6b0':shade(wood,.15);
  if(form==='two'||form==='parapet'){
    plane((a,s)=>pt(x+w*a,y+h*s,z+4),h,6,-.08);chimney();
    if(form==='two'){
      quad(S,0,z-3,1.02,z+4,shade(trim,-.25),INK,1);quad(F,-.02,z-3,1.02,z+4,trim,INK,1);
      for(let i=0,n=Math.round(w*3.5);i<=n;i++){const u=.02+.96*i/n;shape([...F(u-.012,z-3),...F(u+.012,z-3),...F(u+.012,z-9),...F(u-.012,z-5)],shade(trim,-.1),INK,.6)}
      if(b.sign){const l=F(u0,z+16),m=F(.5,z+50),r=F(u1,z+16),pts=[F(u0,z+4),l];for(let i=1;i<=10;i++){const t=i/10;pts.push([0,1].map(k=>(1-t)*(1-t)*l[k]+2*t*(1-t)*m[k]+t*t*r[k]))}pts.push(F(u1,z+4));
        clipped(pts,()=>skin(F,.06,w,0,z+50));g.beginPath();g.moveTo(...l);g.quadraticCurveTo(...m,...r);g.strokeStyle=trim;g.lineWidth=3.5;g.stroke();
        for(const u of[u0,u1]){limb(...F(u,z+4),...F(u,z+19),trim,4);const q=F(u,z+21);ell(q[0],q[1],3,3,trim)}sign(z+14,'#e6d2a0','#6a1c10')}
      quad(F,0,51,1,60,'#1c0c043a');porchPosts(55,trim);
      shape([...F(-.02,62),...F(1.02,62),...out(1.02,58),...out(-.02,58)],'#8a6440',INK,1.2);
      for(let i=1,n=Math.round(w*6);i<n;i++)line(...F(i/n,62),...out(i/n,58),'#4a2e18',.9);
      shape([...out(-.02,58),...out(1.02,58),...out(1.02,54),...out(-.02,54)],shade(trim,-.15),INK,.9);
      for(let i=0,n=Math.round(w*6);i<=n;i++){const u=.02+.96*i/n;line(...out(u,58),...out(u,69),trim,1.5)}
      limb(...out(0,70),...out(1,70),trim,2.6);for(const u of[.34,.66])lamp(u,47);
    }else{
      for(const[f,t,len,id]of[[F,0,w,0],[S,-.27,h,50]]){clipped([f(0,z),f(1,z),f(1,z+10),f(0,z+10)],()=>skin(f,t-.05,len,id,z+10));quad(f,-.01,z+10,1.01,z+14,shade('#c8bca4',t),INK,.9)}
      if(b.sign){const a=Math.max(.04,u0),c=Math.min(.96,u1);clipped([F(a,z+10),F(c,z+10),F(c,z+29),F(a,z+29)],()=>skin(F,0,w,0,z+29));quad(F,a-.02,z+29,c+.02,z+33,'#c8bca4',INK,.9);sign(z+20,'#2e3a2e','#e8c860')}
      const stripe=['#3e6450','#8a3a30','#3a4e72'][(seed>>2)%3];
      for(let i=0;i<16;i++){const a=i/16,c=(i+1)/16,col=i%2?'#e6dcc0':stripe;shape([...F(a,58),...F(c,58),...out(c,49,.65),...out(a,49,.65)],col,null);shape([...out(a,49,.65),...out(c,49,.65),...out((a+c)/2,44,.65)],col,INK,.6)}
      line(...F(0,58),...F(1,58),INK,1.2);for(const u of[0,1]){line(...F(u,58),...out(u,49,.65),INK,1.2);line(...F(u,42),...out(u,49,.65),'#2a1c14',1.6)}
    }
  }else{
    const rise=15+w*4,cx=x+w/2,tri=[F(0,z),F(1,z),F(.5,z+rise)];
    clipped(tri,()=>skin(F,0,w,0,z+rise));
    for(const[ex,t]of[[x-.2,.14],[x+w+.2,-.16]])plane((a,s)=>pt(ex+(cx-ex)*a,y-.14+(h+.28)*s,z+rise*a),h,8,t);
    line(...pt(cx,y-.14,z+rise),...pt(cx,y+h+.14,z+rise),shade(COVER,.35),4);
    chimney();
    if(form==='front'){ /* a stepped false front hides the gable from the street */
      const lo=z+rise*.55,hi=z+rise+12,shapeOf=[[-.03,z-3],[1.03,z-3],[1.03,lo],[u1,lo],[u1-.07,hi],[u0+.07,hi],[u0,lo],[-.03,lo]];
      clipped(shapeOf.map(([u,v])=>F(u,v)),()=>{quad(F,-.05,z-3,1.05,hi,shade(PAINT,0));skin(F,.05,w,0,hi)});
      for(const[a,c,v]of[[-.05,u0+.01,lo],[u1-.01,1.05,lo],[u0+.05,u1-.05,hi],[-.05,1.05,z-3]]){quad(F,a,v,c,v+3.6,trim,INK,.8);for(let u=a+.04;u<c-.02;u+=.09)quad(F,u,v-2.6,u+.022,v,shade(trim,-.2))}
      if(b.sign)sign(z+10,'#e6d2a0','#2a1208')}
    porch();
    if(form==='gable'&&b.sign)sign(z+7,'#c9a870','#3a1a08');
  }
  /* odds and ends against the side wall */
  const q=pt(x+w+.28,y+h-.45),k=seed%3;
  if(k===0){shape([q[0]-7,q[1]-18,q[0]+7,q[1]-18,q[0]+8,q[1]-9,q[0]+7,q[1],q[0]-7,q[1],q[0]-8,q[1]-9],'#8a5a30');for(const v of[5,13])line(q[0]-8,q[1]-v,q[0]+8,q[1]-v,'#2a1c14',1.6);ell(q[0],q[1]-18,7,2.6,'#3a5a68')}
  else if(k===1)for(const[dx,dy]of[[-5,0],[7,4],[0,-11]]){const X=q[0]+dx,Y=q[1]+dy;shape([X-7,Y-11,X+7,Y-11,X+7,Y,X-7,Y],'#b08048');line(X-7,Y-11,X+7,Y,'#5a3a1e',1.4)}
};
houses.clear();
