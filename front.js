'use strict';
/* Sundown Territory: title screen, control settings, mountain borders. */

/* ===== controls ===== */
const ACTIONS=[
  ['up','Move up','KeyW'],['down','Move down','KeyS'],['left','Move left','KeyA'],['right','Move right','KeyD'],['run','Run / gallop','ShiftLeft'],
  ['use','Use / talk','KeyE'],['reload','Reload','KeyR'],['steady','Steady Hand','Space'],['dodge','Dodge / rear','KeyC'],['tnt','Dynamite','KeyG'],
  ['swap','Next gun','Tab'],['fan','Fan the hammer','KeyX'],['lasso','Lasso','KeyZ'],['whistle','Whistle / mount','KeyH'],['tonic','Tonic','KeyT'],
  ['bag','Satchel','KeyI'],['mask','Bandana','KeyV'],['map','Map','KeyM'],['journal','Journal','KeyJ'],['quests','Quests','KeyL'],['sound','Sound','KeyN']];
const CTL_SAVE='sundown-controls';
let ctl={keys:{},size:1,lefty:false,alpha:1};
try{const d=JSON.parse(localStorage.getItem(CTL_SAVE));if(d&&d.keys)ctl=Object.assign(ctl,d)}catch(e){}
const bound=id=>ctl.keys[id]||(id==='whistle'?'KeyF':ACTIONS.find(a=>a[0]===id)[2]);
const keyName=c=>({Space:'Space',ShiftLeft:'Shift',ShiftRight:'R-Shift',ControlLeft:'Ctrl',AltLeft:'Alt',Tab:'Tab',Enter:'Enter',Backquote:'`',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Minus:'-',Equal:'=',CapsLock:'Caps'}[c]||c.replace(/^Key|^Digit/,'').replace('Numpad','Num '));
const RESERVED=/^(Escape|Digit[1-9]|Arrow|F\d|Meta)/;
/* a physical key is translated to the key the game was written for */
function translate(code){
  const a=ACTIONS.find(a=>bound(a[0])===code);if(a)return a[2];
  if(code==='KeyH'&&bound('whistle')==='KeyF')return'KeyH';
  if(ACTIONS.some(a=>a[2]===code))return null;
  if((code==='ShiftRight'&&bound('run')==='ShiftLeft'))return'ShiftLeft';
  if(code==='KeyQ'&&bound('steady')==='Space')return'Space';
  return code;
}
let listening=null;const down=new Map();
for(const type of['keydown','keyup'])addEventListener(type,e=>{
  if(!e.isTrusted)return;
  if(listening&&type==='keydown'){e.preventDefault();e.stopImmediatePropagation();listening(e.code);return}
  let to;
  if(type==='keyup'){to=down.get(e.code);down.delete(e.code);if(to===undefined)return}
  else{if(paused)return;to=translate(e.code)}
  if(to===e.code){if(type==='keydown')down.set(e.code,to);return}
  e.stopImmediatePropagation();e.preventDefault();
  if(type==='keydown'){down.set(e.code,to);if(!to)return}
  if(to)dispatchEvent(new KeyboardEvent(type,{code:to,key:e.key,repeat:e.repeat,cancelable:true}));
},true);

