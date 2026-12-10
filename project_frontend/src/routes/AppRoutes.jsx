import { Routes, Route, Navigate } from "react-router-dom";

import Login from "../features/auth/pages/Login";
import Signup from "../features/auth/pages/Signup";
import Settings from "../features/auth/pages/Settings";
import ProtectedRoute from "../components/ProtectedRoute";
import AppLayout from "../components/AppLayout";

// Analytics
import AnalyticsDashboard from "../features/analytics/pages/AnalyticsDashboard";
import GenerateAnalytics from "../features/analytics/pages/GenerateAnalytics";
import InterviewHistory from "../features/analytics/pages/InterviewHistory";

// Proctoring
import ProctoringTest from "../features/proctoring/components/ProctoringTest";

// Interview
import InterviewSetup from "../features/interviews/pages/InterviewSetup";
import InterviewInstructions from "../features/interviews/pages/InterviewInstructions";
import LiveInterview from "../features/interviews/pages/LiveInterview";
import InterviewDetails from "../features/interviews/pages/InterviewDetails";

function AppRoutes() {
  return (
    <Routes>
      {/* ================================
          Login - No Sidebar
      ================================= */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* ================================
          Protected Pages With Sidebar
      ================================= */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        {/* Settings */}
        <Route path="/settings" element={<Settings />} />

        {/* Interview Setup */}
        <Route path="/interviews/new" element={<InterviewSetup />} />

        {/* Interview History */}
        <Route path="/interviews/history" element={<InterviewHistory />} />

        {/* Interview Details */}
        <Route
          path="/interviews/:interviewId"
          element={<InterviewDetails />}
        />

        {/* Generate Analytics */}
        <Route
          path="/interviews/:interviewId/generate-analytics"
          element={<GenerateAnalytics />}
        />

        {/* Analytics Dashboard */}
        <Route
          path="/interviews/:interviewId/analytics"
          element={<AnalyticsDashboard />}
        />
      </Route>

      {/* ================================
          Interview Flow - No Sidebar
      ================================= */}

      {/* Instructions */}
      <Route
        path="/interviews/instructions"
        element={
          <ProtectedRoute>
            <InterviewInstructions />
          </ProtectedRoute>
        }
      />

      {/* Live Interview */}
      <Route
        path="/interviews/:interviewId/live"
        element={
          <ProtectedRoute>
            <LiveInterview />
          </ProtectedRoute>
        }
      />

      {/* ================================
          Proctoring Development Test
      ================================= */}
      <Route
        path="/proctoring-test"
        element={
          <ProtectedRoute>
            <ProctoringTest />
          </ProtectedRoute>
        }
      />

      {/* ================================
          Default Route
      ================================= */}
      <Route
        path="/"
        element={<Navigate to="/interviews/new" replace />}
      />
    </Routes>
  );
}

export default AppRoutes;