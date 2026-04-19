import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "../store/auth.store";

export default function BallLayout() {
  const { isAuthenticated, loading } = useAuthStore();

  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-bg-main text-text-primary">
      <Outlet />
    </div>
  );
 
}
