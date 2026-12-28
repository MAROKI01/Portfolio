'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!reduce.matches&&'IntersectionObserver'in window){const obs=new IntersectionObserver(es=>es.forEach(o=>{if(o.isIntersecting){o.target.classList.add('entered');obs.unobserve(o.target)}}),{threshold:.08});$$('.reveal').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)obs.observe(el)});}
// Editorial motion for static content. One observer, short one-shot animations.
// The hero, About cinema, CTA scrub, carousel and gallery title ripple remain independent.
const editorialMotion=(()=>{
 const groups=new Map(),states=new WeakMap();
 const disabled={resetWithin(){},revealWithin(){},finishWithin(){}};
 if(!('IntersectionObserver' in window)||reduce.matches)return disabled;
 const visible=el=>!el.closest('[hidden],[data-inactive],[aria-hidden="true"]')&&el.getClientRects().length>0;
 const inView=el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight*.94};
 const set=(group,next)=>{group.state=next;group.nodes.forEach(el=>el.dataset.editorialState=next)};
 const finish=group=>{observer.unobserve(group.box);set(group,'done')};
 const show=(group,animate=true)=>{
  if(group.state!=='pending')return;
  observer.unobserve(group.box);
  if(!animate||reduce.matches){set(group,'done');return}
  set(group,'entered');
  // Remove all temporary transforms/clips after the last staggered animation.
  const serial=++group.serial;setTimeout(()=>{if(group.serial===serial&&group.state==='entered')set(group,'done')},1050);
 };
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{const group=groups.get(entry.target);if(!group||!entry.isIntersecting||!visible(group.anchor))return;show(group)});
 },{threshold:.02,rootMargin:'0px 0px -6% 0px'});
 function add(box,title,copy,eyebrow=[]){
  const all=[title,...eyebrow,...copy].filter(Boolean).filter(el=>!states.has(el));
  if(!all.length)return;
  const anchor=title&&all.includes(title)?title:all[0];const group={box,anchor,nodes:all,state:'pending',serial:0};
  all.forEach(el=>{states.set(el,group);el.dataset.editorial=el===title?'title':'copy';const n=eyebrow.includes(el)?0:Math.max(1,copy.indexOf(el)+1);
   el.style.setProperty('--editorial-delay',el===title||eyebrow.includes(el)?'0ms':Math.min(n*85,255)+'ms');
  });
  groups.set(box,group);set(group,'pending');observer.observe(box);
 }
 function each(selector,head=':scope > :is(h1,h2,h3)',copy=':scope > p',eyebrow=null){
  $$(selector).forEach(box=>{const title=box.querySelector(head);let paragraphs=Array.from(box.querySelectorAll(copy));
   const pre=eyebrow?Array.from(box.querySelectorAll(eyebrow)):[];paragraphs=paragraphs.filter(el=>!pre.includes(el));
   add(box,title,paragraphs,pre);
  });
 }
 each('.selected-header .section-head>div,.gateway-heading,.toolkit-head>div,.experience-intro');
 each('.gateway-copy>div',undefined,':scope > .gateway-detail',':scope > .gateway-count');
 each('.experience-row>div:last-child',undefined,':scope > p:not(.experience-context)',':scope > .experience-context');
 each('.showcase-copy',undefined,':scope > .showcase-problem,:scope > dl,:scope > .showcase-stack',':scope > .showcase-category');
 // Gallery switching owns the selected-title FLIP/ripple; don't transform it.
 each('.project-row','.row-title > h2',':scope > div:not(.row-title) > p', '.row-title > .meta');
 each('.case-head',undefined,':scope > .case-dek,:scope > .stack',':scope > .meta');
 each('.case-quick > div:not(.case-quick-actions)',':scope > strong',':scope > p',':scope > span');
 each('.case-block',undefined,':scope > p');
 each('.story-step',undefined,':scope > p',':scope > .step-id');
 each('.nabra-evidence,.nabra-example',undefined,':scope > p');
 each('.contact-box>div:first-child');
 $$('.footer-wordmark').forEach(box=>add(box,box,[]));
 // About is already a cinematic sequence on desktop; its static mobile
 // fallback uses the same reveal without interfering with chapter transitions.
 if(matchMedia('(max-width:800px)').matches)each('.cinema-copy',undefined,':scope > p:not(.cinema-kicker):not(.cinema-scroll-hint)',':scope > .cinema-kicker');
 // If an anchor is jumped to by keyboard, eliminate any concealed focused text.
 document.addEventListener('focusin',event=>{for(const g of groups.values())if(g.box.contains(event.target)&&g.state==='pending')finish(g)});
 reduce.addEventListener('change',()=>{if(reduce.matches)for(const g of groups.values())finish(g)});
 const contained=(root,g)=>root===g.box||root.contains(g.box);
 return {
  resetWithin(root){if(reduce.matches)return;for(const g of groups.values())if(contained(root,g)){++g.serial;set(g,'pending');observer.observe(g.box)}},
  revealWithin(root){for(const g of groups.values())if(contained(root,g)&&visible(g.anchor)&&inView(g.box))show(g)},
  finishWithin(root){for(const g of groups.values())if(contained(root,g))finish(g)}
 };
})();
// Keep the shared gallery shell in place; both categories are rendered locally.
(()=>{
 const view=$('[data-gallery-view]'),search=$('#project-search'),discipline=$('#project-filter');if(!view||!search)return;
 const selector=view.querySelector('[data-gallery-switch]'),title=view.querySelector('[data-gallery-title]'),total=view.querySelector('[data-gallery-count]'),count=$('#result-count'),empty=$('#no-projects'),ripple=view.querySelector('[data-gallery-ripple]'),waves=[...ripple.querySelectorAll('.gallery-ripple-wave')];
 const links=Array.from(selector.querySelectorAll('[data-gallery-category]')),panels=Array.from(view.querySelectorAll('[data-gallery-panel]'));
 const names={'ai-data':'AI & Data',software:'Software Engineering'};
 const mobileLibrary=matchMedia('(max-width:720px)'),chips=view.querySelector('[data-mobile-filters]');
 let current=view.dataset.current,target=current,epoch=0,animations=[];
 const normalize=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'');
 const panel=()=>panels.find(p=>p.dataset.galleryPanel===current);
 function filterOptions(){
  if(!discipline)return;
  const values=[...new Set([...panel().querySelectorAll('[data-project-filter]')].map(row=>row.dataset.projectFilter))].sort();
  const selected=discipline.value;discipline.replaceChildren(new Option('All disciplines',''),...values.map(value=>new Option(value,value)));
  if(values.includes(selected))discipline.value=selected;
  if(chips){chips.replaceChildren(...['',...values].map(value=>{const button=document.createElement('button');button.type='button';button.textContent=value||'All';button.dataset.discipline=value;button.setAttribute('aria-pressed',String(discipline.value===value));button.addEventListener('click',()=>{discipline.value=value;filter()});return button}));view.dataset.mobileEnhanced='true'}

 }
 function filter(){const terms=normalize(search.value.trim()).split(/\s+/).filter(Boolean);let n=0;
  panel().querySelectorAll('.project-row').forEach(row=>{const ok=terms.every(t=>normalize(row.dataset.search).includes(t))&&(!discipline?.value||discipline.value===row.dataset.projectFilter);row.hidden=!ok;if(ok)n++});
  count.textContent=n+' '+(n===1?'project':'projects');empty.hidden=n!==0;
  chips?.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.discipline===discipline.value)));
 }
 function paintSelection(next){selector.dataset.selected=next;links.forEach(a=>{if(a.dataset.galleryCategory===next)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});}
 function render(next){const focused=document.activeElement;if(panel().contains(focused))links.find(a=>a.dataset.galleryCategory===next)?.focus({preventScroll:true});
  current=next;paintSelection(next);view.dataset.current=next;panels.forEach(p=>p.hidden=p.dataset.galleryPanel!==next);
  title.textContent=names[next];document.title=names[next]+' — Noureddine Tahadout';
  total.textContent=panel().querySelectorAll('.project-row').length+' projects and studies';filterOptions();filter();
 }
 function stop(){animations.forEach(a=>a.cancel());animations=[];ripple.removeAttribute('data-active');selector.removeAttribute('data-switching')}
 const animate=(el,keyframes,options)=>{const a=el.animate(keyframes,options);animations.push(a);return a};
 async function switchTo(next,push){
  if(!Object.hasOwn(names,next)||next===target)return;
  if(push){try{history.pushState({gallery:next},'',links.find(a=>a.dataset.galleryCategory===next).href)}catch{location.assign(links.find(a=>a.dataset.galleryCategory===next).href);return}}
  // FLIP: capture current on-screen rectangles (including a partially played
  // morph), update the final layout once, then animate only transforms.
  const words=links.map(a=>a.querySelector('.chapter-word')),meta=links.map(a=>a.querySelector('.chapter-meta'));
  const moving=[...words,...meta],before=moving.map(el=>el.getBoundingClientRect());
  const version=++epoch;stop();target=next;
  if(current===next)return;
  render(next);
  if(reduce.matches||!waves[0].animate)return;
  if(mobileLibrary.matches){
   // Phone selector uses native-weight segmented controls and a short slide.
   const direction=next==='software'?1:-1;
   const rows=[...panel().querySelectorAll('.project-row:not([hidden])')].filter(el=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).slice(0,3);
   rows.forEach((el,i)=>{editorialMotion.finishWithin(el);animate(el,[{opacity:.25,transform:'translate3d('+(direction*18)+'px,0,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:280,delay:i*35,easing:'cubic-bezier(.22,.75,.22,1)',fill:'both'})});
   await Promise.allSettled(animations.map(a=>a.finished));if(version===epoch)stop();return;
  }
  const after=moving.map(el=>el.getBoundingClientRect());
  moving.forEach((el,i)=>{
   const first=before[i],last=after[i],word=i<words.length;
   const dx=first.left-last.left,dy=first.top-last.top;
   const sx=word?first.width/Math.max(1,last.width):1,sy=word?first.height/Math.max(1,last.height):1;
   if(Math.abs(dx)+Math.abs(dy)+Math.abs(sx-1)+Math.abs(sy-1)<.05)return;
   animate(el,[
    {transformOrigin:'left top',transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+sx+','+sy+')'},
    {transformOrigin:'left top',transform:'translate3d(0,0,0) scale(1)'}
   ],{duration:430,easing:'cubic-bezier(.22,.75,.22,1)',fill:'both'});
  });
  const clicked=links.find(a=>a.dataset.galleryCategory===next).querySelector('.chapter-word');
  const source=after[words.indexOf(clicked)];
  ripple.dataset.active='true';selector.dataset.switching='true';
  // Two lightweight, composited orange waves originate at the selected title.
  // The furthest corner determines their reach; no fullscreen repaint loop.
  const originX=Math.min(innerWidth,Math.max(0,source.left+source.width/2)),originY=Math.min(innerHeight,Math.max(0,source.top+source.height/2));
  ripple.style.setProperty('--ripple-x',originX+'px');ripple.style.setProperty('--ripple-y',originY+'px');
  const reach=Math.hypot(Math.max(originX,innerWidth-originX),Math.max(originY,innerHeight-originY));
  const waveWidth=waves[0].offsetWidth||300,expansion=Math.max(1,reach/(waveWidth*.40));
  waves.forEach((wave,i)=>animate(wave,[
   {transform:'translate3d(-50%,-50%,0) scale(.045)',opacity:0},
   {transform:'translate3d(-50%,-50%,0) scale('+(expansion*.16)+')',opacity:i===0?.95:.56,offset:.17},
   {transform:'translate3d(-50%,-50%,0) scale('+(expansion*.76)+')',opacity:i===0?.8:.34,offset:.65},
   {transform:'translate3d(-50%,-50%,0) scale('+expansion+')',opacity:0}
  ],{duration:650-i*80,delay:i*105,easing:'linear',fill:'both'}));
  // Reveal rows in the path of the expanding wave. Only animate what is visible.
  const rows=[...panel().querySelectorAll('.project-row:not([hidden])')];
  const visibleRows=rows.map(el=>({el,rect:el.getBoundingClientRect()})).filter(({rect})=>rect.bottom>0&&rect.top<innerHeight+70).slice(0,5);
  visibleRows.forEach(({el,rect},i)=>{
   editorialMotion.finishWithin(el); // visible rows are already being animated by the ripple
   const rowX=Math.max(rect.left,Math.min(rect.right,originX)),rowY=Math.max(rect.top,Math.min(rect.bottom,originY));
   const distance=Math.hypot(rowX-originX,rowY-originY),delay=Math.min(295,Math.max(35,Math.round(distance/Math.max(1,reach)*530))+i*18);
   animate(el,[{opacity:.20,transform:'translate3d(0,12px,0)'},{opacity:1,transform:'translate3d(0,0,0)'}],{duration:280,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'both'});
  });
  await Promise.allSettled(animations.map(a=>a.finished));if(version===epoch)stop();
 }
 links.forEach(a=>a.addEventListener('click',event=>{if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.defaultPrevented)return;event.preventDefault();switchTo(a.dataset.galleryCategory,true)}));
 addEventListener('popstate',()=>{const key=links.find(a=>new URL(a.href).pathname===location.pathname)?.dataset.galleryCategory;if(key)switchTo(key,false)});
 search.addEventListener('input',filter);discipline?.addEventListener('change',filter);filterOptions();filter();selector.dataset.enhanced='true';
 reduce.addEventListener('change',()=>{if(reduce.matches){++epoch;stop();if(current!==target)render(target)}});
})();
const btn=$('#copy-email');if(btn){let timer;btn.addEventListener('click',async()=>{const status=$('.copy-status');clearTimeout(timer);try{await navigator.clipboard.writeText('ntahadout@gmail.com');btn.dataset.copied='true';status.textContent='Email address copied.'}catch{status.textContent='Copy unavailable. Select the email address above.'}timer=setTimeout(()=>{btn.dataset.copied='false';status.textContent=''},2200)})}
const toc=$$('.toc nav a');if(toc.length){
 const sections=toc.map(a=>document.querySelector(a.getAttribute('href')));let raf=0,active=-1;
 const apply=i=>{if(i<0||i===active)return;active=i;toc.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})};
 const update=()=>{raf=0;let next=0;const top=Math.max(240,Math.min(innerHeight*.42,320));sections.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<=top)next=i});apply(next)};
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};
 toc.forEach((a,i)=>a.addEventListener('click',()=>apply(i)));
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('hashchange',schedule);update()
}
const viewer=$('#viewer'),img=$('#viewer-img'),caption=$('#viewer-caption');let opener=null;$$('.gallery-btn').forEach(b=>b.addEventListener('click',()=>{opener=b;img.src=b.dataset.src;img.alt=b.dataset.caption;caption.textContent=b.dataset.caption;viewer.showModal();viewer.querySelector('.close').focus()}));viewer?.querySelector('.close')?.addEventListener('click',()=>viewer.close());viewer?.addEventListener('close',()=>{img.removeAttribute('src');opener?.focus();opener=null});viewer?.addEventListener('click',e=>{if(e.target!==viewer)return;const r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()});

