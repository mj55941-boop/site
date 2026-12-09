import * as THREE from 'three';

/**
 * A real-time Three.js reconstruction of the ceremonial gateway of Persepolis
 * (دروازه ملل / Gate of All Nations) seen at dawn, with a scroll-driven camera.
 *
 * Colours are sampled from the reference experience (persepolis.getty.edu):
 * charcoal #252525, peach #f6cea0, bronze #79644b, steel blue #314757,
 * haze (40,60,80) → (120,140,170), warm limestone.
 */
export const PALETTE = {
  charcoal: 0x252525,
  peach: 0xf6cea0,
  bronze: 0x79644b,
  steel: 0x314757,
  hazeNear: 0x283c50,
  hazeFar: 0x788caa,
  stone: 0xcbb79b,
  stoneWarm: 0xdcc9a9,
  stoneDark: 0x9d8a6e,
  sand: 0xe8dcc4,
};

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const smoothstep = (edge0, edge1, value) => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

/* --------------------------------------------------------------- textures */
function canvasTexture(draw, size = 512) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Warm limestone with ashlar joints, grain and weathering. */
function masonryTexture({ base = '#cdb99c', rows = 6, columns = 3, repeat = [1, 1] } = {}) {
  const texture = canvasTexture((ctx, size) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < size * 22; i += 1) {
      const shade = Math.random() > 0.45 ? 255 : 30;
      ctx.fillStyle = `rgba(${shade},${shade * 0.94},${shade * 0.82},${Math.random() * 0.055})`;
      ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }

    for (let i = 0; i < 70; i += 1) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const radius = 10 + Math.random() * 54;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, 'rgba(112,96,74,0.10)');
      gradient.addColorStop(1, 'rgba(112,96,74,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const rowHeight = size / rows;
    ctx.strokeStyle = 'rgba(96,82,64,0.34)';
    ctx.lineWidth = 2;
    for (let row = 0; row <= rows; row += 1) {
      ctx.beginPath();
      ctx.moveTo(0, row * rowHeight);
      ctx.lineTo(size, row * rowHeight);
      ctx.stroke();
      const offset = row % 2 ? rowHeight * 1.4 : 0;
      for (let column = 0; column < columns; column += 1) {
        const x = offset + column * (size / columns);
        ctx.beginPath();
        ctx.moveTo(x, row * rowHeight);
        ctx.lineTo(x, (row + 1) * rowHeight);
        ctx.stroke();
      }
    }
  });
  texture.repeat.set(repeat[0], repeat[1]);
  return texture;
}

/** Soft radial dot used for the drifting dust motes. */
function dustTexture() {
  const texture = canvasTexture((ctx, size) => {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(255,240,214,1)');
    gradient.addColorStop(0.35, 'rgba(246,206,160,0.6)');
    gradient.addColorStop(1, 'rgba(246,206,160,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }, 64);
  return texture;
}

/* --------------------------------------------------------------- geometry */
/** Fluted Apadana column with a twin-bull capital, built from primitives. */
function buildColumn(material, { height = 19, detail = true } = {}) {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.5, 3.4), material);
  plinth.position.y = 0.25;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const bell = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.65, 1.4, 20, 1), material);
  bell.position.y = 1.2;
  bell.castShadow = true;
  group.add(bell);

  const torus = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.16, 6, 24), material);
  torus.rotation.x = Math.PI / 2;
  torus.position.y = 2;
  group.add(torus);

  const shaftHeight = height - 4.4;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.95, shaftHeight, detail ? 22 : 12, 1),
    material,
  );
  shaft.position.y = 2 + shaftHeight / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(1.02, 0.8, 0.8, 20, 1), material);
  neck.position.y = height - 2;
  neck.castShadow = true;
  group.add(neck);

  if (detail) {
    // Twin bull protomes on the capital.
    [-1, 1].forEach((side) => {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.15, 2.1), material);
      body.position.set(side * 0.78, height - 1.1, 0.1);
      body.castShadow = true;
      group.add(body);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.9), material);
      head.position.set(side * 0.78, height - 0.45, 0.95);
      head.castShadow = true;
      group.add(head);
    });
  }

  const abacus = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.6, 2.3), material);
  abacus.position.y = height + 0.05;
  abacus.castShadow = true;
  abacus.receiveShadow = true;
  group.add(abacus);

  return group;
}

