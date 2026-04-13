'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial, Sphere, MeshDistortMaterial, Float } from '@react-three/drei';
import * as THREE from 'three';

// Generates an interactive, abstract neural galactic swirl that looks extremely premium
function GalacticCore() {
  const pointsRef = useRef<THREE.Points>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const particleCount = 3000;
  
  const positions = useMemo(() => {
    const coords = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
        const radius = Math.random() * 5 + 0.5;
        const theta = radius * 4 + (Math.random() * Math.PI * 0.7);
        const y = (Math.random() - 0.5) * 6 * (1 / (radius + 0.1)); // taper height by distance
        
        coords[i * 3] = radius * Math.cos(theta); // x
        coords[i * 3 + 1] = y; // y
        coords[i * 3 + 2] = radius * Math.sin(theta); // z
    }
    return coords;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.getElapsedTime() * 0.08;
      pointsRef.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 0.1) * 0.1;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = state.clock.getElapsedTime() * 0.5;
    }
  });

  return (
    <group rotation={[Math.PI / 8, 0, 0]}>
      <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial 
          transparent 
          color="#8b5cf6" 
          size={0.035} 
          sizeAttenuation={true} 
          depthWrite={false} 
          blending={THREE.AdditiveBlending} 
          opacity={0.8}
        />
      </Points>
      
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <Sphere ref={coreRef} args={[0.8, 64, 64]}>
          <MeshDistortMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={1.5}
            distort={0.4}
            speed={3}
            roughness={0.2}
            metalness={0.8}
            wireframe={true}
          />
        </Sphere>
      </Float>
    </group>
  );
}

export default function AuthBackground3D() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none mix-blend-screen opacity-80">
      <Canvas camera={{ position: [0, 0, 7], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <GalacticCore />
      </Canvas>
    </div>
  );
}
