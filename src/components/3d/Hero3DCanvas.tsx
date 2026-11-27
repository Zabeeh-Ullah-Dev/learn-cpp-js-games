import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type SceneMode = 'lattice' | 'tree' | 'graph';

const MODE_LABELS: { id: SceneMode; label: string; metric: string }[] = [
  { id: 'lattice', label: 'Array Lattice', metric: 'O(1) Direct Index' },
  { id: 'tree', label: 'BST Hierarchy', metric: 'O(log n) Balanced' },
  { id: 'graph', label: 'Shortest Path', metric: 'O((V+E) log V)' },
];

export const Hero3DCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<SceneMode>('lattice');
  const [mode, setMode] = useState<SceneMode>('lattice');
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const gl = renderer.getContext();
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = debugExt ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL)) : '';
    const isSoftwareGl = /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererStr);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.cursor = 'grab';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Subtle metallic studio environment reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 1.35, 7.2);
    camera.lookAt(0, 0, 0);

    // Controlled studio three-point lighting
    const keyLight = new THREE.DirectionalLight(0xe0ecff, 2.2);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 1.15);
    fillLight.position.set(-6, 2, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x8b5cf6, 1.35);
    rimLight.position.set(0, -4, -6);
    scene.add(rimLight);

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    // Shared materials (dark anodized aluminum + precision accents)
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x162032,
      metalness: 0.78,
      roughness: 0.24,
    });
    const blueAccentMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      metalness: 0.52,
      roughness: 0.22,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.32,
    });
    const cyanAccentMat = new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      metalness: 0.48,
      roughness: 0.2,
      emissive: 0x0891b2,
      emissiveIntensity: 0.36,
    });
    const violetAccentMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      metalness: 0.5,
      roughness: 0.24,
      emissive: 0x5b21b6,
      emissiveIntensity: 0.32,
    });
    const wireframeMat = new THREE.LineBasicMaterial({
      color: 0x334155,
      transparent: true,
      opacity: 0.65,
    });
    const activeEdgeMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
    });

    // Subtle spatial reference ring beneath sculptures
    const ringGeo = new THREE.RingGeometry(2.65, 2.68, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x1e293b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const baseRing = new THREE.Mesh(ringGeo, ringMat);
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = -1.75;
    rootGroup.add(baseRing);

    const innerRingGeo = new THREE.RingGeometry(1.65, 1.67, 48);
    const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = -1.75;
    rootGroup.add(innerRing);

    // 1) ARRAY LATTICE GROUP: 3x3x3 precision voxel matrix with highlighted index path
    const latticeGroup = new THREE.Group();
    const cellGeo = new THREE.BoxGeometry(0.56, 0.56, 0.56);
    const latticeCells: THREE.Mesh[] = [];
    const spacing = 0.88;
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          const isDiagonal = x === y && y === z;
          const isAxis = x === 0 && y === 0;
          const mat = isDiagonal ? cyanAccentMat : isAxis ? blueAccentMat : metalMat;
          const mesh = new THREE.Mesh(cellGeo, mat);
          mesh.position.set(x * spacing, y * spacing, z * spacing);
          mesh.userData.baseY = y * spacing;
          mesh.userData.phase = (x + 2) * 0.6 + (z + 2) * 0.5;
          latticeGroup.add(mesh);
          latticeCells.push(mesh);
        }
      }
    }
    const outerFrame = new THREE.EdgesGeometry(new THREE.BoxGeometry(2.55, 2.55, 2.55));
    latticeGroup.add(new THREE.LineSegments(outerFrame, wireframeMat));
    rootGroup.add(latticeGroup);

    // 2) BST HIERARCHY GROUP: 3D balanced binary search tree with traversal highlight
    const treeGroup = new THREE.Group();
    const nodeGeo = new THREE.OctahedronGeometry(0.28, 1);
    const treeNodes: { pos: THREE.Vector3; parent?: number; active?: boolean }[] = [
      { pos: new THREE.Vector3(0, 1.55, 0), active: true },
      { pos: new THREE.Vector3(-1.25, 0.5, 0.35), parent: 0, active: true },
      { pos: new THREE.Vector3(1.25, 0.5, -0.35), parent: 0 },
      { pos: new THREE.Vector3(-1.95, -0.55, 0.7), parent: 1 },
      { pos: new THREE.Vector3(-0.62, -0.55, 0.05), parent: 1, active: true },
      { pos: new THREE.Vector3(0.62, -0.55, -0.05), parent: 2 },
      { pos: new THREE.Vector3(1.95, -0.55, -0.7), parent: 2 },
      { pos: new THREE.Vector3(-1.05, -1.35, 0.35), parent: 4 },
      { pos: new THREE.Vector3(-0.22, -1.35, -0.25), parent: 4, active: true },
      { pos: new THREE.Vector3(1.5, -1.35, -0.95), parent: 6 },
    ];
    treeNodes.forEach((n, idx) => {
      const mat = n.active ? (idx === 0 ? blueAccentMat : cyanAccentMat) : metalMat;
      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.position.copy(n.pos);
      treeGroup.add(mesh);
      if (n.parent !== undefined) {
        const p = treeNodes[n.parent];
        const lineGeo = new THREE.BufferGeometry().setFromPoints([p.pos, n.pos]);
        treeGroup.add(new THREE.Line(lineGeo, n.active && p.active ? activeEdgeMat : wireframeMat));
      }
    });
    rootGroup.add(treeGroup);

    // 3) SHORTEST PATH GRAPH GROUP: Geodesic network with highlighted Dijkstra path
    const graphGroup = new THREE.Group();
    const sphereGeo = new THREE.IcosahedronGeometry(0.24, 1);
    const graphCoords: THREE.Vector3[] = [
      new THREE.Vector3(-1.85, 0.65, 0.6),
      new THREE.Vector3(-0.7, 1.35, -0.45),
      new THREE.Vector3(-0.55, -0.5, 1.2),
      new THREE.Vector3(0.15, 0.25, 0.1),
      new THREE.Vector3(0.65, 1.25, 0.75),
      new THREE.Vector3(0.85, -1.0, -0.65),
      new THREE.Vector3(1.9, 0.35, -0.35),
      new THREE.Vector3(-1.25, -1.05, -0.75),
    ];
    const shortestPathSet = new Set([0, 2, 3, 6]);
    const graphEdges: [number, number, boolean][] = [
      [0, 1, false],
      [0, 2, true],
      [0, 7, false],
      [1, 3, false],
      [1, 4, false],
      [2, 3, true],
      [2, 5, false],
      [2, 7, false],
      [3, 4, false],
      [3, 5, false],
      [3, 6, true],
      [4, 6, false],
      [5, 6, false],
      [7, 5, false],
    ];
    graphCoords.forEach((pt, idx) => {
      const mat =
        idx === 0
          ? blueAccentMat
          : idx === 6
            ? violetAccentMat
            : shortestPathSet.has(idx)
              ? cyanAccentMat
              : metalMat;
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.copy(pt);
      graphGroup.add(mesh);
    });
    graphEdges.forEach(([a, b, isShortest]) => {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([graphCoords[a], graphCoords[b]]);
      graphGroup.add(new THREE.Line(lineGeo, isShortest ? activeEdgeMat : wireframeMat));
    });
    const pulseMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      cyanAccentMat
    );
    graphGroup.add(pulseMarker);
    rootGroup.add(graphGroup);

    const shortestPathPoints = [graphCoords[0], graphCoords[2], graphCoords[3], graphCoords[6]];

    // Drag orbit controls (zero external dependency, smooth inertia)
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = 0.42;
    let targetRotX = 0.22;
    let curRotY = 0.42;
    let curRotX = 0.22;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      renderer?.domElement.setPointerCapture(e.pointerId);
      if (renderer) renderer.domElement.style.cursor = 'grabbing';
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY += dx * 0.0085;
      targetRotX = Math.max(-0.85, Math.min(0.85, targetRotX + dy * 0.0065));
    };
    const onPointerUp = () => {
      isDragging = false;
      if (renderer) renderer.domElement.style.cursor = 'grab';
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const syncSize = () => {
      if (!container || !renderer) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let frameTimer: number | null = null;
    let rafId = 0;
    let elapsed = 0;
    let lastTime = performance.now();

    const drawFrame = () => {
      if (disposed || !renderer) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!reducedMotion) {
        elapsed += dt;
        if (!isDragging) {
          targetRotY += dt * 0.24;
        }
      }

      curRotY += (targetRotY - curRotY) * 0.08;
      curRotX += (targetRotX - curRotX) * 0.08;
      rootGroup.rotation.y = curRotY;
      rootGroup.rotation.x = curRotX;

      const activeMode = modeRef.current;
      latticeGroup.visible = activeMode === 'lattice';
      treeGroup.visible = activeMode === 'tree';
      graphGroup.visible = activeMode === 'graph';

      if (activeMode === 'lattice' && !reducedMotion) {
        for (let i = 0; i < latticeCells.length; i++) {
          const c = latticeCells[i];
          c.position.y = c.userData.baseY + Math.sin(elapsed * 1.4 + c.userData.phase) * 0.045;
        }
      } else if (activeMode === 'graph') {
        const segProgress = (elapsed * 0.55) % (shortestPathPoints.length - 1);
        const segIdx = Math.floor(segProgress);
        const t = segProgress - segIdx;
        pulseMarker.position.lerpVectors(
          shortestPathPoints[segIdx],
          shortestPathPoints[segIdx + 1],
          t
        );
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        frameTimer = window.setTimeout(() => {
          rafId = requestAnimationFrame(drawFrame);
        }, 120);
      } else {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (frameTimer !== null) window.clearTimeout(frameTimer);
      ro.disconnect();
      renderer?.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      pmrem.dispose();
      envTex.dispose();
      cellGeo.dispose();
      nodeGeo.dispose();
      sphereGeo.dispose();
      ringGeo.dispose();
      innerRingGeo.dispose();
      outerFrame.dispose();
      metalMat.dispose();
      blueAccentMat.dispose();
      cyanAccentMat.dispose();
      violetAccentMat.dispose();
      wireframeMat.dispose();
      activeEdgeMat.dispose();
      ringMat.dispose();
      renderer?.dispose();
    };
  }, []);

  const currentMeta = MODE_LABELS.find((m) => m.id === mode) ?? MODE_LABELS[0];

  return (
    <div
      data-testid="hero-3d-canvas"
      className="relative cv-surface rounded-xl overflow-hidden flex flex-col h-[390px] sm:h-[430px] lg:h-[460px]"
    >
      {/* Top Opaque Control Bar (Zero backdrop-blur over WebGL) */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#0D121A] border-b border-[#1E2736] z-10">
        <div className="flex items-center gap-1.5">
          {MODE_LABELS.map((item) => {
            const active = item.id === mode;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D283B] text-[#E6EDF3] border border-[#3B82F6]/45'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-[#141B27]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <span className="hidden sm:inline font-mono text-[11px] text-cyan-400 tabular-nums">
          {currentMeta.metric}
        </span>
      </div>

      {/* Interactive 3D Viewport */}
      <div className="relative flex-1 bg-[#0A0E14]">
        {webglReady ? (
          <div ref={containerRef} className="w-full h-full" />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-6 text-center">
            <div className="space-y-2 max-w-xs">
              <p className="font-mono text-xs text-cyan-400 uppercase tracking-wider">3D Engine Fallback</p>
              <p className="text-sm text-slate-400">
                Interactive WebGL preview unavailable in this browser context. All CodeVerse learning modules and the 200-problem workspace remain fully active.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Opaque Caption Strip */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#0D121A] border-t border-[#1E2736] text-[11px] text-slate-400">
        <span className="font-mono">Drag to inspect 3D structure</span>
        <span className="font-mono text-slate-500">WebGL · Three.js</span>
      </div>
    </div>
  );
};
