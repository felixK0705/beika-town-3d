import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Coordinate helper: Blender (x, y, z) -> Three.js (x, z, -y)
const b2t = (bx, by, bz = 0) => new THREE.Vector3(bx, bz, -by);

// ============================================================================
// BUILDING DIRECTORY & MULTI-FLOOR SPOTS
// ============================================================================
const BUILDINGS = {
  teitan: {
    name: '帝丹小學',
    defaultSpot: 'teitan1b',
    mapXY: [-35.0, 17.2],
    color: '#60a5fa',
    floors: [
      { spot: 'teitan3f', code: '3F', label: '音樂＆理科室' },
      { spot: 'teitan2f', code: '2F', label: '圖書室＆教室' },
      { spot: 'teitan1b', code: '1F', label: '1年B組＆保健室' },
      { spot: 'teitan', code: '室外', label: '正門校庭' },
    ],
  },
  kudo: {
    name: '工藤新一的家',
    defaultSpot: 'kudolib',
    mapXY: [-15.5, 14.2],
    color: '#a78bfa',
    floors: [
      { spot: 'kudo2f', code: '2F', label: '新一房＆夾層' },
      { spot: 'kudolib', code: '1F西', label: '玄關＆雙層書庫' },
      { spot: 'kudoliving', code: '1F東', label: '客廳＆沖矢廚房' },
      { spot: 'kudo', code: '室外', label: '洋館門前' },
    ],
  },
  agasa: {
    name: '阿笠博士的家',
    defaultSpot: 'agasa1f',
    mapXY: [-1.5, 13.8],
    color: '#facc15',
    floors: [
      { spot: 'agasa2f', code: '2F', label: '小哀＆博士臥室' },
      { spot: 'agasa1f', code: '1F', label: '客廳＆圓形廚房' },
      { spot: 'agasab1', code: 'B1', label: '地下秘密實驗室' },
      { spot: 'agasa', code: '室外', label: '庭院＆金龜車' },
    ],
  },
  mouri: {
    name: '毛利大樓',
    defaultSpot: 'mouri2f',
    mapXY: [17.4, 9.0],
    color: '#4ade80',
    floors: [
      { spot: 'mouri3f', code: '3F', label: '毛利家私宅' },
      { spot: 'mouri2f', code: '2F', label: '毛利偵探事務所' },
      { spot: 'mouri1f', code: '1F', label: '波洛咖啡廳' },
      { spot: 'mouri', code: '室外', label: '米花街角外觀' },
    ],
  },
  dept: {
    name: '米花百貨',
    defaultSpot: 'dept',
    mapXY: [40.5, 11.0],
    color: '#f87171',
    floors: [],
  },
  park: {
    name: '櫻花公園',
    defaultSpot: 'park',
    mapXY: [-4.5, -10.5],
    color: '#f9a8d4',
    floors: [],
  },
};

const LANDMARKS = {
  teitan: {
    building: 'teitan',
    name: '帝丹小學正門',
    tag: '米花町立小學',
    desc: '三層全連通校園，從正門穿過昇降口即可一路走樓梯探索至 3F。',
    walkPos: b2t(-34.5, 2.2, 1.72),
    lookAt: b2t(-35.0, 15.0, 4.8),
    orbitPos: b2t(-29.0, -5.5, 5.2),
    orbitTarget: b2t(-35.0, 14.5, 4.5),
  },
  teitan1b: {
    building: 'teitan',
    name: '帝丹小學 1F・1年B組 & 保健室',
    tag: '帝丹小學 1F',
    desc: '穿過擺滿上履き的昇降口，左側為柯南與灰原的 1年B組，右側為保健室與東側樓梯。',
    walkPos: b2t(-36.4, 16.4, 2.31),
    lookAt: b2t(-43.0, 17.65, 2.05),
    orbitPos: b2t(-31.0, 6.0, 5.5),
    orbitTarget: b2t(-39.5, 17.6, 2.2),
  },
  teitan2f: {
    building: 'teitan',
    name: '帝丹小學 2F・圖書室 & 2年A組',
    tag: '帝丹小學 2F',
    desc: '陽光灑落的橡木地板圖書室，四排實木藏書架與閱讀長桌，北側樓梯通往 3F。',
    walkPos: b2t(-34.4, 15.1, 5.72),
    lookAt: b2t(-40.5, 18.2, 5.15),
    orbitPos: b2t(-30.0, 5.0, 8.2),
    orbitTarget: b2t(-38.0, 17.6, 5.4),
  },
  teitan3f: {
    building: 'teitan',
    name: '帝丹小學 3F・音樂教室 & 理科室',
    tag: '帝丹小學 3F',
    desc: '西側音樂室設有舞台、黑色平台鋼琴與四幅作曲家油畫像；東側為石面水槽理科實驗室。',
    walkPos: b2t(-35.4, 15.4, 9.07),
    lookAt: b2t(-41.2, 18.5, 8.35),
    orbitPos: b2t(-30.0, 4.0, 11.2),
    orbitTarget: b2t(-38.0, 17.6, 8.6),
  },
  kudo: {
    building: 'kudo',
    name: '工藤新一的家（米花町 2-21）',
    tag: '歐式推理洋館',
    desc: '工藤優作與有希子留下的雙層洋館，推開桃花心木大門即可步入挑高福爾摩斯書庫。',
    walkPos: b2t(-15.5, 1.8, 1.72),
    lookAt: b2t(-15.5, 13.0, 4.0),
    orbitPos: b2t(-9.5, -6.8, 4.8),
    orbitTarget: b2t(-15.5, 13.0, 4.0),
  },
  kudolib: {
    building: 'kudo',
    name: '工藤宅 1F西・玄關與雙層福爾摩斯書庫',
    tag: '工藤宅 1F西',
    desc: '深胡桃木護牆板、波斯地毯、壁爐與 221B 福爾摩斯掛畫；沿紅絨大階梯可直上 2F。',
    walkPos: b2t(-15.8, 13.5, 2.53),
    lookAt: b2t(-19.8, 14.0, 2.65),
    orbitPos: b2t(-12.0, 3.0, 5.2),
    orbitTarget: b2t(-18.5, 14.0, 2.8),
  },
  kudoliving: {
    building: 'kudo',
    name: '工藤宅 1F東・歐式客廳 & 沖矢昴廚房餐廳',
    tag: '工藤宅 1F東',
    desc: '東翼歐式米白沙發與波斯地毯會客室，後方相連工藤家方格地磚廚房、餐桌與沖矢昴燉煮中的紅鍋咖哩。',
    walkPos: b2t(-13.35, 11.85, 2.53),
    lookAt: b2t(-11.20, 16.20, 1.85),
    orbitPos: b2t(-7.5, 3.0, 5.2),
    orbitTarget: b2t(-11.5, 15.0, 2.4),
  },
  kudo2f: {
    building: 'kudo',
    name: '工藤宅 2F・新一臥室 & 書庫夾層',
    tag: '工藤宅 2F',
    desc: '往西可漫步俯瞰書庫的黃銅欄杆夾層，往東則是工藤新一的深藍臥室與主臥室。',
    walkPos: b2t(-12.20, 13.45, 5.96),
    lookAt: b2t(-10.55, 12.75, 5.05),
    orbitPos: b2t(-11.0, 3.0, 8.5),
    orbitTarget: b2t(-14.5, 15.0, 5.4),
  },
  agasa: {
    building: 'agasa',
    name: '阿笠博士的家（米花町 2-22）',
    tag: '發明家圓頂宅',
    desc: '緊鄰工藤宅的圓頂住宅與黃色金龜車，包含 B1 實驗室、1F 圓形廚房與 2F 臥室。',
    walkPos: b2t(1.8, 1.3, 1.72),
    lookAt: b2t(2.6, 8.6, 1.65),
    orbitPos: b2t(5.4, -4.5, 3.8),
    orbitTarget: b2t(-0.2, 11.2, 3.2),
  },
  agasa1f: {
    building: 'agasa',
    name: '阿笠宅 1F・客廳 & 圓形中島廚房',
    tag: '阿笠宅 1F',
    desc: '原著標誌性的圓形木作中島廚房（吊掛銅鍋架與紅鍋咖哩）、墨綠布藝沙發客廳，可上下連通 B1 與 2F。',
    walkPos: b2t(-1.60, 11.15, 2.30),
    lookAt: b2t(-1.85, 14.6, 1.50),
    orbitPos: b2t(2.5, 3.5, 4.8),
    orbitTarget: b2t(-1.5, 14.0, 2.0),
  },
  agasab1: {
    building: 'agasa',
    name: '阿笠宅 B1・地下秘密發明實驗室',
    tag: '阿笠宅 B1',
    desc: '深灰工業地磚與金屬管線，包含秘密道具藍圖、變聲器、增強腳力球鞋、灰原哀研究電腦台、休息沙發與地下浴室門。',
    walkPos: b2t(-0.45, 13.15, -0.74),
    lookAt: b2t(-2.45, 15.65, -1.10),
    orbitPos: b2t(2.5, 4.5, 1.5),
    orbitTarget: b2t(-1.8, 15.0, -1.2),
  },
  agasa2f: {
    building: 'agasa',
    name: '阿笠宅 2F・灰原哀 & 博士臥室',
    tag: '阿笠宅 2F',
    desc: '溫潤橡木地板與獨立門廳隔間，西側為灰原哀的赤陶珊瑚色臥室，東側為阿笠博士的藍被臥室與地球儀。',
    walkPos: b2t(-0.35, 15.40, 5.41),
    lookAt: b2t(-0.35, 11.80, 4.65),
    orbitPos: b2t(2.5, 3.5, 7.2),
    orbitTarget: b2t(-1.5, 14.0, 4.8),
  },
  mouri: {
    building: 'mouri',
    name: '毛利大樓（米花町 5 丁目）',
    tag: '毛利大樓外觀',
    desc: '一樓波洛咖啡廳、二樓毛利偵探事務所、三樓毛利家私宅，全棟右側樓梯連通。',
    walkPos: b2t(18.6, 1.4, 1.72),
    lookAt: b2t(17.8, 5.4, 3.2),
    orbitPos: b2t(11.2, -6.5, 4.2),
    orbitTarget: b2t(17.6, 5.5, 4.6),
  },
  mouri1f: {
    building: 'mouri',
    name: '毛利大樓 1F・喫茶ポアロ（波洛咖啡廳）',
    tag: '毛利大樓 1F',
    desc: '深胡桃木地板、護牆腰板與深酒紅皮革卡座／吧台椅，安室透招牌火腿三明治與虹吸壺皆在眼前。',
    walkPos: b2t(16.65, 5.45, 1.92),
    lookAt: b2t(16.95, 9.0, 1.48),
    orbitPos: b2t(12.2, -4.5, 3.2),
    orbitTarget: b2t(16.8, 8.2, 1.6),
  },
  mouri2f: {
    building: 'mouri',
    name: '毛利大樓 2F・毛利偵探事務所',
    tag: '毛利大樓 2F',
    desc: '依原著重製：背對大窗的小五郎鋼桌視野開闊無遮擋、左右對坐芥黃接待沙發＋茶几、斜向 CRT 電視、洋子海報與藍染門簾茶水間。',
    walkPos: b2t(18.18, 10.35, 5.56),
    lookAt: b2t(16.45, 6.25, 4.82),
    orbitPos: b2t(12.2, -4.5, 6.2),
    orbitTarget: b2t(17.2, 7.8, 5.0),
  },
  mouri3f: {
    building: 'mouri',
    name: '毛利大樓 3F・毛利家私宅',
    tag: '毛利大樓 3F',
    desc: '依原著 2DK 重製：玄關鞋櫃與衛浴門、橡木地板餐桌起居室、門簾半開放廚房、小五郎＆柯南榻榻米和室與小蘭轉角窗西式臥室！',
    walkPos: b2t(18.65, 12.15, 8.92),
    lookAt: b2t(16.55, 9.25, 8.10),
    orbitPos: b2t(12.2, -4.5, 9.5),
    orbitTarget: b2t(17.2, 8.5, 8.4),
  },
  dept: {
    building: 'dept',
    name: '米花百貨（米花デパート）',
    tag: '商業區地標',
    desc: '五層樓石材與香檳金玻璃帷幕百貨，頂樓聳立發光「米花デパート」看板。',
    walkPos: b2t(36.0, -2.0, 1.72),
    lookAt: b2t(40.5, 8.5, 8.5),
    orbitPos: b2t(29.5, -9.0, 7.5),
    orbitTarget: b2t(40.5, 9.5, 9.2),
  },
  park: {
    building: 'park',
    name: '米花櫻花小公園',
    tag: '街角休憩區',
    desc: '米花大通南側的盛開櫻花公園，一旁設有東都巴士「米花町」站牌與長椅。',
    walkPos: b2t(-3.8, -6.2, 1.72),
    lookAt: b2t(0.5, 8.0, 3.5),
    orbitPos: b2t(-1.0, -26.5, 13.0),
    orbitTarget: b2t(0.8, 9.5, 4.0),
  },
};

