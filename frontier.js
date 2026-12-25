'use strict';
/* Sundown Territory: living frontier. Camp economy, cores, horse bond, law, arsenal, wildlife. */
const NEW={camp:0,fund:0,up:0,teeth:0,morale:0,chore:0,day:0,hay:0,
  hCore:100,sCore:100,dCore:100,gold_t:0,meat:2,coffee:1,smoke:1,whisk:1,cold:0,
  bond:0,hhp:100,reviver:0,nohorse:0,mask:0,loose:0,schofield:0,rolling:0,c3:6,c4:1,foul:0,oil:2,
  perfect:0,good:0,watch:0,ring:0,notes:0,legend:0,crafted:0,way:-1,debt:0,stash:0};
Object.assign(P,NEW);for(const k in NEW){KEYS.push(k);FRESH[k]=NEW[k]}
const say=(h,p,btns)=>menu(`<h2>${h}</h2><p>${p}</p>`,btns||[['Ride on',close]]);
const pay=(n,fn,again)=>()=>{P.money-=n;fn();beep(880,.15);save();if(again)again();else close()};
const inCamp=(x,y,r=7)=>Math.hypot(P.x-x,P.y-y)<r;

/* ===== camp ===== */
const HIDEOUTS=[{n:'Cedar Hollow',x:68,y:28},{n:'Mirror Shallows',x:54,y:110},{n:'Juniper Draw',x:112,y:120}];
for(const h of HIDEOUTS){clearArea(h.x-6,h.y-6,13,13);for(let y=h.y+4;y<h.y+6;y++)for(let x=h.x-5;x<h.x-1;x++)if(tile[y*N+x]!==3)tile[y*N+x]=4}
chunks.clear();
const camp=()=>HIDEOUTS[P.camp%3];
const SPOT={box:[0,-2.5],fire:[0,0],wood:[-4,-1],hay:[4,-3],hitch:[4,1],cart:[3.5,3.5],med:[-3.5,-3.5],stew:[1.8,.6],table:[-2.5,1.5]};
const at=k=>({x:camp().x+SPOT[k][0]+.5,y:camp().y+SPOT[k][1]+.5});
const UPG=[['Medicine Wagon',150,'med','Tonics heal far more and wounds close faster'],['Munitions Cart',200,'cart','Free rounds and a crate of dynamite every day'],['Hitch Post',120,'hitch','Fast travel to any town and a stronger horse'],['Stew Pot',100,'stew','Hector cooks a daily Gold Core meal']];
const has=i=>!!(P.up>>i&1);
const PELT=8,TOOTH=15;
function ledger(){
  const give=(label,v,fn,off)=>[`Donate ${label} (+$${v})`,()=>{P.fund+=v;fn();P.honor+=1;beep(880,.15);save();ledger()},off];
  menu(`<h2>Camp Ledger</h2><p>Lockbox: <b>$${P.fund}</b> · Morale ${P.morale} · You carry $${P.money}, ${P.teeth} gold teeth, ${P.pelts} pelts.</p>`,[
    give('$25',25,()=>P.money-=25,P.money<25),give('$100',100,()=>P.money-=100,P.money<100),
    give('gold teeth',P.teeth*TOOTH,()=>P.teeth=0,!P.teeth),give('pelts',P.pelts*PELT,()=>P.pelts=0,!P.pelts),
    ...UPG.map(([n,c,,d],i)=>[has(i)?`${n}: built`:`Build ${n} ($${c} from box). ${d}`,()=>{P.fund-=c;P.up|=1<<i;P.morale+=10;beep(523,.4);save();ledger()},has(i)||P.fund<c]),
    ['Close',close]]);
}
const TALES=['Sadie tells of the winter she kept four men alive on one mule and a lie.','Hector swears a horse once corrected his arithmetic.','Billy plays something his mother sang, then pretends he did not.','Silas talks about a town that paid him to leave it.','Sadie and Hector argue for an hour about the right way to fold a blanket. Nobody wins.'];
function campfire(){
  const rest=h=>()=>{time=h;P.hp=P.maxHp;P.st=P.fo=100;P.hCore=P.sCore=P.dCore=100;P.hhp=100;close();save()};
  menu(`<h2>${camp().n} Fire</h2><p>Morale ${P.morale}. ${P.morale>=30?'The others shift to make room for a story.':'The fire is quiet tonight. Chores might warm it.'}</p>`,[
    ['Listen to a story',()=>say('Around the fire',TALES[(P.talked++)%TALES.length],[['Stay a while',()=>{P.dCore=100;close()}]]),P.morale<30],
    [`Cook meat (${P.meat})`,()=>{P.meat--;P.hp=P.maxHp;P.hCore=100;save();campfire()},!P.meat],
    ['Sleep until dawn',rest(6)],['Sleep until dusk',rest(17.5)],
    [`Oil and wipe your guns (fouling ${Math.round(P.foul)}%)`,()=>{P.foul=0;beep(500,.2);save();campfire()},!P.foul],
    ['Leave',close]]);
}
function fastTravel(){
  menu('<h2>Hitch Post Coach</h2><p>Where to?</p>',[...COACH.map(c=>[c.n,()=>{P.x=c.x;P.y=c.y+1;if(!P.nohorse){horse.x=P.x+1.4;horse.y=P.y}P.riding=false;time=(time+2)%24;shots=[];close();toast(c.n)},P.wanted>0||!!M]),['Stay',close]]);
}
function moveCamp(forced){
  P.camp=(P.camp+1)%3;scent=0;save();
  say(forced?'The hounds have your scent':'Camp moved',`The gang packs up and resettles at <b>${camp().n}</b>. It is marked on your map.`);
}
const newDay=()=>Math.floor(P.day);
let carry=false,chopN=0;
function chore(bit,msg){const d=newDay();if(P.chore>>8!==d)P.chore=d<<8;if(P.chore&1<<bit)return toast('Done for today');P.chore|=1<<bit;P.morale+=10;toast(`${msg}. Camp morale ${P.morale}`);beep(700,.25);save()}
const GANG=[
  {n:'Sadie',coat:'#6a3a4a',hat:'#2a1c14',when:h=>h>=5&&h<11,spot:'table',do:'cleaning rifles',line:'"A dirty barrel lies to you. Mine tell the truth."'},
  {n:'Hector',coat:'#8a6a3a',hat:'#3a2a20',when:h=>h>=11&&h<16,spot:'hitch',do:'shoeing horses',line:'"Feed the horse before yourself. She remembers."'},
  {n:'Billy',coat:'#3a5a6a',hat:'#c9a46a',when:h=>h>=17&&h<21,creek:true,do:'playing harmonica by the creek',line:'"Only know three songs. Play them very well."'},
  {n:'Silas',coat:'#3a3a40',hat:'#111111',when:()=>P.ch>=3,tent:true,do:'pacing by his tent',line:'"Thinking. Thinking is allowed."'}];
