import { useState } from "react";
import { useNavigate } from "react-router-dom";

function InterviewSetup() {
  const navigate = useNavigate();

  const [jobRole, setJobRole] = useState("");
  const [interviewType, setInterviewType] = useState("TECHNICAL");
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!jobRole.trim()) {
      setError("Please enter a job role.");
      return;
    }

    setError("");

    navigate("/interviews/instructions", {
      state: {
        jobRole: jobRole.trim(),
        interviewType,
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-semibold text-slate-900">AI Interview</h1>

          <span className="text-sm text-slate-500">Interview Setup</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-8">
            <p className="mb-2 text-sm font-medium text-blue-600">
              AI Mock Interview
            </p>

            <h2 className="text-3xl font-bold text-slate-900">
              Set up your interview
            </h2>

            <p className="mt-2 text-slate-500">
              Choose the role and interview type to begin your AI-powered
              interview.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label
                htmlFor="jobRole"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Job Role
              </label>

              <input
                id="jobRole"
                type="text"
                value={jobRole}
                onChange={(event) => setJobRole(event.target.value)}
                placeholder="e.g. Backend Developer"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="interviewType"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Interview Type
              </label>

              <select
                id="interviewType"
                value={interviewType}
                onChange={(event) => setInterviewType(event.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="TECHNICAL">Technical</option>
                <option value="HR">HR</option>
                <option value="BEHAVIORAL">Behavioral</option>
              </select>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 px-5 py-3 font-medium text-white transition hover:bg-slate-800"
            >
              Continue
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default InterviewSetup;
