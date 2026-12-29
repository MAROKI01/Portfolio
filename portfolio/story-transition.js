/* Scroll-linked handoff, independent of the existing map chapter controller.
   Only runs near the seam, with native scrolling and reversible, bounded motion. */
(()=>{
 'use strict';
 const exp=document.querySelector('#experience'),about=document.querySelector('#about');
 if(!exp||!about)return;
 const mode=matchMedia('(min-width:801px) and (min-height:540px) and (prefers-reduced-motion:no-preference)');
 const clamp=x=>Math.max(0,Math.min(1,x));
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
 let frame=0,near=true,previous='';
 function clear(){
  delete exp.dataset.storyHandoff;delete about.dataset.storyHandoff;
  exp.style.removeProperty('--handoff-out');about.style.removeProperty('--handoff-in');
  previous='';
 }
 function render(){
  frame=0;if(!mode.matches){clear();return}
  const top=about.getBoundingClientRect().top,h=Math.max(1,innerHeight);
  // Keep the outgoing sticky heading readable through the final experience.
  // Then, as About enters the same viewport, trade the left/right composition.
  const out=ease((.76*h-top)/(.49*h));
  const incoming=ease((.84*h-top)/(.81*h));
  const a=out.toFixed(3),b=incoming.toFixed(3),state=a+':'+b;
  if(previous===state)return;
  previous=state;
  exp.dataset.storyHandoff='true';about.dataset.storyHandoff='true';
  exp.style.setProperty('--handoff-out',a);about.style.setProperty('--handoff-in',b);
 }
 function schedule(){if(!frame&&mode.matches&&near)frame=requestAnimationFrame(render)}
 function configure(){
  if(frame){cancelAnimationFrame(frame);frame=0}
  if(!mode.matches){clear();return}
  previous='';render();
 }
 if('IntersectionObserver'in window){
  const inRange=new Map([[exp,false],[about,false]]);
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(e=>inRange.set(e.target,e.isIntersecting));near=[...inRange.values()].some(Boolean);
   if(near)schedule();
  },{rootMargin:'45% 0px'});
  observer.observe(exp);observer.observe(about);
 }
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',configure,{passive:true});
 addEventListener('pageshow',configure);
 mode.addEventListener?.('change',configure);configure();
})();