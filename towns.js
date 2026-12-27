'use strict';
/* Sundown Territory: three more towns, their people, side quests, farms and wildlife. */

/* ----- buildings ----- */
const PAINT=[['#8d5a3a','#5a2f22'],['#b9a074','#6b4a2c'],['#6f7f6a','#3a463a'],['#7a6a8a','#40364a'],['#a86a48','#7a3424'],['#c8c0a8','#4a4a52'],['#5a7088','#2c3a4c']];
function house(x,y,n){const[w,r]=PAINT[(x*7+y*3+(n||0))%PAINT.length];return raise(x,y,3,3,40+(x+y)%3*7,w,r,'','house')}
for(const[x,y]of[[29,23],[41,23],[55,30],[55,40],[28,54],[42,54],[80,29],[101,40],[80,40],[86,21],[97,22]])house(x,y);
const TOWNS=[
  {n:'Prairie Rose',x:150,y:36},{n:'Dustwater',x:150,y:140},{n:'Greenfield',x:40,y:140}
];
for(const t of TOWNS){
  const{x,y}=t;clearArea(x-15,y-12,30,24);
  t.saloon=raise(x-9,y-7,5,4,68,t.n==='Dustwater'?'#a04a30':'#6a4a7a','#33202a','SALOON','saloon');
  t.store=raise(x+4,y-7,4,4,60,'#5f7468','#38463e','GENERAL','store');
  raise(x-9,y+4,4,4,62,'#b79a6a','#6b4a2c','SHERIFF','sheriff');
  raise(x+4,y+4,3,3,94,'#d8d0bc','#3d3a36','CHAPEL');
  house(x-14,y-8,1);house(x+11,y-8,2);house(x-14,y+5,3);house(x+10,y+5,4);house(x-4,y-11,5);house(x+3,y-11,6);house(x-6,y+9,7);
}
TOWNS[2].stable=raise(20,132,5,4,54,'#8a3a2c','#4a2a20','STABLE','stable');
raise(52,146,6,4,66,'#a03c28','#5a2418','BARN','house');
raise(127,45,4,3,48,'#8a3c2c','#33424a','DEPOT','depot');
STATIONS.push({n:'Prairie Rose',x:129});
COACH.push({n:'Prairie Rose',x:147,y:37.8},{n:'Dustwater',x:147,y:141.8},{n:'Greenfield',x:43,y:141.8});
for(const c of COACH.slice(-3))site('coach',c.x,c.y,false);
for(const t of TOWNS)PLACES.push([t.n,t.x,t.y,14]);
PLACES.push(['Old Orchard',150,100,9],['Red Mesa',160,162,12],['Duck Pond',62,155,7]);

/* ----- farms and ponds ----- */
function paintArea(x0,y0,w,h,t){for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){const i=y*N+x;if(solid[i]===2||tile[i]===3)continue;tile[i]=t;if(props[i]){props[i]=undefined;solid[i]=0}}}
const FIELDS=[[22,146,10,8],[40,146,9,8],[22,157,12,7],[158,18,9,9],[132,18,8,9]];
for(const[x,y,w,h]of FIELDS)paintArea(x,y,w,h,9);
for(let y=151;y<160;y++)for(let x=57;x<68;x++)if(((x-62)/5)**2+((y-155)/3.6)**2<1){paintArea(x,y,1,1,4)}
chunks.clear();

