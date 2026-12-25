'use strict';
/* Sundown Territory: redesigned HUD and speech-bubble conversations. */
{const s=document.createElement('style');s.textContent=`
#stats,#ammo,#goal{display:none!important}
.plate{position:absolute;background:linear-gradient(160deg,#3a2416ee,#1c100aee);border:1px solid #c9a15a;box-shadow:0 0 0 3px #1c100acc,0 0 0 4px #8a6a3a88,0 6px 18px #0008;color:#f0dfb4;border-radius:6px}
#dials{position:absolute;left:calc(12px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:flex-end}
.dial{width:62px;height:62px;border-radius:50%;box-shadow:0 3px 6px #000a}.dial.low{animation:pulse .8s infinite alternate}
@keyframes pulse{to{box-shadow:0 0 9px 3px #ff3a20}}
#horseDial{width:48px;height:48px}
#purseBox{left:calc(16px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));padding:8px 14px 10px;min-width:176px}
#cash{font:400 24px 'Rye',serif;color:#ffd77a;line-height:1.1}
#honor{position:relative;height:7px;margin:7px 0 3px;border-radius:4px;background:linear-gradient(90deg,#b0301e,#6a5a4a 50%,#d8c070)}
#honor i{position:absolute;top:-3px;width:5px;height:13px;margin-left:-2px;background:#fff;border:1px solid #2b1b12;transition:left .3s}
#honTxt{font-size:11px;letter-spacing:.1em;text-transform:uppercase;opacity:.85;display:flex;justify-content:space-between;gap:10px}
#wanted{display:none;margin-top:6px;background:#e9d8b0;color:#7a1c10;font:400 14px 'Rye',serif;text-align:center;padding:2px 6px;border:2px solid #7a1c10}
#map{border:4px solid #c9a15a!important;box-shadow:0 0 0 3px #2b1b12,0 0 0 5px #8a6a3a,0 8px 20px #000a,inset 0 0 18px #0009}
#clock{right:calc(18px + env(safe-area-inset-right));top:calc(162px + env(safe-area-inset-top));padding:2px 10px;font:700 12px 'Zilla Slab',serif;white-space:nowrap}
#obj{right:calc(14px + env(safe-area-inset-right));top:calc(196px + env(safe-area-inset-top));padding:8px 12px;width:220px;border-left:4px solid #ffd23a;text-align:left}
#obj small{display:block;font-size:10px;letter-spacing:.16em;color:#ffd23a}#obj b{display:block;font-size:14px;line-height:1.25}#obj span{font-size:12px;opacity:.75}
#gun{right:calc(16px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));padding:8px 14px;width:236px}
#gunName{font:400 14px 'Rye',serif;color:#ffd77a;display:flex;justify-content:space-between;gap:8px}
#gunArt{width:150px;height:46px;display:block;margin-left:auto}
#gunRow{display:flex;justify-content:space-between;align-items:flex-end}
#res{font:400 22px 'Rye',serif}
#pips{display:flex;gap:4px;justify-content:flex-end;height:20px;margin-top:4px;align-items:center}
.pip{width:7px;height:18px;border-radius:4px 4px 1px 1px;background:linear-gradient(#d8a060 0 35%,#e8c860 35% 100%);border:1px solid #2b1b12}.pip.off{background:#0006;border-color:#c9a15a66}
#foul{height:3px;background:#0007;margin-top:5px}#foul i{display:block;height:100%}
#kit{display:flex;gap:6px;margin-top:6px;font-size:12px}#kit span{background:#0005;border:1px solid #c9a15a55;border-radius:10px;padding:0 7px}
#prompt{background:linear-gradient(#3a2416f2,#1c100af2);border:1px solid #c9a15a;border-radius:30px;padding:7px 18px;text-shadow:none!important;box-shadow:0 4px 14px #000a}#prompt:empty{display:none}
#toast{background:linear-gradient(90deg,transparent,#1c100ae8 16% 84%,transparent);border-block:1px solid #c9a15a88;padding:6px 46px;white-space:normal}
#card{background:radial-gradient(ellipse at 30% 10%,#f6e9c4,#e9d8b0 55%,#cfb680)!important;border-radius:4px}
#card button{border:1px solid #c9a15a!important;border-radius:4px}
#touch button{border-color:#c9a15a!important;box-shadow:0 0 0 3px #1c100a99,0 4px 10px #000a}
.say{position:fixed;z-index:3;pointer-events:none;transform:translate(-50%,-100%);max-width:220px;width:max-content;background:#fbf2d8;color:#2b1b12;border:2px solid #2b1b12;border-radius:16px;padding:6px 12px;font:500 13px/1.3 'Zilla Slab',serif;box-shadow:0 4px 10px #0006;animation:pop .18s ease-out}
.say::after,#modal.talk #tail{content:'';position:absolute;left:50%;bottom:-8px;width:12px;height:12px;background:inherit;border-right:2px solid #2b1b12;border-bottom:2px solid #2b1b12;transform:translateX(-50%) rotate(45deg)}
.say b{display:block;font:400 11px 'Rye',serif;color:#8a2a18}.say.bad{background:#ffe0d0;border-color:#7a1c10}.say.me{background:#dcecf4}
@keyframes pop{from{opacity:0;scale:.7}}
#modal.talk{background:linear-gradient(transparent 55%,#120a0699);display:block!important;padding:0}
#modal.talk #card{position:absolute;width:min(370px,calc(100vw - 20px))!important;max-height:calc(100vh - 20px);overflow:visible;background:none!important;border:0;outline:0;box-shadow:none;padding:0}
#bub{position:relative;background:#fbf2d8;border:3px solid #2b1b12;border-radius:22px;padding:14px 18px;box-shadow:0 10px 28px #000a;animation:pop .2s ease-out;max-height:48vh;overflow:auto}
#tail{display:none}#modal.talk #tail{display:block;background:#fbf2d8;width:18px;height:18px;bottom:auto;margin-top:-11px;position:relative}
#modal.talk #card h2{display:inline-block;font-size:14px;background:#8a2a18;color:#f8e8c0;padding:2px 12px;border-radius:10px;margin:0 0 4px}
#modal.talk #card p{margin:5px 0;font-size:16px}
#modal.talk #card button{width:max-content;max-width:100%;margin:7px 0 0 auto;border-radius:18px 18px 4px 18px;background:#dcecf4;color:#14283a;border:2px solid #14283a!important;padding:8px 16px;text-align:right;box-shadow:0 3px 8px #0007}
#modal.talk #card button:hover,#modal.talk #card button:focus-visible{background:#fff;color:#8a2a18}
.touch #dials{bottom:auto;top:calc(104px + env(safe-area-inset-top));gap:4px}.touch .dial{width:46px;height:46px}.touch #horseDial{width:36px;height:36px}
.touch #gun{right:auto;bottom:auto;left:calc(14px + env(safe-area-inset-left));top:calc(166px + env(safe-area-inset-top));width:170px;padding:5px 9px}.touch #gunArt{display:none}.touch #res{font-size:16px}.touch #pips{height:14px}.touch .pip{height:12px;width:6px}
@media(max-width:620px){#purseBox{min-width:130px;padding:5px 9px}#cash{font-size:17px}#clock{top:calc(118px + env(safe-area-inset-top))}#obj{top:calc(148px + env(safe-area-inset-top));width:150px;padding:5px 8px}#obj b{font-size:12px}}
`;document.head.appendChild(s)}

