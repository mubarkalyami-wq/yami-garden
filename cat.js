'use strict';
/* Mikan, the cottage cat. She naps on the bench until you say hello; then she can be petted, fed, played with and taken along. */
function makeCat(A){
const{P,R:RIG,nav,store}=A,F=A.F,N=store.S.notes,$=i=>document.getElementById(i),c=hex,any=a=>a[Math.random()*a.length|0];
const BENCH=[39.5,.5,-40.5],ROT=.2;
const O=c('#f0a65c'),D=c('#cf7a3a'),CR=c('#fff3de'),K=c('#3a241e'),PK=c('#ee9a92'),low=(a,k=.12)=>mixc(a,[.35,.16,.12],k);
/* joints: 0 body 1 head 2-4 tail 5-8 legs 9 open eyes 10 shut eyes 11 curled-up body 12 yarn 13 fish */
const it=RIG.item((g,b)=>{
  if(b===0){g.surf((u,v)=>{const a=u*TAU,t=v*Math.PI,z=-Math.cos(t),r=Math.sin(t)**.72*(1+.07*z);return[Math.sin(a)*.088*r,.185+Math.cos(a)*.092*r,z*.175]},28,20,{col:(u,v)=>{const a=Math.cos(u*TAU),st=a>.05&&v>.2&&v<.8&&Math.sin(v*34)>.45;return a<-.45?CR:st?D:O}});return}
  if(b===1){g.surf((u,v)=>{const a=u*TAU,t=v*Math.PI,y=Math.cos(t),q=Math.sin(t)**.86;return[Math.sin(a)*q*.115,y*.092,Math.cos(a)*q*.1]},32,22,{col:(u,v,p)=>{const m=(p[0]/.062)**2+((p[1]+.042)/.043)**2;return p[2]>.03&&m<1?CR:p[1]>.05&&Math.abs(Math.sin(p[0]*95))>.82?D:O}});
    for(const s of[-1,1]){g.surf((u,v)=>{const a=u*TAU,q=(1-v)**.8;return[s*(.068+.022*v)+Math.sin(a)*.042*q,.052+.105*v,.008+Math.cos(a)*.02*q]},14,8,{col:(u,v)=>v>.82?D:O});g.ink=0;g.surf((u,v)=>{const a=(u-.5)*2.2,q=(1-v)**.85;return[s*(.069+.021*v)+Math.sin(a)*.026*q,.062+.078*v,.011+Math.cos(a)*.0205*q]},8,6,{col:PK});
      for(let i=0;i<3;i++)g.sweep([[s*.05,-.026-i*.012,.078],[s*.11,-.016-i*.019,.074],[s*.165,-.014-i*.03,.05]],t=>.0016*(1-t*.6),{col:c('#fffaf0'),n:5,sides:4});
      g.sweep([[0,-.036,.1],[s*.009,-.047,.098],[s*.022,-.044,.094]],.0022,{col:K,n:7,sides:4});g.ball([s*.078,-.02,.068],[.02,.011,.01],mixc(O,PK,.55),{nu:10,nv:7});g.ink=1}
    g.ink=0;g.ball([0,-.025,.101],[.0095,.0065,.006],PK,{nu:10,nv:7});g.ink=1;return}
  if(b>=2&&b<=4){const i=b-2;g.sweep([[0,0,0],[0,.045,0],[0,.092,0]],t=>[.026,.024,.022][i]*(i===2?Math.sqrt(1-Math.max(0,t-.5)**2*3.6):1),{col:t=>i===2&&t>.45?CR:i===1&&t>.35&&t<.75?D:O,n:9,sides:12});if(i<2)g.ball([0,.092,0],[.0235,.0235,.0235],O,{nu:10,nv:8});return}
  if(b>=5&&b<=8){g.sweep([[0,.02,0],[0,-.06,.0],[0,-.125,.004]],t=>.034-.01*t,{col:t=>t>.62?CR:O,n:7,sides:12});g.ball([0,.018,0],[.0345,.036,.0345],O,{nu:12,nv:9});g.ball([0,-.127,.012],[.029,.02,.036],CR,{nu:12,nv:8});return}
  if(b===9){g.ink=0;for(const s of[-1,1]){g.ball([s*.047,.008,.0865],[.0205,.0235,.0125],c('#2b1a17'),{nu:16,nv:12});g.ball([s*.047,.007,.0915],[.0165,.0195,.0095],c('#8fae4c'),{nu:16,nv:12});g.ball([s*.046,.008,.0965],[.0095,.0165,.0065],c('#231613'),{nu:14,nv:10});g.ball([s*.046-.006,.016,.1025],[.0055,.0065,.003],[1,1,1],{nu:10,nv:7})}g.ink=1;return}
  if(b===10){g.ink=0;for(const s of[-1,1])g.sweep([[s*.029,.002,.094],[s*.047,-.008,.0935],[s*.066,.004,.0845]],.003,{col:K,n:9,sides:5});g.ink=1;return}
  if(b===11){g.surf((u,v)=>{const a=u*TAU,t=v*Math.PI,q=Math.sin(t)**.75;return[Math.sin(a)*q*.2,.085+Math.cos(t)*.092,Math.cos(a)*q*.155]},36,18,{col:(u,v)=>v>.82?CR:v<.55&&Math.sin(u*TAU*7)>.62?D:O});g.sweep([[-.17,.06,-.06],[-.2,.05,.07],[-.09,.045,.165],[.05,.045,.18],[.12,.05,.17]],t=>.03*Math.sqrt(1-Math.max(0,t-.8)**2*20),{col:t=>t>.8?CR:Math.sin(t*26)>.6?D:O,n:20,sides:12});return}
  if(b===12){const y=c('#e2607a');g.ball([0,0,0],[.07,.07,.07],y,{nu:18,nv:14});g.ink=.2;for(let k=0;k<4;k++)g.sweep(Array.from({length:13},(_,i)=>{const a=i/12*TAU,p=[Math.sin(a)*.071,Math.cos(a)*.071,(k-1.5)*.014],q=k*.8;return[p[0]*Math.cos(q)-p[2]*Math.sin(q),p[1],p[0]*Math.sin(q)+p[2]*Math.cos(q)]}),.0045,{ref:p=>p,col:c('#f7a3b0'),n:24,sides:5});g.ink=1;return}
  g.ball([0,.02,0],[.035,.022,.08],c('#7fb2d4'),{nu:16,nv:10,low:c('#eef6fa')});g.sweep([[0,.02,-.07],[0,.022,-.1],[0,.024,-.13]],t=>.01+.03*t,{ref:[1,0,0],flat:.25,col:c('#5c93ba'),n:5,sides:8});g.ink=0;for(const s of[-1,1])g.ball([s*.022,.03,.05],[.006,.007,.006],K,{nu:8,nv:6});g.ink=1},14);
it.low=true;it.on=true;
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
function goHome(){yarn=fish=null;path=null;C.mode='home'}
$('kpet').onclick=pet;$('kfish').onclick=feed;$('kplay').onclick=play;$('kcome').onclick=come;$('kbye').onclick=bye;
$('kren').onclick=()=>{const f=$('kform');f.hidden=!f.hidden;$('kin').value=name()};
$('kform').onsubmit=e=>{e.preventDefault();const v=$('kin').value.trim().slice(0,16);$('kin').blur();$('kform').hidden=true;if(!v)return;N.cat_name=v;store.save();paint();talk(`${v}. …Accepted.`,3);A.meow(1.1)};
store.onSync(()=>{love=Math.max(love,N.cat_love||0);paint()});

function mode(dt){
  if(hop){hop.t+=dt/hop.d;const k=Math.min(1,hop.t);C.x=lerp(hop.a[0],hop.b[0],k);C.z=lerp(hop.a[2],hop.b[2],k);C.y=lerp(hop.a[1],hop.b[1],k)+Math.sin(k*Math.PI)*hop.h;C.pose='hop';if(k>=1){C.y=hop.b[1];const f=hop.then;hop=null;C.pose='sit';f?.()}return}
  const toYou=A.photo.on&&Math.hypot(C.x-P.x,C.z-P.z)>6?C.rot:Math.atan2(P.x-C.x,P.z-C.z),d=dist(),m=C.mode;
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

function update(dt,now){time=now;if(A.place){if(open)show(false);A.act('cat');return}
  mode(dt);limbs(dt);
  if(open){quiet+=dt;if(dist()>5.5||F.chatting||A.photo.on||A.cine||quiet>45)bye();else if(!(A.speed()>.4)&&C.mode!=='follow'){const h=headAt(),a=Math.atan2(h[0]-P.x,P.z-h[2]),d=Math.hypot(h[0]-P.x,h[2]-P.z);const e=1-Math.exp(-dt*5);P.yaw+=Math.atan2(Math.sin(a-P.yaw),Math.cos(a-P.yaw))*e;P.pitch+=(clamp(Math.atan2(h[1]-.16-P.y,d)-.13,-1.05,.2)-P.pitch)*e;
      if(d>1.75&&C.mode==='sit'){const q=Math.min(d-1.7,dt*1.6),x=P.x+Math.sin(a)*q,z=P.z-Math.cos(a)*q;if(nav.free(x,z)){P.x=x;P.z=z}}}}
  const ok=!open&&!A.busy()&&!A.flying()&&!A.missions.cur&&C.mode!=='home'&&dist()<4.2&&(C.mode!=='follow'||A.speed()<.4);A.act('cat',ok?`🐱 Say hello to ${name()}`:null,hello,1)}
function label(VP,W,H){const on=bubT>time&&!A.place&&!F.chatting&&dist()<14;let ok=false;if(on){const h=headAt(),x=h[0],y=h[1]+.24,z=h[2],w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(w>.2){const X=(VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w,Y=(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w;if(Math.abs(X)<1&&Math.abs(Y)<1){ok=true;tag.style.transform=`translate(${clamp((X*.5+.5)*W,84,W-84)}px,${(.5-Y*.5)*H}px) translate(-50%,-100%)`}}}if(tag.hidden===ok)tag.hidden=!ok}
function tap(e,d){if(A.place)return false;const v=sub([C.x,C.y+.18,C.z],e),t=dot(v,d);if(t<.2||t>16||Math.hypot(...sub(v,mul(d,t)))>.32+t*.014)return false;if(dist()>4.5&&C.mode==='nap'){const[x,z]=yard();A.goTo?.(x+Math.sin(ROT)*.5,z+Math.cos(ROT)*.5);return true}if(open)pet();else hello();return true}
paint();limbs(1);
return{it,nap(x,y,z,r){for(let i=0;i<14;i++)it.hide(i);const R=mm(T3(x,y,z),RY(r),SC(1.12)),H=mm(R,T3(.15,.11,.12),RY(.75),RZ(-.22),RX(.18));it.put(11,R);it.put(1,H);it.put(10,H);it.floor=y;return it},update,label,tap,hello,pet,feed,play,come,things:()=>it.on&&!A.place?[it]:[],get pos(){return C.pose==='nap'?[C.x+.2,C.y+.16,C.z+.05]:[C.x,C.y+.25,C.z]},C,get open(){return open},get name(){return name()}};
}
