import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import walnutImage from './assets/walnut.webp';
import walnutNormal from './assets/walnut-normal.webp';
import tableImage from './assets/table.webp';
import atelierHDR from './assets/atelier.hdr';
import atelierPlate from './assets/atelier-soft.webp';

function photoTexture(T, renderer, source, color = false) {
  const map = new T.TextureLoader().load(source);
  if (color) map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.rotation = Math.PI / 2;
  map.center.set(.5, .5);
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return map;
}

// Tiny pits and long polishing marks remain visible in the highlight on the rail.
function brassFinish(T) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 256;
  const ctx = canvas.getContext('2d'), pixels = ctx.createImageData(512,256);
  let seed = 8715;
  const random = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
  for (let y=0; y<256; y++){
    const stroke = random()*23;
    for (let x=0; x<512; x++){
      const i=4*(y*512+x);
      const patina=6*Math.sin(.036*x+2*Math.sin(.07*y))+5*Math.sin(.066*y-.026*x);
      const value=126+stroke+patina+random()*35;
      pixels.data.set([value,value,value,255],i);
    }
  }
  ctx.putImageData(pixels,0,0);
  for(let i=0;i<460;i++){
    const x=random()*512,y=random()*256;
    ctx.strokeStyle=random()>.32?'#ddd':'#555'; ctx.globalAlpha=.17+random()*.28;
    ctx.lineWidth=.3+random()*.45;ctx.beginPath();ctx.moveTo(x,y);
    ctx.lineTo(x+2+random()**2*39,y+random()*1.6-.8);ctx.stroke();
  }
  const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;
  return map;
}

