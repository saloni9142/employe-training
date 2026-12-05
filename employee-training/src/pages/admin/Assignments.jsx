import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import API from "../../services/api";
import AssignmentStats from "../../components/assignments/AssignmentStats";
import AssignmentModal from "../../components/assignments/AssignmentsModal";

const emptyAssignmentForm = {
  employee: "",
  training: "",
  assignedDate: new Date().toISOString().split("T")[0],
  dueDate: "",
  status: "pending",
};

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyAssignmentForm);

  const fetchData = async () => {
    try {
      const [assignRes, empRes, trainRes] = await Promise.all([
        API.get("/assignments"),
        API.get("/employees"),
        API.get("/trainings"),
      ]);

      setAssignments(assignRes.data.assignments || []);
      setEmployees(empRes.data.employees || []);
      setTrainings(trainRes.data.trainings || []);
    } catch (err) {
      console.error("Failed to fetch assignments:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;
    Promise.all([
      API.get("/assignments"),
      API.get("/employees"),
      API.get("/trainings"),
    ])
      .then(([assignRes, empRes, trainRes]) => {
        if (!ignore) {
          setAssignments(assignRes.data.assignments || []);
          setEmployees(empRes.data.employees || []);
          setTrainings(trainRes.data.trainings || []);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch assignments:", err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const formatDate = (dateValue) => {
    if (!dateValue) return "-";
    return new Date(dateValue).toISOString().split("T")[0];
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...emptyAssignmentForm,
      assignedDate: new Date().toISOString().split("T")[0],
    });
    setIsModalOpen(true);
  };

  const openEditModal = (assignment) => {
    setEditingId(assignment._id);
    setForm({
      employee: assignment.employee?._id || "",
      training: assignment.training?._id || "",
      assignedDate: formatDate(assignment.assignedDate || assignment.createdAt),
      dueDate: formatDate(assignment.dueDate),
      status: assignment.status || "pending",
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.dueDate < form.assignedDate) {
      alert("Due date cannot be before assigned date.");
      return;
    }

    try {
      if (editingId) {
        await API.put(`/assignments/${editingId}`, form);
      } else {
        await API.post("/assignments", form);
      }

      setIsModalOpen(false);
      setEditingId(null);
      setForm(emptyAssignmentForm);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save assignment");
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this assignment?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/assignments/${id}`);
      setAssignments((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete assignment");
    }
  };

  const getStatusStyle = (status) => {
    const styles = {
      pending: "bg-orange-100 text-orange-700",
      "in-progress": "bg-blue-100 text-blue-700",
      completed: "bg-green-100 text-green-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  const filteredAssignments = assignments.filter((item) => {
    const employeeName = (item.employee?.name || "").toLowerCase();
    const trainingName = (item.training?.title || "").toLowerCase();

    return (
      employeeName.includes(search.toLowerCase()) ||
      trainingName.includes(search.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Assignments</h1>
          <p className="text-gray-500 text-sm mt-1">
            Assign training programs to employees and track their progress.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Assignment
        </button>
      </div>

      <AssignmentStats assignments={assignments} />

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-5 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="font-semibold text-gray-800">All Assignments</h2>
            <p className="text-sm text-gray-500 mt-1">
              Manage employee training assignments.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search employee or training..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-lg pl-10 pr-3 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading assignments...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-sm">
                <tr>
                  <th className="px-5 py-4">Employee</th>
                  <th className="px-5 py-4">Training</th>
                  <th className="px-5 py-4">Assigned Date</th>
                  <th className="px-5 py-4">Due Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredAssignments.map((item) => (
                  <tr key={item._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-800">
                      {item.employee?.name || "Unknown"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {item.training?.title || "Unknown"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(item.assignedDate || item.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(item.dueDate)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(
                          item.status
                        )}`}
                      >
                        {item.status === "in-progress"
                          ? "In Progress"
                          : item.status.charAt(0).toUpperCase() +
                            item.status.slice(1)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => openEditModal(item)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(item._id)}
                          className="text-red-500 hover:text-red-700"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredAssignments.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center py-10 text-gray-500"
                    >
                      No assignments found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AssignmentModal
        isOpen={isModalOpen}
        editingId={editingId}
        form={form}
        setForm={setForm}
        employees={employees}
        trainings={trainings}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default Assignments;
