"""Violet Jade & Ocean Aria. Run with Blender 4.3+, with helper files beside this script.
Builds a new scene in a fresh Blender instance."""
import sys, os, bpy, random
from math import *
from mathutils import Vector, Euler, Matrix
ROOT=os.path.dirname(os.path.abspath(__file__))
if ROOT not in sys.path: sys.path.insert(0,ROOT)
import waves, flowers, butterfly
rnd=random.Random(528)
TAU=2*pi
V=Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name='紫玉海澜  •  Ocean Aria'
sc.unit_settings.system='METRIC'
sc.unit_settings.scale_length=.04
sc.unit_settings.length_unit='CENTIMETERS'
sc['Design']='紫玉 × 海澜   |   Violet Jade & Ocean Aria'
sc['Scale note']='1 BU = 4 cm. A proposed collectible scale.'
def group(title,parent=None):
    c=bpy.data.collections.new(title)
    (parent or sc.collection).children.link(c)
    return c
base=group('01  ·  海澜  /  Tidal plinth')
palace=group('02  ·  紫玉  /  Palace')
spires=group('03  ·  七塔  /  Spires')
gate=group('04  ·  心门  /  Portal')
blooms=group('05  ·  花园  /  Rosarium')
surf=group('06  ·  逐浪  /  Crests')
wings=group('07  ·  蝶冠  /  Butterflies')
studio=group('08  ·  影棚  /  Atelier')
rig=group('09  ·  镜头  /  Cameras')
def mat(name,col,rough=.28,metal=.0,coat=.15,tr=0,ss=0,glow=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*col,1)
    p=m.node_tree.nodes.get('Principled BSDF')
    for key,x in [('Base Color',(*col,1)),('Metallic',metal),('Roughness',rough),('Coat Weight',coat),('Coat Roughness',.117),('Transmission Weight',tr),('Subsurface Weight',ss),('Subsurface Scale',.056),('Emission Color',(*col,1)),('Emission Strength',glow)]:
        p.inputs[key].default_value=x
    m.metallic=metal;m.roughness=rough
    return m
def texture(m,colors,scale,warp,detail=4,bump=.0):
    nt=m.node_tree; n=nt.nodes; link=nt.links.new
    p=n.get('Principled BSDF')
    def node(typ,x,y):
        o=n.new('ShaderNode'+typ);o.location=(x,y);return o
    t=node('TexCoord',-1060,180);no=node('TexNoise',-765,300)
    for key,x in [('Scale',scale),('Detail',detail),('Roughness',.61),('Distortion',warp)]:no.inputs[key].default_value=x
    link(t.outputs['Object'],no.inputs['Vector'])
    r=node('ValToRGB',-475,380);cr=r.color_ramp;cr.interpolation='EASE'
    for i,(f,col) in enumerate(colors):
        e=cr.elements[i] if i<2 else cr.elements.new(f)
        e.position=f;e.color=(*col,1)
    link(no.outputs['Fac'],r.inputs[0]);link(r.outputs[0],p.inputs['Base Color'])
    if bump:
        k=node('TexNoise',-735,-80);k.inputs['Scale'].default_value=125;k.inputs['Detail'].default_value=2
        link(t.outputs['Object'],k.inputs['Vector'])
        b=node('Bump',-325,-10);b.inputs['Strength'].default_value=.19;b.inputs['Distance'].default_value=bump
        link(k.outputs['Fac'],b.inputs['Height']);link(b.outputs[0],p.inputs['Normal'])
    return m