function makePlaque(T) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 90;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 640, 90);
  for (const [pos, color] of [[0,'#796034'],[.24,'#dbb971'],[.48,'#a9874f'],[.78,'#b79a5d'],[1,'#775a31']]) gradient.addColorStop(pos,color);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 640, 90);
  ctx.strokeStyle = '#5b452c';
  ctx.lineWidth = 2;
  ctx.strokeRect(7,7,626,76);
  ctx.fillStyle = '#3d3020';
  ctx.font = '30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('W E A T H E R G L A S S', 320, 55);
  for (const x of [22,618]) {
    ctx.beginPath(); ctx.arc(x,45,4,0,Math.PI*2); ctx.fill();
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

export function createCase(T, scene, renderer) {
  const pmrem = new T.PMREMGenerator(renderer);
  const env=new HDRLoader().parse(atelierHDR.buffer.slice(atelierHDR.byteOffset,atelierHDR.byteOffset+atelierHDR.byteLength));
  const room=new T.DataTexture(env.data,env.width,env.height,T.RGBAFormat,T.HalfFloatType);
  room.mapping=T.EquirectangularReflectionMapping;room.colorSpace=T.LinearSRGBColorSpace;
  room.minFilter=room.magFilter=T.LinearFilter;room.flipY=true;room.needsUpdate=true;
  scene.environment=pmrem.fromEquirectangular(room).texture;
  scene.environmentRotation.y=.82;
  room.dispose();
  pmrem.dispose();
  scene.environmentIntensity = .38;
  scene.background = new T.Color('#37342b');
  scene.fog = new T.FogExp2('#37342b', .019);
  const root = new T.Group();
  scene.add(root);
  const texture = brassFinish(T);
  const brass = new T.MeshStandardMaterial({color:0xbd9056,metalness:.94,roughness:.56,roughnessMap:texture,bumpMap:texture,bumpScale:.0008,envMapIntensity:1.6});
  const antique = new T.MeshStandardMaterial({color:0x775131,metalness:.87,roughness:.79,roughnessMap:texture});
  const polish = new T.MeshStandardMaterial({color:0xe9c48d,metalness:.96,roughness:.35,roughnessMap:texture,envMapIntensity:1.9});
  const glassEdge = new T.MeshPhysicalMaterial({color:0x3b7669,roughness:.13,metalness:.16,emissive:0x245247,emissiveIntensity:.40,clearcoat:1});
  const grain=photoTexture(T,renderer,walnutImage,true), grainNormal=photoTexture(T,renderer,walnutNormal);
  const wood = new T.MeshPhysicalMaterial({map:grain,normalMap:grainNormal,normalScale:new T.Vector2(.26,.26),color:0xb9a192,roughness:.45,clearcoat:.38,clearcoatRoughness:.26});
  const darkWood = new T.MeshStandardMaterial({map:grain,normalMap:grainNormal,normalScale:new T.Vector2(.20,.20),color:0x715e54,roughness:.48});
  function box(x,y,z,w,h,d,mat,radius=0) {
    const geo=radius ? new RoundedBoxGeometry(w,h,d,2,Math.min(radius,w*.44,h*.44,d*.44)) : new T.BoxGeometry(w,h,d);
    const mesh = new T.Mesh(geo,mat);
    mesh.position.set(x,y,z);
    mesh.castShadow = mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }
  function cylinder(x,y,z,r1,r2,h,mat) {
    const mesh = new T.Mesh(new T.CylinderGeometry(r1,r2,h,20),mat);
    mesh.position.set(x,y,z);
    mesh.castShadow = true;
    root.add(mesh);
    return mesh;
  }
  // The stepped walnut plinth holds the terrain flush against the front glass.
  for (const [y,w,h,d,material] of [
    [-1.28,8.35,.10,6.02,darkWood],[-1.20,8.52,.09,6.16,wood],
    [-1.08,8.48,.18,6.11,wood],[-.963,8.60,.062,6.22,wood],
    [-.917,8.32,.042,5.99,antique],[-.885,8.22,.035,5.91,polish],
    [-.835,8.17,.094,5.87,brass]
  ]) box(0,y,0,w,h,d,material,.033);
  box(0,-1.086,3.062,1.64,.179,.022,antique,.008);
  const plaque = new T.Mesh(new T.PlaneGeometry(1.58,.157),new T.MeshStandardMaterial({map:makePlaque(T),metalness:.62,roughness:.32}));
  plaque.position.set(0,-1.086,3.075);
  root.add(plaque);
  const top = 4.52, bottom = -.81, height = top-bottom;
  for (const x of [-4.025,4.025]) for (const z of [-2.875,2.875]) {
    cylinder(x,(top+bottom)/2,z,.033,.038,height,brass);
    for(const [dy,r1,r2,h,m] of [[.07,.074,.088,.14,antique],[.13,.071,.073,.023,polish],[.18,.044,.064,.085,brass],[.23,.046,.046,.014,polish]]){
      cylinder(x,bottom+dy,z,r1,r2,h,m);
    }
    for(const [dy,r1,r2,h,m] of [[-.14,.048,.036,.053,antique],[-.105,.055,.055,.021,polish],[-.035,.066,.060,.125,brass],[.034,.071,.069,.018,polish],[.053,.046,.064,.027,antique],[.072,.033,.041,.019,polish]]){
      cylinder(x,top+dy,z,r1,r2,h,m);
    }
    const finial = new T.Mesh(new T.SphereGeometry(.05,20,12),brass);
    finial.scale.set(.92,1.16,.92); finial.position.set(x,top+.116,z);
    root.add(finial);
  }
  for (const z of [-2.875,2.875]) {
    box(0,top-.048,z,8.06,.095,.065,brass,.012);
    box(0,top-.085,z+Math.sign(z)*.026,8,.011,.024,polish,.004);
    box(0,top+.007,z,8.04,.024,.064,glassEdge,.005);
    box(0,bottom+.02,z,8.02,.048,.043,polish);
  }
  for (const x of [-4.025,4.025]) {
    box(x,top-.042,0,.062,.085,5.76,brass,.011);
    box(x,top+.006,0,.059,.025,5.77,glassEdge);
    box(x,bottom+.02,0,.041,.046,5.78,polish);
  }
  // Slotted fasteners at the joinery catch the low key light in a close shot.
  for(const x of [-3.9,3.9])for(const z of [-2.875,2.875]){
    const head=cylinder(x,top-.049,z+Math.sign(z)*.036,.024,.026,.014,polish);
    head.rotation.x=Math.PI/2;
    const slot=box(x,top-.049,z+Math.sign(z)*.044,.034,.004,.002,antique);
    slot.rotation.z=x*.13;
  }
  // Consolidating the static fittings keeps their bevels and collars cheap to draw.
  const byMaterial = new Map();
  for(const object of [...root.children]){
    if(object===plaque)continue;
    object.updateMatrix();
    const g=object.geometry.index?object.geometry.toNonIndexed():object.geometry.clone();
    g.applyMatrix4(object.matrix);
    const group=byMaterial.get(object.material) || [];
    group.push(g);byMaterial.set(object.material,group);
    root.remove(object);object.geometry.dispose();
  }
  for(const [material,parts] of byMaterial){
    const unified=new T.Mesh(mergeGeometries(parts,false),material);
    unified.castShadow=unified.receiveShadow=true;root.add(unified);
    parts.forEach(g=>g.dispose());
  }
  // Fresnel reflections stay on the glass while the interior remains legible.
  const wipeCanvas = document.createElement('canvas');
  wipeCanvas.width=512;wipeCanvas.height=320;
  const wipe=wipeCanvas.getContext('2d');
  wipe.fillStyle='white';wipe.fillRect(0,0,512,320);
  const wipeMap=new T.CanvasTexture(wipeCanvas);
  const glass = new T.ShaderMaterial({
    uniforms: { tint:{value:new T.Color('#a5c8af')},day:{value:1} },
    vertexShader:`varying vec3 wp; varying vec3 wn;
      void main(){wp=(modelMatrix*vec4(position,1.)).xyz;wn=normalize(mat3(modelMatrix)*normal);
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:`varying vec3 wp;varying vec3 wn; uniform vec3 tint;uniform float day;
      void main(){vec3 v=normalize(cameraPosition-wp);
      vec3 n=normalize(wn);vec3 r=reflect(-v,n);float f=pow(1.-abs(dot(n,v)),3.2);
      vec2 q=vec2(atan(r.x,r.z),asin(clamp(r.y,-1.,1.)));
      float strip=exp(-pow((q.x+.58)*5.6,2.))*smoothstep(-.36,.42,q.y);
      float divider=.64+.36*smoothstep(.015,.085,abs(q.x+.57));
      float silver=exp(-13.*abs(q.x-1.18))*smoothstep(-.8,.20,q.y);
      float pane=(.007+.045*f+.115*strip*divider+.075*silver)*(.42+.58*day);
      gl_FragColor=vec4(mix(tint,vec3(1.,.88,.70),strip),pane);}`,
    side:T.DoubleSide,transparent:true,depthWrite:false
  });
  const frontGlass = new T.ShaderMaterial({
    uniforms:{wet:{value:0},wipeMap:{value:wipeMap}},
    vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 coord; uniform sampler2D wipeMap;uniform float wet;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.545);}
      void main(){vec2 id=coord*vec2(245.,160.);vec2 cell=floor(id);
      vec2 p=fract(id)-vec2(.3+.4*hash(cell),.3+.45*hash(cell+17.));
      float drop=1.-smoothstep(.07,.32,length(p*vec2(1.,.77)));
      float v=texture2D(wipeMap,coord).r*wet;
      gl_FragColor=vec4(.80,.87,.84,v*(.15+drop*(.12+.38*hash(cell+7.))));}`,
    transparent:true,depthWrite:false,side:T.DoubleSide
  });
  function pane(w,h,x,y,z,ry,rx=0) {
    const p = new T.Mesh(new T.PlaneGeometry(w,h),glass);
    p.position.set(x,y,z); p.rotation.set(rx,ry,0); p.renderOrder=6;root.add(p);
  }
  for(const z of [-2.87,2.87]) pane(8.04,height,0,(top+bottom)/2,z,0);
  const front=new T.Mesh(new T.PlaneGeometry(8.04,height),frontGlass);
  front.position.set(0,(top+bottom)/2,2.879);front.renderOrder=7;root.add(front);
  for(const x of [-4.02,4.02]) pane(5.74,height,x,(top+bottom)/2,0,Math.PI/2);
  pane(8.04,5.74,0,top,0,0,-Math.PI/2);
  const tableMap = photoTexture(T,renderer,tableImage,true); tableMap.repeat.set(7,8);
  const table = new T.Mesh(new T.PlaneGeometry(95,70),new T.MeshStandardMaterial({map:tableMap,color:0x8b867b,roughness:.61,envMapIntensity:.3}));
  table.rotation.x = -Math.PI/2;
  table.position.set(0,-1.34,20);
  table.receiveShadow = true;
  scene.add(table);
  const wallMaterial=new T.MeshStandardMaterial({color:0x585d59,roughness:.98});
  const backPhoto=new T.TextureLoader().load(atelierPlate);backPhoto.colorSpace=T.SRGBColorSpace;
  wallMaterial.onBeforeCompile=shader=>{
    shader.uniforms.atelier={value:backPhoto};
    shader.vertexShader='varying vec3 studioPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstudioPoint=(modelMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='varying vec3 studioPoint;uniform sampler2D atelier;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 wall=studioPoint.xy;
      float wash=exp(-dot((wall-vec2(-4.,2.0))*vec2(.13,.18),(wall-vec2(-4.,2.0))*vec2(.13,.18)));
      float mullion=exp(-pow((wall.x+.58*wall.y+4.)*1.62,2.))*.38
                  +exp(-pow((wall.x+.58*wall.y+8.3)*1.45,2.))*.25;
      vec3 tint=mix(vec3(.14,.22,.24),vec3(.67,.64,.52),wash*(1.-mullion));
      vec2 uv=vec2(.355-atan(wall.x*.15)*.159,.49+atan((wall.y-2.)*.15)*.318);
      vec3 studio=texture2D(atelier,uv).rgb;
      diffuseColor.rgb*=tint*(.36+1.93*studio)*(.71+.29*smoothstep(-1.3,1.6,wall.y));`);
  };
  const back = new T.Mesh(new T.PlaneGeometry(100,42),wallMaterial);
  back.position.set(0,16,-6.8);back.receiveShadow=true;scene.add(back);
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = contactCanvas.height = 128;
  const pen = contactCanvas.getContext('2d');
  const shade = pen.createRadialGradient(64,64,12,64,64,64);
  shade.addColorStop(0,'rgba(19,13,9,.8)'); shade.addColorStop(.58,'rgba(17,12,8,.65)'); shade.addColorStop(1,'transparent');
  pen.fillStyle=shade;pen.fillRect(0,0,128,128);
  const shadow = new T.Mesh(new T.PlaneGeometry(12.6,8.3),new T.MeshBasicMaterial({map:new T.CanvasTexture(contactCanvas),transparent:true,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.set(.27,-1.33,.22);scene.add(shadow);
  let lastWipe=null;
  return {
    wetness(amount,day=1){frontGlass.uniforms.wet.value=amount;glass.uniforms.day.value=day;front.visible=amount>.007;},
    resetWipe(){lastWipe=null;wipe.fillStyle='white';wipe.fillRect(0,0,512,320);wipeMap.needsUpdate=true;},
    endWipe(){lastWipe=null;},
    wipe(ray) {
      const hit=ray.intersectObject(front)[0];
      if(!hit){lastWipe=null;return;}
      const x=hit.uv.x*512,y=(1-hit.uv.y)*320;
      const n=lastWipe?Math.max(1,Math.ceil(Math.hypot(x-lastWipe.x,y-lastWipe.y)/6)):1;
      for(let i=1;i<=n;i++){
        const px=lastWipe?lastWipe.x+(x-lastWipe.x)*i/n:x,py=lastWipe?lastWipe.y+(y-lastWipe.y)*i/n:y;
        const g=wipe.createRadialGradient(px,py,4,px,py,16);
        g.addColorStop(0,'black');g.addColorStop(1,'rgba(0,0,0,0)');
        wipe.fillStyle=g;wipe.fillRect(px-16,py-16,32,32);
      }
      lastWipe={x,y};wipeMap.needsUpdate=true;
    }
  };
}
