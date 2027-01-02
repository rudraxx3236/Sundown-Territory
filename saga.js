'use strict';
/* Sundown Territory: story mode. Cutscenes, chapter cards, choices, a storyLog and a second act. */
for(const k of['crane','ledger','vane']){P[k]=0;KEYS.push(k);FRESH[k]=0}

function npcSpot(x,y){for(let r=0;r<9;r+=.5)for(let a=0;a<6.28;a+=.4){const X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(free(X,Y,.45))return{x:X,y:Y}}return{x,y}}
const npcAt=(p,o)=>person(p.x,p.y,o);
const clara=npcAt(npcSpot(90,37),{coat:'#3f6a62',hat:'#2a1c14'}),
  holt=npcAt(npcSpot(40.5,36.5),{coat:'#2f3550',hat:'#4a4038'}),
  mateo=npcAt(npcSpot(11,59),{coat:'#a86a30',hat:'#6b4a2c',hp:50}),
  vane=npcAt(npcSpot(42,47),{coat:'#d8d0bc',hat:'#f0e8d4'});

/* ----- cast and portraits ----- */
const CAST={
  mae:{n:'Mae Holloway',at:()=>mae,coat:'#7a3a5a',hat:'#e0d0a8',skin:'#d9a577',hair:'#8a4a26',long:1},
  you:{n:'You',at:()=>P,coat:()=>COATS[P.coat][1],hat:()=>HATS[P.hatc][1],skin:'#c8946a',hair:'#3a2416',stubble:1},
  crane:{n:'Silas Crane',at:()=>CHAPEL,coat:'#1d1b22',hat:'#5a1c14',skin:'#d0a080',hair:'#777068',tache:'#8a827a',scar:1},
  clara:{n:'Clara Osei',at:()=>clara,coat:'#3f6a62',hat:'#2a1c14',skin:'#7a4a30',hair:'#171010',long:1,specs:1},
  holt:{n:'Inspector Holt',at:()=>holt,coat:'#2f3550',hat:'#4a4038',skin:'#d9aa82',hair:'#b8b0a4',long:1,star:1},
  mateo:{n:'Mateo',at:()=>mateo,coat:'#a86a30',hat:'#6b4a2c',skin:'#b47a50',hair:'#1c120c',young:1},
  vane:{n:'Colonel Vane',at:()=>vane,coat:'#d8d0bc',hat:'#f0e8d4',skin:'#e0b898',hair:'#d8d4cc',tache:'#e8e4dc',specs:1},
  nar:{n:''}
};
function portrait(cv2,who,t=0,talking=false){
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,blink=!still&&t%3100<130,open=!still&&talking?[2,6,3,8,1,5][(t/95|0)%6]:0,
    bob=still?0:Math.sin(t/650)*1.4,nod=still||!talking?0:Math.sin(t/230)*1.3,brow=!still&&talking&&t%2300<420?-2:0;
  const c=CAST[who],x=cv2.getContext('2d'),v=k=>typeof k==='function'?k():k;
  const E=(a,b,rx,ry,f)=>{x.fillStyle=f;x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);x.fill()},
    Pg=(f,...n)=>{x.fillStyle=f;x.beginPath();x.moveTo(n[0],n[1]);for(let i=2;i<n.length;i+=2)x.lineTo(n[i],n[i+1]);x.fill()};
  const bg=x.createLinearGradient(0,0,0,160);bg.addColorStop(0,'#d9954a');bg.addColorStop(1,'#5a2a1a');x.fillStyle=bg;x.fillRect(0,0,140,160);
  E(104,42,24,24,'#f6c46a66');
  x.save();x.translate(0,bob);
  const hy=c.young?84:76,r=c.young?27:30;
  if(c.long)E(70,hy+8,r+9,r+16,c.hair);
  Pg(v(c.coat),8,160,22,124,52,108,88,108,118,124,132,160);
  Pg('#0003',70,116,88,108,118,124,132,160,70,160);
  Pg(c.skin,57,hy+16,83,hy+16,81,116,70,126,59,116);
  Pg('#e8dcc4',52,108,70,128,62,132);Pg('#e8dcc4',88,108,70,128,78,132);
  x.translate(0,nod);
  E(70,hy,r-2,r+3,c.skin);E(81,hy+2,r-15,r-3,'#0000001c');
  if(c.stubble)E(70,hy+19,19,12,'#3a241644');
  for(const e of[59,81]){const lid=blink?.5:c.young?3.6:2.6;E(e,hy-1,3.2,lid,'#24140c');if(!blink)E(e+1,hy-2,1,1,'#fff')}
  x.save();x.translate(0,brow);
  Pg(c.hair,52,hy-9,66,hy-10,66,hy-7,52,hy-6);Pg(c.hair,74,hy-10,88,hy-9,88,hy-6,74,hy-7);
  x.restore();
  Pg('#00000030',70,hy-2,76,hy+11,68,hy+12);
  if(open){E(70,hy+21,8,1+open*.6,'#3a120c');if(open>4)E(70,hy+19.5,5,1.3,'#efe6d0')}else Pg('#6a2a20',61,hy+19,79,hy+19,74,hy+22,66,hy+22);
  if(c.tache)Pg(c.tache,70,hy+13,90,hy+22,78,hy+19,70,hy+19,62,hy+19,50,hy+22);
  if(c.specs){x.strokeStyle='#c8a24a';x.lineWidth=2;for(const e of[59,81]){x.beginPath();x.arc(e,hy-1,8,0,7);x.stroke()}x.beginPath();x.moveTo(67,hy-1);x.lineTo(73,hy-1);x.stroke()}
  if(c.scar){x.strokeStyle='#8a3a30';x.lineWidth=2.5;x.beginPath();x.moveTo(84,hy-14);x.lineTo(78,hy+14);x.stroke()}
  if(!c.long){Pg(c.hair,42,hy-16,52,hy-18,47,hy+6);Pg(c.hair,98,hy-16,88,hy-18,93,hy+6)}
  const h=v(c.hat),ty=hy-24;
  E(70,ty,54,11,h);Pg(h,42,ty,48,ty-31,62,ty-35,70,ty-29,78,ty-35,92,ty-31,98,ty);
  Pg('#00000045',44,ty-9,96,ty-9,98,ty,42,ty);E(70,ty+6,42,4,'#00000030');
  x.restore();
  if(c.star){x.fillStyle='#f0c850';x.font='22px serif';x.textAlign='center';x.fillText('★',96,148+bob)}
}