/* ----- scenery ----- */
function paintScene(k,v){
  const r=i=>hash(v,i,21);
  if(k==='well'){blob(0,-2,16,9,'#8a8478');shape([-16,-2,-16,-13,16,-13,16,-2,0,7],'#9a948a');for(let i=-12;i<16;i+=8)line(i,-11,i,0,'#5a554c',1);blob(0,-13,16,8,'#2a3a48');limb(-13,-10,-13,-42,'#6a4428',3);limb(13,-10,13,-42,'#6a4428',3);shape([-22,-40,0,-58,22,-40],'#8a3a28');line(0,-42,0,-26,'#c8b080',1);shape([-5,-28,5,-28,4,-19,-4,-19],'#7a5432')}
  else if(k==='stall'){const c=['#c0392b','#2f6f8f','#5a8a3a'][v%3];limb(-22,0,-22,-34,'#6a4428',3);limb(22,0,22,-34,'#6a4428',3);shape([-24,-14,24,-14,24,2,-24,2],'#8a5c34');for(let i=0;i<9;i++)blob(-17+i*4.3,-16-(i%2)*3,3.5,3.5,['#e04028','#e8a020','#7aa838','#d86aa0'][(i+v)%4]);shape([-28,-32,-20,-46,20,-46,28,-32],'#f0e4c4');for(let i=0;i<4;i++)shape([-28+i*14,-32,-20+i*10,-46,-15+i*10,-46,-21+i*14,-32],c,null);for(let i=0;i<7;i++)blob(-24+i*8,-31,4,3,i%2?c:'#f0e4c4',null)}
  else if(k==='bench'){line(-14,-4,-14,3,'#4a2e18',3);line(14,-4,14,3,'#4a2e18',3);shape([-18,-9,18,-9,18,-4,-18,-4],'#a06c3c');shape([-18,-21,18,-21,18,-15,-18,-15],'#8a5a30');line(-15,-15,-15,-9,'#4a2e18',2);line(15,-15,15,-9,'#4a2e18',2);
    for(const y of[-20,-8]){line(-17,y,17,y,'#e8bc8066',.9);line(-12,y+2.4,-2,y+2.2,'#3a20104c',.7);line(3,y+1.6,13,y+1.8,'#3a20104c',.7)}
    for(const x of[-15,15])for(const y of[-18,-6.5])ell(x,y,.9,.9,'#2a1c10')}
  else if(k==='flowers'){for(let i=0;i<22;i++){const x=r(i)*30-15,y=r(i+30)*12-6;line(x,y,x,y-7-r(i+60)*5,'#4c6a2c',1.2);const c=['#c8546a','#d8b440','#e4dfd2','#8e6cae','#cc7430'][(i+v)%5],top=y-8-r(i+60)*5;for(let p=0;p<5;p++)ell(x+Math.cos(p*1.256)*1.3,top+Math.sin(p*1.256)*1,1,.8,c);ell(x,top,.6,.5,'#5a3a14')}}
  else if(k==='laundry'){limb(-30,0,-30,-36,'#6a4428',3);limb(30,0,30,-36,'#6a4428',3);line(-30,-34,30,-34,'#d8d0b8',1);for(let i=0;i<4;i++){const x=-24+i*14;shape([x,-34,x+10,-34,x+11,-18+(i%2)*4,x-1,-18+(i%2)*4],['#e8e0d0','#a83a2c','#4a6a9a','#c8a058'][(i+v)%4])}}
  else if(k==='woodpile'){for(let row=0;row<3;row++)for(let i=0;i<5-row;i++){blob(-18+i*9+row*4.5,-4-row*8,4.5,4.5,'#8a5c34');ell(-18+i*9+row*4.5,-4-row*8,2,2,'#d0a870')}limb(20,2,28,-18,'#6a4428',2);shape([24,-20,34,-22,32,-13],'#9aa0a8')}
  else if(k==='apple'){limb(0,0,0,-24,'#5a3a22',8);limb(0,-20,-12,-34,'#5a3a22',4);limb(0,-20,12,-36,'#5a3a22',4);for(let i=0;i<13;i++)blob((r(i)-.5)*38,-40-r(i+9)*24,12,10,['#3f6a30','#4c7c38','#5c8c40'][i%3],null);for(let i=0;i<14;i++)blob((r(i+40)-.5)*44,-34-r(i+50)*30,2.8,2.8,'#d8321c')}
  else if(k==='scarecrow'){limb(0,0,0,-40,'#6a4428',4);limb(-18,-32,18,-32,'#6a4428',3);shape([-9,-18,9,-18,8,-34,-8,-34],'#8a4a30');blob(0,-41,7,7,'#d8b878');ell(-2,-42,1.2,1.2,INK);ell(3,-42,1.2,1.2,INK);blob(0,-46,12,4,'#c8a040');shape([-6,-47,6,-47,4,-55,-4,-55],'#c8a040');for(const x of[-19,19])for(let i=-1;i<2;i++)line(x,-32,x+i*3,-24,'#e0c060',1.5)}
  else if(k==='pole'){limb(0,0,0,-72,'#4a3420',4);limb(-12,-68,12,-68,'#4a3420',3);for(const x of[-10,10])blob(x,-72,2.5,3,'#4a8a7a')}
  else if(k==='pumpkin'){for(let i=0;i<5;i++){const x=(r(i)-.5)*30,y=(r(i+5)-.5)*14;blob(x,y-5,7,6,'#e07a20');line(x,y-10,x+1,y-14,'#4c6a2c',2);line(x-3,y-9,x-3,y-1,'#b05a10',1);line(x+3,y-9,x+3,y-1,'#b05a10',1)}}
  else if(k==='pillar'){shape([-22,2,-17,-40,-22,-46,-12,-84,6,-92,18,-78,13,-52,23,-40,20,0,0,10],'#a8532f');shape([6,-92,18,-78,13,-52,23,-40,20,0,4,6],'#7c3a22',null);for(const y of[-22,-48,-68])line(-19,y,16,y+4,'#e0906055',3)}
  else{limb(0,0,0,-34,'#5a3a20',4);shape([-30,-48,30,-48,30,-30,-30,-30],'#c8a064');line(-26,-44,26,-44,'#5a3416',1)}
}
const SCENE=[];
function deco(k,x,y,block){const i=(y|0)*N+(x|0);if(solid[i]||tile[i]===4||tile[i]===5||Math.abs((y|0)-RAIL)<1)return;props[i]=undefined;if(block)solid[i]=1;SCENE.push({k,x,y,v:hash(x|0,y|0,31)*3|0,n:''})}
for(const t of[...TOWNS,{x:36,y:36},{x:92,y:36}]){const{x,y}=t;
  deco('well',x+2.5,y+8.5,true);deco('stall',x-2.5,y-4.5,true);deco('stall',x+2.5,y-4.5,true);
  for(const[dx,dy]of[[-3,3],[3,3],[-12,3]])deco('bench',x+dx+.5,y+dy+.5);
  for(const[dx,dy]of[[-15,-3],[-11,-3],[10,-3],[14,-3],[-4,-8],[5,-8],[-7,12],[12,10],[-13,9]])deco('flowers',x+dx+.5,y+dy+.5);
  deco('laundry',x-11.5,y+10.5);deco('woodpile',x+14.5,y+8.5,true);
}
for(const t of TOWNS)for(const dx of[-17,17]){const s={k:'name',x:t.x+dx+.5,y:t.y+3.5,v:0,n:t.n};SCENE.push(s)}
for(let x=8;x<N-6;x+=7)if(!TOWNS.some(t=>Math.abs(t.x-x)<18&&t.y===36)&&Math.abs(x-92)>18&&Math.abs(x-36)>18){deco('pole',x+.5,33.5);if(x>36&&x<150)deco('pole',x+.5,143.5)}
for(let y=58;y<134;y+=7)deco('pole',153.5,y+.5);
for(const[x,y,w,h]of FIELDS){deco('scarecrow',x+(w>>1)+.5,y+(h>>1)+.5,true);deco('pumpkin',x+w+.5,y+2.5);for(let i=0;i<=w;i+=1)SCENE.push({k:'fence',x:x+i,y:y-.1,v:0})}
for(let y=92;y<112;y+=4)for(let x=140;x<147;x+=4)deco('apple',x+.5,y+.5,true);
for(let y=92;y<112;y+=4)for(let x=156;x<170;x+=4)deco('apple',x+.5,y+.5,true);
for(let i=0;i<60;i++){const x=(hash(i,1,41)*50+122|0)+.5,y=(hash(i,2,41)*66+106|0)+.5;if(!TOWNS.some(t=>Math.hypot(t.x-x,t.y-y)<19))deco('pillar',x,y,true)}
for(let i=0;i<220;i++){const x=(hash(i,1,57)*(N-6)+3|0)+.5,y=(hash(i,2,57)*(N-6)+3|0)+.5;if(tile[(y|0)*N+(x|0)]===2&&!TOWNS.some(t=>Math.hypot(t.x-x,t.y-y)<17))deco('flowers',x,y)}

