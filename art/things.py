"""Mikan the cat, the bridge, the benches, the bakery and the little house, sculpted in Blender.
   Run:  python art/things.py   (writes things.js and things.bin next to index.html)
   The tools are the ones from folk.py (melting, thinning, inked strokes) and plants.py (soft shadows, packing)."""
import bpy,math,random,json,zlib,os,sys,pickle,subprocess,tempfile,shutil
import numpy as np
from mathutils import Vector,noise
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import folk as K,plants as PL
from folk import V,TAU,nrm,hx,mix,clamp,sm,cat as spline,tube,ball,grid,stack,melt,normals,slim,press,turn,flip
HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'..')
WHITE=V(1,1,1)

# ================================================================ the cat: every piece belongs to one joint
O=hx('#f4ab62');D=hx('#d17a38');CR=hx('#fff4e2');INK=hx('#3a241e');PK=hx('#f09c98')
class Cat(K.Folk):
    def __init__(s):s.rows=[];s.low=[];s.reshape=False
    def bind(s,p,kind):return kind,0,0,None
def stripes(x,w=.3,k=0):return sm(w,w+.12,math.sin(x+k))
def kitten():
    F=Cat()
    # ---- 0 body: round haunches, a soft chest, cream underneath
    parts=[tube([V(0,.182,-.165),V(0,.192,-.10),V(0,.182,0),V(0,.186,.09),V(0,.205,.155)],lambda t:.030+.066*math.sin(math.pi*clamp(.10+.82*t))**.62,40,36,1.05),
      ball(V(0,.180,-.085),V(.098,.098,.090)),ball(V(0,.180,.105),V(.080,.088,.066)),ball(V(0,.225,.135),V(.055,.06,.05))]
    parts+=[ball(V(s*.045,.150,-.10),V(.054,.075,.07))for s in(-1,1)]+[ball(V(s*.04,.150,.10),V(.042,.06,.045))for s in(-1,1)]
    v,n,f=melt(parts,.0062,7,.5)
    tuft=[([V(-.02+.02*i,.17,.165),V(-.018+.018*i,.14,.168),V(-.012+.012*i,.115,.15)],.008,.007)for i in range(3)]
    v=press(v,n,tuft);n=normals(v,f)
    def fur(p):
        back=sm(.18,.235,p[1]);b=stripes(p[2]*52,.35)*back*sm(.15,.09,abs(p[2]+.02));c=mix(O,D,b*.95);return mix(c,CR,sm(.155,.112,p[1])*1.+sm(.11,.15,p[2])*sm(.24,.19,p[1])*sm(.062,.03,abs(p[0])))if True else c
    fur_=lambda p:np.clip(fur(p),0,1)
    F.part((v,n,f),0,lambda c:fur_,2600,700,ink=.85)
    # ---- 1 head: wide soft cheeks, little muzzle, ears with thickness
    P=[ball(V(0,.004,0),V(.112,.092,.098)),ball(V(0,-.020,.018),V(.098,.062,.082)),ball(V(-.052,-.026,.040),V(.050,.040,.046)),ball(V(.052,-.026,.040),V(.050,.040,.046)),ball(V(0,-.032,.080),V(.034,.024,.026)),ball(V(-.016,-.036,.088),V(.021,.017,.018)),ball(V(.016,-.036,.088),V(.021,.017,.018)),ball(V(0,-.050,.074),V(.020,.013,.018))]
    for s in(-1,1):
        ear=[]
        for j in range(17):
            t=j/16;c=V(s*(.064+.030*t),.050+.112*t,.004-.006*t);w=.043*(1-t**1.5)**.62+.0015;d=.017*(1-t)**.7+.004
            ear.append([c+V(math.cos(a)*w,math.sin(a)*0,math.sin(a)*d)for a in(i/24*TAU for i in range(24))])
        P.append(grid(ear))
    v,n,f=melt(P,.0040,5,.5)
    v=press(v,n,[([V(s*.070,.070,.020),V(s*.082,.104,.016),V(s*.092,.140,.008)],.017,-.013)for s in(-1,1)]+[([V(s*.030,.020,.092),V(s*.046,.006,.094),V(s*.062,.018,.082)],.016,-.004)for s in(-1,1)]);n=normals(v,f)
    def inear(p):
        if p[1]<.052 or p[2]<.0:return-1
        s=1 if p[0]>0 else-1;t=(p[1]-.050)/.112;c=s*(.064+.030*t);return .60-abs(p[0]-c)/(.043*(1-clamp(t)**1.5)**.62+.004)-sm(.75,.95,t)
    def face(p):
        muz=1-math.hypot(p[0]/.058,(p[1]+.045)/.040);q=sm(-.12,.12,muz)*sm(.02,.05,p[2]);blaze=sm(.016,.004,abs(p[0]))*sm(.05,.0,p[1])*sm(.03,.07,p[2])*sm(-.04,-.01,p[1]);c=O
        top=sm(.042,.060,p[1])*sm(-.02,.02,p[2]);st=max(sm(.35,.7,math.cos(p[0]*150))*sm(.05,.035,abs(p[0]))*top,0);side=sm(.075,.09,abs(p[0]))*sm(.03,.06,.09-p[2])*stripes(p[1]*95,.45,1.2)*sm(.05,.03,p[1])
        back=stripes(p[1]*60,.4)*sm(.0,-.03,p[2]);c=mix(c,D,clamp(max(st,side,back)*.92));c=mix(c,CR,clamp(q+blaze*.0));return mix(c,mix(O,PK,.55),.55*math.exp(-(((abs(p[0])-.074)/.017)**2+((p[1]+.026)/.011)**2))*sm(.02,.05,p[2]))
    face_=lambda p:np.clip(mix(face(p),D,.35*sm(.14,.165,p[1])),0,1)
    soft=lambda p,m:nrm(V(m[0]*.72,m[1]*.7+.16,m[2]+.28*sm(0,.05,p[2])))
    F.part((v,n,f),1,lambda c:PK if inear(c)>0 else face_,3000,800,cuts=(inear,),smooth=soft,ink=lambda p:.85-.7*sm(.055,.08,p[2]))
    H=(v,f)
    # nose, mouth, brows of fur, whiskers
    F.part(melt([ball(V(0,-.0225,.1045),V(.0105,.0060,.0062)),ball(V(0,-.0265,.1050),V(.0050,.0050,.0046))],.0016,3),1,hx('#e87f86'),150,60,ink=.25)
    F.pen(H,[([V(0,-.030,.108),V(0,-.034,.107),V(0,-.0385,.105)],.0016)]+[([V(0,-.0385,.106),V(s*.0075,-.0445,.106),V(s*.0165,-.044,.103),V(s*.0235,-.038,.098)],.0021)for s in(-1,1)],1,INK,.0011)
    F.pen(H,[([V(s*.038,.0525,.088),V(s*.046,.0555,.086),V(s*.055,.052,.081)],.0017)for s in(-1,1)],1,mix(D,INK,.12),.0006)
    for s in(-1,1):
        for i in range(3):F.part(tube([V(s*.045,-.027-i*.0085,.083),V(s*.10,-.019-i*.017,.079),V(s*.162,-.018-i*.030,.052)],lambda t:.00145*(1-.75*t),8,4),1,hx('#fffaf0'),36,20,ink=0.)
        for i in range(3):F.part(tube([V(s*(.058+.010*i),.058,.022),V(s*(.066+.010*i),.082+.006*i,.026),V(s*(.074+.009*i),.098+.004*i,.020)],lambda t:.0050*(1-t)**.7+.0004,8,6,.6),1,mix(CR,PK,.35),30,16,ink=0.)
    # a ribbon with a little bell sits on the body, under the chin
    ring=[V(.066*math.sin(a),.248+.018*math.cos(a)*-1,.128+.060*math.cos(a))for a in(i/28*TAU for i in range(29))]
    F.part(tube(ring,.0078,40,10,1.25,cap=False),0,hx('#3f8f94'),320,120,ink=.5);F.part(ball(V(0,.221,.196),V(.0135,.0135,.0125)),0,hx('#f2c14a'),160,60,ink=.6)
    F.part(ball(V(0,.215,.2075),V(.0022,.006,.0022),8,6),0,INK,20,12,ink=0.)
    # ---- 2,3,4 tail: a plump plume in three joints
    R=[(.026,.029),(.029,.031),(.031,.030)]
    for i,(a,b)in enumerate(R):
        r=(lambda t:a+(b-a)*t)if i<2 else(lambda t:.031*math.sqrt(max(.0004,1-max(0,(t-.35)/.65)**2.3)))
        m=melt([tube([V(0,-.010,0),V(0,.045,0),V(0,.098 if i<2 else .110,0)],r,24,24)]+([ball(V(0,.092,0),V(b,b*.8,b))]if i<2 else[]),.0042,3)
        F.part(m,2+i,(lambda c,i=i:lambda p:mix(mix(O,D,stripes((p[1]+i*.092)*88,.3)*.95),CR,sm(.050,.066,p[1])if i==2 else 0.)),520,160,ink=.85)
    # ---- 5-8 legs with proper toes
    for b in range(5,9):
        fr=b<7;P=[tube([V(0,.030,0),V(0,-.03,-.002),V(0,-.085,.002),V(0,-.122,.006)],lambda t:(.036 if fr else .042)*(1-t)**.8+.0255*(1-(1-t)**.8),24,22),ball(V(0,.016,0),V(.036,.038,.038)if fr else V(.040,.044,.046)),ball(V(0,-.128,.016),V(.031,.021,.037))]
        P+=[ball(V(x,-.131,.041-.004*abs(k)),V(.0125,.0135,.0145))for k,x in((-1,-.019),(0,0),(1,.019))]
        v,n,f=melt(P,.0040,4);v=v.copy();v[:,1]=np.maximum(v[:,1],-.1465);n=normals(v,f)
        F.part((v,n,f),b,lambda c:(lambda p:mix(mix(O,D,stripes(p[1]*85,.45)*sm(-.075,-.05,p[1])*sm(.0,.02,abs(p[0]))*.85),CR,sm(-.074,-.090,p[1]))),760,220,ink=.85)
        F.pen((v,f),[([V(x,-.121,.052),V(x*1.02,-.131,.0565),V(x,-.140,.054)],.0011)for x in(-.0095,.0095)],b,mix(CR,INK,.55),.0010)
    # ---- 9 open eyes, 10 happy shut eyes
    for s in(-1,1):
        e=lambda x,y,z,r,c,cnt=150,k=0.,g=0.:F.part(ball(V(s*x,y,z),V(*r),24,16),9,c,cnt,60,ink=k,glow=g)
        B=K.BVHTree.FromPolygons([Vector(p)for p in v],f)
        e(.0465,.010,.0800,(.0232,.0262,.0165),hx('#2b1a17'));e(.0468,.0090,.0838,(.0206,.0236,.0150),lambda c:lambda p:mix(hx('#6f9c46'),hx('#c6d873'),sm(.014,-.014,p[1]-.009)))
        e(.0455,.0098,.0890,(.0125,.0186,.0112),hx('#1d1110'));e(.0405,.0182,.0975,(.0056,.0064,.0036),WHITE,60);e(.0520,.0015,.0962,(.0030,.0034,.0026),WHITE,40)
        F.part(tube([V(s*.0245,.0235,.0945),V(s*.0335,.0345,.0935),V(s*.0475,.0385,.0905),V(s*.0625,.0305,.0835),V(s*.0735,.0285,.075)],lambda t:.0024*math.sin(math.pi*(.12+.8*t)),12,6),9,hx('#2b1a17'),70,40,ink=0.)
        F.part(tube([V(s*.027,.006,.0985),V(s*.0465,-.0055,.0985),V(s*.068,.009,.0865)],lambda t:.0033*math.sin(math.pi*(.12+.78*t)),14,7),10,hx('#33201b'),90,50,ink=0.)
    # ---- 11 curled up like a warm bun
    P=[ball(V(0,.078,0),V(.190,.082,.150)),ball(V(-.095,.088,-.035),V(.105,.086,.112)),ball(V(.09,.080,-.05),V(.09,.07,.09)),tube([V(-.165,.052,-.06),V(-.205,.042,.05),V(-.12,.040,.158),V(.02,.040,.190),V(.115,.046,.172)],lambda t:.036*math.sqrt(max(.01,1-max(0,(t-.72)/.28)**2)),44,20)]
    P+=[ball(V(.11,.035,.135),V(.034,.022,.045)),ball(V(.155,.036,.10),V(.032,.022,.042))];v,n,f=melt(P,.0064,6)
    v=press(v,n,[([V(-.16,.075,.06),V(-.05,.07,.145),V(.06,.075,.15)],.012,-.008),([V(-.10,.150,.05),V(-.03,.11,.115),V(-.02,.07,.14)],.014,-.006)]);n=normals(v,f)
    def bun(p):
        tail=(p[1]<.075 and p[2]>.085 and p[0]<.13)or(p[0]<-.165 and p[1]<.08);a=math.atan2(p[2],p[0]);c=mix(O,D,stripes(a*7+.6,.35)*sm(.09,.12,p[1])*.95)
        if tail:c=mix(mix(O,D,stripes(p[0]*70,.35)*.9),CR,sm(.045,.07,p[0]))
        elif p[0]>.07 and p[2]>.08 and p[1]<.065:c=CR
        return mix(c,CR,sm(.03,.0,p[1])*.6)
    F.part((v,n,f),11,lambda c:bun,2300,650,ink=.85)
    return F

