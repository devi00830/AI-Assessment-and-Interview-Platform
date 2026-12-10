import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { analyzeInterview } from "../services/analyticsService";

const GenerateAnalytics = () => {
  const { interviewId } = useParams();
  const navigate = useNavigate();

  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyzeInterview = async () => {
    try {
      setAnalyzing(true);
      setError("");

      await analyzeInterview(interviewId);

      navigate(`/interviews/${interviewId}/analytics`);
    } catch (err) {
      console.error("Failed to analyze interview:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to analyze the interview. Please try again."
      );

      setAnalyzing(false);
    }
  };

  if (analyzing) {
    return (
      <div className="min-h-screen bg-slate-50">
        <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-6 py-12">
          <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-5 sm:px-8">
              <p className="text-xs font-medium uppercase tracking-wide text-indigo-600">
                Interview #{interviewId}
              </p>

              <h1 className="mt-1 text-xl font-semibold text-slate-900">
                Preparing your analysis
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Reviewing your completed interview responses.
              </p>
            </div>

            <div className="px-6 py-8 sm:px-8">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-indigo-600">
                  <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-indigo-600" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Analysis in progress
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Evaluating your responses and preparing the report.
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-2/3 animate-pulse rounded-full bg-indigo-600" />
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  This may take a few moments.
                </p>
              </div>

              <div className="mt-8 border-t border-slate-100 pt-6">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      Responses
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-700">
                      Collected
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      Evaluation
                    </p>

                    <p className="mt-1 text-sm font-medium text-indigo-600">
                      In progress
                    </p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      Report
                    </p>

                    <p className="mt-1 text-sm font-medium text-slate-400">
                      Preparing
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-8 text-xs text-slate-400">
                Please keep this page open until the analysis is complete.
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-6 py-12">
        <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-6 sm:px-8">
            <p className="text-sm font-medium text-indigo-600">
              Interview Report
            </p>

            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Your interview is complete
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Your responses have been recorded. Generate the performance
              analysis to review your results.
            </p>
          </div>

          <div className="px-6 py-8 sm:px-8">
            <div className="rounded-xl border border-slate-200 bg-slate-50">
              <div className="grid sm:grid-cols-2">
                <div className="border-b border-slate-200 px-5 py-4 sm:border-b-0 sm:border-r">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Interview
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-900">
                    #{interviewId}
                  </p>
                </div>

                <div className="px-5 py-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Status
                  </p>

                  <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Completed
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-sm font-semibold text-slate-900">
                What happens next
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div className="border-l-2 border-slate-200 pl-4">
                  <p className="text-sm font-medium text-slate-900">
                    Review responses
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Your completed answers are evaluated.
                  </p>
                </div>

                <div className="border-l-2 border-indigo-300 pl-4">
                  <p className="text-sm font-medium text-slate-900">
                    Assess performance
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Scores are generated for the interview.
                  </p>
                </div>

                <div className="border-l-2 border-slate-200 pl-4">
                  <p className="text-sm font-medium text-slate-900">
                    View report
                  </p>

                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    Your completed analysis opens automatically.
                  </p>
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-400">
                The report will be generated from this interview only.
              </p>

              <button
                type="button"
                onClick={handleAnalyzeInterview}
                disabled={analyzing}
                className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Generate Analysis
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GenerateAnalytics;