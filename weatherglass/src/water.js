import { Reflector } from 'three/addons/objects/Reflector.js';

// Depth and bank distance are measured from the same riverbed that trims the
// surface. The lake, rapids, exposed front section and falling curtain share it.
export function createWater(T, scene, basin) {
  const {surfaceGeometry, cutawayGeometry, ground, shore, riverX, waterZ, cliffZ} = basin;
  const group = new T.Group();
  group.name = 'Water, spindrift and reflections';
  scene.add(group);
  const lakeY = waterZ(2.2);
  const fallsX=riverX(cliffZ), fallTop=waterZ(cliffZ-.19,fallsX),fallBase=waterZ(cliffZ+.24,fallsX);
  const standardWidth=480,slowWidth=304;
  const mirror = new Reflector(new T.PlaneGeometry(1, 1), {
    textureWidth: standardWidth, textureHeight: 336, multisample: 0, clipBias: .0012
  });
  mirror.position.y = lakeY + .009;
  mirror.rotation.x = -Math.PI / 2;
  mirror.updateMatrixWorld(true);
  const localPlane = mirror.matrixWorld.clone().invert();
  const light = new T.Vector3(-3.6, 4.5, 3.02);
  const uniforms = {
    clock: {value: 0}, breeze: {value: 0}, rain: {value: 0}, daylight: {value: 1},
    frost: {value: 0}, sunPos: {value: light}, lakeY: {value: lakeY},
    reflection: {value: mirror.getRenderTarget().texture}, reflectionMatrix: {value: new T.Matrix4()},
    fallLimits:{value:new T.Vector4(fallsX,cliffZ,fallBase,fallTop)}
  };
  const math = `
    float hash(vec2 p) {
      vec3 k=fract(vec3(p.xyx)*vec3(.1031,.1093,.0973));
      k+=dot(k,k.yzx+33.33);
      return fract((k.x+k.y)*k.z);
    }
    float noise2(vec2 p) {
      vec2 c=floor(p), f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash(c),hash(c+vec2(1.,0.)),f.x),mix(hash(c+vec2(0.,1.)),hash(c+vec2(1.)),f.x),f.y);
    }
    float sat(float v) {return clamp(v,0.,1.);}
  `;
  const skyUniforms = 'uniform float clock,breeze,rain,daylight,frost,lakeY; uniform vec3 sunPos;';
  const waterVertex = `
    attribute vec3 hydrology;
    varying vec3 world, hydro;
    varying vec4 reflectAt;
    uniform mat4 reflectionMatrix;
    void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      hydro=hydrology;
      reflectAt=reflectionMatrix*vec4(world.x,world.y,world.z,1.);
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }
  `;
  function attachDepth(geometry) {
    const p=geometry.getAttribute('position'), values=new Float32Array(p.count*3);
    for(let i=0;i<p.count;i++) {
      const x=p.getX(i), z=p.getZ(i);
      values[i*3]=Math.max(0,waterZ(z,x)-ground(x,z));
      values[i*3+1]=-shore(x,z);
      values[i*3+2]=Math.abs(x-riverX(z));
    }
    geometry.setAttribute('hydrology',new T.BufferAttribute(values,3));
  }
  attachDepth(surfaceGeometry);
  attachDepth(cutawayGeometry);
  const surfaceMaterial = new T.ShaderMaterial({
    uniforms, vertexShader: waterVertex, side: T.DoubleSide,
    fragmentShader: `
      varying vec3 world,hydro; varying vec4 reflectAt;
      uniform sampler2D reflection;uniform vec4 fallLimits;
      ${skyUniforms}
      ${math}
      vec2 rainNormal(vec2 p) {
        vec2 cell=floor(p), f=fract(p)-.5;
        float seed=hash(cell);
        vec2 offset=(vec2(seed,hash(cell+73.7))-.5)*.34;
        vec2 delta=f-offset;
        float d=length(delta), phase=fract(clock*(.65+seed*.24)+seed*4.);
        float ring=d-phase*.47;
        return delta/max(.04,d)*sin(92.*ring)*exp(-36.*abs(ring))*(1.-phase)*smoothstep(.0,.10,phase);
      }
      void main(){
        vec2 p=world.xz;
        // The free-falling water is drawn as separate translucent streams.
        if(abs(p.x-fallLimits.x)<.32 && abs(p.y-fallLimits.y)<.28 && world.y>fallLimits.z+.022 && world.y<fallLimits.w-.009)discard;
        float river=1.-smoothstep(.72,1.76,p.y);
        float lake=1.-river;
        float band=noise2(p*vec2(2.,3.)+vec2(clock*.06,0.));
        vec2 wp=vec2(p.x+.037*sin(p.y*4.+clock*.28),p.y);
        float t=clock*(.66+breeze*.35);
        float a=dot(wp,vec2(7.,21.))+t*1.15+band*3.;
        float b=dot(wp,vec2(19.,-11.))+t*.81;
        float c=dot(wp,vec2(3.2,44.))+t*1.8+1.3*sin(wp.x*7.+t*.32);
        vec2 slope=vec2(.023*cos(a)+.032*cos(b)+.013*cos(c),.058*cos(a)-.018*cos(b)+.046*cos(c));
        slope*=mix(.58,1.54,breeze)*mix(.71,1.20,band);
        slope+=rain*.26*(rainNormal(p*5.)+.38*rainNormal(p*7.6+.42));
        vec3 N=normalize(vec3(slope.x,1.,slope.y));
        vec3 V=normalize(cameraPosition-world),L=normalize(sunPos-world);
        float NdV=sat(dot(N,V)), depth=clamp(hydro.x,0.,.73);
        float shallow=exp(-depth*8.6);
        vec2 bed=p + .085*slope*min(depth*5.,1.);
        float stones=noise2(bed*42.)*.6+noise2(bed*91.)*.4;
        float sand=noise2(bed*vec2(7.,9.));
        vec3 deep=vec3(.013,.094,.108), shallows=vec3(.145,.235,.177);
        vec3 water=mix(deep,shallows,shallow);
        water*=.76+.23*noise2(p*4.)+shallow*(stones*.54+sand*.20);
        float lens=sin(bed.x*19.+bed.y*5.+clock*.48+sin(bed.y*12.-clock*.31))
                  +.65*sin(bed.y*22.+bed.x*7.-clock*.28);
        float caustic=pow(max(0.,1.-abs(lens)*2.8),3.);
        water+=vec3(.080,.13,.082)*caustic*exp(-depth*3.5)*(.2+.8*daylight);
        vec2 uv=reflectAt.xy/reflectAt.w;
        vec2 warped=clamp(uv+slope*(.024+.019*(1.-NdV)),vec2(.002),vec2(.998));
        vec3 reflected=texture2D(reflection,warped).rgb;
        float fresnel=.17+.66*pow(1.-NdV,2.25);
        vec3 col=mix(water*mix(vec3(.21,.38,.54),vec3(1.),daylight),reflected,fresnel*(.36+.64*lake));
        vec3 H=normalize(V+L);
        float gleam=pow(max(0.,dot(N,H)),mix(230.,110.,breeze));
        col+=vec3(1.0,.78,.51)*gleam*(.09+.84*daylight);
        // Broken bankside lace and the short white riffles of the stream.
        float edging=1.-smoothstep(.014,.098,max(0.,hydro.y));
        float wavelets=sin(p.x*31.+p.y*45.-3.*clock + noise2(p*12.)*9.);
        float lace=edging*smoothstep(.78,.97,wavelets)*(.18+.35*rain);
        vec2 stretch=vec2((p.x+sin(p.y*2.)*.2)*39.,p.y*13.-clock*2.7);
        float riffle=smoothstep(.63,.90,noise2(stretch))*smoothstep(.34,.78,noise2(p*9.-clock*.29));
        col=mix(col,vec3(.47,.66,.61)*(.32+.68*daylight),lace+riffle*river*.64);
        vec2 plume=(p-vec2(fallLimits.x+.012,fallLimits.y+.31))/vec2(.155,.26);
        float radius=length(plume), boil=noise2(p*vec2(54.,67.)-vec2(0.,clock*2.6));
        float bubblesAtFoot=exp(-1.65*radius*radius)*(.27+.48*smoothstep(.39,.77,boil));
        float outward=exp(-radius*1.3)*smoothstep(.60,.98,sin(radius*16.-clock*3.8+boil*3.));
        col=mix(col,vec3(.67,.78,.73)*(.29+.71*daylight),sat(bubblesAtFoot+.18*outward));
        float ice=frost*(.32+.68*smoothstep(.10,.88,noise2(p*6.+.5*noise2(p*21.))))*(1.-river*.78);
        float bubbles=smoothstep(.80,.96,noise2(p*77.));
        col=mix(col,vec3(.25,.42,.45)*(.55+.44*daylight)+bubbles*.13,ice*.79);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const surface=new T.Mesh(surfaceGeometry,surfaceMaterial);
  surface.name='Reflecting alpine water'; group.add(surface);
  let lastCapture=-Infinity,lastAspect=0,frame=0,captureFrame=-Infinity,capturedDay=-1;
  let lastFrame=0, frameMs=18, slow=false;
  const temporarilyHidden=[];
  const cameraAt=new T.Vector3(Infinity,Infinity,Infinity), rotationAt=new T.Quaternion();
  surfaceGeometry.computeBoundingBox();
  const waterBounds=surfaceGeometry.boundingBox,clipPoint=new T.Vector4(),viewProjection=new T.Matrix4();
  function restrictCapture(camera,rt){
    // Only texels sampled by water need a reflected fragment. Mirror the
    // surface bounds onto the real camera, with room for the wave distortion.
    viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    let minU=1,maxU=0,minV=1,maxV=0;
    for(const x of [waterBounds.min.x,waterBounds.max.x])for(const y of [waterBounds.min.y,waterBounds.max.y])for(const z of [waterBounds.min.z,waterBounds.max.z]){
      clipPoint.set(x,2*mirror.position.y-y,z,1).applyMatrix4(viewProjection);
      if(clipPoint.w<.12){rt.scissorTest=false;return;}
      const u=.5+.5*clipPoint.x/clipPoint.w,v=.5+.5*clipPoint.y/clipPoint.w;
      minU=Math.min(u,minU);minV=Math.min(v,minV);maxU=Math.max(u,maxU);maxV=Math.max(v,maxV);
    }
    const left=Math.max(0,Math.floor(minU*rt.width)-12),bottom=Math.max(0,Math.floor(minV*rt.height)-12);
    const right=Math.min(rt.width,Math.ceil(maxU*rt.width)+12),top=Math.min(rt.height,Math.ceil(maxV*rt.height)+12);
    rt.scissor.set(left,bottom,Math.max(0,right-left),Math.max(0,top-bottom));
    rt.scissorTest=true;
  }
  surface.onBeforeRender=(renderer,world,camera)=>{
    if(!camera.isPerspectiveCamera || world.overrideMaterial || camera===mirror.camera)return;
    frame++;
    const time=performance.now();
    if(lastFrame)frameMs+=.10*(Math.min(145,time-lastFrame)-frameMs);
    lastFrame=time;
    const scale=world.userData.renderScale??1;
    // Separate entry/exit thresholds avoid reallocating as resolution settles.
    if(scale<.79 || frameMs>49)slow=true;
    else if(scale>.90 && frameMs<28)slow=false;
    const moved=cameraAt.distanceToSquared(camera.position)>.00009 || rotationAt.angleTo(camera.quaternion)>.0015 || camera.aspect!==lastAspect;
    const relit=Math.abs(uniforms.daylight.value-capturedDay)>.12;
    // Bound the share of draws spent on reflections on software GPUs too.
    const interval=moved?(slow?275:100):(slow?920:590);
    const frameInterval=moved?(slow?3:2):(slow?9:8);
    if(!relit && (time-lastCapture<interval || frame-captureFrame<frameInterval))return;
    lastCapture=time;lastAspect=camera.aspect;captureFrame=frame;capturedDay=uniforms.daylight.value;
    cameraAt.copy(camera.position);rotationAt.copy(camera.quaternion);
    const rt=mirror.getRenderTarget(), width=slow?slowWidth:standardWidth;
    if(width!==rt.width)rt.setSize(width,slow?208:336);
    restrictCapture(camera,rt);
    for(const object of world.userData.reflectionExclusions??[]){
      if(object?.visible){object.visible=false;temporarilyHidden.push(object);}
    }
    group.visible=false;
    try {mirror.onBeforeRender(renderer,world,camera);}
    finally {
      group.visible=true;
      for(const object of temporarilyHidden)object.visible=true;
      temporarilyHidden.length=0;
    }
    uniforms.reflectionMatrix.value.copy(mirror.material.uniforms.textureMatrix.value).multiply(localPlane);
  };
  const crossSection=new T.Mesh(cutawayGeometry,new T.ShaderMaterial({
    uniforms, vertexShader:waterVertex, side:T.DoubleSide,transparent:true,depthWrite:false,
    fragmentShader:`
      varying vec3 world,hydro; ${skyUniforms} ${math}
      void main(){
        float d=max(0.,lakeY+.009-world.y), frac=sat(d/max(.055,hydro.x));
        vec2 p=vec2(world.x+world.z,world.y);
        float bands=noise2(p*vec2(11.,25.)+vec2(clock*.09,.0));
        float strand=sin(p.x*18.+p.y*31.+2.*sin(p.x*8.-p.y*33.+clock*.46)+clock*.6);
        float rays=pow(.5+.5*strand,7.)*(.35+.65*bands);
        vec3 col=mix(vec3(.052,.31,.305),vec3(.014,.12,.145),smoothstep(.01,.43,d));
        col+=vec3(.035,.12,.10)*rays*exp(-d*2.4);
        col*=.84+.19*bands;
        col+=vec3(.32,.49,.39)*exp(-d*160.);
        col=mix(col,vec3(.28,.42,.43),frost*.32*exp(-d*21.));
        col*=mix(vec3(.19,.35,.46),vec3(1.),daylight);
        gl_FragColor=vec4(col,.58+.24*(1.-frac));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }));
  crossSection.renderOrder=2;group.add(crossSection);

  let seed=18077;
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  // Overlapping, perforated rivulets leave the cliff visible between them.
  // At the lip they remain compact; aeration spreads them toward the basin.
  const positions=[], uv=[], seeds=[], indices=[];
  const center=fallsX, top=fallTop,bottom=fallBase;
  function curtain(u,v){
    const side=u*2-1;
    const x=center+side*(.128+.029*v)+.006*Math.sin(v*3.5);
    const offset=.042*Math.sin(30*(x-riverX(cliffZ))+.3)+.025*Math.cos(56*(x-riverX(cliffZ)));
    const z=cliffZ+offset-.055+.22*Math.sin(v*1.27)+.029*v;
    const y=top+.016-(top-bottom+.012)*Math.pow(v,1.52)+.010*Math.sin(17.*u);
    return [x,y,z];
  }
  const ny=22;
  for(let strand=0;strand<44;strand++){
    const u=(strand+rand()*.6)/44, phase=rand(), thick=rand();
    const halfWidth=.0008+thick*thick*.0059,shear=(rand()-.5)*.045;
    const offset=rand()*.055;
    const start=positions.length/3;
    for(let j=0;j<=ny;j++){
      const v=j/ny, p=curtain(u,v), fanning=halfWidth*(1.+v*v*(2.+2.3*phase));
      const wobble=shear*v*v+.004*Math.sin(phase*29+v*7.)*v;
      for(const sign of [-1,1]){
        positions.push(p[0]+wobble+sign*fanning,p[1],p[2]+offset*(.32+.68*v));
        uv.push((sign+1)*.5,v);seeds.push(phase,thick,u);
      }
      if(j<ny){
        const k=start+j*2;
        indices.push(k,k+2,k+1,k+1,k+2,k+3);
      }
    }
  }
  const fallGeo=new T.BufferGeometry();
  fallGeo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  fallGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  fallGeo.setAttribute('seed',new T.Float32BufferAttribute(seeds,3));
  fallGeo.setIndex(indices);
  const curtainMesh=new T.Mesh(fallGeo,new T.ShaderMaterial({
    uniforms,transparent:true,side:T.DoubleSide,depthWrite:false,
    vertexShader:`
      attribute vec3 seed;varying vec2 at;varying vec3 strand;uniform float clock,rain;
      void main(){
        at=uv;strand=seed;vec3 p=position;
        float t=clock*(1.+rain*.4),puff=uv.y*uv.y;
        p.x+=puff*.005*sin(21.*seed.x+uv.y*18.-2.*t);
        p.z+=puff*.010*sin(35.*seed.x+uv.y*9.-3.*t);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 at;varying vec3 strand; ${skyUniforms} ${math}
      void main(){
        vec2 p=at;
        float speed=clock*(.85+.40*rain);
        vec2 advection=vec2(strand.x*48.+p.x*.75,p.y*8.3-speed*(3.+strand.y));
        float thread=noise2(advection), micro=noise2(advection*vec2(2.,3.));
        float strandEdge=1.-smoothstep(.18,.51,abs(p.x-.5));
        float gaps=smoothstep(.18,.58,thread*.64+micro*.36+.06*p.y);
        float air=clamp(.12+.46*strand.y+.30*p.y+.32*thread,0.,1.);
        vec3 col=mix(vec3(.087,.13,.13),vec3(.70,.79,.75),air);
        col+=vec3(.31,.36,.33)*smoothstep(.66,.95,micro)*thread;
        col*=mix(vec3(.24,.41,.51),vec3(1.),daylight);
        gl_FragColor=vec4(col,strandEdge*gaps*(.37+.41*strand.y)*(.8+.2*rain));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }));
  curtainMesh.name='Waterfall threads';curtainMesh.renderOrder=3;group.add(curtainMesh);
  const landing=curtain(.5,1);
  const foamPos=[],foamSeed=[];
  for(let i=0;i<170;i++){
    foamPos.push(landing[0]+(rand()-.5)*.30,waterZ(landing[2]+.11)+.036,landing[2]+rand()*.11);
    foamSeed.push(rand(),rand(),rand());
  }
  const foamGeo=new T.BufferGeometry();
  foamGeo.setAttribute('position',new T.Float32BufferAttribute(foamPos,3));
  foamGeo.setAttribute('seed',new T.Float32BufferAttribute(foamSeed,3));
  const foam=new T.Points(foamGeo,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec3 seed; varying float fade; uniform float clock,rain;
      void main(){
        float v=fract(clock*(.58+seed.y*.69)*(1.+.40*rain)+seed.x);
        vec3 p=position;
        p.x+=sin(seed.z*6.283)*v*(.07+.15*seed.y);
        p.z+=v*(.06+.18*seed.z);
        p.y+=sin(3.14159*v)*(.04+.18*seed.y);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp((13.+8.*seed.y)/max(2.,-mv.z),1.,4.3);
        fade=sin(v*3.14159)*(.30+.60*seed.z);
      }`,
    fragmentShader:`
      varying float fade;uniform float daylight;
      void main(){
        float d=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(vec3(.64,.83,.80)*(.29+.71*daylight),(1.-smoothstep(.15,1.,d))*fade);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  foam.frustumCulled=false;foam.renderOrder=4;group.add(foam);
  return {
    update(dt,t,env){
      uniforms.clock.value=t;
      uniforms.breeze.value=env.wind||0;
      uniforms.rain.value=env.rain||0;
      uniforms.daylight.value=env.daylight??1;
      const freezing=env.season===3?.63+.25*(env.snow||0):0;
      uniforms.frost.value+=(freezing-uniforms.frost.value)*(1-Math.exp(-dt*1.7));
      const hour=env.hour??15, moon=hour<6||hour>=18;
      const arc=(moon?((hour+6)%24)/12:(hour-6)/12)*Math.PI;
      light.set(Math.cos(arc)*4.72,2.60+Math.sin(arc)*3.80,2.98);
    }
  };
}