// Cursor-adjacent project previews: authentic capture where available, labelled artwork otherwise.
(()=>{
 const view=$('[data-gallery-view]'),float=view?.querySelector('[data-hover-preview]');if(!float)return;
 const previewImg=float.querySelector('img'),captionTitle=float.querySelector('strong'),captionKind=float.querySelector('figcaption span');
 const fine=matchMedia('(hover: hover) and (pointer: fine)');
 let row=null,token=0,raf=0,x=0,y=0,w=300,h=240,px=null,py=null,lastFrame=0;
 let blocked=false,lastPointer=null,resetPointer=null;
 const root=document.documentElement;
 const modalOpen=()=>viewer?.open||root.classList.contains('project-drawer-open');
 function hide(){++token;if(row)row.removeAttribute('data-preview-hover');row=null;px=py=null;lastFrame=0;float.removeAttribute('data-visible');if(raf){cancelAnimationFrame(raf);raf=0}}
 // A modal can suppress pointerleave, and the browser can restore a stale hover on close/back.
 // Require real pointer movement before reactivating the row after a project opens or closes.
 function reset(){hide();blocked=true;resetPointer=lastPointer&&[...lastPointer]}
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  lastPointer=[e.clientX,e.clientY];
  if(blocked&&!modalOpen()&&(!resetPointer||e.clientX!==resetPointer[0]||e.clientY!==resetPointer[1]))blocked=false;
 },{capture:true,passive:true});
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')lastPointer=[e.clientX,e.clientY];
  root.setAttribute('data-gallery-pointer','');
 },{capture:true,passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Tab'||(!modalOpen()&&(e.key==='Enter'||e.key===' ')))root.removeAttribute('data-gallery-pointer')},true);
 // Capture must precede the drawer's stopImmediatePropagation click handler.
 view.addEventListener('click',e=>{if(e.target.closest('.project-row'))reset()},true);
 document.addEventListener('close',e=>{if(e.target===viewer||e.target.id==='project-detail-drawer')reset()},true);
 addEventListener('pagehide',reset);
 addEventListener('pageshow',reset);
 addEventListener('blur',reset);
 function position(now=0){raf=0;const margin=15,gap=26;
  let left=x+gap;if(left+w>innerWidth-margin)left=x-gap-w;
  let top=y+gap;if(top+h>innerHeight-margin)top=y-gap-h;
  const tx=Math.max(margin,Math.min(innerWidth-w-margin,left)),ty=Math.max(margin,Math.min(innerHeight-h-margin,top));
  if(px===null||reduce.matches){px=tx;py=ty}else{
   const elapsed=lastFrame?Math.min(50,now-lastFrame):16.7,amount=1-Math.exp(-elapsed/52);
   px+=(tx-px)*amount;py+=(ty-py)*amount;
  }
  lastFrame=now;float.style.setProperty('--peek-x',px.toFixed(2)+'px');float.style.setProperty('--peek-y',py.toFixed(2)+'px');
  if(!reduce.matches&&(Math.abs(px-tx)>.5||Math.abs(py-ty)>.5))raf=requestAnimationFrame(position);
 }
 function move(e){x=e.clientX;y=e.clientY;if(!raf&&float.dataset.visible==='true')raf=requestAnimationFrame(position)}
 function show(next,e){
  if(blocked||modalOpen()||innerWidth<=720||!fine.matches||e.pointerType==='touch'||next.closest('[hidden]')||view.querySelector('[data-gallery-ripple][data-active]'))return;
  x=e.clientX;y=e.clientY;if(row===next){move(e);return}
  const version=++token;if(raf){cancelAnimationFrame(raf);raf=0}if(row)row.removeAttribute('data-preview-hover');row=next;next.setAttribute('data-preview-hover','');px=py=null;lastFrame=0;float.removeAttribute('data-visible');
  captionTitle.textContent=next.dataset.previewTitle;captionKind.textContent=next.dataset.previewKind;
  previewImg.src=next.dataset.previewSrc;
  previewImg.decode().catch(()=>{}).then(()=>{
   if(version!==token||row!==next||blocked||modalOpen()||!previewImg.naturalWidth)return;
   const ratio=previewImg.naturalWidth/previewImg.naturalHeight;
   float.style.setProperty('--peek-width',Math.round(Math.min(320,218*ratio,innerWidth-30))+'px');
   previewImg.style.aspectRatio=ratio;const bounds=float.getBoundingClientRect();w=bounds.width;h=bounds.height;position();float.dataset.visible='true';
  });
 }
 view.querySelectorAll('.project-row').forEach(el=>{
  el.addEventListener('pointerenter',e=>show(el,e));
  el.addEventListener('pointermove',e=>{if(row!==el)show(el,e);else move(e)},{passive:true});
  el.addEventListener('pointerleave',()=>{if(row===el)hide()});
  const btn=el.querySelector('[data-preview-open]');
  const openPreview=e=>{hide();opener=e.currentTarget;img.src=el.dataset.previewSrc;img.alt=el.dataset.previewCaption;caption.textContent=el.dataset.previewKind+' · '+el.dataset.previewCaption;viewer.showModal();viewer.querySelector('.close').focus()};btn.addEventListener('click',openPreview);el.querySelector('[data-mobile-cover-open]')?.addEventListener('click',openPreview);
 });
 view.querySelector('[data-gallery-switch]').addEventListener('click',hide);
 view.querySelector('#project-search').addEventListener('input',hide);view.querySelector('#project-filter')?.addEventListener('change',hide);
 addEventListener('popstate',reset);
 addEventListener('scroll',hide,{passive:true});addEventListener('resize',hide,{passive:true});
 fine.addEventListener('change',hide);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
})();
// An artwork can be enlarged without loading an independent animation framework.
(()=>{
 const figure=$('.project-case-art'),photo=figure?.querySelector('img');if(!photo)return;
 const button=document.createElement('button');button.type='button';button.className='case-art-enlarge';button.textContent='Enlarge illustration';
 button.addEventListener('click',()=>{opener=button;img.src=photo.getAttribute('src');img.alt=photo.alt;caption.textContent=photo.alt;viewer.showModal();viewer.querySelector('.close').focus()});
 figure.append(button);
})();
// Original motion interactions. No proprietary source or paid package.
(()=>{
 const nav=$('.signature-nav'),menu=$('.work-menu'),trigger=menu?.querySelector('summary');
 if(nav&&menu){
  const home=location.pathname.endsWith('/')||location.pathname.endsWith('/index.html');
  const head=nav.closest('.site-head'), shell=head?.querySelector('.head-inner');
  const entries=Array.from(nav.querySelectorAll('[data-nav]'));
  const indicator=document.createElement('span');indicator.className='sliding-pill';indicator.setAttribute('aria-hidden','true');nav.prepend(indicator);
  let tick=0,active='home',hovered=null,focused=null,initialized=false,applied=null,scrolled=null;
  const target=entry=>entry?.tagName==='DETAILS'?entry.querySelector('summary'):entry;
  function position(){
   const item=target(hovered||focused||entries.find(el=>el.dataset.nav===active));
   const parent=indicator.offsetParent;
   if(!item||!parent)return;
   const r=item.getBoundingClientRect(),p=parent.getBoundingClientRect();
   indicator.style.setProperty('--pill-x',(r.left-p.left-parent.clientLeft)+'px');
   indicator.style.setProperty('--pill-y',(r.top-p.top-parent.clientTop)+'px');
   indicator.style.setProperty('--pill-w',r.width+'px');
   indicator.style.setProperty('--pill-h',r.height+'px');
   if(!initialized){initialized=true;requestAnimationFrame(()=>nav.dataset.gliderReady='true')}
  }
  const update=()=>{tick=0;active=home?'home':'work';if(home){for(const key of ['work','about','contact']){const el=document.getElementById(key);if(el&&el.getBoundingClientRect().top<Math.min(innerHeight*.4,220))active=key}if(scrollY+innerHeight>=document.documentElement.scrollHeight-20)active='contact'}
   const nextScrolled=scrollY>32;if(head&&scrolled!==nextScrolled){scrolled=nextScrolled;head.dataset.scrolled=String(scrolled);applied=null}
   if(applied===active)return;applied=active;
   entries.forEach(el=>{el.dataset.current=String(el.dataset.nav===active);if(el.tagName==='A'){if(el.dataset.nav===active)el.setAttribute('aria-current',home?'location':'page');else el.removeAttribute('aria-current')}});
   position();
  };
  entries.forEach(entry=>{
   const t=target(entry);
   t.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=entry;position()}});
   t.addEventListener('pointerleave',()=>{hovered=null;position()});
   t.addEventListener('focus',()=>{focused=entry;position()});
   t.addEventListener('blur',()=>{focused=null;position()});
  });
  nav.addEventListener('pointerleave',()=>{hovered=null;position()});
  update();const schedule=()=>{if(!tick)tick=requestAnimationFrame(update)};
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{applied=null;schedule()},{passive:true});addEventListener('hashchange',update);
  document.fonts?.ready.then(position);
  if('ResizeObserver'in window){const ro=new ResizeObserver(position);ro.observe(nav);if(shell)ro.observe(shell);}
  document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){e.preventDefault();menu.open=false;trigger.focus()}});
  menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget))menu.open=false});
  menu.querySelectorAll('[data-menu-preview]').forEach(link=>{const select=()=>{const key=link.dataset.menuPreview;menu.querySelectorAll('[data-menu-image]').forEach(img=>img.hidden=img.dataset.menuImage!==key);menu.querySelector('[data-menu-caption]').textContent=key==='nabra'?'Nabra · NLP application':'DevUP · project workspace'};link.addEventListener('pointerenter',select);link.addEventListener('focus',select)});
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>menu.open=false));
 }
 // A single elastic blob travels between the two floating shortcuts.
 const actions=$('.floating-actions');
 if(actions){
  const links=Array.from(actions.querySelectorAll('[data-action]')),shape=actions.querySelector('.action-blob>span');
  let chosen=location.hash==='#contact'?'contact':'cv',hovered=null,focused=null,morph=null;
  actions.dataset.blobTarget=chosen;
  const select=(animate=true)=>{
   const next=hovered||focused||chosen;
   if(actions.dataset.blobTarget===next)return;
   const direction=next==='contact'?1:-1;
   actions.dataset.blobTarget=next;
   morph?.cancel();
   if(animate&&!reduce.matches&&shape.animate){
    morph=shape.animate([
     {transform:'scale(1)',borderRadius:'50%'},
     {transform:`translateY(${direction*4}px) scale(.77,1.42)`,borderRadius:direction>0?'46% 46% 55% 55%':'55% 55% 46% 46%',offset:.44},
     {transform:'scale(1.13,.87)',borderRadius:'50%',offset:.78},
     {transform:'scale(1)',borderRadius:'50%'}
    ],{duration:420,easing:'cubic-bezier(.24,.55,.32,1)'});
   }
  };
  links.forEach(link=>{
   const key=link.dataset.action;
   link.addEventListener('pointerenter',ev=>{if(ev.pointerType==='mouse'){hovered=key;select()}});
   link.addEventListener('pointerleave',()=>{hovered=null;select()});
   link.addEventListener('focus',()=>{focused=key;select()});
   link.addEventListener('blur',()=>{focused=null;select()});
   link.addEventListener('click',()=>{chosen=key;select()});
  });
  actions.addEventListener('pointerleave',()=>{hovered=null;select()});
  addEventListener('hashchange',()=>{if(location.hash==='#contact'){chosen='contact';select()}});
  reduce.addEventListener('change',()=>{if(reduce.matches)morph?.cancel()});
 }
 const fine=matchMedia('(hover:hover) and (pointer:fine)');const enabled=()=>fine.matches&&!reduce.matches&&innerWidth>720;
 // One hero photograph, rendered as grayscale plus a masked, warm true-color copy.
 const portrait=$('.portrait'), basePhoto=portrait?.querySelector('picture');
 if(portrait&&basePhoto&&fine.matches&&innerWidth>720){
  const layer=basePhoto.cloneNode(true);layer.classList.add('portrait-color');layer.setAttribute('aria-hidden','true');
  const duplicate=layer.querySelector('img');duplicate.alt='';duplicate.removeAttribute('fetchpriority');portrait.append(layer);const entryLight=document.createElement('span');entryLight.className='portrait-entry-light';entryLight.setAttribute('aria-hidden','true');portrait.append(entryLight);
  let frame=0,x=0,y=0,portraitBounds=null;
  const stage=portrait.closest('.hero-stage');
  portrait.addEventListener('pointerenter',()=>{portraitBounds=portrait.getBoundingClientRect()});
  addEventListener('resize',()=>{portraitBounds=null},{passive:true});
  portrait.addEventListener('pointermove',e=>{if(!enabled())return;const r=portraitBounds||(portraitBounds=portrait.getBoundingClientRect());x=e.clientX-r.left;y=e.clientY-r.top;if(!frame)frame=requestAnimationFrame(()=>{frame=0;portrait.style.setProperty('--focus-x',x+'px');portrait.style.setProperty('--focus-y',y+'px');if(portrait.dataset.focus!=='true')portrait.dataset.focus='true';if(stage){stage.style.setProperty('--orbit-x',((x/r.width-.5)*18).toFixed(2)+'px');stage.style.setProperty('--orbit-y',((y/r.height-.5)*12).toFixed(2)+'px')}})},{passive:true});
  portrait.addEventListener('pointerleave',()=>{if(frame){cancelAnimationFrame(frame);frame=0}portrait.dataset.focus='false';const stage=portrait.closest('.hero-stage');if(stage){stage.style.setProperty('--orbit-x','0px');stage.style.setProperty('--orbit-y','0px')}});
  const reset=()=>portrait.dataset.focus='false';fine.addEventListener('change',reset);reduce.addEventListener('change',reset);
 }
 const collections=$('.collections');if(collections){
  const cards=collections.querySelectorAll('.collection');
  let raf=0,x=0,y=0;
  collections.addEventListener('pointermove',e=>{if(!enabled())return;x=e.clientX;y=e.clientY;if(!raf)raf=requestAnimationFrame(()=>{raf=0;cards.forEach(card=>{const r=card.getBoundingClientRect();card.style.setProperty('--glow-x',x-r.left+'px');card.style.setProperty('--glow-y',y-r.top+'px');card.style.setProperty('--glow-opacity','1')})})},{passive:true});
  collections.addEventListener('pointerleave',()=>{if(raf){cancelAnimationFrame(raf);raf=0}cards.forEach(card=>card.style.setProperty('--glow-opacity','0'))});
 }
 const story=$('[data-story]');if(story){
  const steps=Array.from(story.querySelectorAll('[data-story-step]')),scenes=story.querySelectorAll('[data-scene]'),track=story.querySelectorAll('.story-track i'),number=story.querySelector('[data-story-number]');let active=-1,raf=0;
  function update(){raf=0;const line=Math.min(innerHeight*.48,420);let next=0;steps.forEach((step,i)=>{if(step.getBoundingClientRect().top<line)next=i});if(next===active)return;active=next;steps.forEach((s,i)=>s.dataset.active=String(i===active));scenes.forEach((s,i)=>s.hidden=i!==active);track.forEach((s,i)=>s.dataset.done=String(i<=active));number.textContent=String(active+1).padStart(2,'0')+' / 03'}
  update();const schedule=()=>{if(!raf)raf=requestAnimationFrame(update)};addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});
 }
})();

