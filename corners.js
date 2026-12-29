'use strict';
/* New corners of the garden: the tea house, the dock, the brick table and the dressing corner. */
const NOOK={tea:[-13.6,-19.2],dock:[8.05,11.95],bricks:[14.8,36.4],ward:[-5.6,38.8],table:[-5.4,53.2],bake:[7.6,27.6],music:[-5.4,25]};
for(const[k,r]of[['tea',3.7],['bricks',3],['ward',1.9],['table',1.5],['bake',2.3],['music',2.5]])clearings.push([...NOOK[k],r]);
clearings.push([NOOK.ward[0]+2.4,NOOK.ward[1],2]);
const NOGRASS=[[...NOOK.tea,3.1],[...NOOK.bricks,2.5],[...NOOK.ward,1.35],[...NOOK.bake,1.6],[...NOOK.music,2],[NOOK.ward[0]+1.9,NOOK.ward[1],2.1]];
for(let i=TREES.length-1;i>=0;i--){const t=TREES[i];if(!t.far&&t.kind==='bush'&&[['tea',4.2],['bricks',3.4],['ward',2.2],['table',1.7],['bake',2.6],['music',2.8]].some(([k,r])=>Math.hypot(t.x-NOOK[k][0],t.z-NOOK[k][1])<r))TREES.splice(i,1)}
const TEAROT=Math.atan2(-NOOK.tea[0],-NOOK.tea[1]),DOCKA=Math.atan2(NOOK.dock[1],NOOK.dock[0]);
/* where you stand to open the tea house door: the side that looks at the pond path */
const TEADOOR=[NOOK.tea[0]+Math.sin(TEAROT)*2.9,NOOK.tea[1]+Math.cos(TEAROT)*2.9];

function curvedRoof(g,w,d,y,h,col,edge){/* four soft slopes that lift at the corners */
  const N=8,P=(u,v,s,ax)=>{const k=1-v,flare=.34*k**3*Math.abs(u*2-1)**2.4,hw=(ax?d:w)/2*(k*.9+.1),hd=(ax?w:d)/2*(k*.9+.1),yy=y+h*(1-k**1.6*1.0)+flare,a=(u*2-1)*hw,b=s*hd;return ax?[b,yy,a]:[a,yy,b]};
  for(const ax of[0,1])for(const s of[-1,1])for(let i=0;i<N;i++)for(let j=0;j<6;j++){const a=P(i/N,j/6,s,ax),b=P((i+1)/N,j/6,s,ax),c=P((i+1)/N,(j+1)/6,s,ax),e=P(i/N,(j+1)/6,s,ax),q=mixc(col,WHITE,((i+j)%2)*.05+j*.012);if((s>0)!==!!ax)g.quad(a,b,c,e,q);else g.quad(b,a,e,c,q)}
  for(const ax of[0,1])for(const s of[-1,1])g.tube(Array.from({length:N+1},(_,i)=>P(i/N,0,s,ax)),.055,.055,5,edge);
  for(const sx of[0,1])for(const s of[-1,1])g.tube([0,.2,.4,.6,.8,1].map(v=>P(sx,v,s,0)),.05,.05,5,edge);
  g.box(0,y+h+.03,0,w*.14,.12,d*.14,edge);g.blob([0,y+h+.2,0],.1,.14,.1,hex('#e8c66a'),hex('#b88f38'),1)}

