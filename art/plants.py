"""Trees and flowers for the garden, modelled in Blender.
   Run:  pip install bpy ; python art/plants.py   (writes plants.js next to index.html)
   Blender grows the trunks (Skin), melts the crowns together (Voxel Remesh, Decimate) and
   works out the soft inner shadows (ray casts), all in the game's own space: y is up."""
import bpy, math, random, base64, os, sys, struct
import numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
TAU=math.tau; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','plants.js')
V=lambda *a:np.array(a,float)
def nrm(a): a=np.asarray(a,float); l=np.linalg.norm(a); return a/l if l>1e-9 else V(0,1,0)
def hx(h): return V(*(int(h[i:i+2],16)/255 for i in(1,3,5)))
def mix(a,b,t): return np.asarray(a)*(1-t)+np.asarray(b)*t
def clamp(v,a=0.,b=1.): return max(a,min(b,v))
def sm(a,b,v): t=clamp((v-a)/(b-a)); return t*t*(3-2*t)
def frame(n):
    u=np.cross(n,V(1,0,0) if abs(n[1])>.95 else V(0,1,0)); u=nrm(u); return u,nrm(np.cross(n,u))
G1,G2,G3=hx('#4f9443'),hx('#77b752'),hx('#356f38'); WHITE=V(1,1,1); YEL,GOLD=hx('#ffc928'),hx('#e7981c')
BARK,BARK2=hx('#94674f'),hx('#5a3a32')

class Model:
    def __init__(s): s.v=[];s.n=[];s.c=[];s.t=[];s.g=[];s.f=[];s.tint=0;s.glow=0;s.k=0
    def add(s,v,n,c,f):
        b=s.k;s.v+=list(v);s.n+=list(n);s.c+=list(c);m=len(v);s.t+=[s.tint]*m;s.g+=[s.glow]*m;s.f+=[(a+b,q+b,d+b)for a,q,d in f];s.k+=m
    def tris(s): return len(s.f)

# ------------------------------------------------------------------ small parts
SHAPE={'daisy':lambda t:.35+.65*math.sin(min(1,t*1.25)*math.pi/2)*(1 if t<.8 else math.sqrt(max(0,1-((t-.8)/.2)**2*.75))),
 'round':lambda t:max(.12,math.sin(clamp(t*.86+.06)*math.pi)**.62)*(1.0 if t<.75 else 1-.25*((t-.75)/.25)**2),
 'point':lambda t:max(.02,math.sin(clamp(t**.8*.97+.02)*math.pi)**.85),
 'fan':lambda t:.16+.84*t**.75,'strap':lambda t:max(.03,(1-t**5)*(.75+.25*math.sin(t*math.pi)))}
def petal(g,p,d,up,L,W,c0,c1,shape='round',lod=0,cols=2,rows=3,lift=0.,cup=0.,curl=0.,ruff=0.,round_=.25,notch=0.,mid=None,seed=0.):
    """one petal or leaf: a small curved sheet, coloured from foot to tip"""
    d=nrm(d);s=nrm(np.cross(up,d));u=nrm(np.cross(d,s))
    def at(t,x):
        w=W*SHAPE[shape](t); q=t-round_*x*x*t*W/L-notch*max(0,1-abs(x)*2.2)*t**6
        r=ruff*t*t*math.sin(x*5+seed*7+t*3)
        return p+d*L*q+s*x*w+u*(lift*L*t*t+cup*w*x*x+curl*L*t**4+r*W)
    if lod:
        P=[at(0,0),at(.62,-1),at(1,0),at(.62,1)];n=nrm(np.cross(P[2]-P[0],P[1]-P[3]));n=n if n@u>0 else -n
        g.add(P,[n]*4,[c0,mix(c0,c1,.7),c1,mix(c0,c1,.7)],[(0,1,2),(0,2,3)]);return
    P=[];C=[]
    for j in range(rows+1):
        t=j/rows
        for i in range(cols+1):
            x=i/cols*2-1;P.append(at(t,x));k=t**.8;q=mix(c0,c1,k)
            if mid is not None:q=mix(q,mid,(1-abs(x))**2*(1-t)*.8)
            C.append(q)
    P=np.array(P);N=np.zeros_like(P);F=[];w=cols+1
    for j in range(rows):
        for i in range(cols):
            a=j*w+i;F+=[(a,a+1,a+w+1),(a,a+w+1,a+w)]
    for a,b,q in F:
        n=np.cross(P[b]-P[a],P[q]-P[a]);n=n if n@u>0 else -n
        for i in(a,b,q):N[i]+=n
    g.add(P,[nrm(n)for n in N],C,F)
def ring(g,p,n,count,L,W,c0,c1,elev=0.,turn=0.,r0=0.,jit=0.,R=random,**k):
    u,v=frame(n)
    for i in range(count):
        a=i/count*TAU+turn+(R.random()-.5)*jit;o=u*math.cos(a)+v*math.sin(a);e=elev+(R.random()-.5)*jit*.5
        petal(g,p+o*r0,o*math.cos(e)+n*math.sin(e),n*math.cos(e)-o*math.sin(e),L*(1+(R.random()-.5)*jit*.6),W,c0,c1,seed=i+turn,**k)
def tube(g,pts,rs,sides,c0,c1):
    pts=[np.asarray(p,float)for p in pts];P=[];N=[];C=[];F=[]
    for j,p in enumerate(pts):
        d=nrm(pts[min(j+1,len(pts)-1)]-pts[max(j-1,0)]);u,v=frame(d);t=j/(len(pts)-1)
        for i in range(sides):
            a=i/sides*TAU;o=u*math.cos(a)+v*math.sin(a);P.append(p+o*rs[j]);N.append(o);C.append(mix(c0,c1,t))
    for j in range(len(pts)-1):
        for i in range(sides):
            a=j*sides+i;b=j*sides+(i+1)%sides;F+=[(a,b,b+sides),(a,b+sides,a+sides)]
    g.add(P,N,C,F)
def stem(g,a,b,r,c=G1,lod=0,bend=.0):
    a=np.asarray(a,float);b=np.asarray(b,float)
    if lod:g.add([a+V(-r*1.7,0,0),a+V(r*1.7,0,0),b],[V(0,.4,.9)]*3,[G3,G3,G2],[(0,1,2)]);return
    m=[a,mix(a,b,.33)*V(1,1,1)+V((a[0]-b[0])*.16,.02,(a[2]-b[2])*.16),mix(a,b,.7)+V((a[0]-b[0])*.12,.02,(a[2]-b[2])*.12),b]
    tube(g,m,[r,r*.9,r*.75,r*.65],3,mix(G3,c,.5),mix(c,G2,.5))
def dome(g,p,n,r,h,col,top,sides=8,rings=3,bump=0.,lod=0):
    u,v=frame(n)
    if lod:sides,rings=5,1
    P=[p+n*h];N=[n];C=[top];F=[]
    for j in range(1,rings+1):
        a=j/rings*math.pi/2
        for i in range(sides):
            q=(i+(j%2)*.5)/sides*TAU;o=u*math.cos(q)+v*math.sin(q);k=1+bump*(-1)**(i+j);P.append(p+o*r*math.sin(a)*k+n*h*math.cos(a)*k);N.append(nrm(o*math.sin(a)/r+n*math.cos(a)/h));C.append(mix(top,col,j/rings))
    for i in range(sides):F.append((0,1+i,1+(i+1)%sides))
    for j in range(rings-1):
        for i in range(sides):a=1+j*sides+i;b=1+j*sides+(i+1)%sides;F+=[(a,b,b+sides),(a,b+sides,a+sides)]
    g.add(P,N,C,F)
