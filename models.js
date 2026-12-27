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

/* Each flower returns a detailed model and a tiny far-away model made from the same head positions. */
function makeFlower(id,seed){
  const R=rng(seed*977+id*13),g=new Geo(),heads=[];
  const H=[.46,.4,.32,.68,.66,.95,.88,0,.52,1.9,.44,.92,.7,.9,0,1.4,.82,.3,.92,.55][id];
  if(id!==17)g.sway=p=>Math.pow(clamp(p[1]/Math.max(H,.6),0,1.4),1.7)*clamp(H,.4,1.3);
  const spot=(rad,lo,hi)=>{const a=R()*TAU,r=Math.sqrt(R())*rad;return[Math.cos(a)*r,lerp(lo,hi,R()),Math.sin(a)*r]};
  const tilt=(k=.35)=>norm([(R()-.5)*k*2,1,(R()-.5)*k*2+.12]);
  const base=p=>[p[0]*.45,0,p[2]*.45];
  const head=(p,n,r,col,tint=0,glow=0)=>heads.push({p,n,r,col,tint,glow});
  const yellow=hex('#ffc928'),gold=hex('#e7981c');

  if(id===0){for(let i=0;i<8;i++){const p=spot(.38,.24,H),n=tilt(.4);stem(g,base(p),p,.008);
      radial(g,p,n,12,.076,.017,.008,hex('#dfe7fa'),hex('#fffef6'),false,R());dome(g,p,n,.024,.022,7,gold,yellow);head(p,n,.07,WHITE)}
    tuftLeaves(g,R,12,.17,.03,.3)}
  else if(id===1){for(let i=0;i<11;i++){const p=spot(.38,.2,H),n=tilt(.45);stem(g,base(p),p,.006);
      radial(g,p,n,5,.05,.032,.032,gold,hex('#ffe64d'),true,R());dome(g,p,n,.012,.015,5,gold);head(p,n,.048,hex('#ffd92e'))}
    tuftLeaves(g,R,14,.14,.028,.32)}
  else if(id===2){for(let i=0;i<7;i++){const c=spot(.36,.18,H);stem(g,base(c),c,.006);
      for(let j=0;j<5;j++){const p=add(c,[(R()-.5)*.11,(R()-.3)*.05,(R()-.5)*.11]),n=tilt(.5);
        radial(g,p,n,5,.026,.014,.006,hex('#5b8ce8'),hex('#9fcaff'),false,R());dome(g,add(p,mul(n,.005)),n,.007,.006,3,yellow)}
      head(c,[0,1,0],.08,hex('#7fb0fa'))}
    tuftLeaves(g,R,16,.13,.026,.3)}
  else if(id===3){for(let i=0;i<5;i++){const p=spot(.3,.45,H),b=base(p);stem(g,b,p,.012);
      g.tint=1;for(let k=0;k<6;k++){const a=k*TAU/6+i,o=[Math.cos(a),0,Math.sin(a)],outer=k%2===0;
        g.petal(p,norm([o[0]*(outer?.62:.42),1,o[2]*(outer?.62:.42)]),[-o[0],0,-o[2]],outer?.135:.15,.052,.045,hex('#c9c2c2'),WHITE)}g.tint=0;
      head(add(p,[0,.07,0]),[0,1,0],.065,WHITE,1);
      const a=R()*TAU;leaf(g,b,a,2.2,.42,.05,G1,-.2)}
    tuftLeaves(g,R,6,.3,.045,.2)}
  else if(id===4){for(let i=0;i<5;i++){const p=spot(.34,.35,H),n=tilt(.5);stem(g,base(p),p,.008);
      radial(g,p,n,5,.105,.085,.062,hex('#b81f2c'),hex('#ff6a3d'),true,R());dome(g,p,n,.03,.035,8,hex('#2e1b2a'),hex('#6b4a5a'));head(add(p,mul(n,.03)),n,.1,hex('#f2462f'))}
    tuftLeaves(g,R,12,.22,.026,.28)}
  else if(id===5||id===6){const rose=id===5;
    for(let i=0;i<(rose?32:28);i++){const p=spot(.34,.1,rose?.68:.6),a=Math.atan2(p[2],p[0])+(R()-.5);leaf(g,p,a,(R()-.3)*1.2,.16,.065,pick([G1,G3,hex('#3f8440')],R),-.2)}
    for(let i=0;i<(rose?7:5);i++){const p=spot(.36,rose?.58:.55,H-.04),n=norm([p[0]*1.6+(R()-.5)*.4,1,p[2]*1.6+.15]);stem(g,[p[0]*.4,0,p[2]*.4],p,.01,G3);
      g.tint=1;
      if(rose){radial(g,p,n,5,.082,.064,.035,hex('#c9bcbc'),hex('#eee6e6'),true,R());
        radial(g,add(p,mul(n,.014)),n,5,.055,.047,.055,hex('#b9a8a8'),WHITE,false,R()+.6,.35);
        radial(g,add(p,mul(n,.022)),n,4,.031,.03,.045,hex('#a89494'),hex('#f2eaea'),false,R(),.8)}
      else{radial(g,p,n,9,.11,.055,.035,hex('#d8cccc'),WHITE,true,R());
        radial(g,add(p,mul(n,.018)),n,8,.076,.042,.06,hex('#cbbbbb'),WHITE,false,R()+.3,.3);
        radial(g,add(p,mul(n,.03)),n,7,.044,.028,.05,hex('#e0d4d4'),WHITE,false,R(),.6)}
      g.tint=0;head(add(p,mul(n,.03)),n,rose?.085:.11,WHITE,1)}}
  else if(id===8){for(let i=0;i<7;i++){const b=spot(.34,0,0),a=R()*TAU,dx=Math.cos(a),dz=Math.sin(a);
      const pts=[b,[b[0]+dx*.03,H*.6,b[2]+dz*.03],[b[0]+dx*.1,H*.92,b[2]+dz*.1],[b[0]+dx*.2,H*.86,b[2]+dz*.2]];g.tube(pts,.008,.004,3,G1,G2);
      for(let j=0;j<4;j++){const t=j/3,p=[b[0]+dx*lerp(.06,.2,t),H*lerp(.88,.82,t)-j*.012,b[2]+dz*lerp(.06,.2,t)],col=pick([hex('#5a6fe0'),hex('#7d8ff2'),hex('#6a63cf')],R);
        const q=add(p,[0,-.075,0]);for(let s=0;s<6;s++){const x=s*TAU/6,y=(s+1)*TAU/6,
          A=add(q,[Math.cos(x)*.032,0,Math.sin(x)*.032]),B=add(q,[Math.cos(y)*.032,0,Math.sin(y)*.032]);g.tri(p,A,B,col,mixc(col,WHITE,.3),mixc(col,WHITE,.3))}}
      head([b[0]+dx*.13,H*.82,b[2]+dz*.13],norm([dx,.4,dz]),.075,hex('#6f82ea'))}
    tuftLeaves(g,R,14,.3,.025,.3)}
  else if(id===9){for(let i=0;i<2;i++){const p=[(i-.5)*.42+(R()-.5)*.15,H*(.78+R()*.22),(R()-.5)*.3],n=norm([(R()-.5)*.3,.3,1]);
      stem(g,[p[0],0,p[2]-.05],[p[0],p[1],p[2]-.06],.03,hex('#5d8f3c'));
      for(let k=0;k<7;k++){const y=.25+k*p[1]*.11,a=k*2.4+i;leaf(g,[p[0],y,p[2]-.04],a,.35,.3,.12,pick([G1,G2],R),-.5)}
      radial(g,p,n,19,.21,.042,.02,hex('#f29a0e'),hex('#ffd21f'),true,0);
      radial(g,add(p,mul(n,.008)),n,15,.16,.032,.035,hex('#e88a08'),hex('#ffc414'),true,.2);
      dome(g,add(p,mul(n,.012)),n,.095,.045,14,hex('#8a5424'),hex('#4a2a14'));dome(g,add(p,mul(n,.035)),n,.05,.03,9,hex('#5f3618'),hex('#a86e2c'));
      radial(g,add(p,mul(n,-.015)),n,9,.13,.045,-.02,G3,G1,false,.3);head(p,n,.22,hex('#ffc41c'))}}
  else if(id===10){for(let i=0;i<9;i++){const p=spot(.36,.22,H),n=tilt(.3);stem(g,base(p),p,.009);
      const a=hex('#e96d10'),b=hex('#ffa51f'),c=hex('#ffcf3d');
      radial(g,p,n,10,.062,.028,.012,a,b,false,R());radial(g,add(p,mul(n,.012)),n,8,.048,.024,.024,a,b,false,R(),.2);
      radial(g,add(p,mul(n,.022)),n,6,.03,.018,.022,b,c,false,R(),.6);head(add(p,mul(n,.02)),n,.064,hex('#ff991a'))}
    tuftLeaves(g,R,18,.15,.022,.32)}
  else if(id===11){for(let i=0;i<8;i++){const p=spot(.4,.45,H),n=tilt(.55);stem(g,base(p),p,.006,G2);
      g.tint=1;radial(g,p,n,8,.092,.036,.014,hex('#d2c2c8'),WHITE,true,R());g.tint=0;dome(g,p,n,.02,.022,7,gold,yellow);head(p,n,.09,WHITE,1);
      for(let k=0;k<3;k++)leaf(g,[p[0]*.6,p[1]*(.25+k*.18),p[2]*.6],R()*TAU,.5,.13,.008,G2)}}
  else if(id===12){for(let i=0;i<12;i++){const p=spot(.36,H*.75,H),b=base(p);stem(g,b,p,.006,hex('#6f9a55'));
      for(let k=0;k<9;k++){const t=k/9,y=p[1]-.22+k*.028,c=pick([hex('#8a68d4'),hex('#a282e6'),hex('#7452bd'),hex('#b79cf2')],R),s=.026*(1-t*.55),a=k*2.2+i,
        q=[lerp(b[0],p[0],y/p[1])+Math.cos(a)*.012,y,lerp(b[2],p[2],y/p[1])+Math.sin(a)*.012],
        A=add(q,[Math.cos(a)*s,0,Math.sin(a)*s]),B=add(q,[Math.cos(a+2.3)*s,0,Math.sin(a+2.3)*s]),C=add(q,[Math.cos(a+4.3)*s,0,Math.sin(a+4.3)*s]),T=add(q,[0,s*1.6,0]);
        g.tri(A,B,T,c);g.tri(B,C,T,c);g.tri(C,A,T,c)}
      head([p[0],p[1]-.08,p[2]],[0,1,0],.05,hex('#9674dc'))}
    tuftLeaves(g,R,16,.24,.016,.3)}
  else if(id===13){for(let i=0;i<24;i++){const p=spot(.36,.08,.52),a=Math.atan2(p[2],p[0]);leaf(g,p,a+(R()-.5),(R()-.3),.19,.085,pick([G1,G3,G2],R),-.25)}
    for(let i=0;i<4;i++){const c=[Math.cos(i*1.7)*.22,.6+R()*.18,Math.sin(i*1.7)*.22],rad=.17+R()*.04;stem(g,[c[0]*.4,0,c[2]*.4],c,.012,G3);
      g.tint=1;g.blob(c,rad*.72,rad*.62,rad*.72,hex('#cfcfd8'),hex('#a8a8b4'),1,.1,i);
      for(let k=0;k<30;k++){const y=1-k/30*1.6,q=Math.sqrt(1-y*y),a=k*2.4,n=[Math.cos(a)*q,y,Math.sin(a)*q],p=add(c,[n[0]*rad,n[1]*rad*.85,n[2]*rad]),[u,v]=frame(n),s=.052,
        A=add(p,mul(u,s)),B=add(p,mul(v,s)),C=sub(p,mul(u,s)),D=sub(p,mul(v,s)),col=mixc(hex('#c4c4d0'),WHITE,R()),mid=add(p,mul(n,.012));
        g.tri(A,mid,B,col,WHITE,col);g.tri(B,mid,C,col,WHITE,col);g.tri(C,mid,D,col,WHITE,col);g.tri(D,mid,A,col,WHITE,col)}
      g.tint=0;head(c,[0,1,0],rad,WHITE,1)}}
  else if(id===15){for(let i=0;i<4;i++){const b=spot(.3,0,0),top=[b[0]+(R()-.5)*.1,H*(.75+R()*.25),b[2]+(R()-.5)*.1];stem(g,b,top,.018);
      for(let k=0;k<14;k++){const t=k/14,y=top[1]*(.45+t*.52),a=k*2.4,r=.055*(1-t*.5),p=[lerp(b[0],top[0],y/top[1]),y,lerp(b[2],top[2],y/top[1])],
        o=[Math.cos(a),0,Math.sin(a)],q=add(p,[o[0]*.085*(1-t*.4),-.055*(1-t*.4),o[2]*.085*(1-t*.4)]),col=pick([hex('#c4569f'),hex('#e183c2'),hex('#a94a98')],R),[u,v]=frame(norm(sub(q,p)));
        for(let s=0;s<6;s++){const x=s*TAU/6,z=(s+1)*TAU/6;g.tri(add(p,mul(o,.012)),add(q,add(mul(u,Math.cos(x)*r*.6),mul(v,Math.sin(x)*r*.6))),add(q,add(mul(u,Math.cos(z)*r*.6),mul(v,Math.sin(z)*r*.6))),col,mixc(col,WHITE,.45),mixc(col,WHITE,.45))}}
      head([top[0],top[1]*.75,top[2]],[0,1,0],.09,hex('#d06ab0'))}
    tuftLeaves(g,R,14,.32,.08,.28)}
  else if(id===16){for(let i=0;i<5;i++){const p=spot(.32,.55,H),n=[0,1,0];stem(g,base(p),p,.011);
      const a=hex('#6b4cc4'),b=hex('#a489ea'),d=hex('#46309a');
      for(let k=0;k<3;k++){const x=k*TAU/3+i,o=[Math.cos(x),0,Math.sin(x)];g.petal(p,norm([o[0]*.35,1,o[2]*.35]),mul(o,-1),.12,.052,.03,a,b);
        const y=x+1.05,q=[Math.cos(y),0,Math.sin(y)];g.petal(p,norm([q[0],.45,q[2]]),n,.14,.055,-.1,d,hex('#7b5cd0'));g.petal(add(p,[0,.004,0]),norm([q[0],.5,q[2]]),n,.07,.012,-.04,yellow,yellow,false)}
      head(add(p,[0,.04,0]),n,.085,hex('#7d60cf'))}
    for(let i=0;i<11;i++)leaf(g,spot(.25,0,0),R()*TAU,3+R()*3,.55+R()*.2,.028,pick([G1,G2],R),-.08)}
  else if(id===17){const pad=(x,z,r,col)=>{for(let s=0;s<15;s++){const a=s/16*TAU,b=(s+1)/16*TAU;g.tri([x,.012,z],[x+Math.cos(b)*r,.02,z+Math.sin(b)*r],[x+Math.cos(a)*r,.02,z+Math.sin(a)*r],hex('#6fae66'),col,col,true)}};
    pad(0,0,.52,hex('#3f8a58'));pad(.66,.2,.3,hex('#4a9660'));pad(-.45,-.5,.24,hex('#377c50'));
    const p=[0,.05,0],n=[0,1,0];
    radial(g,p,n,10,.27,.075,.11,hex('#f48fb0'),hex('#e45c8c'),true,0,.15);radial(g,add(p,[0,.025,0]),n,8,.23,.068,.13,hex('#ffb8cf'),hex('#f37fa6'),true,.3,.55);
    radial(g,add(p,[0,.04,0]),n,6,.17,.052,.09,hex('#ffe3ec'),hex('#ffa9c6'),true,.1,1.2);dome(g,add(p,[0,.04,0]),n,.05,.07,10,hex('#ffcf33'),hex('#ffe884'));
    head([0,.12,0],n,.24,hex('#f78db0'),0,.25)}
  else if(id===18){for(let i=0;i<4;i++){const p=spot(.32,.6,H),n=norm([(R()-.5),.8,.4+R()*.4]);stem(g,base(p),p,.012);
      g.tint=1;radial(g,p,n,3,.17,.048,-.055,hex('#e8d9c0'),WHITE,true,0,1.1);radial(g,p,n,3,.15,.038,-.045,hex('#e0cfb4'),WHITE,true,TAU/6,1.1);g.tint=0;
      const[u,v]=frame(n);for(let k=0;k<6;k++){const a=k*TAU/6,q=add(p,add(mul(n,.16),add(mul(u,Math.cos(a)*.045),mul(v,Math.sin(a)*.045))));g.tube([p,q],.004,.003,3,hex('#a9c25a'));dome(g,q,n,.012,.018,4,hex('#c2581e'))}
      head(add(p,mul(n,.08)),n,.13,WHITE,1);
      for(let k=0;k<5;k++)leaf(g,[p[0]*.6,p[1]*(.2+k*.13),p[2]*.6],k*2.3,.6,.22,.035,G1)}}
  else if(id===19){for(let i=0;i<34;i++){const p=spot(.36,.05,.36);leaf(g,p,Math.atan2(p[2],p[0])+(R()-.5),(R()-.2),.15,.07,pick([G3,hex('#2f6b48'),G1],R),-.25)}
    for(let i=0;i<7;i++){const p=spot(.38,.3,H),n=tilt(.6);stem(g,base(p),p,.008,G3);
      g.glow=.75;radial(g,p,n,5,.1,.072,.045,hex('#c9d6ff'),hex('#fbfcff'),true,R());radial(g,add(p,mul(n,.006)),n,5,.085,.008,.04,hex('#aebcf0'),hex('#dfe6ff'),false,R());
      dome(g,p,n,.017,.02,6,hex('#ffe98a'));g.glow=0;head(p,n,.1,hex('#eef2ff'),0,.75)}}

  const lo=new Geo();lo.sway=g.sway;
  for(const h of heads){
    const[u,v]=frame(h.n),r=h.r*1.08,P=a=>add(h.p,add(mul(u,Math.cos(a)*r),mul(v,Math.sin(a)*r))),q=[0,1,2,3,4,5].map(i=>P(i*TAU/6));
    lo.tint=h.tint;lo.glow=h.glow;for(const[a,b,c]of[[0,1,2],[0,2,3],[0,3,4],[0,4,5]])lo.tri(q[a],q[b],q[c],h.col,h.col,h.col,true);
    lo.tint=0;lo.glow=0;if(id!==17){const b=[h.p[0]*.45,0,h.p[2]*.45];lo.tri([b[0]-.018,0,b[2]],[b[0]+.018,0,b[2]],h.p,G3,G3,G2,true)}}
  if(id!==17)for(let i=0;i<4;i++){const a=i*1.7,x=Math.cos(a)*.2,z=Math.sin(a)*.2,t=Math.min(H,.7)*.55;lo.tri([x-.13,0,z],[x+.13,0,z],[x*1.3,t,z*1.3],G3,G3,G2,true)}
  /* seen from across the garden a flower is a dab of colour and a dab of green */
  const far=new Geo();far.sway=g.sway;for(const h of heads.filter((_,i)=>i%2===0||heads.length<6)){const[u,v]=frame(h.n),r=h.r*1.45,P=a=>add(h.p,add(mul(u,Math.cos(a)*r),mul(v,Math.sin(a)*r)));far.tint=h.tint;far.glow=h.glow;far.tri(P(0),P(2.1),P(4.2),h.col,h.col,h.col,true);far.tint=0;far.glow=0}
  if(id!==17)for(let i=0;i<3;i++){const a=i*2.1,x=Math.cos(a)*.15,z=Math.sin(a)*.15,t=Math.min(H,.9)*.62;far.tri([x-.17,0,z],[x+.17,0,z],[x*1.3,t,z*1.3],G3,G3,G2,true)}
  return{hi:g,lo,far};
}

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
function trunk(g,R,h,r){
  g.tube([[0,0,0],[.04,h*.45,.02],[.1,h*.8,-.03],[.08,h,0]],r,r*.6,7,BARK2,BARK);
  for(let i=0;i<5;i++){const a=i*TAU/5+R();g.tube([[Math.cos(a)*r*.6,.22,Math.sin(a)*r*.6],[Math.cos(a)*r*2,0,Math.sin(a)*r*2]],r*.4,.03,4,BARK2)}
}
/* loose clumps that break up the outline of a crown */
function tufts(g,R,t,r,sq,n,s,c0,c1){for(let i=0;i<n;i++){const u=R()*TAU,y=R()*1.9-.9,q=Math.sqrt(1-Math.min(1,y*y)),N=[Math.cos(u)*q,y,Math.sin(u)*q],p=add(t,[N[0]*r,N[1]*r*sq,N[2]*r]),[a,b]=frame(N),k=s*(.7+R()*.8),w=R()*TAU,c=mixc(c1,c0,clamp(y*.6+.5+(R()-.5)*.3,0,1)),P=j=>add(p,add(mul(N,j===0?k*.9:.0),add(mul(a,Math.cos(w+j*2.1)*k),mul(b,Math.sin(w+j*2.1)*k))));g.v(P(0),N,c);g.v(P(1),N,c);g.v(P(2),N,c)}}
function makeCherry(seed,simple){
  const R=rng(seed),g=new Geo(),tops=[];trunk(g,R,1.9,.27);
  for(let i=0;i<6;i++){const a=i*TAU/6+R()*.6,r=1+R()*.75,y=2.7+R()*.9,e=[Math.cos(a)*r,y,Math.sin(a)*r];
    g.tube([[.08,1.5+R()*.4,0],[e[0]*.5,y*.78,e[2]*.5],e],.12,.03,5,BARK);tops.push(e)}
  tops.push([0,3.9,0],[.6,3.5,.5],[-.6,3.4,-.5],[0,3.1,0]);
  g.sway=p=>clamp((p[1]-1.8)/2,0,1)*.7;
  const R2=rng(seed+500);
  const cols=[[hex('#ffe3ee'),hex('#ffb3cb')],[hex('#ffd2e2'),hex('#f79ebc')],[hex('#fff6f9'),hex('#ffc6d9')]];
  for(const t of tops){const c=pick(cols,R),r=.7+R()*.35;g.blob(t,r,r*.74,r,c[0],c[1],simple?1:2,simple?.18:.2,R()*99);
    if(simple)tufts(g,R2,t,r,.8,16,.2,c[0],c[1]);
    if(!simple)for(let i=0;i<38;i++){const R=R2,u=R()*TAU,y=R()*2-1,q=Math.sqrt(1-y*y),n=[Math.cos(u)*q,y,Math.sin(u)*q],p=add(t,[n[0]*r*1.14,n[1]*r*.86,n[2]*r*1.14]);
      radial(g,p,n,5,.11,.062,.025,hex('#ff9fbd'),pick([hex('#fff7fa'),hex('#ffe0ea')],R),false,R()*6)}}
  return g}
