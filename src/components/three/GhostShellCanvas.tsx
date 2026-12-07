import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { renderOpticalScreen, type InstrumentMode } from './opticalRenderer';
import { playTactileClick } from '../../utils/retroAudio';

interface GhostShellCanvasProps {
  modeLabels: Record<InstrumentMode, string>;
  modeShortNames: Record<InstrumentMode, string>;
  caption: string;
  hasCustomModel: boolean;
  modelUrl: string;
  viewPodLabel: string;
  viewGlbLabel: string;
}

const MODES: InstrumentMode[] = ['hero', 'roots', 'warden', 'visual-ai', 'airtek'];

const MODE_ACCENTS: Record<InstrumentMode, string> = {
  hero: '#3be8b0',
  roots: '#5ce1e6',
  warden: '#3be8b0',
  'visual-ai': '#eb5e3e',
  airtek: '#3c82e6',
};

/** Loads any dropped .glb model with subdued matte-satin shading so it feels grounded. */
const DroppedGlbModel: React.FC<{
  url: string;
  mode: InstrumentMode;
  reducedMotion: boolean;
  onErrorFallback: () => void;
}> = ({ url, mode, reducedMotion, onErrorFallback }) => {
  const holderRef = useRef<THREE.Group>(null);
  const hudAccumRef = useRef(0);
  const [sceneObj, setSceneObj] = useState<THREE.Object3D | null>(null);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerCurrent = useRef({ x: 0, y: 0 });

  const { hudCanvas, hudTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      renderOpticalScreen(ctx, canvas.width, canvas.height, 'hero', 0, 0, 0);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return { hudCanvas: canvas, hudTexture: texture };
  }, []);

  useEffect(() => {
    return () => hudTexture.dispose();
  }, [hudTexture]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerTarget.current.x = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      pointerTarget.current.y = THREE.MathUtils.clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    let active = true;
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('/draco/');
    loader.setDRACOLoader(draco);

    loader.load(
      url,
      (gltf) => {
        if (!active) return;
        const root = gltf.scene;

        // Tone down glossy specular highlights into a clean matte-satin surface
        root.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            const mats = Array.isArray(child.material) ? child.material : [child.material];
            mats.forEach((mat) => {
              if (mat instanceof THREE.MeshStandardMaterial) {
                mat.roughness = Math.max(mat.roughness ?? 0.5, 0.74);
                mat.metalness = Math.min(mat.metalness ?? 0.25, 0.22);
                mat.envMapIntensity = 0.35;
                mat.needsUpdate = true;
              }
            });
          }
        });

        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 3.15 / maxDim;
        root.scale.setScalar(scale);
        root.position.set(-center.x * scale, -center.y * scale - 0.1, -center.z * scale);

        setSceneObj(root);
      },
      undefined,
      () => {
        if (active) onErrorFallback();
      },
    );

    return () => {
      active = false;
      draco.dispose();
    };
  }, [url, onErrorFallback]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    pointerCurrent.current.x = THREE.MathUtils.lerp(
      pointerCurrent.current.x,
      reducedMotion ? 0 : pointerTarget.current.x,
      dt * 4,
    );
    pointerCurrent.current.y = THREE.MathUtils.lerp(
      pointerCurrent.current.y,
      reducedMotion ? 0 : pointerTarget.current.y,
      dt * 4,
    );

    if (holderRef.current) {
      const modeIndex = MODES.indexOf(mode);
      const baseYaw = modeIndex * 0.48 - 0.35;
      const targetY = baseYaw + pointerCurrent.current.x * 0.42;
      const targetX = -pointerCurrent.current.y * 0.14 + 0.05;

      holderRef.current.rotation.y = THREE.MathUtils.lerp(holderRef.current.rotation.y, targetY, dt * 4);
      holderRef.current.rotation.x = THREE.MathUtils.lerp(holderRef.current.rotation.x, targetX, dt * 4);

      if (!reducedMotion) {
        holderRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.1) * 0.045;
      }
    }

    hudAccumRef.current += dt;
    if (hudAccumRef.current >= 0.033) {
      hudAccumRef.current = 0;
      const ctx = hudCanvas.getContext('2d');
      if (ctx) {
        renderOpticalScreen(
          ctx,
          hudCanvas.width,
          hudCanvas.height,
          mode,
          reducedMotion ? 0 : state.clock.elapsedTime,
          pointerCurrent.current.x,
          pointerCurrent.current.y,
        );
        hudTexture.needsUpdate = true;
      }
    }
  });

  if (!sceneObj) return null;

  return (
    <group>
      <mesh position={[0, 0.02, -1.2]} rotation={[0, -0.04, 0]}>
        <planeGeometry args={[4.3, 2.86]} />
        <meshBasicMaterial map={hudTexture} transparent opacity={0.48} toneMapped={false} />
      </mesh>

      <group ref={holderRef} position={[0, 0, 0.32]}>
        <primitive object={sceneObj} />
      </group>
    </group>
  );
};

