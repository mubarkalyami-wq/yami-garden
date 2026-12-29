'use strict';
/* Where everything goes. +x is east, -z is north, the gate is at the south. */
const POND=13, BOUND=63.5;
const AREAS=[
 {n:'Daisy Gate',x:0,z:48,c:'#f4ecb0'},{n:'Tulip Fields',x:30,z:34,c:'#f07a8a'},{n:'Sunflower Field',x:49,z:0,c:'#f5c22b'},
 {n:'Lavender Hills',x:30,z:-35,c:'#a58ae0'},{n:'Blossom Grove',x:0,z:-48,c:'#ffbcd3'},{n:'Wisteria Walk',x:-27,z:-23,c:'#8d74cc'},
 {n:'Rose Garden',x:-40,z:0,c:'#d8486a'},{n:'Moon Garden',x:-30,z:33,c:'#b9c8f5'},{n:'Lotus Pond',x:0,z:0,c:'#62b6c4'}
];
const areaAt=(x,z)=>{if(Math.hypot(x,z)<18.5)return AREAS[8];let b,d=1e9;for(let i=0;i<8;i++){const e=Math.hypot(x-AREAS[i].x,z-AREAS[i].z);if(e<d){d=e;b=AREAS[i]}}return b};

const circle=(r,n=80)=>Array.from({length:n+1},(_,i)=>[Math.cos(i/n*TAU)*r,Math.sin(i/n*TAU)*r]);
const PATHS=[
 {w:3.4,p:[[0,70],[0,14]]},{w:3.2,p:[[0,-14],[0,-42]]},{w:2.8,p:circle(34,110)},{w:2.3,p:circle(16.4,70)},
 {w:2.4,p:[[-16,0],[-41,0]]},{w:2.2,p:[[16,0],[43,0]]},{w:2,p:[[24,24],[33,33],[40,37]]},{w:2,p:[[24,-24],[33,-31],[41,-36]]},
 {w:2,p:[[-24,24],[-28,29]]},{w:2,p:circle(5.6,30).map(([x,z])=>[x-30,z+32])},{w:2,p:circle(7,36).map(([x,z])=>[x,z-49])},{w:2,p:circle(6,36).map(([x,z])=>[x-46,z])}
];
function segDist(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,t=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(px-ax-dx*t,pz-az-dz*t)}
function pathDist(x,z){let m=1e9;for(const{w,p}of PATHS)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];m=Math.min(m,segDist(x,z,a[0],a[1],b[0],b[1])-w/2)}return m}

const NOISE=(()=>{const R=rng(99),t=Array.from({length:4096},R);return(x,z)=>{const xi=Math.floor(x),zi=Math.floor(z),f=x-xi,g=z-zi,u=f*f*(3-2*f),v=g*g*(3-2*g),
  at=(i,j)=>t[((i&63)<<6)|(j&63)];return lerp(lerp(at(xi,zi),at(xi+1,zi),u),lerp(at(xi,zi+1),at(xi+1,zi+1),u),v)}})();
function heightAt(x,z){const r=Math.hypot(x,z);
  if(r<14)return -1.25*(1-smooth(11.6,13.5,r));
  if(r<69)return 0;const k=smooth(69,100,r);return k*(3+10*NOISE(x*.035,z*.035)+3*NOISE(x*.1,z*.1))}
/* the bridge arches over the pond */
const onBridge=(x,z)=>Math.abs(x)<1.75&&Math.abs(z)<14.6;
const bridgeY=z=>Math.max(0,1.75*(1-(z/14.6)**2));

const colliders=[],lamps=[],clearings=[];
/* a garden swing, the paper lanterns on the north path, and washing by the cottage */
const SWING={x:-9.2,z:42.6,rot:Math.PI/2,h:2.55,seat:.44};
const POLES=[[2.45,-19.5],[-2.45,-24.5],[2.45,-30.4],[-2.45,-30.4],[2.45,-38],[-2.45,-41]];
const solid=(x,z,r)=>colliders.push([x,z,r]);

/* ---------- painted ground ---------- */
function paintGround(flowerDots){
  const S=2048,cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d'),R=rng(4),k=S/160,X=x=>(x+80)*k;
  c.fillStyle='#69a544';c.fillRect(0,0,S,S);
  const spot=(x,z,r,col,a)=>{const g=c.createRadialGradient(X(x),X(z),0,X(x),X(z),r*k);g.addColorStop(0,col+a+')');g.addColorStop(1,col+'0)');c.fillStyle=g;c.beginPath();c.arc(X(x),X(z),r*k,0,TAU);c.fill()};
  for(let i=0;i<1700;i++)spot((R()-.5)*160,(R()-.5)*160,1+R()*4,pick(['rgba(140,190,70,','rgba(60,120,48,','rgba(168,200,84,','rgba(82,145,58,'],R),.55);
  for(const[x,z,col]of flowerDots)spot(x,z,.75,col,.34);
  c.strokeStyle='#4e8538';c.lineWidth=1.6;for(let i=0;i<26000;i++){const x=R()*S,y=R()*S;c.strokeStyle=R()<.5?'rgba(52,104,40,.55)':'rgba(176,214,98,.55)';c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*7,y-4-R()*6);c.stroke()}
  c.lineCap=c.lineJoin='round';
  const stroke=(extra,col)=>{c.strokeStyle=col;for(const{w,p}of PATHS){c.lineWidth=(w+extra)*k;c.beginPath();p.forEach(([x,z],i)=>i?c.lineTo(X(x),X(z)):c.moveTo(X(x),X(z)));c.stroke()}};
  stroke(.7,'rgba(110,128,62,.55)');stroke(.2,'#9c8052');stroke(-.15,'#bda071');stroke(-.9,'#c7ac7c');
  for(let i=0;i<52000;i++){const x=(R()-.5)*136,z=(R()-.5)*142;if(pathDist(x,z)<-.15){c.globalAlpha=.3;c.fillStyle=pick(['#dcc896','#a88c5c','#cbb482','#94794f','#e3d3ac'],R);c.beginPath();c.ellipse(X(x),X(z),1+R()*2,1+R()*1.6,R()*3,0,TAU);c.fill()}}c.globalAlpha=1;
  c.fillStyle='#4d8a86';c.beginPath();c.arc(X(0),X(0),13.7*k,0,TAU);c.fill();
  c.strokeStyle='#cdbb8e';c.lineWidth=.7*k;c.beginPath();c.arc(X(0),X(0),13.4*k,0,TAU);c.stroke();
  for(let i=0;i<900;i++){const a=R()*TAU,r=Math.sqrt(R())*12.6;spot(Math.cos(a)*r,Math.sin(a)*r,.3+R(),pick(['rgba(40,90,90,','rgba(110,150,120,','rgba(160,160,120,'],R),.6)}
  return cv;
}