gold=mat('Au 750  ·  champagne gold',(.97,.509,.175),.195,.96,.26)
bright=mat('Electrum  ·  fine wire',(1,.695,.36),.17,.87,.32)
bronze=mat('Antique gold  ·  patina',(.39,.153,.04),.27,.91)
ivory=mat('Carved mother of pearl',(.97,.783,.609),.236,.09,.36,.018,.055)
pearl=mat('Akoya  ·  nacre',(.955,.856,.851),.189,.19,.55,.04,.095)
p=pearl.node_tree.nodes['Principled BSDF']
p.inputs['Thin Film Thickness'].default_value=412
p.inputs['Thin Film IOR'].default_value=1.38
jade=texture(mat('紫玉  ·  lavender jadeite',(.55,.3,.72),.214,.032,.42,.135,.132),[
(.2,(.167,.054,.32)),(.406,(.382,.191,.566)),(.55,(.613,.368,.785)),(.612,(.77,.554,.85)),(.632,(.92,.773,.95)),(.66,(.685,.434,.819)),(.8,(.855,.671,.921))],1.95,.63,5,.0014)
deep=texture(mat('紫髓  ·  violet chalcedony',(.316,.124,.548),.23,.1,.46,.13,.087),[
(.29,(.096,.023,.213)),(.5,(.28,.112,.477)),(.62,(.551,.269,.746)),(.641,(.765,.56,.874)),(.68,(.424,.217,.665))],2.65,.4,4,.001)
aqua=texture(mat('海澜  ·  aquamarine',(.068,.54,.57),.146,.16,.52,.459),[
(.26,(.01,.129,.193)),(.435,(.038,.339,.422)),(.561,(.119,.593,.685)),(.666,(.362,.859,.889)),(.683,(.715,.969,1)),(.768,(.211,.632,.691))],2.14,.39,4,.00072)
water=mat('Sea glass  ·  tidepool',(.067,.527,.631),.091,.15,.5,.51)
emerald=mat('Carved leaves  ·  nephrite',(.031,.172,.10),.242,.2,.42,.085,.04)
juniper=mat('Glossy leaves  ·  sea green',(.059,.302,.207),.226,.24,.34,.05,.07)
stone=mat('Royal amethyst  ·  brilliant cut',(.159,.004,.262),.121,.336,.36,.49,0,.069)
stone.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.65
spark=mat('Topaz  ·  diamond',(.41,.822,.956),.073,.29,.474,.41)
ink=mat('Shadow  ·  dark violet',(.063,.016,.093),.24,.25)
glass=mat('Honey  ·  illuminated glass',(1,.454,.118),.25,.129,.35,.032,0,2.77)
sun=mat('Sanctuary  ·  amber glass',(1,.379,.08),.26,.159,.31,.046,0,1.46)
def litglass(m,strength):
    nt=m.node_tree;p=nt.nodes.get('Principled BSDF')
    t=nt.nodes.new('ShaderNodeTexCoord');t.location=(-980,330)
    sep=nt.nodes.new('ShaderNodeSeparateXYZ');sep.location=(-760,330);nt.links.new(t.outputs['Generated'],sep.inputs[0])
    ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.location=(-490,375)
    cr=ramp.color_ramp;cr.interpolation='B_SPLINE'
    for i,(f,col) in enumerate([(0,(.767,.197,.028)),(.24,(1,.591,.181)),(.47,(.924,.315,.061)),(.69,(.312,.073,.014)),(.98,(.066,.022,.013))]):
        e=cr.elements[i] if i<2 else cr.elements.new(f);e.position=f;e.color=(*col,1)
    nt.links.new(sep.outputs[2],ramp.inputs[0])
    for k in ('Base Color','Emission Color'):nt.links.new(ramp.outputs[0],p.inputs[k])
    p.inputs['Emission Strength'].default_value=strength
litglass(glass,3.31);litglass(sun,1.72)
roofs=[]
for j,cols in enumerate([[(.041,.006,.129),(.114,.019,.306),(.206,.032,.418),(.369,.094,.558),(.199,.033,.387)],[(.025,.117,.332),(.014,.282,.547),(.043,.415,.61),(.085,.59,.757),(.118,.293,.563)],[(.183,.06,.391),(.365,.176,.62),(.545,.256,.695),(.64,.34,.82),(.34,.134,.464)]]):
    roofs.append([texture(mat(['Imperial violet','Ocean blue','Wisteria'][j]+'  •  '+str(i+1),c,.193,.373,.55,.067),[(.27,tuple(t*.62 for t in c)),(.53,c),(.726,tuple(.105+t for t in c))],31,.18,2,.00165) for i,c in enumerate(cols)])
def mesh(n,vs,fs,m,c,smooth=True,idx=None,loc=(0,0,0)):
    data=bpy.data.meshes.new(n);data.from_pydata(vs,[],fs)
    for v in (m if isinstance(m,list) else [m]):data.materials.append(v)
    if idx!=None:data.polygons.foreach_set('material_index',idx)
    if smooth:data.polygons.foreach_set('use_smooth',[True]*len(fs))
    data.update()
    ob=bpy.data.objects.new(n,data);c.objects.link(ob);ob.location=loc
    return ob
def spin(n,x,y,profile,m,c,N=96,cap=True,mod=None):
    vs=[];fs=[]
    for i,(r,z) in enumerate(profile):
        for k in range(N):
            a=TAU*k/N;d=r if mod==None else r+mod(a,i)
            vs.append((d*sin(a),-d*cos(a),z))
            if i:
                u=(i-1)*N+k;v=(i-1)*N+(k+1)%N
                fs.append((u,v,v+N,u+N))
    if cap:fs += [tuple(range(N-1,-1,-1)),tuple(range(len(vs)-N,len(vs)))]
    ob=mesh(n,vs,fs,m,c,loc=(x,y,0))
    if cap:
        for p in list(ob.data.polygons)[-2:]:p.use_smooth=False
    return ob
def drum(n,x,y,z,h,r,m,c,b=.029,N=96):
    b=min(b,h*.42,r*.32); prof=[]
    for a in [-pi*.5,-pi*.33,-pi*.16,0]:prof.append((r-b+b*cos(a),z+b+b*sin(a)))
    for a in [0,pi*.16,pi*.33,pi*.5]:prof.append((r-b+b*cos(a),z+h-b+b*sin(a)))
    return spin(n,x,y,prof,m,c,N)
def ring(n,x,y,r,z,t,m,c,N=96,ratio=1):
    return spin(n,x,y,[(r+t*cos(i*pi/6),z+t*sin(i*pi/6)*ratio) for i in range(13)],m,c,N,False)
def wire(n,paths,t,m,c,close=False,res=2):
    cu=bpy.data.curves.new(n,'CURVE');cu.dimensions='3D';cu.bevel_depth=t;cu.bevel_resolution=res;cu.use_fill_caps=not close
    cu.materials.append(m)
    for pa in paths:
        if len(pa)<2:continue
        spl=cu.splines.new('POLY');spl.points.add(len(pa)-1)
        spl.points.foreach_set('co',[a for q in pa for a in (*q,1)])
        spl.use_cyclic_u=close
    ob=bpy.data.objects.new(n,cu);c.objects.link(ob);return ob