function makeRound(seed,simple){
  const R=rng(seed),R2=rng(seed+500),g=new Geo();trunk(g,R,1.7,.24);g.sway=p=>clamp((p[1]-1.6)/2.5,0,1)*.5;
  const cols=[[hex('#8fc45c'),hex('#3f7f45')],[hex('#7bb850'),hex('#2f6c40')],[hex('#a9cf5e'),hex('#57924a')]],c=pick(cols,R);
  for(const t of [[0,2.7,0],[.85,2.3,.2],[-.8,2.45,-.2],[.1,2.4,.85],[-.15,2.35,-.85],[.3,3.4,.1],[-.45,3.15,.35]]){const r=.68+R()*.3;g.blob(t,r,r*.82,r,c[0],c[1],simple?1:2,.16,R()*99);
    if(simple)tufts(g,R2,t,r,.86,16,.2,c[0],c[1]);
    if(!simple)for(let i=0;i<64;i++){const R=R2,u=R()*TAU,y=R()*2-1,q=Math.sqrt(1-y*y),p=add(t,[Math.cos(u)*q*r*1.08,y*r*.9,Math.sin(u)*q*r*1.08]);leaf(g,p,u,y,.2,.075,mixc(c[0],c[1],R()*.6),-.2)}}
  return g}