/* ----- townsfolk with names and daily rounds ----- */
const PEOPLE=[];
const LOOKS=[['#4a6a8a','#c9a46a'],['#8a4a6a','#3a2a20'],['#6a7a3a','#222'],['#a86a30','#6b4a2c'],['#555','#ddd0b0'],['#8a2f2a','#e8dcc0'],['#2f6a60','#2a1c14']];
function npc(name,x,y,look,o={}){const[coat,hat]=LOOKS[look%LOOKS.length];const p=person(x,y,Object.assign({name,coat,hat,hp:50,npc:true,spot:{x,y}},o));PEOPLE.push(p);folk.push(p);return p}
const CHAT={
  'Prairie Rose':['Wheat looks good this year.','Train brought the mail late again.','Wolves took two hens last night.','You new in town?'],
  Dustwater:['Red dust gets in everything.','Water costs more than whiskey.','Do not sleep near the pillars.','Hot one today.'],
  Greenfield:['Pumpkins are coming in fat.','Mind the fences, stranger.','Ducks are back on the pond.','Pie cooling at the barn.'],
  Sundown:['Evening.','Sheriff has a new poster up.','Watch for the train.'],
  'Iron Creek':['Colour in the mine, they say.','That bank is well guarded.','Cold wind off Pinecrest.']
};
const FIRST=['Ada','Boone','Clara','Dell','Etta','Flint','Gus','Hattie','Ivo','June','Kit','Lark','Moss','Nell','Otis','Perl','Quill','Rosa','Sam','Tess','Ulric','Vera','Wade','Zeke'];
let nm=0;
for(const t of[...TOWNS,{n:'Sundown',x:36,y:36},{n:'Iron Creek',x:92,y:36}])for(let i=0;i<(t.saloon?8:4);i++)npc(FIRST[nm++%FIRST.length],t.x-10+i*2.7,t.y+(i%2?2.4:-2.2),nm,{town:t});

