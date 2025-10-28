import { useState, useRef, useEffect } from 'react';
import { useMech } from '../mech/store';

interface TimelineProps {
  duration?: number;
  visible?: boolean;
}

export default function Timeline({ duration = 10, visible = true }: TimelineProps) {
  const { 
    time, 
    playing, 
    speed,
    setTime, 
    setPlaying,
    setSpeed 
  } = useMech();
  
  const [isDragging, setIsDragging] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);
  const [markers, setMarkers] = useState<number[]>([]);

  // Add time markers
  useEffect(() => {
    const newMarkers: number[] = [];
    for (let i = 0; i <= duration; i += 1) {
      newMarkers.push(i);
    }
    setMarkers(newMarkers);
  }, [duration]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    updateTimeFromMouse(e);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      updateTimeFromMouse(e);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const updateTimeFromMouse = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    
    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const newTime = percentage * duration;
    
    setTime(newTime);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = (seconds % 60).toFixed(1);
    return `${mins}:${secs.padStart(4, '0')}`;
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
  };

  const togglePlayback = () => {
    setPlaying(!playing);
  };

  const resetTime = () => {
    setTime(0);
    setPlaying(false);
  };

  if (!visible) {
    return null;
  }

  const progressPercentage = Math.min(100, (time / duration) * 100);

  return (
    <div className="timeline">
      {/* Controls */}
      <div className="timeline-controls">
        <button 
          onClick={togglePlayback}
          className={`play-button ${playing ? 'playing' : ''}`}
          title={playing ? 'Pause' : 'Play'}
        >
          {playing ? '⏸️' : '▶️'}
        </button>
        
        <button 
          onClick={resetTime}
          className="reset-button"
          title="Reset to start"
        >
          ⏮️
        </button>
        
        <div className="time-display">
          {formatTime(time)} / {formatTime(duration)}
        </div>
      </div>

      {/* Timeline Bar */}
      <div 
        className="timeline-bar"
        ref={timelineRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Background track */}
        <div className="timeline-track" />
        
        {/* Progress fill */}
        <div 
          className="timeline-progress"
          style={{ width: `${progressPercentage}%` }}
        />
        
        {/* Time markers */}
        <div className="timeline-markers">
          {markers.map(marker => (
            <div
              key={marker}
              className="timeline-marker"
              style={{ left: `${(marker / duration) * 100}%` }}
            >
              <div className="marker-line" />
              <div className="marker-label">{marker}s</div>
            </div>
          ))}
        </div>
        
        {/* Current time indicator */}
        <div 
          className="timeline-indicator"
          style={{ left: `${progressPercentage}%` }}
        >
          <div className="indicator-handle" />
          <div className="indicator-tooltip">
            {formatTime(time)}
          </div>
        </div>
      </div>

      {/* Speed Control */}
      <div className="speed-controls">
        <label className="speed-label">Speed:</label>
        <div className="speed-buttons">
          {[0.25, 0.5, 1, 2, 4].map(speedValue => (
            <button
              key={speedValue}
              onClick={() => handleSpeedChange(speedValue)}
              className={`speed-button ${speed === speedValue ? 'active' : ''}`}
            >
              {speedValue}x
            </button>
          ))}
        </div>
        
        <div className="speed-slider">
          <input
            type="range"
            min="0.1"
            max="5"
            step="0.1"
            value={speed}
            onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
            title={`Speed: ${speed.toFixed(1)}x`}
          />
          <span className="speed-value">{speed.toFixed(1)}x</span>
        </div>
      </div>

      <style>{`
        .timeline {
          display: flex;
          align-items: center;
          gap: 15px;
          background: #2d3748;
          color: white;
          padding: 10px 20px;
          border-top: 1px solid #4a5568;
          box-shadow: 0 -2px 4px rgba(0, 0, 0, 0.1);
          min-height: 60px;
        }

        .timeline-controls {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .play-button, .reset-button {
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

        .play-button:hover, .reset-button:hover {
          background: #718096;
        }

        .play-button.playing {
          background: #d69e2e;
          border-color: #d69e2e;
        }

        .time-display {
          font-family: monospace;
          font-size: 14px;
          font-weight: bold;
          min-width: 100px;
          text-align: center;
          background: #1a202c;
          padding: 8px 12px;
          border-radius: 4px;
          border: 1px solid #4a5568;
        }

        .timeline-bar {
          flex: 1;
          position: relative;
          height: 40px;
          cursor: pointer;
          user-select: none;
        }

        .timeline-track {
          position: absolute;
          top: 50%;
          left: 0;
          right: 0;
          height: 6px;
          background: #4a5568;
          border-radius: 3px;
          transform: translateY(-50%);
        }

        .timeline-progress {
          position: absolute;
          top: 50%;
          left: 0;
          height: 6px;
          background: linear-gradient(90deg, #3182ce, #63b3ed);
          border-radius: 3px;
          transform: translateY(-50%);
          transition: width 0.1s ease;
        }

        .timeline-markers {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 100%;
        }

        .timeline-marker {
          position: absolute;
          top: 0;
          height: 100%;
          pointer-events: none;
        }

        .marker-line {
          position: absolute;
          top: 50%;
          left: 0;
          width: 1px;
          height: 12px;
          background: #718096;
          transform: translate(-50%, -50%);
        }

        .marker-label {
          position: absolute;
          top: 100%;
          left: 0;
          transform: translateX(-50%);
          font-size: 10px;
          color: #a0aec0;
          margin-top: 2px;
        }

        .timeline-indicator {
          position: absolute;
          top: 0;
          height: 100%;
          pointer-events: none;
          z-index: 10;
        }

        .indicator-handle {
          position: absolute;
          top: 50%;
          left: 0;
          width: 16px;
          height: 16px;
          background: #3182ce;
          border: 2px solid white;
          border-radius: 50%;
          transform: translate(-50%, -50%);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }

        .indicator-tooltip {
          position: absolute;
          bottom: 100%;
          left: 0;
          transform: translateX(-50%);
          background: #1a202c;
          color: white;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-family: monospace;
          margin-bottom: 5px;
          opacity: 0;
          transition: opacity 0.2s;
          pointer-events: none;
        }

        .timeline-indicator:hover .indicator-tooltip {
          opacity: 1;
        }

        .speed-controls {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .speed-label {
          font-size: 12px;
          color: #a0aec0;
          font-weight: 500;
        }

        .speed-buttons {
          display: flex;
          gap: 2px;
        }

        .speed-button {
          padding: 4px 8px;
          background: #4a5568;
          border: 1px solid #718096;
          color: #a0aec0;
          cursor: pointer;
          font-size: 11px;
          transition: all 0.2s;
        }

        .speed-button:first-child {
          border-radius: 4px 0 0 4px;
        }

        .speed-button:last-child {
          border-radius: 0 4px 4px 0;
        }

        .speed-button:hover {
          background: #718096;
          color: white;
        }

        .speed-button.active {
          background: #3182ce;
          border-color: #3182ce;
          color: white;
        }

        .speed-slider {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .speed-slider input[type="range"] {
          width: 80px;
        }

        .speed-value {
          font-size: 12px;
          font-family: monospace;
          color: #a0aec0;
          min-width: 30px;
        }

        @media (max-width: 768px) {
          .timeline {
            flex-direction: column;
            gap: 10px;
            padding: 10px;
          }
          
          .timeline-controls, .speed-controls {
            width: 100%;
            justify-content: center;
          }
          
          .speed-buttons {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}