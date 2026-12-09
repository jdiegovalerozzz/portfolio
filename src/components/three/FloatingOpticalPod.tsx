import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type SectionId = 'hero' | 'story' | 'principles' | 'work' | 'process' | 'contact';
type PodSide = 'left' | 'right';

interface DockState {
  section: SectionId;
  side: PodSide;
  x: number;
  y: number;
}

const SECTION_ORDER: SectionId[] = ['hero', 'story', 'principles', 'work', 'process', 'contact'];

function resolveSectionPlacement(section: SectionId, viewportW: number, viewportH: number): DockState {
  const podSize = viewportW >= 1024 ? 112 : 96;
  const sideMargin = viewportW >= 1440 ? 28 : 18;
  const topOffset = 104;
  const bottomOffset = Math.max(topOffset, viewportH - podSize - 26);

  // Alternate sides across page bands while avoiding the Act 1 3D frame (top-right)
  // and the floating TachikomaGuide chip (bottom-right).
  const isRightSide = section === 'principles' || section === 'process' || section === 'contact';
  const side: PodSide = isRightSide ? 'right' : 'left';
  const x = isRightSide ? Math.max(sideMargin, viewportW - podSize - sideMargin) : sideMargin;
  const y = isRightSide ? topOffset : bottomOffset;

  return { section, side, x, y };
}

function detectActiveSection(): SectionId {
  if (typeof window === 'undefined') return 'hero';
  if (window.scrollY < 80) return 'hero';

  const probeY = window.innerHeight * 0.44;
  let current: SectionId = 'hero';

  for (const id of SECTION_ORDER) {
    const el = document.getElementById(id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.top <= probeY) {
      current = id;
    }
  }

  return current;
}

const OpticalPodMesh: React.FC<{
  reducedMotion: boolean;
  isLightTheme: boolean;
  pointerRef: React.RefObject<{ x: number; y: number }>;
  podRectRef: React.RefObject<{ cx: number; cy: number }>;
}> = ({ reducedMotion, isLightTheme, pointerRef, podRectRef }) => {
  const floatRef = useRef<THREE.Group>(null);
  const lookRef = useRef<THREE.Group>(null);
  const orbitRef = useRef<THREE.Mesh>(null);
  const smoothedLook = useRef(new THREE.Vector3(0, 0.1, 4.2));
  const targetLook = useRef(new THREE.Vector3(0, 0.1, 4.2));

  const shellColor = isLightTheme ? '#1d3c84' : '#214596';
  const trimColor = isLightTheme ? '#4b5565' : '#647287';
  const eyeSocketColor = '#0c111b';
  const eyeRingColor = isLightTheme ? '#0284c7' : '#38bdf8';

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (floatRef.current) {
      if (!reducedMotion) {
        floatRef.current.position.y = Math.sin(t * 1.85) * 0.095;
        floatRef.current.rotation.z = Math.sin(t * 1.1) * 0.045;
      } else {
        floatRef.current.position.y = 0;
        floatRef.current.rotation.z = 0;
      }
    }

    if (orbitRef.current) {
      orbitRef.current.rotation.z = reducedMotion ? 0.3 : t * 0.55;
      orbitRef.current.rotation.x = 1.28 + Math.sin(t * 0.9) * 0.08;
    }

    if (lookRef.current) {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
      const dx = THREE.MathUtils.clamp((pointerRef.current.x - podRectRef.current.cx) / Math.max(vw * 0.38, 260), -1.15, 1.15);
      const dy = THREE.MathUtils.clamp((pointerRef.current.y - podRectRef.current.cy) / Math.max(vh * 0.38, 220), -1.1, 1.1);

      targetLook.current.set(dx * 3.1, -dy * 2.25 + 0.06, 3.6);
      const lerpAlpha = reducedMotion ? 1 : Math.min(1, delta * 9.5);
      smoothedLook.current.lerp(targetLook.current, lerpAlpha);
      lookRef.current.lookAt(smoothedLook.current);
    }
  });

  const eyeOffsets: [number, number, number][] = [
    [0, 0.25, 0.72],
    [-0.35, -0.14, 0.68],
    [0.35, -0.14, 0.68],
  ];

  return (
    <group ref={floatRef}>
      <group ref={lookRef} scale={1.18}>
        {/* Primary matte cobalt cylindrical optical shell */}
        <mesh>
          <cylinderGeometry args={[0.72, 0.78, 0.92, 36]} />
          <meshStandardMaterial color={shellColor} roughness={0.78} metalness={0.14} />
        </mesh>

        {/* Top brushed titanium cap */}
        <mesh position={[0, 0.49, 0]}>
          <cylinderGeometry args={[0.48, 0.71, 0.14, 32]} />
          <meshStandardMaterial color={trimColor} roughness={0.72} metalness={0.22} />
        </mesh>

        {/* Bottom stabilizer collar */}
        <mesh position={[0, -0.49, 0]}>
          <cylinderGeometry args={[0.77, 0.52, 0.14, 32]} />
          <meshStandardMaterial color={trimColor} roughness={0.74} metalness={0.2} />
        </mesh>

        {/* Side gimbal caps to accentuate turret rotation */}
        <mesh position={[-0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.18, 0.14, 18]} />
          <meshStandardMaterial color={trimColor} roughness={0.7} metalness={0.24} />
        </mesh>
        <mesh position={[0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.16, 0.18, 0.14, 18]} />
          <meshStandardMaterial color={trimColor} roughness={0.7} metalness={0.24} />
        </mesh>

        {/* Top micro-sensor mast */}
        <mesh position={[0, 0.66, -0.08]}>
          <cylinderGeometry args={[0.035, 0.05, 0.22, 12]} />
          <meshStandardMaterial color={trimColor} roughness={0.68} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0.79, -0.08]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color={eyeRingColor} emissive={eyeRingColor} emissiveIntensity={0.45} roughness={0.4} />
        </mesh>

        {/* Three Tachikoma optical eye domes */}
        {eyeOffsets.map(([ex, ey, ez], index) => (
          <group key={index} position={[ex, ey, ez]} rotation={[Math.PI / 2, 0, 0]}>
            {/* Ceramic white shroud */}
            <mesh>
              <cylinderGeometry args={[0.21, 0.23, 0.12, 24]} />
              <meshStandardMaterial color="#edf2f7" roughness={0.58} metalness={0.05} />
            </mesh>
            {/* Accent ring */}
            <mesh position={[0, 0.058, 0]}>
              <torusGeometry args={[0.145, 0.018, 12, 28]} />
              <meshStandardMaterial color={eyeRingColor} emissive={eyeRingColor} emissiveIntensity={0.35} roughness={0.45} />
            </mesh>
            {/* Dark optical aperture */}
            <mesh position={[0, 0.062, 0]}>
              <cylinderGeometry args={[0.135, 0.135, 0.03, 24]} />
              <meshStandardMaterial color={eyeSocketColor} roughness={0.28} metalness={0.35} />
            </mesh>
            {/* Fine center iris dot */}
            <mesh position={[0, 0.079, 0]}>
              <sphereGeometry args={[0.032, 12, 12]} />
              <meshStandardMaterial color={eyeRingColor} emissive={eyeRingColor} emissiveIntensity={0.75} roughness={0.3} />
            </mesh>
          </group>
        ))}

        {/* Rear counterweight vent pack */}
        <mesh position={[0, 0, -0.73]}>
          <boxGeometry args={[0.44, 0.42, 0.18]} />
          <meshStandardMaterial color="#162133" roughness={0.76} metalness={0.18} />
        </mesh>
      </group>

      {/* Faint levitation ring */}
      <mesh ref={orbitRef} position={[0, -0.1, 0]}>
        <torusGeometry args={[1.18, 0.014, 10, 48]} />
        <meshBasicMaterial color={eyeRingColor} transparent opacity={0.22} />
      </mesh>
    </group>
  );
};