/* ----- side quests ----- */
const G={};
G.marge=npc('Widow Marge',146.5,32.5,1,{town:TOWNS[0]});
G.cole=npc('Doc Cole',155.5,39.5,4,{town:TOWNS[0]});
G.rusk=npc('Foreman Rusk',146.5,137.5,3,{town:TOWNS[1]});
G.ines=npc('Ines the Trader',155.5,143.5,6,{town:TOWNS[1]});
G.pa=npc('Old Barnaby',44.5,137.5,2,{town:TOWNS[2]});
G.lil=npc('Lil Hartwell',34.5,143.5,5,{town:TOWNS[2]});
G.sam=npc('Postmaster Pim',38.5,34.6,0);
G.ore=npc('Miner Odell',94.5,34.5,3);
const Q=[
  {g:'sam',n:'Letters West',say:'Carry this mailbag to Lil Hartwell in Greenfield.',type:'deliver',to:'lil',pay:60},
  {g:'marge',n:'Hen Thieves',say:'Wolves are eating my birds. Put down three.',type:'kill',kind:'wolf',need:3,pay:90},
  {g:'marge',n:'The Lost Locket',say:'My locket fell somewhere in the old orchard.',type:'find',items:[[150,104]],pay:70},
  {g:'cole',n:'Healing Herbs',say:'Gather five sprigs of sage from the prairie north of here.',type:'find',items:[[158,8],[163,12],[145,9],[138,14],[167,28]],pay:85},
  {g:'cole',n:'Bitter Medicine',say:'Take this tonic to Miner Odell in Iron Creek.',type:'deliver',to:'ore',pay:75},
  {g:'rusk',n:'Claim Jumpers',say:'Bandits hold the south mesa. Clear them out.',type:'clear',at:[166,158],need:5,pay:220},
  {g:'rusk',n:'Meat for the Crew',say:'My crew is hungry. Hunt four deer or bison.',type:'kill',kind:'game',need:4,pay:110},
  {g:'ines',n:'Scattered Cargo',say:'My wagon shed crates along the south road. Recover four.',type:'find',items:[[70,142],[95,138],[118,143],[134,137]],pay:120},
  {g:'ines',n:'Gator Hides',say:'A buyer wants alligator leather. Three will do.',type:'kill',kind:'gator',need:3,pay:200},
  {g:'pa',n:'Rustlers',say:'Rustlers camp past the east field. Run them off.',type:'clear',at:[76,160],need:4,pay:180},
  {g:'pa',n:'Parcel for the Doctor',say:'These seeds are promised to Doc Cole in Prairie Rose.',type:'deliver',to:'cole',pay:90},
  {g:'lil',n:'Where the Ducks Go',say:'Find my three wooden decoys around the pond.',type:'find',items:[[55,153],[63,160],[70,153]],pay:65},
  {g:'lil',n:'Bear Country',say:'A bear mauled my cousin up in Pinecrest. Bring down two.',type:'kill',kind:'bear',need:2,pay:240},
  {g:'ore',n:'The Deep Vein',say:'Bring me five nuggets from the old mine.',type:'gold',need:5,pay:230},
  {g:'sam',n:'Coast to Coast',say:'Parcel for Ines the Trader, all the way to Dustwater.',type:'deliver',to:'ines',pay:130}
];
P.track=-1;KEYS.push('track');FRESH.track=-1;
Q.forEach((q,i)=>{P['q'+i]=0;KEYS.push('q'+i);FRESH['q'+i]=0;q.i=i});
const active=q=>P['q'+q.i]>0,isDone=q=>P['q'+q.i]<0,count=q=>P['q'+q.i]-1;
const offer=key=>Q.find(q=>q.g===key&&!isDone(q));
const have=q=>q.type==='find'?q.items.filter((_,k)=>count(q)>>k&1).length:q.type==='gold'?Math.min(P.gold,q.need):count(q);
const total=q=>q.type==='find'?q.items.length:q.need||1;
const ready=q=>q.type==='kill'||q.type==='clear'?count(q)>=q.need:q.type==='find'?have(q)===q.items.length:q.type==='gold'?P.gold>=q.need:false;
function complete(q){
  if(q.type==='gold')P.gold-=q.need;
  P['q'+q.i]=-1;P.money+=q.pay;P.honor+=5;if(P.track===q.i)P.track=Q.findIndex(active);
  [523,659,784].forEach((f,k)=>setTimeout(()=>beep(f,.3),k*140));toast(`${q.n} complete: +$${q.pay}`);save();
}
function talkQuest(key){
  const p=G[key],parcel=Q.find(q=>active(q)&&q.type==='deliver'&&q.to===key);
  if(parcel)return menu(`<h2>${p.name}</h2><p>"For me? Much obliged."</p>`,[['Hand it over',()=>{close();complete(parcel)}]]);
  const q=offer(key);
  if(!q)return menu(`<h2>${p.name}</h2><p>"Nothing more today. Ride safe."</p>`,[['Leave',close]]);
  if(!active(q))return menu(`<h2>${q.n}</h2><p><b>${p.name}:</b> "${q.say}"</p><p>Reward $${q.pay}.</p>`,[['Accept',()=>{P['q'+q.i]=1;P.track=q.i;close();toast('Quest added: '+q.n)}],['Not now',close]]);
  if(ready(q))return menu(`<h2>${q.n}</h2><p>"You did it. Here is what I promised."</p>`,[[`Collect $${q.pay}`,()=>{close();complete(q)}]]);
  menu(`<h2>${q.n}</h2><p>"${q.say}"</p><p>Progress: ${have(q)}/${total(q)}</p>`,[['Track this',()=>{P.track=q.i;close()}],['Leave',close]]);
}
function questLog(){
  const on=Q.filter(active),fin=Q.filter(isDone).length;
  menu(`<h2>Quests</h2><p>${fin}/${Q.length} complete. ${on.length?'Choose one to follow with the yellow arrow.':'Look for people with a ★ in each town.'}</p>`,[
    ...on.map(q=>[`${P.track===q.i?'✓ ':''}${q.n}: ${ready(q)?'return to '+G[q.g].name:q.type==='deliver'?'deliver to '+G[q.to].name:have(q)+'/'+total(q)}`,()=>{P.track=q.i;close()}]),['Close',close]]);
}
function questGoal(q){
  if(q.type==='deliver')return{at:G[q.to],s:`${q.n}: find ${G[q.to].name}`};
  if(ready(q))return{at:G[q.g],s:`${q.n}: return to ${G[q.g].name}`};
  if(q.type==='find'){const k=q.items.findIndex((_,k)=>!(count(q)>>k&1));return{at:{x:q.items[k][0],y:q.items[k][1]},s:`${q.n}: ${have(q)}/${total(q)}`}}
  if(q.type==='clear')return{at:{x:q.at[0],y:q.at[1]},s:`${q.n}: ${count(q)}/${q.need}`};
  if(q.type==='gold')return{at:MINE,s:`${q.n}: ${have(q)}/${q.need} nuggets`};
  const home={wolf:P,game:{x:140,y:66},gator:{x:24,y:96},bear:{x:92,y:92}}[q.kind];return{at:home,s:`${q.n}: ${count(q)}/${q.need}`};
}
const _obj=objective;objective=function(){const q=Q[P.track];return!M&&!P.job&&q&&active(q)?questGoal(q):_obj()};
const _j9=journal;journal=function(){_j9();const b=document.createElement('button');b.textContent='Side quests';b.onclick=questLog;$('card').insertBefore(b,$('card').querySelector('button'))};
const _p9=pause;pause=function(){_p9();const b=document.createElement('button');b.textContent='Quests';b.onclick=questLog;$('card').insertBefore(b,$('card').querySelectorAll('button')[1])};
addEventListener('keydown',e=>{if(!paused&&!e.repeat&&e.code==='KeyL')questLog()});
help=help.replace('</dl>','<dt>L</dt><dd>Quest list. A ★ marks someone with work</dd></dl>');