// Contextual Stair Quick-Assist Portals (press F or tap pill near any staircase!)
const STAIR_LINKS = [
  // Mouri Building
  { pos: b2t(20.4, 5.1, 0.24), radius: 2.0, minFy: -0.5, maxFy: 1.8, targetSpot: 'mouri2f', label: '上 2F 毛利偵探事務所' },
  { pos: b2t(19.6, 8.9, 3.88), radius: 1.8, minFy: 2.8, maxFy: 5.0, targetSpot: 'mouri3f', label: '上 3F 毛利家私宅' },
  { pos: b2t(20.4, 8.7, 3.88), radius: 1.4, minFy: 2.8, maxFy: 5.0, targetSpot: 'mouri1f', label: '下 1F 波洛咖啡廳' },
  { pos: b2t(19.6, 12.7, 7.24), radius: 2.1, minFy: 6.2, maxFy: 8.5, targetSpot: 'mouri2f', label: '下 2F 毛利偵探事務所' },
  // Agasa House
  { pos: b2t(0.7, 11.4, 0.62), radius: 1.7, minFy: -0.2, maxFy: 1.6, targetSpot: 'agasab1', label: '下 B1 地下實驗室' },
  { pos: b2t(0.7, 14.4, -2.42), radius: 2.1, minFy: -3.2, maxFy: -1.0, targetSpot: 'agasa1f', label: '上 1F 圓形廚房客廳' },
  { pos: b2t(-1.8, 16.5, 0.62), radius: 1.8, minFy: -0.2, maxFy: 1.6, targetSpot: 'agasa2f', label: '上 2F 灰原＆博士臥室' },
  { pos: b2t(0.6, 16.5, 3.73), radius: 1.8, minFy: 2.8, maxFy: 4.8, targetSpot: 'agasa1f', label: '下 1F 圓形廚房客廳' },
  // Kudo Residence
  { pos: b2t(-14.8, 14.1, 0.85), radius: 2.1, minFy: 0.0, maxFy: 2.0, targetSpot: 'kudo2f', label: '上 2F 新一臥室＆夾層' },
  { pos: b2t(-14.8, 17.6, 4.28), radius: 2.1, minFy: 3.2, maxFy: 5.4, targetSpot: 'kudolib', label: '下 1F 福爾摩斯書庫' },
  // Teitan Elementary School
  { pos: b2t(-27.4, 15.0, 0.63), radius: 2.2, minFy: 0.0, maxFy: 2.0, targetSpot: 'teitan2f', label: '上 2F 帝丹圖書室' },
  { pos: b2t(-28.4, 20.1, 4.04), radius: 2.2, minFy: 3.0, maxFy: 5.2, targetSpot: 'teitan3f', label: '上 3F 音樂＆理科室' },
  { pos: b2t(-27.4, 19.3, 4.04), radius: 1.8, minFy: 3.0, maxFy: 5.2, targetSpot: 'teitan1b', label: '下 1F 1年B組＆保健室' },
  { pos: b2t(-32.5, 20.1, 7.39), radius: 2.2, minFy: 6.4, maxFy: 8.6, targetSpot: 'teitan2f', label: '下 2F 帝丹圖書室' },
];

// 6 Interactive Conan Discovery Clues
const CLUES = [
  {
    id: 'kudo_library',
    title: '工藤書庫的福爾摩斯全集',
    desc: '雙層桃花心木書庫與 221B 壁爐掛畫，可沿紅絨階梯登上 2F 夾層與新一臥室！',
    pos: b2t(-17.8, 14.0, 2.05),
  },
  {
    id: 'agasa_gadgets',
    title: '阿笠博士 B1 地下秘密實驗室',
    desc: '工作台陳列蝴蝶結變聲器、增強腳力球鞋、偵探團徽章與灰原哀的解藥研究台！',
    pos: b2t(-1.6, 15.1, -1.25),
  },
  {
    id: 'poirot_sandwich',
    title: '波洛咖啡廳・安室火腿三明治',
    desc: '進門右側為安室透的木吧台、虹吸壺與三明治櫃，左側為深酒紅皮革卡座！',
    pos: b2t(16.8, 8.2, 1.45),
  },
  {
    id: 'mouri_2f_desk',
    title: '毛利大樓 2F 事務所 & 3F 毛利家',
    desc: '2F 芥黃對坐沙發與小五郎鐵桌，樓上還有道地榻榻米暖桌客廳與小蘭房！',
    pos: b2t(18.1, 8.2, 5.15),
  },
  {
    id: 'teitan_clock',
    title: '帝丹小學全 3 層校園探索',
    desc: '1F 1年B組、2F 橡木圖書室、3F 黑色平台鋼琴音樂室與石面水槽理科室全通！',
    pos: b2t(-38.4, 17.6, 1.85),
  },
  {
    id: 'beika_dept_plaza',
    title: '米花百貨・商店街地標',
    desc: '五層樓米花デパート與隔壁米花書房、自動販賣機連成熱鬧街區，夜景更迷人！',
    pos: b2t(39.8, 2.5, 1.35),
  },
];

// Exterior static building collision AABBs
const COLLIDERS = [
  { minX: 1.55, maxX: 5.75, minY: 13.35, maxY: 17.80 },
  { minX: 5.05, maxX: 5.75, minY: 10.95, maxY: 13.50 },
  { minX: 23.7, maxX: 31.9, minY: 4.6, maxY: 13.8 },
  { minX: 32.8, maxX: 48.2, minY: 4.4, maxY: 18.0 },
  { minX: -30.2, maxX: -20.0, minY: -17.5, maxY: -8.8 },
  { minX: 20.6, maxX: 30.5, minY: -17.5, maxY: -8.8 },
  { minX: 31.5, maxX: 40.5, minY: -17.3, maxY: -8.8 },
  { minX: 2.35, maxX: 4.35, minY: 5.25, maxY: 9.45 },
];

const WORLD_BOUNDS = { minX: -48, maxX: 52, minY: -18, maxY: 34 };