// Independently authored light field, responsive motion and technology carousel.
(()=>{
 const motionOff=matchMedia('(prefers-reduced-motion: reduce)'),finePointer=matchMedia('(hover:hover) and (pointer:fine)');
 const light=document.querySelector('.living-light');
 if(light){let inView=true;const state=()=>light.dataset.animate=String(inView&&!document.hidden&&!motionOff.matches&&finePointer.matches&&innerWidth>720);if('IntersectionObserver'in window){const io=new IntersectionObserver(e=>{inView=e[0].isIntersecting;state()},{rootMargin:'80px'});io.observe(light)}document.addEventListener('visibilitychange',state);motionOff.addEventListener('change',state);finePointer.addEventListener('change',state);addEventListener('resize',state,{passive:true});state()}
 // The orange haze is a CSS transform layer, so it runs on the compositor rather
 // than continuously drawing a fullscreen fragment shader. Paused outside view.
 const words=Array.from(document.querySelectorAll('[data-word-reveal]'));
 if('IntersectionObserver'in window&&!motionOff.matches){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.dataset.wordEntered='true';observer.unobserve(entry.target)}}),{threshold:.12});
  words.forEach(el=>{const label=el.textContent.trim();if(!label||el.children.length)return;el.setAttribute('aria-label',label);el.textContent='';label.split(/\s+/).forEach((word,index)=>{if(index)el.append(' ');const span=document.createElement('span');span.className='reveal-word';span.setAttribute('aria-hidden','true');span.style.setProperty('--word-order',String(Math.min(index,14)));span.textContent=word;el.append(span)});el.classList.add('word-reveal-ready');observer.observe(el)});
  const snapshotObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.dataset.entered='true';snapshotObserver.unobserve(entry.target)}}),{threshold:.15});document.querySelectorAll('[data-snapshot]').forEach(el=>snapshotObserver.observe(el))
 }
 // Continuous fractional-pixel compositor marquee with native scrolling when interacting.
 const carousel=document.querySelector('.tech-carousel');
 if(carousel){
  const track=carousel.querySelector('.tech-track'),region=carousel.closest('.toolkit'),original=Array.from(track.children);
  const phone=matchMedia('(max-width:720px)');
  let duplicates=[],cycle=0,animation=null,visible=false,hovered=false,focused=false,touching=false,userPaused=false,manualTimer=0;
  const speed=36;
  const pauseButton=region.querySelector('[data-carousel-motion]'),pauseLabel=pauseButton?.querySelector('[data-motion-label]');
  function updatePause(){if(!pauseButton)return;pauseButton.setAttribute('aria-pressed',String(userPaused));pauseButton.disabled=motionOff.matches||phone.matches;if(pauseLabel)pauseLabel.textContent=motionOff.matches?'Motion off':userPaused?'Resume motion':'Pause motion'}
  function togglePause(){userPaused=!userPaused;updatePause();sync()}
  pauseButton?.addEventListener('click',togglePause);
  function getPosition(){return animation&&cycle?((Number(animation.currentTime)||0)*speed/1000)%cycle:carousel.scrollLeft}
  function pause(){
   if(!animation)return;
   const offset=getPosition();animation.cancel();animation=null;carousel.dataset.running='false';
   carousel.scrollLeft=offset;
  }
  function measure(){
   pause();
   const w=carousel.clientWidth;
   const desired=innerWidth<=680?Math.min(w*.77,260):innerWidth<=920?Math.max(185,Math.min(w*.31,250)):Math.max(190,Math.min(w*.236,270));
   track.style.setProperty('--tech-card-width',desired+'px');
   cycle=duplicates.length?duplicates[0].offsetLeft-original[0].offsetLeft:0;
  }
  function configure(){
   pause();updatePause();
   carousel.setAttribute('aria-label',phone.matches?'Technologies grouped by discipline. Swipe or use arrow keys to browse.':'Technologies grouped by discipline. Use arrow keys to browse or pause motion.');
   if(motionOff.matches||phone.matches){duplicates.forEach(el=>el.remove());duplicates=[];carousel.dataset.loop='false';carousel.scrollLeft=0}
   else if(!duplicates.length){const fragment=document.createDocumentFragment();duplicates=original.map(el=>{const clone=el.cloneNode(true);clone.setAttribute('aria-hidden','true');clone.dataset.loopCopy='true';clone.querySelectorAll('a').forEach(a=>a.tabIndex=-1);fragment.append(clone);return clone});track.append(fragment);carousel.dataset.loop='true'}
   measure();sync()
  }
  function allowed(){return visible&&!document.hidden&&!motionOff.matches&&!phone.matches&&!hovered&&!focused&&!touching&&!userPaused&&!manualTimer&&cycle>0&&typeof track.animate==='function'}
  function sync(){
   if(!allowed()){pause();return}
   if(animation)return;
   const offset=((carousel.scrollLeft%cycle)+cycle)%cycle;carousel.scrollLeft=0;
   carousel.dataset.running='true';
   animation=track.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(-'+cycle+'px,0,0)'}],{duration:cycle/speed*1000,iterations:Infinity,easing:'linear'});
   animation.currentTime=offset/speed*1000
  }
  function deferResume(){if(phone.matches)return;clearTimeout(manualTimer);manualTimer=setTimeout(()=>{manualTimer=0;sync()},1800);sync()}
  region.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovered=true;sync()}});
  region.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){hovered=false;sync()}});
  carousel.addEventListener('focusin',()=>{focused=true;sync()});
  carousel.addEventListener('focusout',e=>{if(!carousel.contains(e.relatedTarget)){focused=false;sync()}});
  carousel.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){touching=true;sync()}},{passive:true});
  for(const type of ['pointerup','pointercancel'])addEventListener(type,()=>{if(touching){touching=false;deferResume()}},{passive:true});
  carousel.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>0||e.shiftKey)deferResume()},{passive:true});
  carousel.addEventListener('keydown',e=>{
   if(e.target!==carousel)return;
   if((e.key===' '||e.key==='Spacebar')&&!phone.matches){e.preventDefault();togglePause()}
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();pause();const stride=original[1].offsetLeft-original[0].offsetLeft;carousel.scrollBy({left:e.key==='ArrowRight'?stride:-stride,behavior:motionOff.matches?'instant':'smooth'})}
  });
  document.addEventListener('visibilitychange',sync);motionOff.addEventListener('change',configure);phone.addEventListener('change',configure);
  addEventListener('resize',()=>{measure();sync()},{passive:true});
  if('ResizeObserver'in window)new ResizeObserver(()=>{measure();sync()}).observe(carousel);
  if('IntersectionObserver'in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()},{threshold:.1}).observe(region);else visible=true;
  configure()
 }

})();

