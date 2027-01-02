'use strict';
/* Sundown Territory: every menu hangs like the main menu's signboard: timber on two chains, planks for
   choices that turn to parchment when picked, and parchment sheets for the reading.
   Conversations and the title page keep their own looks. */
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#modal.board{background:radial-gradient(ellipse at 50% 45%,#1c0e0688,#0e0603d0)}
body:has(#modal.board) #prompt{visibility:hidden}
#modal.board::before,#modal.board::after{content:'';position:absolute;top:0;height:50%;width:28px;background:var(--chain) repeat-y bottom;pointer-events:none}
#modal.board::before{left:calc(50% - min(230px,40vw))}#modal.board::after{right:calc(50% - min(230px,40vw))}
/* ----- the signboard ----- */
#modal.board #card{position:relative;z-index:1;box-sizing:border-box;width:min(560px,100%);display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;align-items:flex-start;gap:10px 12px;
  padding:16px 22px 22px;background:var(--timber)!important;border:4px solid #2b160b!important;border-image:none!important;border-radius:10px;outline:0!important;
  box-shadow:inset 0 0 0 2px #c58a4a88,inset 0 0 46px #1c0c04cc,0 18px 40px #000c!important;color:#3a1e0c;overflow:auto;scrollbar-width:thin;scrollbar-color:#c58a4a #2b160b}
#modal.board #card>*{margin:0;max-width:100%}
#modal.board #card>h1,#modal.board #card>h2{width:100%;margin:0 0 4px;padding:0 6px 10px;font:400 29px/1.15 'Rye',serif;color:#f6e2ae;text-align:center;letter-spacing:.02em;text-transform:none;
  text-shadow:0 2px 0 #b9853e,0 4px 0 #3a1c0a,0 7px 10px #000a;border:0;background:linear-gradient(90deg,#0000,#e0a85a 30%,#e0a85a 70%,#0000) bottom/100% 2px no-repeat}
#modal.board #card>.sheet,#modal.board #card>p,#modal.board #card>dl,#modal.board #card>div:not(.grid):not(#binds):not(.sheet),#modal.board #card .sub{box-sizing:border-box;width:100%;padding:0 8px;font-size:15px;color:#3a1e0c;
  border:12px solid transparent;border-image:url(hud/slip.webp) 26 fill / 12px stretch;box-shadow:0 4px 8px #0006}
#modal.board #card .sheet>:first-child{margin-top:0}#modal.board #card .sheet>:last-child{margin-bottom:0}
#modal.board #card .sheet p{margin:7px 0}
/* ----- planks ----- */
#modal.board #card button{box-sizing:border-box;position:relative;display:block;flex:0 1 calc(50% - 6px);width:auto;min-height:44px;margin:0;padding:6px 26px;
  font:400 16px/1.2 'Rye',serif;letter-spacing:.02em;text-transform:none;text-align:center;color:#f3ddb0;text-shadow:0 2px 0 #1f0f06;
  background:var(--oldtimber)!important;border:3px solid #241208!important;border-image:none!important;border-radius:6px;box-shadow:inset 0 0 0 1px #c58a4a66,0 5px 10px #0008;outline:0;cursor:pointer;transition:translate .1s ease-out}
#modal.board #card button::before,#modal.board #card button::after{content:'';position:absolute;top:50%;margin-top:-4px;width:8px;height:8px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e8d2a0,#8a6a3c 55%,#2b1a0c);box-shadow:0 1px 2px #000a;pointer-events:none}
#modal.board #card button::before{left:9px}#modal.board #card button::after{right:9px}
#modal.board #card button:not(:disabled):hover,#modal.board #card button:not(:disabled):focus-visible,#modal.board #card button.go{color:#3b1d0c;text-shadow:0 1px 0 #fff6;
  background:url(hud/slip.webp) center/100% 100%!important;border-color:transparent!important;box-shadow:0 6px 9px #0008;translate:0 -1px}
#modal.board #card button:not(:disabled):hover,#modal.board #card button:not(:disabled):focus-visible{color:#8a2414}
#modal.board #card button:not(:disabled):active{translate:0 1px}
#modal.board #card button:disabled{opacity:.45;cursor:default}
#modal.board #card>button:only-of-type{flex-basis:70%}
#modal.board #card>.grid,#modal.board #card>#binds{width:100%;gap:9px}
#modal.board #card>dl{display:grid}
#modal.board #card .sub{grid-column:1/-1;margin:4px 0 0;opacity:1;text-align:center;font-size:13px}
#modal.board #card .grid button,#modal.board #card #binds button{min-height:38px;font-size:14px}
#modal.board #card #binds button{display:flex;align-items:center;text-align:left;font:700 14px/1.15 'HudCond','Zilla Slab',sans-serif;text-transform:uppercase}

/* ----- the pause sign: the same planks, set out in rows ----- */
#modal.board.pause #card{zoom:var(--gs,1);display:grid;grid-template-columns:repeat(12,1fr);gap:11px 10px;width:min(500px,100%);max-height:100%}
#modal.board.pause #card>*{grid-column:span 4}
#modal.board.pause #card button{padding:4px 19px;font-size:14px;white-space:nowrap;min-width:0}
#modal.board.pause::before{left:calc(50% - 205px * var(--gs,1))}#modal.board.pause::after{right:calc(50% - 205px * var(--gs,1))}
#modal.board.pause #card>h2,#modal.board.pause #card>.county,#modal.board.pause #card>button.go,#modal.board.pause #card>p.speed{grid-column:1/-1}
#modal.board.pause #card>button.go{min-height:58px;font-size:23px}
#modal.board.pause #card>button.wide{grid-column:span 6}
#modal.board.pause #card>button.low{grid-column:span 6;min-height:36px;padding:2px 22px;font:700 13.5px/1 'HudCond','Zilla Slab',sans-serif;text-transform:uppercase}
#modal.board #card>p.county,#modal.board #card>p.speed{padding:0;border:0;box-shadow:none;text-align:center;font:700 11.5px/1.3 'HudCond','Zilla Slab',sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#e8c99a}
#modal.board #card>p.county{margin:-8px 0 0}
#modal.board #card>p.speed{letter-spacing:.06em}
</style>`);

/* the pause list, in the order it is hung */
const ROWS=[[/^Back to/,'go'],[/^Map$/],[/^Journal$/],[/^Quests$/],[/^Satchel/,'','Satchel'],[/^Story so far/],[/^Controls$/],
  [/^Difficulty/,'wide'],[/^Volume/,'wide'],[/^Sound/,'wide'],[/^Main menu/,'wide'],
  [/^Full screen/,'low'],[/^Zoom in/,'low'],[/^Zoom out/,'low'],[/^Speed test/,'low','Speed test']];

/* fetch the parchment before the first menu needs it */
new Image().src='hud/slip.webp';

const fit=()=>$('modal').style.setProperty('--gs',clamp(Math.min(innerWidth/560,(innerHeight-16)/520),.6,1.35).toFixed(3));
addEventListener('resize',fit);

function lay(){
  const c=$('card'),all=[...c.querySelectorAll('button')],speed=[...c.querySelectorAll('p')].find(p=>/^Speed:/.test(p.textContent));
  c.innerHTML='<h2>Paused</h2><p class="county">Sundown County · Sheriff\'s Office</p>';
  for(const[re,cls,label]of ROWS){const b=all.find(b=>re.test(b.textContent));if(!b)continue;
    if(label)b.textContent=label;b.className=cls||'';b.style.cssText='';c.appendChild(b)}
  if(speed){speed.className='speed';c.appendChild(speed)}
  $('prompt').textContent='';
  $('modal').classList.add('board','pause');fit();
  c.querySelector('button')?.focus({preventScroll:true});c.scrollTop=0;
}

/* gather a menu's words onto one sheet of paper */
function pinUp(){
  const c=$('card');let sheet=null;
  for(const n of[...c.childNodes]){
    if(n.nodeType===1&&n.matches('h1,h2,button,.grid,#binds')){sheet=null;continue}
    if(n.nodeType===3&&!n.data.trim())continue;
    if(!sheet){sheet=document.createElement('div');sheet.className='sheet';c.insertBefore(sheet,n)}
    sheet.appendChild(n);
  }
}

let titling=false;
const _menuB=menu;menu=function(h,b){
  const m=$('modal');m.classList.remove('pause','board');_menuB(h,b);$('prompt').textContent='';
  if(titling||m.classList.contains('talk')||m.classList.contains('title'))return;
  m.classList.add('board');pinUp();
};
const _closeB=close;close=function(){$('modal').classList.remove('pause','board');_closeB()};
const _titleB=title;title=function(){$('modal').classList.remove('pause','board');titling=true;try{_titleB()}finally{titling=false}};
const _pauseB=pause;pause=function(){if(testing)return;_pauseB();lay()};
/* the story recap also sits with the journal */
const _journalB=journal;journal=function(){
  _journalB();const b=document.createElement('button');b.textContent='Story so far';b.onclick=storyLog;
  const first=$('card').querySelector('button');first?first.before(b):$('card').appendChild(b);
};
})();
