'use strict';
/* Sundown Territory: the main menu. The evening painting (hud/title.webp) with a little life laid over
   it, and the list hanging beside it on a signboard. */

/* ===== the painting behind, in its own 1344x756 measure ===== */
const PW=1344,PH=756;
const titlePic=new Image();
titlePic.onload=()=>{cutGrowth();if(sceneOn&&still)paintFront(0)};
titlePic.src='hud/title.webp';
let titleSway=0,puffSprite={},growth=[];
/* bushes, grass and the horse's tail, lifted from the painting with soft edges so they can stir:
   [root x, root y, half width, length, hangs down] */
const GROWTH=[[1000,748,52,64],[1184,692,58,88],[1304,622,52,74],[612,690,48,62],[1176,526,32,46],[612,591,24,28],[677,601,22,24],[868,571,24,24],[1113,480,17,94,1]];
function cutGrowth(){
  growth=GROWTH.map(([x,y,hw,len,hang],i)=>{
    const v=document.createElement('canvas');v.width=hw*2;v.height=len;const c=v.getContext('2d');
    c.drawImage(titlePic,x-hw,hang?y:y-len,hw*2,len,0,0,hw*2,len);
    c.globalCompositeOperation='destination-in';c.translate(hw,len/2);c.scale(hw,len/2);
    const g=c.createRadialGradient(0,0,.45,0,0,1);g.addColorStop(0,'#000');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(-1,-1,2,2);
    return{v,x,y,hw,len,hang,ph:i*1.9};
  });
}
/* a soft round puff, made once for each colour */
function puffOf(rgb){
  if(puffSprite[rgb])return puffSprite[rgb];
  const v=document.createElement('canvas');v.width=v.height=64;const c=v.getContext('2d'),g=c.createRadialGradient(32,32,2,32,32,32);
  g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(.55,`rgba(${rgb},.6)`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(0,0,64,64);
  return puffSprite[rgb]=v;
}
/* front.js calls this every frame while the title is up */
function paintFront(ms){
  if(!sceneOn||(ms&&ms===sceneLast))return;
  if(!still&&ms&&sceneLast>=0&&ms-sceneLast<30)return requestAnimationFrame(paintFront);
  if(!still&&sceneLast>=0&&ms)titleSway+=Math.min((ms-sceneLast)/1000,.1);
  if(ms)sceneLast=ms;
  const t=still?4:titleSway+4,w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.5),pw=Math.round(w*d),ph=Math.round(h*d);
  if(scene.width!==pw||scene.height!==ph){scene.width=pw;scene.height=ph}
  const c=scene.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.fillStyle='#2a120c';c.fillRect(0,0,pw,ph);
  /* cover the window with a slow breath in and out; a tall screen keeps the campfire side */
  const k=Math.max(w/PW,h/PH)*(1.012+(still?0:Math.sin(t*.11)*.012)),tall=w<h*1.2;
  const ox=clamp(w/2-(tall?900:PW/2)*k,w-PW*k,0),oy=(h-PH*k)*.6;
  c.setTransform(k*d,0,0,k*d,ox*d,oy*d);
  if(titlePic.complete&&titlePic.naturalWidth)c.drawImage(titlePic,0,0,PW,PH);
  const puff=(x,y,r,rgb,a)=>{c.globalAlpha=a;c.drawImage(puffOf(rgb),x-r,y-r,r*2,r*2)};
  /* a bird in flight: two jointed wings round a small body; f is the stroke, -1 down to 1 up */
  const bird=(x,y,sz,f)=>{
    c.globalAlpha=.95;c.fillStyle='#2a1210';c.beginPath();
    const mx=sz*.55,my=-f*sz*.42,ty=-f*sz*.72+Math.abs(f)*sz*.08;
    c.moveTo(x,y-sz*.1);c.quadraticCurveTo(x+mx*.7,y+my-sz*.22,x+sz*1.15,y+ty);c.quadraticCurveTo(x+mx,y+my+sz*.16,x,y+sz*.2);
    c.quadraticCurveTo(x-mx,y+my+sz*.16,x-sz*1.15,y+ty);c.quadraticCurveTo(x-mx*.7,y+my-sz*.22,x,y-sz*.1);c.fill();
    c.beginPath();c.ellipse(x,y+sz*.06,sz*.16,sz*.24,0,0,7);c.fill();
  };
  /* stars coming out, and now and then one falling */
  for(let i=0;i<26;i++){const a=.35+.45*Math.sin(t*(1.2+i%4*.5)+i*2.7);if(a>0)puff(hash(i,141,3)*PW,8+hash(i,142,3)*80,2.2,'255,240,220',a)}
  {const u=(t%13)/1.1;if(u<1){const x=980-u*240,y=24+u*90;for(let i=0;i<9;i++)puff(x+i*7,y-i*2.6,2.6-i*.22,'255,236,200',(1-i/9)*Math.sin(u*3.14))}}
  /* thin cloud drifting across the painted sky */
  for(let i=0;i<7;i++){
    const x=(hash(i,143,3)*1900+t*(6+i%3*3))%1900-280,y=50+hash(i,144,3)*170,r=90+hash(i,145,3)*110;
    c.globalAlpha=.2;c.drawImage(puffOf(i%2?'255,150,110':'150,70,110'),x-r,y-r*.11,r*2,r*.22);
    c.drawImage(puffOf(i%2?'255,150,110':'150,70,110'),x-r*.3,y-r*.18,r*1.1,r*.2);
  }
  /* the wind in the scrub, and the horse's tail */
  for(const o of growth){
    const sk=Math.sin(t*(o.hang?1.5:1.9)+o.ph)*(o.hang?.04:.035)+Math.sin(t*4.3+o.ph)*.008;
    c.save();c.globalAlpha=1;c.translate(o.x,o.y);c.transform(1,0,sk,1,0,0);c.drawImage(o.v,-o.hw,o.hang?0:-o.len);c.restore();
  }
  /* a far-off rider on the road beyond the bridge */
  {
    const u=(t*.045)%1,x=598+u*380,y=419+(u<.6?u*60:36+(u-.6)*26),hop=Math.abs(Math.sin(t*11))*2,fade=Math.min(1,u*8,(1-u)*8);
    for(let i=1;i<7;i++)puff(x-i*5-(t*22)%5,y-1-i*.8,2+i,'235,170,130',.34*fade*(1-i/7));
    c.globalAlpha=fade;c.strokeStyle='#2a100c';c.fillStyle='#2a100c';c.lineCap='round';c.lineWidth=1.4;
    for(const[dx,p]of[[-4,0],[-2,1.6],[3,3],[5,4.4]]){c.beginPath();c.moveTo(x+dx,y-5-hop);c.lineTo(x+dx+Math.sin(t*11+p)*3.5,y);c.stroke()}
    c.beginPath();c.ellipse(x,y-7-hop,7,3.2,0,0,7);c.fill();
    c.lineWidth=2.6;c.beginPath();c.moveTo(x+5,y-8-hop);c.lineTo(x+9,y-13-hop);c.lineTo(x+12,y-11-hop);c.stroke();
    c.fillRect(x-2,y-15-hop,3.6,6);c.fillRect(x-4,y-17-hop,7.5,1.6);c.fillRect(x-2,y-19-hop,3.5,2.4);
  }
  /* engine steam rolling back over the cars */
  for(let i=0;i<16;i++){const u=(t*.2+i/16)%1;puff(333-u*250+Math.sin(i*2.1+t)*7*u,414-Math.sin(u*2.2)*92+Math.cos(i*1.7)*8*u,6+u*36,u<.3?'232,196,188':'190,140,150',.6*(1-u)*Math.min(1,u*8))}
  /* chimneys in town */
  for(const[x,y,s]of[[478,372,0],[548,362,.4],[592,368,.7]])for(let i=0;i<6;i++){const u=(t*.09+i/6+s)%1;puff(x-u*26+Math.sin(t+i)*3,y-u*46,3+u*9,'205,170,175',.42*(1-u))}
  /* a flight of crows crossing, flapping and gliding, and one hawk wheeling */
  for(let i=0;i<7;i++){
    const x=(t*(24+i%3*3)+i*31+(i%2)*13+330)%1560-100,y=168+Math.abs(i-3)*11+Math.sin(t*.8+i)*8;
    bird(x,y,6+i%3*1.6,Math.sin(t*7.5+i*1.3)*(.55+.45*Math.max(0,Math.sin(t*.9+i))));
  }
  bird(900+Math.cos(t*.22)*170,120+Math.sin(t*.22)*40,17,Math.sin(t*2.6)*.55*Math.max(.15,Math.sin(t*.5)));
  /* dust on the evening wind */
  for(let i=0;i<34;i++){const x=(hash(i,131,3)*1500+t*(14+i%5*8))%1500-70,y=430+hash(i,132,3)*310+Math.sin(t+i)*6;puff(x,y,2+i%3,'255,205,150',.4)}
  /* the camp's smoke */
  for(let i=0;i<8;i++){const u=(t*.16+i/8)%1;puff(934+Math.sin(u*7+t)*9*u,560-u*105,4+u*13,'214,190,190',.34*(1-u)*Math.min(1,u*6))}
  /* the engine blowing off at the cylinders, coffee steaming, moths at the lamp */
  {const p=(t%4.2)/1.6;if(p<1)for(let i=0;i<7;i++){const u=clamp(p*1.5-i*.08,0,1);if(u>0)puff(346-u*46+i*5,470+u*14+Math.sin(i*2)*6,4+u*17,'230,205,200',.5*(1-u))}}
  for(let i=0;i<4;i++){const u=(t*.34+i/4)%1;puff(1008+Math.sin(u*8+i)*4*u,586-u*30,1.6+u*5,'235,220,215',.5*(1-u)*Math.min(1,u*5))}
  for(let i=0;i<3;i++)puff(861+Math.sin(t*(3.1+i)+i*2)*17,603+Math.cos(t*(4.3+i*.7)+i)*11,1.8,'255,235,190',.85);
  /* a tumbleweed bowling along the foreground */
  {
    const x=(t*95)%2100-200,hop=Math.abs(Math.sin(t*2.9))*34,y=718-hop;
    puff(x,736,20-hop*.2,'40,12,8',.45);
    c.save();c.globalAlpha=1;c.translate(x,y);c.rotate(t*4.6);c.lineWidth=1.7;
    for(let i=0;i<9;i++){c.strokeStyle=i%3?'#a8662e':'#5a2e14';c.beginPath();c.ellipse(Math.sin(i*4)*3,Math.cos(i*5)*3,19,6+i%4*3.6,i*.72,0,5.6);c.stroke()}
    c.restore();
  }
  /* firelight, lantern and lit windows */
  c.globalCompositeOperation='lighter';
  const flick=.8+Math.sin(t*11)*.1+Math.sin(t*23+1)*.07+Math.sin(t*4)*.05;
  puff(941,592,92*(.94+flick*.08),'255,120,30',.22*flick);puff(941,588,30,'255,190,70',.4*flick);
  for(let i=0;i<5;i++){const f=Math.sin(t*13+i*2.4);puff(928+i*7+f*2,586-Math.abs(f)*9+Math.abs(i-2)*3,6+f*2,'255,170,50',.5)}
  for(let i=0;i<12;i++){const u=(t*.42+hash(i,133,3))%1;puff(938+Math.sin(i*3+t*2.4)*20*u,582-u*120,2.4*(1-u*.6),'255,200,90',1-u)}
  for(let i=0;i<4;i++){
    const f=Math.sin(t*(8+i*1.7)+i*2),x=932+i*7,y=590,hi=16+f*7+(i%3)*4;
    c.globalAlpha=.55;c.fillStyle=i%2?'#ffb02a':'#ff6a14';c.beginPath();c.moveTo(x-5,y);c.quadraticCurveTo(x-4,y-hi*.5,x+f*4,y-hi);c.quadraticCurveTo(x+5,y-hi*.45,x+5,y);c.fill();
  }
  puff(861,607,26,'255,170,60',.28+Math.sin(t*7)*.04);
  [[414,413],[467,398],[492,397],[528,392],[545,394],[574,392],[668,393],[345,438]].forEach(([x,y],i)=>puff(x,y,9,'255,170,60',.3+Math.sin(t*2.3+i*1.9)*.12));
  puff(337,438,13,'255,200,90',.55);
  puff(885,262,120,'255,140,60',.07+Math.sin(t*.5)*.025);
  c.globalAlpha=1;c.globalCompositeOperation='source-over';
  /* dusk: the whole picture turned well down, so the sign stands out */
  c.setTransform(1,0,0,1,0,0);c.fillStyle='rgba(14,6,12,.5)';c.fillRect(0,0,pw,ph);
  if(!tall){c.setTransform(d,0,0,d,0,0);const g=c.createLinearGradient(0,0,w*.5,0);g.addColorStop(0,'rgba(18,8,6,.6)');g.addColorStop(.5,'rgba(18,8,6,.28)');g.addColorStop(1,'rgba(18,8,6,0)');c.fillStyle=g;c.fillRect(0,0,w*.5,h)}
  if(!still)requestAnimationFrame(paintFront);
}

