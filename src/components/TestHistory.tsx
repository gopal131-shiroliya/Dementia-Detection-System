interface TestHistoryProps {
  history: Array<{
    _id: string;
    testType: string;
    score: number;
    riskScore?: number;
    completedAt: number;
  }>;
}

export function TestHistory({ history }: TestHistoryProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Test History</h2>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Test Type</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Score</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Risk Level</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
            </tr>
          </thead>
          <tbody>
            {history.map((test) => (
              <tr key={test._id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4 capitalize">{test.testType}</td>
                <td className={`py-3 px-4 font-semibold ${getScoreColor(test.score)}`}>
                  {test.score}%
                </td>
                <td className="py-3 px-4">
                  {test.riskScore ? (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      test.riskScore < 30 ? 'bg-green-100 text-green-800' :
                      test.riskScore < 70 ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {test.riskScore < 30 ? 'Low' : test.riskScore < 70 ? 'Medium' : 'High'}
                    </span>
                  ) : (
                    <span className="text-gray-500 text-sm">Analyzing...</span>
                  )}
                </td>
                <td className="py-3 px-4 text-gray-600">
                  {new Date(test.completedAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