/** Procedural matte Optical Pod fallback / alternate mode. */
const OpticalPodRig: React.FC<{ mode: InstrumentMode; reducedMotion: boolean }> = ({
  mode,
  reducedMotion,
}) => {
  const podGroupRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const eyesGroupRef = useRef<THREE.Group>(null);
  const hudAccumRef = useRef(0);

  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerCurrent = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerTarget.current.x = THREE.MathUtils.clamp((e.clientX / window.innerWidth) * 2 - 1, -1, 1);
      pointerTarget.current.y = THREE.MathUtils.clamp((e.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const { hudCanvas, hudTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      renderOpticalScreen(ctx, canvas.width, canvas.height, 'hero', 0, 0, 0);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return { hudCanvas: canvas, hudTexture: texture };
  }, []);

  useEffect(() => {
    return () => hudTexture.dispose();
  }, [hudTexture]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    pointerCurrent.current.x = THREE.MathUtils.lerp(
      pointerCurrent.current.x,
      reducedMotion ? 0 : pointerTarget.current.x,
      dt * 4.5,
    );
    pointerCurrent.current.y = THREE.MathUtils.lerp(
      pointerCurrent.current.y,
      reducedMotion ? 0 : pointerTarget.current.y,
      dt * 4.5,
    );

    const modeIdx = MODES.indexOf(mode);
    if (podGroupRef.current) {
      const targetRotY = pointerCurrent.current.x * 0.34 - 0.16 + modeIdx * 0.14;
      const targetRotX = -pointerCurrent.current.y * 0.16;
      podGroupRef.current.rotation.y = THREE.MathUtils.lerp(podGroupRef.current.rotation.y, targetRotY, dt * 4);
      podGroupRef.current.rotation.x = THREE.MathUtils.lerp(podGroupRef.current.rotation.x, targetRotX, dt * 4);
      if (!reducedMotion) {
        podGroupRef.current.position.y = Math.sin(state.clock.elapsedTime * 1.15) * 0.045;
      }
    }

    if (eyesGroupRef.current) {
      eyesGroupRef.current.rotation.y = pointerCurrent.current.x * 0.25;
      eyesGroupRef.current.rotation.x = -pointerCurrent.current.y * 0.2;
    }

    if (outerRingRef.current && !reducedMotion) {
      outerRingRef.current.rotation.z += dt * 0.28;
      outerRingRef.current.rotation.x = Math.PI * 0.38 + modeIdx * 0.12;
    }
    if (innerRingRef.current && !reducedMotion) {
      innerRingRef.current.rotation.z -= dt * 0.42;
    }

    hudAccumRef.current += dt;
    if (hudAccumRef.current >= 0.033) {
      hudAccumRef.current = 0;
      const ctx = hudCanvas.getContext('2d');
      if (ctx) {
        renderOpticalScreen(
          ctx,
          hudCanvas.width,
          hudCanvas.height,
          mode,
          reducedMotion ? 0 : state.clock.elapsedTime,
          pointerCurrent.current.x,
          pointerCurrent.current.y,
        );
        hudTexture.needsUpdate = true;
      }
    }
  });

  const accent = MODE_ACCENTS[mode];
  const eyeOffsets: [number, number, number][] = [
    [0, 0.24, 0.72],
    [-0.36, -0.14, 0.68],
    [0.36, -0.14, 0.68],
  ];

  return (
    <group>
      <mesh position={[0, 0.02, -1.05]} rotation={[0, -0.08, 0]}>
        <planeGeometry args={[4.05, 2.7]} />
        <meshBasicMaterial map={hudTexture} transparent opacity={0.85} toneMapped={false} />
      </mesh>

      <group ref={podGroupRef} position={[0.1, -0.05, 0.45]}>
        <mesh>
          <sphereGeometry args={[0.78, 36, 28]} />
          <meshStandardMaterial color="#1e5bb8" roughness={0.72} metalness={0.22} />
        </mesh>

        <mesh position={[0, -0.34, 0]}>
          <cylinderGeometry args={[0.79, 0.64, 0.32, 32]} />
          <meshStandardMaterial color="#3c4a54" roughness={0.7} metalness={0.3} />
        </mesh>

        <mesh position={[0, 0.14, -0.62]}>
          <boxGeometry args={[0.72, 0.62, 0.42]} />
          <meshStandardMaterial color="#193e7a" roughness={0.74} metalness={0.25} />
        </mesh>

        {[-0.86, 0.86].map((xPos, idx) => (
          <mesh key={idx} position={[xPos, -0.22, 0.08]} rotation={[0, 0, idx === 0 ? 0.35 : -0.35]}>
            <cylinderGeometry args={[0.16, 0.22, 0.56, 20]} />
            <meshStandardMaterial color="#2a353d" roughness={0.72} metalness={0.28} />
          </mesh>
        ))}

        <group ref={eyesGroupRef}>
          {eyeOffsets.map((pos, idx) => (
            <group key={idx} position={pos}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.16, 0.18, 0.14, 24]} />
                <meshStandardMaterial color="#cfd9de" roughness={0.62} metalness={0.2} />
              </mesh>
              <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.04, 24]} />
                <meshStandardMaterial color="#091318" roughness={0.5} metalness={0.35} />
              </mesh>
              <mesh position={[0, 0, 0.085]}>
                <sphereGeometry args={[0.048, 16, 16]} />
                <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} />
              </mesh>
            </group>
          ))}
        </group>

        <mesh ref={outerRingRef} rotation={[Math.PI * 0.38, 0.2, 0]}>
          <torusGeometry args={[1.22, 0.014, 12, 72]} />
          <meshBasicMaterial color={accent} transparent opacity={0.65} />
        </mesh>
        <mesh ref={innerRingRef} rotation={[-Math.PI * 0.32, -0.25, 0]}>
          <torusGeometry args={[1.04, 0.01, 12, 64]} />
          <meshBasicMaterial color="#5ce1e6" transparent opacity={0.5} />
        </mesh>
      </group>
    </group>
  );
};