/* ---------- buildings and garden things, one static model ---------- */
const WOOD=hex('#a5714c'),WOOD2=hex('#77503a'),CREAM=hex('#fff0cf'),STONE=hex('#c9c3b4'),STONE2=hex('#958f84'),RED=hex('#c6533f'),PANE=hex('#cfe9ee'),PINK=hex('#ee8aa6'),LEAF=hex('#5a9c46');
function scatterBlooms(g,R,cx,cy,cz,rx,ry,rz,n,cols,size){for(let i=0;i<n;i++){const p=[cx+(R()-.5)*2*rx,cy+(R()-.5)*2*ry,cz+(R()-.5)*2*rz],m=norm([(R()-.5),.7,(R()-.2)]);const c=pick(cols,R);radial(g,p,m,5,size,size*.6,size*.3,c,mixc(c,WHITE,.3),false,R()*6);dome(g,p,m,size*.25,size*.25,3,hex('#ffd93a'))}}
function greenery(g,R,p,spread,n,len=.18){for(let i=0;i<n;i++)leaf(g,add(p,[(R()-.5)*spread,(R()-.5)*spread,(R()-.5)*spread]),R()*TAU,R()-.4,len,len*.42,pick([G1,G2,G3],R),-.2)}

function cottage(){
  const g=new Geo(),R=rng(31);
  g.box(0,.2,0,5.4,.4,4.4,STONE2);g.box(0,1.7,0,5,2.8,4,CREAM);
  const roofY=3.05,top=5.2;
  for(const s of[-1,1]){g.quad([-2.95,roofY-.15,s*2.55],[2.95,roofY-.15,s*2.55],[2.95,top,0],[-2.95,top,0],RED,mixc(RED,WHITE,.12));
    for(let i=1;i<7;i++){const t=i/7,y=lerp(roofY-.15,top,t)+.03,z=s*2.55*(1-t);g.box(0,y,z,5.9,.05,.07,mixc(RED,[0,0,0],.22))}}
  for(const s of[-1,1])g.tri([s*2.5,3.08,2],[s*2.5,3.08,-2],[s*2.5,top-.2,0],CREAM);
  g.box(0,top,0,6.05,.16,.22,WOOD2);
  for(const x of[-2.5,2.5])for(const z of[-2,2])g.box(x,1.7,z,.18,2.85,.18,WOOD2);
  g.box(0,3.05,2.02,5.1,.14,.08,WOOD2);
  g.box(0,1.15,2.03,1.05,1.95,.1,hex('#6e8f6a'));g.box(0,2.18,2.07,1.25,.14,.16,WOOD2);g.blob([.32,1.1,2.11],.06,.06,.04,hex('#f4c453'),hex('#c89428'),1);
  const win=(x,y,z,rot)=>{const w=new Geo();w.box(0,0,0,1.05,1,.08,WOOD2);w.glow=1;w.box(0,0,.05,.85,.8,.02,PANE);w.glow=0;w.box(0,0,.08,.07,.82,.03,WOOD2);w.box(0,0,.08,.87,.07,.03,WOOD2);
    w.box(0,-.66,.16,1.15,.22,.3,WOOD);greenery(w,R,[0,-.52,.2],.3,6,.16);for(let i=0;i<9;i++)scatterBlooms(w,R,-.45+i*.11,-.47,.24,.02,.05,.08,1,[PINK,hex('#ffd23f'),hex('#ff7b5a'),WHITE],.08);
    for(const s of[-1,1])w.box(s*.68,0,.03,.26,1,.06,hex('#6e8f6a'));g.place(w,x,y,z,rot)};
  win(-1.6,1.7,2.04,0);win(1.6,1.7,2.04,0);win(2.54,1.7,0,Math.PI/2);win(-2.54,1.7,0,-Math.PI/2);win(0,1.7,-2.04,Math.PI);
  g.glow=1;g.cyl(0,4,1.3,.01,.01,.01,4,PANE);g.glow=0;
  g.box(1.5,4.7,-.8,.6,1.6,.6,hex('#b96a52'));g.box(1.5,5.55,-.8,.74,.14,.74,STONE2);
  for(let i=0;i<150;i++){const y=R()*R()*2.6+.2;leaf(g,[-2.53,y,-1.9+R()*1.6*(1-y/4)],Math.PI+(R()-.5),(R()-.5),.2,.1,pick([G1,G3],R),-.2)}
  for(let i=0;i<5;i++)g.cyl((R()-.5)*.3,.02,2.6+i*.7,.34,.3,.07,9,STONE);
  return g}

