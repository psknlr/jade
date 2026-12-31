import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'meshoptimizer/meshopt_decoder.module.js';

const $ = id => document.getElementById(id);
const stage = $('stage'), canvas = $('model'), hint = $('hint'), spin = $('spin');
const touch = new Map();
const clamp = THREE.MathUtils.clamp;
const initial = {theta:.0193, beta:.1246, zoom:1};
let {theta,beta,zoom}=initial;
let ready=false, active=false, spinning=false, drag=false, previousGap=0, frame, last=0;
let scene, camera, renderer, loaded, envTexture;
function render(){
  frame=null;
  if(!ready||!active||document.hidden||$("letter").open)return;
  const time=performance.now();
  if(spinning && !drag)theta+=Math.min(55,time-last)*.00048;
  last=time;
  const d=1.2947/zoom;
  camera.position.set(Math.sin(theta)*Math.cos(beta)*d,.18932+Math.sin(beta)*d,Math.cos(theta)*Math.cos(beta)*d);
  camera.lookAt(0,.18932,0);
  renderer.render(scene,camera);
  stage.classList.add('live');
  if(spinning)ask();
}
function ask(){if(frame==null)frame=requestAnimationFrame(render)}
function resize(){
  if(!renderer)return;
  const w=stage.clientWidth,h=stage.clientHeight;
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
  if(active)ask();
}
function spinState(on){
  spinning=on;
  spin.setAttribute('aria-pressed',String(on));
  spin.title=on?'Pause rotation':'Rotate the castle';
  spin.setAttribute('aria-label',spin.title);
  hint.textContent=on?'Pause rotation':'Drag to rotate';
  last=performance.now();
}
function restore(){
  active=false;
  spinState(false);
  ({theta,beta,zoom}=initial);
  stage.classList.remove('live');
  stage.removeAttribute('aria-busy');
}
function unavailable(){
  ready=false;active=false;
  spinState(false);
  stage.classList.remove('live');
  hint.textContent='View close-up';
  spin.title='View close-up';
  spin.setAttribute('aria-label',spin.title);
  spin.onclick=()=>$('enlarge').click();
  $('reset').onclick=()=>{if(document.body.classList.contains('enlarged'))$('enlarge').click()};
  stage.style.cursor='zoom-in';
  stage.style.touchAction='auto';
  stage.setAttribute('aria-label','Castle portrait. Activate to enlarge.');
  stage.addEventListener('click',()=>$('enlarge').click());
  stage.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('enlarge').click()}};
}
async function init(){
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!context){unavailable();return}
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('./palace.glb');
  loaded=gltf.scene;
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(22.31,.8,.02,4);
  renderer=new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio||1));
  renderer.setClearColor(0x000000,0);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.81;
  const env=new RoomEnvironment(), gen=new THREE.PMREMGenerator(renderer);
  envTexture=gen.fromScene(env,.027, .1, 100);
  scene.environment=envTexture.texture;
  scene.environmentIntensity=.57;
  env.dispose();gen.dispose();
  scene.add(new THREE.HemisphereLight(0xfff6fc,0xffc7cc,.57));
  const key=(c,p,...xyz)=>{const l=new THREE.DirectionalLight(c,p);l.position.set(...xyz);scene.add(l)};
  key(0xffe0ba,1.89,-3,6,5); key(0xc4dfff,1.24,4,2,3); key(0xffbd74,2.15,1,3,-5);
  loaded.traverse(o=>{
    if(!o.isMesh)return;
    const m=o.material;
    if(/gold|champagne|Champagne|Electrum/.test(m.name))m.envMapIntensity=1.17;
    if(/Honey|Sanctuary/.test(m.name))m.emissiveIntensity=1.54;
    if(m.name.includes('jadeite'))m.color.setRGB(.93,.84,1);
  });
  scene.add(loaded);
  resize();
  ready=true;
  if(active){hint.textContent=spinning?'Pause rotation':'Drag to rotate';stage.removeAttribute('aria-busy');ask()}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();unavailable()},{once:true});
}
function show(){
  active=true;
  if(!ready){hint.textContent='Loading 3D…';stage.setAttribute('aria-busy','true')}
  else ask();
}
spin.onclick=()=>{spinState(!spinning);show()};
$('reset').onclick=restore;
function gap(){const [a,b]=touch.values();return Math.hypot(a.x-b.x,a.y-b.y)}
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0 || stage.style.touchAction==='auto')return;
  touch.set(e.pointerId,{x:e.clientX,y:e.clientY});
  stage.setPointerCapture(e.pointerId);
  if(touch.size===2)previousGap=gap();
  drag=true;spinState(false);
});
stage.addEventListener('pointermove',e=>{
  const p=touch.get(e.pointerId);
  if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;p.y=e.clientY;
  if(touch.size===2){
    const current=gap();
    if(previousGap>1)zoom=clamp(zoom*current/previousGap,.8,2.65);
    previousGap=current;
  }else if(touch.size===1){
    theta-=dx*5.8/stage.clientWidth;beta=clamp(beta+dy*2.8/stage.clientHeight,-.09,1.08);
  }
  if(dx||dy)show();
});
for(const name of ['lostpointercapture','pointerup','pointercancel'])stage.addEventListener(name,e=>{touch.delete(e.pointerId);drag=touch.size>0});
stage.addEventListener('wheel',e=>{
  if(!ready||e.ctrlKey)return;
  e.preventDefault();
  zoom=clamp(zoom*Math.exp(-.001*e.deltaY),.8,2.65);show();
},{passive:false});
stage.ondblclick=restore;
stage.onkeydown=e=>{
  const move={ArrowRight:()=>theta-=.23,ArrowLeft:()=>theta+=.23,ArrowUp:()=>beta=clamp(beta+.078,-.09,1.08),ArrowDown:()=>beta=clamp(beta-.078,-.09,1.08),'+':()=>zoom=Math.min(2.65,zoom*1.12),'=':()=>zoom=Math.min(2.65,zoom*1.12),'-':()=>zoom=Math.max(.8,zoom/1.12)};
  if(e.key==='Home'){e.preventDefault();restore()}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();spin.click()}
  if(Object.hasOwn(move,e.key)){e.preventDefault();spinState(false);move[e.key]();show()}
};
new ResizeObserver(resize).observe(stage);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active)ask()});
$('letter').addEventListener('close',()=>{if(active)ask()});
init().catch(err=>{console.warn('The WebGL view could not start.',err);unavailable()});