for(const m of GANG)m.p=person(0,0,{coat:m.coat,hat:m.hat,name:m.n});
function placeGang(dt){
  const c=camp();
  for(const[i,m]of GANG.entries()){
    const busy=m.when(time),p=m.p;let x,y;
    if(busy&&m.creek){x=c.x-3;y=c.y+3.4}else if(busy&&m.tent){x=c.x-2+Math.sin(now*.5)*1.6;y=c.y-2.6}else if(busy){const s=at(m.spot);x=s.x+.8;y=s.y+.4}
    else{const a=i*1.9+2.5;x=c.x+.5+Math.cos(a)*1.8;y=c.y+.5+Math.sin(a)*1.8}
    m.busy=busy;p.hidden=time>=23||time<5||(m.n==='Silas'&&!busy&&time<18);
    if(Math.abs(p.x-x)>.05||Math.abs(p.y-y)>.05){p.face=Math.atan2(y-p.y,x-p.x);if(Math.hypot(x-p.x,y-p.y)>6){p.x=x;p.y=y}else{const k=Math.min(1,dt*1.4);p.x+=(x-p.x)*k;p.y+=(y-p.y)*k;p.walk+=dt*4}}
    if(busy&&m.n==='Billy'&&!p.hidden&&dist(P,p)<9&&Math.random()<dt*2.5)beep([523,587,659,784][Math.random()*4|0],.5,.025,'square');
  }
}

