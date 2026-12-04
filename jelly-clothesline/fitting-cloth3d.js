// Fitted shells in metres. The rings share vertices at shoulders and the
// crotch, so those joins stay closed while the fabric is under tension.
const TAU = Math.PI * 2;
const photoSpans = new WeakMap();
const TOPS = {
  tee: { dye: '#eda371', body: 0.030, sleeve: 0.017, width: 0.65, short: true },
  hoodie: { dye: '#b4ca74', body: 0.039, sleeve: 0.026, width: 0.56, hood: true },
  jacket: { dye: '#929bcf', body: 0.031, sleeve: 0.024, width: 0.55 },
  sweater: { dye: '#cf8998', body: 0.029, sleeve: 0.023, width: 0.57 },
};
const BOTTOMS = {
  chinos: { dye: '#9cc296', ease: 0.012, hem: 0.054, length: 0.011 },
  pleated: { dye: '#b688a3', ease: 0.020, hem: 0.069, length: 0.007 },
  cargo: { dye: '#dd8869', ease: 0.022, hem: 0.069, length: 0.012 },
  jeans: { dye: '#719dbd', ease: 0.015, hem: 0.060, length: 0.010 },
};

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => {
  const f = clamp(t, 0, 1);
  return f * f * (3 - 2 * f);
};

