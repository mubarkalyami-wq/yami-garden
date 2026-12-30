'use strict';
/* Unpacks what art/plants.py and art/folk.py made in Blender, then starts the garden. */
/* a small reader for deflate, so older phones that cannot unzip by themselves still work */
function inflate(src,size){const out=new Uint8Array(size);let o=0,p=2,bit=0,n=0;
  const bits=k=>{while(n<k){bit|=src[p++]<<n;n+=8}const v=bit&((1<<k)-1);bit>>>=k;n-=k;return v};
  const table=L=>{const c=new Uint16Array(16),at=new Uint16Array(16),s=new Uint16Array(L.length);for(const l of L)c[l]++;c[0]=0;for(let i=1;i<16;i++)at[i]=at[i-1]+c[i-1];L.forEach((l,i)=>{if(l)s[at[l]++]=i});return{c,s}};
  const sym=t=>{let code=0,first=0,i=0;for(let l=1;l<16;l++){code|=bits(1);const c=t.c[l];if(code-c<first)return t.s[i+code-first];i+=c;first=(first+c)<<1;code<<=1}throw new Error('plants')};
  const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577];
  for(let last=0;!last;){last=bits(1);const type=bits(2);
    if(type===0){bit=n=0;const l=src[p]|src[p+1]<<8;p+=4;out.set(src.subarray(p,p+l),o);p+=l;o+=l;continue}
    let lt,dt;if(type===1){lt=table(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8));dt=table(Array(30).fill(5))}
    else{const a=bits(5)+257,b=bits(5)+1,c=bits(4)+4,q=Array(19).fill(0);for(let i=0;i<c;i++)q[[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15][i]]=bits(3);const t=table(q),L=[];
      while(L.length<a+b){const s=sym(t);if(s<16)L.push(s);else{const v=s===16?L[L.length-1]:0;let k=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);while(k--)L.push(v)}}lt=table(L.slice(0,a));dt=table(L.slice(a))}
    for(;;){const s=sym(lt);if(s<256)out[o++]=s;else if(s===256)break;else{const l=LB[s-257]+bits(LE[s-257]),d=sym(dt),k=DB[d]+bits(d<4?0:(d>>1)-1);for(let i=0;i<l;i++,o++)out[o]=out[o-k]}}}
  return out}
const PLANTS=new Map();
/* v: positions, normals, colours, [sway, tint, glow]; ix: triangles. p,n,c,m spell it out for Geo.place */
class Plant{constructor(v,ix){this.v=v;this.ix=ix}
  spell(k){const a=this.v[k],o=new Float32Array(this.ix.length*3);this.ix.forEach((i,j)=>{o[j*3]=a[i*3];o[j*3+1]=a[i*3+1];o[j*3+2]=a[i*3+2]});return o}
  get p(){return this.P??=this.spell(0)}get n(){return this.N??=this.spell(1)}get c(){return this.C??=this.spell(2)}get m(){return this.M??=this.spell(3)}}
/* other: the same plant seen in a mirror and a little lower, so neighbours differ */
function plant(name,other=0){const a=PLANTS.get(name);if(!other)return a;const k=name+'~';let b=PLANTS.get(k);
  if(!b){const p=a.v[0].slice(),n=a.v[1].slice();for(let i=0;i<p.length;i+=3){p[i]*=-1.06;p[i+1]*=.92;n[i]*=-1}PLANTS.set(k,b=new Plant([p,n,a.v[2],a.v[3]],a.ix))}return b}
/* the big things carry their own material where the plants carry a tint */
function unpackPlants(z,LIST=PLANT_LIST,TINT=1){let size=0;for(const[,v,t]of LIST)size+=t*6+v*24;const d=inflate(z,size);let o=0;
  const words=n=>{const a=new Int16Array(n);for(let i=0;i<n;i++){const w=d[o+i]|d[o+n+i]<<8;a[i]=w&1?-(w+1>>1):w>>1}o+=n*2;return a};
  for(const[name,nv,nt,S]of LIST){const w=words(nt*3),ix=new Uint16Array(nt*3);let top=0;for(let i=0;i<w.length;i++){const k=top-w[i];ix[i]=k;if(k>=top)top=k+1}
    const part=s=>{const a=new Float32Array(nv*3);for(let c=0;c<3;c++){const q=words(nv);let v=0;for(let i=0;i<nv;i++)a[i*3+c]=(v+=q[i])*(s[c]??s)}return a};
    PLANTS.set(name,new Plant([part(S/2047),part(1/31),part(1/63),part([2/63,TINT,1/20])],ix))}}
const wordsOf=d=>{let o=0;return n=>{const a=new Int32Array(n);for(let i=0;i<n;i++){const w=d[o+i]|d[o+n+i]<<8;a[i]=w&1?-(w+1>>1):w>>1}o+=n*2;return a}};
/* the friends: every corner written out as place, light, colour, [joints, sway, glow, ink] and paint */
const FOLK=new Map();
function unpackFolk(z,LIST=FOLK_LIST){let size=0;for(const[,v,t]of LIST)size+=t*6+v*32;const words=wordsOf(inflate(z,size));
  for(const[name,nv,nt,info]of LIST){const w=words(nt*3),ix=new Uint16Array(nt*3);let top=0;for(let i=0;i<w.length;i++){const k=top-w[i];ix[i]=k;if(k>=top)top=k+1}
    const q=Array.from({length:16},()=>{const a=words(nv);for(let i=1;i<nv;i++)a[i]+=a[i-1];return a}),g={p:[],n:[],c:[],m:[],t:[],info};
    const put=(a,f)=>{const o=new Float32Array(ix.length*f.length);ix.forEach((i,j)=>f.forEach((k,e)=>{o[j*f.length+e]=k(i)}));return o},s=1.6/8191;
    g.p=put(0,[0,1,2].map(k=>i=>q[k][i]*s));g.n=put(0,[3,4,5].map(k=>i=>q[k][i]/100));g.c=put(0,[6,7,8].map(k=>i=>q[k][i]/127));
    g.m=put(0,[i=>{const w=q[11][i],a=q[9][i],b=q[10][i];return w>62?b:w<1?a:a+16*b+w/63},()=>0,()=>0,i=>q[12][i]/15]);g.t=put(0,[i=>q[13][i]/2047,i=>q[14][i]/2047,i=>q[15][i]]);FOLK.set(name,g)}}
(async()=>{const go=document.getElementById('enter');
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return new Uint8Array(await r.arrayBuffer())};
  for(let i=0;;i++)try{const[a,b,c]=await Promise.all([PLANT_FILE,FOLK_FILE,THING_FILE].map(get));unpackPlants(a);unpackFolk(b);
      /* the cat, the bridge, the benches, the bakery and the house share one file */
      const n=c[0]|c[1]<<8|c[2]<<16|c[3]<<24;unpackFolk(c.subarray(4,4+n),THING_FOLK);unpackPlants(c.subarray(4+n),THING_LIST,.1);break}
    catch{if(i>2){go.textContent='The flowers didn’t load. Please refresh the page.';return}await new Promise(f=>setTimeout(f,700*(i+1)))}
  const s=document.createElement('script');s.src='main.js';document.body.append(s)})();
