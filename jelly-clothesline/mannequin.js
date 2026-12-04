const UPPERS = {
  tee: { y: 53, length: 117, spread: 1.27, cuffs: [0.78, 0.78], short: true },
  hoodie: { y: 46, length: 149, spread: 1.52, cuffs: [0.73, 0.73] },
  jacket: { y: 49, length: 147, spread: 1.54, cuffs: [0.785, 0.785] },
  sweater: { y: 52, length: 144, spread: 1.54, cuffs: [0.79, 0.73] },
};

const LOWERS = {
  cargo: { waist: 0.60, cuffs: [0.25, 0.75] },
  chinos: { waist: 0.74, cuffs: [0.22, 0.78] },
  jeans: { waist: 0.55, cuffs: [0.24, 0.75] },
  pleated: { waist: 0.55, cuffs: [0.245, 0.76] },
};

const FORMS = {
  male: { height: 180, weight: 75, head: 20, shoulder: 43, chest: 38, waist: 29, hip: 34, leg: 24, neck: 12 },
  female: { height: 165, weight: 55, head: 18.5, shoulder: 38, chest: 34, waist: 24, hip: 35, leg: 23.5, neck: 10 },
};

const SHELL = [
  [0, '#b7aba0'],
  [0.19, '#e0d8ce'],
  [0.44, '#f8f3e9'],
  [0.62, '#ece4da'],
  [0.85, '#c2b6aa'],
  [1, '#92867b'],
];
const FACE = [
  [0, '#b5aa9e'],
  [0.15, '#ded5ca'],
  [0.44, '#faf5ec'],
  [0.60, '#f0e8dc'],
  [0.84, '#c4b7a9'],
  [1, '#a29789'],
];

function adjusted(value, fallback, min, max) {
  if (value === '' || value === null) return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
}

function dimensions(form, height, weight) {
  const stature = height / 175;
  const relativeMass = Math.max(0.72, Math.min(1.48,
    Math.sqrt(weight / form.weight) * (form.height / height) ** 0.28));
  const mass = relativeMass - 1;
  const frame = (height / form.height) ** 0.25;
  return {
    stature,
    head: form.head * frame * (1 + 0.16 * mass),
    shoulder: form.shoulder * frame * (1 + 0.58 * mass),
    chest: form.chest * frame * (1 + 0.95 * mass),
    waist: form.waist * frame * (1 + 1.38 * mass),
    hip: form.hip * frame * (1 + 0.98 * mass),
    leg: form.leg * frame * (1 + 0.42 * mass),
    neck: form.neck * frame * (1 + 0.55 * mass),
    limb: (1 + mass * 0.79) * frame,
  };
}

function profile(image, fits, fallback) {
  const file = (image.currentSrc || image.src).split('/').pop().split(/[?.#]/)[0];
  return fits[file] || fallback;
}

function ramp(ctx, x1, y1, x2, y2, colors) {
  const fill = ctx.createLinearGradient(x1, y1, x2, y2);
  for (const [offset, color] of colors) fill.addColorStop(offset, color);
  return fill;
}

function shell(ctx, path, left, right, top, bottom, colors = SHELL) {
  ctx.fillStyle = ramp(ctx, left, top, right, top, colors);
  ctx.fill(path);
  ctx.fillStyle = ramp(ctx, left, top, right, bottom, [
    [0, '#fff9e871'], [0.46, '#fff6e208'], [1, '#564c392e'],
  ]);
  ctx.fill(path);
}

function ellipse(ctx, x, y, rx, ry, paint) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
  ctx.fillStyle = paint;
  ctx.fill();
}

function stand(ctx, breadth) {
  const radius = Math.max(44, breadth + 15);
  ctx.save();
  ctx.translate(7, 13);
  ctx.scale(1, 0.19);
  const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, radius + 24);
  shade.addColorStop(0, '#49352439');
  shade.addColorStop(1, '#49352400');
  ellipse(ctx, 0, 0, radius + 24, radius + 24, shade);
  ctx.restore();

  const profile = new Path2D();
  profile.moveTo(-radius, 2);
  profile.quadraticCurveTo(-radius, 9, 0, 9);
  profile.quadraticCurveTo(radius, 9, radius, 2);
  profile.closePath();
  ctx.fillStyle = ramp(ctx, -radius, 0, radius, 7, [
    [0, '#b9ad9e'], [0.32, '#d4c9b9'], [0.70, '#b9ac9e'], [1, '#9e8f7f'],
  ]);
  ctx.fill(profile);
  ellipse(ctx, 0, 2, radius, 6, ramp(ctx, -radius, -8, radius, 9, [
    [0, '#dfd5c7'], [0.55, '#f5efe4'], [1, '#d5c8b9'],
  ]));
}