function cornersStatics(G){
  const R=rng(515),PAPER=hex('#fff3d6'),TEAL=hex('#4f7f86'),TEAL2=hex('#2f565e'),LAC=hex('#8e3a30');
  /* ---------- tea house ---------- */
  {const g=new Geo(),W2=4.4,D2=3.8;g.box(0,.2,0,W2+.5,.4,D2+.5,STONE2);g.box(0,.42,0,W2+.7,.08,D2+.7,WOOD);
    for(const x of[-W2/2,-W2/6,W2/6,W2/2])for(const z of[-D2/2,D2/2])g.box(x,1.6,z,.15,2.3,.15,WOOD2);
    g.box(0,2.72,D2/2,W2+.3,.16,.18,WOOD2);g.box(0,2.72,-D2/2,W2+.3,.16,.18,WOOD2);for(const s of[-1,1])g.box(s*W2/2,2.72,0,.18,.16,D2+.3,WOOD2);
    const screen=(x,z,rot,w)=>{const s=new Geo();s.glow=.75;s.box(0,0,0,w,1.95,.04,PAPER);s.glow=0;for(let i=0;i<=3;i++)s.box(-w/2+i*w/3,0,.03,.04,1.95,.04,WOOD2);for(let i=0;i<=4;i++)s.box(0,-.97+i*.485,.03,w,.04,.04,WOOD2);s.box(0,-.78,.035,w,.4,.03,WOOD);g.place(s,x,1.6,z,rot)};
    for(const s of[-1,1]){screen(s*W2/3,D2/2,0,W2/3-.1);screen(s*W2/3,-D2/2,Math.PI,W2/3-.1);screen(s*W2/2,-D2/4,s*Math.PI/2,D2/2-.1);screen(s*W2/2,D2/4,s*Math.PI/2,D2/2-.1)}screen(0,-D2/2,Math.PI,W2/3-.1);
    /* the doorway: dark inside, with a split curtain */
    g.box(0,1.55,D2/2-.35,W2/3-.1,2.15,.04,hex('#5a3a2e'));g.glow=.22;g.box(0,1.55,D2/2-.33,W2/3-.16,2.1,.02,hex('#c98a4e'));g.glow=0;
    g.sway=p=>clamp((2.6-p[1])/.8,0,1)*1.1;for(const s of[-1,1])g.box(s*.34,2.24,D2/2+.03,.6,.78,.03,s<0?LAC:hex('#a8483a'));g.sway=null;for(const s of[-1,1])g.cyl(s*.34,2.2,D2/2+.052,.0,.0,.001,8,PAPER);
    curvedRoof(g,W2+2,D2+2,2.8,1.45,TEAL,TEAL2);
    for(const s of[-1,1]){g.tube([[s*1.55,2.85,D2/2+.62],[s*1.55,2.5,D2/2+.62]],.012,.012,4,WOOD2);g.glow=1;g.blob([s*1.55,2.28,D2/2+.62],.17,.22,.17,hex('#ff9a5a'),hex('#e8583a'),2);g.glow=0;g.cyl(s*1.55,2.48,D2/2+.62,.09,.09,.04,8,WOOD2);g.cyl(s*1.55,2.03,D2/2+.62,.08,.08,.04,8,WOOD2);
      const p=[NOOK.tea[0]+Math.cos(TEAROT)*s*1.55+Math.sin(TEAROT)*(D2/2+.62),2.28,NOOK.tea[1]-Math.sin(TEAROT)*s*1.55+Math.cos(TEAROT)*(D2/2+.62)];lamps.push(p)}
    for(let i=0;i<2;i++)g.box(0,.14-i*.06,D2/2+.62+i*.36,1.5,.2-i*.06,.4,STONE);
    for(const s of[-1,1]){g.cyl(s*2.1,.0,D2/2+.95,.2,.28,.42,10,s<0?TEAL:LAC);greenery(g,R,[s*2.1,.62,D2/2+.95],.4,26,.2);scatterBlooms(g,R,s*2.1,.7,D2/2+.95,.2,.12,.2,9,[PINK,WHITE,hex('#ffd23f')],.085)}
    for(let i=0;i<120;i++){const s=i%2?1:-1,y=R()*2.4+.4;leaf(g,[s*(W2/2+.1),y,-D2/2+R()*1.3*(1-y/4)],s*Math.PI/2+(R()-.5),(R()-.5),.18,.09,pick([G1,G2,G3],R),-.2)}
    G.place(g,NOOK.tea[0],0,NOOK.tea[1],TEAROT);solid(NOOK.tea[0],NOOK.tea[1],2.35);
    for(const a of[-1,1]){const c=Math.cos(TEAROT)*a*1.7,q=-Math.sin(TEAROT)*a*1.7;solid(NOOK.tea[0]+c,NOOK.tea[1]+q,1.65)}
    /* stepping stones to the ring path */
    for(let i=0;i<4;i++){const d=3.5+i*.62,x=NOOK.tea[0]+Math.sin(TEAROT)*d,z=NOOK.tea[1]+Math.cos(TEAROT)*d;if(pathDist(x,z)>-.1)G.blob([x+(R()-.5)*.2,.03,z],.32,.05,.25,STONE,STONE2,1,.1,i)}}
  /* ---------- the dock ---------- */
  {const g=new Geo();for(let i=0;i<10;i++)g.box((R()-.5)*.05,.2,-.2-i*.3,1.35,.07,.27,mixc(WOOD,WOOD2,R()*.5));for(const s of[-1,1])for(const z of[-.3,-1.6,-2.9]){g.cyl(s*.62,-1.2,z,.09,.08,z<-2.5?2.05:1.75,7,WOOD2);if(z<-2.5)g.blob([s*.62,.9,z],.1,.09,.1,hex('#e8c66a'),hex('#b88f38'),1)}
    g.tube([[.62,.72,-2.9],[.7,.5,-3.05],[.62,.42,-3.1]],.025,.025,5,CREAM);const a=Math.PI/2-DOCKA;/* -z looks at the middle of the pond */
    G.place(g,NOOK.dock[0]*1.0,0,NOOK.dock[1]*1.0,a);const s=new Geo();s.cyl(0,0,0,.06,.05,1.35,6,WOOD2);s.box(0,1.2,.05,.78,.4,.05,WOOD);s.quad([-.24,1.12,.08],[.24,1.12,.08],[.15,1.03,.08],[-.15,1.03,.08],LAC);s.tri([.02,1.15,.08],[.2,1.15,.08],[.02,1.36,.08],WHITE);s.tri([-.02,1.36,.08],[-.02,1.15,.08],[-.15,1.15,.08],hex('#ffd98a'));
    const q=[NOOK.dock[0]*1.06-Math.sin(DOCKA)*1.15,NOOK.dock[1]*1.06+Math.cos(DOCKA)*1.15];G.place(s,q[0],0,q[1],Math.atan2(q[0],q[1]));solid(q[0],q[1],.12)}
  /* ---------- the brick table ---------- */
  {const[x,z]=NOOK.bricks,g=new Geo();g.box(0,.15,0,3.85,.3,3.85,WOOD);for(const s of[-1,1]){g.box(s*1.9,.18,0,.12,.36,3.95,WOOD2);g.box(0,.18,s*1.9,3.95,.36,.12,WOOD2)}G.place(g,x,0,z,0);solid(x,z,2.25);
    /* crates of loose bricks */
    const cols=['#e23b3b','#ffd23f','#3d7fe0','#3f9a4a','#f2a02c','#ff9cc0'].map(hex);[[2.75,-1.3,.3],[2.7,1.1,-.2]].forEach(([dx,dz,r],k)=>{const b=new Geo();b.box(0,.22,0,.8,.4,.6,k?hex('#7fb0a8'):hex('#e8a35a'));for(let i=0;i<26;i++){const c=pick(cols,R),X=(R()-.5)*.62,Z=(R()-.5)*.42,q=new Geo();q.box(0,0,0,.17,.1,.09,c);for(const s of[-1,1])q.cyl(s*.043,.05,0,.027,.027,.022,6,c);b.place(q,X,.44+R()*.1,Z,R()*6)}G.place(b,x+dx,0,z+dz,r);solid(x+dx,z+dz,.42)})}
  /* ---------- the dressing corner: a folding screen, a mirror and a hat stand ---------- */
  {const[x,z]=NOOK.ward,r=Math.PI/2,g=new Geo();const pc=[hex('#f7c6d4'),hex('#cfe0ff'),hex('#fff0c4'),hex('#cfe8c4')];
    for(let i=0;i<4;i++){const s=new Geo(),d=i%2?1:-1;s.box(0,1,0,.72,1.9,.05,WOOD2);s.box(0,1,.02,.62,1.76,.05,pc[i]);scatterBlooms(s,R,0,1.1,.06,.2,.6,.01,7,[PINK,WHITE,hex('#ffd23f')],.1);greenery(s,R,[0,.5,.06],.34,10,.16);g.place(s,-1.03+i*.69,0,-.55,d*.26)}
    g.cyl(1.75,0,.1,.24,.2,.05,12,WOOD2);g.tube([[1.75,.05,.1],[1.75,1.75,.1]],.03,.025,6,WOOD);for(let i=0;i<4;i++){const a=i*1.57+.4;g.tube([[1.75,1.6,.1],[1.75+Math.cos(a)*.2,1.68,.1+Math.sin(a)*.2],[1.75+Math.cos(a)*.24,1.78,.1+Math.sin(a)*.24]],.018,.014,5,WOOD)}g.cyl(1.75,1.76,.1,.26,.25,.02,14,hex('#e2bd5a'));g.cyl(1.75,1.78,.1,.14,.1,.12,12,hex('#d6ac48'));
    g.box(-1.85,.1,.05,.6,.1,.4,WOOD2);const m=new Geo();for(let i=0;i<20;i++){const a=i/20*TAU,b=(i+1)/20*TAU;m.tri([0,0,0],[Math.cos(a)*.36,Math.sin(a)*.62,0],[Math.cos(b)*.36,Math.sin(b)*.62,0],hex('#cfe6ee'),hex('#a9cbd8'),hex('#dff0f4'));m.tube([[Math.cos(a)*.38,Math.sin(a)*.64,0],[Math.cos(b)*.38,Math.sin(b)*.64,0]],.035,.035,5,hex('#e2b95a'))}g.place(m,-1.85,.85,.05,.2);
    G.place(g,x,0,z,r);solid(x-.55,z-.8,.5);solid(x-.55,z,.5);solid(x-.55,z+.8,.5);solid(x+.1,z-1.75,.3);solid(x+.05,z+1.85,.35)}
  /* ---------- the bakery: a counter, a striped awning, a little brick oven ---------- */
  {const[x,z]=NOOK.bake,g=new Geo(),PK=hex('#f7a8bd'),MINT=hex('#a9d8c0');g.box(0,.04,0,2.9,.08,2.2,STONE);g.box(0,.5,.62,2.5,.92,.62,CREAM);g.box(0,.97,.62,2.66,.07,.76,WOOD);for(let i=0;i<7;i++)g.box(-1.08+i*.36,.5,.935,.3,.74,.02,i%2?PK:MINT);
    for(const s of[-1,1])for(const q of[.86,-.95])g.box(s*1.32,1.25,q,.1,2.4,.1,WOOD2);const N=9;for(let i=0;i<N;i++){const a=-1.5+i*3/N,b=a+3/N,q=i%2?WHITE:PK;g.quad([a,3.05,-1.05],[a,2.28,1.22],[b,2.28,1.22],[b,3.05,-1.05],q);g.quad([b,3.04,-1.05],[b,2.27,1.22],[a,2.27,1.22],[a,3.04,-1.05],mixc(q,[.4,.2,.2],.12));for(const d of[0,1])g.tri(d?[b,2.28,1.22]:[a,2.28,1.22],[(a+b)/2,2.08,1.24],d?[a,2.28,1.21]:[b,2.28,1.21],q)}
    /* back shelves with bread and jars */
    g.box(0,1.5,-1,2.7,3,.06,hex('#f3dcc0'));g.box(0,.5,-.965,2.7,.9,.02,hex('#e9b9bd'));g.glow=.35;for(const y of[1.12,1.6]){g.box(-.35,y,-.85,1.7,.045,.28,WOOD2);for(let i=0;i<6;i++){const X=-1.05+i*.28;if((i+(y>1.3?1:0))%3===0)g.blob([X,y+.09,-.85],.11,.075,.08,hex('#e2ac5e'),hex('#b5762f'),1);else if((i+(y>1.3?1:0))%3===1){g.cyl(X,y+.02,-.85,.06,.06,.15,9,pick([hex('#f4a3b0'),hex('#a9c47a'),hex('#fff1d0')],R));g.cyl(X,y+.17,-.85,.065,.065,.03,9,WOOD2)}else{g.cyl(X,y+.02,-.85,.055,.075,.08,9,PK);g.blob([X,y+.12,-.85],.075,.055,.075,WHITE,CREAM,1)}}}
    g.glow=0;g.box(1.02,.6,-.5,.72,1.1,.66,hex('#c2694a'));for(let i=0;i<5;i++)g.box(1.02,.18+i*.21,-.168,.73,.015,.01,hex('#e6b79c'));g.blob([1.02,1.15,-.5],.38,.3,.34,hex('#c97a58'),hex('#a4543a'),2);g.box(1.02,1.75,-.6,.2,1.7,.2,hex('#a4543a'));g.glow=1;g.box(1.02,.62,-.162,.36,.28,.02,hex('#ff9a3c'));g.glow=0;g.box(1.02,.44,-.14,.46,.05,.08,STONE2);
    g.box(.6,.3,-.3,.42,.44,.42,WOOD2);/* a stool for short bakers */
    {const s=new Geo();s.box(0,0,0,1.15,.36,.05,WOOD);s.cyl(-.3,-.09,.04,.06,.09,.09,10,PK);s.blob([-.3,.06,.05],.1,.08,.05,WHITE,CREAM,1);s.blob([-.3,.14,.05],.03,.03,.03,RED,RED,1);for(let i=0;i<4;i++)s.blob([-.05+i*.14,0,.03],.05,.035,.02,hex('#e2ac5e'),hex('#b5762f'),1);g.place(s,0,2.62,1.16,0)}
    for(const s of[-1,1]){g.tube([[s*.95,2.4,.9],[s*.95,2.12,.9]],.008,.008,3,WOOD2);g.glow=1;g.blob([s*.95,2,.9],.12,.15,.12,hex('#ffd88a'),hex('#ff9a4a'),1);g.glow=0;if(s>0)lamps.push([x-1.15,2.25,z])}
    G.place(g,x,0,z,-Math.PI/2);solid(x,z-.75,1.15);solid(x,z+.75,1.15);solid(x-.2,z,1.05)}
  /* ---------- the music corner: a small round stage with paper notes on strings ---------- */
  {const[x,z]=NOOK.music,g=new Geo();g.cyl(0,0,0,2.02,2.06,.16,30,WOOD);g.cyl(0,.161,0,1.96,1.96,.004,30,mixc(WOOD,WHITE,.25));for(let i=0;i<14;i++){const a=i/14*TAU;if(Math.cos(a)<.55)g.blob([Math.sin(a)*2.08,.1,Math.cos(a)*2.08],.12,.1,.12,pick([PINK,hex('#ffd23f'),WHITE],R),hex('#e8a0b8'),1)}
    for(const X of[-1.05,1.08]){g.cyl(X,.16,-.62,.27,.25,.42,12,WOOD2);g.cyl(X,.58,-.62,.25,.25,.02,12,mixc(WOOD,WHITE,.3))}
    const T=[-1.7,3,-1.35],U_=[1.7,3,-1.35];for(const q of[T,U_]){g.tube([[q[0],0,q[2]],q],.05,.045,7,WOOD2);g.blob(q,.09,.09,.09,hex('#e8c66a'),hex('#b88f38'),1)}const S=u=>[lerp(-1.7,1.7,u),3-.45*Math.sin(u*Math.PI),-1.35];g.tube([0,.2,.4,.6,.8,1].map(S),.012,.012,4,WOOD2);
    for(let i=0;i<7;i++){const p=S((i+1)/8),c=hex(['#e8566a','#f5903f','#f7c63a','#8cc152','#3fa7a3','#5a9be0','#8a6cd0'][i]),h=.22+(i%2)*.14;g.tube([p,[p[0],p[1]-h,p[2]]],.006,.006,3,WOOD2);g.blob([p[0]-.035,p[1]-h-.24,p[2]],.07,.05,.025,c,c,1);g.box(p[0]+.025,p[1]-h-.12,p[2],.018,.26,.02,c);if(i%2)g.box(p[0]+.065,p[1]-h-.02,p[2],.09,.05,.02,c)}
    for(const s of[-1,1]){g.glow=1;g.blob([s*1.7,2.62,-1.2],.12,.15,.12,hex('#ffd88a'),hex('#ff9a4a'),1);g.glow=0;lamps.push([x-1.2,2.6,z-s*1.7])}
    G.place(g,x,0,z,Math.PI/2);solid(x-.2,z-.7,1.35);solid(x-.2,z+.7,1.35)}
}