/* ===== HUD ===== */
const ICON={hp:'M12 20C5 15 3 11 3 8a4.5 4.5 0 019-1 4.5 4.5 0 019 1c0 3-2 7-9 12z',st:'M13 2L5 14h6l-1 8 9-13h-6z',fo:'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zm10-3a3 3 0 100 6 3 3 0 000-6z',horse:'M5 21V11l6-7 2-2 1 3 6 6-2 4-5-3-1 4 2 5z'};
const dial=(id,col,icon)=>`<svg class="dial" id="${id}" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#1c100a" stroke="#c9a15a" stroke-width="2"/><circle cx="32" cy="32" r="25" fill="none" stroke="#0009" stroke-width="6"/><circle class="ring" cx="32" cy="32" r="25" fill="none" stroke="${col}" stroke-width="6" stroke-dasharray="157.1" transform="rotate(-90 32 32)"/><clipPath id="c_${id}"><rect class="core" x="0" y="0" width="64" height="64"/></clipPath><g transform="translate(17.6 17.6) scale(1.2)"><path d="${icon}" fill="#5a4a3a"/></g><g clip-path="url(#c_${id})"><g transform="translate(17.6 17.6) scale(1.2)"><path class="ic" d="${icon}" fill="#f6ead0"/></g></g></svg>`;
const ui=document.createElement('div');
ui.innerHTML=`<div id="purseBox" class="plate"><div id="cash"></div><div id="honor"><i></i></div><div id="honTxt"></div><div id="wanted"></div></div>
<div id="dials">${dial('hpD','#d8432c',ICON.hp)}${dial('stD','#8ab04a',ICON.st)}${dial('foD','#e8b03a',ICON.fo)}${dial('horseDial','#6fa0d8',ICON.horse)}</div>
<div id="clock" class="plate"></div><div id="obj" class="plate"><small>OBJECTIVE</small><b></b><span></span></div>
<div id="gun" class="plate"><div id="gunName"></div><div id="gunRow"><div id="res"></div><canvas id="gunArt" width="300" height="92"></canvas></div><div id="pips"></div><div id="foul"><i></i></div><div id="kit"></div></div>`;
$('hud').appendChild(ui);
const cache={};
const put=(id,v,el)=>{if(cache[id]===v)return;cache[id]=v;(el||$(id)).innerHTML=v};
function setDial(id,ring,core){
  const k=(ring*100|0)+'/'+(core*100|0);if(cache[id]===k)return;cache[id]=k;const d=$(id);
  d.querySelector('.ring').setAttribute('stroke-dashoffset',157.1*(1-clamp(ring,0,1)));
  const r=d.querySelector('.core');r.setAttribute('y',18+28*(1-clamp(core,0,1)));
  d.classList.toggle('low',ring<.25||core<.15);
}
function gunArt(w){
  if(cache.gun===w)return;cache.gun=w;const c=$('gunArt').getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,150,46);
  const box=(x,y,wd,h,f)=>{c.fillStyle=f;c.fillRect(x,y,wd,h);c.strokeStyle='#1c100a';c.lineWidth=1;c.strokeRect(x,y,wd,h)};
  const wood=(...p)=>{c.fillStyle='#8a5230';c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill();c.strokeStyle='#1c100a';c.stroke()};
  const M='#b8bcc4',D='#6a6e78';
  if(w===0||w===3){const L=w===3?66:54;box(64,13,L,7,M);box(64,20,L-14,3,D);box(48,12,20,14,D);c.fillStyle=M;c.beginPath();c.arc(58,19,7,0,7);c.fill();c.stroke();wood(50,22,40,44,27,42,42,14,50,14);box(60,26,10,3,D);box(45,8,5,6,D);box(61+L,9,3,4,D)}
  else{const long=w===4;box(52,16,long?94:82,5,M);box(52,21,w===2?60:long?30:70,w===2?7:4,D);box(40,14,28,13,D);wood(42,15,6,24,4,40,18,39,44,28);if(w===2)box(84,22,30,9,'#8a5230');if(w===1){wood(68,21,100,21,100,27,68,27);c.strokeStyle=M;c.lineWidth=2.5;c.beginPath();c.ellipse(52,33,10,6,0,0,7);c.stroke()}if(long){box(56,6,48,6,D);box(62,11,4,4,D);box(94,11,4,4,D)}}
}
const _hud0=hud;hud=function(){
  _hud0();
  setDial('hpD',P.hp/P.maxHp,P.hCore/100);setDial('stD',P.st/100,P.sCore/100);setDial('foD',P.fo/100,P.dCore/100);
  const hs=!P.nohorse&&(P.riding||dist(P,horse)<4);$('horseDial').style.display=hs?'':'none';if(hs)setDial('horseDial',P.hhp/100,P.bond/320);
  put('cash',`$${P.money}${P.gold_t>0?' <span style="font-size:14px">★ Gold Core</span>':''}`);
  $('honor').firstChild.style.left=clamp(50+P.honor/2,2,98)+'%';
  put('honTxt',`<span>${P.honor>=30?'Honorable':P.honor<=-20?'Outlaw':'Drifter'}</span><span>${P.honor>0?'+':''}${P.honor}</span>`);
  $('wanted').style.display=P.wanted?'block':'none';if(P.wanted)put('wanted',`WANTED $${P.wanted}`);
  const w=WEAP[P.weapon],n=cap();
  put('gunName',`<span>${w.n}</span>`);gunArt(P.weapon);
  put('res',P.reload>0?'…':`${P.clip}<small style="font-size:13px;opacity:.6"> / ${P.ammo}</small>`);
  put('pips',P.reload>0?'<em>Reloading</em>':Array.from({length:n},(_,i)=>`<i class="pip${i<P.clip?'':' off'}"></i>`).join(''));
  const f=$('foul').firstChild;f.style.width=(100-P.foul)+'%';f.style.background=P.foul>60?'#d8432c':'#8ab0a0';
  put('kit',`<span>Tonic ${P.tonic}</span><span>TNT ${P.dyn}</span><span>Meat ${P.meat}</span>`);
  const o=objective(),h=time|0,sky=h>=6&&h<19?'☀':'☾';
  put('clock',`${sky} ${h%12||12} ${h<12?'AM':'PM'}${weather.k!=='clear'?' · '+weather.k:''}`);
  const ob=$('obj');put('objT',o.s,ob.querySelector('b'));
};