// ============================================================================
// THREE.JS SCENE SETUP (Calibrated for True sRGB->Linear PBR GLB v9)
// ============================================================================
const canvas = document.getElementById('sceneCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xc9def2, 0.0026);

const isPortrait = () => window.innerWidth / window.innerHeight < 0.85;
const outdoorFov = () => (isPortrait() ? 66 : 54);
const indoorFov = () => (isPortrait() ? 72 : 66);
const camera = new THREE.PerspectiveCamera(outdoorFov(), window.innerWidth / window.innerHeight, 0.1, 420);

// Sky gradient dome shader
const skyUniforms = {
  topColor: { value: new THREE.Color(0x3f84dc) },
  midColor: { value: new THREE.Color(0x94cef8) },
  bottomColor: { value: new THREE.Color(0xf6ecd8) },
  cloudColor: { value: new THREE.Color(0xffffff) },
  cloudStrength: { value: 0.56 },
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

const pmremGen = new THREE.PMREMGenerator(renderer);
let envRenderTarget = null;
function updateSkyEnvironment(intensity = 0.92) {
  const envScene = new THREE.Scene();
  const envDome = new THREE.Mesh(new THREE.SphereGeometry(40, 16, 12), skyMat);
  envScene.add(envDome);
  if (envRenderTarget) envRenderTarget.dispose();
  envRenderTarget = pmremGen.fromScene(envScene, 0.04);
  scene.environment = envRenderTarget.texture;
  scene.environmentIntensity = intensity;
}

// Calibrated Outdoor + Warm Architectural Lighting Rig
const hemiLight = new THREE.HemisphereLight(0xdceeff, 0x6c6052, 0.80);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff1d8, 2.15);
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

// Smart Floor-Aware 3-Light Dynamic Interior Pool (rich warm anime glow calibrated for Linear RGB)
const INTERIOR_LIGHT_ZONES = [
  {
    // Mouri 3F Family Residence
    check: (bx, fy) => bx >= 10 && fy >= 5.6,
    lights: [
      [17.5, 10.2, 9.55, 0xffe4ba, 9.5, 13],
      [15.4, 6.9, 9.55, 0xffebd0, 8.2, 12],
      [18.7, 7.0, 9.55, 0xffebd0, 8.2, 12],
    ],
  },
  {
    // Mouri 2F Detective Agency
    check: (bx, fy) => bx >= 10 && fy >= 2.5,
    lights: [
      [16.8, 7.8, 6.45, 0xfff0d4, 10.0, 13],
      [16.8, 11.4, 6.35, 0xffe6be, 8.5, 12],
      [20.48, 9.2, 6.10, 0xffe4b8, 6.5, 11],
    ],
  },
  {
    // Mouri 1F Café Poirot & Entrance Stairwell
    check: (bx) => bx >= 10,
    lights: [
      [16.5, 6.8, 2.85, 0xffd79b, 9.2, 12],
      [17.2, 9.8, 2.85, 0xffe0ac, 9.2, 12],
      [20.48, 6.6, 3.10, 0xffe6be, 6.5, 11],
    ],
  },
  {
    // Agasa B1 Underground Lab
    check: (bx, fy) => bx >= -8 && bx < 10 && fy < -0.6,
    lights: [
      [-1.5, 15.2, -0.15, 0xe4f3ff, 11.0, 13],
      [-2.8, 13.0, -0.15, 0xdcf0ff, 9.5, 12],
      [0.4, 13.2, -0.10, 0xffefd0, 7.5, 11],
    ],
  },
  {
    // Agasa 2F Bedrooms
    check: (bx, fy) => bx >= -8 && bx < 10 && fy >= 2.2,
    lights: [
      [-2.8, 13.6, 6.05, 0xffe8c2, 9.2, 12],
      [0.1, 13.4, 6.05, 0xffe8c2, 9.2, 12],
      [-1.4, 16.2, 5.90, 0xfff0d6, 7.0, 11],
    ],
  },
  {
    // Agasa 1F Living Room & Circular Kitchen
    check: (bx) => bx >= -8 && bx < 10,
    lights: [
      [-2.8, 14.8, 3.15, 0xffe6bc, 9.5, 12],
      [-0.6, 12.6, 3.15, 0xffefce, 9.5, 12],
      [0.4, 16.0, 3.10, 0xffe6bc, 7.2, 11],
    ],
  },
  {
    // Kudo Residence 2F Gallery, Library Mezzanine & Bedrooms
    check: (bx, fy) => bx >= -25 && bx < -8 && fy >= 2.7,
    lights: [
      [-11.2, 13.0, 6.65, 0xffe6bc, 9.5, 13],
      [-11.0, 16.6, 6.65, 0xffe2b4, 9.0, 13],
      [-18.6, 16.8, 6.55, 0xffd79a, 10.5, 15],
    ],
  },
  {
    // Kudo Residence 1F Foyer, 2-Story Library & Parlor
    check: (bx) => bx >= -25 && bx < -8,
    lights: [
      [-14.8, 13.0, 3.45, 0xffdea4, 10.0, 14],
      [-19.1, 14.0, 4.25, 0xffd496, 12.0, 16],
      [-11.5, 14.2, 3.25, 0xffe2b2, 7.5, 12],
    ],
  },
  {
    // Teitan School 3F Music Room & Science Lab
    check: (bx, fy) => bx < -25 && fy >= 5.7,
    lights: [
      [-40.2, 17.8, 10.1, 0xfff6e4, 11.0, 15],
      [-35.0, 17.2, 10.1, 0xfff8ec, 9.5, 14],
      [-30.2, 17.4, 10.1, 0xf0f7ff, 10.5, 15],
    ],
  },
  {
    // Teitan School 2F Library & Class 2-A
    check: (bx, fy) => bx < -25 && fy >= 2.4,
    lights: [
      [-40.2, 17.6, 6.8, 0xfff5e4, 11.0, 15],
      [-34.6, 17.2, 6.8, 0xfff8ec, 9.5, 14],
      [-29.2, 18.0, 6.8, 0xfff5e4, 9.5, 14],
    ],
  },
  {
    // Teitan School 1F Entrance, Class 1-B & Infirmary
    check: (bx) => bx < -25,
    lights: [
      [-35.0, 16.5, 3.35, 0xfff5e4, 9.5, 14],
      [-40.2, 17.6, 3.35, 0xfff8ec, 10.5, 15],
      [-29.8, 18.2, 3.35, 0xfff5e4, 8.8, 14],
    ],
  },
];

const activeInteriorLights = [0, 1, 2].map(() => {
  const pt = new THREE.PointLight(0xfff0d0, 9.0, 13, 1.4);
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

// Night Accent Lights Group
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
const clueGeo = new THREE.OctahedronGeometry(0.12, 0);
const clueRingGeo = new THREE.RingGeometry(0.20, 0.26, 24);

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
    opacity: 0.72,
  });
  const ring = new THREE.Mesh(clueRingGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -1.1;
  g.add(ring);

  scene.add(g);
  clueMeshes.push({ group: g, gem, mat, ring, clue });
});

// ============================================================================
// LOAD BEIKA TOWN GLB MODEL (v9)
// ============================================================================
const emissiveMaterials = [];
const loadingScreen = document.getElementById('loadingScreen');
const progressBar = document.getElementById('progressBar');
const loadingPct = document.getElementById('loadingPct');
const loadingText = document.getElementById('loadingText');

