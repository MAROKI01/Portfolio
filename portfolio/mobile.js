'use strict';
(()=>{
 const mobile=matchMedia('(max-width:720px)'),dock=document.querySelector('.mobile-app-dock');
 if(!dock)return;
 const links=[...dock.querySelectorAll('[data-mobile-route]')],home=document.body.classList.contains('home-page');
 const gallery=document.querySelector('[data-gallery-view]'),work=links.find(a=>a.dataset.mobileRoute==='work');
 let raf=0,active='',baseHeight=innerHeight;
 function update(){
  raf=0;if(!mobile.matches)return;
  let next=home?'home':'work';
  if(home){
   for(const key of ['work','about','contact']){const el=document.getElementById(key);if(el&&el.getBoundingClientRect().top<innerHeight*.43)next=key}
  }else if(scrollY>32&&document.getElementById('contact')?.getBoundingClientRect().top<innerHeight*.40)next='contact';
  if(scrollY>32&&scrollY+innerHeight>=document.documentElement.scrollHeight-24)next='contact';
  if(gallery&&work)work.href=gallery.dataset.current+'.html';
  if(active!==next){active=next;dock.dataset.mobileActive=next;links.forEach(a=>{if(a.dataset.mobileRoute===next)a.setAttribute('aria-current',home?'location':'page');else a.removeAttribute('aria-current')})}
 }
 function schedule(){if(mobile.matches&&!raf)raf=requestAnimationFrame(update)}
 addEventListener('scroll',schedule,{passive:true});addEventListener('hashchange',schedule);addEventListener('popstate',schedule);
 addEventListener('resize',schedule,{passive:true});mobile.addEventListener('change',()=>{active='';schedule()});
 if(gallery)new MutationObserver(schedule).observe(gallery,{attributes:true,attributeFilter:['data-current']});
 function keyboard(){
  if(!mobile.matches)return;const focus=document.activeElement,editing=focus?.matches('input,textarea,[contenteditable=true]');
  const height=window.visualViewport?.height??innerHeight;
  if(!editing)baseHeight=Math.max(innerHeight,height);
  dock.dataset.keyboard=String(!!editing&&baseHeight-height>150);
 }
 window.visualViewport?.addEventListener('resize',keyboard,{passive:true});document.addEventListener('focusin',keyboard);document.addEventListener('focusout',()=>{dock.dataset.keyboard='false'});
 document.querySelectorAll('.toc nav').forEach(nav=>{
  new MutationObserver(()=>{
   if(!mobile.matches)return;
   const a=nav.querySelector('[aria-current=location]');if(!a)return;
   const r=a.getBoundingClientRect(),n=nav.getBoundingClientRect();
   if(r.left<n.left||r.right>n.right)nav.scrollLeft+=r.left-n.left-(nav.clientWidth-r.width)/2;
  }).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']});
 });
 // A sheet can be dismissed by dragging its own header down, never by trapping page scroll.
 const viewer=document.getElementById('viewer'),handle=viewer?.querySelector('.viewer-head');let start=null;
 handle?.addEventListener('touchstart',e=>{if(!mobile.matches||e.touches.length!==1||e.target.closest('button'))return;const t=e.touches[0];start={x:t.clientX,y:t.clientY}},{passive:true});
 handle?.addEventListener('touchend',e=>{if(!start||!e.changedTouches.length)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(dy>64&&dy>Math.abs(dx)*1.5)viewer.close()},{passive:true});
 handle?.addEventListener('touchcancel',()=>{start=null},{passive:true});
 update();
})();

