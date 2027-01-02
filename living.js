'use strict';
/* Sundown Territory: a camp that lives. Its people eat every day, ask things of you, pay you back
   when they are fed and know you, and the place grows as their trust does. */
(()=>{
document.head.insertAdjacentHTML('beforeend','<style>#card .campnote{display:block;box-sizing:border-box;margin:6px 0;padding:6px 12px;max-width:380px;border:2px solid #3a1e0c;border-radius:10px;background:#fbf0d4;color:#2e1808;font:600 14px/1.35 "Zilla Slab",serif;text-align:left;text-shadow:none;box-shadow:0 4px 10px #0006}</style>');
const WHO=['Sadie','Hector','Billy','Silas'];
const START={food:16,fed:0};
for(let i=0;i<4;i++)Object.assign(START,{['trust'+i]:0,['cjob'+i]:0,['cbase'+i]:0,['cnext'+i]:0,['cperk'+i]:0});
for(const k in START){P[k]=START[k];KEYS.push(k);FRESH[k]=START[k]}
const trust=()=>P.trust0+P.trust1+P.trust2+P.trust3,level=()=>trust()>=10?3:trust()>=4?2:1;
const mood=()=>P.food<=0?'Starving':P.food<8?'Running low':P.morale>=40?'In high spirits':'Getting by';
const content=()=>P.food>0;

/* ===================== what each of them asks for, turn and turn about ===================== */
const count=(k,n,text)=>({n,text,got:i=>Math.max(0,P[k]-P['cbase'+i]),base:k});
const bring=(need,text)=>({text,need});
const JOBS=[
  [count('kills',3,'Three of Crane’s sort have been sniffing about. Put them down.'),count('duels',1,'Show the territory we still have teeth. Win a duel.')],
  [bring({meat:3},'The pot is thin. Three cuts of meat would fix it.'),bring({coffee:2},'A camp without coffee turns mean. Fetch me two.')],
  [bring({sage:2,yarrow:1},'My fingers are cracked from the cold. Two sage and a yarrow, if you find them.'),count('fished',2,'I am sick of beans. Land two fish.')],
  [count('hunted',2,'Winter is not far. Bring down two animals.'),bring({pelts:2},'I know a buyer. Two pelts, no questions.')]];
const NAMES={meat:'meat',coffee:'coffee',sage:'sage',yarrow:'yarrow',pelts:'pelts'};
const job=i=>JOBS[i][P['trust'+i]%2];
const ready=i=>{const j=job(i);return j.need?Object.entries(j.need).every(([k,n])=>P[k]>=n):j.got(i)>=j.n};
const state=i=>P['cjob'+i]?(ready(i)?'ready':'working'):P.day>=P['cnext'+i]?'offer':'rest';
const progress=i=>{const j=job(i);return j.need?Object.entries(j.need).map(([k,n])=>`${Math.min(P[k],n)}/${n} ${NAMES[k]}`).join(', '):`${Math.min(j.got(i),j.n)}/${j.n}`};
function take(i){const j=job(i);P['cjob'+i]=1;if(j.base)P['cbase'+i]=P[j.base];save();toast(`${WHO[i]}’s job is yours`);close()}
function finish(i){
  const j=job(i);if(j.need)for(const[k,n]of Object.entries(j.need))P[k]-=n;
  const pay=20+P['trust'+i]*5;P.money+=pay;P.morale+=8;P.food+=j.need&&(j.need.meat||0)?j.need.meat*2:2;
  const lv=level();P['trust'+i]++;P['cjob'+i]=0;P['cnext'+i]=Math.floor(P.day)+1;P.honor+=2;beep(660,.2);setTimeout(()=>beep(880,.3),140);save();close();
  toast(level()>lv?'The camp grows. Look around you':`+$${pay}. ${WHO[i]} will remember that`);
}

/* ===================== what they give back ===================== */
const GIFTS=[
  ['Have Sadie see to your guns',()=>{const n=level()>2?36:18;P.ammo+=n;P.foul=0;return`Guns cleaned and ${n} rounds`}],
  ['Eat what Hector saved you',()=>{P.hp=P.maxHp;P.st=100;P.hCore=P.sCore=100;P.coffee+=level()>2?2:1;return'A full belly, and coffee for the road'}],
  ['Sit while Billy plays',()=>{P.fo=100;P.dCore=100;P.tonic+=level()>2?2:1;return'Steady Hand restored, and a tonic'}],
  ['Ask Silas for a tip',()=>{const v=12+P.trust3*4+(Math.random()*15|0)+(level()>2?20:0);P.money+=v;return`His tip paid off: +$${v}`}]];
const gifted=i=>P['cperk'+i]===Math.floor(P.day)+1;
function gift(i){P['cperk'+i]=Math.floor(P.day)+1;const msg=GIFTS[i][1]();save();close();toast(msg)}

/* a button slipped onto whatever page is open, just above its last one */
const slip=(label,fn,off)=>{const all=[...$('card').querySelectorAll('button')],last=all.pop();if(!last)return;const b=document.createElement('button');b.textContent=label;b.disabled=!!off;b.onclick=fn;last.parentNode.insertBefore(b,last)};
const tell=text=>{const last=[...$('card').querySelectorAll('button')][0];if(!last)return;const p=document.createElement('p');p.className='campnote';p.innerHTML=text;last.parentNode.insertBefore(p,last)};
function chatter(i){
  const s=state(i),j=job(i);
  if(P.food<=0)tell('<b>"My stomach thinks my throat is cut. Feed the camp."</b>');
  if(s==='offer'){tell(`<b>"${j.text}"</b>`);slip('Take the job',()=>take(i))}
  else if(s==='working')tell(`Job: ${j.text} <b>(${progress(i)})</b>`);
  else if(s==='ready'){tell(`Job done: <b>${progress(i)}</b>`);slip('Report it done',()=>finish(i))}
  if(!P['trust'+i])tell('<i>Do a job for them and they will start looking after you.</i>');
  else slip(gifted(i)?'Tomorrow, perhaps':!content()?'Nothing to spare':GIFTS[i][0],()=>gift(i),gifted(i)||!content());
}
const _intL=interaction;interaction=function(){
  const a=_intL();if(!a||!a.text.startsWith('Talk to '))return a;
  const i=WHO.indexOf(a.text.slice(8));if(i<0)return a;
  return{text:a.text,fn:()=>{a.fn();if(paused)chatter(i)}};
};

/* ===================== stores ===================== */
function feed(n,msg){P.food+=n;P.morale+=2;beep(520,.2);save();toast(msg)}
const _ledL=ledger;ledger=function(){
  _ledL();
  tell(`Provisions: <b>${P.food}</b> meals · ${mood()}. The four of them eat 4 a day.`);
  slip(`Hand over meat (${P.meat}), ${P.meat*2} meals`,()=>{const n=P.meat*2;P.meat=0;P.honor+=1;feed(n,`${n} meals in the stores`);ledger()},!P.meat);
  slip('Buy 8 meals ($10)',()=>{P.money-=10;feed(8,'8 meals in the stores');ledger()},P.money<10);
};
function status(){
  const day=WHO.map((n,i)=>{const s=state(i);return`<b>${n}</b> (trust ${P['trust'+i]}): ${s==='offer'?'has a job for you':s==='working'?progress(i):s==='ready'?'job done, go and tell them':'nothing until tomorrow'}`}).join('<br>');
  menu(`<h2>${camp().n} camp</h2><p>Level ${level()} of 3 · ${mood()}<br>Meals ${P.food} (4 eaten a day) · Morale ${P.morale} · Lockbox $${P.fund}</p><p>${day}</p><p><i>Jobs build trust. Trusted friends help you once a day, so long as they are fed. The camp is marked on your map.</i></p>`,[['Back',journal],['Close',close]]);
}
const _jrL=journal;journal=function(){_jrL();slip('The camp',status)};

/* ===================== the days go by ===================== */
let slow=0;
const _upL=update;update=function(dt){
  _upL(dt);
  if(paused||(slow-=dt)>0)return;slow=1;
  const today=Math.floor(P.day)+1;
  if(!P.fed||P.fed>today){P.fed=today;return}
  if(today===P.fed)return;
  const days=Math.min(3,today-P.fed);P.fed=today;
  const short=P.food<4*days;P.food=Math.max(0,P.food-4*days);
  if(short){P.morale=Math.max(0,P.morale-10);toast('The camp has gone hungry')}
  else if(P.food<8)toast('The camp is running low on food');
  save();
};

/* ===================== the camp itself ===================== */
const spot=(dx,dy)=>({x:camp().x+dx+.5,y:camp().y+dy+.5});
function sacks(p){
  const q=iso(p.x,p.y),n=Math.min(6,Math.ceil(P.food/5));
  ell(q.x+4,q.y+2,26,9,'#0003');
  if(!n){line(q.x-10,q.y,q.x+10,q.y,'#8a7050',3);return}
  for(let i=0;i<n;i++){const x=q.x-16+(i%3)*16+(i>2?8:0),y=q.y-(i>2?13:0);
    shape([x-8,y,x-9,y-8,x-4,y-14,x,y-12,x+3,y-16,x+9,y-8,x+8,y],i%2?'#cbb385':'#b59a68');line(x-4,y-12,x+4,y-12,'#6a4a28',1.5)}
}
function lights(a,b){
  const p=iso(a.x,a.y),q=iso(b.x,b.y),dark=time<6||time>18;
  for(const e of[p,q]){line(e.x,e.y,e.x,e.y-70,'#4a2e1a',4);ell(e.x,e.y,7,3,'#0004')}
  for(let i=0;i<=8;i++){
    const t=i/8,x=p.x+(q.x-p.x)*t,y=p.y+(q.y-p.y)*t-70+Math.sin(t*Math.PI)*16;
    if(i){const u=(i-1)/8;line(p.x+(q.x-p.x)*u,p.y+(q.y-p.y)*u-70+Math.sin(u*Math.PI)*16,x,y,'#2a1a10',1.2)}
    if(i&&i<8){if(dark)ell(x,y+5,8,8,'#ffc85030');ell(x,y+5,2.8,3.6,dark?'#ffe27a':['#c8382a','#e8c060','#3a7a8a'][i%3])}
  }
}
function banner(p){
  const q=iso(p.x,p.y),w=Math.sin(now*2.6)*4;
  ell(q.x,q.y,9,4,'#0004');limb(q.x,q.y,q.x,q.y-96,'#5a3a22',5);
  shape([q.x+2,q.y-94,q.x+40,q.y-88+w,q.x+38,q.y-62+w,q.x+22,q.y-68+w*.6,q.x+2,q.y-60],'#9a2a1c');
  ell(q.x+19,q.y-78+w*.6,7,7,'#f0c040');ell(q.x+19,q.y-78+w*.6,3,3,'#9a2a1c');ell(q.x,q.y-98,3.4,3.4,'#f0c040');
}
ITEMS.push((items,depth,vis)=>{
  const add=(p,f)=>{if(vis(p))items.push({k:depth(p),f})};
  const s=spot(-1.2,2.4);add(s,()=>sacks(s));
  if(level()>1){const a=spot(-3.5,1.5),b=spot(2.5,-2.5);add(spot(-.5,-.5),()=>lights(a,b))}
  if(level()>2){const p=spot(1,-4.6);add(p,()=>banner(p))}
});
const _rnL=render;render=function(){
  _rnL();
  if(ROOM.now||dist(P,camp())>12)return;
  WHO.forEach((n,i)=>{
    const m=GANG[i].p,s=state(i);if(m.hidden||(s!=='offer'&&s!=='ready'))return;
    const p=iso(m.x,m.y),x=(p.x-cam.x)*Z+W/2,y=(p.y-72-cam.y)*Z+H/2+Math.sin(now*4+i)*3;
    g.textAlign='center';g.font='22px Rye,serif';g.fillStyle='#000a';g.fillText(s==='ready'?'✓':'!',x+2,y+2);g.fillStyle=s==='ready'?'#8aff6a':'#ffd23a';g.fillText(s==='ready'?'✓':'!',x,y);
  });
};
window.CAMPLIFE={status,state,take,finish,level};
})();
