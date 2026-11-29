/* ==================================================================
   Airi 3D — avatar del cuerpo SANARA
   Carga el GLB real desde ./Cuerpo_SANARA IA/, conserva su textura
   original, encuadra con Box3 de cintura para arriba y anima un
   saludo suave + respiración idle sin tocar la pose base del hombro.
   ================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

const MODEL_PATH = './Cuerpo_SANARA IA/sanara_listo.glb';
const GREET_MS = 2500;
const MAX_ARM_ANGLE = 0.2; // saludo sutil: ±0.15–0.25 rad respecto a la pose de reposo

const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const AXIS_Z = new THREE.Vector3(0, 0, 1);

const _parentQ = new THREE.Quaternion();
const _invParentQ = new THREE.Quaternion();
const _deltaQ = new THREE.Quaternion();
const _localQ = new THREE.Quaternion();
const _tmpQ = new THREE.Quaternion();

function smoothstep(edge0, edge1, x) {
  const t = Math.min(1, Math.max(0, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Crea el avatar 3D dentro del contenedor #stageCanvas.
 * @param {{stage: HTMLElement, fallback?: HTMLImageElement, isPanelOpen?: () => boolean}} opts
 */
export function createAiriAvatar({ stage, fallback, isPanelOpen } = {}) {
  if (!stage) throw new Error('Falta el contenedor #stageCanvas');

  const panelOpen = typeof isPanelOpen === 'function' ? isPanelOpen : () => true;
  const bones = {};
  const basePose = {};

  let renderer = null;
  let scene = null;
  let camera = null;
  let clock = null;
  let model = null;
  let skinned = null;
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
    const topY = modelBox.max.y;
    const bottomY = waistY;

    // 1.60x de aire vertical para que la cabeza no toque el borde.
    const visibleHeight = Math.max(0.35, (topY - bottomY) * 1.6);
    // 1.20x de aire horizontal para que brazos y cabello entren completos.
    const visibleWidth = Math.max(0.35, modelSize.x * 1.2);

    const halfFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
    const distanceForHeight = (visibleHeight * 0.5) / Math.tan(halfFov);
    const distanceForWidth = (visibleWidth * 0.5) / (Math.tan(halfFov) * aspect);
    const distance = Math.max(distanceForHeight, distanceForWidth) * 1.03;

    const centerY = (topY + bottomY) * 0.5 - visibleHeight * 0.05;
    camera.position.set(modelCenter.x, centerY, modelCenter.z + distance);
    camera.lookAt(modelCenter.x, centerY, modelCenter.z);
    camera.near = Math.max(0.01, distance * 0.02);
    camera.far = Math.max(20, distance * 12);
    camera.updateProjectionMatrix();
  }

  /**
   * Aplica una rotación sobre UN SOLO eje local del hueso.
   * Se restaura la quaternion inicial de reposo y se añade un pequeño delta
   * alrededor del eje natural; los otros dos ejes no reciben rotación extra.
   * No se usa eje mundial: evita torsión en hombro/codo/muñeca.
   */
  function applyLocalDelta(bone, baseQuaternion, axis, angle) {
    if (!bone || !baseQuaternion) return;
    if (Math.abs(angle) < 1e-5) {
      bone.quaternion.copy(baseQuaternion);
      return;
    }
    const clamped = THREE.MathUtils.clamp(angle, -MAX_ARM_ANGLE, MAX_ARM_ANGLE);
    _deltaQ.setFromAxisAngle(axis, clamped);
    bone.quaternion.copy(baseQuaternion).multiply(_deltaQ).normalize();
  }

  /**
   * Aplica una rotación de eje mundial sobre la pose base local del hueso.
   * Se usa para el saludo: el hombro solo recibe un delta pequeño y no se
   * reconstruye su orientación absoluta (eso era lo que retorcía la malla).
   */
  function applyWorldDelta(bone, baseQuaternion, axis, angle) {
    if (!bone || !bone.parent || !baseQuaternion) return;
    if (Math.abs(angle) < 1e-5) {
      bone.quaternion.copy(baseQuaternion);
      return;
    }
    bone.parent.getWorldQuaternion(_parentQ);
    _invParentQ.copy(_parentQ).invert();
    _deltaQ.setFromAxisAngle(axis, angle);
    _localQ.copy(_invParentQ).multiply(_deltaQ).multiply(_parentQ);
    bone.quaternion.copy(baseQuaternion).premultiply(_localQ);
  }

  /**
   * Baja los brazos desde la A-pose del GLB a una pose de reposo natural.
   * Se usa el arco mínimo entre la dirección actual y la dirección deseada:
   * así el hombro gira sin introducir torsión en la malla.
   */
  function applyWorldQuaternion(bone, worldDelta) {
    if (!bone || !bone.parent || !worldDelta) return;
    bone.parent.getWorldQuaternion(_parentQ);
    _invParentQ.copy(_parentQ).invert();
    _localQ.copy(_invParentQ).multiply(worldDelta).multiply(_parentQ);
    bone.quaternion.premultiply(_localQ);
  }

  function relaxArms() {
    if (!model) return;
    const shoulder = new THREE.Vector3();
    const elbow = new THREE.Vector3();
    const wrist = new THREE.Vector3();

    for (const side of ['l', 'r']) {
      const upper = bones['upperarm_' + side];
      const lower = bones['lowerarm_' + side];
      const hand = bones['hand_' + side];
      if (!upper || !lower) continue;

      upper.getWorldPosition(shoulder);
      lower.getWorldPosition(elbow);
      const sign = shoulder.x < 0 ? -1 : 1;

      const currentUpper = elbow.clone().sub(shoulder).normalize();
      const desiredUpper = new THREE.Vector3(sign * 0.2, -1, 0.1).normalize();
      applyWorldQuaternion(upper, new THREE.Quaternion().setFromUnitVectors(currentUpper, desiredUpper));
      upper.updateWorldMatrix(false, true);

      lower.getWorldPosition(elbow);
      if (hand) hand.getWorldPosition(wrist);
      else wrist.copy(elbow).add(new THREE.Vector3(0, -0.3, 0));

      const currentLower = wrist.clone().sub(elbow).normalize();
      const desiredLower = new THREE.Vector3(sign * 0.05, -1, 0.16).normalize();
      applyWorldQuaternion(lower, new THREE.Quaternion().setFromUnitVectors(currentLower, desiredLower));
      lower.updateWorldMatrix(false, true);
    }

    model.updateMatrixWorld(true);
  }

  function resetBone(name) {
    const bone = bones[name];
    const base = basePose[name];
    if (bone && base) bone.quaternion.copy(base);
  }

  function updatePose(elapsed, now) {
    if (!model) return;

    // Base limpia: evita acumulación de rotaciones entre frames.
    for (const name in basePose) resetBone(name);

    const breath = Math.sin(elapsed * 1.25);
    const sway = Math.sin(elapsed * 0.46);

    // Respiración suave (idle): pecho, cuello y cabeza.
    if (bones.spine_02 && basePose.spine_02) {
      _tmpQ.setFromAxisAngle(AXIS_X, breath * 0.012);
      bones.spine_02.quaternion.multiply(_tmpQ);
    }
    if (bones.spine_03 && basePose.spine_03) {
      _tmpQ.setFromAxisAngle(AXIS_X, breath * 0.010);
      bones.spine_03.quaternion.multiply(_tmpQ);
      _tmpQ.setFromAxisAngle(AXIS_Y, sway * 0.008);
      bones.spine_03.quaternion.multiply(_tmpQ);
    }
    if (bones.head && basePose.head) {
      _tmpQ.setFromAxisAngle(AXIS_Y, sway * 0.045);
      bones.head.quaternion.multiply(_tmpQ);
      _tmpQ.setFromAxisAngle(AXIS_X, Math.sin(elapsed * 0.82) * 0.016);
      bones.head.quaternion.multiply(_tmpQ);
    }

    // Micro balanceo de brazos en reposo.
    if (bones.upperarm_l && basePose.upperarm_l) {
      _tmpQ.setFromAxisAngle(AXIS_Z, Math.sin(elapsed * 0.8) * 0.006);
      bones.upperarm_l.quaternion.multiply(_tmpQ);
    }
    if (bones.upperarm_r && basePose.upperarm_r) {
      _tmpQ.setFromAxisAngle(AXIS_Z, Math.sin(elapsed * 0.8 + 1.4) * 0.006);
      bones.upperarm_r.quaternion.multiply(_tmpQ);
    }

    // Reacción al hablar / escribir.
    if (now < speakingUntil && bones.head) {
      _tmpQ.setFromAxisAngle(AXIS_Y, Math.sin(elapsed * 5.8) * 0.045);
      bones.head.quaternion.multiply(_tmpQ);
      _tmpQ.setFromAxisAngle(AXIS_X, Math.sin(elapsed * 4.4) * 0.022);
      bones.head.quaternion.multiply(_tmpQ);
    } else if (now < typingUntil && bones.head) {
      _tmpQ.setFromAxisAngle(AXIS_X, Math.sin(elapsed * 4.2) * 0.025);
      bones.head.quaternion.multiply(_tmpQ);
    }

    // Saludo sutil: brazo derecho + antebrazo derecho.
    // Nombre en este esqueleto: upperarm_r + lowerarm_r; no hay RightArm/RightForeArm.
    // Se rota SOLO el eje local natural de elevación lateral (Z local).
    // Los otros dos ejes se dejan exactamente en su quaternion inicial de reposo.
    // No se toca la muñeca: hand_r no recibe ninguna rotación.
    if (greetEnd > now && basePose.upperarm_r) {
      const progress = Math.min(1, (now - greetStart) / Math.max(1, greetEnd - greetStart));
      const envelope = smoothstep(0, 0.18, progress) * (1 - smoothstep(0.86, 1, progress));
      const phase = progress * Math.PI * 2 * 1.35;

      // Brazo derecho en pantalla (upperarm_r): elevación lateral sutil ±0.20 rad.
      const shoulder = MAX_ARM_ANGLE * envelope * (0.48 + 0.30 * Math.sin(phase));
      // Antebrazo derecho (lowerarm_r): vaivén menor, dentro del mismo eje local.
      const forearm = MAX_ARM_ANGLE * 0.55 * envelope * Math.sin(phase + 0.25);

      applyLocalDelta(bones.upperarm_r, basePose.upperarm_r, AXIS_Z, -shoulder);
      applyLocalDelta(bones.lowerarm_r, basePose.lowerarm_r, AXIS_Z, -forearm);
      // Muñeca fija: no se llama a applyLocalDelta/applyWorldDelta para hand_r.
      resetBone('hand_r');
    } else if (greetEnd && now >= greetEnd) {
      greetEnd = 0;
      resetBone('upperarm_r');
      resetBone('lowerarm_r');
      resetBone('hand_r');
    }
  }

  function animate() {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    if (!renderer || !scene || !camera) return;

    const dt = Math.min(clock ? clock.getDelta() : 0, 0.05);
    void dt;
    const elapsed = clock ? clock.elapsedTime : 0;
    const now = performance.now();

    if (model) updatePose(elapsed, now);

    if (panelOpen() && !document.hidden) renderer.render(scene, camera);
  }

  function onModelLoaded(gltf) {
    try {
      model = gltf.scene;

      model.traverse((object) => {
        if (object.isBone) bones[object.name] = object;

        if (object.isMesh) {
          object.frustumCulled = false;
          if (object.isSkinnedMesh) skinned = object;

          const convert = (source) => {
            if (!source) return source;
            // La textura del GLB viene en emissiveMap; se reutiliza como
            // mapa difuso para mostrar sus colores reales con luz suave.
            const texture = source.map || source.emissiveMap || null;
            if (texture) {
              texture.colorSpace = THREE.SRGBColorSpace;
              texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
              texture.needsUpdate = true;
            }
            const material = new THREE.MeshStandardMaterial({
              map: texture,
              color: 0xffffff,
              emissive: new THREE.Color(0xffffff),
              emissiveMap: texture,
              emissiveIntensity: 0.22,
              metalness: 0.02,
              roughness: 0.58,
              side: THREE.FrontSide,
              transparent: false,
              depthWrite: true
            });
            material.name = source.name || '';
            return material;
          };

          object.material = Array.isArray(object.material)
            ? object.material.map(convert)
            : convert(object.material);
        }
      });

      scene.add(model);
      model.updateMatrixWorld(true);

      // Pose base real del skeleton: desde aquí se miden los ±0.35 rad.
      if (skinned && skinned.skeleton && typeof skinned.skeleton.pose === 'function') {
        skinned.skeleton.pose();
        model.updateMatrixWorld(true);
      }

      // La malla viene en A-pose; se baja suavemente a reposo antes de
      // capturar la pose base del saludo.
      relaxArms();

      modelBox = new THREE.Box3().setFromObject(model);
      modelSize = modelBox.getSize(new THREE.Vector3());
      modelCenter = modelBox.getCenter(new THREE.Vector3());

      // Cintura: el pelvis está a ~26 % del alto del Box3; 30 % da un
      // margen seguro para que la cadera no se recorte.
      waistY = modelBox.min.y + modelSize.y * 0.30;

      const poseNames = [
        'upperarm_l', 'lowerarm_l', 'hand_l',
        'upperarm_r', 'lowerarm_r', 'hand_r',
        'spine_02', 'spine_03', 'head'
      ];
      for (const name of poseNames) {
        if (bones[name]) basePose[name] = bones[name].quaternion.clone();
      }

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
        bones: ['upperarm_l', 'upperarm_r', 'lowerarm_l', 'lowerarm_r', 'hand_l', 'hand_r'].reduce((acc, name) => {
          if (bones[name]) acc[name] = bones[name].getWorldPosition(new THREE.Vector3()).toArray();
          return acc;
        }, {})
      };
      window.__AIRI_DEBUG = { greet: startGreeting, bones, basePose };

      if (pendingGreet && panelOpen()) {
        pendingGreet = false;
        startGreeting(GREET_MS);
      }

      resolveReady(true);
    } catch (error) {
      fail(error);
    }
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
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.className = 'airi-canvas';
  stage.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xcdeaff, 0x160b33, 1.35));

  // Iluminación frontal suave: luz principal blanca, relleno cian y
  // contraluz morado para separar el personaje del circuito.
  const key = new THREE.DirectionalLight(0xffffff, 2.35);
  key.position.set(1.2, 3.2, 4.6);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0x9fdcff, 1.15);
  fill.position.set(-2.6, 2.0, 3.2);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0x8b5cf6, 1.75);
  rim.position.set(2.2, 2.6, -2.8);
  scene.add(rim);

  const front = new THREE.PointLight(0x22d3ee, 0.55, 7, 2);
  front.position.set(0, 1.55, 2.6);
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
