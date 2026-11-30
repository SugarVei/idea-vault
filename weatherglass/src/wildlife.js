export function createWildlife(T, scene) {
  const terrain = scene.userData.terrainHeight ?? (() => .5);
  const tau = Math.PI * 2;
  const clamp = T.MathUtils.clamp;

  // The shared silhouette has a split tail and two joints per wing. Side-to-side
  // coordinates run along the wingspan, and positive Z points toward the beak.
  const shape = [
    [0,.09,.65], [-.14,0,.18], [.14,0,.18], [0,0,-.48],
    [-.29,.015,-1.12], [.29,.015,-1.12], [0,.015,-.66],
    [-.71,.14,.16], [-1.48,.025,-.31], [-.68,.04,-.23],
    [.71,.14,.16], [1.48,.025,-.31], [.68,.04,-.23],
  ];
  const silhouette = [0,1,2, 1,3,2, 1,4,6, 1,6,3, 2,3,6, 2,6,5,
    1,7,9, 7,8,9, 1,9,3, 2,12,10, 10,12,11, 2,3,12];
  const birds = [
    { phase:.3, speed:.34, span:.105, rx:2.12, rz:1.1, cx:-.55, cz:.22, high:2.06, flap:4.25 },
    { phase:2.3, speed:.29, span:.093, rx:1.67, rz:.84, cx:.21, cz:.47, high:2.32, flap:4.7 },
    { phase:4.1, speed:.39, span:.087, rx:1.37, rz:.76, cx:-.57, cz:.39, high:1.84, flap:5.2 },
  ];
  const wings = new T.BufferGeometry();
  const vertices = new T.BufferAttribute(new Float32Array(birds.length * shape.length * 3), 3);
  vertices.setUsage(T.DynamicDrawUsage);
  wings.setAttribute('position', vertices);
  wings.setIndex(birds.flatMap((bird, index) => silhouette.map(i => i + index * shape.length)));
  const feather = new T.MeshBasicMaterial({ color:0x333129, side:T.DoubleSide, transparent:true,
    opacity:.95, depthWrite:false, fog:true });
  feather.forceSinglePass = true;
  const flock = new T.Mesh(wings, feather);
  flock.name = 'Valley swallows';
  flock.frustumCulled = false;
  scene.add(flock);

  // A bent blade catches light on just one side as each piece tumbles. Petals
  // and leaves use the same mesh and can change their own tint independently.
  const blade = new T.BufferGeometry();
  blade.setAttribute('position', new T.Float32BufferAttribute([
    0,.04,.82, -.48,0,.26, -.42,-.03,-.29, 0,0,-.84,
    .38,.04,-.33, .52,.02,.28, 0,.19,.04,
  ],3));
  blade.setIndex([0,1,6, 1,2,6, 2,3,6, 3,4,6, 4,5,6, 5,0,6]);
  blade.computeVertexNormals();
  const pieces = [];
  const maxPieces = 13;
  const litter = new T.InstancedMesh(blade, new T.MeshLambertMaterial({
    color:0xffffff, side:T.DoubleSide, emissive:0x211914, emissiveIntensity:.16,
  }), maxPieces);
  litter.count = 0;
  litter.name = 'Windblown petals and leaves';
  litter.instanceMatrix.setUsage(T.DynamicDrawUsage);
  litter.frustumCulled = false;
  scene.add(litter);
  const dummy = new T.Object3D();
  const tint = new T.Color();
  const petalColors = [0xdeafb4,0xf2c6c0,0xc98e9a];
  const leafColors = [0xb67a40,0x986039,0xc1914a];
  let emission = 0;
  let seed = 8015;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function spawnPiece(season) {
    const x = -3.1 + random() * 4.5;
    const z = -.3 + random() * 2.28;
    const spring = season === 0;
    const colors = spring ? petalColors : leafColors;
    pieces.push({
      x, y:terrain(x,z) + .4 + random() * .5, z,
      angle:random()*tau, wobble:random()*tau, age:0, life:2.9+random(),
      size:(spring ? .026 : .043)*(.8+random()*.45), spring,
      color:colors[Math.floor(random()*colors.length)], spin:2.5+random()*3,
    });
  }
  function update(dt, t, env) {
    const wind = env.wind || 0, rain = env.rain || 0;
    const light = env.daylight ?? 1;
    flock.visible = light > .055;
    if (flock.visible) {
      feather.opacity = Math.min(.92, light*2.7) * (1-rain*.35);
      const count = env.season === 3 || light < .32 ? 2 : birds.length;
      wings.setDrawRange(0, count*silhouette.length);
      for (let i=0; i<count; i++) {
        const b = birds[i];
        b.phase += dt * b.speed * (1 + .32*wind + .25*rain);
        const phase = b.phase;
        const x = b.cx + Math.cos(phase)*b.rx;
        const z = b.cz + Math.sin(phase)*b.rz;
        const dx = -Math.sin(phase)*b.rx, dz = Math.cos(phase)*b.rz;
        const speed = Math.hypot(dx,dz), fx = dx/speed, fz = dz/speed;
        const desiredY = Math.max(terrain(x,z)+.37, b.high + .22*Math.sin(phase*2+i) - .25*rain);
        b.y ??= desiredY;
        b.y += (desiredY-b.y) * (1-Math.exp(-dt*3));
        const glide = clamp(.65 + Math.sin(t*.94+i*1.6)*.7, .1, 1);
        const stroke = Math.sin(t*b.flap*tau + i*1.8) * glide;
        const bank = .15 + .11*Math.cos(phase*2+i);
        for (let j=0; j<shape.length; j++) {
          const [side,h,forward] = shape[j], reach = Math.abs(side);
          const tip = reach > 1;
          const lift = reach > .55 ? stroke*(tip ? .67 : .28) : 0;
          const length = forward - (tip ? .13*(1-stroke) : 0);
          const spread = side*(1-(tip ? .12 : .04)*Math.abs(stroke));
          vertices.setXYZ(i*shape.length+j, x + b.span*(fx*length+fz*spread),
            b.y + b.span*(h+lift+bank*side), z + b.span*(fz*length-fx*spread));
        }
      }
      vertices.needsUpdate = true;
    }
    if ((env.season === 0 || env.season === 2) && wind > .13 && light > .12) {
      emission += dt*wind*(1-rain*.78)*3.7;
      while (emission >= 1) {
        emission--;
        if (pieces.length < maxPieces) spawnPiece(env.season);
      }
    } else emission = 0;
    for (let i=pieces.length-1; i>=0; i--) {
      const p=pieces[i];
      p.age += dt;
      p.x += dt*(.16 + wind*.6 + .08*Math.sin(t*3+p.wobble));
      p.z += dt*.12*Math.sin(t*1.8+p.wobble);
      p.y += dt*(.07*Math.sin(t*3.8+p.wobble) - (p.spring ? .17 : .27) - rain*.22);
      p.angle += dt*p.spin;
      if (p.age >= p.life || p.y < terrain(p.x,p.z)+.025 || p.x > 3.68) pieces.splice(i,1);
    }
    litter.count = pieces.length;
    litter.visible = litter.count > 0;
    for (let i=0; i<pieces.length; i++) {
      const p=pieces[i];
      const fade = Math.min(1, p.age*6, (p.life-p.age)*4);
      const s=p.size*fade;
      dummy.position.set(p.x,p.y,p.z);
      dummy.rotation.set(p.angle,p.angle*.54+p.wobble,p.angle*.82);
      dummy.scale.set(s, s, s*(p.spring ? .86 : 1.2));
      dummy.updateMatrix();
      litter.setMatrixAt(i,dummy.matrix);
      litter.setColorAt(i,tint.setHex(p.color));
    }
    if (litter.visible) {
      litter.instanceMatrix.needsUpdate = true;
      litter.instanceColor.needsUpdate = true;
    }
  }
  update(0,0,{daylight:1,season:0});
  return { update };
}
