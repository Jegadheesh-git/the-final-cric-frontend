import { useState } from "react";
import { login, me } from "../../api/auth.api";
import useAuthStore from "../../store/auth.store";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { CircleCheckBig, UserRoundPlus, CircleArrowRight } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const loginRes = await login(username, password);
      console.log("Login Response:", loginRes.data);

      // Session Auth: Cookie is set by browser automatically if SameSite/Secure allows.

      // If login returns the user data directly, use it
      // Otherwise fetch from /me endpoint
      const userData = loginRes.data.user || loginRes.data || (await me()).data;
      console.log("user data : ", userData);
      setAuth(userData);
      navigate("/dashboard");
    } catch (err) {
      console.error("Login Error:", err);
      setError("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-bg-primary h-screen text-text-primary flex justify-center items-center">
      <form
        onSubmit={handleSubmit}
        className="p-12 rounded w-1/3 pb-16 bg-bg-secondary flex flex-col gap-8"
      >
        <h1 className="mb-4 text-lg text-center flex justify-center gap-4 items-center">
          <CircleCheckBig />
          Login to your account
        </h1>
        <input
          className="block mb-2 p-2 px-4 rounded-lg bg-input"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="block mb-2 p-2 px-4 rounded-lg bg-input"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && <div className="text-red-500 mb-2">{error}</div>}
        <button
          disabled={loading}
          className="p-2 rounded-full bg-button-primary flex gap-4 justify-center items-center"
        >
          {loading ? "Logging in..." : "Login"}
          <CircleArrowRight className="w-4" />
        </button>

        <Link
          to="/signup"
          className="py-4 text-center opacity-35 hover:opacity-70 transition-all duration-75 ease-linear flex gap-4 justify-center items-center"
        >
          <UserRoundPlus className="w-5" />
          Don't have an account? Click to Signup
        </Link>
      </form>
    </div>
  );
}
