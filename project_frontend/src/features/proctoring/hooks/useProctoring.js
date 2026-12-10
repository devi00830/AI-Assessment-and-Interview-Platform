import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  startProctoring,
  recordViolation,
  finishProctoring,
} from '../api/proctoringApi'


const useProctoring = ({
  moduleSessionId,
  enabled,
}) => {
  const [
    proctoringId,
    setProctoringId,
  ] = useState(null)

  const [
    status,
    setStatus,
  ] = useState('IDLE')

  const [
    error,
    setError,
  ] = useState(null)


  /*
   * Prevent duplicate startup requests.
   */
  const startingRef =
    useRef(false)


  /*
   * Prevent duplicate completion requests.
   */
  const completingRef =
    useRef(false)


  /*
   * Keep track of the current
   * module session.
   */
  const moduleSessionIdRef =
    useRef(moduleSessionId)


  useEffect(() => {
    moduleSessionIdRef.current =
      moduleSessionId
  }, [moduleSessionId])


  /*
   * Start proctoring.
   */
  useEffect(() => {
    if (
      !enabled ||
      !moduleSessionId
    ) {
      return
    }


    /*
     * A session already exists
     * in this hook instance.
     */
    if (proctoringId) {
      return
    }


    /*
     * Prevent duplicate API requests.
     */
    if (startingRef.current) {
      console.log(
        'PROCTORING START ALREADY IN PROGRESS',
      )

      return
    }


    const requestedSessionId =
      moduleSessionId


    const initializeProctoring =
      async () => {
        startingRef.current = true

        try {
          setStatus('STARTING')
          setError(null)

          console.log(
            'STARTING PROCTORING...',
          )

          const response =
            await startProctoring(
              requestedSessionId,
            )


          /*
           * Ignore a response only if
           * the interview session changed.
           */
          if (
            moduleSessionIdRef.current !==
            requestedSessionId
          ) {
            return
          }


          setProctoringId(
            response.id,
          )

          setStatus('ACTIVE')

          console.log(
            'PROCTORING STARTED:',
            response.id,
          )
        } catch (error) {
          console.error(
            'FAILED TO START PROCTORING:',
            error,
          )

          setError(error)

          setStatus('ERROR')
        } finally {
          startingRef.current = false
        }
      }


    initializeProctoring()
  }, [
    enabled,
    moduleSessionId,
    proctoringId,
  ])


  /*
   * Report a violation.
   */
  const reportViolation =
    useCallback(
      async (
        violationType,
        severity,
        description,
        snapshotS3Key = null,
      ) => {
        if (
          !proctoringId ||
          status !== 'ACTIVE'
        ) {
          console.warn(
            'PROCTORING NOT ACTIVE:',
            {
              violationType,
              proctoringId,
              status,
            },
          )

          return
        }

        try {
          const response =
            await recordViolation(
              proctoringId,
              violationType,
              severity,
              description,
              snapshotS3Key,
            )

          console.log(
            'VIOLATION RECORDED:',
            violationType,
          )

          return response
        } catch (error) {
          console.error(
            'FAILED TO REPORT VIOLATION:',
            violationType,
            error,
          )

          throw error
        }
      },
      [
        proctoringId,
        status,
      ],
    )


  /*
   * Complete proctoring only once.
   */
  const completeProctoring =
    useCallback(
      async () => {
        if (
          !proctoringId ||
          status !== 'ACTIVE'
        ) {
          console.warn(
            'PROCTORING CANNOT BE COMPLETED:',
            {
              proctoringId,
              status,
            },
          )

          return
        }


        if (completingRef.current) {
          console.log(
            'PROCTORING COMPLETION ALREADY IN PROGRESS',
          )

          return
        }


        completingRef.current = true

        try {
          setStatus('COMPLETING')

          console.log(
            'COMPLETING PROCTORING:',
            proctoringId,
          )

          await finishProctoring(
            proctoringId,
          )

          setStatus('COMPLETED')

          console.log(
            'PROCTORING COMPLETED:',
            proctoringId,
          )
        } catch (error) {
          console.error(
            'FAILED TO COMPLETE PROCTORING:',
            error,
          )

          setError(error)

          setStatus('ERROR')

          throw error
        } finally {
          completingRef.current = false
        }
      },
      [
        proctoringId,
        status,
      ],
    )


  /*
   * Reset the hook when disabled.
   */
  useEffect(() => {
    if (!enabled) {
      setProctoringId(null)

      setStatus('IDLE')

      setError(null)

      startingRef.current = false

      completingRef.current = false
    }
  }, [enabled])


  return {
    proctoringId,
    status,
    error,
    reportViolation,
    completeProctoring,
  }
}


export default useProctoring