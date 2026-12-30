"""The friends, sculpted in Blender.   Run:  pip install bpy ; node art/notes.js ; python art/folk.py
   Bodies are built with the arms and legs held away from the body, melted into one skin
   (Voxel Remesh), creased, thinned (Decimate), and then turned back to the game's rest pose."""
import bpy, math, os, sys, zlib, json
import numpy as np
from mathutils import Vector, kdtree
from mathutils.bvhtree import BVHTree
TAU=math.tau; HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..')
V=lambda *a:np.array(a,float)
def nrm(a): a=np.asarray(a,float); l=np.linalg.norm(a); return a/l if l>1e-9 else V(0,1,0)
def hx(h): return V(*(int(h[i:i+2],16)/255 for i in(1,3,5)))
def mix(a,b,t): return np.asarray(a,float)*(1-t)+np.asarray(b,float)*t
def clamp(v,a=0.,b=1.): return max(a,min(b,v))
def sm(a,b,v): t=clamp((v-a)/(b-a)); return t*t*(3-2*t)
def cat(p,t):
    p=np.asarray(p,float);n=len(p)-1;k=clamp(t)*n;i=min(n-1,int(k));f=k-i;a=p[max(0,i-1)];b=p[i];d=p[i+1];e=p[min(n,i+2)]
    return .5*(2*b+(d-a)*f+(2*a-5*b+4*d-e)*f*f+(3*b-a-3*d+e)*f**3)
def table(rows,x):
    """smooth lookup: rows of (x, values...)"""
    R=np.asarray(rows,float);X=R[:,0]
    if X[0]>X[-1]:R=R[::-1];X=R[:,0]
    if x<=X[0]:return R[0,1:]
    if x>=X[-1]:return R[-1,1:]
    i=int(np.searchsorted(X,x))-1;t=(x-X[i])/(X[i+1]-X[i]);t=t*t*(3-2*t)*.5+t*.5;return R[i,1:]*(1-t)+R[i+1,1:]*t

# ---------------------------------------------------------------- shapes
def grid(P,cap=True):
    """rings of points, joined up"""
    n=len(P[0]);v=[q for r in P for q in r];f=[]
    for j in range(len(P)-1):
        for i in range(n):a=j*n+i;b=j*n+(i+1)%n;f+=[(a,b,b+n),(a,b+n,a+n)]
    if cap:
        for j in(0,len(P)-1):
            c=len(v);v.append(np.mean(P[j],axis=0));f+=[(c,j*n+(i+1)%n,j*n+i)if j==0 else(c,j*n+i,j*n+(i+1)%n)for i in range(n)]
    return np.array(v),f
def sup(a,e):s,c=math.sin(a),math.cos(a);return math.copysign(abs(s)**e,s),math.copysign(abs(c)**e,c)
def stack(rows,y0,y1,m=40,n=48,e=.85):
    """a body lying in level slices: rows of (y, half width, front, back)"""
    P=[]
    for j in range(m+1):
        y=y0+(y1-y0)*j/m;w,zf,zb=table(rows,y);P.append([V(sup(i/n*TAU,e)[0]*w,y,(zf+zb)/2+sup(i/n*TAU,e)[1]*(zf-zb)/2)for i in range(n)])
    return grid(P)
def tube(pts,rad,m=24,n=20,flat=1.,ref=V(0,0,1),cap=True):
    P=[]
    for j in range(m+1):
        t=j/m;p=cat(pts,t);d=nrm(cat(pts,min(1,t+.02))-cat(pts,max(0,t-.02)));N=nrm(ref-d*(d@ref));B=np.cross(d,N);r=rad(t)if callable(rad)else rad;P.append([p+(B*math.cos(a)+N*math.sin(a)*flat)*r for a in(i/n*TAU for i in range(n))])
    return grid(P,cap)
def ball(c,r,n=20,m=12):
    P=[[V(c[0]+r[0]*math.sin(b)*math.cos(a),c[1]+r[1]*math.cos(b),c[2]+r[2]*math.sin(b)*math.sin(a))for a in(i/n*TAU for i in range(n))]for b in((j+.02)/(m+.04)*math.pi for j in range(m+1))];return grid(P)
def turn(m,p,a,ax='z'):
    c,s=math.cos(a),math.sin(a);R={'z':[[c,-s,0],[s,c,0],[0,0,1]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'x':[[1,0,0],[0,c,-s],[0,s,c]]}[ax];return(np.asarray(m[0])-p)@np.array(R).T+p,m[1]
def flip(m):return np.asarray(m[0])*V(-1,1,1),[(a,c,b)for a,b,c in m[1]]

# ---------------------------------------------------------------- Blender's tools
def obj(v,f):
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes):bpy.data.meshes.remove(m)
    m=bpy.data.meshes.new('m');m.from_pydata([tuple(map(float,p))for p in v],[],[tuple(map(int,q))for q in f]);m.update();o=bpy.data.objects.new('o',m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;return o
def baked(o):
    dg=bpy.context.evaluated_depsgraph_get();dg.update();e=o.evaluated_get(dg);m=e.to_mesh();m.calc_loop_triangles();v=np.array([q.co for q in m.vertices]);n=np.array([q.normal for q in m.vertices]);f=[tuple(t.vertices)for t in m.loop_triangles];e.to_mesh_clear();return v,n,f
def melt(parts,vox,smooth=4,k=.5):
    v=[];f=[]
    for a,b in parts:q=len(v);v+=list(a);f+=[tuple(i+q for i in t)for t in b]
    o=obj(v,f);m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox
    if smooth:s=o.modifiers.new('s','SMOOTH');s.iterations=smooth;s.factor=k
    return baked(o)
def normals(v,f):
    v=np.asarray(v);T=np.array(f);n=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]);N=np.zeros_like(v)
    for k in range(3):np.add.at(N,T[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1),1e-12)[:,None]
def slim(v,f,count):
    if len(f)<=count:return np.asarray(v),f
    o=obj(v,f);d=o.modifiers.new('d','DECIMATE');d.ratio=count/len(f);a,_,b=baked(o);return a,b
def press(v,n,strokes):
    """push folds in (negative) or out along soft strokes: (points, radius, depth)"""
    v=v.copy()
    for pts,r,d in strokes:
        P=np.array([cat(pts,t)for t in np.linspace(0,1,14)]);best=np.full(len(v),9.);at=np.zeros(len(v))
        for i in range(13):
            a,b=P[i],P[i+1];ab=b-a;t=np.clip(((v-a)@ab)/(ab@ab+1e-12),0,1);q=np.linalg.norm(v-(a+t[:,None]*ab),axis=1);k=q<best;best[k]=q[k];at[k]=(i+t[k])/13
        v+=n*(d*np.exp(-(best/r)**2)*np.sin(np.pi*np.clip(at*.9+.05,0,1))**.6)[:,None]
    return v
def cut(v,n,f,field):
    """split triangles along field=0 so colours can meet on a clean line"""
    v=list(v);n=list(n);h=[field(p)for p in v];new={};out=[]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in new:
            lo,hi=0.,1.
            for _ in range(12):
                t=(lo+hi)/2
                if(field(mix(v[a],v[b],t))>0)==(h[a]>0):lo=t
                else:hi=t
            new[k]=len(v);v.append(mix(v[a],v[b],t));n.append(nrm(mix(n[a],n[b],t)));h.append(0.)
        return new[k]
    for t in f:
        s=[h[i]>0 for i in t]
        if all(s)or not any(s):out.append(t);continue
        k=next(i for i in range(3)if s[i]!=s[(i+1)%3]and s[i]!=s[(i+2)%3]);a,b,c=t[k],t[(k+1)%3],t[(k+2)%3];p,q=mid(a,b),mid(a,c);out+=[(a,p,q),(p,b,c),(p,c,q)]
    return np.array(v),np.array(n),out

