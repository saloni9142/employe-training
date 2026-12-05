import { useEffect, useState } from "react";
import { Plus, Search, BookOpen, Pencil, Trash2 } from "lucide-react";
import API from "../../services/api";
import TrainingStats from "../../components/training/TrainingStats";
import TrainingModal from "../../components/training/TrainingModal";

const emptyTrainingForm = {
  title: "",
  description: "",
  category: "Frontend Development",
  trainer: "",
  duration: "",
  topics: [],
  status: "upcoming",
};

const getStatusStyle = (status) => {
  const styles = {
    ongoing: "bg-amber-50 text-amber-700",
    upcoming: "bg-blue-50 text-blue-700",
    completed: "bg-green-50 text-green-700",
  };

  return styles[status?.toLowerCase()] || "bg-gray-100 text-gray-600";
};

const Trainings = () => {
  const [trainings, setTrainings] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyTrainingForm);
  const [loading, setLoading] = useState(true);

  const fetchTrainings = async () => {
    try {
      const res = await API.get("/trainings");
      setTrainings(res.data.trainings || []);
    } catch (err) {
      console.error("Failed to fetch trainings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    API.get("/trainings")
      .then((res) => {
        if (!ignore) setTrainings(res.data.trainings || []);
      })
      .catch((err) => {
        console.error("Failed to fetch trainings:", err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const filteredTrainings = trainings.filter((training) =>
    `${training.title} ${training.category} ${training.trainer}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleAdd = () => {
    setEditingId(null);
    setForm({ ...emptyTrainingForm, topics: [] });
    setIsModalOpen(true);
  };

  const handleEdit = (training) => {
    setEditingId(training._id);
    setForm({
      title: training.title || "",
      description: training.description || "",
      category: training.category || "Frontend Development",
      trainer: training.trainer || "",
      duration: training.duration || "",
      topics: (training.topics || []).map((t) =>
        typeof t === "string" ? t : t.title
      ),
      status: training.status || "upcoming",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        await API.put(`/trainings/${editingId}`, form);
      } else {
        await API.post("/trainings", form);
      }

      closeModal();
      fetchTrainings();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save training");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this training?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`/trainings/${id}`);
      setTrainings((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete training");
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setForm({ ...emptyTrainingForm, topics: [] });
  };

  return (
    <div className="min-h-screen space-y-7 bg-gray-50 p-2 sm:p-4">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            Learning Management
          </p>

          <h1 className="mt-1 text-2xl font-bold text-gray-900">
            Training Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Create and manage employee training programs.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Training
        </button>
      </div>

      <TrainingStats trainings={trainings} />

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              All Training Programs
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              View and manage all trainings.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search training..."
              className="w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading trainings...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-6 py-4">Training</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Trainer</th>
                  <th className="px-6 py-4">Duration</th>
                  <th className="px-6 py-4">Topics</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredTrainings.map((training) => (
                  <tr key={training._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
                          <BookOpen size={19} />
                        </div>

                        <div>
                          <p className="font-semibold text-gray-900">
                            {training.title}
                          </p>

                          <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                            {training.description}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {training.category}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-700">
                      {training.trainer || "-"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {training.duration || "-"}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {(training.topics || []).length} Topics
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(
                          training.status
                        )}`}
                      >
                        {training.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(training)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-600"
                          title="Edit"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(training._id)}
                          className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                          title="Delete"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredTrainings.length === 0 && (
                  <tr>
                    <td colSpan="7" className="py-12 text-center">
                      <p className="text-sm text-gray-500">
                        No training programs found.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t px-5 py-4 text-xs text-gray-500">
          Showing {filteredTrainings.length} of {trainings.length} trainings
        </div>
      </div>

      <TrainingModal
        isOpen={isModalOpen}
        editingId={editingId}
        form={form}
        setForm={setForm}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default Trainings;
