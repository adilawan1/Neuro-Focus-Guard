// src/utils/sound.ts

// We use the browser's native AudioContext
// This acts like a virtual synthesizer inside your code.
const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()

export const playWarningSound = () => {
  // 1. Create the Oscillator (The Sound Generator)
  const oscillator = audioCtx.createOscillator()

  // 2. Create a Gain Node (The Volume Knob)
  const gainNode = audioCtx.createGain()

  // 3. Connect them: Oscillator -> Volume -> Speakers
  oscillator.connect(gainNode)
  gainNode.connect(audioCtx.destination)

  // 4. Configure the sound
  oscillator.type = 'square' // "Square" sounds like a harsh robot beep
  oscillator.frequency.setValueAtTime(440, audioCtx.currentTime) // 440Hz (Standard A note)
  oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.1) // Slide pitch up quickly

  // 5. Configure the volume (Fade out so it doesn't click)
  gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime) // 10% volume
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5)

  // 6. Play it
  oscillator.start()
  oscillator.stop(audioCtx.currentTime + 0.5) // Stop after 0.5 seconds
}
