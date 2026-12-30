'use strict';
/* Sundown Territory: richer, clearer colour. Every colour is strengthened once, as it is handed to the
   canvas, so ground, buildings, people and sky all change together and nothing is filtered per frame. */
(()=>{
const SEEN=new Map();
function rich(c){
  let out=SEEN.get(c);if(out!==undefined)return out;
  let r,gr,b,a='',m;
  if((m=/^#([0-9a-f]{3,4})$/i.exec(c))){[r,gr,b]=[0,1,2].map(i=>parseInt(m[1][i]+m[1][i],16));if(m[1][3])a=m[1][3]+m[1][3]}
  else if((m=/^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c))){[r,gr,b]=[0,2,4].map(i=>parseInt(m[1].substr(i,2),16));a=m[2]||''}
  else if((m=/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,]+([\d.]+))?\s*\)$/.exec(c))){r=+m[1];gr=+m[2];b=+m[3];if(m[4]!==undefined)a=Math.round(Math.min(1,+m[4])*255).toString(16).padStart(2,'0')}
  else out=c;
  if(out===undefined){
    /* push each channel away from its grey, then lift the middle tones; outlines stay dark */
    const L=.3*r+.59*gr+.11*b,lift=14*Math.max(0,1-Math.abs(L-135)/135);
    out='#'+[r,gr,b].map(v=>Math.round(Math.max(0,Math.min(255,L+(v-L)*1.3+(L-118)*.07+lift))).toString(16).padStart(2,'0')).join('')+a;
  }
  if(SEEN.size>12000)SEEN.clear();SEEN.set(c,out);return out;
}
const P2D=CanvasRenderingContext2D.prototype;
for(const name of['fillStyle','strokeStyle']){
  const d=Object.getOwnPropertyDescriptor(P2D,name);
  Object.defineProperty(P2D,name,{configurable:true,enumerable:true,get:d.get,set(v){d.set.call(this,typeof v==='string'?rich(v):v)}});
}
const stop=CanvasGradient.prototype.addColorStop;
CanvasGradient.prototype.addColorStop=function(at,c){stop.call(this,at,rich(c))};
})();
