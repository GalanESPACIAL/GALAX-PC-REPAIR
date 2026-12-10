/* ==================================================================
   Airi 3D — avatar del cuerpo SANARA
   Carga el GLB real desde ./Cuerpo_SANARA IA/, conserva su textura
   original, encuadra con Box3 de cintura para arriba y reproduce
   únicamente la animación original Levitate_Idle del esqueleto.
   Sin IK, sin rotaciones manuales de columna ni de brazos.
   ================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';

const MODEL_PATH = './Cuerpo_SANARA IA/airi_cuerpo_final.glb?v=20261210o';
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
  let focusX = null;
  let restPelvisY = null;
  let restRootY = null;
  let bindArmQuats = null;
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
    // Encuadre: corona apenas sobre la cabeza hasta debajo de la cintura
    // (incluye abdominales/caderas) para que el corte inferior se apoye en
    // el borde del escenario y se desvanezca con la viñeta, sin flotar cortado.
    const topY = modelBox.max.y + 0.12;
    const bottomY = waistY;
    const visibleHeight = Math.max(0.35, topY - bottomY);
    // 1.20x de aire horizontal para que brazos y cabello entren completos.
    const visibleWidth = Math.max(0.35, modelSize.x * 1.2);

    const halfFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
    const distanceForHeight = (visibleHeight * 0.5) / Math.tan(halfFov);
    const distanceForWidth = (visibleWidth * 0.5) / (Math.tan(halfFov) * aspect);
    const distance = Math.max(distanceForHeight, distanceForWidth) * 1.10;

    // Eje anatomico cabeza/columna, no el centro del Box3: el volumen del
    // cabello desplaza ese centro y corria todo el modelo de lado.
    const centerX = focusX === null ? modelCenter.x : focusX;
    // La camara mira apenas mas arriba para bajar el modelo en el cuadro:
    // la cabeza/el cabello quedan dentro con margen (aunque el idle
    // suba un poco) y el corte inferior se apoya en el borde del
    // escenario, sin espacio vacio debajo (sin aspecto de levitar).
    const centerY = (topY + bottomY) * 0.5 + visibleHeight * 0.06;
    camera.position.set(centerX, centerY, modelCenter.z + distance);
    camera.lookAt(centerX, centerY, modelCenter.z);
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
    // Sin levitación visible: se fija la altura de pelvis/raíz en reposo
    // tras cada update (se conserva el resto del idle: respiración/saludo).
    if (mixer) mixer.update(dt);
    if (bones.pelvis && restPelvisY !== null) bones.pelvis.position.y = restPelvisY;
    if (bones.root && restRootY !== null) bones.root.position.y = restRootY;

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
            if (source.normalMap) source.normalMap.anisotropy = renderer.capabilities.getMaxAnisotropy();
            if (source.roughnessMap) source.roughnessMap.anisotropy = renderer.capabilities.getMaxAnisotropy();
            if (source.metalnessMap) source.metalnessMap.anisotropy = renderer.capabilities.getMaxAnisotropy();
            const matName = String(source.name || '').toLowerCase();
            const tuned = {
              clearcoat: 0, clearcoatRoughness: 0.28, sheen: 0,
              sheenColor: new THREE.Color(0x9fd8ff), sheenRoughness: 0.55,
              envMapIntensity: 0.85, normalScale: 0.65
            };
            if (/piel/.test(matName)) {
              Object.assign(tuned, { sheen: 0.35, sheenColor: new THREE.Color(0xffd9c2), sheenRoughness: 0.6, clearcoat: 0.05, envMapIntensity: 0.5, normalScale: 0.35 });
            } else if (/ojo/.test(matName)) {
              Object.assign(tuned, { clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.25, normalScale: 0.2 });
            } else if (/cabello|hair/.test(matName)) {
              Object.assign(tuned, { sheen: 1, sheenColor: new THREE.Color(0x6db4ff), sheenRoughness: 0.45, clearcoat: 0.22, clearcoatRoughness: 0.4, envMapIntensity: 0.9, normalScale: 0.85 });
            } else if (/traje/.test(matName)) {
              Object.assign(tuned, { clearcoat: 0.55, clearcoatRoughness: 0.28, envMapIntensity: 1, normalScale: 0.15 });
            } else if (/armadura|cromo/.test(matName)) {
              Object.assign(tuned, { clearcoat: 0.15, clearcoatRoughness: 0.2, envMapIntensity: 1.35, normalScale: 0.3 });
            } else if (/dorado|gold/.test(matName)) {
              Object.assign(tuned, { envMapIntensity: 1.25 });
            } else if (/gema/.test(matName)) {
              Object.assign(tuned, { clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.2 });
            } else if (/articulacion/.test(matName)) {
              Object.assign(tuned, { envMapIntensity: 0.7 });
            }
            const material = new THREE.MeshPhysicalMaterial({
              map: texture,
              color: source.color ? source.color.clone() : 0xffffff,
              normalMap: source.normalMap || null,
              normalScale: new THREE.Vector2(tuned.normalScale, tuned.normalScale),
              roughnessMap: source.roughnessMap || null,
              metalnessMap: source.metalnessMap || null,
              emissive: legacyMap ? new THREE.Color(0x000000) : (source.emissive ? source.emissive.clone() : new THREE.Color(0x000000)),
              emissiveMap: legacyMap ? null : (source.emissiveMap || null),
              emissiveIntensity: legacyMap ? 0 : (typeof source.emissiveIntensity === 'number' ? source.emissiveIntensity : 1),
              metalness: typeof source.metalness === 'number' ? source.metalness : 0.02,
              roughness: typeof source.roughness === 'number' ? source.roughness : 0.58,
              clearcoat: tuned.clearcoat,
              clearcoatRoughness: tuned.clearcoatRoughness,
              sheen: tuned.sheen,
              sheenColor: tuned.sheenColor,
              sheenRoughness: tuned.sheenRoughness,
              envMapIntensity: tuned.envMapIntensity,
              // Doble cara en mallas skinned: cierra los huecos que deja el
              // recorte de triangulos al deformar con la animacion/morphs.
              side: object.isSkinnedMesh ? THREE.DoubleSide : THREE.FrontSide,
              transparent: false,
              depthWrite: true
            });
            material.name = source.name || '';
            if (/cabello|hair/i.test(material.name)) {
              material.side = THREE.DoubleSide;
              // Descarta el cabello que cae sobre el pecho (en espacio mundo,
              // tras el skinning): el original trae un panel frontal que
              // cubria el torso como un peto azul. Laterales/espalda quedan.
              material.onBeforeCompile = (shader) => {
                shader.vertexShader = shader.vertexShader
                  .replace('#include <common>', '#include <common>\nvarying vec3 vAiriWorldPos;')
                  .replace('#include <project_vertex>', '#include <project_vertex>\nvAiriWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
                shader.fragmentShader = shader.fragmentShader
                  .replace('#include <common>', '#include <common>\nvarying vec3 vAiriWorldPos;')
                  .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif ((vAiriWorldPos.y < 2.18 && abs(vAiriWorldPos.z) > 0.02 && abs(vAiriWorldPos.x - 0.02) < 0.55) || (vAiriWorldPos.y < 2.38 && vAiriWorldPos.y > 1.95 && abs(vAiriWorldPos.z) > 0.02 && abs(vAiriWorldPos.x - 0.02) < 0.20)) discard;');
              };
              material.customProgramCacheKey = () => 'airi-hair-clip';
            }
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
      // Sin levitación: capturar la altura en reposo ANTES de reproducir
      // el clip, para fijarla en cada frame (ver animate()).
      if (bones.pelvis) restPelvisY = bones.pelvis.position.y;
      if (bones.root) restRootY = bones.root.position.y;
      bindArmQuats = {};
      ['upperarm_l', 'lowerarm_l', 'hand_l'].forEach((n) => {
        if (bones[n]) bindArmQuats[n] = bones[n].quaternion.clone();
      });

      if (gltf.animations && gltf.animations.length) {
        mixer.clipAction(gltf.animations[0]).play();
        mixer.update(0);
      }

      modelBox = new THREE.Box3().setFromObject(model);
      modelSize = modelBox.getSize(new THREE.Vector3());
      modelCenter = modelBox.getCenter(new THREE.Vector3());

      // Borde inferior del cuadro sobre los muslos: el corte del modelo
      // queda fuera de vista y la viñeta lo funde (sin flotar).
      waistY = modelBox.min.y + modelSize.y * 0.26;
      const focusBones = [bones.head, bones.spine_03].filter(Boolean);
      if (focusBones.length) {
        focusX = focusBones.reduce((sum, b) => sum + b.getWorldPosition(new THREE.Vector3()).x, 0) / focusBones.length;
      }

      resize();
      if (fallback) fallback.hidden = true;
      // Primer frame listo: recien ahora el canvas se hace visible
      // (fundido discreto, sin imagen estatica previa ni parpadeo).
      if (renderer && scene && camera) renderer.render(scene, camera);
      requestAnimationFrame(() => {
        if (renderer) renderer.domElement.classList.add('is-ready');
      });
      ready = true;
      window.__AIRI_READY = true;
      window.__AIRI_INFO = {
        box: {
          min: modelBox.min.toArray(),
          max: modelBox.max.toArray()
        },
        size: modelSize.toArray(),
        waistY,
        focusX,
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
    // El idle ya no anima los brazos (pose cruzada fija en el GLB):
    // restaurar siempre el reposo antes de aplicar el saludo para que
    // no haya acumulacion ni saltos al terminar.
    const ua0 = bones.upperarm_l;
    const la0 = bones.lowerarm_l;
    const ha0 = bones.hand_l;
    if (bindArmQuats) {
      if (ua0 && bindArmQuats.upperarm_l) ua0.quaternion.copy(bindArmQuats.upperarm_l);
      if (la0 && bindArmQuats.lowerarm_l) la0.quaternion.copy(bindArmQuats.lowerarm_l);
      if (ha0 && bindArmQuats.hand_l) ha0.quaternion.copy(bindArmQuats.hand_l);
    }
    if (now >= greetEnd || !panelOpen()) return;
    const total = Math.max(1, greetEnd - greetStart);
    const t = Math.min(1, Math.max(0, (now - greetStart) / total));
    const env = Math.sin(Math.PI * Math.pow(t, 0.85));
    if (env <= 0.001) return;
    // Saludo suave: pequeno levantamiento del antebrazo/mano con
    // envolvente senoidal. Al terminar (env -> 0) y al restaurar el
    // reposo arriba, el brazo regresa exactamente a la pose cruzada.
    const wave = Math.sin((now - greetStart) * 0.010) * env;
    const ua = bones.upperarm_l;
    const la = bones.lowerarm_l;
    const ha = bones.hand_l;
    if (ua) ua.rotateY(-0.45 * env);
    if (la) la.rotateX(0.35 * env);
    if (ha) ha.rotateZ(wave * 0.28);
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

  // Entorno de estudio procedural (PMREM): da reflejos reales a la armadura
  // metalica, brillo corneal a los ojos y volumen suave a piel/cabello.
  try {
    const envCanvas = document.createElement('canvas');
    envCanvas.width = 512;
    envCanvas.height = 256;
    const ectx = envCanvas.getContext('2d');
    const grad = ectx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, '#22364f');
    grad.addColorStop(0.55, '#0a1626');
    grad.addColorStop(1, '#02060d');
    ectx.fillStyle = grad;
    ectx.fillRect(0, 0, 512, 256);
    const softbox = (x, y, w, h, color) => {
      ectx.save();
      ectx.shadowColor = color;
      ectx.shadowBlur = 34;
      ectx.fillStyle = color;
      ectx.fillRect(x, y, w, h);
      ectx.restore();
    };
    softbox(292, 42, 128, 52, 'rgba(255,250,240,0.95)');
    softbox(52, 84, 92, 60, 'rgba(34,211,238,0.85)');
    softbox(414, 96, 84, 66, 'rgba(167,139,250,0.8)');
    softbox(168, 24, 180, 22, 'rgba(255,255,255,0.5)');
    const envTex = new THREE.CanvasTexture(envCanvas);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    envTex.colorSpace = THREE.SRGBColorSpace;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose();
    pmrem.dispose();
  } catch (error) {
    console.warn('[Airi] Entorno PBR no disponible', error);
  }

  // Iluminación de estudio 3 puntos.
  const key = new THREE.DirectionalLight(0xfff5eb, 1.55);
  key.position.set(2.2, 4.0, 3.2);
  scene.add(key);

  const fill = new THREE.HemisphereLight(0xdde8ff, 0x2a2d3d, 0.55);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0x00e5ff, 1.15);
  rim.position.set(-1.6, 2.8, 3.2);
  scene.add(rim);

  const front = new THREE.DirectionalLight(0xffffff, 0.75);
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
