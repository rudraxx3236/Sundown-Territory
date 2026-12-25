'use strict';
/* Sundown Territory: richer scenery. Every picture is painted once, then only copied to the screen. */

/* ----- finer cactus, rock, brush and pine ----- */
const _plantL=paintPlant;paintPlant=function(k,v){
  _plantL(k,v);
  const H=(i,j=0)=>hash(v*17+i,j,211);
  if(k==='cactus'){
    for(let y=-6;y>-38;y-=4)for(const d of[-5,-1.7,1.7,5]){ell(d,y+(d*d)*.06,.6,.6,'#f4ecc0');line(d,y,d+Math.sign(d)*2,y-1.5,'#e8dcae99',.6)}
    for(let i=0;i<4;i++)ell(H(i)*9-4.5,-6-H(i,1)*30,1.8,2.6,'#3c5c3488');
    for(let i=0;i<9;i++)line(H(i,2)*36-18,2+H(i,3)*5,H(i,2)*36-18+H(i,4)*6-3,-4-H(i,5)*5,i%2?'#7a6a36':'#c8a862',1);
  }else if(k==='rock'){
    for(let i=0;i<6;i++){const y=-22+i*4.4;line(-18+H(i)*6,y,-4+H(i,1)*8,y+2-H(i,2)*4,'#5a3c3055',.8);line(2+H(i,3)*4,y+1,14+H(i,4)*6,y-2,'#3a241c55',.8)}
    for(let i=0;i<22;i++){const x=H(i,5)*40-20,y=-H(i,6)*22;ell(x,y,.8+H(i,7),.6+H(i,8)*.7,i%3?'#d8bc9c66':'#3a241c55')}
    for(let i=0;i<5;i++)blob(-24+H(i,9)*50,3+H(i,10)*5,2+H(i,11)*3,1.6+H(i,11)*2,'#8a6c58');
    for(let i=0;i<12;i++){const x=-20+H(i,12)*44;line(x,6,x+H(i,13)*6-3,-1-H(i,14)*7,i%2?'#6a6a30':'#b0a058',1)}
  }else if(k==='bush'){
    for(let i=0;i<12;i++){const x=H(i)*34-17,y=-5-H(i,1)*18;line(x*.4,y*.4,x,y,'#4a381c',.8);line(x,y,x+H(i,2)*6-3,y-4,'#4a381c',.7)}
    for(let i=0;i<34;i++){const x=H(i,3)*32-16,y=-3-H(i,4)*20;ell(x,y,1.6,1,i%3?'#b8b068':'#e0d898')}
    for(let i=0;i<8;i++)line(H(i,5)*36-18,3,H(i,5)*36-18+H(i,6)*5-2.5,-5-H(i,7)*4,'#8a7a40',1);
  }else{
    for(let i=0;i<6;i++){const y=-10-i*11,w=26-i*3.3;for(let n=0;n<10;n++){const u=(n+.5)/10*2-1,x=u*w*.9,b=y-(1-Math.abs(u))*3+H(i,n)*3;line(x,b-5,x+u*3,b+1,n%2?'#6f9a5c':'#1c301e',.9)}}
    for(let i=0;i<3;i++){const y=-18-H(i,20)*40,x=H(i,21)*16-8;ell(x,y,1.8,3,'#7a4a24')}
    line(-2,-4,-8,2,'#59361f',2);line(2,-4,9,2,'#59361f',2);for(let i=0;i<8;i++)line(H(i,22)*30-15,3,H(i,22)*30-15+H(i,23)*5-2.5,-4-H(i,24)*4,'#4c5e2c',1);
  }
};
sprites.clear();