def bell(g,p,d,L,r,c0,c1,sides=6,flare=1.35,lod=0,inner=None):
    """a hanging bell whose lip curls outward"""
    d=nrm(d);u,v=frame(d);prof=[(0,.28),(.22,.72),(.75,.8),(1,flare)]if not lod else[(0,.3),(1,1.1)];S=sides if not lod else 4;P=[];N=[];C=[];F=[]
    for t,k in prof:
        for i in range(S):
            a=i/S*TAU;o=u*math.cos(a)+v*math.sin(a);P.append(p+d*L*(t+(.1*(i%2)if t==1 and not lod else 0))+o*r*k);N.append(nrm(o-d*(.2 if t<1 else -.35)));C.append(mix(c0,c1,t))
    for j in range(len(prof)-1):
        for i in range(S):a=j*S+i;b=j*S+(i+1)%S;F+=[(a,b,b+S),(a,b+S,a+S)]
    g.add(P,N,C,F)
def blob(g,c,rx,ry,rz,top,low,lod=0,seed=0,amp=.12,sub=2):
    m=ico(1 if lod else sub);P=[];N=[];C=[]
    for q in m[0]:
        k=1+amp*noise.noise(Vector(q*1.7)+Vector((seed*3.1,0,0)));P.append(c+q*V(rx,ry,rz)*k);N.append(nrm(q/V(rx,ry,rz)));C.append(mix(low,top,clamp(q[1]*.6+.5)))
    g.add(P,N,C,m[1])
_ico={}
def ico(s):
    if s not in _ico:
        import bmesh;b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=s,radius=1);_ico[s]=(np.array([v.co for v in b.verts]),[tuple(v.index for v in f.verts)for f in b.faces]);b.free()
    return _ico[s]
def leafy(g,p,a,up,L,W,col,lod=0,droop=-.25,fold=.35):
    d=V(math.cos(a),up,math.sin(a));petal(g,np.asarray(p,float),d,V(0,1,0),L,W,mix(G3,col,.35),col,'point',lod,2,3,lift=droop,cup=fold,round_=0.)