/* ===== timber and chain, drawn once ===== */
function timber(base,dark,light){
  const c=document.createElement('canvas');c.width=360;c.height=120;const g=c.getContext('2d');
  g.fillStyle=base;g.fillRect(0,0,360,120);
  for(let i=0;i<170;i++){
    const y=hash(i,71,3)*120,x=hash(i,72,3)*360,l=30+hash(i,73,3)*130;
    g.strokeStyle=hash(i,74,3)<.6?dark:light;g.lineWidth=.6+hash(i,75,3)*1.6;
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y+(hash(i,76,3)-.5)*5,x+l,y);g.stroke();
  }
  for(let i=0;i<3;i++){const x=40+hash(i,77,3)*280,y=20+hash(i,78,3)*80;g.strokeStyle=dark;for(let r=2;r<9;r+=2.4){g.beginPath();g.ellipse(x,y,r*2.2,r*.8,0,0,7);g.stroke()}}
  return `url(${c.toDataURL()})`;
}
function chain(){
  const c=document.createElement('canvas');c.width=28;c.height=48;const g=c.getContext('2d');
  const link=(y,w)=>{for(const[col,lw]of[['#120d0b',8],['#6d625a',4.5],['#b8aa9a',1.2]]){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();g.roundRect(14-w/2,y,w,24,w/2);g.stroke()}};
  link(2,14);link(20,4);link(50,14);link(-28,4);
  return `url(${c.toDataURL()})`;
}
{const r=document.documentElement.style;
r.setProperty('--timber',timber('#6b3f22','#4a2813aa','#8d5a3466'));
r.setProperty('--oldtimber',timber('#4a2a18','#2a150aaa','#6b422666'));
r.setProperty('--chain',chain());
const s=document.createElement('style');s.textContent=`
body.front .say{display:none!important}
#modal.title{background:none!important;backdrop-filter:none!important}
#modal.title #card{position:fixed;left:0;top:0;width:380px!important;max-width:none;max-height:none;overflow:visible;margin:0;padding:0;background:none!important;border:0!important;outline:0;box-shadow:none;border-radius:0;transform-origin:0 0;display:grid;grid-template-columns:1fr 1fr;column-gap:10px;justify-items:stretch}
#modal.title #card>*{grid-column:1/-1}
#brand{position:relative;margin-top:54px;padding:20px 12px 17px;text-align:center;background:var(--timber);border:4px solid #2b160b;border-radius:8px;box-shadow:inset 0 0 0 2px #c58a4a88,inset 0 0 34px #1c0c04cc,0 14px 26px #0009}
#brand::before,#brand::after{content:'';position:absolute;bottom:100%;width:28px;height:100vh;background:var(--chain) repeat-y bottom}
#brand::before{left:34px}#brand::after{right:34px}
#brand b,#brand i,#brand span{display:block;font-style:normal;white-space:nowrap}
#brand b{font:56px/1 'Rye',serif;color:#f6e2ae;letter-spacing:.02em;text-shadow:0 2px 0 #b9853e,0 4px 0 #3a1c0a,0 7px 10px #000a}
#brand i{font:27px/1.15 'Rye',serif;color:#e39a48;letter-spacing:.2em;text-indent:.2em;text-shadow:0 3px 0 #3a1c0a}
#brand span{margin-top:8px;font:700 12px/1 'HudCond',serif;letter-spacing:.34em;text-indent:.34em;color:#e8c99a;text-transform:uppercase}
#modal.title #card button.word{position:relative;display:block;width:auto;height:44px;min-height:0;min-width:0;margin:13px 0 0;padding:0 34px;font:19px/1 'Rye',serif;letter-spacing:.03em;text-align:center;white-space:nowrap;color:#f3ddb0!important;text-shadow:0 2px 0 #1f0f06;background:var(--oldtimber)!important;border:3px solid #241208!important;border-radius:6px;box-shadow:inset 0 0 0 1px #c58a4a66,0 6px 12px #0008;cursor:pointer;outline:0;transform:none;transition:transform .12s ease-out}
#modal.title #card button.word::before,#modal.title #card button.word::after{content:'';position:absolute;top:50%;margin-top:-4px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e8d2a0,#8a6a3c 55%,#2b1a0c);box-shadow:0 1px 2px #000a}
#modal.title #card button.word::before{left:12px}#modal.title #card button.word::after{right:12px}
#modal.title #card button.word.main{height:66px;margin-top:20px;font-size:27px;color:#3b1d0c!important;text-shadow:0 1px 0 #fff6;background:url(hud/slip.webp) center/100% 100%!important;border:0!important;box-shadow:none;filter:drop-shadow(0 8px 10px #000a)}
#modal.title #card button.word.half{grid-column:auto;font-size:15px;height:38px;padding:0 22px}
#modal.title #card button.word:focus{transform:translateX(9px);color:#3b1d0c!important;text-shadow:0 1px 0 #fff6;background:url(hud/slip.webp) center/100% 100%!important;border-color:transparent!important}
#modal.title #card button.word.main:focus{transform:scale(1.045);color:#8a2414!important}
@media (max-height:560px) and (min-width:700px){
  #modal.title #card{width:720px!important;grid-template-columns:340px 1fr 1fr;column-gap:12px;align-content:start}
  #brand{grid-column:1!important;grid-row:1/span 6;align-self:start;margin-top:40px}
  #modal.title #card button.word{grid-column:2/-1;margin-top:10px}
  #modal.title #card button.word.main{margin-top:0}
  #modal.title #card button.word.half{grid-column:auto}
}
@media (prefers-reduced-motion:reduce){#modal.title #card button.word{transition:none}}
`;document.head.appendChild(s)}

