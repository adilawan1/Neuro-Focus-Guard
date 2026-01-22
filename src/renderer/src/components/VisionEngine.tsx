import { useEffect, useRef } from 'react'
import { FaceLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'
export const VisionEngine = () => {
  // 1. The "Hook" into the DOM
  const videoRef = useRef<HTMLVideoElement>(null)
  //Reference to our invisible scratchpad
  const canvasRef = useRef<HTMLCanvasElement>(null)
  //Ref to store the loaded AI Model so we can use it anywhere
  const faceLandmarkerRef = useRef<FaceLandmarker | null>(null)
  // 2. The "Side Effect" to start the camera
  useEffect(() => {
    const init = async () => {
      await setupModel()
      startCamera()
    }
    init()
    // [NEW] 2. Set up the Analysis Loop (The Heartbeat)
    const intervalId = setInterval(() => {
      analyzeFrame()
    }, 1000) // Run this every 1000ms (1 second)

    // [NEW] 3. Cleanup Function
    // This runs automatically if this component is removed from the screen
    return () => {
      clearInterval(intervalId)
    }
  }, [])

  // [NEW] Function to download and set up the AI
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

  // 3. The Function to get the stream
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

  // [NEW] 4. The Logic Function
  const analyzeFrame = () => {
    // Safety check: Ensure both Video and Canvas exist in the DOM
    if (!videoRef.current || !canvasRef.current || !faceLandmarkerRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')

    if (!context) return

    // Ensure video is playing
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      // [NEW] The AI Detection Step
      // We pass the raw HTML Video element directly to the AI
      const results = faceLandmarkerRef.current.detectForVideo(video, Date.now())

      // Check if a face was found
      if (results.faceLandmarks.length > 0) {
        // results.faceLandmarks is an array of faces. We only want the first one [0].
        const myFace = results.faceLandmarks[0]

        // Log the first point (nose tip is usually around index 1 or 4) just to verify
        console.log(`Face Detected! Nose Tip X: ${myFace[1].x}, Y: ${myFace[1].y}`)
      } else {
        console.log('No face detected.')
      }
    }
  }

  // 4. The Render (UI)
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, opacity: 0.5, zIndex: 9999 }}>
      {/* We make it visible for now for debugging */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        style={{ transform: 'scaleX(-1)' }} // Mirror the video
      />
      {/* [NEW] 5. The Invisible Canvas */}
      {/* We keep it hidden (display: none) because the user doesn't need to see it */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  )
}
