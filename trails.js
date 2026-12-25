'use strict';
/* Sundown Territory: saloon games, road encounters, strangers, traders, treasure, satchel. */
Object.assign(P,{photo:0,shot:0,vet:0,medal:0,clue:0,cellar:0,maps:0,dug:0,stars:0});
for(const k of['photo','shot','vet','medal','clue','cellar','maps','dug','stars']){KEYS.push(k);FRESH[k]=0}

/* ===== places ===== */
function open9(x,y,r=2){clearArea((x|0)-r,(y|0)-r,r*2+1,r*2+1);return{x,y}}
const TRAPPER=open9(99.5,89.5),FENCE=open9(31.5,97.5),PHOTOG=open9(78.5,45.5),TATE=open9(140.5,164.5),BOYD=open9(171.5,164.5);
const GHOST={x:74,y:128};
clearArea(66,120,18,16);for(const[x,y]of[[68,122],[76,123],[70,130]])raise(x,y,3,3,34,'#6a5a4a','#3a3028','','house');
const MAPS=[open9(72.5,126.5,1),open9(80.5,128.5,1),open9(73.5,134.5,1)];
const MARKS=[{k:'splitpine',n:'a split pine',...open9(122.5,66.5),dig:[124.5,67.5]},{k:'skull',n:'a skull rock',...open9(56.5,44.5),dig:[55.5,46.5]},{k:'trestle',n:'a collapsed trestle',...open9(29.5,62.5),dig:[31.5,62.5]}];
const CLUES=[open9(73.5,121.5,1),open9(29.5,99.5,1),open9(100.5,95.5,1)];
const CELLAR=open9(158.5,157.5),MEDALS=[open9(150.5,170.5,1),open9(164.5,152.5,1)];
chunks.clear();
const FIXED=[
  {n:'Mountain Trapper',p:TRAPPER,coat:'#6a5030',hat:'#c8b890'},{n:'Blackwater Fence',p:FENCE,coat:'#2a2430',hat:'#4a1a1a'},
  {n:'Travelling Photographer',p:PHOTOG,coat:'#3a3a4a',hat:'#1a1a1a'},{n:'Sergeant Tate',p:TATE,coat:'#8a8a86',hat:'#5a5a58'},{n:'Corporal Boyd',p:BOYD,coat:'#2c3c6a',hat:'#1c2440'}];
for(const f of FIXED)f.e=person(f.p.x,f.p.y,{coat:f.coat,hat:f.hat});

/* ===== traders ===== */
function trapper(){
  const craft=(i,label,fn)=>[P.crafted>>i&1?label+' (made)':P.legend>>i&1?`Craft ${label}`:`${label}: bring me the ${LEGENDS[i].n}`,()=>{P.crafted|=1<<i;fn();beep(880,.5);save();trapper()},!(P.legend>>i&1)||!!(P.crafted>>i&1)];
  menu(`<h2>Mountain Trapper</h2><p>"Clean hides fetch real money." You have ${P.perfect} perfect pelts and $${P.money}.</p>`,[
    [`Sell perfect pelts ($${P.perfect*35})`,()=>{P.money+=P.perfect*35;P.perfect=0;beep(880,.2);save();trapper()},!P.perfect],
    [P.ownC>>WOOL&1?'Wear your wool duster':'Wool duster for the cold ($35)',()=>{if(!(P.ownC>>WOOL&1)){P.money-=35;P.ownC|=1<<WOOL}P.coat=WOOL;save();trapper()},!(P.ownC>>WOOL&1)&&P.money<35],
    craft(0,'Grizzly coat',()=>{P.ownC|=1<<BEARCOAT;P.coat=BEARCOAT}),craft(1,'Ghost-fang hat charm',()=>{}),craft(2,'Ironhide holster',()=>{}),['Leave',close]]);
}
const _rel=reload;reload=function(){const b=P.reload;_rel();if(b<=0&&P.reload>0&&P.crafted&4)P.reload*=.7};
function fence(){
  const sell=(label,k,v)=>[`Sell ${P[k]} ${label} ($${P[k]*v})`,()=>{P.money+=P[k]*v;P[k]=0;beep(880,.2);save();fence()},!P[k]];
  menu(`<h2>Blackwater Fence</h2><p>"I never saw you, and you never owned these."</p>`,[sell('pocket watches','watch',25),sell('gold rings','ring',35),sell('rail bonds','notes',90),['Leave',close]]);
}
const _store=store;store=function(){
  _store();const c=$('card'),last=c.querySelector('button:last-of-type');
  const add=(l,fn,off)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;b.disabled=!!off;c.insertBefore(b,last)};
  const item=(l,v,fn,own)=>add(own?l+' (owned)':`${l} ($${v})`,pay(v,fn,store),own||P.money<v);
  item('Schofield revolver',70,()=>P.schofield=1,P.schofield);item('Rolling Block rifle',140,()=>{P.rolling=1},P.rolling);
  item('Gun oil',4,()=>P.oil++);item('Salted meat',5,()=>P.meat++);item('Coffee',3,()=>P.coffee++);item('Tobacco',3,()=>P.smoke++);item('Whiskey',5,()=>P.whisk++);
  if(P.debt===1)add('Collect the free gun you were promised',()=>{P.debt=2;const k=['schofield','rifle','scatter','rolling'].find(k=>!P[k]);if(k)P[k]=1;else P.money+=80;toast(k?'A new gun, paid for':'+$80 instead');save();store()});
  if(P.honor<=-20)add('Aim at the clerk and take the till',()=>{const v=30+(Math.random()*40|0);close();if(P.till===P.day.toFixed(0))return toast('The till is empty today');P.till=P.day.toFixed(0);P.money+=v;crime(35,`Register robbed, $${v}!`)});
};
const _sh=sheriff;sheriff=function(){
  _sh();if(P.wanted&&P.honor>=30){const v=Math.ceil(P.wanted*.6),b=document.createElement('button');b.textContent=`Settle it as a friend of the town ($${v})`;b.disabled=P.money<v;b.onclick=pay(v,()=>{P.wanted=0;foes=foes.filter(f=>!f.law)},null);$('card').insertBefore(b,$('card').querySelector('button'))}
  if(P.loose&&!P.wanted){const p=document.createElement('p');p.textContent='A poster shows a masked rider. Nobody has your name yet.';$('card').insertBefore(p,$('card').querySelector('button'))}
};
const _stab=stable;stable=function(){
  _stab();const c=$('card'),last=c.querySelector('button:last-of-type');
  const add=(l,fn,off)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;b.disabled=!!off;c.insertBefore(b,last)};
  add(`Horse Reviver ($25), you carry ${P.reviver}`,pay(25,()=>P.reviver++,stable),P.money<25);
  if(P.nohorse)add('Buy a new horse ($80)',pay(80,()=>newHorse('A fresh horse, all yours'),null),P.money<80);
};

