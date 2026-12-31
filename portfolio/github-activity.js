(() => {
  const bar=document.querySelector('[data-github-activity]');
  if (!bar) return;
  const link=bar.querySelector('.activity-link'), name=bar.querySelector('.activity-name');
  const description=bar.querySelector('.activity-detail'), time=bar.querySelector('time');
  const reel=bar.querySelector('.activity-reel'), next=bar.querySelector('.activity-advance'), pause=bar.querySelector('.activity-pause');
  const label=bar.querySelector('.activity-label-text'), signal=bar.querySelector('.activity-signal');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), phone=matchMedia('(max-width:720px)');
  const profile='https://github.com/MAROKI01', INTERVAL=7000;
  let items=[], index=0, timer=0, sweeping=0, animation=null, transitioning=false;
  let paused=false, hovered=false, focused=false, onScreen=true, generation=0;
  const valid=x=>x&&typeof x.name==='string'&&typeof x.detail==='string'&&typeof x.action==='string'&&
    /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/[^\s]*)?$/.test(x.url)&&Number.isFinite(Date.parse(x.date));

  function visible(){return onScreen&&document.visibilityState==='visible'}
  function canRotate(){return items.length>1&&!paused&&!hovered&&!focused&&!reduced.matches&&visible()}
  function sync(){
    clearTimeout(timer);timer=0;
    bar.dataset.active=String(visible()&&items.length>0&&!paused&&!hovered&&!focused&&!reduced.matches);
    if(canRotate()&&!transitioning)timer=setTimeout(()=>advance(false),INTERVAL);
  }
  function pauseState(){
    pause.hidden=items.length<2||reduced.matches;
    pause.setAttribute('aria-pressed',String(paused));
    const text=paused?'Resume activity rotation':'Pause activity rotation';
    pause.setAttribute('aria-label',text);pause.title=text;
    sync();
  }
  function show(){
    const item=items[index];if(!item)return;
    name.textContent=item.name;
    description.textContent=' · '+item.action+(item.action==='Newly public'||item.action==='New repository'?'':' — '+item.detail);
    link.href=item.url;
    link.setAttribute('aria-label',item.name+' — '+item.action+': '+item.detail+'. View on GitHub');
    time.dateTime=item.date;
    time.textContent=new Intl.DateTimeFormat('en',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(item.date));
    time.hidden=false;next.hidden=items.length<2;pauseState();
  }
  function glow(){
    if(reduced.matches||!visible())return;
    clearTimeout(sweeping);bar.removeAttribute('data-sweep');
    // Restart the one-shot CSS animation without a synchronous layout read.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      bar.setAttribute('data-sweep','');sweeping=setTimeout(()=>bar.removeAttribute('data-sweep'),900);
    }));
  }
  async function advance(manual){
    if(transitioning||items.length<2||(!manual&&!canRotate()))return;
    clearTimeout(timer);timer=0;
    const target=(index+1)%items.length, version=++generation;
    if(reduced.matches||!reel.animate||!visible()){
      index=target;show();return;
    }
    transitioning=true;
    const distance=phone.matches?'80%':'115%';
    try{
      animation=reel.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(-'+distance+')',opacity:0}],{duration:170,easing:'cubic-bezier(.4,0,1,1)',fill:'both'});
      await animation.finished;if(version!==generation)return;
      // Link, date and text switch together only once the old label has left.
      index=target;animation.cancel();show();glow();
      animation=reel.animate([{transform:'translateY('+distance+')',opacity:0},{transform:'translateY(0)',opacity:1}],{duration:260,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'});
      await animation.finished;
    }catch{}finally{
      if(version===generation){animation?.cancel();animation=null;transitioning=false;sync()}
    }
  }
  function apply(data,fresh=false){
    const candidates=Array.isArray(data?.items)?data.items.filter(valid).slice(0,4):[];
    if(!candidates.length)return false;
    const current=items[index]?.url, same=JSON.stringify(candidates)===JSON.stringify(items);
    generation++;animation?.cancel();animation=null;transitioning=false;
    items=candidates;index=Math.max(0,items.findIndex(x=>x.url===current));
    label.textContent=fresh?'Live activity':'Latest activity';
    signal.title=fresh?'Public GitHub activity, refreshed periodically':'Recent verified GitHub activity';
    show();if(!same)glow();sync();return true;
  }
  next.addEventListener('click',()=>advance(true));
  pause.addEventListener('click',()=>{paused=!paused;pauseState()});
  bar.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;sync()}});
  bar.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovered=false;sync()}});
  bar.addEventListener('focusin',()=>{focused=true;sync()});
  bar.addEventListener('focusout',e=>{if(!bar.contains(e.relatedTarget)){focused=false;sync()}});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener?.('change',()=>{if(reduced.matches){generation++;animation?.cancel();animation=null;transitioning=false}pauseState()});
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{onScreen=entries[0]?.isIntersecting??false;sync()},{threshold:.05}).observe(bar);
  }
  // Only verified public GitHub activity; cache avoids repeated requests on navigation.
  const key='nt-public-github-activity-v1',TTL=30*60*1000;
  const load=async(url)=>{const res=await fetch(url,{signal:AbortSignal.timeout(11000)});if(!res.ok)throw Error('unavailable');return res.json();};
  (async()=>{
    try {
      const cached=JSON.parse(localStorage.getItem(key)||'null');
      if(cached&&Date.now()-Date.parse(cached.checkedAt)<TTL&&apply(cached,true))return;
    }catch{}
    try{const snapshot=await load('/github-activity.json');if(Date.now()-Date.parse(snapshot.checkedAt)<172800000)apply(snapshot)}catch{}
    try{
      const {getActivity}=await import('./github-activity-data.js');const live=await getActivity();
      if(apply(live,true)){try{localStorage.setItem(key,JSON.stringify(live))}catch{}}
      else if(!items.length)link.href=profile;
    }catch{}
  })();
})();
