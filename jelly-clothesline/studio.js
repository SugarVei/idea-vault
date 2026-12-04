import { createClothSurface, focalLength } from './mesh.js?v=volume';

const gallery = document.querySelector('.gallery');
const canvas = document.querySelector('.cloth-surface');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pointerCanHover = matchMedia('(any-hover: hover)');
const detail = document.querySelector('.inspection');
const detailImage = detail?.querySelector('.inspection-art');
const detailName = detail?.querySelector('figcaption');

const axis = () => ({ x: 0, y: 0 });
const fraction = (element, name) => parseFloat(element.style.getPropertyValue(name)) / 100;
const damping = 5.25;
const turnDamping = 14;
const frequency = Math.sqrt(125 - damping * damping);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const garments = [...gallery.querySelectorAll('.garment')].map(button => {
  const restYaw = parseFloat(button.style.getPropertyValue('--rest-yaw')) * Math.PI / 180;
  return {
    button,
    image: button.querySelector('.garment-art'),
    pins: { left: fraction(button, '--pin-left'), right: fraction(button, '--pin-right'), y: fraction(button, '--pin-y') },
    restYaw,
    yaw: restYaw,
    turnVelocity: 0,
    rotation: null,
    hovered: false,
    grab: { x: 0.5, y: 0.6 },
    target: axis(),
    pull: axis(),
    velocity: axis(),
    box: null,
    model: null,
    suppressClick: false,
  };
});

let surface = null;
let needsLayout = true;
let frame = 0;
let lastTime = null;
let activeIndex = 0;
let detailTrigger = null;
let pressState = null;

if (window !== window.top) document.querySelector('.return').hidden = true;

function layout() {
  const rect = canvas.getBoundingClientRect();
  surface?.resize(rect);
  for (const garment of garments) {
    const box = garment.button.getBoundingClientRect();
    garment.box = { x: box.left - rect.left, y: box.top - rect.top, width: box.width, height: box.height };
  }
  needsLayout = false;
}

function requestFrame() {
  if (frame) return;
  lastTime ??= performance.now();
  frame = requestAnimationFrame(paint);
}

function layoutChanged() {
  needsLayout = true;
  requestFrame();
}

function markModel(garment) {
  const { image, button, pins } = garment;
  if (!surface || !image.complete || !image.naturalWidth || garment.model) return;
  garment.model = surface.load(image, Number(button.dataset.depth), pins, button.dataset.tint);
  if (garment.model) button.classList.add('is-rendered');
}

function clearPull(garment) {
  garment.target.x = 0;
  garment.target.y = 0;
}

function configureSurface() {
  surface?.dispose();
  surface = null;
  try {
    surface = createClothSurface(canvas);
  } catch {
    // The image elements provide a fallback for devices without WebGL.
  }
  canvas.classList.toggle('is-unavailable', !surface);
  for (const garment of garments) {
    garment.model = null;
    garment.button.classList.remove('is-rendered');
    markModel(garment);
  }
  layoutChanged();
}

function advance(garment, { cosine, sine, decay }) {
  let moving = false;
  for (const name of ['x', 'y']) {
    const gap = garment.target[name] - garment.pull[name];
    const velocity = garment.velocity[name];
    if (Math.abs(gap) < 0.07 && Math.abs(velocity) < 0.5) {
      garment.pull[name] = garment.target[name];
      garment.velocity[name] = 0;
      continue;
    }
    // Evaluate the damped spring at the current time even if a frame arrived late.
    const displacement = -gap;
    const amplitude = (velocity + damping * displacement) / frequency;
    garment.pull[name] = garment.target[name] + decay * (displacement * cosine + amplitude * sine);
    garment.velocity[name] = decay * (velocity * cosine - (damping * amplitude + frequency * displacement) * sine);
    moving = true;
  }
  return moving;
}

function advanceTurn(garment, elapsed) {
  const facing = garment.hovered || pressState?.garment === garment || garment.button.matches(':focus-visible');
  const target = facing ? 0 : garment.restYaw;
  const gap = garment.yaw - target;
  if (motion.matches || (Math.abs(gap) < 0.0008 && Math.abs(garment.turnVelocity) < 0.01)) {
    garment.yaw = target;
    garment.turnVelocity = 0;
    return false;
  }
  // Critical damping lets the garment change direction when the pointer leaves mid-turn.
  const momentum = garment.turnVelocity + turnDamping * gap;
  const decay = Math.exp(-turnDamping * elapsed);
  garment.yaw = target + (gap + momentum * elapsed) * decay;
  garment.turnVelocity = (garment.turnVelocity - turnDamping * momentum * elapsed) * decay;
  return true;
}

