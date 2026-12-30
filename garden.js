'use strict';
/* What the garden remembers, and how it grows: saves, seeds, weather, seasons, the moon. */
function makeStore(){
  const KEY='yamis-garden-v1',PK='yamis-garden-photos';
  const S={t:0,day:0,play:0,secrets:{},plants:[],letters:[],months:[],bricks:[],morn:[],notes:{},built:false,fox:false,fence:false,cam:false,book:false,bro:0,over:0,far:false,home:false,city:false,end:false,first:null,lastSeen:0,season:null,weather:null,moon:null,week:null};
  let photos=[],doc=null,col=null,canWrite=false,timer=0,heard=[];
  const ARR=['letters','months','bricks','morn'],YES=['built','fox','fence','cam','book','far','home','city','end'];
  function take(o){if(!o||typeof o!=='object')return;const newer=(o.t||0)>(S.t||0),keep=JSON.parse(JSON.stringify(S));if(newer)for(const k in S)if(o[k]!==undefined)S[k]=o[k];
    S.secrets={...(o.secrets||{}),...keep.secrets};S.notes={...(o.notes||{}),...keep.notes};for(const k of ARR)S[k]=[...new Set([...(keep[k]||[]),...(o[k]||[])])];for(const k of YES)S[k]=!!(keep[k]||o[k]);
    for(const k of['play','bro','over','day'])S[k]=Math.max(keep[k]||0,o[k]||0);S.first=keep.first||o.first||null}
  try{take(JSON.parse(SAVE.get(KEY)||'null'))}catch(e){}try{photos=JSON.parse(SAVE.get(PK)||'[]')||[]}catch(e){}
  const local=()=>{try{SAVE.set(KEY,JSON.stringify(S))}catch(e){}};
  /* photos go to the browser's bigger drawer; the old small one is only a fallback */
  let drawer=null;SAVE.loadPhotos().then(async a=>{drawer=!!a;if(!a)return;const old=SAVE.get(PK);photos=a.filter(p=>!photos.some(q=>q.id===p.id)).concat(photos).sort((p,q)=>p.t-q.t);if(old!==null&&await SAVE.savePhotos(photos))SAVE.del(PK);else if(old===null&&photos.length>a.length)SAVE.savePhotos(photos);heard.forEach(f=>f())});
  function localPhotos(){if(drawer===null)return;if(drawer){SAVE.savePhotos(photos).then(ok=>{if(!ok)smallPhotos()});return}smallPhotos()}
  function smallPhotos(){let n=16;while(n>0){try{const keep=photos.filter(p=>p.kind!=='shot').concat(photos.filter(p=>p.kind==='shot').slice(-n));if(n>1&&keep.reduce((a,p)=>a+p.url.length,0)>3.2e6){n-=1;continue}SAVE.set(PK,JSON.stringify(keep));return}catch(e){n-=4}}}
  function save(){S.t=Date.now();clearTimeout(timer);timer=setTimeout(()=>{local();if(canWrite&&doc)doc.set(JSON.parse(JSON.stringify(S))).catch(()=>{})},900)}
  /* the private copy that follows the player to other devices; nothing is written until it has been read */
  if(SAVE.id==='main')(async()=>{try{const[user,db]=await Promise.all([window.claude?.use?.('user'),window.claude?.use?.('db')]);if(!user||!db)return;const id=await user.id();if(!id)return;doc=db.doc('data/users/'+id+'/garden');col=db.collection('data/users/'+id+'/lists/photos');
      const s=await doc.get();if(s.metadata?.fromCache&&!s.exists)return;if(s.exists)take(s.data());canWrite=true;
      const q=await col.get(),have=new Set(photos.map(p=>p.id));for(const d of q.docs){const p=d.data();if(p&&p.url&&/^data:image\/jpeg/.test(p.url)&&!have.has(p.id))photos.push({...p})}photos.sort((a,b)=>a.t-b.t);
      for(const p of photos)if(!q.docs.some(d=>d.data()?.id===p.id))put(p);save();heard.forEach(f=>f())}catch(e){}})();
  const put=p=>{if(canWrite&&col&&db_ok(p))db_doc(p.id).set({...p}).catch(()=>{})},db_ok=p=>p.url.length<240000,db_doc=id=>col.doc(id);
  function shrink(url,w,q=.8){return new Promise(ok=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');const k=w/Math.max(i.width,i.height);c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',q))};i.onerror=()=>ok(null);i.src=url})}
  async function addPhoto(url,o){let u;if(SAVE.visiting&&o.kind==='mem')return null;if(o.kind==='mem')u=await shrink(url,320,.72);else for(const[w,q]of[[1200,.86],[1080,.82],[900,.8],[640,.8]]){u=await shrink(url,w,q);if(!u||u.length<236000)break}if(!u)return null;const p={id:o.id||'p'+Date.now().toString(36)+(Math.random()*99|0),t:Date.now(),kind:'shot',cap:'',sub:'',...o,url:u};
    const old=photos.findIndex(q=>q.id===p.id);if(old>=0)photos.splice(old,1);photos.push(p);const shots=photos.filter(q=>q.kind==='shot');if(shots.length>40){const x=shots[0];photos.splice(photos.indexOf(x),1);if(canWrite&&col)db_doc(x.id).delete().catch(()=>{})}localPhotos();put(p);return p}
  addEventListener('pagehide',()=>{S.lastSeen=Date.now();local()});SAVE.hooks.push(()=>{S.lastSeen=Date.now();local()});
  return{S,save,addPhoto,get photos(){return photos},photo:id=>photos.find(p=>p.id===id),onSync:f=>heard.push(f)}
}

