import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Coordinate helper: Blender (x, y, z) -> Three.js (x, z, -y)
const b2t = (bx, by, bz = 0) => new THREE.Vector3(bx, bz, -by);

const LANDMARKS = {
  teitan: {
    name: '帝丹小学校',
    tag: '米花町立小學',
    desc: '柯南、灰原哀與少年偵探團上課的學校。紅磚校門旁盛開櫻花，操場設有鞦韆、單槓與百葉箱，校舍大時鐘正指著放學時刻 4:10。',
    walkPos: b2t(-34.5, 2.2, 1.72),
    lookAt: b2t(-35.0, 15.0, 4.8),
    orbitPos: b2t(-29.0, -5.5, 5.2),
    orbitTarget: b2t(-35.0, 14.5, 4.5),
    mapXY: [-35.0, 15.0],
    color: '#60a5fa',
  },
  kudo: {
    name: '工藤新一的家（米花町 2-21）',
    tag: '歐式推理洋館',
    desc: '工藤優作與有希子留下的寬敞歐式豪宅。敞開的紅磚鍛鐵大門可步入前院，透過拱窗可見著名的雙層福爾摩斯書庫書架。',
    walkPos: b2t(-15.5, 1.8, 1.72),
    lookAt: b2t(-15.5, 13.0, 4.0),
    orbitPos: b2t(-9.5, -6.8, 4.8),
    orbitTarget: b2t(-15.5, 13.0, 4.0),
    mapXY: [-15.5, 13.5],
    color: '#93c5fd',
  },
  agasa: {
    name: '阿笠博士的家（米花町 2-22）',
    tag: '天才發明家基地',
    desc: '緊鄰工藤宅的圓頂拱形住宅。車道停放經典黃色金龜車（新宿 500 ひ 16-4），前廊與車庫旁擺放著柯南滑板、足球與蝴蝶結變聲器工作台！',
    walkPos: b2t(1.2, 1.6, 1.72),
    lookAt: b2t(0.5, 11.2, 3.2),
    orbitPos: b2t(5.4, -4.5, 3.8),
    orbitTarget: b2t(-0.2, 11.2, 3.2),
    mapXY: [0.0, 12.0],
    color: '#facc15',
  },
  mouri: {
    name: '毛利偵探事務所 & 喫茶ポアロ',
    tag: '米花町 5 丁目街角',
    desc: '1 樓是安室透掌廚的波洛咖啡廳（招牌火腿三明治），2 樓大窗印著「毛利探偵事務所」，3 樓陽台還晾著小蘭洗好的衣服！',
    walkPos: b2t(14.5, -1.2, 1.72),
    lookAt: b2t(17.6, 5.2, 4.2),
    orbitPos: b2t(11.2, -6.5, 4.2),
    orbitTarget: b2t(17.6, 5.5, 4.6),
    mapXY: [17.6, 8.8],
    color: '#4ade80',
  },
  dept: {
    name: '米花百貨（米花デパート）',
    tag: '商業區地標大樓',
    desc: '五層樓現代石材與香檳金玻璃帷幕百貨，頂樓聳立著發光巨型藍底「米花デパート」看板，入夜後成為米花大通最亮眼的地標。',
    walkPos: b2t(36.0, -2.0, 1.72),
    lookAt: b2t(40.5, 8.5, 8.5),
    orbitPos: b2t(29.5, -9.0, 7.5),
    orbitTarget: b2t(40.5, 9.5, 9.2),
    mapXY: [40.5, 11.0],
    color: '#f87171',
  },
  park: {
    name: '米花櫻花小公園',
    tag: '街角休憩區',
    desc: '位於米花大通南側的溫馨小公園，盛開櫻花樹下散落著粉紅花瓣，一旁設有東都巴士「米花町」站牌與長椅。',
    walkPos: b2t(-3.8, -6.2, 1.72),
    lookAt: b2t(0.5, 8.0, 3.5),
    orbitPos: b2t(-1.0, -26.5, 13.0),
    orbitTarget: b2t(0.8, 9.5, 4.0),
    mapXY: [-4.5, -10.5],
    color: '#f9a8d4',
  },
};