const loader = new GLTFLoader();
loader.load(
  './models/beika_town.glb?v=13',
  (gltf) => {
    const root = gltf.scene;
    root.traverse((child) => {
      if (!child.isMesh) return;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      let isTranslucentGlass = false;
      mats.forEach((m) => {
        if (!m) return;
        const name = (m.name || '').toLowerCase();

        if (m.map) {
          m.map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        }

        // Translucent architectural & car glass
        if (name.includes('arch_glass') || name.includes('car_glass')) {
          isTranslucentGlass = true;
          m.transparent = true;
          m.opacity = name.includes('car_glass') ? 0.34 : 0.20;
          m.roughness = 0.06;
          m.metalness = 0.16;
          m.depthWrite = false;
          m.side = THREE.DoubleSide;
          return;
        }

        // Double-sided alpha signs & fabric curtains/noren
        if (
          name.includes('mouri_windowsign') ||
          name.includes('stopsign') ||
          name.includes('busstop') ||
          name.includes('roadtomare') ||
          name.includes('school_clock') ||
          name.includes('wallclock') ||
          name.includes('postsym')
        ) {
          m.transparent = true;
          m.alphaTest = 0.08;
          m.side = THREE.DoubleSide;
        } else if (name.includes('noren') || name.includes('curtain')) {
          m.side = THREE.DoubleSide;
        }

        // Glowing CRT TV screen in Mouri 2F
        if (name.includes('mouri_tvscreen')) {
          m.emissive = new THREE.Color(0xffffff);
          if (m.map) m.emissiveMap = m.map;
          m.emissiveIntensity = 0.65;
        }

        // Window glow, lamps & signs for Day / Sunset / Night transitions
        if (name.includes('interior_softglow') || name.includes('interior_warmglow')) {
          m.emissive = new THREE.Color(name.includes('warm') ? 0xffbb58 : 0xffe0a8);
          emissiveMaterials.push({ mat: m, kind: 'window', dayIntensity: 0.08 });
        } else if (name.includes('lantern_glow') || name.includes('signal_')) {
          if (!m.emissive || m.emissive.getHex() === 0) {
            m.emissive = new THREE.Color(0xfff0cc);
          }
          emissiveMaterials.push({ mat: m, kind: 'lamp', dayIntensity: 0.85 });
        } else if (
          name.includes('sign') ||
          name.includes('vend') ||
          name.includes('beikadept') ||
          name.includes('poirot_sign') ||
          name.includes('teitan_banner') ||
          name.includes('school_clock') ||
          name.includes('beikabooks')
        ) {
          if (!m.emissive || m.emissive.getHex() === 0) {
            m.emissive = new THREE.Color(0xfff0d0);
          }
          if (m.map && !m.emissiveMap) {
            m.emissiveMap = m.map;
          }
          emissiveMaterials.push({ mat: m, kind: 'sign', dayIntensity: 0.22 });
        }
      });
      child.castShadow = !isTranslucentGlass;
      child.receiveShadow = true;
    });
    scene.add(root);

    // Place player at the iconic Beika hero view
    if (isPortrait()) {
      setCameraLook(b2t(12.2, -6.8, 1.82), b2t(17.4, 5.4, 4.3));
    } else {
      setCameraLook(b2t(9.6, -6.2, 1.82), b2t(14.0, 6.2, 4.0));
    }
    setTimeOfDay('day');

    progressBar.style.width = '100%';
    loadingPct.textContent = '100%';
    setTimeout(() => {
      loadingScreen.classList.add('fade-out');
      setTimeout(() => loadingScreen.classList.add('hidden'), 420);
    }, 160);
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
// SMOOTH WALKING CONTROLLER (Velocity Damping + Smooth Look + Sliding Collision)
// ============================================================================
const isInstantMode = () => new URLSearchParams(window.location.search).get('instant') === '1';

let viewMode = 'walk';
const playerPos = b2t(9.6, -6.2, 1.82);
let yaw = 0;
let pitch = 0;
let targetYaw = 0;
let targetPitch = 0;
let velX = 0;
let velZ = 0;
let velY = 0;
let onGround = true;
let walkBobPhase = 0;

const keys = new Set();
let isDragging = false;
let lastPtrX = 0;
let lastPtrY = 0;
let joyVec = { x: 0, y: 0 };
let flyAnim = null;

function setCameraLook(pos, target) {
  playerPos.copy(pos);
  camera.position.copy(pos);
  const dir = new THREE.Vector3().subVectors(target, pos).normalize();
  yaw = Math.atan2(-dir.x, -dir.z);
  pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.88, 0.88));
  targetYaw = yaw;
  targetPitch = pitch;
  velX = 0;
  velZ = 0;
  applyWalkCamera();
}