/* ---------- things you can plant that the garden did not have ---------- */
function makeMagnolia(){const R=rng(41),g=new Geo();g.tube([[0,0,0],[.05,.6,.02],[.02,1.05,0]],.085,.055,6,BARK2,BARK);g.sway=p=>clamp((p[1]-.8)/1.5,0,1)*.4;
  for(let i=0;i<9;i++){const a=i*2.4,h=.7+i*.09,r=.45+R()*.45,e=[Math.cos(a)*r,h+.6+R()*.55,Math.sin(a)*r];g.tube([[0,h,0],[e[0]*.55,h+.25,e[2]*.55],e],.035,.012,4,BARK);
    for(let k=0;k<4;k++){const p=add(e,[(R()-.5)*.42,(R()-.35)*.36,(R()-.5)*.42]),n=norm([(R()-.5)*.8,1,(R()-.5)*.8]);radial(g,p,n,6,.13,.052,.075,hex('#f3c9d6'),hex('#fffaf4'),true,R()*6,.7);dome(g,p,n,.02,.04,5,hex('#c9d47c'),hex('#f1d98a'));if(R()<.5)leaf(g,p,R()*TAU,.4,.13,.05,G2,-.2)}}return g}
function makePalm(){const R=rng(12),g=new Geo();const at=t=>[Math.sin(t*1.3)*.22,t*3.3,Math.cos(t*2)*.06-.06];for(let i=0;i<13;i++){const a=at(i/13),b=at((i+1)/13);g.cyl(a[0],a[1],a[2],.125-i*.0028,.155-i*.003,b[1]-a[1]+.03,8,mixc(hex('#8d6a48'),hex('#6d4e36'),(i%2)*.6),true)}
  const t=at(1);g.sway=p=>clamp((p[1]-2.9)/.8,0,1)*.9+clamp(Math.hypot(p[0]-t[0],p[2])-.3,0,1)*.7;
  for(let i=0;i<19;i++){const a=i*2.4,up=.95-i*.075,L=1.35+R()*.35,P=k=>{const r=L*k;return[t[0]+Math.cos(a)*r*.92,t[1]+up*r*.95-r*r*.62,t[2]+Math.sin(a)*r*.92]},s=[-Math.sin(a),0,Math.cos(a)],c=pick([hex('#6f9a4a'),hex('#86ad56'),hex('#5c8a45')],R);
    g.tube([P(0),P(.35),P(.7),P(1)],.02,.005,4,hex('#9a9a58'));for(let k=2;k<13;k++){const u=k/13,p=P(u),w=.36*Math.sin(Math.PI*Math.min(1,u*.85+.15));for(const d of[-1,1])g.tri(add(p,mul(s,.004)),add(p,[Math.cos(a)*.05,-.01,Math.sin(a)*.05]),add(add(p,mul(s,d*w)),[Math.cos(a)*.16,-.09,Math.sin(a)*.16]),c,c,mixc(c,WHITE,.18),true)}}
  g.sway=null;for(let i=0;i<4;i++){const a=i*1.57+.4,p=[t[0]+Math.cos(a)*.24,t[1]-.3,t[2]+Math.sin(a)*.24];for(let k=0;k<16;k++)g.blob([p[0]+(R()-.5)*.16,p[1]+(R()-.5)*.34,p[2]+(R()-.5)*.16],.03,.042,.03,pick([hex('#a4552c'),hex('#c47a34'),hex('#7e3f22')],R),hex('#5e2e1a'),0)}return g}