/* ===== saloon games ===== */
let drunkAsk=0;
function winnings(v){
  P.money+=v;save();
  if(v>=40&&Math.random()<.45)drunkAsk=1;
}
function after(title,text,again){
  if(drunkAsk){drunkAsk=0;return say('A sore loser',`${text}<br><br>A drunk kicks his chair over. "Outside. High noon."`,[['Step outside',()=>{close();duel('Angry Drunk',.62,()=>{P.money+=20;P.honor+=1;toast('He thinks better of it. +$20');save()},()=>{P.hp=Math.max(15,P.hp-35);save()})}],['Buy him a drink ($10)',()=>{P.money=Math.max(0,P.money-10);close()}]])}
  say(title,text,[['Play again',again],['Leave the table',close]]);
}
const SUITS='♠♥♦♣',RANKS=[2,3,4,5,6,7,8,9,10,'J','Q','K','A'];
function rankHand(h){
  const r=h.map(c=>c%13).sort((a,b)=>a-b),n={};for(const v of r)n[v]=(n[v]||0)+1;
  const g2=Object.entries(n).map(([v,k])=>[k,+v]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  const flush=h.every(c=>(c/13|0)===(h[0]/13|0)),wheel=r.join()==='0,1,2,3,12',str=g2.length===5&&(r[4]-r[0]===4||wheel);
  const cat=str&&flush?8:g2[0][0]===4?7:g2[0][0]===3&&g2[1][0]===2?6:flush?5:str?4:g2[0][0]===3?3:g2[0][0]===2&&g2[1][0]===2?2:g2[0][0]===2?1:0;
  let s=cat;for(const[,v]of wheel?[[1,3],[1,2],[1,1],[1,0],[1,-1]]:g2)s=s*14+v+1;for(let i=g2.length;i<5;i++)s*=14;
  return{s,n:['High card','A pair','Two pair','Three of a kind','Straight','Flush','Full house','Four of a kind','Straight flush'][cat]};
}
const card=c=>RANKS[c%13]+SUITS[c/13|0];
function poker(){
  menu(`<h2>Five Card Draw</h2><p>One draw, best hand takes the pot. You have $${P.money}.</p>`,[...[10,25,50].map(b=>[`Ante $${b}`,()=>{
    P.money-=b;const deck=[...Array(52).keys()].sort(()=>Math.random()-.5),you=deck.splice(0,5),them=deck.splice(0,5),hold=new Set();
    const draw=()=>menu(`<h2>Your hand</h2><p>Tap cards to keep, then draw.</p>`,[...you.map((c,i)=>[`${hold.has(i)?'KEEP  ':''}${card(c)}`,()=>{hold.has(i)?hold.delete(i):hold.add(i);draw()}]),['Draw',()=>{
      for(let i=0;i<5;i++)if(!hold.has(i))you[i]=deck.pop();
      const n={};for(const c of them)n[c%13]=(n[c%13]||0)+1;for(let i=0;i<5;i++)if(n[them[i]%13]<2&&them[i]%13<11)them[i]=deck.pop();
      const a=rankHand(you),o=rankHand(them),win=a.s>o.s,tie=a.s===o.s;if(win)winnings(b*2);else if(tie)P.money+=b;save();
      after(win?'You take the pot':tie?'Split':'They take it',`You: ${you.map(card).join(' ')} (${a.n})<br>Them: ${them.map(card).join(' ')} (${o.n})`,poker);
    }]]);draw();
  },P.money<b]),['Back',saloon]]);
}
function liars(){
  menu(`<h2>Liar's Dice</h2><p>Five dice each. Bids count all ten dice. Ones are not wild. Stake $20.</p>`,[['Sit down',()=>{
    P.money-=20;const roll5=()=>Array.from({length:5},()=>1+(Math.random()*6|0)),you=roll5(),them=roll5();
    const count=f=>[...you,...them].filter(v=>v===f).length,best=d=>[1,2,3,4,5,6].sort((a,b)=>d.filter(v=>v===b).length-d.filter(v=>v===a).length||b-a)[0];
    let q=2,f=best(them),mine=false;
    const end=(win,why)=>{if(win)winnings(40);save();after(win?'You win the cup':'You lose',`${why}<br>Yours: ${you.join(' ')}<br>Theirs: ${them.join(' ')}`,liars)};
    const reply=(nq,nf)=>{q=nq;f=nf;
      const est=them.filter(v=>v===f).length+5/6;
      if(q>est+1+Math.random()*.8)return end(count(f)>=q,`He calls your bid of ${q} × ${f}. There are ${count(f)}.`);
      const tf=best(them);if(tf>f)f=tf;else{q++;f=tf}turn()};
    const turn=()=>menu(`<h2>Bid: at least ${q} × ${f}</h2><p>Your dice: <b>${you.join('  ')}</b></p>`,[
      ['Call him a liar',()=>end(count(f)<q,`There are ${count(f)} of ${f}.`)],
      ...[1,2,3,4,5,6].filter(v=>v>f).slice(0,2).map(v=>[`Raise to ${q} × ${v}`,()=>reply(q,v)]),
      [`Raise to ${q+1} × ${best(you)}`,()=>reply(q+1,best(you))]]);
    turn();
  },P.money<20],['Back',saloon]]);
}
function fillet(){
  menu(`<h2>Five-Finger Fillet</h2><p>Stab when the blade mark is inside the brackets. Five clean stabs wins. Stake $10.</p>`,[['Lay your hand down',()=>{
    P.money-=10;let n=0,t=0,iv;
    menu(`<h2>Stab 1 of 5</h2><p id="ff" style="text-align:center;font:700 22px monospace;white-space:pre"></p>`,[['STAB',()=>{}]]);
    const pos=()=>Math.round((Math.sin(t)+1)*8),b=$('card').querySelector('button');
    iv=setInterval(()=>{const el=$('ff');if(!el){clearInterval(iv);return}t+=.09+n*.025;el.textContent=Array.from({length:17},(_,i)=>i===pos()?'▼':i===5||i===11?'|':'·').join('')},40);
    b.onclick=()=>{const p=pos();noise(.1,900,.4);
      if(p<=5||p>=11){clearInterval(iv);P.hp=Math.max(5,P.hp-10);save();return after('Ouch','That one found a finger. The table howls.',fillet)}
      if(++n===5){clearInterval(iv);winnings(40);return after('Steady hand','Five clean stabs. The pot is $40.',fillet)}
      $('card').querySelector('h2').textContent=`Stab ${n+1} of 5`};
  },P.money<10],['Back',saloon]]);
}
const _salF=saloon;saloon=function(){
  _salF();const c=$('card'),first=c.querySelector('button');
  const tw=[...c.querySelectorAll('button')].find(b=>b.textContent==='Play Twenty-One');if(tw)tw.textContent='Play Blackjack';
  const add=(l,fn,off)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;b.disabled=!!off;c.insertBefore(b,first)};
  if(P.honor>=30)add('Rest at the friend’s price ($2)',pay(2,()=>{P.hp=P.maxHp;P.st=P.fo=100;time=7},null),P.money<2);
  const price=P.honor>=30?3:5;
  add(`Drink whiskey ($${price})`,pay(price,()=>{P.dCore=100;P.fo=100},saloon),P.money<price);
  add('Poker',poker);add('Liar’s Dice',liars);add('Five-Finger Fillet',fillet);
};