def blades(g,R,n,L,W,spread,lod=0):
    for _ in range(n if not lod else max(3,n//4)):
        a=R.random()*TAU;r=R.random()*spread;w=W*(2.2 if lod else 1);petal(g,V(math.cos(a)*r,0,math.sin(a)*r),V(math.cos(a),1.1+R.random()*2,math.sin(a)),V(-math.cos(a),.6,-math.sin(a)),L*(.7+R.random()*.7),w,G3,R.choice([G1,G2,mix(G1,G2,.5)]),'point',lod,1 if not lod else 1,3,lift=-.35,round_=0.)

# ------------------------------------------------------------------ flowers
HT=[.46,.4,.32,.68,.66,.95,.88,0,.52,1.9,.44,.92,.7,.9,0,1.4,.82,.3,.92,.55]
def flower(i,seed,lod):
    R=random.Random(seed*977+i*13);g=Model();H=HT[i];hd=[]
    def spots(n,rad,lo,hi):
        """evenly spread, so no two heads grow into each other"""
        o=[]
        for k in range(n):
            a=k*2.39996+R.random()*.5+seed;r=math.sqrt((k+.5)/n)*rad;o.append(V(math.cos(a)*r,lo+(hi-lo)*(1-.45*(r/rad)**2)*(.82+.18*R.random()),math.sin(a)*r))
        return o
    def tilt(p,k=.5):return nrm(V(p[0]*k*2+(R.random()-.5)*.35,1,p[2]*k*2+(R.random()-.5)*.35+.14))
    base=lambda p:V(p[0]*.4,0,p[2]*.4)
    def head(p,n,r,c,t=0,gl=0):hd.append((p,n,r,c,t,gl))
    Z=dict(lod=lod,R=R)
    if i==0:
        for p in spots(8,.36,.2,H):
            n=tilt(p);stem(g,base(p),p,.007,lod=lod);k=.9+R.random()*.25
            ring(g,p,n,15 if not lod else 7,.078*k,.0125 if not lod else .024,hx('#e6ecfb'),hx('#fffefa'),.12,R.random(),.012,.22,shape='daisy',cols=1,rows=3,lift=-.18,**Z)
            dome(g,p+n*.002,n,.024*k,.019*k,GOLD,hx('#ffd84a'),8,3,.05,lod);head(p,n,.07,WHITE)
        blades(g,R,14,.2,.011,.3,lod)
        if not lod:
            for _ in range(10):leafy(g,V((R.random()-.5)*.5,.01,(R.random()-.5)*.5),R.random()*TAU,.5,.13,.028,R.choice([G1,G2]))
    elif i==1:
        for p in spots(9,.36,.18,H):
            n=tilt(p);stem(g,base(p),p,.006,lod=lod)
            ring(g,p,n,5,.058,.04 if not lod else .046,hx('#ffbe1c'),hx('#ffec4e'),.5,R.random(),.002,.08,shape='fan',cols=4,rows=3,lift=.12,cup=.22,round_=.62,**Z)
            dome(g,p+n*.004,n,.013,.015,hx('#d98a10'),hx('#ffd94a'),6,2,.1,lod);head(p,n,.048,hx('#ffd92e'))
        blades(g,R,12,.17,.01,.3,lod)
        if not lod:
            for _ in range(9):
                q=V((R.random()-.5)*.55,.05,(R.random()-.5)*.55);a=R.random()*TAU
                for k in(-.7,0,.7):leafy(g,q,a+k,.35,.1,.026,G2)
    elif i==2:
        for c in spots(8,.34,.16,H):
            stem(g,base(c),c,.0055,lod=lod);
            if lod:
                g_=hx('#86b2fb')
                for j in range(3):
                    a=j*2.1+R.random();q=c+V(math.cos(a)*.04,.01,math.sin(a)*.04);ring(g,q,tilt(q),5,.038,.019,hx('#5b8ce8'),hx('#a5cdff'),.2,a,**Z)
            else:
                for j in range(7):
                    a=j*2.4+R.random()*.4;r=.022*math.sqrt(j+.3);q=c+V(math.cos(a)*r,.02-r*.45,math.sin(a)*r);n=nrm(V(math.cos(a)*r*9,1,math.sin(a)*r*9))
                    ring(g,q,n,5,.021,.0105,hx('#6f9cf0'),hx('#a9d0ff')if j%3 else hx('#c6b4ff'),.12,a,.003,.1,R,shape='round',cols=1,rows=2);dome(g,q,n,.0055,.005,hx('#f5b31c'),hx('#fff0a0'),5,1)
            head(c,V(0,1,0),.08,hx('#7fb0fa'))
        blades(g,R,8,.13,.012,.28,lod)
        if not lod:
            for _ in range(13):leafy(g,V((R.random()-.5)*.5,.01,(R.random()-.5)*.5),R.random()*TAU,.9,.13,.022,R.choice([G1,G2]))
    elif i==3:
        for p in spots(5,.27,.42,H):
            b=base(p);stem(g,b,p,.0115,hx('#6aa84c'),lod);g.tint=1;t0=R.random()*TAU
            for k in range(6):
                o_=k%2;a=t0+k*TAU/6;o=V(math.cos(a),0,math.sin(a));e=1.16-.1*o_
                petal(g,p+o*.012,o*math.cos(e)+V(0,1,0)*math.sin(e),-o,.15-.008*o_,.049 if not lod else .06,hx('#eee6e6'),WHITE,'round',lod,2,4,lift=.16,cup=.55,curl=-.12,round_=.35,seed=k)
            g.tint=0;head(p+V(0,.07,0),V(0,1,0),.065,WHITE,1)
            for k in range(2 if not lod else 1):
                a=R.random()*TAU;petal(g,b,V(math.cos(a)*.45,1,math.sin(a)*.45),V(-math.cos(a),.4,-math.sin(a)),.4+R.random()*.1,.034 if not lod else .045,mix(G3,G1,.5),hx('#8fc27a'),'point',lod,2,4,lift=-.35,cup=.6,round_=0.)
        blades(g,R,4,.2,.014,.2,lod)
    elif i==4:
        for p in spots(5,.33,.32,H):
            n=tilt(p,.55);stem(g,base(p),p,.0065,hx('#7da55a'),lod);t0=R.random()*TAU
            ring(g,p,n,2,.108,.098,hx('#8f1420'),hx('#ff5a32'),.42,t0,.0,.05,shape='fan',cols=4,rows=3,lift=.12,cup=.18,ruff=.1,round_=.55,**Z)
            ring(g,p+n*.006,n,2,.1,.09,hx('#a3182a'),hx('#ff7044'),.6,t0+TAU/4,.0,.05,shape='fan',cols=4,rows=3,lift=.1,cup=.18,ruff=.12,round_=.55,**Z)
            if lod:ring(g,p+n*.004,n,3,.09,.07,hx('#a3182a'),hx('#ff6338'),.5,t0+.7,**Z)
            dome(g,p+n*.006,n,.022,.034,hx('#3c4a2c'),hx('#90a566'),7,2,0,lod)
            if not lod:ring(g,p+n*.008,n,14,.036,.0045,hx('#1c1018'),hx('#4a3040'),.8,0,.012,.2,R,shape='fan',cols=1,rows=1)
            head(p+n*.03,n,.1,hx('#f2462f'))
        blades(g,R,8,.2,.012,.25,lod)
        if not lod:
            for _ in range(8):
                a=R.random()*TAU;q=V(math.cos(a)*.12,.02,math.sin(a)*.12)
                for k in range(4):leafy(g,q+V(math.cos(a)*.045*k,.03*k,math.sin(a)*.045*k),a+(.9 if k%2 else -.9),.5,.075,.013,mix(G1,G2,.4))
    elif i in(5,6):
        rose=i==5
        if lod:
            for k in range(9):
                p=spots(9,.3,.12,.62)[k];leafy(g,p,math.atan2(p[2],p[0]),.2,.24,.12,[G1,G3,hx('#3f8440')][k%3],1)
        else:
            for k,p in enumerate(spots(30,.34,.1,.66 if rose else .6)):
                a=math.atan2(p[2],p[0])+(R.random()-.5);leafy(g,p*V(.85,1,.85),a,R.random()*.8-.2,.15,.05 if rose else .04,R.choice([G1,G3,hx('#3f8440'),hx('#5a9a4a')]))
        for p in spots(6 if rose else 4,.31,.56,H-.05):
            n=tilt(p,.7);stem(g,[p[0]*.35,0,p[2]*.35],p,.01,G3,lod);g.tint=1;D=lambda k:mix(hx('#cdb9b9'),WHITE,clamp(k))
            t0=R.random()*TAU
            if rose:
                L=[(5,.088,.058,.22,.6,.0),(5,.076,.05,.72,.8,.008),(4,.062,.042,1.05,.92,.012),(3,.05,.03,1.3,1,.014)]
            else:
                L=[(8,.115,.048,.12,.55,.0),(8,.1,.044,.5,.7,.008),(7,.082,.036,.85,.85,.014),(6,.06,.026,1.15,.98,.016)]
            if lod:L=[(6,.095,.06,.2,.55,0),(5,.075,.05,.85,.9,.01)]if rose else[(7,.12,.06,.15,.6,0),(6,.09,.05,.8,.95,.01)]
            for j,(c,l,w,e,k,r0)in enumerate(L):
                ring(g,p+n*(.004*j),n,c,l,w,D(k-.3),D(min(1,k+.12)),e,t0+j*.63,r0,.14,shape='fan'if not lod else'round',cols=(4 if j<2 else 2)if rose else 2,rows=2,lift=.12,cup=.5 if j else .25,curl=-.16 if j<2 else .05,ruff=0 if rose else .14,round_=.62 if rose else .5,notch=0 if rose else .05,**Z)
            g.tint=0
            if not rose and not lod:dome(g,p+n*.03,n,.016,.02,GOLD,hx('#ffe07a'),6,2,.1)
            if not lod:ring(g,p-n*.006,n,5,.05,.012,G3,G1,-.1,t0,.004,.1,R,shape='point',cols=1,rows=2)
            head(p+n*.03,n,.085 if rose else .11,WHITE,1)
    elif i==8:
        for k in range(7):
            a=k*2.4+seed;r=.3*math.sqrt((k+.3)/7);b=V(math.cos(a)*r,0,math.sin(a)*r);x=a+R.random();o=V(math.cos(x),0,math.sin(x));h=H*(.85+.2*R.random());P=[b,b+o*.02+V(0,h*.55,0),b+o*.07+V(0,h*.92,0),b+o*.15+V(0,h*.97,0),b+o*.22+V(0,h*.86,0)]
            if lod:stem(g,b,P[2],.008,lod=1)
            else:tube(g,P,[.008,.007,.0055,.004,.003],3,G1,hx('#6d6fb0'))
            for j in range(6 if not lod else 3):
                t=j/(5 if not lod else 2);q=mix(mix(P[2],P[3],min(1,t*2)),P[4],max(0,t*2-1));c=R.choice([hx('#5563d8'),hx('#7484ee'),hx('#6a5cd0')]);s=.9 if t>.7 else 1.15
                sd=V(-o[2],0,o[0])*(.012 if j%2 else-.012);bell(g,q+sd,V(o[0]*.25+sd[0]*12,-1,o[2]*.25+sd[2]*12),.058*s,.021*s if not lod else .03,mix(c,hx('#3b3f9a'),.3),mix(c,WHITE,.35),6,1.4,lod)
            head(b+o*.13+V(0,h*.86,0),nrm(V(o[0],.4,o[2])),.075,hx('#6f82ea'))
        blades(g,R,16,.32,.013,.28,lod)
    elif i==9:
        for k in range(2):
            p=V((k-.5)*.44+(R.random()-.5)*.12,H*(.8+R.random()*.2),(R.random()-.5)*.25);n=nrm(V((R.random()-.5)*.35,.32,1));b=V(p[0]*.9,0,p[2]-.06)
            if lod:stem(g,b,p-n*.03,.022,lod=1)
            else:tube(g,[b,b+V(0,H*.4,-.02),p+V(0,-.18,-.09),p+V(0,-.02,-.075),p-n*.01],[.03,.026,.023,.024,.035],5,hx('#4f8038'),hx('#7fae52'))
            for j in range(7 if not lod else 4):
                y=.22+j*p[1]*.115*(1 if not lod else 1.7);a=j*2.4+k*1.3;leafy(g,V(p[0],y,p[2]-.05),a,.45,.32,.1 if not lod else .13,mix(G1,G2,R.random()*.6),lod,-.45,.25)
            ring(g,p-n*.004,n,17 if not lod else 9,.215,.03 if not lod else .058,hx('#ffae14'),hx('#ffe03a'),.05,0,.05,.14,shape='point',cols=2,rows=3,lift=.08,cup=.5,round_=0.,**Z)
            if not lod:ring(g,p+n*.004,n,17,.18,.026,hx('#ffa010'),hx('#ffd22a'),.3,.18,.05,.14,shape='point',cols=1,rows=3,lift=-.1,round_=0.,**Z);ring(g,p-n*.016,n,12,.12,.03,G3,G1,-.15,.3,.05,.2,R,shape='point',cols=1,rows=2)
            dome(g,p,n,.1,.045,hx('#7a4518'),hx('#5a3316'),16,4,.07,lod);
            if not lod:dome(g,p+n*.03,n,.05,.024,hx('#43260f'),hx('#8fa04a'),10,2,.1)
            head(p,n,.22,hx('#ffc41c'))
    elif i==10:
        a_,b_,c_=hx('#f57a14'),hx('#ffaa2a'),hx('#ffdb58')
        for p in spots(8,.35,.2,H):
            n=tilt(p);stem(g,base(p),p,.008,lod=lod);t0=R.random()
            if lod:ring(g,p,n,7,.066,.034,a_,b_,.15,t0,**Z);ring(g,p+n*.012,n,5,.042,.028,b_,c_,.75,t0,**Z)
            else:
                for j,(c,l,w,e)in enumerate([(10,.064,.021,.05),(9,.054,.02,.42),(8,.044,.017,.78),(6,.032,.013,1.15)]):ring(g,p+n*.005*j,n,c,l,w,mix(a_,b_,j*.18),mix(b_,c_,j*.3),e,t0+j*.4,.003,.2,shape='fan',cols=2,rows=2,lift=-.1,ruff=.25,round_=.3,**Z)
                tube(g,[p-n*.03,p-n*.002],[.009,.017],5,G1,G2)
            head(p+n*.02,n,.064,hx('#ff991a'))
        blades(g,R,6,.14,.012,.3,lod)
        if not lod:
            for _ in range(12):
                a=R.random()*TAU;q=V(math.cos(a)*.16*R.random(),.04,math.sin(a)*.16*R.random())
                for k in range(3):leafy(g,q+V(math.cos(a)*.035*k,.025*k,math.sin(a)*.035*k),a+(.8 if k%2 else -.8),.45,.075,.012,G1)
    elif i==11:
        for p in spots(7,.38,.4,H):
            n=tilt(p,.6);stem(g,base(p),p,.0055,G2,lod);g.tint=1
            ring(g,p,n,8,.096,.036 if not lod else .042,hx('#c9b2bd'),WHITE,.12,R.random(),.008,.1,shape='fan',cols=3,rows=3,lift=-.05,cup=.12,round_=.25,notch=.07,**Z);g.tint=0
            dome(g,p+n*.002,n,.019,.017,GOLD,hx('#ffe264'),8,2,.1,lod);head(p,n,.09,WHITE,1)
            if not lod:
                for k in range(3):
                    q=mix(base(p),p,.25+k*.2);a=R.random()*TAU
                    for z in(-.5,0,.5):petal(g,q,V(math.cos(a+z),.7,math.sin(a+z)),V(0,1,0),.12,.0035,G1,G2,'strap',0,1,2,lift=-.2)
        blades(g,R,5,.26,.01,.25,lod)
    elif i==12:
        for p in spots(13,.33,H*.68,H):
            b=base(p);stem(g,b,p,.005,hx('#84a86a'),lod);d=nrm(p-b);u,v=frame(d);S=.2
            if lod:
                P=[p-d*S]+[p-d*S*.55+(u*math.cos(k*2.1)+v*math.sin(k*2.1))*.036 for k in range(3)]+[p+d*.02];N=[-d]+[u*math.cos(k*2.1)+v*math.sin(k*2.1)for k in range(3)]+[d];g.add(P,N,[hx('#8262c8'),hx('#a585ea'),hx('#9676de'),hx('#b49cf2'),hx('#cab6fa')],[(0,1,2),(0,2,3),(0,3,1),(1,2,4),(2,3,4),(3,1,4)])
            else:
                for k in range(7):
                    t=k/7;q=p-d*S*(1-t)
                    for z in range(4):
                        a=z*TAU/4+k*.8;o=u*math.cos(a)+v*math.sin(a);c=R.choice([hx('#8a68d4'),hx('#a282e6'),hx('#7452bd'),hx('#c0a6f6')]);r=.02*(1-t*.5)
                        petal(g,q,nrm(o+d*.9),nrm(d-o*.4),r*2.1,r*1.05,mix(c,hx('#6a4ab8'),.3),mix(c,WHITE,.12),'round',0,1,1)
            head(p-V(0,.08,0),V(0,1,0),.05,hx('#9674dc'))
        for _ in range(16 if not lod else 4):
            a=R.random()*TAU;q=V(math.cos(a)*.2*R.random(),0,math.sin(a)*.2*R.random());petal(g,q,V(math.cos(a)*.6,1.2,math.sin(a)*.6),V(-math.cos(a),.5,-math.sin(a)),.26,.008 if not lod else .02,hx('#5d8a58'),hx('#9dbd8a'),'strap',lod,1,3,lift=-.2)
    elif i==13:
        for k,p in enumerate(spots(24 if not lod else 9,.36,.1,.6)):leafy(g,p*V(.9,1,.9),math.atan2(p[2],p[0])+(R.random()-.5)*.6,R.random()*.5-.15,.2 if not lod else .26,.075 if not lod else .13,R.choice([G1,G3,G2]),lod)
        for k in range(4):
            c=V(math.cos(k*1.7)*.22,.6+R.random()*.18,math.sin(k*1.7)*.22);r=.16+R.random()*.035;stem(g,[c[0]*.4,0,c[2]*.4],c,.012,G3,lod);g.tint=1
            blob(g,c,r*.8,r*.66,r*.8,hx('#c4c4d2'),hx('#9a9aac'),1,k,.05)
            for j in range(52 if not lod else 0):
                y=1-(j+.5)/52*1.6;q=math.sqrt(max(0,1-y*y));a=j*2.39996;n=V(math.cos(a)*q,y,math.sin(a)*q);p=c+n*V(r,r*.84,r);w=.75+.25*R.random()
                ring(g,p,nrm(n+V(*[(R.random()-.5)*.4 for _ in range(3)])),4,.05,.027,hx('#a9a9c0'),mix(hx('#dcdce8'),WHITE,w),.3,R.random()*3,.0,.1,R,lod=1)
            if lod:
                for j in range(9):
                    y=1-(j+.5)/9*1.2;q=math.sqrt(max(0,1-y*y));a=j*2.4;n=V(math.cos(a)*q,y,math.sin(a)*q);p=c+n*r*.8;u,v=frame(n);g.add([p+u*.07,p+v*.07,p-u*.07,p-v*.07],[n]*4,[hx('#d0d0dc'),WHITE]*2,[(0,1,2),(0,2,3)])
            g.tint=0;head(c,V(0,1,0),r,WHITE,1)
    elif i==15:
        for k in range(4):
            a=k*TAU/4+seed;b=V(math.cos(a)*.18,0,math.sin(a)*.18);top=b*1.25+V(0,H*(.74+R.random()*.26),0);stem(g,b,top,.016,lod=lod)
            for j in range(15 if not lod else 7):
                t=j/(15 if not lod else 7);y=top[1]*(.42+t*.54);z=j*2.4;o=V(math.cos(z),0,math.sin(z));s=1-t*.62;p=mix(b,top,y/top[1])+o*.008;c=R.choice([hx('#c4569f'),hx('#e183c2'),hx('#b04c9c')])
                bell(g,p,V(o[0],-.62,o[2]),.105*s,.03*s if not lod else .045*s,mix(c,hx('#8a2f74'),.3),mix(c,WHITE,.5),6,1.35,lod)
            head(V(top[0],top[1]*.75,top[2]),V(0,1,0),.09,hx('#d06ab0'))
        for _ in range(13 if not lod else 5):a=R.random()*TAU;leafy(g,V(math.cos(a)*.1,.01,math.sin(a)*.1),a,.7,.32,.062,R.choice([G1,G2]),lod,-.4)
    elif i==16:
        A,B,D=hx('#5a3cb4'),hx('#ad94f0'),hx('#3c2888')
        for p in spots(5,.28,.5,H):
            n=V(0,1,0);stem(g,base(p),p,.01,lod=lod);t0=R.random()*TAU
            for k in range(3):
                a=t0+k*TAU/3;o=V(math.cos(a),0,math.sin(a));petal(g,p,o*.42+n,-o,.135,.046 if not lod else .06,A,B,'round',lod,2,4,lift=.3,cup=.5,ruff=.12,round_=.3)
                a+=TAU/6;o=V(math.cos(a),0,math.sin(a));petal(g,p,o+n*.55,n-o*.5,.155,.05 if not lod else .062,D,hx('#8468da'),'round',lod,2,4,lift=-.75,cup=-.25,ruff=.12,round_=.3,mid=hx('#fff0c0'))
                if not lod:petal(g,p+n*.006+o*.012,o+n*.62,n,.06,.006,hx('#ffb81c'),hx('#ffe264'),'strap',0,1,2,lift=-.3)
            head(p+V(0,.04,0),n,.085,hx('#7d60cf'))
        for k in range(12 if not lod else 5):
            a=k*2.4;q=V(math.cos(a)*.16,0,math.sin(a)*.16);petal(g,q,V(math.cos(a)*.22,1,math.sin(a)*.22),V(-math.cos(a),.2,-math.sin(a)),.5+R.random()*.16,.02 if not lod else .034,G3,hx('#86b872'),'point',lod,2,4,lift=-.12,cup=.5,round_=0.)
    elif i==17:
        def pad(x,z,r,c,t0):
            m=20 if not lod else 7;P=[V(x,.022,z)];C=[hx('#8cc47c')];N=[V(0,1,0)]
            for q in(.55,1.)if not lod else(1.,):
                for k in range(m+1):
                    a=t0+.16+k/m*(TAU-.32);w=1+.03*math.sin(a*5);P.append(V(x+math.cos(a)*r*q*w,.02+(.02+.012*math.sin(a*4)if q==1 and not lod else 0),z+math.sin(a)*r*q*w));C.append(mix(c,hx('#6fb06a'),.25 if k%2 else 0)if q<1 else mix(c,hx('#a4cf86'),.35));N.append(nrm(V(-math.cos(a)*.15*q,1,-math.sin(a)*.15*q)))
            F=[(0,1+k,2+k)for k in range(m)]
            if not lod:F+=[f for k in range(m)for f in((1+k,2+k,m+3+k),(1+k,m+3+k,m+2+k))]
            g.add(P,N,C,F)
        pad(0,0,.52,hx('#3f8a58'),1.);pad(.68,.2,.3,hx('#4a9660'),2.6);pad(-.45,-.52,.25,hx('#377c50'),4.)
        n=V(0,1,0)
        for c,l,w,e,a,b,y in([(9,.28,.07,.22,'#f07ba2','#e4608f',0),(8,.26,.066,.62,'#ffb0ca','#f07ba4',.015),(7,.22,.056,.98,'#ffd2e0','#fb9cbd',.025),(5,.16,.042,1.25,'#fff0f4','#ffc0d5',.03)]if not lod else[(8,.28,.085,.25,'#f28fb0','#e4608f',0),(6,.23,.08,.9,'#ffd8e4','#f893b6',.02)]):
            ring(g,V(0,.05+y,0),n,c,l,w,hx(a),hx(b),e,c*.31,.02,.06,shape='point',cols=2,rows=4,lift=.28,cup=.55,round_=0.,**Z)
        dome(g,V(0,.09,0),n,.04,.045,hx('#e8b22c'),hx('#cfe08a'),9,2,0,lod)
        if not lod:ring(g,V(0,.09,0),n,16,.06,.005,hx('#ffcf33'),hx('#fff0a0'),.9,0,.035,.2,R,shape='strap',cols=1,rows=1)
        head(V(0,.12,0),n,.24,hx('#f78db0'),0,.25)
    elif i==18:
        for p in spots(4,.3,.56,H):
            n=nrm(V(p[0]*1.6,.75,p[2]*1.6+.45));stem(g,base(p),p,.011,lod=lod);g.tint=1;t0=R.random()
            for z,(w,l)in enumerate([(.044,.175),(.034,.17)]):ring(g,p,n,3,l,w if not lod else w*1.3,hx('#cfe0b8'),WHITE,.75,t0+z*TAU/6,.0,.06,shape='point',cols=2,rows=5,lift=-.2,cup=.4,curl=-.42,round_=0.,**Z)
            g.tint=0;u,v=frame(n)
            if not lod:
                for k in range(6):
                    a=k*TAU/6;q=p+n*.14+(u*math.cos(a)+v*math.sin(a))*.042;tube(g,[p+n*.02,mix(p,q,.6)+n*.01,q],[.0025]*3,3,hx('#c9dc9a'),hx('#dfeab8'));blob(g,q,.006,.006,.015,hx('#d9682a'),hx('#a8451a'),1)
                tube(g,[p+n*.02,p+n*.17],[.004,.003],3,hx('#c9dc9a'),hx('#8fb46a'))
            head(p+n*.08,n,.13,WHITE,1)
            for k in range(7 if not lod else 2):leafy(g,mix(base(p),p,.15+k*(.1 if not lod else .3)),k*2.4,.55,.19,.02 if not lod else .035,mix(G1,G2,R.random()*.5),lod)
    elif i==19:
        for k,p in enumerate(spots(30 if not lod else 9,.36,.05,.4)):
            a=math.atan2(p[2],p[0])+(R.random()-.5);
            for z in(-.38,.38)if not lod else(0,):leafy(g,p,a+z,R.random()*.5-.1,.14 if not lod else .22,.042 if not lod else .11,R.choice([G3,hx('#2f6b48'),G1]),lod,-.3)
        for p in spots(7,.36,.24,H):
            n=tilt(p,.8);stem(g,base(p),p,.007,G3,lod);u,v=frame(n);g.glow=.42;t0=R.random()*TAU
            if lod:ring(g,p,n,5,.105,.07,hx('#ccd8ff'),hx('#fbfcff'),.25,t0,**Z)
            else:
                S=20;P=[];N=[];C=[]
                for q,h,cc in((.012,-.03,'#b6c4f2'),(.028,.012,'#cfdaff'),(.072,.034,'#eef2ff'),(.108,.03,'#fdfdff')):
                    for s in range(S):
                        a=s/S*TAU+t0;l=math.cos(a*5-t0*5);r=q*(1+(.1*l if q>.05 else 0));o=u*math.cos(a)+v*math.sin(a);P.append(p+o*r+n*(h+.004*l));N.append(nrm(n*1.4-o*.5));C.append(mix(hx(cc),hx('#b9c8ff'),.55 if l>.85 else 0))
                F=[f for j in range(3)for s in range(S)for f in((j*S+s,j*S+(s+1)%S,(j+1)*S+(s+1)%S),(j*S+s,(j+1)*S+(s+1)%S,(j+1)*S+s))];g.add(P,N,C,F);dome(g,p+n*.004,n,.011,.022,hx('#ffd866'),hx('#fff3c0'),6,2)
            g.glow=0;head(p,n,.1,hx('#eef2ff'),0,.75)
    return g,hd
def dabs(hd,i):
    """from across the garden: a dab of colour and a dab of green"""
    g=Model();H=HT[i]
    for k,(p,n,r,c,t,gl)in enumerate(hd):
        if k%2 and len(hd)>5:continue
        u,v=frame(n);r*=1.45;g.tint=t;g.glow=gl;g.add([p+(u*math.cos(a)+v*math.sin(a))*r for a in(0,2.1,4.2)],[n]*3,[c]*3,[(0,1,2)])
    g.tint=g.glow=0
    if i!=17:
        for k in range(3):a=k*2.1;x=math.cos(a)*.15;z=math.sin(a)*.15;h=min(H,.9)*.62;g.add([V(x-.17,0,z),V(x+.17,0,z),V(x*1.3,h,z*1.3)],[V(0,.5,.85)]*3,[G3,G3,G2],[(0,1,2)])
    return g
def wisteria(seed,lod):
    R=random.Random(seed);g=Model();cs=[hx(c)for c in('#b49af0','#ccb6fb','#9d7ee2','#e8ddff','#a98cec')];n=84 if not lod else 26
    if not lod:tube(g,[V(0,.02,0),V(.01,-.4,0),V(0,-.98,.01)],[.007,.005,.002],3,G1,hx('#9a86c8'))
    for k in range(n):
        t=(k+.5)/n;t=t**1.15;r=.155*(1-t*.84)*min(1,.55+t*5);a=k*2.39996;o=V(math.cos(a),0,math.sin(a));p=o*r*(.72+.28*R.random())+V(0,-t*.96-.03,0);s=(.088 if not lod else .17)*(1-t*.52);c=R.choice(cs[2:3]+cs[4:]if t>.75 else cs)
        petal(g,p,o*.75+V(0,.5,0),V(0,1,0)-o*.3,s,s*.6,mix(c,WHITE,.5),c,'round',lod,2,2,cup=.2,curl=-.2,round_=.4)
        if not lod:
            for z in(-1,1):petal(g,p,o*.8+V(-o[2],0,o[0])*z*.6-V(0,.45,0),o+V(0,.7,0),s*.8,s*.36,mix(c,WHITE,.25),mix(c,hx('#7a58c4'),.25),'round',1)
    if not lod:
        for k in range(7):leafy(g,V(0,0,0),k*TAU/7,-R.random()*.5,.24,.045,R.choice([G1,G2]))
    return g

# ------------------------------------------------------------------ trees, with Blender's own tools
def clean():
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes):bpy.data.meshes.remove(m)
def obj(v,f=(),e=()):
    m=bpy.data.meshes.new('m');m.from_pydata([tuple(map(float,p))for p in v],list(e),[tuple(map(int,q))for q in f]);m.update();o=bpy.data.objects.new('o',m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;return o
def baked(o):
    dg=bpy.context.evaluated_depsgraph_get();dg.update();e=o.evaluated_get(dg);m=e.to_mesh();m.calc_loop_triangles();v=np.array([q.co for q in m.vertices]);n=np.array([q.normal for q in m.vertices]);f=[tuple(t.vertices)for t in m.loop_triangles];e.to_mesh_clear();return v,n,f
def slim(v,f,count):
    o=obj(v,f);d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,count/len(f));return baked(o)
def wood(limbs,count,moss=.5):
    """limbs: lists of (point, radius); joined at shared points and skinned"""
    P=[];Rr=[];E=[];at={}
    for L in limbs:
        last=None
        for p,r in L:
            k=tuple(np.round(p,3))
            if k not in at:at[k]=len(P);P.append(p);Rr.append(r)
            if last is not None and last!=at[k]:E.append((last,at[k]))
            last=at[k]
    o=obj(P,(),E);s=o.modifiers.new('s','SKIN');s.use_smooth_shade=True
    for i,q in enumerate(o.data.skin_vertices[0].data):q.radius=(Rr[i],Rr[i]);q.use_root=i==0
    b=o.modifiers.new('b','SUBSURF');b.levels=1;v,n,f=baked(o);return slim(v,f,count),
def put_wood(g,limbs,count):
    (v,n,f),=wood(limbs,count);C=[]
    for p in v:
        k=clamp(p[1]/2.2);c=mix(BARK2,BARK,k*.7+.3*(.5+.5*noise.noise(Vector((p[0]*9,p[1]*2.2,p[2]*9)))));C.append(mix(c,hx('#7d9a55'),.55*sm(.5,.05,p[1])*sm(-.1,.35,noise.noise(Vector(p*3)))))
    g.add(v,n,C,f)
def crown(lumps,vox,amp,freq,seed):
    """round puffs melted into one crown, then roughened like brush strokes"""
    V_=[];F=[];q,f=ico(3)
    for c,r,sq in lumps:b=len(V_);V_+=list(c+q*V(r,r*sq,r));F+=[tuple(i+b for i in t)for t in f]
    o=obj(V_,F);m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;m.use_smooth_shade=True;s=o.modifiers.new('s','SMOOTH');s.iterations=2;s.factor=.5;v,n,f=baked(o)
    d=np.array([noise.noise(Vector(p*freq)+Vector((seed,0,0)))+.45*noise.noise(Vector(p*freq*2.3)+Vector((0,seed,0)))for p in v]);v=v+n*(d*amp)[:,None];return v,f
def scatter(v,f,n,R):
    v=np.asarray(v);T=v[np.array(f)];N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);A=np.linalg.norm(N,axis=1);cum=np.cumsum(A)/A.sum();out=[]
    for k in range(n):
        i=int(np.searchsorted(cum,(k+R.random())/n));i=min(i,len(T)-1);a,b=R.random(),R.random()
        if a+b>1:a,b=1-a,1-b
        out.append((T[i,0]+(T[i,1]-T[i,0])*a+(T[i,2]-T[i,0])*b,N[i]/max(A[i],1e-9)))
    R.shuffle(out);return out
