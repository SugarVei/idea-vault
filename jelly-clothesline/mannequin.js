const DEFAULTS = {
  male: { height: 178, weight: 72, shoulder: 0.195, wrist: 0.473, handEnd: 0.580, foot: 0.933 },
  female: { height: 168, weight: 52, shoulder: 0.195, wrist: 0.469, handEnd: 0.565, foot: 0.934 },
};

const TOPS = {
  tee: { start: 0.140, end: 0.469, width: 0.309 },
  hoodie: { start: 0.115, end: 0.513, width: 0.326, long: true },
  jacket: { start: 0.136, end: 0.506, width: 0.326, long: true },
  sweater: { start: 0.150, end: 0.509, width: 0.320, long: true },
};

const BOTTOMS = {
  chinos: { start: 0.433, end: 0.968, waist: 0.168 },
  pleated: { start: 0.423, end: 0.970, waist: 0.169 },
  cargo: { start: 0.437, end: 0.973, waist: 0.172 },
  jeans: { start: 0.435, end: 0.971, waist: 0.169 },
};

const silhouettes = new WeakMap();
const ready = image => image?.complete && image.naturalWidth;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const mix = (start, end, fraction) => start + (end - start) * fraction;

function smooth(value) {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

function adjusted(value, fallback, min, max) {
  const number = Number(value);
  return value !== '' && value !== null && Number.isFinite(number) ? clamp(number, min, max) : fallback;
}

function cutName(image) {
  return new URL(image.currentSrc || image.src).pathname.split('/').pop().replace(/\.webp$/i, '');
}

function silhouette(image) {
  if (silhouettes.has(image)) return silhouettes.get(image);
  const sample = document.createElement('canvas');
  sample.width = 128;
  sample.height = 224;
  const context = sample.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, sample.width, sample.height);
  const { data } = context.getImageData(0, 0, sample.width, sample.height);

  function spans(position) {
    const row = Math.round(clamp(position, 0, 1) * (sample.height - 1));
    const bands = [];
    let from = -1;
    for (let x = 0; x <= sample.width; x++) {
      const occupied = x < sample.width && data[(row * sample.width + x) * 4 + 3] >= 148;
      if (occupied && from < 0) from = x;
      if (!occupied && from >= 0) {
        if (x - from > 2) bands.push([from / sample.width, x / sample.width]);
        from = -1;
      }
    }
    return bands;
  }

  silhouettes.set(image, spans);
  return spans;
}

function midpoint([left, right]) {
  return (left + right) / 2;
}

function outerBands(spans, at, fallback) {
  const bands = spans(at);
  return bands.length > 1 ? [bands[0], bands.at(-1)] : fallback;
}

function stature(width, height, form, cm) {
  const commonFloor = height * 0.951;
  const growth = clamp((cm - form.height) / (205 - form.height), 0, 1);
  const base = commonFloor + height * 0.017 * growth;
  const matchingHeight = Math.min(commonFloor - height * 0.017, width * 2.8)
    * (form === DEFAULTS.male ? 1 : 0.979);
  const maxHeight = Math.min(height * 0.960, width * 2.8);
  // Use the available head and floor clearance before the tallest silhouette
  // reaches the edges. The models share a baseline at the preview settings.
  const displayHeight = cm < form.height ? matchingHeight * cm / form.height
    : mix(matchingHeight, maxHeight, growth);
  return { base, top: base - displayHeight, height: displayHeight };
}

function plinth(ctx, x, floor, figureHeight) {
  const radius = figureHeight * 0.169;
  const reach = radius * 0.109;
  const rim = radius * 0.062;
  ctx.save();
  ctx.translate(x, floor);
  ctx.save();
  ctx.scale(1, 0.13);
  const contact = ctx.createRadialGradient(4, 34, radius * 0.20, 4, 34, radius * 1.19);
  contact.addColorStop(0, '#57442b29');
  contact.addColorStop(1, '#57442b00');
  ctx.fillStyle = contact;
  ctx.fillRect(-radius * 1.4, -radius * 1.4, radius * 2.8, radius * 2.8);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-radius, 0);
  ctx.lineTo(-radius, rim);
  ctx.bezierCurveTo(-radius * 0.95, reach * 1.34 + rim, radius * 0.95, reach * 1.34 + rim, radius, rim);
  ctx.lineTo(radius, 0);
  ctx.closePath();
  const side = ctx.createLinearGradient(-radius, 0, radius, 0);
  side.addColorStop(0, '#bdb09c');
  side.addColorStop(0.6, '#d8cdba');
  side.addColorStop(1, '#c8baa4');
  ctx.fillStyle = side;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 0, radius, reach, 0, 0, 2 * Math.PI);
  const surface = ctx.createLinearGradient(0, -reach, 0, reach);
  surface.addColorStop(0, '#e0d6c7');
  surface.addColorStop(1, '#f4eee2');
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.restore();
}

