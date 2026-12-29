'use strict';
/* Every flower, tree, building and creature, built from triangles. */
const SPECIES=[
 ['Daisy','innocence'],['Buttercup','cheerfulness'],['Forget-me-not','remember me'],['Tulip','love'],['Poppy','comfort'],
 ['Rose','love and devotion'],['Peony','good fortune'],['Cherry blossom','new beginnings'],['Bluebell','gratitude'],['Sunflower','loyalty'],
 ['Marigold','warmth'],['Cosmos','harmony'],['Lavender','calm'],['Hydrangea','heartfelt thanks'],['Wisteria','welcome'],
 ['Foxglove','fairy bells'],['Iris','good news'],['Lotus','purity'],['Lily','grace'],['Moonflower','sweet dreams']
];
const G1=hex('#4f9443'),G2=hex('#77b752'),G3=hex('#356f38'),WHITE=[1,1,1];

function frame(n){let u=cross(n,Math.abs(n[1])>.95?[1,0,0]:[0,1,0]);u=norm(u);return[u,norm(cross(n,u))]}
function radial(g,p,n,count,len,wid,lift,c0,c1,hi,turn=0,open=0){
  const[u,v]=frame(n);
  for(let i=0;i<count;i++){const a=i/count*TAU+turn,d=norm(add(add(mul(u,Math.cos(a)),mul(v,Math.sin(a))),mul(n,open)));
    g.petal(p,d,n,len,wid,lift,c0,c1,hi)}
}
function dome(g,p,n,r,h,sides,col,top){const[u,v]=frame(n),tip=add(p,mul(n,h));
  for(let i=0;i<sides;i++){const a=i/sides*TAU,b=(i+1)/sides*TAU,
    A=add(p,add(mul(u,Math.cos(a)*r),mul(v,Math.sin(a)*r))),B=add(p,add(mul(u,Math.cos(b)*r),mul(v,Math.sin(b)*r)));
    g.tri(A,B,tip,col,col,top||col,true)}}
function stem(g,a,b,r,col=G1){const m=[lerp(a[0],b[0],.4),lerp(a[1],b[1],.55),lerp(a[2],b[2],.4)];g.tube([a,m,b],r,r*.6,3,col,G2)}
function leaf(g,p,ang,up,len,wid,col=G2,droop=-.35){const d=norm([Math.cos(ang),up,Math.sin(ang)]);g.petal(p,d,[0,1,0],len,wid,droop*len,G3,col)}
function tuftLeaves(g,R,n,len,wid,spread){for(let i=0;i<n;i++){const a=R()*TAU,r=R()*spread;leaf(g,[Math.cos(a)*r,0,Math.sin(a)*r],a+(R()-.5),.6+R()*1.4,len*(.6+R()*.6),wid,pick([G1,G2,G3],R),-.3)}}

/* Flowers and trees are modelled in Blender (art/plants.py): a detailed one, a light one, and a dab for far away. */
function makeFlower(id,seed){const v=(seed+1)%2,k='f'+id+'_0';return{hi:plant(k,v),lo:plant(k+'L',v),far:plant(k+'F',v)}}

/* ---------- ground dressing ---------- */
function makeGrass(seed){const R=rng(seed),g=new Geo();g.sway=p=>Math.pow(clamp(p[1]/.3,0,1.3),2)*.55;
  for(let i=0;i<9;i++){const a=R()*TAU,r=Math.sqrt(R())*.3,x=Math.cos(a)*r,z=Math.sin(a)*r,h=.1+R()*.22,d=R()*TAU,w=.018,
    m=[x+Math.cos(d)*h*.18,h*.65,z+Math.sin(d)*h*.18],t=[x+Math.cos(d)*h*.55,h,z+Math.sin(d)*h*.55],c=hex('#4c8a36'),e=pick([hex('#8cc552'),hex('#a5d262'),hex('#72b34a')],R),
    A=[x-Math.sin(d)*w,0,z+Math.cos(d)*w],B=[x+Math.sin(d)*w,0,z-Math.cos(d)*w];
    g.tri(A,B,m,c,c,mixc(c,e,.7),true);g.tri(A,m,t,c,mixc(c,e,.7),e,true)}
  return g}
function makePebble(seed){const R=rng(seed),g=new Geo();for(let i=0;i<3;i++){const x=(R()-.5)*.7,z=(R()-.5)*.7,r=.04+R()*.06;g.blob([x,.008,z],r,r*.38,r*.8,pick([hex('#d8cbb0'),hex('#bfb3a0'),hex('#eadfc4')],R),hex('#8f8370'),0,.2,i+seed)}return g}

