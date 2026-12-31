import {create} from 'qrcode/lib/core/qrcode.js';

const $=s=>document.getElementById(s);
const rest=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const idHash='43df1b996eada6915ce210f3dcbb004d109da39abae67b82f84b76c73ba5ee4a';

// Only a one-way checksum is part of the static site. The private fragment
// never enters a request URL or a backend. Reject any substituted destination.
export async function invitation(hash) {
  const part=/^#yu=([A-Za-z0-9_-]{30,128})$/.exec(hash);
  if(!part||!globalThis.crypto?.subtle)return null;
  try {
    const bytes=Uint8Array.from(atob(part[1].replace(/-/g,'+').replace(/_/g,'/')),s=>s.charCodeAt(0));
    const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes);
    if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!==idHash)return null;
    return create([{mode:'byte',data:bytes}],{errorCorrectionLevel:'Q'}).modules;
  }catch{return null}
}
function asPNG(data){
  const c=document.createElement('canvas'),scale=16;
  c.width=c.height=(data.size+10)*scale;
  const paint=c.getContext('2d');
  paint.fillStyle='#fff';paint.fillRect(0,0,c.width,c.height);
  paint.fillStyle='#000';
  for(let i=0;i<data.size;i++)for(let j=0;j<data.size;j++)if(data.get(i,j))paint.fillRect((j+5)*scale,(i+5)*scale,scale,scale);
  return c.toDataURL('image/png');
}
export async function surprise() {
  const slot=$('giftSlot');
  slot.replaceChildren();
  const code=await invitation(location.hash);
  const message=(tag,txt)=>{const p=document.createElement(tag);p.textContent=txt;slot.append(p);return p};
  if(code){
    $('congrats').textContent='A New Year’s red envelope, with love.';
    const img=new Image();
    img.alt='Private Alipay transfer QR code';img.src=asPNG(code);
    slot.append(img);
    message('p','Scan with Alipay, or save the code and choose it from your album in Alipay Scan.');
    const save=message('a','Save QR code');save.href=img.src;save.download='For-Yu.png';
    message('small',Date.now()<Date.parse('2027-01-01T13:21:00+08:00')?'Please claim by January 1, 1:21 PM (China time). Availability is confirmed in Alipay.':'The stated claim time has passed. Please check Alipay for the transfer status.');
  }else{
    $('congrats').textContent='You found my heart.';
    message('p','Wherever the new year takes us, my favorite place is still beside you.');
    message('small',location.hash.startsWith('#yu=')?'Reopen the complete private invitation in an up-to-date browser over HTTPS.':'The red envelope is reserved for Yu. It opens only with the full private invitation from Paris.');
  }
  $('reward').showModal();$('reward').scrollTop=0;
}

