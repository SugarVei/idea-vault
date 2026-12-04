const TAU = Math.PI * 2;
const SPAN = TAU / 18;
const RADIUS = 10;
const COURSE = 2.02;
const BASE = 0.38;
const ROWS = 7;
const STRIP_WIDTH = 480;
const PIXELS_PER_UNIT = STRIP_WIDTH / (SPAN * RADIUS);
const ROW_HEIGHT = Math.round(COURSE * PIXELS_PER_UNIT);
const BASE_HEIGHT = Math.round(BASE * PIXELS_PER_UNIT);
const STRIP_HEIGHT = ROWS * ROW_HEIGHT + BASE_HEIGHT;
const CENTER_ROW = 2;

const wrap = (n, length) => ((n % length) + length) % length;

function newCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function grainPattern(ctx) {
  const grain = newCanvas(137, 137);
  const grainCtx = grain.getContext('2d');
  const bitmap = grainCtx.createImageData(grain.width, grain.height);
  let seed = 41837;
  for (let index = 0; index < bitmap.data.length; index += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const shade = seed >>> 24;
    bitmap.data[index] = bitmap.data[index + 1] = bitmap.data[index + 2] = shade;
    bitmap.data[index + 3] = 20;
  }
  grainCtx.putImageData(bitmap, 0, 0);
  return ctx.createPattern(grain, 'repeat');
}

function contactSheetTile(ctx, pos, x, y, width, height, item, image) {
  if (image) {
    const ratio = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const cropW = width / ratio, cropH = height / ratio;
    ctx.drawImage(image, (image.naturalWidth - cropW) / 2, (image.naturalHeight - cropH) / 2,
      cropW, cropH, x, y, width, height);
  } else {
    ctx.fillStyle = item.locked ? '#292b31' : /^#[0-9a-f]{6}$/i.test(item.accent) ? item.accent : '#38474a';
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#f1ede2';
    ctx.font = '500 27px Georgia, serif';
    ctx.fillText(item.locked ? '◈' : item.title || '', x + 25, y + height * .62, width - 50);
  }
  // The wall displays sit behind the much brighter projected image.
  ctx.fillStyle = 'rgba(10, 12, 17, .20)';
  ctx.fillRect(x, y, width, height);
  const edge = ctx.createLinearGradient(x, y, x, y + height);
  edge.addColorStop(0, 'rgba(235,234,225,.045)');
  edge.addColorStop(.7, 'transparent');
  edge.addColorStop(1, 'rgba(8,9,13,.16)');
  ctx.fillStyle = edge;
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = 'rgba(227,226,216,.48)';
  ctx.font = '9px Arial, sans-serif';
  ctx.fillText(String(pos + 1).padStart(2, '0'), x + 6, y + height - 5);
}