// 5 Interactive Conan Discovery Clues in Blender coordinates (converted to Three.js)
const CLUES = [
  {
    id: 'kudo_library',
    title: '工藤書庫的福爾摩斯全集',
    desc: '透過歐式拱窗往內看，整面桃花心木書架排滿工藤優作珍藏的推理小說，這正是新一推理熱情的起點！',
    pos: b2t(-15.5, 7.4, 1.35),
  },
  {
    id: 'agasa_gadgets',
    title: '阿笠博士的秘密發明工作台',
    desc: '黃色金龜車旁擺著發光化學試瓶、蝴蝶結變聲器原型、柯南的太陽能渦輪滑板與黑白足球，屋頂煙囪似乎剛發生小爆炸！',
    pos: b2t(1.4, 8.3, 1.35),
  },
  {
    id: 'poirot_sandwich',
    title: '波洛咖啡廳・安室特製火腿三明治',
    desc: '綠白條紋遮雨棚下的黑板寫著「安室特製ハムサンド ¥650」，透過大片落地窗能看見溫馨的咖啡吧台與吊燈。',
    pos: b2t(15.6, 3.1, 1.35),
  },
  {
    id: 'teitan_clock',
    title: '帝丹小學・放學時刻 4:10',
    desc: '少年偵探團正準備放學回家！操場上的鞦韆、單槓與白色百葉箱都完好保留著經典的日式校園風景。',
    pos: b2t(-35.0, 9.6, 1.35),
  },
  {
    id: 'beika_dept_plaza',
    title: '米花百貨・商店街地標',
    desc: '五層樓米花デパート與隔壁米花書房、發光飲料自動販賣機連成熱鬧的米花町商業街區，試著切換成🌙藍調夜景看看！',
    pos: b2t(39.8, 2.5, 1.35),
  },
];

// Simple solid building collision AABBs in Blender X/Y bounds so players stay on streets/yards/playgrounds
const COLLIDERS = [
  // Kudo Mansion body (garden & open gate remain walkable!)
  { minX: -22.2, maxX: -9.1, minY: 9.2, maxY: 19.4 },
  // Agasa House body (driveway & front lawn remain walkable!)
  { minX: -6.2, maxX: 5.9, minY: 10.6, maxY: 18.2 },
  // Mouri Detective Agency building
  { minX: 13.4, maxX: 21.8, minY: 4.3, maxY: 14.0 },
  // Beika Books
  { minX: 23.7, maxX: 31.9, minY: 4.6, maxY: 13.8 },
  // Beika Department Store
  { minX: 32.8, maxX: 48.2, minY: 4.4, maxY: 18.0 },
  // Teitan Elementary School building (playground Y=4.5..13.5 is walkable!)
  { minX: -44.0, maxX: -26.0, minY: 13.7, maxY: 21.6 },
  // South flank houses
  { minX: -30.2, maxX: -20.0, minY: -17.5, maxY: -8.8 },
  { minX: 20.6, maxX: 30.5, minY: -17.5, maxY: -8.8 },
  { minX: 31.5, maxX: 40.5, minY: -17.3, maxY: -8.8 },
  // Agasa Beetle car collision
  { minX: 2.3, maxX: 4.4, minY: 5.2, maxY: 9.5 },
];

const WORLD_BOUNDS = { minX: -48, maxX: 52, minY: -18, maxY: 34 };

// ============================================================================
// THREE.JS SCENE SETUP
// ============================================================================
const canvas = document.getElementById('sceneCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.88;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xc4d8ee, 0.0038);

const initFov = window.innerWidth / window.innerHeight < 0.85 ? 68 : 56;
const camera = new THREE.PerspectiveCamera(initFov, window.innerWidth / window.innerHeight, 0.12, 420);

// Sky gradient dome shader (anime azure sky + soft procedural clouds / night stars)
const skyUniforms = {
  topColor: { value: new THREE.Color(0x458be0) },
  midColor: { value: new THREE.Color(0x96d0fa) },
  bottomColor: { value: new THREE.Color(0xf6ecdc) },
  cloudColor: { value: new THREE.Color(0xffffff) },
  cloudStrength: { value: 0.55 },
  starStrength: { value: 0.0 },
};
const skyGeo = new THREE.SphereGeometry(260, 28, 18);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: skyUniforms,
  vertexShader: `
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorldPos = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 topColor;
    uniform vec3 midColor;
    uniform vec3 bottomColor;
    uniform vec3 cloudColor;
    uniform float cloudStrength;
    uniform float starStrength;
    varying vec3 vWorldPos;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = p * 2.02 + vec2(17.3, 9.2);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      vec3 dir = normalize(vWorldPos);
      float h = dir.y;
      vec3 col = h > 0.0
        ? mix(midColor, topColor, pow(clamp(h, 0.0, 1.0), 0.58))
        : mix(midColor, bottomColor, clamp(-h * 4.0, 0.0, 1.0));
      col = mix(bottomColor, col, smoothstep(-0.04, 0.16, h));

      if (h > 0.06 && cloudStrength > 0.01) {
        vec2 uv = dir.xz / (h + 0.28) * 1.15;
        float c = fbm(uv + vec2(2.4, -1.7));
        float mask = smoothstep(0.54, 0.78, c) * smoothstep(0.06, 0.24, h) * (1.0 - smoothstep(0.65, 0.96, h));
        col = mix(col, cloudColor, mask * cloudStrength);
      }
      if (h > 0.08 && starStrength > 0.01) {
        vec2 suv = floor((dir.xz / (h + 0.35)) * 180.0);
        float st = step(0.9965, hash(suv)) * smoothstep(0.08, 0.35, h);
        col += vec3(0.85, 0.92, 1.0) * st * starStrength;
      }
      gl_FragColor = vec4(col, 1.0);
    }
  `,
});
const skyMesh = new THREE.Mesh(skyGeo, skyMat);
scene.add(skyMesh);

