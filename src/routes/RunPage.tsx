import { useState, useEffect, useRef } from 'react';
import { useMech } from '../mech/store';
import { solveMechanism } from '../mech/solver';
import { Mechanism, Joint, Link } from '../mech/types';
import Canvas3D from '../scene/Canvas3D';

// Animated 3D Components
function AnimatedJoint3D({ joint, position }: { 
  joint: Joint; 
  position: { x: number; y: number } | undefined;
}) {
  const pos = position || joint.pos;
  
  return (
    <mesh position={[pos.x, pos.y, 0]}>
      <sphereGeometry args={[joint.ground ? 3 : 2]} />
      <meshStandardMaterial 
        color={joint.ground ? '#4ecdc4' : '#45b7d1'} 
        roughness={0.3}
        metalness={0.8}
      />
      {/* Add a trail effect for moving joints */}
      {!joint.ground && (
        <mesh position={[0, 0, -0.5]}>
          <sphereGeometry args={[2.5]} />
          <meshBasicMaterial 
            color="#45b7d1" 
            transparent 
            opacity={0.2} 
          />
        </mesh>
      )}
    </mesh>
  );
}

function AnimatedLink3D({ 
  link, 
  joints, 
  positions 
}: { 
  link: Link; 
  joints: Joint[]; 
  positions: Map<string, { x: number; y: number }>;
}) {
  const joint1 = joints.find(j => j.id === link.joints[0]);
  const joint2 = joints.find(j => j.id === link.joints[1]);
  
  if (!joint1 || !joint2) return null;
  
  const pos1 = positions.get(joint1.id) || joint1.pos;
  const pos2 = positions.get(joint2.id) || joint2.pos;
  
  const midpoint = {
    x: (pos1.x + pos2.x) / 2,
    y: (pos1.y + pos2.y) / 2,
    z: 0
  };
  
  const length = Math.hypot(pos2.x - pos1.x, pos2.y - pos1.y);
  const angle = Math.atan2(pos2.y - pos1.y, pos2.x - pos1.x);
  
  return (
    <mesh position={[midpoint.x, midpoint.y, midpoint.z]} rotation={[0, 0, angle]}>
      <cylinderGeometry args={[0.5, 0.5, length]} rotateX={Math.PI / 2} />
      <meshStandardMaterial 
        color={link.color || '#96ceb4'} 
        roughness={0.4}
        metalness={0.6}
      />
    </mesh>
  );
}

function AnimatedMechanism3D({ mechanism }: { mechanism: Mechanism }) {
  const { time, simulationState } = useMech();
  const [currentPositions, setCurrentPositions] = useState<Map<string, { x: number; y: number }>>(new Map());
  
  useEffect(() => {
    if (mechanism) {
      const state = solveMechanism(mechanism, time);
      setCurrentPositions(state.positions);
    }
  }, [mechanism, time]);
  
  if (!mechanism) return null;
  
  return (
    <>
      {/* Render links */}
      {mechanism.links.map(link => (
        <AnimatedLink3D
          key={link.id}
          link={link}
          joints={mechanism.joints}
          positions={currentPositions}
        />
      ))}
      
      {/* Render joints */}
      {mechanism.joints.map(joint => (
        <AnimatedJoint3D
          key={joint.id}
          joint={joint}
          position={currentPositions.get(joint.id)}
        />
      ))}
      
      {/* Add trajectory visualization for moving joints */}
      {mechanism.joints
        .filter(joint => !joint.ground)
        .map(joint => {
          const pos = currentPositions.get(joint.id) || joint.pos;
          return (
            <mesh key={`trail-${joint.id}`} position={[pos.x, pos.y, -1]}>
              <ringGeometry args={[1, 1.5, 16]} />
              <meshBasicMaterial 
                color="#ffffff" 
                transparent 
                opacity={0.1} 
              />
            </mesh>
          );
        })}
    </>
  );
}

