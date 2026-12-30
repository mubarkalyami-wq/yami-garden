'use strict';
/* The friends: jointed storybook figures with painted faces and clothes. Each one faces +z.
   Joints: 0 body, 1 head, 2-3 left arm, 4-5 right arm, 6-7 left leg, 8-9 right leg, 10-13 things they carry. */
const BONES=14,FACES=10,CLOTHS=5;
const catmull=(p,t)=>{const n=p.length-1,k=clamp(t,0,1)*n,i=Math.min(n-1,Math.floor(k)),f=k-i,a=p[Math.max(0,i-1)],b=p[i],d=p[i+1],e=p[Math.min(n,i+2)],o=[];
  for(let j=0;j<b.length;j++)o.push(.5*(2*b[j]+(d[j]-a[j])*f+(2*a[j]-5*b[j]+4*d[j]-e[j])*f*f+(3*b[j]-a[j]-3*d[j]+e[j])*f*f*f));return o};
class Fig{
  constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.t=[];this.bone=0;this.sw=0;this.glow=0;this.ink=1}
  v(p,n,c,t){const g=x=>typeof x==='function'?x(p):x;this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2]);
    this.m.push(g(this.bone),g(this.sw),this.glow,g(this.ink));if(t)this.t.push(t[0],t[1],t[2]);else this.t.push(0,0,0)}
  tri(a,b,c){const g=cross(sub(b[0],a[0]),sub(c[0],a[0]));if(Math.hypot(g[0],g[1],g[2])<1e-10)return;
    if(dot(g,add(add(a[1],b[1]),c[1]))<0){const q=b;b=c;c=q}this.v(...a);this.v(...b);this.v(...c)}
  grid(G){for(let j=1;j<G.length;j++)for(let i=1;i<G[j].length;i++){const a=G[j-1][i-1],b=G[j-1][i],c=G[j][i],d=G[j][i-1];this.tri(a,b,c);this.tri(a,c,d)}}
  /* any smooth surface f(u,v); normals come from its slopes */
  surf(f,nu,nv,o={}){if(Fig.q<1){nu=Math.max(8,nu*Fig.q|0);nv=Math.max(3,nv*Fig.q|0)}const e=1e-3,P=[],N=[];let sign=0;
    for(let j=0;j<=nv;j++){const v=j/nv,r=[],q=[];let cx=0,cy=0,cz=0;for(let i=0;i<=nu;i++){const p=f(i/nu,v);r.push(p);if(i<nu){cx+=p[0]/nu;cy+=p[1]/nu;cz+=p[2]/nu}}
      for(let i=0;i<=nu;i++){const u=i/nu,vv=clamp(v,.004,.996),n=cross(sub(f(u+e,vv),f(u-e,vv)),sub(f(u,Math.min(1,vv+e)),f(u,Math.max(0,vv-e))));q.push(norm(n));sign+=dot(norm(n),[r[i][0]-cx,r[i][1]-cy,r[i][2]-cz])}
      P.push(r);N.push(q)}
    const s=(o.sign??1)*(sign<0?-1:1);
    this.grid(P.map((r,j)=>r.map((p,i)=>[p,mul(N[j][i],s),typeof o.col==='function'?o.col(i/nu,j/nv,p):o.col,o.uv?o.uv(i/nu,j/nv,p):null])))}
  ball(c,r,col,o={}){const nu=Math.max(4,(o.nu||12)*Fig.q|0),nv=Math.max(3,(o.nv||8)*Fig.q|0),G=[];for(let j=0;j<=nv;j++){const t=j/nv*Math.PI,row=[];for(let i=0;i<=nu;i++){const a=i/nu*TAU,d=[Math.sin(t)*Math.sin(a),Math.cos(t),Math.sin(t)*Math.cos(a)];
      row.push([[c[0]+d[0]*r[0],c[1]+d[1]*r[1],c[2]+d[2]*r[2]],norm([d[0]/r[0],d[1]/r[1],d[2]/r[2]]),o.low?mixc(o.low,col,clamp(d[1]*.8+.6,0,1)):col])}G.push(row)}this.grid(G)}
  /* a soft tube along points; u=.5 is the side that looks towards ref */
  sweep(pts,rad,o={}){const n=Math.max(1,Math.round((o.n||8)*(Fig.q<1?.65:1))),s=Fig.q<1?Math.max(3,(o.sides||7)*.65|0):o.sides||7,flat=o.flat??1,G=[],R=typeof rad==='function'?rad:()=>rad;
    for(let j=0;j<=n;j++){const t=j/n,p=catmull(pts,t),T=norm(sub(catmull(pts,Math.min(1,t+.02)),catmull(pts,Math.max(0,t-.02))));
      let N=typeof o.ref==='function'?o.ref(p,t):o.ref||[0,0,1];N=norm(sub(N,mul(T,dot(N,T))));const B=cross(T,N),r=R(t),row=[],cc=typeof o.col==='function'?o.col(t,p):o.col;
      for(let i=0;i<=s;i++){const a=(i/s-.5)*TAU+Math.PI/2,x=Math.cos(a),y=Math.sin(a);row.push([[p[0]+(B[0]*x+N[0]*y*flat)*r,p[1]+(B[1]*x+N[1]*y*flat)*r,p[2]+(B[2]*x+N[2]*y*flat)*r],
        norm([B[0]*x*flat+N[0]*y,B[1]*x*flat+N[1]*y,B[2]*x*flat+N[2]*y]),cc,o.uv?o.uv(i/s,t):null])}G.push(row)}this.grid(G)}
  box(c,s,col,o={}){const[x,y,z]=c,[a,b,d]=s.map(q=>q/2),F=[[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[1,0,0],[0,1,0]],[[1,0,0],[0,0,1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,1]],[[0,-1,0],[1,0,0],[0,0,1]]];
    for(const[n,u,v]of F){const P=(i,j)=>[x+(n[0]+u[0]*i+v[0]*j)*a,y+(n[1]+u[1]*i+v[1]*j)*b,z+(n[2]+u[2]*i+v[2]*j)*d],m=norm(add(n,mul([0,0,0],0))),k=(i,j)=>[P(i,j),m,col];this.tri(k(-1,-1),k(1,-1),k(1,1));this.tri(k(-1,-1),k(1,1),k(-1,1))}}
  leaf(pts,w,col,o={}){this.sweep(pts,t=>w*Math.sin(Math.PI*clamp(.12+t*.88,0,1))**.7,{flat:.12,sides:7,n:6,col,...o})}
}
Fig.q=1;
const clothUV=(cell,region,u,v)=>[((cell%2)+.006+u*.988)/2,((cell>>1)+(region+.012+clamp(v,0,1)*.976)*.5)/CLOTHS,2];