function garmentName(image) {
  return (image?.currentSrc || image?.src || '').split(/[?#]/)[0].split('/').pop().split('.')[0];
}

function sectionAt(part, y) {
  let hi = part.findIndex(section => section.y >= y);
  if (hi < 0) hi = part.length - 1;
  if (hi === 0 || y >= part[hi].y) return part[hi];
  const a = part[hi - 1];
  const b = part[hi];
  const t = (y - a.y) / (b.y - a.y);
  return { x: mix(a.x, b.x, t), z: mix(a.z, b.z, t), rx: mix(a.rx, b.rx, t), rz: mix(a.rz, b.rz, t) };
}

function trimMap(image) {
  if (!image?.complete || !image.naturalWidth) return () => [[0.04, 0.96]];
  if (photoSpans.has(image)) return photoSpans.get(image);
  const canvas = document.createElement('canvas');
  canvas.width = 112;
  canvas.height = 112;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, 112, 112);
  const { data } = ctx.getImageData(0, 0, 112, 112);
  const rows = [];
  for (let y = 0; y < 112; y++) {
    const runs = [];
    let start = -1;
    for (let x = 0; x <= 112; x++) {
      const solid = x < 112 && data[(y * 112 + x) * 4 + 3] > 135;
      if (solid && start < 0) start = x;
      if (!solid && start >= 0) {
        if (x - start >= 4) runs.push([start / 112, x / 112]);
        start = -1;
      }
    }
    rows.push(runs);
  }
  const sample = v => {
    const row = rows[clamp(Math.round(v * 111), 1, 110)];
    return row.length ? row : [[0.29, 0.71]];
  };
  photoSpans.set(image, sample);
  return sample;
}

function surface(THREE, cut, image, backImage) {
  function texture(source) {
    if (!source?.complete || !source.naturalWidth) return null;
    const map = new THREE.Texture(source);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 2;
    map.needsUpdate = true;
    return map;
  }
  const frontMap = texture(image);
  const backMap = texture(backImage);
  const material = new THREE.MeshPhysicalMaterial({
    color: cut.dye,
    roughness: 0.43,
    metalness: 0.02,
    clearcoat: 0.64,
    clearcoatRoughness: 0.37,
    side: THREE.DoubleSide,
  });
  if (frontMap || backMap) {
    material.color.set('white');
    material.onBeforeCompile = shader => {
      shader.uniforms.fabricFront = { value: frontMap || backMap };
      shader.uniforms.fabricBack = { value: backMap || frontMap };
      shader.uniforms.fabricDye = { value: new THREE.Color(cut.dye) };
      shader.vertexShader = `
        attribute vec4 fabricUv;
        varying vec4 fittingUv;
        ${shader.vertexShader}
      `.replace('#include <uv_vertex>', '#include <uv_vertex>\nfittingUv = fabricUv;');
      shader.fragmentShader = `
        uniform sampler2D fabricFront;
        uniform sampler2D fabricBack;
        uniform vec3 fabricDye;
        varying vec4 fittingUv;
        ${shader.fragmentShader}
      `.replace('#include <map_fragment>', `
        vec4 faceTexel = texture2D(fabricFront, vec2(fittingUv.x, fittingUv.y));
        vec4 reverseTexel = texture2D(fabricBack, vec2(fittingUv.z, fittingUv.y));
        float face = smoothstep(0.01, 0.62, fittingUv.w) * faceTexel.a * ${frontMap ? '0.94' : '0.0'};
        float reverse = smoothstep(0.01, 0.62, -fittingUv.w) * reverseTexel.a * ${backMap ? '0.94' : '0.0'};
        vec3 colored = mix(fabricDye, faceTexel.rgb, face);
        colored = mix(colored, reverseTexel.rgb, reverse);
        diffuseColor.rgb *= colored;
      `);
    };
    material.customProgramCacheKey = () => 'fitting-shell-' + Number(Boolean(frontMap)) + Number(Boolean(backMap));
  }
  return {
    material,
    dispose() {
      frontMap?.dispose();
      backMap?.dispose();
      material.dispose();
    },
  };
}

function cutPhotos(image, backImage, cut) {
  const front = trimMap(image);
  const back = backImage ? trimMap(backImage) : front;
  function limits(spans, v, part) {
    const runs = spans(v);
    const first = runs[0][0];
    const last = runs.at(-1)[1];
    const middle = (first + last) / 2;
    const right = part === 'rightSleeve' || part === 'rightLeg';
    if (part === 'trunk') {
      const width = Math.min((last - first) * 0.96, cut.width || 1);
      return [middle - width / 2, middle + width / 2];
    }
    if (part === 'waistband') return [first, last];
    if (part === 'rightSleeve' || part === 'leftSleeve') {
      if (runs.length > 1) return right ? runs.at(-1) : runs[0];
      return right ? [mix(middle, last, 0.47), last] : [first, mix(first, middle, 0.53)];
    }
    if (runs.length > 1) return right ? runs.at(-1) : runs[0];
    return right ? [middle, last] : [first, middle];
  }
  function u(map, v, part, horizontal) {
    const [left, right] = limits(map, v, part);
    return mix(left, right, mix(0.045, 0.955, (horizontal + 1) / 2));
  }
  return (part, v, horizontal, facing) => {
    v = clamp(v, 0.006, 0.994);
    const opposite = part.startsWith('left') ? part.replace('left', 'right') : part.replace('right', 'left');
    return [u(front, v, part, horizontal), 1 - v, u(back, v, opposite, -horizontal), facing];
  };
}

function pattern(profile, pixels) {
  const positions = [];
  const photo = [];
  const weights = [];
  const triangles = [];

  function point(x, y, z, uv, weight) {
    const index = positions.length / 3;
    positions.push(x, y, z);
    photo.push(...uv);
    weights.push(weight);
    return index;
  }

  function coordinates(index) {
    return positions.slice(index * 3, index * 3 + 3);
  }

  function putFace(a, b, c, flipped) {
    if (flipped) triangles.push(a, c, b);
    else triangles.push(a, b, c);
  }

  function join(a, b, flipped) {
    const count = a.length;
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;
      putFace(a[i], a[next], b[i], flipped);
      putFace(a[next], b[next], b[i], flipped);
    }
  }

  function makeRim(section, y, v, part, weight, count, rx, rz, wrinkle = 0, offset = 0) {
    return Array.from({ length: count }, (_, i) => {
      const angle = offset + TAU * i / count;
      const side = Math.sin(angle);
      const face = Math.cos(angle);
      const fold = wrinkle * (Math.sin(angle * 7 + v * 7) + Math.cos(angle * 4 - v * 12) * 0.36);
      return point(section.x + (rx + fold) * side, y, section.z + (rz + fold) * face,
        pixels(part, v, side, face), weight);
    });
  }

  return { profile, pixels, positions, photo, weights, triangles, point, coordinates, putFace, join, makeRim };
}

