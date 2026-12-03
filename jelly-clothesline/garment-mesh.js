const MASK_RESOLUTION = 68;
const CONTOUR_ALPHA = 0.39;
const CORNER = Math.SQRT2;
const BEVEL_ANGLES = [90, 54, 22, -22, -54, -90].map(degrees => degrees * Math.PI / 180);

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

// Distance in mask pixels. The two passes keep the sampling grid proportional to
// the photograph, so narrow sleeves and the gap between trouser legs stay open.
function distanceTo(mask, width, height, value) {
  const distance = Float32Array.from(mask, pixel => pixel === value ? 0 : width + height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      let closest = distance[i];
      if (x > 0) closest = Math.min(closest, distance[i - 1] + 1);
      if (y > 0) {
        closest = Math.min(closest, distance[i - width] + 1);
        if (x > 0) closest = Math.min(closest, distance[i - width - 1] + CORNER);
        if (x + 1 < width) closest = Math.min(closest, distance[i - width + 1] + CORNER);
      }
      distance[i] = closest;
    }
  }

  for (let y = height - 1; y >= 0; y--) {
    for (let x = width - 1; x >= 0; x--) {
      const i = y * width + x;
      let closest = distance[i];
      if (x + 1 < width) closest = Math.min(closest, distance[i + 1] + 1);
      if (y + 1 < height) {
        closest = Math.min(closest, distance[i + width] + 1);
        if (x > 0) closest = Math.min(closest, distance[i + width - 1] + CORNER);
        if (x + 1 < width) closest = Math.min(closest, distance[i + width + 1] + CORNER);
      }
      distance[i] = closest;
    }
  }
  return distance;
}

function gradient(values, x, y, width, height, radius = 1) {
  const left = Math.max(0, x - radius);
  const right = Math.min(width - 1, x + radius);
  const top = Math.max(0, y - radius);
  const bottom = Math.min(height - 1, y + radius);
  return [
    (values[y * width + right] - values[y * width + left]) / (right - left),
    (values[bottom * width + x] - values[top * width + x]) / (bottom - top),
  ];
}

