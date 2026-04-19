import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "../store/auth.store";
import { logout } from "../api/auth.api";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";


export default function AccountLayout() {
  const { isAuthenticated, loading, clearAuth, user } = useAuthStore();

  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const handleLogout = async () => {
    await logout();
    clearAuth();
  };

  return (
    <div className=" bg-bg-primary h-screen">
      <div className="flex gap-4 justify-between items-center text-text-primary p-4">
        <Link
          to="/dashboard"
          className="flex gap-2  text-text-primary bg-button-secondary hover:bg-button-primary transition-all duration-150 ease-in-out px-4 py-2 rounded"
        >
          <ChevronLeft className="w-5" />
          <p>Go to Dashboard</p>
        </Link>
        {user && (
          <div className="flex justify-end gap-4">
            <p className="font-bold">
              {user.first_name} {user.last_name}
            </p>

            <img
              src="https://images.unsplash.com/photo-1511367461989-f85a21fda167?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cHJvZmlsZXxlbnwwfHwwfHx8MA%3D%3D"
              className="w-10 h-10 object-cover rounded-full"
            />
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}
      </div>

      <Outlet />
    </div>
  );
}