function drawTop(mesh, cut, hasBottom) {
  const { profile, pixels, point, coordinates, photo, putFace, join, makeRim } = mesh;
  const { height, landmarks: at, torso } = profile;
  const neck = at.neck - height * 0.004;
  const hem = (hasBottom ? at.hip - 0.006 : at.hip - 0.018) + (cut.hood ? 0.011 : 0);
  const lowShoulder = at.shoulder - height * 0.066;
  const highShoulder = at.shoulder + height * 0.018;
  const under = Array.from({ length: 13 }, (_, i) => mix(hem, lowShoulder, i / 12));
  const armhole = Array.from({ length: 5 }, (_, i) => mix(lowShoulder, highShoulder, (i + 1) / 5));
  const over = Array.from({ length: 4 }, (_, i) => mix(highShoulder, neck, (i + 1) / 4));
  const heights = [...under, ...armhole, ...over];
  const lower = under.length - 1;
  const upper = lower + armhole.length;
  const count = 40;
  const holeCenters = [count * 0.75, count * 0.25];
  const halfHole = 4;
  const rings = heights.map(y => {
    const form = sectionAt(torso, y);
    const length = (neck - y) / (neck - hem);
    const neckBlend = smooth((y - highShoulder) / (neck - highShoulder));
    const pad = mix(0.014 + cut.body * (0.35 + 0.56 * length), 0.009, neckBlend);
    const rx = form.rx + pad;
    const rz = form.rz + pad * 0.74;
    const weight = smooth((highShoulder - y) / (highShoulder - hem));
    const ring = makeRim(form, y, length, 'trunk', weight, count, rx, rz,
      mix(0.0006, cut.body * 0.105, length ** 1.4) * (1 - neckBlend));
    if (neckBlend > 0) {
      for (const [i, index] of ring.entries()) {
        const angle = TAU * i / count;
        const dip = Math.max(0, Math.cos(angle)) ** 2 * (cut.hood ? 0.012 : 0.014);
        mesh.positions[index * 3 + 1] -= dip * neckBlend;
      }
    }
    return ring;
  });

  for (let row = 0; row + 1 < rings.length; row++) {
    for (let col = 0; col < count; col++) {
      const remove = row >= lower && row < upper
        && holeCenters.some(center => col >= center - halfHole && col < center + halfHole);
      if (remove) continue;
      const next = (col + 1) % count;
      putFace(rings[row][col], rings[row][next], rings[row + 1][col], false);
      putFace(rings[row][next], rings[row + 1][next], rings[row + 1][col], false);
    }
  }

  for (const [index, key] of ['leftArm', 'rightArm'].entries()) {
    const first = holeCenters[index] - halfHole;
    const last = holeCenters[index] + halfHole;
    const boundary = [];
    for (let c = first; c <= last; c++) boundary.push(rings[upper][c]);
    for (let r = upper - 1; r >= lower; r--) boundary.push(rings[r][last]);
    for (let c = last - 1; c >= first; c--) boundary.push(rings[lower][c]);
    for (let r = lower + 1; r < upper; r++) boundary.push(rings[r][first]);

    const sign = index === 0 ? -1 : 1;
    const region = index === 0 ? 'leftSleeve' : 'rightSleeve';
    const arm = profile[key];
    const start = at.shoulder - height * 0.018;
    const end = cut.short ? at.shoulder - height * 0.087 : at.wrist + height * 0.009;
    const startForm = sectionAt(arm, start);
    const startPositions = boundary.map(coordinates);
    const originating = startPositions.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0])
      .map(a => a / boundary.length);
    const turns = startPositions.map(p => Math.atan2((p[1] - originating[1]) * sign, p[2] - originating[2]));
    let prior = boundary;
    for (let i = 1; i <= (cut.short ? 8 : 20); i++) {
      const t = i / (cut.short ? 8 : 20);
      const y = mix(start, end, t);
      const form = sectionAt(arm, y);
      const relax = smooth(t / (cut.short ? 0.72 : 0.37));
      const cuff = smooth((t - 0.75) / 0.25);
      const pad = cut.sleeve * mix(1, cut.short ? 0.78 : 0.33, cuff) + 0.006;

      const ring = turns.map((angle, j) => {
        const side = Math.sin(angle);
        const face = Math.cos(angle);
        const [ox, oy, oz] = startPositions[j];
        const rim = pad * 0.14 * Math.sin(angle * 6 + t * 10);
        const x = mix(ox + (form.x - startForm.x) * 0.9,
          form.x + (form.rx + pad + rim) * side, relax);
        const py = mix(oy + (y - start), y + side * sign * (form.rx + pad) * 0.20, relax);
        const z = mix(oz + (form.z - startForm.z), form.z + (form.rz + pad + rim) * face, relax);
        const v = mix(0.22, cut.short ? 0.53 : 0.964, t);
        const sleeveUv = pixels(region, v, side, face);
        const torsoUv = photo.slice(boundary[j] * 4, boundary[j] * 4 + 4);
        const sample = sleeveUv.map((uv, k) => mix(torsoUv[k], uv, relax));
        return point(x, py, z, sample, (cut.short ? 0.42 : 0.64) * smooth(t));
      });
      join(prior, ring, true);
      prior = ring;
    }
  }

  if (cut.hood) {
    // The hood is folded behind the collar. Its overlapping surface uses
    // the back photograph and stays close to the shoulder contact area.
    const form = sectionAt(torso, at.shoulder);
    const strips = 12;
    const count = 20;
    let prior = null;
    for (let i = 0; i <= strips; i++) {
      const v = i / strips;
      const ring = Array.from({ length: count + 1 }, (_, j) => {
        const u = j / count;
        const edge = Math.sin(Math.PI * u);
        const w = Math.sin(Math.PI * v);
        const y = mix(neck + 0.007, at.shoulder - 0.080, v) + (1 - edge) * w * 0.038;
        const x = (u - 0.5) * form.rx * (0.95 + 0.43 * w) * (0.87 + 0.13 * edge);
        const z = form.z - form.rz - 0.014 - edge * w * 0.042 + (1 - w) * 0.036;
        return point(x, y, z, [mix(0.37, 0.63, u), 1 - v * 0.32, mix(0.31, 0.69, 1 - u), -1], v * 0.27);
      });
      if (prior) {
        for (let j = 0; j < count; j++) {
          putFace(prior[j], prior[j + 1], ring[j], false);
          putFace(prior[j + 1], ring[j + 1], ring[j], false);
        }
      }
      prior = ring;
    }
  }
}

