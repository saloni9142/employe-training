const EmployeeReport = ({ reports }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200">
      <div className="p-5 border-b">
        <h2 className="font-semibold text-gray-800">
          Employee Performance
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Individual training progress.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 text-sm">
            <tr>
              <th className="p-4">Employee</th>
              <th className="p-4">Department</th>
              <th className="p-4">Assigned</th>
              <th className="p-4">Completed</th>
              <th className="p-4">Progress</th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {reports.map((item) => (
              <tr key={item.id}>
                <td className="p-4 font-medium text-gray-800">
                  {item.name}
                </td>

                <td className="p-4 text-gray-600">
                  {item.department}
                </td>

                <td className="p-4">{item.assigned}</td>

                <td className="p-4">{item.completed}</td>

                <td className="p-4 min-w-40">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>

                    <span className="text-sm font-medium">
                      {item.progress}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}

            {reports.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center p-6 text-gray-500">
                  No employee reports found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeReport;
