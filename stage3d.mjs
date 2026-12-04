// ============ 3D 戰鬥舞台（Three.js）：地面、後方建築、左右側景分層，攝影機慢慢轉動 ============
// 遊戲世界座標 (x 0~480, y=地面深度 FY0~FY1) 對應到 3D 地面 (X, 0, Z)
import * as THREE from 'three';

const PW = 960, PH = 540;           // 畫面像素
const WS = 16, ZC = 155, ZS = 9;    // 世界座標 → 3D：X=(x-240)/WS，Z=(y-ZC)/ZS
const FLOOR_W = 46, FLOOR_D = 26, FLOOR_Z = 2;   // 地板大小（以 3D 單位計）
const BACK_Z = -10, SIDE_X = 21, WALL_H = 15;

const canvas = document.createElement('canvas'); canvas.width = PW; canvas.height = PH;
canvas.id = 'stage3d'; canvas.style.cssText = 'position:absolute;left:0;top:0;width:960px;height:540px;display:none';
{ const cv = document.getElementById('cv'); if (cv) cv.insertAdjacentElement('beforebegin', canvas); }

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(1); renderer.setSize(PW, PH, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
} catch (e) { console.warn('3D 舞台無法使用，改用平面背景', e); }

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x1a2050, 34, 70);
const cam = new THREE.PerspectiveCamera(36, PW / PH, 0.1, 200);
const loader = new THREE.TextureLoader();
const tex = (url, flip) => {
  const t = loader.load(url); t.colorSpace = THREE.SRGBColorSpace;
  if (renderer) t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (flip) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; }
  return t;
};
const mat = (map, opts = {}) => new THREE.MeshBasicMaterial({ map, ...opts });

// 天空（漸層）
{
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0b1030'); gr.addColorStop(.6, '#2a2a6a'); gr.addColorStop(1, '#6a4a8a');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t;
}
// 地面
const floor = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_W, FLOOR_D), mat(tex('st_floor.jpg')));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, FLOOR_Z); scene.add(floor);
// 地上的校徽
const logo = new THREE.Mesh(new THREE.PlaneGeometry(13, 13 * 377 / 900), mat(tex('floor_logo.webp'), { transparent: true, opacity: .85, depthWrite: false }));
logo.rotation.x = -Math.PI / 2; logo.position.set(0, 0.02, ((FY_MID()) - ZC) / ZS); scene.add(logo);
function FY_MID() { return 159; }
// 後方建築
const back = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_W + 6, WALL_H * 1.0), mat(tex('st_back.jpg')));
back.position.set(0, WALL_H / 2, BACK_Z); scene.add(back);
// 左右側景
const sideGeo = new THREE.PlaneGeometry(FLOOR_D + 4, WALL_H * .8);
const left = new THREE.Mesh(sideGeo, mat(tex('st_side.jpg'), { color: 0xd8dcf0 }));
left.rotation.y = Math.PI / 2; left.position.set(-SIDE_X, WALL_H * .4, FLOOR_Z - 1); scene.add(left);
const right = new THREE.Mesh(sideGeo, mat(tex('st_side.jpg', true), { color: 0xd8dcf0 }));
right.rotation.y = -Math.PI / 2; right.position.set(SIDE_X, WALL_H * .4, FLOOR_Z - 1); scene.add(right);

// 攝影機：慢慢左右繞，帶一點上下起伏
const CAMR = 25, CAMH = 12.5, LOOK = new THREE.Vector3(0, 0.6, 2.2);
let th = 0;
function placeCam(t, on) {
  th = on ? Math.sin(t * .21) * .13 + Math.sin(t * .53) * .025 : 0;
  const h = CAMH + (on ? Math.sin(t * .17) * .6 : 0);
  cam.position.set(Math.sin(th) * CAMR, h, Math.cos(th) * CAMR + 1.5);
  cam.lookAt(LOOK); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
}
placeCam(0, false);

const v = new THREE.Vector3();
window.STAGE3D = renderer ? {
  ready: true,
  // 世界座標 → 畫面（遊戲單位 480x270）
  proj(x, y) {
    v.set((x - 240) / WS, 0, (y - ZC) / ZS).project(cam);
    return { x: (v.x + 1) / 2 * 480, y: (1 - v.y) / 2 * 270 };
  },
  render(t, on) { placeCam(t, on); canvas.style.display = on ? 'block' : 'none'; if (on) renderer.render(scene, cam); },
  get angle() { return th; },
} : null;
