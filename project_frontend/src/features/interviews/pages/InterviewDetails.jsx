import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

import {
  getInterviewDetails,
  getInterviewRecording,
} from "../services/interviewService";

function InterviewDetails() {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [interview, setInterview] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [videoLoading, setVideoLoading] = useState(true);
  const [error, setError] = useState("");
  const [videoError, setVideoError] = useState("");

  useEffect(() => {
    const loadInterview = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getInterviewDetails(interviewId);

        setInterview(data);

        // Load interview recording
        try {
          setVideoLoading(true);
          setVideoError("");

          const recording = await getInterviewRecording(interviewId);

          setVideoUrl(recording.video_url);
        } catch (err) {
          console.error("Failed to load interview recording:", err);

          setVideoError(
            err.response?.data?.detail ||
              "Interview recording is not available.",
          );
        } finally {
          setVideoLoading(false);
        }
      } catch (err) {
        console.error("Failed to load interview:", err);

        setError(
          err.response?.data?.detail ||
            err.message ||
            "Failed to load interview details.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadInterview();
  }, [interviewId]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleString();
  };

  const formatDuration = (seconds) => {
    if (seconds == null) return "-";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}m ${remainingSeconds}s`;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500">Loading interview details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-4xl rounded-xl border border-red-200 bg-red-50 p-6">
          <p className="text-red-600">{error}</p>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/interviews/new")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Start New Interview
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!interview) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <p className="text-sm text-slate-500">Interview Report</p>

            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {interview.job_role}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/interviews/new")}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Start New Interview
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Interview Summary */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Interview Type
              </p>

              <p className="mt-1 text-lg font-semibold text-slate-900">
                {interview.interview_type}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">Status</p>

              <span className="mt-1 inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                {interview.status}
              </span>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">Duration</p>

              <p className="mt-1 text-lg font-semibold text-slate-900">
                {formatDuration(interview.duration_seconds)}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">Started</p>

              <p className="mt-1 text-sm text-slate-900">
                {formatDate(interview.started_at)}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">Ended</p>

              <p className="mt-1 text-sm text-slate-900">
                {formatDate(interview.ended_at)}
              </p>
            </div>
          </div>
        </section>

        {/* Questions and Answers */}
        <section className="mt-6">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Interview Questions & Responses
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review your questions and submitted responses.
            </p>
          </div>

          <div className="space-y-4">
            {interview.questions?.map((item) => (
              <article
                key={item.question_number}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-semibold text-blue-600">
                    Question {item.question_number}
                  </p>

                  {item.is_skipped && (
                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-medium text-yellow-700">
                      Skipped
                    </span>
                  )}
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-5">
                  <p className="leading-7 text-slate-800">
                    {item.question_text}
                  </p>
                </div>

                <div className="mt-5">
                  <p className="mb-2 text-sm font-semibold text-slate-700">
                    Your Answer
                  </p>

                  <div className="rounded-xl border border-slate-200 p-5">
                    {item.answer_text ? (
                      <p className="whitespace-pre-wrap leading-7 text-slate-700">
                        {item.answer_text}
                      </p>
                    ) : (
                      <p className="italic text-slate-400">
                        No response provided.
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Interview Video */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-slate-900">
              Interview Recording
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Preview of your recorded interview.
            </p>
          </div>

          {videoLoading ? (
            <div className="flex min-h-[300px] items-center justify-center rounded-xl bg-slate-50">
              <p className="text-slate-500">Loading interview recording...</p>
            </div>
          ) : videoUrl ? (
            <video
              controls
              preload="metadata"
              className="w-full rounded-xl bg-black"
              src={videoUrl}
            >
              Your browser does not support video playback.
            </video>
          ) : (
            <div className="flex min-h-[200px] items-center justify-center rounded-xl bg-slate-50">
              <p className="text-slate-500">
                {videoError || "Interview recording is not available."}
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default InterviewDetails;