/* ===== road encounters ===== */
let enc=null,encT=30,lastEnc=[];
const gain=(money,honor=0,msg)=>()=>{P.money=Math.max(0,P.money+money);P.honor+=honor;close();toast(msg||(money>0?`+$${money}`:'Done'));save()};
const walk=['Walk on',close];
function gunmen(n,onWin,o={}){
  close();const id=Math.random(),c=enc?enc.p:P;
  for(let i=0,t=0;i<n&&t<60;t++){const x=c.x+R(-4,4),y=c.y+R(-4,4);if(free(x,y,.4)&&Math.hypot(x-P.x,y-P.y)>3){foes.push(person(x,y,Object.assign({hp:65,max:65,enc:id,coat:'#4a2a22',hat:'#181010',alert:true,cool:1.6,kind:['pistol','rifle','shotgun','pistol','bomber'][i%5]},o)));i++}}
  fights.push({id,onWin});
}
let fights=[];
const E=(k,n,who,t,ch)=>({k,n,who,t,ch});
const RELOAD=()=>{P.ammo+=12};
const ENCOUNTERS=[
  E(0,'Snakebite Victim','#8a6a4a','A man clutches a swelling leg. "Rattler. Please."',()=>[['Give him a tonic',()=>{P.tonic--;P.honor+=8;P.debt=P.debt||1;close();toast('"Visit any general store. A gun is waiting."');save()},!P.tonic],['Take his wallet',gain(18,-10)],walk]),
  E(1,'Stagecoach Ambush','#4a6a8a','Bandits have a coach pinned down.',()=>[['Rescue the passengers',()=>gunmen(3,()=>say('Passengers saved','They press money into your hand.',[['Take $45',gain(45,8)],['Refuse it',gain(0,14,'Word will travel')]]))],['Split the take with the bandits',gain(70,-15,'+$70, and a bad name')],walk]),
  E(2,'Chain-Gang Prisoner','#c8c8b0','A prisoner lifts his shackles. "One shot and I will tell you something."',()=>[['Shoot the shackles',()=>{if(!P.clip){close();return toast('Your gun is empty')}P.clip--;noise(.3,2600,.4);P.stash=1;P.way=WAYS.findIndex(w=>w.n==='Hidden bank stash');close();toast('A bank stash, buried by the old orchard');save()}],['Turn him in',gain(20,3)],walk]),
  E(3,'Faked Hanging','#3a3a3a','A man swings from a limb, then winks. Rifles cock behind the rocks.',()=>[['Draw!',()=>gunmen(4,()=>{P.money+=50;toast('Their purse: +$50')})],['Hand over $30 and leave',gain(-30,0,'They let you pass'),P.money<30]]),
  E(4,'Gang Crossfire','#6a4a2a','Two gangs are trading lead across the road.',()=>[['Ride straight in',()=>gunmen(5,()=>{P.money+=75;P.notes++;toast('Spoils: $75 and a rail bond')})],['Go around',close]]),
  E(5,'Lost Child','#d8a86a','"I followed a rabbit. Now I do not know the way."',()=>[['Walk them home',gain(12,8,'A grateful mother: +$12')],walk]),
  E(6,'Broken Wheel','#7a5a8a','A widow cannot lift her wagon axle.',()=>[['Lend your back',()=>{P.st=0;P.meat+=2;P.honor+=5;close();toast('She packs you meat')}],walk]),
  E(7,'Card Sharp','#2a5a3a','"Friendly cut of the deck? High card, ten dollars."',()=>[['Cut the deck',()=>{const w=Math.random()<.4;gain(w?15:-10,0,w?'+$15':'He had better cards')()},P.money<10],['Call him a cheat',()=>gunmen(1,()=>{P.money+=30;toast('+$30 from his sleeve')})],walk]),
  E(8,'Trapped Hunter','#5a6a3a','A hunter is caught in his own bear trap.',()=>[['Pry it open',()=>{P.perfect++;P.honor+=6;close();toast('He gives you a perfect pelt')}],walk]),
  E(9,'Runaway Horse','#a86a30','A rancher chases a loose mare past you.',()=>[['Head her off',()=>{bondUp(8);gain(20,3)()}],walk]),
  E(10,'Circuit Preacher','#181818','"A coin for the chapel roof, friend?"',()=>[['Give $10',gain(-10,7,'Bless you'),P.money<10],['Mock him',gain(0,-3,'He sighs')],walk]),
  E(11,'Dead Man’s Letter','#6a6a6a','A still rider holds a sealed letter and a full purse.',()=>[['Deliver the letter',gain(15,8,'The family insists on $15')],['Keep the purse',gain(35,-8)],walk]),
  E(12,'Water Seller','#4a8a9a','"Sweet creek water and coffee beans."',()=>[['Buy coffee ($2)',()=>{P.coffee++;gain(-2,0,'Coffee packed')()},P.money<2],walk]),
  E(13,'Burned-Out Farmer','#9a6a3a','"Three men took the seed money."',()=>[['Get it back',()=>gunmen(3,()=>say('Seed money','The sack is heavy.',[['Return it',gain(10,14,'He shares what he can')],['Keep it',gain(65,-14)]]))],walk]),
  E(14,'Sleeping Drunk','#8a4a4a','He snores across the road, a watch swinging from his vest.',()=>[['Drag him to shade',gain(0,4,'He will never know')],['Lift the watch',()=>{P.watch++;gain(0,-4,'A pocket watch')()}],walk]),
  E(15,'Peddler','#7a3a7a','"Gun oil! Tobacco! Cures for baldness!"',()=>[['Buy gun oil ($3)',()=>{P.oil++;gain(-3,0,'Oil packed')()},P.money<3],['Rob him',()=>{P.smoke+=2;P.money+=15;close();crime(30,'Highway robbery!')}],walk]),
  E(16,'Loose Bull','#aa5a3a','A drover yells as his prize bull thunders off.',()=>[['Turn it back',()=>{P.hp=Math.max(10,P.hp-12);gain(30,4,'Bruised, but +$30')()}],walk]),
  E(17,'Medicine Show','#c84a3a','"One bottle restores youth!"',()=>[['Try a bottle ($6)',()=>{const ok=Math.random()<.6;if(ok)P.tonic++;else P.hCore=Math.max(0,P.hCore-20);gain(-6,0,ok?'A decent tonic':'Your stomach disagrees')()},P.money<6],walk]),
  E(18,'Stranded Bride','#f0e8e0','"The wedding is in town and my driver fled."',()=>[['Lend her your coat and escort her',gain(25,9,'+$25 from the groom')],walk]),
  E(19,'Gravedigger','#4a4a3a','"Help me finish before the coyotes come."',()=>[['Take a shovel',()=>{P.ring++;P.honor+=5;close();toast('He pays you with a ring')}],walk]),
  E(20,'Rail Surveyor','#3a6a6a','"Bandits keep pulling up my stakes."',()=>[['Stand watch',()=>gunmen(3,()=>{P.money+=55;RELOAD();toast('+$55 and rounds')})],walk]),
  E(21,'Fisherman','#5a7aaa','"Caught nothing but weather. Trade you?"',()=>[['Share your whiskey',()=>{P.whisk--;P.meat+=3;P.honor+=3;close();toast('He hands you three fish')},!P.whisk],walk]),
  E(22,'Thirsty Prospector','#b09050','He rasps for a drink and pats a heavy pouch.',()=>[['Give him your canteen',()=>{P.gold+=2;P.honor+=5;close();toast('Two gold nuggets')}],['Take the pouch',gain(40,-12)],walk]),
  E(23,'Wounded Deputy','#2f4866','"Took one in the leg. Those outlaws are still close."',()=>[['Cover him',()=>gunmen(3,()=>{P.wanted=Math.max(0,P.wanted-60);P.money+=30;toast('He owes you: bounty eased, +$30')})],['Finish the job he started',gain(0,-15,'You leave him there')],walk])];
