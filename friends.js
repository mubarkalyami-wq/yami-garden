'use strict';
/* The friends: strolling, playing, chatting. Missions live in missions.js. */
function makeFriends(A){
const{gl,P,R:RIG,nav}=A,$=i=>document.getElementById(i),AR=/[\u0600-\u06FF]/,any=a=>a[Math.random()*a.length|0],rnd=(a,b)=>a+Math.random()*(b-a);
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));let time=0;

/* ---------- who they are ---------- */
const LITTLE_AR={hi:['هلاااا! 👋','هاي! هاي!'],flower:['وردة! 🌸 حلوة!','لي؟ شكراً!'],bunny:['أرنوب! 🐰 نط نط!','وين الأرنب؟'],hug:['حضن! 🤗','ههههه!'],dance:['أرقص! أرقص! 💃','لا لا لااا 🎵'],other:['هاه؟ 😄','يلا نلعب!','كمان! كمان!'],walk:['يلا! 👣'],stay:['طيب… باي باي! 👋']};
const LIST=[
 {id:'peaches',name:'Peaches',col:'#e8906f',little:true,home:[-1.05,56.2],voice:660,buddy:'rosie',hello:'Hiii! Look, my dress goes WHOOSH! 🌸',
  say:{hi:['Hiii! 👋','Helloooo! You came!'],flower:['For meee?! 🌼 Tank you!','Pwetty! I smell it! *sniiiff*'],bunny:['Bunny! Hop hop hop! 🐰','Where bunny? THERE bunny!'],hug:['Big big hug! 🤗','Mmmm. Squeeze!'],dance:['Watch me! Watch meee! 💃','I spin till I dizzy!'],sing:['La la laaa, flower go up! 🎵','🎵 Twirl, twirl, pwetty twirl!'],tickle:['Eee! Not my tummy! 🤭','Hahaha, stop! …Again!'],peek:['Where Peaches go? …HERE! 🙈','You not see me! Boo!'],other:['Uh huh! 😊','My shoes are sooo new. 👟','I has a secret. …I forgot it.','You funny!'],walk:['Yay! Walk walk walk! 👣'],stay:['Okay. I guard the daisies! 👋']}},
 {id:'giggles',name:'Giggles',col:'#e5679f',little:true,home:[.15,55.2],voice:760,buddy:'sunny',hello:'Heeheehee! You found me! 😆',
  say:{hi:['HIIII! 😆','Heehee, hi! Hi! HI!'],flower:['Flower! *sniff* ah… ah… ACHOO! 🤧','Hehe, it tickle my nose!'],bunny:['Bunny so FAST! Zooom! 😂','I hop too! Boing!'],hug:['Squishy hug! Hehehe! 🤗','Hug sandwich!'],dance:['WIGGLE WIGGLE! 😆','My hair dance too!'],sing:['🎵 La la… hehe… I forgot!','🎵 Boing boing, bunny song!'],tickle:['HAHAHA no no no YES! 🤣','Ticklish! Super ticklish!'],peek:['BOO! Hahaha! 🙈','I see youuu!'],other:['Hahaha! 😆','Again! Again!','The wind did my hair.','Knock knock! …I forgot the rest. 🤣'],walk:['Run run run! 🏃‍♀️'],stay:['I wait. *giggles* This is waiting?']}},
 {id:'teddy',name:'Teddy',col:'#96284a',little:true,home:[-1.7,54],voice:590,buddy:'ruby',hello:'Hi. I am very serious today. 🧸 …Hehe.',
  say:{hi:['Hi. 🧸','Oh. It’s you! Good.'],flower:['Ooh… soft one. 🌷','One for me, one for my pocket.'],bunny:['Shhh. Bunny is thinking. 🐰','Bunny has no shoes. Why?'],hug:['Teddy hug. The best kind. 🧸','Warm… 🤍'],dance:['I dance quietly. 💃','Left foot. Other left foot.'],sing:['🎵 Sleepy, sleepy, sleepy bear…','🎵 Mmm mmm mmm.'],tickle:['Pfff… hihihi! 🤭','I am serious! …hihihi!'],peek:['I am invisible. 🙈','Boo. Quiet boo.'],other:['Hmm! 🤔','Mine! …okay, share.','Look, my bow. It’s blue.','Cookies are a kind of flower.'],walk:['Okay. Hold my sleeve. 🧸'],stay:['We wait here. 🤍']}},
 {id:'pip',name:'Pip',col:'#7f879c',little:true,home:[1.75,54],voice:520,buddy:'cam',hello:'Oh! Hi hi! Duck? You see duck? 🦆',
  say:{hi:['Hi hi! ✋','Oh! YOU!'],flower:['Ooooh. Flow-wa! 🌻','Mine? Yay! I plant it in my shoe.'],bunny:['Ba-nee! GO GO GO! 🐇','Bunny race! Ready, go!'],hug:['Hug! 🤗','*pat pat pat*'],dance:['Bam bam bam! 🕺','Stomp dance!'],sing:['🎵 Quack quack QUAAACK!','🎵 Ba ba ba BAAA!'],tickle:['Hahaha! No fair! 😂','Hehe, my turn! Tickle YOU!'],peek:['Where Pip? …Pip here! 🙈','BOO! Big boo!'],other:['Da! 👉 A cloud!','Vroom! 🚗','Uh-oh. 😯 …It’s okay.','I am this many! ✋'],walk:['Go go go! 👣'],stay:['Bye bye! Say hi to duck! 👋']}},
 {id:'ruby',name:'Ruby',col:'#c23b3b',home:[-2.25,51.4],voice:400,
  about:'the garden’s self-appointed style critic, with slicked-back hair, a cream top and red nails. Dramatic and hilarious about tiny things, gives every flower a fashion review, names each of her selfies like a painting, and is secretly very soft-hearted',
  hello:'There you are! Quick, tell me the truth. Is this my good side, or are they BOTH my good side? ✨',chips:['Both, obviously','Rate my outfit','Gossip, please'],games:['quiz','rather'],
  lines:['That tulip? Overdressed. Love it. 🌷','I call this one “Woman Avoiding a Bee, Volume Four”.','You look like someone who gets waved at by ducks. That’s a compliment.','The sunflowers are ALL head, no outfit. Iconic.','One more photo. I say that every time. It is never true.']},
 {id:'rosie',name:'Rosie',col:'#c06f92',home:[-.15,51.8],voice:350,
  about:'the keeper of the roses, with long dark hair and an armful of blush roses. Playful and quick, talks to flowers and insists they gossip back, always half in on some harmless prank, winks a lot',
  hello:'Shhh, the roses are gossiping about you. All good things! …Mostly. 🌹',chips:['What did they say?!','Tell me a riddle','Any pranks today?'],games:['riddle','fortune'],
  lines:['That red one told me the daisies snore.','I moved the scarecrow’s hat again. Nobody ever notices. 🤫','A rose never lies. It just exaggerates.','Smell this one. It’s basically a hug.','Careful, the bouquet bites. Kidding! …Kidding.']},
 {id:'sunny',name:'Sunny',col:'#d9972e',home:[2.1,51],voice:430,
  about:'the most relaxed person in the garden, with a messy hair bun, a navy jacket and wide trousers. Throws double peace signs, invents very confident nonsense facts about clouds, and treats napping as a sport',
  hello:'Heyyy! ✌️✌️ That cloud looks exactly like a sandwich. This is going to be a good day.',chips:['Which cloud?','Teach me to relax','Tell me a cloud fact'],games:['rather','rps'],
  lines:['Fun fact: clouds are just sheep that believed in themselves. ☁️','I came third in a napping contest. I was tired.','If you walk slowly enough, it counts as dancing.','✌️ One peace for you, one for the ducks.','The bridge at sunset. That’s it. That’s the plan.']},
 {id:'cam',name:'Yami',col:'#2f333d',home:[1.2,56],voice:190,
  about:'the garden’s cameraman and the one who planted it, in a teal and cream half-zip that says Montreal, with a full beard and a camera always round the neck. Calm, deadpan and very funny, rates everything out of ten like a film critic, claims the butterflies are his assistants, and says "classy mode: on" before anything important',
  hello:'Classy mode: ON. ✨ You just walked in at a perfect angle. 9 out of 10. I kept a point so you have something to dream about.',chips:['📸 Group photo','What gets a 10?','Rate my walk'],games:['pose','rps'],
  lines:['That bee has had three close-ups today. Diva.','I work with butterflies. They are never on time.','Chin up. Shoulders down. Now think about soup. Perfect. 📸','The duck gave me a 6 out of 10. I am still processing it.','People ask if I’ve been to Montreal. The sweater has. We keep separate calendars.','I planted all this. Mostly by accident. Then on purpose.']}
];
let names={};try{names=JSON.parse(SAVE.get('flower-stroll-names')||'{}')||{};if(!SAVE.get('flower-stroll-yami')){delete names.cam;SAVE.set('flower-stroll-names',JSON.stringify(names));SAVE.set('flower-stroll-yami','1')}}catch(e){}
const by={};
LIST.forEach((f,i)=>{Object.assign(f,RIG.rigs[f.id],{name:names[f.id]||f.name,i,x:f.home[0],z:f.home[1],y:0,floor:0,rot:0,seed:i*1.93+.4,pose:'idle',path:null,pi:0,run:false,act:null,emote:null,order:null,follow:false,talkT:0,log:[],tired:0,pace:rnd(.92,1.1),h:RIG.rigs[f.id].rig.h});by[f.id]=f;
  const b=document.createElement('div');b.className='pal';b.style.setProperty('--c',f.col);b.innerHTML='<div class="bub" hidden></div><button class="nametag"></button>';f.el=b;f.bub=b.firstChild;f.tag=b.lastChild;f.tag.onclick=()=>open(f);$('names').appendChild(b)});

