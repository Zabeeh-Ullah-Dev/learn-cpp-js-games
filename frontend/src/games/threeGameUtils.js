import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export function detectSoftwareWebGL() {
    if (typeof document === 'undefined')
        return true;
    try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2') || probe.getContext('webgl');
        if (!gl)
            return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    }
    catch {
        return true;
    }
}
export function createStudioRenderer(container, skyHex, fogDensity, ariaLabel) {
    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
    });
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-label', ariaLabel);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(skyHex);
    scene.fog = new THREE.FogExp2(skyHex, fogDensity);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();
    return { renderer, scene, envTarget, isSoftwareGl };
}
/**
 * Paces software WebGL frames using fenceSync + 80ms cooldown so headless
 * SwiftShader never starves input or screenshots; runs full rAF on GPUs.
 */
export function createFrameScheduler(renderer, isSoftwareGl) {
    let disposed = false;
    let frameId = 0;
    const scheduleNext = (cb) => {
        if (disposed)
            return;
        if (!isSoftwareGl) {
            frameId = requestAnimationFrame(cb);
            return;
        }
        const gl = renderer.getContext();
        if (!gl || typeof gl.fenceSync !== 'function') {
            frameId = window.setTimeout(cb, 85);
            return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
            if (disposed) {
                if (sync)
                    gl.deleteSync(sync);
                return;
            }
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
                frameId = window.setTimeout(poll, 6);
            }
            else {
                if (sync)
                    gl.deleteSync(sync);
                frameId = window.setTimeout(cb, 80);
            }
        };
        frameId = window.setTimeout(poll, 6);
    };
    const stop = () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
    };
    return {
        scheduleNext,
        stop,
        isDisposed: () => disposed,
    };
}
export function createContactShadowTexture(color = 'rgba(15, 23, 42, 0.42)') {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
        grad.addColorStop(0, color);
        grad.addColorStop(0.58, 'rgba(15, 23, 42, 0.16)');
        grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
/**
 * Procedural sunlit 3-lane Grand Prix highway asphalt with crisp white/coral curbing
 * and clean lane dashes. Tileable along V for seamless infinite speed scrolling.
 */
export function createHighwayRoadTexture(anisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        // Rich modern slate-graphite asphalt
        ctx.fillStyle = '#253147';
        ctx.fillRect(0, 0, 512, 512);
        // Subtle aggregate micro-grain
        for (let i = 0; i < 1800; i++) {
            const gx = (i * 73) % 512;
            const gy = (i * 139) % 512;
            ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.09)';
            ctx.fillRect(gx, gy, 2, 2);
        }
        // Subtle lane center tire-wear shading
        ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
        for (const laneCenter of [102, 256, 410]) {
            ctx.fillRect(laneCenter - 36, 0, 72, 512);
        }
        // Racing red/white apex curbing on left & right shoulders
        const curbW = 24;
        const stripeH = 64;
        for (let y = 0; y < 512; y += stripeH) {
            const isCoral = (y / stripeH) % 2 === 0;
            ctx.fillStyle = isCoral ? '#F95738' : '#F8FAFC';
            ctx.fillRect(0, y, curbW, stripeH);
            ctx.fillRect(512 - curbW, y, curbW, stripeH);
        }
        // Crisp inner white edge lines
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(curbW + 4, 0, 5, 512);
        ctx.fillRect(512 - curbW - 9, 0, 5, 512);
        // Dashed lane dividers between 3 lanes
        ctx.fillStyle = '#93C5FD';
        for (let y = 16; y < 512; y += 128) {
            ctx.fillRect(176, y, 7, 68);
            ctx.fillRect(329, y, 7, 68);
        }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 14);
    tex.anisotropy = anisotropy;
    return tex;
}
/**
 * Procedural Checkered Finish Banner texture for the 3D Grand Prix gantry.
 */
export function createCheckeredBannerTexture(anisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        const sq = 32;
        for (let y = 0; y < 128; y += sq) {
            for (let x = 0; x < 512; x += sq) {
                const dark = ((x / sq) + (y / sq)) % 2 === 0;
                ctx.fillStyle = dark ? '#0F172A' : '#FFFFFF';
                ctx.fillRect(x, y, sq, sq);
            }
        }
        ctx.fillStyle = '#2563EB';
        ctx.fillRect(0, 0, 512, 10);
        ctx.fillStyle = '#F95738';
        ctx.fillRect(0, 118, 512, 10);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = anisotropy;
    return tex;
}
/**
 * Procedural sunlit striped alpine valley grass texture so peripheral speed is palpable.
 */
