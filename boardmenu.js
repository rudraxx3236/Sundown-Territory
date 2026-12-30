'use strict';
/* Sundown Territory: menus as the sheriff's notice board, from the player's own design picture.
   The pause screen is that board itself; every other menu is pinned up the same way.
   Conversations and the title page keep their own looks. */
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#modal.board,#modal.pboard{background:radial-gradient(ellipse at 50% 45%,#2a160a99,#120804cc)}
body:has(#modal.board) #prompt,body:has(#modal.pboard) #prompt{visibility:hidden}
/* ----- every menu: a framed cork board ----- */
#modal.board #card{box-sizing:border-box;width:min(540px,100%);display:flex;flex-wrap:wrap;justify-content:center;align-content:flex-start;align-items:flex-start;gap:12px 10px;
  padding:0 2px 4px;outline:0!important;border:36px solid transparent;border-image:url(hud/frame.webp) 108 / 36px stretch;border-radius:0;
  background:url(hud/cork.webp) 0 0/70px 104px!important;background-origin:border-box!important;box-shadow:0 18px 40px #000c;color:#3a1e0c;overflow:auto}
#modal.board #card>*{margin:0;max-width:100%}
#modal.board #card>h1,#modal.board #card>h2,#modal.board #card>.sheet,#modal.board #card>p,#modal.board #card>dl,#modal.board #card>div:not(.grid):not(#binds):not(.sheet),#modal.board #card .sub{box-sizing:border-box;border:12px solid transparent;border-image:url(hud/slip.webp) 26 fill / 12px stretch;filter:drop-shadow(0 3px 3px #0007)}
#modal.board #card>h1,#modal.board #card>h2{position:relative;margin:4px 30px 0;padding:0 16px 2px;font:700 25px/1.15 'HudSerif','Zilla Slab',serif;color:#3a1e0c;text-transform:uppercase;letter-spacing:.5px;text-align:center;filter:none}
#modal.board #card>.sheet,#modal.board #card>p,#modal.board #card>dl,#modal.board #card>div:not(.grid):not(#binds):not(.sheet),#modal.board #card .sub{width:100%;padding:0 8px;font-size:15px}
#modal.board #card .sheet>:first-child{margin-top:0}#modal.board #card .sheet>:last-child{margin-bottom:0}
#modal.board #card .sheet p{margin:7px 0}
#modal.board #card button{box-sizing:border-box;position:relative;display:block;flex:0 1 calc(50% - 6px);width:auto;min-height:44px;margin:0;padding:1px 6px 0;
  border:12px solid transparent!important;border-image:url(hud/slip.webp) 26 fill / 12px stretch!important;border-width:12px!important;border-radius:0;background:none;box-shadow:none;outline:0;
  font:700 16px/1.15 'HudCond','Zilla Slab',sans-serif;text-transform:uppercase;letter-spacing:.3px;color:#3a1e0c;cursor:pointer}
#modal.board #card>button:only-of-type{flex-basis:70%}
/* each slip hangs from a brass pin */
#modal.board #card>h1::before,#modal.board #card>h2::before,#modal.board #card button::before{content:'';position:absolute;left:50%;top:-18px;width:17px;height:17px;margin-left:-8px;background:url(hud/pin.webp) 0 0/100% 100%;filter:drop-shadow(0 2px 1px #0008);pointer-events:none}
#modal.board #card button:not(:disabled):hover,#modal.board #card button:not(:disabled):focus-visible{color:#9c1a08;filter:brightness(1.07) drop-shadow(0 4px 4px #0009);translate:0 -1px}
#modal.board #card button:not(:disabled):active{translate:0 1px}
#modal.board #card button:disabled{opacity:.55;cursor:default}
#modal.board #card>.grid,#modal.board #card>#binds{width:100%;gap:10px}
#modal.board #card>dl{display:grid}
#modal.board #card .sub{grid-column:1/-1;margin:4px 0 0;opacity:1;text-align:center;font-size:13px}
#modal.board #card .grid button,#modal.board #card #binds button{min-height:38px;font-size:14px}
#modal.board #card #binds button{display:flex;text-align:left;border-width:9px!important;border-image-width:9px!important}
#modal.board #card #binds button::before,#modal.board #card .grid button::before{width:13px;height:13px;margin-left:-6px;top:-14px}

/* ----- the pause board, exactly as drawn ----- */
#modal.pboard #card{width:auto!important;max-width:none;max-height:100%;padding:8px;border:0!important;outline:0!important;background:none!important;box-shadow:none!important;overflow:auto}
#pb{zoom:var(--gs,1);position:relative;width:453px;height:493px;margin:0 auto;background:url(hud/board.webp) 0 0/100% 100%;filter:drop-shadow(0 14px 18px #000b)}
#pb h2{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
#modal.pboard #card #pb button{position:absolute;display:block;margin:0;padding:3px 0 0;border:0!important;border-radius:4px;background:none;box-shadow:none;outline:0;white-space:nowrap;
  font:700 17.5px/1 'HudCond','Zilla Slab',sans-serif;text-transform:uppercase;color:#3a1e0c;cursor:pointer}
#modal.pboard #card #pb button.go{font-size:25px}
#modal.pboard #card #pb button:hover,#modal.pboard #card #pb button:focus-visible{color:#9c1a08;background:#fff6d455;box-shadow:0 0 0 2px #ffd45a,0 0 12px #ffb428}
#pb .county{position:absolute;left:0;width:100%;top:74px;margin:0;text-align:center;font:700 12px/1.2 'HudCond','Zilla Slab',sans-serif;text-transform:uppercase;color:#3a1e0c;pointer-events:none}
#modal.pboard #card #pb button.low{font-size:14.5px}
#modal.pboard #card #pb p.speed{position:absolute;left:0;width:100%;top:449px;margin:0;text-align:center;font:700 11.5px/1.2 'HudCond','Zilla Slab',sans-serif;color:#2e1808;text-shadow:0 1px 0 #f0cf9c88}
</style>`);

/* where each slip sits on the board: left, top, width, height */
const SLOTS=[
  [/^Back to/,[97,112,256,54],'go'],[/^Map$/,[51,185,97,40]],[/^Journal$/,[175,185,101,40]],[/^Quests$/,[304,185,97,40]],
  [/^Satchel/,[46,242,97,40],'','Satchel'],[/^Story so far/,[161,242,128,40]],[/^Controls$/,[305,242,104,40]],
  [/^Difficulty/,[52,303,177,40]],[/^Volume/,[245,303,133,40]],[/^Sound/,[92,357,107,39]],[/^Main menu/,[248,357,112,39]],
  [/^Full screen/,[30,409,128,37],'low'],[/^Zoom in/,[164,409,72,37],'low'],[/^Zoom out/,[242,409,78,37],'low'],[/^Speed test/,[326,409,97,37],'low','Speed test']];

const fit=()=>$('modal').style.setProperty('--gs',clamp(Math.min(innerWidth/940,(innerHeight-20)/(innerHeight<600?560:800)),.62,1.55).toFixed(3));
addEventListener('resize',fit);

function lay(){
  const c=$('card'),all=[...c.querySelectorAll('button')],speed=[...c.querySelectorAll('p')].find(p=>/^Speed:/.test(p.textContent));
  const board=document.createElement('div');board.id='pb';
  board.innerHTML='<h2>Paused</h2><p class="county">Sundown County · Sheriff\'s Office</p>';
  for(const[re,[x,y,w,h],cls,label]of SLOTS){const b=all.find(b=>re.test(b.textContent));if(!b)continue;
    if(label)b.textContent=label;b.className=cls||'';b.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px`;board.appendChild(b)}
  if(speed){speed.className='speed';board.appendChild(speed)}
  c.innerHTML='';c.append(board);$('prompt').textContent='';
  const m=$('modal');m.classList.remove('board');m.classList.add('pboard');fit();
  board.querySelector('button')?.focus({preventScroll:true});c.scrollTop=0;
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
  const m=$('modal');m.classList.remove('pboard','board');_menuB(h,b);$('prompt').textContent='';
  if(titling||m.classList.contains('talk')||m.classList.contains('title'))return;
  m.classList.add('board');pinUp();
};
const _closeB=close;close=function(){$('modal').classList.remove('pboard','board');_closeB()};
const _titleB=title;title=function(){$('modal').classList.remove('pboard','board');titling=true;try{_titleB()}finally{titling=false}};
const _pauseB=pause;pause=function(){if(testing)return;_pauseB();lay()};
/* the story recap also sits with the journal */
const _journalB=journal;journal=function(){
  _journalB();const b=document.createElement('button');b.textContent='Story so far';b.onclick=storyLog;
  const first=$('card').querySelector('button');first?first.before(b):$('card').appendChild(b);
};
})();
