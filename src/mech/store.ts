import { create } from 'zustand';
import { Mechanism, SimulationState, AnalysisData } from './types';

interface MechStore {
  // Design state
  designs: Mechanism[];
  active: Mechanism | null;
  
  // Simulation state
  playing: boolean;
  time: number;
  simulationState: SimulationState | null;
  analysisData: AnalysisData | null;
  
  // Settings
  speed: number; // simulation speed multiplier
  showGrid: boolean;
  showAxes: boolean;
  
  // Actions
  setDesigns: (designs: Mechanism[]) => void;
  addDesign: (design: Mechanism) => void;
  updateDesign: (design: Mechanism) => void;
  deleteDesign: (id: string) => void;
  setActive: (mechanism: Mechanism | null) => void;
  
  // Simulation actions
  setPlaying: (playing: boolean) => void;
  setTime: (time: number) => void;
  tick: (deltaTime: number) => void;
  resetSimulation: () => void;
  setSimulationState: (state: SimulationState) => void;
  setAnalysisData: (data: AnalysisData) => void;
  
  // Settings actions
  setSpeed: (speed: number) => void;
  setShowGrid: (show: boolean) => void;
  setShowAxes: (show: boolean) => void;
}

export const useMech = create<MechStore>((set, get) => ({
  // Initial state
  designs: [],
  active: null,
  playing: false,
  time: 0,
  simulationState: null,
  analysisData: null,
  speed: 1.0,
  showGrid: true,
  showAxes: true,
  
  // Design actions
  setDesigns: (designs) => set({ designs }),
  
  addDesign: (design) => set((state) => ({ 
    designs: [...state.designs, design] 
  })),
  
  updateDesign: (design) => set((state) => ({
    designs: state.designs.map(d => d.id === design.id ? design : d),
    active: state.active?.id === design.id ? design : state.active
  })),
  
  deleteDesign: (id) => set((state) => ({
    designs: state.designs.filter(d => d.id !== id),
    active: state.active?.id === id ? null : state.active
  })),
  
  setActive: (mechanism) => set({ 
    active: mechanism, 
    time: 0, 
    playing: false,
    simulationState: null 
  }),
  
  // Simulation actions
  setPlaying: (playing) => set({ playing }),
  
  setTime: (time) => set({ time }),
  
  tick: (deltaTime) => {
    const state = get();
    if (state.playing) {
      set({ time: state.time + deltaTime * state.speed });
    }
  },
  
  resetSimulation: () => set({ 
    time: 0, 
    playing: false, 
    simulationState: null,
    analysisData: null 
  }),
  
  setSimulationState: (simulationState) => set({ simulationState }),
  
  setAnalysisData: (analysisData) => set({ analysisData }),
  
  // Settings actions
  setSpeed: (speed) => set({ speed }),
  setShowGrid: (showGrid) => set({ showGrid }),
  setShowAxes: (showAxes) => set({ showAxes }),
}));