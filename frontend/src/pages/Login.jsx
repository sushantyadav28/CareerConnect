import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const oauthError = new URLSearchParams(window.location.search).get("oauthError");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await login(form);

      if (data.user.role === "admin") {
        navigate("/admin/dashboard");
      } else if (data.user.role === "recruiter") {
        navigate("/recruiter/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md"
      >
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h1>

        <p className="text-slate-500 mb-7">
          Login to your CareerConnect account
        </p>

        {(error || oauthError) && (
          <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-4">{error || oauthError}</p>
        )}

        <label className="block mb-2 font-medium">Email</label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full border rounded-lg p-3 mb-4"
          placeholder="Enter your email"
        />

        <label className="block mb-2 font-medium">Password</label>
        <input
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border rounded-lg p-3 mb-5"
          placeholder="Enter your password"
        />

        <button
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <div className="my-4 flex items-center gap-3">
          <span className="h-px flex-1 bg-gray-200" />
          <span className="text-xs text-gray-400">OR</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        <a
          href={`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/auth/github/start`}
          className="block w-full rounded-lg border border-slate-300 p-3 text-center font-semibold text-slate-800 hover:bg-slate-50"
        >
          Continue with GitHub
        </a>

        <p className="text-center text-slate-600 mt-5">
          Don't have an account?{" "}
          <Link to="/register" className="text-blue-600 font-semibold">
            Register
          </Link>
        </p>

        <Link to="/" className="block text-center text-slate-500 mt-4">
          Back to Home
        </Link>
      </form>
    </div>
  );
}