def cubic(p,steps=16):
    t=[V(v) for v in p]
    return [t[0]*(1-f)**3+3*t[1]*f*(1-f)**2+3*t[2]*f*f*(1-f)+t[3]*f**3 for f in [i/steps for i in range(steps+1)]]
def beads(n,items,m,c,N=16,L=10):
    vs=[];fs=[]
    for pos,r in items:
        x,y,z=pos
        a,b,h=(r,r,r) if isinstance(r,(float,int)) else r
        q=len(vs);vs.append((x,y,z-h))
        for u in range(1,L):
            ang=pi*(u/L-.5);w=cos(ang)
            for j in range(N):
                v=TAU*j/N;vs.append((x+a*w*cos(v),y+b*w*sin(v),z+h*sin(ang)))
                i=q+1+(u-1)*N+j;k=q+1+(u-1)*N+(j+1)%N
                fs.append((q,k,i) if u==1 else (i-N,k-N,k,i))
                if u==L-1:fs.append((i,k,q+1+(L-1)*N))
        vs.append((x,y,z+h))
    return mesh(n,vs,fs,m,c)
def collar(n,x,y,r,z,t,m,c,N=None):
    N=N or int(pi*r/t)
    return beads(n,[((x+r*sin(i*TAU/N),y-r*cos(i*TAU/N),z),t) for i in range(N)],m,c,16 if t>.043 else 10,10 if t>.043 else 7)
def gem(n,pos,rx,ry,rz,m,c,N=12):
    vs=[];fs=[]
    for i,(r,d) in enumerate([(.001,-1),(.98,-.05),(1,.02),(.72,.73),(.47,.94)]):
        for k in range(N):
            a=TAU*(k+(i%2)*.5)/N;vs.append((r*rx*sin(a),-d*ry,r*rz*cos(a)))
            if i:
                j=(i-1)*N+k;l=(i-1)*N+(k+1)%N
                fs.extend([(j,l,j+N),(j+N,l,l+N)])
    fs.append(tuple(range(5*N-1,4*N-1,-1)))
    ob=mesh(n,vs,fs,m,c,False,loc=pos)
    import bmesh
    bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(ob.data);bm.free()
    return ob
def circle(cx,cy,r,N=48,ys=1):
    return [(cx+r*sin(i*TAU/N),cy+r*ys*cos(i*TAU/N)) for i in range(N)]
def arch(w,h,f=.59):
    a=[(-w,0)]+cubic([(-w,h*f),(-w,h*(f+.22)),(-.26*w,.91*h),(0,h)],20)
    return a+[(-x,z) for x,z in a[-2::-1]]
def panel(n,path,make,d,m,c):
    vs=[make(x,z,d) for x,z in path]
    return mesh(n,vs,[tuple(range(len(vs)-1,-1,-1))],m,c,False)
def windows(c,x,y,r,theta,z,w,h,num,grade=0):
    # Curved pointed leadlight panels conformed to a tower's cylindrical surface.
    lines=[];traces=[];iv=[];bezel=[];sills=[];gems=[];seeds=[]
    for i in range(num):
        a=theta+TAU*i/num
        def make(u,v,d):
            A=a+u/r;return (x+(r+d-.042)*sin(A),y-(r+d-.042)*cos(A),z+v)
        def trace(target,path,d):
            target.append([make(u,v,d) for u,v in path])
        def face(n,w,h,d,m):
            boundary=arch(w,h,.575)
            vs=[make(0,h*.43,d)]
            # tessellate both arch and sill so the center never cuts through the shaft
            chain=[(u,v) for u,v in boundary]+[(w*(1-2*j/12),0) for j in range(1,12)]
            fs=[]
            for j,(u,v) in enumerate(chain):
                vs.append(make(u,v,d))
                fs.append((0,(j+1)%len(chain)+1,j+1))
            mesh(n,vs,fs,m,c)
        face('Recess  •  lancet',w*1.13,h+.052,.056,ink)
        face('Warm stained glass',w,h,.063,glass)
        trace(iv,arch(w*1.19,h+.088,.55),.067)
        trace(bezel,arch(w*1.035,h+.004,.577),.093)
        trace(sills,[(u*w*1.31,0) for u in [-1,-.75,-.5,-.25,0,.25,.5,.75,1]],.075)
        trace(traces,[(0,0),(0,h*.695)],.086)
        for sign in [-1,1]:
            trace(traces,[(w*(.494*sign+u*.45),v+h*.477) for u,v in arch(1,h*.221,.33)[1:-1]],.089)
            for j in range(5):
                l,rgt=-1,1
                m0=h*(.098+j*.115)
                trace(lines,[(w*u,m0+sign*(u*w*.68)) for u in [l,-.75,-.5,-.25,0,.25,.5,.75,rgt] if .019<m0+sign*(u*w*.68)<h*.562],.085)
        trace(traces,circle(0,h*.769,w*.384,28),.084)
        trace(traces,[(sin(k*TAU/44)*w*(.21+.087*cos(4*k*TAU/44)),h*.769+cos(k*TAU/44)*w*(.21+.087*cos(4*k*TAU/44))) for k in range(45)],.089)
        gems.append((make(0,h+.102,.077),.034*max(1,h*.71)))
        for pu in [-.8,0,.8]:seeds.append((make(w*pu,-.054,.078),.033))
    wire('Alabaster hood moulds',iv,w*.16,ivory,c)
    wire('Gilt reveals',bezel,w*.083,gold,c)
    wire('Stone sills',sills,w*.206,ivory,c)
    wire('Twin lancets & quatrefoils',traces,w*.074,bright,c)
    wire('Diamond lead cames',lines,w*.033,bronze,c,False,1)
    beads('Gilt finials',gems,gold,c);beads('Corbel pearls',seeds,pearl,c,10,7)
