'use strict';
/* Sundown Territory: getting away from the law.
   Lawmen only hunt what they can see. Break their line of sight for long enough and they give up,
   hide in brush to get there faster, wade through water to lose the hounds, or give yourself up. */
P.lay=0;KEYS.push('lay');FRESH.lay=0;
const CHASE={need:15,lost:0,x:0,y:0,hidden:false,state:''};
const hunting=()=>foes.filter(f=>f.law&&!f.flee);
const COVER=new Set(['bush','pine','reeds','hay','wagon']);
function inCover(){
  const X=P.x|0,Y=P.y|0;
  for(let j=Y-1;j<=Y+1;j++)for(let i=X-1;i<=X+1;i++){const o=props[j*N+i];if(o&&COVER.has(o.k)&&Math.hypot(o.x-P.x,o.y-P.y)<1.4)return true}
  return EXTRAS.some(e=>COVER.has(e.k)&&dist(e,P)<1.6);
}
const inWater=()=>[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>tileAt((P.x+i)|0,(P.y+j)|0)===4);
const loseHounds=()=>{const n=beasts.length;beasts=beasts.filter(b=>!b.hound);return n-beasts.length};

/* a new crime ends the quiet */
const _crimeE=crime;crime=function(n,why){const w=P.wanted;_crimeE(n,why);if(P.wanted>w){P.lay=0;CHASE.lost=0}};

/* a lawman who cannot see you searches where he last did */
const _moveE=foeMove;foeMove=function(f,d,see,dt){
  if(f.law&&P.wanted&&!M&&CHASE.lost>.8){
    f.cover=null;const a=(f._p||f.max||1)*7+Math.floor(now/3)*2.1+(f.home?f.home.x:0),tx=CHASE.x+Math.cos(a)*3,ty=CHASE.y+Math.sin(a)*3;
    if(Math.hypot(tx-f.x,ty-f.y)>.6)step(f,tx,ty,2.6,dt);
    return;
  }
  _moveE(f,d,see,dt);
};

function chaseStep(dt){
  if(!P.wanted||M){CHASE.lost=0;CHASE.hidden=false;P.lay=0;return show('')}
  if(P.lay){lawT=12;posseT=40;CHASE.hidden=false;return show('lay')}
  const law=hunting(),still=!P.riding&&Math.hypot(P.vx||0,P.vy||0)<.4;
  CHASE.hidden=still&&inCover()&&!law.some(f=>dist(f,P)<2.2);
  const hounds=beasts.filter(b=>b.hound);
  if(hounds.length&&inWater()){loseHounds();toast('The water throws off the hounds')}
  if(!law.length){if(CHASE.lost<=0)return show('wanted')}
  const seen=law.some(f=>{const d=dist(f,P);return d<(CHASE.hidden?2.2:13)&&sees(f,P)})||(!CHASE.hidden&&beasts.some(b=>b.hound&&dist(b,P)<6));
  if(seen){CHASE.lost=0;CHASE.x=P.x;CHASE.y=P.y;return show('seen')}
  CHASE.lost+=dt*(CHASE.hidden?2.5:1);
  lawT=Math.max(lawT,6);posseT=Math.max(posseT,20);              // no one new rides in while they search
  if(CHASE.hidden)for(const f of law)f.cool=Math.max(f.cool,.6);
  if(CHASE.lost>=CHASE.need){
    P.lay=1;CHASE.lost=0;for(const f of law){f.flee=true;f.alert=true}loseHounds();
    toast('You gave them the slip. The fine stays on the books');beep(660,.2);setTimeout(()=>beep(880,.3),160);save();return show('lay');
  }
  if(CHASE.hidden)show('hide');else if(CHASE.lost>.6)show('search');
}
const _updateE=update;update=function(dt){chaseStep(dt);_updateE(dt)};

