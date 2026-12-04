// Ratios are measured against the front-view range of the fitting room models.
// Coordinates below use metres +Y up and +Z toward the front of the mannequin.
const FORMS = {
  male: {
    height: 178, weight: 72, crotch: .499, wrist: .518,
    torso: [
      [.482, .008, .006, -.006], [.493, .053, .041, -.008], [.505, .077, .058, -.010],
      [.53, .087, .066, -.013], [.552, .086, .064, -.009], [.575, .079, .059, -.003],
      [.611, .074, .057, .002], [.653, .070, .055, .005], [.686, .074, .057, .001],
      [.722, .081, .063, -.002], [.751, .095, .068, -.002], [.78, .099, .064, -.005],
      [.804, .099, .056, -.008], [.82, .094, .048, -.008], [.834, .075, .039, -.006],
      [.847, .048, .031, -.004], [.863, .032, .029, -.002], [.879, .027, .024, -.003],
    ],
    arm: [
      [.518, .140, .014, .014, .004], [.541, .139, .015, .016, -.002],
      [.570, .134, .018, .019, -.007], [.603, .130, .023, .023, -.011],
      [.633, .124, .025, .025, -.012], [.660, .119, .022, .024, -.014],
      [.690, .114, .024, .025, -.013], [.726, .109, .025, .027, -.008],
      [.761, .103, .025, .029, -.004], [.790, .097, .028, .032, -.003],
      [.808, .093, .025, .029, -.005], [.821, .091, .016, .019, -.005],
      [.830, .089, .003, .006, -.006],
    ],
    leg: [
      [.046, .057, .019, .022, -.005], [.068, .055, .018, .019, -.005],
      [.10, .055, .017, .019, -.004], [.142, .055, .019, .025, -.005],
      [.184, .054, .023, .033, -.009], [.225, .058, .031, .039, -.011],
      [.26, .057, .033, .035, -.009], [.292, .053, .030, .030, -.003],
      [.325, .052, .029, .030, .005], [.352, .049, .032, .034, .009],
      [.390, .047, .035, .041, .005], [.432, .047, .040, .048, .000],
      [.477, .046, .044, .055, -.006], [.515, .045, .045, .061, -.009],
      [.547, .044, .041, .058, -.012], [.578, .044, .030, .043, -.009],
      [.597, .046, .004, .008, -.008],
    ],
    foot: [
      [0, .061, .025, .043, .023], [.008, .061, .028, .053, .026],
      [.023, .060, .027, .055, .023], [.039, .058, .023, .038, .009],
      [.056, .056, .020, .025, -.003], [.077, .055, .009, .011, -.005],
    ],
    head: [
      [.846, .033, .029, -.004], [.866, .031, .028, -.004], [.884, .029, .028, -.002],
      [.896, .029, .032, .003], [.908, .035, .040, .004], [.925, .041, .045, .004],
      [.946, .044, .048, .002], [.967, .042, .044, -.003], [.984, .032, .035, -.008],
      [.995, .018, .021, -.009], [1, .001, .001, -.009],
    ],
  },
  female: {
    height: 168, weight: 52, crotch: .520, wrist: .529,
    torso: [
      [.502, .009, .008, -.009], [.515, .065, .049, -.012], [.533, .090, .064, -.015],
      [.554, .091, .067, -.015], [.577, .087, .064, -.010], [.603, .079, .056, -.002],
      [.635, .066, .048, .002], [.669, .054, .046, .001], [.695, .059, .049, -.002],
      [.724, .066, .056, .002], [.751, .071, .065, .004], [.774, .078, .064, .003],
      [.796, .087, .053, -.005], [.817, .093, .042, -.008], [.831, .081, .036, -.007],
      [.847, .045, .029, -.005], [.865, .028, .027, -.003], [.881, .023, .020, -.003],
    ],
    arm: [
      [.529, .139, .012, .013, .005], [.550, .136, .013, .014, .001],
      [.579, .129, .014, .016, -.005], [.608, .122, .017, .019, -.009],
      [.637, .116, .019, .021, -.013], [.665, .107, .018, .020, -.013],
      [.698, .100, .019, .022, -.011], [.731, .096, .019, .024, -.008],
      [.762, .092, .020, .027, -.005], [.790, .088, .022, .028, -.004],
      [.809, .085, .022, .025, -.005], [.826, .082, .013, .017, -.005],
      [.838, .075, .003, .006, -.004],
    ],
    leg: [
      [.045, .034, .018, .021, -.006], [.065, .033, .017, .018, -.005],
      [.094, .032, .016, .019, -.004], [.123, .034, .015, .021, -.006],
      [.160, .037, .019, .026, -.009], [.198, .042, .024, .032, -.009],
      [.236, .041, .029, .036, -.011], [.265, .041, .028, .034, -.007],
      [.295, .040, .026, .029, -.001], [.326, .039, .027, .029, .007],
      [.365, .038, .030, .033, .009], [.405, .039, .034, .040, .005],
      [.452, .043, .039, .047, -.001], [.493, .046, .043, .056, -.008],
      [.529, .047, .046, .064, -.013], [.558, .047, .041, .059, -.012],
      [.589, .045, .027, .040, -.010], [.607, .043, .004, .008, -.007],
    ],
    foot: [
      [0, .036, .022, .041, .024], [.008, .036, .024, .052, .027],
      [.022, .035, .023, .052, .021], [.037, .034, .021, .034, .009],
      [.052, .033, .019, .025, -.004], [.071, .033, .009, .011, -.006],
    ],
    head: [
      [.852, .032, .026, -.004], [.868, .026, .024, -.003], [.885, .024, .024, -.002],
      [.900, .027, .031, .003], [.917, .033, .037, .004], [.939, .039, .043, .003],
      [.959, .040, .043, -.003], [.977, .035, .037, -.007], [.991, .024, .026, -.010],
      [.997, .013, .016, -.010], [1, .001, .001, -.009],
    ],
  },
};

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const amount = (value, fallback) => Number.isFinite(Number(value)) && value !== null && value !== ''
  ? Number(value) : fallback;