# ---------------------------------------------------------------- a figure being put together
class Folk:
    def __init__(s,rig,arm,leg):s.rig=rig;s.r=.056;s.reshape=False;s.q=(rig['sh'][1]-rig['el'])/.213;s.ql=(rig['hip'][1]-rig['kn'])/.325;s.arm=arm;s.leg=leg;s.rows=[];s.low=[]
    def bind(s,p,kind):
        """which two joints move this point, and how much the second one counts; also the way back to the rest pose"""
        r=s.rig;x=1 if p[0]>=0 else-1
        if kind=='top':
            S=V(x*r['sh'][0],r['sh'][1],0);d=V(x*math.sin(s.arm),-math.cos(s.arm),0);q=s.q;t=(p-S)@d/q;e=(r['sh'][1]-r['el'])/q;b=2 if x>0 else 4;side=nrm(V(math.cos(s.arm)*x,math.sin(s.arm),0))@(p-S)/q
            if t>e-.05 and side>-s.r-.022:w=sm(e-.045,e+.045,t);return b,b+1,w,(S,-x*s.arm,1.)
            w=sm(-.06,.085,t+.3*side)*sm(-s.r-.059,-s.r-.004,side);return 0,b,w,(S,-x*s.arm,w)
        if kind=='low':
            S=V(x*r['hip'][0],r['hip'][1],0);d=V(x*math.sin(s.leg),-math.cos(s.leg),0);q=s.ql;t=(p-S)@d/q;e=(r['hip'][1]-r['kn'])/q;b=6 if x>0 else 8
            if t>e-.07:w=sm(e-.065,e+.065,t);return b,b+1,w,(S,-x*s.leg,1.)
            w=sm(-.06,.09,t)*sm(.0,.035*q,abs(p[0]));return 0,b,w,(S,-x*s.leg,w)
        if kind=='neck':return 0,1,sm(r['neck'][1]-.02,r['neck'][1]+.045,p[1]),None
        return kind,0,0,None
    def add(s,v,n,f,kind,color,ink=1.,tag=0,uv=None,low=False,glow=0.,uv3=None,each=False,shaped=False):
        """color(centre)->a colour, or a function of the point; tag: what the shader should do with it"""
        L=s.low if low else s.rows;info=[]
        if kind==1 and s.reshape and not shaped:v=np.asarray(v)*V(1.06,.95,1)+V(0,1.385*.05-.010,0)
        for p,m in zip(v,n):
            a,b,w,back=s.bind(p,kind)
            if back:
                S,ang,k=back;c,q=1+k*(math.cos(ang)-1),k*math.sin(ang)
                # the shader blends the two joints' matrices, so undo exactly that blend
                c2,q2=1+k*(math.cos(-ang)-1),k*math.sin(-ang);M=np.array([[c2,-q2,0],[q2,c2,0],[0,0,1]]);I=np.linalg.inv(M);p=I@(p-S)+S;m=nrm(I@m)
            info.append((p,m,a,b,w))
        v=np.asarray(v);n=np.asarray(n);Q=np.array(f);G=np.cross(v[Q[:,1]]-v[Q[:,0]],v[Q[:,2]]-v[Q[:,0]]);turned=(G*(n[Q].sum(1))).sum()<0
        for t in f:
            if np.cross(v[t[1]]-v[t[0]],v[t[2]]-v[t[0]])@(n[t[0]]+n[t[1]]+n[t[2]])<0 if each else turned:t=(t[0],t[2],t[1])
            cen=(v[t[0]]+v[t[1]]+v[t[2]])/3;c=color(cen)if callable(color)else color
            if c is None:continue
            g=tag(cen)if callable(tag)else tag
            for i in t:
                p,m,a,b,w=info[i];col=c(v[i])if callable(c)else c;u=uv3(v[i],cen)if uv3 and g==2 else uv(v[i])if uv else(0,0);k=ink(v[i])if callable(ink)else ink
                L.append((*p,*m,*col,a,b,w,k,*u,g))
    def part(s,m,kind,color,count,lo=None,cuts=(),smooth=None,**k):
        """thin a sculpted piece, keep its fine shading, cut the colour lines"""
        if len(m)==3:v,n,f=m
        else:
            v,f=np.asarray(m[0]),m[1];n=normals(v,f)
            a,b,c=(v[np.array(f)[:,i]]for i in range(3))
            if (np.cross(a,b)*c).sum()<0:f=[(p,q,o)for p,o,q in f];n=-n  # inside out
        T=kdtree.KDTree(len(v))
        for i,p in enumerate(v):T.insert(p,i)
        T.balance()
        for c,low in((count,False),(lo or max(24,int(count*.3)),True)):
            a,g=slim(v,f,c);N=np.array([nrm(sum(n[i]*(1/(d+1e-4))for _,i,d in T.find_n(p,4)))for p in a])
            if smooth:N=np.array([smooth(p,q)for p,q in zip(a,N)])
            if kind==1 and s.reshape:a=np.asarray(a)*V(1.06,.95,1)+V(0,1.385*.05-.010,0)
            for h in cuts:a,N,g=cut(a,N,g,h)
            s.add(a,N,g,kind,color,low=low,shaped=True,**k)
    def pen(s,m,strokes,kind,col,lift=.0011):
        """ink lines and soft shadow shapes drawn on the surface: (points, width)"""
        B=BVHTree.FromPolygons([Vector(p)for p in m[0]],m[-1])
        for pts,w in strokes:
            q=14;P=[];N=[]
            for j in range(q+1):
                p,n,_,_=B.find_nearest(Vector(cat(pts,j/q)));P.append(np.array(p));N.append(np.array(n))
            P=np.array(P);v=[];nn=[]
            for j in range(q+1):
                d=nrm(P[min(q,j+1)]-P[max(0,j-1)]);sd=nrm(np.cross(N[j],d));r=w*max(.06,math.sin(math.pi*(.04+.92*(j/q)**.8)))
                for x in(-1,1):
                    p,n,_,_=B.find_nearest(Vector(P[j]+sd*r*x));v.append(np.array(p)+np.array(n)*lift);nn.append(np.array(n))
            f=[t for j in range(q)for t in((2*j,2*j+1,2*j+3),(2*j,2*j+3,2*j+2))]
            for low in(False,True)if w>.0025 else(False,):s.add(np.array(v),np.array(nn),f,kind,col,ink=0.,low=low,tag={'top':-1,'low':-2}.get(kind,0))

INK=hx('#241a1a');WHITE=hx('#ece7dc')
def hands(F,X,W,K,SK,SK2,peace=False,nail=None,count=900):
    q=lambda x,y,z:V(X+x*K,W+y*K,z*K)
    hp=[tube([q(0,.035,0),q(0,.0,0),q(0,-.03,.001)],lambda t:(.0215+.003*t)*K,14,20,1.18),ball(q(-.001,-.044,.0),V(.0135,.031,.0275)*K),ball(q(-.006,-.036,.016),V(.012,.021,.014)*K)]
    for i,(z,l,b)in enumerate(((.0215,.047,.0),(.0073,.053,.002),(-.0070,.050,.004),(-.0200,.040,.007))):
        c=.010+b
        if peace:
            pts=[q(.001,-.056,z*.94),q(.0,-.085,z+(.007,-.005)[i]),q(.0,-.066-l,z+(.018,-.012)[i])]if i<2 else[q(.001,-.056,z*.94),q(-.010,-.078,z),q(-.024,-.062,z)]
            hp.append(tube(pts,.0083*K,16,14));hp.append(ball(pts[2],V(.0078,.0078,.0078)*K));continue
        hp.append(tube([q(.001,-.056,z*.94),q(.0015,-.066-l*.28,z),q(-.004-c*.4,-.066-l*.68,z*.97),q(-.012-c,-.064-l*.97,z*.92)],lambda t:.0083*K*(1-.16*t)*(1 if t<.93 else .8),16,14));hp.append(ball(q(-.012-c,-.064-l*.97,z*.92),V(.0068,.0068,.0068)*K))
    hp.append(tube([q(-.003,-.016,.016),q(-.006,-.036,.033),q(-.010,-.056,.040),q(-.013,-.073,.0395)],lambda t:(.0112-.0032*t)*K,16,14));hp.append(ball(q(-.013,-.0735,.0395),V(.0078,.009,.0078)*K))
    hv,hn,hf=melt(hp,.0027*K,3,.5)
    for x in(-1,1):
        m=(hv,hf)if x>0 else flip((hv,hf));F.part(m,3 if x>0 else 5,lambda c:(lambda p:mix(SK,SK2,.32*sm(W-.09*K,W-.128*K,p[1]))),count,int(count*.25),ink=.8)
        if nail is not None:
            for i,(z,l)in enumerate(((.0215,.047),(.0073,.053),(-.0070,.050),(-.0200,.040))):
                e=ball(q(-.0135-(0,.002,.004,.007)[i],-.068-l*.99,z*.92),V(.0066,.0080,.0062)*K,10,6);F.part(e if x>0 else flip(e),3 if x>0 else 5,nail,40,24,ink=0.)
        if peace:continue
        F.pen(m,[([q(-.0095,-.062,z)*V(x,1,1),q(-.0105,-.078,z)*V(x,1,1),q(-.017,-.1,z*.95)*V(x,1,1)],.0008*K)for z in(.0145,.0002,-.0135)]+[([q(.012,-.058,z)*V(x,1,1),q(.011,-.078,z)*V(x,1,1),q(.004,-.1,z*.95)*V(x,1,1)],.0009*K)for z in(.0145,.0002,-.0135)],3 if x>0 else 5,mix(SK2,INK,.45),.0008*K)

