'use strict';
/* Sundown Territory: "the name you don't use any more". Five years ago you were Wade Carrick, and you lit
   company fires for Colonel Vane. The last one, at Sweetwater, had a man inside: Tom Holloway, Mae's brother.
   This thread runs through the ten chapters: memories, a photograph, people who know your face, and choices
   about who gets the truth. */
Object.assign(P,{pPhoto:0,pClara:0,pMateo:0,pPage:0,pMae:0});
for(const k of['pPhoto','pClara','pMateo','pPage','pMae']){KEYS.push(k);FRESH[k]=0}

/* a choice, and the scene that follows it */
const pastChoice=(label,effect,steps,then)=>[label,()=>{effect();save();cine(steps,then)}];

/* ----- what comes after each chapter, before it is marked done ----- */
const AFTER=[
  ()=>[sLine('mae','Sit a minute. That\'s my brother\'s chair, but he\'s not using it.'),
    sLine('mae','Tom had a claim over at Sweetwater. Wouldn\'t sell. Five years ago somebody burned it with him inside.',mae),
    sLine('you','...I\'m sorry.'),
    sCard('Sweetwater · 1894','Forty Dollars','A company paper. A can of lamp oil. "Place is empty," the Colonel said. You did not go and look.')],
  ()=>[sLine('nar','A handbill is nailed to the gate. VANE-KERR RAIL AND WATER. FAIR PRICES. PROMPT REMOVAL.',PEN),
    sLine('mae','Same paper they stuck on Tom\'s door. Burn it.'),
    sLine('nar','You know that paper. You used to carry a satchel full of it.')],
  ()=>[sLine('nar','One of the night riders is still breathing. He looks at you a long time.',RANCH),
    sLine('nar','"Carrick?" he says. "Wade Carrick? Crane told us you was dead." Then he is.'),
    sLine('mae','What did he call you?'),
    sLine('you','Fever talk.'),
    sLine('mae','...Come inside. There\'s coffee.')],
  null, /* the strongbox has its own choice, below */
  null,
  ()=>[sLine('nar','A letter is wired to the last stake, addressed in a clerk\'s neat hand.',RANCH),
    sLine('vane','"Mr. Carrick. The company does not forget good service. Your old rate stands. One house. Hers."',RANCH),
    sLine('you','No.'),
    sLine('nar','Nobody is there to hear it. You put the letter in the stove before Mae comes out.')],
  null, /* Clara's question */
  null, /* Mateo's question */
  null  /* Mae's */
];
AFTER[3]=done=>cine([
  sLine('nar','Under the deed in Mae\'s strongbox lies a photograph. Five men in front of a burning house.',RANCH),
  sLine('nar','Crane. Tull. Two you buried yourself. And a young man holding a lamp oil can, looking straight at the camera.'),
  ask('Mae has not opened the box yet.',
    pastChoice('Take the photograph',()=>{P.pPhoto=1},[sLine('nar','It goes inside your shirt. It feels like it is still warm.')],done),
    pastChoice('Leave it for her',()=>{P.pPhoto=2;P.honor+=10},[sLine('nar','You close the lid on your own face and set the box on her table.'),sLine('nar','She will open it when she is ready. You will have to be.')],done))]);
AFTER[6]=done=>cine([
  sLine('clara','One more thing came down that wire. "Carrick is at the Holloway place. Offer him the old rate."',clara),
  sLine('clara','I send other people\'s secrets for a living. I can tell when I\'m looking at one.'),
  ask('Clara waits, her hand beside the key.',
    pastChoice('Tell her the truth',()=>{P.pClara=1;P.honor+=10},[sLine('you','I lit fires for them. One had a man in it. Mae\'s brother.'),sLine('clara','Then she should hear it from you. Not from me, and not from them.'),sLine('clara','I can lose one telegram. I can\'t lose it forever.')],done),
    pastChoice('"Never heard of him"',()=>{P.pClara=2},[sLine('you','Never heard of the man.'),sLine('clara','No. I don\'t suppose he\'d want you to.')],done))]);
AFTER[7]=done=>cine([
  sLine('mateo','Mister. The foreman had your picture. Younger. He spit on it.',mateo),
  sLine('mateo','You was one of them. Wasn\'t you?'),
  ask('The boy does not look away.',
    pastChoice('"I was. Not any more."',()=>{P.pMateo=1;P.honor+=5},[sLine('mateo','Okay.'),sLine('mateo','My pa drank. Then he quit. He said quitting is a thing you do every morning.'),sLine('you','Your pa was right.')],done),
    pastChoice('"That was somebody else."',()=>{P.pMateo=2},[sLine('mateo','He had your ears.'),sLine('nar','Mateo walks a little further from you after that.')],done))]);
