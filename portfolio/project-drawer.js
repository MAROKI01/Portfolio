// Progressive enhancement for Selected Work and the two project libraries.
(()=>{
 'use strict';
 const home=document.querySelector('[data-project-showcase]'),gallery=document.querySelector('[data-gallery-view]');
 if(!(home||gallery)||!('HTMLDialogElement' in window)||typeof HTMLDialogElement.prototype.showModal!=='function')return;
 const root=document.documentElement, reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const sheet=document.createElement('dialog');
 sheet.id='project-detail-drawer';sheet.setAttribute('aria-labelledby','drawer-project-title');
 sheet.innerHTML='<div class="drawer-handle" aria-hidden="true"></div><header class="drawer-top"><div><p class="drawer-kicker"></p><h2 id="drawer-project-title"></h2></div><button type="button" class="drawer-close" aria-label="Close project details">×</button></header><div class="drawer-scroll"><div class="drawer-overview"><figure class="drawer-figure"><img alt="" decoding="async"><figcaption></figcaption></figure><div class="drawer-copy"></div></div><div class="drawer-full" hidden></div></div>';
 document.body.append(sheet);
 const close=sheet.querySelector('.drawer-close'), scroll=sheet.querySelector('.drawer-scroll'), title=sheet.querySelector('#drawer-project-title'), kicker=sheet.querySelector('.drawer-kicker'), figure=sheet.querySelector('.drawer-figure'), photo=figure.querySelector('img'), caption=figure.querySelector('figcaption'), copy=sheet.querySelector('.drawer-copy'), full=sheet.querySelector('.drawer-full');
 const text=(el)=>el?.textContent?.trim()||'';
 const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value)n.textContent=value;return n};
 let opener=null,serial=0,closeTimer=0,loadController=null;
 function detail(label,value){
  if(!value)return;
  const section=el('section','drawer-detail');section.append(el('h3','',label),el('p','',value));copy.append(section)
 }
 function tags(stack){
  if(!stack)return;
  const section=el('section','drawer-detail'),list=el('div','drawer-tags');
  stack.split('·').map(t=>t.trim()).filter(Boolean).forEach(t=>list.append(el('span','',t)));
  section.append(el('h3','','Technologies'),list);copy.append(section)
 }
 function linkFor(a,label){
  if(!a?.getAttribute('href'))return null;
  const link=el('a','',label||text(a));link.href=a.href;
  if(a.target==='_blank'){link.target='_blank';link.rel='noopener noreferrer'}
  return link
 }
 function closeSheet(){
  if(!sheet.open||sheet.dataset.closing==='true')return;
  if(reduced.matches){sheet.close();return}
  sheet.dataset.closing='true';closeTimer=setTimeout(()=>{if(sheet.open)sheet.close()},220)
 }
 close.addEventListener('click',closeSheet);
 sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});
 sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()
 });
 sheet.addEventListener('close',()=>{
  clearTimeout(closeTimer);delete sheet.dataset.closing;root.classList.remove('project-drawer-open');
  ++serial;loadController?.abort();loadController=null;
  if(opener?.isConnected&&!opener.closest('[hidden],[inert]'))opener.focus({preventScroll:true});opener=null
 });
 let dragY=null;
 const handle=sheet.querySelector('.drawer-handle');
 handle.addEventListener('touchstart',e=>{dragY=e.touches[0]?.clientY??null},{passive:true});
 handle.addEventListener('touchend',e=>{if(dragY!==null&&e.changedTouches[0]?.clientY-dragY>55)closeSheet();dragY=null},{passive:true});
 handle.addEventListener('touchcancel',()=>{dragY=null},{passive:true});
 addEventListener('popstate',()=>{if(sheet.open)sheet.close()});

 // Include full case-study text and source links, with no embedded scripts or extra UI.
 // Only fetch an existing, same-origin case page; all immediate summary details remain visible.
 async function loadCase(a,version){
  if(!a)return;
  const url=new URL(a.href,location.href);
  if(url.origin!==location.origin||!/(nabra|npcs|devup|vision|inception)\.html$/.test(url.pathname))return;
  const controller=new AbortController();loadController=controller;
  try{
   const response=await fetch(url.href,{signal:controller.signal});
   if(!response.ok)return;
   const doc=new DOMParser().parseFromString(await response.text(),'text/html');
   if(version!==serial||!sheet.open)return;
   const fragment=document.createDocumentFragment();
   for(const key of ['problem','approach','evidence','code']){
    const source=doc.querySelector('#'+key+'.case-block');if(!source)continue;
    const section=el('section',''),header=text(source.querySelector('h2'));
    section.append(el('h3','',header));
    for(const node of source.querySelectorAll('h3,p,li,.source-links a')){
     if(node.closest('[aria-hidden=true],[data-nabra-example]'))continue;
     // Structured decision rows already expose their heading and paragraph separately.
     if(node.tagName==='LI'&&node.querySelector('h3,p,li'))continue;
     const value=text(node);if(!value)continue;
     if(node.tagName==='A'){
      const href=new URL(node.getAttribute('href'),url);if(!['https:','http:'].includes(href.protocol))continue;
      const link=el('a','',value);link.href=href.href;if(href.origin!==location.origin){link.target='_blank';link.rel='noopener noreferrer'}
      const p=el('p');p.append(link);section.append(p)
     }else section.append(el(node.tagName==='H3'?'h4':'p','',value))
    }
    if(section.children.length>1)fragment.append(section)
   }
   if(fragment.childNodes.length){full.replaceChildren(fragment);full.hidden=false}
  }catch(e){if(e.name!=='AbortError')console.debug('Extended case details unavailable; summary retained')}
 }
 function open(data,trigger){
  if(sheet.open)return;
  opener=trigger;const version=++serial;loadController?.abort();full.replaceChildren();full.hidden=true;copy.replaceChildren();
  title.textContent=data.title;kicker.textContent=data.meta;
  photo.src=data.image;photo.alt=data.caption||data.title;caption.textContent=[data.kind,data.caption].filter(Boolean).join(' · ');
  if(data.summary)copy.append(el('p','drawer-summary',data.summary));
  detail('My contribution',data.contribution);detail('Result',data.result);tags(data.stack);
  const actions=el('div','drawer-actions'),link=linkFor(data.link,data.link&&data.link.href.startsWith(location.origin)?'Read full case study':null);
  if(link)actions.append(link);if(data.note)actions.append(el('span','',data.note));if(actions.children.length)copy.append(actions);
  root.classList.add('project-drawer-open');root.removeAttribute('data-signature-pointer');
  sheet.showModal();scroll.scrollTop=0;close.focus({preventScroll:true});
  loadCase(data.link,version)
 }
 if(home){
  const tabs=[...home.querySelectorAll('[data-showcase-tab]')],panels=[...home.querySelectorAll('[data-showcase-panel]')];
  function openPanel(panel,tab,trigger){
   const proof=panel.querySelectorAll('.showcase-proof dd'),media=panel.querySelector('.showcase-visual');
   open({title:text(tab.querySelector('strong')),meta:text(panel.querySelector('.showcase-category')),summary:text(panel.querySelector('.showcase-problem')),contribution:text(proof[0]),result:text(proof[1]),stack:text(panel.querySelector('.showcase-stack')),image:media.querySelector('img').src,caption:text(media.querySelector('figcaption')),kind:'Project screenshot',link:panel.querySelector('.showcase-link')},trigger)
  }
  tabs.forEach((tab,i)=>{
   const panel=panels.find(p=>p.dataset.showcasePanel===tab.dataset.showcaseTab);
   if(!panel)return;
   tab.setAttribute('aria-haspopup','dialog');
   tab.addEventListener('click',()=>openPanel(panel,tab,tab));
   const link=panel.querySelector('.showcase-link');
   link.textContent='View project details';link.setAttribute('aria-haspopup','dialog');
   link.addEventListener('click',e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();openPanel(panel,tab,link)});
   panel.querySelector('.showcase-image')?.addEventListener('click',()=>openPanel(panel,tab,tab));
  })
 }
 if(gallery){
  gallery.querySelectorAll('.project-row').forEach(row=>{
   const button=row.querySelector('[data-preview-open]'), info=row.querySelector(':scope > div:not(.row-title)'),name=text(row.querySelector('h2'));
   if(!button||!info)return;
   // The existing preview control becomes the project heading itself, not an extra button.
   // Its stretched hit area makes the whole row interactive while retaining keyboard access.
   const heading=row.querySelector('h2');
   button.classList.add('project-title-action');
   button.setAttribute('aria-label',name+' — project details');button.setAttribute('aria-haspopup','dialog');
   button.textContent=name;
   heading.replaceChildren(button);
   const launch=()=>open({title:name,meta:text(row.querySelector('.meta')),summary:text(info.querySelector('p')),contribution:text(info.querySelector('.contribution')),stack:text(info.querySelector('.stack')),image:row.dataset.previewSrc,caption:row.dataset.previewCaption,kind:row.dataset.previewKind,link:row.querySelector('.row-link'),note:text(row.querySelector('.row-muted'))},button);
   // Capture replaces the old image-only Preview action; mobile image enlargement remains available.
   button.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();launch()},true);
   const cover=row.querySelector('[data-mobile-cover-open]');
   if(cover){
    cover.setAttribute('aria-label','View '+name+' project details');
    cover.setAttribute('aria-haspopup','dialog');
    cover.addEventListener('click',e=>{e.stopImmediatePropagation();e.preventDefault();launch()},true);
   }
   row.addEventListener('click',e=>{
    if(e.defaultPrevented||e.target.closest('a,button,input,textarea,select')||String(window.getSelection()).length)return;
    launch()
   });
  })
 }
 root.classList.add('drawer-ready');
})();
