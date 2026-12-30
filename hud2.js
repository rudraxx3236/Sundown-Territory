'use strict';
/* Sundown Territory: frontier paper-and-brass HUD. */
{const s=document.createElement('style');s.textContent=`
#purseBox,#dials,#clock,#gun{display:none!important}
.paper{position:absolute;color:#2b1a0e;background:radial-gradient(ellipse at 40% 30%,#f5e8c6,#e6d2a4 65%,#c9ac74);border:2px solid #5a3a1e;box-shadow:inset 0 0 0 1px #f8eed2,inset 0 0 14px #8a5a2a55,0 5px 14px #0007;font-family:'Rye',serif}
#h2 *{box-sizing:border-box}
#banner{left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%) scale(var(--hs));transform-origin:50% 0;padding:7px 30px;white-space:nowrap;font-size:19px;letter-spacing:.04em}
#banner::before,#banner::after{content:'';position:absolute;top:6px;bottom:-8px;width:22px;background:#b99a62;border:2px solid #5a3a1e;z-index:-1;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,45% 50%)}
#banner::before{left:-18px}#banner::after{right:-18px;transform:scaleX(-1)}
#poster{right:calc(14px + env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));width:134px;padding:6px 8px 8px;text-align:center;transform:scale(var(--hs)) rotate(.6deg);transform-origin:100% 0;line-height:1.15}
#poster h4{font:400 22px 'Rye',serif}#poster b{display:block;font:400 24px 'Rye',serif;border-block:2px solid #5a3a1e66;margin:3px 0}#poster small{display:block;font-size:11px}
#poster .seal{display:flex;justify-content:center;gap:10px;align-items:center;margin-top:5px;height:30px}
#poster .wax{width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#c8402c,#7a150c);box-shadow:0 0 0 3px #8c1e12;color:#f0c0a0;font-size:14px;line-height:28px}
#poster.hot{color:#6a120a;animation:flap .7s ease-in-out infinite alternate}
@keyframes flap{to{box-shadow:0 0 16px #ff3a20}}
#watch{left:calc(8px + env(safe-area-inset-left));bottom:calc(8px + env(safe-area-inset-bottom));width:222px;height:196px;transform:scale(var(--hs));transform-origin:0 100%;position:absolute}
#face{position:absolute;left:0;bottom:0;width:176px;height:196px}
#watch #map{position:absolute!important;left:18px!important;top:38px!important;right:auto!important;width:140px!important;height:140px!important;border:0!important;box-shadow:inset 0 0 14px #5a3a1e!important;background:none}
.core{position:absolute;width:40px;height:40px;border-radius:50%;box-shadow:0 3px 5px #000a}.core.low{animation:pulse .8s infinite alternate}.core.far{opacity:.45}
#honorBar{left:50%;bottom:calc(14px + 92px * var(--hs) + env(safe-area-inset-bottom));transform:translateX(-50%) scale(var(--hs));transform-origin:50% 100%;width:236px;height:34px;display:flex;align-items:center;gap:8px;padding:0 8px}
#honorTrack{position:relative;flex:1;height:8px;border:1px solid #5a3a1e;background:linear-gradient(90deg,#8c1e12 0,#c47a5a 49%,#f5e8c6 49% 51%,#a89a7a 51%,#5a5648)}
#honorTrack i{position:absolute;top:-8px;width:7px;height:22px;margin-left:-4px;background:linear-gradient(90deg,#8a6a2a,#f0d88a,#8a6a2a);border:1px solid #3a2410;border-radius:4px;transition:left .3s}
#cashTag{position:absolute;left:calc(100% + 8px);top:4px;padding:2px 9px;font-size:15px;white-space:nowrap}
#belt{left:50%;bottom:calc(8px + env(safe-area-inset-bottom));transform:translateX(-50%) scale(var(--hs));transform-origin:50% 100%;position:absolute;display:flex;gap:8px;padding:10px 22px 14px;background:linear-gradient(#7a3f20,#4a2210);border:2px solid #2a1408;border-radius:9px;box-shadow:inset 0 0 0 4px #6a3418,inset 0 0 0 5px #d8a86a88,0 6px 16px #000a}
#belt::before,#belt::after{content:'';position:absolute;top:50%;width:11px;height:11px;margin-top:-6px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f4dc94,#7a5a1e)}
#belt::before{left:8px}#belt::after{right:8px}
#belt button{position:relative;width:62px;height:66px;padding:0;pointer-events:auto;cursor:pointer;background:radial-gradient(#f5e8c6,#d8c090);border:2px solid #3a2010;border-radius:5px;box-shadow:inset 0 0 8px #8a5a2a88}
#belt button.on{outline:3px solid #e8bc50;outline-offset:1px;background:radial-gradient(#fff4d0,#e8cf90)}
#belt button.no canvas{opacity:.28}
#belt canvas{width:56px;height:46px;position:absolute;left:1px;top:2px}
#belt kbd{position:absolute;left:50%;bottom:-9px;transform:translateX(-50%);min-width:19px;background:#e6d2a4;border:1px solid #3a2010;border-radius:3px;font:700 11px/15px 'Zilla Slab',serif;color:#2b1a0e}
#belt em{position:absolute;right:3px;bottom:2px;font:700 11px 'Zilla Slab',serif;font-style:normal;color:#2b1a0e}
#arms{right:calc(12px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));width:252px;padding:8px;display:flex;gap:8px;transform:scale(var(--hs));transform-origin:100% 100%;background:linear-gradient(160deg,#4a4038,#221a14);border-color:#14100c}
#cyl{width:84px;height:84px;align-self:center;flex:none}
#armsTxt{flex:1;min-width:0;background:radial-gradient(#f5e8c6,#dcc596);border:1px solid #14100c;border-radius:4px;padding:5px 7px;text-align:center;line-height:1.15}
#armsName{font-size:12px;white-space:nowrap}
#armsArt{width:120px;height:37px;display:block;margin:2px auto}
#armsAmmo{font-size:23px}#armsAmmo small{font-size:14px}
#armsCond{position:relative;height:13px;border:1px solid #5a3a1e;background:#c9ac74;font:700 9px/11px 'Zilla Slab',serif;letter-spacing:.06em}
#armsCond i{position:absolute;left:0;top:0;bottom:0}#armsCond span{position:relative;color:#1c1008}
#obj{left:calc(12px + env(safe-area-inset-left))!important;right:auto!important;top:calc(12px + env(safe-area-inset-top))!important;transform:scale(var(--hs));transform-origin:0 0;background:radial-gradient(ellipse at 40% 30%,#f5e8c6,#d8c090)!important;color:#2b1a0e!important;border:2px solid #5a3a1e!important;border-left:6px solid #8c1e12!important}
#obj small{color:#8c1e12!important}
#prompt{bottom:calc(22px + 130px * var(--hs))!important}
.touch #prompt{bottom:44%!important}
.touch #watch{bottom:auto;top:calc(8px + env(safe-area-inset-top));transform:scale(.6);transform-origin:0 0}
.touch #arms{right:auto;bottom:auto;left:calc(10px + env(safe-area-inset-left));top:calc(132px + env(safe-area-inset-top));transform:scale(.66);transform-origin:0 0}
.touch #obj{left:auto!important;right:calc(10px + env(safe-area-inset-right))!important;top:calc(140px + env(safe-area-inset-top))!important;transform:scale(.7);transform-origin:100% 0}
.touch #banner{font-size:14px;padding:4px 14px;top:calc(8px + env(safe-area-inset-top))}
.touch #poster{transform:scale(.62);top:calc(44px + env(safe-area-inset-top))}
.touch #belt{display:none}.touch #honorBar{left:calc(10px + env(safe-area-inset-left));bottom:calc(8px + env(safe-area-inset-bottom));transform:scale(.6);transform-origin:0 100%}
.touch #cashTag{left:auto;right:0;top:-28px}
@media(max-width:620px){#banner{font-size:13px;padding:4px 12px;left:44%}#banner::before,#banner::after{display:none}}
#banner,#poster,#honorBar{outline:1px solid #8a5a2a99;outline-offset:-6px}
#banner{text-shadow:0 1px 0 #fff6dc}
#poster{background:radial-gradient(circle,#f8e4a8 0 1.2px,#6a4a1e 2px 3px,#0000 3.6px) 3px 3px/calc(100% - 6px) 8px no-repeat,radial-gradient(ellipse at 40% 30%,#f5e8c6,#e6d2a4 65%,#c9ac74)}
#poster h4{text-shadow:0 1px 0 #fff6dc}#poster b{border-block-style:double;border-block-width:4px}
#obj{outline:1px solid #8a5a2a88;outline-offset:-5px}
#belt{outline:1px dashed #e8c890aa;outline-offset:-6px}
#belt button{box-shadow:inset 0 0 0 2px #f8eed2,inset 0 0 0 3px #8a5a2a77,inset 0 0 8px #8a5a2a88,0 2px 3px #0008}
#arms{outline:1px dashed #c8a87066;outline-offset:-5px}
#armsTxt{box-shadow:inset 0 0 0 2px #f8eed2,inset 0 0 0 3px #8a5a2a77}
#armsName{letter-spacing:.04em;border-bottom:3px double #5a3a1e88;padding-bottom:1px}
#honorTrack::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0000 0 calc(10% - 1px),#2a1a1077 calc(10% - 1px) 10%)}
.core{filter:drop-shadow(0 1px 0 #f4dc94)}
#obj,#poster,#honorBar{border-image:linear-gradient(135deg,#f6dc8c,#8a6420 30%,#e8c468 55%,#6a4a14 80%,#d8b460) 3}
`;document.head.appendChild(s)}

