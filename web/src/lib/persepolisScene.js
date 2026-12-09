import * as THREE from 'three';

const STONE = 0xc9b99a;
const DARK = 0x050e1f;

function dotTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(233,223,201,1)');
  gradient.addColorStop(0.4, 'rgba(233,223,201,0.55)');
  gradient.addColorStop(1, 'rgba(233,223,201,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** A fluted Persepolitan column built from primitives. */
function buildColumn(material) {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 2.1), material);
  plinth.position.y = 0.175;
  group.add(plinth);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.5, 24, 1), material);
  base.position.y = 0.6;
  group.add(base);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 8.4, 24, 1), material);
  shaft.position.y = 5.05;
  group.add(shaft);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.64, 0.7, 24, 1), material);
  neck.position.y = 9.6;
  group.add(neck);

  // twin-bull capital, abstracted into two volutes
  const capital = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 1.5), material);
  capital.position.y = 10.2;
  group.add(capital);

  [-0.8, 0.8].forEach((x) => {
    const volute = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.11, 8, 20, Math.PI * 1.6), material);
    volute.position.set(x, 10.6, 0);
    volute.rotation.z = x > 0 ? Math.PI * 0.15 : Math.PI * 0.85;
    group.add(volute);
  });

  const abacus = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.32, 1.9), material);
  abacus.position.y = 10.9;
  group.add(abacus);

  return group;
}

function buildStairs(material) {
  const group = new THREE.Group();
  for (let i = 0; i < 9; i += 1) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(9, 0.34, 1.2), material);
    step.position.set(0, 0.17 + i * 0.34, -i * 1.2);
    group.add(step);
  }
  return group;
}

