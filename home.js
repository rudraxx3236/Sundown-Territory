'use strict';
/* Sundown Territory: the main menu is the painted registry-book picture itself (hud/title.webp),
   with real buttons laid over the four that are painted on its pages. */
const HOME_W=1344,HOME_H=756,SLOT_Y=[384,457,531,604];
let homeArt=null,homeKey='',homeView={k:1,x:0,y:0};
const homePic=new Image();
homePic.onload=()=>{homeKey='';if(sceneOn&&still)paintFront(0)};
homePic.src='hud/title.webp';

/* fill the window, but never crop away the title or the book */
function homeFrame(){
  const w=innerWidth,h=innerHeight,k=Math.min(Math.max(w/HOME_W,h/HOME_H),w/760,h/744);
  return homeView={k,x:w/2-672*k,y:(h-HOME_H*k)/2};
}

function paintFront(ms){
  if(!sceneOn)return;
  if(!still&&ms-sceneLast<40)return requestAnimationFrame(paintFront);
  sceneLast=ms;
  const t=still?0:ms/1000,w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,2),pw=Math.round(w*d),ph=Math.round(h*d);
  if(scene.width!==pw||scene.height!==ph){scene.width=pw;scene.height=ph;homeKey=''}
  const{k,x,y}=homeFrame(),ready=homePic.complete&&homePic.naturalWidth,key=pw+'x'+ph+(ready?'p':'');
  if(key!==homeKey){
    homeKey=key;homeArt=homeArt||document.createElement('canvas');homeArt.width=pw;homeArt.height=ph;
    const a=homeArt.getContext('2d');a.setTransform(d,0,0,d,0,0);a.fillStyle='#24140c';a.fillRect(0,0,w,h);
    if(ready){
      a.imageSmoothingQuality='high';
      /* a window too wide gets a dim copy at the sides; a tall one gets plain sky above and earth below */
      if(x>.5){const c=Math.max(w/HOME_W,h/HOME_H);a.drawImage(homePic,(w-HOME_W*c)/2,(h-HOME_H*c)/2,HOME_W*c,HOME_H*c);a.fillStyle='#1a0e08c8';a.fillRect(0,0,w,h)}
      else if(y>.5){const fill=(y0,y1,c0,c1)=>{const q=a.createLinearGradient(0,y0,0,y1);q.addColorStop(0,c0);q.addColorStop(1,c1);a.fillStyle=q;a.fillRect(0,y0,w,y1-y0)};fill(0,y+1,'#2a1c24','#776070');fill(y+HOME_H*k-1,h,'#6a4228','#24140c')}
      a.drawImage(homePic,x,y,HOME_W*k,HOME_H*k);
    }
  }
  const c=scene.getContext('2d');c.setTransform(1,0,0,1,0,0);c.drawImage(homeArt,0,0);
  c.setTransform(k*d,0,0,k*d,x*d,y*d);c.lineCap='round';
  /* only a little life on top: engine smoke, birds and drifting dust */
  const puff=(px,py,r,a)=>{c.fillStyle=`rgba(244,236,228,${a})`;c.beginPath();c.arc(px,py,r,0,7);c.fill()};
  for(let i=0;i<8;i++){const u=(t*.16+i/8)%1;puff(1140+u*104+Math.sin(i*2.3)*4,300-u*40+Math.sin(t+i)*2,3+u*13,.55*(1-u))}
  c.strokeStyle='#3a2030';c.lineWidth=1.8;
  for(let i=0;i<4;i++){const bx=(t*14+i*37+180)%1500-80,by=104+i*17+Math.sin(t*.8+i)*8,f=Math.sin(t*4+i*1.7)*5;c.beginPath();c.moveTo(bx-8,by-f);c.quadraticCurveTo(bx-3,by-2,bx,by);c.quadraticCurveTo(bx+3,by-2,bx+8,by-f);c.stroke()}
  for(let i=0;i<22;i++){const dx=(hash(i,61,5)*1344+t*(16+i%5*8))%1360-8;if(dx>300&&dx<1040)continue;puff(dx,470+hash(i,62,5)*270+Math.sin(t+i)*4,1+i%3*.6,.18)}
  if(!still)requestAnimationFrame(paintFront);
}