/* ===== cores, weather, consumables ===== */
COATS.push(['Wool duster','#7a6a50',1],['Grizzly coat','#e8e4d8',1]);
const WOOL=4,BEARCOAT=5;
const coldHere=()=>tile[clamp(P.y|0,0,N-1)*N+clamp(P.x|0,0,N-1)]===6;
const warm=()=>P.coat>=WOOL;
function eat(k,fn,label){if(!P[k])return toast('None left');P[k]--;fn();beep(520,.25);toast(label);save()}
const meat=()=>eat('meat',()=>{P.hCore=Math.min(100,P.hCore+40);P.hp=Math.min(P.maxHp,P.hp+30)},'Salted meat');
const coffee=()=>eat('coffee',()=>{P.sCore=Math.min(100,P.sCore+50);P.st=100},'Hot coffee');
const tobacco=()=>eat('smoke',()=>{P.dCore=Math.min(100,P.dCore+40);P.fo=Math.min(100,P.fo+40)},'A slow smoke');
const whiskey=()=>eat('whisk',()=>{P.dCore=Math.min(100,P.dCore+60);P.fo=100;P.hCore=Math.max(0,P.hCore-6)},'Whiskey burns going down');
const _drink=drink;drink=function(){const t=P.tonic;_drink();if(P.tonic<t){P.hCore=Math.min(100,P.hCore+20);if(has(0))P.hp=Math.min(P.maxHp,P.hp+40)}};

/* ===== horse bond ===== */
const LV=[0,30,90,180,320];
const bondLv=()=>LV.filter(v=>P.bond>=v).length-1;
function bondUp(n){const a=bondLv();P.bond=Math.min(400,P.bond+n);if(bondLv()>a){toast(`Horse bond level ${bondLv()}: ${['','calm and a longer whistle','rearing and skid turn (C)','drift turn and sprint stamina','braided tail, fearless'][bondLv()]}`);beep(990,.6)}}
let brushT=0,calmT=0,tame=0;
function tend(){
  menu(`<h2>Your horse</h2><p>Bond level ${bondLv()} (${Math.floor(P.bond)}/${LV[Math.min(4,bondLv()+1)]}) · Health ${Math.round(P.hhp)} · Horse Revivers ${P.reviver}</p>`,[
    ['Mount',()=>{close();P.riding=true;P.x=horse.x;P.y=horse.y;horse.coming=false}],
    [`Feed an apple or oats ($2)`,pay(2,()=>{P.hhp=Math.min(100,P.hhp+30);bondUp(8)},tend),P.money<2],
    ['Brush her down',()=>{brushT=45;bondUp(10);noise(.4,2600,.1);save();tend()},brushT>0],
    ['Speak softly and calm her',()=>{calmT=30;bondUp(6);close()},calmT>0],
    ['Leave',close]]);
}
function loseHorse(){
  if(P.reviver>0){P.reviver--;P.hhp=50;toast('Horse Reviver used. She staggers up');return}
  P.nohorse=1;P.bond=0;P.riding=false;horse.coming=false;save();
  setTimeout(()=>say('Your horse is gone','She will not get up. Buy a horse at a stable, take one hitched in town, or tame a wild mustang on the open range.'),300);
}
function newHorse(msg){P.nohorse=0;P.hhp=100;P.bond=0;horse.x=P.x+1;horse.y=P.y+.5;horse.coming=false;toast(msg);save()}
const _wh=whistle;whistle=function(){if(P.nohorse)return toast('You have no horse');if(!bondLv()&&dist(P,horse)>30)return toast('She is too far to hear you');_wh()};
function rear(){
  if(paused||!P.riding||bondLv()<2||P.st<15)return;
  P.st-=15;P.face+=Math.PI;noise(.4,900,.3);beep(900,.3,.05,'sawtooth');
  for(const b of beasts)if(dist(b,P)<3){b.bite=2.5;if(!b.legend)b.hp-=12}
}

