import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { createInterview } from "../services/interviewService";

function InterviewInstructions() {
  const navigate = useNavigate();
  const location = useLocation();

  const [cameraStatus, setCameraStatus] = useState("checking");
  const [microphoneStatus, setMicrophoneStatus] = useState("checking");

  const [error, setError] = useState("");
  const [isStarting, setIsStarting] = useState(false);

  const { jobRole, interviewType } = location.state || {};

  useEffect(() => {
    if (!jobRole || !interviewType) {
      navigate("/interviews/new", {
        replace: true,
      });

      return;
    }

    let stream;

    const checkDevices = async () => {
      try {
        setError("");

        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        setCameraStatus("ready");
        setMicrophoneStatus("ready");
      } catch (err) {
        console.error("Device permission error:", err);

        setCameraStatus("error");
        setMicrophoneStatus("error");

        setError("Camera and microphone permission is required to continue.");
      }
    };

    checkDevices();

    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [jobRole, interviewType, navigate]);

  const handleBack = () => {
    navigate("/interviews/new");
  };

  const handleStartInterview = async () => {
    if (cameraStatus !== "ready" || microphoneStatus !== "ready") {
      setError("Please allow camera and microphone access before continuing.");

      return;
    }

    if (isStarting) return;

    try {
      setError("");
      setIsStarting(true);

      const interview = await createInterview({
        job_role: jobRole,
        interview_type: interviewType,
      });

      navigate(`/interviews/${interview.id}/live`);
    } catch (err) {
      console.error("Failed to create interview:", err);

      setError(
        err.response?.data?.detail ||
          "Failed to start the interview. Please try again.",
      );

      setIsStarting(false);
    }
  };

  const getStatusText = (status) => {
    if (status === "checking") return "Checking...";
    if (status === "ready") return "Ready";

    return "Permission required";
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <h1 className="text-xl font-semibold text-slate-900">AI Interview</h1>

          <span className="text-sm text-slate-500">Interview Instructions</span>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="mb-8">
          <p className="mb-2 text-sm font-medium text-blue-600">Step 2 of 3</p>

          <h2 className="text-3xl font-bold text-slate-900">
            Instructions & Permission Check
          </h2>

          <p className="mt-2 text-slate-500">
            Make sure your camera and microphone are ready before starting the
            interview.
          </p>
        </div>

        {/* Interview Details */}
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Job Role</p>

          <p className="mt-1 font-semibold text-slate-900">{jobRole}</p>

          <p className="mt-4 text-sm text-slate-500">Interview Type</p>

          <p className="mt-1 font-semibold text-slate-900">{interviewType}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Device Check */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Device Check
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Your camera and microphone are required for the interview.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
                <div>
                  <p className="font-medium text-slate-900">Camera</p>

                  <p className="text-sm text-slate-500">
                    {getStatusText(cameraStatus)}
                  </p>
                </div>

                <span
                  className={
                    cameraStatus === "ready"
                      ? "text-sm font-medium text-green-600"
                      : "text-sm font-medium text-slate-500"
                  }
                >
                  {cameraStatus === "ready" ? "Ready" : "..."}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4">
                <div>
                  <p className="font-medium text-slate-900">Microphone</p>

                  <p className="text-sm text-slate-500">
                    {getStatusText(microphoneStatus)}
                  </p>
                </div>

                <span
                  className={
                    microphoneStatus === "ready"
                      ? "text-sm font-medium text-green-600"
                      : "text-sm font-medium text-slate-500"
                  }
                >
                  {microphoneStatus === "ready" ? "Ready" : "..."}
                </span>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Before you start
            </h3>

            <ul className="mt-5 space-y-4 text-sm text-slate-600">
              <li>• Make sure you are in a quiet environment.</li>
              <li>• Keep your face clearly visible to the camera.</li>
              <li>• Make sure your microphone is working.</li>
              <li>• Do not leave the interview while it is running.</li>
              <li>• Answer each question clearly and honestly.</li>
            </ul>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={isStarting}
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Back
          </button>

          <button
            onClick={handleStartInterview}
            disabled={
              cameraStatus !== "ready" ||
              microphoneStatus !== "ready" ||
              isStarting
            }
            className="rounded-xl bg-slate-900 px-6 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isStarting ? "Starting Interview..." : "Start Interview"}
          </button>
        </div>
      </main>
    </div>
  );
}

export default InterviewInstructions;