function projectPegs(garment) {
  const { box, button, image, model, pins, yaw } = garment;
  if (!box.width || !box.height) return;
  const focal = focalLength(box);
  const sin = Math.sin(yaw);
  const cos = Math.cos(yaw);
  garment.rotation = { sin, cos, focal };

  for (const [i, side] of ['left', 'right'].entries()) {
    const x = (pins[side] - 0.5) * box.width;
    const z = (model?.pinDepth[i] ?? 0) * Math.min(box.width, box.height);
    const perspective = focal / (focal - (z * cos - x * sin));
    const projected = 0.5 + (x * cos + z * sin) * perspective / box.width;
    button.style.setProperty('--projected-' + side, projected * 100 + '%');
  }
  if (!model) {
    image.style.setProperty('--yaw', yaw + 'rad');
    image.style.setProperty('--focal', focal + 'px');
  }
}

function paint(time) {
  frame = 0;
  const resized = needsLayout;
  if (resized) layout();
  const elapsed = Math.max(0, (time - lastTime) / 1000);
  const spring = {
    cosine: Math.cos(frequency * elapsed),
    sine: Math.sin(frequency * elapsed),
    decay: Math.exp(-damping * elapsed),
  };
  let moving = scrollDuringDrag(elapsed);
  for (const garment of garments) {
    const previousYaw = garment.yaw;
    if (advanceTurn(garment, elapsed)) moving = true;
    if (advance(garment, spring)) moving = true;
    if (resized || previousYaw !== garment.yaw) projectPegs(garment);
    if (!garment.model && garment.box.height) {
      const angle = -26 * garment.pull.x / garment.box.height;
      const scale = 1 + 0.52 * garment.pull.y / garment.box.height;
      garment.image.style.setProperty('--sway', angle + 'deg');
      garment.image.style.setProperty('--stretch', scale);
    }
  }
  surface?.paint(garments);
  lastTime = moving ? time : null;
  if (moving) requestFrame();
}

function emitFitting(type, garment, extra = {}) {
  garment.button.dispatchEvent(new CustomEvent('fitting:' + type, {
    bubbles: true,
    detail: { garment: garment.button, ...extra },
  }));
}

function modelAt(x, y) {
  const target = document.elementFromPoint(x, y)?.closest('.model-stage[data-model]');
  return target?.getAttribute('aria-disabled') === 'true' ? null : target;
}

function updateDropTarget(state) {
  const target = modelAt(state.clientX, state.clientY);
  if (target === state.dropTarget) return;
  state.dropTarget?.classList.remove('is-drop-target');
  target?.classList.add('is-drop-target');
  state.dropTarget = target;
}

function startDrag(state) {
  const { garment, width, height } = state;
  const ghost = new Image();
  ghost.src = garment.image.currentSrc || garment.image.src;
  ghost.alt = '';
  ghost.draggable = false;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.className = 'fitting-ghost';

  const limit = Math.min(200, window.innerWidth * 0.35, Math.max(105, Math.max(width, height) * 1.36));
  const scale = limit / Math.max(width, height);
  ghost.style.width = width * scale + 'px';
  ghost.style.height = height * scale + 'px';

  garment.suppressClick = true;
  garment.button.classList.add('is-dragging');
  state.ghost = ghost;
}

function moveDrag(state, x, y) {
  state.clientX = x;
  state.clientY = y;
  state.ghost.style.left = x + 'px';
  state.ghost.style.top = y + 'px';
  if (!state.ghost.isConnected) document.body.append(state.ghost);
  updateDropTarget(state);
}

function scrollDuringDrag(elapsed) {
  const state = pressState;
  if (!state?.ghost || state.dropTarget) return false;

  const viewport = window.innerHeight;
  const edge = Math.min(80, viewport * 0.15);
  const y = state.clientY;
  const impulse = clamp((y - viewport + edge) / edge, 0, 1) - clamp((edge - y) / edge, 0, 1);
  const scroll = document.scrollingElement;
  const canScroll = impulse < 0 ? scroll.scrollTop > 0 : scroll.scrollTop + viewport < scroll.scrollHeight - 1;
  if (!impulse || !canScroll) return false;

  window.scrollBy({ top: impulse * Math.min(elapsed, 0.032) * 620, behavior: 'instant' });
  updateDropTarget(state);
  return true;
}

function follow(garment, event) {
  const state = pressState;
  if (state?.garment === garment && state.id === event.pointerId) {
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (!state.ghost) {
      if (Math.hypot(dx, dy) < 6) return;
      startDrag(state);
    }
    moveDrag(state, event.clientX, event.clientY);
    if (!motion.matches) {
      const xLimit = Math.min(state.width * 0.41, 75);
      const yLimit = Math.min(state.height * 0.23, 52);
      garment.target.x = clamp(dx, -xLimit, xLimit);
      garment.target.y = clamp(dy, -yLimit, yLimit);
    }
  } else if (!state && !motion.matches && event.pointerType !== 'touch' && pointerCanHover.matches) {
    const box = garment.button.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    garment.grab.x = clamp(x, 0, 1);
    garment.grab.y = clamp(y, 0, 1);
    garment.target.x = box.width * 0.18 * (x - 0.5);
    garment.target.y = -box.height * 0.025;
  } else {
    return;
  }
  requestFrame();
}

