// Load native 3D only when eligible; use a transparent pre-rendered loop when WebGL is absent.
const host=document.querySelector('[data-processor-signature]');
if(host){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const desktop=matchMedia('(min-width:721px)');
 let started=false,visible=false,video=null,videoPaused=false;
 const animate=()=>!motion.matches&&!document.hidden&&!navigator.connection?.saveData;
 const updateVideo=()=>{if(!video)return;if(visible&&animate()&&!videoPaused){video.play().catch(()=>{});}else video.pause()};
 function startVideo(){
  if(video){updateVideo();return}
  host.dataset.ready='false';
  if(!animate())return;
  const old=host.querySelector('.processor-motion'),button=old.cloneNode(true);old.replaceWith(button);
  const v=document.createElement('video');
  if(!v.canPlayType('video/webm; codecs="vp9"'))return;
  v.className='processor-video';v.muted=true;v.loop=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-hidden','true');
  v.src='assets/processor/rotation.webm';host.append(v);video=v;
  const updateButton=()=>{button.setAttribute('aria-pressed',String(videoPaused));button.setAttribute('aria-label',videoPaused?'Play processor animation':'Pause processor animation');button.title=button.getAttribute('aria-label')};
  button.addEventListener('click',()=>{videoPaused=!videoPaused;updateButton();updateVideo()});
  v.addEventListener('playing',()=>{host.dataset.fallback='true';button.hidden=false;updateButton()});
  v.addEventListener('error',()=>{host.dataset.fallback='false';button.hidden=true;v.remove();video=null});
  updateVideo();
 }
 async function start(){
  if(started||!visible||!animate())return;
  started=true;
  if(!desktop.matches){startVideo();return}
  try{
   if(document.documentElement.classList.contains('welcome-active'))await new Promise(resolve=>setTimeout(resolve,1800));
   if(!animate()){started=false;return}
   const probe=document.createElement('canvas');const gl=probe.getContext('webgl2');
   if(!gl){startVideo();return}
   gl.getExtension('WEBGL_lose_context')?.loseContext();
   const {mountProcessor}=await import('./assets/processor/viewer.min.js?v=2');
   await mountProcessor(host);
  }catch(error){console.warn('Using processor animation fallback:',error?.message||error);startVideo()}
 }
 const schedule=()=>{updateVideo();if(!visible||!animate())return;if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:1200});else setTimeout(start,400)};
 const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;schedule()},{threshold:.08});observer.observe(host);
 host.addEventListener('processor-context-lost',startVideo);
 motion.addEventListener('change',schedule);desktop.addEventListener('change',schedule);
 document.addEventListener('visibilitychange',schedule);
}
