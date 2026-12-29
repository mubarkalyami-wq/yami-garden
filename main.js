'use strict';
(()=>{
const $=i=>document.getElementById(i), cv=$('c');
const gl=cv.getContext('webgl2',{antialias:false,stencil:false,depth:false,powerPreference:'high-performance'});
const fail=m=>{$('enter').textContent='3D is not available';$('note').textContent=m};
if(!gl){fail('This device or browser cannot draw 3D (WebGL 2). Try updating it or opening the garden on another one.');return}

/* ---------- saved things ---------- */
let found=new Set();try{found=new Set(JSON.parse(SAVE.get('flower-stroll-found')||'[]'))}catch(e){}
const P={x:0,z:62,y:1.65,yaw:0,pitch:.02};
let place=null,sitting=null,cine=null,speed=0,lastInput=performance.now(),lastP=[0,62];
let T=.04,target=null,entered=false,flying=false,tour=false,tourS=0,time=0;

let W,H,quality=1,fovy=1,asp=1,zoomK=1;
function resize(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,1.7)*quality;cv.width=Math.round(W*d);cv.height=Math.round(H*d);asp=W/H;
  fovy=clamp(2*Math.atan(Math.tan(31*Math.PI/180)/asp),55*Math.PI/180,78*Math.PI/180)}
addEventListener('resize',resize);resize();

function build(){
/* ---------- programs and textures ---------- */
const prog={world:program(gl,VS_WORLD,FS_WORLD),depth:program(gl,VS_WORLD,FS_DEPTH),ground:program(gl,VS_GROUND,FS_GROUND),sky:program(gl,VS_SKY,FS_SKY),water:program(gl,VS_WATER,FS_WATER),part:program(gl,VS_PART,FS_PART)};
const tex=(unit,setup)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);setup();return t};
const par=(k,v)=>gl.texParameteri(gl.TEXTURE_2D,k,v);
const SM=2048;
const shadowTex=tex(0,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SM,SM,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  par(gl.TEXTURE_MIN_FILTER,gl.LINEAR);par(gl.TEXTURE_MAG_FILTER,gl.LINEAR);par(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);par(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);par(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)});
const SN=2048,NEAR=21,shadowN=tex(8,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SN,SN,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  par(gl.TEXTURE_MIN_FILTER,gl.LINEAR);par(gl.TEXTURE_MAG_FILTER,gl.LINEAR);par(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);par(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);par(gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE)});
/* tileable noise */
{const N=256,d=new Float32Array(N*N),R=rng(12);let amp=1;for(const g of[8,16,32,64]){const L=Array.from({length:g*g},R);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const fx=x/N*g,fy=y/N*g,i=fx|0,j=fy|0,u=smooth(0,1,fx-i),v=smooth(0,1,fy-j),at=(a,b)=>L[(b%g)*g+(a%g)];
    d[y*N+x]+=amp*lerp(lerp(at(i,j),at(i+1,j),u),lerp(at(i,j+1),at(i+1,j+1),u),v)}amp*=.55}
  let a=1e9,b=-1e9;for(const v of d){a=Math.min(a,v);b=Math.max(b,v)}const px=new Uint8Array(N*N);for(let i=0;i<d.length;i++)px[i]=(d[i]-a)/(b-a)*255;
  tex(2,()=>{gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,N,N,0,gl.RED,gl.UNSIGNED_BYTE,px);gl.generateMipmap(gl.TEXTURE_2D);par(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)})}

tex(5,()=>{gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,paintClouds());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);par(gl.TEXTURE_MIN_FILTER,gl.LINEAR);par(gl.TEXTURE_WRAP_S,gl.REPEAT);par(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)});

const store=makeStore();
const FILM=tex(6,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,640,360,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(640*360*4).fill(238));par(gl.TEXTURE_MIN_FILTER,gl.LINEAR);par(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);par(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)});
const monthSheet=paintMonths();tex(7,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,monthSheet);par(gl.TEXTURE_MIN_FILTER,gl.LINEAR);par(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);par(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)});
prog.card=program(gl,VS_CARD,FS_CARD);prog.tuft=program(gl,VS_TUFT,FS_TUFT());pbrTextures(gl,12);const gfx=makeGfx(gl);

/* ---------- the statics first, so their colliders keep flowers out ---------- */
const statics=buildStatics();cornersStatics(statics);
const flowers=planFlowers().filter(f=>Math.hypot(f.x-40.2,f.z+37.7)>2.9);/* a sunny patch before the cat's bench */
const groundCanvas=paintGround(flowers.filter(f=>f.id!==17).filter((f,i)=>i%2===0).map(f=>[f.x,f.z,['rgba(235,240,200,','rgba(230,200,60,','rgba(110,150,200,','rgba(150,110,60,','rgba(160,100,60,','rgba(60,90,45,','rgba(70,100,55,','','rgba(90,110,170,','rgba(140,110,40,','rgba(200,130,50,','rgba(180,130,120,','rgba(120,100,150,','rgba(70,100,80,','','rgba(130,90,130,','rgba(90,90,140,','','rgba(170,130,90,','rgba(80,100,120,'][f.id]]));
tex(1,()=>{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,groundCanvas);gl.generateMipmap(gl.TEXTURE_2D);par(gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);par(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);par(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,4)});

/* ---------- terrain ---------- */
const terrain=(()=>{const N=190,pos=[],nor=[],idx=[],warp=u=>150*(.34*u+.66*u*u*u);
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=warp(i/N*2-1),z=warp(j/N*2-1),y=heightAt(x,z),e=.6;pos.push(x,y,z);nor.push(...norm([heightAt(x-e,z)-heightAt(x+e,z),2*e,heightAt(x,z-e)-heightAt(x,z+e)]))}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;idx.push(a,c,b,b,c,d)}
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);[pos,nor].forEach((a,i)=>{buffer(gl,new Float32Array(a));gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,0,0)});
  buffer(gl,new Uint32Array(idx),gl.STATIC_DRAW,gl.ELEMENT_ARRAY_BUFFER);gl.bindVertexArray(null);return{vao,n:idx.length}})();

/* ---------- water ---------- */
const water=(()=>{const d=[];const disc=(cx,cy,cz,r,rings,seg)=>{for(let i=0;i<rings;i++)for(let s=0;s<seg;s++){const p=(k,q)=>{const a=q/seg*TAU,rr=r*k/rings;d.push(cx+Math.cos(a)*rr,cy,cz+Math.sin(a)*rr,k/rings)};
      p(i,s);p(i+1,s);p(i+1,s+1);p(i,s);p(i+1,s+1);p(i,s+1)}};
  disc(0,-.13,0,13.3,8,72);disc(-30,.43,32,2.16,2,24);disc(-30,1.82,32,.99,1,18);
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);buffer(gl,new Float32Array(d));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,16,12);gl.bindVertexArray(null);return{vao,n:d.length/4}})();

/* ---------- instanced things, grouped into cells ---------- */
const one=buffer(gl,new Float32Array([0,0,0,0,1,1,1,1]));
const staticMesh=instanced(gl,mesh(gl,materials(statics)),one,1);
/* where the grass carpet may grow: 1 on open lawn, 0 on paths, floors and water */
gfx.mask=tex(15,()=>{const N=272,px=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N*136-68,z=(j+.5)/N*136-68,r=Math.hypot(x,z);if(r>64||r<14.2||pathDist(x,z)<.32||NOGRASS.some(q=>Math.hypot(x-q[0],z-q[1])<q[2]+.3)||x>6.4&&x<10.3&&z>44.4&&z<48.3)continue;px[j*N+i]=255}
  /* nothing grows up through floors */
  for(let i=0;i<statics.p.length;i+=9){const p=statics.p,y=Math.min(p[i+1],p[i+4],p[i+7]);if(y>.32||Math.max(p[i+1],p[i+4],p[i+7])<-.05)continue;const cx=(p[i]+p[i+3]+p[i+6])/3,cz=(p[i+2]+p[i+5]+p[i+8])/3;for(const[x,z]of[[cx,cz],...[0,3,6].flatMap(k=>[[p[i+k],p[i+k+2]],[(p[i+k]+cx)/2,(p[i+k+2]+cz)/2]])]){const a=Math.floor((x+68)*2),b=Math.floor((z+68)*2);if(a>=0&&b>=0&&a<N&&b<N)px[b*N+a]=0}}
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,N,N,0,gl.RED,gl.UNSIGNED_BYTE,px);par(gl.TEXTURE_MIN_FILTER,gl.LINEAR);par(gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);par(gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)});
const blades=(()=>{const a=-2.356,b=buffer(gl,new Float32Array([44+Math.sin(a)*2.15,5.7,37+Math.cos(a)*2.15,a,1,1,1,1]));return instanced(gl,mesh(gl,windmillBlades()),b,1)})();
const CS=16,cells=new Map();
const cellAt=(x,z)=>{const i=Math.floor((x+136)/CS),j=Math.floor((z+136)/CS),k=i*100+j;let c=cells.get(k);
  if(!c){c={x:(i+.5)*CS-136,z:(j+.5)*CS-136,lists:new Map()};cells.set(k,c)}return c};
const models=new Map();
/* small things also live in quarter cells, so fine detail is only spent right around you */
const put=(key,x,y,z,rot,tint,s)=>{const c=cellAt(x,z),k=models.get(key).kind,to=L=>{let l=L.get(key);if(!l)L.set(key,l=[]);l.push(x,y,z,rot,tint[0],tint[1],tint[2],s)};
  if(k==='tree'||k==='far'||k==='flower')to(c.lists);
  if(k!=='tree'&&k!=='far'){const i=(x>c.x?1:0)+(z>c.z?2:0);c.subs??=[];to((c.subs[i]??={x:c.x+(i&1?4:-4),z:c.z+(i&2?4:-4),lists:new Map()}).lists)}};
const model=(key,hi,lo,kind,far)=>models.set(key,{hi:mesh(gl,hi),lo:lo?mesh(gl,lo):null,far:far?mesh(gl,far):null,kind});
for(let id=0;id<20;id++){if(id===7||id===14)continue;for(let v=0;v<2;v++){const f=makeFlower(id,v+1);model('f'+id+'_'+v,f.hi,f.lo,'flower',f.far)}}
{const R=rng(5);for(const f of flowers)put('f'+f.id+'_'+(R()<.5?0:1),f.x,f.y,f.z,f.rot,f.tint,f.s)}
/* grass and pebbles */
for(let v=0;v<3;v++){model('g'+v,makeGrass(v+3),null,'grass');model('p'+v,makePebble(v+9),null,'pebble')}
{const R=rng(17);for(let x=-64;x<64;x+=.66)for(let z=-64;z<64;z+=.66){const px=x+(R()-.5)*.6,pz=z+(R()-.5)*.6,r=Math.hypot(px,pz);
    if(r>64.8||r<13.9||NOGRASS.some(q=>Math.hypot(px-q[0],pz-q[1])<q[2])||(px>6.8&&px<9.95&&pz>44.8&&pz<47.95))continue;const d=pathDist(px,pz);if(d<.08){continue}put('g'+(R()*3|0),px,0,pz,R()*TAU,[1,1,1],(.75+R()*.6)*(d<.6?.75:1))}
  for(const{w,p}of PATHS)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/len,(b[0]-a[0])/len];
    for(let t=0;t<len;t+=.55){const s=R()<.5?-1:1,off=s*(w/2+(R()-.6)*.25),x=lerp(a[0],b[0],t/len)+n[0]*off,z=lerp(a[1],b[1],t/len)+n[1]*off;
      if(Math.hypot(x,z)>14&&pathDist(x,z)>-.3)put('p'+(R()*3|0),x,0,z,R()*TAU,[1,1,1],.8+R()*.6)}}}
