import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import {
  Briefcase,
  Users,
  LogOut,
  PlusCircle,
  Download,
  Search,
  FileText,
} from "lucide-react";
import NotificationBell from "../components/NotificationBell";

const initialForm = {
  title: "",
  company: "",
  description: "",
  location: "",
  category: "Development",
  jobType: "Full-time",
  salary: "",
  experience: "Fresher",
  skills: [],
};

const getDownloadUrl = (url) => {
  if (!url) return "#";

  // Force PDF downloads for Cloudinary-hosted resumes.
  if (url.includes("res.cloudinary.com") && url.includes("/raw/upload/")) {
    return url.replace("/raw/upload/", "/raw/upload/fl_attachment/");
  }

  return url;
};

export default function RecruiterDashboard() {
  const { user, logout } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [applicantSearch, setApplicantSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const loadJobs = async () => {
    try {
      const response = await API.get("/jobs");

      const myJobs = response.data.jobs.filter(
        (job) => job.recruiter?._id === user?.id,
      );

      setJobs(myJobs);
    } catch (error) {
      setMessage("Unable to load your jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const createJob = async (e) => {
    e.preventDefault();

    try {
      await API.post("/jobs", {
        ...form,
        skills:
          typeof form.skills === "string"
            ? form.skills
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            : form.skills,
      });

      setForm(initialForm);
      setMessage("Job posted successfully!");
      await loadJobs();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to post job.");
    }
  };

  const viewApplicants = async (job) => {
    try {
      const response = await API.get(`/applications/job/${job._id}`);

      setApplicants(response.data.applications);
      setSelectedJob(job);
      setApplicantSearch("");
      setStatusFilter("all");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to load applicants.");
    }
  };

  const updateStatus = async (applicationId, status) => {
    try {
      await API.put(`/applications/${applicationId}/status`, { status });

      if (selectedJob) {
        await viewApplicants(selectedJob);
      }

      setMessage("Application status updated successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update status.");
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) return;

    try {
      await API.delete(`/jobs/${jobId}`);
      setMessage("Job deleted successfully.");
      setSelectedJob(null);
      await loadJobs();
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete job.");
    }
  };

  const filteredApplicants = applicants.filter((application) => {
    const name = application.applicant?.name || "";
    const email = application.applicant?.email || "";

    const matchesSearch =
      name.toLowerCase().includes(applicantSearch.toLowerCase()) ||
      email.toLowerCase().includes(applicantSearch.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || application.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const countStatus = (status) =>
    applicants.filter((app) => app.status === status).length;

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
        <h2 className="text-3xl font-bold">Recruiter Dashboard</h2>
        <p className="text-slate-500 mt-2">
          Manage your job listings and find the right candidates.
        </p>

        {message && (
          <div className="bg-blue-50 text-blue-700 p-3 rounded-lg mt-5">
            {message}
          </div>
        )}

        {/* Dashboard Statistics */}
        <div className="grid md:grid-cols-2 gap-5 mt-8">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <Briefcase className="text-blue-600 mb-3" />
            <p className="text-slate-500">Your Job Listings</p>
            <h3 className="text-3xl font-bold">{jobs.length}</h3>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <Users className="text-green-600 mb-3" />
            <p className="text-slate-500">Total Applications</p>
            <h3 className="text-3xl font-bold">
              {jobs.reduce(
                (total, job) => total + (job.applicationCount || 0),
                0,
              )}
            </h3>
          </div>
        </div>

        {/* Create Job */}
        <section className="bg-white rounded-xl shadow-sm p-6 mt-8">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-5">
            <PlusCircle className="text-blue-600" />
            Post a New Job
          </h3>

          <form onSubmit={createJob} className="grid md:grid-cols-2 gap-4">
            <input
              required
              placeholder="Job Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="border rounded-lg p-3"
            />

            <input
              required
              placeholder="Company Name"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="border rounded-lg p-3"
            />

            <input
              required
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="border rounded-lg p-3"
            />

            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="border rounded-lg p-3"
            >
              <option>Development</option>
              <option>Design</option>
              <option>Marketing</option>
              <option>Business</option>
              <option>Finance</option>
              <option>Human Resources</option>
            </select>

            <select
              value={form.jobType}
              onChange={(e) => setForm({ ...form, jobType: e.target.value })}
              className="border rounded-lg p-3"
            >
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Internship</option>
              <option>Remote</option>
              <option>Contract</option>
            </select>

            <input
              placeholder="Salary (e.g. ₹5-8 LPA)"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
              className="border rounded-lg p-3"
            />

            <input
              placeholder="Experience (e.g. Fresher)"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
              className="border rounded-lg p-3"
            />

            <input
              placeholder="Skills (comma separated)"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              className="border rounded-lg p-3"
            />

            <textarea
              required
              placeholder="Job Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="border rounded-lg p-3 md:col-span-2 min-h-32"
            />

            <button className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg md:col-span-2">
              Publish Job
            </button>
          </form>
        </section>

        {/* Job Listings */}
        <section className="mt-10">
          <h3 className="text-2xl font-bold mb-5">Your Job Listings</h3>

          {loading ? (
            <p>Loading jobs...</p>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {jobs.map((job) => (
                <div
                  key={job._id}
                  className="bg-white p-6 rounded-xl shadow-sm"
                >
                  <h4 className="text-xl font-bold">{job.title}</h4>
                  <p className="text-blue-600 mt-1">{job.company}</p>
                  <p className="text-slate-500 mt-2">
                    {job.location} · {job.jobType}
                  </p>

                  <div className="flex flex-wrap gap-3 mt-5">
                    <button
                      onClick={() => viewApplicants(job)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg"
                    >
                      View Applicants
                    </button>

                    <button
                      onClick={() => deleteJob(job._id)}
                      className="bg-red-100 text-red-600 px-4 py-2 rounded-lg"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}

              {jobs.length === 0 && (
                <p className="text-slate-500">
                  You haven't posted any jobs yet.
                </p>
              )}
            </div>
          )}
        </section>

        {/* Applicant Management */}
        {selectedJob && (
          <section className="mt-10 bg-white rounded-xl shadow-sm p-6">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h3 className="text-2xl font-bold">
                  Applicants for {selectedJob.title}
                </h3>
                <p className="text-slate-500 mt-1">
                  {applicants.length} total applicants
                </p>
              </div>

              <button
                onClick={() => setSelectedJob(null)}
                className="text-red-600"
              >
                Close
              </button>
            </div>

            {/* Applicant Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
              {[
                "pending",
                "reviewed",
                "shortlisted",
                "rejected",
                "accepted",
              ].map((status) => (
                <div key={status} className="bg-slate-50 p-3 rounded-lg">
                  <p className="text-slate-500 capitalize text-sm">{status}</p>
                  <p className="text-2xl font-bold">{countStatus(status)}</p>
                </div>
              ))}
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-3 mb-6">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-3 text-slate-400"
                />
                <input
                  placeholder="Search applicant by name or email..."
                  value={applicantSearch}
                  onChange={(e) => setApplicantSearch(e.target.value)}
                  className="border rounded-lg p-3 pl-10 w-full"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border rounded-lg p-3"
              >
                <option value="all">All Applications</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="rejected">Rejected</option>
                <option value="accepted">Accepted</option>
              </select>
            </div>

            {filteredApplicants.length === 0 ? (
              <p className="text-slate-500">No matching applicants found.</p>
            ) : (
              <div className="space-y-4">
                {filteredApplicants.map((application) => (
                  <div key={application._id} className="border rounded-lg p-5">
                    <div className="flex flex-col md:flex-row md:justify-between gap-4">
                      <div>
                        <h4 className="font-bold text-lg">
                          {application.applicant?.name || "Unknown Applicant"}
                        </h4>

                        <p className="text-slate-500">
                          {application.applicant?.email}
                        </p>

                        <p className="text-slate-400 text-sm mt-1">
                          Applied:{" "}
                          {application.createdAt
                            ? new Date(
                                application.createdAt,
                              ).toLocaleDateString()
                            : "Date unavailable"}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-start gap-2">
                        <span className="capitalize bg-slate-100 px-3 py-2 rounded-lg">
                          {application.status}
                        </span>

                        <select
                          value={application.status}
                          onChange={(e) =>
                            updateStatus(application._id, e.target.value)
                          }
                          className="border rounded-lg p-2"
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="rejected">Rejected</option>
                          <option value="accepted">Accepted</option>
                        </select>
                      </div>
                    </div>

                    {/* Resume Actions */}
                    <div className="flex flex-wrap gap-4 mt-4">
                      {application.resume ? (
                        <>
                          <a
                            href={application.resume}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-blue-600 underline"
                          >
                            <FileText size={18} />
                            View Resume
                          </a>

                          <a
                            href={getDownloadUrl(application.resume)}
                            download
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-green-600 underline"
                          >
                            <Download size={18} />
                            Download Resume
                          </a>
                        </>
                      ) : (
                        <p className="text-red-500">Resume not available.</p>
                      )}
                    </div>

                    {/* Cover Letter */}
                    {application.coverLetter && (
                      <div className="mt-4 bg-slate-50 p-4 rounded-lg">
                        <p className="font-semibold mb-1">Cover Letter</p>
                        <p className="text-slate-600 whitespace-pre-wrap">
                          {application.coverLetter}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
