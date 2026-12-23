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
    desc: '緊鄰工藤宅的圓頂拱形住宅。車道停放經典黃色金龜車（新宿 500 ひ 16-4），可近看車內方向盤與座椅，車庫內有工具架與備胎！',
    walkPos: b2t(1.8, 1.3, 1.72),
    lookAt: b2t(2.6, 8.6, 1.65),
    orbitPos: b2t(5.4, -4.5, 3.8),
    orbitTarget: b2t(-0.2, 11.2, 3.2),
    mapXY: [0.0, 12.0],
    color: '#facc15',
  },
  mouri: {
    name: '毛利偵探事務所 & 喫茶ポアロ',
    tag: '米花町 5 丁目街角',
    desc: '1 樓「波洛咖啡廳」大門敞開可直接走入欣賞安室的吧台與三明治櫃；右側樓梯更可直接一步一步爬上 2 樓毛利偵探事務所！',
    walkPos: b2t(18.6, 1.4, 1.72),
    lookAt: b2t(17.8, 5.4, 3.2),
    orbitPos: b2t(11.2, -6.5, 4.2),
    orbitTarget: b2t(17.6, 5.5, 4.6),
    mapXY: [17.6, 8.8],
    color: '#4ade80',
  },
  mouri2f: {
    name: '毛利偵探事務所 2F 室內',
    tag: '毛利小五郎辦公室',
    desc: '歡迎來到 2 樓事務所！裡面有毛利小五郎的木頭辦公桌、委託檔案、皮沙發會客區與書櫃，還能透過大窗俯瞰米花大通街景，走回門口樓梯就能下樓。',
    walkPos: b2t(17.2, 8.55, 5.54),
    lookAt: b2t(16.6, 5.2, 4.75),
    orbitPos: b2t(12.2, -4.5, 6.2),
    orbitTarget: b2t(17.2, 6.5, 5.0),
    mapXY: [17.4, 7.2],
    color: '#34d399',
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

// 6 Interactive Conan Discovery Clues in Blender coordinates (converted to Three.js)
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
    desc: '黃色金龜車旁擺著發光化學試瓶、蝴蝶結變聲器原型、柯南的太陽能渦輪滑板與黑白足球，車庫裡還有備胎與紅色工具箱！',
    pos: b2t(1.4, 8.3, 1.35),
  },
  {
    id: 'poirot_sandwich',
    title: '波洛咖啡廳・安室特製火腿三明治',
    desc: '直接從敞開的大門走進波洛咖啡廳，吧台玻璃櫃裡擺著安室透特製火腿三明治與咖啡機，旁邊樓梯還能直接走上 2 樓事務所！',
    pos: b2t(16.6, 6.2, 1.35),
  },
  {
    id: 'mouri_2f_desk',
    title: '2F 毛利小五郎的偵探辦公桌',
    desc: '走上 16 階樓梯來到 2 樓毛利偵探事務所！辦公桌上堆著委託檔案、綠色銀行家檯燈與老式電話，窗外就是整條米花大通！',
    pos: b2t(18.25, 6.65, 5.18),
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

// Exterior static building collision AABBs (Mouri 1F Café, Staircase & 2F Office use dedicated 3D multi-floor logic!)
const COLLIDERS = [
  // Kudo Mansion body (garden, open gate & front steps remain walkable!)
  { minX: -22.2, maxX: -9.1, minY: 10.6, maxY: 19.4 },
  // Kudo left library projecting wing
  { minX: -21.8, maxX: -16.7, minY: 9.0, maxY: 11.2 },
  // Agasa House body (driveway, porch steps & front lawn remain walkable!)
  { minX: -6.2, maxX: 5.9, minY: 10.6, maxY: 18.2 },
  // Mouri Rear Core solid back half (Y >= 9.32; front Y=4.4..9.32 is walkable on 1F Café, Staircase & 2F Office!)
  { minX: 13.5, maxX: 21.7, minY: 9.32, maxY: 14.0 },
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
  { minX: 2.35, maxX: 4.35, minY: 5.25, maxY: 9.45 },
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

// Build a soft procedural PMREM sky environment map so glossy paint, chrome & glass gleam cleanly!
const pmremGen = new THREE.PMREMGenerator(renderer);
let envRenderTarget = null;
function updateSkyEnvironment(intensity = 0.85) {
  const envScene = new THREE.Scene();
  const envDome = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), skyMat);
  envScene.add(envDome);
  if (envRenderTarget) envRenderTarget.dispose();
  envRenderTarget = pmremGen.fromScene(envScene, 0.04);
  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = intensity;
}

// Lighting Rig (calibrated for rich color saturation and crisp architectural shadows)
const hemiLight = new THREE.HemisphereLight(0xd6eaff, 0x5c5246, 0.72);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff2da, 1.9);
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

