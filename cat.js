'use strict';
/* Mikan, the cottage cat. She naps on the bench until you say hello; then she can be petted, fed, played with and taken along. */
function makeCat(A){
const{P,R:RIG,nav,store}=A,F=A.F,N=store.S.notes,$=i=>document.getElementById(i),c=hex,any=a=>a[Math.random()*a.length|0];
const BENCH=[39.5,.5,-40.5],ROT=.2;
const K=c('#3a241e');
/* joints, sculpted in Blender by art/things.py: 0 body 1 head 2-4 tail 5-8 legs 9 open eyes 10 shut eyes 11 curled-up body; then 12 yarn 13 fish */
const it=RIG.item((g,b)=>{
  if(b===0){const d=FOLK.get('cat');for(const k of['p','n','c','m','t'])g[k]=Array.from(d[k]);return}if(b<12)return;
  if(b===12){const y=c('#e2607a');g.ball([0,0,0],[.07,.07,.07],y,{nu:18,nv:14});g.ink=.2;for(let k=0;k<4;k++)g.sweep(Array.from({length:13},(_,i)=>{const a=i/12*TAU,p=[Math.sin(a)*.071,Math.cos(a)*.071,(k-1.5)*.014],q=k*.8;return[p[0]*Math.cos(q)-p[2]*Math.sin(q),p[1],p[0]*Math.sin(q)+p[2]*Math.cos(q)]}),.0045,{ref:p=>p,col:c('#f7a3b0'),n:24,sides:5});g.ink=1;return}
  g.ball([0,.02,0],[.035,.022,.08],c('#7fb2d4'),{nu:16,nv:10,low:c('#eef6fa')});g.sweep([[0,.02,-.07],[0,.022,-.1],[0,.024,-.13]],t=>.01+.03*t,{ref:[1,0,0],flat:.25,col:c('#5c93ba'),n:5,sides:8});g.ink=0;for(const s of[-1,1])g.ball([s*.022,.03,.05],[.006,.007,.006],K,{nu:8,nv:6});g.ink=1},14);
it.low=true;it.on=true;
/* a blanket for your knees, and a stick with a feather on a string */
const rug=RIG.item(g=>{const a=c('#7fb6c9'),b=c('#fff3dc'),r=c('#e8738a');g.surf((u,v)=>{const x=(u-.5)*2,z=(v-.5)*2,e=Math.max(Math.abs(x),Math.abs(z));return[x*.4+.02*Math.sin(z*5),.29+.075*Math.cos((Math.abs(x)-.48)*4.4)-.27*Math.max(0,Math.abs(x)-.74)/.26-.06*Math.max(0,z*-1-.7)+.012*Math.sin(x*11+z*4)*e,-z*.42]},40,26,{col:(u,v)=>{const s=Math.min(u,v,1-u,1-v);return s<.05?r:(Math.floor(u*8)+Math.floor(v*8))%2?a:b}})}),
wand=RIG.item((g,b)=>{if(b===0){g.sweep([[0,0,0],[0,0,.5],[0,0,1]],t=>.011-.005*t,{col:c('#b5794a'),n:4,sides:7});return}if(b===1){g.sweep([[0,0,0],[0,0,1]],.0028,{col:c('#fffaf0'),n:1,sides:4});return}for(let i=0;i<5;i++){const a=(i-2)*.42;g.leaf([[0,0,0],[Math.sin(a)*.07,-.05,.02*(i%2)],[Math.sin(a)*.1,-.17+Math.abs(a)*.05,0]],.032,c(['#ff7aa2','#ffd45e','#7ec4ff','#a5d66a','#c9a3f2'][i]),{ref:[0,0,1]})}g.ball([0,0,0],[.017,.017,.017],c('#f2c14a'),{nu:9,nv:7})},3);
let toy=null;
const C={x:BENCH[0],y:BENCH[1],z:BENCH[2],rot:ROT,pose:'nap',mode:'nap',t:0},J={pitch:0,sit:0,run:0,lean:0,hx:0,hy:0,roll:0,curl:1,down:0,paw:0};
let time=0,path=null,re=0,hop=null,ph=0,open=false,blink=2,shutTill=0,bubT=0,yarn=null,fish=null,love=N.cat_love||0,petN=0,said=0,stepT=0,quiet=0;
const name=()=>N.cat_name||'Mikan',dist=()=>Math.hypot(C.x-P.x,C.z-P.z),headAt=()=>C.pose==='nap'?[C.x+Math.sin(C.rot+.9)*.14,C.y+.14,C.z+Math.cos(C.rot+.9)*.14]:[C.x+Math.sin(C.rot)*.17,C.y+.33,C.z+Math.cos(C.rot)*.17];

/* ---------- her speech bubble and the little card ---------- */
const tag=document.createElement('div');tag.className='pal';tag.style.setProperty('--c','#d98237');tag.style.zIndex=1;const bub=document.createElement('div');bub.className='bub';tag.append(bub);tag.hidden=true;document.body.append(tag);
function talk(s,sec=2.8){bub.textContent=s;bubT=time+sec}
const card=$('kitty');
function hearts(){let h='';for(let i=0;i<5;i++)h+=i<Math.min(5,Math.floor(love/3))?'🧡':'🤍';return h}
function paint(){$('kname').textContent=name();$('khearts').textContent=hearts();$('kcome').textContent=C.mode==='follow'?'🏠 Go home, sleepy':'👣 Come with me'}
function add_(n){const a=Math.floor(love/3);love+=n;N.cat_love=love;store.save();if(Math.floor(love/3)>a&&a<5){A.sparkle(C.x,C.y+.4,C.z,16);if(love>=15)setTimeout(gift,2600)}paint()}
function gift(){talk('Mrow! 🌸',4);A.toast(`${name()} brought you a flower. She picked it herself. 🧡`,5200);A.moments?.got('cat')}
function show(v){open=v;card.hidden=!v;if(v){$('toast').hidden=true;$('act').hidden=true;paint()}}
function hello(){if(A.busy()&&!open)return;A.stand();A.setTour(false);A.setFly(false);show(true);quiet=0;
  if(C.pose==='nap'){wake();talk(any(['Mrrp…?','*big yawn*','Mrow? Oh. You.']));A.meow(.8)}else{talk(any(['Mrow!','Prrp!','Mew?']));A.meow(1)}
  const p=any([F.by.pip,F.by.peaches,F.by.giggles]);if(!p.hidden&&!p.order&&Math.hypot(p.x-C.x,p.z-C.z)<9)setTimeout(()=>F.say(p,p.id==='pip'?'KITTYYY!':p.id==='peaches'?'She looked at ME!':'Heehee! Whiskers!',3),1300)}
function bye(){show(false);if(C.mode==='sit'){C.mode='linger';C.t=time+14}}

/* ---------- getting about ---------- */
function wake(){C.mode='sit';C.pose='sit';shutTill=time+.7}
function jump_(x,y,z,then){const d=Math.hypot(x-C.x,z-C.z);if(d>.05)C.rot=Math.atan2(x-C.x,z-C.z);hop={a:[C.x,C.y,C.z],b:[x,y,z],t:0,d:.42+d*.12,h:.28+Math.max(0,y-C.y)*.5,then}}
function yard(){for(const r of[1.15,1.5,1.9])for(const a of[0,.4,-.4,.8,-.8,1.3,-1.3]){const x=BENCH[0]+Math.sin(ROT+a)*r,z=BENCH[2]+Math.cos(ROT+a)*r;if(nav.free(x,z))return[x,z]}return[BENCH[0]+.3,BENCH[2]+1.4]}
const onBench=()=>Math.hypot(C.x-BENCH[0],C.z-BENCH[2])<.3&&C.y>.3;
function off(then){if(onBench()){const[x,z]=yard();jump_(x,A.floorAt(x,z),z,then)}else then?.()}
const clear=(x,z)=>{const d=Math.hypot(x-C.x,z-C.z),n=Math.ceil(d/.5);for(let i=1;i<n;i++)if(!nav.free(lerp(C.x,x,i/n),lerp(C.z,z,i/n)))return false;return true};
function turn(to,dt,k=9){const d=Math.atan2(Math.sin(to-C.rot),Math.cos(to-C.rot));C.rot+=d*(1-Math.exp(-dt*k));return Math.abs(d)}
/* one step towards a place; true when there */
function walk(x,z,dt,sp,stop=.25){const D=Math.hypot(x-C.x,z-C.z);if(D<stop){path=null;return true}
  if(time>re){re=time+.5;path=clear(x,z)?null:nav.route(C.x,C.z,x,z)}
  let g=[x,z];if(path){while(path.length>1&&Math.hypot(path[0][0]-C.x,path[0][1]-C.z)<.45)path.shift();if(path.length)g=path[0]}
  const d=Math.hypot(g[0]-C.x,g[1]-C.z)||1,m=Math.min(d,sp*dt);turn(Math.atan2(g[0]-C.x,g[1]-C.z),dt,10);C.x+=(g[0]-C.x)/d*m;C.z+=(g[1]-C.z)/d*m;C.y+=(A.floorAt(C.x,C.z)-C.y)*(1-Math.exp(-dt*14));C.pose='walk';C.sp=sp;ph+=dt*(6+sp*3.2);return false}
const front=(r,a=0)=>[P.x+Math.sin(P.yaw+a)*r,P.z-Math.cos(P.yaw+a)*r];
/* somewhere open, where flowers do not hide her */
const spot=(r,side=.5)=>{let best=null,b=1e9;[side,-side,0,side*2,-side*2,Math.PI].forEach((a,i)=>[r,r*.75].forEach((q,j)=>{const p=front(q,a);if(!nav.free(...p))return;const s=A.tall(...p)*1.2+i*.5+j*.3+(i===5?4:0);if(s<b){b=s;best=p}}));return best||[P.x,P.z]};

/* ---------- what you can do together ---------- */
function pet(){quiet=0;if(C.mode==='nap')wake();petN++;shutTill=time+3.2;C.petT=time+3.2;A.purr(3);A.sparkle(...headAt(),7,true);if(petN%4===0&&!onBench()&&C.pose!=='walk'){C.belly=time+4.4;talk('Prrrrr… belly. BELLY.',4)}else talk(any(['Prrrrrr… 🧡','Prrr. Left ear. Yes. There.','*leans in with entire body*','Prrrrr. Continue.','Mrrrp. More.']),3.2);add_(1)}
function feed(){quiet=0;if(C.mode==='nap')wake();if(fish)return;off(()=>{const[x,z]=spot(1.5,.12);fish={x,z,y:A.floorAt(x,z),t:0};C.was=C.mode==='follow'?'follow':'sit';C.mode='eat';talk('MROW?! 🐟',2);A.meow(1.25)})}
function play(){quiet=0;if(C.mode==='nap')wake();if(yarn)return;off(()=>{C.was=C.mode==='follow'?'follow':'sit';C.mode='play';toss(3);talk('!!!',1.6);A.meow(1.3)})}
function toss(n){const[x,z]=spot(3.1,(n%2?-1:1)*.28);yarn={from:[P.x+Math.sin(P.yaw)*.4,P.y-.5,P.z-Math.cos(P.yaw)*.4],x,z,y:A.floorAt(x,z)+.07,t:0,n,roll:0};yarn.p=[...yarn.from]}
function come(){quiet=0;if(C.mode==='follow'){goHome();talk('*yawn* …Good day. Good fish.',3);show(false);return}if(C.mode==='nap')wake();off(()=>{C.mode='follow'});talk('Mrow! 👣',2.4);A.meow(1.1);A.toast(`${name()} is coming with you. Tap her any time.`,4200);add_(1);show(false)}
/* she settles in your lap for as long as you sit still */
function lap(){quiet=0;if(C.mode==='nap')wake();show(false);C.was=C.mode==='follow'?'follow':'linger';off(()=>{const y=A.floorAt(P.x,P.z);A.stand();A.sitAt({x:P.x,z:P.z,y:y+1.02,yaw:P.yaw,pitch:-.72,id:'lap'});C.mode='lap';C.lap=0;C.y0=y;talk('Mrrp?',1.6);A.meow(1.1)})}
const knees=()=>[A.sitting.x+Math.sin(A.sitting.yaw)*.5,C.y0+.36,A.sitting.z-Math.cos(A.sitting.yaw)*.5];
function lapTick(dt){if(A.sitting?.id!=='lap'){rug.hide();const[x,z]=spot(1.3,.5);C.y=Math.max(C.y,.2);jump_(x,A.floorAt(x,z),z,()=>{C.mode=C.was;C.t=time+12});talk('Mrow. …I was comfortable.',2.6);return}
  const k=knees(),r=Math.PI-A.sitting.yaw;rug.put(0,T3(A.sitting.x+Math.sin(A.sitting.yaw)*.46,C.y0,A.sitting.z-Math.cos(A.sitting.yaw)*.46),RY(r),SC(1.08));rug.floor=C.y0;
  if(!C.lap){const[x,z]=[A.sitting.x+Math.sin(A.sitting.yaw)*1.15,A.sitting.z-Math.cos(A.sitting.yaw)*1.15];C.walkT=(C.walkT||0)+dt;if(walk(x,z,dt,2,.35)||C.walkT>5){C.walkT=0;C.lap=.01;jump_(...k,()=>{C.lap=time;add_(2)})}return}
  C.x=k[0];C.y=k[1];C.z=k[2];const t=time-C.lap;if(t<2.6){C.pose='sit';C.rot+=dt*2.3;if(t>1&&!C.kn){C.kn=1;talk('*turns round twice*',1.6)}}else{C.pose='nap';if(C.kn){C.kn=0;C.rot=r+2.2;A.purr(4);talk('Prrrrrrr… 🧡',3);C.pr=time+5}if(time>C.pr){C.pr=time+4.6+Math.random()*2;A.purr(4.4);if(Math.random()<.45){talk(any(['Prrrr…','*sleepy paw stretch*','Zzz… fish… zzz','*tucks nose in*']),2.6);A.sparkle(C.x,C.y+.24,C.z,4,true)}}}}
/* the feather goes where you look; she goes where the feather goes */
function wave(){quiet=0;if(C.mode==='nap')wake();show(false);C.was=C.mode==='follow'?'follow':'linger';off(()=>{C.mode='wand';toy={t:0,p:null,v:[0,0,0],n:0,at:0};talk('!!!',1.4);A.meow(1.3);A.toast('Look around to swing the feather. She’ll pounce!',3600)})}
function wandTick(dt){const y=toy;y.t+=dt;if(y.t<1.1)P.pitch+=(-.42-P.pitch)*(1-Math.exp(-dt*4));if(y.t>26||A.busy()||A.sitting||A.flying()||dist()>9){toy=null;wand.hide();A.act('toy');C.mode=C.was;C.t=time+12;if(y.n){talk(any(['Caught it. '+y.n+' times. Not that I counted.','The bird is finished. I am a hunter.','Again tomorrow. Same feather.']),3.6);add_(Math.min(3,1+(y.n/3|0)))}return}
  A.act('toy','🪶 Put the feather away',()=>{y.t=99},4);const s=Math.sin(P.yaw),k=Math.cos(P.yaw),a=[P.x+s*.42+k*.26,P.y-.42,P.z-k*.42+s*.26],w=Math.sin(time*2.1)*.35,q=P.yaw+w*.4,tip=[P.x+Math.sin(q)*1.55,P.y-.38+.12*Math.sin(time*3.3),P.z-Math.cos(q)*1.55],fl=A.floorAt(tip[0],tip[2]),goal=[P.x+Math.sin(q)*2.05,fl+.3+.24*Math.max(0,Math.sin(time*1.7)),P.z-Math.cos(q)*2.05];if(!y.p)y.p=[...goal];if(!(y.held>time))for(let i=0;i<3;i++){y.v[i]+=((goal[i]-y.p[i])*46-y.v[i]*6.5)*dt;y.p[i]+=y.v[i]*dt}else y.v=[0,0,0];y.p[1]=Math.max(fl+.07,y.p[1]);
  const aim=(u,v)=>{const d=sub(v,u),L=Math.hypot(...d)||.01;return[T3(...u),RY(Math.atan2(d[0],d[2])),RX(-Math.asin(clamp(d[1]/L,-1,1))),SC(1,1,L)]};wand.put(0,...aim(a,tip));wand.put(1,...aim(tip,y.p));wand.put(2,T3(...y.p),RY(-P.yaw),RZ(clamp(y.v[0]*.25,-1,1)));wand.floor=fl;
  const d=Math.hypot(y.p[0]-C.x,y.p[2]-C.z);if(y.held>time){C.pose='bat';return}if(d>1.15){walk(y.p[0],y.p[2],dt,3.6,1.05);return}turn(Math.atan2(y.p[0]-C.x,y.p[2]-C.z),dt,12);C.pose='crouch';if(time>y.at){y.at=time+1.1+Math.random()*1.3;const u=Math.max(0,d-.24)/(d||1),x=C.x+(y.p[0]-C.x)*u,z=C.z+(y.p[2]-C.z)*u;if(nav.free(x,z))jump_(x,A.floorAt(x,z),z,()=>{if(!toy)return;if(Math.hypot(toy.p[0]-C.x,toy.p[2]-C.z)<.6){toy.n++;toy.held=time+1.1;toy.p[1]=Math.min(toy.p[1],A.floorAt(C.x,C.z)+.16);A.rustle?.();A.sparkle(toy.p[0],toy.p[1]+.1,toy.p[2],5,true)}else talk(any(['Hah!','…Missed on purpose.','Mrr!']),1.2)})}}
$('klap').onclick=lap;$('kwand').onclick=wave;
function goHome(){yarn=fish=null;path=null;C.mode='home'}
$('kpet').onclick=pet;$('kfish').onclick=feed;$('kplay').onclick=play;$('kcome').onclick=come;$('kbye').onclick=bye;
$('kren').onclick=()=>{const f=$('kform');f.hidden=!f.hidden;$('kin').value=name()};
$('kform').onsubmit=e=>{e.preventDefault();const v=$('kin').value.trim().slice(0,16);$('kin').blur();$('kform').hidden=true;if(!v)return;N.cat_name=v;store.save();paint();talk(`${v}. …Accepted.`,3);A.meow(1.1)};
store.onSync(()=>{love=Math.max(love,N.cat_love||0);paint()});

function mode(dt){
  if(hop){hop.t+=dt/hop.d;const k=Math.min(1,hop.t);C.x=lerp(hop.a[0],hop.b[0],k);C.z=lerp(hop.a[2],hop.b[2],k);C.y=lerp(hop.a[1],hop.b[1],k)+Math.sin(k*Math.PI)*hop.h;C.pose='hop';if(k>=1){C.y=hop.b[1];const f=hop.then;hop=null;C.pose='sit';f?.()}return}
  const toYou=A.photo.on&&Math.hypot(C.x-P.x,C.z-P.z)>6?C.rot:Math.atan2(P.x-C.x,P.z-C.z),d=dist(),m=C.mode;
  if(m==='lap'){lapTick(dt);return}if(m==='wand'){wandTick(dt);return}
  if(m==='nap'){C.pose='nap';C.rot=ROT;return}
  if(m==='sit'||m==='linger'){C.pose='sit';turn(toYou,dt,4);if(m==='linger'&&time>C.t||m==='sit'&&!open)goHome();return}
  if(m==='home'){const[x,z]=yard();if(onBench()){C.mode='nap';return}if(d>45){C.x=BENCH[0];C.y=BENCH[1];C.z=BENCH[2];C.mode='nap';return}if(walk(x,z,dt,1.7,.3))jump_(...BENCH,()=>C.mode='nap');return}
  if(m==='follow'){const dn=F.dancing;if(dn&&dn.r<3&&Math.hypot(dn.x-P.x,dn.z-P.z)<14){const q=dn.now==='hop'||dn.now==='dabke'?[dn.x+Math.sin(dn.face)*1.7,dn.z+Math.cos(dn.face)*1.7]:[dn.x,dn.z];if(walk(...q,dt,3,.35)){C.pose='bat';C.rot+=dt*3.2;if(time>(C.boing||0)){C.boing=time+60/108*2;const r=C.rot;jump_(C.x,A.floorAt(C.x,C.z),C.z);C.rot=r}}return}
    if(d>16){[C.x,C.z]=spot(3.2,2.6);C.y=A.floorAt(C.x,C.z);path=null}
    const sp=A.speed()||0,moving=sp>.4;if(moving||!C.rest||Math.hypot(C.rest[0]-P.x,C.rest[1]-P.z)>2.2){const[x,z]=moving?spot(3.9,-.1):C.rest_||(C.rest_=spot(3.1,-.06));if(moving)C.rest=C.rest_=null;if(walk(x,z,dt,moving?clamp(sp+(Math.hypot(x-C.x,z-C.z)-.4)*2,1.1,8.5):clamp(Math.hypot(x-C.x,z-C.z)*1.5,1.1,3.4),.28)&&!moving){C.rest=[P.x,P.z];C.rest_=null}}
    else{C.pose='sit';turn(toYou,dt,4)}
    if(time>said){said=time+34+Math.random()*30;if(d<5&&!A.busy()){const y=F.by,k=[y.pip,y.ruby,y.cam,y.sunny,y.teddy,y.rosie].find(f=>!f.hidden&&Math.hypot(f.x-C.x,f.z-C.z)<5);if(k)F.say(k,{pip:'Kitty is WALKING! 🐱',ruby:'Finally. Someone with a proper walk.',cam:'Turn. Chin down. She is a natural.',sunny:'A cat! It’s going to be a good day.',teddy:'We nodded at each other. Respect.',rosie:'Hello, small tiger.'}[k.id],3.4);else talk(any(['Mrrp.','Mew.','*sniffs a daisy*','Mrow. (That bee knows something.)']),2.6)}}return}
  if(m==='eat'){if(!fish){C.mode=C.was;return}if(walk(fish.x-Math.sin(C.rot)*.0,fish.z,dt,3,.3)){C.pose='eat';turn(Math.atan2(fish.x-C.x,fish.z-C.z),dt,8);fish.t+=dt;if(fish.t>3.6){fish=null;C.mode=C.was;talk(any(['*licks whole face*','Excellent. Ten fish out of ten.','More? …Later? …Now?']),3.4);A.purr(2);add_(2)}}return}
  if(m==='play'){const y=yarn;if(!y){C.mode=C.was;return}y.t+=dt;const k=Math.min(1,y.t/.75);if(k<1){y.p=[lerp(y.from[0],y.x,k),lerp(y.from[1],y.y,k)+Math.sin(k*Math.PI)*.7,lerp(y.from[2],y.z,k)];y.roll+=dt*9;C.pose='crouch';turn(Math.atan2(y.p[0]-C.x,y.p[2]-C.z),dt,12);return}
    y.p=[y.x+(y.got?Math.sin(time*7)*.07:0),y.y,y.z];if(!y.got){if(walk(y.x,y.z,dt,3.8,.85)){y.got=time;jump_(y.x-Math.sin(C.rot)*.26,A.floorAt(y.x,y.z),y.z-Math.cos(C.rot)*.26);if(A.rustle)A.rustle()}}
    else{C.pose='bat';y.roll=Math.sin(time*7)*1.2;if(time-y.got>2.5){if(y.n>1)toss(y.n-1);else{yarn=null;C.mode=C.was;talk(any(['I won.','The string is dead. You’re welcome.','Again. In a minute. …Now.']),3.4);add_(2)}}}}}

function limbs(dt){
  const p=C.pose,k=1-Math.exp(-dt*9),to=(n,v,q=k)=>J[n]+=(v-J[n])*q,sit=p==='sit',belly=C.belly>time&&sit,petted=C.petT>time;
  to('curl',p==='nap'?1:0,1-Math.exp(-dt*7));to('sit',sit&&!belly?1:0);to('down',p==='eat'||p==='crouch'?1:0);to('run',p==='walk'?1:0);to('roll',belly?1:0,1-Math.exp(-dt*6));to('paw',p==='bat'?1:0);
  const look=Math.atan2(P.x-C.x,P.z-C.z)-C.rot;let hy=clamp(Math.atan2(Math.sin(look),Math.cos(look)),-.9,.9),hx=-clamp((P.y-C.y-.3)/Math.max(.8,dist()),0,.6)*.75;if(p==='walk'||p==='hop'){hy*=.25;hx=0}if(p==='eat'){hy=0;hx=.55+.12*Math.sin(time*9)}if(p==='bat'||p==='crouch'){hy=0;hx=.25}if(petted){hx=-.12+.05*Math.sin(time*3);hy=.12*Math.sin(time*2.3)}
  to('hx',hx);to('hy',hy);
  const s=J.sit,w=J.run,R=mm(T3(C.x,C.y,C.z),RY(C.rot),SC(1.12)),bob=Math.abs(Math.sin(ph))*.014*w,breathe=1+.018*Math.sin(time*(p==='nap'?1.7:2.6)),up=1-J.curl,
    B=mm(R,T3(0,.1*J.roll+bob-.045*J.down-.05*s,0),RZ(J.roll*2.6),T3(0,-.1*J.roll,0),about([0,.12,-.12],RX(-.62*s+(p==='hop'?-.25:0)+.2*J.down)),SC(Math.max(.001,up)*breathe));
  if(up<.02)for(const i of[0,2,3,4,5,6,7,8])it.hide(i);else{
    it.put(0,B);const tb=mm(B,T3(0,.215,-.155)),sw=Math.sin(time*2.2)*.3,lift=lerp(-.5,-1.75,s);const a=mm(tb,RX(lift+.35*w),RZ(sw*(.4+.6*s)));it.put(2,a);const b=mm(a,T3(0,.088,0),RX(lerp(.28,.75,s)),RZ(sw*.7));it.put(3,b);it.put(4,mm(b,T3(0,.088,0),RX(.35),RZ(sw)));
    const L=[[.052,.125,.105],[-.052,.125,.105],[.055,.125,-.105],[-.055,.125,-.105]];L.forEach((q,i)=>{const fr=i<2,g=Math.sin(ph+(i===0||i===3?0:Math.PI))*.72*w;let a=g;if(p==='hop')a=fr?-1:.9;if(J.roll>.3)a=(fr?-.7:.6)+.25*Math.sin(time*3+i);let an=a+(fr?.62*s:-.58*s);if(fr&&J.paw>.2&&i===(Math.sin(time*3.5)>0?0:1))an-=J.paw*(.8+.5*Math.sin(time*14));
      it.put(5+i,mm(B,T3(q[0]*(fr?1:1+.35*s),q[1]+(fr?.0:.015*s),q[2]+(fr?-.01*s:.02*s)),RX(an),SC(1,fr?1+.36*s-.42*J.down:1-.2*J.down,1)))})}
  if(J.curl>.02)it.put(11,mm(R,SC(J.curl,J.curl*breathe,J.curl)));else it.hide(11);
  const hp=[0,lerp(lerp(lerp(.315,.385,s),.2,J.down*.75),.17,Math.min(1,J.roll*1.1))+bob*.7,lerp(.2,.09,s)+.02*J.down],H1=mm(R,T3(0,.1*J.roll,0),RZ(J.roll*2.6),T3(0,-.1*J.roll,0),T3(...hp),RY(J.hy),RX(J.hx)),H2=mm(R,T3(.15,.11,.12),RY(.75),RZ(-.22),RX(.18)),H=J.curl>.5?H2:H1;it.put(1,H);
  if(time>blink+.13)blink=time+2+Math.random()*3.5;const shut=J.curl>.5||time<shutTill||petted||belly||time>blink;it.put(shut?10:9,H);it.hide(shut?9:10);
  if(yarn)it.put(12,T3(...yarn.p),RY(C.rot),RX(yarn.roll));else it.hide(12);
  if(fish)it.put(13,T3(fish.x,fish.y+.01,fish.z),RY(.9),SC(Math.max(.25,1-fish.t/4.4)));else it.hide(13);
  it.floor=C.pose==='hop'?(hop?Math.min(hop.a[1],hop.b[1]):C.y):C.y;it.on=dist()<70}

function update(dt,now){time=now;if(A.place){if(toy){toy=null;wand.hide();A.act('toy');C.mode=C.was}if(C.mode==='lap'){rug.hide();C.mode=C.was;C.pose='sit';C.y=A.floorAt(C.x,C.z)}if(open)show(false);A.act('cat');return}
  mode(dt);limbs(dt);
  if(open){quiet+=dt;if(dist()>5.5||F.chatting||A.photo.on||A.cine||quiet>45)bye();else if(!(A.speed()>.4)&&C.mode!=='follow'){const h=headAt(),a=Math.atan2(h[0]-P.x,P.z-h[2]),d=Math.hypot(h[0]-P.x,h[2]-P.z);const e=1-Math.exp(-dt*5);P.yaw+=Math.atan2(Math.sin(a-P.yaw),Math.cos(a-P.yaw))*e;P.pitch+=(clamp(Math.atan2(h[1]-.16-P.y,d)-.13,-1.05,.2)-P.pitch)*e;
      if(d>1.75&&C.mode==='sit'){const q=Math.min(d-1.7,dt*1.6),x=P.x+Math.sin(a)*q,z=P.z-Math.cos(a)*q;if(nav.free(x,z)){P.x=x;P.z=z}}}}
  const ok=!open&&!A.busy()&&!A.flying()&&!A.missions.cur&&C.mode!=='home'&&dist()<4.2&&(C.mode!=='follow'||A.speed()<.4);if(C.mode==='lap'&&C.lap>.1)A.act('cat','🤚 Stroke her',()=>{A.purr(3);C.pr=time+4;talk(any(['Prrrrrr… 🧡','*melts*','Mmmrrrp.']),2.4);A.sparkle(C.x,C.y+.24,C.z,6,true);C.st=(C.st||0)+1;if(C.st%3===1)add_(1)},6);else A.act('cat',ok&&C.mode!=='wand'&&C.mode!=='lap'?`🐱 Say hello to ${name()}`:null,hello,1)}
function label(VP,W,H){const on=bubT>time&&!A.place&&!F.chatting&&dist()<14;let ok=false;if(on){const h=headAt(),x=h[0],y=h[1]+.24,z=h[2],w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(w>.2){const X=(VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w,Y=(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w;if(Math.abs(X)<1&&Math.abs(Y)<1){ok=true;tag.style.transform=`translate(${clamp((X*.5+.5)*W,84,W-84)}px,${(.5-Y*.5)*H}px) translate(-50%,-100%)`}}}if(tag.hidden===ok)tag.hidden=!ok}
function tap(e,d){if(A.place||C.mode==='wand'||C.mode==='lap')return false;const v=sub([C.x,C.y+.18,C.z],e),t=dot(v,d);if(t<.2||t>16||Math.hypot(...sub(v,mul(d,t)))>.32+t*.014)return false;if(dist()>4.5&&C.mode==='nap'){const[x,z]=yard();A.goTo?.(x+Math.sin(ROT)*.5,z+Math.cos(ROT)*.5);return true}if(open)pet();else hello();return true}
paint();limbs(1);
return{it,C,limbs,nap(x,y,z,r){for(let i=0;i<14;i++)it.hide(i);const R=mm(T3(x,y,z),RY(r),SC(1.12)),H=mm(R,T3(.15,.11,.12),RY(.75),RZ(-.22),RX(.18));it.put(11,R);it.put(1,H);it.put(10,H);it.floor=y;return it},update,label,tap,hello,pet,feed,play,come,lap,wave,get toy(){return toy},things:()=>A.place?[]:[it,rug,wand].filter(q=>q.on),get pos(){return C.pose==='nap'?[C.x+.2,C.y+.16,C.z+.05]:[C.x,C.y+.25,C.z]},C,get open(){return open},get name(){return name()}};
}