export function createMeadowGrassTexture(anisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.fillStyle = '#52B788';
        ctx.fillRect(0, 0, 256, 256);
        ctx.fillStyle = '#40916C';
        for (let y = 0; y < 256; y += 64) {
            ctx.fillRect(0, y, 256, 32);
        }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
        for (let i = 0; i < 400; i++) {
            ctx.fillRect((i * 53) % 256, (i * 97) % 256, 3, 3);
        }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(20, 28);
    tex.anisotropy = anisotropy;
    return tex;
}
/**
 * Procedural sunlit carved sandstone temple flagstone texture with rich contrast and gold inlays.
 */
export function createTempleStoneTexture(anisotropy) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.fillStyle = '#C99E67';
        ctx.fillRect(0, 0, 512, 512);
        const rows = 4;
        const cols = 3;
        const cellW = 512 / cols;
        const cellH = 512 / rows;
        const tones = ['#D6AE78', '#C5985E', '#CFA26A', '#BA8B52'];
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                ctx.fillStyle = tones[(r * 3 + c) % tones.length];
                ctx.fillRect(c * cellW + 5, r * cellH + 5, cellW - 10, cellH - 10);
            }
        }
        // Subtle stone grain
        for (let i = 0; i < 900; i++) {
            ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 245, 225, 0.09)' : 'rgba(72, 42, 16, 0.1)';
            ctx.fillRect((i * 89) % 512, (i * 151) % 512, 3, 3);
        }
        // Deep carved sandstone mortar seams
        ctx.strokeStyle = '#7C532C';
        ctx.lineWidth = 6;
        for (let r = 0; r <= rows; r++) {
            ctx.beginPath();
            ctx.moveTo(0, r * cellH);
            ctx.lineTo(512, r * cellH);
            ctx.stroke();
        }
        for (let c = 0; c <= cols; c++) {
            ctx.beginPath();
            ctx.moveTo(c * cellW, 0);
            ctx.lineTo(c * cellW, 512);
            ctx.stroke();
        }
        // Gleaming gold temple edge inlays & lane guide strips
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(8, 0, 16, 512);
        ctx.fillRect(488, 0, 16, 512);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.6)';
        ctx.fillRect(167, 0, 6, 512);
        ctx.fillRect(339, 0, 6, 512);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 14);
    tex.anisotropy = anisotropy;
    return tex;
}
/**
 * Builds a composite 11-part clearcoat PBR 3D Supercar pivoted at bottom-center (y = 0)
 * facing -Z (down the highway away from the chase camera).
 */