# ================================================================ woodwork: planks with soft edges, a grain and a little age
def bev(c,s,r=.012,k=2,seed=None,rot=None,at=None):
    """a rounded box"""
    import bmesh
    b=bmesh.new();bmesh.ops.create_cube(b,size=1)
    for v in b.verts:v.co=Vector((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))
    bmesh.ops.bevel(b,geom=list(b.edges),offset=min(r,min(s)*.45),segments=k,affect='EDGES',profile=.6)
    bmesh.ops.triangulate(b,faces=list(b.faces));v=np.array([q.co for q in b.verts]);f=[tuple(q.index for q in t.verts)for t in b.faces];b.free()
    if rot:
        for ax,a in rot:v,_=turn((v,f),V(0,0,0),a,ax)
    return v+V(*c),f
class Set(PL.Model):
    def put(s,m,col,glow=0,sharp=.55,thin=.5,mat=None):
        # mat: 1 paint 2 stone 3 wood 4 brick 5 metal 8 planks, 9 plain; left out, wood keeps its grain and the rest is paint
        v,f=np.asarray(m[0]),m[1]
        if len(f)>90 and thin:v,f=slim(v,f,int(min(len(f)*thin,60+len(f)**.78)))
        n=normals(v,f)
        T=np.array(f);G=np.cross(v[T[:,1]]-v[T[:,0]],v[T[:,2]]-v[T[:,0]]);G/=np.maximum(np.linalg.norm(G,axis=1),1e-12)[:,None]
        P=[];N=[];C=[];Q=[]
        for i,t in enumerate(f):
            for j in t:P.append(v[j]);N.append(nrm(n[j]*(1-sharp)+G[i]*sharp));C.append(np.clip(col(v[j])if callable(col)else col,0,1))
            Q.append((3*i,3*i+1,3*i+2))
        q=np.mean(C,0);sat=(q.max()-q.min())/max(q.max(),.01);s.tint=mat if mat is not None else 3 if getattr(col,'grain',0)and sat>.36 and q[0]<.80 and q[0]-q[1]<.36 else 1
        s.glow=glow;s.add(P,N,C,Q);s.glow=s.tint=0