function drawNeck(ctx, n) {
  const neck = new Path2D();
  neck.moveTo(-n * 0.75, 36);
  neck.bezierCurveTo(-n * 0.64, 50, -n * 0.8, 59, -n * 1.85, 67);
  neck.lineTo(n * 1.74, 68);
  neck.bezierCurveTo(n * 0.65, 58, n * 0.68, 49, n * 0.71, 36);
  neck.closePath();
  shell(ctx, neck, -n, n, 37, 66);
}

function drawHead(ctx, w, shape) {
  const face = new Path2D();
  const jaw = shape === 'male' ? 0.66 : 0.55;
  face.moveTo(-w * .10, 0);
  face.bezierCurveTo(-w * .73, 0, -w * .99, 6, -w, 18);
  face.bezierCurveTo(-w * 1.04, 27, -w * .84, 38, -w * jaw, 43);
  face.bezierCurveTo(-w * .45, 48, -w * .21, 50, 0, 50);
  face.bezierCurveTo(w * .25, 50, w * .57, 46, w * .71, 41);
  face.bezierCurveTo(w, 36, w * 1.02, 24, w * .97, 16);
  face.bezierCurveTo(w * .94, 6, w * .56, 0, -w * .10, 0);
  face.closePath();
  shell(ctx, face, -w, w, 0, 50, FACE);
}

function torso(ctx, d) {
  const { shoulder: s, chest: c, waist: w, hip: h, neck: n } = d;
  const path = new Path2D();
  path.moveTo(-n * .72, 37);
  path.bezierCurveTo(-n * .75, 48, -n * .77, 57, -n * 1.42, 60);
  path.bezierCurveTo(-n * 1.73, 62, -s * .88, 61, -s, 69);
  path.bezierCurveTo(-s * 1.08, 78, -c * 1.07, 94, -c, 106);
  path.bezierCurveTo(-c * .99, 125, -w, 132, -w, 147);
  path.bezierCurveTo(-w, 161, -h * .9, 172, -h, 184);
  path.bezierCurveTo(-h * .96, 197, -h * .65, 209, -7, 211);
  path.quadraticCurveTo(0, 212, 7, 211);
  path.bezierCurveTo(h * .68, 209, h * .98, 198, h, 185);
  path.bezierCurveTo(h * .99, 173, w, 160, w, 146);
  path.bezierCurveTo(w, 132, c * .95, 126, c, 105);
  path.bezierCurveTo(c * 1.04, 91, s * 1.08, 77, s, 68);
  path.bezierCurveTo(s * .84, 60, n * 1.77, 62, n * 1.42, 60);
  path.bezierCurveTo(n * .83, 57, n * .75, 49, n * .72, 37);
  path.closePath();
  shell(ctx, path, -s, s, 37, 206);
  ctx.save();
  ctx.clip(path);
  const glow = ctx.createRadialGradient(-s * .25, 78, 0, -s * .23, 93, c * 1.5);
  glow.addColorStop(0, '#fff9ef86');
  glow.addColorStop(1, '#fff9ef00');
  ellipse(ctx, -s * .23, 93, c * 1.5, c * 1.6, glow);
  const contour = ctx.createRadialGradient(s * .82, 145, 0, s * .75, 147, s * .90);
  contour.addColorStop(0, '#67534721');
  contour.addColorStop(1, '#67534700');
  ellipse(ctx, s * .75, 147, s * .90, s * 1.35, contour);
  ctx.restore();
}

