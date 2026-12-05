import { useState } from "react";
import { Plus, X } from "lucide-react";

const TrainingModal = ({
  isOpen,
  editingId,
  form,
  setForm,
  onClose,
  onSubmit,
}) => {
  const [topicInput, setTopicInput] = useState("");

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

 const addTopic = () => {
  const topic = topicInput.trim();

  if (!topic) return;

  setForm((prev) => ({
    ...prev,
    topics: [...(prev.topics || []), topic],
  }));

  setTopicInput("");
};

  const removeTopic = (index) => {
    setForm((prev) => ({
      ...prev,
      topics: prev.topics.filter((_, i) => i !== index),
    }));
  };

  const handleClose = () => {
    setTopicInput("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white">

        {/* Header */}
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {editingId ? "Edit Training" : "Create Training"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter training information below.
            </p>
          </div>

          <button onClick={handleClose} type="button">
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={onSubmit} className="space-y-5 p-5">

          <div>
            <label className="mb-2 block text-sm font-medium">
              Training Title *
            </label>

            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="Enter training title"
              className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Enter description"
              className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Category
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full rounded-lg border bg-white p-3 text-sm"
              >
                <option>Frontend Development</option>
                <option>Backend Development</option>
                <option>Database</option>
                <option>Design</option>
                <option>Soft Skills</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Trainer *
              </label>

              <input
                name="trainer"
                value={form.trainer}
                onChange={handleChange}
                required
                placeholder="Trainer name"
                className="w-full rounded-lg border p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Duration *
              </label>

              <input
                name="duration"
                value={form.duration}
                onChange={handleChange}
                required
                placeholder="e.g. 4 Weeks"
                className="w-full rounded-lg border p-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Status
              </label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-lg border bg-white p-3 text-sm"
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Topics */}
          <div>
            <label className="mb-2 block text-sm font-medium">
              Training Topics
            </label>

            <div className="flex gap-2">
              <input
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTopic();
                  }
                }}
                placeholder="Enter topic"
                className="min-w-0 flex-1 rounded-lg border p-3 text-sm"
              />

              <button
                type="button"
                onClick={addTopic}
                className="rounded-lg bg-blue-50 px-4 text-blue-600"
              >
                <Plus size={20} />
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {form.topics.map((topic, index) => (
                <span
                  key={`${topic}-${index}`}
                  className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700"
                >
                  {topic}

                  <button
                    type="button"
                    onClick={() => removeTopic(index)}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 border-t pt-5">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-lg border px-5 py-2.5 text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {editingId ? "Update Training" : "Create Training"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TrainingModal;

