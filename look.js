'use strict';
/* Sundown Territory: more colour. Paint for the buildings, different skin, trousers and hats for townsfolk. */
/* [wall, roof]: milk paint, barn red, faded blue, sage, ochre, silvered wood, clay, deep green */
const PAINTS=[['#c9bda0','#5a4034'],['#8e4434','#44383a'],['#66808a','#4a3a36'],['#7f8a62','#5c3a2c'],['#b98a48','#4c3428'],['#8b8378','#6a3428'],['#a4664a','#3e444c'],['#57705c','#6e4430']];
const luma=h=>parseInt(h.slice(1,3),16)*.3+parseInt(h.slice(3,5),16)*.6+parseInt(h.slice(5,7),16)*.1;
for(const b of buildings){
  if(['SALOON','CHAPEL','HOLLOWAY','BARN'].includes(b.sign)||luma(b.roof)>150||luma(b.wall)>190)continue; /* landmarks and snowed roofs keep theirs */
  [b.wall,b.roof]=PAINTS[hash(b.x,b.y,402)*PAINTS.length|0];
}
/* people you see in portraits look the same on the street as in the picture */
for(const e of[mae,...Object.values(G)])e.keep=1;
houses.clear();
