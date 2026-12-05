const AssignmentModal = ({
  isOpen,
  editingId,
  form,
  setForm,
  employees,
  trainings,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-lg">
        <h2 className="text-xl font-bold mb-5">
          {editingId ? "Edit Assignment" : "Create Assignment"}
        </h2>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">
              Select Employee
            </label>

            <select
              name="employee"
              value={form.employee}
              onChange={handleChange}
              required
              className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose Employee</option>

              {employees.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Select Training
            </label>

            <select
              name="training"
              value={form.training}
              onChange={handleChange}
              required
              className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose Training</option>

              {trainings.map((training) => (
                <option key={training._id} value={training._id}>
                  {training.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Assigned Date
              </label>

              <input
                type="date"
                name="assignedDate"
                value={form.assignedDate}
                onChange={handleChange}
                required
                className="w-full border rounded-lg p-2.5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Due Date
              </label>

              <input
                type="date"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                min={form.assignedDate || undefined}
                required
                className="w-full border rounded-lg p-2.5"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Assignment Status
            </label>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border rounded-lg p-2.5"
            >
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              {editingId ? "Update Assignment" : "Create Assignment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignmentModal;