/* trees */
for(let v=0;v<2;v++){model('cherry'+v,makeCherry(v+4),makeCherry(v+4,true),'tree');model('round'+v,makeRound(v+2),makeRound(v+2,true),'tree');model('bush'+v,makeBush(v+6),null,'tree')}
model('pine0',makePine(1),null,'tree');model('willow0',makeWillow(3),makeWillow(3,true),'tree');
{const far=(cols,pine)=>{const g=new Geo();g.cyl(0,0,0,.22,.14,1.4,5,BARK2,false);if(pine){for(let i=0;i<3;i++)g.cyl(0,.8+i*.85,0,1.3-i*.3,.02,1.3,7,mixc(cols[1],cols[0],i/3),false)}
    else{g.blob([0,2.5,0],1.45,1.25,1.45,cols[0],cols[1],1,.2,3);g.blob([.7,2,.3],.8,.7,.8,cols[0],cols[1],0,.15,5)}return g};
  model('Fround',far([hex('#86bc58'),hex('#3c7744')]),null,'far');model('Fpine',far([hex('#5f9a68'),hex('#2b5a48')],true),null,'far');model('Fcherry',far([hex('#ffd0de'),hex('#e08cab')]),null,'far')}
{const R=rng(21);for(const t of TREES){const key=t.far?'F'+t.kind:t.kind==='pine'?'pine0':t.kind==='willow'?'willow0':t.kind+(R()*2|0);put(key,t.x,t.y,t.z,t.rot,[1,1,1],t.s)}}
/* hanging wisteria */
const picks=flowers.map(f=>({id:f.id,x:f.x,y:f.y,z:f.z,s:f.s}));
{const make=(seed,lo)=>{const R=rng(seed),g=new Geo();g.sway=p=>clamp(-p[1],0,1.2)*.9;const cols=['#a98ce6','#c3a9f4','#8b6cd0','#ded0ff','#9a7ada'].map(hex);
    const n=lo?12:74;for(let k=0;k<n;k++){const t=k/n,r=.17*(1-t*.82),a=k*2.4,p=[Math.cos(a)*r*R(),-t*.95-.06,Math.sin(a)*r*R()],s=(lo?.11:.052)*(1-t*.55),c=cols[(R()*3+(t>.7?0:t<.25?2:1))|0];
      if(lo)g.tri(add(p,[-s,0,0]),add(p,[s,0,0]),add(p,[0,-s*2,0]),c);else radial(g,p,norm([Math.cos(a),.2,Math.sin(a)]),4,s,s*.66,s*.4,c,mixc(c,WHITE,.35),false,a)}
    if(!lo)for(let k=0;k<6;k++)leaf(g,[0,0,0],k*TAU/6,-R()*.4,.24,.07,pick([G1,G2],R),-.4);return g};
  for(let v=0;v<2;v++)model('w'+v,make(v+2),make(v+2,true),'flower');
  const R=rng(61);for(let d=202;d<=250;d+=1.15)for(let k=0;k<6;k++){const a=(d+R()*1.1)*Math.PI/180,r=32.2+(k+R())*.6,x=Math.cos(a)*r,z=Math.sin(a)*r,y=3.22+R()*.14,s=.75+R()*.75;
    if(k===0||k===5){}else if(s>1.25)continue;put('w'+(R()*2|0),x,y,z,R()*TAU,[1,1,1],s);if(k===2||k===4)picks.push({id:14,x,y:y-2.6-.4,z,s:1})}}
for(const t of TREES)if(t.kind==='cherry'&&!t.far)picks.push({id:7,x:t.x,y:t.y,z:t.z,s:t.s});
/* upload the cells */
for(const c of cells.values()){c.items=[];c.subs=(c.subs||[]).filter(Boolean);
  for(const[key,data]of c.lists){const m=models.get(key),ib=buffer(gl,new Float32Array(data)),n=data.length/8;
    if(m.kind==='flower')c.items.push({kind:'dab',hi:instanced(gl,m.far||m.lo,ib,n)});else c.items.push({kind:m.kind,hi:instanced(gl,m.hi,ib,n),lo:m.lo?instanced(gl,m.lo,ib,n):null})}delete c.lists;
  for(const s of c.subs){s.items=[];for(const[key,data]of s.lists){const m=models.get(key),ib=buffer(gl,new Float32Array(data)),n=data.length/8;s.items.push({kind:m.kind,hi:instanced(gl,m.hi,ib,n),lo:m.lo?instanced(gl,m.lo,ib,n):null})}delete s.lists}}

/* ---------- creatures ---------- */
const herd=(g,n)=>{const data=new Float32Array(n*8),b=buffer(gl,data,gl.DYNAMIC_DRAW);return{data,b,n,o:instanced(gl,mesh(gl,g),b,n),
  set(i,x,y,z,rot,c,s){data.set([x,y,z,rot,c[0],c[1],c[2],s],i*8)},push(){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferSubData(gl.ARRAY_BUFFER,0,data)}}};
const R=rng(404),W3=[1,1,1];
const flies=herd(makeButterfly(),30),birds=herd(makeButterfly(),7),dragons=herd(makeDragonfly(),6),mum=herd(makeDuck('#fdfaf0','#fdfaf0'),1),ducklings=herd(makeDuck('#ffd95c','#ffe27a'),4),koi=herd(makeKoi(),12),
  bunW=herd(makeRabbit('#f6efe6'),4),bunB=herd(makeRabbit('#c79a72'),4);
const flyS=Array.from({length:30},(_,i)=>({x:(R()-.5)*40,z:40+(R()-.5)*30,p:R()*20,c:hex(['#ffd23f','#ffffff','#7ec4ff','#ff8fb5','#ffa04a','#c79bff'][i%6])}));
const ducks=Array.from({length:5},(_,i)=>({x:8.6-i*.1,z:-i*.6,rot:0}));let duckGoal=null;
const koiC=['#ffffff','#ff8a3c','#ffd05a','#ff6a4a','#ffffff','#ffb27a'].map(hex);
const buns=Array.from({length:8},(_,i)=>{const s=[[-8,50],[12,52],[-14,-22],[22,12],[-22,16],[18,-14],[-52,26],[50,-18]][i];return{x:s[0],z:s[1],hx:s[0],hz:s[1],tx:s[0],tz:s[1],rot:R()*TAU,wait:R()*3,ph:0}});

/* ---------- particles ---------- */
const PN=2600,pdata=new Float32Array(PN*9),pbuf=buffer(gl,pdata,gl.DYNAMIC_DRAW),pvao=gl.createVertexArray();
gl.bindVertexArray(pvao);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);[[0,3,0],[1,4,12],[2,2,28]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,o)});gl.bindVertexArray(null);
const petals=Array.from({length:240},(_,i)=>({x:i<170?(R()-.5)*46:(R()-.5)*24,z:i<170?-49+(R()-.5)*32:(R()-.5)*24,y:R()*6,p:R()*TAU,near:i>=170,c:hex(pick(['#ffc3d8','#ffdbe6','#ff9fc0','#ffffff'],R))}));
const fire=Array.from({length:170},(_,i)=>{const a=R()*TAU,r=i<60?12+R()*9:Math.sqrt(R())*60;return{x:Math.cos(a)*r,z:Math.sin(a)*r,y:.4+R()*2.2,p:R()*TAU}});
let sparks=[];

/* ---------- shadows, drawn once ---------- */
const sunDir=norm([-.42,.74,.52]);
const shadowVP=M.mul(M.ortho(-78,78,-78,78,10,230),M.look(mul(sunDir,110),mul(sunDir,-1)));
{const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowTex,0);gl.drawBuffers([gl.NONE]);
  gl.viewport(0,0,SM,SM);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);const d=prog.depth;gl.useProgram(d.p);gl.uniformMatrix4fv(d.u.uVP,false,shadowVP);
  const draw=o=>{gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,o.count,o.n)};
  draw(staticMesh);for(const c of cells.values())for(const it of c.items){draw(it.lo||it.hi)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb)}
/* a second, much finer shadow picture around the visitor; redrawn after a few steps */
const nearSh={x:1e9,z:1e9,vp:new Float32Array(16),fb:gl.createFramebuffer()};
gl.bindFramebuffer(gl.FRAMEBUFFER,nearSh.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowN,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
function nearShadow(){const fx=P.x+Math.sin(P.yaw)*7,fz=P.z-Math.cos(P.yaw)*7;if(Math.hypot(fx-nearSh.x,fz-nearSh.z)<7)return;nearSh.x=fx;nearSh.z=fz;
  nearSh.vp=M.mul(M.ortho(-NEAR,NEAR,-NEAR,NEAR,1,100),M.look([fx+sunDir[0]*50,sunDir[1]*50,fz+sunDir[2]*50],mul(sunDir,-1)));
  const was=gl.getParameter(gl.FRAMEBUFFER_BINDING);gl.bindFramebuffer(gl.FRAMEBUFFER,nearSh.fb);gl.viewport(0,0,SN,SN);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(prog.depth.p);gl.uniformMatrix4fv(prog.depth.u.uVP,false,nearSh.vp);
  const one=o=>{gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,o.count,o.n)};one(staticMesh);
  for(const c of cells.values()){const d=Math.hypot(c.x-fx,c.z-fz);if(d>46)continue;for(const it of c.items)if(it.kind!=='dab')one(it.lo||it.hi);if(d<34)for(const s of c.subs)for(const it of s.items)if(it.kind==='flower')one(it.lo)}
  gl.bindFramebuffer(gl.FRAMEBUFFER,was)}

/* ---------- time of day ---------- */
const KEYS=[ // t, top, horizon, sun, skyAmb, groundAmb, cloudLit, cloudShade, hill1, hill2, night, sunHeight
 [0,'#4a9ae6','#d2eefc','#88795a','#8593ac','#68685a','#ffffff','#b9d3ef','#a7cbd8','#86b79b',0,.34],
 [.25,'#2a7bdc','#bfe6fb','#827a66','#8c9db4','#69695c','#ffffff','#aecdf0','#9cc4da','#76ae90',0,.62],
 [.5,'#4a7fd0','#ffdf9e','#ac8350','#8e90a6','#706650','#fff1d6','#d0a8b4','#b9b0b4','#8c9c74',0,.22],
 [.63,'#4a55a8','#ffb184','#a07a56','#82849c','#646052','#ffd2b6','#a0689a','#9a6a98','#665a7e',0,.07],
 [.695,'#262e78','#e08a98','#5e4f5e','#5f6590','#443f52','#d9a0b4','#5e4a86','#5c4c80','#3c3a62',.5,.03],
 [.76,'#080f36','#3d5390','#2a386c','#47558c','#282e50','#8c9ccc','#303c6c','#2a3a68','#1c2a4c',1,.02],
 [.92,'#080f36','#3d5390','#2a386c','#47558c','#282e50','#8c9ccc','#303c6c','#2a3a68','#1c2a4c',1,.02],
 [.962,'#6a86c8','#ffc6a4','#9a7050','#7a82a4','#625c5a','#ffe2d2','#b49cc4','#b6aac4','#80907e',.16,.05]
].map(k=>k.map(v=>typeof v==='string'?hex(v):v));
KEYS.push([1,...KEYS[0].slice(1)]);
const moonVis=E=>norm([.32,E.moon[1]>1.9?.37:.4,-.86]);
const envAt=T=>{let i=1;while(i<KEYS.length-1&&KEYS[i][0]<T)i++;const a=KEYS[i-1],b=KEYS[i],t=clamp((T-a[0])/(b[0]-a[0]),0,1),c=j=>mixc(a[j],b[j],t),n=lerp(a[10],b[10],t);
  return{top:c(1),hor:c(2),sun:c(3),sky:c(4),gnd:c(5),lit:c(6),shade:c(7),h1:c(8),h2:c(9),night:n,elev:lerp(a[11],b[11],t),fog:mixc(c(2),c(8),.25),fogD:lerp(.0072,.0085,n)}};
const env=()=>{if(place){const E=envAt(place.T());Object.assign(E,{over:0,rain:0,season:[0,0],moon:[-1.15,1.3],hills:place.hills});place.env(E);return E}return garden.env(envAt(T))};

/* ---------- input ---------- */
const keys={},joy={id:null,x:0,y:0,ox:0,oy:0},look={id:null};let upDown=0;
const show=(e,on)=>$(e).hidden=!on;
function setTour(on){tour=on;$('tour').classList.toggle('on',on);
  if(on){setFly(false);let best=1e9;TOUR.forEach((p,i)=>{const d=Math.hypot(p[0]-P.x,p[1]-P.z);if(d<best){best=d;tourS=i}})}}
