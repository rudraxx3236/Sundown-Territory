'use strict';
/* Sundown Territory: six kinds of road. Ruts out in the country; cobble, brick, plank, gravel and
   flagstone streets in the towns. Painted once into the cached ground. */
(()=>{
  const road=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&tile[y*N+x]===3&&Math.abs(y-RAIL)>1;
  const run=(x,y,dx,dy)=>{let n=0;while(n<6&&road(x+dx*(n+1),y+dy*(n+1)))n++;return n};
  const eastWest=(x,y)=>run(x,y,1,0)+run(x,y,-1,0)>=run(x,y,0,1)+run(x,y,0,-1);
  const PAIRS=[['cobble','brick'],['gravel','plank'],['flag','cobble'],['brick','flag'],['plank','gravel']];
  const styleOf=(x,y,ew)=>{
    let best=-1,d=17;TOWNSPOTS.forEach((t,i)=>{const e=Math.max(Math.abs(x-t.x),Math.abs(y-t.y));if(e<d){d=e;best=i}});
    return best<0?'ruts':PAIRS[best%PAIRS.length][ew?0:1];
  };
  function paintRoad(x,y){
    const ew=eastWest(x,y),style=styleOf(x,y,ew),H=(i,j=0)=>hash(i,j,1601);
    const pt=(a,b,v=0)=>{const p=iso(a,b);return[p.x,p.y-v]};
    const Q=(pts,c,edge=null,lw=.8)=>shape(pts.flatMap(p=>pt(...p)),c,edge,lw),L=(a,b,c,w)=>line(...pt(...a),...pt(...b),c,w);
    const stone=(sx,sy,rx,ry,c,i)=>{const pts=[];for(let k=0;k<7;k++){const a=k/7*6.283+H(i,k)*.5;pts.push([sx+Math.cos(a)*rx*(.8+H(i,k+9)*.3),sy+Math.sin(a)*ry*(.8+H(i,k+19)*.3)])}Q(pts,c,shade(c,-.45));L([sx-rx*.5,sy-ry*.4],[sx+rx*.2,sy-ry*.55],shade(c,.3),.9)};
    const key=(a,b)=>(Math.round(a*40)*977+Math.round(b*40))|0;
    g.save();g.beginPath();[[x-.012,y-.012],[x+1.012,y-.012],[x+1.012,y+1.012],[x-.012,y+1.012]].forEach((p,i)=>{const q=pt(...p);i?g.lineTo(...q):g.moveTo(...q)});g.closePath();g.clip();
    const bed=c=>Q([[x-.1,y-.1],[x+1.1,y-.1],[x+1.1,y+1.1],[x-.1,y+1.1]],c);
    if(style==='ruts'){
      bed('#a2744e');
      /* two wheel tracks run the length of the road, with grass down the crown */
      const lo=ew?run(x,y,0,-1):run(x,y,-1,0),hi=ew?run(x,y,0,1):run(x,y,1,0),width=lo+hi+1,from=(ew?y:x)-lo;
      const at=(u,c)=>ew?[x+u,c]:[c,y+u];
      for(const o of[.55,Math.max(1.4,width-.55)]){const c=from+Math.min(o,width-.3);L(at(-.1,c),at(1.1,c),'#6e482a',11);L(at(-.1,c-.13),at(1.1,c-.13),'#553519',2.6);L(at(-.1,c+.14),at(1.1,c+.14),'#c49a70',1.8)}
      const mid=from+width/2;
      for(let i=0;i<9;i++){const c=mid+(H(x*7+i,y)-.5)*.5;if(c<(ew?y:x)||c>(ew?y:x)+1)continue;const p=pt(...at(H(x,y*11+i),c));for(let k=0;k<3;k++)line(p[0]+k*2-2,p[1],p[0]+k*2.5-3,p[1]-3-H(i,k)*3,['#66702e','#8a8c40','#b4ac5a'][k],1.1)}
      for(let i=0;i<3;i++){const p=pt(x+H(x+i,y+3),y+H(x+5,y+i));ell(p[0],p[1],2.2,1.4,i%2?'#c9a47c':'#7a5a40')}
    }else if(style==='cobble'){
      bed('#5e4e40');
      for(let r=Math.floor(y/.33)-1;r<=(y+1)/.33+1;r++)for(let c=Math.floor(x/.4)-1;c<=(x+1)/.4+1;c++){const sx=c*.4+(r&1)*.2,sy=r*.33,k=key(sx,sy);stone(sx,sy,.19,.155,['#9a8e80','#877d72','#ab9c88','#766e66'][H(k,3)*4|0],k)}
    }else if(style==='plank'){
      bed('#3a2818');const along=ew?x:y;
      for(let i=Math.floor(along/.32)-1;i<=(along+1)/.32+1;i++){const a=i*.32,c=['#9a7248','#8a6238','#a8825a','#7a5832'][H(i,31)*4|0];
        const R=(u,v)=>ew?[u,v]:[v,u],side=ew?y:x;
        Q([R(a,side-.1),R(a+.29,side-.1),R(a+.29,side+1.1),R(a,side+1.1)],c,shade(c,-.5));L(R(a+.1,side+H(i,side)*.4),R(a+.1,side+.4+H(i,side+9)*.6),shade(c,-.25),.7);
        const p=pt(...R(a+.15,side+.5));ell(p[0],p[1],1.1,.75,'#241810')}
    }else if(style==='brick'){
      bed('#c4ae94');
      for(let cx=Math.floor(x*2)-1;cx<=(x+1)*2;cx++)for(let cy=Math.floor(y*2)-1;cy<=(y+1)*2;cy++){const a=cx/2,b=cy/2,flip=(cx+cy)&1;
        for(let k=0;k<2;k++){const c=['#9a4630','#86382c','#a8583a','#8e4430'][H(cx*2+k,cy)*4|0],r=flip?[[a+k*.25+.02,b+.02],[a+k*.25+.23,b+.02],[a+k*.25+.23,b+.48],[a+k*.25+.02,b+.48]]:[[a+.02,b+k*.25+.02],[a+.48,b+k*.25+.02],[a+.48,b+k*.25+.23],[a+.02,b+k*.25+.23]];Q(r,c,shade(c,-.4),.6)}}
    }else if(style==='gravel'){
      bed('#a89478');
      for(let i=0;i<34;i++){const p=pt(x+H(x*31+i,y),y+H(x,y*37+i)),r=1+H(i,x+y)*1.7;ell(p[0]+.7,p[1]+.7,r,r*.6,'#3a2a1a55');ell(p[0],p[1],r,r*.62,['#c8b89c','#8a7a66','#a89880','#6e6050','#dccdb0'][i%5])}
    }else{
      bed('#8a6a4a');
      for(let r=Math.floor(y/.75)-1;r<=(y+1)/.75+1;r++)for(let c=Math.floor(x/.85)-1;c<=(x+1)/.85+1;c++){const sx=c*.85+(r&1)*.35,sy=r*.75,k=key(sx,sy);stone(sx+(H(k,5)-.5)*.14,sy,.45,.36,['#c2ac8c','#b09a7e','#cdb999','#a48e74'][H(k,6)*4|0],k)}
      for(let i=0;i<3;i++){const p=pt(x+H(x+i,y+41),y+H(x+43,y+i));for(let k=0;k<3;k++)line(p[0]+k*2-2,p[1],p[0]+k*2-2,p[1]-3,'#7c8438',1)}
    }
    g.restore();
    /* edging where the paving stops */
    if(style!=='ruts'){const kerb={cobble:['#c2b49a','#8a7e6a',5],brick:['#8a3e2c','#5e281c',3],plank:['#7a5a38','#4a3420',3],gravel:['#a07a50','#6a4a2c',6],flag:null}[style];
      if(kerb)for(const[dx,dy,a,b]of[[0,-1,[x,y],[x+1,y]],[-1,0,[x,y],[x,y+1]],[0,1,[x,y+1],[x+1,y+1]],[1,0,[x+1,y],[x+1,y+1]]]){
        if(road(x+dx,y+dy)||Math.abs(y+dy-RAIL)<=1)continue;
        const h=kerb[2];L(a,b,INK,6);shape([...pt(...a),...pt(...b),...pt(...b,h),...pt(...a,h)],kerb[1],INK,.8);line(...pt(...a,h),...pt(...b,h),kerb[0],4)}}
  }
  const _bakeRoads=bakeGround;bakeGround=function(tx,ty){
    const c=_bakeRoads(tx,ty),main=g,x0=tx*gSize,y0=ty*gSize;
    g=c.getContext('2d');g.save();g.setTransform(gScale,0,0,gScale,-x0*gScale,-y0*gScale);
    try{
      const xs=[],ys=[];for(const[px,py]of[[x0-40,y0-20],[x0+gSize+40,y0-20],[x0-40,y0+gSize+20],[x0+gSize+40,y0+gSize+20]]){xs.push(py/TH+px/TW);ys.push(py/TH-px/TW)}
      const ax=Math.max(0,Math.floor(Math.min(...xs))),bx=Math.min(N-1,Math.ceil(Math.max(...xs))),ay=Math.max(0,Math.floor(Math.min(...ys))),by=Math.min(N-1,Math.ceil(Math.max(...ys)));
      for(let s=ax+ay;s<=bx+by;s++)for(let x=ax;x<=bx;x++){const y=s-x;if(y<ay||y>by||!road(x,y))continue;
        const p=iso(x,y);if(p.x+40<x0||p.x-40>x0+gSize||p.y+40<y0||p.y-10>y0+gSize)continue;paintRoad(x,y)}
    }finally{g.restore();g=main}
    return c;
  };
  dropTiles();
})();