function curve(points, key, i, fraction) {
  const a = points[i];
  const b = points[i + 1];
  const before = points[i - 1] ?? a;
  const after = points[i + 2] ?? b;
  const d = b.y - a.y;
  const ma = d * (b[key] - before[key]) / (b.y - before.y);
  const mb = d * (after[key] - a[key]) / (after.y - a.y);
  const t2 = fraction * fraction;
  const t3 = t2 * fraction;
  const value = (2 * t3 - 3 * t2 + 1) * a[key] + (t3 - 2 * t2 + fraction) * ma
    + (-2 * t3 + 3 * t2) * b[key] + (t3 - t2) * mb;
  return clamp(value, Math.min(a[key], b[key]), Math.max(a[key], b[key]));
}

function smoothSections(points) {
  const output = [points[0]];
  for (let i = 0; i + 1 < points.length; i++) {
    const start = points[i];
    const end = points[i + 1];
    for (const f of [.25, .5, .75]) {
      output.push({
        y: start.y + (end.y - start.y) * f,
        x: curve(points, 'x', i, f), z: curve(points, 'z', i, f),
        rx: curve(points, 'rx', i, f), rz: curve(points, 'rz', i, f),
      });
    }
    output.push(end);
  }
  return output;
}

function makeProfile(shape, height, weight) {
  const form = FORMS[shape] ?? FORMS.male;
  const cm = clamp(amount(height, form.height), 145, 205);
  const kg = clamp(amount(weight, form.weight), 40, 120);
  const h = cm / 100;
  const ratio = cm / form.height;
  const statureWidth = ratio ** -.62;
  const mass = clamp(Math.sqrt(kg / form.weight) / ratio ** .45, .73, 1.45) - 1;

  function sections(list, kind, sign = 1) {
    const central = kind === 'head' || kind === 'torso';
    return smoothSections(list.map(row => {
      const [y, ...values] = row;
      const [x, rx, rz, z] = central ? [0, ...values] : values;
      const lowerLeg = clamp((y - .08) / .46, 0, 1);
      let fullness = .65;
      if (kind === 'torso') fullness = 1.13 - .44 * clamp((y - .65) / .2, 0, 1);
      if (kind === 'leg') fullness = .42 + .47 * lowerLeg;
      if (kind === 'foot') fullness = .28;
      if (kind === 'head') fullness = y > .9 ? .20 : .48;
      const width = h * statureWidth * (1 + mass * fullness);
      const centerShift = kind === 'arm' ? .69 : .37;
      const shoulderShift = kind === 'arm' ? 1 + (1 - y) * mass * .14 : 1;
      return {
        y: h * y, x: sign * x * h * statureWidth * (1 + centerShift * mass) * shoulderShift,
        z: z * h, rx: rx * width, rz: rz * h * statureWidth * (1 + mass * fullness * .87),
      };
    }));
  }

  const landmarks = Object.fromEntries(Object.entries({
    neck: .865, shoulder: .812, chest: .751, waist: .575, hip: .53, crotch: form.crotch,
    wrist: form.wrist, elbow: .655, ankle: .064,
  }).map(([key, fraction]) => [key, fraction * h]));

  return {
    height: h,
    torso: sections(form.torso, 'torso'),
    neckHead: sections(form.head, 'head'),
    leftArm: sections(form.arm, 'arm', -1),
    rightArm: sections(form.arm, 'arm'),
    leftLeg: sections(form.leg, 'leg', -1),
    rightLeg: sections(form.leg, 'leg'),
    leftFoot: sections(form.foot, 'foot', -1),
    rightFoot: sections(form.foot, 'foot'),
    landmarks,
  };
}

