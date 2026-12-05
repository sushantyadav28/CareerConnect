import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import {
  Briefcase,
  FileText,
  LogOut,
  Search,
  Edit,
  CheckCircle,
  Upload,
} from "lucide-react";
import NotificationBell from "../components/NotificationBell";

export default function JobSeekerDashboard() {
  const { user, logout } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [resume, setResume] = useState({});
  const [resumeFile, setResumeFile] = useState({});
  const [coverLetter, setCoverLetter] = useState({});
  const [editing, setEditing] = useState({});
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      const [jobsRes, applicationsRes] = await Promise.all([
        API.get("/jobs"),
        API.get("/applications/my-applications"),
      ]);

      setJobs(jobsRes.data.jobs || []);
      setApplications(applicationsRes.data.applications || []);
    } catch (error) {
      setMessage("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getApplication = (jobId) => {
    return applications.find(
      (application) =>
        application.job?._id === jobId || application.job === jobId,
    );
  };

  const handleFileChange = (jobId, file) => {
    if (!file) {
      setResumeFile((prev) => ({ ...prev, [jobId]: null }));
      return;
    }

    if (file.type !== "application/pdf") {
      setMessage("Only PDF files are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("PDF size must be less than 5 MB.");
      return;
    }

    setMessage("");
    setResumeFile((prev) => ({ ...prev, [jobId]: file }));
  };

  const createApplicationData = (jobId) => {
    const file = resumeFile[jobId];
    const resumeUrl = resume[jobId]?.trim();

    if (!file && !resumeUrl) {
      throw new Error("Please upload a PDF or enter your resume URL.");
    }

    const formData = new FormData();

    if (file) {
      formData.append("resumeFile", file);
    } else {
      formData.append("resumeUrl", resumeUrl);
    }

    formData.append("coverLetter", coverLetter[jobId] || "");

    return formData;
  };

  const applyForJob = async (jobId) => {
    try {
      const formData = createApplicationData(jobId);

      await API.post(`/applications/apply/${jobId}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setMessage("Your application was submitted successfully!");
      setEditing((prev) => ({ ...prev, [jobId]: false }));
      setResumeFile((prev) => ({ ...prev, [jobId]: null }));

      await loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to apply for this job.",
      );
    }
  };

  const updateApplication = async (jobId) => {
    const application = getApplication(jobId);

    if (!application) return;

    try {
      const formData = createApplicationData(jobId);

      await API.put(
        `/applications/my-application/${application._id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      setMessage("Your application details have been updated!");
      setEditing((prev) => ({ ...prev, [jobId]: false }));
      setResumeFile((prev) => ({ ...prev, [jobId]: null }));

      await loadData();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to update your application.",
      );
    }
  };

  const startEditing = (jobId, application) => {
    setResume((prev) => ({
      ...prev,
      [jobId]: application.resume || "",
    }));

    setResumeFile((prev) => ({
      ...prev,
      [jobId]: null,
    }));

    setCoverLetter((prev) => ({
      ...prev,
      [jobId]: application.coverLetter || "",
    }));

    setEditing((prev) => ({
      ...prev,
      [jobId]: true,
    }));

    setMessage("");
  };

  const filteredJobs = jobs.filter((job) =>
    `${job.title} ${job.company} ${job.location}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const statusStyle = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-700",
      reviewed: "bg-blue-100 text-blue-700",
      shortlisted: "bg-green-100 text-green-700",
      accepted: "bg-emerald-100 text-emerald-700",
      rejected: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-slate-100 text-slate-700";
  };

  const renderResumeFields = (jobId) => (
    <>
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Upload Resume PDF (Maximum 5 MB)
      </label>

      <div className="border border-dashed rounded-lg p-4">
        <label className="flex items-center gap-2 cursor-pointer text-blue-600 font-medium">
          <Upload size={19} />
          Choose PDF from your computer
          <input
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => handleFileChange(jobId, e.target.files?.[0])}
          />
        </label>

        {resumeFile[jobId] && (
          <p className="text-sm text-green-700 mt-2">
            Selected: {resumeFile[jobId].name}
          </p>
        )}
      </div>

      <div className="text-center text-slate-400 text-sm my-3">OR</div>

      <label className="block text-sm font-medium text-slate-700 mb-2">
        Resume URL
      </label>

      <input
        type="url"
        placeholder="Paste your Google Drive or resume URL"
        value={resume[jobId] || ""}
        onChange={(e) =>
          setResume((prev) => ({
            ...prev,
            [jobId]: e.target.value,
          }))
        }
        className="w-full border rounded-lg p-3"
      />

      <p className="text-xs text-slate-500 mt-2">
        Upload a PDF or provide a URL. If both are provided, the uploaded PDF
        will be used.
      </p>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-600">CareerConnect</h1>

        <div className="flex items-center gap-4">
          <span className="text-slate-600">{user?.name}</span>
          <NotificationBell />

          <button
            onClick={() => {
              logout();
              window.location.href = "/login";
            }}
            className="flex items-center gap-2 text-red-600"
          >
            <LogOut size={18} /> Logout
          </button>
          <button
            onClick={() => (window.location.href = "/profile")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            View / Edit Profile
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">
        <h2 className="text-3xl font-bold text-slate-900">
          Job Seeker Dashboard
        </h2>

        <p className="text-slate-500 mt-2">
          Welcome back, {user?.name}. Find your next opportunity.
        </p>

        <div className="grid md:grid-cols-3 gap-5 mt-8">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <Briefcase className="text-blue-600 mb-3" />
            <p className="text-slate-500">Available Jobs</p>
            <h3 className="text-3xl font-bold">{jobs.length}</h3>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <FileText className="text-green-600 mb-3" />
            <p className="text-slate-500">My Applications</p>
            <h3 className="text-3xl font-bold">{applications.length}</h3>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm">
            <Briefcase className="text-purple-600 mb-3" />
            <p className="text-slate-500">Shortlisted</p>
            <h3 className="text-3xl font-bold">
              {applications.filter((a) => a.status === "shortlisted").length}
            </h3>
          </div>
        </div>

        {message && (
          <div className="bg-blue-50 text-blue-700 p-3 rounded-lg mt-6">
            {message}
          </div>
        )}

        <section className="mt-10">
          <h3 className="text-2xl font-bold mb-5">Explore Jobs</h3>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-3 text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs, companies or locations..."
              className="w-full bg-white border rounded-xl py-3 pl-11 pr-4"
            />
          </div>

          {loading ? (
            <p>Loading jobs...</p>
          ) : filteredJobs.length === 0 ? (
            <p className="bg-white p-6 rounded-xl text-slate-500">
              No jobs found. Check back later!
            </p>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {filteredJobs.map((job) => {
                const application = getApplication(job._id);
                const isEditing = editing[job._id];

                return (
                  <div
                    key={job._id}
                    className="bg-white p-6 rounded-xl shadow-sm"
                  >
                    <h4 className="text-xl font-bold">{job.title}</h4>

                    <p className="text-blue-600 mt-1">{job.company}</p>

                    <p className="text-slate-500 mt-3">
                      {job.location} · {job.jobType}
                    </p>

                    <p className="text-slate-600 mt-2">{job.salary}</p>

                    <p className="text-slate-500 text-sm mt-3">
                      {job.description}
                    </p>

                    {application && !isEditing ? (
                      <div className="mt-5 border border-green-200 bg-green-50 rounded-lg p-4">
                        <div className="flex items-center gap-2 text-green-700 font-semibold">
                          <CheckCircle size={19} />
                          Application Submitted
                        </div>

                        <p className="text-sm text-slate-600 mt-2">
                          Current status:{" "}
                          <span className="font-semibold capitalize">
                            {application.status}
                          </span>
                        </p>

                        <button
                          onClick={() => startEditing(job._id, application)}
                          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-3 mt-4"
                        >
                          <Edit size={17} />
                          Update Application
                        </button>
                      </div>
                    ) : (
                      <div className="mt-4">
                        {renderResumeFields(job._id)}

                        <label className="block text-sm font-medium text-slate-700 mt-3 mb-2">
                          Cover Letter (Optional)
                        </label>

                        <textarea
                          placeholder="Write a short cover letter..."
                          value={coverLetter[job._id] || ""}
                          onChange={(e) =>
                            setCoverLetter((prev) => ({
                              ...prev,
                              [job._id]: e.target.value,
                            }))
                          }
                          className="w-full border rounded-lg p-3 min-h-24"
                        />

                        <div className="flex gap-3 mt-3">
                          <button
                            onClick={() =>
                              application
                                ? updateApplication(job._id)
                                : applyForJob(job._id)
                            }
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-3"
                          >
                            {application ? "Save Updated Details" : "Apply Now"}
                          </button>

                          {application && (
                            <button
                              onClick={() => {
                                setEditing((prev) => ({
                                  ...prev,
                                  [job._id]: false,
                                }));
                                setResumeFile((prev) => ({
                                  ...prev,
                                  [job._id]: null,
                                }));
                              }}
                              className="px-4 py-3 border rounded-lg"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="mt-12">
          <h3 className="text-2xl font-bold mb-5">My Applications</h3>

          <div className="bg-white rounded-xl shadow-sm overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-100">
                <tr>
                  <th className="p-4">Job</th>
                  <th className="p-4">Company</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => (
                  <tr key={application._id} className="border-t">
                    <td className="p-4">
                      {application.job?.title || "Job unavailable"}
                    </td>

                    <td className="p-4">{application.job?.company || "-"}</td>

                    <td className="p-4">
                      <span
                        className={`capitalize px-3 py-1 rounded-full text-sm ${statusStyle(
                          application.status,
                        )}`}
                      >
                        {application.status}
                      </span>
                    </td>
                  </tr>
                ))}

                {applications.length === 0 && (
                  <tr>
                    <td colSpan="3" className="p-5 text-center text-slate-500">
                      You haven't applied for any jobs yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
