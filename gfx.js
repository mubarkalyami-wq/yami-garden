'use strict';
/* The picture itself: surface textures, a carpet of grass grown on the graphics chip,
   mirror water, bloom, light in the air and colour grading. */

/* ---------- surfaces: every solid thing gets a material, worked out from its paint ---------- */
const MAT={paint:1,stone:2,wood:3,brick:4,metal:5,plank:8},CLAY=['#c2694a','#c97a58','#a4543a','#b96a52'].map(hex);
function materials(g){for(let i=0;i<g.c.length;i+=9){const r=g.c[i],a=g.c[i+1],b=g.c[i+2],hi=Math.max(r,a,b),lo=Math.min(r,a,b),s=hi?(hi-lo)/hi:0,h=hi===lo?0:hi===r?((a-b)/(hi-lo)+6)%6*60:hi===a?60*((b-r)/(hi-lo)+2):60*((r-a)/(hi-lo)+4);let m=MAT.paint;
    if(CLAY.some(c=>Math.abs(c[0]-r)+Math.abs(c[1]-a)+Math.abs(c[2]-b)<.03))m=MAT.brick;else if(h>65&&h<170&&s>.22)m=0;else if(s<.17&&hi<.84&&hi>.5)m=MAT.stone;else if(h>36&&h<52&&s>.42&&hi>.68)m=MAT.metal;else if(h>12&&h<36&&s>.3&&s<.72&&hi<.75)m=MAT.wood;
    const own=Math.round(g.m[i+1]*10);if(own&&own<10){if(own===9||g.m[i+2]>.3)m=0;else m=own;g.m[i+1]=g.m[i+4]=g.m[i+7]=m/10;if(own!==3)continue}
    if(g.m[i+2]>.3)m=0;
    /* the grain runs along the longer side of a board */
    if(m===MAT.wood){const p=k=>[g.p[i+k*3],g.p[i+k*3+1],g.p[i+k*3+2]],q=[p(0),p(1),p(2)];for(let k=0;k<3;k++){const u=sub(q[(k+1)%3],q[k]),v=sub(q[(k+2)%3],q[k]),lu=Math.hypot(...u),lv=Math.hypot(...v);if(Math.abs(dot(u,v))<.03*lu*lv){const w=lu>lv?u:v,up=Math.abs(g.n[i+1])>.7;if(up?Math.abs(w[0])>Math.abs(w[2]):Math.hypot(w[0],w[2])>Math.abs(w[1]))m=MAT.plank;break}}}
    g.m[i+1]=g.m[i+4]=g.m[i+7]=m/10}return g}
