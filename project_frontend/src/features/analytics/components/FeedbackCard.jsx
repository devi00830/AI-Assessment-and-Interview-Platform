const FeedbackCard = ({
  strengths = [],
  improvements = [],
  overallAssessment = '',
}) => {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="text-base font-semibold text-slate-900">
          Interview Feedback
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Key observations from your responses.
        </p>
      </div>

      <div className="grid lg:grid-cols-2">
        <div className="px-6 py-6 lg:border-r lg:border-slate-200">
          <h3 className="text-sm font-semibold text-slate-900">
            Strengths
          </h3>

          {strengths.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {strengths.map((strength, index) => (
                <li
                  key={index}
                  className="flex gap-3 text-sm leading-6 text-slate-600"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />

                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              No strengths were recorded.
            </p>
          )}
        </div>

        <div className="border-t border-slate-200 px-6 py-6 lg:border-t-0">
          <h3 className="text-sm font-semibold text-slate-900">
            Areas for Improvement
          </h3>

          {improvements.length > 0 ? (
            <ul className="mt-4 space-y-4">
              {improvements.map((improvement, index) => (
                <li
                  key={index}
                  className="flex gap-3 text-sm leading-6 text-slate-600"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />

                  <span>{improvement}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-slate-400">
              No improvement areas were recorded.
            </p>
          )}
        </div>
      </div>

      {overallAssessment && (
        <div className="border-t border-slate-200 px-6 py-6">
          <h3 className="text-sm font-semibold text-slate-900">
            Overall Assessment
          </h3>

          <p className="mt-3 max-w-5xl text-sm leading-7 text-slate-600">
            {overallAssessment}
          </p>
        </div>
      )}
    </section>
  )
}

export default FeedbackCard