def shoes(F,X,K,yaw,SHO,sole_,skin,lace_=None,n=760,tall=1.):
    sh=[(-.066,.012,.050),(-.060,.026,.074),(-.045,.0345,.090),(-.015,.0375,.092),(.012,.0385,.088),(.04,.0415,.076),(.07,.0455,.060),(.10,.0465,.050),(.125,.0415,.043),(.142,.029,.036),(.150,.011,.027)]
    P=[]
    for j in range(45):
        zz=-.066+.216*j/44;w,hh=table(sh,zz);P.append([V(sup(a,.82)[0]*w*(1 if sup(a,.82)[1]<0 else(1-.36*sup(a,.82)[1]**1.4)),.018+max(-.012,sup(a,.82)[1]*(hh-.018)),zz)for a in(i/32*TAU for i in range(32))])
    upv,upn,upf=melt([grid(P),tube([V(0,.07,-.018),V(0,.098,-.019)],.0375,8,24,1.12)],.0042,4,.5)
    P=[]
    for y,g in((0.,.93),(.003,1.),(.020,1.02),(.024,.97)):
        r=[]
        for i in range(44):
            a=i/44*TAU;zz=.042+.112*math.cos(a);w=table(sh,min(.149,max(-.065,zz)))[0];r.append(V(math.copysign(max(.0,(w+.0045)),math.sin(a))*g*min(1,abs(math.sin(a))**.35 if abs(math.cos(a))>.86 else 1),y+.004*max(0,(zz-.11)/.04)*(y>0),.042+(zz-.042)*g))
        P.append(r)
    sole=grid(P)
    lace=[]
    for i in range(5):
        zz=.022+i*.0125;y=table(sh,zz)[1]+.0015;lace.append([V(-.019,y-.0085,zz),V(-.008,y,zz+.001),V(.008,y,zz+.004),V(.019,y-.0085,zz+.005)])
    lace+=[[V(0,.091,.020),V(x*.014,.099,.026),V(x*.026,.092,.034),V(x*.018,.084,.034),V(x*.003,.089,.024)]for x in(-1,1)]+[[V(0,.090,.021),V(x*.012,.088,.034),V(x*.021,.077,.045)]for x in(-1,1)]
    for x in(-1,1):
        b=7 if x>0 else 9
        def place(m):
            a=np.asarray(m[0]);g=m[-1];a,g=(a,g)if x>0 else flip((a,g));a,_=turn((a*V(1,tall,1)*K,g),V(0,0,0),x*yaw,'y');return a+V(x*X,0,-.004*K),g
        F.part(place((upv,upf)),b,SHO,n,int(n*.3));F.part(place(sole),b,sole_,int(n*.4),int(n*.15));U=place((upv,upf))
        toe=[place((np.array(q),[(0,1,2)]))[0]for q in([V(-.044,.036,.075),V(-.025,.06,.088),V(0,.058,.094),V(.025,.06,.088),V(.044,.036,.075)],[V(-.036,.03,-.02),V(-.036,.062,-.012),V(-.034,.084,.004)],[V(.036,.03,-.02),V(.036,.062,-.012),V(.034,.084,.004)])]
        F.pen(U,[(t,.0011*K)for t in toe],b,mix(SHO,INK,.75),.0012*K)
        for i,l in enumerate(lace if lace_ is not None else[]):
            m=place(tube(l,.0024,8,6));F.part(m,b,lace_,64,20 if i<5 else 24,ink=.3)
        F.part(tube([V(x*X,.155*K,-.016*K),V(x*X,.085*K*tall,-.02*K)],.0335*K,6,18,1.1),b,skin,110,50,ink=.6)

