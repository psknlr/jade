(() => {
  const el = id => document.getElementById(id);
  const letter=el('letter'), motion=el('motion');
  let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function displayMotion() {
    document.body.classList.toggle('paused',paused);
    motion.title=paused?'Resume the sky':'Pause the sky';
    motion.setAttribute('aria-label',motion.title);
    window.setSkyMotion?.(!paused);
  }
  displayMotion();
  motion.onclick=()=>{paused=!paused;displayMotion()};
  el('read').onclick=()=>letter.showModal();
  el('close').onclick=()=>letter.close();
  letter.onclick=e=>{if(e.target===letter)letter.close()};
  function light(){
    if(paused && !matchMedia('(prefers-reduced-motion: reduce)').matches){paused=false;displayMotion()}
    window.celebrate?.();
  }
  el('wish').onclick=()=>{letter.close();el('enter').click()};
  el('fire').onclick=light;
  const expand=el('enlarge');
  function enlarge(){
    const open=document.body.classList.toggle('enlarged');
    expand.title=open?'Exit expanded view':'Expand castle';
    expand.setAttribute('aria-label',expand.title);
    for(const s of ['header','.greeting','footer'])document.querySelector(s).inert=open;
    window.dispatchEvent(new Event('resize'));
  }
  expand.onclick=enlarge;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!letter.open&&document.body.classList.contains('enlarged'))enlarge()
  });
})();
