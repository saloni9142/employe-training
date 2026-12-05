import {
  Users,
  CheckCircle,
  Clock,
  TrendingUp,
} from "lucide-react";

const ReportStats = ({ stats }) => {
  const icons = [Users, CheckCircle, Clock, TrendingUp];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
      {stats.map((item, index) => {
        const Icon = icons[index];

        return (
          <div
            key={item.title}
            className="bg-white border border-gray-200 rounded-xl p-5"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-500">{item.title}</p>
                <h2 className="text-2xl font-bold text-gray-800 mt-2">
                  {item.value}
                </h2>
                <p className="text-xs text-gray-500 mt-2">
                  {item.change}
                </p>
              </div>

              <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
                <Icon size={22} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ReportStats;