// Build a soft procedural PMREM sky environment map so glossy paint, chrome & glass look rich!
const pmremGen = new THREE.PMREMGenerator(renderer);
let envRenderTarget = null;
function updateSkyEnvironment() {
  const envScene = new THREE.Scene();
  const envDome = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), skyMat);
  envScene.add(envDome);
  if (envRenderTarget) envRenderTarget.dispose();
  envRenderTarget = pmremGen.fromScene(envScene, 0.04);
  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = 0.55;
}

// Lighting Rig (calibrated for rich color saturation and crisp architectural shadows)
const hemiLight = new THREE.HemisphereLight(0xcfe4ff, 0x4f463c, 0.68);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff0d4, 1.85);
sunLight.position.set(-48, 38, 42);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 175;
sunLight.shadow.camera.left = -60;
sunLight.shadow.camera.right = 60;
sunLight.shadow.camera.top = 50;
sunLight.shadow.camera.bottom = -50;
sunLight.shadow.bias = -0.0003;
sunLight.shadow.normalBias = 0.04;
scene.add(sunLight);

// Night Accent Lights Group (toggled dynamically in Sunset & Night modes)
const nightLightGroup = new THREE.Group();
const nightPointSpecs = [
  [-35.0, 2.2, 6.2, 0xffd28c, 22, 24],
  [-25.0, 1.2, 6.2, 0xffd28c, 20, 24],
  [-15.5, 4.2, 3.6, 0xffc670, 18, 18],
  [-6.3, 1.2, 6.2, 0xffd28c, 22, 24],
  [3.4, 5.2, 1.3, 0xfff3c4, 16, 14],
  [13.2, 1.2, 6.2, 0xffd28c, 24, 24],
  [16.8, 3.4, 2.8, 0xffbe64, 22, 16],
  [22.6, 3.8, 1.6, 0xbde8ff, 12, 12],
  [40.5, 3.0, 14.0, 0xffd48a, 34, 34],
];
for (const [bx, by, bz, colHex, intensity, dist] of nightPointSpecs) {
  const pt = new THREE.PointLight(colHex, intensity, dist, 1.6);
  pt.position.copy(b2t(bx, by, bz));
  nightLightGroup.add(pt);
}
nightLightGroup.visible = false;
scene.add(nightLightGroup);

// OrbitControls for Bird's-Eye Mode
const orbitControls = new OrbitControls(camera, renderer.domElement);
orbitControls.enableDamping = true;
orbitControls.dampingFactor = 0.07;
orbitControls.maxPolarAngle = Math.PI * 0.485;
orbitControls.minDistance = 4;
orbitControls.maxDistance = 125;
orbitControls.enabled = false;

// ============================================================================
// CLUE MARKERS (Floating Glowing Diamonds)
// ============================================================================
const clueMeshes = [];
const discoveredClues = new Set();
const clueGeo = new THREE.OctahedronGeometry(0.34, 0);
const clueRingGeo = new THREE.RingGeometry(0.45, 0.56, 24);

CLUES.forEach((clue) => {
  const g = new THREE.Group();
  g.position.copy(clue.pos);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf6cf65,
    emissive: 0xe69f22,
    emissiveIntensity: 1.4,
    roughness: 0.25,
    metalness: 0.65,
  });
  const gem = new THREE.Mesh(clueGeo, mat);
  gem.userData.clueId = clue.id;
  g.add(gem);

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffe494,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.75,
  });
  const ring = new THREE.Mesh(clueRingGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -1.1;
  g.add(ring);

  scene.add(g);
  clueMeshes.push({ group: g, gem, mat, ring, clue });
});