function applyWalkCamera(bobOffset = 0) {
  camera.position.set(playerPos.x, playerPos.y + bobOffset, playerPos.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = yaw;
  camera.rotation.x = pitch;
  camera.rotation.z = 0;
}

function isInsideBuilding(bx, by) {
  if (bx >= 13.7 && bx <= 21.4 && by >= 4.4 && by <= 13.7) return true; // Mouri
  if (bx >= -4.7 && bx <= 1.5 && by >= 10.3 && by <= 17.6) return true; // Agasa
  if (bx >= -21.5 && bx <= -9.5 && by >= 9.3 && by <= 18.8) return true; // Kudo
  if (bx >= -43.6 && bx <= -26.4 && by >= 13.9 && by <= 21.2) return true; // Teitan
  return false;
}

function getGroundHeight(tx, tz, currentFeetY = 0.16) {
  const by = -tz;

  // 1. Mouri Building (1F / 2F / 3F + continuous East Stairwell)
  if (tx >= 13.85 && tx <= 21.30 && by >= 4.45 && by <= 13.65) {
    if (tx >= 19.72) {
      if (by >= 9.48 && by <= 12.92 && currentFeetY >= 3.0) {
        const t2 = THREE.MathUtils.clamp((by - 9.55) / (12.80 - 9.55), 0, 1);
        return 3.88 + t2 * (7.24 - 3.88);
      }
      if (by > 12.85 && currentFeetY >= 5.8) return 7.24;
      if (by >= 4.50 && by <= 8.55 && currentFeetY < 5.0) {
        const t1 = THREE.MathUtils.clamp((by - 4.65) / (8.40 - 4.65), 0, 1);
        return 0.16 + t1 * (3.88 - 0.16);
      }
      if (by >= 8.40 && by <= 9.60 && currentFeetY >= 2.5) return 3.88;
    }
    if (currentFeetY >= 5.8 && by >= 5.50) return 7.24;
    if (currentFeetY >= 2.5) return 3.88;
    if (tx <= 19.58 && by <= 11.95) return 0.24;
  }

  // 2. Kudo Residence (1F + Grand Staircase + 2F Mezzanine & Bedrooms)
  if (tx >= -16.6 && tx <= -13.0 && by >= 8.0 && by <= 10.75) {
    const t = THREE.MathUtils.clamp((by - 8.1) / (9.45 - 8.1), 0, 1);
    return 0.18 + t * (0.85 - 0.18);
  }
  if (tx >= -21.45 && tx <= -9.60 && by >= 9.25 && by <= 18.75) {
    if (tx >= -15.98 && tx <= -13.62 && by >= 14.35 && by <= 17.45) {
      const t = THREE.MathUtils.clamp((by - 14.42) / (17.38 - 14.42), 0, 1);
      return 0.85 + t * (4.28 - 0.85);
    }
    if (currentFeetY >= 2.75 && (tx >= -16.75 || by >= 16.82)) return 4.28;
    return 0.85;
  }

  // 3. Professor Agasa's House (B1 + 1F + 2F)
  if (tx >= -3.0 && tx <= -0.2 && by >= 8.35 && by <= 10.35 && currentFeetY >= -0.4) {
    const t = THREE.MathUtils.clamp((by - 8.45) / (9.2 - 8.45), 0, 1);
    return 0.18 + t * (0.62 - 0.18);
  }
  if (tx >= -4.60 && tx <= 1.42 && by >= 10.35 && by <= 17.58) {
    if (tx >= 0.20 && tx <= 1.32 && by >= 11.35 && by <= 14.48 && currentFeetY < 2.0) {
      const tb = THREE.MathUtils.clamp((by - 11.42) / (14.38 - 11.42), 0, 1);
      return 0.62 - tb * (0.62 - (-2.42));
    }
    if (by >= 16.36 && by <= 17.42 && tx >= -2.35 && tx <= 0.85 && currentFeetY >= -0.4) {
      const tu = THREE.MathUtils.clamp((tx - (-2.25)) / (0.72 - (-2.25)), 0, 1);
      return 0.62 + tu * (3.73 - 0.62);
    }
    if (currentFeetY >= 2.2) return 3.73;
    if (currentFeetY < -0.7) return -2.42;
    return 0.62;
  }

  // 4. Teitan Elementary School (1F + 2F + 3F)
  if (tx >= -36.9 && tx <= -33.1 && by >= 13.05 && by <= 13.95) {
    const t = THREE.MathUtils.clamp((by - 13.15) / (13.90 - 13.15), 0, 1);
    return 0.16 + t * (0.63 - 0.16);
  }
  if (tx >= -43.55 && tx <= -26.45 && by >= 13.95 && by <= 21.15) {
    if (tx >= -28.08 && tx <= -26.58 && by >= 15.10 && by <= 19.25 && currentFeetY < 5.2) {
      const t1 = THREE.MathUtils.clamp((by - 15.20) / (19.15 - 15.20), 0, 1);
      return 0.63 + t1 * (4.04 - 0.63);
    }
    if (by >= 19.58 && by <= 21.02 && tx >= -32.35 && tx <= -28.25 && currentFeetY >= 3.0) {
      const t2 = THREE.MathUtils.clamp((-28.30 - tx) / (-28.30 - (-32.25)), 0, 1);
      return 4.04 + t2 * (7.39 - 4.04);
    }
    if (currentFeetY >= 5.7) return 7.39;
    if (currentFeetY >= 2.4) return 4.04;
    return 0.63;
  }

  if (by > 1.5 || by < -5.5) return 0.16;
  return 0.0;
}

// Generous, forgiving indoor & outdoor collision
function collides(nx, nz, currentFeetY = 0.16) {
  const by = -nz;
  if (nx < WORLD_BOUNDS.minX || nx > WORLD_BOUNDS.maxX || by < WORLD_BOUNDS.minY || by > WORLD_BOUNDS.maxY) {
    return true;
  }
  const pad = 0.28;
  for (const c of COLLIDERS) {
    if (nx > c.minX - pad && nx < c.maxX + pad && by > c.minY - pad && by < c.maxY + pad) {
      return true;
    }
  }

  // A. Mouri Building (1F / 2F / 3F)
  if (nx >= 13.45 && nx <= 21.75 && by >= 4.25 && by <= 13.95) {
    if (nx < 14.12 || nx > 21.10 || by > 13.48) return true;

    if (currentFeetY >= 5.8) {
      if (by < 5.68) return true;
      if (nx > 19.48 && nx < 19.86 && by < 12.22) return true;
      if (by > 8.26 && by < 8.58 && !(nx > 14.82 && nx < 16.08) && !(nx > 17.58 && nx < 18.72) && nx < 19.65) return true;
      if (nx > 16.64 && nx < 16.92 && by < 8.42) return true;
      if (nx > 15.56 && nx < 15.86 && by > 8.55 && !(by > 9.75 && by < 12.05)) return true;
      if (nx > 16.82 && nx < 18.28 && by > 9.65 && by < 10.70) return true; // 3F Dining table
      return false;
    } else if (currentFeetY >= 2.55) {
      if (by < 4.88 && nx < 19.72) return true;
      if (nx > 19.48 && nx < 19.86 && !(by > 8.22 && by < 9.62)) return true;
      if (nx < 16.30 && by > 10.50 && by < 10.80) return true;
      if (nx > 16.10 && nx < 16.40 && by > 10.65 && !(by > 11.35 && by < 12.65)) return true;
      if (nx > 15.78 && nx < 17.72 && by > 5.05 && by < 6.00) return true; // Kogoro's desk
      if (nx > 14.64 && nx < 15.46 && by > 7.46 && by < 9.64) return true; // West yellow sofa
      if (nx > 17.54 && nx < 18.36 && by > 7.46 && by < 9.64) return true; // East yellow sofa
      if (nx > 16.10 && nx < 16.90 && by > 7.82 && by < 9.28) return true; // Center coffee table
      return false;
    } else {
      if (nx > 19.42 && nx < 19.84 && by > 4.35) return true;
      if (nx < 17.95 && by > 4.26 && by < 4.78) return true;
      if (nx < 19.55 && by > 11.75) return true;
      if (nx > 17.48 && nx < 19.55 && by > 6.24 && by < 11.02) return true;
      if (nx < 15.76 && by > 5.60 && by < 10.96) return true;
      return false;
    }
  }

  // B. Kudo Residence (1F / 2F)
  if (nx >= -21.85 && nx <= -9.15 && by >= 8.95 && by <= 19.15) {
    if (nx < -21.12 || nx > -9.90 || by > 18.42) return true;
    if (currentFeetY >= 2.75) {
      if (by < 11.14) return true;
      if (nx < -16.65 && by < 17.05) return true;
      if (by > 14.20 && by < 14.46 && nx > -16.05 && nx < -13.55) return true;
      if (by > 14.32 && by < 17.35 && ((nx > -16.12 && nx < -15.88) || (nx > -13.72 && nx < -13.48))) return true;
      if (nx > -12.38 && by > 14.56 && by < 14.84) return true;
      if (nx > -12.48 && nx < -12.22 && !(by > 12.45 && by < 14.30) && !(by > 16.40 && by < 18.30)) return true;
      return false;
    } else {
      if (nx < -16.70 && by < 9.65) return true;
      if (nx > -17.12 && nx < -16.48 && by < 10.92) return true;
      if (nx >= -16.70 && by < 11.12 && (nx < -15.72 || nx > -13.88)) return true;
      if (nx > -19.76 && nx < -18.34 && by > 13.14 && by < 14.86) return true;
      if (nx < -20.46 && by > 13.08 && by < 14.92) return true;
      if (nx > -12.15 && nx < -10.35 && by > 12.25 && by < 14.45) return true; // East parlor sofa/table
      if (nx > -12.05 && nx < -10.65 && by > 15.95 && by < 16.95) return true; // Kudo dining table
      if (nx > -13.15 && nx < -9.85 && by > 17.65) return true; // Kudo kitchen counter
      return false;
    }
  }

  // C. Professor Agasa's House (B1 / 1F / 2F)
  if (currentFeetY >= -0.7 && Math.hypot(nx - (-4.65), by - 11.45) < 1.82) return true;
  if (nx >= -4.90 && nx <= 1.65 && by >= 10.12 && by <= 17.85) {
    if (nx < -4.38 || nx > 1.26 || by > 17.38) return true;
    if (currentFeetY < -0.7) {
      if (by < 10.64) return true;
      if (by > 16.46) return true;
      if (nx < -3.56 && by > 11.50 && by < 16.20) return true;
      return false;
    } else if (currentFeetY >= 2.2) {
      if (by < 10.64) return true;
      if (by > 16.16 && by < 16.42 && nx > -2.35 && nx < 0.78) return true;
      if (nx > -1.70 && nx < -1.40 && by < 14.85) return true;
      // 2F bedroom hall wall at Y=14.80 (open doorways: West [-3.15, -2.02], East [-1.05, +0.30])
      if (by > 14.66 && by < 14.94 && !(nx > -3.15 && nx < -2.02) && !(nx > -1.05 && nx < 0.30)) return true;
      return false;
    } else {
      if (by < 10.64 && (nx < -2.20 || nx > -1.00)) return true;
      if (nx > 0.00 && nx < 0.28 && by > 11.35 && by < 14.55) return true;
      if (Math.hypot(nx - (-0.72), by - 12.85) < 0.84) return true; // Circular island
      if (nx < -3.55 && by > 13.55 && by < 15.80) return true; // Green sofa
      if (nx > -3.10 && nx < -2.42 && by > 14.12 && by < 15.20) return true; // Coffee table
      if (nx > 0.65 && nx < 1.28 && by > 14.90 && by < 15.50) return true; // Relocated fridge
      return false;
    }
  }

  // D. Teitan Elementary School (1F / 2F / 3F)
  if (nx >= -43.85 && nx <= -26.15 && by >= 13.72 && by <= 21.45) {
    if (nx < -43.12 || nx > -26.66 || by > 20.92) return true;
    if (currentFeetY >= 5.7) {
      if (by < 14.28) return true;
      if (by > 19.42 && by < 19.70 && nx > -32.35 && nx < -28.25) return true;
      if (nx < -40.78 && by > 17.70 && by < 19.80) return true;
      return false;
    } else if (currentFeetY >= 2.4) {
      if (by < 14.28) return true;
      if (nx > -28.26 && nx < -27.98 && by > 15.05 && by < 19.25) return true;
      return false;
    } else {
      if (by < 14.26 && (nx < -36.55 || nx > -33.45)) return true;
      if (by > 14.45 && by < 16.82 && ((nx > -36.74 && nx < -36.16) || (nx > -33.84 && nx < -33.26))) return true;
      if (nx < -41.58 && by > 17.00 && by < 18.30) return true;
      if (nx > -31.46 && nx < -29.38 && by > 19.80) return true;
      return false;
    }
  }

  return false;
}

// Smooth sliding movement with doorway corner-assist
function trySlideMove(dx, dz, feetY) {
  if (!collides(playerPos.x + dx, playerPos.z + dz, feetY)) {
    playerPos.x += dx;
    playerPos.z += dz;
    return;
  }
  let moved = false;
  if (!collides(playerPos.x + dx, playerPos.z, feetY)) {
    playerPos.x += dx;
    moved = true;
  }
  if (!collides(playerPos.x, playerPos.z + dz, feetY)) {
    playerPos.z += dz;
    moved = true;
  }
  if (!moved) {
    // Gentle doorway corner nudge so player glides past door jambs cleanly
    const nudges = [0.16, -0.16];
    if (Math.abs(dz) > Math.abs(dx)) {
      for (const n of nudges) {
        if (!collides(playerPos.x + n, playerPos.z + dz, feetY)) {
          playerPos.x += n * 0.35;
          playerPos.z += dz * 0.85;
          return;
        }
      }
    } else {
      for (const n of nudges) {
        if (!collides(playerPos.x + dx, playerPos.z + n, feetY)) {
          playerPos.x += dx * 0.85;
          playerPos.z += n * 0.35;
          return;
        }
      }
    }
  }
}

// ============================================================================
// INPUT LISTENERS (Keyboard, Smooth Drag-Look, PointerLock, Joystick)
// ============================================================================
let activeNearClue = null;
let activeNearStair = null;

window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'KeyF') {
    if (activeNearClue) {
      collectClue(activeNearClue);
    } else if (activeNearStair) {
      teleportTo(activeNearStair.targetSpot, true);
    }
  } else if (e.code === 'KeyM' && !e.repeat) {
    toggleMapPopover();
  } else if (e.code === 'KeyH' && !e.repeat) {
    toggleHudVisibility();
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.code));

const crosshair = document.getElementById('crosshair');
const btnPointerLock = document.getElementById('btnPointerLock');
const pointerLockLabel = document.getElementById('pointerLockLabel');

btnPointerLock.addEventListener('click', () => {
  if (viewMode !== 'walk') setViewMode('walk');
  canvas.requestPointerLock?.();
});

document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === canvas;
  crosshair.classList.toggle('hidden', !locked);
  btnPointerLock.classList.toggle('active', locked);
  if (pointerLockLabel) {
    pointerLockLabel.textContent = locked ? 'ESC 解除' : '鎖定視角';
  }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

let lookPointerId = null;
let wheelWalkImpulse = 0;

canvas.addEventListener('pointerdown', (e) => {
  if (viewMode !== 'walk') return;
  if (document.pointerLockElement === canvas) return;
  if (e.pointerId === joyPointerId) return;
  lookPointerId = e.pointerId;
  isDragging = true;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
  downPos = { x: e.clientX, y: e.clientY };
  canvas.setPointerCapture?.(e.pointerId);
});

window.addEventListener('pointermove', (e) => {
  if (viewMode !== 'walk') return;
  if (document.pointerLockElement === canvas) {
    yaw -= e.movementX * 0.0022;
    pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.0022, -1.2, 1.2);
    targetYaw = yaw;
    targetPitch = pitch;
    return;
  }
  if (!isDragging || e.pointerId !== lookPointerId) return;
  const dx = e.clientX - lastPtrX;
  const dy = e.clientY - lastPtrY;
  lastPtrX = e.clientX;
  lastPtrY = e.clientY;
  // Standard intuitive 3D look: drag right = look right, drag up = look up (instant, zero lag)
  yaw -= dx * 0.0052;
  pitch = THREE.MathUtils.clamp(pitch - dy * 0.0044, -1.2, 1.2);
  targetYaw = yaw;
  targetPitch = pitch;
});