function archFrame(g,R,half,h,vineCols,blooms){
  const pts=[[-half,0,0],[-half,h*.62,0]];for(let i=1;i<12;i++){const a=Math.PI-i/12*Math.PI;pts.push([Math.cos(a)*half,h*.62+Math.sin(a)*h*.38,0])}pts.push([half,h*.62,0],[half,0,0]);
  for(const z of[-.3,.3])g.tube(pts.map(p=>[p[0],p[1],z]),.055,.055,5,vineCols);
  for(let i=0;i<pts.length-1;i++)for(let k=0;k<3;k++){const p=mixc(pts[i],pts[i+1],k/3);g.box(p[0],p[1],0,.05,.05,.62,vineCols);
    if(p[1]>.25){greenery(g,R,p,.4,7,.17);if(blooms)scatterBlooms(g,R,p[0],p[1],p[2],.22,.2,.44,3,blooms,.13)}}
}
function lantern(g,x,z){g.cyl(x,0,z,.28,.22,.14,8,STONE2);g.cyl(x,.14,z,.11,.09,.72,8,STONE);g.cyl(x,.86,z,.24,.26,.1,8,STONE);
  g.glow=1;g.box(x,1.14,z,.28,.34,.28,hex('#ffe9b0'));g.glow=0;for(const a of[-1,1])for(const b of[-1,1])g.box(x+a*.16,1.14,z+b*.16,.07,.38,.07,STONE);
  g.cyl(x,1.33,z,.44,.06,.3,8,STONE2);g.blob([x,1.68,z],.08,.09,.08,STONE,STONE2,1);lamps.push([x,1.15,z]);solid(x,z,.35)}
function lampPost(g,x,z){const k=hex('#3f5a4c');g.cyl(x,0,z,.14,.11,.3,8,k);g.cyl(x,.3,z,.055,.045,2.3,8,k);g.cyl(x,2.56,z,.17,.19,.06,6,k);
  g.glow=1;g.cyl(x,2.62,z,.13,.19,.32,6,hex('#ffeec0'));g.glow=0;g.cyl(x,2.94,z,.27,.03,.2,6,k);lamps.push([x,2.78,z]);solid(x,z,.2)}
function bench(g,x,z,rot){const b=new Geo();for(let i=0;i<3;i++)b.box(0,.45,-.18+i*.18,1.6,.06,.15,WOOD);for(let i=0;i<2;i++)b.box(0,.74+i*.2,-.3,1.6,.14,.05,WOOD);
  for(const s of[-.72,.72]){b.box(s,.22,0,.08,.45,.48,WOOD2);b.box(s,.7,-.3,.08,.6,.08,WOOD2);b.box(s,.6,0,.08,.06,.5,WOOD2)}g.place(b,x,0,z,rot);solid(x,z,.75)}
function mushrooms(g,R,x,z){for(let i=0;i<5;i++){const px=x+(R()-.5)*.8,pz=z+(R()-.5)*.8,h=.1+R()*.16,r=h*.75;g.cyl(px,0,pz,r*.32,r*.26,h,6,CREAM);g.blob([px,h,pz],r,r*.55,r,hex('#e4503c'),hex('#b8332a'),1);
  for(let k=0;k<5;k++){const a=k*1.4+i;g.blob([px+Math.cos(a)*r*.55,h+r*.45,pz+Math.sin(a)*r*.55],r*.13,r*.09,r*.13,WHITE,WHITE,0)}}}
function rock(g,R,x,y,z,r){g.blob([x,y,z],r,r*.62,r*.85,hex('#b8b6ac'),hex('#6f7268'),1,.22,R()*99);if(R()<.5)g.blob([x,y+r*.42,z],r*.6,r*.24,r*.55,hex('#8cb556'),hex('#5c8a40'),1,.2,3)}
function cat(g,x,y,z){const o=hex('#e9a05a'),d=hex('#b9713a'),k=hex('#4a2f2a');g.blob([x,y+.14,z],.3,.16,.22,o,d,2);g.blob([x+.25,y+.2,z+.08],.14,.125,.13,o,d,2);
  for(const s of[-1,1]){g.tri([x+.25+s*.11,y+.27,z+.1],[x+.25+s*.035,y+.32,z+.1],[x+.25+s*.1,y+.4,z+.11],d);g.box(x+.25+s*.05,y+.21,z+.21,.045,.008,.008,k)}
  g.blob([x+.25,y+.175,z+.205],.018,.014,.012,PINK,PINK,0);g.tube([[x-.25,y+.12,z],[x-.33,y+.07,z+.17],[x-.1,y+.05,z+.28],[x+.14,y+.05,z+.26]],.055,.035,6,d,o)}
function frog(g,x,y,z,rot){const f=new Geo(),gr=hex('#79c251'),d=hex('#4d8f37'),k=hex('#1f1b1d');f.blob([0,.07,0],.11,.075,.13,gr,d,2);
  for(const s of[-1,1]){f.blob([s*.055,.15,.07],.038,.038,.038,gr,d,1);f.blob([s*.06,.158,.1],.016,.018,.012,k,k,0);f.blob([s*.11,.03,-.04],.05,.03,.08,gr,d,1)}g.place(f,x,y,z,rot)}

