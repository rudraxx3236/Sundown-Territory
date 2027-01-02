'use strict';
/* Sundown Territory: people remember you. An outlaw who yields, gets away or puts you in the ground
   keeps his name. He comes back with friends, or, if you let him walk, comes back to repay it. */
(()=>{
P.nem='[]';KEYS.push('nem');FRESH.nem='[]';
const _res=restore;restore=function(d){const ok=_res(d);if(ok)P.nem=typeof d.p.nem==='string'?d.p.nem:'[]';return ok};
const list=()=>{try{const a=JSON.parse(P.nem);return Array.isArray(a)?a:[]}catch(e){return[]}};
const keep=a=>{P.nem=JSON.stringify(a.slice(-4));save()};
const change=(id,fn)=>{const a=list(),n=a.find(n=>n.id===id);if(n){fn(n,a);keep(a)}};
const drop=id=>keep(list().filter(n=>n.id!==id));
const FIRST=['Jethro','Silas','Cole','Amos','Dutch','Wade','Harlan','Eli','Boone','Virgil','Clay','Rufus'],NICK=['One-Eye','the Rattler','Iron Jaw','Quickhand','the Crow','Sour Mash','Red','the Mule','Lucky','No-Thumbs'];
const nameFor=()=>{const used=list().map(n=>n.n);let s;do s=FIRST[Math.random()*FIRST.length|0]+' '+NICK[Math.random()*NICK.length|0];while(used.includes(s));return s};
/* feud: he wants you dead. debt: he owes you his life */
function remember(f,st,why){
  const a=list();let n=a.find(n=>n.id===f.nem);
  if(!n){n={id:Date.now()+'-'+(Math.random()*1e4|0),n:nameFor(),c:f.coat||'#4a2a22',h:f.hat||'#181010',rank:1,st,wait:0};a.push(n)}
  else if(st==='feud')n.rank=Math.min(4,n.rank+1);
  n.st=st;n.why=why;n.wait=st==='debt'?R(100,200):R(150,300);keep(a);return n;
}
const quietRoad=()=>!M&&!P.job&&!enc&&!ROOM.now&&!foes.some(f=>f.alert)&&![TOWN,...TOWNS,{x:92,y:36}].some(t=>Math.hypot(P.x-t.x,P.y-t.y)<18);
const spot=(r0,r1)=>{for(let i=0;i<60;i++){const a=R(0,7),r=R(r0,r1),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(x>2&&y>2&&x<N-2&&y<N-2&&free(x,y,.5))return{x,y}}return null};

/* ===================== hands up ===================== */
let beg=null,ally=null,friend=null;
const asked=new WeakSet();
const _hitN=hit;hit=function(e,dmg){
  const was=foes.includes(e)&&e.hp>0;
  _hitN(e,dmg);
  if(!was)return;
  if(e.hp<=0){
    if(e.nem){const n=list().find(n=>n.id===e.nem);if(n){const pay=25*n.rank;P.money+=pay;drop(e.nem);toast(`${n.n} is finished. +$${pay} from his saddlebag`)}}
    return;
  }
  if(e.law||e.boss||e.flee||beg||M||P.job||enc||e.hp>e.max*.4||asked.has(e))return;
  asked.add(e);
  if(Math.random()>(e.nem?.8:.4))return;
  foes.splice(foes.indexOf(e),1);e.alert=true;e.hurt=0;beg={f:e,t:14};
  bubbleSay(e,'Don’t shoot! I yield!',{name:e.nem?list().find(n=>n.id===e.nem)?.n:''});
};
function choose(){
  const f=beg.f,done=(msg)=>{beg=null;close();toast(msg);save()};
  menu('<h2>He throws down his gun</h2><p>"Please. I have people who need me." What you do here is remembered.</p>',[
    ['Let him walk (+honor)',()=>{P.honor+=4;const n=remember(f,'debt','You let him walk');leave(f);done(`${n.n}: "I will not forget this."`)}],
    ['Take his money and boots',()=>{P.honor-=4;const v=12+(Math.random()*20|0);P.money+=v;const n=remember(f,'feud','You robbed him');leave(f);done(`+$${v}. ${n.n}: "You will pay for that."`)}],
    ['Finish him',()=>{P.honor-=6;P.kills++;fx.push({x:f.x,y:f.y,t:14,k:'body',c:f.coat});noise(.4,1800,.4);if(f.nem)drop(f.nem);done('No witnesses, and no mercy')}]]);
}
/* he runs off the way a fleeing man does */
function leave(f){f.flee=true;f.gone=true;f.hp=Math.max(f.hp,20);foes.push(f)}
const _intN=interaction;interaction=function(){
  if(beg&&!ROOM.now&&!P.riding&&dist(P,beg.f)<2.2)return{text:'Decide his fate',fn:choose};
  return _intN();
};

/* ===================== coming back ===================== */
function revenge(n){
  const s=spot(8,11);if(!s)return false;
  const boss=person(s.x,s.y,{hp:80+35*n.rank,max:80+35*n.rank,coat:n.c,hat:n.h,alert:true,cool:2.2,kind:n.rank>=3?'shotgun':'rifle',nem:n.id});foes.push(boss);
  for(let i=1,t=0;i<=n.rank&&t<40;t++){const x=s.x+R(-3,3),y=s.y+R(-3,3);if(free(x,y,.4)&&Math.hypot(x-P.x,y-P.y)>5){foes.push(person(x,y,{hp:60,max:60,coat:'#3c2a20',hat:'#181010',alert:true,cool:R(2,3),kind:i%3?'pistol':'rifle'}));i++}}
  toast(`${n.n} has found you`);beep(120,.8,.12,'sawtooth');
  bubbleSay(boss,n.why==='He put you in the ground'?'You should have stayed dead!':'Remember me? I remember you!',{name:n.n});
  return true;
}
function gift(n){
  const s=spot(6,8);if(!s)return false;
  friend={id:n.id,n:n.n,t:40,done:false,p:person(s.x,s.y,{coat:n.c,hat:n.h,hp:999})};toast(`${n.n} is looking for you, gun holstered`);return true;
}
function rescue(n){
  const s=spot(4,7);if(!s)return false;
  ally={n:n.n,t:14,cool:.8,p:person(s.x,s.y,{coat:n.c,hat:n.h,hp:999,alert:true})};drop(n.id);
  toast(`${n.n} rides to your side`);bubbleSay(ally.p,'I owed you one!',{name:n.n});beep(520,.3);return true;
}

/* ===================== each frame ===================== */
let slow=0,debtT=0;
const _upN=update;update=function(dt){
  const running=paused?[]:foes.filter(f=>f.flee&&!f.gone&&!f.law&&!f.boss&&f.hp>0);
  _upN(dt);
  if(paused)return;
  /* the ones who got clean away hold a grudge */
  for(const f of running)if(!foes.includes(f)&&dist(f,P)>16&&!M&&!enc&&Math.random()<.35){const n=remember(f,'feud','He got away');toast(`${n.n} got away. You may see him again`)}

  if(beg){
    if((beg.t-=dt)<=0||dist(P,beg.f)>12){const f=beg.f;beg=null;remember(f,'feud','He got away');leave(f);toast('He slipped away while you looked elsewhere')}
    else beg.f.face=Math.atan2(P.y-beg.f.y,P.x-beg.f.x);
  }
  if(friend){
    const p=friend.p,d=dist(p,P);friend.t-=dt;
    if(friend.done){step(p,p.x*2-P.x,p.y*2-P.y,3,dt);if(d>16)friend=null}
    else if(d>1.6){step(p,P.x,P.y,4,dt);if(friend.t<=0)friend=null}
    else if(!foes.some(f=>f.alert)){
      const cash=30+(Math.random()*30|0);P.money+=cash;P.ammo+=12;P.tonic++;friend.done=true;drop(friend.id);
      p.face=Math.atan2(P.y-p.y,P.x-p.x);bubbleSay(p,'You spared me. We are square now.',{name:friend.n});toast(`+$${cash}, rounds and a tonic`);
    }
  }
  if(ally){
    const p=ally.p;ally.t-=dt;
    const f=foes.filter(f=>f.alert&&!f.flee&&!f.law&&dist(f,p)<12).sort((a,b)=>dist(a,p)-dist(b,p))[0];
    if(f){
      p.face=Math.atan2(f.y-p.y,f.x-p.x);if(dist(p,f)>6)step(p,f.x,f.y,3.5,dt);
      if((ally.cool-=dt)<=0){ally.cool=R(.7,1.2);fire(p,p.face+R(-.07,.07),24,true);noise(.2,2600,.2)}
      ally.t=Math.max(ally.t,3);
    }else if(ally.t>2)ally.t=2;
    if(ally.t<=0){toast(`${ally.n} tips his hat and rides off`);ally=null}
  }
  if((slow-=dt)>0)return;slow=1;debtT++;
  const a=list();if(!a.length)return;
  let changed=false;for(const n of a)if(n.wait>0){n.wait--;changed=true}
  if(changed)P.nem=JSON.stringify(a);
  if(ally||friend||beg||ROOM.now||M)return;
  /* a man in your debt turns up when you are in a fight */
  const fighting=foes.filter(f=>f.alert&&!f.law&&!f.flee);
  const owed=a.find(n=>n.st==='debt');
  if(owed&&fighting.length>=2&&!fighting.some(f=>f.nem===owed.id)&&owed.wait<80&&Math.random()<.3){rescue(owed);return}
  if(!quietRoad())return;
  const due=a.find(n=>n.wait<=0);
  if(due&&Math.random()<.2){
    if(due.st==='debt'){if(gift(due))due.wait=240}
    else if(revenge(due))due.wait=R(240,420);
    keep(a);
  }
};
const _dieN=die;die=function(){
  const f=foes.filter(f=>f.alert&&!f.law&&!f.flee&&dist(f,P)<14).sort((a,b)=>(b.nem?1:0)-(a.nem?1:0)||dist(a,P)-dist(b,P))[0];
  if(f&&!M){const n=remember(f,'feud','He put you in the ground');setTimeout(()=>toast(`${n.n} will brag about this`),2200);
    /* he does not hang about waiting for you to wake */
    foes=foes.filter(o=>o!==f)}
  if(beg){beg=null}ally=friend=null;
  _dieN();
};

/* ===================== seeing them ===================== */
const _manN=drawMan;drawMan=function(e,x,y,coat,hat,seated){
  if(beg&&e===beg.f)e.emo={k:'yield',u:.5};else if(e.emo&&e.emo.k==='yield')e.emo=null;
  return _manN(e,x,y,coat,hat,seated);
};
ITEMS.push((items,depth,vis)=>{
  for(const p of[beg?.f,ally?.p,friend?.p])if(p&&vis(p))items.push({k:depth(p),f:()=>{const q=iso(p.x,p.y);ell(q.x,q.y,11,5,'#0003');drawMan(p,q.x,q.y,p.coat,p.hat)}});
});
const _rnN=render;render=function(){
  _rnN();
  if(ROOM.now)return;
  const names=new Map(list().map(n=>[n.id,n]));
  const tag=(o,text,c)=>{
    const p=iso(o.x,o.y),x=(p.x-cam.x)*Z+W/2,y=(p.y-58-cam.y)*Z+H/2;if(x<0||y<0||x>W||y>H)return;
    g.textAlign='center';g.font='700 13px Zilla Slab,serif';g.fillStyle='#000c';g.fillText(text,x+1,y+1);g.fillStyle=c;g.fillText(text,x,y);
  };
  for(const f of foes)if(f.nem&&names.has(f.nem)){const n=names.get(f.nem);tag(f,`${n.n} ${'★'.repeat(n.rank)}`,'#ff8a6a')}
  if(ally)tag(ally.p,ally.n,'#a8f08a');
  if(friend)tag(friend.p,friend.n,'#a8f08a');
  if(beg)tag(beg.f,'Yields',beg.t<5?'#ff8a6a':'#ffe8a0');
};

/* ===================== the ledger of names ===================== */
function ledger(){
  const a=list();
  menu(`<h2>Old acquaintances</h2><p>${a.length?a.map(n=>`<b>${n.n}</b> ${'★'.repeat(n.rank)}<br>${n.why}. ${n.st==='debt'?'He owes you.':'He wants your hide.'}`).join('<br>'):'Nobody has a score to settle with you, or a debt to pay. Wound an outlaw badly and he may yield.'}</p>`,[['Back',journal],['Close',close]]);
}
const _jrN=journal;journal=function(){
  _jrN();const c=$('card'),b=document.createElement('button');b.textContent='Old acquaintances';b.onclick=ledger;
  const last=[...c.querySelectorAll('button')].pop();last.parentNode.insertBefore(b,last);
};
window.NEMESIS={list,revenge,gift,rescue,get beg(){return beg},get ally(){return ally},get friend(){return friend}};
})();
