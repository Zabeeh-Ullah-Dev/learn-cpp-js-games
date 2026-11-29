import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const MODE_META = [
    { id: 'quantum', label: 'Quantum Core', metric: 'O(1) Tensor Compute' },
    { id: 'graph', label: 'Neural Graph', metric: 'O((V+E) log V) Shortest Path' },
    { id: 'bst', label: 'Hyper-BST', metric: 'O(log n) Balanced Tree' },
];
/** Procedural etched calibration dial & radial circuit plate texture (SRGBColorSpace) */
function createPlinthDialTexture(maxAnisotropy) {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    const cx = size / 2;
    const cy = size / 2;
    ctx.clearRect(0, 0, size, size);
    // Deep machined radial plate gradient
    const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, 245);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
    grad.addColorStop(0.28, 'rgba(15, 25, 42, 0.92)');
    grad.addColorStop(0.74, 'rgba(10, 16, 28, 0.96)');
    grad.addColorStop(0.95, 'rgba(56, 189, 248, 0.28)');
    grad.addColorStop(1, 'rgba(10, 14, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 248, 0, Math.PI * 2);
    ctx.fill();
    // Concentric technical calibration rings
    const rings = [74, 128, 178, 214, 238];
    rings.forEach((r, idx) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle =
            idx === 4
                ? 'rgba(56, 189, 248, 0.68)'
                : idx === 2
                    ? 'rgba(245, 158, 11, 0.42)'
                    : 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = idx === 4 ? 2.5 : 1.3;
        ctx.stroke();
    });
    // 72 precision degree ticks
    for (let i = 0; i < 72; i++) {
        const angle = (i / 72) * Math.PI * 2;
        const isMajor = i % 6 === 0;
        const inner = isMajor ? 196 : 206;
        const outer = 224;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        ctx.strokeStyle = isMajor ? 'rgba(56, 189, 248, 0.85)' : 'rgba(148, 163, 184, 0.32)';
        ctx.lineWidth = isMajor ? 2.2 : 1;
        ctx.stroke();
    }
    // Subtle circuit spokes
    for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * 74, cy + Math.sin(angle) * 74);
        ctx.lineTo(cx + Math.cos(angle) * 178, cy + Math.sin(angle) * 178);
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.max(1, maxAnisotropy);
    tex.needsUpdate = true;
    return tex;
}
/** Procedural brushed titanium normal/bump micro-relief texture */
function createBrushedBumpTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 2) {
        const shade = 110 + ((y * 37) % 36);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(0, y, size, 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
}
/** Soft studio radial atmosphere backdrop */
function createBackdropTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(256, 230, 18, 256, 256, 290);
    grad.addColorStop(0, '#12223A');
    grad.addColorStop(0.38, '#0C1524');
    grad.addColorStop(0.75, '#090E17');
    grad.addColorStop(1, '#070A10');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
/** Soft radial contact shadow beneath floating structures */
function createContactShadowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(2, 6, 14, 0.72)');
    grad.addColorStop(0.55, 'rgba(4, 10, 22, 0.35)');
    grad.addColorStop(1, 'rgba(4, 10, 22, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(canvas);
}
/** Beveled hexagonal fin ExtrudeGeometry for Quantum Core blades */
function createHexBladeGeometry() {
    const shape = new THREE.Shape();
    const r = 0.24;
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r * 1.65;
        if (i === 0)
            shape.moveTo(x, y);
        else
            shape.lineTo(x, y);
    }
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.022,
        bevelSegments: 2,
    });
    geo.center();
    return geo;
}
export const Hero3DCanvas = () => {
    const containerRef = useRef(null);
    const modeRef = useRef('quantum');
    const [mode, setMode] = useState('quantum');
    const [webglReady, setWebglReady] = useState(true);
    useEffect(() => {
        modeRef.current = mode;
    }, [mode]);
    useEffect(() => {
        const container = containerRef.current;
        if (!container)
            return;
        let renderer = null;
        try {
            renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: false,
                powerPreference: 'high-performance',
            });
        }
        catch {
            setWebglReady(false);
            return;
        }
        const gl = renderer.getContext();
        const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
        const rendererStr = debugExt ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL)) : '';
        const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Mesa/i.test(rendererStr);
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.shadowMap.enabled = !isSoftwareGl;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.cursor = 'grab';
        container.innerHTML = '';
        container.appendChild(renderer.domElement);
        const scene = new THREE.Scene();
        const bgTex = createBackdropTexture();
        scene.background = bgTex;
        scene.fog = new THREE.FogExp2(0x090e17, 0.042);
        // Studio IBL environment map (zero network fetches, identical across GPU & software GL)
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
        camera.position.set(0, 1.55, 8.6);
        camera.lookAt(0, -0.22, 0);
        // Warm/Cool Studio 3-Point Lighting Rig
        const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x090d16, 0.72);
        scene.add(hemiLight);
        const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.55); // warm champagne key
        keyLight.position.set(5.5, 8.2, 6.2);
        if (!isSoftwareGl) {
            keyLight.castShadow = true;
            keyLight.shadow.mapSize.set(1024, 1024);
            keyLight.shadow.bias = -0.0005;
            keyLight.shadow.normalBias = 0.02;
        }
        scene.add(keyLight);
        const cyanFill = new THREE.DirectionalLight(0x38bdf8, 1.65);
        cyanFill.position.set(-6.5, 2.5, 4.5);
        scene.add(cyanFill);
        const rimLight = new THREE.DirectionalLight(0x818cf8, 1.75);
        rimLight.position.set(0.5, -3.5, -6.5);
        scene.add(rimLight);
        const coreGlowLight = new THREE.PointLight(0x22d3ee, 5.2, 9, 1.8);
        coreGlowLight.position.set(0, 0.25, 0);
        scene.add(coreGlowLight);
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const bumpTex = createBrushedBumpTexture();
        const dialTex = createPlinthDialTexture(maxAniso);
        const shadowTex = createContactShadowTexture();
        // Shared PBR Material Library (varied roughness & metalness >= 0.25 contrast)
        const brushedTitaniumMat = new THREE.MeshPhysicalMaterial({
            color: 0x1b263b,
            metalness: 0.92,
            roughness: 0.24,
            clearcoat: 0.35,
            clearcoatRoughness: 0.25,
            bumpMap: bumpTex,
            bumpScale: 0.008,
        });
        const obsidianChassisMat = new THREE.MeshStandardMaterial({
            color: 0x0e1522,
            metalness: 0.45,
            roughness: 0.64,
        });
        const chromeAccentMat = new THREE.MeshPhysicalMaterial({
            color: 0xcbd5e1,
            metalness: 0.96,
            roughness: 0.11,
            clearcoat: 0.7,
        });
        const goldAccentMat = new THREE.MeshPhysicalMaterial({
            color: 0xf59e0b,
            metalness: 0.88,
            roughness: 0.19,
            emissive: 0x92400e,
            emissiveIntensity: 0.24,
        });
        const crystalCoreMat = new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            metalness: 0.28,
            roughness: 0.08,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            emissive: 0x0284c7,
            emissiveIntensity: 0.72,
        });
        const cyanEnergyMat = new THREE.MeshStandardMaterial({
            color: 0x67e8f9,
            metalness: 0.2,
            roughness: 0.15,
            emissive: 0x22d3ee,
            emissiveIntensity: 1.35,
        });
        const sapphireEnergyMat = new THREE.MeshStandardMaterial({
            color: 0x60a5fa,
            metalness: 0.3,
            roughness: 0.18,
            emissive: 0x2563eb,
            emissiveIntensity: 0.95,
        });
        const violetEnergyMat = new THREE.MeshStandardMaterial({
            color: 0xa78bfa,
            metalness: 0.32,
            roughness: 0.2,
            emissive: 0x6d28d9,
            emissiveIntensity: 0.85,
        });
        const strutMat = new THREE.MeshStandardMaterial({
            color: 0x293954,
            metalness: 0.78,
            roughness: 0.35,
        });
        const geometriesToDispose = [];
        const materialsToDispose = [
            brushedTitaniumMat,
            obsidianChassisMat,
            chromeAccentMat,
            goldAccentMat,
            crystalCoreMat,
            cyanEnergyMat,
            sapphireEnergyMat,
            violetEnergyMat,
            strutMat,
        ];
        const rootGroup = new THREE.Group();
        scene.add(rootGroup);
        // =====================================================================
        // GROUNDED ARCHITECTURAL HOLOGRAPHIC PLINTH (Shared across all 3 modes)
        // =====================================================================
        const plinthGroup = new THREE.Group();
        plinthGroup.position.y = -1.95;
        const plinthBaseGeo = new THREE.CylinderGeometry(2.42, 2.68, 0.16, 48);
        geometriesToDispose.push(plinthBaseGeo);
        const plinthBase = new THREE.Mesh(plinthBaseGeo, obsidianChassisMat);
        plinthBase.position.y = -0.08;
        plinthGroup.add(plinthBase);
        const plinthBevelGeo = new THREE.TorusGeometry(2.43, 0.032, 16, 72);
        geometriesToDispose.push(plinthBevelGeo);
        const plinthBevel = new THREE.Mesh(plinthBevelGeo, brushedTitaniumMat);
        plinthBevel.rotation.x = Math.PI / 2;
        plinthBevel.position.y = 0.01;
        plinthGroup.add(plinthBevel);
        const dialPlaneGeo = new THREE.CircleGeometry(2.38, 64);
        geometriesToDispose.push(dialPlaneGeo);
        const dialMat = new THREE.MeshBasicMaterial({
            map: dialTex,
            transparent: true,
            depthWrite: false,
        });
        materialsToDispose.push(dialMat);
        const dialMesh = new THREE.Mesh(dialPlaneGeo, dialMat);
        dialMesh.rotation.x = -Math.PI / 2;
        dialMesh.position.y = 0.025; // >= 0.02 offset prevents Z-fighting
        plinthGroup.add(dialMesh);
        const contactGeo = new THREE.CircleGeometry(1.75, 48);
        geometriesToDispose.push(contactGeo);
        const contactMat = new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.7,
        });
        materialsToDispose.push(contactMat);
        const contactShadow = new THREE.Mesh(contactGeo, contactMat);
        contactShadow.rotation.x = -Math.PI / 2;
        contactShadow.position.y = 0.045;
        plinthGroup.add(contactShadow);
        rootGroup.add(plinthGroup);
        // =====================================================================
        // MODE 1: QUANTUM CORE — Composite 10-Part Kinetic Astrolabe Sculpture
        // =====================================================================
        const quantumGroup = new THREE.Group();
        quantumGroup.position.y = 0.12;
        // 1. Central Crystalline Core + Precision Equatorial Collar
        const coreAssembly = new THREE.Group();
        const innerOctGeo = new THREE.OctahedronGeometry(0.72, 0);
        geometriesToDispose.push(innerOctGeo);
        const innerCore = new THREE.Mesh(innerOctGeo, crystalCoreMat);
        coreAssembly.add(innerCore);
        const innerCageEdges = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.92, 0));
        geometriesToDispose.push(innerCageEdges);
        const cageLineMat = new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 });
        materialsToDispose.push(cageLineMat);
        coreAssembly.add(new THREE.LineSegments(innerCageEdges, cageLineMat));
        // Machined gold equatorial clamp ring
        const coreClampGeo = new THREE.TorusGeometry(0.84, 0.045, 16, 48);
        geometriesToDispose.push(coreClampGeo);
        const coreClamp = new THREE.Mesh(coreClampGeo, goldAccentMat);
        coreClamp.rotation.x = Math.PI / 2;
        coreAssembly.add(coreClamp);
        // Polar spires (top & bottom composite emitters)
        const spireGeo = new THREE.ConeGeometry(0.14, 0.42, 6);
        geometriesToDispose.push(spireGeo);
        const topSpire = new THREE.Mesh(spireGeo, chromeAccentMat);
        topSpire.position.y = 1.06;
        const botSpire = new THREE.Mesh(spireGeo, chromeAccentMat);
        botSpire.rotation.x = Math.PI;
        botSpire.position.y = -1.06;
        coreAssembly.add(topSpire, botSpire);
        quantumGroup.add(coreAssembly);
        // 2. Three Precision Counter-Rotating Gyroscopic Gimbal Rings
        const gimbalOuter = new THREE.Group();
        const outerRingGeo = new THREE.TorusGeometry(1.78, 0.065, 20, 72);
        geometriesToDispose.push(outerRingGeo);
        gimbalOuter.add(new THREE.Mesh(outerRingGeo, brushedTitaniumMat));
        const outerTrimGeo = new THREE.TorusGeometry(1.86, 0.016, 12, 72);
        geometriesToDispose.push(outerTrimGeo);
        gimbalOuter.add(new THREE.Mesh(outerTrimGeo, cyanEnergyMat));
        // 8 machined telemetry lugs around outer gimbal
        const lugGeo = new THREE.BoxGeometry(0.11, 0.22, 0.16);
        geometriesToDispose.push(lugGeo);
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            const lug = new THREE.Mesh(lugGeo, i % 2 === 0 ? chromeAccentMat : goldAccentMat);
            lug.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.78, 0);
            lug.rotation.z = a;
            gimbalOuter.add(lug);
        }
        quantumGroup.add(gimbalOuter);
        const gimbalMid = new THREE.Group();
        const midRingGeo = new THREE.TorusGeometry(1.42, 0.052, 18, 64);
        geometriesToDispose.push(midRingGeo);
        gimbalMid.add(new THREE.Mesh(midRingGeo, brushedTitaniumMat));
        const midGlowGeo = new THREE.TorusGeometry(1.36, 0.014, 12, 64);
        geometriesToDispose.push(midGlowGeo);
        gimbalMid.add(new THREE.Mesh(midGlowGeo, goldAccentMat));
        gimbalMid.rotation.set(Math.PI / 3, 0.35, 0);
        quantumGroup.add(gimbalMid);
        const gimbalInner = new THREE.Group();
        const innerRingGeo = new THREE.TorusGeometry(1.14, 0.036, 16, 56);
        geometriesToDispose.push(innerRingGeo);
        gimbalInner.add(new THREE.Mesh(innerRingGeo, chromeAccentMat));
        gimbalInner.rotation.set(-Math.PI / 4, -0.5, 0.3);
        quantumGroup.add(gimbalInner);
        // 3. 12 Orbiting Sculpted Beveled Hexagonal Data-Blades
        const bladesGroup = new THREE.Group();
        const hexBladeGeo = createHexBladeGeometry();
        geometriesToDispose.push(hexBladeGeo);
        const bladeMeshes = [];
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const radius = 2.28;
            const blade = new THREE.Mesh(hexBladeGeo, i % 3 === 0 ? sapphireEnergyMat : i % 3 === 1 ? brushedTitaniumMat : obsidianChassisMat);
            blade.position.set(Math.cos(angle) * radius, Math.sin(angle * 2) * 0.36, Math.sin(angle) * radius);
            blade.lookAt(0, 0, 0);
            blade.userData.baseAngle = angle;
            blade.userData.radius = radius;
            blade.userData.phase = i * 0.55;
            bladesGroup.add(blade);
            bladeMeshes.push(blade);
        }
        quantumGroup.add(bladesGroup);
        // 4. Orbital Energy Conduits + Travelling Signal Packets
        const orbitCurves = [];
        const packetMeshes = [];
        const packetGeo = new THREE.OctahedronGeometry(0.075, 0);
        geometriesToDispose.push(packetGeo);
        for (let k = 0; k < 2; k++) {
            const pts = [];
            const tilt = k === 0 ? 0.52 : -0.52;
            for (let s = 0; s < 16; s++) {
                const a = (s / 16) * Math.PI * 2;
                const r = 2.02;
                const x = Math.cos(a) * r;
                const z = Math.sin(a) * r;
                const y = Math.sin(a + k * 1.4) * Math.sin(tilt) * 1.35;
                pts.push(new THREE.Vector3(x, y, z));
            }
            const curve = new THREE.CatmullRomCurve3(pts, true);
            orbitCurves.push(curve);
            const tubeGeo = new THREE.TubeGeometry(curve, 72, 0.014, 8, true);
            geometriesToDispose.push(tubeGeo);
            quantumGroup.add(new THREE.Mesh(tubeGeo, k === 0 ? cyanEnergyMat : violetEnergyMat));
            for (let p = 0; p < 2; p++) {
                const pkt = new THREE.Mesh(packetGeo, k === 0 ? cyanEnergyMat : goldAccentMat);
                pkt.userData.curveIndex = k;
                pkt.userData.offset = p * 0.5;
                quantumGroup.add(pkt);
                packetMeshes.push(pkt);
            }
        }
        rootGroup.add(quantumGroup);
        // =====================================================================
        // MODE 2: NEURAL GRAPH — 3D Dijkstra Shortest-Path Geodesic Network
        // =====================================================================
        const graphGroup = new THREE.Group();
        graphGroup.position.y = 0.05;
        const hubCoreGeo = new THREE.IcosahedronGeometry(0.22, 1);
        const hubCollarGeo = new THREE.TorusGeometry(0.31, 0.032, 12, 32);
        geometriesToDispose.push(hubCoreGeo, hubCollarGeo);
        const graphPts = [
            new THREE.Vector3(-2.05, 0.55, 0.55),
            new THREE.Vector3(-0.85, 1.45, -0.45),
            new THREE.Vector3(-0.68, -0.58, 1.15),
            new THREE.Vector3(0.18, 0.28, 0.12),
            new THREE.Vector3(0.85, 1.35, 0.65),
            new THREE.Vector3(0.95, -0.95, -0.68),
            new THREE.Vector3(2.08, 0.35, -0.35),
            new THREE.Vector3(-1.35, -0.95, -0.85),
        ];
        const shortestNodes = new Set([0, 2, 3, 6]);
        const graphEdges = [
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
        const graphHubs = [];
        graphPts.forEach((pt, idx) => {
            const hub = new THREE.Group();
            hub.position.copy(pt);
            const isStart = idx === 0;
            const isEnd = idx === 6;
            const isPath = shortestNodes.has(idx);
            const coreMesh = new THREE.Mesh(hubCoreGeo, isStart ? sapphireEnergyMat : isEnd ? goldAccentMat : isPath ? crystalCoreMat : brushedTitaniumMat);
            const collar = new THREE.Mesh(hubCollarGeo, isPath ? chromeAccentMat : obsidianChassisMat);
            collar.rotation.set(idx * 0.5, idx * 0.4, 0);
            hub.add(coreMesh, collar);
            graphGroup.add(hub);
            graphHubs.push(hub);
        });
        graphEdges.forEach(([a, b, isShortest]) => {
            const curve = new THREE.LineCurve3(graphPts[a], graphPts[b]);
            const tube = new THREE.TubeGeometry(curve, 8, isShortest ? 0.036 : 0.015, 8, false);
            geometriesToDispose.push(tube);
            graphGroup.add(new THREE.Mesh(tube, isShortest ? cyanEnergyMat : strutMat));
        });
        const dijkstraRoute = [graphPts[0], graphPts[2], graphPts[3], graphPts[6]];
        const graphPulses = [0, 1, 2].map((idx) => {
            const m = new THREE.Mesh(packetGeo, idx === 0 ? goldAccentMat : cyanEnergyMat);
            graphGroup.add(m);
            return m;
        });
        rootGroup.add(graphGroup);
        // =====================================================================
        // MODE 3: HYPER-BST — Composite 3D Crystalline Binary Search Tree
        // =====================================================================
        const bstGroup = new THREE.Group();
        const bstDefs = [
            { pos: new THREE.Vector3(0, 1.55, 0), active: true },
            { pos: new THREE.Vector3(-1.32, 0.55, 0.32), parent: 0, active: true },
            { pos: new THREE.Vector3(1.32, 0.55, -0.32), parent: 0 },
            { pos: new THREE.Vector3(-2.05, -0.45, 0.65), parent: 1 },
            { pos: new THREE.Vector3(-0.62, -0.45, 0.05), parent: 1, active: true },
            { pos: new THREE.Vector3(0.62, -0.45, -0.05), parent: 2 },
            { pos: new THREE.Vector3(2.05, -0.45, -0.65), parent: 2 },
            { pos: new THREE.Vector3(-1.05, -1.25, 0.35), parent: 4 },
            { pos: new THREE.Vector3(-0.22, -1.25, -0.25), parent: 4, active: true },
            { pos: new THREE.Vector3(1.55, -1.25, -0.9), parent: 6 },
        ];
        bstDefs.forEach((n, idx) => {
            const nodeGrp = new THREE.Group();
            nodeGrp.position.copy(n.pos);
            const crystal = new THREE.Mesh(hubCoreGeo, idx === 0 ? goldAccentMat : n.active ? crystalCoreMat : brushedTitaniumMat);
            const cradle = new THREE.Mesh(hubCollarGeo, n.active ? chromeAccentMat : obsidianChassisMat);
            cradle.rotation.x = Math.PI / 2;
            nodeGrp.add(crystal, cradle);
            bstGroup.add(nodeGrp);
            if (n.parent !== undefined) {
                const p = bstDefs[n.parent];
                const mid = new THREE.Vector3().addVectors(p.pos, n.pos).multiplyScalar(0.5);
                mid.y += 0.12;
                const curve = new THREE.QuadraticBezierCurve3(p.pos, mid, n.pos);
                const tube = new THREE.TubeGeometry(curve, 16, n.active && p.active ? 0.032 : 0.015, 8, false);
                geometriesToDispose.push(tube);
                bstGroup.add(new THREE.Mesh(tube, n.active && p.active ? cyanEnergyMat : strutMat));
            }
        });
        const bstSearchPath = [bstDefs[0].pos, bstDefs[1].pos, bstDefs[4].pos, bstDefs[8].pos];
        const bstPulse = new THREE.Mesh(packetGeo, goldAccentMat);
        bstGroup.add(bstPulse);
        rootGroup.add(bstGroup);
        // Pre-allocated scratch vector (zero GC inside animation loop)
        const _scratchPos = new THREE.Vector3();
        // Smooth Drag Orbit Controls
        let isDragging = false;
        let lastX = 0;
        let lastY = 0;
        let targetRotY = 0.38;
        let targetRotX = 0.16;
        let curRotY = 0.38;
        let curRotX = 0.16;
        // =====================================================================
        // AMBIENT FLOATING GEOMETRIC SATELLITES & GLOWING CYAN/BLUE PARTICLES
        // =====================================================================
        const satelliteGroup = new THREE.Group();
        const satOctGeo = new THREE.OctahedronGeometry(0.16, 0);
        const satIcoGeo = new THREE.IcosahedronGeometry(0.14, 0);
        geometriesToDispose.push(satOctGeo, satIcoGeo);
        const satSpecs = [
            { pos: [-2.85, 1.35, -0.8], phase: 0.4, speed: 0.75, useCyan: true },
            { pos: [2.9, 1.15, -0.6], phase: 1.9, speed: 0.68, useCyan: false },
            { pos: [-2.4, -0.85, 1.15], phase: 3.1, speed: 0.82, useCyan: false },
            { pos: [2.55, -0.75, 1.05], phase: 4.5, speed: 0.72, useCyan: true },
            { pos: [0.15, 2.25, -1.6], phase: 2.3, speed: 0.62, useCyan: true },
        ];
        const satMeshes = [];
        satSpecs.forEach((spec, idx) => {
            const m = new THREE.Mesh(idx % 2 === 0 ? satOctGeo : satIcoGeo, spec.useCyan ? cyanEnergyMat : sapphireEnergyMat);
            m.position.set(...spec.pos);
            m.userData = { baseY: spec.pos[1], phase: spec.phase, speed: spec.speed };
            satelliteGroup.add(m);
            satMeshes.push(m);
        });
        scene.add(satelliteGroup);
        // Subtle glowing blue & cyan drifting particle field (procedural radial dot texture)
        const pCanvas = document.createElement('canvas');
        pCanvas.width = 64;
        pCanvas.height = 64;
        const pCtx = pCanvas.getContext('2d');
        const pGrad = pCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
        pGrad.addColorStop(0, 'rgba(186, 230, 253, 1)');
        pGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.75)');
        pGrad.addColorStop(1, 'rgba(37, 99, 235, 0)');
        pCtx.fillStyle = pGrad;
        pCtx.fillRect(0, 0, 64, 64);
        const particleTex = new THREE.CanvasTexture(pCanvas);
        particleTex.colorSpace = THREE.SRGBColorSpace;
        const pCount = 96;
        const pPositions = new Float32Array(pCount * 3);
        const pColors = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount; i++) {
            const angle = (i / pCount) * Math.PI * 2 * 3.7;
            const rad = 1.9 + ((i * 19) % 100) * 0.026;
            const y = (((i * 31) % 100) / 100 - 0.5) * 4.4;
            pPositions[i * 3] = Math.cos(angle) * rad;
            pPositions[i * 3 + 1] = y;
            pPositions[i * 3 + 2] = Math.sin(angle) * rad - 0.3;
            const isCyan = i % 2 === 0;
            pColors[i * 3] = isCyan ? 0.22 : 0.38;
            pColors[i * 3 + 1] = isCyan ? 0.82 : 0.65;
            pColors[i * 3 + 2] = isCyan ? 0.98 : 0.98;
        }
        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
        particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
        geometriesToDispose.push(particleGeo);
        const particleMat = new THREE.PointsMaterial({
            size: 0.14,
            map: particleTex,
            vertexColors: true,
            transparent: true,
            opacity: 0.78,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });
        materialsToDispose.push(particleMat);
        const particleField = new THREE.Points(particleGeo, particleMat);
        scene.add(particleField);
        let hoverOffsetX = 0;
        let hoverOffsetY = 0;
        const onPointerDown = (e) => {
            isDragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
            renderer?.domElement.setPointerCapture(e.pointerId);
            if (renderer)
                renderer.domElement.style.cursor = 'grabbing';
        };
        const onPointerMove = (e) => {
            const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
            const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
            hoverOffsetX = nx * 0.22;
            hoverOffsetY = ny * 0.14;
            if (!isDragging)
                return;
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            lastX = e.clientX;
            lastY = e.clientY;
            targetRotY += dx * 0.0085;
            targetRotX = Math.max(-0.75, Math.min(0.75, targetRotX + dy * 0.0065));
        };
        const onPointerUp = () => {
            isDragging = false;
            if (renderer)
                renderer.domElement.style.cursor = 'grab';
        };
        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerup', onPointerUp);
        const syncSize = () => {
            if (!container || !renderer)
                return;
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
        let frameTimer = 0;
        let rafId = 0;
        let elapsed = 0;
        let lastTime = performance.now();
        function scheduleAfterDraw(cb) {
            if (disposed || !renderer)
                return;
            const ctx = renderer.getContext();
            if (typeof ctx.fenceSync === 'function') {
                const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
                ctx.flush();
                const poll = () => {
                    if (disposed) {
                        if (sync)
                            ctx.deleteSync(sync);
                        return;
                    }
                    const state = sync ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS) : ctx.SIGNALED;
                    if (state === ctx.UNSIGNALED) {
                        frameTimer = window.setTimeout(poll, 8);
                    }
                    else {
                        if (sync)
                            ctx.deleteSync(sync);
                        frameTimer = window.setTimeout(cb, 95);
                    }
                };
                frameTimer = window.setTimeout(poll, 8);
            }
            else {
                frameTimer = window.setTimeout(cb, 110);
            }
        }
        const tick = () => {
            if (disposed || !renderer)
                return;
            const now = performance.now();
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;
            if (!reducedMotion) {
                elapsed += dt;
                if (!isDragging) {
                    targetRotY += dt * 0.24;
                }
            }
            curRotY = THREE.MathUtils.damp(curRotY, targetRotY + hoverOffsetX, 5.2, dt);
            curRotX = THREE.MathUtils.damp(curRotX, targetRotX + hoverOffsetY, 5.2, dt);
            rootGroup.rotation.y = curRotY;
            rootGroup.rotation.x = curRotX;
            // Subtle mouse-responsive float for ambient geometric satellites & glowing particles
            satelliteGroup.rotation.y = elapsed * 0.14 + hoverOffsetX * 1.1;
            satelliteGroup.rotation.x = hoverOffsetY * 0.8;
            for (let i = 0; i < satMeshes.length; i++) {
                const sat = satMeshes[i];
                sat.position.y = sat.userData.baseY + Math.sin(elapsed * sat.userData.speed + sat.userData.phase) * 0.24;
                sat.rotation.x = elapsed * 0.5 + sat.userData.phase;
                sat.rotation.y = elapsed * 0.65;
            }
            particleField.rotation.y = -elapsed * 0.06 + hoverOffsetX * 0.6;
            particleField.rotation.x = hoverOffsetY * 0.4;
            const activeMode = modeRef.current;
            quantumGroup.visible = activeMode === 'quantum';
            graphGroup.visible = activeMode === 'graph';
            bstGroup.visible = activeMode === 'bst';
            if (activeMode === 'quantum') {
                coreAssembly.rotation.y = elapsed * 0.72;
                coreAssembly.position.y = Math.sin(elapsed * 1.4) * 0.07;
                gimbalOuter.rotation.z = elapsed * 0.34;
                gimbalOuter.rotation.x = Math.sin(elapsed * 0.45) * 0.22;
                gimbalMid.rotation.y = -elapsed * 0.56;
                gimbalMid.rotation.z = elapsed * 0.28;
                gimbalInner.rotation.x = elapsed * 0.84;
                gimbalInner.rotation.y = elapsed * 0.42;
                for (let i = 0; i < bladeMeshes.length; i++) {
                    const b = bladeMeshes[i];
                    const a = b.userData.baseAngle + elapsed * 0.22;
                    const r = b.userData.radius;
                    b.position.set(Math.cos(a) * r, Math.sin(elapsed * 1.35 + b.userData.phase) * 0.32, Math.sin(a) * r);
                    b.lookAt(0, 0, 0);
                }
                for (let i = 0; i < packetMeshes.length; i++) {
                    const pkt = packetMeshes[i];
                    const curve = orbitCurves[pkt.userData.curveIndex];
                    const t = (elapsed * 0.28 + pkt.userData.offset) % 1;
                    curve.getPointAt(t, _scratchPos);
                    pkt.position.copy(_scratchPos);
                    pkt.rotation.set(elapsed * 2, elapsed * 1.5, 0);
                }
            }
            else if (activeMode === 'graph') {
                for (let i = 0; i < graphHubs.length; i++) {
                    graphHubs[i].children[1].rotation.y = elapsed * 0.8 + i;
                }
                graphPulses.forEach((m, idx) => {
                    const segProg = (elapsed * 0.55 + idx * 0.95) % (dijkstraRoute.length - 1);
                    const segIdx = Math.floor(segProg);
                    const frac = segProg - segIdx;
                    m.position.lerpVectors(dijkstraRoute[segIdx], dijkstraRoute[segIdx + 1], frac);
                    m.rotation.set(elapsed * 2, elapsed * 1.7, 0);
                });
            }
            else {
                const segProg = (elapsed * 0.52) % (bstSearchPath.length - 1);
                const segIdx = Math.floor(segProg);
                const frac = segProg - segIdx;
                bstPulse.position.lerpVectors(bstSearchPath[segIdx], bstSearchPath[segIdx + 1], frac);
                bstPulse.rotation.set(elapsed * 2.2, elapsed * 1.8, 0);
            }
            renderer.render(scene, camera);
            if (isSoftwareGl) {
                scheduleAfterDraw(tick);
            }
            else {
                rafId = requestAnimationFrame(tick);
            }
        };
        rafId = requestAnimationFrame(tick);
        return () => {
            disposed = true;
            cancelAnimationFrame(rafId);
            window.clearTimeout(frameTimer);
            ro.disconnect();
            renderer?.domElement.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            pmrem.dispose();
            envTex.dispose();
            bgTex.dispose();
            bumpTex.dispose();
            dialTex.dispose();
            shadowTex.dispose();
            particleTex.dispose();
            geometriesToDispose.forEach((g) => g.dispose());
            materialsToDispose.forEach((m) => m.dispose());
            renderer?.dispose();
        };
    }, []);
    const currentMeta = MODE_META.find((m) => m.id === mode) ?? MODE_META[0];
    return (<div data-testid="hero-3d-canvas" className="relative cv-surface rounded-xl overflow-hidden flex flex-col h-[410px] sm:h-[450px] lg:h-[480px]">
      {/* Interactive 3D Viewport (100% unobstructed center) */}
      <div className="relative flex-1 bg-[#070A10]">
        {webglReady ? (<div ref={containerRef} className="w-full h-full"/>) : (<div className="w-full h-full flex items-center justify-center p-6 text-center">
            <div className="space-y-2 max-w-xs">
              <p className="font-mono text-xs text-cyan-400 uppercase tracking-wider">3D Viewport Fallback</p>
              <p className="text-sm text-slate-400">
                Interactive WebGL preview unavailable in this browser context. All CodeVerse learning modules and the 200-problem workspace remain active.
              </p>
            </div>
          </div>)}

        {/* Minimal Top-Left Spec Label (Zero center occlusion) */}
        <div className="pointer-events-none absolute top-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-mono">
          <span className="px-2.5 py-1 rounded bg-[#0A0F18]/90 border border-[#23324A] text-cyan-300">
            {currentMeta.metric}
          </span>
          <span className="hidden sm:inline text-slate-400">Drag to orbit 360°</span>
        </div>
      </div>

      {/* Unified Compact Bottom Control Dock */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#0B1019] border-t border-[#1E2736] z-10">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {MODE_META.map((item) => {
            const active = item.id === mode;
            return (<button key={item.id} type="button" onClick={() => setMode(item.id)} className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${active
                    ? 'bg-[#1A263C] text-[#E6EDF3] border border-[#3B82F6]/55'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-[#131B29]'}`}>
                {item.label}
              </button>);
        })}
        </div>
        <span className="hidden sm:inline font-mono text-[11px] text-slate-500 whitespace-nowrap">
          PBR · Three.js
        </span>
      </div>
    </div>);
};
export default Hero3DCanvas;
