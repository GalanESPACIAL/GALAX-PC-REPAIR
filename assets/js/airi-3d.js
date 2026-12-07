/* =====================================================================
   GALAX PC REPAIR — Avatar 3D de Airi (cuerpo Sanara).
   Se monta dentro de #airiStage (header del chat) usando el GLB real de
   docs/Cuerpo_SANARA IA. Sin WebGL o sin modelo, se conserva el fallback.
   Requiere import map "three" en la página (ver docs/galax_preview.html).
   ===================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from '../../docs/vendor/loaders/GLTFLoader.js';

const MODEL_URL = new URL('../../docs/Cuerpo_SANARA%20IA/sanara_listo.glb?v=20261207a', import.meta.url).href;
const bones = {};
let panel, stage, fallback, renderer, scene, camera, clock, model3d = null, mixer = null;
let started = false, waveUntil = 0, speakingUntil = 0, typingUntil = 0;
let morphDict = null, morphInf = null, blink = { active: false, start: 0, dur: 0.14 }, nextBlinkAt = 0;
let rafId = null;

function frameModel() {
  if (!renderer || !camera || !stage) return;
  const box = new THREE.Box3();
  model3d.traverse((o) => {
    if (o.isMesh && o.geometry) {
      o.geometry.computeBoundingBox();
      box.union(o.geometry.boundingBox.clone());
    }
  });
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  camera.fov = 18;
  const topY = box.max.y + 0.10;
  const bottomY = center.y - size.y * 0.30;
  const visibleHeight = Math.max(0.35, topY - bottomY);
  const visibleWidth = Math.max(0.35, size.x * 1.2);
  const aspect = Math.max(0.2, camera.aspect || 1);
  const halfFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
  const distH = (visibleHeight * 0.5) / Math.tan(halfFov);
  const distW = (visibleWidth * 0.5) / (Math.tan(halfFov) * aspect);
  const dist = Math.max(distH, distW) * 1.03;
  camera.position.set(center.x, (topY + bottomY) * 0.5, center.z + dist);
  camera.lookAt(center.x, (topY + bottomY) * 0.5, center.z);
  camera.updateProjectionMatrix();
}
function fit() {
  if (!renderer || !camera || !stage) return;
  const w = stage.clientWidth || 42, h = stage.clientHeight || 42;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
function onModelLoaded(gltf) {
  model3d = gltf.scene;
  scene.add(model3d);
  model3d.traverse((o) => {
    if (o.isBone) bones[o.name] = o;
    if (o.isMesh) {
      o.frustumCulled = false;
      if (o.isSkinnedMesh) { morphDict = o.morphTargetDictionary || null; morphInf = o.morphTargetInfluences || null; }
      const src = Array.isArray(o.material) ? o.material[0] : o.material;
      // El GLB actual ya trae baseColorTexture PBR: se usa solo como mapa
      // difuso, sin duplicarlo en emisión (eso lavaba el sombreado).
      const tex = src && (src.map || src.emissiveMap);
      if (tex) { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); }
      o.material = new THREE.MeshStandardMaterial({
        map: tex || null, color: 0xffffff,
        metalness: src && typeof src.metalness === 'number' ? src.metalness : 0.05,
        roughness: src && typeof src.roughness === 'number' ? src.roughness : 0.55,
        side: THREE.DoubleSide
      });
    }
  });
  model3d.updateMatrixWorld(true);
  // Reproducción exclusiva de la animación original Levitate_Idle.
  mixer = new THREE.AnimationMixer(model3d);
  if (gltf.animations && gltf.animations.length) {
    mixer.clipAction(gltf.animations[0]).play();
    mixer.update(0);
  }
  frameModel();
  if (fallback) fallback.style.display = 'none';
  if (stage && window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  fit();
  waveUntil = performance.now() + 3000;
  window.__AIRI_DEBUG = { bones, model: model3d, mixer };
  window.__AIRI_3D_READY = true;
}
function init() {
  if (started) return;
  started = true;
  panel = document.getElementById('airi-panel');
  stage = document.getElementById('airiStage');
  if (!panel || !stage) return;
  fallback = stage.querySelector('.sanara-fallback');
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
  catch (e) { console.warn('[Airi3D] WebGL no disponible:', e); return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  const canvasHost = stage.querySelector('.sanara-canvas') || stage;
  canvasHost.appendChild(renderer.domElement);
  scene = new THREE.Scene();
  const key = new THREE.DirectionalLight(0xfff5eb, 1.8); key.position.set(2.2, 4.0, -3.2); scene.add(key);
  const fill = new THREE.HemisphereLight(0xdde8ff, 0x2a2d3d, 0.9); scene.add(fill);
  const rim = new THREE.DirectionalLight(0x00e5ff, 1.4); rim.position.set(-1.6, 2.8, 3.2); scene.add(rim);
  const front = new THREE.DirectionalLight(0xffffff, 0.9); front.position.set(0, 2.2, -2.6); scene.add(front);
  camera = new THREE.PerspectiveCamera(18, 1, 0.01, 40);
  clock = new THREE.Clock();
  fit();
  new GLTFLoader().load(MODEL_URL, onModelLoaded, undefined, (err) => console.warn('[Airi3D] No se pudo cargar el modelo:', err));
  (function loop() {
    rafId = requestAnimationFrame(loop);
    if (!renderer || !scene || !camera) return;
    const dt = Math.min(clock.getDelta(), 0.05), now = performance.now();
    if (model3d) {
      // Única fuente de movimiento del esqueleto: Levitate_Idle original.
      if (mixer) mixer.update(dt);
      // Morphs: parpadeo automatico, boca (solo TTS) y sonrisa expresiva.
      if (morphDict && morphInf) {
        const idxBlink = morphDict.blink;
        const idxMouth = morphDict.mouthOpen;
        const idxSmile = morphDict.smile;
        const inf = morphInf;
        if (idxBlink !== undefined) {
          if (now < nextBlinkAt) {
            if (blink.active) {
              const bt = Math.min(1, (now - blink.start) / blink.dur);
              inf[idxBlink] = bt >= 1 ? 0 : 1 - bt * bt;
              if (bt >= 1) blink.active = false;
            }
          } else {
            blink.active = true;
            blink.start = now;
            blink.dur = 120 + Math.random() * 80;
            nextBlinkAt = now + 3000 + Math.random() * 2000;
            inf[idxBlink] = 1;
          }
        }
        if (idxMouth !== undefined) {
          const mouthTarget = now < speakingUntil ? 1 : 0;
          inf[idxMouth] += (mouthTarget - inf[idxMouth]) * Math.min(1, dt * 14);
        }
        if (idxSmile !== undefined) {
          const smileTarget = now < waveUntil ? 0.45 : 0.2;
          inf[idxSmile] += (smileTarget - inf[idxSmile]) * Math.min(1, dt * 6);
        }
      }
    }
    if (panel.classList.contains('is-open') && !document.hidden) renderer.render(scene, camera);
  })();
}

/* API pública (se crea aunque el DOM aún no esté listo) */
window.GALAX_Airi3D = {
  wave(ms = 3000) { waveUntil = performance.now() + ms; },
  setSpeaking(ms = 2400) { speakingUntil = performance.now() + ms; },
  setTyping(ms = 1800) { typingUntil = performance.now() + ms; },
  ready: () => Boolean(model3d),
  bones
};

/* El panel lo inyecta airi.js (script defer). Esperamos a que exista. */
(function waitForPanel(tries = 0) {
  if (document.getElementById('airi-panel')) { init(); return; }
  if (tries < 120) requestAnimationFrame(() => waitForPanel(tries + 1));
})();
