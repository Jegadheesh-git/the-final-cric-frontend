import { Navigate } from "react-router-dom";
import useAuthStore from "../../store/auth.store";
import Home from "./Home";

export default function RootGate() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const userAgent = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isElectron = userAgent.includes("Electron");

  if (isElectron) {
    return (
      <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Home />;
}