// Selected work: accessible tabs and a touch swipe on the project stage.
(()=>{
 const root=document.querySelector('[data-project-showcase]');
 if(!root)return;
 const list=root.querySelector('[role=tablist]'),stage=root.querySelector('.showcase-stage');
 const tabs=Array.from(root.querySelectorAll('[data-showcase-tab]')),panels=Array.from(root.querySelectorAll('[data-showcase-panel]'));
 if(!tabs.length||tabs.length!==panels.length)return;
 const mobile=matchMedia('(max-width: 800px)');
 const hover=matchMedia('(hover:hover) and (pointer:fine)');
 let active=0,touch=null;
 function select(index,{focus=false}={}){
  if(index<0||index>=tabs.length)return;
  if(index!==active){
   active=index;
   tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===active));tab.tabIndex=i===active?0:-1});
   panels.forEach((panel,i)=>{panel.toggleAttribute('data-inactive',i!==active);panel.inert=i!==active;panel.setAttribute('aria-hidden',String(i!==active));panel.dataset.reveal=String(i===active);if(i===active)editorialMotion.revealWithin(panel);else editorialMotion.resetWithin(panel)});
  }
  if(focus)tabs[active].focus();
 }
 function orientation(){list.setAttribute('aria-orientation',mobile.matches?'horizontal':'vertical')}
 tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>select(i));
  tab.addEventListener('pointerenter',event=>{
   if(!mobile.matches&&hover.matches&&event.pointerType==='mouse'&&!panels[active].contains(document.activeElement))select(i);
  });
  tab.addEventListener('keydown',event=>{
   let next=null;
   if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(i+1)%tabs.length;
   if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(i+tabs.length-1)%tabs.length;
   if(event.key==='Home')next=0;
   if(event.key==='End')next=tabs.length-1;
   if(next!==null){event.preventDefault();select(next,{focus:true})}
  });
 });
 stage.addEventListener('touchstart',event=>{
  if(!mobile.matches||event.touches.length!==1||event.target.closest('a,button')){touch=null;return}
  const point=event.touches[0];touch={x:point.clientX,y:point.clientY}
 },{passive:true});
 stage.addEventListener('touchend',event=>{
  if(!touch||!event.changedTouches.length)return;
  const point=event.changedTouches[0],dx=point.clientX-touch.x,dy=point.clientY-touch.y;touch=null;
  if(Math.abs(dx)>54&&Math.abs(dx)>Math.abs(dy)*1.5)select((active+(dx<0?1:tabs.length-1))%tabs.length)
 },{passive:true});
 stage.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 mobile.addEventListener('change',orientation);orientation();
})();