/* ---------- places to enjoy ---------- */
const SPOTS=[];
{const s=(kind,x,z,rot,o={})=>SPOTS.push({kind,x,z,rot,...o}),H=Math.PI/2;
 for(const[x,z,r]of[[2.9,43,-H],[-2.9,30,H],[6.4,-53,-.73],[-6.4,-53,.73],[-35.5,36,1.9],[18.6,-4,-H]])s('bench',x,z,r,{w:1.1});
 s('bridge',1.32,.8,H,{w:1.5});s('bridge',-1.32,-2.6,-H,{w:1.5});s('bridge',1.32,4.6,H);
 s('picnic',8.95,47.2,-2.3,{w:1.4,y:.05});s('picnic',7.45,47.1,2.4,{w:1.2,y:.05});s('fountain',-26.7,32,-H,{w:1.3});s('fountain',-31.6,35.1,2.7);s('tree',1.5,-45.4,2.86,{w:1.3});s('tree',-3.4,-46.8,2.1);
 s('swing',SWING.x,SWING.z,SWING.rot,{w:1.6,by:['sunny','ruby','rosie']});s('dance',0,24,Math.PI);s('dance',.4,39,Math.PI,{w:1.4});s('dance',-24,24,2.3);s('dance',24.2,-24,-.8);s('dance',-1,55,0,{w:1.2});s('wisteria',-27,-20.5,-2);s('lantern',0,-27,Math.PI);
 const R=rng(9);PATHS.forEach(({w,p},k)=>{if(k===3)return;let run=R()*4;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);run+=L;if(run<5.5)continue;run=0;const m=[lerp(a[0],b[0],.5),lerp(a[1],b[1],.5)],sd=R()<.5?-1:1,n=[-(b[1]-a[1])/L*sd,(b[0]-a[0])/L*sd],x=m[0]+n[0]*(w/2-.25),z=m[1]+n[1]*(w/2-.25);
   if(Math.hypot(x,z)<60&&Math.hypot(x,z)>15&&nav.free(x,z))s('flowers',x,z,Math.atan2(n[0],n[1]),{w:.5})}});
 /* a flower bed that is thirsty, a tree with a good trunk, and the counter in the bakery */
 for(const f of SPOTS.filter(s=>s.kind==='flowers').filter((_,i)=>i%3===1))s('water',f.x,f.z,f.rot,{w:.75});
 const N=TREES.filter(t=>!t.far&&!/bush|pine/.test(t.kind)&&Math.hypot(t.x,t.z)>16&&Math.hypot(t.x,t.z)<58).map(t=>({t,p:pathDist(t.x,t.z)})).filter(q=>q.p<7).sort((a,b)=>a.p-b.p);let k=0;
 for(const{t}of N){if(k>=11)break;const rad=Math.max(...colliders.filter(c=>Math.hypot(c[0]-t.x,c[1]-t.z)<.1).map(c=>c[2]),.3),n=Array.from({length:12},(_,i)=>i*TAU/12).map(a=>[pathDist(t.x+Math.sin(a)*2,t.z+Math.cos(a)*2),a]).sort((a,b)=>a[0]-b[0]).find(([,a])=>nav.free(t.x+Math.sin(a)*1.5,t.z+Math.cos(a)*1.5));if(!n||SPOTS.some(q=>q.kind==='nap'&&Math.hypot(q.x-t.x,q.z-t.z)<7))continue;s('nap',t.x+Math.sin(n[1])*(rad*.75+.14),t.z+Math.cos(n[1])*(rad*.75+.14),n[1],{w:.62});k++}
 const[bx,bz]=NOOK.bake;s('bake',bx+.30,bz-.35,-H,{w:1.5,by:['rosie','ruby','sunny','cam'],from:[bx-.1,bz-2.5]})}
const LIKE={ruby:{bake:.6,water:.5,nap:.5,flowers:.7,fountain:2,bridge:1.3,wisteria:2},rosie:{water:2.6,bake:2.4,nap:.5,flowers:2.2,bench:.7,swing:1.2},sunny:{nap:3.2,water:.8,bench:1.6,bridge:1.8,picnic:1.5,dance:1.6},cam:{flowers:1.2,bridge:1.6,tree:1.6}};
const DO={bench:{pose:['sit'],sec:[16,30],say:['Ahh. Feet: off duty.','This bench gets it.','Best seat in the garden. 🌷']},bridge:{pose:['gaze'],sec:[12,22],say:['Look, the ducklings! 🦆','The koi are showing off again.','I could stay here all day.']},
  picnic:{pose:['ground'],sec:[18,32],say:['Who ate the big strawberry? 🍓','Cake first. Then more cake.','Tea? Tea!']},fountain:{pose:['gaze','arms','peace'],sec:[10,18],say:['Ooh, splashy! 💦','I made a wish. Not telling.']},
  tree:{pose:['arms','gaze'],sec:[10,18],say:['It’s snowing petals! 🌸','Catch one, it’s good luck!']},swing:{pose:['swing'],sec:[18,30],say:['Wheeee!','Higher! Higher!','I am never getting off this.']},dance:{pose:['dance','twirl','dance_disco','dance_hop'],sec:[8,15],say:['♪ ♫ ♪','This is my song! ♫','Dance break! 💃']},
  wisteria:{pose:['arms','gaze'],sec:[8,16],say:['It smells like purple. 💜','A ceiling made of flowers!']},lantern:{pose:['arms','dance'],sec:[8,14],say:['This path is magic at night. 🏮']},nap:{pose:['nap'],sec:[26,46],say:['Zzz…','Zzz… five more petals…','…mhm… the duck is in charge…','Zzz… no, YOU’RE a cloud…']},water:{pose:['water'],sec:[8,14],say:['Drink up, little ones. 💧','You were thirsty! Sorry, sorry.','One for you. And one for you.','I’m told this one likes jazz.']},bake:{pose:['knead'],sec:[22,38],say:['This dough has opinions.','A pinch of saffron. And a second pinch.','Almost ready! Don’t tell Pip.','Flour on my nose? …On purpose.']},
  flowers:{pose:['smell','pick','smell','arms'],sec:[7,14],say:['Mmm… smells like spring. 🌼','Hello, little flower.','This one waved at me!','So. Many. Colours.']}};
const TALKS=[['sunny','ruby','That cloud is a teapot.','That cloud is WEARING a teapot.'],['cam','ruby','Hold still. Perfect.','I was born still.'],['rosie','cam','The roses want a group photo.','Tell them to line up by height.'],['cam','sunny','You blinked.','I was napping.'],['rosie','sunny','Somebody moved the scarecrow’s hat…','Somebody has great taste.'],['ruby','rosie','Those roses match my nails!','I planned it that way. 🌹'],['ruby','sunny','Race you to the fountain!','I’ll arrive tomorrow. ✌️'],['cam','rosie','The bee missed its cue.','She’s union. It’s her break.'],
  ['giggles','pip','Boo!','AAH! …Again!'],['peaches','teddy','Look, I twirl!','Hmm. Ten points.'],['pip','teddy','Duck!','Where?!'],['giggles','peaches','Hehehe!','Hehehe! …What’s funny?']];