const h2=document.createElement('div');h2.id='h2';
const coreBtn=(id,x,y)=>`<canvas class="core" id="${id}" width="80" height="80" style="left:${x}px;bottom:${y}px"></canvas>`;
h2.innerHTML=`<div id="banner" class="paper"></div>
<div id="poster" class="paper"><h4></h4><b></b><small></small><div class="seal"><span class="wax">★</span><canvas id="kerchief" width="56" height="56" style="width:28px;height:28px"></canvas></div></div>
<div id="watch"><canvas id="face" width="352" height="392"></canvas>${coreBtn('cHp',150,138)}${coreBtn('cFo',176,100)}${coreBtn('cHorse',182,56)}${coreBtn('cSt',166,14)}</div>
<div id="honorBar" class="paper"><span style="color:#8c1e12;font-size:21px">☠</span><div id="honorTrack"><i></i></div><span style="color:#777;font-size:21px">✶</span><div id="cashTag" class="paper"></div></div>
<div id="belt">${[1,2,3,4,5].map(n=>`<button id="slot${n}"><canvas width="112" height="92"></canvas><em></em><kbd>${n}</kbd></button>`).join('')}</div>
<div id="arms" class="paper"><canvas id="cyl" width="168" height="168"></canvas><div id="armsTxt"><div id="armsName"></div><canvas id="armsArt" width="240" height="74"></canvas><div id="armsAmmo"></div><div id="armsCond"><i></i><span></span></div></div></div>`;
$('hud').appendChild(h2);
$('watch').appendChild($('map'));