// Cursor tilt uses the stable, untransformed outer hit area to avoid jitter.
(()=>{
 const fine=matchMedia('(hover:hover) and (pointer:fine)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const surfaces=[...document.querySelectorAll('.tilt-surface')];if(!surfaces.length)return;
 const root=document.documentElement;
 let lastPointer=null,resetPointer=null,blocked=false;
 document.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  lastPointer=[e.clientX,e.clientY];
  if(blocked&&(!resetPointer||e.clientX!==resetPointer[0]||e.clientY!==resetPointer[1]))blocked=false;
 },{capture:true,passive:true});
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse')lastPointer=[e.clientX,e.clientY];
  root.setAttribute('data-gateway-pointer','');
 },{capture:true,passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Enter'||e.key===' ')root.removeAttribute('data-gateway-pointer')},true);
 for(const surface of surfaces){
  const card=surface.querySelector('.tilt-card');if(!card)continue;
  let frame=0,x=0,y=0;
  const reset=()=>{if(frame){cancelAnimationFrame(frame);frame=0}card.dataset.tilting='false';card.removeAttribute('data-gateway-hover');card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');card.style.setProperty('--tilt-z','0px')};
  const resetForNavigation=()=>{reset();blocked=true;resetPointer=lastPointer&&[...lastPointer]};
  surface.addEventListener('pointermove',event=>{
   if(blocked||!fine.matches||event.pointerType!=='mouse')return;
   card.setAttribute('data-gateway-hover','true');
   if(reduced.matches)return;
   x=event.clientX;y=event.clientY;
   if(!frame)frame=requestAnimationFrame(()=>{
    frame=0;const r=surface.getBoundingClientRect();if(!r.width||!r.height)return;
    const px=Math.max(0,Math.min(1,(x-r.left)/r.width)),py=Math.max(0,Math.min(1,(y-r.top)/r.height));
    card.dataset.tilting='true';card.style.setProperty('--tilt-x',((.5-py)*18).toFixed(2)+'deg');card.style.setProperty('--tilt-y',((px-.5)*18).toFixed(2)+'deg');card.style.setProperty('--tilt-z','9px');
    card.style.setProperty('--tilt-light-x',(px*100)+'%');card.style.setProperty('--tilt-light-y',(py*100)+'%')
   })
  },{passive:true});
  card.addEventListener('click',resetForNavigation,true);
  addEventListener('pagehide',resetForNavigation);addEventListener('pageshow',resetForNavigation);addEventListener('blur',resetForNavigation);
  surface.addEventListener('pointerleave',reset);surface.addEventListener('pointercancel',reset);fine.addEventListener('change',reset);reduced.addEventListener('change',reset)
 }
})();