/* ===== the buttons on the pages ===== */
{const s=document.createElement('style');s.textContent=`
#modal.title #card{position:fixed;left:0;top:0;width:${HOME_W}px!important;height:${HOME_H}px;max-width:none;max-height:none;overflow:visible;margin:0;padding:0;background:none!important;border:0!important;outline:0;box-shadow:none;border-radius:0;transform-origin:0 0}
#modal.title #card button.slot{position:absolute;left:519px;width:307px;height:49px;margin:0;padding:0;border:0!important;border-radius:9px;background:transparent;box-shadow:none;color:transparent;text-shadow:none;font-size:0;cursor:pointer}
#modal.title #card button.slot.written{background:url(hud/titlebtn.webp) 0 0/100% 100%;color:#f6dcae;text-shadow:0 2px 1px #2a0e04;font:700 23px/49px 'HudCond','Oswald',sans-serif;letter-spacing:.01em;text-transform:uppercase}
#modal.title #card button.slot:hover,#modal.title #card button.slot:focus-visible{outline:3px solid #ffcf5a;outline-offset:1px;box-shadow:0 0 18px #ffb83a,inset 0 0 22px #ffd27a66}
#modal.title #card button.slot:active{box-shadow:inset 0 3px 10px #0009}
#level{position:absolute;left:519px;width:307px;top:583px;text-align:center;font:700 13px/17px 'HudCond',serif;letter-spacing:.22em;text-transform:uppercase;color:#7a3a18;pointer-events:none}
`;document.head.appendChild(s)}

function homeFit(){
  if(!$('modal').classList.contains('title'))return;
  const{k,x,y}=homeFrame();$('card').style.transform=`translate(${x}px,${y}px) scale(${k})`;
}
addEventListener('resize',homeFit);

/* put the title screen's own buttons on the painted ones */
function homeCard(mine){
  const c=$('card');c.innerHTML='';
  const slot=(b,i,written)=>{b.className='slot'+(written?' written':'');b.style.top=SLOT_Y[i]+'px';c.appendChild(b);return b};
  const make=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;return b};
  const saved=mine.length>1;
  if(saved){
    mine[0].textContent='Resume the trail';slot(mine[0],0);slot(mine[1],1);
  }else{
    /* no saved game yet: the two top buttons get their own words */
    slot(mine[0],0,true);slot(make('How to play',()=>howTo(title)),1,true);
  }
  slot(make(`Difficulty: ${DIFF[P.diff].n}`,()=>{P.diff=(P.diff+1)%3;picked=true;title();[...c.querySelectorAll('button')].find(b=>/^Difficulty/.test(b.textContent)).focus({preventScroll:true})}),2);
  slot(make('Controls',()=>controls(title)),3);
  const level=document.createElement('div');level.id='level';level.textContent=`◆ ${DIFF[P.diff].n} ◆`;c.appendChild(level);
  homeFit();
  if(!c.contains(document.activeElement))c.querySelector('button').focus({preventScroll:true});
}
function howTo(back){
  menu('<h2>How to play</h2><p>Follow the yellow arrow to Mae Holloway to start the story. A ★ marks someone with work. Open the satchel to find the gang camp, traders and strangers.</p>'+help,[['Back',back]]);
}

/* the picture has no room for sound and help, so they sit with the controls when opened from here */
const _controlsHome=controls;controls=function(back){
  _controlsHome(back);
  if(back!==title)return;
  const done=[...$('card').querySelectorAll('button')].pop();
  const add=(l,fn)=>{const b=document.createElement('button');b.textContent=l;b.onclick=fn;done.before(b)};
  add(`Sound: ${P.mute?'off':'on'}`,()=>{P.mute=P.mute?0:1;picked=true;controls(back)});
  add('How to play',()=>howTo(()=>controls(back)));
};

/* the pages' scaling belongs to the title screen only */
const _menuHome=menu;menu=function(h,b){$('card').style.transform='';_menuHome(h,b)};
