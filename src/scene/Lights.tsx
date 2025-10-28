import { useRef } from 'react';
import { DirectionalLight } from 'three';
import { useFrame } from '@react-three/fiber';

export default function Lights() {
  const directionalLightRef = useRef<DirectionalLight>(null);
  
  useFrame(() => {
    if (directionalLightRef.current) {
      // Optional: animate light position for dynamic shadows
      directionalLightRef.current.position.x = Math.sin(Date.now() * 0.001) * 50;
    }
  });

  return (
    <>
      {/* Ambient light for general illumination */}
      <ambientLight intensity={0.4} color="#ffffff" />
      
      {/* Directional light for shadows and highlights */}
      <directionalLight
        ref={directionalLightRef}
        position={[50, 50, 50]}
        intensity={1.0}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={200}
        shadow-camera-left={-100}
        shadow-camera-right={100}
        shadow-camera-top={100}
        shadow-camera-bottom={-100}
      />
      
      {/* Point light for accent lighting */}
      <pointLight
        position={[-30, 30, 30]}
        intensity={0.5}
        color="#4fc3f7"
        distance={150}
        decay={2}
      />
      
      {/* Spot light for dramatic effect */}
      <spotLight
        position={[0, 80, 0]}
        angle={Math.PI / 6}
        penumbra={0.5}
        intensity={0.8}
        color="#ffb74d"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
    </>
  );
}