// Copy the canonical number without altering the user's visible selection.
(()=>{
 const button=document.querySelector('#copy-phone'),status=document.querySelector('.phone-copy-status');
 if(!button||!status)return;
 let timer;
 button.addEventListener('click',async()=>{
  clearTimeout(timer);
  try{
   await navigator.clipboard.writeText(button.dataset.copyValue);
   button.dataset.copied='true';status.textContent='Number copied';
  }catch{
   button.dataset.copied='false';status.textContent='Copy unavailable — select number';
  }
  timer=setTimeout(()=>{button.dataset.copied='false';status.textContent=''},2400)
 })
})();

// Square cells that light up beneath the pointer, with a short click ripple.
// No input interception, animation loop at rest, or dependency on an external library.
(()=>{
 const grid=document.querySelector('.hero-grid'),hero=grid?.closest('.hero-shell'),canvas=grid?.querySelector('canvas');
 if(!grid||!hero||!canvas)return;
 const ctx=canvas.getContext('2d');if(!ctx)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 let w=0,h=0,step=54,dpr=1,frame=0,pointer=null,pulses=[],bounds=null,near=true;
 const fit=()=>{
  bounds=grid.getBoundingClientRect();w=bounds.width;h=bounds.height;
  step=parseFloat(getComputedStyle(grid).getPropertyValue('--grid-step'))||54;
  dpr=Math.min(window.devicePixelRatio||1,1.25,Math.sqrt(1050000/Math.max(1,w*h)));
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
  schedule()
 };
 function cell(col,row,amount){
  if(amount<=.01||col<0||row<0||col*step>=w||row*step>=h)return;
  const x=col*step+.5,y=row*step+.5,sz=step-1;
  ctx.fillStyle='rgba(255,145,76,'+(amount*.10).toFixed(3)+')';ctx.fillRect(x,y,sz,sz);
  ctx.lineWidth=1.2;ctx.strokeStyle='rgba(255,195,133,'+(amount*.72).toFixed(3)+')';
  ctx.strokeRect(x,y,sz,sz)
 }
 function paint(now){
  frame=0;ctx.clearRect(0,0,w,h);
  if(reduced.matches||document.hidden||!near)return;
  if(pointer){
   grid.style.setProperty('--grid-x',pointer.x+'px');grid.style.setProperty('--grid-y',pointer.y+'px');
   const ix=Math.floor(pointer.x/step),iy=Math.floor(pointer.y/step);
   for(let row=iy-1;row<=iy+1;row++)for(let col=ix-1;col<=ix+1;col++){
    const d=Math.hypot((col+.5)*step-pointer.x,(row+.5)*step-pointer.y)/step;
    const strength=Math.max(0,1-d/1.32);cell(col,row,strength*strength)
   }
  }
  pulses=pulses.filter(p=>now-p.time<720);
  for(const p of pulses){
   const t=(now-p.time)/720,radius=t*5.2,fade=(1-t)**1.45;
   const ix=Math.floor(p.x/step),iy=Math.floor(p.y/step);
   for(let row=iy-6;row<=iy+6;row++)for(let col=ix-6;col<=ix+6;col++){
    const d=Math.hypot((col+.5)*step-p.x,(row+.5)*step-p.y)/step;
    const amount=Math.max(0,1-Math.abs(d-radius)/.95)*fade*.93;cell(col,row,amount)
   }
  }
  if(pulses.length)frame=requestAnimationFrame(paint)
 }
 function schedule(){if(!frame&&near&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(paint)}
 function point(e){const r=bounds||(bounds=grid.getBoundingClientRect());return{x:e.clientX-r.left,y:e.clientY-r.top}}
 function leave(){pointer=null;grid.dataset.hovered='false';schedule()}
 hero.addEventListener('pointermove',e=>{
  if(reduced.matches||!fine.matches||e.pointerType==='touch')return;
  pointer=point(e);if(grid.dataset.hovered!=='true')grid.dataset.hovered='true';schedule()
 },{passive:true});
 hero.addEventListener('pointerenter',()=>{bounds=grid.getBoundingClientRect()},{passive:true});
 hero.addEventListener('pointerleave',leave,{passive:true});
 hero.addEventListener('click',e=>{
  if(reduced.matches||e.button!==0||e.target.closest('a,button,input,summary'))return;
  const p=point(e);p.time=performance.now();pulses.push(p);if(pulses.length>2)pulses.shift();
  grid.dataset.pulses=String((Number(grid.dataset.pulses)||0)+1);schedule()
 },{passive:true});
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;pulses=[];pointer=null;grid.dataset.hovered='false';ctx.clearRect(0,0,w,h)}
 reduced.addEventListener('change',stop);fine.addEventListener('change',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 if('IntersectionObserver'in window)new IntersectionObserver(es=>{near=es[0].isIntersecting;if(!near)stop();else{bounds=grid.getBoundingClientRect();schedule()}},{rootMargin:'40px'}).observe(hero);
 addEventListener('scroll',()=>{bounds=null},{passive:true});
 if('ResizeObserver'in window)new ResizeObserver(fit).observe(grid);else addEventListener('resize',fit,{passive:true});
 fit();
})();




// A deliberately precomputed, source-linked Nabra regression example selector.
(()=>{
 const widget=$('[data-nabra-example]');if(!widget)return;
 const result=widget.querySelector('[data-example-result]'),label=widget.querySelector('[data-example-label]'),detail=widget.querySelector('[data-example-detail]');
 const entries={positive:['Positive','The customer liked the product a lot.'],negative:['Negative','The customer did not like the product.'],neutral:['Neutral','The customer described the perfume as very ordinary.']};
 const options=[...widget.querySelectorAll('[data-example]')];
 options.forEach(button=>button.addEventListener('click',()=>{const key=button.dataset.example,value=entries[key];if(!value)return;options.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));result.dataset.label=key;label.textContent=value[0];detail.textContent=value[1];if(!reduce.matches&&result.animate)result.animate([{opacity:.5,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'ease-out'})}));
})();
// Lightweight magnetic hero action, with a stable outer hit target.
(()=>{
 const wrapper=$('#magnet-root'),button=wrapper?.querySelector('a');if(!button)return;
 const fine=matchMedia('(hover:hover) and (pointer:fine)');let frame=0,x=0,y=0,bounds=null;
 function reset(){if(frame)cancelAnimationFrame(frame);frame=0;button.style.transform=''}
 wrapper.addEventListener('pointerenter',()=>{bounds=wrapper.getBoundingClientRect()});
 wrapper.addEventListener('pointermove',e=>{if(!fine.matches||reduce.matches)return;const r=bounds||wrapper.getBoundingClientRect();x=(e.clientX-r.left-r.width/2)*.11;y=(e.clientY-r.top-r.height/2)*.17;if(!frame)frame=requestAnimationFrame(()=>{frame=0;button.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)'})},{passive:true});
 wrapper.addEventListener('pointerleave',reset);fine.addEventListener('change',reset);reduce.addEventListener('change',reset);
})();
// Closing invitation: scrub a genuine per-word reveal against paragraph position,
 // not the padded section. This works with or without native CSS scroll timelines.
(()=>{
 const section=$('.closing-cta'),paragraph=section?.querySelector('p');if(!paragraph)return;
 const words=[];
 paragraph.querySelectorAll('.closing-cta-line').forEach(line=>{
  const content=line.textContent.trim().split(/\s+/);
  line.replaceChildren(...content.flatMap((word,i)=>{
   const span=document.createElement('span');span.className='closing-cta-word';span.textContent=word;words.push(span);
   return i?[' ',span]:[span];
  }));
 });
 const link=paragraph.querySelector('.closing-cta-link');if(link)words.push(link);
 const clamp=x=>Math.max(0,Math.min(1,x));
 let raf=0,last=-1,near=true;
 function render(){
  raf=0;
  const rect=paragraph.getBoundingClientRect(),h=Math.max(1,innerHeight);
  // Begin only when the text itself is on screen, complete near its upper third.
  const progress=reduce.matches||paragraph.contains(document.activeElement)?1:clamp((h*.89-rect.top)/(h*.66));
  if(Math.abs(last-progress)<.0004)return;last=progress;
  const cursor=progress*(words.length-1+3.2);
  words.forEach((word,index)=>{
   const t=clamp((cursor-index)/3.2),ease=t*t*(3-2*t);
   word.style.setProperty('--cta-opacity',(.20+.80*ease).toFixed(3));
   if(word!==link)word.style.setProperty('--cta-offset',(7*(1-ease)).toFixed(2)+'px');
  });
  section.dataset.revealProgress=progress.toFixed(3);
 }
 function schedule(){if(near&&!raf)raf=requestAnimationFrame(render)}
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{near=entries[0].isIntersecting;if(near){last=-1;schedule()}},{rootMargin:'120px 0px'});
  observer.observe(paragraph);
 }
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',()=>{last=-1;schedule()},{passive:true});
 reduce.addEventListener('change',()=>{last=-1;render()});
 paragraph.addEventListener('focusin',()=>{last=-1;render()});paragraph.addEventListener('focusout',()=>{last=-1;schedule()});
 render();
})();

// Full-bleed About: natural scroll outside, one reversible chapter per deliberate gesture inside.
(()=>{
 const section=document.querySelector('.about-cinema');if(!section)return;
 const track=section.querySelector('[data-cinema-track]'),stage=section.querySelector('.cinema-stage');
 const scenes=[...section.querySelectorAll('[data-cinema-scene]')],camera=section.querySelector('[data-cinema-camera]'),spot=section.querySelector('[data-cinema-spotlight]'),nodes=[...section.querySelectorAll('[data-cinema-node]')],routes=[...section.querySelectorAll('[data-cinema-route]')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),small=matchMedia('(max-width: 800px)');
 const clamp=n=>Math.min(1,Math.max(0,n)),ease=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
 const edges=[0,.15,.38,.61,.84,1],coords=[null,[349.5,301.4],[232.8,311.5],[313.9,154.9],null];
 // The stable points are centered between the existing cinematic scene boundaries.
 const stops=[0,.265,.495,.725,1],duration=820,wheelQuiet=170;
 let raf=0,lastMode=null,lastP=-1,lastSmall=null,motionFrame=0,moving=false,near=true,listen=false;
 let lastWheel=-Infinity,wheelConsumed=false,touch=null;
 function geometry(){
  const bounds=track.getBoundingClientRect(),distance=Math.max(1,bounds.height-stage.offsetHeight);
  return {start:scrollY+bounds.top,distance};
 }
 function cancelMove(){if(motionFrame)cancelAnimationFrame(motionFrame);motionFrame=0;moving=false}
 function destination(dir,amount){
  if(!enabled()||lastMode!==true)return null;
  const {start,distance}=geometry(),end=start+distance,y=scrollY,tolerance=3;
  if(dir>0&&y<start-tolerance)return y+amount>=start-tolerance?start:null;
  if(dir<0&&y>end+tolerance)return y-amount<=end+tolerance?end:null;
  if(y<start-tolerance||y>end+tolerance)return null;
  const positions=stops.map(p=>start+p*distance);
  if(dir>0)return positions.find(pos=>pos>y+tolerance)??null;
  return positions.slice().reverse().find(pos=>pos<y-tolerance)??null;
 }
 function travel(to){
  cancelMove();
  const from=scrollY,delta=to-from;
  if(Math.abs(delta)<2)return;
  moving=true;
  let begin=null;const metrics=geometry();
  function step(now){
   if(!enabled()){cancelMove();return}
   if(begin===null)begin=now;
   const progress=clamp((now-begin)/duration);
   window.scrollTo({top:from+delta*ease(progress),behavior:'instant'});
   // One renderer per animation frame; the scroll event coalesces into it.
   render(metrics);
   if(progress<1)motionFrame=requestAnimationFrame(step);
   else {motionFrame=0;moving=false}
  }
  motionFrame=requestAnimationFrame(step);
 }
 function onWheel(e){
  if(e.ctrlKey||e.metaKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY||!enabled())return;
  const now=performance.now();
  if(now-lastWheel>wheelQuiet)wheelConsumed=false;
  lastWheel=now;
  // Trackpads emit inertia after a swipe. Consume that burst without skipping chapters.
  if(moving||wheelConsumed){if(e.cancelable)e.preventDefault();return}
  const units=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;
  const to=destination(Math.sign(e.deltaY),Math.abs(e.deltaY)*units);
  if(to===null||!e.cancelable)return;
  e.preventDefault();wheelConsumed=true;travel(to);
 }
 function onTouchStart(e){
  if(e.touches.length!==1){touch=null;return}
  touch={x:e.touches[0].clientX,y:e.touches[0].clientY,consumed:false};
 }
 function onTouchMove(e){
  if(!touch||e.touches.length!==1||!enabled()||!e.cancelable)return;
  const dx=touch.x-e.touches[0].clientX,dy=touch.y-e.touches[0].clientY;
  if(touch.consumed||moving){e.preventDefault();touch.consumed=true;return}
  if(Math.abs(dy)<10||Math.abs(dx)>Math.abs(dy))return;
  const to=destination(Math.sign(dy),Math.abs(dy));
  if(to===null)return;
  e.preventDefault();touch.consumed=true;travel(to);
 }
 function onKey(e){
  if(!enabled()||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.('input,textarea,select,button,a,summary,[contenteditable=true]'))return;
  if(e.key==='Home'||e.key==='End'){cancelMove();return}
  const dir=e.key==='ArrowDown'||e.key==='PageDown'||(e.key===' '&&!e.shiftKey)?1:e.key==='ArrowUp'||e.key==='PageUp'||(e.key===' '&&e.shiftKey)?-1:0;
  if(!dir)return;
  if(moving){e.preventDefault();return}
  const to=destination(dir,e.key.startsWith('Arrow')?48:innerHeight*.9);
  if(to===null)return;
  e.preventDefault();if(!e.repeat)travel(to);
 }
 function inputListeners(on){if(listen===on)return;listen=on;if(on){addEventListener('wheel',onWheel,{passive:false});addEventListener('touchstart',onTouchStart,{passive:true});addEventListener('touchmove',onTouchMove,{passive:false})}else{removeEventListener('wheel',onWheel);removeEventListener('touchstart',onTouchStart);removeEventListener('touchmove',onTouchMove);touch=null}}
 if(typeof IntersectionObserver!=='undefined'){near=false;new IntersectionObserver(es=>{near=es[0].isIntersecting;inputListeners(near&&enabled());if(near)schedule()},{rootMargin:'105% 0px'}).observe(track)}else inputListeners(true);
 addEventListener('touchend',()=>touch=null,{passive:true});
 addEventListener('touchcancel',()=>touch=null,{passive:true});
 addEventListener('keydown',onKey);
 // Explicit navigation and scrollbar drags always remain available.
 addEventListener('pointerdown',e=>{if(moving&&e.pointerType==='mouse')cancelMove()},{passive:true});
 addEventListener('hashchange',cancelMove);
 function enabled(){return !reduce.matches&&!small.matches&&innerHeight>=520}
 function phase(p){let i=edges.findIndex((end,j)=>j>0&&p<end)-1;return i<0?4:i}
 function cam(i){const pos=coords[i],scale=pos?(small.matches?1.2:1.26):1;const aim=small.matches?[290,145]:[350,145];return pos?{s:scale,x:aim[0]-pos[0]*scale,y:aim[1]-pos[1]*scale,cx:pos[0],cy:pos[1],glow:1}:{s:1,x:0,y:0,cx:300,cy:220,glow:i===4?.4:.52}}
 function render(metrics=null){
  if(raf)cancelAnimationFrame(raf);raf=0;const activeMode=enabled();if(lastMode!==activeMode)section.dataset.cinemaMotion=String(activeMode);
  if(!activeMode){cancelMove();wheelConsumed=false;if(lastMode===false)return;camera.removeAttribute('transform');spot.setAttribute('opacity','0.65');scenes.forEach(x=>x.dataset.active='false');nodes.forEach(n=>n.dataset.active='false');lastMode=false;return}
  const g=metrics&&typeof metrics==='object'?metrics:geometry(),p=clamp((scrollY-g.start)/g.distance),j=phase(p),fade=.055;
  if(lastMode===true&&Math.abs(p-lastP)<.00005&&lastSmall===small.matches)return;lastP=p;lastSmall=small.matches;
  section.dataset.cinemaPhase=scenes[j].dataset.cinemaScene;section.dataset.cinemaProgress=p.toFixed(4);
  scenes.forEach((scene,i)=>{
   if(lastMode===true&&i!==j&&scene.dataset.active==='false')return;
   const alpha=i===j?Math.min(i===0?1:ease((p-edges[i])/fade),i===4?1:ease((edges[i+1]-p)/fade)):0;
   const shift=i===j?(1-alpha)*((p-edges[i])<fade?18:-14):0;
   if(scene.dataset.active!==String(i===j))scene.dataset.active=String(i===j);scene.style.setProperty('--scene-alpha',alpha.toFixed(4));scene.style.setProperty('--scene-shift',shift.toFixed(2)+'px');
   scene.style.setProperty('--image-shift',((1-alpha)*18).toFixed(2)+'px');scene.style.setProperty('--image-scale',(1.015+(1-alpha)*.045).toFixed(3));
  });
  let first=j,second=j,u=0;
  for(let i=1;i<edges.length-1;i++){const e=edges[i],radius=.065;if(p>=e-radius&&p<=e+radius){first=i-1;second=i;u=ease((p-e+radius)/(radius*2));break}}
  const a=cam(first),b=cam(second);
  const x=mix(a.x,b.x,u),y=mix(a.y,b.y,u),scale=mix(a.s,b.s,u);
  camera.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+') scale('+scale.toFixed(4)+')');
  spot.setAttribute('cx',mix(a.cx,b.cx,u).toFixed(2));spot.setAttribute('cy',mix(a.cy,b.cy,u).toFixed(2));spot.setAttribute('opacity',mix(a.glow,b.glow,u).toFixed(3));
  const city=scenes[j].dataset.cinemaScene;
  nodes.forEach(n=>{const current=n.dataset.cinemaNode===city;if(n.dataset.active!==String(current))n.dataset.active=String(current);n.style.setProperty('--node-opacity',String(j===4?1:j===0?.72:current?1:.34))});
  routes.forEach((route,i)=>route.style.setProperty('--route-progress',ease((p-(i===0?.315:.545))/.12).toFixed(4)));
  lastMode=true;
 }
 function schedule(){if(!raf&&(near||lastMode!==enabled()))raf=requestAnimationFrame(render)}
 function reconfigure(){if(typeof IntersectionObserver!=='undefined')inputListeners(near&&enabled());schedule()}
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',reconfigure,{passive:true});reduce.addEventListener('change',reconfigure);small.addEventListener('change',reconfigure);render();
})();


