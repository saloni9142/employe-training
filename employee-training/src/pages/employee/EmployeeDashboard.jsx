import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CheckCircle,
  Clock,
  Target,
  ArrowRight,
  CalendarDays,
  PlayCircle,
  PlusCircle,
  Search,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import API from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [assignments, setAssignments] = useState([]);
  const [allTrainings, setAllTrainings] = useState([]);
  const [activities, setActivities] = useState([]);
  const [totalHours, setTotalHours] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [enrollingId, setEnrollingId] = useState(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [assignRes, progressRes, trainingsRes] = await Promise.all([
        API.get("/assignments/my"),
        API.get("/progress/my-progress"),
        API.get("/trainings"),
      ]);

      const progressList = progressRes.data.progress || [];
      const totalMin = progressList.reduce(
        (sum, p) => sum + (p.timeSpentMinutes || 0),
        0
      );

      setAssignments(assignRes.data.assignments || []);
      setAllTrainings(trainingsRes.data.trainings || []);
      setActivities(progressList.slice(0, 5));
      setTotalHours(Math.round((totalMin / 60) * 10) / 10);
    } catch (err) {
      console.error("Failed to load employee dashboard:", err);
      setError(
        err.response?.data?.message || "Failed to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    Promise.all([
      API.get("/assignments/my"),
      API.get("/progress/my-progress"),
      API.get("/trainings"),
    ])
      .then(([assignRes, progressRes, trainingsRes]) => {
        if (ignore) return;
        const progressList = progressRes.data.progress || [];
        const totalMin = progressList.reduce(
          (sum, p) => sum + (p.timeSpentMinutes || 0),
          0
        );

        setAssignments(assignRes.data.assignments || []);
        setAllTrainings(trainingsRes.data.trainings || []);
        setActivities(progressList.slice(0, 5));
        setTotalHours(Math.round((totalMin / 60) * 10) / 10);
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Failed to load employee dashboard:", err);
          setError(
            err.response?.data?.message || "Failed to load dashboard data."
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const handleStatusChange = async (assignmentId, newStatus) => {
    try {
      setUpdatingId(assignmentId);
      setError("");
      await API.patch(`/assignments/my/${assignmentId}/status`, {
        status: newStatus,
      });
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update training status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleEnroll = async (trainingId) => {
    try {
      setEnrollingId(trainingId);
      setError("");
      await API.post("/assignments/enroll", { training: trainingId });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to enroll in training.");
    } finally {
      setEnrollingId(null);
    }
  };

  const assignedTrainingIds = new Set(
    assignments.map((a) => String(a.training?._id || a.training))
  );
  const availableTrainings = allTrainings.filter(
    (t) => !assignedTrainingIds.has(String(t._id))
  );

  const total = assignments.length;
  const completed = assignments.filter((a) => a.status === "completed").length;
  const inProgress = assignments.filter(
    (a) => a.status === "in-progress"
  ).length;
  const pending = assignments.filter((a) => a.status === "pending").length;

  const overallProgress =
    total > 0
      ? Math.round(
          assignments.reduce((sum, item) => sum + (item.progress || 0), 0) /
            total
        )
      : 0;

  const filteredAssignments = assignments.filter((item) => {
    const training = item.training || {};
    const searchText = `${training.title || ""} ${training.category || ""} ${
      training.trainer || ""
    }`.toLowerCase();
    const matchesSearch = searchText.includes(search.toLowerCase());
    const matchesFilter =
      statusFilter === "all" || item.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const stats = [
    {
      title: "Total Trainings",
      value: total,
      filterKey: "all",
      icon: BookOpen,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Completed",
      value: completed,
      filterKey: "completed",
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "In Progress",
      value: inProgress,
      filterKey: "in-progress",
      icon: PlayCircle,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Pending",
      value: pending,
      filterKey: "pending",
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const formatDate = (dateValue) => {
    if (!dateValue) return "-";
    return new Date(dateValue).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  const getTopicName = (activity) => {
    if (!activity.topicId) return "General Training";
    const topics = activity.training?.topics || [];
    const found = topics.find(
      (t) => String(t._id) === String(activity.topicId)
    );
    return found ? found.title : "Topic";
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "in-progress":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-orange-100 text-orange-700";
    }
  };

  const currentMonth = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Welcome back, {user?.name || "Employee"}!
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Track your learning journey, enroll in trainings, and log daily
            progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-600 bg-white border border-gray-200 px-3 py-2 rounded-lg">
            <CalendarDays size={16} className="text-blue-600" />
            <span>{currentMonth}</span>
          </div>

          <button
            type="button"
            onClick={() => navigate("/employee/progress")}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            <ClipboardCheck size={16} />
            Log Daily Progress
          </button>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            title="Refresh dashboard"
            className="flex items-center gap-1.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-medium px-3 py-2 rounded-lg transition"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="text-red-500 hover:text-red-700 font-medium"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((item) => {
          const Icon = item.icon;
          const isActive = statusFilter === item.filterKey;

          return (
            <button
              type="button"
              key={item.title}
              onClick={() => setStatusFilter(item.filterKey)}
              className={`text-left bg-white rounded-xl p-5 border transition ${
                isActive
                  ? "border-blue-500 ring-2 ring-blue-100"
                  : "border-gray-200 hover:border-blue-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{item.title}</p>
                  <h2 className="text-2xl font-bold text-gray-800 mt-2">
                    {item.value}
                  </h2>
                </div>

                <div className={`${item.color} p-3 rounded-lg`}>
                  <Icon size={23} />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Target className="text-blue-600" size={22} />
            <h2 className="font-semibold text-gray-800">
              Overall Learning Progress
            </h2>
          </div>

          <span className="text-sm text-gray-500">
            Total Logged Time:{" "}
            <strong className="text-gray-800">{totalHours} hrs</strong>
          </span>
        </div>

        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-500">Your overall progress</span>
          <span className="font-bold text-blue-600">{overallProgress}%</span>
        </div>

        <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
          <div
            className="bg-blue-600 h-3 rounded-full transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        <p className="text-xs text-gray-500 mt-3">
          {total === 0
            ? "Enroll in a training below to begin your learning journey."
            : overallProgress === 100
            ? "Great job! You have completed all your assigned trainings."
            : "Keep learning! Log daily progress to advance your training completion."}
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 border-b">
          <div>
            <h2 className="font-semibold text-gray-800">My Trainings</h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage your assigned and enrolled learning programs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search my trainings..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <button
              type="button"
              onClick={() => navigate("/employee/trainings")}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
            >
              View All <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {loading ? (
          <p className="p-5 text-sm text-gray-500">Loading trainings...</p>
        ) : (
          <div className="p-5 space-y-4">
            {filteredAssignments.map((item) => {
              const training = item.training || {};
              const topics = training.topics || [];
              const isExpanded = expandedId === item._id;

              return (
                <div
                  key={item._id}
                  className="border border-gray-200 rounded-xl p-4 hover:border-blue-200 transition"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-gray-800">
                          {training.title || "Training"}
                        </h3>
                        {training.category && (
                          <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full">
                            {training.category}
                          </span>
                        )}
                        <span
                          className={`text-xs font-medium px-2.5 py-0.5 rounded-full capitalize ${getStatusBadge(
                            item.status
                          )}`}
                        >
                          {(item.status || "pending").replace("-", " ")}
                        </span>
                      </div>

                      <p className="text-sm text-gray-500 mt-1">
                        Trainer: {training.trainer || "Assigned Trainer"} • Due:{" "}
                        {formatDate(item.dueDate)} • Logged:{" "}
                        {item.totalMinutesSpent || 0} min
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={item.status || "pending"}
                        disabled={updatingId === item._id}
                        onChange={(e) =>
                          handleStatusChange(item._id, e.target.value)
                        }
                        aria-label={`Status for ${training.title}`}
                        className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                      >
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/employee/progress?assignmentId=${item._id}`)
                        }
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3 py-2 rounded-lg transition"
                      >
                        Log Progress
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : item._id)
                        }
                        className="flex items-center gap-1 border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-medium px-3 py-2 rounded-lg transition"
                      >
                        Topics ({topics.length})
                        {isExpanded ? (
                          <ChevronUp size={15} />
                        ) : (
                          <ChevronDown size={15} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-gray-500">Progress</span>
                      <span className="font-semibold text-blue-600">
                        {item.progress || 0}%
                      </span>
                    </div>

                    <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                        style={{ width: `${item.progress || 0}%` }}
                      />
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                      {topics.length > 0 ? (
                        topics.map((topic, index) => {
                          const tProg =
                            item.topicProgress?.[String(topic._id)] || {};
                          const pct = tProg.completionPercentage || 0;

                          return (
                            <div
                              key={topic._id || index}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gray-50 px-3 py-2.5 rounded-lg text-sm"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-semibold">
                                  {index + 1}
                                </span>
                                <span className="text-gray-700 font-medium">
                                  {topic.title}
                                </span>
                              </div>

                              <div className="flex items-center gap-3">
                                <span className="text-xs font-medium text-gray-500">
                                  {pct}% done
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate(
                                      `/employee/progress?assignmentId=${item._id}&topicId=${topic._id}`
                                    )
                                  }
                                  className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                >
                                  Log Topic
                                </button>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-lg text-sm text-gray-500">
                          <span>
                            No sub-topics listed — you can log general training
                            progress directly.
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/employee/progress?assignmentId=${item._id}`
                              )
                            }
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                          >
                            Log Progress
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {filteredAssignments.length === 0 && (
              <div className="text-center py-6 space-y-2">
                <p className="text-sm text-gray-500">
                  {assignments.length === 0
                    ? "No trainings assigned to you yet. Enroll in an available training below!"
                    : "No trainings match your current search or filter."}
                </p>
                {statusFilter !== "all" && (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter("all");
                      setSearch("");
                    }}
                    className="text-sm text-blue-600 font-medium hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {!loading && availableTrainings.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl">
          <div className="flex items-center justify-between p-5 border-b">
            <div className="flex items-center gap-2">
              <Sparkles size={20} className="text-blue-600" />
              <div>
                <h2 className="font-semibold text-gray-800">
                  Available Trainings to Enroll
                </h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Start any training program right away to track it in My
                  Trainings.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableTrainings.map((training) => (
              <div
                key={training._id}
                className="border border-gray-200 rounded-xl p-4 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-800">
                      {training.title}
                    </h3>
                    <span className="text-xs bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-full capitalize whitespace-nowrap">
                      {training.status || "upcoming"}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 mt-1">
                    {training.category} • {training.duration || "Self-paced"}
                  </p>

                  {training.description && (
                    <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                      {training.description}
                    </p>
                  )}

                  <p className="text-xs text-gray-500 mt-2">
                    Trainer: {training.trainer || "-"} •{" "}
                    {(training.topics || []).length} Topics
                  </p>
                </div>

                <button
                  type="button"
                  disabled={enrollingId === training._id}
                  onClick={() => handleEnroll(training._id)}
                  className="w-full flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white font-medium text-sm py-2 rounded-lg transition disabled:opacity-50"
                >
                  <PlusCircle size={16} />
                  {enrollingId === training._id
                    ? "Enrolling..."
                    : "Enroll & Start"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="font-semibold text-gray-800">
              Recent Learning Activity
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Your recently submitted learning sessions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/employee/reports")}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1"
          >
            View Reports <ArrowRight size={16} />
          </button>
        </div>

        <div className="divide-y">
          {activities.map((activity) => (
            <div
              key={activity._id}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-5"
            >
              <div>
                <h3 className="font-medium text-gray-800">
                  {getTopicName(activity)}
                </h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  {activity.training?.title || "Training"}
                  {activity.whatLearned ? ` — ${activity.whatLearned}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                <span className="font-medium text-blue-600">
                  {activity.completionPercentage || 0}%
                </span>
                <span>{activity.timeSpentMinutes} minutes</span>
                <span>{formatDate(activity.date)}</span>
              </div>
            </div>
          ))}

          {activities.length === 0 && (
            <p className="p-5 text-sm text-gray-500 text-center">
              No recent learning activity yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDashboard;