def skin_crown(g,v,f,count,col):
    w,n,q=slim(v,f,count);g.add(w,n,[col(p,m)for p,m in zip(w,n)],q)
def kite(g,p,n,shade,L,W,c0,c1,a,stick=.45):
    """a single leaf lying loosely on the crown; it is lit like the crown beneath it"""
    u,w=frame(n);o=u*math.cos(a)+w*math.sin(a);d=nrm(o+n*stick);s=nrm(np.cross(n,d));P=[p-d*L*.25,p+d*L*.35+s*W,p+d*L*.8,p+d*L*.35-s*W];q=[nrm(shade+o*.22+s*k)for k in(0,.25,0,-.25)];g.add(P,q,[c0,mix(c0,c1,.6),c1,mix(c0,c1,.6)],[(0,1,2),(0,2,3)])
def bones(R,h,r,forks,spread,lift):
    root=[]
    for k in range(5):a=k*TAU/5+R.random()*.7;o=V(math.cos(a),0,math.sin(a));root.append([(V(0,.28,0),r*.98),(o*r*1.35+V(0,.09,0),r*.42),(o*r*2.6+V(0,-.04,0),r*.13)])
    bend=V(R.random()-.5,0,R.random()-.5)*.34;A=[(V(0,.28,0),r*.98),(bend*.6+V(0,h*.38,0),r*.76),(bend+V(0,h*.7,0),r*.7),(bend*.7+V(0,h,0),r*.66)];top=A[-1][0];L=[A]+root;tips=[]
    for k in range(forks):
        a=k*TAU/forks+R.random()*.6;o=V(math.cos(a),0,math.sin(a));s=spread*(.8+.4*R.random());y=lift*(.8+.5*R.random());m=top+o*s*.42+V(0,y*.42,0);e=top+o*s+V(0,y,0);L.append([(top,r*.66),(m,r*.36),(e,r*.12)]);b=o*math.cos(.8)+V(-o[2],0,o[0])*math.sin(.8);L.append([(m,r*.36),(m+b*s*.5+V(0,y*.45,0),r*.1)]);tips.append(e)
    return L,tips,top