/* longer chats, for two who meet on a path: who starts, who answers, and what they say in turn */
const MEETS=[['cam','sunny','Rate this cloud for me.','Nine. Soft edges, good attitude.','I gave it a seven.','It heard you. Look, it’s leaving.'],['ruby','rosie','Is that a new rose?','It opened this morning. I was there.','Did it say anything?','It asked who does your nails.'],['cam','ruby','I need a serious photo.','I only do serious.','You’re laughing.','Seriously laughing.'],['sunny','rosie','What are you planting?','Hope. And two rows of tulips.','Which one grows faster?','Depends who’s watching.'],['rosie','cam','You stepped on a daisy.','I apologised to it.','And what did it say?','It wants a portrait.'],['ruby','sunny','Did you sleep out here again?','The tree invited me.','You have a leaf in your hair.','It’s a guest.'],['cam','rosie','The bakery smells dangerous.','That’s the date cake.','I’ll guard it. Alone.','Pip said exactly the same thing.'],['sunny','cam','Do you think fish get bored?','They have the best view in the garden.','Of what?','Us.'],['rosie','ruby','Tea later?','Karak, or I’m not coming.','I bought the good cardamom.','I’m already there.'],['ruby','cam','What’s today’s mood?','Golden. Slightly windy. Heroic.','So, the usual.','The usual, but with better light.'],['sunny','ruby','I made a list of things to do today.','It’s blank.','And I’m nearly finished.','I’m so proud of you.'],['cam','sunny','The cat ignored me today.','She ignores everyone.','She looked at you.','We have an understanding. It’s naps.']];
let conv=null,nextMeet=18;
/* two who are free walk up to each other and stop for a word */
function meet(f){const o=any(LIST.filter(q=>q!==f&&!q.little&&!q.path&&!q.follow&&!q.order&&!q.guest&&!q.hidden&&q!==chat&&!q.act?.slid&&Math.hypot(q.x-f.x,q.z-f.z)<30&&MEETS.some(m=>m.includes(f.id)&&m.includes(q.id)))||[]);if(!o)return false;
  let x=(f.x+o.x)/2,z=(f.z+o.z)/2,ok=false;for(let i=0;i<9&&!ok;i++){ok=nav.free(x,z)&&nav.free(x+.6,z)&&nav.free(x-.6,z)&&pathDist(x,z)<2.5;if(!ok){x=lerp(o.x,f.x,.2+i*.08)+rnd(-1.5,1.5);z=lerp(o.z,f.z,.2+i*.08)+rnd(-1.5,1.5)}}if(!ok)return false;
  const l=any(MEETS.filter(m=>m.includes(f.id)&&m.includes(o.id))),a=by[l[0]],b=by[l[1]],c=conv={a,b,l:l.slice(2),i:0,at:0,t:time};nextMeet=time+rnd(35,70);leaveSpot(o);
  [a,b].forEach((q,i)=>{const s=i?1:-1;q.emote=null;q.rest=0;walkTo(q,x+s*.52,z,false,()=>{q.act={pose:'idle',t:time,until:time+60,rot:-s*Math.PI/2,conv:c}})});return true}
function meeting(){const c=conv;if(!c)return;const here=q=>q.act?.conv===c,L=[c.a,c.b];if(L.some(q=>q===chat||q.order||q.follow||q.guest||!here(q)&&!q.path)||time>c.t+40){for(const q of L)if(here(q))q.act.until=0;conv=null;return}
  if(!L.every(here))return;if(!c.at){c.at=time+.5;return}if(time<c.at)return;if(c.i<c.l.length){const q=L[c.i%2];say(q,c.l[c.i],3.2);q.act.pose='talk';L[1-c.i%2].act.pose=any(['idle','think','idle']);c.i++;c.at=time+3.5}
  else if(c.i===c.l.length){for(const q of L){q.act.pose=any(['laugh','laugh','wave']);q.act.until=time+2.4}conv=null}}
let nextTalk=6;

/* ---------- moving ---------- */
function keepOut(f,nx,nz){
  for(const[ox,oz,rad]of colliders){const dx=nx-ox,dz=nz-oz,d=Math.hypot(dx,dz),m=rad+.2;if(d<m&&d>1e-4){nx=ox+dx/d*m;nz=oz+dz/d*m}}
  const r=Math.hypot(nx,nz);if(r<13.95&&Math.abs(nx)>1.38){if(Math.abs(f.x)<=1.44)nx=clamp(nx,-1.38,1.38);else{nx*=13.95/r;nz*=13.95/r}}
  if(r>BOUND){nx*=BOUND/r;nz*=BOUND/r}f.x=nx;f.z=nz}
function walkTo(f,x,z,run=false,then=null){f.path=Math.hypot(x-f.x,z-f.z)<2.5&&nav.free(x,z)?[[x,z]]:nav.route(f.x,f.z,x,z);f.pi=0;f.run=run;f.then=then;f.stuck=0}
function stepPath(f,dt){
  if(!f.path)return false;const p=f.path[f.pi],dx=p[0]-f.x,dz=p[1]-f.z,d=Math.hypot(dx,dz),last=f.pi===f.path.length-1;
  if(d<(last?.14:.5)||(last&&f.stuck>1)){f.pi++;f.stuck=0;if(f.pi>=f.path.length){f.path=null;const t=f.then;f.then=null;if(t)t();return !!f.path}return true}
  const sp=(f.run?(f.little?2.7:3.5):(f.little?1.35:1.3))*f.pace*(f.hurry||1),v=Math.min(d,sp*dt),ox=f.x,oz=f.z;keepOut(f,f.x+dx/d*v,f.z+dz/d*v);f.phase+=dt*sp*(f.run?(f.little?5.6:3):(f.little?8.4:4.5));
  if(Math.hypot(f.x-ox,f.z-oz)<v*.3){f.stuck+=dt;if(f.stuck>1.6){f.path=null;const t=f.then;f.then=null;if(t)t()}}
  f.face=f.face;f.rot+=turn(Math.atan2(dx,dz)-f.rot)*(1-Math.exp(-dt*9));return true}
function say(f,text,sec=3.2){f.bub.textContent=text;f.bub.hidden=false;f.bubT=time+sec;f.talkT=Math.min(sec*.55,1.6);if(Math.hypot(f.x-P.x,f.z-P.z)<8)A.babble(f.voice,4,.5)}
function emote(f,pose,sec=2.4,expr){f.emote={pose,until:time+sec,expr}}
function leaveSpot(f){if(f.act){if(f.act.spot)f.act.spot.taken=false;if(f.act.slid){f.x=f.act.from[0];f.z=f.act.from[1]}}if(f.going){f.going.taken=false;f.going=null}f.act=null;f.seatY=0;f.onSwing=null;f.chase=null}

/* what to do next, for the grown-ups */
function plan(f){
  if(!conv&&time>nextMeet&&Math.random()<.5&&meet(f))return;
  const near=Math.random()<.62;
  if(f.id==='cam'&&Math.random()<.5){const o=LIST.filter(q=>q!==f&&q.act&&q.act.t<time&&q.act.until>time+7&&Math.hypot(q.x-f.x,q.z-f.z)<34&&!/swing/.test(q.act.pose));
    if(o.length){const q=any(o),a=q.rot,x=q.x+Math.sin(a)*2.5,z=q.z+Math.cos(a)*2.5;if(nav.free(x,z)){walkTo(f,x,z,false,()=>{f.act={pose:'shoot',t:time,until:time+5.5,rot:Math.atan2(q.x-f.x,q.z-f.z),shot:q}});return}}}
  let sum=0;const opt=[];for(const s of SPOTS){if(s.taken||f.last===s||(s.by&&!s.by.includes(f.id)))continue;const df=Math.hypot(s.x-f.x,s.z-f.z),dp=Math.hypot(s.x-P.x,s.z-P.z);let w=(s.w||1)*((LIKE[f.id]||{})[s.kind]||1)/(1+df/13);if(near)w/=(1+dp/8)**1.7;sum+=w;opt.push([w,s])}
  let r=Math.random()*sum,s=opt[0][1];for(const[w,q]of opt){r-=w;if(r<0){s=q;break}}
  f.last=s;s.taken=true;const seat=/bench|swing|nap/.test(s.kind),ax=s.from?s.from[0]:s.x+(seat?Math.sin(s.rot)*1.3:0),az=s.from?s.from[1]:s.z+(seat?Math.cos(s.rot)*1.3:0);
  walkTo(f,ax,az,false,()=>begin(f,s));f.going=s}
function begin(f,s){const d=DO[s.kind];f.going=null;s.taken=true;const act={spot:s,pose:any(d.pose),t:time,until:time+rnd(...d.sec)*1.35,rot:s.rot,say:d.say,sayAt:time+rnd(1.5,5)};
  if(s.kind==='bench'){act.slid=true;act.from=[f.x,f.z];act.to=[s.x+Math.sin(s.rot)*.06,s.z+Math.cos(s.rot)*.06];f.seat=.48}
  if(s.kind==='nap'||s.kind==='bake'){act.slid=true;act.from=[f.x,f.z];act.to=[s.x,s.z]}
  if(s.kind==='swing'){act.slid=true;act.from=[f.x,f.z];act.to=[s.x,s.z];f.seat=SWING.seat;act.swing=true}
  if(s.kind==='picnic')f.seatY=s.y;f.act=act}
