import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  SAMPLE_GRAPH_EDGES,
  SAMPLE_GRAPH_NODES,
  type BinarySearchStep,
  type BstNode,
  type BstStep,
  type GraphStep,
  type LinkedListStep,
  type SortStep,
} from '../../dsa/visualizers';
import {
  WEIGHTED_GRAPH_EDGES,
  WEIGHTED_GRAPH_NODES,
  type DijkstraStep,
  type KnapsackDpStep,
  type NQueensStep,
  type QueueStep,
  type StackStep,
} from '../../dsa/advancedVisualizers';
import {
  computeBst3DLayout,
  computeLinearRowPositions,
  computeSortingBarLayouts,
  projectGraphNodeTo3D,
} from '../../dsa/visualizer3dMath';
import { getUndirectedEdgeKey, type GraphData } from '../../dsa/graphTraversal';
import { detectWebGLCapabilities } from '../../utils/webgl';
import { VisualizerStage, type VisualizerAlgoId } from './VisualizerStage';

// Reusable scratch math objects (zero per-frame GC)
const _up = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _fromVec = new THREE.Vector3();
const _toVec = new THREE.Vector3();
const _pulsePos = new THREE.Vector3();

/** Cached crisp CanvasTexture badge generator for 3D labels (numeric values, node IDs, weights) */
const labelTexCache = new Map<string, THREE.CanvasTexture>();

