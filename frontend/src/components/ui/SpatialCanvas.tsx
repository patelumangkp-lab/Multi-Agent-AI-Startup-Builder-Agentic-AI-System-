'use client';
import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sphere, MeshDistortMaterial, OrbitControls, Environment, Float } from '@react-three/drei';
import * as THREE from 'three';

function AnimatedAICore() {
  const sphereRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (sphereRef.current) {
      sphereRef.current.rotation.x = state.clock.getElapsedTime() * 0.2;
      sphereRef.current.rotation.y = state.clock.getElapsedTime() * 0.3;
    }
  });

  return (
    <Float speed={2.5} rotationIntensity={1.5} floatIntensity={2}>
      <Sphere ref={sphereRef} args={[1, 64, 64]} scale={1.2}>
        <MeshDistortMaterial
          color="#38bdf8"
          attach="material"
          distort={0.4}
          speed={3}
          roughness={0.2}
          metalness={0.8}
          emissive="#0284c7"
          emissiveIntensity={0.5}
        />
      </Sphere>
      
      {/* Outer Glow Sphere */}
      <Sphere args={[1.3, 32, 32]}>
        <meshBasicMaterial 
          color="#38bdf8" 
          transparent 
          opacity={0.05} 
          wireframe
        />
      </Sphere>
    </Float>
  );
}

export default function SpatialCanvas() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none opacity-60">
      <Canvas camera={{ position: [0, 0, 5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[-2, 5, 2]} intensity={2} color="#ffffff" />
        <pointLight position={[0, 0, 0]} intensity={4} color="#38bdf8" />
        <AnimatedAICore />
        <Environment preset="city" />
      </Canvas>
    </div>
  );
}
