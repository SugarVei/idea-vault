import * as T from 'three';
import { createCase } from './case.js';
import { createLandscape } from './landscape.js';
import { createWeather } from './weather.js';
import { createSoundscape } from './audio.js';
import { createHUD } from './hud.js';
import { createOptics } from './optics.js';
import { createCameraTour } from './camera-tour.js';
import { createWildlife } from './wildlife.js';

const clamp = T.MathUtils.clamp;
const notice = document.getElementById('notice');
const canvas = document.getElementById('world');
function start() {
  const renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .93;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(35,1,.08,105);
  const cabinet = createCase(T,scene,renderer);
  const land = createLandscape(T,scene);
  const weather = createWeather(T,scene);
  const wildlife = createWildlife(T,scene);
  const lens = createOptics(T,renderer,camera);
  const tour = createCameraTour(T,camera);
  const audio = createSoundscape();
  const hemisphere = new T.HemisphereLight(0xfff4db,0x705e40,1.28);
  const key = new T.DirectionalLight(0xffe3af,2.6);
  key.position.set(-5,8,3);key.castShadow=true;
  key.shadow.mapSize.set(1536,1536);
  Object.assign(key.shadow.camera,{left:-6.5,right:6.5,top:6.0,bottom:-5.8,near:.4,far:30});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.00026;key.shadow.normalBias=.018;
  const rim = new T.DirectionalLight(0xc5dfef, .54);
  rim.position.set(2,5,-4);
  const wallLight = new T.PointLight(0xffe5b6,34,20,2);
  wallLight.position.set(-3.5,4.7,-2.8);
  scene.add(key,key.target,hemisphere,rim,wallLight);
  const state={tool:'hand',season:0,hour:15+50/60,playing:false,sound:false,rain:0,wind:0,snow:0,fog:0,hidden:false,fullscreen:false,daylight:1,touring:false};
  const tools=['hand','wind','cloud','fog','glass'];
  const homeTarget=new T.Vector3(0,1.25,0),target=homeTarget.clone();
  const view={az:.295,el:.365,zoom:1};
  let width,height,fitDistance,elapsed=0,last=performance.now(),hudAge=1,wet=0,shadowHour=-1;
  let renderScale=1, pixelBudget=1, frameSum=0, frameCount=0, fastWindows=0;
  scene.userData.renderScale=1;
  let active=null, pinch=null,stormUntil=0, windUntil=0, fogUntil=0;
  let lastSqueeze=-1,lastBrush=-1,lastStorm=-1;
  const pointers=new Map();
  const ray=new T.Raycaster();
  const uv=new T.Vector2(), plane=new T.Plane(new T.Vector3(0,1,0),0);
  const groundhit=new T.Vector3();
  const daySky=new T.Color('#554f40'), nightSky=new T.Color('#101825'), bg=new T.Color();
  const warm=new T.Color('#ffe5af'), late=new T.Color('#ffb47b'), silver=new T.Color('#a6c8ff');
  const hemisphereDay=new T.Color('#daebfb'),hemisphereNight=new T.Color('#b0cadf');
  function positionCamera(){
    const d=fitDistance*view.zoom, flat=d*Math.cos(view.el);
    camera.position.set(target.x+Math.sin(view.az)*flat,target.y+d*Math.sin(view.el),target.z+Math.cos(view.az)*flat);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }
  function setResolution(){
    renderer.setPixelRatio(pixelBudget*renderScale);
    renderer.setSize(width,height,false);lens.resize(renderScale);
    scene.userData.renderScale=renderScale;
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    if(!width||!height)return;
    pixelBudget=Math.min(devicePixelRatio || 1,1.7,Math.sqrt(2800000/(width*height)));
    setResolution();camera.aspect=width/height;camera.updateProjectionMatrix();
    const halfFov=Math.tan(camera.fov*Math.PI/360);
    // Include the corners nearest the camera in the fit, including the glass finials.
    const out=new T.Vector3(Math.sin(.295)*Math.cos(.365),Math.sin(.365),Math.cos(.295)*Math.cos(.365));
    const right=new T.Vector3(out.z,0,-out.x).normalize(),up=new T.Vector3().crossVectors(out,right);
    fitDistance=0;
    for(const x of [-4.3,4.3])for(const y of [-1.33,4.63])for(const z of [-3.1,3.1]){
      const p=new T.Vector3(x,y,z).sub(homeTarget);
      fitDistance=Math.max(fitDistance,p.dot(out)+Math.max(Math.abs(p.dot(right))/(halfFov*camera.aspect*.91),Math.abs(p.dot(up))/(halfFov*.905)));
    }
    fitDistance*=width>height*1.12?.92:.96;
    if(state.touring)tour.update(0);else positionCamera();
  }
  function updateRay(x,y){
    uv.set(x/width*2-1,1-y/height*2);ray.setFromCamera(uv,camera);
  }
  function planeHit(y) {
    plane.constant=-y;
    if(!ray.ray.intersectPlane(plane,groundhit)) return null;
    return {x:groundhit.x,z:groundhit.z};
  }
  function hitWorld(y=.75){
    const p=planeHit(y);
    return p && Math.abs(p.x)<4.28 && Math.abs(p.z)<3.08?p:null;
  }
  function pickedCloud(){
    const hit=ray.intersectObjects(weather.clouds,true)[0];
    if(!hit)return null;
    let obj=hit.object;
    while(obj && !obj.userData.weatherCloud)obj=obj.parent;
    return obj||null;
  }
  function cloudAtPoint(p) {
    return weather.clouds.reduce((a,b)=>a.position.distanceToSquared(p)<b.position.distanceToSquared(p)?a:b);
  }
  function chooseTool(tool){
    if(!tools.includes(tool))return;
    if(state.touring)stopTour(true);
    state.tool=tool;canvas.style.cursor=tool==='hand'?'grab':'crosshair';
    if(tool==='glass')cabinet.resetWipe();
    hud.render();
  }
  function season(index){state.season=(index+4)%4;hud.render();}
  function hour(n){state.hour=((n%24)+24)%24;hud.render();}
  function reset(){state.touring=false;target.copy(homeTarget);Object.assign(view,{az:.295,el:.365,zoom:1});positionCamera();hud.render();}
  function stopTour(keepShot){
    if(!state.touring)return;
    if(!keepShot){reset();return;}
    state.touring=false;target.copy(tour.subject);
    const delta=camera.position.clone().sub(target),d=delta.length();
    view.az=Math.atan2(delta.x,delta.z);view.el=Math.asin(delta.y/d);view.zoom=d/fitDistance;
    hud.render();
  }
  function toggleTour(){
    if(state.touring){stopTour(false);return;}
    tour.start(target);state.touring=true;hud.render();
  }
  function showHide(){state.hidden=!state.hidden;hud.render();}
  function play(){state.playing=!state.playing;hud.render();}
  async function toggleAudio(){
    try{state.sound=await audio.toggle();hud.render();}
    catch{hud.hint('Sound is unavailable in this browser.');}
  }
  async function fullscreen(){
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
      else hud.hint('This browser already uses its largest available view.');
    }catch{hud.hint('Full screen is unavailable in this window.');}
  }
  const hud=createHUD(state,{
    setTool:chooseTool,setSeason:season,setHour:hour,togglePlay:play,toggleSound:toggleAudio,
    toggleFullscreen:fullscreen,toggleHidden:showHide,toggleTour,resetView:reset
  });
  document.addEventListener('fullscreenchange',()=>{state.fullscreen=Boolean(document.fullscreenElement);hud.render();});
  function strike(cloud){
    if(elapsed-lastStorm<.8)return;
    weather.lightning(cloud);audio.thunder();lastStorm=elapsed;
    stormUntil=elapsed+3.5;hud.hint('Thunder');
  }
  function applyBrush(g,x,y,first=false){
    updateRay(x,y);
    if(g.kind==='glass'){cabinet.wipe(ray);return;}
    const p=hitWorld(g.kind==='wind'?1.35:.7);
    if(!p)return;
    if(g.kind==='wind' && (first || g.hit)){
      const dx=first?.27:p.x-g.hit.x,dz=first?.04:p.z-g.hit.z;
      weather.gust(p.x,p.z,dx,dz);
      windUntil=elapsed+1.8;
    } else if(g.kind==='fog' && (first||elapsed-lastBrush>.045)){
      weather.brush(p.x,p.z);fogUntil=elapsed+2.2;lastBrush=elapsed;
    } else if(g.kind==='cloud' && (first||elapsed-lastBrush>.15)){
      const cloud=cloudAtPoint(new T.Vector3(p.x,3.6,p.z));
      weather.moveCloud(cloud,p.x,p.z);weather.squeeze(cloud,first?.9:.36);
      stormUntil=elapsed+2.5;lastBrush=elapsed;
    }
    g.hit=p;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0 && e.button!==2)return;
    stopTour(true);
    canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size===2){
      const [a,b]=[...pointers.values()];
      pinch={distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),zoom:view.zoom};
      active=null;return;
    }
    if(pointers.size>2)return;
    updateRay(e.clientX,e.clientY);
    const cloud=state.tool==='hand'||state.tool==='cloud'?pickedCloud():null;
    const sun=state.tool==='hand' && ray.intersectObject(weather.sun,true).length>0;
    const kind=e.button===2?'orbit':sun?'sun':cloud?'grab':state.tool==='hand'?'orbit':state.tool;
    active={id:e.pointerId,kind,cloud,x:e.clientX,y:e.clientY,downX:e.clientX,downY:e.clientY,
      start:elapsed,startHour:state.hour,shake:0,dir:0,turnX:e.clientX,shakeAt:elapsed,hit:null};
    if(kind==='grab'){
      const p=planeHit(cloud.position.y);
      active.offset=p?{x:cloud.position.x-p.x,z:cloud.position.z-p.z}:{x:0,z:0};
      weather.squeeze(cloud,.28);lastSqueeze=elapsed;
    } else if(kind!=='orbit'&&kind!=='sun')applyBrush(active,e.clientX,e.clientY,true);
    canvas.style.cursor=['orbit','grab','sun'].includes(kind)?'grabbing':'crosshair';
  });
  canvas.addEventListener('pointermove',e=>{
    if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pinch && pointers.size>=2){
      const [a,b]=[...pointers.values()];
      view.zoom=clamp(pinch.zoom*pinch.distance/Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),.23,1.65);
      positionCamera();return;
    }
    const g=active;
    if(!g||g.id!==e.pointerId)return;
    const x=e.clientX,y=e.clientY,dx=x-g.x,dy=y-g.y;
    updateRay(x,y);
    if(g.kind==='orbit'){
      view.az=clamp(view.az-dx*.006,-1.32,1.32);view.el=clamp(view.el+dy*.004,.075,.98);
      positionCamera();
    } else if(g.kind==='sun'){
      hour(g.startHour-(x-g.downX)/Math.max(360,width*.78)*17-(y-g.downY)/height*7);
    } else if(g.kind==='grab'){
      const p=planeHit(g.cloud.position.y);
      if(p)weather.moveCloud(g.cloud,p.x+g.offset.x,p.z+g.offset.z);
      if(Math.abs(x-g.turnX)>Math.max(9,Math.min(22,width*.02))){
        const dir=Math.sign(x-g.turnX);
        if(elapsed-g.shakeAt>.62)g.shake=0;
        if(g.dir!==0&&dir!==g.dir)g.shake++;
        g.dir=dir;g.turnX=x;g.shakeAt=elapsed;
        if(g.shake>=2){strike(g.cloud);g.shake=0;}
      }
    } else applyBrush(g,x,y);
    g.x=x;g.y=y;
  });
  function end(e){
    pointers.delete(e.pointerId);
    if(pointers.size<2)pinch=null;
    if(!active||active.id!==e.pointerId)return;
    if(active.kind==='grab' && e.type==='pointerup'){
      weather.squeeze(active.cloud,.62);
      stormUntil=Math.max(stormUntil,elapsed+1);
    }
    cabinet.endWipe();
    active=null;canvas.style.cursor=state.tool==='hand'?'grab':'crosshair';
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,end);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();stopTour(true);view.zoom=clamp(view.zoom*Math.exp(clamp(e.deltaY,-150,150)*.00155),.23,1.65);positionCamera();
  },{passive:false});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('dblclick',()=>{if(state.tool==='hand')reset();});
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.target?.matches('input,select,textarea'))return;
    const k=e.key.toLowerCase();
    if(k===' '&&e.target instanceof HTMLButtonElement)return;
    if(k===' '){e.preventDefault();play();}
    else if(k==='h')showHide();else if(k==='m')toggleAudio();else if(k==='f')fullscreen();else if(k==='c')toggleTour();
    else if(k==='r'||k==='home')reset();else if(/^[1-5]$/.test(k))chooseTool(tools[Number(k)-1]);
    else if(k==='arrowleft'||k==='arrowright'){
      if(e.target!==canvas)return;
      e.preventDefault();stopTour(true);view.az=clamp(view.az+(k==='arrowleft'?-.10:.10),-1.32,1.32);positionCamera();
    }
  });
  function frame(now){
    const gap=Math.max(0,now-last),dt=Math.min(gap/1000,.16);last=now;
    if(!document.hidden){
      if(elapsed>1 && gap>0 && gap<550){
        frameSum+=gap;frameCount++;
        if(frameCount===24){
          const average=frameSum/frameCount;
          fastWindows=average<20?fastWindows+1:0;
          const before=renderScale;
          if(average>37)renderScale=Math.max(.62,renderScale*(average>56?.80:.90));
          else if(fastWindows>=7){renderScale=Math.min(1,renderScale+.07);fastWindows=0;}
          if(Math.abs(renderScale-before)>.005)setResolution();
          frameCount=frameSum=0;
        }
      }
      elapsed+=dt;
      if(state.playing)state.hour=(state.hour+dt*.105)%24;
      if(active?.kind==='grab' && elapsed-active.start>.15 && elapsed-lastSqueeze>.13){
        weather.squeeze(active.cloud,.26);stormUntil=elapsed+.35;lastSqueeze=elapsed;
      }
      const smoothing=1-Math.exp(-dt*1.8);
      state.rain+=((elapsed<stormUntil?.42:0)-state.rain)*smoothing;
      state.fog+=((elapsed<fogUntil?.28:0)-state.fog)*smoothing;
      state.wind+=((elapsed<windUntil?.86:0)-state.wind)*smoothing;
      state.snow+=((state.season===3?.38:0)-state.snow)*smoothing;
      const angle=(state.hour-6)/12*Math.PI;
      state.daylight=clamp((Math.sin(angle)+.12)/.70,0,1);
      hemisphere.intensity=.45+.31*state.daylight;
      hemisphere.color.copy(hemisphereNight).lerp(hemisphereDay,state.daylight);
      key.position.set(Math.cos(angle)*8.2,2.8+Math.abs(Math.sin(angle))*5.2,.3);
      if(Math.abs(state.hour-shadowHour)>.06){renderer.shadowMap.needsUpdate=true;shadowHour=state.hour;}
      if(state.daylight<.03)key.color.copy(silver);
      else key.color.copy(late).lerp(warm,clamp(Math.sin(angle)*1.20,0,1));
      key.intensity=(.53+2.75*state.daylight)*(1-state.rain*.67);
      wallLight.intensity=4+21*state.daylight;rim.intensity=.66+.61*state.daylight;
      scene.environmentIntensity=.25+.53*state.daylight;
      scene.background.copy(bg.copy(nightSky).lerp(daySky,state.daylight));
      scene.fog.color.copy(bg);
      wet+=((state.tool==='glass'?.96:state.rain*.60)-wet)*smoothing;
      cabinet.wetness(wet,state.daylight);
      land.update(dt,elapsed,state);weather.update(dt,elapsed,state);wildlife.update(dt,elapsed,state);
      audio.update(state,elapsed);
      hudAge+=dt;
      if(hudAge>.17){hud.render();hudAge=0;}
      if(state.touring)tour.update(dt);
      lens.render(scene,state.touring?tour.subject:target,key,state,elapsed);
    }
    requestAnimationFrame(frame);
  }
  resize();window.addEventListener('resize',resize);
  chooseTool('hand');weather.update(0,0,state);land.update(0,0,state);
  if(new URLSearchParams(location.search).get('view')==='film')toggleTour();
  lens.render(scene,target,key,state,0);notice.remove();
  requestAnimationFrame(frame);
}
canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  if(document.getElementById('notice'))return;
  const status=document.createElement('div');status.id='notice';status.textContent='The graphics context was interrupted. Reopen the page to restore the glasshouse.';
  document.body.append(status);
});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
requestAnimationFrame(()=>setTimeout(()=>{
  try{start();}catch(error){
    console.error(error);
    notice.querySelector('span').textContent='To explore this scene, open it in a WebGL 2 browser with hardware acceleration enabled.';
  }
},0));
