'use strict';
/* Places that are not on the map. Each has its own ground, light, sounds and rules. */
function land(g,f,x0,x1,z0,z1,nx,nz,col){const N=(x,z)=>norm([f(x-.3,z)-f(x+.3,z),.6,f(x,z-.3)-f(x,z+.3)]),V=(i,j)=>{const x=lerp(x0,x1,i/nx),z=lerp(z0,z1,j/nz),y=f(x,z);return[[x,y,z],N(x,z),col(x,z,y)]};
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=V(i,j),b=V(i,j+1),c=V(i+1,j+1),d=V(i+1,j);for(const q of[a,b,c,a,c,d])g.v(...q)}}
function skyline(g){const R=rng(86),c=hex,W=[c('#ffd98a'),c('#ffeec2'),c('#9fd0ff'),c('#ff9a6a'),c('#d8c2ff')];
  const lit=(x,y,z,w,h,col)=>{g.glow=1;g.tri([[x-w,y-h,z],[0,0,1],col],[[x+w,y-h,z],[0,0,1],col],[[x+w,y+h,z],[0,0,1],col]);g.tri([[x-w,y-h,z],[0,0,1],col],[[x+w,y+h,z],[0,0,1],col],[[x-w,y+h,z],[0,0,1],col]);g.glow=0};
  g.ink=0;for(let i=0;i<54;i++){const x=(i/53-.5)*150+(R()-.5)*3,d=Math.abs(x)/75,h=(9+R()*24)*(1.12-d*.72),w=3+R()*4,z=-R()*14,col=mixc(c('#26304f'),c('#3b3f6b'),R());g.box([x,h/2-2,z],[w,h+4,w],col);const nx=Math.max(2,w/1.05|0),ny=h/1.45|0,p=.28+R()*.4,tone=pick(W,R);for(let a=0;a<nx;a++)for(let b=1;b<ny;b++)if(R()<p)lit(x-w/2+(a+.5)*w/nx,b*1.45,z+w/2+.06,.27,.36,R()<.8?tone:pick(W,R))}
  /* three tall ones, so the shape is somewhere in particular */
  const ring=(x,z,y0,y1,r0,r1,col,n=12)=>g.surf((u,v)=>{const a=u*TAU+v*1.1,r=lerp(r0,r1,v)*(1+.06*Math.cos(a*3));return[x+Math.sin(a)*r,lerp(y0,y1,v),z+Math.cos(a)*r]},n,10,{col});
  ring(9,-6,-2,56,3.6,1.7,c('#32406b'));for(let b=2;b<36;b++)for(let a=-1;a<2;a++)if(R()<.72)lit(9+a*(1.9-b*.022),b*1.5,-6+3.7-b*.05,.3,.3,c('#bfe0ff'));
  g.box([19,20,-8],[5.4,46,5.4],c('#2c3860'));for(let b=1;b<29;b++)for(let a=-1.5;a<2;a++)if(R()<.6)lit(19+a*1.2,b*1.5,-5.2,.3,.36,c('#ffe3a4'));g.box([19,45,-8],[3.4,5,3.4],c('#3a4878'));lit(19,45.2,-6.2,1,.9,c('#ffd98a'));
  const T=-16;for(const s of[-1,0,1])g.sweep([[T+s*5,-2,1],[T+s*1.2,13,0]],.55,{col:c('#6a4668'),n:3,sides:6});g.sweep([[T,8,0],[T,42,0]],t=>1.15*(1-t*.86),{col:c('#7a5072'),n:6,sides:8});for(const[y,r]of[[14,3.7],[28,2.4],[35,1]]){g.glow=.55;g.ball([T,y,0],[r,r,r],c('#e0588e'),{low:c('#8a3a78'),nu:16,nv:10});g.glow=0;for(let i=0;i<9;i++)lit(T+(i-4)*r*.2,y+(R()-.5)*r*.7,r+.04,.14,.14,c('#ffe9f4'))}
  g.glow=1;for(const[x,y,z]of[[9,56.6,-6],[T,42.4,0],[19,48,-8]])g.ball([x,y,z],[.32,.32,.32],c('#ff5a4a'),{nu:7,nv:5});g.glow=0;g.ink=1}

