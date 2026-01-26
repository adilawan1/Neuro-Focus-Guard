import { useEffect, useRef } from 'react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'

// Define the "Props" (The inputs/outputs for this component)
// We are asking the parent: "Give me a function to call when focus changes"
interface VisionEngineProps {
  onDistractionChange: (isDistracted: boolean) => void
}

export const VisionEngine = ({ onDistractionChange }: VisionEngineProps) => {
  //The "Hook" into the DOM
  const videoRef = useRef<HTMLVideoElement>(null)
  //Reference to our invisible scratchpad
  const canvasRef = useRef<HTMLCanvasElement>(null)
  //Ref to store the loaded AI Model so we can use it anywhere
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null)
  //The "Side Effect" to start the camera
  const lastDistractionState = useRef<boolean>(false) // To avoid spamming the parent
  useEffect(() => {
    const init = async () => {
      await setupModel()
      startCamera()
    }
    init()
    // Set up the Analysis Loop (The Heartbeat)
    const intervalId = setInterval(() => {
      analyzeFrame()
    }, 1000) // Run this every 1000ms (1 second)

    // Cleanup Function
    // This runs automatically if this component is removed from the screen
    return () => {
      clearInterval(intervalId)
    }
  }, [])

  // Function to download and set up the AI
  const setupModel = async () => {
    try {
      // Load the WASM files from Google's CDN
      const filesetResolver = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm'
      )

      // Configure the Face Landmarker
      faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(filesetResolver, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
          delegate: 'GPU' // Use the Graphics Card for speed
        },
        outputFaceBlendshapes: true, // Helps detect expressions (optional)
        runningMode: 'VIDEO',
        numFaces: 1
      })
      console.log('AI Model Loaded Successfully!')
    } catch (error) {
      console.error('Failed to load AI Model:', error)
    }
  }

  // The Function to get the stream
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: window.innerWidth, height: window.innerHeight }, // Resolution constraints
        audio: false // We don't need audio
      })

      // Connect the stream to our video element
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (error) {
      console.error('Error accessing webcam:', error)
    }
  }

  // The Logic Function
  const analyzeFrame = () => {
    // Ensure both Video and Canvas exist in the DOM
    if (!videoRef.current || !canvasRef.current || !faceLandmarkerRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')

    if (!context) return

    // Ensure video is playing
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      // The AI Detection Step
      // We pass the raw HTML Video element directly to the AI
      const results = faceLandmarkerRef.current.detectForVideo(video, Date.now())

      if (results.faceLandmarks.length > 0) {
        const face = results.faceLandmarks[0]

        // The Math Logic
        const isDistracted = checkHeadTurn(face)

        // Only update parent if the state actually changed (optimization)
        if (isDistracted !== lastDistractionState.current) {
          lastDistractionState.current = isDistracted
          onDistractionChange(isDistracted)
          console.log(isDistracted ? 'DISTRACTED!' : 'Focused')
        }
      }
    }
  }

  // The Geometry Function
  // Returns TRUE if distracted, FALSE if focused
  const checkHeadTurn = (landmarks: any[]) => {
    // Get Coordinates
    const nose = landmarks[1]
    const leftCheek = landmarks[234]
    const rightCheek = landmarks[454]

    // Calculate Distances (using only X coordinate for horizontal turn)
    // Note: In video, "Left" is your actual right because of mirroring, but the logic holds relative.
    const distToLeft = Math.abs(nose.x - leftCheek.x)
    const distToRight = Math.abs(nose.x - rightCheek.x)

    // The Ratio
    // If one side is > 2.5x larger than the other, you are turning.
    const ratio = distToLeft / distToRight

    // Thresholds:
    // If ratio > 2.5, nose is very close to right cheek (Turning Right)
    // If ratio < 0.4, nose is very close to left cheek (Turning Left)
    if (ratio > 2.5 || ratio < 0.4) {
      return true // Distracted
    }
    return false // Focused
  }
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, opacity: 0.5, zIndex: 9999 }}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ transform: 'scaleX(-1)' }} // Mirror the video
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  )
}
