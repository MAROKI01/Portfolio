/* A short multilingual greeting followed by a low-resolution canvas directional pixel wave. */
(() => {
 'use strict';
 const root=document.documentElement, screen=document.getElementById('welcome-screen');
 if(!root.classList.contains('welcome-active') || !screen)return;
 const word=screen.querySelector('#welcome-word'), canvas=screen.querySelector('#welcome-pixels');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const greetings=[
  {word:'Hello',lang:'en',bg:'#ff782d',fg:'#19110b'},
  {word:'Bonjour',lang:'fr',bg:'#9a3c14',fg:'#fff'},
  {word:'سلام',lang:'ar',bg:'#f5e9d7',fg:'#17120d'},
  {word:'Azul',lang:'zgh',bg:'#000000',fg:'#fff'}
 ];
 const small=matchMedia('(max-width:720px)').matches;
 const dwell=small?300:335, dissolveLength=small?520:720;
 let timer=0,frame=0,done=false,wordMotion;
 const clean=()=>{
  if(done)return;done=true;
  clearTimeout(timer);cancelAnimationFrame(frame);wordMotion?.cancel();
  root.classList.remove('welcome-active');root.classList.add('welcome-revealed');
  screen.remove();document.removeEventListener('keydown',onKey,true);
  document.removeEventListener('wheel',clean,true);
  document.removeEventListener('touchmove',clean,true);
  document.removeEventListener('visibilitychange',onVisibility);
  window.removeEventListener('pagehide',clean);
  motion.removeEventListener?.('change',onMotion);
 };
 function onKey(event){if(event.key==='Tab'||event.key==='Escape'||event.key==='PageDown'||event.key===' '||event.key==='ArrowDown')clean()}
 function onVisibility(){if(document.hidden)clean()}
 function onMotion(event){if(event.matches)clean()}
 document.addEventListener('keydown',onKey,true);
 document.addEventListener('wheel',clean,{capture:true,passive:true});
 document.addEventListener('touchmove',clean,{capture:true,passive:true});
 document.addEventListener('visibilitychange',onVisibility);
 window.addEventListener('pagehide',clean,{once:true});
 screen.addEventListener('pointerdown',clean,{once:true});
 motion.addEventListener?.('change',onMotion);
 if(motion.matches||document.hidden){clean();return}
 function dissolve(){
  const context=canvas.getContext('2d',{alpha:true});
  if(!context){clean();return}
  // One canvas pixel = one screen tile. A slightly staggered radial front travels outward.
  const tile=small?19:22;
  const cols=Math.ceil(screen.clientWidth/tile), rows=Math.ceil(screen.clientHeight/tile);
  if(!cols||!rows){clean();return}
  canvas.width=cols;canvas.height=rows;
  context.fillStyle=greetings[3].bg;context.fillRect(0,0,cols,rows);
  const cx=(cols-1)/2,cy=(rows-1)/2;
  const cells=Array.from({length:cols*rows},(_,i)=>{
   const x=i%cols,y=Math.floor(i/cols);
   // Jitter is limited to the moving front: distant tiles cannot disappear early.
   const radius=Math.hypot(x-cx,y-cy)+Math.sin(x*12.9898+y*78.233)*.65;
   return {x,y,radius};
  }).sort((a,b)=>a.radius-b.radius);
  const outerRadius=cells[cells.length-1].radius+.1;
  screen.dataset.dissolving='true';
  let cleared=0,start;
  const tick=now=>{
   if(done)return;
   if(start===undefined)start=now;
   const elapsed=Math.min(1,(now-start)/dissolveLength);
   const progress=elapsed*elapsed*(3-2*elapsed);
   const radius=outerRadius*progress;
   while(cleared<cells.length&&cells[cleared].radius<=radius){
    const {x,y}=cells[cleared++];context.clearRect(x,y,1,1)
   }
   if(elapsed===1){clean();return}
   frame=requestAnimationFrame(tick);
  };
  frame=requestAnimationFrame(tick);
 }
 function show(index){
  if(done||!root.classList.contains('welcome-active')){clean();return}
  const greeting=greetings[index];
  screen.style.backgroundColor=greeting.bg;screen.style.color=greeting.fg;
  word.lang=greeting.lang;word.dir=greeting.lang==='ar'?'rtl':'ltr';word.textContent=greeting.word;
  wordMotion?.cancel();
  wordMotion=word.animate?.([{opacity:0,transform:'translate3d(0,12px,0)'},{opacity:1,transform:'none'}],{duration:160,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
  timer=setTimeout(()=>{if(index===greetings.length-1){screen.style.backgroundColor='';dissolve()}else show(index+1)},dwell);
 }
 show(0);
})();
