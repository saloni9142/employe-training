import { ClipboardList, Clock, CheckCircle, AlertCircle } from "lucide-react";

const AssignmentStats = ({ assignments }) => {
  const total = assignments.length;

  const pending = assignments.filter(
    (item) => item.status === "pending"
  ).length;

  const inProgress = assignments.filter(
    (item) => item.status === "in-progress"
  ).length;

  const completed = assignments.filter(
    (item) => item.status === "completed"
  ).length;

  const stats = [
    {
      title: "Total Assignments",
      value: total,
      icon: ClipboardList,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Pending",
      value: pending,
      icon: AlertCircle,
      color: "text-orange-600",
      bg: "bg-orange-100",
    },
    {
      title: "In Progress",
      value: inProgress,
      icon: Clock,
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      title: "Completed",
      value: completed,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
      {stats.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.title}
            className="bg-white p-5 rounded-xl border border-gray-200"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">{item.title}</p>
                <h2 className="text-2xl font-bold mt-2">{item.value}</h2>
              </div>

              <div className={`${item.bg} ${item.color} p-3 rounded-lg`}>
                <Icon size={22} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AssignmentStats;