function pbrTextures(gl,unit){const N=256,L=8,px=new Uint8Array(N*N*4*L),R=rng(77),wrap=(v,n)=>((v%n)+n)%n;
  const lat={};const vn=(x,y,px_,py_,k)=>{const key=px_+','+py_+','+k,t=lat[key]||(lat[key]=Float32Array.from({length:px_*py_},()=>R()));const X=x*px_,Y=y*py_,i=Math.floor(X),j=Math.floor(Y),u=smooth(0,1,X-i),v=smooth(0,1,Y-j),A=(a,b)=>t[wrap(b,py_)*px_+wrap(a,px_)];return lerp(lerp(A(i,j),A(i+1,j),u),lerp(A(i,j+1),A(i+1,j+1),u),v)};
  const cellsOf=n=>{const P_=Array.from({length:n*n},()=>[R(),R(),R()]);return(x,y)=>{const X=x*n,Y=y*n,i=Math.floor(X),j=Math.floor(Y);let a=9,b=9,id=0;for(let q=-1;q<2;q++)for(let p=-1;p<2;p++){const c=P_[wrap(j+q,n)*n+wrap(i+p,n)],d=Math.hypot(i+p+.15+c[0]*.7-X,j+q+.15+c[1]*.7-Y);if(d<a){b=a;a=d;id=c[2]}else if(d<b)b=d}return[a,b-a,id]}};
  const big=cellsOf(5),peb=cellsOf(11),peb2=cellsOf(22),knot=cellsOf(2);
  /* each gives a height and a roughness */
  const S=[null,
    (x,y)=>[.5+.3*(vn(x,y,8,8,1)-.5)+.24*(vn(x,y,34,30,2)-.5)+.1*(vn(x,y,90,90,3)-.5),.62+.2*vn(x,y,12,12,4)],
    (x,y)=>{const[a,e,id]=big(x+.03*(vn(x,y,9,9,5)-.5),y+.03*(vn(x,y,9,9,6)-.5)),k=smooth(.02,.16,e);return[k*(.55+.28*id)+.22*(vn(x,y,26,26,7)-.5)+.16*(vn(x,y,70,70,8)-.5),.72+.2*vn(x,y,20,20,9)-.12*k]},
    (x,y)=>{const[kd]=knot(x,y),w=x+.018*(vn(x,y,3,2,10)-.5)+.012*Math.exp(-kd*kd*40)*Math.sin(y*TAU*2),ring=.5+.5*Math.sin(w*TAU*22+5*vn(w,y,7,2,11));return[(.4+.16*ring+.34*vn(w,y,72,4,12)),.5+.22*vn(w,y,40,3,13)+.1*(1-ring)]},
    (x,y)=>{const row=Math.floor(y*12),X=x*6+(row%2)*.5,u=wrap(X,1),v=wrap(y*12,1),k=smooth(.02,.09,Math.min(u,1-u))*smooth(.04,.17,Math.min(v,1-v)),id=vn(Math.floor(X)/6,row/12,6,12,14);return[k*(.6+.25*id)+.2*(vn(x,y,44,44,15)-.5),.82-.1*k]},
    (x,y)=>[.5+.12*(vn(x,y,120,6,16)-.5)+.14*(vn(x,y,9,9,17)-.5),.2+.2*vn(x,y,16,16,18)],
    (x,y)=>{const[a,,id]=peb(x,y),[a2,,i2]=peb2(x,y),p=id>.45?Math.sqrt(Math.max(0,1-(a/(.26+.2*id))**2)):0,q=i2>.35?Math.sqrt(Math.max(0,1-(a2/.4)**2))*.45:0;return[.22+.55*Math.max(p,q)+.3*(vn(x,y,30,30,19)-.5),.86-.34*Math.max(p,q)]},
    (x,y)=>[.4+.5*(vn(x,y,60,60,20)-.5)+.45*(vn(x,y,26,26,21)-.5)+.3*(vn(x,y,110,110,22)-.5),.85]];
  const H=new Float32Array(N*N),Q=new Float32Array(N*N),bump=[0,1.4,2.8,2.4,3.6,1,3,3.4];
  for(let l=1;l<L;l++){for(let y=0;y<N;y++)for(let x=0;x<N;x++){const[h,r]=S[l](x/N,y/N);H[y*N+x]=h;Q[y*N+x]=r}
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=((l*N+y)*N+x)*4,dx=(H[y*N+(x+N-1)%N]-H[y*N+(x+1)%N])*bump[l],dy=(H[((y+N-1)%N)*N+x]-H[((y+1)%N)*N+x])*bump[l],k=1/Math.hypot(dx,dy,1);px[i]=(dx*k*.5+.5)*255;px[i+1]=(dy*k*.5+.5)*255;px[i+2]=clamp(Q[y*N+x],0,1)*255;px[i+3]=clamp(H[y*N+x],0,1)*255}}
  for(let i=0;i<N*N;i++)px.set([128,128,200,128],i*4);
  const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texImage3D(gl.TEXTURE_2D_ARRAY,0,gl.RGBA8,N,N,L,0,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  const p=(k,v)=>gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);p(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);p(gl.TEXTURE_WRAP_S,gl.REPEAT);p(gl.TEXTURE_WRAP_T,gl.REPEAT);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D_ARRAY,an.TEXTURE_MAX_ANISOTROPY_EXT,4)}

