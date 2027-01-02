'use strict';
/* Sundown Territory: true all-direction figures. Bodies are posed in 3D (forward, right, height) and projected. */
function rig(e,x,y,face){
  if(e._a===undefined){e._a=face;e._at=now}
  const dt=Math.max(0,now-e._at);e._at=now;
  e._a+=Math.atan2(Math.sin(face-e._a),Math.cos(face-e._a))*Math.min(1,dt*14);
  const c=Math.cos(e._a),s=Math.sin(e._a),list=[];
  const at=(f,r,h)=>{const wx=c*f-s*r,wy=s*f+c*r;return{x:x+(wx-wy)*.707,y:y+(wx+wy)*.354-h,d:wx+wy}};
  return{at,front:(c+s)*.707,add:(d,fn)=>list.push([d,fn]),
    bone(a,b,col,w,bias=0){list.push([(a.d+b.d)/2+bias,()=>limb(a.x,a.y,b.x,b.y,col,w)])},
    draw(){list.sort((a,b)=>a[0]-b[0]);for(const i of list)i[1]()}};
}
function hull(p){
  p=p.slice().sort((a,b)=>a.x-b.x||a.y-b.y);const turn=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x),half=q=>{const h=[];for(const v of q){while(h.length>1&&turn(h[h.length-2],h[h.length-1],v)<=0)h.pop();h.push(v)}h.pop();return h};
  return half(p).concat(half(p.slice().reverse())).flatMap(v=>[v.x,v.y]);
}
function gait(e){
  if(e._w===undefined){e._w=e.walk;e._m=0;e._t=now;e._p=hash(e.home?e.home.x*9|0:1,e.home?e.home.y*9|0:2)*9}
  if(now>e._t){const mv=Math.abs(e.walk-e._w)>.01?1:0;e._m+=(mv-e._m)*Math.min(1,(now-e._t)*9);e._w=e.walk;e._t=now}
  return e._m;
}

/* ----- what a free arm does when someone is busy: elbow, hand and anything held ----- */
function actArm(act,ap,side,at,bob){
  const turn=ap/8*6.283,sway=Math.sin(turn),up=(1-Math.cos(turn))/2;
  if(act==='wave')return side<0?[at(1,-15,32+bob),at(1,-14+Math.sin(turn*2)*4,45+bob)]:null;
  if(act==='tip')return side<0?[at(5,-12,30+bob),at(7,-5,38+up*5+bob)]:null;
  if(act==='hands')return[at(0,side*13,33+bob),at(2,side*11,46+bob+sway)];
  if(act==='hips')return[at(-1,side*14,24+bob),at(1,side*8,18+bob)];
  if(act==='cross')return[at(3,side*10,23+bob),at(8,-side*4,25+bob+side)];
  if(act==='talk')return side>0?[at(4,11,23+bob+up*2),at(9+up*3,7+sway*3,24+up*10+bob)]:null;
  if(act==='sweep'){const h=at(10+sway*2,side*2+sway*4,(side>0?27:18)+bob);
    return[at(4,side*10,(side>0?27:22)+bob),h,side>0?hd=>{const e=at(19,sway*11,2);line(hd.x,hd.y,e.x,e.y,'#8a6436',2);for(let i=-3;i<=3;i++){const b=at(20+Math.abs(i)*.3,sway*11+i*2,-2-Math.max(0,-Math.cos(turn)));line(e.x,e.y-1,b.x,b.y,i%2?'#d8b060':'#a8843c',1.4)}}:null]}
  if(act==='drink'){const q=clamp(up*1.8-.4,0,1);return side>0?[at(6,11,24+bob+q*3),at(9-q,3-q,23+q*13+bob),h=>{g.save();g.translate(h.x,h.y);g.rotate(-q*.7);shape([-3,-5,3,-5,2.5,2,-2.5,2],'#b8a890');line(-3,-4,3,-4,'#f4ecd8',2);g.restore()}]:null}
  if(act==='smoke'){const q=clamp(up*1.9-.3,0,1);return side>0?[at(5,11,21+bob+q*4),at(9-q*2,5-q*2,23+q*12+bob),h=>{line(h.x,h.y,h.x-4,h.y-2,'#3a2414',1.6);blob(h.x+1,h.y-1,2,2.2,'#5a3418',null);if(q>.8)ell(h.x+1.5,h.y-2,1,.8,'#ff9030')}]:null}
  if(act==='hammer'){ /* a slow lift and a quick blow */
    const F=[13,11,8,6,5,7,14,13][ap],Z=[22,28,35,42,47,40,21,24][ap],TF=[23,19,9,1,-2,13,24,23][ap],TZ=[19,33,46,54,56,50,18,22][ap];
    return side>0?[at(3+F*.1,13,24+Z*.25+bob),at(F,8,Z+bob),h=>{const t=at(TF,7,TZ+bob);line(h.x,h.y,t.x,t.y,'#6a4420',2.4);line(t.x-4,t.y-2,t.x+4,t.y+2,'#6a6a74',5)}]:null}
  return null;
}