/* the little ones play around their grown-up */
const wetNow=()=>(A.G?.W.rain||0)>.3||(A.G?.W.snow||0)>.4;
function play(f,dt){
  const b=by[f.buddy],d=Math.hypot(b.x-f.x,b.z-f.z),far=b.follow||b.order?5:4.2;
  if(d>far+1.5&&!(f.act&&f.act.swing)){leaveSpot(f);if(!f.path||time>f.rethink){f.rethink=time+1.6;const a=b.rot+Math.PI+(f.i-1.5)*.5,x=b.x+Math.sin(a)*1.3,z=b.z+Math.cos(a)*1.3;walkTo(f,x,z,d>7)}return}
  if(f.path||f.act)return;
  const k=Math.random();
  if(k<.12&&!SPOTS.find(s=>s.kind==='swing').taken&&Math.hypot(f.x-SWING.x,f.z-SWING.z)<11){const s=SPOTS.find(q=>q.kind==='swing');s.taken=true;f.going=s;walkTo(f,s.x+Math.sin(s.rot)*1.3,s.z+Math.cos(s.rot)*1.3,true,()=>begin(f,s));return}
  if(k<.42){let n=0;const a0=Math.random()*TAU,fly=wetNow()?null:{c:Math.random()*4|0,net:Math.random()<.6};f.chase=fly;const go=()=>{if(++n>6){f.chase=null;f.act={pose:any(['laugh','jump']),t:time,until:time+2.4};return}const a=a0+n*1.05,x=b.x+Math.sin(a)*2.5,z=b.z+Math.cos(a)*2.5;f.path=[[x,z]];f.pi=0;f.run=true;f.then=go;f.stuck=0};go();if(Math.random()<.5)say(f,any(fly?['Butterflyyy! 🦋','Come back! I just want to say hi!','Nearly! NEARLY!','It winked at me!']:['Wheee!','Zoom zoom!','Can’t catch me!']),2.2);return}
  const a=Math.random()*TAU,r=rnd(1.2,3.2),x=b.x+Math.sin(a)*r,z=b.z+Math.cos(a)*r;if(!nav.free(x,z)){f.act={pose:'idle',t:time,until:time+1};return}
  walkTo(f,x,z,Math.random()<.4,()=>{const p=any(['pick','twirl','jump','ground','dance','clap','peek','point','smell','laugh','wave']);f.act={pose:p,t:time,until:time+rnd(3,7),rot:p==='pick'||p==='smell'||p==='ground'?undefined:null,sayAt:Math.random()<.5?time+1:1e9,say:{pick:['For you! 🌼','A tiny one!'],twirl:['I spiiin!','Whoosh!'],jump:['Boing! Boing!','I almost touched the sky!'],ground:['I sit here now.','Grass is tickly.'],dance:['La la la! 🎵','Wiggle!'],clap:['Yay! 👏'],peek:['Peekaboo! 🙈'],point:['Look! LOOK!','Duck! 🦆','Cloud! ☁️'],smell:['Sniiiff.','ACHOO!'],laugh:['Heehee!','Hahaha!'],wave:['Hiii! 👋']}[p]}})}