export function buildSupercarRig(bodyColorHex, stripeColorHex, isPlayer, isSoftwareGl) {
    const group = new THREE.Group();
    const geos = [];
    const mats = [];
    const bodyMat = new THREE.MeshPhysicalMaterial({
        color: bodyColorHex,
        roughness: 0.16,
        metalness: 0.22,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
    });
    const stripeMat = new THREE.MeshPhysicalMaterial({
        color: stripeColorHex,
        roughness: 0.2,
        metalness: 0.12,
        clearcoat: 0.85,
    });
    const carbonMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.62,
        metalness: 0.25,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        roughness: 0.08,
        metalness: 0.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
    });
    const tireMat = new THREE.MeshStandardMaterial({
        color: 0x111827,
        roughness: 0.88,
        metalness: 0.04,
    });
    const rimMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.24,
        metalness: 0.82,
    });
    const headlightMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xe0f2fe,
        emissiveIntensity: 1.2,
        roughness: 0.15,
    });
    const taillightMat = new THREE.MeshStandardMaterial({
        color: isPlayer ? 0xf95738 : 0xef4444,
        emissive: isPlayer ? 0xf95738 : 0xdc2626,
        emissiveIntensity: 1.4,
        roughness: 0.2,
    });
    mats.push(bodyMat, stripeMat, carbonMat, glassMat, tireMat, rimMat, headlightMat, taillightMat);
    // 1. Sculpted beveled aerodynamic lower chassis
    const hullGeo = new THREE.BoxGeometry(1.76, 0.44, 3.85);
    geos.push(hullGeo);
    const hull = new THREE.Mesh(hullGeo, bodyMat);
    hull.position.set(0, 0.5, 0);
    hull.castShadow = !isSoftwareGl;
    hull.receiveShadow = !isSoftwareGl;
    group.add(hull);
    // 2. Tapered front nose wedge
    const noseGeo = new THREE.BoxGeometry(1.62, 0.26, 0.85);
    geos.push(noseGeo);
    const nose = new THREE.Mesh(noseGeo, bodyMat);
    nose.position.set(0, 0.41, -2.02);
    nose.rotation.x = 0.16;
    nose.castShadow = !isSoftwareGl;
    group.add(nose);
    // 3. Carbon front splitter & side skirts
    const splitterGeo = new THREE.BoxGeometry(1.84, 0.08, 4.08);
    geos.push(splitterGeo);
    const splitter = new THREE.Mesh(splitterGeo, carbonMat);
    splitter.position.set(0, 0.24, -0.05);
    group.add(splitter);
    // 4. Racing center stripe
    const stripeGeo = new THREE.BoxGeometry(0.36, 0.04, 3.8);
    geos.push(stripeGeo);
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.set(0, 0.725, -0.04);
    group.add(stripe);
    // 5. Aerodynamic teardrop cabin canopy
    const cabinGeo = new THREE.BoxGeometry(1.32, 0.42, 1.78);
    geos.push(cabinGeo);
    const cabin = new THREE.Mesh(cabinGeo, glassMat);
    cabin.position.set(0, 0.88, 0.16);
    cabin.castShadow = !isSoftwareGl;
    group.add(cabin);
    // Roof cap
    const roofGeo = new THREE.BoxGeometry(1.18, 0.08, 1.12);
    geos.push(roofGeo);
    const roof = new THREE.Mesh(roofGeo, bodyMat);
    roof.position.set(0, 1.1, 0.2);
    group.add(roof);
    // 6. Elevated rear GT wing spoiler + dual struts
    const wingGeo = new THREE.BoxGeometry(1.86, 0.07, 0.34);
    const strutGeo = new THREE.BoxGeometry(0.08, 0.34, 0.18);
    geos.push(wingGeo, strutGeo);
    const wing = new THREE.Mesh(wingGeo, isPlayer ? stripeMat : carbonMat);
    wing.position.set(0, 1.02, 1.66);
    wing.rotation.x = 0.12;
    wing.castShadow = !isSoftwareGl;
    group.add(wing);
    for (const sx of [-0.55, 0.55]) {
        const strut = new THREE.Mesh(strutGeo, carbonMat);
        strut.position.set(sx, 0.84, 1.64);
        group.add(strut);
    }
    // 7. LED headlights & rear taillight bar
    const headGeo = new THREE.BoxGeometry(0.38, 0.1, 0.08);
    const tailGeo = new THREE.BoxGeometry(1.56, 0.11, 0.08);
    geos.push(headGeo, tailGeo);
    for (const hx of [-0.56, 0.56]) {
        const hl = new THREE.Mesh(headGeo, headlightMat);
        hl.position.set(hx, 0.5, -2.35);
        group.add(hl);
    }
    const tailBar = new THREE.Mesh(tailGeo, taillightMat);
    tailBar.position.set(0, 0.58, 1.93);
    group.add(tailBar);
    // 8. Dual chrome exhaust pipes
    const exhaustGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.24, 14);
    exhaustGeo.rotateX(Math.PI / 2);
    geos.push(exhaustGeo);
    for (const ex of [-0.42, 0.42]) {
        const exMesh = new THREE.Mesh(exhaustGeo, rimMat);
        exMesh.position.set(ex, 0.34, 1.95);
        group.add(exMesh);
    }
    // 9. Four spinning tires with alloy rims
    const tireGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.28, 18);
    tireGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.3, 12);
    hubGeo.rotateZ(Math.PI / 2);
    geos.push(tireGeo, hubGeo);
    const wheels = [];
    const wheelCoords = [
        [-0.86, -1.24],
        [0.86, -1.24],
        [-0.86, 1.18],
        [0.86, 1.18],
    ];
    for (const [wx, wz] of wheelCoords) {
        const wheel = new THREE.Mesh(tireGeo, tireMat);
        wheel.position.set(wx, 0.34, wz);
        const hub = new THREE.Mesh(hubGeo, rimMat);
        wheel.add(hub);
        group.add(wheel);
        wheels.push(wheel);
    }
    // 10. Twin 3D Dual-Layer Nitro Flame Cones for player car
    let flameLeft;
    let flameRight;
    if (isPlayer) {
        const outerFlameGeo = new THREE.ConeGeometry(0.26, 2.15, 14);
        outerFlameGeo.rotateX(Math.PI / 2);
        outerFlameGeo.translate(0, 0, 1.08);
        const innerFlameGeo = new THREE.ConeGeometry(0.14, 1.45, 12);
        innerFlameGeo.rotateX(Math.PI / 2);
        innerFlameGeo.translate(0, 0, 0.72);
        geos.push(outerFlameGeo, innerFlameGeo);
        const outerFlameMat = new THREE.MeshBasicMaterial({
            color: 0x0ea5e9,
            transparent: true,
            opacity: 0.92,
        });
        const innerFlameMat = new THREE.MeshBasicMaterial({
            color: 0xfef08a,
            transparent: true,
            opacity: 0.98,
        });
        mats.push(outerFlameMat, innerFlameMat);
        flameLeft = new THREE.Mesh(outerFlameGeo, outerFlameMat);
        flameLeft.add(new THREE.Mesh(innerFlameGeo, innerFlameMat));
        flameLeft.position.set(-0.42, 0.36, 2.04);
        flameLeft.visible = false;
        group.add(flameLeft);
        flameRight = new THREE.Mesh(outerFlameGeo, outerFlameMat);
        flameRight.add(new THREE.Mesh(innerFlameGeo, innerFlameMat));
        flameRight.position.set(0.42, 0.36, 2.04);
        flameRight.visible = false;
        group.add(flameRight);
    }
    return {
        group,
        wheels,
        flameLeft,
        flameRight,
        taillightMat,
        dispose: () => {
            geos.forEach((g) => g.dispose());
            mats.forEach((m) => m.dispose());
        },
    };
}
/**
 * Builds an articulated 10-part 3D Temple Explorer runner pivoted at bottom-center (y = 0)
 * facing -Z down the sunlit temple causeway.
 */