const _hit9=hit;hit=function(e,dmg){
  const kind=beasts.includes(e)?e.kind:deer.includes(e)?'deer':null,isFoe=foes.includes(e),alive=e.hp>0;
  _hit9(e,dmg);
  if(!alive||e.hp>0)return;
  for(const q of Q){
    if(!active(q))continue;
    if((q.type==='kill'&&kind&&(q.kind===kind||(q.kind==='game'&&(kind==='deer'||kind==='bison'))))||(q.type==='clear'&&isFoe&&e.q===q.i)){
      if(count(q)<q.need){P['q'+q.i]++;toast(`${q.n}: ${count(q)}/${q.need}`)}
    }
  }
};

/* ----- interactions ----- */
let bubble=null;
const _int9=interaction;interaction=function(){
  if(!P.riding&&!aboard){
    for(const k in G)if(G[k].hp>0&&dist(P,G[k])<1.7)return{text:'Talk to '+G[k].name,fn:()=>talkQuest(k)};
    const p=PEOPLE.find(p=>!p.hidden&&!p.alert&&p.hp>0&&dist(p,P)<1.4);
    if(p)return{text:'Greet '+p.name,fn:()=>{const l=CHAT[p.town?.n||'Sundown'];bubble={p,s:l[(P.talked++)%l.length],t:3.5}}};
    for(const b of buildings)if(b.use==='house'&&dist(P,b.door)<1.4)return{text:b.sign==='BARN'?'Look in the barn':'Knock',fn:()=>toast(['"Nobody home."','"Go away, we are eating."','"Coffee? Come back Sunday."','You hear a dog, then silence.'][(b.x+P.talked++)%4])};
  }
  return _int9();
};

