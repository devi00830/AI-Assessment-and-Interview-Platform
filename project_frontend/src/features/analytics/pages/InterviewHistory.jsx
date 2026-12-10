import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

// import AnalyticsSidebar from '../components/AnalyticsSidebar'
import { getInterviewHistory } from '../services/analyticsService'

const InterviewHistory = () => {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getInterviewHistory()

        setInterviews(data.interviews || [])
      } catch (err) {
        console.error('Failed to load interview history:', err)

        setError(
          err.response?.data?.detail ||
            'Unable to load interview history.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadHistory()
  }, [])

  const getPrimaryMetric = (interview) => {
    const type = interview.interview_type?.toUpperCase()

    if (
      type === 'HR' ||
      type === 'BEHAVIORAL' ||
      type === 'BEHAVIOURAL'
    ) {
      return {
        label: 'Problem Solving',
        score: interview.technical_score,
      }
    }

    return {
      label: 'Technical Knowledge',
      score: interview.technical_score,
    }
  }

  const formatInterviewType = (type) => {
    if (!type) {
      return 'Interview'
    }

    const normalized = type.toUpperCase()

    if (normalized === 'HR') {
      return 'HR'
    }

    if (
      normalized === 'BEHAVIORAL' ||
      normalized === 'BEHAVIOURAL'
    ) {
      return 'BEHAVIORAL'
    }

    if (normalized === 'TECHNICAL') {
      return 'TECHNICAL'
    }

    return type
  }

  const formatDate = (date) => {
    if (!date) {
      return '—'
    }

    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        {/* <AnalyticsSidebar /> */}

        <main className="min-h-screen">
          <div className="flex min-h-screen items-center justify-center px-6">
            <div className="text-center">
              <div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-600" />

              <h2 className="mt-4 text-sm font-semibold text-slate-900">
                Loading interview history
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Fetching your previous interview reports...
              </p>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50">
        {/* <AnalyticsSidebar /> */}

        <main className="min-h-screen">
          <div className="flex min-h-screen items-center justify-center px-6">
            <div className="w-full max-w-md text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                Unable to load interview history
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                {error}
              </p>

              <Link
                to="/interviews/new"
                className="mt-6 inline-flex rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Start New Interview
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (interviews.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50">
        {/* <AnalyticsSidebar /> */}

        <main className="min-h-screen">
          <div className="flex min-h-screen items-center justify-center px-6">
            <div className="w-full max-w-md text-center">
              <h2 className="text-lg font-semibold text-slate-900">
                No Interview History Yet
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Complete an interview and generate its analysis to see your
                performance history here.
              </p>

              <Link
                to="/interviews/new"
                className="mt-6 inline-flex rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
              >
                Start an Interview
              </Link>
            </div>
          </div>
        </main>
      </div>
    )
  }

  const bestScore = Math.max(
    ...interviews.map(
      (interview) => Number(interview.overall_score) || 0
    )
  )

  const averageScore = Math.round(
    interviews.reduce(
      (total, interview) =>
        total + (Number(interview.overall_score) || 0),
      0
    ) / interviews.length
  )

  return (
    <div className="min-h-screen bg-slate-50">
      {/* <AnalyticsSidebar /> */}

      <main className="min-h-screen">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 lg:px-8">
            <div>
              <p className="text-sm font-medium text-indigo-600">
                AI Interview Analytics
              </p>

              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                Interview History
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Track your performance across completed interviews.
              </p>
            </div>

            <Link
              to="/interviews/new"
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              New Interview
            </Link>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-6 py-8 lg:px-8">
          <section className="mb-10">
            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Completed Interviews
                </p>

                <p className="mt-3 text-3xl font-semibold text-slate-900">
                  {interviews.length}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Best Overall Score
                </p>

                <p className="mt-3 text-3xl font-semibold text-indigo-600">
                  {bestScore}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Out of 100
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Average Score
                </p>

                <p className="mt-3 text-3xl font-semibold text-slate-900">
                  {averageScore}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Across analyzed interviews
                </p>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Previous Interviews
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Review the performance analysis for each interview.
              </p>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              {interviews.map((interview) => {
                const primaryMetric = getPrimaryMetric(interview)

                return (
                  <article
                    key={interview.interview_id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-6">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                          Interview #{interview.interview_id}
                        </p>

                        <h3 className="mt-2 truncate text-xl font-semibold text-slate-900">
                          {interview.job_role || 'Interview'}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                          {formatInterviewType(interview.interview_type)}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-xs font-medium text-slate-400">
                          Overall
                        </p>

                        <p className="mt-1 text-3xl font-semibold text-indigo-600">
                          {interview.overall_score}
                        </p>

                        <p className="text-xs text-slate-400">
                          / 100
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 grid grid-cols-3 gap-3">
                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-xs text-slate-500">
                          {primaryMetric.label}
                        </p>

                        <p className="mt-2 text-lg font-semibold text-slate-900">
                          {primaryMetric.score}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-xs text-slate-500">
                          Communication
                        </p>

                        <p className="mt-2 text-lg font-semibold text-slate-900">
                          {interview.communication_score}
                        </p>
                      </div>

                      <div className="rounded-xl bg-slate-50 p-4">
                        <p className="text-xs text-slate-500">
                          Confidence
                        </p>

                        <p className="mt-2 text-lg font-semibold text-slate-900">
                          {interview.confidence_score}
                        </p>
                      </div>
                    </div>

                    <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-5">
                      <p className="text-xs text-slate-400">
                        Analyzed {formatDate(interview.generated_at)}
                      </p>

                      <Link
                        to={`/interviews/${interview.interview_id}/analytics`}
                        className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                      >
                        View Analysis
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

export default InterviewHistory