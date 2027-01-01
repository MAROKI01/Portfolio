// Lazy-load the 3D viewer only on eligible desktop devices. The glass poster is always available.
const host=document.querySelector('[data-processor-signature]');
if(host){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const desktop=matchMedia('(min-width: 721px)');
 let started=false, visible=false;
 function canLoad(){return desktop.matches&&!motion.matches&&!document.hidden&&!navigator.connection?.saveData}
 async function start(){
  if(started||!visible||!canLoad()) return;
  started=true;
  try{
   if(document.documentElement.classList.contains('welcome-active')){
    await new Promise(resolve=>setTimeout(resolve,1800));
   }
   if(!canLoad()){started=false;return}
   const {mountProcessor}=await import('./assets/processor/viewer.min.js');
   await mountProcessor(host);
  }catch(error){
   host.dataset.ready='false';console.warn('Processor preview fallback:',error?.message||error);
  }
 }
 const schedule=()=>{if(!visible||!canLoad())return; if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:1200});else setTimeout(start,400)};
 const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;schedule()},{rootMargin:'0px',threshold:.08});
 observer.observe(host);
 motion.addEventListener('change',schedule);desktop.addEventListener('change',schedule);
 document.addEventListener('visibilitychange',schedule);
}