const touchButtons=()=>[...document.querySelectorAll('#touch button')];
let baseRight=null;
function applyControls(){
  window.lefty=ctl.lefty;
  if(!baseRight)baseRight=new Map(touchButtons().map(b=>[b,b.style.right||getComputedStyle(b).right]));
  for(const[b,r]of baseRight){b.style.zoom=ctl.size;b.style.opacity=ctl.alpha;b.style.left=ctl.lefty?r:'';b.style.right=ctl.lefty?'auto':r}
  const row=(k,d)=>`<dt>${k}</dt><dd>${d}</dd>`,n=id=>keyName(bound(id));
  help='<dl>'+row(['up','left','down','right'].map(n).join(' ')+' / arrows','Move')+ACTIONS.slice(4).map(a=>row(n(a[0]),a[1])).join('')+row('Mouse','Aim and fire')+row('1 to 5','Pick a gun')+row('+ / -','Zoom')+row('Esc','Pause')+'</dl>';
  try{localStorage.setItem(CTL_SAVE,JSON.stringify(ctl))}catch(e){}
}
function controls(back){
  listening=null;
  const again=()=>controls(back);
  menu(`<h2>Controls</h2><p>Click an action, then press the key you want. Arrows, Esc and number keys stay fixed.</p>`,[
    ...ACTIONS.map(([id,label])=>[`${label}|${keyName(bound(id))}`,()=>{}]),
    [`Touch button size: ${ctl.size<1?'Small':ctl.size>1?'Large':'Medium'}`,()=>{ctl.size=ctl.size<1?1:ctl.size>1?.85:1.15;applyControls();again()}],
    [`Touch layout: ${ctl.lefty?'Left-handed':'Right-handed'}`,()=>{ctl.lefty=!ctl.lefty;applyControls();again()}],
    [`Touch button visibility: ${ctl.alpha<1?'Faded':'Solid'}`,()=>{ctl.alpha=ctl.alpha<1?1:.55;applyControls();again()}],
    ['Reset to defaults',()=>{ctl={keys:{},size:1,lefty:false,alpha:1,gfx:ctl.gfx};applyControls();again()}],
    ['Done',()=>{listening=null;back()}]]);
  const c=$('card'),bs=[...c.querySelectorAll('button')],grid=document.createElement('div');grid.id='binds';c.insertBefore(grid,bs[0]);
  ACTIONS.forEach(([id,label],i)=>{
    const b=bs[i];b.innerHTML=`<span>${label}</span><kbd>${keyName(bound(id))}</kbd>`;grid.appendChild(b);
    b.onclick=()=>{b.lastChild.textContent='Press a key';b.classList.add('wait');
      listening=code=>{
        if(code==='Escape')return again();
        if(RESERVED.test(code)){b.lastChild.textContent='Reserved, try another';return}
        const other=ACTIONS.find(a=>a[0]!==id&&bound(a[0])===code),old=bound(id);
        if(other)ctl.keys[other[0]]=old;
        ctl.keys[id]=code;applyControls();again();
        const nb=$('card').querySelectorAll('#binds button')[i];nb.focus({preventScroll:false});
        if(other)toast(`${other[1]} moved to ${keyName(old)}`);
      }};
  });
}