function press(garment, event) {
  if (!event.isPrimary || event.button !== 0 || pressState) return;
  const box = garment.button.getBoundingClientRect();
  pressState = { garment, id: event.pointerId, x: event.clientX, y: event.clientY, width: box.width, height: box.height };
  garment.suppressClick = false;
  garment.grab.x = clamp((event.clientX - box.left) / box.width, 0, 1);
  garment.grab.y = clamp((event.clientY - box.top) / box.height, 0, 1);
  garment.button.setPointerCapture(event.pointerId);
  requestFrame();
}

function clearPress() {
  const state = pressState;
  if (!state) return null;
  const { garment, id, ghost, dropTarget } = state;
  pressState = null;
  garment.button.classList.remove('is-dragging');
  garment.hovered = pointerCanHover.matches && garment.button.matches(':hover');
  clearPull(garment);
  ghost?.remove();
  dropTarget?.classList.remove('is-drop-target');
  if (garment.button.hasPointerCapture(id)) garment.button.releasePointerCapture(id);
  requestFrame();
  return state;
}

function cancelPress(garment, event) {
  if (pressState?.garment !== garment || pressState.id !== event.pointerId) return;
  garment.suppressClick = true;
  clearPress();
}

function release(garment, event) {
  if (pressState?.garment !== garment || pressState.id !== event.pointerId) return;
  const state = clearPress();
  if (state.ghost) {
    const target = modelAt(event.clientX, event.clientY);
    if (target) emitFitting('drop', garment, { model: target.dataset.model });
  } else if (event.pointerType === 'touch') {
    // A tap following a drag does not always produce a click on touch browsers.
    garment.suppressClick = true;
    emitFitting('pick', garment);
  }
}

function selectGarment(index) {
  activeIndex = (index + garments.length) % garments.length;
  const { button, image } = garments[activeIndex];
  detailImage.src = image.currentSrc || image.src;
  detailName.textContent = button.getAttribute('aria-label');
  detail.style.setProperty('--tint', button.dataset.tint);
}

function showGarment(index, trigger) {
  if (!detail || detail.open) return;
  detailTrigger = trigger ?? garments[index].button;
  selectGarment(index);
  detail.showModal();
}

for (const garment of garments) {
  const { button, image } = garment;
  image.addEventListener('load', () => {
    markModel(garment);
    layoutChanged();
  });

  button.addEventListener('pointerdown', event => press(garment, event));
  button.addEventListener('pointermove', event => follow(garment, event));
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch' && pointerCanHover.matches) {
      garment.hovered = true;
      requestFrame();
    }
    follow(garment, event);
  });
  button.addEventListener('pointerleave', () => {
    garment.hovered = false;
    if (pressState?.garment !== garment) clearPull(garment);
    requestFrame();
  });
  button.addEventListener('focus', requestFrame);
  button.addEventListener('blur', requestFrame);
  button.addEventListener('pointerup', event => release(garment, event));
  button.addEventListener('pointercancel', event => cancelPress(garment, event));
  button.addEventListener('lostpointercapture', event => cancelPress(garment, event));
  button.addEventListener('contextmenu', event => {
    if (pressState?.garment === garment) event.preventDefault();
  });
  button.addEventListener('click', event => {
    const keyboardOrProgrammatic = event.detail === 0 && !event.pointerType;
    if (!garment.suppressClick || keyboardOrProgrammatic) emitFitting('pick', garment);
  });
}

document.addEventListener('fitting:inspect', event => {
  const index = garments.findIndex(garment => garment.button === event.detail?.garment);
  if (index >= 0) showGarment(index, event.detail.trigger);
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !pressState) return;
  pressState.garment.suppressClick = true;
  clearPress();
  event.preventDefault();
});
window.addEventListener('blur', () => {
  if (!pressState) return;
  pressState.garment.suppressClick = true;
  clearPress();
});

detail?.querySelector('.close')?.addEventListener('click', () => detail.close());
detail?.querySelector('.previous')?.addEventListener('click', () => selectGarment(activeIndex - 1));
detail?.querySelector('.next')?.addEventListener('click', () => selectGarment(activeIndex + 1));
detail?.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  selectGarment(activeIndex + (event.key === 'ArrowRight' ? 1 : -1));
});
detail?.addEventListener('click', event => {
  if (event.target === detail) detail.close();
});
detail?.addEventListener('close', () => detailTrigger?.focus({ preventScroll: true }));

canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  surface = null;
  canvas.classList.add('is-unavailable');
  for (const garment of garments) {
    garment.model = null;
    garment.button.classList.remove('is-rendered');
  }
  layoutChanged();
});
canvas.addEventListener('webglcontextrestored', configureSurface);
motion.addEventListener('change', () => {
  for (const garment of garments) {
    clearPull(garment);
    garment.pull = axis();
    garment.velocity = axis();
  }
  requestFrame();
});
new ResizeObserver(layoutChanged).observe(gallery);
window.addEventListener('resize', layoutChanged);
configureSurface();