function fitHud(){document.documentElement.style.setProperty('--hs',clamp(Math.min(innerWidth/1280,innerHeight/720),.56,1.15).toFixed(3))}
addEventListener('resize',fitHud);fitHud();

/* ----- drawn art ----- */
const ink='#2a1a10';
function pen(c,pts,fill,lw=1.5){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=ink;c.lineWidth=lw;c.lineJoin='round';c.stroke()}}
function disc(c,x,y,r,fill,lw=1.5){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();if(lw){c.strokeStyle=ink;c.lineWidth=lw;c.stroke()}}
/* a gun drawn in a 100 x 40 box */
function gunShape(c,w){
  const steel='#8d8b86',dark='#514e4a',wood='#7a4522';
  if(w===0||w===3){const L=w===3?48:40;
    pen(c,[44,11,44+L,11,44+L,17,44,17],steel);pen(c,[44,17,44+L*.7,17,44+L*.7,21,44,21],dark);pen(c,[40+L,8,43+L,8,43+L,11,40+L,11],dark,1);
    pen(c,[24,10,46,10,48,24,26,24],dark);pen(c,[29,12,44,12,44,23,29,23],steel);
    for(const y of[15.5,19.5]){c.beginPath();c.moveTo(30,y);c.lineTo(43,y);c.strokeStyle=ink;c.lineWidth=1;c.stroke()}
    pen(c,[24,12,28,24,22,39,8,37,14,27,17,16],wood);pen(c,[22,11,19,5,26,9],dark,1);
    c.beginPath();c.arc(34,25,6,0,Math.PI);c.strokeStyle=ink;c.lineWidth=2;c.stroke()}
  else{const long=w===4;
    pen(c,[40,14,98,14,98,18,40,18],steel);pen(c,[40,18,w===2?86:long?64:92,18,w===2?86:long?64:92,w===2?22:21,40,w===2?22:21],dark);
    pen(c,[30,13,48,13,48,24,30,24],dark);pen(c,[31,15,31,24,6,35,2,23],wood);
    if(w===2)pen(c,[58,20,78,20,78,27,58,27],wood);if(w===1){pen(c,[48,19,72,19,72,23,48,23],wood);c.beginPath();c.ellipse(36,28,8,4.5,0,0,7);c.strokeStyle=ink;c.lineWidth=2;c.stroke()}
    if(long){pen(c,[32,5,74,5,74,10,32,10],dark);pen(c,[46,10,50,10,50,14,46,14],steel,1)}}
}
const gunOn=(cv,w,rot=0)=>{const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.translate(cv.width/2,cv.height/2);c.rotate(rot);const k=cv.width/(rot?112:104);c.scale(k,k);c.translate(-50,-21);gunShape(c,w)};
function itemArt(cv,kind){
  const c=cv.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,56,46);c.lineCap='round';
  if(kind==='lasso'){for(const[x,y,a,b]of[[28,21,17,12],[29,23,14,10],[27,22,11,8]]){c.beginPath();c.ellipse(x,y,a,b,-.25,0,7);c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.strokeStyle='#b88a4a';c.lineWidth=2;c.stroke()}
    c.beginPath();c.moveTo(14,28);c.quadraticCurveTo(10,40,26,42);c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.strokeStyle='#b88a4a';c.lineWidth=2;c.stroke()}
  if(kind==='tonic'){pen(c,[23,4,33,4,33,9,23,9],'#8a5a2a');pen(c,[24,9,32,9,32,15,38,20,38,43,18,43,18,20,24,15],'#7a8a5a');pen(c,[20,24,36,24,36,37,20,37],'#f0e0b0',1);pen(c,[26,27,30,27,30,29,32,29,32,32,30,32,30,35,26,35,26,32,24,32,24,29,26,29],'#8c1e12',0)}
  if(kind==='whistle'){pen(c,[6,15,30,15,30,25,6,23],'#b9b4a8');disc(c,37,27,13,'#b9b4a8');disc(c,37,27,5,'#6a665e');pen(c,[26,15,34,15,34,19,26,19],ink,0);c.beginPath();c.arc(46,13,5,0,7);c.strokeStyle=ink;c.lineWidth=2;c.stroke()}
}
itemArt($('slot3').firstChild,'lasso');itemArt($('slot4').firstChild,'tonic');itemArt($('slot5').firstChild,'whistle');
{const c=$('kerchief').getContext('2d');c.scale(2,2);pen(c,[3,7,25,7,14,25],'#c9b48a');pen(c,[3,7,8,3,20,3,25,7,14,11],'#e0cda2',1)}

