import { useEffect, useState } from "react";
import { Search, Download } from "lucide-react";
import API from "../../services/api";

import ReportStats from "../../components/reports/ReportsStats";
import ReportsCharts from "../../components/reports/ReportsCharts";
import TrainingReport from "../../components/reports/TrainingReport";
import EmployeeReport from "../../components/reports/EmployeeReport";

const Reports = () => {
  const [search, setSearch] = useState("");
  const [stats, setStats] = useState({});
  const [trainingReports, setTrainingReports] = useState([]);
  const [employeeReports, setEmployeeReports] = useState([]);
  const [dailyReports, setDailyReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);
        const [dashRes, trainRes, empRes, dailyRes] = await Promise.all([
          API.get("/reports/dashboard"),
          API.get("/reports/trainings"),
          API.get("/reports/employees"),
          API.get("/reports/daily"),
        ]);

        setStats(dashRes.data.stats || {});

        setTrainingReports(
          (trainRes.data.reports || []).map((item) => ({
            id: item._id,
            title: item.title,
            assigned: item.totalEmployees,
            completed: item.completed,
            inProgress: item.inProgress,
            pending: item.pending,
          }))
        );

        setEmployeeReports(
          (empRes.data.reports || []).map((item) => ({
            id: item._id,
            name: item.name,
            department: item.department || "-",
            assigned: item.totalTrainings,
            completed: item.completedTrainings,
            progress: Math.round(item.progressPercentage || 0),
          }))
        );

        setDailyReports(
          (dailyRes.data.reports || []).map((item) => {
            const topics = item.training?.topics || [];
            const topicObj = topics.find((t) => t._id === item.topicId);
            return {
              id: item._id,
              employee: item.employee?.name || "Employee",
              topic: topicObj ? topicObj.title : item.training?.title || "Topic",
              time: `${item.timeSpentMinutes} min`,
              completion: item.completionPercentage,
              date: item.date
                ? new Date(item.date).toISOString().split("T")[0]
                : "-",
            };
          })
        );
      } catch (err) {
        console.error("Failed to fetch reports:", err);
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  const averageCompletion =
    employeeReports.length > 0
      ? Math.round(
          employeeReports.reduce((sum, item) => sum + item.progress, 0) /
            employeeReports.length
        )
      : 0;

  const reportStats = [
    {
      title: "Total Employees",
      value: stats.totalEmployees || 0,
      change: "Active learners",
    },
    {
      title: "Completed Assignments",
      value: stats.completedAssignments || 0,
      change: `${stats.totalAssignments || 0} total assigned`,
    },
    {
      title: "Pending Assignments",
      value: stats.pendingAssignments || 0,
      change: "Needs attention",
    },
    {
      title: "Average Completion",
      value: `${averageCompletion}%`,
      change: "Across all employees",
    },
  ];

  const filteredEmployees = employeeReports.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const filteredDailyReports = dailyReports.filter((item) =>
    item.employee.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Reports & Analytics
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Track employee training performance and learning activity.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
        >
          <Download size={18} />
          Export / Print
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-gray-500">Loading reports...</p>
      ) : (
        <>
          <ReportStats stats={reportStats} />

          <ReportsCharts
            trainingReports={trainingReports}
            employeeReports={filteredEmployees}
          />

          <div className="relative w-full sm:w-80">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <TrainingReport reports={trainingReports} />

          <EmployeeReport reports={filteredEmployees} />

          <div className="bg-white rounded-xl border border-gray-200">
            <div className="p-5 border-b">
              <h2 className="font-semibold text-gray-800">
                Daily Learning Activity
              </h2>

              <p className="text-sm text-gray-500 mt-1">
                Daily employee learning submissions.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-500 text-sm">
                  <tr>
                    <th className="p-4">Employee</th>
                    <th className="p-4">Topic</th>
                    <th className="p-4">Time Spent</th>
                    <th className="p-4">Completion</th>
                    <th className="p-4">Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {filteredDailyReports.map((item) => (
                    <tr key={item.id}>
                      <td className="p-4 font-medium">{item.employee}</td>
                      <td className="p-4">{item.topic}</td>
                      <td className="p-4">{item.time}</td>
                      <td className="p-4">{item.completion}%</td>
                      <td className="p-4">{item.date}</td>
                    </tr>
                  ))}

                  {filteredDailyReports.length === 0 && (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center p-6 text-gray-500"
                      >
                        No reports found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