def out(m):
    """make sure the surface faces outward"""
    v,f=np.asarray(m[0]),m[1];w=v-v.mean(0);T=np.array(f)
    return(v,[(a,c,b)for a,b,c in f])if(np.cross(w[T[:,0]],w[T[:,1]])*w[T[:,2]]).sum()<0 else(v,f)
def wood(col,ax=0,seed=0,age=.16):
    dark=mix(col,hx('#3a2218'),.45);pale=mix(col,WHITE,.22)
    def c(p):
        q=np.array(p,float);l=q[ax];r=np.delete(q,ax);g=noise.noise(Vector((l*1.3+seed*7.1,r[0]*19+seed,r[1]*19)));h=noise.noise(Vector((l*.7+seed,seed*3.3,1.7)))
        return mix(mix(col,dark,age*clamp(.5+g*1.6)),pale,.35*clamp(h+.15))
    c.grain=1;return c
W1=hx('#b27a50');W2=hx('#7c5238');STONE=hx('#cbc5b7');STONE2=hx('#9a9489');CREAM=hx('#fff0d2');RED=hx('#c95a45')

def bench_():
    g=Set();R=random.Random(4)
    for i in range(4):g.put(out(bev((0,.455+.006*math.sin(i*2),-.215+i*.142),(1.62+R.uniform(-.02,.02),.045,.125),.016,2)),wood(W1,0,i))
    for i in range(3):
        y=.66+i*.135;z=-.300-.050*i;L=[V(x,y+(.050 if i==2 else 0)*math.cos(x/.8*math.pi/2),z)for x in(-.80,-.4,0,.4,.80)]
        g.put(out(tube(L,lambda t:.060,24,12,.36,V(0,0,1))),wood(W1,0,10+i))
    for s in(-1,1):
        x=s*.70
        g.put(out(melt([tube([V(x,.0,-.33),V(x,.25,-.25),V(x,.47,-.27),V(x,.80,-.365),V(x,1.02,-.415)],lambda t:.036-.008*t,26,12),tube([V(x,.0,.27),V(x*.99,.22,.235),V(x*.99,.45,.235),V(x*.99,.66,.225)],.033,20,12),tube([V(x,.40,-.27),V(x,.415,0),V(x,.40,.235)],.028,12,10)],.012,2)[::2]),wood(W2,1,20+s))
        g.put(out(melt([tube([V(x,.70,-.345),V(x,.715,-.1),V(x,.705,.17),V(x,.66,.285),V(x,.60,.285)],lambda t:.036 if t<.8 else .030,30,14,.72,V(0,1,0))],.011,3)[::2]),wood(W1,2,30+s))
    for s in(-1,1):# a carved flower on each end of the back rail
        for k in range(5):a=k/5*TAU;g.put(out(ball(V(s*.0+math.cos(a)*.030,.975+math.sin(a)*.030,-.345),V(.021,.021,.010),10,6)),hx('#f4b6c4'),0,.1)
        break
    g.put(out(ball(V(0,.975,-.338),V(.015,.015,.012),10,6)),hx('#ffd257'),0,.1);return g