/** Human-headed winged bull (lamassu) that guards the gateway. */
function buildLamassu(material, trimMaterial) {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.1, 1.2, 5.2), material);
  plinth.position.set(0, 0.6, 1.5);
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  const haunch = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.9, 2.7), material);
  haunch.position.set(0, 2.1, -0.5);
  haunch.castShadow = true;
  group.add(haunch);

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.7, 4.4), material);
  body.position.set(0, 3.2, 0.9);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 1.7), material);
  chest.position.set(0, 3.15, 3.1);
  chest.castShadow = true;
  group.add(chest);

  [-0.72, 0.72].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.1, 0.85), material);
    leg.position.set(x, 1.75, 3.35);
    leg.castShadow = true;
    group.add(leg);

    const hoof = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.3, 0.95), trimMaterial);
    hoof.position.set(x, 0.85, 3.4);
    group.add(hoof);
  });

  const neck = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.05, 1.5), material);
  neck.position.set(0, 4.6, 3.4);
  neck.castShadow = true;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.75, 1.55), material);
  head.position.set(0, 5.45, 3.6);
  head.castShadow = true;
  group.add(head);

  const beard = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.3, 0.7), trimMaterial);
  beard.position.set(0, 4.85, 4.25);
  beard.castShadow = true;
  group.add(beard);

  [-0.44, 0.44].forEach((x) => {
    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.75, 8), trimMaterial);
    horn.position.set(x, 6.4, 3.95);
    horn.rotation.x = 0.5;
    group.add(horn);

    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.5, 0.32), material);
    ear.position.set(x * 1.9, 6.15, 3.5);
    group.add(ear);
  });

  // Layered wings sweeping up along the facade.
  [-1, 1].forEach((side) => {
    for (let feather = 0; feather < 3; feather += 1) {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 2.6 + feather * 0.8, 1.5 + feather * 0.7),
        material,
      );
      wing.position.set(side * (1.35 + feather * 0.16), 3.7 + feather * 1.0, 0.7 - feather * 0.55);
      wing.rotation.z = side * (0.3 + feather * 0.16);
      wing.rotation.x = -0.16;
      wing.castShadow = true;
      group.add(wing);
    }
  });

  return group;
}

/** Winged sun disc (faravahar) carved above the entrance. */
function buildWingedSun(stoneMaterial, glowMaterial) {
  const group = new THREE.Group();

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.34, 26), stoneMaterial);
  disc.rotation.x = Math.PI / 2;
  group.add(disc);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.4, 20), glowMaterial);
  core.rotation.x = Math.PI / 2;
  group.add(core);

  [-1, 1].forEach((side) => {
    for (let layer = 0; layer < 3; layer += 1) {
      const wing = new THREE.Mesh(
        new THREE.BoxGeometry(1.5 + layer * 0.85, 0.24, 0.3 - layer * 0.05),
        stoneMaterial,
      );
      wing.position.set(side * (1.15 + layer * 0.8), 0.2 + layer * 0.34, 0);
      wing.rotation.z = side * (0.16 + layer * 0.1);
      group.add(wing);
    }
  });

  for (let tail = 0; tail < 2; tail += 1) {
    const plume = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.15, 0.26), stoneMaterial);
    plume.position.set((tail - 0.5) * 0.42, -0.9, 0);
    plume.rotation.z = (tail - 0.5) * 0.3;
    group.add(plume);
  }

  return group;
}

/** Broad ceremonial staircase of the terrace. */
function buildStaircase(material, { steps = 14, width = 34 } = {}) {
  const group = new THREE.Group();
  for (let step = 0; step < steps; step += 1) {
    const tread = new THREE.Mesh(new THREE.BoxGeometry(width, 0.5, 1.5), material);
    tread.position.set(0, 0.25 + step * 0.5, -step * 1.5);
    tread.receiveShadow = true;
    group.add(tread);
  }
  return group;
}

/** Silhouette of the Zagros ridge, drawn as a jagged strip. */
function buildRidge({ width = 700, height = 70, segments = 34, seed = 3, color = 0x5a6d84, z = -240, y = -6 }) {
  const positions = [];
  const indices = [];
  const rand = (index) => {
    const value = Math.sin(index * 12.9898 + seed * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };
  for (let i = 0; i <= segments; i += 1) {
    const x = -width / 2 + (i / segments) * width;
    const peak = 0.35 + rand(i) * 0.65;
    const dip = 0.12 + rand(i + 90) * 0.3;
    positions.push(x, y, 0);
    positions.push(x, y + height * (i % 2 === 0 ? peak : dip), 0);
    if (i < segments) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color, fog: true }));
  mesh.position.z = z;
  return mesh;
}

