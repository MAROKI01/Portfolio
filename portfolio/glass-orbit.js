// Each shape is an actual extruded glass mesh, ray-traced into a transparent turntable loop.
// The near semicircle passes in front of the chest; the far semicircle passes behind the portrait.
const orbit=document.querySelector('[data-glass-orbit]');
if(orbit){
 const names=['python','pytorch','langgraph','postgresql'];
 const logos=names.map(n=>orbit.querySelector('[data-glass-logo="'+n+'"]'));
 const button=orbit.parentElement.querySelector('.glass-orbit-motion');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(min-width:721px)');
 let visible=true,paused=false,frame=0,t=0,last=0,base=1,bounds={width:1,height:1};
 const videos=new Map();
 const eligible=i=>desktop.matches||i<2;
 const active=()=>visible&&!paused&&!reduce.matches&&!document.hidden&&!navigator.connection?.saveData;
 function layout(now=0){
    const {width:w,height:h}=bounds,large=desktop.matches;
    // Full elliptical circuit around the portrait, with natural depth switching.
    const angle=now*2*Math.PI/24,rx=large?w*.414:w*.355,ry=large?h*.27:h*.255;
    const centerX=w*.515,centerY=large?h*.445:h*.52;
    const initial=[Math.PI*1.23,Math.PI*1.78,Math.PI*.77,Math.PI*.22];
    logos.forEach((el,i)=>{
      let a=initial[i]+angle;
      if(!large)a=(i===0?Math.PI*.84:Math.PI*1.84)+angle;
      const depth=.5+.5*Math.sin(a),x=centerX+rx*Math.cos(a),y=centerY+ry*Math.sin(a);
      const sizeVariation=[.92,1.10,.76,.88][i];
      const scale=(.68+.55*depth)*sizeVariation;
      // Farther glass is smaller and slightly dimmer. Near glass has a subtle optical defocus.
      const blur=large?(.1+.65*Math.pow(depth,2)):(.08+.4*Math.pow(depth,2));
      el.style.filter='blur('+blur.toFixed(2)+'px)';
      el.style.opacity=(.72+.28*depth).toFixed(3);
      // Switch depth at the lateral points, where the object is beside the silhouette.
      el.dataset.front=String(Math.sin(a)>0);
      const tilt=.09*Math.sin(a+1.1);
      el.style.transform='translate3d('+(x-base/2)+'px,'+(y-base/2)+'px,0) scale('+scale+') rotate('+tilt+'rad)';
    });
 }
 function resize(){
    const r=orbit.getBoundingClientRect();bounds={width:r.width,height:r.height};
    base=(desktop.matches?Math.min(120,Math.max(74,r.width*.182)):Math.min(79,Math.max(61,r.width*.204)))*1.4;
    for(const el of logos){el.style.left='0';el.style.top='0';el.style.setProperty('--orbit-size',base+'px')}
    layout(reduce.matches?0:t)
 }
 function ensureVideo(i){
    if(videos.has(i)||!eligible(i))return;
    const el=logos[i],v=document.createElement('video');
    if(!v.canPlayType('video/webm; codecs="vp9"'))return;
    v.muted=true;v.loop=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-hidden','true');
    v.src='assets/glass-orbit/'+names[i]+'.webm?v=4';el.append(v);videos.set(i,v);
    v.addEventListener('loadedmetadata',()=>{if(Number.isFinite(v.duration)&&v.duration>0)v.currentTime=(i*.67)%v.duration},{once:true});
    v.addEventListener('playing',()=>el.dataset.playing='true');
    v.addEventListener('error',()=>{el.dataset.playing='false';v.remove();videos.delete(i)});
    if(active())v.play().catch(()=>{})
 }
 function updateVideos(){
    for(let i=0;i<logos.length;i++){
      if(active()&&eligible(i))ensureVideo(i);
      const v=videos.get(i);
      if(v){if(active()&&eligible(i))v.play().catch(()=>{});else v.pause()}
    }
 }
 function tick(stamp){frame=0;if(!active()){last=0;return}if(!last)last=stamp;if(stamp-last>=32){t+=Math.min((stamp-last)/1000,.11);last=stamp;layout(t)}frame=requestAnimationFrame(tick)}
 function sync(){if(active()&&!frame){last=0;frame=requestAnimationFrame(tick)}else if(!active()&&frame){cancelAnimationFrame(frame);frame=0;last=0}updateVideos()}
 button.hidden=reduce.matches;button.addEventListener('click',()=>{paused=!paused;button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',paused?'Play glass logo animation':'Pause glass logo animation');button.title=button.getAttribute('aria-label');sync()});
 new ResizeObserver(resize).observe(orbit);
 new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()},{threshold:.08}).observe(orbit);
 document.addEventListener('visibilitychange',sync);
 for(const mq of [reduce,desktop])mq.addEventListener('change',()=>{button.hidden=reduce.matches;resize();sync()});
 resize();sync();
}
