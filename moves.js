'use strict';
/* Sundown Territory: the movements that were missing. Eating and drinking, picking, digging, the knife,
   the throwing arm, the lasso, drawing a gun, casting a line, swinging into the saddle, and animals that fall. */
(()=>{
let cur=null;
/* runs on game time, so a move started from a menu plays when the menu closes */
window.emote=(k,dur)=>{cur={k,dur,t:0};P.emo={k,u:0}};
const STILL=new Set(['pick','dig','stab']);

const after=(key,k,dur)=>orig=>function(...a){const was=P[key];const r=orig.apply(this,a);if(P[key]<was)emote(k,dur);return r};
drink=after('tonic','drink',1.1)(drink);
throwBomb=after('dyn','throw',.6)(throwBomb);
const EAT={meat:['eat',1.5],coffee:['coffee',1.5],smoke:['smoke',2],whisk:['whisk',1.2]};
const _eatM=eat;eat=function(key,...rest){const was=P[key];_eatM(key,...rest);if(P[key]<was&&EAT[key])emote(...EAT[key])};
const _lassoM=lasso;lasso=function(){const open=!paused;_lassoM();if(open&&!P.riding)emote('lasso',.9)};

/* ----- things noticed as they happen ----- */
let seen=null;
const look=()=>({weapon:P.weapon,riding:P.riding,pelts:P.pelts,tre:P.tre,dug:P.dug,fishing:!!fishing});
let hop=null;
const _upM=update;update=function(dt){
  const x=P.x,y=P.y;
  _upM(dt);
  const s=look(),o=seen||s;seen=s;
  if(s.riding!==o.riding)hop={up:s.riding,t:0};
  if(s.weapon!==o.weapon)emote('draw',.35);
  if(s.tre!==o.tre||s.dug!==o.dug)emote('dig',1.6);
  else if(s.pelts>o.pelts&&!P.riding&&!cur)emote('pick',.8);
  if(s.fishing&&!o.fishing)emote('cast',.8);
  if(cur){
    cur.t+=dt;const moved=Math.hypot(P.x-x,P.y-y)>.001;
    if(STILL.has(cur.k)&&moved){if(cur.t<cur.dur*.7){P.x=x;P.y=y;P.vx=P.vy=0}}
    if(cur.t>=cur.dur)cur=null;
  }
  P.emo=cur?{k:cur.k,u:cur.t/cur.dur}:fishing?{k:'fish',u:.5,bite:fishing.bite>0}:null;
  if(!fishing)P.rod=null;
  if(hop&&(hop.t+=dt)>.4)hop=null;
  for(let i=falls.length-1;i>=0;i--)if((falls[i].t+=dt)>14)falls.splice(i,1);
};

/* ----- into the saddle and out of it ----- */
const _manM=drawMan;drawMan=function(e,x,y,coat,hat,seated){
  if(e!==P||!hop)return _manM(e,x,y,coat,hat,seated);
  const u=clamp(hop.t/.4,0,1),arc=Math.sin(u*Math.PI)*11;
  _manM(e,x-(hop.up?(1-u)*11:0),y+(hop.up?(1-u)*17:0)-arc,coat,hat,seated);
};

/* ----- animals go down, and lie where they fell ----- */
const falls=[];
const _hitM=hit;hit=function(e,dmg){
  const deerOne=deer.includes(e),beastOne=beasts.includes(e),alive=e.hp>0;
  _hitM(e,dmg);
  if(!(deerOne||beastOne)||!alive||e.hp>0)return;
  const i=fx.findIndex(f=>f.k==='body'&&f.x===e.x&&f.y===e.y);if(i>=0)fx.splice(i,1);
  /* "alert" keeps it out of the pose cache, which cannot make sharp pictures on a tilt */
  falls.push({a:{...e,hurt:0,alert:true,kick:0},deer:deerOne,t:0,d:Math.random()<.5?-1:1});
};
function drawFall(f){
  const a=f.a,p=iso(a.x,a.y),u=clamp(f.t/.55,0,1),k=u*u,bounce=u===1?Math.max(0,.2-(f.t-.55))*.6:0;
  if(u===1){ell(p.x+f.d*12,p.y+1,22,7,'#5e140c88')}
  g.save();g.globalAlpha=f.t>12?clamp((14-f.t)/2,0,1):1;
  g.translate(p.x,p.y);g.rotate(f.d*(1.5*k-bounce));g.scale(1,1-.12*k);g.translate(-p.x,-p.y);
  (f.deer?drawDeer:drawBeast)(a);g.restore();
}
ITEMS.push((items,depth,vis)=>{for(const f of falls)if(vis(f.a))items.push({k:depth(f.a)-.3,f:()=>drawFall(f)})});
})();