def roof(c,x,y,z,r,h,style,crown=False):
    a=r*1.36
    def rad(t):return a*(.051+.949*max(0,1-t)**1.51)
    spin('Spire  •  enamel underlay',x,y,[(rad(t/40)*.994,z+h*t/40) for t in range(41)],roofs[style][0],c)
    # Each row has its own individually sculpted overlapping scale shingles.
    vs=[];fs=[];ids=[];lips=[]
    rows=11 if crown else 9
    for k in range(rows):
        count=[24,24,24,24,16,16,16,12,12,8,8][k] if crown else [24,24,24,16,16,16,12,8,8][k]
        for j in range(count):
            idx=rnd.choices([0,1,2,3,4],weights=[1.15,2.3,2.45,1.,1.8])[0];pts=[]
            for v in range(5):
                for u in range(11):
                    b=u/5-1; f=v/4
                    t=(k+.055+(.5*(1-sqrt(max(0,1-b*b))))*(1-f)+f*1.42)/(rows+1.04)
                    ang=(j+.5*(k%2)+b*.498)*TAU/count
                    d=rad(t)+(.015+.034*(1-f)+.013*cos(b*pi/2))*(1-t*.73)*a
                    p=(x+sin(ang)*d,y-cos(ang)*d,z+h*t)
                    i=len(vs);vs.append(p)
                    if v==0:pts.append(p)
                    if u and v:fs.append((i-12,i-11,i,i-1));ids.append(idx)
            lips.append(pts)
    ob=mesh('Overlapping scallop tiles',vs,fs,roofs[style],c,True,ids)
    mod=ob.modifiers.new('Enamel thickness','SOLIDIFY');mod.thickness=.012;mod.offset=-1
    wire('Gilded edges  •  individual scales',lips,.0087*a,bright,c,False,1)
    def pt(A,t):
        d=rad(t)+(.059-.03*t)*a
        return(x+sin(A)*d,y-cos(A)*d,z+h*t)
    wire('Eight meridians',[[pt((i+.5)*pi/4,u/36)for u in range(37)]for i in range(8)],.021*a,gold,c)
    beads('Gilt petal clasps',[(pt((i+.5)*pi/4,.041),(.051*a,.051*a,.072*a)) for i in range(8)],bright,c)
    ring('Edge  •  crown',x,y,a,z-.015,.056,gold,c)
    collar('Akoya eave',x,y,a+.009,z-.042,.076*a+.012,pearl,c)
    spin('Gilt spire pin',x,y,[(.119*a,z+h*.87),(.089*a,z+h*.976),(.063*a,z+h),(.027*a,z+h+.16)],gold,c,48)
    ring('Pearl seat',x,y,a*.071,z+h,.022,bright,c,48)
    beads('Finial', [((x,y,z+h+.081),(.086,.086,.099) if not crown else .119)],pearl,c,24,16)
    return z+h
def dentils(c,x,y,r,z,N):
    wire('Scalloped valance', [[(x+r*sin(TAU*(k+f)/N),y-r*cos(TAU*(k+f)/N),z-.097*sin(pi*f)) for f in [k/16 for k in range(17)]] for k in range(N)],.021,gold,c)
    beads('Acanthus drops',[((x+r*sin(TAU*(k+.5)/N),y-r*cos(TAU*(k+.5)/N),z-.096),(.047,.047,.083)) for k in range(N)],ivory,c)
    collar('Festoon  •  pearl dots',x,y,r,z-.018,.032,pearl,c,N)
def tower(n,x,y,b,r,z,h,style,kind):
    c=group(n,spires)
    drum('Jadeite shaft',x,y,b,z-b-.143,r,jade,c,.028,128)
    spin('Splayed foot',x,y,[(r*1.147,b),(r*1.147,b+.078),(r*1.08,b+.127),(r*1.028,b+.183),(r,b+.261)],ivory,c)
    ring('Gilt foot',x,y,r*1.143,b+.083,.023,gold,c)
    ring('Base fillet',x,y,r+.019,b+.244,.025,bright,c)
    spin('Carved cornice',x,y,[(r*.99,z-.337),(r*1.039,z-.327),(r*1.048,z-.293),(r*1.145,z-.211),(r*1.209,z-.163),(r*1.311,z-.123),(r*1.337,z-.095),(r*1.338,z)],ivory,c)
    ring('Cornice groove',x,y,r*1.08,z-.263,.022,gold,c)
    ring('Cornice drip',x,y,r*1.31,z-.128,.034,ivory,c)
    dentils(c,x,y,r*1.176,z-.184,16 if kind=='crown' else 12)
    ht={'crown':1.457,'mid':1.116,'outer':1.042,'front':1.032}[kind]
    w={'crown':.236,'mid':.179,'outer':.164,'front':.186}[kind]
    winz=z-.584-ht
    windows(c,x,y,r,0,winz,w,ht,5 if kind=='crown' else 4)
    if kind in ('mid','outer'):
        balcony=winz-.16
        spin('Balcony  •  corbel',x,y,[(r*.96,balcony-.351),(r*1.095,balcony-.222),(r*1.216,balcony-.151),(r*1.259,balcony-.098),(r*1.27,balcony),(r,balcony+.031)],ivory,c)
        ring('Balcony  •  ledge',x,y,r*1.27,balcony,.035,gold,c)
        collar('Balcony  •  beads',x,y,r*1.224,balcony-.087,.038,pearl,c)
        dentils(c,x,y,r*1.166,balcony-.171,11)
        if balcony-b>1.89: windows(c,x,y,r,pi/4,b+.445,.135,.915,4)
    return roof(c,x,y,z,r,h,style,kind=='crown')
