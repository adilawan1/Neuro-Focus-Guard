import { VisionEngine } from './components/VisionEngine'

function App() {
  return (
    <div className="app-container">
      <h1>Neuro Focus Guard</h1>
      <p>System Status: Vision Engine Initializing...</p>

      {/* Mounting the Vision Engine */}
      <VisionEngine />
    </div>
  )
}

export default App
