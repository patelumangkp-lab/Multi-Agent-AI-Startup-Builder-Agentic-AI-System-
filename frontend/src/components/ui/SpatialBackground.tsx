'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';

function RotatingNodes({ count = 100 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Mix of colors: violet, cyan, rose, blue
  const colors = useMemo(() => {
    const palette = [
      new THREE.Color('#8B5CF6'), // violet
      new THREE.Color('#06B6D4'), // cyan
      new THREE.Color('#3B82F6'), // blue
      new THREE.Color('#F43F5E'), // rose
      new THREE.Color('#EC4899'), // pink
    ];
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const c = palette[Math.floor(Math.random() * palette.length)];
      arr[i * 3] = c.r;
      arr[i * 3 + 1] = c.g;
      arr[i * 3 + 2] = c.b;
    }
    return arr;
  }, [count]);

  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
        const x = (Math.random() - 0.5) * 40;
        const y = (Math.random() - 0.5) * 40;
        const z = (Math.random() - 0.5) * 40;
        const speed = 0.01 + Math.random() * 0.02;
        temp.push({ x, y, z, speed, factor: Math.random() });
    }
    return temp;
  }, [count]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const time = state.clock.getElapsedTime();
    
    particles.forEach((p, i) => {
        dummy.position.set(
            p.x + Math.sin(time * p.speed + p.factor) * 5,
            p.y + Math.cos(time * p.speed * 0.5 + p.factor) * 5,
            p.z + Math.sin(time * p.speed * 0.8) * 5
        );
        dummy.rotation.set(
            time * p.speed,
            time * p.speed,
            time * p.speed
        );
        
        const scale = Math.cos(time * p.speed * 2 + p.factor) * 0.5 + 1;
        dummy.scale.set(scale, scale, scale);
        
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.rotation.y = time * 0.05;
    mesh.rotation.x = time * 0.02;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.08, 16, 16]} />
      <meshStandardMaterial 
        color="#8B5CF6"
        emissive="#8B5CF6"
        emissiveIntensity={2}
        transparent
        opacity={0.8}
        roughness={0.2}
        metalness={0.8}
      />
    </instancedMesh>
  );
}

function NetworkLinks({ count = 40 }) {
  const lineRef = useRef<THREE.LineSegments>(null);
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i < count; i++) {
      pts.push(
        new THREE.Vector3(
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30,
          (Math.random() - 0.5) * 30
        )
      );
    }
    return pts;
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = [];
    const colors = [];
    
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        if (points[i].distanceTo(points[j]) < 12) {
            positions.push(
                points[i].x, points[i].y, points[i].z,
                points[j].x, points[j].y, points[j].z
            );
            // Multi-color links: violet → cyan
            colors.push(
                0.55, 0.36, 0.96, 0.1,
                0.024, 0.71, 0.83, 0.1
            );
        }
      }
    }
    
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 4));
    return geo;
  }, [points]);

  useFrame((state) => {
    if(lineRef.current) {
        lineRef.current.rotation.y = state.clock.getElapsedTime() * 0.02;
        lineRef.current.rotation.z = state.clock.getElapsedTime() * 0.01;
    }
  });

  return (
    <lineSegments ref={lineRef} geometry={geometry}>
      <lineBasicMaterial vertexColors transparent opacity={0.3} />
    </lineSegments>
  );
}

export default function SpatialBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 bg-transparent mix-blend-screen">
      <Canvas camera={{ position: [0, 0, 20], fov: 60 }}>
        <ambientLight intensity={0.1} />
        {/* Multi-color lights: violet, cyan, rose */}
        <pointLight position={[10, 10, 10]} intensity={1} color="#8B5CF6" />
        <pointLight position={[-10, -10, -10]} intensity={0.8} color="#06B6D4" />
        <pointLight position={[10, -10, 5]} intensity={0.5} color="#F43F5E" />
        
        <Stars radius={50} depth={50} count={3000} factor={4} saturation={1} fade speed={1} />
        <RotatingNodes count={150} />
        <NetworkLinks count={50} />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#050816]/50 to-[#050816] pointer-events-none" />
    </div>
  );
}