const PEOPLE=(()=>{
const c=hex,mx=mixc,INK=[.16,.08,.09],dk=(a,t=.2)=>mx(a,INK,t),lt=(a,t=.2)=>mx(a,[1,.98,.92],t),css=(a,al=1)=>`rgba(${a.map(v=>Math.round(clamp(v,0,1)*255)).join(',')},${al})`;
const W=c('#fdf8ec'),GOLD=c('#e9bd52');
const dir=(az,pol)=>[Math.sin(pol)*Math.sin(az),Math.cos(pol),Math.sin(pol)*Math.cos(az)];

/* ---------- head and hair ---------- */
function skull(h){const q=h.kid2?2.3:h.sq||2.2;return d=>{const lo=Math.min(.995,Math.max(0,-d[1])),w=(1-lo**q)**(1/(q*.8))/Math.sqrt(1-lo*lo)*(1-h.jaw*lo**2)*(1+h.cheek*Math.exp(-(((lo-.45)/.25)**2))),zq=h.kid2?2.55:2.95,z=d[2]>0?(1-lo**zq)**(1/zq)/Math.sqrt(1-lo*lo)*(1-(h.kid2?.1:.13)*lo**2)+(h.kid2?.03:.055)*Math.exp(-(((lo-.86)/.1)**2)):1.06-.36*lo**1.3;
  return[h.c[0]+d[0]*h.w*w,h.c[1]+d[1]*h.h*(d[1]<0?h.chin||1:1),h.c[2]+d[2]*h.d*z]}}
function head(g,h){if(clay(g,'head',{}))return;const S=skull(h),k=h.h/.145,kid=h.kid2;g.bone=1;const n0=g.n.length,be=c('#2f211c');
  g.surf((u,v)=>S(dir((u-.5)*TAU,lerp(.02,3.12,v))),64,40,{col:h.beard?(u,v)=>{const a=Math.abs(u-.5)*TAU,p=lerp(.02,3.12,v);return a<1.78&&(p>2.5||a>1.3&&p>1.62+.5*smooth(1.62,1.78,a))?be:h.skin}:h.skin,uv:(u,v)=>{const d=dir((u-.5)*TAU,lerp(.02,3.12,v)),X=d[0]/2.1+.5,Y=(.62-d[1])/1.6,on=d[2]>.03&&Y>0&&Y<1;return[clamp(X,.004,.996)/6,(h.row+clamp(Y,.004,.996))/FACES,on?1:0]}});
  for(let i=n0;i<g.n.length;i+=3){const f=smooth(-.35,.3,g.n[i+2]),q=norm([g.n[i]*lerp(1,.62,f),lerp(g.n[i+1],g.n[i+1]*.3+.3,f),g.n[i+2]+.5*f]);g.n[i]=q[0];g.n[i+1]=q[1];g.n[i+2]=q[2]}
  /* the nose stands out from the side, and nearly disappears from the front */
  {const n1=g.n.length,b=S(dir(0,Math.acos(h.beard?.02:-.02))),t=S(dir(0,Math.acos(h.beard?-.3:kid?-.27:-.29))),z=(h.beard?.019:kid?.006:.0115)*k,w=(h.beard?.0135:kid?.0085:.0095)*k;g.ink=h.beard?.55:kid?.2:.4;
   g.sweep([[0,b[1],b[2]-.008*k],[0,lerp(b[1],t[1],.55),lerp(b[2],t[2],.55)+z*.42],[0,t[1]+.002*k,t[2]+z-.004*k]],q=>w*(.5+.5*q),{col:h.skin,n:8,sides:12});g.ball([0,t[1],t[2]+z-w*.75],[w*1.12,w*.95,w*1.15],h.skin,{nu:14,nv:10});
   if(h.beard)for(const s of[-1,1])g.ball([s*w*.95,t[1]-.002*k,t[2]+z*.25],[w*.62,w*.6,w*.8],h.skin,{nu:10,nv:7});g.ink=1;
   for(let i=n1;i<g.n.length;i+=3)g.m[i/3*4+3]*=1-smooth(.25,.6,Math.abs(g.n[i]));
   for(let i=n1;i<g.n.length;i+=3){const q=norm([g.n[i]*.45,g.n[i+1]*.3+.34,Math.abs(g.n[i+2])*.6+.7]);g.n[i]=q[0];g.n[i+1]=q[1];g.n[i+2]=q[2]}}
  for(const s of[-1,1]){const e=S(dir(s*1.62,Math.acos(-.14))),E=h.beard?.8:1,p=[e[0]+s*.004*k,e[1],e[2]-.004*k];g.ball(p,[.0165*k*E,.0345*k*E,.0235*k*E],h.skin,{nu:16,nv:12,low:dk(h.skin,.05)});g.ink=0;g.ball(add(p,[s*.0095*k,.003*k,.006*k]),[.0085*k*E,.0225*k*E,.0135*k*E],mx(h.skin,c('#a2523a'),.5),{nu:12,nv:9});g.ball(add(p,[s*.0125*k,-.002*k,.0045*k]),[.0075*k*E,.0155*k*E,.0095*k*E],h.skin,{nu:10,nv:8});g.ink=1;
    if(h.ring){g.ink=.3;g.ball(add(p,[s*.008*k,-.037*k,.004*k]),[.0055*k,.0055*k,.0055*k],GOLD,{nu:8,nv:6});g.ink=1}}
}
/* hair is a soft cap plus many painted-looking locks */
function hairdo(g,h,col){const S=skull(h),hi=mx(col,c('#d59a6c'),.26),lo=dk(col,.26);
  const at=(az,pol,up)=>{const p=S(dir(az,pol));return add(h.c,mul(sub(p,h.c),1+up))},ref=p=>sub(p,h.c);
  const shine=t=>mx(col,hi,smooth(.22,.27,t)*smooth(.46,.4,t)*.5);
  /* hair falls in clumps: where each one starts, how far down it reaches, how light it is */
  const CL=(()=>{const R=rng(Math.round(h.w*900)+(h.row||0)*37+5),e=[];let a=-Math.PI;while(a<Math.PI-.12){const w=.15+R()*.17;e.push([a,w,R(),R()]);a+=w}e[e.length-1][1]=Math.PI-e[e.length-1][0];return e})();
  const clump=az=>{const a=Math.atan2(Math.sin(az),Math.cos(az));let q=CL[CL.length-1];for(const e of CL)if(a>=e[0]&&a<e[0]+e[1]){q=e;break}const s=clamp((a-q[0])/q[1]*2-1,-1,1);return{s,k:Math.sqrt(Math.max(0,1-Math.abs(s)**2.6)),len:q[2],tone:q[3]}};
  return{at,ref,
    cap(line,th=.085,low=1){g.bone=1;g.surf((u,v)=>{const az=(u-.5)*TAU;return at(az,Math.max(.001,line(az)*v),th*(1-v**9)-.014*v**9)},48,16,{col:(u,v)=>mx(col,lo,v>.86?.5*low:0)})},
    shell(a0,a1,line,o={}){g.bone=1;const full=a1-a0>TAU-.01,N=o.notch||[],th=o.th??.12,fl=o.flare||0,L=az=>{let l=line(az);for(const[a,d,w]of N){const q=Math.abs(Math.atan2(Math.sin(az-a),Math.cos(az-a)));l-=d*Math.exp(-q/w)}const q=clump(az);return l+(o.drop?0:(.085+.05*q.len)*(q.k-.62)*(o.tip??1))},
        dent=az=>{let k=0;for(const[a,d,w]of N){const q=Math.abs(Math.atan2(Math.sin(az-a),Math.cos(az-a)));k+=Math.exp(-((q/(w*.9))**2))}return Math.min(1,k)};
      g.surf((u,v)=>{const az=lerp(a0,a1,u),l=Math.max(.02,L(az)),e=Math.max(full?0:Math.abs(2*u-1)**26,v**16),vv=v**.9;
        if(o.drop){const C_=clump(az),D=o.drop(az)-dent(az)*(o.dd??.05)+.045*(C_.k-.7)+.02*(C_.len-.5),k=vv*2.1,rg=.013*(C_.k-.55);if(k>1){const p=at(az,1.55,th+rg*2),t=(k-1)/1.1,x=p[0]-h.c[0],z=p[2]-h.c[2],m=(1+(o.out||0)*Math.sin(t*2.4)+rg*3*t)*(1-e*.3);return[h.c[0]+x*m,p[1]-D*t,h.c[2]+z*m-(o.back||0)*t]}return at(az,Math.max(.001,1.55*k),(th+.01+rg*2*smooth(.15,.8,k))*(1-e)-.02*e-dent(az)*.02*k)}
        const pol=Math.max(.001,l*vv);return at(az,pol,(th+fl*smooth(1.15,2.2,pol)-dent(az)*.035*smooth(.35,.9,v)+.042*(clump(az).k-.6)*smooth(.1,.55,v))*(1-e)-.02*e)},(o.nu||96)*1.3|0,Math.min(o.nv||20,16),{col:(u,v)=>{const q=clump(lerp(a0,a1,u)),b=(q.len-.5)*.07,band=smooth(.27+b,.33+b,v)*smooth(.5+b,.42+b,v)*q.k;return mx(mx(mx(col,hi,.1+.2*q.tone),hi,o.shine===0?0:band*.62),lo,Math.max(smooth(.72,1,v)*.34,(1-q.k)*.75*smooth(.08,.3,v)))}});
      const line2=(az,p0,p1,up,w,cc,lean=.05)=>{g.ink=0;g.sweep([[0],[.33],[.66],[1]].map(([t])=>at(az+lean*(t-1)*Math.sign(az||1),lerp(p0,p1,t),(th+fl*smooth(1.15,2.2,lerp(p0,p1,t)))*(1-Math.max(0,t-.8)*.5)+up)),t=>w*Math.sin(Math.PI*clamp(.08+t*.86,0,1))+.0003,{ref,flat:.5,col:cc,n:12,sides:5});g.ink=1};
      if(o.str!==0){for(const[a,d]of N){const l=o.drop?1.5:L(a);line2(a,l*.42,l*1.02,.004,.0021,dk(col,.62));}for(const[a,p]of o.lights||[[-.75,.42],[-.45,.36],[-.12,.4],[.3,.35],[.62,.42]])line2(a,p,p+.24,.003,.0034,mx(col,hi,.75),0)}},
    lock(pts,w,o={}){g.bone=1;const P=pts.map(q=>q.length===3&&!o.raw?at(...q):q);
      g.sweep(P,t=>w*(o.blunt?Math.min(1,.5+t*2.4)*(1-.35*t):o.fat?Math.min(1,.45+t*1.5)*Math.sqrt(Math.max(0,1-Math.max(0,(t-.45)/.55)**2.2)):Math.min(1,.55+t*1.2)*(1-Math.max(0,(t-.42)/.58)**1.7))+.0005,{ref:o.ref||ref,flat:o.flat??.42,sides:o.sides||10,n:o.n||10,col:o.dark?t=>mx(col,lo,.5):o.plain?t=>mx(col,lo,o.low?t*.35:0):t=>mx(shine(t),lo,o.low?t*.35:0)});
      /* a bunch is several locks lying side by side, each with its own tip */
      if(o.fat){const T_=[0,.25,.5,.75,.95],m=6,env=t=>Math.min(1,.45+t*1.5)*Math.sqrt(Math.max(0,1-Math.max(0,(t-.45)/.55)**2.2));for(let i=0;i<m;i++){const a=(i+.5)/m*TAU,L=.94+.13*((i*5%6)/6),tw=.5;const pts_=T_.map(t=>{const p=catmull(P,Math.min(1,t)),d=norm(sub(catmull(P,Math.min(1,t+.03)),catmull(P,Math.max(0,t-.03))));let n=typeof o.ref==='function'?o.ref(p,t):o.ref||ref(p);n=norm(sub(n,mul(d,dot(n,d))));const b=cross(d,n),q=a+tw*t,r=w*env(t)*.6;return add(add(p,mul(d,(t>.7?(t-.7)*w*1.5*(L-.9)*8:0))),add(mul(b,Math.cos(q)*r),mul(n,Math.sin(q)*r*(o.flat??.42)))) });
          g.sweep(pts_,t=>w*.5*env(t*.93)*(1-Math.max(0,(t-.72)/.28)**1.6)+.0004,{ref:o.ref||ref,flat:.82,sides:6,n:9,col:t=>mx(mx(col,hi,.08+.24*((i*5%6)/6)+.45*smooth(.2,.32,t)*smooth(.55,.42,t)),lo,.5*smooth(.65,1,t)+.35*smooth(.15,0,t))})}}},
    tuft(p,r){g.ball(p,r,mx(col,hi,.2),{low:lo})}}}
const hairline=(front,side,back)=>az=>{const a=Math.abs(az);return a<.7?front:a<1.35?lerp(front,side,smooth(.7,1.35,a)):lerp(side,back,smooth(1.35,3,a))};
function bow(g,p,s,col,tilt=0,ref=[0,0,1]){const ct=Math.cos(tilt),st=Math.sin(tilt),q=(x,y,z)=>[p[0]+(x*ct-y*st)*s,p[1]+(x*st+y*ct)*s,p[2]+z*s];
  for(const d of[-1,1]){g.sweep([q(0,0,0),q(d*.55,.38,.1),q(d*1.05,.2,.02),q(d*.95,-.28,.02),q(d*.5,-.22,.12),q(0,0,.02)],t=>s*(.16+.14*Math.sin(t*Math.PI)),{col,ref,flat:.5,n:16,sides:10});g.leaf([q(0,-.05,0),q(d*.34,-.55,.06),q(d*.52,-1.05,.02)],s*.22,dk(col,.06),{ref})}
  g.ball(q(0,0,.12),[s*.19,s*.2,s*.16],dk(col,.1),{nu:8,nv:6})}

/* ---------- body parts ---------- */
/* what Blender sculpts (art/folk.py) is only noted down here: tops, arms, legs, heads and shoes */
const clay=(g,kind,o)=>!!g.clay&&(g.clay.push([kind,o]),true);
function garment(g,list,o){if((o.cell!==undefined&&!(o.region&&o.ruf)||o.a0)&&clay(g,o.a0?'jacket':o.region?'hips':'top',{list,...o,col:o.a0?o.col(0,0):0}))return;const y0=o.y0??list[0][0],y1=o.y1??list[list.length-1][0],a0=o.a0??0,a1=o.a1??1,e=o.sq??.9;
  g.surf((u,v)=>{const q=catmull(list,v),a=(lerp(a0,a1,u)-.5)*TAU,s=Math.sin(a),k=Math.cos(a),w=o.ruf?1+o.ruf*v**3*Math.sin(a*o.rn):1;
    return[Math.sign(s)*Math.abs(s)**e*q[1]*w,q[0]+(o.dip?o.dip(a,v):0),Math.sign(k)*Math.abs(k)**e*q[2]*w+(q[3]||0)]},o.nu||28,o.nv||12,
    {col:o.col||W,sign:o.sign,uv:o.cell===undefined?null:(u,v,p)=>clothUV(o.cell,o.region||0,lerp(a0,a1,u),(y0-p[1])/(y0-y1))})}
const jointed=(b,y,s=.045)=>p=>b+.998*smooth(y+s,y-s,p[1]);
function hand(g,s,w,k,skin,o={}){const q=(x,y,z)=>[w[0]+s*x*k,w[1]+y*k,w[2]+z*k];g.ball(q(-.002,-.036,.002),[.0155*k,.037*k,.029*k],skin,{nu:10,nv:7});
  g.sweep([q(0,-.02,.02),q(-.005,-.042,.04),q(-.01,-.066,.044)],t=>.0098*k*(1-.25*t),{col:skin,sides:6,n:4});g.ball(q(-.01,-.067,.044),[.0078*k,.009*k,.0078*k],skin,{nu:6,nv:5});
  if(o.peace){for(let i=0;i<4;i++){const z=.021-i*.0142,L=[.05,.056,.052,.042][i],curl=i>1,sp=i===0?.024:i===1?-.012:0;
    const P=curl?[q(-.002,-.058,z),q(-.012,-.078,z),q(-.024,-.066,z)]:[q(-.001,-.058,z),q(-.005,-.058-L*.55,z+sp*.5),q(-.003,-.058-L,z+sp)];g.sweep(P,t=>.0098*k*(1-.2*t),{col:skin,sides:7,n:4});g.ball(P[2],[.008*k,.0086*k,.008*k],skin,{nu:7,nv:5})}return}
  if(k>.8){for(let i=0;i<4;i++){const z=.0205-i*.0136,L=[.046,.053,.049,.038][i];g.sweep([q(0,-.05,z),q(-.004,-.058-L*.45,z*.96),q(-.015,-.058-L*.95,z*.88)],t=>.0098*k*(1-.22*t),{col:skin,sides:9,n:6});g.ball(q(-.015,-.058-L*.95,z*.88),[.0077*k,.0083*k,.0077*k],skin,{nu:9,nv:7});if(o.nail){g.ink=0;g.ball(q(-.0125,-.06-L*.97,z*.88),[.0062*k,.0072*k,.0052*k],o.nail,{nu:7,nv:5});g.ink=1}}return}
  g.sweep([q(0,-.034,0),q(-.004,-.066,.001),q(-.013,-.094,.002),q(-.02,-.108,.002)],t=>.029*k*(1-t*.2)*Math.sqrt(1-Math.max(0,t-.62)**2/.1445),{ref:[s,0,0],flat:.48,col:skin,sides:10,n:9});
  if(o.nail){g.ink=0;for(let i=0;i<4;i++)g.ball(q(-.012,-.1+Math.abs(i-1.3)*.004,.019-i*.0125),[.007*k,.0075*k,.0055*k],o.nail,{nu:6,nv:5});g.ink=1}}
/* arms hang straight down in the drawing; the joints do the rest */
function arm(g,s,r,o){if(clay(g,'arm',{s,...o,col:Array.from({length:41},(_,i)=>typeof o.col==='function'?o.col(i/40):o.col)}))return;const b=s>0?2:4,x=s*r.sh[0],y=r.sh[1],bend=jointed(b,r.el),k=r.k,R=o.r||[.043,.037,.03,.024];
  g.bone=bend;const wr=r.wr,cut=o.cut??wr;
  const rad=q=>{const t=clamp((y-q)/(y-wr),0,1);return catmull(R.map(v=>[v]),t)[0]};
  if(cut>wr)g.sweep([[x,cut+.04,0],[x,(cut+wr)/2,0],[x,wr-.01,0]],t=>rad(lerp(cut+.04,wr,t)),{col:o.skin,n:9,sides:9});
  const Q=o.sleeve||R,srad=t=>catmull(Q.map(v=>[v]),t)[0];
  g.sweep([[x*.955,y+.002*k,0],[x,lerp(y,cut,.4),0],[x,cut,0]],srad,{col:o.col?t=>typeof o.col==='function'?o.col(t):o.col:W,n:o.n||12,sides:11});
  g.bone=b;g.ball([x*.95,y-.008*k,0],[Q[0]*1.03,Q[0]*1.0,Q[0]*1.05],typeof o.col==='function'?o.col(0):o.col,{nu:12,nv:8});
  if(o.cuff){g.bone=bend;g.sweep([[x,cut+.014*k,0],[x,cut-.006*k,0]],srad(1)*1.09,{col:o.cuff,n:2,sides:11})}
  g.bone=b+1;hand(g,s,[x,wr,0],o.hk||k*(k<.8?1.18:1),o.skin,o)}
function leg(g,s,r,o){if(clay(g,'leg',{s,...o}))return;const b=s>0?6:8,x=s*r.hip[0],y=r.hip[1],R=o.r;g.bone=jointed(b,r.kn);const bot=o.bot??.05;
  g.sweep([[x,y+.02,0],[x*(o.in??1),r.kn,.002],[x*(o.in??1),bot,0]],t=>catmull(R.map(v=>[v]),t)[0],{col:o.col||W,n:14,sides:12,uv:o.cell===undefined?null:(u,t)=>clothUV(o.cell,1,u*.49+(s>0?.505:.005),t)})}
function shoe(g,s,r,o){if(clay(g,'shoe',{s,...o}))return;g.bone=s>0?7:9;const x=s*r.hip[0]*(o.in??1),k=o.k||1,h=o.h||.034;
  g.surf((u,v)=>{const a=u*TAU,t=v*Math.PI/2,l=Math.sin(t),z=Math.cos(a),w=z>0?1:.86;return[x+Math.sin(a)*l*.043*k*w,h*.45+Math.cos(t)*h*(1.1+.9*Math.max(0,-z*l+.35)),.022*k+z*l*(z>0?.098:.07)*k]},24,9,{col:o.col});
  g.surf((u,v)=>{const a=u*TAU,z=Math.cos(a),w=z>0?1:.86,q=v<.5?1:1-(v-.5)*2;return[x+Math.sin(a)*.0465*k*w*q,v<.5?lerp(h*.62,.003,v*2):.002,.022*k+z*(z>0?.103:.075)*k*q]},24,4,{col:o.sole});
  if(o.lace){g.ink=.35;for(let i=0;i<4;i++){const z=(.034+i*.0135)*k,y=h*(1.62-i*.13);g.sweep([[x-.017*k,y-.006*k,z],[x,y+.0035*k,z+.003*k],[x+.017*k,y-.006*k,z+(i%2?.004:-.004)*k]],.0032*k,{col:o.lace,n:5,sides:6})}for(const q of[-1,1])g.sweep([[x,h*1.66,.03*k],[x+q*.016*k,h*1.78,.03*k],[x+q*.026*k,h*1.42,.042*k]],.0026*k,{col:o.lace,n:7,sides:5});g.ink=1}}

/* ---------- the painted faces: 6 expressions for each friend ---------- */
const LOOK={};
function paintFaces(){const S=320,cv=document.createElement('canvas');cv.width=S*6;cv.height=S*FACES;const x=cv.getContext('2d');x.lineCap=x.lineJoin='round';
  for(const f of Object.values(LOOK))for(let e=0;e<6;e++){x.save();x.beginPath();x.rect(e*S,f.row*S,S,S);x.clip();x.translate((e+.5)*S,f.row*S+.62*S/1.6);x.scale(S/2.1,S/1.6);face(x,f,e);x.restore()}return cv}
/* a model-sheet face: small clear eyes with real whites, strong brows, a drawn nose, one clean line for the mouth.
   Across, 1 is the side of the head; down, 1 is the chin. */
/* the face from the model sheet: across, the paint wraps round the head to the ears; down, 1 is the chin */
function sheetFace(x,f,e){const ink='#241816',skin=css(f.skin),beard='#33241f',line='#7d4a2c',wow=e===4,shut=e===1,grin=e===2;
  /* beard and moustache in one piece, a little ragged along the cheek */
  const cheek=s=>[[1.06,-.17],[.845,-.17],[.85,.02],[.86,.18],[.81,.34],[.72,.455],[.61,.5],[.52,.485],[.44,.42],[.34,.365],[.2,.33],[.06,.335],[0,.355]].map(p=>[p[0]*s,p[1]]);
  const R=rng(9),edge=(pts,rag)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(rag&&i>1&&i<9)for(let k=1;k<9;k++){const t=k/9,d=(k%2?-1:.4)*.0085*(.5+R());x.lineTo(lerp(a[0],b[0],t)-Math.sign(a[0]||b[0])*(k%2?.006:0),lerp(a[1],b[1],t)+d)}x.lineTo(b[0],b[1])}};
  const soft=x.createLinearGradient(0,-.165,0,.04);soft.addColorStop(0,beard+'00');soft.addColorStop(1,beard);x.fillStyle=soft;x.beginPath();const L=cheek(-1),Q=cheek(1).reverse();x.moveTo(...L[0]);edge(L,true);edge(Q,false);x.lineTo(1.06,1.1);x.lineTo(-1.06,1.1);x.closePath();x.fill();
  /* clear skin round the mouth, with the small tuft under the lip */
  const drop=grin?.05:0;x.fillStyle=skin;x.beginPath();x.moveTo(-.37,.5);x.quadraticCurveTo(-.2,.452,0,.468);x.quadraticCurveTo(.2,.452,.37,.5);x.quadraticCurveTo(.405,.57,.36,.63+drop);x.quadraticCurveTo(.3,.7+drop,.17,.705+drop);x.lineTo(.115,.665+drop);x.quadraticCurveTo(0,.635+drop,-.115,.665+drop);x.lineTo(-.17,.705+drop);x.quadraticCurveTo(-.3,.7+drop,-.36,.63+drop);x.quadraticCurveTo(-.405,.57,-.37,.5);x.fill();
  /* mouth */
  const my=.545;x.lineCap='round';
  if(grin||e===3){const w=grin?.29:.17,h=grin?.115:.085;x.beginPath();x.moveTo(-w,my-.035);x.quadraticCurveTo(0,my+.0,w,my-.035);x.bezierCurveTo(w*.95,my+h*.7,w*.5,my+h,0,my+h);x.bezierCurveTo(-w*.5,my+h,-w*.95,my+h*.7,-w,my-.035);x.closePath();x.fillStyle='#7a322b';x.fill();x.save();x.clip();x.fillStyle='#fffaf0';x.beginPath();x.moveTo(-w,my-.05);x.lineTo(w,my-.05);x.lineTo(w*.92,my+h*(grin?.42:.2));x.quadraticCurveTo(0,my+h*(grin?.62:.4),-w*.92,my+h*(grin?.42:.2));x.fill();x.restore();x.strokeStyle='#4a221a';x.lineWidth=.018;x.stroke();
    if(grin){x.lineWidth=.016;for(const s of[-1,1]){x.beginPath();x.moveTo(s*w*.97,my-.058);x.quadraticCurveTo(s*w*1.12,my-.035,s*w*1.02,my+.0);x.stroke()}}}
  else if(wow){x.fillStyle='#7a322b';x.strokeStyle='#4a221a';x.lineWidth=.016;x.beginPath();x.ellipse(0,my+.03,.075,.058,0,0,TAU);x.fill();x.stroke()}
  else{x.strokeStyle='#5b2c1e';x.lineWidth=.02;x.beginPath();x.moveTo(-.235,my-.022);x.bezierCurveTo(-.1,my+.034,.1,my+.034,.235,my-.022);x.stroke();x.lineWidth=.014;for(const s of[-1,1]){x.beginPath();x.moveTo(s*.235,my-.04);x.quadraticCurveTo(s*.262,my-.022,s*.24,my-.004);x.stroke()}x.strokeStyle='rgba(125,74,44,.55)';x.beginPath();x.moveTo(-.075,my+.068);x.quadraticCurveTo(0,my+.084,.075,my+.068);x.stroke()}
  /* eyes: almond whites, a tall dark iris, one thick upper lid */
  const ex=.315,ey=-.03,w=.172,h=wow?.156:.134;
  for(const s of[-1,1]){x.save();x.translate(s*ex,ey);x.scale(s,1);const wink=e===5&&s<0;
    if(shut||grin&&false||wink){x.strokeStyle=ink;x.lineWidth=.034;x.beginPath();if(wink){x.moveTo(-w,.03);x.quadraticCurveTo(0,-.085,w*1.05,.028)}else{x.moveTo(-w,.0);x.quadraticCurveTo(0,.075,w*1.05,-.004)}x.stroke();x.restore();continue}
    const up=grin?.86:1,lo=grin?.62:1,shape=()=>{x.beginPath();x.moveTo(-w,h*.16);x.bezierCurveTo(-w*.8,-h*.9*up,-w*.25,-h*1.04*up,w*.1,-h*1.02*up);x.bezierCurveTo(w*.62,-h*.98*up,w*.95,-h*.45*up,w,h*.02);x.bezierCurveTo(w*.9,h*.7*lo,w*.42,h*.98*lo,-w*.04,h*.98*lo);x.bezierCurveTo(-w*.55,h*.98*lo,-w*.88,h*.66*lo,-w,h*.16)};
    shape();x.fillStyle='#fffdf7';x.fill();x.save();x.clip();x.fillStyle='rgba(96,74,84,.2)';x.fillRect(-w*1.1,-h*1.1,w*2.2,h*.42);
    const iw=wow?.062:.072,ih=h*(wow?.72:.84),ix=-.012;x.fillStyle=f.iris;x.beginPath();x.ellipse(ix,0,iw,ih,0,0,TAU);x.fill();x.fillStyle=f.iris2;x.beginPath();x.ellipse(ix,ih*.5,iw*.64,ih*.32,0,0,TAU);x.fill();x.fillStyle='#120c0c';x.beginPath();x.ellipse(ix,-ih*.05,iw*.6,ih*.6,0,0,TAU);x.fill();x.scale(s,1);x.fillStyle='#fff';x.beginPath();x.ellipse(ix*s-.024,-ih*.4,.021,.027,0,0,TAU);x.fill();x.restore();
    x.strokeStyle=ink;x.lineWidth=.03;x.beginPath();x.moveTo(-w*1.0,h*.14);x.bezierCurveTo(-w*.8,-h*.92*up,-w*.25,-h*1.06*up,w*.1,-h*1.04*up);x.bezierCurveTo(w*.62,-h*1.0*up,w*.97,-h*.46*up,w*1.03,h*.05);x.stroke();
    x.strokeStyle='rgba(74,40,28,.75)';x.lineWidth=.013;x.beginPath();x.moveTo(-w*.55,h*.88*lo);x.quadraticCurveTo(w*.1,h*1.1*lo,w*.8,h*.52*lo);x.stroke();x.restore()}
  /* brows: strong, squared at the nose, tapering out */
  const by=(wow?-.35:grin?-.305:-.285);x.fillStyle=f.brow;for(const s of[-1,1]){x.save();x.translate(s*.33,by+.012);x.scale(s*1.08,1.22);x.beginPath();x.moveTo(-.198,.03);x.quadraticCurveTo(-.206,-.012,-.178,-.03);x.quadraticCurveTo(.02,-.088,.235,.034);x.quadraticCurveTo(.2,.042,.165,.034);x.quadraticCurveTo(0,.004,-.165,.05);x.quadraticCurveTo(-.192,.052,-.198,.03);x.fill();x.restore()}
  /* nose: one line down a single side, and the two nostrils */
  x.strokeStyle='#5f3520';x.lineWidth=.019;x.beginPath();x.moveTo(.082,-.08);x.quadraticCurveTo(.058,.06,.085,.17);x.quadraticCurveTo(.142,.215,.112,.268);x.stroke();x.lineWidth=.02;x.beginPath();x.moveTo(-.075,.268);x.quadraticCurveTo(-.045,.25,-.02,.276);x.quadraticCurveTo(.01,.29,.03,.274);x.quadraticCurveTo(.05,.252,.078,.268);x.stroke()}
