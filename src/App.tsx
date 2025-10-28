import { useState, useEffect } from 'react';
import { useMech } from './mech/store';
import { loadAllDesigns, saveAllDesigns } from './mech/io';
import { sampleMechanisms } from './mech/samples';
import Toolbar from './ui/Toolbar';
import Timeline from './ui/Timeline';
import DesignPage from './routes/DesignPage';
import RunPage from './routes/RunPage';
import AnalysisPage from './routes/AnalysisPage';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('design');
  const { setDesigns } = useMech();

  // Load saved designs on app start
  useEffect(() => {
    const initializeApp = async () => {
      try {
        const savedDesigns = await loadAllDesigns();
        
        // If no saved designs, initialize with samples
        if (savedDesigns.length === 0) {
          await saveAllDesigns(sampleMechanisms);
          setDesigns(sampleMechanisms);
        } else {
          setDesigns(savedDesigns);
        }
      } catch (error) {
        console.error('Failed to initialize app:', error);
        // Fallback to sample data if loading fails
        setDesigns(sampleMechanisms);
      }
    };

    initializeApp();
  }, [setDesigns]);

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'design':
        return <DesignPage />;
      case 'run':
        return <RunPage />;
      case 'analysis':
        return <AnalysisPage />;
      default:
        return <DesignPage />;
    }
  };

  const showTimeline = currentPage === 'run' || currentPage === 'analysis';

  return (
    <div className="app">
      <Toolbar currentPage={currentPage} onPageChange={setCurrentPage} />
      
      <main className="main-content">
        {renderCurrentPage()}
      </main>
      
      {showTimeline && (
        <Timeline visible={showTimeline} duration={10} />
      )}
    </div>
  );
}

export default App;