def height_ao(p,n,lo,hi):return clamp(.30+.34*(n[1]*.5+.5)+.42*clamp((p[1]-lo)/(hi-lo)))
def tree(kind,seed,lod):
    R=random.Random(seed*31+7);g=Model()
    if kind=='cherry':
        L,tips,top=bones(R,1.55,.21,5,1.35,1.45);lumps=[]
        for t in tips:lumps.append((t+V(0,.08,0),.62+R.random()*.22,.72))
        for k in range(5):a=k*TAU/5+.5+R.random()*.4;r=.55+R.random()*.35;lumps.append((V(math.cos(a)*r*1.1,3.45+R.random()*.35,math.sin(a)*r*1.1),.66+R.random()*.2,.74))
        lumps.append((V(0,4.0,0),.72,.72));a=R.random()*TAU;lumps.append((V(math.cos(a)*1.95,2.5,math.sin(a)*1.95),.46,.68));L.append([(mix(top,tips[0],.42),.075),(V(math.cos(a)*1.9,2.45,math.sin(a)*1.9),.03)])if 0 else None
        pal=[hx('#fffafc'),hx('#ffe0ea'),hx('#ffbdd3'),hx('#f79fbf')]if seed%2 else[hx('#fff5f8'),hx('#ffd3e1'),hx('#ffafc9'),hx('#f391b4')];lo,hi=2.2,4.6;put_wood(g,L,560 if not lod else 150);amp,fr=.17,1.7
    elif kind=='round':
        L,tips,top=bones(R,1.4,.2,4,.85,1.0);lumps=[(t+V(0,.12,0),.66+R.random()*.2,.84)for t in tips]
        for k in range(4):a=k*TAU/4+R.random();lumps.append((V(math.cos(a)*.62,3.0+R.random()*.3,math.sin(a)*.62),.64+R.random()*.18,.84))
        lumps+=[(V(.08,3.62,0),.62,.86),(V(0,2.5,0),.75,.8)];pal=[hx('#cbe67e'),hx('#93c95a'),hx('#64aa4e'),hx('#3f8248')]if seed%2 else[hx('#bbe072'),hx('#82bf54'),hx('#569c4c'),hx('#357845')];lo,hi=1.8,4.2;put_wood(g,L,480 if not lod else 130);amp,fr=.15,1.8
    elif kind=='willow':
        L,tips,top=bones(R,1.9,.27,5,1.05,1.1);lumps=[(V(t[0]*.95,3.3+R.random()*.2,t[2]*.95),.72,.6)for t in tips]+[(V(0,3.7,0),.9,.62)];pal=[hx('#d8ec96'),hx('#a9d06c'),hx('#74aa56'),hx('#4b8449')];lo,hi=2.8,4.2;put_wood(g,L,520 if not lod else 140);amp,fr=.13,1.8
    else:
        lumps=[]
        for k in range(5):a=k*2.4+R.random();r=.42*math.sqrt(k/5);s=.3+R.random()*.14;lumps.append((V(math.cos(a)*r,s*.7,math.sin(a)*r),s,.86))
        pal=[hx('#a8d468'),hx('#6fae52'),hx('#3f7f45'),hx('#235738')]if seed%2 else[hx('#96c65e'),hx('#5f9f50'),hx('#35733f'),hx('#1f5036')];lo,hi=0,.8;amp,fr=.07,4.2
    v,f=crown(lumps,.11 if kind!='bush'else .06,amp,fr,seed);ramp=lambda k:mix(pal[3],pal[2],k*3)if k<1/3 else mix(pal[2],pal[1],k*3-1)if k<2/3 else mix(pal[1],pal[0],k*3-2)
    col=lambda p,n:ramp(clamp(height_ao(p,n,lo,hi)+.16*noise.noise(Vector(p*2.6))-.08))
    n_={'cherry':(1100,300),'round':(900,260),'willow':(700,220),'bush':(240,90)}[kind][lod];skin_crown(g,v,f,n_,col)
    m_={'cherry':(1250,230),'round':(1900,250),'willow':(650,110),'bush':(520,90)}[kind][lod];big=1 if not lod else 2.5
    for p,n in scatter(v,f,m_,R):
        c=col(p,n)
        if kind=='cherry':kite(g,p+n*.02,n,n,.17*big*(.7+.6*R.random()),.06*big,mix(c,pal[2],.35),mix(c,WHITE,.35*R.random()),R.random()*TAU,.5+R.random()*.6)
        else:
            s={'round':1,'willow':1,'bush':.62}[kind]*big;kite(g,p+n*.015,n,n,(.25+.1*R.random())*s,(.078+.025*R.random())*s,mix(c,pal[3],.35),mix(c,pal[0],.35*R.random()),R.random()*TAU,.35+R.random()*.75)
    if kind=='cherry':
        for p,n in scatter(v,f,300 if not lod else 46,R):
            m=nrm(n+V(*[(R.random()-.5)*.5 for _ in range(3)]));c=mix(col(p,n),WHITE,.55)
            if lod:u,w=frame(m);s=.13;g.add([p+m*.06+(u*math.cos(a)+w*math.sin(a))*s for a in(0,1.257,2.513,3.77,5.027)],[n]*5,[c]*5,[(0,1,2),(0,2,3),(0,3,4)])
            else:ring(g,p+m*.045,m,5,.092,.047,hx('#ff9fbf'),mix(c,WHITE,.4),.22,R.random()*6,.0,.1,R,lod=1)
    if kind=='willow':
        n=190 if not lod else 110
        for k in range(n):
            a=k*2.39996;r=.8+1.2*math.sqrt((k+.5)/n);x,z=math.cos(a),math.sin(a);y=3.72-r*r*.13;ln=(1.25+R.random()*1.35)*(.75+.25*r/2.1);c=mix(pal[2],pal[0],R.random()*.9);o=V(x,0,z);t_=V(-z,0,x);at=lambda t:o*(r*(1+.13*math.sin(min(1,t*1.3)*1.6)))+V(0,y+.06*math.sin(t*3)-ln*t,0)+t_*.05*math.sin(t*5+k)
            if lod:
                A,M_,B=at(0),at(.5),at(1);g.add([A-t_*.07,A+t_*.07,M_-t_*.1,M_+t_*.1,B],[nrm(o+V(0,.4,0))]*5,[mix(c,pal[3],.45)]*2+[c]*2+[mix(c,pal[0],.4)],[(0,1,3),(0,3,2),(2,3,4)]);continue
            S=5;P=[at(j/S)+t_*s*.006 for j in range(S+1)for s in(-1,1)];g.add(P,[nrm(o+V(0,.3,0))]*len(P),[mix(mix(c,pal[3],.4),c,j/S)for j in range(S+1)for _ in(0,1)],[q for j in range(S)for q in((2*j,2*j+1,2*j+3),(2*j,2*j+3,2*j+2))])
            m=int(ln*5)
            for j in range(m):
                t=(j+.6)/m;p=at(t);s=1 if j%2 else -1;d=nrm(t_*s*.75+o*(.35*math.sin(j*2.1))+V(0,-.85,0));w=nrm(np.cross(o,d));l=.31*(1-t*.3);cc=mix(mix(c,pal[3],.35*(1-t)),pal[0],.3*R.random());N=nrm(o+V(0,.35,0)+t_*s*.35);g.add([p,p+d*l*.45+w*.052,p+d*l,p+d*l*.45-w*.052],[N]*4,[mix(cc,pal[3],.25),cc,mix(cc,pal[0],.3),cc],[(0,1,2),(0,2,3)])
    return g
