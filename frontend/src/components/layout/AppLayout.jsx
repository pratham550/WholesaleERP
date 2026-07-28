import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div className="flex min-h-screen bg-emerald-50/40 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-emerald-50/50 via-amber-50/30 to-orange-50/30 p-6 transition-colors duration-200 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
          <Outlet />
        </main>
      </div>
    </div>
  );
}