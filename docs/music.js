// Midnight on the Huangpu • original score. One MP3 carries the waltz and its coda.
(() => {
  const $=id=>document.getElementById(id);
  const media=$('waltz'), key='jade.music.muted';
  const targets=['.top-actions','body','#letter article','#hall','#puzzle .casket','#midnight','#reward .casket'];
  const controls=targets.map(sel=>{
    const parent=document.querySelector(sel),button=document.createElement('button');
    button.type='button';
    button.className='round music';
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 26 26" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M9 18V7l12-3v11M9 10l12-3"/><g fill="currentColor" stroke="none"><ellipse cx="6.05" cy="18.8" rx="3.9" ry="2.95" transform="rotate(-21 6 19)"/><ellipse cx="18.05" cy="15.8" rx="3.9" ry="2.95" transform="rotate(-21 18 16)"/></g><path class="quiet" d="M3.4 3.4l19.2 19.2"/></svg>';
    if(sel==='.top-actions')parent.prepend(button);
    else parent.append(button);
    button.addEventListener('click',toggle);
    return button;
  });
  const prefersStill=matchMedia('(prefers-reduced-motion: reduce)');
  let started=false, muted=false, away=false, failed=false;
  let ctx, buffer, loading, playing, fallback=false, mode='',cueTime=0;
  try{muted=localStorage.getItem(key)==='yes'}catch{}
  // Segment boundaries follow the recorded piano, cello, plucked strings and final flourish.
  //                 start    loopTo   gain
  const parts={castle:[0,64.91,.65],letter:[0,15.21,.51],hall:[15.23,64.91,.63],
    puzzle:[38.0,64.91,.48],fireworks:[65.97,74.47,.47],keepsake:[0,64.91,.52]};
  const enabled=()=>started&&!muted&&!document.hidden&&!away;
  function paint(){
    const state=failed?'retry':!enabled()?'off':
      fallback?media.paused?'loading':'playing':
      playing&&ctx?.state==='running'?'playing':'loading';
    for(const b of controls){
      b.dataset.sound=state;
      b.setAttribute('aria-pressed',String(state==='playing'||state==='loading'));
      const label=state==='retry'?'Retry music':state==='off'?'Play music':'Mute music';
      b.setAttribute('aria-label',label);
      b.title=label+' · Midnight on the Huangpu';
    }
  }
  function scene(){
    if(!$('midnight').hidden&&!prefersStill.matches)return 'fireworks';
    if($('reward').open)return 'keepsake';
    if($('puzzle').open)return 'puzzle';
    if(!$('hall').hidden)return 'hall';
    if($('letter').open)return 'letter';
    return 'castle';
  }
  function position(){
    const [start,end]=parts[mode];
    const at=mode==='fireworks'?start+(performance.now()-cueTime)/1000:start;
    return Math.min(end-.02,at);
  }
  function endVoice(tail){
    const previous=playing;
    if(!previous)return;
    playing=null;
    const t=ctx.currentTime, g=previous.bus.gain;
    if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);
    else{const level=g.value;g.cancelScheduledValues(t);g.setValueAtTime(level,t)}
    g.linearRampToValueAtTime(0,t+tail);
    previous.source.stop(t+tail+.015);
  }
  function render(){
    if(!enabled()||failed)return;
    const [,end,volume]=parts[mode];
    const coda=mode==='fireworks';
    if(fallback){
      media.volume=volume;
      if(media.readyState>=1)media.currentTime=position();
      if(media.paused)media.play().catch(()=>{if(enabled()&&media.paused)retry()});
      paint();return;
    }
    if(!buffer||ctx.state!=='running'||playing?.part===mode){paint();return}
    const from=playing?.part, t=ctx.currentTime;
    const fade=from==='fireworks' ? .18 : coda ? .38 : .72;
    endVoice(fade);
    const source=ctx.createBufferSource(),bus=ctx.createGain();
    source.buffer=buffer;source.loop=!coda;
    source.loopStart=0;source.loopEnd=end;
    source.connect(bus);bus.connect(ctx.destination);
    bus.gain.setValueAtTime(0,t);
    bus.gain.linearRampToValueAtTime(volume,t+(from?fade:.16));
    const voice=playing={source,bus,part:mode};
    source.onended=()=>{source.disconnect();bus.disconnect();if(playing===voice){playing=null;paint()}};
    const at=position();
    if(coda)source.start(t,at,Math.max(.01,end-at));
    else source.start(t,at);
    paint();
  }
  function follow(){
    const next=scene();
    if(next===mode)return;
    mode=next;cueTime=performance.now();
    if(enabled())render();
  }
  function retry(){
    if(muted)return;
    failed=true;
    if(ctx)endVoice(.05);
    paint();
  }
  function usePlayer(){
    fallback=true;
    if(!media.getAttribute('src')||media.error)media.src=media.dataset.src;
    render();
  }
  function start(){
    started=true;failed=false;
    if(!enabled()){paint();return}
    if(fallback){usePlayer();return}
    try{
      if(!ctx){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio){usePlayer();return}
        ctx=new Audio();
        ctx.onstatechange=()=>{if(ctx.state==='running'&&!fallback)render();paint()};
      }
      // Resume synchronously inside a gesture, before any network work.
      if(ctx.state!=='running')ctx.resume().then(render).catch(()=>{if(enabled())usePlayer()});
      if(!buffer&&!loading){
        loading=fetch(media.dataset.src).then(response=>{
          if(!response.ok)throw Error('Music file unavailable');
          return response.arrayBuffer();
        }).then(bytes=>ctx.decodeAudioData(bytes)).then(decoded=>{
          // Taper the letter loop at the quiet breath just before the cello.
          const cut=Math.floor(decoded.sampleRate*parts.letter[1]);
          const taper=Math.floor(decoded.sampleRate*.018);
          for(let c=0;c<decoded.numberOfChannels;c++){
            const pcm=decoded.getChannelData(c);
            for(let i=0;i<taper;i++){
              pcm[i]*=i/taper;
              pcm[cut-i-1]*=i/taper;
              pcm[cut+i]*=i/taper;
            }
          }
          buffer=decoded;
          if(!fallback)render();
        }).catch(()=>{if(enabled())usePlayer()}).finally(()=>loading=null);
      }
      render();
    }catch{usePlayer()}
    paint();
  }
  function toggle(){
    muted=started&&!muted&&!failed;
    try{localStorage.setItem(key,muted?'yes':'no')}catch{}
    if(muted){media.pause();endVoice(.12);paint()}
    else start();
  }
  function gesture(e){
    if(!e.isTrusted||muted||failed||e.target?.closest?.('.music'))return;
    if(e.type==='keydown'&&!['Enter',' ','ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return;
    if(!started||(!fallback&&ctx&&ctx.state!=='running'))start();
  }
  function visibility(){
    if(!started)return;
    if(!enabled()){
      media.pause();
      if(ctx?.state==='running')ctx.suspend().catch(()=>{});
    }else if(!failed){
      if(playing?.part==='fireworks')endVoice(.01);
      start();
    }
    paint();
  }
  media.addEventListener('playing',paint);
  media.addEventListener('loadedmetadata',()=>{if(fallback)media.currentTime=position()});
  media.addEventListener('timeupdate',()=>{
    if(!fallback||media.paused)return;
    const [,hi]=parts[mode];
    if(media.currentTime>=hi&&mode!=='fireworks')media.currentTime=0;
  });
  media.addEventListener('error',()=>{if(fallback&&enabled())retry()});
  const observer=new MutationObserver(follow);
  for(const id of ['letter','hall','puzzle','midnight','reward'])
    observer.observe($(id),{attributes:true,attributeFilter:['open','hidden']});
  for(const type of ['pointerup','click','keydown'])document.addEventListener(type,gesture,true);
  document.addEventListener('visibilitychange',visibility);
  addEventListener('pagehide',()=>{away=true;visibility()});
  addEventListener('pageshow',()=>{if(away){away=false;visibility()}});
  follow();paint();
})();
