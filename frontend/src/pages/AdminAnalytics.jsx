import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#10b981"];

function getMonthlyData(records) {
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      month: date.toLocaleString("en-IN", { month: "short" }),
      count: 0,
    });
  }

  records.forEach((record) => {
    if (!record.createdAt) return;

    const date = new Date(record.createdAt);
    if (Number.isNaN(date.getTime())) return;

    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const month = months.find((item) => item.key === key);

    if (month) month.count++;
  });

  return months;
}

export default function AdminAnalytics({
  users = [],
  jobs = [],
  applications = [],
}) {
  const userData = getMonthlyData(users);
  const jobData = getMonthlyData(jobs);
  const applicationData = getMonthlyData(applications);

  const statusNames = [
    "pending",
    "reviewed",
    "shortlisted",
    "rejected",
    "accepted",
  ];

  const statusData = statusNames.map((status) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1),
    value: applications.filter((application) => application.status === status)
      .length,
  }));

  const hasApplications = statusData.some((item) => item.value > 0);

  return (
    <div className="mt-8 space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Admin Analytics</h2>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="text-lg font-bold mb-5">User Registrations</h3>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={userData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="count"
                name="New Users"
                fill="#3b82f6"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="text-lg font-bold mb-5">Job Postings</h3>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={jobData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="count"
                name="New Jobs"
                fill="#8b5cf6"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="text-lg font-bold mb-5">Job Applications</h3>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={applicationData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="count"
                name="Applications"
                fill="#10b981"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <h3 className="text-lg font-bold mb-5">
            Application Status Breakdown
          </h3>

          {hasApplications ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusData.filter((item) => item.value > 0)}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {statusData
                    .filter((item) => item.value > 0)
                    .map((item) => (
                      <Cell
                        key={item.name}
                        fill={
                          COLORS[statusNames.indexOf(item.name.toLowerCase())]
                        }
                      />
                    ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[280px] flex items-center justify-center text-slate-500">
              No application data available yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
