// 00GameDevs 特效庫（https://00gamedevs.com/ ，網站標示可免費商用與修改）橋接：Three.js
// 以全解析度 960x540 繪製、開啟抗鋸齒，讓特效保有 3D 立體感（不再像素化），再疊到遊戲畫面上。
import * as THREE from 'three';
import plasmaBolt from './effect-plasma-bolt.js';
import smokePuff from './effect-smoke-puff.js';
import energyBurst from './effect-energy-burst.js';
import fireExplosion from './effect-fire-explosion.js';
import shockwave from './effect-shockwave.js';
import revivalBloom from './effect-revival-bloom.js';
import astralGate from './effect-astral-gate.js';
import arcaneMissile from './effect-arcane-missile.js';
import comicInk from './effect-comic-ink-arcs.js';
import thunderStrike from './effect-thunder-strike.js';
import dustDevil from './effect-dust-devil.js';
import goldenRain from './effect-golden-chain-rain.js';
import starbladeExp from './effect-starblade-explosion.js';
import healingField from './effect-healing-field.js';
import meteorStrike from './effect-meteor-strike.js';

const W = 480, H = 270, U = 16; // 遊戲世界座標：1 單位 = 16 像素
// 名稱 -> [工廠, 預設參數, 觸發方式, 最長秒數, 傾斜角]
const LIB = {
  power:   [arcaneMissile, { size: 0.55, color: '#ffe36a' }, 'follow', 4, 0],
  bolt:    [plasmaBolt, { size: 0.45, color: '#7fe6ff' }, 'follow', 3, 0],
  hitStar: [starbladeExp, { size: 0.5 }, 'once', 2, 0],
  burst:   [energyBurst, { size: 0.4, color: '#ffe36a' }, 'stop', 0.18, 0],
  hitRed:  [energyBurst, { size: 0.35, color: '#ff4d7a', quantity: 8 }, 'stop', 0.15, 0],
  puff:    [smokePuff, { size: 0.5 }, 'stop', 0.25, 0],
  explode: [fireExplosion, { size: 0.7 }, 'stop', 0.3, 0],
  shock:   [shockwave, { size: 0.8 }, 'stop', 0.35, 1.1],
  heal:    [revivalBloom, { size: 0.5 }, 'stop', 0.6, 0.6],
  healfield:[healingField, { size: 0.7 }, 'stop', 1.2, 1.1],
  gate:    [astralGate, { size: 0.9 }, 'stop', 1.6, 0.9],
  ink:     [comicInk, { size: 0.7 }, 'once', 1.2, 0],
  thunder: [thunderStrike, { size: 0.6, color: '#c98aff' }, 'stop', 0.6, 0],
  dust:    [dustDevil, { size: 0.45 }, 'stop', 0.35, 0],
  gold:    [goldenRain, { size: 0.9 }, 'stop', 1.6, 0.5],
  meteor:  [meteorStrike, { size: 0.55 }, 'once', 3, 0.3],
};
const BACK = new Set(['healfield', 'venom', 'gate', 'hole', 'shock', 'gold']);

