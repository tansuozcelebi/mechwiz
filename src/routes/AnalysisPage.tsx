import { useState, useEffect } from 'react';
import { useMech } from '../mech/store';
import { solveMechanism } from '../mech/solver';
import { AnalysisData } from '../mech/types';

// Simple chart component (would normally use a library like Chart.js or Recharts)
function SimpleChart({ 
  data, 
  title, 
  xLabel, 
  yLabel 
}: { 
  data: { x: number; y: number }[]; 
  title: string;
  xLabel: string;
  yLabel: string;
}) {
  if (data.length === 0) {
    return (
      <div className="chart-placeholder">
        <p>No data to display</p>
      </div>
    );
  }

  const maxX = Math.max(...data.map(d => d.x));
  const minX = Math.min(...data.map(d => d.x));
  const maxY = Math.max(...data.map(d => d.y));
  const minY = Math.min(...data.map(d => d.y));
  
  const width = 400;
  const height = 200;
  const padding = 40;
  
  const scaleX = (x: number) => ((x - minX) / (maxX - minX)) * (width - 2 * padding) + padding;
  const scaleY = (y: number) => height - (((y - minY) / (maxY - minY)) * (height - 2 * padding) + padding);
  
  const pathData = data.map((d, i) => {
    const x = scaleX(d.x);
    const y = scaleY(d.y);
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return (
    <div className="chart">
      <h4>{title}</h4>
      <svg width={width} height={height}>
        {/* Grid lines */}
        <defs>
          <pattern id="grid" width="40" height="20" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 20" fill="none" stroke="#444" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Axes */}
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#666" strokeWidth="2" />
        <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#666" strokeWidth="2" />
        
        {/* Data line */}
        <path d={pathData} stroke="#45b7d1" strokeWidth="2" fill="none" />
        
        {/* Data points */}
        {data.map((d, i) => (
          <circle 
            key={i}
            cx={scaleX(d.x)} 
            cy={scaleY(d.y)} 
            r="3" 
            fill="#45b7d1"
          />
        ))}
        
        {/* Labels */}
        <text x={width / 2} y={height - 5} textAnchor="middle" fill="#ccc" fontSize="12">
          {xLabel}
        </text>
        <text x={15} y={height / 2} textAnchor="middle" fill="#ccc" fontSize="12" transform={`rotate(-90, 15, ${height / 2})`}>
          {yLabel}
        </text>
      </svg>
    </div>
  );
}

export default function AnalysisPage() {
  const { active, time } = useMech();
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedJoint, setSelectedJoint] = useState<string>('');
  const [analysisRange, setAnalysisRange] = useState({ start: 0, end: 2, step: 0.05 });

  useEffect(() => {
    if (active && active.joints.length > 0) {
      setSelectedJoint(active.joints[0].id);
    }
  }, [active]);

  const generateAnalysis = async () => {
    if (!active) return;
    
    setIsGenerating(true);
    
    const timePoints: number[] = [];
    const positions = new Map<string, { x: number; y: number }[]>();
    const angles = new Map<string, number[]>();
    
    // Initialize arrays for each joint
    active.joints.forEach(joint => {
      positions.set(joint.id, []);
      angles.set(joint.id, []);
    });
    
    // Generate data points
    for (let t = analysisRange.start; t <= analysisRange.end; t += analysisRange.step) {
      timePoints.push(t);
      
      const state = solveMechanism(active, t);
      
      active.joints.forEach(joint => {
        const pos = state.positions.get(joint.id) || joint.pos;
        const angle = Math.atan2(pos.y, pos.x);
        
        positions.get(joint.id)?.push(pos);
        angles.get(joint.id)?.push(angle);
      });
    }
    
    const newAnalysisData: AnalysisData = {
      time: timePoints,
      positions,
      angles,
      velocities: new Map(),
      accelerations: new Map()
    };
    
    setAnalysisData(newAnalysisData);
    setIsGenerating(false);
  };

  const exportData = () => {
    if (!analysisData || !active) return;
    
    let csvContent = 'Time';
    
    // Add headers
    active.joints.forEach(joint => {
      csvContent += `,${joint.id}_X,${joint.id}_Y,${joint.id}_Angle`;
    });
    csvContent += '\n';
    
    // Add data rows
    analysisData.time.forEach((t, index) => {
      let row = t.toString();
      
      active.joints.forEach(joint => {
        const positions = analysisData.positions.get(joint.id) || [];
        const angles = analysisData.angles.get(joint.id) || [];
        
        const pos = positions[index] || { x: 0, y: 0 };
        const angle = angles[index] || 0;
        
        row += `,${pos.x.toFixed(3)},${pos.y.toFixed(3)},${angle.toFixed(3)}`;
      });
      
      csvContent += row + '\n';
    });
    
    // Download CSV
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${active.name}_analysis.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!active) {
    return (
      <div className="analysis-page">
        <div className="no-mechanism">
          <h2>No Mechanism Selected</h2>
          <p>Please select a mechanism from the Design page to analyze.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analysis-page">
      {/* Control Panel */}
      <div className="control-panel">
        <h2>Analysis: {active.name}</h2>
        
        <div className="analysis-controls">
          <div className="param-group">
            <label>Time Range</label>
            <div className="range-inputs">
              <input
                type="number"
                placeholder="Start"
                value={analysisRange.start}
                onChange={(e) => setAnalysisRange(prev => ({ ...prev, start: parseFloat(e.target.value) || 0 }))}
                step="0.1"
              />
              <input
                type="number"
                placeholder="End"
                value={analysisRange.end}
                onChange={(e) => setAnalysisRange(prev => ({ ...prev, end: parseFloat(e.target.value) || 2 }))}
                step="0.1"
              />
              <input
                type="number"
                placeholder="Step"
                value={analysisRange.step}
                onChange={(e) => setAnalysisRange(prev => ({ ...prev, step: parseFloat(e.target.value) || 0.05 }))}
                step="0.01"
              />
            </div>
          </div>
          
          <div className="param-group">
            <label>Selected Joint</label>
            <select 
              value={selectedJoint} 
              onChange={(e) => setSelectedJoint(e.target.value)}
              title="Select joint for analysis"
            >
              {active.joints.map(joint => (
                <option key={joint.id} value={joint.id}>
                  {joint.id} {joint.ground ? '(Ground)' : '(Moving)'}
                </option>
              ))}
            </select>
          </div>
          
          <button 
            onClick={generateAnalysis} 
            disabled={isGenerating}
            className="btn btn-primary"
          >
            {isGenerating ? 'Generating...' : 'Generate Analysis'}
          </button>
          
          {analysisData && (
            <button onClick={exportData} className="btn btn-success">
              Export CSV
            </button>
          )}
        </div>
        
        {/* Current State Info */}
        <div className="current-state">
          <h3>Current State (t = {time.toFixed(2)}s)</h3>
          {active.joints.map(joint => {
            const state = solveMechanism(active, time);
            const pos = state.positions.get(joint.id) || joint.pos;
            const angle = Math.atan2(pos.y, pos.x) * (180 / Math.PI);
            
            return (
              <div key={joint.id} className="joint-state">
                <strong>{joint.id}:</strong> ({pos.x.toFixed(2)}, {pos.y.toFixed(2)}) | {angle.toFixed(1)}°
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Charts Panel */}
      <div className="charts-panel">
        <h2>Analysis Results</h2>
        
        {analysisData && selectedJoint ? (
          <div className="charts-grid">
            {/* Position X vs Time */}
            <SimpleChart
              data={analysisData.time.map((t, i) => ({
                x: t,
                y: analysisData.positions.get(selectedJoint)?.[i]?.x || 0
              }))}
              title={`${selectedJoint} - X Position vs Time`}
              xLabel="Time (s)"
              yLabel="X Position"
            />
            
            {/* Position Y vs Time */}
            <SimpleChart
              data={analysisData.time.map((t, i) => ({
                x: t,
                y: analysisData.positions.get(selectedJoint)?.[i]?.y || 0
              }))}
              title={`${selectedJoint} - Y Position vs Time`}
              xLabel="Time (s)"
              yLabel="Y Position"
            />
            
            {/* Angle vs Time */}
            <SimpleChart
              data={analysisData.time.map((t, i) => ({
                x: t,
                y: (analysisData.angles.get(selectedJoint)?.[i] || 0) * (180 / Math.PI)
              }))}
              title={`${selectedJoint} - Angle vs Time`}
              xLabel="Time (s)"
              yLabel="Angle (degrees)"
            />
            
            {/* X-Y Trajectory */}
            <SimpleChart
              data={analysisData.positions.get(selectedJoint)?.map(pos => ({
                x: pos.x,
                y: pos.y
              })) || []}
              title={`${selectedJoint} - Trajectory`}
              xLabel="X Position"
              yLabel="Y Position"
            />
          </div>
        ) : (
          <div className="no-data">
            <p>Generate analysis data to view charts</p>
          </div>
        )}
      </div>
      
      <style>{`
        .analysis-page {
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
        
        .charts-panel {
          flex: 1;
          background: #1a202c;
          color: white;
          padding: 20px;
          overflow-y: auto;
        }
        
        .analysis-controls {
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
        
        .range-inputs {
          display: flex;
          gap: 5px;
        }
        
        .range-inputs input {
          flex: 1;
        }
        
        .btn {
          padding: 10px 20px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-weight: bold;
          margin: 5px 0;
          width: 100%;
        }
        
        .btn-primary {
          background: #3182ce;
          color: white;
        }
        
        .btn-success {
          background: #38a169;
          color: white;
        }
        
        .btn:disabled {
          background: #718096;
          cursor: not-allowed;
        }
        
        .current-state {
          margin-top: 20px;
          padding: 15px;
          background: #4a5568;
          border-radius: 4px;
        }
        
        .joint-state {
          margin: 5px 0;
          font-family: monospace;
          font-size: 12px;
        }
        
        .charts-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-top: 20px;
        }
        
        .chart {
          background: #2d3748;
          padding: 15px;
          border-radius: 4px;
        }
        
        .chart h4 {
          margin: 0 0 10px 0;
          text-align: center;
        }
        
        .chart-placeholder, .no-data {
          display: flex;
          justify-content: center;
          align-items: center;
          height: 200px;
          background: #2d3748;
          border-radius: 4px;
          color: #a0aec0;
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