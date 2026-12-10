import { useState } from 'react'

import useProctoring from '../hooks/useProctoring'
import useCamera from '../hooks/useCamera'
import useFaceDetection from '../hooks/useFaceDetection'
import useMicrophoneDetection from '../hooks/useMicrophoneDetection'
import useBrowserDetection from '../hooks/useBrowserDetection'

import {
  VIOLATION_TYPE,
  SEVERITY,
} from '../types/proctoring'


const ProctoringTest = () => {
  const [
    interviewId,
    setInterviewId,
  ] = useState(1)

  const {
    proctoringId,
    status,
    error,
    reportViolation,
    completeProctoring,
  } = useProctoring({
    moduleType: 'INTERVIEW',
    moduleSessionId: interviewId,
    enabled: true,
  })

  const {
    videoRef,
    cameraActive,
    cameraError,
  } = useCamera({
    enabled:
      proctoringId !== null &&
      status === 'ACTIVE',
  })

  const {
    faceCount,
    faceStatus,
    missingDuration,
    detectorReady,
    detectionError,
  } = useFaceDetection({
    enabled:
      proctoringId !== null &&
      status === 'ACTIVE',

    videoRef,

    reportViolation,
  })

  const {
    microphoneActive,
    audioLevel,
    audioDuration,
    voiceStatus,
    microphoneError,
  } = useMicrophoneDetection({
    enabled:
      proctoringId !== null &&
      status === 'ACTIVE',

    mediaStream: null,

    reportViolation,
  })

  useBrowserDetection({
    enabled:
      proctoringId !== null &&
      status === 'ACTIVE',

    reportViolation,
  })

  const handleTabSwitchTest =
    async () => {
      await reportViolation(
        VIOLATION_TYPE.TAB_SWITCH,
        SEVERITY.LOW,
        'Test tab switch violation.',
      )
    }

  const handleFaceMissingTest =
    async () => {
      await reportViolation(
        VIOLATION_TYPE.FACE_MISSING,
        SEVERITY.HIGH,
        'Test face missing violation.',
      )
    }

  const handleFinish =
    async () => {
      await completeProctoring()
    }

  return (
    <div
      style={{
        maxWidth: '850px',
        margin: '40px auto',
        padding: '24px',
      }}
    >
      <h1>
        Proctoring Test
      </h1>

      <p>
        Interview ID:
      </p>

      <input
        type="number"
        value={interviewId}
        onChange={(event) =>
          setInterviewId(
            Number(event.target.value),
          )
        }
        disabled={
          proctoringId !== null
        }
      />

      <hr />

      <h2>
        Proctoring State
      </h2>

      <p>
        Proctoring ID:{' '}
        {proctoringId ?? 'Starting...'}
      </p>

      <p>
        Status: {status}
      </p>

      <hr />

      <h2>
        Camera
      </h2>

      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        style={{
          width: '100%',
          maxWidth: '640px',
          backgroundColor: '#000',
        }}
      />

      <p>
        Camera:{' '}
        {cameraActive
          ? 'ACTIVE'
          : 'INACTIVE'}
      </p>

      {cameraError && (
        <p>
          Camera Error:{' '}
          {cameraError.message}
        </p>
      )}

      <hr />

      <h2>
        Face Detection
      </h2>

      <p>
        Detector:{' '}
        {detectorReady
          ? 'READY'
          : 'LOADING'}
      </p>

      <p>
        Face Count: {faceCount}
      </p>

      <p>
        Face Status: {faceStatus}
      </p>

      <p>
        Missing Duration:{' '}
        {Number(
          missingDuration ?? 0,
        ).toFixed(1)}
        s
      </p>

      {detectionError && (
        <p>
          Detection Error:{' '}
          {detectionError.message}
        </p>
      )}

      <hr />

      <h2>
        Microphone Detection
      </h2>

      <p>
        Microphone:{' '}
        {microphoneActive
          ? 'ACTIVE'
          : 'INACTIVE'}
      </p>

      <p>
        Audio Level:{' '}
        {Number(audioLevel).toFixed(3)}
      </p>

      <p>
        Voice Status: {voiceStatus}
      </p>

      <p>
        Audio Duration:{' '}
        {Number(audioDuration).toFixed(1)}
        s
      </p>

      {microphoneError && (
        <p>
          Microphone Error:{' '}
          {microphoneError.message}
        </p>
      )}

      <hr />

      <h2>
        Manual Tests
      </h2>

      <button
        onClick={handleTabSwitchTest}
        disabled={
          !proctoringId ||
          status !== 'ACTIVE'
        }
      >
        Test TAB SWITCH
      </button>

      <button
        onClick={handleFaceMissingTest}
        disabled={
          !proctoringId ||
          status !== 'ACTIVE'
        }
      >
        Test FACE MISSING
      </button>

      <hr />

      <button
        onClick={handleFinish}
        disabled={
          !proctoringId ||
          status !== 'ACTIVE'
        }
      >
        Finish Proctoring
      </button>

      {error && (
        <p
          style={{
            color: 'red',
          }}
        >
          {error.message ??
            'Proctoring error occurred.'}
        </p>
      )}
    </div>
  )
}


export default ProctoringTest