export const FloatingOpticalPod: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 720, y: 360 });
  const podRectRef = useRef({ cx: 74, cy: 740 });
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isLightTheme, setIsLightTheme] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dock, setDock] = useState<DockState>({
    section: 'hero',
    side: 'left',
    x: 24,
    y: 740,
  });

  useEffect(() => {
    setMounted(true);

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', onMotionChange);

    pointerRef.current = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35 };

    const syncTheme = () => {
      setIsLightTheme(document.body.dataset.theme === 'light');
    };
    syncTheme();
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.body, { attributes: true, attributeFilter: ['data-theme'] });

    let rafId = 0;
    const syncDock = () => {
      rafId = 0;
      const section = detectActiveSection();
      const next = resolveSectionPlacement(section, window.innerWidth, window.innerHeight);
      const podSize = window.innerWidth >= 1024 ? 112 : 96;
      podRectRef.current = { cx: next.x + podSize / 2, cy: next.y + podSize / 2 };

      setDock((prev) => {
        if (prev.section === next.section && prev.side === next.side && prev.x === next.x && prev.y === next.y) {
          return prev;
        }
        return next;
      });
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncDock);
      }
    };

    syncDock();

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      if (wrapperRef.current) {
        const rect = wrapperRef.current.getBoundingClientRect();
        if (rect.width > 0) {
          podRectRef.current = {
            cx: rect.left + rect.width / 2,
            cy: rect.top + rect.height / 2,
          };
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', scheduleSync, { passive: true });

    return () => {
      mediaQuery.removeEventListener('change', onMotionChange);
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', scheduleSync);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={wrapperRef}
      data-testid="floating-optical-pod"
      data-side={dock.side}
      data-section={dock.section}
      aria-hidden="true"
      className="hidden md:block fixed left-0 top-0 w-24 h-24 lg:w-28 lg:h-28 z-30 pointer-events-none select-none will-change-transform"
      style={{
        transform: `translate3d(${dock.x}px, ${dock.y}px, 0)`,
        transition: reducedMotion ? 'none' : 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.12, 4.1], fov: 34 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <ambientLight intensity={1.35} />
        <directionalLight position={[3, 4, 5]} intensity={1.55} color="#e2eefb" />
        <directionalLight position={[-3, -2, 3]} intensity={0.6} color="#9cc0ea" />
        <OpticalPodMesh
          reducedMotion={reducedMotion}
          isLightTheme={isLightTheme}
          pointerRef={pointerRef}
          podRectRef={podRectRef}
        />
      </Canvas>
    </div>
  );
};

export default FloatingOpticalPod;