function setFly(on){if(place&&on)return;if(on)sitting=null;flying=on;$('fly').classList.toggle('on',on);show('alt',on);if(on&&tour)setTour(false)}
let toastT;function toast(m,ms=3200){const e=$('toast');e.textContent=m;e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>e.hidden=true,ms)}
for(const t of['pointerdown','pointermove','keydown','wheel'])addEventListener(t,e=>{if(t!=='pointermove'||e.buttons)lastInput=performance.now()},{passive:true});
cv.addEventListener('pointerdown',e=>{if(!entered||cine)return;if(friends.chatting){if(document.activeElement===$('msg'))$('msg').blur();else friends.close();return}try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(e.pointerType!=='mouse'&&joy.id===null&&e.clientX<W*.48&&e.clientY>H*.42){Object.assign(joy,{id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0,at:performance.now(),far:0});stickAt(e.clientX,e.clientY,0,0);return}
  if(look.id===null)Object.assign(look,{id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,at:performance.now(),far:0})});
cv.addEventListener('pointermove',e=>{
  if(e.pointerId===joy.id){let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const l=Math.hypot(dx,dy);joy.far=Math.max(joy.far,l);if(l>55){dx*=55/l;dy*=55/l}joy.x=dx/55;joy.y=dy/55;stickAt(joy.ox,joy.oy,dx,dy)}
  else if(e.pointerId===look.id){const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;look.far=Math.max(look.far,Math.hypot(e.clientX-look.sx,e.clientY-look.sy));
    if(look.far>8){P.yaw+=dx*.0052*zoomK;P.pitch=clamp(P.pitch-dy*.0042*zoomK,-1.35,1.2)}}});
const release=e=>{const ok=e.type==='pointerup',now=performance.now();
  if(e.pointerId===joy.id){if(ok&&joy.far<9&&now-joy.at<350)tap(e.clientX,e.clientY);joy.id=null;joy.x=joy.y=0;rest()}
  if(e.pointerId===look.id){if(ok&&look.far<9&&now-look.at<350)tap(e.clientX,e.clientY);look.id=null}};
cv.addEventListener('pointerup',release);cv.addEventListener('pointercancel',release);
function stickAt(x,y,dx,dy){const s=$('stick');s.classList.add('live');s.style.left=x+'px';s.style.top=y+'px';s.style.bottom='auto';$('knob').style.transform=`translate(${dx}px,${dy}px)`}
function rest(){const s=$('stick');s.classList.remove('live');s.style.left=s.style.top=s.style.bottom='';$('knob').style.transform=''}
addEventListener('keydown',e=>{if(!entered)return;if(e.code==='Escape')friends.close();if(e.target.tagName==='INPUT'||friends.chatting)return;keys[e.code]=true;if(e.code==='KeyF'&&!place)setFly(!flying);if(!$('book').hidden||!$('paper').hidden){if(e.code==='Escape')$('paper').hidden=true;return}if(/^Arrow|^Space/.test(e.code))e.preventDefault()});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;upDown=0});
addEventListener('wheel',e=>{if(entered&&!friends.chatting&&$('journal').hidden&&$('map').hidden&&$('fsheet').hidden)move(clamp(-e.deltaY*.012,-2,2),0)},{passive:true});
for(const[id,v]of[['up',1],['down',-1]]){const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();upDown=v;try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>upDown=0);
  b.addEventListener('keydown',e=>{if(e.key==='Enter')upDown=v});b.addEventListener('keyup',()=>upDown=0)}

/* ---------- walking and flying ---------- */
function move(fwd,side){
  const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw),cp=flying?Math.cos(P.pitch):1,px=P.x,pz=P.z;
  let x=px+sy*cp*fwd+cy*side,z=pz-cy*cp*fwd+sy*side;
  if(place){for(const[ox,oz,rad]of place.cols){const dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz),m=rad+.28;if(d<m&&d>1e-4){x=ox+dx/d*m;z=oz+dz/d*m}}[P.x,P.z]=place.limit(x,z);return}
  if(flying){P.y=clamp(P.y+Math.sin(P.pitch)*fwd,0,48);const r=Math.hypot(x,z);if(r>105){x*=105/r;z*=105/r}}
  else{
    for(const[ox,oz,rad]of colliders){const dx=x-ox,dz=z-oz,d=Math.hypot(dx,dz),m=rad+.28;if(d<m&&d>1e-4){x=ox+dx/d*m;z=oz+dz/d*m}}
    const r=Math.hypot(x,z);
    if(r<13.95&&Math.abs(x)>1.42){if(Math.abs(px)<=1.46&&Math.hypot(px,pz)<14.2)x=clamp(x,-1.42,1.42);else{x*=13.95/r;z*=13.95/r}}
    if(r>BOUND){x*=BOUND/r;z*=BOUND/r}
  }
  P.x=x;P.z=z;
}
const floorAt=()=>place?place.floor(P.x,P.z):onBridge(P.x,P.z)?bridgeY(P.z):Math.max(0,heightAt(P.x,P.z));
/* guided tour: a smooth closed path through every garden */
const TOUR=(()=>{const pts=[[0,58],[-6,45],[-18,31],[-22,22],[-30,12],[-37,6.5],[-34,-8],[-29,-17.5],[-22,-26],[-12,-32],[-5,-40],[5,-41],[14,-31],[23,-26],[31,-30],[30,-19],[34,-4],[34,8],[31,22],[29,35],[18,33],[5,33],[0,24],[0,14],[0,0],[0,-14],[10,-13],[16.4,0],[11,12],[3,22],[1,40]];
  const out=[];for(let i=0;i<pts.length;i++){const p=k=>pts[(i+k+pts.length)%pts.length],[a,b,c,d]=[p(-1),p(0),p(1),p(2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*2);
    for(let s=0;s<n;s++){const t=s/n,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);out.push([f(0),f(1)])}}return out})();

/* ---------- finding flowers ---------- */
const PH=[.3,.27,.22,.62,.55,.68,.65,3,.4,1.55,.3,.72,.55,.66,2.6,1,.62,.12,.72,.42],PR=[.42,.42,.4,.4,.42,.5,.48,1.5,.42,.55,.4,.45,.42,.5,.45,.45,.42,.55,.45,.42];
let cam={e:[0,0,0],f:[0,0,-1],r:[1,0,0],u:[0,1,0]},tagT;
function tap(sx,sy){
  if(cine||$('hud').hidden)return;if(photo.on){if(store.S.cam||photo.look)dark.autofocus(sx,sy);return}if(place)return;if(sitting?.row){extras.tapBoat();return}if(friends.tapTag(sx,sy))return;const ty=Math.tan(fovy*zoomK/2),nx=(sx/W*2-1)*ty*asp,ny=(1-sy/H*2)*ty,d=norm(add(cam.f,add(mul(cam.r,nx),mul(cam.u,ny))));
  if(kitty.tap(cam.e,d))return;if(friends.tap(cam.e,d))return;if(secrets.tap(cam.e,d))return;
  let best,score=1e9;for(const p of picks){const s=p.s,c=[p.x,p.y+PH[p.id]*s,p.z],v=sub(c,cam.e),t=dot(v,d);if(t<.3||t>30)continue;const off=Math.hypot(...sub(v,mul(d,t)));if(off<PR[p.id]*s+t*.012){const q=t+off*2.5;if(q<score){score=q;best={p,c}}}}
  const tag=$('tag');if(!best){tag.hidden=true;return}
  const id=best.p.id,[name,meaning]=SPECIES[id],fresh=!found.has(id);found.add(id);journal();
  try{SAVE.set('flower-stroll-found',JSON.stringify([...found]))}catch(e){}
  tag.innerHTML=`<b>${name}</b>stands for ${meaning}${fresh?'<br>✨ new in your journal':''}`;tag.hidden=false;
  const half=tag.offsetWidth/2+8;tag.style.left=clamp(sx,half,W-half)+'px';tag.style.top=clamp(sy-16,150,H-120)+'px';
  for(let i=0;i<26;i++)sparks.push({x:best.c[0],y:best.c[1],z:best.c[2],vx:(Math.random()-.5)*1.4,vy:Math.random()*1.5,vz:(Math.random()-.5)*1.4,life:1});
  chime();clearTimeout(tagT);tagT=setTimeout(()=>tag.hidden=true,3000);
  if(fresh&&found.size===20)setTimeout(()=>toast('All twenty flowers found. The whole garden is yours! 🌷'),1500);
}
function journal(){$('count').textContent=`✿ ${found.size} / 20`;$('list').innerHTML=SPECIES.map((s,i)=>found.has(i)?`<li class="got">✿ ${s[0]}</li>`:'<li>? ? ?</li>').join('')}
journal();

/* ---------- map ---------- */
const mapBase=document.createElement('canvas');mapBase.width=mapBase.height=560;
{const c=mapBase.getContext('2d'),k=2048/160;c.drawImage(groundCanvas,(80-68)*k,(80-68)*k,136*k,136*k,0,0,560,560);const s=560/136;
  for(const a of AREAS){c.fillStyle=a.c+'cc';c.beginPath();c.arc((a.x+68)*s,(a.z+68)*s,a.n==='Lotus Pond'?50:44,0,TAU);c.fill()}
  c.strokeStyle='#e8d5a0';c.lineWidth=7;for(const{p}of PATHS){c.beginPath();p.forEach(([x,z],i)=>i?c.lineTo((x+68)*s,(z+68)*s):c.moveTo((x+68)*s,(z+68)*s));c.stroke()}
  c.strokeStyle='#fff8e8';c.lineWidth=10;c.beginPath();c.arc(280,280,66*s,0,TAU);c.stroke()}
function drawMap(el,labels){const c=el.getContext('2d'),S=el.width,s=S/136;c.clearRect(0,0,S,S);c.drawImage(mapBase,0,0,S,S);
  if(labels){c.font=`600 ${S*.031}px 'Klee One',sans-serif`;c.textAlign='center';for(const a of AREAS){const x=(a.x+68)*s,y=(a.z+68)*s,w=c.measureText(a.n).width+14;const lx=clamp(x,w/2,S-w/2);c.fillStyle='#fff8e8ee';c.fillRect(lx-w/2,y-S*.026,w,S*.048);c.fillStyle='#35462f';c.fillText(a.n,lx,y+S*.01)}}
  friends.mapDots(c,S);
  c.save();c.translate((clamp(P.x,-66,66)+68)*s,(clamp(P.z,-66,66)+68)*s);c.rotate(P.yaw);const k=S*.045;c.beginPath();c.moveTo(0,-k*1.3);c.lineTo(k*.85,k);c.lineTo(0,k*.45);c.lineTo(-k*.85,k);c.closePath();c.fillStyle='#e0355c';c.strokeStyle='#fff';c.lineWidth=k*.3;c.stroke();c.fill();c.restore()}
const VIEWS={'Daisy Gate':[0,61,0],'Tulip Fields':[22,23,2.45],'Sunflower Field':[41,0,1.571],'Lavender Hills':[23,-23,.72],'Blossom Grove':[0,-34,0],'Wisteria Walk':[-32.3,-10.5,.314],'Rose Garden':[-19.6,0,-1.571],'Moon Garden':[-21,22,-2.4],'Lotus Pond':[0,17,0]};
function goTo(x,z,yaw){show('map',false);const f=$('fade');f.style.opacity=1;setTimeout(()=>{setTour(false);setFly(false);sitting=null;P.x=x;P.z=z;P.yaw=yaw;P.pitch=.02;move(0,0);P.y=floorAt()+1.65;f.style.opacity=0},320)}
$('mini').onclick=()=>{for(const i of['journal','fsheet','msheet','album','almanac'])show(i,false);const on=$('map').hidden;show('map',on);if(on)drawMap($('big'),true)};
$('big').onclick=e=>{const r=$('big').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*136-68,z=(e.clientY-r.top)/r.height*136-68;
  let near,d=10;for(const a of AREAS){const q=Math.hypot(a.x-x,a.z-z);if(q<d){d=q;near=a}}
  if(near)goTo(...VIEWS[near.n]);else{const a=areaAt(x,z);goTo(x,z,Math.atan2(a.x-x,z-a.z))}};
for(const a of AREAS){const b=document.createElement('button');b.textContent=a.n;b.onclick=()=>goTo(...VIEWS[a.n]);$('places').appendChild(b)}

