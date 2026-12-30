'use strict';
/* Joints, poses and drawing for the friends. */
const T3=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],RX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},RY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},SC=k=>[k,0,0,0,0,k,0,0,0,0,k,0,0,0,0,1];
const mm=(...a)=>a.reduce((x,y)=>M.mul(x,y)),about=(p,...r)=>mm(T3(p[0],p[1],p[2]),...r,T3(-p[0],-p[1],-p[2]));
const xf=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
/* yo lift, spin turn, lean forward, roll side, tw twist; hp/hy/hr head; L/R arms: f forward, o out, t twist, b bend; l/r legs: f forward, o out, b knee */
const JOINTS=['yo','spin','lean','roll','tw','hp','hy','hr','Lf','Lo','Lt','Lb','Rf','Ro','Rt','Rb','lf','lo','lb','rf','ro','rb','cam'];
const J0=()=>Object.fromEntries(JOINTS.map(k=>[k,0]));
const POSE={
  idle(j,t,f){j.yo=0;j.lean=.012*Math.sin(t*1.7);j.roll=.018*Math.sin(t*.8);j.hy=.22*Math.sin(t*.37);j.hr=.05*Math.sin(t*.6);j.hp=.02;j.Lo=j.Ro=.15;j.Lb=.3;j.Rb=.36;j.Lf=.05+.03*Math.sin(t*1.2);j.Rf=.08-.03*Math.sin(t*1.2);j.Lt=j.Rt=-.12;j.lo=.05;j.ro=.07;if(f?.kid){j.lo=j.ro=.04;j.roll+=.025*Math.sin(t*1.9);j.hr+=.05}else{const w=Math.sin(t*.23+1)>0?1:-1;j.roll+=.022*w;j[w>0?'rf':'lf']=.13;j[w>0?'rb':'lb']=.24;j.hr-=.03*w}},
  walk(j,t,f){const p=f.phase,k=f.kid?.62:.5,s=Math.sin(p),c=Math.cos(p);j.lf=s*k+.05;j.rf=-s*k+.05;j.lb=.12+.85*Math.max(0,c);j.rb=.12+.85*Math.max(0,-c);j.Lf=-s*k*.8;j.Rf=s*k*.8;j.Lo=j.Ro=.14;j.Lb=j.Rb=.38;j.yo=Math.abs(c)*.022-.012;j.tw=-s*.09;j.lean=.05;j.roll=s*.025;j.hy=.1*Math.sin(t*.5)},
  run(j,t,f){const p=f.phase,s=Math.sin(p),c=Math.cos(p);j.lf=s*.95+.15;j.rf=-s*.95+.15;j.lb=.3+1.4*Math.max(0,c);j.rb=.3+1.4*Math.max(0,-c);j.yo=Math.abs(c)*.05;j.lean=.2;j.tw=-s*.14;
    if(f.kid){j.Lo=j.Ro=1.15;j.Lf=j.Rf=-.35;j.Lb=j.Rb=.2;j.roll=s*.06}else{j.Lf=-s*.9;j.Rf=s*.9;j.Lo=j.Ro=.16;j.Lb=j.Rb=1.3}},
  wave(j,t){POSE.idle(j,t);j.Ro=2.25;j.Rt=1.5;j.Rb=.55+.4*Math.sin(t*9);j.Rf=.12;j.hr=-.12;j.roll=-.04},
  talk(j,t){POSE.idle(j,t);const a=Math.sin(t*2.6),b=Math.sin(t*1.9+1);j.Rf=.55+.2*a;j.Rb=1.35+.25*b;j.Ro=.22;j.Rt=-.15;j.Lf=.35+.12*b;j.Lb=.9;j.hp=.03*a;j.hr=.07*b},
  laugh(j,t){POSE.idle(j,t);const a=Math.abs(Math.sin(t*9));j.lean=-.1+.04*a;j.yo=a*.012;j.hp=-.16+.05*a;j.Lf=j.Rf=.75;j.Lo=j.Ro=.1;j.Lt=j.Rt=-.75;j.Lb=j.Rb=1.9},
  dance(j,t,f){const p=t*5.4,s=Math.sin(p),c=Math.cos(p*.5);j.yo=Math.abs(s)*.045-.02;j.roll=c*.11;j.tw=c*.35;j.lf=.12+.32*Math.max(0,s);j.lb=.25+.6*Math.max(0,s);j.rf=.12+.32*Math.max(0,-s);j.rb=.25+.6*Math.max(0,-s);
    j.Lo=1.5+.75*c;j.Ro=1.5-.75*c;j.Lt=j.Rt=1.5;j.Lb=j.Rb=.75+.4*s;j.hr=-c*.16;j.hp=-.05},
  /* the choreographed ones: f.beat is the music's beat, shared by everyone */
  dance_ring(j,t,f){const b=f.beat,s=Math.sin(b*Math.PI),u=Math.sin(b*TAU/6);j.yo=Math.abs(s)*.035-.015;j.lf=.05+.42*Math.max(0,s);j.lb=.12+.75*Math.max(0,s);j.rf=.05+.42*Math.max(0,-s);j.rb=.12+.75*Math.max(0,-s);j.Lo=j.Ro=(f.little?1.3:.82)+.16*u;j.Lb=j.Rb=.1;j.Lf=j.Rf=.12;j.roll=.05*s;j.hp=-.06;j.hr=.08*s},
  dance_hop(j,t,f){const b=f.beat,k=b%6,p=b%1,h=Math.sin(p*Math.PI);if(k>=4)POSE.clap(j,t,f);else{j.Lo=j.Ro=2.3;j.Lt=j.Rt=1.5;j.Lb=j.Rb=f.little?.45+.55*h:.95+.6*h}j.yo=h*(f.little?.17:.12)-.02;j.lf=j.rf=.18+.3*h;j.lb=j.rb=.3+.55*h;j.lo=j.ro=.06;j.hp=-.05;j.hr=.12*(Math.floor(b)%2?1:-1)},
  dance_dabke(j,t,f){const b=f.beat,k=Math.floor(b%6),p=b%1,h=Math.sin(p*Math.PI),l=k%2===0;j.yo=k===5?-.045*h:h*.03-.01;
    if(k<4){j[l?'lf':'rf']=.5*h;j[l?'lb':'rb']=.95*h;j[l?'rb':'lb']=.12;j.roll=(l?-1:1)*.04}else if(k===4){j.rf=1.15*h;j.rb=.25;j.lb=.22;j.lean=-.1*h}else{j.rf=.65*h;j.rb=1.25*h;j.lb=.25;j.lean=.08*h}
    j.Lo=j.Ro=.3;j.Lb=j.Rb=.22;j.Lf=j.Rf=.12+.3*h;if(f.lead){j.Ro=2.35;j.Rt=1.2;j.Rf=.1;j.Rb=.3+.35*Math.sin(b*TAU)}j.hp=-.07;j.tw=.08*Math.sin(b*TAU/6)},
  dance_waltz(j,t,f){const b=f.beat,a=b*TAU/3,s=Math.sin(b*Math.PI);j.yo=.028*(.5-.5*Math.cos(a))-.012;j.lf=.3*Math.max(0,s);j.lb=.15+.45*Math.max(0,s);j.rf=.3*Math.max(0,-s);j.rb=.15+.45*Math.max(0,-s);if(f.little){j.Lf=j.Rf=1.75;j.Lb=j.Rb=.2;j.Lo=j.Ro=.22;j.hp=-.3}else{j.Lf=j.Rf=.72;j.Lb=j.Rb=.3;j.Lo=j.Ro=.1;j.hp=.22;j.lean=.1}j.roll=.05*Math.sin(a)},
  dance_train(j,t,f){const b=f.beat,s=Math.sin(b*Math.PI),k=b%3,kick=k>=2?Math.sin((k-2)*Math.PI):0,side=Math.floor(b/3)%2;j.yo=Math.abs(s)*.04-.01;j.lf=.4*Math.max(0,s);j.lb=.15+.7*Math.max(0,s);j.rf=.4*Math.max(0,-s);j.rb=.15+.7*Math.max(0,-s);if(kick){j[side?'lo':'ro']=.75*kick;j.roll=(side?-1:1)*.1*kick}
    if(f.lead){j.Lo=2.2+.2*s;j.Ro=2.2-.2*s;j.Lt=j.Rt=1.2;j.Lb=j.Rb=.5}else{j.Lf=j.Rf=f.little?1.5:.98;j.Lb=j.Rb=.2;j.Lt=j.Rt=-.08}j.hr=.1*s},
  dance_disco(j,t,f){const b=f.beat,l=Math.floor(b/2)%2,h=Math.sin(b%1*Math.PI);j.yo=-.03*h;j.lb=j.rb=.12+.3*h;j.lf=j.rf=.08+.14*h;j.roll=(l?1:-1)*.09;j.tw=(l?1:-1)*.3;const[a,o]=l?['R','L']:['L','R'];j[a+'o']=2.35;j[a+'b']=.08;j[a+'t']=.6;j[o+'o']=.6;j[o+'b']=1.7;j[o+'t']=-.7;j.hy=(l?-1:1)*.3;j.hp=-.1},
  twirl(j,t){j.yo=.015+.02*Math.abs(Math.sin(t*6));j.spin=t*5.2;j.Lo=j.Ro=1.35;j.Lb=j.Rb=.15;j.Lt=j.Rt=.6;j.hp=-.12;j.lf=.08;j.rf=-.05;j.rb=.25;j.lean=-.03},
  jump(j,t){const p=(t*1.6)%1,h=Math.max(0,Math.sin(p*TAU*.5*1.35));const up=p<.74;j.yo=up?h*.24:-.05;j.lf=j.rf=up?.35:.3;j.lb=j.rb=up?.9*h+.1:.65;j.Lo=j.Ro=up?2.3:.5;j.Lb=j.Rb=.25;j.Lt=j.Rt=1.2;j.hp=-.12},
  sit(j,t,f){const b=f.kid?.0:0;j.yo=(f.seat??.48)-f.rig.hip[1]+.055;j.lf=j.rf=1.5;const sw=f.kid?.35*Math.sin(t*3):.04*Math.sin(t);j.lb=1.45+sw;j.rb=1.45-sw;j.lo=j.ro=.1;j.Lf=j.Rf=.55;j.Lb=j.Rb=.75;j.Lo=j.Ro=.12;j.Lt=j.Rt=-.2;j.hy=.4*Math.sin(t*.4);j.hr=.06*Math.sin(t*.7);j.lean=-.03},
  ground(j,t,f){j.yo=-f.rig.hip[1]+(f.kid?.075:.12)+(f.seatY||0);j.lf=j.rf=1.5;j.lo=j.ro=f.kid?.38:.24;j.lb=f.kid?.12:1.75;j.rb=f.kid?.12:.14;j.lf=f.kid?1.5:2.25;j.Lf=.4;j.Rf=.45;j.Lb=j.Rb=.8;j.Lo=j.Ro=.16;j.Lt=j.Rt=-.3;j.hy=.35*Math.sin(t*.45);j.hr=.08*Math.sin(t*.8);j.roll=.03*Math.sin(t*.9)},
  smell(j,t,f){const a=.5+.5*Math.sin(t*1.1);j.lean=(f?.kid?.3:.46)+.1*a;j.hp=(f?.kid?.05:.2)+.08*a;j.lf=.42;j.rf=.3;j.lb=.62;j.rb=.75;j.yo=-.075;j.Rf=1.05;j.Rb=.5;j.Lf=.75;j.Lb=.8;j.Lo=j.Ro=.1},
  pick(j,t,f){const a=.5+.5*Math.sin(t*2.4);j.lf=1.45;j.rf=1.15;j.lb=2.15;j.rb=2.2;j.yo=f.kid?-.21:-.42;j.lean=.3;j.hp=.18;j.Rf=.85+.3*a;j.Rb=.35;j.Lf=.7;j.Lb=1.2;j.Lo=j.Ro=.12},
  gaze(j,t){POSE.idle(j,t);j.lean=.13;j.Lf=j.Rf=.72;j.Lb=j.Rb=.75;j.Lt=j.Rt=-.35;j.hp=-.06+.05*Math.sin(t*.6);j.hy=.25*Math.sin(t*.35)},
  arms(j,t){POSE.idle(j,t);const a=.5+.5*Math.sin(t*1.1);j.Lo=j.Ro=1.35+.2*a;j.Lb=j.Rb=.2;j.Lt=j.Rt=.5;j.lean=-.09;j.hp=-.22-.06*a},
  peace(j,t){POSE.idle(j,t);j.Rf=.62;j.Ro=.55;j.Rt=.5;j.Rb=2.15+.05*Math.sin(t*4);j.Lf=.62;j.Lo=.55;j.Lt=.5;j.Lb=2.15;j.hr=.13*Math.sin(t*1.5);j.roll=.05;j.lb=.25;j.lf=.12},
  selfie(j,t){POSE.idle(j,t);j.Rf=1.62;j.Ro=.3;j.Rt=-.1;j.Rb=.28;j.Lo=.32;j.Lb=1.75;j.Lf=.12;j.Lt=.35;j.hr=.15+.05*Math.sin(t*1.3);j.hp=-.08;j.roll=-.06;j.hy=-.12;j.lf=.14;j.lb=.3},
  point(j,t){POSE.idle(j,t);j.Rf=1.45;j.Ro=.35;j.Rb=.08;j.hy=-.15;j.lean=.04},
  think(j,t){POSE.idle(j,t);j.Rf=.85;j.Rt=-.55;j.Rb=2.15;j.Ro=.1;j.Lf=.5;j.Lt=-.95;j.Lb=1.5;j.hr=.14;j.hp=-.05;j.hy=.15*Math.sin(t*.8)},
  hug(j,t){POSE.idle(j,t);const a=.5+.5*Math.sin(t*2);j.Lf=j.Rf=1.25;j.Lo=j.Ro=.75-.3*a;j.Lt=j.Rt=-.5;j.Lb=j.Rb=.45+.3*a;j.lean=.08;j.hr=.1},
  clap(j,t){POSE.idle(j,t);const a=Math.abs(Math.sin(t*8));j.Lf=j.Rf=1;j.Lo=j.Ro=.12+.25*a;j.Lt=j.Rt=-.45;j.Lb=j.Rb=1.15;j.yo=.01*a;j.hp=-.05},
  shoot(j,t){POSE.idle(j,t);j.hy=j.hr=0;j.cam=1;j.Lf=j.Rf=1.12;j.Lo=j.Ro=.14;j.Lt=j.Rt=-.62;j.Lb=j.Rb=1.95;j.lean=.05;j.lf=.18;j.rf=-.1;j.lb=.12},
  peek(j,t){const a=Math.sin(t*2.2)>.1?0:1;POSE.idle(j,t);j.Lf=j.Rf=1.4;j.Lo=j.Ro=a?.5:.12;j.Lt=j.Rt=-.55;j.Lb=j.Rb=a?1.3:2.1;j.hp=.04},
  hide(j,t,f){j.yo=-f.rig.hip[1]*.52;j.lf=j.rf=1.7;j.lb=j.rb=2.35;j.lean=.3;j.Lf=j.Rf=1.25;j.Lt=j.Rt=-.6;j.Lb=j.Rb=2;j.hp=.05;j.hy=.3*Math.sin(t*2);j.roll=.02*Math.sin(t*14)},
  swing(j,t,f){j.yo=(f.seat??.42)-f.rig.hip[1]+.055;j.lf=j.rf=1.42;const a=f.swingA||0;j.lb=j.rb=.95-a*1.4;j.Lf=j.Rf=.95;j.Lo=j.Ro=.38;j.Lb=j.Rb=1.45;j.lean=-a*.25;j.hp=-.05},
  /* a proper nap, back against a tree */
  nap(j,t,f){const b=Math.sin(t*1.5);j.yo=-f.rig.hip[1]+(f.kid?.075:.11);j.lf=j.rf=1.52;j.lo=j.ro=f.kid?.22:.13;j.lb=f.kid?.1:.16;j.rb=f.kid?.1:.5;j.rf+=f.kid?0:.2;j.lean=-.2+.018*b;j.Lf=.62;j.Rf=.58;j.Lb=1.15;j.Rb=1.2;j.Lo=j.Ro=.1;j.Lt=j.Rt=-.5;j.hp=.36+.03*b;j.hr=.17;j.hy=.1},
  knead(j,t,f){POSE.idle(j,t);const a=Math.sin(t*4.2);j.lean=.16+.05*a;j.hp=.22;j.hy=.05*a;j.Lf=.8+.16*a;j.Rf=.8+.16*a;j.Lb=.95-.3*a;j.Rb=.95-.3*a;j.Lo=j.Ro=.12;j.Lt=j.Rt=-.32},
  water(j,t){POSE.idle(j,t);j.Rf=1.05;j.Rb=.35;j.lean=.18;j.hp=.2;j.Lf=.7;j.Lb=1}
};
/* arms that are busy carrying something */
const HOLD={
  bouquet(j,p){if(!/dance|arms|jump|twirl|hide|peek|hug/.test(p)){j.Lf=.3;j.Lo=.1;j.Lt=-.35;j.Lb=1.28}},
  balloon(j,p){if(/walk|idle|talk|gaze|wave|run/.test(p)&&p!=='wave'){j.Rf=.8;j.Rb=1.1;j.Ro=.25;j.Rt=.1}},
  plush(j,p){if(/walk|idle|talk|gaze|wave|sit|ground/.test(p)){j.Lf=.7;j.Lt=-.5;j.Lb=1.65;j.Lo=.1}}
};
const EXPR={smile:0,blink:1,happy:2,talk:3,wow:4,wink:5};
const HAPPY=/dance|twirl|jump|laugh|clap|hug|swing|arms|run/;