// Phone-specific journey controller. Leave the original About timeline untouched
// on desktop and visible as a natural-scrolling fallback without JavaScript.
(()=>{
 const mobile=matchMedia('(max-width:720px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const about=document.getElementById('about'),root=about?.querySelector('.mobile-journey');
 if(!root)return;
 const tabs=[...root.querySelectorAll('[data-journey-tab]')],panels=[...root.querySelectorAll('[data-journey-panel]')];
 const prev=root.querySelector('[data-journey-prev]'),next=root.querySelector('[data-journey-next]'),stage=root.querySelector('.journey-panels'),slot=root.querySelector('.journey-map-slot');
 let selected=0,mounted=false,map=null,touch=null;
 const keys=tabs.map(t=>t.dataset.journeyTab);
 const clamp=i=>Math.max(0,Math.min(tabs.length-1,i));
 function installMap(){
  const original=about.querySelector('.cinema-track .cinema-map svg');if(!original)return;
  map=original.cloneNode(true);
  // The same authored map is reused, with a separate ID namespace.
  const ids=new Map([...map.querySelectorAll('[id]')].map(el=>[el.id,'phone-'+el.id]));
  map.querySelectorAll('*').forEach(el=>{
   for(const name of el.getAttributeNames()){
    let value=el.getAttribute(name);if(name==='id'){el.setAttribute(name,ids.get(value));continue}
    ids.forEach((newId,oldId)=>{value=value.replaceAll('url(#'+oldId+')','url(#'+newId+')');if(value==='#'+oldId)value='#'+newId});
    if(value!==el.getAttribute(name))el.setAttribute(name,value);
   }
  });
  map.setAttribute('viewBox','111 84 440 300');
  map.querySelector('[data-cinema-camera]')?.removeAttribute('transform');map.querySelectorAll('[data-cinema-node]').forEach(el=>el.removeAttribute('style'));
  slot.append(map);
 }
 function render(index,animate=true){
  index=clamp(index);const direction=index>=selected?1:-1,changed=index!==selected;selected=index;const key=keys[index];
  root.dataset.journeyActive=key;root.querySelector('[data-journey-map-label]').textContent=tabs[index].querySelector('strong').textContent;
  tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1});
  panels.forEach((panel,i)=>{panel.hidden=i!==index;panel.removeAttribute('data-entered');if(i===index&&changed&&animate&&!reduce.matches){panel.style.setProperty('--journey-shift',(direction*17)+'px');panel.dataset.entered='true'}});
  prev.disabled=index===0;next.disabled=index===tabs.length-1;
  if(map){
   map.querySelectorAll('[data-cinema-node]').forEach(node=>node.dataset.active=String(node.dataset.cinemaNode===key));
   map.querySelectorAll('[data-cinema-route]').forEach(route=>route.style.strokeDashoffset=keys.indexOf(route.dataset.cinemaRoute)<=index?'0':'1');
   const node=map.querySelector('[data-cinema-node="'+key+'"]'),spot=map.querySelector('[data-cinema-spotlight]');
   const xy=node?.getAttribute('transform')?.match(/translate\(([-\d.]+)\s+([-\d.]+)\)/);
   if(spot&&xy){spot.setAttribute('cx',xy[1]);spot.setAttribute('cy',xy[2]);spot.setAttribute('opacity','.9')}
  }
 }
 function configure(){
  if(!mobile.matches){about.dataset.mobileJourney='false';about.setAttribute('aria-labelledby','personal-story-heading');return}
  if(!mounted){
   installMap();mounted=true;
   if('IntersectionObserver' in window&&!reduce.matches){
    const intro=root.querySelector('.journey-intro');
    const observer=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){intro.dataset.entered='true';observer.disconnect()}},{threshold:.17});
    observer.observe(intro);
   }
   tabs.forEach((tab,index)=>{tab.addEventListener('click',()=>render(index));tab.addEventListener('keydown',e=>{
    let target=null;if(e.key==='ArrowRight')target=clamp(index+1);if(e.key==='ArrowLeft')target=clamp(index-1);if(e.key==='Home')target=0;if(e.key==='End')target=tabs.length-1;
    if(target!==null){e.preventDefault();render(target);tabs[target].focus()}
   })});
   prev.addEventListener('click',()=>render(selected-1));next.addEventListener('click',()=>render(selected+1));
   stage.addEventListener('touchstart',e=>{if(e.touches.length!==1)return;const p=e.touches[0];touch={x:p.clientX,y:p.clientY}},{passive:true});
   stage.addEventListener('touchend',e=>{if(!touch||!e.changedTouches.length)return;const p=e.changedTouches[0],dx=p.clientX-touch.x,dy=p.clientY-touch.y;touch=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)render(selected+(dx<0?1:-1))},{passive:true});
   stage.addEventListener('touchcancel',()=>touch=null,{passive:true});
  }
  render(selected,false);about.dataset.mobileJourney='true';about.setAttribute('aria-labelledby','mobile-journey-heading');
 }
 mobile.addEventListener('change',configure);configure();
})();

// Re-selecting the current Work tab behaves like an app instead of refreshing
// the library and discarding the user's search/filter.
(()=>{
 const dock=document.querySelector('.mobile-app-dock'),gallery=document.querySelector('[data-gallery-view]'),mobile=matchMedia('(max-width:720px)');
 if(!dock||!gallery)return;
 dock.querySelector('[data-mobile-route="work"]')?.addEventListener('click',e=>{
  if(!mobile.matches||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 });
})();