export default function RunPage() {
  const { 
    active, 
    playing, 
    time, 
    speed,
    setPlaying, 
    setTime, 
    tick, 
    resetSimulation,
    setSpeed 
  } = useMech();
  
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(Date.now());
  
  // Animation loop
  useEffect(() => {
    const animate = () => {
      const now = Date.now();
      const deltaTime = (now - lastTimeRef.current) / 1000; // Convert to seconds
      lastTimeRef.current = now;
      
      if (playing) {
        tick(deltaTime);
      }
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [playing, tick]);
  
  const handlePlayPause = () => {
    setPlaying(!playing);
  };
  
  const handleReset = () => {
    resetSimulation();
  };
  
  const handleTimeChange = (newTime: number) => {
    setTime(newTime);
  };
  
  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
  };

  if (!active) {
    return (
      <div className="run-page">
        <div className="no-mechanism">
          <h2>No Mechanism Selected</h2>
          <p>Please select a mechanism from the Design page to run the simulation.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="run-page">
      {/* Control Panel */}
      <div className="control-panel">
        <h2>Run Mode: {active.name}</h2>
        
        <div className="controls">
          <button 
            onClick={handlePlayPause}
            className={`btn ${playing ? 'btn-warning' : 'btn-success'}`}
          >
            {playing ? 'Pause' : 'Play'}
          </button>
          
          <button onClick={handleReset} className="btn btn-secondary">
            Reset
          </button>
        </div>
        
        <div className="parameters">
          <div className="param-group">
            <label>Time: {time.toFixed(2)}s</label>
            <input
              type="range"
              min="0"
              max="10"
              step="0.1"
              value={time}
              onChange={(e) => handleTimeChange(parseFloat(e.target.value))}
            />
          </div>
          
          <div className="param-group">
            <label>Speed: {speed.toFixed(1)}x</label>
            <input
              type="range"
              min="0.1"
              max="5"
              step="0.1"
              value={speed}
              onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
            />
          </div>
        </div>
        
        {/* Mechanism info */}
        <div className="mechanism-info">
          <h3>Mechanism Properties</h3>
          <p><strong>Joints:</strong> {active.joints.length}</p>
          <p><strong>Links:</strong> {active.links.length}</p>
          <p><strong>Drivers:</strong> {active.drivers.length}</p>
          
          {active.drivers.length > 0 && (
            <div>
              <h4>Active Drivers:</h4>
              {active.drivers.map(driver => (
                <p key={driver.id}>
                  Joint {driver.jointId}: {driver.rpm} RPM
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* 3D Viewport */}
      <div className="viewport">
        <Canvas3D>
          <AnimatedMechanism3D mechanism={active} />
        </Canvas3D>
      </div>
      
      <style>{`
        .run-page {
          display: flex;
          height: 100vh;
        }
        
        .no-mechanism {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          background: #1a202c;
          color: white;
        }
        
        .control-panel {
          width: 300px;
          background: #2d3748;
          color: white;
          padding: 20px;
          overflow-y: auto;
        }
        
        .viewport {
          flex: 1;
          background: #1a202c;
        }
        
        .controls {
          display: flex;
          gap: 10px;
          margin: 20px 0;
        }
        
        .btn {
          padding: 10px 20px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: bold;
        }
        
        .btn-success {
          background: #38a169;
          color: white;
        }
        
        .btn-warning {
          background: #d69e2e;
          color: white;
        }
        
        .btn-secondary {
          background: #718096;
          color: white;
        }
        
        .parameters {
          margin: 20px 0;
        }
        
        .param-group {
          margin: 15px 0;
        }
        
        .param-group label {
          display: block;
          margin-bottom: 5px;
          font-weight: bold;
        }
        
        .param-group input[type="range"] {
          width: 100%;
          margin: 5px 0;
        }
        
        .mechanism-info {
          margin-top: 20px;
          padding: 15px;
          background: #4a5568;
          border-radius: 4px;
        }
        
        h2, h3, h4 {
          margin: 0 0 10px 0;
        }
        
        p {
          margin: 5px 0;
        }
      `}</style>
    </div>
  );
}