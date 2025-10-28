import { useMech } from '../mech/store';

interface ToolbarProps {
  currentPage: string;
  onPageChange: (page: string) => void;
}

export default function Toolbar({ currentPage, onPageChange }: ToolbarProps) {
  const { 
    active, 
    playing, 
    setPlaying, 
    resetSimulation,
    showGrid,
    showAxes,
    setShowGrid,
    setShowAxes 
  } = useMech();

  const pages = [
    { id: 'design', name: 'Design', icon: '🔧' },
    { id: 'run', name: 'Run', icon: '▶️' },
    { id: 'analysis', name: 'Analysis', icon: '📊' }
  ];

  return (
    <div className="toolbar">
      {/* Logo and Title */}
      <div className="toolbar-section">
        <div className="logo">
          <span className="logo-icon">⚙️</span>
          <span className="logo-text">MechViz</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="toolbar-section">
        <nav className="nav-buttons">
          {pages.map(page => (
            <button
              key={page.id}
              onClick={() => onPageChange(page.id)}
              className={`nav-button ${currentPage === page.id ? 'active' : ''}`}
              title={page.name}
            >
              <span className="nav-icon">{page.icon}</span>
              <span className="nav-text">{page.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Current Mechanism Info */}
      <div className="toolbar-section">
        {active ? (
          <div className="mechanism-info">
            <span className="mechanism-name">{active.name}</span>
            <span className="mechanism-details">
              {active.joints.length}J • {active.links.length}L
            </span>
          </div>
        ) : (
          <span className="no-mechanism">No mechanism selected</span>
        )}
      </div>

      {/* Quick Controls */}
      {currentPage === 'run' && active && (
        <div className="toolbar-section">
          <div className="quick-controls">
            <button
              onClick={() => setPlaying(!playing)}
              className={`control-button ${playing ? 'playing' : ''}`}
              title={playing ? 'Pause' : 'Play'}
            >
              {playing ? '⏸️' : '▶️'}
            </button>
            <button
              onClick={resetSimulation}
              className="control-button"
              title="Reset"
            >
              ⏹️
            </button>
          </div>
        </div>
      )}

      {/* View Options */}
      <div className="toolbar-section">
        <div className="view-options">
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`view-button ${showGrid ? 'active' : ''}`}
            title="Toggle Grid"
          >
            📐
          </button>
          <button
            onClick={() => setShowAxes(!showAxes)}
            className={`view-button ${showAxes ? 'active' : ''}`}
            title="Toggle Axes"
          >
            📍
          </button>
        </div>
      </div>

      {/* Settings/Info */}
      <div className="toolbar-section">
        <div className="info-section">
          <span className="version">v1.0.0</span>
          <button className="info-button" title="About">
            ℹ️
          </button>
        </div>
      </div>

      <style>{`
        .toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #2d3748;
          color: white;
          padding: 0 20px;
          height: 60px;
          border-bottom: 1px solid #4a5568;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .toolbar-section {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: bold;
          font-size: 18px;
        }

        .logo-icon {
          font-size: 24px;
        }

        .nav-buttons {
          display: flex;
          gap: 5px;
        }

        .nav-button {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 16px;
          background: transparent;
          border: 1px solid #4a5568;
          border-radius: 6px;
          color: #a0aec0;
          cursor: pointer;
          transition: all 0.2s;
        }

        .nav-button:hover {
          background: #4a5568;
          color: white;
        }

        .nav-button.active {
          background: #3182ce;
          border-color: #3182ce;
          color: white;
        }

        .nav-icon {
          font-size: 14px;
        }

        .nav-text {
          font-size: 14px;
          font-weight: 500;
        }

        .mechanism-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 0 15px;
        }

        .mechanism-name {
          font-weight: bold;
          font-size: 14px;
        }

        .mechanism-details {
          font-size: 12px;
          color: #a0aec0;
        }

        .no-mechanism {
          color: #718096;
          font-style: italic;
          font-size: 14px;
        }

        .quick-controls {
          display: flex;
          gap: 5px;
        }

        .control-button {
          width: 36px;
          height: 36px;
          background: #4a5568;
          border: 1px solid #718096;
          border-radius: 6px;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          transition: all 0.2s;
        }

        .control-button:hover {
          background: #718096;
        }

        .control-button.playing {
          background: #d69e2e;
          border-color: #d69e2e;
        }

        .view-options {
          display: flex;
          gap: 5px;
        }

        .view-button {
          width: 32px;
          height: 32px;
          background: transparent;
          border: 1px solid #4a5568;
          border-radius: 4px;
          color: #a0aec0;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          transition: all 0.2s;
        }

        .view-button:hover {
          background: #4a5568;
          color: white;
        }

        .view-button.active {
          background: #38a169;
          border-color: #38a169;
          color: white;
        }

        .info-section {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .version {
          font-size: 12px;
          color: #718096;
        }

        .info-button {
          width: 28px;
          height: 28px;
          background: transparent;
          border: 1px solid #4a5568;
          border-radius: 50%;
          color: #a0aec0;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          transition: all 0.2s;
        }

        .info-button:hover {
          background: #4a5568;
          color: white;
        }

        @media (max-width: 768px) {
          .toolbar {
            padding: 0 10px;
            height: 50px;
          }
          
          .nav-text, .mechanism-details, .version {
            display: none;
          }
          
          .toolbar-section {
            gap: 5px;
          }
        }
      `}</style>
    </div>
  );
}