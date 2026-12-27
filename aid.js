'use strict';
/* Sundown Territory: shop doors come first, animals show their health and their temper,
   a red mark shows where you were hit from, failed chapters can be retried, and new players get tips. */

/* a townsperson standing in a doorway no longer stops you getting in */
const _intAid=interaction;interaction=function(){
  const a=_intAid();
  if(a&&!P.riding&&/^(Greet|Knock)/.test(a.text)){
    for(const b of buildings){const fn={sheriff,store,saloon,stable}[b.use];
      if(fn&&dist(P,b.door)<1.2)return{text:'Enter '+b.sign.toLowerCase()+(b.use==='store'?' store':''),fn}}
  }
  return a;
};

/* ----- wild animals: health bar once wounded, red mark while it is after you ----- */
const _hitAid=hit;hit=function(e,dmg){if(e._max===undefined&&e.hp>0)e._max=e.hp;_hitAid(e,dmg)};
const HEAD={wolf:38,gator:28,bear:68,bison:66};

/* ----- where did that come from? ----- */
let lastHp=P.hp,hurtFrom=null,hurtT=0;
const _upAid=update;update=function(dt){
  _upAid(dt);
  if(P.hp<lastHp-2){
    let best=null,near=16;
    for(const e of[...beasts.filter(b=>b.alert&&dist(b,P)<3),...foes.filter(f=>f.alert&&!f.flee)]){const d=dist(e,P);if(d<near){near=d;best=e}}
    if(best){hurtFrom={x:best.x,y:best.y};hurtT=1.1}
  }
  lastHp=P.hp;
  if(!paused){hurtT=Math.max(0,hurtT-dt);tipTime(dt)}
};

const _renderAid=render;render=function(){
  _renderAid();
  if(camFocus)return;
  const at=(e,up)=>{const p=iso(e.x,e.y);return[(p.x-cam.x)*Z+W/2,(p.y-up-cam.y)*Z+H/2]};
  g.save();g.textAlign='center';
  for(const list of[beasts,deer])for(const e of list){
    const hunting=list===beasts&&e.alert&&dist(e,P)<10,hurt=e._max&&e.hp<e._max&&e.hp>0;
    if(!hunting&&!hurt)continue;
    const[x,y]=at(e,(HEAD[e.kind]||46)*(e.legend!=null?1.25:1));
    if(x<-40||y<-40||x>W+40||y>H+40)continue;
    if(hurt){g.fillStyle='#000a';g.fillRect(x-18*Z,y,36*Z,5*Z);g.fillStyle='#d8432c';g.fillRect(x-18*Z,y,36*Z*e.hp/e._max,5*Z)}
    if(hunting){g.font=`bold ${Math.round(20*Z)}px serif`;g.lineWidth=3;g.strokeStyle='#1c0d06';g.strokeText('!',x,y-4*Z);g.fillStyle='#ff5a3a';g.fillText('!',x,y-4*Z)}
  }
  if(hurtT>0&&hurtFrom){
    const[px,py]=at(P,26),[ex,ey]=at(hurtFrom,26),a=Math.atan2(ey-py,ex-px);
    g.globalAlpha=Math.min(1,hurtT*1.6);g.lineCap='round';
    g.beginPath();g.arc(px,py,54*Z,a-.42,a+.42);g.strokeStyle='#1c0d06';g.lineWidth=9*Z;g.stroke();g.strokeStyle='#ff4b32';g.lineWidth=5*Z;g.stroke();
  }
  g.restore();
};

/* ----- failed a chapter: try again from Mae's porch without sitting through the talk ----- */
const _dieAid=die;die=function(){
  const tried=M&&M.c!==4?M.c:null;hurtT=0;$('tip').classList.remove('on');tipLeft=0;
  _dieAid();
  if(tried===null||tried!==P.ch)return;
  const card=$('card'),wake=card.querySelector('button'),b=document.createElement('button');
  b.textContent=`Retry chapter ${tried+1}: ${CHAPTERS[tried].t}`;
  b.onclick=()=>{
    wake.click();
    const q=npcSpot(mae.x+1.2,mae.y+.8);P.x=q.x;P.y=q.y;horse.x=P.x+1.2;horse.y=P.y+.4;
    lastHp=P.hp;accept();save();
  };
  card.insertBefore(b,wake);
};

/* ----- one-time tips ----- */
P.tips=0;KEYS.push('tips');FRESH.tips=0;
document.head.insertAdjacentHTML('beforeend',`<style>
#tip{position:fixed;left:50%;top:168px;transform:translateX(-50%);max-width:min(440px,calc(100vw - 24px));width:max-content;background:#fbf2d8;color:#2b1b12;border:2px solid #2b1b12;border-radius:14px;padding:9px 16px;font:600 15px 'Zilla Slab',serif;text-align:center;box-shadow:0 6px 18px #0008;pointer-events:none;opacity:0;translate:0 -8px}
#tip.on{opacity:1;translate:0 0}
@media(max-width:620px){#tip{top:36%;font-size:13px}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="tip" role="status"></div>');
const TIPS=[
  [()=>true,'Move with W A S D, hold Shift to run. Follow the yellow arrow.','Drag on the left to move. Push all the way to run. Follow the yellow arrow.'],
  [()=>foes.some(f=>f.alert&&!f.flee&&dist(f,P)<12),'Click to shoot, R to reload. Space slows time so you can mark several targets.','Tap Fire to shoot. Steady slows time so you can mark several targets.'],
  [()=>beasts.some(b=>b.alert&&dist(b,P)<7),'A red ! means it is coming for you. Press C to dodge, or get on your horse.','A red ! means it is coming for you. Tap Roll to dodge, or get on your horse.'],
  [()=>P.hp<P.maxHp*.5&&P.tonic>0,'You are hurt. Press T to drink a tonic.','You are hurt. Tap Tonic to drink one.'],
  [()=>P.ammo<8,'Ammunition is running low. The general store sells more.'],
  [()=>!P.riding&&dist(P,horse)>14,'Press F to whistle for your horse.','Tap Horse to whistle for your horse.']
];
let tipLeft=0,tipWait=1.5;
function tipTime(dt){
  if(tipLeft>0){if((tipLeft-=dt)<=0){$('tip').classList.remove('on');tipWait=4}return}
  if((tipWait-=dt)>0)return;
  tipWait=.5;
  const i=TIPS.findIndex(([when],k)=>!(P.tips>>k&1)&&when());
  if(i<0)return;
  const[,keysText,touchText]=TIPS[i];
  P.tips|=1<<i;$('tip').textContent=document.body.classList.contains('touch')&&touchText?touchText:keysText;
  $('tip').classList.add('on');tipLeft=7;
}
const _pauseAid=pause;pause=function(){$('tip').classList.remove('on');tipLeft=0;_pauseAid()};
