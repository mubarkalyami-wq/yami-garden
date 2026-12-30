'use strict';
/* Small WebGL2 engine: maths, geometry builder, shaders. */
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const pick=(a,R)=>a[R()*a.length|0];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const hex=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const mixc=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

const M={
  persp(fy,asp,n,f){const t=1/Math.tan(fy/2),k=1/(n-f);return new Float32Array([t/asp,0,0,0,0,t,0,0,0,0,(f+n)*k,-1,0,0,2*f*n*k,0])},
  ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1])},
  look(e,d){const f=norm(d),s=norm(cross(f,[0,1,0])),u=cross(s,f);return new Float32Array([s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-dot(s,e),-dot(u,e),dot(f,e),1])},
  mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
  inv(m){const [a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=m;
    const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,
      b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
    const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
    return new Float32Array([(a11*b11-a12*b10+a13*b09)*d,(a02*b10-a01*b11-a03*b09)*d,(a31*b05-a32*b04+a33*b03)*d,(a22*b04-a21*b05-a23*b03)*d,
      (a12*b08-a10*b11-a13*b07)*d,(a00*b11-a02*b08+a03*b07)*d,(a32*b02-a30*b05-a33*b01)*d,(a20*b05-a22*b02+a23*b01)*d,
      (a10*b10-a11*b08+a13*b06)*d,(a01*b08-a00*b10-a03*b06)*d,(a30*b04-a31*b02+a33*b00)*d,(a21*b02-a20*b04-a23*b00)*d,
      (a11*b07-a10*b09-a12*b06)*d,(a00*b09-a01*b07+a02*b06)*d,(a31*b01-a30*b03-a32*b00)*d,(a20*b03-a21*b01+a22*b00)*d])}
};

/* ---------- geometry builder ---------- */
const ICO=(()=>{const cache=[];return sub_=>{if(cache[sub_])return cache[sub_];const t=(1+Math.sqrt(5))/2;
  const v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(norm);
  let f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].map(a=>a.map(i=>v[i]));
  for(let s=0;s<sub_;s++){const n=[];for(const[a,b,c]of f){const ab=norm(add(a,b)),bc=norm(add(b,c)),ca=norm(add(c,a));n.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca])}f=n}
  return cache[sub_]=f}})();

class Geo{
  constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.sway=null;this.tint=0;this.glow=0}
  v(p,n,c){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2]);this.m.push(this.sway?this.sway(p):0,this.tint,this.glow)}
  tri(a,b,c,ca,cb=ca,cc=ca,leaf=false){let n=norm(cross(sub(b,a),sub(c,a)));if(leaf){if(n[1]<0)n=mul(n,-1);n=norm([n[0]*.7,n[1]*.7+.5,n[2]*.7])}this.v(a,n,ca);this.v(b,n,cb);this.v(c,n,cc)}
  quad(a,b,c,d,c1,c2=c1,leaf=false){this.tri(a,b,c,c1,c1,c2,leaf);this.tri(a,c,d,c1,c2,c2,leaf)}
  /* curved petal or leaf from B along D, lifting toward N */
  petal(B,D,N,len,wid,lift,c0,c1=c0,hi=true){
    let S=cross(N,D);S=Math.hypot(...S)<1e-4?[1,0,0]:norm(S);
    const at=(t,w=0)=>[B[0]+D[0]*len*t+N[0]*lift*t*t+S[0]*w,B[1]+D[1]*len*t+N[1]*lift*t*t+S[1]*w,B[2]+D[2]*len*t+N[2]*lift*t*t+S[2]*w];
    const tip=at(1);
    if(!hi){this.tri(B,at(.55,wid),tip,c0,c1,c1,true);this.tri(B,tip,at(.55,-wid),c0,c1,c1,true);return}
    const cm=mixc(c0,c1,.6),a=at(.45,wid),b=at(.45,-wid),c=at(.82,wid*.78),d=at(.82,-wid*.78);
    this.tri(B,a,b,c0,cm,cm,true);this.tri(a,c,d,cm,c1,c1,true);this.tri(a,d,b,cm,c1,cm,true);this.tri(c,tip,d,c1,c1,c1,true)}
  tube(pts,r0,r1,sides,col,col2=col){
    let prev=null;
    for(let i=0;i<pts.length;i++){
      const d=norm(sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(i-1,0)]));
      let u=cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0]);u=norm(u);const v=cross(d,u);
      const t=i/(pts.length-1),r=lerp(r0,r1,t),c=mixc(col,col2,t),ring=[];
      for(let s=0;s<sides;s++){const a=s/sides*TAU,n=add(mul(u,Math.cos(a)),mul(v,Math.sin(a)));ring.push([add(pts[i],mul(n,r)),n,c])}
      if(prev)for(let s=0;s<sides;s++){const a=prev[s],b=prev[(s+1)%sides],c2=ring[(s+1)%sides],e=ring[s];for(const q of[a,b,c2,a,c2,e])this.v(q[0],q[1],q[2])}
      prev=ring}}
  blob(c,rx,ry,rz,col,low=col,detail=1,noise=0,seed=1){
    for(const f of ICO(detail))for(const d of f){
      const h=Math.sin(d[0]*91.3+d[1]*47.7+d[2]*23.1+seed)*43758.5453,k=1+noise*(h-Math.floor(h)-.5)*2;
      this.v([c[0]+d[0]*rx*k,c[1]+d[1]*ry*k,c[2]+d[2]*rz*k],norm([d[0]/rx,d[1]/ry,d[2]/rz]),mixc(low,col,clamp(d[1]*.7+.55,0,1)))}}
  box(x,y,z,sx,sy,sz,col,rot=0){
    const co=Math.cos(rot),si=Math.sin(rot),P=(a,b,c)=>[x+co*a*sx/2+si*c*sz/2,y+b*sy/2,z-si*a*sx/2+co*c*sz/2];
    const q=[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]];
    for(const f of q){const[a,b,c,d]=f.map(v=>P(...v));this.quad(a,b,c,d,col)}}
  cyl(x,y,z,r0,r1,h,sides,col,cap=true,col2=col){
    for(let s=0;s<sides;s++){const a=s/sides*TAU,b=(s+1)/sides*TAU,p=(an,r,yy)=>[x+Math.cos(an)*r,yy,z+Math.sin(an)*r];
      const A=p(a,r0,y),B=p(b,r0,y),C=p(b,r1,y+h),D=p(a,r1,y+h),na=norm([Math.cos(a),(r0-r1)/h,Math.sin(a)]),nb=norm([Math.cos(b),(r0-r1)/h,Math.sin(b)]);
      this.v(A,na,col);this.v(B,nb,col);this.v(C,nb,col2);this.v(A,na,col);this.v(C,nb,col2);this.v(D,na,col2);
      if(cap&&r1>0)this.tri([x,y+h,z],C,D,col2)}}
  /* copy another geometry in, turned about Y and moved */
  place(o,x,y,z,rot=0,s=1){const c=Math.cos(rot),si=Math.sin(rot);
    for(let i=0;i<o.p.length;i+=3){const a=o.p[i]*s,b=o.p[i+1]*s,d=o.p[i+2]*s;this.p.push(x+c*a+si*d,y+b,z-si*a+c*d);
      const e=o.n[i],f=o.n[i+1],g=o.n[i+2];this.n.push(c*e+si*g,f,-si*e+c*g);this.c.push(o.c[i],o.c[i+1],o.c[i+2]);this.m.push(o.m[i],o.m[i+1],o.m[i+2])}}
}

