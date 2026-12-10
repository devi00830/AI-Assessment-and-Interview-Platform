import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

// import AnalyticsSidebar from '../components/AnalyticsSidebar'
import AnalyticsHeader from '../components/AnalyticsHeader'
import ScoreCard from '../components/ScoreCard'
import FeedbackCard from '../components/FeedbackCard'
import InterviewInfo from '../components/InterviewInfo'

import {
  getInterviewReport,
  getInterviewRiskAnalysis,
  getProctoringViolations,
} from '../services/analyticsService'


const VIOLATION_LABELS = {
  TAB_SWITCH: 'Tab Switch',
  WINDOW_MINIMIZED: 'Window Minimized',
  FACE_MISSING: 'Face Missing',
  MULTIPLE_FACES: 'Multiple Faces',
  BACKGROUND_VOICE: 'Background Voice',
}


const AnalyticsDashboard = () => {
  const { interviewId } = useParams()

  const [report, setReport] =
    useState(null)

  const [riskAnalysis, setRiskAnalysis] =
    useState(null)

  const [violations, setViolations] =
    useState([])

  const [loading, setLoading] =
    useState(true)

  const [error, setError] =
    useState('')

  const [
    proctoringError,
    setProctoringError,
  ] = useState('')

  const [
    violationsError,
    setViolationsError,
  ] = useState('')


  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true)

        setError('')

        setProctoringError('')

        setViolationsError('')

        setViolations([])


        /*
         * ==========================================
         * LOAD INTERVIEW REPORT
         * ==========================================
         */

        const reportData =
          await getInterviewReport(
            interviewId,
          )

        setReport(
          reportData,
        )


        /*
         * ==========================================
         * LOAD PROCTORING RISK ANALYSIS
         * ==========================================
         */

        try {
          const riskData =
            await getInterviewRiskAnalysis(
              interviewId,
            )

          setRiskAnalysis(
            riskData,
          )


          /*
           * ==========================================
           * LOAD VIOLATIONS
           *
           * Real backend endpoint:
           *
           * GET
           * /proctoring/{proctoring_id}/violations
           * ==========================================
           */

          const proctoringId =
            riskData?.proctoring_id

          if (!proctoringId) {
            setViolationsError(
              'Proctoring ID is not available for this interview.',
            )

            return
          }


          try {
            const violationsData =
              await getProctoringViolations(
                proctoringId,
              )

            /*
             * Support either:
             *
             * [
             *   ...
             * ]
             *
             * OR
             *
             * {
             *   violations: [...]
             * }
             */

            const violationList =
              Array.isArray(
                violationsData,
              )
                ? violationsData
                : violationsData?.violations || []

            setViolations(
              violationList,
            )
          } catch (
            violationsRequestError
          ) {
            console.warn(
              'Failed to load violations:',
              violationsRequestError,
            )

            setViolations([])

            setViolationsError(
              violationsRequestError
                .response
                ?.data
                ?.detail ||
                'Violation details are not available for this interview.',
            )
          }
        } catch (riskError) {
          console.warn(
            'Failed to load proctoring risk analysis:',
            riskError,
          )

          setRiskAnalysis(
            null,
          )

          setViolations(
            [],
          )

          setProctoringError(
            riskError.response
              ?.data
              ?.detail ||
              'Proctoring analysis is not available for this interview.',
          )
        }
      } catch (err) {
        console.error(
          'Failed to load analytics dashboard:',
          err,
        )

        setError(
          err.response
            ?.data
            ?.detail ||
            'Unable to load interview analytics.',
        )
      } finally {
        setLoading(
          false,
        )
      }
    }


    if (interviewId) {
      loadDashboard()
    } else {
      setLoading(
        false,
      )

      setError(
        'Interview ID is missing.',
      )
    }
  }, [
    interviewId,
  ])


  /*
   * ==========================================
   * LOADING
   * ==========================================
   */

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        {/* <AnalyticsSidebar /> */}

        <main className="min-h-screen">
          <div className="flex min-h-screen items-center justify-center px-6">
            <div className="text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />

              <p className="mt-4 text-sm font-medium text-slate-900">
                Loading interview report
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Please wait while we retrieve your results.
              </p>
            </div>
          </div>
        </main>
      </div>
    )
  }


  /*
   * ==========================================
   * ERROR
   * ==========================================
   */

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        {/* <AnalyticsSidebar /> */}

        <main className="min-h-screen">
          <div className="flex min-h-screen items-center justify-center px-6">
            <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">
                Unable to load report
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {error}
              </p>

              <Link
                to="/interviews/history"
                className="mt-6 inline-flex rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Back to Interview History
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }


  /*
   * ==========================================
   * NO REPORT
   * ==========================================
   */

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-50">
        {/* <AnalyticsSidebar /> */}

        <main className="min-h-screen">
          <div className="flex min-h-screen items-center justify-center px-6">
            <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">
                No report found
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Analytics are not available for this interview yet.
              </p>

              <Link
                to="/interviews/history"
                className="mt-6 inline-flex rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Back to Interview History
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }


  /*
   * ==========================================
   * INTERVIEW TYPE
   * ==========================================
   */

  const interviewType =
    report.interview_type
      ?.toUpperCase() ||
    'TECHNICAL'

  const isHR =
    interviewType === 'HR'

  const isBehavioral =
    interviewType === 'BEHAVIORAL' ||
    interviewType === 'BEHAVIOURAL'

  const interviewTitle = isHR
    ? 'HR Interview'
    : isBehavioral
      ? 'Behavioral Interview'
      : 'Technical Interview'

  const primaryScoreTitle =
    isHR || isBehavioral
      ? 'Problem Solving'
      : 'Technical Knowledge'

  const primaryScoreDescription =
    isHR || isBehavioral
      ? 'Problem-solving ability'
      : 'Technical knowledge'


  /*
   * ==========================================
   * VIOLATION SUMMARY
   * ==========================================
   */

  const violationSummary =
    violations.reduce(
      (
        summary,
        violation,
      ) => {
        const type =
          violation.violation_type

        summary[type] =
          (summary[type] || 0) + 1

        return summary
      },
      {},
    )


  /*
   * ==========================================
   * SORT VIOLATIONS BY TIME
   * ==========================================
   */

  const sortedViolations =
    [...violations].sort(
      (
        first,
        second,
      ) =>
        new Date(
          first.occurred_at,
        ) -
        new Date(
          second.occurred_at,
        ),
    )


  return (
    <div className="min-h-screen bg-slate-50">
      {/* <AnalyticsSidebar /> */}

      <main className="min-h-screen">
        <AnalyticsHeader
          interviewId={interviewId}
        />

        <div className="mx-auto max-w-6xl px-6 py-8 lg:px-8">


          {/* ======================================
              INTERVIEW HEADER
          ====================================== */}

          <section className="border-b border-slate-200 pb-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

              <div>
                <p className="text-sm font-medium text-indigo-600">
                  Interview Report
                </p>

                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                  {interviewTitle}
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                  Review your performance across this interview.
                </p>
              </div>


              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                  Completed
                </span>

                <span className="text-sm text-slate-400">
                  {report.generated_at
                    ? new Date(
                        report.generated_at,
                      ).toLocaleDateString(
                        'en-GB',
                        {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        },
                      )
                    : '—'}
                </span>
              </div>

            </div>
          </section>


          {/* ======================================
              PERFORMANCE SUMMARY
          ====================================== */}

          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Performance Summary
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Scores from this interview.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="grid lg:grid-cols-4">

                <ScoreCard
                  title="Overall Score"
                  score={report.overall_score}
                  description="Overall performance"
                  highlight
                />

                <ScoreCard
                  title={primaryScoreTitle}
                  score={report.technical_score}
                  description={
                    primaryScoreDescription
                  }
                />

                <ScoreCard
                  title="Communication"
                  score={report.communication_score}
                  description="Clarity and explanation"
                />

                <ScoreCard
                  title="Confidence"
                  score={report.confidence_score}
                  description="Confidence in responses"
                />

              </div>
            </div>
          </section>


          {/* ======================================
              FEEDBACK
          ====================================== */}

          <section className="mt-8">
            <FeedbackCard
              strengths={
                report.strengths || []
              }
              improvements={
                report.improvements || []
              }
              overallAssessment={
                report.overall_assessment || ''
              }
            />
          </section>


          {/* ======================================
              PROCTORING ANALYSIS
          ====================================== */}

          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Proctoring Analysis
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Interview integrity and cheating-risk analysis.
              </p>
            </div>


            {!riskAnalysis && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">
                  {proctoringError ||
                    'No proctoring analysis is available for this interview.'}
                </p>
              </div>
            )}


            {riskAnalysis && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="grid border-b border-slate-200 md:grid-cols-3">

                  <div className="border-b border-slate-200 p-6 md:border-b-0 md:border-r">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Risk Score
                    </p>

                    <p className="mt-2 text-3xl font-semibold text-slate-900">
                      {riskAnalysis.risk_score}

                      <span className="ml-1 text-base font-normal text-slate-400">
                        /100
                      </span>
                    </p>
                  </div>


                  <div className="border-b border-slate-200 p-6 md:border-b-0 md:border-r">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Risk Status
                    </p>

                    <p className="mt-2 text-xl font-semibold text-slate-900">
                      {riskAnalysis.risk_status}
                    </p>
                  </div>


                  <div className="p-6">
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      Interview
                    </p>

                    <p className="mt-2 text-xl font-semibold text-slate-900">
                      {riskAnalysis.assessment}
                    </p>
                  </div>

                </div>


                <div className="p-6">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Detected Indicators
                  </h3>

                  {riskAnalysis.indicators?.length > 0 ? (
                    <ul className="mt-4 space-y-3">

                      {riskAnalysis.indicators.map(
                        (
                          indicator,
                          index,
                        ) => (
                          <li
                            key={`${indicator}-${index}`}
                            className="flex items-start gap-3 text-sm text-slate-600"
                          >
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />

                            <span>
                              {indicator}
                            </span>
                          </li>
                        ),
                      )}

                    </ul>
                  ) : (
                    <p className="mt-3 text-sm text-slate-500">
                      No suspicious proctoring activity was detected.
                    </p>
                  )}
                </div>

              </div>
            )}

          </section>


          {/* ======================================
              VIOLATION SUMMARY
          ====================================== */}

          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Violation Summary
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Summary of all proctoring violations detected during the interview.
              </p>
            </div>


            {violationsError && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">
                  {violationsError}
                </p>
              </div>
            )}


            {!violationsError && (
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="grid sm:grid-cols-2 lg:grid-cols-5">

                  {Object.entries(
                    VIOLATION_LABELS,
                  ).map(
                    (
                      [
                        type,
                        label,
                      ],
                    ) => (
                      <div
                        key={type}
                        className="border-b border-slate-200 p-5 sm:border-r lg:border-b-0"
                      >
                        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                          {label}
                        </p>

                        <p className="mt-2 text-2xl font-semibold text-slate-900">
                          {violationSummary[
                            type
                          ] || 0}
                        </p>
                      </div>
                    ),
                  )}

                </div>

              </div>
            )}

          </section>


          {/* ======================================
              VIOLATION TIMELINE
          ====================================== */}

          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Violation Timeline
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Chronological record of suspicious activity detected during the interview.
              </p>
            </div>


            {violationsError && (
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm text-slate-500">
                  {violationsError}
                </p>
              </div>
            )}


            {!violationsError &&
              sortedViolations.length === 0 && (
                <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <p className="text-sm text-slate-500">
                    No proctoring violations were recorded during this interview.
                  </p>
                </div>
              )}


            {!violationsError &&
              sortedViolations.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                  <div className="divide-y divide-slate-200">

                    {sortedViolations.map(
                      (
                        violation,
                      ) => (
                        <div
                          key={violation.id}
                          className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                        >

                          <div className="flex items-start gap-4">

                            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-500" />

                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {VIOLATION_LABELS[
                                  violation.violation_type
                                ] ||
                                  violation.violation_type}
                              </p>

                              <p className="mt-1 text-sm text-slate-500">
                                {violation.description ||
                                  'No additional details available.'}
                              </p>
                            </div>

                          </div>


                          <div className="shrink-0 text-left sm:text-right">

                            <p className="text-sm font-medium text-slate-700">
                              {violation.severity}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              {violation.occurred_at
                                ? new Date(
                                    violation.occurred_at,
                                  ).toLocaleString(
                                    'en-GB',
                                    {
                                      day: '2-digit',
                                      month: 'short',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit',
                                      second: '2-digit',
                                    },
                                  )
                                : '—'}
                            </p>

                          </div>

                        </div>
                      ),
                    )}

                  </div>

                </div>
              )}

          </section>


          {/* ======================================
              INTERVIEW INFORMATION
          ====================================== */}

          <section className="mt-8">
            <InterviewInfo
              report={report}
            />
          </section>


          {/* ======================================
              BACK BUTTON
          ====================================== */}

          <div className="mt-8 border-t border-slate-200 pt-6">
            <Link
              to="/interviews/history"
              className="text-sm font-medium text-slate-500 transition hover:text-slate-900"
            >
              ← Back to Interview History
            </Link>
          </div>

        </div>
      </main>
    </div>
  )
}


export default AnalyticsDashboard