function endLookDrag(e) {
  if (e.pointerId !== lookPointerId) return;
  isDragging = false;
  lookPointerId = null;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) <= 8) {
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(clueMeshes.map((c) => c.gem), false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.clueId;
      const found = CLUES.find((c) => c.id === id);
      if (found) collectClue(found);
    }
  }
}

window.addEventListener('pointerup', endLookDrag);
window.addEventListener('pointercancel', endLookDrag);

// Mouse wheel steps forward/backward smoothly in Walk mode for effortless one-handed browsing
canvas.addEventListener('wheel', (e) => {
  if (viewMode !== 'walk') return;
  e.preventDefault();
  wheelWalkImpulse = THREE.MathUtils.clamp(wheelWalkImpulse - Math.sign(e.deltaY) * 0.85, -2.5, 2.5);
}, { passive: false });

const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

// Mobile Virtual Joystick
const joystickZone = document.getElementById('joystickZone');
const joystickBase = document.getElementById('joystickBase');
const joystickKnob = document.getElementById('joystickKnob');
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
if (isTouchDevice) joystickZone.classList.remove('hidden');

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
  let dx = e.clientX - (rect.left + rect.width / 2);
  let dy = e.clientY - (rect.top + rect.height / 2);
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
// UI CONTROLS: 2-TIER BUILDING + FLOOR SWITCHER, NON-BLOCKING TOAST, CLUES
// ============================================================================
const btnWalk = document.getElementById('btnWalk');
const btnOrbit = document.getElementById('btnOrbit');
const btnDay = document.getElementById('btnDay');
const btnSunset = document.getElementById('btnSunset');
const btnNight = document.getElementById('btnNight');
const badgeCount = document.getElementById('badgeCount');
const floorBadge = document.getElementById('floorBadge');
const floorPanel = document.getElementById('floorPanel');
const floorPanelTitle = document.getElementById('floorPanelTitle');
const floorList = document.getElementById('floorList');
const stairPrompt = document.getElementById('stairPrompt');
const stairPromptText = document.getElementById('stairPromptText');
const cluePrompt = document.getElementById('cluePrompt');
const cluePromptText = document.getElementById('cluePromptText');
const toastBar = document.getElementById('toastBar');
const toastTag = document.getElementById('toastTag');
const toastTitle = document.getElementById('toastTitle');
const toastDesc = document.getElementById('toastDesc');

let toastTimer = null;
function showToast(tag, title, desc, durationMs = 4500) {
  if (toastTimer) clearTimeout(toastTimer);
  toastTag.textContent = tag;
  toastTitle.textContent = title;
  toastDesc.textContent = desc;
  toastBar.classList.remove('hidden', 'fade-out');
  toastTimer = setTimeout(() => {
    toastBar.classList.add('fade-out');
    setTimeout(() => toastBar.classList.add('hidden'), 300);
  }, durationMs);
}
document.getElementById('toastClose').onclick = () => {
  if (toastTimer) clearTimeout(toastTimer);
  toastBar.classList.add('hidden');
};

badgeCount.addEventListener('click', () => {
  showToast('偵探集章', `已發現 ${discoveredClues.size} / ${CLUES.length} 枚彩蛋`, '走近各棟建築內的發光金菱形按 F 或點擊收集！', 4000);
});

let currentPanelBuilding = null;
let currentActiveSpot = null;

function renderFloorPanel(buildingKey, activeSpot = null) {
  const b = BUILDINGS[buildingKey];
  if (!b || !b.floors || b.floors.length === 0) {
    currentPanelBuilding = null;
    floorPanel.classList.add('hidden');
    return;
  }
  if (currentPanelBuilding !== buildingKey) {
    currentPanelBuilding = buildingKey;
    floorPanelTitle.textContent = b.name;
    floorList.innerHTML = '';
    // Horizontal bar reads naturally left-to-right: 室外 -> B1 -> 1F -> 2F -> 3F
    [...b.floors].reverse().forEach((f) => {
      const btn = document.createElement('button');
      btn.className = 'floor-btn';
      btn.dataset.spot = f.spot;
      btn.innerHTML = `<span class="floor-code">${f.code}</span><span class="floor-name">${f.label}</span>`;
      btn.addEventListener('click', () => teleportTo(f.spot, true));
      floorList.appendChild(btn);
    });
  }
  floorPanel.classList.remove('hidden');
  if (activeSpot) {
    currentActiveSpot = activeSpot;
    floorList.querySelectorAll('.floor-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.spot === activeSpot);
    });
  }
}

const dockBtns = Array.from(document.querySelectorAll('.dock-btn'));
function setActiveBuildingDock(buildingKey) {
  dockBtns.forEach((b) => b.classList.toggle('active', b.dataset.building === buildingKey));
}

function teleportTo(key, showNotice = true) {
  const lm = LANDMARKS[key];
  if (!lm) return;

  setActiveBuildingDock(lm.building);
  renderFloorPanel(lm.building, key);

  if (viewMode === 'walk') {
    const startPos = playerPos.clone();
    const endPos = lm.walkPos.clone();
    const dir = new THREE.Vector3().subVectors(lm.lookAt, endPos).normalize();
    const endYaw = Math.atan2(-dir.x, -dir.z);
    const endPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.88, 0.88));
    velX = 0;
    velZ = 0;
    velY = 0;
    onGround = true;

    if (isInstantMode()) {
      playerPos.copy(endPos);
      yaw = endYaw;
      pitch = endPitch;
      targetYaw = endYaw;
      targetPitch = endPitch;
      flyAnim = null;
      // Immediately snap FOV for crisp instant captures
      const desiredFov = isInsideBuilding(endPos.x, -endPos.z) ? indoorFov() : outdoorFov();
      if (Math.abs(camera.fov - desiredFov) > 0.1) {
        camera.fov = desiredFov;
        camera.updateProjectionMatrix();
      }
      applyWalkCamera(0);
    } else {
      flyAnim = { t: 0, duration: 0.58, startPos, endPos, startYaw: yaw, endYaw, startPitch: pitch, endPitch };
    }
  } else {
    camera.position.copy(lm.orbitPos);
    orbitControls.target.copy(lm.orbitTarget);
    orbitControls.update();
  }

  if (showNotice && !isInstantMode()) {
    showToast(lm.tag, lm.name, lm.desc);
  }
}

// Expose helper for clean QA & testing
window.__beikaTeleport = (spot) => teleportTo(spot, false);

dockBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const bKey = btn.dataset.building;
    const b = BUILDINGS[bKey];
    if (b) teleportTo(b.defaultSpot, true);
  });
});

stairPrompt.addEventListener('click', () => {
  if (activeNearStair) teleportTo(activeNearStair.targetSpot, true);
});

cluePrompt.addEventListener('click', () => {
  if (activeNearClue) collectClue(activeNearClue);
});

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
    applyWalkCamera(0);
    if (isTouchDevice) joystickZone.classList.remove('hidden');
  }
}

btnWalk.onclick = () => setViewMode('walk');
btnOrbit.onclick = () => setViewMode('orbit');

function setTimeOfDay(preset) {
  [btnDay, btnSunset, btnNight].forEach((b) => b.classList.remove('active'));
  if (preset === 'day') {
    btnDay.classList.add('active');
    skyUniforms.topColor.value.setHex(0x3f84dc);
    skyUniforms.midColor.value.setHex(0x94cef8);
    skyUniforms.bottomColor.value.setHex(0xf6ecd8);
    skyUniforms.cloudColor.value.setHex(0xffffff);
    skyUniforms.cloudStrength.value = 0.56;
    skyUniforms.starStrength.value = 0.0;
    scene.fog.color.setHex(0xc9def2);
    scene.fog.density = 0.0024;
    hemiLight.color.setHex(0xdceeff);
    hemiLight.groundColor.setHex(0x6c6052);
    hemiLight.intensity = 0.80;
    sunLight.color.setHex(0xfff1d8);
    sunLight.intensity = 2.15;
    sunLight.position.set(-48, 38, 42);
    renderer.toneMappingExposure = 1.04;
    nightLightGroup.visible = false;
    emissiveMaterials.forEach(({ mat, kind, dayIntensity }) => {
      if (kind === 'window') mat.emissiveIntensity = 0.08;
      else if (kind === 'lamp') mat.emissiveIntensity = 0.85;
      else mat.emissiveIntensity = Math.min(dayIntensity, 0.22);
    });
    updateSkyEnvironment(0.92);
  } else if (preset === 'sunset') {
    btnSunset.classList.add('active');
    skyUniforms.topColor.value.setHex(0x283268);
    skyUniforms.midColor.value.setHex(0xc9684c);
    skyUniforms.bottomColor.value.setHex(0xf6b264);
    skyUniforms.cloudColor.value.setHex(0xffcfa0);
    skyUniforms.cloudStrength.value = 0.48;
    skyUniforms.starStrength.value = 0.15;
    scene.fog.color.setHex(0xc97e60);
    scene.fog.density = 0.0040;
    hemiLight.color.setHex(0xffc394);
    hemiLight.groundColor.setHex(0x46323c);
    hemiLight.intensity = 0.65;
    sunLight.color.setHex(0xff9448);
    sunLight.intensity = 1.95;
    sunLight.position.set(-64, 14, 34);
    renderer.toneMappingExposure = 1.06;
    nightLightGroup.visible = true;
    nightLightGroup.children.forEach((l) => (l.intensity = 12));
    emissiveMaterials.forEach(({ mat, kind }) => {
      if (kind === 'window') mat.emissiveIntensity = 1.15;
      else if (kind === 'lamp') mat.emissiveIntensity = 1.65;
      else mat.emissiveIntensity = 0.85;
    });
    updateSkyEnvironment(0.75);
  } else {
    btnNight.classList.add('active');
    skyUniforms.topColor.value.setHex(0x071026);
    skyUniforms.midColor.value.setHex(0x13244a);
    skyUniforms.bottomColor.value.setHex(0x262442);
    skyUniforms.cloudColor.value.setHex(0x283b66);
    skyUniforms.cloudStrength.value = 0.12;
    skyUniforms.starStrength.value = 0.9;
    scene.fog.color.setHex(0x101a32);
    scene.fog.density = 0.0050;
    hemiLight.color.setHex(0x5272b2);
    hemiLight.groundColor.setHex(0x1c1e2e);
    hemiLight.intensity = 0.45;
    sunLight.color.setHex(0x7aa4ff);
    sunLight.intensity = 0.48;
    sunLight.position.set(34, 42, 28);
    renderer.toneMappingExposure = 1.12;
    nightLightGroup.visible = true;
    nightLightGroup.children.forEach((l, i) => (l.intensity = nightPointSpecs[i][4]));
    emissiveMaterials.forEach(({ mat, kind }) => {
      if (kind === 'window') mat.emissiveIntensity = 1.95;
      else if (kind === 'lamp') mat.emissiveIntensity = 2.4;
      else mat.emissiveIntensity = 1.35;
    });
    updateSkyEnvironment(0.62);
  }
  renderer.shadowMap.needsUpdate = true;
}