/* pocket watch body */
{const c=$('face').getContext('2d');c.scale(2,2);
  const brass=(x0,y0,x1,y1)=>{const g2=c.createLinearGradient(x0,y0,x1,y1);[[0,'#f6e3a0'],[.35,'#c9a04a'],[.65,'#7a5a22'],[1,'#d8b460']].forEach(s=>g2.addColorStop(...s));return g2};
  c.beginPath();c.arc(88,19,13,0,7);c.strokeStyle=ink;c.lineWidth=8;c.stroke();c.strokeStyle=brass(75,6,101,32);c.lineWidth=5;c.stroke();
  pen(c,[80,20,96,20,94,34,82,34],brass(80,20,96,34));for(let x=83;x<95;x+=3)pen(c,[x,22,x+1,22,x+1,32,x,32],'#5a4018',0);
  disc(c,88,108,86,brass(10,30,170,190),2);disc(c,88,108,78,brass(160,170,20,50),1);disc(c,88,108,72,'#e8d6a8',2);
  /* knurled rim and a ring of minute marks */
  for(let i=0;i<72;i++){const a=i/72*6.2832,x=Math.cos(a),y=Math.sin(a);c.beginPath();c.moveTo(88+x*83,108+y*83);c.lineTo(88+x*(i%6?81:79),108+y*(i%6?81:79));c.strokeStyle='#5a401899';c.lineWidth=1;c.stroke()}
  for(let i=0;i<8;i++){const a=i*.7854+.39;disc(c,88+Math.cos(a)*75,108+Math.sin(a)*75,1.8,'#f4dc94',.8)}
}
function coreDraw(id,v,core,kind){
  const k=(v*50|0)+'/'+(core*50|0);if(cache[id]===k)return;cache[id]=k;
  const cv=$(id),c=cv.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,40,40);
  disc(c,20,20,19,'#b08a3a');disc(c,20,20,15.5,'#2a1c10',1);
  c.beginPath();c.arc(20,20,16.8,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(v,0,1));c.strokeStyle={hp:'#e0442c',fo:'#f0c040',horse:'#6fa8e0',st:'#8fbc4a'}[kind];c.lineWidth=3;c.stroke();
  const col={hp:'#c8321e',fo:'#e8d090',horse:'#d8c8a0',st:'#d8c8a0'}[kind];
  const draw=f=>{
    if(kind==='hp'){c.beginPath();c.moveTo(20,29);c.bezierCurveTo(6,20,11,8,20,16);c.bezierCurveTo(29,8,34,20,20,29);c.fillStyle=f;c.fill()}
    if(kind==='fo'){c.beginPath();c.moveTo(9,20);c.quadraticCurveTo(20,9,31,20);c.quadraticCurveTo(20,31,9,20);c.strokeStyle=f;c.lineWidth=2.2;c.stroke();disc(c,20,20,3.6,f,0)}
    if(kind==='horse'){c.beginPath();c.moveTo(14,29);c.bezierCurveTo(5,16,11,9,20,9);c.bezierCurveTo(29,9,35,16,26,29);c.strokeStyle=f;c.lineWidth=4;c.stroke()}
    if(kind==='st')pen(c,[22,9,12,22,19,22,17,31,28,17,21,17],f,0)};
  draw('#5a4a3a');c.save();c.beginPath();c.rect(0,9+23*(1-clamp(core,0,1)),40,40);c.clip();draw(col);c.restore();
  cv.classList.toggle('low',v<.25||core<.15);
}