def bridge_():
    g=Set();R=random.Random(9);Y=lambda z:max(0,1.75*(1-(z/14.6)**2));VER=hx('#cb5a43');VER2=hx('#a94432')
    z=-14.4;i=0
    while z<14.5:
        y=Y(z);sl=math.atan2(Y(z+.1)-Y(z-.1),.2);g.put(out(bev((R.uniform(-.02,.02),y-.035,z),(3.50+R.uniform(-.06,.06),.09,.385),.022,1,rot=[('x',-sl)])),wood(mix(W1,W2,R.random()*.45),0,i));z+=.42;i+=1
    for s in(-1.70,1.70):
        zs=np.linspace(-14.7,14.7,41)
        g.put(out(tube([V(s,Y(q)+1.03,q)for q in zs],lambda t:.082,110,10,.8,V(0,1,0))),wood(VER,2,3+s,.10));g.put(out(tube([V(s,Y(q)+.56,q)for q in zs],lambda t:.042,90,8,1.,V(0,1,0))),wood(VER,2,5+s,.10));g.put(out(tube([V(s,Y(q)-.13,q)for q in zs],lambda t:.135,90,10,1.1,V(0,1,0))),wood(VER2,2,8+s,.10))
        for k in range(29):
            q=-14.6+k*1.0428;y=Y(q);big=k%7==0
            g.put(out(bev((s,y+.47,q),(.17 if big else .10,1.16 if not big else 1.42,.17 if big else .10),.022,1)),wood(VER,1,k,.10))
            if big:
                g.put(out(tube([V(s,y+1.17,q),V(s,y+1.21,q),V(s,y+1.25,q)],lambda t:[.135,.120][t>.6],4,14)),hx('#4c4a52'),0,.4)
                P=[]
                for h,r in((0,.06),(.03,.115),(.09,.150),(.15,.135),(.20,.085),(.25,.035),(.30,.006)):P.append([V(s+math.cos(a)*r,y+1.25+h,q+math.sin(a)*r)for a in(j/16*TAU for j in range(16))])
                g.put(out(grid(P)),lambda p,y=y:mix(hx('#e9b94e'),hx('#fbe08a'),sm(y+1.27,y+1.45,p[1])),0,.1)
        # curved braces between the posts
        for k in range(28):
            q=-14.6+k*1.0428
            if k%2==0:g.put(out(tube([V(s,Y(q)+.12,q+.06),V(s,Y(q+.52)+.46,q+.52),V(s,Y(q+1.04)+.12,q+.98)],.026,10,6)),wood(VER2,2,40+k,.10))
    for q in(-7,7):
        for s in(-1.4,1.4):g.put(out(tube([V(s,-1.35,q),V(s,0,q),V(s,Y(q)-.05,q)],lambda t:.21-.03*t,14,12)),wood(W2,1,60+q+s))
        g.put(out(bev((0,Y(q)-.24,q),(3.3,.16,.2),.03,1)),wood(W2,0,70+q))
    return g

def loaf(c,L,r,seed):
    P=[ball(V(c[0],c[1],c[2]),V(L,r,r*.9),16,10)];v,n,f=melt(P,.012,1);return v,f