function torsoScale(y, mass, frame) {
  const torso = smooth((y - 0.11) / 0.16) * (1 - smooth((y - 0.52) / 0.22));
  const legs = smooth((y - 0.47) / 0.12);
  return frame * (1 + mass * (0.15 + 0.79 * torso + 0.38 * legs));
}

function drawSlice(ctx, image, region, x, y, width, height) {
  const [sx, sy, sw, sh] = region;
  ctx.drawImage(image, sx * image.naturalWidth, sy * image.naturalHeight,
    sw * image.naturalWidth, sh * image.naturalHeight, x, y, width, height);
}

function drawSilhouette(ctx, image, layout, trim) {
  const { center, top, height, bodyWidth, mass, frame } = layout;
  // Align slice boundaries to output pixels. This avoids antialiasing seams
  // between texture rows when changing the aspect ratio of individual limbs.
  const density = ctx.getTransform().d;
  const pixelHeight = Math.ceil(height * density);
  for (let row = 0; row < pixelHeight; row += 3) {
    const y = row / pixelHeight;
    const dy = Math.min(3, pixelHeight - row) / pixelHeight;
    const width = bodyWidth * torsoScale(y + dy * 0.5, mass, frame);
    const shift = center - width / 2;
    const ranges = trim(y, width, shift);
    if (!ranges.length) continue;
    const start = (Math.round(top * density) + row) / density;
    const spanHeight = Math.min(3, pixelHeight - row) / density;
    for (const [left, right] of ranges) {
      drawSlice(ctx, image, [left, y, right - left, dy],
        shift + left * width, start, (right - left) * width, spanHeight);
    }
  }
}

function centralSpan(bodySpans, y) {
  return bodySpans(y).find(([left, right]) => left < 0.5 && right > 0.5);
}

function upperPlacement(top, layout, garment, bodySpans, form) {
  const setup = TOPS[cutName(top)] || TOPS.tee;
  const { center, height, mass, frame, bodyWidth } = layout;
  const shoulder = centralSpan(bodySpans, form.shoulder);
  const bodyShoulder = shoulder ? (shoulder[1] - shoulder[0]) * bodyWidth : height * 0.205;
  const width = Math.max(height * setup.width, bodyShoulder * (setup.long ? 1.34 : 1.29))
    * torsoScale(0.295, mass, frame);
  return {
    y: setup.start,
    end: setup.end,
    x: center - width / 2,
    width,
    long: setup.long,
    spans: garment,
    cuffs: outerBands(garment, 0.934, [[0.035, 0.18], [0.82, 0.965]]).map(midpoint),
  };
}

function lowerPlacement(bottom, layout, garment, bodySpans) {
  const setup = BOTTOMS[cutName(bottom)] || BOTTOMS.chinos;
  const { center, height, mass, frame, bodyWidth } = layout;
  const waistband = garment(0.067);
  const widthAtWaist = waistband.length ? waistband.at(-1)[1] - waistband[0][0] : 0.72;
  const torso = centralSpan(bodySpans, setup.start);
  const bodyWaist = torso ? (torso[1] - torso[0]) * bodyWidth : 0;
  const waist = Math.max(height * setup.waist, bodyWaist * 1.005);
  const width = waist * torsoScale(setup.start, mass, frame) / Math.max(0.56, widthAtWaist);
  return {
    y: setup.start,
    end: setup.end,
    x: center - width / 2,
    width,
    cuffs: outerBands(garment, 0.943, [[0.06, 0.43], [0.57, 0.94]]).map(midpoint),
  };
}

function drawExtremities(ctx, body, bodySpans, layout, garment, { from, to, relativeY, fallback }) {
  const { bodyWidth, mass, frame, top, height } = layout;
  const bounds = fallback.map(() => [1, 0]);
  for (let i = 0; i < 7; i++) {
    const bands = outerBands(bodySpans, mix(from, to, i / 7), fallback);
    for (const [side, [left, right]] of bands.entries()) {
      bounds[side][0] = Math.min(bounds[side][0], left);
      bounds[side][1] = Math.max(bounds[side][1], right);
    }
  }
  for (const [i, [left, right]] of bounds.entries()) {
    const padding = 0.023;
    const start = clamp(left - padding, 0, 1);
    const end = clamp(right + padding, 0, 1);
    const width = (end - start) * bodyWidth * torsoScale(from, mass, frame);
    const center = garment.x + garment.cuffs[i] * garment.width;
    drawSlice(ctx, body, [start, from, end - start, to - from],
      center - width * 0.5, top + height * relativeY,
      width, (to - from) * height);
  }
}

function drawClothing(ctx, image, placement, layout) {
  ctx.drawImage(image, placement.x, layout.top + placement.y * layout.height,
    placement.width, (placement.end - placement.y) * layout.height);
}

