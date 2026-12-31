(() => {
  const bar = document.querySelector('[data-github-activity]');
  if (!bar) return;
  const link=bar.querySelector('.activity-link'), name=bar.querySelector('.activity-name');
  const description=bar.querySelector('.activity-detail'), time=bar.querySelector('time');
  const summary=bar.querySelector('.activity-summary'), next=bar.querySelector('button');
  const profile='https://github.com/MAROKI01';
  let items=[], index=0;
  const valid = x => x && typeof x.name==='string' && typeof x.detail==='string' &&
    typeof x.action==='string' && /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/[^\s]*)?$/.test(x.url) &&
    Number.isFinite(Date.parse(x.date));

  function show(animate=false) {
    const item=items[index];
    if (!item) return;
    name.textContent=item.name;
    description.textContent=' · '+item.action+(item.action==='Newly public'||item.action==='New repository'?'':' — '+item.detail);
    link.href=item.url;
    link.setAttribute('aria-label', item.name+' — '+item.action+': '+item.detail+'. View on GitHub');
    time.dateTime=item.date;
    time.textContent=new Intl.DateTimeFormat('en',{month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(item.date));
    time.hidden=false;
    next.hidden=items.length<2;
    if (animate) {
      summary.removeAttribute('data-enter');
      requestAnimationFrame(()=>summary.setAttribute('data-enter',''));
    }
  }
  function apply(data) {
    const candidates=Array.isArray(data?.items)?data.items.filter(valid).slice(0,4):[];
    if (!candidates.length) return false;
    items=candidates;index=0;show(true);return true;
  }
  next.addEventListener('click',()=>{if(items.length>1){index=(index+1)%items.length;show(true);}});
  // Cached public data refresh never delays hero rendering or requires credentials.
  const key='nt-public-github-activity-v1', TTL=30*60*1000;
  const load=async(url)=>{const res=await fetch(url,{signal:AbortSignal.timeout(11000)});if(!res.ok)throw Error('unavailable');return res.json();};
  (async()=>{
    try {
      const cached=JSON.parse(localStorage.getItem(key)||'null');
      if(cached && Date.now()-Date.parse(cached.checkedAt)<TTL && apply(cached))return;
    } catch {}
    try { const snapshot=await load('/github-activity.json');if(Date.now()-Date.parse(snapshot.checkedAt)<172800000)apply(snapshot); } catch {}
    try {
      const {getActivity}=await import('./github-activity-data.js');
      const live=await getActivity();
      if(apply(live)) {try{localStorage.setItem(key,JSON.stringify(live));}catch{}}
      else if(!items.length)link.href=profile;
    } catch { /* verified short-lived snapshot or neutral GitHub profile link remains usable */ }
  })();
})();
