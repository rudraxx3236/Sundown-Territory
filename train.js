'use strict';
/* Sundown Territory: the new train. A royal-style engine and panelled coaches in black, red and gold. */
(()=>{
  const BLACK='#2a2a32',RED='#8a2c24',GOLD='#d8a83a',COACH='#7a3426',ROOF='#3a2a24',RIM='#c0342a';
  let X0=0,Y0=0,SX=1;                                  /* where the current car sits, and its stretch */
  const P3=(x,y,z=0)=>{const p=iso(X0+x*SX,Y0+y);return[p.x,p.y-z]};
  const Q=(pts,c,edge=INK,lw=1.1)=>shape(pts.flatMap(p=>P3(...p)),c,edge,lw);
  const L3=(a,b,c,w)=>line(...P3(...a),...P3(...b),c,w);
  function box(x,y,len,wid,z0,z1,c,roof){
    Q([[x,y+wid,z0],[x+len,y+wid,z0],[x+len,y+wid,z1],[x,y+wid,z1]],c);Q([[x+len,y,z0],[x+len,y+wid,z0],[x+len,y+wid,z1],[x+len,y,z1]],shade(c,-.28));
    Q([[x,y,z1],[x+len,y,z1],[x+len,y+wid,z1],[x,y+wid,z1]],roof||shade(c,.18));
  }
  function drum(x0,x1,cy,cz,r,c){
    const ring=x=>Array.from({length:14},(_,i)=>{const a=i/14*6.283;return P3(x,cy+Math.cos(a)*r/36,cz+Math.sin(a)*r)});
    shape(shadowOutline(ring(x0).concat(ring(x1))).flat(),c,INK,1.2);
    L3([x0,cy+r/70,cz+r*.82],[x1,cy+r/70,cz+r*.82],shade(c,.4),3);L3([x0,cy+r/40,cz-r*.55],[x1,cy+r/40,cz-r*.55],shade(c,-.35),3);
    shape(ring(x1).flat(),shade(c,-.18),INK,1.2);
  }
  function wheel(x,y,r,spin,spokes=6){const p=P3(x,y,r);g.save();g.translate(...p);g.transform(1,.5,0,1,0,0);
    g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='#1a1410';g.fill();g.beginPath();g.arc(0,0,r-1.8,0,7);g.strokeStyle=RIM;g.lineWidth=1.8;g.stroke();
    for(let i=0;i<spokes;i++){const a=spin+i/spokes*6.283;line(0,0,Math.cos(a)*(r-2),Math.sin(a)*(r-2),RIM,1.2)}ell(0,0,r*.24,r*.24,GOLD);g.restore()}
  function band(x,cy,cz,r){const pts=[];for(let i=-4;i<=10;i++){const a=i/12*3.1416;pts.push(P3(x,cy+Math.cos(a)*r/36,cz+Math.sin(a)*r))}for(let i=1;i<pts.length;i++)line(...pts[i-1],...pts[i],GOLD,2.4)}
  function engine(spin){
    const cz=27,r=12.5;
    for(const x of[-.25,.65])wheel(x,.02,11,spin,10);
    box(-.8,.05,3.3,.9,10,15,'#2a2224');
    box(-.8,.02,1.15,.96,15,38,RED);
    for(const x of[-.66,-.12])Q([[x,.98,27],[x+.36,.98,27],[x+.36,.98,35],[x,.98,35]],'#ffd078',GOLD,1.6);
    L3([-.78,.99,22],[.33,.99,22],GOLD,2);
    Q([[-.95,-.05,40],[.5,-.05,40],[.5,.5,48],[-.95,.5,48]],shade(ROOF,.25));Q([[-.95,.5,48],[.5,.5,48],[.5,1.05,40],[-.95,1.05,40]],ROOF);L3([-.95,1.05,40],[.5,1.05,40],GOLD,2);
    drum(.35,2.35,.5,cz,r,BLACK);for(const x of[.75,1.35,1.95])band(x,.5,cz,r);
    drum(2.35,2.65,.5,cz,r*.92,'#1c1c22');
    for(const[x,h]of[[.8,5],[1.45,3]]){drum(x-.14,x+.14,.5,cz+r*.85,6,GOLD);const p=P3(x,.5,cz+r+h);blob(p[0],p[1],6.5,5,GOLD)}
    {const s=P3(2.05,.5,cz+r-2); /* the tall flared stack */
      shape([s[0]-4.5,s[1],s[0]+4.5,s[1],s[0]+8,s[1]-27,s[0]-8,s[1]-27],BLACK,INK,1.2);line(s[0]-6,s[1]-14,s[0]+6,s[1]-14,GOLD,2);ell(s[0],s[1]-28,10,4,GOLD);ell(s[0],s[1]-28.6,6.5,2.4,'#14141a')}
    {const p=P3(2.68,.5,cz+r+2);shape([p[0]-6,p[1]-7,p[0]+6,p[1]-7,p[0]+6,p[1]+5,p[0]-6,p[1]+5],GOLD,INK,1.2);ell(p[0]+1,p[1]-1,3.8,3.8,'#ffe89a');ell(p[0]+1,p[1]-1,11,11,'#ffd86a33')}
    {const b=P3(1.1,.5,cz+r+9),sw=Math.sin(spin)*3;blob(b[0]+sw,b[1]+5,3,4,GOLD);blob(b[0],b[1],3.6,3,'#4a4a54')}
    for(const x of[1.75,2.3])wheel(x,.98,7,spin*1.5);
    for(const x of[-.25,.65])wheel(x,.98,11,spin,10);
    {const dx=Math.cos(spin)*.1,dz=Math.sin(spin)*4;L3([-.25+dx,1,11+dz],[.65+dx,1,11+dz],'#d8d0c0',3);L3([.65+dx,1,11+dz],[1.75,1,16],'#c8c8d0',2.4)}
    drum(1.65,2.2,.93,17,5,RED);
    const tip=[3.55,.5,2];for(let i=0;i<=5;i++)L3([2.6,i/5*1.1-.05,13],[tip[0]-Math.abs(i/5-.5)*1.3,i/5*1.1-.05,2],RIM,2.6);L3([2.6,-.05,13],[2.6,1.05,13],RIM,3);L3([2.95,-.05,2],tip,RIM,3);L3(tip,[2.95,1.05,2],RIM,3);
  }
  /* cars are drawn in their own space: x from -1.4 to 1.4, y from .05 to .95 */
  function trucks(spin){for(const x of[-1.05,-.6,.7,1.15])wheel(x,.95,7.5,spin)}
  function tender(spin){
    for(const x of[-.85,-.45,.45,.85])wheel(x,.95,7.5,spin);
    box(-1.25,.08,2.5,.84,10,29,BLACK);L3([-1.18,.93,26],[1.18,.93,26],GOLD,1.8);L3([-1.18,.93,13],[1.18,.93,13],GOLD,1.8);
    Q([[-.6,.93,16],[.6,.93,16],[.6,.93,23],[-.6,.93,23]],RED,GOLD,1.2);
    for(let i=0;i<30;i++){const p=P3(-1.05+hash(i,1,7)*2.1,.2+hash(i,2,7)*.55,30+hash(i,3,7)*5);ell(p[0],p[1],5,3,'#8a5a30');ell(p[0]+3,p[1],2,2,'#d8a86a')}
  }
  function coach(spin,c,lamp){
    const k=c.k;trucks(spin);
    box(-1.4,.05,2.8,.9,11,38,COACH,shade(ROOF,.1));
    if(k==='box'){for(let x=-1.25;x<1.35;x+=.22)L3([x,.96,13],[x,.96,36],'#4a1c14',1);Q([[-.4,.96,12],[.4,.96,12],[.4,.96,34],[-.4,.96,34]],'#5a2a1c',GOLD,1.4);L3([-.4,.97,12],[.4,.97,34],GOLD,1.2);L3([-.4,.97,34],[.4,.97,12],GOLD,1.2)}
    else if(k==='express'){Q([[-.45,.96,12],[.45,.96,12],[.45,.96,35],[-.45,.96,35]],'#2a1a16',GOLD,1.8);for(const x of[-1.15,.75])Q([[x,.96,21],[x+.4,.96,21],[x+.4,.96,31],[x,.96,31]],'#2e3a46',GOLD,1.4);const p=P3(0,.97,23);ell(p[0],p[1],3,3,GOLD)}
    else{const n=k==='caboose'?3:5,step=2.6/n;
      for(let i=0;i<n;i++){const x=-1.3+i*step+step*.18,w=step*.64;Q([[x,.96,20],[x+w,.96,20],[x+w,.96,32],[x,.96,32]],'#f3d98a',GOLD,1.4);
        if(k==='coach'){const p=P3(x+w/2,.97,22.5);if(aboard&&i===1){blob(p[0],p[1],3.5,4,'#dca878');blob(p[0],p[1]-4,6,2.2,HATS[P.hatc][1],null)}else if(i%2===0){blob(p[0],p[1],3,3.5,'#5a3428',null)}}}}
    L3([-1.4,.96,16],[1.4,.96,16],GOLD,2);L3([-1.4,.96,35],[1.4,.96,35],GOLD,2);
    box(-1.46,0,2.92,1,38,42,ROOF);
    if(k==='caboose'){box(-.45,.15,.9,.7,42,53,COACH);Q([[-.3,.86,44],[.3,.86,44],[.3,.86,50],[-.3,.86,50]],'#f3d98a',GOLD,1.2);box(-.52,.1,1.04,.8,53,56,ROOF);
      const p=P3(-1.45,.95,28);blob(p[0],p[1],3.5,4.5,lamp?'#ff5030':'#a02010');ell(p[0],p[1],10,10,'#ff503030')}
    for(const x of[-1.46,1.46])for(const z of[13,24])L3([x,.1,z],[x,.95,z],'#241810',1.6);
  }
  /* each car is painted once for each of 16 wheel positions, then only copied: repainting every frame
     cost too much, in Firefox above all */
  const STEPS=16,BOX=[140,150,280,210];
  function paint(c){
    const step=((Math.round(train.x*3.2/6.2832*STEPS)%STEPS)+STEPS)%STEPS,spin=step/STEPS*6.2832,rock=train.v>.5?Math.sin(now*17+c.i*2)*.9:0;
    const sh=iso(c.x,c.y);ell(sh.x+6,sh.y+6,58,17,'#1c0c0438');
    const a=iso(c.x-1.7,c.y),b=iso(c.x-1.35,c.y);line(a.x,a.y-12,b.x,b.y-12,INK,4);
    const lamp=c.k==='caboose'&&Math.sin(now*5)>0?1:0,hat=c.k==='coach'&&aboard?P.hatc+1:0;
    posed(`tr|${c.k}|${step}|${lamp}|${hat}`,BOX,()=>{Y0=-.5;
      if(c.k==='engine'){SX=.8;X0=-1.55+.95*SX;engine(spin)}
      else{SX=1;X0=0;c.k==='tender'?tender(spin):coach(spin,c,lamp)}},sh.x,sh.y+rock);
    if(c.k==='express'&&!train.robbed){g.fillStyle='#ffe6a8';g.font='20px Rye,serif';g.textAlign='center';g.fillText('$',sh.x,sh.y-56+Math.sin(now*3)*2)}
  }
  /* as before, nothing shows from inside the tunnels */
  drawCar=function(c){
    if(c.x+2.2<TUN_W||c.x-2.2>TUN_E)return;
    if(c.x-2.4>TUN_W&&c.x+2.4<TUN_E)return paint(c);
    const q=[tunPt(TUN_W,RAIL+2),tunPt(TUN_E,RAIL+2),tunPt(TUN_E,RAIL-1),tunPt(TUN_E,RAIL-1,150),tunPt(TUN_W,RAIL-1,150),tunPt(TUN_W,RAIL+2,150)];
    g.save();g.beginPath();q.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x,y));g.closePath();g.clip();paint(c);g.restore();
  };
})();
