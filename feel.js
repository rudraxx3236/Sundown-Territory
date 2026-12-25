'use strict';
/* Sundown Territory: shooting feedback, map markers, a living soundscape and auto-pause.
   Sound runs on a slow timer and the drawing here is a few lines a frame. */

/* ===== you can tell when a shot lands ===== */
const marksHit=[];
const _hitFeel=hit;hit=function(e,dmg){
  const hp=e.hp;_hitFeel(e,dmg);
  if(!(hp>0)||e.hp>=hp)return;
  const dead=e.hp<=0;marksHit.push({x:e.x,y:e.y,t:dead?.45:.22,dead});
  if(marksHit.length>8)marksHit.shift();
  if(dead){beep(90,.22,.16,'sine');shake=Math.max(shake,5)}else beep(640,.05,.05,'square');
};
let markedAt=0;
const _renderFeel=render;render=function(){
  _renderFeel();
  const t=performance.now(),dt=Math.min((t-markedAt)/1000,.05);markedAt=t;
  const screen=(x,y,z)=>{const p=iso(x,y);return[(p.x-cam.x)*Z+W/2,(p.y-z-cam.y)*Z+H/2]};
  g.save();g.lineCap='round';
  for(let i=marksHit.length-1;i>=0;i--){
    const m=marksHit[i];if(!paused)m.t-=dt;
    if(m.t<=0){marksHit.splice(i,1);continue}
    const[x,y]=screen(m.x,m.y,30),r=(m.dead?13:8)*Z;
    g.strokeStyle=m.dead?'#ff4b32':'#fff4d0';g.lineWidth=m.dead?3.5:2.5;g.beginPath();
    for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]]){g.moveTo(x+a*r*.4,y+b*r*.4);g.lineTo(x+a*r,y+b*r)}
    g.stroke();
  }
  if(P.reload>0){
    const[x,y]=screen(P.x,P.y,P.riding?92:72),k=clamp(1-P.reload/WEAP[P.weapon].reload,0,1);
    g.lineWidth=5;g.strokeStyle='#1a0e08aa';g.beginPath();g.arc(x,y,9,0,7);g.stroke();
    g.lineWidth=3;g.strokeStyle='#ffd23a';g.beginPath();g.arc(x,y,9,-1.57,-1.57+k*6.283);g.stroke();
  }
  g.restore();
};

/* ===== tap the big map to set your own marker ===== */
/* saves keep numbers only, so the marker is two of them */
for(const[k,v]of[['markX',-1],['markY',-1],['way',P.way??-1]]){if(!KEYS.includes(k))KEYS.push(k);FRESH[k]=P[k]=v}
const MINE_AT=WAYS.push({n:'Your marker',at:()=>P.markX>0?{x:P.markX,y:P.markY}:P,need:()=>P.markX>0})-1;
const _bmFeel=bigMap;bigMap=function(){
  _bmFeel();
  const cvs=$('bm'),c=cvs.getContext('2d'),S=864/N,before=c.getImageData(0,0,864,864);
  const tip=document.createElement('p');tip.style.cssText='font-weight:700;text-align:center;margin:6px 0 0';
  tip.textContent='Tap the map to set a marker. The arrow and compass will lead you there.';cvs.after(tip);
  const flag=()=>{
    c.putImageData(before,0,0);if(!(P.markX>0)||P.way!==MINE_AT)return;
    const x=P.markX*S,y=P.markY*S;c.lineWidth=4;c.strokeStyle='#1c0d06';c.beginPath();c.moveTo(x,y);c.lineTo(x,y-30);c.stroke();
    c.fillStyle='#d8321c';c.beginPath();c.moveTo(x,y-30);c.lineTo(x+22,y-23);c.lineTo(x,y-16);c.closePath();c.fill();
  };
  cvs.style.cursor='crosshair';flag();
  cvs.onclick=e=>{const r=cvs.getBoundingClientRect();P.markX=clamp((e.clientX-r.left)/r.width*N,1,N-2);P.markY=clamp((e.clientY-r.top)/r.height*N,1,N-2);P.way=MINE_AT;flag();beep(880,.1);save()};
};

