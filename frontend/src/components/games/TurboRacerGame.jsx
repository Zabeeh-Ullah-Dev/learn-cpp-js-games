import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ArrowLeft, ChevronLeft, ChevronRight, Flag, Flame, Pause, Play, RotateCcw, Volume2, VolumeX, Zap, } from 'lucide-react';
import { computeNitroSpeed, getChallengesFor, validateOneLineCode, } from '../../games/codingGameChallenges';
import { RACE_DISTANCE_M, RACE_TIME_SEC, RACER_LANE_WIDTH, checkRacerCollision, clampLane, computeRaceProgressPct, isRivalOvertaken, laneToWorldX, shuffleQuickChips, } from '../../games/gameSimulation';
import { buildSupercarRig, createCheckeredBannerTexture, createContactShadowTexture, createFrameScheduler, createHighwayRoadTexture, createMeadowGrassTexture, createStudioRenderer, } from '../../games/threeGameUtils';
import { isSoundMuted, playCrash, playNitro, playTick, playVictory, setSoundMuted, } from '../../utils/sound';
const RIVAL_POOL_SIZE = 6;
const PARTICLE_POOL_SIZE = 72;
const RIVAL_STYLES = [
    [0xf95738, 0xffffff], // Sunset Coral
    [0xf59e0b, 0x0f172a], // Warm Marigold
    [0x10b981, 0xffffff], // Botanical Emerald
    [0xf8fafc, 0x2563eb], // Porcelain Pearl
    [0xe11d48, 0xfef2f2], // Crimson GT
    [0x0ea5e9, 0x0f172a], // Sky Azure
];
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
export const TurboRacerGame = ({ bestScore, onScoreUpdate, onExit, autoStart = false, }) => {
    const [gameState, setGameState] = useState('title');
    const [language, setLanguage] = useState('cpp');
    const [tier, setTier] = useState('beginner');
    const [muted, setMuted] = useState(isSoundMuted());
    const [score, setScore] = useState(0);
    const [speedKmh, setSpeedKmh] = useState(148);
    const [distanceM, setDistanceM] = useState(0);
    const [timeLeft, setTimeLeft] = useState(RACE_TIME_SEC);
    const [streak, setStreak] = useState(0);
    const [overtakes, setOvertakes] = useState(0);
    const [nitroActive, setNitroActive] = useState(false);
    const [challengeIdx, setChallengeIdx] = useState(0);
    const [codeInput, setCodeInput] = useState('');
    const [feedback, setFeedback] = useState(null);
    const mountRef = useRef(null);
    const inputRef = useRef(null);
    const gameStateRef = useRef('title');
    const onScoreUpdateRef = useRef(onScoreUpdate);
    onScoreUpdateRef.current = onScoreUpdate;
    const challenges = useMemo(() => getChallengesFor(language, tier), [language, tier]);
    const activeChallenge = challenges[challengeIdx % challenges.length] ?? getChallengesFor('cpp', 'beginner')[0];
    const displayChips = useMemo(() => shuffleQuickChips(activeChallenge.quickChips, challengeIdx + 3), [activeChallenge.quickChips, challengeIdx]);
    // Mutable 3D simulation state kept outside React reconciliation
    const simRef = useRef({
        lane: 1,
        visualX: 0,
        speedKmh: 148,
        nitroTimer: 0,
        invulnTimer: 0,
        hitstopTimer: 0,
        trauma: 0,
        distance: 0,
        timeLeft: RACE_TIME_SEC,
        score: 0,
        streak: 0,
        overtakes: 0,
        roadScroll: 0,
        wheelAngle: 0,
        spawnCooldown: 1.0,
        nextRivalStyle: 0,
        hudAccum: 0,
        resetRequested: false,
        pendingBurst: [],
    });
    useEffect(() => {
        gameStateRef.current = gameState;
        document.body.dataset.state = gameState === 'victory' ? 'gameover' : gameState;
        return () => {
            delete document.body.dataset.state;
        };
    }, [gameState]);
    const queueBurst = useCallback((x, y, z, count, color) => {
        simRef.current.pendingBurst.push({ x, y, z, count, color });
    }, []);
    const startRace = useCallback(() => {
        const sim = simRef.current;
        sim.lane = 1;
        sim.visualX = 0;
        sim.speedKmh = 150;
        sim.nitroTimer = 0;
        sim.invulnTimer = 0;
        sim.hitstopTimer = 0;
        sim.trauma = 0;
        sim.distance = 0;
        sim.timeLeft = RACE_TIME_SEC;
        sim.score = 0;
        sim.streak = 0;
        sim.overtakes = 0;
        sim.spawnCooldown = 0.85;
        sim.hudAccum = 0;
        sim.resetRequested = true;
        sim.pendingBurst = [];
        setScore(0);
        setSpeedKmh(150);
        setDistanceM(0);
        setTimeLeft(RACE_TIME_SEC);
        setStreak(0);
        setOvertakes(0);
        setNitroActive(false);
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
            startRace();
    }, [autoStart, startRace]);
    const steerLane = useCallback((delta) => {
        if (gameStateRef.current !== 'playing')
            return;
        const nextLane = clampLane(simRef.current.lane + delta);
        if (nextLane !== simRef.current.lane) {
            simRef.current.lane = nextLane;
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
            sim.speedKmh = computeNitroSpeed(sim.speedKmh, sim.streak);
            sim.nitroTimer = 2.8;
            const pts = 150 + sim.streak * 35;
            sim.score += pts;
            sim.trauma = Math.min(0.45, sim.trauma + 0.16);
            setScore(Math.round(sim.score));
            setStreak(sim.streak);
            setSpeedKmh(Math.round(sim.speedKmh));
            setNitroActive(true);
            setFeedback({
                ok: true,
                text: `NITRO FIRED +${pts} pts · ${activeChallenge.conceptNote}`,
            });
            setCodeInput('');
            setChallengeIdx((i) => i + 1);
            playNitro();
            queueBurst(sim.visualX, 0.45, 2.2, 22, 0x38bdf8);
            queueBurst(sim.visualX, 0.55, 2.1, 10, 0xf59e0b);
        }
        else {
            sim.streak = 0;
            sim.speedKmh = Math.max(108, sim.speedKmh - 22);
            sim.trauma = Math.min(0.65, sim.trauma + 0.32);
            setStreak(0);
            setSpeedKmh(Math.round(sim.speedKmh));
            setFeedback({
                ok: false,
                text: `Syntax misfire — expected e.g. ${activeChallenge.exampleAnswer}`,
            });
            playCrash();
            queueBurst(sim.visualX, 0.7, 1.8, 12, 0xf95738);
        }
        inputRef.current?.focus();
    }, [activeChallenge, queueBurst]);
    // Unified keyboard handler (Enter/Space on Title, Escape/P Pause, Arrows/WASD steer, M Mute)
    useEffect(() => {
        const onKeyDown = (e) => {
            const state = gameStateRef.current;
            const isInputFocused = document.activeElement === inputRef.current;
            if (state === 'title' && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                startRace();
                return;
            }
            if (e.key === 'Escape' || (!isInputFocused && (e.key === 'p' || e.key === 'P'))) {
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
            if (!isInputFocused && (e.key === 'm' || e.key === 'M')) {
                const next = !isSoundMuted();
                setMuted(next);
                setSoundMuted(next);
                return;
            }
            if (state !== 'playing')
                return;
            if (e.key === 'ArrowLeft' && (!isInputFocused || codeInput.length === 0)) {
                e.preventDefault();
                steerLane(-1);
            }
            else if (e.key === 'ArrowRight' && (!isInputFocused || codeInput.length === 0)) {
                e.preventDefault();
                steerLane(1);
            }
            else if (!isInputFocused && (e.key === 'a' || e.key === 'A')) {
                steerLane(-1);
            }
            else if (!isInputFocused && (e.key === 'd' || e.key === 'D')) {
                steerLane(1);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [codeInput.length, startRace, steerLane]);
    // Mount Three.js 3D Grand Prix Scene ONCE
    useEffect(() => {
        const container = mountRef.current;
        if (!container)
            return;
        let bundle;
        try {
            bundle = createStudioRenderer(container, 0x8cc9fb, 0.0062, 'Turbo Code Racer 3D WebGL highway');
        }
        catch {
            return;
        }
        const { renderer, scene, envTarget, isSoftwareGl } = bundle;
        const width = Math.max(container.clientWidth, 320);
        const height = Math.max(container.clientHeight, 320);
        const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 210);
        camera.position.set(0, 4.1, 8.6);
        camera.lookAt(0, 1.0, -14);
        // Calibrated Sunlit Coastal Alpine 3-Point Lighting (vivid contrast, zero washout)
        const hemi = new THREE.HemisphereLight(0xdbeafe, 0x3f624c, 0.85);
        scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xfff5e0, 1.65);
        sun.position.set(16, 26, 14);
        if (!isSoftwareGl) {
            sun.castShadow = true;
            sun.shadow.mapSize.set(1024, 1024);
            sun.shadow.camera.near = 2;
            sun.shadow.camera.far = 75;
            sun.shadow.camera.left = -16;
            sun.shadow.camera.right = 16;
            sun.shadow.camera.top = 18;
            sun.shadow.camera.bottom = -28;
            sun.shadow.bias = -0.0005;
            sun.shadow.normalBias = 0.02;
        }
        scene.add(sun);
        const rimFill = new THREE.DirectionalLight(0x60a5fa, 0.65);
        rimFill.position.set(-14, 10, -18);
        scene.add(rimFill);
        const geometries = [];
        const materials = [];
        const textures = [];
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const roadTex = createHighwayRoadTexture(maxAniso);
        const grassTex = createMeadowGrassTexture(maxAniso);
        const shadowTex = createContactShadowTexture('rgba(15, 23, 42, 0.55)');
        const bannerTex = createCheckeredBannerTexture(maxAniso);
        textures.push(roadTex, grassTex, shadowTex, bannerTex);
        // 1. Extended Sunlit Striped Coastal Meadow Valley
        const terrainGeo = new THREE.PlaneGeometry(240, 260);
        const terrainMat = new THREE.MeshStandardMaterial({
            map: grassTex,
            color: 0xffffff,
            roughness: 0.9,
            metalness: 0.0,
        });
        geometries.push(terrainGeo);
        materials.push(terrainMat);
        const terrain = new THREE.Mesh(terrainGeo, terrainMat);
        terrain.rotation.x = -Math.PI / 2;
        terrain.position.set(0, -0.04, -70);
        terrain.receiveShadow = !isSoftwareGl;
        scene.add(terrain);
        // 2. Sculpted 3-Lane Grand Prix Highway
        const roadW = 10.6;
        const roadLen = 210;
        const roadGeo = new THREE.PlaneGeometry(roadW, roadLen);
        const roadMat = new THREE.MeshStandardMaterial({
            map: roadTex,
            color: 0xffffff,
            roughness: 0.72,
            metalness: 0.06,
        });
        geometries.push(roadGeo);
        materials.push(roadMat);
        const road = new THREE.Mesh(roadGeo, roadMat);
        road.rotation.x = -Math.PI / 2;
        road.position.set(0, 0.0, -76);
        road.receiveShadow = !isSoftwareGl;
        scene.add(road);
        // 3. Raised Ceramic Concrete Guardrails + Cobalt Accent Rail
        const railGeo = new THREE.BoxGeometry(0.46, 0.78, roadLen);
        const railStripeGeo = new THREE.BoxGeometry(0.5, 0.14, roadLen);
        const ceramicMat = new THREE.MeshPhysicalMaterial({
            color: 0xf8fafc,
            roughness: 0.25,
            metalness: 0.05,
            clearcoat: 0.7,
        });
        const cobaltRailMat = new THREE.MeshStandardMaterial({
            color: 0x2563eb,
            roughness: 0.3,
            metalness: 0.2,
        });
        geometries.push(railGeo, railStripeGeo);
        materials.push(ceramicMat, cobaltRailMat);
        for (const side of [-1, 1]) {
            const rail = new THREE.Mesh(railGeo, ceramicMat);
            rail.position.set(side * (roadW * 0.5 + 0.34), 0.39, -76);
            rail.receiveShadow = !isSoftwareGl;
            scene.add(rail);
            const accent = new THREE.Mesh(railStripeGeo, cobaltRailMat);
            accent.position.set(side * (roadW * 0.5 + 0.34), 0.62, -76);
            scene.add(accent);
        }
        // 4. Scrolling Overhead Ceramic Grand Prix Arches (6 arches)
        const archCount = 6;
        const archSpacing = 32;
        const arches = [];
        const pillarGeo = new THREE.BoxGeometry(0.55, 6.2, 0.65);
        const beamGeo = new THREE.BoxGeometry(roadW + 1.8, 0.52, 0.75);
        const beamGlowGeo = new THREE.BoxGeometry(roadW + 0.6, 0.14, 0.8);
        const coralBeamMat = new THREE.MeshStandardMaterial({
            color: 0xf95738,
            emissive: 0xc2341a,
            emissiveIntensity: 0.25,
            roughness: 0.3,
        });
        geometries.push(pillarGeo, beamGeo, beamGlowGeo);
        materials.push(coralBeamMat);
        for (let i = 0; i < archCount; i++) {
            const arch = new THREE.Group();
            const leftP = new THREE.Mesh(pillarGeo, ceramicMat);
            leftP.position.set(-(roadW * 0.5 + 0.68), 3.1, 0);
            const rightP = new THREE.Mesh(pillarGeo, ceramicMat);
            rightP.position.set(roadW * 0.5 + 0.68, 3.1, 0);
            const topB = new THREE.Mesh(beamGeo, ceramicMat);
            topB.position.set(0, 6.1, 0);
            const accentB = new THREE.Mesh(beamGlowGeo, i % 2 === 0 ? cobaltRailMat : coralBeamMat);
            accentB.position.set(0, 5.76, 0);
            arch.add(leftP, rightP, topB, accentB);
            arch.position.z = -18 - i * archSpacing;
            scene.add(arch);
            arches.push(arch);
        }
        // 5. Checkered 3D Finish Line Gantry (approaches at 2,800m!)
        const finishGantry = new THREE.Group();
        const bannerGeo = new THREE.BoxGeometry(roadW + 1.4, 1.45, 0.35);
        const bannerMat = new THREE.MeshStandardMaterial({
            map: bannerTex,
            color: 0xffffff,
            roughness: 0.35,
        });
        geometries.push(bannerGeo);
        materials.push(bannerMat);
        const fLeft = new THREE.Mesh(pillarGeo, ceramicMat);
        fLeft.position.set(-(roadW * 0.5 + 0.68), 3.1, 0);
        const fRight = new THREE.Mesh(pillarGeo, ceramicMat);
        fRight.position.set(roadW * 0.5 + 0.68, 3.1, 0);
        const fBanner = new THREE.Mesh(bannerGeo, bannerMat);
        fBanner.position.set(0, 5.6, 0);
        finishGantry.add(fLeft, fRight, fBanner);
        finishGantry.visible = false;
        scene.add(finishGantry);
        // 6. Roadside Instanced 3D Stylized Coastal Pine Trees (with scale & tint variation)
        const treeCount = 44;
        const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.4, 8);
        trunkGeo.translate(0, 0.7, 0);
        const foliageGeo = new THREE.ConeGeometry(1.15, 3.4, 9);
        foliageGeo.translate(0, 2.8, 0);
        const trunkMat = new THREE.MeshStandardMaterial({ color: 0x7c5338, roughness: 0.88 });
        const foliageMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72 });
        geometries.push(trunkGeo, foliageGeo);
        materials.push(trunkMat, foliageMat);
        const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);
        const foliageInst = new THREE.InstancedMesh(foliageGeo, foliageMat, treeCount);
        trunksInst.frustumCulled = false;
        foliageInst.frustumCulled = false;
        const treeData = [];
        const pineTints = [0x10b981, 0x059669, 0x16a34a, 0x0d9488];
        for (let i = 0; i < treeCount; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            const row = Math.floor(i / 2);
            const x = side * (8.8 + (i % 5) * 3.1);
            const z = 8 - row * 9.0;
            const scale = 0.85 + ((i * 7) % 10) * 0.032;
            treeData.push({ x, z, scale });
            _color.setHex(pineTints[i % pineTints.length]);
            foliageInst.setColorAt(i, _color);
        }
        if (foliageInst.instanceColor)
            foliageInst.instanceColor.needsUpdate = true;
        scene.add(trunksInst, foliageInst);
        // 7. Distant Snow-Capped Alpine Peaks Framing the Horizon
        const peakGeo = new THREE.ConeGeometry(16, 28, 5);
        const snowCapGeo = new THREE.ConeGeometry(5.6, 9.8, 5);
        const peakMat = new THREE.MeshStandardMaterial({
            color: 0x5c7596,
            roughness: 0.88,
            flatShading: true,
        });
        const snowMat = new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            roughness: 0.6,
            flatShading: true,
        });
        geometries.push(peakGeo, snowCapGeo);
        materials.push(peakMat, snowMat);
        const peakCoords = [
            [-48, -110, 1.3, 1.1],
            [-24, -130, 1.1, 1.4],
            [28, -125, 1.25, 1.35],
            [54, -108, 1.4, 1.05],
            [-62, -75, 0.95, 0.85],
            [62, -78, 1.0, 0.9],
        ];
        for (const [px, pz, sx, sy] of peakCoords) {
            const mGroup = new THREE.Group();
            const peak = new THREE.Mesh(peakGeo, peakMat);
            peak.position.y = 13.5;
            const cap = new THREE.Mesh(snowCapGeo, snowMat);
            cap.position.y = 22.8;
            mGroup.add(peak, cap);
            mGroup.position.set(px, -1, pz);
            mGroup.scale.set(sx, sy, sx);
            mGroup.rotation.y = px * 0.1;
            scene.add(mGroup);
        }
        // 8. Hero Player 3D Supercar + Contact Shadow
        const playerRig = buildSupercarRig(0x2563eb, 0xffffff, true, isSoftwareGl);
        scene.add(playerRig.group);
        const carShadowGeo = new THREE.PlaneGeometry(2.65, 4.7);
        const carShadowMat = new THREE.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.72,
        });
        geometries.push(carShadowGeo);
        materials.push(carShadowMat);
        const playerShadow = new THREE.Mesh(carShadowGeo, carShadowMat);
        playerShadow.rotation.x = -Math.PI / 2;
        playerShadow.position.set(0, 0.025, 0);
        scene.add(playerShadow);
        // 9. Pooled Rival 3D Supercars
        const rivals = [];
        for (let i = 0; i < RIVAL_POOL_SIZE; i++) {
            const [bodyHex, stripeHex] = RIVAL_STYLES[i % RIVAL_STYLES.length];
            const rig = buildSupercarRig(bodyHex, stripeHex, false, isSoftwareGl);
            rig.group.visible = false;
            scene.add(rig.group);
            const shadow = new THREE.Mesh(carShadowGeo, carShadowMat);
            shadow.rotation.x = -Math.PI / 2;
            shadow.position.y = 0.025;
            shadow.visible = false;
            scene.add(shadow);
            rivals.push({
                active: false,
                lane: i % 3,
                z: -80,
                speedRatio: 0.55,
                passed: false,
                blasted: false,
                blastVx: 0,
                blastVy: 0,
                rig,
                shadow,
            });
        }
        // 10. Pooled 3D Spark / Nitro Particles (InstancedMesh, zero GC)
        const sparkGeo = new THREE.OctahedronGeometry(0.14, 0);
        const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        geometries.push(sparkGeo);
        materials.push(sparkMat);
        const sparkInst = new THREE.InstancedMesh(sparkGeo, sparkMat, PARTICLE_POOL_SIZE);
        sparkInst.frustumCulled = false;
        scene.add(sparkInst);
        const particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
            active: false,
            x: 0,
            y: -10,
            z: 0,
            vx: 0,
            vy: 0,
            vz: 0,
            life: 0,
            maxLife: 1,
            scale: 0,
            colorHex: 0x38bdf8,
        }));
        const emitParticles = (x, y, z, count, colorHex) => {
            let emitted = 0;
            for (let i = 0; i < particles.length && emitted < count; i++) {
                const p = particles[i];
                if (!p.active) {
                    p.active = true;
                    p.x = x + (Math.random() - 0.5) * 0.9;
                    p.y = y + (Math.random() - 0.3) * 0.4;
                    p.z = z + (Math.random() - 0.5) * 0.6;
                    p.vx = (Math.random() - 0.5) * 7.5;
                    p.vy = 2.0 + Math.random() * 5.0;
                    p.vz = 4.0 + Math.random() * 10.0;
                    p.life = 0.32 + Math.random() * 0.3;
                    p.maxLife = p.life;
                    p.scale = 0.7 + Math.random() * 0.9;
                    p.colorHex = colorHex;
                    emitted++;
                }
            }
        };
        const seedOpeningRivals = () => {
            for (const r of rivals) {
                r.active = false;
                r.rig.group.visible = false;
                r.shadow.visible = false;
                r.rig.group.rotation.set(0, 0, 0);
            }
            // Place two readable opening rivals on side lanes so center spawn is always clear
            const openers = [
                [0, -34, 0.56],
                [2, -60, 0.52],
            ];
            openers.forEach(([lane, z, sr], idx) => {
                const r = rivals[idx];
                r.active = true;
                r.lane = lane;
                r.z = z;
                r.speedRatio = sr;
                r.passed = false;
                r.blasted = false;
                r.rig.group.visible = true;
                r.shadow.visible = true;
                r.rig.group.position.set(laneToWorldX(lane, RACER_LANE_WIDTH), 0, z);
                r.shadow.position.set(laneToWorldX(lane, RACER_LANE_WIDTH), 0.025, z);
            });
        };
        seedOpeningRivals();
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
                seedOpeningRivals();
                finishGantry.visible = false;
                playerRig.group.position.set(0, 0, 0);
                playerRig.group.rotation.set(0, 0, 0);
                for (const p of particles)
                    p.active = false;
            }
            // Drain queued burst requests from UI actions
            while (sim.pendingBurst.length > 0) {
                const b = sim.pendingBurst.shift();
                emitParticles(b.x, b.y, b.z, b.count, b.color);
            }
            // Real-time trauma decay & hitstop countdown
            if (sim.trauma > 0)
                sim.trauma = Math.max(0, sim.trauma - rawDt * 1.6);
            const isFrozen = sim.hitstopTimer > 0;
            if (sim.hitstopTimer > 0)
                sim.hitstopTimer = Math.max(0, sim.hitstopTimer - rawDt);
            const dt = isFrozen ? 0 : rawDt;
            let worldAdvance = 0;
            if (state === 'playing') {
                if (sim.invulnTimer > 0)
                    sim.invulnTimer = Math.max(0, sim.invulnTimer - dt);
                if (sim.nitroTimer > 0) {
                    sim.nitroTimer = Math.max(0, sim.nitroTimer - dt);
                }
                else {
                    const cruise = 152;
                    sim.speedKmh += (cruise - sim.speedKmh) * Math.min(1, dt * 1.45);
                }
                const metersPerSec = sim.speedKmh * 0.26;
                worldAdvance = metersPerSec * dt;
                sim.distance += worldAdvance;
                sim.score += worldAdvance * 0.45;
                sim.timeLeft = Math.max(0, sim.timeLeft - dt);
                // Smooth damped lateral steering with physical body roll & yaw
                const targetX = laneToWorldX(sim.lane, RACER_LANE_WIDTH);
                const prevX = sim.visualX;
                sim.visualX = THREE.MathUtils.damp(sim.visualX, targetX, 11.5, dt);
                const lateralVel = dt > 0 ? (sim.visualX - prevX) / dt : 0;
                playerRig.group.position.x = sim.visualX;
                playerRig.group.position.y = Math.sin(elapsed * 22) * 0.012;
                playerRig.group.rotation.z = THREE.MathUtils.clamp(-lateralVel * 0.014, -0.15, 0.15);
                playerRig.group.rotation.y = THREE.MathUtils.clamp(-lateralVel * 0.018, -0.22, 0.22);
                playerRig.group.visible =
                    sim.invulnTimer <= 0 || Math.floor(sim.invulnTimer * 18) % 2 === 0;
                playerShadow.position.x = sim.visualX;
                // Spin player wheels accurately
                sim.wheelAngle -= worldAdvance * 0.72;
                for (const w of playerRig.wheels)
                    w.rotation.x = sim.wheelAngle;
                // Nitro twin flames + exhaust sparks
                const isNitro = sim.nitroTimer > 0;
                if (playerRig.flameLeft && playerRig.flameRight) {
                    playerRig.flameLeft.visible = isNitro;
                    playerRig.flameRight.visible = isNitro;
                    if (isNitro) {
                        const flick = 0.85 + Math.sin(elapsed * 60) * 0.35;
                        playerRig.flameLeft.scale.set(1, 1, flick);
                        playerRig.flameRight.scale.set(1, 1, flick * 0.94);
                    }
                }
                playerRig.taillightMat.emissive.setHex(isNitro ? 0x38bdf8 : 0xf95738);
                if (isNitro && dt > 0 && Math.random() < 0.55) {
                    emitParticles(sim.visualX, 0.34, 2.2, 2, 0x38bdf8);
                }
                // Spawn rival traffic fairly (never block all 3 lanes simultaneously)
                sim.spawnCooldown -= dt;
                if (sim.spawnCooldown <= 0 && sim.distance < RACE_DISTANCE_M - 160) {
                    const freeRival = rivals.find((r) => !r.active);
                    if (freeRival) {
                        const busyFarLanes = new Set(rivals.filter((r) => r.active && r.z < -72).map((r) => r.lane));
                        const candidateLanes = [0, 1, 2].filter((l) => !busyFarLanes.has(l));
                        const lane = candidateLanes.length > 0
                            ? candidateLanes[Math.floor(Math.random() * candidateLanes.length)]
                            : Math.floor(Math.random() * 3);
                        freeRival.active = true;
                        freeRival.lane = lane;
                        freeRival.z = -112;
                        freeRival.speedRatio = 0.44 + Math.random() * 0.18;
                        freeRival.passed = false;
                        freeRival.blasted = false;
                        freeRival.blastVx = 0;
                        freeRival.blastVy = 0;
                        freeRival.rig.group.visible = true;
                        freeRival.shadow.visible = true;
                        freeRival.rig.group.rotation.set(0, 0, 0);
                        freeRival.rig.group.position.set(laneToWorldX(lane, RACER_LANE_WIDTH), 0, freeRival.z);
                    }
                    sim.spawnCooldown = Math.max(0.68, 1.48 - sim.speedKmh / 380);
                }
                // Update rival cars & check accurate 3D AABB collisions
                for (const r of rivals) {
                    if (!r.active)
                        continue;
                    if (r.blasted) {
                        r.rig.group.position.x += r.blastVx * dt;
                        r.rig.group.position.y += r.blastVy * dt;
                        r.blastVy -= 22 * dt;
                        r.rig.group.rotation.z += r.blastVx * 0.25 * dt;
                        r.rig.group.rotation.y += 4.5 * dt;
                        r.z += worldAdvance * 0.7;
                        r.rig.group.position.z = r.z;
                        r.shadow.visible = false;
                        if (r.z > 16 || r.rig.group.position.y < -4) {
                            r.active = false;
                            r.rig.group.visible = false;
                        }
                        continue;
                    }
                    const relSpeed = worldAdvance * (1 - r.speedRatio);
                    r.z += relSpeed;
                    const rx = laneToWorldX(r.lane, RACER_LANE_WIDTH);
                    r.rig.group.position.set(rx, 0, r.z);
                    r.shadow.position.set(rx, 0.025, r.z);
                    for (const w of r.rig.wheels)
                        w.rotation.x -= worldAdvance * 0.42;
                    if (!r.passed && isRivalOvertaken(r.z)) {
                        r.passed = true;
                        sim.overtakes += 1;
                        sim.score += 45;
                    }
                    if (checkRacerCollision(sim.visualX, rx, r.z)) {
                        if (sim.nitroTimer > 0) {
                            // Nitro Shield blasts rival cleanly off the highway!
                            r.blasted = true;
                            r.passed = true;
                            r.blastVx = (rx >= sim.visualX ? 1 : -1) * 16;
                            r.blastVy = 9.5;
                            sim.overtakes += 1;
                            sim.score += 90;
                            sim.hitstopTimer = 0.04;
                            sim.trauma = Math.min(0.6, sim.trauma + 0.28);
                            playNitro();
                            emitParticles(rx, 0.9, r.z, 20, 0xf59e0b);
                        }
                        else if (sim.invulnTimer <= 0) {
                            r.blasted = true;
                            r.blastVx = (rx >= sim.visualX ? 1 : -1) * 9;
                            r.blastVy = 4.5;
                            sim.speedKmh = Math.max(96, sim.speedKmh - 52);
                            sim.streak = 0;
                            sim.invulnTimer = 1.1;
                            sim.hitstopTimer = 0.045;
                            sim.trauma = 0.75;
                            playCrash();
                            emitParticles(sim.visualX, 0.8, -0.8, 22, 0xf95738);
                        }
                    }
                    if (r.z > 16) {
                        r.active = false;
                        r.rig.group.visible = false;
                        r.shadow.visible = false;
                    }
                }
                // Real 3D Checkered Finish Gantry approaching when within 120m of finish
                const remainingM = RACE_DISTANCE_M - sim.distance;
                if (remainingM < 120) {
                    finishGantry.visible = true;
                    finishGantry.position.z = -remainingM;
                }
                else {
                    finishGantry.visible = false;
                }
                // Dynamic Chase Camera with Nitro FOV Kick & Decaying Trauma Shake
                const targetFov = isNitro ? 62 : 52;
                if (Math.abs(camera.fov - targetFov) > 0.05) {
                    camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6.0, rawDt);
                    camera.updateProjectionMatrix();
                }
                const shakeAmt = sim.trauma * sim.trauma * 0.42;
                const shakeX = (Math.random() - 0.5) * shakeAmt;
                const shakeY = (Math.random() - 0.5) * shakeAmt;
                camera.position.x = THREE.MathUtils.damp(camera.position.x, sim.visualX * 0.55, 6.5, rawDt) + shakeX;
                camera.position.y = THREE.MathUtils.damp(camera.position.y, isNitro ? 3.55 : 3.95, 5.5, rawDt) + shakeY;
                camera.position.z = THREE.MathUtils.damp(camera.position.z, isNitro ? 7.45 : 8.15, 5.5, rawDt);
                camera.lookAt(sim.visualX * 0.32, 0.95, -16);
                // Victory / Timeout evaluation
                if (sim.distance >= RACE_DISTANCE_M) {
                    const timeBonus = Math.round(sim.timeLeft * 25);
                    sim.score += timeBonus;
                    const finalScore = Math.round(sim.score);
                    setScore(finalScore);
                    setDistanceM(RACE_DISTANCE_M);
                    setOvertakes(sim.overtakes);
                    setNitroActive(false);
                    onScoreUpdateRef.current(finalScore);
                    playVictory();
                    gameStateRef.current = 'victory';
                    document.body.dataset.state = 'gameover';
                    setGameState('victory');
                }
                else if (sim.timeLeft <= 0) {
                    const finalScore = Math.round(sim.score);
                    setScore(finalScore);
                    setNitroActive(false);
                    onScoreUpdateRef.current(finalScore);
                    playCrash();
                    gameStateRef.current = 'gameover';
                    document.body.dataset.state = 'gameover';
                    setGameState('gameover');
                }
                sim.hudAccum += rawDt;
                if (sim.hudAccum >= 0.1) {
                    sim.hudAccum = 0;
                    setScore(Math.round(sim.score));
                    setSpeedKmh(Math.round(sim.speedKmh));
                    setDistanceM(Math.min(RACE_DISTANCE_M, Math.round(sim.distance)));
                    setTimeLeft(Math.ceil(sim.timeLeft));
                    setOvertakes(sim.overtakes);
                    setStreak(sim.streak);
                    setNitroActive(sim.nitroTimer > 0);
                }
            }
            else if (state === 'title') {
                // Live World Camera Tour around sunlit Cobalt Supercar cruising the highway
                worldAdvance = 16 * rawDt;
                sim.wheelAngle -= worldAdvance * 0.72;
                for (const w of playerRig.wheels)
                    w.rotation.x = sim.wheelAngle;
                playerRig.group.visible = true;
                playerRig.group.position.set(0, Math.sin(elapsed * 8) * 0.015, 0);
                playerRig.group.rotation.set(0, 0, Math.sin(elapsed * 1.4) * 0.02);
                if (playerRig.flameLeft && playerRig.flameRight) {
                    playerRig.flameLeft.visible = false;
                    playerRig.flameRight.visible = false;
                }
                const orbitX = Math.sin(elapsed * 0.35) * 1.4 + 3.2;
                camera.position.set(orbitX, 2.75 + Math.sin(elapsed * 0.5) * 0.2, 6.9);
                camera.lookAt(-1.4, 0.72, -1.8);
            }
            // Scroll Highway Surface, Meadow Stripes, Arches & Roadside Trees smoothly
            if (worldAdvance > 0) {
                roadTex.offset.y += worldAdvance * 0.072;
                grassTex.offset.y += worldAdvance * 0.072;
                for (const arch of arches) {
                    arch.position.z += worldAdvance;
                    if (arch.position.z > 14) {
                        arch.position.z -= archCount * archSpacing;
                    }
                }
                for (let i = 0; i < treeCount; i++) {
                    const t = treeData[i];
                    t.z += worldAdvance;
                    if (t.z > 16)
                        t.z -= 198;
                }
            }
            // Update Instanced Trees transform
            for (let i = 0; i < treeCount; i++) {
                const t = treeData[i];
                _dummy.position.set(t.x, -0.04, t.z);
                _dummy.rotation.set(0, i * 0.7, 0);
                _dummy.scale.setScalar(t.scale);
                _dummy.updateMatrix();
                trunksInst.setMatrixAt(i, _dummy.matrix);
                foliageInst.setMatrixAt(i, _dummy.matrix);
            }
            trunksInst.instanceMatrix.needsUpdate = true;
            foliageInst.instanceMatrix.needsUpdate = true;
            // Update 3D Particle Pool
            for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
                const p = particles[i];
                if (!p.active) {
                    _dummy.position.set(0, -50, 0);
                    _dummy.scale.setScalar(0);
                    _dummy.updateMatrix();
                    sparkInst.setMatrixAt(i, _dummy.matrix);
                    continue;
                }
                p.life -= rawDt;
                if (p.life <= 0) {
                    p.active = false;
                    _dummy.position.set(0, -50, 0);
                    _dummy.scale.setScalar(0);
                    _dummy.updateMatrix();
                    sparkInst.setMatrixAt(i, _dummy.matrix);
                    continue;
                }
                p.x += p.vx * rawDt;
                p.y += p.vy * rawDt;
                p.z += p.vz * rawDt;
                p.vy -= 14 * rawDt;
                const lifeFrac = Math.max(0, p.life / p.maxLife);
                _dummy.position.set(p.x, p.y, p.z);
                _dummy.rotation.set(elapsed * 6 + i, elapsed * 5, 0);
                _dummy.scale.setScalar(p.scale * lifeFrac);
                _dummy.updateMatrix();
                sparkInst.setMatrixAt(i, _dummy.matrix);
                _color.setHex(p.colorHex);
                sparkInst.setColorAt(i, _color);
            }
            sparkInst.instanceMatrix.needsUpdate = true;
            if (sparkInst.instanceColor)
                sparkInst.instanceColor.needsUpdate = true;
            renderer.render(scene, camera);
            scheduler.scheduleNext(tick);
        };
        tick();
        return () => {
            scheduler.stop();
            resizeObserver.disconnect();
            playerRig.dispose();
            rivals.forEach((r) => r.rig.dispose());
            envTarget.dispose();
            geometries.forEach((g) => g.dispose());
            materials.forEach((m) => m.dispose());
            textures.forEach((t) => t.dispose());
            renderer.dispose();
        };
    }, []);
    const progressPct = computeRaceProgressPct(distanceM, RACE_DISTANCE_M);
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
              Turbo Code Racer 3D
            </h1>
            <p className="text-xs text-[#8D96A3]">
              Write 1 line of {language === 'cpp' ? 'C++' : 'JavaScript'} ({tier === 'oop' ? 'OOP' : tier}) code to fire Nitro Boost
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

      {/* Main 3D WebGL Grand Prix Viewport */}
      <div className="card-3d relative overflow-hidden rounded-2xl bg-[#8CC9FB]">
        <div ref={mountRef} data-testid="turbo-racer-3d-canvas" className="block h-[420px] w-full sm:h-[470px]"/>

        {/* Solid Opaque Machined Corner HUD (zero backdrop-blur over WebGL) */}
        {gameState === 'playing' && (<div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-4 rounded-xl border border-[#2C333F] border-b-[3px] border-b-[#0A0C0F] bg-[#14171CEB] px-4 py-2 shadow-lg tabular-nums">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D96A3]">
                  Speed
                </p>
                <p className={`font-mono text-lg font-semibold leading-tight ${nitroActive ? 'text-[#FF542E]' : 'text-[#F3F2EC]'}`}>
                  {speedKmh}{' '}
                  <span className="text-[11px] font-medium text-[#8D96A3]">km/h</span>
                </p>
              </div>
              <div className="h-7 w-px bg-[#262C36]"/>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D96A3]">
                  Distance
                </p>
                <p className="font-mono text-lg font-semibold leading-tight text-[#F3F2EC]">
                  {distanceM}
                  <span className="text-[11px] font-medium text-[#8D96A3]">/{RACE_DISTANCE_M}m</span>
                </p>
              </div>
              <div className="h-7 w-px bg-[#262C36]"/>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D96A3]">
                  Time
                </p>
                <p className={`font-mono text-lg font-semibold leading-tight ${timeLeft <= 12 ? 'text-[#FF542E]' : 'text-[#E5B454]'}`}>
                  {timeLeft}s
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-[#2C333F] border-b-[3px] border-b-[#0A0C0F] bg-[#14171CEB] px-4 py-2 shadow-lg tabular-nums">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#8D96A3]">
                  Nitro Streak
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

        {/* Race Progress Strip */}
        {gameState === 'playing' && (<div className="pointer-events-none absolute inset-x-4 bottom-4">
            <div className="h-2.5 w-full overflow-hidden rounded-full border border-[#2C333F] bg-[#14171C] p-0.5 shadow-md">
              <div className="h-full rounded-full bg-gradient-to-r from-[#22C58B] via-[#E5B454] to-[#FF542E] transition-all duration-150" style={{ width: `${progressPct}%` }}/>
            </div>
          </div>)}

        {/* TITLE OVERLAY (Asymmetric Left Panel — Full Crisp 3D Supercar Visible on Right) */}
        {gameState === 'title' && (<div className="pointer-events-none absolute inset-0 flex items-center justify-center p-5 sm:justify-start sm:pl-8">
            <div className="card-3d pointer-events-auto max-w-md rounded-2xl px-6 py-5 text-left sm:px-7 sm:py-6">
              {/* Custom Inline SVG Grand Prix Emblem Lockup */}
              <div className="flex items-center gap-2.5">
                <svg viewBox="0 0 36 36" className="h-9 w-9 shrink-0" aria-hidden="true">
                  <rect x="2" y="2" width="32" height="32" rx="8" fill="#FF542E"/>
                  <path d="M9 22L14 13H24L27 19L23 23H9Z" fill="#F3F2EC"/>
                  <circle cx="14" cy="23.5" r="2.6" fill="#101214" stroke="#F3F2EC" strokeWidth="1.2"/>
                  <circle cx="23.5" cy="23.5" r="2.6" fill="#101214" stroke="#F3F2EC" strokeWidth="1.2"/>
                  <path d="M5 17H10M4 20H8" stroke="#E5B454" strokeWidth="2.2" strokeLinecap="round"/>
                </svg>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F3F2EC]">
                  Turbo Code Racer <span className="italic text-[#E5B454]">3D</span>
                </h2>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[#A9B1BC]">
                Steer across the sunlit 3D Grand Prix highway and write 1 line of code to ignite
                Nitro Boost before the 2,800m checkered finish.
              </p>

              {/* Language & Tier Selectors */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <div className="tray-3d inline-flex rounded-lg p-1 text-xs font-semibold">
                  {['cpp', 'javascript'].map((lang) => (<button key={lang} type="button" onClick={() => setLanguage(lang)} className={`rounded-md px-3 py-1.5 transition ${language === lang
                    ? 'bg-[#FF542E] text-white shadow-[0_2px_0_#9E240A]'
                    : 'text-[#99A1AC] hover:text-[#F3F2EC]'}`}>
                      {lang === 'cpp' ? 'C++' : 'JavaScript'}
                    </button>))}
                </div>

                <div className="tray-3d inline-flex rounded-lg p-1 text-xs font-semibold">
                  {['beginner', 'fundamentals', 'oop'].map((t) => (<button key={t} type="button" onClick={() => setTier(t)} className={`rounded-md px-2.5 py-1.5 capitalize transition ${tier === t
                    ? 'bg-[#E5B454] text-[#14120D] shadow-[0_2px_0_#8A6118]'
                    : 'text-[#99A1AC] hover:text-[#F3F2EC]'}`}>
                      {t === 'oop' ? 'OOP' : t}
                    </button>))}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="button" data-start="true" onClick={startRace} className="btn-3d-vermilion inline-flex h-11 items-center gap-2 rounded-xl px-7 text-sm">
                  <Play className="h-4 w-4 fill-current"/>
                  Start Race
                </button>
                <span className="font-mono text-xs font-medium text-[#8D96A3]">
                  Best <strong className="text-[#F3F2EC]">{bestScore}</strong>
                </span>
              </div>

              <p className="mt-3.5 text-[11px] font-medium text-[#788290]">
                Left/Right Steer · 1-Line Code + Enter Boost · Esc Pause
              </p>
            </div>
          </div>)}

        {/* PAUSED MODAL */}
        {gameState === 'paused' && (<div className="absolute inset-0 flex items-center justify-center bg-[#0B0D10]/70 p-6 text-center">
            <div className="card-3d w-full max-w-sm rounded-2xl p-6">
              <h2 className="font-display text-2xl font-semibold text-[#F3F2EC]">Race Paused</h2>
              <p className="mt-1 font-mono text-xs text-[#8D96A3]">
                {distanceM}m / {RACE_DISTANCE_M}m · Score {score}
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button type="button" onClick={() => setGameState('playing')} className="btn-3d-vermilion inline-flex h-10 items-center gap-2 rounded-lg px-5 text-xs">
                  <Play className="h-3.5 w-3.5 fill-current"/>
                  Resume
                </button>
                <button type="button" onClick={startRace} className="btn-3d-obsidian inline-flex h-10 items-center gap-2 rounded-lg px-5 text-xs">
                  <RotateCcw className="h-3.5 w-3.5"/>
                  Restart
                </button>
              </div>
            </div>
          </div>)}

        {/* VICTORY / GAMEOVER MODAL */}
        {(gameState === 'victory' || gameState === 'gameover') && (<div className="absolute inset-0 flex items-center justify-center bg-[#0B0D10]/72 p-6 text-center">
            <div className="card-3d w-full max-w-md rounded-2xl p-6 sm:p-7">
              <div className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-widest ${gameState === 'victory' ? 'text-[#22C58B]' : 'text-[#FF542E]'}`}>
                <Flag className="h-4 w-4"/>
                {gameState === 'victory' ? 'Checkered Flag — Race Complete' : 'Time Expired'}
              </div>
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
                  <p className="text-[10px] font-semibold uppercase text-[#8D96A3]">Overtakes</p>
                  <p className="mt-0.5 font-mono text-sm font-semibold text-[#E5B454]">
                    {overtakes}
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
                <button type="button" data-start="true" onClick={startRace} className="btn-3d-vermilion inline-flex h-11 items-center gap-2 rounded-lg px-6 text-xs">
                  <RotateCcw className="h-4 w-4"/>
                  Race Again
                </button>
                <button type="button" onClick={onExit} className="btn-3d-obsidian inline-flex h-11 items-center rounded-lg px-5 text-xs">
                  Back to Games
                </button>
              </div>
            </div>
          </div>)}
      </div>

      {/* Machined Obsidian 1-Line Nitro Console */}
      <div className="card-3d rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-[#E5B454]">
              <Zap className="h-3.5 w-3.5 fill-current"/>
              Nitro Code Challenge · {language === 'cpp' ? 'C++' : 'JavaScript'} ·{' '}
              {tier === 'oop' ? 'OOP' : tier}
            </div>
            <p className="mt-1 text-base font-semibold text-[#F3F2EC]">{activeChallenge.prompt}</p>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => steerLane(-1)} disabled={gameState !== 'playing'} className="btn-3d-obsidian inline-flex h-9 items-center gap-1 rounded-lg px-3.5 text-xs disabled:opacity-40">
              <ChevronLeft className="h-4 w-4"/>
              Lane Left
            </button>
            <button type="button" onClick={() => steerLane(1)} disabled={gameState !== 'playing'} className="btn-3d-obsidian inline-flex h-9 items-center gap-1 rounded-lg px-3.5 text-xs disabled:opacity-40">
              Lane Right
              <ChevronRight className="h-4 w-4"/>
            </button>
          </div>
        </div>

        <form className="mt-3 flex flex-col gap-2.5 sm:flex-row" onSubmit={(e) => {
            e.preventDefault();
            submitCode(codeInput);
        }}>
          <input ref={inputRef} type="text" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} disabled={gameState !== 'playing'} placeholder={`Type 1 line: ${activeChallenge.placeholder}`} spellCheck={false} autoComplete="off" className="screen-3d-dark flex-1 rounded-lg px-4 py-2.5 font-mono text-sm text-[#F3F2EC] placeholder:text-[#68717D] focus:outline-2 focus:outline-[#FF542E] disabled:opacity-50"/>
          <button type="submit" disabled={gameState !== 'playing'} className="btn-3d-vermilion inline-flex h-11 items-center justify-center gap-2 rounded-lg px-6 text-sm disabled:opacity-40">
            <Zap className="h-4 w-4 fill-current"/>
            Fire Nitro
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-[#8D96A3]">Or pick the valid line:</span>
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