function handSections(wrist, h, sign) {
  const span = Math.abs(wrist.x);
  const palm = [
    { y: wrist.y - .060 * h, x: sign * (span + .008 * h), z: wrist.z + .006 * h, rx: wrist.rx * .32, rz: wrist.rz * .30 },
    { y: wrist.y - .052 * h, x: sign * (span + .006 * h), z: wrist.z + .005 * h, rx: wrist.rx * .85, rz: wrist.rz * .69 },
    { y: wrist.y - .037 * h, x: sign * (span + .002 * h), z: wrist.z + .005 * h, rx: wrist.rx * 1.30, rz: wrist.rz * .86 },
    { y: wrist.y - .021 * h, x: sign * (span + .001 * h), z: wrist.z + .004 * h, rx: wrist.rx * 1.26, rz: wrist.rz },
    { ...wrist },
    { y: wrist.y + .014 * h, x: wrist.x, z: wrist.z, rx: wrist.rx * .81, rz: wrist.rz * .82 },
  ];
  const fingers = [];
  for (let n = 0; n < 4; n++) {
    const width = wrist.rx * [.30, .32, .32, .28][n];
    const dx = wrist.rx * (-.47 + n * .53);
    const length = [.073, .082, .080, .071][n] * h;
    fingers.push(smoothSections([
      { y: wrist.y - length, x: sign * (span + dx - .007 * h), z: wrist.z + .018 * h, rx: width * .22, rz: width * .26 },
      { y: wrist.y - length + .009 * h, x: sign * (span + dx - .004 * h), z: wrist.z + .015 * h, rx: width * .83, rz: width * .82 },
      { y: wrist.y - .045 * h, x: sign * (span + dx + .004 * h), z: wrist.z + .006 * h, rx: width, rz: width },
    ]));
  }
  fingers.push(smoothSections([
    { y: wrist.y - .057 * h, x: sign * (span - wrist.rx * 1.24), z: wrist.z + .018 * h, rx: wrist.rx * .14, rz: wrist.rz * .15 },
    { y: wrist.y - .045 * h, x: sign * (span - wrist.rx * 1.37), z: wrist.z + .012 * h, rx: wrist.rx * .35, rz: wrist.rz * .47 },
    { y: wrist.y - .026 * h, x: sign * (span - wrist.rx * .83), z: wrist.z + .007 * h, rx: wrist.rx * .47, rz: wrist.rz * .49 },
  ]));
  return [smoothSections(palm), ...fingers];
}