// Fine-pointer signature cursor: one transform per frame, no trail or touch override.
(()=>{
 const fine=matchMedia('(hover:hover) and (pointer:fine)'), motion=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement;
 const style=document.createElement('style');
 style.textContent=`
 #signature-pointer{position:fixed;top:0;left:0;width:0;height:0;z-index:2147482900;pointer-events:none;opacity:0;contain:layout style;will-change:transform}
 #signature-pointer span{display:block;width:12px;height:12px;border-radius:50%;background:#ff782d;transform:translate(-50%,-50%);transition:transform .19s cubic-bezier(.2,.8,.2,1),opacity .15s;opacity:.96}
 html[data-signature-pointer] #signature-pointer{opacity:1}
 html[data-signature-pointer] #signature-pointer[data-active=true] span{transform:translate(-50%,-50%) scale(2.85);opacity:.84}
 html[data-signature-pointer] #signature-pointer[data-pressed=true] span{transform:translate(-50%,-50%) scale(.78)}
 @media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){
  html[data-signature-pointer],html[data-signature-pointer] *{cursor:none!important}
  html[data-signature-pointer] :is(input,textarea,select,[contenteditable=true]){cursor:auto!important}
  html[data-signature-pointer] :is(input[type=text],input[type=search],textarea,[contenteditable=true]){cursor:text!important}
 }
 @media(prefers-reduced-motion:reduce),(pointer:coarse){#signature-pointer{display:none!important}}
 `;
 document.head.append(style);
 const pointer=document.createElement('div');pointer.id='signature-pointer';pointer.setAttribute('aria-hidden','true');pointer.innerHTML='<span></span>';document.body.append(pointer);
 let raf=0,x=0,y=0,active=false;
 const interactive='a[href],button,summary,[role=button],[role=tab],label';
 const editable='input,textarea,select,[contenteditable]:not([contenteditable=false]),iframe,dialog[open]';
 function hide(){cancelAnimationFrame(raf);raf=0;root.removeAttribute('data-signature-pointer');pointer.dataset.active='false';pointer.dataset.pressed='false'}
 function paint(){raf=0;pointer.style.transform='translate3d('+x+'px,'+y+'px,0)';pointer.dataset.active=String(active);root.setAttribute('data-signature-pointer','')}
 function move(event){
  if(!fine.matches||motion.matches||event.pointerType!=='mouse'||root.classList.contains('welcome-active')||!(event.target instanceof Element)||event.target.closest(editable)){hide();return}
  x=event.clientX;y=event.clientY;active=Boolean(event.target.closest(interactive));
  if(!raf)raf=requestAnimationFrame(paint)
 }
 document.addEventListener('pointermove',move,{passive:true});
 document.addEventListener('pointerover',move,{passive:true});
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')pointer.dataset.pressed='true'},{passive:true});
 document.addEventListener('pointerup',()=>{pointer.dataset.pressed='false'},{passive:true});
 document.documentElement.addEventListener('pointerleave',hide,{passive:true});
 document.addEventListener('pointercancel',hide,{passive:true});
 document.addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Escape')hide()},true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
 window.addEventListener('blur',hide);
 fine.addEventListener?.('change',hide);motion.addEventListener?.('change',hide);
})();