AFTER[8]=done=>{
  cine([
    sLine('mae',P.pPhoto===2?'I opened the box. That\'s you holding the can, isn\'t it?'
      :P.pPage===2?'There\'s a line in that ledger. Sweetwater. One dwelling. W. Carrick, forty dollars.'
      :'Crane\'s foreman had a loose tongue. I want to hear it from you: is your name Carrick?',mae),
    sLine('nar','The coffee on the table has gone cold. Her father\'s rifle lies across her knees.'),
    ask('"Did you kill my brother?"',
      pastChoice('Tell her everything',()=>{P.pMae=1;P.honor+=20},[
        sLine('you','I lit it. They said it was empty and I wanted the forty dollars too bad to look.'),
        sLine('mae','...'),
        sLine('mae','I have wanted to shoot that man for five years. I didn\'t think I\'d have fed him first.'),
        sLine('mae','Finish Vane. Then we\'ll see what\'s left of you and me.')],done),
      pastChoice('"I never saw Sweetwater."',()=>{P.pMae=2;P.honor-=15},[
        sLine('mae','All right.'),
        sLine('nar','She sets the rifle down. She does not ask you in again.'),
        sLine('mae','Vane is at the railhead. Go earn your pay.')],done))]);
};
const _doneP=chapterDone;chapterDone=function(c){
  const a=AFTER[c],done=()=>_doneP(c);
  if(!a)return done();
  /* these three hand their own ending on; the rest are simply watched */
  if([3,6,7,8].includes(c))return a(done);
  cine(a(),done);
};

/* she is not so warm with a man she thinks has lied to her */
const _in9=INTRO[9];INTRO[9]=()=>{const a=_in9();if(P.pMae===2)a[a.length-1]=sLine('mae','You needn\'t come back by the house after.');return a};

/* ----- Crane knows your face ----- */
const _out4=OUTRO[4];OUTRO[4]=()=>[..._out4(),
  sLine('crane','Hello, Wade. Thought it was you the moment you didn\'t draw early.',CHAPEL),
  sLine('crane','Kill me and your name dies here. Let me walk, and maybe I get talkative.',CHAPEL)];

/* ----- a page with your name on it ----- */
const _delP=deliver;deliver=function(who){
  if(P.pPage)return _delP(who);
  cine([sLine('nar','Before you hand it over, the ledger falls open. 1894. "Sweetwater, one dwelling. W. Carrick, $40."',who===1?holt:clara),
    ask('One page could come out clean.',
      ['Tear out your page',()=>{P.pPage=1;save();cine([sLine('nar','It tears quietly. Thirty-nine pages are still enough to hang better men than you.')],()=>_delP(who))}],
      ['Leave your name in',()=>{P.pPage=2;P.honor+=15;save();cine([sLine('you','All of it. Mine too.'),sLine(who===1?'holt':'clara',who===1?'You understand I can\'t unread this.':'They\'ll nail yours up with the rest. You know that?'),sLine('you','I know.')],()=>_delP(who))}])]);
};

/* ----- the Colonel's greeting ----- */
const _intP=interaction;interaction=function(){
  const a=_intP();
  if(a&&M&&M.c===9&&M.stage===0&&a.text==='Call out Colonel Vane'){
    const go=a.fn;
    return{text:a.text,fn:()=>cine([sLine('vane','Wade Carrick. My most economical man. Forty dollars a house.',vane),
      sLine('vane',P.pMae===1?'And you told her? How very expensive of you.':'Does the widow know? No? Then we still have something to talk about.',vane),
      sLine('you',P.pMae===1?'She knows. You\'ve got nothing left to sell.':'We\'re done talking.')],go)};
  }
  return a;
};

/* ----- how it ends for you ----- */
const _epiP=epilogue;epilogue=function(){
  const lines=[sCard('Afterwards','The Name You Didn\'t Use','')];
  if(P.pMae===1){
    lines.push(sLine('nar','Mae took you to Sweetwater. There is a chimney standing, and nothing else.',mae),
      sLine('mae','I don\'t forgive you. I might, some year. You can dig while I decide.'),
      sLine('nar','By autumn there was a new roof on Tom\'s claim. She never said who it was for.'));
  }else{
    lines.push(sLine('nar','Mae paid you to the dollar, and counted it into your hand without touching it.',mae),
      sLine('nar','Some evenings her lamp is lit and you ride by. You have not yet found the words to stop.'));
  }
  if(P.pPage===2)lines.push(sLine('nar','A judge read the name Carrick aloud. Mateo, Clara and half a valley stood up to speak for the man who used it.'));
  else if(P.pPage===1)lines.push(sLine('nar','The torn page is still in your boot. Some nights you take it out. You have not burned it.'));
  cine(lines,_epiP);
};

/* ----- the recap remembers ----- */
const _logP=storyLog;storyLog=function(){
  _logP();
  const notes=[P.ch>=1&&'Five years ago, as Wade Carrick, you burned Sweetwater for Vane-Kerr. Tom Holloway was inside.',
    P.pPhoto===1&&'You took the photograph.',P.pPhoto===2&&'You left Mae the photograph.',
    P.pClara===1&&'Clara knows the truth.',P.pClara===2&&'You lied to Clara.',
    P.pMateo===1&&'You were honest with Mateo.',P.pMateo===2&&'Mateo knows you lied.',
    P.pPage===1&&'You tore your page from the ledger.',P.pPage===2&&'Your name stayed in the ledger.',
    P.pMae===1&&'Mae heard it from you.',P.pMae===2&&'You lied to Mae.'].filter(Boolean);
  if(!notes.length)return;
  const p=document.createElement('p');p.innerHTML=`<b>Your past.</b> ${notes.join(' ')}`;
  const back=$('card').querySelector('button');back?back.before(p):$('card').appendChild(p);
};
