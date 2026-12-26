'use strict';
/* Sundown Territory: polish for what was already there - gunfights, menus, quests and the map. */

/* ===== gunfighters who use their heads ===== */
function findCover(f){
  for(let i=0;i<24;i++){
    const a=R(0,7),r=R(1.2,5),x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r;
    if(free(x,y,.35)&&!sees({x,y},P)&&clearPath(f,x,y))return{x,y};
  }
}
function foeMove(f,d,see,dt){
  /* one man shouting wakes the others */
  if(!f.called){f.called=true;for(const o of foes)if(o!==f&&!o.alert&&!o.flee&&o.law===f.law&&dist(o,f)<9){o.alert=true;o.cool=R(.9,1.8)}}
  f.think=(f.think??R(.5,2))-dt;
  if(f.cover){
    f.coverT-=dt;
    if(dist(f,f.cover)>.3&&f.coverT>0)return step(f,f.cover.x,f.cover.y,3,dt);
    if((f.wait-=dt)<=0||f.coverT<=0){f.cover=null;f.think=R(2.5,5)}
    return;
  }
  /* hurt men duck behind something solid more readily than fresh ones */
  if(see&&!f.boss&&f.think<=0){
    f.think=R(1.5,3);
    if(Math.random()<(f.hp<f.max*.6?.75:.2)){const c=findCover(f);if(c){f.cover=c;f.coverT=3.5;f.wait=R(.8,1.6);return}}
  }
  if(!see)step(f,P.x,P.y,f.boss?2.8:2.5,dt);
  else if(d>7){
    /* close in from different sides instead of in a single file */
    const side=f.wing??(f.wing=[-.75,0,.75][foes.indexOf(f)%3]),a=Math.atan2(f.y-P.y,f.x-P.x)+side;
    step(f,P.x+Math.cos(a)*5.5,P.y+Math.sin(a)*5.5,f.boss?2.8:2.5,dt);
  }else{
    f.t-=dt;if(f.t<=0){f.t=R(.6,1.8);const a=Math.atan2(P.y-f.y,P.x-f.x)+(Math.random()<.5?1.57:-1.57);f.dx=Math.cos(a);f.dy=Math.sin(a)}
    step(f,f.x+f.dx,f.y+f.dy,1.4,dt);
  }
}
/* a glint over a man's head just before he fires, so you have a moment to dodge */
const _renderPolish=render;render=function(){
  _renderPolish();
  for(const f of foes){
    if(!f.alert||f.flee||f.cover||!(f.cool<.45&&f.cool>0)||dist(f,P)>=10||!sees(f,P))continue;
    const p=iso(f.x,f.y),x=(p.x-cam.x)*Z+W/2,y=(p.y-62-cam.y)*Z+H/2,r=(4+(.45-f.cool)*9)*Z;
    g.save();g.strokeStyle='#ffe36a';g.lineWidth=2;g.beginPath();
    g.moveTo(x-r,y);g.lineTo(x+r,y);g.moveTo(x,y-r);g.lineTo(x,y+r);g.stroke();g.restore();
  }
};

/* ===== menus that fit on the screen ===== */
const menuStyle=document.createElement('style');
menuStyle.textContent='#card .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}#card .grid button{margin:0;padding:9px 6px;font-size:15px}#card .sub{font:700 13px "Zilla Slab",serif;margin:14px 0 0;opacity:.75;text-transform:uppercase;letter-spacing:.06em}';
document.head.appendChild(menuStyle);
/* buttons other than the ones named go two to a row */
function twoColumns(wide){
  const c=$('card'),all=[...c.querySelectorAll('button')],rest=all.filter(b=>!wide.test(b.textContent));
  if(rest.length<2)return;
  const grid=document.createElement('div');grid.className='grid';rest[0].before(grid);grid.append(...rest);
  for(const b of all)if(wide.test(b.textContent)&&!/Back to|Find a/.test(b.textContent))c.appendChild(b);
}
const _menuPolish=menu;menu=function(html,btns){$('card').style.width='';_menuPolish(html,btns)};
const _pausePolish=pause;pause=function(){
  if(testing)return;
  _pausePolish();
  /* the key list lives under Controls; repeating it here pushed every button off the screen */
  $('card').querySelector('dl')?.remove();
  twoColumns(/Back to/);
};
const _satchelPolish=satchel;satchel=function(){_satchelPolish();twoColumns(/Find a|Close/)};

/* ===== the quest log names every job, who has it and where ===== */
const townOf=p=>p.town?.n||(p===G.ore?'Iron Creek':'Sundown');
questLog=function(){
  const on=Q.filter(active),fin=Q.filter(isDone).length;
  const open=Object.keys(G).map(offer).filter(q=>q&&!active(q));
  const state=q=>ready(q)?'return to '+G[q.g].name:q.type==='deliver'?'deliver to '+G[q.to].name:have(q)+'/'+total(q);
  menu(`<h2>Quests</h2><p>${fin} of ${Q.length} done. Choose a job and the yellow arrow will lead you.</p>`,[
    ...on.map(q=>[`${P.track===q.i?'✓ ':''}${q.n}: ${state(q)}`,()=>{P.track=q.i;close()}]),
    ...open.map(q=>{const p=G[q.g];return[`${q.n} · ${p.name}, ${townOf(p)} · $${q.pay}`,()=>{P.markX=p.x;P.markY=p.y+.8;P.way=MINE_AT;close();toast('Marked '+p.name+' on your map')}]}),
    ['Close',close]]);
  const bs=[...$('card').querySelectorAll('button')],head=(t,before)=>{const h=document.createElement('p');h.className='sub';h.textContent=t;before.before(h)};
  if(on.length)head('Your jobs',bs[0]);
  if(open.length)head('Waiting to be taken',bs[on.length]);
};

/* ===== a bigger map with the towns named ===== */
const _bmPolish=bigMap;bigMap=function(){
  _bmPolish();
  const cvs=$('bm'),c=cvs.getContext('2d'),S=864/N;
  $('card').style.width='min(720px,100%)';
  cvs.style.cssText+=';width:min(100%,calc(100vh - 230px));height:auto;aspect-ratio:1;display:block;margin:0 auto';
  const names=()=>{
    c.save();c.font='700 19px "Zilla Slab",serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#f6e9c4';c.fillStyle='#3a1608';c.lineJoin='round';
    for(const t of[{n:'Sundown',x:36,y:36},{n:'Iron Creek',x:94,y:34},...TOWNS]){c.strokeText(t.n,t.x*S,(t.y-14)*S);c.fillText(t.n,t.x*S,(t.y-14)*S)}
    c.restore();
  };
  names();
  const tap=cvs.onclick;if(tap)cvs.onclick=e=>{tap(e);names()};
};