/* ===== law, witnesses, bandana ===== */
let witness=null,scent=0,posseT=20,shotsInTown=0,townT=0,hunterT=100;
const lawNear=r=>foes.some(f=>f.law&&!f.flee&&dist(f,P)<r);
const _crime=crime;
crime=function(n,why){
  const quiet=/^(Murder|Highway|Register|Horse theft)/.test(why);
  if(P.mask&&!lawNear(7)){P.honor-=n/5|0;P.loose=Math.min(400,P.loose+n);return toast(why+' Your face was covered')}
  if(quiet&&!lawNear(10)){
    P.honor-=n/5|0;
    const w=folk.filter(f=>f.hp>0&&!f.hidden&&dist(f,P)<15&&dist(f,P)>.5&&sees(f,P)).sort((a,b)=>dist(a,P)-dist(b,P))[0];
    if(!w)return toast(why+' No one saw it');
    if(witness&&!folk.includes(witness.p))witness=null;
    if(witness)witness.n+=n;else witness={p:w,n,t:16};
    w.alert=false;w.flee2=true;return toast(why+' A witness runs for the law!');
  }
  _crime(n,why);
};
function silence(msg){if(!witness)return;witness.p.flee2=false;witness=null;toast(msg);save()}
function lawMan(x,y,o){if(free(x,y,.4))foes.push(person(x,y,Object.assign({law:true,hp:80,max:80,coat:'#2f4866',hat:'#1b2838',alert:true,cool:1.5},o)))}
function hound(x,y){if(free(x,y,.5))beasts.push(person(x,y,{kind:'wolf',hound:true,hp:45,bite:1,tint:'#7a4a24',alert:true}))}

/* ===== arsenal ===== */
const _shootF=shoot;shoot=function(t){
  if(carry)return toast('Set the hay down first');
  if(P.foul>90&&Math.random()<.22&&P.cool<=0&&P.clip){P.cool=.7;beep(140,.12);return toast('Jammed! Oil your gun')}
  const d=P.dmg,c=P.clip;if(P.foul>60)P.dmg*=.75;
  _shootF(t);P.dmg=d;
  if(P.clip<c){
    P.foul=Math.min(100,P.foul+(P.weapon===4?3:1.1)*(weather.k==='rain'?2:1));
    if(P.foul>60)P.cool*=1.4;
    for(const s of shots.slice(-WEAP[P.weapon].pellets))if(s.mine)s.w=P.weapon;
    const town=[TOWN,...TOWNS,{x:92,y:36}].some(a=>inCamp(a.x,a.y,13));
    if(town&&!P.wanted&&!M&&!foes.some(f=>!f.law&&dist(f,P)<14)){shotsInTown++;townT=25;if(shotsInTown===2)toast('Townsfolk are reaching for the telegraph');if(shotsInTown===5){_crime(25,'Telegraph alert: gunfire in town!');shotsInTown=0}}
  }
};
function fan(){
  if(paused||P.weapon!==0)return toast('Only the Cattleman can be fanned');
  if(P.reload>0||P.cool>0||!P.clip)return P.clip?0:reload();
  const n=P.clip,t=document.body.classList.contains('touch')?nearest():unproject(mouse.x,mouse.y);
  const a=t?Math.atan2(t.y-P.y,t.x-P.x):P.face;
  for(let i=0;i<n;i++)setTimeout(()=>{if(paused||!P.clip||P.weapon!==0)return;P.cool=0;shoot({x:P.x+Math.cos(a+R(-.16,.16))*5,y:P.y+Math.sin(a+R(-.16,.16))*5})},i*90);
}
function lasso(){
  if(paused)return;
  if(witness&&dist(witness.p,P)<6){line2(witness.p);P.honor-=2;return silence('Witness hogtied. No report')}
  const f=foes.filter(f=>!f.law&&!f.flee&&dist(f,P)<5&&sees(P,f)).sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)||dist(a,P)-dist(b,P))[0];
  noise(.25,1500,.2);
  if(!f)return toast('Nobody in lasso range');
  if(f.boss&&f.hp>f.max*.6){f.alert=true;return toast('Too lively. Wound him first')}
  line2(f);const boss=!!P.job&&f.name===P.job.b.name,b=P.job&&P.job.b;
  if(boss){P.money+=b.pay;toast(`${b.name} taken alive: double payout`)}else toast('Hogtied and left for the law');
  hit(f,1e5);P.honor+=3;
  if(boss)setTimeout(()=>toast(`Alive! Bounty paid twice: $${b.pay*2}`),60);
}
function line2(e){for(let i=0;i<14;i++)parts.push({x:P.x+(e.x-P.x)*i/14,y:P.y+(e.y-P.y)*i/14,z:22,vx:0,vy:0,vz:0,t:.4,max:.4,r:2,c:'200,160,90'})}