def pine(seed,lod):
    R=random.Random(seed);g=Model();tube(g,[V(0,0,0),V(0,.9,0)],[.19,.12],5 if lod==2 else 7,BARK2,BARK);T=5 if lod<2 else 4;S=14 if lod<2 else 8
    for k in range(T):
        y=.62+k*(3.1/T);r=1.32*(1-k/(T+.55));h=1.25 if lod<2 else 1.45;c0=mix(hx('#24564a'),hx('#3d7a56'),k/T);c1=mix(hx('#5f9d68'),hx('#8cc078'),k/T);P=[V(0,y+h,0)];N=[V(0,1,0)];C=[c1]
        for q,dy,w in((.5,.44,.35),(1,-.02,1)):
            for s in range(S):a=(s+.5*(k%2))/S*TAU;z=r*q*(1+(.17*(-1)**s if w==1 else .05*(-1)**s));P.append(V(math.cos(a)*z,y+h*dy-(.12 if w==1 and s%2==0 else 0),math.sin(a)*z));N.append(nrm(V(math.cos(a),.62,math.sin(a))));C.append(mix(mix(c0,c1,.45),c0,w)if s%2 else mix(c0,c1,.62 if w<1 else .5))
        g.add(P,N,C,[(0,1+s,1+(s+1)%S)for s in range(S)]+[q for s in range(S)for q in((1+s,1+(s+1)%S,1+S+(s+1)%S),(1+s,1+S+(s+1)%S,1+S+s))])
    return g
