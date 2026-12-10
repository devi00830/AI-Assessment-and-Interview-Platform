import { useEffect, useState } from "react";
import { getResume, updateProfile } from "../services/authService";
import { useAuth } from "../../../context/AuthContext";

function Settings() {
  const { user } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [resume, setResume] = useState(null);
  const [resumeUrl, setResumeUrl] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResumeLoading, setIsResumeLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || "");
      setEmail(user.email || "");
      setPhone(user.phone || "");
    }
  }, [user]);

  useEffect(() => {
    const loadResume = async () => {
      try {
        setIsResumeLoading(true);
        const data = await getResume();
        setResumeUrl(data.resume_url || "");
      } catch (err) {
        console.error("Failed to load resume:", err);
      } finally {
        setIsResumeLoading(false);
      }
    };

    loadResume();
  }, []);

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      setResume(null);
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      setError("Please upload a PDF or DOCX file.");
      setResume(null);
      return;
    }

    if (file.size > maxSize) {
      setError("Resume must be 5 MB or smaller.");
      setResume(null);
      return;
    }

    setError("");
    setSuccess("");
    setResume(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setIsLoading(true);

    try {
      const updatedUser = await updateProfile(fullName, phone, resume);

      setFullName(updatedUser.full_name || "");
      setEmail(updatedUser.email || "");
      setPhone(updatedUser.phone || "");
      setResume(null);

      setSuccess("Profile updated successfully.");

      if (resume) {
        const data = await getResume();
        setResumeUrl(data.resume_url || "");
      }
    } catch (err) {
      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(detail.map((item) => item.msg).join(", "));
      } else {
        setError(detail || "Failed to update profile. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">
            Settings
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage your profile information and resume.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-7">
            <h2 className="text-xl font-semibold text-slate-900">
              Profile Information
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              Update your personal information below.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Full Name */}
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm font-medium text-slate-900"
              >
                Full Name
              </label>

              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-900"
              >
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-500 outline-none"
              />

              <p className="mt-1 text-xs text-slate-400">
                Email address cannot be changed.
              </p>
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-medium text-slate-900"
              >
                Phone Number
              </label>

              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
              />
            </div>

            {/* Current Resume */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-900">
                Current Resume
              </label>

              {isResumeLoading ? (
                <p className="text-sm text-slate-500">
                  Loading resume...
                </p>
              ) : resumeUrl ? (
                <a
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View Current Resume
                </a>
              ) : (
                <p className="text-sm text-slate-500">
                  No resume available.
                </p>
              )}
            </div>

            {/* Resume Upload */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-900">
                Replace Resume
              </label>

              <label
                htmlFor="resume"
                className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 px-6 py-8 text-center transition hover:border-slate-400 hover:bg-slate-50"
              >
                <span className="text-sm font-semibold text-slate-900">
                  {resume ? resume.name : "Click to upload a new resume"}
                </span>

                <span className="mt-1 text-xs text-slate-400">
                  PDF, DOCX up to 5MB
                </span>

                <input
                  id="resume"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Messages */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {success && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600">
                {success}
              </div>
            )}

            {/* Save */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center rounded-lg bg-slate-950 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? "Saving Changes..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Settings;