function newEncounter(){
  const pool=ENCOUNTERS.filter(e=>!lastEnc.includes(e.k));const e=pool[Math.random()*pool.length|0];
  for(let i=0;i<60;i++){const a=R(0,7),x=P.x+Math.cos(a)*R(9,13),y=P.y+Math.sin(a)*R(9,13);
    if(free(x,y,.7)&&![TOWN,...TOWNS,{x:92,y:36}].some(t=>Math.hypot(x-t.x,y-t.y)<18)){
      enc={e,p:person(x,y,{coat:e.who,hat:'#3a2a1a'})};lastEnc.push(e.k);if(lastEnc.length>12)lastEnc.shift();toast('Something on the road: '+e.n);return true}}
  return false;
}
function meet(){const{e}=enc;menu(`<h2>${e.n}</h2><p>${e.t}</p>`,e.ch().map(([l,f,off])=>[l,()=>{f();if(f!==close)enc=null},off]))}

/* ===== strangers ===== */
const SUBJECTS=[['a wolf','wolf'],['an outlaw','man'],['a bear','bear']];
let subject=null;
function photographer(){
  if(P.photo>=3)return say('Travelling Photographer','"Three plates. They will hang in museums, and I still have both eyebrows."');
  const[n,k]=SUBJECTS[P.photo],inFrame=subject&&subject.hp>0&&dist(subject,PHOTOG)<6.5;
  if(inFrame)return say('Hold still!','The flash powder goes up in a white roar.',[[`Collect $${60+P.photo*25}`,()=>{P.money+=60+P.photo*25;P.photo++;subject=null;close();save();toast('Plate captured')}]]);
  say('Travelling Photographer',`"I need ${n} in frame. Lead it within a few paces of my camera, then talk to me."`,[[subject&&subject.hp>0?'It is still out there':'Go and lure one',()=>{
    let x,y,i=0;do{x=PHOTOG.x+R(-12,12);y=PHOTOG.y+R(-12,12)}while(i++<80&&(!free(x,y,.6)||Math.hypot(x-P.x,y-P.y)<8));
    if(k==='man'){subject=person(x,y,{hp:120,max:120,coat:'#3a1a1a',hat:'#000000',alert:true,cool:2});foes.push(subject)}
    else{subject=person(x,y,{kind:k,own:k==='bear',hp:k==='bear'?220:60,bite:1,alert:true});beasts.push(subject)}
    close();toast('Lure it to the camera, do not kill it')},subject&&subject.hp>0],['Leave',close]]);
}
function veteran(side){
  const me=side?'Corporal Boyd':'Sergeant Tate',v=P.vet,turn=v<8?(v/2|0)%2:-1;
  if(v>=9)return say(me,'The two of them sit on one crate with one bottle. "Go on. You have done enough."');
  if(v===8){const need=side?2:1;
    if(!(P.medal&need))return say(me,'"My medal is lost in the canyon."');
    if(!(P.medal&need<<2)){P.medal|=need<<2;save();if((P.medal&12)===12){P.vet=9;P.money+=160;P.honor+=15;save();return say('A shared bottle','Both medals are pinned back on. Neither says sorry. Boyd pours two cups, and Tate takes the smaller one. (+$160)')}return say(me,'He turns the medal over for a long while. "Take the other one to the old fool."')}
    return say(me,'"Has the other fool had his yet?"')}
  if(side!==turn)return say(me,'"Do not come around here smelling of the other side."');
  if(v%2===0)return say(me,`"That old goat across the canyon. Bring me his flag."`,[['I will fetch it',()=>{P.vet++;close();save()}],['Not today',close]]);
  if(!P.shot)return say(me,'"I do not see a flag."');
  say(me,'"Ha! Look at it. Here is your pay."',[['Take $30',()=>{P.shot=0;P.vet++;P.money+=30;close();save();if(P.vet===8)say('Two old soldiers','Each mutters that he would trade every flag for the medal he lost in the canyon. Search between their camps.')}]]);
}
function cellar(){
  say('A hatch under Red Mesa','Cold air. A wall of hats and boots, each tagged with a date. Someone behind you says, "You were not on my list."',[['Turn and draw',()=>{close();const x=CELLAR.x+4,y=CELLAR.y;foes.push(person(free(x,y,.4)?x:CELLAR.x,y,{quiet:true,boss:true,name:'The Quiet Man',hp:340,max:340,coat:'#0e0c10',hat:'#000000',alert:true,cool:1.5,kind:'shotgun'}))}]]);
}

