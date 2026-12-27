'use strict';
/* Little moments: small scenes the friends play near you, umbrellas in the rain, and the list of the ones you caught.
   A scene never starts during a mission, a chat, a party or a photo, and lets go of everyone the instant one begins. */
const MOMENT=[['umbrella','Umbrellas up'],['puddle','Pip versus the puddle'],['rainbow','The rainbow'],['butterfly','Yami’s hardest model'],['bubbles','A sky full of bubbles'],['kite','The kite'],['story','Story time'],['wish','Teddy’s wish'],['stars','Shooting stars'],['cat','A flower from the cat']];
function makeMoments(A){
const{P,R:RIG,nav,store}=A,F=A.F,L=F.list,by=F.by,N=store.S.notes,$=i=>document.getElementById(i),c=hex,any=a=>a[Math.random()*a.length|0];
let time=0,scene=null,next=26,rainSaid=false,wet=0,last='';
/* ---------- props, in the same inked style ---------- */
const ORDER=L.map(f=>f.id),BR=['#f3a6a0','#f7c948','#a94064','#7fb2e5','#d8433f','#f2b8cc','#f0a04b','#2f7d80'].map(c);
const brolly=RIG.item((g,b)=>{const col=BR[b],w=mixc(col,[1,.98,.92],.55);g.sweep([[0,-.12,0],[0,.4,0],[0,.92,0]],.011,{col:c('#8a5a3c'),n:4,sides:6});g.sweep([[0,-.1,0],[0,-.17,.01],[.03,-.2,.02],[.055,-.165,.02]],.014,{col:c('#6d432c'),n:6,sides:6});
  g.surf((u,v)=>{const a=u*TAU,k=Math.abs(Math.cos(a*4)),r=.56*Math.sin(v*1.42)*(1-.06*(1-k)*v*v);return[Math.sin(a)*r,.56+.34*Math.cos(v*1.42)-.035*k*v**4,Math.cos(a)*r]},32,7,{col:(u,v)=>(u*8|0)%2?col:w});g.ball([0,.925,0],[.016,.03,.016],c('#6d432c'),{nu:6,nv:5})},8);
const gold=RIG.item((g,b)=>{const y=c('#ffc93d'),o=c('#f08a3c'),k=c('#3a2620');if(b===0){g.ball([0,0,0],[.012,.012,.055],k,{nu:7,nv:6});for(const s of[-1,1])g.sweep([[0,.005,.05],[s*.02,.03,.08],[s*.035,.035,.1]],.003,{col:k,n:4,sides:4})}
  else{const s=b===1?1:-1;g.leaf([[0,0,.015],[s*.07,0,.08],[s*.15,0,.1]],.058,y,{ref:[0,1,0]});g.leaf([[0,0,-.01],[s*.06,0,-.05],[s*.11,0,-.09]],.045,o,{ref:[0,1,0]})}},3);
const kite=RIG.item((g,b)=>{if(b===1){g.ink=.35;g.sweep([[0,0,0],[0,.5,0],[0,1,0]],.006,{col:c('#fff6e4'),n:2,sides:4});return}
  if(b===0){const T=[0,.52,0],B=[0,-.7,0],a=[-.42,.1,0],d=[.42,.1,0],z=[0,.08,.07],q=(p,r,s,col)=>{const n=norm(cross(sub(r,p),sub(s,p)));for(const k of[1,-1]){const e=mul(n,k*.004);g.tri([add(p,e),mul(n,k),col],[add(r,e),mul(n,k),col],[add(s,e),mul(n,k),col])}};q(T,a,z,c('#e4574f'));q(d,T,z,c('#fff0d2'));q(a,B,z,c('#ffc94d'));q(B,d,z,c('#4f9fb5'));g.sweep([T,z,B],.011,{col:c('#8a5a3c'),n:4,sides:5});g.sweep([a,z,d],.011,{col:c('#8a5a3c'),n:4,sides:5});return}
  const i=b-2;g.leaf([[0,0,0],[-.06,-.02,0],[-.11,.03,0]],.03,[c('#e4574f'),c('#ffc94d'),c('#4f9fb5')][i%3]);g.leaf([[0,0,0],[.06,-.02,0],[.11,.03,0]],.03,[c('#e4574f'),c('#ffc94d'),c('#4f9fb5')][i%3]);g.ink=.4;g.sweep([[0,0,0],[.02,.1,0],[0,.2,0]],.005,{col:c('#fff6e4'),n:3,sides:4})},7);
const hand=RIG.item((g,b)=>{if(b===0){for(const s of[-1,1])g.box([s*.085,.0,0],[.17,.02,.22],c('#fffaf0'));g.box([0,-.014,0],[.36,.012,.24],c('#3f7f8a'));return}
  if(b===1){g.sweep([[0,-.02,0],[.005,.09,0],[0,.19,0]],.005,{col:c('#7fae56'),n:4,sides:5});g.ball([0,.215,0],[.045,.045,.045],c('#fdfdf8'),{nu:9,nv:7});return}
  g.sweep([[0,-.03,0],[0,.13,0]],.006,{col:c('#e98fb0'),n:2,sides:5});g.sweep(Array.from({length:11},(_,i)=>[Math.sin(i/10*TAU)*.034,.165+Math.cos(i/10*TAU)*.034,0]),.006,{col:c('#e98fb0'),ref:[0,0,1],n:14,sides:5})},3);

/* ---------- the list in the flower journal ---------- */
function paint(){const u=$('moms');if(!u)return;u.textContent='';for(const[id,t]of MOMENT){const li=document.createElement('li');if(N['m_'+id]){li.className='got';li.textContent='✨ '+t}else li.textContent='? ? ?';u.append(li)}$('momn').textContent=`Little moments · ${MOMENT.filter(m=>N['m_'+m[0]]).length} / ${MOMENT.length}`}
function got(id){if(N['m_'+id])return;N['m_'+id]=Date.now();store.save();paint();A.chime();A.toast(`✨ Little moment: ${MOMENT.find(m=>m[0]===id)[1]}`,4200)}
paint();store.onSync(paint);

/* ---------- helpers ---------- */
const free=f=>!f.follow&&!f.order&&!f.hidden,calm=()=>A.entered()&&!A.place&&!A.cine&&!A.sitting&&!A.missions.cur&&!F.chatting&&!A.photo.on&&!A.flying();
/* photos are welcome once a scene is running */
const goesOn=()=>A.entered()&&!A.place&&!A.cine&&!A.missions.cur&&!F.chatting;
const watching=(x,z,r=15)=>{const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);return d<r&&(d<2||(dx*Math.sin(P.yaw)-dz*Math.cos(P.yaw))/d>.6)};
function clearing(r){for(const d of[6.5,8,5,10])for(const a of[0,.3,-.3,.6,-.6,.95,-.95]){const x=P.x+Math.sin(P.yaw+a)*d,z=P.z-Math.cos(P.yaw+a)*d;if(Math.hypot(x,z)>57)continue;let ok=nav.free(x,z);for(let i=0;i<8&&ok;i++)ok=nav.free(x+Math.sin(i*TAU/8)*r,z+Math.cos(i*TAU/8)*r);if(ok)return[x,z]}return null}
function call(f,x,z,o={}){if(Math.hypot(f.x-x,f.z-z)>20){F.leaveSpot(f);const a=P.yaw+Math.PI+(Math.random()-.5)*.9;f.path=null;F.keepOut(f,P.x+Math.sin(a)*8,P.z-Math.cos(a)*8)}f.order={x,z,run:true,pose:'idle',...o,moment:true}}
const there=f=>f.order&&f.order.moment&&f.order.there,pose=(f,p,rot)=>{if(f.order?.moment){f.order.pose=p;if(rot!==undefined)f.order.rot=rot}},face=(f,x,z)=>Math.atan2(x-f.x,z-f.z);
const line=(s,k,t,at,f,text,sec)=>{if(t>at&&!s.said[k]){s.said[k]=1;F.say(f,text,sec);return true}return false};
function aim(m,a,b){const d=sub(b,a),l=Math.hypot(...d)||1,y=mul(d,1/l),x=norm(Math.abs(y[1])>.95?[1,0,0]:cross(y,[0,1,0])),z=cross(x,y);return[...x,0,...mul(y,l),0,...z,0,...a,1]}
const place=(it,b,...m)=>it.put(b,...m);

