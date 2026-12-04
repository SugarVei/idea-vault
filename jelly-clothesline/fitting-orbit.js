const motion = matchMedia('(prefers-reduced-motion: reduce)');
const backImages = new Map();
const toRadians = Math.PI / 180;

let engine;
function loadEngine() {
  engine ??= Promise.all([
    import('./vendor/three.module.js'),
    import('./fitting-body3d.js?v=orbit'),
    import('./fitting-cloth3d.js?v=orbit'),
  ]).then(([THREE, body, cloth]) => ({
    THREE,
    makeBody: body.createFittingBody,
    makeCloth: cloth.createFittingCloth,
  }));
  return engine;
}

const normalize = angle => ((angle % 360) + 360) % 360;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

async function decoded(image) {
  if (!image) return null;
  if (image.complete && image.naturalWidth) return image;
  try {
    await image.decode();
    return image.naturalWidth ? image : null;
  } catch {
    return null;
  }
}

function loadBack(image) {
  if (!image) return null;
  const name = new URL(image.currentSrc || image.src).pathname.split('/').at(-1);
  if (!/^[a-z]+\.webp$/.test(name)) return null;
  if (!backImages.has(name)) {
    const back = new Image();
    back.src = new URL('./art/back/' + name + '?v=orbit', import.meta.url).href;
    backImages.set(name, decoded(back));
  }
  return backImages.get(name);
}

async function getGarment(image) {
  const [front, backImage] = await Promise.all([decoded(image), loadBack(image)]);
  return front ? { image: front, backImage } : null;
}

function makePedestal(THREE) {
  const group = new THREE.Group();
  const geometry = new THREE.CylinderGeometry(.296, .31, .024, 96);
  const side = new THREE.MeshStandardMaterial({ color: 0xbbae97, roughness: .72 });
  const face = new THREE.MeshStandardMaterial({ color: 0xe4dbca, roughness: .77 });
  const pedestal = new THREE.Mesh(geometry, [side, face, side]);
  pedestal.position.y = -.013;
  group.add(pedestal);

  const artwork = document.createElement('canvas');
  artwork.width = artwork.height = 96;
  const paint = artwork.getContext('2d');
  const feather = paint.createRadialGradient(48, 48, 7, 48, 48, 47);
  feather.addColorStop(0, '#583e24bb');
  feather.addColorStop(.58, '#583e2466');
  feather.addColorStop(1, '#583e2400');
  paint.fillStyle = feather;
  paint.fillRect(0, 0, 96, 96);
  const map = new THREE.CanvasTexture(artwork);
  map.colorSpace = THREE.SRGBColorSpace;
  const shadowMaterial = new THREE.MeshBasicMaterial({
    map, transparent: true, depthWrite: false, toneMapped: false, opacity: .32,
  });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(.84, .72), shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(.025, -.028, -.04);
  group.add(shadow);

  return {
    group,
    dispose() {
      geometry.dispose();
      side.dispose();
      face.dispose();
      shadow.geometry.dispose();
      shadowMaterial.dispose();
      map.dispose();
    },
  };
}

function addLights(THREE, scene) {
  scene.add(new THREE.HemisphereLight(0xfff6e9, 0xad9d8b, 1.55));
  scene.add(new THREE.AmbientLight(0xfff5ef, .22));
  const panels = [
    [0xfff5e9, 2.1, -3.5, 5.5, 3.2],
    [0xf9f5f1, .68, 3.1, 2.1, 2.4],
    [0xfff1df, 1.55, 1.0, 3.4, -3.8],
  ];
  for (const [color, intensity, x, y, z] of panels) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }
}

