'use strict';
/* Who is playing. Every person has their own garden on this device, and can carry it to another one in a small file.
   The first garden keeps the plain key names, so anything saved before there were people is still theirs. */
const SAVE=(()=>{
  const LS=(()=>{try{return localStorage}catch(e){return null}})(),PEOPLE_='yamis-garden-people',MAX=8,FACES=['🌼','🦊','🐱','🐰','🦋','🌙','🍓','🐻','🌵','🐢','👑','🌊'];
  const G='yamis-garden-v1',PH='yamis-garden-photos',C_='yamis-garden-corners',KEYS=[G,C_,'flower-stroll-names','flower-stroll-yami','flower-stroll-found','flower-stroll-missions'];
  const $=i=>document.getElementById(i),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8),raw=k=>{try{return LS.getItem(k)}catch(e){return null}},obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),json=(s,d=null)=>{try{return JSON.parse(s)??d}catch(e){return d}},line=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f<>]/g,' ').trim().slice(0,n):'';
  function people(){const p=json(raw(PEOPLE_)),L=(Array.isArray(p?.list)?p.list:[]).filter(q=>obj(q)&&/^(main|p[a-z0-9]+)$/.test(q.id)).slice(0,MAX).map(q=>({id:q.id,uid:line(q.uid,24)||uid(),name:line(q.name,16),face:FACES.includes(q.face)?q.face:FACES[0],kept:+q.kept||0}));if(!L.length)L.push({id:'main',uid:uid(),name:'',face:FACES[0],kept:0});return{now:L.some(q=>q.id===p?.now)?p.now:L[0].id,list:L}}
  const store_=p=>LS.setItem(PEOPLE_,JSON.stringify(p)),first=people(),me=first.now;try{store_(first)}catch(e){}
  const key=(k,id=me)=>id==='main'?k:id+':'+k;let locked=false;const hooks=[];
  /* ---------- photos live in the browser's bigger drawer ---------- */
  let dbp=null;const db=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open('yami-garden',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>no(r.error)}));
  const tx=async(mode,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('photos',mode),r=f(t.objectStore('photos'));t.oncomplete=()=>ok(r?.result);t.onerror=t.onabort=()=>no(t.error)})};
  const photosOf=async id=>{let a=null;try{a=await tx('readonly',s=>s.get(id))||[]}catch(e){}const old=json(raw(key(PH,id)),[]);return(a||[]).concat((Array.isArray(old)?old:[]).filter(p=>!(a||[]).some(q=>q.id===p.id)))};
  const api={me:first.list.find(q=>q.id===me),id:me,hooks,get:k=>raw(key(k)),set(k,v){if(!locked)LS.setItem(key(k),v)},del(k){if(!locked)LS.removeItem(key(k))},
    everyone:()=>people().list.map(q=>({id:q.id,name:q.name,face:q.face,me:q.id===me,x:json(raw(key(C_,q.id)),{})})),async loadPhotos(){try{return await tx('readonly',s=>s.get(me))||[]}catch(e){return null}},async savePhotos(a){if(locked)return true;try{await tx('readwrite',s=>s.put(a,me));return true}catch(e){return false}},open:show};
  const flush=()=>{for(const f of hooks)try{f()}catch(e){}};

  /* ---------- a glance at someone's garden ---------- */
  function peek(get,n){const s=json(get(G),{}),f=json(get('flower-stroll-found'),[]),m=json(get('flower-stroll-missions'),[]),x=json(get(C_),{}),len=a=>Array.isArray(a)?a.length:0;return{plants:len(s?.plants),found:len(f),missions:len(m),bricks:Array.isArray(x?.builds)?x.builds.reduce((q,l)=>q+len(l),0):0,seen:+s?.lastSeen||0,play:+s?.play||0,secrets:obj(s?.secrets)?Object.keys(s.secrets).length:0,used:obj(x)&&['fav','dress','days','dates'].some(k=>x[k]&&Object.keys(x[k]).length),photos:n||0}}
  const about=p=>[[p.found,'flower found','flowers found'],[p.plants,'planted','planted'],[p.missions,'mission done','missions done'],[p.photos,'photo','photos']].filter(q=>q[0]).slice(0,3).map(q=>`${q[0]} ${q[0]===1?q[1]:q[2]}`).join(' · ')||'A brand new garden';
  const label=q=>q.name||'My garden',day=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});

  /* ---------- changing people ---------- */
  function change(f){const p=people(),r=f(p);store_(p);Object.assign(api.me,p.list.find(q=>q.id===me)||{});return r}
  function go(id){flush();try{change(p=>{p.now=id})}catch(e){}locked=true;location.reload()}
  async function wipe(id){for(const k of[...KEYS,PH])try{LS.removeItem(key(k,id))}catch(e){}try{await tx('readwrite',s=>s.delete(id))}catch(e){}}

  /* ---------- the file ---------- */
  async function pack(){flush();const data={};for(const k of KEYS){const v=json(raw(key(k)));if(v!==null)data[k]=v}const photos=await photosOf(me);return new File([JSON.stringify({app:'yami-garden',v:1,uid:api.me.uid,name:api.me.name,face:api.me.face,at:Date.now(),data,photos})],'moonpetal-save.txt',{type:'text/plain'})}
  /* only things a garden really holds get in, whatever the file says */
  function unpack(t){const o=json(t);if(!obj(o)||o.app!=='yami-garden'||!obj(o.data))return null;const d=o.data,out={},num=Number.isFinite,s=d[G];
    if(obj(s)){const c={t:num(s.t)&&s.t>0?s.t:1};for(const k of['day','play','bro','over','lastSeen'])c[k]=num(s[k])?s[k]:0;c.secrets=obj(s.secrets)?s.secrets:{};c.notes=obj(s.notes)?s.notes:{};for(const k of['letters','months','bricks','morn'])c[k]=(Array.isArray(s[k])?s[k]:[]).filter(q=>num(q)||typeof q==='string');for(const k of['built','fox','fence','cam','book','far','home','city','end'])c[k]=!!s[k];
      for(const k of['season','moon','week'])c[k]=num(s[k])?s[k]:null;c.weather=['clear','cloud','rain','mist','snow'].includes(s.weather)?s.weather:null;c.first=obj(s.first)?s.first:null;c.plants=(Array.isArray(s.plants)?s.plants:[]).filter(p=>Array.isArray(p)&&typeof p[0]==='string'&&p.slice(1,7).length===6&&p.slice(1,7).every(num)).slice(0,200);out[G]=c}
    if(obj(d[C_]))out[C_]=d[C_];const n=d['flower-stroll-names'];if(obj(n))out['flower-stroll-names']=Object.fromEntries(Object.entries(n).filter(q=>typeof q[1]==='string').map(([k,v])=>[k,line(v,24)]));if(d['flower-stroll-yami'])out['flower-stroll-yami']=1;
    if(Array.isArray(d['flower-stroll-found']))out['flower-stroll-found']=d['flower-stroll-found'].filter(q=>Number.isInteger(q)&&q>=0&&q<20);if(Array.isArray(d['flower-stroll-missions']))out['flower-stroll-missions']=d['flower-stroll-missions'].filter(q=>typeof q==='string');
    const photos=(Array.isArray(o.photos)?o.photos:[]).filter(p=>obj(p)&&typeof p.id==='string'&&typeof p.url==='string'&&p.url.length<1.5e6&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(p.url)).slice(0,120).map(p=>({id:p.id.slice(0,40),t:num(p.t)?p.t:0,kind:p.kind==='mem'?'mem':'shot',cap:line(p.cap,160),sub:line(p.sub,300),url:p.url}));
    return{uid:line(o.uid,24)||uid(),name:line(o.name,16),face:FACES.includes(o.face)?o.face:FACES[0],at:num(o.at)?o.at:0,data:out,photos,info:peek(k=>out[k]===undefined?null:JSON.stringify(out[k]),photos.length)}}
  /* the old garden is kept in hand until every part of the new one is safely written */
  async function pour(id,f){const before=[...KEYS,PH].map(k=>[key(k,id),raw(key(k,id))]);let was;try{was=await tx('readonly',s=>s.get(id))}catch(e){}
    try{let lost=false;try{await tx('readwrite',s=>s.put(f.photos,id))}catch(e){lost=f.photos.length>0}for(const[k]of before)LS.removeItem(k);for(const k of KEYS)if(f.data[k]!==undefined)LS.setItem(key(k,id),JSON.stringify(f.data[k]));return lost?'photos':'all'}
    catch(e){for(const[k,v]of before)try{v===null?LS.removeItem(k):LS.setItem(k,v)}catch(_){}try{await tx('readwrite',s=>was?s.put(was,id):s.delete(id))}catch(_){}return null}}

  /* ---------- the sheet ---------- */
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},btn=(x,f,c)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
  let file=null,sure=null,face=0,editing=null,busy=false;const say=t=>{$('wsay').textContent=t||'';$('wsay').hidden=!t};
  async function list(){const p=people(),L=$('wlist'),rows=[];for(const q of p.list){const n=(await photosOf(q.id)).length,i=peek(k=>raw(key(k,q.id)),n),r=el('div','xrow'+(q.id===me?' now':'')),t=el('div'),b=el('b','',q.face+' '+label(q));b.dir='auto';t.append(b,el('span','',q.id===me?'Playing now · '+about(i):about(i)));r.append(t);
      if(q.id!==me)r.append(btn('Play',()=>go(q.id),'go'));r.append(btn('✎',()=>edit(q)));r.lastChild.setAttribute('aria-label','Change name of '+label(q));
      if(p.list.length>1){const x=btn(sure===q.id?'Tap again to delete':'✕',async()=>{if(sure!==q.id){sure=q.id;say(`This deletes ${label(q)} from this device: flowers, photos, bricks, everything. It can’t be undone unless you have a save file.`);list();return}sure=null;if(q.id===me)locked=true;await wipe(q.id);change(o=>{o.list=o.list.filter(z=>z.id!==q.id);if(o.now===q.id)o.now=o.list[0].id});if(q.id===me){location.reload();return}say(`${label(q)} was removed.`);list();chips()});x.setAttribute('aria-label',sure===q.id?'Tap again to delete':'Delete '+label(q));r.append(x)}
      rows.push(r)}L.replaceChildren(...rows);$('wnew').hidden=p.list.length>=MAX;const k=people().list.find(q=>q.id===me).kept;$('wkept').textContent=k?`Last save file: ${day(k)}`:'No save file yet'}
  function edit(q){editing=q?q.id:null;sure=null;say('');$('wform').hidden=false;$('wnew').hidden=true;$('wt').textContent=q?'Change the name':'Who’s this?';$('wname').value=q?.name||'';face=Math.max(0,q?FACES.indexOf(q.face):people().list.length%FACES.length);faces();$('wok').textContent=q?'Save name':'Start a new garden';$('wform').scrollIntoView({block:'nearest'})}
  const faces=()=>$('wfaces').replaceChildren(...FACES.map((f,i)=>btn(f,()=>{face=i;faces()},i===face?'on':'')));
  function done(){$('wform').hidden=true;$('wname').blur();list();chips()}
  async function prepare(){file=null;$('wkeep').disabled=true;$('wkeep').textContent='Getting it ready…';try{file=await pack();$('wkeep').disabled=false;$('wkeep').textContent='💾 Keep my garden'}catch(e){$('wkeep').textContent='Couldn’t make a file here'}}
  function show(){sure=null;$('wform').hidden=$('wfound').hidden=true;say('');$('who_').hidden=false;$('who_').scrollTop=0;list();prepare()}
  async function keep(){if(!file)return;const f=file;let ok=true;if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return;ok=false}}else ok=false;
    if(!ok){const u=URL.createObjectURL(f),a=el('a');a.href=u;a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9000)}try{change(p=>{p.list.find(q=>q.id===me).kept=Date.now()})}catch(e){}say('Your save file is ready. Keep it somewhere safe, or send it to your other phone.');list()}
  async function bring(f){say('');$('wfound').hidden=true;if(!f)return;let g=null;try{if(f.size<6e7)g=unpack(await f.text())}catch(e){}if(!g){say('That doesn’t look like a garden save file. Its name ends in “save.txt”.');return}
    const p=people(),same=p.list.find(q=>q.uid===g.uid),box=$('wfound'),acts=el('div','row'),mine=p.list.find(q=>q.id===me);box.replaceChildren(el('b','',`${g.face} ${label(g)}`),el('span','',`${about(g.info)}${g.at?' · saved '+day(g.at):''}`),acts);box.firstChild.dir='auto';
    const run=async(id,q)=>{if(busy)return;busy=true;say('Bringing the garden back…');flush();if(id===me)locked=true;const r=await pour(id,g);busy=false;if(!r){locked=false;say('There isn’t enough room on this device. Nothing was changed.');return}try{change(o=>{const x=o.list.find(z=>z.id===id);if(x)Object.assign(x,q);else o.list.push({id,...q});o.now=id})}catch(e){locked=false;if(id!==me)await wipe(id);say('There isn’t enough room on this device.');return}locked=true;if(r==='photos')alert('The garden is back, but this browser couldn’t keep its photos.');location.reload()};
    const info=peek(k=>raw(key(k)),(await photosOf(me)).length),blank=!mine.name&&!info.plants&&!info.found&&!info.missions&&!info.photos&&!info.secrets&&!info.used,q={uid:g.uid,name:g.name,face:g.face,kept:g.at};
    if(same){const s=peek(k=>raw(key(k,same.id)));box.append(el('span','',`${label(same)} is already on this device${s.seen?', last played '+day(s.seen):''}. Replacing swaps it for the one in the file.`),acts);acts.append(btn(`Replace ${label(same)}`,()=>run(same.id,q)))}
    if(blank&&!same)acts.append(btn('Bring it back',()=>run(me,q),'go'));else if(p.list.length<MAX)acts.append(btn(same?'Keep both':'Add this garden',()=>run('p'+uid(),{...q,uid:same?uid():g.uid}),'go'));else if(!same)box.append(el('span','','There’s room for eight people. Remove one first.'));acts.append(btn('Never mind',()=>{box.hidden=true}));box.hidden=false;box.scrollIntoView({block:'nearest'})}

  /* ---------- on the front gate ---------- */
  function chips(){const p=people(),w=$('wchips');w.replaceChildren(...p.list.map(q=>{const b=btn(q.face+' '+label(q),()=>{if(q.id!==me)go(q.id)},q.id===me?'on':'');b.dir='auto';b.setAttribute('aria-pressed',q.id===me);return b}),...(p.list.length<MAX?[btn('＋ Someone new',()=>{show();edit(null)})]:[]));const n=p.list.find(q=>q.id===me).name;$('whot').textContent=p.list.length>1||n?'Who’s playing?':'Playing with someone else on this phone?'}
  addEventListener('DOMContentLoaded',()=>{$('wform').onsubmit=e=>{e.preventDefault();const n=line($('wname').value,16);if(!n){say('Type a name first.');$('wname').focus();return}try{if(editing){change(p=>{const q=p.list.find(z=>z.id===editing);if(q){q.name=n;q.face=FACES[face]}});say('');done();prepare()}else{const id='p'+uid();change(p=>{p.list.push({id,uid:uid(),name:n,face:FACES[face],kept:0})});go(id)}}catch(_){say('There isn’t enough room on this device to save that.')}};
    $('wnew').onclick=()=>edit(null);$('wcancel').onclick=()=>{$('wname').blur();$('wform').hidden=true;list()};$('wkeep').onclick=keep;$('wbring').onclick=()=>$('wfile').click();$('wfile').onchange=()=>{const f=$('wfile').files[0];$('wfile').value='';bring(f)};$('wclose').onclick=()=>$('who_').hidden=true;$('wmore').onclick=show;chips();
    /* ask the browser not to tidy the gardens away */
    $('enter').addEventListener('click',()=>{if(!/Firefox/.test(navigator.userAgent))navigator.storage?.persist?.().catch(()=>{})})});
  addEventListener('unhandledrejection',e=>{if(e.reason?.name==='InvalidStateError')dbp=null});
  return api})();