/* ---------- shaders ---------- */
const LIGHT=`
uniform vec3 uSunDir,uSunCol,uSkyAmb,uGndAmb,uFogCol,uCam;
uniform float uNight,uShadowStr,uFogD;
uniform highp sampler2DShadow uShadow;
uniform vec3 uLamp[10];uniform vec2 uSeason;
uniform highp sampler2DShadow uShadowN;uniform mat4 uShadowNVP;uniform vec3 uGlowDir;uniform float uGlow;
/* x is autumn, y is winter: greens turn, then snow settles on whatever faces the sky */
vec3 season(vec3 b,vec3 n,vec3 w){
  if(uSeason.x+uSeason.y<.01)return b;
  float g=smoothstep(.015,.13,b.g-max(b.r,b.b)),v=fract(sin(floor(w.x*.31)*12.9+floor(w.z*.31)*78.2)*43758.5);
  b=mix(b,mix(vec3(b.g*1.22+.1,b.g*.74+.04,b.b*.6),vec3(b.g*1.15+.08,b.g*.52,b.b*.55),v*.8),g*uSeason.x*.82);
  b=mix(b,vec3(dot(b,vec3(.34)))*vec3(.97,1.,1.04),g*uSeason.y*.5);
  return mix(b,vec3(.92,.95,1.),uSeason.y*smoothstep(.3,.78,n.y)*(.72+.2*v));}
float gSd=1.;
/* physically based highlight: GGX lobe, Schlick edge, soft sky mirror */
vec3 shine(vec3 base,vec3 n,vec3 w,float rough,float metal){vec3 v=normalize(uCam-w),h=normalize(v+uSunDir);float a=max(rough*rough,.03),a2=a*a,nh=max(dot(n,h),0.),nv=max(dot(n,v),.05),nl=max(dot(n,uSunDir),0.),q=nh*nh*(a2-1.)+1.,k=(rough+1.)*(rough+1.)*.125;
  vec3 f0=mix(vec3(.04),base,metal),F=f0+(1.-f0)*pow(1.-max(dot(v,h),0.),5.);float D=a2/(3.1416*q*q),G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);
  vec3 r=reflect(-v,n),sky=mix(uGndAmb,uSkyAmb*1.7,smoothstep(-.3,.5,r.y));
  return min(F*D*G,vec3(4.))*nl*gSd*uSunCol*2.+sky*(f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.))*(1.-rough*.75);}
vec3 shade(vec3 base,vec3 n,vec3 w,vec4 sh,float glow){
  vec3 s=sh.xyz/sh.w*.5+.5;float sd=1.;
  if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.)sd=texture(uShadow,vec3(s.xy,s.z-.0008));
  /* a sharper shadow picture follows the player, and melts into the big one at its edge */
  if(uShadowStr>0.){vec3 q=(uShadowNVP*vec4(w+n*.05,1.)).xyz*.5+.5;float e=max(abs(q.x-.5),abs(q.y-.5));
    if(e<.5){float k=0.;for(int i=0;i<4;i++)k+=texture(uShadowN,vec3(q.xy+(vec2(i&1,i>>1)-.5)*.0016,q.z-.0012))*.25;sd=mix(k,sd,smoothstep(.4,.49,e));}}
#ifdef DAPPLE
  {float g=texture(uNoise,w.xz*.42+vec2(sin(uTime*.5)*.012,cos(uTime*.37)*.01)).r;sd=max(sd,smoothstep(.6,.72,g)*.6*(1.-uNight));}
#endif
  gSd=mix(1.,sd,uShadowStr);float d=dot(n,uSunDir);
  float band=smoothstep(-.2,.15,d)*.6+smoothstep(.4,.75,d)*.4;
  vec3 l=mix(uGndAmb,uSkyAmb,n.y*.5+.5)+uSunCol*band*mix(1.,sd,uShadowStr);
  l+=smoothstep(.72,.95,base.r)*smoothstep(.45,.75,base.b)*vec3(.16,.1,.12)*(1.-uNight);
  vec3 c=base*l;
  if(uNight>.01){float a=0.;for(int i=0;i<10;i++){float q=clamp(1.-distance(w,uLamp[i])/9.,0.,1.);a+=q*q;}a=1.-exp(-a*1.25);c+=base*vec3(1.,.7,.36)*a*uNight*1.25;}
  /* a little lamp inside: things under a roof stay warm by day */
  c=max(c,base*vec3(1.,.95,.88)*.86*smoothstep(.12,.2,glow)*smoothstep(.4,.32,glow)*(1.-uNight*.45));
  /* lit things are brighter than white, so they bloom */
  if(glow>.95)c=mix(c,vec3(1.6,1.08,.46),uNight);else c=mix(c,base*(1.25+.5*glow),glow*uNight);
  float f=1.-exp(-pow(distance(w,uCam)*uFogD,2.));
  vec3 vd=normalize(w-uCam);
  return mix(c,uFogCol+vec3(1.,.74,.42)*pow(max(dot(vd,uGlowDir),0.),5.)*uGlow,f);
}`;
const VS_WORLD=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec3 aCol;layout(location=3) in vec3 aMat;
layout(location=4) in vec4 iPos;layout(location=5) in vec4 iTint;
uniform mat4 uVP,uShadowVP;uniform float uTime,uFlap,uSpin;uniform vec3 uCam;uniform vec2 uFade;uniform vec4 uSwing;
out vec3 vCol,vN,vW;out float vGlow;out vec4 vSh;flat out float vMat;
void main(){
  vMat=floor(aMat.y*10.+.5);
  float s=sin(iPos.w),c=cos(iPos.w);
  vec3 p=aPos*iTint.w,n=aNor;
  if(uFade.y>0.)p*=1.-smoothstep(uFade.x,uFade.y,distance(iPos.xz,uCam.xz));
  if(uFlap>.5){float f=sin(uTime*14.+float(gl_InstanceID)*2.3);p.y+=aMat.x*abs(p.x)*f*1.2;p.x*=1.-aMat.x*.3*abs(f);}
  if(uSpin!=0.){float a=uTime*uSpin,cs=cos(a),sn=sin(a);p.xy=mat2(cs,sn,-sn,cs)*p.xy;n.xy=mat2(cs,sn,-sn,cs)*n.xy;}
  if(uSwing.w!=0.){float cs=cos(uSwing.w),sn=sin(uSwing.w);mat2 R=mat2(cs,sn,-sn,cs);p.xy=R*(p.xy-uSwing.xy)+uSwing.xy;n.xy=R*n.xy;}
  vec3 w=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iPos.xyz;
  if(uFlap<.5){float ph=uTime*1.8+iPos.x*.33+iPos.z*.27+w.y;float gust=1.+.8*sin(uTime*.35+iPos.x*.05);
    w.x+=sin(ph)*aMat.x*.055*gust;w.z+=cos(ph*.8)*aMat.x*.035*gust;}
  vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);
  vCol=aCol*mix(vec3(1.),iTint.rgb,aMat.y);
  if(uFade.y>0.)vCol*=1.+aMat.x*.45*smoothstep(.45,1.,sin(iPos.x*.17+iPos.z*.08-uTime*1.15+sin(iPos.z*.11)*1.5));
  vGlow=aMat.z;vW=w;vSh=uShadowVP*vec4(w+vN*.07,1.);
  gl_Position=uVP*vec4(w,1.);
}`;
const FS_WORLD=`#version 300 es
precision highp float;
in vec3 vCol,vN,vW;in float vGlow;in vec4 vSh;flat in float vMat;out vec4 o;
uniform sampler2D uNoise;uniform float uLeaf,uPbrOn,uClip,uWet;uniform mediump sampler2DArray uPbr;
${LIGHT}
void main(){
  if(vW.y<uClip)discard;
  vec3 n=normalize(vN),col=vCol;float rough=.8,metal=0.,far=distance(vW,uCam),pb=uPbrOn>.5&&vMat>.5?1.-smoothstep(16.,30.,far):0.;
  /* surface textures laid on from three sides */
  if(pb>0.){vec3 b=pow(abs(n),vec3(6.));b/=b.x+b.y+b.z;float z=vMat>7.5?.7:vMat>4.5?1.6:vMat>3.5?.62:vMat>2.5?.7:vMat>1.5?.5:.8;
    bool turn=vMat>7.5;float id=turn?3.:vMat;vec2 X_=vW.zy*z,Y_=vW.xz*z,Z_=vW.xy*z;if(turn){X_=X_.yx;Y_=Y_.yx;Z_=Z_.yx;}
    vec4 X=texture(uPbr,vec3(X_,id)),Y=texture(uPbr,vec3(Y_,id)),Z=texture(uPbr,vec3(Z_,id)),A=X*b.x+Y*b.y+Z*b.z;vec2 x=X.rg*2.-1.,y=Y.rg*2.-1.,zz=Z.rg*2.-1.;if(turn){x=x.yx;y=y.yx;zz=zz.yx;}
    n=normalize(n+(vec3(0.,x.y,x.x)*b.x+vec3(y.x,0.,y.y)*b.y+vec3(zz,0.)*b.z)*.85*pb);float amt=id<1.5?.2:id>4.5?.2:.46;col*=1.+(A.a-.52)*amt*pb;rough=id<1.5?A.b*.62:A.b;metal=id>4.5?.8:0.;}
  /* foliage: the light breaks into dabs, like leaves put down with a brush */
  if(uLeaf>.5){float br=smoothstep(.0,.06,max(vCol.g-vCol.r,vCol.r-vCol.g-.02))*smoothstep(.3,.42,max(vCol.g,vCol.r));
    float a=texture(uNoise,vW.xy*.46+vW.zz*.29).r,b=texture(uNoise,vW.zy*.46+vW.xx*.33+.4).r,d=texture(uNoise,vW.xz*1.3+vW.y*.9).r;
    float pk=smoothstep(.0,.08,vCol.r-vCol.g);n=normalize(n+vec3(a-.5,(a+b-1.)*.9,b-.5)*mix(1.7,1.,pk)*br);col*=1.+((d-.5)*.3+(a-.5)*.26)*br*mix(1.,.5,pk);}
  vec3 c=shade(season(col,n,vW),n,vW,vSh,vGlow);
  float rim=pow(1.-abs(dot(n,normalize(uCam-vW))),3.);
  c+=vCol*uSunCol*rim*.14*(1.-uNight*.5);
  if(pb>0.){float wet=uWet*smoothstep(.2,.9,n.y);c+=shine(col,n,vW,mix(rough,.16,wet*.85),metal)*pb*(1.-exp(-max(30.-far,0.)*.2))*mix(.75,1.,max(metal,wet));}
  c*=.9+.2*texture(uNoise,vW.xz*.31+vW.yy*vec2(.23,.17)).r;
  o=vec4(c,1.);
}`;
const FS_DEPTH=`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1.);}`;
const VS_GROUND=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;
uniform mat4 uVP,uShadowVP;out vec3 vN,vW;out vec4 vSh;
void main(){vN=aNor;vW=aPos;vSh=uShadowVP*vec4(aPos+aNor*.07,1.);gl_Position=uVP*vec4(aPos,1.);}`;
const FS_GROUND=`#version 300 es
#define DAPPLE
precision highp float;
in vec3 vN,vW;in vec4 vSh;out vec4 o;
uniform sampler2D uTex,uNoise;uniform mediump sampler2DArray uPbr;uniform float uTime,uWet,uRain;uniform vec3 uTop,uHor;
${LIGHT}
float n5_(vec2 p,float t){return texture(uNoise,p*.3+t*.02).r;}
void main(){
  vec2 uv=vW.xz/160.+.5;
  float n1=texture(uNoise,vW.xz*.19).r,n2=texture(uNoise,vW.xz*.021).r,n3=texture(uNoise,vW.xz*.83).r;
  vec3 wild=mix(vec3(.36,.57,.27),vec3(.56,.71,.33),smoothstep(.25,.75,n2));
  float inside=1.-smoothstep(.46,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
  vec3 base=mix(wild,texture(uTex,uv).rgb,inside);
  float dirt=smoothstep(.02,.1,base.r-base.g),near=1.-smoothstep(5.,24.,distance(vW,uCam));
  base*=.86+.2*n1+.1*n3;
  if(near>0.){float n5=texture(uNoise,vW.xz*2.3).r,n6=texture(uNoise,vec2(vW.x*3.7+vW.z*.6,vW.z*1.1)).r;
    base*=1.+near*mix((n6-.5)*.27,(n5-.5)*.3+(texture(uNoise,vW.xz*6.3).r-.5)*.26,dirt);
    /* little stones pressed into the path */
    for(int k=0;k<2;k++){float z=k==0?3.1:6.7;vec2 g=vW.xz*z+float(k)*7.3,id=floor(g),q=fract(g)-.5;float h=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453),h2=fract(h*91.7);
      if(h>.76){q-=(vec2(h2,fract(h*57.3))-.5)*.5;q.y*=1.2+h2*.5;float r=.1+.16*h2,l=length(q),s=smoothstep(r,r-.07,l)*dirt*near;
        base*=1.-.3*near*dirt*smoothstep(r+.07,r-.02,length(q-vec2(.03,-.045)))*(1.-s);
        base=mix(base,mix(vec3(.70,.63,.52),vec3(.90,.85,.73),fract(h*13.7))*(.84+.3*smoothstep(r,-r,q.x-q.y)),s*.8);}}}
  base*=1.+.16*smoothstep(.45,1.,sin(vW.x*.17+vW.z*.08-uTime*1.15+sin(vW.z*.11)*1.5))*(1.-uNight*.6);
  /* earth and turf, in relief */
  vec3 N=normalize(vN);float rough=.9;if(near>0.){vec4 e=texture(uPbr,vec3(vW.xz*.55,6.)),g=texture(uPbr,vec3(vW.xz*.8,7.)),A=mix(g,e,dirt);N=normalize(N+vec3(A.r*2.-1.,0.,A.g*2.-1.)*near*mix(.45,.5,dirt));base*=1.+(A.a-.4)*near*mix(.28,.24,dirt);rough=A.b;}
  base*=1.-uWet*(.16+.18*dirt);
  vec3 sn=season(base,normalize(vN),vW);
  vec3 c=shade(mix(sn,mix(base,sn,.55),dirt),N,vW,vSh,0.);
  if(near*dirt>.01)c+=shine(base,N,vW,mix(rough,.24,uWet*.8),0.)*near*dirt*mix(.45,1.2,uWet);
  /* puddles hold a piece of the sky */
  if(uWet>.02&&dirt>.1){float pu=smoothstep(.0,.035,texture(uNoise,vW.xz*.085+.3).r*.8+n1*.2-mix(.86,.6,uWet))*dirt;
    if(pu>.01){vec3 v=normalize(uCam-vW);vec3 sk=mix(uHor,uTop,clamp(v.y*1.2+(n5_(vW.xz,uTime)-.5)*.3,0.,1.));
      if(uRain>.02){vec2 q=vW.xz*2.6,id=floor(q),r2=fract(q)-.5;float h0=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5),t=fract(uTime*1.4+h0*7.);sk+=smoothstep(.06,0.,abs(length(r2)-t*.42))*(1.-t)*.35*uRain;}
      c=mix(c,sk*.92,pu*(.45+.4*pow(1.-max(v.y,0.),2.)));}}
  o=vec4(c,1.);
}`;
const VS_SKY=`#version 300 es
out vec2 vNdc;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;vNdc=p;gl_Position=vec4(p,1.,1.);}`;
/* the eleven great stars: where they stand, and a number that gives each its colour */
const GREAT=Array.from({length:11},(_,i)=>{const f=k=>{const v=Math.sin(i*12.9898+k*78.233)*43758.5453;return v-Math.floor(v)},a=(i+f(1)*.8)*.5712,h=.18+f(2)*.68,r=Math.sqrt(1-h*h);return`vec4(${[Math.sin(a)*r,h,-Math.cos(a)*r,f(3)].map(v=>v.toFixed(4)).join()})`}).join();
const FS_SKY=`#version 300 es
precision highp float;
in vec2 vNdc;out vec4 o;
uniform mat4 uInv;uniform vec3 uCam,uTop,uHor,uSunVis,uMoonVis,uLit,uShade,uHill1,uHill2;
uniform float uNight,uTime,uHills,uOver,uBow;uniform vec3 uBowDir;uniform vec2 uMoon;uniform sampler2D uNoise,uCloud;
float nz(vec2 p){return textureLod(uNoise,p,0.).r;}
const vec4 GREAT[11]=vec4[11](${GREAT});
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
/* round little stars of many sizes and colours; px is the size of one pixel */
vec3 stars(vec3 d,float s,float keep,float size,float px){vec3 g=floor(d*s),r=h3(g+s),q=h3(g*1.7+s*3.1);if(r.x>keep)return vec3(0.);vec3 sp=normalize(g+.3+.4*q);if(floor(sp*s)!=g)return vec3(0.);
  float m=.35+.65*q.x*q.x,a=length(d-sp),z=max(size*(.55+.45*m),px*.75),k=exp(-a*a/(z*z))*m*min(1.,size/(px*.6));
  k*=.72+.28*sin(uTime*(1.1+2.2*q.y)+q.z*40.);
  return k*mix(mix(vec3(.72,.83,1.),vec3(1.,.97,.9),smoothstep(.2,.6,r.y)),vec3(1.,.8,.6),smoothstep(.82,.95,r.y));}
/* the seas, craters and rays of the moon, on a flat disc from -1 to 1 */
float blob(vec2 p,vec2 c,vec2 r){p=(p-c)/r;return smoothstep(1.25,.45,length(p));}
float pit(vec2 p,vec2 c,float r){float a=length(p-c)/r;return smoothstep(.75,1.,a)*smoothstep(1.4,1.02,a)*.9-smoothstep(1.,.5,a)*.55;}
vec3 moonFace(vec2 p){float zz=sqrt(max(0.,1.-dot(p,p)));vec2 b=p/(.62+.38*zz),w=p+(vec2(nz(p*.16+.2),nz(p*.16+.7))-.5)*.34;
  /* the seas run into one another: rains and storms on the left, serenity, tranquility and fertility on the right */
  float sea=1.-(1.-blob(w,vec2(-.3,.46),vec2(.36,.3)))*(1.-blob(w,vec2(-.58,.12),vec2(.27,.46)))*(1.-blob(w,vec2(-.34,.02),vec2(.3,.26))*.85)*(1.-blob(w,vec2(-.46,-.32),vec2(.19,.18))*.8)
    *(1.-blob(w,vec2(.2,.42),vec2(.25,.22)))*(1.-blob(w,vec2(.36,.16),vec2(.27,.22)))*(1.-blob(w,vec2(.55,-.08),vec2(.17,.24))*.9)*(1.-blob(w,vec2(.4,-.12),vec2(.12,.14))*.7)*(1.-blob(w,vec2(.7,.33),vec2(.11,.13))*.9)*(1.-blob(w,vec2(.0,.8),vec2(.44,.07))*.55);
  sea*=.7+.6*nz(b*.35+.31);sea=clamp(sea+(nz(b*1.7+.6)-.5)*.35*sea,0.,1.);
  vec3 c=mix(vec3(.985,.95,.86),vec3(.56,.6,.71),sea*.8);c*=.84+.2*nz(b*.9)+.12*nz(b*2.6+.4);
  vec2 t=p-vec2(-.1,-.66);float ta=atan(t.y,t.x),tl=length(t);c+=vec3(.1,.095,.08)*smoothstep(.42,.7,nz(vec2(ta*.31,.13)))*smoothstep(.95,.08,tl)*(1.-sea*.5);
  float k=pit(p,vec2(-.1,-.66),.085)+pit(p,vec2(-.38,.12),.07)+pit(p,vec2(.28,-.52),.06)*.8+pit(p,vec2(-.52,-.5),.075)*.7+pit(p,vec2(.12,-.2),.05)*.8+pit(p,vec2(.05,.76),.06)*.7+pit(p,vec2(-.68,.42),.045)*.8+pit(p,vec2(.5,-.62),.05)*.7+pit(p,vec2(.34,.68),.045)*.7+pit(p,vec2(-.3,-.84),.05)*.6;
  return c+k*.075;}
void main(){
  vec4 w=uInv*vec4(vNdc,1.,1.);vec3 d=normalize(w.xyz/w.w-uCam);
  float px=length(fwidth(d))*.7,h=d.y,az=atan(d.x,-d.z)/6.28318530718,day=1.-uNight,clear=1.-uOver;
  float g0=pow(clamp(h*1.35,0.,1.),.62);vec3 c=mix(uHor,uTop,g0);
  /* keep the middle of the sky colourful instead of grey */
  {float l=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),l+(c-l)*(1.+(.34-.22*uNight)*g0*(1.-g0)*4.*clear));}
  /* low sun: the side it stands on burns gold and rose, the far side cools to violet */
  float low=smoothstep(.3,.05,uSunVis.y)*smoothstep(1.,.35,uNight)*clear;
  float side=dot(normalize(d.xz+1e-4),normalize(uSunVis.xz))*.5+.5;
  c=mix(c,vec3(1.,.56,.3),low*pow(side,4.)*exp(-max(h,0.)*5.5)*.72);
  c=mix(c,vec3(.98,.5,.6),low*pow(side,1.6)*exp(-pow((h-.24)/.16,2.))*.36);
  c=mix(c,vec3(.46,.4,.72),low*pow(1.-side,2.)*exp(-pow((h-.16)/.2,2.))*.3);
  float sd=max(dot(d,uSunVis),0.),sa=acos(clamp(dot(d,uSunVis),-1.,1.)),sr=.04+.024*smoothstep(.3,.06,uSunVis.y);
  vec3 sunC=mix(vec3(1.,.84,.55),vec3(1.,.55,.26),low);
  c+=sunC*(exp(-max(sa-sr,0.)*26.)*.42+pow(sd,22.)*.17+pow(sd,5.)*.09)*day*clear;
  c=mix(c,mix(vec3(2.1,2.05,1.8),vec3(2.3,1.75,1.),low),smoothstep(sr+.003,sr-.003,sa)*day*clear);
  float md=dot(d,uMoonVis),ma=acos(clamp(md,-1.,1.)),mr=.0515*uMoon.y*mix(1.45,1.,smoothstep(1.35,1.9,uMoon.y)),full=1.-smoothstep(-.9,1.,uMoon.x),disc=0.,mGlow=0.;
  float seen=uNight*clear;
  if(uNight>0.){
    disc=smoothstep(mr+px,mr-px,ma);mGlow=exp(-max(ma-mr,0.)/(mr*2.4))*(.35+.65*full);
    if(h>-.01&&disc<1.&&uOver<.98){
    /* a river of stars */
    vec3 bn=normalize(vec3(.74,.36,-.36));float bx=dot(d,bn);vec3 e1=normalize(cross(bn,vec3(0.,1.,0.)));float along=atan(dot(d,e1),dot(d,cross(e1,bn)));vec2 bu=vec2(along*.5,bx*.62);bu+=(vec2(nz(bu*.9+.55),nz(bu*.9+.15))-.5)*.22;
    float band=exp(-bx*bx/.05),f=nz(bu*1.1+.3)*.6+nz(bu*2.9+.1)*.28+nz(bu*7.)*.12,lane=smoothstep(.16,.0,abs(bx+(nz(vec2(along*.5,.4))-.5)*.3))*smoothstep(.35,.62,nz(bu*2.2+.6));
    float mw=band*smoothstep(.22,.8,f)*(1.-lane*.62)*smoothstep(.0,.35,h);
    c+=(vec3(.3,.34,.66)*mw+vec3(.52,.3,.46)*mw*mw*1.1+vec3(.1,.22,.32)*band*f*.35*smoothstep(0.,.3,h))*seen*(1.-mGlow*.7)*.85;
    float up=smoothstep(.0,.16,h);
    vec3 st=stars(d,34.,.1,.0034,px)*1.5+stars(d,78.,.12+.1*mw,.0019,px)*.95+stars(d,150.,.1+.5*mw,.0012,px)*.62;
    /* a handful of great ones, with a soft cross of light */
    for(int i=0;i<11;i++){vec3 sp=GREAT[i].xyz,e=d-sp;if(dot(e,e)>.0256)continue;vec2 q=vec2(GREAT[i].w,fract(GREAT[i].w*7.));float a=length(e);if(a<.16&&dot(sp,uMoonVis)<.965){vec3 X=normalize(cross(sp,vec3(0.,1.,0.))),Y=cross(X,sp);float x=abs(dot(e,X)),y=abs(dot(e,Y)),tw=.75+.25*sin(uTime*1.7+q.x*40.),t=max(px*.6,.0011);
      st+=mix(vec3(.75,.86,1.),vec3(1.,.86,.68),step(.6,q.y))*tw*(.55+.45*q.y)*smoothstep(.16,.05,a)*(exp(-a*a/3e-5)*1.5+exp(-a*46.)*.26+(exp(-y/t)*exp(-x*75.)+exp(-x/t)*exp(-y*75.))*.75);}}
    /* now and then one falls */
    {float n=floor(uTime/9.),t=fract(uTime/9.)*9.;vec3 q=h3(vec3(n,n*1.3+2.,7.));if(t<1.1&&q.x<.75){float A=(q.y-.5)*2.6;vec3 p0=normalize(vec3(sin(A),.5+q.z*.4,-cos(A))),v=normalize(cross(p0,vec3(0.,1.,0.)))*(q.x<.38?1.:-1.)*.8+vec3(0.,-.42,0.);
      vec3 a=p0+v*t*.42,e=d-normalize(a),u=normalize(v);float x=-dot(e,u),y=length(e+u*x);st+=vec3(.9,.95,1.)*exp(-y*y/(max(px,.0011)*max(px,.0011)*1.6))*smoothstep(-.003,.0,x)*exp(-max(x,0.)*13.)*smoothstep(0.,.12,t)*smoothstep(1.1,.5,t)*1.5;}}
    c+=st*seen*up*(1.-disc)*(1.-.75*mGlow);
    }
    /* moonlight in the air: a close shine, a wide veil and one faint ring */
    vec3 mc=vec3(.62,.73,1.);
    c+=(mix(mc,vec3(1.,.95,.84),.55)*exp(-max(ma-mr,0.)/(mr*.42))*.34+mc*exp(-max(ma-mr,0.)/(mr*1.7))*.24+vec3(.3,.42,.85)*pow(max(md,0.),7.)*.17)*(.3+.7*full)*uNight*(1.-uOver*.75)*(1.-disc);
    c+=mix(vec3(.5,.62,1.),vec3(1.,.82,.7),smoothstep(-.12,.12,(ma-mr*4.4)/mr))*exp(-pow((ma-mr*4.4)/(mr*.3),2.))*.045*full*seen;
    if(disc>0.){vec3 mX=normalize(cross(uMoonVis,vec3(0.,1.,0.)));vec2 q=vec2(dot(d,mX),dot(d,cross(mX,uMoonVis)))/mr;float z=sqrt(max(0.,1.-dot(q,q)));
      float lit=smoothstep(-.09,.13,q.x-uMoon.x*sqrt(max(0.,1.-q.y*q.y)));vec3 face=moonFace(q);
      face*=mix(.8,1.06,pow(z,.45));face+=vec3(.05,.07,.12)*pow(1.-z,2.);
      vec3 dark=c*mix(1.,.72,uNight)+vec3(.1,.125,.21)*face*face*1.25+vec3(.12,.16,.3)*pow(1.-z,4.)*.6;c=mix(c,mix(dark,min(face*.99,vec3(1.)),lit),disc*uNight*clear);}
  }
  /* high, thin brushstrokes of cloud */
  if(h>.12){vec2 q=d.xz/(h+.3);q=mat2(.86,-.5,.5,.86)*q;q+=(vec2(nz(q*.11+.2),nz(q*.13+.6))-.5)*.9;q=vec2(q.x*.13,q.y*.52)+uTime*.0011;float m=nz(q)*.6+nz(q*vec2(2.3,3.3)+.2)*.27+nz(q*vec2(5.,9.)+.5)*.13;
    float k=smoothstep(.5,.78,m)*smoothstep(.12,.36,h);vec3 cc=mix(uLit,vec3(1.,.62,.55),low*.45*side);cc=mix(cc,vec3(.42,.5,.78)+vec3(.45,.45,.4)*mGlow,uNight);c=mix(c,cc,k*mix(.62,.24,uNight)*(1.-disc*.6*uNight)*(1.-uOver*.5));}
  /* painted towers of cloud all round the horizon, lit from where the light stands */
  float el=asin(clamp(h,-1.,1.)),ce=el*(1.+.75*smoothstep(0.,.45,uNight));
  if(ce>.015&&ce<.8){vec2 uv=vec2(az*2.+uTime*.0009,1.-ce/.8);vec4 k=textureLod(uCloud,uv,0.);if(k.a>.004){float b=k.r/k.a;
    vec3 L=uNight>.5?uMoonVis:uSunVis;float la=atan(L.x,-L.z)/6.28318530718,da=fract(la-az+.5)-.5;vec2 dir=normalize(vec2(clamp(da*9.,-1.,1.),-.75-.5*L.y))*vec2(.25,1.);
    float th=textureLod(uCloud,uv+dir*.055,3.).a*.55+textureLod(uCloud,uv+dir*.13,4.).a*.45,lite=clamp(smoothstep(.3,1.,b)*(1.2-.52*th)+.1*(1.-th),0.,1.);
    float near=pow(max(dot(d,L),0.),mix(9.,14.,uNight)),rim=(1.-th)*smoothstep(1.,.45,k.a)+pow(1.-th,2.)*.6;
    vec3 lc=mix(uLit,mix(vec3(1.,.7,.46),vec3(1.,.6,.6),smoothstep(.05,.3,el)),low*side*side*.55),sc=mix(uShade,vec3(.55,.42,.68),low*.25);
    vec3 cc=mix(sc,lc,lite);
    vec3 nc=mix(uTop*1.25+vec3(.02,.03,.07),mix(uHor,vec3(.5,.6,.9),.45),lite*(.42+.5*near));cc=mix(cc,nc,uNight);
    cc+=mix(sunC,vec3(.75,.84,1.)*(.3+.7*full),uNight)*rim*near*mix(.35,.85,uNight)*clear;
    cc=mix(cc,mix(uHor,c,.5),.5*(1.-smoothstep(.02,.24,el)));
    c=mix(c,cc,k.a*mix(1.,.96*(1.-.95*smoothstep(mr*1.25,mr*.95,ma)),uNight)*(1.-uOver*.5));}}
  if(uBow>.01){float a=acos(clamp(dot(d,uBowDir),-1.,1.)),t=(a-.66)/.075;
    if(t>-.3&&t<1.3){vec3 rb=clamp(vec3(smoothstep(.45,.95,t)+.35*smoothstep(.22,.02,t),smoothstep(.1,.45,t)*smoothstep(.98,.6,t),smoothstep(.6,.25,t)),0.,1.);c=mix(c,c*.72+rb*.5,smoothstep(-.12,.18,t)*smoothstep(1.12,.85,t)*uBow*.62);}
    float t2=(1.02-a)/.12;if(t2>0.&&t2<1.)c+=(vec3(smoothstep(.45,.95,t2),smoothstep(.1,.45,t2)*smoothstep(.98,.6,t2),smoothstep(.6,.25,t2)))*uBow*.07*smoothstep(0.,.2,t2)*smoothstep(1.,.8,t2);}
  float m1=(.025+.15*nz(vec2(az*2.,.21)))*uHills-(1.-uHills)*.3,m2=(.0+.1*nz(vec2(az*5.,.63)))*uHills-(1.-uHills)*.3;
  if(uOver>0.){vec3 oc=mix(uHor,uTop,.35)*.92*(.86+.24*nz(d.xz/(abs(h)+.2)*.16+uTime*.003));c=mix(c,oc,uOver*.82*smoothstep(-.05,.1,h));}
  c=mix(c,uHill1,smoothstep(m1+.002,m1-.002,h));
  c=mix(c,uHill2,smoothstep(m2+.002,m2-.002,h));
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  o=vec4(c,1.);
}`;
const VS_WATER=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in float aR;uniform mat4 uVP;out vec3 vW;out float vR;
void main(){vW=aPos;vR=aR;gl_Position=uVP*vec4(aPos,1.);}`;
const FS_WATER=`#version 300 es
precision highp float;
in vec3 vW;in float vR;out vec4 o;
uniform vec3 uCam,uTop,uHor,uFogCol;uniform float uTime,uNight,uFogD,uRain,uSea,uOver;uniform vec3 uLit,uShade,uHillC,uSunVis,uMoonVis;uniform vec2 uMoon,uRes;uniform float uMirY;uniform sampler2D uNoise,uCloud,uMir;
void main(){
  vec2 p=vW.xz;
  float a=texture(uNoise,p*.075+vec2(uTime*.011,uTime*.006)).r,b=texture(uNoise,p*.17-vec2(uTime*.013,-uTime*.009)).r;
  vec3 n=normalize(vec3((a-b)*.7,1.,(a+b-1.)*.6));
  vec3 v=normalize(uCam-vW);float fr=pow(1.-max(dot(v,n),0.),3.);
  vec3 r=reflect(-v,n);vec3 refl=mix(uHor,uTop,clamp(r.y*1.6,0.,1.));
  /* the clouds, the hills and the sun lie on the water too */
  {float el=asin(clamp(r.y,0.,1.)),az=atan(r.x,-r.z)/6.28318530718;
    if(el*(1.+.75*smoothstep(0.,.45,uNight))<.8){vec4 k=textureLod(uCloud,vec2(az*2.+uTime*.0009,1.-el*(1.+.75*smoothstep(0.,.45,uNight))/.8),1.);if(k.a>.01)refl=mix(refl,mix(uShade,uLit,smoothstep(.12,.95,k.r/k.a)),k.a*(1.-uNight*.72)*(1.-uOver*.6)*.85);}
    if(uSea<.5)refl=mix(refl,uHillC*.8,smoothstep(.17,.1,el+(a-.5)*.14)*.75);
    refl+=vec3(1.,.8,.5)*pow(max(dot(normalize(r),uSunVis),0.),60.)*(1.-uNight)*(1.-uOver)*1.1;}
  /* planar reflection: the world itself, drawn again upside down, broken up by the ripples */
  float mir=0.;if(abs(vW.y-uMirY)<.06){float far=distance(vW,uCam);vec2 q=gl_FragCoord.xy/uRes+n.xz*vec2(.075,.11)*mix(1.,.45,smoothstep(4.,30.,far));vec4 m=texture(uMir,clamp(q,.002,.998));mir=m.a;refl=mix(refl,m.rgb/max(m.a,.01),m.a);}
  vec3 c=mix(mix(vec3(.17,.5,.57),vec3(.04,.1,.24),uNight),refl,min(.36+fr*.58+mir*.16,.96));
  /* the moon lays a broken silver road across the water */
  if(uNight>.01){vec3 q=normalize(vec3(r.x,abs(r.y),r.z));float full=.3+.7*(1.-smoothstep(-.9,1.,uMoon.x)),hx=length(normalize(q.xz)-normalize(uMoonVis.xz)),gl=texture(uNoise,p*vec2(.35,.9)+vec2(uTime*.02,-uTime*.03)).r,sp=texture(uNoise,p*vec2(1.1,2.6)-uTime*.03).r;
    float road=exp(-hx*hx/.03);c+=vec3(.86,.92,1.)*full*uNight*(1.-uOver)*(road*(smoothstep(.5,.72,gl)*.38+smoothstep(.62,.74,sp)*.5+.07)+pow(max(dot(q,uMoonVis),0.),130.)*.75);}
  c+=mix(vec3(.55,.7,.75),vec3(.3,.34,.55),uNight)*smoothstep(.022,0.,abs(a-b-.13))*.4;
  if(uRain>.01){vec2 q=p*1.6;vec2 id=floor(q);vec2 r2=fract(q)-.5;float h0=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5),t=fract(uTime*1.3+h0*7.);r2-=(vec2(fract(h0*91.),fract(h0*37.))-.5)*.5;float rr=length(r2);c+=smoothstep(.05,0.,abs(rr-t*.42))*(1.-t)*.34*uRain;}
  if(uSea>.5){float sh=vW.z-(3.2+sin(vW.x*.11)*1.6+sin(uTime*.42)*1.1+a*1.6),foam=smoothstep(.55,.05,abs(sh+.4))+smoothstep(.22,0.,abs(sh+2.6+sin(uTime*.3)*.6))*.5;c=mix(c,mix(vec3(.95,.98,1.),vec3(.42,.5,.72),uNight),clamp(foam,0.,1.)*.75);if(sh>.25)discard;}
  float ring=sin(vR*70.-uTime*2.)*.5+.5;
  c=mix(c,mix(vec3(.9,.97,1.),vec3(.35,.45,.7),uNight),smoothstep(.93,1.,vR)*ring*.55);
  float f=1.-exp(-pow(distance(vW,uCam)*uFogD,2.));
  o=vec4(mix(c,uFogCol,f),min(.7+fr*.28+mir*.14,.98));
}`;
const VS_PART=`#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec4 aC;layout(location=2) in vec2 aS;
uniform mat4 uVP;uniform float uPx;out vec4 vC;flat out float vT;
void main(){gl_Position=uVP*vec4(aP,1.);gl_PointSize=min(aS.x*uPx/max(gl_Position.w,.1),160.);vC=aC;vT=aS.y;}`;
const FS_PART=`#version 300 es
precision mediump float;in vec4 vC;flat in float vT;out vec4 o;
void main(){
  vec2 q=gl_PointCoord*2.-1.;float t=floor(vT),a,l=length(q);
  if(t<.5){a=max(1.-l,0.);a=a*a+smoothstep(.22,.1,l);}
  else if(t<1.5){float ph=fract(vT)*6.283,c=cos(ph),s=sin(ph);q=mat2(c,s,-s,c)*q;a=smoothstep(1.,.75,q.x*q.x+q.y*q.y*3.2);}
  else if(t<2.5){a=smoothstep(1.,0.,l);}
  else if(t<3.5)a=smoothstep(.9,.6,l);
  else if(t<4.5)a=smoothstep(.055,0.,abs(q.x+q.y*.05))*smoothstep(1.,.2,abs(q.y));
  else{float rim=smoothstep(.62,.93,l)*smoothstep(1.,.95,l),hi=smoothstep(.17,.07,length(q-vec2(-.42,-.45)))+.5*smoothstep(.1,.03,length(q-vec2(.42,.5)));
    vec3 sh=.62+.38*cos(vec3(0.,2.1,4.2)+atan(q.y,q.x)*1.5+q.y*2.);a=(rim*.75+hi+.07)*step(l,1.);if(a<.01)discard;o=vec4(mix(sh,vec3(1.),clamp(hi,0.,1.)),vC.a*min(a,1.));return;}
  if(a<.01)discard;o=vec4(vC.rgb,vC.a*min(a,1.));
}`;

/* the friends: jointed, two-tone painted shading with an ink line around them */
const VS_FIG=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec3 aCol;layout(location=3) in vec4 aMat;layout(location=4) in vec3 aUV;
uniform mat4 uVP,uShadowVP,uB[14];uniform float uTime,uMode,uFloor,uInk;uniform vec3 uCam,uSunDir;out float vR;
out vec3 vCol,vN,vW,vUV;out float vGlow;out vec4 vSh;
void main(){
  int q=int(aMat.x),j=q/16,i=q-j*16;float k=fract(aMat.x);mat4 B=uB[i];if(k>.001)B=B*(1.-k)+uB[j>0?j:i+1]*k;
  vec3 p=aPos;float ph=uTime*2.1+p.y*5.;p.x+=sin(ph)*aMat.y*.03;p.z+=cos(ph*.7)*aMat.y*.022;
  vec3 w=(B*vec4(p,1.)).xyz,n=normalize(mat3(B)*aNor);
  if(uMode>.5&&uMode<1.5)w+=n*(aMat.w-.35*(1.-smoothstep(0.,.25,aMat.w)))*uInk*clamp(distance(w,uCam)*.00135,.0014,.009);
  float far=0.;vR=0.;
  if(uMode>2.5){far=distance(w,uCam);w=uCam+(w-uCam)*((uFloor-uCam.y)/(w.y-uCam.y));w.x+=sin(w.z*5.+uTime*2.2)*.025;w.z+=cos(w.x*4.+uTime*1.7)*.02;vR=length(w.xz);}
  else if(uMode>1.5){w.xz-=uSunDir.xz/uSunDir.y*max(w.y-uFloor,0.);w.y=uFloor+.035;}
  vCol=aCol;vN=n;vW=w;vUV=aUV;vGlow=aMat.z;vSh=uShadowVP*vec4(w+n*.07,1.);gl_Position=uVP*vec4(w,1.);if(uMode>2.5)gl_Position.z+=.0004*far/(far+15.)*gl_Position.w;
}`;
const FS_FIG=`#version 300 es
precision highp float;
in vec3 vCol,vN,vW,vUV;in float vGlow;in vec4 vSh;out vec4 o;
uniform vec3 uSunDir,uSunCol,uSkyAmb,uFogCol,uCam;in float vR;uniform float uNight,uFogD,uMode,uExpr,uShadowStr,uFogK,uGhost;uniform vec4 uDye;uniform vec3 uSkin;uniform float uDyeLow;uniform highp sampler2DShadow uShadow;uniform sampler2D uFace,uCloth;uniform vec3 uLamp[10];
void main(){
  if(uMode>1.5&&uMode<2.5){o=vec4(1.);return;}
  if(uMode>2.5&&vR>13.15)discard;
  vec4 f=texture(uFace,vec2(vUV.x+uExpr/6.,vUV.y)),q=texture(uCloth,vUV.xy);
  vec3 base=vCol;if(vUV.z>1.5)base=q.rgb;else base=mix(base,f.rgb,f.a*smoothstep(.55,.95,vUV.z));
  /* dyed clothes: the new colour keeps the painted folds */
  if(uDye.a>.5){float w=vUV.z>1.5?max(step(fract(vUV.y*5.),.5),uDyeLow):vUV.z<-1.5?uDyeLow:vUV.z<-.5?1.:0.;w*=vUV.z>1.5?smoothstep(.03,.07,distance(base,uSkin)):1.;float l=dot(base,vec3(.3,.45,.25));base=mix(base,uDye.rgb*mix(.5,1.12,smoothstep(0.,.95,l)),w*.94);}
  vec3 scene=(uSunCol+uSkyAmb)*.93+.05;
  float fog=1.-exp(-pow(distance(vW,uCam)*uFogD*uFogK,2.));
  if(uMode>.5&&uMode<1.5){vec3 c=mix(base*.2,vec3(.13,.085,.075),.6)*mix(vec3(1.),scene,.75);o=vec4(mix(c,uFogCol,fog),uGhost);return;}
  vec3 n=normalize(vN),v=normalize(uCam-vW),L=normalize(uSunDir*.62+v+vec3(0.,.16,0.));
  vec3 s=vSh.xyz/vSh.w*.5+.5;float sd=0.;for(int i=0;i<4;i++)sd+=texture(uShadow,vec3(s.xy+(vec2(i&1,i>>1)-.5)*.0011,s.z-.0012))*.25;
  float d=dot(n,L),lit=smoothstep(.27,.33,d)*mix(1.,sd,.5*uShadowStr*(1.-uNight*.6));
  vec3 dark=base*mix(vec3(.84,.73,.74),vec3(.72,.72,.86),clamp(1.-dot(base,vec3(.4)),0.,1.)*.6);
  vec3 c=mix(dark,base*vec3(1.03,1.01,.98),lit)*scene;
  c+=base*vec3(1.,.9,.7)*uSunCol*pow(1.-abs(dot(n,v)),3.)*smoothstep(-.1,.5,dot(n,uSunDir))*.35*(1.-uNight);
  if(uNight>.01){float a=0.;for(int i=0;i<10;i++){float k=clamp(1.-distance(vW,uLamp[i])/9.,0.,1.);a+=k*k;}a=1.-exp(-a*1.2);c+=base*vec3(1.,.72,.42)*a*uNight*.62;}
  c=mix(c,base*(1.2+.75*uNight),vGlow);
  o=vec4(mix(c,uFogCol,fog),uGhost);
}`;

