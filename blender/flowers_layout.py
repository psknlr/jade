def foliage(center,dir,r):
    v=V(center);d=V(dir).normalized();h=d.cross(V((0,-1,.12))).normalized()
    if h.length<.1:h=V((1,0,0))
    paths=[];vs=[];fs=[]
    for i in range(17):
        t=i/16;mid=v+d*t*r+V((0,-.09,.06))*r*sin(pi*t)
        paths.append(mid+V((0,-.009,.002)))
        for k in range(7):
            u=k/3-1
            w=.265*(sin(t*pi)**.83+.005)*u*r
            vs.append(mid+h*w+V((0,abs(w)*.545,0)))
            if i*k:
                j=len(vs)-1;fs.append((j-8,j-7,j,j-1))
    mesh('Jade leaf',vs,fs,emerald if rnd.random()>.39 else juniper,blooms)
    wire('Gilt midrib',[paths],.008,bright,blooms,False,1)
def roses():
    groups=[]
    for s in [-1,1]:
        groups += [
        (.454*s,-1.796,4.385,.161,"lilac",.072*s,.26),
        (.826*s,-1.536,4.33,.193,"pink" if s<0 else "blush",.131*s,.33),
        (1.331*s,-3.012,1.505,.428,'blush' if s<0 else 'pink',.13*s,.32),
        (1.916*s,-2.84,1.214,.435,'ivory' if s<0 else 'lilac',.24*s,.49),
        (2.447*s,-2.436,1.367,.279,'pink' if s<0 else 'ivory',.47*s,.61),
        (2.789*s,-1.908,1.197,.348,'lilac' if s<0 else 'blush',.473*s,.67),
        (1.089*s,-3.294,1.128,.208,'lilac' if s<0 else 'ivory',.052*s,.64),
        (1.171*s,-2.604,1.903,.192,'pink' if s<0 else 'blush',.021*s,.49),
        (2.792*s,-.708,3.058,.363,'blush',.29*s,.375),
        (2.354*s,-.836,3.022,.242,'ivory' if s<0 else 'pink',-.16*s,.329),
        (3.086*s,-.616,2.829,.206,'lilac',.69*s,.267),
        (.505*s,-1.494,4.688,.296,'pink' if s<0 else 'blush',.208*s,.39),
        (.846*s,-1.249,4.554,.19,'lilac',.343*s,.56),
        (.744*s,-.895,4.973,.161,'ivory',.473*s,.367)]
        for i in range(4):
            a=1.522+.361*i
            groups.append((3.068*s*sin(a),-3.068*cos(a)+.112,1.318,.268+i*.027,['pink','ivory','blush','lilac'][i],s*sin(a),.559))
        for i in range(3):
            a=1.77+.541*i
            groups.append((1.093*s*sin(a),-1.093*cos(a)+.228,4.891,.254,['lilac','blush','ivory'][i],s*sin(a),.498))
        x=2.742*s;y=-.246
        spin('Flower box  •  corbel',x,y,[(.352,2.245),(.493,2.556),(.603,2.68),(.608,2.758)],ivory,palace)
        ring('Floret shelf',x,y,.603,2.752,.028,gold,palace)
        collar('Floret pearls',x,y,.601,2.683,.039,pearl,palace)
    for i,(x,y,z,r,t,xx,zz) in enumerate(groups):
        ydir=-1 if y<0 else -cos(atan2(x,-y))
        axis=V((xx,ydir,zz)).normalized()
        flowers.rose('Rose %02d  ·  '%(i+1)+t,(x,y,z),axis,r,t,blooms,1029+i*42)
        if y>.0:continue
        ctr=V((x,y,z))-axis*.27*r
        n=4 if r>.27 else 2
        for j in range(n):
            a=j*TAU/n+rnd.uniform(-.5,.5)+.251*i
            d=V((cos(a),rnd.uniform(-.38,.08),sin(a)))
            if z<1.56 and d.z<-.49:d.z*=-.6
            foliage(ctr+d*.422*r,d,r*rnd.uniform(.803,1.431))
        b=[]
        for j in range(4):
            a=j*TAU/4+.271*i
            w=V((cos(a),rnd.uniform(-.39,-.17),sin(a)))*r*rnd.uniform(.89,1.2)
            if (ctr+w).z>.83:b.append((ctr+w,r*rnd.uniform(.11,.211)))
        beads('Garden  •  pearls',b,pearl,blooms,14,9)
    flowers.rose('Gardenia  •  central ivory rose',(0,-1.816,4.565),(0,-1,.332),.39,'ivory',blooms,11)
roses()