/* ===== floating speech bubbles ===== */
let says=[],speaker=null;
function bubbleSay(e,text,o={}){
  const i=says.findIndex(s=>s.e===e);if(i>=0){says[i].el.remove();says.splice(i,1)}
  const el=document.createElement('div');el.className='say'+(o.cls?' '+o.cls:'');
  if(o.name){const b=document.createElement('b');b.textContent=o.name;el.appendChild(b)}
  el.appendChild(document.createTextNode(text));el.style.display='none';document.body.appendChild(el);
  says.push({e,el,wait:o.delay||0,t:o.t||Math.min(5,1.6+text.length*.045)});
}
const clearSays=()=>{for(const s of says)s.el.remove();says=[]};
const scrOf=(e,z)=>{const p=iso(e.x,e.y);return[(p.x-cam.x)*Z+W/2,(p.y-z-cam.y)*Z+H/2]};
function chat(a,lines){let d=0;for(const[who,text]of lines){const e=who?a:P;bubbleSay(e,text,{delay:d,name:who?a.name:'',cls:who?'':'me'});d+=1.5}}

/* ===== conversations: the same menus, drawn as bubbles ===== */
function speakerFor(t){
  if(t==='Talk to Mae'){mae.name='Mae';return mae}
  if(t.startsWith('Approach: '))return enc&&enc.p;
  if(t==='Trade with the Trapper')return FIXED[0].e;if(t==='See the Fence')return FIXED[1].e;if(t==='Talk to the Photographer')return FIXED[2].e;
  if(t.startsWith('Talk to ')){const n=t.slice(8);return Object.values(G).find(p=>p.name===n)||GANG.find(m=>m.n===n)?.p||FIXED.find(f=>f.n===n)?.e}
  return null;
}
let typer=null;
function typeOut(root){
  clearInterval(typer);const nodes=[],w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n;(n=w.nextNode());)if(n.parentNode.tagName!=='H2')nodes.push([n,n.data]);
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  let k=0;const total=nodes.reduce((a,[,s])=>a+s.length,0);
  const draw=()=>{let left=k;for(const[n,s]of nodes){n.data=s.slice(0,Math.max(0,left));left-=s.length}};
  draw();typer=setInterval(()=>{k+=2;draw();if(k%8===0)beep(300+Math.random()*120,.04,.02,'square');if(k>=total)clearInterval(typer)},28);
  root.onclick=()=>{k=total;draw();clearInterval(typer)};
}
const REPLY={'Accept':"I'll do it.",'Not now':'Another time.','Not yet':'Not yet.','Leave':'So long.','Ride on':'Be seeing you.','Walk on':'Not my trouble.','Hand it over':'Here you are.'};
const _menuU=menu;menu=function(h,btns){
  _menuU(h,btns);const m=$('modal'),c=$('card');
  if(!speaker){m.classList.remove('talk');c.style.left=c.style.top='';return}
  m.classList.add('talk');
  const bub=document.createElement('div');bub.id='bub';
  while(c.firstChild&&c.firstChild.tagName!=='BUTTON')bub.appendChild(c.firstChild);
  const tail=document.createElement('div');tail.id='tail';c.prepend(bub,tail);
  for(const b of c.querySelectorAll('button')){const f=b.onclick,l=b.textContent;b.onclick=()=>{const say=REPLY[l]||l;f();if(say.length<48)bubbleSay(P,say,{cls:'me',t:2})}}
  typeOut(bub);place();
};
const _closeU=close;close=function(){speaker=null;clearInterval(typer);$('modal').classList.remove('talk');const c=$('card');c.style.left=c.style.top='';_closeU()};
function place(){
  if(!speaker)return;const c=$('card');let[x,y]=scrOf(speaker,62);
  const w=c.offsetWidth,h=c.offsetHeight;
  c.style.left=clamp(x-w/2,10,Math.max(10,W-w-10))+'px';c.style.top=clamp(y-($('bub')?.offsetHeight||0)-14,10,Math.max(10,H-h-10))+'px';
  const t=$('tail');if(t)t.style.left=clamp(x-parseFloat(c.style.left),28,w-28)+'px';
}
addEventListener('keydown',e=>{if(!speaker||!/^Digit[1-9]$/.test(e.code))return;$('card').querySelectorAll('button:not(:disabled)')[+e.code[5]-1]?.click()});

