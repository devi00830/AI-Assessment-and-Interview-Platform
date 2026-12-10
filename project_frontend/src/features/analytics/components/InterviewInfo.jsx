const InterviewInfo = ({ report }) => {
  const generatedAt = report?.generated_at
    ? new Date(report.generated_at)
    : null

  const generatedDate = generatedAt
    ? generatedAt.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—'

  const generatedTime = generatedAt
    ? generatedAt.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—'

  const items = [
    {
      label: 'Interview ID',
      value: report?.interview_id
        ? `#${report.interview_id}`
        : '—',
    },
    {
      label: 'Interview Type',
      value: report?.interview_type || '—',
    },
    {
      label: 'Report ID',
      value: report?.id ? `#${report.id}` : '—',
    },
    {
      label: 'Questions',
      value: report?.total_questions ?? '—',
    },
    {
      label: 'Answered',
      value: report?.answered_questions ?? '—',
    },
    {
      label: 'Skipped',
      value: report?.skipped_questions ?? '—',
    },
    {
      label: 'Report Generated',
      value: generatedDate,
    },
    {
      label: 'Generated At',
      value: generatedTime,
    },
    {
      label: 'Overall Score',
      value:
        report?.overall_score !== undefined
          ? `${report.overall_score}/100`
          : '—',
    },
  ]

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Interview Details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Information about this interview session.
          </p>
        </div>

        <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Analysis completed
        </span>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <div
            key={item.label}
            className={`px-6 py-5 ${
              index % 3 !== 2
                ? 'lg:border-r lg:border-slate-200'
                : ''
            } ${
              index < 6
                ? 'border-b border-slate-200'
                : ''
            } ${
              index % 2 === 0
                ? 'sm:border-r sm:border-slate-200 lg:border-r'
                : 'sm:border-r-0 lg:border-r'
            }`}
          >
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {item.label}
            </p>

            <p className="mt-2 text-sm font-semibold text-slate-900">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default InterviewInfo