function createView(stage, shape, { THREE, makeBody, makeCloth }) {
  const canvas = document.createElement('canvas');
  canvas.className = 'fitting-orbit-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  if (!context) throw new Error('WebGL2 unavailable');

  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping ?? THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .05, 16);
  const mannequin = new THREE.Group();
  const pedestal = makePedestal(THREE);
  scene.add(pedestal.group, mannequin);
  addLights(THREE, scene);
  stage.append(canvas);

  const outfits = {};
  let body;
  let measurements;
  let activeFrame = 0;
  let previousTime = null;
  let settleUntil = 0;
  let angularVelocity = 0;
  let interrupted = false;
  let disposed = false;

  function requestFrame() {
    if (!activeFrame && !interrupted && !disposed) activeFrame = requestAnimationFrame(draw);
  }

  function updateCamera() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height || !body) return false;
    const metreHeight = body.profile.height;
    const aspect = width / height;
    const vertical = Math.max(shape === 'female' ? 1.845 : 1.91, metreHeight * 1.066, .76 / aspect);
    const baseline = .946;
    const center = vertical * (baseline - .5);
    const horizontal = vertical * aspect;
    camera.left = -horizontal / 2;
    camera.right = horizontal / 2;
    camera.top = vertical / 2;
    camera.bottom = -vertical / 2;
    const x = shape === 'male' ? -.023 : 0;
    camera.position.set(x, center + .49, 4.7);
    camera.lookAt(x, center, 0);
    camera.updateProjectionMatrix();
    const dpr = Math.min(1.6, window.devicePixelRatio || 1);
    if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
    const size = renderer.getSize(new THREE.Vector2());
    if (size.width !== width || size.height !== height) renderer.setSize(width, height, false);
    return true;
  }

  function draw(now) {
    activeFrame = 0;
    if (!body || interrupted || disposed) return;
    const dt = clamp((now - (previousTime ?? (now - 1000 / 60))) / 1000, 1 / 180, 1 / 30);
    previousTime = now;
    const reducedMotion = motion.matches;
    let moving = false;
    for (const piece of Object.values(outfits)) {
      moving = Boolean(piece?.cloth.step(reducedMotion ? 0 : dt, reducedMotion ? 0 : angularVelocity)) || moving;
    }
    renderer.render(scene, camera);
    stage.classList.add('is-orbit-visible');
    angularVelocity *= Math.exp(-dt * 11);
    if (!reducedMotion && now < settleUntil && (moving || Math.abs(angularVelocity) > .02)) {
      requestFrame();
    } else {
      previousTime = null;
      angularVelocity = 0;
    }
  }

  function fitNext(values) {
    const refit = !measurements || values.height !== measurements.height || values.weight !== measurements.weight;
    if (refit) {
      if (body) {
        mannequin.remove(body.group);
        body.dispose();
      }
      body = makeBody(THREE, { shape, height: values.height, weight: values.weight });
      mannequin.add(body.group);
    }

    for (const slot of ['bottom', 'top']) {
      const fitted = values[slot];
      const old = outfits[slot];
      const hasBottom = Boolean(values.bottom);
      if (!refit && old?.image === fitted?.image && old?.backImage === fitted?.backImage
        && (slot === 'bottom' || old?.hasBottom === hasBottom)) continue;

      if (old) {
        mannequin.remove(old.cloth.group);
        old.cloth.dispose();
        delete outfits[slot];
      }
      if (!fitted) continue;
      const cloth = makeCloth(THREE, { profile: body.profile, ...fitted, slot, hasBottom });
      outfits[slot] = { image: fitted.image, backImage: fitted.backImage, hasBottom, cloth };
      mannequin.add(cloth.group);
    }
    measurements = values;
    settleUntil = performance.now() + 2300;
    const pedestalScale = clamp(body.profile.height / 1.78, .82, 1.16);
    pedestal.group.scale.set(pedestalScale, 1, pedestalScale);
    if (updateCamera()) requestFrame();
  }

  const resize = new ResizeObserver(() => {
    if (!interrupted && updateCamera()) requestFrame();
  });
  resize.observe(stage);

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    interrupted = true;
    cancelAnimationFrame(activeFrame);
    activeFrame = 0;
    previousTime = null;
    stage.classList.remove('is-orbit-visible');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    interrupted = false;
    if (updateCamera()) requestFrame();
  });

  return {
    fit: fitNext,
    turn(angle, velocity = 0) {
      mannequin.rotation.y = angle * toRadians;
      angularVelocity = velocity;
      settleUntil = Math.max(settleUntil, performance.now() + 1000);
      requestFrame();
    },
    dispose() {
      disposed = true;
      resize.disconnect();
      cancelAnimationFrame(activeFrame);
      body?.dispose();
      for (const piece of Object.values(outfits)) piece.cloth.dispose();
      pedestal.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

export function createFittingOrbit(stage, { shape, onSelect }) {
  const listeners = new AbortController();
  const { signal } = listeners;
  let available = typeof WebGL2RenderingContext !== 'undefined';
  let desired = false;
  let viewPromise;
  let view;
  let state;
  let frame = 0;
  let revision = 0;
  let angle = 0;
  let spin = 0;
  let press;
  let swallowClick = false;
  let disposed = false;

  stage.dataset.viewAngle = '0';
  if (available) {
    stage.classList.add('can-orbit');
    stage.tabIndex = 0;
    stage.setAttribute('aria-describedby', 'fitting-orbit-help');
  }

  function fallBack() {
    available = false;
    desired = false;
    view?.dispose();
    view = null;
    stage.classList.remove('can-orbit', 'is-orbit-visible', 'is-orbit-dragging');
    stage.removeAttribute('aria-describedby');
    stage.dataset.viewAngle = '0';
  }

  function requestView() {
    viewPromise ??= loadEngine().then(api => {
      if (disposed) return null;
      view = createView(stage, shape, api);
      return view;
    });
    return viewPromise;
  }

  function queueFit() {
    if (frame || !available || !desired) return;
    frame = requestAnimationFrame(async () => {
      frame = 0;
      if (!state || disposed) return;
      const { height, weight, top, bottom } = state;
      const job = revision;
      try {
        const [surface, upper, lower] = await Promise.all([requestView(), getGarment(top), getGarment(bottom)]);
        if (!surface || disposed || job !== revision) return;
        surface.fit({ height, weight, top: upper, bottom: lower });
        surface.turn(angle, spin);
      } catch {
        if (!disposed) fallBack();
      }
    });
  }

  function turn(next, velocity = 0) {
    if (!available) return;
    angle = normalize(next);
    spin = motion.matches ? 0 : clamp(velocity, -7, 7);
    stage.dataset.viewAngle = String(Math.round(angle) % 360);
    if (!desired) {
      desired = true;
      queueFit();
    }
    view?.turn(angle, spin);
  }

  function handlePress(event) {
    if (!event.isPrimary || event.button !== 0 || press) return;
    swallowClick = false;
    press = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      origin: angle, last: angle, time: event.timeStamp, moving: false,
    };
    if (available) loadEngine().catch(fallBack);
  }

  function handleMove(event) {
    if (!available || press?.id !== event.pointerId) return;
    const horizontal = event.clientX - press.x;
    const vertical = event.clientY - press.y;
    if (!press.moving) {
      if (Math.abs(horizontal) < 6 || Math.abs(horizontal) < Math.abs(vertical)) return;
      press.moving = true;
      stage.setPointerCapture(event.pointerId);
      stage.classList.add('is-orbit-dragging');
    }
    const next = press.origin + horizontal * 360 / clamp(stage.clientWidth * .9, 110, 372);
    const elapsed = Math.max(8, event.timeStamp - press.time) / 1000;
    turn(next, (next - press.last) * toRadians / elapsed);
    press.last = next;
    press.time = event.timeStamp;
  }

  function finishPress(event) {
    if (press?.id !== event.pointerId) return;
    const wasDrag = press.moving;
    const stationary = Math.hypot(event.clientX - press.x, event.clientY - press.y) < 8;
    press = null;
    stage.classList.remove('is-orbit-dragging');
    if (stage.hasPointerCapture(event.pointerId)) stage.releasePointerCapture(event.pointerId);
    if (event.type !== 'pointerup') {
      swallowClick = true;
      return;
    }

    if (wasDrag || !stationary) {
      spin = 0;
      swallowClick = true;
    } else if (event.pointerType === 'touch') {
      onSelect();
      swallowClick = true;
    }
  }

  stage.addEventListener('pointerdown', handlePress, { signal });
  stage.addEventListener('pointermove', handleMove, { signal });
  stage.addEventListener('pointerup', finishPress, { signal });
  stage.addEventListener('pointercancel', finishPress, { signal });
  stage.addEventListener('lostpointercapture', finishPress, { signal });
  stage.addEventListener('pointerleave', event => {
    if (!press?.moving && event.pointerType !== 'touch') finishPress(event);
  }, { signal });
  stage.addEventListener('click', event => {
    if (!swallowClick || (event.detail === 0 && !event.pointerType)) onSelect();
  }, { signal });
  stage.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect();
      return;
    }
    if (!available || !['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Home') turn(0);
    else turn(angle + (event.key === 'ArrowRight' ? 30 : -30));
  }, { signal });

  function warm() {
    if (!available || disposed) return;
    loadEngine().catch(fallBack);
    loadBack(state?.top);
    loadBack(state?.bottom);
  }
  const idle = typeof requestIdleCallback === 'function'
    ? requestIdleCallback(warm, { timeout: 1800 }) : setTimeout(warm, 700);

  return {
    update(next, present = false) {
      state = next;
      desired ||= present;
      revision++;
      queueFit();
    },
    dispose() {
      disposed = true;
      listeners.abort();
      cancelAnimationFrame(frame);
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle);
      else clearTimeout(idle);
      view?.dispose();
    },
  };
}