// Always-on Cozy Interior Lights inside Walkable 1F Café Poirot, Stairwell & 2F Mouri Detective Agency!
const interiorLights = [
  [16.7, 6.2, 2.75, 0xffe2b0, 11, 10],
  [20.48, 6.5, 3.65, 0xfff0d0, 8, 8],
  [20.48, 8.7, 6.10, 0xfff0d0, 9, 8],
  [16.8, 6.8, 6.25, 0xfff3d8, 15, 12],
];
for (const [bx, by, bz, colHex, intensity, dist] of interiorLights) {
  const pt = new THREE.PointLight(colHex, intensity, dist, 1.4);
  pt.position.copy(b2t(bx, by, bz));
  scene.add(pt);
}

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
const clueGeo = new THREE.OctahedronGeometry(0.20, 0);
const clueRingGeo = new THREE.RingGeometry(0.32, 0.40, 24);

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
  './models/beika_town.glb?v=6',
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

        // Translucent architectural & car glass so Cafe Poirot, 2F Office, Kudo Library & Beetle interior shine cleanly
        if (name.includes('arch_glass') || name.includes('car_glass')) {
          isTranslucentGlass = true;
          m.transparent = true;
          m.opacity = name.includes('car_glass') ? 0.34 : 0.22;
          m.roughness = 0.06;
          m.metalness = 0.16;
          m.depthWrite = false;
          m.side = THREE.DoubleSide;
          return;
        }

        // Alpha-transparent signs & decals (keep Mouri2F window lettering FrontSide so looking OUT from 2F is crystal clear!)
        if (name.includes('mouri_windowsign')) {
          m.transparent = true;
          m.alphaTest = 0.08;
          m.side = THREE.FrontSide;
        } else if (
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

        // Identify window interiors, lanterns, lights & signage for realistic Day/Sunset/Night transitions
        if (name.includes('interior_softglow') || name.includes('interior_warmglow')) {
          m.emissive = new THREE.Color(name.includes('warm') ? 0xffbb58 : 0xffe0a8);
          emissiveMaterials.push({ mat: m, kind: 'window', dayIntensity: 0.06 });
        } else if (name.includes('lantern_glow') || name.includes('signal_')) {
          if (!m.emissive || m.emissive.getHex() === 0) {
            m.emissive = new THREE.Color(0xfff0cc);
          }
          emissiveMaterials.push({ mat: m, kind: 'lamp', dayIntensity: 0.72 });
        } else if (
          name.includes('sign') ||
          name.includes('vend') ||
          name.includes('bookshelf') ||
          name.includes('beikadept') ||
          name.includes('poirot_sign') ||
          name.includes('teitan_banner') ||
          name.includes('clock') ||
          name.includes('beikabooks')
        ) {
          if (!m.emissive || m.emissive.getHex() === 0) {
            m.emissive = new THREE.Color(0xfff0d0);
          }
          if (m.map && !m.emissiveMap) {
            m.emissiveMap = m.map;
          }
          emissiveMaterials.push({ mat: m, kind: 'sign', dayIntensity: 0.25 });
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

function getGroundHeight(tx, tz, currentFeetY = 0.16) {
  const by = -tz;

  // 1. Mouri Detective Agency 16-Step Staircase Ramp (X in [19.72, 21.26], Y in [4.50, 8.55])
  if (tx >= 19.72 && tx <= 21.26 && by >= 4.50 && by <= 8.55) {
    const t = THREE.MathUtils.clamp((by - 4.65) / (8.40 - 4.65), 0, 1);
    return 0.16 + t * (3.88 - 0.16);
  }

  // 2. Mouri 2F Landing & Detective Agency Interior (X in [13.95, 21.26], Y in [4.55, 9.35])
  if (tx >= 13.95 && tx <= 21.26 && by >= 4.55 && by <= 9.35 && currentFeetY >= 2.55) {
    return 3.88;
  }

  // 3. 1F Café Poirot Interior Hardwood Floor (X in [13.95, 19.55], Y in [4.50, 9.32])
  if (tx >= 13.95 && tx <= 19.55 && by >= 4.50 && by <= 9.32) {
    return 0.24;
  }

  // 4. Kudo Residence Stone Entrance Steps & Portico (X in [-16.6, -13.0], Y in [8.0, 10.6])
  if (tx >= -16.6 && tx <= -13.0 && by >= 8.0 && by <= 10.6) {
    const t = THREE.MathUtils.clamp((by - 8.1) / (9.45 - 8.1), 0, 1);
    return 0.18 + t * (0.83 - 0.18);
  }

  // 5. Professor Agasa's Front Wooden Porch Steps (X in [-3.0, -0.2], Y in [8.4, 10.3])
  if (tx >= -3.0 && tx <= -0.2 && by >= 8.4 && by <= 10.3) {
    const t = THREE.MathUtils.clamp((by - 8.45) / (9.2 - 8.45), 0, 1);
    return 0.18 + t * (0.62 - 0.18);
  }

  // 6. Sidewalks & residential plots sit at y = 0.16m; asphalt street sits at y = 0.0m
  if (by > 1.5 || by < -5.5) return 0.16;
  return 0.0;
}

function collides(nx, nz, currentFeetY = 0.16) {
  const by = -nz;
  if (nx < WORLD_BOUNDS.minX || nx > WORLD_BOUNDS.maxX || by < WORLD_BOUNDS.minY || by > WORLD_BOUNDS.maxY) {
    return true;
  }
  const pad = 0.34;
  for (const c of COLLIDERS) {
    if (nx > c.minX - pad && nx < c.maxX + pad && by > c.minY - pad && by < c.maxY + pad) {
      return true;
    }
  }

  // Dedicated 3D Multi-Floor Collision for Mouri Detective Agency & Café Poirot (X in [13.5, 21.7], Y in [4.2, 9.45])
  if (nx >= 13.45 && nx <= 21.75 && by >= 4.25 && by <= 9.45) {
    // Exterior West & East side walls (solid on both 1F and 2F)
    if (nx < 14.18 || nx > 21.05) return true;

    const onSecondFloor = currentFeetY >= 2.55;
    if (onSecondFloor) {
      // 2F Front panoramic window wall (keep player inside office overlooking Beika St!)
      if (by < 4.92 && nx < 19.72) return true;
      // 2F Back wall
      if (by > 9.06) return true;
      // 2F Stairwell safety guardrail wall (X around 19.68, Y < 8.32 — OPEN doorway at Y in [8.32, 9.15]!)
      if (nx > 19.44 && nx < 19.90 && by < 8.30) return true;
      // 2F Furniture colliders: Kogoro's Desk, Leather Sofa, Bookshelf
      if (nx > 17.25 && nx < 19.25 && by > 6.12 && by < 7.22) return true; // Kogoro desk
      if (nx > 14.38 && nx < 16.72 && by > 6.75 && by < 7.78) return true; // Visitor sofa
      if (nx < 17.25 && by > 8.65) return true; // Bookshelf & filing cabinet
      return false;
    } else {
      // 1F Stairwell Corridor (X in [19.72, 21.18]): open at front (Y=4.25..4.7), climbs to 2F!
      // 1F Divider Wall between Café Poirot & Stairwell (X around 19.62)
      if (nx > 19.38 && nx < 19.86 && by > 4.35) return true;
      // 1F Café Poirot front display window wall (X < 18.02; open entrance doorway is X in [18.06, 19.36]!)
      if (nx < 18.04 && by > 4.26 && by < 4.82) return true;
      // 1F Café Poirot back counter & stools (Y > 7.25 inside Café)
      if (nx < 19.45 && by > 7.25) return true;
      // 1F Café tables (gentle clearance so players can walk around them)
      if (Math.hypot(nx - 15.05, by - 5.45) < 0.72) return true;
      if (Math.hypot(nx - 16.65, by - 5.45) < 0.72) return true;
      return false;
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
    emissiveMaterials.forEach(({ mat, kind, dayIntensity }) => {
      if (kind === 'window') mat.emissiveIntensity = 0.06;
      else if (kind === 'lamp') mat.emissiveIntensity = 0.72;
      else mat.emissiveIntensity = Math.min(dayIntensity, 0.25);
    });
    updateSkyEnvironment(0.88);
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
    emissiveMaterials.forEach(({ mat, kind }) => {
      if (kind === 'window') mat.emissiveIntensity = 1.15;
      else if (kind === 'lamp') mat.emissiveIntensity = 1.65;
      else mat.emissiveIntensity = 0.85;
    });
    updateSkyEnvironment(0.72);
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
    emissiveMaterials.forEach(({ mat, kind }) => {
      if (kind === 'window') mat.emissiveIntensity = 1.95;
      else if (kind === 'lamp') mat.emissiveIntensity = 2.4;
      else mat.emissiveIntensity = 1.35;
    });
    updateSkyEnvironment(0.58);
  }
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

      const feetY = playerPos.y - 1.68;
      if (!collides(playerPos.x + dx, playerPos.z, feetY)) playerPos.x += dx;
      if (!collides(playerPos.x, playerPos.z + dz, feetY)) playerPos.z += dz;
    }

    // Jump & smooth multi-floor stair climbing / descent
    const curFeetY = playerPos.y - 1.68;
    const targetFloorY = getGroundHeight(playerPos.x, playerPos.z, curFeetY) + 1.68;
    if (keys.has('Space') && onGround) {
      velY = 5.4;
      onGround = false;
    }
    if (onGround && Math.abs(targetFloorY - playerPos.y) <= 0.65) {
      // Smooth step climbing & walking down stairs without bouncing
      playerPos.y = THREE.MathUtils.lerp(playerPos.y, targetFloorY, Math.min(1, dt * 18));
      velY = 0;
    } else {
      velY -= 15.0 * dt;
      playerPos.y += velY * dt;
      if (playerPos.y <= targetFloorY) {
        playerPos.y = targetFloorY;
        velY = 0;
        onGround = true;
      }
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
