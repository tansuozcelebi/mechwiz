import { useState, useEffect } from 'react';
import { useMech } from '../mech/store';
import { loadAllDesigns, saveDesign, deleteDesign } from '../mech/io';
import { Mechanism, Joint, Link } from '../mech/types';
import Canvas3D from '../scene/Canvas3D';

// 3D Components for rendering mechanism in design mode
function Joint3D({ joint, isSelected, onSelect }: { 
  joint: Joint; 
  isSelected: boolean; 
  onSelect: (id: string) => void;
}) {
  return (
    <mesh
      position={[joint.pos.x, joint.pos.y, 0]}
      onClick={() => onSelect(joint.id)}
    >
      <sphereGeometry args={[joint.ground ? 3 : 2]} />
      <meshStandardMaterial 
        color={isSelected ? '#ff6b6b' : joint.ground ? '#4ecdc4' : '#45b7d1'} 
        roughness={0.3}
        metalness={0.8}
      />
    </mesh>
  );
}

function Link3D({ link, joints }: { link: Link; joints: Joint[] }) {
  const joint1 = joints.find(j => j.id === link.joints[0]);
  const joint2 = joints.find(j => j.id === link.joints[1]);
  
  if (!joint1 || !joint2) return null;
  
  const start = joint1.pos;
  const end = joint2.pos;
  const midpoint = {
    x: (start.x + end.x) / 2,
    y: (start.y + end.y) / 2,
    z: 0
  };
  
  const length = Math.hypot(end.x - start.x, end.y - start.y);
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  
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

function Mechanism3D({ mechanism }: { mechanism: Mechanism }) {
  const [selectedJoint, setSelectedJoint] = useState<string | null>(null);
  
  if (!mechanism) return null;
  
  return (
    <>
      {/* Render links first (behind joints) */}
      {mechanism.links.map(link => (
        <Link3D key={link.id} link={link} joints={mechanism.joints} />
      ))}
      
      {/* Render joints */}
      {mechanism.joints.map(joint => (
        <Joint3D
          key={joint.id}
          joint={joint}
          isSelected={selectedJoint === joint.id}
          onSelect={setSelectedJoint}
        />
      ))}
    </>
  );
}

export default function DesignPage() {
  const { designs, active, setDesigns, setActive, addDesign, updateDesign, deleteDesign: removeDesign } = useMech();
  const [selectedDesign, setSelectedDesign] = useState<string>('');
  const [designName, setDesignName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Load designs on component mount
  useEffect(() => {
    loadAllDesigns().then(setDesigns);
  }, [setDesigns]);

  const handleCreateNew = () => {
    setIsCreating(true);
    setDesignName('');
  };

  const handleSaveNew = async () => {
    if (!designName.trim()) return;
    
    // Create example 4-bar linkage
    const newMechanism: Mechanism = {
      id: `mech-${Date.now()}`,
      name: designName,
      joints: [
        { id: 'A', type: 'revolute', pos: { x: 0, y: 0 }, ground: true },
        { id: 'B', type: 'revolute', pos: { x: 30, y: 0 } },
        { id: 'C', type: 'revolute', pos: { x: 75, y: 20 } },
        { id: 'D', type: 'revolute', pos: { x: 100, y: 0 }, ground: true }
      ],
      links: [
        { id: 'AB', joints: ['A', 'B'], color: '#ffb703' },
        { id: 'BC', joints: ['B', 'C'], color: '#8ecae6' },
        { id: 'CD', joints: ['C', 'D'], color: '#90be6d' },
        { id: 'DA', joints: ['D', 'A'], color: '#adb5bd' }
      ],
      drivers: [{ id: 'drv1', jointId: 'A', rpm: 30 }]
    };
    
    await saveDesign(newMechanism);
    addDesign(newMechanism);
    setActive(newMechanism);
    setIsCreating(false);
    setDesignName('');
  };

  const handleLoadDesign = (designId: string) => {
    const design = designs.find(d => d.id === designId);
    if (design) {
      setActive(design);
    }
  };

  const handleDeleteDesign = async (designId: string) => {
    if (confirm('Are you sure you want to delete this design?')) {
      await deleteDesign(designId);
      removeDesign(designId);
      if (active?.id === designId) {
        setActive(null);
      }
    }
  };

  return (
    <div className="design-page">
      {/* Sidebar */}
      <div className="sidebar">
        <h2>Design Mode</h2>
        
        {/* Design list */}
        <div className="design-list">
          <h3>Saved Designs</h3>
          <button onClick={handleCreateNew} className="btn-primary">
            Create New Design
          </button>
          
          {isCreating && (
            <div className="create-form">
              <input
                type="text"
                placeholder="Design name"
                value={designName}
                onChange={(e) => setDesignName(e.target.value)}
              />
              <button onClick={handleSaveNew} className="btn-success">
                Save
              </button>
              <button onClick={() => setIsCreating(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          )}
          
          <select 
            value={selectedDesign} 
            onChange={(e) => {
              setSelectedDesign(e.target.value);
              if (e.target.value) {
                handleLoadDesign(e.target.value);
              }
            }}
          >
            <option value="">Select a design...</option>
            {designs.map(design => (
              <option key={design.id} value={design.id}>
                {design.name}
              </option>
            ))}
          </select>
          
          {designs.map(design => (
            <div key={design.id} className="design-item">
              <span>{design.name}</span>
              <button 
                onClick={() => handleLoadDesign(design.id)}
                className="btn-secondary"
              >
                Load
              </button>
              <button 
                onClick={() => handleDeleteDesign(design.id)}
                className="btn-danger"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
        
        {/* Design properties */}
        {active && (
          <div className="design-properties">
            <h3>Properties</h3>
            <p><strong>Name:</strong> {active.name}</p>
            <p><strong>Joints:</strong> {active.joints.length}</p>
            <p><strong>Links:</strong> {active.links.length}</p>
            <p><strong>Drivers:</strong> {active.drivers.length}</p>
          </div>
        )}
      </div>
      
      {/* 3D Viewport */}
      <div className="viewport">
        <Canvas3D>
          {active && <Mechanism3D mechanism={active} />}
        </Canvas3D>
      </div>
      
      <style jsx>{`
        .design-page {
          display: flex;
          height: 100vh;
        }
        
        .sidebar {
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
        
        .design-list {
          margin-bottom: 20px;
        }
        
        .design-item {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 5px 0;
          padding: 10px;
          background: #4a5568;
          border-radius: 4px;
        }
        
        .create-form {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin: 10px 0;
          padding: 10px;
          background: #4a5568;
          border-radius: 4px;
        }
        
        .btn-primary {
          background: #3182ce;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
        }
        
        .btn-secondary {
          background: #718096;
          color: white;
          border: none;
          padding: 4px 8px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        }
        
        .btn-success {
          background: #38a169;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
        }
        
        .btn-danger {
          background: #e53e3e;
          color: white;
          border: none;
          padding: 4px 8px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 12px;
        }
        
        input, select {
          padding: 8px;
          border: 1px solid #4a5568;
          border-radius: 4px;
          background: #2d3748;
          color: white;
        }
        
        h2, h3 {
          margin: 0 0 10px 0;
        }
      `}</style>
    </div>
  );
}