function limbs(ctx, side, d, wristX, wristY, sleeve) {
  ctx.save();
  ctx.scale(side, 1);
  const strength = d.limb;
  const arm = new Path2D();
  const y = sleeve ? 93 : 69;
  const socket = sleeve ? wristX - 13 * strength : d.shoulder - 7;
  const elbow = wristX - 3;
  arm.moveTo(socket - 7 * strength, y);
  arm.bezierCurveTo(socket + 3, y - 8, socket + 10 * strength, y - 4, socket + 11 * strength, y + 11);
  arm.bezierCurveTo(socket + 11 * strength, 112, elbow + 11 * strength, 125, elbow + 9 * strength, 137);
  arm.bezierCurveTo(elbow + 11 * strength, 152, wristX + 6 * strength, wristY - 9, wristX + 5 * strength, wristY + 1);
  arm.lineTo(wristX - 5 * strength, wristY + 1);
  arm.bezierCurveTo(wristX - 6 * strength, wristY - 12, elbow - 8 * strength, 154, elbow - 8 * strength, 138);
  arm.bezierCurveTo(elbow - 10 * strength, 118, socket - 9 * strength, 101, socket - 7 * strength, y);
  arm.closePath();
  shell(ctx, arm, socket - 13 * strength, wristX + 10 * strength, y, wristY);
  ctx.restore();
}

function hand(ctx, side, x, y, limb) {
  ctx.save();
  ctx.translate(side * x, y);
  ctx.scale(side * limb, limb);
  const path = new Path2D();
  path.moveTo(-4.7, -2);
  path.bezierCurveTo(-3, -6, 4, -5, 5, -0.5);
  path.bezierCurveTo(6.5, 4, 8, 11, 7, 15);
  path.bezierCurveTo(6, 18.5, 1, 21, -1.8, 18.4);
  path.bezierCurveTo(-4.1, 16.8, -5.4, 12, -6.5, 13);
  path.bezierCurveTo(-9.2, 13, -8.8, 7.5, -6.7, 3.5);
  path.closePath();
  shell(ctx, path, -9, 8, -6, 21);
  ctx.restore();
}

function leg(ctx, side, d) {
  ctx.save();
  ctx.scale(side, 1);
  const strength = d.limb;
  const x = d.leg;
  const path = new Path2D();
  path.moveTo(4, 179);
  path.bezierCurveTo(13, 168, d.hip + 2, 173, d.hip + 2.5, 189);
  path.bezierCurveTo(d.hip + 4, 210, x + 12 * strength, 232, x + 10 * strength, 258);
  path.bezierCurveTo(x + 9 * strength, 273, x + 13 * strength, 284, x + 12 * strength, 298);
  path.bezierCurveTo(x + 12 * strength, 318, x + 7.5 * strength, 331, x + 7.5 * strength, 348);
  path.lineTo(x - 7 * strength, 349);
  path.bezierCurveTo(x - 7 * strength, 335, x - 10 * strength, 317, x - 11 * strength, 298);
  path.bezierCurveTo(x - 10 * strength, 281, x - 9 * strength, 269, x - 10 * strength, 257);
  path.bezierCurveTo(x - 12 * strength, 239, x - 16 * strength, 223, 5, 210);
  path.bezierCurveTo(0, 201, 0, 186, 4, 179);
  path.closePath();
  shell(ctx, path, x - 18 * strength, x + 15 * strength, 178, 350);
  ctx.restore();
}

function foot(ctx, side, x, limb) {
  ctx.save();
  ctx.translate(side * x, 0);
  ctx.scale(side * Math.sqrt(limb), 1);
  const path = new Path2D();
  path.moveTo(-7, 339);
  path.bezierCurveTo(-3, 337, 4, 337, 8, 341);
  path.bezierCurveTo(8.7, 350, 15, 351, 15, 356);
  path.bezierCurveTo(14.8, 361, 6, 362, 0, 361);
  path.bezierCurveTo(-10, 360.5, -12, 357, -10, 351);
  path.bezierCurveTo(-9, 348, -9, 342, -7, 339);
  path.closePath();
  shell(ctx, path, -12, 15, 339, 362, FACE);
  ctx.restore();
}