/* ----- animals ----- */
const HERDS=[];
function herd(kind,x,y,n,r){for(let i=0;i<n;i++)HERDS.push(person(x+R(-r,r),y+R(-r,r),{kind,base:{x,y},r,_p:i*1.7}))}
herd('sheep',48,160,8,4);herd('sheep',166,48,7,4);herd('cow',20,134,6,4);herd('cow',136,48,5,4);
herd('horse',130,62,6,7);herd('horse',112,128,5,6);herd('horse',62,130,4,5);
herd('rabbit',44,20,5,8);herd('rabbit',132,30,7,9);herd('rabbit',60,126,6,8);herd('rabbit',160,90,6,8);
herd('duck',62,155,7,2.6);herd('duck',65,83,8,5);
for(const t of TOWNS){herd('hen',t.x+2,t.y+2,5,4);herd('pig',t.x-4,t.y+11,2,2)}
const wet=(x,y)=>tile[clamp(y|0,0,N-1)*N+clamp(x|0,0,N-1)]===4;
/* a standing animal puts its head down to feed now and then */
function grazing(a){return gait(a)<.1?Math.round(clamp(Math.sin(now*.35+(a._p||a.home.x)*2)*4,0,1)*2)/2:0}
function drawSmall(a){
  const p=iso(a.x,a.y),x=p.x,y=p.y;
  if(a.kind==='rabbit'){const d=Math.cos(a.face)-Math.sin(a.face)>=0?1:-1,hop=Math.abs(Math.sin(a.walk*2))*6*gait(a);shadow(x,y,6,2.5);blob(x,y-6-hop,6,4.5,'#b09474');blob(x+d*5,y-10-hop,3.6,3.2,'#b09474');for(const k of[3,6]){limb(x+d*k,y-12-hop,x+d*(k-2),y-19-hop,'#b09474',1.8)}blob(x-d*6,y-7-hop,2.2,2.2,'#f4ead4',null);ell(x+d*6,y-10.5-hop,.9,.9,INK);
    for(const k of[3,6])line(x+d*k,y-13-hop,x+d*(k-1.6),y-18-hop,'#e8a8a0',.8);ell(x+d*8.4,y-9-hop,.9,.8,'#c86a60');for(const v of[-1,1])line(x+d*8,y-9-hop,x+d*13,y-9-hop+v*2,'#f4ead4aa',.6);
    blob(x-d*3,y-3-hop*.5,3.4,2.4,'#9a7c60');ell(x+d*1,y-8-hop,2.6,1.6,'#d8c4a4')}
  else if(a.kind==='duck'){const d=Math.cos(a.face)-Math.sin(a.face)>=0?1:-1,b=Math.sin(now*3+a._p);g.strokeStyle='#d8f0f088';g.lineWidth=1;g.beginPath();g.ellipse(x,y,11+b,4,0,0,7);g.stroke();blob(x,y-4+b,7,4,a._p%3<1?'#f0ead8':'#7a5a38');blob(x+d*5,y-9+b,3.2,3,a._p%3<1?'#f0ead8':'#2f6a48');shape([x+d*7.5,y-10+b,x+d*12,y-8.5+b,x+d*7.5,y-7.5+b],'#e89a20');ell(x+d*6,y-10+b,.8,.8,INK);
    for(let i=0;i<3;i++)line(x-d*(i*1.8-1),y-6+b+i*.7,x-d*(4+i*1.4),y-4.6+b+i*.5,'#3a2a1c99',.9);shape([x-d*6,y-5+b,x-d*11,y-9+b,x-d*6,y-2+b],a._p%3<1?'#d8d0bc':'#5a3e24')}
  else if(a.kind==='hen'||a.kind==='pig')_hen(a);
  else beast(a,a.kind,p,a.kind==='sheep'?'#ece6d8':a.kind==='cow'?['#e6ddcc','#8a5a38','#3a2c28'][a._p*3%3|0]:['#8a5a30','#3a2a22','#c8b090','#6a3a20'][a._p*2%4|0],a.face,Object.assign({graze:grazing(a)},a.kind==='sheep'?{headCol:'#3a302a'}:a.kind==='cow'?{headCol:'#5a3420'}:{mane:'#1e120a'}));
}

