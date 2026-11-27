import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Cpu } from 'lucide-react';

export type CorePreset = 'graph' | 'tree' | 'sort';

interface Hero3DSceneProps {
  onSelectPreset?: (preset: CorePreset) => void;
}

const PRESET_LABELS: { id: CorePreset; label: string }[] = [
  { id: 'graph', label: '3D Orbit' },
  { id: 'tree', label: 'Binary Tree' },
  { id: 'sort', label: 'Sort Pillars' },
];

const NODE_COUNT = 15;

function computePresetPositions(preset: CorePreset): THREE.Vector3[] {
  const targets: THREE.Vector3[] = [];
  if (preset === 'tree') {
    const levels = [
      { count: 1, y: 1.25, spread: 0 },
      { count: 2, y: 0.48, spread: 1.1 },
      { count: 4, y: -0.28, spread: 1.9 },
      { count: 8, y: -1.02, spread: 2.55 },
    ];
    for (const lvl of levels) {
      for (let i = 0; i < lvl.count; i++) {
        const t = lvl.count === 1 ? 0 : i / (lvl.count - 1) - 0.5;
        const x = t * lvl.spread * 2;
        const z = Math.sin((i + lvl.count) * 1.1) * 0.28;
        targets.push(new THREE.Vector3(x, lvl.y, z));
      }
    }
    return targets;
  }

  if (preset === 'sort') {
    for (let i = 0; i < NODE_COUNT; i++) {
      const t = i / (NODE_COUNT - 1) - 0.5;
      const angle = t * Math.PI * 0.82;
      const radius = 2.02;
      const x = Math.sin(angle) * radius;
      const z = Math.cos(angle) * radius - 1.15;
      const y = -0.85 + (i / (NODE_COUNT - 1)) * 1.85;
      targets.push(new THREE.Vector3(x, y, z));
    }
    return targets;
  }

  // 'graph' — sculpted 3D orbital constellation
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < NODE_COUNT; i++) {
    const yNorm = 1 - (i / (NODE_COUNT - 1)) * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
    const theta = goldenAngle * i;
    const r = 1.9;
    targets.push(
      new THREE.Vector3(
        Math.cos(theta) * radiusAtY * r,
        yNorm * 1.18 + 0.14,
        Math.sin(theta) * radiusAtY * r
      )
    );
  }
  return targets;
}

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(17, 28, 24, 0.24)');
    grad.addColorStop(0.55, 'rgba(17, 28, 24, 0.09)');
    grad.addColorStop(1, 'rgba(17, 28, 24, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStudioFloorTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 512);
    // Fine architectural sage drafting grid
    ctx.strokeStyle = 'rgba(17, 28, 24, 0.065)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let x = 0; x <= 512; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y <= 512; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Precision Deep Emerald & Warm Amber compass rings
    ctx.strokeStyle = 'rgba(11, 110, 79, 0.26)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(256, 256, 198, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200, 122, 25, 0.24)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(256, 256, 136, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

const _dummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _color = new THREE.Color();

export const Hero3DScene: React.FC<Hero3DSceneProps> = ({ onSelectPreset }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const presetRef = useRef<CorePreset>('graph');
  const [activePreset, setActivePreset] = useState<CorePreset>('graph');
  const [webglFailed, setWebglFailed] = useState(false);

  const handlePresetClick = (preset: CorePreset) => {
    presetRef.current = preset;
    setActivePreset(preset);
    onSelectPreset?.(preset);
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    renderer.setSize(width, height, false);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D Axiom Algorithmic Sculpture');

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f3ee);
    scene.fog = new THREE.FogExp2(0xf0f3ee, 0.032);

    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(41, aspect, 0.1, 80);
    camera.position.set(0, 1.45, aspect < 1.05 ? 8.5 : 7.75);
    camera.lookAt(0, -0.32, 0);

    // Architectural Daylight Studio PBR Environment Reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Sunlit Warm Key × Soft Botanical Sage Fill 3-Point Rig
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd4dfd3, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff8eb, 1.85);
    keyLight.position.set(5.5, 8.5, 6.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbbe0d0, 0.85);
    fillLight.position.set(-6.0, 3.5, 4.0);
    scene.add(fillLight);

    const amberRim = new THREE.PointLight(0xd9942a, 1.6, 12, 2);
    amberRim.position.set(2.8, 0.4, -2.5);
    scene.add(amberRim);

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const textures: THREE.Texture[] = [];

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    // Mineral Alabaster Studio Floor & Soft Contact Shadow
    const floorTex = createStudioFloorTexture(maxAniso);
    textures.push(floorTex);
    const floorGeo = new THREE.PlaneGeometry(8.8, 8.8);
    geometries.push(floorGeo);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      roughness: 0.72,
      metalness: 0.02,
      depthWrite: false,
    });
    materials.push(floorMat);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -1.86;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const shadowTex = createContactShadowTexture();
    textures.push(shadowTex);
    const contactGeo = new THREE.CircleGeometry(2.35, 32);
    geometries.push(contactGeo);
    const contactMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    });
    materials.push(contactMat);
    const contactShadow = new THREE.Mesh(contactGeo, contactMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -1.83;
    scene.add(contactShadow);

    // Sculpted Architectural Alabaster Pedestal Plinth
    const plinthPoints = [
      new THREE.Vector2(0.01, 0),
      new THREE.Vector2(1.62, 0),
      new THREE.Vector2(1.56, 0.1),
      new THREE.Vector2(1.3, 0.16),
      new THREE.Vector2(1.24, 0.24),
      new THREE.Vector2(0.75, 0.26),
      new THREE.Vector2(0.01, 0.26),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthPoints, 40);
    geometries.push(plinthGeo);
    const stoneMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbfcf9,
      roughness: 0.34,
      metalness: 0.05,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
    });
    materials.push(stoneMat);
    const plinth = new THREE.Mesh(plinthGeo, stoneMat);
    plinth.position.y = -1.84;
    plinth.receiveShadow = !isSoftwareGl;
    scene.add(plinth);

    // Inlaid Deep Emerald Ring on pedestal
    const plinthRingGeo = new THREE.TorusGeometry(1.27, 0.028, 16, 72);
    geometries.push(plinthRingGeo);
    const emeraldRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b6e4f,
      roughness: 0.18,
      metalness: 0.45,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    });
    materials.push(emeraldRingMat);
    const plinthRing = new THREE.Mesh(plinthRingGeo, emeraldRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = -1.6;
    scene.add(plinthRing);

    // HERO COMPOSITE 3D SCULPTURE GROUP
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, 0.28, 0);
    scene.add(heroGroup);

    // 1. Central Lacquered Deep Forest Emerald Torus Knot
    const knotGeo = new THREE.TorusKnotGeometry(0.68, 0.22, 128, 28, 2, 3);
    geometries.push(knotGeo);
    const emeraldKnotMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b6e4f,
      emissive: 0x042b1f,
      emissiveIntensity: 0.12,
      roughness: 0.14,
      metalness: 0.48,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 1.0,
    });
    materials.push(emeraldKnotMat);
    const knotMesh = new THREE.Mesh(knotGeo, emeraldKnotMat);
    knotMesh.castShadow = !isSoftwareGl;
    heroGroup.add(knotMesh);

    // 2. Burnished Gold, Deep Pine & Brushed Silver Gimbal Rings
    const goldGlossMat = new THREE.MeshPhysicalMaterial({
      color: 0xd48a20,
      roughness: 0.18,
      metalness: 0.85,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
    });
    const pineMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a3028,
      roughness: 0.22,
      metalness: 0.55,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
    });
    const silverMat = new THREE.MeshPhysicalMaterial({
      color: 0xc2cec5,
      roughness: 0.2,
      metalness: 0.82,
      clearcoat: 0.55,
    });
    materials.push(goldGlossMat, pineMat, silverMat);

    const ringGeo1 = new THREE.TorusGeometry(1.42, 0.052, 20, 84);
    const ringGeo2 = new THREE.TorusGeometry(1.68, 0.036, 18, 84);
    const ringGeo3 = new THREE.TorusGeometry(1.88, 0.024, 16, 84);
    geometries.push(ringGeo1, ringGeo2, ringGeo3);

    const gimbal1 = new THREE.Mesh(ringGeo1, silverMat);
    gimbal1.rotation.set(Math.PI / 3, 0.25, 0);
    gimbal1.castShadow = !isSoftwareGl;
    heroGroup.add(gimbal1);

    const gimbal2 = new THREE.Mesh(ringGeo2, goldGlossMat);
    gimbal2.rotation.set(-Math.PI / 4, Math.PI / 5, 0.4);
    heroGroup.add(gimbal2);

    const gimbal3 = new THREE.Mesh(ringGeo3, pineMat);
    gimbal3.rotation.set(Math.PI / 2.2, 0.18, 0.15);
    heroGroup.add(gimbal3);

    // 3. Instanced Ceramic & Metallic Spheres (Morph smoothly between Orbit, Tree, Sort Pillars)
    const nodeGeo = new THREE.SphereGeometry(0.17, 24, 24);
    geometries.push(nodeGeo);
    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.18,
      metalness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.07,
    });
    materials.push(nodeMat);

    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, NODE_COUNT);
    nodeInstanced.frustumCulled = false;
    nodeInstanced.castShadow = !isSoftwareGl;
    const nodePalette = [0x0b6e4f, 0xd48a20, 0x193129, 0x20a177, 0xb8323f];
    const currentPositions = computePresetPositions('graph');
    const presetMap: Record<CorePreset, THREE.Vector3[]> = {
      graph: computePresetPositions('graph'),
      tree: computePresetPositions('tree'),
      sort: computePresetPositions('sort'),
    };

    for (let i = 0; i < NODE_COUNT; i++) {
      _color.setHex(nodePalette[i % nodePalette.length]);
      nodeInstanced.setColorAt(i, _color);
      _dummy.position.copy(currentPositions[i]);
      _dummy.scale.setScalar(1);
      _dummy.updateMatrix();
      nodeInstanced.setMatrixAt(i, _dummy.matrix);
    }
    nodeInstanced.instanceMatrix.needsUpdate = true;
    if (nodeInstanced.instanceColor) nodeInstanced.instanceColor.needsUpdate = true;
    heroGroup.add(nodeInstanced);

    // Connecting structural emerald lines between nodes
    const edgePairs: [number, number][] = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < NODE_COUNT) edgePairs.push([i, left]);
      if (right < NODE_COUNT) edgePairs.push([i, right]);
    }
    const linePositions = new Float32Array(edgePairs.length * 2 * 3);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    geometries.push(lineGeo);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x0b6e4f,
      transparent: true,
      opacity: 0.34,
    });
    materials.push(lineMat);
    const nodeLines = new THREE.LineSegments(lineGeo, lineMat);
    heroGroup.add(nodeLines);

    // 4. Floating Ambient Botanical Gold Micro-Spheres
    const dustCount = 32;
    const dustGeo = new THREE.SphereGeometry(0.032, 12, 12);
    geometries.push(dustGeo);
    const dustMat = new THREE.MeshStandardMaterial({
      color: 0xc88a24,
      roughness: 0.25,
      metalness: 0.65,
    });
    materials.push(dustMat);
    const dustMesh = new THREE.InstancedMesh(dustGeo, dustMat, dustCount);
    dustMesh.frustumCulled = false;
    for (let i = 0; i < dustCount; i++) {
      const a = (i / dustCount) * Math.PI * 2 * 3;
      const rad = 2.6 + (i % 5) * 0.42;
      _dummy.position.set(
        Math.cos(a) * rad,
        ((i % 7) - 3) * 0.52,
        Math.sin(a) * rad - 0.6
      );
      _dummy.scale.setScalar(0.65 + (i % 4) * 0.22);
      _dummy.updateMatrix();
      dustMesh.setMatrixAt(i, _dummy.matrix);
    }
    dustMesh.instanceMatrix.needsUpdate = true;
    scene.add(dustMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer drag orbit state
    let isDragging = false;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let targetYaw = 0;
    let targetPitch = 0.08;
    let currentYaw = 0;
    let currentPitch = 0.08;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      targetYaw += dx * 0.008;
      targetPitch = THREE.MathUtils.clamp(targetPitch + dy * 0.006, -0.55, 0.55);
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    domEl.addEventListener('webglcontextlost', onContextLost);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 240);
      const h = Math.max(container.clientHeight, 260);
      const nextAspect = w / h;
      camera.aspect = nextAspect;
      camera.position.z = nextAspect < 1.05 ? 8.5 : 7.75;
      camera.lookAt(0, -0.32, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    const startMs = performance.now();
    let lastMs = startMs;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 8);
    };

    const tick = () => {
      if (disposed) return;

      const nowMs = performance.now();
      const dt = Math.min((nowMs - lastMs) / 1000, 0.08);
      lastMs = nowMs;
      const elapsed = (nowMs - startMs) / 1000;

      if (!isDragging) {
        targetYaw += dt * 0.25;
      }
      currentYaw = THREE.MathUtils.damp(currentYaw, targetYaw, 5.5, dt);
      currentPitch = THREE.MathUtils.damp(currentPitch, targetPitch, 5.5, dt);

      heroGroup.rotation.y = currentYaw;
      heroGroup.rotation.x = currentPitch;
      heroGroup.position.y = 0.28 + Math.sin(elapsed * 1.4) * 0.07;

      knotMesh.rotation.y = elapsed * 0.48;
      knotMesh.rotation.x = Math.sin(elapsed * 0.35) * 0.28;
      gimbal1.rotation.z = elapsed * 0.3;
      gimbal2.rotation.x = -Math.PI / 4 + elapsed * 0.24;
      gimbal3.rotation.z = 0.15 - elapsed * 0.22;
      dustMesh.rotation.y = elapsed * 0.06;

      const preset = presetRef.current;
      const targets = presetMap[preset];
      const posAttr = lineGeo.attributes.position as THREE.BufferAttribute;

      for (let i = 0; i < NODE_COUNT; i++) {
        const cur = currentPositions[i];
        const tgt = targets[i];
        cur.x = THREE.MathUtils.damp(cur.x, tgt.x, 5.2, dt);
        cur.y = THREE.MathUtils.damp(cur.y, tgt.y, 5.2, dt);
        cur.z = THREE.MathUtils.damp(cur.z, tgt.z, 5.2, dt);

        _dummy.position.set(cur.x, cur.y + Math.sin(elapsed * 1.6 + i * 0.5) * 0.045, cur.z);
        _dummy.rotation.set(0, 0, 0);
        if (preset === 'sort') {
          const barScaleY = 0.8 + (i / (NODE_COUNT - 1)) * 2.5;
          _dummy.scale.set(0.85, barScaleY, 0.85);
        } else {
          const pulse = 0.94 + Math.sin(elapsed * 2 + i) * 0.08;
          _dummy.scale.setScalar(pulse);
        }
        _dummy.updateMatrix();
        nodeInstanced.setMatrixAt(i, _dummy.matrix);
      }
      nodeInstanced.instanceMatrix.needsUpdate = true;

      for (let eIdx = 0; eIdx < edgePairs.length; eIdx++) {
        const [aIdx, bIdx] = edgePairs[eIdx];
        _vecA.copy(currentPositions[aIdx]);
        _vecB.copy(currentPositions[bIdx]);
        const offset = eIdx * 2;
        posAttr.setXYZ(offset, _vecA.x, _vecA.y, _vecA.z);
        posAttr.setXYZ(offset + 1, _vecB.x, _vecB.y, _vecB.z);
      }
      posAttr.needsUpdate = true;
      lineMat.opacity = preset === 'sort' ? 0.12 : 0.32;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('webglcontextlost', onContextLost);
      envTarget.dispose();
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    };
  }, []);

  return (
    <div
      data-testid="hero-3d-viewport"
      data-preset={activePreset}
      className="card-3d relative flex h-[390px] w-full flex-col overflow-hidden rounded-3xl bg-[#F0F3EE] sm:h-[450px] lg:h-full lg:min-h-[470px]"
    >
      {webglFailed ? (
        <div className="flex flex-1 flex-col items-center justify-center bg-gradient-to-br from-[#F6F7F4] via-[#ECF1EA] to-[#E3EBE2] p-6 text-center">
          <div className="icon-3d-emerald flex h-14 w-14 items-center justify-center rounded-2xl">
            <Cpu className="h-7 w-7" />
          </div>
          <p className="mt-4 font-display text-base font-bold text-[#111C18]">
            Interactive 3D Algorithmic Sculpture
          </p>
          <p className="mt-1 text-xs text-[#4B5D55]">
            WebGL rendering is unavailable in this environment.
          </p>
        </div>
      ) : (
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      )}

      {/* Architectural White Bottom Control Bar (solid opaque — zero backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-center gap-3 sm:inset-x-4 sm:bottom-4 sm:justify-between">
        <span className="pointer-events-auto hidden rounded-full border border-[#D4DDD1] bg-[#FFFFFF] px-3.5 py-1.5 font-mono text-[11px] font-medium text-[#4B5D55] shadow-sm sm:inline-block">
          Drag to orbit 3D sculpture
        </span>

        <div
          role="tablist"
          aria-label="3D structure formation"
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-[#D4DDD1] bg-[#FFFFFF] p-1 shadow-md"
        >
          {PRESET_LABELS.map((item) => {
            const active = activePreset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handlePresetClick(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0B6E4F] ${
                  active
                    ? 'bg-[#0B6E4F] text-white shadow-xs'
                    : 'text-[#4B5D55] hover:bg-[#ECF0EA] hover:text-[#111C18]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
