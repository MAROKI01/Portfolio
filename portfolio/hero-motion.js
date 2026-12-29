/* A lightweight animated illustration: turn the head toward the cursor while the
   shoulders stay stationary. A 2D slice-mesh uses the original portrait, with
   no GPU requirement, extra downloads or animation loop when idle. */
(() => {
 'use strict';
 const hero=document.querySelector('.home-page .layered-hero');
 const portrait=hero?.querySelector('.portrait'),img=portrait?.querySelector('picture img');
 if(!hero||!portrait||!img)return;
 const fine=matchMedia('(min-width:721px) and (hover:hover) and (pointer:fine)');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const allowed=()=>fine.matches&&!reduced.matches;
 let canvas,ctx,source,sourceCtx,active=false,visible=true,frame=0,last=0,x=0,y=0,tx=0,ty=0,bounds,headX=0,headY=0;
 let bands=[],width=0,height=0;
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 function smooth(a,b,v){const f=clamp((v-a)/(b-a),0,1);return f*f*(3-2*f)}
 const cuts=[0,.24,.29,.37,.478,.58,.67,.72,1];
 function warpX(u,v){
   const cx=.478,dx=u-cx,neck=1-smooth(.285,.44,v),edge=1-smooth(.205,.36,Math.abs(dx));
   const a=x*neck*edge;
   const depth=(.048+.122*Math.sqrt(Math.max(0,1-(dx/.206)**2)))*(1-smooth(.25,.40,Math.abs(v-.18)));
   return clamp(cx+dx*Math.cos(a)+depth*Math.sin(a),0,1);
 }
 function warpY(v){return clamp(v+y*.047*(1-smooth(.26,.44,v)),0,1)}
 function draw(){
   if(!active||!ctx||!width||!height||!img.naturalWidth)return;
   ctx.clearRect(0,0,width,height);
   if(Math.abs(x)<.0001&&Math.abs(y)<.0001){ctx.drawImage(source,0,0,width,height);return}
   const sw=source.width,sh=source.height;
   const split=bands[bands.length-1];
   // Rest of the portrait is a single unchanged draw, not a moving overlay.
   ctx.drawImage(source,0,split*sh,sw,(1-split)*sh,0,Math.round(split*height),width,height-Math.round(split*height));
   for(let j=0;j<bands.length-1;j++){
     const a=bands[j],b=bands[j+1],mid=(a+b)/2;
     const top=Math.round(warpY(a)*height),bottom=Math.round(warpY(b)*height);if(bottom<=top)continue;
     let left=0;
     for(let i=0;i<cuts.length-1;i++){
       const u=cuts[i],v=cuts[i+1],right=i===cuts.length-2?width:Math.round(warpX(v,mid)*width);
       if(right>left)ctx.drawImage(source,u*sw,a*sh,(v-u)*sw,(b-a)*sh,left,top,right-left,bottom-top);
       left=right;
     }
   }
 }
 function size(){
   if(!active)return;
   const r=portrait.getBoundingClientRect();bounds=hero.getBoundingClientRect();
   const drawnWidth=Math.min(r.width,r.height*.75),drawnHeight=drawnWidth*4/3;
   headX=r.left+(r.width-drawnWidth)/2+drawnWidth*.478-bounds.left;
   headY=r.bottom-drawnHeight+drawnHeight*.18-bounds.top;
   if(drawnWidth<1)return;
   const w=Math.min(img.naturalWidth,Math.ceil(drawnWidth*Math.min(devicePixelRatio||1,1.25))),h=Math.round(w*4/3);
   if(w!==width||h!==height){width=w;height=h;canvas.width=w;canvas.height=h;
     source.width=w;source.height=h;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';const n=Math.max(28,Math.ceil(h*.44/5));bands=Array.from({length:n+1},(_,i)=>i/n*.44);
   }
   sourceCtx.clearRect(0,0,width,height);sourceCtx.drawImage(img,0,0,width,height);draw();
 }
 function tick(now){
   frame=0;if(!active||!visible||document.hidden)return;
   const dt=last?Math.min(50,now-last):16;last=now;
   const ease=1-Math.exp(-dt/100);x+=(tx-x)*ease;y+=(ty-y)*ease;
   if(Math.abs(tx-x)<.0008)x=tx;if(Math.abs(ty-y)<.0008)y=ty;
   draw();
   if(x!==tx||y!==ty)frame=requestAnimationFrame(tick);else last=0;
 }
 function schedule(){if(active&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(tick)}
 function reset(now=false){tx=0;ty=0;if(now){if(frame)cancelAnimationFrame(frame);frame=0;last=0;x=0;y=0;draw()}else schedule()}
 function refresh(){
   if(!allowed()){reset(true);active=false;delete portrait.dataset.motionReady;return}
   if(!img.complete||!img.naturalWidth||document.hidden)return;
   if(!canvas){canvas=document.createElement('canvas');canvas.className='portrait-motion';canvas.setAttribute('aria-hidden','true');ctx=canvas.getContext('2d',{alpha:true});if(!ctx){canvas=null;return}source=document.createElement('canvas');sourceCtx=source.getContext('2d',{alpha:true});if(!sourceCtx){canvas=null;return}portrait.append(canvas)}
   active=true;size();if(width&&height)portrait.dataset.motionReady='true';
 }
 hero.addEventListener('pointerenter',()=>{bounds=hero.getBoundingClientRect()},{passive:true});
 hero.addEventListener('pointermove',e=>{
   if(!active||!allowed()||e.pointerType!=='mouse'||document.documentElement.classList.contains('welcome-active'))return;
   const r=bounds||(bounds=hero.getBoundingClientRect());
   const sx=e.clientX-r.left-headX,sy=e.clientY-r.top-headY;
   tx=clamp(sx/Math.max(1,sx<0?headX:r.width-headX),-1,1)*.43;
   ty=clamp(sy/Math.max(1,sy<0?headY:r.height-headY),-1,1)*.16;schedule();
 },{passive:true});
 hero.addEventListener('pointerleave',()=>reset(),{passive:true});
 addEventListener('resize',()=>{bounds=null;if(active)size()},{passive:true});
 addEventListener('scroll',()=>{bounds=null},{passive:true});
 addEventListener('blur',()=>reset(true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset(true);else refresh()});
 if('IntersectionObserver'in window){new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(!visible)reset(true);else if(active)draw()}).observe(hero)}
 if('ResizeObserver'in window)new ResizeObserver(()=>{if(active)size()}).observe(portrait);
 fine.addEventListener?.('change',refresh);reduced.addEventListener?.('change',refresh);img.addEventListener('load',refresh);refresh();
})();
