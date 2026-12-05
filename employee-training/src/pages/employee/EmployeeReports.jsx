import { useEffect, useState } from "react";
import {
  FileText,
  Clock,
  CheckCircle,
  TrendingUp,
  Search,
  Download,
  Printer,
} from "lucide-react";
import API from "../../services/api";

const EmployeeReports = () => {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState("");
  const [trainingFilter, setTrainingFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMyReports = async () => {
      try {
        setLoading(true);
        setError("");
        const res = await API.get("/progress/my-progress");
        const list = res.data.progress || [];

        const formatted = list.map((item) => {
          const topics = item.training?.topics || [];
          const topicObj = item.topicId
            ? topics.find((t) => String(t._id) === String(item.topicId))
            : null;
          return {
            id: item._id,
            date: item.date
              ? new Date(item.date).toISOString().split("T")[0]
              : "-",
            training: item.training?.title || "Training",
            topic: item.topicId
              ? topicObj
                ? topicObj.title
                : "Topic"
              : "General Training",
            timeSpent: item.timeSpentMinutes || 0,
            progress: item.completionPercentage || 0,
            status: item.status || "in-progress",
            whatLearned: item.whatLearned || "",
          };
        });

        setReports(formatted);
      } catch (err) {
        console.error("Failed to fetch employee reports:", err);
        setError(err.response?.data?.message || "Failed to fetch reports.");
      } finally {
        setLoading(false);
      }
    };

    fetchMyReports();
  }, []);

  const trainingOptions = Array.from(
    new Set(reports.map((r) => r.training).filter(Boolean))
  );

  const filteredReports = reports.filter((report) => {
    const matchesSearch =
      `${report.training} ${report.topic} ${report.whatLearned}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const matchesTraining =
      trainingFilter === "all" || report.training === trainingFilter;
    const matchesStatus =
      statusFilter === "all" || report.status === statusFilter;

    return matchesSearch && matchesTraining && matchesStatus;
  });

  const totalMinutes = filteredReports.reduce(
    (sum, r) => sum + r.timeSpent,
    0
  );
  const totalHours = Math.round((totalMinutes / 60) * 10) / 10;
  const completedTopics = filteredReports.filter(
    (r) => r.status === "completed"
  ).length;
  const averageProgress =
    filteredReports.length > 0
      ? Math.round(
          filteredReports.reduce((sum, r) => sum + r.progress, 0) /
            filteredReports.length
        )
      : 0;

  const handleExportCSV = () => {
    const headers = [
      "Date",
      "Training",
      "Topic",
      "Time Spent (min)",
      "Progress (%)",
      "Status",
      "What Learned",
    ];
    const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredReports.map((r) => [
      r.date,
      r.training,
      r.topic,
      r.timeSpent,
      r.progress,
      r.status,
      r.whatLearned,
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `my-training-report-${
      new Date().toISOString().split("T")[0]
    }.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getStatusStyle = (status) => {
    return status === "completed"
      ? "bg-green-100 text-green-700"
      : "bg-blue-100 text-blue-700";
  };

  const stats = [
    {
      title: "Total Reports",
      value: filteredReports.length,
      icon: FileText,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Learning Hours",
      value: totalHours,
      icon: Clock,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Completed Topics",
      value: completedTopics,
      icon: CheckCircle,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Average Progress",
      value: `${averageProgress}%`,
      icon: TrendingUp,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Reports</h1>
          <p className="text-gray-500 mt-1">
            Track your daily learning activity and performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filteredReports.length === 0}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm font-medium"
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2.5 rounded-lg hover:bg-gray-50 text-sm font-medium"
          >
            <Printer size={17} />
            Print
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <h2 className="text-2xl font-bold text-gray-800 mt-2">
                    {stat.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="text-lg font-semibold text-gray-800">
            Learning History
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Your previously submitted daily progress reports.
          </p>

          <div className="mt-4 flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-2.5 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search training, topic or notes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={trainingFilter}
              onChange={(e) => setTrainingFilter(e.target.value)}
              aria-label="Filter by training"
              className="border border-gray-200 rounded-lg px-4 py-2 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Trainings</option>
              {trainingOptions.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="border border-gray-200 rounded-lg px-4 py-2 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading reports...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Training</th>
                  <th className="p-4">Topic</th>
                  <th className="p-4">What Learned</th>
                  <th className="p-4">Time Spent</th>
                  <th className="p-4">Progress</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredReports.map((report) => (
                  <tr key={report.id} className="border-t hover:bg-gray-50">
                    <td className="p-4 text-gray-600 whitespace-nowrap">
                      {report.date}
                    </td>

                    <td className="p-4 font-medium text-gray-800">
                      {report.training}
                    </td>

                    <td className="p-4 text-gray-600">{report.topic}</td>

                    <td className="p-4 text-gray-600 max-w-xs truncate">
                      {report.whatLearned || "-"}
                    </td>

                    <td className="p-4 text-gray-600 whitespace-nowrap">
                      {report.timeSpent} min
                    </td>

                    <td className="p-4 min-w-32">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-100 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${report.progress}%` }}
                          />
                        </div>

                        <span className="text-gray-600">
                          {report.progress}%
                        </span>
                      </div>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap capitalize ${getStatusStyle(
                          report.status
                        )}`}
                      >
                        {report.status.replace("-", " ")}
                      </span>
                    </td>
                  </tr>
                ))}

                {filteredReports.length === 0 && (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-gray-500">
                      No reports found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeeReports;
