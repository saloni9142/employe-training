import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  User,
  Search,
  ChevronDown,
  ChevronUp,
  PlusCircle,
  ClipboardCheck,
  Clock,
  CheckCircle,
} from "lucide-react";
import API from "../../services/api";

const EmployeeTrainings = () => {
  const navigate = useNavigate();

  const [assignments, setAssignments] = useState([]);
  const [allTrainings, setAllTrainings] = useState([]);
  const [activeTab, setActiveTab] = useState("my");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [enrollingId, setEnrollingId] = useState(null);

  const fetchMyTrainings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const [assignRes, trainRes] = await Promise.all([
        API.get("/assignments/my"),
        API.get("/trainings"),
      ]);

      const myList = assignRes.data.assignments || [];
      setAssignments(myList);
      setAllTrainings(trainRes.data.trainings || []);
    } catch (err) {
      console.error("Failed to fetch trainings:", err);
      setError(err.response?.data?.message || "Failed to load trainings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    Promise.all([API.get("/assignments/my"), API.get("/trainings")])
      .then(([assignRes, trainRes]) => {
        if (ignore) return;
        setAssignments(assignRes.data.assignments || []);
        setAllTrainings(trainRes.data.trainings || []);
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Failed to fetch trainings:", err);
          setError(err.response?.data?.message || "Failed to load trainings.");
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
      await fetchMyTrainings();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleEnroll = async (trainingId) => {
    try {
      setEnrollingId(trainingId);
      setError("");
      await API.post("/assignments/enroll", { training: trainingId });
      await fetchMyTrainings();
      setActiveTab("my");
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

  const categories = Array.from(
    new Set(
      [
        ...assignments.map((a) => a.training?.category),
        ...allTrainings.map((t) => t.category),
      ].filter(Boolean)
    )
  );

  const filteredTrainings = assignments.filter((item) => {
    const training = item.training || {};
    const searchText = `${training.title || ""} ${training.category || ""} ${
      training.trainer || ""
    }`.toLowerCase();
    const matchesSearch = searchText.includes(search.toLowerCase());
    const matchesFilter = filter === "all" || item.status === filter;
    const matchesCategory =
      categoryFilter === "all" || training.category === categoryFilter;

    return matchesSearch && matchesFilter && matchesCategory;
  });

  const filteredAvailable = availableTrainings.filter((training) => {
    const searchText = `${training.title || ""} ${training.category || ""} ${
      training.trainer || ""
    }`.toLowerCase();
    const matchesSearch = searchText.includes(search.toLowerCase());
    const matchesCategory =
      categoryFilter === "all" || training.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-700";
      case "in-progress":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-yellow-100 text-yellow-700";
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "-";
    return new Date(dateValue).toISOString().split("T")[0];
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Trainings</h1>
          <p className="text-gray-500 mt-1">
            View your assigned trainings, enroll in new programs, and track
            your learning progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/employee/progress")}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition"
        >
          <ClipboardCheck size={18} />
          Log Daily Progress
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("my")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === "my"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
          }`}
        >
          My Trainings ({assignments.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("available")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
            activeTab === "available"
              ? "bg-blue-600 text-white"
              : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
          }`}
        >
          Available Catalog ({availableTrainings.length})
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-3 text-gray-400"
          />

          <input
            type="text"
            placeholder="Search training, category or trainer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg pl-10 pr-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="border border-gray-200 rounded-lg px-4 py-2 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {activeTab === "my" && (
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter by status"
              className="border border-gray-200 rounded-lg px-4 py-2 bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          )}
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl p-10 text-center text-gray-500">
          Loading trainings...
        </div>
      ) : activeTab === "my" ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredTrainings.map((item) => {
              const training = item.training || {};
              const topics = training.topics || [];

              return (
                <div
                  key={item._id}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex gap-3">
                        <div className="bg-blue-50 text-blue-600 p-3 rounded-lg h-fit">
                          <BookOpen size={23} />
                        </div>

                        <div>
                          <h2 className="font-semibold text-gray-800">
                            {training.title || "Training"}
                          </h2>

                          <p className="text-sm text-gray-500 mt-1">
                            {training.category || "-"}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`text-xs px-3 py-1 rounded-full font-medium whitespace-nowrap capitalize ${getStatusStyle(
                          item.status
                        )}`}
                      >
                        {(item.status || "pending").replace("-", " ")}
                      </span>
                    </div>

                    {training.description && (
                      <p className="text-sm text-gray-600 mt-3">
                        {training.description}
                      </p>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <User size={16} />
                        <span>{training.trainer || "Assigned Trainer"}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        <span>Due: {formatDate(item.dueDate)}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        <span>{item.totalMinutesSpent || 0} min logged</span>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600 font-medium">
                          Your Progress
                        </span>

                        <span className="font-semibold text-blue-600">
                          {item.progress || 0}%
                        </span>
                      </div>

                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div
                          className="bg-blue-600 h-2.5 rounded-full transition-all"
                          style={{ width: `${item.progress || 0}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <select
                        value={item.status || "pending"}
                        disabled={updatingId === item._id}
                        onChange={(e) =>
                          handleStatusChange(item._id, e.target.value)
                        }
                        aria-label={`Change status for ${training.title}`}
                        className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white text-gray-700 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer disabled:opacity-50"
                      >
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/employee/progress?assignmentId=${item._id}`
                          )
                        }
                        className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                      >
                        Log Progress
                      </button>
                    </div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(expandedId === item._id ? null : item._id)
                      }
                      className="w-full mt-5 flex justify-between items-center border-t pt-4 text-sm font-medium text-blue-600"
                    >
                      View Training Topics ({topics.length})
                      {expandedId === item._id ? (
                        <ChevronUp size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </button>

                    {expandedId === item._id && (
                      <div className="mt-3 space-y-2">
                        {topics.map((topic, index) => {
                          const tProg =
                            item.topicProgress?.[String(topic._id)] || {};
                          const pct = tProg.completionPercentage || 0;

                          return (
                            <div
                              key={topic._id || index}
                              className="flex items-center justify-between gap-3 text-sm text-gray-700 bg-gray-50 p-3 rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-semibold">
                                  {index + 1}
                                </span>
                                <span>{topic.title || topic}</span>
                              </div>

                              <div className="flex items-center gap-3">
                                {pct === 100 && (
                                  <CheckCircle
                                    size={16}
                                    className="text-green-600"
                                  />
                                )}
                                <span className="text-xs text-gray-500 font-medium">
                                  {pct}%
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
                                  Log
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {topics.length === 0 && (
                          <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                            <p className="text-xs text-gray-500">
                              No sub-topics added. You can still log general
                              progress.
                            </p>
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
                </div>
              );
            })}
          </div>

          {filteredTrainings.length === 0 && (
            <div className="bg-white rounded-xl p-10 text-center space-y-3 border border-gray-100">
              <p className="text-gray-500">
                {assignments.length === 0
                  ? "No trainings assigned to you yet."
                  : "No trainings match your filter."}
              </p>

              {availableTrainings.length > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab("available")}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
                >
                  <PlusCircle size={16} />
                  Browse Available Trainings ({availableTrainings.length})
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredAvailable.map((training) => {
              const topics = training.topics || [];
              return (
                <div
                  key={training._id}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex gap-3">
                        <div className="bg-blue-50 text-blue-600 p-3 rounded-lg h-fit">
                          <BookOpen size={23} />
                        </div>

                        <div>
                          <h2 className="font-semibold text-gray-800">
                            {training.title}
                          </h2>
                          <p className="text-sm text-gray-500 mt-1">
                            {training.category}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs px-3 py-1 rounded-full font-medium capitalize bg-blue-50 text-blue-700">
                        {training.status || "upcoming"}
                      </span>
                    </div>

                    {training.description && (
                      <p className="text-sm text-gray-600 mt-3">
                        {training.description}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-3 mt-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <User size={16} />
                        <span>{training.trainer || "-"}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        <span>{training.duration || "Self-paced"}</span>
                      </div>
                    </div>

                    {topics.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {topics.map((t, i) => (
                          <span
                            key={t._id || i}
                            className="text-xs bg-gray-100 text-gray-700 px-2.5 py-1 rounded-md"
                          >
                            {t.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={enrollingId === training._id}
                    onClick={() => handleEnroll(training._id)}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2.5 rounded-lg transition disabled:opacity-50"
                  >
                    <PlusCircle size={17} />
                    {enrollingId === training._id
                      ? "Enrolling..."
                      : "Enroll & Start Training"}
                  </button>
                </div>
              );
            })}
          </div>

          {filteredAvailable.length === 0 && (
            <div className="bg-white rounded-xl p-10 text-center text-gray-500 border border-gray-100">
              {availableTrainings.length === 0
                ? "You are enrolled in all available trainings!"
                : "No available trainings match your search."}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EmployeeTrainings;