function watchMap(){
  const S=2.2;mg.setTransform(1,0,0,1,0,0);mg.clearRect(0,0,140,140);mg.save();mg.beginPath();mg.arc(70,70,69,0,7);mg.clip();
  mg.fillStyle='#e2cc98';mg.fillRect(0,0,140,140);
  const m=(x,y)=>{const dx=x-P.x,dy=y-P.y;return[70+(dx-dy)*S*.75,70+(dx+dy)*S*.75]};
  const path=(pts,col,w)=>{mg.strokeStyle=col;mg.lineWidth=w;mg.beginPath();pts.forEach((p,i)=>mg[i?'lineTo':'moveTo'](...m(...p)));mg.stroke()};
  const river=[];for(let y=0;y<=N;y+=3)river.push([riverX(y),y]);path(river,'#8aa6a0',10);
  path([[0,36],[N,36]],'#b8945c',5);
  for(const b of buildings){const x=b.x+b.w/2,y=b.y+b.h/2;if(Math.abs(x-P.x)+Math.abs(y-P.y)>70)continue;
    pen(mg,[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]].flatMap(p=>m(...p)),'#a98a5a',.8)}
  const dot=(x,y,col,r)=>{let[u,v]=m(x,y);const d=Math.hypot(u-70,v-70);if(d>54){u=70+(u-70)*54/d;v=70+(v-70)*54/d}disc(mg,u,v,r,col,1)};
  for(const f of foes)if(dist(f,P)<20)dot(f.x,f.y,f.law?'#3a6aa0':'#b8281a',2.5);
  for(const d of deer)if(dist(d,P)<18)dot(d.x,d.y,'#8a7a5a',1.8);
  const o=objective().at;dot(o.x,o.y,'#f0b428',4.5);dot(horse.x,horse.y,'#6a3414',3);dot(P.x,P.y,'#fff',3.5);
  mg.fillStyle='#4a3018';mg.font="10px 'Rye',serif";mg.textAlign='center';mg.textBaseline='middle';
  for(const[t,x,y]of[['N',70,9],['E',131,70],['S',70,131],['W',9,70]])mg.fillText(t,x,y);
  mg.restore();
}

