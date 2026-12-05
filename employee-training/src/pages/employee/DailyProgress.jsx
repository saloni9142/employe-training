import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ClipboardCheck,
  Clock,
  CalendarDays,
  CheckCircle,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import API from "../../services/api";

const getLocalToday = () => new Date().toLocaleDateString("en-CA");

const DailyProgress = () => {
  const [searchParams] = useSearchParams();
  const initialAssignmentId = searchParams.get("assignmentId") || "";
  const initialTopicId = searchParams.get("topicId") || "";

  const [assignments, setAssignments] = useState([]);
  const [allTrainings, setAllTrainings] = useState([]);
  const [progressLogs, setProgressLogs] = useState([]);
  const [editingProgressId, setEditingProgressId] = useState(null);

  const [form, setForm] = useState({
    assignment: initialAssignmentId,
    topicId: initialTopicId,
    date: getLocalToday(),
    timeSpentMinutes: "",
    completionPercentage: 0,
    status: "in-progress",
    whatLearned: "",
    challenges: "",
    nextPlan: "",
  });

  const [submitted, setSubmitted] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [assignRes, trainRes, progRes] = await Promise.all([
        API.get("/assignments/my"),
        API.get("/trainings"),
        API.get("/progress/my-progress"),
      ]);
      setAssignments(assignRes.data.assignments || []);
      setAllTrainings(trainRes.data.trainings || []);
      setProgressLogs(progRes.data.progress || []);
    } catch (err) {
      console.error("Failed to fetch daily progress data:", err);
      setError(
        err.response?.data?.message || "Failed to load trainings or progress."
      );
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    Promise.all([
      API.get("/assignments/my"),
      API.get("/trainings"),
      API.get("/progress/my-progress"),
    ])
      .then(([assignRes, trainRes, progRes]) => {
        if (ignore) return;
        setAssignments(assignRes.data.assignments || []);
        setAllTrainings(trainRes.data.trainings || []);
        setProgressLogs(progRes.data.progress || []);
      })
      .catch((err) => {
        if (!ignore) {
          console.error("Failed to fetch daily progress data:", err);
          setError(
            err.response?.data?.message ||
              "Failed to load trainings or progress."
          );
        }
      });
    return () => {
      ignore = true;
    };
  }, []);

  const assignedTrainingIds = new Set(
    assignments.map((a) => String(a.training?._id || a.training))
  );
  const availableTrainings = allTrainings.filter(
    (t) => !assignedTrainingIds.has(String(t._id))
  );

  const selectedAssignment = assignments.find(
    (item) => String(item._id) === String(form.assignment)
  );
  const topics = selectedAssignment?.training?.topics || [];
  const hasTopics = topics.length > 0;
  const effectiveTopicId =
    form.assignment && selectedAssignment && !hasTopics
      ? "general"
      : form.topicId;

  const handleChange = async (e) => {
    const { name, value } = e.target;
    setSubmitted("");
    setError("");

    if (name === "assignment") {
      if (value.startsWith("enroll:")) {
        const trainingId = value.replace("enroll:", "");
        try {
          setEnrolling(true);
          const res = await API.post("/assignments/enroll", {
            training: trainingId,
          });
          const newAssignment = res.data.assignment;
          await loadAll();
          const newTopics = newAssignment?.training?.topics || [];
          setForm((prev) => ({
            ...prev,
            assignment: newAssignment._id,
            topicId: newTopics.length === 0 ? "general" : "",
          }));
        } catch (err) {
          setError(
            err.response?.data?.message || "Failed to enroll in training."
          );
        } finally {
          setEnrolling(false);
        }
        return;
      }

      const chosen = assignments.find((a) => String(a._id) === String(value));
      const chosenTopics = chosen?.training?.topics || [];
      setForm((prev) => ({
        ...prev,
        assignment: value,
        topicId: value && chosenTopics.length === 0 ? "general" : "",
      }));
      return;
    }

    if (name === "completionPercentage") {
      const num = Number(value);
      setForm((prev) => ({
        ...prev,
        completionPercentage: num,
        status: num === 100 ? "completed" : prev.status === "completed" && num < 100 ? "in-progress" : prev.status,
      }));
      return;
    }

    if (name === "status") {
      setForm((prev) => ({
        ...prev,
        status: value,
        completionPercentage:
          value === "completed"
            ? 100
            : prev.completionPercentage === 100
            ? 50
            : prev.completionPercentage,
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setEditingProgressId(null);
    setForm({
      assignment: "",
      topicId: "",
      date: getLocalToday(),
      timeSpentMinutes: "",
      completionPercentage: 0,
      status: "in-progress",
      whatLearned: "",
      challenges: "",
      nextPlan: "",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitted("");

    try {
      setLoading(true);
      if (editingProgressId) {
        await API.put(`/progress/${editingProgressId}`, {
          timeSpentMinutes: Number(form.timeSpentMinutes),
          completionPercentage: Number(form.completionPercentage),
          status: form.status,
          whatLearned: form.whatLearned,
          challenges: form.challenges,
          nextPlan: form.nextPlan,
        });
        setSubmitted("Progress updated successfully!");
        resetForm();
      } else {
        await API.post("/progress", {
          ...form,
          topicId: effectiveTopicId === "general" ? null : effectiveTopicId,
          timeSpentMinutes: Number(form.timeSpentMinutes),
          completionPercentage: Number(form.completionPercentage),
        });
        setSubmitted("Progress submitted successfully!");
        setForm((prev) => ({
          ...prev,
          topicId: hasTopics ? "" : "general",
          timeSpentMinutes: "",
          completionPercentage: 0,
          status: "in-progress",
          whatLearned: "",
          challenges: "",
          nextPlan: "",
        }));
      }

      await loadAll();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to submit daily progress"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (entry) => {
    setError("");
    setSubmitted("");
    setEditingProgressId(entry._id);
    setForm({
      assignment: entry.assignment?._id || entry.assignment || "",
      topicId: entry.topicId ? String(entry.topicId) : "general",
      date: entry.date
        ? new Date(entry.date).toISOString().split("T")[0]
        : getLocalToday(),
      timeSpentMinutes: entry.timeSpentMinutes ?? "",
      completionPercentage: entry.completionPercentage ?? 0,
      status: entry.status || "in-progress",
      whatLearned: entry.whatLearned || "",
      challenges: entry.challenges || "",
      nextPlan: entry.nextPlan || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this progress entry?"
    );
    if (!confirmed) return;

    try {
      setError("");
      await API.delete(`/progress/${id}`);
      if (editingProgressId === id) {
        resetForm();
      }
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete progress.");
    }
  };

  const getTopicName = (entry) => {
    if (!entry.topicId) return "General Training";
    const entryTopics = entry.training?.topics || [];
    const found = entryTopics.find(
      (t) => String(t._id) === String(entry.topicId)
    );
    return found ? found.title : "Topic";
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "-";
    return new Date(dateValue).toISOString().split("T")[0];
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Daily Progress</h1>
        <p className="text-gray-500 mt-1">
          Submit your daily learning activity and track or update your progress.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-50 text-blue-600 p-3 rounded-lg">
              <ClipboardCheck size={24} />
            </div>

            <div>
              <h2 className="font-semibold text-gray-800">
                {editingProgressId
                  ? "Update Learning Report"
                  : "Submit Learning Report"}
              </h2>
              <p className="text-sm text-gray-500">
                {editingProgressId
                  ? "Modify your submitted progress details below."
                  : "Fill in your learning details for today."}
              </p>
            </div>
          </div>

          {editingProgressId && (
            <button
              type="button"
              onClick={resetForm}
              className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800 border border-gray-200 px-3 py-1.5 rounded-lg"
            >
              <X size={16} />
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Select Training *
              </label>

              <select
                name="assignment"
                value={form.assignment}
                onChange={handleChange}
                required
                disabled={Boolean(editingProgressId) || enrolling}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 bg-white text-gray-800 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 cursor-pointer"
              >
                <option value="">
                  {enrolling ? "Enrolling..." : "Select Training"}
                </option>

                {assignments.length > 0 && (
                  <optgroup label="My Trainings">
                    {assignments.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.training?.title || "Training"}
                      </option>
                    ))}
                  </optgroup>
                )}

                {!editingProgressId && availableTrainings.length > 0 && (
                  <optgroup label="Available Trainings (Auto-Enroll)">
                    {availableTrainings.map((t) => (
                      <option key={t._id} value={`enroll:${t._id}`}>
                        + {t.title} ({t.category})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                Topic Studied *
              </label>

              <select
                name="topicId"
                value={effectiveTopicId}
                onChange={handleChange}
                required
                disabled={!form.assignment || Boolean(editingProgressId)}
                className="w-full border border-gray-200 rounded-lg px-4 py-3 bg-white text-gray-800 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 cursor-pointer"
              >
                {!form.assignment ? (
                  <option value="">Select a training first</option>
                ) : hasTopics ? (
                  <>
                    <option value="">Select Topic</option>
                    {topics.map((topic) => (
                      <option key={topic._id} value={topic._id}>
                        {topic.title}
                      </option>
                    ))}
                  </>
                ) : (
                  <option value="general">General / Full Training</option>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                <CalendarDays size={15} className="inline mr-2" />
                Learning Date *
              </label>

              <input
                type="date"
                name="date"
                value={form.date}
                max={getLocalToday()}
                onChange={handleChange}
                disabled={Boolean(editingProgressId)}
                required
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-gray-700">
                <Clock size={15} className="inline mr-2" />
                Time Spent (Minutes) *
              </label>

              <input
                type="number"
                name="timeSpentMinutes"
                value={form.timeSpentMinutes}
                onChange={handleChange}
                min="1"
                required
                placeholder="e.g. 120"
                className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Topic Completion: {form.completionPercentage}%
            </label>

            <input
              type="range"
              name="completionPercentage"
              min="0"
              max="100"
              step="5"
              value={form.completionPercentage}
              onChange={handleChange}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Learning Status *
            </label>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-4 py-3 bg-white text-gray-800 outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              What Did You Learn? *
            </label>

            <textarea
              name="whatLearned"
              value={form.whatLearned}
              onChange={handleChange}
              required
              rows="3"
              placeholder="Explain what you learned today..."
              className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Challenges Faced
            </label>

            <textarea
              name="challenges"
              value={form.challenges}
              onChange={handleChange}
              rows="3"
              placeholder="Mention any difficulties you faced..."
              className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-gray-700">
              Tomorrow's Plan
            </label>

            <textarea
              name="nextPlan"
              value={form.nextPlan}
              onChange={handleChange}
              rows="3"
              placeholder="What will you learn tomorrow?"
              className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {submitted && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg flex items-center gap-2 text-sm">
              <CheckCircle size={18} />
              {submitted}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t pt-5">
            {editingProgressId && (
              <button
                type="button"
                onClick={resetForm}
                className="border border-gray-200 text-gray-700 px-5 py-3 rounded-lg font-medium hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={loading || enrolling}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-6 py-3 rounded-lg font-medium transition"
            >
              {loading
                ? "Saving..."
                : editingProgressId
                ? "Update Progress"
                : "Submit Daily Progress"}
            </button>
          </div>
        </form>
      </div>

      {/* Recent Progress History with Edit/Delete */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="font-semibold text-gray-800">
            Submitted Progress Entries ({progressLogs.length})
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Review, edit, or delete your submitted daily learning logs.
          </p>
        </div>

        <div className="divide-y">
          {progressLogs.map((entry) => (
            <div
              key={entry._id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-gray-800">
                    {entry.training?.title || "Training"}
                  </span>
                  <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full">
                    {getTopicName(entry)}
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full capitalize ${
                      entry.status === "completed"
                        ? "bg-green-100 text-green-700"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {(entry.status || "in-progress").replace("-", " ")}
                  </span>
                </div>

                <p className="text-sm text-gray-600">{entry.whatLearned}</p>

                <p className="text-xs text-gray-400">
                  Date: {formatDate(entry.date)} • Time:{" "}
                  {entry.timeSpentMinutes} min • Completion:{" "}
                  {entry.completionPercentage}%
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleEdit(entry)}
                  className="flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 px-3 py-2 rounded-lg border border-blue-200 transition"
                >
                  <Pencil size={14} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(entry._id)}
                  className="flex items-center gap-1.5 text-xs font-medium text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg border border-red-200 transition"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </div>
            </div>
          ))}

          {progressLogs.length === 0 && (
            <p className="p-6 text-sm text-gray-500 text-center">
              No daily progress entries submitted yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DailyProgress;