# ================================================================ everyone else, from the notes that people.js keeps (art/notes.js)
def friend(id,d):
    R=d['rig'];h=d['head'];kid=bool(R.get('kid'));C=d['clay'];get=lambda k:[o for a,o in C if a==k];AR=1.0 if kid else .72;LE=.10
    rig=dict(R);F=Folk(rig,AR,LE);sk=V(*h['skin']);sk2=mix(sk,hx('#a85a3c'),.42);k=R['k'];hipx,hipy=R['hip'][:2];shx,shy=R['sh'][:2];g=.55 if kid else 1.
    def cuv(cell,reg,u,v):return((cell%2)+.006+u*.988)/2,((cell>>1)+(reg+.012+clamp(v)*.976)*.5)/5
    ang=lambda x,z:math.atan2(x,z)/TAU+.5
    # ---- the top, sleeves and all
    T=get('top')[0];J=(get('jacket')or[None])[0];M=J or T;L=sorted([[q[0],q[1],(q[2]+(q[3]if len(q)>3 else 0)),-q[2]+(q[3]if len(q)>3 else 0)]for q in M['list']],reverse=True);y1,y0=L[0][0],L[-1][0]
    def body(L,ruf=0,rn=1,sq=.9):
        v,f=stack(L,L[0][0],L[-1][0],60,64,sq);v=np.array(v)
        if ruf:
            for p in v:t=clamp((L[0][0]-p[1])/(L[0][0]-L[-1][0]));p[[0,2]]*=1+ruf*t**3*math.sin(ang(p[0],p[2])*TAU*rn)
        return v,f
    A=[o for o in get('arm')if o['s']>0][0];SH=V(shx,shy,0);D=V(math.sin(AR),-math.cos(AR),0);up=nrm(V(math.cos(AR),math.sin(AR),0));at=lambda t,o=0,z=0:SH+D*t+up*o+V(0,0,z)
    cut_=A.get('cut')or R['wr'];Ls=shy-cut_;Q=A.get('sleeve')or A['r'];rad=lambda t:cat([[q]for q in Q],clamp(t/Ls))[0]
    cuff=.022*g if A.get('cuff')else 0;puff=max(Q)>Q[0]*1.25
    def sr(t):
        r=rad(t)
        if t<.03*g:r*=mix(.45,.97,sm(-.10*g,.03*g,t)) if not puff else mix(.45,1,sm(-.08*g,.02*g,t))
        if t>Ls-.004*g:r*=.8
        if cuff and t>Ls-cuff:r*=1.05
        return float(r)
    arm=tube([at(-.09*g),at(Ls*.3),at(Ls*.7),at(Ls)],lambda t:sr(-.09*g+(Ls+.09*g)*t),64,28,1.05)
    v,n,f=melt([body(L,M.get('ruf')or 0,M.get('rn')or 1,M.get('sq')or .9),arm,flip(arm)],.0078 if not kid else .0052,6,.5)
    F.r=max(Q)*.96/F.q
    fold=[]
    if Ls>.2*g:
        e=shy-R['el']
        for t,d_ in((e-.03*g,-.0045),(e+.03*g,-.004),(e,.003)):fold+=[([at(t-.01*g,.04*g,.03*g),at(t+.008*g,0,.045*g),at(t,-.045*g,.025*g)],.010*g+.001,d_*g),([at(t-.01*g,.04*g,-.03*g),at(t+.008*g,0,-.045*g),at(t,-.045*g,-.025*g)],.010*g+.001,d_*g)]
    tw=lambda y:table(L,y)[0]
    wa=y0+.10*g;fold+=[([V(tw(shy-.10*g)*.97,shy-.10*g,.03*g),V(tw(shy-.13*g)*.8,shy-.14*g,.075*g),V(tw(shy-.18*g)*.5,shy-.19*g,.095*g)],.013*g+.002,-.004*g),([V(tw(wa)*.97,wa+.03*g,.04*g),V(tw(wa)*.7,wa-.01*g,.08*g),V(tw(wa)*.3,wa-.02*g,.1*g)],.013*g+.002,-.004*g)]
    fold+=[([p*V(-1,1,1)for p in q],r_,z)for q,r_,z in fold];v=press(v,n,fold);n=normals(v,f)
    inarm=lambda p:(V(abs(p[0]),p[1],p[2])-SH)@D
    sx=min(tw(shy-.05*g),shx+.02*g)*.97
    seam=lambda p:abs(p[0])-(sx+.10*max(0,shy-.02*g-p[1])-.16*max(0,p[1]-shy-.02*g))
    isarm=lambda p:seam(p)>0 and inarm(p)>-.06*g
    col=[V(*q)for q in A['col']];sw=[i for i in range(1,41)if np.abs(col[i]-col[i-1]).max()>.04];cu=V(*A['cuff'])if cuff else None;other=[V(*q)for q in[o for o in get('arm')if o['s']<0][0]['col']];cu2=V(*[o for o in get('arm')if o['s']<0][0]['cuff'])if cuff else None
    ycoll=lambda p:p[1]-(L[0][0]-.012*g)
    openf=lambda p:min(.056-abs(p[0]),p[2]-.034)
    ty0,ty1=(T.get('y0')or T['list'][0][0]),(T.get('y1')or T['list'][-1][0])
    def top(c):
        if c[1]>L[0][0]-.004*g or c[1]<y0+.0035*g and abs(c[0])<sx:return None if c[1]>L[0][0]-.004*g else V(*M['col'])*.7 if J else V(.8,.76,.74)
        if isarm(c):
            t=inarm(c);K,U=(col,cu)if c[0]>0 else(other,cu2)
            return U if cuff and t>Ls-cuff else K[int(clamp(t/Ls)*40)]
        if J:return None if openf(c)>0 else V(*M['col'])
        return V(.99,.97,.93)
    def tuv(cell,reg,a,b):
        def fn(p,c):
            u=ang(p[0],p[2]);w=ang(c[0],c[2])
            if u-w>.5:u-=1
            if w-u>.5:u+=1
            return cuv(cell,reg,clamp(u),(a-p[1])/(a-b))
        return fn
    back=lambda p:p[0]if p[2]<0 else 1
    cuts=[lambda p:p[1]-L[0][0]+.004*g,seam]+[lambda p,i=i:inarm(p)-Ls*i/40 if isarm(p)else-1 for i in sw]+([lambda p:inarm(p)-(Ls-cuff)if isarm(p)else-1]if cuff else[])+([openf]if J else[lambda p:p[0]if p[2]<0 and abs(p[0])<.05 else(1 if p[0]>0 else-1)])
    F.part((v,n,f),'top',top,2300 if kid else 3200,650 if kid else 900,cuts=cuts,uv3=None if J else tuv(T['cell'],0,ty0,ty1),tag=lambda c:-1 if J or isarm(c)else 2)
    TM=(v,f)
    if J:F.part(body(sorted([[q[0],q[1],q[2],-q[2]]for q in T['list']],reverse=True)),0,lambda c:V(.99,.97,.93)if c[1]<1.03 or abs(c[0])<.078 and c[2]>0 else None,1000,320,cuts=(lambda p:p[1]-1.03,lambda p:abs(p[0])-.078,lambda p:p[2]),uv3=tuv(T['cell'],0,ty0,ty1),tag=2)
    ink_=lambda c:mix(V(*c),INK,.55)
    if Ls>.2*g and not J:
        e=shy-R['el'];r=rad(e)
        for x,cc in((1,col[26]),(-1,other[26])):F.pen(TM,[([a*V(x,1,1)for a in q],w)for q,w in(([at(e-.025*g,.02*g,r),at(e-.018*g,-.01*g,r),at(e-.02*g,-.03*g,r)],.0012*g+.0002),([at(e+.022*g,.015*g,r),at(e+.028*g,-.012*g,r),at(e+.02*g,-.032*g,r)],.0012*g+.0002))],'top',ink_(cc),.001)
    # ---- bare arms and hands
    wr=R['wr']
    if cut_>wr:
        r0=A['r'];ra=lambda q:cat([[z]for z in r0],clamp(q/(shy-wr)))[0]
        a=tube([at(Ls-.045*g),at((Ls+shy-wr)/2),at(shy-wr+.012*g)],lambda t:float(ra(Ls-.045*g+(shy-wr-Ls+.057*g)*t)),22,20,1.05)
        for m in(a,flip(a)):F.part(m,'top',sk,420,140,tag=0)
    hk=A.get('hk')or k*(1.12 if k<.8 else 1);hands(F,shx,wr,hk*(.96 if k>.8 else 1),sk,sk2,bool(A.get('peace')),V(*A['nail'])if A.get('nail')else None,460 if kid else 640)
    # ---- legs
    for o in[o for o in get('leg')if o['s']>0]:
        cell=o.get('cell');HJ=V(hipx,hipy,0);DL=V(math.sin(LE),-math.cos(LE),0);bot=o.get('bot')or .05;Lg=hipy-bot;rl=o['r'];inn=o.get('in')or 1;off=hipx*(inn-1)
        B=lambda t,x=0,z=0:HJ+DL*t+V(math.cos(LE),math.sin(LE),0)*(off*clamp(t/(hipy-R['kn']))+x)+V(0,0,z)
        lr=lambda t:float(cat([[q]for q in rl],clamp((t+.02)/(Lg+.02)))[0])*(1 if t<Lg-.003 else .84)
        m=tube([B(-.02),B(Lg*.33),B(Lg*.66),B(Lg)],lambda t:lr(-.02+(Lg+.02)*t),56,28,1.05)
        if cell is None:
            for w in(m,flip(m)):F.part(w,'low',V(*o['col']),420,130,tag=0)
            continue
        hp=get('hips');parts=[m,flip(m)]
        if hp:hl=sorted([[q[0],q[1],q[2],-q[2]]for q in hp[0]['list']],reverse=True);hl[-1]=[hipy-.045,hl[-1][1]*.93,hl[-1][2]*.92,hl[-1][3]*.92];parts.append(stack(hl,hl[0][0],hl[-1][0],30,56,.92))
        else:w=hipx+rl[0];parts.append(stack([(hipy+.045,w*.96,rl[0]*1.15,-rl[0]*1.15),(hipy,w,rl[0]*1.2,-rl[0]*1.25),(hipy-.022,w*.92,rl[0]*1.05,-rl[0]*1.15)],hipy+.045,hipy-.022,16,48,.9))
        v,n,f=melt(parts,.0078 if not kid else .0052,5,.5);r=lr(hipy-R['kn']);kn=hipy-R['kn'];fo=[]
        if not(kid and bot>.15):
            for t,d_ in((kn-.03*g,-.0042),(kn+.02*g,-.0042),(kn-.005*g,.003),(Lg-.055*g,-.0035)):
                for z in(1,-1):fo+=[([B(t-.012*g,-.7*r,.6*r*z),B(t+.006*g,0,r*z),B(t-.006*g,.7*r,.6*r*z)],.010*g+.001,d_*g)]
            fo+=[([V(.012*g,hipy-.03*g,.09*g),V(.05*g,hipy-.015*g,.11*g),V(.1*g,hipy+.005*g,.1*g)],.010*g+.001,-.004*g)]
            fo+=[([p*V(-1,1,1)for p in q],a_,b_)for q,a_,b_ in fo];v=press(v,n,fo);n=normals(v,f)
        split=hipy-.055 if hp else 9
        def luv(p,c,vs=o.get('vs')or 1,Y0=hipy+.02,b=bot):
            if c[1]>split:return tuv(cell,1,hp[0].get('y0')or 0,hp[0].get('y1')or 0)(p,c)
            x=1 if c[0]>0 else-1;t=(V(abs(p[0]),p[1],0)-HJ)@DL;cx=B(t)[0]
            tc=(V(abs(c[0]),c[1],0)-HJ)@DL;w=math.atan2(c[0]-x*B(tc)[0],c[2])/TAU+.5;u=math.atan2(p[0]-x*cx,p[2])/TAU+.5
            if u-w>.5:u-=1
            if w-u>.5:u+=1
            return cuv(cell,1,clamp(u)*.49+(.505 if x>0 else .005),clamp((t+.02)/(Lg+.02))*vs)
        cx_=lambda p:(abs(p[0])-B((V(abs(p[0]),p[1],0)-HJ)@DL)[0])if p[2]<0 else(1 if abs(p[0])>B((V(abs(p[0]),p[1],0)-HJ)@DL)[0]else-1)
        F.part((v,n,f),'low',V(.99,.97,.93),1500 if kid else 2300,420 if kid else 650,cuts=[lambda p:p[0]]+([lambda p:p[1]-split]if hp else[])+[cx_],uv3=luv,tag=2)
    # ---- neck and head
    rn=get('neck')[0]['rad'];c0=h['c'];hh=h['h'];F.part(tube([V(0,c0[1]-hh*1.5,-.008),V(0,c0[1]-hh*1.05,-.007),V(0,c0[1]-hh*.6,-.004)],lambda t:rn*(1.10-.10*sm(0,.5,t)),14,28),'neck',lambda c:(lambda p:mix(sk,sk2,.5*sm(c0[1]-hh*1.2,c0[1]-hh*.97,p[1]))),260,110,ink=.6)
    kd=bool(h.get('kid2'));q=2.3 if kd else h.get('sq')or 2.2;zq=2.55 if kd else 2.95;jaw,chk,chin=h['jaw'],h['cheek'],h.get('chin')or 1;K=hh/.145
    def wide(lo):return(1-lo**q)**(1/(q*.8))/math.sqrt(1-lo*lo)*(1-jaw*lo**2)*(1+chk*math.exp(-(((lo-.45)/.25)**2)))
    def Sk(d):
        lo=min(.995,max(0,-d[1]));z=(1-lo**zq)**(1/zq)/math.sqrt(1-lo*lo)*(1-(.1 if kd else .13)*lo**2)+(.03 if kd else .055)*math.exp(-(((lo-.86)/.1)**2))if d[2]>0 else 1.06-.36*lo**1.3
        if abs(d[2])<.35:  # no crease where the front meets the back
            zf=(1-lo**zq)**(1/zq)/math.sqrt(1-lo*lo)*(1-(.1 if kd else .13)*lo**2)+(.03 if kd else .055)*math.exp(-(((lo-.86)/.1)**2));zb=1.06-.36*lo**1.3;z=mix(zb,zf,sm(-.35,.35,d[2]))
        return V(c0[0]+d[0]*h['w']*wide(lo),c0[1]+d[1]*hh*(chin if d[1]<0 else 1),c0[2]+d[2]*h['d']*z)
    di=lambda a,p:V(math.sin(p)*math.sin(a),math.cos(p),math.sin(p)*math.cos(a))
    P=[grid([[Sk(di(i/72*TAU,.02+3.10*j/52))for i in range(72)]for j in range(53)])]
    b=Sk(di(0,math.acos(-.02)));t=Sk(di(0,math.acos(-.27 if kd else-.29)));z=(.0062 if kd else .0125)*K;w=(.0088 if kd else .0100)*K
    P.append(tube([V(0,b[1],b[2]-.006*K),V(0,b[1]*.45+t[1]*.55,b[2]*.45+t[2]*.55+z*.36),V(0,t[1]+.003*K,t[2]+z-w*.8)],lambda q:w*(.45+.5*q),14,14));P.append(ball(V(0,t[1],t[2]+z-w*.85),V(w*1.12,w*.92,w*1.1)))
    ears=id not in('rosie','giggles','teddy')
    if ears:
        for s in(-1,1):e=Sk(di(s*1.62,math.acos(-.14)));m=ball(e+V(s*.004*K,0,-.004*K),V(.0125*K,.0335*K,.0225*K));P.append(turn(m,e,-s*.30,'y'))
    v,n,f=melt(P,.0036 if kd else .0034,4,.5);E=Sk(di(1.62,math.acos(-.14)))+V(.004*K,0,-.004*K)
    if ears:v=press(v,n,[([V(s*(E[0]+.011*K),E[1]+.017*K,E[2]+.008*K),V(s*(E[0]+.011*K),E[1]+.002*K,E[2]+.008*K),V(s*(E[0]+.009*K),E[1]-.016*K,E[2]+.006*K)],.0078*K,-.0056*K)for s in(-1,1)]);n=normals(v,f)
    inn=lambda p:.62-((p[1]-E[1])/(.0265*K))**2-((p[2]-E[2]-.004*K)/(.0170*K))**2 if abs(p[0])>E[0]+.001*K else-.3
    def soft(p,m):fz=sm(-.35,.3,m[2]);return nrm(V(m[0]*(1-.42*fz),mix(m[1],m[1]*.3+.3,fz),m[2]+.5*fz))
    def fuv(p):
        dy=(p[1]-c0[1])/(hh*(chin if p[1]<c0[1]else 1));lo=min(.995,max(0,-dy));return clamp((p[0]/(h['w']*wide(lo)))/2.1+.5,.004,.996)/6,(h['row']+clamp((.62-dy)/1.6,.004,.996))/10
    on=lambda p:p[2]-c0[2]-.03*h['d'];yt=lambda p:p[1]-c0[1]-.60*hh;yb=lambda p:p[1]-c0[1]+.955*hh*chin
    F.part((v,n,f),1,lambda c:mix(sk,hx('#a2523a'),.34)if ears and inn(c)>0 else sk,2000,600,cuts=(on,yt,yb,*([lambda p,y=y:p[1]-E[1]-y*K for y in(-.016,0,.016)]if ears else[]),inn),smooth=soft,uv=fuv,tag=lambda c:1 if on(c)>0 and yt(c)<0 and yb(c)>0 else 0,ink=lambda p:1-.8*sm(.8,.98,(p[2]-c0[2])/h['d'])*sm(.03,.012,abs(p[0]))*(abs(p[1]-t[1])<.03*K))
    if h.get('ring')and ears:
        for s in(-1,1):F.part(ball(V(s*(E[0]+.007*K),E[1]-.037*K,E[2]+.004*K),V(.0055,.0055,.0055)*K,12,8),1,hx('#e9bd52'),80,40,ink=.3)
    # ---- shoes
    o=[o for o in get('shoe')if o['s']>0][0];kk=o['k'];pale=np.mean(o['col'])>.85;shoes(F,hipx*(o.get('in')or 1),kk*(.86 if kid else .80),.12,V(*o['col']),V(*o['sole']),sk if get('leg')[0].get('cell')is None or id in('ruby',)else mix(V(*o['col']),WHITE,.6),mix(V(*o['col']),INK,.16)if pale and id in('pip','rosie','boy')else None,420 if kid else 520,.85 if id=='ruby'else 1.)
    # ---- the size of the model sheet, as in settle()
    N=R['neck'];KK=.84 if kid else .93;Y=(lambda y:y*1.07)if kid else(lambda y:y*.885 if y<.9 else y-.1035);ny=Y(N[1])+(0 if kid else .008)
    def settle(q):
        q=list(q)
        if q[9]==1:q[0]*=KK;q[1]=ny+(q[1]-N[1])*KK;q[2]=N[2]+(q[2]-N[2])*KK
        else:q[1]=Y(q[1])
        return q
    return[settle(q)for q in F.rows],[settle(q)for q in F.low]