const SLOT=[[-.85,3.2],[.9,3.4],[-1.7,4.4],[1.7,4.6],[.1,5],[-.9,6],[1,6.2],[0,7.4]];
const DANCE=[['mix','🎲 A bit of everything'],['ring','🌼 Flower ring'],['hop','🐰 Bunny hop'],['dabke','👏 Dabke line'],['waltz','🌙 Garden waltz'],['train','🚂 Petal train'],['free','🕺 Disco freestyle']],D={kind:null,now:null},SOLO=['dance','dance_disco','dance_hop','dance_dabke'];
const UP=['pip','teddy','giggles','peaches','ruby','rosie','sunny','cam'],RINGO=['ruby','pip','sunny','giggles','cam','teddy','rosie','peaches'],PAIRS=[['ruby','peaches'],['rosie','teddy'],['sunny','giggles'],['cam','pip']];
let chat=null,focusAng=0,leaving=0,busy=false,abort=null,partyT=0,photoing=false;
function update(dt,now){
  time=now;const train=LIST.filter(f=>f.follow),sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
  if(partyT&&time>partyT)stopParty();
  const beat=A.beat();choreo(beat);
  for(const f of LIST){f.beat=beat;if(f.guest){f.talkT=Math.max(0,f.talkT-dt);if(f.bubT&&time>f.bubT){f.bub.hidden=true;f.bubT=0}continue}
    const dx=P.x-f.x,dz=P.z-f.z,dist=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);let pose='idle',look=false,faceTo=null;f.talkT=Math.max(0,f.talkT-dt);
    if(f.emote&&time>f.emote.until)f.emote=null;if(f.bubT&&time>f.bubT){f.bub.hidden=true;f.bubT=0}
    const seated=f.act&&f.act.slid;
    if(chat===f){pose=seated?(f.act.pose==='nap'?'ground':f.act.pose):f.talkT>0||busy?'talk':'idle';if(!seated)faceTo=ang;look=true;if(seated)f.act.until=Math.max(f.act.until,time+3)}
    else if(f.order){const o=f.order;if(f.act||f.going)leaveSpot(f);if(!o.set){o.set=true;f.path=null;f.then=null;if(o.warp){f.x=o.x;f.z=o.z;o.there=true}else walkTo(f,o.x,o.z,o.run,()=>{o.there=true;if(o.then)o.then()})}
      if(o.dance&&o.to&&!o.there){o.t0=o.t0||time;const d=Math.hypot(o.to[0]-f.x,o.to[1]-f.z);if(d<1.7||time>o.t0+6&&d<4){o.there=true;f.path=null}}
      if(o.there){pose=o.pose||'idle';faceTo=o.rot??ang;look=!o.pose||o.pose==='idle'||o.pose==='talk';if(o.dance&&o.to){f.lead=o.lead;const ox=o.to[0]-f.x,oz=o.to[1]-f.z,d=Math.hypot(ox,oz),q=Math.min(1-Math.exp(-dt*7),d>1e-4?3.4*dt/d:1);if(d>.55){pose='run';f.phase+=dt*9;faceTo=Math.atan2(ox,oz)}keepOut(f,f.x+ox*q,f.z+oz*q)}}}
    else if(f.follow){if(f.act||f.going)leaveSpot(f);const[s,fw]=SLOT[train.indexOf(f)],tx=P.x+sy*fw+cy*s,tz=P.z-cy*fw+sy*s,d=Math.hypot(tx-f.x,tz-f.z);
      if(dist>26){f.x=tx;f.z=tz;f.path=null}
      if(d>(f.path?.25:1.1)){if(!f.path||time>(f.rethink||0)){f.rethink=time+.45;if(d>9)walkTo(f,tx,tz,true);else{f.path=[[tx,tz]];f.pi=0;f.stuck=0;f.then=null}}f.run=d>2.6;f.hurry=d>5?1.75:d>3?1.3:1}else{f.path=null;look=true;faceTo=ang}}
    else if(!A.entered()){pose=Math.sin(now*.5+f.seed*2)>.35?'wave':'idle';look=true;faceTo=ang}
    else if(f.act){const a=f.act;pose=a.pose;f.hurry=1;if(a.rot===null)faceTo=ang;else if(a.rot!==undefined)faceTo=a.rot;look=/idle|wave|gaze|ground|sit|clap/.test(pose)&&dist<5;
      if(time>a.sayAt&&a.say){a.sayAt=time+rnd(9,16);if(dist<16)say(f,any(a.say))}
      if(a.shot){const q=a.shot;if(!a.call&&time>a.t+.9){a.call=1;say(f,any(['Chin up… perfect. 📸','Classy mode: on.','Say “cheesecake”!','Hold it… hold it…']))}if(a.call===1&&time>a.t+2.6){a.call=2;A.shutter(dist);A.sparkle(f.x+Math.sin(f.rot)*.4,1.5,f.z+Math.cos(f.rot)*.4,6,true);if(!q.act?.slid&&q!==chat)emote(q,any(['peace','jump','laugh','wave']),2.2);say(q,any(['Did I blink?!','Cheeese!','Again! Again!','My good side!']),2.4)}}
      if(time>a.until){const again=a.pose;leaveSpot(f);if(!f.little)f.rest=time+rnd(.4,2)}}
    else if(!f.path){f.hurry=1;if(f.little)play(f,dt);else if(time>(f.rest||0))plan(f);look=true}
    else if(f.little)play(f,dt);
    /* walking always wins, except while chatting */
    if(chat!==f&&f.path&&!seated){if(stepPath(f,dt)){pose=f.run?'run':'walk';faceTo=null;look=false}}
    if(f.act&&f.act.slid&&chat!==f||seated){const a=f.act;if(a){f.x+=(a.to[0]-f.x)*(1-Math.exp(-dt*5));f.z+=(a.to[1]-f.z)*(1-Math.exp(-dt*5))}}
    if(f.emote&&pose!=='walk'&&pose!=='run'&&!seated){pose=f.emote.pose;if(/wave|peace|clap|laugh|think|point|hug|jump/.test(pose))faceTo=faceTo??ang}
    f.expr=f.emote&&f.emote.expr!==undefined?f.emote.expr:f.id==='rosie'&&pose==='talk'&&Math.sin(time*.9)>.6?5:undefined;
    if(faceTo!==null)f.rot+=turn(faceTo-f.rot)*(1-Math.exp(-dt*7));
    if(look&&dist<9){const r=turn(ang-f.rot);f.lookY=Math.abs(r)<1.5?clamp(r,-1,1)*.75:0;f.lookP=clamp(Math.atan2(f.h*.92-P.y,dist)*.7,-.4,.3)}else{f.lookY=undefined}
    /* elbow room */
    if(!seated&&!(f.order&&f.order.there)){for(const o of LIST)if(o!==f){const ax=f.x-o.x,az=f.z-o.z,d=Math.hypot(ax,az);if(d<.5&&d>1e-3){keepOut(f,f.x+ax/d*(.5-d)*.3,f.z+az/d*(.5-d)*.3)}}
      if(chat!==f&&dist<.75&&dist>1e-3&&!A.flying())keepOut(f,f.x-dx/dist*(.75-dist)*.5,f.z-dz/dist*(.75-dist)*.5)}
    if(f.act&&f.act.swing){const amp=.42*smooth(0,3,time-f.act.t)*(f.act.until-time<2?Math.max(0,(f.act.until-time)/2):1);f.swingA=Math.sin(time*2.15)*amp;f.onSwing={p:[0,SWING.h,0],a:-f.swingA}}else f.onSwing=null;
    if(f.id==='rosie')f.props[0].show=!f.noFlowers&&!/dance_|swing|hug|peek|hide|nap|knead|water/.test(pose);
    f.floor=A.floorAt(f.x,f.z);f.y=f.floor;f.pose=pose;
  }
  meeting();
  /* small conversations nearby */
  if(time>nextTalk&&!chat){nextTalk=time+rnd(5,10);const c=TALKS.filter(t=>{const a=by[t[0]],b=by[t[1]];return!a.bubT&&!b.bubT&&!a.path&&!b.path&&!a.order&&!b.order&&Math.hypot(a.x-b.x,a.z-b.z)<5&&Math.hypot(a.x-P.x,a.z-P.z)<14});if(c.length){const t=any(c);say(by[t[0]],t[2],3.4);setTimeout(()=>say(by[t[1]],t[3],3.4),1900)}}
}
function poseAll(dt){for(const f of LIST){const d=Math.hypot(f.x-P.x,f.z-P.z);f.far=d;if(d<95)RIG.pose(f,time,dt)}}
function visible(){for(const f of LIST)f.far=Math.hypot(f.x-P.x,f.z-P.z);const fx=Math.sin(P.yaw)*Math.cos(P.pitch),fz=-Math.cos(P.yaw)*Math.cos(P.pitch);return LIST.filter(f=>f.far<95&&((f.x-P.x)*fx+(f.z-P.z)*fz>-2||Math.abs(P.pitch)>.7))}
function labels(VP,W,H){
  const off=chat||photoing||A.place||A.cine||!$('almanac').hidden||!$('book').hidden||!$('fsheet').hidden||!$('map').hidden||!$('journal').hidden||!$('msheet').hidden||!$('polaroid').hidden||!$('album').hidden||$('hud').hidden,placed=[];
  for(const f of[...LIST].sort((a,b)=>a.far-b.far)){let on=false;
    f.tag.hidden=!!f.hidden;if(!off&&(!f.hidden||(f.bubT&&f.far<11))){const p=f.headW||[f.x,f.h,f.z],x=p[0],y=p[1]+.12,z=p[2],w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15],talk=!!f.bubT;
      if(w>.5&&f.far<(talk?18:11)){const X=(VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w,Y=(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w;
        if(Math.abs(X)<.97&&Math.abs(Y)<.88){on=true;const half=talk?78:(f.name.length*7.2+44)/2,hh=talk?58:30,y0=(.5-Y*.5)*H,x2=clamp((X*.5+.5)*W,half+4,W-half-(y0>H-370?74:4));let y2=y0;
          for(let n=0;n<8;n++){const o=placed.find(q=>Math.abs(q[0]-x2)<q[2]+half&&y2>q[1]-q[3]&&y2-hh<q[1]);if(!o)break;y2=o[1]-o[3]-2}
          placed.push([x2,y2,half,hh,f]);f.el.style.transform=`translate(${x2}px,${y2}px) translate(-50%,-100%)`;f.el.style.zIndex=Math.round(100-w*4)}}}
    if(f.el.hidden===on)f.el.hidden=!on;tags=placed;if(on){const t=f.name+(A.missions?.badge(f.id)||' 💬');if(f.tag.textContent!==t)f.tag.textContent=t}}
}
let tags=[];
/* name tags let drags through, so a tap is matched to them here */
function tapTag(x,y){const t=tags.find(q=>!q[4].hidden&&Math.abs(q[0]-x)<q[2]+4&&y<q[1]+6&&y>q[1]-q[3]-6);if(t)open(t[4]);return !!t}
function tap(e,d){let best,near=1e9;for(const f of LIST)for(const k of[.25,.55,.85]){if(f.hidden)continue;const v=[f.x-e[0],f.y+f.h*k-e[1],f.z-e[2]],t=dot(v,d);if(t<.3||t>18)continue;if(Math.hypot(...sub(v,mul(d,t)))<(f.little?.25:.32)+t*.012&&t<near){near=t;best=f}}
  if(best){open(best);return true}return false}

/* ---------- chat ---------- */
const log=$('log');
function bubble(who,text){const d=document.createElement('div');d.className='b '+who;d.dir='auto';d.textContent=text;log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
let live=null,game=null;
const GAME={quiz:'🌷 Which flower am I?',rather:'🤔 Would you rather',riddle:'🧩 Riddle me',fortune:'🌼 Tell my fortune',rps:'✊ Rock paper scissors',pose:'🕺 Pose challenge'};
function chips(list){const f=chat;if(!f)return;const m=A.missions?.chip(f.id);
  const all=list||(f.little?[f.follow?'✋ Wait here':'👣 Walk with me','🙈 Peekaboo','🤭 Tickle','💃 Dance!','🐮 Animal sounds','🎵 Sing','🤗 Hug','🌸 A flower for you','🐰 Bunnies!']:[...(live||f.chips),...f.games.map(g=>GAME[g]),'💃 Dance!',f.follow?'✋ Wait here':'👣 Walk with me']);
  $('chips').textContent='';for(const t of[...(m&&!list?[m]:[]),...all]){const b=document.createElement('button');b.type='button';b.textContent=t;if(t===m)b.className='hot';b.onclick=()=>send(t,true);$('chips').appendChild(b)}$('chips').scrollLeft=0}
function header(){$('dot').style.background=chat.col;$('who').textContent=chat.name+' ✎';$('who').hidden=false;$('rename').hidden=true}
const reach=f=>f.little?1.75:2.35;
function open(f,jump){if(A.place||f.guest)return;A.stand?.();
  if(abort)abort.abort();busy=false;live=null;game=null;chat=f;A.setTour(false);A.setFly(false);for(const i of['fsheet','msheet','album','tag','toast'])$(i).hidden=true;$('hud').hidden=true;
  const sit=f.act&&f.act.slid;focusAng=sit?f.act.rot:Math.atan2(P.x-f.x,P.z-f.z);const R=reach(f);
  if(jump||Math.hypot(P.x-f.x,P.z-f.z)>12){if(!sit)focusAng=[f.rot,f.rot+.8,f.rot-.8,f.rot+1.6,f.rot-1.6,f.rot+Math.PI].find(a=>!colliders.some(c=>Math.hypot(f.x+Math.sin(a)*R*.7-c[0],f.z+Math.cos(a)*R*.7-c[1])<c[2]+.4))??f.rot;
    const fd=$('fade');fd.style.opacity=1;setTimeout(()=>fd.style.opacity=0,300);P.x=f.x+Math.sin(focusAng)*R;P.z=f.z+Math.cos(focusAng)*R;P.y=f.floor+1.4;P.yaw=Math.atan2(f.x-P.x,P.z-f.z)}
  if(!f.log.length)f.log.push({who:'them',text:f.hello});
  log.textContent='';for(const m of f.log.slice(-24))bubble(m.who,m.text);
  header();chips();$('msg').value='';$('chat').hidden=false;log.scrollTop=log.scrollHeight;emote(f,'wave',2.2);f.talkT=1.6;A.babble(f.voice,7)}
function close(){if(!chat)return;if(abort)abort.abort();busy=false;game=null;chat.emote=null;if(chat.act&&!chat.act.slid)chat.act.until=0;chat=null;$('chat').hidden=true;$('hud').hidden=false;$('msg').blur();leaving=.9}
function focus(dt){
  A.zoom(chat?.74:null,dt);
  if(!chat){if(leaving>0){leaving-=dt;P.pitch+=(.02-P.pitch)*(1-Math.exp(-dt*5))}return false}
  const f=chat,R=reach(f),tx=f.x+Math.sin(focusAng)*R,tz=f.z+Math.cos(focusAng)*R,k=1-Math.exp(-dt*5),hy=(f.headW?f.headW[1]:f.h)-(f.little?.16:.2);
  P.x+=(tx-P.x)*k;P.z+=(tz-P.z)*k;P.y+=(Math.max(f.floor+.5,hy+.06)-P.y)*k;
  P.yaw+=turn(Math.atan2(f.x-P.x,P.z-f.z)-P.yaw)*k;P.pitch+=(Math.atan2(hy-(f.little?.2:.3)-P.y,R)-A.fov()*.2-P.pitch)*k;return true}

let sample=null;window.claude?.use?.('sample').then(s=>sample=s).catch(()=>{});
const MOVES={wave:'wave',laugh:'laugh',dance:'dance',jump:'jump',spin:'twirl',think:'think',point:'point',clap:'clap',wow:'wow',peace:'peace',selfie:'selfie',photo:'shoot',heart:'hug',shy:'peek'};
function act(f,name){if(name==='wow'){emote(f,'idle',2.4,4);return}let p=MOVES[name];if(!p)return;if(p==='shoot'&&f.id!=='cam')p='selfie';if(p==='selfie'&&f.id!=='ruby'&&f.id!=='sunny')p='peace';if(f.act&&f.act.slid)return;if(p==='dance')p=any(SOLO);emote(f,p,/dance|twirl/.test(p)?5.5:3)}
/* the live reply carries a little stage direction and three ideas for what to say next */
function parse(t){let m=/^\s*\[(\w+)\]\s*/.exec(t),tag=m&&m[1].toLowerCase();let s=m?t.slice(m[0].length):t.replace(/^\s*\[\w*$/,'');const i=s.search(/\n?\s*IDEAS\s*:/i);let ideas=[];if(i>=0){ideas=s.slice(s.indexOf(':',i)+1).split('|').map(x=>x.replace(/[\n"]/g,' ').trim()).filter(x=>x&&x.length<42).slice(0,3);s=s.slice(0,i)}else s=s.replace(/\n\s*I(D(E(A(S)?)?)?)?$/i,'');return{tag,text:s.trim(),ideas}}
function topic(t){return/(\bhi\b|hello|hey|salam|هلا|مرحب|السلام|هاي)/i.test(t)?'hi':/(flower|rose|🌸|🌼|ورد|زهر)/i.test(t)?'flower':/(bunn|rabbit|🐰|أرنب|ارنب)/i.test(t)?'bunny':/(danc|💃|رقص)/i.test(t)?'dance':/(sing|song|🎵|غن)/i.test(t)?'sing':/(tickl|🤭|دغدغ)/i.test(t)?'tickle':/(peek|boo|🙈)/i.test(t)?'peek':/(hug|love|🤗|حضن|حب)/i.test(t)?'hug':'other'}
const LITTLE_DO={hi:['wave',2.4],flower:['smell',2.4],bunny:['jump',2.8],hug:['hug',2.8],dance:['dance',5],sing:['dance',4],tickle:['laugh',3],peek:['peek',3.6],other:['clap',2]};
function answer(f,text){f.log.push({who:'them',text});f.talkT=Math.min(3.4,.5+text.length*.03);A.babble(f.voice,Math.min(12,3+text.split(' ').length))}
function persona(f){
  const clean=s=>s.replace(/\s+/g,' ').slice(0,24),others=LIST.filter(o=>o!==f).map(o=>`${clean(o.name)} (${o.little?'one of the little ones, talks in tiny funny sentences':o.about.split('.')[0]})`).join('; ');
  const doing=f.act?({bench:'resting on a bench',bridge:'watching the koi from the bridge',picnic:'sitting at the picnic',fountain:'by the fountain',tree:'catching petals under the giant cherry tree',swing:'on the flower swing',dance:'having a dance break',wisteria:'in the wisteria tunnel',lantern:'on the lantern path',flowers:'smelling the flowers',nap:'having a nap against a tree',water:'watering the flowers',bake:'baking in the little bakery'})[f.act.spot?.kind]||'taking photos':'strolling';
  return`You are improvising a made-up cartoon character in a family-friendly storybook garden game. The player is chatting with you.
Character: ${clean(f.name)}, ${f.about}.
Right now: it is ${A.now()} in the ${A.zoneAt(f.x,f.z)}, and you were just ${doing}. ${A.missions?.story()||''}
The garden has: koi pond with an arched bridge, a duck with four ducklings, bunnies, twenty kinds of flowers, a rose garden with a gazebo (west), a fountain in the Moon Garden (south-west), a windmill (south-east), a sunflower field with a scarecrow (east), a cottage with an orange cat (Mikan by default, she can be petted, fed fish, played with, and taken for walks) and a washing line (north-east), a giant cherry tree (north), a wisteria tunnel (north-west), a little tea house by the pond, a rowing boat, a table for building with toy bricks, a dressing corner full of hats, a picnic and a flower swing near the gate.
Friends here: ${others}.
How to be fun: be specific and surprising, commit to silly bits, build on what the player says, tease gently, ask playful questions, mention what the friends or animals are up to, start tiny games or dares inside the garden. No generic compliments, no lecturing.
Rules: reply in the language the player writes in. One to three short sentences. Suitable for young children. No romance or flirting. You are a game character, so never claim to know anything about the player's real life. Plain text.
Format exactly: first a stage direction in square brackets, one of [wave] [laugh] [dance] [jump] [spin] [think] [point] [clap] [wow] [peace] [selfie] [photo] [heart] [shy]. Then your reply. Then a new line starting with IDEAS: and three very short, funny things the player could say back (under six words each, in the player's language), separated by |`}
function messages(f){const out=[{role:'user',content:persona(f)+'\n\nThe player walks up to you.'}];
  for(const m of f.log.slice(0,1).concat(f.log.slice(1).slice(-14))){const role=m.who==='me'?'user':'assistant',last=out[out.length-1];if(last.role===role)last.content+='\n'+m.text;else out.push({role,content:m.text})}return out}
function reply(f,text,o={}){if(chat!==f)return;answer(f,text);bubble('them',text);if(o.do)act(f,o.do);chips(o.chips)}
const later=(f,fn,ms=520)=>{busy=true;setTimeout(()=>{if(chat!==f)return;busy=false;fn()},ms)};

/* ---------- little games inside the chat ---------- */
const RIDDLES=[['I follow the sun all day and never get a tan. Who am I?',['Sunflower','Tulip','A very tall bee'],0],['I only dress up at night, and the moon is my mirror.',['Daisy','Moonflower','Sunny napping'],1],['I say quack, but I am not a doctor.',['The duck','The frog','The scarecrow'],0],['Four arms, always spinning, never dizzy.',['Peaches','The windmill','A confused octopus'],1],['I am purple, I smell like bedtime, and bees adore me.',['Lavender','Iris','A grape in pyjamas'],0],['I stand on water and never get my face wet.',['A koi','The lotus','The bridge'],1],['Ring me all you like, I never make a sound.',['Bluebell','The cottage door','Yami’s phone'],0],['I have thorns, and still everyone wants to hold me.',['Hedgehog','The fence','A rose'],2],['I run all day and never leave the garden.',['The fountain','Giggles','The path'],0],['I wear a hat, guard the field, and I am scared of nothing. Except wind.',['The scarecrow','Yami','The gazebo'],0]];
const RATHER=[['have a duck as your boss','a bee as your alarm clock'],['only whisper forever','only sing forever'],['wear a sunflower as a hat','a lily pad as shoes'],['nap on a cloud','swim in tea'],['speak Bunny','speak Butterfly'],['live in the windmill','live in a giant tulip'],['have petals instead of hair','grass instead of socks'],['be followed by one goose','be judged by one cat']];
const FORTUNE=['A duck will look at you today, and it will mean something. 🦆','You will find a snack in an unexpected pocket.','Great adventures await. Medium adventures are also available.','Someone small will say something very wise. Then sneeze.','Your next cloud will look like a sandwich. Follow it.','Beware of Tuesday. It means well.','You will soon be complimented by a bee. Stay humble. 🐝','A flower is thinking about you right now. The big yellow one.','You will win an argument with a door.','Good luck is coming. It took the scenic path.'];
const QUIZ=[['It is Saturday morning. You are…',['Already dancing','Still asleep','Making snacks']],['Pick a hat:',['Sun hat, enormous','A leaf. Simple.','Crown, obviously']],['A bee lands on you. You…',['Name it','Freeze like a statue','Ask what it charges']]],FLOWER=[['Sunflower 🌻','Loud, tall and impossible to ignore. Everyone turns to look, including the actual sun.'],['Moonflower 🌙','Mysterious. Blooms late. Has never once been on time, and nobody minds.'],['Peony 🌸','Soft, dramatic, slightly too many layers. I respect it deeply.'],['Daisy 🌼','Cheerful in all weather. Would lend you an umbrella and then stand in the rain.']];
const POSES=[['The Flamingo','jump'],['The Mysterious Heir','think'],['The Falling Petal','twirl'],['The Double Peace','peace'],['The Surprised Duck','wow'],['The Superstar','dance']];
const RPS=['✊','✋','✌️'];
function start(f,g){game={g,n:0,me:0,you:0,seen:[]};
  if(g==='riddle'){const i=Math.random()*RIDDLES.length|0;game.q=i;game.seen.push(i);reply(f,'Riddle time! 🧩 '+RIDDLES[i][0],{do:'think',chips:[...RIDDLES[i][1],'🚪 Stop']})}
  else if(g==='rather'){const i=Math.random()*RATHER.length|0;game.q=i;reply(f,`Would you rather ${RATHER[i][0]}, or ${RATHER[i][1]}? Think carefully. The ducks are listening.`,{do:'think',chips:['The first one!','The second one!','Both, I’m greedy','🚪 Stop']})}
  else if(g==='fortune'){reply(f,'Let me ask the daisy… *plucks a petal* … '+any(FORTUNE),{do:'shy',chips:['🌼 Another petal','Is that good?','🚪 Stop']})}
  else if(g==='rps')reply(f,any(['Rock, paper, scissors! First to three. I’ve been training. With a duck.','Oh, you’re brave. First to three!']),{do:'jump',chips:[...RPS,'🚪 Stop']});
  else if(g==='quiz')reply(f,'Three questions. I am never wrong. '+QUIZ[0][0],{do:'think',chips:[...QUIZ[0][1],'🚪 Stop']});
  else if(g==='pose'){game.p=any(POSES);reply(f,`Pose challenge! Do “${game.p[0]}”. Like this. I’ll wait. 📸`,{do:game.p[1],chips:['🕺 I did it!','I fell over','Too shy','🚪 Stop']})}
  else if(g==='animal'){game.a=any(ANIMALS);reply(f,`What does ${game.a[0]} say?`,{do:'think',chips:[...ANIMALS.map(a=>a[1]),'🚪 Stop']})}}
const ANIMALS=[['duck 🦆','Quack!'],['cat 🐱','Meow!'],['frog 🐸','Ribbit!'],['cow 🐮','Moo!'],['bee 🐝','Bzzz!']];
function gameTurn(f,t){const G=game,stop='🚪 Stop';if(t===stop){game=null;reply(f,f.little?any(['Aww. Okay!','Again later?']):any(['Good game. I’ll be bragging about it later.','Fine, I needed a snack break anyway.']),{do:'wave'});return}
  if(G.g==='riddle'){const q=RIDDLES[G.q],ok=t===q[1][q[2]];if(ok)G.n++;if(!ok&&!q[1].includes(t)){game=null;talk(f,t);return}const rest=RIDDLES.map((_,i)=>i).filter(i=>!G.seen.includes(i));if(!rest.length){game=null;reply(f,`That was my last riddle! You got ${G.n}. The roses are impressed.`,{do:'clap'});return}const i=any(rest);G.q=i;G.seen.push(i);if(ok)A.sparkle(f.x,f.y+1.6,f.z,18);
    reply(f,(ok?any(['YES! ','Correct! The roses clapped. ','Too easy for you! ']):`Nope! It was “${q[1][q[2]]}”. `)+`Next: ${RIDDLES[i][0]}`,{do:ok?'clap':'laugh',chips:[...RIDDLES[i][1],stop]})}
  else if(G.g==='rather'){const r=/second/.test(t)?1:/first/.test(t)?0:2,q=RATHER[G.q],line=r===2?'Both?! That’s illegal in at least three gardens.':any([`Really?! ${q[r][0].toUpperCase()+q[r].slice(1)}? Bold. I’m telling Yami.`,`I knew it. You have strong “${q[r]}” energy.`,'Correct answer. There was no correct answer, but still.']);const i=(G.q+1+(Math.random()*(RATHER.length-1)|0))%RATHER.length;G.q=i;
    reply(f,`${line} Okay: ${RATHER[i][0]}, or ${RATHER[i][1]}?`,{do:any(['laugh','wow','clap']),chips:['The first one!','The second one!','Both, I’m greedy',stop]})}
  else if(G.g==='fortune'){if(/good/.test(t))reply(f,'It’s from a daisy, so it’s 60% good and 40% pollen.',{do:'laugh',chips:['🌼 Another petal',stop]});else reply(f,'*plucks another petal* … '+any(FORTUNE),{do:any(['wow','shy','think']),chips:['🌼 Another petal','Is that good?',stop]})}
  else if(G.g==='rps'){const y=RPS.indexOf(t);if(y<0){game=null;talk(f,t);return}const m=Math.random()*3|0,d=(y-m+3)%3;if(d===1)G.you++;else if(d===2)G.me++;const sc=`${G.you} – ${G.me}`;
    if(G.you>2||G.me>2){const w=G.you>2;game=null;if(w)A.sparkle(f.x,f.y+1.6,f.z,26);reply(f,`${RPS[m]} ${w?`${sc}. You win! I demand a rematch, and a biscuit.`:`${sc}. I win! I’d like to thank the duck.`}`,{do:w?'wow':'dance'});return}
    reply(f,`${RPS[m]} ${d===0?any(['Same! We share a brain today.','Tie! Stop reading my mind.']):d===1?any(['Argh! Yours.','Nooo! Lucky.']):any(['HA! Mine.','Boom. Training paid off.'])} (${sc})`,{do:d===1?'think':d===2?'jump':'laugh',chips:[...RPS,stop]})}
  else if(G.g==='quiz'){const k=QUIZ[G.n][1].indexOf(t);if(k<0){game=null;talk(f,t);return}G.you+=k*(G.n+1);G.n++;if(G.n<3)reply(f,any(['Mhm. As I suspected.','Interesting. VERY interesting.','Bold.'])+' '+QUIZ[G.n][0],{do:'think',chips:[...QUIZ[G.n][1],stop]});else{const r=FLOWER[G.you%4];game=null;A.sparkle(f.x,f.y+1.6,f.z,26);reply(f,`You are a ${r[0]}. ${r[1]}`,{do:'point'})}}
  else if(G.g==='pose'){const s=/did/.test(t)?6+(Math.random()*4.9|0):/fell/.test(t)?10:4;G.p=any(POSES);reply(f,(s===10?'You fell over? 10 out of 10. Real art. ':s===4?'Shy is also a pose. 7 out of 10. ':`${Math.min(10,s)} out of 10. ${any(['A butterfly fainted.','Classy.','The scarecrow is taking notes.'])} `)+`Next: “${G.p[0]}”!`,{do:G.p[1],chips:['🕺 I did it!','I fell over','Too shy',stop]})}
  else if(G.g==='animal'){const ok=t===G.a[1],was=G.a;G.a=any(ANIMALS.filter(a=>a!==was));if(ok)A.sparkle(f.x,f.y+1,f.z,14);reply(f,(ok?`YES! ${was[1].toUpperCase()} Hahaha! `:`Nooo, silly! ${was[0]} say ${was[1]} `)+`What does ${G.a[0]} say?`,{do:ok?'jump':'laugh',chips:[...ANIMALS.map(a=>a[1]),stop]})}}

async function talk(f,text){
  if(f.little){later(f,()=>{const k=topic(text),set=(AR.test(text)?LITTLE_AR[k]||LITTLE_AR.other:f.say[k]),d=LITTLE_DO[k];emote(f,d[0],d[1],k==='tickle'?2:undefined);if(k==='flower'||k==='hug')A.sparkle(f.x,f.y+.9,f.z,16);if(k==='sing')A.tune();reply(f,any(set))});return}
  busy=true;const b=bubble('them','…');f.emote=null;let r,note;
  if(sample){const ctl=abort=new AbortController();let acted=false;
    try{const res=await sample(messages(f),{modelTier:'default',cache:false,signal:ctl.signal,onText:({text})=>{if(chat!==f)return;const q=parse(text);if(q.tag&&!acted){acted=true;act(f,q.tag)}if(q.text){b.textContent=q.text;f.talkT=.4;log.scrollTop=log.scrollHeight}}});r=parse(res.text);if(!acted&&r.tag)act(f,r.tag)}
    catch(e){if(ctl.signal.aborted)return;if(e?.code==='not_granted'){sample=null;note='Live chat is off, so your friends are using their built-in lines.'}else if(e?.code==='rate_limited')r={text:'Phew, my jokes need a tiny rest. Ask me again in a bit!',ideas:[]}}}
  else await new Promise(q=>setTimeout(q,450));
  if(chat!==f)return;busy=false;if(!r||!r.text){const k=topic(text);r={text:k==='hi'?any(['Hey hey!','Oh good, it’s you!'])+' '+any(f.lines):any(f.lines.filter(l=>l!==f.lastLine)),ideas:[]};f.lastLine=r.text;act(f,any(['laugh','think','point','clap']))}
  live=r.ideas.length?r.ideas:null;answer(f,r.text);b.textContent=r.text;if(note)bubble('note',note);chips();log.scrollTop=log.scrollHeight}
function send(text,chip){
  const f=chat;text=text.trim();if(!f||!text||busy)return;
  if(chip&&text==='📸 Group photo'){A.photo.group();return}
  f.log.push({who:'me',text});bubble('me',text);
  if(chip&&/^🎯/.test(text)){later(f,()=>{const r=A.missions.accept(f.id);if(r)reply(f,r,{do:'jump',chips:['🚀 Let’s go!']})});return}
  if(text==='🚀 Let’s go!'){close();return}
  if(chip&&/Walk with me|Wait here/.test(text)){f.follow=!f.follow;if(f.act)leaveSpot(f);f.path=null;later(f,()=>reply(f,f.little?any(f.say[f.follow?'walk':'stay']):f.follow?any(['Lead the way! I’ll narrate. 🌷','Finally, an adventure. Slowly though.']):any(['I’ll be here, being fabulous.','Go on! I’ll guard this exact spot.']),{do:f.follow?'jump':'wave'}),300);return}
  if(chip&&text==='💃 Dance!'&&!f.little){later(f,()=>{emote(f,any(SOLO),8);A.tune();reply(f,any(['Oh, we’re doing this. WE ARE DOING THIS. 💃','Nobody look! …Okay, everybody look.','This move is called “the startled heron”.']))},250);return}
  if(chip&&text==='🐮 Animal sounds'){later(f,()=>start(f,'animal'));return}
  const g=chip&&Object.keys(GAME).find(k=>GAME[k]===text)||(chip&&text==='Tell me a riddle'?'riddle':null);if(g){later(f,()=>start(f,g));return}
  if(game){later(f,()=>gameTurn(f,text),420);return}
  talk(f,text)}
const onEnter=(id,fn)=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();fn()}});
const sayIt=()=>{if(busy)return;const t=$('msg').value;$('msg').value='';send(t,false)};
$('send').onclick=sayIt;$('send').addEventListener('pointerdown',e=>e.preventDefault());onEnter('msg',sayIt);$('chatx').onclick=close;
$('who').onclick=()=>{$('who').hidden=true;$('rename').hidden=false;$('newname').value=chat.name;$('newname').focus();$('newname').select()};
const renameIt=()=>{const v=$('newname').value.trim().slice(0,20);if(v&&chat){chat.name=v;names[chat.id]=v;try{SAVE.set('flower-stroll-names',JSON.stringify(names))}catch(_){}}header()};
$('renameok').onclick=renameIt;onEnter('newname',renameIt);
if(window.visualViewport){const fit=()=>{const gap=Math.max(0,innerHeight-visualViewport.height-visualViewport.offsetTop),c=$('chat');c.style.bottom=gap+'px';c.style.height=gap>120?Math.round(visualViewport.height*.6)+'px':''};visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit)}

/* ---------- friends list ---------- */
function sheet(){const box=$('flist');box.textContent='';for(const f of LIST){const b=document.createElement('button'),i=document.createElement('i');i.style.background=f.col;b.append(i,f.name+(f.follow?' 👣':''));b.onclick=()=>{if(f.hidden){A.toast('Shh! They’re hiding.');return}open(f,true)};box.appendChild(b)}
  $('together').textContent=LIST.every(f=>f.follow)?'✋ Everyone, explore!':'👣 Everyone, walk with me'}
$('pals').onclick=()=>{$('map').hidden=$('journal').hidden=$('msheet').hidden=true;sheet();$('fsheet').hidden=!$('fsheet').hidden};$('closef').onclick=()=>$('fsheet').hidden=true;
$('together').onclick=()=>{const on=!LIST.every(f=>f.follow);for(const f of LIST){f.follow=on;f.path=null;leaveSpot(f)}$('fsheet').hidden=true;A.setTour(false);A.toast(on?'Everyone is coming with you!':'Off they go to enjoy the garden!')};
$('dance').onclick=()=>{const d=$('dances');d.hidden=!d.hidden;if(!d.hidden)d.scrollIntoView?.({block:'nearest'})};
for(const[id,name]of DANCE){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{$('dances').hidden=true;$('fsheet').hidden=true;start(id)};$('dances').append(b)}
/* a flat open place in front of you, big enough for everyone */
function start(kind){let c=null;for(const d of[5.4,7,4.6,9]){for(const a of[0,.3,-.3,.6,-.6]){const x=P.x+Math.sin(P.yaw+a)*d,z=P.z-Math.cos(P.yaw+a)*d;if(Math.hypot(x,z)>57)continue;let ok=A.nav.free(x,z);for(let i=0;i<10&&ok;i++)ok=A.nav.free(x+Math.sin(i*TAU/10)*2.7,z+Math.cos(i*TAU/10)*2.7);if(ok){c=[x,z];break}}if(c)break}
  c=c||[P.x+Math.sin(P.yaw)*4.2,P.z-Math.cos(P.yaw)*4.2];party(c[0],c[1],kind==='mix'?80:46,2.6,kind)}
/* where everyone stands, beat by beat */
function choreo(b){if(!partyT||!D.kind)return;let k=D.kind;if(k==='mix'){const n=DANCE.length-1;k=DANCE[1+Math.floor(Math.max(0,b-D.b0)/24)%n][0]}
  if(k!==D.now){D.now=k;A.danceNow=k;if(D.kind==='mix')A.toast(DANCE.find(d=>d[0]===k)[1],2200)}
  const{x,z,face}=D,sx=Math.cos(face),sz=-Math.sin(face),fx=Math.sin(face),fz=Math.cos(face);
  const put=(id,px,pz,rot,pose,lead)=>{const o=by[id].order;if(!o||!o.dance)return;o.to=[px,pz];o.rot=rot;o.pose=pose;o.lead=!!lead};
  if(k==='ring'){const q=b%24,a0=(q<12?q:24-q)*.13,r=1.62-.34*Math.max(0,Math.sin(b*TAU/12))**2;RINGO.forEach((id,i)=>{const a=i/8*TAU+a0;put(id,x+Math.sin(a)*r,z+Math.cos(a)*r,a+Math.PI,'dance_ring')})}
  else if(k==='hop'){const q=Math.floor(b/6),t=q+smooth(.0,.35,(b%6)/6),rot=face+(t-1)*Math.PI/2;UP.forEach((id,i)=>{const back=i>3,s=((i%4)-1.5)*(back?.95:.85);put(id,x+sx*s+fx*(back?-.75:.6),z+sz*s+fz*(back?-.75:.6),rot,'dance_hop')})}
  else if(k==='dabke'){const m=.75*Math.sin(b*TAU/24);[...UP].reverse().forEach((id,i)=>{const big=i<4,s=(big?i*.66:4*.66-.06+(i-4)*.54)-2.1+m,c=-.09*(s-m)*(s-m);put(id,x-sx*s+fx*(c+.3),z-sz*s+fz*(c+.3),face,'dance_dabke',i===0)})}
  else if(k==='waltz'){PAIRS.forEach(([g,l],i)=>{const a=i/4*TAU+b*.05,cx=x+Math.sin(a)*1.75,cz=z+Math.cos(a)*1.75,s=b*TAU/9+i;put(g,cx+Math.sin(s)*.27,cz+Math.cos(s)*.27,s+Math.PI,'dance_waltz');put(l,cx-Math.sin(s)*.27,cz-Math.cos(s)*.27,s,'dance_waltz')})}
  else if(k==='train'){const r=2.15;let d=0;UP.forEach((id,i)=>{const a=b*.17-d/r;d+=i<3?.58:i===3?.66:.7;put(id,x+Math.sin(a)*r,z+Math.cos(a)*r,a+Math.PI/2,'dance_train',i===0)})}
  else{const n=Math.floor(b/6);RINGO.forEach((id,i)=>{const a=i/8*TAU+.3,p=['dance_disco','dance','twirl','jump','dance_hop','clap'][(n+i*(n%4===0?0:1))%6];put(id,x+Math.sin(a)*D.r,z+Math.cos(a)*D.r,a+Math.PI,n%4===0?'dance_disco':p)})}}
function stopParty(){partyT=0;D.kind=D.now=null;A.danceNow=null;for(const f of LIST){f.order=null;f.lead=false}A.party(false);A.act('dance')}
function next(){const l=DANCE.slice(1),i=l.findIndex(d=>d[0]===D.now),d=l[(i+1)%l.length];D.kind=d[0];partyT=Math.max(partyT,time+34);A.toast(d[1],2200)}
function party(x,z,sec,r=2.6,kind='free'){Object.assign(D,{x,z,r,kind,now:null,b0:A.beat()+8,face:Math.atan2(P.x-x,P.z-z)});A.setTour(false);partyT=time+sec+4;LIST.forEach((f,i)=>{leaveSpot(f);f.follow=false;f.path=null;f.emote=null;const a=i/8*TAU+.3;let tx=x+Math.sin(a)*r,tz=z+Math.cos(a)*r;const d=Math.hypot(f.x-tx,f.z-tz);if(d>16){const q=P.yaw+Math.PI+(i-3.5)*.25;f.x=P.x-Math.sin(P.yaw+(i-3.5)*.2)*5;f.z=P.z+Math.cos(P.yaw+(i-3.5)*.2)*5;keepOut(f,f.x,f.z)}f.order={x:tx,z:tz,run:true,dance:true,pose:'dance_disco',rot:Math.atan2(x-tx,z-tz)}});A.party(true);if(r<3)A.act('dance','🔄 Next dance',next,1);A.toast(kind==='free'||kind==='mix'?'Dance party! 💃🕺':DANCE.find(d=>d[0]===kind)[1])}

function mapDots(c,S){const s=S/136;for(const f of LIST){if(f.hidden)continue;c.beginPath();c.arc((clamp(f.x,-66,66)+68)*s,(clamp(f.z,-66,66)+68)*s,S*.017,0,TAU);c.fillStyle=f.col;c.fill();c.lineWidth=S*.008;c.strokeStyle='#fff';c.stroke()}}
return{list:LIST,by,update,poseAll,visible,labels,tap,tapTag,focus,open,close,mapDots,say,emote,party,dance:start,nextDance:next,get dancing(){return partyT&&D.kind?D:null},leaveSpot,walkTo,keepOut,send:t=>send(t,true),parse,SPOTS,begin,meet,get conv(){return conv},get chatting(){return!!chat},set photoing(v){photoing=v},get time(){return time}};
}
