import { Navigate} from "react-router-dom";
import useAuthStore from "../../store/auth.store";
import { logout } from "../../api/auth.api";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";

export default function Topbar() {
  const { isAuthenticated, loading, clearAuth, user } = useAuthStore();

  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  const handleLogout = async () => {
    await logout();
    clearAuth();
  };
  return (
    <header className="h-14 flex items-center justify-between px-6  bg-bar">
      <Link
        to="/dashboard"
        className="flex gap-2  text-text-primary bg-button-secondary hover:bg-button-primary transition-all duration-150 ease-in-out px-4 py-2 rounded"
      >
        <ChevronLeft className="w-5" />
        Go Back to Dashboard
      </Link>
      <div className="flex gap-4 justify-end items-center text-text-primary p-4">
        {user && (
          <>
            <p className="font-bold">
              {user.first_name} {user.last_name}
            </p>
            <img
              src="https://images.unsplash.com/photo-1511367461989-f85a21fda167?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cHJvZmlsZXxlbnwwfHwwfHx8MA%3D%3D"
              className="w-10 h-10 object-cover rounded-full"
            />
          </>
        )}
        <button onClick={handleLogout}>Logout</button>
      </div>
    </header>
  );
}