export function buildRunnerCharacterRig(isSoftwareGl) {
    const root = new THREE.Group();
    const bodyGroup = new THREE.Group();
    root.add(bodyGroup);
    const geos = [];
    const mats = [];
    const tunicMat = new THREE.MeshPhysicalMaterial({
        color: 0x2563eb,
        roughness: 0.28,
        metalness: 0.1,
        clearcoat: 0.6,
    });
    const scarfMat = new THREE.MeshStandardMaterial({
        color: 0xf95738,
        roughness: 0.45,
        metalness: 0.08,
    });
    const ceramicHelmetMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.14,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
    });
    const visorMat = new THREE.MeshPhysicalMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.65,
        roughness: 0.1,
        metalness: 0.3,
        clearcoat: 1.0,
    });
    const trouserMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        roughness: 0.72,
        metalness: 0.08,
    });
    const bootMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.35,
        metalness: 0.25,
    });
    const packMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        roughness: 0.55,
        metalness: 0.2,
    });
    const dashMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
    });
    mats.push(tunicMat, scarfMat, ceramicHelmetMat, visorMat, trouserMat, bootMat, packMat, dashMat);
    // Torso
    const torsoGeo = new THREE.BoxGeometry(0.56, 0.74, 0.36);
    geos.push(torsoGeo);
    const torso = new THREE.Mesh(torsoGeo, tunicMat);
    torso.position.set(0, 1.18, 0);
    torso.castShadow = !isSoftwareGl;
    bodyGroup.add(torso);
    // Coral explorer sash & flowing scarf tail
    const sashGeo = new THREE.BoxGeometry(0.6, 0.14, 0.4);
    const scarfTailGeo = new THREE.BoxGeometry(0.24, 0.38, 0.08);
    geos.push(sashGeo, scarfTailGeo);
    const sash = new THREE.Mesh(sashGeo, scarfMat);
    sash.position.set(0, 1.48, 0);
    bodyGroup.add(sash);
    const scarfTail = new THREE.Mesh(scarfTailGeo, scarfMat);
    scarfTail.position.set(0.14, 1.32, 0.28);
    scarfTail.rotation.x = 0.42;
    bodyGroup.add(scarfTail);
    // Rune crystal backpack
    const packGeo = new THREE.BoxGeometry(0.38, 0.44, 0.22);
    const crystalGeo = new THREE.OctahedronGeometry(0.12, 0);
    geos.push(packGeo, crystalGeo);
    const pack = new THREE.Mesh(packGeo, packMat);
    pack.position.set(0, 1.2, 0.26);
    pack.castShadow = !isSoftwareGl;
    bodyGroup.add(pack);
    const crystal = new THREE.Mesh(crystalGeo, visorMat);
    crystal.position.set(0, 1.24, 0.4);
    bodyGroup.add(crystal);
    // Sculpted helmet & glowing visor
    const headGeo = new THREE.SphereGeometry(0.27, 20, 20);
    const visorGeo = new THREE.BoxGeometry(0.38, 0.14, 0.22);
    geos.push(headGeo, visorGeo);
    const head = new THREE.Mesh(headGeo, ceramicHelmetMat);
    head.position.set(0, 1.78, 0);
    head.castShadow = !isSoftwareGl;
    bodyGroup.add(head);
    const visor = new THREE.Mesh(visorGeo, visorMat);
    visor.position.set(0, 1.79, -0.18);
    bodyGroup.add(visor);
    // Articulated Arms pivoted at shoulders
    const armGeo = new THREE.CapsuleGeometry(0.095, 0.44, 6, 12);
    geos.push(armGeo);
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.39, 1.46, 0);
    const leftArmMesh = new THREE.Mesh(armGeo, ceramicHelmetMat);
    leftArmMesh.position.set(0, -0.24, 0);
    leftArmMesh.castShadow = !isSoftwareGl;
    leftArm.add(leftArmMesh);
    bodyGroup.add(leftArm);
    const rightArm = new THREE.Group();
    rightArm.position.set(0.39, 1.46, 0);
    const rightArmMesh = new THREE.Mesh(armGeo, ceramicHelmetMat);
    rightArmMesh.position.set(0, -0.24, 0);
    rightArmMesh.castShadow = !isSoftwareGl;
    rightArm.add(rightArmMesh);
    bodyGroup.add(rightArm);
    // Articulated Legs pivoted at hips with golden boots
    const legGeo = new THREE.CapsuleGeometry(0.11, 0.52, 6, 12);
    const bootGeo = new THREE.BoxGeometry(0.22, 0.18, 0.34);
    geos.push(legGeo, bootGeo);
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.16, 0.82, 0);
    const leftLegMesh = new THREE.Mesh(legGeo, trouserMat);
    leftLegMesh.position.set(0, -0.34, 0);
    leftLegMesh.castShadow = !isSoftwareGl;
    const leftBoot = new THREE.Mesh(bootGeo, bootMat);
    leftBoot.position.set(0, -0.72, -0.04);
    leftLeg.add(leftLegMesh, leftBoot);
    bodyGroup.add(leftLeg);
    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.16, 0.82, 0);
    const rightLegMesh = new THREE.Mesh(legGeo, trouserMat);
    rightLegMesh.position.set(0, -0.34, 0);
    rightLegMesh.castShadow = !isSoftwareGl;
    const rightBoot = new THREE.Mesh(bootGeo, bootMat);
    rightBoot.position.set(0, -0.72, -0.04);
    rightLeg.add(rightLegMesh, rightBoot);
    bodyGroup.add(rightLeg);
    // 3D Energy Dash Ring (shown during Dash)
    const dashGeo = new THREE.TorusGeometry(0.88, 0.08, 12, 32);
    geos.push(dashGeo);
    const dashRing = new THREE.Mesh(dashGeo, dashMat);
    dashRing.position.set(0, 1.15, -0.15);
    dashRing.visible = false;
    bodyGroup.add(dashRing);
    return {
        root,
        bodyGroup,
        leftArm,
        rightArm,
        leftLeg,
        rightLeg,
        dashRing,
        dispose: () => {
            geos.forEach((g) => g.dispose());
            mats.forEach((m) => m.dispose());
        },
    };
}