/* ===== title screen ===== */
{const s=document.createElement('style');s.textContent=`
#scene{position:fixed;inset:0;width:100%;height:100%;display:none;z-index:1}
#modal{z-index:2}
body.front #hud,body.front #touch{visibility:hidden}
body.front #modal{background:transparent}
#modal.title #card{background:none!important;border:0;outline:0;box-shadow:none;color:#f8e8c0;width:min(560px,100%)!important;padding:8px;text-align:center}
#logo{font-family:'Rye',serif;line-height:.95;margin-bottom:6px;filter:drop-shadow(0 6px 0 #2a0e08) drop-shadow(0 12px 22px #000a)}
#logo span{display:block;background:linear-gradient(#fff3c4,#f0b040 55%,#c0561c);-webkit-background-clip:text;background-clip:text;color:transparent}
#logo .a{font-size:clamp(46px,11vw,92px)}#logo .b{font-size:clamp(28px,6.6vw,54px);letter-spacing:.14em}
#tag{font:700 14px 'Zilla Slab',serif;letter-spacing:.32em;text-transform:uppercase;margin:12px 0 18px;text-shadow:0 2px 6px #000}
#tag::before,#tag::after{content:' ✦ ';color:#ffd23a}
#modal.title #card button{width:min(300px,86%);margin:9px auto 0;background:linear-gradient(#4a2c18ee,#1e100aee);color:#f8e8c0;border:2px solid #d8aa5a!important;box-shadow:0 0 0 3px #1c100acc,0 6px 14px #0008;font:400 19px 'Rye',serif;padding:11px;transition:transform .12s}
#modal.title #card button:hover,#modal.title #card button:focus-visible{background:linear-gradient(#b8401e,#7a2010);transform:scale(1.05)}
#modal.title #card .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:8px}
#modal.title #card .row button{width:auto;font:700 14px 'Zilla Slab',serif;padding:8px 14px;margin:0}
#binds{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px;margin:8px 0}
#card #binds button{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:0;padding:6px 8px 6px 12px;font-size:14px;text-align:left}
#binds kbd{font:700 13px 'Zilla Slab',serif;background:#f6e9c4;color:#2b1b12;border-radius:4px;padding:2px 9px;box-shadow:0 3px 0 #8a6a3a;white-space:nowrap}
#binds .wait kbd{background:#ffd23a;animation:pulse .5s infinite alternate}
@media(max-height:620px){#logo .a{font-size:44px}#logo .b{font-size:26px}#tag{margin:6px 0}#modal.title #card button{padding:7px;font-size:16px;margin-top:6px}}
`;document.head.appendChild(s)}
const scene=document.createElement('canvas');scene.id='scene';scene.setAttribute('aria-hidden','true');document.body.appendChild(scene);
let sceneOn=false,sceneT=0;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let sceneLast=-99;
function paintFront(ms){
  if(!sceneOn)return;
  if(!still&&ms-sceneLast<32)return requestAnimationFrame(paintFront);
  sceneLast=ms;
  const t=still?0:ms/1000,w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1);
  if(scene.width!==Math.round(w*d)){scene.width=w*d;scene.height=h*d}
  const c=scene.getContext('2d');c.setTransform(d,0,0,d,0,0);
  const path=(f,...p)=>{c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
  const disc=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  const hz=h*.68;
  let gr=c.createLinearGradient(0,0,0,hz);for(const[s,col]of[[0,'#1b1030'],[.35,'#5a2050'],[.62,'#b83c34'],[.82,'#ee7a2a'],[1,'#ffc65a']])gr.addColorStop(s,col);
  c.fillStyle=gr;c.fillRect(0,0,w,h);
  for(let i=0;i<90;i++)disc(hash(i,1,71)*w,hash(i,2,71)*hz*.4,.5+hash(i,3,71),`rgba(255,240,220,${.3+.3*Math.sin(t*2+i)})`);
  const sx=w*.7,sy=hz-h*.1,R0=Math.min(w,h)*.13;
  gr=c.createRadialGradient(sx,sy,R0*.6,sx,sy,R0*4);gr.addColorStop(0,'#ffe69acc');gr.addColorStop(1,'#ffb04000');c.fillStyle=gr;c.fillRect(0,0,w,h);
  disc(sx,sy,R0,'#ffe8a0');
  for(let i=0;i<5;i++){const x=((hash(i,4,71)*w*1.4+t*(4+i))%(w+400))-200,y=h*(.12+i*.075);c.fillStyle=`rgba(${120+i*20},${40+i*8},70,.45)`;for(let k=0;k<6;k++){c.beginPath();c.ellipse(x+k*34,y+Math.sin(k*2+i)*5,46-Math.abs(k-2.5)*8,7,0,0,7);c.fill()}}
  /* three mountain ranges */
  [['#8a3450',h*.24,150,0,true],['#5c2240',h*.17,110,7,true],['#38162c',h*.1,80,19,false]].forEach(([col,tall,step,seed,snow],L)=>{
    const pts=[0,h];const peaks=[];
    for(let i=-1;i*step<w+step;i++){const x=i*step+hash(i+9,seed,73)*step*.5,y=hz-tall*(.45+hash(i+9,seed+1,73)*.75)+L*14;pts.push(x,y);peaks.push([x,y]);pts.push(x+step*.55,hz-tall*.18+L*14+hash(i+9,seed+2,73)*14)}
    pts.push(w,h);path(col,...pts);
    for(const[x,y]of peaks){path('#ffb06a2c',x,y,x+step*.3,y+tall*.42,x+step*.08,y+tall*.3,x+step*.1,y+tall*.55);if(snow&&y<hz-tall*.85)path('#f6d8c8',x,y,x+14,y+17,x+6,y+14,x+1,y+23,x-5,y+13,x-13,y+18)}
  });
  gr=c.createLinearGradient(0,hz,0,h);gr.addColorStop(0,'#6a2c1c');gr.addColorStop(1,'#160a06');c.fillStyle=gr;c.fillRect(0,hz+h*.02,w,h);
  /* mesa with rider */
  const mx=Math.min(w*.18,240),my=hz-h*.04;
  path('#1e0c10',mx-190,h,mx-120,my+40,mx-96,my,mx+70,my-6,mx+92,my+30,mx+200,h);
  c.save();c.translate(mx-10,my-4);const k=Math.max(.8,Math.min(1.5,h/600));c.scale(k,k);c.fillStyle=c.strokeStyle='#14070a';c.lineCap='round';
  const leg=(a,b,x,y,wd=5)=>{c.lineWidth=wd;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()};
  leg(-20,-30,-24,0);leg(-12,-28,-10,0);leg(16,-28,14,0);leg(22,-32,30,-12);leg(30,-12,24,-3,4);
  c.beginPath();c.ellipse(0,-34,28,13,-.05,0,7);c.fill();path('#14070a',14,-42,32,-66,42,-64,30,-34);path('#14070a',30,-68,42,-72,58,-52,50,-48,38,-58);path('#14070a',33,-68,36,-78,40,-69);
  leg(-26,-38,-40+Math.sin(t*1.6)*4,-12,7);
  path('#14070a',-10,-44,8,-46,6,-74,-8,-72);disc(-1,-81,8,'#14070a');c.fillRect(-16,-88,32,4);c.fillRect(-8,-97,15,10);leg(-4,-48,10,-22,6);leg(2,-66,20,-52,4);c.restore();
  for(const[fx,s,o]of[[.86,1.3,0],[.95,.8,1],[.56,.45,2],[.4,.32,3]]){const x=w*fx,y=hz+h*.06+s*h*.1;c.strokeStyle='#170a0c';c.lineCap='round';
    leg(x,y,x,y-110*s,18*s);leg(x,y-55*s,x-28*s,y-60*s,12*s);leg(x-28*s,y-60*s,x-28*s,y-90*s,12*s);leg(x,y-70*s,x+26*s,y-76*s,12*s);leg(x+26*s,y-76*s,x+26*s,y-(98+o*3)*s,12*s)}
  for(let i=0;i<5;i++){const x=(w*.3+i*46+t*18)%(w+100),y=h*.2+Math.sin(t+i)*9+i*13,f=Math.sin(t*5+i)*5;c.strokeStyle='#2a0c18';c.lineWidth=2;c.beginPath();c.moveTo(x-9,y-f);c.lineTo(x,y);c.lineTo(x+9,y-f);c.stroke()}
  for(let i=0;i<40;i++)disc((hash(i,5,79)*w+t*(12+i%5*7))%w,hz+hash(i,6,79)*(h-hz),1+i%3*.6,'#ffb06a33');
  gr=c.createRadialGradient(w/2,h*.45,h*.2,w/2,h*.45,Math.max(w,h)*.75);gr.addColorStop(0,'#0000');gr.addColorStop(1,'#000b');c.fillStyle=gr;c.fillRect(0,0,w,h);
  if(!still)requestAnimationFrame(paintFront);
}
addEventListener('resize',()=>{if(sceneOn&&still)paintFront(0)});
function showScene(on){
  if(on===sceneOn)return;sceneOn=on;sceneLast=-99;scene.style.display=on?'block':'none';document.body.classList.toggle('front',on);if(on)requestAnimationFrame(paintFront);
}
const _menuF=menu;menu=function(h,b){$('modal').classList.remove('title');_menuF(h,b)};
const _closeF=close;close=function(){listening=null;showScene(false);$('modal').classList.remove('title');_closeF()};
const _titleF=title;title=function(){
  if(!picked)try{const d=JSON.parse(localStorage.getItem(SAVE));if(d&&d.p){P.diff=d.p.diff??P.diff;P.mute=d.p.mute??P.mute}}catch(e){}
  _titleF();showScene(true);$('modal').classList.add('title');
  const c=$('card'),mine=[...c.querySelectorAll('button')];c.innerHTML='<h1 id="logo"><span class="a">SUNDOWN</span><span class="b">TERRITORY</span></h1><p id="tag">Ride. Draw. Survive.</p>';
  for(const b of mine)c.appendChild(b);
  const btn=(l,fn,to=c)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;to.appendChild(b)};
  btn('Controls',()=>controls(title));
  const row=document.createElement('div');row.className='row';c.appendChild(row);
  btn('How to play',()=>menu('<h2>How to play</h2><p>Follow the yellow arrow to Mae Holloway to start the story. A ★ marks someone with work. Open the satchel to find the gang camp, traders and strangers.</p>'+help,[['Back',title]]),row);
  btn(`Difficulty: ${DIFF[P.diff].n}`,()=>{P.diff=(P.diff+1)%3;title()},row);
  btn(`Sound: ${P.mute?'off':'on'}`,()=>{P.mute=P.mute?0:1;title()},row);
  mine[0].focus({preventScroll:true});c.scrollTop=0;
};
/* difficulty and sound picked on the title screen survive Start and Continue */
let pick=null,picked=false;
$('card').addEventListener('click',e=>{if(/^(Continue|Start)/.test(e.target.textContent)&&$('modal').classList.contains('title'))pick={diff:P.diff,mute:P.mute,touched:picked}},true);
$('card').addEventListener('click',e=>{if(/^(Difficulty|Sound)/.test(e.target.textContent))picked=true},true);
$('card').addEventListener('click',()=>{if(pick){if(pick.touched){P.diff=pick.diff;P.mute=pick.mute}pick=null;picked=false}});

