import { createGarmentMesh } from './garment-mesh.js';

const VERTEX = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  attribute vec3 aMaterial;
  uniform vec2 uViewport;
  uniform vec4 uBox;
  uniform vec3 uPins;
  uniform vec2 uPull;
  uniform vec2 uGrab;
  uniform vec3 uTurn;
  varying vec3 vNormal;
  varying vec3 vMaterial;
  varying float vSheen;

  vec3 turn(vec3 vector) {
    float s = uTurn.x;
    float c = uTurn.y;
    return vec3(c * vector.x + s * vector.z, vector.y, c * vector.z - s * vector.x);
  }

  void main() {
    vec2 uv = aPosition.xy;
    vec2 leftPin = uv - vec2(uPins.x, uPins.z);
    vec2 rightPin = uv - vec2(uPins.y, uPins.z);
    float pinDistance = min(length(leftPin), length(rightPin));
    float loose = smoothstep(0.035, 0.42, pinDistance);
    vec2 shift = vec2(0.0);
    if (dot(uPull, uPull) > 0.001) {
      float hem = smoothstep(0.0, 0.96, uv.y);
      vec2 gripDistance = uv - uGrab;
      float grip = mix(0.36, 1.0, exp(-6.0 * dot(gripDistance, gripDistance)));
      shift = uPull * loose * grip * (0.37 + 0.63 * hem);
      shift.y += 0.19 * uPull.x * sin(3.9 * uv.x + 3.1 * uv.y) * loose * hem;
      shift.x += 0.24 * uPull.y * (0.5 - uv.x) * loose * hem;
    }

    vec2 pivot = vec2(0.5, uPins.z);
    vec3 local = vec3((uv - pivot) * uBox.zw, aPosition.z * min(uBox.z, uBox.w));
    vec3 rotated = turn(local);
    float depth = uTurn.z - rotated.z;
    vec2 screen = uBox.xy + pivot * uBox.zw + rotated.xy * (uTurn.z / depth) + shift;
    vec2 clip = screen / uViewport * vec2(2.0, -2.0) + vec2(-1.0, 1.0);
    // Keep the depth test and texture interpolation in perspective.
    gl_Position = vec4(clip * depth, -rotated.z * depth / uTurn.z, depth);
    vNormal = turn(aNormal);
    vMaterial = aMaterial;
    float pullSheen = clamp(uPull.x / uBox.z, -0.42, 0.42) * 0.22;
    vSheen = (pullSheen + 0.045 * uTurn.x) * sin(6.2 * uv.x - 3.2 * uv.y) * loose;
  }
`;

const FRAGMENT = `
  precision mediump float;
  uniform sampler2D uImage;
  uniform vec3 uTint;
  varying vec3 vNormal;
  varying vec3 vMaterial;
  varying float vSheen;

  void main() {
    vec4 texel = texture2D(uImage, vMaterial.xy);
    vec3 pigment = mix(uTint, texel.rgb / max(texel.a, 0.05), smoothstep(0.18, 0.82, texel.a));
    vec3 face = pigment * (1.0 + vSheen);
    if (vMaterial.z <= 0.05) {
      gl_FragColor = vec4(face, 1.0);
      return;
    }

    vec3 normal = normalize(vNormal);
    float side = smoothstep(0.05, 0.94, vMaterial.z);
    float key = max(dot(normal, normalize(vec3(-0.54, -0.44, 0.79))), 0.0);
    float highlight = pow(max(dot(normal, normalize(vec3(-0.57, -0.25, 0.78))), 0.0), 19.0);
    float fill = pow(max(dot(normal, normalize(vec3(0.84, 0.12, 0.56))), 0.0), 13.0);
    float rim = pow(1.0 - abs(normal.z), 2.2);

    vec3 body = mix(pigment, uTint * 0.96, 0.43) * (0.62 + 0.32 * key);
    body += uTint * (0.17 * rim + 0.12 * fill);
    body = mix(body, vec3(1.0, 0.95, 0.87), highlight * 0.48);
    gl_FragColor = vec4(mix(face, body, side), 1.0);
  }
`;

export function focalLength(box) {
  return Math.max(box.width, box.height) * 2.75;
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export function createClothSurface(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    depth: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const sample = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const program = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!sample || !program || !vertex || !fragment) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.useProgram(program);
  const attributes = ['aPosition', 'aNormal', 'aMaterial'].map(name => gl.getAttribLocation(program, name));
  for (const location of attributes) gl.enableVertexAttribArray(location);
  const uniforms = Object.fromEntries(
    ['Viewport', 'Box', 'Pins', 'Pull', 'Grab', 'Turn', 'Image', 'Tint']
      .map(name => [name, gl.getUniformLocation(program, 'u' + name)]),
  );
  gl.uniform1i(uniforms.Image, 0);
  gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.clearColor(0, 0, 0, 0);

  const resources = new Set();
  let width = 1;
  let height = 1;

  function destroy(resource) {
    gl.deleteTexture(resource.texture);
    gl.deleteBuffer(resource.vertices);
    gl.deleteBuffer(resource.indices);
  }

  return {
    load(image, halfDepth, pins, tint) {
      if (gl.isContextLost()) return null;
      const mesh = createGarmentMesh(image, halfDepth, pins, sample);
      const color = Number.parseInt(tint.slice(1), 16);
      const resource = {
        texture: gl.createTexture(),
        vertices: gl.createBuffer(),
        indices: gl.createBuffer(),
        count: mesh.indices.length,
        pinDepth: mesh.pinDepth,
        tint: [(color >> 16 & 255) / 255, (color >> 8 & 255) / 255, (color & 255) / 255],
      };
      if (!resource.texture || !resource.vertices || !resource.indices || !resource.count) {
        destroy(resource);
        return null;
      }
      gl.bindTexture(gl.TEXTURE_2D, resource.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.bindBuffer(gl.ARRAY_BUFFER, resource.vertices);
      gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, resource.indices);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
      if (gl.getError() !== gl.NO_ERROR) {
        destroy(resource);
        return null;
      }
      resources.add(resource);
      return resource;
    },
    resize(rect) {
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const scale = Math.min(devicePixelRatio, 1.75);
      const bufferWidth = Math.round(width * scale);
      const bufferHeight = Math.round(height * scale);
      if (canvas.width !== bufferWidth) canvas.width = bufferWidth;
      if (canvas.height !== bufferHeight) canvas.height = bufferHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    paint(garments) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(uniforms.Viewport, width, height);
      for (const { model, box, pins, grab, pull, rotation } of garments) {
        if (!model || !box.width || !box.height) continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, model.vertices);
        attributes.forEach((location, i) => gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 36, i * 12));
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, model.indices);
        gl.bindTexture(gl.TEXTURE_2D, model.texture);
        gl.uniform3fv(uniforms.Tint, model.tint);
        gl.uniform4f(uniforms.Box, box.x, box.y, box.width, box.height);
        gl.uniform3f(uniforms.Pins, pins.left, pins.right, pins.y);
        gl.uniform2f(uniforms.Grab, grab.x, grab.y);
        gl.uniform2f(uniforms.Pull, pull.x, pull.y);
        gl.uniform3f(uniforms.Turn, rotation.sin, rotation.cos, rotation.focal);
        gl.drawElements(gl.TRIANGLES, model.count, gl.UNSIGNED_SHORT, 0);
      }
    },
    dispose() {
      for (const resource of resources) destroy(resource);
      gl.deleteProgram(program);
    },
  };
}
