import {
  useEffect,
  useRef,
} from 'react'

import {
  VIOLATION_TYPE,
  SEVERITY,
} from '../types/proctoring'


const STARTUP_GRACE_PERIOD = 2000

const CLASSIFICATION_DELAY = 300

const FOCUS_LOSS_DELAY = 300

const RETURN_RESET_DELAY = 500

const MINIMIZED_WIDTH_RATIO = 0.5


const useBrowserDetection = ({
  enabled,
  reportViolation,
}) => {
  const startedAtRef =
    useRef(0)

  const initialOuterWidthRef =
    useRef(0)


  /*
   * One lock for one continuous
   * user action.
   *
   * Example:
   *
   * blur
   * visibilitychange
   * focus
   *
   * may all belong to the same
   * browser transition.
   */
  const violationReportedRef =
    useRef(false)


  /*
   * Prevent concurrent API requests.
   */
  const violationInProgressRef =
    useRef(false)


  /*
   * Prevent duplicate hidden-state
   * classification timers.
   */
  const classificationTimerRef =
    useRef(null)


  /*
   * Detect sustained loss of focus.
   *
   * Used when another application
   * such as VS Code or another
   * browser receives focus.
   */
  const focusLossTimerRef =
    useRef(null)


  /*
   * Reset the action lock only after
   * the interview has returned and
   * remained stable.
   */
  const resetTimerRef =
    useRef(null)


  const reportViolationRef =
    useRef(reportViolation)


  useEffect(() => {
    reportViolationRef.current =
      reportViolation
  }, [reportViolation])


  useEffect(() => {
    if (!enabled) {
      return
    }


    startedAtRef.current =
      Date.now()

    initialOuterWidthRef.current =
      window.outerWidth

    violationReportedRef.current =
      false

    violationInProgressRef.current =
      false


    const isWithinStartupGracePeriod =
      () => {
        return (
          Date.now() -
            startedAtRef.current <
          STARTUP_GRACE_PERIOD
        )
      }


    /*
     * Clear the pending reset timer.
     */
    const clearResetTimer =
      () => {
        if (
          resetTimerRef.current
        ) {
          clearTimeout(
            resetTimerRef.current,
          )

          resetTimerRef.current =
            null
        }
      }


    /*
     * Clear the focus-loss timer.
     */
    const clearFocusLossTimer =
      () => {
        if (
          focusLossTimerRef.current
        ) {
          clearTimeout(
            focusLossTimerRef.current,
          )

          focusLossTimerRef.current =
            null
        }
      }


    /*
     * Reset only after the interview
     * is visible and focused for a
     * short stable period.
     *
     * This prevents duplicate events
     * from immediately unlocking the
     * violation state.
     */
    const scheduleActionReset =
      () => {
        clearResetTimer()


        resetTimerRef.current =
          setTimeout(
            () => {
              resetTimerRef.current =
                null


              if (
                document.visibilityState !==
                'visible'
              ) {
                return
              }


              if (
                !document.hasFocus()
              ) {
                return
              }


              violationReportedRef.current =
                false

              violationInProgressRef.current =
                false


              console.log(
                '[PROCTORING ACTION RESET]',
              )
            },
            RETURN_RESET_DELAY,
          )
      }


    /*
     * Report exactly one violation
     * for one user action.
     */
    const reportViolationOnce =
      async (
        violationType,
        severity,
        description,
      ) => {
        if (
          violationReportedRef.current
        ) {
          console.log(
            '[PROCTORING DUPLICATE IGNORED]',
            violationType,
          )

          return
        }


        if (
          violationInProgressRef.current
        ) {
          console.log(
            '[PROCTORING REQUEST ALREADY RUNNING]',
            violationType,
          )

          return
        }


        /*
         * Lock immediately before
         * starting the API request.
         */
        violationReportedRef.current =
          true

        violationInProgressRef.current =
          true


        try {
          await reportViolationRef.current(
            violationType,
            severity,
            description,
          )

          console.log(
            '[PROCTORING VIOLATION REPORTED]',
            violationType,
          )
        } catch (error) {
          /*
           * Only unlock if reporting
           * failed.
           */
          violationReportedRef.current =
            false

          console.error(
            'Failed to report violation:',
            violationType,
            error,
          )
        } finally {
          violationInProgressRef.current =
            false
        }
      }


    /*
     * Handles hidden states.
     *
     * Possible classifications:
     *
     * - TAB_SWITCH
     * - WINDOW_MINIMIZED
     */
    const handleVisibilityChange =
      () => {
        /*
         * Interview becomes visible.
         *
         * Do not immediately unlock.
         * Wait until the window is
         * visible and focused stably.
         */
        if (
          document.visibilityState ===
          'visible'
        ) {
          if (
            classificationTimerRef.current
          ) {
            clearTimeout(
              classificationTimerRef.current,
            )

            classificationTimerRef.current =
              null
          }


          clearFocusLossTimer()

          scheduleActionReset()

          return
        }


        if (
          document.visibilityState !==
          'hidden'
        ) {
          return
        }


        /*
         * A new hidden action begins.
         *
         * Cancel any pending reset
         * because the user left again.
         */
        clearResetTimer()


        if (
          isWithinStartupGracePeriod()
        ) {
          return
        }


        /*
         * Ignore duplicate events
         * belonging to the same action.
         */
        if (
          violationReportedRef.current ||
          violationInProgressRef.current
        ) {
          return
        }


        if (
          classificationTimerRef.current
        ) {
          return
        }


        classificationTimerRef.current =
          setTimeout(
            async () => {
              classificationTimerRef.current =
                null


              if (
                document.visibilityState !==
                'hidden'
              ) {
                return
              }


              if (
                violationReportedRef.current ||
                violationInProgressRef.current
              ) {
                return
              }


              const initialWidth =
                initialOuterWidthRef.current

              const currentWidth =
                window.outerWidth


              const widthRatio =
                initialWidth > 0
                  ? currentWidth /
                    initialWidth
                  : 1


              console.log(
                '[PROCTORING HIDDEN CLASSIFICATION]',
                {
                  initialWidth,
                  currentWidth,
                  widthRatio,
                },
              )


              /*
               * WINDOW_MINIMIZED
               */
              const isWindowMinimized =
                widthRatio <
                MINIMIZED_WIDTH_RATIO


              if (
                isWindowMinimized
              ) {
                await reportViolationOnce(
                  VIOLATION_TYPE.WINDOW_MINIMIZED,
                  SEVERITY.MEDIUM,
                  'Interview browser window was minimized.',
                )

                return
              }


              /*
               * Otherwise classify as
               * TAB_SWITCH.
               */
              await reportViolationOnce(
                VIOLATION_TYPE.TAB_SWITCH,
                SEVERITY.LOW,
                'Candidate switched away from the interview.',
              )
            },
            CLASSIFICATION_DELAY,
          )
      }


    /*
     * Handles opening another
     * application.
     *
     * Examples:
     *
     * - VS Code
     * - Another browser
     * - File Explorer
     * - Other desktop applications
     */
    const handleWindowBlur =
      () => {
        if (
          isWithinStartupGracePeriod()
        ) {
          return
        }


        /*
         * The user has left again.
         * Cancel any pending reset.
         */
        clearResetTimer()


        /*
         * If hidden, let
         * visibilitychange classify it.
         */
        if (
          document.visibilityState ===
          'hidden'
        ) {
          return
        }


        /*
         * Ignore duplicate events from
         * the same action.
         */
        if (
          violationReportedRef.current ||
          violationInProgressRef.current
        ) {
          return
        }


        /*
         * Do not create duplicate
         * focus-loss timers.
         */
        if (
          focusLossTimerRef.current
        ) {
          return
        }


        focusLossTimerRef.current =
          setTimeout(
            async () => {
              focusLossTimerRef.current =
                null


              /*
               * If the page became hidden,
               * visibilitychange handles it.
               */
              if (
                document.visibilityState ===
                'hidden'
              ) {
                return
              }


              /*
               * Temporary blur.
               *
               * No violation.
               */
              if (
                document.hasFocus()
              ) {
                return
              }


              /*
               * Another event may have
               * already classified the
               * same user action.
               */
              if (
                violationReportedRef.current ||
                violationInProgressRef.current
              ) {
                return
              }


              console.log(
                '[PROCTORING SUSTAINED FOCUS LOSS]',
                {
                  visibilityState:
                    document.visibilityState,

                  hasFocus:
                    document.hasFocus(),
                },
              )


              await reportViolationOnce(
                VIOLATION_TYPE.TAB_SWITCH,
                SEVERITY.LOW,
                'Candidate switched away from the interview window.',
              )
            },
            FOCUS_LOSS_DELAY,
          )
      }


    /*
     * Interview window receives
     * focus again.
     */
    const handleWindowFocus =
      () => {
        clearFocusLossTimer()


        /*
         * Do not immediately unlock.
         *
         * Multiple focus/visibility
         * events can belong to the same
         * user action.
         */
        if (
          document.visibilityState ===
          'visible'
        ) {
          scheduleActionReset()
        }
      }


    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange,
    )


    window.addEventListener(
      'blur',
      handleWindowBlur,
    )


    window.addEventListener(
      'focus',
      handleWindowFocus,
    )


    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      )


      window.removeEventListener(
        'blur',
        handleWindowBlur,
      )


      window.removeEventListener(
        'focus',
        handleWindowFocus,
      )


      if (
        classificationTimerRef.current
      ) {
        clearTimeout(
          classificationTimerRef.current,
        )

        classificationTimerRef.current =
          null
      }


      clearFocusLossTimer()

      clearResetTimer()


      violationReportedRef.current =
        false

      violationInProgressRef.current =
        false
    }
  }, [
    enabled,
  ])


  return null
}


export default useBrowserDetection