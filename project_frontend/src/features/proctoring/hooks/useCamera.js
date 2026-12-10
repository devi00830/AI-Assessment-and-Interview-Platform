import { useCallback, useEffect, useRef, useState } from 'react'

const useCamera = ({ enabled }) => {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const startingRef = useRef(false)

  const [isCameraActive, setIsCameraActive] = useState(false)
  const [cameraError, setCameraError] = useState(null)

  /*
   * Start the webcam.
   */
  const startCamera = useCallback(async () => {
    // Camera is already running.
    if (streamRef.current) {
      return
    }

    // Prevent multiple simultaneous getUserMedia() calls.
    if (startingRef.current) {
      return
    }

    startingRef.current = true

    try {
      setCameraError(null)

      console.log('STARTING CAMERA')

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        })

      /*
       * It is possible that the component was disabled
       * while getUserMedia() was waiting for permission.
       *
       * In that case, immediately stop the newly-created stream.
       */
      if (!enabled) {
        stream.getTracks().forEach((track) => {
          track.stop()
        })

        startingRef.current = false
        return
      }

      streamRef.current = stream

      /*
       * Connect the MediaStream to the video element.
       */
      if (videoRef.current) {
        videoRef.current.srcObject = stream

        try {
          await videoRef.current.play()
        } catch (playError) {
          /*
           * Some browsers can reject play().
           * The stream itself may still be valid.
           */
          console.warn(
            'Video autoplay failed:',
            playError,
          )
        }
      }

      setIsCameraActive(true)

      console.log('CAMERA STARTED')
    } catch (error) {
      console.error(
        'Failed to start camera:',
        error,
      )

      setCameraError(error)
      setIsCameraActive(false)
    } finally {
      startingRef.current = false
    }
  }, [enabled])

  /*
   * Stop the webcam.
   */
  const stopCamera = useCallback(() => {
    const stream = streamRef.current

    /*
     * IMPORTANT:
     *
     * Only perform the camera-stop operation if
     * an actual stream exists.
     *
     * This prevents meaningless repeated:
     *
     * CAMERA STOPPED
     *
     * messages during React cleanup.
     */
    if (!stream) {
      return
    }

    console.log('STOPPING CAMERA')

    stream.getTracks().forEach((track) => {
      track.stop()
    })

    streamRef.current = null

    if (videoRef.current) {
      videoRef.current.pause()
      videoRef.current.srcObject = null
    }

    setIsCameraActive(false)

    console.log('CAMERA STOPPED')
  }, [])

  /*
   * Start/stop camera according to
   * the proctoring state.
   */
  useEffect(() => {
    if (enabled) {
      startCamera()
    } else {
      stopCamera()
    }

    return () => {
      stopCamera()
    }
  }, [
    enabled,
    startCamera,
    stopCamera,
  ])

  return {
    videoRef,
    isCameraActive,
    cameraError,
    startCamera,
    stopCamera,
  }
}

export default useCamera