function makeDesertRose(){const R=rng(7),g=new Geo(),c=hex('#b39a80'),d=hex('#8b7461');g.blob([0,.11,0],.17,.15,.15,c,d,2,.1,3);for(let i=0;i<7;i++){const a=i*TAU/7,e=[Math.cos(a)*(.12+R()*.17),.34+R()*.26,Math.sin(a)*(.12+R()*.17)];g.tube([[Math.cos(a)*.05,.18,Math.sin(a)*.05],[e[0]*.6,.28,e[2]*.6],e],.045,.02,6,c);
    for(let k=0;k<3;k++){const p=add(e,[(R()-.5)*.13,R()*.07,(R()-.5)*.13]),n=norm([p[0]*2,1,p[2]*2+.2]);radial(g,p,n,5,.075,.042,.022,hex('#fff2ee'),hex('#e8447c'),true,R()*6,.25);dome(g,p,n,.017,.02,6,hex('#f6d27a'))}for(let k=0;k<4;k++)leaf(g,e,a+k*1.5,.3,.1,.036,G1,-.15)}return g}
function makeSprout(){const g=new Geo();g.blob([0,.005,0],.14,.03,.14,hex('#8a6442'),hex('#6a4a30'),1,.2,2);g.tube([[0,0,0],[.008,.09,0],[0,.15,0]],.009,.006,4,G2);for(const s of[-1,1])g.petal([0,.14,0],norm([s,.55,.2]),[0,1,0],.1,.035,-.02,G1,hex('#a5d262'),true);return g}