function sample(sections, y) {
  if (y < sections[0].y || y > sections.at(-1).y) return null;
  let i = 1;
  while (i < sections.length - 1 && y > sections[i].y) i++;
  const a = sections[i - 1];
  const b = sections[i];
  const t = (y - a.y) / (b.y - a.y);
  const x = a.x + (b.x - a.x) * t;
  const z = a.z + (b.z - a.z) * t;
  const rx = a.rx + (b.rx - a.rx) * t;
  const rz = a.rz + (b.rz - a.rz) * t;
  return { x, z, rx, rz, invX: 1 / rx, invZ: 1 / rz, radius: Math.min(rx, rz) };
}

function appendFingers(sections, positions, indices) {
  const radialSteps = 16;
  const offset = positions.length / 3;
  for (const ring of sections) {
    for (let i = 0; i < radialSteps; i++) {
      const angle = i / radialSteps * Math.PI * 2;
      positions.push(ring.x + Math.cos(angle) * ring.rx, ring.y, ring.z + Math.sin(angle) * ring.rz);
    }
  }
  for (let row = 0; row + 1 < sections.length; row++) {
    const base = offset + row * radialSteps;
    for (let i = 0; i < radialSteps; i++) {
      const j = (i + 1) % radialSteps;
      const a = base + i;
      const b = base + j;
      const c = a + radialSteps;
      const d = b + radialSteps;
      indices.push(a, c, d, a, d, b);
    }
  }
  for (const end of [0, sections.length - 1]) {
    const ring = sections[end];
    const center = positions.length / 3;
    const base = offset + end * radialSteps;
    positions.push(ring.x, ring.y, ring.z);
    for (let i = 0; i < radialSteps; i++) {
      const a = base + i;
      const b = base + (i + 1) % radialSteps;
      if (end) indices.push(center, b, a);
      else indices.push(center, a, b);
    }
  }
}

const EDGES = [
  [0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7],
  [0, 4], [1, 5], [2, 6], [3, 7],
];