/* ===== wind, birds by day, crickets by night, water close by ===== */
let air=null;
function bed(type,freq,q){
  const n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const s=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();
  s.buffer=b;s.loop=true;f.type=type;f.frequency.value=freq;f.Q.value=q;v.gain.value=0;s.connect(f).connect(v).connect(ac.destination);s.start();return{f,v};
}
function waterNear(){
  let best=9;
  for(let y=-8;y<=8;y+=2)for(let x=-8;x<=8;x+=2){const i=(P.x+x)|0,j=(P.y+y)|0;if(i>=0&&j>=0&&i<N&&j<N&&tile[j*N+i]===4)best=Math.min(best,Math.hypot(x,y))}
  return Math.max(0,1-best/9);
}
setInterval(()=>{
  if(!ac)return;
  if(!air)air={wind:bed('lowpass',320,.7),water:bed('bandpass',900,.6)};
  const on=!paused&&!P.mute&&!document.hidden,t=ac.currentTime,night=time>19||time<5.5;
  const gust=(Math.sin(t*.31)+Math.sin(t*.13))*.5,storm=weather.k==='clear'?1:2.6;
  air.wind.f.frequency.setTargetAtTime(300+gust*120,t,1);
  air.wind.v.gain.setTargetAtTime(on?(.022+gust*.01)*storm:0,t,.6);
  air.water.v.gain.setTargetAtTime(on?waterNear()*.05:0,t,.5);
  if(!on)return;
  if(night){if(Math.random()<.22)for(let i=0;i<3;i++)setTimeout(()=>beep(4300+i*30,.035,.012,'sine'),i*70)}
  else if(weather.k==='clear'&&Math.random()<.04){const f=2000+Math.random()*1200;for(let i=0;i<3;i++)setTimeout(()=>beep(f*(1+i*.12),.09,.018,'sine'),i*110)}
},250);

/* ===== leaving the tab pauses the game ===== */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!paused&&P.hp>0)pause()});

/* ===== how fast is it running on this device? shown on the pause screen ===== */
const seen_=[];let prev_=0;
requestAnimationFrame(function meter(t){
  if(!paused&&prev_&&t-prev_<500){seen_.push(t-prev_);if(seen_.length>600)seen_.shift()}
  prev_=t;requestAnimationFrame(meter);
});
function speedReport(){
  if(seen_.length<60)return'';
  const mean=seen_.reduce((a,b)=>a+b,0)/seen_.length,slow=seen_.filter(d=>d>25).length/seen_.length*100;
  const who=(navigator.userAgent.match(/(Firefox|Edg|Chrome|Safari)\/\d+/)||['browser'])[0];
  return`Speed: ${Math.round(1000/mean)} fps · ${slow.toFixed(0)}% slow frames · ${cv.width}×${cv.height} · ${who}`;
}
const _pauseFeel=pause;pause=function(){
  _pauseFeel();const r=speedReport();if(!r)return;
  const p=document.createElement('p');p.textContent=r;p.style.cssText='font-size:13px;text-align:center;opacity:.8;margin:0 0 8px';const h=$('card').querySelector('h2');h?h.after(p):$('card').prepend(p);
};

/* ===== speed test: switch one part off at a time and see which one is costing the frames ===== */
const PARTS=[
  ['Everything on',null],
  ['Old way of drawing pictures',()=>{useBits=false;return()=>{useBits=true}}],
  ['No ground',()=>{const f=drawGround;drawGround=()=>{};return()=>drawGround=f}],
  ['No pictures',()=>{const f=main_.drawImage;main_.drawImage=()=>{};return()=>main_.drawImage=f}],
  ['No shapes or lines',()=>{main_.fill=main_.stroke=()=>{};return()=>{delete main_.fill;delete main_.stroke}}],
  ['No panels',()=>{const l=[...document.body.children].filter(e=>e!==cv&&e.tagName!=='SCRIPT'&&e.style.visibility!=='hidden');l.forEach(e=>e.style.visibility='hidden');return()=>l.forEach(e=>e.style.visibility='')}]
];
let testing=false;
const sample=ms=>new Promise(done=>{let from=0,n=0;const t0=performance.now();(function f(t){
  if(t-t0>600){if(!from)from=t;else n++}
  if(t-t0<600+ms)requestAnimationFrame(f);else done(n?Math.round(n*1000/(t-from)):0)})(t0)});
async function speedTest(){
  if(testing)return;testing=true;
  /* the game stays paused, so nothing can hurt you while the card is out of the way */
  $('modal').style.display='none';toast('Speed test: please wait about 18 seconds');
  const rows=[];
  for(const[name,off]of PARTS){
    const undo=off&&off();
    try{rows.push([name,await sample(2000)])}finally{undo&&undo()}
  }
  testing=false;
  menu(`<h2>Speed test</h2><p>Frames per second with each part switched off. Please send a screenshot of this.</p><dl>${rows.map(([n,v])=>`<dt>${n}</dt><dd>${v} fps</dd>`).join('')}</dl><p style="font-size:13px">${cv.width}×${cv.height} · ${(navigator.userAgent.match(/(Firefox|Edg|Chrome|Safari)\/\d+/)||['browser'])[0]}</p>`,[['Back to the trail',close]]);
}
const _pauseTest=pause;pause=function(){
  if(testing)return;
  _pauseTest();const b=document.createElement('button');b.textContent='Speed test (18 seconds)';b.onclick=speedTest;
  const first=$('card').querySelector('button');first?first.after(b):$('card').appendChild(b);
};