function drawBottom(mesh, cut) {
  const { profile, pixels, point, coordinates, photo, join, makeRim } = mesh;
  const { height, landmarks: at, torso } = profile;
  const waist = at.waist + height * 0.013;
  const seam = at.crotch + height * 0.011;
  const hem = at.ankle + cut.length;
  const count = 48;
  const half = count / 2;
  const bridgeCount = 12;
  let pelvis = null;
  let prior = null;

  for (let i = 0; i <= 13; i++) {
    const t = i / 13;
    const y = mix(seam, waist, t);
    const form = sectionAt(torso, y);
    const pad = mix(0.015 + cut.ease * 0.5, 0.010, smooth((t - 0.72) / 0.28));
    const v = (waist - y) / (waist - hem);
    const ring = makeRim(form, y, v, 'waistband', 0.35 * smooth(1 - t), count,
      form.rx + pad, form.rz + pad * 0.68, cut.ease * 0.09);
    if (!pelvis) pelvis = ring;
    if (prior) join(prior, ring, false);
    prior = ring;
  }

  const fore = coordinates(pelvis[0]);
  const aft = coordinates(pelvis[half]);
  const bridge = Array.from({ length: bridgeCount - 1 }, (_, i) => {
    const t = (i + 1) / bridgeCount;
    const z = mix(aft[2], fore[2], t);
    const y = seam - 0.035 * Math.sin(Math.PI * t);
    return point(0, y, z, pixels('waistband', (waist - y) / (waist - hem), 0, Math.cos(Math.PI * (1 - t))), 0.31);
  });

  for (let index = 0; index < 2; index++) {
    const right = index === 0;
    const region = right ? 'rightLeg' : 'leftLeg';
    const part = profile[region];
    const starting = (right ? pelvis.slice(0, half + 1) : [...pelvis.slice(half), pelvis[0]]);
    const loop = [...starting, ...(right ? bridge : bridge.slice().reverse())];
    const initial = loop.map(coordinates);
    let above = loop;
    for (let i = 1; i <= 25; i++) {
      const t = i / 25;
      const y = mix(seam, hem, t);
      const section = sectionAt(part, y);
      const blend = smooth(t / 0.24);
      const cuff = smooth((t - 0.34) / 0.66);
      const loose = cut.ease * (0.8 + cuff * 0.52) + 0.007;
      const minimum = cut.hem * (height / 1.78) ** 0.69;
      const taper = Math.min(Math.max(section.rx + loose, minimum), Math.max(Math.abs(section.x) - 0.004, section.rx + 0.005));
      const extraDepth = mix(loose, loose * 0.8, cuff);
      const v = (waist - y) / (waist - hem);
      const ring = initial.map(([ox, oy, oz], j) => {
        const around = j <= half
          ? mix(-Math.PI * 0.24, Math.PI * 1.24, j / half)
          : mix(Math.PI * 1.24, Math.PI * 1.76, (j - half) / bridgeCount);
        const angle = around + (right ? 0 : Math.PI);
        const side = Math.sin(angle);
        const front = Math.cos(angle);
        const fold = (0.0015 + 0.0024 * cuff) * (Math.sin(angle * 5 + t * 9) + Math.sin(angle * 9 - t * 16) * 0.30);
        const x = mix(ox, section.x + (taper + fold) * side, blend);
        const py = mix(oy + y - seam, y - cuff ** 6 * front * 0.003, blend);
        const z = mix(oz, section.z + (section.rz + extraDepth + fold) * front, blend);
        const newUv = pixels(region, v, side, front);
        const seamUv = photo.slice(loop[j] * 4, loop[j] * 4 + 4);
        const sample = newUv.map((uv, k) => mix(seamUv[k], uv, blend));
        return point(x, py, z, sample, mix(0.32, 1, smooth(t)));
      });
      join(above, ring, true);
      above = ring;
    }
  }

}

