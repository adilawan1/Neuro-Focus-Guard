import { useState } from 'react'
import { VisionEngine } from './components/VisionEngine'

function App() {
  // 1. State: The memory of the app
  const [isDistracted, setIsDistracted] = useState(false)

  // 2. The Handler: What to do when the engine signals a change
  const handleDistractionChange = (status: boolean) => {
    setIsDistracted(status)
  }
  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
      {/* THE DIMMER OVERLAY */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'black',
          pointerEvents: 'none', // Lets you click through the darkness
          opacity: isDistracted ? 0.95 : 0, // 0.95 is very dark, 0 is transparent
          transition: 'opacity 0.8s ease-in-out', // Smooth fade in/out
          zIndex: 9000
        }}
      />

      {/* The Actual App Content */}
      <div style={{ padding: '50px', color: '#333' }}>
        <h1>Neuro Focus Guard</h1>
        <h2>Status: {isDistracted ? 'DISTRACTED ⚠️' : 'Focused ✅'}</h2>
        <p>Try looking over your shoulder...</p>
      </div>

      {/* The Vision Engine (Hidden Logic) */}
      <VisionEngine onDistractionChange={handleDistractionChange} />
    </div>
  )
}

export default App
