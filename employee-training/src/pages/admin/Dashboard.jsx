import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users, BookOpen, TrendingUp, Clock, ArrowUpRight } from "lucide-react";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [statsData, setStatsData] = useState({
    totalEmployees: 0,
    activeTrainings: 0,
    completedTrainings: 0,
    pendingAssignments: 0,
    totalAssignments: 0,
    completedAssignments: 0,
  });
  const [employeeProgress, setEmployeeProgress] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [statsRes, empRes, dailyRes] = await Promise.all([
          API.get("/reports/dashboard"),
          API.get("/reports/employees"),
          API.get("/reports/daily"),
        ]);

        setStatsData(statsRes.data.stats || {});
        setEmployeeProgress(empRes.data.reports || []);
        setActivities((dailyRes.data.reports || []).slice(0, 5));
      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const getTopicName = (item) => {
    const topics = item.training?.topics || [];
    const found = topics.find((t) => t._id === item.topicId);
    return found ? found.title : item.training?.title || "Topic";
  };

  const stats = [
    {
      title: "Total Employees",
      value: statsData.totalEmployees || 0,
      change: "Active employees",
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Active Trainings",
      value: statsData.activeTrainings || 0,
      change: "Ongoing programs",
      icon: BookOpen,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Completed Assignments",
      value: statsData.completedAssignments || 0,
      change: `${statsData.totalAssignments || 0} total assigned`,
      icon: TrendingUp,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Pending Assignments",
      value: statsData.pendingAssignments || 0,
      change: "Needs attention",
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Welcome back, {user?.name || "Admin"}! Here's your training overview.
          </p>
        </div>

        <div className="text-sm text-gray-500 bg-white border rounded-lg px-4 py-2">
          Admin Overview
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <div className={`p-3 rounded-lg ${item.color}`}>
                  <Icon size={22} />
                </div>

                <ArrowUpRight size={18} className="text-gray-400" />
              </div>

              <h2 className="text-2xl font-bold text-gray-800 mt-4">
                {item.value}
              </h2>

              <p className="text-sm text-gray-500 mt-1">{item.title}</p>
              <p className="text-xs text-green-600 mt-3">{item.change}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h2 className="font-semibold text-gray-800">
              Employee Training Progress
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Track employee learning progress
            </p>
          </div>

          <button
            onClick={() => navigate("/admin/reports")}
            className="text-sm text-blue-600 font-medium"
          >
            View All
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-gray-500 py-4">Loading progress...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-gray-500 border-b">
                  <th className="py-3">Employee</th>
                  <th className="py-3">Department</th>
                  <th className="py-3">Trainings</th>
                  <th className="py-3">Progress</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {employeeProgress.map((employee) => {
                  const pct = Math.round(employee.progressPercentage || 0);
                  const statusLabel = pct >= 50 ? "On Track" : "Needs Focus";

                  return (
                    <tr key={employee._id} className="border-b last:border-0">
                      <td className="py-4">
                        <p className="font-medium text-gray-800">
                          {employee.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {employee.email}
                        </p>
                      </td>

                      <td className="py-4 text-gray-600">
                        {employee.department || "-"}
                      </td>

                      <td className="py-4 text-gray-600">
                        {employee.completedTrainings} / {employee.totalTrainings}
                      </td>

                      <td className="py-4 min-w-36">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 bg-gray-100 h-2 rounded-full">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-600">{pct}%</span>
                        </div>
                      </td>

                      <td className="py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            statusLabel === "On Track"
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })}

                {employeeProgress.length === 0 && (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-gray-500">
                      No employee assignments yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
        <div className="mb-5">
          <h2 className="font-semibold text-gray-800">
            Daily Learning Activity
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Latest employee learning updates
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-gray-500 border-b">
                <th className="py-3">Employee</th>
                <th className="py-3">Topic</th>
                <th className="py-3">Time Spent</th>
                <th className="py-3">Progress</th>
              </tr>
            </thead>

            <tbody>
              {activities.map((activity) => (
                <tr key={activity._id} className="border-b last:border-0">
                  <td className="py-4 font-medium text-gray-800">
                    {activity.employee?.name || "Employee"}
                  </td>
                  <td className="py-4 text-gray-600">
                    {getTopicName(activity)}
                  </td>
                  <td className="py-4 text-gray-600">
                    {activity.timeSpentMinutes} min
                  </td>
                  <td className="py-4 font-medium text-blue-600">
                    {activity.completionPercentage}%
                  </td>
                </tr>
              ))}

              {activities.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-6 text-gray-500">
                    No daily learning updates yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