function makePine(seed){const R=rng(seed),g=new Geo();g.cyl(0,0,0,.2,.15,1,7,BARK2);g.sway=p=>clamp((p[1]-1)/3,0,1)*.35;
  for(let i=0;i<5;i++){const y=.7+i*.62,r=1.35-i*.21;g.cyl(0,y,0,r,.05,1.05,11,mixc(hex('#2f6650'),hex('#4a8a5e'),i/5),false,hex('#6aa870'))}
  return g}
function makeWillow(seed,simple){const R=rng(seed),g=new Geo();trunk(g,R,2.3,.32);
  for(let i=0;i<5;i++){const a=i*TAU/5;g.tube([[.05,2,0],[Math.cos(a)*.7,3.1,Math.sin(a)*.7],[Math.cos(a)*1.5,3.25,Math.sin(a)*1.5]],.11,.03,5,BARK)}
  g.sway=p=>clamp((3.8-p[1])/2.2,0,1)*1.5*clamp((p[1]-.3),0,1);
  g.blob([0,3.45,0],1.45,.7,1.45,hex('#b5d977'),hex('#6aa257'),2,.14,seed);
  for(let i=0;i<150;i++){const a=R()*TAU,r=.55+Math.sqrt(R())*1.55,top=3.65-r*r*.12,len=1.2+R()*1.6,x=Math.cos(a)*r,z=Math.sin(a)*r,c=pick([hex('#9ccc66'),hex('#b9dc7c'),hex('#7fb258')],R);
    if(simple){if(i%2)continue;const s=[-Math.sin(a)*.05,0,Math.cos(a)*.05],A=[x,top,z],B=[x*1.1,top-len,z*1.1];g.quad(sub(A,s),add(A,s),add(B,mul(s,.4)),sub(B,mul(s,.4)),c);continue}
    for(let k=0;k<7;k++){const y=top-k*len/7,out=1+k*.018,w=.045*(k%2?1:-1),px=x*out,pz=z*out,s=[-Math.sin(a)*.012,0,Math.cos(a)*.012],A=[px,y,pz],B=[px,y-len/7,pz];
      g.quad(sub(A,s),add(A,s),add(B,s),sub(B,s),c);g.tri(A,[px+Math.cos(a+1.6)*w*2.4,y-.1,pz+Math.sin(a+1.6)*w*2.4],[px,y-.2,pz],c)}}
  return g}
function makeBush(seed){const R=rng(seed),g=new Geo();g.sway=p=>p[1]*.12;const c=pick([[hex('#83bd55'),hex('#2f6b3d')],[hex('#6fae5a'),hex('#27603f')]],R);
  for(let i=0;i<4;i++){const r=.35+R()*.3;g.blob([(R()-.5)*.8,r*.6,(R()-.5)*.8],r,r*.8,r,c[0],c[1],1,.2,R()*99)}return g}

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
