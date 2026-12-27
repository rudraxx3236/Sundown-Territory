'use strict';
/* Sundown Territory: game controller support, volume levels, full screen and a completion score. */

/* ----- volume: everything the game plays goes through one master level ----- */
const volumeNow=()=>ctl.vol??1;
let master=null;
{const AC=window.AudioContext;
  if(AC)window.AudioContext=function(){
    const c=new AC(),m=c.createGain();m.gain.value=volumeNow();m.connect(c.destination);
    Object.defineProperty(c,'destination',{value:m});master=m;return c;
  }}
const _applyPad=applyControls;applyControls=function(){
  _applyPad();
  help=help.replace('</dl>','<dt>Controller</dt><dd>Left stick moves, right stick aims, right trigger fires, A uses, B rolls</dd></dl>');
  if(master)master.gain.value=volumeNow();
};
applyControls();

const fullOn=()=>!!document.fullscreenElement;
const _pausePad=pause;pause=function(){
  _pausePad();const c=$('card');
  const add=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=fn;const near=c.querySelectorAll('button')[1];near?near.before(b):c.appendChild(b);return b};
  add(`Volume: ${Math.round(volumeNow()*100)}%`,()=>{const v=volumeNow();ctl.vol=v>.75?.75:v>.5?.5:v>.25?.25:1;applyControls();beep(660,.2);pause()});
  if(document.fullscreenEnabled)add(`Full screen: ${fullOn()?'on':'off'}`,()=>{
    Promise.resolve(fullOn()?document.exitFullscreen():document.documentElement.requestFullscreen()).then(()=>{if(paused)pause()}).catch(()=>toast('Full screen is not allowed here'));
  });
};

/* ----- completion score in the journal ----- */
function progressRows(){
  const bits=(n,v)=>[...Array(n).keys()].filter(i=>v>>i&1).length;
  return[
    ['Story chapters',Math.min(P.ch,CHAPTERS.length),CHAPTERS.length],
    ['Side quests',Q.filter(isDone).length,Q.length],
    ['Bounties',Math.min(P.done,BOUNTIES.length),BOUNTIES.length],
    ['Places found',bits(PLACES.length,P.found),PLACES.length],
    ['Challenges',bits(GOALS.length,P.claimed),GOALS.length]
  ];
}
const _journalPad=journal;journal=function(){
  _journalPad();
  const rows=progressRows(),all=Math.floor(rows.reduce((s,[,a,b])=>s+a/b,0)/rows.length*100);
  const d=document.createElement('div');
  d.innerHTML=`<p style="text-align:center;margin:4px 0"><b>Territory ${all}% complete</b></p><p style="text-align:center;font-size:14px;margin:0 0 8px">${rows.map(([n,a,b])=>`${n} ${a}/${b}`).join(' · ')}</p>`;
  $('card').querySelector('h2').after(d);
};

/* ----- game controller (standard layout, as browsers report Xbox and PlayStation pads) ----- */
const PAD={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,BACK:8,START:9,UP:12,DOWN:13,LEFT:14,RIGHT:15};
const held=[];
const key=code=>{dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));setTimeout(()=>dispatchEvent(new KeyboardEvent('keyup',{code})),60)};
const press=id=>$(id).dispatchEvent(new PointerEvent('pointerdown',{cancelable:true}));
const dead=v=>Math.abs(v)<.22?0:v;
function menuButtons(){return[...(cs?$('cineChoice'):$('card')).querySelectorAll('button')].filter(b=>!b.disabled&&b.offsetParent)}
function stepFocus(by){
  const list=menuButtons();if(!list.length)return;
  const i=list.indexOf(document.activeElement);
  list[i<0?0:(i+by+list.length)%list.length].focus();
}
function inMenu(hit,ax,ay){
  const list=menuButtons(),focused=list.includes(document.activeElement)?document.activeElement:null;
  if(hit(PAD.UP)||hit(PAD.LEFT))stepFocus(-1);
  if(hit(PAD.DOWN)||hit(PAD.RIGHT))stepFocus(1);
  const tilt=Math.abs(ay)>.6?Math.sign(ay):0;
  if(tilt&&!held.tilt)stepFocus(tilt);
  held.tilt=tilt;
  if(cs){
    if(hit(PAD.A)){if(cs.choosing){if(focused)focused.click()}else advance()}
    if(hit(PAD.B)||hit(PAD.START))skipCine();
    return;
  }
  const draw=list.find(b=>b.textContent==='DRAW');
  if(draw){if(hit(PAD.A)||hit(PAD.RT))draw.dispatchEvent(new PointerEvent('pointerdown',{cancelable:true}));return}
  if(hit(PAD.A)){if(focused)focused.click();else stepFocus(1)}
  if(hit(PAD.B)||hit(PAD.START)){
    const out=list.find(b=>/^(Back to the trail|Leave|Close|Done|Back|Not yet|Ride on|Continue)/.test(b.textContent));
    if(out&&!$('modal').classList.contains('title'))out.click();
  }
}
function padShoot(ax,ay){
  if(steady||Math.hypot(ax,ay)<.35)return press('bFire');
  const p=iso(P.x,P.y),m=Math.hypot(ax,ay);
  shoot(unproject((p.x-cam.x)*Z+W/2+ax/m*170*Z,(p.y-cam.y)*Z+H/2+ay/m*170*Z));
}
function padFrame(){
  requestAnimationFrame(padFrame);
  const pad=navigator.getGamepads&&[...navigator.getGamepads()].find(p=>p&&p.connected&&p.mapping==='standard');
  if(!pad){if(stick&&stick.id==='pad')stick=null;return}
  const now_=pad.buttons.map(b=>b.pressed||b.value>.5),was=held.slice(0,now_.length);
  now_.forEach((v,i)=>held[i]=v);
  const hit=i=>now_[i]&&!was[i];
  const[lx=0,ly=0,rx=0,ry=0]=pad.axes.map(dead);
  if(paused){if(stick&&stick.id==='pad')stick=null;return inMenu(hit,lx,ly)}
  if(lx||ly){const m=Math.max(1,Math.hypot(lx,ly));if(!stick||stick.id==='pad')stick={id:'pad',x:0,y:0,dx:lx/m,dy:ly/m}}
  else if(stick&&stick.id==='pad')stick=null;
  if(hit(PAD.RT))padShoot(rx,ry);
  if(hit(PAD.LT))toggleSteady();
  if(hit(PAD.A))use();
  if(hit(PAD.B))key('KeyC');
  if(hit(PAD.X))reload();
  if(hit(PAD.Y))whistle();
  if(hit(PAD.LB))drink();
  if(hit(PAD.RB))key('Tab');
  if(hit(PAD.UP))key('KeyG');
  if(hit(PAD.DOWN))key('KeyI');
  if(hit(PAD.LEFT))journal();
  if(hit(PAD.RIGHT))key('KeyL');
  if(hit(PAD.BACK))key('KeyM');
  if(hit(PAD.START))pause();
}
addEventListener('gamepadconnected',()=>toast('Controller connected'));
requestAnimationFrame(padFrame);