const HELLO=['Howdy.','Afternoon.','Fine day for it.','Evening, friend.'];
const _intU=interaction;interaction=function(){
  const a=_intU();if(!a)return a;
  if(a.text==='Greet'||a.text.startsWith('Greet ')){
    const folkNear=a.text==='Greet'?folk.find(f=>!f.alert&&dist(f,P)<1.3):PEOPLE.find(p=>'Greet '+p.name===a.text);
    if(folkNear)return{text:a.text,fn:()=>{const l=a.text==='Greet'?LINES.map(s=>s.replace(/"/g,'')):CHAT[folkNear.town?.n||'Sundown'],n=P.talked++;
      folkNear.face=Math.atan2(P.y-folkNear.y,P.x-folkNear.x);chat(folkNear,[[0,P.honor<=-20?'You looking at something?':HELLO[n%4]],[1,l[n%l.length]]])}};
  }
  const who=speakerFor(a.text);
  if(who)return{text:a.text,fn:()=>{clearSays();speaker=who;who.face=Math.atan2(P.y-who.y,P.x-who.x);a.fn();if(paused===false)speaker=null}};
  return a;
};

/* ===== ambient talk ===== */
const BANTER=[
  ['You ever sleep?','When the coffee runs out.'],['That horse of yours bit me.','Then she likes you.'],['Law is asking around town.','Let them ask.'],
  ['Stew smells different.','Do not ask what is in it.'],['We need more firewood.','You have two arms.'],['Think we will make it west?','If the money holds.']];
const TOWNTALK=[['Heard the train was robbed.','Again?'],['Prices are up at the general.','Everything is up.'],['Wolves got close last night.','Keep your lamp lit.'],['You see that stranger?','Do not stare.'],['Rain is coming.','You said that last week.']];
const BARKS=['There!','Get him!','You picked the wrong road!','Cover me!','He is the one!'];
let talkT=4,barked=new WeakSet(),lastBubble=null,cried=null;
function pairTalk(list,lines){
  for(const a of list){const b=list.find(b=>b!==a&&dist(a,b)<3.5);if(!b||dist(a,P)>9)continue;
    const[x,y]=lines[Math.random()*lines.length|0];bubbleSay(a,x,{name:a.name});bubbleSay(b,y,{delay:1.8,name:b.name});return true}
  return false;
}
const _upU=update;update=function(dt){
  _upU(dt);if(paused)return;
  if(bubble&&bubble!==lastBubble){lastBubble=bubble;bubbleSay(bubble.p,bubble.s,{name:bubble.p.name,t:bubble.t})}
  for(const f of foes)if(f.alert&&!f.flee&&!barked.has(f)&&dist(f,P)<11){barked.add(f);if(Math.random()<.5)bubbleSay(f,f.law?'Halt! In the name of the law!':BARKS[Math.random()*BARKS.length|0],{cls:'bad',t:1.8})}
  if(witness&&cried!==witness.p){cried=witness.p;bubbleSay(witness.p,'Help! Sheriff! Murder!',{cls:'bad',t:3})}
  if((talkT-=dt)<=0){talkT=R(7,13);
    if(!says.length){const g1=GANG.map(m=>m.p).filter(p=>!p.hidden);if(!pairTalk(g1,BANTER))pairTalk(PEOPLE.filter(p=>!p.hidden&&!p.alert&&p.hp>0&&dist(p,P)<9),TOWNTALK)}}
  for(let i=says.length-1;i>=0;i--){const s=says[i];if(s.wait>0)s.wait-=dt;else if((s.t-=dt)<=0){s.el.remove();says.splice(i,1)}}
};
const _rdU=render;render=function(){
  _rdU();place();
  for(const s of says){
    const[x,y]=scrOf(s.e,s.e===P&&P.riding?84:66),on=s.wait<=0&&!speaker&&!(paused&&s.e!==P)&&x>-40&&x<W+40&&y>0&&y<H+40&&!(s.e.hp<=0);
    s.el.style.display=on?'':'none';if(on){s.el.style.left=clamp(x,115,Math.max(115,W-115))+'px';s.el.style.top=Math.max(s.el.offsetHeight+6,y)+'px'}
  }
};
const _dieU=die;die=function(){speaker=null;clearSays();_dieU()};