# ================================================================ Yami, measured from the model sheet
SK=hx('#d19e74');SK2=hx('#c07f50');HAIR=hx('#3a2a24');HAIR2=hx('#5a443a');TEAL=hx('#1f5a60');TEAL2=hx('#174850');WHITE=hx('#ece7dc');GREY=hx('#cfc8c4');TRO=hx('#4b4847');TRO2=hx('#343133');INK=hx('#241a1a')
def yami():
    rig=dict(k=1,hip=[.088,.70],kn=.375,splay=.10,sh=[.166,1.128],el=.915,wr=.715,neck=[0,1.245,-.004],waist=.80,h=1.54);F=Folk(rig,.62,.13);F.reshape=True
    # ---- the head
    prof=[(1.516,.012,.040,-.010),(1.505,.040,.082,-.050),(1.485,.060,.106,-.074),(1.455,.0765,.119,-.086),(1.425,.0805,.1225,-.089),(1.395,.0815,.117,-.087),(1.365,.0800,.1175,-.078),(1.34,.0760,.1185,-.050),(1.318,.0690,.120,-.012),(1.298,.0580,.119,.026),(1.283,.0440,.114,.052),(1.272,.027,.104,.070),(1.266,.011,.094,.080)]
    parts=[stack(prof,1.516,1.266,60,56,.95)]
    parts.append(tube([V(0,1.402,.108),V(0,1.38,.118),V(0,1.361,.131),V(0,1.352,.128)],lambda t:.0085+.0055*t,20,18));parts.append(ball(V(0,1.3565,.1285),V(.0125,.0095,.0125)))
    for x in(-1,1):
        parts.append(ball(V(x*.0105,1.3535,.119),V(.0075,.0065,.0095)))
        e=turn(turn(ball(V(x*.0835,1.366,.004),V(.0085,.031,.0195)),V(x*.0835,1.366,.004),x*.13,'z'),V(x*.0835,1.366,.004),-x*.32,'y');parts.append(turn(e,V(x*.0835,1.366,.004),-.14,'x'))
    v,n,f=melt(parts,.0031,5,.5)
    S=[([V(x*.021,1.399,.115),V(x*.038,1.397,.108),V(x*.055,1.39,.09)],.011,-.0032)for x in(-1,1)]          # eye sockets
    S+=[([V(x*.014,1.417,.121),V(x*.036,1.42,.114),V(x*.056,1.413,.094)],.009,.0022)for x in(-1,1)]          # brow
    S+=[([V(-.04,1.336,.108),V(0,1.339,.121),V(.04,1.336,.108)],.009,.0035)]                                  # moustache
    S+=[([V(-.03,1.287,.1),V(0,1.284,.112),V(.03,1.287,.1)],.013,.003)]                                      # chin
    for x in(-1,1):S+=[([V(x*.098,1.386,.012),V(x*.097,1.372,.014),V(x*.094,1.352,.012)],.0075,-.0062)]       # the hollow of the ear
    v=press(v,n,S);n=normals(v,f)
    az=lambda p:math.atan2(p[0],p[2]-.018);Y0=1.385
    def fade(p):  # the hairline at the sides and back: square at the temple, dropping behind the ear, a clean nape
        a=abs(az(p));front=(a-.70-.42*sm(1.458,1.40,p[1]))*.09;
        if a<1.62:line=1.360+.026*sm(1.50,1.72,a)
        else:line=mix(1.386,1.322,sm(1.72,2.25,a))
        lowside=(p[1]-line)
        return min(front,lowside)if p[1]<1.468 else(.02 if a>.5 else p[1]-1.476)
    earf=lambda p:min(1-((p[1]-1.367)/.035)**2-((p[2]-.004)/.0235)**2,(abs(p[0])-.0838)*60)
    ear=lambda p:earf(p)>0
    inner=lambda p:.0105-math.hypot((p[1]-1.369)*.52,p[2]-.0135)if abs(p[0])>.0835 else-.01
    def headcol(c):
        if ear(c):return mix(SK,SK2,.62)if inner(c)>0 else SK
        if c[1]<1.338 and c[2]>.0 and abs(az(c))>1.5:return hx('#33241f')
        if fade(c)>0:return lambda p:mix(mix(SK,HAIR,.70+.25*sm(1.62,1.3,abs(az(p)))),HAIR,sm(1.38,1.436,p[1]+.012*sm(1.7,2.4,abs(az(p)))))
        return SK
    def soft(p,m):  # a face is lit gently, whatever its bumps
        k=sm(-.03,.06,p[2])*sm(1.28,1.31,p[1]);tip=math.exp(-((p[0]/.016)**2+((p[1]-1.36)/.022)**2));k*=1-.45*tip;return nrm(m*V(1-.35*k,1-.75*k,1)+V(0,.28*k,.35*k))
    def fuv(p):
        a=az(p);b=abs(a);X=b*.9 if b<.8 else .72+(b-.8)*.33/.95;return(clamp(math.copysign(X,a)/2.1+.5,.004,.996)/6,(7+clamp(((Y0-p[1])/.117+.62)/1.6,.004,.996))/10)
    front=lambda p:1.62-abs(az(p))
    F.part((v,n,f),1,headcol,3000,900,cuts=(*[lambda p,y=y:p[1]-y for y in(1.335,1.348,1.361,1.374,1.387,1.40,1.412,1.424,1.436,1.448,1.460)],*[lambda p,z=z:p[2]-z for z in(-.031,-.014,.003,.020,.036)],front,earf,fade,inner),smooth=soft,uv=fuv,tag=lambda c:1 if abs(az(c))<1.62 and not ear(c)and c[1]<1.47 else 0,ink=lambda p:1-.85*sm(.085,.105,p[2])*sm(.05,.02,abs(p[0]))*(p[1]>1.3))
    H=(v,f)
    line=mix(HAIR,SK2,.25)
    for x in(-1,1):F.pen(H,[([V(x*.093,1.392,.0),V(x*.0985,1.386,.02),V(x*.096,1.366,.026),V(x*.09,1.348,.016)],.0010)],1,line)
    # ---- hair: a cropped top, combed forward into points
    cap=[(1.549,.010,.03,-.02),(1.543,.036,.066,-.050),(1.530,.057,.098,-.078),(1.508,.0745,.118,-.096),(1.482,.0835,.1255,-.102),(1.458,.0835,.123,-.100),(1.440,.0815,.112,-.095),(1.43,.070,.10,-.09)]
    cv,cn,cf=melt([stack(cap,1.549,1.43,30,48,.96)],.004,3)
    R=np.random.RandomState(4)
    lower=lambda p:p[1]-(1.472-.026*sm(.9,2.6,abs(az(p))))
    F.part((cv,cn,cf),1,lambda c:(lambda p:mix(HAIR,HAIR2,.35*sm(1.5,1.53,p[1])))if lower(c)>0 else None,700,240,cuts=(lower,))
    C=BVHTree.FromPolygons([Vector(p)for p in cv],cf)
    def lock(pts,w,flat=.42,c=None,cnt=70):
        m=tube(pts,lambda t:w*(.55+.45*math.sin(min(1,t*2.2)*math.pi/2))*max(.02,1-max(0,(t-.35)/.65)**1.35),9,8,flat,nrm(cat(pts,.5)-V(0,1.44,.01)));v=np.asarray(m[0]);k=c if c is not None else mix(HAIR,HAIR2,R.rand()*.16)
        N=normals(*m);N=np.array([nrm(a*.10+nrm(p-V(0,1.43,.01)))for a,p in zip(N,v)])
        for low in(False,True):s_=slim(v,m[1],26)if low else(v,m[1]);NN=N if not low else np.array([nrm(p-V(0,1.43,.01))for p in s_[0]]);F.add(s_[0],NN,s_[1],1,k,low=low,each=True,ink=lambda p,t=np.asarray(cat(pts,1.)),L=np.linalg.norm(cat(pts,1.)-cat(pts,0.)):.5*sm(.75,.3,np.linalg.norm(p-t)/L))
    def on(x,y,z,up):p,q,_,_=C.find_nearest(Vector((x,y,z)));return np.array(p)+np.array(q)*up
    # the fringe
    tips=[(-.071,1.458),(-.058,1.469),(-.046,1.458),(-.024,1.474),(-.010,1.462),(.010,1.478),(.024,1.467),(.044,1.482),(.058,1.471),(.070,1.465)]
    for i,(x,y)in enumerate(tips):
        zf=.131*math.sqrt(max(.05,1-(x/.094)**2));lock([on(x*.62+.026,1.53,.035,.0),on(x*.8+.021,1.518,zf*.72,.006),on(x*.93+.013,1.495,zf*.96,.008),V(x-.006,y,zf+.005)],.0185,.4)
    # the sides, falling over the fade
    for x in(-1,1):
        for i,(z,y)in enumerate([(.066,1.470),(.050,1.462),(.029,1.459),(.003,1.452),(-.022,1.454),(-.047,1.447),(-.07,1.446)]):
            w=.0905*math.sqrt(max(.1,1-((z+.0)/.135)**2));lock([on(x*w*.5,1.53,z*.6-.005,0),on(x*w*.85,1.51,z*.85,.005),on(x*w,1.482,z*.97,.006),V(x*(w-.004),y+.004,z-.004)],.0150,.22)
    for i,x in enumerate((-.055,-.034,-.012,.012,.034,.055)):lock([on(x*.5,1.53,-.03,0),on(x*.8,1.51,-.09,.004),on(x*.95,1.475,-.115,.005),V(x,1.436+.007*(i%2),-.094+.2*x*x*9)],.0150,.22)
    # tufts that break the outline
    for x,z,dx,dz,up,w in[(-.045,.05,-.022,.035,.011,.015),(-.062,.015,-.026,.02,.010,.014),(-.03,.075,-.012,.034,.012,.014),(0,.06,-.02,.04,.012,.015),(.028,.055,-.014,.04,.011,.015),(.05,.045,.02,.03,.012,.014),(.064,.01,.024,.014,.010,.014),(.04,.0,.026,.012,.013,.015),(.01,.015,-.022,.03,.013,.016),(-.02,.0,-.026,.022,.013,.016),(-.05,-.03,-.024,-.01,.011,.015),(.055,-.035,.024,-.012,.011,.015),(.02,-.03,.012,-.03,.012,.016),(-.015,-.05,-.008,-.034,.012,.016),(.035,-.065,.014,-.03,.010,.015),(-.04,-.065,-.016,-.028,.010,.015),(0,-.075,.0,-.034,.010,.015)]:
        lock([on(x-dx*.6,1.54,z-dz*.6,-.002),on(x,1.55,z,.007),on(x+dx*.7,1.54,z+dz*.7,.012),on(x+dx*1.45,1.535,z+dz*1.45,up+.013)],w*1.2,.5)
    # ---- neck and the shirt under it
    nv=stack([(1.31,.052,.045,-.05),(1.27,.053,.045,-.05),(1.235,.056,.051,-.052),(1.205,.066,.066,-.056),(1.17,.09,.088,-.06),(1.13,.1,.1,-.06)],1.31,1.13,20,40,1.)
    tee=lambda p:1.2035+4.5*p[0]**2-p[1]
    F.part(nv,'neck',lambda c:WHITE if tee(c)>0 else(lambda p:mix(SK,SK2,.5*sm(1.225,1.262,p[1]))),420,160,cuts=(tee,),ink=.5)
    # ---- the sweater, all in one piece
    tor=[(1.262,.052,.05,-.056),(1.245,.066,.062,-.066),(1.228,.092,.072,-.076),(1.206,.122,.084,-.088),(1.180,.153,.096,-.100),(1.14,.166,.110,-.110),(1.07,.160,.124,-.116),(.98,.163,.132,-.118),(.89,.169,.138,-.120),(.82,.173,.140,-.122),(.79,.170,.135,-.120),(.776,.160,.122,-.112),(.768,.1565,.119,-.109),(.732,.1555,.118,-.108),(.727,.148,.11,-.1)]
    parts=[stack(tor,1.262,.727,80,64,.84)];SH=V(.166,1.128,0);D=V(math.sin(.62),-math.cos(.62),0)
    ar=[(-.09,.010),(-.05,.030),(0,.0520),(.06,.0580),(.13,.0565),(.2,.0545),(.27,.0560),(.33,.0585),(.366,.057),(.385,.048),(.393,.0415),(.427,.0405),(.432,.036)]
    arm=tube([SH+D*t for t in(-.09,.09,.27,.432)],lambda t:table(ar,-.09+.522*t)[0],70,32,1.06);parts+=[arm,flip(arm)]
    v,n,f=melt(parts,.0072,7,.5)
    up=nrm(V(math.cos(.62),math.sin(.62),0));A=lambda t,o,z:SH+D*t+up*o+V(0,0,z)
    fold=[]
    fold+=[([A(.175,.03,.06),A(.205,-.01,.062),A(.215,-.05,.035)],.011,-.0055),([A(.235,.04,.05),A(.245,.0,.064),A(.235,-.045,.045)],.010,-.005),([A(.205,.05,.035),A(.225,.02,.062),A(.226,-.02,.064)],.012,.0035),([A(.36,.045,.045),A(.375,.0,.062),A(.365,-.05,.03)],.010,-.005),([A(.335,.03,.055),A(.35,-.02,.06),A(.34,-.055,.02)],.012,.004),([A(.03,-.075,.05),A(.07,-.05,.06),A(.125,-.03,.06)],.013,-.005)]
    fold+=[([p*V(1,1,-1)for p in q],r,d)for q,r,d in fold]
    fold+=[([V(.158,1.075,.04),V(.128,1.045,.095),V(.1,1.0,.118)],.014,-.006),([V(.163,1.02,.05),V(.143,.975,.095),V(.13,.92,.115)],.013,-.005),([V(.165,.9,.05),V(.13,.84,.112),V(.085,.815,.132)],.015,-.006),([V(.09,.86,.132),V(.04,.832,.14),V(0,.826,.142)],.016,-.0045),([V(.13,.80,.11),V(.07,.79,.13),V(.02,.79,.137)],.008,.004)]
    fold+=[([V(.158,1.06,-.05),V(.12,1.0,-.1),V(.09,.92,-.115)],.016,-.006),([V(.165,.88,-.05),V(.11,.835,-.108),V(.03,.82,-.122)],.016,-.006)]
    fold+=[([p*V(-1,1,1)for p in q],r,d)for q,r,d in fold if True]
    v=press(v,n,fold);n=normals(v,f)
    inarm=lambda p:(V(abs(p[0]),p[1],p[2])-SH)@D
    seam=lambda p:abs(p[0])-(.158+.10*max(0,1.12-p[1])-.16*max(0,p[1]-1.16))
    isarm=lambda p:seam(p)>0 and inarm(p)>-.05
    vee=lambda p:(p[1]-1.176)*.8-abs(p[0])if p[2]>0 else-.05
    band=lambda p:p[1]-1.079;aband=lambda p:inarm(p)-.158
    bx=lambda p:min(.112-abs(p[0]),p[1]-.945,1.074-p[1])if p[2]>0 else-.05
    hem=lambda p:p[1]-.7725
    def top(c):
        if vee(c)>0 or c[1]>1.234:return None
        if isarm(c):
            t=inarm(c)
            return TEAL if t<.158 else(lambda p:mix(WHITE,GREY,.55*sm(.388,.396,inarm(p))))
        if c[1]>1.079:return TEAL
        return lambda p:mix(WHITE,GREY,.45*sm(.776,.766,p[1]))
    tuv=lambda p:(((7%2)+.006+clamp(p[0]/.224+.5)*.988)/2,((7>>1)+(0+.012+clamp((1.074-p[1])/.129)*.976)*.5)/5)
    F.part((v,n,f),'top',top,5200,1500,cuts=(vee,seam,lambda p:band(p)if not isarm(p)else 1,lambda p:aband(p)if isarm(p)else-1,bx),uv=tuv,tag=lambda c:2 if bx(c)>0 and not isarm(c)else-1)
    T=(v,f);shade=mix(WHITE,hx('#8d8794'),.34);ts=mix(TEAL,INK,.42);wl=mix(WHITE,INK,.62)
    def both(q):return[([p*V(x,1,1)for p in a],w)for a,w in q for x in(1,-1)]
    F.pen(T,both([([V(.153,1.045,.075),V(.148,.97,.105),V(.150,.89,.108)],.011),([V(.155,.87,.095),V(.12,.83,.122),V(.06,.812,.138)],.008),([A(.17,-.045,.045),A(.24,-.05,.04),A(.33,-.055,.03)],.012),([A(.20,.0,.066),A(.215,-.025,.062),A(.21,-.05,.045)],.005)]),'top',shade,.0009)
    F.pen(T,[([V(-.075,.862,.136),V(0,.838,.142),V(.06,.846,.138)],.0052),([V(.1,.97,-.11),V(.05,.9,-.12),V(-.02,.87,-.122)],.007),([V(-.13,.84,-.1),V(-.06,.82,-.12),V(.0,.815,-.122)],.006)],'top',shade,.0009)
    F.pen(T,both([([A(.192,.015,.066),A(.203,-.012,.066),A(.206,-.034,.058)],.0013),([A(.236,.012,.066),A(.24,-.012,.066),A(.236,-.03,.058)],.0011),([A(.372,.02,.06),A(.378,-.01,.062),A(.374,-.035,.05)],.0011),([V(.149,1.17,.075),V(.151,1.13,.085),V(.158,1.085,.08)],.0013),([V(.158,.785,.085),V(.12,.777,.117),V(.05,.774,.13)],.0011)]),'top',wl,.0014)
    F.pen(T,both([([A(.055,-.055,.06),A(.09,-.035,.064),A(.13,-.03,.062)],.0016),([V(.15,1.165,.08),V(.14,1.135,.1),V(.137,1.1,.11)],.0014)]),'top',ts,.0016)
    # ---- collar
    fo=[V(0,1.279,-.064),V(.040,1.279,-.052),V(.061,1.279,-.012),V(.057,1.268,.030),V(.040,1.238,.070),V(.010,1.198,.100)];ed=[V(0,1.226,-.088),V(.054,1.225,-.075),V(.084,1.226,-.022),V(.088,1.225,.032),V(.086,1.207,.070),V(.076,1.177,.106)]
    G=[];m,k=26,5
    for th in(0.,-.0065):
        for j in range(m+1):
            t=j/m
            for i in range(k+1):
                u=i/k;a,b=cat(fo,t),cat(ed,t);p=mix(a,b,u);o=nrm(V(p[0]*1.2,.055,p[2]+.004));G.append(p+o*(.010*math.sin(math.pi*u**.8)+th+(.004 if i==0 else 0)))
    fc=[];w=k+1;q=(m+1)*w
    for j in range(m):
        for i in range(k):a=j*w+i;fc+=[(a,a+1,a+w+1),(a,a+w+1,a+w),(q+a,q+a+w+1,q+a+1),(q+a,q+a+w,q+a+w+1)]
        for i in(0,k):a=j*w+i;t=[(a,a+w,q+a+w),(a,q+a+w,q+a)];fc+=t if i==0 else[(x,z,y)for x,y,z in t]
    for j in(0,m):
        for i in range(k):a=j*w+i;t=[(a,q+a,q+a+1),(a,q+a+1,a+1)];fc+=t if j==0 else[(x,z,y)for x,y,z in t]
    col=(np.array(G),fc)
    for c_ in(col,flip(col)):
        gn=normals(*c_);gn=np.array([nrm((a if a@(p*V(1,0,1)+V(0,.03,0))>0 else-a)*(1 if i<q else-1))for i,(a,p)in enumerate(zip(gn,c_[0]))])
        F.add(c_[0],gn,c_[1],0,lambda c:WHITE,tag=-1);F.add(c_[0],gn,c_[1],0,lambda c:WHITE,tag=-1,low=True)
    # ---- zip
    zp=lambda y,o=0:np.array(BVHTree.FromPolygons([Vector(p)for p in v],f).ray_cast(Vector((0,y,.4)),Vector((0,0,-1)))[0])+V(0,0,o)
    F.pen(T,[([zp(1.176),zp(1.14),zp(1.103)],.0034)],'top',hx('#b9b7b3'),.0014);F.pen(T,[([zp(1.176),zp(1.14),zp(1.101)],.0010)],'top',hx('#5d5c5e'),.0021)
    z=zp(1.166,.0035);F.part(tube([z+V(0,.009,0),z,z-V(0,.012,-.001)],lambda t:.0052-.001*t,6,8,.6),0,hx('#a9a8a6'),60,24,ink=.35)
    # ---- joggers
    hipj=V(.088,.70,0);DL=V(math.sin(.13),-math.cos(.13),0)
    tr=[(.785,.146,.106,-.098),(.755,.152,.112,-.106),(.72,.160,.116,-.118),(.68,.162,.114,-.122),(.64,.15,.104,-.112),(.615,.12,.08,-.09)]
    lr=[(-.04,.070),(.02,.0795),(.1,.0785),(.2,.0715),(.31,.0655),(.4,.0605),(.47,.0585),(.515,.0605),(.535,.057),(.546,.0475),(.575,.0465),(.58,.040)]
    L=[hipj+DL*t+V(0,0,z)for t,z in((-.04,.0),(.12,-.002),(.28,-.004),(.44,-.012),(.58,-.012))]
    leg=tube(L,lambda t:table(lr,-.04+.62*t)[0],70,32,1.06);v,n,f=melt([stack(tr,.785,.615,30,56,.86),leg,flip(leg)],.0072,6,.5)
    B=lambda t,o,z:hipj+DL*t+V(o,0,z)
    fold=[([V(.012,.655,.09),V(.05,.675,.112),V(.1,.69,.105)],.009,-.0045),([V(.014,.635,.075),V(.05,.63,.095),V(.085,.61,.09)],.009,-.0045),([B(.29,-.05,.05),B(.305,.0,.066),B(.295,.05,.045)],.010,-.0045),([B(.33,-.05,.045),B(.345,.01,.063),B(.33,.05,.04)],.010,-.0045),([B(.315,-.04,.055),B(.325,.0,.066),B(.315,.04,.05)],.011,.0035)]
    for t,d in((.455,-.004),(.492,-.005),(.525,-.004)):fold+=[([B(t+.012,-.05,.02),B(t,-.01,.046),B(t+.004,.045,.03)],.0085,d),([B(t-.004,-.045,-.03),B(t+.008,.0,-.066),B(t,.045,-.03)],.0085,d)]
    fold+=[([B(.29,-.045,-.04),B(.3,.0,-.068),B(.29,.05,-.04)],.011,-.005),([B(.33,-.045,-.04),B(.325,.0,-.066),B(.335,.05,-.04)],.011,-.005)]
    fold+=[([p*V(-1,1,1)for p in q],r,d)for q,r,d in fold];v=press(v,n,fold);n=normals(v,f)
    ank=lambda p:.545-(V(abs(p[0]),p[1],p[2])-hipj)@DL
    F.part((v,n,f),'low',lambda c:TRO if ank(c)>0 else mix(TRO,INK,.22),3000,900,cuts=(ank,),tag=-2)
    J=(v,f);F.pen(J,both([([V(.006,.70,.116),V(.004,.665,.105),V(.003,.64,.085)],.0013),([V(.016,.652,.1),V(.05,.672,.115),V(.09,.685,.11)],.0013),([V(.02,.632,.09),V(.052,.627,.098),V(.08,.612,.094)],.0012),([V(.12,.742,.09),V(.142,.715,.07),V(.152,.685,.04)],.0014),([B(.292,-.035,.06),B(.303,.0,.066),B(.298,.03,.058)],.0013),([B(.338,-.03,.055),B(.345,.005,.062),B(.338,.032,.052)],.0012),([B(.462,-.03,.04),B(.456,.0,.05),B(.46,.03,.04)],.0013),([B(.502,-.035,.035),B(.494,.0,.05),B(.499,.03,.04)],.0013),([B(.2,.068,.0),B(.34,.062,-.006),B(.5,.054,-.01)],.0011)]),'low',mix(TRO,INK,.72),.0014)
    F.pen(J,both([([V(.012,.66,.1),V(.035,.6,.09),V(.05,.52,.075)],.010),([B(.3,.02,.06),B(.33,.035,.055),B(.38,.04,.045)],.009),([B(.47,.01,.045),B(.49,.03,.04),B(.52,.035,.035)],.008)]),'low',TRO2,.0009)
    for x in(-1,1):F.part(tube([V(x*.012,.742,.121),V(x*.0145,.715,.1235),V(x*.0165,.678,.121)],lambda t:.0027 if t<.86 else .0038,10,6),0,lambda c:hx('#2b282a')if c[1]>.688 else hx('#a8a6a4'),70,30,ink=.25,tag=0)
    # ---- hands with real fingers (they hang straight down in the rest pose)
    X=.166;W=.715
    q=lambda x,y,z:V(X+x,W+y,z)
    hands(F,X,W,1.,SK,SK2)
    # the watch
    F.part(tube([q(0,.013,0),q(0,-.007,0)],.0262,4,22,1.18),3,hx('#2a2a30'),150,60,ink=.7);F.part(turn(tube([q(.0245,.003,0),q(.0325,.003,0)],lambda t:.0175 if t<.8 else .0155,5,20,1.,V(0,0,1)),q(.028,.003,0),0),3,lambda c:hx('#93a3ab')if c[0]>X+.0318 else hx('#3a3b42'),130,50,ink=.6)
    shoes(F,.088,1.,.2,hx('#55565d'),hx('#ebe4d6'),SK,hx('#ebe4d6'))
    return F,rig,dict(c=[0,1.375,.012],h=.1115,w=.086,d=.106)

