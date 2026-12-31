import {DataTexture,HalfFloatType,DataUtils,RGBAFormat,LinearFilter,CubeUVReflectionMapping} from 'three';
// A shared linear HDR studio. Build the nine roughness levels analytically
// once, avoiding two costly GPU cube-captures and pre-filter passes on phones.
let studio;
export function environment() {
  if(studio)return studio;
  const width=336,height=256;
  const bits=new Uint16Array(width*height*4);
  const hf=DataUtils.toHalfFloat;
  const lamps=[
    [-.84,.36,.4,.033,11.6,8.2,5.8],
    [.12,.83,-.54,.038,7.1,8.6,13.6],
    [.91,.26,.315,.026,8.7,6.8,10.2],
    [.43,.33,-.836,.019,14.4,8.3,3.8],
    [-.48,.63,-.61,.015,9.6,6,8],
    [-.09,.16,.98,.044,2.4,1.7,1.2],
    [-.02,.986,.15,.092,3.9,3.45,2.81],
    [.6,-.55,.58,.095,.91,.67,.75]
  ];
  for(let l of lamps){
    const len=Math.hypot(...l.slice(0,3));
    for(let j=0;j<3;j++)l[j]/=len;
  }
  for(let level=6;level>=-2;level--){
    const n=1<<Math.max(4,level),extra=Math.max(0,4-level)*48;
    const spread=[.69,.5,.29,.15,.073,.029,.009,.002,.0008][level+2];
    for(let f=0;f<6;f++)for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=(i-.5)*2/(n-2)-1,v=(j-.5)*2/(n-2)-1;
      const k=1/Math.sqrt(1+u*u+v*v);
      const x=k*[1,-u,-u,-1,-u,u][f],y=k*[v,1,v,v,-1,v][f],z=k*[u,-v,1,-u,v,-1][f];
      let r=.21+.06*y,g=.165+.096*y,b=.193+.14*y;
      for(const l of lamps){
        let delta=Math.max(0,1-l[0]*x-l[1]*y-l[2]*z);
        const weight=l[3]/(l[3]+spread)*Math.exp(-delta/(l[3]+spread));
        r+=weight*l[4];g+=weight*l[5];b+=weight*l[6];
      }
      const p=((height-4*n+j+(f>2?n:0))*width+extra+(f%3)*n+i)*4;
      bits[p]=hf(r);bits[p+1]=hf(g);bits[p+2]=hf(b);bits[p+3]=hf(1);
    }
  }
  studio=new DataTexture(bits,width,height,RGBAFormat,HalfFloatType);
  studio.mapping=CubeUVReflectionMapping;
  studio.magFilter=studio.minFilter=LinearFilter;
  studio.needsUpdate=true;
  return studio;
}