/* ---------- procedural instancing: no stored blades at all, each one is worked out from its number ---------- */
const VS_TUFT=`#version 300 es
precision highp float;precision highp int;
uniform mat4 uVP,uShadowVP;uniform vec3 uCam;uniform vec2 uMid;uniform float uTime,uSpan,uSide;uniform sampler2D uTex,uMask;
out vec3 vCol,vN,vW;out vec4 vSh;
vec4 h4(vec2 p){vec4 q=fract(p.xyxy*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
void main(){
  int side=int(uSide),id=gl_InstanceID;float st=uSpan/uSide;vec2 cell=floor(uMid/st)+vec2(id%side,id/side)-uSide*.5;
  vec4 h=h4(cell+400.),k=h4(cell*1.7+911.);vec2 at=(cell+h.xy)*st;
  float d=distance(at,uMid),m=textureLod(uMask,at/136.+.5,0.).r,fade=smoothstep(uSpan*.5,uSpan*.34,d)*smoothstep(.25,.75,m);
  if(fade<.02||distance(at,uCam.xz)<.45){gl_Position=vec4(2.,2.,2.,1.);return;}
  int blade=gl_VertexID/9,v=gl_VertexID%9;float a=h.z*6.283+float(blade)*2.1+k.x,tall=(.1+.17*k.y*k.y)*(1.-.22*float(blade))*fade,wide=.0125+.009*k.z;
  /* three triangles: a foot, a waist and a tip */
  const vec2 Q[9]=vec2[9](vec2(-1.,0.),vec2(1.,0.),vec2(.72,.5),vec2(-1.,0.),vec2(.72,.5),vec2(-.72,.5),vec2(-.72,.5),vec2(.72,.5),vec2(0.,1.));
  vec2 q=Q[v],f=vec2(cos(a),sin(a));float lean=(.35+.5*h.w)*tall*q.y*q.y;
  vec3 p=vec3(at.x,0.,at.y)+vec3(f.x,0.,f.y)*(lean+.02)+vec3(-f.y,0.,f.x)*q.x*wide+vec3(0.,tall*q.y*(1.-.16*q.y),0.);
  float g=sin(uTime*1.8+at.x*.33+at.y*.27)*(1.+.8*sin(uTime*.35+at.x*.05));p.xz+=vec2(.05,.03)*g*q.y*q.y*tall*3.;
  vec2 away=p.xz-uCam.xz;p.xz+=normalize(away+1e-4)*smoothstep(1.1,.3,length(away))*tall*q.y*.8;
  vec3 base=textureLod(uTex,at/160.+.5,2.).rgb;vCol=mix(base*.8,base*vec3(1.16,1.17,.95)+vec3(.03,.045,0.),q.y)*(.88+.26*k.w);
  vN=normalize(vec3(f.x*.35,1.,f.y*.35));vW=p;vSh=uShadowVP*vec4(p+vec3(0.,.07,0.),1.);gl_Position=uVP*vec4(p,1.);
}`;
const FS_TUFT=()=>`#version 300 es
precision highp float;in vec3 vCol,vN,vW;in vec4 vSh;out vec4 o;uniform sampler2D uNoise;
${LIGHT}
void main(){vec3 n=normalize(vN);o=vec4(shade(season(vCol,n,vW),n,vW,vSh,0.),1.);}`;