// Responsive variable-font wordmark: a local weight wave follows the pointer.
// The invisible bold glyph reserves its maximum advance, so the name never
// reflows or jumps as individual letters change thickness.
(()=>{
 const marks=$$('.footer-wordmark');if(!marks.length)return;
 const fine=matchMedia('(hover:hover) and (pointer:fine)');
 const style=document.createElement('style');
 style.textContent=`
 .footer-wordmark[data-weight-wave]{color:#fff;font-family:Manrope,Arial,sans-serif;text-shadow:none;letter-spacing:-.067em}
 .footer-wordmark[data-weight-wave]>.weight-word{display:inline-flex;align-items:baseline;flex:none;white-space:nowrap}
 .weight-glyph{display:inline-grid;grid-template-columns:auto;grid-template-rows:auto;align-items:baseline;justify-items:center;vertical-align:baseline;min-width:0}
 .weight-glyph::before{content:attr(data-glyph);grid-area:1/1;visibility:hidden;font-weight:800;pointer-events:none}
 .weight-glyph>span{grid-area:1/1;font-weight:var(--glyph-weight,800);transition:font-weight .28s cubic-bezier(.2,.75,.25,1)}
 @media(prefers-reduced-motion:reduce){.weight-glyph>span{transition:none}}
 `;
 document.head.append(style);
 marks.forEach(mark=>{
  const words=Array.from(mark.children),letters=[];
  words.forEach(word=>{
   const name=word.textContent;word.classList.add('weight-word');word.setAttribute('aria-hidden','true');
   word.replaceChildren(...Array.from(name,char=>{
    const slot=document.createElement('span'),glyph=document.createElement('span');
    slot.className='weight-glyph';slot.dataset.glyph=char;glyph.textContent=char;slot.append(glyph);letters.push(slot);return slot;
   }));
  });
  mark.dataset.weightWave='';
  mark.setAttribute('role','img');
  let frame=0,pointerX=0,pointerY=0,active=false;
  const weight=(el,value)=>el.style.setProperty('--glyph-weight',String(Math.round(value)));
  function idle(){
   active=false;cancelAnimationFrame(frame);frame=0;
   letters.forEach(letter=>weight(letter,800));
  }
  function paint(){
   frame=0;
   if(!active||reduce.matches||!fine.matches){idle();return;}
   // Stable glyph bounds allow the wave to move without chasing layout shifts.
   const bounds=letters.map(el=>el.getBoundingClientRect());
   const nearest=bounds.reduce((best,r,i)=>Math.hypot(pointerX-r.left-r.width/2,pointerY-r.top-r.height/2)<best.d?{i,d:Math.hypot(pointerX-r.left-r.width/2,pointerY-r.top-r.height/2)}:best,{i:0,d:Infinity});
   const near=bounds[nearest.i],radius=Math.max(near.height*.86,near.width*2.25);
   letters.forEach((letter,i)=>{
    const r=bounds[i],dx=(pointerX-r.left-r.width/2)/radius,dy=(pointerY-r.top-r.height/2)/Math.max(radius,r.height);
    const influence=Math.exp(-2.35*(dx*dx+dy*dy*.48));
    weight(letter,220+580*influence);
   });
  }
  mark.addEventListener('pointermove',e=>{
   if(!fine.matches||reduce.matches||e.pointerType==='touch')return;
   active=true;pointerX=e.clientX;pointerY=e.clientY;
   if(!frame)frame=requestAnimationFrame(paint);
  },{passive:true});
  mark.addEventListener('pointerleave',idle);
  mark.addEventListener('pointercancel',idle);
  fine.addEventListener('change',idle);reduce.addEventListener('change',idle);
  idle();
 });
})();
