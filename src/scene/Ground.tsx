import { useRef } from 'react';
import { Mesh } from 'three';
import { useFrame } from '@react-three/fiber';

export default function Ground() {
  const meshRef = useRef<Mesh>(null);
  
  useFrame(() => {
    // Optional: add subtle animation to the ground
    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(Date.now() * 0.0005) * 0.001;
    }
  });

  return (
    <>
      {/* Main ground plane */}
      <mesh 
        ref={meshRef}
        position={[0, 0, -5]} 
        rotation={[-Math.PI / 2, 0, 0]} 
        receiveShadow
      >
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial 
          color="#2e2e2e" 
          roughness={0.8}
          metalness={0.1}
          transparent
          opacity={0.8}
        />
      </mesh>
      
      {/* Grid helper lines */}
      <gridHelper 
        args={[200, 40, '#404040', '#303030']} 
        position={[0, 0, -4.9]}
      />
      
      {/* Reflection plane (subtle) */}
      <mesh 
        position={[0, 0, -5.1]} 
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[200, 200]} />
        <meshBasicMaterial 
          color="#1a1a1a" 
          transparent
          opacity={0.3}
        />
      </mesh>
    </>
  );
}