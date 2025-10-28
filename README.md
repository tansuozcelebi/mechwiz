# MechViz - 3D Mechanism Visualization Web App

A comprehensive web-based application for designing, simulating, and analyzing planar mechanisms in a beautiful 3D environment.

## 🚀 Features

- **3D Visualization**: Real-time 3D rendering with Three.js
- **Interactive Design**: Create and edit mechanisms with mouse controls
- **Live Simulation**: Animate mechanisms with adjustable speed controls
- **Kinematic Analysis**: Generate position, velocity, and acceleration plots
- **Local Storage**: Save and load designs using IndexedDB
- **Responsive UI**: Modern interface with dark theme

## 🛠️ Tech Stack

- **Frontend**: React 18 + Vite
- **3D Graphics**: Three.js + @react-three/fiber + @react-three/drei
- **State Management**: Zustand
- **Storage**: LocalForage (IndexedDB)
- **Language**: TypeScript/JavaScript
- **Styling**: CSS-in-JS with modern responsive design

## 📁 Project Structure

```
src/
├── App.jsx                 # Main application component
├── App.css                 # Global styles
├── main.jsx                # Application entry point
├── routes/                 # Page components
│   ├── DesignPage.tsx      # Mechanism design interface
│   ├── RunPage.tsx         # Simulation and animation
│   └── AnalysisPage.tsx    # Kinematic analysis and plotting
├── scene/                  # 3D scene components
│   ├── Canvas3D.tsx        # Main 3D canvas setup
│   ├── Lights.tsx          # Lighting configuration
│   └── Ground.tsx          # Ground plane and grid
├── mech/                   # Mechanism logic
│   ├── types.ts            # TypeScript type definitions
│   ├── store.ts            # Zustand state management
│   ├── solver.ts           # Kinematic solver algorithms
│   ├── io.ts               # Data persistence
│   └── samples.ts          # Example mechanisms
└── ui/                     # UI components
    ├── Toolbar.tsx         # Top navigation bar
    └── Timeline.tsx        # Animation timeline control
```

## 🎯 Core Features

### Design Mode
- Create and edit 4-bar linkage mechanisms
- Interactive 3D joint and link manipulation
- Save/load designs to/from local storage
- Real-time visual feedback

### Run Mode
- Animate mechanisms with realistic motion
- Adjustable simulation speed (0.1x to 5x)
- Play/pause/reset controls
- Interactive timeline scrubbing

### Analysis Mode
- Generate kinematic analysis data
- Plot position, velocity, and acceleration curves
- Export data to CSV format
- View trajectory paths

## 🔧 Installation & Setup

1. **Clone and Setup**:
   ```bash
   cd mechviz
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Build for Production**:
   ```bash
   npm run build
   ```

## 🎮 Usage

1. **Getting Started**:
   - Open the application in your browser
   - Three sample mechanisms are pre-loaded
   - Switch between Design, Run, and Analysis modes using the toolbar

2. **Design Mode**:
   - Select a mechanism from the dropdown or create a new one
   - Click on joints to select and view properties
   - Save your designs for later use

3. **Run Mode**:
   - Select a mechanism to animate
   - Use play/pause controls to control animation
   - Adjust speed with the speed slider
   - Scrub through time using the timeline

4. **Analysis Mode**:
   - Select a mechanism and time range
   - Generate analysis data
   - View plots for different joints
   - Export data as CSV for external analysis

## 🧮 Mechanism Solver

The application implements a robust 4-bar linkage solver using:

- **Circle-Circle Intersection**: For determining joint positions
- **Geometric Constraints**: Maintaining link lengths
- **Numerical Methods**: For velocity and acceleration calculations

### Example Mechanism JSON:
```json
{
  "id": "fourbar-1",
  "name": "4-Bar Linkage",
  "joints": [
    {"id": "A", "pos": {"x": 0, "y": 0}, "ground": true},
    {"id": "B", "pos": {"x": 30, "y": 0}},
    {"id": "C", "pos": {"x": 75, "y": 20}},
    {"id": "D", "pos": {"x": 100, "y": 0}, "ground": true}
  ],
  "links": [
    {"id": "AB", "joints": ["A", "B"], "color": "#ffb703"}
  ],
  "drivers": [
    {"id": "drv1", "jointId": "A", "rpm": 30}
  ]
}
```

## 🎨 3D Rendering Features

- **PBR Materials**: Physically-based rendering for realistic appearance
- **Dynamic Lighting**: Multiple light sources with shadows
- **Orbit Controls**: Intuitive camera manipulation
- **Grid & Axes**: Visual reference helpers
- **Smooth Animation**: 60fps animation with proper frame timing

## 💾 Data Persistence

- **Local Storage**: Uses IndexedDB via LocalForage
- **Import/Export**: JSON format for sharing mechanisms
- **Auto-Save**: Designs are automatically saved
- **Cross-Session**: Data persists between browser sessions

## 🚀 Future Enhancements

- [ ] General constraint solver for complex mechanisms
- [ ] Dynamic simulation with forces and inertia
- [ ] HDR environment mapping for enhanced reflections
- [ ] Multi-loop mechanism support
- [ ] Cloud synchronization and sharing
- [ ] Advanced analysis tools (FFT, frequency domain)
- [ ] 3D mechanism support (spatial linkages)

## 📄 License

This project is created as a Proof of Concept for mechanism visualization and analysis.

## 👨‍💻 Author

**KREA Innovation**  
3D Mechanism Visualization POC  
Built with React + Three.js + OrbitControls + LocalForage

---

## 🔗 Quick Links

- **Local Development**: http://localhost:5173/
- **Repository**: [Add your repository URL here]
- **Documentation**: [Add documentation URL here]

## 🐛 Known Issues

- Mechanism editing is currently view-only in 3D mode
- Only 4-bar linkages are fully supported
- Some lint warnings present (to be addressed in future versions)

## 🤝 Contributing

This is a proof-of-concept project. Feel free to fork and enhance!

---

*Built with ❤️ for the mechanical engineering community*
