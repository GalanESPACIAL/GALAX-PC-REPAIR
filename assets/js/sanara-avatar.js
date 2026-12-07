/* GALAX PC REPAIR — Cuerpo 3D del Airi.
 * Carga docs/Cuerpo_SANARA IA/sanara_listo.glb y lo muestra en el contenedor
 * [data-sanara-avatar]. Si WebGL o el GLB fallan, se conserva el SVG de respaldo.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const container = document.querySelector('[data-sanara-avatar]');
if (container) {
  const fallback = container.querySelector('.sanara-fallback');
  const panel = document.getElementById('chatPanel');
  const visible = () => !panel || panel.classList.contains('open');
  const MODEL_URL = new URL('../../docs/Cuerpo_SANARA%20IA/sanara_listo.glb?v=20261207a', import.meta.url).href;

  let renderer;
  let skinnedMesh = null;
  let morphDict = null;
  let morphInf = null;
  let blink = { active: false, start: 0, dur: 140 };
  let nextBlinkAt = 0;
  let mixer = null;
  let lastFrameT = 0;
  const bones = {};
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (err) {
    console.warn('[SANARA] WebGL no disponible:', err);
  }

  if (renderer) {
    const stageW = () => container.clientWidth || 360;
    const stageH = () => container.clientHeight || 620;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    renderer.setSize(stageW(), stageH(), false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    // Entorno de estudio: aporta reflejos suaves y volumen al material PBR.
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    const key = new THREE.DirectionalLight(0xfff5eb, 1.8);
    key.position.set(2.2, 4.0, -3.0);
    scene.add(key);
    const fill = new THREE.HemisphereLight(0xdde8ff, 0x2a2d3d, 0.9);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0x00e5ff, 1.4);
    rim.position.set(-1.6, 2.8, 3.2);
    scene.add(rim);
    const front = new THREE.DirectionalLight(0xffffff, 0.9);
    front.position.set(0, 2.2, -2.6);
    scene.add(front);

    const camera = new THREE.PerspectiveCamera(40, stageW() / stageH(), 0.01, 100);

    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        const pivot = new THREE.Group();
        pivot.add(gltf.scene);
        pivot.position.y = -0.12;
        scene.add(pivot);

        /* El GLB actual trae baseColorTexture PBR. Se conserva como albedo
         * difuso y se apaga la emisión: si no hay emissiveMap, un emisivo
         * blanco lavaba el material y ocultaba el sombreado. Los GLB antiguos
         * que solo traían la textura como EMISIVA se siguen leyendo bien:
         * esa textura pasa a map y la emisión queda en cero. */
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        gltf.scene.traverse((o) => {
          if (o.isBone) { bones[o.name] = o; return; }
          if (!o.isMesh) return;
          o.frustumCulled = false; // el skinning desplaza los bounds reales
          if (o.isSkinnedMesh) { skinnedMesh = o; morphDict = o.morphTargetDictionary || null; morphInf = o.morphTargetInfluences || null; }
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            if (!m) return;
            const baseMap = m.map || null;
            const legacyMap = baseMap ? null : (m.emissiveMap || null);
            const tex = baseMap || legacyMap;
            if (tex) {
              tex.colorSpace = THREE.SRGBColorSpace;
              tex.anisotropy = maxAniso;
              tex.needsUpdate = true;
              if (!baseMap) m.map = tex;
            }
            if (m.color) m.color.set(0xffffff);
            if (m.emissive) m.emissive.set(0x000000);
            if ('emissiveMap' in m) m.emissiveMap = null;
            if ('emissiveIntensity' in m) m.emissiveIntensity = 0;
            if ('metalness' in m) m.metalness = typeof m.metalness === 'number' ? m.metalness : 0.02;
            if ('roughness' in m) m.roughness = typeof m.roughness === 'number' ? m.roughness : 0.58;
            if ('envMapIntensity' in m) m.envMapIntensity = 1.0;
            m.needsUpdate = true;
          });
        });

        if (fallback) fallback.style.display = 'none';

        // Los vértices skinneados se renderizan en el espacio de geometría:
        // se usan los bounds crudos, no Box3.setFromObject (que aplica la
        // rotación del nodo root y deja la cámara dentro del modelo).
        const box = new THREE.Box3();
        gltf.scene.traverse((o) => {
          if (o.isMesh && o.geometry) {
            o.geometry.computeBoundingBox();
            box.union(o.geometry.boundingBox.clone());
          }
        });
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        // Orientación base: la modelo mira de frente. Se puede ajustar en vivo
        // con window.__sanaraSetYaw(radianes) para ajustar el ángulo exacto.
        let baseYaw = 0.15; // mirada de frente hacia la cámara
        const faceLocal = new THREE.Vector3(-0.15, box.max.y - 0.25, 0.12);
        window.__sanaraSetYaw = (v) => { baseYaw = Number(v) || 0; };
        function positionMouth() {
          const mouthEl = document.getElementById('sanaraMouth');
          if (!mouthEl) return;
          pivot.updateMatrixWorld(true);
          camera.updateMatrixWorld();
          const p = faceLocal.clone().applyMatrix4(pivot.matrixWorld).project(camera);
          mouthEl.style.left = ((p.x + 1) / 2 * 100) + '%';
          mouthEl.style.top = ((1 - p.y) / 2 * 100) + '%';
        }

        const frame = () => {
          renderer.setSize(stageW(), stageH(), false);
          camera.aspect = stageW() / stageH();
          const topY = box.max.y + 0.10;
          const bottomY = center.y - size.y * 0.30;
          const visibleHeight = Math.max(0.35, topY - bottomY);
          const visibleWidth = Math.max(0.35, size.x * 1.2);
          const t = Math.tan(camera.fov * Math.PI / 360);
          const dist = Math.max((visibleHeight * 0.5) / t, (visibleWidth * 0.5) / (t * camera.aspect)) * 1.03;
          camera.position.set(center.x, (topY + bottomY) * 0.5, center.z + dist);
          camera.lookAt(center.x, (topY + bottomY) * 0.5, center.z);
          camera.updateProjectionMatrix();
          positionMouth();
        };
        frame();
        window.addEventListener('resize', frame);

        // Movimiento de boca mientras saluda / responde en el chat.
        const mouth = document.getElementById('sanaraMouth');
        let speakTimer;
        window.sanaraSpeakStart = () => {
          if (!mouth) return;
          clearTimeout(speakTimer);
          mouth.classList.add('speaking');
        };
        window.sanaraSpeakStop = () => {
          if (!mouth) return;
          clearTimeout(speakTimer);
          mouth.classList.remove('speaking');
        };
        window.sanaraSpeak = (ms = 2400) => {
          if (!mouth) return;
          mouth.classList.add('speaking');
          clearTimeout(speakTimer);
          speakTimer = setTimeout(() => mouth.classList.remove('speaking'), ms);
        };
        window.sanaraSpeak(2600);

        // Reproducción exclusiva de la animación original Levitate_Idle.
        // Sin IK, sin fases y sin rotaciones manuales de columna/brazos.
        mixer = new THREE.AnimationMixer(gltf.scene);
        if (gltf.animations && gltf.animations.length) {
          mixer.clipAction(gltf.animations[0]).play();
          mixer.update(0);
        }
        window.__SANARA_DEBUG = { bones, mixer, model: gltf.scene };

        /* Comportamiento humano: mirada fija al chat, sin forzar el esqueleto. */
        (function animate() {
          requestAnimationFrame(animate);
          if (!visible()) return; // no consumir GPU con el chat cerrado
          const t = performance.now();
          const dt = lastFrameT ? Math.min((t - lastFrameT) / 1000, 0.05) : 0;
          lastFrameT = t;
          const speaking = !!(mouth && mouth.classList.contains('speaking'));
          // Postura erguida y centrada: sin balanceos ni inclinaciones del pivote.
          pivot.position.y = -0.12;
          pivot.rotation.set(0, baseYaw, 0);
          positionMouth();
          // Única fuente de movimiento del esqueleto: Levitate_Idle original.
          if (mixer) mixer.update(dt);
          // Morphs: parpadeo automatico, boca (solo TTS) y sonrisa.
          if (skinnedMesh && morphDict && morphInf) {
            const idxBlink = morphDict.blink;
            const idxMouth = morphDict.mouthOpen;
            const idxSmile = morphDict.smile;
            const inf = morphInf;
            if (idxBlink !== undefined) {
              if (t < nextBlinkAt) {
                if (blink.active) {
                  const bt = Math.min(1, (t - blink.start) / blink.dur);
                  inf[idxBlink] = bt >= 1 ? 0 : 1 - bt * bt;
                  if (bt >= 1) blink.active = false;
                }
              } else {
                blink.active = true;
                blink.start = t;
                blink.dur = 120 + Math.random() * 80;
                nextBlinkAt = t + 3000 + Math.random() * 2000;
                inf[idxBlink] = 1;
              }
            }
            if (idxMouth !== undefined) {
              const mouthTarget = speaking ? 1 : 0;
              inf[idxMouth] += (mouthTarget - inf[idxMouth]) * 0.25;
            }
            if (idxSmile !== undefined) {
              const smileTarget = speaking ? 0.4 : 0.18;
              inf[idxSmile] += (smileTarget - inf[idxSmile]) * 0.1;
            }
          }
          renderer.render(scene, camera);
        })();
      },
      undefined,
      (err) => {
        console.warn('[SANARA] No se pudo cargar el cuerpo 3D:', err);
        renderer.domElement.remove();
      }
    );
  }
}
