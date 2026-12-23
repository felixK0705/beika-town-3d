import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Coordinate helper: Blender (x, y, z) -> Three.js (x, z, -y)
const b2t = (bx, by, bz = 0) => new THREE.Vector3(bx, bz, -by);

const LANDMARKS = {
  teitan: {
    name: '帝丹小学校（3 層全通）',
    tag: '米花町立小學',
    desc: '柯南、灰原哀與少年偵探團上課的 3 層小學。從昇降口與 1年B組教室可走東側樓梯直上 2F 圖書室、再上 3F 音樂與理科教室！',
    walkPos: b2t(-34.5, 2.2, 1.72),
    lookAt: b2t(-35.0, 15.0, 4.8),
    orbitPos: b2t(-29.0, -5.5, 5.2),
    orbitTarget: b2t(-35.0, 14.5, 4.5),
    mapXY: [-35.0, 15.0],
    color: '#60a5fa',
  },
  teitan1b: {
    name: '帝丹小學 1F・1年B組 & 保健室',
    tag: '帝丹小學 1F',
    desc: '穿過擺滿上履き室內鞋的昇降口，左側是柯南與灰原哀值日的 1年B組教室，右側為附病床與急救箱的保健室及上 2F 樓梯！',
    walkPos: b2t(-36.4, 16.4, 2.31),
    lookAt: b2t(-43.0, 17.65, 2.05),
    orbitPos: b2t(-31.0, 6.0, 5.5),
    orbitTarget: b2t(-39.5, 17.6, 2.2),
    mapXY: [-39.5, 17.6],
    color: '#38bdf8',
  },
  teitan2f: {
    name: '帝丹小學 2F・圖書室 & 2年A組',
    tag: '帝丹小學 2F',
    desc: '爬上東側樓梯來到 2 樓！西側為陽光滿溢的帝丹小學圖書室與四排高書架，中央為 2年A組教室，北側樓梯可續往 3 樓！',
    walkPos: b2t(-34.4, 15.1, 5.72),
    lookAt: b2t(-40.5, 18.2, 5.15),
    orbitPos: b2t(-30.0, 5.0, 8.2),
    orbitTarget: b2t(-38.0, 17.6, 5.4),
    mapXY: [-37.0, 17.6],
    color: '#38bdf8',
  },
  teitan3f: {
    name: '帝丹小學 3F・音樂教室 & 理科室',
    tag: '帝丹小學 3F',
    desc: '最高層 3 樓！西側音樂教室設有舞台、黑色平台鋼琴、譜架與作曲家畫像；東側理科室配有三座石面水槽實驗台、燒瓶與地球儀！',
    walkPos: b2t(-35.4, 15.4, 9.07),
    lookAt: b2t(-41.2, 18.5, 8.35),
    orbitPos: b2t(-30.0, 4.0, 11.2),
    orbitTarget: b2t(-38.0, 17.6, 8.6),
    mapXY: [-35.5, 17.6],
    color: '#38bdf8',
  },
  kudo: {
    name: '工藤新一的家（米花町 2-21）',
    tag: '歐式推理洋館（2 層全通）',
    desc: '工藤優作與有希子留下的雙層歐式洋館。從玄關紅絨地毯大階梯可直接走上 2F 書庫夾層、新一臥室與主臥室！',
    walkPos: b2t(-15.5, 1.8, 1.72),
    lookAt: b2t(-15.5, 13.0, 4.0),
    orbitPos: b2t(-9.5, -6.8, 4.8),
    orbitTarget: b2t(-15.5, 13.0, 4.0),
    mapXY: [-15.5, 13.5],
    color: '#93c5fd',
  },
  kudolib: {
    name: '工藤宅 1F・玄關與雙層福爾摩斯書庫',
    tag: '工藤宅 1F',
    desc: '大理石玄關與挑高 6 公尺的雙層福爾摩斯書庫，含滑動書梯、壁爐與地球儀書桌；沿紅絨大階梯即可親自走上 2 樓！',
    walkPos: b2t(-15.8, 13.5, 2.53),
    lookAt: b2t(-19.8, 14.0, 2.65),
    orbitPos: b2t(-12.0, 3.0, 5.2),
    orbitTarget: b2t(-18.5, 14.0, 2.8),
    mapXY: [-19.0, 14.0],
    color: '#a78bfa',
  },
  kudo2f: {
    name: '工藤宅 2F・新一臥室 & 書庫夾層',
    tag: '工藤宅 2F',
    desc: '登上紅絨大階梯抵達 2 樓！往西可走上俯瞰雙層書庫的黃銅欄杆夾層，往東則是工藤新一的藍色臥室（含足球與陽台落地窗）與優作主臥室！',
    walkPos: b2t(-12.20, 13.45, 5.96),
    lookAt: b2t(-10.55, 12.75, 5.05),
    orbitPos: b2t(-11.0, 3.0, 8.5),
    orbitTarget: b2t(-14.5, 15.0, 5.4),
    mapXY: [-12.5, 14.5],
    color: '#c084fc',
  },
  agasa: {
    name: '阿笠博士的家（米花町 2-22）',
    tag: '3 層發明家宅（B1＋1F＋2F）',
    desc: '緊鄰工藤宅的圓頂住宅與黃色金龜車（新宿 500 ひ 16-4）。進門後可探索 1F 圓形廚房與客廳、下樓進 B1 地下實驗室、或上樓看 2F 臥室！',
    walkPos: b2t(1.8, 1.3, 1.72),
    lookAt: b2t(2.6, 8.6, 1.65),
    orbitPos: b2t(5.4, -4.5, 3.8),
    orbitTarget: b2t(-0.2, 11.2, 3.2),
    mapXY: [0.0, 12.0],
    color: '#facc15',
  },
  agasa1f: {
    name: '阿笠宅 1F・客廳 & 圓形中島廚房',
    tag: '阿笠宅 1F',
    desc: '依原著還原阿笠宅標誌性的圓形中島廚房（煮著紅鍋咖哩）、少年偵探團常聚的綠沙發客廳與灰原的蔬菜沙拉！右側樓梯直通 B1，後方樓梯直通 2F！',
    walkPos: b2t(-1.60, 11.15, 2.30),
    lookAt: b2t(-1.85, 14.6, 1.50),
    orbitPos: b2t(2.5, 3.5, 4.8),
    orbitTarget: b2t(-1.5, 14.0, 2.0),
    mapXY: [-1.6, 13.5],
    color: '#fbbf24',
  },
  agasab1: {
    name: '阿笠宅 B1・地下秘密發明實驗室',
    tag: '阿笠宅 B1 地下室',
    desc: '沿 1F 東側鋼梯走入地下室！北牆高掛蝴蝶結變聲器與 APTX-4869 藍圖，工作台陳列變聲器、增強腳力球鞋與偵探團徽章，西側則是灰原哀的解藥研究電腦與發光燒瓶！',
    walkPos: b2t(-0.45, 12.95, -0.74),
    lookAt: b2t(-2.45, 15.65, -1.10),
    orbitPos: b2t(2.5, 4.5, 1.5),
    orbitTarget: b2t(-1.8, 15.0, -1.2),
    mapXY: [-1.8, 15.0],
    color: '#f59e0b',
  },
  agasa2f: {
    name: '阿笠宅 2F・灰原哀 & 博士臥室',
    tag: '阿笠宅 2F',
    desc: '爬上北牆木梯抵達 2 樓私宅區！西側為灰原哀的珊瑚色床舖、書桌與時尚雜誌，東側則是阿笠博士的藍被臥室與地球儀，前方大窗俯瞰庭院！',
    walkPos: b2t(-0.55, 15.40, 5.41),
    lookAt: b2t(-0.35, 11.80, 4.65),
    orbitPos: b2t(2.5, 3.5, 7.2),
    orbitTarget: b2t(-1.5, 14.0, 4.8),
    mapXY: [-1.6, 14.2],
    color: '#fcd34d',
  },
  mouri: {
    name: '毛利大樓（全 3 層：1F 波洛 / 2F 事務所 / 3F 住家）',
    tag: '米花町 5 丁目街角',
    desc: '完整 3 層樓皆可走入探索！1F 為波洛咖啡廳，右側連續樓梯可從 1F 一路爬到 2F 毛利偵探事務所，再續爬至 3F 毛利家私宅！',
    walkPos: b2t(18.6, 1.4, 1.72),
    lookAt: b2t(17.8, 5.4, 3.2),
    orbitPos: b2t(11.2, -6.5, 4.2),
    orbitTarget: b2t(17.6, 5.5, 4.6),
    mapXY: [17.6, 8.8],
    color: '#4ade80',
  },
  mouri1f: {
    name: '毛利大樓 1F・喫茶ポアロ（波洛咖啡廳）',
    tag: '毛利大樓 1F',
    desc: '依原著間取り図重製！進門右側為安室透駐守的木製吧台、5 張酒紅高腳椅、虹吸壺、火腿三明治櫃與黑板菜單，左側整排酒紅長沙發與三桌雅座！',
    walkPos: b2t(16.65, 5.45, 1.92),
    lookAt: b2t(16.95, 9.0, 1.48),
    orbitPos: b2t(12.2, -4.5, 3.2),
    orbitTarget: b2t(16.8, 8.2, 1.6),
    mapXY: [16.8, 8.2],
    color: '#22c55e',
  },
  mouri2f: {
    name: '毛利大樓 2F・毛利偵探事務所',
    tag: '毛利大樓 2F',
    desc: '依原著配置重製！背對臨街大窗的昭和灰鋼桌、兩張面對面的經典亮黃色接待沙發＋茶几、東側傳真機、西側洋子海報與電視，以及進門正對面掛藍色門簾的茶水間！',
    walkPos: b2t(18.58, 9.10, 5.56),
    lookAt: b2t(16.10, 6.65, 4.82),
    orbitPos: b2t(12.2, -4.5, 6.2),
    orbitTarget: b2t(17.2, 7.8, 5.0),
    mapXY: [17.4, 8.2],
    color: '#34d399',
  },
  mouri3f: {
    name: '毛利大樓 3F・毛利家私宅',
    tag: '毛利大樓 3F',
    desc: '沿 2F→3F 樓梯直上毛利家住處！中央為暖桌起居室與四塊座布團、西側為掛珊瑚色門簾的開放廚房、南側兩間臥室分別是毛利小五郎＆柯南地鋪房與小蘭的房間！',
    walkPos: b2t(18.75, 12.25, 8.92),
    lookAt: b2t(16.45, 9.15, 8.05),
    orbitPos: b2t(12.2, -4.5, 9.5),
    orbitTarget: b2t(17.2, 8.5, 8.4),
    mapXY: [17.4, 9.8],
    color: '#10b981',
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
    desc: '直接步入工藤家雙層福爾摩斯書庫，還能沿紅絨大階梯登上 2F 書庫夾層與工藤新一的臥室！',
    pos: b2t(-17.8, 14.0, 2.05),
  },
  {
    id: 'agasa_gadgets',
    title: '阿笠博士 B1 地下秘密實驗室',
    desc: '沿 1F 東側鋼梯下樓！工作台擺滿蝴蝶結變聲器、增強腳力球鞋、偵探團徽章與灰原哀的 APTX-4869 解藥研究電腦！',
    pos: b2t(-1.6, 15.1, -1.25),
  },
  {
    id: 'poirot_sandwich',
    title: '波洛咖啡廳・安室特製火腿三明治',
    desc: '進門右側即是安室透的復古吧台、虹吸壺、火腿三明治與檸檬派玻璃櫃，左側則是整排酒紅長沙發雅座！',
    pos: b2t(16.8, 8.2, 1.45),
  },
  {
    id: 'mouri_2f_desk',
    title: '毛利大樓 2F 事務所 & 3F 毛利家',
    desc: '2 樓有對坐亮黃沙發、小五郎鐵桌與藍色門簾茶水間；再往上爬就能進入 3 樓暖桌客廳、小蘭房與柯南地鋪！',
    pos: b2t(18.1, 8.2, 5.15),
  },
  {
    id: 'teitan_clock',
    title: '帝丹小學全 3 層校園探索',
    desc: '1F 1年B組與保健室、2F 帝丹小學圖書室、3F 音樂教室黑色鋼琴與理科實驗室，全棟樓梯連通！',
    pos: b2t(-38.4, 17.6, 1.85),
  },
  {
    id: 'beika_dept_plaza',
    title: '米花百貨・商店街地標',
    desc: '五層樓米花デパート與隔壁米花書房、發光飲料自動販賣機連成熱鬧的米花町商業街區，試著切換成🌙藍調夜景看看！',
    pos: b2t(39.8, 2.5, 1.35),
  },
];