/* ===== satchel, waypoints, maps ===== */
const WAYS=[
  {n:'Gang camp',at:()=>camp()},{n:'Mountain Trapper',at:()=>TRAPPER},{n:'Blackwater Fence',at:()=>FENCE},{n:'Travelling Photographer',at:()=>PHOTOG},
  {n:'Sergeant Tate',at:()=>TATE},{n:'Corporal Boyd',at:()=>BOYD},{n:'Ghost town',at:()=>GHOST},{n:'Red Mesa',at:()=>CELLAR,need:()=>P.clue===7},
  {n:'Hidden bank stash',at:()=>({x:150.5,y:108.5}),need:()=>P.stash===1},
  ...LEGENDS.map((l,i)=>({n:l.n,at:()=>l,need:()=>!(P.legend>>i&1)}))];
function ways(){menu('<h2>Find a place</h2><p>The yellow arrow will point the way.</p>',[...WAYS.map((w,i)=>!w.need||w.need()?[w.n,()=>{P.way=i;close()}]:null).filter(Boolean),['Clear marker',()=>{P.way=-1;close()}],['Back',satchel]])}
function sketch(i){
  menu(`<h2>Torn parchment ${i+1}</h2><canvas id="tm" width="360" height="220" style="width:100%;background:#d8c490;border:2px solid var(--ink)"></canvas><p>No compass, no names. Find ${MARKS[i].n}.</p>`,[['Put it away',close]]);
  const c=$('tm').getContext('2d');c.strokeStyle='#4a2a14';c.fillStyle='#4a2a14';c.lineWidth=3;c.lineJoin='round';
  const ln=(...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let k=2;k<p.length;k+=2)c.lineTo(p[k],p[k+1]);c.stroke()};
  if(i===0){ln(120,180,120,100,90,40);ln(120,100,155,40);for(const[x,y]of[[90,40],[155,40]]){ln(x-28,y+35,x,y-20,x+28,y+35);ln(x-22,y+55,x,y+10,x+22,y+55)}}
  else if(i===1){c.beginPath();c.arc(120,95,55,0,7);c.stroke();for(const x of[98,142]){c.beginPath();c.arc(x,88,13,0,7);c.fill()}ln(120,105,112,122,128,122,120,105);ln(90,150,95,180,145,180,150,150)}
  else{for(let x=50;x<=130;x+=40)ln(x,180,x+20,90,x+40,180);ln(40,92,170,88);ln(190,120,215,160,200,185);ln(230,150,260,185)}
  const d=[[1,.5],[-.5,1],[1,0]][i],sx=(d[0]-d[1])*70,sy=(d[0]+d[1])*35;c.strokeStyle='#9c2f1f';c.lineWidth=6;const X=clamp(230+sx*.4,40,320),Y=clamp(130+sy,40,200);ln(X-12,Y-12,X+12,Y+12);ln(X+12,Y-12,X-12,Y+12);
}
function satchel(){
  const bar=v=>`${Math.round(v)}%`;
  menu(`<h2>Satchel</h2><p><b>Cores</b> Health ${bar(P.hCore)} · Stamina ${bar(P.sCore)} · Dead Eye ${bar(P.dCore)}${P.gold_t>0?' · <b>GOLD</b>':''}</p><p>Gun fouling ${Math.round(P.foul)}% · Horse bond ${bondLv()} · Perfect pelts ${P.perfect} · Teeth ${P.teeth} · Watches ${P.watch}, rings ${P.ring}, bonds ${P.notes}</p>`,[
    ['Find a place',ways],
    [`Eat meat (${P.meat})`,()=>{meat();satchel()},!P.meat],[`Drink coffee (${P.coffee})`,()=>{coffee();satchel()},!P.coffee],[`Smoke (${P.smoke})`,()=>{tobacco();satchel()},!P.smoke],[`Whiskey (${P.whisk})`,()=>{whiskey();satchel()},!P.whisk],
    [`Oil your gun (${P.oil} tins)`,()=>{P.oil--;P.foul=0;save();satchel()},!P.oil||!P.foul],
    [P.mask?'Lower your bandana':'Raise your bandana',()=>{close();bandana()}],
    ...(P.ownC>>WOOL&1?[[P.coat===WOOL?'Wearing the wool duster':'Put on the wool duster',()=>{P.coat=WOOL;save();satchel()},P.coat===WOOL]]:[]),
    ['Throw lasso',()=>{close();lasso()}],['Fan the hammer',()=>{close();fan()},P.weapon!==0],['Rear / skid turn',()=>{close();rear()},!P.riding||bondLv()<2],
    ...MARKS.map((m,i)=>P.maps>>i&1&&!(P.dug>>i&1)?[`Read torn map ${i+1}`,()=>sketch(i)]:null).filter(Boolean),
    ['Close',close]]);
}
function bandana(){P.mask=P.mask?0:1;toast(P.mask?'Bandana up':'Bandana down');save()}
addEventListener('keydown',e=>{if(paused||e.repeat)return;
  if(e.code==='KeyI')satchel();if(e.code==='KeyV')bandana();if(e.code==='KeyX')fan();if(e.code==='KeyZ')lasso();if(e.code==='KeyC')rear()});
const _objF=objective;objective=function(){
  const w=WAYS[P.way];if(w&&!M){const at=w.at();return{at,s:w.n}}
  return _objF();
};

