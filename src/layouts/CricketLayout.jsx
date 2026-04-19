import { Outlet } from "react-router-dom";
import Sidebar from "../components/cricket/Sidebar";
import Topbar from "../components/cricket/Topbar";

export default function CricketLayout() {
  return (
    <div className="min-h-screen flex bg-bg-main text-text-primary">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <Topbar />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