const _pauseF=pause;pause=function(){
  _pauseF();const c=$('card');
  const add=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;c.insertBefore(b,c.querySelectorAll('button')[1])};
  add('Controls',()=>controls(pause));add('Main menu',()=>{save();title()});
};
const _hudF=hud;hud=function(){
  _hudF();const p=$('prompt'),s=p.textContent;
  if(s.startsWith('[E] '))p.textContent=`[${keyName(bound('use'))}] ${s.slice(4)}`;
  else if(s.startsWith('Low health: press T'))p.textContent=`Low health: press ${keyName(bound('tonic'))} for tonic`;
};
applyControls();

/* one key for the horse: dismount, mount when close, otherwise whistle */
const _whistleF=whistle;whistle=function(){
  if(aboard)return;
  if(P.riding){P.riding=false;horse.x=P.x;horse.y=P.y;move(P,.7,-.7);return}
  if(!P.nohorse&&dist(P,horse)<1.8){P.riding=true;P.x=horse.x;P.y=horse.y;horse.coming=false;noise(.15,600,.2);return}
  _whistleF();
};
$('bHorse').textContent='Horse';
const _hudH=hud;hud=function(){
  _hudH();if(document.body.classList.contains('touch'))return;
  const p=$('prompt'),s=p.textContent,k=keyName(bound('whistle'));
  if(s.endsWith('Dismount'))p.textContent=`[${k}] Dismount`;
  else if(s.endsWith('Tend or mount your horse'))p.textContent=`[${k}] Mount · [${keyName(bound('use'))}] Tend your horse`;
};

