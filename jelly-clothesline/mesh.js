const VERTEX = `
  attribute vec2 aUv;
  uniform vec2 uViewport;
  uniform vec4 uBox;
  uniform vec3 uPins;
  uniform vec2 uPull;
  uniform vec2 uGrab;
  varying vec2 vUv;
  varying float vSheen;

  void main() {
    vec2 leftPin = aUv - vec2(uPins.x, uPins.z);
    vec2 rightPin = aUv - vec2(uPins.y, uPins.z);
    float pinDistance = min(length(leftPin), length(rightPin));
    float loose = smoothstep(0.035, 0.42, pinDistance);
    float hem = smoothstep(0.0, 0.96, aUv.y);
    vec2 gripDistance = aUv - uGrab;
    float grip = mix(0.36, 1.0, exp(-6.0 * dot(gripDistance, gripDistance)));

    vec2 shift = uPull * loose * grip * (0.37 + 0.63 * hem);
    shift.y += 0.19 * uPull.x * sin(3.9 * aUv.x + 3.1 * aUv.y) * loose * hem;
    shift.x += 0.24 * uPull.y * (0.5 - aUv.x) * loose * hem;
    vec2 pixel = uBox.xy + aUv * uBox.zw + shift;
    gl_Position = vec4(pixel / uViewport * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
    vUv = aUv;
    vSheen = clamp(uPull.x / uBox.z, -0.42, 0.42) * 0.22
      * sin(6.2 * aUv.x - 3.2 * aUv.y) * loose;
  }
`;

const FRAGMENT = `
  precision mediump float;
  uniform sampler2D uImage;
  varying vec2 vUv;
  varying float vSheen;

  void main() {
    vec4 color = texture2D(uImage, vUv);
    gl_FragColor = vec4(min(color.rgb * (1.0 + vSheen), vec3(color.a)), color.a);
  }
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function makeGrid(size) {
  const vertices = [];
  const indices = [];
  for (let y = 0; y <= size; y++) {
    for (let x = 0; x <= size; x++) {
      vertices.push(x / size, y / size);
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const top = y * (size + 1) + x;
      const bottom = top + size + 1;
      indices.push(top, bottom, top + 1, top + 1, bottom, bottom + 1);
    }
  }
  return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
}

export function createClothSurface(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    depth: false,
    antialias: true,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const program = gl.createProgram();
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  if (!program || !vertex || !fragment) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const grid = makeGrid(24);
  const vertexBuffer = gl.createBuffer();
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, grid.vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, grid.indices, gl.STATIC_DRAW);

  gl.useProgram(program);
  const uv = gl.getAttribLocation(program, 'aUv');
  gl.enableVertexAttribArray(uv);
  gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(
    ['Viewport', 'Box', 'Pins', 'Pull', 'Grab', 'Image']
      .map(name => [name, gl.getUniformLocation(program, 'u' + name)]),
  );
  gl.uniform1i(uniforms.Image, 0);
  gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.clearColor(0, 0, 0, 0);

  const textures = new Set();
  let width = 1;
  let height = 1;
  return {
    load(image) {
      const texture = gl.createTexture();
      if (!texture || gl.isContextLost()) return null;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      if (gl.getError() !== gl.NO_ERROR) {
        gl.deleteTexture(texture);
        return null;
      }
      textures.add(texture);
      return texture;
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
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.Viewport, width, height);
      for (const garment of garments) {
        if (!garment.texture || !garment.box.width || !garment.box.height) continue;
        const { box, pins, grab, pull } = garment;
        gl.bindTexture(gl.TEXTURE_2D, garment.texture);
        gl.uniform4f(uniforms.Box, box.x, box.y, box.width, box.height);
        gl.uniform3f(uniforms.Pins, pins.left, pins.right, pins.y);
        gl.uniform2f(uniforms.Grab, grab.x, grab.y);
        gl.uniform2f(uniforms.Pull, pull.x, pull.y);
        gl.drawElements(gl.TRIANGLES, grid.indices.length, gl.UNSIGNED_SHORT, 0);
      }
    },
    dispose() {
      for (const texture of textures) gl.deleteTexture(texture);
      gl.deleteBuffer(vertexBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteProgram(program);
    },
  };
}
