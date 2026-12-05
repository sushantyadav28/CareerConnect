import { useEffect, useMemo, useState } from "react";
import API from "../api/axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import NotificationBell from "../components/NotificationBell";

const getDate = (item) =>
  new Date(item.createdAt || item.appliedAt || item.updatedAt || Date.now());

const getLastSevenDays = (users, jobs, applications) => {
  const days = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const countForDate = (items) =>
      items.filter((item) => {
        const created = getDate(item);
        return created >= start && created <= end;
      }).length;

    days.push({
      date: date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      registrations: countForDate(users),
      jobs: countForDate(jobs),
      applications: countForDate(applications),
    });
  }

  return days;
};

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-5">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 text-sm">{title}</p>
        <span className="text-2xl">{icon}</span>
      </div>
      <h2 className="text-3xl font-bold mt-3 text-gray-800">{value ?? 0}</h2>
    </div>
  );
}

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [jobStatusFilter, setJobStatusFilter] = useState("all");
  const [applicationStatusFilter, setApplicationStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const admin = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [statsRes, usersRes, jobsRes, applicationsRes] = await Promise.all([
        API.get("/admin/stats"),
        API.get("/admin/users"),
        API.get("/admin/jobs"),
        API.get("/admin/applications"),
      ]);

      setStats(statsRes.data.stats || statsRes.data);
      setUsers(usersRes.data.users || []);
      setJobs(jobsRes.data.jobs || []);
      setApplications(applicationsRes.data.applications || []);
    } catch (err) {
      console.error("Admin dashboard error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard data. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      await API.delete(`/admin/users/${userId}`);
      alert("User deleted successfully");
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete user");
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      await API.delete(`/admin/jobs/${jobId}`);
      alert("Job deleted successfully");
      fetchDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete job");
    }
  };

  const filteredUsers = users.filter((user) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      user.name?.toLowerCase().includes(search) ||
      user.email?.toLowerCase().includes(search);

    const matchesRole = roleFilter === "all" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const filteredJobs = jobs.filter((job) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      job.title?.toLowerCase().includes(search) ||
      job.company?.toLowerCase().includes(search) ||
      job.location?.toLowerCase().includes(search);

    const matchesStatus =
      jobStatusFilter === "all" || job.status === jobStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const filteredApplications = applications.filter((application) => {
    const search = searchTerm.toLowerCase();

    const applicantName =
      application.applicant?.name || application.applicantName || "";

    const applicantEmail =
      application.applicant?.email || application.applicantEmail || "";

    const jobTitle = application.job?.title || application.jobTitle || "";

    const company = application.job?.company || application.company || "";

    const matchesSearch =
      applicantName.toLowerCase().includes(search) ||
      applicantEmail.toLowerCase().includes(search) ||
      jobTitle.toLowerCase().includes(search) ||
      company.toLowerCase().includes(search);

    const matchesStatus =
      applicationStatusFilter === "all" ||
      application.status === applicationStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const chartData = useMemo(
    () => getLastSevenDays(users, jobs, applications),
    [users, jobs, applications],
  );

  const roleData = [
    {
      name: "Jobseekers",
      total: stats.totalJobseekers || 0,
    },
    {
      name: "Recruiters",
      total: stats.totalRecruiters || 0,
    },
  ];

  const applicationStatusData = [
    "pending",
    "reviewed",
    "shortlisted",
    "rejected",
    "accepted",
  ].map((status) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    total: applications.filter((app) => app.status === status).length,
  }));

  const changeTab = (tab) => {
    setActiveTab(tab);
    setSearchTerm("");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-lg">
        Loading Admin Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-slate-900 text-white px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold">CareerConnect Admin</h1>
            <p className="text-gray-300 text-sm mt-1">
              Welcome, {admin.name || "Admin"}
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchDashboardData}
              className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
            >
              Refresh
            </button>

            <NotificationBell />
              <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-3 mb-6">
          {["overview", "users", "jobs", "applications"].map((tab) => (
            <button
              key={tab}
              onClick={() => changeTab(tab)}
              className={`px-5 py-2 rounded-lg font-medium capitalize ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab === "users"
                ? "Manage Users"
                : tab === "jobs"
                  ? "Manage Jobs"
                  : tab}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === "overview" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-5">
              Dashboard Overview
            </h2>

            {/* Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
              <StatCard
                title="Total Users"
                value={stats.totalUsers}
                icon="👥"
              />
              <StatCard
                title="Jobseekers"
                value={stats.totalJobseekers}
                icon="👨‍💻"
              />
              <StatCard
                title="Recruiters"
                value={stats.totalRecruiters}
                icon="🏢"
              />
              <StatCard title="Total Jobs" value={stats.totalJobs} icon="💼" />
              <StatCard
                title="Active Jobs"
                value={stats.activeJobs}
                icon="✅"
              />
              <StatCard
                title="Applications"
                value={stats.totalApplications}
                icon="📄"
              />
            </div>

            {/* Analytics Charts */}
            <h2 className="text-2xl font-bold text-gray-800 mb-5">
              Platform Analytics
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Activity Chart */}
              <div className="bg-white rounded-xl shadow-sm border p-5">
                <h3 className="font-bold text-lg mb-1">Platform Activity</h3>
                <p className="text-sm text-gray-500 mb-5">
                  Registrations, jobs and applications over the last 7 days
                </p>

                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="registrations"
                      name="Registrations"
                      stroke="#2563eb"
                      strokeWidth={3}
                    />
                    <Line
                      type="monotone"
                      dataKey="jobs"
                      name="Job Posts"
                      stroke="#16a34a"
                      strokeWidth={3}
                    />
                    <Line
                      type="monotone"
                      dataKey="applications"
                      name="Applications"
                      stroke="#9333ea"
                      strokeWidth={3}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* User Chart */}
              <div className="bg-white rounded-xl shadow-sm border p-5">
                <h3 className="font-bold text-lg mb-1">User Distribution</h3>
                <p className="text-sm text-gray-500 mb-5">
                  Jobseekers compared with recruiters
                </p>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={roleData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="total"
                      name="Users"
                      fill="#2563eb"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Application Status Chart */}
              <div className="bg-white rounded-xl shadow-sm border p-5 lg:col-span-2">
                <h3 className="font-bold text-lg mb-1">
                  Application Status Overview
                </h3>
                <p className="text-sm text-gray-500 mb-5">
                  Applications grouped by their current status
                </p>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={applicationStatusData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar
                      dataKey="total"
                      name="Applications"
                      fill="#9333ea"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Users */}
            <div className="bg-white rounded-xl shadow-sm border p-5 mb-6">
              <h3 className="font-bold text-lg mb-4">Recent Users</h3>

              {users.slice(0, 5).length === 0 ? (
                <p className="text-gray-500">No users found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b text-gray-500 text-sm">
                        <th className="py-3">Name</th>
                        <th>Email</th>
                        <th>Role</th>
                        <th>Joined</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.slice(0, 5).map((user) => (
                        <tr key={user._id} className="border-b">
                          <td className="py-3">{user.name}</td>
                          <td>{user.email}</td>
                          <td className="capitalize">{user.role}</td>
                          <td>
                            {user.createdAt
                              ? new Date(user.createdAt).toLocaleDateString()
                              : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Jobs */}
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-bold text-lg mb-4">Recent Jobs</h3>

              {jobs.slice(0, 5).length === 0 ? (
                <p className="text-gray-500">No jobs found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b text-gray-500 text-sm">
                        <th className="py-3">Job Title</th>
                        <th>Company</th>
                        <th>Location</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {jobs.slice(0, 5).map((job) => (
                        <tr key={job._id} className="border-b">
                          <td className="py-3">{job.title}</td>
                          <td>{job.company}</td>
                          <td>{job.location || "-"}</td>
                          <td className="capitalize">{job.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Manage Users */}
        {activeTab === "users" && (
          <section className="bg-white rounded-xl shadow-sm border p-5">
            <h2 className="text-2xl font-bold mb-5">Manage Users</h2>

            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border rounded-lg px-4 py-2 flex-1"
              />

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="border rounded-lg px-4 py-2"
              >
                <option value="all">All Roles</option>
                <option value="jobseeker">Jobseeker</option>
                <option value="recruiter">Recruiter</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <p className="text-sm text-gray-500 mb-3">
              Showing {filteredUsers.length} users
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[650px]">
                <thead>
                  <tr className="border-b text-gray-500 text-sm">
                    <th className="py-3">Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id} className="border-b">
                      <td className="py-3">{user.name}</td>
                      <td>{user.email}</td>
                      <td className="capitalize">{user.role}</td>
                      <td>
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "-"}
                      </td>
                      <td>
                        {user.role !== "admin" && (
                          <button
                            onClick={() => handleDeleteUser(user._id)}
                            className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                          >
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}

                  {filteredUsers.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-6 text-center text-gray-500"
                      >
                        No users found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Manage Jobs */}
        {activeTab === "jobs" && (
          <section className="bg-white rounded-xl shadow-sm border p-5">
            <h2 className="text-2xl font-bold mb-5">Manage Jobs</h2>

            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <input
                type="text"
                placeholder="Search title, company or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border rounded-lg px-4 py-2 flex-1"
              />

              <select
                value={jobStatusFilter}
                onChange={(e) => setJobStatusFilter(e.target.value)}
                className="border rounded-lg px-4 py-2"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <p className="text-sm text-gray-500 mb-3">
              Showing {filteredJobs.length} jobs
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="border-b text-gray-500 text-sm">
                    <th className="py-3">Title</th>
                    <th>Company</th>
                    <th>Recruiter</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredJobs.map((job) => (
                    <tr key={job._id} className="border-b">
                      <td className="py-3">{job.title}</td>
                      <td>{job.company}</td>
                      <td>{job.recruiter?.name || job.recruiterName || "-"}</td>
                      <td className="capitalize">{job.status}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteJob(job._id)}
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredJobs.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-6 text-center text-gray-500"
                      >
                        No jobs found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Applications */}
        {activeTab === "applications" && (
          <section className="bg-white rounded-xl shadow-sm border p-5">
            <h2 className="text-2xl font-bold mb-5">Manage Applications</h2>

            <div className="flex flex-col sm:flex-row gap-3 mb-5">
              <input
                type="text"
                placeholder="Search applicant or job..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="border rounded-lg px-4 py-2 flex-1"
              />

              <select
                value={applicationStatusFilter}
                onChange={(e) => setApplicationStatusFilter(e.target.value)}
                className="border rounded-lg px-4 py-2"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="rejected">Rejected</option>
                <option value="accepted">Accepted</option>
              </select>
            </div>

            <p className="text-sm text-gray-500 mb-3">
              Showing {filteredApplications.length} applications
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">
                <thead>
                  <tr className="border-b text-gray-500 text-sm">
                    <th className="py-3">Applicant</th>
                    <th>Email</th>
                    <th>Job</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map((application) => (
                    <tr key={application._id} className="border-b">
                      <td className="py-3">
                        {application.applicant?.name ||
                          application.applicantName ||
                          "-"}
                      </td>
                      <td>
                        {application.applicant?.email ||
                          application.applicantEmail ||
                          "-"}
                      </td>
                      <td>
                        {application.job?.title || application.jobTitle || "-"}
                      </td>
                      <td>
                        {application.job?.company || application.company || "-"}
                      </td>
                      <td className="capitalize">{application.status}</td>
                      <td>
                        {application.createdAt
                          ? new Date(application.createdAt).toLocaleDateString()
                          : "-"}
                      </td>
                    </tr>
                  ))}

                  {filteredApplications.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="py-6 text-center text-gray-500"
                      >
                        No applications found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;