# Foundation and lapidary detailing
drum('Undercut foot',0,0,.012,.159,4.122,bronze,base,.059,192)
drum('Lower rolled gold bezel',0,0,.105,.124,4.292,gold,base,.046,192)
drum('Aquamarine  •  core',0,0,.191,.476,4.22,aqua,base,.04,192)
def facets():
    vs=[];fs=[];ids=[]
    for i in range(88):
        head=len(vs);a=i*TAU/88
        for v,(z,r,t) in enumerate([(.215,4.25,0),(.27,4.291,.14),(.59,4.291,.14),(.647,4.25,0)]):
            for u in [t,1-t]:
                phi=a+u*TAU/88;vs.append((r*sin(phi),-r*cos(phi),z))
        for f in [(0,1,3,2),(2,3,5,4),(4,5,7,6),(0,2,4,6),(7,5,3,1)]:
            fs.append(tuple(head+l for l in f));ids.append(0 if len(fs)%5==2 else 1)
    mesh('88  •  hand cut aquamarine baguettes',vs,fs,[aqua,water],base,False,ids)
facets()
for z,r in [(.192,.034),(.235,.012),(.64,.017),(.682,.04)]:
    ring('Polished gold  •  plinth',0,0,4.274,z,r,gold,base,216)
drum('Tidal agate cap',0,0,.669,.074,4.277,aqua,base,.029,224)
def surface():
    vs=[];fs=[];K=256
    for k in range(35):
        for j in range(K):
            a=j*TAU/K;r=3.08+k/34*1.176
            delta=(.013*sin(12*r+5*sin(a*4))+.006*sin(21*r+19*a)+.005*cos(26*r+24*a)+.009*sin(13*a+7*r))*sin(pi*k/34)
            vs.append((r*sin(a),-r*cos(a),.755+delta))
            if k:
                v=(k-1)*K+j;u=(k-1)*K+(j+1)%K;fs.append((v,v+K,u+K,u))
    mesh('Tidal pool  •  ripples',vs,fs,water,base)
surface()
island=group('Stair recess',base)
drum('Island  •  purple jade',0,0,.715,.434,3.344,deep,island,.077,160)
ring('Island border',0,0,3.33,.822,.027,gold,island,192)
drum('Island  •  ivory pave',0,0,1.068,.107,3.369,ivory,island,.033,192)
ring('Gilt selvage',0,0,3.352,1.104,.023,bright,island,192)
collar('Seed pearl band',0,0,3.345,.98,.052,pearl,island)
for part in island.objects:
    for vert in part.data.vertices:
        if vert.co.y< -2.548 and abs(vert.co.x)<1.43:
            v=min(1,max(0,(abs(vert.co.x)-.809)/.621))
            vert.co.y=-2.548+(vert.co.y+2.548)*v*v*(3-2*v)
    part.data.update()
# The principal seven spires.
tip=tower('I   ·   紫玉  /  Imperial spire',0,.29,4.719,.652,7.285,1.855,0,'crown')
for letter,side in [('L',-1),('R',1)]:
    tower('II  ·  '+letter+'   /  Lagoon',side*1.501,-.644,1.144,.49,6.02,1.641,1,'mid')
    tower('III ·  '+letter+'   /  Wisteria',side*2.644,-.012,1.14,.468,4.799,1.479,2,'outer')
    tower('IV ·  '+letter+'   /  Tide',side*1.853,-1.937,1.142,.52,3.485,1.442,1,'front')
drum('High sanctuary',0,.245,1.155,3.517,1.354,jade,palace,.048,144)
windows(palace,0,.245,1.354,pi/8,3.56,.195,.718,8)
drum('Central cornice',0,.245,4.576,.207,1.414,ivory,palace,.041,144)
dentils(palace,0,.245,1.376,4.59,24)
ring('Flower gallery gilding',0,.245,1.416,4.656,.032,gold,palace,144)
collar('Gallery pearls',0,.245,1.411,4.736,.038,pearl,palace)
drum('Round gallery',0,.13,1.143,1.706,2.582,jade,palace,.068,172)
windows(palace,0,.13,2.582,pi/12,1.535,.222,.919,12)
for level in [1.317,2.774]:
    ring('Promenade trim',0,.13,2.602,level,.06,ivory,palace,172)
    ring('Promenade gold',0,.13,2.623,level+.043,.029,gold,palace,172)