/* --------------------------------------------------------------- keyframes */
const CAMERA_PATH = [
  { p: 0.0, pos: [3, 36, 132], target: [0, 14, 0], fov: 34 },
  { p: 0.16, pos: [10, 27, 100], target: [0, 12, 0], fov: 36 },
  { p: 0.34, pos: [21, 15.5, 66], target: [0, 10, 0], fov: 40 },
  { p: 0.52, pos: [14, 8.6, 41], target: [0, 8.6, 0], fov: 44 },
  { p: 0.68, pos: [5.4, 6.6, 25.5], target: [0, 7.6, 0], fov: 47 },
  { p: 0.84, pos: [1.2, 9.4, 37], target: [0, 9.2, 0], fov: 41 },
  { p: 1.0, pos: [0, 8.8, 29], target: [0, 9.2, 0], fov: 40 },
];

const HERO_CAMERA = { pos: [6.5, 10, 34], target: [0, 9.4, 0], fov: 40 };

function sampleCamera(progress) {
  let index = 0;
  while (index < CAMERA_PATH.length - 2 && progress > CAMERA_PATH[index + 1].p) index += 1;
  const from = CAMERA_PATH[index];
  const to = CAMERA_PATH[index + 1];
  const span = to.p - from.p || 1;
  const raw = clamp01((progress - from.p) / span);
  const t = raw * raw * (3 - 2 * raw);
  const lerp = (a, b) => a + (b - a) * t;
  return {
    x: lerp(from.pos[0], to.pos[0]),
    y: lerp(from.pos[1], to.pos[1]),
    z: lerp(from.pos[2], to.pos[2]),
    tx: lerp(from.target[0], to.target[0]),
    ty: lerp(from.target[1], to.target[1]),
    tz: lerp(from.target[2], to.target[2]),
    fov: lerp(from.fov, to.fov),
  };
}