/* ----- what you do with your own hands: e.emo is {k:what, u:how far through, 0 to 1} ----- */
const KNEEL={pick:9,dig:8,stab:5,yield:9};
function emoPose(e){
  const m=e.emo;if(!m)return{drop:0,lean:0};
  const env=clamp(Math.min(m.u*4,(1-m.u)*4),0,1),u=m.u;
  return{drop:(KNEEL[m.k]||0)*env,lean:m.k==='pick'||m.k==='dig'?7*env:m.k==='stab'?9*Math.sin(u*3.14):m.k==='throw'?(u<.45?-4*u/.45:8*Math.sin((u-.45)/.55*3.14)-4*(1-u)/.55):m.k==='cast'?(u<.4?-3:3)*env:0};
}
function emoArm(e,side,at,bob){
  const m=e.emo,u=m.u,k=m.k,env=clamp(Math.min(u*4,(1-u)*4),0,1),mix=(a,b,t)=>at(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t+bob),
    rest=[0,side*10,16],elbow=[1,side*10,23];
  const to=(el,hd,prop,t=env)=>[mix(elbow,el,t),mix(rest,hd,t),prop];
  if(k==='drink'||k==='whisk'||k==='coffee'||k==='eat'||k==='smoke'){
    if(side<0)return null;
    const chew=k==='eat'?Math.max(0,Math.sin(u*19))*4:k==='coffee'?Math.sin(u*9)*1.5:0,hi=k==='smoke'?Math.sin(clamp(u*1.6,0,1)*3.14):1;
    return to([6,11,26+hi*3],[7,2,28+hi*9-chew],h=>{
      if(k==='drink'||k==='whisk'){g.save();g.translate(h.x,h.y);g.rotate(-.8*env);shape([-2.6,-7,2.6,-7,2.6,3,-2.6,3],k==='drink'?'#c8382a':'#9a6a20');shape([-1.1,-10.5,1.1,-10.5,1.1,-7,-1.1,-7],'#d8c8a0');line(-1.4,-5,-1.4,1,'#fff8',1);g.restore()}
      else if(k==='coffee'){shape([h.x-3.5,h.y-4,h.x+3.5,h.y-4,h.x+3,h.y+2,h.x-3,h.y+2],'#d8d0c0');line(h.x-3,h.y-4,h.x+3,h.y-4,'#4a2a14',1.6);ell(h.x+Math.sin(now*5),h.y-8,1.6,2.4,'#fff6')}
      else if(k==='eat'){line(h.x,h.y,h.x+4,h.y-3,'#f0e6d0',2);blob(h.x+6,h.y-4.5,3.6,3,'#a84a28')}
      else{line(h.x,h.y,h.x+5,h.y-2,'#e8e0d0',1.6);ell(h.x+5.4,h.y-2.2,1.2,1.2,'#ff8a20')}
    });
  }
  if(k==='yield')return[at(1,side*14,33+bob),at(3,side*13,48+bob+Math.sin(now*7+side)*.8),null];
  if(k==='pick'){const tug=Math.sin(clamp((u-.4)*4,0,1)*3.14)*5;
    return side>0?to([10,9,17],[14,4,5+tug],u>.5?h=>{line(h.x,h.y,h.x+1,h.y-7,'#4a7a2a',1.4);ell(h.x+1,h.y-7,2.2,2.2,'#f4ecc0')}:null):to([6,-9,16],[9,-4,11])}
  if(k==='dig'){const s=Math.sin(u*19)*4;
    return to([7,side*8,20],[12+s*.6,side*3,(side>0?17:12)+s],side>0?h=>{const t=at(21+s,0,Math.max(1,3+s));line(h.x,h.y,t.x,t.y,'#7a5228',2.4);shape([t.x-4,t.y-2,t.x+4,t.y-2,t.x+2.5,t.y+4,t.x-2.5,t.y+4],'#8a8a92');if(s<-2)for(let i=0;i<4;i++)ell(t.x+i*3-4,t.y-6-i%2*4,1.4,1.4,'#8a5a30')}:null)}
  if(k==='stab'){if(side<0)return to([10,-7,28],[17,-4,31]);
    const t=u<.4?u/.4:1,x=u<.4?-2+t*2:clamp((u-.4)*6,0,1)*18;
    return to([2+x*.4,11,30],[x+2,6,30],h=>{const b=at(x+13,5,29+bob);line(h.x,h.y,(h.x*2+b.x)/3,(h.y*2+b.y)/3,'#4a2a14',3);line((h.x*2+b.x)/3,(h.y*2+b.y)/3,b.x,b.y,'#e8eef8',2.2)})}
  if(k==='throw'){if(side<0)return to([9,-10,30],[16,-8,33]);
    const w=clamp(u/.45,0,1),r=clamp((u-.45)/.3,0,1),f=-10*w+26*r,h=30+18*w-22*r*r;
    return to([f*.4,13,34+w*6-r*8],[f,9,h],u<.55?q=>{limb(q.x,q.y+2,q.x-2,q.y-9,'#c83222',3.6);line(q.x-2,q.y-9,q.x-1,q.y-13,'#d8c8a0',1);ell(q.x-1,q.y-14,2,2,'#ffd040')}:null)}
  if(k==='lasso'){if(side<0)return to([5,-10,24],[10,-7,23]);
    const a=u*19,spin=u<.65,hx=3+Math.cos(a)*3,hy=10+Math.sin(a)*3;
    return to([1,13,40],spin?[hx,hy,49]:[16,8,34],h=>{g.strokeStyle='#d8b070';g.lineWidth=1.8;g.beginPath();
      if(spin)g.ellipse(h.x+Math.cos(a)*5,h.y-6,15,6,0,0,7);else{const t=at(18+(u-.65)*90,4,26+bob);g.moveTo(h.x,h.y);g.quadraticCurveTo((h.x+t.x)/2,h.y-12,t.x,t.y);g.moveTo(t.x+9,t.y);g.ellipse(t.x,t.y,9,5,0,0,7)}g.stroke()})}
  if(k==='draw'){return side>0?to([0,11,24],[u<.5?1:13,9,u<.5?17:27],h=>{if(u>.35)limb(h.x,h.y,h.x+(at(20,9,27).x-at(13,9,27).x),h.y+(at(20,9,27).y-at(13,9,27).y),'#3a3a44',2.6)},1):null}
  if(k==='cast'||k==='fish'){const swing=k==='cast'?(u<.45?-u/.45:-1+clamp((u-.45)/.25,0,1)*1):0,tug=k==='fish'&&m.bite?Math.sin(now*30)*2.5:Math.sin(now*2)*.6;
    return[at(5,side*9,23+bob),at(side>0?11:8,side*2,(side>0?26:20)+bob-swing*8),side>0?h=>{const t=at(30+swing*34,3,46+bob+tug-Math.abs(swing)*4);g.strokeStyle='#6a4420';g.lineWidth=2;g.beginPath();g.moveTo(h.x,h.y);g.quadraticCurveTo((h.x+t.x)/2,(h.y+t.y)/2-5,t.x,t.y+(m.bite?4:0));g.stroke();ell(h.x+1,h.y+2,2,2,'#8a8a92');
      /* remembered so the fishing line can start at the tip */
      e.rod={x:t.x,y:t.y+(m.bite?4:0)}}:null];
  }
  return null;
}

