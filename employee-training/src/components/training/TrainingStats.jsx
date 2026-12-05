import {
  BookOpen,
  Clock,
  CalendarDays,
  GraduationCap,
} from "lucide-react";

const TrainingStats = ({ trainings }) => {
  const stats = [
    {
      title: "Total Trainings",
      value: trainings.length,
      icon: BookOpen,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Ongoing",
      value: trainings.filter(
        (item) => item.status?.toLowerCase() === "ongoing"
      ).length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Upcoming",
      value: trainings.filter(
        (item) => item.status?.toLowerCase() === "upcoming"
      ).length,
      icon: CalendarDays,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Completed",
      value: trainings.filter(
        (item) => item.status?.toLowerCase() === "completed"
      ).length,
      icon: GraduationCap,
      color: "bg-green-50 text-green-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{stat.title}</p>
                <h2 className="mt-2 text-2xl font-bold text-gray-900">
                  {stat.value}
                </h2>
              </div>

              <div className={`rounded-xl p-3 ${stat.color}`}>
                <Icon size={22} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TrainingStats;
