// The River Hall. Y up, with the lower flight facing +Z.
// Glass, inlaid stone, and woven fabric are generated locally at load time.
export function buildHall(T, scene) {
  const PI=Math.PI, tau=PI*2, {sin,cos}=Math;
  let seed=37713;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const root=new T.Group();root.name='The River Hall';scene.add(root);
  const v=(x,y,z)=>new T.Vector3(x,y,z);
  const tex=(w,h,draw)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;
    const ctx=c.getContext('2d');draw(ctx,w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
    t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
  };
  const line=(c,color,width,draw,fill)=>{
    c.beginPath();draw();c.lineWidth=width;c.strokeStyle=color;
    if(fill){c.fillStyle=fill;c.fill()}if(width)c.stroke();
  };
  const ellipse=(c,x,y,r,ry,angle=0)=>c.ellipse(x,y,r,ry,angle,0,tau);
  function rosette(c,x,y,r,n,gold='#ffe5a8'){
    c.save();c.translate(x,y);
    for(let j=0;j<n;j++){
      c.rotate(tau/n);
      const w=r*PI/n;
      line(c,gold,r*.014,()=>{c.moveTo(0,-r*.10);c.bezierCurveTo(-w*1.3,-.51*r,-.5*w,-.78*r,0,-r);
        c.bezierCurveTo(w*.5,-.78*r,1.3*w,-.51*r,0,-.1*r)},['#43cfcb75','#ba79f795','#e9a9d485'][j%3]);
      line(c,gold,r*.011,()=>ellipse(c,0,-.55*r,w*.29,.19*r,0));
      line(c,gold,r*.012,()=>ellipse(c,0,-.73*r,.021*r,.021*r),gold);
    }
    for(const radius of [1,.91,.26,.17])line(c,gold,r*.014,()=>ellipse(c,0,0,r*radius,r*radius));
    line(c,gold,r*.016,()=>ellipse(c,0,0,.104*r,.104*r),'#ffcee3');c.restore();
  }
  function marbleMap(){
    return tex(512,512,(c,w,h)=>{
      const im=c.createImageData(w,h);
      for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
        const u=x*tau/w,b=y*tau/h;
        const q=u*2+b*3+.7*sin(u+b)+.51*sin(2*u-b)+.3*cos(u*4+3*b)+.12*cos(8*u-6*b+sin(u*9+b))+.054*sin(21*b+4*u)+.026*cos(x*1.4+y*.6);
        const t=230-31*Math.pow(Math.abs(cos(q)),9)-58*Math.pow(Math.abs(cos(q+.055)),220)+10*sin(q+u)+random()*13;
        im.data[i]=t;im.data[i+1]=t*.982;im.data[i+2]=t*1.02;im.data[i+3]=255;
      }c.putImageData(im,0,0);
    });
  }
  function windows(){
    return tex(512,1152,(c,w,h)=>{
      const a=c.createLinearGradient(0,0,0,h);
      ['#211936','#2d1e47','#35254a','#20183b','#130e31'].forEach((s,j)=>a.addColorStop(j/4,s));
      c.fillStyle=a;c.fillRect(0,0,w,h);
      function curve(k=0){c.moveTo(44+k,1050-k);c.lineTo(44+k,330);c.quadraticCurveTo(44+k,154+k,256,46+k);c.quadraticCurveTo(468-k,154+k,468-k,330);c.lineTo(468-k,1050-k);c.closePath()}
      c.save();c.beginPath();curve();c.clip();
      const b=c.createLinearGradient(0,24,0,1050);
      ['#2c245c','#574f95','#28296a','#1d376e','#756799','#efb1cb','#5ed3e3'].forEach((s,j)=>b.addColorStop(j/6,s));
      c.fillStyle=b;c.fillRect(0,0,w,h);
      for(let i=0;i<230;i++){
        const x=random()*w,y=random()*1020,r=.6+random()**5*2.8;
        c.fillStyle='#fffbdf';c.fillRect(x-r*.5,y-r*.5,r,r);
        if(i%12===0){c.fillRect(x-6,y,12,1);c.fillRect(x,y-8,1,16)}
      }
      for(let j=0;j<3;j++)line(c,'#d7cdef62',2,()=>{
        for(let i=0;i<=128;i++)c.lineTo(i*4,867+58*j+28*sin(i*.09+j*2)+20*sin(i*.23)+random()*8);
        c.lineTo(512,h);c.lineTo(0,h);
      },['#41316b','#493f80','#263369'][j]);
      for(let y=0;y<1100;y+=80)for(let x=0;x<570;x+=96){
        const u=x+(y%160?48:0);
        line(c,'#ffe5d26b',1.6,()=>{c.moveTo(u,y-80);c.lineTo(u+48,y);c.lineTo(u,y+80);c.lineTo(u-48,y);c.closePath()},random()<.4?'#8cf5ff16':'#ffcbff0b');
      }
      for(let j=0;j<3;j++){
        const x=134+j*122,y=j===1?434:505;
        line(c,'#dfba83',6,()=>{c.moveTo(x-60,1050);c.lineTo(x-60,y+115);c.quadraticCurveTo(x-60,y+40,x,y);c.quadraticCurveTo(x+60,y+40,x+60,y+115);c.lineTo(x+60,1050)});
        line(c,'#ffe2a9',3,()=>ellipse(c,x,y+126,38,80),'#84e7fa37');
        line(c,'#ffeecc',3,()=>ellipse(c,x,y+126,14,32),'#faf1cd88');
      }
      c.shadowBlur=15;c.shadowColor='#feb35e';
      rosette(c,256,277,151,12);c.restore();
      for(let j=0;j<5;j++)line(c,['#9c703d','#ffd89a','#614477','#ffe1aa','#ffca8e'][j],[18,3,8,3,2][j],()=>curve([0,-6,12,18,26][j]));
      rosette(c,256,1100,30,8);
      for(let j of [-1,1])line(c,'#caac76',2,()=>{c.moveTo(256+j*45,1100);c.lineTo(256+j*182,1100)});
    });
  }
  const marble=marbleMap(),stoneMap=marble.clone();stoneMap.repeat.set(5,6);
  const rug=tex(512,128,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,0,h);
    ['#531039','#952860','#a13864','#722447'].forEach((s,j)=>g.addColorStop(j/3,s));
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<4400;i++){c.fillStyle=i%2?'#fff2c114':'#3712301a';c.fillRect(random()*w,random()*h,1,2)}
    for(let x of [5,11,44,50,462,468,501,507]){c.fillStyle='#ffc680';c.fillRect(x,0,2,h)}
    for(let x of [28,484])for(let j=0;j<4;j++)rosette(c,x,j*32+16,12,6);
    for(let j=0;j<4;j++){
      c.globalAlpha=.21;rosette(c,108+j*98,64,36,8);c.globalAlpha=1;
    }
  });
  const compass=tex(1024,1024,(c,w,h)=>{
    const a=c.createRadialGradient(512,512,0,512,512,505);
    ['#3f174b','#255677','#193553','#172047','#12425c','#3c2142'].forEach((s,j)=>a.addColorStop(j/5,s));
    c.fillStyle=a;c.fillRect(0,0,w,h);
    rosette(c,512,512,390,16);
    for(let i=0;i<32;i++){
      const x=512+433*cos(i*tau/32),y=512+433*sin(i*tau/32);
      rosette(c,x,y,34,6);
    }
    for(let r of [476,486,495,508])line(c,'#ffd3a0',4,()=>ellipse(c,512,512,r,r));
  });
  const glowMap=tex(128,128,(c,w,h)=>{
    const g=c.createRadialGradient(64,64,0,64,64,63);
    ['#ffffffff','#ffffff52','#ffffff1f','#ffffff07','#ffffff00'].forEach((s,j)=>g.addColorStop([0,.17,.41,.7,1][j],s));
    c.fillStyle=g;c.fillRect(0,0,w,h);
  });
  glowMap.wrapS=glowMap.wrapT=T.ClampToEdgeWrapping;
  const metal=(color,m=.07,r=.42,map)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r,map:map||null});
  const unlit=(color,map)=>new T.MeshBasicMaterial({map:map||null,color,toneMapped:false});
  const brass=metal(0xf3b96e,.77,.24),pale=metal(0xffdfac,.65,.2),bronze=metal(0xb36c44,.64,.28);
  const ivory=metal(0xffead7,.17,.29,marble),blue=metal(0x346681,.28,.23,marble),jade=metal(0x247577,.39,.24,marble),plum=metal(0x59406c,.20,.46,marble);
  const walls=metal(0x4d3766,.06,.52,stoneMap),floor=metal(0x414670,.29,.23,stoneMap);
  const carpet=metal(0xffeeee,.025,.84,rug),inlay=metal(0xfff9ed,.34,.24,compass),glass=unlit(0xffffff,windows()),flame=unlit(0xfff2cc);
  const crystal=metal(0xd7deff,.43,.16);crystal.emissive.set(0x272244);
  const rose=metal(0xd55173,.15,.5),peach=metal(0xffb2ac,.1,.48);
  const goldHalo=new T.SpriteMaterial({map:glowMap,color:0xffb15a,transparent:true,opacity:.74,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false});
  function halo(x,y,z,w=1,h=w){
    const sp=new T.Sprite(goldHalo);sp.position.set(x,y,z);sp.scale.set(w,h,1);root.add(sp);
  }
  const shadow=unlit(0x180921,glowMap);shadow.depthWrite=false;shadow.transparent=true;shadow.opacity=.87;
  const batches=new Map(),object=new T.Object3D(),up=v(0,1,0);
  const cube=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,16),stem=new T.CylinderGeometry(1,1,1,7,1,true);
  const orb=new T.SphereGeometry(1,12,8),gem=new T.OctahedronGeometry(1),plane=new T.PlaneGeometry(),disc=new T.CircleGeometry(1,96);
  let local=new T.Matrix4();
  function stamp(m,g,x,y,z,sx,sy,sz,rot){
    let groups=batches.get(m);if(!groups){groups=new Map();batches.set(m,groups)}
    let group=groups.get(g);if(!group){group=[];groups.set(g,group)}
    object.position.set(x,y,z);object.scale.set(sx,sy,sz);
    if(rot?.isQuaternion)object.quaternion.copy(rot);else object.rotation.set(...(rot||[0,0,0]));
    object.updateMatrix();group.push(object.matrix.clone().premultiply(local));
  }
  const box=(m,x,y,z,w,h,d,rot)=>stamp(m,cube,x,y,z,w,h,d,rot);
  const col=(m,x,y,z,r,h)=>stamp(m,cylinder,x,y,z,r,h,r);
  const ball=(m,x,y,z,r,ry=r,rz=r)=>stamp(m,orb,x,y,z,r,ry,rz);
  const drop=(m,x,y,z,r,ry=r,rz=r)=>stamp(m,gem,x,y,z,r,ry,rz);
  const shade=(x,y,z,w,d)=>stamp(shadow,plane,x,y+.004,z,w,d,1,[-PI/2,0,0]);
  function rod(m,a,b,r){
    const dv=b.clone().sub(a),l=dv.length();if(l<.0001)return;
    const q=new T.Quaternion().setFromUnitVectors(up,dv.normalize());
    stamp(m,stem,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,l*1.022,r,q);
  }
  function trace(m,n,r,fn){let p=fn(0);for(let i=1;i<=n;i++){const q=fn(i/n);rod(m,p,q,r);p=q}}
  function arch(m,x,y,z,w,h,r,n=28){trace(m,n,r,t=>v(x+w*cos(t*PI),y+h*sin(t*PI),z))}
  function ring(m,x,y,z,r,b,n=32){trace(m,n,b,t=>v(x+r*cos(t*tau),y,z+r*sin(t*tau)))}
  function post(x,y,z,r,h){
    col(ivory,x,y+h/2,z,r,h);
    for(const [p,size,width,mat] of [[0,1.53,.19,plum],[.13,1.38,.08,brass],[.26,1.25,.19,blue],[.42,1.25,.09,pale],[.51,1.12,.06,brass],[h-.57,1.15,.09,brass],[h-.37,1.19,.29,blue],[h-.21,1.44,.08,pale],[h-.09,1.58,.14,brass]]){
      col(mat,x,y+p,z,r*size,width);
    }
    for(let i=0;i<10;i++) {
      const a=i*tau/10,dx=cos(a)*r,dz=sin(a)*r;
      rod(brass,v(x+dx,y+.52,z+dz),v(x+dx,y+h-.58,z+dz),.016);
      drop(pale,x+dx*1.34,y+h-.43,z+dz*1.34,.073,.21);
    }
    shade(x,y,z,r*6.7,r*6.7);
  }
  // Porphyry floor, pin brass seams, and a compass of water lilies.
  box(floor,0,-.09,1.75,17.6,.18,21.1);
  for(let j=-5;j<=5;j++)box(bronze,j*1.75,.001,1.75,.019,.003,21);
  for(let j=-5;j<=7;j++)box(bronze,0,.001,j*1.75,17.5,.003,.019);
  for(let j=-4;j<=4;j++)for(let i=-4;i<=6;i++)box(pale,j*1.75,.003,i*1.75,.13,.002,.13,[0,PI/4,0]);
  stamp(inlay,disc,0,.009,5.18,2.83,2.83,1,[-PI/2,0,0]);
  // Arcades are placed in local wall coordinates, each facing into the room.
  for(const [x,z,yaw,count] of [[0,-8.75,0,5],[0,12.25,PI,5],[-8.75,1.75,PI/2,6],[8.75,1.75,-PI/2,6]]){
    local.makeRotationY(yaw).setPosition(x,0,z);
    const w=count*3.5;
    box(walls,0,5.6,-.12,w,11.2,.24);
    for(let i=0;i<count;i++){
      const q=3.5*(i+.5-count/2);
      stamp(glass,plane,q,4.46,.023,3.38,7.61,1);
      for(const s of [-1,1])box(brass,q+s*1.433,3.57,.063,.05,5.46,.061);
      arch(pale,q,6.28,.072,1.43,1.72,.055,18);
      arch(plum,q,6.25,.07,1.59,1.94,.109,18);
      box(jade,q,.53,.094,3.5,.92,.19);
      for(let k=-4;k<=4;k++)drop(brass,q+k*.34,.53,.21,.064,.29,.046);
    }
    for(let j=0;j<=count;j++)post((j-count/2)*3.5,.03,.305,.208,8.41);
    for(const [y,h,m] of [[.14,.19,bronze],[.93,.058,brass],[1.05,.093,pale],[8.34,.1,pale],[8.57,.34,blue],[8.79,.12,brass],[9.24,.69,plum],[9.63,.09,brass]]){
      box(m,0,y,.17,w,h,.39);
    }
  }
  local.identity();
  box(walls,0,11.19,1.75,17.52,.16,21.01);
  for(const x of [-5.63,5.63]) {
    for(let i=0;i<5;i++)post(x,.065,-5.3+3.5*i,.28,6.13);
    for(let i=0;i<4;i++){
      local.makeRotationY(PI/2).setPosition(x,0,-3.55+3.5*i);
      arch(ivory,0,6.1,0,1.75,1.82,.188);
      arch(brass,0,6.1,0,1.75,1.61,.058);
      local.identity();
    }
    for(let k=0;k<3;k++)box([brass,jade,pale][k],x,7.98+k*.2,1.75,.55,.2,20.99);
  }
  for(let i=0;i<5;i++){
    const z=-5.3+3.5*i;
    arch(brass,0,8.19,z,5.63,2.83,.091);
    arch(plum,0,8.29,z,5.63,2.93,.21);
  }
  // A coffered ceiling spans the main nave.
  for(let i=0;i<4;i++){
    const z=-3.55+3.5*i;
    for(let s of [-1,1])trace(brass,24,.037,t=>v(5.53*cos(t*PI),8.17+2.8*sin(t*PI),z+s*(t-.5)*3.5));
    ring(pale,0,10.79,z,.78,.052);
    for(let j=0;j<8;j++)drop(crystal,.62*cos(tau*j/8),10.78,z+.62*sin(tau*j/8),.072,.154);
  }
  // Sapphire apse. A second colonnade frames the gift without obscuring it.
  const back=-5.62;
  for(let s of [-1,1]){
    post(s*2.79,2,back,.255,4.63);
    post(s*3.38,2,back-.37,.173,4.84);
    for(let i=0;i<3;i++)box([brass,blue,pale][i],s*4.12,2.14+.18*i,back,2.56,.18,.31);
  }
  for(let i=0;i<3;i++)arch([pale,ivory,brass][i],0,6.51,back,2.66+i*.16,2.46+i*.18,[.059,.126,.048][i],36);
  for(let j=0;j<23;j++)drop(pale,2.53*cos(j*PI/22),6.51+2.36*sin(j*PI/22),back,.074,.15);
  // Two gilded parapets enclose the upper landing.
  box(plum,0,.965,-4.98,10.66,1.92,5.96);
  box(ivory,0,1.94,-4.98,10.72,.12,6.02);
  for(let j=-2;j<=2;j++)ring(j===0?pale:brass,0,2.006,-3.66,1.49+j*.094,.015,54);
  shade(0,2.02,-3,4.8,3.2);
  for(let s of [-1,1]){
    for(let j=0;j<3;j++)box([brass,jade,bronze][j],s*3.49,1.9-.2*j,-1.948,3.7,.16,.18);
    for(let j=0;j<=9;j++){
      const x=s*(1.95+j*.36);
      col(brass,x,2.444,-2.102,.031,.85);
      drop(pale,x,2.44,-2.102,.099,.20);
      drop(brass,x,.83,-1.956,.12,.60,.072);
    }
    for(let j=0;j<2;j++)box(j?pale:brass,s*3.5,2.826+.07*j,-2.1,3.5,.075,.137);
  }
  // Drapes of pearls and two low, scalloped garlands of rosebuds.
  const petal=new T.SphereGeometry(1,6,4);
  for(const s of [-1,1]){
    for(let j=0;j<2;j++){
      const festoon=(t,dy)=>v(s*(1.93+1.62*(j+t)),2.85-dy*sin(PI*t),-1.98);
      trace(pale,20,.017,t=>festoon(t,.5));
      trace(brass,20,.021,t=>festoon(t,.32));
      for(let k=0;k<15;k++){
        const a=festoon((k+.5)/15,.5),b=festoon(k/15,.32);
        stamp(crystal,petal,a.x,a.y,a.z,.036,.041,.036);
        for(let i=0;i<2;i++)stamp(jade,petal,b.x,b.y+(.08-i*.16),b.z+.012,.051,.128,.043,[0,0,s*(i?-.74:.74)]);
        if(k%3)continue;
        for(let i=0;i<6;i++){
          const ang=tau*i/6;
          stamp(k%2?peach:rose,petal,b.x+.072*cos(ang),b.y+.072*sin(ang),b.z+.085,.093,.065,.052,[0,0,ang+.59]);
        }
        stamp(k%2?rose:peach,petal,b.x,b.y,b.z+.144,.072,.072,.06);
      }
    }
  }
  // A broad flared stair with independently upholstered treads and brass stay rods.
  const dx=t=>1.69+.48*Math.pow(1-t,3),stairZ=t=>2-4*t;
  const steps=14,run=4/steps,rise=2/steps;
  for(let i=0;i<steps;i++){
    const t=i/steps,x=dx(t),y=(i+1)*rise,z=stairZ(t);
    box(ivory,0,(y-.042)/2,z-run/2,2*x+.3,y-.042,run+.005);
    box(ivory,0,y-.023,z-run/2,2*x+.37,.046,run+.049);
    box(pale,0,y-.038,z+.024,2*x+.399,.017,.018);
    stamp(carpet,plane,0,y+.003,z-run/2,1.97,run+.054,1,[-PI/2,0,0]);
    stamp(carpet,plane,0,y-rise/2,z+.036,1.97,rise+.008,1);
    rod(brass,v(-1.028,y-rise+.025,z+.05),v(1.028,y-rise+.025,z+.05),.016);
    for(let s of [-1,1]){
      ball(pale,1.025*s,y-rise+.025,z+.05,.03);
      const p=(i+.5)/steps,q=stairZ(p),a=s*dx(p);
      col(brass,a,y+.393,q,.029,.785);
      col(blue,a,y+.072,q,.079,.14);
      for(const e of [.152,.701])col(pale,a,y+e,q,.088,.037);
      drop(jade,a,y+.42,q,.081,.27);
      drop(pale,a,y+.42,q,.107,.124);
      shade(a,y,q,.46,.25);
    }
  }
  for(let s of [-1,1]){
    for(const [h,r,m] of [[.262,.028,brass],[.82,.033,bronze],[.908,.066,pale]]){
      trace(m,30,r,t=>v(s*dx(t),2*t+h,stairZ(t)));
    }
    for(let j=0;j<steps;j++){
      const p=(j+.5)/steps;
      trace(brass,10,.017,t=>{
        const u=p+.34*sin(t*tau)/steps;
        return v(s*dx(u),2*u+.539+.225*cos(t*tau),stairZ(u));
      });
    }
    for(const [x,y,z] of [[s*dx(0),0,2],[s*dx(1),2,-2.05],[s*5.19,2,-2.08],[s*2.97,2,-4.37]]){
      col(blue,x,y+.438,z,.138,.876);
      for(const [h,r,m] of [[.1,.19,bronze],[.18,.183,brass],[.31,.154,pale],[.812,.157,brass],[.902,.21,pale],[.988,.143,bronze]])col(m,x,y+h,z,r,.081);
      for(let j=0;j<8;j++){
        const a=tau*j/8;
        drop(pale,x+.139*cos(a),y+.552,z+.139*sin(a),.04,.207,.04);
        drop(brass,x+.125*cos(a),y+1.067,z+.125*sin(a),.056,.12,.056);
      }
      ball(flame,x,y+1.201,z,.133,.188);
      drop(pale,x,y+1.419,z,.05,.097);
      halo(x,y+1.208,z+.099,1.44);shade(x,y,z,1.22,1.2);
    }
  }
  // Crystal pendants, scalloped swags and gilt swan necks.
  function chandelier(x,y,z,size,n){
    local.makeScale(size,size,size).setPosition(x,y,z);
    const ceiling=(11-y)/size;
    col(brass,0,ceiling/2+1.05,0,.034,ceiling-2.1);
    for(const [h,r,m] of [[.42,.21,pale],[.53,.45,brass],[.65,.38,blue],[.746,.4,pale],[1.93,.295,brass],[2.14,.14,pale],[2.29,.083,bronze]]){
      col(m,0,h,0,r,.098);
    }
    ball(crystal,0,1.33,0,.224,.642);
    drop(crystal,0,.17,0,.167,.28);
    ring(brass,0,.879,0,1.104,.036,n*4);
    ring(pale,0,1.038,0,1.104,.026,n*4);
    for(let j=0;j<n;j++){
      const angle=j*tau/n,c=cos(angle),b=sin(angle);
      const polar=(r,k,a=angle)=>v(r*cos(a),k,r*sin(a));
      trace(pale,10,.029,t=>polar(.224+t*.88,1.924-.6*t-.47*sin(PI*t)));
      trace(brass,9,.042,t=>polar(.34+t*.87,.677+t*.47-.247*sin(PI*t)));
      trace(pale,10,.017,t=>polar(1.072,.915-.27*sin(PI*t),angle+tau*t/n));
      for(let k=1;k<6;k++){
        const t=k/6,p=polar(.224+t*.88,1.924-.6*t-.47*sin(PI*t));
        drop(crystal,p.x,p.y-.084,p.z,.039,.1);
      }
      const a=angle+PI/n;
      drop(crystal,1.073*cos(a),.442,1.073*sin(a),.07,.218);
      drop(crystal,1.08*c,.647,1.08*b,.08,.214);
      col(pale,1.21*c,1.17,1.21*b,.106,.063);
      col(ivory,1.21*c,1.327,1.21*b,.035,.263);
      ball(flame,1.21*c,1.518,1.21*b,.048,.113);
      if(j%2===0)halo(x+size*1.21*c,y+size*1.55,z+size*1.21*b,size*.91);
    }
    local.identity();halo(x,y+size*1.13,z,3.44*size,2.81*size);
  }
  chandelier(0,5.38,-3.84,1.24,14);
  for(let s of [-1,1])for(let z of [1.1,7.22])chandelier(s*4.07,4.67,z,.678,8);
  chandelier(0,6.7,7.8,1.33,12);
  // Warm drifting motes are scattered outside the central sightline.
  const dust=[];
  for(let j=0;j<455;j++){
    const x=(random()-.5)*14,z=random()*18-7;
    if(Math.abs(x)<1.57&&z<6)continue;
    dust.push(x,random()*7.7+.32,z);
  }
  const points=new T.BufferGeometry();points.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  root.add(new T.Points(points,new T.PointsMaterial({color:0xffe1a4,size:.061,map:glowMap,opacity:.91,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false})));
  for(const [m,groups] of batches)for(const [g,instances] of groups){
    const mesh=new T.InstancedMesh(g,m,instances.length);
    instances.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
    mesh.computeBoundingSphere();root.add(mesh);
  }
  const light=(color,power,x,y,z,range=0)=>{
    const l=range?new T.PointLight(color,power,range,2):new T.DirectionalLight(color,power);
    l.position.set(x,y,z);root.add(l);
  };
  root.add(new T.HemisphereLight(0xfff0ff,0xc092b9,.74));
  light(0xffe0ca,1.34,-4,7,6);
  light(0xabbfff,.91,5,4,-4);
  light(0xffb36f,39,0,6.57,-3.52,10);
  light(0xffba76,19,0,4.08,3.3,8);
  scene.background=new T.Color(0x151037);
  scene.fog=new T.FogExp2(0x322348,.023);
  return root;
}