function face(x,f,e){if(f.sheet)return sheetFace(x,f,e);
  const kid=f.kid,man=f.man,girl=f.lash,ink='#2a1a16',skin=f.skin,line=css(mx(skin,c('#6d3020'),.72)),ex=kid?.45:man?.46:.445,ey=kid?.13:man?.02:.06,ew=kid?.2:man?.185:.195,eh=kid?.142:man?.098:.112;
  const pen=(w,col,fn)=>{x.save();x.beginPath();fn();x.restore();x.strokeStyle=col;x.lineWidth=w;x.stroke()};
  const blush=(X,Y,rx,a)=>{const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(232,104,78,${a})`);g.addColorStop(.5,`rgba(234,110,84,${a*.7})`);g.addColorStop(1,'rgba(238,120,94,0)');x.save();x.translate(X,Y);x.scale(rx,rx*.5);x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,TAU);x.fill();x.restore()};
  if(!man)for(const s of[-1,1])blush(s*.56,kid?.4:.36,kid?.24:.2,(kid?.4:.27)*(e===2?1.25:1));
  if(f.beard){/* one full beard, trimmed at the cheeks, with the mouth left clear */
    x.fillStyle='#2f211c';x.beginPath();x.moveTo(-1.05,-.1);x.lineTo(-.93,-.06);x.bezierCurveTo(-.9,.12,-.86,.26,-.74,.36);x.quadraticCurveTo(-.62,.42,-.5,.41);x.quadraticCurveTo(-.36,.345,-.14,.362);x.quadraticCurveTo(-.05,.366,0,.392);x.quadraticCurveTo(.05,.366,.14,.362);x.quadraticCurveTo(.36,.345,.5,.41);x.quadraticCurveTo(.62,.42,.74,.36);x.bezierCurveTo(.86,.26,.9,.12,.93,-.06);x.lineTo(1.05,-.1);x.lineTo(1.05,1.1);x.lineTo(-1.05,1.1);x.closePath();x.fill();
    const sk=css(skin);x.fillStyle=sk;x.beginPath();x.moveTo(-.4,.49);x.quadraticCurveTo(-.2,.435,0,.462);x.quadraticCurveTo(.2,.435,.4,.49);x.quadraticCurveTo(.42,.565,.33,.63);x.quadraticCurveTo(.24,.67,.13,.655);x.lineTo(.12,.6);x.quadraticCurveTo(0,.575,-.12,.6);x.lineTo(-.13,.655);x.quadraticCurveTo(-.24,.67,-.33,.63);x.quadraticCurveTo(-.42,.565,-.4,.49);x.fill();
    x.fillStyle='rgba(120,92,78,.35)';for(const s of[-1,1])for(let i=0;i<3;i++){x.beginPath();x.ellipse(s*(.3+i*.12),.76-i*.05,.012,.05,s*.35,0,TAU);x.fill()}}
  const eye=(s,mode)=>{x.save();x.translate(s*ex,ey);x.scale(s,1);const wow=mode==='wow',w=ew*(wow?1.06:1),h=eh*(wow?1.2:1);x.lineJoin='round';
    if(mode==='happy'||mode==='shut'){const up=mode==='happy';x.strokeStyle=ink;x.lineWidth=kid?.034:.03;x.beginPath();if(up){x.moveTo(-w,h*.36);x.bezierCurveTo(-w*.55,-h*.62,w*.55,-h*.66,w*1.05,h*.32)}else{x.moveTo(-w,h*.2);x.bezierCurveTo(-w*.5,h*.72,w*.55,h*.72,w*1.05,h*.14)}x.stroke();if(girl){x.lineWidth=.02;x.beginPath();x.moveTo(w*.98,up?h*.22:h*.24);x.lineTo(w*1.3,up?h*.1:h*.36);x.stroke()}x.restore();return}
    const shape=()=>{x.beginPath();x.moveTo(-w,h*.2);x.bezierCurveTo(-w*.86,-h*.78,-w*.3,-h*1.04,w*.12,-h*1.02);x.bezierCurveTo(w*.62,-h*1.0,w*.98,-h*.5,w*1.02,h*.06);x.bezierCurveTo(w*.94,h*.66,w*.5,h*.98,0,h*.98);x.bezierCurveTo(-w*.52,h*.98,-w*.9,h*.7,-w,h*.2);x.closePath()};
    shape();x.fillStyle='#fffdf8';x.fill();x.save();x.clip();x.fillStyle='rgba(120,90,90,.22)';x.fillRect(-w*1.2,-h*1.1,w*2.5,h*.42);
    const iw=w*(wow?.46:kid?.64:.58),ih=h*(wow?.7:.86),iy=h*.0;x.fillStyle=f.iris||'#3b241c';x.beginPath();x.ellipse(-w*.02,iy,iw,ih,0,0,TAU);x.fill();x.fillStyle=f.iris2||'#7a4c33';x.beginPath();x.ellipse(-w*.02,iy+ih*.46,iw*.7,ih*.4,0,0,TAU);x.fill();x.fillStyle='#17100f';x.beginPath();x.ellipse(-w*.02,iy-ih*.06,iw*.62,ih*.62,0,0,TAU);x.fill();
    x.scale(s,1);x.fillStyle='#fff';x.beginPath();x.ellipse(-iw*.36,iy-ih*.38,iw*.27,ih*.22,0,0,TAU);x.fill();x.restore();
    /* lids */
    x.strokeStyle=ink;x.lineWidth=man?.028:.032;x.beginPath();x.moveTo(-w*1.02,h*.24);x.bezierCurveTo(-w*.86,-h*.8,-w*.3,-h*1.06,w*.12,-h*1.04);x.bezierCurveTo(w*.62,-h*1.02,w*.98,-h*.5,w*1.04,h*.08);x.stroke();
    if(girl){x.fillStyle=ink;x.beginPath();x.moveTo(w*.72,-h*.74);x.quadraticCurveTo(w*1.1,-h*.5,w*1.42,-h*.52);x.quadraticCurveTo(w*1.26,-h*.1,w*1.0,h*.12);x.closePath();x.fill()}
    x.lineWidth=.014;x.strokeStyle=line;x.beginPath();x.moveTo(-w*.6,h*.88);x.quadraticCurveTo(w*.1,h*1.16,w*.82,h*.62);x.stroke();
    if(!kid){x.globalAlpha=.55;x.lineWidth=.012;x.beginPath();x.moveTo(-w*.7,-h*1.12);x.quadraticCurveTo(w*.15,-h*1.62,w*.95,-h*.84);x.stroke();x.globalAlpha=1}
    x.restore()};
  const mode=['open','shut','happy','open','wow','open'][e];for(const s of[-1,1])eye(s,e===5&&s===-1?'happy':mode);
  /* brows: solid brush shapes, thick at the nose and tapering out */
  const by=ey-(kid?.29:man?.2:.225)-(e===4?.06:e===2?.025:0),T=man?.044:kid?(f.brows||.03)*.62:.02;x.fillStyle=f.brow||css(mx(f.hair||c('#3a2620'),c('#2a1a16'),.45));for(const s of[-1,1]){x.save();x.translate(s*ex,by);x.scale(s,1);const L=man?.27:.21;x.beginPath();x.moveTo(-L,T*.75);x.quadraticCurveTo(-L*1.02,-T*.2,-L*.8,-T*.55);x.quadraticCurveTo(L*.2,-T*2.1,L*1.12,T*.7);x.quadraticCurveTo(L*.3,-T*.1,-L*.2,T*.55);x.quadraticCurveTo(-L*.7,T*1.05,-L,T*.75);x.closePath();x.fill();x.restore()}
  /* nose: one side of the bridge, then the nostrils */
  const ny=kid?.33:man?.325:.325;x.strokeStyle=line;x.lineWidth=man?.02:.016;if(!kid){x.globalAlpha=man?.95:.55;x.beginPath();x.moveTo(-.115,man?-.1:.1);x.quadraticCurveTo(-.085,.1,-.105,ny-.07);if(man)x.quadraticCurveTo(-.2,ny-.02,-.14,ny+.012);x.stroke();x.globalAlpha=1}
  x.lineWidth=.018;x.beginPath();x.moveTo(-.085,ny+.012);x.quadraticCurveTo(0,ny+(kid?.03:.042),.085,ny+.012);x.stroke();
  /* mouth */
  const my=kid?.52:man?.525:.53,lip='#7e3a2c';
  const open=(w,h,teeth)=>{x.beginPath();x.moveTo(-w,my-.03);x.quadraticCurveTo(0,my+.008,w,my-.03);x.bezierCurveTo(w*.98,my+h*.6,w*.55,my+h,0,my+h);x.bezierCurveTo(-w*.55,my+h,-w*.98,my+h*.6,-w,my-.03);x.closePath();x.fillStyle='#8a3730';x.fill();x.save();x.clip();x.fillStyle='#e08478';x.beginPath();x.ellipse(0,my+h*.98,w*.62,h*.4,0,0,TAU);x.fill();if(teeth){x.fillStyle='#fffdf6';x.beginPath();x.moveTo(-w,my-.05);x.lineTo(w,my-.05);x.lineTo(w*.9,my+h*.24);x.quadraticCurveTo(0,my+h*.44,-w*.9,my+h*.24);x.closePath();x.fill()}x.restore();x.strokeStyle='#4f221c';x.lineWidth=.018;x.stroke()};
  if(e===2)open(kid?.27:man?.29:.25,kid?.17:man?.1:.13,true);else if(e===3)open(kid?.14:.15,kid?.1:.075,false);else if(e===4){x.fillStyle='#8a3730';x.strokeStyle='#4f221c';x.lineWidth=.016;x.beginPath();x.ellipse(0,my+.02,.075,.05,0,0,TAU);x.fill();x.stroke()}
  else{const w=(kid?.19:man?.31:.21)*(e===5?1.1:1),d=kid?.036:.034;if(girl){x.fillStyle=f.lips||'#d67062';x.globalAlpha=.55;x.beginPath();x.moveTo(-w*.72,my+.004);x.quadraticCurveTo(-w*.2,my-.022,0,my-.004);x.quadraticCurveTo(w*.2,my-.022,w*.72,my+.004);x.quadraticCurveTo(0,my+d*2.5,-w*.72,my+.004);x.closePath();x.fill();x.globalAlpha=1}
    x.strokeStyle=lip;x.lineWidth=.02;x.beginPath();x.moveTo(-w,my-.016);x.bezierCurveTo(-w*.45,my+d,w*.45,my+d,w,my-.016);x.stroke();x.lineWidth=.014;for(const s of[-1,1]){x.beginPath();x.moveTo(s*w*.98,my-.034);x.quadraticCurveTo(s*w*1.1,my-.014,s*w*1.0,my+.006);x.stroke()}
    if(!kid&&!man){x.globalAlpha=.5;x.beginPath();x.moveTo(-.07,my+.095);x.quadraticCurveTo(0,my+.112,.07,my+.095);x.stroke();x.globalAlpha=1}}
}

/* ---------- the painted clothes: 0-1024 across (512 is the front), 0-512 down; second half is the skirt or trousers ---------- */
function paintCloth(){const S=768,cv=document.createElement('canvas');cv.width=S*2;cv.height=S*CLOTHS;const x=cv.getContext('2d');x.lineCap=x.lineJoin='round';
  for(const f of Object.values(LOOK)){const R=rng(f.row+40);for(const part of[0,1]){x.save();x.beginPath();x.rect((f.row%2)*S,((f.row>>1)+part*.5)*S,S,S/2);x.clip();x.translate((f.row%2)*S,((f.row>>1)+part*.5)*S);x.scale(S/1024,S/1024);
      const fn=part?f.lower:f.upper;if(fn)fn(x,R,{fill(col){x.fillStyle=col;x.fillRect(-9,-9,1050,540)},
        folds(n,col,y0=0,y1=512,lw=7){n=Math.ceil(n*.6);x.fillStyle=col;for(let i=0;i<n;i++){const X=(i+R()*.8)/n*1024,near=i%3,L=(y1-y0)*(.14+R()*.2),a=near===0?y0+R()*20:near===1?y1-L-R()*24:lerp(y0,y1-L,R()),dx=(R()-.5)*90,w=lw*(.7+R()*.9);
          x.beginPath();x.moveTo(X,a);x.quadraticCurveTo(X+dx*.2+w,a+L*.5,X+dx,a+L);x.quadraticCurveTo(X+dx*.2-w*.6,a+L*.5,X,a);x.closePath();x.fill()}},
        line(col,w,...p){x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()},
        petal5(X,Y,r,col,mid){x.fillStyle=col;for(let k=0;k<5;k++){const a=k*TAU/5+R();x.beginPath();x.ellipse(X+Math.cos(a)*r*.6,Y+Math.sin(a)*r*.6,r*.55,r*.42,a,0,TAU);x.fill()}x.fillStyle=mid;x.beginPath();x.arc(X,Y,r*.26,0,TAU);x.fill()},
        neckline(w,d,skin,edge){x.fillStyle=skin;x.beginPath();x.moveTo(512-w,-9);x.bezierCurveTo(512-w,d*.8,512-w*.62,d,512,d);x.bezierCurveTo(512+w*.62,d,512+w,d*.8,512+w,-9);x.closePath();x.fill();if(edge){x.strokeStyle=edge;x.lineWidth=9;x.stroke()}}});
      x.restore()}}return cv}

/* ---------- sizes ---------- */
const KID={k:.66,hip:[.05,.335],kn:.19,sh:[.086,.57],el:.462,wr:.362,neck:[0,.62,0],waist:.36,h:.95,kid:true};
const BIG={k:1,hip:[.078,.84],kn:.45,sh:[.133,1.25],el:1.015,wr:.795,neck:[0,1.33,-.005],waist:.93,h:1.64};
const kidHead=(row,skin,o={})=>({row,skin,c:[0,.765,.008],w:.117,h:.133,d:.123,jaw:.15,cheek:.035,kid2:1,chin:.96,...o});
const bigHead=(row,skin,o={})=>({row,skin,c:[0,1.487,.01],w:.1,h:.146,d:.12,jaw:.23,cheek:.015,sq:2.15,...o});
const neck=(g,r,h,rad)=>{if(clay(g,'neck',{rad}))return;g.bone=0;g.sweep([[0,h.c[1]-h.h*1.5,-.008],[0,h.c[1]-h.h*.6,-.004]],rad,{col:mx(h.skin,c('#a85a3c'),.3),n:2,sides:16})};
const joinFig=(g,d)=>{for(const k of['p','n','c','m','t']){const a=d[k],b=g[k],o=new Float32Array(a.length+b.length);o.set(a);o.set(b,a.length);g[k]=o}};
const make=(rig,h,f,fn)=>{LOOK[f.id]={...f,row:h.row,skin:h.skin,kid:!!rig.kid};return()=>{const g=new Fig(),R=rng(h.row*7+3),H=hairdo(g,h,f.hair);g.clay=[];fn(g,R,H,rig,h);const big=settle(g,rig,h,f),k=FOLK.get(Fig.q<1?f.id+'L':f.id);if(k)joinFig(g,k);return{g,clay:g.clay,raw:{rig,head:h},rig:{...big.rig,splay:rig.kid?.13:.07},head:big.head,props:big.props,hold:f.hold||'',row:h.row}}};
/* bring everyone to the proportions of the model sheet, joints and all */
function settle(g,rig,h,f){const kid=rig.kid,Y=kid?y=>y*1.07:y=>y<.9?y*.885:y-.1035,K=kid?.84:f.beard?.87:.93,N=rig.neck,ny=Y(N[1])+(f.beard?.016:kid?0:.008),P=f.props||[],up=P.map(p=>p.parent==='head');
  for(let i=0,j=0;i<g.p.length;i+=3,j+=4){const b=g.m[j];if(b>=9.999){if(up[Math.round(b)-10])for(let q=0;q<3;q++)g.p[i+q]*=K;continue}if(b===1){g.p[i]*=K;g.p[i+1]=ny+(g.p[i+1]-N[1])*K;g.p[i+2]=N[2]+(g.p[i+2]-N[2])*K}else g.p[i+1]=Y(g.p[i+1])}
  const q=a=>[a[0],Y(a[1]),...a.slice(2)],hd=a=>[a[0]*K,ny+(a[1]-N[1])*K,N[2]+(a[2]-N[2])*K];return{rig:{...rig,hip:q(rig.hip),kn:Y(rig.kn),sh:q(rig.sh),el:Y(rig.el),wr:Y(rig.wr),neck:q(N),waist:Y(rig.waist),h:kid?rig.h*.98:rig.h-.12},head:{...h,c:hd(h.c),h:h.h*K,w:h.w*K,d:h.d*K},props:P.map(p=>p.parent==='body'?{...p,at:q(p.at)}:p.parent==='head'?{...p,at:hd(p.at)}:p)}}
const at=(b,p,r=[0,0,0],show=true)=>({parent:b,at:p,rot:r,show});

/* ---------- the little ones ---------- */
const HAIR=c('#573a2f');
function flowerRing(g,R,p,rad,n){for(let i=0;i<n;i++){const a=i/n*TAU,q=[p[0]+Math.sin(a)*rad[0],p[1]+Math.sin(a*3)*.004,p[2]+Math.cos(a)*rad[1]],col=[c('#ffd6e2'),c('#fff6d8'),c('#ffb9a8'),c('#cfe0ff')][i%4];
    g.ink=.5;for(let k=0;k<5;k++){const b=k/5*TAU+i,o=norm([Math.sin(a),.55,Math.cos(a)]),u=norm(cross(o,[0,1,0])),v=cross(o,u);g.ball(add(q,add(mul(u,Math.cos(b)*.0145),mul(v,Math.sin(b)*.0145))),[.0105,.0105,.0105],col,{nu:6,nv:4})}g.ball(add(q,mul([Math.sin(a),.4,Math.cos(a)],.008)),[.008,.008,.008],c('#ffc93d'),{nu:6,nv:4});
    g.leaf([q,add(q,[Math.cos(a)*.02,.012,-Math.sin(a)*.02]),add(q,[Math.cos(a)*.042,-.002,-Math.sin(a)*.042])],.011,c('#6fae52'),{ref:[Math.sin(a),.5,Math.cos(a)]});g.ink=1}}

const peaches=make(KID,kidHead(0,c('#edb893'),{ring:true}),{id:'peaches',hair:HAIR,props:[at('head',[0,.86,.0],[0,0,0],false)],
  upper(x,R,p){p.fill('#f3bd9f');p.folds(12,'rgba(205,120,92,.28)',60,512);for(const s of[-1,1])for(let i=0;i<7;i++)p.petal5(512+s*(120+Math.sin(i*2)*16),90+i*62,17,i%2?'#e98b8f':'#f3a9a0','#c9675f');
    p.line('rgba(190,110,84,.55)',4,512,60,512,400);for(const y of[110,205]){x.fillStyle='#fffaf0';x.beginPath();x.moveTo(512,y+20);x.bezierCurveTo(478,y-6,494,y-28,512,y-10);x.bezierCurveTo(530,y-28,546,y-6,512,y+20);x.fill();x.strokeStyle='#cf9a6a';x.lineWidth=4;x.stroke()}},
  lower(x,R,p){const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,'#f5c2a4');g.addColorStop(.38,'#f7cfae');g.addColorStop(.52,'#efb9a0');g.addColorStop(1,'#f3c3a2');p.fill(g);
    p.line('rgba(255,248,236,.85)',9,0,300,1024,300);p.line('rgba(222,138,116,.7)',4,0,318,1024,318);
    for(let i=0;i<9;i++){const X=60+i*114;x.strokeStyle='rgba(200,132,92,.8)';x.lineWidth=6;x.beginPath();x.arc(X,404,28,0,4.6);x.stroke();x.beginPath();x.arc(X+34,378,15,2,6.4);x.stroke();p.petal5(X,404,20,'#ea8f90','#d06a66');p.petal5(X+58,428,14,'#f2aaa2','#d06a66')}
    p.folds(18,'rgba(196,116,88,.3)',0,512,9);x.fillStyle='#b9764a';x.fillRect(0,480,1024,40);p.line('#e2a878',5,0,474,1024,474)}},
 (g,R,H,r,h)=>{const pe=c('#f3bd9f'),cream=c('#f8ead2');
  for(const s of[-1,1]){leg(g,s,r,{r:[.036,.033,.028,.024],col:h.skin});shoe(g,s,r,{k:.72,h:.03,col:cream,sole:c('#d9b48a')});g.bone=s>0?7:9;for(let i=0;i<9;i++){const a=i/9*TAU;g.ink=.6;g.ball([s*.05+Math.sin(a)*.03,.062,.002+Math.cos(a)*.032],[.0125,.011,.0125],i%2?c('#f7cfc4'):c('#fbe4d6'),{nu:7,nv:5});g.ink=1}}
  g.bone=0;g.sw=p=>clamp((.36-p[1])/.25,0,1)*.4;garment(g,[[.392,.082,.074],[.352,.112,.104],[.28,.15,.142],[.19,.178,.17],[.118,.19,.182]],{cell:0,region:1,ruf:.055,rn:11,nu:44,nv:12,sq:1,y0:.4});g.sw=0;
  garment(g,[[.612,.034,.034],[.6,.06,.05],[.58,.092,.062],[.545,.1,.07],[.47,.09,.072],[.385,.083,.075]],{cell:0,region:0});
  g.sweep(Array.from({length:13},(_,i)=>[Math.sin(i/12*TAU)*.088,.394,Math.cos(i/12*TAU)*.078]),.0135,{ref:p=>[p[0],0,p[2]],flat:.5,n:22,sides:6,col:c('#eba684')});bow(g,[0,.4,-.086],.045,c('#eba684'),0,[0,0,-1]);
  for(const s of[-1,1])g.sweep([[s*.004,.608,.052],[s*.05,.6,.072],[s*.078,.562,.084]],t=>.026*(1-t*.94),{ref:[0,.35,1],flat:.25,n:12,sides:10,col:c('#fbd9c0')});
  for(const s of[-1,1])arm(g,s,r,{skin:h.skin,r:[.03,.026,.022,.018],sleeve:[.038,.052,.05,.035],cut:.502,col:pe,cuff:c('#e98f86')});
  neck(g,r,h,.034);head(g,h);
  H.shell(-Math.PI,Math.PI,az=>{const a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az)));return a<.86?1.3-.13*az:a<1.12?lerp(1.3-.13*az,1.72,smooth(.86,1.12,a)):lerp(1.72,2.2,smooth(1.12,2.2,a))},{th:.115,notch:[[-.52,.36,.07],[.2,.24,.05],[.62,.17,.05],[-1.3,.2,.05],[1.3,.2,.05]]});
  for(const s of[-1,1]){H.lock([[s*1.02,1.0,.1],[s*1.18,1.5,.13],[s*1.14,1.95,.1],[s*1.0,2.22,.06]],.02,{n:16,plain:1});const b=H.at(s*1.12,.74,.08);g.sw=.2;for(const[x,y,z,w]of[[.088,-.085,0,.047],[.06,-.112,.012,.03]])H.lock([b,add(b,[s*.042,.022,z]),add(b,[s*x,y*.45,z]),add(b,[s*x*.92,y,z])],w,{raw:1,ref:[s*.5,1,.2],flat:.85,n:20,sides:16,fat:1,low:1});g.sw=0;
    g.bone=1;bow(g,H.at(s*1.05,.68,.15),.024,W,s*-.4)}
  g.bone=10;flowerRing(g,R,[0,0,0],[.139,.138],19)});

const giggles=make(KID,kidHead(1,c('#e8af87'),{ring:true}),{id:'giggles',hair:c('#50362a'),props:[at('R',[0,-.03,.02],[0,0,0],false)],
  upper(x,R,p){p.fill('#fbf5e9');p.folds(13,'rgba(150,140,165,.24)',90,512);x.strokeStyle='#8c5f78';x.lineWidth=5;x.beginPath();x.moveTo(520,392);x.bezierCurveTo(560,440,470,452,500,506);x.stroke();
    x.save();x.translate(516,262);x.scale(1.06,1);x.beginPath();x.moveTo(0,126);x.bezierCurveTo(-150,20,-128,-102,-54,-102);x.bezierCurveTo(-20,-102,-4,-76,0,-56);x.bezierCurveTo(4,-76,20,-102,54,-102);x.bezierCurveTo(128,-102,150,20,0,126);const g=x.createLinearGradient(-60,-90,60,110);g.addColorStop(0,'#f28db8');g.addColorStop(1,'#d14f8d');x.fillStyle=g;x.fill();x.strokeStyle='#a83a70';x.lineWidth=7;x.stroke();x.clip();
    for(let i=0;i<130;i++){x.fillStyle=pick(['rgba(255,220,238,.8)','rgba(255,255,255,.75)','rgba(178,56,118,.4)'],R);x.beginPath();x.arc(-120+R()*240,-104+R()*230,4+R()*4,0,TAU);x.fill()}x.restore();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.ellipse(470,206,14,26,.6,0,TAU);x.fill();p.line('rgba(200,186,170,.9)',6,0,500,1024,500)},
  lower(x,R,p){p.fill('#e9a4bd');p.folds(16,'rgba(178,84,122,.3)',0,512)}},
 (g,R,H,r,h)=>{const te=c('#fbf5e9');
  for(const s of[-1,1]){leg(g,s,r,{r:[.054,.047,.041,.036],cell:1,bot:.055});shoe(g,s,r,{k:.76,h:.036,col:W,sole:c('#e8c2cf')})}
  g.bone=0;garment(g,[[.612,.034,.034],[.6,.06,.05],[.58,.095,.064],[.54,.104,.076],[.45,.106,.088],[.36,.116,.1],[.325,.12,.104]],{cell:1,region:0,ruf:.03,rn:7,nv:14});
  for(const s of[-1,1]){arm(g,s,r,{skin:h.skin,r:[.031,.027,.024,.019],sleeve:[.038,.044,.04],cut:.53,col:te});g.bone=s>0?2:4;const x=s*r.sh[0];g.surf((u,v)=>{const a=u*TAU,w=.036+v*.03*(1+.28*Math.sin(a*7));return[x+Math.sin(a)*w,.545-v*.052+Math.sin(a*7)*.006*v,Math.cos(a)*w]},32,3,{col:(u,v)=>mx(te,c('#d9cbd0'),v<.3?.4:0)})}
  neck(g,r,h,.035);head(g,h);H.shell(-Math.PI,Math.PI,az=>{const a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az)));return a<.86?1.33+.05*Math.cos(az*3):a<1.12?lerp(1.33+.05*Math.cos(az*3),2.18,smooth(.86,1.12,a)):lerp(2.18,2.3,smooth(1.12,2.2,a))},{th:.125,flare:.2,notch:[[-.36,.26,.05],[.28,.3,.055],[-1.6,.16,.05],[1.7,.16,.05],[2.5,.18,.05],[-2.4,.16,.05]]});
  H.lock([[.1,.05,.11],[.5,.2,.22],[1.1,.36,.23]],.013,{plain:1,n:14});
  g.bone=10;g.ink=.5;g.sweep([[0,0,0],[.012,.25,0],[-.008,.5,0],[0,.72,0]],.0022,{col:c('#fff2f4'),n:10,sides:4});g.ink=1;g.surf((u,v)=>{const a=u*TAU,t=v*Math.PI;return[Math.sin(t)*Math.sin(a)*.125,.87-Math.cos(t)*(v<.5?.15:.135)*-1,Math.sin(t)*Math.cos(a)*.125]},18,12,{col:(u,v)=>mx(c('#ff8fae'),c('#e2486f'),1-v)});
  g.ball([0,.725,0],[.014,.012,.014],c('#c93a60'));g.ink=0;g.ball([-.045,.93,.092],[.02,.032,.01],W,{nu:8,nv:6});g.ink=1});

const teddy=make(KID,kidHead(2,c('#eab48e'),{ring:true}),{id:'teddy',hair:HAIR,props:[at('L',[0,-.035,.03],[0,0,0],false)],
  upper(x,R,p){p.fill('#9c2f35');x.fillStyle='#8f2752';x.fillRect(512,0,520,520);for(let i=0;i<64;i++)p.line('rgba(60,8,24,.17)',3,i*16,0,i*16,512);p.folds(9,'rgba(60,8,24,.24)',60,470);
    x.fillStyle='#7c2233';x.fillRect(0,462,1024,60);for(let i=0;i<70;i++)p.line('rgba(40,4,18,.35)',4,i*15,464,i*15,512);
    x.strokeStyle='#33181d';x.lineWidth=7;for(const s of[-1,1]){x.fillStyle='#cf9f6c';x.beginPath();x.ellipse(512+s*92,166,42,46,s*.5,0,TAU);x.fill();x.stroke();x.fillStyle='#f0c9a0';x.beginPath();x.ellipse(512+s*90,170,20,24,s*.5,0,TAU);x.fill()}
    x.fillStyle='#f3e3cf';x.beginPath();x.ellipse(512,268,132,112,0,0,TAU);x.fill();x.stroke();x.fillStyle='#dfb989';x.beginPath();x.ellipse(456,238,46,50,.4,0,TAU);x.fill();x.fillStyle='#fff6e8';x.beginPath();x.ellipse(512,306,58,42,0,0,TAU);x.fill();
    x.fillStyle='#2a1518';for(const s of[-1,1]){x.beginPath();x.ellipse(512+s*54,252,12,15,0,0,TAU);x.fill()}x.beginPath();x.ellipse(512,288,20,14,0,0,TAU);x.fill();x.lineWidth=6;x.beginPath();x.moveTo(512,300);x.quadraticCurveTo(498,328,478,318);x.moveTo(512,300);x.quadraticCurveTo(526,328,546,318);x.stroke()},
  lower(x,R,p){p.fill('#4a4968');p.folds(16,'rgba(24,20,50,.32)',0,512);for(const X of[128,384,640,896])p.line('rgba(220,190,140,.5)',4,X,0,X,512)}},
 (g,R,H,r,h)=>{const re=c('#9c2f35'),wi=c('#8f2752'),bl=c('#bcd3f2');
  for(const s of[-1,1]){leg(g,s,r,{r:[.052,.045,.04,.038],cell:2,bot:.05});shoe(g,s,r,{k:.76,h:.036,col:c('#a5485c'),sole:c('#f3e6d8')})}
  g.bone=0;garment(g,[[.614,.042,.04],[.6,.066,.054],[.58,.097,.066],[.535,.107,.08],[.45,.108,.092],[.36,.114,.1],[.32,.106,.094]],{cell:2,region:0,nv:14});
  g.sweep(Array.from({length:11},(_,i)=>[Math.sin(i/10*TAU)*.046,.618,Math.cos(i/10*TAU)*.044]),.013,{ref:p=>[p[0],.2,p[2]],n:16,sides:6,col:wi});
  for(const s of[-1,1])arm(g,s,r,{skin:h.skin,r:[.033,.03,.026,.02],sleeve:[.04,.04,.037,.032],cut:.375,col:s<0?re:wi,cuff:dk(s<0?re:wi,.25)});
  neck(g,r,h,.035);head(g,h);H.shell(-Math.PI,Math.PI,az=>{const a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az)));return a<.86?1.28+.14*az:a<1.12?lerp(1.28+.14*az,2.05,smooth(.86,1.12,a)):lerp(2.05,2.25,smooth(1.12,2.2,a))},{th:.115,flare:.1,notch:[[.46,.34,.065],[-.2,.22,.05],[-.6,.16,.045],[1.6,.15,.05],[-1.7,.15,.05]]});
  const b=H.at(1.2,.5,.09);g.sw=.25;for(const[x,y,z,w]of[[.1,-.13,0,.044],[.074,-.155,-.03,.03],[.082,-.15,.03,.028]])H.lock([b,add(b,[.05,.045,z*.4]),add(b,[x,y*.25,z*.8]),add(b,[x*1.05,y,z])],w,{raw:1,ref:[1,.5,0],flat:.8,n:20,sides:14,fat:1,low:1});g.sw=0;
  g.bone=1;bow(g,H.at(.78,.58,.14),.036,bl,-.35);bow(g,H.at(-.5,.56,.12),.03,bl,.25);
  /* the plush bear */
  g.bone=10;const f=c('#c8925c'),f2=c('#efcfa2');g.ball([0,-.06,.02],[.045,.052,.038],f,{low:dk(f,.15)});g.ball([0,.018,.022],[.043,.04,.038],f);g.ball([0,-.062,.05],[.026,.032,.014],f2);g.ball([0,.006,.056],[.019,.015,.012],f2);g.ink=0;g.ball([0,.012,.069],[.007,.005,.004],c('#2a1518'));for(const s of[-1,1])g.ball([s*.016,.026,.056],[.0045,.0055,.004],c('#2a1518'));g.ink=1;
  for(const s of[-1,1]){g.ball([s*.032,.054,.018],[.016,.016,.009],f);g.ball([s*.05,-.04,.034],[.014,.03,.014],f);g.ball([s*.028,-.112,.04],[.018,.018,.026],f)}bow(g,[0,-.018,.062],.017,c('#d8486a'))});

const pip=make(KID,kidHead(3,c('#f1bf9c'),{cheek:.05}),{id:'pip',hair:c('#54382a'),
  upper(x,R,p){p.fill('#dad9dd');for(let i=0;i<900;i++){x.fillStyle=R()<.5?'rgba(255,255,255,.35)':'rgba(130,130,146,.22)';x.fillRect(R()*1024,R()*512,3+R()*9,2)}prints(x,R,16);p.folds(9,'rgba(110,110,136,.26)',60,470);x.fillStyle='#c3c2ca';x.fillRect(0,462,1024,60);for(let i=0;i<70;i++)p.line('rgba(110,110,130,.35)',4,i*15,464,i*15,512)},
  lower(x,R,p){p.fill('#dad9dd');for(let i=0;i<900;i++){x.fillStyle=R()<.5?'rgba(255,255,255,.35)':'rgba(130,130,146,.22)';x.fillRect(R()*1024,R()*512,3+R()*9,2)}prints(x,R,16);p.folds(14,'rgba(110,110,136,.28)',0,512)}},
 (g,R,H,r,h)=>{const gr=c('#dad9dd'),ri=c('#bdbcc6'),na=c('#2f3a63');
  for(const s of[-1,1]){leg(g,s,r,{r:[.057,.054,.05,.038],cell:3,bot:.066});g.bone=s>0?7:9;g.sweep([[s*.05,.076,0],[s*.05,.056,0]],.036,{col:ri,n:2,sides:10});shoe(g,s,r,{k:.8,h:.038,col:W,sole:c('#e6e3da')});for(const z of[.0,.022]){g.ink=.2;g.sweep([[s*.05+s*.0315,.022,z],[s*.05+s*.024,.05,z-.01]],.0046,{col:na,n:2,sides:5,ref:[s,0,0]});g.ink=1}}
  g.bone=0;garment(g,[[.614,.042,.04],[.6,.066,.054],[.58,.099,.068],[.535,.111,.084],[.45,.113,.096],[.36,.118,.104],[.318,.108,.096]],{cell:3,region:0,nv:14});
  g.sweep(Array.from({length:11},(_,i)=>[Math.sin(i/10*TAU)*.046,.617,Math.cos(i/10*TAU)*.044]),.0115,{ref:p=>[p[0],.2,p[2]],n:16,sides:6,col:ri});
  for(const s of[-1,1])arm(g,s,r,{skin:h.skin,r:[.035,.033,.028,.021],sleeve:[.042,.043,.041,.034],cut:.377,col:gr,cuff:ri});
  g.bone=0;for(const s of[-1,1]){g.ink=.25;g.sweep([[s*.008,.33,.106],[s*.013,.3,.114],[s*.009,.278,.113]],.0032,{col:W,n:4,sides:5});g.ink=1}
  neck(g,r,h,.036);head(g,h);H.shell(-Math.PI,Math.PI,az=>{const a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az)));return a<.86?1.24-.05*Math.cos(az*4+.6):a<1.12?lerp(1.24-.05*Math.cos(az*4+.6),1.62,smooth(.86,1.12,a)):lerp(1.62,2.1,smooth(1.12,2.2,a))},{th:.12,flare:.08,notch:[[-.62,.22,.05],[-.12,.28,.055],[.42,.24,.05],[1.5,.12,.05],[-1.5,.12,.05]]});
  H.lock([[-.5,.2,.09],[-.8,.32,.19],[-1.3,.42,.21]],.015,{plain:1,n:12});H.lock([[.2,.1,.08],[.5,.2,.2],[1,.3,.26]],.014)});
/* balloons, stars and little clouds printed on Pip's tracksuit */
function prints(x,R,n){for(let i=0;i<n;i++){const X=(i%8)*132+30+((i>>3)%2)*66,Y=70+(i>>3)*190+R()*34;x.save();x.translate(X,Y);x.rotate((R()-.5)*.6);const k=i%3;
    if(k===0){x.fillStyle='#d8433f';x.strokeStyle='#4a2320';x.lineWidth=4;x.beginPath();x.ellipse(0,0,24,29,0,0,TAU);x.fill();x.stroke();x.beginPath();x.moveTo(0,29);x.quadraticCurveTo(12,48,-3,66);x.stroke();x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.ellipse(-8,-10,5,8,.4,0,TAU);x.fill()}
    else if(k===1){x.fillStyle='#efb93e';x.strokeStyle='#4a2320';x.lineWidth=4;x.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,q=j%2?12:27;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.closePath();x.fill();x.stroke()}
    else{x.fillStyle='#fff';x.strokeStyle='#5d6790';x.lineWidth=4;x.beginPath();x.arc(-15,6,14,Math.PI*.5,Math.PI*1.5);x.arc(0,-6,17,Math.PI,TAU);x.arc(17,6,14,-Math.PI/2,Math.PI/2);x.closePath();x.fill();x.stroke()}x.restore()}}

/* ---------- the grown-ups ---------- */
const HB=c('#35262a');
const womanTop=[[1.345,.043,.043],[1.328,.07,.053],[1.308,.112,.066],[1.268,.15,.082],[1.17,.152,.096],[1.08,.133,.088],[1.0,.12,.082],[.93,.13,.09]];
const hips=(g,cell,w,top=.95)=>{g.bone=0;garment(g,[[top,.123*w,.086],[.89,.146*w,.102],[.83,.158*w,.11],[.775,.14*w,.1]],{cell,region:1,y0:.95,y1:.05,nv:6})};

const ruby=make(BIG,bigHead(4,c('#f0c2a2'),{ring:true}),{id:'ruby',hair:HB,lash:true,lips:'#d57a66',iris:'#3a2018',props:[at('R',[0,-.07,.012],[0,0,0],false)],
  upper(x,R,p){p.fill('#d9c5a5');p.folds(15,'rgba(150,118,80,.26)',90,512);p.neckline(150,116,css(c('#f0c2a2')),'#c3aa84');},
  lower(x,R,p){p.fill('#93705a');p.folds(34,'rgba(64,38,28,.34)',0,512,8);p.folds(12,'rgba(200,164,138,.25)',0,512,6);for(let i=0;i<60;i++)p.line('rgba(60,34,26,.4)',4,i*17.5,0,i*17.5+(R()-.5)*8,22+R()*26)}},
 (g,R,H,r,h)=>{const to=c('#d9c5a5'),nail=c('#c62233'),tan=c('#b8906c');
  hips(g,4,1.02);for(const s of[-1,1]){leg(g,s,r,{r:[.082,.078,.074,.076],cell:4,bot:.055,in:.98});shoe(g,s,r,{k:1,h:.034,col:c('#c9a585'),sole:c('#8a6650')})}
  g.bone=0;garment(g,womanTop,{cell:4,region:0,nv:16});g.sweep(Array.from({length:15},(_,i)=>[Math.sin(i/14*TAU)*.127,.94,Math.cos(i/14*TAU)*.09]),.017,{ref:p=>[p[0],0,p[2]],n:26,sides:7,col:t=>Math.sin(t*150)>0?c('#93705a'):c('#7c5b47')});
  for(const s of[-1,1])arm(g,s,r,{skin:h.skin,r:[.038,.034,.028,.022],sleeve:[.044,.038,.034,.034],cut:.812,col:to,nail,cuff:dk(to,.1)});g.bone=3;g.ink=.3;g.sweep([[r.sh[0]-.012,.733,-.008],[r.sh[0]+.01,.733,-.008]],.0105,{ref:[0,1,0],col:GOLD,n:2,sides:8});g.ink=1;
  /* chain bag */
  g.bone=0;g.surf((u,v)=>{const a=u*TAU,t=v*Math.PI;return[.205+Math.sin(t)*Math.sin(a)*.045,.8+Math.cos(t)*.085,-.02+Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6*Math.sin(t)**.5*.1]},16,10,{col:(u,v)=>mx(tan,dk(tan,.3),v<.25?.55:v>.8?.35:0)});g.ink=.4;g.sweep([[.2,.87,.045],[.17,1.1,.09],[.1,1.3,.03],[.13,1.25,-.07],[.18,1.05,-.085],[.2,.87,-.07]],.0032,{col:dk(GOLD,.2),n:20,sides:4,ref:[1,.2,0]});for(let i=0;i<34;i++){const t=i/33,q=catmull([[.2,.87,.045],[.17,1.1,.09],[.1,1.3,.03],[.13,1.25,-.07],[.18,1.05,-.085],[.2,.87,-.07]],t);g.ball(q,[.0055,.0075,.0055],GOLD,{nu:5,nv:4})}g.ink=1;
  neck(g,r,h,.042);head(g,h);H.shell(-Math.PI,Math.PI,az=>{const a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az)));return a<1.2?.72+.95*Math.sin(Math.min(1.35,a*1.12)):lerp(1.655,2.25,smooth(1.2,2.4,a))},{th:.1,notch:[[0,.16,.05]]});
  for(const s of[-1,1])H.lock([[s*.72,1.12,.05],[s*1.02,1.5,.09],[s*1.1,2.0,.07],[s*.98,2.34,.05]],.013,{n:18,plain:1});
  g.bone=1;const b=[0,h.c[1]-.05,-.145];g.ball(b,[.064,.06,.05],HB,{low:dk(HB,.3)});for(let i=0;i<7;i++){const a=i/7*TAU;H.lock([add(b,[Math.cos(a)*.046,Math.sin(a)*.044,.01]),add(b,[Math.cos(a+.7)*.04,Math.sin(a+.7)*.038,-.036]),add(b,[Math.cos(a+1.7)*.012,Math.sin(a+1.7)*.012,-.047])],.018,{raw:1,ref:[0,0,-1],n:6})}
  /* phone with a tortoiseshell case */
  g.bone=10;g.box([0,-.02,0],[.012,.155,.077],c('#d2552c'));g.ink=.3;for(let i=0;i<15;i++)g.ball([.0065,-.09+R()*.1,(R()-.5)*.062],[.002,.007+R()*.007,.006+R()*.006],c('#3a1912'),{nu:6,nv:4});g.box([.0075,.035,0],[.004,.038,.066],c('#ef8238'));for(const[y,z]of[[.044,-.02],[.026,-.02],[.035,.004]])g.ball([.01,y,z],[.003,.0088,.0088],c('#1d1416'),{nu:8,nv:5});g.ink=1});

const rosie=make(BIG,bigHead(5,c('#f3c6a8')),{id:'rosie',hair:c('#3c2826'),lash:true,lips:'#d57a66',iris:'#43261b',iris2:'#a36a42',hold:'bouquet',props:[at('L',[.012,-.045,.125],[1.35,0,0])],
  upper(x,R,p){p.fill('#a7a297');for(let i=0;i<700;i++){x.fillStyle=R()<.5?'rgba(255,255,255,.2)':'rgba(80,76,70,.16)';x.fillRect(R()*1024,R()*512,4+R()*10,2)}p.folds(13,'rgba(76,70,70,.27)',90,512);p.neckline(112,74,css(c('#f3c6a8')),'#262228');p.line('rgba(80,76,70,.6)',4,0,496,1024,496)},
  lower(x,R,p){p.fill('#5a668c');for(let i=0;i<900;i++){x.fillStyle=R()<.5?'rgba(200,214,240,.13)':'rgba(24,30,60,.15)';x.fillRect(R()*1024,R()*512,3,4+R()*12)}p.folds(15,'rgba(28,32,66,.3)',0,512);for(const X of[4,256,508,516,768,1020])p.line('rgba(222,180,110,.65)',4,X,0,X,512);x.fillStyle='rgba(200,214,240,.25)';for(const X of[128,384,640,896]){x.beginPath();x.ellipse(X,226,38,58,0,0,TAU);x.fill()}for(const y of[492,500])p.line('rgba(222,180,110,.6)',3,0,y,1024,y);
    p.line('rgba(222,180,110,.6)',4,196,28,226,78);p.line('rgba(222,180,110,.6)',4,828,28,798,78)}},
 (g,R,H,r,h)=>{const te=c('#a7a297'),bk=c('#262228'),hc=c('#3c2826');
  hips(g,5,1);for(const s of[-1,1]){leg(g,s,r,{r:[.08,.066,.056,.054],cell:5,bot:.065});shoe(g,s,r,{k:1.02,h:.04,col:W,sole:c('#e4dccd')})}
  g.bone=0;garment(g,[...womanTop.slice(0,-1),[.93,.13,.092],[.9,.136,.096]],{cell:5,region:0,nv:16});
  for(const s of[-1,1])arm(g,s,r,{skin:h.skin,r:[.04,.035,.028,.022],sleeve:[.05,.049,.048],cut:1.12,col:te,cuff:bk});
  neck(g,r,h,.042);head(g,h);H.shell(-1.12,1.12,az=>1.34+.05*Math.cos(az*2.5),{th:.125,nu:64,notch:[[-.42,.26,.05],[.2,.3,.055],[.66,.16,.045]]});
  g.sw=p=>clamp((1.42-p[1])/.35,0,1)*.4;H.shell(.88,TAU-.88,az=>1.55,{th:.135,nu:100,nv:28,drop:az=>.36+.03*Math.cos(az*2),out:.13,back:.02,dd:.05,notch:[[1.25,.1,.04],[2.0,.1,.05],[2.8,.1,.05],[3.6,.1,.05],[4.4,.1,.05],[5.03,.1,.04]]});g.sw=0;
  /* bouquet: blush roses with lilac hearts in dark paper */
  g.bone=10;const pa=c('#37313d');g.surf((u,v)=>{const a=u*TAU,q=.016+v**.8*.125;return[Math.sin(a)*q*(1+.05*Math.sin(a*8)*v),-.2+v*.235+Math.sin(a*8)*.012*v,Math.cos(a)*q*(1+.05*Math.sin(a*8)*v)]},36,6,{col:(u,v)=>mx(dk(pa,.4),lt(pa,.12),v)});
  for(const[x,z]of[[0,0],[.052,.012],[-.052,.008],[.024,.052],[-.028,.052],[.026,-.046],[-.026,-.046],[.094,-.02],[-.094,-.022],[.082,.052],[-.082,.054],[0,.1],[.054,-.088],[-.054,-.088]]){const y=.048+(.12-Math.hypot(x,z))*.3,n=norm([x*4,1,z*4]);roseHead(g,[x,y,z],n,.036,R)}
  bow(g,[0,-.09,.074],.05,c('#f6bccb'));g.ink=.5;g.sweep([[.01,-.1,.075],[.03,-.17,.08],[.012,-.23,.07],[.035,-.29,.075]],.011,{ref:[0,0,1],flat:.14,col:c('#f6bccb'),n:8,sides:5});g.ink=1});
function roseHead(g,p,n,s,R){const u=norm(cross(n,[.3,.1,1])),v=cross(n,u),pt=(a,r,h)=>add(p,add(add(mul(u,Math.cos(a)*r),mul(v,Math.sin(a)*r)),mul(n,h)));g.ink=.55;
  g.ball(p,[s*.72,s*.6,s*.72],c('#c79ec0'),{nu:8,nv:6});
  for(let ring=0;ring<3;ring++){const m=[5,4,3][ring],r=s*[1,.68,.36][ring];for(let i=0;i<m;i++){const a=i/m*TAU+ring*.7+R()*.3,q=pt(a,r*.62,s*(.05+ring*.28)),o=norm(add(sub(q,p),mul(n,s*(.3+ring*.6))));g.sweep([pt(a-.95,r*.8,s*(.1+ring*.3)),pt(a,r*1.05,s*(.22+ring*.33)),pt(a+.95,r*.8,s*(.1+ring*.3))],t=>s*.42*Math.sin(Math.PI*clamp(.1+t*.8,0,1)),{ref:o,flat:.22,col:mx(c('#f7dcdc'),c('#b57fb0'),ring*.4),n:4,sides:5})}}g.ink=1}

const sunny=make(BIG,bigHead(6,c('#eeba95')),{id:'sunny',hair:c('#523628'),lash:true,lips:'#d57a66',iris:'#4b2a1a',iris2:'#b0713e',
  upper(x,R,p){p.fill('#c6b07e');p.folds(12,'rgba(120,92,50,.28)',80,512);p.neckline(108,70,css(c('#eeba95')),'#ab935f')},
  lower(x,R,p){p.fill('#dcc69b');p.folds(12,'rgba(146,110,64,.3)',30,512,9);for(const X of[128,384,640,896])p.line('rgba(140,104,60,.55)',5,X,20,X,512);for(const X of[70,440,584,954])p.line('rgba(140,104,60,.6)',5,X,20,X+(X<512?-26:26)*(X===70||X===584?-1:1),104);p.line('rgba(140,104,60,.5)',5,0,494,1024,494)}},
 (g,R,H,r,h)=>{const ja=c('#343c56'),hc=c('#523628'),bead=c('#b3303a');
  hips(g,6,1.05,.965);for(const s of[-1,1]){leg(g,s,r,{r:[.09,.09,.098,.11],cell:6,bot:.05,in:1.12});shoe(g,s,r,{k:1.1,h:.052,in:1.12,col:c('#2b2830'),sole:c('#17151b')})}
  g.bone=0;garment(g,womanTop,{cell:6,region:0,nv:14});
  garment(g,[[1.338,.05,.05,-.008],[1.316,.09,.064,-.006],[1.292,.142,.08],[1.25,.17,.098],[1.16,.17,.114],[1.07,.158,.11],[.995,.16,.112]],{a0:.585,a1:1.415,col:(u,v)=>mx(ja,dk(ja,.3),v>.93?.5:0),nu:30});
  for(const s of[-1,1]){g.bone=0;g.sweep([[s*.03,1.342,.045],[s*.08,1.305,.08],[s*.1,1.24,.108],[s*.074,1.185,.12]],t=>.029*Math.sin(Math.PI*clamp(.2+t*.8,0,1)),{ref:[s*.2,.1,1],flat:.2,col:lt(ja,.1),n:8,sides:7});arm(g,s,r,{skin:h.skin,r:[.04,.034,.028,.022],sleeve:[.05,.048,.045,.045],cut:.82,col:ja,cuff:dk(ja,.22),peace:true})}
  g.bone=0;g.sweep([[-.05,1.337,-.03],[0,1.35,-.052],[.05,1.337,-.03]],.018,{ref:[0,.3,-1],flat:.4,col:lt(ja,.1),n:6,sides:7});
  g.bone=5;g.ink=.5;for(let i=0;i<11;i++){const a=i/11*TAU;g.ball([-r.sh[0]+Math.cos(a)*.027,.792,Math.sin(a)*.027],[.0072,.0072,.0072],bead,{nu:6,nv:5})}g.ink=1;
  neck(g,r,h,.042);head(g,h);H.shell(-Math.PI,Math.PI,az=>{const a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az)));return a<1.15?.82+.95*Math.sin(Math.min(1.3,a*1.15)):lerp(1.735,2.1,smooth(1.15,2.4,a))},{th:.115,notch:[[0,.2,.06],[.42,.13,.045],[-.42,.13,.045]]});
  for(const s of[-1,1]){g.sw=.35;H.lock([[s*.104,1.5,.062],[s*.126,1.43,.07],[s*.118,1.36,.08],[s*.122,1.31,.076]],.012,{raw:1,ref:[s,0,.4],n:18,plain:1});g.sw=0}
  g.bone=1;const b=[0,h.c[1]+.152,-.055];g.ball(b,[.058,.052,.056],hc,{low:dk(hc,.25)});for(let i=0;i<9;i++){const a=i/9*TAU;H.lock([add(b,[Math.cos(a)*.052,-.028,Math.sin(a)*.05]),add(b,[Math.cos(a+.6)*.06,.012,Math.sin(a+.6)*.056]),add(b,[Math.cos(a+1.5)*.03,.05,Math.sin(a+1.5)*.028])],.022,{raw:1,ref:p=>sub(p,b),n:6})}
  for(const a of[.6,2.4,4.4])H.lock([add(b,[Math.cos(a)*.04,.03,Math.sin(a)*.04]),add(b,[Math.cos(a)*.075,.05,Math.sin(a)*.07]),add(b,[Math.cos(a)*.1,.036,Math.sin(a)*.095])],.0085,{raw:1,ref:[0,1,0],n:5})});

const YAMI={...BIG,sh:[.186,1.24],hip:[.084,.84],h:1.66},YSKIN=c('#dba57f'),YHAIR=c('#33261f');
/* the half-zip: deep teal shoulders, cream body, lettering across the chest */
function halfZip(x,R,p,small){p.fill('#f7f4ee');p.folds(16,'rgba(150,142,150,.42)',250,470,10);
  x.fillStyle='#17505a';x.beginPath();x.moveTo(-9,-9);x.lineTo(1033,-9);x.lineTo(1033,214);x.quadraticCurveTo(768,232,512,212);x.quadraticCurveTo(256,232,-9,214);x.closePath();x.fill();
  for(let i=0;i<10;i++)p.line('rgba(6,34,42,.28)',7,i*108+R()*40,40+R()*40,i*108+R()*60,200);p.line('rgba(6,34,42,.55)',5,0,216,256,232,512,214,768,232,1024,216);
  x.fillStyle=css(YSKIN);x.beginPath();x.moveTo(462,-9);x.lineTo(512,58);x.lineTo(562,-9);x.closePath();x.fill();
  p.line('#f3eee3',15,512,54,512,212);for(let y=58;y<210;y+=8)p.line('rgba(120,116,112,.7)',3,507,y,517,y);x.fillStyle='#d9d5cc';x.fillRect(505,196,14,26);
  x.fillStyle='#1f4a52';x.textAlign='center';x.textBaseline='middle';x.font='900 '+(small?52:50)+'px Rockwell,"Roboto Slab","Bookman Old Style",Georgia,serif';
  if(!small){const w='MONTREAL';[...w].forEach((ch,i)=>{const k=i-(w.length-1)/2;x.save();x.translate(512+k*35,270+k*k*1.6);x.rotate(k*.045);x.fillText(ch,0,0);x.restore()});x.font='900 36px Rockwell,"Roboto Slab","Bookman Old Style",Georgia,serif';[...'CANADA'].forEach((ch,i)=>x.fillText(ch,512+(i-2.5)*29,324))}else{x.font='900 96px Rockwell,Georgia,serif';x.fillText('21',512,336)}
  x.fillStyle='#e6dfd0';x.fillRect(0,470,1024,50);for(let i=0;i<80;i++)p.line('rgba(130,122,120,.35)',4,i*13,472,i*13,512)}
/* sculpted in Blender from the model sheet (art/folk.py); only the camera is added here */
LOOK.cam={id:'cam',row:7,skin:c('#d19e74'),man:true,beard:true,sheet:true,brow:'#33241f',iris:'#2c1b16',iris2:'#5b3a29',upper(x){x.fillStyle='#ece7dc';x.fillRect(-9,-9,1050,540);
    /* the words on the chest, on a gentle arch */
    const col='#1f5a60';x.fillStyle=x.strokeStyle=col;x.textAlign='center';x.textBaseline='alphabetic';x.lineJoin='round';const arch=(t,size,y,rad,sp)=>{x.font=`800 ${size}px Rockwell,"Roboto Slab",Georgia,"Times New Roman",serif`;const w=[...t].map(k=>x.measureText(k).width+sp),W_=w.reduce((a,b)=>a+b,0);let u=-W_/2;[...t].forEach((k,i)=>{const m=u+w[i]/2;u+=w[i];x.save();const a=rad?m/rad:0;x.translate(512+(rad?Math.sin(a)*rad:m),y+(rad?(1-Math.cos(a))*rad:0));x.rotate(a);x.scale(1,1.12);x.lineWidth=size*.045;x.strokeText(k,0,0);x.fillText(k,0,0);x.restore()})};
    arch('MONTREAL',156,252,1750,7);arch('CANADA',100,398,0,5)}};
const yami=()=>{const q=Fig.q<1,d=FOLK.get(q?'camL':'cam'),f=FOLK.get('cam')?.info||{},g=new Fig(),W=c('#fdf8ec');
  g.bone=10;const cb=c('#3a3a43');g.box([0,0,0],[.142,.088,.05],cb);g.box([0,.022,.002],[.146,.024,.052],c('#8d6148'));g.box([0,.055,-.002],[.054,.03,.042],cb);g.ball([.05,.049,0],[.013,.008,.013],c('#c9ccd2'));g.ball([-.05,.048,0],[.01,.007,.01],c('#e0533f'));
  g.surf((u,v)=>{const a=u*TAU,q=v<.7?.034+(v>.35?.004:0):.038*(1-(v-.7)/.3);return[Math.sin(a)*q,-.006+Math.cos(a)*q,.024+Math.min(v/.7,1)*.062-(v>.7?.012*(v-.7)/.3:0)]},18,10,{col:(u,v)=>v>.78?mx(c('#7fb0dc'),c('#1f3350'),(v-.78)*3.4):v>.35&&v<.55?c('#55555f'):c('#1e1e24')});g.ink=0;g.ball([-.012,.008,.077],[.007,.009,.003],W,{nu:7,nv:5});g.ink=1;
  if(d)joinFig(g,d);
  return{g,rig:f.rig,head:{row:7,skin:LOOK.cam.skin,...f.head},props:[at('body',[0,.86,.225])],hold:'camera',row:7}};

/* the younger one */
const boy=make(KID,kidHead(8,YSKIN,{}),{id:'boy',hair:YHAIR,brow:'#241612',brows:.034,iris:'#3a2016',iris2:'#96592f',props:[at('R',[0,-.05,.012],[1.3,0,0],false),at('L',[0,-.05,.02],[1.3,0,0],false)],
  upper(x,R,p){halfZip(x,R,p,true)},lower(x,R,p){p.fill('#35405e');p.folds(14,'rgba(10,14,40,.35)',0,512)}},
 (g,R,H,r,h)=>{const te=c('#17505a'),cr=c('#f6f1e6');
  for(const s of[-1,1]){leg(g,s,r,{r:[.036,.033,.029,.025],col:h.skin});leg(g,s,r,{r:[.054,.056,.058],cell:8,bot:.205,vs:.6});g.bone=s>0?7:9;g.sweep([[s*.05,.085,0],[s*.05,.05,0]],.031,{col:W,n:2,sides:10});shoe(g,s,r,{k:.76,h:.035,col:c('#f4f0e8'),sole:c('#17505a')})}
  g.bone=0;garment(g,[[.614,.042,.04],[.6,.066,.052],[.58,.098,.066],[.535,.109,.081],[.45,.11,.09],[.36,.114,.097],[.318,.106,.092]],{cell:8,region:0,nv:14});
  for(const s of[-1,1]){arm(g,s,r,{skin:h.skin,r:[.033,.03,.025,.02],sleeve:[.041,.041,.037,.031],cut:.377,col:t=>t<.4?te:cr,cuff:dk(cr,.08),n:16});g.bone=0;g.sweep([[s*.008,.612,.05],[s*.034,.604,.062],[s*.056,.584,.07]],t=>.021*(1-t*.6),{ref:[0,.4,1],flat:.2,col:cr,n:5,sides:6})}
  neck(g,r,h,.035);head(g,h);H.shell(-Math.PI,Math.PI,az=>{const a=Math.abs(Math.atan2(Math.sin(az),Math.cos(az)));return a<.86?1.2-.05*Math.cos(az*4):a<1.12?lerp(1.2-.05*Math.cos(az*4),1.55,smooth(.86,1.12,a)):lerp(1.55,2.05,smooth(1.12,2.2,a))},{th:.125,flare:.05,notch:[[-.55,.22,.05],[0,.26,.055],[.5,.2,.05]]});
  /* a flower for the reflection, and a packet of seeds */
  g.bone=10;g.sweep([[0,-.02,0],[.004,.07,0],[0,.13,0]],.0045,{col:c('#4f9443'),n:4,sides:5});for(let i=0;i<6;i++){const a=i/6*TAU;g.ball([Math.sin(a)*.026,.145,Math.cos(a)*.026],[.019,.009,.019],c('#fff6ea'),{nu:7,nv:5})}g.ball([0,.15,0],[.014,.011,.014],c('#ffc93d'),{nu:8,nv:5});
  g.bone=11;g.box([0,.03,0],[.075,.105,.012],c('#f2e2bd'));g.box([0,.076,.001],[.077,.016,.014],c('#17505a'));g.ink=.3;for(let i=0;i<5;i++){const a=i/5*TAU;g.ball([Math.sin(a)*.013,.026+Math.cos(a)*.013,.008],[.009,.009,.003],c('#d8433f'),{nu:6,nv:4})}g.ball([0,.026,.01],[.006,.006,.003],c('#ffc93d'),{nu:6,nv:4});g.ink=1});

return{list:{peaches,giggles,teddy,pip,ruby,rosie,sunny,cam:yami,boy},paintFaces,paintCloth,LOOK};
})();