/* ===== mountains past the edge of the map ===== */
const RANGE={
  snow:{a:'#8d9bb0',b:'#5e6b84',c:'#b8c4d4',base:'#aab6c8'},
  red:{a:'#b4603c',b:'#7c3824',c:'#d8905c',base:'#8a4a30'},
  pine:{a:'#73805a',b:'#4c5a42',c:'#98a070',base:'#59633e'},
  sand:{a:'#a8704a',b:'#754832',c:'#cf9a6a',base:'#8d6038'}};
const mounts=new Map();
function mountain(kind,v){
  const key=kind+v;let m=mounts.get(key);if(m)return m;
  const W0=260,H0=260,c=document.createElement('canvas');c.width=W0*2;c.height=H0*2;
  const main=g;g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);
  const R1=i=>hash(v,i,kind.length+83),P0=RANGE[kind],X=130,Y=225,w=92+R1(1)*30,h=110+R1(2)*75;
  g.lineJoin='round';ell(X+14,Y+4,w*1.08,26,'#1c0c0444');
  if(kind==='red'){
    const top=Y-h*.8,tw=w*(.42+R1(3)*.18);
    shape([X-w,Y,X-w*.72,Y-h*.3,X-tw-6,Y-h*.38,X-tw,top+6,X-tw*.5,top-7,X+tw*.3,top+2,X+tw,top-4,X+tw+8,Y-h*.4,X+w*.8,Y-h*.24,X+w,Y-2,X+w*.3,Y+20,X-w*.4,Y+18],P0.a);
    shape([X+tw*.15,top+2,X+tw,top-4,X+tw+8,Y-h*.4,X+w*.8,Y-h*.24,X+w,Y-2,X+w*.3,Y+20,X+tw*.3,Y-h*.3],P0.b,null);
    for(let i=1;i<7;i++){const y=top+i*(Y-top)/7,s=tw+(w-tw)*(i/7)**2;line(X-s*.92,y+R1(i+9)*5,X+s*.9,y+R1(i+19)*7-3,i%2?'#e8a87077':'#5a241866',i%2?3:2)}
    for(let i=0;i<9;i++){const x=X-tw+R1(i+30)*tw*2;line(x,top+8,x+R1(i+40)*8-4,top+14+R1(i+50)*h*.34,'#5a241888',2)}
    shape([X-tw,top+6,X-tw*.5,top-7,X+tw*.3,top+2,X+tw,top-4,X+tw*.5,top+9,X-tw*.3,top+12],P0.c);
  }else{
    const px=X+(R1(3)-.5)*w*.45,py=Y-h,lx=X-w*.5,ly=Y-h*(.45+R1(4)*.25),rx=X+w*.55,ry=Y-h*(.4+R1(5)*.3);
    shape([X-w,Y,lx-14,ly+22,lx,ly,lx+w*.14,ly+12,px-12,py+22,px,py,px+15,py+27,rx-14,ry+14,rx,ry,rx+16,ry+27,X+w,Y-3,X+w*.35,Y+20,X-w*.35,Y+19],P0.a);
    shape([px,py,px+15,py+27,rx-14,ry+14,rx,ry,rx+16,ry+27,X+w,Y-3,X+w*.35,Y+20,px+22,Y-h*.3,px-4,py+h*.34,px+9,py+h*.2],P0.b,null);
    shape([lx,ly,lx+9,ly+34,lx-4,Y-h*.14,lx+22,Y+14,lx+26,ly+40],P0.b+'aa',null);
    for(const[x,y]of[[px,py],[lx,ly],[rx,ry]]){line(x,y,x-13,y+29,P0.c,3);line(x-13,y+29,x-9,y+52,P0.c,1.5)}
    for(let i=0;i<34;i++){const x=X-w*.75+R1(i+60)*w*1.5,y=Y-R1(i+100)*h*.34;line(x,y,x+R1(i+7)*12-6,y+5+R1(i+8)*9,i%2?'#2a160c55':'#ffe0b844',1.4)}
    if(kind==='snow'||(kind==='sand'&&h>160))for(const[x,y,s]of[[px,py,1],[lx,ly,.6],[rx,ry,.55]])
      if(kind==='snow'||s===1)shape([x,y,x+15*s,y+27*s,x+19*s,y+46*s,x+7*s,y+35*s,x+3*s,y+56*s,x-7*s,y+33*s,x-17*s,y+47*s,x-13*s,y+22*s],'#f4f8fc',null);
    if(kind==='pine'||kind==='snow')for(let i=0;i<(kind==='pine'?70:22);i++){const u=R1(i+200),x=X-w*.88+u*w*1.76,y=Y+12-R1(i+300)*h*(kind==='pine'?.46:.2)*(1-Math.abs(u-.5)),s=5+R1(i+400)*5;
      shape([x-s*.7,y,x,y-s*2.2,x+s*.7,y],i%3?'#2c4630':'#3d5c3c',null);if(kind==='snow')line(x-s*.3,y-s*1.3,x,y-s*2.2,'#eef3f8',1.5)}
  }
  for(let i=0;i<16;i++){const x=X-w+R1(i+500)*w*2,y=Y+4+R1(i+520)*14,r=3+R1(i+540)*7;blob(x,y-r*.3,r,r*.65,P0.a);ell(x-r*.3,y-r*.55,r*.4,r*.2,P0.c)}
  g=main;m={c,X,Y,w,h:Y-10};m.h=h;mounts.set(key,m);return m;
}
const ridge=[];
{const kindAt=(x,y)=>{const t=tile[clamp(y|0,1,N-2)*N+clamp(x|0,1,N-2)];return t===6?'snow':t===8?'red':t===2||t===7?'pine':'sand'};
  const rows=[[.8,.2],[2.4,.44],[5,.68],[8,.92],[11.5,1.08],[15.5,1.2],[20,1.3],[25,1.38],[31,1.45]];
  rows.forEach(([o,s],r)=>{for(let i=-30;i<=N+30;i+=r<2?2.2:3.5){
    for(const[side,x,y]of[[0,i,-o],[1,-o,i],[2,i,N+o],[3,N+o,i]]){
      if(side<2&&((side===0&&i<-o)||(side===1&&i<-o+2)||i>N+o))continue;
      if(side>=2&&(i<-o||i>N+o))continue;
      const h=hash(i*7|0,side*31+r,89),jx=x+(side%2?h*1.6-.8:hash(i|0,r,90)*2-1),jy=y+(side%2?hash(i|0,r,91)*2-1:h*1.6-.8);
      let sc=s*(.8+h*.45);
      if(side>=2)sc=Math.min(sc,Math.max(.16,(o*32-40)/190));
      ridge.push({x:jx,y:jy,front:side>=2,kind:kindAt(x,y),v:h*5|0,s:sc,flip:hash(i|0,side+r,92)>.5,haze:r});
    }
  }});
  ridge.sort((a,b)=>(a.x+a.y)-(b.x+b.y));
}
/* The ground never moves, so it is painted once into screen-aligned tiles and copied each frame. */
const EDGE=[];
{const kindAt=(x,y)=>{const t=tile[clamp(y|0,1,N-2)*N+clamp(x|0,1,N-2)];return t===6?'snow':t===8?'red':t===2||t===7?'pine':'sand'};
  for(let i=-48;i<N+48;i+=8)for(const q of[[[i,0],[i+8,0],[i+8,-48],[i,-48]],[[i,N],[i+8,N],[i+8,N+48],[i,N+48]],[[0,i],[0,i+8],[-48,i+8],[-48,i]],[[N,i],[N,i+8],[N+48,i+8],[N+48,i]]]){
    const mx=(q[0][0]+q[1][0])/2,my=(q[0][1]+q[1][1])/2;EDGE.push({col:RANGE[kindAt(mx,my)].base,p:q.map(([x,y])=>iso(x,y))});
  }}
