'use strict';
/* Visiting: walk round a friend's garden, by username or by a link that holds the whole garden.
   Only what grows and stands in the garden is ever shared: no photos, letters, days, messages or real names. */
/* The post office for usernames: a free Firebase project (see post/README.md). Until both are filled in, only links are offered. */
const POST={project:'',key:'',store:'https://firestore.googleapis.com',login:'https://identitytoolkit.googleapis.com',renew:'https://securetoken.googleapis.com'};
function makeVisits(A,EX){
const $=i=>document.getElementById(i),GK='moonpetal-gate',V=SAVE.visiting,OK=/^[a-z0-9_]{3,16}$/,on=()=>!!(POST.project&&POST.key),name=v=>String(v||'').trim().toLowerCase().replace(/^@/,''),el=(t,k,x)=>{const e=document.createElement(t);if(k)e.className=k;if(x!==undefined)e.textContent=x;return e},btn=(x,f,k)=>{const b=el('button',k,x);b.type='button';b.onclick=f;return b};
const RUDE=/admin|moonpetal|official|support|fuck|shit|bitch|cunt|nigg|fag|rape|porn|sex|nazi|hitler|kill|dick|cock|puss|slut|whore/;
let me={user:'',key:'',seen:[]};try{const o=JSON.parse(SAVE.own.get(GK)||'null');if(o&&typeof o==='object')me={user:OK.test(o.user)?o.user:'',key:typeof o.key==='string'?o.key:'',seen:(Array.isArray(o.seen)?o.seen:[]).filter(q=>OK.test(q)).slice(0,12)}}catch(e){}
const keep=()=>{try{SAVE.own.set(GK,JSON.stringify(me))}catch(e){}},say=t=>{$('gsay').textContent=t||'';$('gsay').hidden=!t;if(t)$('gsay').scrollIntoView({block:'nearest'})};
/* ---------- a garden, folded small ---------- */
function snap(){const S=A.store.S,X=EX.X,r=v=>+(+v||0).toFixed(1),d={};for(const[k,v]of Object.entries(X.dress))if(v&&typeof v==='object')d[k]=k==='cat'?[v.b??null]:[v.c??null,v.h??null];const H=A.house.H;
  return{v:1,y:S.day,s:A.G.seasonNow(),w:S.weather||'clear',h:+(+A.clock()||0).toFixed(3),p:S.plants.map(p=>[p[0],r(p[1]),r(p[2]),r(p[3]),+(+p[4]).toFixed(2)]),b:X.builds,n:X.slot|0,d,r:{i:H.i,p:H.p,f:H.f}}}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),q=>q.charCodeAt(0)),BIG=4e5;
async function fold(o){const u=new TextEncoder().encode(JSON.stringify(o));if(!window.CompressionStream)return'0'+b64(u);return'1'+b64(new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()))}
async function unfold(t){if(typeof t!=='string'||t.length>9e4||!/^[01][\w-]+$/.test(t))return null;try{let u=un64(t.slice(1));if(t[0]==='1'){const r=new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>BIG){r.cancel();return null}L.push(value)}u=new Uint8Array(n);let at=0;for(const q of L){u.set(q,at);at+=q.length}}const o=JSON.parse(new TextDecoder().decode(u));return SAVE.clean(o)?o:null}catch(e){return null}}
/* ---------- the post office ---------- */
let pass=null;const post=async(u,o)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{...o,signal:c.signal,credentials:'omit',referrerPolicy:'strict-origin-when-cross-origin'}),j=await r.json().catch(()=>({}));return{ok:r.ok,code:r.status,j}}catch(e){return{ok:false,code:0,j:{}}}finally{clearTimeout(t)}};
const JS=o=>({method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)}),DOCS=()=>`projects/${POST.project}/databases/(default)/documents`,str=v=>({stringValue:v});
async function login(){if(pass&&pass.till>Date.now())return pass;let r;if(me.key){r=await post(`${POST.renew}/v1/token?key=${POST.key}`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(me.key)});if(r.ok){pass={id:r.j.user_id,t:r.j.id_token,till:Date.now()+3e6};me.key=r.j.refresh_token||me.key;keep();return pass}if(r.code===0||r.code>=500)return null;if(me.user)return null}
  r=await post(`${POST.login}/v1/accounts:signUp?key=${POST.key}`,JS({returnSecureToken:true}));if(!r.ok||!r.j.idToken)return null;pass={id:r.j.localId,t:r.j.idToken,till:Date.now()+3e6};me.key=r.j.refreshToken;keep();return pass}