/* ----- people ----- */
const WOMEN=/^(Birdie|Dora|Fern|Ida|Kate|Mabel|Opal|Pearl|Sadie|Sadie Mae|Una|Willa|Hazel|Minnie|Ruth|Silvie|Bess|Hattie|Mae|Marge|Ada|Nell|Rosa|Tess|Vera|Perl|Ines|Lil|Clara|June|Lottie|Etta)( |$)|^(Mrs|Widow|Miss|Ma|Aunt|Granny) /;
drawMan=function(e,x,y,coat,hat,seated){
  if(e===P){coat=COATS[P.coat][1];hat=HATS[P.hatc][1]}
  const amp=seated?0:gait(e),run=e===P?(e.run||0):e.run?1:e.alert?.4:0,breath=Math.sin(now*2.2+(e._p||0))*.7*(1-amp),emo=emoPose(e),bob=seated?0:Math.abs(Math.cos(e.walk))*(2.2+1.8*run)*amp-breath-emo.drop;
  const k=rig(e,x,y,e.face);let at=k.at;const hurt=e.hurt>0,c=hurt?'#ffffff':coat,dk=hurt?'#ddd':shade(coat,-.28),hh=hurt?'#fff':hat;
  const kick=Math.max(0,(e.kick||0)-now)*40,armed=e===P||(foes.includes(e)&&e.alert);
  if(!seated&&!e.tumble)shadow(x,y,11,5);
  const her=e!==P&&e.name&&WOMEN.test(e.name)&&!seated,look=Math.floor((e._p||0)*7)%6;
  /* townsfolk differ in skin, trousers and hat; you, the law and story people keep theirs */
  const v=e===P||e.story||e.law||e.keep?0:Math.floor((e._p||0)*13)%12,
    tone=hurt?'#fff':['#dca878','#dca878','#c48a5c','#a06a44','#e8b890','#7c4e32'][v%6],
    legs=[['#33384a','#434a60'],['#4a3624','#5e4630'],['#2e2a28','#403a36'],['#6e5a3e','#86704e'],['#4a4c50','#5e6166'],['#3c4430','#50593e']][v%6===0?0:(v+2)%6],
    lid=her?0:[0,0,1,0,2,0,3,0,1,0,2,0][v];
  const skin=tone;
  for(const[side,ph,col]of[[-1,0,legs[0]],[1,Math.PI,legs[1]]]){
    let hip,knee,foot,toe;
    if(e.tumble){hip=at(-1,side*4,15);knee=at(9,side*5,23);foot=at(3,side*5,10);toe=at(8,side*5,9)}
    else if(seated){hip=at(0,side*4,15);knee=at(7,side*11,8);foot=at(5,side*12,-6);toe=at(10,side*12,-7)}
    else{const t=e.walk+ph,f=Math.sin(t)*(8+4.5*run)*amp,l=Math.max(0,Math.cos(t))*(5+5*run)*amp;hip=at(0,side*3.8,15+bob);foot=at(f,side*4,2+l);knee=at(f*.5+2+l*.5+emo.drop*(side<0?.9:.3),side*3.9,Math.max(2,(15+bob+2+l)/2));toe=at(f+5,side*4,1+l)}
    k.add((hip.d+foot.d)/2-3,()=>{limb(hip.x,hip.y,knee.x,knee.y,col,5.8);limb(knee.x,knee.y,foot.x,foot.y,col,4.9);
      line(hip.x-1.6,hip.y,knee.x-1.5,knee.y,'#c8d0e82a',.8);line(knee.x+1.5,knee.y,foot.x+1.3,foot.y,'#1c0c0444',.9);limb(foot.x,foot.y,toe.x,toe.y,'#4a2a16',4.5);
      line(foot.x,foot.y,(foot.x+knee.x)/2,(foot.y+knee.y)/2,'#5a3418',4.8);line(hip.x,hip.y,knee.x,knee.y,'#ffffff22',1);
      ell(foot.x,foot.y+1.2,1.6,1.3,'#1c0e06');{const mx=(foot.x+knee.x)/2,my=(foot.y+knee.y)/2;line(mx-2.4,my,mx+2.4,my+.3,'#b07840',.9);line(foot.x-1.2,foot.y-.5,mx-1.2,my+1,'#e0a86a55',.7)}if(!her&&(e===P||look<3)){const hx=foot.x-(toe.x-foot.x)*.45,hy=foot.y-(toe.y-foot.y)*.45;line(foot.x,foot.y,hx,hy,'#b8a060',.8);ell(hx,hy,1.2,1.2,'#e8d890');ell(hx,hy,.4,.4,INK)}
      line(toe.x,toe.y+1.6,foot.x,foot.y+2,'#1c0e06',1);ell(toe.x,toe.y-.8,.8,.6,'#c89060');
      if(!her&&look===5){ell(knee.x,knee.y,2,2.2,'#6a5a44');line(knee.x-1.6,knee.y-1.6,knee.x+1.6,knee.y+1.6,'#2a1c10',.5)}
      else line(knee.x-1.8,knee.y,knee.x+1.6,knee.y+.6,'#1c0c0455',.8)});
  }
  /* from the hips up: lean into the stride, flinch when hit, shift weight when standing */
  {const low=at,lean=seated?0:(1.2+5*run)*amp-(hurt?3.5:0)+emo.lean,sway=seated?0:Math.sin(now*.7+(e._p||0))*.9*(1-amp);
    at=(f,r,h)=>{const u=clamp((h-15)/24,0,1.25);return low(f+lean*u,r+sway*u,h)}}
  const box3=(df,w,h0,h1,w1)=>[-df,df].flatMap(f=>[at(f,-w,h0+bob),at(f,w,h0+bob),at(f,-w1,h1+bob),at(f,w1,h1+bob)]);
  k.add(0,()=>{
    if((e._p||0)>3.5&&!seated){const sway=Math.sin(e.walk)*2*amp;shape(hull([-5.6,5.6].flatMap(f=>[at(f,-7.4,17+bob),at(f,7.4,17+bob),at(f-1-sway,-8.4,5+bob),at(f-1-sway,8.4,5+bob)])),dk)}
    if(her){const sway=Math.sin(e.walk*2)*2*amp;
      shape(hull([...[-5,5].flatMap(f=>[at(f,-6.4,19+bob),at(f,6.4,19+bob)]),...[-9,8].flatMap(f=>[at(f-sway,-10,2),at(f+sway,10,2)])]),dk);
      for(const r of[-6,-2,2,6]){const u=at(5.4,r*.7,18+bob),v=at(7.6+sway*(r>0?1:-1),r*1.3,3);if(k.front>-.2)line(u.x,u.y,v.x,v.y,'#1c0c0455',1)}}
    {const tier=(df,w,h)=>[-df,df].flatMap(q=>[at(q,-w,h+bob),at(q,w,h+bob)]);
      shape(hull([...tier(7.3,7.6,13),...tier(6.2,7.2,19),...tier(8,9.3,28),...tier(6.4,8.6,32.5),...tier(3.8,5.6,35)]),c);
      /* light falls from the left, so the coat rounds off into shade on the right */
      const m=at(0,0,23+bob);g.save();g.clip();g.fillStyle='#1a080438';g.fillRect(m.x+2,m.y-22,20,40);g.fillStyle='#1a080422';g.fillRect(m.x-22,m.y+4,44,14);g.fillStyle='#ffe6b82a';g.fillRect(m.x-7,m.y-22,4,30);g.restore()}
    if(her&&k.front>.15){const q=(r,h)=>{const p=at(6.5,r,h+bob);return[p.x,p.y]};shape([...q(-4,17),...q(4,17),...q(5.5,6),...q(-5.5,6)],hurt?'#eee':'#e6dcc4',null)}
    else if(!her&&k.front>.15&&look===4)for(const r of[-4,4]){const u=at(6.6,r,32+bob),v=at(6.6,r,17+bob);line(u.x,u.y,v.x,v.y,'#3a2210',1.8);ell(v.x,v.y,1.2,1.2,'#d8c080')}
    if(look===1&&!her){const u=at(k.front>0?6.6:-6.6,-6,31+bob),v=at(k.front>0?6.6:-6.6,7,18+bob);line(u.x,u.y,v.x,v.y,'#4a2a14',2);const s=at(0,9,16+bob);blob(s.x,s.y,4,3.8,'#7a5230')}
    if(look===2){const p=at(k.front>0?6.5:-6.5,3,21+bob);shape([p.x-2,p.y-2,p.x+2,p.y-2,p.x+2,p.y+2,p.x-2,p.y+2],shade(coat,.3),null);line(p.x-2,p.y-2,p.x+2,p.y+2,'#2a160c88',.7)}
    shape(hull([-6.4,6.4].flatMap(f=>[at(f,-7.2,14+bob),at(f,7.2,14+bob),at(f,-7.3,17+bob),at(f,7.3,17+bob)])),'#4a2a16',null);
    {const hip=at(0,8,15+bob),low=at(.5,8.6,8+bob);if(armed||e===P){limb(hip.x,hip.y,low.x,low.y,'#3a2010',4);ell(hip.x,hip.y-1,1.6,1.6,'#2a2a30')}
      for(const r of[-1,1]){const u=at(2,r*8.2,32+bob),v=at(2,r*7,21+bob);line(u.x,u.y,v.x,v.y,hurt?'#fff':shade(coat,.22),1)}}
    if(k.front>.15){const q=(r,h)=>{const p=at(6.4,r,h+bob);return[p.x,p.y]};
      shape([...q(-3,33),...q(3,33),...q(0,19)],'#e8dcc0',null);for(let i=0;i<3;i++){const p=at(6.6,0,29-i*4+bob);ell(p.x,p.y,.9,.9,'#e8c860')}
      const b=at(6.8,0,15.5+bob);shape([b.x-2.5,b.y-2,b.x+2.5,b.y-2,b.x+2.5,b.y+2,b.x-2.5,b.y+2],'#e0b84a');
      shape([...q(-4.5,34),...q(4.5,34),...q(0,28)],e===P?'#d8a028':e.kind?'#b0281c':'#8a3a30');
      if(e.law){const s=at(6.6,-4,28+bob);ell(s.x,s.y,2.5,2.5,'#ffd85a')}
    }else if(k.front<-.15){const a=at(-6.4,0,32+bob),b=at(-6.4,0,15+bob);line(a.x,a.y,b.x,b.y,shade(coat,-.4),1.5);
      if(e===P||e.kind){const s=at(-5,-5,31+bob),t=at(-5,5,16+bob);line(s.x,s.y,t.x,t.y,'#5a3418',3);for(let i=1;i<5;i++)ell(s.x+(t.x-s.x)*i/5,s.y+(t.y-s.y)*i/5,1,1,'#e0b84a')}}
    /* clothes and gear */
    {const hs=hurt?'#eee':shade(coat,-.45),front=k.front>.15,back=k.front<-.15;
      if(!hurt){const lt=shade(coat,.2),fc=front?6.9:-6.9;
        for(const r of[-1,1]){const u=at(1,r*4.6,34.4+bob),v=at(1,r*8.3,30.6+bob);line(u.x,u.y,v.x,v.y,lt,1.1);
          const a=at(r*1.5,r*8.4,24+bob),b=at(r*3.5,r*7.6,21.5+bob);line(a.x,a.y,b.x,b.y,hs,.8)}
        if(front){for(const r of[-4.6,4.6]){const p=at(6.7,r,22.6+bob);ell(p.x,p.y,.6,.6,'#d8c080')}
          const u=at(6.6,0,19+bob),v=at(6.6,0,13+bob);line(u.x,u.y,v.x,v.y,hs,.9)}
        for(let r=-5;r<=5;r+=2.5){const p=at(fc,r,13.8+bob),q=at(fc,r+1.2,13.8+bob);if(front||back)line(p.x,p.y,q.x,q.y,lt,.6)}}
      if(!her&&front&&(look===0||look===3))for(const r of[-3.6,3.6]){const u=at(6.7,r,33+bob),v=at(6.7,r*.85,17+bob);line(u.x,u.y,v.x,v.y,'#5a2a18',1.3);ell(v.x,v.y,.8,.8,'#d8c080')}
      if(front){for(const r of[-4.6,4.6]){const u=at(6.6,r,24+bob),v=at(6.6,r*.45,24+bob);line(u.x,u.y,v.x,v.y,hs,.9)}
        const c1=at(6.3,-4.4,33.4+bob),c2=at(6.5,-1.5,30.5+bob),c3=at(6.5,1.5,30.5+bob),c4=at(6.3,4.4,33.4+bob);line(c1.x,c1.y,c2.x,c2.y,'#f4ead4',1.3);line(c3.x,c3.y,c4.x,c4.y,'#f4ead4',1.3)}
      if(e===P||e.kind)for(let i=-3;i<=3;i++){const p=at(front?6.8:-6.8,i*1.9,15.8+bob);if(front||back)line(p.x,p.y-1.6,p.x,p.y+1.4,'#e8c860',1)}
      if(e===P||look===2||look===5){const p=at(-1,-8.4,14+bob),q=at(3,-8.4,14+bob);shape([p.x,p.y-2,q.x,q.y-2,q.x,q.y+3,p.x,p.y+3],'#7a4a24');ell((p.x+q.x)/2,(p.y+q.y)/2,.7,.7,'#e8c060')}
      if(her&&look===5){const a=at(1,-9,32+bob),b=at(1,9,32+bob),d=at(front?7:-7,0,20+bob);shape([a.x,a.y,b.x,b.y,d.x,d.y],'#8a6a5a');for(let t=0;t<=1;t+=.2)line(a.x+(d.x-a.x)*t,a.y+(d.y-a.y)*t,a.x+(d.x-a.x)*t,a.y+(d.y-a.y)*t+2,'#d8c0a0',.7)}
      if(her&&front)for(let i=-4;i<=4;i+=2){const p=at(7,i,15+bob);ell(p.x,p.y,.7,.7,'#f4ead4')}
    }
    const wind=seated&&e===P?clamp(((horse._spd||0)-3)/5,0,1):amp;
    if(wind>.2){const fl=Math.sin(now*14+(e._p||0))*2,a=at(-4,-6,19+bob),b=at(-4,6,19+bob),d=at(-11-wind*(4+6*run),0,9+fl+run*5+(seated?wind*7:0));shape([a.x,a.y,b.x,b.y,d.x,d.y],dk)}
  });
  const act=amp<.2&&!seated?e.act:'',ap=e.ap||0;
  const raise=e===P?(e.raise||0):1,loading=e===P&&e.reload>0;
  for(const side of[-1,1]){
    const sh=at(seated?0:-side*Math.sin(e.walk)*(1.4+run)*amp,side*8.5,30+bob);let el,hd,gunTip,stock,prop;
    const pose=act&&!(armed&&side>0&&e!==P)&&!(e===P&&(side>0||raise>.03))?actArm(act,ap,side,at,bob):null;
    /* where an empty hand hangs or swings */
    const sw=Math.sin(e.walk+(side<0?Math.PI:0))*(7+5*run)*amp,
      hang=e.tumble?[[5,side*10,27],[10,side*6,21]]:seated?[[5,side*8,23],[12,side*4,20]]:[[sw*.45-run*amp,side*10.5,22+bob+run*amp*2],[sw+run*amp*3,side*(10-run*amp*2),15+bob+Math.abs(sw)*.3+run*amp*7]];
    const long=(e===P&&P.weapon)||e.kind==='rifle'||e.kind==='shotgun';
    const own=e.emo?emoArm(e,side,at,bob):null;
    if(own)[el,hd,prop]=own;
    else if(loading){
      el=at(5,side*9,23+bob);hd=side>0?at(11,3,23+bob):at(10,-1,21+bob+Math.sin(now*19)*1.8);
      if(side>0){gunTip=at(long?26:18,-3,16+bob);if(long)stock=at(4,7,26+bob)}
    }else if(pose)[el,hd,prop]=pose;
    else if(armed&&side>0&&raise>.03){
      /* the gun comes up from the hip as you get ready, and sinks again afterwards */
      const u=raise*raise*(3-2*raise),mix=(a,b)=>a.map((v,i)=>v+(b[i]-v)*u),reach=long?19:9;
      const E=mix(hang[0],[7-kick*.5,8,25+bob]),H=mix(hang[1],[15-kick,4,26+bob+kick*.5]);
      el=at(...E);hd=at(...H);
      if(u>.25){gunTip=at(H[0]+reach*u,H[1]-.5,H[2]+1-reach*(1-u)*.8+kick*.5);if(long)stock=at(...mix(hang[0],[5,6,24+bob]))}
    }else{el=at(...hang[0]);hd=at(...hang[1])}
    k.add((sh.d+hd.d)/2+(Math.abs(side*c.length)?0:0),()=>{limb(sh.x,sh.y,el.x,el.y,side<0?dk:c,4.6);limb(el.x,el.y,hd.x,hd.y,side<0?dk:c,4);
      if(!hurt){const cl=shade(coat,side<0?-.1:.15);line(sh.x-1,sh.y-.6,el.x-1,el.y-.6,cl,.9);line(el.x-1.8,el.y-.8,el.x+1.6,el.y+1,'#1c0c0455',.8)}
      if(gunTip){if(stock)limb(stock.x,stock.y,hd.x,hd.y,'#7a4a24',3.5);limb(hd.x,hd.y,gunTip.x,gunTip.y,'#3a3a44',2.6)}blob(hd.x,hd.y,2.3,2.3,skin);ell(hd.x+1.6,hd.y-.6,.9,.7,skin);ell(hd.x+(el.x-hd.x)*.28,hd.y+(el.y-hd.y)*.28,2.4,1.5,side<0?'#3a2418':'#e8dcc0');if(prop)prop(hd)});
  }
  const head=at(0,0,39+bob);
  const turn=act==='look'?Math.sin(ap/8*6.283)*.75:0,tc=Math.cos(turn),ts=Math.sin(turn),body=at;
  const faceAt=turn?(f,r,h)=>body(f*tc-r*ts,f*ts+r*tc,h):body;
  k.add(.6,()=>{const at=faceAt;
    if(!hurt){const n0=body(0,0,32.5+bob),n1=body(0,0,36+bob);line(n0.x,n0.y,n1.x,n1.y,shade(skin,-.16),4.4)}
    if(her&&(look===1||look===3)){const b=body(-6,3,36+bob);if(b.d<head.d){const s=b.x<head.x?-1:1,hair=['#4a2814','#1e120a','#a86a30','#7a4a20','#c8a060','#8a8078'][look];for(let i=0;i<4;i++)blob(head.x+s*(5.6+i*.2),head.y+1+i*3.2,2.1-i*.25,2-i*.2,hair)}}
    blob(head.x,head.y,6,6.5,skin);
    if(!hurt){ /* a shaded cheek and jaw on the side away from the light */
      g.save();g.beginPath();g.ellipse(head.x,head.y,5.4,5.9,0,0,7);g.clip();ell(head.x+5,head.y+2.4,4.2,6,'#8a3a1c40');ell(head.x-2.6,head.y-.4,2.6,2.6,'#fff0d830');g.restore()}
    const nose=at(6.2,0,37.5+bob),masked=e.kind==='bomber'||(e.story&&e.kind==='pistol');
    if(k.front<-.3){const p=at(-1.5,0,38+bob);blob(p.x,p.y,5.6,5,'#3a2212',null)}
    else{
      for(const r of[-2.4,2.4]){const p=at(5,r,38.6+bob);if(p.d>head.d){ell(p.x,p.y,1.7,1.5,'#f4ead8');ell(p.x+.3,p.y+.1,.9,1.1,INK);line(p.x-1.8,p.y-2,p.x+1.6,p.y-2.3,her?'#6a3a1e':'#3a2212',.9)}}
      if(nose.d>head.d-3){
        if(masked){const a=at(4,-5,38+bob),b=at(5.5,0,38.5+bob),d=at(4,5,38+bob),t=at(5,0,31+bob);shape([a.x,a.y,b.x,b.y,d.x,d.y,t.x,t.y],'#7a1c14')}
        else{blob(nose.x,nose.y,1.6,1.6,shade(skin,-.12),null);ell(nose.x-.5,nose.y-.5,.6,.6,'#ffe8cc');if(foes.includes(e)||(e._p||0)<4.5){const a=at(5.5,-3,36.5+bob),b=at(5.5,3,36.5+bob);if(!her){line(a.x,a.y,b.x,b.y,'#3a2212',1.6);if(look>=4){const t=at(5,0,30.5+bob);shape([a.x,a.y+1,b.x,b.y+1,t.x,t.y],look===5?'#b8aca0':'#5a3418',null)}}}
        const m1=at(6,-1.6,34.6+bob),m2=at(6,1.6,34.6+bob);if(!masked){line(m1.x,m1.y,m2.x,m2.y,her?'#a83a30':'#8a4a34',1);const m3=at(6,0,33.4+bob);ell(m3.x,m3.y,1.1,.5,her?'#e0706088':'#f4c8a088')}}}
    }
    if(k.front>.2){
      if(look===2&&!masked){const a=at(6.2,-2.5,38.6+bob),b=at(6.2,2.5,38.6+bob);g.strokeStyle='#5a4a3a';g.lineWidth=.7;for(const p of[a,b]){g.beginPath();g.arc(p.x,p.y,2.1,0,7);g.stroke()}line(a.x+2,a.y,b.x-2,b.y,'#5a4a3a',.6)}
      if(her)for(const r of[-4,4]){const p=at(5,r,36+bob);ell(p.x,p.y,1.3,.9,'#e8807066')}
      else if(look===3)for(const r of[-3.6,-2.4,2.6,3.8]){const p=at(5.4,r,36.4+bob);ell(p.x,p.y,.45,.45,'#8a4a2a')}
    }
    for(const r of[-1,1]){const p=at(-1,r*5.4,38+bob);if(p.d>head.d-4){if(her)ell(p.x,p.y+4,.9,1.2,'#f0d060');ell(p.x,p.y,1.5,2.2,'#4a2c18');ell(p.x,p.y+1.6,1,1.2,'#c89060')}}
    const hx=head.x,hy=head.y;
    if(!hurt&&k.front>-.3){ /* the hat brim shades the brow, and each eye keeps a glint */
      ell(hx,hy-2.4,5.4,1.5,'#3a140438');for(const r of[-2.4,2.4]){const p=at(5,r,38.6+bob);if(p.d>head.d)ell(p.x+.7,p.y-.5,.42,.42,'#fff')}}
    if(!her&&!hurt){const hair=['#4a2814','#1e120a','#7a5230','#5a3418','#3a2212','#8a8078'][look];
      for(const r of[-1,1]){const p=at(1.5,r*5.4,39+bob);if(p.d>head.d-3){line(p.x,p.y-2.4,p.x,p.y+.2,hair,1.1)}}}
    if(her){const hair=['#4a2814','#1e120a','#a86a30','#7a4a20','#c8a060','#8a8078'][look],bun=at(-5.5,0,42+bob);
      blob(bun.x,bun.y,3.6,3.4,hair);shape([hx-6.6,hy-1,hx-6,hy-7,hx,hy-9,hx+6,hy-7,hx+6.6,hy-1,hx+3.5,hy-4,hx,hy-3,hx-3.5,hy-4],hair,null);
      blob(hx,hy-7.5,10,3,hh);blob(hx,hy-10,5.5,3.4,hh);line(hx-5,hy-8.4,hx+5,hy-8.4,'#a8321e',2);ell(hx+5,hy-9,1.8,1.8,'#e8a0a8');
      for(let i=0;i<5;i++)ell(hx+5+Math.cos(i*1.26)*2.2,hy-9+Math.sin(i*1.26)*1.8,1,.9,'#f4c0c8');ell(hx+5,hy-9,.9,.9,'#f0d040');
      if((look===1||look===3)&&at(-6,3,36+bob).d>=head.d){const b=at(-6,3,36+bob);for(let i=0;i<4;i++)blob(b.x+i*.3,b.y+i*3.2,2.1-i*.25,2-i*.2,hair)}
      return}
    if(lid){
      if(lid===1){ /* bowler */
        blob(hx,hy-5.4,9.4,2.8,hh);shape([hx-6,hy-5.5,hx-6,hy-9.5,hx-3.6,hy-13,hx,hy-14,hx+3.6,hy-13,hx+6,hy-9.5,hx+6,hy-5.5],hh);line(hx-6,hy-7.4,hx+6,hy-7.4,shade(hat,-.45),1.8)}
      else if(lid===2){ /* flat cap, peak towards the way they face */
        const n=at(9,0,44+bob),s=clamp(n.x-hx,-7,7);blob(hx+s*.8,hy-4.6,6,1.9,shade(hat,-.2));shape([hx-6.8,hy-4.4,hx-6.6,hy-8,hx-2,hy-10.6,hx+4,hy-10,hx+6.8,hy-7,hx+6.8,hy-4.4],hh);line(hx-5,hy-6,hx+5,hy-6.4,shade(hat,.28),.8)}
      else{ /* wide straw hat */
        const st='#d2ae62';blob(hx,hy-5,15.5,4.8,st);shape([hx-6.4,hy-5.4,hx-5.4,hy-11.4,hx,hy-12.6,hx+5.4,hy-11.4,hx+6.4,hy-5.4],st);line(hx-6,hy-7.2,hx+6,hy-7.2,'#7a3a22',2);for(let i=-12;i<=12;i+=4)line(hx+i,hy-3.6,hx+i*.8,hy-2,'#9a7a3a',.7)}
    }else{
    const style=e===P||e.law?0:look%3;
    if(style===1){blob(hx,hy-5,10,3.2,hh);shape([hx-6,hy-5,hx-5.5,hy-11,hx-3,hy-13.5,hx+3,hy-13.5,hx+5.5,hy-11,hx+6,hy-5],hh)}
    else if(style===2){blob(hx,hy-5,15,4.6,hh);shape([hx-7,hy-5,hx-4,hy-16,hx,hy-18,hx+4,hy-16,hx+7,hy-5],hh);line(hx-12,hy-5,hx+12,hy-5,shade(hat,.3),.8)}
    else{blob(hx,hy-5,13,4.2,hh);shape([hx-7,hy-5,hx-6,hy-13,hx-2,hy-15,hx,hy-13,hx+2,hy-15,hx+6,hy-13,hx+7,hy-5],hh)}
    if(!hurt){const br=style===2?15:style===1?10:13;g.strokeStyle=shade(hat,.3)+'66';g.lineWidth=1;g.beginPath();g.ellipse(hx,hy-5,br-1.6,style===2?3.4:2.9,0,.15,3);g.stroke();line(hx-4.6,hy-11.5,hx-3.6,hy-8.6,shade(hat,.24)+'77',1.6);line(hx+4.4,hy-11.5,hx+4,hy-8.6,shade(hat,-.3)+'aa',1.6)}
    shape([hx-7,hy-8,hx+7,hy-8,hx+7,hy-5.5,hx-7,hy-5.5],'#241008',null);line(hx-4,hy-12,hx-5,hy-9,shade(hat,.35),1.5);ell(hx+4,hy-6.6,1.2,1.2,'#e8c060');for(const u of[-4,-1,1.5])ell(hx+u,hy-6.6,.5,.5,'#c8a060');}
    if(look===4||e===P){g.strokeStyle='#f4ecd8';g.lineWidth=1.6;g.beginPath();g.moveTo(hx+5,hy-7);g.quadraticCurveTo(hx+9,hy-14,hx+8,hy-18);g.stroke();line(hx+8,hy-18,hx+8.6,hy-14,'#a8321e',1.4)}
    if(look===3)line(hx-6,hy-4.5,hx+6,hy-4.5,shade(hat,-.35),.8);line(hx-11,hy-5,hx-3,hy-2.6,shade(hat,.3),.9);
  });
  k.draw();
};