// ============================================================================
// LOAD BEIKA TOWN GLB MODEL
// ============================================================================
const emissiveMaterials = [];
const loadingScreen = document.getElementById('loadingScreen');
const progressBar = document.getElementById('progressBar');
const loadingPct = document.getElementById('loadingPct');
const loadingText = document.getElementById('loadingText');

const loader = new GLTFLoader();
loader.load(
  './models/beika_town.glb?v=4',
  (gltf) => {
    const root = gltf.scene;
    root.traverse((child) => {
      if (!child.isMesh) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      let isTranslucentGlass = false;
      mats.forEach((m) => {
        if (!m) return;
        const name = (m.name || '').toLowerCase();

        // Improve texture sharpness at oblique angles (asphalt, brick, signs)
        if (m.map) {
          m.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        }

        // Translucent architectural & car glass so Cafe Poirot & Kudo Library interiors shine cleanly
        if (name.includes('arch_glass') || name.includes('car_glass')) {
          isTranslucentGlass = true;
          m.transparent = true;
          m.opacity = name.includes('car_glass') ? 0.38 : 0.22;
          m.roughness = 0.08;
          m.metalness = 0.15;
          m.depthWrite = false;
          m.side = THREE.DoubleSide;
          return;
        }

        // Alpha-transparent signs & decals (prevent dark fringe & keep readable from both sides)
        if (
          name.includes('mouri_windowsign') ||
          name.includes('stopsign') ||
          name.includes('busstop') ||
          name.includes('roadtomare') ||
          name.includes('school_clock') ||
          name.includes('postsym')
        ) {
          m.transparent = true;
          m.alphaTest = 0.08;
          m.side = THREE.DoubleSide;
        }

        // Identify glowing signs, lanterns, bookshelves & windows for dynamic Night Mode glow
        if (
          name.includes('glow') ||
          name.includes('light') ||
          name.includes('sign') ||
          name.includes('vend') ||
          name.includes('bookshelf') ||
          name.includes('beikadept') ||
          name.includes('poirot_sign') ||
          name.includes('teitan_banner') ||
          name.includes('clock') ||
          name.includes('beikabooks')
        ) {
          const baseEm = m.emissiveIntensity || 0.30;
          if (!m.emissive || m.emissive.getHex() === 0) {
            m.emissive = new THREE.Color(0xfff0d0);
          }
          if (m.map && !m.emissiveMap) {
            m.emissiveMap = m.map;
          }
          emissiveMaterials.push({ mat: m, dayIntensity: baseEm, isSign: !name.includes('glow') && !name.includes('light') });
        }
      });
      child.castShadow = !isTranslucentGlass;
      child.receiveShadow = true;
    });
    scene.add(root);

    // Place player at the iconic Beika hero view (responsive for desktop & mobile portrait!)
    if (window.innerWidth / window.innerHeight < 0.85) {
      setCameraLook(b2t(12.2, -6.8, 1.82), b2t(17.4, 5.4, 4.3));
    } else {
      setCameraLook(b2t(9.6, -6.2, 1.82), b2t(14.0, 6.2, 4.0));
    }
    setTimeOfDay('day');

    progressBar.style.width = '100%';
    loadingPct.textContent = '100%';
    setTimeout(() => {
      loadingScreen.classList.add('fade-out');
      setTimeout(() => loadingScreen.classList.add('hidden'), 460);
    }, 180);
  },
  (xhr) => {
    if (xhr.total > 0) {
      const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
      progressBar.style.width = `${pct}%`;
      loadingPct.textContent = `${pct}%`;
    } else {
      loadingText.textContent = `正在載入米花町模型（${(xhr.loaded / 1048576).toFixed(1)} MB）…`;
    }
  },
  (err) => {
    console.error('GLB Load Error:', err);
    loadingText.textContent = '載入 3D 場景失敗，請重新整理頁面。';
  }
);

// ============================================================================
// WALKING / EXPLORATION CONTROLLER (Desktop WASD + Drag/PointerLock + Mobile Joystick)
// ============================================================================
let viewMode = 'walk'; // 'walk' | 'orbit'
const playerPos = b2t(1.2, 1.6, 1.72);
let yaw = 0;
let pitch = 0;
let velY = 0;
let onGround = true;

