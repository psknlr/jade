/*
 * The first midnight • reliquary
 * A hand-composed rose garden in rose-cut glass on a jewelled music box.
 * Units are metres, Y up, Z toward the grand staircase.
 */

// Miniature souvenir paper with imaginary currency, front and back medallions.
function souvenir(T) {
  const canvas=document.createElement('canvas');
  canvas.width=1536;canvas.height=1024;
  const c=canvas.getContext('2d'),turn=2*Math.PI;
  const pink='#ca5784',peony='#99325b',cream='#fff6e9',deep='#7f315e';
  const field=c.createLinearGradient(0,0,0,1024);
  [[0,'#bc5272'],[.1,'#fdabc2'],[.34,'#ffd1da'],[.74,'#f9a9c4'],[.93,'#ef9bb2'],[1,'#b75c7a']].forEach(([v,s])=>field.addColorStop(v,s));
  c.fillStyle=field;c.fillRect(0,0,1536,1024);
  c.textAlign='center';c.textBaseline='middle';
  function label(s,y,font,color) {
    c.fillStyle=color;c.font=font;c.fillText(s,0,y);
  }
  function line(n,point,color,width,fill) {
    c.beginPath();
    for(let i=0;i<=n;i++) {
      const [x,y]=point(i/n);
      if(i)c.lineTo(x,y);else c.moveTo(x,y);
    }
    if(fill){c.fillStyle=fill;c.fill()}
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function seal(x,y,w,h,n,a,ink,weight,fill,angle=0){
    line(Math.max(120,n*12),t=>{
      const q=t*turn,s=1+a*Math.sin(n*q+angle);
      return [x+w*s*Math.sin(q),y+h*s*Math.cos(q)];
    },ink,weight,fill);
  }
  for(let i=-12;i<105;i++){
    line(210,t=>[1536*t,12*i+Math.sin(12*turn*t+i*.21)*22],'#fffcf36b',2);
    line(210,t=>[1536*t,12*i+Math.cos(12*turn*t-i*.13)*24],'#b0456b62',1.35);
  }
  for(let j=0;j<2;j++){
    c.save();c.translate(j*768,0);
    for(const dx of [0,768]){
      c.save();c.translate(dx,0);
      for(let k=0;k<12;k++)seal(0,496,236+k,307+k,28,.10,pink,1.6,null,turn*k/12);
      seal(0,496,222,292,28,.025,peony,6,cream);
      seal(0,496,205,276,28,.025,pink,5,'#ffe0e4');
      for(let i=0;i<90;i++)seal(0,496,105+i,165+1.1*i,8,.042,'#bf416a77',1.6,null,i*.52);
      seal(0,496,166,209,0,0,pink,4,'#ffdcdf');
      label('$',512,'bold 371px Georgia, serif',cream);
      c.translate(0,-6);label('$',512,'bold 363px Georgia, serif',deep);
      label('YU',107,'bold 92px Georgia, serif',deep);
      label('2027',896,'bold 87px Georgia, serif',deep);
      c.restore();
    }
    c.translate(384,0);
    for(let k=0;k<9;k++)seal(0,510,91+2*k,127+2*k,16,.09,peony,2,null,k*.7);
    seal(0,510,78,110,16,.065,peony,4,cream);
    label('Y',520,'italic bold 133px Georgia, serif',deep);
    for(const y of [140,840]){
      seal(0,y,93,92,13,.12,peony,3,'#fff1df');
      label('01',y,'bold 85px Georgia, serif',deep);
    }
    for(const sign of [-1,1]){
      c.save();c.translate(0,510);c.rotate(sign*Math.PI/2);
      label('PARIS',5+sign*242,'bold 48px Georgia, serif',deep);
      c.restore();
    }
    c.restore();
  }
  for(const y of [25,984]){
    for(const j of [0,9,15]) {
      c.fillStyle=j===9?cream:peony;c.fillRect(0,y+j,1536,4);
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4;
  return map;
}

export function buildGift(T,scene) {
  const root=new T.Group();root.name='Paris • Keepsake for Yu';root.position.set(0,2,-3);scene.add(root);
  const V=(x,y,z)=>new T.Vector3(x,y,z);
  const {sin,cos,PI,pow}=Math,turn=2*PI;
  const C=x=>new T.Color(x);
  const shade=(hex,a)=>C(hex).multiplyScalar(a);
  // Each material is one draw call, including the curled petals and goldwork.
  const batches=[];
  function batch(name,metalness,roughness,opts={}) {
    const mat=new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,side:T.DoubleSide,...opts});
    mat.name=name;
    const b={mat,p:[],idx:[],col:[],tex:[]};
    batches.push(b);return b;
  }
  const gild=batch('Champagne leaf',.81,.196,{envMapIntensity:1.68});
  const lacquer=batch('Ocean enamel',.25,.22);
  const money=batch('Midnight souvenir paper',.035,.61,{map:souvenir(T)});
  const pearl=batch('Orient pearl',.18,.24,{emissive:0xffcaca,emissiveIntensity:.076});
  const petal=batch('Silk petals',.015,.55);
  const gem=batch('Brilliant cuts',.39,.127,{flatShading:true,envMapIntensity:1.95,emissive:0xfa437b,emissiveIntensity:.084});
  const gleam=batch('Polished crown',.26,.13,{transparent:true,depthWrite:false,opacity:.145,side:T.FrontSide,flatShading:true,envMapIntensity:2.3});
  const fire=batch('Points of light',.02,.29,{emissive:0xffeed2,emissiveIntensity:2.55});
  const gold=0xffce70,sun=0xffe7aa,blush=0xf9a681,rose=0xff4678,snow=0xfffbec,plum=0x792e6a;
  function vertex(b,pt,hue,u=0,v=0){
    const i=b.p.length/3;
    b.p.push(pt.x,pt.y,pt.z);
    const c=hue?.isColor?hue:C(hue);b.col.push(c.r,c.g,c.b);
    if(b.mat.map)b.tex.push(u,v);
    return i;
  }
  function grid(b,m,n,point) {
    const k=b.p.length/3;
    for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
      const [v,hue]=point(i/m,j/n,i,j);
      vertex(b,v,hue,i/m,j/n);
      if(i&&j){const q=k+j*(m+1)+i;b.idx.push(q-m-2,q-m-1,q,q-m-2,q,q-1)}
    }
  }
  // Surfaces of revolution, from foot to rim. The front lies at u=0.5.
  function urn(b,x,z,profile,hue,ratio=1,m=48){
    grid(b,m,profile.length-1,(s,t,i,j)=>{
      const [r,y,h]=profile[j],a=(s-.5)*turn;
      return [V(x+r*sin(a),y,z+ratio*r*cos(a)),h??hue];
    });
  }
  function cord(b,list,r,hue,n=6,closed=false) {
    const up=V(0,0,1),rt=V(0,1,0),l=list.length;
    const tangents=list.map((p,i)=>{
      const tangent=list[i===l-1?(closed?0:i):i+1].clone().sub(list[i===0?(closed?l-1:0):i-1]).normalize();
      const side=tangent.clone().cross(Math.abs(tangent.z)>.94?rt:up).normalize();
      return [side,tangent.clone().cross(side)];
    });
    grid(b,n,closed?l:l-1,(s,t,i,j)=>{
      const p=j%l,[a,d]=tangents[p],radius=typeof r==='function'?r(t):r;
      return [list[p].clone().addScaledVector(a,radius*cos(turn*s)).addScaledVector(d,radius*sin(turn*s)),hue];
    });
  }
  function bead(b,x,y,z,rx,ry,rz,hue,n=9,rings=5) {
    grid(b,n,rings,(s,t)=>{
      const a=turn*s,phi=PI*(t-.5);
      return [V(x+rx*cos(phi)*sin(a),y+ry*sin(phi),z+rz*cos(phi)*cos(a)),hue];
    });
  }
  function glint(x,y,z,r) {
    const k=vertex(fire,V(x,y,z+r*.13),snow);
    for(let i=0;i<8;i++){
      const a=i*PI/4,l=(i%2?.19:1)*r;
      vertex(fire,V(x+sin(a)*l*.75,y+cos(a)*l,z),snow);
      fire.idx.push(k,k+1+(i+1)%8,k+1+i);
    }
  }
  // Elliptical music box with stepped mouldings and a pearl-and-ruby frieze.
  urn(lacquer,0,0,[[0,.008],[1.101,.008],[1.16,.041],[1.16,.111],[1.115,.15],[1.115,.233],[1.206,.30],[1.23,.318],[1.206,.37],[0,.37]],0x214263,.65,84);
  for(const [r,y,th] of [[1.175,.039,.033],[1.157,.092,.015],[1.121,.145,.019],[1.121,.234,.019],[1.206,.29,.015],[1.236,.329,.023],[1.21,.366,.017],[1.118,.372,.008]]){
    urn(gild,0,0,[[r-.044,y-th],[r,y-.87*th],[r+th,y],[r,y+th],[r-.044,y+th]],gold,.65,84);
  }
  for(let i=0;i<56;i++){
    const a=turn*i/56,x=1.124*sin(a),z=.734*cos(a);
    if(i%4===0){
      bead(gild,x,.19,z,.051,.052,.047,gold);
      bead(gem,x*1.02,.19,z*1.042,.039,.042,.034,i%8?rose:0xad85ff,8,4);
    }else bead(pearl,x,.19,z,.027,.029,.027,snow,7,4);
  }
  // Miniature turrets of rolled pink notes. Each roof has separate ribs and eaves.
  function turret(x,z,r,y,h,hue) {
    const R=r*1.23,top=y+h;
    urn(money,x,z,[[r,.366],[r,y]],snow,1,36);
    for(const k of [.38,y-.082,y-.035,y+.012]){
      const d=k===y+.012?R:r;
      urn(gild,x,z,[[r-.004,k-.013],[d+.009,k-.01],[d+.016,k],[d+.009,k+.01],[r-.004,k+.016]],gold,1,32);
    }
    for(let i=0;i<24;i++){
      const a=i*turn/24;
      bead(pearl,x+(r+.006)*sin(a),y-.055,z+(r+.006)*cos(a),.015,.015,.015,snow,6,3);
    }
    const cap=[[R,y+.022],[R*.85,y+.097*h],[R*.66,y+.203*h],[R*.45,y+.404*h],[R*.19,y+.76*h],[.011,top]];
    grid(lacquer,40,cap.length-1,(s,t,i,j)=>{
      const a=s*turn,[d,p]=cap[j];
      return [V(x+d*sin(a),p,z+d*cos(a)),shade(hue,[.5,.78,1,.78][i%4]*(.86+.33*t))];
    });
    for(let i=0;i<10;i++){
      const a=turn*i/10;
      cord(gild,cap.map(([d,p])=>V(x+d*sin(a),p,z+d*cos(a))),t=>.0065-.0035*t,sun,4);
    }
    urn(gild,x,z,[[.004,top-.078],[.037,top-.061],[.018,top-.013],[.027,top+.001],[.012,top+.031],[.001,top+.115]],gold,1,12);
    bead(gem,x,top+.046,z,.029,.044,.029,rose,8,4);
    bead(fire,x,top+.101,z,.008,.012,.008,sun,5,3);
  }
  turret(0,-.395,.236,1.644,.524,0xb675c8);
  for(const side of [-1,1]){
    turret(side*.474,-.32,.164,1.437,.413,0xe79cc0);
    turret(side*.968,-.096,.177,1.232,.386,0x8d77c4);
    turret(side*.748,.256,.119,.811,.294,0xee91b6);
  }
  // The gilded butterfly on the centre spire echoes the full-sized roof.
  for(const side of [-1,1]) {
    for(const upper of [true,false]){
      const pts=[];
      for(let i=0;i<14;i++){
        const t=i/14*turn,s=.5-.5*cos(t);
        pts.push(V(side*((upper?.141:.102)*s+.018*sin(t)),2.219+(upper?.106:-.052)*s-.033*sin(t),-.386+.044*s));
      }
      cord(gild,pts,.006,sun,5,true);
      const k=vertex(gem,V(side*(upper?.071:.052),2.219+(upper?.055:-.025),-.325),snow);
      pts.forEach((p,i)=>{vertex(gem,p,upper?0x9ce9d4:0xb071ce);gem.idx.push(k,k+1+i,k+1+(i+1)%pts.length)});
    }
  }
  // Rose-cut, many-tiered heart. The clear crown sits in front of the flowers.
  const count=64;
  function heart(a,r,z){
    const yy=13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a);
    return V(.727*r*pow(sin(a),3),1.027+(.042*yy+.093)*r,z);
  }
  const rim=(r,z,n=count)=>Array.from({length:n},(_,i)=>heart(turn*i/n,r,z));
  const wall=[[.94,-.041],[1.014,.034],[1.029,.205],[1.024,.299],[.979,.366],[.892,.431],[.838,.408]];
  const facets=[0xffa0b6,0xef618d,0xffafd1,0xffd6e6,0xed7eae,0xfff5eb,0xd196d7,0xf06b84];
  for(let j=0;j<wall.length-1;j++){
    const [r0,z0]=wall[j],[r1,z1]=wall[j+1],f=turn/count;
    for(let i=0;i<count;i++){
      const pick=(j*3+i*7)%8,a=f*(i+(j%2)*.5),b=f*(i+((j+1)%2)*.5);
      const p=heart(a,r0,z0),q=heart(a+f,r0,z0),v=heart(b,r1,z1),w=heart(b+f,r1,z1);
      for(const [r,s,t,col] of [[p,v,q,facets[pick]],[q,v,w,facets[(pick+3)%8]]]){
        const k=vertex(gem,r,col);vertex(gem,s,col);vertex(gem,t,col);gem.idx.push(k,k+1,k+2);
      }
    }
  }
  for(const [r,z,radius] of [[1.015,.041,.02],[1.036,.271,.016],[.997,.36,.009],[.838,.415,.011]]){
    cord(gild,rim(r,z),radius,gold,8,true);
  }
  const back=vertex(lacquer,V(0,1,.034),plum);
  const front=vertex(gleam,V(0,1.01,.57),0xffedfb);
  for(let i=0;i<count;i++){
    const a=i*turn/count;
    const p=heart(a,1.043,.294);
    if(i%32!==0)bead(pearl,p.x,p.y,p.z,.016,.016,.016,snow,7,4);
    vertex(lacquer,heart(a,.963,-.037),0x610e3a);lacquer.idx.push(back,back+1+i,back+1+(i+1)%count);
    vertex(gleam,heart(a,.852,.402),i%2?0xffc7ea:0xfff8ef);gleam.idx.push(front,front+1+(i+1)%count,front+1+i);
  }
  // Garden roses. Each petal is an individually curved, flared strip.
  const palettes=[
    [0x5c0326,0xdd1542,0xff7f90],
    [0x851740,0xfa6483,0xffd7cd],
    [0x8b2848,0xffacbe,0xfff0db],
    [0x510632,0xb60744,0xef4867],
    [0x97284d,0xee91ab,0xffebf5]
  ];
  function flower(x,y,z,size,scheme,yaw=0,tilt=0,detail=1) {
    const [base,mid,tip]=palettes[scheme].map(C);
    const seed=sin(x*13+y*21+z*9)*1.62;
    const axis=V(x,y,z);
    const rot=new T.Euler(-tilt,yaw,seed,'YXZ');
    const pt=(a,r,d)=>V(r*cos(a),r*sin(a),d).multiplyScalar(size).applyEuler(rot).add(axis);
    bead(petal,x,y,z,.67*size,.66*size,.52*size,mid.clone().multiplyScalar(.51),9,5);
    for(let j=0;j<4;j++){
      const total=[2,3,5,6][j],rad=[.144,.355,.628,.92][j];
      for(let k=0;k<total;k++){
        const p=turn*k/total+seed+2.32*j;
        const arc=[4.4,3.32,2.04,1.61][j];
        const noise=sin(k*7.97+seed+j)*.091;
        grid(petal,detail?8:6,detail?5:4,(u,v)=>{
          const e=2*u-1,cap=1-e*e;
          const angle=p+e*arc*.5*(.58+.42*v)+.24*v;
          // Clasp at the root, overlap at one edge and curl back near the lip.
          const rr=rad*(.36+.56*v+.166*pow(v,5)+.127*e-.17*e*e+.063*sin(6*u+p)+noise*.72);
          const depth=-.22+v*(1.18-.089*j+noise-.238*e*e)-pow(v,6)*(.037+.064*j)*cap+.033*sin(angle*5+v);
          const c=base.clone().lerp(mid,Math.min(1,1.18*v)).lerp(tip,pow(v,3.7)*(.28+.172*j)).multiplyScalar((.72+.28*cap+noise)*(.58+.14*j));
          return [pt(angle,rr,depth),c];
        });
      }
    }
  }
  flower(0,1.038,.207,.226,0,.03,.054);
  for(const d of [-1,1]){
    flower(d*.323,1.258,.179,.198,d<0?1:2,d*.24,.16);
    flower(d*.399,.994,.20,.168,d<0?2:3,d*.27,0);
    flower(d*.222,.817,.2,.139,d<0?3:1,d*.2,-.2);
    flower(d*.125,1.218,.177,.091,1,0,0,0);
    flower(d*.231,1.065,.232,.075,4,0,.14,0);
    flower(d*.52,1.195,.155,.092,d<0?2:0,d*.21,0,0);
    flower(d*.143,.954,.164,.128,0,d*.21,0,0);
    for(const [x,y] of [[.151,1.337],[.522,1.113],[.19,.923],[.132,.697],[.459,1.343]]){
      bead(pearl,d*x,y,.267,.022,.022,.023,snow,8,5);
      bead(pearl,d*(x+.018),y-.026,.269,.015,.015,.017,snow,8,5);
    }
  }
  flower(0,.736,.21,.137,2,.1,-.23);
  flower(0,.592,.192,.073,3,0,-.15,0);
  // A floral swag draping over the pedestal and a central cut pendant.
  for(const d of [-1,1]){
    const vine=Array.from({length:42},(_,i)=>{
      const t=i/41,a=turn*1.32*t-1.73,r=.164*(1-.82*t);
      return V(d*(.389+r*cos(a)),.641+r*sin(a)-.075*(1-t),.336+.04*t);
    });
    cord(gild,vine,t=>.019-.009*t,gold,7);
    bead(pearl,d*.384,.65,.376,.046,.046,.046,snow,9,5);
    for(let j=0;j<6;j++){
      const a=d*(.186+.23*j),x=1.091*sin(a),z=.657*cos(a);
      const r=[.115,.145,.105,.128,.103,.101][j];
      flower(x,.466+.035*sin(2.29*j+.83),z,r,(j+(d===1?1:0))%5,a,.22+.21*j/5,0);
      for(const f of [-1,1]){
        const orient=a+1.36*f;
        grid(lacquer,4,7,(u,v)=>{
          const w=(u-.5)*.114*sin(PI*v);
          return [V(x+sin(orient)*.159*v+cos(orient)*w-.054*sin(a),.38+.178*v+.025*sin(PI*u),z+cos(orient)*.16*v-sin(orient)*w-.054*cos(a)),shade(0x36aa88,.3+.5*v+.29*sin(PI*u))];
        });
        bead(pearl,x+.106*cos(a)*f,.427+.035*f,z-.075*sin(a)*f,.02,.02,.02,snow,6,4);
      }
    }
  }
  bead(gild,0,.415,.631,.095,.105,.066,gold,16,7);
  bead(gem,0,.415,.673,.076,.088,.058,0xe63a79,10,5);
  for(const [i,r] of [[6,.043],[16,.038],[29,.036],[43,.053],[55,.042]]){
    const p=heart(i/count*turn,.928,.452);glint(p.x,p.y,p.z,r);
  }
  glint(-.036,.456,.73,.03);glint(.011,2.268,-.308,.046);
  for(const b of batches){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(b.col,3));
    if(b.tex.length)geo.setAttribute('uv',new T.Float32BufferAttribute(b.tex,2));
    geo.setIndex(b.idx);geo.computeVertexNormals();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,b.mat);mesh.name=b.mat.name;root.add(mesh);
  }
  return root;
}