/* ----- update ----- */
const _up9=update;update=function(dt){
  _up9(dt);if(paused)return;
  if(bubble&&(bubble.t-=dt)<=0)bubble=null;
  const night=time>21||time<6;
  for(const a of HERDS){
    if(Math.abs(a.x-P.x)>26||Math.abs(a.y-P.y)>26)continue;
    a.t-=dt;const scare=dist(a,P)<(a.kind==='rabbit'?4:a.kind==='horse'?3.5:1.6)&&a.kind!=='duck';
    let tx=0,ty=0,sp=0;
    if(scare){tx=a.x*2-P.x;ty=a.y*2-P.y;sp=a.kind==='rabbit'?5:3}
    else{if(a.t<=0){a.t=R(2,7);a.dx=Math.random()<.55?0:R(-1,1);a.dy=R(-1,1)}if(a.dx){const far=dist(a,a.base)>a.r;tx=far?a.base.x:a.x+a.dx;ty=far?a.base.y:a.y+a.dy;sp=a.kind==='rabbit'?1.6:.7}}
    if(!sp)continue;
    if(a.kind==='duck'){const an=Math.atan2(ty-a.y,tx-a.x),nx=a.x+Math.cos(an)*sp*dt,ny=a.y+Math.sin(an)*sp*dt;if(wet(nx,ny)){a.x=nx;a.y=ny;a.face=an}else a.t=0}
    else step(a,tx,ty,sp,dt);
  }
  /* townsfolk stroll near home and turn in at night */
  for(const p of PEOPLE){p.hidden=night&&!Object.values(G).includes(p)&&p._i===undefined&&(p.spot.x|0)%3!==0;if(p.hidden){p.x=-20;p.y=-20}else if(p.x<0){p.x=p.spot.x;p.y=p.spot.y}
    if(Object.values(G).includes(p)&&dist(p,p.spot)>2&&!p.alert){p.x=p.spot.x;p.y=p.spot.y}
    if(!bubble&&!p.hidden&&!p.alert&&dist(p,P)<4&&Math.random()<dt*.12){const l=CHAT[p.town?.n||'Sundown'];bubble={p,s:l[Math.random()*l.length|0],t:3}}}
  for(const q of Q){
    if(!active(q))continue;
    if(q.type==='find')q.items.forEach(([x,y],k)=>{if(!(count(q)>>k&1)&&Math.hypot(P.x-x,P.y-y)<1.3){P['q'+q.i]+=1<<k;toast(`${q.n}: ${have(q)}/${total(q)}`);beep(900,.25);save()}});
    if(q.type==='clear'&&count(q)<q.need&&Math.hypot(P.x-q.at[0],P.y-q.at[1])<15&&!foes.some(f=>f.q===q.i)){
      for(let n=count(q),tries=0;n<q.need&&tries<60;tries++){const x=q.at[0]+R(-4,4),y=q.at[1]+R(-4,4);if(free(x,y,.4)){foes.push(person(x,y,{q:q.i,hp:70,max:70,coat:'#4a2a22',hat:'#181010',kind:['pistol','rifle','shotgun','bomber','pistol'][n%5],bt:5}));n++}}
    }
  }
  for(let i=beasts.length-1;i>=0;i--){const b=beasts[i];if(b.kind==='wolf'&&!b.story&&TOWNS.some(t=>Math.hypot(b.x-t.x,b.y-t.y)<17))beasts.splice(i,1)}
};
for(let i=0;i<14;i++)spawnDeer();
for(let i=0;i<8;i++)spawnBeast('bison');

