// Bake optical depth in two sun directions and toward the sky. The view ray
// still traverses the actual cloud when the visitor orbits the glass.
export function createWeather(THREE, scene) {
  const limit = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const mix = (a, b, t) => a + (b - a) * t;
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const rng = random(761849);
  const field = new Uint8Array(32 * 32 * 32);
  for (let i = 0; i < field.length; i++) field[i] = rng() * 255;

  function noise(x, y, z) {
    let ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    x -= ix; y -= iy; z -= iz;
    x *= x * (3 - 2 * x); y *= y * (3 - 2 * y); z *= z * (3 - 2 * z);
    const x0 = ix & 31, x1 = (ix + 1) & 31;
    const y0 = (iy & 31) << 5, y1 = ((iy + 1) & 31) << 5;
    const z0 = (iz & 31) << 10, z1 = ((iz + 1) & 31) << 10;
    return mix(
      mix(mix(field[z0 + y0 + x0], field[z0 + y0 + x1], x), mix(field[z0 + y1 + x0], field[z0 + y1 + x1], x), y),
      mix(mix(field[z1 + y0 + x0], field[z1 + y0 + x1], x), mix(field[z1 + y1 + x0], field[z1 + y1 + x1], x), y), z
    ) / 255;
  }
  function makeTexture(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    draw(ctx, width, height);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
  const volumeWidth=76, volumeHeight=51, volumeDepth=51;
  const volumeSlice=volumeWidth*volumeHeight;
  const bounds=new THREE.Box3(new THREE.Vector3(-.5,-.5,-.5),new THREE.Vector3(.5,.5,.5));
  const inverse=new THREE.Matrix4(), localRay=new THREE.Ray(), sample=new THREE.Vector3(), step=new THREE.Vector3();
  function cloudVolume(seed) {
    const roll=random(seed);
    const lobes=[], phase=roll()*16;
    // Separate towers overlap in three dimensions; the base is flattened at
    // the condensation level while the sunward cap keeps its rounded crown.
    for(let i=0;i<9;i++){
      const x=-.78+i*.192, center=1-Math.abs(x+.12);
      const height=.20+.14*center+.08*roll();
      lobes.push([x,-.12+.13*center, (roll()-.5)*.38, .19+.22*center, height,.25+.16*roll()]);
    }
    for(let i=0;i<8;i++){
      const x=(roll()-.5)*1.05, z=(roll()-.5)*.55, r=.18+.15*roll();
      lobes.push([x,.08+roll()*.16,z,r,r*(.90+.31*roll()),r*(.85+.22*roll())]);
    }
    const density=new Uint8Array(volumeSlice*volumeDepth);
    const rgba=new Uint8Array(density.length*4);
    for(let iz=0;iz<volumeDepth;iz++) for(let iy=0;iy<volumeHeight;iy++) for(let ix=0;ix<volumeWidth;ix++){
      const x=(ix/(volumeWidth-1)-.5)*2.45,y=iy/(volumeHeight-1)*1.34-.55,z=(iz/(volumeDepth-1)-.5)*1.58;
      if(y<-.34 || y>.66 || Math.abs(z)>.70)continue;
      let field=-1;
      for(let l=0;l<lobes.length;l++) {
        const b=lobes[l], dx=(x-b[0])/b[3],dy=(y-b[1])/b[4],dz=(z-b[2])/b[5];
        const ellipsoid=(1-Math.sqrt(dx*dx+dy*dy+dz*dz))*Math.min(b[3],b[4],b[5]);
        if(ellipsoid>field)field=ellipsoid;
      }
      if(field<-.105)continue;
      const large=(noise(x*5.7+phase,y*6.2,z*6.2)-.46)*.165;
      const mid=(noise(x*16.2,y*16.8+phase,z*16.2)-.5)*.087;
      const fine=(noise(x*42,y*42,z*42+phase)-.5)*.034;
      const floor=y+.25+(noise(x*4.3,z*4.,phase)-.5)*.13;
      const value=limit(Math.min(field+large+mid+fine,floor)*7.7,0,1);
      density[ix+iy*volumeWidth+iz*volumeSlice]=255*value;
    }
    function get(x,y,z) {
      if(x<0||x>=volumeWidth||y<0||y>=volumeHeight||z<0||z>=volumeDepth)return 0;
      return density[x+y*volumeWidth+z*volumeSlice]/255;
    }
    for(let z=0;z<volumeDepth;z++)for(let y=0;y<volumeHeight;y++)for(let x=0;x<volumeWidth;x++){
      const i=x+y*volumeWidth+z*volumeSlice, at=i*4;
      rgba[at]=density[i];
      if(!density[i]){rgba[at+1]=rgba[at+2]=rgba[at+3]=255;continue;}
      for(let side=0;side<2;side++) {
        const sign=side===0?-1:1;
        const optical=.41*get(x+sign*2,y+2,z+1)+.54*get(x+sign*4,y+4,z+2)
          +.67*get(x+sign*7,y+7,z+4)+.62*get(x+sign*11,y+10,z+5)
          +.35*get(x+sign*15,y+13,z+6);
        rgba[at+1+side]=255*Math.exp(-optical);
      }
      const sky=.36*get(x,y+3,z)+.55*get(x,y+7,z)+.48*get(x,y+13,z);
      rgba[at+3]=255*Math.exp(-sky);
    }
    const texture=new THREE.Data3DTexture(rgba,volumeWidth,volumeHeight,volumeDepth);
    texture.minFilter=texture.magFilter=THREE.LinearFilter;
    texture.unpackAlignment=1;texture.needsUpdate=true;
    return {texture,density};
  }
  const weatherVolumeUniforms={light:{value:1},warmth:{value:.1},lightSide:{value:.15},moment:{value:0},flashPower:{value:0},marchSteps:{value:34}};
  const volumeBox=new THREE.BoxGeometry(1,1,1);
  const clouds=[];
  function addCloud(x,y,z,width,thickness,seed){
    const cloud=new THREE.Group();
    cloud.name='cloud';
    cloud.position.set(x,y,z);
    const volume=cloudVolume(seed);
    const uniforms={...weatherVolumeUniforms,fogField:{value:volume.texture},wet:{value:0},phase:{value:seed%37}};
    const mat=new THREE.ShaderMaterial({
      uniforms, transparent:true, side:THREE.BackSide,depthWrite:true,
      vertexShader:`
        varying vec3 eye, ray; varying vec2 clipFace, clipEye;
        void main(){
          eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
          ray=position-eye;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          clipFace=gl_Position.zw;
          clipEye=(projectionMatrix*modelViewMatrix*vec4(eye,1.)).zw;
        }`,
      fragmentShader:`
        precision highp sampler3D;
        varying vec3 eye,ray; varying vec2 clipFace,clipEye;
        uniform sampler3D fogField;
        uniform int marchSteps;
        uniform float light,lightSide,wet,warmth,moment,phase,flashPower;
        void main(){
          vec3 dir=normalize(ray), inv=1./dir;
          vec3 a=(-.5-eye)*inv,b=(.5-eye)*inv;
          vec3 lo=min(a,b), hi=max(a,b);
          float enter=max(0.,max(lo.x,max(lo.y,lo.z))), leave=min(hi.x,min(hi.y,hi.z));
          if(leave<=enter)discard;
          const int steps=34;
          float stride=(leave-enter)/float(marchSteps);
          const float jitter=.5;
          vec3 p=eye+dir*(enter+stride*jitter)+.5;
          float alpha=0.;
          float opticalFront=-1., opticalCenter=0.;
          vec3 sum=vec3(0.);
          vec3 moon=vec3(.48,.60,.83);
          vec3 ambient=mix(vec3(.065,.105,.18),vec3(.17,.215,.27),light);
          vec3 sunlit=mix(moon,mix(vec3(1.19,1.16,1.09),vec3(1.51,.88,.49),warmth),light);
          sunlit*=1.-wet*.43;
          for(int i=0;i<steps;i++){
            if(i>=marchSteps)break;
            vec3 sampleAt=p;
            sampleAt.x+=.006*sin(moment*.20+phase+p.y*12.+p.z*5.);
            sampleAt.z+=.005*cos(moment*.16+p.x*15.+phase);
            vec4 v=texture(fogField,sampleAt);
            float opacity=1.-exp(-v.r*stride*(13.8+wet*3.8));
            float incoming=pow(mix(v.g,v.b,lightSide),1.62);
            float elevation=smoothstep(.22,.72,p.y);
            vec3 color=ambient*(.29+.70*v.a)*(1.-wet*.46);
            color+=sunlit*(.055+1.02*incoming)*(.38+.62*elevation)*(.60+.4*v.a);
            color+=flashPower*vec3(.66,.79,1.)*(.44+.56*v.a);
            float absorbed=(1.-alpha)*opacity;
            float at=enter+(float(i)+jitter)*stride;
            opticalCenter+=at*absorbed;
            if(opticalFront<0. && alpha+absorbed>.15) {
              opticalFront=at+stride*((.15-alpha)/max(absorbed,.00001)-.5);
            }
            sum+=color*absorbed;
            alpha+=absorbed;
            if(alpha>.989)break;
            p+=dir*stride;
          }
          if(alpha<.015)discard;
          if(opticalFront<0.)opticalFront=opticalCenter/alpha;
          vec2 clip=mix(clipEye,clipFace,opticalFront/length(ray));
          gl_FragDepth=clip.x/clip.y*.5+.5;
          gl_FragColor=vec4(sum/max(.001,alpha),alpha);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const puff=new THREE.Mesh(volumeBox,mat);
    puff.scale.set(width,thickness,width*.68);
    puff.raycast=(caster,hits)=>{
      inverse.copy(puff.matrixWorld).invert();
      localRay.copy(caster.ray).applyMatrix4(inverse);
      if(!localRay.intersectBox(bounds,sample))return;
      if(bounds.containsPoint(localRay.origin))sample.copy(localRay.origin);
      step.copy(localRay.direction).multiplyScalar(.021);
      sample.addScaledVector(step,.12);
      for(let i=0;i<87 && bounds.containsPoint(sample);i++,sample.add(step)){
        const tx=Math.round((sample.x+.5)*(volumeWidth-1)),ty=Math.round((sample.y+.5)*(volumeHeight-1)),tz=Math.round((sample.z+.5)*(volumeDepth-1));
        if(volume.density[tx+ty*volumeWidth+tz*volumeSlice]<31)continue;
        const point=sample.clone().applyMatrix4(puff.matrixWorld),distance=caster.ray.origin.distanceTo(point);
        if(distance>=caster.near && distance<=caster.far)hits.push({distance,point,object:puff});
        break;
      }
    };
    cloud.add(puff);
    cloud.userData={weatherCloud:true,puff,width,thickness,height:y,seed,wet:0,squash:0,carryX:0,carryZ:0,drip:0};
    clouds.push(cloud);scene.add(cloud);
  }
  addCloud(-2.08, 3.56, -.10, 1.72, 1.42, 5023);
  addCloud(.16, 3.38, .59, 1.53, 1.36, 9855);
  addCloud(1.46, 3.80, -.50, 1.98, 1.62, 7904);

  const glowMap = makeTexture(128, 128, (ctx, w) => {
    const glow=ctx.createImageData(w,w);
    for(let j=0;j<w;j++)for(let i=0;i<w;i++){
      const x=(i+.5-w/2)/(w*.5),y=(j+.5-w/2)/(w*.5),r=Math.hypot(x,y);
      let radiance=.69*Math.exp(-r*14.)+.25*Math.exp(-r*5.5)+.043*Math.exp(-r*2.4);
      for(const angle of [.03,1.08,2.12]){
        const along=x*Math.cos(angle)+y*Math.sin(angle),across=y*Math.cos(angle)-x*Math.sin(angle);
        radiance+=.079*Math.exp(-Math.abs(along)*7.5-Math.abs(across)*85.);
      }
      const k=4*(j*w+i);
      glow.data[k]=255;glow.data[k+1]=Math.round(239-27*r);glow.data[k+2]=Math.round(209-35*r);
      glow.data[k+3]=255*limit(radiance*(1-Math.min(r,1)**4),0,1);
    }
    ctx.putImageData(glow,0,0);
  });
  const orbMap = makeTexture(64, 64, (ctx, w) => {
    const g = ctx.createRadialGradient(w*.5,w*.5,0,w*.5,w*.5,w*.27);
    g.addColorStop(0,'#fffef4'); g.addColorStop(.38,'#fff5d2'); g.addColorStop(.73,'rgba(255,228,177,.62)'); g.addColorStop(1,'rgba(255,228,168,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, w);
  });
  const sun = new THREE.Group();
  sun.name = 'sun';
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  halo.raycast = () => {};
  const disc = new THREE.Sprite(new THREE.SpriteMaterial({map: orbMap, transparent: true, depthWrite: false, toneMapped: false}));
  halo.scale.setScalar(2.05); disc.scale.setScalar(.19);
  sun.add(halo, disc);
  scene.add(sun);

  // One recycled pool serves both falling snow and long, thin rain trails.
  const capacity = 1250;
  const drops = Array.from({length: capacity}, () => ({alive: false}));
  const lines = new Float32Array(capacity * 6);
  const flakes = new Float32Array(capacity * 3);
  const rainTint = new Float32Array(capacity * 8), flakeSize = new Float32Array(capacity);
  const rainGeo = new THREE.BufferGeometry();
  const snowGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(lines, 3).setUsage(THREE.DynamicDrawUsage));
  rainGeo.setAttribute('color', new THREE.BufferAttribute(rainTint, 4).setUsage(THREE.DynamicDrawUsage));
  snowGeo.setAttribute('position', new THREE.BufferAttribute(flakes, 3).setUsage(THREE.DynamicDrawUsage));
  snowGeo.setAttribute('flakeSize', new THREE.BufferAttribute(flakeSize, 1).setUsage(THREE.DynamicDrawUsage));
  rainGeo.setDrawRange(0, 0); snowGeo.setDrawRange(0, 0);
  const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.75,depthWrite:false}));
  const flakeMap = makeTexture(32, 32, (ctx,w) => {
    const g = ctx.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);
    g.addColorStop(0,'#fff'); g.addColorStop(.55,'#fff'); g.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=g; ctx.fillRect(0,0,w,w);
  });
  const snowPoints = new THREE.Points(snowGeo, new THREE.PointsMaterial({color:0xfffcf7,map:flakeMap,size:.050,transparent:true,opacity:.86,depthWrite:false}));
  snowPoints.material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float flakeSize;\n'+shader.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size * flakeSize;');
  };
  rainLines.frustumCulled = snowPoints.frustumCulled = false;
  scene.add(rainLines, snowPoints);
  let nextDrop = 0;
  function emit(cloud, snow, wind) {
    const d = drops[nextDrop];
    nextDrop = (nextDrop + 1) % capacity;
    const theta = rng() * 2 * Math.PI, radius = Math.sqrt(rng()) * cloud.userData.width * .39;
    d.x = cloud.position.x + Math.cos(theta) * radius;
    d.z = cloud.position.z + Math.sin(theta) * radius * .62;
    d.y = cloud.position.y - .13 - rng() * .1;
    d.snow = snow; d.alive = true; d.speed = snow ? .45 + rng() * .48 : 4.4 + rng() * 2.4;
    d.vx = wind * (snow ? .47 : .96) + cloud.userData.carryX * .14;
    d.seed = rng() * 33;
    d.floor = typeof scene.userData.terrainHeight === 'function' ? scene.userData.terrainHeight(d.x, d.z) : .25;
  }
  const mistMap = makeTexture(96, 80, (ctx,w,h) => {
    const img = ctx.createImageData(w,h);
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      const nx = (x + .5) / w * 2 - 1, ny = (y + .5) / h * 2 - 1;
      const radius = nx * nx + ny * ny, i = (x + y*w)*4;
      const warp=noise(nx*3.6,ny*3.0,3);
      const n = noise(nx*3.4,ny*7.5+warp*1.7,2)*.54 + noise(nx*10,ny*19+warp*2.6,18)*.29 + noise(nx*21,ny*35,7)*.17;
      img.data[i]=228; img.data[i+1]=232; img.data[i+2]=226;
      img.data[i+3]=255 * Math.max(0,1-radius)**1.6 * limit((n-.18)*1.85,0,1)**1.6;
    }
    ctx.putImageData(img,0,0);
  });
  const mists = [];
  // Small banks of cool air collect in the mountain hollows and at the foot
  // of the falls. Their fixed valleys stay recognizable from the reverse view.
  const mistPockets=[
    [-.56,-.57,1.06,.28],[-1.66,-.63,2.08,.34],[.68,-.61,2.15,.38],
    [2.01,-.76,1.73,.28],[-2.68,-.84,1.74,.36],[.32,.39,1.60,.26]
  ];
  for (let i=0; i<34; i++) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({map:mistMap,transparent:true,opacity:0,depthWrite:false}));
    sprite.visible = false;
    sprite.scale.set(2.0 + rng()*1.2,.37 + rng()*.41,1);
    sprite.position.set((rng()-.5)*6.5,.68+rng()*.50,(rng()-.5)*4.4);
    const pocket=mistPockets[i];
    if(pocket){
      sprite.position.set(pocket[0],.76,pocket[1]);sprite.scale.set(pocket[2],pocket[3],1);
    }
    if(i<10 && scene.userData.terrainHeight)sprite.position.y=scene.userData.terrainHeight(sprite.position.x,sprite.position.z)+.15+rng()*.31;
    if(pocket && scene.userData.terrainHeight)sprite.position.y=scene.userData.terrainHeight(pocket[0],pocket[1])+.13+pocket[3]*.18;
    sprite.userData = {life:0,vx:0,vz:0,bedHeight:sprite.position.y};
    mists.push(sprite); scene.add(sprite);
  }
  let nextMist=10;
  const windStreaks = new Float32Array(160 * 6);
  const gustGeo = new THREE.BufferGeometry();
  gustGeo.setAttribute('position', new THREE.BufferAttribute(windStreaks,3).setUsage(THREE.DynamicDrawUsage));
  gustGeo.setDrawRange(0,0);
  const gustMesh = new THREE.LineSegments(gustGeo,new THREE.LineBasicMaterial({color:0xe1e2ce,transparent:true,opacity:.44,depthWrite:false}));
  gustMesh.frustumCulled=false; scene.add(gustMesh);
  const breezes=[];
  const boltMaterial = new THREE.LineBasicMaterial({color:0xf3f3ff,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
  const bolt = new THREE.LineSegments(new THREE.BufferGeometry(),boltMaterial);
  const boltVertices = new THREE.Float32BufferAttribute(new Float32Array(6 * 24),3).setUsage(THREE.DynamicDrawUsage);
  bolt.geometry.setAttribute('position',boltVertices);
  bolt.geometry.setDrawRange(0,0);
  bolt.frustumCulled = false; bolt.visible = false;
  const flash = new THREE.PointLight(0xe5e8ff,0,12,1.4);
  scene.add(bolt,flash);
  let strikeAge = 3;
  function rootCloud(obj) {
    while (obj && !obj.userData.weatherCloud) obj = obj.parent;
    return obj;
  }
  function moveCloud(obj,x,z) {
    const c=rootCloud(obj); if (!c) return;
    c.position.x=limit(x,-3.45,3.45); c.position.z=limit(z,-2.35,2.35);
    c.userData.carryX=0; c.userData.carryZ=0;
  }
  function squeeze(obj,amount=1) {
    const c=rootCloud(obj); if (!c) return;
    c.userData.wet=limit(c.userData.wet + amount*.56,0,1.5);
    c.userData.squash=limit(c.userData.squash + amount*.34,0,1);
  }
  function brush(x,z) {
    const mist=mists[nextMist];
    nextMist=10+(nextMist-9)%(mists.length-10);
    const terrain=typeof scene.userData.terrainHeight === 'function' ? scene.userData.terrainHeight(x,z) : .62;
    mist.position.set(limit(x,-3.6,3.6),Math.max(.56,terrain+.15)+rng()*.13,limit(z,-2.55,2.55));
    mist.userData.life=1; mist.userData.vx=(rng()-.5)*.16; mist.userData.vz=(rng()-.5)*.09;
  }
  function gust(x,z,dx,dz) {
    const distance=Math.hypot(dx,dz);
    if (distance < .0001) return;
    const vx=dx/distance, vz=dz/distance;
    for (const obj of [...clouds,...mists]) {
      const falloff=Math.max(0,1-Math.hypot(x-obj.position.x,z-obj.position.z)/3.9);
      const force=falloff * limit(distance * 2,.065,.8);
      if (obj.userData.weatherCloud) {
        obj.userData.carryX=limit(obj.userData.carryX+vx*force,-1.6,1.6);
        obj.userData.carryZ=limit(obj.userData.carryZ+vz*force,-1.6,1.6);
      } else {
        obj.userData.vx+=vx*force*.46; obj.userData.vz+=vz*force*.46;
      }
    }
    for (let i=0;i<4;i++) {
      if (breezes.length>=160) breezes.shift();
      breezes.push({x:x+(rng()-.5)*.5,z:z+(rng()-.5)*.5,y:.72+rng()*1.55,vx,vz,age:0,phase:rng()*6.28});
    }
  }
  function lightning(obj) {
    const c=rootCloud(obj) || clouds[1];
    const points=[];
    let x=c.position.x,y=c.position.y-.15,z=c.position.z;
    const tx=x+(rng()-.5)*.76,tz=z+(rng()-.5)*.63;
    const ground=typeof scene.userData.terrainHeight === 'function' ? scene.userData.terrainHeight(tx,tz) : .30;
    const turn=12;
    for (let i=1;i<=turn;i++) {
      const progress=i/turn;
      const nx=mix(c.position.x,tx,progress)+(rng()-.5)*.36*Math.sin(Math.PI*progress);
      const ny=mix(c.position.y-.15,ground,progress),nz=mix(c.position.z,tz,progress)+(rng()-.5)*.22;
      points.push(x,y,z,nx,ny,nz);
      if (i===4 || i===7 || i===8) {
        const sign=i===7?-1:1, bx=nx+sign*(.17+rng()*.17),by=ny-.19, bz=nz+(rng()-.5)*.18;
        points.push(nx,ny,nz,bx,by,bz,bx,by,bz,bx+sign*.19,by-.27,bz+.07);
      }
      x=nx;y=ny;z=nz;
    }
    boltVertices.array.set(points);
    boltVertices.needsUpdate=true;
    bolt.geometry.setDrawRange(0,points.length/3);
    strikeAge=0; bolt.visible=true; boltMaterial.opacity=1;
    flash.position.set(c.position.x,c.position.y-.4,c.position.z+.3);
    flash.intensity=13; squeeze(c,1);
  }
  function update(dt,t,env) {
    dt=limit(dt,0,.15);
    const wind=env.wind || 0, rain=env.rain || 0, snow=env.snow || 0, fog=env.fog || 0;
    const light=env.daylight ?? 1, hour=env.hour ?? 15;
    const moon=hour<6 || hour>=18;
    const progress=moon ? ((hour+6)%24)/12 : (hour-6)/12;
    const arc=progress*Math.PI;
    sun.position.set(Math.cos(arc)*4.72,2.60+Math.sin(arc)*3.80,2.98);
    weatherVolumeUniforms.light.value=light;
    weatherVolumeUniforms.marchSteps.value=(scene.userData.renderScale??1)<.79?24:34;
    weatherVolumeUniforms.lightSide.value=.5+.47*Math.cos(arc);
    weatherVolumeUniforms.moment.value=t;
    weatherVolumeUniforms.warmth.value=moon?0:Math.exp(-Math.sin(arc)*3.2);
    weatherVolumeUniforms.flashPower.value=flash.intensity*.055;
    halo.material.color.setHex(moon?0xadcfff:0xffefcf);
    disc.material.color.setHex(moon?0xc1d7ef:0xffffff);
    halo.material.opacity=(moon?.33:.92)*(1-.57*rain);
    const haze=moon?.11:weatherVolumeUniforms.warmth.value;
    halo.scale.setScalar((moon?1.56:2.12)*(1+.31*haze+.22*fog));
    disc.material.opacity=1.-.30*rain;
    rainLines.material.opacity=.54+.24*light+.12*weatherVolumeUniforms.flashPower.value;
    snowPoints.material.opacity=.65+.23*light;
    for (const c of clouds) {
      const d=c.userData;
      d.wet=Math.max(0,d.wet-dt*.16);
      d.squash=Math.max(0,d.squash-dt*.95);
      const damp=Math.exp(-dt*.83);
      d.carryX*=damp; d.carryZ*=damp;
      c.position.x=limit(c.position.x+dt*(Math.sin(t*.091+d.seed)*.025+wind*.045+d.carryX),-3.45,3.45);
      c.position.z=limit(c.position.z+dt*(Math.cos(t*.078+d.seed)*.020+d.carryZ),-2.35,2.35);
      c.position.y=d.height+Math.sin(t*.43+d.seed)*.025;
      d.puff.scale.set(d.width*(1+d.squash*.13),d.thickness*(1-d.squash*.32),d.width*(.68+d.squash*.08));
      d.puff.material.uniforms.wet.value=limit(Math.max(rain,d.wet*.77),0,1);
      d.drip+=dt*(Math.min(1.25,d.wet)*212+snow*82);
      while (d.drip>=1) {
        const snowChance=Math.max(snow,env.season===3?.88:0);
        emit(c,rng()<snowChance,wind);
        d.drip--;
      }
    }
    let nRain=0,nSnow=0;
    for (const d of drops) {
      if (!d.alive) continue;
      d.x+=dt*(d.vx+(d.snow?Math.sin(t*2+d.seed)*.18:0));
      if(d.snow)d.z+=dt*Math.cos(t*1.35+d.seed)*.14;
      d.y-=dt*d.speed;
      if (d.y<d.floor || Math.abs(d.x)>3.96 || Math.abs(d.z)>2.83) {d.alive=false;continue;}
      if (d.snow) {
        const i=nSnow*3;flakes[i]=d.x;flakes[i+1]=d.y;flakes[i+2]=d.z;
        flakeSize[nSnow++]=.43+(d.seed%1)*.90;
      }
      else {
        const colorOffset=nRain*8, streak=.017+.014*(d.seed%1);
        const i=nRain++*6;lines[i]=d.x;lines[i+1]=d.y;lines[i+2]=d.z;
        lines[i+3]=d.x-d.vx*streak;lines[i+4]=d.y+d.speed*streak;lines[i+5]=d.z;
        rainTint[colorOffset]=.48;rainTint[colorOffset+1]=.68;rainTint[colorOffset+2]=.72;
        rainTint[colorOffset+3]=(.43+.49*(d.seed%1))*(.59+.41*light);
        rainTint[colorOffset+4]=.52;rainTint[colorOffset+5]=.62;rainTint[colorOffset+6]=.70;rainTint[colorOffset+7]=.09;
      }
    }
    rainGeo.setDrawRange(0,nRain*2);snowGeo.setDrawRange(0,nSnow);
    if(nRain){rainGeo.attributes.position.needsUpdate=true;rainGeo.attributes.color.needsUpdate=true;}
    if(nSnow){snowGeo.attributes.position.needsUpdate=true;snowGeo.attributes.flakeSize.needsUpdate=true;}
    for (let i=0;i<mists.length;i++) {
      const mist=mists[i],d=mist.userData;
      d.life=Math.max(0,d.life-dt*.105);
      const pocket=mistPockets[i];
      const ambient=pocket?(i===0?.105:.072)+haze*.24:.024+haze*.12;
      const opacity=i<10?ambient+fog*.58+rain*.065:d.life*.69;
      mist.visible=opacity>.003;
      if (!mist.visible) continue;
      d.vx*=Math.exp(-dt*.8);d.vz*=Math.exp(-dt*.8);
      mist.position.x+=dt*(.047+wind*.20+d.vx);
      mist.position.z+=dt*d.vz;
      if(pocket){
        mist.position.x+=dt*.56*(pocket[0]+Math.sin(t*.18+i)*.14-mist.position.x);
        mist.position.z+=dt*.48*(pocket[1]+Math.cos(t*.13+i)*.07-mist.position.z);
        mist.position.y=d.bedHeight+.018*Math.sin(t*.36+i);
      }
      if(i<10 && mist.position.x>3.8)mist.position.x=-3.8;
      mist.material.opacity=opacity*limit((4-Math.abs(mist.position.x))*2,0,1);
      mist.material.color.setRGB(.35+.60*light+.11*haze,.46+.48*light,.54+.39*light-.20*haze);
    }
    let nGust=0;
    for (let i=breezes.length-1;i>=0;i--) {
      const w=breezes[i]; w.age+=dt;
      if(w.age>.74){breezes.splice(i,1);continue;}
      w.x+=dt*w.vx*1.6;w.z+=dt*w.vz*1.6;
      if(Math.abs(w.x)>3.92 || Math.abs(w.z)>2.80)continue;
      const j=nGust++*6, len=.07+.13*Math.sin(w.age/.74*Math.PI);
      const y=w.y+Math.sin(w.phase+w.age*5)*.06;
      windStreaks[j]=w.x;windStreaks[j+1]=y;windStreaks[j+2]=w.z;
      windStreaks[j+3]=w.x-w.vx*len;windStreaks[j+4]=y-.035*Math.cos(w.phase+w.age*5);windStreaks[j+5]=w.z-w.vz*len;
    }
    gustGeo.setDrawRange(0,nGust*2);
    if(nGust)gustGeo.attributes.position.needsUpdate=true;
    if(strikeAge<1) {
      strikeAge+=dt;
      const echo=(strikeAge-.15)/.039;
      const pulse=Math.exp(-strikeAge*25)+.65*Math.exp(-echo*echo);
      boltMaterial.opacity=Math.min(1,pulse*1.5);flash.intensity=pulse*13;bolt.visible=strikeAge<.37;
    }
  }
  return {clouds,sun,update,moveCloud,squeeze,brush,gust,lightning};
}