/* ===== wildlife: pelts, legends ===== */
const LEGENDS=[
  {n:'White Grizzly of Pinecrest',x:100,y:100,kind:'bear',own:true,hp:700,tint:'#ece8dc',loot:'Grizzly coat'},
  {n:'Ghost Wolf of Blackwater',x:25,y:110,kind:'wolf',hp:420,tint:'#cfe0e4',loot:'Ghost-fang hat charm'},
  {n:'Ironhide Cougar',x:168,y:126,kind:'wolf',hp:520,tint:'#c8924a',loot:'Ironhide holster'}];
const _hitF=hit;hit=function(e,dmg){
  const animal=beasts.includes(e)||deer.includes(e),foe=foes.includes(e)&&!e.law,alive=e.hp>0,full=animal&&!e.shot;
  const shot=shots.find(s=>s.mine&&Math.hypot(e.x-s.x,e.y-s.y)<.6),w=shot?shot.w??P.weapon:-1;
  if(animal){e.shot=true;if(w===2||w<0)e.spoiled=true}
  const n=drops.length;
  _hitF(e,dmg);
  if(!alive||e.hp>0)return;
  if(animal){
    const clean=(w===4||w===1)&&(full||e.head);const stars=e.spoiled?1:clean?3:2;
    for(const d of drops.slice(n))if(d.k==='pelt')d.stars=stars;
    if(e.legend!=null){P.legend|=1<<e.legend;P.money+=60;toast(`${LEGENDS[e.legend].n} is down. See the Mountain Trapper`);beep(392,.9);save()}
  }else if(foe){
    if(Math.random()<.22){P.teeth++;toast('Took a gold tooth')}
    const r=Math.random();if(r<.12)P.watch++;else if(r<.18)P.ring++;else if(r<.21)P.notes++;
  }
};
function spawnLegends(){
  LEGENDS.forEach((l,i)=>{if(P.legend>>i&1||beasts.some(b=>b.legend===i)||Math.hypot(P.x-l.x,P.y-l.y)>24)return;
    for(let t=0;t<30;t++){const x=l.x+R(-5,5),y=l.y+R(-5,5);if(free(x,y,.6)&&Math.hypot(x-P.x,y-P.y)>9){beasts.push(person(x,y,{kind:l.kind,own:l.own,legend:i,hp:l.hp,bite:1,tint:l.tint}));toast('Huge tracks. Something legendary is near');return}}});
}
const _db=drawBeast;drawBeast=function(a){
  if(!a.tint)return _db(a);
  const p=iso(a.x,a.y);g.save();if(a.legend!=null){g.translate(p.x,p.y);g.scale(1.45,1.45);g.translate(-p.x,-p.y)}
  beast(a,a.kind,p,a.tint,a.face,{});g.restore();
  if(a.legend!=null){g.font='13px Rye,serif';g.textAlign='center';g.fillStyle='#ffe6a8';g.fillText(LEGENDS[a.legend].n,p.x,p.y-72)}
};

