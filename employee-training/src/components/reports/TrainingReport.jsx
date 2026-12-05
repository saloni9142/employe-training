const TrainingReport = ({ reports }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="p-5 border-b">
        <h2 className="font-semibold text-gray-800">
          Training Performance
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Overview of employee training completion.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-sm">
            <tr>
              <th className="p-4">Training</th>
              <th className="p-4">Assigned</th>
              <th className="p-4">Completed</th>
              <th className="p-4">In Progress</th>
              <th className="p-4">Pending</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {reports.map((item) => (
              <tr key={item.id}>
                <td className="p-4 font-medium text-gray-800">
                  {item.title}
                </td>
                <td className="p-4">{item.assigned}</td>
                <td className="p-4 text-green-600">{item.completed}</td>
                <td className="p-4 text-blue-600">{item.inProgress}</td>
                <td className="p-4 text-orange-600">{item.pending}</td>
              </tr>
            ))}

            {reports.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center p-6 text-gray-500">
                  No training reports found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TrainingReport;