/* ----- cutscenes ----- */
document.head.insertAdjacentHTML('beforeend',`<style>
#cine{position:fixed;inset:0;z-index:60;opacity:0;visibility:hidden;transition:opacity .28s,visibility .28s;font-family:'Zilla Slab',serif;color:#f4e4c0;cursor:pointer;user-select:none}
#cine.on{opacity:1;visibility:visible}
body>*:not(#c):not(#cine):not(#fade):not(script){transition:opacity .28s,translate .35s}
body.cine>*:not(#c):not(#cine):not(#fade){opacity:0!important;pointer-events:none!important}
#cine::before{content:'';position:absolute;inset:0;background:linear-gradient(#0c070566,#0000 16%,#0000 55%,#0c0705aa)}
#cineSkip{position:absolute;right:14px;top:calc(14px + env(safe-area-inset-top));z-index:2;background:#e9d8b0;border:2px solid #2b1b12;border-radius:3px;color:#2b1b12;font:700 13px 'Zilla Slab',serif;padding:6px 14px;cursor:pointer;box-shadow:0 3px 10px #0008}
#cineBox{position:absolute;left:0;top:0;width:min(430px,calc(100% - 20px))}
#cineTalk{position:relative;background:#fbf2d8;color:#2b1b12;border:3px solid #2b1b12;border-radius:24px;box-shadow:0 10px 28px #000a;padding:18px 20px 24px 122px;min-height:128px;animation:cinePop .22s ease-out}
#cineTail{position:absolute;bottom:-12px;width:19px;height:19px;background:#fbf2d8;border-right:3px solid #2b1b12;border-bottom:3px solid #2b1b12;transform:translateX(-50%) rotate(45deg)}
#cine.dock #cineTail{display:none}
#cine.below #cineTail{bottom:auto;top:-12px;transform:translateX(-50%) rotate(225deg)}
#cineFace{position:absolute;left:14px;top:16px;width:92px;height:105px;border-radius:46px 46px 12px 12px;border:3px solid #2b1b12;box-shadow:0 0 0 2px #c9a15a}
#cineName{position:absolute;left:118px;top:-15px;font:400 14px Rye,serif;color:#fbf0d0;background:#8a2a18;border:2px solid #2b1b12;border-radius:12px;padding:3px 14px;white-space:nowrap}
#cineText{font-size:18px;line-height:1.42}
#cineText span{visibility:hidden}
#cineHint{position:absolute;right:20px;bottom:6px;font:700 11px 'Zilla Slab',serif;letter-spacing:2px;text-transform:uppercase;color:#8a2a18;animation:cineNudge 1.1s ease-in-out infinite}
/* conversations are bubbles; story lines are film subtitles with no box */
#cine.plain #cineFace,#cine.plain #cineName,#cine.nar #cineFace,#cine.nar #cineName,#cine.nar #cineTail{display:none}
#cine.plain #cineTalk{padding:20px 24px 24px;min-height:0}
#cine .vb{position:absolute;left:0;right:0;height:0;background:#000;transition:height .35s ease}
#cine.nar .vb{height:8vh}
#cine.nar::before{background:linear-gradient(#0000 55%,#000000e6)}
#cine.nar #cineSkip{top:calc(8vh + 12px)}
#cine.nar #cineBox{width:min(820px,calc(100% - 28px))}
#cine.nar #cineTalk{background:none;border:0;box-shadow:none;padding:0 0 24px;min-height:0;text-align:center;color:#fff;animation:none}
#cine.nar #cineText{font-size:clamp(18px,2.6vw,25px);text-align:center;text-shadow:0 2px 5px #000,0 0 3px #000}
#cine.nar #cineHint{right:0;left:0;bottom:0;text-align:center;color:#ddd;opacity:.75;animation:none}
#cineChoice{display:flex;flex-wrap:wrap;gap:10px}
#cineChoice:not(:empty){margin-top:12px}
#cineTalk:has(#cineChoice button) #cineText{text-align:center}
#cineChoice button{flex:1;min-width:150px;background:#dcecf4;border:2px solid #14283a;border-radius:18px 18px 4px 18px;color:#14283a;font:700 16px 'Zilla Slab',serif;padding:11px;cursor:pointer;box-shadow:0 3px 8px #0005}
#cineChoice button:hover,#cineChoice button:focus-visible{background:#8a2a18;color:#fbf0d0}
@keyframes cineNudge{50%{transform:translateY(3px)}}
@keyframes cinePop{from{transform:scale(.9);opacity:0}}
#cineCard{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:#0c0705ee;padding:20px;animation:cineIn .7s}
#cine.card #cineCard{display:flex}#cine.card #cineBox{display:none}
#cineCard small{font-size:17px;letter-spacing:5px;color:#d8a84a;text-transform:uppercase}
#cineCard h1{font:400 clamp(30px,6vw,58px) Rye,serif;margin:14px 0;color:#ffe2a0}
#cineCard i{width:220px;height:2px;background:linear-gradient(90deg,#0000,#d8a84a,#0000);margin-bottom:14px}
#cineCard p{font-size:18px;opacity:.85;max-width:520px;margin:0}
@keyframes cineIn{from{opacity:0}}
@media(max-width:620px){#cineTalk{padding:16px 14px 24px 92px;min-height:112px}#cineFace{left:10px;width:70px;height:80px;border-radius:35px 35px 10px 10px}#cineName{left:88px}#cineText{font-size:16px}#cineChoice button{min-width:100%}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="cine"><button id="cineSkip">Skip (Esc)</button><div class="vb" style="top:0"></div><div class="vb" style="bottom:0"></div><div id="cineBox"><div id="cineTalk"><canvas id="cineFace" width="140" height="160"></canvas><div id="cineTail"></div><div id="cineName"></div><div id="cineText"></div><div id="cineChoice"></div><div id="cineHint">Space ▾</div></div></div><div id="cineCard"></div></div>`);