/* ---------- sound ---------- */
let ac,music,amb,loops=null,musicAt=0,nextBeat=0,partyOn=false,dayG,nightG,waterG,noiseBuf,soundOn=true,stepAt=0,nextBird=0,nextBug=0;
const fetched=['day.mp3','night.mp3'].map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>null));
function startSound(){
  if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  ac=new A();const comp=ac.createDynamicsCompressor();comp.threshold.value=-10;comp.connect(ac.destination);
  music=ac.createGain();music.gain.value=1;music.connect(comp);amb=ac.createGain();amb.gain.value=.8;amb.connect(comp);dayG=ac.createGain();nightG=ac.createGain();nightG.gain.value=0;dayG.connect(music);nightG.connect(music);
  noiseBuf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);{const d=noiseBuf.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=l*.6+w*.4;d[i]=l}}
  const loopNoise=(type,f,q,v)=>{const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(amb);s.start(0,Math.random()*2);return g};
  waterG=loopNoise('bandpass',1100,.7,0);loops={rain:loopNoise('highpass',2300,.4,0),wave:loopNoise('lowpass',520,.4,0),wind:loopNoise('bandpass',420,1.1,0),engine:loopNoise('lowpass',115,2.2,0),proj:loopNoise('bandpass',1900,4,0)};loopNoise('lowpass',320,.3,.035);ac.resume();
  Promise.all(fetched).then(async([a,b])=>{if(!a||!b){toast('The music could not be loaded');return}
    const dec=x=>new Promise((ok,no)=>ac.decodeAudioData(x.slice(0),ok,no));const[d,n]=await Promise.all([dec(a),dec(b)]);const at=ac.currentTime+.15;musicAt=at+1;
    for(const[buf,g]of[[d,dayG],[n,nightG]]){const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=1;s.loopEnd=1+64*3*60/108;s.connect(g);s.start(at)}}).catch(()=>toast('The music could not be played'));
}
function tone(f,at,v,len,f2,pan=0){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,at);if(f2)o.frequency.exponentialRampToValueAtTime(f2,at+len);g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(g);
  if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(amb)}else g.connect(amb);o.start(at);o.stop(at+len+.02)}
const tracks={};function track(n,L){if(tracks[n]||!ac)return;const g=ac.createGain();g.gain.value=0;g.connect(music);tracks[n]={g};fetch(n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no)?.catch?.(()=>{}))).then(b=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopStart=1;s.loopEnd=1+L;s.connect(g);s.start(0,1)}).catch(()=>setTimeout(()=>{delete tracks[n]},30000))}
const LOOPS={still:63,drive:45.7143,home:53.3333};
const S_=(f)=>(...a)=>{if(ac&&soundOn&&ac.state==='running')f(ac.currentTime,...a)};
function noise(t,type,f,q,v,len,f2){const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;b.type=type;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+len);b.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.03,len*.2));g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b);b.connect(g);g.connect(amb);s.start(t,Math.random()*2,len+.05)}
const sfx={secret:S_(t=>[[74,0],[81,.16],[85,.36],[90,.62]].forEach(([m,d])=>{tone(midi(m),t+d,.055,1.9);tone(midi(m+12)*1.002,t+d,.02,1.3)})),bloom:S_(t=>[[69,0],[74,.5],[78,1],[81,1.5],[86,2.1]].forEach(([m,d])=>tone(midi(m),t+d,.05,2.6))),
  yip:S_(t=>{tone(760,t,.07,.09,1150);tone(980,t+.13,.06,.08,700)}),sneeze:S_((t,d=0)=>{const v=clamp(1-d/14,0,1);noise(t,'bandpass',2600,.8,.4*v,.09,900);tone(900,t+.02,.05*v,.07,500)}),dig:S_(t=>{for(let i=0;i<3;i++)noise(t+i*.11,'lowpass',620,.6,.4,.1,240)}),splash:S_(t=>{for(let i=0;i<5;i++){noise(t+i*.07,'bandpass',900+Math.random()*900,2,.16,.12,2200);tone(500+Math.random()*500,t+i*.08,.03,.07,1100)}}),
  brick:S_((t,i=0)=>{noise(t,'highpass',2400,.7,.3,.03);tone(1500+i*70,t,.09,.05,900);tone(midi(72+[0,2,4,7,9,12,14,16,19,21,24,28,31][i%13]),t+.03,.045,.5)}),stamp:S_(t=>{tone(120,t,.4,.16,52);noise(t,'lowpass',800,.7,.6,.09)}),hammer:S_(t=>{for(let i=0;i<4;i++){tone(310,t+i*.26,.16,.06,180);noise(t+i*.26,'bandpass',2100,2,.3,.04)}}),knock:S_(t=>{tone(190,t,.22,.07,110);noise(t,'bandpass',700,3,.25,.05)}),click:S_(t=>{noise(t,'highpass',1800,1,.3,.03);noise(t+.12,'highpass',2600,1,.2,.03)}),tick:S_(t=>noise(t,'highpass',3000,1,.14,.03)),
  page:S_(t=>noise(t,'bandpass',2600,.6,.17,.3,5200)),creak:S_(t=>{for(let i=0;i<7;i++)tone(170+i*14+Math.random()*20,t+i*.07,.03,.08,230+i*12)}),leaf:S_(t=>{for(let i=0;i<5;i++)noise(t+i*.09,'highpass',3200,.6,.07,.08)}),door:S_(t=>{noise(t,'lowpass',500,.8,.7,.12);tone(90,t,.3,.12,60);noise(t+.5,'bandpass',300,1,.4,.5,120)}),wind:S_(t=>noise(t,'bandpass',420,1.2,.35,2.2,900)),pour:S_(t=>{for(let i=0;i<15;i++)tone(430+i*26+Math.random()*60,t+.75+i*.14,.022,.13,620+i*28);noise(t+.7,'bandpass',1400,1.2,.07,2.1,2400)}),quack:S_(t=>{for(let i=0;i<2;i++)tone(520,t+i*.17,.09,.11,330)})};
function hit(at,v,f){const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;q.type='bandpass';q.frequency.value=f;q.Q.value=.9;g.gain.setValueAtTime(v*2.4,at);g.gain.exponentialRampToValueAtTime(.001,at+.09);s.connect(q);q.connect(g);g.connect(amb);s.start(at,Math.random()*2,.11)}
const midi=m=>440*2**((m-69)/12),PENTA=[74,76,78,81,83,86,88,90,93];
function note(n){if(!ac||!soundOn)return;const t=ac.currentTime,m=PENTA[clamp(n|0,0,8)];tone(midi(m),t,.1,.7);tone(midi(m+12),t+.06,.05,.8)}
/* the flower piano: a few simple instruments, built from plain waves */
const VOICE={piano:[[1,'triangle',.17,1.3],[2,'sine',.06,.8],[3,'sine',.025,.4]],box:[[2,'sine',.12,1.6],[5.4,'sine',.03,.35],[4,'sine',.03,.9]],oud:[[1,'sawtooth',.15,.75,1500],[.5,'triangle',.07,.6],[2,'sawtooth',.03,.25,2600]],flute:[[1,'sine',.15,.75,0,.07],[2,'triangle',.02,.6,0,.09]],harp:[[1,'triangle',.13,2.1],[2,'sine',.045,1.3],[1.003,'sine',.05,1.8]]};
function voice(k,m,wait=0){if(!ac||!soundOn||ac.state!=='running')return;const t=ac.currentTime+wait,f=midi(m);for(const[x,type,v,len,cut,att=.006]of VOICE[k]){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f*x;if(k==='flute'){const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.2;lg.gain.value=f*.006;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+len+.1)}g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*1.5,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+len);if(cut){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(cut*2,t);q.frequency.exponentialRampToValueAtTime(cut*.4,t+len);o.connect(q);q.connect(g)}else o.connect(g);g.connect(amb);o.start(t);o.stop(t+len+.05)}}
const musicTo=v=>{if(ac)music.gain.setTargetAtTime(v,ac.currentTime,.4)};
function fanfare(){if(!ac||!soundOn)return;const t=ac.currentTime;[74,78,81,86,81,86,90].forEach((m,i)=>{tone(midi(m),t+i*.11,.1,.6);tone(midi(m-12),t+i*.11,.05,.5)});[86,90,93].forEach(m=>tone(midi(m),t+.85,.08,1.8))}
function tune(){if(!ac||!soundOn)return;const t=ac.currentTime;[[81,0],[83,.18],[86,.36],[83,.54],[90,.72],[88,.9],[86,1.08],[83,1.35],[86,1.53],[81,1.71]].forEach(([m,d])=>tone(midi(m),t+d,.07,.35))}
function chime(){if(!ac||!soundOn)return;const t=ac.currentTime;[86,90,93,98].forEach((m,i)=>tone(440*2**((m-69)/12),t+i*.07,.07,.9))}
function step(wood){const t=ac.currentTime,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type=wood?'bandpass':'lowpass';f.frequency.value=wood?320:900+Math.random()*500;f.Q.value=wood?5:.5;
  g.gain.setValueAtTime(wood?.22:.07,t);g.gain.exponentialRampToValueAtTime(.001,t+.11);s.connect(f);f.connect(g);g.connect(amb);s.start(t,Math.random()*2,.13)}
function soundscape(E,walking){
  if(!ac||ac.state!=='running')return;const t=ac.currentTime;
  const mood=place?.music||(secrets.rolling||sitting&&(sitting.id==='city'||sitting.id==='wait')?'still':null),q=api.quiet||0;if(mood)track(mood,LOOPS[mood]);for(const n in tracks)tracks[n].g.gain.setTargetAtTime(n===mood?1.25*(1-q*.35):0,t,1.1);amb.gain.setTargetAtTime(.8*(1-q*.82),t,.6);
  const set=(n,v,k=.5)=>loops[n].gain.setTargetAtTime(v,t,k);set('rain',place?((place.rain||0)*(place.rainVol||.12)):garden.W.rain*.17);set('wave',place?.wave?.34+.24*Math.sin(time*.55):0,.7);set('wind',place?.wind?place.wind*(.13+.09*Math.sin(time*.31)+.05*Math.sin(time*.83)):garden.W.snow*.07);set('engine',place?.engine?.85+.1*Math.sin(time*7):0);set('proj',secrets.rolling?.13*clamp(1-Math.hypot(P.x-HID.proj[0],P.z-HID.proj[1])/16,0,1)*(.6+.4*Math.sign(Math.sin(time*82))):0,.012);
  if(mood){dayG.gain.setTargetAtTime(0,t,1.1);nightG.gain.setTargetAtTime(0,t,1.1);waterG.gain.setTargetAtTime(0,t,.4);if(walking&&time>stepAt){stepAt=time+.5;step(false)}if(place)return}
  else{const nm=partyOn?0:E.night;let kept=1;if(!partyOn)for(const[n,x,z,r]of[['home',45,-38,17],['still',-27,-20,15]]){const k=smooth(r,r*.45,Math.hypot(P.x-x,P.z-z));if(k>.01){track(n,LOOPS[n]);if(tracks[n])tracks[n].g.gain.setTargetAtTime(Math.sin(k*Math.PI/2)*1.15*(1-q*.35),t,.9);kept=Math.cos(k*Math.PI/2)}}
    dayG.gain.setTargetAtTime(Math.cos(nm*Math.PI/2)*(partyOn?1.15:1)*kept,t,.6);nightG.gain.setTargetAtTime(Math.sin(nm*Math.PI/2)*kept,t,.6);}
  /* a little hand-drum and claps on the waltz beat while everyone dances */
  if(partyOn&&musicAt){const B=60/108;if(nextBeat<t)nextBeat=musicAt+Math.ceil((t-musicAt)/B)*B;while(nextBeat<t+.2){const n=Math.round((nextBeat-musicAt)/B)%6,s=({dabke:'DkcDcD',hop:'DcDcCC',train:'DcCDcC',waltz:'Dc.Dc.',ring:'DccDcC',free:'DCDCDC'}[api.danceNow]||'DccDcc')[n];if(s==='D')tone(92,nextBeat,.3,.2,52);else if(s==='k')tone(130,nextBeat,.16,.1,80);else if(s!=='.')hit(nextBeat,s==='C'?.2:.11,1700);if(n%3===2)hit(nextBeat+B/2,.05,4200);nextBeat+=B}}
  const dF=Math.hypot(P.x+30,P.z-32),dP=Math.max(0,Math.hypot(P.x,P.z)-12);
  waterG.gain.setTargetAtTime(.2*clamp(1-dF/16,0,1)**2+.035*clamp(1-dP/12,0,1),t,.3);
  if(walking&&time>stepAt){stepAt=time+.46;step(onBridge(P.x,P.z))}
  if(E.night<.4&&garden.W.rain<.4&&time>nextBird){nextBird=time+2+Math.random()*6;const f=2400+Math.random()*1600,pan=Math.random()*1.6-.8,n=2+Math.random()*4|0;for(let i=0;i<n;i++)tone(f*(1+(i%2)*.12),t+i*.13,.022,.1,f*(1.25+Math.random()*.3),pan)}
  if(E.night>.5&&time>nextBug){nextBug=time+.9+Math.random()*.8;const pan=Math.random()*2-1;for(let i=0;i<4;i++)tone(4300,t+i*.055,.008,.04,0,pan);
    if(Math.hypot(P.x,P.z)<24&&Math.random()<.16){for(let i=0;i<2;i++)tone(190,t+.3+i*.22,.09,.16,120,pan)}}
}
function setSound(on){soundOn=on;if(on)startSound();else ac?.suspend();$('sound').classList.toggle('on',on)}
document.addEventListener('visibilitychange',()=>{if(!ac)return;document.hidden?ac.suspend():soundOn&&ac.resume()});

