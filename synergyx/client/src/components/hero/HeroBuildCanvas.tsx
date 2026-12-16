import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '@/context/ThemeContext';
import { prefersReducedMotion } from '@/utils/motionPreferences';

interface OrbitNode {
  start: [number, number, number];
  target: [number, number, number];
  expanded: [number, number, number];
  role: 'primary' | 'warm' | 'ink' | 'muted';
}

// 3 central INSYRAA core vertices + 10 orbital domain satellites (< 280 triangles total)
const BUILD_NODES: OrbitNode[] = [
  // Core INSYRAA Triad
  {
    start: [-1.2, 1.1, -0.6],
    target: [-0.72, 0.72, 0],
    expanded: [-0.88, 0.88, 0.12],
    role: 'primary',
  },
  {
    start: [1.3, 1.15, -0.5],
    target: [0.72, 0.72, 0],
    expanded: [0.88, 0.88, -0.12],
    role: 'warm',
  },
  {
    start: [0.05, -1.3, 0.6],
    target: [0, -0.78, 0],
    expanded: [0, -0.96, 0.16],
    role: 'ink',
  },
  // 10 Engineering Domain Satellites expanding as user scrolls into Core -> Network transition
  {
    start: [-1.7, 0.6, -0.9],
    target: [-1.42, 0.55, -0.25],
    expanded: [-2.05, 0.78, -0.35],
    role: 'primary',
  },
  {
    start: [1.7, 0.5, -0.8],
    target: [1.45, 0.52, -0.2],
    expanded: [2.1, 0.75, -0.3],
    role: 'primary',
  },
  {
    start: [-1.8, -0.45, -0.9],
    target: [-1.52, -0.38, -0.2],
    expanded: [-2.18, -0.58, -0.18],
    role: 'muted',
  },
  {
    start: [1.85, -0.55, -0.85],
    target: [1.54, -0.42, -0.22],
    expanded: [2.16, -0.62, -0.22],
    role: 'warm',
  },
  {
    start: [-1.1, 1.65, -0.95],
    target: [-1.05, 1.38, -0.32],
    expanded: [-1.48, 1.75, -0.36],
    role: 'ink',
  },
  {
    start: [1.15, 1.68, -0.95],
    target: [1.08, 1.36, -0.28],
    expanded: [1.52, 1.72, -0.34],
    role: 'muted',
  },
  {
    start: [-1.15, -1.5, -0.85],
    target: [-1.08, -1.24, -0.28],
    expanded: [-1.54, -1.62, -0.22],
    role: 'primary',
  },
  {
    start: [1.2, -1.55, -0.85],
    target: [1.1, -1.22, -0.25],
    expanded: [1.56, -1.6, -0.24],
    role: 'ink',
  },
  {
    start: [0, 1.9, -0.9],
    target: [0, 1.56, -0.22],
    expanded: [0, 2.02, -0.25],
    role: 'primary',
  },
  {
    start: [0, -1.9, -0.9],
    target: [0, -1.52, -0.24],
    expanded: [0, -1.98, -0.28],
    role: 'warm',
  },
];

// Core triad edges + radial connections to the 10 orbital domains
const EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 2],
  [0, 3],
  [1, 4],
  [2, 5],
  [2, 6],
  [0, 7],
  [1, 8],
  [5, 9],
  [6, 10],
  [7, 11],
  [11, 8],
  [9, 12],
  [12, 10],
  [3, 5],
  [4, 6],
];