/* ----- extra plants and finds across the land ----- */
function paintWild(k,v){
  const H=(i,j=0)=>hash(v*13+i,j,223);
  const blades=(n,w,h,a,b,lw=1.3)=>{for(let i=0;i<n;i++){const x=H(i)*w-w/2,t=-h*(.45+H(i,1)*.55),lean=x*.45+H(i,2)*6-3;g.strokeStyle=i%2?a:b;g.lineWidth=lw;g.beginPath();g.moveTo(x*.5,0);g.quadraticCurveTo(x*.7,t*.7,x*.5+lean,t);g.stroke()}};
  if(k==='grass'){blades(26,20,20,'#9a8a44','#d0b870');for(let i=0;i<5;i++)ell(H(i,3)*18-9,-14-H(i,4)*7,1.2,2.4,'#e8d090')}
  else if(k==='flowers'){blades(14,24,11,'#5c7a3c','#7a9450',1);for(let i=0;i<9;i++){const x=H(i,3)*28-14,y=-4-H(i,4)*11,c=[['#e85a70','#f4d040'],['#a878d0','#f4ead0'],['#f08830','#7a3a14']][v];line(x,0,x,y,'#5c7a3c',1);for(let p=0;p<5;p++)ell(x+Math.cos(p*1.256)*2,y+Math.sin(p*1.256)*1.6,1.5,1.3,c[0]);ell(x,y,1.1,1,c[1])}}
  else if(k==='yucca'){for(let i=0;i<22;i++){const a=3.3+i/21*2.8+H(i)*.1,l=16+H(i,1)*10;shape([-2,-4,Math.cos(a)*l,Math.sin(a)*l-4,2,-4],i%2?'#6a8250':'#8aa064','#3c4a28')}if(v){limb(0,-8,1,-46,'#8a7a50',2);for(let i=0;i<14;i++)blob(1+H(i,2)*11-5.5,-46+H(i,3)*16-6,2.4,2.6,'#f0e8cc')}}
  else if(k==='log'){limb(-20,-2,16,-10,'#6a4426',11);line(-18,-6,14,-13,'#9a7048',2);for(let i=0;i<9;i++){const x=-18+i*4;line(x,-4-i*.9,x+3,-1-i*.9,'#3a2412',.9)}blob(17,-10,4.5,5.6,'#c8a068');blob(17,-10,2,2.6,'#a87c48',null);limb(-4,-7,-9,-20,'#6a4426',3);for(const[x,y]of[[-14,3],[6,-2],[12,3]]){line(x,y,x,y-5,'#e8dcc0',2);blob(x,y-5,3.4,2.2,'#c0462c')}}
  else if(k==='stump'){shape([-10,0,-8,-13,8,-13,11,0,15,4,4,1,-3,4,-13,3],'#6a4426');blob(0,-13,8.6,4,'#c8a068');for(const r of[5,2.4]){g.strokeStyle='#8a6436';g.lineWidth=.8;g.beginPath();g.ellipse(0,-13,r,r*.45,0,0,7);g.stroke()}for(let i=0;i<6;i++)line(-7+i*3,-11,-8+i*3,-1,'#3a2412',.8);if(v===1){limb(1,-13,9,-24,'#7a4a24',2);shape([6,-25,13,-29,15,-20,10,-21],'#8a8a94')}}
  else if(k==='bones'){g.lineCap='round';for(let i=0;i<5;i++){g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(-10+i*5,-1,8-Math.abs(i-2),3.3,5.5);g.stroke();g.strokeStyle='#e8dcc0';g.lineWidth=1.6;g.stroke()}limb(-15,0,13,-1,'#e8dcc0',2);blob(17,-5,6,4.6,'#efe6cc');shape([20,-4,27,0,19,-1],'#efe6cc');ell(16,-6,1.4,1.4,INK);for(const d of[-1,1]){line(15,-8,15+d*8,-14,'#c8b890',2.2);line(15+d*8,-14,15+d*7,-18,'#c8b890',1.6)}}
  else if(k==='deadtree'){const br=(x,y,a,l,w)=>{const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;limb(x,y,X,Y,'#7a5c44',w);if(w>2){br(X,Y,a-.55-H(w*7|0,1)*.3,l*.72,w*.66);br(X,Y,a+.5+H(w*5|0,2)*.3,l*.66,w*.62)}};br(0,0,-1.57+(v-1)*.12,26,8);line(-2,-3,-2,-22,'#b09070',1.4);if(v===2){shape([6,-52,11,-57,15,-52,11,-49],'#2a241c');line(15,-52,19,-51,'#e0a020',1.4)}}
  else{/* cattails */blades(14,22,24,'#5c7a3c','#86a056',1.5);for(let i=0;i<6;i++){const x=H(i,3)*20-10,y=-20-H(i,4)*16;line(x*.5,0,x,y,'#6a7a38',1.2);limb(x,y,x+x*.03,y-7,'#7a4a24',3.4);line(x,y-9,x,y-13,'#8a8a50',.9)}}
}
const FLORA=[];
{const towns=TOWNSPOTS,land=(x,y)=>tile[(y|0)*N+(x|0)];
  for(let j=2;j<N-3;j+=3)for(let i=2;i<N-3;i+=3){
    const x=i+hash(i,j,301)*2.6,y=j+hash(i,j,302)*2.6,t=land(x,y),r=hash(i,j,303),v=hash(i,j,304)*3|0;
    if(Math.abs(y-RAIL-.5)<2||[3,4,5,9].includes(t)||!free(x,y,.45))continue;
    if(KEEP.some(([o,r])=>Math.hypot(o.x-x,o.y-y)<Math.min(r,6))||[...SITES,...SCENE,...EXTRAS,...DETAILS].some(o=>Math.abs(o.x-x)<2&&Math.abs(o.y-y)<2))continue;
    const wet=[[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]].some(([a,b])=>land(clamp(x+a,0,N-1),clamp(y+b,0,N-1))===4);
    if(wet){if(r<.7)FLORA.push({k:'cattail',x,y,v});continue}
    if(r>.46||towns.some(o=>Math.hypot(o.x-x,o.y-y)<11))continue;
    const green=t===2||t===7,snow=t===6;
    const pool=snow?['stump','deadtree','log','bones']:green?['grass','flowers','flowers','stump','log','grass']:['grass','grass','yucca','bones','deadtree','grass','flowers'];
    FLORA.push({k:pool[hash(i,j,305)*pool.length|0],x,y,v});
  }
}
ITEMS.push((items,depth,vis)=>{
  const hw=W/Z/2+60,hh=H/Z/2;
  for(const o of FLORA){
    const p=o.p||(o.p=iso(o.x,o.y));
    if(Math.abs(p.x-cam.x)>hw||p.y<cam.y-hh-20||p.y>cam.y+hh+90)continue;
    items.push({k:o.x+o.y,f:()=>g.drawImage(sprite('w_'+o.k+o.v,()=>paintWild(o.k,o.v)),p.x-48,p.y-100,96,120)});
  }
});
