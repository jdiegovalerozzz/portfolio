import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { renderOpticalScreen, type InstrumentMode } from './opticalRenderer';

interface GhostShellCanvasProps {
  modeLabels: Record<InstrumentMode, string>;
  caption: string;
  modelUrl: string;
}

const MODES: InstrumentMode[] = ['hero', 'roots', 'ai-workflows', 'warden', 'visual-ai', 'airtek'];

/** Renders the matte Tachikoma 3D model synchronized with scroll beats. */
const TachikomaModelRig: React.FC<{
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
        const scale = 3.25 / maxDim;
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
      const baseYaw = modeIndex * 0.42 - 0.35;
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
  caption,
  modelUrl,
}) => {
  const [mode, setMode] = useState<InstrumentMode>('hero');
  const [webglReady, setWebglReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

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

  return (
    <div
      className="tactile-panel s9-frame relative overflow-hidden flex flex-col justify-between p-3 sm:p-4"
      data-testid="retro-instrument"
    >
      {/* Clean Single-Line Status Strip (no manual channel buttons) */}
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[var(--accent-signal)] whitespace-nowrap min-w-0 truncate">
          <span className="inline-block w-2 h-2 rounded-full bg-[var(--accent-signal)] shrink-0" />
          <span className="truncate">{modeLabels[mode]}</span>
        </div>

        <span className="font-mono-tech text-[10px] tracking-wider text-[var(--ink-muted)] hidden sm:inline whitespace-nowrap">
          {caption}
        </span>
      </div>

      {/* Tachikoma 3D Canvas Viewport */}
      <div className="relative w-full h-[310px] sm:h-[380px] lg:h-[430px] mt-2 rounded-lg bg-[#071015] border border-[var(--border-subtle)] overflow-hidden">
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
            <ambientLight intensity={0.95} />
            <directionalLight position={[4, 5, 6]} intensity={0.9} color="#dbe8ef" />
            <directionalLight position={[-5, 2, 4]} intensity={0.45} color="#68b3a4" />

            <TachikomaModelRig
              url={modelUrl}
              mode={mode}
              reducedMotion={reducedMotion}
              onErrorFallback={() => setWebglReady(false)}
            />
          </Canvas>
        ) : (
          <FallbackCanvas2D mode={mode} />
        )}
      </div>
    </div>
  );
};

export default GhostShellCanvas;
