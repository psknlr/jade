"""Parametric old garden roses for the miniature castle. +Z in local space faces the viewer."""
import math,random
import bpy
from mathutils import Vector
from math import pi,cos,sin,sqrt,exp

# Throat, shaded crease, broad blade and the silken rim in linear RGB
_PALETTE = {
    'blush': ((.49,.081,.082),(.93,.27,.28),(.99,.55,.53),(1.,.79,.725)),
    'ivory': ((.71,.35,.107),(.96,.705,.40),(1.,.9,.79),(1.,.995,.946)),
    'lilac': ((.252,.051,.244),(.554,.196,.518),(.803,.492,.778),(.98,.826,.951)),
    'pink': ((.32,.015,.054),(.731,.067,.174),(.928,.261,.422),(1.,.585,.702))
}
def _lerp(a,b,f):
    f=min(1.,max(0.,f))
    return tuple(x+(y-x)*f for x,y in zip(a,b))

def _material(label,rgb,leaf=False):
    mat=bpy.data.materials.get(label)
    if mat and mat.use_nodes: return mat
    mat=bpy.data.materials.new(label)
    mat.diffuse_color=(*rgb,1)
    mat.use_nodes=True
    nt=mat.node_tree
    p=nt.nodes.get("Principled BSDF")
    p.inputs["Roughness"].default_value=.315 if leaf else .458
    p.inputs["Base Color"].default_value=(*rgb,1)
    p.inputs["Sheen Weight"].default_value=.04 if leaf else .135
    p.inputs["Sheen Roughness"].default_value=.55
    p.inputs["Coat Weight"].default_value=.238 if leaf else .04
    p.inputs["Coat Roughness"].default_value=.26
    p.inputs["Subsurface Weight"].default_value=.055 if leaf else .125
    p.inputs["Subsurface Scale"].default_value=.014
    p.inputs["Subsurface Radius"].default_value=(1.,.52,.39)
    v=nt.nodes.new("ShaderNodeVertexColor"); v.layer_name="PetalTone"
    v.location=(-550,360)
    nt.links.new(v.outputs["Color"],p.inputs["Base Color"])
    n=nt.nodes.new("ShaderNodeTexNoise"); n.location=(-660,0)
    n.inputs["Scale"].default_value=154.0 if leaf else 235.0
    n.inputs["Detail"].default_value=2.0
    bump=nt.nodes.new("ShaderNodeBump"); bump.location=(-275,45)
    bump.inputs["Strength"].default_value=.135 if leaf else .082
    bump.inputs["Distance"].default_value=.002
    nt.links.new(n.outputs["Fac"],bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"],p.inputs["Normal"])
    return mat

def _mesh(name,vertices,quads,tones,mat,collection):
    me=bpy.data.meshes.new(name)
    me.from_pydata(vertices,[],quads)
    me.materials.append(mat)
    ca=me.color_attributes.new(name="PetalTone",type="FLOAT_COLOR",domain="POINT")
    ca.data.foreach_set("color",tones)
    me.polygons.foreach_set("use_smooth",[True]*len(me.polygons))
    me.update()
    ob=bpy.data.objects.new(name,me); collection.objects.link(ob)
    return ob

def rose(name,center,direction,radius,tint,collection,seed=1):
    """Build a rose. Its axis points along 'direction'. Each petal is a loose part."""
    rng=random.Random(seed); rr=rng.uniform
    throat,shade,blade,rim=_PALETTE[tint]
    pm=_material("Rosa • "+tint,blade)
    lm=_material("Rosa • Malachite",(0.048,.226,.17),True)
    vs=[]; fs=[]; cs=[]
    def grid(ni,nj,fn):
        ix=len(vs)
        for j in range(nj+1):
            t=j/nj
            for i in range(ni+1):
                u=2*i/ni-1
                pt,color=fn(t,u)
                vs.append(pt); cs.extend((*color,1.))
                if i and j:
                    a=ix+(j-1)*(ni+1)+i-1
                    fs.append((a,a+ni+1,a+ni+2,a+1))
    # Layers progress from cupped guard petals to the wound heart.
    # count, tip radius, arc half-width, tip z, turn, curled lip, edge falloff
    layers=[
        (7,.962,.740,.086,.14,.186,.202),
        (6,.821,.835,.214,.17,.148,.222),
        (6,.683,.838,.315,.155,.118,.241),
        (5,.54,.984,.405,.167,.084,.174),
        (5,.412,1.052,.462,.174,.059,.143),
        (4,.30,1.204,.469,.192,.047,.128),
        (4,.208,1.326,.452,.226,.03,.106),
        (3,.127,1.591,.415,.281,.012,.092),
        (2,.066,2.28,.391,.35,.003,.045)]
    rot=rr(-pi,pi)
    for k,(count,scale,width,top,twist,turn,drop) in enumerate(layers):
        rot+=rr(.41,.68)*pi
        for l in range(count):
            a0=rot+2*pi*l/count+rr(-.104,.104)
            wave=rr(0,pi*2); phase=rr(-3,3); tilt=rr(-.072,.078)*(.35+scale)
            r=scale*rr(.948,1.052); ztop=top+rr(-.053,.052)*(.3+scale)
            w=width*rr(.925,1.08); lip=turn*rr(.72,1.29)
            sweep=rr(.11,.4); slope=rr(1.23,1.76)
            lipoffset=rr(-.74,.74); split=rr(.002,.046)*scale
            tone=rr(.92,1.05)
            def petal(t,u):
                ua=abs(u)
                angle=a0+w*u*(.794+.206*sin(t*2.03))+sweep*(t-.58)
                # A skewed spiral lets the ends of consecutive petals overlap.
                fold=.032*sin(4.4*u+phase)+.017*sin(8.76*u+.45*wave+t)
                radius_here=r*(.114+.89*t**.845 - .184*sin(pi*t))
                radius_here*=1+twist*u-.234*ua**3.55 + fold*t
                # The outer margin curls outward. It varies along the rim.
                bend=lip*(.798+.182*cos(wave+u*6.07)+.09*sin(11.*u+phase))
                radius_here+=bend*(t**5.67-t*.42)
                zz=-.462+(ztop+.462)*(1-(1-t)**slope)
                zz+=tilt*u*t
                zz-=drop*(.64*ua**2.64+.36*ua**6.17)*(.25+.75*t)
                zz-=bend*(1.12*t**6.25-.489*t)
                zz+=t**3.24*(.012+.041*scale)*(.67*sin(5.83*u+wave)+.38*sin(11.45*u+phase)+.207*sin(18.*u+wave))
                zz-=split*exp(-89.*(u-lipoffset)**2)*t**4
                c=_lerp(throat,shade,.06+.33*scale+t*.84-.11*k/8)
                c=_lerp(c,blade,pow(t,1.12)*(.355+.805*scale))
                c=_lerp(c,rim,t**8.2*(.35+.395*scale))
                return (radius_here*cos(angle),radius_here*sin(angle),zz),tuple(ch*tone for ch in c)
            grid(26 if k<5 else 20,16 if k<5 else 13,petal)
    obj=_mesh(name,vs,fs,cs,pm,collection)
    obj.location=center; obj.rotation_mode="QUATERNION"
    obj.rotation_quaternion=Vector(direction).normalized().to_track_quat('Z','Y')
    obj.scale=(radius,)*3
    vs=[];fs=[];cs=[]
    for i in range(5):
        a=rot+i*pi*.4+rr(-.25,.25)
        dx,dy=cos(a),sin(a)
        length=rr(1.12,1.39); width=rr(.136,.222)
        tilt=rr(-.53,.49)
        arch=rr(.068,.21)
        color=rr(.68,1.03)
        def leaf(t,u):
            x=.105+length*t
            y=width*(sin(t*pi)**.82+.006)*u*(1+.039*cos(t*18*pi)*u**4)
            z=-.502+arch*sin(t*pi)-.107*t+.061*abs(u)*sin(t*pi)+tilt*y
            c=_lerp((.009,.072,.052),(.074,.313,.236),(.31+.65*t-.24*abs(u))*color)
            c=_lerp(c,(.177,.405,.235),.708*exp(-u*u*271.))
            return (x*dx-y*dy,x*dy+y*dx,z),c
        grid(10,20,leaf)
    leaves=_mesh(name+" • Sepals",vs,fs,cs,lm,collection)
    leaves.parent=obj
    return obj
