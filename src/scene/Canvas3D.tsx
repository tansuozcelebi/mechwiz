import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid, GizmoHelper, GizmoViewport, Environment } from '@react-three/drei';
import { Suspense, ReactNode } from 'react';
import Lights from './Lights';
import Ground from './Ground';
import { useMech } from '../mech/store';

interface Canvas3DProps {
  children?: ReactNode;
}

function LoadingFallback() {
  return (
    <mesh>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#666666" wireframe />
    </mesh>
  );
}

export default function Canvas3D({ children }: Canvas3DProps) {
  const { showGrid, showAxes } = useMech();

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Canvas
        camera={{ 
          position: [0, 50, 120], 
          fov: 35,
          near: 0.1,
          far: 1000
        }}
        shadows
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance"
        }}
      >
        {/* Background */}
        <color attach="background" args={['#121418']} />
        
        {/* Environment and lighting */}
        <Suspense fallback={null}>
          <Environment preset="city" background={false} />
        </Suspense>
        <Lights />
        
        {/* Ground and grid */}
        {showGrid && <Ground />}
        
        {/* Grid helper (2D overlay) */}
        {showGrid && (
          <Grid
            args={[200, 200]}
            position={[0, 0, 0]}
            cellSize={10}
            cellThickness={0.5}
            cellColor="#404040"
            sectionSize={50}
            sectionThickness={1}
            sectionColor="#606060"
            fadeDistance={150}
            fadeStrength={1}
            followCamera={false}
            infiniteGrid={true}
          />
        )}
        
        {/* Axes helper */}
        {showAxes && <axesHelper args={[50]} />}
        
        {/* Main content */}
        <Suspense fallback={<LoadingFallback />}>
          {children}
        </Suspense>
        
        {/* Controls */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          screenSpacePanning={false}
          minDistance={10}
          maxDistance={500}
          maxPolarAngle={Math.PI / 2}
          target={[0, 0, 0]}
        />
        
        {/* Gizmo for orientation */}
        <GizmoHelper alignment="bottom-right" margin={[80, 80]}>
          <GizmoViewport 
            axisColors={['#ff4444', '#44ff44', '#4444ff']} 
            labelColor="white"
          />
        </GizmoHelper>
      </Canvas>
      
      {/* Performance stats (optional) */}
      <div 
        style={{
          position: 'absolute',
          top: 10,
          left: 10,
          color: 'white',
          background: 'rgba(0,0,0,0.5)',
          padding: '5px 10px',
          borderRadius: '4px',
          fontSize: '12px',
          fontFamily: 'monospace'
        }}
      >
        MechViz 3D Engine
      </div>
    </div>
  );
}