function paintRange(front,x0,y0,x1,y1){
  for(const r of ridge){
    if(r.front!==front)continue;
    const p=iso(r.x,r.y);if(p.x+160*r.s<x0||p.x-160*r.s>x1||p.y+50*r.s<y0||p.y-240*r.s>y1)continue;
    const m=mountain(r.kind,r.v);
    g.save();g.translate(p.x,p.y);g.scale(r.flip?-r.s:r.s,r.s);g.drawImage(m.c,-m.X,-m.Y,260,260);g.restore();
  }
}
const gtiles=new Map();let gScale=0,gSize=192,gUsed=chunks.size;
function bakeGround(tx,ty){
  const c=document.createElement('canvas'),px=Math.round(gSize*gScale);c.width=c.height=px;
  const x0=tx*gSize,y0=ty*gSize,x1=x0+gSize,y1=y0+gSize,main=g;
  g=c.getContext('2d');g.setTransform(gScale,0,0,gScale,-x0*gScale,-y0*gScale);
  try{
    const near=[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].some(([ix,iy])=>{const x=iy/TH+ix/TW,y=iy/TH-ix/TW;return Math.min(x,y,N-x,N-y)<14});
    g.fillStyle='#6a5a40';g.fillRect(x0,y0,gSize,gSize);
    if(near){
      for(const q of EDGE){const xs=q.p.map(p=>p.x),ys=q.p.map(p=>p.y);if(Math.max(...xs)<x0||Math.min(...xs)>x1||Math.max(...ys)<y0||Math.min(...ys)>y1)continue;
        poly(q.p.flatMap(p=>[p.x,p.y]),q.col);g.strokeStyle=q.col;g.lineWidth=1.5;g.stroke()}
      for(let y=Math.floor(y0/56)-1;y<=y1/56;y++)for(let x=Math.floor(x0/96)-1;x<=x1/96;x++){
        const a=hash(x,y,61),px=x*96+a*96,py=y*56+hash(x,y,62)*56;ell(px,py,26+a*34,9+hash(x,y,62)*12,a<.5?'#0000001c':'#ffffff14');
        for(let i=0;i<3;i++){const u=px+hash(x,y,63+i)*70-35,v=py+hash(x,y,70+i)*36-18;ell(u,v,3,1.8,i%2?'#ffffff44':'#2a160c66')}
      }
      paintRange(false,x0,y0,x1,y1);
    }
    const hw=CH*TW/2+48,hh=CH*TH/2+40;
    for(let cy=0;cy<N/CH;cy++)for(let cx=0;cx<N/CH;cx++){
      const o=iso(cx*CH+CH/2,cy*CH+CH/2);if(o.x+hw<x0||o.x-hw>x1||o.y+hh<y0||o.y-hh>y1)continue;
      const key=cx+cy*99;let ch=chunks.get(key);
      if(!ch){ch=makeChunk(cx,cy);chunks.set(key,ch);if(chunks.size>60)chunks.delete(chunks.keys().next().value)}
      g.drawImage(ch.c,ch.x,ch.y,ch.w,ch.h);
    }
    if(near)paintRange(true,x0,y0,x1,y1);
  }finally{g=main}
  return c;
}
/* the first piece of terrain a tile still lacks, so that it can be made on a frame of its own */
function missingChunk(tx,ty){
  const x0=tx*gSize,y0=ty*gSize,x1=x0+gSize,y1=y0+gSize,hw=CH*TW/2+48,hh=CH*TH/2+40;
  for(let cy=0;cy<N/CH;cy++)for(let cx=0;cx<N/CH;cx++){
    const o=iso(cx*CH+CH/2,cy*CH+CH/2);if(o.x+hw<x0||o.x-hw>x1||o.y+hh<y0||o.y-hh>y1)continue;
    if(!chunks.has(cx+cy*99))return[cx,cy];
  }
}
let gUsedFresh=false,aheadJob=null;
const heading={x:1,y:0,px:0,py:0};
function prepare(x0,y0,x1,y1,get){
  const dx=cam.x-heading.px,dy=cam.y-heading.py;heading.px=cam.x;heading.py=cam.y;
  if(Math.hypot(dx,dy)>.3&&Math.hypot(dx,dy)<60){heading.x=dx;heading.y=dy}
  const sx=Math.sign(Math.round(heading.x/Math.hypot(heading.x,heading.y)*1.4)),sy=Math.sign(Math.round(heading.y/Math.hypot(heading.x,heading.y)*1.4));
  let best=null,score=1e9;
  /* one tile all round, and a second one on the side you are moving toward */
  for(let y=y0-1-(sy<0);y<=y1+1+(sy>0);y++)for(let x=x0-1-(sx<0);x<=x1+1+(sx>0);x++){
    if(gtiles.has(x+','+y))continue;
    const ring=Math.max(x0-x,x-x1,y0-y,y-y1,0),d=ring*1e4+Math.hypot(x*gSize+gSize/2-(cam.x+sx*400),y*gSize+gSize/2-(cam.y+sy*300));
    if(d<score){score=d;best=[x,y]}
  }
  if(best){const c=missingChunk(...best);if(c){chunks.set(c[0]+c[1]*99,makeChunk(...c));if(chunks.size>60)chunks.delete(chunks.keys().next().value)}else get(...best)}
  else warmBuilding();
}
drawGround=function(){
  groundShake();
  const m=g.getTransform(),S=m.a;
  if(S!==gScale){gScale=S;gSize=Math.round(192*S)/S;gtiles.clear()}
  const x0=Math.floor((cam.x-W/Z/2)/gSize),x1=Math.floor((cam.x+W/Z/2)/gSize),y0=Math.floor((cam.y-H/Z/2)/gSize),y1=Math.floor((cam.y+H/Z/2)/gSize);
  const get=(x,y)=>{const k=x+','+y;let c=gtiles.get(k);if(c){gtiles.delete(k);gtiles.set(k,c);return c}c=bakeGround(x,y);gtiles.set(k,c);gUsedFresh=true;return c};
  const px=Math.round(gSize*S),e=Math.round(m.e),f=Math.round(m.f);
  g.save();g.setTransform(1,0,0,1,0,0);
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)g.drawImage(get(x,y),e+x*px,f+y*px);
  g.restore();
  /* get ready for where you are heading, one small job per frame */
  aheadJob=()=>prepare(x0,y0,x1,y1,get);
  const keep=(x1-x0+5)*(y1-y0+5);while(gtiles.size>keep)gtiles.delete(gtiles.keys().next().value);
  waterShimmer();
  groundDetails();
};

/* ===== graphics quality ===== */
/* always drawn at the screen's full sharpness */
ctl.gfx='sharp';
function targetDpr(){return Math.min(devicePixelRatio||1,2)}
resize=function(){
  const d=targetDpr();window.DPR=d;W=innerWidth;H=innerHeight;cv.width=Math.round(W*d);cv.height=Math.round(H*d);cv.style.width=W+'px';cv.style.height=H+'px';
  Z=W<620?.8:W>1500?1.3:1;g.setTransform(d,0,0,d,0,0);
};
function requality(){applyZoom();chunks.clear();houses.clear();gtiles.clear();gScale=0}
requality();
addEventListener('resize',()=>{applyZoom();gtiles.clear()});
const _renderQ=render;render=function(){
  _renderQ();
  if(gUsedFresh)gUsedFresh=false;else if(aheadJob)aheadJob();
  aheadJob=null;
};
/* the HUD only needs ten updates a second, which pays for the busier towns */
let hudAt=0;
const _hudT10=hud;hud=function(){const t=performance.now();if(t-hudAt<100)return;hudAt=t;_hudT10()};