def far(kind):
    g=Model();R=random.Random(5);tube(g,[V(0,0,0),V(.05,1.5,0)],[.2,.12],4,BARK2,BARK)
    ch=kind=='cherry';lumps=[(V(0,2.55,0),1.05,.82),(V(.75,2.25,.3),.72,.8),(V(-.7,2.35,-.25),.76,.8),(V(.1,3.15,-.1),.72,.8),(V(-.15,2.3,.75),.66,.8)];v,f=crown(lumps,.16,.2,1.5,3)
    pal=[hx('#fff0f5'),hx('#ffcadb'),hx('#ee9cb9'),hx('#cf7d9f')]if ch else[hx('#aed16c'),hx('#80b456'),hx('#4d8a4a'),hx('#316644')]
    def col(p,n):k=clamp(height_ao(p,n,1.6,3.7)-.04)*3;i=min(2,int(k));return mix(pal[3-i],pal[2-i],k-i)
    skin_crown(g,v,f,150,col);return g

# ------------------------------------------------------------------ soft inner shadows, cast with Blender's ray tracer
def shade(g,reach,floor,rays=20,ground=True):
    v=[Vector(p)for p in g.v];f=list(g.f)
    if ground:
        b=len(v);v+=[Vector(q)for q in((-9,-.01,-9),(9,-.01,-9),(9,-.01,9),(-9,-.01,9))];f+=[(b,b+1,b+2),(b,b+2,b+3)]
    t=BVHTree.FromPolygons(v,f);D=[]
    for k in range(rays):z=1-(k+.5)/rays;r=math.sqrt(1-z*z);a=k*2.39996;D.append((r*math.cos(a),r*math.sin(a),z))
    done={}
    for i in range(g.k):
        n=nrm(g.n[i]);key=(*np.round(g.v[i],2),*np.round(n,1))
        if key not in done:
            u,w=frame(n);o=Vector(g.v[i]+n*reach*.045);h=0
            for a,b,c in D:
                q=t.ray_cast(o,Vector(u*a+w*b+n*c),reach)
                if q[0]is not None:h+=1-.6*q[3]/reach
            done[key]=1-(1-floor)*min(1,h/rays*1.25)
        g.c[i]=np.asarray(g.c[i])*(np.array([1,1,1])*done[key]+np.array([0,.0,.05])*(1-done[key]))

