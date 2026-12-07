/* ==================================================================
   Airi 3D — avatar del cuerpo SANARA
   Carga el GLB real desde ./Cuerpo_SANARA IA/, conserva su textura
   original, encuadra con Box3 de cintura para arriba y reproduce
   únicamente la animación original Levitate_Idle del esqueleto.
   Sin IK, sin rotaciones manuales de columna ni de brazos.
   ================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

const MODEL_PATH = './Cuerpo_SANARA IA/airi_nuevo.glb?v=20261207i';
const GREET_MS = 2500;

/**
 * Crea el avatar 3D dentro del contenedor #stageCanvas.
 * @param {{stage: HTMLElement, fallback?: HTMLImageElement, isPanelOpen?: () => boolean}} opts
 */
export function createAiriAvatar({ stage, fallback, isPanelOpen } = {}) {
  if (!stage) throw new Error('Falta el contenedor #stageCanvas');

  const panelOpen = typeof isPanelOpen === 'function' ? isPanelOpen : () => true;
  const bones = {};
  const skinnedMeshes = [];

  let renderer = null;
  let scene = null;
  let camera = null;
  let clock = null;
  let model = null;
  let skinned = null;
  let mixer = null;
  let modelBox = null;
  let modelSize = null;
  let modelCenter = null;
  let waistY = 0;
  let ready = false;
  let disposed = false;
  let rafId = 0;
  let resizeObserver = null;

  let greetStart = 0;
  let greetEnd = 0;
  let pendingGreet = false;
  let speakingUntil = 0;
  let typingUntil = 0;
  let morphDict = null;
  let morphInfluences = null;
  let blink = { active: false, start: 0, dur: 140 };
  let nextBlinkAt = 0;

  let resolveReady;
  const readyPromise = new Promise((resolve) => { resolveReady = resolve; });

  function fail(error) {
    console.warn('[Airi] No se pudo preparar el avatar 3D', error);
    if (fallback) fallback.hidden = false;
    window.__AIRI_READY = false;
    window.__AIRI_3D_ERROR = String(error && error.message ? error.message : error);
    ready = false;
    resolveReady(false);
  }

  function resize() {
    if (!renderer || !camera) return;
    const width = Math.max(1, stage.clientWidth || 1);
    const height = Math.max(1, stage.clientHeight || 1);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    frameModel();
  }

  /**
   * Encuadre exacto de cintura para arriba usando el Box3 real del modelo.
   * Se calcula distancia para alto y ancho, de modo que la malla nunca
   * se recorte ni quede demasiado cerca.
   */
  function frameModel() {
    if (!camera || !modelBox || !modelSize || !modelCenter) return;

    const aspect = Math.max(0.2, camera.aspect || 1);
    // Encuadre exacto: desde la linea de cintura hasta 10 cm por encima de la cabeza.
    const topY = modelBox.max.y + 0.10;
    const bottomY = waistY;
    const visibleHeight = Math.max(0.35, topY - bottomY);
    // 1.20x de aire horizontal para que brazos y cabello entren completos.
    const visibleWidth = Math.max(0.35, modelSize.x * 1.2);

    const halfFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
    const distanceForHeight = (visibleHeight * 0.5) / Math.tan(halfFov);
    const distanceForWidth = (visibleWidth * 0.5) / (Math.tan(halfFov) * aspect);
    const distance = Math.max(distanceForHeight, distanceForWidth) * 1.03;

    const centerY = (topY + bottomY) * 0.5;
    camera.position.set(modelCenter.x, centerY, modelCenter.z + distance);
    camera.lookAt(modelCenter.x, centerY, modelCenter.z);
    camera.near = Math.max(0.01, distance * 0.02);
    camera.far = Math.max(20, distance * 12);
    camera.updateProjectionMatrix();
  }

  function animate() {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    if (!renderer || !scene || !camera) return;

    const dt = Math.min(clock ? clock.getDelta() : 0, 0.05);
    const now = performance.now();

    // Única fuente de movimiento del esqueleto: Levitate_Idle original.
    if (mixer) mixer.update(dt);

    applyGreetingWave(now);

    if (skinned) updateMorphs(now, dt);

    if (panelOpen() && !document.hidden) renderer.render(scene, camera);
  }

  function onModelLoaded(gltf) {
    try {
      model = gltf.scene;

      model.traverse((object) => {
        if (object.isBone) bones[object.name] = object;

        if (object.isMesh) {
          object.frustumCulled = false;
          if (object.isSkinnedMesh) { skinned = object; skinnedMeshes.push(object); }

          const convert = (source) => {
            if (!source) return source;
            // El GLB actual trae baseColorTexture PBR. Se usa como mapa
            // difuso y NO se duplica en emisión: duplicarla lavaba el
            // material y ocultaba el sombreado. Si un GLB antiguo solo
            // trae emissiveMap, se reutiliza como difuso.
            const baseMap = source.map || null;
            const legacyMap = baseMap ? null : (source.emissiveMap || null);
            const texture = baseMap || legacyMap;
            if (texture) {
              texture.colorSpace = THREE.SRGBColorSpace;
              texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
              texture.needsUpdate = true;
            }
            const material = new THREE.MeshStandardMaterial({
              map: texture,
              color: source.color ? source.color.clone() : 0xffffff,
              emissive: new THREE.Color(0x000000),
              emissiveMap: null,
              emissiveIntensity: 0,
              metalness: typeof source.metalness === 'number' ? source.metalness : 0.02,
              roughness: typeof source.roughness === 'number' ? source.roughness : 0.58,
              side: THREE.FrontSide,
              transparent: false,
              depthWrite: true
            });
            material.name = source.name || '';
            // Cabello: doble cara para que no se vean huecos/oscuros en la linea del cabello.
            if (/cabello|hair/i.test(material.name)) material.side = THREE.DoubleSide;
            return material;
          };

          object.material = Array.isArray(object.material)
            ? object.material.map(convert)
            : convert(object.material);
        }
      });

      scene.add(model);
      model.updateMatrixWorld(true);

      // Morph targets exportados en el GLB: mouthOpen / smile / blink.
      if (skinned) {
        morphDict = skinned.morphTargetDictionary || null;
        morphInfluences = skinned.morphTargetInfluences || null;
      }

      // Reproducción exclusiva de la animación original Levitate_Idle.
      // Sin IK, sin fases y sin rotaciones manuales de columna/brazos.
      mixer = new THREE.AnimationMixer(model);
      if (gltf.animations && gltf.animations.length) {
        mixer.clipAction(gltf.animations[0]).play();
        mixer.update(0);
      }

      modelBox = new THREE.Box3().setFromObject(model);
      modelSize = modelBox.getSize(new THREE.Vector3());
      modelCenter = modelBox.getCenter(new THREE.Vector3());

      // Cintura: se muestra el cuerpo hasta la cadera (como el render de
      // referencia: cabeza, torso y armadura con las placas abdominales).
      waistY = modelBox.min.y + modelSize.y * 0.20;

      resize();
      if (fallback) fallback.hidden = true;
      ready = true;
      window.__AIRI_READY = true;
      window.__AIRI_INFO = {
        box: {
          min: modelBox.min.toArray(),
          max: modelBox.max.toArray()
        },
        size: modelSize.toArray(),
        waistY,
        camera: camera.position.toArray(),
        bones: ['head', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r'].reduce((acc, name) => {
          if (bones[name]) acc[name] = bones[name].getWorldPosition(new THREE.Vector3()).toArray();
          return acc;
        }, {})
      };
      window.__AIRI_DEBUG = { greet: startGreeting, bones, skinned, model, mixer };

      if (pendingGreet && panelOpen()) {
        pendingGreet = false;
        startGreeting(GREET_MS);
      }

      resolveReady(true);
    } catch (error) {
      fail(error);
    }
  }

  /**
   * Saludo de bienvenida: levanta el brazo (lado derecho de la pantalla) y lo balancea.
   * Se aplica despues del mixer en cada frame (rotacion aditiva sobre
   * la pose Levitate_Idle) y regresa suavemente al reposo.
   */
  function applyGreetingWave(now) {
    if (now >= greetEnd || !panelOpen()) return;
    const total = Math.max(1, greetEnd - greetStart);
    const t = Math.min(1, Math.max(0, (now - greetStart) / total));
    const env = Math.sin(Math.PI * Math.pow(t, 0.85));
    if (env <= 0.001) return;
    const wave = Math.sin((now - greetStart) * 0.012) * env;
    const ua = bones.upperarm_l;
    const la = bones.lowerarm_l;
    const ha = bones.hand_l;
    if (ua) ua.rotateY(-2.2 * env);
    if (la) la.rotateX(1.2 * env);
    if (ha) ha.rotateZ(wave * 0.5);
  }

  function startGreeting(ms = GREET_MS) {
    if (!ready) {
      pendingGreet = true;
      return false;
    }
    if (!panelOpen()) return false;
    greetStart = performance.now();
    greetEnd = greetStart + Math.max(600, ms);
    pendingGreet = false;
    return true;
  }

  function setSpeaking(ms = 1800) {
    speakingUntil = performance.now() + Math.max(0, ms);
  }

  function setTyping(ms = 1200) {
    typingUntil = performance.now() + Math.max(0, ms);
  }

  function setMorphValue(name, value) {
    let applied = false;
    for (const mesh of skinnedMeshes) {
      const dict = mesh.morphTargetDictionary;
      const inf = mesh.morphTargetInfluences;
      if (!dict || !inf) continue;
      const index = dict[name];
      if (index === undefined) continue;
      inf[index] = value;
      applied = true;
    }
    return applied;
  }

  /**
   * Parpadeo automatico cada 3-5 s, sonrisa expresiva y labia con mouthOpen
   * activado unicamente mientras el audio/TTS esta reproduciendose.
   */
  function updateMorphs(now, dt) {
    if (!skinned || !morphDict || !morphInfluences) return;
    const idxBlink = morphDict.blink;
    const idxMouth = morphDict.mouthOpen;
    const idxSmile = morphDict.smile;
    const inf = morphInfluences;

    if (idxBlink !== undefined) {
      if (now < nextBlinkAt) {
        if (blink.active) {
          const t = Math.min(1, (now - blink.start) / blink.dur);
          inf[idxBlink] = t >= 1 ? 0 : 1 - t * t;
          if (t >= 1) blink.active = false;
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
      const mouthLerp = Math.min(1, dt * 14);
      inf[idxMouth] += (mouthTarget - inf[idxMouth]) * mouthLerp;
    }

    if (idxSmile !== undefined) {
      const smileTarget = now < greetEnd ? 0.45 : 0.15;
      const smileLerp = Math.min(1, dt * 6);
      inf[idxSmile] += (smileTarget - inf[idxSmile]) * smileLerp;
    }

    // El nuevo cuerpo trae 4 mallas skinned (piel/ojos/cabello/traje):
    // se aplican los mismos valores de expresion a todas.
    for (const mesh of skinnedMeshes) {
      if (!mesh.morphTargetInfluences || mesh === skinned) continue;
      const other = mesh.morphTargetInfluences;
      if (idxBlink !== undefined) other[idxBlink] = inf[idxBlink];
      if (idxMouth !== undefined) other[idxMouth] = inf[idxMouth];
      if (idxSmile !== undefined) other[idxSmile] = inf[idxSmile];
    }
  }

  function dispose() {
    disposed = true;
    cancelAnimationFrame(rafId);
    if (resizeObserver) resizeObserver.disconnect();
    if (renderer) {
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    }
    if (scene) {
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
    }
    renderer = null;
    scene = null;
    camera = null;
    model = null;
  }

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (error) {
    fail(error);
    return { ready: readyPromise, greet: () => false, setSpeaking, setTyping, dispose };
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.domElement.className = 'airi-canvas';
  stage.appendChild(renderer.domElement);

  scene = new THREE.Scene();

  // Iluminación de estudio 3 puntos.
  const key = new THREE.DirectionalLight(0xfff5eb, 1.9);
  key.position.set(2.2, 4.0, 3.2);
  scene.add(key);

  const fill = new THREE.HemisphereLight(0xdde8ff, 0x2a2d3d, 0.9);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0x00e5ff, 1.4);
  rim.position.set(-1.6, 2.8, 3.2);
  scene.add(rim);

  const front = new THREE.DirectionalLight(0xffffff, 1.1);
  front.position.set(0, 2.2, 2.6);
  scene.add(front);

  camera = new THREE.PerspectiveCamera(28, 1, 0.01, 100);
  clock = new THREE.Clock();

  if (window.ResizeObserver) {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
  }
  window.addEventListener('resize', resize);

  resize();
  animate();

  const loader = new GLTFLoader();
  const modelUrl = new URL(MODEL_PATH, import.meta.url).href;
  loader.load(
    modelUrl,
    onModelLoaded,
    undefined,
    (error) => fail(error)
  );

  return {
    ready: readyPromise,
    greet: startGreeting,
    setSpeaking,
    setTyping,
    dispose,
    get info() {
      return {
        ready,
        box: modelBox ? { min: modelBox.min.toArray(), max: modelBox.max.toArray() } : null,
        camera: camera ? camera.position.toArray() : null
      };
    }
  };
}
