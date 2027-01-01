import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
export async function mountProcessor(host){
 const slot=host.querySelector('.processor-canvas'),button=host.querySelector('.processor-motion');
 const motion=matchMedia('(prefers-reduced-motion: reduce)'),desktop=matchMedia('(min-width:721px)');
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setClearColor(0x000000,0);
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.4));
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 renderer.transmissionResolutionScale=.65;
 slot.append(renderer.domElement);
 const scene=new THREE.Scene();
 const pmrem=new THREE.PMREMGenerator(renderer);
 const room=new RoomEnvironment();const env=pmrem.fromScene(room,.12);
 scene.environment=env.texture;scene.environmentIntensity=1.0;room.dispose();pmrem.dispose();
 const key=new THREE.DirectionalLight(0xfff1df,4.0);key.position.set(3,5,4);scene.add(key);
 const fill=new THREE.DirectionalLight(0xd9e6ff,2.0);fill.position.set(-4,3,1);scene.add(fill);
 const rim=new THREE.DirectionalLight(0xff6d19,3);rim.position.set(1,1,-5);scene.add(rim);
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 let gltf;
 try{gltf=await loader.loadAsync(new URL('./nt-processor.glb',import.meta.url).href)}
 catch(e){renderer.dispose();env.dispose();renderer.domElement.remove();throw e}
 const model=gltf.scene;scene.add(model);
 const camera=new THREE.OrthographicCamera(-4.8,4.8,4.8,-4.8,.1,100);
 camera.position.set(7.8,7.1,8.5);camera.lookAt(0,0,0);
 const mixer=new THREE.AnimationMixer(model);
 const clip=gltf.animations.find(a=>a.name==='Processor_Explode_Rotate')||gltf.animations[0];
 if(!clip){renderer.dispose();env.dispose();renderer.domElement.remove();throw new Error('Animation missing')}
 mixer.clipAction(clip).play();
 const render=()=>renderer.render(scene,camera);
 const resize=()=>{const {width,height}=slot.getBoundingClientRect();if(!width||!height)return;const aspect=width/height;
  camera.left=-4.7*aspect;camera.right=4.7*aspect;camera.top=4.7;camera.bottom=-4.7;camera.updateProjectionMatrix();renderer.setSize(width,height,false);render()};
 let raf=0,last=0,visible=true,paused=false,failed=false;
 const active=()=>visible&&!paused&&!motion.matches&&desktop.matches&&!document.hidden&&!failed;
 const tick=(now)=>{raf=0;if(!active()){last=0;return}if(!last)last=now;if(now-last>=32){mixer.update(Math.min((now-last)/1000,.10));last=now;render()}raf=requestAnimationFrame(tick)};
 const sync=()=>{if(active()){if(!raf){last=0;raf=requestAnimationFrame(tick)}}else{if(raf)cancelAnimationFrame(raf);raf=0;last=0;}};
 const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;sync()},{threshold:.05});io.observe(host);
 const ro=new ResizeObserver(resize);ro.observe(slot);
 const updateButton=()=>{button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',paused?'Play processor animation':'Pause processor animation');button.title=button.getAttribute('aria-label')};
 button.addEventListener('click',()=>{paused=!paused;updateButton();sync()});
 document.addEventListener('visibilitychange',sync);
 for(const mq of [motion,desktop])mq.addEventListener('change',()=>{host.dataset.ready=String(!motion.matches&&desktop.matches&&!failed);button.hidden=motion.matches||!desktop.matches||failed;sync()});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();failed=true;host.dataset.ready='false';button.hidden=true;sync();host.dispatchEvent(new CustomEvent('processor-context-lost'))});
 resize();host.dataset.ready=String(!motion.matches&&desktop.matches);button.hidden=motion.matches||!desktop.matches;sync();
}