function cylinder(cap,left,spin){
  const c=$('cyl').getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,84,84);
  disc(c,42,42,40,'#6a665f',2);disc(c,42,42,36,'#8d8880',1);
  const r=cap>6?5.4:cap===1?13:8.5,R0=cap===1?0:cap>6?28:24;
  for(let i=0;i<cap;i++){const a=-Math.PI/2+i/cap*Math.PI*2+spin,x=42+Math.cos(a)*R0,y=42+Math.sin(a)*R0;
    disc(c,x,y,r,'#2a2420',1);if(i<left){disc(c,x,y,r*.82,'#c99a3c',0);disc(c,x,y,r*.34,'#f0d488',1)}}
  if(cap>1)disc(c,42,42,cap>6?11:9,'#4a4640',1.5);
}

/* ----- hotbar ----- */
const PLACES_HUD=[['Sundown',33,37],['Iron Creek',89,37],['Mirror Lake',68,80],['Pinecrest',92,94],...TOWNS.map(t=>[t.n,t.x,t.y])];
function placeName(){
  let best=null,d=20;for(const[n,x,y]of PLACES_HUD){const e=Math.hypot(P.x-x,P.y-y);if(e<d){d=e;best=n}}
  if(best)return best;const t=tile[clamp(P.y|0,0,N-1)*N+clamp(P.x|0,0,N-1)];
  return t===6?'High Country':t===8?'Red Mesas':t===2||t===7?'The Timberline':'Open Range';
}
/* flavour temperature: warm afternoons, cold nights, colder on snow and in rain */
const temperature=()=>{const t=tile[clamp(P.y|0,0,N-1)*N+clamp(P.x|0,0,N-1)];return Math.round(62+18*Math.cos((time-15)/12*Math.PI)+(t===6?-44:t===8?12:0)+(weather.k==='rain'?-9:weather.k==='clear'?0:-4))};

const sidearm=()=>P.weapon===3?3:0;
let lastLong=1;
const longGuns=()=>[1,2,4].filter(owned);
function slot(n){
  if(paused)return;
  if(n===1)setWeapon(P.weapon===0&&owned(3)?3:0);
  else if(n===2){const l=longGuns();if(!l.length)return toast('No long gun yet. Try the general store');
    const i=l.indexOf(P.weapon);setWeapon(i>=0?l[(i+1)%l.length]:l.includes(lastLong)?lastLong:l[0])}
  else if(n===3)lasso();else if(n===4)drink();else if(P.nohorse)toast('You have no horse');else whistle();
}
for(let n=1;n<=5;n++)$('slot'+n).onclick=e=>{slot(n);e.currentTarget.blur()};
addEventListener('keydown',e=>{
  if(!/^Digit[1-5]$/.test(e.code)||paused||speaker)return;
  e.stopImmediatePropagation();if(!e.repeat)slot(+e.code[5]);
},true);
for(const[id,label]of[['slot1','Revolver'],['slot2','Long gun'],['slot3','Lasso'],['slot4','Tonic'],['slot5','Whistle']]){$(id).title=label;$(id).setAttribute('aria-label',label)}
help=help.replace('</dl>','<dt>1 to 5</dt><dd>Belt: revolver, long gun, lasso, tonic, whistle</dd></dl>');

