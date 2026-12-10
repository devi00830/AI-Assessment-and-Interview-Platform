import { Outlet } from "react-router-dom";
import AnalyticsSidebar from "../features/analytics/components/AnalyticsSidebar";

function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <AnalyticsSidebar />

      <main className="ml-72 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;