const canvas = document.createElement('canvas'); canvas.width = W * 2; canvas.height = H * 2;
canvas.id = 'vfxLayer'; canvas.style.cssText = 'position:absolute;left:0;top:0;width:960px;height:540px;pointer-events:none';
{ const cv = document.getElementById('cv'); if (cv) cv.insertAdjacentElement('afterend', canvas); }
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, premultipliedAlpha: true });
  renderer.setPixelRatio(1); renderer.setSize(W * 2, H * 2, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
} catch (e) { console.warn('WebGL 無法使用，改用內建特效', e); }
const scene = new THREE.Scene();
const cam = new THREE.OrthographicCamera(-W / U / 2, W / U / 2, H / U / 2, -H / U / 2, 0.1, 200);
cam.position.set(W / U / 2, -H / U / 2, 60); cam.lookAt(W / U / 2, -H / U / 2, 0);
const live = [];
function place(it) {
  let x, y;
  if (it.follow) { x = it.follow.x; y = it.follow.y - (it.follow.z || 0) - (it.followLift || 0); } // 跟隨的物件在繪製時已經換成畫面座標
  else if (window.PROJ && window.MODE_BATTLE) { const p = window.PROJ(it.wx, it.wy); x = p.x; y = p.y; } // 3D 攝影機旋轉
  else { x = it.wx; y = it.wy; }
  it.fx.group.position.set(x / U, -y / U, 0);
}
if (renderer) window.VFX = {
  ready: true,
  spawn(name, x, y, o = {}) {
    const e = LIB[name]; if (!e) return null;
    if (live.length >= 36 && !o.force) return null; // 同時太多特效就略過，避免卡頓
    let fx; try { fx = e[0]({ ...e[1], ...(o.opts || {}) }); } catch (err) { console.warn(name, err); return null; }
    fx.group.rotation.x = o.tilt != null ? o.tilt : e[4];
    if (o.flip) fx.group.rotation.y = Math.PI;
    if (o.scale) fx.group.scale.setScalar(o.scale);
    scene.add(fx.group);
    const it = { name, fx, wx: x, wy: y, mode: e[2], life: o.life != null ? o.life : e[3], age: 0, follow: o.follow || null, followLift: o.lift || 0, stopped: false, back: o.back };
    if (fx.setDirection) fx.setDirection(new THREE.Vector3(o.dir || 1, 0, 0), 0);
    if (o.to && fx.setEndpoints) fx.setEndpoints(new THREE.Vector3(0, 0, 0), new THREE.Vector3((o.to.x - x) / U, -(o.to.y - y) / U, 0));
    if (e[2] === 'hit') { try { fx.hit ? fx.hit() : fx.stop(); } catch (er) {} it.stopped = true; }
    live.push(it); return it;
  },
  hit(it) { if (it && !it.stopped) { it.stopped = true; it.follow = null; try { it.fx.hit ? it.fx.hit() : it.fx.stop(); } catch (e) {} } },
  stop(it) { if (it && !it.stopped) { it.stopped = true; it.follow = null; try { it.fx.stop && it.fx.stop(); } catch (e) {} } },
  update(dt) {
    for (let i = live.length - 1; i >= 0; i--) {
      const it = live[i]; it.age += dt;
      if (it.follow && it.follow.dead) this.stop(it);
      if (!it.stopped && it.mode !== 'once' && it.mode !== 'follow' && it.age >= it.life) this.stop(it);
      if (it.mode === 'follow' && !it.stopped && it.age >= it.life) this.stop(it);
      try { it.fx.update(dt); } catch (e) { it.fx.finished = true; }
      if (it.fx.finished || it.age > it.life + 5) { scene.remove(it.fx.group); try { it.fx.dispose(); } catch (e) {} live.splice(i, 1); }
    }
  },
  // 特效畫布直接疊在遊戲畫面上（不再每一幀複製到遊戲畫布，避免顯示卡等待造成卡頓）
  draw(ctx, layer = 'front') {
    if (layer === 'back') return;
    for (const it of live) { it.fx.group.visible = true; place(it); }
    if (!live.length) { if (!this._blank) { renderer.clear(); this._blank = true; } return; }
    this._blank = false; renderer.render(scene, cam);
  },
  blank() { if (!this._blank) { try { renderer.clear(); } catch (e) {} this._blank = true; } },
  // 預熱：遊戲載入時先把每種特效建立、畫一次，讓顯示卡先編譯好，第一次出招就不會卡一下
  // 每種特效在看不見的特效畫布上實際播放一小段（含爆開），讓顯示卡把所有著色器都編譯好
  prewarm(done) {
    const names = Object.keys(LIB); let i = 0;
    const one = () => {
      if (i >= names.length) { this.warm = true; done && done(); return; }
      const name = names[i++];
      try {
        const fx = LIB[name][0]({ ...LIB[name][1] }); fx.group.position.set(W / U / 2, -H / U / 2, 0); scene.add(fx.group);
        if (fx.setDirection) fx.setDirection(new THREE.Vector3(1, 0, 0), 0);
        for (let k = 0; k < 14; k++) { try { fx.update(0.05); } catch (e) {} if (k === 6) { try { fx.hit ? fx.hit() : fx.stop && fx.stop(); } catch (e) {} } if (k % 3 === 0) renderer.render(scene, cam); }
        scene.remove(fx.group); try { fx.dispose(); } catch (e) {}
      } catch (e) {}
      setTimeout(one, 30);
    };
    one();
  },
  clear() { for (const it of live) { scene.remove(it.fx.group); try { it.fx.dispose(); } catch (e) {} } live.length = 0; },
  get count() { return live.length; },
};
if (window.VFX) setTimeout(() => { try { window.VFX.prewarm(); } catch (e) {} }, 300);
