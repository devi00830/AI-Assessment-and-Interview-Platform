import { Link } from 'react-router-dom'

const AnalyticsHeader = ({ interviewId }) => {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="flex h-20 items-center justify-between px-6 lg:px-8">
        <div>
          <p className="text-sm text-slate-400">
            Interview #{interviewId}
          </p>

          <h1 className="mt-0.5 text-lg font-semibold text-slate-900">
            Interview Analytics
          </h1>
        </div>

        <Link
          to="/dashboard"
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Dashboard
        </Link>
      </div>
    </header>
  )
}

export default AnalyticsHeader