def sway_flower(i):
    H=HT[i];return(lambda p:0)if i==17 else(lambda p:clamp(p[1]/max(H,.6),0,1.4)**1.7*clamp(H,.4,1.3))
def main():
    only=sys.argv[1:];M=[];bpy.ops.wm.read_factory_settings(use_empty=True)
    def out(name,g,sway):M.append((name,g,sway));print(name,g.tris(),g.k,flush=True)
    for i in range(20):
        if i in(7,14):continue
        for s in(1,):
            hi,hd=flower(i,s,0);lo,_=flower(i,s,1);r=max(.1,HT[i]*.28);shade(hi,min(.2,r),.66);shade(lo,min(.2,r),.8,10);soften(hi,.42);soften(lo,.42);w=sway_flower(i)
            out(f'f{i}_{s-1}',hi,w);out(f'f{i}_{s-1}L',lo,w);out(f'f{i}_{s-1}F',dabs(hd,i),w)
    for s in(0,):
        w=lambda p:clamp(-p[1],0,1.2)*.9;hi=wisteria(s+2,0);shade(hi,.12,.72,16,False);soften(hi,.35);out(f'w{s}',hi,w);out(f'w{s}L',wisteria(s+2,1),w)
    TS={'cherry':lambda p:clamp((p[1]-1.8)/2)*.7,'round':lambda p:clamp((p[1]-1.6)/2.5)*.5,'willow':lambda p:clamp((3.8-p[1])/2.2)*1.5*clamp(p[1]-.3),'bush':lambda p:max(0,p[1])*.12}
    for k in TS:
        for s in(0,1)if k!='willow'else(0,):
            for l in(0,1):clean();g=tree(k,s+3,l);shade(g,.5 if k!='bush'else .25,(.84 if k=='cherry'else .7)if not l else(.88 if k=='cherry'else .78),20 if not l else 14);soften(g,.3 if k=='cherry'else .18);out(f'{k}{s}'+'L'*l,g,TS[k])
    g=pine(1,0);shade(g,.6,.55);out('pine0',g,lambda p:clamp((p[1]-1)/3)*.35)
    g=pine(1,2);shade(g,.6,.6);out('Fpine',g,lambda p:0)
    for k in('round','cherry'):clean();g=far(k);shade(g,.9,.6);out('F'+k,g,lambda p:0)
    pack(M)
def soften(g,k):
    g.n=[nrm(np.asarray(n)*(1-k)+V(0,k,0))if n[1]>-.2 else nrm(np.asarray(n)*(1-k)*V(1,.2,1)+V(0,k,0))for n in g.n]
def pack(M):
    """small on the wire: 12-bit places, 6-bit colours, neighbours stored as differences, then deflate"""
    import json,zlib
    head=[];body=bytearray()
    zz=lambda d:np.where(d>=0,d*2,-d*2-1).astype('<u2')
    def words(a):b=zz(a).tobytes();return b[0::2]+b[1::2]
    delta=lambda a:np.diff(a.astype(int),prepend=0)
    for name,g,sway in M:
        P=np.array(g.v);S=float(np.abs(P).max())*1.0001;W=np.array([clamp(sway(p)/2)for p in g.v])
        A=np.concatenate([np.round(P/S*2047),np.round(np.array([nrm(x)for x in g.n])*31),np.round(np.clip(np.array(g.c),0,1)*63),np.round(W*63)[:,None],np.array(g.t)[:,None],np.round(np.array(g.g)*20)[:,None]],1).astype(int)
        u,inv=np.unique(A,axis=0,return_inverse=True);F=inv.reshape(-1)[np.array(g.f)];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
        # number the points in the order the triangles meet them
        new={};fl=[new.setdefault(int(k),len(new))for k in F.reshape(-1)];u=u[list(new)];top=0;ix=[]
        for k in fl:ix.append(top-k);top=max(top,k+1)
        head.append([name,len(u),len(F),round(S,5)]);body+=words(np.array(ix))
        for c in range(12):body+=words(delta(u[:,c]))
    z=zlib.compress(bytes(body),9)
    open(OUT,'w').write("'use strict';\n/* Made by art/plants.py in Blender. Do not edit by hand. */\nconst PLANT_FILE='plants.bin?v=%08x',PLANT_LIST="%zlib.crc32(z)+json.dumps(head,separators=(',',':'))+";\n");open(OUT.replace('plants.js','plants.bin'),'wb').write(z);print('bytes',len(z),'raw',len(body))
if __name__=='__main__':main()