/* ---------- the finishing passes ---------- */
const FS_DOWN=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uSrc;uniform vec2 uPx;uniform float uCut;
vec3 t(vec2 d){return min(texture(uSrc,vUV+d*uPx).rgb,vec3(8.));}
void main(){vec3 c=t(vec2(0.))*.25+(t(vec2(-1.))+t(vec2(1.,-1.))+t(vec2(-1.,1.))+t(vec2(1.)))*.1875;
  if(uCut>0.){float l=max(c.r,max(c.g,c.b)),k=clamp(l-uCut+.12,0.,.24);c*=max(l-uCut,k*k/.48)/max(l,1e-4);}o=vec4(c,1.);}`;
const FS_UP=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uSrc;uniform vec2 uPx;uniform float uK;
vec3 t(float x,float y){return texture(uSrc,vUV+vec2(x,y)*uPx).rgb;}
void main(){o=vec4((t(0.,0.)*4.+(t(-1.,0.)+t(1.,0.)+t(0.,1.)+t(0.,-1.))*2.+t(-1.,-1.)+t(1.,-1.)+t(-1.,1.)+t(1.,1.))/16.*uK,1.);}`;
/* walk along each line of sight and gather the light that reaches the air there */
const FS_AIR=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform highp sampler2D uDep;uniform highp sampler2DShadow uShadow;uniform sampler2D uNoise;
uniform mat4 uInv,uShadowVP;uniform vec3 uCam,uSunVis,uAir,uLamp[10];uniform float uNight,uTime;
void main(){vec4 q=uInv*vec4(vUV*2.-1.,texture(uDep,vUV).r*2.-1.,1.);vec3 ray=q.xyz/q.w-uCam;float far=length(ray),L=min(far,44.);vec3 d=ray/far,c=vec3(0.);
  if(uAir.r+uAir.g+uAir.b>.001){vec3 S=normalize(vec3(uSunVis.x,max(uSunVis.y,.42),uSunVis.z));float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;
    for(int i=0;i<16;i++){float u=(float(i)+j)/16.;vec3 p=uCam+d*L*u;vec3 k=(uShadowVP*vec4(p,1.)).xyz*.5+.5;float lit=textureLod(uShadow,vec3(k.xy,k.z-.001),0.);
      
      /* beams: gaps between leaves and clouds, carried down along the light */
      vec2 a=p.xz-S.xz*(p.y/S.y);float gap=textureLod(uNoise,a*.027+uTime*.0022,0.).r*.65+textureLod(uNoise,a*.083-uTime*.003,0.).r*.35;
      s+=(lit*1.5-.5)*exp(-max(p.y,0.)*.075)*(.1+2.3*smoothstep(.47,.66,gap));}
    float g=max(dot(d,uSunVis),0.);c+=uAir*max(s,0.)/16.*(1.-exp(-L*.05))*(.34+.8*g*g+.5*pow(g,10.));}
  if(uNight>.05)for(int i=0;i<7;i++){vec3 e=uCam-uLamp[i];float cc=dot(e,e);if(cc>1600.)continue;float b=dot(d,e),r=inversesqrt(max(cc-b*b,.02)),a=r*(atan((L+b)*r)-atan(b*r));c+=vec3(1.,.62,.27)*uNight*.034*min(a,5.)*smoothstep(1600.,500.,cc);}
  o=vec4(c,1.);}`;
const FS_GRADE=`#version 300 es
precision highp float;in vec2 vUV;out vec4 o;uniform sampler2D uSrc,uGlowT,uAirT;uniform highp sampler2D uDep;uniform vec2 uAirPx;uniform vec3 uLift,uGain;uniform float uSat,uCon,uBloom,uAirOn,uVig,uKeep;
void main(){vec3 c=texture(uSrc,vUV).rgb;
  if(uAirOn>.5){vec3 a=vec3(0.);for(int i=0;i<8;i++){float t=float(i)*2.39996;a+=texture(uAirT,vUV+vec2(cos(t),sin(t))*sqrt(float(i)+.5)*.8*uAirPx).rgb;}c+=a*.125*(1.-.8*clamp(c,0.,1.));}
  c+=texture(uGlowT,vUV).rgb*uBloom;
  /* bright light rolls off softly instead of being cut */
  vec3 x=max(c-.82,0.);c=min(c,.82)+x/(1.+x*1.1);
  float l=dot(c,vec3(.27,.6,.13));c=mix(vec3(l),c,uSat);c=mix(c,c*c*(3.-2.*c),uCon);
  c=c*mix(vec3(1.),uGain,smoothstep(.15,.85,l))+uLift*(1.-smoothstep(0.,.5,l));
  vec2 q=vUV-.5;c*=1.-uVig*smoothstep(.35,.85,length(q));
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;o=vec4(clamp(c,0.,1.),1.);if(uKeep>.5)gl_FragDepth=texture(uDep,vUV).r;else gl_FragDepth=0.;}`;

function makeGfx(gl){
  const down=program(gl,VS_POST,FS_DOWN),up=program(gl,VS_POST,FS_UP),air=program(gl,VS_POST,FS_AIR),grade=program(gl,VS_POST,FS_GRADE),LV=5,U=14;
  const float_=gl.getExtension('EXT_color_buffer_float'),half=float_||gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');
  const KIND=[...(float_?[[gl.R11F_G11F_B10F,gl.RGB,gl.HALF_FLOAT]]:[]),...(half?[[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]]:[]),[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE]];let kind=0,T=null,info=null,mir=null;
  const bind=(u,t)=>{gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t)};
  const texture=(w,h,k,f)=>{const t=gl.createTexture();bind(U,t);gl.texImage2D(gl.TEXTURE_2D,0,k[0],w,h,0,k[1],k[2],null);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,f],[gl.TEXTURE_MAG_FILTER,f],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
  const target=(w,h,k)=>{const t=texture(w,h,k,gl.LINEAR),f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
  function drop(o){if(!o)return;for(const t of o.tex)gl.deleteTexture(t);for(const f of o.fb)gl.deleteFramebuffer(f);for(const r of o.rb)gl.deleteRenderbuffer(r)}
  function size(w,h){if(T&&T.w===w&&T.h===h)return;drop(T);T=null;const n=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
    for(;;){const K=KIND[kind],a=gl.createFramebuffer(),b=gl.createFramebuffer(),rc=gl.createRenderbuffer(),rd=gl.createRenderbuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER,a);gl.bindRenderbuffer(gl.RENDERBUFFER,rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,K[0],w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rc);gl.bindRenderbuffer(gl.RENDERBUFFER,rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,n,gl.DEPTH24_STENCIL8,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.RENDERBUFFER,rd);const ok1=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      const col=texture(w,h,K,gl.LINEAR),dep=texture(w,h,[gl.DEPTH24_STENCIL8,gl.DEPTH_STENCIL,gl.UNSIGNED_INT_24_8],gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,b);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,col,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.TEXTURE_2D,dep,0);const ok2=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      const lv=[];let x=w,y=h;for(let i=0;i<LV;i++){x=Math.max(2,Math.ceil(x/(i?2:4)));y=Math.max(2,Math.ceil(y/(i?2:4)));lv.push(target(x,y,K))}const fog=target(Math.ceil(w/4),Math.ceil(h/4),K);
      T={w,h,a,b,col,dep,lv,fog,tex:[col,dep,fog.t,...lv.map(l=>l.t)],fb:[a,b,fog.f,...lv.map(l=>l.f)],rb:[rc,rd]};if(ok1&&ok2||kind===KIND.length-1)return;drop(T);T=null;kind++}}
  const full=(p,f,w,h)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,w,h);gl.useProgram(p.p);return p.u},tri=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  const api={tier:3,lock:false,set info(v){info=v},get hdr(){return KIND[kind][2]!==gl.UNSIGNED_BYTE},
    /* a small second look at the world, upside down, for the water */
    mirror(w,h){w=Math.max(2,w|0);h=Math.max(2,h|0);if(!mir||mir.w!==w||mir.h!==h){drop(mir);const m=target(w,h,[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE]),r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);mir={...m,tex:[m.t],fb:[m.f],rb:[r]}}
      bind(13,null);gl.bindFramebuffer(gl.FRAMEBUFFER,mir.f);gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);return()=>bind(13,mir.t)},
    render(fn,w,h){const out=gl.getParameter(gl.FRAMEBUFFER_BINDING);size(w,h);bind(U,null);bind(9,null);gl.bindFramebuffer(gl.FRAMEBUFFER,T.a);const r=fn(),I=info,E=I.E;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.a);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.b);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_STENCIL_ATTACHMENT]);
      gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.bindVertexArray(null);
      /* emissive bloom: only what shines brighter than white, spread over five sizes */
      let src=T.col,sw=w,sh=h;for(let i=0;i<LV;i++){const l=T.lv[i],u=full(down,l.f,l.w,l.h);bind(U,src);gl.uniform1i(u.uSrc,U);gl.uniform2f(u.uPx,(i?1:1.5)/sw,(i?1:1.5)/sh);gl.uniform1f(u.uCut,i?0:api.hdr?lerp(1.12,.97,E.night):lerp(.98,.86,E.night));tri();src=l.t;sw=l.w;sh=l.h}
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=LV-1;i>0;i--){const l=T.lv[i],d=T.lv[i-1],u=full(up,d.f,d.w,d.h);bind(U,l.t);gl.uniform1i(u.uSrc,U);gl.uniform2f(u.uPx,1/l.w,1/l.h);gl.uniform1f(u.uK,.85);tri()}gl.disable(gl.BLEND);
      const low=smooth(.34,.06,E.elev)*(1-E.night),fog=api.tier>2;
      if(fog){const u=full(air,T.fog.f,T.fog.w,T.fog.h);bind(U,T.dep);gl.uniform1i(u.uDep,U);gl.uniform1i(u.uShadow,0);gl.uniform1i(u.uNoise,2);gl.uniformMatrix4fv(u.uInv,false,M.inv(I.VP));gl.uniformMatrix4fv(u.uShadowVP,false,I.shadowVP);gl.uniform3fv(u.uCam,I.e);gl.uniform3fv(u.uSunVis,E.night>.5?I.moon:I.sun);gl.uniform3fv(u.uLamp,I.lamps);gl.uniform1f(u.uNight,E.night);gl.uniform1f(u.uTime,I.time);
        const k=I.indoors?0:(1-E.over*.8);gl.uniform3fv(u.uAir,mixc(mul(mixc([1,.93,.76],[1,.6,.42],low),k*lerp(.17,.36,smooth(.5,.1,E.elev))),mul([.42,.56,1],k*.13),E.night));tri()}
      const u=full(grade,out,w,h);bind(U,T.col);bind(9,T.lv[0].t);gl.uniform1i(u.uSrc,U);gl.uniform1i(u.uGlowT,9);gl.uniform1i(u.uAirT,15);gl.uniform1i(u.uDep,13);bind(13,T.dep);bind(15,T.fog.t);
      /* colour grading: each hour has its own shadows and lights */
      const wet=E.over*(1-E.night),mixAll=(d,g,n,o)=>d.map((v,i)=>lerp(lerp(lerp(v,g[i],low),n[i],E.night),o[i],wet*.8));
      gl.uniform3fv(u.uGain,mixAll([1.025,1.005,.97],[1.05,1,.95],[.97,1,1.07],[.98,1,1.02]));gl.uniform3fv(u.uLift,mixAll([-.004,.004,.02],[.022,.0,.026],[.0,.006,.03],[.0,.006,.014]));gl.uniform1f(u.uSat,lerp(lerp(lerp(1.09,1.12,low),1.1,E.night),.96,wet));gl.uniform1f(u.uCon,lerp(.16,.1,wet));gl.uniform1f(u.uVig,.1);gl.uniform1f(u.uBloom,lerp(.34,.62,E.night));gl.uniform1f(u.uAirOn,fog?1:0);gl.uniform2f(u.uAirPx,1/T.fog.w,1/T.fog.h);
      gl.uniform1f(u.uKeep,out?1:0);if(out){gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.ALWAYS);gl.depthMask(true)}
      tri();gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);bind(U,null);bind(9,null);bind(13,null);bind(15,api.mask);return r}};
  return api}
