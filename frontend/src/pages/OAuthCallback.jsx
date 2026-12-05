import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";

export default function OAuthCallback() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Completing GitHub sign in...");

  useEffect(() => {
    const finishLogin = async () => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("token");

      if (!token) {
        setMessage("GitHub sign in failed. Please try again.");
        return;
      }

      try {
        localStorage.setItem("token", token);
        const response = await API.get("/auth/me");
        const user = { ...response.data.user, id: response.data.user._id };
        localStorage.setItem("user", JSON.stringify(user));

        const destination =
          user.role === "admin"
            ? "/admin/dashboard"
            : user.role === "recruiter"
              ? "/recruiter/dashboard"
              : "/dashboard";

        window.location.href = destination;
      } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setMessage(error.response?.data?.message || "Unable to complete GitHub sign in.");
      }
    };

    finishLogin();
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
      <div className="rounded-xl bg-white p-8 text-center shadow">
        <p className="font-semibold text-slate-800">{message}</p>
      </div>
    </div>
  );
}