const paths=[
  'M50 88C40 79 8 58 8 34C8 10 35 6 50 25C65 6 92 10 92 34C92 58 60 79 50 88Z',
  'M50 6C42 25 17 43 17 61C17 102 83 102 83 61C83 43 58 25 50 6Z',
  'M50 5L63 34L95 38L71 59L78 91L50 75L22 91L29 59L5 38L37 34Z',
  'M7 36L27 13H73L93 36L50 88Z'
];
const colors=[['#fff9f2','#ff89af','#fb245f','#850631'],['#f6ffff','#a8efed','#1aacc7','#072c72'],['#ffffe6','#ffdf81','#ee9328','#93421b'],['#fffcff','#e5aeff','#a757e8','#461886']];
function gem(kind,i) {
  const id='cut'+i,[a,b,c,d]=colors[kind];
  const facets=[
    'M9 25L32 22L49 35L69 20L93 27L70 34L62 60L50 86L38 60L26 34ZM12 50L38 60L50 35L62 60L89 50L51 89Z',
    'M50 6L39 53L20 68L50 80L80 66L60 53L50 6M39 53L50 80L60 53L50 38Z',
    'M50 5V50L95 38L63 34L50 50L78 91L71 59L50 50L22 91L50 75L50 50L5 38L29 59L50 50L37 34Z',
    'M27 13L37 36L50 13L64 36L74 13L93 36H7L50 88L37 36H64L50 88L93 36Z'
  ][kind];
  return `<svg aria-hidden="true" viewBox="0 0 100 100"><defs>
    <radialGradient id="${id}" cx=".38" cy=".26" r=".72"><stop stop-color="${a}"/><stop offset=".25" stop-color="${b}"/><stop offset=".66" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient>
    <clipPath id="${id}edge"><path d="${paths[kind]}"/></clipPath></defs>
    <path d="${paths[kind]}" fill="url(#${id})" stroke="#ffdf98" stroke-width="2.8" stroke-linejoin="round"/>
    <g clip-path="url(#${id}edge)">
      <path d="${facets}" fill="white" fill-opacity=".25" stroke="#fff4e2" stroke-opacity=".42" stroke-width="1.15"/>
      <path d="M18 30Q41 21 81 30L62 39L38 57Z" fill="white" opacity=".2"/>
      <path d="M7 45L50 87L90 50L53 69L40 57Z" fill="${d}" opacity=".28"/>
      <ellipse cx="39" cy="29" rx="10" ry="3" transform="rotate(-44 39 29)" fill="#fff" opacity=".65"/>
    </g>
    <path d="M64 14Q65 26 76 26Q65 26 64 38Q63 26 52 26Q63 26 64 14Z" fill="white"/>
    </svg>`;
}
const board=[3,0,2,0,1,0,1,2,3],lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8]];
const names=['Pink heart','Blue drop','Golden star','Purple diamond'];
const near=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1;
export function match(a,b){
  if(!near(a,b))return null;
  const after=board.slice();
  [after[a],after[b]]=[after[b],after[a]];
  return lines.find(row=>row.every(i=>after[i]===0))||null;
}
export function puzzle(onWin){
  const dialog=$('puzzle'), grid=$('jewels'),clue=$('clue'),prompt=clue.textContent;
  let choice=-1,locked=false,press,ignoreClick=0,fail=0;
  const buttons=board.map((kind,i)=>{
    const bt=document.createElement('button');bt.type='button';
    bt.setAttribute('aria-label',names[kind]+', row '+(Math.floor(i/3)+1)+', column '+(i%3+1));
    bt.onclick=e=>{if(e.detail&&performance.now()<ignoreClick)return;tap(i)};
    bt.onpointerdown=e=>{if(!locked){press=[i,e.clientX,e.clientY];bt.setPointerCapture(e.pointerId)}};
    bt.onpointercancel=()=>press=null;
    bt.onpointerup=e=>{
      if(!press||locked)return;
      const [start,x,y]=press;press=null;
      const dx=e.clientX-x,dy=e.clientY-y;
      if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
      const end=start+(Math.abs(dx)>Math.abs(dy)?Math.sign(dx):3*Math.sign(dy));
      ignoreClick=performance.now()+440;
      if(end>=0&&end<9&&near(start,end))swap(start,end);
    };
    grid.append(bt);return bt;
  });
  function select(i){
    choice=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  }
  function hint(){
    if(locked)return;
    select(-1);
    clue.textContent='Tap the top heart, then the blue drop just below it.';
    buttons.forEach((b,i)=>b.classList.toggle('lit',i===1||i===4));
  }
  function tap(i){
    if(locked)return;
    if(i===choice){select(-1);return}
    if(choice<0||!near(choice,i)){select(i);return}
    swap(choice,i);
  }
  async function swap(a,b){
    locked=true;select(-1);
    buttons.forEach(bt=>bt.classList.remove('lit'));
    const hits=match(a,b);
    const move=[a,b].map((i,index)=>{
      const src=buttons[i],dst=buttons[index?a:b];
      const x=dst.offsetLeft-src.offsetLeft,y=dst.offsetTop-src.offsetTop;
      return src.firstElementChild.animate([{transform:'translate(0,0)'},{transform:'translate('+x+'px,'+y+'px)'}],{duration:reduced()?1:245,easing:'ease-in-out',fill:'both',direction:hits?'normal':'alternate',iterations:hits?1:2});
    });
    await Promise.all(move.map(t=>t.finished));
    for(const t of move)t.cancel();
    if(!hits){
      clue.textContent='Almost! Bring the top heart down to the middle row.';locked=false;
      if(++fail>=2)hint();
      return;
    }
    buttons[a].innerHTML=gem(board[b],a);buttons[b].innerHTML=gem(board[a],b);
    clue.textContent='A perfect match! Look up at the sky.';
    hits.forEach((i,index)=>{
      const bt=buttons[i];bt.classList.add('lit');
      bt.firstChild.animate([{opacity:1,transform:'scale(1)'},{opacity:1,transform:'scale(1.22)'},{opacity:0,transform:'scale(.04)'}],{delay:reduced()?0:180+index*95,duration:reduced()?1:485,fill:'forwards'});
    });
    await rest(reduced()?280:1170);
    dialog.close();locked=false;onWin();
  }
  $('help').onclick=hint;
  $('closeGame').onclick=()=>{if(!locked)dialog.close()};
  dialog.oncancel=e=>{if(locked)e.preventDefault()};
  return ()=>{
    if(locked||dialog.open)return;
    clue.textContent=prompt;select(-1);fail=0;press=null;
    buttons.forEach((b,i)=>{b.classList.remove('lit');b.innerHTML=gem(board[i],i)});
    dialog.showModal();dialog.scrollTop=0;
  };
}