/* ----- four legs ----- */
const KIND={
  sheep:{len:8,wid:4,leg:8,body:17,neck:[5,5],head:6,hr:8,lw:3,tail:'bob',ear:4},
  horse:{len:15,wid:6,leg:21,body:19,neck:[11,19],head:13,hr:9,lw:5.5,tail:'long',ear:6},
  deer:{len:10,wid:4,leg:15,body:12,neck:[7,15],head:8,hr:7,lw:3,tail:'bob',ear:5,antler:1},
  wolf:{len:11,wid:4,leg:11,body:11,neck:[6,6],head:10,hr:8,lw:3.2,tail:'bush',ear:6},
  dog:{len:7,wid:3.5,leg:7,body:9,neck:[4,6],head:6,hr:7.5,lw:3,tail:'up',ear:4},
  cow:{len:14,wid:7,leg:14,body:21,neck:[7,5],head:9,hr:10,lw:5,tail:'thin',ear:4,horn:1},
  bison:{len:14,wid:8,leg:15,body:24,neck:[8,0],head:8,hr:14,lw:6,tail:'thin',ear:0,horn:1,hump:1},
  bear:{len:13,wid:8,leg:13,body:24,neck:[9,7],head:8,hr:13,lw:8,tail:'bob',ear:5},
  gator:{len:14,wid:7,leg:5,body:13,neck:[8,1],head:19,hr:7,lw:4.5,tail:'gator',ear:0}
};
/* coat texture: muscle lines, pale bellies and the marks that tell animals apart */
function hide(kind,col,rear,mid,chest,q){
  const b=q.body,light=shade(col,.24),dark=shade(col,-.24);
  g.lineCap='round';g.lineWidth=1;
  for(const[at,a0,a1]of[[rear,.4,2.4],[chest,.7,2.7]]){g.strokeStyle=dark;g.beginPath();g.arc(at.x,at.y,b*.34,a0,a1);g.stroke()}
  line(rear.x,rear.y-b*.34,mid.x,mid.y-b*.36,light,1.4);line(mid.x,mid.y-b*.36,chest.x,chest.y-b*.32,light,1.4);
  if(kind==='sheep')for(let i=0;i<16;i++){const u=hash(i,2)*2,a=u<1?rear:mid,z=u<1?mid:chest,t=u%1;ell(a.x+(z.x-a.x)*t,a.y+(z.y-a.y)*t+(hash(i,3)-.5)*b*.7,2.6,2.2,i%3?'#f6f2e8':'#cfc8b8')}
  else{for(let i=0;i<14;i++){const u=hash(i,5)*2,a=u<1?rear:mid,z=u<1?mid:chest,t=u%1,x=a.x+(z.x-a.x)*t,y=a.y+(z.y-a.y)*t+(hash(i,6)-.5)*b*.6;line(x,y,x-1.6,y+2.4,i%2?dark:light,.8)}}
  if(kind==='deer'){for(let i=0;i<7;i++)ell(mid.x+(hash(i,8)-.5)*b*1.6,mid.y-hash(i,9)*b*.3,1,1,'#f0e4cc');blob(rear.x,rear.y-1,3.4,4,'#f4ead4',null)}
  if(kind==='wolf'||kind==='bear'||kind==='dog')ell(chest.x,chest.y+b*.2,b*.24,b*.18,light);
  if(kind==='cow')blob(rear.x+(mid.x-rear.x)*.5,rear.y+b*.46,3.6,3,'#e0a094');
  if(kind==='gator')for(let i=0;i<8;i++){const t=i/7;ell(rear.x+(chest.x-rear.x)*t,rear.y+(chest.y-rear.y)*t-b*.22,1.6,1.2,dark)}
}
function beast(e,kind,p,col,face,o={}){
  const q=KIND[kind],k=rig(e,p.x,p.y,face),at=k.at,hurt=e.hurt>0,c=hurt?'#ffffff':col,dk=hurt?'#ddd':shade(col,-.32),m=gait(e),ph=e.walk*1.4;
  const b=Math.abs(Math.cos(ph))*3*m-Math.sin(now*1.8+(e._p||0))*.5*(1-m),H=q.leg+b,L=q.len;
  shadow(p.x,p.y,L+q.body*.55,q.body*.42);
  for(const[f,r,off,cc]of[[-L,-q.wid,.9,dk],[-L,q.wid,4,dk],[L,-q.wid,0,c],[L,q.wid,3.1,c]]){
    const step=Math.sin(ph+off)*q.leg*.45*m,lift=Math.max(0,Math.cos(ph+off))*q.leg*.3*m;
    const a=at(f,r,H),mid=at(f+step*.5+(f<0?-2:2),r,H*.5+lift*.6),z=at(f+step,r,2+lift),hoof=at(f+step+2.5,r,1+lift);
    k.add((a.d+z.d)/2-4,()=>{taper(mid.x,mid.y,q.lw*.38,z.x,z.y,q.lw*.28,cc);taper(a.x,a.y,q.lw*(f>0?.82:1),mid.x,mid.y,q.lw*.4,cc);if(kind==='deer'||kind==='cow'||kind==='dog')line(z.x,z.y,(z.x+mid.x)/2,(z.y+mid.y)/2,'#efe4cc',q.lw*.6);limb(z.x,z.y,hoof.x,hoof.y,'#20140c',q.lw*.8);
      if(kind==='bear'||kind==='wolf'||kind==='dog'||kind==='gator')for(const d of[-1.2,0,1.2])line(hoof.x+d,hoof.y+.6,hoof.x+d+.8,hoof.y+2.2,'#e8dcc0',.6);
      else if(kind==='horse'&&off>2)line(z.x,z.y,(z.x*2+mid.x)/3,(z.y*2+mid.y)/3,'#f0e8d8',q.lw*.7)});
  }
  const cy=H+q.body*.28,rear=at(-L*.8,0,cy),mid=at(0,0,cy),chest=at(L*.8,0,cy+1);
  k.add(mid.d+.2,()=>{const w=q.body,w2=q.body*(q.hump?1.25:.96);
    for(const edge of[true,false]){taper(rear.x,rear.y,w*.54,mid.x,mid.y+.4,w*.46,c,edge);taper(mid.x,mid.y+.4,w*.46,chest.x,chest.y,w2*.52,c,edge)}ell(mid.x,mid.y+q.body*.22,q.body*.45,q.body*.16,hurt?'#eee':shade(col,-.18));
    if(!hurt)hide(kind,col,rear,mid,chest,q)});
  if(q.hump){const h=at(L*.55,0,cy+9);k.add(h.d+.5,()=>{blob(h.x,h.y,14,13,hurt?'#fff':'#4a2e1a');for(let i=0;i<14;i++)line(h.x-10+hash(i,2)*20,h.y-8+hash(i,3)*16,h.x-11+hash(i,2)*20,h.y-3+hash(i,3)*16,'#7a5232',1.3)})}
  if(o.saddle){const S=q.body*.52,pts=r=>[at(-7,r,cy-2),at(7,r,cy-2),at(-7,r*.5,cy+S),at(7,r*.5,cy+S)];
    k.add(mid.d+1,()=>{shape(hull([...pts(-S),...pts(S)]),'#a8321e');shape(hull([at(-6,-4,cy+S+1),at(5,-4,cy+S+1),at(6,4,cy+S+3),at(-6,4,cy+S+1),at(8,0,cy+S+5),at(-8,0,cy+S+4)]),'#5a2e16')})}
  if(o.spots)for(const[f,r]of[[-7,6],[5,-6],[-2,-7],[8,5]]){const s=at(f,r,cy+4);if(s.d>mid.d)k.add(mid.d+.9,()=>ell(s.x,s.y,5,4,o.spots))}
  const graze=o.graze||0,nb=at(L*.85,0,cy+q.body*.18),ne=at(L+q.neck[0]+graze*3,0,cy+q.neck[1]*(1-graze*1.6)+Math.sin(ph)*1.5*m),tip=at(L+q.neck[0]+q.head,0,ne.y?cy+q.neck[1]*(1-graze*1.6)-q.head*.35-graze*6:cy);
  k.add((nb.d+ne.d)/2+.3,()=>taper(nb.x,nb.y,(q.hr+1)*.66,ne.x,ne.y,q.hr*.42,c));
  k.add((ne.d+tip.d)/2+.6,()=>{taper(ne.x,ne.y,q.hr*.52,tip.x,tip.y,q.hr*.3,o.headCol&&!hurt?o.headCol:c);blob(ne.x,ne.y,q.hr*.55,q.hr*.55,o.headCol&&!hurt?o.headCol:c,null);blob(tip.x,tip.y,q.hr*.26,q.hr*.26,dk,null);ell(tip.x+1,tip.y-.6,q.hr*.09,q.hr*.09,INK);
    line((ne.x+tip.x)/2,(ne.y+tip.y)/2+q.hr*.2,tip.x,tip.y+q.hr*.2,'#20100866',.9);
    if(kind==='bison')for(let i=0;i<6;i++)line(ne.x-6+i*2.4,ne.y+4,ne.x-7+i*2.6,ne.y+12+hash(i,4)*4,'#2a1a10',1.8);
    if(kind==='horse'){const mx=(ne.x+tip.x)/2,my=(ne.y+tip.y)/2;
      line(ne.x,ne.y+q.hr*.35,mx,my-q.hr*.1,'#2a160c',1.2);line(mx,my-q.hr*.4,mx,my+q.hr*.4,'#2a160c',1.2);line(tip.x-(tip.x-ne.x)*.12,tip.y-q.hr*.3,tip.x-(tip.x-ne.x)*.12,tip.y+q.hr*.3,'#2a160c',1.2);ell(mx,my+q.hr*.36,1,1,'#e8c060');
      line(ne.x,ne.y-q.hr*.2,mx+(tip.x-mx)*.4,my-q.hr*.2+(tip.y-my)*.4,'#f4ead8aa',1.6)}
    if(kind==='cow'){line(ne.x-4,ne.y+5,ne.x+3,ne.y+7,'#5a3418',1.6);shape([ne.x-3,ne.y+7,ne.x+2,ne.y+7,ne.x+3,ne.y+12,ne.x-4,ne.y+12],'#d8a838');ell(ne.x-.5,ne.y+12.4,1,1,INK)}
    if(kind==='wolf'){for(let i=0;i<3;i++)line(ne.x-3+i*2.2,ne.y+q.hr*.45,ne.x-4+i*2.4,ne.y+q.hr*.45+3,'#a8a298',1);const u=(ne.x+tip.x*3)/4,v=(ne.y+tip.y*3)/4;for(const d of[-1.5,1.5])line(u+d,v+q.hr*.24,u+d,v+q.hr*.24+2,'#f4f0e0',.9)}
    if(kind==='deer'){line(ne.x,ne.y+3,(ne.x+tip.x)/2,(ne.y+tip.y)/2+3,'#f4ead4',2);ell(tip.x-(tip.x-ne.x)*.18,tip.y+1,1.8,1.3,'#f4ead4')}
    if(kind==='bear')blob((ne.x+tip.x*2)/3,(ne.y+tip.y*2)/3+1,q.hr*.3,q.hr*.24,'#b08a64',null);
    if(kind==='sheep')for(let i=0;i<6;i++)ell(ne.x-3+i*1.3,ne.y-q.hr*.5+(i%2)*1.4,2,1.7,i%2?'#f8f4ea':'#dcd4c4');
    if(kind==='gator')for(let i=0;i<6;i++){const t=.2+i*.13,u=ne.x+(tip.x-ne.x)*t,v=ne.y+(tip.y-ne.y)*t+q.hr*.24;shape([u-1,v,u,v+2.4,u+1,v],'#f4f0d8',null)}
    if(kind==='dog'){line(ne.x-4,ne.y+2,ne.x+1,ne.y+4,'#a8321e',2.4);ell(ne.x-1,ne.y+5,1.3,1.3,'#e8c060')}});
  const lift=ne.y,headH=cy+q.neck[1]*(1-graze*1.6);
  for(const r of[-1,1]){
    const eye=at(L+q.neck[0]+graze*3+3,r*q.hr*.42,headH+1);
    if(eye.d>ne.d-1)k.add(eye.d+1.5,()=>{ell(eye.x,eye.y,1.5,1.5,kind==='wolf'||kind==='gator'?'#ffd030':INK);ell(eye.x-.5,eye.y-.5,.5,.5,'#fff')});
    const base=at(L+q.neck[0]+graze*3-1,r*q.hr*.33,headH+q.hr*.35);
    if(q.ear){const t=at(L+q.neck[0]+graze*3-2,r*q.hr*.5,headH+q.hr*.35+q.ear);k.bone(base,t,c,2.6,.9)}
    if(q.antler){const u=at(L+q.neck[0]-3,r*7,headH+14),v=at(L+q.neck[0]+3,r*9,headH+18),w=at(L+q.neck[0]-6,r*11,headH+17);k.bone(base,u,'#e4d4ac',1.6,1);k.bone(u,v,'#e4d4ac',1.3,1);k.bone(u,w,'#e4d4ac',1.3,1)}
    if(q.horn){const u=at(L+q.neck[0],r*q.hr*.85,headH+4),v=at(L+q.neck[0]+3,r*q.hr*.85,headH+11);k.bone(base,u,'#e8dcb0',2.8,1);k.bone(u,v,'#e8dcb0',2,1)}
  }
  if(o.mane){for(let i=0;i<7;i++){const t=i/6,a=at(L*.85+(q.neck[0]+graze*3)*t,0,cy+q.body*.4+(headH+q.hr*.3-cy-q.body*.4)*t),z=at(L*.85+(q.neck[0])*t-5,0,cy+q.body*.4+(headH-cy-q.body*.4)*t-3);k.bone(a,z,o.mane,2.8,1.1)}}
  const sw=Math.sin(now*(m>.3?12:2.3)+(e._p||0))*(m>.3?3:5),t0=at(-L-2,0,cy+q.body*.2);
  if(q.tail==='long'){const t1=at(-L-10-m*5,sw*.5,cy-2+m*3),t2=at(-L-11-m*10,sw,cy-16+m*12);k.bone(t0,t1,o.mane,6);k.bone(t1,t2,o.mane,5)}
  else if(q.tail==='bush'){const t1=at(-L-11,sw*.6,cy-5+m*6);k.bone(t0,t1,c,5.5)}
  else if(q.tail==='up'){const t1=at(-L-6,sw,cy+10);k.bone(t0,t1,c,3)}
  else if(q.tail==='thin'){const t1=at(-L-5,sw*.6,cy-12);k.bone(t0,t1,dk,2.5)}
  else if(q.tail==='gator'){const s2=Math.sin(e.walk*2)*6,t1=at(-L-14,s2*.6,H+2),t2=at(-L-30,s2*1.6,2);k.bone(rear,t1,c,9);k.bone(t1,t2,c,5);for(let i=0;i<6;i++){const d=at(L-i*6,0,cy+q.body*.45);k.add(mid.d+1,()=>shape([d.x-3,d.y+2,d.x,d.y-4,d.x+3,d.y+2],'#2e4222',null))}}
  else{const t1=at(-L-4,0,cy+q.body*.25);k.add(t1.d+.2,()=>blob(t1.x,t1.y,3.5,3.5,kind==='deer'?'#f4ead4':c))}
  if(o.rider)k.add(mid.d+2.2,()=>o.rider(b));
  k.draw();
}
drawHorse=function(rider){
  const m=gait(horse),graze=!P.riding&&m<.1?clamp(Math.sin(now*.45)*3-1.6,0,1):0,mane=HORSE.c==='#d8d0c0'?'#f4f0e4':'#1e120a';
  beast(horse,'horse',isoPx(horse.x,horse.y),HORSE.c,horse.face,{saddle:true,mane,graze,rider});
};
const _entDir=drawEntity;drawEntity=function(e){
  if(e===P&&P.riding&&!aboard){const p=isoPx(P.x,P.y);drawHorse(b=>drawMan(P,p.x,p.y-18-b,'#7b2b22','#8a6a44',true));return}
  _entDir(e);
};
drawDeer=function(d){beast(d,'deer',iso(d.x,d.y),'#b07c48',d.face,{graze:grazing(d)})};
drawBeast=function(a){beast(a,a.kind,iso(a.x,a.y),{wolf:'#7e786f',bison:'#63402a',bear:'#5a3822',gator:'#4a6234'}[a.kind],a.face,a.kind==='bison'?{headCol:'#3a2414'}:{})};
drawCow=function(a){beast(a,'cow',iso(a.x,a.y),'#e6ddcc',a.face,{spots:'#5a3420',headCol:'#5a3420'})};
drawDog=function(){beast(dog,'dog',iso(dog.x,dog.y),'#c8882e',dog.face,{headCol:'#b06c20'})};

/* a marker under your boots showing which way you face */
ITEMS.push(items=>{
  if(aboard)return;
  items.push({k:P.x+P.y-.6,f:()=>{const p=isoPx(P.x,P.y),r=P.riding?30:17,pt=(da,m)=>{const c=Math.cos(P.face+da),s=Math.sin(P.face+da);return[p.x+(c-s)*.707*m,p.y+(c+s)*.354*m]};
    g.strokeStyle='#ffe6a866';g.lineWidth=1.5;g.beginPath();g.ellipse(p.x,p.y,r,r/2,0,0,7);g.stroke();shape([...pt(0,r+9),...pt(.32,r+1),...pt(-.32,r+1)],'#ffd23acc',null)}});
});