function outfit(ctx, form, shape, state, width, height) {
  const d = dimensions(form, state.height, state.weight);
  const scale = Math.min(width / 205, height / 471);
  const growth = width >= 235 && height >= 335 ? 0.06 * Math.min(1, (215 - state.height) / 35) : 0;
  const displayStature = d.stature * (1 + growth);
  const topFit = state.top ? profile(state.top, UPPERS, UPPERS.sweater) : null;
  const bottomFit = state.bottom ? profile(state.bottom, LOWERS, LOWERS.chinos) : null;
  const topWidth = topFit
    ? Math.max(d.shoulder * topFit.spread, d.chest * 1.40, d.waist * 1.71) : 0;
  const lowerWidth = bottomFit
    ? Math.max(d.waist + 3.3, d.hip * 0.88) / bottomFit.waist : 0;
  const feet = bottomFit
    ? bottomFit.cuffs.map(location => Math.abs(location - .5) * lowerWidth * 2)
    : [d.leg, d.leg];
  const handY = topFit && !topFit.short ? topFit.y + topFit.length * .962 : 183;
  const wrists = topFit
    ? topFit.cuffs.map(placement => topWidth * placement)
    : [d.shoulder + 12 * d.limb, d.shoulder + 12 * d.limb];

  ctx.save();
  ctx.translate(width / 2, height - 22 * scale);
  ctx.scale(scale, scale);
  stand(ctx, Math.max(...feet));
  ctx.translate(0, -360 * displayStature);
  ctx.scale(1, displayStature);

  if (!bottomFit) {
    leg(ctx, -1, d);
    leg(ctx, 1, d);
  }
  foot(ctx, -1, feet[0], d.limb);
  foot(ctx, 1, feet[1], d.limb);
  if (!topFit || topFit.short) {
    limbs(ctx, -1, d, wrists[0], handY, Boolean(topFit));
    limbs(ctx, 1, d, wrists[1], handY, Boolean(topFit));
  }
  hand(ctx, -1, wrists[0], handY, d.limb);
  hand(ctx, 1, wrists[1], handY, d.limb);
  if (!topFit) {
    torso(ctx, d);
  } else if (!bottomFit) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(-d.hip * 1.5, 160, d.hip * 3, 56);
    ctx.clip();
    torso(ctx, d);
    ctx.restore();
  }
  if (topFit) drawNeck(ctx, d.neck);
  drawHead(ctx, d.head, shape);

  if (bottomFit) ctx.drawImage(state.bottom, -lowerWidth, 155, lowerWidth * 2, 194);
  if (topFit) ctx.drawImage(state.top, -topWidth, topFit.y, topWidth * 2, topFit.length);
  ctx.restore();
}

export function createMannequin(canvas, { shape = 'male' } = {}) {
  const drawing = canvas.getContext('2d');
  const form = FORMS[shape] || FORMS.male;
  const state = { height: form.height, weight: form.weight, top: null, bottom: null };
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
    outfit(drawing, form, shape, {
      ...state,
      top: state.top?.complete && state.top.naturalWidth ? state.top : null,
      bottom: state.bottom?.complete && state.bottom.naturalWidth ? state.bottom : null,
    }, width, height);
  }

  const observer = new ResizeObserver(schedule);
  observer.observe(canvas);
  window.addEventListener('resize', schedule);
  schedule();

  return {
    update(next) {
      state.height = adjusted(next.height, state.height, 130, 215);
      state.weight = adjusted(next.weight, state.weight, 30, 160);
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
      for (const image of art) image.removeEventListener('load', schedule);
      art.clear();
      cancelAnimationFrame(frame);
    },
  };
}