function makePlaces(A){
  const{gl,P,RIG,T}=A,c=hex,any=a=>a[Math.random()*a.length|0],F=A.F,WOODY=c('#7a5640'),OLD=c('#94846f');
  const still=g=>instanced(gl,mesh(gl,materials(g)),buffer(gl,new Float32Array([0,0,0,0,1,1,1,1])),1),PL={};
  const ease=(t,a,b)=>smooth(a,b,t);

  /* ---------- the shore ---------- */
  {const f=(x,z)=>{const d=z-3+Math.sin(x*.11)*1.2;return d>0?Math.min(1.1,d*.075)+.1*NOISE(x*.3+9,z*.3)+smooth(12,26,Math.abs(x))*2.6*NOISE(x*.09,z*.09+4):Math.max(-3,d*.13)},R=rng(3),g=new Geo();
    land(g,f,-46,46,-20,36,58,42,(x,z,y)=>{const wet=smooth(1.2,-.4,z-3+Math.sin(x*.11)*1.2);return mixc(mixc(c('#e3cfa6'),c('#c9ad82'),NOISE(x*.5,z*.5)),c('#8a7a68'),wet*.7)});
    for(let i=0;i<9;i++){const x=(i-4)*30+(R()-.5)*18,z=-88-R()*40,h=5+R()*12,w=9+R()*13;g.blob([x,-1.5,z],w,h,7,c('#46527a'),c('#2c3558'),2,.16,i)}
    for(let i=0;i<34;i++){const s=R()<.5?-1:1,x=s*(3+R()*19),z=9+R()*20;greenery(g,R,[x,f(x,z)+.12,z],.5,7,.34);if(R()<.75)scatterBlooms(g,R,x,f(x,z)+.34,z,.24,.08,.24,3,[c('#f7cf45'),c('#f2b92e')],.06)}
    for(let i=0;i<13;i++){const z=26-i*1.7,x=Math.sin(i*.7)*.5;g.blob([x,f(x,z)+.02,z],.42,.06,.32,c('#cfc4b2'),c('#8d8478'),1,.12,i)}
    for(let i=0;i<16;i++){const x=(R()-.5)*30,z=4+R()*3;rock(g,R,x,f(x,z),z,.12+R()*.22)}
    for(const[x,z,y]of[[-5.2,6.2,1.7],[5.6,9.5,1.9]]){g.cyl(x,f(x,z),z,.06,.045,y,6,WOODY);g.quad([x,f(x,z)+y,z],[x+.62,f(x,z)+y-.1,z+.05],[x+.58,f(x,z)+y-.5,z+.08],[x,f(x,z)+y-.42,z],c('#c8392f'),c('#a82a26'))}
    g.blob([-9,.15,-7],.42,.42,.42,c('#d8433f'),c('#8c2622'),2);g.cyl(-9,.4,-7,.05,.04,.8,6,c('#e9d9b8'));g.glow=1;g.blob([-9,1.25,-7],.1,.12,.1,c('#ffd45e'),c('#ffb93a'),1);g.glow=0;
    PL.shore={id:'shore',mesh:still(g),sea:true,hills:0,music:'still',wave:1,T:()=>.84,spawn:[0,27,0],exit:[0,31,2],floor:f,limit:(x,z)=>[clamp(x,-22,22),clamp(z,4.6-Math.sin(x*.11)*1.2,32)],cols:[],lamps:[[-9,1.25,-7]],
      sits:[{x:3.2,z:2.1,y:.62,yaw:.08,label:'Sit in the boat',boat:true}],env(E){E.fogD=.0125;E.fog=mixc(E.fog,[.3,.36,.55],.5);E.hor=mixc(E.hor,[.36,.42,.62],.45)},
      parts(put,t){for(let i=0;i<34;i++){const d=(i*.618)%1,x=((i*7.3+t*.35)%56)-28;put(x,.9+d*1.1,-9+d*26,[.72,.78,.95],.07,6.5+d*4,2)}for(let i=0;i<26;i++){const k=(t*.05+i*.13)%1,x=-20+((i*5.1+t*.6)%40);put(x,.4+Math.abs(Math.sin(t*.4+i))*2.2,-3+((i*3.3)%24),[1,.82,.26],.8*Math.sin(k*Math.PI),.075,1+((t*.3+i*.21)%1)*.99)}},
      glows(put,t){for(let i=0;i<22;i++)put(((i*37)%200)-100,1.5+((i*13)%9)*.6,-80-((i*29)%40),[1,.78,.42],.75+.25*Math.sin(t*1.4+i*2),1.3,0);put(-9,1.25,-7,[1,.8,.3],.5+.3*Math.sin(t*1.7),2.2,0)}}}

  /* ---------- Home ---------- */
  {const f=(x,z)=>{const r=Math.hypot(x,z);return smooth(6,30,r)*(2.4*NOISE(x*.05+3,z*.05)+.7*NOISE(x*.16,z*.16))+.03*Math.sin(x*3.1+z*1.4+Math.sin(z*.8))*smooth(4,8,r)},R=rng(16),g=new Geo();
    land(g,f,-80,80,-80,60,80,70,(x,z,y)=>mixc(c('#e2a86c'),c('#c9854f'),NOISE(x*.2,z*.2)*.8));
    for(let i=0;i<15;i++){const a=-2.05+i*.155+(R()-.5)*.08,d=118+R()*34,x=Math.sin(a)*d*1.0,z=-Math.cos(a)*d,h=11+R()*19;g.blob([x,-2,z],15+R()*12,h,12,c('#8f5f78'),c('#6d4a68'),2,.2,i)}
    /* a low mud wall with triangle openings behind the cushions */
    const D=norm([-.64,0,-.77]),S=[-D[2],0,D[0]],at=(a,b)=>[D[0]*b+S[0]*a,D[2]*b+S[2]*a],rot=Math.atan2(D[0],D[2]),clay=c('#c98a5a'),clay2=c('#a86c44');
    for(let i=-5;i<=5;i++){const[x,z]=at(i*.86,-3);g.box(x,.72,z,.88,1.44,.34,mixc(clay,clay2,R()*.3),rot);const t=new Geo();t.tri([-.3,0,0],[.3,0,0],[0,.36,0],clay);t.tri([.3,0,.18],[-.3,0,.18],[0,.36,.18],clay);t.quad([-.3,0,0],[0,.36,0],[0,.36,.18],[-.3,0,.18],clay2);t.quad([0,.36,0],[.3,0,0],[.3,0,.18],[0,.36,.18],clay2);g.place(t,x-D[0]*.09,1.44,z-D[2]*.09,rot);
      if(i%2)for(const y of[.78,1.02]){const q=new Geo();q.tri([-.13,0,.176],[.13,0,.176],[0,.17,.176],c('#5c3826'));g.place(q,x,y,z,rot)}}
    /* the rug, red and saffron with diamonds */
    for(let a=0;a<16;a++)for(let b=0;b<10;b++){const p=(u,v)=>{const[x,z]=at((u-8)*.26,(v-5)*.27-.55);return[x,.035,z]},m=(a+b)%2,e=a===0||a===15||b===0||b===9,k=Math.abs(a-7.5)+Math.abs(b-4.5)*1.4;g.quad(p(a,b),p(a,b+1),p(a+1,b+1),p(a+1,b),e?c('#3d1d22'):k<3?c('#e8b95c'):k<5?c('#8c2430'):m?c('#a93338'):c('#c2553f'))}
    const cushion=(a,b,col,col2,back)=>{const[x,z]=at(a,b),q=new Geo();q.blob([0,.13,0],.44,.14,.36,col,mixc(col,[0,0,0],.25),2);for(let i=-2;i<=2;i++){q.box(i*.15,.272-Math.abs(i)*.014,0,.055,.012,.5,col2);}if(back){q.blob([0,.46,-.34],.45,.34,.14,col,mixc(col,[0,0,0],.25),2);for(let i=-2;i<=2;i++){q.tri([i*.15-.06,.38,-.195],[i*.15+.06,.38,-.195],[i*.15,.5,-.2],col2);q.tri([i*.15-.06,.38,-.195],[i*.15+.06,.38,-.195],[i*.15,.28,-.2],col2)}}g.place(q,x,.03,z,rot)};
    cushion(-1.05,-1.95,c('#a02c34'),c('#f0d9a8'),true);cushion(0,-2,c('#1f5a5c'),c('#f0d9a8'),true);cushion(1.05,-1.95,c('#a02c34'),c('#f0d9a8'),true);cushion(2.05,-.9,c('#c78a3c'),c('#5c2430'));cushion(-2.05,-.9,c('#c78a3c'),c('#5c2430'));
    {const[x,z]=at(0,-.35);g.cyl(x,.03,z,.46,.5,.16,16,c('#6d4430'));g.cyl(x,.19,z,.52,.52,.04,18,c('#d9b45c'));
      const br=c('#d2a04a');for(const[a,b]of[[.22,.12],[.32,-.1],[.1,.3]]){const px=x+S[0]*a+D[0]*b,pz=z+S[2]*a+D[2]*b;g.cyl(px,.23,pz,.026,.042,.06,10,c('#fff8ea'),false);g.cyl(px,.275,pz,.036,.036,.004,10,c('#b8862c'))}
      const px=x-S[0]*.2+D[0]*.14,pz=z-S[2]*.2+D[2]*.14;g.cyl(px,.23,pz,.08,.15,.05,14,c('#fff2dc'));for(let i=0;i<14;i++){const a=i*2.4,q=.1*Math.sqrt(i/14);g.blob([px+Math.cos(a)*q,.29+R()*.02,pz+Math.sin(a)*q],.026,.02,.038,c(i%3?'#6e3418':'#8f4a20'),c('#43200f'),1)}}
    for(const[a,b]of[[-3.6,-2.2],[3.4,-3.7],[-5.8,3.4],[6.6,1.4]]){const[x,z]=at(a,b);g.place(makePalm(),x,f(x,z)-.05,z,a,1.12);}
    for(let i=0;i<26;i++){const a=R()*TAU,r=6+R()*22,x=Math.cos(a)*r,z=Math.sin(a)*r;if(i<7)g.place(makeDesertRose(),x,f(x,z),z,a,1.1);else rock(g,R,x,f(x,z),z,.12+R()*.3)}
    {const[x,z]=at(1.75,-.05);g.cyl(x,.03,z,.17,.15,.06,8,c('#8a6428'));g.glow=1;g.cyl(x,.09,z,.11,.12,.3,8,c('#ffd88a'));g.glow=0;for(let i=0;i<8;i++){const a=i/8*TAU;g.box(x+Math.sin(a)*.125,.24,z+Math.cos(a)*.125,.018,.32,.018,c('#8a6428'),a)}g.cyl(x,.39,z,.17,.03,.17,8,c('#a87a32'));g.tube([[x-.05,.56,z],[x,.66,z],[x+.05,.56,z]],.009,.009,4,c('#8a6428'))}
    const L=at(1.75,-.05),sit=at(0,-1.92),pot=RIG.item(q=>{const b=c('#d8a845'),d=c('#9a6c22');q.surf((u,v)=>{const a=u*TAU,r=[.075,.1,.098,.06,.04,.052,.05][Math.min(6,Math.floor(v*6.99))],rr=catmull([[.072],[.1],[.1],[.062],[.037],[.05],[.048]],v)[0];return[Math.sin(a)*rr,v*.27,Math.cos(a)*rr]},18,14,{col:(u,v)=>mixc(b,d,v>.52&&v<.6?.6:0)});q.ball([0,.285,0],[.045,.03,.045],b);q.ball([0,.33,0],[.012,.026,.012],b,{nu:8,nv:6});q.sweep([[.045,.2,0],[.12,.235,0],[.185,.215,0],[.2,.185,0]],t=>.024-.013*t,{col:b,n:7,sides:7});q.sweep([[-.05,.24,0],[-.13,.25,0],[-.135,.13,0],[-.09,.08,0]],.012,{col:d,n:8,sides:5})});
    const hm=PL.home={id:'home',mesh:still(g),hills:0,music:'home',wind:1,spawn:[-D[0]*7+S[0]*.0,-D[2]*7,0],exit:null,floor:f,limit:(x,z)=>{const r=Math.hypot(x,z);return r>13?[x*13/r,z*13/r]:[x,z]},cols:[...Array.from({length:6},(_,i)=>[...at((i-2.5)*1.7,-3),.75]),[...at(0,-.35),.55],[...at(-3.6,-2.2),.3],[...at(3.4,-3.7),.3],[...L,.2]],lamps:[[L[0],.3,L[1]]],
      sits:[{x:sit[0],z:sit[1],y:.86,yaw:Math.atan2(D[0],-D[2]),label:'Sit down'}],t:0,pour:-9,cups:0,T(){return .53+.125*smooth(0,95,this.t)},env(E){E.fogD=.0062;E.over=0;E.fog=mixc(E.fog,[.93,.6,.42],.35)},
      things(){return[pot]},update(dt,time){if(A.sitting)this.t+=dt;const[x,z]=at(-.02,-.3),k=time-this.pour,up=smooth(0,.7,k)*(1-smooth(2.9,3.6,k)),[cx,cz]=[x+S[0]*.24+D[0]*.07,z+S[2]*.24+D[2]*.07];pot.put(0,T3(lerp(x-S[0]*.0,cx-S[0]*.17,up),.235+up*.19,lerp(z,cz-S[2]*.17,up)),RY(Math.atan2(-S[2],S[0])),RZ(-up*.95),SC(1));
        A.act('pour',A.sitting&&k>4.2?(this.cups?'☕ Another cup':'☕ Pour coffee'):null,()=>{this.pour=time;this.cups++;A.sfx.pour()},4)},
      parts(put,t){for(let i=0;i<40;i++){const k=(t*.16+i*.137)%1;put(((i*4.7+t*1.7)%34)-17,.15+((i*.37)%1)*1.4,((i*7.9)%30)-15,[.95,.72,.48],.16*Math.sin(k*Math.PI),.9,2)}const k=time_(t,this.pour),[x,z]=[at(-.02,-.3)[0]+S[0]*.24+D[0]*.07,at(-.02,-.3)[1]+S[2]*.24+D[2]*.07];if(k>.75&&k<2.8)for(let i=0;i<9;i++)put(x-S[0]*.012,.42-i*.017,z-S[2]*.012,[.72,.5,.16],.95,.016,3);if(this.cups)for(let i=0;i<7;i++){const q=(t*.35+i/7)%1;put(x+Math.sin(q*5+i)*.02,.3+q*.34,z,[1,.97,.92],.22*(1-q),.06+q*.12,2)}},
      glows(put,t){put(L[0],.3,L[1],[1,.72,.32],.55+.08*Math.sin(t*7),1.15,0)}};
    hm.spawn[2]=Math.atan2(D[0],-D[2]);const time_=(t,p)=>t-p}

  /* ---------- the night road ---------- */
  {const g=new Geo(),R=rng(33);land(g,(x,z)=>smooth(6,60,Math.abs(x))*7*NOISE(x*.04,z*.03+2),-110,110,-190,30,60,60,(x,z)=>mixc(c('#4f7a46'),c('#6b8f4c'),NOISE(x*.2,z*.2)));for(let i=0;i<44;i++){const z=30-i*5;g.quad([-3.6,.03,z],[3.6,.03,z],[3.6,.03,z-5],[-3.6,.03,z-5],c('#4a4a58'));for(const s of[-1,1])g.quad([s*3.35-.06,.045,z],[s*3.35+.06,.045,z],[s*3.35+.06,.045,z-5],[s*3.35-.06,.045,z-5],c('#d8d2c2'))}
    const dash=A.herd((()=>{const q=new Geo();q.quad([-.07,.05,1.1],[.07,.05,1.1],[.07,.05,-1.1],[-.07,.05,-1.1],c('#f0dca0'));return q})(),22),clump=[0,4,11,12,9].map(id=>A.herd(makeFlower(id,2).hi,26)),tuft=A.herd(makeGrass(4),110),trees=A.herd(makeRound(9,true),16),
    post=RIG.item(q=>{const k=c('#3b4654');q.sweep([[0,0,0],[0,4.3,0],[0,5.1,0],[.45,5.5,0],[1.35,5.55,0]],t=>.075-.03*t,{col:k,n:12,sides:6});q.box([1.42,5.52,0],[.62,.08,.2],k);q.glow=1;q.box([1.42,5.46,0],[.5,.05,.16],c('#ffdf9a'));q.glow=0},10),
    car=RIG.item((q,b)=>{const te=c('#2f6b6d'),cr=c('#efe3c8'),dk=c('#2a2024'),ch=c('#c9ccd0'),le=c('#8a4f36');
      if(b===0){q.surf((u,v)=>{const x=lerp(-.82,.82,u),s=Math.sin(u*Math.PI);return[x,.78+.1*s**.4-(v<.5?0:(v-.5)*.6),v<.5?lerp(-.98,-.72,v*2):-.72]},18,8,{col:(u,v)=>v<.5?te:mixc(te,cr,smooth(.55,.62,v)-smooth(.8,.86,v))});for(const x of[-.36,.05,.42]){q.surf((u,v)=>{const a=u*TAU,r=.062*v;return[x+Math.sin(a)*r,.7+Math.cos(a)*r,-.705]},14,2,{col:(u,v)=>v>.7?ch:c('#f7ecd0')});q.glow=.5;q.sweep([[x,.7,-.7],[x+.03,.735,-.7]],.004,{col:c('#d8433f'),n:1,sides:4});q.glow=0}q.box([0,.545,-.7],[.3,.09,.03],dk);q.glow=.8;q.box([0,.545,-.682],[.2,.03,.008],c('#ffc45e'));q.glow=0;
        q.surf((u,v)=>{const x=lerp(-.86,.86,u);return[x*(1-v*.12),.79-v*.2+.09*Math.sin(u*Math.PI),-1.02-v*1.35]},14,8,{col:te});q.ball([0,.76,-2.24],[.03,.03,.09],ch);for(const s of[-1,1]){q.sweep([[s*.88,.78,-.95],[s*.72,1.42,-.42],[s*.62,1.5,.1]],.032,{col:te,n:8,sides:6});q.sweep([[s*.86,.8,-.9],[s*.9,.84,.3]],.035,{col:cr,n:3,sides:6});q.box([s*.9,.5,-.2],[.05,.6,1.2],le)}q.sweep([[-.7,1.44,-.42],[0,1.5,-.46],[.7,1.44,-.42]],.034,{col:te,n:8,sides:6});
        q.box([0,1.36,-.4],[.24,.065,.025],dk);q.box([0,1.36,-.385],[.215,.048,.004],c('#8fa8bd'));q.box([-.36,.3,.12],[.5,.14,.5],le);q.box([.4,.3,.12],[.5,.14,.5],le)}
      if(b===1){for(let i=0;i<18;i++){const a=i/18*TAU,d=(i+1)/18*TAU;q.sweep([[Math.sin(a)*.185,Math.cos(a)*.185,0],[Math.sin((a+d)/2)*.186,Math.cos((a+d)/2)*.186,0],[Math.sin(d)*.185,Math.cos(d)*.185,0]],.0125,{col:cr,n:2,sides:6})}for(const a of[0,2.1,4.2])q.sweep([[0,0,.0],[Math.sin(a)*.18,Math.cos(a)*.18,0]],.011,{col:ch,n:2,sides:5});q.ball([0,0,.004],[.04,.04,.018],cr);q.sweep([[0,0,0],[0,-.04,-.3]],.02,{col:dk,n:2,sides:6})}
      if(b===2){q.sweep([[0,0,0],[0,-.09,0]],.0025,{col:cr,n:1,sides:4});q.box([0,-.125,0],[.052,.07,.008],c('#f4c73a'));q.box([0,-.125,.005],[.03,.012,.002],c('#b3302c'));q.ball([0,-.175,0],[.009,.014,.009],c('#b3302c'),{nu:6,nv:5})}
      if(b>2)q.sweep([[0,0,0],[.0,.4,0]],.004,{col:dk,n:1,sides:4})},5);
    const dr=PL.drive={id:'drive',mesh:still(g),hills:1,music:'drive',engine:1,spawn:[-.36,0,0],exit:null,fixed:true,floor:()=>0,limit:()=>[-.36,0],cols:[],lamps:[],sits:[],d:0,rain:0,rt:46,T:()=>.8,env(E){E.fogD=.0088;E.rain=0},
      eye:1.16,update(dt,time){this.d+=dt*15.5*smooth(0,5,this.age);this.rt-=dt;if(this.rt<0)this.rt=this.wet?60+Math.random()*50:(this.wet=1,26);if(this.rt>50)this.wet=0;this.rain+=((this.wet?1:0)-this.rain)*(1-Math.exp(-dt*.7));A.glass(this.rain,time);
        const d=this.d,W=[1,1,1],H=(q,n,step,f)=>{for(let i=0;i<n;i++){const L=n*step,z=((i*step+d)%L)-L+14;f(i,z,Math.floor((i*step+d)/L))}q.push()};
        H(dash,22,7,(i,z)=>dash.set(i,0,0,z,0,W,1));H(tuft,110,1.3,(i,z,k)=>tuft.set(i,(i%2?1:-1)*(4+((i*7.3+k*3)%9)),0,z,i,W,1.4));H(trees,16,11,(i,z,k)=>trees.set(i,(i%2?1:-1)*(15+((i*5.7+k*2)%14)),0,z,i,W,1.1+(i%3)*.3));clump.forEach((h,j)=>H(h,26,5.4,(i,z,k)=>h.set(i,((i+j)%2?1:-1)*(4.3+((i*3.7+j*1.9+k)%8)),0,z+j,i+j,W,1.15)));
        this.lamps.length=0;for(let i=0;i<10;i++){const L=170,z=((i*17+d)%L)-L+12,s=i%2?1:-1;post.put(i,T3(s*4.9,0,z),RY(s>0?Math.PI:0));this.lamps.push([s*3.5,4.2,z])}
        const by=Math.sin(time*9)*.004+Math.sin(time*2.3)*.006;car.put(0,T3(0,by,0));car.put(1,T3(-.36,.8+by,-.63),RX(-.5),RZ(Math.sin(time*.43)*.16+Math.sin(time*1.1)*.03),SC(.86));car.put(2,T3(0,1.325+by,-.37),RZ(Math.sin(time*2.2)*.16));const w=this.rain>.2?Math.sin(time*3.2)*.85-.1:-1.45;for(const[i,x]of[[3,-.45],[4,.2]])car.put(i,T3(x,.9,-.93),RX(.62),RZ(-w))},
      worldDraw(one){one(dash.o);one(tuft.o);one(trees.o);for(const h of clump)one(h.o)},things(){const s=A.sky_line;s.put(0,T3(-52,-3,-150),RY(.3),SC(.8));return[post,car,s]},
      parts(put,t){if(this.rain>.1)for(let i=0;i<150;i++){const k=(t*2.1+i*.137)%1;put(((i*2.9)%16)-8,6-k*7,-3-((i*4.3)%22),[.75,.84,1],.35*this.rain,.8,4)}},glows(put,t){for(const l of this.lamps)put(l[0],l[1]+1.2,l[2],[1,.78,.42],.6,2.6,0)}}}

  /* ---------- the hill at sunset ---------- */
  {const f=(x,z)=>{const r=Math.hypot(x,z);return 2.2*Math.exp(-r*r/90)-smooth(10,60,r)*5+.25*NOISE(x*.2,z*.2)},g=new Geo(),R=rng(12);land(g,f,-70,70,-70,50,64,58,(x,z)=>mixc(c('#6f9a48'),c('#a8b557'),NOISE(x*.25,z*.25)));for(let i=0;i<620;i++){const a=R()*TAU,r=Math.sqrt(R())*21,x=Math.cos(a)*r,z=Math.sin(a)*r;if(r>1.7)g.place(makeGrass(i%5),x,f(x,z),z,a,1.5)}
    for(let i=0;i<120;i++){const a=R()*TAU,r=1.9+R()*R()*15,x=Math.cos(a)*r,z=Math.sin(a)*r;g.place(makeFlower([0,1,4,11][i%4],i%2+1)[r<8?'hi':'lo'],x,f(x,z),z,a,1.05)}g.place(makeRound(5),4.6,f(4.6,2)-.1,2,1,1.15);
    PL.hill={id:'hill',mesh:still(g),hills:1,music:'still',wind:.4,spawn:[3.4,5.2,-.62],exit:null,floor:f,limit:(x,z)=>{const r=Math.hypot(x,z);return r>12?[x*12/r,z*12/r]:[x,z]},cols:[[4.6,2,.5]],lamps:[],sits:[],T:()=>.565,env(E){E.over=0;E.fogD=.006}}}

  /* ---------- the unfinished garden ---------- */
  {const g=new Geo(),R=rng(77),st=c('#b9b0a0');land(g,(x,z)=>.04*NOISE(x*.8,z*.8),-16,16,-16,16,30,30,(x,z)=>{const bed=Math.abs(Math.abs(x)-3.2)<1.5&&z>-7&&z<5||Math.hypot(x,z+2.4)<1.7;return bed?mixc(c('#6f4c34'),c('#8a6244'),NOISE(x*2,z*2)):mixc(c('#8d9c5a'),c('#a9a86a'),NOISE(x*.7,z*.7))});
    for(let i=0;i<56;i++){const a=i/56*TAU,x=Math.cos(a)*9.6,z=Math.sin(a)*9.6;for(let y=0;y<4;y++)g.box(x+(R()-.5)*.05,.2+y*.4,z+(R()-.5)*.05,.5,.38,1.06+(R()-.5)*.2,mixc(st,c('#8c8474'),R()*.8),-a);if(R()<.6)greenery(g,R,[Math.cos(a)*9.25,.5+R()*1.2,Math.sin(a)*9.25],.7,14,.17)}
    for(const x of[-4.6,-1.8,1.8,4.6]){g.cyl(x,0,-6.8,.025,.02,.5,5,WOODY);g.cyl(x,0,4.8,.025,.02,.5,5,WOODY);g.tube([[x,.42,-6.8],[x,.4,-1],[x,.42,4.8]],.006,.006,3,c('#e9dcc0'))}for(let i=0;i<7;i++){const x=(i%2?1:-1)*(2.6+R()*1.2),z=-6+i*1.5;g.place(makeSprout(),x,.03,z,i,.9)}
    for(const[x,z,h]of[[6.3,-3.5,.3],[6.7,-2.7,.24],[-6.6,1.4,.34]]){g.cyl(x,0,z,h*.55,h*.75,h,10,c('#b8694a'),false);g.cyl(x,h*.85,z,h*.68,h*.68,.02,10,c('#6a4a34'))}
    {const w=new Geo();w.box(0,.45,0,1,.34,.7,c('#5f8a86'));for(const s of[-.27,.27])w.tube([[.62,.25,s*.4],[0,.34,s],[-.95,.62,s]],.035,.035,5,WOODY);w.blob([0,.62,0],.4,.14,.28,c('#6f4c34'),c('#54382a'),1,.2,2);g.place(w,-6.2,0,-3.4,.7)}
    g.tube([[7.2,0,1.6],[6.9,1.25,1.3]],.022,.02,5,WOODY);g.box(7.24,.06,1.64,.2,.2,.03,c('#8b8f96'),.4);bench(g,0,6.4,Math.PI);
    PL.plot={id:'plot',mesh:still(g),hills:1,music:'still',spawn:[0,7.6,0],exit:null,floor:()=>.02,limit:(x,z)=>{const r=Math.hypot(x,z);return r>8.7?[x*8.7/r,z*8.7/r]:[x,z]},cols:[],lamps:[],sits:[],t0:.5,T(){return this.t0},env(E){E.over=0},
      glows(put,t){for(let i=0;i<40;i++){const a=i*2.4,r=2+((i*1.7)%7);put(Math.cos(a+t*.05)*r,.5+((i*.37)%1.6)+Math.sin(t*.7+i)*.25,Math.sin(a+t*.05)*r,[.95,1,.5],(this.fire||0)*(.3+.7*Math.max(0,Math.sin(t*1.9+i*3))),.2,0)}}}}
  for(const k in PL)Object.assign(PL[k],{age:0,crewList:[],cards:[]});
  return PL}