/* ------------------------------------------------------------------ scene */
export function createPersepolisScene(canvas, { mode = 'intro', onReady, onFail } = {}) {
  const mobile = window.matchMedia('(max-width: 767px)').matches;
  const hero = mode === 'hero';

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !mobile,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    onFail?.('webgl');
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.85));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.charcoal);
  scene.fog = new THREE.Fog(PALETTE.hazeNear, 22, 140);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.4, 900);
  camera.position.set(3, 36, 132);

  /* ------------------------------------------------------------------ sky */
  const skyMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uHorizon: { value: new THREE.Color(PALETTE.peach) },
      uMid: { value: new THREE.Color(0xa9b6c6) },
      uTop: { value: new THREE.Color(PALETTE.steel) },
      uSun: { value: new THREE.Vector3(-0.42, 0.13, -1).normalize() },
      uHaze: { value: 1 },
      uColor: { value: 0 },
    },
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uHorizon;
      uniform vec3 uMid;
      uniform vec3 uTop;
      uniform vec3 uSun;
      uniform float uHaze;
      uniform float uColor;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y, -0.25, 1.0);
        vec3 horizon = mix(vec3(0.3, 0.34, 0.4), uHorizon, uColor);
        vec3 mid = mix(vec3(0.2, 0.24, 0.3), uMid, uColor);
        vec3 top = mix(vec3(0.09, 0.12, 0.17), uTop, uColor);

        vec3 color = mix(horizon, mid, smoothstep(0.0, 0.26, h));
        color = mix(color, top, smoothstep(0.2, 0.78, h));

        float toSun = max(dot(vDir, uSun), 0.0);
        color += horizon * pow(toSun, 3.0) * 0.42 * uHaze;
        color += vec3(1.0, 0.94, 0.84) * pow(toSun, 30.0) * 0.5 * uHaze;

        color = mix(color, horizon, smoothstep(0.14, -0.1, h) * 0.6);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 24), skyMaterial);
  scene.add(sky);

  // Warm dawn haze hanging over the horizon behind the gateway.
  const hazeMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    uniforms: {
      uColor: { value: new THREE.Color(PALETTE.peach) },
      uStrength: { value: 0.6 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uStrength;
      varying vec2 vUv;
      void main() {
        float band = smoothstep(1.0, 0.05, vUv.y) * smoothstep(0.0, 0.35, vUv.y);
        gl_FragColor = vec4(uColor, band * 0.42 * uStrength);
        #include <colorspace_fragment>
      }
    `,
  });
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(560, 64), hazeMaterial);
  haze.position.set(0, 20, -140);
  scene.add(haze);

  /* --------------------------------------------------------------- lights */
  scene.add(new THREE.HemisphereLight(0xa3b6cb, 0x4a3f31, 0.9));

  const sun = new THREE.DirectionalLight(0xffe0b8, 2.5);
  sun.position.set(52, 42, 46);
  sun.castShadow = !mobile;
  if (!mobile) {
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 220;
    sun.shadow.camera.left = -52;
    sun.shadow.camera.right = 52;
    sun.shadow.camera.top = 52;
    sun.shadow.camera.bottom = -52;
    sun.shadow.bias = -0.0006;
  }
  scene.add(sun);
  scene.add(sun.target);

  const fill = new THREE.DirectionalLight(0x8fa6c4, 0.65);
  fill.position.set(-56, 20, -44);
  scene.add(fill);

  /* ------------------------------------------------------------ materials */
  const gateTex = masonryTexture({ base: '#cdb99c', repeat: [3, 1.5] });
  const stoneMaterial = new THREE.MeshStandardMaterial({
    map: gateTex, roughness: 0.92, metalness: 0.02,
  });
  const stoneTrim = new THREE.MeshStandardMaterial({
    map: masonryTexture({ base: '#b9a486', rows: 3, repeat: [2, 1] }),
    roughness: 0.94, metalness: 0.02,
  });
  const stoneLight = new THREE.MeshStandardMaterial({
    map: masonryTexture({ base: '#ddcaab', repeat: [2, 2] }),
    roughness: 0.9, metalness: 0.02,
  });
  const floorMaterial = new THREE.MeshStandardMaterial({
    map: masonryTexture({ base: '#b6a488', rows: 4, columns: 4, repeat: [46, 46] }),
    roughness: 0.97, metalness: 0.01,
  });
  const pavingMaterial = new THREE.MeshStandardMaterial({
    map: masonryTexture({ base: '#c6b393', rows: 8, columns: 2, repeat: [4, 18] }),
    roughness: 0.95, metalness: 0.01,
  });
  const columnMaterial = new THREE.MeshStandardMaterial({
    map: masonryTexture({ base: '#d3c0a1', rows: 2, repeat: [1, 4] }),
    roughness: 0.88, metalness: 0.03, flatShading: true,
  });
  const distantMaterial = new THREE.MeshStandardMaterial({
    color: 0xb3a288, roughness: 0.95, metalness: 0.01,
  });
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x2a251f, roughness: 0.95, metalness: 0.02,
  });
  const glowMaterial = new THREE.MeshStandardMaterial({
    color: 0xe9cfa6, emissive: 0x8a6a3c, emissiveIntensity: 0.6, roughness: 0.55,
  });

  /* -------------------------------------------------------------- terrace */
  const terrace = new THREE.Mesh(new THREE.PlaneGeometry(640, 640), floorMaterial);
  terrace.rotation.x = -Math.PI / 2;
  terrace.receiveShadow = true;
  scene.add(terrace);

  const approach = new THREE.Mesh(new THREE.PlaneGeometry(20, 120), pavingMaterial);
  approach.rotation.x = -Math.PI / 2;
  approach.position.set(0, 0.02, 44);
  approach.receiveShadow = true;
  scene.add(approach);

  /* ----------------------------------------------------------------- gate */
  const gate = new THREE.Group();
  const W = 26;
  const H = 13;
  const D = 11;
  const doorW = 5.2;
  const doorH = 8.8;
  const pierW = (W - doorW) / 2;

  [-1, 1].forEach((side) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(pierW, H, D), stoneMaterial);
    pier.position.set(side * (doorW / 2 + pierW / 2), H / 2, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    gate.add(pier);

    // Side doorway of the gateway, read as a deep recess.
    const sideDoor = new THREE.Mesh(new THREE.BoxGeometry(0.5, doorH * 0.8, 4.4), darkMaterial);
    sideDoor.position.set(side * (W / 2 + 0.05), doorH * 0.4, 0);
    gate.add(sideDoor);
  });

  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW, H - doorH, D), stoneMaterial);
  lintel.position.set(0, doorH + (H - doorH) / 2, 0);
  lintel.castShadow = true;
  lintel.receiveShadow = true;
  gate.add(lintel);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(W + 1.6, 0.9, D + 1.6), stoneTrim);
  plinth.position.y = 0.45;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  gate.add(plinth);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(W + 2.2, 0.8, D + 2.2), stoneTrim);
  cornice.position.y = H + 0.4;
  cornice.castShadow = true;
  gate.add(cornice);

  for (let merlon = 0; merlon < 9; merlon += 1) {
    const block = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 1.5), stoneTrim);
    block.position.set(-W / 2 + 1.4 + merlon * ((W - 2.8) / 8), H + 1.4, 0);
    block.castShadow = true;
    gate.add(block);
  }

  // Recessed inscription panel above the doorway.
  const panel = new THREE.Mesh(new THREE.BoxGeometry(9.4, 2.9, 0.4), stoneLight);
  panel.position.set(0, doorH + 1.7, D / 2 + 0.1);
  gate.add(panel);

  const wingedSun = buildWingedSun(stoneLight, glowMaterial);
  wingedSun.position.set(0, doorH + 1.8, D / 2 + 0.35);
  gate.add(wingedSun);

  // Deep, shadowed passage behind the doorway.
  const passage = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.4), darkMaterial);
  passage.position.set(0, doorH / 2, -D / 2 - 0.1);
  gate.add(passage);

  [-1, 1].forEach((side) => {
    const lamassu = buildLamassu(stoneMaterial, stoneTrim);
    lamassu.position.set(side * (doorW / 2 + 2.9), 0.9, D / 2 - 0.4);
    lamassu.rotation.y = side * 0.06;
    gate.add(lamassu);
  });

  gate.position.set(0, 0, 0);
  scene.add(gate);

  /* -------------------------------------------------------------- columns */
  [[-16, 9], [16, 9], [-16, 26], [16, 26]].forEach(([x, z]) => {
    const column = buildColumn(columnMaterial, { height: 19 });
    column.position.set(x, 0, z);
    scene.add(column);
  });

  // Distant Apadana colonnade, hazy with depth.
  const colonnade = new THREE.Group();
  for (let row = 0; row < 5; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const post = buildColumn(distantMaterial, { height: 17, detail: false });
      post.position.set(-62 + column * 7.5, 0, -34 + row * 13);
      post.rotation.y = (row + column) * 0.2;
      colonnade.add(post);
    }
  }
  scene.add(colonnade);

  // Palace masses on the terrace, softened by the haze.
  [[-74, -26, 30, 13, 22], [72, -8, 26, 11, 20], [-46, -84, 34, 10, 20]].forEach(([x, z, w, h, d]) => {
    const mass = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), distantMaterial);
    mass.position.set(x, h / 2, z);
    mass.castShadow = true;
    mass.receiveShadow = true;
    scene.add(mass);

    for (let merlon = 0; merlon < Math.floor(w / 3); merlon += 1) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.1, 1.4), distantMaterial);
      block.position.set(x - w / 2 + 1.4 + merlon * 3, h + 0.55, z);
      scene.add(block);
    }
  });

  // Ceremonial staircase descending toward the approach.
  const staircase = buildStaircase(stoneTrim, { steps: 12, width: 30 });
  staircase.position.set(0, 0, 74);
  scene.add(staircase);

  /* ------------------------------------------------------------- mountains */
  scene.add(buildRidge({ width: 780, height: 78, color: 0x6c7f96, z: -300, y: -10, seed: 5 }));
  scene.add(buildRidge({ width: 660, height: 52, color: 0x4e6076, z: -210, y: -8, seed: 11 }));

  /* ----------------------------------------------------------------- dust */
  const dustCount = mobile ? 260 : 620;
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i += 1) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 110;
    dustPositions[i * 3 + 1] = Math.random() * 34;
    dustPositions[i * 3 + 2] = 40 - Math.random() * 150;
  }
  const dustGeometry = new THREE.BufferGeometry();
  dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dustMaterial = new THREE.PointsMaterial({
    size: mobile ? 0.34 : 0.28,
    map: dustTexture(),
    color: PALETTE.peach,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
    fog: false,
  });
  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);

  /* ---------------------------------------------------------- post effects */
  const target = new THREE.WebGLRenderTarget(1, 1, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: true,
  });
  const postScene = new THREE.Scene();
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const postMaterial = new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: target.texture },
      uProgress: { value: hero ? 0.94 : 0 },
      uTime: { value: 0 },
      uAspect: { value: 1 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform float uProgress;
      uniform float uTime;
      uniform float uAspect;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
      }

      void main() {
        vec3 color = texture2D(tDiffuse, vUv).rgb;

        float colorProgress = smoothstep(0.55, 1.0, uProgress);
        float darkProgress = 0.26 + 0.74 * smoothstep(0.2, 0.65, uProgress);
        float blackProgress = 0.55 + 0.45 * smoothstep(0.0, 0.5, uProgress);

        color *= darkProgress * blackProgress;

        float luma = dot(color, vec3(0.299, 0.587, 0.114));
        color = mix(vec3(luma), color, mix(0.32, 1.0, colorProgress));

        vec3 haze = mix(vec3(0.0247, 0.0554, 0.0987), vec3(0.222, 0.301, 0.435), colorProgress);
        color = mix(color, haze, 0.05 + 0.11 * (1.0 - colorProgress));

        vec2 centered = vUv - 0.5;
        color *= 1.0 - dot(centered, centered) * 0.9;

        color += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.05;

        color = mix(vec3(0.0185), color, smoothstep(0.0, 0.06, uProgress));

        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMaterial));

  /* ---------------------------------------------------------------- state */
  let progress = hero ? 0.94 : 0;
  let smooth = progress;
  let width = 1;
  let height = 1;
  let raf = 0;
  let running = true;
  let firstFrame = true;
  const clock = new THREE.Clock();

  function resize() {
    const rect = canvas.parentElement?.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect?.width || window.innerWidth));
    height = Math.max(1, Math.floor(rect?.height || window.innerHeight));
    renderer.setSize(width, height, false);
    target.setSize(
      Math.floor(width * renderer.getPixelRatio()),
      Math.floor(height * renderer.getPixelRatio()),
    );
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    postMaterial.uniforms.uAspect.value = camera.aspect;
  }

  function frame() {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    smooth += (progress - smooth) * Math.min(1, delta * 3.4);
    const p = hero ? 0.94 : smooth;

    const shot = hero
      ? { ...HERO_CAMERA, x: HERO_CAMERA.pos[0], y: HERO_CAMERA.pos[1], z: HERO_CAMERA.pos[2], tx: HERO_CAMERA.target[0], ty: HERO_CAMERA.target[1], tz: HERO_CAMERA.target[2] }
      : sampleCamera(p);

    const distanceScale = Math.max(1, 1 / Math.min(1, camera.aspect * 1.15));
    const driftX = Math.sin(time * 0.22) * 0.9;
    const driftY = Math.sin(time * 0.31 + 1.2) * 0.35;

    camera.position.set(
      shot.x * distanceScale + driftX,
      shot.y + driftY,
      shot.z * distanceScale,
    );
    camera.lookAt(shot.tx, shot.ty, shot.tz);
    camera.fov = shot.fov + (mobile ? 9 : 0);
    camera.updateProjectionMatrix();

    const colorProgress = smoothstep(0.55, 1, p);
    scene.fog.color.copy(new THREE.Color(PALETTE.hazeNear)).lerp(new THREE.Color(PALETTE.hazeFar), colorProgress);
    scene.fog.near = 16 + 34 * colorProgress;
    scene.fog.far = 118 + 200 * colorProgress;
    skyMaterial.uniforms.uHaze.value = 0.55 + 0.45 * colorProgress;
    skyMaterial.uniforms.uColor.value = colorProgress;
    hazeMaterial.uniforms.uStrength.value = 0.35 + 0.65 * colorProgress;

    dust.rotation.y = time * 0.01;
    dust.position.y = Math.sin(time * 0.22) * 0.5;

    postMaterial.uniforms.uProgress.value = hero ? 0.94 : smooth;
    postMaterial.uniforms.uTime.value = time;

    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCamera);

    if (firstFrame) {
      firstFrame = false;
      onReady?.();
    }
  }

  function onVisibility() {
    running = !document.hidden;
    if (running) {
      clock.getDelta();
      frame();
    } else {
      cancelAnimationFrame(raf);
    }
  }

  resize();
  renderer.shadowMap.needsUpdate = true;
  frame();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibility);

  return {
    setProgress(value) {
      progress = clamp01(value);
    },
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      running = false;
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if (material.map) material.map.dispose();
            material.dispose();
          });
        }
      });
      postMaterial.dispose();
      target.dispose();
      renderer.dispose();
    },
  };
}
