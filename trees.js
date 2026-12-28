'use strict';
/* Sundown Territory: more kinds of tree. They stand where pines stood, so cover and hiding work as before. */
const LEAFY=['oak','birch','maple','poplar','willow','juniper','joshua','dead'];
for(const o of props){
  if(!o||o.k!=='pine')continue;
  const x=o.x|0,y=o.y|0,t=tile[y*N+x];
  if(t===6)continue; /* snow country stays pine */
  let wet=false;for(let j=-3;j<=3&&!wet;j++)for(let i=-3;i<=3;i++){const n=(y+j)*N+x+i;if(tile[n]===4){wet=true;break}}
  const grove=hash(x/9|0,y/9|0,421),own=hash(x,y,422);
  if(wet&&own<.7)o.tree='willow';
  else if(t===2||t===7){ /* trees of a kind grow together, with the odd stranger */
    const k=own<.75?grove:hash(x,y,423);o.tree=['pine','oak','birch','maple','poplar','oak'][k*6|0]}
  else o.tree=own<.4?'juniper':own<.75?'joshua':'dead';
  if(o.tree==='pine')delete o.tree;
}
/* the dry country had no trees at all: some cactus and brush spots grow one instead */
for(const o of props){
  if(!o||(o.k!=='cactus'&&o.k!=='bush'))continue;
  const x=o.x|0,y=o.y|0,t=tile[y*N+x],r=hash(x,y,424);
  if(t===2||t===7||t===6||r>(o.k==='cactus'?.22:.14))continue;
  const own=hash(x,y,425);o.k='pine';o.tree=own<.4?'juniper':own<.75?'joshua':'dead';o.s=Math.max(o.s,.85);
}
const _plantTrees=paintPlant;paintPlant=function(k,v){
  if(!LEAFY.includes(k))return _plantTrees(k,v);
  const R=(i,j=0)=>hash(v*31+i,j,LEAFY.indexOf(k)+431);
  const trunk=(h,w,c)=>{shape([-w,0,-w*.55,-h,w*.55,-h,w,0,w*.3,2,-w*.3,2],c,'#24140a');line(-w*.35,-2,-w*.25,-h+2,shade(c,.3),1.4);line(w*.4,-2,w*.3,-h+2,shade(c,-.35),1.4);
    for(let i=0;i<6;i++){const y=-4-R(i,1)*(h-8),x=R(i,2)*w-w*.5;line(x,y,x+R(i,3)*2-1,y-4-R(i,4)*4,shade(c,-.4),.8)}};
  const branch=(x1,y1,x2,y2,c,w)=>{limb(x1,y1,x2,y2,c,w)};
  /* a crown built of leaf clumps: dark ones behind and below, pale ones up toward the light */
  const clump=(cx,cy,rx,ry,cols,n,id)=>{ell(cx,cy,rx+1.2,ry+1.2,shade(cols[0],-.45));ell(cx,cy,rx,ry,cols[0]);
    for(let i=0;i<n;i++){const a=R(i,id)*6.283,d=Math.sqrt(R(i,id+1)),x=cx+Math.cos(a)*d*rx,y=cy+Math.sin(a)*d*ry,lit=clamp(.5-(y-cy)/ry*.4-(x-cx)/rx*.25+(R(i,id+2)-.5)*.5,0,.99);
      g.save();g.translate(x,y);g.rotate(a);ell(0,0,3.2,1.7,cols[1+(lit*(cols.length-1)|0)]);g.restore()}};
  if(k==='oak'||k==='maple'){
    const cols=k==='oak'?['#2c4424','#38562a','#4a6c32','#638640','#86a452']:[['#7a2c18','#993c1c','#bc5622','#d87a2a','#eca83e'],['#6e3414','#8c4a18','#ae6a20','#cc8c2c','#e4b444'],['#5c2018','#7c2c1e','#a03c22','#c05426','#da7c34']][v];
    trunk(40,8,'#5e3e24');branch(0,-30,-17,-48,'#5e3e24',5);branch(0,-34,18,-52,'#5e3e24',4.5);
    for(const[x,y,rx,ry,id]of[[-22,-50,17,14,10],[21,-53,18,14,20],[-4,-74,20,16,30],[-13,-62,18,15,40],[15,-68,17,14,50],[2,-52,19,13,60]])clump(x+R(id)*5-2.5,y+R(id,5)*5-2.5,rx,ry,cols,44,id);
  }else if(k==='birch'){
    for(const[dx,h,w]of[[-10,52,3.2],[4,66,4]]){shape([dx-w,0,dx-w*.6,-h,dx+w*.6,-h,dx+w,0],'#e4dccc','#3a3028');line(dx+w*.5,-1,dx+w*.3,-h+2,'#a89c8a',1.6);for(let i=0;i<9;i++){const y=-4-R(i,dx+40)*(h-12);line(dx-w*.8,y,dx-w*.8+1+R(i,2)*4,y+.4,'#3a3028',1.3)}}
    const cols=v===2?['#8a7418','#a89020','#c8ac2c','#e2c844','#f4e070']:['#4c6420','#66802a','#86a034','#a8bc48','#cad468'];
    for(const[x,y,rx,ry,id]of[[-14,-56,13,14,10],[-6,-72,12,13,20],[10,-74,14,15,30],[5,-90,10,11,40],[15,-60,11,11,50]])clump(x,y,rx,ry,cols,34,id);
  }else if(k==='poplar'){
    trunk(24,5,'#5a4028');
    const cols=['#28401e','#365424','#4a6a2c','#668438','#8aa04a'];
    for(const[y,rx,ry,id]of[[-34,13,15,10],[-50,14,17,20],[-66,12,16,30],[-80,8,13,40],[-90,4,7,50]])clump(R(id)*3-1.5,y,rx,ry,cols,34,id);
  }else if(k==='willow'){
    trunk(38,8,'#57422a');branch(0,-32,-15,-52,'#57422a',5);branch(0,-34,15,-54,'#57422a',5);
    const cols=['#465c26','#5a722c','#748c36','#94a846','#b8c464'];
    clump(0,-64,27,17,cols,70,10);clump(-14,-56,17,13,cols,34,20);clump(15,-57,17,13,cols,34,30);
    /* hanging whips */
    for(let i=0;i<48;i++){const x=-32+R(i,40)*64,top=-62+Math.abs(x)*.25+R(i,41)*10,len=20+R(i,42)*30*(.4+Math.abs(x)/32),end=Math.min(-4,top+len),c=cols[1+R(i,43)*4|0];
      g.beginPath();g.moveTo(x*.85,top);g.quadraticCurveTo(x*1.12,(top+end)/2-4,x*1.05+R(i,44)*3-1.5,end);g.strokeStyle=c;g.lineWidth=1.3;g.stroke();for(let t=.35;t<1;t+=.2)ell(x*(.95+t*.12),top+(end-top)*t,1.1,2,c)}
  }else if(k==='juniper'){
    const b='#6a4a32';branch(0,0,-5,-18,b,8);branch(-5,-18,3,-34,b,6);branch(-3,-14,-17,-28,b,4);branch(0,-26,16,-36,b,4);line(-2,-3,-6,-17,shade(b,.3),1.3);
    const cols=['#28402e','#345038','#466446','#5e7c56','#80986c'];
    for(const[x,y,rx,ry,id]of[[-17,-31,14,9,10],[17,-39,15,10,20],[3,-46,17,12,30],[-4,-34,12,8,40]])clump(x,y,rx,ry,cols,38,id);
    for(let i=0;i<10;i++)ell(-18+R(i,60)*36,-28-R(i,61)*22,1.2,1.2,'#8a9ac0');
  }else if(k==='joshua'){
    const b='#8a6c48';
    const tuft=(x,y,id)=>{for(let i=0;i<22;i++){const a=-3.14+R(i,id)*3.14+(i%5===0?3.14:0)*.4,len=7+R(i,id+1)*6;line(x,y,x+Math.cos(a)*len,y+Math.sin(a)*len,['#3e5230','#5a7040','#7c9054','#a2ac70'][i%4],1.6)}ell(x,y,3,3,'#4a5a34')};
    const arm=(x1,y1,x2,y2,w,id)=>{limb(x1,y1,x2,y2,b,w);for(let t=.15;t<.9;t+=.14){const x=x1+(x2-x1)*t,y=y1+(y2-y1)*t;line(x-w*.45,y,x+w*.45,y+2,'#5a4028',1)}tuft(x2,y2,id)};
    limb(0,0,0,-34,b,9);for(let y=-4;y>-32;y-=5)line(-4,y,4,y+2.5,'#5a4028',1.1);
    arm(0,-30,-18,-52-v*3,6,10);arm(0,-33,15,-60,6,20);arm(15,-52,27,-66+v*4,4,30);arm(-8,-40,-6,-66,4.5,40);
  }else{ /* dead: bleached, bare branches */
    const b='#9a8a76';trunk(46,7,b);
    const fork=(x,y,a,len,w,id)=>{const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;limb(x,y,x2,y2,b,w);if(w>1.6){fork(x2,y2,a-.45-R(id,1)*.3,len*.72,w*.66,id*2+1);fork(x2,y2,a+.4+R(id,2)*.35,len*.66,w*.62,id*2+2)}};
    fork(0,-42,-1.75,20,5,1);fork(-1,-28,-2.6,16,3.6,7);fork(1,-34,-.6,17,3.8,9);ell(0,-20,2.4,3.6,'#241810');
  }
};
/* drawn the way pines are: a shadow, a sway in the wind, and see-through when you are behind one */
const _propTrees=drawProp;drawProp=function(o){
  if(o.k!=='pine'||!o.tree)return _propTrees(o);
  const p=iso(o.x,o.y),s=o.s,v=hash(o.x|0,o.y|0)*3|0,thin=o.tree==='dead'||o.tree==='joshua';
  shadow(p.x,p.y,(thin?11:22)*s,(thin?4:7)*s);
  const near=o.x+o.y>P.x+P.y&&Math.abs(p.x-iso(P.x,P.y).x)<34&&p.y-iso(P.x,P.y).y<80;
  if(near)g.globalAlpha=.45;
  const sway=thin?0:(Math.sin(now*1.7+o.x*.7+o.y*.4)+Math.sin(now*3.1+o.x))*.012*(weather.k==='clear'?1:2.4);
  g.save();g.translate(p.x,p.y);g.transform(1,0,sway,1,0,0);g.drawImage(sprite(o.tree+v,()=>paintPlant(o.tree,v)),-48*s,-100*s,96*s,120*s);g.restore();g.globalAlpha=1;
};