/* ----- refresh ----- */
let spin=0;
const _hudB=hud;hud=function(){
  _hudB();
  watchMap();
  const h=time|0,mins=(time%1*60)|0;
  put('banner',`${placeName().toUpperCase()} · ${h%12||12}:${String(mins).padStart(2,'0')} ${h<12?'AM':'PM'} · ${temperature()}°F`);
  const po=$('poster'),hot=P.wanted>0;po.classList.toggle('hot',hot);
  put('pT',hot?'WANTED':'NO BOUNTY',po.querySelector('h4'));put('pV',`$${(P.wanted||0).toFixed(2)}`,po.querySelector('b'));
  put('pS',hot?'DEAD OR ALIVE':P.loose?'MASKED RIDER SOUGHT':'A FREE CITIZEN',po.querySelector('small'));
  $('kerchief').style.opacity=P.mask?1:.3;
  $('honorTrack').firstChild.style.left=clamp(50+P.honor/2,2,98)+'%';$('honorBar').title=`Honor ${P.honor}`;
  put('cashTag',`$${P.money}${P.gold_t>0?' ★':''}`);
  coreDraw('cHp',P.hp/P.maxHp,P.hCore/100,'hp');coreDraw('cFo',P.fo/100,P.dCore/100,'fo');coreDraw('cSt',P.st/100,P.sCore/100,'st');
  coreDraw('cHorse',P.nohorse?0:P.hhp/100,P.nohorse?0:.35+P.bond/500,'horse');$('cHorse').classList.toggle('far',!(P.riding||dist(P,horse)<4));
  /* belt */
  if(longGuns().includes(P.weapon))lastLong=P.weapon;
  const side=sidearm(),long=owned(lastLong)?lastLong:longGuns()[0];
  if(cache.s1!==side){cache.s1=side;gunOn($('slot1').firstChild,side,-.5)}
  if(cache.s2!==(long||1)){cache.s2=long||1;gunOn($('slot2').firstChild,long||1,-.62)}
  $('slot1').classList.toggle('on',P.weapon===0||P.weapon===3);$('slot2').classList.toggle('on',longGuns().includes(P.weapon));
  $('slot2').classList.toggle('no',long===undefined);$('slot4').classList.toggle('no',!P.tonic);$('slot5').classList.toggle('no',!!P.nohorse);
  put('tonicN',P.tonic?'×'+P.tonic:'',$('slot4').querySelector('em'));
  /* weapon panel */
  const w=WEAP[P.weapon],max=cap(),reloading=P.reload>0;
  if(reloading)spin+=.25;else spin=0;
  const ck=max+'/'+P.clip+'/'+spin.toFixed(1);if(cache.cyl!==ck){cache.cyl=ck;cylinder(max,P.clip,spin)}
  put('armsName',['CATTLEMAN .45','WINCHESTER 1894','PUMP SHOTGUN','SCHOFIELD .44','ROLLING BLOCK'][P.weapon]);
  if(cache.art!==P.weapon){cache.art=P.weapon;gunOn($('armsArt'),P.weapon)}
  put('armsAmmo',reloading?'<small>Reloading</small>':`${P.clip} <small>/ ${P.ammo}</small>`);
  const cond=Math.round(100-P.foul),bar=$('armsCond');
  if(cache.cond!==cond){cache.cond=cond;bar.firstChild.style.width=cond+'%';bar.firstChild.style.background=cond<40?'#d0604a':'#a8b070';bar.lastChild.textContent=`CONDITION: ${cond}%`}
  $('arms').title=`${w.n} · Dynamite ${P.dyn} · Meat ${P.meat}`;
  put('objD2',`${Math.round(dist(P,objective().at)*3)} m away · TNT ${P.dyn}`,$('obj').querySelector('span'));
};