function distanceConstraints(points, indices) {
  const edges = [];
  const seen = new Set();
  for (let i = 0; i < indices.length; i += 3) {
    for (let edge = 0; edge < 3; edge++) {
      const a = indices[i + edge];
      const b = indices[i + (edge + 1) % 3];
      const key = a < b ? a + ':' + b : b + ':' + a;
      if (seen.has(key)) continue;
      seen.add(key);
      const j = a * 3;
      const k = b * 3;
      const rest = Math.hypot(points[j] - points[k], points[j + 1] - points[k + 1], points[j + 2] - points[k + 2]);
      if (rest > 0.0002) edges.push([a, b, rest]);
    }
  }
  return edges;
}

function createContacts(profile, isTop, overTrousers) {
  const parts = [profile.torso, profile.leftArm, profile.rightArm, profile.leftLeg, profile.rightLeg, profile.neckHead].filter(Boolean);
  const stride = 21;
  const size = Math.ceil(profile.height / 0.006) + 1;
  const tables = new Float32Array(size * stride);
  for (let i = 0; i < size; i++) {
    const y = i * 0.006;
    let next = 1;
    for (const part of parts) {
      if (y < part[0].y || y > part.at(-1).y || next + 3 >= stride) continue;
      const section = sectionAt(part, y);
      const shoulderClearance = isTop
        ? smooth((y - profile.landmarks.shoulder + profile.height * 0.105) / 0.030)
          * smooth((profile.landmarks.neck + 0.021 - y) / 0.029)
        : 0;
      const clearance = 0.004 + shoulderClearance * 0.011;
      let rx = section.rx + clearance;
      let rz = section.rz + clearance;
      if (overTrousers && part === profile.torso) {
        // At the waist the shirt contacts the outer trousers. The rising
        // envelope includes the portion where a pleat can sag into this row.
        const belt = profile.landmarks.waist + profile.height * 0.013;
        const coverage = smooth((belt + 0.022 - y) / 0.027);
        const above = sectionAt(part, y + 0.026);
        rx = Math.max(rx, section.rx + coverage * (0.036 + Math.max(0, above.rx - section.rx)));
        rz = Math.max(rz, section.rz + coverage * (0.032 + Math.max(0, above.rz - section.rz)));
      }
      tables.set([section.x, section.z, rx, rz], i * stride + next);
      next += 4;
    }
    tables[i * stride] = next;
  }
  return (points, offset) => {
    const row = clamp(Math.round(points[offset + 1] / 0.006), 0, size - 1) * stride;
    const end = row + tables[row];
    const x = points[offset];
    const z = points[offset + 2];
    let dirX = 0;
    let dirZ = 0;
    let inside = 0;
    for (let n = row + 1; n < end; n += 4) {
      const dx = x - tables[n];
      const dz = z - tables[n + 1];
      const nx = dx / tables[n + 2];
      const nz = dz / tables[n + 3];
      const radius = nx * nx + nz * nz;
      if (radius >= 1 || radius < 0.00001) continue;
      dirX = dx;
      dirZ = dz;
      inside++;
    }
    if (!inside) return;
    if (inside > 1) {
      dirX = x - tables[row + 1];
      dirZ = z - tables[row + 2];
    }
    const length = Math.sqrt(dirX * dirX + dirZ * dirZ);
    if (length < 0.00001) return;
    dirX /= length;
    dirZ /= length;

    // Find the end of the connected body interval along the repair ray.
    // This resolves a shoulder shared by the arm and torso in one pass,
    // without pulling a shirt out across the empty gap next to the arm.
    let extend = 0;
    for (let pass = 0; pass < 3; pass++) {
      const before = extend;
      for (let n = row + 1; n < end; n += 4) {
        const px = (x - tables[n]) / tables[n + 2];
        const pz = (z - tables[n + 1]) / tables[n + 3];
        const dx = dirX / tables[n + 2];
        const dz = dirZ / tables[n + 3];
        const a = dx * dx + dz * dz;
        const b = px * dx + pz * dz;
        const c = px * px + pz * pz - 1;
        const disc = b * b - a * c;
        if (disc < 0) continue;
        const spread = Math.sqrt(disc);
        const first = (-b - spread) / a;
        const last = (-b + spread) / a;
        if (first <= extend + 0.0007 && last > extend) extend = last;
      }
      if (extend === before) break;
    }
    points[offset] += dirX * (extend + 0.0003);
    points[offset + 2] += dirZ * (extend + 0.0003);
  };
}

