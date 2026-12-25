'use strict';
/* Sundown Territory: walkers that get round walls, and townsfolk who actually stroll. */

/* nearest open ground to a point */
function openSpot(x,y){
  if(free(x,y,.3))return{x,y};
  for(let r=.4;r<9;r+=.4)for(let a=0;a<6.28;a+=.4/Math.max(1,r*.5)){const u=x+Math.cos(a)*r,v=y+Math.sin(a)*r;if(free(u,v,.3))return{x:u,y:v}}
  return{x,y};
}
function unstick(e){const s=openSpot(e.x,e.y);e.x=s.x;e.y=s.y}

/* buildings went up after some animals and people were placed: lift them out */
function clearEveryone(){
  for(const list of[folk,PEOPLE,HERDS.filter(a=>a.kind!=='duck'),critters,deer,beasts,foes])for(const e of list){
    if(e.x<0)continue;
    if(!free(e.x,e.y,.25))unstick(e);
    for(const key of['home','base','spot'])if(e[key]&&!free(e[key].x,e[key].y,.3))e[key]=openSpot(e[key].x,e[key].y);
  }
}
clearEveryone();

/* head for the target, keep to one side of an obstacle, and give up on a bad heading */
step=function(e,tx,ty,sp,dt){
  if(!free(e.x,e.y,.2)){unstick(e);return}
  const a=Math.atan2(ty-e.y,tx-e.x),d=sp*dt,side=e._side||(e._side=Math.random()<.5?1:-1);
  let pick=null;
  for(const far of[.35,0]){
    for(const off of[0,.5*side,1*side,1.5*side,2.1*side,-.5*side,-1*side,-1.5*side,-2.1*side]){
      const c=Math.cos(a+off),s=Math.sin(a+off);
      if(free(e.x+c*d,e.y+s*d,.25)&&(!far||free(e.x+c*far,e.y+s*far,.22))){pick=off;break}
    }
    if(pick!==null)break;
  }
  if(pick!==null){
    e.x+=Math.cos(a+pick)*d;e.y+=Math.sin(a+pick)*d;e.face=a+pick;e.walk+=d*4;
    if(pick)e._side=Math.sign(pick);
  }
  /* once a second: did we really get anywhere? */
  e._clock=(e._clock||0)+dt;e._want=(e._want||0)+d;
  if(e._from===undefined)e._from={x:e.x,y:e.y};
  if(e._clock>1){
    if(Math.hypot(e.x-e._from.x,e.y-e._from.y)<e._want*.35){
      e._side=-e._side;e._bad=(e._bad||0)+1;
      if(!e.alert){e.t=0;if(e._bad>1){if(e.home)e.home={x:e.x,y:e.y};if(e.base)e.base={x:e.x,y:e.y};e._bad=0}}
    }else e._bad=0;
    e._clock=e._want=0;e._from={x:e.x,y:e.y};
  }
};

/* townsfolk wander a few steps from their spot, pause, and stop to face you */
const givers=new Set(Object.values(G));
function clearPath(a,x,y){for(let i=1;i<=8;i++)if(!free(a.x+(x-a.x)*i/8,a.y+(y-a.y)*i/8,.27))return false;return true}
const _upN=update;update=function(dt){
  _upN(dt);if(paused)return;
  for(const p of PEOPLE){
    if(p.hidden||p.hp<=0||p.alert||givers.has(p)||p._i!==undefined)continue;
    if(Math.abs(p.x-P.x)>22||Math.abs(p.y-P.y)>22)continue;
    if(dist(p,P)<1.7){p.goal=null;p.rest=1.5;p.face=Math.atan2(P.y-p.y,P.x-p.x);continue}
    if(p.goal){
      p.goalT-=dt;
      if(p.goalT<0||Math.hypot(p.goal.x-p.x,p.goal.y-p.y)<.2){p.goal=null;p.rest=R(1.5,6)}
      else step(p,p.goal.x,p.goal.y,.85,dt);
    }else if((p.rest=(p.rest??R(0,4))-dt)<=0){
      for(let k=0;k<8&&!p.goal;k++){const x=p.spot.x+R(-3,3),y=p.spot.y+R(-3,3);if(clearPath(p,x,y)){p.goal={x,y};p.goalT=7}}
      if(!p.goal)p.rest=2;
    }
  }
};
