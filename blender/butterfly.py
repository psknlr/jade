"""A dimensional gold cloisonné butterfly, sculpted around two sets of glass wings."""
from math import cos, sin, pi, sqrt
import bpy
from mathutils import Vector, Euler

def _jewel(name,color,metal=0.,rough=.24,trans=0.,coat=.4,film=0):
    key="Papillon · "+name
    old=bpy.data.materials.get(key)
    if old: return old
    m=bpy.data.materials.new(key)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    for k,v in (('Base Color',(*color,1)),('Metallic',metal),('Roughness',rough),
                ('Transmission Weight',trans),('Coat Weight',coat),('Coat Roughness',.115),
                ('Thin Film Thickness',film),('IOR',1.54)):
        if k in p.inputs: p.inputs[k].default_value=v
    m.diffuse_color=(*color,1)
    if name=='Plique-à-jour':
        attr=m.node_tree.nodes.new('ShaderNodeVertexColor')
        attr.layer_name="Aurora"
        attr.location=(-420,400)
        m.node_tree.links.new(attr.outputs[0],p.inputs['Base Color'])
        m.node_tree.links.new(attr.outputs[0],p.inputs['Emission Color'])
        p.inputs['Emission Strength'].default_value=.115
    return m

def _curve(A,B,C,D,n=12):
    return [tuple((1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d
                  for a,b,c,d in zip(A,B,C,D)) for t in (j/n for j in range(n+1))]

def _mix(a,b,k):
    return tuple(u*(1-k)+v*k for u,v in zip(a,b))

class _Goldsmith:
    def __init__(self,materials):
        self.v=[];self.f=[];self.mat=[];self.c=[];self.s=[]
        self.materials=materials
    def vertex(self,pt,col=(1.,1.,1.)):
        self.v.append(tuple(pt));self.c.append((*col,1.))
        return len(self.v)-1
    def face(self,f,m,s=True):
        self.f.append(f);self.mat.append(m);self.s.append(s)
    def strip(self,A,B,m,s=True):
        for j in range(len(A)): self.face((A[j-1],A[j],B[j],B[j-1]),m,s)
    def wire(self,curve,r,mat=0,n=7,closed=False):
        pts=[Vector(p) for p in curve]
        old=None
        for i,p in enumerate(pts):
            a=pts[i-1] if i or closed else p
            b=pts[(i+1)%len(pts)] if i+1<len(pts) or closed else p
            tangent=(b-a).normalized()
            axis=tangent.cross(Vector((0.,1.,0.))).normalized()
            spin=tangent.cross(axis)
            radius=r if not callable(r) else r(i/(len(pts)-1))
            new=[self.vertex(p+radius*(axis*cos(2*pi*j/n)+spin*sin(2*pi*j/n))) for j in range(n)]
            if old is None: initial=new
            else: self.strip(old,new,mat)
            old=new
        if closed: self.strip(new,initial,mat)
        else:
            self.face(initial[::-1],mat,False);self.face(new,mat,False)
    def bead(self,center,r,mat,angle=0.,n=11,h=7,facet=False):
        if type(r) in (float,int): r=(r,r,r)
        def point(x,y,z):
            u=x*r[0];w=z*r[2]
            return self.vertex((center[0]+u*cos(angle)+w*sin(angle),center[1]+y*r[1],
                                center[2]+w*cos(angle)-u*sin(angle)))
        first=point(0,0,-1)
        last=point(0,0,1)
        for i in range(1,h):
            t=pi*i/h
            new=[point(sin(t)*cos(a),sin(t)*sin(a),-cos(t))
                 for a in (2*pi*(j+(.5*(i%2) if facet else 0))/n for j in range(n))]
            if i==1:
                for j in range(n): self.face((new[j],new[j-1],first),mat,not facet)
            else: self.strip(old,new,mat,not facet)
            old=new
        for j in range(n): self.face((new[j-1],new[j],last),mat,not facet)
    def object(self,name,parent,collection):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(self.v,[],self.f)
        for m in self.materials: mesh.materials.append(m)
        mesh.polygons.foreach_set('material_index',self.mat)
        mesh.polygons.foreach_set('use_smooth',self.s)
        if 1 in self.mat:
            cols=mesh.color_attributes.new(name="Aurora",type='FLOAT_COLOR',domain='POINT')
            cols.data.foreach_set('color',[v for c in self.c for v in c])
        mesh.update()
        ob=bpy.data.objects.new(name,mesh)
        collection.objects.link(ob)
        ob.parent=parent
        return ob

def butterfly(name,center,span,rotation,collection,variant=0):
    """Create a jeweled butterfly. The neutral pose faces -Y with head up."""
    root=bpy.data.objects.new(name,None)
    root.empty_display_type='PLAIN_AXES'
    root.empty_display_size=.08
    collection.objects.link(root)
    root.location=center; root.rotation_euler=Euler(tuple(rotation),'XYZ')
    root.scale=(span,span,span)
    palette=[_jewel("Champagne",(1.,.57,.205),.93,.20,0.,.19),
             _jewel("Plique-à-jour",(.32,.54,.82),.075,.195,.31,.58,330.),
             _jewel("Seed pearl",(.96,.898,.86),.14,.20,.08,.62,410.),
             _jewel("Amethyst",(.29,.041,.53),.18,.12,.46,.68),
             _jewel("Paraíba",(.007,.41,.465),.15,.15,.36,.67),
             _jewel("Lilac sapphire",(.635,.386,.99),.08,.14,.33,.65),
             _jewel("Patina",(.044,.013,.052),.7,.23,0.,.3)]
    # The leading and trailing edges have different sweeps. Each rounded scallop
    # terminates at a vein, keeping the metal partitions registered to the enamel.
    upper=[(.015,.051),
           ((.077,.215),(.239,.348),(.434,.404),22),
           ((.483,.419),(.488,.382),(.474,.317),9),
           ((.506,.285),(.505,.222),(.467,.191),8),
           ((.480,.160),(.450,.109),(.416,.105),7),
           ((.419,.076),(.383,.037),(.343,.047),7),
           ((.338,.019),(.292,.009),(.263,.016),6),
           ((.230,-.010),(.127,-.035),(.019,-.012),11)]
    lower=[(.015,-.012),
           ((.159,-.014),(.275,.051),(.371,-.022),14),
           ((.420,-.059),(.409,-.115),(.367,-.128),8),
           ((.388,-.172),(.352,-.211),(.314,-.213),8),
           ((.293,-.262),(.308,-.294),(.321,-.332),7),
           ((.286,-.334),(.261,-.273),(.212,-.272),8),
           ((.201,-.295),(.139,-.288),(.127,-.253),7),
           ((.083,-.267),(.058,-.219),(.064,-.196),7),
           ((.024,-.180),(.028,-.099),(.016,-.050),10)]
    for side in (1,-1):
        for is_top,plan in ((True,upper),(False,lower)):
            g=_Goldsmith(palette)
            origin=(.014,.016) if is_top else (.014,-.027)
            begin=plan[0]; border=[begin]; idx=[0]
            for b,c,end,n in plan[1:]:
                border.extend(_curve(begin,b,c,end,n)[1:]);idx.append(len(border)-1)
                begin=end
            def locus(t,j):
                u=j%1
                a=border[int(j)]
                b=border[min(len(border)-1,int(j)+1)]
                x,z=_mix(origin,_mix(a,b,u),t)
                # Veins bend into the faster flow near the costal edge.
                return x,z+(.049 if is_top else -.043)*sin(pi*t)*((x-.014)/max(.01,t))
            def surface(x,z,yoff=0.):
                y=-.254*x-.13*z-.041*sin(pi*x/.51)*sin(pi*(z+.12)/.51)
                if not is_top: y+=.064*x+.016
                return (side*x,y+yoff,z)
            def here(t,j,d=0.):
                return surface(*locus(t,j),d)
            def colour(t,j):
                if is_top != bool(variant%2):
                    tones=[(.084,.022,.235),(.438,.121,.825),(.596,.390,.989),(.119,.66,.94),(.027,.63,.63),(.006,.139,.248)]
                else:
                    tones=[(.094,.014,.24),(.126,.106,.61),(.081,.55,.919),(.314,.968,.893),(.454,.276,.928),(.164,.026,.36)]
                t0=min(4.999,max(0,4.999*t+.24*sin(j*.109)))
                i=int(t0)
                k0=.86+.13*cos(j*.81+4*t)+.064*sin(1.1*j-7*t)
                return tuple(k0*c for c in _mix(tones[i],tones[i+1],t0%1))
            # Double-sided fired enamel with a real edge and convex micro-flutes.
            K=13
            section=[]
            for polarity in (-1,1):
                reverse=(side*polarity)<0
                hub=g.vertex(here(0,0,.0035*polarity),colour(0,0))
                rings=[]
                for k in range(1,K+1):
                    t=k/K
                    row=[]
                    for j in range(len(border)):
                        d=.0035+.0032*(.57+.43*cos(j*.81+4*t))*sin(pi*t)
                        row.append(g.vertex(here(t,j,polarity*d),colour(t,j)))
                        if j==0: continue
                        f=(hub,row[j-1],row[j]) if k==1 else (rings[-1][j-1],row[j-1],row[j],rings[-1][j])
                        g.face(f[::-1] if reverse else f,1)
                    rings.append(row)
                section.append([hub]+[r[0] for r in rings[:-1]]+rings[-1]+[r[-1] for r in rings[-2::-1]])
            g.strip(*section[::side],1,False)
            g.wire([here(1,j) for j in range(len(border))],.0072,0,10)
            def seam(t,j,d=-.005): return here(t,j,d)
            def track(anchors,size,metal=0,steps=15):
                g.wire([seam(*uv) for uv in _curve(*anchors,steps)],size,metal,7)
            if is_top:
                track([(.12,8),(.45,5),(.76,5),(1,21)],.0047)
                track([(.1,26),(.64,22),(.72,25),(1,idx[2])],.0044)
                track([(.15,31),(.46,29),(.73,33),(1,idx[3])],.0050)
                track([(.48,32),(.71,35),(.86,40),(1,idx[4])],.0040)
                track([(.1,48),(.40,44),(.71,47),(1,idx[5])],.0043)
                track([(.35,44),(.60,54),(.89,50),(1,idx[6])],.0037)
                track([(.53,6),(.64,18),(.67,21),(.55,30)],.0036)
                track([(.56,30),(.63,37),(.60,43),(.53,46)],.0034)
                track([(.53,46),(.68,53),(.76,61),(.60,66)],.0032)
                track([(.90,10),(.92,18),(.95,23),(.87,idx[2])],.0030)
                for i in (2,3,4,5):
                    track([(.87,idx[i]),(.97,idx[i]+2),(.97,idx[i+1]-2),(.87,idx[i+1])],.0033,steps=9)
                pearls=[(.93,23,.016),(.970,35,.012),(.97,42,.010),(.97,49,.008),(.97,56,.0065)]
                eyes=[(.786,19,.023,.044,.91,4),(.776,33,.017,.034,1.2,3)]
            else:
                for i in range(1,8):
                    r0=.06 if i in (1,3,6) else .10
                    ang=idx[i]
                    track([(r0,ang+(2 if i in (2,4) else -3)),(.60,ang-3),(.74,ang+1),(1,ang)],.0040)
                for i in (1,2,4,5,6):
                    track([(.78,idx[i]),(.90,idx[i]+2),(.95,idx[i+1]-2),(.78,idx[i+1])],.0031,steps=9)
                pearls=[(.94,18,.013),(.94,26,.012),(.92,41,.010),(.94,49,.011),(.91,56,.009)]
                eyes=[(.61,29,.039,.060,-.99,3),(.66,46,.018,.028,-.54,4)]
            for t,j,r in pearls:
                g.bead(here(t,j,-.007),(1.22*r,.72*r,1.22*r),0,n=11,h=6)
                g.bead(here(t,j,-.012),r,2,n=11,h=7)
            for t,j,w,h,ang,m in eyes:
                pt=locus(t,j)
                a=side*ang
                g.bead(surface(*pt,-.010),(w,.014,h),0,a,20,8)
                g.bead(surface(*pt,-.016),(w*.81,.018,h*.85),m,a,14,8,True)
                g.bead(surface(*pt,-.032),w*.29,2,0,10,6)
            for j in range(8,21,3) if is_top else range(19,29,3):
                g.bead(here(.96 if is_top else .75,j,-.009),.006,2,n=9,h=5)
            # Border recesses and spring veins on the back remain readable in silhouette.
            for j in idx[2:-1:2]: g.wire([here(i/10,j,.005) for i in range(1,11)],.0037,0,6)
            g.object(name+(" · forewing" if is_top else " · hindwing")+(" R" if side==1 else " L"),root,collection)
    g=_Goldsmith(palette)
    g.bead((0,-.018,-.031),(.029,.033,.129),0,n=20,h=16)
    g.bead((0,-.023,.071),(.035,.037,.040),0,n=20,h=13)
    g.bead((0,-.041,.009),(.039,.029,.058),0,n=22,h=16)
    g.bead((0,-.052,.070),(.027,.029,.029),2,n=18,h=12)
    g.bead((0,-.058,.010),(.031,.027,.050),3 if not variant%2 else 4,n=16,h=12,facet=True)
    for i in range(5):
        r=.020-.0025*i
        g.bead((0,-.046+.004*i,-.047-.022*i),(r,r*.88,.018),2 if i%2==0 else 5,n=13,h=7)
    for s in (-1,1):
        arc=_curve((.011*s,-.024,.092),(.018*s,-.030,.153),(.069*s,-.078,.221),(.109*s,-.095,.225),24)
        g.wire(arc,lambda t:.0053-.002*t,0,8)
        g.bead(arc[-1],.013,0,n=12,h=7)
        g.bead((s*.11,-.101,.227),.0115,2,n=13,h=8)
        for i in range(6):
            a=i*pi/5
            g.bead((s*.035*sin(a),-.069,.013+.049*cos(a)),.0065,2,n=9,h=5)
    g.object(name+" · thorax & antennae",root,collection)
    return root