/* ---------- buttons ---------- */
function enter(){entered=true;show('start',false);show('hud',true)}
$('enter').onclick=()=>{enter();setSound(true);toast((SAVE.me.name?`Hello, ${SAVE.me.name}! `:'')+'Everyone is here! Tap a friend to chat. ❗ means they have a mission for you.',5200)};
$('tour').onclick=()=>{setTour(!tour);if(tour)toast('Sit back. Drag to look around.')};
$('fly').onclick=()=>{setFly(!flying);if(flying){P.y=Math.max(P.y,floorAt()+4);toast('Flying! Hold ▲ or ▼, or look up and push forward')}};
$('sound').onclick=()=>setSound(!(soundOn&&ac));
$('count').onclick=()=>{for(const i of['map','fsheet','msheet','album','almanac'])show(i,false);show('journal',$('journal').hidden)};
$('close').onclick=()=>show('journal',false);$('closemap').onclick=()=>show('map',false);

/* ---------- animate the living things ---------- */
function creatures(dt,E){
  flyS.forEach((b,i)=>{if(Math.hypot(b.x-P.x,b.z-P.z)>30){const a=Math.random()*TAU,r=6+Math.random()*18;b.x=P.x+Math.cos(a)*r;b.z=P.z+Math.sin(a)*r}
    const k=time*.5+b.p,x=b.x+Math.sin(k)*1.8+Math.sin(k*2.3)*.6,z=b.z+Math.cos(k*.8)*1.8,y=.85+Math.sin(k*1.7)*.35+Math.sin(time*7+i)*.05,dx=Math.cos(k)*1.8+Math.cos(k*2.3)*1.38,dz=-Math.sin(k*.8)*1.44;
    const ga=api.gather,yl=i===4&&secrets.yellow(),lu=i===2&&api.lure;if(ga&&i<4+ga[3]*22){const a=k*1.6+i,r=.35+(i%5)*.16;flies.set(i,ga[0]+Math.sin(a)*r,ga[1]+(i%4)*.12+Math.sin(k*2.3)*.12,ga[2]+Math.cos(a)*r,a+1.57,b.c,.8);return}if(yl){flies.set(i,yl[0]+Math.sin(time*.2)*.02,yl[1]+.03,yl[2],time*.1,[1,.84,.2],.62);return}if(lu){flies.set(i,lu[0],lu[1],lu[2],time*2,[1,.7,.3],.85);return}
    flies.set(i,x,Math.max(y,heightAt(x,z)+.6),z,Math.atan2(dx,dz),b.c,E.night>.6||garden.W.rain>.5||garden.W.snow>.4?0:.9)});flies.push();
  for(let i=0;i<7;i++){const r=34+i*5,a=time*.07*(i%2?1:-1)+i*1.3,x=Math.cos(a)*r,z=Math.sin(a)*r-10,d=i%2?1:-1;birds.set(i,x,15+i*1.4+Math.sin(time*.4+i),z,Math.atan2(-Math.sin(a)*d,Math.cos(a)*d),W3,E.night>.5?0:3.6)}birds.push();
  for(let i=0;i<6;i++){const k=time*.6+i*4,a=i*TAU/6+Math.sin(k*.4)*.5,r=11+Math.sin(k*.9+i)*2.4;dragons.set(i,Math.cos(a)*r,.55+Math.sin(k*2.1)*.25,Math.sin(a)*r,-a+Math.sin(k)*1.2,W3,E.night>.6?0:1.1)}dragons.push();
  const called=duckGoal&&time<duckGoal.t;
  ducks.forEach((d,i)=>{let tx,tz,gap=0;if(i===0){if(called){tx=duckGoal.x;tz=duckGoal.z;gap=.35}else{const a=time*.055,r=8.6+Math.sin(a*3)*.9;tx=Math.cos(a)*r;tz=Math.sin(a)*r}}
    else if(called){const a=i*1.5;tx=duckGoal.x+Math.cos(a)*.75;tz=duckGoal.z+Math.sin(a)*.75;gap=.1}else{const q=ducks[i-1];tx=q.x;tz=q.z;gap=i===1?.72:.5}
    const dx=tx-d.x,dz=tz-d.z,l=Math.hypot(dx,dz);if(l>gap+.02){const v=Math.min(l-gap,(called?2.7:i?1.6:1.1)*dt);d.x+=dx/l*v;d.z+=dz/l*v;const t=Math.atan2(dx,dz)-d.rot;d.rot+=Math.atan2(Math.sin(t),Math.cos(t))*Math.min(1,dt*4)}
    const r=Math.hypot(d.x,d.z);if(r>12.2){d.x*=12.2/r;d.z*=12.2/r}
    (i?ducklings:mum).set(i?i-1:0,d.x,-.13+Math.sin(time*2+i*3)*.015,d.z,d.rot+Math.sin(time*1.5+i)*.07,W3,i?.62:1.25)});mum.push();ducklings.push();
  for(let i=0;i<12;i++){const d=i%2?1:-1,a=time*(.1+i%3*.035)*d+i*1.9,r=4+(i*2.7)%7.6,x=Math.cos(a)*r,z=Math.sin(a)*r;koi.set(i,x,-.36-(i%3)*.08,z,Math.atan2(-Math.sin(a)*d,Math.cos(a)*d)+Math.sin(time*5+i)*.17,koiC[i%6],1+i%3*.18)}koi.push();
  buns.forEach((b,i)=>{const near=Math.hypot(b.x-P.x,b.z-P.z);let moving=Math.hypot(b.tx-b.x,b.tz-b.z)>.2;
    if(near<3&&!flying){const a=Math.atan2(b.z-P.z,b.x-P.x);b.tx=b.x+Math.cos(a)*4;b.tz=b.z+Math.sin(a)*4;b.wait=0;moving=true}
    else if(!moving){b.wait-=dt;if(b.wait<0){b.wait=1+Math.random()*4;b.tx=b.hx+(Math.random()-.5)*7;b.tz=b.hz+(Math.random()-.5)*7}}
    const r=Math.hypot(b.tx,b.tz);if(r<16||r>61){b.tx=b.hx;b.tz=b.hz}
    if(moving){const dx=b.tx-b.x,dz=b.tz-b.z,d=Math.hypot(dx,dz),v=Math.min(d,(near<4?3.6:1.5)*dt);b.x+=dx/d*v;b.z+=dz/d*v;b.rot=Math.atan2(dx,dz);b.ph+=dt*9}else b.ph=0;
    (i<4?bunW:bunB).set(i%4,b.x,Math.abs(Math.sin(b.ph))*.22,b.z,b.rot,W3,.9)});bunW.push();bunB.push();
}
function particles(dt,E){
  let n=0,add_=0;const put=(x,y,z,c,a,s,type)=>{if(n>=PN)return;pdata.set([x,y,z,c[0],c[1],c[2],a,s,type],n*9);n++};
  if(place){const k=sparks;sparks=sparks.filter(s=>(s.life-=dt*(s.f||.9))>0);for(const s of sparks){s.vy-=dt*(s.g??.9);s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;put(s.x,s.y,s.z,s.c||[1,.92,.5],Math.min(1,s.life*1.4),s.s||.13,s.t||0)}if(place.parts)place.parts(put,time,E);const m=n;if(place.glows)place.glows(put,time,E);gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,pdata,0,n*9);return[m,n]}
  const fall=E.season[0];for(const q of petals){q.y-=dt*(.34+(q.p%1)*.25);q.x+=(Math.sin(time*1.3+q.p)*.5+.22)*dt;q.z+=Math.cos(time+q.p)*.3*dt;
    if(q.near&&(Math.abs(q.x-P.x)>13||Math.abs(q.z-P.z)>13)){q.x=P.x+(Math.random()-.5)*24;q.z=P.z+(Math.random()-.5)*24}
    if(q.y<0){q.y=3+Math.random()*3.5;if(!q.near){q.x=(Math.random()-.5)*46;q.z=-49+(Math.random()-.5)*32}}
    put(q.x,q.y,q.z,mixc(fall>.3?mixc(q.c,[.9,.45+.3*(q.p%1),.12],fall):q.c,[.3,.35,.7],E.night*.6),.95*(1-E.season[1]*(q.near?.9:.6)),q.near?.07:.11,1+((time*.45+q.p)%1)*.999)}
  const cx=47-.37,cz=-39.5;for(let i=0;i<22;i++){const k=(time*.11+i/22)%1;put(cx+k*k*2.4+Math.sin(i*5+time)*.15,5.7+k*4,cz+Math.sin(i*3)*.3*k,mixc([.97,.95,.92],[.3,.36,.6],E.night*.7),(1-k)*.55,.45+k*1.5,2)}
  const drop=mixc([.85,.96,1],[.5,.65,.95],E.night);
  for(let i=0;i<120;i++){const k=(time*.85+i*.137)%1,a=i*2.4;if(i<50){const r=k*.85;put(-30+Math.cos(a)*r,2.62+k*1.1-k*k*1.9,32+Math.sin(a)*r,drop,.85,.07,3)}else{const r=1.02+k*.55;put(-30+Math.cos(a)*r,1.85-k*k*1.4,32+Math.sin(a)*r,drop,.75,.065,3)}}
  sparks=sparks.filter(s=>(s.life-=dt*(s.f||.9))>0);for(const s of sparks){s.vy-=dt*(s.g??.9);if(s.drag){const k=Math.exp(-dt*s.drag);s.vx*=k;s.vy*=k;s.vz*=k}s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;if(!s.add)put(s.x,s.y,s.z,s.c||[1,.92,.5],Math.min(1,s.life*1.4),s.s||.13,s.t||0)}
  secrets.parts(put);extras.parts(put,time);garden.fall(put,time,E.night);
  const solidN=n;secrets.glows(put);extras.glows(put,time,E.night);
  for(const s of sparks)if(s.add)put(s.x,s.y,s.z,s.c,Math.min(1,s.life*1.3),s.s*(.5+s.life*.5),0);
  for(const l of missions.skyLanterns)if(l.y>.3)put(l.x,l.y,l.z,[1,.62,.25],.5,2.4,0);
  if(E.night>.05){for(const q of fire){const k=time*.4+q.p;put(q.x+Math.sin(k)*1.3,q.y+Math.sin(k*2.1)*.35,q.z+Math.cos(k*1.3)*1.3,[.78,1,.45],E.night*(.35+.65*Math.max(0,Math.sin(time*2.3+q.p*7))),.24,0)}
    for(const l of lamps)put(l[0],l[1],l[2],[1,.72,.35],E.night*.55,1.9,0)}
  if(E.night<.8)for(let i=0;i<70;i++){const x=P.x+((i*7.31+time*.12-P.x)%18+27)%18-9,z=P.z+((i*3.77+Math.sin(time*.1+i)-P.z)%18+27)%18-9;put(x,.5+((i*.617)%2.4)+Math.sin(time+i)*.15,z,[1,.96,.7],(1-E.night)*.5,.05,0)}
  gl.bindBuffer(gl.ARRAY_BUFFER,pbuf);gl.bufferSubData(gl.ARRAY_BUFFER,0,pdata,0,n*9);return[solidN,n];
}