btnDay.onclick = () => setTimeOfDay('day');
btnSunset.onclick = () => setTimeOfDay('sunset');
btnNight.onclick = () => setTimeOfDay('night');

const badgeCountText = document.getElementById('badgeCountText');
function collectClue(clue) {
  const already = discoveredClues.has(clue.id);
  discoveredClues.add(clue.id);
  if (badgeCountText) {
    badgeCountText.textContent = `${discoveredClues.size} / ${CLUES.length}`;
  }
  const entry = clueMeshes.find((c) => c.clue.id === clue.id);
  if (entry) {
    entry.mat.color.setHex(0x4ade80);
    entry.mat.emissive.setHex(0x16a34a);
  }
  if (discoveredClues.size === CLUES.length && !already) {
    showToast('全數解鎖', `已集滿 ${CLUES.length} 枚偵探線索`, clue.desc, 6500);
  } else {
    showToast(already ? '已記錄' : '發現線索', clue.title, clue.desc, 5500);
  }
}

// Help Modal
const helpModal = document.getElementById('helpModal');
document.getElementById('btnHelp').onclick = () => helpModal.classList.remove('hidden');
document.getElementById('helpClose').onclick = () => helpModal.classList.add('hidden');
document.getElementById('helpOk').onclick = () => helpModal.classList.add('hidden');
helpModal.addEventListener('click', (e) => {
  if (e.target === helpModal) helpModal.classList.add('hidden');
});

// Collapsible Architectural Map Popover & Cinema Clean-View Toggle
const btnMap = document.getElementById('btnMap');
const mapPopover = document.getElementById('mapPopover');
const mapClose = document.getElementById('mapClose');
const btnHideHud = document.getElementById('btnHideHud');
const btnShowHud = document.getElementById('btnShowHud');

function toggleMapPopover(forceOpen = null) {
  const willOpen = forceOpen !== null ? forceOpen : mapPopover.classList.contains('hidden');
  mapPopover.classList.toggle('hidden', !willOpen);
  btnMap.classList.toggle('active', willOpen);
  btnMap.setAttribute('aria-expanded', String(willOpen));
  if (willOpen) drawMinimap();
}

function toggleHudVisibility(forceHide = null) {
  const willHide = forceHide !== null ? forceHide : !document.body.classList.contains('hud-hidden');
  document.body.classList.toggle('hud-hidden', willHide);
  btnShowHud.classList.toggle('hidden', !willHide);
  if (willHide) toggleMapPopover(false);
}

btnMap.addEventListener('click', () => toggleMapPopover());
mapClose.addEventListener('click', () => toggleMapPopover(false));
btnHideHud.addEventListener('click', () => toggleHudVisibility(true));
btnShowHud.addEventListener('click', () => toggleHudVisibility(false));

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
// ARCHITECTURAL BLUEPRINT MINI-MAP (HiDPI Crisp Street Plan + Viewing Cone)
// ============================================================================
const miniCanvas = document.getElementById('minimap');
const mctx = miniCanvas.getContext('2d');
const MINI_W = 248;
const MINI_H = 148;
const MINI_DPR = Math.min(window.devicePixelRatio || 1, 2);
miniCanvas.width = MINI_W * MINI_DPR;
miniCanvas.height = MINI_H * MINI_DPR;
mctx.scale(MINI_DPR, MINI_DPR);

const mapX = (bx) => ((bx + 50) / 104) * MINI_W;
const mapY = (by) => ((32 - by) / 50) * MINI_H;

const MAP_FOOTPRINTS = [
  { key: 'teitan', label: '帝丹', x: -43.5, y: 21.2, w: 17.0, h: 7.4 },
  { key: 'kudo',   label: '工藤', x: -21.5, y: 18.8, w: 12.0, h: 9.6 },
  { key: 'agasa',  label: '阿笠', x: -4.8,  y: 17.6, w: 6.4,  h: 7.4 },
  { key: 'mouri',  label: '毛利', x: 13.6,  y: 13.8, w: 8.0,  h: 9.4 },
  { key: 'dept',   label: '百貨', x: 33.5,  y: 17.2, w: 14.0, h: 11.4 },
  { key: 'park',   label: '公園', x: -11.5, y: -7.0, w: 14.0, h: 7.5 },
];

miniCanvas.addEventListener('click', (e) => {
  const rect = miniCanvas.getBoundingClientRect();
  const cx = ((e.clientX - rect.left) / rect.width) * MINI_W;
  const cy = ((e.clientY - rect.top) / rect.height) * MINI_H;
  let bestKey = null;
  let bestDist = 30;
  for (const [bKey, b] of Object.entries(BUILDINGS)) {
    const d = Math.hypot(cx - mapX(b.mapXY[0]), cy - mapY(b.mapXY[1]));
    if (d < bestDist) {
      bestDist = d;
      bestKey = bKey;
    }
  }
  if (bestKey) teleportTo(BUILDINGS[bestKey].defaultSpot, true);
});

function drawMinimap() {
  if (mapPopover.classList.contains('hidden')) return;
  mctx.clearRect(0, 0, MINI_W, MINI_H);

  // Subtle matte slate drafting paper
  mctx.fillStyle = '#14171e';
  mctx.fillRect(0, 0, MINI_W, MINI_H);

  // Architectural coordinate grid
  mctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  mctx.lineWidth = 1;
  for (let gx = 24; gx < MINI_W; gx += 24) {
    mctx.beginPath();
    mctx.moveTo(gx + 0.5, 0);
    mctx.lineTo(gx + 0.5, MINI_H);
    mctx.stroke();
  }
  for (let gy = 24; gy < MINI_H; gy += 24) {
    mctx.beginPath();
    mctx.moveTo(0, gy + 0.5);
    mctx.lineTo(MINI_W, gy + 0.5);
    mctx.stroke();
  }

  // Streets (Beika-dori + Cross Avenue)
  mctx.fillStyle = 'rgba(255, 255, 255, 0.075)';
  mctx.fillRect(0, mapY(1.8), MINI_W, mapY(-5.6) - mapY(1.8));
  mctx.fillRect(mapX(7.2), mapY(32), mapX(12.2) - mapX(7.2), mapY(1.8) - mapY(32));

  // Fine dashed street centerline
  mctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  mctx.setLineDash([4, 4]);
  mctx.beginPath();
  mctx.moveTo(0, mapY(-1.9));
  mctx.lineTo(MINI_W, mapY(-1.9));
  mctx.stroke();
  mctx.setLineDash([]);

  // Architectural building footprints + crisp minimal labels
  mctx.font = '500 9.5px "Inter", "Noto Sans TC", sans-serif';
  mctx.textAlign = 'center';
  mctx.textBaseline = 'middle';

  for (const fp of MAP_FOOTPRINTS) {
    const rx = mapX(fp.x);
    const ry = mapY(fp.y);
    const rw = mapX(fp.x + fp.w) - rx;
    const rh = mapY(fp.y - fp.h) - ry;
    const isCurrent = currentPanelBuilding === fp.key;

    mctx.fillStyle = isCurrent ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.07)';
    mctx.strokeStyle = isCurrent ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.22)';
    mctx.lineWidth = isCurrent ? 1.25 : 0.85;
    mctx.beginPath();
    mctx.roundRect(rx, ry, rw, rh, 3);
    mctx.fill();
    mctx.stroke();

    mctx.fillStyle = isCurrent ? '#ffffff' : 'rgba(235, 239, 246, 0.72)';
    mctx.fillText(fp.label, rx + rw / 2, ry + rh / 2 + 0.5);
  }

  // Player position & viewing-cone radar beam
  const px = viewMode === 'walk' ? playerPos.x : orbitControls.target.x;
  const py = -(viewMode === 'walk' ? playerPos.z : orbitControls.target.z);
  const mx = THREE.MathUtils.clamp(mapX(px), 8, MINI_W - 8);
  const my = THREE.MathUtils.clamp(mapY(py), 8, MINI_H - 8);

  mctx.save();
  mctx.translate(mx, my);
  if (viewMode === 'walk') {
    mctx.rotate(-yaw);
    // Soft translucent view cone
    const grad = mctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    grad.addColorStop(0, 'rgba(217, 67, 67, 0.42)');
    grad.addColorStop(1, 'rgba(217, 67, 67, 0.0)');
    mctx.fillStyle = grad;
    mctx.beginPath();
    mctx.moveTo(0, 0);
    mctx.arc(0, 0, 24, -Math.PI * 0.72, -Math.PI * 0.28);
    mctx.closePath();
    mctx.fill();
  }
  // Crisp crimson-accented locator dot with white ring
  mctx.fillStyle = '#d94343';
  mctx.beginPath();
  mctx.arc(0, 0, 3.8, 0, Math.PI * 2);
  mctx.fill();
  mctx.strokeStyle = '#ffffff';
  mctx.lineWidth = 1.5;
  mctx.stroke();
  mctx.restore();
}

