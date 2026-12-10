import {
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  VIOLATION_TYPE,
  SEVERITY,
} from '../types/proctoring'

const BACKGROUND_VOICE_DELAY = 5000

const AUDIO_SILENCE_RESET_DELAY = 1500

const AUDIO_THRESHOLD = 0.04

const ANALYSIS_INTERVAL = 100

const useMicrophoneDetection = ({
  enabled,
  mediaStream,
  reportViolation,
}) => {
  const audioContextRef =
    useRef(null)

  const analyserRef =
    useRef(null)

  const sourceRef =
    useRef(null)

  const intervalRef =
    useRef(null)

  const reportViolationRef =
    useRef(reportViolation)

  const audioStartRef =
    useRef(null)

  const silenceStartRef =
    useRef(null)

  const violationReportedRef =
    useRef(false)

  const [
    microphoneActive,
    setMicrophoneActive,
  ] = useState(false)

  const [
    audioLevel,
    setAudioLevel,
  ] = useState(0)

  const [
    voiceStatus,
    setVoiceStatus,
  ] = useState('UNKNOWN')

  const [
    audioDuration,
    setAudioDuration,
  ] = useState(0)

  const [
    microphoneError,
    setMicrophoneError,
  ] = useState(null)

  useEffect(() => {
    reportViolationRef.current =
      reportViolation
  }, [reportViolation])

  useEffect(() => {
    let cancelled = false

    const resetAudioDetection = () => {
      audioStartRef.current =
        null

      silenceStartRef.current =
        null

      violationReportedRef.current =
        false

      setAudioDuration(0)
    }

    const startMicrophoneDetection =
      async () => {
        try {
          if (!mediaStream) {
            setMicrophoneActive(false)

            setVoiceStatus('WAITING')

            return
          }

          const audioTracks =
            mediaStream.getAudioTracks()

          if (
            audioTracks.length === 0
          ) {
            throw new Error(
              'No audio track available in the media stream.',
            )
          }

          resetAudioDetection()

          setMicrophoneError(null)

          const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext

          if (!AudioContext) {
            throw new Error(
              'Web Audio API is not supported by this browser.',
            )
          }

          const audioContext =
            new AudioContext()

          audioContextRef.current =
            audioContext

          if (
            audioContext.state ===
            'suspended'
          ) {
            await audioContext.resume()
          }

          if (cancelled) {
            await audioContext.close()

            return
          }

          const analyser =
            audioContext.createAnalyser()

          analyser.fftSize = 2048

          analyser.smoothingTimeConstant =
            0.8

          analyserRef.current =
            analyser

          const source =
            audioContext.createMediaStreamSource(
              mediaStream,
            )

          source.connect(analyser)

          sourceRef.current =
            source

          setMicrophoneActive(true)

          setVoiceStatus('NORMAL')

          const dataArray =
            new Uint8Array(
              analyser.fftSize,
            )

          const analyzeAudio =
            async () => {
              if (
                cancelled ||
                !analyserRef.current
              ) {
                return
              }

              try {
                analyser.getByteTimeDomainData(
                  dataArray,
                )

                let sum = 0

                for (
                  let index = 0;
                  index < dataArray.length;
                  index += 1
                ) {
                  const normalized =
                    (
                      dataArray[index] -
                      128
                    ) / 128

                  sum +=
                    normalized *
                    normalized
                }

                const rms =
                  Math.sqrt(
                    sum /
                    dataArray.length,
                  )

                setAudioLevel(rms)

                const now =
                  Date.now()

                if (
                  rms >= AUDIO_THRESHOLD
                ) {
                  silenceStartRef.current =
                    null

                  if (
                    audioStartRef.current ===
                    null
                  ) {
                    audioStartRef.current =
                      now

                    violationReportedRef.current =
                      false
                  }

                  const elapsed =
                    now -
                    audioStartRef.current

                  setAudioDuration(
                    Math.min(
                      elapsed / 1000,
                      BACKGROUND_VOICE_DELAY /
                        1000,
                    ),
                  )

                  if (
                    elapsed <
                    BACKGROUND_VOICE_DELAY
                  ) {
                    setVoiceStatus(
                      'CHECKING',
                    )

                    return
                  }

                  setVoiceStatus(
                    'VIOLATION',
                  )

                  if (
                    violationReportedRef.current
                  ) {
                    return
                  }

                  violationReportedRef.current =
                    true

                  try {
                    await reportViolationRef.current(
                      VIOLATION_TYPE.BACKGROUND_VOICE,
                      SEVERITY.MEDIUM,
                      'Sustained suspicious audio activity detected continuously for 5 seconds.',
                    )
                  } catch (error) {
                    violationReportedRef.current =
                      false

                    console.error(
                      'Failed to report background voice:',
                      error,
                    )
                  }

                  return
                }

                if (
                  audioStartRef.current ===
                  null
                ) {
                  setVoiceStatus('NORMAL')

                  setAudioDuration(0)

                  return
                }

                if (
                  silenceStartRef.current ===
                  null
                ) {
                  silenceStartRef.current =
                    now
                }

                const silenceDuration =
                  now -
                  silenceStartRef.current

                if (
                  silenceDuration <
                  AUDIO_SILENCE_RESET_DELAY
                ) {
                  return
                }

                resetAudioDetection()

                setVoiceStatus('NORMAL')
              } catch (error) {
                console.error(
                  'Audio analysis error:',
                  error,
                )
              }
            }

          intervalRef.current =
            setInterval(
              analyzeAudio,
              ANALYSIS_INTERVAL,
            )
        } catch (error) {
          console.error(
            'Failed to start microphone detection:',
            error,
          )

          if (!cancelled) {
            setMicrophoneError(error)

            setMicrophoneActive(false)

            setVoiceStatus('ERROR')
          }
        }
      }

    if (
      enabled &&
      mediaStream
    ) {
      startMicrophoneDetection()
    } else {
      setMicrophoneActive(false)

      setAudioLevel(0)

      setAudioDuration(0)

      setVoiceStatus(
        enabled
          ? 'WAITING'
          : 'UNKNOWN',
      )
    }

    return () => {
      cancelled = true

      if (intervalRef.current) {
        clearInterval(
          intervalRef.current,
        )

        intervalRef.current =
          null
      }

      if (sourceRef.current) {
        try {
          sourceRef.current.disconnect()
        } catch {
          // Already disconnected.
        }

        sourceRef.current =
          null
      }

      if (audioContextRef.current) {
        audioContextRef.current.close()

        audioContextRef.current =
          null
      }

      analyserRef.current =
        null

      resetAudioDetection()

      setMicrophoneActive(false)

      setVoiceStatus('UNKNOWN')
    }
  }, [
    enabled,
    mediaStream,
  ])

  return {
    microphoneActive,
    audioLevel,
    audioDuration,
    voiceStatus,
    microphoneError,
  }
}

export default useMicrophoneDetection