/* ===== interactions ===== */
const _intF=interaction;interaction=function(){
  if(aboard||P.riding)return _intF();
  const near=(p,r=1.6)=>Math.hypot(P.x-p.x,P.y-p.y)<r;
  if(witness&&near(witness.p,2.2))return{text:'Threaten the witness',fn:()=>{if(Math.random()<(P.clip?.8:.35)){P.honor-=3;silence('"I saw nothing. Nothing!"')}else toast('They will not be cowed')}};
  if(carry){if(near(at('hitch'),2.2))return{text:'Stack the hay',fn:()=>{carry=false;chore(1,'Hay hauled')}};return{text:'Drop the hay',fn:()=>{carry=false}}}
  if(enc&&near(enc.p,2.2))return{text:'Approach: '+enc.e.n,fn:meet};
  if(near(at('box'),1.4))return{text:'Open the camp lockbox',fn:ledger};
  if(near(at('fire')))return{text:'Sit at the campfire',fn:campfire};
  if(near(at('wood'),1.5))return{text:'Chop firewood',fn:()=>{noise(.15,1400,.5);P.st=Math.max(0,P.st-10);if(++chopN>=4){chopN=0;chore(0,'Firewood stacked')}else toast(`Chop ${chopN}/4`)}};
  if(near(at('hay'),1.5))return{text:'Lift a hay bale',fn:()=>{carry=true;toast('Carry it to the hitch post')}};
  if(near(at('hitch'),1.6)){if(has(2))return{text:'Hitch post',fn:()=>say('Hitch Post','The horses snort at you.',[['Feed the horses',()=>{close();chore(2,'Horses fed');bondUp(5)}],['Fast travel',fastTravel],['Leave',close]])};return{text:'Feed the horses',fn:()=>{chore(2,'Horses fed');bondUp(5)}}}
  if(has(1)&&near(at('cart'),1.6))return{text:'Restock from the Munitions Cart',fn:()=>{const d=String(newDay());P.ammo=Math.max(P.ammo,60);if(P.cartDay!==d){P.cartDay=d;P.dyn+=3}toast('Rounds refilled');save()}};
  if(has(3)&&near(at('stew'),1.3))return{text:'Eat Hector’s stew',fn:()=>{if(P.stewDay===newDay())return toast('Pot is empty until tomorrow');P.stewDay=newDay();P.gold_t=8;P.hp=P.maxHp;toast('Gold Core: nothing drains for a while');beep(990,.5)}};
  const m=GANG.find(m=>!m.p.hidden&&near(m.p,1.3));if(m)return{text:'Talk to '+m.n,fn:()=>say(m.n,(m.busy?`<i>${m.n} is ${m.do}.</i><br>`:'')+m.line)};
  if(near(TRAPPER))return{text:'Trade with the Trapper',fn:trapper};
  if(near(FENCE))return{text:'See the Fence',fn:fence};
  if(near(PHOTOG,2))return{text:'Talk to the Photographer',fn:photographer};
  for(const[s,p,o]of[[0,TATE,BOYD],[1,BOYD,TATE]]){
    const fp={x:p.x+(s?-2:2),y:p.y};
    if(P.vet<8&&P.vet%2===1&&!P.shot&&(P.vet/2|0)%2!==s&&near(fp,1.5))return{text:'Steal the flag',fn:()=>{P.shot=1;P.way=4+(P.vet/2|0)%2;toast('"Thief!" Take it across the canyon');save()}};
    if(near(p))return{text:'Talk to '+(s?'Corporal Boyd':'Sergeant Tate'),fn:()=>veteran(s)};
  }
  if(P.vet===8)for(const[i,p]of MEDALS.entries())if(!(P.medal>>i&1)&&near(p,1.3))return{text:'Pick up the war medal',fn:()=>{P.medal|=1<<i;toast('A tarnished medal');save()}};
  for(const[i,p]of MAPS.entries())if(!(P.maps>>i&1)&&near(p,1.3))return{text:'Take the torn parchment',fn:()=>{P.maps|=1<<i;save();sketch(i)}};
  for(const[i,m]of MARKS.entries())if(P.maps>>i&1&&!(P.dug>>i&1)&&near({x:m.dig[0],y:m.dig[1]},1.3))return{text:'Dig here',fn:()=>{P.dug|=1<<i;const v=90+i*40;P.money+=v;P.notes++;P.way=-1;noise(.4,500,.4);say('Buried strongbox',`$${v} and a rail bond.`);save()}};
  if(P.stash===1&&near({x:150.5,y:108.5},1.8))return{text:'Dig up the bank stash',fn:()=>{P.stash=2;P.money+=180;P.way=-1;toast('The bank stash: +$180');save()}};
  for(const[i,p]of CLUES.entries())if(!(P.clue>>i&1)&&near(p,1.3))return{text:'Study the pinned map',fn:()=>{P.clue|=1<<i;save();say('A clue map',['A careful hand has circled travelers’ camps and crossed them out.','Dates, and beside each a single word: "quiet". An arrow points south-east.','A red flat-topped hill, drawn three times. Below it, a small square door.'][i]+(P.clue===7?'<br><br>All three point beneath <b>Red Mesa</b>.':''))}};
  if(P.clue===7&&!P.cellar&&near(CELLAR,1.8)&&!foes.some(f=>f.quiet))return{text:'Open the cellar',fn:cellar};
  if(!P.nohorse&&dist(P,horse)<1.5)return{text:'Tend or mount your horse',fn:tend};
  if(P.nohorse){
    const h=HERDS.find(h=>h.kind==='horse'&&dist(h,P)<2);
    if(h)return{text:`Calm the mustang (${tame}/3)`,fn:()=>{if(++tame>=3){tame=0;HERDS.splice(HERDS.indexOf(h),1);newHorse('Tamed. She will carry you')}else toast('Easy now...')}};
    const b=buildings.find(b=>b.use==='saloon'&&Math.hypot(P.x-b.door.x-3,P.y-b.door.y)<2);
    if(b)return{text:'Steal the hitched horse',fn:()=>{newHorse('You took a horse');crime(45,'Horse theft!')}};
  }
  const a=_intF();
  return a&&a.text==='Mount horse'&&P.nohorse?null:a;
};

/* ===== update ===== */
const _upT=update;update=function(dt){
  _upT(dt);if(paused)return;
  for(const f of[...fights]){const l=foes.filter(x=>x.enc===f.id);if(l.length&&l.every(x=>dist(x,P)>45)){foes=foes.filter(x=>x.enc!==f.id);fights.splice(fights.indexOf(f),1)}}
  for(const f of[...fights])if(!foes.some(x=>x.enc===f.id)){fights.splice(fights.indexOf(f),1);setTimeout(f.onWin,600)}
  if(subject&&(subject.hp<=0||(!beasts.includes(subject)&&!foes.includes(subject))))subject=null;
  if(!P.cellar&&P.clue===7&&P.quiet&&!foes.some(f=>f.quiet)){P.quiet=0;P.cellar=1;P.money+=250;P.honor+=15;toast('The Quiet Man is finished. +$250');save()}
  if(foes.some(f=>f.quiet&&f.hp<f.max))P.quiet=1;
  if(enc&&dist(enc.p,P)>30)enc=null;
  if(!enc&&!M&&!aboard&&!P.job&&!fights.length&&(encT-=dt)<=0){encT=newEncounter()?55:5}
  const w=WAYS[P.way];if(w&&dist(P,w.at())<2.5&&!M)P.way=-1;
};
const _dieT=die;die=function(){fights=[];enc=null;subject=null;P.quiet=0;foes=foes.filter(f=>!f.enc&&!f.quiet);_dieT()};
const _ttl=title;title=function(){_ttl();for(const b of $('card').querySelectorAll('button'))if(/Start/.test(b.textContent)){const f=b.onclick;b.onclick=()=>{enc=null;fights=[];subject=null;f()}}};