// Exterior static building collision AABBs
// (Mouri 1F/2F/3F, Agasa B1/1F/2F, Kudo 1F/2F, and Teitan 1F/2F/3F all use dedicated full multi-floor interior logic!)
const COLLIDERS = [
  // Agasa Garage solid back block & east pier (front bay behind Beetle stays open!)
  { minX: 1.55, maxX: 5.75, minY: 13.35, maxY: 17.80 },
  { minX: 5.05, maxX: 5.75, minY: 10.95, maxY: 13.50 },
  // Beika Books
  { minX: 23.7, maxX: 31.9, minY: 4.6, maxY: 13.8 },
  // Beika Department Store
  { minX: 32.8, maxX: 48.2, minY: 4.4, maxY: 18.0 },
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

// Smart Floor-Aware 3-Light Dynamic Interior Pool (keeps strictly 3 active PointLights for fast mobile FPS while lighting EVERY floor!)
const INTERIOR_LIGHT_ZONES = [
  {
    // Mouri 3F Family Residence
    check: (bx, fy) => bx >= 10 && fy >= 5.6,
    lights: [
      [17.5, 10.2, 9.6, 0xffe4b8, 7.5, 12],
      [15.6, 6.8, 9.6, 0xffebd0, 6.5, 11],
      [18.8, 7.0, 9.6, 0xffebd0, 6.5, 11],
    ],
  },
  {
    // Mouri 2F Detective Agency
    check: (bx, fy) => bx >= 10 && fy >= 2.5,
    lights: [
      [16.8, 7.8, 6.45, 0xfff0d4, 7.5, 12],
      [16.8, 11.4, 6.35, 0xffe8c2, 6.5, 11],
      [20.48, 9.2, 6.10, 0xffe6ba, 5.5, 10],
    ],
  },
  {
    // Mouri 1F Café Poirot & Entrance Stairwell
    check: (bx) => bx >= 10,
    lights: [
      [16.6, 6.8, 2.85, 0xffd99e, 7.0, 11],
      [17.2, 9.8, 2.85, 0xffe2b0, 7.0, 11],
      [20.48, 6.6, 3.10, 0xffe8c2, 5.5, 10],
    ],
  },
  {
    // Agasa B1 Underground Lab
    check: (bx, fy) => bx >= -8 && bx < 10 && fy < -0.6,
    lights: [
      [-1.5, 15.2, -0.15, 0xe4f3ff, 8.5, 12],
      [-2.8, 13.0, -0.15, 0xdcf0ff, 7.5, 11],
      [0.4, 13.2, -0.10, 0xfff0d2, 6.0, 10],
    ],
  },
  {
    // Agasa 2F Bedrooms
    check: (bx, fy) => bx >= -8 && bx < 10 && fy >= 2.2,
    lights: [
      [-2.8, 13.6, 6.05, 0xffe8c4, 7.0, 11],
      [0.1, 13.4, 6.05, 0xffe8c4, 7.0, 11],
      [-1.4, 16.2, 5.90, 0xfff0d6, 5.5, 10],
    ],
  },
  {
    // Agasa 1F Living Room & Circular Kitchen
    check: (bx) => bx >= -8 && bx < 10,
    lights: [
      [-2.8, 14.8, 3.15, 0xffe8c0, 7.0, 11],
      [-0.6, 12.6, 3.15, 0xfff0d0, 7.0, 11],
      [0.4, 16.0, 3.10, 0xffe8c0, 5.5, 10],
    ],
  },
  {
    // Kudo Residence 2F Gallery, Library Mezzanine & Shinichi/Master Bedrooms
    check: (bx, fy) => bx >= -25 && bx < -8 && fy >= 2.7,
    lights: [
      [-11.2, 13.0, 6.65, 0xffe8c0, 7.5, 12],
      [-11.0, 16.6, 6.65, 0xffe4b8, 7.0, 12],
      [-18.6, 16.8, 6.55, 0xffd89c, 8.5, 14],
    ],
  },
  {
    // Kudo Residence 1F Foyer, 2-Story Sherlock Holmes Library & Parlor
    check: (bx) => bx >= -25 && bx < -8,
    lights: [
      [-14.8, 13.0, 3.45, 0xffe0a8, 7.5, 13],
      [-19.1, 14.0, 4.25, 0xffd698, 9.5, 15],
      [-11.5, 14.2, 3.25, 0xffe4b4, 5.5, 11],
    ],
  },
  {
    // Teitan School 3F Music Room & Science Lab
    check: (bx, fy) => bx < -25 && fy >= 5.7,
    lights: [
      [-40.2, 17.8, 10.1, 0xfff6e6, 8.5, 14],
      [-35.0, 17.2, 10.1, 0xfff8ec, 7.5, 13],
      [-30.2, 17.4, 10.1, 0xf2f8ff, 8.0, 14],
    ],
  },
  {
    // Teitan School 2F Library & Class 2-A
    check: (bx, fy) => bx < -25 && fy >= 2.4,
    lights: [
      [-40.2, 17.6, 6.8, 0xfff6e6, 8.5, 14],
      [-34.6, 17.2, 6.8, 0xfff8ec, 7.5, 13],
      [-29.2, 18.0, 6.8, 0xfff6e6, 7.5, 13],
    ],
  },
  {
    // Teitan School 1F Entrance, Class 1-B & Infirmary
    check: (bx) => bx < -25,
    lights: [
      [-35.0, 16.5, 3.35, 0xfff6e6, 7.0, 13],
      [-40.2, 17.6, 3.35, 0xfff8ec, 8.0, 14],
      [-29.8, 18.2, 3.35, 0xfff6e6, 6.5, 13],
    ],
  },
];
const activeInteriorLights = [0, 1, 2].map(() => {
  const pt = new THREE.PointLight(0xfff0d0, 6.5, 12, 1.5);
  scene.add(pt);
  return pt;
});
let currentLightZoneIdx = -1;
function updateInteriorLightZone(bx, feetY = 0.2) {
  const idx = INTERIOR_LIGHT_ZONES.findIndex((z) => z.check(bx, feetY));
  if (idx === -1 || idx === currentLightZoneIdx) return;
  currentLightZoneIdx = idx;
  const specs = INTERIOR_LIGHT_ZONES[idx].lights;
  for (let i = 0; i < 3; i++) {
    const [lx, ly, lz, colHex, intensity, dist] = specs[i];
    const pt = activeInteriorLights[i];
    pt.position.copy(b2t(lx, ly, lz));
    pt.color.setHex(colHex);
    pt.intensity = intensity;
    pt.distance = dist;
  }
}
updateInteriorLightZone(16, 0.2);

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
const clueGeo = new THREE.OctahedronGeometry(0.13, 0);
const clueRingGeo = new THREE.RingGeometry(0.22, 0.28, 24);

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
  './models/beika_town.glb?v=8',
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

        // Translucent architectural & car glass so Cafe Poirot, 2F Office, Kudo Library, Agasa Lab & Beetle interior shine cleanly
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

        // Alpha-transparent signs & decals (Mouri2F window lettering DoubleSide so reversed silhouette shows behind Kogoro's chair!)
        if (name.includes('mouri_windowsign')) {
          m.transparent = true;
          m.alphaTest = 0.08;
          m.side = THREE.DoubleSide;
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

        // Live glowing CRT TV screen in Mouri 2F Office
        if (name.includes('mouri_tvscreen')) {
          m.emissive = new THREE.Color(0xffffff);
          if (m.map) m.emissiveMap = m.map;
          m.emissiveIntensity = 0.65;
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

  // 1. Mouri Detective Agency Building — FULL 3 FLOORS (1F Café + 1F->2F Stairs + 2F Agency + 2F->3F Stairs + 3F Home!)
  if (tx >= 13.85 && tx <= 21.30 && by >= 4.45 && by <= 13.65) {
    // East Stairwell (X in [19.72, 21.26]):
    if (tx >= 19.72) {
      // Flight 2: 2F -> 3F (Y = 9.50..12.85, Z = 3.88..7.24)
      if (by >= 9.48 && by <= 12.92 && currentFeetY >= 3.0) {
        const t2 = THREE.MathUtils.clamp((by - 9.55) / (12.80 - 9.55), 0, 1);
        return 3.88 + t2 * (7.24 - 3.88);
      }
      // 3F Stair Landing (Y > 12.85)
      if (by > 12.85 && currentFeetY >= 5.8) return 7.24;
      // Flight 1: 1F -> 2F (Y = 4.55..8.55, Z = 0.16..3.88)
      if (by >= 4.50 && by <= 8.55 && currentFeetY < 5.0) {
        const t1 = THREE.MathUtils.clamp((by - 4.65) / (8.40 - 4.65), 0, 1);
        return 0.16 + t1 * (3.88 - 0.16);
      }
      // 2F Stair Landing (Y = 8.40..9.55)
      if (by >= 8.40 && by <= 9.60 && currentFeetY >= 2.5) return 3.88;
    }
    // 3F Mouri Family Residence (Z = 7.24)
    if (currentFeetY >= 5.8 && by >= 5.50) return 7.24;
    // 2F Mouri Detective Agency (Z = 3.88)
    if (currentFeetY >= 2.5) return 3.88;
    // 1F Café Poirot Hardwood Floor (Z = 0.24)
    if (tx <= 19.58 && by <= 11.95) return 0.24;
  }

  // 2. Kudo Residence — FULL 2 FLOORS (1F Foyer & 2-Story Library + Grand Carpeted Staircase + 2F Mezzanine & Bedrooms!)
  if (tx >= -16.6 && tx <= -13.0 && by >= 8.0 && by <= 10.75) {
    const t = THREE.MathUtils.clamp((by - 8.1) / (9.45 - 8.1), 0, 1);
    return 0.18 + t * (0.85 - 0.18);
  }
  if (tx >= -21.45 && tx <= -9.60 && by >= 9.25 && by <= 18.75) {
    // Grand Carpeted Staircase 1F -> 2F (X in [-15.95, -13.65], Y in [14.35, 17.45], Z = 0.85 -> 4.28)
    if (tx >= -15.98 && tx <= -13.62 && by >= 14.35 && by <= 17.45) {
      const t = THREE.MathUtils.clamp((by - 14.42) / (17.38 - 14.42), 0, 1);
      return 0.85 + t * (4.28 - 0.85);
    }
    // 2F East Wing, North Landing, Front Alcove & Walkable 2F Library Mezzanine Catwalk (Z = 4.28)
    if (currentFeetY >= 2.75 && (tx >= -16.75 || by >= 16.82)) {
      return 4.28;
    }
    return 0.85;
  }

  // 3. Professor Agasa's House — FULL 3 LEVELS (B1 Underground Lab + 1F Living/Circular Kitchen + 2F Bedrooms!)
  if (tx >= -3.0 && tx <= -0.2 && by >= 8.35 && by <= 10.35 && currentFeetY >= -0.4) {
    const t = THREE.MathUtils.clamp((by - 8.45) / (9.2 - 8.45), 0, 1);
    return 0.18 + t * (0.62 - 0.18);
  }
  if (tx >= -4.60 && tx <= 1.42 && by >= 10.35 && by <= 17.58) {
    // 1F -> B1 Downward Stairwell (X in [0.20, 1.32], Y in [11.35, 14.48], Z = 0.62 down to -2.42)
    if (tx >= 0.20 && tx <= 1.32 && by >= 11.35 && by <= 14.48 && currentFeetY < 2.0) {
      const tb = THREE.MathUtils.clamp((by - 11.42) / (14.38 - 11.42), 0, 1);
      return 0.62 - tb * (0.62 - (-2.42));
    }
    // 1F -> 2F Upward Stairwell along North Wall (Y in [16.36, 17.42], X in [-2.35, 0.85], Z = 0.62 up to 3.73)
    if (by >= 16.36 && by <= 17.42 && tx >= -2.35 && tx <= 0.85 && currentFeetY >= -0.4) {
      const tu = THREE.MathUtils.clamp((tx - (-2.25)) / (0.72 - (-2.25)), 0, 1);
      return 0.62 + tu * (3.73 - 0.62);
    }
    // 2F Bedrooms Floor (Z = 3.73)
    if (currentFeetY >= 2.2) return 3.73;
    // B1 Underground Laboratory Floor (Z = -2.42)
    if (currentFeetY < -0.7) return -2.42;
    // 1F Living & Circular Kitchen Floor (Z = 0.62)
    return 0.62;
  }

  // 4. Teitan Elementary School — FULL 3 FLOORS (1F + 1F->2F East Stairs + 2F Library + 2F->3F NE Stairs + 3F Music/Science!)
  if (tx >= -36.9 && tx <= -33.1 && by >= 13.05 && by <= 13.95) {
    const t = THREE.MathUtils.clamp((by - 13.15) / (13.90 - 13.15), 0, 1);
    return 0.16 + t * (0.63 - 0.16);
  }
  if (tx >= -43.55 && tx <= -26.45 && by >= 13.95 && by <= 21.15) {
    // Flight 1: 1F -> 2F East Stairwell (X in [-28.08, -26.58], Y in [15.10, 19.25], Z = 0.63 -> 4.04)
    if (tx >= -28.08 && tx <= -26.58 && by >= 15.10 && by <= 19.25 && currentFeetY < 5.2) {
      const t1 = THREE.MathUtils.clamp((by - 15.20) / (19.15 - 15.20), 0, 1);
      return 0.63 + t1 * (4.04 - 0.63);
    }
    // Flight 2: 2F -> 3F North-East Stairwell (Y in [19.58, 21.02], X in [-32.35, -28.25], Z = 4.04 -> 7.39)
    if (by >= 19.58 && by <= 21.02 && tx >= -32.35 && tx <= -28.25 && currentFeetY >= 3.0) {
      const t2 = THREE.MathUtils.clamp((-28.30 - tx) / (-28.30 - (-32.25)), 0, 1);
      return 4.04 + t2 * (7.39 - 4.04);
    }
    if (currentFeetY >= 5.7) return 7.39;
    if (currentFeetY >= 2.4) return 4.04;
    return 0.63;
  }

  // 5. Sidewalks & residential plots sit at y = 0.16m; asphalt street sits at y = 0.0m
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

  // A. Dedicated 3-Story Collision for Mouri Building (1F Café Poirot + 2F Agency + 3F Mouri Residence!)
  if (nx >= 13.45 && nx <= 21.75 && by >= 4.25 && by <= 13.95) {
    if (nx < 14.18 || nx > 21.05 || by > 13.42) return true;

    if (currentFeetY >= 5.8) {
      // --- 3F MOURI FAMILY RESIDENCE ---
      if (by < 5.72) return true; // Front balcony glass wall
      // Stairwell divider at X=19.68 (OPEN doorway at Y in [12.32, 13.45]!)
      if (nx > 19.44 && nx < 19.90 && by < 12.32) return true;
      // Bedroom partition at Y=8.42 (OPEN doorways: Ran X in [14.95, 15.95], Kogoro/Conan X in [17.70, 18.60])
      if (by > 8.24 && by < 8.60 && !(nx > 14.92 && nx < 15.98) && !(nx > 17.68 && nx < 18.62) && nx < 19.65) return true;
      // Center wall dividing Ran & Kogoro/Conan bedrooms
      if (nx > 16.60 && nx < 16.96 && by < 8.42) return true;
      // Open kitchen divider at X=15.72 (wide Noren doorway Y in [9.95, 12.15])
      if (nx > 15.54 && nx < 15.90 && by > 8.55 && !(by > 9.95 && by < 12.15)) return true;
      // Kotatsu low table gentle clearance
      if (nx > 16.75 && nx < 18.35 && by > 9.50 && by < 10.80) return true;
      return false;
    } else if (currentFeetY >= 2.55) {
      // --- 2F MOURI DETECTIVE AGENCY ---
      if (by < 4.92 && nx < 19.72) return true; // Front panoramic window wall
      // Stairwell partition at X=19.68 (OPEN agency doorway at Y in [8.32, 9.52]!)
      if (nx > 19.44 && nx < 19.90 && !(by > 8.32 && by < 9.52)) return true;
      // Partitioned Tea Room with Blue Noren Curtain (X < 16.25, Y > 10.65; open Noren doorway Y in [11.45, 12.55])
      if (nx < 16.32 && by > 10.48 && by < 10.82) return true;
      if (nx > 16.08 && nx < 16.42 && by > 10.65 && !(by > 11.45 && by < 12.55)) return true;
      // Canon Furniture: Kogoro's centered desk, facing yellow sofas & coffee table
      if (nx > 15.72 && nx < 17.78 && by > 5.10 && by < 6.20) return true;
      if (nx > 15.42 && nx < 17.68 && by > 6.62 && by < 7.48) return true;
      if (nx > 15.42 && nx < 17.68 && by > 8.62 && by < 9.48) return true;
      if (nx > 15.78 && nx < 17.32 && by > 7.68 && by < 8.42) return true;
      return false;
    } else {
      // --- 1F CAFÉ POIROT & STAIRWELL ---
      if (nx > 19.38 && nx < 19.86 && by > 4.35) return true; // Divider between Café & Stairwell
      if (nx < 18.02 && by > 4.26 && by < 4.82) return true; // Front display window (doorway X in [18.04, 19.36])
      if (nx < 19.55 && by > 11.72) return true; // Rear kitchen/WC wall
      if (nx > 17.42 && nx < 19.55 && by > 6.18 && by < 11.08) return true; // East bar counter & stools
      if (nx < 15.82 && by > 5.55 && by < 11.02) return true; // West banquette sofa & tables
      return false;
    }
  }

  // B. Dedicated 2-Story Collision for Kudo Residence (1F Foyer/Library/Parlor + 2F Gallery/Mezzanine/Bedrooms!)
  if (nx >= -21.85 && nx <= -9.15 && by >= 8.95 && by <= 19.15) {
    if (nx < -21.08 || nx > -9.95 || by > 18.38) return true;
    if (currentFeetY >= 2.75) {
      // --- 2F KUDO GALLERY, LIBRARY MEZZANINE & BEDROOMS ---
      if (by < 11.18) return true; // Front 2F walls/windows
      // Library Mezzanine brass balustrade (prevent falling off catwalk into 1F library!)
      if (nx < -16.65 && by < 17.08) return true;
      // 2F Stairwell safety railings (West X=-16.0, East X=-13.6, South Y=14.32; North Y=17.42 is open!)
      if (by > 14.18 && by < 14.48 && nx > -16.05 && nx < -13.55) return true;
      if (by > 14.32 && by < 17.35 && ((nx > -16.15 && nx < -15.85) || (nx > -13.75 && nx < -13.45))) return true;
      // Bedroom partitions (Shinichi South-East doorway Y in [12.55, 14.20], Master North-East doorway Y in [16.50, 18.25])
      if (nx > -12.38 && by > 14.54 && by < 14.86) return true;
      if (nx > -12.50 && nx < -12.20 && !(by > 12.55 && by < 14.20) && !(by > 16.50 && by < 18.25)) return true;
      return false;
    } else {
      // --- 1F KUDO FOYER, 2-STORY LIBRARY & PARLOR ---
      if (nx < -16.70 && by < 9.68) return true;
      if (nx > -17.15 && nx < -16.45 && by < 10.95) return true;
      if (nx >= -16.70 && by < 11.15 && (nx < -15.62 || nx > -13.98)) return true; // Open mahogany double doors!
      if (nx > -19.82 && nx < -18.28 && by > 13.08 && by < 14.92) return true; // Study table
      if (nx < -20.42 && by > 13.05 && by < 14.95) return true; // Stone fireplace
      if (nx > -12.35 && nx < -10.35 && by > 12.85 && by < 15.65) return true; // East parlor sofa/table
      return false;
    }
  }

  // C. Dedicated 3-Level Collision for Professor Agasa's House (B1 Underground Lab + 1F Living/Kitchen + 2F Bedrooms!)
  if (currentFeetY >= -0.7 && Math.hypot(nx - (-4.65), by - 11.45) < 1.88) return true;
  if (nx >= -4.90 && nx <= 1.65 && by >= 10.12 && by <= 17.85) {
    if (nx < -4.34 || nx > 1.22 || by > 17.34) return true;
    if (currentFeetY < -0.7) {
      // --- B1 UNDERGROUND LAB ---
      if (by < 10.68) return true;
      if (by > 16.42) return true; // North blueprint & Conan gadgets workbench
      if (nx < -3.52 && by > 11.45 && by < 16.25) return true; // West Haibara APTX-4869 workstation
      return false;
    } else if (currentFeetY >= 2.2) {
      // --- 2F BEDROOMS ---
      if (by < 10.68) return true;
      // 2F Stairwell safety rail along South edge (Y=16.30, X in [-2.35, 0.78])
      if (by > 16.14 && by < 16.44 && nx > -2.35 && nx < 0.78) return true;
      // Center partial room divider between Haibara & Agasa bedrooms
      if (nx > -1.72 && nx < -1.38 && by < 14.28) return true;
      return false;
    } else {
      // --- 1F LIVING ROOM & CIRCULAR KITCHEN ---
      if (by < 10.68 && (nx < -2.12 || nx > -1.08)) return true; // Open oak porthole front door!
      if (nx > -0.02 && nx < 0.30 && by > 11.35 && by < 14.55) return true; // B1 stairwell guardrail
      if (Math.hypot(nx - (-0.72), by - 12.85) < 1.04) return true; // Circular kitchen island
      if (nx < -3.45 && by > 13.50 && by < 15.85) return true; // Green living sofa
      if (nx > -3.18 && nx < -2.32 && by > 14.00 && by < 15.32) return true; // Coffee table
      return false;
    }
  }

  // D. Dedicated 3-Story Collision for Teitan Elementary School (1F + 2F + 3F!)
  if (nx >= -43.85 && nx <= -26.15 && by >= 13.72 && by <= 21.45) {
    if (nx < -43.08 || nx > -26.70 || by > 20.88) return true;
    if (currentFeetY >= 5.7) {
      // --- 3F MUSIC ROOM & SCIENCE LAB ---
      if (by < 14.32) return true;
      // 3F Safety guardrail around 2F->3F stairwell (Y=19.56, X in [-32.35, -28.25])
      if (by > 19.40 && by < 19.72 && nx > -32.35 && nx < -28.25) return true;
      if (nx < -40.75 && by > 17.65 && by < 19.85) return true; // Black Grand Piano on stage
      return false;
    } else if (currentFeetY >= 2.4) {
      // --- 2F SCHOOL LIBRARY & CLASS 2-A ---
      if (by < 14.32) return true;
      // 2F Safety guardrail around 1F->2F East stairwell (X=-28.12, Y in [15.10, 19.25])
      if (nx > -28.28 && nx < -27.96 && by > 15.05 && by < 19.25) return true;
      return false;
    } else {
      // --- 1F SHOE-LOCKER HALL, CLASS 1-B & INFIRMARY ---
      if (by < 14.30 && (nx < -36.45 || nx > -33.55)) return true; // Open central sliding glass doors!
      if (by > 14.42 && by < 16.88 && ((nx > -36.78 && nx < -36.12) || (nx > -33.88 && nx < -33.22))) return true;
      if (nx < -41.55 && by > 16.95 && by < 18.35) return true; // Teacher podium
      if (nx > -31.50 && nx < -29.35 && by > 19.75) return true; // Infirmary bed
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
    if (new URLSearchParams(window.location.search).get('instant') === '1') {
      playerPos.copy(endPos);
      yaw = endYaw;
      pitch = endPitch;
      flyAnim = null;
      applyWalkCamera();
    } else {
      flyAnim = { t: 0, duration: 0.65, startPos, endPos, startYaw: yaw, endYaw, startPitch: pitch, endPitch };
    }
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
    showInfo('🎉 米花町名偵探達成！', `已收集全部 ${CLUES.length} 枚彩蛋 — ${clue.title}`, `${clue.desc} 恭喜您走遍整座米花町並找出所有隱藏細節！`);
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

const floorBadge = document.getElementById('floorBadge');
function getFloorLabel(bx, by, fy) {
  if (bx >= 13.5 && bx <= 21.7 && by >= 4.2 && by <= 13.9) {
    if (fy >= 5.8) return '📍 毛利大樓 3F・毛利家';
    if (fy >= 2.5) return '📍 毛利大樓 2F・偵探事務所';
    return '📍 毛利大樓 1F・波洛咖啡廳';
  }
  if (bx >= -4.8 && bx <= 1.6 && by >= 10.1 && by <= 17.8) {
    if (fy < -0.7) return '📍 阿笠宅 B1・地下實驗室';
    if (fy >= 2.2) return '📍 阿笠宅 2F・小哀＆博士房';
    return '📍 阿笠宅 1F・客廳＆圓形廚房';
  }
  if (bx >= -21.8 && bx <= -9.2 && by >= 9.0 && by <= 19.0) {
    if (fy >= 2.75) return '📍 工藤宅 2F・新一房＆書庫夾層';
    return '📍 工藤宅 1F・玄關＆福爾摩斯書庫';
  }
  if (bx >= -43.8 && bx <= -26.2 && by >= 13.8 && by <= 21.4) {
    if (fy >= 5.7) return '📍 帝丹小學 3F・音樂＆理科室';
    if (fy >= 2.4) return '📍 帝丹小學 2F・圖書室＆教室';
    return '📍 帝丹小學 1F・1年B組＆保健室';
  }
  return '📍 米花大通';
}
let lastFloorLabel = '';

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Animate floating clue diamonds
  let nearestClue = null;
  let nearestDist = 5.2;
  const refPos = viewMode === 'walk' ? playerPos : orbitControls.target;
  const refFeetY = viewMode === 'walk' ? playerPos.y - 1.68 : orbitControls.target.y;
  updateInteriorLightZone(refPos.x, refFeetY);
  if (floorBadge) {
    const flText = getFloorLabel(refPos.x, -refPos.z, refFeetY);
    if (flText !== lastFloorLabel) {
      lastFloorLabel = flText;
      floorBadge.textContent = flText;
    }
  }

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
