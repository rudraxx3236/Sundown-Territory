'use strict';
/* Sundown Territory: the game screen, built from the player's own design picture. Each frame is a piece
   cut from that picture; words, hands, needle, liquid and rounds are laid on top and change only when
   their value does. Positions are in the picture's own pixels (1152 x 864). Phones keep the compact screen. */
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
@font-face{font-family:'HudCond';src:url(hud/cond.woff2) format('woff2');font-weight:700}
@font-face{font-family:'HudSerif';src:url(hud/serif.woff2) format('woff2');font-weight:700}
#mock{display:none}
body.mock #mock{display:block}
body.mock #h2,body.mock #obj{display:none!important}
#mock [hidden]{display:none!important}
body.mock #prompt{bottom:calc(136px * var(--ms))!important}
#mock .pin{position:absolute;width:0;height:0;transform:scale(var(--ms))}
#mock img,#mock canvas,#mock svg,#mock .box,#mock .t{position:absolute;display:block;max-width:none}
#mock svg{overflow:visible;left:0;top:0;width:1px;height:1px}
#mock .t{transform:translate(-50%,-50%);white-space:nowrap;line-height:1;color:#1c0d03;text-shadow:0 1px 0 #fff2d0cc;font-family:'HudSerif','Zilla Slab',serif;font-weight:700}
#mock .c{font-family:'HudCond','Zilla Slab',sans-serif}
#mock .l{transform-origin:0 50%;transform:translateY(-50%)}
#mock .hit{position:absolute;pointer-events:auto;cursor:pointer;background:none;border:0;border-radius:6px;padding:0;margin:0}
#mock .hit.on{box-shadow:0 0 0 3px #ffd45a,0 0 12px #ffb428}
#mock .hit.no{background:#d8c49caa}
#mock .liq{border-radius:3px}
#mock .hot,#mock .bad{color:#9c1206}
#mock .wrap{white-space:normal;line-height:1.02}
#mock .chip{color:#fff6dc;text-shadow:none;background:#1c0f07;border:1px solid #d8b460;border-radius:7px;padding:1px 4px}
#mock .chip.bad{color:#fff;background:#a01808}
#mock .chip:empty{display:none}
#mock #map{position:absolute!important;left:22px!important;top:-145px!important;right:auto!important;width:126px!important;height:126px!important;border:0!important;border-radius:50%;box-shadow:none!important;background:none!important}
</style>`);
const hudEl=$('hud'),root=document.createElement('div');root.id='mock';hudEl.appendChild(root);
/* one anchor per corner; children are placed in picture pixels */
const anchor=(css,ox,oy)=>{const d=document.createElement('div');d.className='pin';d.style.cssText=css;root.appendChild(d);d.ox=ox;d.oy=oy;return d};
const TL=anchor('left:0;top:0',0,0),TC=anchor('left:50%;top:0',576,0),TR=anchor('left:100%;top:0',1152,0),
  BL=anchor('left:0;top:100%',0,864),BC=anchor('left:50%;top:100%',576,864),BR=anchor('left:100%;top:100%',1152,864);
function put_(a,tag,x,y,cls,w,h){const e=document.createElement(tag);if(cls)e.className=cls;
  e.style.left=x-a.ox+'px';e.style.top=y-a.oy+'px';if(w){e.style.width=w+'px';e.style.height=h+'px'}a.appendChild(e);return e}
const art=(a,name,x,y)=>{const i=put_(a,'img',x,y);i.onload=()=>i.style.width=i.naturalWidth/2+'px';i.src=`hud/${name}.webp`;i.alt='';return i};
const text=(a,x,y,size,max,cls='')=>{const t=put_(a,'div',x,y,'t '+cls);t.style.fontSize=size+'px';t.max=max;return t};
const canvas=(a,x,y,w,h)=>{const c=put_(a,'canvas',x,y,'',w,h);c.width=w*2;c.height=h*2;return c};
const last={};
const set=(k,v,fn)=>{if(last[k]!==v){last[k]=v;fn(v)}};
/* words are squeezed, never wrapped, when they are longer than their place on the paper */
const write=(k,el,s,size)=>set(k,s,()=>{el.textContent=s;el.style.fontSize=size||el.style.fontSize;
  el.style.transform='';const w=el.offsetWidth,f=el.max&&w>el.max?el.max/w:1;el.style.transform=f<1?`translate(${el.classList.contains('l')?'0':'-50%'},-50%) scaleX(${f})`:''});
const svg=(a,html)=>{a.insertAdjacentHTML('beforeend',`<svg>${html}</svg>`);const s=a.lastElementChild;s.setAttribute('viewBox',`${a.ox} ${a.oy} 1 1`);return s};

/* ----- trail task ----- */
art(TL,'task',0,0);
const tHead=text(TL,24,40.5,14.5,170,'c l'),tTask=text(TL,24,56.5,16.5,170,'c l'),tSub=text(TL,24,72,14,170,'c l');
function task(str){set('t2',str,()=>{const t=tTask;t.classList.remove('wrap');t.style.width='';t.style.fontSize='16.5px';t.style.transform='';t.textContent=str;
  let two=t.offsetWidth>t.max;
  if(two&&t.offsetWidth<t.max*1.2){t.style.transform=`translateY(-50%) scaleX(${t.max/t.offsetWidth})`;two=false}
  else if(two){t.classList.add('wrap');t.style.width='170px';let f=15;t.style.fontSize=f+'px';while(t.offsetHeight>35&&f>10)t.style.fontSize=(f-=.5)+'px'}
  /* a long task takes the heading's line, so it stays large enough to read */
  tHead.hidden=two;t.style.top=(two?49.5:56.5)+'px';tSub.style.top=(two?75:72)+'px'})}
tHead.textContent='TRAIL TASK:';

/* ----- town sign, clock and thermometer ----- */
art(TC,'sign',400,0);
const tSign=text(TC,576,28,23,256);
const hands=svg(TC,`<path id="mH" d="M574 79L576 62L578 79Z" fill="#24160c" stroke="#24160c"/><path id="mM" d="M574.8 81L576 56L577.2 81Z" fill="#24160c" stroke="#24160c" stroke-width=".8"/><circle cx="576" cy="77" r="2.6" fill="#24160c"/>
<path id="mT" d="M631 65L632 52L633 65Z" fill="#9a2414" stroke="#6a140a" stroke-width=".8"/><circle cx="632" cy="62" r="2" fill="#24160c"/>`);
const turn=(s,id,x,y)=>a=>s.querySelector(id).setAttribute('transform',`rotate(${a} ${x} ${y})`);

/* ----- bounty poster ----- */
art(TR,'poster',1000,0);
const p1=text(TR,1078,37,22,100),p2=text(TR,1078,58,22,108),p3=text(TR,1078,88,24,100),p4=text(TR,1078,114,14.5,102,'c');
const mask=svg(TR,`<path d="M1086 125H1108L1097 142Z" fill="#8c3a22" stroke="#3a1a08"/>`);

/* ----- pocket watch, the four cores, tubes and gauge ----- */
art(BL,'watch',0,660);
const map_=$('map'),mapHome=map_.parentNode;
const cores={hp:canvas(BL,139,700,40,40),st:canvas(BL,163,735,40,40),fo:canvas(BL,167,774,40,40),horse:canvas(BL,154,810,40,40)};
const RING={hp:'#ff4a30',st:'#b8e060',fo:'#ffd24a',horse:'#8fc4ff'};
function core(kind,v,c){
  set('core'+kind,(v*40|0)+'/'+(c*20|0),()=>{const g2=cores[kind].getContext('2d');g2.setTransform(2,0,0,2,0,0);g2.clearRect(0,0,40,40);
    /* the picture inside fades from the top as the core drains */
    g2.save();g2.beginPath();g2.arc(20,20,12,0,7);g2.clip();g2.fillStyle='#140c06b8';g2.fillRect(0,0,40,8+24*(1-clamp(c,0,1)));g2.restore();
    const low=v<.25||c<.15;
    g2.beginPath();g2.arc(20,20,15.6,0,7);g2.strokeStyle='#120a04d0';g2.lineWidth=4.6;g2.stroke();
    g2.beginPath();g2.arc(20,20,15.6,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(v,0,1));g2.strokeStyle=low?'#ff2a14':RING[kind];g2.lineWidth=3;g2.stroke()});
}
const liquid=(x,y,grad)=>{const d=put_(BL,'div',x,y,'box liq',15,80);d.y=y-BL.oy;d.style.background=grad;return d};
const hpL=liquid(219,758,'linear-gradient(90deg,#7a1008,#e0392a 35%,#c42418 70%,#6a0c06)'),stL=liquid(257,761,'linear-gradient(90deg,#9a968a,#fbf8ee 35%,#d8d4c6 70%,#7a766a)');
const level=(el,v)=>set(el===hpL?'lh':'ls',Math.round(clamp(v,0,1)*80),h=>{el.style.height=h+'px';el.style.top=el.y+80-h+'px'});
const hpN=text(BL,221,727,13,0,'c chip'),stN=text(BL,265,727,13,0,'c chip');
const gauge=svg(BL,`<path id="mN" d="M303.6 788L306 768L308.4 788Z" fill="#1c1008" stroke="#1c1008"/><circle cx="306" cy="784" r="3.2" fill="#1c1008"/><circle cx="306" cy="784" r="1.2" fill="#d8b460"/>`);

function mapMock(){
  const S=2.35;mg.setTransform(1,0,0,1,0,0);mg.clearRect(0,0,140,140);mg.save();mg.beginPath();mg.arc(70,70,69,0,7);mg.clip();
  const m=(x,y)=>{const dx=x-P.x,dy=y-P.y;return[70+(dx-dy)*S*.75,70+(dx+dy)*S*.75]};
  const path=(pts,col,w)=>{mg.strokeStyle=col;mg.lineWidth=w;mg.beginPath();pts.forEach((p,i)=>mg[i?'lineTo':'moveTo'](...m(...p)));mg.stroke()};
  const river=[];for(let y=0;y<=N;y+=3)river.push([riverX(y),y]);path(river,'#5f93a6',11);
  path([[0,36],[N,36]],'#a8793f',8);
  for(const b of buildings){if(Math.abs(b.x+b.w/2-P.x)+Math.abs(b.y+b.h/2-P.y)>70)continue;
    pen(mg,[[b.x,b.y],[b.x+b.w,b.y],[b.x+b.w,b.y+b.h],[b.x,b.y+b.h]].flatMap(p=>m(...p)),'#7a5230',1.2)}
  const dot=(x,y,col,r)=>{let[u,v]=m(x,y);const d=Math.hypot(u-70,v-70);if(d>54){u=70+(u-70)*54/d;v=70+(v-70)*54/d}disc(mg,u,v,r,col,1.2)};
  for(const f of foes)if(dist(f,P)<20)dot(f.x,f.y,f.law?'#3a6aa0':'#b8281a',2.8);
  for(const d of deer)if(dist(d,P)<18)dot(d.x,d.y,'#8a7a5a',2);
  const o=objective().at;dot(o.x,o.y,'#ffc21a',6);dot(horse.x,horse.y,'#5a2a0c',4);dot(P.x,P.y,'#f4f0e4',5.4);disc(mg,70,70,2.4,'#b8281a',0);
  mg.fillStyle='#2a1a0c';mg.font="700 16px HudCond,serif";mg.textAlign='center';mg.textBaseline='middle';
  for(const[t,x,y]of[['N',70,11],['E',129,70],['S',70,130],['W',11,70]])mg.fillText(t,x,y);
  mg.restore();
}

/* ----- honour, money and the gun belt ----- */
art(BC,'honor',468,744);art(BC,'cash',688,746);
const thumb=art(BC,'thumb',569,745),tCash=text(BC,711,759.5,18.5,42,'c');
art(BC,'belt',390,776);
const slots=[0,1,2,3,4].map(n=>{
  const x=422+63*n,own=canvas(BC,x+5,795,45,40),b=put_(BC,'button',x,791,'hit',55,54),num=text(BC,451+63.2*n,846.5,13,0,'c');
  num.textContent=n+1;num.style.color='#fff';num.style.textShadow='0 1px 2px #000';own.hidden=true;
  b.title=$('slot'+(n+1)).title;b.setAttribute('aria-label',b.title);b.onclick=()=>{slot(n+1);b.blur()};return{b,own};
});
const tTonic=text(BC,662,798,13,0,'c chip');
/* a gun the picture does not show is drawn on a fresh slip of paper */
function other(i,w){const c=slots[i].own;set('own'+i,w,()=>{c.hidden=w===null;if(w===null)return;
  const g2=c.getContext('2d');g2.setTransform(1,0,0,1,0,0);g2.fillStyle='#ecdcb4';g2.fillRect(0,0,90,80);
  g2.translate(45,40);g2.rotate(-.55);g2.scale(.8,.8);g2.translate(-50,-21);gunShape(g2,w)})}

/* ----- ammunition ----- */
art(BR,'ammo',908,698);
put_(BR,'div',1016,779.5,'box',108,1).style.background='#8a6a3a99';
const tName=text(BR,1071,768.5,16.5,106),gunImg=art(BR,'gun',1020,777),gunCv=put_(BR,'canvas',1016,778,'',108,34);gunCv.width=240;gunCv.height=74;
const tClip=text(BR,1071,819.5,22,76),tCond=text(BR,1070,841,13,96,'c'),cyl=canvas(BR,920,760,84,84);
const HOLES=[[962,780],[981,791],[981,812],[962,822],[943,812],[943,791]];
function rounds(cap,left,spin){
  const c=cyl.getContext('2d');c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,84,84);c.translate(-920,-760);
  if(cap===6){c.translate(962,801.5);c.rotate(spin);c.translate(-962,-801.5);
    HOLES.forEach(([x,y],i)=>{if(i>=left){disc(c,x,y,7.6,'#2a1a0e',1.4);disc(c,x,y+1.5,4.5,'#140a04',0)}});return}
  disc(c,962,801.5,31,'#8a6a42',1.5);
  const r=cap>6?4.4:cap===1?12:7.5,R0=cap===1?0:cap>6?23:19;
  for(let i=0;i<cap;i++){const a=-Math.PI/2+i/cap*Math.PI*2+spin,x=962+Math.cos(a)*R0,y=801.5+Math.sin(a)*R0;disc(c,x,y,r,'#2a1a0e',1);if(i<left){disc(c,x,y,r*.82,'#d8a83c',0);disc(c,x,y,r*.34,'#f6dc8c',.8)}}
}

/* ----- fitting and refreshing ----- */
function fit(){const ms=clamp(Math.min(innerWidth/1080,innerHeight/720),.62,1.35);document.documentElement.style.setProperty('--ms',ms.toFixed(3));
  window.HUD_TOP=document.querySelector('.touch')?0:136*ms;for(const k in last)delete last[k]}
addEventListener('resize',fit);fit();
document.fonts?.load("700 16px HudCond").then(fit);document.fonts?.load("700 16px HudSerif").then(fit);
let on=null;
function mode(){
  const want=!document.querySelector('.touch');if(want===on)return;on=want;
  document.body.classList.toggle('mock',on);(on?BL:mapHome).appendChild(map_);for(const k in last)delete last[k];
}
const _mapPlain=watchMap;watchMap=function(){
  const t=performance.now();if(t-mapAt<60)return;mapAt=t;
  if(on){mapMock();searchMark(2.35)}else _mapPlain();
};
let mapAt=0;
let spin=0;
const _hudMock=hud;hud=function(){
  mode();_hudMock();if(!on)return;
  const o=$('obj'),say=s=>s.toUpperCase();
  task(say(o.querySelector('b').textContent));
  write('t3',tSub,`${Math.round(dist(P,objective().at)*3)}m AWAY · TNT ×${P.dyn}`);
  const h=time|0,m=(time*60|0)%1440;
  write('sign',tSign,`${placeName().toUpperCase()} · ${h%12||12}:${String(m%60).padStart(2,'0')} ${h<12?'AM':'PM'} · ${temperature()}°F`);
  set('h',Math.round(m%720/2),turn(hands,'#mH',576,77));set('m',(m%60)*6,turn(hands,'#mM',576,77));
  set('tt',Math.round(clamp((temperature()-55)*2.6,-130,130)),turn(hands,'#mT',632,62));
  const hot=P.wanted>0;
  set('hot',hot,v=>{for(const e of[p1,p2,p3,p4])e.classList.toggle('hot',v)});
  write('p1',p1,hot?'':'NO');write('p2',p2,hot?'WANTED':'BOUNTY');write('p3',p3,`$${(P.wanted||0).toFixed(2)}`);
  write('p4',p4,hot?'DEAD OR ALIVE':P.loose?'MASKED RIDER SOUGHT':'A FREE CITIZEN');
  set('mask',!!P.mask,v=>mask.style.display=v?'':'none');
  core('hp',P.hp/P.maxHp,P.hCore/100);core('st',P.st/100,P.sCore/100);core('fo',P.fo/100,P.dCore/100);
  core('horse',P.nohorse?0:P.hhp/100,P.nohorse?0:.35+P.bond/500);
  level(hpL,P.hp/P.maxHp);level(stL,P.st/100);
  const hpv=Math.max(0,Math.ceil(P.hp/P.maxHp*100));write('hpn',hpN,String(hpv));write('stn',stN,String(Math.max(0,Math.round(P.st))));
  set('hpbad',hpv<25,v=>hpN.classList.toggle('bad',v));set('stbad',P.st<20,v=>stN.classList.toggle('bad',v));
  set('fo',Math.round(-135+270*clamp(P.fo/100,0,1)),turn(gauge,'#mN',306,784));
  set('honor',Math.round(clamp(50+P.honor/2,3,97)),v=>thumb.style.left=504+v/100*144-7.5-BC.ox+'px');
  write('cash',tCash,`$${P.money}`);
  const long=owned(lastLong)?lastLong:longGuns()[0];
  other(0,sidearm()===3?3:null);other(1,long===undefined||long===1?null:long);
  const worn=[P.weapon===0||P.weapon===3,longGuns().includes(P.weapon),false,false,false],none=[false,long===undefined,false,!P.tonic,!!P.nohorse];
  set('slots',worn.join()+none.join(),()=>slots.forEach((s,i)=>{s.b.classList.toggle('on',worn[i]);s.b.classList.toggle('no',none[i])}));
  write('tonic',tTonic,P.tonic?'×'+P.tonic:'');
  const max=cap(),reloading=P.reload>0;if(reloading)spin+=.25;else spin=0;
  set('cyl',max+'/'+P.clip+'/'+spin.toFixed(2),()=>rounds(max,P.clip,spin));
  write('name',tName,['CATTLEMAN .45','WINCHESTER 1894','PUMP SHOTGUN','SCHOFIELD .44','ROLLING BLOCK'][P.weapon]);
  set('gun',P.weapon,w=>{gunImg.hidden=w!==0;gunCv.hidden=w===0;if(w)gunOn(gunCv,w)});
  write('clip',tClip,reloading?'RELOADING':`${P.clip} / ${P.ammo}`,reloading?'13px':'19.5px');
  write('cond',tCond,`CONDITION: ${Math.round(100-P.foul)}%`);
  set('dry',!reloading&&!P.clip,v=>tClip.classList.toggle('bad',v));set('foul',100-P.foul<40,v=>tCond.classList.toggle('bad',v));
};
})();