function makeRigs(gl,texUnits){
  const upload=(unit,cv)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAX_LEVEL,3);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)};
  /* see-through edges must carry a line colour, or the painted lines get a pale rim */
  const solidify=cv=>{const x=cv.getContext('2d'),d=x.getImageData(0,0,cv.width,cv.height),p=new Uint8Array(d.data.buffer);for(let i=0;i<p.length;i+=4)if(p[i+3]===0){p[i]=205;p[i+1]=120;p[i+2]=95}return{w:cv.width,h:cv.height,p}};
  const face=solidify(PEOPLE.paintFaces()),t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+texUnits[0]);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,face.w,face.h,0,gl.RGBA,gl.UNSIGNED_BYTE,face.p);gl.generateMipmap(gl.TEXTURE_2D);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAX_LEVEL,3],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  upload(texUnits[1],PEOPLE.paintCloth());
  const prog=program(gl,VS_FIG,FS_FIG),rigs={};let tris=0;
  const sleeves=(g,sk)=>{for(let i=0;i<g.p.length/3;i++){const b=Math.floor(g.m[i*4]);if(b>1&&b<6&&g.t[i*3+2]===0&&Math.hypot(g.c[i*3]-sk[0],g.c[i*3+1]-sk[1],g.c[i*3+2]-sk[2])>.05)g.t[i*3+2]=-1}};
  for(const[id,fn]of Object.entries(PEOPLE.list)){const d=fn(),g=d.g;if(d.clay)sleeves(g,d.head.skin);const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    [[g.p,3],[g.n,3],[g.c,3],[g.m,4],[g.t,3]].forEach(([a,n],i)=>{buffer(gl,new Float32Array(a));gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)});gl.bindVertexArray(null);tris+=g.p.length/9;
    Fig.q=.55;const g2=fn().g;if(d.clay)sleeves(g2,d.head.skin);const vao2=gl.createVertexArray();Fig.q=1;gl.bindVertexArray(vao2);[[g2.p,3],[g2.n,3],[g2.c,3],[g2.m,4],[g2.t,3]].forEach(([a,n],i)=>{buffer(gl,new Float32Array(a));gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,0,0)});gl.bindVertexArray(null);
    rigs[id]={vao,vao2,count2:g2.p.length/3,count:g.p.length/3,rig:d.rig,head:d.head,props:d.props.map(p=>({...p})),hold:d.hold,kid:!!d.rig.kid,J:J0(),B:new Float32Array(BONES*16),phase:0}}
  /* pose the joints: f has x,y,z,rot,pose,phase,rig... */
  function pose(f,t,dt){
    const r=f.rig,G=J0(),name=f.pose in POSE?f.pose:'idle';POSE[name](G,t+f.seed,f);const h=f.holding??f.hold;if(h&&HOLD[h])HOLD[h](G,name);
    if(f.umb&&/walk|idle|talk|gaze|run|sit|ground|point|smell|peace|wave/.test(name)){G.Rf=.55;G.Rb=1.5;G.Ro=.16;G.Rt=.1}if(f.gazeUp)G.hp=-.42;
    if(f.lookY!==undefined&&!f.gazeUp&&!/shoot|twirl/.test(name)){G.hy=f.lookY;G.hp+=f.lookP||0}
    const J=f.J,k=dt>0?1-Math.exp(-dt*(/walk|run|dance|clap|wave|jump/.test(name)?16:9)):1;
    if(name!=='twirl'&&Math.abs(J.spin)>TAU)J.spin%=TAU;
    for(const n of JOINTS){if(n==='spin'&&name==='twirl')J.spin=G.spin;else if(n==='spin'){J.spin+=(0-Math.atan2(Math.sin(J.spin),Math.cos(J.spin)))*0;J.spin=Math.atan2(Math.sin(J.spin),Math.cos(J.spin))*(1-k)}else J[n]+=(G[n]-J[n])*k}
    const sw=f.onSwing?about(f.onSwing.p,RX(f.onSwing.a)):null;
    let root=mm(T3(f.x,f.y,f.z),RY(f.rot),...(sw?[sw]:[]),T3(0,J.yo,0),RY(J.spin),SC(f.size||1));
    const body=mm(root,about([0,r.hip[1],0],RY(J.tw),RX(J.lean),RZ(J.roll))),head=mm(body,about(r.neck,RY(J.hy),RX(J.hp),RZ(J.hr))),B=f.B,set=(i,m)=>B.set(m,i*16);
    set(0,body);set(1,head);const el={};
    for(const s of[1,-1]){const c=s>0?'L':'R',i=s>0?2:4,u=mm(body,about([s*r.sh[0],r.sh[1],0],RX(-J[c+'f']),RZ(s*(J[c+'o']+(r.splay||0)*Math.max(0,Math.cos(J[c+'f']))**2*Math.max(0,1-J[c+'b']*.8))),RY(s*J[c+'t']))),k=(r.fore||0)*Math.max(0,1-J[c+'b'])*Math.max(0,1-J[c+'o']*1.8)*Math.max(0,Math.cos(J[c+'f']))**2,w=mm(u,about([s*r.sh[0],r.el,0],k?mm(RZ(-s*k),RX(-J[c+'b'])):RX(-J[c+'b'])));set(i,u);set(i+1,w);el[c]=w;
      const l=s>0?'l':'r',n=s>0?6:8,th=mm(root,about([s*r.hip[0],r.hip[1],0],RX(-J[l+'f']),RZ(s*J[l+'o']))),sh=mm(th,about([s*r.hip[0],r.kn,0],RX(J[l+'b'])));set(n,th);set(n+1,sh)}
    f.handR=xf(el.R,[-r.sh[0],r.wr-.05,0]);f.handL=xf(el.L,[r.sh[0],r.wr-.05,0]);
    f.props.forEach((p,i)=>{let m;if(!p.show||f.hold==='camera'&&p.parent==='body'&&J.cam<.12)m=SC(0);else if(p.parent==='head')m=mm(head,T3(...p.at));else if(p.parent==='body'){let q=p.at,ry=0;
          if(f.hold==='camera'&&J.cam>.01){const e=xf(about(r.neck,RY(J.hy),RX(J.hp),RZ(J.hr)),[0,f.head.c[1]-.002,f.head.c[2]+.17]);q=[0,1,2].map(a=>lerp(p.at[a],e[a],J.cam))}m=mm(body,T3(...q),RX(p.rot[0]),RZ(p.rot[2]))}
        else if(p.float){const q=p.parent==='R'?f.handR:f.handL,a=t*1.3+f.seed;m=mm(T3(...q),RZ(.1*Math.sin(a)),RX(.08*Math.cos(a*.8)))}
        else{const R_=p.parent==='R',w=[(R_?-1:1)*r.sh[0],r.wr,0];m=mm(R_?el.R:el.L,T3(w[0]+p.at[0],w[1]+p.at[1],w[2]+p.at[2]),RX(p.rot[0]),RY(p.rot[1]),RZ(p.rot[2]))}
      set(10+i,m)});
    f.headW=xf(head,[0,f.head.c[1]+f.head.h,0]);
    /* face */
    f.blinkAt=f.blinkAt??t+1+f.seed%3;let e=f.expr!==undefined?f.expr:HAPPY.test(name)?2:name==='nap'?1:0;
    if(f.talkT>0&&name!=='nap')e=(Math.sin(t*17+f.seed)>.1)?(e===2?2:3):(e===2?0:e);
    if(e===0||e===3||e===5){if(t>f.blinkAt){e=1;if(t>f.blinkAt+.13)f.blinkAt=t+1.8+((f.seed*7.7+t)%3.4)}}
    f.face=e}
  /* loose things in the same inked style: up to 14 copies, one joint each */
  function item(build,n=1){const g=new Fig();for(let i=0;i<n;i++){g.bone=i;build(g,i)}const vao=gl.createVertexArray();gl.bindVertexArray(vao);
    [[g.p,3],[g.n,3],[g.c,3],[g.m,4],[g.t,3]].forEach(([a,k],i)=>{buffer(gl,new Float32Array(a));gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,gl.FLOAT,false,0,0)});gl.bindVertexArray(null);
    const o={vao,count:g.p.length/3,B:new Float32Array(BONES*16),on:false,floor:0,put(i,...m){o.B.set(m.length?mm(...m):SC(0),i*16);o.on=true},hide(i){if(i===undefined){o.B.fill(0);o.on=false}else o.B.set(SC(0),i*16)}};return o}
  const NODYE=[0,0,0,0];function draw(list,mode,U){for(const f of list){gl.uniform4fv(U.uDye,f.dye||NODYE);if(f.dye){gl.uniform3fv(U.uSkin,f.head.skin);gl.uniform1f(U.uDyeLow,f.dyeLow?1:0)}gl.uniformMatrix4fv(U.uB,false,f.B);gl.uniform1f(U.uExpr,f.face||0);gl.uniform1f(U.uFloor,f.floor||0);const lite=f.vao2&&(mode===2||f.far>6.5);gl.bindVertexArray(lite?f.vao2:f.vao);gl.drawArrays(gl.TRIANGLES,0,lite?f.count2:f.count)}}
  return{rigs,prog,pose,draw,item,tris}}