function buildStatics(){
  const g=new Geo(),R=rng(77);
  /* welcome arch and picket fence */
  {const a=new Geo();archFrame(a,R,2.2,3.7,WOOD,[PINK,hex('#ffd23f'),hex('#ff6f91'),WHITE,hex('#b79cf2')]);g.place(a,0,0,57);solid(-2.2,57,.3);solid(2.2,57,.3)}
  const F=65.5,n=560;for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a)*F,z=Math.sin(a)*F;if(z>0&&Math.abs(x)<3)continue;if(typeof HID!=='undefined'&&Math.hypot(x-HID.fence[0],z-HID.fence[1])<.62)continue;
    const p=new Geo();p.box(0,.42,0,.13,.84,.05,CREAM);p.cyl(0,.84,0,.092,.001,.13,4,CREAM,false);g.place(p,x,0,z,Math.PI/2-a);
    if(i%2===0){const b=a+TAU/n;for(const y of[.3,.66]){const p2=[Math.cos(a+TAU/n*2)*F,y,Math.sin(a+TAU/n*2)*F];if(!(z>0&&Math.abs(p2[0])<3))g.tube([[x,y,z],p2],.028,.028,3,CREAM)}}}
  /* bridge */
  for(let z=-14.4;z<14.5;z+=.42){const y=bridgeY(z),p=new Geo();p.box(0,0,0,3.5,.1,.37,mixc(WOOD,WOOD2,R()*.5));g.place(p,0,y-.03,z)}
  for(const s of[-1.7,1.7]){const rail=[],low=[];for(let z=-14.6;z<=14.7;z+=1.0428){rail.push([s,bridgeY(z)+1,z]);low.push([s,bridgeY(z)-.14,z])}
    g.tube(rail,.08,.08,6,hex('#c4553f'));g.tube(low,.13,.13,6,hex('#a8432f'));
    for(let i=0;i<=28;i++){const z=-14.6+i*1.0428,y=bridgeY(z);g.box(s,y+.48,z,.13,1.05,.13,hex('#c4553f'));if(i%7===0){g.blob([s,y+1.14,z],.13,.15,.13,hex('#e8c66a'),hex('#b88f38'),1)}}}
  for(const z of[-7,7])for(const s of[-1.4,1.4])g.cyl(s,-1.3,z,.2,.18,1.3+bridgeY(z),8,WOOD2);
  /* pond edge: rocks and frogs */
  for(let i=0;i<120;i++){const a=i/120*TAU+R()*.03,r=13.25+R()*.5,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<2.4)continue;rock(g,R,x,Math.hypot(x-7.5,z-11.2)<2.1?-3:.02,z,.22+R()*R()*.7)}/* none through the dock */
  for(const[x,z]of[[12.7,4.4],[-11,7.6],[6,-12.3],[-13,-3]])frog(g,x,.36,z,Math.atan2(-x,-z));
  /* cottage with the sleeping cat */
  g.place(cottage(),45,0,-40,-.78);solid(45,-40,3.2);solid(43.7,-41.3,2.2);solid(46.4,-38.7,2.2);
  bench(g,39.5,-40.5,.2);
  /* windmill tower */
  g.cyl(44,0,37,2.3,1.5,6.2,12,CREAM);g.cyl(44,0,37,2.45,2.38,.6,12,STONE2);g.cyl(44,6.2,37,1.95,.05,2.1,12,RED);g.blob([44,8.35,37],.14,.2,.14,hex('#e8c66a'),hex('#b88f38'),1);
  {const d=new Geo();d.box(0,.95,0,1,1.7,.1,WOOD2);d.glow=1;d.box(0,3.3,-.22,.6,.6,.1,PANE);d.glow=0;d.box(0,3.3,-.15,.06,.62,.03,WOOD2);g.place(d,42.4,0,35.4,-2.36+0);}
  solid(44,37,2.6);
  /* gazebo in the rose garden */
  g.cyl(-46,0,0,3.1,3,.16,6,STONE);for(let i=0;i<6;i++){const a=i*TAU/6+.52,x=-46+Math.cos(a)*2.7,z=Math.sin(a)*2.7;g.cyl(x,.16,z,.11,.1,2.9,8,CREAM);g.cyl(x,3,z,.18,.18,.12,8,CREAM);solid(x,z,.22);
    const b=(i+1)*TAU/6+.52,q=[-46+Math.cos(b)*2.7,3.05,Math.sin(b)*2.7];g.tube([[x,3.05,z],q],.08,.08,5,CREAM);if(i!==5)g.tube([[x,.95,z],[q[0],.95,q[2]]],.05,.05,4,CREAM);
    greenery(g,R,[x,1.8+R(),z],.45,26,.16);scatterBlooms(g,R,x,1.9,z,.22,.8,.22,14,[PINK,hex('#d8486a'),WHITE],.085)}
  g.cyl(-46,3.1,0,3.5,.1,1.7,6,hex('#6f9e96'),false);g.cyl(-46,3.05,0,3.5,3.5,.08,6,CREAM);g.blob([-46,4.95,0],.17,.24,.17,hex('#e8c66a'),hex('#b88f38'),1);
  g.cyl(-46,2.5,0,.015,.015,.8,4,WOOD2);g.glow=1;g.blob([-46,2.4,0],.19,.23,.19,hex('#ffe9b0'),hex('#ffd680'),1);g.glow=0;lamps.push([-46,2.4,0]);
  bench(g,-47.3,0,Math.PI/2);
  /* rose arches on the west path */
  for(let x=-21;x>-36;x-=3.8){const a=new Geo();archFrame(a,R,1.55,3.1,WOOD2,[PINK,hex('#d8486a'),hex('#ffc7d6'),hex('#b92e50')]);g.place(a,x,0,0,Math.PI/2);solid(x,-1.55,.2);solid(x,1.55,.2)}
  /* wisteria pergola over the ring path */
  const post=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
  let prev=null;for(let d=202;d<=250;d+=6){const a=d*Math.PI/180,i=post(a,32.2),o=post(a,35.8);
    for(const[x,z]of[i,o]){g.cyl(x,0,z,.14,.11,3.25,7,WOOD2);solid(x,z,.22);greenery(g,R,[x,1.4+R()*1.6,z],.4,30,.15);g.tube([[x+.14,0,z],[x-.1,1.1,z+.12],[x+.08,2.2,z-.14],[x,3.2,z]],.035,.03,4,BARK)}
    g.tube([[i[0],3.25,i[1]],[o[0],3.25,o[1]]],.09,.09,5,WOOD);
    if(prev){for(let k=0;k<=4;k++){const u=k/4,p=[lerp(prev[0][0],prev[1][0],u),3.34,lerp(prev[0][1],prev[1][1],u)],q=[lerp(i[0],o[0],u),3.34,lerp(i[1],o[1],u)];g.tube([p,q],.05,.05,4,WOOD);
        for(let j=0;j<5;j++)greenery(g,R,mixc(p,q,j/5),.7,8,.2)}}
    prev=[i,o]}
  /* fountain */
  const fx=-30,fz=32;g.cyl(fx,0,fz,2.5,2.5,.55,20,STONE,false);g.cyl(fx,0,fz,2.15,2.15,.55,20,STONE2,false);
  for(let i=0;i<20;i++){const a=i*TAU/20,b=(i+1)*TAU/20,P=(q,r)=>[fx+Math.cos(q)*r,.55,fz+Math.sin(q)*r];g.quad(P(a,2.15),P(b,2.15),P(b,2.6),P(a,2.6),CREAM)}
  g.cyl(fx,0,fz,.42,.26,1.5,10,STONE);g.cyl(fx,1.45,fz,.3,1.05,.34,14,STONE,false);g.cyl(fx,1.79,fz,1.05,1,.07,14,CREAM,false);g.cyl(fx,1.7,fz,.13,.1,.75,8,STONE);g.blob([fx,2.55,fz],.2,.24,.2,CREAM,STONE,2);solid(fx,fz,2.8);
  /* lanterns, lamps, benches */
  for(const[x,z]of[[-2.4,-20],[2.4,-28],[-2.4,-36],[7.2,-45],[-7.2,-45],[-18,0.1-2.2],[18,2.2]])lantern(g,x,z);
  for(const[x,z]of[[2.4,50],[-2.4,36],[2.4,22],[-24,25],[-35,27],[24,26],[-25,-21],[37,2.2],[24,-27],[-36,-3]])lampPost(g,x,z);
  bench(g,2.9,43,-Math.PI/2);bench(g,-2.9,30,Math.PI/2);bench(g,6.4,-53,-.73);bench(g,-6.4,-53,.73);bench(g,-35.5,36,1.9);bench(g,18.6,-4,-Math.PI/2);
  /* picnic by the gate */
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){const x=7+i*.34,z=45+j*.34;g.quad([x,.06,z],[x,.06,z+.34],[x+.34,.06,z+.34],[x+.34,.06,z],(i+j)%2?hex('#e2645c'):CREAM)}
  g.box(8.1,.24,46.2,.62,.34,.42,WOOD);g.tube([[7.82,.38,46.2],[7.9,.66,46.2],[8.1,.74,46.2],[8.3,.66,46.2],[8.38,.38,46.2]],.028,.028,5,WOOD2);
  for(const[x,z,c]of[[8.9,45.8,'#e0453c'],[9.15,46.15,'#e0453c'],[8.7,46.5,'#a8cf4a']])g.blob([x,.17,z],.11,.1,.11,hex(c),mixc(hex(c),[0,0,0],.3),2);
  g.cyl(7.9,.07,47,.12,.14,.22,10,hex('#8fc0d8'));
  /* scarecrow */
  g.cyl(54,0,8,.07,.06,1.9,6,WOOD2);g.box(54,1.55,8,.1,.1,1.5,WOOD);g.box(54,1.33,8,.3,.75,.62,hex('#5e86b4'));g.blob([54,2.02,8],.25,.26,.25,hex('#e8cc8c'),hex('#c2a266'),2);
  g.cyl(54,2.17,8,.48,.46,.05,14,hex('#e2bd5a'));g.cyl(54,2.2,8,.25,.16,.26,12,hex('#d6ac48'));for(const s of[-1,1]){g.blob([53.77,2.06,8+s*.09],.03,.035,.03,WOOD2,WOOD2,0);for(let i=0;i<9;i++)leaf(g,[54,1.52,8+s*.75],s*Math.PI/2+(R()-.5),-R(),.22,.02,hex('#e8c257'))}solid(54,8,.4);
  /* wheelbarrow of blooms, watering can, birdbath */
  {const w=new Geo();w.box(0,.45,0,1,.34,.7,hex('#c8604a'));w.cyl(.62,0,0,.01,.01,.01,4,WOOD);for(let i=0;i<14;i++){const a=i/14*TAU,b=(i+1)/14*TAU;w.tube([[.62+Math.cos(a)*.23,.23+Math.sin(a)*.23,0],[.62+Math.cos(b)*.23,.23+Math.sin(b)*.23,0]],.05,.05,5,hex('#4a4044'))}
    for(const s of[-.27,.27]){w.tube([[.62,.25,s*.4],[0,.34,s],[-.95,.62,s]],.035,.035,5,WOOD);w.box(-.35,.15,s,.07,.32,.07,WOOD2)}greenery(w,R,[0,.66,0],.55,30,.2);scatterBlooms(w,R,0,.74,0,.42,.1,.28,30,[PINK,hex('#ffd23f'),hex('#ff7b5a'),WHITE,hex('#a58ae0')],.1);g.place(w,19,0,29,.6);solid(19,29,.8)}
  g.cyl(-4,0,49,.2,.22,.4,12,hex('#7fb0a8'));g.tube([[-3.8,.12,49],[-3.55,.32,49],[-3.4,.46,49]],.045,.035,7,hex('#7fb0a8'));g.tube([[-4.2,.38,49],[-4.33,.28,49],[-4.22,.08,49]],.028,.028,5,hex('#5a8f88'));
  g.cyl(8,0,-40,.2,.13,.85,10,STONE);g.cyl(8,.85,-40,.2,.55,.18,14,STONE);g.cyl(8,1.03,-40,.55,.5,.05,14,CREAM,false);g.cyl(8,1,-40,.46,.46,.02,14,hex('#7cc0d0'));frog(g,8.42,1.07,-40,-1.6);solid(8,-40,.6);
  /* a ring bench under the great cherry */
  for(let i=0;i<22;i++){const a=i/22*TAU,p=new Geo();p.box(0,.45,0,.72,.08,.5,WOOD);p.box(0,.22,0,.1,.42,.42,WOOD2);g.place(p,Math.cos(a)*2.3,0,-49+Math.sin(a)*2.3,Math.PI/2-a)}solid(0,-49,2.6);
  /* mushrooms, rocks, toadstool corners */
  for(const[x,z]of[[-12,-44],[13,-53],[-38,-22],[-20,44],[58,-18],[-55,22],[22,56]]){mushrooms(g,R,x,z);rock(g,R,x+1.1,.1,z+.4,.5)}
  for(let i=0;i<70;i++){const a=R()*TAU,r=62+R()*2.5,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>0&&Math.abs(x)<5)continue;rock(g,R,x,.05,z,.3+R()*.6)}
  /* swing frame wound with flowers */
  {const s=new Geo(),H=SWING.h;for(const x of[-1.3,1.3]){for(const z of[-.75,.75])s.tube([[x*1.08,0,z],[x,H,0]],.06,.05,6,WOOD2,WOOD);s.tube([[x*1.05,.9,-.48],[x*1.05,.9,.48]],.035,.035,5,WOOD);greenery(s,R,[x,1.5,0],.5,40,.16);scatterBlooms(s,R,x,1.9,0,.14,.6,.2,16,[PINK,hex('#ffd23f'),WHITE,hex('#b79cf2')],.09)}
    s.tube([[-1.5,H,0],[1.5,H,0]],.07,.07,7,WOOD);for(let i=0;i<12;i++){greenery(s,R,[-1.3+i*.236,H+.04,0],.2,7,.15);scatterBlooms(s,R,-1.3+i*.236,H+.06,0,.08,.06,.1,2,[PINK,WHITE,hex('#ffd23f')],.09)}
    g.place(s,SWING.x,0,SWING.z,SWING.rot);const c=Math.cos(SWING.rot),q=Math.sin(SWING.rot);for(const x of[-1.4,1.4])for(const z of[-.75,.75])solid(SWING.x+c*x+q*z,SWING.z-q*x+c*z,.1);clearings.push([SWING.x,SWING.z,2.3])}
  /* lantern poles */
  for(const[x,z]of POLES){const d=-Math.sign(x);g.cyl(x,0,z,.09,.07,.12,7,STONE2);g.tube([[x,.1,z],[x,1.7,z],[x+d*.1,2.12,z],[x+d*.42,2.22,z]],.04,.028,6,WOOD2,WOOD);solid(x,z,.14)}
  /* washing line */
  {const A=[35.6,-46.4],B=[41.6,-49.2],cols=[hex('#fffdf6'),hex('#bcd8ee'),hex('#fffdf6'),hex('#f6c9cf'),hex('#fff3d0')];for(const[x,z]of[A,B]){g.cyl(x,0,z,.07,.055,2.15,7,WOOD2);g.tube([[x-.3,2.05,z+.14],[x+.3,2.05,z-.14]],.03,.03,5,WOOD);solid(x,z,.15);clearings.push([x,z,1])}
    const at=t=>[lerp(A[0],B[0],t),2.1-.2*Math.sin(t*Math.PI),lerp(A[1],B[1],t)];g.tube(Array.from({length:13},(_,i)=>at(i/12)),.012,.012,4,CREAM);
    cols.forEach((c,k)=>{const t0=.05+k*.19,w=.155,H=k%2?.8:1.25;g.sway=p=>clamp((2.1-p[1])/1.1,0,1)*2.4;for(let i=0;i<6;i++)for(let j=0;j<6;j++){const P=(a,b)=>{const p=at(t0+w*a/6);return[p[0]+Math.sin(a*1.6+k)*.03*b/3,p[1]-H*b/6,p[2]+Math.cos(a*1.4+k)*.05*b/3]};g.quad(P(i,j+1),P(i+1,j+1),P(i+1,j),P(i,j),k===1&&j%2?hex('#ffffff'):c)}g.sway=null;g.box(...at(t0+.01),.03,.1,.03,WOOD);g.box(...at(t0+w-.01),.03,.1,.03,WOOD)});clearings.push([38.6,-47.8,2.2]);
    g.cyl(37.2,0,-46.2,.34,.4,.3,12,WOOD,false);g.blob([37.2,.28,-46.2],.33,.12,.33,hex('#fffdf6'),hex('#cfd6e2'),1)}
  /* tea and cake on the picnic cloth */
  clearings.push([8.36,46.36,2.6]);
  {const T=(x,z,r)=>{g.cyl(x,.07,z,r*1.7,r*1.9,.015,12,CREAM);g.cyl(x,.085,z,r*.7,r,.075,10,CREAM);g.cyl(x,.15,z,r*.85,r*.85,.004,10,hex('#a8623a'))};T(8.55,46.95,.055);T(9.1,46.8,.055);T(7.55,46.45,.055);
    g.blob([8.8,.2,47.35],.13,.12,.13,hex('#8fc0d8'),hex('#5f93b4'),2);g.tube([[8.9,.17,47.35],[8.98,.22,47.35],[9.03,.29,47.35]],.025,.016,6,hex('#8fc0d8'));g.tube([[8.68,.25,47.35],[8.6,.21,47.35],[8.68,.14,47.35]],.014,.014,5,hex('#5f93b4'));g.blob([8.8,.325,47.35],.03,.025,.03,hex('#fff3d0'),hex('#e8c66a'),1);
    g.cyl(8.25,.07,47.2,.2,.21,.02,16,CREAM);g.cyl(8.25,.09,47.2,.16,.155,.09,16,hex('#f7d9b0'));g.cyl(8.25,.17,47.2,.165,.15,.035,16,hex('#fffaf0'));for(let i=0;i<7;i++){const a=i/7*TAU;g.blob([8.25+Math.cos(a)*.105,.222,47.2+Math.sin(a)*.105],.025,.028,.025,hex('#e0453c'),hex('#a82a2a'),1)}}
  return g;
}
function windmillBlades(){const g=new Geo();for(let i=0;i<4;i++){const b=new Geo();b.box(0,2,0,.12,3.8,.08,WOOD2);for(let k=0;k<9;k++)b.box(.45,.9+k*.34,0,.85,.06,.04,WOOD);b.box(.87,2.26,0,.06,2.8,.05,WOOD);b.quad([.06,.9,-.02],[.85,.9,-.02],[.85,3.6,-.02],[.06,3.6,-.02],CREAM);
  const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);for(let k=0;k<b.p.length;k+=3){const x=b.p[k],y=b.p[k+1];b.p[k]=c*x-s*y;b.p[k+1]=s*x+c*y;const nx=b.n[k],ny=b.n[k+1];b.n[k]=c*nx-s*ny;b.n[k+1]=s*nx+c*ny}g.place(b,0,0,0)}
  g.blob([0,0,.05],.26,.26,.3,WOOD,WOOD2,1);return g}