export function createFittingCloth(THREE, { profile, image, backImage, slot, hasBottom = false }) {
  const isTop = slot === 'top';
  const cut = isTop ? TOPS[garmentName(image)] || TOPS.tee : BOTTOMS[garmentName(image)] || BOTTOMS.chinos;
  const shell = pattern(profile, cutPhotos(image, backImage, cut));
  if (isTop) drawTop(shell, cut, hasBottom);
  else drawBottom(shell, cut);

  const rest = new Float32Array(shell.positions);
  const contact = createContacts(profile, isTop, isTop && hasBottom);
  for (let i = 0; i < rest.length; i += 3) contact(rest, i);
  const positions = rest.slice();
  const previous = rest.slice();
  const fabric = surface(THREE, cut, image, backImage);
  const geometry = new THREE.BufferGeometry();
  const attribute = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', attribute);
  geometry.setAttribute('fabricUv', new THREE.Float32BufferAttribute(shell.photo, 4));
  geometry.setIndex(shell.triangles);
  const garment = new THREE.Mesh(geometry, fabric.material);
  garment.frustumCulled = false;
  garment.castShadow = true;
  garment.receiveShadow = true;
  const group = new THREE.Group();
  group.add(garment);

  const weights = shell.weights;
  const edges = distanceConstraints(rest, shell.triangles);
  let awakeFor = 1.65;
  let timeCarry = 0;
  geometry.computeVertexNormals();

  function simulate(dt, impulse) {
    const damping = Math.exp(-14 * dt);
    for (let vertex = 0; vertex < weights.length; vertex++) {
      const i = vertex * 3;
      const weight = weights[vertex];
      if (weight <= 0.00001) continue;
      const x = positions[i];
      const y = positions[i + 1];
      const z = positions[i + 2];
      const stiffness = mix(520, 135, weight);
      const gravity = 9.81 * Math.sqrt(weight);
      positions[i] = x + (x - previous[i]) * damping + ((rest[i] - x) * stiffness - impulse * z * weight * 6) * dt ** 2;
      positions[i + 1] = y + (y - previous[i + 1]) * damping + ((rest[i + 1] - y) * stiffness - gravity) * dt ** 2;
      positions[i + 2] = z + (z - previous[i + 2]) * damping + ((rest[i + 2] - z) * stiffness + impulse * x * weight * 6) * dt ** 2;
      previous[i] = x;
      previous[i + 1] = y;
      previous[i + 2] = z;
    }

    // The fabric can flex, but the seams keep their sewn lengths. Apply
    // contacts after the edge solve so movement follows the same body.
    for (let pass = 0; pass < 2; pass++) {
      for (const [a, b, length] of edges) {
        const first = a * 3;
        const second = b * 3;
        const mobility = weights[a] + weights[b];
        if (!mobility) continue;
        const dx = positions[second] - positions[first];
        const dy = positions[second + 1] - positions[first + 1];
        const dz = positions[second + 2] - positions[first + 2];
        const current = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (current < 0.00001) continue;
        const amount = (current - length) / current * 0.50 / mobility;
        const pull = amount * weights[a];
        const push = amount * weights[b];
        positions[first] += dx * pull;
        positions[first + 1] += dy * pull;
        positions[first + 2] += dz * pull;
        positions[second] -= dx * push;
        positions[second + 1] -= dy * push;
        positions[second + 2] -= dz * push;
      }
      for (let i = 0; i < positions.length; i += 3) contact(positions, i);
    }
  }

  return {
    group,
    step(dt, impulse = 0) {
      dt = clamp(Number(dt) || 0, 0, 0.04);
      impulse = clamp(Number(impulse) || 0, -5, 5);
      if (Math.abs(impulse) > 0.08) awakeFor = Math.max(awakeFor, 0.35);
      if (awakeFor <= 0 || !dt) return false;
      awakeFor -= dt;
      timeCarry = Math.min(0.055, timeCarry + dt);
      const timeStep = 1 / 90;
      let changed = false;
      while (timeCarry >= timeStep) {
        simulate(timeStep, impulse);
        timeCarry -= timeStep;
        changed = true;
      }
      if (changed) {
        attribute.needsUpdate = true;
        geometry.computeVertexNormals();
      }
      return awakeFor > 0;
    },
    dispose() {
      group.remove(garment);
      geometry.dispose();
      fabric.dispose();
    },
  };
}