const BuildField: React.FC<{
  isDark: boolean;
  reducedMotion: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
}> = ({ isDark, reducedMotion, scrollProgressRef }) => {
  const rootGroupRef = useRef<THREE.Group>(null);
  const networkGroupRef = useRef<THREE.Group>(null);
  const coreCageRef = useRef<THREE.Mesh>(null);
  const outerShellRef = useRef<THREE.LineSegments>(null);
  const assemblyProgressRef = useRef(reducedMotion ? 1 : 0);
  const nodeRefs = useRef<Array<THREE.Mesh | null>>([]);

  // Strictly < 300 total triangles (60 core + 200 domain satellites + 20 inner wireframe core)
  const coreGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.068, 0), []);
  const relayGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.044, 0), []);
  const centerPrismGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.46, 0), []);
  const outerOctaSource = useMemo(() => new THREE.OctahedronGeometry(1.22, 0), []);
  const outerEdgesGeometry = useMemo(
    () => new THREE.EdgesGeometry(outerOctaSource),
    [outerOctaSource]
  );

  const materials = useMemo(() => {
    const palette = isDark
      ? { primary: '#0F76C0', warm: '#FF6B35', ink: '#E8EBF0', muted: '#6B7A8C' }
      : { primary: '#0A6F8C', warm: '#C2410C', ink: '#12212E', muted: '#475569' };

    return {
      primary: new THREE.MeshBasicMaterial({ color: palette.primary }),
      warm: new THREE.MeshBasicMaterial({ color: palette.warm }),
      ink: new THREE.MeshBasicMaterial({ color: palette.ink }),
      muted: new THREE.MeshBasicMaterial({ color: palette.muted }),
      prismWire: new THREE.MeshBasicMaterial({
        color: palette.primary,
        wireframe: true,
        transparent: true,
        opacity: isDark ? 0.38 : 0.28,
      }),
      outerLine: new THREE.LineBasicMaterial({
        color: palette.muted,
        transparent: true,
        opacity: isDark ? 0.34 : 0.24,
      }),
    };
  }, [isDark]);

  useEffect(() => {
    return () => {
      coreGeometry.dispose();
      relayGeometry.dispose();
      centerPrismGeometry.dispose();
      outerOctaSource.dispose();
      outerEdgesGeometry.dispose();
    };
  }, [coreGeometry, relayGeometry, centerPrismGeometry, outerOctaSource, outerEdgesGeometry]);

  useEffect(() => {
    return () => {
      materials.primary.dispose();
      materials.warm.dispose();
      materials.ink.dispose();
      materials.muted.dispose();
      materials.prismWire.dispose();
      materials.outerLine.dispose();
    };
  }, [materials]);

  const initialVectors = useMemo(() => BUILD_NODES.map((n) => new THREE.Vector3(...n.start)), []);
  const targetVectors = useMemo(() => BUILD_NODES.map((n) => new THREE.Vector3(...n.target)), []);
  const expandedVectors = useMemo(
    () => BUILD_NODES.map((n) => new THREE.Vector3(...n.expanded)),
    []
  );

  useFrame((state, delta) => {
    if (!reducedMotion) {
      assemblyProgressRef.current = Math.min(1, assemblyProgressRef.current + delta * 0.95);
    }
    const easedAssembly = reducedMotion ? 1 : 1 - Math.pow(1 - assemblyProgressRef.current, 3);
    const scrollP = reducedMotion ? 0 : Math.min(1, Math.max(0, scrollProgressRef?.current ?? 0));
    const networkExpand = THREE.MathUtils.smoothstep(scrollP, 0.12, 0.72);
    const elapsed = state.clock.elapsedTime;

    nodeRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.lerpVectors(initialVectors[idx], targetVectors[idx], easedAssembly);
      if (networkExpand > 0.001) {
        mesh.position.lerp(expandedVectors[idx], networkExpand);
      }
      if (!reducedMotion && easedAssembly > 0.92) {
        mesh.position.y += Math.sin(elapsed * 1.15 + idx * 0.65) * 0.016;
      }
    });

    if (coreCageRef.current && !reducedMotion) {
      coreCageRef.current.rotation.y += delta * (0.24 + scrollP * 0.2);
      coreCageRef.current.rotation.x += delta * 0.14;
      const pulse = 0.96 + Math.sin(elapsed * 1.2) * 0.04 + networkExpand * 0.34;
      coreCageRef.current.scale.setScalar(pulse * easedAssembly);
    }

    if (outerShellRef.current && !reducedMotion) {
      outerShellRef.current.rotation.y -= delta * 0.12;
      outerShellRef.current.rotation.z += delta * 0.07;
      outerShellRef.current.scale.setScalar(1 + networkExpand * 0.35);
    }

    if (networkGroupRef.current && !reducedMotion) {
      const targetScale = 1 + networkExpand * 0.18;
      networkGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(networkGroupRef.current.scale.x, targetScale, 0.08)
      );
    }

    if (rootGroupRef.current && !reducedMotion) {
      // Glide cleanly from right-side hero lockup into centered Core -> Network showcase on scroll
      const desiredX = THREE.MathUtils.lerp(1.52, -0.05, networkExpand);
      const desiredY = THREE.MathUtils.lerp(0.08, -0.04, networkExpand);
      rootGroupRef.current.position.x = THREE.MathUtils.lerp(
        rootGroupRef.current.position.x,
        desiredX,
        0.06
      );
      rootGroupRef.current.position.y = THREE.MathUtils.lerp(
        rootGroupRef.current.position.y,
        desiredY,
        0.06
      );

      const targetRotY = state.pointer.x * 0.16 + scrollP * 0.42;
      const targetRotX = -state.pointer.y * 0.1 - Math.sin(scrollP * Math.PI) * 0.12;
      rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.y,
        targetRotY,
        0.05
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        rootGroupRef.current.rotation.x,
        targetRotX,
        0.05
      );
    }

    // Subtle progressive camera depth push along scroll narrative
    if (!reducedMotion) {
      const desiredCamZ = THREE.MathUtils.lerp(
        5.4,
        4.45,
        THREE.MathUtils.smoothstep(scrollP, 0.15, 0.78)
      );
      const desiredCamY = THREE.MathUtils.lerp(0, 0.18, Math.sin(scrollP * Math.PI));
      state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, desiredCamZ, 0.06);
      state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, desiredCamY, 0.06);
    }
  });

  const primaryEdgeColor = isDark ? '#0F76C0' : '#0A6F8C';
  const relayEdgeColor = isDark ? '#2A303D' : '#64748B';

  return (
    <group ref={rootGroupRef} position={[1.52, 0.08, 0]}>
      <mesh
        ref={coreCageRef}
        position={[0, 0.12, 0]}
        geometry={centerPrismGeometry}
        material={materials.prismWire}
      />
      <lineSegments
        ref={outerShellRef}
        position={[0, 0.08, -0.18]}
        geometry={outerEdgesGeometry}
        material={materials.outerLine}
      />
      <group ref={networkGroupRef}>
        {BUILD_NODES.map((node, idx) => (
          <mesh
            key={idx}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            position={reducedMotion ? node.target : node.start}
            geometry={idx < 3 ? coreGeometry : relayGeometry}
            material={materials[node.role]}
          />
        ))}
        {EDGES.map(([a, b], idx) => (
          <Line
            key={idx}
            points={[BUILD_NODES[a].target, BUILD_NODES[b].target]}
            color={idx < 3 ? primaryEdgeColor : relayEdgeColor}
            lineWidth={idx < 3 ? 1.85 : 1.05}
            transparent
            opacity={idx < 3 ? 0.68 : 0.36}
          />
        ))}
      </group>
    </group>
  );
};

interface HeroBuildCanvasProps {
  scrollProgressRef?: React.MutableRefObject<number>;
  active?: boolean;
}

const HeroBuildCanvas: React.FC<HeroBuildCanvasProps> = ({ scrollProgressRef, active = true }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const reducedMotion = prefersReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.4], fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <BuildField
          isDark={isDark}
          reducedMotion={reducedMotion}
          scrollProgressRef={scrollProgressRef}
        />
      </Canvas>
    </div>
  );
};

export default HeroBuildCanvas;
