import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '@/context/ThemeContext';
import { prefersReducedMotion } from '@/utils/motionPreferences';

interface NodePoint {
  start: [number, number, number];
  target: [number, number, number];
  role: 'primary' | 'warm' | 'ink' | 'muted';
}

const BUILD_NODES: NodePoint[] = [
  // Central SynergyX mark vertices (triangle + core relay)
  { start: [-3.4, 2.2, -1.2], target: [-0.9, 0.9, 0], role: 'primary' },
  { start: [3.2, 2.4, -0.8], target: [0.9, 0.9, 0], role: 'warm' },
  { start: [0.2, -2.8, 1.1], target: [0, -0.95, 0], role: 'ink' },
  // Architectural relay ring
  { start: [-4.2, -1.4, -1.6], target: [-2.1, -0.2, -0.3], role: 'primary' },
  { start: [4.0, -1.8, -1.4], target: [2.1, -0.2, -0.3], role: 'ink' },
  { start: [-2.4, 3.0, -1.5], target: [-1.7, 1.5, -0.4], role: 'muted' },
  { start: [2.8, -3.1, -1.2], target: [1.5, -1.5, -0.4], role: 'primary' },
  { start: [0.1, 3.3, -1.4], target: [0, 1.85, -0.2], role: 'muted' },
];

const EDGES: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 2],
  [0, 3],
  [3, 2],
  [1, 4],
  [4, 2],
  [0, 5],
  [5, 7],
  [7, 1],
  [4, 6],
  [6, 2],
];

const BuildField: React.FC<{ isDark: boolean; reducedMotion: boolean }> = ({
  isDark,
  reducedMotion,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(reducedMotion ? 1 : 0);
  const nodeRefs = useRef<Array<THREE.Mesh | null>>([]);

  // Share low-poly icosahedron geometries (< 200 total triangles across all 8 nodes)
  const coreGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.095, 0), []);
  const relayGeometry = useMemo(() => new THREE.IcosahedronGeometry(0.065, 0), []);

  const materials = useMemo(() => {
    const palette = isDark
      ? { primary: '#0F76C0', warm: '#FF6B35', ink: '#E8EBF0', muted: '#6B7A8C' }
      : { primary: '#0A6F8C', warm: '#C2410C', ink: '#12212E', muted: '#475569' };

    return {
      primary: new THREE.MeshBasicMaterial({ color: palette.primary }),
      warm: new THREE.MeshBasicMaterial({ color: palette.warm }),
      ink: new THREE.MeshBasicMaterial({ color: palette.ink }),
      muted: new THREE.MeshBasicMaterial({ color: palette.muted }),
    };
  }, [isDark]);

  useEffect(() => {
    return () => {
      coreGeometry.dispose();
      relayGeometry.dispose();
    };
  }, [coreGeometry, relayGeometry]);

  useEffect(() => {
    return () => {
      materials.primary.dispose();
      materials.warm.dispose();
      materials.ink.dispose();
      materials.muted.dispose();
    };
  }, [materials]);

  const initialVectors = useMemo(() => BUILD_NODES.map((n) => new THREE.Vector3(...n.start)), []);
  const targetVectors = useMemo(() => BUILD_NODES.map((n) => new THREE.Vector3(...n.target)), []);

  useFrame((state, delta) => {
    if (!reducedMotion) {
      progressRef.current = Math.min(1, progressRef.current + delta * 0.45);
    }
    const eased = reducedMotion ? 1 : 1 - Math.pow(1 - progressRef.current, 3);

    nodeRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      mesh.position.lerpVectors(initialVectors[idx], targetVectors[idx], eased);
    });

    if (groupRef.current && !reducedMotion) {
      const targetRotY = state.pointer.x * 0.16;
      const targetRotX = -state.pointer.y * 0.1;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.05
      );
    }
  });

  const primaryEdgeColor = isDark ? '#0F76C0' : '#0A6F8C';
  const relayEdgeColor = isDark ? '#2A303D' : '#64748B';

  return (
    <group ref={groupRef} position={[1.35, 0.1, 0]}>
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
          lineWidth={idx < 3 ? 1.8 : 1}
          transparent
          opacity={idx < 3 ? 0.68 : 0.35}
        />
      ))}
    </group>
  );
};

const HeroBuildCanvas: React.FC = () => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const reducedMotion = prefersReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.4], fov: 46 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      >
        <BuildField isDark={isDark} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
};

export default HeroBuildCanvas;