/* four that only go into the ground in their own season; once planted they stay */
function makeSeasonal(q){const R=rng(70+q),g=new Geo();g.sway=p=>clamp(p[1]/.5,0,1)*.5;
  if(q===0){const s=[[0,0,0],[.02,.26,0],[.1,.42,.02],[.24,.46,.03]];g.tube(s,.014,.007,5,G2);for(let i=0;i<4;i++)leaf(g,[0,.03,0],i*1.57+.3,.75,.24,.06,i%2?G1:G2,-.5);for(let i=0;i<6;i++){const t=i/5,x=.06+t*.17,y=.4+.05*Math.sin(t*2.4)-.02;g.tube([[x,y,.02],[x+.006,y-.05,.02]],.004,.004,4,G2);radial(g,[x+.006,y-.05,.02],[0,-1,0],6,.075,.045,.05,hex('#ff8fb4'),hex('#fff0f5'),true,i,.95)}}
  else if(q===1){g.tube([[0,0,0],[.02,.22,.01],[0,.44,0]],.018,.011,5,G2);for(let i=0;i<9;i++)leaf(g,[0,.08+i*.035,0],i*2.4,.35,.2,.085,i%2?G1:G2,-.3);for(const[x,y,z,s,a]of[[0,.47,0,1,0],[.14,.33,.08,.72,1],[-.12,.28,.1,.66,2]]){const n=norm([x*2,.8,z*2+.4]),p=[x,y,z];radial(g,p,n,5,.17*s,.12*s,.05*s,hex('#e0305c'),hex('#ff9a6a'),true,a,.35);const e=add(p,mul(n,.13*s));g.tube([p,e],.009*s,.006*s,5,hex('#ffe2a0'));for(let i=0;i<6;i++)g.blob(add(e,[(R()-.5)*.035,(R()-.5)*.035,(R()-.5)*.035]),.008,.008,.008,hex('#ffc93d'),hex('#e8942a'),0)}}
  else if(q===2){g.tube([[0,0,0],[.01,.2,.01],[0,.36,0]],.016,.011,5,G2);for(let i=0;i<8;i++)leaf(g,[0,.05+i*.03,0],i*2.4,.4,.15,.065,G2,-.3);for(const[x,y,z,s,a,b]of[[0,.4,0,1,'#d9582a','#ffb14a'],[.15,.3,.05,.75,'#a8323a','#f07a4a'],[-.13,.29,.07,.75,'#e08a1e','#ffdf7a']]){g.tube([[0,.16,0],[x,y,z]],.01,.008,4,G2);const n=norm([x*2,1,z*2+.25]);for(let k=0;k<4;k++)radial(g,add([x,y,z],mul(n,k*.016)),n,14-k*2,(.13-k*.024)*s,.034*s,(.01+k*.03)*s,hex(a),hex(b),true,k*.23,.1+k*.22)}}
  else{for(let i=0;i<7;i++)leaf(g,[0,.02,0],i*.9,.35,.17,.07,mixc(G1,hex('#6f9a8c'),.5),-.3);for(const[x,y,z,a]of[[0,.3,0,0],[.12,.22,.07,1],[-.11,.2,.08,2],[.02,.17,.15,3]]){g.tube([[0,.02,0],[x*.6,y*.7,z*.6],[x,y,z]],.01,.008,4,hex('#8aa07a'));const n=norm([x*1.6,.75,z*1.6+.4]);radial(g,[x,y,z],n,5,.1,.085,.03,hex('#e6d3ea'),hex('#ffffff'),true,a,.25);radial(g,[x,y,z],n,8,.034,.014,.03,hex('#f2d160'),hex('#fff6c8'),true,a,.6);dome(g,add([x,y,z],mul(n,.004)),n,.016,.02,6,hex('#b9cf6a'))}}return g}