const commit=async writes=>{const p=await login();if(!p)return{ok:false,code:0};const o=JS({writes:writes(p.id)});o.headers.authorization='Bearer '+p.t;return post(`${POST.store}/v1/${DOCS()}:commit?key=${POST.key}`,o)};
const doc=(u,id,body)=>({update:{name:`${DOCS()}/gardens/${u}`,fields:{owner:str(id),face:str(SAVE.me.face||SAVE.FACES[0]),body:str(body)}}}),own=(u,id)=>({update:{name:`${DOCS()}/owners/${id}`,fields:{name:str(u)}}});
let last='',busy=false;
async function claim(u){const body=await fold(snap()),old=me.user,r=await commit(id=>[...(old&&old!==u?[{delete:`${DOCS()}/gardens/${old}`}]:[]),{...doc(u,id,body),...(old===u?{}:{currentDocument:{exists:false}})},own(u,id)]);if(r.ok){me.user=u;last=body;keep();return'ok'}return[400,403,409,412].includes(r.code)?'taken':'offline'}
async function refresh(force){if(!on()||V||!me.user||busy)return'';busy=true;try{const body=await fold(snap());if(!force&&body===last)return'ok';const r=await commit(id=>[doc(me.user,id,body)]);if(r.ok)last=body;return r.ok?'ok':'offline'}finally{busy=false}}
async function shut(){const u=me.user,r=await commit(id=>[{delete:`${DOCS()}/gardens/${u}`},{delete:`${DOCS()}/owners/${id}`}]);if(!r.ok)return false;me.user='';last='';keep();return true}
async function visit(u,quiet){u=name(u);if(!OK.test(u)){say('Usernames have 3 to 16 letters, numbers or _.');return}if(u===me.user&&!V){say('That’s you! Your garden is right outside.');return}if(!quiet)say('Knocking on the gate…');
  const r=await post(`${POST.store}/v1/${DOCS()}/gardens/${u}?key=${POST.key}`);if(!r.ok){say(r.code===404||r.code===403?`Nobody called @${u} has opened their gate.`:'The post office isn’t answering. Try again in a moment.');return}
  const f=r.j.fields||{},g=await unfold(f.body?.stringValue);if(!g){say('That garden wouldn’t open.');return}me.seen=[u,...me.seen.filter(q=>q!==u)].slice(0,12);keep();if(!SAVE.visit({g,n:'@'+u,u,f:f.face?.stringValue}))say('There isn’t enough room in this browser to visit.')}
/* ---------- links ---------- */
const SITE=()=>location.origin+location.pathname;
async function send(o){if(matchMedia('(pointer:coarse)').matches&&navigator.share){try{await navigator.share(o);return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(`${o.text} ${o.url}`);say('Copied! Paste it in a message to a friend.')}catch(e){say('That couldn’t be copied on this browser.')}}
async function byLink(){const h=location.hash;let m;if(m=/^#at=@?([a-z0-9_]{3,16})$/.exec(h)){history.replaceState(null,'',location.pathname+location.search);if(!on()){open();say('Usernames aren’t switched on here yet. Ask your friend for a garden link.');return}open();await visit(m[1])}
  else if(m=/^#garden=([01][\w-]+)$/.exec(h)){history.replaceState(null,'',location.pathname+location.search);const g=await unfold(m[1]);if(g&&SAVE.visit({g,n:'a friend',u:'',f:''}))return;open();say('That garden link didn’t arrive whole. Ask for it again.')}}
addEventListener('hashchange',byLink);
/* ---------- the sheet ---------- */
function ui(){$('gnames').hidden=!on();$('gclaim').hidden=!!me.user;$('gmine').hidden=!!V;if(V)$('gclaim').hidden=true;$('gopen').hidden=!me.user||!!V;$('gis').textContent=me.user?`Your gate is open. Friends can find you at @${me.user}. Your garden there updates by itself while you play.`:'';$('gseen').replaceChildren(...me.seen.map(u=>btn('@'+u,()=>visit(u))));$('gseen').hidden=!me.seen.length}
function open(){EX.hideAll();say('');ui();$('gate').hidden=false;$('gate').scrollTop=0}
$('gform').onsubmit=e=>{e.preventDefault();$('guser').blur();visit($('guser').value)};
$('gclaim').onsubmit=async e=>{e.preventDefault();const u=name($('gme').value);$('gme').blur();if(!OK.test(u)){say('Use 3 to 16 letters, numbers or _.');return}if(RUDE.test(u)){say('Pick another name, please.');return}say('Painting your name on the gate…');const r=await claim(u);say(r==='ok'?`Done! You are @${u}.`:r==='taken'?`@${u} is taken. Try another.`:'The post office isn’t answering. Try again in a moment.');ui()};
$('gshare').onclick=()=>send({title:'My Moonpetal garden',text:`Come and visit my garden! I’m @${me.user} 🌷`,url:`${SITE()}#at=${me.user}`});
$('gsend').onclick=async()=>{say('Sending the newest flowers…');say(await refresh(true)==='ok'?'Your friends will see your garden as it is now.':'The post office isn’t answering. Try again in a moment.')};
let sure=0;$('gclose').onclick=async()=>{if(Date.now()-sure>6000){sure=Date.now();say('This takes your garden down and gives up the name. Tap “Close my gate” again to do it.');return}sure=0;say('Closing…');say(await shut()?'Your gate is closed. Nobody can visit now.':'The post office isn’t answering. Try again in a moment.');ui()};
$('glink').onclick=async()=>{const t=await fold(snap());send({title:'My Moonpetal garden',text:'Come for a walk in my garden 🌷',url:`${SITE()}#garden=${t}`})};
$('gatex').onclick=()=>$('gate').hidden=true;$('vhome').onclick=()=>SAVE.leave();
EX.tile(V?'🏠':'🚪',V?'Go home':'Visit a friend',V?()=>SAVE.leave():open);
if(V){$('vwho').textContent=`${V.face} ${V.user?'@'+V.user:'A friend'}’s garden`;$('vbar').hidden=false;document.body.classList.add('visiting');const h=document.querySelector('#start h1'),p=document.querySelector('#start p');h.textContent=V.user?`@${V.user}’s garden`:'A friend’s garden';p.textContent='You’re on a visit. Walk anywhere, peek into the house, take photos to keep. Nothing you do here changes their garden, or yours.';for(const i of['wmore','wchips','whot'])$(i).hidden=true;if(V.hour!==null)A.setClock(V.hour)}
else{setTimeout(()=>refresh(),25000);setInterval(()=>{if(!document.hidden&&A.entered())refresh()},300000)}
EX.ext.push({get open(){return!$('gate').hidden},update(){}});
setTimeout(byLink,0);
return{open,visit,claim,shut,refresh,snap,fold,unfold,get me(){return me}}}
