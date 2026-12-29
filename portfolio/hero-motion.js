/* Cursor-responsive illustrated portrait. A small GPU mesh bends only the head and neck;
   shoulders and torso stay exactly in place. The source picture remains the accessible fallback. */
(() => {
 'use strict';
 const hero=document.querySelector('.home-page .layered-hero');
 const portrait=hero?.querySelector('.portrait'), img=portrait?.querySelector('picture img');
 if(!hero||!portrait||!img)return;
 const fine=matchMedia('(min-width:721px) and (hover:hover) and (pointer:fine)');
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const allowed=()=>fine.matches&&!reduce.matches;
 let canvas,gl,program,texture,buf,indexBuf,yawLoc,pitchLoc,observer,resizeObserver;
 let active=false,visible=true,initialized=false,ready=false,frame=0,last=0,targetX=0,targetY=0,x=0,y=0,bounds=null;
 let vertexCount=0,headX=0,headY=0;
 const limit=(v,l,h)=>Math.max(l,Math.min(h,v));
 const vertexSource=`
 attribute vec2 a_uv;
 uniform float u_yaw;
 uniform float u_pitch;
 varying vec2 v_uv;
 void main(){
   vec2 p=a_uv;
   float cx=.478;
   float dx=p.x-cx;
   // Blend out through the collar; never move torso pixels.
   float neck=1.0-smoothstep(.285,.445,p.y);
   float side=1.0-smoothstep(.205,.36,abs(dx));
   float influence=neck*side;
   // A rounded face has more projected depth at the nose than at the ears.
   float ellipse=max(0.0,1.0-pow(dx/.206,2.0));
   float front=sqrt(ellipse);
   float faceBand=1.0-smoothstep(.25,.40,abs(p.y-.18));
   float depth=(.048+.122*front)*faceBand;
   float a=u_yaw*influence;
   float b=u_pitch*influence;
   float px=cx+dx*cos(a)+depth*sin(a);
   float py=p.y + depth*sin(b)*.75 + dx*sin(a)*-.038;
   p=vec2(px,py);
   gl_Position=vec4(p.x*2.0-1.0,1.0-p.y*2.0,0.0,1.0);
   v_uv=a_uv;
 }`;
 const fragmentSource=`
 precision mediump float;
 uniform sampler2D u_image;
 varying vec2 v_uv;
 void main(){gl_FragColor=texture2D(u_image,v_uv);}
 `;
 function shader(type,source){
   const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){gl.deleteShader(s);return null}
   return s
 }
 function paint(){
   if(!gl||!active)return;
   gl.clear(gl.COLOR_BUFFER_BIT);
   gl.uniform1f(yawLoc,x);gl.uniform1f(pitchLoc,y);
   gl.drawElements(gl.TRIANGLES,vertexCount,gl.UNSIGNED_SHORT,0);
 }
 function size(){
   if(!active||!gl)return;
   const r=portrait.getBoundingClientRect();bounds=hero.getBoundingClientRect();
   const drawnWidth=Math.min(r.width,r.height*.75), drawnHeight=drawnWidth*4/3;
   headX=r.left+(r.width-drawnWidth)/2+drawnWidth*.478-bounds.left;
   headY=r.bottom-drawnHeight+drawnHeight*.18-bounds.top;
   const width=Math.min(img.naturalWidth||1086,Math.ceil(Math.min(r.width,r.height*.75)*Math.min(devicePixelRatio||1,1.5)));
   if(width<1)return; const height=Math.round(width*4/3);
   if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height)}
   paint();
 }
 function tick(now){
   frame=0;if(!active||!visible||document.hidden)return;
   const dt=last?Math.min(50,now-last):16;last=now;
   const ease=1-Math.exp(-dt/95);
   x+=(targetX-x)*ease;y+=(targetY-y)*ease;
   if(Math.abs(targetX-x)<.0007)x=targetX;if(Math.abs(targetY-y)<.0007)y=targetY;
   paint();if(x!==targetX||y!==targetY)frame=requestAnimationFrame(tick);else last=0;
 }
 function schedule(){if(active&&visible&&!document.hidden&&!frame)frame=requestAnimationFrame(tick)}
 function neutral(immediate=false){targetX=0;targetY=0;if(immediate){if(frame)cancelAnimationFrame(frame);frame=0;last=0;x=0;y=0;paint()}else schedule()}
 function enable(){
   if(!allowed()||!img.complete||!img.naturalWidth||!img.naturalHeight||document.hidden)return;
   if(initialized){if(!ready||!gl||gl.isContextLost())return;active=true;portrait.dataset.motionReady='true';size();return;}
   initialized=true;canvas=document.createElement('canvas');canvas.className='portrait-motion';canvas.setAttribute('aria-hidden','true');
   gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,preserveDrawingBuffer:false});
   if(!gl)return;
   const vs=shader(gl.VERTEX_SHADER,vertexSource),fs=shader(gl.FRAGMENT_SHADER,fragmentSource);if(!vs||!fs)return;
   program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
   gl.useProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
   yawLoc=gl.getUniformLocation(program,'u_yaw');pitchLoc=gl.getUniformLocation(program,'u_pitch');
   const uv=gl.getAttribLocation(program,'a_uv');const cols=40,rows=52,verts=[],indices=[];
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)verts.push(i/cols,j/rows);
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;indices.push(a,b,c,b,d,c)}
   vertexCount=indices.length;
   buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
   gl.enableVertexAttribArray(uv);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
   indexBuf=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuf);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
   texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)}catch{return}
   gl.uniform1i(gl.getUniformLocation(program,'u_image'),0);gl.clearColor(0,0,0,0);
   gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();disable()});
   // If context is lost, stay on the original image for the rest of the visit.
   portrait.append(canvas);ready=true;active=true;size();portrait.dataset.motionReady='true';
   if('ResizeObserver'in window){resizeObserver=new ResizeObserver(size);resizeObserver.observe(portrait)}
 }
 function disable(){
   neutral(true);active=false;delete portrait.dataset.motionReady;
 }
 function refresh(){if(allowed())enable();else disable()}
 hero.addEventListener('pointerenter',()=>{bounds=hero.getBoundingClientRect()},{passive:true});
 hero.addEventListener('pointermove',e=>{
   if(!active||!allowed()||e.pointerType!=='mouse'||document.documentElement.classList.contains('welcome-active'))return;
   const r=bounds||(bounds=hero.getBoundingClientRect());
   // Track horizontally across the whole hero and subtly follow the vertical position.
   const sx=e.clientX-r.left-headX,sy=e.clientY-r.top-headY;
   targetX=limit(sx/Math.max(1,sx<0?headX:r.width-headX),-1,1)*.39;
   targetY=limit(sy/Math.max(1,sy<0?headY:r.height-headY),-1,1)*.17;
   schedule();
 },{passive:true});
 hero.addEventListener('pointerleave',()=>neutral(),{passive:true});
 addEventListener('resize',()=>{bounds=null;if(active)size()},{passive:true});
 addEventListener('scroll',()=>{bounds=null},{passive:true});
 addEventListener('blur',()=>neutral(true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)neutral(true);else refresh()});
 if('IntersectionObserver'in window){observer=new IntersectionObserver(es=>{
   visible=es[0].isIntersecting;if(!visible)neutral(true);else if(active)paint();
 });observer.observe(hero)}
 fine.addEventListener?.('change',refresh);reduce.addEventListener?.('change',refresh);
 img.addEventListener('load',()=>{
   if(active&&gl&&!gl.isContextLost()){try{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);size()}catch{disable()}}
   else refresh();
 });
 if(img.complete)refresh();
})();
