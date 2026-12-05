import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const COLORS = ["#22C55E", "#3B82F6", "#F59E0B"];

const ReportsCharts = ({ trainingReports, employeeReports }) => {
  // Training status ka total calculate karna
  const completed = trainingReports.reduce(
    (sum, item) => sum + item.completed, 0
  );

  const inProgress = trainingReports.reduce(
    (sum, item) => sum + item.inProgress, 0
  );

  const pending = trainingReports.reduce(
    (sum, item) => sum + item.pending, 0
  );

  const pieData = [
    { name: "Completed", value: completed },
    { name: "In Progress", value: inProgress },
    { name: "Pending", value: pending },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

      {/* Pie Chart */}
      <div className="bg-white rounded-xl border p-5">
        <h2 className="text-lg font-semibold text-gray-800">
          Training Status Overview
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Overall training completion status
        </p>

        <div className="h-72 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={100}
                paddingAngle={4}
                label
              >
                {pieData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="bg-white rounded-xl border p-5">
        <h2 className="text-lg font-semibold text-gray-800">
          Employee Performance
        </h2>

        <p className="text-sm text-gray-500 mt-1">
          Employee-wise training completion
        </p>

        <div className="h-72 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={employeeReports}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
              />

              <YAxis domain={[0, 100]} />

              <Tooltip />

              <Bar
                dataKey="progress"
                name="Progress %"
                fill="#3B82F6"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default ReportsCharts;

