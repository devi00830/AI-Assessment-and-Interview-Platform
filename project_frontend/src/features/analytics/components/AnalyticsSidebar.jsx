import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

const AnalyticsSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  const isActive = (path) => {
    if (path === "/interviews/new") {
      return location.pathname === "/interviews/new";
    }

    if (path === "/interviews/history") {
      return location.pathname === "/interviews/history";
    }

    if (path === "/dashboard") {
      return location.pathname === "/dashboard";
    }

    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-72 border-r border-slate-200 bg-white">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="border-b border-slate-200 px-6 py-5">
          <Link
            to="/interviews/new"
            className="text-xl font-bold tracking-tight text-slate-900"
          >
            PREP<span className="text-indigo-600">.AI</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          {/* Dashboard */}
          {/* <Link
            to="/dashboard"
            className={`mb-1 flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive("/dashboard")
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            Dashboard
          </Link> */}

          {/* Assessments */}
          {/* <Link
            to="/dashboard"
            className="mb-1 flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          >
            Take An Assessment
          </Link> */}

          {/* Interviews */}
          <Link
            to="/interviews/new"
            className={`mb-1 flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive("/interviews/new")
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            Take An Interview
          </Link>

          {/* Interview History */}
          <Link
            to="/interviews/history"
            className={`mb-1 flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive("/interviews/history")
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            History
          </Link>

          {/* Divider */}
          <div className="my-6 border-t border-slate-100" />

          {/* Account */}
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Account
          </p>

          {/* Settings */}
          <Link
            to="/settings"
            className={`flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive("/settings")
                ? "bg-indigo-50 text-indigo-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            Settings
          </Link>
        </nav>

        {/* Bottom Actions */}
        <div className="border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            Logout
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AnalyticsSidebar;