/* ===== drawing ===== */
function label(e,t,c='#fff4d0'){const p=iso(e.x,e.y);g.textAlign='center';g.font="700 11px 'Zilla Slab',serif";g.fillStyle='#000';g.fillText(t,p.x+1,p.y-57);g.fillStyle=c;g.fillText(t,p.x,p.y-58)}
function man(e){const p=iso(e.x,e.y);drawMan(e,p.x,p.y,e.coat,e.hat)}
function glow(p){const q=iso(p.x,p.y),b=Math.sin(now*3+p.x)*3;ell(q.x,q.y,8,4,'#0004');shape([q.x-8,q.y-16+b,q.x+8,q.y-18+b,q.x+7,q.y-4+b,q.x-7,q.y-3+b],'#e8d49a');line(q.x-4,q.y-12+b,q.x+4,q.y-9+b,'#6a3a1a',1.5)}
function prop(k,p){
  const q=iso(p.x,p.y),x=q.x,y=q.y;shadow(x,y,16,6);
  if(k==='box'){shape([x-14,y-14,x+12,y-18,x+14,y-2,x-12,y+3],'#7a4c28');line(x-13,y-9,x+13,y-13,'#d8a83a',2);blob(x+1,y-9,2.5,3,'#d8a83a')}
  else if(k==='fire'){for(let i=0;i<7;i++)blob(x+Math.cos(i*.9)*12,y+Math.sin(i*.9)*6,3.5,2.5,'#6a625a');const f=Math.sin(now*11)*3;shape([x-8,y,x-2,y-18-f,x+1,y-9,x+5,y-22+f,x+9,y],'#e8692a');shape([x-4,y,x+1,y-12-f,x+5,y],'#ffd25a')}
  else if(k==='wood'){for(let r=0;r<2;r++)for(let i=0;i<4-r;i++){blob(x-13+i*9+r*4,y-4-r*8,4.5,4.5,'#8a5c34');ell(x-13+i*9+r*4,y-4-r*8,2,2,'#d0a870')}limb(x+19,y+2,x+26,y-18,'#6a4428',2);shape([x+22,y-20,x+33,y-22,x+30,y-12],'#9aa0a8')}
  else if(k==='hay'){shape([x-18,y-16,x+10,y-22,x+18,y-6,x-8,y+4],'#d8b450');for(const d of[-6,6])line(x+d-4,y-19,x+d+4,y,'#7a5a20',2)}
  else if(k==='hitch'){for(const d of[-20,20])limb(x+d,y,x+d,y-22,'#5a3a22',5);limb(x-24,y-20,x+24,y-20,'#8a6440',4)}
  else if(k==='table'){limb(x-14,y-10,x-14,y,'#4a2e18',3);limb(x+14,y-10,x+14,y,'#4a2e18',3);shape([x-20,y-14,x+20,y-16,x+18,y-8,x-18,y-7],'#8a5a30');line(x-14,y-14,x+12,y-17,'#22222a',3)}
  else if(k==='tent'){shape([x-30,y,x,y-40,x+6,y+10],'#d8c49a');shape([x,y-40,x+6,y+10,x+32,y-4],'#a8906a');shape([x-16,y+3,x-7,y-22,x,y+6],'#3a2a1c')}
  else if(k==='med'||k==='cart'){for(const d of[-16,16]){blob(x+d,y-6,8,8,'#2a2018');ell(x+d,y-6,3,3,'#c89040')}shape([x-24,y-10,x+24,y-10,x+24,y-26,x-24,y-26],k==='med'?'#8a5a36':'#5a5a3a');
    if(k==='med'){shape([x-22,y-26,x-18,y-46,x+18,y-46,x+22,y-26],'#f0e8d4');line(x,y-42,x,y-30,'#b02818',5);line(x-6,y-36,x+6,y-36,'#b02818',5)}else for(let i=0;i<3;i++){shape([x-20+i*14,y-26,x-8+i*14,y-26,x-8+i*14,y-38,x-20+i*14,y-38],'#8a3a28');ell(x-14+i*14,y-32,2,2,'#ffd23a')}}
  else if(k==='stew'){limb(x-12,y,x,y-30,'#3a2a20',2);limb(x+12,y,x,y-30,'#3a2a20',2);blob(x,y-11,9,8,'#2a2a30');ell(x,y-16,7,2.5,'#a86a30')}
  else if(k==='camera'){for(const d of[-9,0,9])limb(x+d,y+(d?0:3),x,y-28,'#6a4428',2);shape([x-9,y-42,x+9,y-42,x+9,y-27,x-9,y-27],'#2a2028');blob(x+8,y-34,4,4,'#8aa8c0')}
  else if(k==='splitpine'){limb(x,y,x,y-30,'#4b3020',10);for(const d of[-1,1]){limb(x,y-28,x+d*20,y-70,'#4b3020',6);for(let i=0;i<3;i++)shape([x+d*20-16+i*4,y-52-i*16,x+d*20,y-78-i*16,x+d*20+16-i*4,y-52-i*16],['#2f4a32','#38573a','#436443'][i])}}
  else if(k==='skull'){blob(x,y-30,34,28,'#d8ccb0');for(const d of[-13,13])blob(x+d,y-33,8,9,'#2a1c14');shape([x,y-24,x-5,y-14,x+5,y-14],'#2a1c14');for(let i=-18;i<=18;i+=9)line(x+i,y-7,x+i,y+1,'#6a5a48',2)}
  else if(k==='trestle'){for(const d of[-32,-8,16]){limb(x+d,y,x+d+8,y-40,'#5a3a22',5);limb(x+d+18,y,x+d+8,y-40,'#5a3a22',5)}limb(x-30,y-42,x+10,y-40,'#4a2e18',5);limb(x+14,y-36,x+40,y-4,'#4a2e18',5)}
  else if(k==='flag'){limb(x,y,x,y-60,'#5a4030',3);if(!(P.shot&&p.stolen)){const w=Math.sin(now*4+x)*3;shape([x,y-60,x+24,y-56+w,x+24,y-42+w,x,y-46],p.c)}}
  else if(k==='hatch'){shape([x-22,y-2,x,y-13,x+22,y-2,x,y+10],'#4a2e18');line(x-11,y-8,x+11,y+4,'#2a1a0c',2);ell(x+6,y-2,3,2,'#999')}
}
ITEMS.push((items,depth,vis)=>{
  const add=(p,f,off=0)=>{if(vis(p))items.push({k:depth(p)+off,f})};
  const c=camp();
  for(const k of['box','fire','wood','hay','hitch','table'])add(at(k),()=>prop(k,at(k)));
  for(const[dx,dy]of[[-2,-4],[2.5,-4],[-5,2]]){const p={x:c.x+dx+.5,y:c.y+dy+.5};add(p,()=>prop('tent',p))}
  UPG.forEach(([,,k],i)=>{if(has(i)&&k!=='hitch')add(at(k),()=>prop(k,at(k)))});
  for(const m of GANG)if(!m.p.hidden)add(m.p,()=>{man(m.p);if(dist(P,m.p)<5)label(m.p,m.n)});
  for(const f of FIXED)add(f.e,()=>{f.e.face=Math.atan2(P.y-f.e.y,P.x-f.e.x);man(f.e);if(dist(P,f.e)<7)label(f.e,f.n)});
  add({x:PHOTOG.x+1.2,y:PHOTOG.y},()=>prop('camera',{x:PHOTOG.x+1.2,y:PHOTOG.y}));
  if(enc)add(enc.p,()=>{const p=iso(enc.p.x,enc.p.y);man(enc.p);g.font='24px Rye,serif';g.textAlign='center';g.fillStyle='#ff9a3a';g.fillText('!',p.x,p.y-62+Math.sin(now*4)*3)});
  if(carry)add(P,()=>{const p=iso(P.x,P.y);shape([p.x-14,p.y-62,p.x+12,p.y-66,p.x+14,p.y-50,p.x-12,p.y-46],'#d8b450')},.05);
  for(const[p,col,s]of[[TATE,'#8a8a86',0],[BOYD,'#2c3c8a',1]]){const fp={x:p.x+(s?-2:2),y:p.y,c:col,stolen:P.vet<8&&(P.vet/2|0)%2!==s};add(fp,()=>prop('flag',fp))}
  for(const m of MARKS)add(m,()=>prop(m.k,m));
  MAPS.forEach((p,i)=>{if(!(P.maps>>i&1))add(p,()=>glow(p))});
  CLUES.forEach((p,i)=>{if(!(P.clue>>i&1))add(p,()=>glow(p))});
  if(P.vet===8)MEDALS.forEach((p,i)=>{if(!(P.medal>>i&1))add(p,()=>glow(p))});
  if(P.clue===7)add(CELLAR,()=>prop('hatch',CELLAR),-.5);
});
const _rdT=render;render=function(){
  _rdT();
  const scr=(e,z)=>{const p=iso(e.x,e.y);return[(p.x-cam.x)*Z+W/2,(p.y-z-cam.y)*Z+H/2]};
  g.save();
  if(steady)for(const e of targets())if(e.hp>0&&dist(e,P)<14&&!folk.includes(e)){const animal=!foes.includes(e);for(const[z,r]of animal?[[24,5]]:[[39,6],[25,4]]){const[x,y]=scr(e,z);g.beginPath();g.arc(x,y,r*Z*(1+Math.sin(performance.now()/120)*.15),0,7);g.fillStyle='#ff1830aa';g.fill()}}
  if(P.mask&&!aboard){const[x,y]=scr(P,P.riding?54:36);g.fillStyle='#9c2f1f';g.beginPath();g.moveTo(x-6*Z,y-2*Z);g.lineTo(x+6*Z,y-2*Z);g.lineTo(x,y+6*Z);g.fill()}
  if(witness){const[x,y]=scr(witness.p,64);g.font="700 15px 'Zilla Slab',serif";g.textAlign='center';g.fillStyle='#000';g.fillText(`WITNESS ${Math.ceil(witness.t)}s`,x+1,y+1);g.fillStyle='#ff5a3a';g.fillText(`WITNESS ${Math.ceil(witness.t)}s`,x,y)}
  g.restore();
};
/* a clicked head during Dead Eye counts as a clean head shot */
cv.addEventListener('pointerdown',e=>{if(paused||!steady||!marks.length)return;const m=marks[marks.length-1],p=iso(m.x,m.y);if((e.clientY-H/2)/Z+cam.y<p.y-30)m.head=true});
const coreEl=document.createElement('div');$('stats').appendChild(coreEl);
const _hudT=hud;hud=function(){
  _hudT();coreEl.textContent=`Cores ♥${Math.round(P.hCore)} ⚡${Math.round(P.sCore)} ◎${Math.round(P.dCore)}${P.gold_t>0?' ★':''}`;
};
const _bmT=bigMap;bigMap=function(){
  _bmT();const c=$('bm').getContext('2d'),S=864/N;c.textAlign='center';c.font='700 15px serif';
  const mk=(p,t,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(p.x*S,p.y*S-7);c.lineTo(p.x*S+7,p.y*S+5);c.lineTo(p.x*S-7,p.y*S+5);c.fill();c.fillStyle='#1c0d06';c.fillText(t,p.x*S,p.y*S+19)};
  mk(camp(),'Camp','#e8692a');mk(TRAPPER,'Trapper','#fff');mk(FENCE,'Fence','#7a2a8a');mk(PHOTOG,'Photos','#2a6a9a');mk(TATE,'Tate','#888');mk(BOYD,'Boyd','#2c3c8a');
};
const _pT=pause;pause=function(){_pT();const c=$('card'),b=document.createElement('button');b.textContent='Satchel and places';b.onclick=satchel;c.insertBefore(b,c.querySelectorAll('button')[1])};
help=help.replace('</dl>','<dt>I</dt><dd>Satchel: cores, supplies, find places</dd><dt>V / Z</dt><dd>Bandana / lasso</dd><dt>X / C mounted</dt><dd>Fan the hammer / rear</dd><dt>4 5</dt><dd>Schofield / Rolling Block</dd></dl>');
{const b=document.createElement('button');b.id='bBag';b.textContent='Bag';b.style.right='100px';b.style.bottom='calc(236px + env(safe-area-inset-bottom))';$('touch').appendChild(b);tap('bBag',satchel)}