def bakery_():
    g=Set();R=random.Random(12);PKK=hx('#f8adc0');MINT=hx('#aadcc4');CRU=hx('#f7c877');CRD=hx('#d08a3c')
    for i in range(7):
        for j in range(5):
            if R.random()<.97:g.put(out(bev((-1.26+i*.42+(j%2)*.0,.035,-.92+j*.46),(.40,.07+R.random()*.02,.44),.03,1)),mix(STONE,STONE2,R.random()*.5))
    # the counter: panelled, with a thick worn top and a scalloped cloth
    g.put(out(bev((0,.50,.62),(2.46,.90,.58),.03,2)),wood(CREAM,0,1,.05))
    for i in range(6):g.put(out(bev((-1.0+i*.40,.50,.925),(.335,.70,.035),.03,2)),PKK if i%2 else MINT,0,.35)
    g.put(out(bev((0,.965,.63),(2.72,.085,.80),.032,3)),wood(W1,0,2))
    for i in range(17):
        a=-1.28+i*.16;g.put(out(ball(V(a,.905,1.005),V(.082,.075,.016),12,8)),WHITE if i%2 else PKK,0,.15)
    # turned posts
    for s in(-1,1):
        for q in(.86,-.95):
            P=[]
            for h,r in((0,.075),(.10,.075),(.14,.055),(.9,.050),(.96,.070),(1.02,.05),(2.1,.046),(2.18,.066),(2.42,.066)):P.append([V(s*1.32+math.cos(a)*r,.07+h,q+math.sin(a)*r)for a in(j/12*TAU for j in range(12))])
            g.put(out(grid(P)),wood(W2,1,s*3+q))
    # the awning: cloth that sags a little between its ribs, scalloped at the front
    N=9;U=36;D=7;top=lambda u,v:V(-1.58+3.16*u,mix(3.12,2.26,v)-.085*math.sin(math.pi*v)-.030*abs(math.sin(math.pi*N*u))*(.4+v),mix(-1.08,1.32,v))
    P=np.array([top(i/U,j/D)for j in range(D+1)for i in range(U+1)]);f=[]
    for j in range(D):
        for i in range(U):a=j*(U+1)+i;f+=[(a,a+U+1,a+U+2),(a,a+U+2,a+1)]
    stripe=lambda i:WHITE if int(i)%2 else PKK
    for low in(0,1):
        for k in range(N):
            ff=[t for t in f if int(((min(t)%(U+1))/U)*N+1e-6)==k]if True else f;ix=sorted({i for t in ff for i in t});mp={a:b for b,a in enumerate(ix)};q=P[ix]-(V(0,.012,0)if low else 0);t2=[tuple(mp[i]for i in t)for t in ff];g.put((q,[(a,c,b)for a,b,c in t2]if low else t2),stripe(k)if not low else mix(stripe(k),hx('#a86a6a'),.25),0,.15)
    for k in range(N):
        a,b=k/N,(k+1)/N;pts=[top(a,1)];m=12;rim=[top(mix(a,b,i/m),1)for i in range(m+1)];dn=[p-V(0,.05+.13*math.sin(math.pi*i/m)**.7,-.012)for i,p in enumerate(rim)];v=np.array(rim+dn);ff=[t for i in range(m)for t in((i,i+m+1,i+m+2),(i,i+m+2,i+1))]
        g.put((v,ff),stripe(k),0,.2);g.put((v-V(0,0,.008),[(x,z,y)for x,y,z in ff]),mix(stripe(k),hx('#a86a6a'),.25),0,.2)
    g.put(out(tube([V(-1.6,2.25,1.30),V(0,2.245,1.31),V(1.6,2.25,1.30)],.026,12,8)),wood(W2,0,50))
    # the back wall, shelves and what is on them
    for i in range(9):g.put(out(bev((-1.2+i*.30,1.52,-1.02),(.29,2.94,.06),.014,1)),mix(hx('#fff4e2'),hx('#ffe6cc'),(i%3)*.4),.28,.55,.5,1)
    g.put(out(bev((0,.52,-.975),(2.66,.90,.03),.012,1)),hx('#ffc9d2'),.2,.55,.5,1)
    for y in(1.12,1.60,2.06):
        w=1.72 if y<2 else 2.4;x0=-.35 if y<2 else 0;g.put(out(bev((x0,y,-.84),(w,.045,.30),.014,2)),wood(W2,0,int(y*10)))
        for s in(-1,1):g.put(out(tube([V(x0+s*w*.42,y-.16,-.98),V(x0+s*w*.42,y-.13,-.86),V(x0+s*w*.42,y-.02,-.74)],.016,8,6)),wood(W2,1,int(y*10)+s))
    def bread(x,y,k):
        if k==0:
            m=loaf((x,y+.085,-.84),.115,.072,x);g.put(out(m),lambda p:mix(CRD,CRU,sm(y+.03,y+.13,p[1])),.2,.1)
            for q in(-.05,0,.05):g.put(out(tube([V(x+q-.018,y+.150,-.80),V(x+q,y+.160,-.84),V(x+q+.018,y+.150,-.88)],.007,6,6)),hx('#fbe3b4'),0,.1)
        elif k==1:
            P=[[V(x+math.cos(a)*r,y+h,-.84+math.sin(a)*r)for a in(j/16*TAU for j in range(16))]for h,r in((.02,.05),(.03,.062),(.15,.062),(.17,.045),(.185,.045))];c=R.choice([hx('#ee8fa0'),hx('#a6c474'),hx('#ffe7b0'),hx('#c58bd0')]);g.put(out(grid(P)),lambda p:mix(c,WHITE,.35*sm(y+.02,y+.15,p[1])),0,.1);g.put(out(ball(V(x,y+.195,-.84),V(.055,.026,.055),14,8)),CREAM,0,.1)
        elif k==2:
            for q in range(3):P=[V(x+.085*math.cos(a),y+.05+q*.042,-.84+.055*math.sin(a))for a in(i/10*math.pi*1.0+.2+q for i in range(11))]
            g.put(out(tube([V(x-.085,y+.05,-.80),V(x-.05,y+.085,-.875),V(x+.05,y+.085,-.875),V(x+.085,y+.05,-.80)],lambda t:.012+.034*math.sin(math.pi*t),20,10)),lambda p:mix(CRU,CRD,.7*sm(.2,.8,math.sin(p[0]*95))),0,.15)
        else:
            P=[[V(x+math.cos(a)*r*(1+.05*(j%2)),y+h,-.84+math.sin(a)*r*(1+.05*(j%2)))for j,a in((j,j/20*TAU)for j in range(20))]for h,r in((.022,.048),(.085,.070))];g.put(out(grid(P)),PKK,0,.4);v,n,f_=melt([ball(V(x,y+.100,-.84),V(.075,.034,.075),14,8),ball(V(x,y+.132,-.84),V(.052,.030,.052),14,8),ball(V(x,y+.160,-.84),V(.026,.026,.026),12,8)],.008,1);g.put(out((v,f_)),hx('#fffaf0'),0,.05);g.put(out(ball(V(x,y+.190,-.84),V(.016,.016,.016),10,6)),RED,0,.05)
    k=0
    for y,xs in((1.142,(-1.02,-.74,-.46,-.18,.10,.34)),(1.622,(-1.02,-.74,-.46,-.18,.10,.34)),(2.082,(-.98,-.66,-.34,-.02,.30,.62,.94))):
        for x in xs:bread(x,y,(0,3,1,2)[k%4]);k+=1
    # the oven: a brick dome with a glowing mouth
    dome=[ball(V(1.02,.95,-.50),V(.44,.42,.40),30,18),bev((1.02,.52,-.50),(.80,.92,.72),.05,2)];v,n,f=melt(dome,.022,4)
    def brick(p):
        q=(p[1]*9.5)%1;row=int(p[1]*9.5);a=(math.atan2(p[2]+.5,p[0]-1.02)*3.4+row*.5)%1;h=noise.noise(Vector((row*3.1,int((math.atan2(p[2]+.5,p[0]-1.02)*3.4+row*.5))*1.7,0)));line=max(sm(.86,.97,q),sm(.88,.97,a));return mix(mix(hx('#c26e4c'),hx('#a24f39'),clamp(.5+h)),hx('#e7c0a2'),line*.8)
    v,f=slim(v,f,2600);g.put((v,f),brick,0,.2,0,9)
    g.put(out(tube([V(1.06,1.28,-.62),V(1.06,1.9,-.64),V(1.06,2.75,-.66)],lambda t:.115-.02*t,16,14)),brick,0,.3,.5,9);g.put(out(tube([V(1.06,2.70,-.66),V(1.06,2.80,-.66)],.135,3,14)),STONE2,0,.4,.5,2)
    P=[]
    for r in(.205,.265):P.append([V(1.02+math.cos(a)*r,.56+max(-.12,math.sin(a)*r*1.15),-.128 if r<.25 else-.128)for a in(j/28*TAU for j in range(28))])
    arch=[V(1.02+math.cos(a)*.235,.52+math.sin(a)*.27,-.115)for a in np.linspace(0,math.pi,15)];g.put(out(tube(arch,.042,40,10)),lambda p:mix(STONE,STONE2,.5+.5*math.sin(math.atan2(p[1]-.52,p[0]-1.02)*14)),0,.3)
    m=[V(1.02,.60,-.128)]+[V(1.02+math.cos(a)*.215,.52+math.sin(a)*.25,-.128)for a in np.linspace(0,math.pi,17)];g.put((np.array(m),[(0,i,i+1)for i in range(1,17)]+[(0,17,1)]),lambda p:mix(hx('#ffd36a'),hx('#ff7a2c'),sm(.52,.76,p[1])),20)
    g.put(out(bev((1.02,.50,-.10),(.60,.055,.16),.02,2)),STONE,0,.4,.5,2)
    for i in range(3):g.put(out(tube([V(.92+i*.09,.545,-.13),V(.98+i*.05,.565,-.10)],.024,4,8)),wood(W2,0,i))
    # a stool for short bakers, a sack of flour, a rolling pin
    g.put(out(bev((.60,.49,-.30),(.42,.055,.40),.022,2)),wood(W1,0,120))
    for x in(-.15,.15):
        for q in(-.14,.14):g.put(out(tube([V(.60+x*1.12,.07,-.30+q*1.12),V(.60+x,.48,-.30+q)],.024,5,8)),wood(W2,1,x+q))
    v,n,f=melt([ball(V(-1.02,.27,-.62),V(.20,.24,.18)),tube([V(-1.02,.40,-.62),V(-1.02,.53,-.62)],.10,6,16),ball(V(-1.02,.56,-.62),V(.13,.035,.11))],.018,3);v,f=slim(v,f,1100);g.put(out((v,f)),hx('#f3e6cd'),0,.1)
    g.put(out(tube([V(-1.02-.17,.50,-.50),V(-1.02,.485,-.505),V(-1.02+.12,.50,-.52)],.012,8,6)),hx('#b98a56'))
    # the sign: a carved board with a cake on it
    g.put(out(bev((0,2.66,1.20),(1.18,.40,.055),.05,3)),wood(W1,0,130));g.put(out(bev((0,2.66,1.224),(1.08,.31,.03),.05,3)),wood(hx('#fff0d2'),0,131,.05))
    P=[[V(-.30+math.cos(a)*r*(1+.04*(j%2)),2.55+h,1.262+math.sin(a)*r*.45)for j,a in((j,j/20*TAU)for j in range(20))]for h,r in((0,.055),(.09,.082))];g.put(out(grid(P)),PKK,0,.3)
    v,n,f=melt([ball(V(-.30,2.660,1.262),V(.092,.044,.046)),ball(V(-.30,2.705,1.262),V(.062,.036,.036)),ball(V(-.30,2.742,1.262),V(.030,.026,.024))],.010,1);g.put(out((v,f)),WHITE,0,.05);g.put(out(ball(V(-.30,2.778,1.262),V(.020,.020,.018),10,7)),RED,0,.05)
    for i in range(3):g.put(out(tube([V(-.12+i*.18,2.60,1.245),V(-.04+i*.18,2.70,1.25)],lambda t:.034*math.sin(math.pi*(.18+.66*t)),10,10,.6)),lambda p:mix(CRU,CRD,.6*sm(.3,.8,math.sin(p[1]*160))),0,.1)
    for s in(-1,1):
        g.put(out(tube([V(s*.45,2.84,1.19),V(s*.45,2.95,1.05)],.010,3,6)),W2)
        g.put(out(tube([V(s*.95,2.33,.98),V(s*.95,2.17,.98)],.009,3,6)),W2);P=[[V(s*.95+math.cos(a)*r,1.86+h,.98+math.sin(a)*r)for a in(j/14*TAU for j in range(14))]for h,r in((0,.05),(.03,.10),(.12,.135),(.22,.125),(.30,.06))]
        g.put(out(grid(P)),lambda p:mix(hx('#ff9d4d'),hx('#ffe2a0'),sm(1.86,2.02,p[1])*sm(2.18,2.04,p[1])),20,.1);g.put(out(tube([V(s*.95,2.15,.98),V(s*.95,2.19,.98)],.062,2,12)),W2)
    return g