/* ---------- planting plan ---------- */
function planFlowers(){
  const R=rng(2026),out=[];const TINTS={tulip:['#ff5d6c','#ff9cc0','#ffd23f','#b47ae8','#fff3dd','#ff8a3c'],rose:['#e8405f','#ff8fb0','#ffd9b8','#c81f45','#fff0ea'],
    peony:['#ff9ec0','#ffc4d8','#e8628f','#fff0f4'],cosmos:['#ff82bd','#e8509f','#ffd6ea','#ffffff'],hydra:['#8ea6ff','#b89af0','#ff9ccc','#8fd0f0'],lily:['#ffffff','#ff9d3c','#ffaecb','#ffe06a']};
  const blocked=(x,z,pad)=>colliders.some(c=>(x-c[0])**2+(z-c[1])**2<(c[2]+pad)**2)||clearings.some(c=>(x-c[0])**2+(z-c[1])**2<c[2]**2);
  const plant=(id,x,z,o={})=>{if(pathDist(x,z)<.25||Math.hypot(x,z)<14.1||Math.hypot(x,z)>64.3||blocked(x,z,.35))return;
    const t=id===3?TINTS.tulip:id===5?TINTS.rose:id===6?TINTS.peony:id===11?TINTS.cosmos:id===13?TINTS.hydra:id===18?TINTS.lily:null;
    out.push({id,x,y:0,z,rot:o.rot??R()*TAU,s:(o.s||1)*(.82+R()*.36),tint:t?hex(o.tint||pick(t,R)):[1,1,1]})};
  const grid=(x0,x1,z0,z1,step,fn)=>{for(let x=x0;x<x1;x+=step)for(let z=z0;z<z1;z+=step)fn(x+(R()-.5)*step*.8,z+(R()-.5)*step*.8)};
  const patch=(x,z,list,f=.13)=>list[clamp(Math.floor((NOISE(x*f+7,z*f+3)-.15)*1.45*list.length),0,list.length-1)];
  grid(-24,24,37,63,.86,(x,z)=>plant(patch(x,z,[0,1,2,0],.17),x,z));
  for(let z=18,row=0;z<53;z+=1.25,row++)for(let x=8;x<52;x+=.72){if(Math.hypot(x-31,z-35)<19)plant(3,x+(R()-.5)*.25,z+(R()-.5)*.25,{tint:TINTS.tulip[(row>>1)%6]})}
  grid(36,63,-19,19,.95,(x,z)=>{if(x>45.5)plant(9,x,z,{rot:-1.15+(R()-.5)*.4});else plant(patch(x,z,[10,11,10],.2),x,z)});
  for(let k=-26;k<27;k+=1.7)for(let t=-20;t<20;t+=.8){const x=30+(t+k)*.707,z=-35+(t-k)*.707;if(Math.hypot(x-30,z+35)<19)plant(12,x+(R()-.5)*.25,z+(R()-.5)*.25)}
  grid(9,50,-58,-18,3.1,(x,z)=>{if(Math.hypot(x-30,z+35)>=18&&Math.hypot(x-30,z+35)<23)plant(13,x,z)});
  grid(-22,22,-63,-34,.95,(x,z)=>{if(NOISE(x*.2,z*.2)>.3)plant(patch(x,z,[8,8,2,8],.15),x,z)});
  grid(-50,-12,-54,-13,.95,(x,z)=>{const r=Math.hypot(x,z);if(r<30.8&&r>20)plant(patch(x,z,[16,13,16],.2),x,z);else if(r>=36.8&&r<53)plant(patch(x,z,[15,13,15,16],.16),x,z);else if(r>=30.8&&r<36.8)plant(16,x,z,{s:.8})});
  grid(-62,-30,-17,17,.9,(x,z)=>{const r=Math.hypot(x+46,z),a=Math.atan2(z,x+46),gap=Math.abs(Math.sin(a*2))*r<.8;if(r>6.8&&r<9.3)plant(6,x,z);else if(r>=9.3&&r<15.5&&!gap)plant(5,x,z,{tint:TINTS.rose[Math.floor(r/1.7)%5]})});
  grid(-52,-13,16,52,.92,(x,z)=>{if(Math.hypot(x+31,z-33)<19)plant(patch(x,z,[19,18,19,4,19],.15),x,z)});
  grid(-18,18,-18,18,.95,(x,z)=>{const r=Math.hypot(x,z);if(r>17.6&&r<20.5&&NOISE(x*.4,z*.4)>.42)plant(patch(x,z,[16,18,2,16],.3),x,z)});
  /* wildflower meadow everywhere else */
  const taken=new Set(out.map(f=>(f.x>>1)+','+(f.z>>1)));
  grid(-63,63,-63,63,1.55,(x,z)=>{if(!taken.has((x>>1)+','+(z>>1))&&NOISE(x*.11+40,z*.11)>.36)plant(patch(x,z,[0,4,11,1,2,4,11],.07),x,z)});
  /* lotus on the water */
  for(let i=0;i<120&&out.filter(f=>f.id===17).length<38;i++){const a=R()*TAU,r=4+Math.sqrt(R())*7.4,x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(Math.abs(x)>3&&!out.some(f=>f.id===17&&Math.hypot(f.x-x,f.z-z)<1.5))out.push({id:17,x,y:-.1,z,rot:R()*TAU,s:.8+R()*.5,tint:[1,1,1]})}
  return out;
}
const TREES=(()=>{const R=rng(8),t=[];const put=(kind,x,z,s,pad=.5)=>{if(Math.hypot(x,z)<65&&pathDist(x,z)<.5)return;t.push({kind,x,z,s,rot:R()*TAU,y:heightAt(x,z)});if(Math.hypot(x,z)<65)solid(x,z,pad*s)};
  t.push({kind:'cherry',x:0,z:-49,s:2,rot:.4,y:0});
  for(const[x,z]of[[-10,-41],[10,-41],[-15,-49],[15,-49],[-11,-58],[11,-58],[0,-61.5],[-20,-57],[21,-57],[-18,-40],[19,-40],[5,-27],[-5,-22]])put('cherry',x,z,.95+R()*.35);
  for(const[x,z]of[[-18.5,9],[19,10],[-19,-9]])put('willow',x,z,1.05,.55);
  for(const[x,z]of[[-10,54],[11,55],[-23,49],[25,50],[-44,-28],[-52,-18],[56,-26],[13,28],[-12,27],[-57,18],[55,22],[-42,45],[42,52],[20,-22],[-21,19]])put('round',x,z,.95+R()*.4);
  for(let i=0;i<64;i++){const a=i/64*TAU+R()*.06,r=67.5+R()*3,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>0&&Math.abs(x)<7)continue;t.push({kind:pick(['round','pine','round','cherry'],R),x,z,s:.9+R()*.7,rot:R()*TAU,y:heightAt(x,z),far:true})}
  for(let i=0;i<420;i++){const a=R()*TAU,r=73+R()*52,x=Math.cos(a)*r,z=Math.sin(a)*r;t.push({kind:pick(['round','pine','pine','round'],R),x,z,s:.9+R()*1.1,rot:R()*TAU,y:heightAt(x,z)-.2,far:true})}
  for(let i=0;i<190;i++){const a=R()*TAU,r=19+R()*46,x=Math.cos(a)*r,z=Math.sin(a)*r;if(pathDist(x,z)>.9&&(r>57||NOISE(x*.3,z*.3)>.72))t.push({kind:'bush',x,z,s:.7+R()*.7,rot:R()*TAU,y:0})}
  return t})();