/* ---------- inside the tea house: open to the water, with a roof for the rain to land on ---------- */
function makeTeaRoom(A,still){
  const g=new Geo(),R=rng(88),c=hex,FL=.5,PAPER=c('#fff1d0'),MAT=c('#d9c48a'),MAT2=c('#c8b176'),RED1=c('#a93338'),SAF=c('#e8b95c'),NAVY=c('#2f4a66');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const x=-2.7+i*1.8,z=-1.7+j*1.75;g.box(x,FL-.05,z,1.76,.1,1.71,(i+j)%2?MAT:MAT2);g.box(x-.86,FL+.004,z,.05,.004,1.71,NAVY);g.box(x+.86,FL+.004,z,.05,.004,1.71,NAVY)}
  g.box(0,FL-.12,-3.1,7.6,.1,1.1,WOOD);for(let i=0;i<19;i++)g.box(-3.6+i*.4,FL-.065,-3.1,.36,.02,1.1,mixc(WOOD,WOOD2,R()*.5));for(let i=0;i<5;i++)g.cyl(-3.4+i*1.7,-2,-3.5,.1,.1,2.4,7,WOOD2);
  /* posts, beams and rafters */
  for(const x of[-3.55,3.55])for(const z of[-2.6,.1,2.7])g.box(x,FL+1.35,z,.18,2.7,.18,WOOD2);for(const x of[-1.75,1.75])g.box(x,FL+2.55,-2.6,.12,.3,.12,WOOD2);
  g.box(0,FL+2.62,-2.6,7.3,.18,.2,WOOD2);g.box(0,FL+2.62,2.7,7.3,.18,.2,WOOD2);for(const s of[-1,1])g.box(s*3.55,FL+2.62,0,.2,.18,5.4,WOOD2);
  for(let i=0;i<13;i++){const x=-3.6+i*.6;g.box(x,FL+2.78,-.2,.09,.12,6.9,mixc(WOOD,WOOD2,.4))}g.box(0,FL+2.87,-.2,7.9,.06,7.2,c('#8f6a4e'));g.box(0,FL+2.8,-3.75,7.9,.16,.12,WOOD2);
  for(let i=0;i<34;i++)g.cyl(-3.9+i*.236,FL+2.8,-3.86,.0,.075,.09,7,c('#4f7f86'));
  /* paper screens on three sides */
  const sc=(x,z,rot,w)=>{const s=new Geo();s.glow=.5;s.box(0,.1,0,w,2.3,.03,PAPER);s.glow=0;for(let i=0;i<=4;i++)s.box(-w/2+i*w/4,.1,.03,.035,2.3,.03,WOOD2);for(let i=0;i<=5;i++)s.box(0,-1.05+i*.46,.03,w,.035,.03,WOOD2);s.box(0,-.86,.035,w,.44,.03,WOOD);g.place(s,x,FL+1.25,z,rot)};
  for(const s of[-1,1]){sc(s*3.55,-1.25,-s*Math.PI/2,2.5);sc(s*3.55,1.4,-s*Math.PI/2,2.4)}for(let i=0;i<4;i++)sc(-2.66+i*1.77,2.7,Math.PI,1.72);
  /* a rug and a round low table */
  for(let i=0;i<14;i++)for(let j=0;j<11;j++){const X=(i-7)*.24,Z=(j-5.5)*.24-.1,k=Math.abs(i-6.5)+Math.abs(j-5)*1.2,e=!i||i===13||!j||j===10;g.quad([X,FL+.02,Z],[X,FL+.02,Z+.24],[X+.24,FL+.02,Z+.24],[X+.24,FL+.02,Z],e?NAVY:k<2.6?SAF:k<4.8?c('#8c2430'):(i+j)%2?RED1:c('#c2553f'))}
  g.cyl(0,FL,-.25,.2,.3,.3,12,WOOD2);g.cyl(0,FL+.3,-.25,.64,.66,.05,28,c('#7a4a34'));g.cyl(0,FL+.352,-.25,.6,.6,.003,28,c('#96603f'));
  const cushion=(x,z,rot,col,col2)=>{const q=new Geo();q.blob([0,.07,0],.38,.09,.34,col,mixc(col,[0,0,0],.25),2);for(let i=-2;i<=2;i++)q.box(i*.13,.158-Math.abs(i)*.01,0,.045,.008,.42,col2);g.place(q,x,FL,z,rot)};
  cushion(-.68,-1.12,.35,c('#1f5a5c'),c('#f0d9a8'));cushion(.68,-1.12,-.35,c('#1f5a5c'),c('#f0d9a8'));cushion(0,1.0,0,c('#a02c34'),c('#f0d9a8'));
  /* a low chest at the edge of the water, which belongs to the cat */
  g.box(0,FL+.2,-2.25,.95,.38,.5,c('#7a4a34'));g.box(0,FL+.4,-2.25,1.02,.04,.56,c('#96603f'));for(const x of[-.24,.24])g.blob([x,FL+.22,-1.99],.035,.035,.02,SAF,c('#b88f38'),1);{const q=new Geo();q.blob([0,.05,0],.4,.07,.25,c('#c78a3c'),c('#8f5e26'),2);g.place(q,0,FL+.42,-2.25,0)}
  /* a shelf of cups, a kettle on coals, a vase */
  for(const y of[.55,.95,1.35]){g.box(-2.95,FL+y,.35,.36,.04,1.5,WOOD);for(let i=0;i<5;i++){const z=-.2+i*.28,q=pick([c('#4f7f86'),c('#fff2dc'),c('#c2553f'),c('#8fae8a')],R);g.cyl(-2.95,FL+y+.02,z,.045,.065,.1,10,q)}}for(const z of[-.38,1.08])g.box(-2.95,FL+.7,z,.34,1.4,.04,WOOD2);
  g.cyl(2.8,FL,1.2,.26,.3,.3,12,c('#5c4a44'));g.cyl(2.8,FL+.3,1.2,.24,.24,.01,12,c('#3a2620'));g.glow=1;for(let i=0;i<9;i++)g.blob([2.8+(R()-.5)*.3,FL+.32,1.2+(R()-.5)*.3],.05,.04,.05,c('#ff8a3c'),c('#c8391f'),0);g.glow=0;g.blob([2.8,FL+.5,1.2],.2,.16,.2,c('#3d4a50'),c('#232b30'),2);g.tube([[2.63,FL+.6,1.2],[2.66,FL+.82,1.2],[2.94,FL+.82,1.2],[2.97,FL+.6,1.2]],.014,.014,5,c('#8a6428'));g.tube([[2.63,FL+.5,1.2],[2.5,FL+.56,1.2],[2.45,FL+.64,1.2]],.03,.018,6,c('#3d4a50'));
  g.cyl(-2.8,FL,-1.9,.09,.13,.5,12,c('#4f7f86'));g.tube([[-2.8,FL+.5,-1.9],[-2.7,FL+1,-1.95],[-2.45,FL+1.4,-1.9]],.02,.01,5,BARK2,BARK);for(let i=0;i<26;i++){const t=.2+R()*.8,p=[lerp(-2.8,-2.45,t)+(R()-.5)*.24,FL+.6+t*.85+(R()-.5)*.15,-1.9+(R()-.5)*.24];radial(g,p,norm([R()-.5,.6,R()-.3]),5,.05,.034,.02,c('#ffd0de'),c('#fff5f8'),false,R()*6)}
  /* paper lanterns along the open side */
  const L=[[-2,FL+2.05,-2.45],[0,FL+2.2,-2.45],[2,FL+2.05,-2.45]];for(const[x,y,z]of L){g.tube([[x,y+.2,z],[x,FL+2.6,z]],.008,.008,4,WOOD2);g.glow=1;g.blob([x,y,z],.17,.21,.17,c('#ffb870'),c('#f07a48'),2);g.glow=0;for(const s of[-1,1])g.cyl(x,y+s*.2-.02,z,.08,.08,.04,8,WOOD2)}
  /* lotus and stones on the water, a willow leaning in, the far bank */
  for(let i=0;i<26;i++){const x=(R()-.5)*17,z=-5-R()*15;g.place(makeFlower(17,1+i%2).hi,x,-.02,z,R()*6,1+R()*.7)}for(let i=0;i<20;i++){const s=i%2?1:-1;rock(g,R,s*(4.4+R()*3),-.1,-2.6-R()*2.6,.4+R()*.6)}
  g.place(makeWillow(3),-6.9,-.2,-6.4,1.2,1.05);g.place(makeCherry(4),7.6,-.2,-7.5,.4,1.05);
  for(let i=0;i<46;i++){const x=(i/45-.5)*120+(R()-.5)*3,z=-46-R()*16;g.place(pick([()=>makeRound(2,true),()=>makePine(1),()=>makeCherry(5,true)],R)(),x,-.3,z,R()*6,1.1+R()*.9)}for(let i=0;i<22;i++)g.blob([(i-10.5)*6.4,-1.2,-52-R()*8],6,1.9,4,c('#7fae58'),c('#4c7f45'),1,.12,i);
  for(let i=0;i<9;i++){const x=(i-4)*9+(R()-.5)*3;g.glow=1;g.blob([x,1.5,-45.5],.14,.18,.14,c('#ffd88a'),c('#ff9a4a'),1);g.glow=0}
  return{mesh:still(g),lanterns:L,FL}}