const keys = new Set();
let isDragging = false;
let lastPtrX = 0;
let lastPtrY = 0;
let joyVec = { x: 0, y: 0 };

// Smooth camera fly animation state
let flyAnim = null;

function setCameraLook(pos, target) {
  playerPos.copy(pos);
  camera.position.copy(pos);
  const dir = new THREE.Vector3().subVectors(target, pos).normalize();
  yaw = Math.atan2(-dir.x, -dir.z);
  pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.85, 0.85));
  applyWalkCamera();
}

function applyWalkCamera() {
  camera.position.copy(playerPos);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
  camera.rotation.z = 0;
}

function getGroundHeight(tx, tz) {
  const by = -tz;
  // Sidewalks & residential plots sit at y = 0.16m; asphalt street sits at y = 0.0m
  if (by > 1.5 || by < -5.5) return 0.16;
  return 0.0;
}

function collides(nx, nz) {
  const by = -nz;
  if (nx < WORLD_BOUNDS.minX || nx > WORLD_BOUNDS.maxX || by < WORLD_BOUNDS.minY || by > WORLD_BOUNDS.maxY) {
    return true;
  }
  const pad = 0.42;
  for (const c of COLLIDERS) {
    if (nx > c.minX - pad && nx < c.maxX + pad && by > c.minY - pad && by < c.maxY + pad) {
      return true;
    }
  }
  return false;
}

// Keyboard listeners
window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyE' && activeNearClue) {
    collectClue(activeNearClue);
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));

// Mouse drag & Pointer Lock look in Walk mode
const crosshair = document.getElementById('crosshair');
const btnPointerLock = document.getElementById('btnPointerLock');

btnPointerLock.addEventListener('click', () => {
  if (viewMode !== 'walk') setViewMode('walk');
  canvas.requestPointerLock?.();
});

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas;
  crosshair.classList.toggle('hidden', !locked);
  btnPointerLock.textContent = locked ? '🔓 ESC 解除' : '🎯 鎖定視角';
});

canvas.addEventListener('pointerdown', (e) => {
  if (viewMode !== 'walk') return;
  if (document.pointerLockElement === canvas) return;
  isDragging = true;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (viewMode !== 'walk') return;
  if (document.pointerLockElement === canvas) {
    yaw -= e.movementX * 0.0022;
    pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.0022, -1.15, 1.15);
    return;
  }
  if (!isDragging) return;
  const dx = e.clientX - lastPtrX;
  const dy = e.clientY - lastPtrY;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
  yaw -= dx * 0.0045;
  pitch = THREE.MathUtils.clamp(pitch - dy * 0.004, -1.15, 1.15);
});

window.addEventListener('pointerup', () => {
  isDragging = false;
});

// Click directly on a 3D Clue Diamond to inspect it
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downPos = { x: 0, y: 0 };
canvas.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});
canvas.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 8) return;
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(clueMeshes.map((c) => c.gem), false);
  if (hits.length > 0) {
    const id = hits[0].object.userData.clueId;
    const found = CLUES.find((c) => c.id === id);
    if (found) collectClue(found);
  }
});

// Mobile Virtual Joystick Setup
const joystickZone = document.getElementById('joystickZone');
const joystickBase = document.getElementById('joystickBase');
const joystickKnob = document.getElementById('joystickKnob');
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
if (isTouchDevice) {
  joystickZone.classList.remove('hidden');
}

let joyPointerId = null;
const maxJoyR = 36;
joystickBase.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  joyPointerId = e.pointerId;
  joystickBase.setPointerCapture(e.pointerId);
  updateJoystick(e);
});
joystickBase.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  e.stopPropagation();
  updateJoystick(e);
});
function resetJoystick(e) {
  if (e.pointerId !== joyPointerId) return;
  joyPointerId = null;
  joyVec = { x: 0, y: 0 };
  joystickKnob.style.transform = 'translate(0px, 0px)';
}
joystickBase.addEventListener('pointerup', resetJoystick);
joystickBase.addEventListener('pointercancel', resetJoystick);

function updateJoystick(e) {
  const rect = joystickBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = e.clientX - cx;
  let dy = e.clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxJoyR) {
    dx = (dx / dist) * maxJoyR;
    dy = (dy / dist) * maxJoyR;
  }
  joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  joyVec.x = dx / maxJoyR;
  joyVec.y = dy / maxJoyR;
}