drum('Gallery terrace',0,.13,2.791,.116,2.665,ivory,palace,.047,172)
collar('Terrace  •  pearls',0,.13,2.648,2.878,.053,pearl,palace)
drum('Choir below spire',0,-.731,2.4,1.731,1.236,jade,palace,.044,128)
dentils(palace,0,-.731,1.242,4.041,24)
collar('Mantle  •  central pearls',0,-.731,1.251,4.052,.046,pearl,palace)
ring('Choir gold',0,-.731,1.227,4.072,.052,gold,palace)
drum('Choir crown',0,-.731,4.091,.137,1.274,ivory,palace)
# Ornate Gothic portal with two-piece wrought door and gemstone.
def entry():
    y=-2.531;z=1.221
    def P(x,u,d):return (x,y-d,z+u)
    def flat(p,d):return [P(x,u,d) for x,u in p]
    def molding(p,d,r,m,n):wire(n,[flat(p,d)],r,m,gate)
    def closed(p,d,r,m,n):wire(n,[flat(p,d)],r,m,gate,True)
    def solid(p,d,back,m,n):
        pts=flat(p,d)+flat(p,back);k=len(p)
        faces=[tuple(range(k-1,-1,-1)),tuple(range(k,k*2))]
        for i in range(k):
            j=(i+1)%k;faces.append((i,j,j+k,i+k))
        obj=mesh(n,pts,faces,m,gate,False)
        mod=obj.modifiers.new('Hand softened edges','BEVEL');mod.width=.016;mod.segments=3
    solid(arch(.929,2.965,.53),.038,-1.117,jade,'Portal  •  gabled vestibule')
    solid(arch(.857,2.795,.56),.065,-.042,deep,'Amethyst tympanum')
    for w,h,d,r,m in [(.927,2.952,.068,.076,ivory),(.829,2.786,.085,.026,gold),(.786,2.701,.106,.034,ivory),(.735,2.259,.138,.069,ivory),(.659,2.144,.146,.028,bright),(.62,2.086,.153,.018,bronze)]:
        molding(arch(w,h,.53 if h>2.4 else .6),d,r,m,'Ribbed archivolt')
    solid(arch(.673,2.131,.609),.13,.069,ink,'Double door  •  shadow reveal')
    solid(arch(.618,2.072,.595),.148,.123,sun,'Amber inlaid glass')
    for sign in [-1,1]:
        def curl(controls,th=.023):
            path=[]
            for seg in controls:
                path+=cubic([(a*sign,b) for a,b in seg],18)[:-1]
            molding(path,.19,th,gold,'Forged gold  •  scroll')
            beads('Scroll terminal',[(P(*path[-1],.19),th*1.69)],bright,gate)
        curl([[(.037,.095),(.036,.614),(.595,.484),(.507,.184)],[(.507,.184),(.439,.034),(.247,.211),(.36,.251)],[(.36,.251),(.404,.272),(.415,.228),(.394,.205)]],.024)
        curl([[(.035,.485),(.673,.724),(.661,1.443),(.342,1.331)],[(.342,1.331),(.139,1.259),(.336,1.018),(.412,1.166)],[(.412,1.166),(.44,1.222),(.382,1.241),(.361,1.21)]],.021)
        curl([[(.103,1.142),(.076,1.756),(.587,1.72),(.498,1.428)],[(.498,1.428),(.435,1.288),(.279,1.445),(.379,1.499)]],.024)
        curl([[(.03,1.862),(.241,2.042),(.35,1.722),(.196,1.725)],[(.196,1.725),(.114,1.731),(.145,1.813),(.205,1.797)]],.018)
        for a in [.207,.391,.558]:
            molding([(sign*a,.079),(sign*a,1.82-.97*(a-.18))],.161,.0095,bronze,'Fluted glass lead')
        for h in [.409,1.069,1.344]:
            beads('Hinges',[(P(.615*sign,h,.196),(.054,.032,.091))],gold,gate)
        x=sign*.925
        drum('Ivory colonette',x,y-.157,z,1.712,.068,ivory,gate,.012,40)
        for v in [.054,.14,1.431,1.592,1.663]:ring('Column cincture',x,y-.157,.085,z+v,.021,gold,gate,40)
        spin('Pinnacle',x,y-.157,[(.116,z+1.614),(.126,z+1.728),(.073,z+1.759),(.039,z+1.979),(.017,z+2.092)],ivory,gate,48)
        beads('Pinnacle  •  pearl',[(P(x,2.053,.157),.054)],pearl,gate)
    molding([(0,.02),(0,1.999)],.179,.027,gold,'Centre stile')
    molding([(-.652,.017),(.652,.017)],.161,.034,gold,'Threshold')
    for cx,cy,rad in [(0,2.427,.183),(-.337,2.171,.112),(.337,2.171,.112),(-.561,1.964,.077),(.561,1.964,.077)]:
        closed(circle(cx,cy,rad*1.045),.144,.021,bright,'Trefoil rim')
        closed([(cx+sin(a)*(rad*(.64+.216*cos(4*a))),cy+cos(a)*(rad*(.64+.216*cos(4*a)))) for a in [k*TAU/56 for k in range(56)]],.152,.022,ivory,'Quatrefoil')
    for r,d,th,m in [(.242,.235,.024,bright),(.212,.266,.019,bronze),(.195,.276,.014,gold)]:closed(circle(0,.94,r,64,1.294),d,th,m,'Gemstone setting')
    beads('Millegrain',[(P(x,v,.267),.015)for x,v in circle(0,.94,.24,44,1.294)],pearl,gate,10,7)
    gem('紫玉  •  heart of the gate',P(0,.94,.285),.189,.12,.249,stone,gate,12)
    for u,r,m in [(2.972,.072,gold),(3.083,.058,pearl),(3.161,.036,gold)]:beads('Crown pearls',[(P(0,u,.075),r)],m,gate)
    # Flaring, curved staircase.
    for i in range(6):
        h=.765+.078*(i+1);r=1.308-.061*i;dep=1.433-.18*i
        vs=[];fs=[]
        for j in range(65):
            a=j/64*pi-pi*.5
            for e,k in [(-.012,.731),(0,h-.022),(-.012,h-.004),(-.029,h)]:
                vs.append(((r+e)*sin(a),-2.49-(dep+e)*cos(a),k))
            if j:
                q=4*j
                for k in range(3):fs.append((q-4+k,q+k,q+k+1,q-3+k))
        fs+=[tuple(range(3,len(vs),4)),tuple(range(len(vs)-4,-1,-4))]
        mesh('Ivory stair %02d'%(i+1),vs,fs,ivory,gate,True)
        wire('Rose gold nosing', [[(r*sin(a),-2.49-dep*cos(a),h-.027) for a in [pi*(j/64-.5) for j in range(65)]]],.0105,gold,gate)