export function createGarmentMesh(image, halfDepth, pins, maskContext) {
  const long = Math.max(image.naturalWidth, image.naturalHeight);
  const columns = Math.round(MASK_RESOLUTION * image.naturalWidth / long);
  const rows = Math.round(MASK_RESOLUTION * image.naturalHeight / long);
  const short = Math.min(columns, rows);
  const width = columns + 2;
  const height = rows + 2;
  const scaleU = short / columns;
  const scaleV = short / rows;
  maskContext.canvas.width = width;
  maskContext.canvas.height = height;
  maskContext.drawImage(image, 1, 1, columns, rows);
  const { data } = maskContext.getImageData(0, 0, width, height);
  const alpha = Float32Array.from({length: width * height}, (_, i) => data[i * 4 + 3] / 255);
  const mask = Uint8Array.from(alpha, coverage => coverage >= CONTOUR_ALPHA);
  const toOutside = distanceTo(mask, width, height, 0);
  const toInside = distanceTo(mask, width, height, 1);
  const signed = toOutside.map((distance, i) => distance - toInside[i]);

  function edgeDepth(u, v) {
    const dy = (v - pins.y) / scaleV;
    const dx = Math.min(Math.abs(u - pins.left), Math.abs(u - pins.right)) / scaleU;
    const pinching = 0.43 + 0.57 * smooth(Math.hypot(dx, dy) / 0.22);
    const sides = smooth((Math.abs(u - 0.5) - 0.21) / 0.29);
    const drape = (0.82 + 0.18 * Math.sin(Math.PI * clamp(v))) * (1 - 0.20 * sides);
    return halfDepth * pinching * drape;
  }

  const elevation = signed.map((distance, i) => {
    const u = (i % width - 0.5) / columns;
    const v = (Math.floor(i / width) - 0.5) / rows;
    return edgeDepth(u, v) + halfDepth * 0.68 * smooth((distance - 0.55) / (0.22 * short));
  });

  const points = Array.from(alpha, (coverage, i) => {
    const x = i % width;
    const y = Math.floor(i / width);
    const u = (x - 0.5) / columns;
    const v = (y - 0.5) / rows;
    const [gx, gy] = gradient(signed, x, y, width, height, 2);
    const [slopeX, slopeY] = gradient(elevation, x, y, width, height);
    return { i, u, v, coverage, z: elevation[i], gx, gy, nx: -slopeX * short, ny: -slopeY * short };
  });

  const vertices = [];
  const indices = [];
  const edges = new Map();

  function vertex(p, z, nx, ny, nz, side, u = p.u, v = p.v) {
    const index = vertices.length / 9;
    vertices.push(p.u, p.v, z, nx, ny, nz, u, v, side);
    return index;
  }

  function faces(p) {
    if (!p.faces) {
      p.faces = [
        vertex(p, p.z, p.nx, p.ny, 1, 0),
        vertex(p, -p.z, p.nx, p.ny, -1, 0.87),
      ];
    }
    return p.faces;
  }

  function cross(a, b) {
    const key = Math.min(a.i, b.i) * alpha.length + Math.max(a.i, b.i);
    if (edges.has(key)) return edges.get(key);
    const t = (CONTOUR_ALPHA - a.coverage) / (b.coverage - a.coverage);
    const u = a.u + (b.u - a.u) * t;
    const v = a.v + (b.v - a.v) * t;
    const dx = a.gx + (b.gx - a.gx) * t;
    const dy = a.gy + (b.gy - a.gy) * t;
    const length = Math.hypot(dx, dy) || 1;
    const point = { u, v, z: edgeDepth(u, v), gx: -dx / length, gy: -dy / length, nx: 0, ny: 0 };
    edges.set(key, point);
    return point;
  }

  function ring(p) {
    if (!p.ring) {
      p.ring = BEVEL_ANGLES.map(angle => {
        const outward = Math.cos(angle);
        const front = Math.sin(angle);
        const radius = p.z * 0.46 * outward;
        const position = { u: p.u + p.gx * radius * scaleU, v: p.v + p.gy * radius * scaleV };
        const inset = 0.018 + 0.040 * outward;
        return vertex(position, p.z * front, p.gx * outward, p.gy * outward, front,
          front > 0 ? outward : Math.max(0.87, outward),
          p.u - p.gx * inset * scaleU, p.v - p.gy * inset * scaleV);
      });
    }
    return p.ring;
  }

  function triangle(a, b, c) {
    const corners = [a, b, c];
    const face = [];
    const rim = [];
    for (let i = 0; i < corners.length; i++) {
      const from = corners[i];
      const to = corners[(i + 1) % corners.length];
      const inside = from.coverage >= CONTOUR_ALPHA;
      if (inside) face.push(from);
      if (inside !== (to.coverage >= CONTOUR_ALPHA)) {
        const point = cross(from, to);
        rim.push(point);
        face.push(point);
      }
    }
    for (let i = 1; i + 1 < face.length; i++) {
      const [aFront, aBack] = faces(face[0]);
      const [bFront, bBack] = faces(face[i]);
      const [cFront, cBack] = faces(face[i + 1]);
      indices.push(aFront, bFront, cFront, aBack, cBack, bBack);
    }
    if (rim.length === 2) {
      const left = ring(rim[0]);
      const right = ring(rim[1]);
      for (let i = 1; i < left.length; i++) {
        indices.push(left[i - 1], right[i - 1], left[i], left[i], right[i - 1], right[i]);
      }
    }
  }

  for (let y = 0; y + 1 < height; y++) {
    for (let x = 0; x + 1 < width; x++) {
      const top = y * width + x;
      triangle(points[top], points[top + width], points[top + 1]);
      triangle(points[top + 1], points[top + width], points[top + width + 1]);
    }
  }

  return {
    vertices: new Float32Array(vertices),
    indices: new Uint16Array(indices),
    pinDepth: [edgeDepth(pins.left, pins.y), edgeDepth(pins.right, pins.y)],
  };
}