def house_():
    """your own little house: round corners, a shaggy thatched roof, a round door"""
    g=Set();R=random.Random(21);PLA=hx('#fff3dc');TH=hx('#d9a95e');TH2=hx('#a8763a');GRN=hx('#5f9c86')
    # walls, melted from a soft box so nothing is quite straight
    w=bev((0,1.35,0),(4.3,2.8,3.5),.5,5);v,n,f=melt([w],.055,6);v,f=slim(v,f,2400);g.put((v,f),lambda p:mix(mix(PLA,hx('#e8cfa8'),.35*clamp(.4+noise.noise(Vector(p)*1.6))),hx('#c9b08a'),.6*sm(.45,.05,p[1])),0,.1)
    for i in range(46):
        a=i/46*TAU;x=sup2(a,.55)*2.2;z=sup2(a+math.pi/2,.55)*1.80
        g.put(out(ball(V(x,.12+R.random()*.08,z),V(.20+R.random()*.06,.16,.18),10,7)),mix(STONE,STONE2,R.random()*.8),0,.25,.5,2)
    # the roof: a melted cap with combed ridges and a curl over the door
    P=[]
    for j in range(15):
        t=j/14;y=2.35+1.95*(1-(1-t)**1.55);s=(1-t**1.5)*1.0+.02
        P.append([V(sup2(a,.7)*2.78*s**.9+.12*t*t,y+.10*math.cos(a*2)*(1-t)-.16*math.exp(-((math.cos(a)-1)/.25)**2)*0,sup2(a+math.pi/2,.7)*2.42*s**.9)for a in(i/64*TAU for i in range(64))])
    eav=[[p*V(.97,1,.97)-V(0,.24,0)for p in P[0]],[p*V(1.03,1,1.03)-V(0,.12,0)for p in P[0]]];roof=grid(eav+P)
    v,n,f=melt([roof,tube([V(-.9,4.16,0),V(0,4.32,0),V(.95,4.14,0)],lambda t:.20,20,14)],.060,3)
    comb=[]
    for i in range(54):
        a=i/54*TAU;pts=[]
        for t in(.0,.3,.62,.92):k=min(16,int(2+t*14));row=(eav+P)[k];pts.append(row[int(a/TAU*64)%64])
        comb.append((pts,.075,-.050))
    v=press(v,n,comb);v,f=slim(v,f,4200)
    g.put((v,f),lambda p:mix(mix(TH2,TH,sm(2.15,3.1,p[1]+.35*noise.noise(Vector((math.atan2(p[0],p[2])*9,p[1]*1.4,0))))),hx('#efca82'),.45*clamp(noise.noise(Vector((math.atan2(p[0],p[2])*17,p[1]*.8,3)))+.2)),0,.25,0,9)
    for s in(-1,0,1):
        for q in range(5):
            a=q/5*TAU;c=V(s*.55,4.40-.05*abs(s),.10);g.put(out(ball(c+V(math.cos(a)*.065,.04,math.sin(a)*.065),V(.05,.028,.05),8,6)),[hx('#ff9cb7'),WHITE,hx('#ffd04c')][s+1],0,.05)
        g.put(out(ball(V(s*.55,4.45-.05*abs(s),.10),V(.036,.03,.036),8,6)),hx('#e8982e'),0,.05)
    # the round door
    z=1.755;dc=V(0,1.12,z);
    disk=lambda r,zz,m=36:(np.array([V(0,0,zz)+dc]+[dc+V(math.cos(a)*r,math.sin(a)*r,zz)for a in(i/m*TAU for i in range(m))]),[(0,i+1,(i+1)%m+1)for i in range(m)])
    g.put(out(tube([dc+V(math.cos(a)*.98,math.sin(a)*.98,.02)for a in(i/40*TAU for i in range(41))],.115,80,10,1.,V(0,0,1),False)),lambda p:mix(STONE,STONE2,.5+.5*math.sin(math.atan2(p[1]-dc[1],p[0])*17)),0,.3)
    for i in range(6):
        x=-.75+i*.30;h=math.sqrt(max(.02,.92**2-(abs(x))**2));g.put(out(bev((x,dc[1],z+.03),(.288,2*h,.07),.018,2)),wood(GRN,1,i,.12))
    for y in(-.42,.42):g.put(out(bev((0,dc[1]+y,z+.075),(1.44,.075,.03),.012,1)),hx('#4b4a4e'),0,.4)
    g.put(out(ball(V(.55,1.10,z+.115),V(.055,.055,.045),12,8)),hx('#f0bd4c'),0,.05)
    m,q=disk(.24,.075,24);m=m+V(0,.42-.02,0);g.put((m,q),hx('#ffe6a4'),16);g.put(out(tube([V(math.cos(a)*.25,dc[1]+.40+math.sin(a)*.25,z+.08)for a in(i/24*TAU for i in range(25))],.03,40,8,1.,V(0,0,1),False)),wood(W2,0,3));g.put(out(bev((0,dc[1]+.40,z+.09),(.5,.028,.03),.008,1)),W2);g.put(out(bev((0,dc[1]+.40,z+.09),(.028,.5,.03),.008,1)),W2)
    # windows with shutters and flower boxes
    for x,zz,ry in((-1.52,1.70,0),(1.52,1.70,0),(2.16,0,math.pi/2),(-2.16,0,-math.pi/2)):
        def pl(m):q,_=turn((np.asarray(m[0]),m[1]),V(0,0,0),ry,'y');return q+V(x,1.62,zz),m[1]
        g.put(pl(out(bev((0,0,.03),(.86,.90,.10),.05,3))),wood(W2,0,x));g.put(pl(out(bev((0,0,.075),(.68,.72,.03),.03,2))),lambda p:mix(hx('#ffd98a'),hx('#fff3c4'),sm(1.3,1.9,p[1])),15)
        g.put(pl(out(bev((0,0,.10),(.70,.035,.025),.008,1))),W2);g.put(pl(out(bev((0,0,.10),(.035,.74,.025),.008,1))),W2)
        if ry==0:
            for s in(-1,1):g.put(pl(out(bev((s*.56,0,.05),(.25,.88,.05),.02,2))),wood(GRN,1,x+s,.1))
        g.put(pl(out(bev((0,-.58,.17),(.98,.20,.26),.035,2))),wood(W1,0,x+4))
        for i in range(11):
            c=V(-.42+i*.084,-.42+R.random()*.08,.17+R.uniform(-.06,.09));g.put(pl(out(ball(c-V(0,.05,0),V(.07,.055,.06),7,5))),mix(PL.G1,PL.G2,R.random()),0,.3);g.put(pl(out(ball(c+V(0,.02,.02),V(.048,.036,.048),8,5))),R.choice([hx('#ff8aa8'),hx('#ffd23f'),WHITE,hx('#c69cf0')]),0,.1)
    # chimney, lantern, mat and stepping stones
    v,n,f=melt([bev((1.25,3.75,-.55),(.56,1.7,.56),.08,2),bev((1.25,4.55,-.55),(.70,.18,.70),.06,2)],.04,2);v,f=slim(v,f,700);g.put((v,f),lambda p:mix(hx('#b9705a'),hx('#e0b79a'),max(sm(.84,.95,(p[1]*6)%1),0)),0,.4)
    g.put(out(tube([V(1.18,2.2,1.72),V(1.18,2.26,1.98)],.018,4,6)),hx('#4b4a4e'));P=[[V(1.18+math.cos(a)*r,1.88+h,2.0+math.sin(a)*r)for a in(j/10*TAU for j in range(10))]for h,r in((0,.06),(.04,.095),(.22,.095),(.30,.03))];g.put(out(grid(P)),hx('#ffcf74'),20,.3)
    g.put(out(bev((0,.05,2.28),(1.25,.05,.62),.03,2)),lambda p:mix(hx('#c98a5a'),hx('#8c4a3a'),float(int((p[0]+3)*9)%2)),0,.3)
    for i in range(5):g.put(out(ball(V(math.sin(i*1.9)*.16,.015,2.95+i*.62),V(.34,.045,.25),14,7)),mix(STONE,STONE2,R.random()*.6),0,.3,.5,2)
    for i in range(170):
        s=-1;y=R.random()**1.3*2.4+.1;x=-2.18+.05*math.sin(y*5);zz=-1.1-R.random()*.9*(1-y/3.6)
        PL.leafy(g,V(x,y,zz+.9),math.pi+R.uniform(-.5,.5),R.uniform(-.4,.4),.20,.085,R.choice([PL.G1,PL.G2,PL.G3]))
    return g