entry()
exec(compile(open(os.path.join(ROOT,'flowers_layout.py'),encoding='utf8').read(),'flowers_layout.py','exec'))
waves.waves(surf)
butterfly.butterfly('紫玉  •  Empress',(0,.217,tip+.327),2.137,(.069,-.207,.157),wings,0)
butterfly.butterfly('海澜  •  Zephyr',(-3.173,-.721,3.458),1.052,(.171,.42,.41),wings,1)
# A small gold plume echoed by the front jewel.
def motif():
    lines=[]
    for s in [-1,1]:
        for j in range(3):
            a=.106+j*.103;b=.251-j*.047
            pts=cubic([(0,-.115),(.012,-.019),(a*.413,b),(a,b*.57)])
            pts+=cubic([(a,b*.57),(a+.071,b*.169),(a-.083,-.005),(a-.042,b*.361)])[1:]
            lines.append([(s*u,-sqrt(4.307**2-u*u),.421+z)for u,z in pts])
    wire('Front emblem  •  tide & iris',lines,.014,bright,base)
    for z,t in [(.158,.026),(.221,.053),(.305,.021),(.584,.035),(.661,.042)]:
        beads('Cartouche  •  bead',[((0,-4.311,z),t)],gold,base)
    gem('Cartouche  •  amethyst',(0,-4.344,.449),.056,.051,.084,stone,base)
motif()
# Render studio
floor=texture(mat('Midnight lacquer',(.026,.026,.059),.278,.45,.15),[(.244,(.008,.013,.023)),(.573,(.038,.05,.086)),(.77,(.069,.078,.118))],1.3,.94,4,.00234)
mesh('Atelier  •  polished slate',[(-160,-120,-.002),(160,-120,-.002),(160,14,-.002),(-160,14,-.002)],[(0,1,2,3)],floor,studio,False)
def backdrop():
    m=bpy.data.materials.new('Velvet  •  northern dusk');m.use_nodes=True
    nt=m.node_tree;nt.nodes.clear()
    def add(n,x,y):
        a=nt.nodes.new('ShaderNode'+n);a.location=(x,y);return a
    def L(a,b):nt.links.new(a,b)
    tex=add('TexCoord',-890,0);no=add('TexNoise',-660,-90)
    no.inputs['Scale'].default_value=.201;no.inputs['Detail'].default_value=2.168;no.inputs['Roughness'].default_value=.44
    L(tex.outputs['Object'],no.inputs['Vector'])
    sep=add('SeparateXYZ',-665,181);L(tex.outputs['Object'],sep.inputs[0])
    multiply=add('Math',-442,231);multiply.operation='MULTIPLY_ADD';multiply.inputs[1].default_value=.041;multiply.inputs[2].default_value=.294;L(sep.outputs[0],multiply.inputs[0])
    fres=add('Math',-272,68);fres.operation='MULTIPLY_ADD';fres.inputs[1].default_value=.374;L(no.outputs['Fac'],fres.inputs[0]);L(multiply.outputs[0],fres.inputs[2])
    ramp=add('ValToRGB',-50,151);cr=ramp.color_ramp;cr.interpolation='B_SPLINE'
    for i,(f,k) in enumerate([(0,(.334,.207,.286)),(.255,(.089,.068,.134)),(.5,(.021,.038,.082)),(.728,(.042,.115,.181)),(1,(.109,.274,.372))]):
        e=cr.elements[i] if i<2 else cr.elements.new(f);e.position=f;e.color=(*k,1)
    L(fres.outputs[0],ramp.inputs[0])
    emit=add('Emission',286,120);emit.inputs[1].default_value=1.065
    dist=add('VectorMath',-625,-425);dist.operation='DISTANCE'
    L(tex.outputs['Object'],dist.inputs[0]);dist.inputs[1].default_value=(-6.587,10,11.786)
    ramp2=add('ValToRGB',-365,-267);cr=ramp2.color_ramp;cr.interpolation='B_SPLINE'
    for i,(f,col) in enumerate([(0,(2.56,1.63,1.03)),(.29,(.513,.246,.131)),(.638,(.087,.025,.019)),(1,(0,0,0))]):
        e=cr.elements[i] if i<2 else cr.elements.new(f);e.position=f;e.color=(*col,1)
    div=add('Math',-582,-255);div.operation='DIVIDE';div.inputs[1].default_value=8.19
    L(dist.outputs['Value'],div.inputs[0]);L(div.outputs[0],ramp2.inputs[0])
    mix=add('MixRGB',46,-180);mix.blend_type='ADD';mix.inputs[0].default_value=1
    L(ramp.outputs[0],mix.inputs[1]);L(ramp2.outputs[0],mix.inputs[2]);L(mix.outputs[0],emit.inputs[0])
    out=add('OutputMaterial',513,126);L(emit.outputs[0],out.inputs['Surface'])
    obj=mesh('Velvet sweep',[(-55,10,-1),(55,10,-1),(55,10,65),(-55,10,65)],[(0,1,2,3)],m,studio,False);obj.visible_shadow=False