// ============================================================================
// LIVE LOCATION & FLOOR DETECTION
// ============================================================================
function detectLocation(bx, by, fy) {
  if (bx >= 13.5 && bx <= 21.7 && by >= 4.2 && by <= 13.9) {
    if (fy >= 5.8) return { building: 'mouri', spot: 'mouri3f', label: '毛利大樓 3F・毛利家私宅' };
    if (fy >= 2.5) return { building: 'mouri', spot: 'mouri2f', label: '毛利大樓 2F・偵探事務所' };
    return { building: 'mouri', spot: 'mouri1f', label: '毛利大樓 1F・波洛咖啡廳' };
  }
  if (bx >= -4.8 && bx <= 1.6 && by >= 10.1 && by <= 17.8) {
    if (fy < -0.7) return { building: 'agasa', spot: 'agasab1', label: '阿笠宅 B1・地下實驗室' };
    if (fy >= 2.2) return { building: 'agasa', spot: 'agasa2f', label: '阿笠宅 2F・小哀＆博士房' };
    return { building: 'agasa', spot: 'agasa1f', label: '阿笠宅 1F・圓形廚房客廳' };
  }
  if (bx >= -21.8 && bx <= -9.2 && by >= 9.0 && by <= 19.0) {
    if (fy >= 2.75) return { building: 'kudo', spot: 'kudo2f', label: '工藤宅 2F・新一房＆夾層' };
    if (bx >= -13.6) return { building: 'kudo', spot: 'kudoliving', label: '工藤宅 1F東・客廳＆沖矢廚房' };
    return { building: 'kudo', spot: 'kudolib', label: '工藤宅 1F西・福爾摩斯書庫' };
  }
  if (bx >= -43.8 && bx <= -26.2 && by >= 13.8 && by <= 21.4) {
    if (fy >= 5.7) return { building: 'teitan', spot: 'teitan3f', label: '帝丹小學 3F・音樂＆理科室' };
    if (fy >= 2.4) return { building: 'teitan', spot: 'teitan2f', label: '帝丹小學 2F・圖書室＆教室' };
    return { building: 'teitan', spot: 'teitan1b', label: '帝丹小學 1F・1年B組＆保健室' };
  }
  return { building: null, spot: null, label: '米花大通・街景' };
}

let lastLocLabel = '';
let lastDetectedSpot = null;

// ============================================================================
// MAIN ANIMATION LOOP
// ============================================================================
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  const refPos = viewMode === 'walk' ? playerPos : orbitControls.target;
  const refFeetY = viewMode === 'walk' ? playerPos.y - 1.68 : orbitControls.target.y;
  const refBy = -refPos.z;

  updateInteriorLightZone(refPos.x, refFeetY);

  // Sync live location pill & auto-update elevator panel when walking across floors/buildings
  const loc = detectLocation(refPos.x, refBy, refFeetY);
  if (loc.label !== lastLocLabel) {
    lastLocLabel = loc.label;
    floorBadge.textContent = loc.label;
  }
  if (loc.building && loc.spot !== lastDetectedSpot) {
    lastDetectedSpot = loc.spot;
    setActiveBuildingDock(loc.building);
    renderFloorPanel(loc.building, loc.spot);
  } else if (!loc.building && lastDetectedSpot !== null) {
    lastDetectedSpot = null;
  }

  // Smooth Dynamic FOV (wider 66° indoors, cinematic 54° outdoors)
  const targetFov = viewMode === 'walk' && isInsideBuilding(refPos.x, refBy) ? indoorFov() : outdoorFov();
  if (Math.abs(camera.fov - targetFov) > 0.05) {
    camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-7 * dt));
    camera.updateProjectionMatrix();
  }

  // Animate & check nearby clues
  let nearestClue = null;
  let nearestClueDist = 4.6;
  for (const item of clueMeshes) {
    item.gem.rotation.y = elapsed * 1.8;
    item.gem.position.y = Math.sin(elapsed * 2.6 + item.clue.pos.x) * 0.13;
    const d = refPos.distanceTo(item.clue.pos);
    if (d < nearestClueDist) {
      nearestClueDist = d;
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

  // Check nearby stair assist portals
  let nearestStair = null;
  if (viewMode === 'walk' && !flyAnim) {
    let bestD = Infinity;
    for (const s of STAIR_LINKS) {
      if (refFeetY < s.minFy || refFeetY > s.maxFy) continue;
      const d = Math.hypot(playerPos.x - s.pos.x, playerPos.z - s.pos.z);
      if (d < s.radius && d < bestD) {
        bestD = d;
        nearestStair = s;
      }
    }
  }
  activeNearStair = nearestStair;
  if (nearestStair && !nearestClue) {
    stairPromptText.textContent = `🪜 ${nearestStair.label}`;
    stairPrompt.classList.remove('hidden');
  } else {
    stairPrompt.classList.add('hidden');
  }

  // Camera & Smooth Walk Controller
  if (flyAnim) {
    flyAnim.t += dt / flyAnim.duration;
    const ease = 1 - Math.pow(1 - Math.min(1, flyAnim.t), 3);
    playerPos.lerpVectors(flyAnim.startPos, flyAnim.endPos, ease);
    let dyaw = flyAnim.endYaw - flyAnim.startYaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    yaw = flyAnim.startYaw + dyaw * ease;
    pitch = THREE.MathUtils.lerp(flyAnim.startPitch, flyAnim.endPitch, ease);
    targetYaw = yaw;
    targetPitch = pitch;
    applyWalkCamera(0);
    if (flyAnim.t >= 1) flyAnim = null;
  } else if (viewMode === 'walk') {
    // Keyboard Q/E and ArrowLeft/ArrowRight smooth turn (so one-handed arrow-key exploration works effortlessly!)
    if (keys.has('KeyQ') || keys.has('ArrowLeft')) {
      yaw += 2.1 * dt;
      targetYaw = yaw;
    }
    if (keys.has('KeyE') || keys.has('ArrowRight')) {
      yaw -= 2.1 * dt;
      targetYaw = yaw;
    }

    // Input direction (WASD moves/strafes, Up/Down moves forward/back, Wheel glides forward/back)
    let moveF = 0;
    let moveR = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) moveF += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) moveF -= 1;
    if (keys.has('KeyD')) moveR += 1;
    if (keys.has('KeyA')) moveR -= 1;
    moveF -= joyVec.y;
    moveR += joyVec.x;

    if (Math.abs(wheelWalkImpulse) > 0.02) {
      moveF += wheelWalkImpulse;
      wheelWalkImpulse *= Math.exp(-10 * dt);
    } else {
      wheelWalkImpulse = 0;
    }

    const len = Math.hypot(moveF, moveR);
    let targetVX = 0;
    let targetVZ = 0;
    if (len > 0.05) {
      const norm = len > 1 ? 1 / len : 1;
      const indoorFactor = isInsideBuilding(playerPos.x, -playerPos.z) ? 0.84 : 1.0;
      const baseSpeed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 9.5 : 5.2) * indoorFactor;
      const f = moveF * norm * baseSpeed;
      const r = moveR * norm * baseSpeed;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      targetVX = -sinY * f + cosY * r;
      targetVZ = -cosY * f - sinY * r;
    }

    // Crisp responsive acceleration & immediate stop (zero icy sliding!)
    const damping = len > 0.05 ? 1 - Math.exp(-26 * dt) : 1 - Math.exp(-32 * dt);
    velX = THREE.MathUtils.lerp(velX, targetVX, damping);
    velZ = THREE.MathUtils.lerp(velZ, targetVZ, damping);

    const speedNow = Math.hypot(velX, velZ);
    if (speedNow > 0.02) {
      const feetY = playerPos.y - 1.68;
      trySlideMove(velX * dt, velZ * dt, feetY);
      walkBobPhase += dt * Math.min(11, 5.5 + speedNow * 1.1);
    }

    // Jump & smooth multi-floor stair climbing / descent
    const curFeetY = playerPos.y - 1.68;
    const targetFloorY = getGroundHeight(playerPos.x, playerPos.z, curFeetY) + 1.68;
    if (keys.has('Space') && onGround) {
      velY = 5.2;
      onGround = false;
    }
    if (onGround && Math.abs(targetFloorY - playerPos.y) <= 0.65) {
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

    const bobOffset = onGround && speedNow > 0.35 && !isInstantMode()
      ? Math.sin(walkBobPhase) * Math.min(0.024, speedNow * 0.004)
      : 0;
    applyWalkCamera(bobOffset);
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