/* ===== update ===== */
let campHit=false,hcT=0;
const _upF=update;update=function(dt){
  if(paused)return _upF(dt);
  const st=P.st,fo=P.fo,hp=P.hp;
  /* enemy fire that finds the horse */
  if(!P.riding&&!P.nohorse)for(let i=shots.length-1;i>=0;i--){const s=shots[i];if(!s.mine&&Math.hypot(s.x-horse.x,s.y-horse.y)<.6){shots.splice(i,1);P.hhp-=s.dmg*(calmT>0?.5:1.2);if(P.hhp<=0)loseHorse()}}
  for(let i=drops.length-1;i>=0;i--){const d=drops[i];if(d.k==='pelt'&&d.stars&&dist(d,P)<1){P.meat++;if(d.stars===3){P.perfect++;drops.splice(i,1);toast('Perfect 3-star pelt');beep(1040,.3)}else if(d.stars===1){d.stars=0;toast('A ruined 1-star pelt')}else{P.good++;d.stars=0}}}
  _upF(dt);if(paused)return;
  const wdt=steady?dt*.18:dt,hours=wdt/25;
  P.day+=hours/24;
  if(P.gold_t>0){P.gold_t-=hours;P.hCore=P.sCore=P.dCore=100}else{P.hCore=Math.max(0,P.hCore-2.5*hours);P.sCore=Math.max(0,P.sCore-3*hours-(st>P.st?dt*.12:0));P.dCore=Math.max(0,P.dCore-2*hours-(steady?dt*1.5:0))}
  if(P.st>st)P.st=st+(P.st-st)*(.4+.6*P.sCore/100);
  if(P.fo>fo)P.fo=fo+(P.fo-fo)*(.4+.6*P.dCore/100);
  if(P.hp>0&&P.hp<P.maxHp&&P.hCore>50)P.hp=Math.min(P.maxHp,P.hp+(has(0)?1.6:.5)*wdt);
  if(coldHere()&&!warm()){if(!P.cold){P.cold=1;toast('Bitter cold. Put on a wool duster')}P.hCore=Math.max(0,P.hCore-1.5*wdt);if(P.hp>12)P.hp-=1.6*wdt}else P.cold=0;
  brushT-=dt;calmT-=dt;
  if(P.nohorse){horse.x=-60;horse.y=-60;horse.coming=false;P.riding=false}
  else{
    const lost=hp-P.hp;if(P.riding&&lost>5){P.hhp-=lost*(calmT>0?.25:.5);if(P.hhp<=0)loseHorse()}
    if(P.riding){P.bond=Math.min(400,P.bond+wdt*.12);if(bondLv()>=3&&P.st<st)P.st+=(st-P.st)*.4;
      if(bondLv()<4&&beasts.some(b=>b.kind==='bear'&&dist(b,P)<2)&&Math.random()<wdt*.5){P.riding=false;P.hp-=8;P.hurt=.3;toast('Your horse threw you!')}}
    P.hhp=Math.min(100,P.hhp+wdt*.15);
  }
  if(P.wanted===0)scent=0;
  if(witness){
    const w=witness.p,s=[...buildings].filter(b=>b.use==='sheriff').sort((a,b)=>dist(a.door,w)-dist(b.door,w))[0].door;
    witness.t-=wdt;w.t=1;w.dx=0;
    if(!folk.includes(w))witness=null;else{step(w,s.x,s.y,3.1,wdt);
      if(witness.t<=0||dist(w,s)<1.2){const n=witness.n;w.flee2=false;witness=null;_crime(n,'The witness reached the law!')}}
  }
  if(P.mask&&P.loose&&lawNear(3.5)){const n=P.loose;P.loose=0;P.mask=0;_crime(n,'A lawman knows that horse and coat!')}
  if((townT-=wdt)<=0)shotsInTown=0;
  if(P.wanted>=100&&!M){
    if((posseT-=wdt)<=0){posseT=40;if(foes.filter(f=>f.law).length<5){const a=R(0,7);for(let i=0;i<3;i++)lawMan(P.x+Math.cos(a+i*.15)*13,P.y+Math.sin(a+i*.15)*13,{kind:i?'pistol':'rifle'});if(beasts.filter(b=>b.hound).length<2){hound(P.x+Math.cos(a)*11,P.y+Math.sin(a)*11);hound(P.x+Math.cos(a+.3)*11,P.y+Math.sin(a+.3)*11)}toast('A posse with bloodhounds is on you')}}
    scent+=wdt;if(scent>100)moveCamp(true);
  }else posseT=Math.min(posseT,20);
  if(P.honor<=-20&&!M&&(hunterT-=wdt)<=0){hunterT=110;const a=R(0,7);for(let i=0;i<2;i++){const x=P.x+Math.cos(a+i*.2)*12,y=P.y+Math.sin(a+i*.2)*12;if(free(x,y,.4))foes.push(person(x,y,{hp:80,max:80,coat:'#3a2030',hat:'#000000',alert:true,kind:i?'rifle':'pistol'}))}toast('Bounty hunters have found you')}
  if((hcT-=wdt)<=0){hcT=1.5;spawnLegends();
    for(const f of folk)if(f.hp>0&&!f.hidden&&!f.alert&&dist(f,P)<3&&Math.random()<.18){if(P.honor>=30)floats.push({x:f.x,y:f.y,t:1.4,v:'tips hat'});else if(P.honor<=-20)floats.push({x:f.x,y:f.y,t:1.4,v:'trembles'})}}
  placeGang(dt);
  const c=camp();if(inCamp(c.x,c.y,9)){if(!campHit){campHit=true;toast(`Gang camp: ${c.n}`)}P.hhp=Math.min(100,P.hhp+wdt)}else campHit=false;
};
const _dieF=die;die=function(){witness=null;carry=false;scent=0;_dieF()};