# ---------------------------------------------------------------- save
def words(a):
    a=np.diff(a.astype(int),prepend=0);z=np.where(a>=0,a*2,-a*2-1).astype('<u2').tobytes();return z[0::2]+z[1::2]
def pack(name,rows,body,head,info=None):
    A=np.array(rows);S=1.6
    Q=np.concatenate([np.round(A[:,:3]/S*8191),np.round(A[:,3:6]*100),np.round(np.clip(A[:,6:9],0,1)*127),A[:,9:11],np.round(A[:,11:12]*63),np.round(A[:,12:13]*15),np.round(A[:,13:15]*2047),A[:,15:16]],1).astype(int)
    P=Q[:,:3].reshape(-1,3,3);O=A[:,:3].reshape(-1,3,3);nq=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);no=np.cross(O[:,1]-O[:,0],O[:,2]-O[:,0]);ok=((nq*no).sum(1)>0)&(np.linalg.norm(nq,axis=1)>1.5);Q=Q[np.repeat(ok,3)]
    u,inv=np.unique(Q,axis=0,return_inverse=True);F=inv.reshape(-1,3);F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];new={};fl=[new.setdefault(int(k),len(new))for k in F.reshape(-1)];u=u[list(new)];top=0;ix=[]
    for k in fl:ix.append(top-k);top=max(top,k+1)
    z=np.array(ix);z=np.where(z>=0,z*2,-z*2-1).astype('<u2').tobytes();body+=z[0::2]+z[1::2]
    for c in range(16):body+=words(u[:,c])
    head.append([name,len(u),len(F),*([info]if info else[])]);print(name,'triangles',len(F),'points',len(u),flush=True)
def main():
    bpy.ops.wm.read_factory_settings(use_empty=True);head=[];body=bytearray()
    for name,fn in(('cam',yami),):
        F,rig,h=fn();pack(name,F.rows,body,head,dict(rig=rig,head=h));pack(name+'L',F.low,body,head)
    for id,d in json.load(open(os.path.join(HERE,'notes.json'))).items():a,b=friend(id,d);pack(id,a,body,head);pack(id+'L',b,body,head)
    z=zlib.compress(bytes(body),9);open(os.path.join(OUT,'folk.bin'),'wb').write(z)
    open(os.path.join(OUT,'folk.js'),'w').write("'use strict';\n/* Made by art/folk.py in Blender. Do not edit by hand. */\nconst FOLK_FILE='folk.bin?v=%08x',FOLK_LIST=%s;\n"%(zlib.crc32(z),json.dumps(head,separators=(',',':'))));print('bytes',len(z))
if __name__=='__main__':main()