def sup2(a,e):s=math.sin(a);return math.copysign(abs(s)**e,s)

MAKE=dict(bench=(bench_,.25,.62),bridge=(bridge_,.45,.60),bakery=(bakery_,.4,.60),house=(house_,.7,.58))
def one(name,to):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if name=='cat':F=kitten();pickle.dump((F.rows,F.low),open(to,'wb'));return
    fn,reach,fl=MAKE[name];g=fn();PL.shade(g,reach,fl,14);pickle.dump(g,open(to,'wb'));print(name,g.tris(),flush=True)
def main():
    """every piece in its own Blender, side by side"""
    names=['cat',*MAKE];tmp=tempfile.mkdtemp();at=lambda n:os.path.join(tmp,n)
    if any(p.wait()for p in[subprocess.Popen([sys.executable,'-B',os.path.abspath(__file__),n,at(n)])for n in names]):sys.exit(1)
    sys.modules['__main__'].Set=Set;head=[];body=bytearray();F=pickle.load(open(at('cat'),'rb'));K.pack('cat',F[0],body,head);K.pack('catL',F[1],body,head);z=zlib.compress(bytes(body),9)
    PL.OUT=os.path.join(tmp,'plants.js');PL.pack([(n,pickle.load(open(at(n),'rb')),lambda p:0)for n in MAKE]);a=open(PL.OUT).read().split('PLANT_LIST=')[1].rsplit(';',1)[0];b=open(os.path.join(tmp,'plants.bin'),'rb').read();shutil.rmtree(tmp)
    both=len(z).to_bytes(4,'little')+z+b;open(os.path.join(OUT,'things.bin'),'wb').write(both)
    open(os.path.join(OUT,'things.js'),'w').write("'use strict';\n/* Made by art/things.py in Blender. Do not edit by hand. */\nconst THING_FILE='things.bin?v=%08x',THING_FOLK=%s,THING_LIST=%s;\n"%(zlib.crc32(both),json.dumps(head,separators=(',',':')),a));print('bytes',len(both))
if __name__=='__main__':one(*sys.argv[1:])if len(sys.argv)>1 else main()
