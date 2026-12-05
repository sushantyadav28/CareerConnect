import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "jobseeker",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const githubLoginUrl = `${
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
  }/auth/github/start`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await register(form);
      navigate(
        data.user.role === "recruiter" ? "/recruiter/dashboard" : "/dashboard",
      );
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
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
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Create Account
        </h1>

        <p className="text-slate-500 mb-7">Join CareerConnect today</p>

        {error && (
          <p className="bg-red-100 text-red-600 p-3 rounded-lg mb-4">{error}</p>
        )}

        <label className="block mb-2 font-medium">Full Name</label>
        <input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded-lg p-3 mb-4"
          placeholder="Enter your name"
        />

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
          minLength={6}
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="w-full border rounded-lg p-3 mb-4"
          placeholder="Minimum 6 characters"
        />

        <label className="block mb-2 font-medium">I want to</label>
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          className="w-full border rounded-lg p-3 mb-5"
        >
          <option value="jobseeker">Find a Job</option>
          <option value="recruiter">Hire Candidates</option>
        </select>

        <button
          disabled={loading}
          className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 border-t"></div>
          <span className="text-slate-400 text-sm">OR</span>
          <div className="flex-1 border-t"></div>
        </div>

        <a
          href={githubLoginUrl}
          className="w-full border border-slate-300 p-3 rounded-lg font-semibold flex items-center justify-center gap-2 hover:bg-slate-50"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
            <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.05c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.33-1.76-1.33-1.76-1.09-.75.08-.74.08-.74 1.2.09 1.84 1.23 1.84 1.23 1.07 1.84 2.8 1.31 3.49 1 .11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.34-5.47-5.95 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.53.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.62-2.8 5.64-5.48 5.94.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.58A12 12 0 0 0 12 .5Z" />
          </svg>
          Continue with GitHub
        </a>

        <p className="text-center text-slate-600 mt-5">
          Already registered?{" "}
          <Link to="/login" className="text-blue-600 font-semibold">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