backdrop()
world=bpy.data.worlds.new('Atelier  •  soft ambient');world.use_nodes=True;sc.world=world
bg=world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.21,.272,.41,1);bg.inputs[1].default_value=.378
def point(ob,loc,target):
    ob.location=loc;ob.rotation_euler=(V(target)-V(loc)).to_track_quat('-Z','Y').to_euler()
def pane(name,loc,tgt,width,height,energy,color):
    dat=bpy.data.lights.new(name,'AREA');dat.energy=energy;dat.color=color;dat.shape='RECTANGLE'
    dat.size=width;dat.size_y=height
    ob=bpy.data.objects.new(name,dat);studio.objects.link(ob);point(ob,loc,tgt);return ob
pane('01  •  silk key',(-5.3,-6.69,10.9),(0,0,4.74),3.94,5.72,1185,(1,.805,.755))
pane('02  •  lagoon fill',(6.3,-3.8,6.1),(0,0,4.1),1.976,5.5,537,(.618,.803,1))
pane('03  •  sunset rim',(-5.7,2.6,8.5),(0,0,4),1.85,5.63,1542,(1,.542,.289))
pane('04  •  silver rim',(4.11,3.64,10.3),(0,0,5.9),2.29,4.98,1660,(.588,.777,1))
pane('05  •  ribbon',(-.71,-3.35,13.32),(0,0,4.36),6.38,1.24,749,(1,.847,.86))
pane('06  •  white card',(-.386,-8.45,3.06),(0,0,3.61),.651,5.683,192,(1,.89,.774))
def camera(name,loc,tgt,width,fstop):
    cam=bpy.data.cameras.new(name);obj=bpy.data.objects.new(name,cam);rig.objects.link(obj)
    point(obj,loc,tgt);cam.sensor_fit='HORIZONTAL';cam.sensor_width=36;cam.lens=36*(V(tgt)-V(loc)).length/width
    cam.clip_start=.044;cam.clip_end=400
    cam.dof.use_dof=True;cam.dof.focus_distance=(V(tgt)-V(loc)).length-.24
    cam.dof.aperture_fstop=fstop;cam.dof.aperture_blades=9
    cam.passepartout_alpha=1
    return obj
sc.camera=camera('01  •  Portrait',(.619,-32.113,8.756),(0,0,4.733),10.211,1.38)
camera('02  •  Three-quarter',(16.63,-24.867,11.893),(0,0,4.598),10.62,1.49)
camera('03  •  Amethyst gate',(-1.776,-13.777,4.519),(0,-2.153,2.703),5.828,.779)
camera('04  •  Crown',(3.15,-12.5,9.466),(0,.146,8.587),3.788,1.18)
camera('05  •  Rose garden',(-7,-12.53,5.31),(-2.036,-1.92,1.978),4.374,.876)
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=96
sc.cycles.use_denoising=True;sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.022
sc.cycles.max_bounces=7;sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=4;sc.cycles.transmission_bounces=6
sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False;sc.cycles.sample_clamp_indirect=4
sc.render.resolution_x=1920;sc.render.resolution_y=2400;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGB';sc.render.filepath='//OceanAria.png'
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=-.728
sc.render.film_transparent=False
sc.render.use_persistent_data=False
bpy.context.view_layer.update()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.overlay.show_overlays=False;sp.clip_start=.01;sp.clip_end=600
            sp.region_3d.view_distance=15;sp.region_3d.view_location=(0,0,4.75)
            sp.region_3d.view_rotation=sc.camera.rotation_euler.to_quaternion()
            sp.region_3d.view_perspective='CAMERA'
            sp.region_3d.view_camera_zoom=5
            sp.shading.type='SOLID';sp.shading.color_type='MATERIAL'
            sp.shading.show_cavity=True;sp.shading.cavity_type='WORLD';sp.shading.light='STUDIO'
bpy.context.preferences.filepaths.save_version=0
print('Base mesh polygons',sum(len(ob.data.polygons) for ob in sc.objects if ob.type=='MESH'))
dst=os.path.join(ROOT,'out');os.makedirs(dst,exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(dst,'Violet_Jade_Ocean_Aria.blend'),compress=True)
