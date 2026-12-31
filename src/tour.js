import * as T from 'three';
import {environment} from './atelier.js';
import {buildGift} from './valentine.js';
import {buildHall} from './hall.js';
import {puzzle,surprise} from './puzzle.js';

const $=s=>document.getElementById(s);
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const delay=(t)=>new Promise(resolve=>setTimeout(resolve,reduced()?1:t));
const clamp=T.MathUtils.clamp;
const room=$('room'),hall=$('hall'),night=$('night'),spot=$('locket'),stage=$('stage');
const v=(...a)=>new T.Vector3(...a);
const camera=new T.PerspectiveCamera(58,1,.035,64);
const focus=v(0,3.04,-2.62),look=v(0,2.9,-3);
const stations=['The Grand Staircase','West Gallery','East Gallery','The Crystal Heart'];
let mode='outside',renderer,scene,gift,tween=0,current=0,flat=false,frame=0,busy=false;
let yaw=0,pitch=0,zoom=1,nav=0;
const active=new Map();
const tourButtons=[...document.querySelectorAll('[data-view]')];
const startPuzzle=puzzle(()=>leave(true));
function init(){
  if(renderer||flat)return;
  try{
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'default'});
    if(!gl)throw new Error('WebGL 2 unavailable');
    renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=.93;
    scene=new T.Scene();
    scene.environment=environment();
    scene.environmentIntensity=.47;
    buildHall(T,scene);gift=buildGift(T,scene);
    room.append(canvas);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()},{once:true});
  }catch(error){console.warn('Switching to the still tour.',error);fallback()}
}
function fallback(){
  flat=true;renderer?.domElement.remove();
  renderer=null;
  tourButtons[0].hidden=tourButtons[2].hidden=true;
  $('recenter').hidden=true;
  room.style.cursor='default';
  render();labels();
}
function size(){
  if(hall.hidden)return;
  const w=room.clientWidth,h=room.clientHeight;
  camera.aspect=w/h;camera.fov=w<h?58:46;camera.updateProjectionMatrix();
  if(renderer){
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt(1800000/(w*h))));
    renderer.setSize(w,h,false);
  }
}
function shot(i){
  const dist=Math.max(camera.aspect>1?3.98:4.55,1.39/(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+.2);
  return [
    [v(0,2.10,9.5),v(0,2.9,-3)],
    [v(-3.28,2.72,4.05),v(-.18,3.16,-3)],
    [v(3.28,3.37,4.05),v(.18,3.16,-3)],
    [v(0,3.34,Math.min(5.5,dist-3)),v(0,3.08,-2.96)]
  ][i];
}
function render(){
  frame=0;
  if(hall.hidden)return;
  if(flat){
    const bg=current===3?'heart.webp':'hall.webp';
    room.style.backgroundImage='url('+bg+'),url(midnight.webp)';
    room.classList.add('album');
    room.classList.toggle('near',current===3);
    spot.style.left='50%';spot.style.top='50%';spot.hidden=false;
    return;
  }
  if(!renderer)return;
  camera.zoom=zoom;
  camera.updateProjectionMatrix();
  camera.lookAt(look);camera.rotateY(yaw);camera.rotateX(pitch);
  renderer.render(scene,camera);
  const screen=focus.clone().project(camera);
  spot.style.left=(50+screen.x*50)+'%';spot.style.top=(50-screen.y*50)+'%';
  spot.hidden=screen.z<0||screen.z>1||Math.abs(screen.x)>.97||Math.abs(screen.y)>.79;
}
function ask(){if(!frame)frame=requestAnimationFrame(render)}
function labels(){
  $('viewTitle').textContent=stations[current];
  $('tips').textContent=current===3?'Tap the crystal to find its secret':flat?'Discover the secret on the stairs':'Drag to look around · Pinch to zoom';
  $('approach').lastChild.textContent=current===3?'Open the heart':'Follow the heart';
  tourButtons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.view===current)));
}
function go(index,ms=1150){
  current=index;
  const pass=++tween;
  labels();
  const [end,point]=shot(index),from=camera.position.clone(),target=look.clone();
  const t0=performance.now(),ry=yaw%(Math.PI*2),rx=pitch,z=zoom;
  const angle=ry>Math.PI?ry-2*Math.PI:ry< -Math.PI?ry+2*Math.PI:ry;
  return new Promise(resolve=>{
    const tick=time=>{
      if(pass!==tween)return resolve();
      const t=(flat||!ms||reduced())?1:clamp((time-t0)/ms,0,1);
      const u=t*t*(3-2*t);
      yaw=angle*(1-u);pitch=rx*(1-u);zoom=T.MathUtils.lerp(z,1,u);
      camera.position.lerpVectors(from,end,u);look.lerpVectors(target,point,u);
      if(index===3)camera.position.y-=.19*Math.sin(u*Math.PI);
      render();
      if(t<1)requestAnimationFrame(tick);else resolve();
    };
    tick(t0);
  });
}
const gap=()=>{const [a,b]=active.values();return Math.hypot(a.x-b.x,a.y-b.y)};
function interact(){
  if(mode!=='hall'||busy)return;
  if(current!==3){go(3,1650);return}
  startPuzzle();
}
function wire(){
  tourButtons.forEach(b=>b.onclick=()=>{if(!busy)go(+b.dataset.view)});
  $('outside').onclick=()=>leave(false);
  $('approach').onclick=spot.onclick=interact;
  $('recenter').onclick=()=>{if(!busy)go(current,550)};
  const ray=new T.Raycaster();
  room.onpointerdown=e=>{
    if(busy||e.button!==0)return;
    ++tween;
    active.set(e.pointerId,{x:e.clientX,y:e.clientY,d:0});room.setPointerCapture(e.pointerId);
    if(active.size>1)for(const p of active.values())p.d=100;
  };
  room.onpointermove=e=>{
    const p=active.get(e.pointerId);if(!p||busy||flat)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y,w=room.clientWidth,h=room.clientHeight;
    const before=active.size===2?gap():0;
    p.x=e.clientX;p.y=e.clientY;p.d+=Math.abs(dx)+Math.abs(dy);
    if(before>2){zoom=clamp(zoom*gap()/before,.72,2.85)}
    else{yaw+=dx*2.03/(Math.min(w,h)*zoom);pitch=clamp(pitch+dy*1.9/(h*zoom),-1.16,1.23)}
    ask();
  };
  room.onpointerup=e=>{
    const p=active.get(e.pointerId);active.delete(e.pointerId);
    if(!p||p.d>8||busy)return;
    const x=2*e.clientX/room.clientWidth-1,y=1-2*e.clientY/room.clientHeight;
    if(flat){if(Math.abs(x)<.6&&Math.abs(y)<.5)interact();return}
    ray.setFromCamera(new T.Vector2(x,y),camera);
    if(ray.intersectObject(gift,true).length)interact();
  };
  room.onpointercancel=room.onlostpointercapture=e=>active.delete(e.pointerId);
  room.onwheel=e=>{if(flat||busy)return;e.preventDefault();zoom=clamp(zoom*Math.exp(-.0014*e.deltaY),.72,2.85);ask()};
  room.onkeydown=e=>{
    if(busy)return;
    const cmd={ArrowLeft:()=>yaw+=.14,ArrowRight:()=>yaw-=.14,ArrowUp:()=>pitch=clamp(pitch+.1,-1.16,1.23),ArrowDown:()=>pitch=clamp(pitch-.1,-1.16,1.23),'+':()=>zoom=Math.min(2.85,zoom*1.14),'-':()=>zoom=Math.max(.72,zoom/1.14),Home:()=>go(current),Enter:interact};
    if(Object.hasOwn(cmd,e.key)){e.preventDefault();cmd[e.key]();ask()}
  };
  addEventListener('keydown',e=>{if(e.key==='Escape'&&mode==='hall'&&!busy&&!$('puzzle').open)leave(false)});
  addEventListener('resize',()=>{if(!hall.hidden){size();if(!busy)go(current,0)}});
}
function animateStage(reverse){
  if(reduced())return;
  const frames=[{transform:'translate(-50%,-50%) scale(1)',filter:'brightness(1)'},{transform:'translate(-50%,-50%) scale(3.1)',filter:'brightness(1.8)'}];
  return stage.animate(frames,{duration:reverse?1750:1200,direction:reverse?'reverse':'normal',easing:reverse?'cubic-bezier(.42,0,.83,.65)':'ease-in',fill:'both'});
}
async function enter(){
  if(mode!=='outside'||busy)return;
  busy=true;mode='hall';nav++;
  night.inert=true;
  window.setSkyMotion(false);
  $('reset').click();
  if(!renderer){const img=new Image();img.src='hall.webp'}
  const anim=animateStage(false);
  await delay(610);
  $('veil').classList.add('show');await delay(560);
  hall.hidden=false;init();size();await go(0,0);
  anim?.cancel();night.style.visibility='hidden';
  await delay(110);$('veil').classList.remove('show');
  busy=false;room.focus({preventScroll:true});
}
async function leave(won){
  if(busy||mode!=='hall')return;
  busy=true;++nav;active.clear();
  $('locket').hidden=true;
  if(won)await go(0,1880);
  $('veil').classList.add('show');await delay(560);
  ++tween;hall.hidden=true;night.style.visibility='';
  if(won)document.body.classList.add('finale');
  const anim=animateStage(true);
  $('veil').classList.remove('show');
  window.setSkyMotion(!document.body.classList.contains('paused'));
  await delay(1770);anim?.cancel();
  if(won)celebrate();
  else{busy=false;mode='outside';night.inert=false;$('enter').focus({preventScroll:true})}
}
async function celebrate(){
  const run=++nav;
  mode='show';busy=true;$('midnight').hidden=false;
  $('finish').focus({preventScroll:true});
  await window.grandFinale();
  if(nav===run)await reveal();
}
async function reveal(){
  if(mode!=='show')return;
  mode='reward';++nav;window.endFinale?.();$('midnight').hidden=true;
  await surprise();
}
function home(){
  ++nav;night.inert=false;mode='outside';busy=false;
  document.body.classList.remove('finale');$('giftSlot').replaceChildren();
  $('enter').focus({preventScroll:true});
}
export function setupTour(){
  wire();
  $('enter').onclick=enter;
  $('finish').onclick=reveal;
  $('closeReward').onclick=$('home').onclick=()=>$('reward').close('done');
  $('reward').addEventListener('close',()=>{
    if($('reward').returnValue==='again'){
      $('reward').returnValue='';$('giftSlot').replaceChildren();celebrate();
    }else home();
  });
  $('replay').onclick=()=>$('reward').close('again');
}