/* flat pictures standing in the world: the cinema sheet, floating photographs */
const VS_CARD=`#version 300 es
uniform mat4 uVP,uM;uniform vec4 uRect;out vec2 vUV;out vec3 vW;
void main(){vec2 q=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:0.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:0.);vUV=uRect.xy+vec2(q.x,1.-q.y)*uRect.zw;vW=(uM*vec4(q.x-.5,q.y-.5,0.,1.)).xyz;gl_Position=uVP*vec4(vW,1.);}`;
const FS_CARD=`#version 300 es
precision highp float;in vec2 vUV;in vec3 vW;out vec4 o;uniform sampler2D uTex;uniform float uAlpha,uLit,uFogD;uniform vec3 uFogCol,uCam;
void main(){vec4 t=texture(uTex,vUV);vec3 c=t.rgb*uLit;float f=1.-exp(-pow(distance(vW,uCam)*uFogD,2.));o=vec4(mix(c,uFogCol,f),t.a*uAlpha);if(o.a<.01)discard;}`;
/* the camera's darkroom: focus, exposure, colour, grain */
const VS_POST=`#version 300 es
out vec2 vUV;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vUV=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const FS_POST=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uCol;uniform highp sampler2D uDep;uniform float uFar,uFocus,uAper,uExp,uWarm,uBW,uVig,uGrain,uTime,uAsp;
float dist(vec2 u){float z=texture(uDep,u).r*2.-1.;return 2.*.1*420./(420.+.1-z*(420.-.1));}
float coc(float z){return clamp((uFar>.5?max(z-uFocus,0.):abs(z-uFocus))/max(z,.3)*uAper,0.,1.);}
void main(){
  vec3 c=texture(uCol,vUV).rgb;float z0=dist(vUV),r0=coc(z0);
  if(uAper>.01){vec3 sum=c;float w=1.;for(int i=1;i<30;i++){float t=sqrt(float(i)/30.),a=float(i)*2.39996;vec2 q=vUV+vec2(cos(a)/uAsp,sin(a))*t*.024;float z=dist(q),k=coc(z);float m=z<z0-.4?k:max(r0,.0);m=smoothstep(t-.25,t+.05,m);sum+=texture(uCol,q).rgb*m*(1.+smoothstep(.75,1.,dot(texture(uCol,q).rgb,vec3(.34)))*1.4);w+=m*(1.+smoothstep(.75,1.,dot(texture(uCol,q).rgb,vec3(.34)))*1.4);}c=sum/w;}
  c*=exp2(uExp);c=mix(c,c*vec3(1.13,1.,.8)+vec3(.03,.012,0.),uWarm);
  float l=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(smoothstep(.03,.95,l)),uBW);c=mix(c,c*c*(3.-2.*c),.22);
  vec2 q=vUV-.5;c*=1.-uVig*smoothstep(.3,.78,length(q*vec2(1.,.9)));
  float g=fract(sin(dot(vUV*vec2(913.,717.)+uTime,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*uGrain;
  o=vec4(clamp(c,0.,1.),1.);}`;

