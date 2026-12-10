import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  useNavigate,
  useParams,
} from 'react-router-dom'

import VideoRecorder from '../../video/components/VideoRecorder'

import {
  getNextQuestion,
  saveResponse,
  finishInterview,
  getInterviewDetails,
} from '../services/interviewService'

import useProctoring from '../../proctoring/hooks/useProctoring'

import useFaceDetection from '../../proctoring/hooks/useFaceDetection'

import useMicrophoneDetection from '../../proctoring/hooks/useMicrophoneDetection'

import useBrowserDetection from '../../proctoring/hooks/useBrowserDetection'


function LiveInterview() {
  const { interviewId } =
    useParams()

  const navigate =
    useNavigate()

  const videoRecorderRef =
    useRef(null)

  const proctoringVideoRef =
    useRef(null)

  const isEndingRef =
    useRef(false)

  const [
    mediaStream,
    setMediaStream,
  ] = useState(null)

  const [
    proctoringVideo,
    setProctoringVideo,
  ] = useState(null)

  const [
    question,
    setQuestion,
  ] = useState(null)

  const [
    answer,
    setAnswer,
  ] = useState('')

  const [
    isLoadingQuestion,
    setIsLoadingQuestion,
  ] = useState(true)

  const [
    isSaving,
    setIsSaving,
  ] = useState(false)

  const [
    isFinishing,
    setIsFinishing,
  ] = useState(false)

  const [
    proctoringStopped,
    setProctoringStopped,
  ] = useState(false)

  const [
    error,
    setError,
  ] = useState('')

  const [
    elapsedSeconds,
    setElapsedSeconds,
  ] = useState(0)

  const [
    violationAlert,
    setViolationAlert,
  ] = useState(null)


  const {
    proctoringId,
    status: proctoringStatus,
    error: proctoringError,
    reportViolation,
    completeProctoring,
  } = useProctoring({
    moduleSessionId:
      Number(interviewId),

    enabled:
      !proctoringStopped,
  })


  const proctoringEnabled =
    Boolean(proctoringId) &&
    proctoringStatus === 'ACTIVE' &&
    !proctoringStopped


  const getErrorMessage =
    useCallback(
      (
        err,
        fallbackMessage,
      ) => {
        const detail =
          err?.response?.data?.detail

        if (
          typeof detail ===
          'string'
        ) {
          return detail
        }

        if (
          Array.isArray(detail)
        ) {
          return detail
            .map(
              (item) =>
                item.msg ||
                'Validation error',
            )
            .join(', ')
        }

        if (
          detail &&
          typeof detail ===
            'object'
        ) {
          return (
            detail.msg ||
            fallbackMessage
          )
        }

        return (
          err?.message ||
          fallbackMessage
        )
      },
      [],
    )


  const normalizeViolationType =
    useCallback(
      (violationType) => {
        return String(
          violationType || '',
        )
          .trim()
          .toUpperCase()
          .replace(
            /[\s-]+/g,
            '_',
          )
      },
      [],
    )


  const getViolationMessage =
    useCallback(
      (violationType) => {
        switch (violationType) {
          case 'TAB_SWITCH':
            return (
              'Tab switching detected. ' +
              'Please remain on the interview page.'
            )

          case 'WINDOW_MINIMIZED':
            return (
              'Interview window lost focus. ' +
              'Please keep the interview window active.'
            )

          case 'FACE_MISSING':
            return (
              'Your face is not visible. ' +
              'Please remain visible to the camera.'
            )

          case 'MULTIPLE_FACES':
            return (
              'Multiple faces detected. ' +
              'Only the candidate should be visible.'
            )

          case 'BACKGROUND_VOICE':
            return (
              'Background voice detected. ' +
              'Please ensure that nobody else is speaking nearby.'
            )

          default:
            return (
              'Suspicious activity detected. ' +
              'Please follow the interview rules.'
            )
        }
      },
      [],
    )


  const handleViolation =
    useCallback(
      async (
        violationType,
        severity,
        description = '',
      ) => {
        if (
          isEndingRef.current
        ) {
          return null
        }

        if (
          !proctoringId ||
          proctoringStatus !==
            'ACTIVE'
        ) {
          return null
        }

        const normalizedType =
          normalizeViolationType(
            violationType,
          )

        try {
          const response =
            await reportViolation(
              normalizedType,
              severity,
              description,
            )

          setViolationAlert({
            type:
              normalizedType,

            message:
              getViolationMessage(
                normalizedType,
              ),
          })

          return response
        } catch (err) {
          console.error(
            'Failed to record violation:',
            err,
          )

          return null
        }
      },
      [
        proctoringId,
        proctoringStatus,
        reportViolation,
        normalizeViolationType,
        getViolationMessage,
      ],
    )


  useEffect(() => {
    if (!violationAlert) {
      return
    }

    const timeout =
      setTimeout(
        () => {
          setViolationAlert(null)
        },
        4000,
      )

    return () => {
      clearTimeout(timeout)
    }
  }, [
    violationAlert,
  ])


  const formatTime =
    (seconds) => {
      const minutes =
        Math.floor(
          seconds / 60,
        )

      const remainingSeconds =
        seconds % 60

      return `${String(
        minutes,
      ).padStart(
        2,
        '0',
      )}:${String(
        remainingSeconds,
      ).padStart(
        2,
        '0',
      )}`
    }


  const handleMediaReady =
    useCallback(
      ({
        stream,
        videoElement,
      }) => {
        setMediaStream(
          stream,
        )

        setProctoringVideo(
          videoElement,
        )
      },
      [],
    )


  useEffect(() => {
    proctoringVideoRef.current =
      proctoringVideo
  }, [
    proctoringVideo,
  ])


  useBrowserDetection({
    enabled:
      proctoringEnabled,

    reportViolation:
      handleViolation,
  })


  useFaceDetection({
    enabled:
      proctoringEnabled &&
      Boolean(
        proctoringVideo,
      ),

    videoRef:
      proctoringVideoRef,

    reportViolation:
      handleViolation,
  })


  useMicrophoneDetection({
    enabled:
      proctoringEnabled &&
      Boolean(
        mediaStream,
      ),

    mediaStream,

    reportViolation:
      handleViolation,
  })


  const handleFinishInterview =
    useCallback(
      async () => {
        if (
          isEndingRef.current ||
          isFinishing
        ) {
          return
        }

        isEndingRef.current =
          true

        setProctoringStopped(true)

        setIsFinishing(true)

        try {
          setError('')

          if (
            videoRecorderRef.current
          ) {
            try {
              await videoRecorderRef.current
                .stopRecording()
            } catch (
              recordingError
            ) {
              console.warn(
                'Could not stop recording:',
                recordingError,
              )
            }
          }

          if (
            proctoringId &&
            proctoringStatus ===
              'ACTIVE'
          ) {
            await completeProctoring()
          }

          await finishInterview(
            interviewId,
          )

          navigate(
            `/interviews/${interviewId}/generate-analytics`,
          )
        } catch (err) {
          console.error(
            'Failed to finish interview:',
            err,
          )

          setError(
            getErrorMessage(
              err,
              'Failed to finish interview.',
            ),
          )

          isEndingRef.current =
            false

          setProctoringStopped(false)

          setIsFinishing(false)
        }
      },
      [
        interviewId,
        proctoringId,
        proctoringStatus,
        isFinishing,
        completeProctoring,
        navigate,
        getErrorMessage,
      ],
    )


  useEffect(() => {
    let mounted = true

    const loadInterview =
      async () => {
        try {
          setError('')

          setIsLoadingQuestion(true)

          const interview =
            await getInterviewDetails(
              interviewId,
            )

          if (!mounted) {
            return
          }

          if (
            interview.status !==
            'IN_PROGRESS'
          ) {
            navigate(
              `/interviews/${interviewId}/generate-analytics`,
            )

            return
          }

          if (
            interview.started_at
          ) {
            const startedAt =
              new Date(
                interview.started_at,
              )

            const now =
              new Date()

            const elapsed =
              Math.floor(
                (
                  now.getTime() -
                  startedAt.getTime()
                ) / 1000,
              )

            setElapsedSeconds(
              Math.max(
                0,
                elapsed,
              ),
            )
          }

          const unansweredQuestion =
            interview.questions?.find(
              (item) =>
                item.answer_text ===
                null,
            )

          if (
            unansweredQuestion
          ) {
            setQuestion({
              question_id:
                unansweredQuestion.question_id,

              question_number:
                unansweredQuestion.question_number,

              question_text:
                unansweredQuestion.question_text,

              difficulty:
                unansweredQuestion.difficulty ||
                null,

              question_type:
                unansweredQuestion.question_type ||
                null,
            })

            return
          }

          const nextQuestion =
            await getNextQuestion(
              interviewId,
            )

          if (!mounted) {
            return
          }

          if (
            nextQuestion.completed
          ) {
            await handleFinishInterview()

            return
          }

          setQuestion(
            nextQuestion,
          )
        } catch (err) {
          console.error(
            'Failed to load interview:',
            err,
          )

          if (mounted) {
            setError(
              getErrorMessage(
                err,
                'Failed to load interview.',
              ),
            )
          }
        } finally {
          if (mounted) {
            setIsLoadingQuestion(
              false,
            )
          }
        }
      }

    loadInterview()

    return () => {
      mounted = false
    }
  }, [
    interviewId,
    navigate,
    handleFinishInterview,
    getErrorMessage,
  ])


  useEffect(() => {
    const timer =
      setInterval(
        () => {
          if (
            !isEndingRef.current
          ) {
            setElapsedSeconds(
              (previous) =>
                previous + 1,
            )
          }
        },
        1000,
      )

    return () => {
      clearInterval(timer)
    }
  }, [])


  useEffect(() => {
    let mounted = true

    const startRecording =
      async () => {
        await new Promise(
          (resolve) => {
            setTimeout(
              resolve,
              500,
            )
          },
        )

        if (!mounted) {
          return
        }

        try {
          if (
            videoRecorderRef.current
          ) {
            await videoRecorderRef.current
              .startRecording()
          }
        } catch (err) {
          console.error(
            'Failed to start video recording:',
            err,
          )

          if (mounted) {
            setError(
              'Unable to start video recording.',
            )
          }
        }
      }

    startRecording()

    return () => {
      mounted = false
    }
  }, [])


  const handleNextQuestion =
    async () => {
      if (!question) {
        return
      }

      if (
        !question.question_id
      ) {
        setError(
          'Question ID is missing.',
        )

        return
      }

      if (
        !answer.trim()
      ) {
        setError(
          'Please provide an answer before continuing.',
        )

        return
      }

      try {
        setError('')

        setIsSaving(true)

        await saveResponse(
          interviewId,
          question.question_id,
          answer.trim(),
        )

        const nextQuestion =
          await getNextQuestion(
            interviewId,
          )

        if (
          nextQuestion.completed
        ) {
          await handleFinishInterview()

          return
        }

        setQuestion(
          nextQuestion,
        )

        setAnswer('')
      } catch (err) {
        console.error(
          'Failed to save response:',
          err,
        )

        setError(
          getErrorMessage(
            err,
            'Failed to save your answer.',
          ),
        )
      } finally {
        setIsSaving(false)
      }
    }


  useEffect(() => {
    if (proctoringError) {
      setError(
        getErrorMessage(
          proctoringError,
          'Proctoring error occurred.',
        ),
      )
    }
  }, [
    proctoringError,
    getErrorMessage,
  ])


  return (
    <div className="min-h-screen bg-slate-50">

      {violationAlert && (
        <div
          className="fixed right-6 top-6 z-[9999] w-[calc(100%-3rem)] max-w-md"
          role="alert"
          aria-live="assertive"
        >
          <div className="rounded-xl border border-red-300 bg-red-50 p-4 shadow-2xl">

            <div className="flex items-start justify-between gap-4">

              <div className="flex-1">

                <h3 className="font-semibold text-red-700">
                  Proctoring Warning
                </h3>

                <p className="mt-1 text-sm leading-6 text-red-600">
                  {violationAlert.message}
                </p>

              </div>

              <button
                type="button"
                onClick={() =>
                  setViolationAlert(null)
                }
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xl font-bold leading-none text-red-500 transition hover:bg-red-100 hover:text-red-700"
                aria-label="Close warning"
              >
                ×
              </button>

            </div>

          </div>
        </div>
      )}

      <header className="border-b bg-white">

        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

          <div>

            <h1 className="text-xl font-semibold text-slate-900">
              AI Interview
            </h1>

            <p className="text-sm text-slate-500">
              Interview #{interviewId}
            </p>

          </div>

          <div className="rounded-lg bg-slate-100 px-4 py-2">

            <span className="text-sm font-medium text-slate-700">
              {formatTime(
                elapsedSeconds,
              )}
            </span>

          </div>

        </div>

      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-3">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-1">

          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Your Camera
          </h2>

          <VideoRecorder
            ref={videoRecorderRef}
            interviewId={Number(
              interviewId,
            )}
            onMediaReady={
              handleMediaReady
            }
          />

          <div className="mt-4 text-sm text-slate-500">

            <p>
              Proctoring:{' '}
              {proctoringStatus}
            </p>

            <p>
              Proctoring ID:{' '}
              {proctoringId ??
                'Starting...'}
            </p>

          </div>

        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">

          {isLoadingQuestion ? (

            <div className="flex min-h-[400px] items-center justify-center">

              <p className="text-slate-500">
                Preparing your interview...
              </p>

            </div>

          ) : question ? (

            <>

              <div className="mb-6 flex items-center justify-between">

                <div>

                  <p className="text-sm font-medium text-blue-600">
                    Question{' '}
                    {
                      question.question_number
                    }
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-slate-900">
                    Interview Question
                  </h2>

                </div>

                {question.difficulty && (

                  <div className="rounded-lg bg-slate-100 px-3 py-2">

                    <span className="text-sm text-slate-600">
                      {
                        question.difficulty
                      }
                    </span>

                  </div>

                )}

              </div>

              <div className="rounded-xl bg-slate-50 p-5">

                <p className="text-lg leading-8 text-slate-800">
                  {
                    question.question_text
                  }
                </p>

              </div>

              <div className="mt-6">

                <label
                  htmlFor="answer"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Your Answer
                </label>

                <textarea
                  id="answer"
                  value={answer}
                  onChange={(event) =>
                    setAnswer(
                      event.target.value,
                    )
                  }
                  placeholder="Type your answer here..."
                  rows={8}
                  disabled={
                    isSaving ||
                    isFinishing
                  }
                  className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200 disabled:bg-slate-100"
                />

              </div>

              {error && (

                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>

              )}

              <div className="mt-6 flex items-center justify-between">

                <button
                  onClick={
                    handleFinishInterview
                  }
                  disabled={
                    isFinishing ||
                    isSaving
                  }
                  className="rounded-xl border border-red-300 px-5 py-3 font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isFinishing
                    ? 'Finishing...'
                    : 'End Interview'}
                </button>

                <button
                  onClick={
                    handleNextQuestion
                  }
                  disabled={
                    isSaving ||
                    isFinishing
                  }
                  className="rounded-xl bg-slate-900 px-6 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving
                    ? 'Saving...'
                    : 'Save & Next'}
                </button>

              </div>

            </>

          ) : (

            <div className="flex min-h-[400px] items-center justify-center">

              <p className="text-slate-500">
                Unable to load the interview question.
              </p>

            </div>

          )}

        </div>

      </main>

    </div>
  )
}

export default LiveInterview