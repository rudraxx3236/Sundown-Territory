'use strict';
/* Sundown Territory: fine ground texture, painted once into the cached terrain. */
const _paintTiles=paintTiles;
paintTiles=function(k,cx,cy){
  _paintTiles(k,cx,cy);
  const E=(x,y,rx,ry,f)=>{k.beginPath();k.ellipse(x,y,rx,ry,0,0,7);k.fillStyle=f;k.fill()};
  const L=(c,w,...p)=>{k.strokeStyle=c;k.lineWidth=w;k.lineCap='round';k.beginPath();k.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)k.lineTo(p[i],p[i+1]);k.stroke()};
  for(let y=cy*CH;y<Math.min(N,(cy+1)*CH);y++)for(let x=cx*CH;x<Math.min(N,(cx+1)*CH);x++){
    const t=tileAt(x,y),H=i=>hash(x,y,i+300),at=i=>iso(x+.04+H(i)*.92,y+.04+H(i+97)*.92);
    if(t===5)continue;
    if(t===4){
      const deep=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[2,0],[0,2],[-2,0],[0,-2]].every(([a,b])=>tileAt(x+a,y+b)===4);
      if(deep){const q=iso(x+.5,y+.5);E(q.x,q.y,30,15,'#1d4a6030')}
      for(let i=0;i<3;i++){const q=at(i);L(i?'#9fd0d430':'#14384a38',1,q.x-7,q.y,q.x-2,q.y-1.5,q.x+3,q.y,q.x+8,q.y-1)}
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(tileAt(x+dx,y+dy)===4||tileAt(x+dx,y+dy)===5)continue;
        const a=iso(x+(dx>0?.9:dx<0?.1:0),y+(dy>0?.9:dy<0?.1:0)),b=iso(x+(dx>0?.9:dx<0?.1:1),y+(dy>0?.9:dy<0?.1:1));
        L('#e8f6f066',1.5,a.x,a.y,(a.x+b.x)/2+H(9)*4-2,(a.y+b.y)/2+H(10)*3-1.5,b.x,b.y);
        if(H(dx+2*dy+11)<.35){const q=iso(x+.5+dx*.34,y+.5+dy*.34);for(let i=0;i<6;i++){const u=q.x+i*3-9,h=8+H(i+20)*9;L(i%2?'#5c7a30':'#8aa048',1.4,u,q.y,u+H(i+30)*4-2,q.y-h);if(i%3===0)E(u+H(i+30)*4-2,q.y-h,1.4,3,'#6a3e1e')}}}
      if(H(40)<.05){const q=at(41);E(q.x,q.y,7,3.5,'#4a8a3a');E(q.x-2,q.y-1,3,1.4,'#6cab50');if(H(42)<.5)E(q.x+2,q.y-1,2,1.7,'#f0c0d8')}
      continue;
    }
    /* where land meets water the ground is dark and wet; grass creeps over the edges of bare ground */
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=tileAt(x+dx,y+dy),edge=i=>{const s=.1+H(i)*.8;return iso(x+(dx?(dx>0?.9:.1):s),y+(dy?(dy>0?.9:.1):s))};
      if(n===4&&t!==3){for(let i=0;i<4;i++){const q=edge(210+i+dx*7+dy*13);E(q.x,q.y,11,5,'#3a241430')}for(let i=0;i<3;i++){const q=edge(230+i+dx*5+dy*9);E(q.x,q.y,2.2,1.4,['#8a8070','#a89c88','#6a5e50'][i])}}
      else if(n===2&&(t===0||t===1||t===3))for(let i=0;i<3;i++){const q=edge(250+i*4+dx*3+dy*11);for(let j=0;j<5;j++)L(['#66702e','#8a8c40','#b4ac5a'][j%3],1.2,q.x+j*2-4,q.y+1,q.x+j*2.6-5+H(j+260)*3,q.y-3-H(j+i+265)*4)}}
    if(t===0||t===1){
      if(H(50)<.012){const q=at(51);for(let i=0;i<3;i++)L('#f4d0a02c',1.2,q.x-13+i*2,q.y+i*4,q.x-4+i*2,q.y-2+i*4,q.x+6+i*2,q.y+i*4,q.x+14+i*2,q.y-1+i*4)}
      else if(H(50)>.95){const q=at(52);let px=q.x,py=q.y;for(let i=0;i<5;i++){const nx=px+4+H(i+53)*6,ny=py+H(i+59)*9-4.5;L('#5a2e1470',.9,px,py,nx,ny);L('#f0c89050',.6,px,py+1,nx,ny+1);if(i%2)L('#5a2e1450',.7,nx,ny,nx+H(i+64)*8-4,ny+5);px=nx;py=ny}}
      if(H(69)<.09)for(let i=0;i<2;i++){const q=at(70+i),r=2+H(i+75)*2;E(q.x+1,q.y+1,r,r*.6,'#3a1c0a50');E(q.x,q.y,r,r*.65,['#b08a6a','#8a6248','#d4b08c'][i%3])}
    }else if(t===2){
      for(let i=0;i<9;i++){const q=at(80+i),h=2.5+H(i+90)*4.5;L(['#5f6a2c','#7d8438','#a8a850','#c4b868'][i%4],1,q.x,q.y,q.x+H(i+95)*4-2,q.y-h)}
      if(H(120)<.12){const q=at(121);for(let i=0;i<7;i++){E(q.x+H(i+122)*14-7,q.y+H(i+130)*7-3.5,2.2,1.6,'#4f6a2c');}}
    }else if(t===3){
      for(let i=0;i<(H(139)<.45?1:0);i++){const q=at(140+i),r=1.6+H(i+150)*2;E(q.x+1,q.y+.8,r,r*.55,'#2a140855');E(q.x,q.y,r,r*.6,i%2?'#c9a47c':'#8a684a')}
      if(H(160)<.14){const q=at(161);for(let i=0;i<3;i++){const u=q.x+i*9-9,v=q.y+i*3-3+(i%2)*4;k.strokeStyle='#4a2a1466';k.lineWidth=1.3;k.beginPath();k.ellipse(u,v,2.6,1.9,0,2.6,6.9);k.stroke()}}
    }else if(t===6){
      if(H(170)<.3){const q=at(171);E(q.x,q.y+2,15,5,'#9cb4d040');E(q.x-2,q.y,13,4,'#ffffff90')}
      for(let i=0;i<3;i++){const q=at(172+i);L('#ffffff',.8,q.x-2,q.y,q.x+2,q.y);L('#ffffff',.8,q.x,q.y-2,q.x,q.y+2)}
    }else if(t===7){
      for(let i=0;i<9;i++){const q=at(180+i);E(q.x,q.y,2.5+H(i)*4,1.2+H(i+5)*1.6,['#33452a70','#86955048','#3a2a1a50'][i%3])}
    }else if(t===8){
      for(let i=0;i<3;i++){const q=at(190+i);L(i%2?'#e89a6a55':'#7a2e1a55',1.4,q.x-10,q.y,q.x,q.y+2,q.x+11,q.y-1)}
      if(H(195)<.2){const q=at(196);E(q.x+2,q.y+2,7,3,'#3a100855');E(q.x,q.y,6,4,'#a84e30');E(q.x-1.5,q.y-1.5,3,1.6,'#d87a50')}
    }else if(t===9){for(let i=0;i<8;i++){const q=at(200+i);E(q.x,q.y,2,1.2,'#3a200f70')}}
  }
};
chunks.clear();houses.clear();