/* ----- drawing ----- */
ITEMS.push((items,depth,vis)=>{
  for(const s of SCENE)if(vis(s))items.push({k:depth(s),f:()=>{const p=iso(s.x,s.y);
    if(s.k==='fence'){line(p.x,p.y,p.x,p.y-16,'#5a3a22',4);const q=iso(s.x+1,s.y);line(p.x,p.y-12,q.x,q.y-12,'#8a6440',2.5);line(p.x,p.y-6,q.x,q.y-6,'#8a6440',2.5);return}
    if(s.k!=='flowers')shadow(p.x,p.y,s.k==='apple'||s.k==='pillar'?24:14,s.k==='apple'||s.k==='pillar'?9:5);
    const sway=s.k==='apple'?Math.sin(now*1.6+s.x)*.012:0;g.save();g.translate(p.x,p.y);g.transform(1,0,sway,1,0,0);g.drawImage(sprite(s.k+s.v,()=>paintScene(s.k,s.v)),-48,-100,96,120);g.restore();
    if(s.n){g.font='11px Rye,serif';g.textAlign='center';g.fillStyle='#3a1c0c';g.fillText(s.n,p.x,p.y-36)}
  }});
  for(const a of HERDS)if(vis(a))items.push({k:depth(a),f:()=>drawSmall(a)});
  for(const q of Q)if(active(q)&&q.type==='find')q.items.forEach(([x,y],k)=>{if(!(count(q)>>k&1)&&vis({x,y}))items.push({k:x+y,f:()=>{const p=iso(x,y),b=Math.sin(now*3+k)*3;ell(p.x,p.y,9,4,'#0004');const gl=g.createRadialGradient(p.x,p.y-12+b,1,p.x,p.y-12+b,20);gl.addColorStop(0,'#fff6b0cc');gl.addColorStop(1,'#fff6b000');g.fillStyle=gl;g.fillRect(p.x-20,p.y-32+b,40,40);shape([p.x,p.y-20+b,p.x+7,p.y-12+b,p.x,p.y-4+b,p.x-7,p.y-12+b],'#ffd23a')}})});
  for(const p of PEOPLE)if(!p.hidden&&p.hp>0&&vis(p))items.push({k:depth(p)+.01,f:()=>{
    const s=iso(p.x,p.y),k=Object.keys(G).find(k=>G[k]===p);g.textAlign='center';
    if(dist(p,P)<5){g.font="700 11px 'Zilla Slab',serif";g.fillStyle='#000';g.fillText(p.name,s.x+1,s.y-57);g.fillStyle='#fff4d0';g.fillText(p.name,s.x,s.y-58)}
    if(k){const q=offer(k),turn=q&&active(q)&&ready(q),parcel=Q.some(x=>active(x)&&x.type==='deliver'&&x.to===k);if(parcel||turn||(q&&!active(q))){g.font='24px Rye,serif';g.fillStyle=parcel||turn?'#7fe060':'#ffd23a';g.fillText(parcel||turn?'✔':'★',s.x,s.y-70+Math.sin(now*3+p.x)*3)}}
    if(false){g.font="500 12px 'Zilla Slab',serif";const w=g.measureText(bubble.s).width+14;shape([s.x-w/2,s.y-92,s.x+w/2,s.y-92,s.x+w/2,s.y-73,s.x+5,s.y-73,s.x,s.y-66,s.x-5,s.y-73,s.x-w/2,s.y-73],'#f4ead0');g.fillStyle='#2b1b12';g.fillText(bubble.s,s.x,s.y-78.5)}
  }});
});
const _bm9=bigMap;bigMap=function(){
  _bm9();$('card').style.width='min(720px,100%)';const c=$('bm').getContext('2d'),S=864/N;c.font='700 24px serif';c.textAlign='center';
  for(const k in G){const q=offer(k);if(q&&!active(q)){c.fillStyle='#000';c.fillText('★',G[k].x*S+1,G[k].y*S+9);c.fillStyle='#ffd23a';c.fillText('★',G[k].x*S,G[k].y*S+8)}}
};
const _menu=menu;menu=function(h,b){$('card').style.width='';_menu(h,b)};
const _rs9=restore;restore=function(d){const ok=_rs9(d);if(ok&&blocked(P.x,P.y)){for(let r=1;r<8;r++)if(free(P.x,P.y+r,.3)){P.y+=r;break}}return ok};


