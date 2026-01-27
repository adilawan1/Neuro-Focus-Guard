import { useState, useEffect } from 'react'
import { VisionEngine } from './components/VisionEngine'
import { playWarningSound } from './utils/sound'

function App() {
  const [isDistracted, setIsDistracted] = useState(false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (active && isDistracted) {
      playWarningSound()
    }
  }, [isDistracted, active])

  return (
    // 'h-screen w-screen' = Full viewport size
    // 'flex items-center justify-center' = Centering everything
    // 'bg-slate-900' = Dark background
    <div className="h-screen w-screen text-white flex flex-col items-center justify-end pb-10 relative overflow-hidden">
      {/* --- THE DIMMER OVERLAY --- */}
      {/* absolute inset-0 = Cover the whole screen */}
      {/* transition-opacity duration-700 = Smooth fade */}
      <div
        className={`absolute inset-0 bg-black z-50 pointer-events-none transition-opacity duration-700 ease-in-out ${
          active && isDistracted ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* --- THE DASHBOARD CARD --- */}
      {/* backdrop-blur-md = The frosted glass effect */}
      <div className="z-10 bg-slate-800/80 backdrop-blur-md border border-slate-700 p-10 rounded-2xl shadow-2xl text-center max-w-md w-full mx-4">
        <h1 className="text-3xl font-bold mb-2 tracking-wider text-cyan-400">NEURO GUARD</h1>
        <p className="text-slate-400 mb-8 text-sm uppercase tracking-widest">
          Focus Protection System
        </p>

        {!active ? (
          <button
            onClick={() => setActive(true)}
            className="group relative px-8 py-3 bg-cyan-600 hover:bg-cyan-500 rounded-full font-bold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(8,145,178,0.5)]"
          >
            INITIALIZE SYSTEM
          </button>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col items-center gap-2">
              <span className="text-xs text-slate-500 uppercase">Current Status</span>

              {/* Dynamic Status Badge */}
              <div
                className={`px-6 py-2 rounded-full border-2 font-mono font-bold text-xl tracking-wide transition-colors ${
                  isDistracted
                    ? 'bg-red-500/10 border-red-500 text-red-500 animate-pulse'
                    : 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                }`}
              >
                {isDistracted ? '⚠️ DISTRACTED' : '● FOCUSED'}
              </div>
            </div>

            <button
              onClick={() => setActive(false)}
              className="text-sm text-slate-500 hover:text-white underline decoration-slate-600 hover:decoration-white underline-offset-4 transition-all"
            >
              Terminate Session
            </button>
          </div>
        )}
      </div>

      {/* --- THE VISION ENGINE (Hidden Logic) --- */}
      {active && <VisionEngine onDistractionChange={setIsDistracted} />}
    </div>
  )
}

export default App