/* keep the whole sign inside the window */
function homeFit(){
  if(!$('modal').classList.contains('title'))return;
  const c=$('card');c.style.transform='';
  const w=c.offsetWidth,h=c.offsetHeight,k=Math.min(1.25,(innerHeight-16)/h,(innerWidth-24)/w);
  const x=innerWidth>innerHeight*1.2?Math.max(12,Math.min(innerWidth*.06,(innerWidth-w*k)/2)):(innerWidth-w*k)/2;
  c.style.transform=`translate(${x}px,${Math.max(0,(innerHeight-h*k)/2)}px) scale(${k})`;
}
addEventListener('resize',homeFit);

function line_(label,fn,kind){
  const b=document.createElement('button');b.className='word'+(kind?' '+kind:'');b.textContent=label;b.onclick=fn;
  b.onpointerenter=()=>b.focus({preventScroll:true});
  return b;
}
/* hang the title screen's own buttons, and the rest of the list, on the sign */
function homeCard(mine){
  const c=$('card');c.innerHTML='';
  const saved=mine.length>1,resume=saved?mine[0]:null,fresh=saved?mine[1]:mine[0];
  const note=(h,p)=>menu(`<h2>${h}</h2><p>${p}</p>`,[['Back',title]]);
  const brand=document.createElement('div');brand.id='brand';brand.innerHTML='<b>SUNDOWN</b><i>TERRITORY</i><span>Ironwood · 1898</span>';
  c.appendChild(brand);
  let first;
  if(resume){first=line_('Resume trail',resume.onclick,'main');first.setAttribute('aria-label','Resume the trail');c.append(first,line_(fresh.textContent,fresh.onclick))}
  else{first=line_(fresh.textContent,fresh.onclick,'main');c.append(first)}
  const pages=()=>{resume.click();menu('<h2>Satchel and journal</h2>',[['Open the satchel',satchel],['Read the journal',journal],['Ride on',close]])};
  const level=line_(`Difficulty: ${DIFF[P.diff].n}`,()=>{P.diff=(P.diff+1)%3;picked=true;title();[...$('card').querySelectorAll('button.word')].find(b=>/^Difficulty/.test(b.textContent)).focus({preventScroll:true})});
  c.append(level,line_('Controls',()=>controls(title)));
  if(resume)c.append(line_('Satchel and journal',pages));
  c.append(
    line_('Credits',()=>note('Sundown Territory','A game by Ayush Pratap Singh<br>Ironwood Studios · 1898<br><br>Thank you for riding.'),'half'),
    line_('Quit',()=>{if(saved)save();window.close();note('So long',saved?'Your trail is saved. Close this tab whenever you like.':'Close this tab whenever you like.')},'half'));
  homeFit();
  document.fonts.ready.then(homeFit);
  if(!c.contains(document.activeElement))first.focus({preventScroll:true});
}
/* the arrow keys walk the list */
addEventListener('keydown',e=>{
  if(!$('modal').classList.contains('title')||!/^Arrow(Up|Down|Left|Right)$/.test(e.code))return;
  const all=[...$('card').querySelectorAll('button.word')];if(!all.length)return;
  const i=all.indexOf(document.activeElement),n=(i+(/Down|Right/.test(e.code)?1:-1)+all.length)%all.length;e.preventDefault();all[n].focus({preventScroll:true});
});
function howTo(back){
  menu('<h2>How to play</h2><p>Follow the yellow arrow to Mae Holloway to start the story. A ★ marks someone with work. Open the satchel to find the gang camp, traders and strangers.</p>'+help,[['Back',back]]);
}

/* sound and help sit with the controls when opened from here */
const _controlsHome=controls;controls=function(back){
  _controlsHome(back);
  if(back!==title)return;
  const done=[...$('card').querySelectorAll('button')].pop();
  const add=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;done.before(b)};
  add(`Sound: ${P.mute?'off':'on'}`,()=>{P.mute=P.mute?0:1;picked=true;controls(back)});
  add('How to play',()=>howTo(()=>controls(back)));
};

/* the sign's scaling belongs to the title screen only */
const _menuHome=menu;menu=function(h,b){$('card').style.transform='';_menuHome(h,b)};