/* ----- giving yourself up ----- */
function surrender(){
  const fine=P.wanted,end=()=>{P.wanted=0;P.lay=0;CHASE.lost=0;foes=foes.filter(f=>!f.law);loseHounds();shots=[];close();save()};
  menu(`<h2>Hands up</h2><p>The lawman lowers his gun a little. "Pay what you owe, or sleep it off in a cell."</p>`,[
    [`Pay the fine ($${fine})`,()=>{P.money-=fine;end();toast('Fine paid. Keep your nose clean')},P.money<fine],
    ['Serve a night in jail',()=>{
      const s=buildings.filter(b=>b.use==='sheriff').sort((a,b)=>dist(a.door,P)-dist(b.door,P))[0].door,q=npcSpot(s.x,s.y+1);
      time=8;P.day=(P.day||0)+1;P.x=q.x;P.y=q.y;P.riding=false;if(!P.nohorse){horse.x=q.x+1.2;horse.y=q.y}end();toast('Released at eight in the morning')}],
    ['Think again',close]]);
}
const _interE=interaction;interaction=function(){
  if(P.wanted&&!M&&!P.riding&&!P.lay&&hunting().some(f=>dist(f,P)<4))return{text:'Give yourself up',fn:surrender};
  return _interE();
};

/* hidden in the brush, you fade into it */
const _manE=drawMan;drawMan=function(e,x,y,coat,hat,seated){
  if(e!==P||!CHASE.hidden)return _manE(e,x,y,coat,hat,seated);
  const a=g.globalAlpha;g.globalAlpha=a*.5;_manE(e,x,y,coat,hat,seated);g.globalAlpha=a;
};

/* ----- what the law knows, shown under the clock ----- */
{const s=document.createElement('style');s.textContent=`
#chase{left:50%;top:calc(env(safe-area-inset-top) + 16px + 44px * var(--hs));transform:translateX(-50%) scale(var(--hs));transform-origin:50% 0;width:290px;padding:5px 10px 7px;text-align:center;line-height:1.2;display:none}
#chase b{display:block;font:400 16px 'Rye',serif;letter-spacing:.04em}#chase small{display:block;font:600 11px 'Zilla Slab',serif}
#chase i{display:block;height:6px;margin-top:4px;border:1px solid #5a3a1e;background:#c9ac74}#chase i u{display:block;height:100%;width:0;background:#4f7a3a}
#chase.seen{color:#7a150c;box-shadow:0 0 14px #ff3a2088}
.touch #chase{top:calc(env(safe-area-inset-top) + 44px);transform:translateX(-50%) scale(.7)}`;document.head.appendChild(s)}
const chaseBox=document.createElement('div');chaseBox.id='chase';chaseBox.className='paper';chaseBox.innerHTML='<b></b><small></small><i><u></u></i>';$('h2').appendChild(chaseBox);
const SAY={
  wanted:['WANTED','The law is on its way'],
  seen:['THE LAW SEES YOU','Get round a corner or ride out of sight'],
  search:['OUT OF SIGHT','Stay hidden until they give up. Brush hides you faster'],
  hide:['HIDING','Keep still'],
  lay:['LYING LOW','No one is hunting you. Settle the fine at a sheriff']
};
function show(k){
  const left=k==='search'||k==='hide'?Math.ceil(CHASE.need-CHASE.lost):0,key=k+left;
  if(key===CHASE.state)return;CHASE.state=key;
  chaseBox.style.display=k?'block':'none';if(!k)return;
  chaseBox.classList.toggle('seen',k==='seen');
  chaseBox.querySelector('b').textContent=SAY[k][0]+(left?` · ${left}s`:'');
  chaseBox.querySelector('small').textContent=SAY[k][1];
  const bar=chaseBox.querySelector('i');bar.style.display=left?'block':'none';bar.firstChild.style.width=(100-left/CHASE.need*100)+'%';
  if(k==='lay'){clearTimeout(chaseBox._t);chaseBox._t=setTimeout(()=>{if(CHASE.state===key)chaseBox.style.display='none'},6000)}
}
/* the ground they are searching, marked on the compass */
function searchMark(S){
  if(!(CHASE.lost>.8&&P.wanted))return;
  const dx=CHASE.x-P.x,dy=CHASE.y-P.y,u=70+(dx-dy)*S*.75,v=70+(dx+dy)*S*.75;
  mg.save();mg.setTransform(1,0,0,1,0,0);mg.beginPath();mg.arc(70,70,69,0,7);mg.clip();
  mg.beginPath();mg.arc(u,v,30,0,7);mg.fillStyle='#c8321e2e';mg.fill();mg.strokeStyle='#8c1e12';mg.lineWidth=1.5;mg.stroke();mg.restore();
}
const _mapE=watchMap;watchMap=function(){_mapE();searchMark(2.2)};