let cs=null,bubAt=null,bubT=0;
/* who is actually standing in the world right now, so a bubble never hangs over the wrong head */
function bodyOf(who){
  if(who==='mae')return mae;
  if(who==='you')return P;
  if(who==='clara')return P.ch>=6||M?.c===6?clara:null;
  if(who==='holt')return M?.c===8||P.ch===8||P.ch===9?holt:null;
  if(who==='mateo')return M?.c===7||P.ch>=8?mateo:null;
  if(who==='vane')return P.ch>=9?vane:null;
  return null;
}
function placeBubble(){
  const box=$('cineBox'),tail=$('cineTail'),st=cs.steps[cs.i];if(!st||st.card)return;
  const vw=innerWidth,vh=innerHeight,w=box.offsetWidth,h=box.offsetHeight,e=st.say&&bodyOf(st.say[0]);
  let x=(vw-w)/2,y=vh-h-($('cine').classList.contains('nar')?Math.max(24,vh*.1):28),dock=true,below=false;
  if(e){
    const p=iso(e.x,e.y),sx=(p.x-cam.x)*Z+W/2,sy=(p.y-cam.y)*Z+H/2;
    if(sx>20&&sx<vw-20&&sy>30&&sy<vh-10){
      dock=false;x=clamp(sx-w/2,10,vw-w-10);y=sy-78*Z-h;
      if(y<58){below=true;y=Math.min(sy+26*Z,vh-h-10)}
      tail.style.left=clamp(sx-x-3,28,w-34)+'px';
    }
  }
  $('cine').classList.toggle('dock',dock);$('cine').classList.toggle('below',below);
  /* glide when the bubble has to move a long way, such as onto a speaker coming into view */
  const t=performance.now(),k=1-Math.exp(-Math.min((t-bubT)/1000,.05)*16);bubT=t;
  if(!bubAt)bubAt={x,y};else{bubAt.x+=(x-bubAt.x)*k;bubAt.y+=(y-bubAt.y)*k}
  box.style.transform=`translate(${Math.round(bubAt.x)}px,${Math.round(bubAt.y)}px)`;
}
function lookAt(o){cs.focus=o;camFocus=o||P}
/* portrait and bubble are updated straight after the frame is drawn, so they never trail the camera */
const _renderS=render;render=function(){
  _renderS();if(!cs)return;
  const st=cs.steps[cs.i];
  const t=performance.now();if(st?.say&&st.say[0]!=='nar'&&t-(cs.drawn||0)>32){cs.drawn=t;portrait($('cineFace'),st.say[0],t,!!cs.timer)}
  placeBubble();
};
function cine(steps,done){
  paused=true;keys.clear();$('modal').style.display='none';
  camFocus=camFocus||P;
  cs={steps,i:-1,done,focus:null,full:'',timer:0,choosing:false};
  document.body.classList.add('cine');$('cine').classList.add('on');
  nextLine();
}
function nextLine(){
  const s=cs;clearInterval(s.timer);s.timer=0;
  if(++s.i>=s.steps.length)return endCine();
  for(const el of[$('cineTalk'),$('cineCard')]){el.style.animation='none';void el.offsetWidth;el.style.animation=''}
  bubAt=null;
  const st=s.steps[s.i],box=$('cine');s.at=performance.now();
  $('cineChoice').innerHTML='';s.choosing=false;box.classList.remove('card','nar','plain');
  if(st.card){box.classList.add('card');$('cineCard').innerHTML=`<small>${st.card[0]}</small><h1>${st.card[1]}</h1><i></i><p>${st.card[2]||''}</p>`;s.full='';beep(196,.9,.09);setTimeout(()=>beep(294,.9,.07),220);return}
  const[who,text,focus]=st.say||['nar',st.ask];
  if(st.ask==='Are you in?')box.classList.add('plain');else if(who==='nar')box.classList.add('nar');else{portrait($('cineFace'),who);$('cineName').textContent=CAST[who].n}
  lookAt(focus||(CAST[who].at?CAST[who].at():s.focus));
  s.full=text;let n=0;const typed=k=>{const rest=document.createElement('span');rest.textContent=text.slice(k);$('cineText').replaceChildren(text.slice(0,k),rest)};typed(0);$('cineHint').style.visibility=st.ask?'hidden':'';$('cineHint').textContent=document.body.classList.contains('touch')?'Tap ▾':'Space ▾';
  const reveal=()=>{if(st.ask){s.choosing=true;for(const[l,fn]of st.opts){const b=document.createElement('button');b.textContent=l;b.onclick=e=>{e.stopPropagation();if(performance.now()-s.at<350)return;endCine(true);fn()};$('cineChoice').appendChild(b)}$('cineChoice').firstChild.focus({preventScroll:true})}};
  s.reveal=()=>{clearInterval(s.timer);s.timer=0;typed(text.length);reveal();placeBubble()};
  placeBubble();
  s.timer=setInterval(()=>{n+=2;typed(n);if(n%8===0)beep(who==='nar'?150:who==='you'?240:330,.03,.025,'square');if(n>=text.length)s.reveal()},30);
}
function advance(){if(!cs||cs.choosing)return;if(cs.timer)return cs.reveal();nextLine()}
function skipCine(){
  if(!cs||cs.choosing)return;
  const i=cs.steps.findIndex((s,k)=>k>=cs.i&&s.ask);
  if(i<0)return endCine();
  cs.i=i-1;nextLine();cs.reveal();
}
function endCine(chose){
  const s=cs;if(!s)return;clearInterval(s.timer);cs=null;camFocus=null;
  document.body.classList.remove('cine');$('cine').classList.remove('on');
  close();if(!chose&&s.done)s.done();
}
$('cine').addEventListener('click',e=>{if(e.target.id==='cineSkip')return skipCine();if(!e.target.closest('button'))advance()});
addEventListener('keydown',e=>{
  if(!cs)return;e.stopImmediatePropagation();
  if(e.code==='Escape'){e.preventDefault();return skipCine()}
  if(cs.choosing)return;
  if(['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();if(!e.repeat)advance()}
},true);

const sLine=(who,text,focus)=>({say:[who,text,focus]}),sCard=(a,b,c)=>({card:[a,b,c]}),ask=(text,...opts)=>({ask:text,opts});

/* ----- the script ----- */
CHAPTERS.push(
  {t:'Stakes in the Ground',say:'Pull up the five Vane-Kerr survey stakes around the ranch.',pay:160},
  {t:'The Night Wire',say:'Find Clara Osei in Iron Creek and hold the telegraph office while she works.',pay:180},
  {t:'The Boy at Dry Fork',say:'Free Mateo from the company camp at Dry Fork and bring him to Mae.',pay:220},
  {t:'The Ledger',say:'Take the pay ledger from Vulture Mesa. Give it to Holt in Sundown, or Clara in Iron Creek.',pay:260},
  {t:'Ash on the Gauge',say:'Meet Colonel Vane at the railhead south of Sundown and end it.',pay:600});
const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
const DONE=['Put down the wolves at the Holloway ranch. Mae gave you Biscuit.','Brought the scattered herd home.','Held the ranch against Crane\'s night riders.','Took Mae\'s deed back from Redstone Bluff.','Beat Silas Crane to the draw by the chapel.','Tore the company\'s survey stakes out of Holloway ground.','Kept Clara alive long enough to get her message down the wire.','Cut Mateo loose from the camp at Dry Fork.','Took the pay ledger that names every bought man.','Stopped Colonel Vane at the railhead.'];
const INTRO=[
  ()=>[sLine('mae','You\'re the one they talk about in town. Good with that iron, and short on friends.'),sLine('you','Depends who\'s asking.'),sLine('mae','A woman with wolves at her herd three nights running. Put them down and I\'ll make it worth your while.',RANCH)],
  ()=>[sLine('mae','You shoot fine. My cattle thought so too. They\'re scattered from here to the creek.',PEN),sLine('mae','Ride in behind them and push all five back to the pen. No shooting this time.'),sLine('you','You want a drover now?'),sLine('mae','I want someone who finishes a job.')],
  ()=>[sLine('mae','A man named Silas Crane holds paper on half this valley. Last week he made me an offer.'),sLine('mae','I told him where to file it. Tonight his riders come to burn me out.',RANCH),sLine('you','How many?'),sLine('mae','Three waves, if I know him. Hold the ranch.')],
  ()=>[sLine('mae','While we were putting out fires, he took my strongbox. My deed is in it.'),sLine('mae','It\'s at Redstone Bluff. His rider moves it at first sign of trouble, so be quick going and quicker coming back.',CAMPS[1])],
  ()=>[sLine('crane','You tell your hired gun I\'ll be at the chapel. No riders. No fences. Just us.'),sLine('mae','You don\'t have to do this.'),sLine('you','Somebody does.'),sLine('mae','Then don\'t draw early.')],
  ()=>[sLine('mae','Crane never wanted my land. He was buying it for somebody. Vane-Kerr Rail and Water.'),sLine('mae','They mean to dam the pass and drown this valley. Their stakes went in last night.',RANCH),sLine('you','Stakes come out.'),sLine('mae','That they do. Mind the men paid to watch them.')],
  ()=>[sLine('mae','There\'s a telegraph woman in Iron Creek, Clara Osei. She reads every wire the company sends.',clara),sLine('mae','She says she has something. She also says she\'s being watched.'),sLine('you','I\'ll go and watch the watchers.')],
  ()=>[sLine('mae','The company took a boy. Mateo. He ran water for their surveyors and heard too much.'),sLine('mae','They\'re holding him at Dry Fork.',mateo),sLine('you','He won\'t be there long.')],
  ()=>[sLine('mateo','Mister, they got a book. Sheriffs, judges, land men. Every name, and what each one cost.'),sLine('mae','The foreman keeps it at Vulture Mesa. Get that book and the dam is finished.',CAMPS[4]),sLine('holt','Bring it to me in Sundown and a federal court will see it. Lawfully. Slowly.'),sLine('clara','Or bring it to me, and by sundown every soul in the territory hears the names.')],
  ()=>[sLine('mae','Vane came in on the morning train. He\'s at the railhead with a case of blasting powder for the pass.',vane),sLine('you','Then he doesn\'t reach the pass.'),sLine('mae','Whatever you do out there, come back. Coffee\'ll be on.')]
];
const OUTRO=[
  ()=>[sLine('mae','Not one left. Here, take Biscuit. He\'s been wanting somebody who goes places.')],
  ()=>[sLine('mae','All five. You even counted them, didn\'t you?'),sLine('you','Twice.')],
  ()=>[sLine('mae','Roof\'s still on. First time in a long while I\'ve had somebody standing next to me.')],
  ()=>[sLine('mae','My deed. My father\'s name on it, and mine under his.'),sLine('crane','Enjoy the reading, Mae. Paper burns.')],
  ()=>[sLine('crane','Ain\'t that something... Been a long while since anybody was quicker.',CHAPEL)],
  ()=>[sLine('mae','Five stakes. Makes good kindling.'),sLine('you','They\'ll drive more.'),sLine('mae','Then we find out who signs for them.')],
  ()=>[sLine('clara','Sent. A federal inspector named Holt will be on the next train.'),sLine('clara','And I caught the reply meant for the company. They keep a book. Find it before she asks for it.')],
  ()=>[sLine('mateo','I didn\'t tell them nothing. Well. I told them you\'d come.'),sLine('mae','He\'ll sleep in my house tonight. Nobody takes him twice.',mae)],
  ()=>P.ledger===1?[sLine('holt','Names, sums, signatures. This will hang together in any court in the country.'),sLine('holt','Vane will run for the railhead. Men like him always believe the train will wait.')]
    :[sLine('clara','Listen to them out there. They\'re reading it off the walls.'),sLine('clara','Vane has no friends left in this territory. He\'s making for the railhead.')],
  ()=>[sLine('vane','Do you imagine this ends with me? There is always another company.',vane),sLine('you','Then there\'s always another one of us.')]
];

/* ----- story flow ----- */
const actOf=c=>c<5?'Act I · The Holloway Ranch':'Act II · Ash on the Gauge';
function openCard(c){return sCard(`${actOf(c)} · Chapter ${ROMAN[c]}`,CHAPTERS[c].t,CHAPTERS[c].say.startsWith('"')?'':CHAPTERS[c].say)}
function accept(){
  const c=P.ch;
  if(c<4)return begin();
  if(c===4){M={c};toast('Crane waits at the chapel');return}
  M={c};foes=foes.filter(f=>!f.story);
  const guard=(spt,n,r,o)=>{for(let i=0;i<n;i++)gunman(around(spt,r,2),Object.assign({kind:['pistol','rifle','shotgun','pistol','bomber','rifle'][i%6]},o))};
  if(c===5){M.stakes=[[-9,4],[-4,10],[7,8],[10,-3],[2,-10]].map(([x,y])=>npcSpot(RANCH.x+x,RANCH.y+y));guard(M.stakes[1],2,3);guard(M.stakes[3],2,3)}
  if(c===7){Object.assign(mateo,npcSpot(CAMPS[2].x,CAMPS[2].y));M.stage=0;guard(mateo,5,5)}
  if(c===8){M.stage=0;M.book=npcSpot(CAMPS[4].x,CAMPS[4].y);gunman(M.book,{boss:true,name:'Foreman Tull',hp:170,max:170,kind:'shotgun',coat:'#5a4030'});guard(M.book,4,6)}
  if(c===9){M.stage=0}
  toast(CHAPTERS[c].t);
}
talk=function(){
  if(P.ch>=CHAPTERS.length)return menu('<h2>Mae Holloway</h2><p>"Valley\'s still dry, and it\'s still ours. Coffee\'s always on."</p>',[['Rest a while',()=>{P.hp=P.maxHp;close()}],['Story so far',storyLog],['Leave',close]]);
  if(M)return menu(`<h2>${CHAPTERS[M.c].t}</h2><p>${objective().s}.</p>`,[['Leave',close]]);
  if(P.job)return cine([sLine('mae','You\'ve got a bounty on your plate. Finish that first, then come sit.')]);
  cine([openCard(P.ch),...INTRO[P.ch](),ask('Are you in?',['I\'m in',accept],['Not yet',()=>{}])]);
};
function chapterDone(c){
  const ch=CHAPTERS[c];
  menu(`<h2>Chapter ${ROMAN[c]} complete</h2><p>${DONE[c]}</p><p>You earned <b>$${ch.pay}</b>.</p>`,[['Ride on',()=>{close();if(c===4)cine([sCard('Act II','Ash on the Gauge','Crane was only the man holding the pen. The people who paid for the ink are coming by rail.')],()=>toast('Mae has more to tell you'))}]]);
}
finish=function(){
  const c=M.c;M=null;P.ch=c+1;P.money+=CHAPTERS[c].pay;P.honor+=8;
  foes=foes.filter(f=>!f.story);
  if(c===0){P.dog=1;dog.x=MAE.x;dog.y=MAE.y}
  save();
  [523,659,784].forEach((f,i)=>setTimeout(()=>beep(f,.35),i*170));
  if(c===4)return cine([...OUTRO[4](),ask('Crane is down and his gun is out of reach.',
    ['Let him ride out',()=>{P.crane=1;P.honor+=15;save();cine([sLine('crane','...You\'ll regret the mercy. Or I will.',CHAPEL)],()=>chapterDone(c))}],
    ['Finish it',()=>{P.crane=2;P.honor-=10;save();noise(.5,1800,.6);cine([sLine('nar','One shot. The chapel bell hums with it for a long time.',CHAPEL)],()=>chapterDone(c))}])]);
  if(c===9)return verdict();
  cine(OUTRO[c](),()=>chapterDone(c));
};
function verdict(){
  cine([...OUTRO[9](),ask('Vane kneels on the ties, hands open.',
    ['Leave him to the law',()=>{P.vane=1;P.honor+=20;save();epilogue()}],
    ['End him here',()=>{P.vane=2;P.honor-=20;save();noise(.5,1800,.6);epilogue()}])]);
}
function epilogue(){
  cine([sCard('Epilogue','What the Valley Kept',''),
    sLine('nar',P.vane===1?'Colonel Vane rode east in irons, still explaining to anyone near that there had been a misunderstanding.':'They found Colonel Vane on the ties at first light. Nobody asked many questions. A few were saved for you.',vane),
    sLine('nar',P.ledger===1?'Inspector Holt took the ledger to court. It was a slow year, and at the end of it nine men with fine hats went to prison.':'The names stayed nailed to every door in the territory. Sheriffs left in the night. Juries were not required.',P.ledger===1?holt:clara),
    sLine('nar',P.crane===2?'Grass came up slowly behind the chapel, where Silas Crane was laid with no marker.':'Some say a grey-haired man with a scar mends fences up north now, and does not care to talk about paper.',CHAPEL),
    sLine('nar',P.honor>=40?'The pass was never dammed. Mateo learned to rope, badly. '+(P.pMae===2?'He still asked after you, when Mae was out of the room.':'There was always a chair for you at Mae\'s table.'):'The pass was never dammed. Folks were grateful, and crossed the street anyway.',RANCH),
    sCard('Sundown Territory','The End','The territory is still yours to ride. Bounties, strangers and duels are waiting.')],()=>chapterDone(9));
}
const _jobS=sheriff;sheriff=function(){if(M&&M.c>=5)return menu("<h2>Sheriff's Office</h2><p>\"I hear you're in the middle of something. Go finish it.\"</p>",[['Leave',close]]);_jobS()};

/* ----- second act on the ground ----- */
function railFight(){
  const n=5-(P.crane!==2?1:0)-(P.ledger===1?1:0);
  for(let i=0;i<n;i++)gunman(around(vane,9,4),{alert:true,kind:['rifle','pistol','shotgun','pistol','bomber'][i]});
}
function deliver(who){
  P.ledger=who;M.stage=2;finish();
}
const _intS=interaction;interaction=function(){
  if(M&&M.c>=5&&!P.riding){
    if(M.c===5){const i=M.stakes.findIndex(s=>dist(P,s)<1.3);if(i>=0)return{text:'Pull up the survey stake',fn:()=>{M.stakes.splice(i,1);noise(.2,500,.5);toast(M.stakes.length?`${M.stakes.length} stakes to go`:'That\'s the last of them');if(!M.stakes.length)finish()}}}
    if(M.c===6&&!M.hold&&dist(P,clara)<1.8)return{text:'Talk to Clara',fn:()=>cine([sLine('clara','Mae sent you? Good. They know I\'ve been copying their wires.'),sLine('clara','I need most of a minute on this key. There are men coming up the street. Don\'t let them in.'),sLine('you','Get typing.')],()=>{M.hold=45;M.second=false;for(let i=0;i<3;i++)gunman(around(clara,10,6),{alert:true,kind:['pistol','rifle','shotgun'][i]});toast('Hold the telegraph office')})};
    if(M.c===7&&M.stage===0&&dist(P,mateo)<1.6&&!foes.some(f=>f.story))return{text:'Cut Mateo loose',fn:()=>cine([sLine('mateo','You came! I can walk. I can run, even.'),sLine('you','Stay close to me.')],()=>{M.stage=1;toast('Bring Mateo home to Mae')})};
    if(M.c===8&&M.stage===0&&dist(P,M.book)<1.6&&!foes.some(f=>f.story&&f.boss))return{text:'Take the ledger',fn:()=>{M.stage=1;beep(660,.3);cine([sLine('nar','Forty pages. The sheriff of one town, the judge of another, and a price beside each.',M.book),sLine('you','Holt wants it for a court. Clara wants it on every wall. Only one of them gets it.')],()=>toast('Holt is in Sundown, Clara in Iron Creek'))}}
    if(M.c===8&&M.stage===1){
      if(dist(P,holt)<1.8)return{text:'Give the ledger to Holt',fn:()=>deliver(1)};
      if(dist(P,clara)<1.8)return{text:'Give the ledger to Clara',fn:()=>deliver(2)};
    }
    if(M.c===9&&M.stage===0&&dist(P,vane)<4)return{text:'Call out Colonel Vane',fn:()=>cine([sLine('vane','The hired help. Tell me what she pays and I will pay it ten times over.'),sLine('you','Step away from the powder.'),sLine('vane','Gentlemen.'),
      ...(P.crane!==2?[sLine('crane','Thought you might want somebody watching your back. Don\'t make it a habit.',vane)]:[]),
      ...(P.ledger===1?[sLine('holt','Federal inspector! Half of you have warrants. Think hard.',vane)]:[])],()=>{M.stage=1;railFight()})};
    if(M.c===9&&M.stage===2&&dist(P,vane)<4)return{text:'Draw on Vane',fn:()=>duel('Colonel Vane',.4,finish,()=>{P.hp=Math.max(25,P.hp-40);toast('Winged. Vane is waiting')})};
  }
  return _intS();
};
const _upS=update;update=function(dt){
  _upS(dt);if(paused||!M||M.c<5)return;
  const wdt=steady?dt*.18:dt;
  if(M.c===6&&M.hold){
    if(dist(P,clara)>20)return fail('You left Clara alone. Talk to Mae to try again');
    M.hold=Math.max(0,M.hold-wdt);
    if(M.hold<24&&!M.second){M.second=true;P.ammo+=12;for(let i=0;i<3;i++)gunman(around(clara,10,6),{alert:true,kind:['pistol','bomber','rifle'][i]});toast('More of them on the street')}
    if(!M.hold&&!foes.some(f=>f.story))finish();
  }else if(M.c===7&&M.stage===1){
    const d=dist(mateo,P);
    if(P.riding||d>16){mateo.x=P.x;mateo.y=P.y}else if(d>1.4)step(mateo,P.x,P.y,5.4,wdt);
    if(!M.ambush&&Math.hypot(P.x-CAMPS[2].x,P.y-CAMPS[2].y)>16){M.ambush=true;for(let i=0;i<3;i++)gunman(around(P,11,8),{alert:true});toast('Company riders!')}
    if(dist(P,mae)<3&&dist(mateo,mae)<4){Object.assign(mateo,npcSpot(MAE.x+1.4,MAE.y+.6));finish()}
  }else if(M.c===9&&M.stage===1&&!foes.some(f=>f.story)){M.stage=2;cine([sLine('vane','Very well. I shot for my regiment, you know. Shall we?')])}
};
const _objS=objective;objective=function(){
  if(cs)return{at:camFocus,s:''};
  if(M&&M.c>=5){
    const enemy=()=>foes.filter(f=>f.story).sort((a,b)=>dist(a,P)-dist(b,P))[0];
    if(M.c===5)return{at:[...M.stakes].sort((a,b)=>dist(a,P)-dist(b,P))[0]||mae,s:`Survey stakes left: ${M.stakes.length}`};
    if(M.c===6)return M.hold===undefined?{at:clara,s:'Find Clara in Iron Creek'}:{at:enemy()||clara,s:M.hold?`Guard the wire: ${Math.ceil(M.hold)}s`:'Clear the street'};
    if(M.c===7)return M.stage?{at:mae,s:'Bring Mateo to Mae'}:{at:enemy()||mateo,s:enemy()?'Clear the camp at Dry Fork':'Cut Mateo loose'};
    if(M.c===8){const boss=foes.find(f=>f.story&&f.boss);return M.stage?{at:dist(P,holt)<dist(P,clara)?holt:clara,s:'Deliver the ledger: Holt or Clara'}:{at:boss||M.book,s:boss?'Deal with Foreman Tull':'Take the ledger'}}
    return{at:M.stage===1?enemy()||vane:vane,s:['Find Vane at the railhead','Take down his hired guns','Face Colonel Vane'][M.stage]};
  }
  if(!M&&!P.job&&P.ch>=5&&P.ch<CHAPTERS.length)return{at:mae,s:'Story: see Mae Holloway'};
  return _objS();
};
function drawStake(s){const p=iso(s.x,s.y);ell(p.x,p.y,7,3,'#0004');line(p.x,p.y,p.x,p.y-26,'#c9a46a',4);poly([p.x+1,p.y-26,p.x+17,p.y-21,p.x+1,p.y-16],'#d8432c')}
function drawFigure(e,face){const p=iso(e.x,e.y);if(face)e.face=Math.atan2(P.y-e.y,P.x-e.x);drawMan(e,p.x,p.y,e.coat,e.hat)}
ITEMS.push((items,depth,vis)=>{
  const add=(e,f)=>{if(vis(e))items.push({k:depth(e),f})};
  if(P.ch>=6||M?.c===6)add(clara,()=>drawFigure(clara,true));
  if(M?.c===8||P.ch===8||P.ch===9)add(holt,()=>drawFigure(holt,true));
  if(M?.c===7||P.ch>=8)add(mateo,()=>drawFigure(mateo,M?.stage!==1));
  if(P.ch===9||(cs&&P.ch===10))add(vane,()=>drawFigure(vane,true));
  if(M?.stakes)for(const s of M.stakes)add(s,()=>drawStake(s));
  if(M?.book&&!M.stage)add(M.book,()=>box(M.book.x-.25,M.book.y-.2,.5,.4,0,11,'#8a2a20','#5a1810','#e0c890'));
  if(!M&&P.ch>=5&&P.ch<CHAPTERS.length&&vis(mae))items.push({k:depth(mae)+.01,f:()=>{const p=iso(mae.x,mae.y);g.font='22px Rye,serif';g.textAlign='center';g.fillStyle='#ffd23a';g.fillText('★',p.x,p.y-58+Math.sin(now*3)*3)}});
});

/* ----- portraits for the people who hand out work ----- */
const GIVER_LOOKS={marge:{skin:'#e0b090',hair:'#b9b2aa',long:1,specs:1},cole:{skin:'#c99a70',hair:'#4a3a2c',specs:1,tache:'#4a3a2c'},rusk:{skin:'#b98058',hair:'#2a1a10',tache:'#2a1a10',stubble:1},ines:{skin:'#a87048',hair:'#150e0c',long:1},
  pa:{skin:'#d5a583',hair:'#e0dcd4',tache:'#e8e4dc'},lil:{skin:'#e2b492',hair:'#a85a28',long:1,young:1},sam:{skin:'#d9a880',hair:'#6a4a30',specs:1},ore:{skin:'#b8865f',hair:'#5a5048',tache:'#6a6058',stubble:1}};
for(const k in G){CAST[k]=Object.assign({n:G[k].name,coat:G[k].coat||'#6a4a38',hat:G[k].hat||'#3a2a20'},GIVER_LOOKS[k])}
const giverId=e=>e===mae?'mae':Object.keys(G).find(k=>G[k]===e);
document.head.insertAdjacentHTML('beforeend',`<style>
#modal.talk.hero #bub{padding-left:122px;min-height:132px;overflow:auto}
#giverFace{position:absolute;left:14px;top:16px;width:92px;height:105px;border-radius:46px 46px 12px 12px;border:3px solid #2b1b12;box-shadow:0 0 0 2px #c9a15a}
@media(max-width:620px){#modal.talk.hero #bub{padding-left:92px}#giverFace{left:10px;width:70px;height:80px;border-radius:35px 35px 10px 10px}}
</style>`);
let giverTick=0;
const _menuS=menu;menu=function(h,btns){
  _menuS(h,btns);cancelAnimationFrame(giverTick);
  const m=$('modal'),bub=$('card').querySelector('#bub'),id=speaker&&giverId(speaker);
  m.classList.toggle('hero',!!(bub&&id));if(!bub||!id)return;
  const face=document.createElement('canvas');face.id='giverFace';face.width=140;face.height=160;
  const t0=performance.now(),talkFor=bub.textContent.length*14;
  let last=0;const draw=()=>{if(!face.isConnected||m.style.display==='none')return;const t=performance.now();if(t-last>32){last=t;portrait(face,id,t,t-t0<talkFor)}giverTick=requestAnimationFrame(draw)};
  bub.appendChild(face);portrait(face,id);place();draw();
};

/* ----- story recap ----- */
function storyLog(){
  speaker=null;
  const c=P.ch,row=(i,cls,t,d)=>`<p style="margin:7px 0;opacity:${cls}"><b>${ROMAN[i]}. ${t}</b><br>${d}</p>`;
  const past=DONE.slice(0,c).map((d,i)=>row(i,1,CHAPTERS[i].t,d)).join('');
  const nowRow=c<CHAPTERS.length?row(c,.75,CHAPTERS[c].t,M?objective().s:'Speak with Mae Holloway to begin.'):'';
  const picks=[P.crane===1&&'You spared Silas Crane.',P.crane===2&&'You killed Silas Crane.',P.ledger===1&&'The ledger went to Inspector Holt.',P.ledger===2&&'The ledger went up on every wall.',P.vane===1&&'Vane was left to the law.',P.vane===2&&'You shot Colonel Vane.'].filter(Boolean);
  menu(`<h2>The story so far</h2><p>${actOf(Math.min(c,9))} · ${c} of ${CHAPTERS.length} chapters</p><div style="max-height:42vh;overflow:auto;text-align:left">${past}${nowRow}</div>${picks.length?`<p><i>${picks.join(' ')}</i></p>`:''}`,[['Back',pause],['Close',close]]);
}
const _pauseS=pause;pause=function(){
  _pauseS();const c=$('card'),b=document.createElement('button');b.textContent='Story so far';b.onclick=storyLog;const near=c.querySelectorAll('button')[1];near?near.before(b):c.appendChild(b);
};

/* ----- prologue ----- */
function prologue(){
  camFocus={x:36,y:36};
  cine([sCard('Sundown Territory','A Story of the Frontier','The year is 1899. The railroad has arrived, and everything it touches has a price.'),
    sLine('nar','You rode into Sundown with a revolver, twenty-five dollars and a name you don\'t use any more.',{x:36,y:36}),
    sLine('nar','Four outlaw gangs hold the hills, and the sheriff pays by the head.',buildings[1].door),
    sLine('nar','But the talk at the saloon is of a widow out east, Mae Holloway, who won\'t sell her ranch to anyone.',RANCH),
    sLine('nar','Follow the yellow arrow. See what she needs.',mae)]);
}
const _titleS=title;title=function(){
  _titleS();
  for(const b of $('card').querySelectorAll('button'))if(/^Start/.test(b.textContent)){const f=b.onclick;b.onclick=e=>{f.call(b,e);for(const k of['ch','dog','crane','ledger','vane'])P[k]=0;save();prologue()}}
};
