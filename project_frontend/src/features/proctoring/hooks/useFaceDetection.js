import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  FaceDetector,
  FilesetResolver,
} from '@mediapipe/tasks-vision'

import {
  VIOLATION_TYPE,
  SEVERITY,
} from '../types/proctoring'

const MEDIAPIPE_WASM_PATH =
  '/mediapipe/wasm'

const FACE_MODEL_PATH =
  'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'

const VIOLATION_DELAY = 5000

export const FACE_STATUS = {
  UNKNOWN: 'UNKNOWN',
  PRESENT: 'PRESENT',
  CHECKING: 'CHECKING',
  VIOLATION: 'VIOLATION',
  MULTIPLE_FACES: 'MULTIPLE_FACES',
}

const useFaceDetection = ({
  enabled,
  videoRef,
  reportViolation,
}) => {
  const detectorRef = useRef(null)

  const animationFrameRef =
    useRef(null)

  const reportViolationRef =
    useRef(reportViolation)

  const violationStartRef =
    useRef(null)

  const currentConditionRef =
    useRef(null)

  const violationReportedRef =
    useRef(false)

  const [faceCount, setFaceCount] =
    useState(0)

  const [faceStatus, setFaceStatus] =
    useState(FACE_STATUS.UNKNOWN)

  const [
    missingDuration,
    setMissingDuration,
  ] = useState(0)

  const [
    detectorReady,
    setDetectorReady,
  ] = useState(false)

  const [
    detectionError,
    setDetectionError,
  ] = useState(null)

  useEffect(() => {
    reportViolationRef.current =
      reportViolation
  }, [reportViolation])

  useEffect(() => {
    let cancelled = false

    const initializeDetector =
      async () => {
        try {
          setDetectionError(null)

          const vision =
            await FilesetResolver.forVisionTasks(
              MEDIAPIPE_WASM_PATH,
            )

          const detector =
            await FaceDetector.createFromOptions(
              vision,
              {
                baseOptions: {
                  modelAssetPath:
                    FACE_MODEL_PATH,
                },

                runningMode: 'VIDEO',

                minDetectionConfidence: 0.5,

                minSuppressionThreshold: 0.3,
              },
            )

          if (cancelled) {
            detector.close()
            return
          }

          detectorRef.current =
            detector

          setDetectorReady(true)

          setFaceStatus(
            FACE_STATUS.UNKNOWN,
          )
        } catch (error) {
          if (!cancelled) {
            console.error(
              'Failed to initialize face detector:',
              error,
            )

            setDetectionError(error)

            setDetectorReady(false)
          }
        }
      }

    if (enabled) {
      initializeDetector()
    }

    return () => {
      cancelled = true

      if (
        animationFrameRef.current
      ) {
        cancelAnimationFrame(
          animationFrameRef.current,
        )

        animationFrameRef.current =
          null
      }

      if (detectorRef.current) {
        detectorRef.current.close()

        detectorRef.current =
          null
      }

      violationStartRef.current =
        null

      currentConditionRef.current =
        null

      violationReportedRef.current =
        false

      setDetectorReady(false)

      setFaceCount(0)

      setMissingDuration(0)

      setFaceStatus(
        FACE_STATUS.UNKNOWN,
      )
    }
  }, [enabled])

  useEffect(() => {
    if (
      !enabled ||
      !detectorReady ||
      !videoRef?.current ||
      !detectorRef.current
    ) {
      return
    }

    let stopped = false

    const resetViolation = () => {
      violationStartRef.current =
        null

      currentConditionRef.current =
        null

      violationReportedRef.current =
        false

      setMissingDuration(0)
    }

    const handleCondition = async (
      condition,
      violationType,
      severity,
      description,
    ) => {
      const now = Date.now()

      if (
        currentConditionRef.current !==
        condition
      ) {
        currentConditionRef.current =
          condition

        violationStartRef.current =
          now

        violationReportedRef.current =
          false
      }

      const elapsed =
        now -
        violationStartRef.current

      if (
        condition === 'FACE_MISSING'
      ) {
        setMissingDuration(
          Math.min(
            elapsed / 1000,
            VIOLATION_DELAY / 1000,
          ),
        )

        setFaceStatus(
          elapsed >= VIOLATION_DELAY
            ? FACE_STATUS.VIOLATION
            : FACE_STATUS.CHECKING,
        )
      }

      if (
        condition === 'MULTIPLE_FACES'
      ) {
        setMissingDuration(0)

        setFaceStatus(
          FACE_STATUS.MULTIPLE_FACES,
        )
      }

      if (
        elapsed < VIOLATION_DELAY ||
        violationReportedRef.current
      ) {
        return
      }

      violationReportedRef.current =
        true

      try {
        await reportViolationRef.current(
          violationType,
          severity,
          description,
        )
      } catch (error) {
        violationReportedRef.current =
          false
          
        console.error(
          `Failed to report ${violationType}:`,
          error,
        )
      }
    }

    const detectFaces = async () => {
      if (stopped) {
        return
      }

      const video =
        videoRef.current

      const detector =
        detectorRef.current

      if (
        !video ||
        !detector ||
        video.readyState < 2
      ) {
        if (!stopped) {
          animationFrameRef.current =
            requestAnimationFrame(
              detectFaces,
            )
        }

        return
      }

      try {
        const result =
          detector.detectForVideo(
            video,
            performance.now(),
          )

        const count =
          result.detections.length

        setFaceCount(count)

        if (count === 1) {
          resetViolation()

          setFaceStatus(
            FACE_STATUS.PRESENT,
          )
        }

        if (count === 0) {
          await handleCondition(
            'FACE_MISSING',
            VIOLATION_TYPE.FACE_MISSING,
            SEVERITY.HIGH,
            'No face detected continuously for 5 seconds.',
          )
        }

        if (count > 1) {
          await handleCondition(
            'MULTIPLE_FACES',
            VIOLATION_TYPE.MULTIPLE_FACES,
            SEVERITY.HIGH,
            `${count} faces detected continuously for 5 seconds.`,
          )
        }
      } catch (error) {
        console.error(
          'Face detection error:',
          error,
        )
      }

      if (!stopped) {
        animationFrameRef.current =
          requestAnimationFrame(
            detectFaces,
          )
      }
    }

    animationFrameRef.current =
      requestAnimationFrame(
        detectFaces,
      )

    return () => {
      stopped = true

      if (
        animationFrameRef.current
      ) {
        cancelAnimationFrame(
          animationFrameRef.current,
        )

        animationFrameRef.current =
          null
      }
    }
  }, [
    enabled,
    detectorReady,
    videoRef,
  ])

  return {
    faceCount,
    faceStatus,
    missingDuration,
    detectorReady,
    detectionError,
  }
}

export default useFaceDetection