/* ---------- draw ---------- */
const lampData=new Float32Array(30),BOW=norm([.6,-.14,.72]);let lastVP,extra=null,ringOn=false;
const sea=(()=>{const d=[],N=34;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const X=k=>(k/N-.5)*300,Z=k=>8-(k/N)**1.7*230,q=(a,b)=>d.push(X(a),0,Z(b),0);q(i,j);q(i+1,j);q(i+1,j+1);q(i,j);q(i+1,j+1);q(i,j+1)}const vao=gl.createVertexArray();gl.bindVertexArray(vao);buffer(gl,new Float32Array(d));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,16,12);gl.bindVertexArray(null);return{vao,n:d.length/4}})();
function draw(dt){
  const E=env(),fov=fovy*zoomK,cp=Math.cos(P.pitch),f=[Math.sin(P.yaw)*cp,Math.sin(P.pitch),-Math.cos(P.yaw)*cp],r=norm(cross(f,[0,1,0])),u=cross(r,f),e=[P.x,P.y,P.z];cam={e,f,r,u};
  const proj=M.persp(fov,asp,.1,420),view=M.look(e,f),VP=M.mul(proj,view);
  if(!place)nearShadow();
  const sunVis=norm([-.6,E.elev,-.72]),glow=place?0:(1-E.night)*smooth(.4,.1,E.elev)*(1-E.over)*.55;
  const LAMPS=place?place.lamps:lamps,near=LAMPS.map(l=>[(l[0]-P.x-f[0]*9)**2+(l[2]-P.z-f[2]*9)**2,l]).sort((a,b)=>a[0]-b[0]).slice(0,10);lampData.fill(999);near.forEach(([,l],i)=>lampData.set(l,i*3));
  const MOON=moonVis(E);gfx.info={E,VP,e,shadowVP,lamps:lampData,sun:sunVis,moon:MOON,time,indoors:!!place};let mirY=99;
  gl.viewport(0,0,cv.width,cv.height);gl.clearColor(E.fog[0],E.fog[1],E.fog[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);
  const lights=(p,vp=VP,eye=e)=>{const U=p.u;gl.useProgram(p.p);gl.uniformMatrix4fv(U.uVP,false,vp);gl.uniformMatrix4fv(U.uShadowVP,false,shadowVP);gl.uniform3fv(U.uCam,eye);gl.uniform3fv(U.uSunDir,sunDir);gl.uniform3fv(U.uSunCol,E.sun);gl.uniform3fv(U.uSkyAmb,E.sky);gl.uniform3fv(U.uGndAmb,E.gnd);
    gl.uniform3fv(U.uFogCol,E.fog);gl.uniform1f(U.uFogD,E.fogD);gl.uniform1f(U.uNight,E.night);gl.uniform1f(U.uShadowStr,place?0:lerp(.92,.55,E.night)*(1-E.over*.75));gl.uniform2fv(U.uSeason,E.season);gl.uniform1i(U.uShadow,0);gl.uniform1i(U.uShadowN,8);gl.uniformMatrix4fv(U.uShadowNVP,false,nearSh.vp);gl.uniform3fv(U.uGlowDir,sunVis);gl.uniform1f(U.uGlow,glow);gl.uniform3fv(U.uLamp,lampData)};
  const U=prog.world.u,planes=V=>{const o=[];for(const s of[0,1,2])for(const k of[1,-1]){const a=V[3]+k*V[s],b=V[7]+k*V[4+s],c=V[11]+k*V[8+s],d=V[15]+k*V[12+s],l=Math.hypot(a,b,c);o.push([a/l,b/l,c/l,d/l])}return o},surf=on=>{gl.uniform1f(U.uPbrOn,on)};
  const setup=(vp,eye,clip)=>{lights(prog.world,vp,eye);gl.uniform1i(U.uNoise,2);gl.uniform1i(U.uPbr,12);gl.uniform1f(U.uClip,clip);gl.uniform1f(U.uWet,place?0:garden.W.wet||0);gl.uniform1f(U.uLeaf,0);surf(0);gl.uniform1f(U.uTime,time);gl.uniform1f(U.uFlap,0);gl.uniform1f(U.uSpin,0);gl.uniform2f(U.uFade,0,0)};
  /* mirror water: the pond in the garden, the lake at the tea house and the sea */
  if(gfx.tier>0&&(place?place.sea:Math.hypot(P.x,P.z)<46)&&P.y>0){const y=place?0:-.13,S=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,2*y,0,1]),V=M.mul(VP,S),eye=[e[0],2*y-e[1],e[2]],pl=planes(V);
    if(place||planes(VP).every(q=>q[1]*y+q[3]>-14)){mirY=y;const was=gl.getParameter(gl.FRAMEBUFFER_BINDING),k=(gfx.tier>1?.5:.34)*Math.min(1,1100/Math.max(cv.width,cv.height)),done=gfx.mirror(cv.width*k,cv.height*k),draw_=o=>{gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,o.count,o.n)};setup(V,eye,y);
      if(place){draw_(place.mesh)}else{draw_(staticMesh);gl.uniform1f(U.uLeaf,1);for(const c of cells.values()){const d=Math.hypot(c.x,c.z);if(d>(gfx.tier>1?58:40)||!pl.every(q=>q[0]*c.x+q[1]*2+q[2]*c.z+q[3]>-13.5))continue;for(const it of c.items)if(it.kind==='tree'||it.kind==='dab'&&d<34)draw_(it.lo||it.hi)}gl.uniform1f(U.uLeaf,0);garden.draw(draw_);for(const h of[mum,ducklings])draw_(h.o)}
      const who=(place?secrets.crew():friends.visible()).filter(f=>place||Math.hypot(f.x,f.z)<24),F=rig.prog.u;lights(rig.prog,V,eye);gl.uniform1i(F.uFace,3);gl.uniform1i(F.uCloth,4);gl.uniform1f(F.uTime,time);gl.uniform1f(F.uInk,1);gl.uniform1f(F.uFogK,1);gl.uniform1f(F.uGhost,1);gl.uniform1f(F.uMode,0);rig.draw(who,0,F);if(!place)rig.draw(extras.things().filter(t=>t.low),0,F);
      done();gl.bindFramebuffer(gl.FRAMEBUFFER,was);gl.viewport(0,0,cv.width,cv.height)}}
  setup(VP,e,-99);gl.uniform1i(U.uNoise,2);gl.uniform1f(U.uTime,time);gl.uniform1f(U.uFlap,0);gl.uniform1f(U.uSpin,0);gl.uniform2f(U.uFade,0,0);
  const one_=o=>{gl.bindVertexArray(o.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,o.count,o.n)};
  if(place){surf(1);one_(place.mesh);surf(0);if(place.worldDraw)place.worldDraw(one_)}else{
  surf(1);one_(staticMesh);surf(0);gl.uniform1f(U.uSpin,.55);one_(blades);gl.uniform1f(U.uSpin,0);garden.draw(one_);
  /* cells in view, nearest first */
  const pl=planes(VP);
  const vis=[];for(const c of cells.values()){if(pl.every(q=>q[0]*c.x+q[1]*2+q[2]*c.z+q[3]>-13.5)){const dx=Math.max(Math.abs(c.x-P.x)-CS/2,0),dz=Math.max(Math.abs(c.z-P.z)-CS/2,0);vis.push([Math.hypot(dx,dz,Math.max(0,P.y-3)),c])}}
  vis.sort((a,b)=>a[0]-b[0]);
  const poor=quality<.75,up=Math.max(0,P.y-3),hiD=poor?2.5:5,gD=poor?14:22,midD=poor?18:27,trD=poor?9:17;
  for(const[d,c]of vis){const mid=d<midD;
    if(mid)for(const s of c.subs){if(!pl.every(q=>q[0]*s.x+q[1]*2+q[2]*s.z+q[3]>-8))continue;const e=Math.hypot(Math.max(Math.abs(s.x-P.x)-4,0),Math.max(Math.abs(s.z-P.z)-4,0),up);
      for(const it of s.items){
        if(it.kind==='grass'){if(e<gD){gl.uniform2f(U.uFade,gD*.62,gD+1);one_(it.hi);gl.uniform2f(U.uFade,0,0)}}
        else if(it.kind==='pebble'){if(e<gD-2){gl.uniform2f(U.uFade,gD-7,gD-1);one_(it.hi);gl.uniform2f(U.uFade,0,0)}}
        else one_(e<hiD?it.hi:it.lo)}}
    for(const it of c.items){
      if(it.kind==='dab'){if(!mid&&d<95)one_(it.hi)}
      else{gl.uniform1f(U.uLeaf,1);one_(d<trD||!it.lo?it.hi:it.lo);gl.uniform1f(U.uLeaf,0)}}}
  creatures(dt,E);gl.uniform1f(U.uFlap,1);one_(flies.o);one_(birds.o);one_(dragons.o);gl.uniform1f(U.uFlap,0);for(const h of[mum,ducklings,koi,bunW,bunB])one_(h.o);
  }
  /* the grass carpet: thousands of blades that exist only as numbers */
  if(!place&&gfx.tier>1&&P.y<7){const p=prog.tuft,T_=p.u,span=gfx.tier>2?21:15,side=gfx.tier>2?84:56;lights(p);gl.uniform1i(T_.uNoise,2);gl.uniform1i(T_.uTex,1);gl.uniform1i(T_.uMask,15);gl.uniform1f(T_.uTime,time);gl.uniform1f(T_.uSpan,span);gl.uniform1f(T_.uSide,side);gl.uniform2f(T_.uMid,P.x+Math.sin(P.yaw)*span*.36,P.z-Math.cos(P.yaw)*span*.36);gl.bindVertexArray(null);gl.drawArraysInstanced(gl.TRIANGLES,0,27,side*side)}
  /* friends and things, then their ink lines */
  const crew=place?secrets.crew():[...friends.visible(),...secrets.crew(),...(extra||[])],stuff=place?secrets.things():[...missions.things(),...secrets.things(),...moments.things(),...kitty.things(),...extras.things(),...(ringOn?[api.C.ring]:[])],skyl=secrets.sky(),FU=rig.prog.u;for(const f of crew)f.far=Math.hypot(f.x-P.x,f.z-P.z);
  lights(rig.prog);gl.uniform1i(FU.uFace,3);gl.uniform1i(FU.uCloth,4);gl.uniform1f(FU.uTime,time);gl.uniform1f(FU.uInk,1);gl.uniform1f(FU.uFogK,1);gl.uniform1f(FU.uGhost,1);if(skyl||place?.id==='drive'){gl.uniform1f(FU.uMode,0);gl.uniform1f(FU.uFogK,place?.55:.36);rig.draw(place?[api.sky_line]:[skyl],0,FU);gl.uniform1f(FU.uFogK,1)}gl.uniform1f(FU.uMode,0);rig.draw(crew,0,FU);rig.draw(stuff,0,FU);
  gl.uniform1f(FU.uMode,1);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);rig.draw(crew.filter(f=>f.far<(quality<.75?18:30)),1,FU);rig.draw(stuff,1,FU);gl.disable(gl.CULL_FACE);
  /* ground */
  if(!place){lights(prog.ground);gl.uniform1i(prog.ground.u.uPbr,12);gl.uniform1f(prog.ground.u.uTime,time);gl.uniform1i(prog.ground.u.uTex,1);gl.uniform1i(prog.ground.u.uNoise,2);gl.uniform1f(prog.ground.u.uWet,garden.W.wet||0);gl.uniform1f(prog.ground.u.uRain,E.rain);gl.uniform3fv(prog.ground.u.uTop,E.top);gl.uniform3fv(prog.ground.u.uHor,E.hor);gl.bindVertexArray(terrain.vao);gl.drawElements(gl.TRIANGLES,terrain.n,gl.UNSIGNED_INT,0);}
  /* soft-edged silhouettes on the ground, each spot darkened once */
  gl.useProgram(rig.prog.p);gl.uniform1f(FU.uMode,2);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.enable(gl.BLEND);{const k=E.night*.18;gl.blendColor(.62+k,.68+k,.72+k*.8,1)}gl.blendFunc(gl.ZERO,gl.CONSTANT_COLOR);gl.depthMask(false);
  rig.draw(crew.filter(f=>f.far<26),2,FU);rig.draw(stuff.filter(t=>t.low),2,FU);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.STENCIL_TEST);
  /* sky fills what is left */
  {const p=prog.sky,S=p.u;gl.useProgram(p.p);gl.uniformMatrix4fv(S.uInv,false,M.inv(VP));gl.uniform3fv(S.uCam,e);gl.uniform3fv(S.uTop,E.top);gl.uniform3fv(S.uHor,E.hor);gl.uniform3fv(S.uLit,E.lit);gl.uniform3fv(S.uShade,E.shade);gl.uniform3fv(S.uHill1,mixc(E.h1,E.hor,.25));gl.uniform3fv(S.uHill2,E.h2);
    gl.uniform3fv(S.uSunVis,norm([-.6,E.elev,-.72]));gl.uniform3fv(S.uMoonVis,moonVis(E));gl.uniform1f(S.uNight,E.night);gl.uniform1f(S.uTime,time);gl.uniform1i(S.uNoise,2);gl.uniform1i(S.uCloud,5);gl.uniform1f(S.uHills,E.hills);gl.uniform1f(S.uOver,E.over);gl.uniform1f(S.uBow,place?0:(garden.W.bow||0)*(1-Math.min(1,E.night*3)));gl.uniform3fv(S.uBowDir,BOW);gl.uniform2fv(S.uMoon,E.moon);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)}
  /* water */
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  if(!place||place.sea){const p=prog.water,S=p.u;gl.useProgram(p.p);gl.uniform1i(S.uMir,13);gl.uniform1f(S.uMirY,mirY);gl.uniform2f(S.uRes,cv.width,cv.height);gl.uniformMatrix4fv(S.uVP,false,VP);gl.uniform3fv(S.uCam,e);gl.uniform3fv(S.uTop,E.top);gl.uniform3fv(S.uHor,E.hor);gl.uniform3fv(S.uFogCol,E.fog);gl.uniform1f(S.uFogD,E.fogD);gl.uniform1f(S.uNight,E.night);gl.uniform1f(S.uTime,time);gl.uniform1i(S.uNoise,2);gl.uniform1f(S.uRain,E.rain);gl.uniform1f(S.uSea,place?.sea?1:0);gl.uniform1i(S.uCloud,5);gl.uniform1f(S.uOver,E.over);gl.uniform3fv(S.uLit,E.lit);gl.uniform3fv(S.uShade,E.shade);gl.uniform3fv(S.uHillC,E.h2);gl.uniform3fv(S.uSunVis,sunVis);gl.uniform3fv(S.uMoonVis,moonVis(E));gl.uniform2fv(S.uMoon,E.moon);const wt=place?sea:water;gl.bindVertexArray(wt.vao);gl.drawArrays(gl.TRIANGLES,0,wt.n)}
  /* what the pond shows: a boy at sunrise, a city at night */
  const refl=secrets.reflect();if(refl.length){lights(rig.prog);gl.uniform1i(FU.uFace,3);gl.uniform1i(FU.uCloth,4);gl.uniform1f(FU.uTime,time);gl.uniform1f(FU.uMode,3);gl.uniform1f(FU.uFogK,.3);for(const{o,a,up}of refl){gl.uniform1f(FU.uGhost,a);const B=new Float32Array(o.B.length);for(let i=0;i<B.length;i++)B[i]=i%4===1&&!up?-o.B[i]+(i%16===13?-.24:0):o.B[i];rig.draw([{vao:o.vao,count:o.count,B,face:o.face,floor:-.075}],3,FU)}gl.uniform1f(FU.uGhost,1);gl.uniform1f(FU.uFogK,1)}
  /* pictures hanging in the air */
  const cards=secrets.cards();if(cards.length){const p=prog.card,S=p.u;gl.useProgram(p.p);gl.uniformMatrix4fv(S.uVP,false,VP);gl.uniform3fv(S.uCam,e);gl.uniform3fv(S.uFogCol,E.fog);gl.uniform1f(S.uFogD,E.fogD);gl.bindVertexArray(null);for(const c of cards){gl.uniform1i(S.uTex,c.unit);gl.uniform4fv(S.uRect,c.rect);gl.uniformMatrix4fv(S.uM,false,c.M);gl.uniform1f(S.uAlpha,c.alpha);gl.uniform1f(S.uLit,c.lit);gl.drawArrays(gl.TRIANGLES,0,6)}}
  /* petals, drops, fireflies */
  const[sn,n]=particles(dt,E);gl.depthMask(false);{const p=prog.part;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,VP);gl.uniform1f(p.u.uPx,cv.height/(2*Math.tan(fov/2)));gl.bindVertexArray(pvao);gl.drawArrays(gl.POINTS,0,sn);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);if(n>sn)gl.drawArrays(gl.POINTS,sn,n-sn)}
  gl.depthMask(true);gl.bindVertexArray(null);lastVP=VP;return E;
}

