const getScoreLabel = (score) => {
  const value = Number(score) || 0

  if (value >= 90) {
    return 'Excellent'
  }

  if (value >= 75) {
    return 'Very Good'
  }

  if (value >= 60) {
    return 'Good'
  }

  if (value >= 40) {
    return 'Needs Improvement'
  }

  return 'Needs Attention'
}

const ScoreCard = ({
  title,
  score,
  description,
  highlight = false,
}) => {
  const numericScore = Number(score) || 0
  const progress = Math.max(0, Math.min(100, numericScore))

  return (
    <div
      className={`border-b border-slate-200 px-6 py-6 last:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0 ${
        highlight ? 'bg-white' : 'bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3
            className={`text-sm font-semibold ${
              highlight
                ? 'text-indigo-600'
                : 'text-slate-900'
            }`}
          >
            {title}
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-400">
            {description}
          </p>
        </div>

        {highlight && (
          <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600">
            Overall
          </span>
        )}
      </div>

      <div className="mt-5 flex items-baseline gap-1">
        <span
          className={`text-3xl font-semibold tracking-tight ${
            highlight
              ? 'text-indigo-600'
              : 'text-slate-900'
          }`}
        >
          {numericScore}
        </span>

        <span className="text-sm text-slate-400">
          /100
        </span>
      </div>

      <p
        className={`mt-1 text-xs font-medium ${
          numericScore >= 75
            ? 'text-emerald-600'
            : numericScore >= 60
              ? 'text-slate-500'
              : 'text-amber-600'
        }`}
      >
        {getScoreLabel(numericScore)}
      </p>

      <div className="mt-4 h-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${
            highlight
              ? 'bg-indigo-600'
              : 'bg-slate-400'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}

export default ScoreCard