/* painted cumulus: white is sunlit, dark is shade; the sky shader gives the colours of the hour */
function paintClouds(){
  const W=3072,H=768,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},cv=mk(W,H),out=cv.getContext('2d'),R=rng(64);
  const cloud=(cx,base,w,h,n)=>{
    const cw=Math.ceil(w*3),ch=Math.ceil(h+w*.8),t=mk(cw,ch),x=t.getContext('2d'),ox=cw/2,oy=h+w*.38,L=[];
    const puff=(X,Y,r,v,soft)=>{const g=x.createRadialGradient(X-r*.2,Y-r*.3,r*.1,X,Y,r),c=(k,a)=>{const u=Math.round(clamp(v*k,0,1)*255);return`rgba(${u},${u},${u},${a})`};
      g.addColorStop(0,c(1.05,1));g.addColorStop(.6,c(1,1));g.addColorStop(soft?.75:.88,c(.95,soft?.75:1));g.addColorStop(1,c(.93,0));x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill()};
    for(let i=0;i<n;i++){const k=Math.pow(R(),1.15),wd=w*(1-k*.66)*(1+.22*Math.sin(k*8+cx)),side=R()*2-1,e=Math.sqrt(1-side*side*.8);L.push([ox+side*wd*.95,oy-k*h*(.55+.45*e),(1-k*.42)*w*(.07+R()*R()*.2),k])}
    L.sort((a,b)=>b[3]-a[3]);
    for(const[X,Y,r]of L)puff(X,Y,r,.5);
    for(const[X,Y,r,k]of L)puff(X-r*.1,Y-r*.13,r*.93,.68+k*.18);
    for(const[X,Y,r,k]of L)if(R()<.8)puff(X-r*.22,Y-r*.26,r*.72,.9+k*.14,true);
    for(let i=0;i<n*.9;i++){const q=L[R()*n|0],r=q[2]*(.18+R()*.3),a=-2.6+R()*2.4;puff(q[0]+Math.cos(a)*q[2]*.86,q[1]+Math.sin(a)*q[2]*.86,r,.98)}
    x.globalCompositeOperation='destination-out';const g=x.createLinearGradient(0,oy-h*.06,0,oy+w*.24);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');x.fillStyle=g;x.fillRect(0,oy-h*.06,cw,ch);
    for(const o of[0,-W,W])out.drawImage(t,cx+o-ox,base-oy)};
  for(let i=0;i<15;i++)cloud(i*W/15+R()*90,H-40-R()*34,90+R()*60,34+R()*44,64);
  for(const[X,b,w,h,n]of[[330,650,230,400,300],[960,676,165,210,170],[1500,662,270,320,290],[2110,680,150,270,190],[2650,652,250,440,320]])cloud(X,b,w,h,n);
  for(let i=0;i<7;i++){const cx=(i+R()*.7)/7*W,b=130+R()*190,w=60+R()*70;cloud(cx,b,w,w*(.5+R()*.35),90);if(R()<.6)cloud(cx+w*1.5,b+12,w*.5,w*.26,46)}
  return cv;
}
