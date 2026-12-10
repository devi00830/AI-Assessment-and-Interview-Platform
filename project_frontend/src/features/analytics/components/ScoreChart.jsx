const ScoreChart = ({
  technicalScore,
  communicationScore,
  confidenceScore,
  overallScore,
}) => {
  const scores = [
    {
      label: 'Technical',
      value: Number(technicalScore) || 0,
    },
    {
      label: 'Communication',
      value: Number(communicationScore) || 0,
    },
    {
      label: 'Confidence',
      value: Number(confidenceScore) || 0,
    },
    {
      label: 'Overall',
      value: Number(overallScore) || 0,
    },
  ]

  const getScoreLabel = (score) => {
    if (score >= 90) return 'Excellent'
    if (score >= 80) return 'Very Good'
    if (score >= 70) return 'Good'
    if (score >= 60) return 'Average'
    if (score >= 40) return 'Needs Improvement'

    return 'Poor'
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

      {/* Header */}
      <div className="mb-6">

        <h2 className="text-lg font-bold text-slate-900">
          Performance Overview
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Comparison of your AI-evaluated interview scores
        </p>

      </div>

      {/* Score Bars */}
      <div className="space-y-6">

        {scores.map((item) => (
          <div key={item.label}>

            {/* Label + Score */}
            <div className="mb-2 flex items-center justify-between">

              <div className="flex items-center gap-2">

                <span className="text-sm font-semibold text-slate-700">
                  {item.label}
                </span>

                <span className="text-xs text-slate-400">
                  {getScoreLabel(item.value)}
                </span>

              </div>

              <span className="text-sm font-bold text-slate-900">
                {item.value}/100
              </span>

            </div>

            {/* Background */}
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">

              {/* Progress */}
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-700 ease-out"
                style={{
                  width: `${Math.min(
                    Math.max(item.value, 0),
                    100
                  )}%`,
                }}
              />

            </div>

          </div>
        ))}

      </div>

      {/* Summary */}
      <div className="mt-8 rounded-xl bg-slate-50 p-4">

        <p className="text-sm leading-6 text-slate-600">

          Your strongest area is{' '}

          <span className="font-semibold text-slate-900">
            {
              scores.reduce(
                (highest, current) =>
                  current.value > highest.value
                    ? current
                    : highest
              ).label
            }
          </span>

          {' '}with a score of{' '}

          <span className="font-semibold text-indigo-600">
            {
              scores.reduce(
                (highest, current) =>
                  current.value > highest.value
                    ? current
                    : highest
              ).value
            }/100
          </span>.

        </p>

      </div>

    </section>
  )
}

export default ScoreChart