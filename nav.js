"use strict";
/* Route finding: friends stroll along the paths, over the bridge and round the trees. */
function makeNav(){
  const S=1.1,N=118,O=-N*S/2,cost=new Float32Array(N*N).fill(2.4),cx=i=>O+(i+.5)*S,ci=v=>clamp(Math.floor((v-O)/S),0,N-1);
  for(const{w,p}of PATHS)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.5);for(let k=0;k<=n;k++)for(let u=-w/2;u<=w/2;u+=.5)for(let v=-w/2;v<=w/2;v+=.5){const x=lerp(a[0],b[0],k/n)+u,z=lerp(a[1],b[1],k/n)+v;if(Math.hypot(u,v)<=w/2+.1)cost[ci(z)*N+ci(x)]=1}}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=cx(i),z=cx(j),r=Math.hypot(x,z);if(r>62.4||(r<14.5&&Math.abs(x)>1.2))cost[j*N+i]=0;else if(r<14.5)cost[j*N+i]=1.2}
  for(const[x,z,r]of colliders){const R=r+.34;for(let j=ci(z-R);j<=ci(z+R);j++)for(let i=ci(x-R);i<=ci(x+R);i++)if(Math.hypot(cx(i)-x,cx(j)-z)<R)cost[j*N+i]=0}
  const free=(x,z)=>cost[ci(z)*N+ci(x)]>0;
  const near=(x,z)=>{const a=ci(x),b=ci(z);if(cost[b*N+a]>0)return b*N+a;let best=-1,d=1e9;for(let j=Math.max(0,b-5);j<=Math.min(N-1,b+5);j++)for(let i=Math.max(0,a-5);i<=Math.min(N-1,a+5);i++)if(cost[j*N+i]>0){const q=Math.hypot(cx(i)-x,cx(j)-z);if(q<d){d=q;best=j*N+i}}return best};
  const g=new Float32Array(N*N),from=new Int32Array(N*N),mark=new Int32Array(N*N);let run=0;
  function route(x0,z0,x1,z1){
    const s=near(x0,z0),e=near(x1,z1);if(s<0||e<0)return[[x1,z1]];if(s===e)return[[x1,z1]];run++;
    const ex=e%N,ez=e/N|0,H=k=>{const a=Math.abs(k%N-ex),b=Math.abs((k/N|0)-ez);return Math.max(a,b)+.414*Math.min(a,b)},heap=[],F=[];
    const push=(k,f)=>{let i=heap.length;heap.push(k);F.push(f);while(i){const p=(i-1)>>1;if(F[p]<=f)break;heap[i]=heap[p];F[i]=F[p];i=p}heap[i]=k;F[i]=f};
    const pop=()=>{const r=heap[0],k=heap.pop(),f=F.pop(),n=heap.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&F[c+1]<F[c])c++;if(F[c]>=f)break;heap[i]=heap[c];F[i]=F[c];i=c}heap[i]=k;F[i]=f}return r};
    g[s]=0;mark[s]=run;from[s]=-1;push(s,H(s));let ok=false,left=9000;
    while(heap.length&&left--){const k=pop();if(k===e){ok=true;break}const i=k%N,j=k/N|0;
      for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){if(!di&&!dj)continue;const a=i+di,b=j+dj;if(a<0||b<0||a>=N||b>=N)continue;const q=b*N+a,c=cost[q];if(!c)continue;if(di&&dj&&(!cost[j*N+a]||!cost[b*N+i]))continue;
        const v=g[k]+c*(di&&dj?1.414:1);if(mark[q]!==run||v<g[q]-1e-4){mark[q]=run;g[q]=v;from[q]=k;push(q,v+H(q))}}}
    if(!ok)return[[x1,z1]];
    const cells=[];for(let k=e;k>=0;k=from[k])cells.push(k);cells.reverse();
    const pts=cells.map(k=>[cx(k%N),cx(k/N|0),cost[k]]),out=[];let i=0;
    const clear=(a,b,m)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.4);for(let k=0;k<=n;k++){const c=cost[ci(lerp(a[1],b[1],k/n))*N+ci(lerp(a[0],b[0],k/n))];if(!c||c>m+.01)return false}return true};
    while(i<pts.length-1){let j=i+1,m=Math.max(pts[i][2],pts[j][2]);for(let k=i+2;k<Math.min(pts.length,i+26);k++){m=Math.max(m,pts[k][2]);if(clear(pts[i],pts[k],m))j=k}out.push([pts[j][0],pts[j][1]]);i=j}
    if(free(x1,z1))out[out.length-1]=[x1,z1];return out}
  return{route,free};
}