// ============================================================================
// UI CONTROLS: MODE, TIME OF DAY, TELEPORT, CLUES, MINI-MAP, PWA INSTALL
// ============================================================================
const btnWalk = document.getElementById('btnWalk');
const btnOrbit = document.getElementById('btnOrbit');
const btnDay = document.getElementById('btnDay');
const btnSunset = document.getElementById('btnSunset');
const btnNight = document.getElementById('btnNight');
const infoCard = document.getElementById('infoCard');
const infoTag = document.getElementById('infoTag');
const infoTitle = document.getElementById('infoTitle');
const infoDesc = document.getElementById('infoDesc');
const cluePrompt = document.getElementById('cluePrompt');
const cluePromptText = document.getElementById('cluePromptText');
const badgeCount = document.getElementById('badgeCount');

function showInfo(tag, title, desc) {
  infoTag.textContent = tag;
  infoTitle.textContent = title;
  infoDesc.textContent = desc;
  infoCard.classList.remove('hidden');
}

document.getElementById('infoClose').onclick = () => infoCard.classList.add('hidden');

function setViewMode(mode) {
  viewMode = mode;
  btnWalk.classList.toggle('active', mode === 'walk');
  btnOrbit.classList.toggle('active', mode === 'orbit');
  if (mode === 'orbit') {
    if (document.pointerLockElement === canvas) document.exitPointerLock?.();
    orbitControls.enabled = true;
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
    orbitControls.target.copy(playerPos).addScaledVector(forward, 10);
    orbitControls.target.y = Math.max(1.5, orbitControls.target.y);
    camera.position.set(playerPos.x, Math.max(11, playerPos.y + 9), playerPos.z + 18);
    orbitControls.update();
    if (isTouchDevice) joystickZone.classList.add('hidden');
  } else {
    orbitControls.enabled = false;
    applyWalkCamera();
    if (isTouchDevice) joystickZone.classList.remove('hidden');
  }
}

btnWalk.onclick = () => setViewMode('walk');
btnOrbit.onclick = () => setViewMode('orbit');

function setTimeOfDay(preset) {
  [btnDay, btnSunset, btnNight].forEach((b) => b.classList.remove('active'));
  if (preset === 'day') {
    btnDay.classList.add('active');
    skyUniforms.topColor.value.setHex(0x458be0);
    skyUniforms.midColor.value.setHex(0x96d0fa);
    skyUniforms.bottomColor.value.setHex(0xf6ecdc);
    skyUniforms.cloudColor.value.setHex(0xffffff);
    skyUniforms.cloudStrength.value = 0.58;
    skyUniforms.starStrength.value = 0.0;
    scene.fog.color.setHex(0xd4e5f5);
    scene.fog.density = 0.0028;
    hemiLight.color.setHex(0xd6eaff);
    hemiLight.groundColor.setHex(0x5a5045);
    hemiLight.intensity = 0.72;
    sunLight.color.setHex(0xfff2da);
    sunLight.intensity = 1.9;
    sunLight.position.set(-48, 38, 42);
    renderer.toneMappingExposure = 0.90;
    nightLightGroup.visible = false;
    emissiveMaterials.forEach(({ mat, dayIntensity }) => {
      mat.emissiveIntensity = Math.min(dayIntensity, 0.35);
    });
  } else if (preset === 'sunset') {
    btnSunset.classList.add('active');
    skyUniforms.topColor.value.setHex(0x283268);
    skyUniforms.midColor.value.setHex(0xc9684c);
    skyUniforms.bottomColor.value.setHex(0xf6b264);
    skyUniforms.cloudColor.value.setHex(0xffcfa0);
    skyUniforms.cloudStrength.value = 0.48;
    skyUniforms.starStrength.value = 0.15;
    scene.fog.color.setHex(0xc97e60);
    scene.fog.density = 0.0045;
    hemiLight.color.setHex(0xffc394);
    hemiLight.groundColor.setHex(0x3e2c36);
    hemiLight.intensity = 0.58;
    sunLight.color.setHex(0xff9448);
    sunLight.intensity = 1.75;
    sunLight.position.set(-64, 14, 34);
    renderer.toneMappingExposure = 0.92;
    nightLightGroup.visible = true;
    nightLightGroup.children.forEach((l) => (l.intensity = 11));
    emissiveMaterials.forEach(({ mat, isSign }) => {
      mat.emissiveIntensity = isSign ? 0.85 : 1.25;
    });
  } else {
    btnNight.classList.add('active');
    skyUniforms.topColor.value.setHex(0x071026);
    skyUniforms.midColor.value.setHex(0x13244a);
    skyUniforms.bottomColor.value.setHex(0x262442);
    skyUniforms.cloudColor.value.setHex(0x283b66);
    skyUniforms.cloudStrength.value = 0.12;
    skyUniforms.starStrength.value = 0.9;
    scene.fog.color.setHex(0x101a32);
    scene.fog.density = 0.0054;
    hemiLight.color.setHex(0x4e6ba8);
    hemiLight.groundColor.setHex(0x1a1c2b);
    hemiLight.intensity = 0.38;
    sunLight.color.setHex(0x7aa4ff);
    sunLight.intensity = 0.42;
    sunLight.position.set(34, 42, 28);
    renderer.toneMappingExposure = 1.05;
    nightLightGroup.visible = true;
    nightLightGroup.children.forEach((l, i) => (l.intensity = nightPointSpecs[i][4]));
    emissiveMaterials.forEach(({ mat, isSign }) => {
      mat.emissiveIntensity = isSign ? 1.35 : 2.15;
    });
  }
  updateSkyEnvironment();
  renderer.shadowMap.needsUpdate = true;
}