/* ---------- trees ---------- */
const BARK=hex('#8a5e48'),BARK2=hex('#5e3d34');
const makeCherry=(seed,simple)=>plant('cherry'+seed%2+(simple?'L':'')),makeRound=(seed,simple)=>plant('round'+seed%2+(simple?'L':'')),
  makeBush=(seed,simple)=>plant('bush'+seed%2+(simple?'L':'')),makeWillow=(seed,simple)=>plant('willow0'+(simple?'L':'')),makePine=()=>plant('pine0');

/* ---------- creatures ---------- */
function makeButterfly(){const g=new Geo();g.tint=0;const k=hex('#3f2e33');g.blob([0,0,0],.012,.012,.07,k,k,0);
  g.tube([[0,0,.06],[.035,.04,.12]],.003,.002,3,k);g.tube([[0,0,.06],[-.035,.04,.12]],.003,.002,3,k);
  for(const s of[-1,1]){const wing=(pts,c,tint)=>{g.tint=tint;g.sway=p=>clamp(Math.abs(p[0])/.04,0,1);for(let i=1;i<pts.length-1;i++)g.tri(pts[0],pts[i],pts[i+1],c,WHITE,WHITE);g.tint=0;g.sway=null};
    wing([[0,0,.02],[s*.09,0,.13],[s*.17,0,.1],[s*.14,0,.02],[s*.05,0,-.005]],WHITE,1);wing([[0,0,-.005],[s*.11,0,-.02],[s*.11,0,-.09],[s*.05,0,-.11]],hex('#e8e8e8'),1);
    g.tint=0;g.sway=p=>1;g.tri([s*.11,.002,.085],[s*.135,.002,.075],[s*.115,.002,.055],k);g.sway=null}
  return g}
function makeDragonfly(){const g=new Geo(),b=hex('#2fa7b5');g.tube([[0,0,-.2],[0,0,.05]],.008,.016,5,hex('#1f6f8f'),b);g.blob([0,0,.07],.028,.025,.035,b,b,1);
  for(const s of[-1,1])for(const z of[.035,-.02]){g.sway=p=>clamp(Math.abs(p[0])/.05,0,1)*.7;g.tri([0,.01,z],[s*.2,.01,z+.03],[s*.19,.01,z-.015],hex('#dff6ff'),hex('#ffffff'),hex('#bfe8f5'));g.sway=null}
  return g}
function makeDuck(body,head){const g=new Geo(),b=hex(body),h=hex(head),o=hex('#f59a2c'),k=hex('#2b2226');
  g.blob([0,.11,-.02],.19,.16,.27,b,mixc(b,[0,0,0],.18),2);g.blob([0,.2,-.25],.06,.05,.11,b,b,1);
  for(const s of[-1,1]){g.blob([s*.15,.15,-.04],.06,.09,.18,mixc(b,[0,0,0],.08),mixc(b,[0,0,0],.2),1);g.blob([s*.072,.385,.2],.017,.02,.017,k,k,0)}
  g.blob([0,.26,.14],.075,.11,.075,h,h,1);g.blob([0,.36,.17],.108,.102,.108,h,mixc(h,[0,0,0],.08),2);g.blob([0,.34,.29],.058,.024,.075,o,mixc(o,[0,0,0],.2),1);
  return g}
function makeKoi(){const g=new Geo();const w=WHITE,o=hex('#ff7a2a');g.tint=1;g.blob([0,0,.02],.09,.065,.25,o,o,2);g.tint=0;g.blob([.015,.045,.09],.055,.03,.085,w,w,1);g.blob([-.02,.04,-.07],.04,.028,.06,w,w,1);
  g.tint=1;g.tri([0,0,-.2],[0,.09,-.4],[0,-.02,-.33],o);g.tri([0,0,-.2],[0,-.02,-.33],[0,-.08,-.39],o);for(const s of[-1,1])g.tri([s*.07,0,.08],[s*.19,-.01,-.01],[s*.07,0,-.02],o);g.tint=0;return g}
function makeRabbit(fur){const g=new Geo(),f=hex(fur),d=mixc(f,[0,0,0],.16),k=hex('#2b2226'),pk=hex('#f4a9b4');
  g.blob([0,.17,-.05],.14,.14,.2,f,d,2);g.blob([0,.33,.13],.105,.1,.1,f,d,2);
  for(const s of[-1,1]){g.blob([s*.05,.52,.09],.032,.13,.022,f,f,1);g.blob([s*.05,.52,.108],.015,.095,.008,pk,pk,1);g.blob([s*.065,.355,.21],.016,.02,.014,k,k,0);g.blob([s*.09,.05,.07],.045,.045,.09,f,d,1);g.blob([s*.11,.09,-.14],.06,.08,.11,f,d,1)}
  g.blob([0,.31,.232],.018,.013,.012,pk,pk,0);g.blob([0,.2,-.25],.065,.065,.06,WHITE,hex('#e8e4e0'),1);return g}