function getLabelTexture(
  text: string,
  bgColor = '#0E1726',
  borderColor = '#38BDF8',
  textColor = '#F8FAFC'
): THREE.CanvasTexture {
  const key = `${text}|${bgColor}|${borderColor}|${textColor}`;
  const existing = labelTexCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, 256, 128);
  const pad = 12;
  const r = 24;
  ctx.beginPath();
  ctx.roundRect(pad, pad, 256 - pad * 2, 128 - pad * 2, r);
  ctx.fillStyle = bgColor;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = textColor;
  const fontSize = text.length > 5 ? 36 : text.length > 3 ? 44 : 54;
  ctx.font = `700 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 66);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  labelTexCache.set(key, tex);
  return tex;
}

const LabelSprite: React.FC<{
  text: string;
  position: [number, number, number];
  scale?: [number, number, number];
  bg?: string;
  border?: string;
  color?: string;
}> = ({
  text,
  position,
  scale = [0.78, 0.39, 1],
  bg = 'rgba(11, 18, 30, 0.92)',
  border = '#38BDF8',
  color = '#F8FAFC',
}) => {
  const tex = useMemo(() => getLabelTexture(text, bg, border, color), [text, bg, border, color]);
  return (
    <sprite position={position} scale={scale}>
      <spriteMaterial map={tex} transparent depthTest={false} />
    </sprite>
  );
};

/** Studio IBL Environment (RoomEnvironment) + clean disposal */
const VisualizerStudioEnv: React.FC = () => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = target.texture;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
};

/** On software WebGL (demand frameloop), trigger an immediate fence-synced redraw whenever state changes */
const DemandSyncDriver: React.FC<{ triggerKey: string; isSoftwareGl: boolean }> = ({
  triggerKey,
  isSoftwareGl,
}) => {
  const { gl, invalidate } = useThree();

  useEffect(() => {
    if (!isSoftwareGl) return;
    let cancelled = false;
    let timerId = 0;

    invalidate();
    // Schedule 1 extra settled frame after fence sync so any damped target snaps cleanly
    const ctx = gl.getContext() as WebGL2RenderingContext;
    if (typeof ctx.fenceSync === 'function') {
      const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
      ctx.flush();
      const poll = () => {
        if (cancelled) {
          if (sync) ctx.deleteSync(sync);
          return;
        }
        const st = sync ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS) : ctx.SIGNALED;
        if (st === ctx.UNSIGNALED) {
          timerId = window.setTimeout(poll, 8);
        } else {
          if (sync) ctx.deleteSync(sync);
          timerId = window.setTimeout(() => {
            if (!cancelled) invalidate();
          }, 80);
        }
      };
      timerId = window.setTimeout(poll, 8);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [triggerKey, isSoftwareGl, gl, invalidate]);

  return null;
};

/** Smoothly glides camera into the preset vantage point on mount; cancels immediately on user OrbitControls drag */
const SmoothCameraRig: React.FC<{
  targetPos: [number, number, number];
  isSoftwareGl: boolean;
  userDraggingRef: React.MutableRefObject<boolean>;
}> = ({ targetPos, isSoftwareGl, userDraggingRef }) => {
  const { camera } = useThree();
  const settledRef = useRef(isSoftwareGl);

  useEffect(() => {
    if (isSoftwareGl) {
      camera.position.set(targetPos[0], targetPos[1], targetPos[2]);
      settledRef.current = true;
      return;
    }
    // Start slightly elevated and pulled back for a refined cinematic settle
    camera.position.set(targetPos[0], targetPos[1] + 0.9, targetPos[2] + 1.45);
    settledRef.current = false;
  }, [camera, targetPos, isSoftwareGl]);

  useFrame((_, delta) => {
    if (settledRef.current || userDraggingRef.current) {
      settledRef.current = true;
      return;
    }
    const dt = Math.min(delta, 0.05);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetPos[0], 5.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetPos[1], 5.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetPos[2], 5.5, dt);

    const dx = camera.position.x - targetPos[0];
    const dy = camera.position.y - targetPos[1];
    const dz = camera.position.z - targetPos[2];
    if (dx * dx + dy * dy + dz * dz < 0.0004) {
      camera.position.set(targetPos[0], targetPos[1], targetPos[2]);
      settledRef.current = true;
    }
  });

  return null;
};

/** Grounded architectural studio grid plinth with subtle rotating telemetry rings */
const StudioStageFloor: React.FC<{ isSoftwareGl: boolean }> = ({ isSoftwareGl }) => {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  const gridTex = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#090F1A';
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    const grad = ctx.createRadialGradient(256, 256, 40, 256, 256, 256);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
    grad.addColorStop(0.65, 'rgba(9, 15, 26, 0.15)');
    grad.addColorStop(1, 'rgba(8, 12, 20, 1)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => () => gridTex.dispose(), [gridTex]);

  useFrame((_, delta) => {
    if (isSoftwareGl) return;
    const dt = Math.min(delta, 0.05);
    if (outerRingRef.current) outerRingRef.current.rotation.z += dt * 0.14;
    if (innerRingRef.current) innerRingRef.current.rotation.z -= dt * 0.22;
  });

  return (
    <group position={[0, -1.85, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[7.2, 64]} />
        <meshStandardMaterial map={gridTex} metalness={0.35} roughness={0.62} />
      </mesh>
      <mesh ref={outerRingRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <torusGeometry args={[6.9, 0.028, 12, 72]} />
        <meshStandardMaterial
          color="#38BDF8"
          emissive="#0284C7"
          emissiveIntensity={0.65}
          metalness={0.8}
          roughness={0.22}
        />
      </mesh>
      <mesh ref={innerRingRef} rotation={[Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <torusGeometry args={[4.6, 0.014, 8, 64]} />
        <meshStandardMaterial
          color="#60A5FA"
          emissive="#1D4ED8"
          emissiveIntensity={0.45}
          metalness={0.82}
          roughness={0.24}
          transparent
          opacity={0.55}
        />
      </mesh>
    </group>
  );
};

/** 3D Cylinder Connector between two arbitrary 3D points with optional traveling energy pulse */
const EdgeBeam3D: React.FC<{
  from: [number, number, number];
  to: [number, number, number];
  color: string;
  emissive?: string;
  radius?: number;
  withArrowHead?: boolean;
  animatedPulse?: boolean;
  pulseSpeed?: number;
  isSoftwareGl?: boolean;
}> = ({
  from,
  to,
  color,
  emissive = '#000000',
  radius = 0.036,
  withArrowHead = false,
  animatedPulse = false,
  pulseSpeed = 1.4,
  isSoftwareGl = false,
}) => {
  const pulseRef = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0.5);

  const { position, quaternion, length, arrowPos } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    _dir.subVectors(b, a);
    const len = Math.max(0.01, _dir.length());
    _mid.addVectors(a, b).multiplyScalar(0.5);
    _quat.setFromUnitVectors(_up, _dir.clone().normalize());

    const headOffset = a.clone().lerp(b, 0.72);
    return {
      position: [_mid.x, _mid.y, _mid.z] as [number, number, number],
      quaternion: _quat.clone(),
      length: len,
      arrowPos: [headOffset.x, headOffset.y, headOffset.z] as [number, number, number],
    };
  }, [from, to]);

  useFrame((_, delta) => {
    if (!animatedPulse || !pulseRef.current) return;
    if (isSoftwareGl) {
      pulseRef.current.position.set(position[0], position[1], position[2]);
      return;
    }
    const dt = Math.min(delta, 0.05);
    progressRef.current = (progressRef.current + dt * pulseSpeed) % 1;
    _fromVec.set(from[0], from[1], from[2]);
    _toVec.set(to[0], to[1], to[2]);
    _pulsePos.lerpVectors(_fromVec, _toVec, progressRef.current);
    pulseRef.current.position.copy(_pulsePos);
  });

  return (
    <group>
      <mesh position={position} quaternion={quaternion}>
        <cylinderGeometry args={[radius, radius, length, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={emissive === '#000000' ? 0 : 0.78}
          metalness={0.65}
          roughness={0.28}
        />
      </mesh>
      {animatedPulse && (
        <mesh ref={pulseRef} position={position}>
          <sphereGeometry args={[radius * 2.55, 14, 14]} />
          <meshStandardMaterial
            color="#FFFFFF"
            emissive={color}
            emissiveIntensity={1.65}
            metalness={0.2}
            roughness={0.12}
          />
        </mesh>
      )}
      {withArrowHead && (
        <mesh position={arrowPos} quaternion={quaternion}>
          <coneGeometry args={[radius * 2.9, 0.24, 10]} />
          <meshStandardMaterial
            color={color}
            emissive={emissive}
            emissiveIntensity={0.75}
            metalness={0.7}
            roughness={0.24}
          />
        </mesh>
      )}
    </group>
  );
};

// =========================================================================
// 1. 3D SORTING / ARRAYS VISUALIZER
// =========================================================================
const SortingBar3D: React.FC<{
  x: number;
  height: number;
  width: number;
  value: number;
  index: number;
  state: 'idle' | 'comparing' | 'swapping' | 'pivot' | 'sorted';
  isSoftwareGl: boolean;
}> = ({ x, height, width, value, index, state, isSoftwareGl }) => {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const capRef = useRef<THREE.Mesh>(null);

  const palette = {
    idle: { color: '#294066', emissive: '#1D4ED8', ei: 0.14, border: '#38BDF8', lift: 0 },
    comparing: { color: '#FBBF24', emissive: '#D97706', ei: 0.65, border: '#FDE68A', lift: 0.2 },
    swapping: { color: '#FB7185', emissive: '#E11D48', ei: 0.85, border: '#FDA4AF', lift: 0.45 },
    pivot: { color: '#A78BFA', emissive: '#7C3AED', ei: 0.72, border: '#C4B5FD', lift: 0.25 },
    sorted: { color: '#34D399', emissive: '#059669', ei: 0.48, border: '#6EE7B7', lift: 0.06 },
  }[state];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.06);
    if (groupRef.current) {
      const targetY = -1.78 + palette.lift;
      groupRef.current.position.y = isSoftwareGl
        ? targetY
        : THREE.MathUtils.damp(groupRef.current.position.y, targetY, 8, dt);
      groupRef.current.position.x = isSoftwareGl
        ? x
        : THREE.MathUtils.damp(groupRef.current.position.x, x, 10, dt);
    }
    if (bodyRef.current) {
      const nextH = isSoftwareGl
        ? height
        : THREE.MathUtils.damp(bodyRef.current.scale.y, height, 10, dt);
      bodyRef.current.scale.y = nextH;
      bodyRef.current.position.y = nextH / 2;
      if (capRef.current) {
        capRef.current.position.y = nextH + 0.04;
      }
    }
  });

  return (
    <group ref={groupRef} position={[x, -1.78 + palette.lift, 0]}>
      {/* Base socket pedestal */}
      <mesh position={[0, 0.04, 0]}>
        <boxGeometry args={[width * 1.15, 0.08, width * 1.15]} />
        <meshStandardMaterial color="#152133" metalness={0.82} roughness={0.32} />
      </mesh>
      {/* Dynamic metallic data pillar */}
      <mesh ref={bodyRef} position={[0, height / 2, 0]} scale={[1, height, 1]}>
        <boxGeometry args={[width, 1, width]} />
        <meshStandardMaterial
          color={palette.color}
          emissive={palette.emissive}
          emissiveIntensity={palette.ei}
          metalness={0.55}
          roughness={0.24}
        />
      </mesh>
      {/* Glowing top energy cap */}
      <mesh ref={capRef} position={[0, height + 0.04, 0]}>
        <boxGeometry args={[width * 1.04, 0.07, width * 1.04]} />
        <meshStandardMaterial
          color="#E0F2FE"
          emissive={palette.emissive}
          emissiveIntensity={0.85}
          metalness={0.85}
          roughness={0.14}
        />
      </mesh>
      <LabelSprite
        text={String(value)}
        position={[0, height + 0.44, 0]}
        scale={[0.68, 0.34, 1]}
        border={palette.border}
      />
      <LabelSprite
        text={`[${index}]`}
        position={[0, -0.22, width * 0.85]}
        scale={[0.52, 0.26, 1]}
        bg="rgba(9,13,20,0.85)"
        border="#273752"
        color="#94A3B8"
      />
    </group>
  );
};

const Sorting3DScene: React.FC<{ step: SortStep; isSoftwareGl: boolean }> = ({
  step,
  isSoftwareGl,
}) => {
  const layouts = useMemo(() => computeSortingBarLayouts(step.array, 2.65, 0.38), [step.array]);
  return (
    <group>
      {layouts.map((bar) => {
        const st = step.swapping.includes(bar.index)
          ? 'swapping'
          : step.comparing.includes(bar.index)
            ? 'comparing'
            : step.pivot === bar.index
              ? 'pivot'
              : step.sorted.includes(bar.index)
                ? 'sorted'
                : 'idle';
        return (
          <SortingBar3D
            key={`${bar.index}-${step.array.length}`}
            x={bar.x}
            height={bar.height}
            width={bar.width}
            value={bar.value}
            index={bar.index}
            state={st}
            isSoftwareGl={isSoftwareGl}
          />
        );
      })}
    </group>
  );
};

// =========================================================================
// 2. 3D BINARY SEARCH VISUALIZER
// =========================================================================
const BinarySearch3DScene: React.FC<{ step: BinarySearchStep }> = ({ step }) => {
  const xs = useMemo(() => computeLinearRowPositions(step.array.length, 1.08), [step.array.length]);
  return (
    <group position={[0, -0.25, 0]}>
      {/* Memory rail */}
      <mesh position={[0, -0.62, 0]}>
        <boxGeometry args={[Math.max(4, step.array.length * 1.15), 0.1, 1.25]} />
        <meshStandardMaterial color="#121C2C" metalness={0.78} roughness={0.35} />
      </mesh>
      {step.array.map((val, idx) => {
        const x = xs[idx];
        const inWindow = idx >= step.low && idx <= step.high;
        const isMid = step.mid === idx;
        const isFound = step.foundIndex === idx;
        const isLow = idx === step.low;
        const isHigh = idx === step.high;

        const color = isFound
          ? '#10B981'
          : isMid
            ? '#F59E0B'
            : inWindow
              ? '#2563EB'
              : '#182233';
        const emissive = isFound
          ? '#059669'
          : isMid
            ? '#D97706'
            : inWindow
              ? '#1D4ED8'
              : '#000000';
        const yLift = isFound ? 0.55 : isMid ? 0.35 : inWindow ? 0.08 : -0.18;

        const ptrLabel = [isLow ? 'L' : '', isMid ? 'M' : '', isHigh ? 'H' : '']
          .filter(Boolean)
          .join('/');

        return (
          <group key={idx} position={[x, yLift, 0]}>
            <mesh>
              <boxGeometry args={[0.84, 0.84, 0.84]} />
              <meshStandardMaterial
                color={color}
                emissive={emissive}
                emissiveIntensity={isFound || isMid ? 0.72 : inWindow ? 0.25 : 0}
                metalness={0.55}
                roughness={0.25}
                transparent={!inWindow && !isFound}
                opacity={!inWindow && !isFound ? 0.38 : 1}
              />
            </mesh>
            <LabelSprite
              text={String(val)}
              position={[0, 0.05, 0.56]}
              scale={[0.62, 0.31, 1]}
              border={isFound ? '#6EE7B7' : isMid ? '#FDE68A' : '#38BDF8'}
            />
            {ptrLabel && (
              <LabelSprite
                text={ptrLabel}
                position={[0, 0.88, 0]}
                scale={[0.58, 0.29, 1]}
                bg="#0C1628"
                border={isMid ? '#F59E0B' : '#22D3EE'}
                color={isMid ? '#FDE68A' : '#67E8F9'}
              />
            )}
          </group>
        );
      })}
    </group>
  );
};

// =========================================================================
// 3. 3D LINKED LIST REVERSAL VISUALIZER
// =========================================================================
const LinkedList3DScene: React.FC<{ step: LinkedListStep }> = ({ step }) => {
  const xs = useMemo(() => computeLinearRowPositions(step.values.length, 1.55), [step.values.length]);

  return (
    <group position={[0, -0.15, 0]}>
      {step.values.map((val, idx) => {
        const x = xs[idx];
        const isPrev = step.prevIdx === idx;
        const isCurr = step.currIdx === idx;
        const isNext = step.nextIdx === idx;
        const isReversed = step.reversedEdges.includes(idx);

        const color = isCurr
          ? '#F59E0B'
          : isPrev
            ? '#10B981'
            : isNext
              ? '#06B6D4'
              : '#1E3A63';
        const emissive = isCurr
          ? '#D97706'
          : isPrev
            ? '#059669'
            : isNext
              ? '#0891B2'
              : '#1D4ED8';

        const ptrText = [isPrev ? 'prev' : '', isCurr ? 'curr' : '', isNext ? 'next' : '']
          .filter(Boolean)
          .join('·');

        return (
          <group key={idx}>
            {/* Composite 3-part node capsule */}
            <group position={[x, isCurr ? 0.25 : 0, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.42, 0.42, 0.72, 20]} />
                <meshStandardMaterial
                  color={color}
                  emissive={emissive}
                  emissiveIntensity={isCurr || isPrev ? 0.65 : 0.28}
                  metalness={0.62}
                  roughness={0.24}
                />
              </mesh>
              <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                <torusGeometry args={[0.44, 0.035, 12, 32]} />
                <meshStandardMaterial color="#CBD5E1" metalness={0.88} roughness={0.18} />
              </mesh>
              <LabelSprite
                text={String(val)}
                position={[0, 0, 0.56]}
                scale={[0.64, 0.32, 1]}
                border={isCurr ? '#FDE68A' : isPrev ? '#6EE7B7' : '#38BDF8'}
              />
              {ptrText && (
                <LabelSprite
                  text={ptrText}
                  position={[0, 0.85, 0]}
                  scale={[0.85, 0.32, 1]}
                  bg="#0B1322"
                  border={isCurr ? '#F59E0B' : '#22D3EE'}
                  color={isCurr ? '#FDE68A' : '#67E8F9'}
                />
              )}
            </group>

            {/* Directional next pointer arrow (flips left when edge reversed!) */}
            {idx < step.values.length - 1 && (
              <EdgeBeam3D
                from={isReversed ? [xs[idx + 1] - 0.42, 0, 0] : [x + 0.42, 0, 0]}
                to={isReversed ? [x + 0.42, 0, 0] : [xs[idx + 1] - 0.42, 0, 0]}
                color={isReversed ? '#34D399' : '#38BDF8'}
                emissive={isReversed ? '#059669' : '#0284C7'}
                radius={0.04}
                withArrowHead
              />
            )}
          </group>
        );
      })}
    </group>
  );
};

// =========================================================================
// 4. 3D STACK (LIFO) VISUALIZER
// =========================================================================
const Stack3DScene: React.FC<{ step: StackStep }> = ({ step }) => {
  const tokenXs = useMemo(
    () => computeLinearRowPositions(step.expression.length, 0.72),
    [step.expression.length]
  );
  return (
    <group>
      {/* Left/Front: Token Input Stream Rail */}
      <group position={[-1.4, -0.8, 0.8]}>
        {step.expression.split('').map((ch, idx) => {
          const isCur = idx === step.index;
          const isPast = idx < step.index;
          const color = isCur
            ? step.valid === false
              ? '#F43F5E'
              : '#F59E0B'
            : isPast
              ? '#10B981'
              : '#1E2D45';
          return (
            <group key={idx} position={[tokenXs[idx] * 0.78, isCur ? 0.35 : 0, 0]}>
              <mesh>
                <boxGeometry args={[0.48, 0.56, 0.48]} />
                <meshStandardMaterial
                  color={color}
                  emissive={isCur ? color : '#000000'}
                  emissiveIntensity={isCur ? 0.65 : 0}
                  metalness={0.55}
                  roughness={0.28}
                />
              </mesh>
              <LabelSprite
                text={ch}
                position={[0, 0.56, 0]}
                scale={[0.46, 0.25, 1]}
                border={isCur ? '#FDE68A' : '#33486B'}
              />
            </group>
          );
        })}
      </group>

      {/* Right: Illuminated Vertical LIFO Stack Chamber */}
      <group position={[2.25, -1.65, -0.35]}>
        {/* Metallic base & vertical glass corner rails */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[1.65, 0.12, 1.3]} />
          <meshStandardMaterial color="#182438" metalness={0.85} roughness={0.25} />
        </mesh>
        {[
          [-0.78, -0.58],
          [0.78, -0.58],
          [-0.78, 0.58],
          [0.78, 0.58],
        ].map(([rx, rz], i) => (
          <mesh key={i} position={[rx, 1.85, rz]}>
            <cylinderGeometry args={[0.03, 0.03, 3.6, 8]} />
            <meshStandardMaterial
              color="#38BDF8"
              emissive="#0284C7"
              emissiveIntensity={0.55}
              metalness={0.8}
              roughness={0.2}
            />
          </mesh>
        ))}

        {/* Stacked LIFO blocks */}
        {step.stack.map((sym, i) => {
          const isTop = i === step.stack.length - 1;
          const y = 0.36 + i * 0.54;
          return (
            <group key={`${i}-${sym}`} position={[0, y, 0]}>
              <mesh>
                <boxGeometry args={[1.32, 0.44, 0.96]} />
                <meshStandardMaterial
                  color={isTop ? '#22D3EE' : '#2563EB'}
                  emissive={isTop ? '#0891B2' : '#1D4ED8'}
                  emissiveIntensity={isTop ? 0.72 : 0.25}
                  metalness={0.62}
                  roughness={0.22}
                />
              </mesh>
              <LabelSprite
                text={isTop ? `${sym} TOP` : sym}
                position={[0, 0, 0.62]}
                scale={[0.85, 0.34, 1]}
                border={isTop ? '#67E8F9' : '#60A5FA'}
              />
            </group>
          );
        })}
      </group>
    </group>
  );
};

// =========================================================================
// 5. 3D QUEUE (FIFO) VISUALIZER
// =========================================================================
const Queue3DScene: React.FC<{ step: QueueStep }> = ({ step }) => {
  const xs = useMemo(
    () => computeLinearRowPositions(Math.max(1, step.queue.length), 1.32),
    [step.queue.length]
  );
  return (
    <group position={[0, -0.35, 0]}>
      {/* FIFO Glowing Track Channel */}
      <mesh position={[0, -0.58, 0]}>
        <boxGeometry args={[7.4, 0.14, 1.55]} />
        <meshStandardMaterial color="#101B2D" metalness={0.82} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.49, 0.74]}>
        <boxGeometry args={[7.4, 0.06, 0.06]} />
        <meshStandardMaterial color="#22D3EE" emissive="#0284C7" emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, -0.49, -0.74]}>
        <boxGeometry args={[7.4, 0.06, 0.06]} />
        <meshStandardMaterial color="#22D3EE" emissive="#0284C7" emissiveIntensity={0.8} />
      </mesh>

      {/* FRONT & REAR Pylon Beacons */}
      <LabelSprite
        text="FRONT →"
        position={[-3.35, 1.05, 0]}
        scale={[1.05, 0.38, 1]}
        bg="#0A201A"
        border="#34D399"
        color="#6EE7B7"
      />
      <LabelSprite
        text="← REAR"
        position={[3.35, 1.05, 0]}
        scale={[1.0, 0.38, 1]}
        bg="#0B1B2E"
        border="#38BDF8"
        color="#7DD3FC"
      />

      {step.queue.map((val, idx) => {
        const isFront = idx === 0;
        const isRear = idx === step.queue.length - 1;
        const isActive = step.activeValue === val && (isFront || isRear);
        const color = isFront
          ? '#10B981'
          : isRear && step.operation === 'enqueue'
            ? '#22D3EE'
            : '#2563EB';
        const emissive = isFront ? '#059669' : isRear ? '#0891B2' : '#1D4ED8';
        return (
          <group key={`${idx}-${val}`} position={[xs[idx], isActive ? 0.28 : 0.02, 0]}>
            <mesh>
              <boxGeometry args={[0.96, 0.86, 0.96]} />
              <meshStandardMaterial
                color={color}
                emissive={emissive}
                emissiveIntensity={isActive ? 0.75 : 0.32}
                metalness={0.58}
                roughness={0.24}
              />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.0, 0.06, 1.0]} />
              <meshStandardMaterial
                color="#E0F2FE"
                emissive={emissive}
                emissiveIntensity={0.8}
                metalness={0.85}
                roughness={0.15}
              />
            </mesh>
            <LabelSprite
              text={String(val)}
              position={[0, 0.02, 0.62]}
              scale={[0.64, 0.32, 1]}
              border={isFront ? '#6EE7B7' : '#38BDF8'}
            />
          </group>
        );
      })}
    </group>
  );
};

// =========================================================================
// 6. 3D BINARY SEARCH TREE VISUALIZER (WITH SMOOTH DAMPED NODE ANIMATION)
// =========================================================================
const BstNode3D: React.FC<{
  value: number;
  pos: { x: number; y: number; z: number };
  index: number;
  isFound: boolean;
  isActive: boolean;
  isVisited: boolean;
  isSoftwareGl: boolean;
}> = ({ value, pos, index, isFound, isActive, isVisited, isSoftwareGl }) => {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const haloRef = useRef<THREE.Mesh>(null);

  const color = isFound
    ? '#10B981'
    : isActive
      ? '#F59E0B'
      : isVisited
        ? '#3B82F6'
        : '#1C2C46';
  const emissive = isFound
    ? '#059669'
    : isActive
      ? '#D97706'
      : isVisited
        ? '#1D4ED8'
        : '#0F172A';
  const targetScale = isFound ? 1.18 : isActive ? 1.15 : isVisited ? 1.04 : 1.0;

  useFrame((state, delta) => {
    if (isSoftwareGl) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      const bob = Math.sin(t * 1.7 + index * 0.85) * 0.045;
      groupRef.current.position.y = pos.y + bob;
      const nextS = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, dt);
      groupRef.current.scale.setScalar(nextS);
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * (isActive || isFound ? 1.15 : 0.35);
    }
    if (haloRef.current) {
      haloRef.current.rotation.z -= dt * 1.5;
    }
  });

  return (
    <group ref={groupRef} position={[pos.x, pos.y, pos.z]}>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={isFound || isActive ? 0.82 : isVisited ? 0.44 : 0.14}
          metalness={0.62}
          roughness={0.22}
        />
      </mesh>
      {(isActive || isFound) && (
        <mesh ref={haloRef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.55, 0.036, 10, 32]} />
          <meshStandardMaterial
            color={isFound ? '#6EE7B7' : '#FDE68A'}
            emissive={isFound ? '#10B981' : '#F59E0B'}
            emissiveIntensity={0.95}
          />
        </mesh>
      )}
      <LabelSprite
        text={String(value)}
        position={[0, 0.04, 0.48]}
        scale={[0.58, 0.3, 1]}
        border={isFound ? '#6EE7B7' : isActive ? '#FDE68A' : '#38BDF8'}
      />
    </group>
  );
};

const Bst3DScene: React.FC<{ step: BstStep; bstRoot: BstNode | null; isSoftwareGl: boolean }> = ({
  step,
  bstRoot,
  isSoftwareGl,
}) => {
  const nodes = useMemo(() => computeBst3DLayout(bstRoot), [bstRoot]);
  const byId = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  return (
    <group position={[0, -1.15, 0]}>
      {nodes.map((n) => {
        if (n.parentId === null) return null;
        const p = byId.get(n.parentId);
        if (!p) return null;
        const active = step.pathIds.includes(n.id) && step.pathIds.includes(p.id);
        return (
          <EdgeBeam3D
            key={`edge-${n.id}`}
            from={[p.pos.x, p.pos.y, p.pos.z]}
            to={[n.pos.x, n.pos.y, n.pos.z]}
            color={active ? '#22D3EE' : '#2C4164'}
            emissive={active ? '#0284C7' : '#000000'}
            radius={active ? 0.052 : 0.03}
            animatedPulse={active}
            pulseSpeed={1.3}
            isSoftwareGl={isSoftwareGl}
          />
        );
      })}

      {nodes.map((n, idx) => (
        <BstNode3D
          key={n.id}
          value={n.value}
          pos={n.pos}
          index={idx}
          isFound={step.foundId === n.id}
          isActive={step.activeNodeId === n.id}
          isVisited={step.visitedIds.includes(n.id)}
          isSoftwareGl={isSoftwareGl}
        />
      ))}
    </group>
  );
};

// =========================================================================
// 7. 3D GRAPH (BFS / DFS / DIJKSTRA) VISUALIZER WITH LIVE MOTION & RANDOM GRAPH SYNC
// =========================================================================
const GraphNode3D: React.FC<{
  label: string;
  pos: { x: number; y: number; z: number };
  index: number;
  isCur: boolean;
  isSettled: boolean;
  isRelaxed: boolean;
  isVisited: boolean;
  inFrontier: boolean;
  isDijkstra: boolean;
  isSoftwareGl: boolean;
}> = ({
  label,
  pos,
  index,
  isCur,
  isSettled,
  isRelaxed,
  isVisited,
  inFrontier,
  isDijkstra,
  isSoftwareGl,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);

  const color = isCur
    ? '#F59E0B'
    : isSettled
      ? '#10B981'
      : isRelaxed || inFrontier
        ? '#06B6D4'
        : isVisited
          ? '#3B82F6'
          : '#1B2C47';
  const emissive = isCur
    ? '#D97706'
    : isSettled
      ? '#059669'
      : isRelaxed || inFrontier
        ? '#0891B2'
        : isVisited
          ? '#1D4ED8'
          : '#0F172A';
  const targetScale = isCur ? 1.18 : isSettled || isRelaxed || inFrontier ? 1.07 : isVisited ? 1.03 : 1.0;

  useFrame((state, delta) => {
    if (isSoftwareGl) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      const levitation = Math.sin(t * 1.65 + index * 0.92) * 0.065;
      const activeLift = isCur ? 0.14 : 0;
      const targetY = pos.y + levitation + activeLift;
      groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, pos.x, 7, dt);
      groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, targetY, 7, dt);
      groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, pos.z, 7, dt);
      const nextS = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 8, dt);
      groupRef.current.scale.setScalar(nextS);
    }
    if (coreRef.current) {
      coreRef.current.rotation.y += dt * (isCur ? 1.55 : isVisited || inFrontier ? 0.65 : 0.28);
      coreRef.current.rotation.x = Math.sin(t * 0.9 + index) * 0.12;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * (isCur ? 1.8 : 0.48);
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.x = Math.PI / 3 + Math.sin(t * 1.1 + index) * 0.25;
      outerRingRef.current.rotation.y -= dt * 1.35;
    }
  });

  return (
    <group ref={groupRef} position={[pos.x, pos.y, pos.z]}>
      <mesh ref={coreRef}>
        <octahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={isCur || isSettled || isRelaxed ? 0.78 : isVisited ? 0.4 : 0.14}
          metalness={0.65}
          roughness={0.22}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.56, 0.026, 10, 32]} />
        <meshStandardMaterial
          color={isCur ? '#FDE68A' : isSettled ? '#6EE7B7' : '#38BDF8'}
          emissive={emissive}
          emissiveIntensity={isCur || isSettled ? 0.9 : 0.28}
          metalness={0.82}
          roughness={0.18}
        />
      </mesh>
      {isCur && (
        <mesh ref={outerRingRef} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[0.7, 0.018, 8, 36]} />
          <meshStandardMaterial
            color="#FDE68A"
            emissive="#F59E0B"
            emissiveIntensity={0.95}
            metalness={0.85}
            roughness={0.16}
          />
        </mesh>
      )}
      <LabelSprite
        text={label}
        position={[0, 0.72, 0]}
        scale={[isDijkstra ? 0.84 : 0.56, 0.32, 1]}
        border={isCur ? '#FDE68A' : isSettled ? '#6EE7B7' : '#38BDF8'}
      />
    </group>
  );
};

const Graph3DScene: React.FC<{
  algoId: 'bfs' | 'dfs' | 'dijkstra';
  step: GraphStep | DijkstraStep;
  graphData?: GraphData;
  playbackSpeedMs?: number;
  isSoftwareGl: boolean;
}> = ({ algoId, step, graphData, playbackSpeedMs = 550, isSoftwareGl }) => {
  const isDijkstra = algoId === 'dijkstra';
  const rawNodes = isDijkstra ? WEIGHTED_GRAPH_NODES : (graphData?.nodes ?? SAMPLE_GRAPH_NODES);
  const pulseSpeed = Math.min(3.4, Math.max(0.7, 780 / Math.max(120, playbackSpeedMs)));

  const nodes3D = useMemo(
    () =>
      rawNodes.map((n, idx) => ({
        ...n,
        pos: projectGraphNodeTo3D(n, idx),
      })),
    [rawNodes]
  );
  const byId = useMemo(() => new Map(nodes3D.map((n) => [n.id, n])), [nodes3D]);

  const edges = isDijkstra
    ? WEIGHTED_GRAPH_EDGES
    : (graphData?.edges ?? SAMPLE_GRAPH_EDGES).map((e) => ({ ...e, weight: null as number | null }));

  const dij = isDijkstra ? (step as DijkstraStep) : null;
  const trav = !isDijkstra ? (step as GraphStep) : null;

  const traversedSet = useMemo(() => {
    const set = new Set<string>();
    if (trav?.traversedEdges) {
      for (const [u, v] of trav.traversedEdges) {
        set.add(getUndirectedEdgeKey(u, v));
      }
    }
    return set;
  }, [trav?.traversedEdges]);

  return (
    <group position={[0, -0.65, 0]}>
      {edges.map((e) => {
        const a = byId.get(e.from);
        const b = byId.get(e.to);
        if (!a || !b) return null;
        const activeEdge = isDijkstra ? dij!.activeEdge : trav!.activeEdge;
        const isAct =
          Boolean(activeEdge) &&
          ((activeEdge![0] === e.from && activeEdge![1] === e.to) ||
            (activeEdge![1] === e.from && activeEdge![0] === e.to));
        const isTree = isDijkstra
          ? dij!.previous[e.to] === e.from || dij!.previous[e.from] === e.to
          : traversedSet.has(getUndirectedEdgeKey(e.from, e.to));

        const mx = (a.pos.x + b.pos.x) / 2;
        const my = (a.pos.y + b.pos.y) / 2 + 0.16;
        const mz = (a.pos.z + b.pos.z) / 2;

        return (
          <group key={`${e.from}-${e.to}`}>
            <EdgeBeam3D
              from={[a.pos.x, a.pos.y, a.pos.z]}
              to={[b.pos.x, b.pos.y, b.pos.z]}
              color={isAct ? '#F59E0B' : isTree ? '#38BDF8' : '#2C4266'}
              emissive={isAct ? '#D97706' : isTree ? '#0284C7' : '#000000'}
              radius={isAct ? 0.055 : isTree ? 0.044 : 0.026}
              animatedPulse={isAct}
              pulseSpeed={pulseSpeed}
              isSoftwareGl={isSoftwareGl}
            />
            {e.weight !== null && (
              <LabelSprite
                text={String(e.weight)}
                position={[mx, my, mz + 0.15]}
                scale={[0.42, 0.24, 1]}
                bg="rgba(10,16,28,0.92)"
                border={isAct ? '#F59E0B' : '#334B72'}
              />
            )}
          </group>
        );
      })}

      {nodes3D.map((n, idx) => {
        const isCur = isDijkstra ? dij!.current === n.id : trav!.current === n.id;
        const isSettled = isDijkstra ? dij!.settled.includes(n.id) : false;
        const isRelaxed = isDijkstra ? dij!.relaxedNode === n.id : false;
        const isVisited = !isDijkstra ? trav!.visited.includes(n.id) : false;
        const inFrontier = !isDijkstra ? trav!.frontier.includes(n.id) : false;
        const distVal = isDijkstra ? dij!.distances[n.id] : null;
        const label =
          isDijkstra && distVal !== null
            ? `${n.id}:${distVal === Infinity ? '∞' : distVal}`
            : n.id;

        return (
          <GraphNode3D
            key={n.id}
            label={label}
            pos={n.pos}
            index={idx}
            isCur={isCur}
            isSettled={isSettled}
            isRelaxed={isRelaxed}
            isVisited={isVisited}
            inFrontier={inFrontier}
            isDijkstra={isDijkstra}
            isSoftwareGl={isSoftwareGl}
          />
        );
      })}
    </group>
  );
};

// =========================================================================
// 8. 3D KNAPSACK DP MATRIX & N-QUEENS BOARD
// =========================================================================
const Knapsack3DScene: React.FC<{ step: KnapsackDpStep }> = ({ step }) => {
  const rows = step.dp.length;
  const cols = step.capacity + 1;
  const maxVal = Math.max(1, ...step.dp.flat());
  const isSource = (r: number, c: number) =>
    step.sourceCells.some(([sr, sc]) => sr === r && sc === c);

  return (
    <group position={[0, -1.6, 0]}>
      {step.dp.map((row, r) =>
        row.map((val, c) => {
          const x = (c - (cols - 1) / 2) * 0.72;
          const z = (r - (rows - 1) / 2) * 0.78;
          const h = 0.16 + (val / maxVal) * 2.2;
          const active = step.activeCell?.[0] === r && step.activeCell?.[1] === c;
          const src = isSource(r, c);
          const color = active ? '#F59E0B' : src ? '#22D3EE' : val > 0 ? '#2563EB' : '#162133';
          const emissive = active ? '#D97706' : src ? '#0891B2' : val > 0 ? '#1E40AF' : '#000000';

          return (
            <group key={`${r}-${c}`} position={[x, 0, z]}>
              <mesh position={[0, h / 2, 0]}>
                <boxGeometry args={[0.56, h, 0.56]} />
                <meshStandardMaterial
                  color={color}
                  emissive={emissive}
                  emissiveIntensity={active ? 0.8 : src ? 0.55 : val > 0 ? 0.25 : 0}
                  metalness={0.58}
                  roughness={0.26}
                />
              </mesh>
              {(active || (r === rows - 1 && c === cols - 1 && val > 0)) && (
                <LabelSprite
                  text={String(val)}
                  position={[0, h + 0.36, 0]}
                  scale={[0.52, 0.26, 1]}
                  border={active ? '#FDE68A' : '#6EE7B7'}
                />
              )}
            </group>
          );
        })
      )}
    </group>
  );
};

const NQueens3DScene: React.FC<{ step: NQueensStep }> = ({ step }) => {
  const n = step.n;
  const tile = 0.92;
  const offset = ((n - 1) * tile) / 2;

  return (
    <group position={[0, -1.35, 0]}>
      <mesh position={[0, -0.1, 0]}>
        <boxGeometry args={[n * tile + 0.45, 0.18, n * tile + 0.45]} />
        <meshStandardMaterial color="#0F1828" metalness={0.8} roughness={0.3} />
      </mesh>
      {Array.from({ length: n }).map((_, r) =>
        Array.from({ length: n }).map((__, c) => {
          const x = c * tile - offset;
          const z = r * tile - offset;
          const hasQueen = step.queens[r] === c;
          const isTesting = step.testingCell?.[0] === r && step.testingCell?.[1] === c;
          const dark = (r + c) % 2 === 1;

          let tileColor = dark ? '#132035' : '#1F3252';
          let tileEmissive = '#000000';
          if (isTesting && step.conflict) {
            tileColor = '#F43F5E';
            tileEmissive = '#BE123C';
          } else if (isTesting) {
            tileColor = '#F59E0B';
            tileEmissive = '#B45309';
          } else if (hasQueen && step.solved) {
            tileColor = '#10B981';
            tileEmissive = '#047857';
          }

          return (
            <group key={`${r}-${c}`} position={[x, 0, z]}>
              <mesh position={[0, 0.04, 0]}>
                <boxGeometry args={[tile * 0.94, 0.08, tile * 0.94]} />
                <meshStandardMaterial
                  color={tileColor}
                  emissive={tileEmissive}
                  emissiveIntensity={tileEmissive === '#000000' ? 0 : 0.65}
                  metalness={0.45}
                  roughness={0.35}
                />
              </mesh>
              {hasQueen && (
                /* Composite 3-part 3D Queen figurine */
                <group position={[0, 0.1, 0]}>
                  <mesh position={[0, 0.08, 0]}>
                    <cylinderGeometry args={[0.26, 0.3, 0.16, 18]} />
                    <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
                  </mesh>
                  <mesh position={[0, 0.44, 0]}>
                    <coneGeometry args={[0.24, 0.62, 16]} />
                    <meshStandardMaterial
                      color={step.solved ? '#34D399' : '#38BDF8'}
                      emissive={step.solved ? '#059669' : '#0284C7'}
                      emissiveIntensity={0.6}
                      metalness={0.68}
                      roughness={0.22}
                    />
                  </mesh>
                  <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.14, 0.038, 10, 20]} />
                    <meshStandardMaterial
                      color="#FDE68A"
                      emissive="#F59E0B"
                      emissiveIntensity={0.7}
                      metalness={0.9}
                      roughness={0.14}
                    />
                  </mesh>
                </group>
              )}
            </group>
          );
        })
      )}
    </group>
  );
};

// =========================================================================
// MAIN 3D VISUALIZER STAGE COMPONENT (WITH WEBGL FALLBACK)
// =========================================================================
interface Visualizer3DStageProps {
  algoId: VisualizerAlgoId;
  step: unknown;
  bstRoot: BstNode | null;
  stepIdx: number;
  graphData?: GraphData;
  playbackSpeedMs?: number;
}

export const Visualizer3DStage: React.FC<Visualizer3DStageProps> = ({
  algoId,
  step,
  bstRoot,
  stepIdx,
  graphData,
  playbackSpeedMs,
}) => {
  const [{ supported, isSoftwareGl }] = useState(() => detectWebGLCapabilities());
  const [contextLost, setContextLost] = useState(false);
  const userDraggingRef = useRef(false);

  const cameraPreset = useMemo<{
    pos: [number, number, number];
    target: [number, number, number];
  }>(() => {
    if (algoId === 'knapsack' || algoId === 'n-queens') {
      return { pos: [0, 5.2, 6.8], target: [0, -0.4, 0] };
    }
    if (algoId === 'bst') {
      return { pos: [0, 0.65, 9.6], target: [0, 0.15, 0] };
    }
    if (algoId === 'bfs' || algoId === 'dfs' || algoId === 'dijkstra') {
      return { pos: [0, 1.05, 10.2], target: [0, 0.05, 0] };
    }
    if (algoId === 'stack-parens') {
      return { pos: [0.3, 1.85, 9.6], target: [0.2, -0.1, 0] };
    }
    return { pos: [0, 1.75, 10.4], target: [0, -0.15, 0] };
  }, [algoId]);

  if (!supported || contextLost) {
    return (
      <div className="space-y-2">
        <div className="text-[11px] font-mono text-amber-300 px-3 py-1.5 rounded bg-[#131A26] border border-[#24324A]">
          WebGL 3D rendering is unavailable on this device — showing interactive 2D schematic view.
        </div>
        <VisualizerStage algoId={algoId} step={step} bstRoot={bstRoot} graphData={graphData} />
      </div>
    );
  }

  const triggerKey = `${algoId}-${stepIdx}-${graphData?.id ?? 'default'}`;

  return (
    <div
      data-testid="visualizer-3d-stage"
      className="relative w-full h-[380px] sm:h-[420px] rounded-xl overflow-hidden bg-[#080C14] border border-[#1E2B42]"
    >
      <Canvas
        key={algoId}
        frameloop={isSoftwareGl ? 'demand' : 'always'}
        dpr={isSoftwareGl ? 1 : [1, 1.75]}
        camera={{ position: cameraPreset.pos, fov: 42, near: 0.1, far: 80 }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          alpha: false,
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.15;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          const dom = gl.domElement;
          dom.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          dom.addEventListener('webglcontextrestored', () => setContextLost(false));
        }}
      >
        <color attach="background" args={['#080C14']} />
        <fog attach="fog" args={['#080C14', 11, 28]} />

        <VisualizerStudioEnv />
        <DemandSyncDriver triggerKey={triggerKey} isSoftwareGl={isSoftwareGl} />
        <SmoothCameraRig
          targetPos={cameraPreset.pos}
          isSoftwareGl={isSoftwareGl}
          userDraggingRef={userDraggingRef}
        />

        {/* Studio 3-point warm/cool cyan-blue lighting rig */}
        <hemisphereLight args={['#93C5FD', '#090E18', 0.65]} />
        <directionalLight position={[6, 9, 7]} intensity={2.2} color="#FFF3E0" />
        <directionalLight position={[-7, 4, 5]} intensity={1.55} color="#38BDF8" />
        <directionalLight position={[0, -2, -7]} intensity={1.35} color="#6366F1" />

        <StudioStageFloor isSoftwareGl={isSoftwareGl} />

        {(algoId === 'bubble' ||
          algoId === 'selection' ||
          algoId === 'insertion' ||
          algoId === 'merge' ||
          algoId === 'quick' ||
          algoId === 'heap') && (
          <Sorting3DScene step={step as SortStep} isSoftwareGl={isSoftwareGl} />
        )}

        {algoId === 'binary-search' && <BinarySearch3DScene step={step as BinarySearchStep} />}
        {algoId === 'linked-list' && <LinkedList3DScene step={step as LinkedListStep} />}
        {algoId === 'stack-parens' && <Stack3DScene step={step as StackStep} />}
        {algoId === 'queue-fifo' && <Queue3DScene step={step as QueueStep} />}
        {algoId === 'bst' && (
          <Bst3DScene step={step as BstStep} bstRoot={bstRoot} isSoftwareGl={isSoftwareGl} />
        )}
        {(algoId === 'bfs' || algoId === 'dfs' || algoId === 'dijkstra') && (
          <Graph3DScene
            algoId={algoId}
            step={step as GraphStep | DijkstraStep}
            graphData={graphData}
            playbackSpeedMs={playbackSpeedMs}
            isSoftwareGl={isSoftwareGl}
          />
        )}
        {algoId === 'knapsack' && <Knapsack3DScene step={step as KnapsackDpStep} />}
        {algoId === 'n-queens' && <NQueens3DScene step={step as NQueensStep} />}

        <Sparkles
          count={28}
          scale={[11, 4.5, 8]}
          position={[0, 0.5, -1]}
          size={1.4}
          speed={0.28}
          opacity={0.35}
          color="#38BDF8"
        />

        <OrbitControls
          target={cameraPreset.target}
          enablePan={false}
          enableDamping={!isSoftwareGl}
          dampingFactor={0.08}
          minDistance={4.8}
          maxDistance={16}
          maxPolarAngle={Math.PI * 0.48}
          minPolarAngle={Math.PI * 0.12}
          onStart={() => {
            userDraggingRef.current = true;
          }}
        />
      </Canvas>

      {/* Unobtrusive bottom-left orbit hint (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-[#0B111C]/90 border border-[#1E2C42] font-mono text-[10px] text-slate-400">
        Interactive 3D · Drag to orbit · Scroll to zoom
      </div>
    </div>
  );
};

export default Visualizer3DStage;
