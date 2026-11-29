import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, ChevronLeft, ChevronRight, Flame, Pause, Play, RotateCcw, Shield, Sparkles, Volume2, VolumeX, } from 'lucide-react';
import { computeRunnerScoreGain, getChallengesFor, validateOneLineCode, } from '../../games/codingGameChallenges';
import { RUNNER_LANE_WIDTH, checkRelicPickup, clampLane, computeJumpArcY, laneToWorldX, resolveTempleHazard, shuffleQuickChips, } from '../../games/gameSimulation';
import { buildRunnerCharacterRig, createContactShadowTexture, createFrameScheduler, createStudioRenderer, createTempleStoneTexture, } from '../../games/threeGameUtils';
import { isSoundMuted, playCrash, playNitro, playTick, setSoundMuted, } from '../../utils/sound';
const RELIC_POOL_SIZE = 7;
const PARTICLE_POOL_SIZE = 64;
const HAZARD_SPAWN_Z = -84;
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
function hazardActionLabel(kind) {
    if (kind === 'chasm')
        return 'JUMP CHASM';
    if (kind === 'arch')
        return 'SLIDE ARCH';
    return 'DASH RUNE GATE';
}
function pickNextHazardKind(idx) {
    const kinds = ['chasm', 'arch', 'gate'];
    return kinds[idx % kinds.length];
}
export const CipherRunnerGame = ({ bestScore, onScoreUpdate, onExit, autoStart = false, }) => {
    const [gameState, setGameState] = useState('title');
    const [language, setLanguage] = useState('javascript');
    const [tier, setTier] = useState('beginner');
    const [muted, setMuted] = useState(isSoundMuted());
    const [score, setScore] = useState(0);
    const [distanceM, setDistanceM] = useState(0);
    const [lives, setLives] = useState(3);
    const [streak, setStreak] = useState(0);
    const [relics, setRelics] = useState(0);
    const [activeHazardKind, setActiveHazardKind] = useState('chasm');
    const [hazardClearedUi, setHazardClearedUi] = useState(false);
    const [challengeIdx, setChallengeIdx] = useState(0);
    const [codeInput, setCodeInput] = useState('');
    const [feedback, setFeedback] = useState(null);
    const mountRef = useRef(null);
    const inputRef = useRef(null);
    const gameStateRef = useRef('title');
    const onScoreUpdateRef = useRef(onScoreUpdate);
    onScoreUpdateRef.current = onScoreUpdate;
    const challenges = useMemo(() => getChallengesFor(language, tier), [language, tier]);
    const activeChallenge = challenges[challengeIdx % challenges.length] ?? getChallengesFor('javascript', 'beginner')[0];
    const displayChips = useMemo(() => shuffleQuickChips(activeChallenge.quickChips, challengeIdx + 7), [activeChallenge.quickChips, challengeIdx]);
    const simRef = useRef({
        lane: 1,
        visualX: 0,
        runDistancePhase: 0,
        speedMps: 15.5,
        distance: 0,
        score: 0,
        lives: 3,
        streak: 0,
        relics: 0,
        actionAnim: 'run',
        actionTimer: 0,
        actionDuration: 0.9,
        invulnTimer: 0,
        hitstopTimer: 0,
        trauma: 0,
        hazardSeq: 1,
        hazardKind: 'chasm',
        hazardZ: -64,
        hazardCleared: false,
        hazardHit: false,
        relicCooldown: 0.85,
        hudAccum: 0,
        resetRequested: false,
        pendingBursts: [],
    });
    useEffect(() => {
        gameStateRef.current = gameState;
        document.body.dataset.state = gameState;
        return () => {
            delete document.body.dataset.state;
        };
    }, [gameState]);
    const queueBurst = useCallback((x, y, z, count, color) => {
        simRef.current.pendingBursts.push({ x, y, z, count, color });
    }, []);
    const startRun = useCallback(() => {
        const sim = simRef.current;
        sim.lane = 1;
        sim.visualX = 0;
        sim.runDistancePhase = 0;
        sim.speedMps = 14.5;
        sim.distance = 0;
        sim.score = 0;
        sim.lives = 3;
        sim.streak = 0;
        sim.relics = 0;
        sim.actionAnim = 'run';
        sim.actionTimer = 0;
        sim.actionDuration = 0.92;
        sim.invulnTimer = 0;
        sim.hitstopTimer = 0;
        sim.trauma = 0;
        sim.hazardSeq = 1;
        sim.hazardKind = 'chasm';
        sim.hazardZ = -34;
        sim.hazardCleared = false;
        sim.hazardHit = false;
        sim.relicCooldown = 0.7;
        sim.hudAccum = 0;
        sim.resetRequested = true;
        sim.pendingBursts = [];
        setScore(0);
        setDistanceM(0);
        setLives(3);
        setStreak(0);
        setRelics(0);
        setActiveHazardKind('chasm');
        setHazardClearedUi(false);
        setChallengeIdx(0);
        setCodeInput('');
        setFeedback(null);
        gameStateRef.current = 'playing';
        document.body.dataset.state = 'playing';
        setGameState('playing');
        playTick();
        setTimeout(() => inputRef.current?.focus(), 40);
    }, []);
    useEffect(() => {
        if (autoStart)
            startRun();
    }, [autoStart, startRun]);
    const moveLane = useCallback((delta) => {
        if (gameStateRef.current !== 'playing')
            return;
        const next = clampLane(simRef.current.lane + delta);
        if (next !== simRef.current.lane) {
            simRef.current.lane = next;
            playTick();
        }
    }, []);
    const submitCode = useCallback((rawCode) => {
        if (gameStateRef.current !== 'playing')
            return;
        const valid = validateOneLineCode(rawCode, activeChallenge);
        const sim = simRef.current;
        if (valid) {
            sim.streak += 1;
            const kind = sim.hazardKind;
            sim.hazardCleared = true;
            sim.actionAnim = kind === 'chasm' ? 'jump' : kind === 'arch' ? 'slide' : 'dash';
            sim.actionDuration = 0.95;
            sim.actionTimer = sim.actionDuration;
            const pts = computeRunnerScoreGain(sim.streak, true);
            sim.score += pts;
            sim.speedMps = Math.min(24.5, sim.speedMps + 0.45);
            sim.trauma = Math.min(0.4, sim.trauma + 0.14);
            setScore(Math.round(sim.score));
            setStreak(sim.streak);
            setHazardClearedUi(true);
            setFeedback({
                ok: true,
                text: `${hazardActionLabel(kind)} CLEARED +${pts} pts · ${activeChallenge.conceptNote}`,
            });
            setCodeInput('');
            setChallengeIdx((i) => i + 1);
            playNitro();
            queueBurst(sim.visualX, 1.3, 0, 18, 0xf59e0b);
            queueBurst(sim.visualX, 1.4, -0.4, 10, 0x38bdf8);
        }
        else {
            sim.streak = 0;
            sim.trauma = Math.min(0.65, sim.trauma + 0.3);
            setStreak(0);
            setFeedback({
                ok: false,
                text: `Rune rejected — try: ${activeChallenge.exampleAnswer}`,
            });
            playCrash();
            queueBurst(sim.visualX, 1.2, 0, 12, 0xf95738);
        }
        inputRef.current?.focus();
    }, [activeChallenge, queueBurst]);
    useEffect(() => {
        const onKeyDown = (e) => {
            const state = gameStateRef.current;
            const focused = document.activeElement === inputRef.current;
            if (state === 'title' && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                startRun();
                return;
            }
            if (e.key === 'Escape' || (!focused && (e.key === 'p' || e.key === 'P'))) {
                if (state === 'playing') {
                    e.preventDefault();
                    setGameState('paused');
                }
                else if (state === 'paused') {
                    e.preventDefault();
                    setGameState('playing');
                }
                return;
            }
            if (!focused && (e.key === 'm' || e.key === 'M')) {
                const next = !isSoundMuted();
                setMuted(next);
                setSoundMuted(next);
                return;
            }
            if (state !== 'playing')
                return;
            if (e.key === 'ArrowLeft' && (!focused || codeInput.length === 0)) {
                e.preventDefault();
                moveLane(-1);
            }
            else if (e.key === 'ArrowRight' && (!focused || codeInput.length === 0)) {
                e.preventDefault();
                moveLane(1);
            }
            else if (!focused && (e.key === 'a' || e.key === 'A')) {
                moveLane(-1);
            }
            else if (!focused && (e.key === 'd' || e.key === 'D')) {
                moveLane(1);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [codeInput.length, moveLane, startRun]);
    // Mount Three.js 3D Golden Temple Causeway ONCE
    useEffect(() => {
        const container = mountRef.current;
        if (!container)
            return;
        let bundle;
        try {
            bundle = createStudioRenderer(container, 0xf5c88c, 0.0068, 'Cipher Runner 3D WebGL temple causeway');
        }
        catch {
            return;
        }
        const { renderer, scene, envTarget, isSoftwareGl } = bundle;
        const width = Math.max(container.clientWidth, 320);
        const height = Math.max(container.clientHeight, 320);
        const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 200);
        camera.position.set(0, 4.1, 7.6);
        camera.lookAt(0, 1.35, -14);
        // Calibrated Warm Golden-Hour Canyon Lighting (rich sandstone contrast, zero washout)
        const hemi = new THREE.HemisphereLight(0xfef3c7, 0x7c431f, 0.85);
        scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xffe9b5, 1.6);
        sun.position.set(16, 22, 10);
        if (!isSoftwareGl) {
            sun.castShadow = true;
            sun.shadow.mapSize.set(1024, 1024);
            sun.shadow.camera.near = 2;
            sun.shadow.camera.far = 70;
            sun.shadow.camera.left = -15;
            sun.shadow.camera.right = 15;
            sun.shadow.camera.top = 18;
            sun.shadow.camera.bottom = -26;
            sun.shadow.bias = -0.0005;
            sun.shadow.normalBias = 0.02;
        }
        scene.add(sun);
        const coolBounce = new THREE.DirectionalLight(0x34d399, 0.52);
        coolBounce.position.set(-14, 7, -14);
        scene.add(coolBounce);
        const geometries = [];
        const materials = [];
        const textures = [];
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const stoneTex = createTempleStoneTexture(maxAniso);
        const shadowTex = createContactShadowTexture('rgba(46, 22, 8, 0.55)');
        textures.push(stoneTex, shadowTex);
        // 1. Deep Sunlit Terracotta Canyon Valley Floor
        const canyonGeo = new THREE.PlaneGeometry(240, 240);
        const canyonMat = new THREE.MeshStandardMaterial({
            color: 0xb97442,
            roughness: 0.94,
            metalness: 0.0,
        });
        geometries.push(canyonGeo);
        materials.push(canyonMat);
        const canyonFloor = new THREE.Mesh(canyonGeo, canyonMat);
        canyonFloor.rotation.x = -Math.PI / 2;
        canyonFloor.position.set(0, -6.8, -68);
        scene.add(canyonFloor);
        // 2. Elevated Carved-Sandstone Temple Causeway
        const bridgeW = 8.4;
        const bridgeLen = 195;
        const bridgeGeo = new THREE.BoxGeometry(bridgeW, 1.4, bridgeLen);
        const bridgeTopMat = new THREE.MeshStandardMaterial({
            map: stoneTex,
            color: 0xffffff,
            roughness: 0.78,
            metalness: 0.05,
        });
        const stoneSideMat = new THREE.MeshStandardMaterial({
            color: 0x9c6e42,
            roughness: 0.85,
            metalness: 0.05,
        });
        geometries.push(bridgeGeo);
        materials.push(bridgeTopMat, stoneSideMat);
        const bridge = new THREE.Mesh(bridgeGeo, [
            stoneSideMat,
            stoneSideMat,
            bridgeTopMat,
            stoneSideMat,
            stoneSideMat,
            stoneSideMat,
        ]);
        bridge.position.set(0, -0.7, -70);
        bridge.receiveShadow = !isSoftwareGl;
        scene.add(bridge);
        // Sculpted Gold & Stone Side Balustrades
        const curbGeo = new THREE.BoxGeometry(0.45, 0.55, bridgeLen);
        const goldMat = new THREE.MeshPhysicalMaterial({
            color: 0xf59e0b,
            roughness: 0.22,
            metalness: 0.72,
            clearcoat: 0.9,
        });
        geometries.push(curbGeo);
        materials.push(goldMat);
        for (const side of [-1, 1]) {
            const curb = new THREE.Mesh(curbGeo, stoneSideMat);
            curb.position.set(side * (bridgeW * 0.5 + 0.2), 0.275, -70);
            scene.add(curb);
        }
        // 3. Scrolling Instanced 3D Temple Torch Obelisk Pillars
        const pillarCount = 26;
        const pillarSpacing = 14;
        const obeliskGeo = new THREE.BoxGeometry(0.95, 4.8, 0.95);
        obeliskGeo.translate(0, 2.4, 0);
        const brazierGeo = new THREE.OctahedronGeometry(0.46, 0);
        brazierGeo.translate(0, 5.4, 0);
        const obeliskMat = new THREE.MeshStandardMaterial({
            color: 0xb08250,
            roughness: 0.78,
            metalness: 0.08,
        });
        const flameCrystalMat = new THREE.MeshStandardMaterial({
            color: 0x10b981,
            emissive: 0x059669,
            emissiveIntensity: 1.2,
            roughness: 0.15,
        });
        geometries.push(obeliskGeo, brazierGeo);
        materials.push(obeliskMat, flameCrystalMat);
        const obeliskInst = new THREE.InstancedMesh(obeliskGeo, obeliskMat, pillarCount);
        const brazierInst = new THREE.InstancedMesh(brazierGeo, flameCrystalMat, pillarCount);
        obeliskInst.frustumCulled = false;
        brazierInst.frustumCulled = false;
        scene.add(obeliskInst, brazierInst);
        const pillarData = [];
        for (let i = 0; i < pillarCount; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            const row = Math.floor(i / 2);
            pillarData.push({
                x: side * (bridgeW * 0.5 + 0.95),
                z: 6 - row * pillarSpacing,
            });
        }
        // 4. Distant Sculpted 3D Terracotta Pyramids & Golden Sun Disc
        const pyramidGeo = new THREE.ConeGeometry(18, 26, 4);
        const pyramidMat = new THREE.MeshStandardMaterial({
            color: 0x9f5d32,
            roughness: 0.86,
            flatShading: true,
        });
        geometries.push(pyramidGeo);
        materials.push(pyramidMat);
        const landmarks = [
            [-36, -108, 1.35],
            [38, -118, 1.55],
            [-58, -74, 0.95],
            [56, -72, 1.05],
        ];
        for (const [lx, lz, sc] of landmarks) {
            const pyr = new THREE.Mesh(pyramidGeo, pyramidMat);
            pyr.position.set(lx, 12 * sc - 7, lz);
            pyr.rotation.y = Math.PI / 4;
            pyr.scale.setScalar(sc);
            scene.add(pyr);
        }
        // 5. Three Distinct Grounded 3D Temple Obstacle Groups
        // (A) Chasm Breach
        const chasmGroup = new THREE.Group();
        const chasmVoidGeo = new THREE.BoxGeometry(bridgeW - 0.1, 0.14, 3.6);
        const chasmEdgeGeo = new THREE.BoxGeometry(bridgeW, 0.24, 0.36);
        const chasmVoidMat = new THREE.MeshBasicMaterial({ color: 0x1e1320 });
        const chasmGlowMat = new THREE.MeshStandardMaterial({
            color: 0xf95738,
            emissive: 0xf95738,
            emissiveIntensity: 0.85,
            roughness: 0.25,
        });
        geometries.push(chasmVoidGeo, chasmEdgeGeo);
        materials.push(chasmVoidMat, chasmGlowMat);
        const chasmVoid = new THREE.Mesh(chasmVoidGeo, chasmVoidMat);
        chasmVoid.position.y = 0.03;
        const chasmFront = new THREE.Mesh(chasmEdgeGeo, chasmGlowMat);
        chasmFront.position.set(0, 0.12, 1.85);
        const chasmBack = new THREE.Mesh(chasmEdgeGeo, chasmGlowMat);
        chasmBack.position.set(0, 0.12, -1.85);
        chasmGroup.add(chasmVoid, chasmFront, chasmBack);
        scene.add(chasmGroup);
        // (B) Stone Lintel Arch (solid jambs flush on causeway + low overhead beam for SLIDE)
        const archGroup = new THREE.Group();
        const jambGeo = new THREE.BoxGeometry(0.95, 3.8, 1.15);
        const lintelGeo = new THREE.BoxGeometry(bridgeW + 1.1, 1.45, 1.3);
        const lintelTrimGeo = new THREE.BoxGeometry(bridgeW + 0.9, 0.2, 1.38);
        const archStoneMat = new THREE.MeshStandardMaterial({
            color: 0xb89668,
            roughness: 0.82,
        });
        const archTrimMat = new THREE.MeshStandardMaterial({
            color: 0xf59e0b,
            emissive: 0xd97706,
            emissiveIntensity: 0.55,
            roughness: 0.25,
        });
        geometries.push(jambGeo, lintelGeo, lintelTrimGeo);
        materials.push(archStoneMat, archTrimMat);
        const aLeft = new THREE.Mesh(jambGeo, archStoneMat);
        aLeft.position.set(-(bridgeW * 0.5 + 0.15), 1.9, 0);
        const aRight = new THREE.Mesh(jambGeo, archStoneMat);
        aRight.position.set(bridgeW * 0.5 + 0.15, 1.9, 0);
        const aBeam = new THREE.Mesh(lintelGeo, archStoneMat);
        aBeam.position.set(0, 2.25, 0);
        aBeam.castShadow = !isSoftwareGl;
        const aTrim = new THREE.Mesh(lintelTrimGeo, archTrimMat);
        aTrim.position.set(0, 1.54, 0);
        archGroup.add(aLeft, aRight, aBeam, aTrim);
        archGroup.visible = false;
        scene.add(archGroup);
        // (C) Sealed 3D Rune Energy Gate (solid jambs + translucent cobalt barrier for DASH)
        const gateGroup = new THREE.Group();
        const gateWallGeo = new THREE.BoxGeometry(bridgeW - 0.4, 3.3, 0.28);
        const gateWallMat = new THREE.MeshPhysicalMaterial({
            color: 0x2563eb,
            emissive: 0x1d4ed8,
            emissiveIntensity: 0.55,
            transparent: true,
            opacity: 0.52,
            roughness: 0.12,
        });
        const runeCoreGeo = new THREE.OctahedronGeometry(0.68, 0);
        const runeCoreMat = new THREE.MeshPhysicalMaterial({
            color: 0x38bdf8,
            emissive: 0x0284c7,
            emissiveIntensity: 0.85,
            roughness: 0.12,
            clearcoat: 1.0,
        });
        geometries.push(gateWallGeo, runeCoreGeo);
        materials.push(gateWallMat, runeCoreMat);
        const gLeft = new THREE.Mesh(jambGeo, archStoneMat);
        gLeft.position.set(-(bridgeW * 0.5 + 0.15), 1.9, 0);
        const gRight = new THREE.Mesh(jambGeo, archStoneMat);
        gRight.position.set(bridgeW * 0.5 + 0.15, 1.9, 0);
        const gWall = new THREE.Mesh(gateWallGeo, gateWallMat);
        gWall.position.set(0, 1.65, 0);
        const gCore = new THREE.Mesh(runeCoreGeo, runeCoreMat);
        gCore.position.set(0, 1.85, 0);
        gateGroup.add(gLeft, gRight, gWall, gCore);
        gateGroup.visible = false;
        scene.add(gateGroup);
        // 6. Hero Articulated 3D Temple Explorer + Soft Contact Shadow
        const runnerRig = buildRunnerCharacterRig(isSoftwareGl);
        scene.add(runnerRig.root);
        const runnerShadowGeo = new THREE.CircleGeometry(0.75, 24);
        const runnerShadowMat = new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.72,
        });
        geometries.push(runnerShadowGeo);
        materials.push(runnerShadowMat);
        const runnerShadow = new THREE.Mesh(runnerShadowGeo, runnerShadowMat);
        runnerShadow.rotation.x = -Math.PI / 2;
        runnerShadow.position.set(0, 0.03, 0);
        scene.add(runnerShadow);
        // 7. Pooled Spinning 3D Golden Relics
        const relicGeo = new THREE.OctahedronGeometry(0.42, 0);
        const relicShadowGeo = new THREE.CircleGeometry(0.46, 16);
        geometries.push(relicGeo, relicShadowGeo);
        const relicEntities = [];
        for (let i = 0; i < RELIC_POOL_SIZE; i++) {
            const mesh = new THREE.Mesh(relicGeo, goldMat);
            mesh.visible = false;
            mesh.castShadow = !isSoftwareGl;
            scene.add(mesh);
            const shadow = new THREE.Mesh(relicShadowGeo, runnerShadowMat);
            shadow.rotation.x = -Math.PI / 2;
            shadow.position.y = 0.03;
            shadow.visible = false;
            scene.add(shadow);
            relicEntities.push({ active: false, lane: i % 3, z: -60, mesh, shadow });
        }
        // 8. Pooled 3D Burst Particles (InstancedMesh)
        const partGeo = new THREE.OctahedronGeometry(0.14, 0);
        const partMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        geometries.push(partGeo);
        materials.push(partMat);
        const partInst = new THREE.InstancedMesh(partGeo, partMat, PARTICLE_POOL_SIZE);
        partInst.frustumCulled = false;
        scene.add(partInst);
        const particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
            active: false,
            x: 0,
            y: -20,
            z: 0,
            vx: 0,
            vy: 0,
            vz: 0,
            life: 0,
            maxLife: 1,
            scale: 0,
            colorHex: 0xf59e0b,
        }));
        const emitParticles = (x, y, z, count, colorHex) => {
            let emitted = 0;
            for (let i = 0; i < particles.length && emitted < count; i++) {
                const p = particles[i];
                if (!p.active) {
                    p.active = true;
                    p.x = x + (Math.random() - 0.5) * 0.7;
                    p.y = y + (Math.random() - 0.3) * 0.5;
                    p.z = z + (Math.random() - 0.5) * 0.7;
                    p.vx = (Math.random() - 0.5) * 6.5;
                    p.vy = 2.5 + Math.random() * 5.0;
                    p.vz = (Math.random() - 0.5) * 5.0;
                    p.life = 0.35 + Math.random() * 0.3;
                    p.maxLife = p.life;
                    p.scale = 0.7 + Math.random() * 0.8;
                    p.colorHex = colorHex;
                    emitted++;
                }
            }
        };
        const seedOpeningRelics = () => {
            for (const r of relicEntities) {
                r.active = false;
                r.mesh.visible = false;
                r.shadow.visible = false;
            }
            const openers = [
                [0, -24],
                [2, -44],
            ];
            openers.forEach(([lane, z], idx) => {
                const r = relicEntities[idx];
                r.active = true;
                r.lane = lane;
                r.z = z;
                r.mesh.visible = true;
                r.shadow.visible = true;
                r.mesh.position.set(laneToWorldX(lane, RUNNER_LANE_WIDTH), 1.05, z);
                r.shadow.position.set(laneToWorldX(lane, RUNNER_LANE_WIDTH), 0.03, z);
            });
        };
        seedOpeningRelics();
        if (!isSoftwareGl) {
            renderer.compile(scene, camera);
        }
        const resizeObserver = new ResizeObserver(() => {
            if (!container)
                return;
            const w = Math.max(container.clientWidth, 240);
            const h = Math.max(container.clientHeight, 260);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
        });
        resizeObserver.observe(container);
        const scheduler = createFrameScheduler(renderer, isSoftwareGl);
        const startMs = performance.now();
        let lastMs = startMs;
        const tick = () => {
            if (scheduler.isDisposed())
                return;
            const nowMs = performance.now();
            const rawDt = Math.min(0.05, Math.max(0.001, (nowMs - lastMs) / 1000));
            lastMs = nowMs;
            const elapsed = (nowMs - startMs) / 1000;
            const sim = simRef.current;
            const state = gameStateRef.current;
            if (sim.resetRequested) {
                sim.resetRequested = false;
                seedOpeningRelics();
                for (const p of particles)
                    p.active = false;
            }
            while (sim.pendingBursts.length > 0) {
                const b = sim.pendingBursts.shift();
                emitParticles(b.x, b.y, b.z, b.count, b.color);
            }
            if (sim.trauma > 0)
                sim.trauma = Math.max(0, sim.trauma - rawDt * 1.7);
            const isFrozen = sim.hitstopTimer > 0;
            if (sim.hitstopTimer > 0)
                sim.hitstopTimer = Math.max(0, sim.hitstopTimer - rawDt);
            const dt = isFrozen ? 0 : rawDt;
            let advanceM = 0;
            if (state === 'playing') {
                advanceM = sim.speedMps * dt;
                sim.distance += advanceM;
                sim.score += dt * 16;
                sim.runDistancePhase += advanceM * 0.78;
                if (sim.invulnTimer > 0)
                    sim.invulnTimer = Math.max(0, sim.invulnTimer - dt);
                if (sim.actionTimer > 0) {
                    sim.actionTimer = Math.max(0, sim.actionTimer - dt);
                    if (sim.actionTimer === 0)
                        sim.actionAnim = 'run';
                }
                const targetX = laneToWorldX(sim.lane, RUNNER_LANE_WIDTH);
                sim.visualX = THREE.MathUtils.damp(sim.visualX, targetX, 12.5, dt);
                // Explorer Articulated Stunt Kinematics
                let jumpY = 0;
                let tiltX = 0.08;
                let scaleY = 1;
                let scaleX = 1;
                if (sim.actionAnim === 'jump') {
                    const progress = 1 - sim.actionTimer / sim.actionDuration;
                    jumpY = computeJumpArcY(progress, 2.55);
                    // Subtle squash-and-stretch on takeoff & landing
                    if (progress < 0.16) {
                        scaleX = 0.88;
                        scaleY = 1.15;
                    }
                    else if (progress > 0.86) {
                        scaleX = 1.16;
                        scaleY = 0.84;
                    }
                    tiltX = 0.2;
                }
                else if (sim.actionAnim === 'slide') {
                    jumpY = -0.35;
                    tiltX = -1.02;
                    scaleY = 0.65;
                }
                else if (sim.actionAnim === 'dash') {
                    tiltX = 0.34;
                }
                runnerRig.root.position.set(sim.visualX, Math.max(0, jumpY), 0);
                runnerRig.bodyGroup.rotation.x = THREE.MathUtils.damp(runnerRig.bodyGroup.rotation.x, tiltX, 12, rawDt);
                runnerRig.bodyGroup.position.y =
                    sim.actionAnim === 'slide' ? -0.45 : Math.abs(Math.sin(sim.runDistancePhase)) * 0.12;
                runnerRig.bodyGroup.scale.x = THREE.MathUtils.damp(runnerRig.bodyGroup.scale.x, scaleX, 14, rawDt);
                runnerRig.bodyGroup.scale.y = THREE.MathUtils.damp(runnerRig.bodyGroup.scale.y, scaleY, 14, rawDt);
                runnerRig.dashRing.visible = sim.actionAnim === 'dash';
                if (runnerRig.dashRing.visible) {
                    runnerRig.dashRing.rotation.z = elapsed * 10;
                }
                runnerRig.root.visible =
                    sim.invulnTimer <= 0 || Math.floor(sim.invulnTimer * 16) % 2 === 0;
                // Gait swing synced to distance traveled
                const swing = sim.actionAnim === 'run' || sim.actionAnim === 'dash' ? Math.sin(sim.runDistancePhase) * 0.85 : 0.25;
                runnerRig.leftLeg.rotation.x = swing;
                runnerRig.rightLeg.rotation.x = -swing;
                runnerRig.leftArm.rotation.x = -swing * 0.8;
                runnerRig.rightArm.rotation.x = swing * 0.8;
                // Contact shadow shrinks as runner jumps higher
                const shadowScale = Math.max(0.4, 1 - jumpY * 0.22);
                runnerShadow.position.set(sim.visualX, 0.03, 0);
                runnerShadow.scale.setScalar(shadowScale);
                // Advance active 3D Temple Hazard
                sim.hazardZ += advanceM * 0.72;
                const resolution = resolveTempleHazard(sim.hazardZ, sim.hazardCleared, sim.hazardHit);
                if (resolution === 'hit') {
                    sim.hazardHit = true;
                    sim.lives -= 1;
                    sim.streak = 0;
                    sim.invulnTimer = 1.25;
                    sim.hitstopTimer = 0.05;
                    sim.trauma = 0.78;
                    setLives(sim.lives);
                    setStreak(0);
                    playCrash();
                    emitParticles(sim.visualX, 1.1, 0, 22, 0xf95738);
                    if (sim.lives <= 0) {
                        const finalScore = Math.round(sim.score);
                        setScore(finalScore);
                        onScoreUpdateRef.current(finalScore);
                        gameStateRef.current = 'gameover';
                        document.body.dataset.state = 'gameover';
                        setGameState('gameover');
                    }
                }
                if (sim.hazardZ > 11) {
                    sim.hazardSeq += 1;
                    const nextKind = pickNextHazardKind(sim.hazardSeq);
                    const wasHit = sim.hazardHit;
                    sim.hazardKind = nextKind;
                    sim.hazardZ = HAZARD_SPAWN_Z;
                    sim.hazardCleared = false;
                    sim.hazardHit = false;
                    setActiveHazardKind(nextKind);
                    setHazardClearedUi(false);
                    if (wasHit) {
                        setChallengeIdx((i) => i + 1);
                        setCodeInput('');
                    }
                }
                // Spawn & collect 3D Golden Relics
                sim.relicCooldown -= dt;
                if (sim.relicCooldown <= 0) {
                    const freeRelic = relicEntities.find((r) => !r.active);
                    if (freeRelic) {
                        freeRelic.active = true;
                        freeRelic.lane = Math.floor(Math.random() * 3);
                        freeRelic.z = -78;
                        freeRelic.mesh.visible = true;
                        freeRelic.shadow.visible = true;
                    }
                    sim.relicCooldown = 1.1;
                }
                for (const r of relicEntities) {
                    if (!r.active)
                        continue;
                    r.z += advanceM * 0.92;
                    const rx = laneToWorldX(r.lane, RUNNER_LANE_WIDTH);
                    r.mesh.position.set(rx, 1.05 + Math.sin(elapsed * 4.5 + r.lane) * 0.16, r.z);
                    r.mesh.rotation.y = elapsed * 2.8;
                    r.shadow.position.set(rx, 0.03, r.z);
                    if (checkRelicPickup(sim.visualX, rx, r.z)) {
                        r.active = false;
                        r.mesh.visible = false;
                        r.shadow.visible = false;
                        sim.relics += 1;
                        sim.score += 50;
                        playTick();
                        emitParticles(rx, 1.1, r.z, 12, 0xf59e0b);
                    }
                    else if (r.z > 9) {
                        r.active = false;
                        r.mesh.visible = false;
                        r.shadow.visible = false;
                    }
                }
                // Smooth Chase Camera with trauma shake
                const shakeAmt = sim.trauma * sim.trauma * 0.36;
                camera.position.x =
                    THREE.MathUtils.damp(camera.position.x, sim.visualX * 0.52, 6.5, rawDt) +
                        (Math.random() - 0.5) * shakeAmt;
                camera.position.y =
                    THREE.MathUtils.damp(camera.position.y, 4.1 + jumpY * 0.25, 5.5, rawDt) +
                        (Math.random() - 0.5) * shakeAmt;
                camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.35, 5.5, rawDt);
                camera.lookAt(sim.visualX * 0.3, 1.45, -14);
                sim.hudAccum += rawDt;
                if (sim.hudAccum >= 0.1) {
                    sim.hudAccum = 0;
                    setScore(Math.round(sim.score));
                    setDistanceM(Math.round(sim.distance));
                    setRelics(sim.relics);
                    setStreak(sim.streak);
                }
            }
            else if (state === 'title') {
                // Diegetic In-World Awakening — Explorer jogging smoothly on sunlit causeway
                advanceM = 8.5 * rawDt;
                sim.runDistancePhase += advanceM * 0.82;
                runnerRig.root.visible = true;
                runnerRig.root.position.set(0, 0, 0);
                runnerRig.bodyGroup.rotation.x = 0.08;
                runnerRig.bodyGroup.scale.set(1, 1, 1);
                runnerRig.dashRing.visible = false;
                const swing = Math.sin(sim.runDistancePhase) * 0.72;
                runnerRig.leftLeg.rotation.x = swing;
                runnerRig.rightLeg.rotation.x = -swing;
                runnerRig.leftArm.rotation.x = -swing * 0.75;
                runnerRig.rightArm.rotation.x = swing * 0.75;
                camera.position.set(Math.sin(elapsed * 0.35) * 1.1 + 2.4, 2.9, 6.2);
                camera.lookAt(-1.2, 1.2, -3.5);
            }
            // Position active 3D Temple Obstacle Mesh & tint green once cleared
            chasmGroup.visible = state === 'playing' && sim.hazardKind === 'chasm';
            archGroup.visible = state === 'playing' && sim.hazardKind === 'arch';
            gateGroup.visible = state === 'playing' && sim.hazardKind === 'gate';
            chasmGroup.position.z = sim.hazardZ;
            archGroup.position.z = sim.hazardZ;
            gateGroup.position.z = sim.hazardZ;
            chasmGlowMat.color.setHex(sim.hazardCleared ? 0x10b981 : 0xf95738);
            chasmGlowMat.emissive.setHex(sim.hazardCleared ? 0x059669 : 0xf95738);
            archTrimMat.color.setHex(sim.hazardCleared ? 0x10b981 : 0xf59e0b);
            gateWallMat.color.setHex(sim.hazardCleared ? 0x10b981 : 0x2563eb);
            gateWallMat.opacity = sim.hazardCleared ? 0.16 : 0.54;
            gCore.rotation.y = elapsed * 2.6;
            gCore.rotation.x = elapsed * 1.4;
            // Scroll sandstone bridge texture & temple pillars
            if (advanceM > 0) {
                stoneTex.offset.y += advanceM * 0.075;
                for (let i = 0; i < pillarCount; i++) {
                    pillarData[i].z += advanceM;
                    if (pillarData[i].z > 12) {
                        pillarData[i].z -= (pillarCount / 2) * pillarSpacing;
                    }
                }
            }
            for (let i = 0; i < pillarCount; i++) {
                const pd = pillarData[i];
                _dummy.position.set(pd.x, 0, pd.z);
                _dummy.rotation.set(0, 0, 0);
                _dummy.scale.setScalar(1);
                _dummy.updateMatrix();
                obeliskInst.setMatrixAt(i, _dummy.matrix);
                _dummy.rotation.set(0, elapsed * 1.8 + i, 0);
                _dummy.updateMatrix();
                brazierInst.setMatrixAt(i, _dummy.matrix);
            }
            obeliskInst.instanceMatrix.needsUpdate = true;
            brazierInst.instanceMatrix.needsUpdate = true;
            // Update 3D Particle Pool
            for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
                const p = particles[i];
                if (!p.active) {
                    _dummy.position.set(0, -50, 0);
                    _dummy.scale.setScalar(0);
                    _dummy.updateMatrix();
                    partInst.setMatrixAt(i, _dummy.matrix);
                    continue;
                }
                p.life -= rawDt;
                if (p.life <= 0) {
                    p.active = false;
                    _dummy.position.set(0, -50, 0);
                    _dummy.scale.setScalar(0);
                    _dummy.updateMatrix();
                    partInst.setMatrixAt(i, _dummy.matrix);
                    continue;
                }
                p.x += p.vx * rawDt;
                p.y += p.vy * rawDt;
                p.z += p.vz * rawDt;
                p.vy -= 13 * rawDt;
                const frac = Math.max(0, p.life / p.maxLife);
                _dummy.position.set(p.x, p.y, p.z);
                _dummy.rotation.set(elapsed * 5 + i, elapsed * 4, 0);
                _dummy.scale.setScalar(p.scale * frac);
                _dummy.updateMatrix();
                partInst.setMatrixAt(i, _dummy.matrix);
                _color.setHex(p.colorHex);
                partInst.setColorAt(i, _color);
            }
            partInst.instanceMatrix.needsUpdate = true;
            if (partInst.instanceColor)
                partInst.instanceColor.needsUpdate = true;
            renderer.render(scene, camera);
            scheduler.scheduleNext(tick);
        };
        tick();
        return () => {
            scheduler.stop();
            resizeObserver.disconnect();
            runnerRig.dispose();
            envTarget.dispose();
            geometries.forEach((g) => g.dispose());
            materials.forEach((m) => m.dispose());
            textures.forEach((t) => t.dispose());
            renderer.dispose();
        };
    }, []);
    return (<div className="space-y-4">
      {/* Compact Game Utility Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onExit} className="btn-3d-obsidian inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs">
            <ArrowLeft className="h-3.5 w-3.5"/>
            All Games
          </button>
          <div>
            <h1 className="font-display text-xl font-semibold tracking-tight text-[#F3F2EC]">
              Cipher Runner 3D
            </h1>
            <p className="text-xs text-[#8D96A3]">
              Temple Run 3D coding adventure · Write 1 line of{' '}
              {language === 'cpp' ? 'C++' : 'JavaScript'} ({tier === 'oop' ? 'OOP' : tier}) to clear obstacles
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button type="button" tabIndex={-1} onClick={(e) => {
            e.currentTarget.blur();
            const next = !muted;
            setMuted(next);
            setSoundMuted(next);
        }} aria-label={muted ? 'Unmute game sound' : 'Mute game sound'} className="btn-3d-obsidian inline-flex h-9 w-9 items-center justify-center rounded-lg">
            {muted ? <VolumeX className="h-4 w-4"/> : <Volume2 className="h-4 w-4"/>}
          </button>
          {gameState === 'playing' && (<button type="button" tabIndex={-1} onClick={(e) => {
                e.currentTarget.blur();
                setGameState('paused');
            }} className="btn-3d-obsidian inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-xs">
              <Pause className="h-3.5 w-3.5"/>
              Pause
            </button>)}
        </div>
      </div>

      {/* Main 3D WebGL Temple Viewport */}
      <div className="card-3d relative overflow-hidden rounded-2xl bg-[#F5C88C]">
        <div ref={mountRef} data-testid="cipher-runner-3d-canvas" className="block h-[420px] w-full sm:h-[470px]"/>

        {/* Solid Opaque Machined Corner HUD (zero backdrop-blur over WebGL) */}
        {gameState === 'playing' && (<div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-4 rounded-xl border border-[#2C333F] border-b-[3px] border-b-[#0A0C0F] bg-[#14171CEB] px-4 py-2 shadow-lg tabular-nums">
              <div aria-label={`Lives remaining: ${lives}`}>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D96A3]">
                  Vitality
                </p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  {[0, 1, 2].map((idx) => (<svg key={idx} viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                      <path d="M12 21s-7-4.5-9.2-8.4C1.2 9.6 2.8 5.8 6.4 5.2c2-.3 3.9.7 5.6 2.5 1.7-1.8 3.6-2.8 5.6-2.5 3.6.6 5.2 4.4 3.6 7.4C19 16.5 12 21 12 21z" fill={idx < lives ? '#FF542E' : '#262C36'} stroke={idx < lives ? '#9E240A' : '#495261'} strokeWidth="1.6"/>
                    </svg>))}
                </div>
              </div>
              <div className="h-7 w-px bg-[#262C36]"/>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D96A3]">
                  Distance
                </p>
                <p className="font-mono text-lg font-semibold leading-tight text-[#F3F2EC]">
                  {distanceM}m
                </p>
              </div>
              <div className="h-7 w-px bg-[#262C36]"/>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D96A3]">
                  Relics
                </p>
                <p className="flex items-center gap-1 font-mono text-lg font-semibold leading-tight text-[#E5B454]">
                  <Sparkles className="h-4 w-4"/>
                  {relics}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-[#2C333F] border-b-[3px] border-b-[#0A0C0F] bg-[#14171CEB] px-4 py-2 shadow-lg tabular-nums">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D96A3]">
                  Streak
                </p>
                <p className="flex items-center gap-1 font-mono text-lg font-semibold leading-tight text-[#FF542E]">
                  <Flame className="h-4 w-4 fill-current"/>
                  {streak}x
                </p>
              </div>
              <div className="h-7 w-px bg-[#262C36]"/>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D96A3]">
                  Score
                </p>
                <p className="font-mono text-lg font-semibold leading-tight text-[#22C58B]">
                  {score}
                </p>
              </div>
            </div>
          </div>)}

        {/* Approaching Obstacle Status Strip */}
        {gameState === 'playing' && (<div className="pointer-events-none absolute inset-x-4 bottom-4 flex justify-center">
            <div className={`rounded-lg border px-4 py-1.5 font-mono text-xs font-semibold uppercase tracking-wider shadow-lg ${hazardClearedUi
                ? 'border-[#22C58B]/50 bg-[#10261E] text-[#5EEAD4]'
                : 'border-[#E5B454]/50 bg-[#14171CEB] text-[#E5B454]'}`}>
              {hazardClearedUi
                ? `${hazardActionLabel(activeHazardKind)} · CLEARED`
                : `UPCOMING: ${hazardActionLabel(activeHazardKind)}`}
            </div>
          </div>)}

        {/* TITLE OVERLAY (Asymmetric Left Panel — Full Crisp 3D Temple & Explorer Visible on Right) */}
        {gameState === 'title' && (<div className="pointer-events-none absolute inset-0 flex items-center justify-center p-5 sm:justify-start sm:pl-8">
            <div className="card-3d pointer-events-auto max-w-md rounded-2xl px-6 py-5 text-left sm:px-7 sm:py-6">
              {/* Custom Inline SVG Temple Emblem Lockup */}
              <div className="flex items-center gap-2.5">
                <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
                  <rect x="2" y="2" width="32" height="32" rx="8" fill="#E5B454"/>
                  <path d="M18 7L28 26H8L18 7Z" fill="#14171C"/>
                  <path d="M18 13L23 26H13L18 13Z" fill="#FF542E"/>
                  <circle cx="18" cy="18.5" r="2.2" fill="#22C58B"/>
                </svg>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F3F2EC]">
                  Cipher Runner <span className="italic text-[#E5B454]">3D</span>
                </h2>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[#A9B1BC]">
                Sprint across the sunlit ancient temple causeway. Write 1 line of code to Jump
                chasms, Slide under stone arches, and Dash through rune gates.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="tray-3d inline-flex rounded-lg p-1 text-xs font-semibold">
                  {['cpp', 'javascript'].map((lang) => (<button key={lang} type="button" onClick={() => setLanguage(lang)} className={`rounded-md px-3 py-1.5 transition ${language === lang
                    ? 'bg-[#E5B454] text-[#14120D] shadow-[0_2px_0_#8A6118]'
                    : 'text-[#99A1AC] hover:text-[#F3F2EC]'}`}>
                      {lang === 'cpp' ? 'C++' : 'JavaScript'}
                    </button>))}
                </div>

                <div className="tray-3d inline-flex rounded-lg p-1 text-xs font-semibold">
                  {['beginner', 'fundamentals', 'oop'].map((t) => (<button key={t} type="button" onClick={() => setTier(t)} className={`rounded-md px-2.5 py-1.5 capitalize transition ${tier === t
                    ? 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]'
                    : 'text-[#99A1AC] hover:text-[#F3F2EC]'}`}>
                      {t === 'oop' ? 'OOP' : t}
                    </button>))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="button" data-start="true" onClick={startRun} className="btn-3d-brass inline-flex h-11 items-center gap-2 rounded-xl px-7 text-sm">
                  <Play className="h-4 w-4 fill-current"/>
                  Start Temple Run
                </button>
                <span className="font-mono text-xs font-medium text-[#8D96A3]">
                  Best <strong className="text-[#F3F2EC]">{bestScore}</strong>
                </span>
              </div>

              <p className="mt-3.5 text-[11px] font-medium text-[#788290]">
                Left/Right Grab Relics · 1-Line Code Clears Obstacles · Esc Pause
              </p>
            </div>
          </div>)}

        {/* PAUSED MODAL */}
        {gameState === 'paused' && (<div className="absolute inset-0 flex items-center justify-center bg-[#0B0D10]/70 p-6 text-center">
            <div className="card-3d w-full max-w-sm rounded-2xl p-6">
              <h2 className="font-display text-2xl font-semibold text-[#F3F2EC]">Run Paused</h2>
              <p className="mt-1 font-mono text-xs text-[#8D96A3]">
                {distanceM}m · {relics} Relics · Score {score}
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button type="button" onClick={() => setGameState('playing')} className="btn-3d-brass inline-flex h-10 items-center gap-2 rounded-lg px-5 text-xs">
                  <Play className="h-3.5 w-3.5 fill-current"/>
                  Resume
                </button>
                <button type="button" onClick={startRun} className="btn-3d-obsidian inline-flex h-10 items-center gap-2 rounded-lg px-5 text-xs">
                  <RotateCcw className="h-3.5 w-3.5"/>
                  Restart
                </button>
              </div>
            </div>
          </div>)}

        {/* GAME OVER MODAL */}
        {gameState === 'gameover' && (<div className="absolute inset-0 flex items-center justify-center bg-[#0B0D10]/72 p-6 text-center">
            <div className="card-3d w-full max-w-md rounded-2xl p-6 sm:p-7">
              <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#FF542E]">
                Temple Run Ended
              </p>
              <h2 className="mt-2 font-mono text-4xl font-semibold text-[#F3F2EC] tabular-nums">
                {score} <span className="text-base font-medium text-[#8D96A3]">pts</span>
              </h2>
              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center tabular-nums">
                <div className="tray-3d rounded-lg px-2 py-2.5">
                  <p className="text-[10px] font-semibold uppercase text-[#8D96A3]">Distance</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-[#F3F2EC]">
                    {distanceM}m
                  </p>
                </div>
                <div className="tray-3d rounded-lg px-2 py-2.5">
                  <p className="text-[10px] font-semibold uppercase text-[#8D96A3]">Relics</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-[#E5B454]">
                    {relics}
                  </p>
                </div>
                <div className="tray-3d rounded-lg px-2 py-2.5">
                  <p className="text-[10px] font-semibold uppercase text-[#8D96A3]">Best</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-[#22C58B]">
                    {Math.max(bestScore, score)}
                  </p>
                </div>
              </div>
              <div className="mt-6 flex items-center justify-center gap-3">
                <button type="button" data-start="true" onClick={startRun} className="btn-3d-brass inline-flex h-11 items-center gap-2 rounded-lg px-6 text-xs">
                  <RotateCcw className="h-4 w-4"/>
                  Run Again
                </button>
                <button type="button" onClick={onExit} className="btn-3d-obsidian inline-flex h-11 items-center rounded-lg px-5 text-xs">
                  Back to Games
                </button>
              </div>
            </div>
          </div>)}
      </div>

      {/* Machined Obsidian 1-Line Temple Rune Console */}
      <div className="card-3d rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#E5B454]">
              <Shield className="h-3.5 w-3.5"/>
              Approaching: {hazardActionLabel(activeHazardKind)} ·{' '}
              {language === 'cpp' ? 'C++' : 'JavaScript'} · {tier === 'oop' ? 'OOP' : tier}
            </div>
            <p className="mt-1 text-base font-semibold text-[#F3F2EC]">{activeChallenge.prompt}</p>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => moveLane(-1)} disabled={gameState !== 'playing'} className="btn-3d-obsidian inline-flex h-9 items-center gap-1 rounded-lg px-3.5 text-xs disabled:opacity-40">
              <ChevronLeft className="h-4 w-4"/>
              Left
            </button>
            <button type="button" onClick={() => moveLane(1)} disabled={gameState !== 'playing'} className="btn-3d-obsidian inline-flex h-9 items-center gap-1 rounded-lg px-3.5 text-xs disabled:opacity-40">
              Right
              <ChevronRight className="h-4 w-4"/>
            </button>
          </div>
        </div>

        <form className="mt-3 flex flex-col gap-2.5 sm:flex-row" onSubmit={(e) => {
            e.preventDefault();
            submitCode(codeInput);
        }}>
          <input ref={inputRef} type="text" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} disabled={gameState !== 'playing'} placeholder={`Type 1 line to clear: ${activeChallenge.placeholder}`} spellCheck={false} autoComplete="off" className="screen-3d-dark flex-1 rounded-lg px-4 py-2.5 font-mono text-sm text-[#F3F2EC] placeholder:text-[#68717D] focus:outline-2 focus:outline-[#E5B454] disabled:opacity-50"/>
          <button type="submit" disabled={gameState !== 'playing'} className="btn-3d-brass inline-flex h-11 items-center justify-center gap-2 rounded-lg px-6 text-sm disabled:opacity-40">
            Execute Move
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#8D96A3]">Or choose the valid line:</span>
          {displayChips.map((chip) => (<button key={chip} type="button" disabled={gameState !== 'playing'} onClick={() => submitCode(chip)} className="btn-3d-obsidian rounded-lg px-3 py-1.5 font-mono text-xs text-[#F3F2EC] disabled:opacity-40">
              {chip}
            </button>))}
        </div>

        {feedback && (<p className={`mt-2.5 text-xs font-semibold ${feedback.ok ? 'text-[#22C58B]' : 'text-[#FF785A]'}`}>
            {feedback.text}
          </p>)}
      </div>
    </div>);
};
