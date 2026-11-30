import cliffAlbedo from './assets/terrain-cliff.jpg';
import cliffNormal from './assets/terrain-cliff-normal.jpg';
import grassAlbedo from './assets/terrain-meadow.jpg';
import grassNormal from './assets/terrain-meadow-normal.jpg';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createForest } from './vegetation.js';
import { createWater } from './water.js';

// The terrain, trees, water and exposed geology share one height field so that
// a shoreline or a tree still meets the ground when the camera is turned.
export function createLandscape(THREE, scene) {
  let seed = 76139;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const mix = (a,b,t) => a+(b-a)*t;
  const clamp = (v,lo=0,hi=1) => Math.max(lo,Math.min(hi,v));
  function smooth(lo,hi,v) {
    const t = clamp((v-lo)/(hi-lo));
    return t*t*(3-2*t);
  }
  function hash(x,z) {
    let n = Math.imul(x,374761393) + Math.imul(z,668265263);
    n = Math.imul(n ^ n >>> 13,1274126177);
    return ((n ^ n >>> 16) >>> 0) / 4294967296;
  }
  function noise(x,z) {
    const a=Math.floor(x), b=Math.floor(z);
    const tx=smooth(0,1,x-a), tz=smooth(0,1,z-b);
    return mix(mix(hash(a,b),hash(a+1,b),tx),mix(hash(a,b+1),hash(a+1,b+1),tx),tz);
  }
  const color = value => new THREE.Color(value);
  const rockDark = color('#303638'), rockLight = color('#727775');
  const turfDark = color('#2e4537'), turfLight = color('#647850');
  const beach = color('#a09a75'), riverbed = color('#515c52');
  const soil = color('#463629'), soilLight = color('#73604c');
  const base = new THREE.Group();
  base.name = 'Alpine watershed';
  scene.add(base);
  const reflectionExclusions=(scene.userData.reflectionExclusions??=[]);
  const root = new THREE.Object3D();
  const tau = Math.PI*2;
  const cliffZ = -.94;
  function waterZ(z,x=riverX(z)) {
    const dx=x-riverX(z),offset=.042*Math.sin(30*dx+.3)+.025*Math.cos(56*dx);
    return .175 + .22*(1-smooth(-.82,1.55,z)) + .11*(1-smooth(-.75,-.20,z))
      + .99*(1-smooth(cliffZ-.095+offset,cliffZ+.095+offset,z));
  }
  function riverX(z) {
    return -.62 + .84*smooth(-.80,.44,z) + .62*smooth(.6,1.8,z) + .08*Math.sin(3.2*z);
  }
  function shore(x,z) {
    const lake = (Math.hypot((x-1.67)/1.68,(z-2.10)/1.20)-1)*1.15
      + .06*Math.sin(5*x+z*2.1) + .035*Math.cos(5.8*z-2*x);
    const channelWidth=.105+.115*smooth(-.85,1.7,z)+.029*Math.sin(z*6.1+.8)+.016*Math.sin(z*18.);
    const channel = Math.max(Math.abs(x-riverX(z)) - channelWidth, -1.75-z, z-1.92);
    return Math.min(lake,channel);
  }
  // Major aretes and their descending rock ribs. The three figures per knot
  // are east, south and elevation in model space.
  const ridgeLines = [
    [[-3.90,-2.50,.45],[-3.31,-2.23,1.01],[-2.83,-2.16,1.25],[-2.39,-2.12,1.87],[-2.17,-2.04,2.13],[-1.80,-1.84,2.95],[-1.72,-1.87,2.68],[-1.53,-2.06,2.49],[-1.41,-2.20,2.21],[-.98,-2.53,1.84]],
    [[-1.84,-1.85,2.86],[-1.96,-1.56,2.12],[-2.22,-1.30,1.78],[-2.44,-1.16,1.28],[-2.81,-.76,.53]],
    [[-1.84,-1.85,2.79],[-1.61,-1.60,2.04],[-1.55,-1.27,1.70],[-1.43,-1.04,.91],[-1.26,-.51,.41]],
    [[-2.67,-2.18,1.45],[-2.92,-1.71,1.10],[-3.30,-1.32,.53]],
    [[-.72,-2.72,1.11],[-.42,-2.40,1.71],[-.14,-2.16,2.02],[.12,-2.06,1.80],[.31,-1.91,1.13],[.42,-1.43,.64]],
    [[.63,-2.71,1.30],[.87,-2.52,1.94],[1.11,-2.17,2.28],[1.28,-2.10,2.08],[1.57,-1.89,2.56],[1.71,-1.98,2.25],[2.04,-2.16,1.79],[2.51,-2.40,1.14]],
    [[1.57,-1.89,2.52],[1.64,-1.56,1.96],[1.88,-1.27,1.51],[1.96,-.97,.84],[2.24,-.65,.56]],
    [[1.00,-2.24,2.18],[.92,-1.88,1.88],[.71,-1.63,1.55],[.71,-1.32,1.04],[.42,-.98,.59]],
    [[2.68,-2.59,1.04],[2.98,-2.18,1.43],[3.21,-1.98,1.26],[3.49,-1.75,.80],[3.75,-1.55,.52]]
  ];
  const spurs=ridgeLines.flatMap(line=>line.slice(1).map(([x,z,h],i)=>{
    const [ax,az,ah]=line[i],dx=x-ax,dz=z-az;
    return {ax,az,ah,dx,dz,dh:h-ah,inv:1/(dx*dx+dz*dz)};
  }));
  const rockBeds=[];
  for(const [cx,cz,span] of [[-2.32,-1.37,.62],[-1.60,-1.45,.56],[-1.23,-1.22,.46],[.68,-1.52,.56],[1.75,-1.39,.74],[2.11,-1.81,.49],[2.94,-1.77,.44],[-.81,-1.02,.28],[-.40,-1.07,.28]]){
    for(let i=0;i<5;i++){
      const x=cx+span*(i/4-.5),z=cz+.14*Math.sin(i*1.45+cx)+.10*(random()-.5);
      const a=.22+random()*.97;
      rockBeds.push({x,z,c:Math.cos(a),s:Math.sin(a),w:.12+random()*.18,l:.22+random()*.39,h:.105+random()*.22});
    }
  }
  function ground(x,z) {
    const d=shore(x,z), water=waterZ(z,x);
    const n1=noise(x*2.5+4,z*2.5), n2=noise(7*x-2,7*z+12);
    const a=x+.17*(noise(1.75*x,1.75*z)-.5);
    const b=z+.14*(noise(1.6*x+11,1.6*z)-.5);
    let mountain=0;
    if(z<.71)for(const spur of spurs) {
      const {ax,az,ah,dx,dz,dh,inv}=spur, mx=a-ax,mz=b-az;
      const t=clamp((mx*dx+mz*dz)*inv);
      const span=ah+dh*t,r=Math.hypot(mx-dx*t,mz-dz*t);
      const falloff=Math.max(0,1-r/(.54+span*.25));
      mountain=Math.max(mountain,span*falloff**1.53);
    }
    const slopeWeight=smooth(.18,.91,mountain);
    const fracture=noise(x*5.5+z*.7+4,z*1.65)*.60+noise(x*9.8-z*1.4,z*3.1)*.40;
    const strata = .023*Math.sin(17*mountain + 1.9*x + 1.55*z + 5.8*n1);
    mountain+=slopeWeight*(.31*(n1-.5)+.12*(n2-.5)+.44*(fracture-.5)+strata);
    const bedding=mountain*3.45+.31*x-.26*z+.28*n1;
    const shelfZone=smooth(.26,.75,noise(x*1.6+11,z*1.7))*slopeWeight;
    mountain+=.18*shelfZone*(smooth(.12,.49,bedding-Math.floor(bedding))-.51);
    const drainage=1-Math.abs(2*noise(x*5.0+z*1.3,z*1.45)-1);
    mountain-=.17*slopeWeight*drainage**5;
    if(z<-.6 && mountain>.19){
      let buttress=0;
      for(const bed of rockBeds){
        const dx=x-bed.x,dz=z-bed.z;
        if(Math.abs(dx)>.67||Math.abs(dz)>.67)continue;
        const along=(dx*bed.c+dz*bed.s)/bed.l,across=(dz*bed.c-dx*bed.s)/bed.w;
        const rim=Math.abs(along)**2.7+Math.abs(across)**2.3;
        const projection=bed.h*(1-smooth(.15,1.24,rim))*(.95+.21*along);
        buttress=Math.max(buttress,projection);
      }
      mountain+=buttress;
    }
    const hummocks=.22*noise(x*.78+39,z*.90)**2+.105*n1+.045*noise(x*3.6+z,3.6*z)+.030*n2;
    const meadow = .265+.15*noise(x*.91,z*.91)+.078*noise(x*1.8+21,z*1.8)+hummocks;
    const hillside=meadow+mountain;
    const shelf = .85*(1-smooth(cliffZ-.31,cliffZ+.12,z)) * (1-smooth(.25,.9,Math.abs(x-riverX(z)))) * smooth(-2.52,-1.65,z);
    const dry=Math.max(hillside,meadow+shelf);
    const wet=water - .020 - clamp(-d*1.52,0,.54) + .025*(n2-.5);
    const bank=Math.max(water+.055,dry);
    return mix(mix(wet,bank,smooth(-.037,.22,d)),dry,smooth(.22,.65,d));
  }
  scene.userData.terrainHeight=(x,z)=>shore(x,z)<.05?Math.max(ground(x,z),waterZ(z,x)):ground(x,z);
  const sampleColor=new THREE.Color();
  function surfaceColor(x,y,z,slope,tint) {
    const d=shore(x,z), n=noise(3*x,3*z), high = smooth(.80,1.85,y);
    const bare=smooth(.51,1.32,slope+high*.47+(n-.5)*.65);
    const stripe=.5+.5*Math.sin(19*y+2.84*x+.95*z+7.7*n);
    const fault=noise(x*8.8+z*2.4,z*3.0);
    const mineral = rockDark.clone().lerp(rockLight,clamp(.14+.48*n+.10*stripe+.34*fault+.045*(y-1)));
    sampleColor.copy(turfDark).lerp(turfLight,.30+.55*n);
    sampleColor.lerp(mineral,bare);
    if(d<.18) sampleColor.lerp(d<.009 ? riverbed : beach, .67*(1-smooth(-.02,.18,d)));
    return sampleColor.multiplyScalar(tint);
  }
  function geometry(positions,colors) {
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    if(colors)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
  }
  function add(geo,mat) {
    const mesh=new THREE.Mesh(geo,mat);
    base.add(mesh);
    return mesh;
  }
  const matte = (opts={}) => new THREE.MeshStandardMaterial({roughness:.92,...opts});
  const textureLoader=new THREE.TextureLoader();
  function photoTexture(url,albedo){
    const texture=textureLoader.load(url);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;
    if(albedo)texture.colorSpace=THREE.SRGBColorSpace;
    return texture;
  }
  const cliffPhoto=photoTexture(cliffAlbedo,true),cliffRelief=photoTexture(cliffNormal,false);
  const turfPhoto=photoTexture(grassAlbedo,true),turfRelief=photoTexture(grassNormal,false);
  const tileX=184,tileZ=132;
  const grid=[], terrainPos=[], terrainCol=[],terrainNormals=[], waterPos=[], waterCol=[];
  const farWater=color('#124447'), nearWater=color('#357576');
  for(let j=0;j<=tileZ;j++) {
    for(let i=0;i<=tileX;i++) {
      const borderX=i===0||i===tileX, borderZ=j===0||j===tileZ;
      const x=8*(i+(borderX?0:(random()-.5)*.38))/tileX-4;
      const z=5.7*(j+(borderZ?0:(random()-.5)*.38))/tileZ-2.85;
      grid.push([x,ground(x,z),z]);
    }
  }
  for(let j=0;j<=tileZ;j++)for(let i=0;i<=tileX;i++){
    const row=j*(tileX+1),p=grid[row+i],l=grid[row+Math.max(0,i-1)],r=grid[row+Math.min(tileX,i+1)];
    const f=grid[Math.min(j+1,tileZ)*(tileX+1)+i],b=grid[Math.max(j-1,0)*(tileX+1)+i];
    const nx=(l[1]-r[1])/(r[0]-l[0]),nz=(b[1]-f[1])/(f[2]-b[2]),len=Math.hypot(nx,1,nz);
    p.normal=[nx/len,1/len,nz/len];
  }
  function facet(a,b,c) {
    const x=(a[0]+b[0]+c[0])/3, y=(a[1]+b[1]+c[1])/3, z=(a[2]+b[2]+c[2])/3;
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    const slope=Math.hypot(uy*vz-uz*vy,ux*vy-uy*vx)/Math.max(.00001,uz*vx-ux*vz);
    const col=surfaceColor(x,y,z,slope,.985+.030*random());
    terrainPos.push(...a,...b,...c);
    const face=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx],length=Math.hypot(...face);
    const hard=.045+.16*smooth(.49,1.5,slope);
    for(const p of [a,b,c]){
      terrainCol.push(col.r,col.g,col.b);
      for(let k=0;k<3;k++)terrainNormals.push(mix(p.normal[k],face[k]/length,hard));
    }
    // Clip the horizontal water surface triangle-by-triangle to the bed.
    // This also leaves the rock strata visible immediately next to the lake.
    const points=[a,b,c], heights=points.map(p=>Math.min(waterZ(p[2],p[0])-p[1],.065-shore(p[0],p[2])));
    if(heights.every(h=>h<=0))return;
    const poly=[];
    for(let k=0;k<3;k++) {
      const p=points[k], q=points[(k+1)%3], hp=heights[k],hq=heights[(k+1)%3];
      if(hp>0)poly.push([p[0],waterZ(p[2],p[0])+.008,p[2]]);
      if((hp>0)!==(hq>0)) {
        const t=hp/(hp-hq), pz=mix(p[2],q[2],t);
        const px=mix(p[0],q[0],t);
        poly.push([px,waterZ(pz,px)+.008,pz]);
      }
    }
    for(let k=1;k<poly.length-1;k++)for(const p of [poly[0],poly[k],poly[k+1]]) {
      waterPos.push(...p);
      const n=noise(p[0]*4,p[2]*4);
      sampleColor.copy(farWater).lerp(nearWater,.22+.40*n+.23*(1-smooth(.1,.5,-shore(p[0],p[2]))));
      waterCol.push(sampleColor.r,sampleColor.g,sampleColor.b);
    }
  }
  for(let j=0;j<tileZ;j++)for(let i=0;i<tileX;i++) {
    const a=j*(tileX+1)+i,b=a+1,c=a+tileX+1,d=c+1;
    if((i+j)%2){facet(grid[a],grid[c],grid[b]);facet(grid[b],grid[c],grid[d]);}
    else{facet(grid[a],grid[c],grid[d]);facet(grid[a],grid[d],grid[b]);}
  }
  const terrainMat=matte({vertexColors:true});
  const alpine=add(geometry(terrainPos,terrainCol),terrainMat);
  alpine.geometry.setAttribute('normal',new THREE.Float32BufferAttribute(terrainNormals,3));
  alpine.castShadow=true;alpine.receiveShadow=true;
  const cutPos=[],cutCols=[],glassPos=[],glassCol=[];
  const seamPalette=['#2f3027','#675445','#574b3b','#2b2929','#6a6357','#504238'].map(color);
  function edgePoint(x,z) {
    const top=ground(x,z), wav=.065*Math.sin(1.6*x+.8*z)+.034*Math.sin(4.5*x-3*z);
    return [top,top-.067,Math.min(top-.092,-.085+wav),-.31+wav,-.46+.66*wav,-.66+.42*wav,-.90];
  }
  function coloredTri(coords,c,positions,colors) {
    positions.push(...coords.flat());for(let i=0;i<3;i++)colors.push(c.r,c.g,c.b);
  }
  function border(ax,az,bx,bz,n) {
    for(let i=0;i<n;i++) {
      const x=mix(ax,bx,i/n),z=mix(az,bz,i/n),xx=mix(ax,bx,(i+1)/n),zz=mix(az,bz,(i+1)/n);
      const a=edgePoint(x,z),b=edgePoint(xx,zz);
      for(let k=0;k<a.length-1;k++){
        const c=seamPalette[k].clone().multiplyScalar(.88+.18*noise(x*4+k,z*8));
        coloredTri([[x,a[k],z],[xx,b[k+1],zz],[x,a[k+1],z]],c,cutPos,cutCols);
        coloredTri([[x,a[k],z],[xx,b[k],zz],[xx,b[k+1],zz]],c,cutPos,cutCols);
      }
      if(shore(x,z)<.045&&shore(xx,zz)<.045&&a[0]<waterZ(z)&&b[0]<waterZ(zz)){
        const glow=farWater.clone().lerp(nearWater,.42+.09*Math.sin(x*17));
        coloredTri([[x,waterZ(z)+.008,z],[xx,b[0],zz],[x,a[0],z]],glow,glassPos,glassCol);
        coloredTri([[x,waterZ(z)+.008,z],[xx,waterZ(zz)+.008,zz],[xx,b[0],zz]],glow,glassPos,glassCol);
      }
    }
  }
  border(-4,2.85,4,2.85,tileX);border(4,2.85,4,-2.85,tileZ);
  border(4,-2.85,-4,-2.85,tileX);border(-4,-2.85,-4,2.85,tileZ);
  const profile=add(geometry(cutPos,cutCols),matte({vertexColors:true,side:THREE.DoubleSide}));profile.receiveShadow=true;
  const waterFX=createWater(THREE,scene,{
    surfaceGeometry:geometry(waterPos,waterCol),cutawayGeometry:geometry(glassPos,glassCol),
    ground,shore,riverX,waterZ,cliffZ
  });

  // Instance common shapes; even the largest patches of gravel and forest
  // each cost a handful of draws for the whole diorama.
  function instances(geo,mat,list,cast=false,receive=true) {
    if(!list.length)return null;
    const mesh=new THREE.InstancedMesh(geo,mat,list.length);
    list.forEach(([x,y,z,sx,sy,sz,rotation,tint],i)=>{
      root.position.set(x,y,z);root.scale.set(sx,sy,sz);root.rotation.set(0,rotation,0);root.updateMatrix();
      mesh.setMatrixAt(i,root.matrix);if(tint)mesh.setColorAt(i,tint);
    });
    mesh.computeBoundingSphere();mesh.castShadow=cast;mesh.receiveShadow=receive;base.add(mesh);
    return mesh;
  }
  const pebbles=[];
  for(let i=0;i<2750;i++) {
    const side=Math.floor(random()*4),horizontal=side===0||side===2;
    const u=(random()-.5)*(horizontal?7.93:5.64);
    const x=horizontal?u:(side===1?3.99:-3.99),z=horizontal?(side===0?2.84:-2.84):u;
    const wave=edgePoint(x,z), y=mix(wave[3],wave[5],random());
    if(y>=ground(x,z)-.06)continue;
    const s=.015+random()**2*.044;
    pebbles.push([x,y,z,s*(.8+random()),s*.68,s,random()*tau,soil.clone().lerp(rockLight,.15+.6*random())]);
  }
  const stones=new THREE.IcosahedronGeometry(1,0);
  reflectionExclusions.push(instances(stones,matte(),pebbles));
  const boulders=[];
  for(let i=0;i<490;i++) {
    const x=mix(-3.93,3.93,random()),z=mix(-2.77,2.76,random()),y=ground(x,z);
    const s=.018+random()**4*.117;
    if(z>cliffZ-.18&&z<cliffZ+.23&&Math.abs(x-riverX(z))<.28)continue;
    if(y<.05||Math.abs(ground(x+.055,z)-y)>.061||Math.abs(ground(x,z+.055)-y)>.061)continue;
    boulders.push([x,y-.24*s,z,s*(1+.5*random()),s*(.7+.5*random()),s,random()*tau,color('#c4c1ac').multiplyScalar(.82+random()*.29)]);
  }
  for(const [x,z,s] of [[-2.85,1.88,.225],[2.92,.37,.24],[-2.45,-.48,.19],[.2,1.20,.16],[1.42,-.43,.17]]){
    boulders.push([x,ground(x,z)-s*.22,z,s*1.45,s*.86,s,.15,color('#d1d0c1')]);
  }
  const boulderMat=matte({map:cliffPhoto,normalMap:cliffRelief,normalScale:new THREE.Vector2(.54,.54)});
  for(let variety=0;variety<3;variety++){
    const rock=new THREE.IcosahedronGeometry(1,2),p=rock.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const r=.79+.29*noise(x*2.3+variety*4+z*.57,y*2.35+z*1.6);
      p.setXYZ(i,x*r,Math.max(-.76,y*r+.06*x),z*r+.07*x*y);
    }
    rock.computeVertexNormals();instances(rock,boulderMat,boulders.filter((_,i)=>i%3===variety),true);
  }
  // These flat wet margins are embedded inside the bank and articulate the
  // two ends of the lip. The middle of the falling curtain stays open.
  const wetStone=[];
  for(const [z,off,s] of [[-1.077,-.158,.089],[-1.044,.177,.078],[-.71,-.10,.072],[-.64,.085,.056]]){
    const x=riverX(z)+off,bed=ground(x,z);
    wetStone.push([x,bed-.39*s,z,s,s*.68,s*.71,.25+random()*.45,color('#c0ccc5')]);
  }
  const wetMat=boulderMat.clone();wetMat.roughness=.34;wetMat.envMapIntensity=.4;
  instances(new THREE.IcosahedronGeometry(1,1),wetMat,wetStone,true);
  const shingle=[];
  for(let i=0;i<4300;i++){
    const x=mix(-3.95,3.95,random()),z=mix(-1.55,2.80,random()),d=shore(x,z);
    if(z>cliffZ-.18&&z<cliffZ+.23&&Math.abs(x-riverX(z))<.28)continue;
    if(d<-.14||d>.145)continue;
    const y=ground(x,z),s=.007+.035*random()**1.7;
    shingle.push([x,y,z,s*1.4,s*.65,s,random()*tau,soilLight.clone().lerp(rockLight,random())]);
  }
  if(shingle.length)reflectionExclusions.push(instances(stones,matte(),shingle));
  const shadowTextureData=new Uint8Array(32*32*4);
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
    const a=clamp(1-Math.hypot((i-15.5)/16,(j-15.5)/16));
    shadowTextureData.set([255,255,255,Math.round(255*a*a*.68)],4*(j*32+i));
  }
  const shadowMap=new THREE.DataTexture(shadowTextureData,32,32);shadowMap.magFilter=THREE.LinearFilter;shadowMap.needsUpdate=true;
  const forest=createForest(THREE,base,{ground,shore,noise,shadowMap});

  const blades=[],bladeColor=[],flowers=[],flowerColors=[];
  const grassLow=color('#40563e'),grassHigh=color('#859568'),flowerPalette=['#ffffff','#f2cf55','#c298c2','#df937e'].map(color);
  for(let i=0;i<10100;i++) {
    const x=mix(-3.97,3.97,random()),z=mix(-2.83,2.83,random()),y=ground(x,z);
    if(shore(x,z)<.045||y>1.42||
      Math.hypot(ground(x+.04,z)-ground(x-.04,z),ground(x,z+.04)-ground(x,z-.04))>.054)continue;
    const near=shore(x,z)<.18;
    const h=(near?.05:.021)+(near?.11:.072)*random(),baseAngle=random()*tau;
    const c=grassLow.clone().lerp(grassHigh,.13+.77*random());
    for(let j=0;j<4;j++){
      const a=baseAngle+j*2.15,dx=Math.cos(a),dz=Math.sin(a),length=h*(.56+.80*random());
      const px=x+.015*dx,pz=z+.015*dz,w=(.0027+.0045*random())*(near?1.19:1);
      const left=[px-w*dz,y-.006,pz+w*dx],right=[px+w*dz,y-.006,pz-w*dx];
      const mid=[px+dx*length*.22,y+length*.54,pz+dz*length*.22];
      const upper=[mid[0]+w*.76*dz,mid[1],mid[2]-w*.76*dx];
      const tip=[px+dx*length*.64,y+length*.85,pz+dz*length*.64];
      coloredTri([left,right,mid],c,blades,bladeColor);
      coloredTri([right,upper,mid],c,blades,bladeColor);
      coloredTri([mid,upper,tip],c.clone().multiplyScalar(1.16),blades,bladeColor);
    }
    if(i%9===0&&y<.9&&!near&&noise(x*2+22,z*2)>.47) {
      const rad=.007+.009*random(),cy=y+h;
      const flower=flowerPalette[Math.floor(random()*flowerPalette.length)];
      for(let j=0;j<5;j++){
        const a=baseAngle+j*tau/5,dx=Math.cos(a),dz=Math.sin(a);
        coloredTri([[x,cy,z],[x+rad*(dx+.49*dz),cy+.006,z+rad*(dz-.49*dx)],[x+rad*(dx-.49*dz),cy+.006,z+rad*(dz+.49*dx)]],flower,flowers,flowerColors);
      }
    }
  }
  const grassMat=matte({vertexColors:true,side:THREE.DoubleSide});
  const grass=add(geometry(blades,bladeColor),grassMat);grass.receiveShadow=true;
  const flowerField=add(geometry(flowers,flowerColors),matte({vertexColors:true,side:THREE.DoubleSide}));
  const fernPos=[],fernColors=[],herbs=[];
  for(let k=0;k<7;k++){
    const a=k*2.40,dx=Math.cos(a),dz=Math.sin(a),length=.37+.13*random();
    const p=t=>[dx*length*t,.05+.47*Math.sin(t*1.86),dz*length*t];
    for(let j=1;j<12;j++){
      const t=j/13,root=p(t),next=p(t+.07),spread=.129*Math.sin(Math.PI*t)**.70;
      for(const side of [-1,1]){
        const tip=[root[0]+side*dz*spread+dx*.06,root[1]-.018,root[2]-side*dx*spread+dz*.06];
        const leaf=grassLow.clone().lerp(grassHigh,.27+random()*.52);
        coloredTri([root,next,tip],leaf,fernPos,fernColors);
      }
    }
  }
  for(let i=0;i<1450;i++){
    const x=mix(-3.9,3.9,random()),z=mix(-2.70,2.72,random()),d=shore(x,z),y=ground(x,z);
    if(y>1.14||d<.055||d>.28&&noise(4*x,z*3+18)<.59||
      Math.hypot(ground(x+.04,z)-ground(x-.04,z),ground(x,z+.04)-ground(x,z-.04))>.060)continue;
    const s=.10+.14*random();
    herbs.push([x,y-.002,z,s,s,s,random()*tau,color('#d8ebbd').multiplyScalar(.85+random()*.25)]);
  }
  const ferns=instances(geometry(fernPos,fernColors),grassMat,herbs);
  reflectionExclusions.push(grass,flowerField);
  if(ferns)reflectionExclusions.push(ferns);

  const timbers=matte({color:'#5d4a38'}),wood=matte({color:'#8b795e'}),woodLight=matte({color:'#a39174'});
  const joinery=[],metal=matte({color:'#50504a',metalness:.54,roughness:.55});
  function model(geo,material,x,y,z){
    const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);joinery.push(m);return m;
  }
  function beam(w,h,d,x,y,z,material,angle=0) {
    const m=model(new THREE.BoxGeometry(w,h,d),material,x,y,z);m.rotation.y=angle;return m;
  }
  function dowel(a,b,r,material,sides=6){
    const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),axis=q.clone().sub(p),mid=p.lerp(q,.5);
    const m=model(new THREE.CylinderGeometry(r,r,axis.length(),sides),material,mid.x,mid.y,mid.z);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
  }
  // A short plank landing at the shoreline provides a scale reference.
  const dockX=.23,dockZ=1.87,dockY=.366;
  const approachY=Math.max(dockY,ground(dockX-.42,dockZ)+.018);
  for(let i=-10;i<0;i++){
    const x=dockX+i*.043,t=clamp(-i/10),height=mix(dockY,approachY,t);
    const board=beam(.043,.022,.216,x,height,dockZ,i%3===0?woodLight:wood);
    board.rotation.z=-Math.atan((approachY-dockY)/.43);
  }
  for(let i=0;i<12;i++){
    const x=dockX+i*.043;
    beam(.041,.023,.22+random()*.009,x,dockY+random()*.0016,dockZ,i%4===0?woodLight:wood);
    for(const z of [dockZ-.079,dockZ+.079])beam(.004,.002,.004,x,dockY+.013,z,metal);
  }
  for(const dz of [-.078,.078])beam(.54,.034,.033,dockX+.24,dockY-.027,dockZ+dz,timbers);
  for(const dx of [0,.46])for(const dz of [-.096,.096]){
    const x=dockX+dx,z=dockZ+dz;
    dowel([x,dockY-.40,z],[x,dockY+.117,z],.017,timbers,8);
    dowel([x,dockY+.114,z],[x,dockY+.122,z],.018,woodLight,8);
  }
  const cord=matte({color:'#aca584'}),nearZ=dockZ-.096;
  for(let i=0;i<8;i++){
    const a=i/8,b=(i+1)/8;
    dowel([dockX+.46*a,dockY+.091-.050*Math.sin(Math.PI*a),nearZ],[dockX+.46*b,dockY+.091-.050*Math.sin(Math.PI*b),nearZ],.0044,cord);
  }
  for(const dx of [.27,.36])beam(.015,.19,.014,dockX+dx,dockY-.083,dockZ+.122,timbers);
  for(const depth of [.068,.128])beam(.104,.009,.016,dockX+.315,dockY-depth,dockZ+.125,woodLight);
  const cabinX=-1.58,cabinZ=.39,cabinY=ground(cabinX,cabinZ);
  const masonry=matte({color:'#76766a'}),roof=matte({color:'#494b47'}),roofAlt=matte({color:'#696a60'});
  beam(.44,.063,.339,cabinX,cabinY+.002,cabinZ,masonry);
  beam(.40,.22,.30,cabinX,cabinY+.13,cabinZ,timbers);
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const zSpan=.286*(1-i/6);
    beam(.013,.020,zSpan,cabinX+.202*side,cabinY+.246+i*.017,cabinZ,i%3?wood:woodLight);
  }
  for(let i=0;i<8;i++)for(const side of [-1,1])beam(.406,.018,.012,cabinX,cabinY+.047+i*.025,cabinZ+side*.151,i%3===0?woodLight:wood);
  for(const side of [-1,1])for(let i=0;i<8;i++)beam(.010,.018,.30,cabinX+.202*side,cabinY+.047+i*.025,cabinZ,i%4===0?woodLight:wood);
  for(const side of [-1,1])for(const x of [-.195,.195])beam(.024,.228,.019,cabinX+x,cabinY+.136,cabinZ+side*.155,timbers);
  const doorX=cabinX+.049,frontZ=cabinZ+.158;
  beam(.074,.135,.009,doorX,cabinY+.100,frontZ,timbers);
  beam(.056,.115,.012,doorX,cabinY+.096,frontZ+.007,wood);
  beam(.007,.007,.006,doorX+.018,cabinY+.095,frontZ+.015,metal);
  for(const side of [-1,1]) {
    const slab=beam(.48,.026,.221,cabinX,cabinY+.287,cabinZ+side*.085,roof);
    slab.rotation.x=side*.57;
    for(let row=0;row<4;row++)for(let column=0;column<9;column++){
      const pos=.015+.049*row, cx=cabinX+(.052*(column-4))+.002*(row%2);
      const shingle=beam(.049,.009,.061,cx,cabinY+.349-pos*.61,cabinZ+side*pos,(column+row*3)%4===0?roofAlt:roof);
      shingle.rotation.x=side*.57;
    }
  }
  dowel([cabinX-.24,cabinY+.349,cabinZ],[cabinX+.24,cabinY+.349,cabinZ],.012,roofAlt,8);
  beam(.049,.13,.041,cabinX-.126,cabinY+.356,cabinZ-.042,masonry);
  beam(.062,.014,.055,cabinX-.126,cabinY+.425,cabinZ-.042,roofAlt);
  beam(.12,.026,.055,doorX,cabinY+.025,frontZ+.03,masonry);
  const cabinWindow=new THREE.MeshBasicMaterial({color:'#9f8568'});
  for(const x of [cabinX-.101,cabinX+.133]){
    beam(.062,.065,.013,x,cabinY+.151,frontZ,timbers);
    beam(.048,.048,.007,x,cabinY+.153,frontZ+.01,cabinWindow);
    beam(.004,.048,.003,x,cabinY+.153,frontZ+.015,wood);
    beam(.048,.004,.003,x,cabinY+.153,frontZ+.015,wood);
    beam(.073,.009,.026,x,cabinY+.119,frontZ+.004,woodLight);
  }
  const batches=new Map();
  for(const part of joinery) {
    part.updateMatrix();const baked=part.geometry.applyMatrix4(part.matrix);
    if(!batches.has(part.material))batches.set(part.material,[]);
    batches.get(part.material).push(baked);
  }
  for(const [material,geos] of batches){
    const built=add(mergeGeometries(geos),material);built.castShadow=true;built.receiveShadow=true;
    geos.forEach(g=>g.dispose());
  }
  const windowDay=color('#9f8568'),windowNight=color('#ffbc5a').multiplyScalar(1.65);
  const flies=[],flyPos=new Float32Array(3*27);
  for(let i=0;i<27;i++) {
    const x=mix(-3.55,3.50,random()),z=mix(-.20,2.61,random());
    flies.push([x,scene.userData.terrainHeight(x,z)+.095+.32*random(),z,random()*tau]);
  }
  const flyGeometry=new THREE.BufferGeometry();
  flyGeometry.setAttribute('position',new THREE.BufferAttribute(flyPos,3));
  const flyMat=new THREE.PointsMaterial({size:.043,color:'#ffde79',map:shadowMap,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
  const fireflies=new THREE.Points(flyGeometry,flyMat);fireflies.frustumCulled=false;base.add(fireflies);
  reflectionExclusions.push(fireflies);

  const snowAmount={value:0};
  const detailNoise=`
    float grainHash(vec2 v){return fract(sin(dot(v,vec2(34.13,73.45)))*4375.31);}
    float surfaceNoise(vec2 v){
      vec2 p=floor(v), f=fract(v); f=f*f*(3.-2.*f);
      return mix(mix(grainHash(p),grainHash(p+vec2(1,0)),f.x),mix(grainHash(p+vec2(0,1)),grainHash(p+vec2(1)),f.x),f.y);
    }
  `;
  terrainMat.onBeforeCompile=shader=>{
    shader.uniforms.uGroundSnow=snowAmount;
    shader.uniforms.cliffPhoto={value:cliffPhoto};shader.uniforms.turfPhoto={value:turfPhoto};
    shader.uniforms.cliffRelief={value:cliffRelief};shader.uniforms.turfRelief={value:turfRelief};
    const varying='varying vec3 macroNormal;varying vec3 snowPoint;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nmacroNormal=normal;snowPoint=position;');
    shader.fragmentShader=varying+'uniform float uGroundSnow; uniform sampler2D cliffPhoto,turfPhoto,cliffRelief,turfRelief;\n'+detailNoise+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 rockN=normalize(macroNormal),weights=pow(abs(rockN),vec3(4.));
      weights/=max(.001,weights.x+weights.y+weights.z);
      vec2 uvX=snowPoint.zy*vec2(.70,1.12)+vec2(.43,.19);
      vec2 uvY=snowPoint.xz*.75+vec2(.13,.65);
      vec2 uvZ=snowPoint.xy*vec2(.82,1.04)+vec2(.68,.24);
      vec2 fieldUV=snowPoint.xz*.57;
      vec3 scan=texture2D(cliffPhoto,uvX).rgb*weights.x+texture2D(cliffPhoto,uvY).rgb*weights.y+texture2D(cliffPhoto,uvZ).rgb*weights.z;
      mat2 tilt=mat2(.92,-.39,.39,.92);
      vec3 second=texture2D(cliffPhoto,tilt*(uvX*1.18)+.17).rgb*weights.x+
        texture2D(cliffPhoto,tilt*(uvY*1.18)+.17).rgb*weights.y+
        texture2D(cliffPhoto,tilt*(uvZ*1.18)+.17).rgb*weights.z;
      scan=mix(scan,second,.18+.42*surfaceNoise(snowPoint.xz*1.24));
      vec3 meadow=texture2D(turfPhoto,fieldUV).rgb;
      float snowSlope=rockN.y, grains=surfaceNoise(snowPoint.xz*28.);
      float greyrock=smoothstep(.42,1.02,(1.-snowSlope)+.39*smoothstep(.68,1.7,snowPoint.y));
      float turfValue=dot(meadow,vec3(.28,.56,.16));
      vec3 meadowColor=diffuseColor.rgb*(.48+4.8*turfValue)+meadow*vec3(.08,.16,.12);
      float vertical=surfaceNoise(vec2(snowPoint.x*13.+snowPoint.z*6.,snowPoint.y*2.7));
      float pale=dot(scan,vec3(.26,.55,.19));
      vec3 weathered=mix(vec3(pale)*vec3(.94,.99,1.05),scan,.54);
      float bedding=pow(.5+.5*cos(32.*snowPoint.y+snowPoint.x*2.-snowPoint.z*3.1+surfaceNoise(snowPoint.xz*2.6)*3.3),7.);
      vec3 stoneColor=mix(diffuseColor.rgb,weathered*.82,.86)*(.82+.32*vertical)*(1.-.16*bedding);
      diffuseColor.rgb=mix(meadowColor,stoneColor,greyrock);
      float patches=.86+.14*grains;
      float amount=uGroundSnow*patches*smoothstep(.24,.83,snowSlope)*smoothstep(.15,.39,snowPoint.y);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.84,.85),amount);
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec2 rx=texture2D(cliffRelief,uvX).xy*2.-1.,ry=texture2D(cliffRelief,uvY).xy*2.-1.,rz=texture2D(cliffRelief,uvZ).xy*2.-1.;
      vec3 bump=vec3(0.,rx.y,rx.x)*weights.x+vec3(ry.x,0.,ry.y)*weights.y+vec3(rz.x,rz.y,0.)*weights.z;
      vec2 grassBump=texture2D(turfRelief,fieldUV).xy*2.-1.;
      vec3 detail=mix(vec3(grassBump.x,0.,grassBump.y)*.36,bump*.72,greyrock);
      normal=normalize(normal+mat3(viewMatrix)*(detail-rockN*dot(rockN,detail))*(1.-.70*amount));
    `);
  };
  profile.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 soilPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsoilPoint=position;');
    shader.fragmentShader='varying vec3 soilPoint;\n'+detailNoise+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uv=vec2(soilPoint.x+soilPoint.z,soilPoint.y);
      float sand=surfaceNoise(uv*115.);
      float earth=surfaceNoise(uv*vec2(17.,40.));
      diffuseColor.rgb*=(.68+.48*sand+.23*earth);
      diffuseColor.rgb+=vec3(.065,.050,.038)*smoothstep(.76,.94,sand);
      float fibre=abs(fract(uv.x*9.+.10*sin(uv.y*26.+uv.x*3.)+.11*sin(uv.y*43.+uv.x*8.))-.5);
      float roots=(1.-smoothstep(.002,.016,fibre))*smoothstep(-.15,.27,uv.y)*smoothstep(.39,.77,earth);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.13,.083),roots*.60);
    `);
  };
  for(const material of [wood,woodLight,timbers]){
    material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 timberPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntimberPoint=position;');
      shader.fragmentShader='varying vec3 timberPoint;\n'+detailNoise+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
        vec2 grainUV=timberPoint.z>1.?timberPoint.zx:vec2(timberPoint.x,timberPoint.y+timberPoint.z*.36);
        float fibres=surfaceNoise(grainUV*vec2(17.,740.));
        float streaks=surfaceNoise(grainUV*vec2(31.,148.));
        diffuseColor.rgb*=.74+.34*fibres+.20*streaks;
      `);
    };
  }
  const seasons={
    grasses:['#ffffff','#ebf1ca','#e4c58e','#dddac4'].map(color),
    earth:['#ffffff','#f4f5e2','#f1ddbb','#ffffff'].map(color)
  };
  let initial=true;
  return {
    update(dt,time,env) {
      const season=Math.round(clamp(env.season ?? 0,0,3));
      const speed=initial?1:1-Math.exp(-dt*2);
      initial=false;
      terrainMat.color.lerp(seasons.earth[season],speed);grassMat.color.lerp(seasons.grasses[season],speed);
      forest.update(dt,time,env);
      snowAmount.value=mix(snowAmount.value,clamp((env.snow??0)*.64+(season===3?.69:0)),speed);
      flowerField.visible=season===0||season===1;
      const dusk=1-smooth(.05,.50,env.daylight??1);
      cabinWindow.color.copy(windowDay).lerp(windowNight,dusk);
      fireflies.visible=dusk>.01&&season<3;
      if(fireflies.visible){
        flyMat.opacity=dusk*(1-.7*(env.rain??0));
        for(let i=0;i<flies.length;i++) {
          const [x,y,z,p]=flies[i];
          flyPos[3*i]=x+Math.cos(time*.53+p)*.10;
          flyPos[3*i+1]=y+.064*Math.sin(time*.78+p);
          flyPos[3*i+2]=z+.055*Math.cos(time*.99+p);
        }
        flyGeometry.attributes.position.needsUpdate=true;
      }
      waterFX.update(dt,time,env);
    }
  };
}