/* everything goes through the finishing passes */
const paint=dt=>gfx.render(()=>draw(dt),cv.width,cv.height);

/* ---------- the family ---------- */
function shutter(dist=0){if(!ac||!soundOn)return;const t=ac.currentTime,v=.5*clamp(1-dist/22,0,1);if(v<.02)return;[0,.11].forEach(d=>{const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=2500;g.gain.setValueAtTime(v,t+d);g.gain.exponentialRampToValueAtTime(.001,t+d+.07);s.connect(f);f.connect(g);g.connect(amb);s.start(t+d,0,.09)})}
function meow(k=1){if(!ac||!soundOn||ac.state!=='running')return;const t=ac.currentTime,o=ac.createOscillator(),q=ac.createBiquadFilter(),g=ac.createGain(),b=(560+Math.random()*90)*k;o.type='triangle';o.frequency.setValueAtTime(b*.8,t);o.frequency.linearRampToValueAtTime(b*1.35,t+.12);o.frequency.exponentialRampToValueAtTime(b*.72,t+.46);q.type='bandpass';q.Q.value=1.6;q.frequency.setValueAtTime(900,t);q.frequency.linearRampToValueAtTime(1900,t+.14);q.frequency.linearRampToValueAtTime(800,t+.46);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.07);g.gain.exponentialRampToValueAtTime(.0001,t+.5);o.connect(q);q.connect(g);g.connect(amb);o.start(t);o.stop(t+.55)}
function purr(s=3){if(!ac||!soundOn||ac.state!=='running')return;const t=ac.currentTime,n=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain(),e=ac.createGain();n.buffer=noiseBuf;n.loop=true;q.type='lowpass';q.frequency.value=240;g.gain.value=.5;l.type='sine';l.frequency.value=24;lg.gain.value=.45;l.connect(lg);lg.connect(g.gain);e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(.55,t+.35);e.gain.setValueAtTime(.55,t+s-.6);e.gain.linearRampToValueAtTime(.0001,t+s);n.connect(q);q.connect(g);g.connect(e);e.connect(amb);n.start(t);l.start(t);n.stop(t+s);l.stop(t+s)}
function babble(f,n,v=1){if(!ac||!soundOn||ac.state!=='running')return;const t=ac.currentTime;for(let i=0;i<n;i++){const k=f*(.85+Math.random()*.4);tone(k,t+i*.085,.035*v,.07,k*(.9+Math.random()*.25))}}
function sparkle(x,y,z,n=30,quiet){for(let i=0;i<n;i++)sparks.push({x,y,z,vx:(Math.random()-.5)*1.4,vy:Math.random()*1.6,vz:(Math.random()-.5)*1.4,life:1});if(!quiet)chime()}
const CONF=[[1,.55,.68],[1,.85,.35],[.6,.8,1],[.75,.62,1],[.7,.92,.55],[1,1,.95]];
function burst(x,y,z,c,n,v){for(let i=0;i<n;i++)sparks.push({x,y,z,vx:(Math.random()-.5)*v,vy:Math.random()*v*1.1,vz:(Math.random()-.5)*v,life:1.2,c:c||CONF[i%6],s:c?.12:.1,t:c?0:1+Math.random()*.99,g:c?.9:1.6,f:c?.9:.55,drag:c?0:1.1})}
const fly=(a,b,g,t,o,n,j)=>{for(let i=0;i<n;i++){const r=()=>(Math.random()-.5)*j;sparks.push({x:a[0],y:a[1],z:a[2],vx:(b[0]-a[0])/t+r(),vy:(b[1]-a[1]+.5*g*t*t)/t+r(),vz:(b[2]-a[2])/t+r(),life:1,g,...o})}};
const toss=(a,b)=>fly(a,b,7,.85,{c:[.93,.74,.45],s:.09,t:3,f:1.1},9,.7),drop=(a,b)=>fly(a,b,5,.5,{c:[.7,.9,1],s:.06,t:3,f:1.9},1,.35);
function firework(){const x=(Math.random()-.5)*34,y=15+Math.random()*9,z=-52+(Math.random()-.5)*20,c=[[1,.55,.6],[1,.82,.4],[.55,.8,1],[.8,.6,1],[.6,1,.7],[1,.9,.8]][Math.random()*6|0];for(let i=0;i<64;i++){const a=Math.random()*TAU,u=Math.random()*2-1,q=Math.sqrt(1-u*u),v=7+Math.random()*2;sparks.push({x,y,z,vx:Math.cos(a)*q*v,vy:u*v,vz:Math.sin(a)*q*v,life:1.1,c:i%5?c:[1,1,.9],s:.42,g:1.6,f:.62,drag:1.3,add:true})}if(ac&&soundOn&&ac.state==='running'){const t=ac.currentTime+.08;tone(70,t,.28,.35,38);hit(t,.12,700);for(let i=0;i<5;i++)hit(t+.25+i*.06,.03,5200)}}
/* one extra frame from another viewpoint */
function snapshot(view,o={}){
  const keep={...P},k=[cv.width,cv.height,asp,fovy,zoomK,T,extra,ringOn];Object.assign(P,view);const h=o.h||(o.asp>2?620:960);asp=o.w?o.w/h:o.asp||1.25;cv.width=o.w||Math.round(h*asp);cv.height=h;fovy=o.fov||38*Math.PI/180;zoomK=1;extra=o.extra||null;ringOn=false;if(o.T!==undefined)T=o.T;
  try{if(o.post)dark.develop(()=>paint(0),cv.width,cv.height,time);else paint(0);return cv.toDataURL('image/jpeg',.92)}finally{Object.assign(P,keep);[cv.width,cv.height,asp,fovy,zoomK,T,extra,ringOn]=k}}