const SEASONS=['spring','summer','autumn','winter'];
const SEEDS=[{k:'f0',id:0,n:'Daisy',i:'🌼'},{k:'f3',id:3,n:'Tulip',i:'🌷'},{k:'f4',id:4,n:'Poppy',i:'🌺'},{k:'f5',id:5,n:'Rose',i:'🌹'},{k:'f9',id:9,n:'Sunflower',i:'🌻'},{k:'f12',id:12,n:'Lavender',i:'🪻'},{k:'f16',id:16,n:'Iris',i:'💠'},{k:'f18',id:18,n:'Lily',i:'⚜️'},{k:'f19',id:19,n:'Moonflower',i:'🌙'},{k:'dr',n:'Desert rose',i:'🏵'},{k:'palm',n:'Date palm',i:'🌴',tree:1},{k:'mag',n:'White magnolia',i:'🤍',tree:1},{k:'s0',n:'Fairy bells',i:'🎀',q:0},{k:'s1',n:'Hibiscus',i:'🌺',q:1},{k:'s2',n:'Ember daisy',i:'🍁',q:2},{k:'s3',n:'Snow rose',i:'❄️',q:3}];
function makeGarden(A){
  const{P,store,herd,nav}=A,S=store.S,$=i=>document.getElementById(i),any=a=>a[Math.random()*a.length|0];
  /* ---------- plants ---------- */
  const herds={},CAP=170;let dirty=true,lastDraw=0,tool=null,listeners=[];
  for(const s of SEEDS){const g=s.k==='mag'?makeMagnolia():s.k==='palm'?makePalm():s.k==='dr'?makeDesertRose():s.q>=0?makeSeasonal(s.q):makeFlower(s.id,1).hi;herds[s.k]=herd(g,s.tree?24:s.k==='dr'?40:CAP);herds[s.k].o.n=0}
  herds.sprout=herd(makeSprout(),CAP);herds.sprout.o.n=0;
  const TINT={f3:['#ff5d6c','#ff9cc0','#ffd23f','#b47ae8','#ff8a3c'],f5:['#e8405f','#ff8fb0','#ffd9b8','#c81f45'],f18:['#ffffff','#ff9d3c','#ffaecb']};
  /* a plant is [seed, x, z, turn, grown 0-1, water 0-1, tint] */
  const flowers=()=>S.plants.filter(p=>p[0]!=='palm').length;
  function redraw(){const n={};for(const k in herds)n[k]=0;S.plants.forEach((p,i)=>{if(p[7])return;const[k,x,z,r,g]=p,h=herds[g<.3?'sprout':k];if(!h)return;const key=g<.3?'sprout':k;if(n[key]>=h.n)return;const big=k==='mag'||k==='palm',s=g<.3?(big?1.3:.75)+g*2.2:lerp(big?.3:.35,big?1.12:1.18,smooth(.3,1,g)),t=TINT[k]?hex(TINT[k][p[6]%TINT[k].length]):[1,1,1];h.set(n[key]++,x,0,z,r,t,s)});
    for(const k in herds){herds[k].o.n=n[k];if(n[k])herds[k].push()}dirty=false}
  const spot=()=>({x:P.x+Math.sin(P.yaw)*2,z:P.z-Math.cos(P.yaw)*2});
  function free(x,z,tree){const r=Math.hypot(x,z);return r<62&&r>14.6&&pathDist(x,z)>(tree?.35:.12)&&!colliders.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+.25)&&!S.plants.some(p=>Math.hypot(p[1]-x,p[2]-z)<(tree||p[0]==='mag'||p[0]==='palm'?.95:.42))}
  function plant(k,x,z){const s=SEEDS.find(q=>q.k===k);if(!s||s.q>=0&&s.q!==seasonNow()||S.plants.length>=CAP||!free(x,z,s.tree))return false;S.plants.push([k,+x.toFixed(2),+z.toFixed(2),+(Math.random()*TAU).toFixed(2),0,.45,Math.random()*9|0]);dirty=true;A.dig();A.burst(x,.1,z,[.55,.4,.27],14,1);if(!S.first){S.first={k,t:Date.now()}}store.save();listeners.forEach(f=>f(k,x,z,S.plants.length-1));return true}
  function water(x,z,r=2.5){let n=0;for(const p of S.plants)if(Math.hypot(p[1]-x,p[2]-z)<r){p[5]=1;n++}if(n){A.splash();dirty=true}return n}
  /* what grew while the player was away */
  if(S.lastSeen){const m=clamp((Date.now()-S.lastSeen)/1000,0,1e6);for(const p of S.plants)if(p[4]<1)p[4]=Math.min(1,p[4]+Math.min(m,240)/60*Math.min(p[5]+.15,1))}

  /* ---------- weather, seasons, moon ---------- */
  const W={kind:'clear',next:70,wet:0,bow:0,picks:0,rain:0,over:0,mist:0,snow:0,x:0,y:0,rained:0};
  const seasonNow=()=>S.season??Math.floor(S.day/2)%4,phaseIx=()=>S.moon??S.day%6,PHASE=[.38,-.12,-.62,-1.15,-.62,-.12];
  function pickWeather(){const y=seasonNow(),r=Math.random();W.kind=y===3?(r<.4?'clear':r<.6?'cloud':r<.9?'snow':'mist'):r<.52?'clear':r<.68?'cloud':r<.9?'rain':'mist';W.next=70+Math.random()*110;if(++W.picks===2&&y!==3&&!W.rained)W.kind='rain';if(W.kind==='rain')W.next=60+Math.random()*40}
  function env(E){const o=W.over,k=1-E.night*.78,g=[.6*k,.66*k,.73*k],t=[.45*k,.52*k,.61*k];E.over=o;E.top=mixc(E.top,t,o*.72);E.hor=mixc(E.hor,g,o*.7);E.fog=mixc(E.fog,g,Math.max(o*.6,W.mist*.7));E.sun=mul(E.sun,1-o*.55);E.sky=mul(E.sky,1-o*.06);E.fogD+=W.mist*.019+W.rain*.004+W.snow*.006;E.rain=W.rain;E.season=[W.x,W.y];E.moon=[PHASE[phaseIx()%6],phaseIx()%6===3?2.05:1];E.hills=1;return E}
  /* rain and snow fall round the player only */
  const drops=Array.from({length:300},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
  function fall(put,time,dim){if(W.rain>.03){const n=W.rain*300|0;for(let i=0;i<n;i++){const d=drops[i],t=(time*(1.5+d[3]*.4)+d[1])%1,x=P.x+(d[0]-.5)*17,z=P.z+(d[2]-.5)*17;put(x-t*.5,P.y+5.5-t*8.5,z,[.8,.88,1],(.5-dim*.2)*W.rain,.75,4)}}
    if(W.snow>.03){const n=W.snow*280|0;for(let i=0;i<n;i++){const d=drops[i],t=(time*(.11+d[3]*.05)+d[1])%1;put(P.x+(d[0]-.5)*20+Math.sin(time*.7+i)*.5,P.y+5-t*7.6,P.z+(d[2]-.5)*20+Math.cos(time*.5+i)*.4,[1,1,1],.92*W.snow,.05+d[3]*.05,3)}}}

  /* ---------- the seed tray ---------- */
  function setTool(k){tool=k;for(const b of $('seeds').children)b.classList.toggle('on',b.dataset.k===k)}
  for(const s of SEEDS){const b=document.createElement('button');b.dataset.k=s.k;const i=document.createElement('span');i.textContent=s.i;b.append(i,s.n);b.onclick=()=>{if(s.q>=0&&s.q!==seasonNow()){A.toast(`${s.n} seeds only wake up in ${SEASONS[s.q]}. You can pick the season under ☀️.`,3600);return}setTool(tool===s.k?null:s.k)};$('seeds').appendChild(b)}
  $('plant').onclick=()=>{const on=$('tray').hidden;for(const b of $('seeds').children){const s=SEEDS.find(q=>q.k===b.dataset.k);if(s.q>=0){const no=s.q!==seasonNow();b.style.opacity=no?.45:'';b.style.order=no?9:-1}}$('tray').hidden=!on;$('plant').classList.toggle('on',on);if(!on)setTool(null);else if(!tool)setTool('f0')};
  function closeTray(){if(!$('tray').hidden){$('tray').hidden=true;$('plant').classList.remove('on');setTool(null)}}

  /* ---------- the almanac: come back to any hour, weather, season or moon ---------- */
  const ROWS=[['Hour',[['Sunrise',.965],['Morning',.05],['Midday',.25],['Golden hour',.5],['Sunset',.63],['Evening',.76],['Midnight',.84]],v=>A.setTime(v),()=>null],
    ['Weather',[['Let it be',null],['Clear','clear'],['Cloud','cloud'],['Rain','rain'],['Mist','mist'],['Snow','snow']],v=>{S.weather=v;if(v)W.kind=v;else W.next=20;store.save()},()=>S.weather],
    ['Season',[['Let it be',null],['Spring',0],['Summer',1],['Autumn',2],['Winter',3]],v=>{S.season=v;store.save()},()=>S.season],
    ['Moon',[['Let it be',null],['Crescent',0],['Half',1],['Full',3]],v=>{S.moon=v;store.save()},()=>S.moon],
    ['Week',[['Today',null],['Sun – Wed',1],['Thu – Sat',5]],v=>{S.week=v;store.save()},()=>S.week]];
  function almanac(){const b=$('alrows');b.textContent='';for(const[n,opts,set,get]of ROWS){const h=document.createElement('h3');h.textContent=n;const d=document.createElement('div');d.className='row';for(const[t,v]of opts){const q=document.createElement('button');q.textContent=t;if(n!=='Hour'&&get()===v)q.className='on';q.onclick=()=>{set(v);if(n==='Hour')$('almanac').hidden=true;else almanac()};d.appendChild(q)}b.append(h,d)}}
  $('sun').onclick=()=>{const on=$('almanac').hidden;for(const i of['map','journal','fsheet','msheet','album'])$(i).hidden=true;if(on)almanac();$('almanac').hidden=!on};$('closeal').onclick=()=>$('almanac').hidden=true;
  const weekday=()=>S.week??new Date().getDay();

  function update(dt,time){
    S.play+=dt;W.next-=dt;if(!S.weather&&W.next<0)pickWeather();if(S.weather)W.kind=S.weather;
    const to=(k,v,r=.35)=>W[k]+=(v-W[k])*(1-Math.exp(-dt*r)),wk=W.kind,y=seasonNow();to('rain',wk==='rain'?1:0,.5);to('snow',wk==='snow'?1:0,.4);to('mist',wk==='mist'?1:wk==='rain'?.12:0);to('over',wk==='rain'?.95:wk==='cloud'?.72:wk==='snow'?.8:wk==='mist'?.45:0);
    W.wet=clamp(W.wet+dt*(W.rain>.4?.07:-.011),0,1);to('bow',W.wet>.12&&W.rain<.3&&W.over<.75&&W.snow<.1?1:0,.6);to('x',y===2?1:0,.5);to('y',y===3?1:0,.5);if(W.rain>.6){W.rained+=dt;for(const p of S.plants)p[5]=Math.max(p[5],.9)}
    let grew=false;for(const p of S.plants)if(p[4]<1&&p[5]>0){const a=p[4];p[4]=Math.min(1,p[4]+dt/(p[0]==='palm'||p[0]==='mag'?52:38)*(y===3?.7:1));p[5]=Math.max(0,p[5]-dt/70);if((a<.3)!==(p[4]<.3)||p[4]===1){dirty=true;if(p[4]===1){store.save();A.sparkle(p[1],p[0]==='palm'?2.6:.8,p[2],10,Math.hypot(p[1]-P.x,p[2]-P.z)>14)}}grew=true}
    if((grew&&time>lastDraw+.12)||dirty){lastDraw=time;redraw()}
    if(A.busy()){A.act('plant');A.act('water');return}
    if(tool&&SEEDS.find(q=>q.k===tool).q>=0&&SEEDS.find(q=>q.k===tool).q!==seasonNow())setTool('f0');if(tool){const s=SEEDS.find(q=>q.k===tool),q=spot(),ok=free(q.x,q.z,s.tree)&&S.plants.length<CAP;A.ring(q.x,q.z,ok);A.act('plant',ok?`${s.i} Plant ${s.n.toLowerCase()}`:'Find an open patch of grass',ok?()=>plant(tool,q.x,q.z):()=>{},3)}else{A.ring();A.act('plant')}
    const dry=!tool&&S.plants.some(p=>p[4]<1&&p[5]<.12&&Math.hypot(p[1]-P.x,p[2]-P.z)<2.5);A.act('water',dry?'💧 Water':null,()=>{for(const p of S.plants)if(Math.hypot(p[1]-P.x,p[2]-P.z)<2.6)A.drop([P.x,P.y-.35,P.z],[p[1],.2,p[2]]);water(P.x,P.z,2.6)},1)}
  function draw(one){for(const k in herds)if(herds[k].o.n)one(herds[k].o)}
  return{W,env,fall,update,draw,plant,water,free,flowers,weekday,seasonNow,full:()=>phaseIx()%6===3,onPlant:f=>listeners.push(f),closeTray,redraw(){dirty=true},get tool(){return tool},SEEDS,near:(x,z,r,f)=>S.plants.filter(p=>Math.hypot(p[1]-x,p[2]-z)<r&&(!f||f(p)))}
}