export function createScreenRoom(canvas, options = {}) {
  const notify = typeof options === 'function' ? options : options.onReady;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('The browser could not create the room canvas.');
  const grain = grainPattern(ctx);
  const textures = new Map();
  const strips = new Map();
  let items = [], view = {}, frame = 0, destroyed = false, dirty = true;
  let lastAngle, lastWidth = 0, lastHeight = 0, lastRatio = 0, camera = null;

  function invalidate() {
    dirty = true;
    if (frame || destroyed) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (destroyed) return;
      if (typeof notify === 'function') notify();
      if (dirty) draw(view);
    });
  }

  function textureFor(item, column) {
    const src = !item.locked && (item.wallSrc || item.coverSrc);
    if (!src) return null;
    if (!textures.has(src)) {
      const image = new Image();
      const entry = { image, ready: false };
      textures.set(src, entry);
      image.decoding = 'async';
      image.onload = () => {
        if (destroyed || textures.get(src) !== entry) return;
        entry.ready = true;
        for (const strip of strips.values()) if (strip.sources.has(src)) strip.dirty = true;
        invalidate();
      };
      image.onerror = () => {
        if (!destroyed && item.coverSrc && item.coverSrc !== src && image.getAttribute('src') !== item.coverSrc) image.src = item.coverSrc;
      };
      image.src = src;
    }
    column.sources.add(src);
    const texture = textures.get(src);
    return texture.ready ? texture.image : null;
  }

  function projectIndex(column, row) {
    // Spread each row across the collection so neighboring screens show different
    // projects. The middle row stays aligned with the keyboard navigation order.
    const offset = Math.round((row - CENTER_ROW) * items.length / ROWS);
    return wrap(column + offset, items.length);
  }

  function columnFor(index) {
    const key = wrap(index, items.length);
    let strip = strips.get(key);
    if (strip) {
      strips.delete(key);
      strips.set(key, strip);
    } else {
      if (strips.size >= 12) {
        const oldest = strips.keys().next().value;
        const oldStrip = strips.get(oldest);
        oldStrip.canvas.width = oldStrip.canvas.height = 1;
        strips.delete(oldest);
      }
      strip = { canvas: newCanvas(STRIP_WIDTH, STRIP_HEIGHT), sources: new Set(), dirty: true };
      strips.set(key, strip);
    }
    if (!strip.dirty) return strip.canvas;
    const surface = strip.canvas.getContext('2d', {alpha: false});
    surface.fillStyle = '#111216';
    surface.fillRect(0, 0, STRIP_WIDTH, STRIP_HEIGHT);
    strip.sources.clear();
    for (let row = 0; row < ROWS; row++) {
      const position = projectIndex(index, row);
      const item = items[position];
      const top = (ROWS - row - 1) * ROW_HEIGHT;
      const x = 5, y = top + 5, w = STRIP_WIDTH - 10, h = ROW_HEIGHT - 10;
      contactSheetTile(surface, position, x, y, w, h, item, textureFor(item, strip));
      surface.fillStyle = 'rgba(224,221,210,.17)';
      surface.fillRect(x, y + h, w, 1);
      surface.fillStyle = '#08090b';
      surface.fillRect(0, top + ROW_HEIGHT - 3, STRIP_WIDTH, 3);
    }
    const plinth = surface.createLinearGradient(0, ROWS * ROW_HEIGHT, 0, STRIP_HEIGHT);
    plinth.addColorStop(0, '#121215');
    plinth.addColorStop(.15, '#17171a');
    plinth.addColorStop(.96, '#0b0c0e');
    plinth.addColorStop(1, '#151318');
    surface.fillStyle = plinth;
    surface.fillRect(0, ROWS * ROW_HEIGHT, STRIP_WIDTH, BASE_HEIGHT);
    strip.dirty = false;
    return strip.canvas;
  }

  function renderGround(w, h, floorY) {
    const light = ctx.createRadialGradient(w * .51, floorY - h * .04, h * .015, w * .5, floorY, Math.max(w * .69, h * .70));
    light.addColorStop(0, '#e6cfa3');
    light.addColorStop(.26, '#cab286');
    light.addColorStop(.62, '#927953');
    light.addColorStop(1, '#514233');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, w, h);
    const falloff = ctx.createLinearGradient(0, floorY - h * .04, 0, h);
    falloff.addColorStop(0, 'rgba(43,32,19,0)');
    falloff.addColorStop(.44, 'rgba(30,26,24,.06)');
    falloff.addColorStop(1, 'rgba(18,17,18,.30)');
    ctx.fillStyle = falloff;
    ctx.fillRect(0, floorY - h * .04, w, h - floorY + h * .04);
  }

  function draw(state = {}) {
    view = state;
    if (destroyed) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.8);
    const angle = Number.isFinite(state.angle) ? state.angle : Number.isFinite(state.selected) ? state.selected : 0;
    if (!dirty && lastAngle === angle && lastWidth === w && lastHeight === h && lastRatio === ratio) return;
    dirty = false;
    lastAngle = angle;
    if (lastWidth !== w || lastHeight !== h || lastRatio !== ratio) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      lastWidth = w; lastHeight = h; lastRatio = ratio;
    }
    const focal = h * Math.max(.55, Math.min(.765, w / h * .72));
    const floorY = h * .73;
    const eyeHeight = 3.35;
    const horizon = floorY - eyeHeight * focal / RADIUS;
    camera = {w, h, angle, focal, horizon, eyeHeight};
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    renderGround(w, h, floorY);
    if (!items.length) return;
    const halfAngle = Math.atan(w / (2 * focal));
    const first = Math.floor(angle - halfAngle / SPAN - .5);
    const last = Math.ceil(angle + halfAngle / SPAN + .5);
    const columnHeight = ROWS * COURSE + BASE;
    for (let col = first; col <= last; col++) {
      const center = (col - angle) * SPAN;
      const left = Math.max(-halfAngle, center - SPAN / 2);
      const right = Math.min(halfAngle, center + SPAN / 2);
      if (left >= right) continue;
      const texture = columnFor(col);
      const screenW = focal * (Math.tan(right) - Math.tan(left));
      const slices = Math.max(3, Math.ceil(screenW / 11));
      // Each narrow angular slice has its own perspective scale. Clip a strip
      // exactly at the floor so the black plinth follows the cylinder's arc.
      const floorAt = theta => horizon + eyeHeight * focal / (RADIUS * Math.cos(theta));
      const xAt = theta => w / 2 + focal * Math.tan(theta);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xAt(left) - .5, -1);
      ctx.lineTo(xAt(right) + .5, -1);
      for (let s = slices; s >= 0; s--) {
        const theta = left + (right - left) * s / slices;
        ctx.lineTo(xAt(theta) + (s === 0 ? -.5 : s === slices ? .5 : 0), floorAt(theta));
      }
      ctx.closePath();
      ctx.clip();
      for (let s = 0; s < slices; s++) {
        const t0 = left + (right - left) * s / slices;
        const t1 = left + (right - left) * (s + 1) / slices;
        const mid = (t0 + t1) / 2;
        const x0 = xAt(t0), x1 = xAt(t1);
        const srcX = ((t0 - center) / SPAN + .5) * STRIP_WIDTH;
        const srcW = (t1 - t0) / SPAN * STRIP_WIDTH;
        const f0 = focal / (RADIUS * Math.cos(t0)), f1 = focal / (RADIUS * Math.cos(t1));
        const verticalScale = columnHeight * focal / (RADIUS * Math.cos(mid)) / STRIP_HEIGHT;
        // A short band per row follows its own tangent. At the edges of a
        // wide viewport, the upper and lower courses curve in opposite directions.
        const destScale = (x1 - x0) / srcW;
        const overlapX = .75 / (ratio * destScale);
        const sourceLeft = Math.max(0, srcX);
        for (let band = 0; band <= ROWS; band++) {
          const isBase = band === ROWS;
          const srcY = band * ROW_HEIGHT;
          const srcH = isBase ? BASE_HEIGHT : ROW_HEIGHT;
          const worldTop = columnHeight - band * COURSE;
          const worldHeight = isBase ? BASE : COURSE;
          const centerY = worldTop - worldHeight * .5;
          const pixelTop = horizon + (eyeHeight - centerY) * f0 - srcH * .5 * verticalScale;
          if (pixelTop + srcH * verticalScale < -3 || pixelTop > h + 3) continue;
          const skewY = (eyeHeight - centerY) * (f1 - f0) / srcW;
          ctx.setTransform(destScale * ratio, skewY * ratio, 0, verticalScale * ratio, x0 * ratio, pixelTop * ratio);
          const extra = Math.min(overlapX, Math.max(0, STRIP_WIDTH - sourceLeft - srcW));
          ctx.drawImage(texture, sourceLeft, srcY, srcW + extra, srcH,
            0, -.28 / ratio / verticalScale, srcW + overlapX, srcH + .56 / ratio / verticalScale);
        }
      }
      ctx.restore();
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const vignette = ctx.createRadialGradient(w * .5, h * .36, h * .18, w * .5, h * .43, Math.max(h * .82, w * .63));
    vignette.addColorStop(0, 'rgba(7,9,13,0)');
    vignette.addColorStop(.45, 'rgba(7,9,13,.035)');
    vignette.addColorStop(1, 'rgba(7,9,13,.31)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = grain;
    ctx.globalAlpha = .27;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
  }

  function hitTest(x, y) {
    if (!camera || !items.length) return -1;
    const {w, h, angle, focal, horizon, eyeHeight} = camera;
    if (x < 0 || x > w || y < 0 || y > h) return -1;
    const theta = Math.atan((x - w / 2) / focal);
    const column = angle + theta / SPAN;
    const absoluteColumn = Math.round(column);
    if (Math.abs(column - absoluteColumn) > .489) return -1;
    const worldY = eyeHeight - (y - horizon) * RADIUS * Math.cos(theta) / focal;
    const course = (worldY - BASE) / COURSE;
    const row = Math.floor(course);
    if (row < 0 || row >= ROWS || course - row < .019 || course - row > .981) return -1;
    return projectIndex(absoluteColumn, row);
  }

  const observer = new ResizeObserver(invalidate);
  observer.observe(canvas);
  return { draw, hitTest, setItems(nextItems) {
    items = Array.isArray(nextItems) ? [...nextItems] : [];
    const currentSources = new Set(items.filter(item => !item.locked).map(item => item.wallSrc || item.coverSrc));
    for (const [src, {image}] of textures) {
      if (currentSources.has(src)) continue;
      image.onload = image.onerror = null;
      image.removeAttribute('src');
      textures.delete(src);
    }
    for (const strip of strips.values()) strip.canvas.width = strip.canvas.height = 1;
    strips.clear();
    invalidate();
  }, destroy() {
    destroyed = true;
    observer.disconnect();
    cancelAnimationFrame(frame);
    for (const texture of textures.values()) texture.image.onload = texture.image.onerror = null;
    for (const strip of strips.values()) strip.canvas.width = strip.canvas.height = 1;
    textures.clear();
    strips.clear();
    camera = null;
  }};
}