function program(gl,vs,fs){
  const p=gl.createProgram();
  for(const[type,src]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));gl.attachShader(p,s)}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const name=gl.getActiveUniform(p,i).name.replace('[0]','');u[name]=gl.getUniformLocation(p,name)}
  return{p,u};
}
function buffer(gl,data,usage=gl.STATIC_DRAW,target=gl.ARRAY_BUFFER){const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,usage);return b}
function mesh(gl,g){if(g.ix){gl.bindVertexArray(null);return{count:g.ix.length,b:g.v.map(a=>buffer(gl,a)),ix:buffer(gl,g.ix,gl.STATIC_DRAW,gl.ELEMENT_ARRAY_BUFFER)}}return{count:g.p.length/3,b:[g.p,g.n,g.c,g.m].map(a=>buffer(gl,new Float32Array(a)))}}
function drawMany(gl,o){gl.bindVertexArray(o.vao);if(o.ix)gl.drawElementsInstanced(gl.TRIANGLES,o.count,gl.UNSIGNED_SHORT,0,o.n);else gl.drawArraysInstanced(gl.TRIANGLES,0,o.count,o.n)}
/* a mesh drawn many times: each instance is x,y,z,turn, r,g,b,scale */
function instanced(gl,m,ib,n){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  m.b.forEach((b,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)});
  gl.bindBuffer(gl.ARRAY_BUFFER,ib);
  for(const[loc,off]of[[4,0],[5,16]]){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,32,off);gl.vertexAttribDivisor(loc,1)}
  if(m.ix)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ix);
  gl.bindVertexArray(null);return{vao,count:m.count,n,ix:!!m.ix};
}