function outfit(ctx, form, state, body, width, height) {
  const center = width * 0.5;
  const poseOffset = form === DEFAULTS.male ? clamp((width - 295) * 0.085, 0, 11) : 0;
  const position = stature(width, height, form, state.height);
  plinth(ctx, center + poseOffset * 0.4, position.base, position.height);
  if (!ready(body)) return;

  const mass = clamp(Math.sqrt(state.weight / form.weight) - 1, -0.30, 0.42);
  const frame = (state.height / form.height) ** 0.20;
  const bodyWidth = position.height * body.naturalWidth / body.naturalHeight;
  const layout = { ...position, center: center + poseOffset, mass, frame, bodyWidth };
  const bodySpans = silhouette(body);
  const top = state.top ? upperPlacement(state.top, layout, silhouette(state.top), bodySpans, form) : null;
  const bottom = state.bottom ? lowerPlacement(state.bottom, layout, silhouette(state.bottom), bodySpans) : null;
  const full = [[0, 1]];
  const arms = [[0, 0.195], [0.805, 1]];
  const trunk = [[0.195, 0.805]];
  const hidden = [];

  drawSilhouette(ctx, body, layout, (y, bodyWidth, bodyLeft) => {
    const hideArms = top?.long && y > form.shoulder && y < form.handEnd;
    if (bottom && y > bottom.y) return hideArms || y >= form.handEnd ? hidden : arms;
    const coverShoulders = top && y > top.y + 0.01
      && y < mix(top.y, top.end, top.long ? 0.72 : 0.46);
    if (coverShoulders) {
      const spans = top.spans((y - top.y) / (top.end - top.y));
      if (spans.length) {
        const left = (top.x + spans[0][0] * top.width - bodyLeft + 1.0) / bodyWidth;
        const right = (top.x + spans.at(-1)[1] * top.width - bodyLeft - 1.0) / bodyWidth;
        const start = Math.max(hideArms ? trunk[0][0] : 0, left);
        const end = Math.min(hideArms ? trunk[0][1] : 1, right);
        return end > start ? [[start, end]] : hidden;
      }
    }
    return hideArms ? trunk : full;
  });

  if (bottom) {
    drawExtremities(ctx, body, bodySpans, layout, bottom, {
      from: form.foot, to: 1, relativeY: form.foot, fallback: [[0.20, 0.43], [0.57, 0.80]],
    });
    drawClothing(ctx, state.bottom, bottom, layout);
  }

  if (top) {
    if (top.long) {
      drawExtremities(ctx, body, bodySpans, layout, top, {
        from: form.wrist, to: form.handEnd, relativeY: top.end - 0.023,
        fallback: [[0.015, 0.16], [0.84, 0.985]],
      });
    }
    drawClothing(ctx, state.top, top, layout);
  }
}

export function createMannequin(canvas, { shape = 'male' } = {}) {
  const selected = Object.hasOwn(DEFAULTS, shape) ? shape : 'male';
  const form = DEFAULTS[selected];
  const drawing = canvas.getContext('2d');
  const state = { height: form.height, weight: form.weight, top: null, bottom: null };
  const model = new Image();
  const art = new Set();
  let frame = 0;

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function paint() {
    frame = 0;
    if (!drawing) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const density = Math.min(2, window.devicePixelRatio || 1);
    const pixelsWide = Math.max(1, Math.round(width * density));
    const pixelsHigh = Math.max(1, Math.round(height * density));
    if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
    if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
    drawing.resetTransform();
    drawing.clearRect(0, 0, pixelsWide, pixelsHigh);
    drawing.setTransform(pixelsWide / width, 0, 0, pixelsHigh / height, 0, 0);
    drawing.imageSmoothingQuality = 'high';
    outfit(drawing, form, {
      ...state,
      top: ready(state.top) ? state.top : null,
      bottom: ready(state.bottom) ? state.bottom : null,
    }, model, width, height);
  }

  model.addEventListener('load', schedule);
  model.src = new URL('./art/mannequin-' + selected + '.webp', import.meta.url);
  const observer = new ResizeObserver(schedule);
  observer.observe(canvas);
  window.addEventListener('resize', schedule);
  schedule();

  return {
    update(next) {
      state.height = adjusted(next.height, state.height, 145, 205);
      state.weight = adjusted(next.weight, state.weight, 40, 120);
      if ('top' in next) state.top = next.top ?? null;
      if ('bottom' in next) state.bottom = next.bottom ?? null;

      const visible = new Set([state.top, state.bottom].filter(Boolean));
      for (const image of art) {
        if (!visible.has(image)) {
          image.removeEventListener('load', schedule);
          art.delete(image);
        }
      }
      for (const image of visible) {
        if (!art.has(image)) {
          art.add(image);
          image.addEventListener('load', schedule);
        }
      }
      schedule();
    },
    destroy() {
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      model.removeEventListener('load', schedule);
      for (const image of art) image.removeEventListener('load', schedule);
      art.clear();
      cancelAnimationFrame(frame);
    },
  };
}