function sculpt(THREE, profile) {
  const h = profile.height;
  const [leftPalm, ...leftFingers] = handSections(profile.leftArm[0], h, -1);
  const [rightPalm, ...rightFingers] = handSections(profile.rightArm[0], h, 1);
  const parts = [
    profile.torso, profile.neckHead, profile.leftArm, profile.rightArm,
    profile.leftLeg, profile.rightLeg, profile.leftFoot, profile.rightFoot,
    leftPalm, rightPalm,
  ];
  const step = h / 154;
  const start = [-.244 * h, -step, -.132 * h];
  const dims = [
    Math.ceil(.488 * h / step) + 1, Math.ceil(h / step) + 3, Math.ceil(.276 * h / step) + 1,
  ];
  const [nx, ny, nz] = dims;
  const strides = [1, nx, nx * ny];
  const [,, plane] = strides;
  const total = nx * ny * nz;
  const blend = .006 * h;
  const distances = new Float32Array(total);

  for (let iy = 0; iy < ny; iy++) {
    const y = start[1] + iy * step;
    const slices = parts.map(part => sample(part, y)).filter(Boolean);
    for (let iz = 0; iz < nz; iz++) {
      const z = start[2] + iz * step;
      const base = iz * plane + iy * nx;
      for (let ix = 0; ix < nx; ix++) {
        const x = start[0] + ix * step;
        let field = step * 2;
        for (const s of slices) {
          if (Math.abs(x - s.x) > s.rx + step * 2 || Math.abs(z - s.z) > s.rz + step * 2) continue;
          const a = (x - s.x) * s.invX;
          const b = (z - s.z) * s.invZ;
          const d = (Math.sqrt(a * a + b * b) - 1) * s.radius;
          const t = Math.max(0, blend - Math.abs(field - d)) / blend;
          field = Math.min(field, d) - t * t * blend * .25;
        }
        distances[base + ix] = field;
      }
    }
  }

  const offsets = Array.from({ length: 8 }, (_, bits) =>
    (bits & 1) + ((bits >> 1) & 1) * nx + ((bits >> 2) & 1) * plane);
  const cells = new Int32Array(total).fill(-1);
  const positions = [];
  const indices = [];
  for (let z = 0; z + 1 < nz; z++) {
    for (let y = 0; y + 1 < ny; y++) {
      for (let x = 0; x + 1 < nx; x++) {
        const id = x + y * nx + z * plane;
        let mask = 0;
        for (let c = 0; c < 8; c++) {
          if (distances[id + offsets[c]] < 0) mask |= 1 << c;
        }
        if (mask === 0 || mask === 255) continue;
        let count = 0;
        let vx = 0;
        let vy = 0;
        let vz = 0;
        for (const [a, b] of EDGES) {
          if (((mask >> a) & 1) === ((mask >> b) & 1)) continue;
          const da = distances[id + offsets[a]];
          const db = distances[id + offsets[b]];
          const t = da / (da - db);
          vx += (a & 1) + t * ((b & 1) - (a & 1));
          vy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1));
          vz += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1));
          count++;
        }
        cells[id] = positions.length / 3;
        positions.push(
          start[0] + (x + vx / count) * step,
          Math.max(0, start[1] + (y + vy / count) * step),
          start[2] + (z + vz / count) * step,
        );
        for (let axis = 0; axis < 3; axis++) {
          if ((mask & 1) === ((mask >> (1 << axis)) & 1)) continue;
          const u = strides[(axis + 1) % 3];
          const v = strides[(axis + 2) % 3];
          const a = cells[id];
          const b = cells[id - u];
          const c = cells[id - u - v];
          const d = cells[id - v];
          if (!(a >= 0 && b >= 0 && c >= 0 && d >= 0)) continue;
          if (mask & 1) indices.push(a, b, c, a, c, d);
          else indices.push(a, c, b, a, d, c);
        }
      }
    }
  }
  for (const finger of [...leftFingers, ...rightFingers]) appendFingers(finger, positions, indices);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  // The texture-free ivory finish exposes the sampling grid in grazing light.
  // Average neighbouring normals once while preserving the measured surface.
  const normals = geometry.attributes.normal.array;
  const original = normals.slice();
  for (let i = 0; i < normals.length; i++) normals[i] *= 3;
  for (let i = 0; i < indices.length; i += 3) {
    for (let corner = 0; corner < 3; corner++) {
      const a = indices[i + corner] * 3;
      const b = indices[i + (corner + 1) % 3] * 3;
      const c = indices[i + (corner + 2) % 3] * 3;
      for (let component = 0; component < 3; component++) {
        normals[a + component] += original[b + component] + original[c + component];
      }
    }
  }
  geometry.normalizeNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

export function createFittingBody(THREE, { shape, height, weight } = {}) {
  const profile = makeProfile(shape, height, weight);
  const geometry = sculpt(THREE, profile);
  const material = new THREE.MeshStandardMaterial({ color: 0xeee8dc, roughness: .52, metalness: 0 });
  const sculpture = new THREE.Mesh(geometry, material);
  sculpture.name = 'fitting mannequin';
  sculpture.castShadow = true;
  sculpture.receiveShadow = true;
  const group = new THREE.Group();
  group.add(sculpture);
  const dispose = () => {
    geometry.dispose();
    material.dispose();
  };
  return { group, profile, dispose };
}
