"""Sculptural pâte-de-verre and cloisonné surf for the castle. Front is -Y."""
import bpy
from math import pi, sin, cos
from mathutils import Vector
import random


def waves(collection):
    rng = random.Random(907)
    tau=pi*2
    def make_material(label,color,roughness,metal=0.0,transmit=0.,coat=.38):
        m=bpy.data.materials.new('Hailan · '+label)
        m.diffuse_color=(*color,1.)
        m.use_nodes=True
        p=m.node_tree.nodes.get('Principled BSDF')
        p.inputs['Base Color'].default_value=(*color,1)
        p.inputs['Roughness'].default_value=roughness
        p.inputs['Metallic'].default_value=metal
        p.inputs['IOR'].default_value=1.485
        p.inputs['Transmission Weight'].default_value=transmit
        p.inputs['Coat Weight'].default_value=coat
        p.inputs['Coat Roughness'].default_value=.088
        return m
    def glass(label,swatches,tr):
        m=make_material(label,swatches[2][1],.152,.087,tr,.47)
        tree=m.node_tree
        attr=tree.nodes.new('ShaderNodeAttribute')
        attr.attribute_name='Sea silk'
        attr.location=(-930,365)
        ramp=tree.nodes.new('ShaderNodeValToRGB')
        ramp.location=(-620,350)
        r=ramp.color_ramp
        r.interpolation='EASE'
        r.elements.remove(r.elements[1])
        for i,(t,rgb) in enumerate(swatches):
            s=r.elements.new(t) if i else r.elements[0]
            s.position=t
            s.color=(*rgb,1.)
        p=tree.nodes.get('Principled BSDF')
        tree.links.new(attr.outputs['Fac'],ramp.inputs[0])
        tree.links.new(ramp.outputs['Color'],p.inputs['Base Color'])
        trans=tree.nodes.new('ShaderNodeMapRange')
        trans.location=(-600,-80)
        trans.inputs['To Min'].default_value=tr
        trans.inputs['To Max'].default_value=.83
        tree.links.new(attr.outputs['Fac'],trans.inputs[0])
        tree.links.new(trans.outputs[0],p.inputs['Transmission Weight'])
        p.inputs['Emission Strength'].default_value=.038
        tree.links.new(ramp.outputs['Color'],p.inputs['Emission Color'])
        return m
    lagoon=glass('Lagoon opal',[(0,(.008,.095,.235)),(.3,(.006,.27,.52)),(.65,(.028,.565,.746)),(.82,(.19,.847,.87)),(.96,(.78,1,1))],.38)
    spray=glass('Celadon spray',[(0,(.008,.23,.36)),(.28,(.018,.43,.66)),(.62,(.11,.75,.86)),(.86,(.44,.945,.98)),(.98,(.94,1,1))],.32)
    blue=glass('Deepwater',[(0,(.008,.067,.225)),(.27,(.016,.17,.373)),(.55,(.02,.324,.60)),(.80,(.075,.673,.812)),(.94,(.53,.9,1))],.44)
    gold=make_material('Fine gold',(.93,.586,.245),.18,.87)
    ice=make_material('Frosted crystal',(.62,.945,1),.165,.18,.28)
    mist=make_material('Moonmilk',(.91,.981,1.),.20,.13,.055)
    bubble=make_material('Sea diamond',(.38,.87,.99),.105,.10,.65)
    cyan=make_material('Blue ribbon',(.064,.592,.73),.14,.24,.4)
    def solid(name,v,f,mat,attr=None,rev=False):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(v,[],[q[::-1] for q in f] if rev else f)
        mesh.materials.append(mat)
        if attr is not None:
            field=mesh.attributes.new('Sea silk','FLOAT','POINT')
            field.data.foreach_set('value',attr)
        mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
        mesh.update()
        ob=bpy.data.objects.new(name,mesh)
        collection.objects.link(ob)
        return ob
    def strip(n,m):
        return [(i*m+j,i*m+j+m,i*m+(j+1)%m+m,i*m+(j+1)%m) for i in range(n) for j in range(m)]
    def sleeve(name,points,radii,mat,m=7):
        vs=[]
        n=len(points)-1
        p=Vector((.04,-1,0))
        for i,(c,r) in enumerate(zip(points,radii)):
            direction=(points[min(n,i+1)]-points[max(0,i-1)]).normalized()
            b=direction.cross(p).normalized()
            p=b.cross(direction).normalized()
            for j in range(m):
                a=tau*j/m
                vs.append(c+r*(cos(a)*b+sin(a)*p))
        fs=strip(n,m)
        fs.append(tuple(range(m)))
        fs.append(tuple(range((n+1)*m-1,n*m-1,-1)))
        solid(name,vs,fs,mat)
    droplets={}
    def drop(c,r,mat,direction=None,stretch=0.,detail=0):
        v,f=droplets.setdefault(mat,([],[]))
        st=len(v)
        m=8+detail*4
        n=5+detail*4
        u=Vector((0,0,1)) if direction is None else Vector(direction).normalized()
        p=u.orthogonal().normalized()
        q=u.cross(p)
        c=Vector(c)
        for i in range(n+1):
            a=-pi*.5+pi*i/n
            z=sin(a)
            for j in range(m):
                t=tau*j/m
                v.append(c+r*((p*cos(t)-q*sin(t))*max(cos(a),.002)*(1-.27*stretch*z)+u*(1+stretch)*z))
        f.extend(tuple(j+st for j in face) for face in strip(n,m))
        f.extend([tuple(range(st,st+m)),tuple(range(st+(n+1)*m-1,st+n*m-1,-1))])
    def interp(seq,t):
        d=len(seq)-1
        s=max(0.,min(t,1.))*d
        i=min(d-1,int(s))
        u=s-i
        return tuple(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-e)*u*u+(3*b-3*c-a+e)*u*u*u)
            for a,b,c,e in zip(seq[max(0,i-1)],seq[i],seq[i+1],seq[min(i+2,d)]))
    def breaker(name,anchors,side,sign,mat,feature=1,scale=1,phase=.0):
        # Each station is x,y,height,half depth in the bending plane,span.
        # A flattened, fluted cross-section follows a curved crest.
        n=94 if feature==2 else 65
        m=48 if feature==2 else 32
        def at(t):
            return Vector(interp(anchors,t)[:3])
        def transform(p):
            return Vector((p.x*side,p.y*sign,.7+(p.z-.7)*scale))
        def pt(t,a,xtra=0.):
            vals=interp(anchors,t)
            c=Vector(vals[:3])
            norm=Vector((0,-1,0))
            d=(at(t+.0001)-at(t-.0001)).normalized()
            b=d.cross(norm).normalized()
            norm=b.cross(d).normalized()
            ang=a+.195*sin(5*t+phase)+.13*t
            amp=.045*sin(8*a+phase+2*t)+.028*sin(15*a+2.8*t+phase)+.022*sin(4*a-t)
            ripple=.028*sin(24*t+3*a+phase)*t**1.25+.018*sin(37*t+4*a+phase)*t
            off=cos(ang)*(vals[3]*(1+amp+ripple)+xtra)*b + sin(ang)*(vals[4]*(1+amp+ripple)+xtra)*norm
            return transform(c+off)
        vs=[]; attrs=[]
        for i in range(n+1):
            t=i/n
            for j in range(m):
                a=tau*j/m
                vs.append(pt(t,a))
                attrs.append(max(0.,min(1., t*.90+.04-.10*cos(a+.15)+.056*sin(8*a+phase+2*t)+.032*sin(15*a+2.8*t+phase))))
        fs=strip(n,m)
        fs.extend([tuple(range(m)),tuple(range((n+1)*m-1,n*m-1,-1))])
        solid(name,vs,fs,mat,attrs,side*sign<0)
        lines=[
          (.02,.865,.0075,gold,.015,.95),(.02,.96,2.40,ice,.026,.58),
          (.18,.99,1.40,mist,.013,.61),(.16,.91,3.02,gold,.009,.38),
          (.25,.81,.90,cyan,.017,-.58),(.06,.78,1.86,gold,.007,.56),
          (.1,.96,4.16,ice,.012,-.28),(.12,.90,5.32,gold,.011,-.38)]
        count=(3,5,8)[feature]
        for k,(a,b,th,mt,r,c) in enumerate(lines[:count]):
            pts=[];rads=[]
            for i in range(n+1):
                u=i/n
                t=a+(b-a)*u
                rad=(r*(1 if feature==2 else .73))*(.012+.988*sin(pi*u)**.45)
                pts.append(pt(t,th+c*(u-.45)+.106*sin(t*6+k),rad*.28))
                rads.append(rad)
            sleeve(name+' · gilt thread' if mt==gold else name+' · milkglass thread',pts,rads,mt)
        for k in range((5,12,25)[feature]):
            t=rng.uniform(.48,.997)
            a=rng.uniform(.65,3.2)
            size=rng.uniform(.012,.045)*(1 if feature==2 else .76)
            drop(pt(t,a,size*.56),size, rng.choice([mist,ice,bubble]),detail=int(size>.028))
        drop(transform(at(1)),(.065 if feature==2 else .041),mist,detail=1)
        if feature>0:
            # Spindrift sprays in the direction of the curling tip.
            for k in range((0,8,18)[feature]):
                t=rng.uniform(.49,.82)
                a=rng.uniform(-1.1,1.9)
                size=rng.uniform(.015,.057)*(1 if feature==2 else .69)
                c=pt(t,a,rng.uniform(.035,.21 if feature==2 else .135))
                c.z+=rng.uniform(.04,.26 if feature==2 else .14)
                tangent=transform(at(t+.01))-transform(at(t-.01))
                drop(c,size,rng.choice([mist,ice,bubble]),tangent,rng.uniform(.0,.5),int(size>.032))
    large=[
        (1.50,-3.66,.68,.018,.103),
        (2.35,-3.15,.78,.17,.278),
        (3.02,-2.44,.91,.305,.412),
        (3.56,-1.69,1.10,.418,.497),
        (3.9,-1.018,1.48,.336,.442),
        (3.974,-.805,1.885,.257,.383),
        (3.827,-.82,2.173,.189,.308),
        (3.456,-1.005,2.28,.133,.218),
        (3.226,-1.10,2.142,.107,.144),
        (3.254,-1.174,1.966,.073,.092),
        (3.390,-1.226,1.97,.016,.022)]
    small=[
        (1.045,-3.928,.67,.018,.063),
        (1.47,-3.8,.765,.094,.148),
        (1.97,-3.575,.837,.151,.207),
        (2.492,-3.18,.948,.238,.243),
        (2.805,-2.93,1.161,.19,.208),
        (2.87,-2.89,1.401,.133,.185),
        (2.753,-2.997,1.574,.107,.129),
        (2.492,-3.09,1.604,.081,.125),
        (2.317,-3.14,1.471,.063,.073),
        (2.405,-3.15,1.393,.012,.015)]
    trail=[
        (2.59,-3.22,.67,.008,.056),
        (3.228,-2.512,.824,.127,.187),
        (3.741,-1.772,1.035,.195,.268),
        (4.005,-1.138,1.35,.167,.237),
        (4.128,-.642,1.812,.128,.214),
        (4.176,-.437,2.093,.079,.111),
        (4.105,-.347,2.327,.05,.09),
        (3.977,-.361,2.448,.009,.011)]
    heart=[
        (2.00,-3.324,.699,.028,.080),
        (2.65,-2.66,.91,.206,.251),
        (3.08,-2.211,1.17,.222,.260),
        (3.223,-2.032,1.43,.139,.193),
        (3.217,-2.04,1.619,.074,.093),
        (3.117,-2.11,1.753,.011,.018)]
    for side,word in [(1,'East'),(-1,'West')]:
        phase=2.6 if side==1 else .32
        height=.966 if side==1 else 1.04
        breaker(word+' · Tide jewel',large,side,1,lagoon,2,height,phase)
        breaker(word+' · Leading breaker',small,side,1,spray,1,1.98-height,phase+2.)
        breaker(word+' · Backsplash',trail,side,1,blue,1,height*.973,phase+1.)
        breaker(word+' · Open plume',heart,side,1,spray,0,height,phase)
        breaker(word+' · Aft swell',large,side,-1,blue,1,.635,phase+1.)
        breaker(word+' · Aft whorl',small,side,-1,lagoon,0,.73,phase+1.)
        for k in range(4):
            # Wispy, asymmetrical foam at the feet of the main wave.
            start=.245+.093*k
            end=1.73+.17*k
            path=[];r=[]
            for i in range(85):
                t=i/84
                a=start+(end-start)*t
                radius=4.148-.093*k+.06*sin(t*6+phase)+.078*sin(t*11+k)
                h=.708+(.165+.055*k+.085*sin(t*13+k+phase))*sin(pi*t)**.7
                path.append(Vector((side*radius*sin(a),-radius*cos(a),h)))
                r.append((.072+.019*cos(15*t+phase+k))*sin(pi*t)**.55+.0002)
            sleeve(word+' · Surging tide',path,r,[ice,cyan,ice,cyan][k],10)
            if k%2==0:
                sleeve(word+' · Foam gilt',[p+Vector((0,0,r0*.97)) for p,r0 in zip(path,r)],[.12*r0 for r0 in r],gold,6)
        for k in range(50):
            a=rng.uniform(.253,pi-.07)
            r=rng.uniform(3.88,4.20)
            size=rng.uniform(.013,.058)
            drop((r*sin(a)*side,-r*cos(a),.754+size*.65+rng.uniform(0,.133)),size,rng.choice([mist,bubble,ice]),detail=int(size>.035))
    for m,(v,f) in droplets.items():
        solid('Ocean spray · '+m.name,v,f,m)