/* ---------- the scenes ---------- */
const SCENE={
 butterfly:{cast:['cam','giggles'],r:2.4,when:e=>e.night<.45&&!wet,setup(s){call(by.cam,s.x,s.z);call(by.giggles,s.x+1.6,s.z+1.2);s.p=[s.x+2,1.6,s.z]},
  tick(s,t){const y=by.cam,g=by.giggles,land=t>13;let to;if(!land){const a=t*.85;to=[s.x+Math.sin(a)*2.1,1.5+.45*Math.sin(t*2.3),s.z+Math.cos(a*1.3)*1.9]}else to=add(y.headW||[y.x,1.7,y.z],[0,.02+.02*Math.sin(time*3),0]);
   s.p=mixc(s.p,to,land?.16:.12);if(t<13&&time>(s.re||0)){s.re=time+.9;const d=[s.p[0]-y.x,s.p[2]-y.z],l=Math.hypot(...d);if(l>1.3&&nav.free(s.p[0]-d[0]/l,s.p[2]-d[1]/l))y.order={x:s.p[0]-d[0]/l*.9,z:s.p[2]-d[1]/l*.9,run:true,pose:'shoot',moment:true};else pose(y,'shoot',face(y,s.p[0],s.p[2]))}
   line(s,1,t,.6,y,'There she is. The golden one. Nobody breathe.',3.6);line(s,2,t,5,y,'Left. LEFT. Your other left, madam.',3.4);line(s,3,t,9,y,'She refuses to hold still. I respect it.',3.4);
   if(land){pose(y,'think',face(y,P.x,P.z));pose(g,'laugh',face(g,y.x,y.z));line(s,4,t,14.4,g,'Hahaha! On your HEAD! 🦋',3.4);if(line(s,5,t,17.4,y,'…She is directing now, isn’t she.',4))A.sparkle(s.p[0],s.p[1],s.p[2],10,true)}else pose(g,t%4<2?'jump':'point',face(g,s.p[0],s.p[2]));
   const h=Math.atan2(to[0]-s.p[0],to[2]-s.p[2]);s.h=land?y.rot:h;const w=land?.5+.45*Math.sin(time*5):.55*Math.sin(time*17)+.25,B=mm(T3(...s.p),RY(s.h),SC(1.25));place(gold,0,B);place(gold,1,B,RZ(w));place(gold,2,B,RZ(-w));if(t>2&&watching(s.p[0],s.p[2]))got('butterfly');return t>23}},
 bubbles:{cast:['sunny','peaches','pip','giggles'],r:2.2,when:e=>!wet&&e.night<.6,setup(s){call(by.sunny,s.x,s.z,{pose:'talk'});['peaches','pip','giggles'].forEach((id,i)=>call(by[id],s.x+Math.sin(i*1.5-1.5+P.yaw+Math.PI)*1.9,s.z-Math.cos(i*1.5-1.5+P.yaw+Math.PI)*1.9,{pose:'clap',rot:null}))},
  tick(s,t){const f=by.sunny;pose(f,'point',face(f,P.x,P.z));if(f.handR){const h=f.handR;place(hand,2,T3(h[0],h[1],h[2]),RY(f.rot));if(t<20&&time>(s.n||0)){s.n=time+.13;const a=f.rot+(Math.random()-.5)*1.5,v=.6+Math.random()*.9;A.spark({x:h[0]+Math.sin(f.rot)*.1,y:h[1]+.16,z:h[2]+Math.cos(f.rot)*.1,vx:Math.sin(a)*v,vy:.34+Math.random()*.3,vz:Math.cos(a)*v,life:3.4,f:.42,g:-.012,drag:.22,s:.09+Math.random()*.16,t:5,c:[1,1,1]})}}
   ['peaches','pip','giggles'].forEach((id,i)=>pose(by[id],(t*.5+i|0)%3===0?'jump':(t*.5+i|0)%3===1?'arms':'clap',t%5<2.5?face(by[id],P.x,P.z):face(by[id],f.x,f.z)));
   line(s,1,t,.8,f,'Bubbles are clouds that stayed small on purpose. 🫧',4);line(s,2,t,5.5,by.pip,'Mine! Mine! …It go POP.',3);line(s,3,t,10,by.peaches,'I see ME in it! Tiny me!',3.2);line(s,4,t,15,by.giggles,'I caught one with my NOSE!',3.2);if(t>2&&watching(s.x,s.z))got('bubbles');return t>23}},
 kite:{cast:['ruby','peaches','pip'],r:2,when:e=>!wet&&e.night<.5,setup(s){call(by.ruby,s.x,s.z,{pose:'arms'});call(by.peaches,s.x+1.5,s.z+.6);call(by.pip,s.x-1.5,s.z+.8)},
  tick(s,t){const f=by.ruby,k=smooth(0,6,t)*smooth(28,24,t),a=P.yaw+.35+.3*Math.sin(t*.37),x=f.x+Math.sin(a)*(1.5+5*k)+Math.sin(t*.9)*.7*k,z=f.z-Math.cos(a)*(1.5+5*k),y=1.4+5.6*k+Math.sin(t*1.7)*.35*k;pose(f,'point',Math.atan2(x-f.x,z-f.z));
   const h=f.handR||[f.x,1.2,f.z],w=Math.sin(t*1.3)*.3,K=[x,y,z];place(kite,0,T3(...K),RY(Math.atan2(f.x-x,f.z-z)),RX(-.5),RZ(w),SC(1.25));kite.B.set(aim(0,h,add(K,[0,.08,0])),16);kite.on=true;let q=add(K,[Math.sin(w)*.85,-.95,0]);for(let i=0;i<5;i++){place(kite,2+i,T3(...q),RZ(Math.sin(t*3-i*.8)*.5));q=add(q,[Math.sin(t*2.4-i*.9)*.12,-.24,Math.cos(t*2-i)*.06])}
   for(const id of['peaches','pip'])pose(by[id],t%6<3?'jump':'point',Math.atan2(x-by[id].x,z-by[id].z));line(s,1,t,.8,f,'Up you go. Chin high. Tail? Fabulous.',3.6);line(s,2,t,6,by.pip,'Birdie on a string! 🪁',3);line(s,3,t,12,f,'It has better hair than all of us.',3.6);line(s,4,t,18,by.peaches,'Hi kite! HI KITE! …It waved!',3.4);if(t>5&&watching(s.x,s.z,18))got('kite');return t>28}},
 story:{cast:['rosie','teddy','giggles','peaches','pip'],r:1.8,when:()=>!wet,setup(s){call(by.rosie,s.x,s.z,{pose:'ground'});['peaches','teddy','giggles','pip'].forEach((id,i)=>{const a=P.yaw+Math.PI+(i-1.5)*.75;call(by[id],s.x-Math.sin(a+Math.PI)*1.55,s.z+Math.cos(a+Math.PI)*1.55*1,{pose:'ground'})})},
  tick(s,t){const r=by.rosie;pose(r,'ground',face(r,P.x,P.z));r.noFlowers=true;if(r.handR&&r.handL){const m=mul(add(r.handR,r.handL),.5);place(hand,0,T3(m[0],m[1]+.06,m[2]),RY(r.rot),RX(.75))}
   for(const id of['peaches','teddy','giggles','pip'])pose(by[id],t>25.5?'clap':'ground',face(by[id],r.x,r.z));
   line(s,1,t,.8,r,'Once there was a seed who was afraid of the dark. 🌱',4.4);line(s,2,t,5.6,by.teddy,'Seeds live in the dark.',3);line(s,3,t,9,r,'Exactly. So one day it said: “Enough,” and went up.',4.4);line(s,4,t,14,by.pip,'And then a DUCK came!',3);line(s,5,t,17.4,r,'…And then a duck came. The duck said: “You’re a sunflower.”',4.6);line(s,6,t,22.6,by.giggles,'I KNEW it! Again! Again!',3.2);if(t>4&&watching(s.x,s.z))got('story');return t>29}},
 wish:{cast:['teddy'],r:1,when:e=>!wet&&e.night<.7,setup(s){call(by.teddy,s.x,s.z)},
  tick(s,t){const f=by.teddy;pose(f,t<6?'think':t<11?'smell':'idle',face(f,P.x,P.z));if(f.handR&&t<7.4)place(hand,1,T3(...f.handR));else hand.hide(1);line(s,1,t,.6,f,'I have one wish. I must not waste it.',3.6);line(s,2,t,4.4,f,'…Okay. *fffff*',2.4);
   if(t>6.4&&!s.blow){s.blow=1;const h=f.handR,a=f.rot;for(let i=0;i<46;i++){const v=.5+Math.random()*1.1,b=a+(Math.random()-.5)*1.1;A.spark({x:h[0],y:h[1]+.2,z:h[2],vx:Math.sin(b)*v,vy:.35+Math.random()*.6,vz:Math.cos(b)*v,life:3,f:.3,g:-.03,drag:.35,s:.05+Math.random()*.05,t:3,c:[1,1,.97]})}}
   line(s,3,t,9.4,f,'I wished for everyone to stay for dinner. 🤍',4.4);if(t>6&&watching(f.x,f.z))got('wish');return t>15}},
 stars:{cast:['teddy','peaches','sunny','rosie','cam'],r:1.9,when:e=>e.night>.8&&!wet,setup(s){['peaches','teddy','sunny','rosie','cam'].forEach((id,i)=>{const a=P.yaw+(i-2)*.62;call(by[id],s.x+Math.sin(a)*1.5,s.z-Math.cos(a)*1.5,{pose:'ground'})})},
  tick(s,t){for(const id of SCENE.stars.cast){const f=by[id];pose(f,id==='peaches'&&t%6<2.5?'point':'ground',face(f,P.x,P.z)+Math.PI);f.gazeUp=true}
   if(time>(s.n||0)&&t<27){s.n=time+1.1+Math.random()*1.8;const a=P.yaw+(Math.random()-.5)*.8;s.st={x:P.x+Math.sin(a)*80,z:P.z-Math.cos(a)*80,y:34+Math.random()*16,vx:Math.cos(a)*-46,vz:Math.sin(a)*-46,t:.9}}
   if(s.st&&s.st.t>0){const q=s.st;q.t-=s.dt;for(let i=0;i<3;i++){q.x+=q.vx*s.dt/3;q.z+=q.vz*s.dt/3;q.y-=17*s.dt/3;A.spark({x:q.x,y:q.y,z:q.z,vx:0,vy:0,vz:0,g:0,life:.7,f:1.3,s:1.5*Math.min(1,q.t*3),add:true,c:[1,.97,.85]})}}
   line(s,1,t,1,by.peaches,'That star fell OFF!',3);line(s,2,t,5,by.sunny,'It’s fine. The sky has spares.',3.4);line(s,3,t,10,by.teddy,'Shhh. Wish quietly. They are shy.',3.6);line(s,4,t,16,by.cam,'Ten out of ten. No notes.',3.6);line(s,5,t,22,by.rosie,'Did everyone wish? Good. Don’t tell. …I’ll tell you later.',4.4);if(t>4&&watching(s.x,s.z,18))got('stars');return t>29}},
 rainbow:{cast:['ruby','sunny','cam','giggles','peaches'],r:1.6,when:e=>A.G.W.bow>.55&&e.night<.25,setup(s){const a=Math.atan2(.6,.72);['ruby','sunny','giggles','peaches','cam'].forEach((id,i)=>call(by[id],s.x+Math.cos(a)*(i-2)*.95,s.z-Math.sin(a)*(i-2)*.95,{rot:a,pose:'point'}))},
  tick(s,t){const a=Math.atan2(.6,.72);[['ruby','arms'],['sunny','arms'],['giggles','jump'],['peaches','point'],['cam','shoot']].forEach(([id,p])=>pose(by[id],p,a));line(s,1,t,.5,by.peaches,'LOOOOK! The sky did a drawing! 🌈',4);line(s,2,t,5,by.cam,'Nobody touch it. It’s still wet.',3.6);line(s,3,t,9.5,by.ruby,'Finally. Somebody up there accessorised.',3.8);line(s,4,t,14,by.sunny,'I’m going to nap under the blue part.',3.6);return t>21||A.G.W.bow<.2}},
 puddle:{cast:['pip'],r:.8,when:()=>A.G.W.rain>.6,setup(s){call(by.pip,s.x,s.z)},
  tick(s,t){const f=by.pip;pose(f,'jump',face(f,P.x,P.z));const p=((time+f.seed)*1.6)%1;if(p>=.74&&(s.pp??1)<.74){A.splash();for(let i=0;i<14;i++){const a=i/14*TAU,v=.9+Math.random()*.8;A.spark({x:f.x+Math.sin(a)*.12,y:.05,z:f.z+Math.cos(a)*.12,vx:Math.sin(a)*v,vy:1.3+Math.random()*1.1,vz:Math.cos(a)*v,life:.7,f:1,g:6,s:.055,t:3,c:[.82,.92,1]})}}s.pp=p;
   line(s,1,t,.4,f,'SPLASH! 💦',2.4);line(s,2,t,5,f,'Take that, puddle!',2.8);line(s,3,t,10,f,'…My sock is a fish now.',3.4);if(t>1.5&&watching(f.x,f.z))got('puddle');return t>16||A.G.W.rain<.25}}
};
function drop(){if(!scene)return;for(const id of SCENE[scene.id].cast){const f=by[id];if(f.order?.moment){f.order=null;f.path=null;f.then=null}f.noFlowers=f.gazeUp=false}gold.hide();kite.hide();hand.hide();scene=null}
function begin(id,at){const S=SCENE[id],q=at||clearing(S.r);if(!q)return false;drop();last=id;scene={id,x:q[0],z:q[1],t:0,wait:0,said:{},dt:0};S.setup(scene);return true}
function choose(E){const can=Object.keys(SCENE).filter(id=>SCENE[id].when(E)&&SCENE[id].cast.every(k=>free(by[k]))),fresh=can.filter(id=>!N['m_'+id]);const pri=['rainbow','puddle'].find(id=>fresh.includes(id)||can.includes(id)&&Math.random()<.5);const pool=fresh.length?fresh:can.filter(id=>id!==last);const id=pri||(pool.length&&any(pool));if(id&&begin(id))next=time+70+Math.random()*50;else next=time+6}