btnDay.onclick = () => setTimeOfDay('day');
btnSunset.onclick = () => setTimeOfDay('sunset');
btnNight.onclick = () => setTimeOfDay('night');

// Landmark Teleportation
const dockBtns = Array.from(document.querySelectorAll('.dock-btn'));
function teleportTo(key, showCard = true) {
  const lm = LANDMARKS[key];
  if (!lm) return;
  dockBtns.forEach((b) => b.classList.toggle('active', b.dataset.spot === key));
  if (viewMode === 'walk') {
    const startPos = playerPos.clone();
    const endPos = lm.walkPos.clone();
    const dir = new THREE.Vector3().subVectors(lm.lookAt, endPos).normalize();
    const endYaw = Math.atan2(-dir.x, -dir.z);
    const endPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.85, 0.85));
    flyAnim = { t: 0, duration: 0.65, startPos, endPos, startYaw: yaw, endYaw, startPitch: pitch, endPitch };
  } else {
    camera.position.copy(lm.orbitPos);
    orbitControls.target.copy(lm.orbitTarget);
    orbitControls.update();
  }
  if (showCard) {
    showInfo(lm.tag, lm.name, lm.desc);
  }
}

dockBtns.forEach((btn) => {
  btn.addEventListener('click', () => teleportTo(btn.dataset.spot, true));
});

// Clue Discovery Collection
let activeNearClue = null;
function collectClue(clue) {
  const already = discoveredClues.has(clue.id);
  discoveredClues.add(clue.id);
  badgeCount.textContent = `🔍 ${discoveredClues.size} / ${CLUES.length}`;
  const entry = clueMeshes.find((c) => c.clue.id === clue.id);
  if (entry) {
    entry.mat.color.setHex(0x4ade80);
    entry.mat.emissive.setHex(0x16a34a);
  }
  if (discoveredClues.size === CLUES.length && !already) {
    showInfo('🎉 米花町名偵探達成！', `已收集全部 5 枚彩蛋 — ${clue.title}`, `${clue.desc} 恭喜您走遍整座米花町並找出所有隱藏細節！`);
  } else {
    showInfo(already ? '已收集彩蛋' : '✨ 發現偵探彩蛋！', clue.title, clue.desc);
  }
}

cluePrompt.addEventListener('click', () => {
  if (activeNearClue) collectClue(activeNearClue);
});

// Help Modal
const helpModal = document.getElementById('helpModal');
document.getElementById('btnHelp').onclick = () => helpModal.classList.remove('hidden');
document.getElementById('helpClose').onclick = () => helpModal.classList.add('hidden');
document.getElementById('helpOk').onclick = () => helpModal.classList.add('hidden');

// Service Worker & Install Prompt
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW register skipped:', err));
  });
}

let deferredPrompt = null;
const btnInstall = document.getElementById('btnInstall');
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  btnInstall.classList.remove('hidden');
});
btnInstall.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  btnInstall.classList.add('hidden');
});

// ============================================================================
// MINI-MAP RENDERER
// ============================================================================
const miniCanvas = document.getElementById('minimap');
const mctx = miniCanvas.getContext('2d');