const FallbackCanvas2D: React.FC<{ mode: InstrumentMode }> = ({ mode }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderOpticalScreen(ctx, canvas.width, canvas.height, mode, 1.2, 0, 0);
  }, [mode]);

  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <canvas
        ref={ref}
        width={768}
        height={512}
        className="w-full h-auto max-h-full rounded-lg border border-[var(--border-strong)]"
      />
    </div>
  );
};

export const GhostShellCanvas: React.FC<GhostShellCanvasProps> = ({
  modeLabels,
  modeShortNames,
  caption,
  hasCustomModel,
  modelUrl,
  viewPodLabel,
  viewGlbLabel,
}) => {
  const [mode, setMode] = useState<InstrumentMode>('hero');
  const [webglReady, setWebglReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [useGlb, setUseGlb] = useState<boolean>(hasCustomModel);
  const [glbFailed, setGlbFailed] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMq);

    try {
      const testCanvas = document.createElement('canvas');
      const gl =
        testCanvas.getContext('webgl2') ||
        testCanvas.getContext('webgl') ||
        testCanvas.getContext('experimental-webgl');
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }

    const onBeat = (ev: Event) => {
      const custom = ev as CustomEvent<{ beat?: InstrumentMode }>;
      if (custom.detail?.beat && MODES.includes(custom.detail.beat)) {
        setMode(custom.detail.beat);
      }
    };
    window.addEventListener('portfolio:beat', onBeat);

    return () => {
      mq.removeEventListener('change', onMq);
      window.removeEventListener('portfolio:beat', onBeat);
    };
  }, []);

  const selectChannel = (next: InstrumentMode) => {
    playTactileClick(700);
    setMode(next);
  };

  const showingGlb = hasCustomModel && useGlb && !glbFailed;

  return (
    <div
      className="tactile-panel s9-frame relative overflow-hidden flex flex-col justify-between p-3 sm:p-4"
      data-testid="retro-instrument"
    >
      {/* Top Status Strip */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[var(--accent-signal)] whitespace-nowrap min-w-0 truncate">
          <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent-signal)] shrink-0" />
          <span className="truncate">{modeLabels[mode]}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasCustomModel && !glbFailed ? (
            <div className="flex rounded border border-[var(--border-subtle)] overflow-hidden font-mono-tech text-[10px]">
              <button
                type="button"
                onClick={() => {
                  playTactileClick(620);
                  setUseGlb(true);
                }}
                className={`px-2.5 py-1 whitespace-nowrap cursor-pointer ${
                  showingGlb
                    ? 'bg-[var(--accent-signal)] text-[var(--accent-signal-ink)] font-semibold'
                    : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
                }`}
              >
                {viewGlbLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  playTactileClick(620);
                  setUseGlb(false);
                }}
                className={`px-2.5 py-1 whitespace-nowrap cursor-pointer ${
                  !showingGlb
                    ? 'bg-[var(--accent-signal)] text-[var(--accent-signal-ink)] font-semibold'
                    : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)]'
                }`}
              >
                {viewPodLabel}
              </button>
            </div>
          ) : (
            <span className="font-mono-tech text-[10px] tracking-wider text-[var(--ink-muted)] hidden sm:inline whitespace-nowrap">
              {caption}
            </span>
          )}
        </div>
      </div>

      {/* 3D Canvas Viewport */}
      <div className="relative w-full h-[290px] sm:h-[360px] lg:h-[400px] my-2 rounded-lg bg-[#071015] border border-[var(--border-subtle)] overflow-hidden">
        {webglReady ? (
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0.05, 5.25], fov: 38 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => {
                e.preventDefault();
                setWebglReady(false);
              });
            }}
          >
            {/* Diffused studio light for low-glare matte finish */}
            <ambientLight intensity={0.95} />
            <directionalLight position={[4, 5, 6]} intensity={0.9} color="#dbe8ef" />
            <directionalLight position={[-5, 2, 4]} intensity={0.45} color="#68b3a4" />

            {showingGlb ? (
              <DroppedGlbModel
                url={modelUrl}
                mode={mode}
                reducedMotion={reducedMotion}
                onErrorFallback={() => setGlbFailed(true)}
              />
            ) : (
              <OpticalPodRig mode={mode} reducedMotion={reducedMotion} />
            )}
          </Canvas>
        ) : (
          <FallbackCanvas2D mode={mode} />
        )}
      </div>

      {/* Mode Selector Buttons (named, no numbering) */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
        {MODES.map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => selectChannel(m)}
              aria-pressed={active}
              className={`font-mono-tech text-[11px] px-2.5 py-1.5 rounded border transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--accent-signal)] text-[var(--accent-signal-ink)] border-[var(--accent-signal)] font-semibold'
                  : 'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent-signal)]'
              }`}
            >
              {modeShortNames[m]}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default GhostShellCanvas;