const WETSAY={ruby:'Not the hair. NOT the hair! ☂️',rosie:'The roses ordered this. ☔',sunny:'Clouds! You came down to visit!',cam:'Protect the camera. Then the people.',peaches:'My dress is drinking!',giggles:'It tickles! Heehee!',teddy:'I brought my own roof.',pip:'PUDDLE! PUDDLE! 💦'};
function rain(dt){const r=A.G.W.rain,on=r>.3&&!A.place;wet=r>.12;
  if(r>.35&&!rainSaid&&A.entered()&&!A.place){rainSaid=true;const near=L.filter(f=>!f.hidden&&Math.hypot(f.x-P.x,f.z-P.z)<16).sort(()=>Math.random()-.5).slice(0,3);near.forEach((f,i)=>setTimeout(()=>F.say(f,WETSAY[f.id],3.4),i*1500));next=Math.min(next,time+7)}
  if(r<.1)rainSaid=false;
  L.forEach((f,i)=>{const want=on&&!f.hidden&&!(f.id==='pip'&&scene?.id==='puddle')&&/walk|idle|talk|gaze|run|sit|ground|point|smell|peace|wave/.test(f.pose);f.um=clamp((f.um||0)+dt*(want?2.2:-3.5),0,1);f.umb=f.um>.02&&want;
    if(f.um>.02&&f.handR&&f.far<60&&f.far>1.5){const e=f.um*f.um*(3-2*f.um),h=f.handR;place(brolly,ORDER.indexOf(f.id),T3(h[0],h[1],h[2]),RY(f.rot),RX(-.1),RZ(.05*Math.sin(time*2+f.seed)),mm(SC(f.little?.86:1),[e,0,0,0,0,.6+.4*e,0,0,0,0,e,0,0,0,0,1]))}else brolly.hide(i)});
  brolly.on=L.some(f=>f.um>.02);if(on&&r>.6&&L.filter(f=>f.um>.9&&watching(f.x,f.z,13)).length>=2)got('umbrella')}
function update(dt,now,E){
  time=now;if(A.place){if(scene)drop();brolly.on=false;return}rain(dt);
  if(A.G.W.bow>.5&&E.night<.2&&A.entered()){const v=(Math.sin(P.yaw)*.6-Math.cos(P.yaw)*.72)/.937;if(v>.86&&P.pitch>-.25)got('rainbow');if(!scene&&next>time+4&&!N.m_bowseen&&calm()){N.m_bowseen=1;next=time+3}}
  if(scene){const S=SCENE[scene.id],s=scene;if(!goesOn()||S.cast.some(id=>!by[id].order?.moment||by[id].follow)){drop();next=time+25;return}s.dt=dt;
    if(!s.on){s.wait+=dt;if(S.cast.every(id=>there(by[id]))||s.wait>12)s.on=true}else{s.t+=dt;if(Math.hypot(P.x-s.x,P.z-s.z)>34||S.tick(s,s.t,dt))drop()}return}
  if(time>next){if(calm()&&E)choose(E);else next=time+5}}
return{update,got,begin,drop,paint,things:()=>A.staging?[]:[brolly,gold,kite,hand].filter(i=>i.on),get scene(){return scene}};
}