function drawMinimap() {
  const W = miniCanvas.width;
  const H = miniCanvas.height;
  mctx.clearRect(0, 0, W, H);

  const mapX = (bx) => ((bx + 50) / 104) * W;
  const mapY = (by) => ((32 - by) / 50) * H;

  // Roads
  mctx.fillStyle = '#334155';
  mctx.fillRect(0, mapY(1.5), W, mapY(-5.5) - mapY(1.5));
  mctx.fillRect(mapX(7.2), mapY(32), mapX(12.2) - mapX(7.2), mapY(1.5) - mapY(32));

  // Landmark dots
  Object.values(LANDMARKS).forEach((lm) => {
    const x = mapX(lm.mapXY[0]);
    const y = mapY(lm.mapXY[1]);
    mctx.fillStyle = lm.color;
    mctx.beginPath();
    mctx.arc(x, y, 4.2, 0, Math.PI * 2);
    mctx.fill();
  });

  // Player position & direction arrow
  const px = viewMode === 'walk' ? playerPos.x : orbitControls.target.x;
  const py = -(viewMode === 'walk' ? playerPos.z : orbitControls.target.z);
  const mx = THREE.MathUtils.clamp(mapX(px), 6, W - 6);
  const my = THREE.MathUtils.clamp(mapY(py), 6, H - 6);

  mctx.save();
  mctx.translate(mx, my);
  if (viewMode === 'walk') {
    mctx.rotate(-yaw);
    mctx.fillStyle = '#f8fafc';
    mctx.beginPath();
    mctx.moveTo(0, -6);
    mctx.lineTo(4.5, 5);
    mctx.lineTo(-4.5, 5);
    mctx.closePath();
    mctx.fill();
  } else {
    mctx.fillStyle = '#f0ca72';
    mctx.beginPath();
    mctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    mctx.fill();
  }
  mctx.restore();
}

// ============================================================================
// MAIN ANIMATION LOOP
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Animate floating clue diamonds
  let nearestClue = null;
  let nearestDist = 5.2;
  const refPos = viewMode === 'walk' ? playerPos : orbitControls.target;

  for (const item of clueMeshes) {
    item.gem.rotation.y = elapsed * 1.8;
    item.gem.position.y = Math.sin(elapsed * 2.6 + item.clue.pos.x) * 0.14;
    const d = refPos.distanceTo(item.clue.pos);
    if (d < nearestDist) {
      nearestDist = d;
      nearestClue = item.clue;
    }
  }
  activeNearClue = nearestClue;
  if (nearestClue) {
    cluePromptText.textContent = `調查：${nearestClue.title}`;
    cluePrompt.classList.remove('hidden');
  } else {
    cluePrompt.classList.add('hidden');
  }

  // Smooth teleport animation
  if (flyAnim) {
    flyAnim.t += dt / flyAnim.duration;
    const ease = 1 - Math.pow(1 - Math.min(1, flyAnim.t), 3);
    playerPos.lerpVectors(flyAnim.startPos, flyAnim.endPos, ease);
    // Shortest angular interpolation for yaw
    let dyaw = flyAnim.endYaw - flyAnim.startYaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    yaw = flyAnim.startYaw + dyaw * ease;
    pitch = THREE.MathUtils.lerp(flyAnim.startPitch, flyAnim.endPitch, ease);
    applyWalkCamera();
    if (flyAnim.t >= 1) flyAnim = null;
  } else if (viewMode === 'walk') {
    // WASD + Arrow keys + Virtual Joystick movement
    let moveF = 0;
    let moveR = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) moveF += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) moveF -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) moveR += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) moveR -= 1;

    moveF -= joyVec.y;
    moveR += joyVec.x;

    const len = Math.hypot(moveF, moveR);
    if (len > 0.05) {
      const norm = len > 1 ? 1 / len : 1;
      const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 9.5 : 5.2;
      const f = moveF * norm * speed * dt;
      const r = moveR * norm * speed * dt;

      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      const dx = -sinY * f + cosY * r;
      const dz = -cosY * f - sinY * r;

      if (!collides(playerPos.x + dx, playerPos.z)) playerPos.x += dx;
      if (!collides(playerPos.x, playerPos.z + dz)) playerPos.z += dz;
    }

    // Jump & smooth curb height adjustment
    const floorY = getGroundHeight(playerPos.x, playerPos.z) + 1.70;
    if (keys.has('Space') && onGround) {
      velY = 5.4;
      onGround = false;
    }
    velY -= 15.0 * dt;
    playerPos.y += velY * dt;
    if (playerPos.y <= floorY) {
      playerPos.y = floorY;
      velY = 0;
      onGround = true;
    }

    applyWalkCamera();
  } else {
    orbitControls.update();
  }

  skyMesh.position.copy(camera.position);
  drawMinimap();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