export function createPersepolisScene(canvas, { onFail } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: window.devicePixelRatio < 2,
      powerPreference: 'high-performance',
      alpha: false,
    });
  } catch {
    onFail?.('webgl');
    return null;
  }

  const mobile = window.matchMedia('(max-width: 767px)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.6 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(DARK);
  scene.fog = new THREE.FogExp2(DARK, 0.014);

  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 500);
  camera.position.set(0, 2.6, 30);

  /* -------------------------------------------------------------- lights */
  scene.add(new THREE.HemisphereLight(0x2b4e8c, 0x050e1f, 0.85));

  const key = new THREE.DirectionalLight(0xffd7a0, 2.1);
  key.position.set(14, 22, 6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x6f8fc4, 0.75);
  rim.position.set(-16, 10, -20);
  scene.add(rim);

  const glow = new THREE.PointLight(0xc9a227, 90, 70, 2);
  glow.position.set(0, 7, -42);
  scene.add(glow);

  /* --------------------------------------------------------------- stone */
  const stone = new THREE.MeshStandardMaterial({
    color: STONE, roughness: 0.82, metalness: 0.04, flatShading: true,
  });
  const darkStone = new THREE.MeshStandardMaterial({
    color: 0x8a7d64, roughness: 0.9, metalness: 0.03, flatShading: true,
  });

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(500, 500),
    new THREE.MeshStandardMaterial({ color: 0x071227, roughness: 0.96, metalness: 0 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  scene.add(ground);

  const platform = new THREE.Mesh(new THREE.BoxGeometry(46, 0.9, 140), darkStone);
  platform.position.set(0, 0.35, -34);
  scene.add(platform);

  // two colonnades flanking the walkway
  const rows = [8, -4, -16, -28, -40, -52, -64];
  rows.forEach((z, index) => {
    [-8.5, 8.5].forEach((x) => {
      const column = buildColumn(stone);
      column.position.set(x, 0.8, z);
      column.rotation.y = (index % 2 === 0 ? 1 : -1) * 0.02;
      scene.add(column);
    });
  });

  // stairway to the gate, set back from the axis
  const stairs = buildStairs(stone);
  stairs.position.set(-15, 0.8, -18);
  stairs.rotation.y = Math.PI / 2.1;
  scene.add(stairs);

  // far gate
  const gate = new THREE.Group();
  const gatePillarGeo = new THREE.BoxGeometry(3.4, 17, 3.4);
  [-4.6, 4.6].forEach((x) => {
    const pillar = new THREE.Mesh(gatePillarGeo, stone);
    pillar.position.set(x, 9, 0);
    gate.add(pillar);
  });
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(13.4, 1.5, 4.2), stone);
  lintel.position.y = 17.4;
  gate.add(lintel);
  const disc = new THREE.Mesh(
    new THREE.TorusGeometry(1.5, 0.16, 8, 40),
    new THREE.MeshStandardMaterial({ color: 0xc9a227, emissive: 0x7a5c12, emissiveIntensity: 0.8, roughness: 0.5 }),
  );
  disc.position.y = 14.4;
  gate.add(disc);
  [-3.1, 3.1].forEach((x) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 0.5), stone);
    wing.position.set(x, 14.4, 0);
    wing.rotation.z = x > 0 ? 0.16 : -0.16;
    gate.add(wing);
  });
  gate.position.set(0, 0.8, -80);
  scene.add(gate);

  // distant ridge line
  const ridgeMaterial = new THREE.MeshBasicMaterial({ color: 0x0a1830 });
  for (let i = 0; i < 9; i += 1) {
    const height = 26 + ((i * 37) % 34);
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(38 + (i % 3) * 12, height, 4), ridgeMaterial);
    ridge.position.set(-160 + i * 40, height / 2 - 6, -190 - (i % 3) * 30);
    ridge.rotation.y = Math.PI / 4;
    scene.add(ridge);
  }

  /* -------------------------------------------------- future-light rings */
  const futureGroup = new THREE.Group();
  const futureMaterial = new THREE.MeshBasicMaterial({
    color: 0xd9b75a, transparent: true, opacity: 0, side: THREE.DoubleSide,
  });
  const rings = [];
  for (let i = 0; i < 5; i += 1) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.4 + i * 0.9, 0.035, 6, 60), futureMaterial.clone());
    ring.position.set(0, 6 + (i % 2) * 1.6, -46 - i * 6);
    ring.rotation.x = Math.PI / 2.2;
    futureGroup.add(ring);
    rings.push(ring);
  }
  scene.add(futureGroup);

  /* ------------------------------------------------------------- particles */
  const count = mobile ? 420 : 900;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 60;
    positions[i * 3 + 1] = Math.random() * 22;
    positions[i * 3 + 2] = 20 - Math.random() * 110;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particleMat = new THREE.PointsMaterial({
    size: mobile ? 0.16 : 0.13,
    map: dotTexture(),
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: 0xe9dfc9,
  });
  const dust = new THREE.Points(particleGeo, particleMat);
  scene.add(dust);

  /* ---------------------------------------------------------------- state */
  let progress = 0;
  let smooth = 0;
  let raf = 0;
  let width = 0;
  let height = 0;
  let running = true;
  const clock = new THREE.Clock();

  function resize() {
    const rect = canvas.parentElement?.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect?.width || window.innerWidth));
    height = Math.max(1, Math.floor(rect?.height || window.innerHeight));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function render() {
    if (!running) return;
    raf = requestAnimationFrame(render);
    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    smooth += (progress - smooth) * Math.min(1, delta * 3.2);

    const p = smooth;
    camera.position.z = 30 - p * 96;
    camera.position.x = Math.sin(p * Math.PI * 1.6) * 1.7;
    camera.position.y = 2.6 + Math.sin(p * Math.PI) * 2.4;
    camera.lookAt(0, 3.2 + p * 5.5, camera.position.z - 16);

    dust.rotation.y = time * 0.012;
    dust.position.y = Math.sin(time * 0.25) * 0.35;

    const futureOpacity = Math.max(0, Math.min(1, (p - 0.56) / 0.26));
    rings.forEach((ring, index) => {
      ring.material.opacity = futureOpacity * (0.35 + index * 0.08);
      ring.rotation.z = time * 0.12 * (index % 2 === 0 ? 1 : -1);
      ring.position.y = 6 + (index % 2) * 1.6 + Math.sin(time * 0.6 + index) * 0.35;
    });
    glow.intensity = 90 * (1 - futureOpacity * 0.45);

    renderer.render(scene, camera);
  }

  function onVisibility() {
    running = !document.hidden;
    if (running) {
      clock.getDelta();
      render();
    } else {
      cancelAnimationFrame(raf);
    }
  }

  resize();
  render();
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibility);

  return {
    setProgress(value) { progress = Math.max(0, Math.min(1, value)); },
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
      renderer.dispose();
    },
  };
}