const nav=makeNav(),rig=makeRigs(gl,[3,4]),floorOf=(x,z)=>onBridge(x,z)?bridgeY(z):Math.max(0,heightAt(x,z)),hour=()=>T<.15?'morning':T<.4?'midday':T<.57?'golden hour, with long warm light':T<.7?'sunset':T<.93?'night, with the moon out':'sunrise';
let zoomT=null;
const acts={};function act(owner,label,fn,prio=5){if(!label)delete acts[owner];else acts[owner]={label,fn,prio}}
function showAct(){let b=null;if(!friends.chatting&&!photo.on&&$('book').hidden&&$('paper').hidden)for(const k in acts)if(!b||acts[k].prio>b.prio)b=acts[k];const e=$('act');if(!b){if(!e.hidden)e.hidden=true}else{if(e.textContent!==b.label)e.textContent=b.label;e.hidden=false}e.on=b}
$('act').onclick=()=>$('act').on?.fn?.();
let back=null;const fade=v=>$('fade').style.opacity=v;
function go(id){if(place||api.moving)return;api.moving=true;friends.close();setTour(false);setFly(false);photo.mode(false);garden.closeTray();for(const i of['map','journal','fsheet','msheet','album','almanac','book','paper'])show(i,false);fade(1);setTimeout(()=>{back={x:P.x,z:P.z,yaw:P.yaw};sitting=null;place=places[id];const s=place.spawn;P.x=s[0];P.z=s[1];P.yaw=s[2];P.pitch=0;P.y=place.floor(P.x,P.z)+(place.eye||1.65);$('hud').classList.add('away');api.moving=false;secrets.arrive(id);fade(0)},520)}
function leave(now){if(!place)return;const f=()=>{const id=place.id;place.depart?.();place=null;sitting=null;$('hud').classList.remove('away');glass(0);let b=back;if(id==='shore')b={x:HID.shore[0]*.93,z:HID.shore[1]*.93,yaw:Math.PI*.75};if(id==='home'&&store.S.notes.homeAt){const[x,z,r]=store.S.notes.homeAt;b={x:x+Math.sin(r)*1.7,z:z+Math.cos(r)*1.7,yaw:Math.PI-r}}if(id==='plot')b={x:HID.gate[0]*.94,z:HID.gate[1]*.94,yaw:Math.PI*.85};P.x=b.x;P.z=b.z;P.yaw=b.yaw;P.pitch=0;move(0,0);P.y=floorAt()+1.65;for(const k in acts)delete acts[k]};if(now){f();return}fade(1);setTimeout(()=>{f();fade(0)},520)}
$('leave').onclick=()=>leave();
/* rain on the windscreen */
const gx=$('glass').getContext('2d'),beads=[];function glass(k,t){const c=$('glass');if(k<.02){if(!c.hidden)c.hidden=true;beads.length=0;return}if(c.hidden){c.hidden=false}const w=c.width=Math.round(W/2),h=c.height=Math.round(H/2);while(beads.length<90*k)beads.push([Math.random()*w,Math.random()*h*.62,1+Math.random()*2.6,0]);gx.clearRect(0,0,w,h);const wipe=(t*3.2)%TAU<.5;for(let i=beads.length-1;i>=0;i--){const b=beads[i];b[3]+=b[2]>2.6?.05:0;b[1]+=b[3];if(b[1]>h*.66||(wipe&&Math.random()<.2)){beads.splice(i,1);continue}gx.fillStyle='rgba(205,225,245,'+.34*k+')';gx.beginPath();gx.ellipse(b[0],b[1],b[2]*.8,b[2],0,0,TAU);gx.fill();gx.fillStyle='rgba(255,240,205,'+.55*k+')';gx.fillRect(b[0]-b[2]*.3,b[1]-b[2]*.4,1.2,1.2)}}
const busy=()=>!entered||extras_open()||friends.chatting||photo.on||!!place||!!cine||api.moving||['map','journal','fsheet','msheet','album','almanac','book','paper','polaroid','mdone','more','who_','games'].some(i=>!$(i).hidden);
const filmTex=()=>FILM,extras_open=()=>!!api.extras?.open;
const api={voice,musicTo,gl,P,store,act,herd,go,leave,fade,glass,busy,cineOff(){cine=null},get place(){return place},get cine(){return cine},set cine(v){cine=v},get sitting(){return sitting},stand(){sitting=null},sitAt(q){sitting={...q,t:0};P.pitch=clamp(P.pitch,-.2,.15)},idle:()=>(performance.now()-lastInput)/1000,speed:()=>speed,clock:()=>T,get riding(){return!!sitting?.row},moveKeys:()=>[fwd_,side_],labelVP:()=>lastVP,share_:null,hour:()=>T,setClock(v){T=v;target=null},hud:v=>show('hud',v),months:monthSheet,film(c){gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,filmTex());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c)},jump(x,z,yaw){setFly(false);sitting=null;P.x=x;P.z=z;P.yaw=yaw;P.pitch=0;move(0,0);P.y=floorAt()+1.65},ray(sx,sy){const ty=Math.tan(fovy*zoomK/2);return norm(add(cam.f,add(mul(cam.r,(sx/W*2-1)*ty*asp),mul(cam.u,(1-sy/H*2)*ty))))},picks:()=>picks,ring(x,z,ok){ringOn=x!==undefined&&!busy();if(!ringOn)return;api.C.ring.put(0,ok?mm(T3(x,.07,z),SC(1+.05*Math.sin(time*4))):SC(0));api.C.ring.put(1,ok?SC(0):T3(x,.07,z))},busyMission:()=>['lights','fest'].includes(missions.cur?.id),drip(x,y,z){for(let i=0;i<3;i++)sparks.push({x,y,z,vx:(Math.random()-.5)*.6,vy:.7+Math.random()*.6,vz:(Math.random()-.5)*.6,life:.6,g:4,c:[.85,.95,1],s:.05,t:3,f:1.2})},RIG:rig,R:rig,RIG:rig,nav,floorAt:(x,z)=>place?place.floor(x,z):floorOf(x,z),flying:()=>flying,fov:()=>fovy*zoomK,zoom:v=>zoomT=v,setTour,setFly,toast,babble,meow,purr,chime,sparkle,burst,toss,drop,firework,shutter,note,fanfare,tune,snapshot,goTo,entered:()=>entered,now:hour,zoneAt:(x,z)=>areaAt(x,z).n,
  party:v=>partyOn=v,beat:()=>(ac&&ac.state==='running'&&musicAt?ac.currentTime-musicAt:time)/(60/108),setTime:v=>target=v,duck:()=>[ducks[0].x,.2,ducks[0].z],duckTo:(x,z)=>duckGoal={x,z,t:time+9},bunnies:()=>buns};
const friends=makeFriends(api);api.F=friends;api.T=makeThings(api);api.C=makeCurios(api);api.sky_line=api.C.city;api.sfx=sfx;api.dig=()=>sfx.dig();api.splash=()=>sfx.splash();api.rustle=()=>sfx.leaf();
const garden=api.G=makeGarden(api),dark=api.dark=makeDarkroom(api);const nCol=colliders.length,places=api.PL=makePlaces(api);colliders.length=nCol;
const photo=api.photo=makeCamera(api);api.balloon=()=>missions.balloon();const missions=api.missions=makeMissions(api);const secrets=api.secrets=makeSecrets(api);api.journal=makeJournal(api);api.spark=o=>{if(sparks.length<700)sparks.push(o)};api.tall=(x,z)=>{let n=0;for(const f of flowers)if(Math.abs(f.x-x)<1.1&&Math.abs(f.z-z)<1.1)n++;return n};const moments=api.moments=makeMoments(api);const kitty=api.kitty=makeCat(api);const extras=api.extras=makeExtras(api),play=makePlay(api,extras);
for(const k of['bloom','bread','can','plush','rose','wilt','duck','off','lit'])api.T[k].low=true;

/* ---------- the loop ---------- */
let fwd_=0,side_=0,prev=performance.now(),acc=0,frames=0,hudT=0,zone='';
function frame(now){
  const raw=(now-prev)/1000,dt=Math.min(.05,raw);prev=now;time+=dt;
  if(target!==null){const was=T,gap=(target-T+1)%1;if(gap<.008){T=target;target=null}else T=(T+Math.min(gap,dt*(.04+gap*.9)))%1;if(T<was-.5)store.S.day++}
  else if(entered&&!place&&!cine){const t=T;T=(T+dt/480)%1;if(T<t)store.S.day++}
  let fwd=-joy.y+((keys.KeyW||keys.ArrowUp)?1:0)-((keys.KeyS||keys.ArrowDown)?1:0),side=joy.x+((keys.KeyD)?1:0)-((keys.KeyA)?1:0);
  P.yaw+=(((keys.ArrowRight||keys.KeyE)?1:0)-((keys.ArrowLeft||keys.KeyQ)?1:0))*dt*1.8;
  const mag=Math.hypot(fwd,side);if(mag>1){fwd/=mag;side/=mag}
  let walking=false;
  let talking=false;const E0=env();
  if(!place){friends.update(dt,time);missions.update(dt,time);garden.update(dt,time);talking=friends.focus(dt);friends.poseAll(dt)}
  secrets.update(dt,time,E0);moments.update(dt,time,E0);kitty.update(dt,time);fwd_=fwd;side_=side;extras.update(dt,time,E0);showAct();
  zoomK+=((cine?cine.zoom:zoomT??photo.zoom??1)-zoomK)*(1-Math.exp(-dt*6));
  if(cine){P.x=cine.x;P.y=cine.y;P.z=cine.z;P.yaw=cine.yaw;P.pitch=cine.pitch;zoomK=cine.zoom}
  if(sitting?.row){}else if(sitting){sitting.t+=dt;if((mag>.35||flying)&&sitting.t>.6){const s=sitting;sitting=null;P.x+=Math.sin(P.yaw)*.9;P.z-=Math.cos(P.yaw)*.9;move(0,0)}else{const k=1-Math.exp(-dt*3.2);P.x+=(sitting.x-P.x)*k;P.z+=(sitting.z-P.z)*k;P.y+=(sitting.y+(sitting.id==='boat'?api.bob||0:0)-P.y)*k;if(sitting.t<1.6&&look.id===null){const d=sitting.yaw-P.yaw;P.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*k;P.pitch+=(-.02-P.pitch)*k}}}
  if(tour&&mag>.15)setTour(false);
  if(cine||sitting){}
  else if(place?.fixed){P.x=place.spawn[0];P.z=place.spawn[1]}
  else if(talking){joy.x=joy.y=0;upDown=0}
  else if(tour){tourS=(tourS+dt*5.2)%TOUR.length;const i=tourS|0,a=TOUR[i],b=TOUR[(i+1)%TOUR.length],t=tourS-i,x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t),ease=1-Math.exp(-dt*2.2);
    P.x+=(x-P.x)*ease;P.z+=(z-P.z)*ease;const c=TOUR[(i+9)%TOUR.length];
    if(look.id===null){let d=Math.atan2(c[0]-P.x,P.z-c[1])+Math.sin(time*.23)*.45-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));P.yaw+=d*(1-Math.exp(-dt*1.1));P.pitch+=(.0-P.pitch)*dt*.5}walking=true}
  else if(mag>.03){const sp=(flying?11:(keys.ShiftLeft?8.5:5))*dt;const steps=Math.ceil(sp/.2);for(let i=0;i<steps;i++)move(fwd*sp/steps,side*sp/steps);walking=!flying}
  const floor=floorAt();
  if(talking||cine||sitting){}
  else if(place?.fixed)P.y=place.eye;
  else if(flying){P.y+=(upDown+(keys.Space?1:0)-(keys.KeyC?1:0))*dt*8;P.y=clamp(P.y,floor+1,48)}
  else{const goal=floor+1.65+(walking?Math.sin(time*9)*.028:0);P.y+=(goal-P.y)*(1-Math.exp(-dt*(P.y>goal+1?3:12)));if(P.y<goal+1)move(0,0)}
  {const v=Math.hypot(P.x-lastP[0],P.z-lastP[1])/Math.max(dt,.001);lastP=[P.x,P.z];speed+=(Math.min(v,20)-speed)*(1-Math.exp(-dt*6))}
  if(place?.exit&&!sitting&&!cine&&Math.hypot(P.x-place.exit[0],P.z-place.exit[1])<place.exit[2]&&place.age>4)leave();
  if(place&&sitting)place.age+=0;
  const E=photo.on&&(store.S.cam||photo.look)?dark.develop(()=>paint(dt),cv.width,cv.height,time):paint(dt);friends.labels(lastVP,W,H);kitty.label(lastVP,W,H);extras.label(lastVP,W,H);missions.mark(lastVP,W,H);
  if(entered){soundscape(E,walking);
    if(now>hudT){hudT=now+90;const a=place?{shore:'Paladin Strait',home:'Home',drive:'Past midnight',tea:'Tea house',hill:'',plot:''}[place.id]:flying&&P.y>14?'Above the garden':areaAt(P.x,P.z).n;if(a!==zone){zone=a;$('zone').textContent=a}drawMap($('mini').firstElementChild,false)}}
  if(raw<.25){acc+=raw;frames++}if(frames>=90){const avg=acc/frames;acc=frames=0;if(avg>1/40&&!gfx.lock&&(gfx.tier>0||quality>.6)){/* give up the costly extras first, sharpness last */if(gfx.tier>0)gfx.tier--;else{quality*=.84;resize()}}else if(avg<1/55&&quality<1){quality=Math.min(1,quality*1.1);resize()}}
  requestAnimationFrame(frame);
}

/* ---------- start ---------- */
const boot=d=>{
  if(d&&typeof d.x==='number'){P.x=d.x;P.z=d.z;P.yaw=d.yaw;P.pitch=d.pitch;T=d.T}
  if(d&&d.in){enter();soundOn=false;$('sound').classList.remove('on')}
  $('enter').disabled=false;$('enter').textContent='Open the gate';
  requestAnimationFrame(t=>{prev=t;frame(t)});
};
window.claude?.hot?.snapshot?.(()=>({x:P.x,z:P.z,yaw:P.yaw,pitch:P.pitch,T,in:entered}));
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
window.garden={P,play,gfx,extras,moments,kitty,garden,secrets,places,dark,store,acts,get place(){return place},get cine(){return cine},friends,missions,photo,api,rig,step(dt){time+=dt;if(!place){friends.update(dt,time);missions.update(dt,time);garden.update(dt,time);friends.poseAll(dt)}secrets.update(dt,time,env());extras.update(dt,time,env());moments.update(dt,time,env());showAct()},set time(v){T=v},get info(){return{quality,flowers:flowers.length,cells:cells.size,trees:TREES.length}},goTo,setFly,move};
}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
setTimeout(()=>{try{build()}catch(e){console.error(e);fail('Something went wrong while growing the garden: '+e.message)}},60);
})();
